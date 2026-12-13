import type { NextConfig } from 'next';
import { IMAGE_HOSTS } from './lib/imageHosts';

const nextConfig: NextConfig = {
  images: {
    // Only the news outlets' image hosts; see lib/imageHosts.ts.
    remotePatterns: IMAGE_HOSTS.flatMap((host) => [
      { protocol: 'https' as const, hostname: host },
      { protocol: 'https' as const, hostname: `**.${host}` },
    ]),
  },
};

export default nextConfig;
