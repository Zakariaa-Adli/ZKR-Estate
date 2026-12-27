import { spawnSync } from "node:child_process";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  assertDemoSeedAllowed,
  DemoSeedBlockedError,
  type SeedGuardEnv
} from "../prisma/seed-guard";

const tsxCli = path.join(process.cwd(), "node_modules", "tsx", "dist", "cli.mjs");
const seedScript = path.join(process.cwd(), "prisma", "seed.ts");

function runSeed(overrides: SeedGuardEnv) {
  const env: Record<string, string | undefined> = {
    ...process.env,
    DATABASE_URL: "postgresql://invalid:invalid@127.0.0.1:1/never_connected",
    ...overrides
  };
  return spawnSync(process.execPath, [tsxCli, seedScript], {
    cwd: process.cwd(),
    env: env as NodeJS.ProcessEnv,
    encoding: "utf8",
    timeout: 30000
  });
}

describe("assertDemoSeedAllowed", () => {
  it("allows local development, test runs and unset environments", () => {
    expect(() => assertDemoSeedAllowed({})).not.toThrow();
    expect(() => assertDemoSeedAllowed({ NODE_ENV: "development" })).not.toThrow();
    expect(() => assertDemoSeedAllowed({ NODE_ENV: "test" })).not.toThrow();
  });

  it("blocks NODE_ENV=production", () => {
    expect(() => assertDemoSeedAllowed({ NODE_ENV: "production" })).toThrow(
      DemoSeedBlockedError
    );
  });

  it("blocks every Vercel environment, including preview and development", () => {
    for (const value of ["production", "preview", "development"]) {
      expect(() =>
        assertDemoSeedAllowed({ NODE_ENV: "development", VERCEL_ENV: value })
      ).toThrow(/VERCEL_ENV/);
    }
    expect(() => assertDemoSeedAllowed({ NODE_ENV: "test", VERCEL: "1" })).toThrow(
      DemoSeedBlockedError
    );
  });
});

describe("seed script production guard", () => {
  it("exits non-zero with a safe message under NODE_ENV=production", () => {
    const result = runSeed({ NODE_ENV: "production" });
    const output = `${result.stdout}${result.stderr}`;
    expect(result.status).toBe(1);
    expect(output).toContain("Refusing to run the demo seed");
    expect(output).toContain("NODE_ENV=production");
    expect(output).not.toContain("Starting seed");
    expect(output).not.toContain("Seed completed");
  });

  it("exits non-zero on a Vercel deployment without touching the database", () => {
    const markerSets: SeedGuardEnv[] = [
      { NODE_ENV: "production", VERCEL_ENV: "production", VERCEL: "1" },
      { NODE_ENV: "development", VERCEL_ENV: "production" },
      { NODE_ENV: "test", VERCEL_ENV: "preview" },
      { NODE_ENV: "development", VERCEL: "1" }
    ];
    for (const markers of markerSets) {
      const result = runSeed(markers);
      const output = `${result.stdout}${result.stderr}`;
      expect(result.status).toBe(1);
      expect(output).toContain("Refusing to run the demo seed");
      expect(output).not.toContain("Starting seed");
    }
  });
});
