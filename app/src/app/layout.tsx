import type { Metadata } from 'next';
import Script from 'next/script';
import './globals.css';
import { Header } from '@/components/layout/Header';
import { TeamBanner } from '@/components/layout/TeamBanner';
import { CalendarProvider } from '@/context/CalendarContext';
import { Analytics } from '@vercel/analytics/next';

export const metadata: Metadata = {
  title: 'Logistics Events 2027 | Industry Events in Germany & Netherlands',
  description:
    'Discover and subscribe to logistics, supply chain, and transportation events in Germany and the Netherlands for 2027. Create your personal calendar without registration.',
  keywords: [
    'logistics events 2027',
    'supply chain conferences',
    'transport trade fairs',
    'Germany logistics',
    'Netherlands logistics',
    'freight events',
    'warehouse automation',
  ],
  openGraph: {
    title: 'Logistics Events 2027',
    description: 'Discover logistics and supply chain events in Germany & Netherlands for 2027',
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
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=G-5SPYSQY3M5"
          strategy="afterInteractive"
        />
        <Script id="google-analytics" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'G-5SPYSQY3M5');
          `}
        </Script>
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
