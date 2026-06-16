import { Hono } from "hono";
import { cors } from "hono/cors";
import { buildAuth } from "./auth";
import { getPrisma } from "./db";
import type { Bindings, Variables } from "./lib/context";
import { garagesRoute } from "./routes/garages";
import { servicesRoute } from "./routes/services";
import { carsRoute } from "./routes/cars";
import { bookingsRoute } from "./routes/bookings";
import { reviewsRoute } from "./routes/reviews";
import { availabilityRoute } from "./routes/availability";
import { rentalsRoute } from "./routes/rentals";
import { adminRoute } from "./routes/admin";

const app = new Hono<{ Bindings: Bindings; Variables: Variables }>();

app.use("*", async (c, next) => {
  const allowed = c.env.WEB_ORIGIN.split(",").map((s) => s.trim());
  return cors({
    origin: (origin) => {
      if (allowed.includes(origin)) return origin;
      // Allow Cloudflare quick-tunnel dev URLs.
      if (/^https:\/\/[a-z0-9-]+\.trycloudflare\.com$/.test(origin)) return origin;
      // Allow Pages preview deployments (e.g. https://abc123.garage-platform.pages.dev).
      if (/^https:\/\/[a-z0-9-]+\.garage-platform\.pages\.dev$/.test(origin)) return origin;
      return null;
    },
    credentials: true,
    allowMethods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowHeaders: ["Content-Type", "Authorization"],
  })(c, next);
});

// Better Auth handles all /api/auth/* itself
app.on(["GET", "POST"], "/api/auth/*", async (c) => {
  const prisma = getPrisma(c.env.DB);
  const auth = buildAuth(prisma, c.env);
  return auth.handler(c.req.raw);
});

// Resolve userId for every /api/* request (after auth handler)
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
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, name: true, email: true, role: true },
  });
  return c.json({ user });
});

app.route("/api/services", servicesRoute);
app.route("/api/garages", garagesRoute);
app.route("/api/cars", carsRoute);
app.route("/api/bookings", bookingsRoute);
app.route("/api/reviews", reviewsRoute);
app.route("/api/rentals", rentalsRoute);
app.route("/api/admin", adminRoute);
app.route("/api", availabilityRoute); // mounts /api/garages/:id/availability

export default app;
