-- Personal calendars ("My Calendar"), step 1 of 2: token-only access functions.
--
-- Before this, every visitor could list all calendars and their secret tokens
-- and edit or delete any of them. These functions take the secret token and
-- never expose other calendars. They run as the table owner (SECURITY DEFINER)
-- so the open table policies can be dropped afterwards (migration 009).
-- Each site passes its name; private.cal_tables maps it to fixed table names.
-- Also adds dedicated Energy calendar tables: Energy used the logistics tables,
-- whose event_id points at public.events, so energy events could never be saved.

-- Energy calendar tables (mirror the medtech ones), locked: no policies.
create table if not exists public.energy_personal_calendars (
  id uuid primary key default gen_random_uuid(),
  token text not null unique,
  name text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);
create table if not exists public.energy_calendar_events (
  calendar_id uuid not null references public.energy_personal_calendars(id) on delete cascade,
  event_id uuid not null references public.energy_events(id) on delete cascade,
  added_at timestamptz default now(),
  primary key (calendar_id, event_id)
);
alter table public.energy_personal_calendars enable row level security;
alter table public.energy_calendar_events enable row level security;

-- Site name -> [calendars table, link table, events table]. Not exposed via the API.
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create or replace function private.cal_tables(p_site text)
returns text[] language sql immutable set search_path = '' as $$
  select case p_site
    when 'logistics'  then array['personal_calendars', 'calendar_events', 'events']
    when 'energy'     then array['energy_personal_calendars', 'energy_calendar_events', 'energy_events']
    when 'realestate' then array['realestate_personal_calendars', 'realestate_calendar_events', 'realestate_events']
    when 'medtech'    then array['medtech_personal_calendars', 'medtech_calendar_events', 'medtech_events']
    when 'it'         then array['it_personal_calendars', 'it_calendar_events', 'it_events']
  end
$$;

/** Resolve and validate site + token; raises on bad input. */
create or replace function private.cal_check(p_site text, p_token text)
returns text[] language plpgsql immutable set search_path = '' as $$
declare t text[] := private.cal_tables(p_site);
begin
  if t is null then raise exception 'unknown site'; end if;
  if p_token is not null and (length(p_token) < 8 or length(p_token) > 64) then
    raise exception 'invalid token';
  end if;
  return t;
end $$;

/** Create a calendar with a server-generated random token; returns it as JSON. */
create or replace function public.cal_create(p_site text, p_name text default null)
returns json language plpgsql security definer set search_path = '' as $$
declare t text[] := private.cal_check(p_site, null); r json;
begin
  execute format(
    'insert into public.%I (token, name) values ($1, $2)
     returning json_build_object(''id'', id, ''token'', token, ''name'', name,
       ''created_at'', created_at, ''updated_at'', updated_at)', t[1])
  into r using replace(gen_random_uuid()::text, '-', ''), left(nullif(btrim(p_name), ''), 100);
  return r;
end $$;

/** Return the calendar for a token, or null. */
create or replace function public.cal_get(p_site text, p_token text)
returns json language plpgsql stable security definer set search_path = '' as $$
declare t text[] := private.cal_check(p_site, p_token); r json;
begin
  execute format(
    'select json_build_object(''id'', id, ''token'', token, ''name'', name,
       ''created_at'', created_at, ''updated_at'', updated_at)
     from public.%I where token = $1', t[1])
  into r using p_token;
  return r;
end $$;

/** Rename the calendar for a token; true if it exists. */
create or replace function public.cal_rename(p_site text, p_token text, p_name text)
returns boolean language plpgsql security definer set search_path = '' as $$
declare t text[] := private.cal_check(p_site, p_token); n int;
begin
  execute format('update public.%I set name = $2, updated_at = now() where token = $1', t[1])
  using p_token, left(nullif(btrim(p_name), ''), 100);
  get diagnostics n = row_count;
  return n > 0;
end $$;

/** Add an event to the calendar for a token; true if the calendar exists. */
create or replace function public.cal_add_event(p_site text, p_token text, p_event_id uuid)
returns boolean language plpgsql security definer set search_path = '' as $$
declare t text[] := private.cal_check(p_site, p_token); cid uuid;
begin
  execute format('select id from public.%I where token = $1', t[1]) into cid using p_token;
  if cid is null then return false; end if;
  execute format('insert into public.%I (calendar_id, event_id) values ($1, $2) on conflict do nothing', t[2])
  using cid, p_event_id;
  return true;
end $$;

/** Remove an event from the calendar for a token; true if the calendar exists. */
create or replace function public.cal_remove_event(p_site text, p_token text, p_event_id uuid)
returns boolean language plpgsql security definer set search_path = '' as $$
declare t text[] := private.cal_check(p_site, p_token); cid uuid;
begin
  execute format('select id from public.%I where token = $1', t[1]) into cid using p_token;
  if cid is null then return false; end if;
  execute format('delete from public.%I where calendar_id = $1 and event_id = $2', t[2]) using cid, p_event_id;
  return true;
end $$;

/** All events in the calendar for a token, as a JSON array of event rows. */
create or replace function public.cal_events(p_site text, p_token text)
returns json language plpgsql stable security definer set search_path = '' as $$
declare t text[] := private.cal_check(p_site, p_token); r json;
begin
  execute format(
    'select coalesce(json_agg(e order by e.start_date), ''[]''::json)
     from public.%I e join public.%I l on l.event_id = e.id
     join public.%I c on c.id = l.calendar_id where c.token = $1', t[3], t[2], t[1])
  into r using p_token;
  return r;
end $$;

/** Whether an event is in the calendar for a token. */
create or replace function public.cal_has_event(p_site text, p_token text, p_event_id uuid)
returns boolean language plpgsql stable security definer set search_path = '' as $$
declare t text[] := private.cal_check(p_site, p_token); found_it boolean;
begin
  execute format(
    'select exists (select 1 from public.%I l join public.%I c on c.id = l.calendar_id
       where c.token = $1 and l.event_id = $2)', t[2], t[1])
  into found_it using p_token, p_event_id;
  return found_it;
end $$;

-- Only the site roles may call them.
revoke all on function public.cal_create(text, text), public.cal_get(text, text),
  public.cal_rename(text, text, text), public.cal_add_event(text, text, uuid),
  public.cal_remove_event(text, text, uuid), public.cal_events(text, text),
  public.cal_has_event(text, text, uuid) from public;
grant execute on function public.cal_create(text, text), public.cal_get(text, text),
  public.cal_rename(text, text, text), public.cal_add_event(text, text, uuid),
  public.cal_remove_event(text, text, uuid), public.cal_events(text, text),
  public.cal_has_event(text, text, uuid) to anon, authenticated, service_role;
