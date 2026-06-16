import { Link } from "react-router-dom";
import {
  LargeTitle,
  Body1,
  Button,
  Card,
  Subtitle2,
  makeStyles,
  shorthands,
  tokens,
} from "@fluentui/react-components";

const useStyles = makeStyles({
  hero: {
    position: "relative",
    borderRadius: tokens.borderRadiusXLarge,
    overflow: "hidden",
    color: "#fff",
    ...shorthands.padding("48px", "24px"),
    backgroundImage:
      "linear-gradient(135deg, rgba(15,52,96,0.86), rgba(83,29,90,0.78)), url('/garages/lift.jpg')",
    backgroundSize: "cover",
    backgroundPosition: "center",
    minHeight: "320px",
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    "@media (min-width: 600px)": {
      ...shorthands.padding("72px", "48px"),
    },
  },
  heroTitle: {
    color: "#fff",
    maxWidth: "780px",
    lineHeight: "1.15",
  },
  heroSub: {
    color: "rgba(255,255,255,0.92)",
    marginTop: "12px",
    maxWidth: "640px",
    fontSize: "16px",
  },
  heroCtas: {
    marginTop: "24px",
    display: "flex",
    flexWrap: "wrap",
    ...shorthands.gap("12px"),
  },
  features: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    ...shorthands.gap("16px"),
    marginTop: "24px",
  },
  featureCard: {
    ...shorthands.padding("16px"),
  },
});

export function Home() {
  const styles = useStyles();
  return (
    <section style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      <div className={styles.hero}>
        <LargeTitle className={styles.heroTitle}>
          Book any garage in Bahrain online, in seconds.
        </LargeTitle>
        <Body1 className={styles.heroSub}>
          Pick a service, choose a garage near you, and lock in a slot. FixDrive
          can pick your car up from home — and lend you a rental while yours is in.
        </Body1>
        <div className={styles.heroCtas}>
          <Link to="/garages">
            <Button appearance="primary" size="large">Browse garages</Button>
          </Link>
          <Link to="/rentals">
            <Button appearance="outline" size="large" style={{ color: "#fff", borderColor: "#fff" }}>
              Rent a car
            </Button>
          </Link>
        </div>
      </div>

      <div className={styles.features}>
        <Card className={styles.featureCard}>
          <Subtitle2>Real garages, real schedules</Subtitle2>
          <Body1>
            Every garage shows you exactly which slots are open today and tomorrow —
            no phone tag, no waiting.
          </Body1>
        </Card>
        <Card className={styles.featureCard}>
          <Subtitle2>Home pickup</Subtitle2>
          <Body1>
            FixDrive will pickup your car from your home or anywhere you are.
          </Body1>
        </Card>
        <Card className={styles.featureCard}>
          <Subtitle2>Rental cars</Subtitle2>
          <Body1>
            Need wheels while your car is being serviced? Browse rentals from across the
            country and reserve with a tap.
          </Body1>
        </Card>
      </div>
    </section>
  );
}
