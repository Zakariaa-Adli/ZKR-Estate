import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { propertySchema } from "@/lib/validations";
import { canManageProperty } from "@/lib/authorization";
import { parseImageList } from "@/lib/images";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const session = await auth();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const property = await prisma.property.findUnique({ where: { id } });
    if (!property) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    const actor = {
      id: (session.user as any).id as string,
      role: (session.user as any).role as string
    };
    if (!canManageProperty(actor, property)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await request.json();
    const parsed = propertySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0].message },
        { status: 400 }
      );
    }

    const { images: imagesInput, ...data } = parsed.data;
    const updated = await prisma.property.update({
      where: { id },
      data: { ...data, images: parseImageList(imagesInput) }
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error("Failed to update property:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const session = await auth();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const property = await prisma.property.findUnique({ where: { id } });
    if (!property) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    const actor = {
      id: (session.user as any).id as string,
      role: (session.user as any).role as string
    };
    if (!canManageProperty(actor, property)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    await prisma.property.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Failed to delete property:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
