-- Move the Google Chat webhook URL out of the trigger function into Supabase Vault.
-- Applied 2026-12-13 via MCP as migration "move_chat_webhook_to_vault".
-- The URL is never written in this file: step 1 copies it from the old function
-- body into the Vault secret "google_chat_webhook_url". To change the webhook
-- later, update that secret in the dashboard (Project Settings > Vault) or with
--   select vault.update_secret(id, '<new url>') from vault.secrets
--    where name = 'google_chat_webhook_url';

-- 1. Copy the webhook URL out of the function body into Vault.
do $$
declare v_url text;
begin
  select substring(prosrc from 'https://chat\.googleapis\.com[^'']*') into v_url
    from pg_proc where oid = 'public.notify_google_chat_submission()'::regprocedure;
  if v_url is null then raise exception 'webhook URL not found in function body'; end if;
  if not exists (select 1 from vault.secrets where name = 'google_chat_webhook_url') then
    perform vault.create_secret(v_url, 'google_chat_webhook_url',
      'Google Chat webhook for new logistics event submissions (trigger on_new_submission)');
  end if;
end $$;

-- 2. Read the URL from Vault at runtime. SECURITY DEFINER because the trigger fires as
--    the visitor (anon), who cannot read Vault. Skips silently if the secret is missing.
create or replace function public.notify_google_chat_submission()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $function$
DECLARE
  v_url text;
BEGIN
  SELECT decrypted_secret INTO v_url
    FROM vault.decrypted_secrets
   WHERE name = 'google_chat_webhook_url'
   LIMIT 1;

  IF v_url IS NOT NULL THEN
    PERFORM net.http_post(
      url := v_url,
      headers := '{"Content-Type": "application/json"}'::jsonb,
      body := jsonb_build_object(
        'text', format(
          '*New Event Submission* 🎉

  *Event:* %s
  *Date:* %s
  *Location:* %s, %s
  *Website:* %s

  *Submitted by:* %s (%s)

  _Review in Supabase dashboard_',
          NEW.event_name,
          NEW.start_date::text,
          NEW.location,
          NEW.country,
          COALESCE(NEW.website_url, 'N/A'),
          NEW.submitter_name,
          NEW.submitter_email
        )
      )
    );
  END IF;
  RETURN NEW;
END;
$function$;

revoke all on function public.notify_google_chat_submission() from public, anon, authenticated;
