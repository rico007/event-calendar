/**
 * NOTE (2026-12-13): inserts into `events` now require the service role key;
 * this script uses the anon key and will be refused by RLS. Use
 * scripts/import-csv.ts (SUPABASE_SERVICE_KEY) for bulk loads instead.
 */
/**
 * Script to load events from JSON file into Supabase database
 * Run with: node scripts/load_events_to_supabase.js
 */

const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

// Supabase configuration
const { getSupabaseConfig } = require('./supabase-env');
const { url: SUPABASE_URL, anonKey: SUPABASE_ANON_KEY } = getSupabaseConfig();

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Parse date string like "March 4-5, 2026" or "January 28-29, 2026"
function parseDateRange(dateStr) {
  if (!dateStr) return { start: null, end: null };

  const months = {
    'january': '01', 'february': '02', 'march': '03', 'april': '04',
    'may': '05', 'june': '06', 'july': '07', 'august': '08',
    'september': '09', 'october': '10', 'november': '11', 'december': '12'
  };

  try {
    const lower = dateStr.toLowerCase();

    // Find month
    let monthNum = null;
    let monthName = null;
    for (const [name, num] of Object.entries(months)) {
      if (lower.includes(name)) {
        monthNum = num;
        monthName = name;
        break;
      }
    }
    if (!monthNum) return { start: null, end: null };

    // Find year
    const yearMatch = dateStr.match(/20\d{2}/);
    const year = yearMatch ? yearMatch[0] : '2026';

    // Find days - patterns like "4-5", "28-29", "7-13"
    const dayMatch = dateStr.match(/(\d{1,2})\s*[-–]\s*(\d{1,2})/);
    if (dayMatch) {
      const startDay = dayMatch[1].padStart(2, '0');
      const endDay = dayMatch[2].padStart(2, '0');
      return {
        start: `${year}-${monthNum}-${startDay}`,
        end: `${year}-${monthNum}-${endDay}`
      };
    }

    // Single day pattern like "March 5, 2026"
    const singleDayMatch = dateStr.match(/(\d{1,2})/);
    if (singleDayMatch) {
      const day = singleDayMatch[1].padStart(2, '0');
      return {
        start: `${year}-${monthNum}-${day}`,
        end: `${year}-${monthNum}-${day}`
      };
    }

    return { start: null, end: null };
  } catch (e) {
    console.error(`Error parsing date: ${dateStr}`, e);
    return { start: null, end: null };
  }
}

// Determine if event is past or future
function getTiming(startDate) {
  if (!startDate) return 'Future';
  const eventDate = new Date(startDate);
  const today = new Date();
  return eventDate >= today ? 'Future' : 'Past';
}

// Get primary tag as industry (for backward compatibility)
function getPrimaryIndustry(tags) {
  if (!tags || tags.length === 0) return 'Logistics';

  // Priority order for industry
  const priorityTags = [
    'Intralogistics', 'Transport', 'Shipping / Maritime', 'Air Freight',
    'Rail', 'Last Mile / Delivery', 'Supply Chain', 'Automation / Robotics',
    'E-commerce / Retail', 'Food & Beverage', 'Pharma / Healthcare',
    'Automotive', 'Fashion / Textile', 'Agriculture', 'Construction / Machinery'
  ];

  for (const tag of priorityTags) {
    if (tags.includes(tag)) return tag;
  }

  return tags[0];
}

// Transform JSON event to database format
function transformEvent(event) {
  const { start, end } = parseDateRange(event.dates);

  // Skip events without valid dates
  if (!start || !end) {
    console.log(`  ⚠️  Skipping "${event.name}" - invalid date: ${event.dates}`);
    return null;
  }

  // Build description with tags and aliases info
  let fullDescription = event.summary || '';
  if (event.tags && event.tags.length > 0) {
    fullDescription += `\n\nTags: ${event.tags.join(', ')}`;
  }
  if (event.aliases && event.aliases.length > 0) {
    fullDescription += `\n\nAlso known as: ${event.aliases.join(', ')}`;
  }

  // Build location with venue
  let location = event.city || 'TBD';
  if (event.venue) {
    location = `${event.venue}, ${event.city || ''}`.replace(/, $/, '');
  }

  // Store logo URL in focus_area temporarily (existing column)
  // Store tags in characteristic temporarily
  return {
    name: event.name,
    start_date: start,
    end_date: end,
    timing: getTiming(start),
    location: location,
    description: fullDescription || null,
    country: event.country || 'Germany',
    visitor_count: null,
    website_url: event.website || null,
    industry: getPrimaryIndustry(event.tags),
    focus_area: event.logo || null,  // Store logo URL here
    color_code: null,
    target_group: event.tags ? event.tags.join(', ') : null,  // Store tags here
    characteristic: event.aliases ? event.aliases.join(', ') : null,  // Store aliases here
    goal: null,
    cost_participants: null,
    cost_booth: null,
    comment: event.note || null
  };
}

async function main() {
  console.log('🚀 Loading events from JSON to Supabase...\n');

  // Load JSON file
  const jsonPath = path.join(__dirname, '..', '..', 'comprehensive_2026_events_v2.json');
  const data = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));

  console.log(`📊 Found ${data.validated.length} validated events`);
  console.log(`📊 Found ${data.noEdition2026.length} no-edition events`);
  console.log(`📊 Found ${data.cancelled.length} cancelled events\n`);

  // Clear existing events (optional - comment out to append)
  console.log('🗑️  Clearing existing events...');
  const { error: deleteError } = await supabase
    .from('events')
    .delete()
    .neq('id', '00000000-0000-0000-0000-000000000000'); // Delete all

  if (deleteError) {
    console.error('Error clearing events:', deleteError);
    // Continue anyway
  }

  // Transform and filter events
  const eventsToInsert = [];
  let skipped = 0;

  for (const event of data.validated) {
    const transformed = transformEvent(event);
    if (transformed) {
      eventsToInsert.push(transformed);
    } else {
      skipped++;
    }
  }

  console.log(`\n📝 Prepared ${eventsToInsert.length} events for insertion`);
  console.log(`⏭️  Skipped ${skipped} events (invalid dates)\n`);

  // Insert in batches of 50
  const batchSize = 50;
  let inserted = 0;

  for (let i = 0; i < eventsToInsert.length; i += batchSize) {
    const batch = eventsToInsert.slice(i, i + batchSize);

    const { data: insertedData, error: insertError } = await supabase
      .from('events')
      .insert(batch)
      .select();

    if (insertError) {
      console.error(`Error inserting batch ${i / batchSize + 1}:`, insertError);
      console.error('First event in batch:', batch[0]);
    } else {
      inserted += insertedData.length;
      console.log(`✅ Inserted batch ${Math.floor(i / batchSize) + 1}: ${insertedData.length} events`);
    }
  }

  console.log('\n==================================================');
  console.log('📊 IMPORT COMPLETE');
  console.log('==================================================');
  console.log(`✅ Successfully inserted: ${inserted} events`);
  console.log(`⏭️  Skipped: ${skipped} events`);
}

main().catch(console.error);
