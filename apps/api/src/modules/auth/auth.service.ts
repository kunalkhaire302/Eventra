import { ERROR_CODES, type PublicUser } from "@eventra/shared";
import { AppError } from "../../errors/AppError.js";
import { hashPassword, signJwt, verifyPassword } from "../../utils/crypto.js";
import { AuthRepository } from "./auth.repository.js";

export interface AuthResult {
  user: PublicUser;
  token: string;
}

export class AuthService {
  constructor(
    private readonly repo: AuthRepository,
    private readonly jwtSecret: string,
  ) {}

  async register(input: { name: string; email: string; password: string }): Promise<AuthResult> {
    const existing = await this.repo.findByEmail(input.email);
    if (existing) {
      throw new AppError(
        409,
        ERROR_CODES.EMAIL_ALREADY_EXISTS,
        "An account with this email already exists.",
      );
    }

    const passwordHash = await hashPassword(input.password);
    const nowIso = new Date().toISOString();
    const user = await this.repo.createUser({
      id: crypto.randomUUID(),
      name: input.name,
      email: input.email,
      passwordHash,
      nowIso,
    });

    const token = await signJwt({ sub: user.id, email: user.email, role: user.role }, this.jwtSecret);
    return { user, token };
  }

  async login(input: { email: string; password: string }): Promise<AuthResult> {
    const userRecord = await this.repo.findByEmail(input.email);
    if (!userRecord) {
      throw new AppError(401, ERROR_CODES.INVALID_CREDENTIALS, "Invalid email or password.");
    }

    const passwordMatches = await verifyPassword(input.password, userRecord.passwordHash);
    if (!passwordMatches) {
      throw new AppError(401, ERROR_CODES.INVALID_CREDENTIALS, "Invalid email or password.");
    }

    const user: PublicUser = {
      id: userRecord.id,
      name: userRecord.name,
      email: userRecord.email,
      role: userRecord.role,
      createdAt: userRecord.createdAt,
    };
    const token = await signJwt({ sub: user.id, email: user.email, role: user.role }, this.jwtSecret);
    return { user, token };
  }
}
