import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  Title2,
  Subtitle2,
  Body1,
  Caption1,
  Card,
  Field,
  Input,
  Textarea,
  Checkbox,
  Button,
  Spinner,
  MessageBar,
  MessageBarBody,
} from "@fluentui/react-components";
import {
  api,
  ApiError,
  type GarageDetail,
  type Car,
  type RentalCar,
  type Slot,
} from "../lib/api";

// Single-character separator used to join the structured address pieces into
// the single `pickupAddress` string we save in the DB.
function joinAddress(parts: { house: string; road: string; block: string; area: string }): string {
  const segs = [
    parts.house.trim() && `House ${parts.house.trim()}`,
    parts.road.trim() && `Road ${parts.road.trim()}`,
    parts.block.trim() && `Block ${parts.block.trim()}`,
    parts.area.trim(),
  ].filter(Boolean);
  return segs.join(", ");
}

function todayISO() {
  const d = new Date();
  const y = d.getFullYear();
  const m = (d.getMonth() + 1).toString().padStart(2, "0");
  const day = d.getDate().toString().padStart(2, "0");
  return `${y}-${m}-${day}`;
}

// Each service has a list of priced types. "Other" lets the customer write
// their own (no fixed price — confirmed at the garage).
type TypeOption = { name: string; priceBhd: number };
const SERVICE_TYPES: Record<string, TypeOption[]> = {
  svc_oil_change: [
    { name: "Synthetic 5W-30", priceBhd: 18 },
    { name: "Synthetic 5W-40", priceBhd: 20 },
    { name: "Semi-synthetic 10W-40", priceBhd: 14 },
    { name: "Conventional 20W-50", priceBhd: 10 },
  ],
  svc_brake_service: [
    { name: "Front pads", priceBhd: 25 },
    { name: "Rear pads", priceBhd: 25 },
    { name: "All four pads", priceBhd: 45 },
    { name: "Discs + pads", priceBhd: 80 },
    { name: "Diagnostic only", priceBhd: 5 },
  ],
  svc_tune_up: [
    { name: "Basic tune-up", priceBhd: 30 },
    { name: "Full tune-up", priceBhd: 60 },
    { name: "Spark plugs only", priceBhd: 15 },
    { name: "Filters only", priceBhd: 12 },
  ],
  svc_ac_service: [
    { name: "Gas refill", priceBhd: 15 },
    { name: "Full AC service", priceBhd: 35 },
    { name: "Compressor check", priceBhd: 10 },
    { name: "Leak diagnostic", priceBhd: 8 },
  ],
  svc_diagnostics: [
    { name: "Basic OBD scan", priceBhd: 8 },
    { name: "Full system scan", priceBhd: 20 },
    { name: "Specific code chase", priceBhd: 15 },
  ],
  svc_electrical: [
    { name: "Diagnostic only", priceBhd: 8 },
    { name: "Wiring repair", priceBhd: 25 },
    { name: "Alternator", priceBhd: 40 },
    { name: "Starter", priceBhd: 35 },
    { name: "Lights / horn", priceBhd: 10 },
  ],
  svc_battery: [
    { name: "55Ah", priceBhd: 20 },
    { name: "70Ah", priceBhd: 25 },
    { name: "80Ah", priceBhd: 30 },
    { name: "100Ah", priceBhd: 40 },
    { name: "AGM", priceBhd: 55 },
  ],
  svc_bodywork: [
    { name: "Touch-up", priceBhd: 30 },
    { name: "Single panel paint", priceBhd: 60 },
    { name: "Full respray", priceBhd: 200 },
    { name: "Spot repair", priceBhd: 15 },
  ],
  svc_dent: [
    { name: "Small dent (paintless)", priceBhd: 25 },
    { name: "Medium dent + paint", priceBhd: 50 },
    { name: "Large dent + panel", priceBhd: 100 },
  ],
  svc_tire_change: [
    { name: '14"', priceBhd: 12 },
    { name: '15"', priceBhd: 15 },
    { name: '16"', priceBhd: 18 },
    { name: '17"', priceBhd: 22 },
    { name: '18"', priceBhd: 28 },
    { name: '19"', priceBhd: 35 },
    { name: '20"', priceBhd: 45 },
  ],
  svc_wheel_align: [
    { name: "Front-wheel alignment", priceBhd: 12 },
    { name: "Four-wheel alignment", priceBhd: 20 },
    { name: "With balancing", priceBhd: 25 },
  ],
  svc_towing: [
    { name: "Within Bahrain", priceBhd: 25 },
  ],
  svc_rental: [
    { name: "Daily", priceBhd: 15 },
    { name: "Weekly", priceBhd: 90 },
    { name: "Monthly", priceBhd: 300 },
  ],
  svc_tinting: [
    { name: "Front windows only", priceBhd: 15 },
    { name: "Side + rear", priceBhd: 30 },
    { name: "Full car (no front)", priceBhd: 50 },
    { name: "Premium ceramic", priceBhd: 100 },
  ],
};

// Pickup fees that apply when the customer requests home pickup.
// Round-trip pickup fees — covers BOTH bringing the car to the garage AND
// returning it to the customer once the service is done.
const PICKUP_FEE_BHD = { DRIVER: 4, FLATBED: 10 } as const;

// Bahrain phone numbers are 8 digits (e.g. 33221316). Allow optional spaces
// or a +973 prefix in the field — we normalize for validation + payment QR.
function phoneDigits(raw: string): string {
  const stripped = raw.replace(/\D/g, "");
  // strip a leading 973 if they typed the country code
  return stripped.startsWith("973") && stripped.length === 11
    ? stripped.slice(3)
    : stripped;
}
function isValidPhone(raw: string): boolean {
  return phoneDigits(raw).length === 8;
}

