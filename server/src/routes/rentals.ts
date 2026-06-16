import { Hono } from "hono";
import type { Bindings, Variables } from "../lib/context";
import { db } from "../lib/context";

export const rentalsRoute = new Hono<{ Bindings: Bindings; Variables: Variables }>();

// Public: list all available rental cars across garages
rentalsRoute.get("/", async (c) => {
  const rentals = await db(c).rentalCar.findMany({
    where: { available: true },
    include: {
      garage: {
        select: {
          id: true, name: true, area: true, phone: true,
          rating: true, reviewCount: true, imageUrl: true,
        },
      },
    },
    orderBy: [{ year: "desc" }, { make: "asc" }],
  });
  return c.json({ rentals });
});

// Public: list rentals for one garage
rentalsRoute.get("/garage/:id", async (c) => {
  const rentals = await db(c).rentalCar.findMany({
    where: { garageId: c.req.param("id"), available: true },
    orderBy: [{ year: "desc" }, { make: "asc" }],
  });
  return c.json({ rentals });
});

// Owner: add a rental car to my garage
rentalsRoute.post("/", async (c) => {
  const userId = c.get("userId");
  if (!userId) return c.json({ error: "unauthorized" }, 401);

  const body = await c.req.json<{
    make: string;
    model: string;
    year: number;
    dailyRateBhd: number;
    imageUrl?: string;
  }>();

  const prisma = db(c);
  const me = await prisma.garage.findUnique({ where: { ownerId: userId } });
  if (!me) return c.json({ error: "no_garage" }, 404);

  const rental = await prisma.rentalCar.create({
    data: {
      garageId: me.id,
      make: body.make,
      model: body.model,
      year: body.year,
      dailyRateBhd: body.dailyRateBhd,
      imageUrl: body.imageUrl,
    },
  });
  return c.json({ rental }, 201);
});

// Owner: delete a rental car (must belong to my garage)
rentalsRoute.delete("/:id", async (c) => {
  const userId = c.get("userId");
  if (!userId) return c.json({ error: "unauthorized" }, 401);

  const prisma = db(c);
  const me = await prisma.garage.findUnique({ where: { ownerId: userId } });
  if (!me) return c.json({ error: "no_garage" }, 404);

  const rental = await prisma.rentalCar.findUnique({ where: { id: c.req.param("id") } });
  if (!rental || rental.garageId !== me.id) return c.json({ error: "not_found" }, 404);

  await prisma.rentalCar.delete({ where: { id: rental.id } });
  return c.json({ ok: true });
});
