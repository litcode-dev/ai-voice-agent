import type { Agent, PhoneNumber } from "@prisma/client";

export interface PhoneNumberRepository {
  list(organizationId: string): Promise<PhoneNumber[]>;
  findByE164(e164: string): Promise<(PhoneNumber & { agent: Agent | null }) | null>;
}
