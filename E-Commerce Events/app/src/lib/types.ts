/**
 * Database types for the E-Commerce Events Calendar
 */

export interface Event {
  id: string;
  name: string;
  start_date: string;
  end_date: string;
  timing: 'Past' | 'Future';
  location: string;
  description: string | null;
  country: string;
  visitor_count: string | null;
  website_url: string | null;
  industry: string;
  focus_area: string | null;
  color_code: string | null;
  target_group: string | null;
  characteristic: string | null;
  goal: string | null;
  cost_participants: string | null;
  cost_booth: string | null;
  comment: string | null;
  created_at: string;
  updated_at: string;
}

export interface PersonalCalendar {
  id: string;
  token: string;
  name: string | null;
  created_at: string;
  updated_at: string;
}

export interface CalendarEvent {
  calendar_id: string;
  event_id: string;
  added_at: string;
}

// Derived types for UI - E-Commerce Events categories
export type EventCategory =
  | 'Conference'
  | 'Summit'
  | 'Trade Fair'
  | 'Expo'
  | 'Forum'
  | 'Congress'
  | string;

export type Country = 'Germany' | 'Netherlands' | 'France' | 'Spain' | 'Italy' | 'Austria' | 'Switzerland' | 'Belgium' | 'Sweden' | 'UK' | 'USA' | string;

export interface EventFilters {
  search?: string;
  countries?: Country[];
  industries?: string[];
  timing?: ('Past' | 'Future')[];
  startDate?: string;
  endDate?: string;
}

export interface EventWithCategory extends Event {
  categoryColor: string;
}

// Category color mapping for E-Commerce Events
export const CATEGORY_COLORS: Record<string, string> = {
  'Conference': '#0A84FF',
  'Summit': '#BF5AF2',
  'Trade Fair': '#FF9F0A',
  'Expo': '#FF9F0A',
  'Forum': '#30B0C7',
  'Congress': '#34C759',
  'default': '#8E8E93',
};

export function getCategoryColor(industry: string): string {
  return CATEGORY_COLORS[industry] || CATEGORY_COLORS['default'];
}
