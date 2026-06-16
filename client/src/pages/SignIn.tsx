import { useState } from "react";
import {
  Input,
  Button,
  Field,
  Title2,
  Body1,
  Caption1,
  MessageBar,
  MessageBarBody,
  TabList,
  Tab,
  makeStyles,
  shorthands,
  tokens,
  type SelectTabEventHandler,
} from "@fluentui/react-components";
import {
  Eye24Regular,
  EyeOff24Regular,
  WrenchScrewdriver24Filled,
} from "@fluentui/react-icons";
import { signIn, signUp } from "../auth";

// First + last name are turned into a deterministic synthetic email so Better
// Auth's email/password backend keeps working — but the user never sees it.
function emailFromName(firstName: string, lastName: string): string {
  const norm = (s: string) =>
    s
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "")
      .slice(0, 24);
  return `${norm(firstName)}.${norm(lastName)}@fixdrive.local`;
}

const useStyles = makeStyles({
  page: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    minHeight: "calc(100dvh - 200px)",
    ...shorthands.padding("16px"),
  },
  card: {
    width: "100%",
    maxWidth: "420px",
    backgroundColor: tokens.colorNeutralBackground1,
    ...shorthands.padding("28px", "24px"),
    ...shorthands.borderRadius("20px"),
    boxShadow: "0 30px 60px -20px rgba(15,52,96,0.25), 0 12px 24px rgba(0,0,0,0.06)",
    position: "relative",
    overflow: "hidden",
    "@media (min-width: 600px)": {
      ...shorthands.padding("36px", "32px"),
    },
    "::before": {
      content: '""',
      position: "absolute",
      top: 0, left: 0, right: 0, height: "6px",
      backgroundImage: "linear-gradient(90deg, #0f3460, #531d5a)",
    },
  },
  brand: {
    display: "flex", alignItems: "center", justifyContent: "center",
    ...shorthands.gap("10px"), marginBottom: "12px",
  },
  brandIcon: {
    width: "46px", height: "46px", ...shorthands.borderRadius("12px"),
    backgroundImage: "linear-gradient(135deg, #0f3460, #531d5a)",
    color: "#fff", display: "flex", alignItems: "center", justifyContent: "center",
    boxShadow: "0 6px 18px rgba(15,52,96,0.35)",
  },
  brandText: {
    fontSize: "26px", fontWeight: 700, letterSpacing: "-0.5px",
    backgroundImage: "linear-gradient(135deg, #0f3460, #531d5a)",
    backgroundClip: "text", WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent", color: "transparent",
  },
  heading: { textAlign: "center", margin: 0, marginTop: "4px" },
  tagline: {
    textAlign: "center", color: tokens.colorNeutralForeground2,
    marginTop: "4px", marginBottom: "16px", fontSize: "14px",
  },
  tabs: { marginBottom: "12px" },
  form: { display: "flex", flexDirection: "column", ...shorthands.gap("12px") },
  twoCol: {
    // Stack vertically on phones so the Last name field is fully visible
    // — splitting two text fields into a 175 px column on a 360 px screen
    // truncated the label.
    display: "grid",
    gridTemplateColumns: "1fr",
    ...shorthands.gap("12px"),
    "@media (min-width: 520px)": {
      gridTemplateColumns: "1fr 1fr",
      ...shorthands.gap("10px"),
    },
  },
  eyeBtn: { minWidth: "32px", color: tokens.colorNeutralForeground3, cursor: "pointer" },
  submit: { marginTop: "4px" },
  footer: {
    marginTop: "16px", textAlign: "center",
    color: tokens.colorNeutralForeground3, fontSize: "12px",
  },
});

