/**
 * Import new events from CSV to Supabase (append only, no delete)
 * Run with: node scripts/import_new_events.js
 */

const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

// Supabase configuration
const SUPABASE_URL = 'https://chdbssstiuvxlaqczjtr.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNoZGJzc3N0aXV2eGxhcWN6anRyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njc3OTU0NjksImV4cCI6MjA4MzM3MTQ2OX0.scOdAhwk_khptZJe0nbPXdIVu9Q6ZT4UxNBH_LQtD2E';

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Parse CSV line handling quoted fields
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

// Parse German date format (DD.MM.YYYY) to ISO format
function parseGermanDate(dateStr) {
  if (!dateStr) return null;

  // Remove emoji and extra characters
  const cleaned = dateStr.replace(/[🖤\s]/g, '').trim();

  // Match DD.MM.YYYY format
  const match = cleaned.match(/(\d{1,2})\.(\d{1,2})\.(\d{4})/);
  if (match) {
    const day = match[1].padStart(2, '0');
    const month = match[2].padStart(2, '0');
    const year = match[3];
    return `${year}-${month}-${day}`;
  }

  return null;
}

// Determine timing based on date
function getTiming(startDate) {
  if (!startDate) return 'Future';
  const eventDate = new Date(startDate);
  const today = new Date();
  return eventDate >= today ? 'Future' : 'Past';
}

// Map tags to industry
function getIndustry(tags) {
  if (!tags) return 'Logistics';

  const tagLower = tags.toLowerCase();

  if (tagLower.includes('e-commerce') || tagLower.includes('retail')) return 'E-Commerce';
  if (tagLower.includes('intralogistics')) return 'Intralogistics';
  if (tagLower.includes('supply chain')) return 'Supply Chain Management';
  if (tagLower.includes('transport') || tagLower.includes('forwarding')) return 'Transport & Logistics';
  if (tagLower.includes('container') || tagLower.includes('port') || tagLower.includes('shipping')) return 'Shipping / Maritime';
  if (tagLower.includes('packaging')) return 'Packaging';
  if (tagLower.includes('automation') || tagLower.includes('robotics')) return 'Automation';
  if (tagLower.includes('warehouse')) return 'Intralogistics';
  if (tagLower.includes('breakbulk') || tagLower.includes('heavy lift')) return 'Transport & Logistics';
  if (tagLower.includes('spare parts')) return 'Supply Chain Management';
  if (tagLower.includes('digital') || tagLower.includes('technology') || tagLower.includes('ai')) return 'Technology';
  if (tagLower.includes('material handling')) return 'Intralogistics';

  return 'Logistics';
}

// Map country names
function mapCountry(country) {
  const countryMap = {
    'Deutschland': 'Germany',
    'Germany': 'Germany',
    'USA': 'USA',
    'Schweiz': 'Switzerland',
    'Switzerland': 'Switzerland',
    'Belgien': 'Belgium',
    'Belgium': 'Belgium',
    'UK': 'UK',
    'Polen': 'Poland',
    'Poland': 'Poland'
  };
  return countryMap[country] || country || 'Germany';
}

// Transform CSV row to database format
function transformRow(row) {
  const [name, startDateStr, endDateStr, city, country, venue, website, logoUrl, tags, summary, aliases, notes] = row;

  const startDate = parseGermanDate(startDateStr);
  const endDate = parseGermanDate(endDateStr) || startDate;

  if (!startDate || !name) {
    return null;
  }

  // Build location
  let location = city || 'TBD';
  if (venue && venue !== 'TBD Hamburg') {
    location = `${venue}, ${city}`.replace(/, $/, '');
  }

  // Build description
  let description = summary || '';
  if (tags) {
    description += `\n\nTags: ${tags}`;
  }
  if (aliases) {
    description += `\n\nAlso known as: ${aliases}`;
  }

  return {
    name: name,
    start_date: startDate,
    end_date: endDate,
    timing: getTiming(startDate),
    location: location,
    description: description.trim() || null,
    country: mapCountry(country),
    visitor_count: null,
    website_url: website || null,
    industry: getIndustry(tags),
    focus_area: logoUrl || null,  // Logo URL stored here
    color_code: null,
    target_group: tags || null,   // Tags stored here
    characteristic: aliases || null,  // Aliases stored here
    goal: null,
    cost_participants: null,
    cost_booth: null,
    comment: notes || null
  };
}

