-- Anyone with the public anon key could add or edit live calendar events on the
-- energy, IT, medtech and real estate calendars. Writes now need the service
-- role, which bypasses RLS. Public read policies stay. Personal calendar tables
-- (*_calendar_events, *_personal_calendars) stay public by design (no login).
-- Applied 2026-12-13 via MCP as migration "drop_public_write_policies_sibling_events".
drop policy "Allow insert" on public.energy_events;
drop policy "Allow update" on public.energy_events;
drop policy "Allow public insert on it_events" on public.it_events;
drop policy "Allow public update on it_events" on public.it_events;
drop policy "Allow public insert on medtech_events" on public.medtech_events;
drop policy "Allow public insert on realestate_events" on public.realestate_events;
