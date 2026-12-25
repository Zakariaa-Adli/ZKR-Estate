import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { PrismaClient, Role } from "@prisma/client";
import bcrypt from "bcryptjs";

const BASE_URL = process.env.E2E_BASE_URL ?? "http://127.0.0.1:3000";
const prisma = new PrismaClient();
const RUN_ID = `${Date.now()}-${Math.floor(Math.random() * 100000)}`;
const SEED_PASSWORD = "password123";

let ipCounter = 0;
function nextIp(): string {
  ipCounter += 1;
  return `10.77.${Math.floor(ipCounter / 250)}.${(ipCounter % 250) + 1}`;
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

  sessionCookieName(): string {
    return (
      [...this.cookies.keys()].find((name) => name.endsWith("session-token")) ??
      "authjs.session-token"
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
  ): Promise<{
    res: Response;
    data: { url?: string };
    ok: boolean;
  }> {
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
    return { res, data, ok };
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

  async logout(): Promise<{ res: Response; data: { url?: string } }> {
    const csrfToken = await this.csrfToken();
    const res = await this.request("/api/auth/signout", {
      method: "POST",
      headers: { "X-Auth-Return-Redirect": "1" },
      form: { csrfToken, callbackUrl: `${BASE_URL}/login` }
    });
    const data = (await res.json().catch(() => ({}))) as { url?: string };
    return { res, data };
  }
}

async function loginAs(
  email: string,
  password: string,
  ip: string = nextIp()
): Promise<HttpClient> {
  const client = new HttpClient(ip);
  const result = await client.login(email, password);
  if (!result.ok) {
    throw new Error(
      `Login failed for ${email}: status=${result.res.status} body=${JSON.stringify(result.data)}`
    );
  }
  return client;
}

async function attemptCredentials(
  client: HttpClient,
  email: string,
  password = "wrong-password"
): Promise<Response> {
  const csrfToken = await client.csrfToken();
  return client.request("/api/auth/callback/credentials", {
    method: "POST",
    headers: { "X-Auth-Return-Redirect": "1" },
    form: {
      email,
      password,
      csrfToken,
      callbackUrl: `${BASE_URL}/dashboard`
    }
  });
}

function propertyPayload(
  overrides: Record<string, unknown> = {}
): Record<string, unknown> {
  return {
    title: `E2E Listing ${RUN_ID}`,
    description:
      "A valid property description created by the end-to-end test suite.",
    price: 1250000,
    city: "Casablanca",
    type: "Apartment",
    bedrooms: 3,
    bathrooms: 2,
    area: 120,
    images: "/properties/property1.jpg",
    status: "FOR_SALE",
    ...overrides
  };
}

let testHash = "";
let adminId = "";
let agentId = "";
let userId = "";
let otherUserId = "";
let otherUserEmail = "";
let agent2Id = "";
let agent2Email = "";
let adminClient: HttpClient;
let agentClient: HttpClient;
let userClient: HttpClient;
let otherUserClient: HttpClient;
let agent2Client: HttpClient;
let ownedPropertyId = "";
let agent2PropertyId = "";

async function createTestUser(prefix: string, role: Role = Role.USER) {
  return prisma.user.create({
    data: {
      name: `${prefix} ${RUN_ID}`,
      email: `${prefix}-${RUN_ID}@example.test`,
      password: testHash,
      role
    }
  });
}

beforeAll(async () => {
  await prisma.rateLimit.deleteMany({});
  testHash = await bcrypt.hash(SEED_PASSWORD, 10);

  const [admin, agent, user] = await Promise.all([
    prisma.user.findUnique({ where: { email: "admin@zkrestate.com" } }),
    prisma.user.findUnique({ where: { email: "agent@zkrestate.com" } }),
    prisma.user.findUnique({ where: { email: "user@zkrestate.com" } })
  ]);
  const seedProperty = await prisma.property.findUnique({
    where: { id: "seed-property-1" }
  });
  if (!admin || !agent || !user || !seedProperty) {
    throw new Error(
      "Seed data is missing. Run `npm run db:seed` before the E2E suite."
    );
  }
  adminId = admin.id;
  agentId = agent.id;
  userId = user.id;

  const other = await createTestUser("e2e-other", Role.USER);
  otherUserId = other.id;
  otherUserEmail = other.email;

  const agent2 = await createTestUser("e2e-agent2", Role.AGENT);
  agent2Id = agent2.id;
  agent2Email = agent2.email;

  adminClient = await loginAs("admin@zkrestate.com", SEED_PASSWORD);
  agentClient = await loginAs("agent@zkrestate.com", SEED_PASSWORD);
  userClient = await loginAs("user@zkrestate.com", SEED_PASSWORD);
  otherUserClient = await loginAs(otherUserEmail, SEED_PASSWORD);
  agent2Client = await loginAs(agent2Email, SEED_PASSWORD);

  const owned = await prisma.property.create({
    data: {
      title: `E2E Owned ${RUN_ID}`,
      description: "Property owned by the seeded agent for E2E checks.",
      price: 900000,
      city: "Rabat",
      type: "Apartment",
      bedrooms: 2,
      bathrooms: 1,
      area: 90,
      images: ["/properties/property2.jpg"],
      status: "FOR_SALE",
      agentId
    }
  });
  ownedPropertyId = owned.id;

  const agent2Property = await prisma.property.create({
    data: {
      title: `E2E Agent2 ${RUN_ID}`,
      description: "Property owned by the second agent for E2E checks.",
      price: 1500000,
      city: "Tangier",
      type: "Villa",
      bedrooms: 4,
      bathrooms: 3,
      area: 250,
      images: ["/properties/property3.jpg"],
      status: "FOR_RENT",
      agentId: agent2Id
    }
  });
  agent2PropertyId = agent2Property.id;
});

afterAll(async () => {
  // Remove only rows created by this test run (all test emails contain RUN_ID).
  // Seeded accounts and properties are preserved.
  const testUsers = await prisma.user.findMany({
    where: { email: { contains: RUN_ID } },
    select: { id: true }
  });
  const testUserIds = testUsers.map((row) => row.id);

  await prisma.property.deleteMany({ where: { title: { contains: RUN_ID } } });
  await prisma.message.deleteMany({ where: { content: { contains: RUN_ID } } });
  if (testUserIds.length > 0) {
    await prisma.message.deleteMany({
      where: {
        OR: [
          { senderId: { in: testUserIds } },
          { receiverId: { in: testUserIds } }
        ]
      }
    });
    await prisma.favorite.deleteMany({
      where: { userId: { in: testUserIds } }
    });
    await prisma.appointment.deleteMany({
      where: { userId: { in: testUserIds } }
    });
    await prisma.user.deleteMany({ where: { id: { in: testUserIds } } });
  }
  // The suite runs against a dedicated test database and resets counters in
  // beforeAll, so clearing remaining limiter rows returns the DB to its start.
  await prisma.rateLimit.deleteMany({});
  await prisma.$disconnect();
});

describe("Health", () => {
  it("reports healthy when PostgreSQL responds", async () => {
    const res = await new HttpClient().request("/api/health");
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ status: "ok" });
  });
});

