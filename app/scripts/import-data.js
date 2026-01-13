/**
 * CSV Import Script for Logistics Events
 * Run with: node scripts/import-data.js
 */

const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

// Supabase config
const supabase = createClient(
  'https://chdbssstiuvxlaqczjtr.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNoZGJzc3N0aXV2eGxhcWN6anRyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njc3OTU0NjksImV4cCI6MjA4MzM3MTQ2OX0.scOdAhwk_khptZJe0nbPXdIVu9Q6ZT4UxNBH_LQtD2E'
);

// CSV file paths - both files
const csvPaths = [
  path.join(__dirname, '../../Copy of 2025-01-10 Logistics Events 2025 - 2025 [main list].csv'),
  path.join(__dirname, '../../Copy of 2025-01-10 Logistics Events 2025 - Copy of 2025 -Moritz Tabelle.csv'),
];

// Simple CSV parser
function parseCSV(content) {
  const lines = content.split('\n');
  const headers = parseCSVLine(lines[0]);
  const records = [];

  for (let i = 1; i < lines.length; i++) {
    if (!lines[i].trim()) continue;
    const values = parseCSVLine(lines[i]);
    const record = {};
    headers.forEach((header, index) => {
      record[header] = values[index] || '';
    });
    records.push(record);
  }
  return records;
}

function parseCSVLine(line) {
  const result = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (char === '"') {
      inQuotes = !inQuotes;
    } else if (char === ',' && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += char;
    }
  }
  result.push(current.trim());
  return result;
}

// Parse date M/D/YYYY to YYYY-MM-DD
function parseDate(dateStr) {
  if (!dateStr || dateStr === 'TBD') return null;
  const match = dateStr.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (match) {
    const [, month, day, year] = match;
    return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
  }
  return null;
}

// Process a row into event format
function processRow(row) {
  const name = row['Event Name']?.trim();
  if (!name) return null;

  const startDate = parseDate(row['Start Date']);
  const endDate = parseDate(row['End Date']);

  if (!startDate || !endDate) {
    console.log(`Skipping "${name}" - invalid dates`);
    return null;
  }

  let websiteUrl = row['Link to website (Hyperlink)'] || row['Link to website'] || null;
  if (websiteUrl && !websiteUrl.startsWith('http')) {
    websiteUrl = `https://${websiteUrl}`;
  }

  const timing = row['Timing']?.toLowerCase().includes('past') ? 'Past' : 'Future';

  return {
    name,
    start_date: startDate,
    end_date: endDate,
    timing,
    location: row['Location']?.trim() || 'TBD',
    description: row['Evaluation']?.trim() || null,
    country: row['Land']?.trim() || 'Germany',
    visitor_count: row['# visitors']?.trim() || null,
    website_url: websiteUrl,
    industry: row['Industry']?.trim() || 'Logistics',
    focus_area: row['Focus Area']?.trim() || null,
    color_code: row['Color']?.trim() || null,
    target_group: row['Target group']?.trim() || null,
    characteristic: row['Characteristic']?.trim() || null,
    goal: row['Goal of event']?.trim() || null,
    cost_participants: row['Cost / participants']?.trim() || null,
    cost_booth: row['Costs per booth']?.trim() || null,
    comment: row['Comment']?.trim() || null,
  };
}

async function main() {
  console.log('='.repeat(60));
  console.log('Logistics Events CSV Import');
  console.log('='.repeat(60));

  // Read all CSV files
  const events = [];
  const seenNames = new Set();

  for (const csvPath of csvPaths) {
    console.log(`\nReading: ${path.basename(csvPath)}`);
    const content = fs.readFileSync(csvPath, 'utf-8');
    const records = parseCSV(content);
    console.log(`Found ${records.length} records`);

    for (const row of records) {
      const event = processRow(row);
      if (event && !seenNames.has(event.name.toLowerCase())) {
        events.push(event);
        seenNames.add(event.name.toLowerCase());
      }
    }
  }

  console.log(`\nProcessing ${events.length} unique events total`);

  // Get existing events from database
  console.log('\nChecking existing events in database...');
  const { data: existingEvents } = await supabase.from('events').select('name');
  const existingNames = new Set((existingEvents || []).map(e => e.name.toLowerCase()));
  console.log(`Found ${existingNames.size} existing events`);

  // Filter out events that already exist
  const newEvents = events.filter(e => !existingNames.has(e.name.toLowerCase()));
  console.log(`New events to import: ${newEvents.length}`);

  if (newEvents.length === 0) {
    console.log('\nNo new events to import!');
    return;
  }

  // Insert in batches
  const batchSize = 20;
  let imported = 0;
  let errors = 0;

  for (let i = 0; i < newEvents.length; i += batchSize) {
    const batch = newEvents.slice(i, i + batchSize);

    const { data, error } = await supabase
      .from('events')
      .insert(batch);

    if (error) {
      console.error(`Batch error: ${error.message}`);
      errors += batch.length;
    } else {
      imported += batch.length;
      console.log(`Imported ${imported}/${newEvents.length}`);
    }
  }

  console.log('\n' + '='.repeat(60));
  console.log(`Import complete! Imported: ${imported}, Errors: ${errors}`);
  console.log('='.repeat(60));

  // Verify
  const { count } = await supabase.from('events').select('*', { count: 'exact', head: true });
  console.log(`\nTotal events in database: ${count}`);
}

main().catch(console.error);
