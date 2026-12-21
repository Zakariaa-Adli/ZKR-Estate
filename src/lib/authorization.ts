export type AuthRole = "VISITOR" | "USER" | "AGENT" | "ADMIN";

export interface AuthActor {
  id: string;
  role: string;
}

/** Agents and admins can create listings. */
export function canCreateProperty(actor: AuthActor | null | undefined): boolean {
  return !!actor && (actor.role === "AGENT" || actor.role === "ADMIN");
}

/** The owning agent or an admin can update or delete a listing. */
export function canManageProperty(
  actor: AuthActor | null | undefined,
  property: { agentId: string }
): boolean {
  if (!actor) return false;
  return actor.role === "ADMIN" || property.agentId === actor.id;
}

/**
 * Authorization for appointment status changes.
 * - ADMIN: any status.
 * - The agent who owns the property: CONFIRMED or CANCELLED.
 * - The user who booked the appointment: CANCELLED only.
 */
export function canUpdateAppointmentStatus(
  actor: AuthActor | null | undefined,
  appointment: { userId: string; property: { agentId: string } },
  nextStatus: string
): boolean {
  if (!actor) return false;
  if (!["PENDING", "CONFIRMED", "CANCELLED"].includes(nextStatus)) return false;
  if (actor.role === "ADMIN") return true;
  if (appointment.property.agentId === actor.id) {
    return nextStatus === "CONFIRMED" || nextStatus === "CANCELLED";
  }
  if (appointment.userId === actor.id) {
    return nextStatus === "CANCELLED";
  }
  return false;
}
