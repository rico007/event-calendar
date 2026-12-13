-- Real Estate Events Database Schema
-- Run this SQL in your Supabase SQL Editor

-- Real Estate Events table
CREATE TABLE IF NOT EXISTS realestate_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  timing TEXT DEFAULT 'Future',
  location TEXT NOT NULL,
  description TEXT,
  country TEXT NOT NULL,
  visitor_count TEXT,
  website_url TEXT,
  industry TEXT NOT NULL,
  focus_area TEXT,
  color_code TEXT,
  target_group TEXT,
  characteristic TEXT,
  goal TEXT,
  cost_participants TEXT,
  cost_booth TEXT,
  comment TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Personal calendars table
CREATE TABLE IF NOT EXISTS realestate_personal_calendars (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  token TEXT NOT NULL UNIQUE,
  name TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Calendar events junction table
CREATE TABLE IF NOT EXISTS realestate_calendar_events (
  calendar_id UUID REFERENCES realestate_personal_calendars(id) ON DELETE CASCADE,
  event_id UUID REFERENCES realestate_events(id) ON DELETE CASCADE,
  added_at TIMESTAMPTZ DEFAULT NOW(),
  PRIMARY KEY (calendar_id, event_id)
);

-- Event submissions table
CREATE TABLE IF NOT EXISTS realestate_event_submissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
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
  status TEXT DEFAULT 'pending',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE realestate_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE realestate_personal_calendars ENABLE ROW LEVEL SECURITY;
ALTER TABLE realestate_calendar_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE realestate_event_submissions ENABLE ROW LEVEL SECURITY;

-- Create policies for public read access
CREATE POLICY "Allow public read access on realestate_events" ON realestate_events FOR SELECT USING (true);
CREATE POLICY "Allow public read access on realestate_personal_calendars" ON realestate_personal_calendars FOR SELECT USING (true);
CREATE POLICY "Allow public insert on realestate_personal_calendars" ON realestate_personal_calendars FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public read access on realestate_calendar_events" ON realestate_calendar_events FOR SELECT USING (true);
CREATE POLICY "Allow public insert on realestate_calendar_events" ON realestate_calendar_events FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public delete on realestate_calendar_events" ON realestate_calendar_events FOR DELETE USING (true);
CREATE POLICY "Allow public insert on realestate_event_submissions" ON realestate_event_submissions FOR INSERT WITH CHECK (true);
