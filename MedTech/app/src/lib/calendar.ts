/**
 * Personal Calendar Management
 * Handles creating, loading, and managing personal calendars
 */

import { supabase } from './supabase';
import { Event } from './types';
import { generateToken } from './utils';

export interface PersonalCalendar {
  id: string;
  token: string;
  name: string | null;
  created_at: string;
  updated_at: string;
}

/**
 * Create a new personal calendar
 */
export async function createPersonalCalendar(name?: string): Promise<PersonalCalendar | null> {
  const token = generateToken(12);

  const { data, error } = await supabase
    .from('medtech_personal_calendars')
    .insert({ token, name: name || null })
    .select()
    .single();

  if (error) {
    console.error('Error creating calendar:', error);
    return null;
  }

  return data;
}

/**
 * Get a personal calendar by token
 */
export async function getCalendarByToken(token: string): Promise<PersonalCalendar | null> {
  const { data, error } = await supabase
    .from('medtech_personal_calendars')
    .select('*')
    .eq('token', token)
    .single();

  if (error) {
    console.error('Error fetching calendar:', error);
    return null;
  }

  return data;
}

/**
 * Update calendar name
 */
export async function updateCalendarName(token: string, name: string): Promise<boolean> {
  const { error } = await supabase
    .from('medtech_personal_calendars')
    .update({ name })
    .eq('token', token);

  if (error) {
    console.error('Error updating calendar:', error);
    return false;
  }

  return true;
}

/**
 * Add an event to a personal calendar
 */
export async function addEventToCalendar(calendarToken: string, eventId: string): Promise<boolean> {
  // First get the calendar ID
  const calendar = await getCalendarByToken(calendarToken);
  if (!calendar) return false;

  const { error } = await supabase
    .from('medtech_calendar_events')
    .insert({ calendar_id: calendar.id, event_id: eventId });

  if (error) {
    // Ignore duplicate errors
    if (error.code === '23505') return true;
    console.error('Error adding event to calendar:', error);
    return false;
  }

  return true;
}

/**
 * Remove an event from a personal calendar
 */
export async function removeEventFromCalendar(calendarToken: string, eventId: string): Promise<boolean> {
  const calendar = await getCalendarByToken(calendarToken);
  if (!calendar) return false;

  const { error } = await supabase
    .from('medtech_calendar_events')
    .delete()
    .eq('calendar_id', calendar.id)
    .eq('event_id', eventId);

  if (error) {
    console.error('Error removing event from calendar:', error);
    return false;
  }

  return true;
}

/**
 * Get all events in a personal calendar
 */
export async function getCalendarEvents(calendarToken: string): Promise<Event[]> {
  const calendar = await getCalendarByToken(calendarToken);
  if (!calendar) return [];

  const { data, error } = await supabase
    .from('medtech_calendar_events')
    .select('event_id, medtech_events(*)')
    .eq('calendar_id', calendar.id);

  if (error) {
    console.error('Error fetching calendar events:', error);
    return [];
  }

  // Extract events from the joined data
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return data?.map((item: any) => item.medtech_events as Event).filter(Boolean) || [];
}

/**
 * Check if an event is in a personal calendar
 */
export async function isEventInCalendar(calendarToken: string, eventId: string): Promise<boolean> {
  const calendar = await getCalendarByToken(calendarToken);
  if (!calendar) return false;

  const { data, error } = await supabase
    .from('medtech_calendar_events')
    .select('event_id')
    .eq('calendar_id', calendar.id)
    .eq('event_id', eventId)
    .single();

  if (error) return false;
  return !!data;
}

/**
 * Get or create a calendar token from localStorage
 */
export function getLocalCalendarToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('medtech_calendar_token');
}

/**
 * Save calendar token to localStorage
 */
export function saveLocalCalendarToken(token: string): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem('medtech_calendar_token', token);
}

/**
 * Generate iCal format for calendar events
 */
export function generateICalFeed(events: Event[], calendarName?: string, calendarToken?: string): string {
  const now = new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://medtech-events.vercel.app';
  const calendarEditUrl = calendarToken ? `${baseUrl}/calendar/${calendarToken}` : '';

  let ical = `BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//MedTech Events Calendar//EN
CALSCALE:GREGORIAN
METHOD:PUBLISH
X-WR-CALNAME:${calendarName || 'My MedTech Events'}
`;

  for (const event of events) {
    const startDate = event.start_date.replace(/-/g, '');
    const endDate = event.end_date.replace(/-/g, '');
    const uid = `${event.id}@medtech-events.app`;

    // Build description with original content and edit link
    let description = event.description || '';
    if (calendarEditUrl) {
      description += (description ? '\\n\\n' : '') + 'Want to edit your subscribed MedTech events? Follow this link: ' + calendarEditUrl;
    }

    ical += `BEGIN:VEVENT
UID:${uid}
DTSTAMP:${now}
DTSTART;VALUE=DATE:${startDate}
DTEND;VALUE=DATE:${endDate}
SUMMARY:${escapeICalText(event.name)}
LOCATION:${escapeICalText(event.location)}
DESCRIPTION:${escapeICalText(description)}
URL:${event.website_url || ''}
END:VEVENT
`;
  }

  ical += 'END:VCALENDAR';
  return ical;
}

function escapeICalText(text: string): string {
  return text
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\n/g, '\\n');
}