describe("Authentication", () => {
  it("registers a USER, blocks role escalation, duplicates and invalid input", async () => {
    const email = `e2e-register-${RUN_ID}@example.test`;
    const created = await new HttpClient().request("/api/users", {
      method: "POST",
      json: {
        name: "E2E Registered",
        email,
        password: "secret123",
        role: "AGENT"
      }
    });
    expect(created.status).toBe(201);
    const body = (await created.json()) as Record<string, unknown>;
    expect(body.role).toBe("USER");
    expect(body.password).toBeUndefined();

    const row = await prisma.user.findUnique({
      where: { email: email.toLowerCase() }
    });
    expect(row?.role).toBe("USER");

    const duplicate = await new HttpClient().request("/api/users", {
      method: "POST",
      json: { name: "Duplicate", email, password: "secret123" }
    });
    expect(duplicate.status).toBe(409);

    const invalid = await new HttpClient().request("/api/users", {
      method: "POST",
      json: { name: "A", email: "not-an-email", password: "123", role: "ADMIN" }
    });
    expect(invalid.status).toBe(400);
  });

  it("logs in, returns a safe session, and rejects bad credentials", async () => {
    const client = new HttpClient();
    const success = await client.login("user@zkrestate.com", SEED_PASSWORD);
    expect(success.ok).toBe(true);
    expect(client.hasSessionCookie()).toBe(true);

    const { res, data } = await client.session();
    expect(res.status).toBe(200);
    expect(data?.user?.email).toBe("user@zkrestate.com");
    expect(data?.user?.role).toBe("USER");
    expect(data?.user?.password).toBeUndefined();

    const bad = new HttpClient();
    const failed = await bad.login("user@zkrestate.com", "wrong-password");
    expect(failed.ok).toBe(false);
    expect(bad.hasSessionCookie()).toBe(false);
    const badSession = await bad.session();
    expect(badSession.data?.user ?? null).toBeNull();

    const loginPage = await new HttpClient().request("/login");
    expect(loginPage.status).toBe(200);
    const registerPage = await new HttpClient().request("/register");
    expect(registerPage.status).toBe(200);
  });

  it("rejects credentials and sign-out POSTs without a valid CSRF token", async () => {
    const client = new HttpClient();
    const noCsrfLogin = await client.request("/api/auth/callback/credentials", {
      method: "POST",
      headers: { "X-Auth-Return-Redirect": "1" },
      form: {
        email: "user@zkrestate.com",
        password: SEED_PASSWORD,
        callbackUrl: `${BASE_URL}/dashboard`
      }
    });
    expect(noCsrfLogin.status).not.toBe(429);
    expect(client.hasSessionCookie()).toBe(false);
    const session = await client.session();
    expect(session.data?.user ?? null).toBeNull();

    const loggedIn = await loginAs("user@zkrestate.com", SEED_PASSWORD);
    const noCsrfLogout = await loggedIn.request("/api/auth/signout", {
      method: "POST",
      headers: { "X-Auth-Return-Redirect": "1" },
      form: { callbackUrl: `${BASE_URL}/login` }
    });
    expect(noCsrfLogout.status).not.toBe(500);
    const stillLoggedIn = await loggedIn.session();
    expect(stillLoggedIn.data?.user?.email).toBe("user@zkrestate.com");
  });

  it("logs out and clears the session", async () => {
    const client = await loginAs("user@zkrestate.com", SEED_PASSWORD);
    expect(client.hasSessionCookie()).toBe(true);
    const { res: logoutRes, data } = await client.logout();
    expect(logoutRes.status).toBe(200);
    expect(typeof data.url).toBe("string");
    expect(client.hasSessionCookie()).toBe(false);

    const session = await client.session();
    expect(session.data?.user ?? null).toBeNull();
    const dashboard = await client.request("/dashboard");
    expect(dashboard.status).toBe(307);
    expect(dashboard.headers.get("location")).toContain("/login");
  });

  it("protects pages and APIs and rejects tampered sessions", async () => {
    const anon = new HttpClient();
    for (const path of [
      "/dashboard",
      "/dashboard/profile",
      "/dashboard/properties",
      "/admin"
    ]) {
      const res = await anon.request(path);
      expect(res.status).toBe(307);
      expect(res.headers.get("location")).toContain("/login");
    }
    for (const path of [
      "/api/favorites",
      "/api/messages",
      "/api/appointments",
      "/api/users",
      "/api/admin/settings"
    ]) {
      const res = await anon.request(path);
      expect(res.status).toBe(401);
    }

    const tampered = new HttpClient();
    tampered.cookies.set("authjs.session-token", "invalid.tampered.token");
    const session = await tampered.session();
    expect(session.data?.user ?? null).toBeNull();
    const users = await tampered.request("/api/users");
    expect(users.status).toBe(401);
  });
});

