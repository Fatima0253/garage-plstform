import { useEffect, useMemo, useState } from "react";
import {
  Title2,
  Subtitle2,
  Body1,
  Caption1,
  Card,
  Input,
  Field,
  Spinner,
  Badge,
  Dropdown,
  Option,
} from "@fluentui/react-components";
import { api, type Booking, type BookingStatus } from "../lib/api";

type Stats = {
  counts: { bookings: number; users: number; garages: number; rentals: number; services: number };
  byStatus: { status: BookingStatus; count: number }[];
};

const STATUS_FILTERS: Array<BookingStatus | "ALL"> = [
  "ALL",
  "PENDING",
  "CONFIRMED",
  "PICKUP_SCHEDULED",
  "IN_PROGRESS",
  "COMPLETED",
  "CANCELLED",
];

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

export function Admin() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [bookings, setBookings] = useState<Booking[] | null>(null);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<BookingStatus | "ALL">("ALL");

  useEffect(() => {
    api.admin.stats().then(setStats).catch(() => setStats(null));
    api.admin.bookings().then(({ bookings }) => setBookings(bookings)).catch(() => setBookings([]));
  }, []);

  const filtered = useMemo(() => {
    if (!bookings) return null;
    const needle = q.trim().toLowerCase();
    return bookings.filter((b) => {
      if (status !== "ALL" && b.status !== status) return false;
      if (!needle) return true;
      const hay = [
        b.customer?.email,
        b.customer?.name,
        b.garage?.name,
        b.garage?.area,
        b.service?.name,
        b.pickupPhone,
        b.pickupAddress,
        b.car?.make,
        b.car?.model,
        b.car?.plate,
      ].filter(Boolean).join(" ").toLowerCase();
      return hay.includes(needle);
    });
  }, [bookings, q, status]);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <Title2>Admin · everything on the platform</Title2>

      {/* Stats row */}
      {stats ? (
        <div style={{ display: "grid", gap: 12, gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))" }}>
          <StatCard label="Bookings" value={stats.counts.bookings} />
          <StatCard label="Users" value={stats.counts.users} />
          <StatCard label="Garages" value={stats.counts.garages} />
          <StatCard label="Rental cars" value={stats.counts.rentals} />
          <StatCard label="Services" value={stats.counts.services} />
        </div>
      ) : (
        <Spinner size="tiny" label="Loading stats…" />
      )}

      {stats && stats.byStatus.length > 0 && (
        <Card>
          <Subtitle2>Bookings by status</Subtitle2>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 8 }}>
            {stats.byStatus.map((s) => (
              <Badge key={s.status} appearance="tint" color={badgeColor(s.status)}>
                {s.status} · {s.count}
              </Badge>
            ))}
          </div>
        </Card>
      )}

      {/* Filter row */}
      <div style={{ display: "grid", gap: 12, gridTemplateColumns: "1fr 200px", alignItems: "end" }}>
        <Field label="Search">
          <Input
            value={q}
            onChange={(_, d) => setQ(d.value)}
            placeholder="Search email, garage, plate, phone, address…"
          />
        </Field>
        <Field label="Status">
          <Dropdown
            value={status}
            selectedOptions={[status]}
            onOptionSelect={(_, d) => setStatus((d.optionValue as BookingStatus | "ALL") ?? "ALL")}
          >
            {STATUS_FILTERS.map((s) => (
              <Option key={s} value={s} text={s}>{s}</Option>
            ))}
          </Dropdown>
        </Field>
      </div>

      {/* List */}
      {!filtered ? (
        <Spinner label="Loading bookings…" />
      ) : filtered.length === 0 ? (
        <Card><Body1>No bookings match.</Body1></Card>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <Caption1>{filtered.length} of {bookings!.length} bookings</Caption1>
          {filtered.map((b) => (
            <AdminBookingCard key={b.id} b={b} />
          ))}
        </div>
      )}
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <Card style={{ padding: 14 }}>
      <Caption1>{label}</Caption1>
      <div style={{ fontSize: 28, fontWeight: 700, lineHeight: 1.1, marginTop: 4 }}>{value}</div>
    </Card>
  );
}

function AdminBookingCard({ b }: { b: Booking }) {
  return (
    <Card>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12, flexWrap: "wrap" }}>
        <div style={{ flex: "1 1 240px" }}>
          <Subtitle2>
            {b.service?.name ?? "(service)"} · {b.garage?.name ?? "(garage)"}
          </Subtitle2>
          <Body1>{new Date(b.scheduledAt).toLocaleString()}</Body1>
          <Caption1>
            {b.garage?.area} · {b.priceBhd} BHD
            {b.service?.hasTypes ? " (starting price)" : ""}
          </Caption1>
        </div>
        <Badge appearance="filled" color={badgeColor(b.status)}>{b.status}</Badge>
      </div>

      <div style={{ marginTop: 10, display: "grid", gap: 4 }}>
        <Body1>
          <strong>Customer:</strong> {b.customer?.name} · {b.customer?.email}
        </Body1>
        {b.car && (
          <Body1>
            <strong>Car:</strong> {b.car.make} {b.car.model} ({b.car.plate})
          </Body1>
        )}
        {b.pickupRequested && (
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "flex-start", marginTop: 4 }}>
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
                <strong>Pickup:</strong>{" "}
                {b.pickupType === "FLATBED" ? "🚛 Flatbed" : b.pickupType === "DRIVER" ? "🚗 Driver" : "—"} — {b.pickupAddress ?? "no address"}
              </Body1>
              {b.pickupPhone && <Body1><strong>Phone:</strong> {b.pickupPhone}</Body1>}
              {b.pickupLat !== null && b.pickupLng !== null && (
                <Body1>
                  📍 <a
                    href={`https://www.google.com/maps?q=${b.pickupLat},${b.pickupLng}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Open in Google Maps ({b.pickupLat.toFixed(5)}, {b.pickupLng.toFixed(5)})
                  </a>
                </Body1>
              )}
            </div>
          </div>
        )}
        {b.notes && <Caption1>Note: {b.notes}</Caption1>}
        <Caption1>Booked {new Date(b.scheduledAt).toLocaleDateString()} · ref {b.id.slice(-10)}</Caption1>
      </div>
    </Card>
  );
}
