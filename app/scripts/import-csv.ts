/**
 * CSV Import Script for Logistics Events
 *
 * This script parses the CSV files and imports events into Supabase.
 *
 * Usage:
 *   npx ts-node scripts/import-csv.ts
 *
 * Or with environment variables:
 *   SUPABASE_URL=xxx SUPABASE_SERVICE_KEY=xxx npx ts-node scripts/import-csv.ts
 */

import { createClient } from '@supabase/supabase-js';
import { parse } from 'csv-parse/sync';
import * as fs from 'fs';
import * as path from 'path';

// Configuration
const SUPABASE_URL = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_KEY; // Use service key for admin access

if (!SUPABASE_URL || !SUPABASE_SERVICE_KEY) {
  console.error('Missing SUPABASE_URL or SUPABASE_SERVICE_KEY environment variables');
  console.error('Usage: SUPABASE_URL=xxx SUPABASE_SERVICE_KEY=xxx npx ts-node scripts/import-csv.ts');
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY);

// CSV file paths (relative to project root)
const CSV_FILES = [
  '../Copy of 2025-01-10 Logistics Events 2025 - 2025 [main list].csv',
  '../Copy of 2025-01-10 Logistics Events 2025 - Copy of 2025 -Moritz Tabelle.csv',
];

interface CSVRow {
  'Event Name': string;
  'Start Date': string;
  'End Date': string;
  Timing: string;
  Location: string;
  Evaluation: string;
  Land: string;
  '# visitors': string;
  'Link to website': string;
  'Link to website (Hyperlink)': string;
  Industry: string;
  'Focus Area'?: string;
  'Color Code'?: string;
  Color?: string;
  'Target group': string;
  Characteristic: string;
  'Goal of event': string;
  'Cost / participants': string;
  'Costs per booth': string;
  Comment: string;
}

interface EventInsert {
  name: string;
  start_date: string;
  end_date: string;
  timing: 'Past' | 'Future';
  location: string;
  description: string | null;
  country: string;
  visitor_count: string | null;
  website_url: string | null;
  industry: string;
  focus_area: string | null;
  color_code: string | null;
  target_group: string | null;
  characteristic: string | null;
  goal: string | null;
  cost_participants: string | null;
  cost_booth: string | null;
  comment: string | null;
}

/**
 * Parse date string to ISO format
 */
function parseDate(dateStr: string): string | null {
  if (!dateStr || dateStr === 'TBD' || dateStr.includes('Q')) {
    return null;
  }

  // Try parsing common formats
  const formats = [
    /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/, // M/D/YYYY
    /^(\d{4})-(\d{2})-(\d{2})$/, // YYYY-MM-DD
  ];

  for (const format of formats) {
    const match = dateStr.match(format);
    if (match) {
      if (format.source.startsWith('^(\\d{1,2})')) {
        // M/D/YYYY format
        const [, month, day, year] = match;
        return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
      } else {
        // Already ISO format
        return dateStr;
      }
    }
  }

  console.warn(`Could not parse date: ${dateStr}`);
  return null;
}

/**
 * Clean and validate a single CSV row
 */
function processRow(row: CSVRow): EventInsert | null {
  const name = row['Event Name']?.trim();
  if (!name) {
    return null;
  }

  const startDate = parseDate(row['Start Date']);
  const endDate = parseDate(row['End Date']);

  if (!startDate || !endDate) {
    console.warn(`Skipping event "${name}" - invalid dates`);
    return null;
  }

  // Determine timing based on date or use provided value
  let timing: 'Past' | 'Future' = 'Future';
  if (row.Timing) {
    timing = row.Timing.toLowerCase().includes('past') ? 'Past' : 'Future';
  } else {
    const eventDate = new Date(startDate);
    timing = eventDate < new Date() ? 'Past' : 'Future';
  }

  // Clean website URL
  let websiteUrl = row['Link to website (Hyperlink)'] || row['Link to website'] || null;
  if (websiteUrl && !websiteUrl.startsWith('http')) {
    websiteUrl = `https://${websiteUrl}`;
  }

  return {
    name,
    start_date: startDate,
    end_date: endDate,
    timing,
    location: row.Location?.trim() || 'TBD',
    description: row.Evaluation?.trim() || null,
    country: row.Land?.trim() || 'Germany',
    visitor_count: row['# visitors']?.trim() || null,
    website_url: websiteUrl,
    industry: row.Industry?.trim() || 'Logistics',
    focus_area: row['Focus Area']?.trim() || null,
    color_code: row['Color Code']?.trim() || row.Color?.trim() || null,
    target_group: row['Target group']?.trim() || null,
    characteristic: row.Characteristic?.trim() || null,
    goal: row['Goal of event']?.trim() || null,
    cost_participants: row['Cost / participants']?.trim() || null,
    cost_booth: row['Costs per booth']?.trim() || null,
    comment: row.Comment?.trim() || null,
  };
}

/**
 * Import a single CSV file
 */
async function importCSV(filePath: string): Promise<number> {
  console.log(`\nImporting: ${filePath}`);

  const absolutePath = path.resolve(__dirname, filePath);
  if (!fs.existsSync(absolutePath)) {
    console.error(`File not found: ${absolutePath}`);
    return 0;
  }

  const fileContent = fs.readFileSync(absolutePath, 'utf-8');
  const records: CSVRow[] = parse(fileContent, {
    columns: true,
    skip_empty_lines: true,
    trim: true,
  });

  console.log(`Found ${records.length} records`);

  const events: EventInsert[] = [];
  const seenNames = new Set<string>();

  for (const row of records) {
    const event = processRow(row);
    if (event && !seenNames.has(event.name.toLowerCase())) {
      events.push(event);
      seenNames.add(event.name.toLowerCase());
    }
  }

  console.log(`Processing ${events.length} unique events`);

  if (events.length === 0) {
    return 0;
  }

  // Insert in batches of 50
  const batchSize = 50;
  let imported = 0;

  for (let i = 0; i < events.length; i += batchSize) {
    const batch = events.slice(i, i + batchSize);

    const { data, error } = await supabase
      .from('events')
      .upsert(batch, {
        onConflict: 'name,start_date',
        ignoreDuplicates: true,
      });

    if (error) {
      console.error(`Error inserting batch: ${error.message}`);
    } else {
      imported += batch.length;
      console.log(`Imported ${imported}/${events.length} events`);
    }
  }

  return imported;
}

/**
 * Main import function
 */
async function main() {
  console.log('='.repeat(60));
  console.log('Logistics Events CSV Import');
  console.log('='.repeat(60));

  let totalImported = 0;

  for (const csvFile of CSV_FILES) {
    try {
      const count = await importCSV(csvFile);
      totalImported += count;
    } catch (error) {
      console.error(`Error processing ${csvFile}:`, error);
    }
  }

  console.log('\n' + '='.repeat(60));
  console.log(`Import complete! Total events imported: ${totalImported}`);
  console.log('='.repeat(60));

  // Verify import
  const { count } = await supabase
    .from('events')
    .select('*', { count: 'exact', head: true });

  console.log(`\nTotal events in database: ${count}`);
}

main().catch(console.error);
