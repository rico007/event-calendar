'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Calendar, Filter, ArrowRight, TrendingUp, Globe, Users } from 'lucide-react';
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
      {/* Hero Section */}
      <section className="relative overflow-hidden py-20 lg:py-32">
        {/* Background Image */}
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: "url('/hero-bg.png')" }}
        />
        {/* White overlay at 50% opacity */}
        <div className="absolute inset-0 bg-white/75" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-3xl mx-auto">
            <h1 className="font-heading text-4xl sm:text-5xl lg:text-6xl font-bold text-text-primary mb-6">
              Discover Logistics Events in{' '}
              <span className="text-primary">Germany & Europe</span>
            </h1>
            <p className="text-lg sm:text-xl text-text-muted mb-8 max-w-2xl mx-auto">
              Find and subscribe to the most important logistics, supply chain, and transportation
              events. Create your personal calendar — no registration required.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/events"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-primary hover:bg-primary-hover text-white font-medium rounded-lg transition-colors cursor-pointer"
              >
                Browse Events
                <ArrowRight className="w-5 h-5" />
              </Link>
              <Link
                href="/calendar"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-white hover:bg-white/80 text-text-primary font-medium rounded-lg border border-border transition-colors cursor-pointer"
              >
                <Calendar className="w-5 h-5" />
                My Calendar
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-12 bg-surface border-y border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <StatCard icon={<Calendar />} value={`${stats.totalEvents}`} label={`Events in ${CALENDAR_YEAR}`} />
            <StatCard icon={<Globe />} value={`${stats.totalCountries}`} label="Countries" />
            <StatCard icon={<Filter />} value={`${stats.totalIndustries}+`} label="Industries" />
            <StatCard icon={<Users />} value="1M+" label="Visitors" />
          </div>
        </div>
      </section>

      {/* Featured Events Section */}
      <section className="py-16 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="font-heading text-2xl sm:text-3xl font-bold text-text-primary mb-2">
                Upcoming Events
              </h2>
              <p className="text-text-muted">
                Don&apos;t miss these important industry events
              </p>
            </div>
            <Link
              href="/events"
              className="hidden sm:inline-flex items-center gap-2 text-primary hover:text-primary-hover font-medium transition-colors cursor-pointer"
            >
              View all events
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {events.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>

          <div className="mt-8 text-center sm:hidden">
            <Link
              href="/events"
              className="inline-flex items-center gap-2 text-primary hover:text-primary-hover font-medium transition-colors cursor-pointer"
            >
              View all events
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 lg:py-24 bg-surface">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-12">
            <h2 className="font-heading text-2xl sm:text-3xl font-bold text-text-primary mb-4">
              Why Use Logistics Events Calendar?
            </h2>
            <p className="text-text-muted max-w-2xl mx-auto">
              Everything you need to discover and manage logistics industry events
            </p>
          </div>

          <div className="grid gap-8 md:grid-cols-3">
            <FeatureCard
              icon={<Filter className="w-6 h-6" />}
              title="Smart Filtering"
              description="Filter events by industry, country, date, and more. Find exactly what you're looking for."
            />
            <FeatureCard
              icon={<Calendar className="w-6 h-6" />}
              title="Personal Calendars"
              description="Create your own calendar with a unique URL. No registration required — just save your link."
            />
            <FeatureCard
              icon={<TrendingUp className="w-6 h-6" />}
              title="Stay Updated"
              description="Subscribe to your calendar via iCal, Google Calendar, or Outlook. Never miss an event."
            />
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="bg-gradient-to-r from-primary to-primary-hover rounded-2xl p-8 sm:p-12 text-center text-white">
            <h2 className="font-heading text-2xl sm:text-3xl font-bold mb-4">
              Ready to Discover Events?
            </h2>
            <p className="text-white/80 mb-8 max-w-xl mx-auto">
              Start browsing logistics events today and create your personalized calendar.
            </p>
            <Link
              href="/events"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-white hover:bg-white/90 text-primary font-medium rounded-lg transition-colors cursor-pointer"
            >
              Get Started
              <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 border-t border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-text-muted">
              <Calendar className="w-5 h-5 text-primary" />
              <span className="font-heading font-semibold">Logistics Events</span>
            </div>
            <div className="flex items-center gap-4">
              <p className="text-sm text-text-muted">
                &copy; {new Date().getFullYear()} Logistics Events Calendar. All rights reserved.
              </p>
              <span className="text-text-muted">|</span>
              <a href="https://logivalue.com/data-security" target="_blank" rel="noopener noreferrer" className="text-sm text-text-muted hover:text-primary transition-colors">
                Data Security
              </a>
              <a href="https://logivalue.com/imprint" target="_blank" rel="noopener noreferrer" className="text-sm text-text-muted hover:text-primary transition-colors">
                Imprint
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

function StatCard({
  icon,
  value,
  label,
}: {
  icon: React.ReactNode;
  value: string;
  label: string;
}) {
  return (
    <div className="text-center">
      <div className="inline-flex items-center justify-center w-12 h-12 rounded-lg bg-primary/10 text-primary mb-3">
        {icon}
      </div>
      <div className="font-heading text-2xl sm:text-3xl font-bold text-text-primary">{value}</div>
      <div className="text-text-muted">{label}</div>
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
    <div className="bg-background rounded-xl border border-border p-6 hover:shadow-lg hover:border-border-hover transition-all cursor-pointer">
      <div className="inline-flex items-center justify-center w-12 h-12 rounded-lg bg-primary/10 text-primary mb-4">
        {icon}
      </div>
      <h3 className="font-heading font-semibold text-text-primary text-lg mb-2">{title}</h3>
      <p className="text-text-muted">{description}</p>
    </div>
  );
}
