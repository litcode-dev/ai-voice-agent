import { SignJWT, jwtVerify } from "jose";
import { UnauthorizedError } from "../../shared/errors/AppError.js";
import { env } from "../config/env.js";

const secret = new TextEncoder().encode(env.JWT_SECRET);

export interface AuthClaims {
  sub: string;
  organizationId: string;
  email: string;
}

export async function signAccessToken(claims: AuthClaims): Promise<string> {
  return new SignJWT({ organizationId: claims.organizationId, email: claims.email })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(claims.sub)
    .setIssuedAt()
    .setExpirationTime(`${env.JWT_EXPIRES_IN_SECONDS}s`)
    .sign(secret);
}

export async function verifyAccessToken(token: string): Promise<AuthClaims> {
  try {
    const { payload } = await jwtVerify(token, secret);
    if (!payload.sub || typeof payload.organizationId !== "string" || typeof payload.email !== "string") {
      throw new UnauthorizedError("Invalid token claims");
    }

    return {
      sub: payload.sub,
      organizationId: payload.organizationId,
      email: payload.email,
    };
  } catch {
    throw new UnauthorizedError("Invalid or expired token");
  }
}
