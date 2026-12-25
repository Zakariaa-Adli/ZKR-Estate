import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { siteSettingsSchema } from "@/lib/validations";
import { CONTACT_EMAIL } from "@/lib/i18n";

const SETTINGS_ID = "singleton";

export async function GET() {
  try {
    const session = await auth();
    if (!session || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const settings = await prisma.siteSettings.findUnique({
      where: { id: SETTINGS_ID }
    });

    return NextResponse.json(
      settings ?? {
        id: SETTINGS_ID,
        siteName: "ZKR Estate",
        supportEmail: CONTACT_EMAIL,
        maintenanceMode: false
      }
    );
  } catch (error) {
    console.error("Failed to load settings:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const session = await auth();
    if (!session || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const parsed = siteSettingsSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid request data" },
        { status: 400 }
      );
    }

    const settings = await prisma.siteSettings.upsert({
      where: { id: SETTINGS_ID },
      update: parsed.data,
      create: { id: SETTINGS_ID, ...parsed.data }
    });

    return NextResponse.json(settings);
  } catch (error) {
    console.error("Failed to update settings:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
