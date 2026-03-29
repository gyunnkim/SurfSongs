import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'i.scdn.co' },           // Spotify 앨범 아트
      { protocol: 'https', hostname: '*.mzstatic.com' },      // Apple Music 앨범 아트
    ],
  },
};

export default nextConfig;
