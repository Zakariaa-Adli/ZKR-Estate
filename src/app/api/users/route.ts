import { NextResponse } from "next/server";
import type { Prisma } from "@prisma/client";
import prisma from "@/lib/prisma";
import { hashPassword } from "@/lib/password";
import type { Role } from "@/types";
import { registerSchema } from "@/lib/validations";
import { auth } from "@/lib/auth";
import {
  buildRateLimitKey,
  checkRateLimit,
  getClientIp,
  RATE_LIMITS
} from "@/lib/rate-limit";

// Public registration always creates a USER. Elevated roles are assigned by
// an administrator, never by the registrant.
export async function POST(request: Request) {
  try {
    const ip = getClientIp(request.headers);
    const limit = await checkRateLimit(
      buildRateLimitKey("register:ip", ip),
      RATE_LIMITS.registerIp
    );
    if (!limit.allowed) {
      return NextResponse.json(
        { error: "Too many registration attempts. Please try again later." },
        {
          status: 429,
          headers: { "Retry-After": String(limit.retryAfterSeconds) }
        }
      );
    }

    const body = await request.json();
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid request data" },
        { status: 400 }
      );
    }

    const { name, email, password } = parsed.data;
    const existing = await prisma.user.findUnique({
      where: { email: email.toLowerCase() }
    });
    if (existing) {
      return NextResponse.json(
        { error: "Email already registered" },
        { status: 409 }
      );
    }

    const hashed = await hashPassword(password);
    const user = await prisma.user.create({
      data: {
        name,
        email: email.toLowerCase(),
        password: hashed,
        role: "USER"
      }
    });

    return NextResponse.json(
      { id: user.id, name: user.name, email: user.email, role: user.role },
      { status: 201 }
    );
  } catch (error) {
    console.error("Failed to register user:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

export async function GET(request: Request) {
  try {
    const session = await auth();
    if (!session || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const { searchParams } = new URL(request.url);
    const role = searchParams.get("role");
    const roles: readonly Role[] = ["VISITOR", "USER", "AGENT", "ADMIN"];
    let where: Prisma.UserWhereInput = {};
    if (role) {
      const validRole = roles.find((item) => item === role);
      if (!validRole) {
        return NextResponse.json({ error: "Invalid role" }, { status: 400 });
      }
      where = { role: validRole };
    }

    const users = await prisma.user.findMany({
      where,
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        avatar: true,
        createdAt: true,
        _count: { select: { properties: true } }
      }
    });
    return NextResponse.json(users);
  } catch (error) {
    console.error("Failed to load users:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
