import type { Metadata } from 'next';
import './globals.css';
import { Header } from '@/components/layout/Header';
import { TeamBanner } from '@/components/layout/TeamBanner';
import { CalendarProvider } from '@/context/CalendarContext';
import { Analytics } from '@vercel/analytics/next';

export const metadata: Metadata = {
  title: 'AI Events 2027 | Artificial Intelligence Conferences in Europe',
  description:
    'Discover and subscribe to artificial intelligence, machine learning and data conferences in Germany and Europe for 2027.',
  keywords: [
    'AI events 2027',
    'AI conferences Europe',
    'machine learning conferences',
    'generative AI summit',
    'data science events',
    'KI Konferenz 2027',
    'AI events Germany',
  ],
  openGraph: {
    title: 'AI Events 2027',
    description: 'Discover and subscribe to artificial intelligence, machine learning and data conferences in Germany and Europe for 2027.',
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
