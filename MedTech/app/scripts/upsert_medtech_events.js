/**
 * Script to upsert MedTech events from XLSX to Supabase
 * Run with: node scripts/upsert_medtech_events.js
 *
 * IMPORTANT: Before running this script, you need to create the following tables in Supabase:
 *
 * -- MedTech Events table
 * CREATE TABLE medtech_events (
 *   id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 *   name TEXT NOT NULL,
 *   start_date DATE NOT NULL,
 *   end_date DATE NOT NULL,
 *   timing TEXT DEFAULT 'Future',
 *   location TEXT NOT NULL,
 *   description TEXT,
 *   country TEXT NOT NULL,
 *   visitor_count TEXT,
 *   website_url TEXT,
 *   industry TEXT NOT NULL,
 *   focus_area TEXT,
 *   color_code TEXT,
 *   target_group TEXT,
 *   characteristic TEXT,
 *   goal TEXT,
 *   cost_participants TEXT,
 *   cost_booth TEXT,
 *   comment TEXT,
 *   created_at TIMESTAMPTZ DEFAULT NOW(),
 *   updated_at TIMESTAMPTZ DEFAULT NOW()
 * );
 *
 * -- Personal calendars table
 * CREATE TABLE medtech_personal_calendars (
 *   id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 *   token TEXT NOT NULL UNIQUE,
 *   name TEXT,
 *   created_at TIMESTAMPTZ DEFAULT NOW(),
 *   updated_at TIMESTAMPTZ DEFAULT NOW()
 * );
 *
 * -- Calendar events junction table
 * CREATE TABLE medtech_calendar_events (
 *   calendar_id UUID REFERENCES medtech_personal_calendars(id) ON DELETE CASCADE,
 *   event_id UUID REFERENCES medtech_events(id) ON DELETE CASCADE,
 *   added_at TIMESTAMPTZ DEFAULT NOW(),
 *   PRIMARY KEY (calendar_id, event_id)
 * );
 *
 * -- Event submissions table
 * CREATE TABLE medtech_event_submissions (
 *   id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 *   submitter_name TEXT NOT NULL,
 *   submitter_email TEXT NOT NULL,
 *   event_name TEXT NOT NULL,
 *   start_date DATE NOT NULL,
 *   end_date DATE,
 *   location TEXT NOT NULL,
 *   country TEXT NOT NULL,
 *   venue TEXT,
 *   website_url TEXT,
 *   description TEXT,
 *   tags TEXT,
 *   status TEXT DEFAULT 'pending',
 *   created_at TIMESTAMPTZ DEFAULT NOW()
 * );
 *
 * -- Enable RLS and create policies
 * ALTER TABLE medtech_events ENABLE ROW LEVEL SECURITY;
 * ALTER TABLE medtech_personal_calendars ENABLE ROW LEVEL SECURITY;
 * ALTER TABLE medtech_calendar_events ENABLE ROW LEVEL SECURITY;
 * ALTER TABLE medtech_event_submissions ENABLE ROW LEVEL SECURITY;
 *
 * CREATE POLICY "Allow public read access" ON medtech_events FOR SELECT USING (true);
 * CREATE POLICY "Allow public read access" ON medtech_personal_calendars FOR SELECT USING (true);
 * CREATE POLICY "Allow public insert" ON medtech_personal_calendars FOR INSERT WITH CHECK (true);
 * CREATE POLICY "Allow public read access" ON medtech_calendar_events FOR SELECT USING (true);
 * CREATE POLICY "Allow public insert" ON medtech_calendar_events FOR INSERT WITH CHECK (true);
 * CREATE POLICY "Allow public delete" ON medtech_calendar_events FOR DELETE USING (true);
 * CREATE POLICY "Allow public insert" ON medtech_event_submissions FOR INSERT WITH CHECK (true);
 */

const { createClient } = require('@supabase/supabase-js');
const XLSX = require('xlsx');
const path = require('path');

