import type { NextConfig } from "next";

// Static security headers. A nonce-based Content-Security-Policy is deliberately not set here:
// it forces dynamic rendering, which conflicts with cacheComponents. Decide when real pages exist.
const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin-allow-popups" },
  {
    key: "Content-Security-Policy",
    value: "frame-ancestors 'none'; base-uri 'self'; object-src 'none'; form-action 'self'",
  },
];

const isNonProdDeployment =
  (Boolean(process.env.VERCEL_ENV) && process.env.VERCEL_ENV !== "production") ||
  /^https?:\/\/(dev|staging)\./i.test(process.env.NEXT_PUBLIC_SITE_URL ?? "");

const responseHeaders = isNonProdDeployment
  ? [...securityHeaders, { key: "X-Robots-Tag", value: "noindex, nofollow" }]
  : securityHeaders;

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  headers() {
    return [{ source: "/:path*", headers: responseHeaders }];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
