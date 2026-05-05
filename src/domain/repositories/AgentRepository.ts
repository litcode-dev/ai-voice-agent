import type { Agent } from "@prisma/client";

export interface AgentRepository {
  list(organizationId: string): Promise<Agent[]>;
  findById(id: string, organizationId: string): Promise<Agent | null>;
  create(organizationId: string, input: CreateAgentInput): Promise<Agent>;
  update(id: string, organizationId: string, input: Partial<CreateAgentInput>): Promise<Agent>;
}

export interface CreateAgentInput {
  name: string;
  systemPrompt: string;
  voiceProvider: "ELEVENLABS" | "OPENAI";
  voiceId: string;
  businessInfo: unknown;
  goals: unknown;
  tone?: string;
}
