import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Title2,
  Subtitle2,
  Body1,
  Card,
  Button,
  Field,
  Input,
  Dropdown,
  Option,
  Spinner,
  TabList,
  Tab,
  type SelectTabEventHandler,
  Badge,
} from "@fluentui/react-components";
import {
  api,
  type GarageDetail,
  type Service,
  type Booking,
  type BookingStatus,
} from "../lib/api";

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function minToHHMM(m: number) {
  const h = Math.floor(m / 60).toString().padStart(2, "0");
  const mm = (m % 60).toString().padStart(2, "0");
  return `${h}:${mm}`;
}
function hhmmToMin(s: string) {
  const [h, m] = s.split(":").map(Number);
  return h * 60 + m;
}

export function OwnerDashboard() {
  const [tab, setTab] = useState<"overview" | "services" | "hours" | "bookings">("overview");
  const onTab: SelectTabEventHandler = (_, d) => setTab(d.value as typeof tab);

  const [garage, setGarage] = useState<GarageDetail | null | undefined>(undefined);
  const [services, setServices] = useState<Service[]>([]);
  const [bookings, setBookings] = useState<Booking[] | null>(null);

  async function refresh() {
    const [g, s] = await Promise.all([api.garages.mine(), api.services()]);
    setGarage(g.garage);
    setServices(s.services);
  }

  useEffect(() => {
    refresh();
    api.bookings.forGarage().then((b) => setBookings(b.bookings)).catch(() => setBookings([]));
  }, []);

  if (garage === undefined) return <Spinner label="Loading…" />;

  if (garage === null) {
    return (
      <Card>
        <Title2>You don't have a garage yet</Title2>
        <Body1>Register your garage to start receiving bookings.</Body1>
        <div style={{ marginTop: 12 }}>
          <Link to="/register-garage">
            <Button appearance="primary">Register a garage</Button>
          </Link>
        </div>
      </Card>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <Title2>{garage.name}</Title2>
      <TabList selectedValue={tab} onTabSelect={onTab}>
        <Tab value="overview">Overview</Tab>
        <Tab value="services">Services</Tab>
        <Tab value="hours">Working hours</Tab>
        <Tab value="bookings">Bookings</Tab>
      </TabList>

      {tab === "overview" && <Overview garage={garage} />}
      {tab === "services" && (
        <ServicesTab garage={garage} services={services} onChange={refresh} />
      )}
      {tab === "hours" && <HoursTab garage={garage} onChange={refresh} />}
      {tab === "bookings" && (
        <BookingsTab bookings={bookings} onChange={() =>
          api.bookings.forGarage().then((b) => setBookings(b.bookings))
        } />
      )}
    </div>
  );
}

function Overview({ garage }: { garage: GarageDetail }) {
  return (
    <Card>
      <Subtitle2>{garage.area} · {garage.phone}</Subtitle2>
      <Body1>{garage.address}</Body1>
      <Body1>★ {garage.rating.toFixed(1)} ({garage.reviewCount} reviews)</Body1>
      <Body1>
        {garage.offersPickup ? `Pickup available (${garage.pickupRadiusKm ?? "?"} km radius)` : "No pickup"}
        {" · "}
        {garage.offersRentals ? "Rentals offered" : "No rentals"}
      </Body1>
    </Card>
  );
}

function ServicesTab({
  garage,
  services,
  onChange,
}: {
  garage: GarageDetail;
  services: Service[];
  onChange: () => void;
}) {
  const [serviceId, setServiceId] = useState<string>("");
  const [price, setPrice] = useState("");
  const [duration, setDuration] = useState("");
  const [busy, setBusy] = useState(false);

  const available = services.filter((s) => !garage.services.some((g) => g.serviceId === s.id));

  async function add(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      await api.garages.addService({
        serviceId,
        priceBhd: Number(price),
        durationMinutes: Number(duration),
      });
      setServiceId("");
      setPrice("");
      setDuration("");
      onChange();
    } finally {
      setBusy(false);
    }
  }

  async function remove(id: string) {
    await api.garages.removeService(id);
    onChange();
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <Card>
        <Subtitle2>Add a service</Subtitle2>
        <form onSubmit={add} style={{ display: "grid", gap: 12, gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", alignItems: "end", marginTop: 8 }}>
          <Field label="Service">
            <Dropdown
              value={services.find((s) => s.id === serviceId)?.name ?? ""}
              selectedOptions={serviceId ? [serviceId] : []}
              onOptionSelect={(_, d) => setServiceId(d.optionValue ?? "")}
            >
              {available.map((s) => (
                <Option key={s.id} value={s.id}>{s.name}</Option>
              ))}
            </Dropdown>
          </Field>
          <Field label="Price (BHD)">
            <Input type="number" step="0.5" value={price} onChange={(_, d) => setPrice(d.value)} required />
          </Field>
          <Field label="Duration (min)">
            <Input type="number" step="15" value={duration} onChange={(_, d) => setDuration(d.value)} required />
          </Field>
          <Button type="submit" appearance="primary" disabled={busy || !serviceId}>Add</Button>
        </form>
      </Card>
      <Card>
        <Subtitle2>Current services</Subtitle2>
        <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 8 }}>
          {garage.services.map((gs) => (
            <div key={gs.id} style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
              <Body1 style={{ flex: "1 1 140px" }}>{gs.service.name}</Body1>
              <Body1>{gs.priceBhd} BHD</Body1>
              <Body1>{gs.durationMinutes} min</Body1>
              <Button appearance="subtle" onClick={() => remove(gs.serviceId)}>Remove</Button>
            </div>
          ))}
          {garage.services.length === 0 && <Body1>No services yet.</Body1>}
        </div>
      </Card>
    </div>
  );
}

