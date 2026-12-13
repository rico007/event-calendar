'use client';

import { useState } from 'react';
import { Search, Filter, X, ChevronDown, ChevronUp } from 'lucide-react';
import { cn } from '@/lib/utils';
import { EventFilters as FilterType } from '@/lib/types';

interface EventFiltersProps {
  filters: FilterType;
  onFiltersChange: (filters: FilterType) => void;
  industries: string[];
  tags?: string[];
  countries: string[];
  /** IT/Security segments (IT calendar only). */
  segments?: string[];
  className?: string;
}

export function EventFilters({
  filters,
  onFiltersChange,
  industries,
  tags = [],
  countries,
  segments = [],
  className,
}: EventFiltersProps) {
  const [expandedSections, setExpandedSections] = useState({
    country: true,
    segment: true,
    tags: true,
    timing: true,
  });

  const toggleSection = (section: keyof typeof expandedSections) => {
    setExpandedSections((prev) => ({ ...prev, [section]: !prev[section] }));
  };

  const updateFilter = <K extends keyof FilterType>(key: K, value: FilterType[K]) => {
    onFiltersChange({ ...filters, [key]: value });
  };

  const toggleArrayFilter = (
    key: 'countries' | 'industries' | 'timing' | 'segments',
    value: string
  ) => {
    const current = (filters[key] || []) as string[];
    const updated = current.includes(value)
      ? current.filter((v) => v !== value)
      : [...current, value];
    updateFilter(key, updated.length > 0 ? updated : undefined);
  };

  const clearFilters = () => {
    onFiltersChange({});
  };

  const hasActiveFilters =
    filters.search ||
    filters.countries?.length ||
    filters.segments?.length ||
    filters.industries?.length ||
    filters.timing?.length;

  return (
    <aside className={cn('bg-surface rounded-[22px] p-5 shadow-sm ring-1 ring-black/[0.04] dark:ring-white/[0.06]', className)}>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Filter className="w-5 h-5 text-text-muted" />
          <h2 className="font-heading font-semibold text-text-primary">Filters</h2>
        </div>
        {hasActiveFilters && (
          <button
            onClick={clearFilters}
            className="text-sm text-primary hover:text-primary-hover transition-colors cursor-pointer"
          >
            Clear all
          </button>
        )}
      </div>

      {/* Search */}
      <div className="relative mb-6">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
        <input
          type="text"
          placeholder="Search events..."
          value={filters.search || ''}
          onChange={(e) => updateFilter('search', e.target.value || undefined)}
          className="w-full pl-10 pr-4 py-2 bg-background border border-transparent rounded-full text-text-primary placeholder-text-muted focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
        />
        {filters.search && (
          <button
            onClick={() => updateFilter('search', undefined)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-primary cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Country Filter */}
      <FilterSection
        title="Country"
        isExpanded={expandedSections.country}
        onToggle={() => toggleSection('country')}
      >
        <div className="space-y-2">
          {countries.map((country) => (
            <label
              key={country}
              className="flex items-center gap-2 cursor-pointer group"
            >
              <input
                type="checkbox"
                checked={filters.countries?.includes(country) || false}
                onChange={() => toggleArrayFilter('countries', country)}
                className="w-4 h-4 rounded border-border text-primary focus:ring-primary focus:ring-offset-0 cursor-pointer"
              />
              <span className="text-sm text-text-muted group-hover:text-text-primary transition-colors">
                {country}
              </span>
            </label>
          ))}
        </div>
      </FilterSection>

      {/* Segment Filter (IT / Security) */}
      {segments.length > 0 && (
        <FilterSection
          title="Segment"
          isExpanded={expandedSections.segment}
          onToggle={() => toggleSection('segment')}
        >
          <div className="space-y-2">
            {segments.map((segment) => (
              <label key={segment} className="flex items-center gap-2 cursor-pointer group">
                <input
                  type="checkbox"
                  checked={filters.segments?.includes(segment) || false}
                  onChange={() => toggleArrayFilter('segments', segment)}
                  className="w-4 h-4 rounded border-border text-primary focus:ring-primary focus:ring-offset-0 cursor-pointer"
                />
                <span className="text-sm text-text-muted group-hover:text-text-primary transition-colors">
                  {segment}
                </span>
              </label>
            ))}
          </div>
        </FilterSection>
      )}

      {/* Tags Filter */}
      <FilterSection
        title="Tags"
        isExpanded={expandedSections.tags}
        onToggle={() => toggleSection('tags')}
      >
        <div className="space-y-2 max-h-64 overflow-y-auto">
          {tags.map((tag) => (
            <label
              key={tag}
              className="flex items-center gap-2 cursor-pointer group"
            >
              <input
                type="checkbox"
                checked={filters.industries?.includes(tag) || false}
                onChange={() => toggleArrayFilter('industries', tag)}
                className="w-4 h-4 rounded border-border text-primary focus:ring-primary focus:ring-offset-0 cursor-pointer"
              />
              <span className={cn(
                "text-sm group-hover:text-text-primary transition-colors truncate",
                tag === 'Potential customer event'
                  ? 'text-amber-600 dark:text-amber-400 font-medium'
                  : 'text-text-muted'
              )}>
                {tag}
              </span>
            </label>
          ))}
        </div>
      </FilterSection>

      {/* Timing Filter */}
      <FilterSection
        title="Timing"
        isExpanded={expandedSections.timing}
        onToggle={() => toggleSection('timing')}
      >
        <div className="space-y-2">
          {['Future', 'Past'].map((timing) => (
            <label
              key={timing}
              className="flex items-center gap-2 cursor-pointer group"
            >
              <input
                type="checkbox"
                checked={filters.timing?.includes(timing as 'Future' | 'Past') || false}
                onChange={() => toggleArrayFilter('timing', timing)}
                className="w-4 h-4 rounded border-border text-primary focus:ring-primary focus:ring-offset-0 cursor-pointer"
              />
              <span className="text-sm text-text-muted group-hover:text-text-primary transition-colors">
                {timing === 'Future' ? 'Upcoming Events' : 'Past Events'}
              </span>
            </label>
          ))}
        </div>
      </FilterSection>
    </aside>
  );
}

interface FilterSectionProps {
  title: string;
  isExpanded: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}

function FilterSection({ title, isExpanded, onToggle, children }: FilterSectionProps) {
  return (
    <div className="border-t border-border pt-4 mt-4">
      <button
        onClick={onToggle}
        className="flex items-center justify-between w-full text-left cursor-pointer group py-1 -my-1 rounded hover:bg-border/30 transition-colors"
      >
        <h3 className="font-medium text-text-primary group-hover:text-primary transition-colors">
          {title}
        </h3>
        <div className={cn(
          "p-1 rounded transition-all duration-200",
          isExpanded ? "rotate-0" : "rotate-180"
        )}>
          <ChevronUp className="w-4 h-4 text-text-muted group-hover:text-primary transition-colors" />
        </div>
      </button>
      <div
        className={cn(
          "overflow-hidden transition-all duration-200 ease-in-out",
          isExpanded ? "max-h-96 opacity-100 mt-3" : "max-h-0 opacity-0 mt-0"
        )}
      >
        {children}
      </div>
    </div>
  );
}
