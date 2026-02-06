/**
 * Supabase client configuration for IT Events
 *
 * For multi-user concurrent access with security:
 * - Row Level Security (RLS) policies on the database
 * - Anonymous access for reading events
 * - Token-based access for personal calendars
 */

import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn(
    'Supabase credentials not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local'
  );
}

export const supabase = createClient(supabaseUrl || '', supabaseAnonKey || '');

// Database types
export type Database = {
  public: {
    Tables: {
      it_events: {
        Row: {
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
        };
        Insert: Omit<Database['public']['Tables']['it_events']['Row'], 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['it_events']['Insert']>;
      };
      it_personal_calendars: {
        Row: {
          id: string;
          token: string;
          name: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          token: string;
          name?: string | null;
        };
        Update: {
          name?: string | null;
        };
      };
      it_calendar_events: {
        Row: {
          calendar_id: string;
          event_id: string;
          added_at: string;
        };
        Insert: {
          calendar_id: string;
          event_id: string;
        };
        Update: never;
      };
    };
  };
};
