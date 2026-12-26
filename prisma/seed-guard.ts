/**
 * The demo seed creates public demo accounts with a shared password. It is
 * strictly for local development and disposable test databases.
 *
 * Refuse to run whenever production is detected so a deploy step, a Vercel
 * build hook or a mistaken local command can never recreate demo accounts in
 * a production database.
 */
export class DemoSeedBlockedError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "DemoSeedBlockedError";
  }
}

export interface SeedGuardEnv {
  NODE_ENV?: string;
  VERCEL_ENV?: string;
  VERCEL?: string;
}

export function assertDemoSeedAllowed(env: SeedGuardEnv = process.env): void {
  const productionMarkers: string[] = [];
  if (env.NODE_ENV === "production") productionMarkers.push("NODE_ENV=production");
  if (env.VERCEL_ENV) productionMarkers.push(`VERCEL_ENV=${env.VERCEL_ENV}`);
  if (env.VERCEL === "1") productionMarkers.push("VERCEL=1");

  if (productionMarkers.length > 0) {
    throw new DemoSeedBlockedError(
      `Refusing to run the demo seed (${productionMarkers.join(
        ", "
      )}). Demo accounts are for local development and disposable test databases only. ` +
        "Create real accounts through a reviewed provisioning process instead."
    );
  }
}
