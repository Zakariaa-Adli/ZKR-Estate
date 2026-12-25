import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { PrismaClient } from "@prisma/client";
import { encode } from "next-auth/jwt";

const BASE_URL = process.env.E2E_BASE_URL ?? "http://127.0.0.1:3000";
const prisma = new PrismaClient();
const RUN_ID = `${Date.now()}-${Math.floor(Math.random() * 100000)}`;
const SEED_PASSWORD = "password123";

let ipCounter = 0;
function nextIp(): string {
  ipCounter += 1;
  return `10.88.${Math.floor(ipCounter / 250)}.${(ipCounter % 250) + 1}`;
}

interface RequestOptions {
  method?: string;
  json?: unknown;
  form?: Record<string, string>;
  headers?: Record<string, string>;
  redirect?: RequestRedirect;
}

class HttpClient {
  readonly cookies = new Map<string, string>();
  private csrf: string | null = null;

  constructor(readonly ip: string = nextIp()) {}

  cookieHeader(): string {
    return [...this.cookies.entries()]
      .map(([name, value]) => `${name}=${value}`)
      .join("; ");
  }

  hasSessionCookie(): boolean {
    return [...this.cookies.keys()].some((name) =>
      name.endsWith("session-token")
    );
  }

  private storeCookies(response: Response): void {
    const headerBag = response.headers as Headers & {
      getSetCookie?: () => string[];
    };
    const setCookies =
      typeof headerBag.getSetCookie === "function"
        ? headerBag.getSetCookie()
        : [];
    for (const raw of setCookies) {
      const parts = raw.split(";");
      const pair = parts[0] ?? "";
      const eq = pair.indexOf("=");
      if (eq < 0) continue;
      const name = pair.slice(0, eq).trim();
      const value = pair.slice(eq + 1).trim();
      const attrs = parts.slice(1).map((part) => part.trim().toLowerCase());
      const maxAge = attrs.find((attr) => attr.startsWith("max-age="));
      const expired =
        !value ||
        (maxAge ? Number(maxAge.split("=")[1]) <= 0 : false) ||
        attrs.some((attr) => attr.startsWith("expires=thu, 01 jan 1970"));
      if (expired) this.cookies.delete(name);
      else this.cookies.set(name, value);
    }
  }

  async request(path: string, options: RequestOptions = {}): Promise<Response> {
    const headers: Record<string, string> = {
      "x-forwarded-for": this.ip,
      ...(options.headers ?? {})
    };
    const cookie = this.cookieHeader();
    if (cookie) headers.cookie = cookie;

    let body: string | undefined;
    if (options.json !== undefined) {
      headers["content-type"] = "application/json";
      body = JSON.stringify(options.json);
    } else if (options.form !== undefined) {
      headers["content-type"] = "application/x-www-form-urlencoded";
      body = new URLSearchParams(options.form).toString();
    }

    const response = await fetch(`${BASE_URL}${path}`, {
      method: options.method ?? "GET",
      headers,
      body,
      redirect: options.redirect ?? "manual"
    });
    this.storeCookies(response);
    return response;
  }

  async csrfToken(): Promise<string> {
    if (this.csrf) return this.csrf;
    const response = await this.request("/api/auth/csrf");
    if (response.status !== 200) {
      throw new Error(`CSRF endpoint returned ${response.status}`);
    }
    const data = (await response.json()) as { csrfToken?: string };
    if (!data.csrfToken) throw new Error("CSRF token missing from response");
    this.csrf = data.csrfToken;
    return this.csrf;
  }

  async login(
    email: string,
    password: string
  ): Promise<{ res: Response; ok: boolean }> {
    const csrfToken = await this.csrfToken();
    const res = await this.request("/api/auth/callback/credentials", {
      method: "POST",
      headers: { "X-Auth-Return-Redirect": "1" },
      form: {
        email,
        password,
        csrfToken,
        callbackUrl: `${BASE_URL}/dashboard`
      }
    });
    const data = (await res.json().catch(() => ({}))) as { url?: string };
    const ok =
      res.status === 200 &&
      typeof data.url === "string" &&
      !data.url.includes("error=") &&
      this.hasSessionCookie();
    return { res, ok };
  }

  async session(): Promise<{
    res: Response;
    data: { user?: Record<string, unknown> } | null;
  }> {
    const res = await this.request("/api/auth/session");
    const data = (await res.json().catch(() => null)) as {
      user?: Record<string, unknown>;
    } | null;
    return { res, data };
  }
}

