import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Title2,
  Subtitle2,
  Body1,
  Caption1,
  Card,
  Badge,
  Button,
  Spinner,
  Dialog,
  DialogTrigger,
  DialogSurface,
  DialogBody,
  DialogTitle,
  DialogContent,
  DialogActions,
  Field,
  Textarea,
  Dropdown,
  Option,
  MessageBar,
  MessageBarBody,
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

export function MyBookings() {
  const [bookings, setBookings] = useState<Booking[] | null>(null);

  async function refresh() {
    const { bookings } = await api.bookings.mine();
    setBookings(bookings);
  }
  useEffect(() => { refresh(); }, []);

  if (!bookings) return <Spinner label="Loading bookings…" />;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <Title2>My bookings</Title2>
      {bookings.length === 0 ? (
        <Card>
          <Body1>You don't have any bookings yet.</Body1>
          <Link to="/garages"><Button appearance="primary" style={{ marginTop: 8 }}>Browse garages</Button></Link>
        </Card>
      ) : (
        bookings.map((b) => (
          <BookingCard key={b.id} booking={b} onChange={refresh} />
        ))
      )}
    </div>
  );
}

function BookingCard({ booking, onChange }: { booking: Booking; onChange: () => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function cancel() {
    setBusy(true);
    setError(null);
    try {
      await api.bookings.setStatus(booking.id, "CANCELLED");
      onChange();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to cancel");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12, flexWrap: "wrap" }}>
        <div>
          <Subtitle2>
            {booking.service?.name} at{" "}
            <Link to={`/garages/${booking.garageId}`}>{booking.garage?.name}</Link>
          </Subtitle2>
          <Body1>{new Date(booking.scheduledAt).toLocaleString()}</Body1>
          <Caption1>
            {booking.car ? `${booking.car.make} ${booking.car.model} (${booking.car.plate})` : "No rental"} · {booking.priceBhd} BHD
          </Caption1>
          {booking.pickupRequested && (
            <div style={{ marginTop: 4, display: "flex", gap: 10, flexWrap: "wrap" }}>
              {booking.pickupImage && (
                <a href={booking.pickupImage} target="_blank" rel="noreferrer">
                  <img
                    src={booking.pickupImage}
                    alt="Pickup spot"
                    style={{ width: 100, height: 75, objectFit: "cover", borderRadius: 6, border: "1px solid #e5e5ea" }}
                  />
                </a>
              )}
              <div>
                <Body1>
                  Pickup: {booking.pickupType === "FLATBED" ? "🚛 Flatbed" : booking.pickupType === "DRIVER" ? "🚗 Driver" : "—"} at {booking.pickupAddress ?? "(no address)"}
                </Body1>
                {booking.pickupPhone && <Caption1>Contact: {booking.pickupPhone}</Caption1>}
                {booking.pickupLat !== null && booking.pickupLng !== null && (
                  <Caption1>
                    📍 <a
                      href={`https://www.google.com/maps?q=${booking.pickupLat},${booking.pickupLng}`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Open in maps
                    </a>
                  </Caption1>
                )}
              </div>
            </div>
          )}
          {booking.notes && <Caption1>Note: {booking.notes}</Caption1>}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 6, alignItems: "flex-end" }}>
          <Badge appearance="filled" color={badgeColor(booking.status)}>{booking.status}</Badge>
          <Badge
            appearance="filled"
            color={booking.paymentProof ? "success" : "warning"}
          >
            {booking.paymentProof ? "✅ Paid" : "⚠ Unpaid"}
          </Badge>
        </div>
      </div>

      {error && (
        <MessageBar intent="error" style={{ marginTop: 8 }}>
          <MessageBarBody>{error}</MessageBarBody>
        </MessageBar>
      )}

      <div style={{ display: "flex", gap: 8, marginTop: 12, flexWrap: "wrap" }}>
        <Link to={`/my-bookings/${booking.id}`}>
          <Button appearance="primary">View details</Button>
        </Link>
        {CANCELLABLE.includes(booking.status) && (
          <Button appearance="subtle" onClick={cancel} disabled={busy}>
            Cancel
          </Button>
        )}
        {booking.status === "COMPLETED" && !booking.review && (
          <ReviewDialog bookingId={booking.id} onDone={onChange} />
        )}
        {booking.review && (
          <Caption1>★ {booking.review.rating} — your review</Caption1>
        )}
      </div>
    </Card>
  );
}

function ReviewDialog({ bookingId, onDone }: { bookingId: string; onDone: () => void }) {
  const [open, setOpen] = useState(false);
  const [rating, setRating] = useState("5");
  const [comment, setComment] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit() {
    setBusy(true);
    setError(null);
    try {
      await api.reviews.create({
        bookingId,
        rating: Number(rating),
        comment: comment || undefined,
      });
      setOpen(false);
      onDone();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to submit review");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={(_, d) => setOpen(d.open)}>
      <DialogTrigger disableButtonEnhancement>
        <Button appearance="primary">Leave a review</Button>
      </DialogTrigger>
      <DialogSurface>
        <DialogBody>
          <DialogTitle>Leave a review</DialogTitle>
          <DialogContent>
            <div style={{ display: "flex", flexDirection: "column", gap: 12, marginTop: 8 }}>
              <Field label="Rating">
                <Dropdown
                  value={`${rating} ★`}
                  selectedOptions={[rating]}
                  onOptionSelect={(_, d) => setRating(d.optionValue ?? "5")}
                >
                  {["5", "4", "3", "2", "1"].map((n) => (
                    <Option key={n} value={n} text={`${n} stars`}>{n} ★</Option>
                  ))}
                </Dropdown>
              </Field>
              <Field label="Comment (optional)">
                <Textarea value={comment} onChange={(_, d) => setComment(d.value)} />
              </Field>
              {error && (
                <MessageBar intent="error">
                  <MessageBarBody>{error}</MessageBarBody>
                </MessageBar>
              )}
            </div>
          </DialogContent>
          <DialogActions>
            <DialogTrigger disableButtonEnhancement>
              <Button appearance="secondary">Cancel</Button>
            </DialogTrigger>
            <Button appearance="primary" onClick={submit} disabled={busy}>
              {busy ? "…" : "Submit"}
            </Button>
          </DialogActions>
        </DialogBody>
      </DialogSurface>
    </Dialog>
  );
}
