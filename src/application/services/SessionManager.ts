import type { Redis } from "ioredis";

export interface ConversationSession {
  conversationId: string;
  organizationId: string;
  agentId: string;
  channel: "VOICE" | "WHATSAPP";
  callSid?: string;
  streamSid?: string;
  interrupted?: boolean;
  lastActivityAt: string;
}

export class SessionManager {
  constructor(private readonly redis: Redis, private readonly ttlSeconds = 60 * 60 * 6) {}

  async start(session: Omit<ConversationSession, "lastActivityAt">): Promise<ConversationSession> {
    const value = { ...session, lastActivityAt: new Date().toISOString() };
    await this.redis.set(this.key(value.conversationId), JSON.stringify(value), "EX", this.ttlSeconds);
    if (session.callSid) await this.redis.set(this.callKey(session.callSid), value.conversationId, "EX", this.ttlSeconds);
    return value;
  }

  async get(conversationId: string): Promise<ConversationSession | null> {
    const raw = await this.redis.get(this.key(conversationId));
    return raw ? (JSON.parse(raw) as ConversationSession) : null;
  }

  async getByCallSid(callSid: string): Promise<ConversationSession | null> {
    const conversationId = await this.redis.get(this.callKey(callSid));
    return conversationId ? this.get(conversationId) : null;
  }

  async update(conversationId: string, patch: Partial<ConversationSession>): Promise<void> {
    const existing = await this.get(conversationId);
    if (!existing) return;
    await this.redis.set(this.key(conversationId), JSON.stringify({ ...existing, ...patch, lastActivityAt: new Date().toISOString() }), "EX", this.ttlSeconds);
  }

  async end(conversationId: string): Promise<void> {
    const existing = await this.get(conversationId);
    await this.redis.del(this.key(conversationId));
    if (existing?.callSid) await this.redis.del(this.callKey(existing.callSid));
  }

  private key(conversationId: string) {
    return `conversation:${conversationId}:session`;
  }

  private callKey(callSid: string) {
    return `twilio:call:${callSid}`;
  }
}
