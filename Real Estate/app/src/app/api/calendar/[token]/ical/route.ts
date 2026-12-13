import { NextRequest, NextResponse } from 'next/server';
import { getCalendarByToken, getCalendarEvents, generateICalFeed } from '@/lib/calendar';

/**
 * GET /api/calendar/[token]/ical
 * Returns an iCal feed for the specified calendar token.
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ token: string }> }
) {
  const { token } = await params;

  if (!token) {
    return new NextResponse('Calendar token is required', { status: 400 });
  }

  const calendar = await getCalendarByToken(token);
  if (!calendar) {
    return new NextResponse('Calendar not found', { status: 404 });
  }

  const events = await getCalendarEvents(token);
  const icalContent = generateICalFeed(events, calendar.name || 'Real Estate Events Calendar', token);

  return new NextResponse(icalContent, {
    status: 200,
    headers: {
      'Content-Type': 'text/calendar; charset=utf-8',
      'Content-Disposition': `attachment; filename="${calendar.name || 'calendar'}.ics"`,
      'Cache-Control': 'no-cache, no-store, must-revalidate',
    },
  });
}
