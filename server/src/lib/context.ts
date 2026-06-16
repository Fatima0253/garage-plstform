import type { Context } from "hono";
import type { D1Database } from "@cloudflare/workers-types";
import { getPrisma, type Prisma } from "../db";

export type Bindings = {
  DB: D1Database;
  BETTER_AUTH_SECRET: string;
  BETTER_AUTH_URL: string;
  WEB_ORIGIN: string;
  // Optional notification config. If missing, booking still works — we just
  // skip sending email confirmations.
  // Prefer Brevo (delivers to any address with a single verified sender).
  // Fall back to Resend if only that is configured.
  BREVO_API_KEY?: string;
  RESEND_API_KEY?: string;
  EMAIL_FROM?: string; // "Display Name <email@example.com>" or just "email@example.com"
};

export type Variables = {
  userId: string | null;
};

export type AppContext = Context<{ Bindings: Bindings; Variables: Variables }>;

export function db(c: AppContext): Prisma {
  return getPrisma(c.env.DB);
}

export async function requireUser(c: AppContext): Promise<string | null> {
  const id = c.get("userId");
  return id ?? null;
}
