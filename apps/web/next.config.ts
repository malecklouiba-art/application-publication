import type { NextConfig } from 'next';

type RemotePattern = { protocol: 'http' | 'https'; hostname: string; port?: string };

// A bare `hostname: '**'` (the Phase 1 placeholder) lets Next's image
// optimizer proxy-fetch literally any HTTPS URL a client can get rendered
// into an <Image>, which is itself an SSRF-adjacent surface. Scope it down
// to hosts this app's own media actually lives on: the API's own origin
// (local disk uploads, served at /uploads) plus whatever S3/CDN domain(s)
// media storage is configured to use.
function mediaRemotePatterns(): RemotePattern[] {
  const patterns: RemotePattern[] = [];

  const apiUrl = process.env.NEXT_PUBLIC_API_URL;
  if (apiUrl) {
    try {
      const url = new URL(apiUrl);
      patterns.push({
        protocol: url.protocol === 'https:' ? 'https' : 'http',
        hostname: url.hostname,
        ...(url.port ? { port: url.port } : {}),
      });
    } catch {
      // malformed NEXT_PUBLIC_API_URL — fall through to the localhost default below
    }
  }

  // Comma-separated extra hostnames (e.g. an S3/R2 bucket or CDN domain),
  // for when MediaModule is configured to use S3MediaStorageDriver instead
  // of local disk (see docs/ARCHITECTURE.md, Phase 6).
  for (const host of (process.env.NEXT_PUBLIC_MEDIA_HOSTS ?? '').split(',')) {
    const trimmed = host.trim();
    if (trimmed) patterns.push({ protocol: 'https', hostname: trimmed });
  }

  if (patterns.length === 0) {
    patterns.push({ protocol: 'http', hostname: 'localhost', port: '3001' });
  }

  return patterns;
}

const nextConfig: NextConfig = {
  reactStrictMode: true,
  experimental: {
    optimizePackageImports: ['lucide-react', '@radix-ui/react-icons'],
  },
  images: {
    remotePatterns: mediaRemotePatterns(),
  },
};

export default nextConfig;
