import { Hono } from "hono";
import type { Bindings, Variables } from "../lib/context";
import { db } from "../lib/context";

export const reviewsRoute = new Hono<{ Bindings: Bindings; Variables: Variables }>();

reviewsRoute.post("/", async (c) => {
  const userId = c.get("userId");
  if (!userId) return c.json({ error: "unauthorized" }, 401);

  const body = await c.req.json<{ bookingId: string; rating: number; comment?: string }>();
  if (body.rating < 1 || body.rating > 5) return c.json({ error: "bad_rating" }, 400);

  const prisma = db(c);
  const booking = await prisma.booking.findUnique({ where: { id: body.bookingId } });
  if (!booking || booking.customerId !== userId) return c.json({ error: "not_found" }, 404);
  if (booking.status !== "COMPLETED") return c.json({ error: "booking_not_completed" }, 400);

  const existing = await prisma.review.findUnique({ where: { bookingId: body.bookingId } });
  if (existing) return c.json({ error: "already_reviewed" }, 409);

  const review = await prisma.$transaction(async (tx) => {
    const r = await tx.review.create({
      data: {
        bookingId: body.bookingId,
        garageId: booking.garageId,
        rating: body.rating,
        comment: body.comment,
      },
    });
    // Recompute garage rating + count
    const agg = await tx.review.aggregate({
      where: { garageId: booking.garageId },
      _avg: { rating: true },
      _count: true,
    });
    await tx.garage.update({
      where: { id: booking.garageId },
      data: {
        rating: agg._avg.rating ?? 0,
        reviewCount: agg._count,
      },
    });
    return r;
  });

  return c.json({ review }, 201);
});