async function loginAs(email: string, password: string): Promise<HttpClient> {
  const client = new HttpClient();
  const result = await client.login(email, password);
  if (!result.ok) {
    throw new Error(`Login failed for ${email}`);
  }
  return client;
}

let adminId = "";
let agentId = "";
let adminClient: HttpClient;
let agentClient: HttpClient;
let userClient: HttpClient;
let baselineSettings: {
  siteName: string;
  supportEmail: string;
  maintenanceMode: boolean;
};
let newUserEmail = "";
let newUserId = "";
let newUserClient: HttpClient;

beforeAll(async () => {
  const [admin, agent, seededUser] = await Promise.all([
    prisma.user.findUnique({ where: { email: "admin@zkrestate.com" } }),
    prisma.user.findUnique({ where: { email: "agent@zkrestate.com" } }),
    prisma.user.findUnique({ where: { email: "user@zkrestate.com" } })
  ]);
  if (!admin || !agent || !seededUser) {
    throw new Error("Seed data is missing. Run `npm run db:seed` first.");
  }
  adminId = admin.id;
  agentId = agent.id;

  adminClient = await loginAs("admin@zkrestate.com", SEED_PASSWORD);
  agentClient = await loginAs("agent@zkrestate.com", SEED_PASSWORD);
  userClient = await loginAs("user@zkrestate.com", SEED_PASSWORD);

  const settings = await adminClient.request("/api/admin/settings");
  const settingsData = (await settings.json()) as typeof baselineSettings;
  baselineSettings = {
    siteName: settingsData.siteName,
    supportEmail: settingsData.supportEmail,
    maintenanceMode: settingsData.maintenanceMode
  };
});

afterAll(async () => {
  try {
    if (adminClient && baselineSettings) {
      await adminClient.request("/api/admin/settings", {
        method: "PATCH",
        json: baselineSettings
      });
    }
  } catch {
    // Best effort restore.
  }

  const testUsers = await prisma.user.findMany({
    where: { email: { contains: RUN_ID } },
    select: { id: true }
  });
  const testUserIds = testUsers.map((row) => row.id);

  await prisma.property.deleteMany({ where: { title: { contains: RUN_ID } } });
  await prisma.property.deleteMany({
    where: { description: { contains: RUN_ID } }
  });
  await prisma.message.deleteMany({ where: { content: { contains: RUN_ID } } });
  if (testUserIds.length > 0) {
    await prisma.message.deleteMany({
      where: { OR: [{ senderId: { in: testUserIds } }, { receiverId: { in: testUserIds } }] }
    });
    await prisma.appointment.deleteMany({
      where: { userId: { in: testUserIds } }
    });
    await prisma.favorite.deleteMany({
      where: { userId: { in: testUserIds } }
    });
    await prisma.user.deleteMany({ where: { id: { in: testUserIds } } });
  }
  await prisma.rateLimit.deleteMany({
    where: {
      OR: [
        { key: { contains: "10.88." } },
        { key: { contains: RUN_ID } },
        ...testUserIds.flatMap((id) => [
          { key: { contains: `:${id}` } },
          { key: { equals: `message:user:${id}` } },
          { key: { equals: `appointment:user:${id}` } }
        ])
      ]
    }
  });
  await prisma.$disconnect();
});

