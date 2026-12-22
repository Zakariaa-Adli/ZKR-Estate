import { describe, expect, it, vi } from "vitest";
import {
  buildRateLimitKey,
  getClientIp,
  getRateLimitScope,
  logRateLimitFailure,
  RATE_LIMITS
} from "@/lib/rate-limit";

describe("getClientIp", () => {
  it("uses the first X-Forwarded-For address", () => {
    const headers = new Headers({
      "x-forwarded-for": "203.0.113.7, 10.0.0.1",
      "x-real-ip": "198.51.100.2"
    });
    expect(getClientIp(headers)).toBe("203.0.113.7");
  });

  it("falls back to X-Real-IP and then to unknown", () => {
    expect(getClientIp(new Headers({ "x-real-ip": "198.51.100.2" }))).toBe(
      "198.51.100.2"
    );
    expect(getClientIp(new Headers())).toBe("unknown");
  });
});

describe("buildRateLimitKey", () => {
  it("namespaces keys by scope", () => {
    expect(buildRateLimitKey("login:ip", "203.0.113.7")).toBe(
      "login:ip:203.0.113.7"
    );
  });
});

describe("getRateLimitScope", () => {
  it("drops identifiers such as IP addresses, emails and user ids", () => {
    expect(
      getRateLimitScope("login:account:203.0.113.9:user@example.com")
    ).toBe("login:account");
    expect(getRateLimitScope("register:ip:203.0.113.9")).toBe("register:ip");
    expect(getRateLimitScope("message:user:user-123")).toBe("message:user");
    expect(getRateLimitScope("appointment:user:user-123")).toBe(
      "appointment:user"
    );
  });
});

describe("logRateLimitFailure", () => {
  it("logs scope and error details without sensitive key values", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    const error = Object.assign(
      new Error('relation "RateLimit" does not exist'),
      { code: "P2010" }
    );
    logRateLimitFailure(
      "Rate limit check failed",
      "login:account:203.0.113.9:user@example.com",
      error
    );
    const line = String(spy.mock.calls[0]?.[0]);
    expect(line).toContain("[rate-limit] Rate limit check failed");
    expect(line).toContain("request allowed (fail-open)");
    expect(line).toContain("scope=login:account");
    expect(line).toContain("code=P2010");
    expect(line).not.toContain("203.0.113.9");
    expect(line).not.toContain("user@example.com");
    spy.mockRestore();
  });
});

describe("RATE_LIMITS", () => {
  it("defines positive limits and windows for every protected action", () => {
    for (const policy of Object.values(RATE_LIMITS)) {
      expect(policy.limit).toBeGreaterThan(0);
      expect(policy.windowSeconds).toBeGreaterThan(0);
    }
    expect(Object.keys(RATE_LIMITS)).toEqual(
      expect.arrayContaining([
        "loginIp",
        "loginAccount",
        "registerIp",
        "messageUser",
        "appointmentUser"
      ])
    );
  });
});
