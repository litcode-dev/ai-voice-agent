import type { Conversation, ConversationChannel, ConversationMessage, MessageRole } from "@prisma/client";

export interface ConversationRepository {
  create(input: {
    organizationId: string;
    agentId: string;
    channel: ConversationChannel;
    externalId?: string;
    from: string;
    to: string;
    metadata?: unknown;
  }): Promise<Conversation>;
  findByExternalId(externalId: string): Promise<Conversation | null>;
  getById(id: string, organizationId: string): Promise<(Conversation & { messages: ConversationMessage[] }) | null>;
  list(organizationId: string): Promise<Conversation[]>;
  addMessage(input: { conversationId: string; role: MessageRole; content: string; tokens?: number; metadata?: unknown }): Promise<ConversationMessage>;
  recentMessages(conversationId: string, limit: number): Promise<ConversationMessage[]>;
  complete(id: string, input: { durationSeconds?: number; tokenInput?: number; tokenOutput?: number; messageCount?: number }): Promise<Conversation>;
}
