import type { RawData, WebSocket } from "ws";
import type { IncomingMessage } from "node:http";
import type { AgentRepository } from "../../domain/repositories/AgentRepository.js";
import type { ConversationRepository } from "../../domain/repositories/ConversationRepository.js";
import type { ConversationEngine } from "../../application/services/ConversationEngine.js";
import type { SessionManager } from "../../application/services/SessionManager.js";
import type { DeepgramService } from "../../infrastructure/ai/DeepgramService.js";
import type { ElevenLabsService } from "../../infrastructure/ai/ElevenLabsService.js";
import { logger } from "../../shared/utils/logger.js";
import { leadExtractionQueue } from "../../infrastructure/queue/queues.js";

type TwilioMediaEvent =
  | { event: "start"; start: { streamSid: string; callSid: string } }
  | { event: "media"; media: { payload: string } }
  | { event: "stop"; stop: { callSid: string } }
  | { event: "mark"; mark: { name: string } };

export function handleTwilioVoiceSocket(input: {
  ws: WebSocket;
  request: IncomingMessage;
  sessions: SessionManager;
  conversations: ConversationRepository;
  agents: AgentRepository;
  engine: ConversationEngine;
  deepgram: DeepgramService;
  elevenLabs: ElevenLabsService;
}) {
  const url = new URL(input.request.url ?? "", "http://localhost");
  const conversationId = url.searchParams.get("conversationId");
  let streamSid: string | undefined;
  let bufferedAudio = "";
  let processing = false;

  input.ws.on("message", async (data: RawData) => {
    try {
      const event = JSON.parse(data.toString()) as TwilioMediaEvent;

      if (event.event === "start") {
        streamSid = event.start.streamSid;
        if (conversationId) await input.sessions.update(conversationId, { streamSid, callSid: event.start.callSid });
        return;
      }

      if (event.event === "media") {
        bufferedAudio += event.media.payload;
        if (!processing && bufferedAudio.length > 12_000) {
          processing = true;
          const payload = bufferedAudio;
          bufferedAudio = "";
          await processTurn(payload);
          processing = false;
        }
        return;
      }

      if (event.event === "stop" && conversationId) {
        const session = await input.sessions.get(conversationId);
        await input.conversations.complete(conversationId, {});
        if (session) await leadExtractionQueue.add("extract", { conversationId, organizationId: session.organizationId });
        await input.sessions.end(conversationId);
      }
    } catch (error) {
      logger.error({ error }, "Twilio media stream handling failed");
    }
  });

  async function processTurn(payload: string) {
    if (!conversationId || !streamSid) return;

    const session = await input.sessions.get(conversationId);
    if (!session) return;

    const conversation = await input.conversations.getById(conversationId, session.organizationId);
    if (!conversation) return;

    const agent = await input.agents.findById(session.agentId, session.organizationId);
    if (!agent) return;

    const text = await input.deepgram.transcribeMulawAudio(payload);
    if (text.length < 2) return;

    await input.sessions.update(conversationId, { interrupted: true });
    const response = await input.engine.respondToUserText(conversation, agent, text);
    const audio = await input.elevenLabs.synthesizeToMulaw(response.responseText, agent.voiceId);

    input.ws.send(JSON.stringify({
      event: "media",
      streamSid,
      media: { payload: audio.toString("base64") },
    }));
    input.ws.send(JSON.stringify({ event: "mark", streamSid, mark: { name: `assistant-${Date.now()}` } }));
    await input.sessions.update(conversationId, { interrupted: false });
  }
}
