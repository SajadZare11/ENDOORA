import type { NextConfig } from "next";

const apiInternalUrl = (
  process.env.ENDOORA_API_INTERNAL_URL ?? "http://127.0.0.1:8000"
).replace(/\/+$/, "");

const nextConfig: NextConfig = {
  // Keep grading, mock, room and supporting routes warm during browser rehearsals.
  ...(process.env.ENDOORA_IELTS_REHEARSAL === "1"
    ? { onDemandEntries: { maxInactiveAge: 600_000, pagesBufferLength: 8 } }
    : {}),
  ...(process.env.NODE_ENV === "development"
    ? { experimental: { webpackMemoryOptimizations: true } }
    : {}),
  turbopack: {},
  output: "standalone",
  outputFileTracingExcludes: { "/*": ["./public/**/*", "../../.git/**/*"] },
  transpilePackages: ["@endoora/ui"],
  poweredByHeader: false,

  // Allow development access through 127.0.0.1.
  // This keeps the frontend host consistent with the local Django API/admin.
  allowedDevOrigins: ["127.0.0.1"],

  // Django API routes intentionally use trailing slashes.
  // Preserve them instead of letting Next normalize the URL.
  skipTrailingSlashRedirect: true,

  async rewrites() {
    return [
      {
        source: "/api/admin/forms/:path*",
        destination: `${apiInternalUrl}/api/admin/forms/:path*`,
      },
      {
        source: "/ielts/reading/:path*",
        destination: `${apiInternalUrl}/ielts/reading/:path*/`,
      },
      {
        source: "/backend/api/:path*/",
        destination: `${apiInternalUrl}/api/:path*/`,
      },
      {
        source: "/backend/api/:path*",
        destination: `${apiInternalUrl}/api/:path*`,
      },
      {
        source: "/api/:path((?!admin(?:/|$)|videos(?:/|$)|speech(?:/|$)|evaluation(?:/|$)|gated-content(?:/|$)).*)/",
        destination: `${apiInternalUrl}/api/:path/`,
      },
      {
        source: "/api/:path((?!admin(?:/|$)|videos(?:/|$)|speech(?:/|$)|evaluation(?:/|$)|gated-content(?:/|$)).*)",
        destination: `${apiInternalUrl}/api/:path`,
      },
    ];
  },

  async redirects() {
    return [
      { source: "/courses/interactive", destination: "/courses", permanent: true },
      {
        source: "/downloads",
        destination: "/books",
        permanent: true,
      },
      {
        source: "/downloads/:id([a-zA-Z0-9_-]+)",
        destination: "/books/:id",
        permanent: true,
      },
      {
        source: "/learner/today",
        destination: "/today",
        permanent: false,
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
            value: "SAMEORIGIN",
          },
          {
            key: "X-XSS-Protection",
            value: "1; mode=block",
          },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
          {
            key: "Permissions-Policy",
            value: "camera=(self), microphone=(self), geolocation=()",
          },
          {
            key: "Content-Security-Policy",
            value: [
              "default-src 'self'",
              "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
              "worker-src 'self' blob:",
              "style-src 'self' 'unsafe-inline'",
              `img-src 'self' data: blob: https://*.arvanstorage.ir https://*.parspack.com https://*.endoora.ir${process.env.NEXT_PUBLIC_MEDIA_CDN_URL ? ` ${process.env.NEXT_PUBLIC_MEDIA_CDN_URL}` : ""}`,
              "font-src 'self' data:",
              `media-src 'self' blob: data: https://*.arvanstorage.ir https://*.parspack.com https://*.endoora.ir${process.env.NEXT_PUBLIC_MEDIA_CDN_URL ? ` ${process.env.NEXT_PUBLIC_MEDIA_CDN_URL}` : ""}`,
              `connect-src 'self' wss: ws: http://127.0.0.1:* http://localhost:* https://*.arvanstorage.ir https://*.parspack.com https://*.endoora.ir${process.env.NEXT_PUBLIC_MEDIA_CDN_URL ? ` ${process.env.NEXT_PUBLIC_MEDIA_CDN_URL}` : ""}${process.env.NEXT_PUBLIC_LIVEKIT_URL ? ` ${process.env.NEXT_PUBLIC_LIVEKIT_URL}` : ""}`,
              "frame-ancestors 'self'",
            ].join("; "),
          },
        ],
      },
    ];
  },

  webpack: (config, { dev }) => {
    if (dev) {
      config.parallelism = Math.min(config.parallelism ?? 8, 8);
      if (process.env.ENDOORA_IELTS_REHEARSAL === "1") {
        // Avoid allocating a second copy of the large catalog while Webpack
        // serializes a disk cache alongside the offline speech and essay models.
        config.cache = { type: "memory", maxGenerations: 1 };
      } else if (config.cache?.type === "filesystem") {
        config.cache = { ...config.cache, maxMemoryGenerations: 1, allowCollectingMemory: true };
      }
    }
    config.resolve.alias = {
      ...config.resolve.alias,
      sharp$: false,
      "onnxruntime-node$": false,
    };
    return config;
  },
};

export default nextConfig;
