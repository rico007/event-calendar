/**
 * Database types for the Logistics Events Calendar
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

// Derived types for UI
export type EventCategory =
  | 'Transport & Logistics'
  | 'Rail Freight Transport'
  | 'Railway'
  | 'E-Commerce'
  | 'E-commerce'
  | 'Supply Chain & Logistics'
  | 'Supply Chain Management'
  | 'Healthcare'
  | 'Machinery'
  | 'Food'
  | 'Fashion'
  | 'Agriculture'
  | 'Automotive'
  | 'Technology'
  | 'Retail'
  | 'Logistics'
  | 'Intralogistics'
  | 'Air Cargo'
  | 'Pharma Supply Chain & Logistics'
  | 'Digital Marketing'
  | 'Automation'
  | 'Robotics'
  | 'Life Cycle Management'
  | 'Retail Technology'
  | string;

export type Country = 'Germany' | 'Netherlands' | 'France' | 'Spain' | 'Italy' | 'Austria' | 'Switzerland' | 'USA' | 'Finland' | 'Sweden' | string;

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

// Category color mapping
export const CATEGORY_COLORS: Record<string, string> = {
  'Transport & Logistics': 'var(--category-transport)',
  'Rail Freight Transport': 'var(--category-rail)',
  'Railway': 'var(--category-rail)',
  'E-Commerce': 'var(--category-ecommerce)',
  'E-commerce': 'var(--category-ecommerce)',
  'Supply Chain & Logistics': 'var(--category-supplychain)',
  'Supply Chain Management': 'var(--category-supplychain)',
  'Healthcare': 'var(--category-healthcare)',
  'Machinery': 'var(--category-machinery)',
  'Food': 'var(--category-food)',
  'Fashion': 'var(--category-fashion)',
  'Agriculture': 'var(--category-agriculture)',
  'Automotive': 'var(--category-automotive)',
  'Technology': 'var(--category-technology)',
  'Retail': 'var(--category-ecommerce)',
  'Logistics': 'var(--category-transport)',
  'Intralogistics': 'var(--category-transport)',
  'Air Cargo': 'var(--category-transport)',
  'Pharma Supply Chain & Logistics': 'var(--category-healthcare)',
  'Digital Marketing': 'var(--category-technology)',
  'Automation': 'var(--category-technology)',
  'Robotics': 'var(--category-technology)',
  'Life Cycle Management': 'var(--category-supplychain)',
  'Retail Technology': 'var(--category-technology)',
  'default': 'var(--category-special)',
};

export function getCategoryColor(industry: string): string {
  return CATEGORY_COLORS[industry] || CATEGORY_COLORS['default'];
}