function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371; // km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

export function Booking() {
  const { garageId } = useParams<{ garageId: string }>();
  const nav = useNavigate();

  const [garage, setGarage] = useState<GarageDetail | null | undefined>(undefined);
  const [cars, setCars] = useState<Car[] | null>(null);

  // Multi-select: a list of garageService.serviceId values the customer wants.
  const [serviceIds, setServiceIds] = useState<string[]>([]);
  // For each selected service, the type they picked from the list (or "Other").
  const [serviceTypeChoice, setServiceTypeChoice] = useState<Record<string, string>>({});
  // If they pick "Other", they can type their own description.
  const [serviceCustomType, setServiceCustomType] = useState<Record<string, string>>({});
  // Extra free-text services they added themselves ("Other service" lines).
  const [customServices, setCustomServices] = useState<string[]>([]);
  // Primary service for the API (we still send one — first selected).
  const serviceId = serviceIds[0] ?? "";
  const [date, setDate] = useState(todayISO());
  const [slots, setSlots] = useState<Slot[] | null>(null);
  const [slotReason, setSlotReason] = useState<string | null>(null);
  const [slot, setSlot] = useState<string>("");
  const [carId, setCarId] = useState("");
  const [pickedRental, setPickedRental] = useState<RentalCar | null>(null);
  const [pickup, setPickup] = useState(false);
  const [pickupType, setPickupType] = useState<"DRIVER" | "FLATBED" | "">("");
  // Address now split into structured parts
  const [addrHouse, setAddrHouse] = useState("");
  const [addrRoad, setAddrRoad] = useState("");
  const [addrBlock, setAddrBlock] = useState("");
  const [addrArea, setAddrArea] = useState("");
  const [pickupLat, setPickupLat] = useState<number | null>(null);
  const [pickupLng, setPickupLng] = useState<number | null>(null);
  const [pickupPhone, setPickupPhone] = useState("");
  const [pickupImage, setPickupImage] = useState<string | null>(null);
  const [locStatus, setLocStatus] = useState<"idle" | "loading" | "ok" | "error">("idle");
  const [locError, setLocError] = useState<string | null>(null);
  const [imgError, setImgError] = useState<string | null>(null);
  const [notes, setNotes] = useState("");
  const pickupAddress = joinAddress({ house: addrHouse, road: addrRoad, block: addrBlock, area: addrArea });
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [confirmedPhone, setConfirmedPhone] = useState<string | null>(null);
  const [createdBookingId, setCreatedBookingId] = useState<string | null>(null);
  const [paymentProof, setPaymentProof] = useState<string | null>(null);
  const [proofError, setProofError] = useState<string | null>(null);
  const [submittingProof, setSubmittingProof] = useState(false);
  const [proofSubmitted, setProofSubmitted] = useState(false);

  useEffect(() => {
    if (!garageId) return;
    api.garages.detail(garageId).then(({ garage }) => setGarage(garage)).catch(() => setGarage(null));
    api.cars.list().then(({ cars }) => setCars(cars)).catch(() => setCars([]));
  }, [garageId]);

  useEffect(() => {
    setSlot("");
    setSlots(null);
    setSlotReason(null);
    if (!garageId || !serviceId || !date) return;
    api.garages.availability(garageId, date, serviceId).then((r) => {
      setSlots(r.slots);
      setSlotReason(r.reason ?? null);
    });
  }, [garageId, serviceId, date]);

  const selectedGarageServices = useMemo(
    () => (garage?.services ?? []).filter((s) => serviceIds.includes(s.serviceId)),
    [garage, serviceIds]
  );
  const pickupFee = pickup && pickupType ? PICKUP_FEE_BHD[pickupType] : 0;

  // Running total — sums the chosen type's price for each service.
  // Services with "Other" picked count as "+ TBD" (no fixed price).
  const totals = useMemo(() => {
    let sum = 0;
    let hasUnknown = false;
    for (const sid of serviceIds) {
      const chosenName = serviceTypeChoice[sid];
      const opts = SERVICE_TYPES[sid] ?? [];
      const opt = opts.find((o) => o.name === chosenName);
      if (opt) sum += opt.priceBhd;
      else hasUnknown = true; // no type picked yet, or "Other"
    }
    if (customServices.some((s) => s.trim())) hasUnknown = true;
    return { servicesSum: sum, hasUnknown };
  }, [serviceIds, serviceTypeChoice, customServices]);
  const rentalFee = pickedRental?.dailyRateBhd ?? 0;
  const grandTotal = totals.servicesSum + pickupFee + rentalFee;

  if (garage === undefined) return <Spinner label="Loading…" />;
  if (garage === null) return <Body1>Garage not found.</Body1>;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      // Encode extra services + per-service types into the notes field so the
      // garage owner sees everything in their dashboard.
      const serviceLines = selectedGarageServices.map((gs) => {
        const t = serviceTypeChoice[gs.serviceId];
        const custom = serviceCustomType[gs.serviceId];
        if (t === "Other" && custom?.trim()) return `• ${gs.service.name} — ${custom.trim()}`;
        if (t && t !== "Other") return `• ${gs.service.name} — ${t}`;
        return `• ${gs.service.name}`;
      });
      const customLines = customServices
        .map((s) => s.trim())
        .filter(Boolean)
        .map((s) => `• Custom: ${s}`);
      const servicesBlock =
        serviceLines.length + customLines.length > 1
          ? `Services requested:\n${[...serviceLines, ...customLines].join("\n")}\n\n`
          : "";
      const combinedNotes = `${servicesBlock}${notes.trim()}`.trim() || undefined;

      const { booking } = await api.bookings.create({
        garageId: garage!.id,
        serviceId,
        carId: carId || undefined,
        scheduledAt: slot,
        pickupRequested: pickup,
        pickupAddress: pickup ? pickupAddress || undefined : undefined,
        pickupType: pickup && pickupType ? pickupType : undefined,
        pickupLat: pickup && pickupLat !== null ? pickupLat : undefined,
        pickupLng: pickup && pickupLng !== null ? pickupLng : undefined,
        pickupPhone: pickupPhone || undefined,
        pickupImage: pickup && pickupImage ? pickupImage : undefined,
        notes: combinedNotes,
      });
      setCreatedBookingId(booking.id);
      setConfirmedPhone(pickupPhone || "");
      // Don't auto-redirect — wait for the customer to submit proof of
      // payment (or explicitly tap "Done").
      return;
    } catch (err) {
      if (err instanceof ApiError) {
        const detail = err.detail as { error?: string } | null;
        setError(detail?.error ?? `Failed (${err.status})`);
      } else {
        setError(err instanceof Error ? err.message : "Something went wrong");
      }
    } finally {
      setBusy(false);
    }
  }

  // booking needs: at least one service + slot + valid 8-digit phone.
  // If pickup is requested, the type AND the structured address (house, road,
  // area) must all be filled.
  const addressOk = !!(addrHouse.trim() && addrRoad.trim() && addrArea.trim());
  const canSubmit = !!(
    serviceIds.length > 0 &&
    slot &&
    isValidPhone(pickupPhone) &&
    (!pickup || (pickupType && addressOk))
  );

  // Pickup ETA — only computable when we have both the garage's coords and
  // the customer's shared location. We use the haversine formula for the
  // straight-line distance, then scale for Bahrain urban traffic.
  const eta = (() => {
    if (
      !pickup ||
      pickupLat === null ||
      pickupLng === null ||
      garage.latitude == null ||
      garage.longitude == null
    )
      return null;
    const distKm = haversineKm(
      pickupLat,
      pickupLng,
      garage.latitude,
      garage.longitude
    );
    // Bahrain urban speed ~ 30 km/h on average. Flatbed is a bit slower.
    const speedKmh = pickupType === "FLATBED" ? 22 : 30;
    const travelMin = (distKm / speedKmh) * 60;
    const prepMin = pickupType === "FLATBED" ? 8 : 5;
    const low = Math.max(8, Math.round(travelMin + prepMin - 2));
    const high = Math.max(low + 5, Math.round(travelMin * 1.4 + prepMin + 3));
    return { distKm, low, high };
  })();

  if (confirmedPhone !== null) {
    const qrData = `BenefitPay ${grandTotal} BHD to +973 33221316 — FixDrive booking ${createdBookingId ?? ""}`;
    const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?data=${encodeURIComponent(qrData)}&size=220x220&margin=10`;
    const PAY_PHONE = "+973 33221316";
    const PAY_NAME = "FixDrive";

    return (
      <div style={{ display: "flex", justifyContent: "center", padding: "24px 16px" }}>
        <Card style={{ maxWidth: 560, padding: 28, width: "100%" }}>
          <div style={{ textAlign: "center" }}>
            <div style={{ fontSize: 56, marginBottom: 8 }}>✅</div>
            <Title2 style={{ marginBottom: 8 }}>Booking confirmed!</Title2>
            <Body1 style={{ marginBottom: 12 }}>
              Your booking at <strong>{garage.name}</strong> is in.
            </Body1>
            {confirmedPhone && (
              <Body1>
                We'll call you on <strong>{confirmedPhone}</strong> to confirm.
              </Body1>
            )}
          </div>

          {/* Services + per-type prices */}
          <div
            style={{
              marginTop: 20,
              padding: 14,
              borderRadius: 10,
              background: "linear-gradient(135deg, rgba(15,52,96,0.06), rgba(83,29,90,0.06))",
              border: "1px solid rgba(15,52,96,0.15)",
            }}
          >
            <Subtitle2>What you booked</Subtitle2>
            <div style={{ marginTop: 8, display: "flex", flexDirection: "column", gap: 4 }}>
              {selectedGarageServices.map((gs) => {
                const chosenType = serviceTypeChoice[gs.serviceId];
                const opt = (SERVICE_TYPES[gs.serviceId] ?? []).find((t) => t.name === chosenType);
                return (
                  <Body1 key={gs.serviceId} style={{ display: "block" }}>
                    {gs.service.name}
                    {opt ? ` · ${opt.name}` : chosenType === "Other"
                      ? ` · ${serviceCustomType[gs.serviceId]?.trim() || "custom"}`
                      : chosenType ? ` · ${chosenType}` : ""}
                  </Body1>
                );
              })}
              {customServices.filter((s) => s.trim()).map((s, i) => (
                <Body1 key={`c-${i}`} style={{ display: "block" }}>Custom: {s}</Body1>
              ))}
              {pickedRental && (
                <Body1 style={{ display: "block", marginTop: 4 }}>
                  Rental: {pickedRental.make} {pickedRental.model}
                </Body1>
              )}
              {pickup && pickupFee > 0 && (
                <Body1 style={{ display: "block", marginTop: 4 }}>
                  Pickup ({pickupType === "FLATBED" ? "🚛 flatbed" : "🚗 driver"})
                </Body1>
              )}
            </div>
            <div
              style={{
                marginTop: 10, paddingTop: 10,
                borderTop: "1px solid rgba(15,52,96,0.15)",
                display: "flex", justifyContent: "space-between",
              }}
            >
              <Subtitle2>Total</Subtitle2>
              <Subtitle2>
                {grandTotal} BHD{totals.hasUnknown ? " + extras" : ""}
              </Subtitle2>
            </div>
            {totals.hasUnknown && (
              <Caption1 style={{ display: "block", marginTop: 4 }}>
                Some items don't have a fixed price; the garage will confirm those.
              </Caption1>
            )}
          </div>

          <div style={{ marginTop: 16 }}>
            <Subtitle2>Payment</Subtitle2>
            <Body1 style={{ marginTop: 6 }}>
              Total to pay:{" "}
              <strong>
                {grandTotal} BHD{totals.hasUnknown ? " + extras at garage" : ""}
              </strong>
            </Body1>
            {pickup && pickupFee > 0 && (
              <Body1 style={{ marginTop: 6 }}>
                🚗 You chose pickup — you can also pay the driver directly when
                they arrive: <strong>cash</strong> or <strong>BenefitPay</strong>.
                Otherwise pay now using the QR below and upload your proof.
              </Body1>
            )}

            <div
              style={{
                marginTop: 14, padding: 14, borderRadius: 10,
                background: "#fff8e6", border: "1px solid #f0c245",
              }}
            >
              <Body1>
                Pay <strong>{grandTotal} BHD</strong> via BenefitPay to{" "}
                <a href={`tel:${PAY_PHONE.replace(/\s/g, "")}`}>
                  <strong>{PAY_PHONE}</strong>
                </a>{" "}
                — beneficiary <strong>{PAY_NAME}</strong>.
              </Body1>
              <div
                style={{
                  marginTop: 10, display: "flex", gap: 14,
                  alignItems: "center", flexWrap: "wrap", justifyContent: "center",
                }}
              >
                <img
                  src={qrUrl}
                  alt="BenefitPay QR"
                  width={180} height={180}
                  style={{ borderRadius: 8, background: "#fff", padding: 6, border: "1px solid #e5e5ea" }}
                />
              </div>
              <Caption1 style={{ display: "block", marginTop: 8, textAlign: "center", color: "#666" }}>
                Open the BenefitPay app → Scan QR → confirm the amount.
              </Caption1>
              <Caption1 style={{ display: "block", marginTop: 4, textAlign: "center", color: "#666" }}>
                Reference:{" "}
                <strong style={{ fontFamily: "monospace" }}>
                  FD-{createdBookingId?.slice(-8) ?? "BOOKING"}
                </strong>
              </Caption1>

              {/* Proof of payment upload */}
              <div style={{ marginTop: 14 }}>
                <Body1 style={{ fontWeight: 600 }}>
                  After you pay, upload a screenshot ↓
                </Body1>
                <Caption1 style={{ display: "block", marginTop: 2, color: "#666" }}>
                  Skip this if you'll pay the driver in cash on arrival.
                </Caption1>
                <input
                  type="file"
                  accept="image/*"
                  style={{ marginTop: 8 }}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    setProofError(null);
                    const reader = new FileReader();
                    reader.onload = () => {
                      const img = new Image();
                      img.onload = () => {
                        const maxDim = 1200;
                        let { width, height } = img;
                        if (width > height && width > maxDim) {
                          height = Math.round((maxDim / width) * height);
                          width = maxDim;
                        } else if (height > maxDim) {
                          width = Math.round((maxDim / height) * width);
                          height = maxDim;
                        }
                        const canvas = document.createElement("canvas");
                        canvas.width = width;
                        canvas.height = height;
                        const ctx = canvas.getContext("2d");
                        if (!ctx) {
                          setProofError("Couldn't process image.");
                          return;
                        }
                        ctx.drawImage(img, 0, 0, width, height);
                        setPaymentProof(canvas.toDataURL("image/jpeg", 0.7));
                      };
                      img.onerror = () => setProofError("Couldn't read image.");
                      img.src = reader.result as string;
                    };
                    reader.onerror = () => setProofError("Couldn't read file.");
                    reader.readAsDataURL(file);
                  }}
                />
                {proofError && (
                  <Caption1 style={{ color: "#b40000", display: "block", marginTop: 4 }}>
                    {proofError}
                  </Caption1>
                )}
                {paymentProof && !proofSubmitted && (
                  <div style={{ marginTop: 10, display: "flex", gap: 10, alignItems: "flex-start" }}>
                    <img
                      src={paymentProof}
                      alt="Payment proof"
                      style={{ width: 120, height: 90, objectFit: "cover", borderRadius: 6, border: "1px solid #e5e5ea" }}
                    />
                    <Button appearance="subtle" onClick={() => setPaymentProof(null)}>
                      Replace
                    </Button>
                  </div>
                )}
                {proofSubmitted && (
                  <MessageBar intent="success" style={{ marginTop: 10 }}>
                    <MessageBarBody>
                      Payment proof submitted. We'll verify and confirm with you on{" "}
                      <strong>{confirmedPhone}</strong>.
                    </MessageBarBody>
                  </MessageBar>
                )}
              </div>
            </div>
          </div>

          {/* Sticky actions — page stays here until the user clicks */}
          <div style={{ display: "flex", gap: 10, marginTop: 18, flexWrap: "wrap", justifyContent: "center" }}>
            {!proofSubmitted && (
              <Button
                appearance="primary"
                size="large"
                disabled={!paymentProof || submittingProof || !createdBookingId}
                onClick={async () => {
                  if (!createdBookingId || !paymentProof) return;
                  setSubmittingProof(true);
                  try {
                    await api.bookings.submitPaymentProof(createdBookingId, paymentProof);
                    setProofSubmitted(true);
                  } catch (e) {
                    setProofError(e instanceof Error ? e.message : "Couldn't submit proof.");
                  } finally {
                    setSubmittingProof(false);
                  }
                }}
              >
                {submittingProof
                  ? "Submitting…"
                  : paymentProof
                  ? "Submit payment proof"
                  : "Upload a screenshot first"}
              </Button>
            )}
            <Button
              appearance={!proofSubmitted ? "subtle" : "primary"}
              size="large"
              onClick={() => nav("/my-bookings")}
            >
              {proofSubmitted
                ? "Done — go to my bookings"
                : pickup && pickupFee > 0
                ? "I'll pay the driver later"
                : "I'll pay at the garage"}
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16, maxWidth: 640 }}>
      <Title2>Book a service at {garage.name}</Title2>

      <Card>
        <Subtitle2>1. Pick one or more services</Subtitle2>
        <Caption1 style={{ display: "block", marginTop: 4 }}>
          Check everything you'd like done in this visit. For some services,
          you can pick a specific type (or write your own).
        </Caption1>

        <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 12 }}>
          {garage.services.map((gs) => {
            const checked = serviceIds.includes(gs.serviceId);
            const types = SERVICE_TYPES[gs.serviceId] ?? [];
            const chosenType = serviceTypeChoice[gs.serviceId] ?? "";
            const isOther = chosenType === "Other";
            return (
              <div
                key={gs.serviceId}
                style={{
                  border: checked ? "2px solid #0f3460" : "1px solid #e5e5ea",
                  borderRadius: 10,
                  padding: 12,
                  background: "white",
                }}
              >
                <Checkbox
                  checked={checked}
                  onChange={(_, d) => {
                    if (d.checked) {
                      setServiceIds([...serviceIds, gs.serviceId]);
                    } else {
                      setServiceIds(serviceIds.filter((id) => id !== gs.serviceId));
                      setServiceTypeChoice((prev) => {
                        const { [gs.serviceId]: _, ...rest } = prev;
                        return rest;
                      });
                      setServiceCustomType((prev) => {
                        const { [gs.serviceId]: _, ...rest } = prev;
                        return rest;
                      });
                    }
                  }}
                  label={gs.service.name}
                />
                {checked && (
                  <div style={{ marginTop: 10, marginLeft: 4 }}>
                    {types.length > 0 ? (
                      <>
                        <Caption1>Pick a type</Caption1>
                        <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 4 }}>
                          {types.map((t) => (
                            <Button
                              key={t.name}
                              size="small"
                              appearance={chosenType === t.name ? "primary" : "outline"}
                              onClick={() =>
                                setServiceTypeChoice({ ...serviceTypeChoice, [gs.serviceId]: t.name })
                              }
                            >
                              {t.name}
                            </Button>
                          ))}
                          <Button
                            size="small"
                            appearance={chosenType === "Other" ? "primary" : "outline"}
                            onClick={() =>
                              setServiceTypeChoice({ ...serviceTypeChoice, [gs.serviceId]: "Other" })
                            }
                          >
                            Other
                          </Button>
                        </div>
                        {isOther && (
                          <Field label="Tell us what you want (price set at the garage)" style={{ marginTop: 8 }}>
                            <Input
                              value={serviceCustomType[gs.serviceId] ?? ""}
                              onChange={(_, d) =>
                                setServiceCustomType({
                                  ...serviceCustomType,
                                  [gs.serviceId]: d.value,
                                })
                              }
                              placeholder='e.g. "Mobil 1 5W-30 fully synthetic"'
                            />
                          </Field>
                        )}
                      </>
                    ) : (
                      <Caption1>No specific types — price confirmed at the garage.</Caption1>
                    )}
                  </div>
                )}
              </div>
            );
          })}

          {/* Custom write-in services */}
          {customServices.map((s, i) => (
            <div
              key={`custom-${i}`}
              style={{
                border: "1px solid #e5e5ea",
                borderRadius: 10,
                padding: 12,
                background: "white",
              }}
            >
              <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                <Caption1>Other service</Caption1>
                <Button
                  size="small"
                  appearance="subtle"
                  onClick={() => setCustomServices(customServices.filter((_, j) => j !== i))}
                >
                  Remove
                </Button>
              </div>
              <Input
                value={s}
                onChange={(_, d) =>
                  setCustomServices(customServices.map((v, j) => (j === i ? d.value : v)))
                }
                placeholder='e.g. "Check rattling noise from front-left wheel"'
                style={{ marginTop: 6, width: "100%" }}
              />
            </div>
          ))}
          <Button
            appearance="outline"
            onClick={() => setCustomServices([...customServices, ""])}
          >
            + Add another service
          </Button>
        </div>
      </Card>

      <Card>
        <Subtitle2>2. Pick a date & time</Subtitle2>
        <Field label="Date" style={{ marginTop: 8 }}>
          <Input type="date" value={date} min={todayISO()} onChange={(_, d) => setDate(d.value)} />
        </Field>
        {serviceId && (
          <div style={{ marginTop: 12 }}>
            {slots === null ? (
              <Spinner size="tiny" label="Loading slots…" />
            ) : slots.length === 0 ? (
              <Body1>
                No slots available
                {slotReason === "closed"
                  ? " — closed this day."
                  : slotReason === "service_not_offered"
                  ? " — service not offered."
                  : "."}
              </Body1>
            ) : (
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                {slots.map((s) => {
                  const d = new Date(s.start);
                  const label = d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
                  return (
                    <Button
                      key={s.start}
                      appearance={slot === s.start ? "primary" : "outline"}
                      onClick={() => setSlot(s.start)}
                    >
                      {label}
                    </Button>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </Card>

      <Card>
        <Subtitle2>3. Rent a car</Subtitle2>
        <Caption1 style={{ display: "block", marginTop: 4 }}>
          If you'd like a rental for the duration of the service, pick one below.
          You can skip this and continue without renting.
        </Caption1>
        <RentalPicker
          rentals={garage.rentals}
          cars={cars}
          carId={carId}
          onPick={async (rental) => {
            const plate = `RNT-${rental.id.slice(-6).toUpperCase()}`;
            const existing = (cars ?? []).find((c) => c.plate === plate);
            setPickedRental(rental);
            if (existing) {
              setCarId(existing.id);
              return;
            }
            const { car } = await api.cars.create({
              make: rental.make,
              model: rental.model,
              year: rental.year,
              plate,
            });
            setCars([...(cars ?? []), car]);
            setCarId(car.id);
          }}
        />
        {carId && (
          <Button
            appearance="subtle"
            onClick={() => {
              setCarId("");
              setPickedRental(null);
            }}
            style={{ marginTop: 12 }}
          >
            Clear rental selection
          </Button>
        )}
        {pickedRental && (
          <div style={{ marginTop: 12, padding: 10, background: "#f5f5f9", borderRadius: 8 }}>
            <Body1>
              Rental: <strong>{pickedRental.make} {pickedRental.model}</strong> · {pickedRental.dailyRateBhd} BHD / day
            </Body1>
          </div>
        )}
      </Card>

      <Card>
        <Subtitle2>4. Pickup</Subtitle2>
        <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 8 }}>
          {garage.offersPickup ? (
            <Checkbox
              checked={pickup}
              onChange={(_, d) => setPickup(!!d.checked)}
              label="Request home pickup & delivery"
            />
          ) : (
            <Caption1>This garage does not offer home pickup.</Caption1>
          )}

          {pickup && (
            <>
              <Body1 style={{ marginTop: 8, fontWeight: 600 }}>How do we pick up your car?</Body1>
              <div style={{ display: "grid", gap: 8, gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))" }}>
                <PickupCard
                  active={pickupType === "DRIVER"}
                  onClick={() => setPickupType("DRIVER")}
                  emoji="🚗"
                  title="Driver pickup"
                  desc="A driver comes to your location and drives your car to the garage. For working cars."
                />
                <PickupCard
                  active={pickupType === "FLATBED"}
                  onClick={() => setPickupType("FLATBED")}
                  emoji="🚛"
                  title="Flatbed truck"
                  desc="A flatbed transports your car. For damaged or non-running cars."
                />
              </div>

              <Body1 style={{ marginTop: 8, fontWeight: 600 }}>Pickup location</Body1>
              <Caption1>
                Tap to share your current location, or type any address — both
                are visible so you can fine-tune either one.
              </Caption1>

              <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
                <Button
                  appearance={pickupLat !== null ? "primary" : "outline"}
                  onClick={async () => {
                    if (!navigator.geolocation) {
                      setLocStatus("error");
                      setLocError("Geolocation isn't supported on this device.");
                      return;
                    }
                    setLocStatus("loading");
                    setLocError(null);
                    navigator.geolocation.getCurrentPosition(
                      async (pos) => {
                        const { latitude, longitude } = pos.coords;
                        setPickupLat(latitude);
                        setPickupLng(longitude);
                        setLocStatus("ok");
                        // Try reverse geocoding for a friendly address; user
                        // can still edit the field freely.
                        try {
                          const r = await fetch(
                            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=18`,
                            { headers: { "Accept-Language": "en" } }
                          );
                          type Addr = {
                            house_number?: string;
                            road?: string;
                            neighbourhood?: string;
                            suburb?: string;
                            city_district?: string;
                            city?: string;
                            village?: string;
                          };
                          const data = (await r.json()) as { address?: Addr };
                          const a = data.address;
                          if (a) {
                            if (a.house_number && !addrHouse) setAddrHouse(a.house_number);
                            if (a.road && !addrRoad) {
                              // road is often "Road 2539" — try to keep just the number
                              const m = a.road.match(/(\d{1,5})/);
                              setAddrRoad(m ? m[1] : a.road);
                            }
                            if (!addrArea) {
                              setAddrArea(
                                a.neighbourhood || a.suburb || a.city_district || a.village || a.city || ""
                              );
                            }
                          }
                        } catch {
                          // best-effort; user can type the address themselves
                        }
                      },
                      (err) => {
                        setLocStatus("error");
                        setLocError(err.message || "Couldn't get your location.");
                      },
                      { enableHighAccuracy: true, timeout: 10000 }
                    );
                  }}
                >
                  📍 {pickupLat !== null ? "Update my location" : "Use my current location"}
                </Button>
                {locStatus === "loading" && <Caption1>Getting your location…</Caption1>}
                {pickupLat !== null && pickupLng !== null && (
                  <>
                    <Caption1>
                      {pickupLat.toFixed(5)}, {pickupLng.toFixed(5)}
                    </Caption1>
                    <a
                      href={`https://www.google.com/maps?q=${pickupLat},${pickupLng}`}
                      target="_blank"
                      rel="noreferrer"
                      style={{ fontSize: 13 }}
                    >
                      View on map ↗
                    </a>
                    <Button
                      appearance="subtle"
                      onClick={() => {
                        setPickupLat(null);
                        setPickupLng(null);
                        setLocStatus("idle");
                      }}
                    >
                      Clear
                    </Button>
                  </>
                )}
              </div>
              {locError && (
                <Caption1 style={{ color: "#b40000" }}>{locError}</Caption1>
              )}

              {eta && (
                <div
                  style={{
                    marginTop: 8,
                    padding: "10px 14px",
                    borderRadius: 10,
                    background:
                      "linear-gradient(135deg, rgba(15,52,96,0.06), rgba(83,29,90,0.06))",
                    border: "1px solid rgba(15,52,96,0.15)",
                    display: "flex",
                    alignItems: "center",
                    gap: 12,
                    flexWrap: "wrap",
                  }}
                >
                  <span style={{ fontSize: 22 }}>⏱️</span>
                  <div>
                    <Body1>
                      <strong>
                        {eta.low === eta.high
                          ? `~${eta.low} min`
                          : `${eta.low}–${eta.high} min`}
                      </strong>{" "}
                      to reach you from {garage.name}
                    </Body1>
                    <Caption1>
                      {eta.distKm.toFixed(1)} km away ·{" "}
                      {pickupType === "FLATBED"
                        ? "flatbed truck"
                        : pickupType === "DRIVER"
                        ? "driver pickup"
                        : "estimate"}
                    </Caption1>
                  </div>
                </div>
              )}

              <Body1 style={{ fontWeight: 600, marginTop: 4 }}>Address</Body1>
              <div
                style={{
                  display: "grid",
                  // Stack vertically on phones so each field is full-width
                  // and the labels never truncate. 2 columns from 520 px up.
                  gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
                  gap: 10,
                }}
              >
                <Field label="House">
                  <Input
                    inputMode="numeric"
                    value={addrHouse}
                    onChange={(_, d) => setAddrHouse(d.value.replace(/[^0-9A-Za-z]/g, "").slice(0, 8))}
                    placeholder="e.g. 2539"
                  />
                </Field>
                <Field label="Road">
                  <Input
                    inputMode="numeric"
                    value={addrRoad}
                    onChange={(_, d) => setAddrRoad(d.value.replace(/[^0-9A-Za-z]/g, "").slice(0, 8))}
                    placeholder="e.g. 421"
                  />
                </Field>
                <Field label="Block">
                  <Input
                    inputMode="numeric"
                    value={addrBlock}
                    onChange={(_, d) => setAddrBlock(d.value.replace(/[^0-9A-Za-z]/g, "").slice(0, 8))}
                    placeholder="e.g. 712"
                  />
                </Field>
                <Field label="Area / city">
                  <Input
                    value={addrArea}
                    onChange={(_, d) => setAddrArea(d.value)}
                    placeholder="e.g. Salmabad, Jidhafs, Seef"
                  />
                </Field>
              </div>
              {pickupAddress && (
                <Caption1 style={{ display: "block", marginTop: -4, color: "#666" }}>
                  We'll show this to the driver: <em>{pickupAddress}</em>
                </Caption1>
              )}

              <Body1 style={{ marginTop: 8, fontWeight: 600 }}>
                Photo of the spot
              </Body1>
              <Caption1>
                Add a picture of your house or the pickup spot so the driver
                recognizes it quickly.
              </Caption1>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    setImgError(null);
                    if (!file.type.startsWith("image/")) {
                      setImgError("Please choose an image file.");
                      return;
                    }
                    // Resize + compress to keep base64 under ~500 KB
                    const reader = new FileReader();
                    reader.onload = () => {
                      const img = new Image();
                      img.onload = () => {
                        const maxDim = 1200;
                        let { width, height } = img;
                        if (width > height && width > maxDim) {
                          height = Math.round((maxDim / width) * height);
                          width = maxDim;
                        } else if (height > maxDim) {
                          width = Math.round((maxDim / height) * width);
                          height = maxDim;
                        }
                        const canvas = document.createElement("canvas");
                        canvas.width = width;
                        canvas.height = height;
                        const ctx = canvas.getContext("2d");
                        if (!ctx) {
                          setImgError("Couldn't process the image.");
                          return;
                        }
                        ctx.drawImage(img, 0, 0, width, height);
                        const dataUrl = canvas.toDataURL("image/jpeg", 0.7);
                        if (dataUrl.length > 1_500_000) {
                          setImgError("Image is too large — please use a smaller one.");
                          return;
                        }
                        setPickupImage(dataUrl);
                      };
                      img.onerror = () => setImgError("Couldn't read the image.");
                      img.src = reader.result as string;
                    };
                    reader.onerror = () => setImgError("Couldn't read the file.");
                    reader.readAsDataURL(file);
                  }}
                />
                {imgError && (
                  <Caption1 style={{ color: "#b40000" }}>{imgError}</Caption1>
                )}
                {pickupImage && (
                  <div style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
                    <img
                      src={pickupImage}
                      alt="Pickup spot"
                      style={{
                        width: 160,
                        height: 120,
                        objectFit: "cover",
                        borderRadius: 8,
                        border: "1px solid #e5e5ea",
                      }}
                    />
                    <Button appearance="subtle" onClick={() => setPickupImage(null)}>
                      Remove photo
                    </Button>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </Card>

      <Card>
        <Subtitle2>5. Your info</Subtitle2>
        <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 8 }}>
          <Field
            label="Phone number — 8 digits"
            required
            validationState={
              pickupPhone.length === 0
                ? "none"
                : isValidPhone(pickupPhone)
                ? "success"
                : "error"
            }
            validationMessage={
              pickupPhone.length > 0 && !isValidPhone(pickupPhone)
                ? `Bahrain phone numbers are exactly 8 digits — you typed ${phoneDigits(pickupPhone).length}.`
                : undefined
            }
          >
            <Input
              type="tel"
              inputMode="numeric"
              value={pickupPhone}
              onChange={(_, d) => setPickupPhone(d.value)}
              placeholder="3322 1316"
              maxLength={14}
              required
            />
          </Field>
          <Field label="Notes — anything else for the garage">
            <Textarea
              value={notes}
              onChange={(_, d) => setNotes(d.value)}
              placeholder="e.g. preferred oil grade, things to check, special instructions…"
            />
          </Field>
        </div>
      </Card>

      {selectedGarageServices.length > 0 && slot && (
        <Card>
          <Subtitle2>Summary</Subtitle2>
          <Body1>
            {selectedGarageServices.length === 1
              ? selectedGarageServices[0].service.name
              : `${selectedGarageServices.length} services`}{" "}
            at {garage.name}
          </Body1>
          <Body1>{new Date(slot).toLocaleString()}</Body1>
          {(totals.servicesSum > 0 || pickupFee > 0 || rentalFee > 0) && (
            <Body1 style={{ marginTop: 6, fontWeight: 600 }}>
              Total: {grandTotal} BHD{totals.hasUnknown ? " + extras at garage" : ""}
            </Body1>
          )}
        </Card>
      )}

      {error && (
        <MessageBar intent="error">
          <MessageBarBody>{error}</MessageBarBody>
        </MessageBar>
      )}

      {/* What's missing — only shown while the form can't yet be submitted */}
      {(() => {
        if (canSubmit) return null;
        const missing: string[] = [];
        if (serviceIds.length === 0) missing.push("Pick at least one service in step 1");
        if (!slot) missing.push("Pick a time slot in step 2");
        if (!isValidPhone(pickupPhone)) missing.push("Enter your 8-digit phone in step 5");
        if (pickup && !pickupType) missing.push("Choose driver or flatbed in step 4");
        if (pickup && !addressOk) missing.push("Fill in House, Road, and Area in step 4");
        if (missing.length === 0) return null;
        return (
          <MessageBar intent="warning">
            <MessageBarBody>
              <strong>Almost there — to confirm, please:</strong>
              <ul style={{ margin: "6px 0 0 0", paddingLeft: 22 }}>
                {missing.map((m) => (
                  <li key={m}>{m}</li>
                ))}
              </ul>
            </MessageBarBody>
          </MessageBar>
        );
      })()}

      <form onSubmit={submit}>
        <Button type="submit" appearance="primary" size="large" disabled={!canSubmit || busy}>
          {busy ? "…" : "Confirm booking"}
        </Button>
      </form>
    </div>
  );
}

