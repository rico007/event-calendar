/**
 * Database types for the Energy Events Calendar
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

// Derived types for UI - Energy Sectors
export type EventCategory =
  | 'Solar'
  | 'Wind'
  | 'Hydrogen'
  | 'Energy Storage'
  | 'Grid & Infrastructure'
  | 'E-Mobility'
  | 'Energy Efficiency'
  | 'Policy & Regulation'
  | 'Renewable Energy'
  | 'Smart Grid'
  | 'Battery Technology'
  | 'Power Generation'
  | 'Sustainability'
  | 'Clean Technology'
  | 'Conference'
  | 'Trade Fair'
  | 'Seminar'
  | 'Summit'
  | string;

export type Country = 'Germany' | 'Netherlands' | 'France' | 'Spain' | 'Italy' | 'Austria' | 'Switzerland' | 'Belgium' | 'Sweden' | 'UK' | string;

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

// Category color mapping for Energy sectors
export const CATEGORY_COLORS: Record<string, string> = {
  'Solar': 'var(--category-solar)',
  'Intersolar': 'var(--category-solar)',
  'Photovoltaic': 'var(--category-solar)',
  'Wind': 'var(--category-wind)',
  'Wind Energy': 'var(--category-wind)',
  'Offshore Wind': 'var(--category-wind)',
  'Onshore Wind': 'var(--category-wind)',
  'Hydrogen': 'var(--category-hydrogen)',
  'Fuel Cells': 'var(--category-hydrogen)',
  'Green Hydrogen': 'var(--category-hydrogen)',
  'Energy Storage': 'var(--category-storage)',
  'Battery': 'var(--category-storage)',
  'Battery Technology': 'var(--category-storage)',
  'Storage': 'var(--category-storage)',
  'Grid & Infrastructure': 'var(--category-grid)',
  'Smart Grid': 'var(--category-grid)',
  'Power Grid': 'var(--category-grid)',
  'Grid': 'var(--category-grid)',
  'E-Mobility': 'var(--category-mobility)',
  'Electric Vehicles': 'var(--category-mobility)',
  'Charging Infrastructure': 'var(--category-mobility)',
  'Mobility': 'var(--category-mobility)',
  'Energy Efficiency': 'var(--category-efficiency)',
  'Efficiency': 'var(--category-efficiency)',
  'Sustainability': 'var(--category-efficiency)',
  'Policy & Regulation': 'var(--category-policy)',
  'Policy': 'var(--category-policy)',
  'Regulation': 'var(--category-policy)',
  'Renewable Energy': 'var(--category-conference)',
  'Clean Technology': 'var(--category-conference)',
  'Conference': 'var(--category-conference)',
  'Trade Fair': 'var(--category-tradefair)',
  'Exhibition': 'var(--category-tradefair)',
  'Seminar': 'var(--category-seminar)',
  'Training': 'var(--category-seminar)',
  'Workshop': 'var(--category-seminar)',
  'Summit': 'var(--category-conference)',
  'default': 'var(--category-default)',
};

export function getCategoryColor(industry: string): string {
  return CATEGORY_COLORS[industry] || CATEGORY_COLORS['default'];
}
