import type { Metadata } from 'next';
import './globals.css';
import { Header } from '@/components/layout/Header';
import { TeamBanner } from '@/components/layout/TeamBanner';
import { CalendarProvider } from '@/context/CalendarContext';

export const metadata: Metadata = {
  title: 'Logistics Events 2026 | Industry Events in Germany & Netherlands',
  description:
    'Discover and subscribe to logistics, supply chain, and transportation events in Germany and the Netherlands for 2026. Create your personal calendar without registration.',
  keywords: [
    'logistics events 2026',
    'supply chain conferences',
    'transport trade fairs',
    'Germany logistics',
    'Netherlands logistics',
    'freight events',
    'warehouse automation',
  ],
  openGraph: {
    title: 'Logistics Events 2026',
    description: 'Discover logistics and supply chain events in Germany & Netherlands for 2026',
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
          <div className="pt-24">
            <TeamBanner />
          </div>
          <main>{children}</main>
        </CalendarProvider>
      </body>
    </html>
  );
}
