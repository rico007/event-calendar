'use client';

import { useState, useMemo } from 'react';
import { LayoutGrid, List, Calendar } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Event, EventFilters } from '@/lib/types';
import { EventCardWithCalendar } from './EventCardWithCalendar';
import { EventDetailModal } from './EventDetailModal';
import { CalendarGrid } from '@/components/calendar/CalendarGrid';

interface EventGridProps {
  events: Event[];
  filters: EventFilters;
  onEventSelect?: (event: Event) => void;
}

type ViewMode = 'grid' | 'list' | 'calendar';

export function EventGrid({ events, filters, onEventSelect }: EventGridProps) {
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);

  // Filter events based on filters
  const filteredEvents = useMemo(() => {
    return events.filter((event) => {
      // Search filter
      if (filters.search) {
        const search = filters.search.toLowerCase();
        const matchesSearch =
          event.name.toLowerCase().includes(search) ||
          event.location.toLowerCase().includes(search) ||
          event.industry.toLowerCase().includes(search) ||
          event.description?.toLowerCase().includes(search);
        if (!matchesSearch) return false;
      }

      // Country filter
      if (filters.countries?.length) {
        if (!filters.countries.includes(event.country)) return false;
      }

      // Tags filter (tags stored in target_group as comma-separated)
      if (filters.industries?.length) {
        const eventTags = event.target_group?.split(', ').map(t => t.trim()) || [];
        const hasMatchingTag = filters.industries.some(tag =>
          eventTags.includes(tag) || event.industry === tag
        );
        if (!hasMatchingTag) return false;
      }

      // Timing filter
      if (filters.timing?.length) {
        if (!filters.timing.includes(event.timing)) return false;
      }

      // Logistics focus filter (unclassified events are hidden once a level is picked)
      if (filters.focus?.length) {
        if (!event.focus || !filters.focus.includes(event.focus)) return false;
      }

      return true;
    });
  }, [events, filters]);

  // Sort events by start date
  const sortedEvents = useMemo(() => {
    return [...filteredEvents].sort(
      (a, b) => new Date(a.start_date).getTime() - new Date(b.start_date).getTime()
    );
  }, [filteredEvents]);

  const handleEventClick = (event: Event) => {
    setSelectedEvent(event);
    onEventSelect?.(event);
  };

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <p className="text-text-muted text-sm">
            Showing <span className="font-medium text-text-primary">{sortedEvents.length}</span> of{' '}
            <span className="font-medium text-text-primary">{events.length}</span> events
          </p>
        </div>

        {/* View Mode Toggle */}
        <div className="flex items-center gap-0.5 bg-black/[0.05] dark:bg-white/10 rounded-full p-1">
          <ViewModeButton
            icon={<LayoutGrid className="w-4 h-4" />}
            isActive={viewMode === 'grid'}
            onClick={() => setViewMode('grid')}
            label="Grid view"
          />
          <ViewModeButton
            icon={<List className="w-4 h-4" />}
            isActive={viewMode === 'list'}
            onClick={() => setViewMode('list')}
            label="List view"
          />
          <ViewModeButton
            icon={<Calendar className="w-4 h-4" />}
            isActive={viewMode === 'calendar'}
            onClick={() => setViewMode('calendar')}
            label="Calendar view"
          />
        </div>
      </div>

      {/* Events Display */}
      {sortedEvents.length === 0 ? (
        <div className="text-center py-16">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-border/50 flex items-center justify-center">
            <Calendar className="w-8 h-8 text-text-muted" />
          </div>
          <h3 className="font-heading font-semibold text-text-primary mb-2">
            No events found
          </h3>
          <p className="text-text-muted">
            Try adjusting your filters to see more events.
          </p>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
          {sortedEvents.map((event) => (
            <EventCardWithCalendar key={event.id} event={event} onSelect={handleEventClick} />
          ))}
        </div>
      ) : viewMode === 'list' ? (
        <div className="space-y-3">
          {sortedEvents.map((event) => (
            <EventCardWithCalendar key={event.id} event={event} onSelect={handleEventClick} />
          ))}
        </div>
      ) : (
        <CalendarGrid
          events={sortedEvents}
          onEventClick={handleEventClick}
        />
      )}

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

interface ViewModeButtonProps {
  icon: React.ReactNode;
  isActive: boolean;
  onClick: () => void;
  label: string;
}

function ViewModeButton({ icon, isActive, onClick, label }: ViewModeButtonProps) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'px-3 py-1.5 rounded-full transition-all duration-200 cursor-pointer',
        isActive
          ? 'bg-surface text-text-primary shadow-sm'
          : 'text-text-muted hover:text-text-primary'
      )}
      aria-label={label}
      aria-pressed={isActive}
    >
      {icon}
    </button>
  );
}
