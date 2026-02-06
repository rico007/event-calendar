'use client';

import {
  Calendar,
  MapPin,
  ExternalLink,
  X,
  Tag,
  Building,
  Globe,
  Users,
  Target,
  Briefcase,
  Clock,
  DollarSign,
  MessageSquare,
  Shield,
  Monitor,
} from 'lucide-react';
import { Event, getCategoryColor } from '@/lib/types';
import { formatDateRange } from '@/lib/utils';

interface EventDetailModalProps {
  event: Event;
  onClose: () => void;
  showRemoveButton?: boolean;
  onRemove?: () => void;
}

export function EventDetailModal({ event, onClose, showRemoveButton, onRemove }: EventDetailModalProps) {
  const categoryColor = getCategoryColor(event.industry);
  const dateRange = formatDateRange(event.start_date, event.end_date);
  const logoUrl = event.focus_area; // Logo stored in focus_area
  const tags = event.target_group?.split(', ').filter(Boolean) || [];
  const aliases = event.characteristic?.split(', ').filter(Boolean) || [];
  // Get clean summary (first part before "Tags:")
  const summary = event.description?.split('\n\nTags:')[0] || '';

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50"
      onClick={onClose}
    >
      <div
        className="bg-surface rounded-xl border border-border max-w-2xl w-full max-h-[85vh] overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header with color accent */}
        <div
          className="p-6 border-b border-border"
          style={{ borderTopWidth: '4px', borderTopColor: categoryColor }}
        >
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1">
              <div className="flex flex-wrap gap-2 mb-3">
                <span
                  className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium text-white"
                  style={{ backgroundColor: categoryColor }}
                >
                  {event.industry}
                </span>
                {event.segment && (
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${
                      event.segment === 'Security'
                        ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                        : 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'
                    }`}
                  >
                    {event.segment === 'Security' ? <Shield className="w-3 h-3" /> : <Monitor className="w-3 h-3" />}
                    {event.segment}
                  </span>
                )}
                {event.characteristic && (
                  <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-border text-text-muted">
                    {event.characteristic}
                  </span>
                )}
                <span
                  className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${
                    event.timing === 'Future'
                      ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                      : 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400'
                  }`}
                >
                  {event.timing}
                </span>
              </div>
              <h2 className="font-heading text-2xl font-bold text-text-primary mb-2">
                {event.name}
              </h2>
              <div className="flex flex-wrap items-center gap-4 text-text-muted">
                <div className="flex items-center gap-1.5">
                  <Calendar className="w-4 h-4" />
                  <span>{dateRange}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <MapPin className="w-4 h-4" />
                  <span>{event.location}</span>
                </div>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 text-text-muted hover:text-text-primary hover:bg-border/50 rounded-lg transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Logo */}
          {logoUrl && (
            <div className="flex justify-center">
              <img
                src={logoUrl}
                alt={`${event.name} logo`}
                className="max-h-24 max-w-[200px] object-contain"
                onError={(e) => {
                  (e.target as HTMLImageElement).style.display = 'none';
                }}
              />
            </div>
          )}

          {/* Summary/Description */}
          {summary && (
            <div>
              <h3 className="font-heading font-semibold text-text-primary mb-2">About</h3>
              <p className="text-text-muted leading-relaxed">{summary}</p>
            </div>
          )}

          {/* Tags */}
          {tags.length > 0 && (
            <div>
              <h3 className="font-heading font-semibold text-text-primary mb-3 flex items-center gap-2">
                <Tag className="w-4 h-4" />
                Tags
              </h3>
              <div className="flex flex-wrap gap-2">
                {tags.map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-border text-text-muted"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Aliases */}
          {aliases.length > 0 && (
            <div>
              <h3 className="font-heading font-semibold text-text-primary mb-2">Also known as</h3>
              <p className="text-text-muted">{aliases.join(', ')}</p>
            </div>
          )}

          {/* Key Details Grid */}
          <div className="grid gap-4 sm:grid-cols-2">
            {/* Country */}
            <DetailItem
              icon={<Building className="w-4 h-4" />}
              label="Country"
              value={event.country}
            />

            {/* Visitors */}
            {event.visitor_count && (
              <DetailItem
                icon={<Users className="w-4 h-4" />}
                label="Expected Visitors"
                value={event.visitor_count}
              />
            )}

            {/* Goal */}
            {event.goal && (
              <DetailItem
                icon={<Briefcase className="w-4 h-4" />}
                label="Goal"
                value={event.goal}
              />
            )}
          </div>

          {/* Cost Information */}
          {(event.cost_participants || event.cost_booth) && (
            <div>
              <h3 className="font-heading font-semibold text-text-primary mb-3">Cost Information</h3>
              <div className="grid gap-3 sm:grid-cols-2">
                {event.cost_participants && (
                  <div className="p-3 bg-background rounded-lg border border-border">
                    <div className="flex items-center gap-2 text-text-muted mb-1">
                      <DollarSign className="w-4 h-4" />
                      <span className="text-sm font-medium">Participant Cost</span>
                    </div>
                    <p className="text-text-primary">{event.cost_participants}</p>
                  </div>
                )}
                {event.cost_booth && (
                  <div className="p-3 bg-background rounded-lg border border-border">
                    <div className="flex items-center gap-2 text-text-muted mb-1">
                      <DollarSign className="w-4 h-4" />
                      <span className="text-sm font-medium">Booth Cost</span>
                    </div>
                    <p className="text-text-primary">{event.cost_booth}</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Comments */}
          {event.comment && (
            <div>
              <h3 className="font-heading font-semibold text-text-primary mb-2 flex items-center gap-2">
                <MessageSquare className="w-4 h-4" />
                Additional Notes
              </h3>
              <p className="text-text-muted leading-relaxed bg-background p-3 rounded-lg border border-border">
                {event.comment}
              </p>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-border bg-background flex flex-wrap gap-3">
          {event.website_url && (
            <a
              href={event.website_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 bg-primary hover:bg-primary-hover text-white font-medium rounded-lg transition-colors cursor-pointer"
            >
              <ExternalLink className="w-4 h-4" />
              Visit Website
            </a>
          )}
          {showRemoveButton && onRemove && (
            <button
              onClick={onRemove}
              className="inline-flex items-center gap-2 px-4 py-2 bg-red-100 hover:bg-red-200 text-red-600 font-medium rounded-lg transition-colors cursor-pointer dark:bg-red-900/30 dark:hover:bg-red-900/50 dark:text-red-400"
            >
              Remove from Calendar
            </button>
          )}
          <button
            onClick={onClose}
            className="ml-auto px-4 py-2 text-text-muted hover:text-text-primary hover:bg-border/50 font-medium rounded-lg transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

interface DetailItemProps {
  icon: React.ReactNode;
  label: string;
  value: string;
}

function DetailItem({ icon, label, value }: DetailItemProps) {
  return (
    <div className="flex items-start gap-3">
      <div className="p-2 bg-border/50 rounded-lg text-text-muted">
        {icon}
      </div>
      <div>
        <p className="text-xs text-text-muted uppercase tracking-wide">{label}</p>
        <p className="text-text-primary">{value}</p>
      </div>
    </div>
  );
}
