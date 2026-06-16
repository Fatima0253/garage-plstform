import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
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
import {
  Eye24Regular,
  EyeOff24Regular,
  WrenchScrewdriver24Filled,
} from "@fluentui/react-icons";

const useStyles = makeStyles({
  page: {
    display: "flex", alignItems: "center", justifyContent: "center",
    minHeight: "calc(100dvh - 200px)", ...shorthands.padding("16px"),
  },
  card: {
    width: "100%", maxWidth: "420px",
    backgroundColor: tokens.colorNeutralBackground1,
    ...shorthands.padding("28px", "24px"),
    ...shorthands.borderRadius("20px"),
    boxShadow: "0 30px 60px -20px rgba(15,52,96,0.25), 0 12px 24px rgba(0,0,0,0.06)",
    position: "relative", overflow: "hidden",
    "@media (min-width: 600px)": { ...shorthands.padding("36px", "32px") },
    "::before": {
      content: '""', position: "absolute", top: 0, left: 0, right: 0, height: "6px",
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
  eyeBtn: { minWidth: "32px", color: tokens.colorNeutralForeground3, cursor: "pointer" },
  footer: {
    marginTop: "16px", textAlign: "center",
    color: tokens.colorNeutralForeground3, fontSize: "12px",
  },
});

export function ResetPassword() {
  const styles = useStyles();
  const nav = useNavigate();
  const [params] = useSearchParams();
  const token = params.get("token") ?? "";

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!token) setError("This reset link is missing its token. Please use the link from your email.");
  }, [token]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    if (password !== confirm) {
      setError("Passwords don't match.");
      return;
    }
    setBusy(true);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ newPassword: password, token }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        setError(
          (body as { message?: string }).message ??
            "Couldn't reset your password. The link may have expired."
        );
        return;
      }
      setDone(true);
      setTimeout(() => nav("/signin"), 1500);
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
        <Title2 as="h1" className={styles.heading}>Set a new password</Title2>
        <Caption1 as="p" className={styles.tagline}>
          Choose a new password — at least 8 characters.
        </Caption1>

        {done ? (
          <MessageBar intent="success">
            <MessageBarBody>Password updated. Redirecting you to sign in…</MessageBarBody>
          </MessageBar>
        ) : (
          <>
            <form onSubmit={submit} className={styles.form}>
              <Field label="New password">
                <Input
                  type={showPassword ? "text" : "password"}
                  name="new-password"
                  autoComplete="new-password"
                  value={password}
                  onChange={(_, d) => setPassword(d.value)}
                  required
                  minLength={8}
                  placeholder="At least 8 characters"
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
              <Field label="Confirm password">
                <Input
                  type={showPassword ? "text" : "password"}
                  name="confirm-password"
                  autoComplete="new-password"
                  value={confirm}
                  onChange={(_, d) => setConfirm(d.value)}
                  required
                  minLength={8}
                  placeholder="Type it again"
                />
              </Field>
              {error && (
                <MessageBar intent="error"><MessageBarBody>{error}</MessageBarBody></MessageBar>
              )}
              <Button type="submit" appearance="primary" size="large" disabled={busy || !token}>
                {busy ? "Updating…" : "Update password"}
              </Button>
            </form>
            <Body1 className={styles.footer}>
              Back to <Link to="/signin">Sign in</Link>
            </Body1>
          </>
        )}
      </div>
    </div>
  );
}
