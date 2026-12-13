/**
 * Upsert energy events from Excel to Supabase (insert or update)
 * Run with: node scripts/upsert_energy_events.js
 */

const { createClient } = require('@supabase/supabase-js');
const XLSX = require('xlsx');
const path = require('path');

// Supabase configuration - same project as logistics, different table
const { getSupabaseConfig } = require('./supabase-env');
const { url: SUPABASE_URL, anonKey: SUPABASE_ANON_KEY } = getSupabaseConfig();

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Parse date string to ISO format
function parseDate(dateStr) {
  if (!dateStr) return null;

  // Handle various date formats
  const cleaned = String(dateStr).trim();

  // Try DD.MM.YYYY format (German)
  const germanMatch = cleaned.match(/(\d{1,2})\.(\d{1,2})\.(\d{4})/);
  if (germanMatch) {
    const day = germanMatch[1].padStart(2, '0');
    const month = germanMatch[2].padStart(2, '0');
    const year = germanMatch[3];
    return `${year}-${month}-${day}`;
  }

  // Try Month DD, YYYY format
  const monthMatch = cleaned.match(/(\w+)\s+(\d{1,2}),?\s+(\d{4})/);
  if (monthMatch) {
    const months = {
      'January': '01', 'February': '02', 'March': '03', 'April': '04',
      'May': '05', 'June': '06', 'July': '07', 'August': '08',
      'September': '09', 'October': '10', 'November': '11', 'December': '12'
    };
    const month = months[monthMatch[1]];
    if (month) {
      const day = monthMatch[2].padStart(2, '0');
      const year = monthMatch[3];
      return `${year}-${month}-${day}`;
    }
  }

  // Try ISO format YYYY-MM-DD
  const isoMatch = cleaned.match(/(\d{4})-(\d{2})-(\d{2})/);
  if (isoMatch) {
    return cleaned;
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

// Map industry/sector
function getIndustry(tags) {
  if (!tags) return 'Renewable Energy';

  const tagLower = tags.toLowerCase();

  if (tagLower.includes('solar') || tagLower.includes('photovoltaic') || tagLower.includes('intersolar')) return 'Solar';
  if (tagLower.includes('wind')) return 'Wind';
  if (tagLower.includes('hydrogen') || tagLower.includes('h2') || tagLower.includes('fuel cell')) return 'Hydrogen';
  if (tagLower.includes('storage') || tagLower.includes('battery') || tagLower.includes('ees')) return 'Energy Storage';
  if (tagLower.includes('grid') || tagLower.includes('smart grid') || tagLower.includes('network')) return 'Grid & Infrastructure';
  if (tagLower.includes('mobility') || tagLower.includes('electric vehicle') || tagLower.includes('charging') || tagLower.includes('e-mobility')) return 'E-Mobility';
  if (tagLower.includes('efficiency') || tagLower.includes('sustainability')) return 'Energy Efficiency';
  if (tagLower.includes('policy') || tagLower.includes('regulation')) return 'Policy & Regulation';

  return 'Renewable Energy';
}

// Map country names
function mapCountry(country) {
  const countryMap = {
    'Deutschland': 'Germany',
    'Germany': 'Germany',
    'Österreich': 'Austria',
    'Austria': 'Austria',
    'Schweiz': 'Switzerland',
    'Switzerland': 'Switzerland',
    'Schweden': 'Sweden',
    'Sweden': 'Sweden',
    'Niederlande': 'Netherlands',
    'Netherlands': 'Netherlands',
    'Belgien': 'Belgium',
    'Belgium': 'Belgium',
    'Spanien': 'Spain',
    'Spain': 'Spain',
    'Italien': 'Italy',
    'Italy': 'Italy',
    'UK': 'UK',
    'France': 'France',
    'Frankreich': 'France',
  };
  return countryMap[country] || country || 'Germany';
}

// Transform Excel row to database format
function transformRow(row) {
  // Excel columns: Event Name, 2026 Dates, City, Country, Venue, Website, Logo URL, Tags, Summary, Aliases, Notes
  const name = row['Event Name'];
  const dateStr = row['2026 Dates'];
  const city = row['City'];
  const country = row['Country'];
  const venue = row['Venue'];
  const website = row['Website'];
  const logoUrl = row['Logo URL'];
  const tags = row['Tags'];
  const summary = row['Summary'];
  const aliases = row['Aliases'];
  const notes = row['Notes'];

  // Parse dates (format: "Month DD-DD, YYYY" or "Month DD, YYYY")
  let startDate = null;
  let endDate = null;

  if (dateStr) {
    const dateClean = String(dateStr).trim();

    // Try "Month DD-DD, YYYY" format
    const rangeMatch = dateClean.match(/(\w+)\s+(\d{1,2})-(\d{1,2}),?\s+(\d{4})/);
    if (rangeMatch) {
      const months = {
        'January': '01', 'February': '02', 'March': '03', 'April': '04',
        'May': '05', 'June': '06', 'July': '07', 'August': '08',
        'September': '09', 'October': '10', 'November': '11', 'December': '12'
      };
      const month = months[rangeMatch[1]];
      if (month) {
        const startDay = rangeMatch[2].padStart(2, '0');
        const endDay = rangeMatch[3].padStart(2, '0');
        const year = rangeMatch[4];
        startDate = `${year}-${month}-${startDay}`;
        endDate = `${year}-${month}-${endDay}`;
      }
    }

    // Try "Month DD, YYYY" format (single day)
    if (!startDate) {
      const singleMatch = dateClean.match(/(\w+)\s+(\d{1,2}),?\s+(\d{4})/);
      if (singleMatch) {
        const months = {
          'January': '01', 'February': '02', 'March': '03', 'April': '04',
          'May': '05', 'June': '06', 'July': '07', 'August': '08',
          'September': '09', 'October': '10', 'November': '11', 'December': '12'
        };
        const month = months[singleMatch[1]];
        if (month) {
          const day = singleMatch[2].padStart(2, '0');
          const year = singleMatch[3];
          startDate = `${year}-${month}-${day}`;
          endDate = startDate;
        }
      }
    }
  }

  if (!startDate || !name) {
    return null;
  }

  // Build location
  let location = city || 'TBD';
  if (venue && venue !== 'TBD' && venue !== 'TBA' && venue !== 'Online') {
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
    end_date: endDate || startDate,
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
  console.log('🚀 Upserting energy events from Excel to Supabase...\n');

  // Load Excel file
  const xlsxPath = path.join(__dirname, '..', '..', 'Energy_Events_2026_DATABASE.xlsx');
  const workbook = XLSX.readFile(xlsxPath);
  const sheetName = workbook.SheetNames[0];
  const worksheet = workbook.Sheets[sheetName];
  const rows = XLSX.utils.sheet_to_json(worksheet);

  console.log(`📊 Found ${rows.length} events in Excel file\n`);

  // Fetch existing events from Supabase
  console.log('📥 Fetching existing events from Supabase...');
  const { data: existingEvents, error: fetchError } = await supabase
    .from('energy_events')
    .select('id, name, start_date');

  if (fetchError) {
    console.error('Error fetching existing events:', fetchError);
    console.log('\n⚠️  The energy_events table may not exist yet.');
    console.log('Please create it in Supabase with the same schema as the events table.\n');
    return;
  }

  console.log(`📊 Found ${existingEvents.length} existing events in database\n`);

  // Transform and categorize events
  const eventsToInsert = [];
  const eventsToUpdate = [];
  const skipped = [];

  for (const row of rows) {
    const event = transformRow(row);

    if (!event) {
      skipped.push(row['Event Name'] || 'Unknown');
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
        .from('energy_events')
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
        .from('energy_events')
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
