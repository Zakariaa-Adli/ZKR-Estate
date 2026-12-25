import { NextResponse } from "next/server";
import type { Prisma } from "@prisma/client";
import prisma from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { messageSchema } from "@/lib/validations";
import {
  buildRateLimitKey,
  checkRateLimit,
  RATE_LIMITS
} from "@/lib/rate-limit";

export async function GET(request: Request) {
  try {
    const session = await auth();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const userId = session.user.id;
    const userRole = session.user.role;
    const { searchParams } = new URL(request.url);
    const scope = searchParams.get("scope");

    const where: Prisma.MessageWhereInput =
      scope === "all" && userRole === "ADMIN"
        ? {}
        : { OR: [{ senderId: userId }, { receiverId: userId }] };

    const messages = await prisma.message.findMany({
      where,
      include: {
        sender: { select: { id: true, name: true, avatar: true } },
        receiver: { select: { id: true, name: true, avatar: true } }
      },
      orderBy: { createdAt: "desc" }
    });

    return NextResponse.json(messages);
  } catch (error) {
    console.error("Failed to load messages:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const userId = session.user.id;
    const limit = await checkRateLimit(
      buildRateLimitKey("message:user", userId),
      RATE_LIMITS.messageUser
    );
    if (!limit.allowed) {
      return NextResponse.json(
        { error: "Too many messages. Please wait before sending more." },
        {
          status: 429,
          headers: { "Retry-After": String(limit.retryAfterSeconds) }
        }
      );
    }

    const body = await request.json();
    const parsed = messageSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid request data" },
        { status: 400 }
      );
    }

    const receiver = await prisma.user.findUnique({
      where: { id: parsed.data.receiverId },
      select: { id: true }
    });
    if (!receiver) {
      return NextResponse.json({ error: "Recipient not found" }, { status: 404 });
    }

    const message = await prisma.message.create({
      data: {
        content: parsed.data.content,
        senderId: userId,
        receiverId: parsed.data.receiverId
      },
      include: {
        sender: { select: { id: true, name: true, avatar: true } },
        receiver: { select: { id: true, name: true, avatar: true } }
      }
    });

    return NextResponse.json(message, { status: 201 });
  } catch (error) {
    console.error("Failed to send message:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
