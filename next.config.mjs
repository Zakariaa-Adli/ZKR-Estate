/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    // Keep in sync with ALLOWED_IMAGE_HOSTS in src/lib/images.ts.
    remotePatterns: [{ protocol: "https", hostname: "images.unsplash.com" }]
  },
  experimental: {
    serverActions: {
      bodySizeLimit: "2mb"
    }
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()"
          },
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains"
          }
        ]
      }
    ];
  }
};

export default nextConfig;
