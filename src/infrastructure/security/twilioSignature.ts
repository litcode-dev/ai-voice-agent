import twilio from "twilio";
import type { Context, Next } from "hono";
import { env } from "../config/env.js";
import { UnauthorizedError } from "../../shared/errors/AppError.js";

export async function validateTwilioRequest(c: Context, next: Next) {
  const signature = c.req.header("x-twilio-signature") ?? "";
  const url = `${env.PUBLIC_BASE_URL}${new URL(c.req.url).pathname}`;
  const body = await c.req.parseBody();
  const params = Object.fromEntries(Object.entries(body).map(([key, value]) => [key, String(value)]));

  if (env.TWILIO_WEBHOOK_VALIDATE && env.NODE_ENV !== "test" && !twilio.validateRequest(env.TWILIO_AUTH_TOKEN, signature, url, params)) {
    throw new UnauthorizedError("Invalid Twilio signature");
  }

  c.set("twilioBody", params);
  await next();
}
