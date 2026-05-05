import type { AgentRepository, CreateAgentInput } from "../../domain/repositories/AgentRepository.js";
import { NotFoundError } from "../../shared/errors/AppError.js";

export class AgentService {
  constructor(private readonly agents: AgentRepository) {}

  list(organizationId: string) {
    return this.agents.list(organizationId);
  }

  create(organizationId: string, input: CreateAgentInput) {
    return this.agents.create(organizationId, input);
  }

  async update(id: string, organizationId: string, input: Partial<CreateAgentInput>) {
    const agent = await this.agents.update(id, organizationId, input);
    if (!agent) throw new NotFoundError("Agent not found");
    return agent;
  }
}