describe("Authorization", () => {
  it("enforces admin-only user APIs, admin pages, and safe user fields", async () => {
    expect((await userClient.request("/api/users")).status).toBe(401);
    expect((await otherUserClient.request("/api/users")).status).toBe(401);

    const adminRes = await adminClient.request("/api/users");
    expect(adminRes.status).toBe(200);
    const users = (await adminRes.json()) as Array<Record<string, unknown>>;
    expect(Array.isArray(users)).toBe(true);
    const usersText = JSON.stringify(users);
    expect(usersText).not.toContain('"password"');
    expect(usersText).not.toMatch(/\$2[aby]\$/);

    const invalidRole = await adminClient.request("/api/users?role=SUPERADMIN");
    expect(invalidRole.status).toBe(400);

    const userAdminPage = await userClient.request("/admin");
    expect(userAdminPage.status).toBe(307);
    expect(userAdminPage.headers.get("location")).toContain("/dashboard");
    expect((await adminClient.request("/admin")).status).toBe(200);
    expect((await adminClient.request("/admin/users")).status).toBe(200);
  });

  it("enforces property creation roles and ownership", async () => {
    const asUser = await userClient.request("/api/properties", {
      method: "POST",
      json: propertyPayload()
    });
    expect(asUser.status).toBe(401);

    const asAgent = await agentClient.request("/api/properties", {
      method: "POST",
      json: propertyPayload({ title: `E2E Agent Created ${RUN_ID}` })
    });
    expect(asAgent.status).toBe(201);
    const agentCreated = (await asAgent.json()) as { id: string; agentId: string };
    expect(agentCreated.agentId).toBe(agentId);

    const asAdmin = await adminClient.request("/api/properties", {
      method: "POST",
      json: propertyPayload({ title: `E2E Admin Created ${RUN_ID}` })
    });
    expect(asAdmin.status).toBe(201);
    const adminCreated = (await asAdmin.json()) as { id: string };
    expect((await adminClient.request(`/api/properties/${adminCreated.id}`, { method: "DELETE" })).status).toBe(200);

    const badHost = await agentClient.request("/api/properties", {
      method: "POST",
      json: propertyPayload({ images: "https://evil.example/a.jpg" })
    });
    expect(badHost.status).toBe(400);
    const badPrice = await agentClient.request("/api/properties", {
      method: "POST",
      json: propertyPayload({ price: "1200000" })
    });
    expect(badPrice.status).toBe(400);
    const shortTitle = await agentClient.request("/api/properties", {
      method: "POST",
      json: propertyPayload({ title: "Hi" })
    });
    expect(shortTitle.status).toBe(400);

    const ownUpdate = await agentClient.request(`/api/properties/${ownedPropertyId}`, {
      method: "PATCH",
      json: propertyPayload({ title: `E2E Owned Updated ${RUN_ID}` })
    });
    expect(ownUpdate.status).toBe(200);

    const crossAgent = await agentClient.request(`/api/properties/${agent2PropertyId}`, {
      method: "PATCH",
      json: propertyPayload({ title: "Not allowed" })
    });
    expect(crossAgent.status).toBe(403);

    const userUpdate = await userClient.request(`/api/properties/${ownedPropertyId}`, {
      method: "PATCH",
      json: propertyPayload({ title: "Not allowed" })
    });
    expect(userUpdate.status).toBe(403);

    const adminOverride = await adminClient.request(`/api/properties/${agent2PropertyId}`, {
      method: "PATCH",
      json: propertyPayload({ title: `E2E Agent2 Admin Updated ${RUN_ID}` })
    });
    expect(adminOverride.status).toBe(200);

    const crossDelete = await agentClient.request(`/api/properties/${agent2PropertyId}`, {
      method: "DELETE"
    });
    expect(crossDelete.status).toBe(403);

    const missing = await agentClient.request("/api/properties/no-such-id", {
      method: "PATCH",
      json: propertyPayload()
    });
    expect(missing.status).toBe(404);
    expect(
      (
        await agentClient.request("/api/properties/no-such-id", {
          method: "DELETE"
        })
      ).status
    ).toBe(404);
  });
});

