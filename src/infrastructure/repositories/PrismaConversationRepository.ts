import type { Conversation, ConversationChannel, ConversationMessage, MessageRole } from "@prisma/client";
import type { ConversationRepository } from "../../domain/repositories/ConversationRepository.js";
import { prisma } from "../db/prisma.js";

export class PrismaConversationRepository implements ConversationRepository {
  create(input: {
    organizationId: string;
    agentId: string;
    channel: ConversationChannel;
    externalId?: string;
    from: string;
    to: string;
    metadata?: unknown;
  }): Promise<Conversation> {
    return prisma.conversation.create({
      data: {
        organizationId: input.organizationId,
        agentId: input.agentId,
        channel: input.channel,
        externalId: input.externalId,
        from: input.from,
        to: input.to,
        metadata: (input.metadata ?? {}) as object,
      },
    });
  }

  findByExternalId(externalId: string): Promise<Conversation | null> {
    return prisma.conversation.findFirst({ where: { externalId } });
  }

  getById(id: string, organizationId: string): Promise<(Conversation & { messages: ConversationMessage[] }) | null> {
    return prisma.conversation.findFirst({
      where: { id, organizationId },
      include: { messages: { orderBy: { createdAt: "asc" } } },
    });
  }

  list(organizationId: string): Promise<Conversation[]> {
    return prisma.conversation.findMany({
      where: { organizationId },
      orderBy: { startedAt: "desc" },
      take: 100,
    });
  }

  async addMessage(input: { conversationId: string; role: MessageRole; content: string; tokens?: number; metadata?: unknown }): Promise<ConversationMessage> {
    const message = await prisma.conversationMessage.create({
      data: {
        conversationId: input.conversationId,
        role: input.role,
        content: input.content,
        tokens: input.tokens ?? 0,
        metadata: (input.metadata ?? {}) as object,
      },
    });

    await prisma.conversation.update({
      where: { id: input.conversationId },
      data: { messageCount: { increment: 1 } },
    });

    return message;
  }

  recentMessages(conversationId: string, limit: number): Promise<ConversationMessage[]> {
    return prisma.conversationMessage.findMany({
      where: { conversationId },
      orderBy: { createdAt: "desc" },
      take: limit,
    }).then((rows) => rows.reverse());
  }

  complete(id: string, input: { durationSeconds?: number; tokenInput?: number; tokenOutput?: number; messageCount?: number }): Promise<Conversation> {
    return prisma.conversation.update({
      where: { id },
      data: {
        status: "COMPLETED",
        endedAt: new Date(),
        durationSeconds: input.durationSeconds,
        tokenInput: { increment: input.tokenInput ?? 0 },
        tokenOutput: { increment: input.tokenOutput ?? 0 },
        messageCount: input.messageCount,
      },
    });
  }
}
