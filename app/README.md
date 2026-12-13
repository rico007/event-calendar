This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Event data notes

Events live in the Supabase table `events`. Some legacy columns hold other data: `focus_area` is the logo URL, `target_group` holds comma-separated tags, `characteristic` holds aliases.

### Logistics focus (`events.focus`)

Each event has a `focus` level, shown as a badge on event cards and filterable under "Logistics focus" on `/events`:

| Value | Label | Meaning |
|---|---|---|
| `core` | Core logistics | Logistics, supply chain, transport, warehouse automation, fulfilment or logistics real estate is the topic |
| `adjacent` | Adjacent | Neighbouring field: packaging, general automation, procurement, e-commerce, commercial vehicles, rail technology |
| `customer` | Customer industry | A fair for another industry (food, agriculture, automotive, fashion ...) where logistics providers meet customers |

The column allows only these three values or null. Null events are hidden when a focus filter is active. Labels and badge colours are defined in `FOCUS_LEVELS` in `src/lib/types.ts`. The initial classification (2026-12-13) is in `data/focus/event_focus_review.csv`. New events need a `focus` value set when they are inserted.

### Year and past/upcoming events

The site title, header and submission form are set to the current calendar year (2027 since December 2026); update `CALENDAR_YEAR` in `src/lib/api.ts` (drives the home page figures), `src/app/layout.tsx`, `src/components/layout/Header.tsx` and the date limits in `EventSubmissionForm.tsx` at the next year change. Whether an event is past or upcoming is computed from its `end_date` in `src/lib/api.ts`; the stored `timing` column is not relied on.

## Event submissions ("Missing an event?")

The form in the header posts to `src/app/api/submit-event/route.ts`, which:

1. Stores the submission in the Supabase table `event_submissions` with status `pending`.
   The table accepts public inserts only; there is no public read policy (migration
   `004_event_submissions_no_public_read.sql`), because rows contain submitter names and
   email addresses. Review submissions in the Supabase dashboard.
2. Emails a notification through Resend. Set these on the Vercel project (Production):

   | Variable | Required | Default |
   |---|---|---|
   | `RESEND_API_KEY` | yes, otherwise no email is sent | - |
   | `RESEND_FROM` | recommended, an address on a domain verified in Resend | `Logistics Events <onboarding@resend.dev>` (Resend test sender, only delivers to the Resend account owner) |

   Submissions are always emailed to carl-friedrich@logivalue.com (fixed in the route).
   These are read at runtime, so they must exist in Vercel, not only in the local env file.
   Email errors are logged and never block a submission. The API reply includes
   `notified: true` when Resend accepted the email, which makes it easy to test.

## Deploying

The Vercel project has no environment variables; the Supabase URL and anon key come from `.env.local` at build time. Deploy with a local prebuilt build:

```bash
vercel build --prod
vercel deploy --prebuilt --prod
```
