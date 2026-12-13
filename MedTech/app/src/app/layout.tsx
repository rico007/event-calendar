import type { Metadata } from 'next';
import './globals.css';
import { Header } from '@/components/layout/Header';
import { TeamBanner } from '@/components/layout/TeamBanner';
import { CalendarProvider } from '@/context/CalendarContext';
import { Analytics } from '@vercel/analytics/next';

export const metadata: Metadata = {
  title: 'Medical Technology and Life Science Events 2027 | Conferences & Trade Fairs in Europe',
  description:
    'Discover and subscribe to medical technology, digital health, and healthcare events in Germany and Europe for 2027. Medical devices, pharma, biotech conferences and trade fairs.',
  keywords: [
    'medtech events 2027',
    'medical technology conferences',
    'digital health events',
    'medical device trade fairs',
    'pharma conferences',
    'biotech events',
    'healthcare innovation',
    'Germany medical events',
  ],
  openGraph: {
    title: 'Medical Technology and Life Science Events 2027',
    description: 'Discover medical technology and healthcare events in Germany & Europe for 2027',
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
        {/* TODO: Add Google Analytics tracking ID for MedTech Events site */}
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
