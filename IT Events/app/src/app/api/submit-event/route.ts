import { NextRequest, NextResponse } from 'next/server';
import { checkSubmission } from '@/lib/submission-guard';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

/** Submission emails always go to this fixed recipient (not configurable). */
const NOTIFY_TO = 'carl-friedrich@logivalue.com';
/** Sender; can be set per environment with RESEND_FROM. */
const NOTIFY_FROM = process.env.RESEND_FROM || 'IT & Security Events <onboarding@resend.dev>';

/** Escape user-supplied text before placing it in the email HTML. */
function escapeHtml(value: unknown): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Send a "new event submission" email through the Resend REST API.
 * Skips quietly when RESEND_API_KEY is not set and logs (but swallows)
 * delivery errors, so a mail problem never blocks a submission.
 * Returns true when Resend accepted the email.
 */
async function notifyByEmail(fields: Record<string, string | undefined | null>): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.warn('RESEND_API_KEY not set; skipping submission email');
    return false;
  }

  const rows: [string, unknown][] = [
    ['Event', fields.event_name],
    ['Date', fields.end_date ? `${fields.start_date} - ${fields.end_date}` : fields.start_date],
    ['Location', `${fields.location}, ${fields.country}`],
    ['Venue', fields.venue],
    ['Website', fields.website_url],
    ['Segment', fields.segment],
    ['Tags', fields.tags],
    ['Description', fields.description],
    ['Submitted by', `${fields.submitter_name} <${fields.submitter_email}>`],
  ];
  const html =
    '<h2 style="font-family:sans-serif">New event submission</h2>' +
    '<table style="font-family:sans-serif;font-size:14px;border-collapse:collapse">' +
    rows
      .filter(([, v]) => v)
      .map(
        ([k, v]) =>
          `<tr><td style="padding:4px 12px 4px 0;color:#6e6e73;vertical-align:top">${k}</td>` +
          `<td style="padding:4px 0">${escapeHtml(v).replace(/\n/g, '<br>')}</td></tr>`
      )
      .join('') +
    '</table><p style="font-family:sans-serif;font-size:13px;color:#6e6e73">' +
    'Saved as pending in the event_submissions table in Supabase.</p>';
  const text = rows.filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`).join('\n');

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: NOTIFY_FROM,
        to: [NOTIFY_TO],
        reply_to: fields.submitter_email || undefined,
        subject: `New it event submission: ${fields.event_name}`,
        html,
        text,
      }),
    });
    if (!res.ok) {
      console.error('Resend email failed:', res.status, await res.text());
      return false;
    }
    console.info('Resend email sent:', (await res.json()).id);
    return true;
  } catch (err) {
    console.error('Resend email failed:', err);
    return false;
  }
}

/**
 * Accept a "missing event" submission from the site form, store it as
 * pending in event_submissions and email a notification.
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Spam trap, field limits and a best-effort per-IP limit.
    const guard = checkSubmission(request, body);
    if (!guard.ok) {
      if (guard.fakeSuccess) return NextResponse.json({ success: true, notified: false });
      return NextResponse.json({ error: guard.error }, { status: guard.status });
    }

    const {
      submitter_name,
      submitter_email,
      event_name,
      start_date,
      end_date,
      location,
      country,
      venue,
      website_url,
      description,
      tags,
      segment,
    } = body;

    // Validate required fields
    if (!submitter_name || !submitter_email || !event_name || !start_date || !location || !country) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(submitter_email)) {
      return NextResponse.json(
        { error: 'Invalid email format' },
        { status: 400 }
      );
    }

    // Insert into database
    const { error } = await supabase
      .from('it_event_submissions')
      .insert({
        submitter_name,
        submitter_email,
        event_name,
        start_date,
        end_date: end_date || null,
        location,
        country,
        venue: venue || null,
        website_url: website_url || null,
        description: description || null,
        tags: tags || null,
        segment: segment || null,
        status: 'pending',
      });

    if (error) {
      console.error('Supabase error:', error);
      return NextResponse.json(
        { error: 'Failed to submit event. Please try again.' },
        { status: 500 }
      );
    }

    // Email notification via Resend (never fails the request)
    const notified = await notifyByEmail({
      submitter_name,
      submitter_email,
      event_name,
      start_date,
      end_date,
      location,
      country,
      venue,
      website_url,
      description,
      tags,
      segment,
    });

    return NextResponse.json({ success: true, notified });
  } catch (error) {
    console.error('API error:', error);
    return NextResponse.json(
      { error: 'An unexpected error occurred' },
      { status: 500 }
    );
  }
}
