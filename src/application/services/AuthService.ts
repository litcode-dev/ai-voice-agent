import type { AuthRepository } from "../../domain/repositories/AuthRepository.js";
import { BadRequestError, UnauthorizedError } from "../../shared/errors/AppError.js";
import { hashPassword, verifyPassword } from "../../infrastructure/security/password.js";
import { signAccessToken } from "../../infrastructure/security/jwt.js";
import { randomUUID } from "node:crypto";

function slugify(value: string): string {
  return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

export class AuthService {
  constructor(private readonly authRepository: AuthRepository) {}

  async register(input: { email: string; password: string; name?: string; organizationName: string }) {
    const existing = await this.authRepository.findUserByEmail(input.email);
    if (existing) throw new BadRequestError("Email is already registered");

    const user = await this.authRepository.createOrganizationWithUser({
      email: input.email,
      passwordHash: await hashPassword(input.password),
      name: input.name,
      organizationName: input.organizationName,
      slug: `${slugify(input.organizationName)}-${randomUUID().slice(0, 8)}`,
    });

    const token = await signAccessToken({ sub: user.id, organizationId: user.organizationId, email: user.email });
    return { token, user: { id: user.id, email: user.email, name: user.name, organizationId: user.organizationId } };
  }

  async login(input: { email: string; password: string }) {
    const user = await this.authRepository.findUserByEmail(input.email);
    if (!user || !(await verifyPassword(input.password, user.passwordHash))) {
      throw new UnauthorizedError("Invalid email or password");
    }

    const token = await signAccessToken({ sub: user.id, organizationId: user.organizationId, email: user.email });
    return { token, user: { id: user.id, email: user.email, name: user.name, organizationId: user.organizationId } };
  }
}
