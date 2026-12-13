/**
 * Database types for the Real Estate Events Calendar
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

export type EventCategory =
  | 'Commercial Real Estate'
  | 'Residential Real Estate'
  | 'PropTech'
  | 'Real Estate Investment'
  | 'Retail Real Estate'
  | 'Hospitality & Hotel'
  | 'Industrial & Logistics RE'
  | 'Sustainable Building'
  | 'Architecture & Design'
  | 'Urban Development'
  | 'Luxury Real Estate'
  | 'Facility Management'
  | 'Real Estate Finance'
  | 'Property Management'
  | 'Construction & Development'
  | string;

export type Country = 'Germany' | 'France' | 'UK' | 'Spain' | 'Italy' | 'Netherlands' | 'Austria' | 'Switzerland' | 'UAE' | 'USA' | string;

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

export const CATEGORY_COLORS: Record<string, string> = {
  'Commercial Real Estate': 'var(--category-commercial)',
  'Residential Real Estate': 'var(--category-residential)',
  'PropTech': 'var(--category-proptech)',
  'Real Estate Investment': 'var(--category-investment)',
  'Retail Real Estate': 'var(--category-retail-re)',
  'Hospitality & Hotel': 'var(--category-hospitality)',
  'Industrial & Logistics RE': 'var(--category-industrial)',
  'Sustainable Building': 'var(--category-sustainability)',
  'Architecture & Design': 'var(--category-architecture)',
  'Urban Development': 'var(--category-urban)',
  'Luxury Real Estate': 'var(--category-luxury)',
  'Facility Management': 'var(--category-facility)',
  'Real Estate Finance': 'var(--category-investment)',
  'Property Management': 'var(--category-facility)',
  'Construction & Development': 'var(--category-industrial)',
  'Real Estate': 'var(--category-commercial)',
  'default': 'var(--category-default)',
};

export function getCategoryColor(industry: string): string {
  return CATEGORY_COLORS[industry] || CATEGORY_COLORS['default'];
}
