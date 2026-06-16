import { Hono } from "hono";
import type { AppContext, Bindings, Variables } from "../lib/context";
import { db } from "../lib/context";

export const adminRoute = new Hono<{ Bindings: Bindings; Variables: Variables }>();

// Gate: caller must have role=ADMIN
async function requireAdmin(c: AppContext): Promise<string | null> {
  const userId = c.get("userId");
  if (!userId) return null;
  const me = await db(c).user.findUnique({ where: { id: userId }, select: { role: true } });
  if (me?.role !== "ADMIN") return null;
  return userId;
}

// All bookings across all garages
adminRoute.get("/bookings", async (c) => {
  const ok = await requireAdmin(c);
  if (!ok) return c.json({ error: "forbidden" }, 403);
  const bookings = await db(c).booking.findMany({
    orderBy: { createdAt: "desc" },
    take: 200,
    include: {
      customer: { select: { name: true, email: true } },
      garage:   { select: { id: true, name: true, area: true } },
      service:  { select: { name: true, hasTypes: true } },
      car:      true,
    },
  });
  return c.json({ bookings });
});

// Quick stats for the admin landing
adminRoute.get("/stats", async (c) => {
  const ok = await requireAdmin(c);
  if (!ok) return c.json({ error: "forbidden" }, 403);
  const prisma = db(c);
  const [bookings, users, garages, rentals, services] = await Promise.all([
    prisma.booking.count(),
    prisma.user.count(),
    prisma.garage.count(),
    prisma.rentalCar.count(),
    prisma.service.count(),
  ]);
  const byStatus = await prisma.booking.groupBy({
    by: ["status"],
    _count: { _all: true },
  });
  return c.json({
    counts: { bookings, users, garages, rentals, services },
    byStatus: byStatus.map((s) => ({ status: s.status, count: s._count._all })),
  });
});
