import { Hono } from "hono";
import type { Bindings, Variables } from "../lib/context";
import { db } from "../lib/context";

export const servicesRoute = new Hono<{ Bindings: Bindings; Variables: Variables }>();

servicesRoute.get("/", async (c) => {
  const services = await db(c).service.findMany({ orderBy: { name: "asc" } });
  return c.json({ services });
});
