import { NextResponse } from "next/server";
import type { Prisma } from "@prisma/client";
import prisma from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { propertySchema } from "@/lib/validations";
import { canCreateProperty } from "@/lib/authorization";
import { parseImageList } from "@/lib/images";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const agentId = searchParams.get("agentId");
    const where: Prisma.PropertyWhereInput = {};
    if (agentId) where.agentId = agentId;

    const properties = await prisma.property.findMany({
      where,
      include: { agent: { select: { id: true, name: true, email: true } } },
      orderBy: { createdAt: "desc" }
    });
    return NextResponse.json(properties);
  } catch (error) {
    console.error("Failed to load properties:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const session = await auth();
    const actor = session
      ? {
          id: session.user.id,
          role: session.user.role
        }
      : null;
    if (!canCreateProperty(actor)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const parsed = propertySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid request data" },
        { status: 400 }
      );
    }

    const { images: imagesInput, ...data } = parsed.data;
    const property = await prisma.property.create({
      data: {
        ...data,
        images: parseImageList(imagesInput),
        agentId: actor!.id
      }
    });

    return NextResponse.json(property, { status: 201 });
  } catch (error) {
    console.error("Failed to create property:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
