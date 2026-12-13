'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Calendar, Filter, TrendingUp, ChevronRight } from 'lucide-react';
import { EventCard } from '@/components/events/EventCard';
import { Event } from '@/lib/types';
import { getUpcomingEvents, getEventStats, CALENDAR_YEAR } from '@/lib/api';

export default function Home() {
  const [events, setEvents] = useState<Event[]>([]);
  const [stats, setStats] = useState({ totalEvents: 0, totalCountries: 0, totalIndustries: 0 });

  useEffect(() => {
    async function loadData() {
      const [upcomingEvents, eventStats] = await Promise.all([
        getUpcomingEvents(3),
        getEventStats(),
      ]);
      setEvents(upcomingEvents);
      setStats(eventStats);
    }
    loadData();
  }, []);

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="relative overflow-hidden pt-16 sm:pt-24 pb-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 text-center">
          <p
            className="reveal inline-flex items-center gap-2 px-3 py-1 rounded-full bg-surface text-sm font-medium text-text-muted ring-1 ring-black/[0.06] dark:ring-white/10 mb-6"
            style={{ animationDelay: '0ms' }}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-primary" />
            The {CALENDAR_YEAR} real estate calendar
          </p>
          <h1
            className="reveal display text-[44px] sm:text-6xl lg:text-[80px] text-text-primary max-w-4xl mx-auto"
            style={{ animationDelay: '80ms' }}
          >
            Every real estate event.
            <br />
            <span className="text-gradient">One calendar.</span>
          </h1>
          <p
            className="reveal mt-6 text-lg sm:text-xl text-text-muted max-w-2xl mx-auto leading-relaxed"
            style={{ animationDelay: '160ms' }}
          >
            The expos, summits and investor forums that matter for commercial and residential property,
            PropTech and real estate investment in Germany and Europe. Build your personal calendar, no registration required.
          </p>
          <div
            className="reveal mt-9 flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-6"
            style={{ animationDelay: '240ms' }}
          >
            <Link
              href="/events"
              className="inline-flex items-center justify-center gap-1.5 h-11 px-6 bg-primary hover:bg-primary-hover text-white text-[15px] font-medium rounded-full transition-colors cursor-pointer"
            >
              Browse events
            </Link>
            <Link
              href="/calendar"
              className="group inline-flex items-center gap-1 text-[15px] font-medium text-primary hover:underline underline-offset-4 cursor-pointer"
            >
              Create my calendar
              <ChevronRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>
        </div>

        {/* Hero photo in a rounded frame */}
        <div className="reveal max-w-6xl mx-auto px-4 sm:px-6 mt-14" style={{ animationDelay: '360ms' }}>
          <div className="relative aspect-[21/9] rounded-[28px] sm:rounded-[36px] overflow-hidden shadow-xl ring-1 ring-black/5 dark:ring-white/10">
            <div
              className="absolute inset-0 bg-cover bg-center"
              style={{ backgroundImage: "url('/hero-bg.png')" }}
              role="img"
              aria-label="Professionals talking at an industry trade fair"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent" />
          </div>
        </div>
      </section>

      {/* Figures */}
      <section className="py-14">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <dl className="grid grid-cols-2 md:grid-cols-4 gap-y-10 md:divide-x divide-black/[0.08] dark:divide-white/10">
            <StatCard value={stats.totalEvents ? `${stats.totalEvents}` : '\u2009'} label={`Events in ${CALENDAR_YEAR}`} />
            <StatCard value={stats.totalCountries ? `${stats.totalCountries}` : '\u2009'} label="Countries" />
            <StatCard value={stats.totalIndustries ? `${stats.totalIndustries}+` : '\u2009'} label="Sectors" />
            <StatCard value="500K+" label="Visitors" />
          </dl>
        </div>
      </section>

      {/* Upcoming events */}
      <section className="py-16 lg:py-24">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="flex items-end justify-between mb-10">
            <div>
              <h2 className="display text-4xl sm:text-5xl text-text-primary">Coming up.</h2>
              <p className="mt-3 text-lg text-text-muted">The next events on the calendar.</p>
            </div>
            <Link
              href="/events"
              className="hidden sm:inline-flex items-center gap-1 text-[15px] font-medium text-primary hover:underline underline-offset-4 cursor-pointer"
            >
              View all events
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {events.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>

          <div className="mt-8 text-center sm:hidden">
            <Link
              href="/events"
              className="inline-flex items-center gap-1 text-[15px] font-medium text-primary cursor-pointer"
            >
              View all events
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-16 lg:py-24">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <h2 className="display text-4xl sm:text-5xl text-text-primary text-center max-w-3xl mx-auto">
            Plan your event year.
            <span className="text-text-muted"> In minutes.</span>
          </h2>

          <div className="mt-14 grid gap-5 md:grid-cols-3">
            <FeatureCard
              icon={<Filter className="w-6 h-6" />}
              title="Find what matters"
              description="Filter by sector, country, tag and date to see only the events relevant to you."
            />
            <FeatureCard
              icon={<Calendar className="w-6 h-6" />}
              title="Your own calendar"
              description="Collect events in a personal calendar with its own link. No account, no password."
            />
            <FeatureCard
              icon={<TrendingUp className="w-6 h-6" />}
              title="Always in sync"
              description="Subscribe via iCal, Google Calendar or Outlook and changes appear automatically."
            />
          </div>
        </div>
      </section>

      {/* Closing call to action */}
      <section className="pb-20 lg:pb-28">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="relative overflow-hidden rounded-[32px] bg-[#1D1D1F] dark:bg-surface px-8 py-16 sm:py-20 text-center">
            <div
              className="pointer-events-none absolute -top-32 left-1/2 -translate-x-1/2 w-[640px] h-[320px] rounded-full bg-primary/40 blur-[120px]"
              aria-hidden="true"
            />
            <h2 className="relative display text-4xl sm:text-5xl text-white">
              Ready for {CALENDAR_YEAR}?
            </h2>
            <p className="relative mt-4 text-lg text-white/70 max-w-xl mx-auto">
              Browse the events and build the calendar your team will actually use.
            </p>
            <Link
              href="/events"
              className="relative mt-9 inline-flex items-center justify-center h-11 px-7 bg-white hover:bg-white/90 text-[#1D1D1F] text-[15px] font-medium rounded-full transition-colors cursor-pointer"
            >
              Get started
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 border-t border-black/[0.08] dark:border-white/10 text-[12px]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-text-muted">
              <Calendar className="w-5 h-5 text-primary" />
              <span className="font-heading font-semibold">Real Estate Events</span>
            </div>
            <div className="flex items-center gap-4">
              <p className="text-sm text-text-muted">
                &copy; {new Date().getFullYear()} Real Estate Events Calendar. All rights reserved.
              </p>
              <span className="text-text-muted">|</span>
              <a href="https://the-strategists-network.com/privacy-policy/" target="_blank" rel="noopener noreferrer" className="text-sm text-text-muted hover:text-primary transition-colors">
                Data Security
              </a>
              <a href="https://the-strategists-network.com/imprint/" target="_blank" rel="noopener noreferrer" className="text-sm text-text-muted hover:text-primary transition-colors">
                Imprint
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

function StatCard({ value, label }: { value: string; label: string }) {
  return (
    <div className="text-center px-4">
      <dd className="display text-5xl sm:text-6xl font-semibold text-text-primary tabular-nums">{value}</dd>
      <dt className="mt-2 text-[15px] text-text-muted">{label}</dt>
    </div>
  );
}

function FeatureCard({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="bg-surface rounded-[28px] p-8 sm:p-10 shadow-sm ring-1 ring-black/[0.04] dark:ring-white/[0.06]">
      <div className="text-primary mb-6" aria-hidden="true">
        {icon}
      </div>
      <h3 className="text-2xl font-semibold tracking-tight text-text-primary mb-3">{title}</h3>
      <p className="text-[17px] leading-relaxed text-text-muted">{description}</p>
    </div>
  );
}
