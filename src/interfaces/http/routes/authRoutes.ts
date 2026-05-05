import { Hono } from "hono";
import { loginSchema, registerSchema } from "../../../application/dto/authSchemas.js";
import type { AuthService } from "../../../application/services/AuthService.js";

export function authRoutes(auth: AuthService) {
  const app = new Hono();

  app.post("/register", async (c) => c.json(await auth.register(registerSchema.parse(await c.req.json())), 201));
  app.post("/login", async (c) => c.json(await auth.login(loginSchema.parse(await c.req.json()))));

  return app;
}
