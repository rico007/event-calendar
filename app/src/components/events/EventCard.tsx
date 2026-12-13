'use client';

import { Calendar, MapPin, ExternalLink } from 'lucide-react';
import { cn, formatDateRange, truncate } from '@/lib/utils';
import { Event, getCategoryColor } from '@/lib/types';
import { FocusBadge } from './FocusBadge';
import { DateTile } from './DateTile';

interface EventCardProps {
  event: Event;
  onSelect?: (event: Event) => void;
  isSelected?: boolean;
}

export function EventCard({ event, onSelect, isSelected }: EventCardProps) {
  const categoryColor = getCategoryColor(event.industry);
  const dateRange = formatDateRange(event.start_date, event.end_date);
  const logoUrl = event.focus_area; // Logo URL stored in focus_area
  const tags = event.target_group?.split(', ').filter(Boolean) || []; // Tags stored in target_group

  // Get summary (first part of description before "Tags:")
  const summary = event.description?.split('\n\nTags:')[0] || '';

  return (
    <article
      onClick={() => onSelect?.(event)}
      className={cn(
        'lift group relative bg-surface rounded-[22px] p-6 cursor-pointer shadow-sm ring-1 ring-black/[0.04] dark:ring-white/[0.06]',
        isSelected && 'ring-2 ring-primary'
      )}
    >
      {/* Header with Logo */}
      <div className="flex items-start gap-4">
        <DateTile startDate={event.start_date} logoUrl={logoUrl} alt={`${event.name} logo`} />

        {/* Content */}
        <div className="flex-1 min-w-0">
          <h3 className="font-heading font-semibold text-text-primary text-[17px] leading-snug tracking-tight mb-1 pr-14 group-hover:text-primary transition-colors">
            {event.name}
          </h3>

          {/* Location */}
          <div className="flex items-center gap-1.5 text-text-muted text-sm mb-2">
            <MapPin className="w-4 h-4 flex-shrink-0" />
            <span className="truncate">{event.location}, {event.country}</span>
          </div>

          {/* Tags */}
          <div className="flex flex-wrap gap-1.5 mb-3">
            <FocusBadge focus={event.focus} />
            {tags.slice(0, 3).map((tag) => (
              <span
                key={tag}
                className={cn(
                  "inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium",
                  tag === 'Potential customer event'
                    ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400'
                    : 'bg-background text-text-muted'
                )}
              >
                {tag}
              </span>
            ))}
            {tags.length > 3 && (
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-background text-text-muted">
                +{tags.length - 3}
              </span>
            )}
          </div>

          {/* Summary */}
          {summary && (
            <p className="text-text-muted text-sm line-clamp-2 mb-3">
              {truncate(summary, 120)}
            </p>
          )}

          {/* Footer */}
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-1 text-text-muted">
              <Calendar className="w-4 h-4" />
              <span>{dateRange}</span>
            </div>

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

      {/* Timing Badge */}
      <div
        className={cn(
          'absolute top-5 right-5 px-2 py-0.5 rounded-full text-[11px] font-medium',
          event.timing === 'Future'
            ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
            : 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400'
        )}
      >
        {event.timing}
      </div>
    </article>
  );
}
