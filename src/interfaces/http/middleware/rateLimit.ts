import type { Context, Next } from "hono";
import { redis } from "../../../infrastructure/cache/redis.js";

export function rateLimit(limit: number, windowSeconds: number) {
  return async (c: Context, next: Next) => {
    const ip = c.req.header("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
    const key = `rate:${ip}:${new URL(c.req.url).pathname}`;
    const count = await redis.incr(key);
    if (count === 1) await redis.expire(key, windowSeconds);
    if (count > limit) return c.json({ error: "Too many requests" }, 429);
    await next();
  };
}
