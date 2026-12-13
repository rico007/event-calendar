-- Personal calendars ("My Calendar"), step 2 of 2: close direct table access.
-- All five sites use the token-checked cal_* functions (migration 008) since
-- 2026-12-13, so visitors no longer need any policy on these tables. With RLS
-- on and no policies, the anon key can neither list nor change calendars.
-- Rollback (recreates the old open policies): rollback/009_rollback.sql
do $$
declare p record;
begin
  for p in select policyname, tablename from pg_policies
           where schemaname = 'public' and tablename ~ '(personal_calendars|calendar_events)$' loop
    execute format('drop policy %I on public.%I', p.policyname, p.tablename);
  end loop;
end $$;

-- The old helper runs with the caller's rights and returns nothing now; drop it.
drop function if exists public.get_calendar_events(text);

-- The sites have no logins: only anon (visitors) and service_role need the functions.
revoke execute on function public.cal_create(text, text), public.cal_get(text, text),
  public.cal_rename(text, text, text), public.cal_add_event(text, text, uuid),
  public.cal_remove_event(text, text, uuid), public.cal_events(text, text),
  public.cal_has_event(text, text, uuid) from authenticated;

-- Expected security advisor notes after this migration (intended design):
-- "RLS enabled, no policy" on the calendar tables, and "anon can execute
-- SECURITY DEFINER function" for cal_*: each function requires the secret token.
