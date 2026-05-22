import { Route, Routes, Link } from "react-router-dom";
import {
  makeStyles,
  shorthands,
  tokens,
  Button,
  Title3,
} from "@fluentui/react-components";
import { Home } from "./pages/Home";
import { Garages } from "./pages/Garages";
import { SignIn } from "./pages/SignIn";
import { useSession } from "./auth";

const useStyles = makeStyles({
  shell: {
    minHeight: "100vh",
    backgroundColor: tokens.colorNeutralBackground2,
  },
  nav: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    ...shorthands.padding("12px", "24px"),
    backgroundColor: tokens.colorNeutralBackground1,
    boxShadow: tokens.shadow4,
  },
  links: {
    display: "flex",
    ...shorthands.gap("16px"),
    alignItems: "center",
  },
  link: {
    color: tokens.colorNeutralForeground1,
    textDecorationLine: "none",
  },
  main: {
    ...shorthands.padding("24px"),
    maxWidth: "1100px",
    ...shorthands.margin("0", "auto"),
  },
});

export function App() {
  const styles = useStyles();
  const { data: session } = useSession();

  return (
    <div className={styles.shell}>
      <nav className={styles.nav}>
        <Title3>Garage Platform</Title3>
        <div className={styles.links}>
          <Link to="/" className={styles.link}>Home</Link>
          <Link to="/garages" className={styles.link}>Garages</Link>
          {session ? (
            <span>{session.user.email}</span>
          ) : (
            <Link to="/signin"><Button appearance="primary">Sign in</Button></Link>
          )}
        </div>
      </nav>
      <main className={styles.main}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/garages" element={<Garages />} />
          <Route path="/signin" element={<SignIn />} />
        </Routes>
      </main>
    </div>
  );
}
