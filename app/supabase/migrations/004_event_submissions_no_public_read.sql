-- Submissions contain submitter names and email addresses. The site form only
-- inserts, so the public read policy is removed; review rows in the Supabase
-- dashboard (or with the service role) instead.
drop policy if exists "Allow reading submissions" on public.event_submissions;
