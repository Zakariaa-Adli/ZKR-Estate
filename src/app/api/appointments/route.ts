import { NextResponse } from "next/server";
import type { Prisma } from "@prisma/client";
import prisma from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { appointmentSchema, appointmentUpdateSchema } from "@/lib/validations";
import { canUpdateAppointmentStatus } from "@/lib/authorization";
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
    const userId = session.user.id;
    const userRole = session.user.role;

    let where: Prisma.AppointmentWhereInput;
    if (userRole === "ADMIN") {
      where = {};
    } else if (userRole === "AGENT") {
      where = { property: { agentId: userId } };
    } else {
      where = { userId };
    }

    const appointments = await prisma.appointment.findMany({
      where,
      include: {
        user: { select: { id: true, name: true, email: true, avatar: true } },
        property: {
          select: {
            id: true,
            title: true,
            city: true,
            images: true,
            agent: { select: { id: true, name: true } }
          }
        }
      },
      orderBy: { date: "asc" }
    });

    return NextResponse.json(appointments);
  } catch (error) {
    console.error("Failed to load appointments:", error);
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
      buildRateLimitKey("appointment:user", userId),
      RATE_LIMITS.appointmentUser
    );
    if (!limit.allowed) {
      return NextResponse.json(
        { error: "Too many appointment requests. Please try again later." },
        {
          status: 429,
          headers: { "Retry-After": String(limit.retryAfterSeconds) }
        }
      );
    }

    const body = await request.json();
    const parsed = appointmentSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid request data" },
        { status: 400 }
      );
    }

    const property = await prisma.property.findUnique({
      where: { id: parsed.data.propertyId },
      select: { id: true }
    });
    if (!property) {
      return NextResponse.json({ error: "Property not found" }, { status: 404 });
    }

    const appointment = await prisma.appointment.create({
      data: {
        date: new Date(parsed.data.date),
        notes: parsed.data.notes,
        userId,
        propertyId: parsed.data.propertyId
      },
      include: {
        user: { select: { id: true, name: true, email: true } },
        property: { select: { id: true, title: true } }
      }
    });

    return NextResponse.json(appointment, { status: 201 });
  } catch (error) {
    console.error("Failed to create appointment:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const session = await auth();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const updateLimit = await checkRateLimit(
      buildRateLimitKey("appointment-update:user", session.user.id),
      RATE_LIMITS.appointmentUpdateUser
    );
    if (!updateLimit.allowed) {
      return NextResponse.json(
        { error: "Too many appointment updates. Please try again later." },
        {
          status: 429,
          headers: { "Retry-After": String(updateLimit.retryAfterSeconds) }
        }
      );
    }
    const body = await request.json();
    const parsed = appointmentUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid request data" },
        { status: 400 }
      );
    }
    const { id, status } = parsed.data;

    const appointment = await prisma.appointment.findUnique({
      where: { id },
      select: {
        id: true,
        userId: true,
        property: { select: { agentId: true } }
      }
    });
    if (!appointment) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    const actor = { id: session.user.id, role: session.user.role };
    if (!canUpdateAppointmentStatus(actor, appointment, status)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const updated = await prisma.appointment.update({
      where: { id },
      data: { status },
      include: {
        user: { select: { id: true, name: true, email: true, avatar: true } },
        property: {
          select: {
            id: true,
            title: true,
            city: true,
            images: true,
            agent: { select: { id: true, name: true } }
          }
        }
      }
    });
    return NextResponse.json(updated);
  } catch (error) {
    console.error("Failed to update appointment:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
