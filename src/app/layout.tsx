
import type { Metadata } from 'next';
import { Inter, JetBrains_Mono } from 'next/font/google';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Kinetic UI Archive — @Avishekk_',
  description: 'Interactive design engineering & motion studies built with Next.js, TypeScript, and Framer Motion.',
  openGraph: {
    title: 'Kinetic UI Archive',
    description: '2026 Liquid Glass, Daylight Color Systems & Interactive UI History.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    creator: '@Avishekk_',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} ${jetbrainsMono.variable}`}>
      <body className="bg-[#ECECE7] text-[#141413] antialiased selection:bg-[#DCD9D0]">
        {children}
      </body>
    </html>
  );
}