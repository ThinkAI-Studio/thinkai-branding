import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  productionBrowserSourceMaps: false,
  reactCompiler: true,
  experimental: {
    agentUpgrade: "security",
  },
  turbopack: {
    root: process.cwd(),
  },
  async rewrites() {
    return [
      {
        source: "/opengraph-image.png",
        destination: "/og-image.png",
      },
    ];
  },
  async redirects() {
    return [
      {
        source: "/vault",
        destination: "/moc-ban",
        permanent: true,
      },
      {
        source: "/vault/preview/:path*",
        destination: "/moc-ban/preview/:path*",
        permanent: true,
      },
      {
        source: "/moc-ban/preview/thinkai-moonlit-3d-ocean",
        destination: "/moc-ban/preview/thinkai-halftone-ocean-canvas",
        permanent: true,
      },
      {
        source: "/wrapped",
        destination: "/so-cong",
        permanent: true,
      },
      {
        source: "/wrapped/:path*",
        destination: "/so-cong/:path*",
        permanent: true,
      },
    ];
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            key: "X-Frame-Options",
            value: "DENY",
          },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
          {
            key: "Strict-Transport-Security",
            value: "max-age=31536000; includeSubDomains; preload",
          },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=(), interest-cohort=()",
          },
          {
            key: "Content-Security-Policy",
            value: [
              "default-src 'self'",
              "script-src 'self' 'unsafe-inline'",
              "style-src 'self' 'unsafe-inline'",
              "img-src 'self' data: blob: https:",
              "font-src 'self' data:",
              "connect-src 'self' https://api.thinkai.id.vn",
              "frame-ancestors 'none'",
              "base-uri 'self'",
              "form-action 'self'",
              "object-src 'none'",
            ].join("; "),
          },
        ],
      },
    ];
  },
};

export default nextConfig;
