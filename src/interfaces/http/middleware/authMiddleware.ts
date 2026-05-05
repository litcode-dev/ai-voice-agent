import type { Context, Next } from "hono";
import { UnauthorizedError } from "../../../shared/errors/AppError.js";
import { verifyAccessToken, type AuthClaims } from "../../../infrastructure/security/jwt.js";

export type AuthVariables = {
  auth: AuthClaims;
  twilioBody: Record<string, string>;
};

export async function authMiddleware(c: Context<{ Variables: AuthVariables }>, next: Next) {
  const header = c.req.header("authorization");
  if (!header?.startsWith("Bearer ")) throw new UnauthorizedError();

  c.set("auth", await verifyAccessToken(header.slice("Bearer ".length)));
  await next();
}
