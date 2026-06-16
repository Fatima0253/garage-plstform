import { Route, Routes, Link, useNavigate } from "react-router-dom";
import {
  makeStyles,
  shorthands,
  tokens,
  Button,
  Menu,
  MenuTrigger,
  MenuPopover,
  MenuList,
  MenuItem,
  Avatar,
} from "@fluentui/react-components";
import { WrenchScrewdriver24Filled, Person24Filled } from "@fluentui/react-icons";
import { Home } from "./pages/Home";
import { Garages } from "./pages/Garages";
import { GarageDetail } from "./pages/GarageDetail";
import { SignIn } from "./pages/SignIn";
import { ForgotPassword } from "./pages/ForgotPassword";
import { ResetPassword } from "./pages/ResetPassword";
import { RegisterGarage } from "./pages/RegisterGarage";
import { OwnerDashboard } from "./pages/OwnerDashboard";
import { MyBookings } from "./pages/MyBookings";
import { BookingDetail } from "./pages/BookingDetail";
import { Booking } from "./pages/Booking";
// MyCars page intentionally removed from the public app — cars are now
// auto-created when a customer picks a rental during booking, so users
// don't need to manage them directly.
import { Rentals } from "./pages/Rentals";
import { Pickup } from "./pages/Pickup";
import { Demo } from "./pages/Demo";
import { Admin } from "./pages/Admin";
import { RequireAuth } from "./components/RequireAuth";
import { useSession, signOut } from "./auth";

const useStyles = makeStyles({
  shell: {
    minHeight: "100vh",
    backgroundColor: tokens.colorNeutralBackground2,
  },
  nav: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    rowGap: "8px",
    ...shorthands.padding("10px", "16px"),
    backgroundColor: tokens.colorNeutralBackground1,
    boxShadow: tokens.shadow4,
    "@media (min-width: 600px)": {
      ...shorthands.padding("12px", "24px"),
    },
  },
  links: {
    display: "flex",
    flexWrap: "wrap",
    ...shorthands.gap("12px"),
    alignItems: "center",
    "@media (min-width: 600px)": {
      ...shorthands.gap("16px"),
    },
  },
  link: {
    color: tokens.colorNeutralForeground1,
    textDecorationLine: "none",
  },
  brand: {
    display: "flex",
    alignItems: "center",
    ...shorthands.gap("8px"),
    textDecorationLine: "none",
  },
  brandIcon: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    width: "36px",
    height: "36px",
    borderRadius: tokens.borderRadiusMedium,
    backgroundImage: "linear-gradient(135deg, #0f3460, #531d5a)",
    color: "#fff",
  },
  brandText: {
    fontSize: "22px",
    fontWeight: 700,
    letterSpacing: "-0.5px",
    backgroundImage: "linear-gradient(135deg, #0f3460, #531d5a)",
    backgroundClip: "text",
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
    color: "transparent",
  },
  avatarBtn: {
    appearance: "none",
    backgroundColor: "transparent",
    border: "none",
    cursor: "pointer",
    ...shorthands.padding("2px"),
    ...shorthands.borderRadius("999px"),
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    ":hover": {
      backgroundColor: tokens.colorNeutralBackground3Hover,
    },
    ":focus-visible": {
      outlineStyle: "solid",
      outlineWidth: "2px",
      outlineColor: tokens.colorBrandStroke1,
      outlineOffset: "2px",
    },
  },
  userEmail: {
    fontSize: "13px",
    fontWeight: 600,
    color: tokens.colorNeutralForeground1,
    ...shorthands.padding("4px", "8px"),
  },
  main: {
    ...shorthands.padding("16px"),
    maxWidth: "1100px",
    ...shorthands.margin("0", "auto"),
    "@media (min-width: 600px)": {
      ...shorthands.padding("24px"),
    },
  },
});

export function App() {
  const styles = useStyles();
  const { data: session } = useSession();
  const nav = useNavigate();
  const role = (session?.user as { role?: string } | undefined)?.role;

  async function handleSignOut() {
    await signOut();
    nav("/");
  }

  return (
    <div className={styles.shell}>
      <nav className={styles.nav}>
        <Link to="/" className={styles.brand} aria-label="FixDrive home">
          <span className={styles.brandIcon}>
            <WrenchScrewdriver24Filled />
          </span>
          <span className={styles.brandText}>FixDrive</span>
        </Link>
        <div className={styles.links}>
          <Link to="/" className={styles.link}>Home</Link>
          <Link to="/garages" className={styles.link}>Garages</Link>
          <Link to="/rentals" className={styles.link}>Rentals</Link>
          <Link to="/pickup" className={styles.link}>Pickup</Link>
          {session && role !== "GARAGE_OWNER" && (
            <Link to="/my-bookings" className={styles.link}>My bookings</Link>
          )}
          {session && role === "GARAGE_OWNER" && (
            <Link to="/dashboard" className={styles.link}>Dashboard</Link>
          )}
          {session && role === "ADMIN" && (
            <Link to="/admin" className={styles.link}>Admin</Link>
          )}
          {session ? (
            <Menu>
              <MenuTrigger disableButtonEnhancement>
                <button className={styles.avatarBtn} aria-label="Account menu">
                  <Avatar
                    icon={<Person24Filled />}
                    color="brand"
                    size={36}
                    aria-label={session.user.email}
                  />
                </button>
              </MenuTrigger>
              <MenuPopover>
                <MenuList>
                  <div className={styles.userEmail}>{session.user.email}</div>
                  {role !== "GARAGE_OWNER" && (
                    <MenuItem onClick={() => nav("/register-garage")}>
                      Register a garage
                    </MenuItem>
                  )}
                  <MenuItem onClick={handleSignOut}>Sign out</MenuItem>
                </MenuList>
              </MenuPopover>
            </Menu>
          ) : (
            <Link to="/signin"><Button appearance="primary">Sign in</Button></Link>
          )}
        </div>
      </nav>
      <main className={styles.main}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/garages" element={<Garages />} />
          <Route path="/garages/:id" element={<GarageDetail />} />
          <Route path="/rentals" element={<Rentals />} />
          <Route path="/pickup" element={<Pickup />} />
          <Route path="/demo" element={<Demo />} />
          <Route path="/signin" element={<SignIn />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route
            path="/register-garage"
            element={
              <RequireAuth>
                <RegisterGarage />
              </RequireAuth>
            }
          />
          <Route
            path="/dashboard"
            element={
              <RequireAuth role="GARAGE_OWNER">
                <OwnerDashboard />
              </RequireAuth>
            }
          />
          <Route
            path="/my-bookings"
            element={
              <RequireAuth>
                <MyBookings />
              </RequireAuth>
            }
          />
          <Route
            path="/my-bookings/:id"
            element={
              <RequireAuth>
                <BookingDetail />
              </RequireAuth>
            }
          />
          <Route
            path="/book/:garageId"
            element={
              <RequireAuth>
                <Booking />
              </RequireAuth>
            }
          />
          <Route
            path="/admin"
            element={
              <RequireAuth role="ADMIN">
                <Admin />
              </RequireAuth>
            }
          />
        </Routes>
      </main>
    </div>
  );
}
