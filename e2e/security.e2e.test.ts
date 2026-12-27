import { spawnSync } from "node:child_process";
import path from "node:path";
import { PrismaClient } from "@prisma/client";
import { encode } from "next-auth/jwt";
import { afterAll, describe, expect, it } from "vitest";

const BASE_URL = process.env.E2E_BASE_URL ?? "http://127.0.0.1:3000";
const prisma = new PrismaClient();
const tsxCli = path.join(process.cwd(), "node_modules", "tsx", "dist", "cli.mjs");
const seedScript = path.join(process.cwd(), "prisma", "seed.ts");

afterAll(async () => {
  await prisma.$disconnect();
});

function runSeedWith(overrides: Record<string, string | undefined>) {
  const env = { ...process.env, ...overrides } as NodeJS.ProcessEnv;
  return spawnSync(process.execPath, [tsxCli, seedScript], {
    cwd: process.cwd(),
    env,
    encoding: "utf8",
    timeout: 30000
  });
}

describe("Seed safety", () => {
  it("refuses to seed production modes and changes no database rows", async () => {
    const before = await Promise.all([
      prisma.user.count(),
      prisma.property.count(),
      prisma.user.count({ where: { email: "admin@zkrestate.com" } })
    ]);

    for (const markers of [
      { NODE_ENV: "production", VERCEL_ENV: "production", VERCEL: "1" },
      { NODE_ENV: "production" },
      { NODE_ENV: "development", VERCEL_ENV: "production" },
      { NODE_ENV: "test", VERCEL_ENV: "preview" },
      { NODE_ENV: "development", VERCEL: "1" }
    ]) {
      const result = runSeedWith(markers);
      const output = `${result.stdout}${result.stderr}`;
      expect(result.status).toBe(1);
      expect(output).toContain("Refusing to run the demo seed");
      expect(output).not.toContain("Starting seed");
      expect(output).not.toContain("password123");
    }

    const after = await Promise.all([
      prisma.user.count(),
      prisma.property.count(),
      prisma.user.count({ where: { email: "admin@zkrestate.com" } })
    ]);
    expect(after).toEqual(before);
  });
});

describe("Session signature invalidation", () => {
  const cookieName = "authjs.session-token";

  async function requestWithToken(pathname: string, token: string) {
    return fetch(`${BASE_URL}${pathname}`, {
      headers: { cookie: `${cookieName}=${token}` },
      redirect: "manual"
    });
  }

  it("rejects a valid-looking session token signed with another secret", async () => {
    const user = await prisma.user.findUnique({
      where: { email: "user@zkrestate.com" },
      select: { id: true, email: true, name: true, role: true }
    });
    if (!user) throw new Error("Seed data is missing.");

    const oldSecret =
      "pre-rotation-test-secret-value-000000000000000000000000000000000";
    const token = await encode({
      token: {
        sub: user.id,
        id: user.id,
        role: user.role,
        email: user.email,
        name: user.name
      },
      secret: oldSecret,
      salt: cookieName,
      maxAge: 60 * 60
    });

    const session = await requestWithToken("/api/auth/session", token);
    expect(session.status).toBe(200);
    const sessionData = (await session.json()) as { user?: unknown } | null;
    expect(sessionData?.user ?? null).toBeNull();

    const dashboard = await requestWithToken("/dashboard", token);
    expect(dashboard.status).toBe(307);
    expect(dashboard.headers.get("location")).toContain("/login");

    const admin = await requestWithToken("/admin", token);
    expect(admin.status).toBe(307);
    expect(admin.headers.get("location")).toContain("/login");

    const protectedApi = await requestWithToken("/api/appointments", token);
    expect(protectedApi.status).toBe(401);
  });

  it("accepts a session token signed with the current AUTH_SECRET", async () => {
    const secret = process.env.AUTH_SECRET;
    if (!secret) throw new Error("AUTH_SECRET is required for E2E tests");
    const user = await prisma.user.findUnique({
      where: { email: "user@zkrestate.com" },
      select: { id: true, email: true, name: true, role: true }
    });
    if (!user) throw new Error("Seed data is missing.");

    const token = await encode({
      token: {
        sub: user.id,
        id: user.id,
        role: user.role,
        email: user.email,
        name: user.name,
        refreshedAt: Date.now()
      },
      secret,
      salt: cookieName,
      maxAge: 60 * 60
    });

    const session = await requestWithToken("/api/auth/session", token);
    const sessionData = (await session.json()) as {
      user?: { email?: string; role?: string };
    };
    expect(sessionData.user?.email).toBe(user.email);
    expect(sessionData.user?.role).toBe(user.role);
  });
});