describe("M4 public journeys", () => {
  it("renders the homepage with real featured listings and city counts", async () => {
    const client = new HttpClient();
    const res = await client.request("/");
    expect(res.status).toBe(200);
    const html = await res.text();
    expect(html).toContain('lang="en"');
    expect(html).toContain('dir="ltr"');
    expect(html).toContain("Current selection");
    expect(html).toContain("Modern Urban Studio Plus");
    expect(html).toContain("Explore by city");
    expect(html).toContain("Casablanca");
    expect(html).not.toMatch(/\$2[aby]\$/);
    expect(html).not.toContain("Could not load properties");
  });

  it("filters public search by city, status, keyword, bedrooms and price, with safe clamp and swap", async () => {
    const client = new HttpClient();
    const get = async (query: string) => {
      const res = await client.request(`/properties?${query}`);
      expect(res.status).toBe(200);
      return res.text();
    };

    const rabat = await get("city=Rabat&status=FOR_SALE");
    expect(rabat).toContain("Downtown Elite Apartment");
    expect(rabat).toContain("Prestige Business Apartment");
    expect(rabat).not.toContain("Ocean Breeze Modern Villa");
    expect(rabat).toContain("2");

    const keyword = await get("q=penthouse");
    expect(keyword).toContain("Skyline Luxury Penthouse");
    expect(keyword).not.toContain("Downtown Elite Apartment");

    const bedrooms = await get("bedrooms=5");
    expect(bedrooms).toContain("Ocean Breeze Modern Villa");
    expect(bedrooms).toContain("Sunset Hill Luxury Residence");
    expect(bedrooms).not.toContain("Urban Signature Loft");

    const budget = await get("minPrice=3000000");
    expect(budget).toContain("Skyline Luxury Penthouse");
    expect(budget).not.toContain("Ocean Breeze Modern Villa");

    const swapped = await get("minPrice=2000000&maxPrice=1000000");
    expect(swapped).toContain("Prestige Business Apartment");
    expect(swapped).not.toContain("Skyline Luxury Penthouse");

    const unknownStatus = await get("status=NOT_A_STATUS");
    expect(unknownStatus).toContain("Skyline Luxury Penthouse");

    const noMatch = await get("q=zzzz-no-such-listing-zzzz");
    expect(noMatch).toContain("No property matches your search.");
  });

  it("renders property details with price, facts and agent, and returns 404 for unknown ids", async () => {
    const client = new HttpClient();
    const res = await client.request("/properties/seed-property-1");
    expect(res.status).toBe(200);
    const html = await res.text();
    expect(html).toContain("Skyline Luxury Penthouse");
    expect(html).toMatch(/3[, .\u00A0\u202F]200[, .\u00A0\u202F]000/);
    expect(html).toContain("Description");
    expect(html).toContain("Zakaria Estate Agent");
    expect(html).toContain("Request a viewing");
    expect(html).toContain("Contact the agent");
    expect(html).not.toMatch(/\$2[aby]\$/);

    const missing = await client.request("/properties/m4-missing-property-id");
    expect(missing.status).toBe(404);
    expect(await missing.text()).toContain("Page not found");
  });

  it("serves the four locales with the right lang, direction and copy", async () => {
    const client = new HttpClient();
    const es = await client.request("/", { headers: { Cookie: "zkr-locale=es" } });
    expect(es.status).toBe(200);
    const esHtml = await es.text();
    expect(esHtml).toContain('lang="es"');
    expect(esHtml).toContain('dir="ltr"');
    expect(esHtml).toContain("Explorar por ciudad");

    const fr = await client.request("/properties", { headers: { Cookie: "zkr-locale=fr" } });
    const frHtml = await fr.text();
    expect(frHtml).toContain('lang="fr"');
    expect(frHtml).toContain("Biens au Maroc");
    expect(frHtml).toContain("Tous les biens");

    const ar = await client.request("/properties", { headers: { Cookie: "zkr-locale=ar" } });
    const arHtml = await ar.text();
    expect(arHtml).toContain('lang="ar"');
    expect(arHtml).toContain('dir="rtl"');
    expect(arHtml).toContain("عقارات في المغرب");
    expect(arHtml).toContain("كل العقارات");
  });
});

