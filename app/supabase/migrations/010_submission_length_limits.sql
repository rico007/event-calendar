-- Length limits on the public submission tables, matching the form check in
-- src/lib/submission-guard.ts. The tables accept direct inserts with the anon
-- key, so the limits must also hold in the database. NOT VALID: applies to new
-- rows only; existing rows are left untouched.
do $$
declare
  t text;
  lim jsonb := '{"submitter_name":100,"submitter_email":200,"event_name":200,"location":200,
                 "country":100,"venue":200,"website_url":500,"description":3000,"tags":1000,"segment":50}';
  conds text;
begin
  foreach t in array array['event_submissions','energy_event_submissions','realestate_event_submissions',
                           'medtech_event_submissions','it_event_submissions'] loop
    select string_agg(format('coalesce(length(%I), 0) <= %s', c.column_name, lim->>c.column_name), ' and ')
      into conds
      from information_schema.columns c
     where c.table_schema = 'public' and c.table_name = t and lim ? c.column_name;
    execute format('alter table public.%I drop constraint if exists %I', t, t || '_length_limits');
    execute format('alter table public.%I add constraint %I check (%s) not valid', t, t || '_length_limits', conds);
  end loop;
end $$;