describe("Core functionality", () => {
  it("creates, reads, updates and deletes a property with dynamic page reloads", async () => {
    const title = `E2E CRUD ${RUN_ID}`;
    const created = await agentClient.request("/api/properties", {
      method: "POST",
      json: propertyPayload({ title })
    });
    expect(created.status).toBe(201);
    const property = (await created.json()) as { id: string; title: string };
    expect(property.title).toBe(title);

    const list = await agentClient.request(
      `/api/properties?agentId=${encodeURIComponent(agentId)}`
    );
    expect(list.status).toBe(200);
    const listText = await list.text();
    expect(listText).toContain(property.id);

    const detailPage = await new HttpClient().request(
      `/properties/${property.id}`
    );
    expect(detailPage.status).toBe(200);
    expect(await detailPage.text()).toContain(title);

    const updatedTitle = `E2E CRUD Updated ${RUN_ID}`;
    const update = await agentClient.request(`/api/properties/${property.id}`, {
      method: "PATCH",
      json: propertyPayload({ title: updatedTitle, city: "Marrakech" })
    });
    expect(update.status).toBe(200);
    const refreshed = await new HttpClient().request(
      `/properties/${property.id}`
    );
    expect(await refreshed.text()).toContain(updatedTitle);

    const propertiesPage = await new HttpClient().request("/properties");
    expect(propertiesPage.status).toBe(200);
    const propertiesHtml = await propertiesPage.text();
    expect(propertiesHtml).toContain(updatedTitle);

    const remove = await agentClient.request(`/api/properties/${property.id}`, {
      method: "DELETE"
    });
    expect(remove.status).toBe(200);
    const gone = await new HttpClient().request(`/properties/${property.id}`);
    expect(gone.status).toBe(404);
  });

  it("runs Prisma queries and rolls back a failing transaction", async () => {
    const seed = await prisma.property.findUnique({
      where: { id: "seed-property-1" }
    });
    expect(seed?.title).toBeTruthy();

    const before = await prisma.property.count({ where: { agentId } });
    await expect(
      prisma.$transaction(async (tx) => {
        await tx.property.create({
          data: {
            title: `E2E Rollback ${RUN_ID}`,
            description: "This row must be rolled back by the transaction test.",
            price: 500000,
            city: "Rabat",
            type: "Studio",
            bedrooms: 1,
            bathrooms: 1,
            area: 45,
            images: ["/properties/property4.jpg"],
            status: "FOR_RENT",
            agentId
          }
        });
        throw new Error("intentional rollback");
      })
    ).rejects.toThrow("intentional rollback");
    const after = await prisma.property.count({ where: { agentId } });
    expect(after).toBe(before);
  });

  it("never leaks password hashes in property, page or favorite responses", async () => {
    const properties = await new HttpClient().request("/api/properties");
    expect(properties.status).toBe(200);
    const propertiesText = await properties.text();
    expect(propertiesText).not.toContain('"password"');
    expect(propertiesText).not.toMatch(/\$2[aby]\$/);

    const page = await new HttpClient().request(
      `/properties/${ownedPropertyId}`
    );
    expect(page.status).toBe(200);
    const pageHtml = await page.text();
    expect(pageHtml).not.toMatch(/\$2[aby]\$/);
    expect(pageHtml).not.toContain('"password":');
  });

  it("loads and updates the profile and blocks access to other profiles", async () => {
    const getOwn = await otherUserClient.request(`/api/users/${otherUserId}`);
    expect(getOwn.status).toBe(200);
    const profile = (await getOwn.json()) as Record<string, unknown>;
    expect(profile.id).toBe(otherUserId);
    expect(profile.password).toBeUndefined();

    const patchOwn = await otherUserClient.request(
      `/api/users/${otherUserId}`,
      {
        method: "PATCH",
        json: { name: "E2E Profile Updated", phone: "+212600000001" }
      }
    );
    expect(patchOwn.status).toBe(200);
    const updated = (await patchOwn.json()) as Record<string, unknown>;
    expect(updated.phone).toBe("+212600000001");
    expect(updated.password).toBeUndefined();

    const patchOther = await otherUserClient.request(`/api/users/${agentId}`, {
      method: "PATCH",
      json: { name: "Not allowed" }
    });
    expect(patchOther.status).toBe(401);
    const getOther = await otherUserClient.request(`/api/users/${agentId}`);
    expect(getOther.status).toBe(401);
    const adminGet = await adminClient.request(`/api/users/${otherUserId}`);
    expect(adminGet.status).toBe(200);

    const profilePage = await otherUserClient.request("/dashboard/profile");
    expect(profilePage.status).toBe(200);
  });

  it("toggles favorites and returns safe property data", async () => {
    const favorite = await userClient.request("/api/favorites", {
      method: "POST",
      json: { propertyId: ownedPropertyId }
    });
    expect(favorite.status).toBe(200);
    expect(await favorite.json()).toEqual({ favorited: true });

    const list = await userClient.request("/api/favorites");
    expect(list.status).toBe(200);
    const listText = await list.text();
    expect(listText).toContain(ownedPropertyId);
    expect(listText).not.toContain('"password"');
    expect(listText).not.toMatch(/\$2[aby]\$/);

    const unfavorite = await userClient.request("/api/favorites", {
      method: "POST",
      json: { propertyId: ownedPropertyId }
    });
    expect(unfavorite.status).toBe(200);
    expect(await unfavorite.json()).toEqual({ favorited: false });

    const missing = await userClient.request("/api/favorites", {
      method: "POST",
      json: { propertyId: "no-such-property" }
    });
    expect(missing.status).toBe(404);
    expect((await userClient.request("/dashboard/favorites")).status).toBe(200);
  });

  it("sends and reads messages with validation, isolation and admin scope", async () => {
    const content = `E2E message ${RUN_ID}`;
    const send = await userClient.request("/api/messages", {
      method: "POST",
      json: { content, receiverId: agentId }
    });
    expect(send.status).toBe(201);
    const sent = (await send.json()) as {
      id: string;
      content: string;
      senderId: string;
      receiverId: string;
    };
    expect(sent.content).toBe(content);
    expect(sent.senderId).toBe(userId);
    expect(sent.receiverId).toBe(agentId);
    expect(JSON.stringify(sent)).not.toContain("password");
    expect(JSON.stringify(sent)).not.toMatch(/\$2[aby]\$/);

    const list = await userClient.request("/api/messages");
    expect(list.status).toBe(200);
    const listText = await list.text();
    const messages = JSON.parse(listText) as Array<{ id: string }>;
    expect(messages.some((message) => message.id === sent.id)).toBe(true);
    expect(listText).not.toMatch(/\$2[aby]\$/);

    const otherList = await otherUserClient.request("/api/messages");
    expect(otherList.status).toBe(200);
    const otherMessages = (await otherList.json()) as Array<{ id: string }>;
    expect(otherMessages.some((message) => message.id === sent.id)).toBe(false);

    const badRecipient = await userClient.request("/api/messages", {
      method: "POST",
      json: { content: "Hello", receiverId: "missing-user" }
    });
    expect(badRecipient.status).toBe(404);
    const empty = await userClient.request("/api/messages", {
      method: "POST",
      json: { content: "", receiverId: agentId }
    });
    expect(empty.status).toBe(400);
    const tooLong = await userClient.request("/api/messages", {
      method: "POST",
      json: { content: "x".repeat(2001), receiverId: agentId }
    });
    expect(tooLong.status).toBe(400);

    const adminList = await adminClient.request("/api/messages?scope=all");
    expect(adminList.status).toBe(200);
    const adminMessages = (await adminList.json()) as Array<{ id: string }>;
    expect(adminMessages.some((message) => message.id === sent.id)).toBe(true);

    const userScope = await otherUserClient.request("/api/messages?scope=all");
    expect(userScope.status).toBe(200);
    const scopedMessages = (await userScope.json()) as Array<{ id: string }>;
    expect(scopedMessages.some((message) => message.id === sent.id)).toBe(false);

    expect((await userClient.request("/dashboard/messages")).status).toBe(200);
    expect((await adminClient.request("/admin/messages")).status).toBe(200);
  });
});

