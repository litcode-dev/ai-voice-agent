import { Hono } from "hono";
import type { AgentService } from "../../../application/services/AgentService.js";
import { agentCreateSchema, agentUpdateSchema } from "../../../application/dto/agentSchemas.js";
import { authMiddleware, type AuthVariables } from "../middleware/authMiddleware.js";

export function agentRoutes(agents: AgentService) {
  const app = new Hono<{ Variables: AuthVariables }>();
  app.use("*", authMiddleware);

  app.get("/", async (c) => c.json(await agents.list(c.get("auth").organizationId)));
  app.post("/", async (c) => c.json(await agents.create(c.get("auth").organizationId, agentCreateSchema.parse(await c.req.json())), 201));
  app.patch("/:id", async (c) => c.json(await agents.update(c.req.param("id"), c.get("auth").organizationId, agentUpdateSchema.parse(await c.req.json()))));

  return app;
}
