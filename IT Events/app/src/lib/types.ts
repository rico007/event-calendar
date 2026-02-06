/**
 * Database types for the IT & Security Events Calendar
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
  segment: string | null;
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

// Derived types for UI - IT & Security Sectors
export type EventCategory =
  | 'Cloud Computing'
  | 'Artificial Intelligence'
  | 'Cybersecurity'
  | 'Data Analytics'
  | 'DevOps'
  | 'Networking'
  | 'Software Development'
  | 'Hardware'
  | 'IT Infrastructure'
  | 'Digital Transformation'
  | 'Blockchain'
  | 'IoT'
  | 'Conference'
  | 'Trade Fair'
  | 'Seminar'
  | 'Summit'
  | string;

export type Country = 'Germany' | 'Netherlands' | 'France' | 'Spain' | 'Italy' | 'Austria' | 'Switzerland' | 'Belgium' | 'Sweden' | 'UK' | 'USA' | string;

export interface EventFilters {
  search?: string;
  countries?: Country[];
  industries?: string[];
  timing?: ('Past' | 'Future')[];
  segments?: string[];
  startDate?: string;
  endDate?: string;
}

export interface EventWithCategory extends Event {
  categoryColor: string;
}

// Category color mapping for IT & Security sectors
export const CATEGORY_COLORS: Record<string, string> = {
  'Cloud': 'var(--category-cloud)',
  'Cloud Computing': 'var(--category-cloud)',
  'AWS': 'var(--category-cloud)',
  'Azure': 'var(--category-cloud)',
  'AI': 'var(--category-ai)',
  'Artificial Intelligence': 'var(--category-ai)',
  'Machine Learning': 'var(--category-ai)',
  'ML': 'var(--category-ai)',
  'Security': 'var(--category-security)',
  'Cybersecurity': 'var(--category-security)',
  'Cyber Security': 'var(--category-security)',
  'InfoSec': 'var(--category-security)',
  'Data': 'var(--category-data)',
  'Data Analytics': 'var(--category-data)',
  'Big Data': 'var(--category-data)',
  'Database': 'var(--category-data)',
  'DevOps': 'var(--category-devops)',
  'DevSecOps': 'var(--category-devops)',
  'CI/CD': 'var(--category-devops)',
  'Network': 'var(--category-network)',
  'Networking': 'var(--category-network)',
  'Infrastructure': 'var(--category-network)',
  'Software': 'var(--category-software)',
  'Software Development': 'var(--category-software)',
  'Programming': 'var(--category-software)',
  'Hardware': 'var(--category-hardware)',
  'IT Hardware': 'var(--category-hardware)',
  'IT': 'var(--category-conference)',
  'Digital Transformation': 'var(--category-conference)',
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
  // Check for Security segment
  if (industry?.toLowerCase().includes('security') || industry?.toLowerCase().includes('cyber')) {
    return CATEGORY_COLORS['Security'];
  }
  return CATEGORY_COLORS[industry] || CATEGORY_COLORS['default'];
}
