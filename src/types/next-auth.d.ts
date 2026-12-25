import type { DefaultSession } from "next-auth";
import type { Role } from "@/types";

/**
 * Auth.js type augmentation. The credentials provider, JWT callback and
 * session callback carry the user id, role and avatar; declaring them here
 * removes the `as any` casts at every API route and the proxy.
 */
declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      role: Role;
      avatar: string | null;
    } & DefaultSession["user"];
  }

  interface User {
    role: Role;
    avatar: string | null;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id?: string;
    role?: Role;
    avatar?: string | null;
    refreshedAt?: number;
  }
}
