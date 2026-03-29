import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'SurfSongs — 글로벌 음악 순위',
  description: 'Spotify + Apple Music 통합 국가별/글로벌 음악 차트',
  openGraph: {
    title: 'SurfSongs',
    description: 'Spotify + Apple Music 통합 음악 차트',
    type: 'website',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body className="bg-gray-950 text-white min-h-screen">
        {children}
      </body>
    </html>
  );
}
