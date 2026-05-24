import { Hono } from "hono";
import type { Bindings, Variables } from "../lib/context";
import { db } from "../lib/context";

export const bookingsRoute = new Hono<{ Bindings: Bindings; Variables: Variables }>();

// Customer: create a booking
bookingsRoute.post("/", async (c) => {
  const userId = c.get("userId");
  if (!userId) return c.json({ error: "unauthorized" }, 401);

  const body = await c.req.json<{
    garageId: string;
    serviceId: string;
    carId: string;
    scheduledAt: string; // ISO
    pickupRequested?: boolean;
    pickupAddress?: string;
    notes?: string;
  }>();

  const prisma = db(c);
  const offering = await prisma.garageService.findUnique({
    where: { garageId_serviceId: { garageId: body.garageId, serviceId: body.serviceId } },
  });
  if (!offering || !offering.active) {
    return c.json({ error: "service_not_offered" }, 400);
  }

  const car = await prisma.car.findUnique({ where: { id: body.carId } });
  if (!car || car.ownerId !== userId) return c.json({ error: "invalid_car" }, 400);

  const booking = await prisma.booking.create({
    data: {
      customerId: userId,
      garageId: body.garageId,
      serviceId: body.serviceId,
      carId: body.carId,
      scheduledAt: new Date(body.scheduledAt),
      pickupRequested: !!body.pickupRequested,
      pickupAddress: body.pickupAddress,
      notes: body.notes,
      priceBhd: offering.priceBhd,
      status: "PENDING",
    },
  });
  return c.json({ booking }, 201);
});

// Customer: my bookings
bookingsRoute.get("/me", async (c) => {
  const userId = c.get("userId");
  if (!userId) return c.json({ error: "unauthorized" }, 401);
  const bookings = await db(c).booking.findMany({
    where: { customerId: userId },
    include: { garage: true, service: true, car: true, review: true },
    orderBy: { scheduledAt: "desc" },
  });
  return c.json({ bookings });
});

// Owner: bookings on my garage
bookingsRoute.get("/garage", async (c) => {
  const userId = c.get("userId");
  if (!userId) return c.json({ error: "unauthorized" }, 401);
  const prisma = db(c);
  const me = await prisma.garage.findUnique({ where: { ownerId: userId } });
  if (!me) return c.json({ error: "no_garage" }, 404);
  const bookings = await prisma.booking.findMany({
    where: { garageId: me.id },
    include: { customer: { select: { name: true, email: true } }, service: true, car: true },
    orderBy: { scheduledAt: "desc" },
  });
  return c.json({ bookings });
});

const NEXT: Record<string, string[]> = {
  PENDING: ["CONFIRMED", "CANCELLED"],
  CONFIRMED: ["PICKUP_SCHEDULED", "IN_PROGRESS", "CANCELLED"],
  PICKUP_SCHEDULED: ["IN_PROGRESS", "CANCELLED"],
  IN_PROGRESS: ["COMPLETED", "CANCELLED"],
};

// Owner or customer: update status (with transition rules)
bookingsRoute.patch("/:id/status", async (c) => {
  const userId = c.get("userId");
  if (!userId) return c.json({ error: "unauthorized" }, 401);

  const body = await c.req.json<{ status: string }>();
  const prisma = db(c);
  const booking = await prisma.booking.findUnique({
    where: { id: c.req.param("id") },
    include: { garage: true },
  });
  if (!booking) return c.json({ error: "not_found" }, 404);

  const isOwner = booking.garage.ownerId === userId;
  const isCustomer = booking.customerId === userId;
  if (!isOwner && !isCustomer) return c.json({ error: "forbidden" }, 403);

  // Customers can only cancel.
  if (!isOwner && body.status !== "CANCELLED") {
    return c.json({ error: "only_owner_can_advance" }, 403);
  }

  const allowed = NEXT[booking.status] ?? [];
  if (!allowed.includes(body.status)) {
    return c.json({ error: "invalid_transition", from: booking.status, to: body.status }, 400);
  }

  const updated = await prisma.booking.update({
    where: { id: booking.id },
    data: { status: body.status },
  });
  return c.json({ booking: updated });
});
