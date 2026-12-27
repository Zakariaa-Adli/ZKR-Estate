import type { MetadataRoute } from "next";

function baseUrl() {
  const configured = process.env.NEXT_PUBLIC_APP_URL || "https://zkr-estate.vercel.app";
  return configured.replace(/\/$/, "");
}

export default function robots(): MetadataRoute.Robots {
  const url = baseUrl();
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/dashboard/", "/admin/", "/api/"]
    },
    sitemap: `${url}/sitemap.xml`,
    host: url
  };
}
