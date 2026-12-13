/**
 * Personal Calendar Management
 * Handles creating, loading, and managing personal calendars
 */

import { supabase } from './supabase';
import { Event } from './types';

export interface PersonalCalendar {
  id: string;
  token: string;
  name: string | null;
  created_at: string;
  updated_at: string;
}

/**
 * Site key the database uses to pick this site's calendar tables.
 * All access goes through token-checked database functions (cal_*), so a
 * visitor can only read or change the calendar whose secret token they hold.
 */
const CALENDAR_SITE = 'ecommerce';

/**
 * Create a new personal calendar. The database generates the secret token.
 */
export async function createPersonalCalendar(name?: string): Promise<PersonalCalendar | null> {
  const { data, error } = await supabase.rpc('cal_create', {
    p_site: CALENDAR_SITE,
    p_name: name ?? null,
  });

  if (error || !data) {
    console.error('Error creating calendar:', error);
    return null;
  }

  return data as PersonalCalendar;
}

/**
 * Get a personal calendar by token, or null if the token is unknown.
 */
export async function getCalendarByToken(token: string): Promise<PersonalCalendar | null> {
  const { data, error } = await supabase.rpc('cal_get', { p_site: CALENDAR_SITE, p_token: token });

  if (error) {
    console.error('Error fetching calendar:', error);
    return null;
  }

  return (data as PersonalCalendar | null) ?? null;
}

/**
 * Update calendar name
 */
export async function updateCalendarName(token: string, name: string): Promise<boolean> {
  const { data, error } = await supabase.rpc('cal_rename', {
    p_site: CALENDAR_SITE,
    p_token: token,
    p_name: name,
  });

  if (error) {
    console.error('Error updating calendar:', error);
    return false;
  }

  return data === true;
}

/**
 * Add an event to a personal calendar (adding it twice is fine).
 */
export async function addEventToCalendar(calendarToken: string, eventId: string): Promise<boolean> {
  const { data, error } = await supabase.rpc('cal_add_event', {
    p_site: CALENDAR_SITE,
    p_token: calendarToken,
    p_event_id: eventId,
  });

  if (error) {
    console.error('Error adding event to calendar:', error);
    return false;
  }

  return data === true;
}

/**
 * Remove an event from a personal calendar
 */
export async function removeEventFromCalendar(calendarToken: string, eventId: string): Promise<boolean> {
  const { data, error } = await supabase.rpc('cal_remove_event', {
    p_site: CALENDAR_SITE,
    p_token: calendarToken,
    p_event_id: eventId,
  });

  if (error) {
    console.error('Error removing event from calendar:', error);
    return false;
  }

  return data === true;
}

/**
 * Get all events in a personal calendar, sorted by start date.
 */
export async function getCalendarEvents(calendarToken: string): Promise<Event[]> {
  const { data, error } = await supabase.rpc('cal_events', {
    p_site: CALENDAR_SITE,
    p_token: calendarToken,
  });

  if (error) {
    console.error('Error fetching calendar events:', error);
    return [];
  }

  return Array.isArray(data) ? (data as Event[]) : [];
}

/**
 * Check if an event is in a personal calendar
 */
export async function isEventInCalendar(calendarToken: string, eventId: string): Promise<boolean> {
  const { data, error } = await supabase.rpc('cal_has_event', {
    p_site: CALENDAR_SITE,
    p_token: calendarToken,
    p_event_id: eventId,
  });

  if (error) return false;
  return data === true;
}

/**
 * Get or create a calendar token from localStorage
 */
export function getLocalCalendarToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('ecommerce_calendar_token');
}

/**
 * Save calendar token to localStorage
 */
export function saveLocalCalendarToken(token: string): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem('ecommerce_calendar_token', token);
}

/**
 * Generate iCal format for calendar events
 */
export function generateICalFeed(events: Event[], calendarName?: string, calendarToken?: string): string {
  const now = new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://ecommerce-events-app.vercel.app';
  const calendarEditUrl = calendarToken ? `${baseUrl}/calendar/${calendarToken}` : '';

  let ical = `BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//E-Commerce Events Calendar//EN
CALSCALE:GREGORIAN
METHOD:PUBLISH
X-WR-CALNAME:${calendarName || 'My E-Commerce Events'}
`;

  for (const event of events) {
    const startDate = event.start_date.replace(/-/g, '');
    const endDate = event.end_date.replace(/-/g, '');
    const uid = `${event.id}@ecommerce-events.app`;

    // Build description with original content and edit link
    let description = event.description || '';
    if (calendarEditUrl) {
      description += (description ? '\\n\\n' : '') + 'Want to edit your subscribed E-Commerce events? Follow this link: ' + calendarEditUrl;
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
