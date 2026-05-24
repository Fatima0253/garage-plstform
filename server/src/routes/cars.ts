import { Hono } from "hono";
import type { Bindings, Variables } from "../lib/context";
import { db } from "../lib/context";

export const carsRoute = new Hono<{ Bindings: Bindings; Variables: Variables }>();

carsRoute.get("/", async (c) => {
  const userId = c.get("userId");
  if (!userId) return c.json({ error: "unauthorized" }, 401);
  const cars = await db(c).car.findMany({
    where: { ownerId: userId },
    orderBy: { id: "desc" },
  });
  return c.json({ cars });
});

carsRoute.post("/", async (c) => {
  const userId = c.get("userId");
  if (!userId) return c.json({ error: "unauthorized" }, 401);
  const body = await c.req.json<{ make: string; model: string; year: number; plate: string }>();
  const car = await db(c).car.create({ data: { ...body, ownerId: userId } });
  return c.json({ car }, 201);
});

carsRoute.delete("/:id", async (c) => {
  const userId = c.get("userId");
  if (!userId) return c.json({ error: "unauthorized" }, 401);
  const prisma = db(c);
  const car = await prisma.car.findUnique({ where: { id: c.req.param("id") } });
  if (!car || car.ownerId !== userId) return c.json({ error: "not_found" }, 404);
  await prisma.car.delete({ where: { id: car.id } });
  return c.json({ ok: true });
});
