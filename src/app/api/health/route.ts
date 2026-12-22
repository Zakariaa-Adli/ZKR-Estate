import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// Readiness endpoint for deployments and end-to-end tests. Confirms that the
// application is serving and that PostgreSQL responds.
export async function GET() {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return NextResponse.json({ status: "ok" });
  } catch (error) {
    console.error(
      "Health check database query failed:",
      error instanceof Error ? error.message.slice(0, 300) : "unknown error"
    );
    return NextResponse.json({ status: "error" }, { status: 503 });
  }
}
