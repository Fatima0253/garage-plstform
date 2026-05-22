import { useEffect, useState } from "react";
import {
  Card,
  CardHeader,
  Body1,
  Caption1,
  Spinner,
  Subtitle2,
} from "@fluentui/react-components";

type Garage = {
  id: string;
  name: string;
  area: string;
  rating: number;
  reviewCount: number;
  offersPickup: boolean;
  offersRentals: boolean;
};

export function Garages() {
  const [garages, setGarages] = useState<Garage[] | null>(null);

  useEffect(() => {
    fetch("/api/garages")
      .then((r) => r.json())
      .then((data) => setGarages(data.garages));
  }, []);

  if (!garages) return <Spinner label="Loading garages…" />;

  return (
    <div style={{ display: "grid", gap: 16, gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))" }}>
      {garages.map((g) => (
        <Card key={g.id}>
          <CardHeader
            header={<Subtitle2>{g.name}</Subtitle2>}
            description={<Caption1>{g.area}</Caption1>}
          />
          <Body1>
            ★ {g.rating.toFixed(1)} ({g.reviewCount})
          </Body1>
          <Caption1>
            {g.offersPickup ? "Pickup available · " : ""}
            {g.offersRentals ? "Rental cars" : ""}
          </Caption1>
        </Card>
      ))}
      {garages.length === 0 && <Body1>No garages yet.</Body1>}
    </div>
  );
}
