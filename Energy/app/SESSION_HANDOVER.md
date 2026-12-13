# Session Handover - Logistics Events 2026

## Project Overview
A logistics events calendar website for Germany/Netherlands professionals, built with Next.js 16.1.1 and Supabase.

**Production URL:** https://app-puce-eta-76.vercel.app

## Current State

### Deployed & Working
- Event browsing with filters (category, country, industry, date)
- Personal calendar system with unique tokens per user
- iCal subscription feed with edit link in event descriptions
- Team banner with photos, LinkedIn links, Logivalue logo
- "Missing an event?" submission form
- Dark/light mode toggle
- Responsive design

### Personal Calendar Flow
1. Each visitor gets a unique 12-char token stored in localStorage
2. Token persists in Supabase `personal_calendars` table
3. Users can add/remove events from their calendar
4. Subscribe via iCal: `/api/calendar/[token]/ical`
5. Each iCal event includes edit link: `/calendar/[token]`

## Tech Stack
- **Framework:** Next.js 16.1.1 (App Router)
- **Database:** Supabase (hosted)
- **Deployment:** Vercel
- **Styling:** Tailwind CSS
- **Icons:** Lucide React

## Key Files

### Core Components
- `src/components/layout/Header.tsx` - Navigation, theme toggle, submit button
- `src/components/layout/TeamBanner.tsx` - Team members with LinkedIn
- `src/components/events/EventCardWithCalendar.tsx` - Event tiles with logo
- `src/components/events/EventFilters.tsx` - Collapsible filter sections
- `src/components/events/EventSubmissionForm.tsx` - Event submission modal

### API Routes
- `src/app/api/calendar/[token]/ical/route.ts` - iCal feed generation
- `src/app/api/submit-event/route.ts` - Event submission endpoint

### Library
- `src/lib/calendar.ts` - Calendar CRUD, iCal generation
- `src/lib/supabase.ts` - Supabase client
- `src/lib/types.ts` - TypeScript interfaces

## Completed Tasks

### ✅ 1. Create `event_submissions` table in Supabase
Migration created: `supabase/migrations/003_event_submissions.sql`

### ✅ 2. Google Chat webhook for submission alerts
Configured in `.env.local` and implemented in `submit-event/route.ts`.
Sends notification on each new event submission.

### ✅ 3. Delete 2025 events from Supabase
All events prior to 2026 have been removed.

### ✅ 4. Team images added locally
All images present in `/public/team/`:
- jan-schneider.jpg
- carl-friedrich.jpg
- moritz-dassing.jpg

Logo in `/public/logivalue-logo.png`

## Known Issues

### Local Dev Server Cache Corruption
The `.next` cache has become corrupted. To fix:
```bash
rm -rf .next && npm run dev
```

### API 404s in logs
Seeing 404s for `/api/v1/auth/me` and similar - these are from browser extensions, not the app.

## Environment Variables

### Required in Vercel
- `NEXT_PUBLIC_SUPABASE_URL` - Supabase project URL
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` - Supabase anon key
- `NEXT_PUBLIC_SITE_URL` - Production URL (for iCal edit links)

### Optional
- `GOOGLE_CHAT_WEBHOOK_URL` - For submission alerts (configured ✅)

## Deployment

```bash
cd "/Users/carl-friedrichricozuknyphausen/Documents/Event Calendar/app"
npx vercel --prod --yes
```

## Database Schema (Supabase)

### Tables
- `events` - All logistics events
- `personal_calendars` - User calendar tokens
- `calendar_events` - Junction table (calendar ↔ events)
- `event_submissions` - Submitted events (needs creation)

## Team Members (TeamBanner.tsx)
1. Dr. Jan Schneider - Director Supply Chain at SHK Deutschland
2. Carl-Friedrich zu Knyphausen - Managing Director Logivalue GmbH
3. Moritz Dassing - Experienced Supply Chain Professional

## Recent Changes (This Session)
1. Added Google Chat webhook notification for event submissions
2. All pending tasks from previous session completed
3. Updated SESSION_HANDOVER.md to reflect current status

## Git Status
Untracked files:
- `.claude/` - Claude Code config
- CSV files (event data sources)
- `index.html` - Original static page

---
*Last updated: 2026-01-11*
