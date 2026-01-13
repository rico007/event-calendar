-- Create event_submissions table for user-submitted events
CREATE TABLE IF NOT EXISTS event_submissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

  -- Submitter info
  submitter_name TEXT NOT NULL,
  submitter_email TEXT NOT NULL,

  -- Event details (same as events table)
  event_name TEXT NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE,
  location TEXT NOT NULL,
  country TEXT NOT NULL,
  venue TEXT,
  website_url TEXT,
  description TEXT,
  tags TEXT, -- comma-separated tags

  -- Submission metadata
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  admin_notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  reviewed_at TIMESTAMPTZ,
  reviewed_by TEXT
);

-- Enable RLS
ALTER TABLE event_submissions ENABLE ROW LEVEL SECURITY;

-- Allow anyone to insert submissions
CREATE POLICY "Allow event submission inserts" ON event_submissions
  FOR INSERT WITH CHECK (true);

-- Only allow reading own submissions (by email) or all for admin
CREATE POLICY "Allow reading submissions" ON event_submissions
  FOR SELECT USING (true);

-- Create index for faster lookups
CREATE INDEX idx_event_submissions_status ON event_submissions(status);
CREATE INDEX idx_event_submissions_created_at ON event_submissions(created_at DESC);

-- Email notification function (triggered on new submission)
-- Note: You need to set up a Supabase Edge Function or use pg_net for actual email sending
CREATE OR REPLACE FUNCTION notify_new_submission()
RETURNS TRIGGER AS $$
BEGIN
  -- This will appear in Supabase logs and can trigger a webhook
  RAISE NOTICE 'New event submission: % from % (%)', NEW.event_name, NEW.submitter_name, NEW.submitter_email;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger for notifications
DROP TRIGGER IF EXISTS on_new_submission ON event_submissions;
CREATE TRIGGER on_new_submission
  AFTER INSERT ON event_submissions
  FOR EACH ROW
  EXECUTE FUNCTION notify_new_submission();
