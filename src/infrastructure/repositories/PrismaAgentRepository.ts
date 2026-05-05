import type { Agent } from "@prisma/client";
import type { AgentRepository, CreateAgentInput } from "../../domain/repositories/AgentRepository.js";
import { NotFoundError } from "../../shared/errors/AppError.js";
import { prisma } from "../db/prisma.js";

export class PrismaAgentRepository implements AgentRepository {
  list(organizationId: string): Promise<Agent[]> {
    return prisma.agent.findMany({
      where: { organizationId },
      orderBy: { createdAt: "desc" },
    });
  }

  findById(id: string, organizationId: string): Promise<Agent | null> {
    return prisma.agent.findFirst({ where: { id, organizationId } });
  }

  create(organizationId: string, input: CreateAgentInput): Promise<Agent> {
    return prisma.agent.create({
      data: {
        organizationId,
        name: input.name,
        systemPrompt: input.systemPrompt,
        voiceProvider: input.voiceProvider,
        voiceId: input.voiceId,
        businessInfo: input.businessInfo as object,
        goals: input.goals as object,
        tone: input.tone ?? "professional",
      },
    });
  }

  async update(id: string, organizationId: string, input: Partial<CreateAgentInput>): Promise<Agent> {
    const existing = await this.findById(id, organizationId);
    if (!existing) throw new NotFoundError("Agent not found");

    return prisma.agent.update({
      where: { id },
      data: {
        name: input.name,
        systemPrompt: input.systemPrompt,
        voiceProvider: input.voiceProvider,
        voiceId: input.voiceId,
        businessInfo: input.businessInfo as object | undefined,
        goals: input.goals as object | undefined,
        tone: input.tone,
      },
    });
  }
}
