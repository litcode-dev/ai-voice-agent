import OpenAI from "openai";
import type { Agent, ConversationMessage } from "@prisma/client";
import { z } from "zod";
import { buildSystemPrompt } from "../../application/services/PromptBuilder.js";
import { env } from "../config/env.js";

export interface AiResponse {
  text: string;
  inputTokens: number;
  outputTokens: number;
}

const leadSchema = z.object({
  name: z.string().nullable().optional(),
  phone: z.string().nullable().optional(),
  location: z.string().nullable().optional(),
  intent: z.string().nullable().optional(),
  urgency: z.enum(["low", "medium", "high", "unknown"]).nullable().optional(),
});

export type ExtractedLead = z.infer<typeof leadSchema>;

export class AiService {
  private readonly openai = new OpenAI({ apiKey: env.OPENAI_API_KEY || "missing-key" });
  private readonly promptCache = new Map<string, string>();

  async generateResponse(messages: ConversationMessage[], agent: Agent): Promise<AiResponse> {
    const prompt = this.cachedPrompt(agent);
    const response = await this.openai.chat.completions.create({
      model: env.OPENAI_MODEL,
      temperature: 0.4,
      messages: [
        { role: "system", content: prompt },
        ...messages.map((message) => ({
          role: message.role === "ASSISTANT" ? "assistant" as const : "user" as const,
          content: message.content,
        })),
      ],
    });

    return {
      text: response.choices[0]?.message?.content?.trim() || "I am sorry, I could not process that. Could you repeat that?",
      inputTokens: response.usage?.prompt_tokens ?? 0,
      outputTokens: response.usage?.completion_tokens ?? 0,
    };
  }

  async extractLeadData(messages: ConversationMessage[]): Promise<ExtractedLead> {
    const transcript = messages.map((message) => `${message.role}: ${message.content}`).join("\n");
    const response = await this.openai.chat.completions.create({
      model: env.OPENAI_LEAD_MODEL,
      temperature: 0,
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content: "Extract lead data from the transcript as JSON with keys: name, phone, location, intent, urgency. Use null when unknown. urgency must be low, medium, high, or unknown.",
        },
        { role: "user", content: transcript },
      ],
    });

    const raw = response.choices[0]?.message?.content ?? "{}";
    return leadSchema.parse(JSON.parse(raw));
  }

  private cachedPrompt(agent: Agent): string {
    const cacheKey = `${agent.id}:${agent.updatedAt.getTime()}`;
    const existing = this.promptCache.get(cacheKey);
    if (existing) return existing;

    const prompt = buildSystemPrompt(agent);
    this.promptCache.set(cacheKey, prompt);
    return prompt;
  }
}
