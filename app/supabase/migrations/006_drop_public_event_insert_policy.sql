-- Anyone with the public anon key could insert straight into the live calendar.
-- Inserts now require the service role (policy "Events can be inserted by service role").
-- Public submissions go through event_submissions (insert-only, reviewed).
-- Applied 2026-12-13 via MCP as migration "drop_public_event_insert_policy".
drop policy "Allow event inserts" on public.events;