describe("M4 authentication and sessions", () => {
  it("registers a USER, rejects duplicates and elevation, and logs the new user in", async () => {
    newUserEmail = `m4-user-${RUN_ID}@example.test`;
    const client = new HttpClient();

    const created = await client.request("/api/users", {
      method: "POST",
      json: {
        name: "M4 New User",
        email: newUserEmail,
        password: "secret123",
        role: "ADMIN"
      }
    });
    expect(created.status).toBe(201);
    const createdBody = (await created.json()) as {
      id: string;
      role: string;
      password?: string;
    };
    expect(createdBody.role).toBe("USER");
    expect(createdBody.password).toBeUndefined();
    newUserId = createdBody.id;

    const duplicate = await new HttpClient().request("/api/users", {
      method: "POST",
      json: { name: "M4 Duplicate", email: newUserEmail, password: "secret123" }
    });
    expect(duplicate.status).toBe(409);

    const duplicateCase = await new HttpClient().request("/api/users", {
      method: "POST",
      json: {
        name: "M4 Duplicate Case",
        email: newUserEmail.toUpperCase(),
        password: "secret123"
      }
    });
    expect(duplicateCase.status).toBe(409);

    const invalid = await new HttpClient().request("/api/users", {
      method: "POST",
      json: { name: "A", email: "bad-email", password: "123" }
    });
    expect(invalid.status).toBe(400);
    expect(await invalid.json()).toHaveProperty("error");

    newUserClient = await loginAs(newUserEmail, "secret123");
    const { data } = await newUserClient.session();
    expect(data?.user?.email).toBe(newUserEmail);
    expect(data?.user?.role).toBe("USER");
    expect(data?.user?.password).toBeUndefined();
    expect(newUserClient.hasSessionCookie()).toBe(true);

    const dashboard = await newUserClient.request("/dashboard");
    expect(dashboard.status).toBe(200);
  });

  it("rejects wrong passwords and expired session tokens", async () => {
    const bad = new HttpClient();
    const failed = await bad.login(newUserEmail, "wrong-password");
    expect(failed.ok).toBe(false);
    expect(bad.hasSessionCookie()).toBe(false);
    expect((await bad.session()).data?.user ?? null).toBeNull();

    const secret = process.env.AUTH_SECRET;
    if (!secret) throw new Error("AUTH_SECRET is required for E2E tests");
    const expiredToken = await encode({
      token: {
        sub: newUserId,
        id: newUserId,
        role: "USER",
        email: newUserEmail,
        name: "M4 New User"
      },
      secret,
      salt: "authjs.session-token",
      maxAge: -60
    });
    const expired = new HttpClient();
    expired.cookies.set("authjs.session-token", expiredToken);
    const session = await expired.session();
    expect(session.data?.user ?? null).toBeNull();
    const dashboard = await expired.request("/dashboard");
    expect(dashboard.status).toBe(307);
    expect(dashboard.headers.get("location")).toContain("/login");
  });

  it("blocks USERS and AGENTS from admin areas and APIs", async () => {
    for (const client of [newUserClient, agentClient]) {
      const adminPage = await client.request("/admin");
      expect(adminPage.status).toBe(307);
      expect(adminPage.headers.get("location")).toContain("/dashboard");
      expect((await client.request("/api/users")).status).toBe(401);
      expect((await client.request("/api/admin/settings")).status).toBe(401);
      const patchSettings = await client.request("/api/admin/settings", {
        method: "PATCH",
        json: {
          siteName: "Not allowed",
          supportEmail: "not-allowed@example.test",
          maintenanceMode: true
        }
      });
      expect(patchSettings.status).toBe(401);
    }

    expect((await adminClient.request("/admin")).status).toBe(200);
    expect((await adminClient.request("/api/users")).status).toBe(200);
  });
});

