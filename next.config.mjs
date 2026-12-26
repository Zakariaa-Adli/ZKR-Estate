/** @type {import('next').NextConfig} */

// Report-only Content Security Policy. It records violations in the browser
// console so the policy can be tightened before it is enforced. 'unsafe-inline'
// is still needed by Next.js inline hydration scripts and the inline theme
// script. Keeping it report-only is deliberate: enforcing this policy as-is
// triggers a `script-src blocked eval` violation on /login and /register from
// the client form stack, so safe enforcement needs nonce/hash work and removal
// of eval-based validation first. Auth.js flows are same-origin.
const isDev = process.env.NODE_ENV !== "production";
const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://images.unsplash.com",
  "font-src 'self' data:",
  `connect-src 'self'${isDev ? " ws:" : ""}`,
  "frame-src 'self'",
  "frame-ancestors 'none'",
  "form-action 'self'",
  "base-uri 'self'",
  "object-src 'none'"
].join("; ");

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
          },
          {
            key: "Content-Security-Policy-Report-Only",
            value: contentSecurityPolicy
          }
        ]
      }
    ];
  }
};

export default nextConfig;
