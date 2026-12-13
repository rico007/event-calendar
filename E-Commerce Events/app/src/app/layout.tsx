import type { Metadata } from 'next';
import './globals.css';
import { Header } from '@/components/layout/Header';
import { TeamBanner } from '@/components/layout/TeamBanner';
import { CalendarProvider } from '@/context/CalendarContext';
import { Analytics } from '@vercel/analytics/next';

export const metadata: Metadata = {
  title: 'E-Commerce Events 2027 | Online Retail Conferences & Trade Fairs in Europe',
  description:
    'Discover and subscribe to e-commerce, online retail and marketplace events in Germany and Europe for 2027.',
  keywords: [
    'e-commerce events 2027',
    'online retail conferences',
    'e-commerce trade fairs Europe',
    'D2C events',
    'marketplace conferences',
    'E-Commerce Messe 2027',
    'retail tech events',
  ],
  openGraph: {
    title: 'E-Commerce Events 2027',
    description: 'Discover and subscribe to e-commerce, online retail and marketplace events in Germany and Europe for 2027.',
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
