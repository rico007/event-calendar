import type { Metadata } from 'next';
import './globals.css';
import { Header } from '@/components/layout/Header';
import { TeamBanner } from '@/components/layout/TeamBanner';
import { CalendarProvider } from '@/context/CalendarContext';
import { Analytics } from '@vercel/analytics/next';

export const metadata: Metadata = {
  title: 'Real Estate Events 2027 | Conferences & Trade Fairs in Europe',
  description:
    'Discover and subscribe to real estate, property investment, and PropTech events in Europe for 2027. Create your personal calendar without registration.',
  keywords: [
    'real estate events 2027',
    'property conferences',
    'real estate trade fairs',
    'MIPIM',
    'Expo Real',
    'PropTech events',
    'real estate investment',
    'commercial real estate',
  ],
  openGraph: {
    title: 'Real Estate Events 2027',
    description: 'Discover real estate and property investment events in Europe for 2027',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen bg-background text-text-primary antialiased">
        <CalendarProvider>
          <Header />
          <div className="pt-[52px]">
            <TeamBanner />
          </div>
          <main>{children}</main>
        </CalendarProvider>
        {/* Vercel Web Analytics: cookieless page-view statistics. */}
        <Analytics />
      </body>
    </html>
  );
}
