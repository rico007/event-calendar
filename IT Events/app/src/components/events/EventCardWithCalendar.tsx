'use client';

import { useState } from 'react';
import { Calendar, MapPin, Users, ExternalLink, Plus, Check, Loader2 } from 'lucide-react';
import { cn, formatDateRange, formatVisitorCount, truncate } from '@/lib/utils';
import { Event, getCategoryColor } from '@/lib/types';
import { useCalendar } from '@/context/CalendarContext';

interface EventCardWithCalendarProps {
  event: Event;
  onSelect?: (event: Event) => void;
  isSelected?: boolean;
}

export function EventCardWithCalendar({ event, onSelect, isSelected }: EventCardWithCalendarProps) {
  const { isEventInCalendar, addEvent, removeEvent } = useCalendar();
  const [isUpdating, setIsUpdating] = useState(false);

  const categoryColor = getCategoryColor(event.industry);
  const visitorCount = formatVisitorCount(event.visitor_count);
  const dateRange = formatDateRange(event.start_date, event.end_date);
  const inCalendar = isEventInCalendar(event.id);

  const handleCalendarToggle = async (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsUpdating(true);

    if (inCalendar) {
      await removeEvent(event.id);
    } else {
      await addEvent(event.id);
    }

    setIsUpdating(false);
  };

  return (
    <article
      onClick={() => onSelect?.(event)}
      className={cn(
        'group relative bg-surface rounded-xl border border-border p-5 cursor-pointer',
        'hover:shadow-lg hover:border-border-hover transition-all duration-200 ease-out',
        isSelected && 'ring-2 ring-primary border-primary'
      )}
      style={{
        borderLeftWidth: '4px',
        borderLeftColor: categoryColor,
      }}
    >
      {/* Logo or Date Badge */}
      <div className="flex items-start gap-4">
        <div className="flex-shrink-0">
          {event.focus_area ? (
            <div className="w-14 h-14 rounded-lg bg-white border border-border flex items-center justify-center p-1">
              <img
                src={event.focus_area}
                alt={`${event.name} logo`}
                className="max-w-full max-h-full object-contain"
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  target.style.display = 'none';
                  target.parentElement!.innerHTML = `
                    <div class="w-full h-full flex flex-col items-center justify-center text-white font-heading rounded-lg" style="background-color: ${categoryColor}">
                      <span class="text-xs uppercase opacity-90">${new Date(event.start_date).toLocaleDateString('en-US', { month: 'short' })}</span>
                      <span class="text-lg font-bold leading-tight">${new Date(event.start_date).getDate()}</span>
                    </div>
                  `;
                }}
              />
            </div>
          ) : (
            <div
              className="w-14 h-14 rounded-lg flex flex-col items-center justify-center text-white font-heading"
              style={{ backgroundColor: categoryColor }}
            >
              <span className="text-xs uppercase opacity-90">
                {new Date(event.start_date).toLocaleDateString('en-US', { month: 'short' })}
              </span>
              <span className="text-lg font-bold leading-tight">
                {new Date(event.start_date).getDate()}
              </span>
            </div>
          )}
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <h3 className="font-heading font-semibold text-text-primary text-lg leading-tight mb-1 group-hover:text-primary transition-colors">
            {event.name}
          </h3>

          {/* Location */}
          <div className="flex items-center gap-1.5 text-text-muted text-sm mb-2">
            <MapPin className="w-4 h-4 flex-shrink-0" />
            <span className="truncate">{event.location}</span>
          </div>

          {/* Tags */}
          <div className="flex flex-wrap gap-2 mb-3">
            <span
              className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium text-white"
              style={{ backgroundColor: categoryColor }}
            >
              {event.industry}
            </span>
            {event.segment && (
              <span
                className={cn(
                  "inline-flex items-center px-2 py-0.5 rounded text-xs font-medium",
                  event.segment === 'Security'
                    ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                    : 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'
                )}
              >
                {event.segment}
              </span>
            )}
            {event.characteristic && (
              <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-border text-text-muted">
                {event.characteristic}
              </span>
            )}
          </div>

          {/* Description */}
          {event.description && (
            <p className="text-text-muted text-sm line-clamp-2 mb-3">
              {truncate(event.description, 150)}
            </p>
          )}

          {/* Footer */}
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-1 text-text-muted">
              <Calendar className="w-4 h-4" />
              <span>{dateRange}</span>
            </div>

            <div className="flex items-center gap-3">
              {visitorCount && (
                <div className="flex items-center gap-1 text-text-muted">
                  <Users className="w-4 h-4" />
                  <span>{visitorCount}</span>
                </div>
              )}

              {event.website_url && (
                <a
                  href={event.website_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="text-primary hover:text-primary-hover transition-colors cursor-pointer"
                  aria-label={`Visit ${event.name} website`}
                >
                  <ExternalLink className="w-4 h-4" />
                </a>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Add to Calendar Button */}
      <button
        onClick={handleCalendarToggle}
        disabled={isUpdating}
        className={cn(
          'absolute top-3 right-3 p-2 rounded-lg transition-all cursor-pointer',
          inCalendar
            ? 'bg-green-100 text-green-600 hover:bg-green-200 dark:bg-green-900/30 dark:text-green-400 dark:hover:bg-green-900/50'
            : 'bg-border/50 text-text-muted hover:bg-primary hover:text-white'
        )}
        aria-label={inCalendar ? 'Remove from calendar' : 'Add to calendar'}
      >
        {isUpdating ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : inCalendar ? (
          <Check className="w-4 h-4" />
        ) : (
          <Plus className="w-4 h-4" />
        )}
      </button>
    </article>
  );
}
