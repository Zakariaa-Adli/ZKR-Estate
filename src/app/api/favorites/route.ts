import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { favoriteSchema } from "@/lib/validations";
import { publicAgentSelect } from "@/lib/selects";
import {
  buildRateLimitKey,
  checkRateLimit,
  RATE_LIMITS
} from "@/lib/rate-limit";

export async function GET() {
  try {
    const session = await auth();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const userId = (session.user as any).id;

    const favorites = await prisma.favorite.findMany({
      where: { userId },
      include: {
        property: {
          include: { agent: { select: publicAgentSelect } }
        }
      },
      orderBy: { createdAt: "desc" }
    });

    return NextResponse.json(favorites.map((f) => f.property));
  } catch (error) {
    console.error("Failed to load favorites:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const userId = (session.user as any).id;
    const favoriteLimit = await checkRateLimit(
      buildRateLimitKey("favorite:user", userId as string),
      RATE_LIMITS.favoriteUser
    );
    if (!favoriteLimit.allowed) {
      return NextResponse.json(
        { error: "Too many favorite updates. Please try again later." },
        {
          status: 429,
          headers: { "Retry-After": String(favoriteLimit.retryAfterSeconds) }
        }
      );
    }
    const body = await request.json();
    const parsed = favoriteSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0].message },
        { status: 400 }
      );
    }
    const { propertyId } = parsed.data;

    const property = await prisma.property.findUnique({
      where: { id: propertyId },
      select: { id: true }
    });
    if (!property) {
      return NextResponse.json({ error: "Property not found" }, { status: 404 });
    }

    const existing = await prisma.favorite.findUnique({
      where: { userId_propertyId: { userId, propertyId } }
    });

    if (existing) {
      await prisma.favorite.delete({ where: { id: existing.id } });
      return NextResponse.json({ favorited: false });
    }

    await prisma.favorite.create({
      data: { userId, propertyId }
    });
    return NextResponse.json({ favorited: true });
  } catch (error) {
    console.error("Failed to update favorite:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
