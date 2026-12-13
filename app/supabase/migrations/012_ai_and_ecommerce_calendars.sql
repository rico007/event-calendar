-- 012: two new calendars, AI Events (ai_*) and E-Commerce Events (ecommerce_*).
-- Same structure and security model as the medtech calendar:
--   * events: public read only (writes via service role / MCP),
--   * submissions: public insert only, length limits,
--   * personal calendars: closed tables, reachable only through the token-checked cal_* RPCs.
-- Grants are tighter than the older tables: anon gets only SELECT on events and INSERT on submissions.

-- ---------- ai: AI Events ----------
create table public.ai_events (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  start_date date not null,
  end_date date not null,
  timing text default 'Future',
  location text not null,
  description text,
  country text not null,
  visitor_count text,
  website_url text,
  industry text not null,
  focus_area text,
  color_code text,
  target_group text,
  characteristic text,
  goal text,
  cost_participants text,
  cost_booth text,
  comment text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);
create index ai_events_start_date_idx on public.ai_events (start_date);

create table public.ai_event_submissions (
  id uuid primary key default gen_random_uuid(),
  submitter_name text not null,
  submitter_email text not null,
  event_name text not null,
  start_date date not null,
  end_date date,
  location text not null,
  country text not null,
  venue text,
  website_url text,
  description text,
  tags text,
  status text default 'pending',
  created_at timestamptz default now(),
  constraint ai_event_submissions_length_limits check (
    coalesce(length(submitter_name), 0) <= 100 and coalesce(length(submitter_email), 0) <= 200 and
    coalesce(length(event_name), 0) <= 200 and coalesce(length(location), 0) <= 200 and
    coalesce(length(country), 0) <= 100 and coalesce(length(venue), 0) <= 200 and
    coalesce(length(website_url), 0) <= 500 and coalesce(length(description), 0) <= 3000 and
    coalesce(length(tags), 0) <= 1000)
);

create table public.ai_personal_calendars (
  id uuid primary key default gen_random_uuid(),
  token text not null unique,
  name text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table public.ai_calendar_events (
  calendar_id uuid not null references public.ai_personal_calendars(id) on delete cascade,
  event_id uuid not null references public.ai_events(id) on delete cascade,
  added_at timestamptz default now(),
  primary key (calendar_id, event_id)
);
create index ai_calendar_events_event_id_idx on public.ai_calendar_events (event_id);

alter table public.ai_events enable row level security;
alter table public.ai_event_submissions enable row level security;
alter table public.ai_personal_calendars enable row level security;
alter table public.ai_calendar_events enable row level security;

-- Public: read events, insert submissions. Calendar tables have no policies (RPC only).
create policy "Allow public read access on ai_events" on public.ai_events for select using (true);
create policy "Allow public insert on ai_event_submissions" on public.ai_event_submissions for insert with check (true);

revoke all on public.ai_events, public.ai_event_submissions, public.ai_personal_calendars, public.ai_calendar_events from anon, authenticated;
grant select on public.ai_events to anon, authenticated;
grant insert on public.ai_event_submissions to anon, authenticated;

-- ---------- ecommerce: E-Commerce Events ----------
create table public.ecommerce_events (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  start_date date not null,
  end_date date not null,
  timing text default 'Future',
  location text not null,
  description text,
  country text not null,
  visitor_count text,
  website_url text,
  industry text not null,
  focus_area text,
  color_code text,
  target_group text,
  characteristic text,
  goal text,
  cost_participants text,
  cost_booth text,
  comment text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);
create index ecommerce_events_start_date_idx on public.ecommerce_events (start_date);

create table public.ecommerce_event_submissions (
  id uuid primary key default gen_random_uuid(),
  submitter_name text not null,
  submitter_email text not null,
  event_name text not null,
  start_date date not null,
  end_date date,
  location text not null,
  country text not null,
  venue text,
  website_url text,
  description text,
  tags text,
  status text default 'pending',
  created_at timestamptz default now(),
  constraint ecommerce_event_submissions_length_limits check (
    coalesce(length(submitter_name), 0) <= 100 and coalesce(length(submitter_email), 0) <= 200 and
    coalesce(length(event_name), 0) <= 200 and coalesce(length(location), 0) <= 200 and
    coalesce(length(country), 0) <= 100 and coalesce(length(venue), 0) <= 200 and
    coalesce(length(website_url), 0) <= 500 and coalesce(length(description), 0) <= 3000 and
    coalesce(length(tags), 0) <= 1000)
);

create table public.ecommerce_personal_calendars (
  id uuid primary key default gen_random_uuid(),
  token text not null unique,
  name text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table public.ecommerce_calendar_events (
  calendar_id uuid not null references public.ecommerce_personal_calendars(id) on delete cascade,
  event_id uuid not null references public.ecommerce_events(id) on delete cascade,
  added_at timestamptz default now(),
  primary key (calendar_id, event_id)
);
create index ecommerce_calendar_events_event_id_idx on public.ecommerce_calendar_events (event_id);

alter table public.ecommerce_events enable row level security;
alter table public.ecommerce_event_submissions enable row level security;
alter table public.ecommerce_personal_calendars enable row level security;
alter table public.ecommerce_calendar_events enable row level security;

-- Public: read events, insert submissions. Calendar tables have no policies (RPC only).
create policy "Allow public read access on ecommerce_events" on public.ecommerce_events for select using (true);
create policy "Allow public insert on ecommerce_event_submissions" on public.ecommerce_event_submissions for insert with check (true);

revoke all on public.ecommerce_events, public.ecommerce_event_submissions, public.ecommerce_personal_calendars, public.ecommerce_calendar_events from anon, authenticated;
grant select on public.ecommerce_events to anon, authenticated;
grant insert on public.ecommerce_event_submissions to anon, authenticated;

-- Register both sites for the cal_* functions.
create or replace function private.cal_tables(p_site text)
 returns text[]
 language sql
 immutable
 set search_path to ''
as $function$
  select case p_site
    when 'logistics'  then array['personal_calendars', 'calendar_events', 'events']
    when 'energy'     then array['energy_personal_calendars', 'energy_calendar_events', 'energy_events']
    when 'realestate' then array['realestate_personal_calendars', 'realestate_calendar_events', 'realestate_events']
    when 'medtech'    then array['medtech_personal_calendars', 'medtech_calendar_events', 'medtech_events']
    when 'it'         then array['it_personal_calendars', 'it_calendar_events', 'it_events']
    when 'ai'         then array['ai_personal_calendars', 'ai_calendar_events', 'ai_events']
    when 'ecommerce'  then array['ecommerce_personal_calendars', 'ecommerce_calendar_events', 'ecommerce_events']
  end
$function$;