function PickupCard({
  active,
  onClick,
  emoji,
  title,
  desc,
}: {
  active: boolean;
  onClick: () => void;
  emoji: string;
  title: string;
  desc: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        appearance: "none",
        background: "white",
        textAlign: "left",
        cursor: "pointer",
        padding: "12px 14px",
        border: active ? "2px solid #0f3460" : "1px solid #e5e5ea",
        borderRadius: 12,
        boxShadow: active
          ? "0 6px 16px rgba(15,52,96,0.2)"
          : "0 2px 6px rgba(0,0,0,0.06)",
      }}
    >
      <div style={{ fontSize: 24 }}>{emoji}</div>
      <div style={{ fontWeight: 600, marginTop: 4 }}>{title}</div>
      <div style={{ fontSize: 13, color: "#555", marginTop: 4 }}>{desc}</div>
      {active && (
        <div style={{ fontSize: 12, color: "#0f3460", marginTop: 6 }}>✓ Selected</div>
      )}
    </button>
  );
}

function RentalPicker({
  rentals,
  cars,
  carId,
  onPick,
}: {
  rentals: RentalCar[];
  cars: Car[] | null;
  carId: string;
  onPick: (rental: RentalCar) => Promise<void>;
}) {
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (rentals.length === 0) {
    return (
      <Body1 style={{ marginTop: 8 }}>
        No rental cars available at this garage.
      </Body1>
    );
  }

  // Map plate → carId so we can show the selected card after creation.
  const plateToCarId = new Map((cars ?? []).map((c) => [c.plate, c.id]));

  async function pick(rental: RentalCar) {
    setBusyId(rental.id);
    setError(null);
    try {
      await onPick(rental);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not pick this car");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div style={{ marginTop: 12 }}>
      <div
        style={{
          display: "grid",
          gap: 12,
          gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))",
        }}
      >
        {rentals.map((r) => {
          const expectedPlate = `RNT-${r.id.slice(-6).toUpperCase()}`;
          const isSelected = plateToCarId.get(expectedPlate) === carId && !!carId;
          const isBusy = busyId === r.id;
          return (
            <button
              key={r.id}
              type="button"
              onClick={() => pick(r)}
              disabled={isBusy}
              style={{
                cursor: isBusy ? "wait" : "pointer",
                appearance: "none",
                padding: 0,
                background: "white",
                border: isSelected ? "2px solid #0f3460" : "1px solid #e5e5ea",
                borderRadius: 12,
                overflow: "hidden",
                boxShadow: isSelected
                  ? "0 6px 16px rgba(15,52,96,0.25)"
                  : "0 2px 6px rgba(0,0,0,0.08)",
                textAlign: "left",
                transition: "transform 120ms, box-shadow 120ms",
              }}
            >
              {r.imageUrl && (
                <img
                  src={r.imageUrl}
                  alt={`${r.make} ${r.model}`}
                  style={{
                    width: "100%",
                    aspectRatio: "16 / 10",
                    objectFit: "cover",
                    display: "block",
                    background: "#f0f0f5",
                  }}
                />
              )}
              <div style={{ padding: "10px 12px" }}>
                <Body1 style={{ display: "block", fontWeight: 600 }}>
                  {r.make} {r.model} · {r.year}
                </Body1>
                <Caption1 style={{ display: "block", marginTop: 2 }}>
                  {r.dailyRateBhd} BHD / day
                </Caption1>
                {isSelected && (
                  <Caption1 style={{ color: "#0f3460", display: "block", marginTop: 4 }}>
                    ✓ Selected
                  </Caption1>
                )}
                {isBusy && (
                  <Caption1 style={{ display: "block", marginTop: 4 }}>Selecting…</Caption1>
                )}
              </div>
            </button>
          );
        })}
      </div>
      {error && (
        <MessageBar intent="error" style={{ marginTop: 8 }}>
          <MessageBarBody>{error}</MessageBarBody>
        </MessageBar>
      )}
    </div>
  );
}