function HoursTab({ garage, onChange }: { garage: GarageDetail; onChange: () => void }) {
  const initial = DAYS.map((_, dow) => {
    const h = garage.hours.find((x) => x.dayOfWeek === dow);
    return {
      dayOfWeek: dow,
      open: h ? minToHHMM(h.openMin) : "",
      close: h ? minToHHMM(h.closeMin) : "",
    };
  });
  const [rows, setRows] = useState(initial);
  const [busy, setBusy] = useState(false);

  function set(dow: number, k: "open" | "close", v: string) {
    setRows(rows.map((r) => (r.dayOfWeek === dow ? { ...r, [k]: v } : r)));
  }

  async function save() {
    setBusy(true);
    try {
      const hours = rows
        .filter((r) => r.open && r.close)
        .map((r) => ({ dayOfWeek: r.dayOfWeek, openMin: hhmmToMin(r.open), closeMin: hhmmToMin(r.close) }));
      await api.garages.setHours(hours);
      onChange();
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card>
      <Subtitle2>Working hours</Subtitle2>
      <Body1>Leave a day blank to mark it closed.</Body1>
      <div style={{ display: "grid", gap: 8, marginTop: 12 }}>
        {rows.map((r) => (
          <div key={r.dayOfWeek} style={{ display: "grid", gridTemplateColumns: "80px 1fr 1fr", gap: 8, alignItems: "center" }}>
            <Body1>{DAYS[r.dayOfWeek]}</Body1>
            <Input type="time" value={r.open} onChange={(_, d) => set(r.dayOfWeek, "open", d.value)} />
            <Input type="time" value={r.close} onChange={(_, d) => set(r.dayOfWeek, "close", d.value)} />
          </div>
        ))}
      </div>
      <div style={{ marginTop: 16 }}>
        <Button appearance="primary" onClick={save} disabled={busy}>Save hours</Button>
      </div>
    </Card>
  );
}

const NEXT_OWNER: Record<BookingStatus, BookingStatus[]> = {
  PENDING: ["CONFIRMED", "CANCELLED"],
  CONFIRMED: ["PICKUP_SCHEDULED", "IN_PROGRESS", "CANCELLED"],
  PICKUP_SCHEDULED: ["IN_PROGRESS", "CANCELLED"],
  IN_PROGRESS: ["COMPLETED", "CANCELLED"],
  COMPLETED: [],
  CANCELLED: [],
};

function BookingsTab({ bookings, onChange }: { bookings: Booking[] | null; onChange: () => void }) {
  if (!bookings) return <Spinner label="Loading bookings…" />;
  if (bookings.length === 0) return <Card><Body1>No bookings yet.</Body1></Card>;
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      {bookings.map((b) => (
        <Card key={b.id}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            <Subtitle2 style={{ flex: "1 1 200px" }}>{b.service?.name}{b.car ? ` · ${b.car.make} ${b.car.model} (${b.car.plate})` : ""}</Subtitle2>
            <Badge appearance="filled" color={badgeColor(b.status)}>{b.status}</Badge>
          </div>
          <Body1>{new Date(b.scheduledAt).toLocaleString()}</Body1>
          <Body1>Customer: {b.customer?.name} · {b.customer?.email}</Body1>
          {b.pickupRequested && (
            <div style={{ marginTop: 4, display: "flex", gap: 12, flexWrap: "wrap", alignItems: "flex-start" }}>
              {b.pickupImage && (
                <a href={b.pickupImage} target="_blank" rel="noreferrer">
                  <img
                    src={b.pickupImage}
                    alt="Pickup spot"
                    style={{ width: 120, height: 90, objectFit: "cover", borderRadius: 6, border: "1px solid #e5e5ea" }}
                  />
                </a>
              )}
              <div>
                <Body1>
                  Pickup: {b.pickupType === "FLATBED" ? "🚛 Flatbed" : b.pickupType === "DRIVER" ? "🚗 Driver" : "—"} — {b.pickupAddress ?? "no address"}
                </Body1>
                {b.pickupPhone && <Body1>Contact: {b.pickupPhone}</Body1>}
                {b.pickupLat !== null && b.pickupLng !== null && (
                  <Body1>
                    <a
                      href={`https://www.google.com/maps?q=${b.pickupLat},${b.pickupLng}`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      📍 Open in maps ({b.pickupLat.toFixed(5)}, {b.pickupLng.toFixed(5)})
                    </a>
                  </Body1>
                )}
              </div>
            </div>
          )}
          {b.notes && <Body1>Note: {b.notes}</Body1>}
          <div style={{ display: "flex", gap: 8, marginTop: 8, flexWrap: "wrap" }}>
            {NEXT_OWNER[b.status].map((next) => (
              <Button
                key={next}
                appearance={next === "CANCELLED" ? "subtle" : "primary"}
                onClick={async () => {
                  await api.bookings.setStatus(b.id, next);
                  onChange();
                }}
              >
                {next}
              </Button>
            ))}
          </div>
        </Card>
      ))}
    </div>
  );
}

function badgeColor(s: BookingStatus): "informative" | "success" | "warning" | "danger" | "subtle" {
  switch (s) {
    case "PENDING": return "informative";
    case "CONFIRMED":
    case "PICKUP_SCHEDULED":
    case "IN_PROGRESS": return "warning";
    case "COMPLETED": return "success";
    case "CANCELLED": return "danger";
  }
}
