import type { Prisma } from "@prisma/client";

/**
 * Safe public fields for an agent. Never select `password` or other private
 * columns when a user row is returned by an API route or passed to a client
 * component.
 */
export const publicAgentSelect = {
  id: true,
  name: true,
  email: true,
  avatar: true,
  phone: true
} satisfies Prisma.UserSelect;
