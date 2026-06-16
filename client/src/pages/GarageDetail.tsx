import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  Title2,
  Subtitle2,
  Body1,
  Caption1,
  Card,
  Button,
  Spinner,
  Divider,
  Badge,
  makeStyles,
  shorthands,
  tokens,
} from "@fluentui/react-components";
import { api, type GarageDetail as GarageDetailT } from "../lib/api";

const useStyles = makeStyles({
  hero: {
    position: "relative",
    width: "100%",
    aspectRatio: "21 / 9",
    backgroundColor: tokens.colorNeutralBackground3,
    borderRadius: tokens.borderRadiusXLarge,
    overflow: "hidden",
    marginBottom: "-8px",
  },
  heroImg: {
    width: "100%",
    height: "100%",
    objectFit: "cover",
    display: "block",
  },
  rentalGrid: {
    display: "grid",
    ...shorthands.gap("12px"),
    gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))",
  },
  rentalCard: {
    backgroundColor: tokens.colorNeutralBackground1,
    borderRadius: tokens.borderRadiusLarge,
    overflow: "hidden",
    boxShadow: tokens.shadow2,
  },
  rentalImg: {
    width: "100%",
    aspectRatio: "16 / 10",
    objectFit: "cover",
    display: "block",
    backgroundColor: tokens.colorNeutralBackground3,
  },
  rentalBody: {
    ...shorthands.padding("12px"),
  },
});

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function minToHHMM(m: number) {
  const h = Math.floor(m / 60).toString().padStart(2, "0");
  const mm = (m % 60).toString().padStart(2, "0");
  return `${h}:${mm}`;
}

export function GarageDetail() {
  const styles = useStyles();
  const { id } = useParams<{ id: string }>();
  const [garage, setGarage] = useState<GarageDetailT | null | undefined>(undefined);

  useEffect(() => {
    if (!id) return;
    api.garages
      .detail(id)
      .then(({ garage }) => setGarage(garage))
      .catch(() => setGarage(null));
  }, [id]);

  if (garage === undefined) return <Spinner label="Loading garage…" />;
  if (garage === null) return <Body1>Garage not found.</Body1>;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      {garage.imageUrl && (
        <div className={styles.hero}>
          <img src={garage.imageUrl} alt={garage.name} className={styles.heroImg} />
        </div>
      )}
      <Card>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12, flexWrap: "wrap" }}>
          <div>
            <Title2>{garage.name}</Title2>
            <Subtitle2>{garage.area} · {garage.phone}</Subtitle2>
            <Body1>{garage.address}</Body1>
            <Body1>★ {garage.rating.toFixed(1)} ({garage.reviewCount} reviews)</Body1>
            <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
              {garage.offersPickup && (
                <Badge appearance="filled" color="informative">
                  Pickup {garage.pickupRadiusKm ? `· ${garage.pickupRadiusKm} km` : ""}
                </Badge>
              )}
              {garage.offersRentals && (
                <Badge appearance="filled" color="informative">Rentals</Badge>
              )}
              {garage.verified && <Badge appearance="filled" color="success">Verified</Badge>}
            </div>
            {garage.description && (
              <Body1 style={{ marginTop: 12 }}>{garage.description}</Body1>
            )}
          </div>
          <Link to={`/book/${garage.id}`}>
            <Button appearance="primary" size="large">Book a service</Button>
          </Link>
        </div>
      </Card>

      <Card>
        <Subtitle2>Services</Subtitle2>
        <Divider style={{ margin: "8px 0" }} />
        {garage.services.length === 0 ? (
          <Body1>No services listed yet.</Body1>
        ) : (
          <>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {garage.services.map((gs) => (
                <div key={gs.id} style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
                  <Body1 style={{ flex: "1 1 160px" }}>{gs.service.name}</Body1>
                  {gs.service.hasTypes && (
                    <Badge appearance="tint" color="warning">Has types</Badge>
                  )}
                </div>
              ))}
            </div>
          </>
        )}
      </Card>

      <Card>
        <Subtitle2>Working hours</Subtitle2>
        <Divider style={{ margin: "8px 0" }} />
        <div style={{ display: "grid", gap: 4 }}>
          {DAYS.map((d, dow) => {
            const h = garage.hours.find((x) => x.dayOfWeek === dow);
            return (
              <div key={dow} style={{ display: "grid", gridTemplateColumns: "80px 1fr", gap: 8 }}>
                <Body1>{d}</Body1>
                <Body1>{h ? `${minToHHMM(h.openMin)} – ${minToHHMM(h.closeMin)}` : "Closed"}</Body1>
              </div>
            );
          })}
        </div>
      </Card>

      {garage.rentals.length > 0 && (
        <Card>
          <Subtitle2>Rental cars at this garage</Subtitle2>
          <Divider style={{ margin: "8px 0" }} />
          <div className={styles.rentalGrid}>
            {garage.rentals.map((r) => (
              <div key={r.id} className={styles.rentalCard}>
                {r.imageUrl && <img src={r.imageUrl} alt={`${r.make} ${r.model}`} className={styles.rentalImg} />}
                <div className={styles.rentalBody}>
                  <Body1 style={{ display: "block" }}>{r.make} {r.model} · {r.year}</Body1>
                  <Caption1 style={{ display: "block", marginTop: 2 }}>{r.dailyRateBhd} BHD / day</Caption1>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      <Card>
        <Subtitle2>Recent reviews</Subtitle2>
        <Divider style={{ margin: "8px 0" }} />
        {garage.reviews.length === 0 ? (
          <Body1>No reviews yet.</Body1>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {garage.reviews.map((r) => (
              <div key={r.id}>
                <Body1>★ {r.rating} · <Caption1>{new Date(r.createdAt).toLocaleDateString()}</Caption1></Body1>
                {r.comment && <Body1>{r.comment}</Body1>}
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
