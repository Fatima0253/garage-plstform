import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Title2,
  Field,
  Input,
  Textarea,
  Checkbox,
  Button,
  MessageBar,
  MessageBarBody,
  Card,
} from "@fluentui/react-components";
import { api, ApiError } from "../lib/api";

export function RegisterGarage() {
  const nav = useNavigate();
  const [name, setName] = useState("");
  const [area, setArea] = useState("");
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [description, setDescription] = useState("");
  const [pickup, setPickup] = useState(false);
  const [rentals, setRentals] = useState(false);
  const [radius, setRadius] = useState<string>("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await api.garages.create({
        name,
        area,
        address,
        phone,
        description: description || undefined,
        offersPickup: pickup,
        offersRentals: rentals,
        pickupRadiusKm: radius ? Number(radius) : undefined,
      });
      nav("/dashboard");
    } catch (err) {
      if (err instanceof ApiError && err.status === 409) {
        nav("/dashboard");
        return;
      }
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card style={{ maxWidth: 560 }}>
      <Title2>Register your garage</Title2>
      <form onSubmit={submit} style={{ display: "flex", flexDirection: "column", gap: 12, marginTop: 16 }}>
        <Field label="Name" required>
          <Input value={name} onChange={(_, d) => setName(d.value)} required />
        </Field>
        <Field label="Area (e.g. Manama, Riffa, Sitra)" required>
          <Input value={area} onChange={(_, d) => setArea(d.value)} required />
        </Field>
        <Field label="Address" required>
          <Input value={address} onChange={(_, d) => setAddress(d.value)} required />
        </Field>
        <Field label="Phone" required>
          <Input value={phone} onChange={(_, d) => setPhone(d.value)} required />
        </Field>
        <Field label="Description (optional)">
          <Textarea value={description} onChange={(_, d) => setDescription(d.value)} />
        </Field>
        <Checkbox checked={pickup} onChange={(_, d) => setPickup(!!d.checked)} label="Offers home pickup & delivery" />
        {pickup && (
          <Field label="Pickup radius (km)">
            <Input type="number" value={radius} onChange={(_, d) => setRadius(d.value)} />
          </Field>
        )}
        <Checkbox checked={rentals} onChange={(_, d) => setRentals(!!d.checked)} label="Offers rental cars" />
        {error && (
          <MessageBar intent="error">
            <MessageBarBody>{error}</MessageBarBody>
          </MessageBar>
        )}
        <Button type="submit" appearance="primary" disabled={busy}>
          {busy ? "…" : "Create garage"}
        </Button>
      </form>
    </Card>
  );
}
