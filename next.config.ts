import type { NextConfig } from 'next';
const withTM = require('next-transpile-modules')(['@devnomic/marquee']);

function getPlaygroundConnectOrigins(): string[] {
  const raw = [
    process.env.NEXT_PUBLIC_KODE_PLAYGROUND_API_URL || '',
    process.env.NEXT_PUBLIC_KODE_PLAYGROUND_API_URLS || '',
    'https://kode-playground-api.onrender.com',
  ].join(',');

  const origins = new Set<string>();
  for (const entry of raw.split(',')) {
    const trimmed = entry.trim();
    if (!trimmed) continue;
    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol === 'https:' || parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1') {
        origins.add(parsed.origin);
      }
    } catch {
      // Skip invalid URL entries
    }
  }
  return Array.from(origins);
}

const playgroundOrigins = getPlaygroundConnectOrigins().join(' ');

// Read environment variables from .env.local
const nextConfig: NextConfig = {
  cacheComponents: true,
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'avatars.githubusercontent.com',
      },
      {
        hostname: 'i.pravatar.cc',
      },
      {
        hostname: 'images.unsplash.com',
      },
      // Add more patterns as needed
    ],
  },
  env: {
    GOOGLE_SITE_VERIFICATION: process.env.GOOGLE_SITE_VERIFICATION,
  },
  async redirects() {
    return [
      {
        source: '/docs/:path*',
        destination: 'https://github.com/ecocee/Kode/tree/main/docs',
        permanent: false,
      },
      {
        source: '/kode/docs/:path*',
        destination: 'https://github.com/ecocee/Kode/tree/main/docs',
        permanent: false,
      },
      {
        source: '/dotpaper',
        destination: '/',
        permanent: false,
      },
      {
        source: '/dotpaper/:path*',
        destination: '/',
        permanent: false,
      },
      {
        source: '/mero',
        destination: '/',
        permanent: false,
      },
      {
        source: '/mero/:path*',
        destination: '/',
        permanent: false,
      },
    ];
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=63072000; includeSubDomains; preload',
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin',
          },
          {
            key: 'X-Frame-Options',
            value: 'DENY',
          },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=(), browsing-topics=()',
          },
          {
            key: 'Content-Security-Policy-Report-Only',
            value:
              `default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval' https://www.googletagmanager.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' data: https://fonts.gstatic.com; img-src 'self' data: https:; connect-src 'self' ${playgroundOrigins} https://www.google-analytics.com https://analytics.google.com https://*.google-analytics.com; media-src 'self'; frame-ancestors 'none';`,
          },
        ],
      },
    ];
  },
  trailingSlash: true, // Ensures URLs like `/docs/niti_hal/` work correctly
};

export default nextConfig;