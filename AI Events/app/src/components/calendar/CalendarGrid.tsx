'use client';

import { useState, useMemo, useEffect } from 'react';
import {
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  format,
  isSameMonth,
  isSameDay,
  addMonths,
  subMonths,
  parseISO,
  isWithinInterval,
} from 'date-fns';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Event, getCategoryColor } from '@/lib/types';

interface CalendarGridProps {
  events: Event[];
  onDateSelect?: (date: Date, events: Event[]) => void;
  onEventClick?: (event: Event) => void;
}

export function CalendarGrid({ events, onDateSelect, onEventClick }: CalendarGridProps) {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [hasInitialized, setHasInitialized] = useState(false);

  // Set calendar to first event's month when events load
  useEffect(() => {
    if (!hasInitialized && events.length > 0) {
      const sortedEvents = [...events].sort(
        (a, b) => new Date(a.start_date).getTime() - new Date(b.start_date).getTime()
      );
      setCurrentMonth(parseISO(sortedEvents[0].start_date));
      setHasInitialized(true);
    }
  }, [events, hasInitialized]);

  const calendarDays = useMemo(() => {
    const monthStart = startOfMonth(currentMonth);
    const monthEnd = endOfMonth(currentMonth);
    const calendarStart = startOfWeek(monthStart, { weekStartsOn: 1 }); // Monday
    const calendarEnd = endOfWeek(monthEnd, { weekStartsOn: 1 });

    return eachDayOfInterval({ start: calendarStart, end: calendarEnd });
  }, [currentMonth]);

  const getEventsForDay = (day: Date): Event[] => {
    return events.filter((event) => {
      const startDate = parseISO(event.start_date);
      const endDate = parseISO(event.end_date);
      return isWithinInterval(day, { start: startDate, end: endDate }) ||
             isSameDay(day, startDate) ||
             isSameDay(day, endDate);
    });
  };

  const handlePrevMonth = () => setCurrentMonth(subMonths(currentMonth, 1));
  const handleNextMonth = () => setCurrentMonth(addMonths(currentMonth, 1));
  const handleToday = () => setCurrentMonth(new Date());

  const weekDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  return (
    <div className="bg-surface rounded-xl border border-border overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-border">
        <h2 className="font-heading font-semibold text-lg text-text-primary">
          {format(currentMonth, 'MMMM yyyy')}
        </h2>
        <div className="flex items-center gap-2">
          <button
            onClick={handleToday}
            className="px-3 py-1.5 text-sm font-medium text-text-muted hover:text-text-primary hover:bg-border/50 rounded-lg transition-colors cursor-pointer"
          >
            Today
          </button>
          <button
            onClick={handlePrevMonth}
            className="p-2 text-text-muted hover:text-text-primary hover:bg-border/50 rounded-lg transition-colors cursor-pointer"
            aria-label="Previous month"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            onClick={handleNextMonth}
            className="p-2 text-text-muted hover:text-text-primary hover:bg-border/50 rounded-lg transition-colors cursor-pointer"
            aria-label="Next month"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Week day headers */}
      <div className="grid grid-cols-7 border-b border-border">
        {weekDays.map((day) => (
          <div
            key={day}
            className="p-2 text-center text-sm font-medium text-text-muted bg-background"
          >
            {day}
          </div>
        ))}
      </div>

      {/* Calendar grid */}
      <div className="grid grid-cols-7">
        {calendarDays.map((day, index) => {
          const dayEvents = getEventsForDay(day);
          const isCurrentMonth = isSameMonth(day, currentMonth);
          const isToday = isSameDay(day, new Date());

          return (
            <div
              key={day.toISOString()}
              onClick={() => onDateSelect?.(day, dayEvents)}
              className={cn(
                'min-h-24 p-1 border-b border-r border-border cursor-pointer hover:bg-border/30 transition-colors',
                !isCurrentMonth && 'bg-background/50',
                index % 7 === 6 && 'border-r-0',
                index >= calendarDays.length - 7 && 'border-b-0'
              )}
            >
              {/* Day number */}
              <div
                className={cn(
                  'w-7 h-7 flex items-center justify-center rounded-full text-sm mb-1',
                  isToday && 'bg-primary text-white font-semibold',
                  !isToday && isCurrentMonth && 'text-text-primary',
                  !isToday && !isCurrentMonth && 'text-text-muted'
                )}
              >
                {format(day, 'd')}
              </div>

              {/* Events */}
              <div className="space-y-0.5 relative z-10">
                {dayEvents.slice(0, 3).map((event) => (
                  <button
                    key={event.id}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      e.preventDefault();
                      onEventClick?.(event);
                    }}
                    className="w-full text-left px-1.5 py-1 text-xs rounded truncate text-white cursor-pointer hover:opacity-80 hover:scale-[1.02] transition-all active:scale-95"
                    style={{ backgroundColor: getCategoryColor(event.industry) }}
                    title={`Click to view: ${event.name}`}
                  >
                    {event.name}
                  </button>
                ))}
                {dayEvents.length > 3 && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      // Show first hidden event on click
                      if (dayEvents[3]) onEventClick?.(dayEvents[3]);
                    }}
                    className="text-xs text-text-muted px-1.5 hover:text-primary cursor-pointer"
                  >
                    +{dayEvents.length - 3} more
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
