-- IT Events Database Schema for Supabase
-- Run this in the Supabase SQL Editor

-- Create IT Events table
CREATE TABLE IF NOT EXISTS it_events (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  timing TEXT NOT NULL DEFAULT 'Future' CHECK (timing IN ('Past', 'Future')),
  location TEXT NOT NULL,
  description TEXT,
  country TEXT NOT NULL,
  visitor_count TEXT,
  website_url TEXT,
  industry TEXT NOT NULL DEFAULT 'Conference',
  focus_area TEXT,
  color_code TEXT,
  target_group TEXT,
  characteristic TEXT,
  goal TEXT,
  cost_participants TEXT,
  cost_booth TEXT,
  comment TEXT,
  segment TEXT CHECK (segment IN ('IT', 'Security')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create Personal Calendars table
CREATE TABLE IF NOT EXISTS it_personal_calendars (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  token TEXT UNIQUE NOT NULL,
  name TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create Calendar Events junction table
CREATE TABLE IF NOT EXISTS it_calendar_events (
  calendar_id UUID REFERENCES it_personal_calendars(id) ON DELETE CASCADE,
  event_id UUID REFERENCES it_events(id) ON DELETE CASCADE,
  added_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  PRIMARY KEY (calendar_id, event_id)
);

-- Create Event Submissions table
CREATE TABLE IF NOT EXISTS it_event_submissions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  submitter_name TEXT NOT NULL,
  submitter_email TEXT NOT NULL,
  event_name TEXT NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE,
  location TEXT NOT NULL,
  country TEXT NOT NULL,
  venue TEXT,
  website_url TEXT,
  description TEXT,
  tags TEXT,
  segment TEXT DEFAULT 'IT',
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_it_events_start_date ON it_events(start_date);
CREATE INDEX IF NOT EXISTS idx_it_events_timing ON it_events(timing);
CREATE INDEX IF NOT EXISTS idx_it_events_segment ON it_events(segment);
CREATE INDEX IF NOT EXISTS idx_it_personal_calendars_token ON it_personal_calendars(token);

-- Enable Row Level Security
ALTER TABLE it_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE it_personal_calendars ENABLE ROW LEVEL SECURITY;
ALTER TABLE it_calendar_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE it_event_submissions ENABLE ROW LEVEL SECURITY;

-- Create RLS policies
-- Allow public read access to events
CREATE POLICY "Allow public read on it_events" ON it_events
  FOR SELECT USING (true);

-- Allow public insert on events (for admin uploads)
CREATE POLICY "Allow public insert on it_events" ON it_events
  FOR INSERT WITH CHECK (true);

-- Allow public access to personal calendars
CREATE POLICY "Allow public read on it_personal_calendars" ON it_personal_calendars
  FOR SELECT USING (true);

CREATE POLICY "Allow public insert on it_personal_calendars" ON it_personal_calendars
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Allow public update on it_personal_calendars" ON it_personal_calendars
  FOR UPDATE USING (true);

-- Allow public access to calendar events
CREATE POLICY "Allow public read on it_calendar_events" ON it_calendar_events
  FOR SELECT USING (true);

CREATE POLICY "Allow public insert on it_calendar_events" ON it_calendar_events
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Allow public delete on it_calendar_events" ON it_calendar_events
  FOR DELETE USING (true);

-- Allow public insert on event submissions
CREATE POLICY "Allow public insert on it_event_submissions" ON it_event_submissions
  FOR INSERT WITH CHECK (true);

-- Update function for updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for updated_at
DROP TRIGGER IF EXISTS update_it_events_updated_at ON it_events;
CREATE TRIGGER update_it_events_updated_at
  BEFORE UPDATE ON it_events
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_it_personal_calendars_updated_at ON it_personal_calendars;
CREATE TRIGGER update_it_personal_calendars_updated_at
  BEFORE UPDATE ON it_personal_calendars
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
