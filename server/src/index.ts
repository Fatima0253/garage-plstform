import { Hono } from "hono";
import { cors } from "hono/cors";
import { buildAuth } from "./auth";
import { getPrisma } from "./db";

type Bindings = {
  DB: D1Database;
  BETTER_AUTH_SECRET: string;
  BETTER_AUTH_URL: string;
  WEB_ORIGIN: string;
};

type Variables = {
  userId: string | null;
};

const app = new Hono<{ Bindings: Bindings; Variables: Variables }>();

app.use("*", async (c, next) => {
  return cors({
    origin: c.env.WEB_ORIGIN,
    credentials: true,
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowHeaders: ["Content-Type", "Authorization"],
  })(c, next);
});

app.on(["GET", "POST"], "/api/auth/*", async (c) => {
  const prisma = getPrisma(c.env.DB);
  const auth = buildAuth(prisma, c.env);
  return auth.handler(c.req.raw);
});

app.use("/api/*", async (c, next) => {
  const prisma = getPrisma(c.env.DB);
  const auth = buildAuth(prisma, c.env);
  const session = await auth.api.getSession({ headers: c.req.raw.headers });
  c.set("userId", session?.user.id ?? null);
  await next();
});

app.get("/api/health", (c) => c.json({ ok: true }));

app.get("/api/me", async (c) => {
  const userId = c.get("userId");
  if (!userId) return c.json({ user: null }, 401);
  const prisma = getPrisma(c.env.DB);
  const user = await prisma.user.findUnique({ where: { id: userId } });
  return c.json({ user });
});

app.get("/api/garages", async (c) => {
  const prisma = getPrisma(c.env.DB);
  const garages = await prisma.garage.findMany({
    where: { verified: true },
    include: { services: { include: { service: true } } },
    orderBy: { rating: "desc" },
  });
  return c.json({ garages });
});

export default app;
