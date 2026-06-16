import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Input,
  Button,
  Field,
  Title2,
  Body1,
  Caption1,
  MessageBar,
  MessageBarBody,
  makeStyles,
  shorthands,
  tokens,
} from "@fluentui/react-components";
import { WrenchScrewdriver24Filled } from "@fluentui/react-icons";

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
  form: {
    display: "flex", flexDirection: "column",
    ...shorthands.gap("12px"), marginTop: "8px",
  },
  footer: {
    marginTop: "16px", textAlign: "center",
    color: tokens.colorNeutralForeground3, fontSize: "12px",
  },
});

export function ForgotPassword() {
  const styles = useStyles();
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const redirectTo = `${window.location.origin}/reset-password`;
      // Better Auth's actual endpoint is request-password-reset (not what its
      // React client tries). Call it directly.
      const res = await fetch("/api/auth/request-password-reset", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, redirectTo }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        setError(
          (body as { message?: string }).message ??
            `Couldn't send the reset email (${res.status}).`
        );
        return;
      }
      setSent(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong");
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
        <Title2 as="h1" className={styles.heading}>Forgot your password?</Title2>
        <Caption1 as="p" className={styles.tagline}>
          Type your email — we'll send you a link to set a new password.
        </Caption1>

        {sent ? (
          <>
            <MessageBar intent="success">
              <MessageBarBody>
                Check your inbox at <strong>{email}</strong> for a reset link.
                It expires in 1 hour. (Check spam too.)
              </MessageBarBody>
            </MessageBar>
            <Body1 className={styles.footer}>
              Back to <Link to="/signin">Sign in</Link>
            </Body1>
          </>
        ) : (
          <>
            <form onSubmit={submit} className={styles.form}>
              <Field label="Email">
                <Input
                  type="email"
                  name="email"
                  autoComplete="email"
                  value={email}
                  onChange={(_, d) => setEmail(d.value)}
                  required
                  placeholder="you@example.com"
                />
              </Field>
              {error && (
                <MessageBar intent="error"><MessageBarBody>{error}</MessageBarBody></MessageBar>
              )}
              <Button type="submit" appearance="primary" size="large" disabled={busy}>
                {busy ? "Sending…" : "Send reset link"}
              </Button>
            </form>
            <Body1 className={styles.footer}>
              Remembered it? <Link to="/signin">Sign in</Link>
            </Body1>
          </>
        )}
      </div>
    </div>
  );
}
