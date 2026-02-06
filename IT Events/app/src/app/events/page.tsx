'use client';

import { useState, useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import { EventFilters } from '@/components/events/EventFilters';
import { EventGrid } from '@/components/events/EventGrid';
import { Event, EventFilters as FilterType } from '@/lib/types';
import { getEvents, getIndustries, getCountries, getTags, getSegments } from '@/lib/api';

export default function EventsPage() {
  const [events, setEvents] = useState<Event[]>([]);
  const [industries, setIndustries] = useState<string[]>([]);
  const [tags, setTags] = useState<string[]>([]);
  const [segments, setSegments] = useState<string[]>([]);
  const [countries, setCountries] = useState<string[]>([]);
  const [filters, setFilters] = useState<FilterType>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      try {
        const [eventsData, industriesData, tagsData, segmentsData, countriesData] = await Promise.all([
          getEvents(),
          getIndustries(),
          getTags(),
          getSegments(),
          getCountries(),
        ]);
        setEvents(eventsData);
        setIndustries(industriesData);
        setTags(tagsData);
        setSegments(segmentsData);
        setCountries(countriesData);
      } catch (error) {
        console.error('Error loading data:', error);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin text-primary mx-auto mb-4" />
          <p className="text-text-muted">Loading events...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-16">
      {/* Page Header */}
      <div className="bg-surface border-b border-border py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <h1 className="font-heading text-3xl font-bold text-text-primary mb-2">
            Browse Events
          </h1>
          <p className="text-text-muted">
            Discover IT, cybersecurity, cloud, and AI events across Europe
          </p>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar Filters */}
          <div className="w-full lg:w-72 flex-shrink-0">
            <div className="lg:sticky lg:top-28">
              <EventFilters
                filters={filters}
                onFiltersChange={setFilters}
                industries={industries}
                tags={tags}
                segments={segments}
                countries={countries}
              />
            </div>
          </div>

          {/* Event Grid */}
          <div className="flex-1">
            <EventGrid
              events={events}
              filters={filters}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