describe("Appointments", () => {
  let appointmentA = "";
  let appointmentB = "";
  let appointmentC = "";

  it("creates appointments and validates input", async () => {
    const date = "2027-03-15T10:00:00.000Z";

    const createA = await userClient.request("/api/appointments", {
      method: "POST",
      json: { date, notes: "Appointment A", propertyId: ownedPropertyId }
    });
    expect(createA.status).toBe(201);
    appointmentA = ((await createA.json()) as { id: string; status: string }).id;
    expect(((await prisma.appointment.findUnique({ where: { id: appointmentA } }))?.status)).toBe("PENDING");

    const createB = await otherUserClient.request("/api/appointments", {
      method: "POST",
      json: { date, notes: "Appointment B", propertyId: ownedPropertyId }
    });
    expect(createB.status).toBe(201);
    appointmentB = ((await createB.json()) as { id: string }).id;

    const createC = await userClient.request("/api/appointments", {
      method: "POST",
      json: { date, notes: "Appointment C", propertyId: agent2PropertyId }
    });
    expect(createC.status).toBe(201);
    appointmentC = ((await createC.json()) as { id: string }).id;

    const badDate = await userClient.request("/api/appointments", {
      method: "POST",
      json: { date: "not-a-date", propertyId: ownedPropertyId }
    });
    expect(badDate.status).toBe(400);
    const badProperty = await userClient.request("/api/appointments", {
      method: "POST",
      json: { date, propertyId: "missing-property" }
    });
    expect(badProperty.status).toBe(404);
    const anon = await new HttpClient().request("/api/appointments", {
      method: "POST",
      json: { date, propertyId: ownedPropertyId }
    });
    expect(anon.status).toBe(401);
  });

  it("scopes appointment visibility by role and ownership", async () => {
    const userList = await userClient.request("/api/appointments");
    expect(userList.status).toBe(200);
    const userAppointments = (await userList.json()) as Array<{
      id: string;
      userId: string;
    }>;
    expect(userAppointments.every((item) => item.userId === userId)).toBe(true);
    expect(userAppointments.some((item) => item.id === appointmentA)).toBe(true);
    expect(userAppointments.some((item) => item.id === appointmentC)).toBe(true);

    const otherList = await otherUserClient.request("/api/appointments");
    const otherAppointments = (await otherList.json()) as Array<{
      id: string;
      userId: string;
    }>;
    expect(otherAppointments.every((item) => item.userId === otherUserId)).toBe(true);
    expect(otherAppointments.some((item) => item.id === appointmentB)).toBe(true);

    const agentList = await agentClient.request("/api/appointments");
    const agentAppointments = (await agentList.json()) as Array<{ id: string }>;
    expect(agentAppointments.some((item) => item.id === appointmentA)).toBe(true);
    expect(agentAppointments.some((item) => item.id === appointmentB)).toBe(true);
    expect(agentAppointments.some((item) => item.id === appointmentC)).toBe(false);

    const agent2List = await agent2Client.request("/api/appointments");
    const agent2Appointments = (await agent2List.json()) as Array<{ id: string }>;
    expect(agent2Appointments.some((item) => item.id === appointmentC)).toBe(true);
    expect(agent2Appointments.some((item) => item.id === appointmentA)).toBe(false);

    const adminList = await adminClient.request("/api/appointments");
    const adminAppointments = (await adminList.json()) as Array<{ id: string }>;
    expect(adminAppointments.some((item) => item.id === appointmentA)).toBe(true);
    expect(adminAppointments.some((item) => item.id === appointmentB)).toBe(true);
    expect(adminAppointments.some((item) => item.id === appointmentC)).toBe(true);
  });

  it("enforces appointment status authorization and validation", async () => {
    const userConfirm = await userClient.request("/api/appointments", {
      method: "PATCH",
      json: { id: appointmentA, status: "CONFIRMED" }
    });
    expect(userConfirm.status).toBe(403);

    const userCancel = await userClient.request("/api/appointments", {
      method: "PATCH",
      json: { id: appointmentA, status: "CANCELLED" }
    });
    expect(userCancel.status).toBe(200);

    const unrelatedCancel = await otherUserClient.request("/api/appointments", {
      method: "PATCH",
      json: { id: appointmentA, status: "CANCELLED" }
    });
    expect(unrelatedCancel.status).toBe(403);

    const agentConfirm = await agentClient.request("/api/appointments", {
      method: "PATCH",
      json: { id: appointmentB, status: "CONFIRMED" }
    });
    expect(agentConfirm.status).toBe(200);
    const agentPending = await agentClient.request("/api/appointments", {
      method: "PATCH",
      json: { id: appointmentB, status: "PENDING" }
    });
    expect(agentPending.status).toBe(403);

    const wrongAgent = await agentClient.request("/api/appointments", {
      method: "PATCH",
      json: { id: appointmentC, status: "CONFIRMED" }
    });
    expect(wrongAgent.status).toBe(403);
    const owningAgent2 = await agent2Client.request("/api/appointments", {
      method: "PATCH",
      json: { id: appointmentC, status: "CONFIRMED" }
    });
    expect(owningAgent2.status).toBe(200);

    const adminReset = await adminClient.request("/api/appointments", {
      method: "PATCH",
      json: { id: appointmentA, status: "PENDING" }
    });
    expect(adminReset.status).toBe(200);

    const invalidStatus = await adminClient.request("/api/appointments", {
      method: "PATCH",
      json: { id: appointmentA, status: "DELETED" }
    });
    expect(invalidStatus.status).toBe(400);
    const missing = await adminClient.request("/api/appointments", {
      method: "PATCH",
      json: { id: "missing-appointment", status: "CONFIRMED" }
    });
    expect(missing.status).toBe(404);

    expect((await userClient.request("/dashboard/appointments")).status).toBe(200);
    expect((await adminClient.request("/admin/appointments")).status).toBe(200);
  });
});

