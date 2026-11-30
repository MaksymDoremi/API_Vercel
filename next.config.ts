import type { NextConfig } from "next";

const sharedSecurityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Strict-Transport-Security", value: "max-age=63072000" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const appSecurityHeaders = [
  ...sharedSecurityHeaders,
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
];

const nextConfig: NextConfig = {
  async headers() {
    return [
      { source: "/((?!vroom-ondrej-embed\\.html).*)", headers: appSecurityHeaders },
      { source: "/vroom-ondrej-embed.html", headers: sharedSecurityHeaders },
    ];
  },
};

export default nextConfig;
