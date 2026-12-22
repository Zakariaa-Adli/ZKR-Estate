import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { handlers } from "@/lib/auth";
import {
  buildRateLimitKey,
  checkRateLimit,
  getClientIp,
  RATE_LIMITS
} from "@/lib/rate-limit";

export async function GET(request: NextRequest) {
  return handlers.GET(request);
}

async function readLoginEmail(request: NextRequest): Promise<string> {
  try {
    const contentType = request.headers.get("content-type") ?? "";
    if (contentType.includes("application/x-www-form-urlencoded")) {
      const text = await request.clone().text();
      const email = new URLSearchParams(text).get("email");
      return email?.trim().toLowerCase().slice(0, 200) ?? "";
    }
    if (contentType.includes("application/json")) {
      const data = (await request.clone().json()) as { email?: unknown };
      return typeof data?.email === "string"
        ? data.email.trim().toLowerCase().slice(0, 200)
        : "";
    }
  } catch {
    // Ignore malformed bodies; Auth.js rejects them.
  }
  return "";
}

function rateLimitedResponse(request: NextRequest, retryAfterSeconds: number) {
  // Auth.js `signIn` reads `url` to build its error result, so include it.
  const retryUrl = new URL("/login?error=rate_limited", request.url).toString();
  return NextResponse.json(
    { url: retryUrl, error: "rate_limited" },
    {
      status: 429,
      headers: { "Retry-After": String(retryAfterSeconds) }
    }
  );
}

export async function POST(request: NextRequest) {
  if (request.nextUrl.pathname.endsWith("/callback/credentials")) {
    const ip = getClientIp(request.headers);

    const ipCheck = await checkRateLimit(
      buildRateLimitKey("login:ip", ip),
      RATE_LIMITS.loginIp
    );
    if (!ipCheck.allowed) {
      return rateLimitedResponse(request, ipCheck.retryAfterSeconds);
    }

    const email = await readLoginEmail(request);
    if (email) {
      const accountCheck = await checkRateLimit(
        buildRateLimitKey("login:account", `${ip}:${email}`),
        RATE_LIMITS.loginAccount
      );
      if (!accountCheck.allowed) {
        return rateLimitedResponse(request, accountCheck.retryAfterSeconds);
      }
    }
  }

  return handlers.POST(request);
}
