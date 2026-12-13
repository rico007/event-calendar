'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Calendar,
  Download,
  Share2,
  Copy,
  Check,
  Plus,
  Loader2,
  ExternalLink,
  Trash2,
  LayoutGrid,
  List,
} from 'lucide-react';
import { useCalendar } from '@/context/CalendarContext';
import { CalendarGrid } from '@/components/calendar/CalendarGrid';
import { EventCardWithCalendar } from '@/components/events/EventCardWithCalendar';
import { EventDetailModal } from '@/components/events/EventDetailModal';
import { generateICalFeed } from '@/lib/calendar';
import { cn } from '@/lib/utils';
import { Event } from '@/lib/types';

type ViewMode = 'calendar' | 'list';

export default function CalendarPage() {
  const {
    calendar,
    calendarEvents,
    isLoading,
    createNewCalendar,
    removeEvent,
  } = useCalendar();

  const [viewMode, setViewMode] = useState<ViewMode>('calendar');
  const [copied, setCopied] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);

  const calendarUrl = calendar
    ? `${typeof window !== 'undefined' ? window.location.origin : ''}/calendar/${calendar.token}`
    : null;

  const handleCopyLink = async () => {
    if (!calendarUrl) return;
    await navigator.clipboard.writeText(calendarUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadIcal = () => {
    if (!calendarEvents.length) return;

    const icalContent = generateICalFeed(calendarEvents, calendar?.name || 'My E-Commerce Events');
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

  const handleCreateCalendar = async () => {
    await createNewCalendar('My E-Commerce Events');
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin text-primary mx-auto mb-4" />
          <p className="text-text-muted">Loading your calendar...</p>
        </div>
      </div>
    );
  }

  // No calendar yet
  if (!calendar) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center max-w-md mx-auto px-4">
          <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-primary/10 flex items-center justify-center">
            <Calendar className="w-10 h-10 text-primary" />
          </div>
          <h1 className="font-heading text-2xl font-bold text-text-primary mb-3">
            Create Your Personal Calendar
          </h1>
          <p className="text-text-muted mb-6">
            Save events to your personal calendar and access them anytime with a unique URL.
            No registration required.
          </p>
          <button
            onClick={handleCreateCalendar}
            className="inline-flex items-center gap-2 px-6 py-3 bg-primary hover:bg-primary-hover text-white font-medium rounded-lg transition-colors cursor-pointer"
          >
            <Plus className="w-5 h-5" />
            Create Calendar
          </button>
          <p className="text-sm text-text-muted mt-4">
            Or{' '}
            <Link href="/events" className="text-primary hover:underline">
              browse events
            </Link>{' '}
            and add them to create a calendar automatically.
          </p>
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
              <h1 className="font-heading text-3xl font-bold text-text-primary mb-2">
                My Calendar
              </h1>
              <p className="text-text-muted">
                {calendarEvents.length} event{calendarEvents.length !== 1 ? 's' : ''} saved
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
                disabled={calendarEvents.length === 0}
                className="inline-flex items-center gap-2 px-4 py-2 bg-primary hover:bg-primary-hover disabled:opacity-50 disabled:cursor-not-allowed text-white font-medium rounded-lg transition-colors cursor-pointer"
              >
                <Download className="w-4 h-4" />
                Download .ics
              </button>
            </div>
          </div>

          {/* Calendar URLs */}
          {calendarUrl && (
            <div className="mt-4 space-y-3">
              {/* Share URL */}
              <div className="p-3 bg-background rounded-lg border border-border">
                <p className="text-sm text-text-muted mb-1">Share this calendar:</p>
                <div className="flex items-center gap-2">
                  <code className="flex-1 text-sm text-primary bg-surface px-3 py-1.5 rounded border border-border truncate">
                    {calendarUrl}
                  </code>
                  <button
                    onClick={handleCopyLink}
                    className="p-2 text-text-muted hover:text-primary transition-colors cursor-pointer"
                    title="Copy share link"
                  >
                    <Copy className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* iCal Subscription URL */}
              <div className="p-3 bg-background rounded-lg border border-border">
                <p className="text-sm text-text-muted mb-1">Subscribe in your calendar app:</p>
                <div className="flex items-center gap-2">
                  <code className="flex-1 text-sm text-primary bg-surface px-3 py-1.5 rounded border border-border truncate">
                    {`${typeof window !== 'undefined' ? window.location.origin : ''}/api/calendar/${calendar?.token}/ical`}
                  </code>
                  <button
                    onClick={async () => {
                      const url = `${window.location.origin}/api/calendar/${calendar?.token}/ical`;
                      await navigator.clipboard.writeText(url);
                      setCopied(true);
                      setTimeout(() => setCopied(false), 2000);
                    }}
                    className="p-2 text-text-muted hover:text-primary transition-colors cursor-pointer"
                    title="Copy subscription URL"
                  >
                    <Copy className="w-4 h-4" />
                  </button>
                </div>
                <p className="text-xs text-text-muted mt-2">
                  Use this URL to subscribe in Google Calendar, Apple Calendar, or Outlook.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {calendarEvents.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-border/50 flex items-center justify-center">
              <Calendar className="w-8 h-8 text-text-muted" />
            </div>
            <h3 className="font-heading font-semibold text-text-primary mb-2">
              No events yet
            </h3>
            <p className="text-text-muted mb-6">
              Browse events and click the + button to add them to your calendar.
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
                events={calendarEvents}
                onEventClick={setSelectedEvent}
              />
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {calendarEvents
                  .sort((a, b) => new Date(a.start_date).getTime() - new Date(b.start_date).getTime())
                  .map((event) => (
                    <div key={event.id} className="relative">
                      <EventCardWithCalendar event={event} onSelect={setSelectedEvent} />
                    </div>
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
          showRemoveButton
          onRemove={async () => {
            await removeEvent(selectedEvent.id);
            setSelectedEvent(null);
          }}
        />
      )}
    </div>
  );
}
