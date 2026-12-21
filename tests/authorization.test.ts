import { describe, expect, it } from "vitest";
import {
  canCreateProperty,
  canManageProperty,
  canUpdateAppointmentStatus
} from "@/lib/authorization";

const agent = { id: "agent-1", role: "AGENT" };
const otherAgent = { id: "agent-2", role: "AGENT" };
const user = { id: "user-1", role: "USER" };
const otherUser = { id: "user-2", role: "USER" };
const admin = { id: "admin-1", role: "ADMIN" };

describe("canCreateProperty", () => {
  it("allows agents and admins only", () => {
    expect(canCreateProperty(agent)).toBe(true);
    expect(canCreateProperty(admin)).toBe(true);
    expect(canCreateProperty(user)).toBe(false);
    expect(canCreateProperty(null)).toBe(false);
    expect(canCreateProperty(undefined)).toBe(false);
  });
});

describe("canManageProperty", () => {
  const property = { agentId: "agent-1" };

  it("allows the owning agent and admins", () => {
    expect(canManageProperty(agent, property)).toBe(true);
    expect(canManageProperty(admin, property)).toBe(true);
  });

  it("denies other agents, regular users and guests", () => {
    expect(canManageProperty(otherAgent, property)).toBe(false);
    expect(canManageProperty(user, property)).toBe(false);
    expect(canManageProperty(null, property)).toBe(false);
  });
});

describe("canUpdateAppointmentStatus", () => {
  const appointment = {
    userId: "user-1",
    property: { agentId: "agent-1" }
  };

  it("allows admins to set any valid status", () => {
    expect(canUpdateAppointmentStatus(admin, appointment, "PENDING")).toBe(true);
    expect(canUpdateAppointmentStatus(admin, appointment, "CONFIRMED")).toBe(true);
    expect(canUpdateAppointmentStatus(admin, appointment, "CANCELLED")).toBe(true);
  });

  it("allows the owning agent to confirm or cancel only", () => {
    expect(canUpdateAppointmentStatus(agent, appointment, "CONFIRMED")).toBe(true);
    expect(canUpdateAppointmentStatus(agent, appointment, "CANCELLED")).toBe(true);
    expect(canUpdateAppointmentStatus(agent, appointment, "PENDING")).toBe(false);
  });

  it("allows the booking user to cancel only", () => {
    expect(canUpdateAppointmentStatus(user, appointment, "CANCELLED")).toBe(true);
    expect(canUpdateAppointmentStatus(user, appointment, "CONFIRMED")).toBe(false);
    expect(canUpdateAppointmentStatus(user, appointment, "PENDING")).toBe(false);
  });

  it("denies unrelated users and guests", () => {
    expect(canUpdateAppointmentStatus(otherUser, appointment, "CANCELLED")).toBe(false);
    expect(canUpdateAppointmentStatus(otherAgent, appointment, "CONFIRMED")).toBe(false);
    expect(canUpdateAppointmentStatus(null, appointment, "CANCELLED")).toBe(false);
  });

  it("rejects unknown status values", () => {
    expect(canUpdateAppointmentStatus(admin, appointment, "DELETED")).toBe(false);
  });
});
