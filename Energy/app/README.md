# Energy Events 2027

Public calendar of energy fairs, congresses and summits (renewables, grids, storage,
hydrogen) in Germany and Europe. Next.js 16 + Tailwind v4, data in Supabase.
Live at https://energy-events-app.vercel.app.

## How it works

- **Events** are read from the Supabase table `energy_events` (`src/lib/api.ts`).
  The logo URL is stored in `focus_area`; cards fall back to a calendar date tile
  when there is no logo or it fails to load (`src/components/events/DateTile.tsx`).
- **Personal calendars** use `calendar_events` / `personal_calendars` (no login).
- **"Missing an event?"** posts to `src/app/api/submit-event/route.ts`, which stores
  the entry in `energy_event_submissions` (status `pending`) and emails a notification
  through Resend. The table allows public inserts only, there is no public read policy,
  so review submissions in the Supabase dashboard
  (migration `supabase/migrations/004_energy_event_submissions.sql`).
- The design is shared with the Logistics calendar and was ported with
  `app/scripts/port_redesign.py` using `app/data/redesign-sites/energy.json`.

## Environment variables

| Name | Where | Purpose |
|------|-------|---------|
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Vercel + local | Supabase client |
| `RESEND_API_KEY` | Vercel (secret) | Submission emails; without it submissions are still saved and the API returns `notified: false` |
| `RESEND_FROM` | Vercel | Sender, `Energy Events <events@logivalue.com>` |
| `SUBMISSION_NOTIFY_EMAIL` | optional | Recipient, defaults to carl-friedrich@logivalue.com |

Maintenance scripts in `scripts/` read the Supabase values through
`scripts/supabase-env.js` (environment or `.env.local`); keys are never hard-coded.

## 2027 data

`data/research-2027/` holds the research behind the 2027 update (December 2026):
the 2026 snapshot, per-batch results, the generated `insert_2027.sql` and
`review_2027.csv`, which lists every event with the action taken (inserted, not
inserted because no 2027 date was announced, logo fixes).

## Develop and deploy

```bash
npm install
npm run dev                          # http://localhost:3000
vercel pull --yes --environment production
vercel build --prod --yes && vercel deploy --prebuilt --prod --yes
```
