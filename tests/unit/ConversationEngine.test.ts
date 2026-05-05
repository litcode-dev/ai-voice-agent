import { describe, expect, it, vi } from "vitest";
import { ConversationEngine } from "../../src/application/services/ConversationEngine.js";

describe("ConversationEngine", () => {
  it("stores user and assistant messages around an AI turn", async () => {
    const conversation = {
      id: "conversation-1",
      organizationId: "org-1",
      agentId: "agent-1",
      channel: "WHATSAPP",
      status: "ACTIVE",
      externalId: "external-1",
      from: "+10000000000",
      to: "+19999999999",
      startedAt: new Date(),
      endedAt: null,
      durationSeconds: 0,
      tokenInput: 0,
      tokenOutput: 0,
      messageCount: 0,
      metadata: {},
    } as const;

    const agent = {
      id: "agent-1",
      organizationId: "org-1",
      name: "Agent",
      systemPrompt: "Help users.",
      voiceProvider: "ELEVENLABS",
      voiceId: "voice-1",
      businessInfo: {},
      goals: [],
      tone: "professional",
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    } as const;

    const repository = {
      addMessage: vi.fn().mockResolvedValue({}),
      recentMessages: vi.fn().mockResolvedValue([{ role: "USER", content: "Hi" }]),
    };
    const ai = {
      generateResponse: vi.fn().mockResolvedValue({ text: "How can I help?", inputTokens: 10, outputTokens: 5 }),
    };

    const engine = new ConversationEngine(repository as never, ai as never);
    const response = await engine.respondToUserText(conversation as never, agent as never, "Hi");

    expect(response.responseText).toBe("How can I help?");
    expect(repository.addMessage).toHaveBeenCalledTimes(2);
    expect(repository.recentMessages).toHaveBeenCalledWith("conversation-1", 24);
    expect(ai.generateResponse).toHaveBeenCalledOnce();
  });
});
