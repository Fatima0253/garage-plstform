import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Body1,
  Caption1,
  Spinner,
  Subtitle2,
  Badge,
  Input,
  Field,
  makeStyles,
  shorthands,
  tokens,
} from "@fluentui/react-components";
import { api, type Garage } from "../lib/api";

const useStyles = makeStyles({
  grid: {
    display: "grid",
    ...shorthands.gap("16px"),
    gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
  },
  card: {
    display: "block",
    textDecorationLine: "none",
    color: "inherit",
    backgroundColor: tokens.colorNeutralBackground1,
    borderRadius: tokens.borderRadiusLarge,
    overflow: "hidden",
    boxShadow: tokens.shadow4,
    transitionProperty: "transform, box-shadow",
    transitionDuration: "150ms",
    ":hover": {
      transform: "translateY(-2px)",
      boxShadow: tokens.shadow16,
    },
  },
  imageWrap: {
    width: "100%",
    aspectRatio: "16 / 9",
    backgroundColor: tokens.colorNeutralBackground3,
    overflow: "hidden",
  },
  image: {
    width: "100%",
    height: "100%",
    objectFit: "cover",
    display: "block",
  },
  body: {
    ...shorthands.padding("14px", "16px"),
    display: "flex",
    flexDirection: "column",
    ...shorthands.gap("4px"),
  },
  badges: {
    display: "flex",
    flexWrap: "wrap",
    ...shorthands.gap("6px"),
    marginTop: "8px",
  },
});

export function Garages() {
  const styles = useStyles();
  const [garages, setGarages] = useState<Garage[] | null>(null);
  const [q, setQ] = useState("");

  useEffect(() => {
    api.garages.list().then(({ garages }) => setGarages(garages));
  }, []);

  const filtered = useMemo(() => {
    if (!garages) return null;
    const needle = q.trim().toLowerCase();
    if (!needle) return garages;
    return garages.filter(
      (g) =>
        g.name.toLowerCase().includes(needle) ||
        g.area.toLowerCase().includes(needle)
    );
  }, [garages, q]);

  if (!garages) return <Spinner label="Loading garages…" />;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <Field label="Search">
        <Input
          placeholder="Search by name or area (e.g. Sitra, Manama)"
          value={q}
          onChange={(_, d) => setQ(d.value)}
        />
      </Field>

      <div className={styles.grid}>
        {filtered!.map((g) => (
          <Link key={g.id} to={`/garages/${g.id}`} className={styles.card}>
            <div className={styles.imageWrap}>
              {g.imageUrl && <img src={g.imageUrl} alt={g.name} className={styles.image} />}
            </div>
            <div className={styles.body}>
              <Subtitle2>{g.name}</Subtitle2>
              <Caption1>{g.area}</Caption1>
              <Body1>★ {g.rating.toFixed(1)} ({g.reviewCount})</Body1>
              <div className={styles.badges}>
                {g.offersPickup && <Badge appearance="tint" color="informative">Pickup</Badge>}
                {g.offersRentals && <Badge appearance="tint" color="informative">Rentals</Badge>}
                {g.verified && <Badge appearance="tint" color="success">Verified</Badge>}
              </div>
            </div>
          </Link>
        ))}
        {filtered!.length === 0 && <Body1>No garages match that search.</Body1>}
      </div>
    </div>
  );
}
