-- Migration: Update events table for new JSON structure
-- Run this in Supabase SQL Editor

-- Add new columns
ALTER TABLE events ADD COLUMN IF NOT EXISTS logo TEXT;
ALTER TABLE events ADD COLUMN IF NOT EXISTS tags TEXT[];
ALTER TABLE events ADD COLUMN IF NOT EXISTS venue TEXT;
ALTER TABLE events ADD COLUMN IF NOT EXISTS summary TEXT;
ALTER TABLE events ADD COLUMN IF NOT EXISTS aliases TEXT[];

-- Make some existing columns optional (nullable)
ALTER TABLE events ALTER COLUMN industry DROP NOT NULL;
ALTER TABLE events ALTER COLUMN location DROP NOT NULL;

-- Create index for tags (GIN index for array search)
CREATE INDEX IF NOT EXISTS idx_events_tags ON events USING gin(tags);

-- Update the timing constraint to allow NULL (we'll compute it)
ALTER TABLE events DROP CONSTRAINT IF EXISTS events_timing_check;
ALTER TABLE events ADD CONSTRAINT events_timing_check CHECK (timing IN ('Past', 'Future') OR timing IS NULL);
