import { describe, expect, it } from "vitest";
import { buildSystemPrompt } from "../../src/application/services/PromptBuilder.js";

describe("buildSystemPrompt", () => {
  it("includes the agent prompt, business context, tone, and goals", () => {
    const prompt = buildSystemPrompt({
      id: "agent-1",
      organizationId: "org-1",
      name: "Sales Agent",
      systemPrompt: "You qualify inbound callers.",
      voiceProvider: "ELEVENLABS",
      voiceId: "voice-1",
      businessInfo: { businessName: "Acme Dental", hours: "9-5" },
      goals: ["book appointment"],
      tone: "warm",
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    expect(prompt).toContain("You qualify inbound callers.");
    expect(prompt).toContain("Acme Dental");
    expect(prompt).toContain("warm");
    expect(prompt).toContain("book appointment");
  });
});
