import type { Lead } from "@prisma/client";
import type { LeadRepository } from "../../domain/repositories/LeadRepository.js";
import { prisma } from "../db/prisma.js";

export class PrismaLeadRepository implements LeadRepository {
  list(organizationId: string): Promise<Lead[]> {
    return prisma.lead.findMany({
      where: { organizationId },
      orderBy: { createdAt: "desc" },
      take: 100,
    });
  }

  upsertFromConversation(input: {
    organizationId: string;
    conversationId: string;
    name?: string | null;
    phone?: string | null;
    location?: string | null;
    intent?: string | null;
    urgency?: string | null;
    raw: unknown;
  }): Promise<Lead> {
    return prisma.lead.upsert({
      where: { conversationId: input.conversationId },
      update: {
        name: input.name,
        phone: input.phone,
        location: input.location,
        intent: input.intent,
        urgency: input.urgency,
        raw: input.raw as object,
      },
      create: {
        organizationId: input.organizationId,
        conversationId: input.conversationId,
        name: input.name,
        phone: input.phone,
        location: input.location,
        intent: input.intent,
        urgency: input.urgency,
        raw: input.raw as object,
      },
    });
  }
}
