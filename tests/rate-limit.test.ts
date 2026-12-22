import { describe, expect, it } from "vitest";
import {
  buildRateLimitKey,
  getClientIp,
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
