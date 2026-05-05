import { Hono } from "hono";
import { cors } from "hono/cors";
import { secureHeaders } from "hono/secure-headers";
import { container } from "./infrastructure/config/container.js";
import { authRoutes } from "./interfaces/http/routes/authRoutes.js";
import { agentRoutes } from "./interfaces/http/routes/agentRoutes.js";
import { resourceRoutes } from "./interfaces/http/routes/resourceRoutes.js";
import { twilioWebhooks } from "./interfaces/http/webhooks/twilioWebhooks.js";
import { errorHandler } from "./interfaces/http/middleware/errorHandler.js";
import { rateLimit } from "./interfaces/http/middleware/rateLimit.js";
import { docsRoutes } from "./interfaces/http/docs/docsRoutes.js";

export function createApp() {
  const app = new Hono();
  app.onError(errorHandler);

  app.use("*", secureHeaders());
  app.use("*", cors());
  app.use("/auth/*", rateLimit(20, 60));
  app.use("/webhooks/*", rateLimit(300, 60));

  app.get("/health", (c) => c.json({ ok: true, service: "ai-voice-agent-saas-backend" }));
  app.route("/docs", docsRoutes());
  app.route("/auth", authRoutes(container.services.auth));
  app.route("/agents", agentRoutes(container.services.agents));
  app.route("/", resourceRoutes({
    conversations: container.repositories.conversations,
    leads: container.repositories.leads,
    numbers: container.repositories.numbers,
  }));
  app.route("/webhooks/twilio", twilioWebhooks({
    numbers: container.repositories.numbers,
    conversations: container.repositories.conversations,
    sessions: container.services.sessions,
    engine: container.services.engine,
    twilio: container.services.twilio,
  }));

  return app;
}
