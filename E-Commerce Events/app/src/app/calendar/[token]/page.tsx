'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import {
  Calendar,
  Download,
  Copy,
  Check,
  Loader2,
  ExternalLink,
  LayoutGrid,
  List,
  ArrowLeft,
} from 'lucide-react';
import { CalendarGrid } from '@/components/calendar/CalendarGrid';
import { EventCardWithCalendar } from '@/components/events/EventCardWithCalendar';
import { EventDetailModal } from '@/components/events/EventDetailModal';
import {
  PersonalCalendar,
  getCalendarByToken,
  getCalendarEvents,
  generateICalFeed,
} from '@/lib/calendar';
import { cn } from '@/lib/utils';
import { Event } from '@/lib/types';

type ViewMode = 'calendar' | 'list';

export default function SharedCalendarPage() {
  const params = useParams();
  const token = params.token as string;

  const [calendar, setCalendar] = useState<PersonalCalendar | null>(null);
  const [events, setEvents] = useState<Event[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>('calendar');
  const [copied, setCopied] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);

  useEffect(() => {
    async function loadCalendar() {
      if (!token) {
        setError('Invalid calendar link');
        setIsLoading(false);
        return;
      }

      const cal = await getCalendarByToken(token);
      if (!cal) {
        setError('Calendar not found');
        setIsLoading(false);
        return;
      }

      setCalendar(cal);
      const calendarEvents = await getCalendarEvents(token);
      setEvents(calendarEvents);
      setIsLoading(false);
    }

    loadCalendar();
  }, [token]);

  const calendarUrl = typeof window !== 'undefined' ? window.location.href : '';

  const handleCopyLink = async () => {
    await navigator.clipboard.writeText(calendarUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadIcal = () => {
    if (!events.length) return;

    const icalContent = generateICalFeed(events, calendar?.name || 'Shared E-Commerce Events');
    const blob = new Blob([icalContent], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);

    const link = document.createElement('a');
    link.href = url;
    link.download = 'ecommerce-events.ics';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin text-primary mx-auto mb-4" />
          <p className="text-text-muted">Loading calendar...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center max-w-md mx-auto px-4">
          <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
            <Calendar className="w-10 h-10 text-red-500" />
          </div>
          <h1 className="font-heading text-2xl font-bold text-text-primary mb-3">
            {error}
          </h1>
          <p className="text-text-muted mb-6">
            This calendar link may be invalid or the calendar may have been deleted.
          </p>
          <Link
            href="/events"
            className="inline-flex items-center gap-2 px-6 py-3 bg-primary hover:bg-primary-hover text-white font-medium rounded-lg transition-colors cursor-pointer"
          >
            Browse Events
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-16">
      {/* Header */}
      <div className="bg-surface border-b border-border py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Link
                  href="/events"
                  className="text-text-muted hover:text-primary transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-5 h-5" />
                </Link>
                <span className="text-xs text-text-muted uppercase tracking-wide">
                  Shared Calendar
                </span>
              </div>
              <h1 className="font-heading text-3xl font-bold text-text-primary mb-2">
                {calendar?.name || 'E-Commerce Events'}
              </h1>
              <p className="text-text-muted">
                {events.length} event{events.length !== 1 ? 's' : ''} in this calendar
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {/* Copy Link */}
              <button
                onClick={handleCopyLink}
                className="inline-flex items-center gap-2 px-4 py-2 bg-surface border border-border hover:bg-border/50 text-text-primary font-medium rounded-lg transition-colors cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4 text-green-500" />
                    Copied!
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    Copy Link
                  </>
                )}
              </button>

              {/* Download iCal */}
              <button
                onClick={handleDownloadIcal}
                disabled={events.length === 0}
                className="inline-flex items-center gap-2 px-4 py-2 bg-primary hover:bg-primary-hover disabled:opacity-50 disabled:cursor-not-allowed text-white font-medium rounded-lg transition-colors cursor-pointer"
              >
                <Download className="w-4 h-4" />
                Download .ics
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {events.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-border/50 flex items-center justify-center">
              <Calendar className="w-8 h-8 text-text-muted" />
            </div>
            <h3 className="font-heading font-semibold text-text-primary mb-2">
              No events in this calendar
            </h3>
            <p className="text-text-muted mb-6">
              This calendar doesn&apos;t have any events yet.
            </p>
            <Link
              href="/events"
              className="inline-flex items-center gap-2 px-6 py-3 bg-primary hover:bg-primary-hover text-white font-medium rounded-lg transition-colors cursor-pointer"
            >
              Browse Events
            </Link>
          </div>
        ) : (
          <>
            {/* View Toggle */}
            <div className="flex items-center justify-end mb-6">
              <div className="flex items-center gap-1 bg-background rounded-lg p-1 border border-border">
                <button
                  onClick={() => setViewMode('calendar')}
                  className={cn(
                    'p-2 rounded-md transition-colors cursor-pointer',
                    viewMode === 'calendar'
                      ? 'bg-primary text-white'
                      : 'text-text-muted hover:text-text-primary hover:bg-border/50'
                  )}
                  aria-label="Calendar view"
                >
                  <LayoutGrid className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={cn(
                    'p-2 rounded-md transition-colors cursor-pointer',
                    viewMode === 'list'
                      ? 'bg-primary text-white'
                      : 'text-text-muted hover:text-text-primary hover:bg-border/50'
                  )}
                  aria-label="List view"
                >
                  <List className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Calendar or List View */}
            {viewMode === 'calendar' ? (
              <CalendarGrid
                events={events}
                onEventClick={setSelectedEvent}
              />
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {events
                  .sort((a, b) => new Date(a.start_date).getTime() - new Date(b.start_date).getTime())
                  .map((event) => (
                    <EventCardWithCalendar key={event.id} event={event} onSelect={setSelectedEvent} />
                  ))}
              </div>
            )}
          </>
        )}
      </div>

      {/* Event Detail Modal */}
      {selectedEvent && (
        <EventDetailModal
          event={selectedEvent}
          onClose={() => setSelectedEvent(null)}
        />
      )}
    </div>
  );
}
