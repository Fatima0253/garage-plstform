import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Title2,
  Body1,
  Caption1,
  Subtitle2,
  Spinner,
  Input,
  Field,
  makeStyles,
  shorthands,
  tokens,
  Button,
} from "@fluentui/react-components";
import { api, type RentalCarWithGarage } from "../lib/api";

const useStyles = makeStyles({
  grid: {
    display: "grid",
    ...shorthands.gap("16px"),
    gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))",
  },
  card: {
    backgroundColor: tokens.colorNeutralBackground1,
    borderRadius: tokens.borderRadiusLarge,
    overflow: "hidden",
    boxShadow: tokens.shadow4,
    display: "flex",
    flexDirection: "column",
  },
  img: {
    width: "100%",
    aspectRatio: "16 / 10",
    objectFit: "cover",
    display: "block",
    backgroundColor: tokens.colorNeutralBackground3,
  },
  body: {
    ...shorthands.padding("14px", "16px"),
    display: "flex",
    flexDirection: "column",
    ...shorthands.gap("4px"),
    flex: 1,
  },
  priceRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "baseline",
    marginTop: "8px",
  },
  price: {
    fontSize: "20px",
    fontWeight: 600,
    color: tokens.colorBrandForeground1,
  },
  ctaRow: {
    marginTop: "12px",
  },
});

export function Rentals() {
  const styles = useStyles();
  const [rentals, setRentals] = useState<RentalCarWithGarage[] | null>(null);
  const [q, setQ] = useState("");

  useEffect(() => {
    api.rentals.list().then(({ rentals }) => setRentals(rentals));
  }, []);

  const filtered = useMemo(() => {
    if (!rentals) return null;
    const needle = q.trim().toLowerCase();
    if (!needle) return rentals;
    return rentals.filter(
      (r) =>
        r.make.toLowerCase().includes(needle) ||
        r.model.toLowerCase().includes(needle) ||
        r.garage.area.toLowerCase().includes(needle) ||
        r.garage.name.toLowerCase().includes(needle)
    );
  }, [rentals, q]);

  if (!rentals) return <Spinner label="Loading rentals…" />;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <Title2>Rental cars in Bahrain</Title2>
      <Body1>
        Pick up a rental from any of our partner garages — perfect while yours is being
        serviced.
      </Body1>

      <Field label="Search">
        <Input
          placeholder="Search by make, model, area or garage"
          value={q}
          onChange={(_, d) => setQ(d.value)}
        />
      </Field>

      <div className={styles.grid}>
        {filtered!.map((r) => (
          <div key={r.id} className={styles.card}>
            {r.imageUrl && <img src={r.imageUrl} alt={`${r.make} ${r.model}`} className={styles.img} />}
            <div className={styles.body}>
              <Subtitle2 style={{ display: "block" }}>{r.make} {r.model} · {r.year}</Subtitle2>
              <Caption1 style={{ display: "block", marginTop: 2 }}>
                at <Link to={`/garages/${r.garage.id}`}>{r.garage.name}</Link> · {r.garage.area}
              </Caption1>
              <div className={styles.priceRow}>
                <span className={styles.price}>{r.dailyRateBhd} BHD</span>
                <Caption1>/ day</Caption1>
              </div>
              <div className={styles.ctaRow}>
                <Link to={`/garages/${r.garage.id}`}>
                  <Button appearance="primary" size="small">View garage</Button>
                </Link>
              </div>
            </div>
          </div>
        ))}
        {filtered!.length === 0 && <Body1>No rentals match that search.</Body1>}
      </div>
    </div>
  );
}
