import { useEffect, useState } from "react";
import {
  Title2,
  Subtitle2,
  Body1,
  Card,
  Field,
  Input,
  Button,
  Spinner,
} from "@fluentui/react-components";
import { api, type Car } from "../lib/api";

export function MyCars() {
  const [cars, setCars] = useState<Car[] | null>(null);
  const [make, setMake] = useState("");
  const [model, setModel] = useState("");
  const [year, setYear] = useState("");
  const [plate, setPlate] = useState("");
  const [busy, setBusy] = useState(false);

  async function refresh() {
    const { cars } = await api.cars.list();
    setCars(cars);
  }
  useEffect(() => { refresh(); }, []);

  async function add(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      await api.cars.create({ make, model, year: Number(year), plate });
      setMake(""); setModel(""); setYear(""); setPlate("");
      refresh();
    } finally {
      setBusy(false);
    }
  }

  async function remove(id: string) {
    await api.cars.remove(id);
    refresh();
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <Title2>My cars</Title2>
      <Card>
        <Subtitle2>Add a car</Subtitle2>
        <form onSubmit={add} style={{ display: "grid", gap: 12, gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", alignItems: "end", marginTop: 8 }}>
          <Field label="Make"><Input value={make} onChange={(_, d) => setMake(d.value)} required /></Field>
          <Field label="Model"><Input value={model} onChange={(_, d) => setModel(d.value)} required /></Field>
          <Field label="Year"><Input type="number" value={year} onChange={(_, d) => setYear(d.value)} required /></Field>
          <Field label="Plate"><Input value={plate} onChange={(_, d) => setPlate(d.value)} required /></Field>
          <Button type="submit" appearance="primary" disabled={busy}>Add</Button>
        </form>
      </Card>
      {!cars ? <Spinner /> : (
        <div style={{ display: "grid", gap: 12, gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))" }}>
          {cars.map((c) => (
            <Card key={c.id}>
              <Subtitle2>{c.make} {c.model}</Subtitle2>
              <Body1>{c.year} · {c.plate}</Body1>
              <Button appearance="subtle" onClick={() => remove(c.id)}>Remove</Button>
            </Card>
          ))}
          {cars.length === 0 && <Body1>No cars yet — add one above.</Body1>}
        </div>
      )}
    </div>
  );
}
