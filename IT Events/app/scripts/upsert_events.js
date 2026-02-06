/**
 * Script to upsert IT & Security events from XLSX to Supabase
 * Filters for IT and Security events only
 */

const XLSX = require('xlsx');
const path = require('path');
const { createClient } = require('@supabase/supabase-js');

// Supabase configuration - use same as Energy app
const SUPABASE_URL = 'https://chdbssstiuvxlaqczjtr.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNoZGJzc3N0aXV2eGxhcWN6anRyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njc3OTU0NjksImV4cCI6MjA4MzM3MTQ2OX0.scOdAhwk_khptZJe0nbPXdIVu9Q6ZT4UxNBH_LQtD2E';

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

function parseDate(dateStr) {
  if (!dateStr) return null;

  // Handle various date formats
  const months = {
    'januar': '01', 'january': '01',
    'februar': '02', 'february': '02',
    'märz': '03', 'march': '03',
    'april': '04',
    'mai': '05', 'may': '05',
    'juni': '06', 'june': '06',
    'juli': '07', 'july': '07',
    'august': '08',
    'september': '09',
    'oktober': '10', 'october': '10',
    'november': '11',
    'dezember': '12', 'december': '12'
  };

  // Try ISO format first
  if (/^\d{4}-\d{2}-\d{2}/.test(dateStr)) {
    return dateStr.split('T')[0];
  }

  // Try DD.MM.YYYY format
  const dmyMatch = dateStr.match(/(\d{1,2})\.(\d{1,2})\.(\d{4})/);
  if (dmyMatch) {
    return `${dmyMatch[3]}-${dmyMatch[2].padStart(2, '0')}-${dmyMatch[1].padStart(2, '0')}`;
  }

  // Try German format "DD. Month YYYY"
  for (const [monthName, monthNum] of Object.entries(months)) {
    const regex = new RegExp(`(\\d{1,2})\\.?\\s*${monthName}\\s*(\\d{4})?`, 'i');
    const match = dateStr.match(regex);
    if (match) {
      const day = match[1].padStart(2, '0');
      const year = match[2] || '2026';
      return `${year}-${monthNum}-${day}`;
    }
  }

  // Try "Month YYYY" format (use 15th as default day)
  for (const [monthName, monthNum] of Object.entries(months)) {
    if (dateStr.toLowerCase().includes(monthName)) {
      const yearMatch = dateStr.match(/\d{4}/);
      const year = yearMatch ? yearMatch[0] : '2026';
      return `${year}-${monthNum}-15`;
    }
  }

  return null;
}

function parseEndDate(dateStr, startDate) {
  if (!dateStr) return startDate;

  // Handle date ranges like "10./11. März 2026" or "10-12 März 2026"
  const rangeMatch = dateStr.match(/(\d{1,2})\s*[\.\-\/]\s*(\d{1,2})\.?\s*([\wäöü]+)\s*(\d{4})?/i);
  if (rangeMatch && startDate) {
    const endDay = rangeMatch[2].padStart(2, '0');
    // Use same month and year from start date
    return startDate.slice(0, 8) + endDay;
  }

  // Try parsing as a separate date
  const parsed = parseDate(dateStr);
  return parsed || startDate;
}

async function main() {
  console.log('Reading IT_Events_2026_DATABASE.xlsx...\n');

  const xlsxPath = path.join(__dirname, '../../IT_Events_2026_DATABASE.xlsx');
  const workbook = XLSX.readFile(xlsxPath);
  const worksheet = workbook.Sheets[workbook.SheetNames[0]];
  const rows = XLSX.utils.sheet_to_json(worksheet);

  console.log(`Total events in file: ${rows.length}`);

  // Filter for IT and Security events only
  const itSecurityEvents = rows.filter(row => {
    const segment = row.Segment;
    return segment === 'IT' || segment === 'Security';
  });

  console.log(`IT & Security events: ${itSecurityEvents.length}\n`);

  let success = 0;
  let failed = 0;
  let skipped = 0;

  for (const row of itSecurityEvents) {
    const eventName = row['Event Name'];
    const datesStr = row['2026 Dates'] || '';

    // Parse dates
    let startDate = parseDate(datesStr);
    let endDate = parseEndDate(datesStr, startDate);

    if (!startDate) {
      console.log(`⚠ Skipped (invalid date): ${eventName} - "${datesStr}"`);
      skipped++;
      continue;
    }

    // Determine timing based on date
    const timing = new Date(startDate) > new Date() ? 'Future' : 'Past';

    const event = {
      name: eventName,
      start_date: startDate,
      end_date: endDate || startDate,
      timing: timing,
      location: row.City || 'TBD',
      country: row.Country || 'Germany',
      description: row.Summary || null,
      website_url: row.Website || null,
      industry: 'Conference',
      focus_area: row['Logo URL'] || null,
      target_group: row.Tags || null,
      characteristic: row.Venue || null,
      segment: row.Segment || 'IT',
    };

    // Check if event exists
    const { data: existing } = await supabase
      .from('it_events')
      .select('id')
      .eq('name', event.name)
      .single();

    if (existing) {
      // Update existing
      const { error } = await supabase
        .from('it_events')
        .update(event)
        .eq('id', existing.id);

      if (error) {
        console.log(`✗ Failed to update: ${eventName} - ${error.message}`);
        failed++;
      } else {
        console.log(`↻ Updated: ${eventName}`);
        success++;
      }
    } else {
      // Insert new
      const { error } = await supabase
        .from('it_events')
        .insert(event);

      if (error) {
        console.log(`✗ Failed to insert: ${eventName} - ${error.message}`);
        failed++;
      } else {
        console.log(`✓ Inserted: ${eventName}`);
        success++;
      }
    }
  }

  console.log('\n=== Summary ===');
  console.log(`Total IT & Security events: ${itSecurityEvents.length}`);
  console.log(`Success: ${success}`);
  console.log(`Failed: ${failed}`);
  console.log(`Skipped (invalid dates): ${skipped}`);
}

main().catch(console.error);
