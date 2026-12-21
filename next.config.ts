import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()" },
          // Keep the baseline compatible with Next's inline scripts and the CAPTCHA worker.
          { key: "Content-Security-Policy", value: "base-uri 'self'; object-src 'none'; frame-ancestors 'none'; form-action 'self'" },
        ],
      },
      ...["/admin/:path*", "/account/:path*", "/auth/:path*", "/api/:path*", "/login"].map(source => ({
        source,
        headers: [
          { key: "Cache-Control", value: "private, no-store, max-age=0, must-revalidate" },
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
        ],
      })),
    ];
  },
  async redirects() {
    return [
      { source: "/demo", destination: "/", permanent: false },
      { source: "/departments/pnevmonologiko", destination: "/departments/pneumonologiko", permanent: true },
      { source: "/portal/:path*", destination: "https://ekelynnk.opsyed.army.gr/", permanent: false },
      { source: "/register", destination: "https://ekelynnk.opsyed.army.gr/register", permanent: false },
    ];
  },
  allowedDevOrigins: ["127.0.0.1"],
  transpilePackages: ["@shadergradient/react"],
  experimental: { serverActions: { bodySizeLimit: "6mb" } },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
    ],
  },
};

export default nextConfig;
