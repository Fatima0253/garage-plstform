import type { Context } from "hono";
import type { D1Database } from "@cloudflare/workers-types";
import { getPrisma, type Prisma } from "../db";

export type Bindings = {
  DB: D1Database;
  BETTER_AUTH_SECRET: string;
  BETTER_AUTH_URL: string;
  WEB_ORIGIN: string;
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
