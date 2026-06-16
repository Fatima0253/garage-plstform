import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  Title2,
  Subtitle2,
  Body1,
  Caption1,
  Card,
  Badge,
  Button,
  Spinner,
  MessageBar,
  MessageBarBody,
  Dialog,
  DialogTrigger,
  DialogSurface,
  DialogBody,
  DialogTitle,
  DialogContent,
  DialogActions,
} from "@fluentui/react-components";
import { api, type Booking, type BookingStatus } from "../lib/api";

function badgeColor(s: BookingStatus): "informative" | "success" | "warning" | "danger" {
  switch (s) {
    case "PENDING": return "informative";
    case "CONFIRMED":
    case "PICKUP_SCHEDULED":
    case "IN_PROGRESS": return "warning";
    case "COMPLETED": return "success";
    case "CANCELLED": return "danger";
  }
}

const CANCELLABLE: BookingStatus[] = ["PENDING", "CONFIRMED", "PICKUP_SCHEDULED"];

// Round-trip pickup fees, kept in sync with Booking.tsx PICKUP_FEE_BHD
const PICKUP_FEE_BHD = { DRIVER: 4, FLATBED: 10 } as const;

export function BookingDetail() {
  const { id } = useParams<{ id: string }>();
  const nav = useNavigate();
  const [booking, setBooking] = useState<Booking | null | undefined>(undefined);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [proofPreview, setProofPreview] = useState<string | null>(null);
  const [proofUploading, setProofUploading] = useState(false);

  async function refresh() {
    if (!id) return;
    try {
      const { bookings } = await api.bookings.mine();
      const found = bookings.find((b) => b.id === id);
      setBooking(found ?? null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Couldn't load booking");
      setBooking(null);
    }
  }
  useEffect(() => { refresh(); }, [id]);

  if (booking === undefined) return <Spinner label="Loading booking…" />;
  if (booking === null) return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <Body1>Booking not found.</Body1>
      <Link to="/my-bookings"><Button>Back to my bookings</Button></Link>
    </div>
  );

  async function cancel() {
    setBusy(true);
    setError(null);
    try {
      await api.bookings.setStatus(booking!.id, "CANCELLED");
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Couldn't cancel");
    } finally {
      setBusy(false);
    }
  }

  async function uploadProof(file: File) {
    setProofUploading(true);
    setError(null);
    try {
      // resize + compress to keep base64 manageable
      const dataUrl = await new Promise<string>((resolve, reject) => {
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
            if (!ctx) { reject(new Error("Canvas error")); return; }
            ctx.drawImage(img, 0, 0, width, height);
            resolve(canvas.toDataURL("image/jpeg", 0.7));
          };
          img.onerror = () => reject(new Error("Couldn't read image"));
          img.src = reader.result as string;
        };
        reader.onerror = () => reject(new Error("Couldn't read file"));
        reader.readAsDataURL(file);
      });
      setProofPreview(dataUrl);
      await api.bookings.submitPaymentProof(booking!.id, dataUrl);
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Couldn't upload proof");
    } finally {
      setProofUploading(false);
    }
  }

  const isCancellable = CANCELLABLE.includes(booking.status);
  const proofShown = proofPreview ?? booking.paymentProof;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16, maxWidth: 640 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
        <Title2>Booking details</Title2>
        <Badge appearance="filled" color={badgeColor(booking.status)}>{booking.status}</Badge>
      </div>

      {error && <MessageBar intent="error"><MessageBarBody>{error}</MessageBarBody></MessageBar>}

      {/* What */}
      <Card>
        <Subtitle2 style={{ display: "block" }}>{booking.service?.name}</Subtitle2>
        <Body1 style={{ display: "block", marginTop: 4 }}>at <strong>{booking.garage?.name}</strong></Body1>
        <Caption1 style={{ display: "block", marginTop: 4 }}>{booking.garage?.area} · {booking.garage?.phone}</Caption1>
        <Body1 style={{ display: "block", marginTop: 8 }}>
          📅 {new Date(booking.scheduledAt).toLocaleString(undefined, {
            weekday: "long", day: "numeric", month: "long", year: "numeric",
            hour: "2-digit", minute: "2-digit",
          })}
        </Body1>
        {booking.car && (
          <Caption1 style={{ display: "block", marginTop: 4 }}>
            Car: {booking.car.make} {booking.car.model} ({booking.car.plate})
          </Caption1>
        )}
        <Caption1 style={{ display: "block", marginTop: 4 }}>
          Reference: <strong style={{ fontFamily: "monospace" }}>FD-{booking.id.slice(-8).toUpperCase()}</strong>
        </Caption1>
      </Card>

      {/* Pickup */}
      {booking.pickupRequested && (
        <Card>
          <Subtitle2 style={{ display: "block" }}>Pickup</Subtitle2>
          <Body1 style={{ display: "block", marginTop: 6 }}>
            {booking.pickupType === "FLATBED" ? "🚛 Flatbed truck" : booking.pickupType === "DRIVER" ? "🚗 Driver" : "—"}
          </Body1>
          {booking.pickupAddress && (
            <Body1 style={{ display: "block", marginTop: 4 }}>
              📍 {booking.pickupAddress}
            </Body1>
          )}
          {booking.pickupPhone && (
            <Body1 style={{ display: "block", marginTop: 4 }}>
              ☎ {booking.pickupPhone}
            </Body1>
          )}
          {booking.pickupLat !== null && booking.pickupLng !== null && (
            <Body1 style={{ display: "block", marginTop: 4 }}>
              <a
                href={`https://www.google.com/maps?q=${booking.pickupLat},${booking.pickupLng}`}
                target="_blank"
                rel="noreferrer"
              >
                Open location on map ↗
              </a>
            </Body1>
          )}
          {booking.pickupImage && (
            <div style={{ marginTop: 8 }}>
              <Caption1 style={{ display: "block", marginBottom: 4 }}>Photo of the spot</Caption1>
              <a href={booking.pickupImage} target="_blank" rel="noreferrer">
                <img
                  src={booking.pickupImage}
                  alt="Pickup spot"
                  style={{ width: 160, height: 120, objectFit: "cover", borderRadius: 8, border: "1px solid #e5e5ea" }}
                />
              </a>
            </div>
          )}
        </Card>
      )}

      {/* Notes */}
      {booking.notes && (
        <Card>
          <Subtitle2 style={{ display: "block" }}>Notes</Subtitle2>
          <Body1 style={{ display: "block", marginTop: 6, whiteSpace: "pre-wrap" }}>
            {booking.notes}
          </Body1>
        </Card>
      )}

      {/* Payment summary + proof */}
      <Card>
        <Subtitle2 style={{ display: "block" }}>Payment</Subtitle2>

        {(() => {
          const pickupFee =
            booking.pickupRequested && booking.pickupType
              ? PICKUP_FEE_BHD[booking.pickupType as keyof typeof PICKUP_FEE_BHD] ?? 0
              : 0;
          const servicePrice = booking.priceBhd ?? 0;
          const total = servicePrice + pickupFee;
          const reference = `FD-${booking.id.slice(-8).toUpperCase()}`;
          const qrData = `BenefitPay ${total} BHD to +973 33221316 — FixDrive ${reference}`;
          const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?data=${encodeURIComponent(qrData)}&size=220x220&margin=10`;
          return (
            <div
              style={{
                marginTop: 8,
                padding: 12,
                borderRadius: 10,
                background: "linear-gradient(135deg, rgba(15,52,96,0.06), rgba(83,29,90,0.06))",
                border: "1px solid rgba(15,52,96,0.15)",
              }}
            >
              {servicePrice > 0 && (
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <Body1>
                    Service{booking.service?.hasTypes ? " (base)" : ""}
                  </Body1>
                  <Body1>{servicePrice} BHD</Body1>
                </div>
              )}
              {pickupFee > 0 && (
                <div style={{ display: "flex", justifyContent: "space-between", marginTop: 4 }}>
                  <Body1>
                    Pickup ({booking.pickupType === "FLATBED" ? "🚛 flatbed" : "🚗 driver"})
                  </Body1>
                  <Body1>{pickupFee} BHD</Body1>
                </div>
              )}
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  marginTop: 8,
                  paddingTop: 8,
                  borderTop: "1px solid rgba(15,52,96,0.15)",
                }}
              >
                <Subtitle2>Total</Subtitle2>
                <Subtitle2>{total} BHD</Subtitle2>
              </div>
              {booking.service?.hasTypes && (
                <Caption1 style={{ display: "block", marginTop: 6 }}>
                  Final service price is confirmed with the garage based on the
                  type / brand / grade you picked.
                </Caption1>
              )}

              {/* How to pay — always shown so the customer can come back to it */}
              <div
                style={{
                  marginTop: 14, padding: 14, borderRadius: 10,
                  background: "#fff8e6", border: "1px solid #f0c245",
                }}
              >
                <Body1 style={{ fontWeight: 600 }}>How to pay</Body1>
                <Body1 style={{ marginTop: 6 }}>
                  Pay <strong>{total} BHD</strong> via BenefitPay to{" "}
                  <a href="tel:+97333221316"><strong>+973 33221316</strong></a>{" "}
                  — beneficiary <strong>FixDrive</strong>.
                </Body1>
                {booking.pickupRequested && (
                  <Body1 style={{ marginTop: 6 }}>
                    🚗 You chose pickup — you can also pay the driver directly
                    when they arrive: <strong>cash</strong> or{" "}
                    <strong>BenefitPay</strong>.
                  </Body1>
                )}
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
                  <strong style={{ fontFamily: "monospace" }}>{reference}</strong>
                </Caption1>
              </div>
            </div>
          );
        })()}

        {proofShown ? (
          <div style={{ marginTop: 8, display: "flex", gap: 12, alignItems: "flex-start", flexWrap: "wrap" }}>
            <a href={proofShown} target="_blank" rel="noreferrer">
              <img
                src={proofShown}
                alt="Payment proof"
                style={{ width: 160, height: 120, objectFit: "cover", borderRadius: 8, border: "1px solid #e5e5ea" }}
              />
            </a>
            <div>
              <Body1 style={{ display: "block" }}>✅ Proof uploaded</Body1>
              <Caption1 style={{ display: "block", marginTop: 4, color: "#666" }}>
                We'll verify and confirm shortly.
              </Caption1>
              <Caption1 style={{ display: "block", marginTop: 8 }}>
                <label style={{ cursor: "pointer", color: "#0f3460", textDecoration: "underline" }}>
                  Replace proof
                  <input
                    type="file"
                    accept="image/*"
                    style={{ display: "none" }}
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) uploadProof(f);
                    }}
                  />
                </label>
              </Caption1>
            </div>
          </div>
        ) : (
          <div style={{ marginTop: 8 }}>
            <Body1 style={{ display: "block" }}>
              Paid? Upload a screenshot of your transfer so we can confirm.
            </Body1>
            <input
              type="file"
              accept="image/*"
              style={{ marginTop: 8 }}
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) uploadProof(f);
              }}
            />
            {proofUploading && <Caption1 style={{ display: "block", marginTop: 6 }}>Uploading…</Caption1>}
          </div>
        )}
      </Card>

      {/* Actions */}
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
        <Link to="/my-bookings">
          <Button>← Back to my bookings</Button>
        </Link>
        {booking.status === "COMPLETED" && !booking.review && (
          <Link to="/my-bookings">
            <Button appearance="primary">Leave a review</Button>
          </Link>
        )}
        {isCancellable && (
          <Dialog>
            <DialogTrigger disableButtonEnhancement>
              <Button appearance="outline" disabled={busy}>
                Cancel this booking
              </Button>
            </DialogTrigger>
            <DialogSurface>
              <DialogBody>
                <DialogTitle>Cancel this booking?</DialogTitle>
                <DialogContent>
                  This can't be undone. The garage will be notified.
                </DialogContent>
                <DialogActions>
                  <DialogTrigger disableButtonEnhancement>
                    <Button appearance="secondary">Keep booking</Button>
                  </DialogTrigger>
                  <DialogTrigger disableButtonEnhancement>
                    <Button appearance="primary" onClick={cancel} disabled={busy}>
                      Yes, cancel it
                    </Button>
                  </DialogTrigger>
                </DialogActions>
              </DialogBody>
            </DialogSurface>
          </Dialog>
        )}
        {booking.status === "PENDING" && (
          <Button appearance="primary" onClick={() => nav("/my-bookings")} disabled={busy}>
            All good — keep this booking
          </Button>
        )}
      </div>
    </div>
  );
}
