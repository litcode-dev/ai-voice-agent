import { Hono } from "hono";
import { z } from "zod";
import type { ConversationEngine } from "../../../application/services/ConversationEngine.js";
import type { SessionManager } from "../../../application/services/SessionManager.js";
import type { ConversationRepository } from "../../../domain/repositories/ConversationRepository.js";
import type { PhoneNumberRepository } from "../../../domain/repositories/PhoneNumberRepository.js";
import type { TwilioService } from "../../../infrastructure/telephony/TwilioService.js";
import { rejectTwiml, voiceStreamTwiml } from "../../../infrastructure/telephony/twiml.js";
import { validateTwilioRequest } from "../../../infrastructure/security/twilioSignature.js";
import { leadExtractionQueue } from "../../../infrastructure/queue/queues.js";
import { NotFoundError } from "../../../shared/errors/AppError.js";

const voiceSchema = z.object({
  CallSid: z.string(),
  From: z.string(),
  To: z.string(),
});

const whatsappSchema = z.object({
  MessageSid: z.string(),
  From: z.string(),
  To: z.string(),
  Body: z.string().default(""),
});

export function twilioWebhooks(input: {
  numbers: PhoneNumberRepository;
  conversations: ConversationRepository;
  sessions: SessionManager;
  engine: ConversationEngine;
  twilio: TwilioService;
}) {
  const app = new Hono<{ Variables: { twilioBody: Record<string, string> } }>();
  app.use("*", validateTwilioRequest);

  app.post("/voice", async (c) => {
    const body = voiceSchema.parse(c.get("twilioBody"));
    const number = await input.numbers.findByE164(body.To);
    if (!number?.agent) {
      return c.text(rejectTwiml("This number is not configured."), 200, { "Content-Type": "text/xml" });
    }

    const existing = await input.conversations.findByExternalId(body.CallSid);
    const conversation = existing ?? await input.conversations.create({
      organizationId: number.organizationId,
      agentId: number.agent.id,
      channel: "VOICE",
      externalId: body.CallSid,
      from: body.From,
      to: body.To,
      metadata: { twilioNumberSid: number.twilioSid },
    });

    await input.sessions.start({
      conversationId: conversation.id,
      organizationId: conversation.organizationId,
      agentId: conversation.agentId,
      channel: "VOICE",
      callSid: body.CallSid,
    });

    return c.text(voiceStreamTwiml(conversation.id), 200, { "Content-Type": "text/xml" });
  });

  app.post("/whatsapp", async (c) => {
    const body = whatsappSchema.parse(c.get("twilioBody"));
    const to = body.To.replace(/^whatsapp:/, "");
    const from = body.From.replace(/^whatsapp:/, "");
    const number = await input.numbers.findByE164(to);
    if (!number?.agent) throw new NotFoundError("WhatsApp number is not configured");

    const conversation = await input.conversations.create({
      organizationId: number.organizationId,
      agentId: number.agent.id,
      channel: "WHATSAPP",
      externalId: body.MessageSid,
      from,
      to,
      metadata: { inboundMessageSid: body.MessageSid },
    });

    const response = await input.engine.respondToUserText(conversation, number.agent, body.Body);
    await input.twilio.sendWhatsAppMessage({ from: to, to: from, body: response.responseText });
    await input.conversations.complete(conversation.id, { tokenInput: response.inputTokens, tokenOutput: response.outputTokens });
    await leadExtractionQueue.add("extract", { conversationId: conversation.id, organizationId: conversation.organizationId });

    return c.json({ ok: true });
  });

  return app;
}
