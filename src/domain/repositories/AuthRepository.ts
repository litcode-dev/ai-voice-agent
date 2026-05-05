import type { User } from "@prisma/client";

export interface AuthRepository {
  findUserByEmail(email: string): Promise<User | null>;
  createOrganizationWithUser(input: {
    organizationName: string;
    slug: string;
    email: string;
    passwordHash: string;
    name?: string;
  }): Promise<User>;
}
