import type { ConversationRepository } from "../../domain/repositories/ConversationRepository.js";
import type { LeadRepository } from "../../domain/repositories/LeadRepository.js";
import type { AiService } from "../../infrastructure/ai/AiService.js";
import { NotFoundError } from "../../shared/errors/AppError.js";

export class LeadExtractionService {
  constructor(
    private readonly conversations: ConversationRepository,
    private readonly leads: LeadRepository,
    private readonly ai: AiService,
  ) {}

  async extractForConversation(conversationId: string, organizationId: string) {
    const conversation = await this.conversations.getById(conversationId, organizationId);
    if (!conversation) throw new NotFoundError("Conversation not found");

    const lead = await this.ai.extractLeadData(conversation.messages);
    return this.leads.upsertFromConversation({
      organizationId,
      conversationId,
      ...lead,
      raw: lead,
    });
  }
}
