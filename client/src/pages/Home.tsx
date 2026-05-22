import { LargeTitle, Body1, Button } from "@fluentui/react-components";
import { Link } from "react-router-dom";

export function Home() {
  return (
    <section style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <LargeTitle>Book any garage in Bahrain, online.</LargeTitle>
      <Body1>
        Choose a service, pick a garage, and schedule a time. Some garages
        offer home pickup and rental cars while yours is being serviced.
      </Body1>
      <div>
        <Link to="/garages"><Button appearance="primary" size="large">Browse garages</Button></Link>
      </div>
    </section>
  );
}