// Check if event already exists (by name and start date)
function isDuplicate(event, existingEvents) {
  const normalizedName = event.name.toLowerCase().trim();

  for (const existing of existingEvents) {
    const existingName = existing.name.toLowerCase().trim();

    // Check exact name match and same start date
    if (existingName === normalizedName && existing.start_date === event.start_date) {
      return { isDupe: true, reason: 'exact match' };
    }

    // Check if name contains the other (fuzzy match) and same date
    if ((existingName.includes(normalizedName) || normalizedName.includes(existingName))
        && existing.start_date === event.start_date) {
      return { isDupe: true, reason: `similar name: "${existing.name}"` };
    }
  }

  return { isDupe: false };
}

async function main() {
  console.log('🚀 Importing new events from CSV to Supabase (append mode)...\n');

  // Load CSV file
  const csvPath = path.join(__dirname, '..', '..', 'Logistics_Events_2026_DATABASE.xlsx - Neue Events (hier eintragen!).csv');
  const csvContent = fs.readFileSync(csvPath, 'utf8');
  const lines = csvContent.split('\n').filter(line => line.trim());

  // Skip header row
  const dataLines = lines.slice(1);
  console.log(`📊 Found ${dataLines.length} events in CSV\n`);

  // Fetch existing events from Supabase
  console.log('📥 Fetching existing events from Supabase...');
  const { data: existingEvents, error: fetchError } = await supabase
    .from('events')
    .select('id, name, start_date');

  if (fetchError) {
    console.error('Error fetching existing events:', fetchError);
    return;
  }

  console.log(`📊 Found ${existingEvents.length} existing events in database\n`);

  // Transform and check for duplicates
  const eventsToInsert = [];
  const duplicates = [];
  const skipped = [];

  for (const line of dataLines) {
    const row = parseCSVLine(line);
    const event = transformRow(row);

    if (!event) {
      skipped.push(row[0] || 'Unknown');
      continue;
    }

    const dupeCheck = isDuplicate(event, existingEvents);
    if (dupeCheck.isDupe) {
      duplicates.push({ name: event.name, date: event.start_date, reason: dupeCheck.reason });
    } else {
      eventsToInsert.push(event);
    }
  }

  // Report duplicates
  if (duplicates.length > 0) {
    console.log('⚠️  DUPLICATES FOUND (will be skipped):');
    for (const dupe of duplicates) {
      console.log(`   - ${dupe.name} (${dupe.date}) - ${dupe.reason}`);
    }
    console.log('');
  }

  // Report skipped
  if (skipped.length > 0) {
    console.log('⏭️  SKIPPED (invalid data):');
    for (const name of skipped) {
      console.log(`   - ${name}`);
    }
    console.log('');
  }

  console.log(`📝 Events to insert: ${eventsToInsert.length}`);
  console.log(`🔄 Duplicates skipped: ${duplicates.length}`);
  console.log(`⏭️  Invalid skipped: ${skipped.length}\n`);

  if (eventsToInsert.length === 0) {
    console.log('✅ No new events to insert. Database is up to date.');
    return;
  }

  // Insert events in batches
  const batchSize = 20;
  let inserted = 0;

  for (let i = 0; i < eventsToInsert.length; i += batchSize) {
    const batch = eventsToInsert.slice(i, i + batchSize);

    const { data: insertedData, error: insertError } = await supabase
      .from('events')
      .insert(batch)
      .select();

    if (insertError) {
      console.error(`❌ Error inserting batch ${Math.floor(i / batchSize) + 1}:`, insertError.message);
      console.error('   First event in batch:', batch[0].name);
    } else {
      inserted += insertedData.length;
      console.log(`✅ Inserted batch ${Math.floor(i / batchSize) + 1}: ${insertedData.length} events`);
    }
  }

  console.log('\n==================================================');
  console.log('📊 IMPORT COMPLETE');
  console.log('==================================================');
  console.log(`✅ Successfully inserted: ${inserted} events`);
  console.log(`🔄 Duplicates skipped: ${duplicates.length}`);
  console.log(`⏭️  Invalid skipped: ${skipped.length}`);
  console.log(`📊 Total events in database: ${existingEvents.length + inserted}`);
}

main().catch(console.error);