// Supabase configuration
const { getSupabaseConfig } = require('./supabase-env');
const { url: SUPABASE_URL, anonKey: SUPABASE_ANON_KEY } = getSupabaseConfig();

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

async function main() {
  console.log('Reading MedTech Events XLSX...\n');

  // Read XLSX file
  const xlsxPath = path.join(__dirname, '../../MedTech_Events_2026_DATABASE.xlsx');
  const workbook = XLSX.readFile(xlsxPath);
  const sheetName = workbook.SheetNames[0];
  const worksheet = workbook.Sheets[sheetName];
  const rows = XLSX.utils.sheet_to_json(worksheet);

  console.log(`Found ${rows.length} events in XLSX\n`);

  // Transform rows to Supabase format
  const events = rows.map(row => ({
    name: row['Event Name'],
    start_date: formatDate(row['2026 Dates']?.split(' - ')[0] || row['Start Date']),
    end_date: formatDate(row['2026 Dates']?.split(' - ')[1] || row['End Date'] || row['2026 Dates']?.split(' - ')[0] || row['Start Date']),
    timing: 'Future',
    location: row['City'] || row['Location'] || 'TBD',
    country: row['Country'] || 'Germany',
    description: row['Summary'] || row['Description'] || '',
    website_url: row['Website'] || row['Website URL'] || null,
    industry: row['Category'] || row['Industry'] || 'Conference',
    focus_area: row['Logo URL'] || null, // Logo URL stored here
    target_group: row['Tags'] || null, // Tags stored here
    characteristic: row['Venue'] || null,
    visitor_count: null,
    color_code: null,
    goal: null,
    cost_participants: null,
    cost_booth: null,
    comment: null,
  }));

  // Filter out invalid events
  const validEvents = events.filter(e => e.name && e.start_date && e.end_date);
  console.log(`Valid events to upsert: ${validEvents.length}\n`);

  // Upsert to Supabase
  let success = 0;
  let failed = 0;

  for (const event of validEvents) {
    // Check if event already exists
    const { data: existing } = await supabase
      .from('medtech_events')
      .select('id')
      .eq('name', event.name)
      .single();

    if (existing) {
      // Update existing event
      const { error } = await supabase
        .from('medtech_events')
        .update(event)
        .eq('id', existing.id);

      if (error) {
        console.log(`Failed to update: ${event.name} - ${error.message}`);
        failed++;
      } else {
        console.log(`Updated: ${event.name}`);
        success++;
      }
    } else {
      // Insert new event
      const { error } = await supabase
        .from('medtech_events')
        .insert(event);

      if (error) {
        console.log(`Failed to insert: ${event.name} - ${error.message}`);
        failed++;
      } else {
        console.log(`Inserted: ${event.name}`);
        success++;
      }
    }
  }

  console.log('\n--- Summary ---');
  console.log(`Total events: ${validEvents.length}`);
  console.log(`Successful: ${success}`);
  console.log(`Failed: ${failed}`);
}

function formatDate(dateStr) {
  if (!dateStr) return null;

  // Handle various date formats
  // Try to parse "Month Day, Year" format
  const match = dateStr.match(/(\w+)\s+(\d+),?\s*(\d{4})?/);
  if (match) {
    const months = {
      'January': '01', 'February': '02', 'March': '03', 'April': '04',
      'May': '05', 'June': '06', 'July': '07', 'August': '08',
      'September': '09', 'October': '10', 'November': '11', 'December': '12',
      'Jan': '01', 'Feb': '02', 'Mar': '03', 'Apr': '04',
      'Jun': '06', 'Jul': '07', 'Aug': '08', 'Sep': '09',
      'Oct': '10', 'Nov': '11', 'Dec': '12'
    };
    const month = months[match[1]];
    const day = match[2].padStart(2, '0');
    const year = match[3] || '2026';
    if (month) {
      return `${year}-${month}-${day}`;
    }
  }

  // Try ISO format
  if (dateStr.match(/^\d{4}-\d{2}-\d{2}$/)) {
    return dateStr;
  }

  return null;
}

main().catch(console.error);
