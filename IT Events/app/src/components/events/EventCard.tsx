'use client';

import { useState } from 'react';
import { Calendar, MapPin, ExternalLink } from 'lucide-react';
import { cn, formatDateRange, truncate } from '@/lib/utils';
import { Event, getCategoryColor } from '@/lib/types';

interface EventCardProps {
  event: Event;
  onSelect?: (event: Event) => void;
  isSelected?: boolean;
}

export function EventCard({ event, onSelect, isSelected }: EventCardProps) {
  const [logoError, setLogoError] = useState(false);
  const categoryColor = getCategoryColor(event.industry);
  const dateRange = formatDateRange(event.start_date, event.end_date);
  const logoUrl = event.focus_area; // Logo URL stored in focus_area
  const tags = event.target_group?.split(', ').filter(Boolean) || []; // Tags stored in target_group

  // Get summary (first part of description before "Tags:")
  const summary = event.description?.split('\n\nTags:')[0] || '';

  const showLogo = logoUrl && !logoError;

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
      {/* Header with Logo */}
      <div className="flex items-start gap-4">
        {/* Logo or Date Badge */}
        <div className="flex-shrink-0">
          {showLogo ? (
            <div className="w-16 h-16 rounded-lg bg-white border border-border flex items-center justify-center overflow-hidden p-1.5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={logoUrl}
                alt={`${event.name} logo`}
                className="w-full h-full object-contain"
                referrerPolicy="no-referrer"
                onError={() => setLogoError(true)}
              />
            </div>
          ) : (
            <div
              className="w-16 h-16 rounded-lg flex flex-col items-center justify-center text-white font-heading"
              style={{ backgroundColor: categoryColor }}
            >
              <span className="text-xs uppercase opacity-90">
                {new Date(event.start_date).toLocaleDateString('en-US', { month: 'short' })}
              </span>
              <span className="text-xl font-bold leading-tight">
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
            <span className="truncate">{event.location}, {event.country}</span>
          </div>

          {/* Tags */}
          <div className="flex flex-wrap gap-1.5 mb-3">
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
            {tags.slice(0, 2).map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-border text-text-muted"
              >
                {tag}
              </span>
            ))}
            {tags.length > 2 && (
              <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-border text-text-muted">
                +{tags.length - 2}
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
          'absolute top-3 right-3 px-2 py-0.5 rounded text-xs font-medium',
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
