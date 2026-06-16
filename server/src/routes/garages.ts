import { Hono } from "hono";
import type { Bindings, Variables } from "../lib/context";
import { db } from "../lib/context";

export const garagesRoute = new Hono<{ Bindings: Bindings; Variables: Variables }>();

// Public: list verified garages
garagesRoute.get("/", async (c) => {
  const prisma = db(c);
  const garages = await prisma.garage.findMany({
    where: { verified: true },
    orderBy: { rating: "desc" },
  });
  return c.json({ garages });
});

// Owner: get my garage (must come before /:id)
garagesRoute.get("/me", async (c) => {
  const userId = c.get("userId");
  if (!userId) return c.json({ error: "unauthorized" }, 401);
  const garage = await db(c).garage.findUnique({
    where: { ownerId: userId },
    include: {
      services: { include: { service: true } },
      hours: { orderBy: { dayOfWeek: "asc" } },
      rentals: { orderBy: [{ year: "desc" }, { make: "asc" }] },
    },
  });
  return c.json({ garage });
});

// Public: garage detail
garagesRoute.get("/:id", async (c) => {
  const garage = await db(c).garage.findUnique({
    where: { id: c.req.param("id") },
    include: {
      services: { include: { service: true }, where: { active: true } },
      hours: { orderBy: { dayOfWeek: "asc" } },
      reviews: { orderBy: { createdAt: "desc" }, take: 20 },
      rentals: { where: { available: true }, orderBy: [{ year: "desc" }, { make: "asc" }] },
    },
  });
  if (!garage) return c.json({ error: "not_found" }, 404);
  return c.json({ garage });
});

// Owner: create my garage (also promotes user to GARAGE_OWNER)
garagesRoute.post("/", async (c) => {
  const userId = c.get("userId");
  if (!userId) return c.json({ error: "unauthorized" }, 401);

  const body = await c.req.json<{
    name: string;
    address: string;
    area: string;
    phone: string;
    description?: string;
    offersPickup?: boolean;
    offersRentals?: boolean;
    pickupRadiusKm?: number;
  }>();

  const prisma = db(c);
  const existing = await prisma.garage.findUnique({ where: { ownerId: userId } });
  if (existing) return c.json({ error: "garage_already_exists", garage: existing }, 409);

  // D1 only supports batched transactions, not interactive ones.
  const [, garage] = await prisma.$transaction([
    prisma.user.update({ where: { id: userId }, data: { role: "GARAGE_OWNER" } }),
    prisma.garage.create({
      data: {
        ownerId: userId,
        name: body.name,
        address: body.address,
        area: body.area,
        phone: body.phone,
        description: body.description,
        offersPickup: !!body.offersPickup,
        offersRentals: !!body.offersRentals,
        pickupRadiusKm: body.pickupRadiusKm,
        verified: true, // auto-verify in dev; flip to false + admin flow in prod
      },
    }),
  ]);

  return c.json({ garage }, 201);
});

// Owner: update my garage
garagesRoute.put("/me", async (c) => {
  const userId = c.get("userId");
  if (!userId) return c.json({ error: "unauthorized" }, 401);

  const body = await c.req.json<{
    name?: string;
    address?: string;
    area?: string;
    phone?: string;
    description?: string;
    offersPickup?: boolean;
    offersRentals?: boolean;
    pickupRadiusKm?: number | null;
  }>();

  const garage = await db(c).garage.update({
    where: { ownerId: userId },
    data: body,
  });
  return c.json({ garage });
});

// Owner: replace working hours (whole-week PUT)
garagesRoute.put("/me/hours", async (c) => {
  const userId = c.get("userId");
  if (!userId) return c.json({ error: "unauthorized" }, 401);

  const body = await c.req.json<{
    hours: { dayOfWeek: number; openMin: number; closeMin: number }[];
  }>();

  const prisma = db(c);
  const me = await prisma.garage.findUnique({ where: { ownerId: userId } });
  if (!me) return c.json({ error: "no_garage" }, 404);

  await prisma.$transaction([
    prisma.workingHour.deleteMany({ where: { garageId: me.id } }),
    prisma.workingHour.createMany({
      data: body.hours.map((h) => ({ ...h, garageId: me.id })),
    }),
  ]);
  const hours = await prisma.workingHour.findMany({
    where: { garageId: me.id },
    orderBy: { dayOfWeek: "asc" },
  });
  return c.json({ hours });
});

// Owner: add/update a service offering
garagesRoute.post("/me/services", async (c) => {
  const userId = c.get("userId");
  if (!userId) return c.json({ error: "unauthorized" }, 401);

  const body = await c.req.json<{
    serviceId: string;
    priceBhd: number;
    durationMinutes: number;
  }>();

  const prisma = db(c);
  const me = await prisma.garage.findUnique({ where: { ownerId: userId } });
  if (!me) return c.json({ error: "no_garage" }, 404);

  const row = await prisma.garageService.upsert({
    where: { garageId_serviceId: { garageId: me.id, serviceId: body.serviceId } },
    update: { priceBhd: body.priceBhd, durationMinutes: body.durationMinutes, active: true },
    create: {
      garageId: me.id,
      serviceId: body.serviceId,
      priceBhd: body.priceBhd,
      durationMinutes: body.durationMinutes,
    },
    include: { service: true },
  });
  return c.json({ garageService: row }, 201);
});

// Owner: remove a service offering
garagesRoute.delete("/me/services/:serviceId", async (c) => {
  const userId = c.get("userId");
  if (!userId) return c.json({ error: "unauthorized" }, 401);

  const prisma = db(c);
  const me = await prisma.garage.findUnique({ where: { ownerId: userId } });
  if (!me) return c.json({ error: "no_garage" }, 404);

  await prisma.garageService.delete({
    where: { garageId_serviceId: { garageId: me.id, serviceId: c.req.param("serviceId") } },
  });
  return c.json({ ok: true });
});
