/**
 * Upsert events from CSV to Supabase (insert or update)
 * Run with: node scripts/upsert_events.js
 */

const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

// Supabase configuration
const { getSupabaseConfig } = require('./supabase-env');
const { url: SUPABASE_URL, anonKey: SUPABASE_ANON_KEY } = getSupabaseConfig();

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
  if (tagLower.includes('container') || tagLower.includes('port') || tagLower.includes('shipping') || tagLower.includes('maritime')) return 'Shipping / Maritime';
  if (tagLower.includes('packaging')) return 'Packaging';
  if (tagLower.includes('automation') || tagLower.includes('robotics')) return 'Automation';
  if (tagLower.includes('warehouse')) return 'Intralogistics';
  if (tagLower.includes('trucking') || tagLower.includes('truck')) return 'Transport & Logistics';
  if (tagLower.includes('military') || tagLower.includes('defence')) return 'Defence Logistics';
  if (tagLower.includes('chemical')) return 'Chemical Logistics';
  if (tagLower.includes('research') || tagLower.includes('academia')) return 'Academia / Research';
  if (tagLower.includes('digital') || tagLower.includes('technology') || tagLower.includes('ai') || tagLower.includes('software')) return 'Technology';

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
    'Poland': 'Poland',
    'Frankreich': 'France',
    'France': 'France',
    'Netherlands': 'Netherlands',
    'Niederlande': 'Netherlands'
  };
  return countryMap[country] || country || 'Germany';
}

// Transform CSV row to database format
function transformRow(row) {
  // CSV columns: Event, 2026 Dates (start), (end), City, Country, Venue, Website, Logo URL, Tags, Summary, Aliases, Notes, (empty), Status
  const [name, startDateStr, endDateStr, city, country, venue, website, logoUrl, tags, summary, aliases, notes] = row;

  const startDate = parseGermanDate(startDateStr);
  const endDate = parseGermanDate(endDateStr) || startDate;

  if (!startDate || !name) {
    return null;
  }

  // Build location
  let location = city || 'TBD';
  if (venue && venue !== 'TBD' && venue !== 'TBA') {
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

// Find existing event by name and start_date
async function findExistingEvent(name, startDate, existingEvents) {
  const normalizedName = name.toLowerCase().trim();

  for (const existing of existingEvents) {
    const existingName = existing.name.toLowerCase().trim();

    // Exact name match and same start date
    if (existingName === normalizedName && existing.start_date === startDate) {
      return existing;
    }
  }

  return null;
}

async function main() {
  console.log('🚀 Upserting events from CSV to Supabase (insert or overwrite)...\n');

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

  // Transform and categorize events
  const eventsToInsert = [];
  const eventsToUpdate = [];
  const skipped = [];

  for (const line of dataLines) {
    const row = parseCSVLine(line);
    const event = transformRow(row);

    if (!event) {
      skipped.push(row[0] || 'Unknown');
      continue;
    }

    const existing = await findExistingEvent(event.name, event.start_date, existingEvents);

    if (existing) {
      eventsToUpdate.push({ id: existing.id, ...event });
    } else {
      eventsToInsert.push(event);
    }
  }

  // Report skipped
  if (skipped.length > 0) {
    console.log('⏭️  SKIPPED (invalid data):');
    for (const name of skipped) {
      console.log(`   - ${name}`);
    }
    console.log('');
  }

  console.log(`📝 New events to insert: ${eventsToInsert.length}`);
  console.log(`🔄 Existing events to update: ${eventsToUpdate.length}`);
  console.log(`⏭️  Invalid skipped: ${skipped.length}\n`);

  // Insert new events
  let inserted = 0;
  if (eventsToInsert.length > 0) {
    console.log('➕ Inserting new events...');
    const batchSize = 20;

    for (let i = 0; i < eventsToInsert.length; i += batchSize) {
      const batch = eventsToInsert.slice(i, i + batchSize);

      const { data: insertedData, error: insertError } = await supabase
        .from('events')
        .insert(batch)
        .select();

      if (insertError) {
        console.error(`❌ Error inserting batch:`, insertError.message);
      } else {
        inserted += insertedData.length;
        for (const evt of insertedData) {
          console.log(`   ✅ Inserted: ${evt.name} (${evt.start_date})`);
        }
      }
    }
  }

  // Update existing events
  let updated = 0;
  if (eventsToUpdate.length > 0) {
    console.log('\n🔄 Updating existing events...');

    for (const event of eventsToUpdate) {
      const { id, ...updateData } = event;

      const { error: updateError } = await supabase
        .from('events')
        .update(updateData)
        .eq('id', id);

      if (updateError) {
        console.error(`❌ Error updating "${event.name}":`, updateError.message);
      } else {
        updated++;
        console.log(`   ✅ Updated: ${event.name} (${event.start_date})`);
      }
    }
  }

  console.log('\n==================================================');
  console.log('📊 UPSERT COMPLETE');
  console.log('==================================================');
  console.log(`✅ Successfully inserted: ${inserted} events`);
  console.log(`🔄 Successfully updated: ${updated} events`);
  console.log(`⏭️  Skipped: ${skipped.length} events`);
  console.log(`📊 Total events in database: ${existingEvents.length + inserted}`);
}

main().catch(console.error);
