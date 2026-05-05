import { z } from "zod";

export const agentCreateSchema = z.object({
  name: z.string().min(2).max(120),
  systemPrompt: z.string().min(20).max(8000),
  voiceProvider: z.enum(["ELEVENLABS", "OPENAI"]).default("ELEVENLABS"),
  voiceId: z.string().min(1).max(120),
  businessInfo: z.record(z.unknown()).default({}),
  goals: z.array(z.unknown()).default([]),
  tone: z.string().min(2).max(80).default("professional"),
});

export const agentUpdateSchema = agentCreateSchema.partial();