describe("Rate limiting against PostgreSQL", () => {
  it("blocks login after ten attempts per IP and account", async () => {
    const ip = nextIp();
    const client = new HttpClient(ip);
    const email = `rl-account-${RUN_ID}@example.test`;

    for (let attempt = 0; attempt < 10; attempt += 1) {
      const res = await attemptCredentials(client, email);
      expect(res.status).not.toBe(429);
    }
    const blocked = await attemptCredentials(client, email);
    expect(blocked.status).toBe(429);
    expect(blocked.headers.get("retry-after")).toBeTruthy();
    const body = (await blocked.json()) as { url?: string; error?: string };
    expect(body.url ?? "").toContain("error=rate_limited");
    expect(body.error).toBe("rate_limited");

    const row = await prisma.rateLimit.findUnique({
      where: { key: `login:account:${ip}:${email}` }
    });
    expect(row?.count).toBe(11);

    const independentIp = new HttpClient(nextIp());
    const independent = await attemptCredentials(independentIp, email);
    expect(independent.status).not.toBe(429);

    const differentEmail = await attemptCredentials(
      client,
      `rl-different-${RUN_ID}@example.test`
    );
    expect(differentEmail.status).not.toBe(429);
  });

  it("blocks login after thirty attempts per IP", async () => {
    const ip = nextIp();
    const client = new HttpClient(ip);
    for (let attempt = 0; attempt < 30; attempt += 1) {
      const res = await attemptCredentials(
        client,
        `rl-ip-${attempt}-${RUN_ID}@example.test`
      );
      expect(res.status).not.toBe(429);
    }
    const blocked = await attemptCredentials(
      client,
      `rl-ip-final-${RUN_ID}@example.test`
    );
    expect(blocked.status).toBe(429);
    expect(blocked.headers.get("retry-after")).toBeTruthy();

    const row = await prisma.rateLimit.findUnique({
      where: { key: `login:ip:${ip}` }
    });
    expect(row?.count).toBe(31);

    const independent = await loginAs("user@zkrestate.com", SEED_PASSWORD);
    const session = await independent.session();
    expect(session.data?.user?.email).toBe("user@zkrestate.com");
  });

  it("blocks registration after five accounts per IP", async () => {
    const ip = nextIp();
    const client = new HttpClient(ip);
    for (let index = 0; index < 5; index += 1) {
      const res = await client.request("/api/users", {
        method: "POST",
        json: {
          name: `RL Register ${index}`,
          email: `rl-register-${RUN_ID}-${index}@example.test`,
          password: "secret123"
        }
      });
      expect(res.status).toBe(201);
    }
    const blocked = await client.request("/api/users", {
      method: "POST",
      json: {
        name: "RL Register Blocked",
        email: `rl-register-blocked-${RUN_ID}@example.test`,
        password: "secret123"
      }
    });
    expect(blocked.status).toBe(429);
    expect(blocked.headers.get("retry-after")).toBeTruthy();
    const body = (await blocked.json()) as { error?: string };
    expect(body.error).toContain("Too many registration attempts");

    const otherIp = await new HttpClient().request("/api/users", {
      method: "POST",
      json: {
        name: "RL Register Other IP",
        email: `rl-register-other-${RUN_ID}@example.test`,
        password: "secret123"
      }
    });
    expect(otherIp.status).toBe(201);
  });

  it("resets a counter after the window expires", async () => {
    const ip = nextIp();
    const client = new HttpClient(ip);
    for (let index = 0; index < 5; index += 1) {
      const res = await client.request("/api/users", {
        method: "POST",
        json: {
          name: `RL Reset ${index}`,
          email: `rl-reset-${RUN_ID}-${index}@example.test`,
          password: "secret123"
        }
      });
      expect(res.status).toBe(201);
    }
    const blocked = await client.request("/api/users", {
      method: "POST",
      json: {
        name: "RL Reset Blocked",
        email: `rl-reset-blocked-${RUN_ID}@example.test`,
        password: "secret123"
      }
    });
    expect(blocked.status).toBe(429);

    const key = `register:ip:${ip}`;
    const blockedRow = await prisma.rateLimit.findUnique({ where: { key } });
    expect(blockedRow?.count).toBe(6);

    await prisma.rateLimit.update({
      where: { key },
      data: { resetAt: new Date(Date.now() - 1000) }
    });

    const allowedAgain = await client.request("/api/users", {
      method: "POST",
      json: {
        name: "RL Reset Allowed",
        email: `rl-reset-allowed-${RUN_ID}@example.test`,
        password: "secret123"
      }
    });
    expect(allowedAgain.status).toBe(201);
    const resetRow = await prisma.rateLimit.findUnique({ where: { key } });
    expect(resetRow?.count).toBe(1);
    expect((resetRow?.resetAt.getTime() ?? 0) > Date.now()).toBe(true);
  });

  it("blocks messages after thirty sends per user", async () => {
    const sender = await createTestUser("e2e-rl-msg", Role.USER);
    const senderClient = await loginAs(sender.email, SEED_PASSWORD);
    for (let index = 0; index < 30; index += 1) {
      const res = await senderClient.request("/api/messages", {
        method: "POST",
        json: { content: `Rate limit message ${index}`, receiverId: agentId }
      });
      expect(res.status).toBe(201);
    }
    const blocked = await senderClient.request("/api/messages", {
      method: "POST",
      json: { content: "Blocked message", receiverId: agentId }
    });
    expect(blocked.status).toBe(429);
    expect(blocked.headers.get("retry-after")).toBeTruthy();
    const body = (await blocked.json()) as { error?: string };
    expect(body.error).toContain("Too many messages");

    const row = await prisma.rateLimit.findUnique({
      where: { key: `message:user:${sender.id}` }
    });
    expect(row?.count).toBe(31);

    const independent = await otherUserClient.request("/api/messages", {
      method: "POST",
      json: { content: "Independent user message", receiverId: agentId }
    });
    expect(independent.status).toBe(201);
  });

  it("blocks appointments after ten requests per user", async () => {
    const requester = await createTestUser("e2e-rl-appt", Role.USER);
    const requesterClient = await loginAs(requester.email, SEED_PASSWORD);
    const date = "2027-04-01T12:00:00.000Z";
    for (let index = 0; index < 10; index += 1) {
      const res = await requesterClient.request("/api/appointments", {
        method: "POST",
        json: {
          date,
          notes: `Rate limit appointment ${index}`,
          propertyId: ownedPropertyId
        }
      });
      expect(res.status).toBe(201);
    }
    const blocked = await requesterClient.request("/api/appointments", {
      method: "POST",
      json: { date, notes: "Blocked appointment", propertyId: ownedPropertyId }
    });
    expect(blocked.status).toBe(429);
    expect(blocked.headers.get("retry-after")).toBeTruthy();
    const body = (await blocked.json()) as { error?: string };
    expect(body.error).toContain("Too many appointment requests");

    const row = await prisma.rateLimit.findUnique({
      where: { key: `appointment:user:${requester.id}` }
    });
    expect(row?.count).toBe(11);

    const independent = await otherUserClient.request("/api/appointments", {
      method: "POST",
      json: { date, notes: "Independent appointment", propertyId: ownedPropertyId }
    });
    expect(independent.status).toBe(201);
  });

  it("counts concurrent login attempts atomically", async () => {
    const ip = nextIp();
    const client = new HttpClient(ip);
    const csrfToken = await client.csrfToken();
    const cookie = client.cookieHeader();
    const total = 35;

    const responses = await Promise.all(
      Array.from({ length: total }, (_, index) =>
        fetch(`${BASE_URL}/api/auth/callback/credentials`, {
          method: "POST",
          redirect: "manual",
          headers: {
            "content-type": "application/x-www-form-urlencoded",
            "x-forwarded-for": ip,
            "X-Auth-Return-Redirect": "1",
            cookie
          },
          body: new URLSearchParams({
            email: `rl-concurrent-${index}-${RUN_ID}@example.test`,
            password: "wrong-password",
            csrfToken,
            callbackUrl: `${BASE_URL}/dashboard`
          }).toString()
        })
      )
    );

    const statuses = responses.map((response) => response.status);
    expect(statuses.filter((status) => status === 429).length).toBe(5);
    expect(statuses.filter((status) => status !== 429).length).toBe(30);

    const row = await prisma.rateLimit.findUnique({
      where: { key: `login:ip:${ip}` }
    });
    expect(Number(row?.count)).toBe(35);
  });
});

describe("Dashboard pages", () => {
  it("renders dashboard and admin pages for authenticated roles", async () => {
    for (const path of [
      "/dashboard",
      "/dashboard/profile",
      "/dashboard/favorites",
      "/dashboard/messages",
      "/dashboard/appointments"
    ]) {
      expect((await userClient.request(path)).status).toBe(200);
    }
    expect((await agentClient.request("/dashboard/properties")).status).toBe(200);
    for (const path of [
      "/admin",
      "/admin/properties",
      "/admin/users",
      "/admin/agents",
      "/admin/messages",
      "/admin/appointments",
      "/admin/analytics",
      "/admin/settings",
      "/admin/help"
    ]) {
      expect((await adminClient.request(path)).status).toBe(200);
    }
  });
});
