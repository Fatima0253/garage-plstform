import { Hono } from "hono";
import type { Bindings, Variables } from "../lib/context";
import { db } from "../lib/context";

export const availabilityRoute = new Hono<{ Bindings: Bindings; Variables: Variables }>();

// GET /api/garages/:id/availability?date=YYYY-MM-DD&serviceId=...
availabilityRoute.get("/garages/:id/availability", async (c) => {
  const garageId = c.req.param("id");
  const date = c.req.query("date");
  const serviceId = c.req.query("serviceId");
  if (!date || !serviceId) return c.json({ error: "missing_params" }, 400);

  const prisma = db(c);
  const [offering, hours, dayStart, dayEnd] = await (async () => {
    const day = new Date(date + "T00:00:00.000Z");
    const next = new Date(day.getTime() + 24 * 60 * 60 * 1000);
    const dow = day.getUTCDay(); // 0..6 (Sun..Sat)
    const offering = await prisma.garageService.findUnique({
      where: { garageId_serviceId: { garageId, serviceId } },
    });
    const hours = await prisma.workingHour.findUnique({
      where: { garageId_dayOfWeek: { garageId, dayOfWeek: dow } },
    });
    return [offering, hours, day, next] as const;
  })();

  if (!offering || !offering.active) return c.json({ slots: [], reason: "service_not_offered" });
  if (!hours) return c.json({ slots: [], reason: "closed" });

  const existing = await prisma.booking.findMany({
    where: {
      garageId,
      scheduledAt: { gte: dayStart, lt: dayEnd },
      status: { notIn: ["CANCELLED"] },
    },
    include: { service: true },
    orderBy: { scheduledAt: "asc" },
  });

  // Pre-compute existing booking intervals (in minutes from midnight)
  const busy: { start: number; end: number }[] = await Promise.all(
    existing.map(async (b) => {
      const start = b.scheduledAt.getUTCHours() * 60 + b.scheduledAt.getUTCMinutes();
      const off = await prisma.garageService.findUnique({
        where: { garageId_serviceId: { garageId, serviceId: b.serviceId } },
      });
      const dur = off?.durationMinutes ?? 60;
      return { start, end: start + dur };
    })
  );

  const STEP = 30;
  const slots: { start: string; durationMinutes: number }[] = [];
  for (
    let t = hours.openMin;
    t + offering.durationMinutes <= hours.closeMin;
    t += STEP
  ) {
    const end = t + offering.durationMinutes;
    const overlap = busy.some((b) => t < b.end && b.start < end);
    if (overlap) continue;
    const h = Math.floor(t / 60).toString().padStart(2, "0");
    const m = (t % 60).toString().padStart(2, "0");
    const iso = new Date(`${date}T${h}:${m}:00.000Z`).toISOString();
    slots.push({ start: iso, durationMinutes: offering.durationMinutes });
  }

  return c.json({ slots, durationMinutes: offering.durationMinutes, priceBhd: offering.priceBhd });
});
