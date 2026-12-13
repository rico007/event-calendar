# E-Commerce Events 2027

Public calendar of e-commerce, online retail, marketplace and D2C trade fairs,
conferences and summits in Germany and Europe. Next.js 16 + Tailwind v4, data in Supabase.
Live at https://ecommerce-events-app.vercel.app (Vercel project `ecommerce-events-app`, Web Analytics on).

## How it works

- **Events** are read from the Supabase table `ecommerce_events` (`src/lib/api.ts`). Visitors can only read it;
  rows are added with the service role or the Supabase MCP. Tags live in `target_group` (comma separated).
  Cards show a calendar date tile when there is no logo (`focus_area`).
- **Personal calendars** live in `ecommerce_personal_calendars` / `ecommerce_calendar_events`. These tables are closed;
  the app reaches them only through the token-checked `cal_*` RPC functions with site key `'ecommerce'`
  (`src/lib/calendar.ts`, migrations 008 and 012).
- **"Missing an event?"** posts to `src/app/api/submit-event/route.ts`: honeypot, field limits and an IP rate
  limit (`src/lib/submission-guard.ts`), then an insert into `ecommerce_event_submissions` (insert-only, no public
  read) and a Resend email, always to carl-friedrich@logivalue.com. Review submissions in the Supabase dashboard.
- The site was generated from the MedTech app with `app/scripts/create_calendar_site.py`
  using `app/data/new-sites/ecommerce.json`; the shared design comes from the Logistics calendar.

## Environment variables

| Name | Where | Purpose |
|------|-------|---------|
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Vercel | Supabase client (anon key is public by design) |
| `RESEND_API_KEY` | Vercel (secret) | Submission emails; without it submissions are still saved and the API returns `notified: false` |
| `RESEND_FROM` | Vercel (secret) | Sender, `E-Commerce Events <events@logivalue.com>` |

Event names carry the edition year (for example "OMR Festival 2027").

## 2027 data

`research-2027/` (next to this app folder) holds the research of December 2026: the agents' JSON files, the
generated `insert_2027.sql` and `review_2027.csv` (every inserted event with source and research notes).
Rebuild with `python3 app/scripts/build_new_site_insert.py ecommerce`.

## Develop and deploy

```bash
npm install
vercel pull --yes --environment production
npm run dev                          # http://localhost:3000
vercel build --prod --yes && vercel deploy --prebuilt --prod --yes
```
