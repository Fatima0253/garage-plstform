import { useState } from "react";
import {
  Input,
  Button,
  Field,
  Title3,
  MessageBar,
  MessageBarBody,
  TabList,
  Tab,
  type SelectTabEventHandler,
} from "@fluentui/react-components";
import { signIn, signUp } from "../auth";

export function SignIn() {
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const onTabSelect: SelectTabEventHandler = (_, data) => {
    setMode(data.value as "signin" | "signup");
    setError(null);
  };

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      if (mode === "signup") {
        await signUp.email({ name, email, password });
      } else {
        await signIn.email({ email, password });
      }
      window.location.href = "/";
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} style={{ maxWidth: 360, display: "flex", flexDirection: "column", gap: 12 }}>
      <Title3>{mode === "signup" ? "Create an account" : "Welcome back"}</Title3>
      <TabList selectedValue={mode} onTabSelect={onTabSelect}>
        <Tab value="signin">Sign in</Tab>
        <Tab value="signup">Sign up</Tab>
      </TabList>
      {mode === "signup" && (
        <Field label="Name">
          <Input value={name} onChange={(_, d) => setName(d.value)} required />
        </Field>
      )}
      <Field label="Email">
        <Input type="email" value={email} onChange={(_, d) => setEmail(d.value)} required />
      </Field>
      <Field label="Password">
        <Input type="password" value={password} onChange={(_, d) => setPassword(d.value)} required />
      </Field>
      {error && (
        <MessageBar intent="error">
          <MessageBarBody>{error}</MessageBarBody>
        </MessageBar>
      )}
      <Button type="submit" appearance="primary" disabled={busy}>
        {busy ? "…" : mode === "signup" ? "Create account" : "Sign in"}
      </Button>
    </form>
  );
}
