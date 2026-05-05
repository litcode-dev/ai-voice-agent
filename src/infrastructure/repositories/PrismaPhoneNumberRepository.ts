import type { Agent, PhoneNumber } from "@prisma/client";
import type { PhoneNumberRepository } from "../../domain/repositories/PhoneNumberRepository.js";
import { prisma } from "../db/prisma.js";

type PhoneNumberWithAgent = PhoneNumber & { agent: Agent | null };

export class PrismaPhoneNumberRepository implements PhoneNumberRepository {
  list(organizationId: string): Promise<PhoneNumber[]> {
    return prisma.phoneNumber.findMany({
      where: { organizationId },
      orderBy: { createdAt: "desc" },
    });
  }

  async findByE164(e164: string): Promise<PhoneNumberWithAgent | null> {
    return prisma.phoneNumber.findUnique({
      where: { e164 },
      include: { agent: true },
    });
  }
}
