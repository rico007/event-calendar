-- Logistics Events Calendar Database Schema
-- Run this in Supabase SQL Editor to set up the database

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =============================================================================
-- TABLES
-- =============================================================================

-- Events table: Stores all logistics events
CREATE TABLE IF NOT EXISTS events (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    timing TEXT CHECK (timing IN ('Past', 'Future')) NOT NULL,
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

-- Personal Calendars table: Stores user-created calendars (no auth required)
CREATE TABLE IF NOT EXISTS personal_calendars (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    token TEXT UNIQUE NOT NULL,
    name TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Calendar Events junction table: Links calendars to events
CREATE TABLE IF NOT EXISTS calendar_events (
    calendar_id UUID REFERENCES personal_calendars(id) ON DELETE CASCADE,
    event_id UUID REFERENCES events(id) ON DELETE CASCADE,
    added_at TIMESTAMPTZ DEFAULT NOW(),
    PRIMARY KEY (calendar_id, event_id)
);

-- =============================================================================
-- INDEXES for Performance
-- =============================================================================

-- Events indexes
CREATE INDEX IF NOT EXISTS idx_events_start_date ON events(start_date);
CREATE INDEX IF NOT EXISTS idx_events_end_date ON events(end_date);
CREATE INDEX IF NOT EXISTS idx_events_country ON events(country);
CREATE INDEX IF NOT EXISTS idx_events_industry ON events(industry);
CREATE INDEX IF NOT EXISTS idx_events_timing ON events(timing);
CREATE INDEX IF NOT EXISTS idx_events_name ON events USING gin(to_tsvector('english', name));

-- Personal calendars index
CREATE INDEX IF NOT EXISTS idx_calendars_token ON personal_calendars(token);

-- Calendar events indexes
CREATE INDEX IF NOT EXISTS idx_calendar_events_calendar ON calendar_events(calendar_id);
CREATE INDEX IF NOT EXISTS idx_calendar_events_event ON calendar_events(event_id);

-- =============================================================================
-- ROW LEVEL SECURITY (RLS) Policies
-- =============================================================================

-- Enable RLS on all tables
ALTER TABLE events ENABLE ROW LEVEL SECURITY;
ALTER TABLE personal_calendars ENABLE ROW LEVEL SECURITY;
ALTER TABLE calendar_events ENABLE ROW LEVEL SECURITY;

-- Events: Anyone can read, only authenticated users with admin role can modify
CREATE POLICY "Events are viewable by everyone"
    ON events FOR SELECT
    USING (true);

CREATE POLICY "Events can be inserted by service role"
    ON events FOR INSERT
    WITH CHECK (auth.role() = 'service_role');

CREATE POLICY "Events can be updated by service role"
    ON events FOR UPDATE
    USING (auth.role() = 'service_role');

CREATE POLICY "Events can be deleted by service role"
    ON events FOR DELETE
    USING (auth.role() = 'service_role');

-- Personal Calendars: Anyone can create and access calendars via token
CREATE POLICY "Anyone can create personal calendars"
    ON personal_calendars FOR INSERT
    WITH CHECK (true);

CREATE POLICY "Anyone can read personal calendars"
    ON personal_calendars FOR SELECT
    USING (true);

CREATE POLICY "Anyone can update personal calendars"
    ON personal_calendars FOR UPDATE
    USING (true);

CREATE POLICY "Anyone can delete personal calendars"
    ON personal_calendars FOR DELETE
    USING (true);

-- Calendar Events: Anyone can manage their calendar events
CREATE POLICY "Anyone can read calendar events"
    ON calendar_events FOR SELECT
    USING (true);

CREATE POLICY "Anyone can add calendar events"
    ON calendar_events FOR INSERT
    WITH CHECK (true);

CREATE POLICY "Anyone can remove calendar events"
    ON calendar_events FOR DELETE
    USING (true);

-- =============================================================================
-- FUNCTIONS
-- =============================================================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers for updated_at
CREATE TRIGGER update_events_updated_at
    BEFORE UPDATE ON events
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER update_calendars_updated_at
    BEFORE UPDATE ON personal_calendars
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at();

-- Function to get events by calendar token
CREATE OR REPLACE FUNCTION get_calendar_events(calendar_token TEXT)
RETURNS SETOF events AS $$
BEGIN
    RETURN QUERY
    SELECT e.*
    FROM events e
    JOIN calendar_events ce ON e.id = ce.event_id
    JOIN personal_calendars pc ON ce.calendar_id = pc.id
    WHERE pc.token = calendar_token
    ORDER BY e.start_date;
END;
$$ LANGUAGE plpgsql;

-- Function to get all unique industries
CREATE OR REPLACE FUNCTION get_unique_industries()
RETURNS TABLE(industry TEXT, event_count BIGINT) AS $$
BEGIN
    RETURN QUERY
    SELECT e.industry, COUNT(*) as event_count
    FROM events e
    GROUP BY e.industry
    ORDER BY event_count DESC;
END;
$$ LANGUAGE plpgsql;

-- Function to get all unique countries
CREATE OR REPLACE FUNCTION get_unique_countries()
RETURNS TABLE(country TEXT, event_count BIGINT) AS $$
BEGIN
    RETURN QUERY
    SELECT e.country, COUNT(*) as event_count
    FROM events e
    GROUP BY e.country
    ORDER BY event_count DESC;
END;
$$ LANGUAGE plpgsql;

-- =============================================================================
-- VIEWS for Common Queries
-- =============================================================================

-- Upcoming events view
CREATE OR REPLACE VIEW upcoming_events AS
SELECT *
FROM events
WHERE timing = 'Future'
ORDER BY start_date;

-- Past events view
CREATE OR REPLACE VIEW past_events AS
SELECT *
FROM events
WHERE timing = 'Past'
ORDER BY start_date DESC;

-- Events by month view
CREATE OR REPLACE VIEW events_by_month AS
SELECT
    date_trunc('month', start_date) AS month,
    COUNT(*) AS event_count,
    array_agg(id) AS event_ids
FROM events
GROUP BY date_trunc('month', start_date)
ORDER BY month;
