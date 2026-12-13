-- Rollback for 009: recreates the open personal-calendar policies (insecure,
-- only for emergencies). The old get_calendar_events helper is not restored.
create policy "Anyone can add calendar events" on public.calendar_events for INSERT to public with check (true);
create policy "Anyone can read calendar events" on public.calendar_events for SELECT to public using (true);
create policy "Anyone can remove calendar events" on public.calendar_events for DELETE to public using (true);
create policy "Allow public delete on it_calendar_events" on public.it_calendar_events for DELETE to public using (true);
create policy "Allow public insert on it_calendar_events" on public.it_calendar_events for INSERT to public with check (true);
create policy "Allow public read on it_calendar_events" on public.it_calendar_events for SELECT to public using (true);
create policy "Allow public insert on it_personal_calendars" on public.it_personal_calendars for INSERT to public with check (true);
create policy "Allow public read on it_personal_calendars" on public.it_personal_calendars for SELECT to public using (true);
create policy "Allow public update on it_personal_calendars" on public.it_personal_calendars for UPDATE to public using (true);
create policy "Allow public delete on medtech_calendar_events" on public.medtech_calendar_events for DELETE to public using (true);
create policy "Allow public insert on medtech_calendar_events" on public.medtech_calendar_events for INSERT to public with check (true);
create policy "Allow public read access on medtech_calendar_events" on public.medtech_calendar_events for SELECT to public using (true);
create policy "Allow public insert on medtech_personal_calendars" on public.medtech_personal_calendars for INSERT to public with check (true);
create policy "Allow public read access on medtech_personal_calendars" on public.medtech_personal_calendars for SELECT to public using (true);
create policy "Anyone can create personal calendars" on public.personal_calendars for INSERT to public with check (true);
create policy "Anyone can delete personal calendars" on public.personal_calendars for DELETE to public using (true);
create policy "Anyone can read personal calendars" on public.personal_calendars for SELECT to public using (true);
create policy "Anyone can update personal calendars" on public.personal_calendars for UPDATE to public using (true);
create policy "Allow public delete on realestate_calendar_events" on public.realestate_calendar_events for DELETE to public using (true);
create policy "Allow public insert on realestate_calendar_events" on public.realestate_calendar_events for INSERT to public with check (true);
create policy "Allow public read access on realestate_calendar_events" on public.realestate_calendar_events for SELECT to public using (true);
create policy "Allow public insert on realestate_personal_calendars" on public.realestate_personal_calendars for INSERT to public with check (true);
create policy "Allow public read access on realestate_personal_calendars" on public.realestate_personal_calendars for SELECT to public using (true);
