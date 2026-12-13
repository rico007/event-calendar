import type { Metadata } from 'next';
import './globals.css';
import { Header } from '@/components/layout/Header';
import { TeamBanner } from '@/components/layout/TeamBanner';
import { CalendarProvider } from '@/context/CalendarContext';
import { Analytics } from '@vercel/analytics/next';

export const metadata: Metadata = {
  title: 'IT & Security Events 2027 | Tech Conferences & Trade Fairs in Europe',
  description:
    'Discover and subscribe to IT, cybersecurity, and technology events in Germany and Europe for 2027. Cloud, AI, security, data conferences and trade fairs.',
  keywords: [
    'IT events 2027',
    'technology conferences',
    'cybersecurity events',
    'cloud computing conferences',
    'AI conferences',
    'Germany IT',
    'tech trade fairs',
  ],
  openGraph: {
    title: 'IT & Security Events 2027',
    description: 'Discover IT and cybersecurity events in Germany & Europe for 2027',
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
        {/* TODO: Add Google Analytics tracking ID for IT Events site */}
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