describe("M4 agent, admin and data journeys", () => {
  it("delivers messages to the agent and keeps conversations isolated", async () => {
    const content = `M4 message ${RUN_ID}`;
    const sent = await newUserClient.request("/api/messages", {
      method: "POST",
      json: { content, receiverId: agentId }
    });
    expect(sent.status).toBe(201);
    const message = (await sent.json()) as {
      id: string;
      senderId: string;
      receiverId: string;
    };
    expect(message.senderId).toBe(newUserId);
    expect(message.receiverId).toBe(agentId);

    const agentList = await agentClient.request("/api/messages");
    expect(agentList.status).toBe(200);
    const agentMessages = (await agentList.json()) as Array<{ id: string }>;
    expect(agentMessages.some((item) => item.id === message.id)).toBe(true);

    const adminList = await adminClient.request("/api/messages?scope=all");
    const adminMessages = (await adminList.json()) as Array<{ id: string }>;
    expect(adminMessages.some((item) => item.id === message.id)).toBe(true);

    const isolated = await userClient.request("/api/messages");
    const isolatedMessages = (await isolated.json()) as Array<{ id: string }>;
    expect(isolatedMessages.some((item) => item.id === message.id)).toBe(false);

    const otherProfile = await newUserClient.request(`/api/users/${agentId}`);
    expect(otherProfile.status).toBe(401);
    const patchOther = await newUserClient.request(`/api/users/${agentId}`, {
      method: "PATCH",
      json: { name: "Not allowed" }
    });
    expect(patchOther.status).toBe(401);

    const userProperty = await newUserClient.request("/api/properties", {
      method: "POST",
      json: {
        title: `M4 Forbidden ${RUN_ID}`,
        description: "A user must never create a property listing through the API.",
        price: 1000000,
        city: "Rabat",
        type: "Apartment",
        bedrooms: 2,
        bathrooms: 1,
        area: 80,
        images: "/properties/property1.jpg",
        status: "FOR_SALE"
      }
    });
    expect(userProperty.status).toBe(401);
  });

  it("validates admin settings, persists changes and restores the baseline", async () => {
    try {
      const initial = await adminClient.request("/api/admin/settings");
      expect(initial.status).toBe(200);
      const before = (await initial.json()) as typeof baselineSettings;
      expect(before.siteName).toBe(baselineSettings.siteName);

      const invalid = await adminClient.request("/api/admin/settings", {
        method: "PATCH",
        json: {
          siteName: "Z",
          supportEmail: "not-an-email",
          maintenanceMode: "yes"
        }
      });
      expect(invalid.status).toBe(400);

      const next = {
        siteName: `ZKR M4 ${RUN_ID}`.slice(0, 60),
        supportEmail: "m4-support@example.test",
        maintenanceMode: true
      };
      const updated = await adminClient.request("/api/admin/settings", {
        method: "PATCH",
        json: next
      });
      expect(updated.status).toBe(200);

      const readBack = await adminClient.request("/api/admin/settings");
      const readData = (await readBack.json()) as typeof baselineSettings;
      expect(readData.siteName).toBe(next.siteName);
      expect(readData.supportEmail).toBe(next.supportEmail);
      expect(readData.maintenanceMode).toBe(true);
    } finally {
      const restore = await adminClient.request("/api/admin/settings", {
        method: "PATCH",
        json: baselineSettings
      });
      expect(restore.status).toBe(200);
    }
  });

  it("handles invalid ids safely and returns only safe profile fields", async () => {
    expect(
      (await adminClient.request("/api/users/m4-no-such-user")).status
    ).toBe(404);
    expect(
      (
        await agentClient.request("/api/properties/m4-no-such-property", {
          method: "PATCH",
          json: {
            title: "Not allowed",
            description: "This should never reach an update because the id is missing.",
            price: 1000,
            city: "Rabat",
            type: "Apartment",
            bedrooms: 1,
            bathrooms: 1,
            area: 50,
            images: "/properties/property1.jpg",
            status: "FOR_SALE"
          }
        })
      ).status
    ).toBe(404);
    expect(
      (
        await agentClient.request("/api/properties/m4-no-such-property", {
          method: "DELETE"
        })
      ).status
    ).toBe(404);

    const own = await newUserClient.request(`/api/users/${newUserId}`);
    expect(own.status).toBe(200);
    const profile = (await own.json()) as Record<string, unknown>;
    expect(profile.id).toBe(newUserId);
    expect(profile.role).toBe("USER");
    expect(profile.password).toBeUndefined();
    expect(JSON.stringify(profile)).not.toMatch(/\$2[aby]\$/);

    const update = await newUserClient.request(`/api/users/${newUserId}`, {
      method: "PATCH",
      json: { name: "M4 Profile Updated", phone: "+212600000123", role: "ADMIN" }
    });
    expect(update.status).toBe(200);
    const updated = (await update.json()) as Record<string, unknown>;
    expect(updated.phone).toBe("+212600000123");
    expect(updated.role).toBe("USER");
    expect(updated.password).toBeUndefined();

    const invalidAvatar = await newUserClient.request(`/api/users/${newUserId}`, {
      method: "PATCH",
      json: { name: "M4 Profile Updated", avatar: "https://evil.example/x.jpg" }
    });
    expect(invalidAvatar.status).toBe(400);
  });

  it("keeps seeded data protected while allowing admin-only user listing", async () => {
    const adminUsers = await adminClient.request("/api/users");
    expect(adminUsers.status).toBe(200);
    const usersText = await adminUsers.text();
    expect(usersText).toContain("agent@zkrestate.com");
    expect(usersText).not.toMatch(/\$2[aby]\$/);

    const agentSession = await agentClient.session();
    expect(agentSession.data?.user?.role).toBe("AGENT");

    const userAttempt = await userClient.request("/api/properties/seed-property-1", {
      method: "DELETE"
    });
    expect(userAttempt.status).toBe(403);
    const stillThere = await prisma.property.findUnique({
      where: { id: "seed-property-1" },
      select: { id: true }
    });
    expect(stillThere?.id).toBe("seed-property-1");

    const adminIdCheck = await prisma.user.findUnique({
      where: { id: adminId },
      select: { role: true }
    });
    expect(adminIdCheck?.role).toBe("ADMIN");
  });
});
