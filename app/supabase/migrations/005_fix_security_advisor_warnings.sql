-- Fixes the Supabase security advisor findings on the shared database
-- (applied 2026-12-13 via MCP as migration "fix_security_advisor_warnings").

-- 1. View runs with the caller's permissions (RLS applies) instead of the owner's.
alter view public.events_by_month set (security_invoker = true);

-- 2. Pin search_path on functions so they cannot be hijacked via a changed path.
alter function public.update_updated_at_column() set search_path = public, pg_temp;
alter function public.update_updated_at() set search_path = public, pg_temp;
alter function public.get_calendar_events(text) set search_path = public, pg_temp;
alter function public.get_unique_industries() set search_path = public, pg_temp;
alter function public.get_unique_countries() set search_path = public, pg_temp;
alter function public.notify_google_chat_submission() set search_path = public, pg_temp;

-- 3. pg_net is not relocatable: reinstall it in the extensions schema.
--    Its functions stay in the "net" schema, so net.http_post calls are unchanged.
drop extension pg_net;
create extension pg_net with schema extensions;
grant usage on schema net to anon, authenticated, service_role, postgres, supabase_functions_admin;
