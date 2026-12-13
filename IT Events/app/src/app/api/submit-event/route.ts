import { NextRequest, NextResponse } from 'next/server';
import { checkSubmission } from '@/lib/submission-guard';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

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
    const { data, error } = await supabase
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
        segment: segment || 'IT',
        status: 'pending',
      })
      .select()
      .single();

    if (error) {
      console.error('Supabase error:', error);
      return NextResponse.json(
        { error: 'Failed to submit event. Please try again.' },
        { status: 500 }
      );
    }

    // Send Google Chat notification
    const webhookUrl = process.env.GOOGLE_CHAT_WEBHOOK_URL;
    if (webhookUrl) {
      try {
        const chatMessage = {
          text: `📅 *New IT Event Submission*\n\n*Event:* ${event_name}\n*Segment:* ${segment || 'IT'}\n*Date:* ${start_date}${end_date ? ` - ${end_date}` : ''}\n*Location:* ${location}, ${country}\n*Submitted by:* ${submitter_name} (${submitter_email})${website_url ? `\n*Website:* ${website_url}` : ''}${description ? `\n*Description:* ${description}` : ''}`
        };
        await fetch(webhookUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(chatMessage),
        });
      } catch (chatError) {
        console.error('Google Chat notification failed:', chatError);
        // Don't fail the request if notification fails
      }
    }

    return NextResponse.json({ success: true, id: data.id });
  } catch (error) {
    console.error('API error:', error);
    return NextResponse.json(
      { error: 'An unexpected error occurred' },
      { status: 500 }
    );
  }
}