export function SignIn() {
  const styles = useStyles();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const onTabSelect: SelectTabEventHandler = (_, data) => {
    setMode(data.value as "signin" | "signup");
    setError(null);
  };

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!firstName.trim() || !lastName.trim()) {
      setError("Please enter both first and last name.");
      return;
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    const email = emailFromName(firstName, lastName);
    const name = `${firstName.trim()} ${lastName.trim()}`;
    setBusy(true);
    try {
      const result =
        mode === "signup"
          ? await signUp.email({ name, email, password })
          : await signIn.email({ email, password });

      const err = (result as { error?: { code?: string; message?: string } | null } | undefined)?.error;

      // If they submit Sign-up but that name already has an account, silently
      // try Sign-in with the same credentials — that's almost always what
      // they actually wanted.
      const looksLikeExists =
        err &&
        ((err.code ?? "").toUpperCase().includes("EXISTS") ||
          (err.message ?? "").toLowerCase().includes("already exists"));

      if (err && mode === "signup" && looksLikeExists) {
        const fallback = await signIn.email({ email, password });
        const fbErr = (fallback as { error?: { code?: string; message?: string } | null } | undefined)?.error;
        if (!fbErr) {
          window.location.href = "/";
          return;
        }
        setError(
          "This name already has an account, and that password doesn't match. Use the original password — or pick a different spelling of your name."
        );
        setTimeout(() => {
          setMode("signin");
          setError(null);
        }, 2000);
        return;
      }

      if (err) {
        if ((err.code ?? "").includes("PASSWORD_TOO_SHORT")) {
          setError("Password must be at least 8 characters.");
        } else if (mode === "signin" && (err.code ?? "").toUpperCase().includes("INVALID")) {
          setError("Name or password doesn't match an account.");
        } else {
          setError(err.message ?? "Something went wrong.");
        }
        return;
      }

      window.location.href = "/";
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <div className={styles.brand}>
          <span className={styles.brandIcon}><WrenchScrewdriver24Filled /></span>
          <span className={styles.brandText}>FixDrive</span>
        </div>
        <Title2 as="h1" className={styles.heading}>
          {mode === "signup" ? "Create your account" : "Welcome back"}
        </Title2>
        <Caption1 as="p" className={styles.tagline}>
          {mode === "signup"
            ? "Book any garage in Bahrain in seconds."
            : "Sign in to manage your bookings."}
        </Caption1>

        <TabList
          className={styles.tabs}
          selectedValue={mode}
          onTabSelect={onTabSelect}
          appearance="subtle"
        >
          <Tab value="signin">Sign in</Tab>
          <Tab value="signup">Sign up</Tab>
        </TabList>

        <form onSubmit={submit} className={styles.form} autoComplete="on">
          <div className={styles.twoCol}>
            <Field label="First name">
              <Input
                name="first-name"
                value={firstName}
                onChange={(_, d) => setFirstName(d.value)}
                required
                autoComplete="given-name"
              />
            </Field>
            <Field label="Last name">
              <Input
                name="last-name"
                value={lastName}
                onChange={(_, d) => setLastName(d.value)}
                required
                autoComplete="family-name"
              />
            </Field>
          </div>

          <Field
            label="Password"
            hint={mode === "signup" ? "At least 8 characters" : undefined}
          >
            <Input
              type={showPassword ? "text" : "password"}
              name="password"
              value={password}
              onChange={(_, d) => setPassword(d.value)}
              required
              minLength={8}
              autoComplete={mode === "signup" ? "new-password" : "current-password"}
              placeholder={mode === "signup" ? "Choose a password" : "Your password"}
              contentAfter={
                <Button
                  type="button"
                  appearance="transparent"
                  className={styles.eyeBtn}
                  icon={showPassword ? <EyeOff24Regular /> : <Eye24Regular />}
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                />
              }
            />
          </Field>

          {error && (
            <MessageBar intent="error">
              <MessageBarBody>{error}</MessageBarBody>
            </MessageBar>
          )}

          <Button
            type="submit"
            appearance="primary"
            size="large"
            disabled={busy}
            className={styles.submit}
          >
            {busy ? "…" : mode === "signup" ? "Create account" : "Sign in"}
          </Button>
        </form>

        <Body1 className={styles.footer}>
          {mode === "signup" ? (
            <>Already have an account?{" "}
              <a
                href="#signin"
                onClick={(e) => {
                  e.preventDefault();
                  setMode("signin");
                  setError(null);
                }}
              >
                Sign in
              </a>
            </>
          ) : (
            <>New here?{" "}
              <a
                href="#signup"
                onClick={(e) => {
                  e.preventDefault();
                  setMode("signup");
                  setError(null);
                }}
              >
                Create an account
              </a>
            </>
          )}
        </Body1>
      </div>
    </div>
  );
}
