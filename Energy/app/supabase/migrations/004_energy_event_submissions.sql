-- Energy-specific table for events submitted through the "Missing an event?" form.
-- Public clients may only INSERT. There is deliberately no SELECT policy, so submitter
-- names and emails cannot be read with the anon key; review happens in Supabase.
CREATE TABLE IF NOT EXISTS energy_event_submissions (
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
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  admin_notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  reviewed_at TIMESTAMPTZ,
  reviewed_by TEXT
);

ALTER TABLE energy_event_submissions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow energy event submission inserts" ON energy_event_submissions
  FOR INSERT TO anon, authenticated WITH CHECK (status = 'pending');

CREATE INDEX IF NOT EXISTS idx_energy_event_submissions_created_at
  ON energy_event_submissions (created_at DESC);
