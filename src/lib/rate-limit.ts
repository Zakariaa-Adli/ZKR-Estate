import { prisma } from "@/lib/prisma";

export interface RateLimitPolicy {
  limit: number;
  windowSeconds: number;
}

/**
 * Shared rate-limit policies. Counters live in PostgreSQL so the limit works
 * across serverless instances and cold starts (not in process memory).
 */
export const RATE_LIMITS = {
  // Login: broad IP limit plus a tighter per-IP-and-email limit.
  loginIp: { limit: 30, windowSeconds: 15 * 60 },
  loginAccount: { limit: 10, windowSeconds: 15 * 60 },
  // Registration: limits bulk account creation from one IP.
  registerIp: { limit: 5, windowSeconds: 60 * 60 },
  // Authenticated writes: limits spam and booking abuse per user.
  messageUser: { limit: 30, windowSeconds: 5 * 60 },
  appointmentUser: { limit: 10, windowSeconds: 60 * 60 },
  appointmentUpdateUser: { limit: 30, windowSeconds: 5 * 60 },
  favoriteUser: { limit: 60, windowSeconds: 5 * 60 }
} satisfies Record<string, RateLimitPolicy>;

export interface RateLimitResult {
  allowed: boolean;
  limit: number;
  remaining: number;
  retryAfterSeconds: number;
}

/**
 * Resolve the client IP from standard proxy headers. In production the app
 * must run behind a trusted proxy (for example Vercel or a reverse proxy) that
 * sets X-Forwarded-For; otherwise callers can spoof the header.
 */
export function getClientIp(headers: Headers): string {
  const forwarded = headers.get("x-forwarded-for");
  const forwardedIp = forwarded?.split(",")[0]?.trim();
  if (forwardedIp) return forwardedIp;

  const realIp = headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;

  return "unknown";
}

export function buildRateLimitKey(scope: string, identifier: string): string {
  return `${scope}:${identifier}`;
}

/**
 * Return only the action scope of a rate-limit key (for example
 * `login:account`). Keys can contain IP addresses, emails, or user ids, so
 * never log the full key.
 */
export function getRateLimitScope(key: string): string {
  const [action, subject] = key.split(":");
  return subject ? `${action}:${subject}` : action || "unknown";
}

function getErrorDetails(error: unknown) {
  if (error && typeof error === "object") {
    const value = error as {
      name?: unknown;
      code?: unknown;
      message?: unknown;
    };
    return {
      name: typeof value.name === "string" ? value.name : "Error",
      code: typeof value.code === "string" ? value.code : undefined,
      message:
        typeof value.message === "string"
          ? value.message.replace(/\s+/g, " ").slice(0, 300)
          : "unknown"
    };
  }
  return { name: "Error", code: undefined, message: "unknown" };
}

/**
 * Log a limiter failure with safe context only: action scope, error name,
 * Prisma/PostgreSQL code, and a short message. Passwords, tokens, full keys,
 * IP addresses, emails, and user ids are never logged.
 */
export function logRateLimitFailure(
  context: string,
  key: string,
  error: unknown
): void {
  const details = getErrorDetails(error);
  console.error(
    `[rate-limit] ${context}; request allowed (fail-open). scope=${getRateLimitScope(
      key
    )} error=${details.name}${
      details.code ? ` code=${details.code}` : ""
    } message=${details.message}`
  );
}

type RateLimitRow = { count: number | bigint; resetAt: Date | string };

/**
 * Atomically increment a fixed-window counter and report whether the request
 * is within the limit. If the database check fails, the request is allowed and
 * the error is logged (fail open) so a limiter outage does not lock everyone
 * out; authentication and data access still require the same database.
 */
export async function checkRateLimit(
  key: string,
  policy: RateLimitPolicy
): Promise<RateLimitResult> {
  const now = new Date();
  const newResetAt = new Date(now.getTime() + policy.windowSeconds * 1000);

  try {
    const rows = await prisma.$queryRaw<RateLimitRow[]>`
      INSERT INTO "RateLimit" ("key", "count", "resetAt")
      VALUES (${key}, 1, ${newResetAt})
      ON CONFLICT ("key") DO UPDATE
      SET "count" = CASE
            WHEN "RateLimit"."resetAt" <= ${now} THEN 1
            ELSE "RateLimit"."count" + 1
          END,
          "resetAt" = CASE
            WHEN "RateLimit"."resetAt" <= ${now} THEN ${newResetAt}
            ELSE "RateLimit"."resetAt"
          END
      RETURNING "count", "resetAt"
    `;
    const row = rows[0];
    if (!row) throw new Error("Rate limit query returned no row");

    // Opportunistic cleanup of expired counters (about 1% of calls).
    if (Math.random() < 0.01) {
      void prisma.rateLimit
        .deleteMany({ where: { resetAt: { lt: now } } })
        .catch((error) =>
          logRateLimitFailure("Failed to prune expired rate limits", key, error)
        );
    }

    const count = Number(row.count);
    const resetAt =
      row.resetAt instanceof Date ? row.resetAt : new Date(row.resetAt);
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((resetAt.getTime() - now.getTime()) / 1000)
    );
    const allowed = count <= policy.limit;

    return {
      allowed,
      limit: policy.limit,
      remaining: Math.max(0, policy.limit - count),
      retryAfterSeconds: allowed ? 0 : retryAfterSeconds
    };
  } catch (error) {
    logRateLimitFailure("Rate limit check failed", key, error);
    return {
      allowed: true,
      limit: policy.limit,
      remaining: policy.limit,
      retryAfterSeconds: 0
    };
  }
}
