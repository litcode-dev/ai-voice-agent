import { Hono } from "hono";
import type { ConversationRepository } from "../../../domain/repositories/ConversationRepository.js";
import type { LeadRepository } from "../../../domain/repositories/LeadRepository.js";
import type { PhoneNumberRepository } from "../../../domain/repositories/PhoneNumberRepository.js";
import { NotFoundError } from "../../../shared/errors/AppError.js";
import { authMiddleware, type AuthVariables } from "../middleware/authMiddleware.js";

export function resourceRoutes(input: { conversations: ConversationRepository; leads: LeadRepository; numbers: PhoneNumberRepository }) {
  const app = new Hono<{ Variables: AuthVariables }>();
  app.use("*", authMiddleware);

  app.get("/conversations", async (c) => c.json(await input.conversations.list(c.get("auth").organizationId)));
  app.get("/conversations/:id", async (c) => {
    const conversation = await input.conversations.getById(c.req.param("id"), c.get("auth").organizationId);
    if (!conversation) throw new NotFoundError("Conversation not found");
    return c.json(conversation);
  });
  app.get("/leads", async (c) => c.json(await input.leads.list(c.get("auth").organizationId)));
  app.get("/numbers", async (c) => c.json(await input.numbers.list(c.get("auth").organizationId)));

  return app;
}
