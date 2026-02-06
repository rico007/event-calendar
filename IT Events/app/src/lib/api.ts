/**
 * API functions for fetching data from Supabase
 */

import { supabase } from './supabase';
import { Event } from './types';

/**
 * Fetch all events from the database
 */
export async function getEvents(): Promise<Event[]> {
  const { data, error } = await supabase
    .from('it_events')
    .select('*')
    .order('start_date', { ascending: true });

  if (error) {
    console.error('Error fetching events:', error);
    return [];
  }

  return data || [];
}

/**
 * Fetch upcoming events (future events)
 */
export async function getUpcomingEvents(limit?: number): Promise<Event[]> {
  let query = supabase
    .from('it_events')
    .select('*')
    .eq('timing', 'Future')
    .order('start_date', { ascending: true });

  if (limit) {
    query = query.limit(limit);
  }

  const { data, error } = await query;

  if (error) {
    console.error('Error fetching upcoming events:', error);
    return [];
  }

  return data || [];
}

/**
 * Fetch a single event by ID
 */
export async function getEventById(id: string): Promise<Event | null> {
  const { data, error } = await supabase
    .from('it_events')
    .select('*')
    .eq('id', id)
    .single();

  if (error) {
    console.error('Error fetching event:', error);
    return null;
  }

  return data;
}

/**
 * Get unique industries from all events
 */
export async function getIndustries(): Promise<string[]> {
  const { data, error } = await supabase
    .from('it_events')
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
    .from('it_events')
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
 * Get unique segments from all events
 */
export async function getSegments(): Promise<string[]> {
  const { data, error } = await supabase
    .from('it_events')
    .select('segment');

  if (error) {
    console.error('Error fetching segments:', error);
    return [];
  }

  const segments = [...new Set(data?.map((e) => e.segment).filter(Boolean))];
  return segments.sort();
}

/**
 * Get unique countries from all events
 */
export async function getCountries(): Promise<string[]> {
  const { data, error } = await supabase
    .from('it_events')
    .select('country');

  if (error) {
    console.error('Error fetching countries:', error);
    return [];
  }

  const countries = [...new Set(data?.map((e) => e.country).filter(Boolean))];
  return countries.sort();
}

/**
 * Get event statistics
 */
export async function getEventStats(): Promise<{
  totalEvents: number;
  totalCountries: number;
  totalIndustries: number;
}> {
  const { count } = await supabase
    .from('it_events')
    .select('*', { count: 'exact', head: true });

  const industries = await getIndustries();
  const countries = await getCountries();

  return {
    totalEvents: count || 0,
    totalCountries: countries.length,
    totalIndustries: industries.length,
  };
}
