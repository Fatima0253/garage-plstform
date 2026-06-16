import { Hono } from "hono";
import type { Bindings, Variables } from "../lib/context";
import { db } from "../lib/context";
import { sendBookingConfirmation } from "../lib/notify";

export const bookingsRoute = new Hono<{ Bindings: Bindings; Variables: Variables }>();

// Customer: create a booking
bookingsRoute.post("/", async (c) => {
  const userId = c.get("userId");
  if (!userId) return c.json({ error: "unauthorized" }, 401);

  const body = await c.req.json<{
    garageId: string;
    serviceId: string;
    carId?: string | null;
    scheduledAt: string; // ISO
    pickupRequested?: boolean;
    pickupAddress?: string;
    pickupType?: "DRIVER" | "FLATBED";
    pickupLat?: number;
    pickupLng?: number;
    pickupPhone?: string;
    pickupImage?: string; // base64 data URL
    notes?: string;
  }>();

  const prisma = db(c);
  const offering = await prisma.garageService.findUnique({
    where: { garageId_serviceId: { garageId: body.garageId, serviceId: body.serviceId } },
  });
  if (!offering || !offering.active) {
    return c.json({ error: "service_not_offered" }, 400);
  }

  // Car is optional — but if one is supplied, it must belong to this user.
  if (body.carId) {
    const car = await prisma.car.findUnique({ where: { id: body.carId } });
    if (!car || car.ownerId !== userId) return c.json({ error: "invalid_car" }, 400);
  }

  const pickup = !!body.pickupRequested;

  // Fetch context for the email confirmation: customer + garage + service.
  const [customer, garage, service] = await Promise.all([
    prisma.user.findUnique({ where: { id: userId }, select: { email: true, name: true } }),
    prisma.garage.findUnique({ where: { id: body.garageId }, select: { name: true } }),
    prisma.service.findUnique({ where: { id: body.serviceId }, select: { name: true, hasTypes: true } }),
  ]);

  const booking = await prisma.booking.create({
    data: {
      customerId: userId,
      garageId: body.garageId,
      serviceId: body.serviceId,
      carId: body.carId ?? null,
      scheduledAt: new Date(body.scheduledAt),
      pickupRequested: pickup,
      pickupAddress: pickup ? body.pickupAddress ?? null : null,
      pickupType:    pickup ? body.pickupType ?? null    : null,
      pickupLat:     pickup ? body.pickupLat ?? null     : null,
      pickupLng:     pickup ? body.pickupLng ?? null     : null,
      // Contact phone is now general (not pickup-only) — always saved if provided.
      pickupPhone:   body.pickupPhone ?? null,
      pickupImage:   pickup ? body.pickupImage ?? null : null,
      notes: body.notes,
      priceBhd: offering.priceBhd,
      status: "PENDING",
    },
  });

  // Best-effort confirmation email. Never blocks/fails the response.
  if (customer && garage && service) {
    c.executionCtx.waitUntil(
      sendBookingConfirmation(c.env, {
        customerEmail: customer.email,
        customerName: customer.name,
        garageName: garage.name,
        serviceName: service.name,
        scheduledAt: booking.scheduledAt,
        priceBhd: booking.priceBhd,
        hasTypes: service.hasTypes,
        pickupRequested: booking.pickupRequested,
        pickupType: booking.pickupType,
        pickupAddress: booking.pickupAddress,
        pickupPhone: booking.pickupPhone,
        pickupLat: booking.pickupLat,
        pickupLng: booking.pickupLng,
        bookingId: booking.id,
      })
    );
  }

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

// Customer uploads (or replaces) their payment-proof image for a booking.
bookingsRoute.patch("/:id/payment-proof", async (c) => {
  const userId = c.get("userId");
  if (!userId) return c.json({ error: "unauthorized" }, 401);
  const body = await c.req.json<{ paymentProof?: string | null }>();

  const prisma = db(c);
  const booking = await prisma.booking.findUnique({ where: { id: c.req.param("id") } });
  if (!booking || booking.customerId !== userId) return c.json({ error: "not_found" }, 404);

  const updated = await prisma.booking.update({
    where: { id: booking.id },
    data: { paymentProof: body.paymentProof ?? null },
  });
  return c.json({ booking: updated });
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
