import type { Agent } from "@prisma/client";

export function buildSystemPrompt(agent: Agent): string {
  const businessInfo = JSON.stringify(agent.businessInfo ?? {});
  const goals = JSON.stringify(agent.goals ?? []);

  return [
    agent.systemPrompt,
    "",
    `Business context: ${businessInfo}`,
    `Conversation tone: ${agent.tone}`,
    `Goals: ${goals}`,
    "Rules: be concise, ask one question at a time, never invent business facts, and capture lead details naturally.",
  ].join("\n");
}
