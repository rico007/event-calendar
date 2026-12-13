'use client';

import { useState, useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import { EventFilters } from '@/components/events/EventFilters';
import { EventGrid } from '@/components/events/EventGrid';
import { Event, EventFilters as FilterType } from '@/lib/types';
import { getEvents, getIndustries, getCountries, getTags } from '@/lib/api';

export default function EventsPage() {
  const [events, setEvents] = useState<Event[]>([]);
  const [industries, setIndustries] = useState<string[]>([]);
  const [tags, setTags] = useState<string[]>([]);
  const [countries, setCountries] = useState<string[]>([]);
  const [segments, setSegments] = useState<string[]>([]);
  // Start on upcoming events; "Clear all" or unticking shows past events too.
  const [filters, setFilters] = useState<FilterType>({ timing: ['Future'] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      try {
        const [eventsData, industriesData, tagsData, countriesData] = await Promise.all([
          getEvents(),
          getIndustries(),
          getTags(),
          getCountries(),
        ]);
        setEvents(eventsData);
        setIndustries(industriesData);
        setTags(tagsData);
        setCountries(countriesData);
        // IT/Security segments, taken from the loaded events.
        setSegments(
          [...new Set(eventsData.map((e) => e.segment).filter((s): s is string => Boolean(s)))].sort()
        );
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
      <div className="pt-14 pb-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <h1 className="display text-5xl sm:text-6xl text-text-primary">Events.</h1>
          <p className="mt-3 text-lg text-text-muted">
            IT, cybersecurity, cloud and AI events across Europe.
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
                countries={countries}
                segments={segments}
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
