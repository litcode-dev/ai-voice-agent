import type { User } from "@prisma/client";
import type { AuthRepository } from "../../domain/repositories/AuthRepository.js";
import { prisma } from "../db/prisma.js";

export class PrismaAuthRepository implements AuthRepository {
  findUserByEmail(email: string): Promise<User | null> {
    return prisma.user.findUnique({ where: { email } });
  }

  async createOrganizationWithUser(input: {
    organizationName: string;
    slug: string;
    email: string;
    passwordHash: string;
    name?: string;
  }): Promise<User> {
    const organization = await prisma.organization.create({
      data: {
        name: input.organizationName,
        slug: input.slug,
        users: {
          create: {
            email: input.email,
            passwordHash: input.passwordHash,
            name: input.name,
          },
        },
      },
      include: { users: true },
    });

    return organization.users[0];
  }
}
