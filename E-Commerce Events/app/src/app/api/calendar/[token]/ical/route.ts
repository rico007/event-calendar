import { NextRequest, NextResponse } from 'next/server';
import { getCalendarByToken, getCalendarEvents, generateICalFeed } from '@/lib/calendar';

/**
 * GET /api/calendar/[token]/ical
 * Returns an iCal feed for the specified calendar token.
 * This endpoint can be used by calendar apps to subscribe to the feed.
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ token: string }> }
) {
  const { token } = await params;

  if (!token) {
    return new NextResponse('Calendar token is required', { status: 400 });
  }

  // Verify calendar exists
  const calendar = await getCalendarByToken(token);
  if (!calendar) {
    return new NextResponse('Calendar not found', { status: 404 });
  }

  // Get calendar events
  const events = await getCalendarEvents(token);

  // Generate iCal feed with calendar token for edit link
  const icalContent = generateICalFeed(events, calendar.name || 'E-Commerce Events Calendar', token);

  // Return iCal response with appropriate headers
  return new NextResponse(icalContent, {
    status: 200,
    headers: {
      'Content-Type': 'text/calendar; charset=utf-8',
      'Content-Disposition': `attachment; filename="${calendar.name || 'calendar'}.ics"`,
      'Cache-Control': 'no-cache, no-store, must-revalidate',
    },
  });
}
