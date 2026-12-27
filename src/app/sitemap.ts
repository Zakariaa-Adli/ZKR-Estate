import type { MetadataRoute } from "next";
import prisma from "@/lib/prisma";

// Property rows are read at request time; the static routes stay available if
// the database cannot be reached (for example during a CI build without DB).
export const dynamic = "force-dynamic";

function baseUrl() {
  const configured = process.env.NEXT_PUBLIC_APP_URL || "https://zkr-estate.vercel.app";
  return configured.replace(/\/$/, "");
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const url = baseUrl();
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${url}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${url}/properties`, changeFrequency: "daily", priority: 0.9 }
  ];

  try {
    const properties = await prisma.property.findMany({
      select: { id: true, updatedAt: true },
      orderBy: { updatedAt: "desc" }
    });
    return [
      ...staticRoutes,
      ...properties.map((property) => ({
        url: `${url}/properties/${property.id}`,
        lastModified: property.updatedAt,
        changeFrequency: "weekly" as const,
        priority: 0.8
      }))
    ];
  } catch (error) {
    console.error("Failed to build dynamic sitemap entries:", error);
    return staticRoutes;
  }
}
