import type { Metadata } from 'next';
import './globals.css';
import { Header } from '@/components/layout/Header';
import { TeamBanner } from '@/components/layout/TeamBanner';
import { CalendarProvider } from '@/context/CalendarContext';
import { Analytics } from '@vercel/analytics/next';

export const metadata: Metadata = {
  title: 'Energy Events 2027 | Renewable Energy Conferences & Trade Fairs in Europe',
  description:
    'Discover and subscribe to energy, renewable energy, and sustainability events in Germany and Europe for 2027. Solar, wind, hydrogen, storage conferences and trade fairs.',
  keywords: [
    'energy events 2027',
    'renewable energy conferences',
    'solar trade fairs',
    'wind energy events',
    'hydrogen conferences',
    'energy storage summit',
    'Germany energy',
    'sustainability events',
  ],
  openGraph: {
    title: 'Energy Events 2027',
    description: 'Discover renewable energy and sustainability events in Germany & Europe for 2027',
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
      <head>
        {/* TODO: Add Google Analytics tracking ID for Energy Events site */}
      </head>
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
