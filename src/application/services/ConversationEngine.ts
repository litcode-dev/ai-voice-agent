import type { Agent, Conversation } from "@prisma/client";
import type { ConversationRepository } from "../../domain/repositories/ConversationRepository.js";
import type { AiService } from "../../infrastructure/ai/AiService.js";

export class ConversationEngine {
  constructor(
    private readonly conversations: ConversationRepository,
    private readonly ai: AiService,
  ) {}

  async respondToUserText(conversation: Conversation, agent: Agent, text: string): Promise<{ responseText: string; inputTokens: number; outputTokens: number }> {
    await this.conversations.addMessage({ conversationId: conversation.id, role: "USER", content: text });

    const context = await this.conversations.recentMessages(conversation.id, 24);
    const response = await this.ai.generateResponse(context, agent);

    await this.conversations.addMessage({
      conversationId: conversation.id,
      role: "ASSISTANT",
      content: response.text,
      tokens: response.outputTokens,
      metadata: { inputTokens: response.inputTokens },
    });

    return { responseText: response.text, inputTokens: response.inputTokens, outputTokens: response.outputTokens };
  }
}
