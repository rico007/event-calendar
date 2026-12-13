/**
 * Database types for the MedTech Events Calendar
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

// Derived types for UI - MedTech Sectors
export type EventCategory =
  | 'Medical Devices'
  | 'Digital Health'
  | 'Diagnostics'
  | 'Pharma'
  | 'Biotech'
  | 'Medical Imaging'
  | 'Cardiology'
  | 'Orthopedics'
  | 'Ophthalmology'
  | 'Neurology'
  | 'Oncology'
  | 'Surgical Robotics'
  | 'Telemedicine'
  | 'AI in Healthcare'
  | 'Conference'
  | 'Congress'
  | 'Trade Fair'
  | 'Summit'
  | 'Forum'
  | 'Expo'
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

// Category color mapping for MedTech sectors
export const CATEGORY_COLORS: Record<string, string> = {
  // Main MedTech categories
  'Medical Devices': 'var(--category-medical-devices)',
  'Trade Fair': 'var(--category-tradefair)',
  'MedTech': 'var(--category-medical-devices)',

  // Digital & Tech
  'Digital Health': 'var(--category-digital-health)',
  'Telemedicine': 'var(--category-digital-health)',
  'AI in Healthcare': 'var(--category-digital-health)',
  'Health IT': 'var(--category-digital-health)',

  // Diagnostics & Imaging
  'Diagnostics': 'var(--category-diagnostics)',
  'Laboratory': 'var(--category-diagnostics)',
  'Medical Imaging': 'var(--category-imaging)',
  'Radiology': 'var(--category-imaging)',

  // Pharma & Biotech
  'Pharma': 'var(--category-pharma)',
  'Pharmaceutical': 'var(--category-pharma)',
  'Biotech': 'var(--category-biotech)',
  'Biotechnology': 'var(--category-biotech)',

  // Medical specialties
  'Cardiology': 'var(--category-cardiology)',
  'Cardiovascular': 'var(--category-cardiology)',
  'Orthopedics': 'var(--category-orthopedics)',
  'Rehabilitation': 'var(--category-orthopedics)',
  'Ophthalmology': 'var(--category-ophthalmology)',
  'Eye Care': 'var(--category-ophthalmology)',
  'Neurology': 'var(--category-neurology)',
  'Neuroscience': 'var(--category-neurology)',
  'Oncology': 'var(--category-oncology)',
  'Cancer': 'var(--category-oncology)',

  // Surgery & Robotics
  'Surgical Robotics': 'var(--category-surgical)',
  'Surgery': 'var(--category-surgical)',
  'Minimally Invasive': 'var(--category-surgical)',

  // Event types
  'Conference': 'var(--category-conference)',
  'Congress': 'var(--category-congress)',
  'Summit': 'var(--category-summit)',
  'Forum': 'var(--category-summit)',
  'Expo': 'var(--category-tradefair)',
  'Exhibition': 'var(--category-tradefair)',
  'Symposium': 'var(--category-congress)',

  'default': 'var(--category-default)',
};

export function getCategoryColor(industry: string): string {
  return CATEGORY_COLORS[industry] || CATEGORY_COLORS['default'];
}
