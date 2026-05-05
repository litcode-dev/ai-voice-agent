import type { Lead } from "@prisma/client";

export interface LeadRepository {
  list(organizationId: string): Promise<Lead[]>;
  upsertFromConversation(input: {
    organizationId: string;
    conversationId: string;
    name?: string | null;
    phone?: string | null;
    location?: string | null;
    intent?: string | null;
    urgency?: string | null;
    raw: unknown;
  }): Promise<Lead>;
}
