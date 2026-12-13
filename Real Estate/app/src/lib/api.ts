/**
 * API functions for fetching data from Supabase
 */

import { supabase } from './supabase';
import { Event } from './types';

/** The calendar year the site presents (home page figures, title). Update at each year change. */
export const CALENDAR_YEAR = 2027;

/** Today's date as YYYY-MM-DD (local time), used to tell past from upcoming events. */
function todayIso(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/**
 * Set `timing` from the event's end date instead of trusting the stored value,
 * which goes stale as events pass.
 */
function withTiming(event: Event): Event {
  return { ...event, timing: event.end_date < todayIso() ? 'Past' : 'Future' };
}

/**
 * Fetch all events from the database
 */
export async function getEvents(): Promise<Event[]> {
  const { data, error } = await supabase
    .from('realestate_events')
    .select('*')
    .order('start_date', { ascending: true });

  if (error) {
    console.error('Error fetching events:', error);
    return [];
  }

  return (data || []).map(withTiming);
}

/**
 * Fetch upcoming events: those that have not ended yet, soonest first.
 */
export async function getUpcomingEvents(limit?: number): Promise<Event[]> {
  let query = supabase
    .from('realestate_events')
    .select('*')
    .gte('end_date', todayIso())
    .order('start_date', { ascending: true });

  if (limit) {
    query = query.limit(limit);
  }

  const { data, error } = await query;

  if (error) {
    console.error('Error fetching upcoming events:', error);
    return [];
  }

  return (data || []).map(withTiming);
}

/**
 * Fetch a single event by ID
 */
export async function getEventById(id: string): Promise<Event | null> {
  const { data, error } = await supabase
    .from('realestate_events')
    .select('*')
    .eq('id', id)
    .single();

  if (error) {
    console.error('Error fetching event:', error);
    return null;
  }

  return data ? withTiming(data) : null;
}

/**
 * Get unique industries from all events
 */
export async function getIndustries(): Promise<string[]> {
  const { data, error } = await supabase
    .from('realestate_events')
    .select('industry');

  if (error) {
    console.error('Error fetching industries:', error);
    return [];
  }

  const industries = [...new Set(data?.map((e) => e.industry).filter(Boolean))];
  return industries.sort();
}

/**
 * Get unique tags from all events (stored in target_group as comma-separated)
 */
export async function getTags(): Promise<string[]> {
  const { data, error } = await supabase
    .from('realestate_events')
    .select('target_group');

  if (error) {
    console.error('Error fetching tags:', error);
    return [];
  }

  const allTags = new Set<string>();
  data?.forEach((e) => {
    if (e.target_group) {
      e.target_group.split(', ').forEach((tag: string) => {
        if (tag.trim()) allTags.add(tag.trim());
      });
    }
  });

  return Array.from(allTags).sort();
}

/**
 * Get unique countries from all events
 */
export async function getCountries(): Promise<string[]> {
  const { data, error } = await supabase
    .from('realestate_events')
    .select('country');

  if (error) {
    console.error('Error fetching countries:', error);
    return [];
  }

  const countries = [...new Set(data?.map((e) => e.country).filter(Boolean))];
  return countries.sort();
}

/**
 * Home page figures: number of events, countries and industries for events
 * starting in CALENDAR_YEAR.
 */
export async function getEventStats(): Promise<{
  totalEvents: number;
  totalCountries: number;
  totalIndustries: number;
}> {
  // Only events starting in the presented calendar year count towards the figures.
  const { data, error } = await supabase
    .from('realestate_events')
    .select('country, industry')
    .gte('start_date', `${CALENDAR_YEAR}-01-01`)
    .lte('start_date', `${CALENDAR_YEAR}-12-31`);

  if (error) {
    console.error('Error fetching event stats:', error);
    return { totalEvents: 0, totalCountries: 0, totalIndustries: 0 };
  }

  const rows = data || [];
  return {
    totalEvents: rows.length,
    totalCountries: new Set(rows.map((r) => r.country).filter(Boolean)).size,
    totalIndustries: new Set(rows.map((r) => r.industry).filter(Boolean)).size,
  };
}
