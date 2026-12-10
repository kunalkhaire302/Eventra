import type { PublicUser } from "@eventra/shared";
import { apiRequest } from "../lib/api.js";

export const authService = {
  async me(): Promise<PublicUser> {
    const res = await apiRequest<{ user: PublicUser }>("/api/auth/me");
    return res.data.user;
  },

  async login(input: { email: string; password: string }): Promise<PublicUser> {
    const res = await apiRequest<{ user: PublicUser }>("/api/auth/login", {
      method: "POST",
      body: input,
    });
    return res.data.user;
  },

  async register(input: { name: string; email: string; password: string }): Promise<PublicUser> {
    const res = await apiRequest<{ user: PublicUser }>("/api/auth/register", {
      method: "POST",
      body: input,
    });
    return res.data.user;
  },

  async logout(): Promise<void> {
    await apiRequest<{ loggedOut: boolean }>("/api/auth/logout", {
      method: "POST",
    });
  },
};
