import { ERROR_CODES, type PublicUser, type UserRole } from "@eventra/shared";
import { AppError } from "../../errors/AppError.js";

export interface UserWithSecret extends PublicUser {
  passwordHash: string;
}

interface RawUserRow {
  id: string;
  name: string;
  email: string;
  password_hash: string;
  role: UserRole;
  created_at: string;
}

function mapUserRow(row: RawUserRow): UserWithSecret {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    passwordHash: row.password_hash,
    role: row.role,
    createdAt: row.created_at,
  };
}

export class AuthRepository {
  constructor(private readonly db: D1Database) {}

  async findByEmail(normalizedEmail: string): Promise<UserWithSecret | null> {
    const row = await this.db
      .prepare(
        "SELECT id, name, email, password_hash, role, created_at FROM users WHERE email = ?1",
      )
      .bind(normalizedEmail)
      .first<RawUserRow>();
    return row ? mapUserRow(row) : null;
  }

  async createUser(params: {
    id: string;
    name: string;
    email: string;
    passwordHash: string;
    nowIso: string;
  }): Promise<PublicUser> {
    try {
      await this.db
        .prepare(
          `INSERT INTO users (id, name, email, password_hash, role, created_at, updated_at)
           VALUES (?1, ?2, ?3, ?4, 'USER', ?5, ?5)`,
        )
        .bind(params.id, params.name, params.email, params.passwordHash, params.nowIso)
        .run();
    } catch (error) {
      const msg = error instanceof Error ? error.message : String(error);
      if (msg.includes("UNIQUE constraint failed") || msg.includes("users.email")) {
        throw new AppError(
          409,
          ERROR_CODES.EMAIL_ALREADY_EXISTS,
          "An account with this email already exists.",
        );
      }
      throw error;
    }

    return {
      id: params.id,
      name: params.name,
      email: params.email,
      role: "USER",
      createdAt: params.nowIso,
    };
  }
}
