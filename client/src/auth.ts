import { createAuthClient } from "better-auth/react";

// In prod, the API lives at /api/* on the same Pages domain (via a Pages
// Function proxy), so auth cookies stay first-party. In dev, Vite proxies
// /api/* to the local worker on :8787.
const baseURL =
  import.meta.env.VITE_API_URL ||
  (typeof window !== "undefined" ? window.location.origin : "http://localhost:8787");

export const authClient = createAuthClient({ baseURL });

export const { useSession, signIn, signUp, signOut } = authClient;

// Better Auth exposes these at runtime but they aren't always in the inferred
// client type — type them explicitly so the rest of the app can use them.
type AuthResult = {
  data?: unknown;
  error?: { code?: string; message?: string } | null;
};
type PasswordResetMethods = {
  forgetPassword: (args: { email: string; redirectTo?: string }) => Promise<AuthResult>;
  resetPassword: (args: { newPassword: string; token: string }) => Promise<AuthResult>;
};
const extended = authClient as unknown as typeof authClient & PasswordResetMethods;
export const { forgetPassword, resetPassword } = extended;
