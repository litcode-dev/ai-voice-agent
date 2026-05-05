import { serve } from "@hono/node-server";
import { WebSocketServer } from "ws";
import { createApp } from "./app.js";
import { env } from "./infrastructure/config/env.js";
import { container } from "./infrastructure/config/container.js";
import { startWorkers } from "./infrastructure/queue/queues.js";
import { handleTwilioVoiceSocket } from "./interfaces/ws/twilioVoiceSocket.js";
import { logger } from "./shared/utils/logger.js";

const app = createApp();
const server = serve({ fetch: app.fetch, port: env.PORT }, (info) => {
  logger.info({ port: info.port }, "HTTP server listening");
});

const wss = new WebSocketServer({ noServer: true });

server.on("upgrade", (request, socket, head) => {
  const url = new URL(request.url ?? "", `http://${request.headers.host}`);
  if (url.pathname !== "/ws/twilio/voice") {
    socket.destroy();
    return;
  }

  wss.handleUpgrade(request, socket, head, (ws) => {
    handleTwilioVoiceSocket({
      ws,
      request,
      sessions: container.services.sessions,
      conversations: container.repositories.conversations,
      agents: container.repositories.agents,
      engine: container.services.engine,
      deepgram: container.services.deepgram,
      elevenLabs: container.services.elevenLabs,
    });
  });
});

startWorkers(container.services.leadExtraction);
