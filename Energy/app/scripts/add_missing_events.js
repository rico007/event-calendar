/**
 * Script to add missing energy events to XLSX and Supabase
 * Run with: node scripts/add_missing_events.js
 */

const { createClient } = require('@supabase/supabase-js');
const XLSX = require('xlsx');
const path = require('path');

// Supabase configuration
const { getSupabaseConfig } = require('./supabase-env');
const { url: SUPABASE_URL, anonKey: SUPABASE_ANON_KEY } = getSupabaseConfig();

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// New events to add (researched from web search)
const newEvents = [
  // Wind Events
  {
    name: 'WindEurope Annual Event 2026',
    dates: 'April 21-23, 2026',
    start_date: '2026-04-21',
    end_date: '2026-04-23',
    city: 'Madrid',
    country: 'Spain',
    venue: 'IFEMA Madrid',
    website: 'https://windeurope.org/annual2026/',
    tags: 'Wind, Offshore Wind, Onshore Wind, Renewable Energy, Trade Fair',
    summary: 'Europe\'s largest wind energy event with 16,000+ participants, 500+ exhibitors, 80+ conference sessions and 400+ speakers. The premier gathering for the wind industry.',
    industry: 'Wind'
  },
  {
    name: 'FOWT 2026 - Floating Offshore Wind Turbines',
    dates: 'March 24-26, 2026',
    start_date: '2026-03-24',
    end_date: '2026-03-26',
    city: 'Montpellier',
    country: 'France',
    venue: 'Le Corum',
    website: 'https://fowt-conferences.com/',
    tags: 'Offshore Wind, Floating Wind, Wind, Renewable Energy, Conference',
    summary: 'World\'s leading floating offshore wind event. Three days exploring technology developments, project updates, industrialization pathways, and market outlooks through plenary sessions and technical conferences.',
    industry: 'Wind'
  },
  {
    name: 'Floating Offshore Wind 2026',
    dates: 'October 7-8, 2026',
    start_date: '2026-10-07',
    end_date: '2026-10-08',
    city: 'Aberdeen',
    country: 'UK',
    venue: 'P&J Live',
    website: 'https://www.renewableuk.com/events/floating-offshore-wind-2026/',
    tags: 'Offshore Wind, Floating Wind, Wind, Renewable Energy, Conference',
    summary: 'World\'s largest dedicated floating offshore wind exhibition and conference. Promising innovations on display and expert-led conference sessions tackling the challenges to scaling up this new industry.',
    industry: 'Wind'
  },

  // Hydrogen Events
  {
    name: 'Hydrogen Technology Expo Europe 2026',
    dates: 'October 20-22, 2026',
    start_date: '2026-10-20',
    end_date: '2026-10-22',
    city: 'Hamburg',
    country: 'Germany',
    venue: 'Messe Hamburg',
    website: 'https://www.hydrogen-worldexpo.com/',
    tags: 'Hydrogen, Fuel Cells, H2, Clean Energy, Trade Fair',
    summary: 'Major hydrogen trade show with 800+ exhibitors, 300+ speakers, 20,000+ attendees. 7 conference tracks covering latest technologies, engineering solutions, materials, and infrastructure. Co-located with Carbon Capture Technology World Expo.',
    industry: 'Hydrogen'
  },

  // Heat Pump & District Heating Events
  {
    name: 'Chillventa 2026',
    dates: 'October 13-15, 2026',
    start_date: '2026-10-13',
    end_date: '2026-10-15',
    city: 'Nuremberg',
    country: 'Germany',
    venue: 'Messe Nuremberg',
    website: 'https://www.chillventa.de/en',
    tags: 'Heat Pump, Refrigeration, HVAC, Energy Efficiency, Trade Fair',
    summary: 'World\'s leading exhibition for refrigeration technology. Comprehensive overview of refrigeration and insulation technologies, C&I and automation, air conditioning, ventilation and heat pumps.',
    industry: 'Energy Efficiency'
  },
  {
    name: 'European Heat Pump Summit 2026',
    dates: 'October 13-15, 2026',
    start_date: '2026-10-13',
    end_date: '2026-10-15',
    city: 'Nuremberg',
    country: 'Germany',
    venue: 'Messe Nuremberg',
    website: 'https://www.hp-summit.de/en',
    tags: 'Heat Pump, Energy Efficiency, Heating, Renewable Energy, Summit',
    summary: 'Meeting place for international heat pump industry. Prestigious speakers meet international decision-makers from industry, trade and science. Co-located with Chillventa.',
    industry: 'Energy Efficiency'
  },
  {
    name: 'HEATEXPO 2026',
    dates: 'November 24-26, 2026',
    start_date: '2026-11-24',
    end_date: '2026-11-26',
    city: 'Dortmund',
    country: 'Germany',
    venue: 'Messe Dortmund',
    website: 'https://www.heat-expo.de/',
    tags: 'District Heating, Heat Supply, Energy Infrastructure, Trade Fair',
    summary: 'Trade fair for the heat supply of the future. Platform for discovering innovative technologies in heat supply with solution providers from plant engineering, infrastructure services, consulting and energy supply.',
    industry: 'Grid & Infrastructure'
  },
  {
    name: 'Euroheat & Power Congress 2026',
    dates: 'June 9-11, 2026',
    start_date: '2026-06-09',
    end_date: '2026-06-11',
    city: 'Krakow',
    country: 'Poland',
    venue: 'ICE Krakow Congress Centre',
    website: 'https://ehpcongress.org/',
    tags: 'District Heating, District Cooling, Heat Networks, Energy, Congress',
    summary: '44th edition of Europe\'s largest gathering dedicated to district heating and cooling. 500+ professionals discussing the heat transition in action.',
    industry: 'Grid & Infrastructure'
  },
  {
    name: '15th IEA Heat Pump Conference 2026',
    dates: 'May 26-29, 2026',
    start_date: '2026-05-26',
    end_date: '2026-05-29',
    city: 'Vienna',
    country: 'Austria',
    venue: 'Hofburg Vienna',
    website: 'https://hpc2026.org/',
    tags: 'Heat Pump, Decarbonisation, Energy Efficiency, Conference',
    summary: 'Leading scientific conference for academia, industry, market, policy makers and investors. Theme: "Decarbonisation through Innovation". Organized by IEA Technology Collaboration Programme on Heat Pumping Technologies.',
    industry: 'Energy Efficiency'
  },
  {
    name: 'HTHP Symposium 2026',
    dates: 'January 21-22, 2026',
    start_date: '2026-01-21',
    end_date: '2026-01-22',
    city: 'Copenhagen',
    country: 'Denmark',
    venue: 'Bella Center Copenhagen',
    website: 'https://hthp-symposium.org/hthp-symposium-2026/',
    tags: 'Heat Pump, High Temperature, Industrial Decarbonisation, Symposium',
    summary: 'High-Temperature Heat Pump Symposium bringing together leading experts from industry, research, and policy to explore latest developments in high-temperature heat pumps and their role in industrial decarbonisation.',
    industry: 'Energy Efficiency'
  },

  // Biogas & Biomass Events
  {
    name: 'BIOGAS Convention 2026',
    dates: 'November 25-26, 2026',
    start_date: '2026-11-25',
    end_date: '2026-11-26',
    city: 'Kassel',
    country: 'Germany',
    venue: 'Kongress Palais Kassel',
    website: 'https://www.biogas-convention.com/en/',
    tags: 'Biogas, Biomass, Renewable Energy, Bioenergy, Convention',
    summary: 'Annual conference of the Fachverband Biogas (German Biogas Association). Leading event for the biogas industry in Germany.',
    industry: 'Renewable Energy'
  },
  {
    name: 'EUBCE 2026 - European Biomass Conference',
    dates: 'May 19-22, 2026',
    start_date: '2026-05-19',
    end_date: '2026-05-22',
    city: 'The Hague',
    country: 'Netherlands',
    venue: 'World Forum The Hague',
    website: 'https://www.eubce.com/',
    tags: 'Biomass, Bioenergy, Bioeconomy, Renewable Energy, Conference',
    summary: '34th European Biomass Conference and Exhibition. Key platform for the biomass sector with 1,500 experts from 60+ countries exploring research, industry, and policy in bioenergy.',
    industry: 'Renewable Energy'
  },

  // Carbon Capture Events
  {
    name: 'Carbon Capture Europe Summit 2026',
    dates: 'March 11-12, 2026',
    start_date: '2026-03-11',
    end_date: '2026-03-12',
    city: 'Rotterdam',
    country: 'Netherlands',
    venue: 'World Trade Center Rotterdam',
    website: 'https://www.carboncaptureeuropesummit.com/',
    tags: 'Carbon Capture, CCUS, CCS, Clean Energy, Summit',
    summary: 'Over 600 senior executives and decision-makers from government, industry, and finance. 80+ executive speakers, 60+ sponsors. 85% of attendees at director level or above.',
    industry: 'Sustainability'
  },
  {
    name: 'Carbon Capture Technology World Expo 2026',
    dates: 'October 20-22, 2026',
    start_date: '2026-10-20',
    end_date: '2026-10-22',
    city: 'Hamburg',
    country: 'Germany',
    venue: 'Messe Hamburg',
    website: 'https://www.carboncapture-expo.com/',
    tags: 'Carbon Capture, CCUS, CCS, Clean Technology, Trade Fair',
    summary: '7 conference tracks, 300+ expert speakers, 1,500+ conference delegates. Co-located with Hydrogen Technology Expo Europe.',
    industry: 'Sustainability'
  },

  // Smart Grid & Utilities Events
  {
    name: 'Future of Utilities Energy Transition Summit 2026',
    dates: 'March 18-19, 2026',
    start_date: '2026-03-18',
    end_date: '2026-03-19',
    city: 'Amsterdam',
    country: 'Netherlands',
    venue: 'SugarFactory',
    website: 'https://futureofutilities.com/events/energy-transition-summit/',
    tags: 'Utilities, DSO, TSO, Grid, Energy Transition, Summit',
    summary: 'Europe\'s most significant energy conference uniting decision-makers committed to the energy transition. 1,600+ attendees from Europe\'s energy ecosystem, connecting DSO leadership with decision-makers managing €500bn+ in grid infrastructure upgrades.',
    industry: 'Grid & Infrastructure'
  },
  {
    name: 'E.DSO FutureGrid Innovation Summit 2026',
    dates: 'February 11, 2026',
    start_date: '2026-02-11',
    end_date: '2026-02-11',
    city: 'Brussels',
    country: 'Belgium',
    venue: 'Sparks, Rue Ravenstein',
    website: 'https://futuregridinnovation.eu/',
    tags: 'Smart Grid, DSO, Energy Transition, Innovation, Summit',
    summary: '2nd edition organized by E.DSO. Theme: "The DSOs of the Future: Architect of a Decarbonised and Resilient Europe". Platform on latest advancements in energy transition toward 2030 climate goals.',
    industry: 'Grid & Infrastructure'
  },
  {
    name: 'Future Grid & AI Data Centres Europe 2026',
    dates: 'September 28-29, 2026',
    start_date: '2026-09-28',
    end_date: '2026-09-29',
    city: 'Frankfurt',
    country: 'Germany',
    venue: 'Frankfurt',
    website: 'https://www.fgdc-europe.com',
    tags: 'Smart Grid, Data Centers, AI, Power Systems, Summit',
    summary: 'Europe\'s leading event for power systems, smart grids, AI, data centres and energy-digital infrastructure. 500+ senior decision-makers from utilities, grid operators, hyperscalers, data centre developers, technology providers, investors and governments.',
    industry: 'Grid & Infrastructure'
  },
  {
    name: 'Vehicle-to-Grid Conference 2026',
    dates: 'April 15-16, 2026',
    start_date: '2026-04-15',
    end_date: '2026-04-16',
    city: 'Munster',
    country: 'Germany',
    venue: 'Halle Munsterland',
    website: 'https://www.vehicle-2-grid.eu/en/',
    tags: 'V2G, E-Mobility, Smart Charging, Grid Integration, Conference',
    summary: 'Vehicle-to-Grid, Vehicle-to-Home & Smart Charging Conference bringing together global leaders from automotive, energy, and technology sectors to discuss the future of grid-connected mobility.',
    industry: 'E-Mobility'
  },
  {
    name: 'Enlit Europe 2026',
    dates: 'November 10-12, 2026',
    start_date: '2026-11-10',
    end_date: '2026-11-12',
    city: 'Vienna',
    country: 'Austria',
    venue: 'Messe Wien',
    website: 'https://www.enlit-europe.com/',
    tags: 'Energy, Utilities, Power, Digital, Trade Fair',
    summary: 'Europe\'s leading energy transition event. Connecting industries, inspiring action, and helping Europe evolve into a dependable, decarbonised, and digitalised energy system.',
    industry: 'Renewable Energy'
  },

  // General Energy & Sustainability
  {
    name: 'Greentech Festival 2026',
    dates: 'June 17-19, 2026',
    start_date: '2026-06-17',
    end_date: '2026-06-19',
    city: 'Berlin',
    country: 'Germany',
    venue: 'Berlin',
    website: 'https://greentechfestival.com/',
    tags: 'Sustainability, Green Technology, Innovation, Climate, Festival',
    summary: 'Leading global platform for business sustainability. Unites 5,000+ innovators, investors, startups, and policymakers from 50+ countries to accelerate green technologies, circular economy, and net-zero transitions.',
    industry: 'Sustainability'
  },
  {
    name: 'Handelsblatt Energy Summit 2026',
    dates: 'January 27-29, 2026',
    start_date: '2026-01-27',
    end_date: '2026-01-29',
    city: 'Berlin',
    country: 'Germany',
    venue: 'bcc Berlin Congress Center',
    website: 'https://live.handelsblatt.com/event/handelsblatt-energie-gipfel/',
    tags: 'Energy Policy, Energy Transition, Summit, Germany',
    summary: 'Sets the tone for energy transition discussions in Germany. 1,200+ senior decision-makers, policymakers, and thought leaders. 97 speakers and 80 exhibitors.',
    industry: 'Policy & Regulation'
  },

  // Austria & Switzerland Events
  {
    name: 'New Energy Investor Summit 2026',
    dates: 'September 17-18, 2026',
    start_date: '2026-09-17',
    end_date: '2026-09-18',
    city: 'Zurich',
    country: 'Switzerland',
    venue: 'Swiss Re Centre for Global Dialogue',
    website: 'https://investorsummit.ch/en',
    tags: 'Investment, Renewable Energy, Finance, Summit',
    summary: 'Annual meeting for senior management, project developers and investors focusing on investments in Renewable Energy.',
    industry: 'Renewable Energy'
  },
  {
    name: 'Innovation Forum Energy 2026',
    dates: 'April 23-24, 2026',
    start_date: '2026-04-23',
    end_date: '2026-04-24',
    city: 'Zurich',
    country: 'Switzerland',
    venue: 'Zurich Marriott Hotel',
    website: 'https://www.innovationsforum-energie.ch/',
    tags: 'Energy Innovation, Digitalization, Decarbonization, Forum',
    summary: 'Independent Swiss platform for market players and decision-makers in the energy sector. Themes: decarbonization, decentralization, digitalization, and value creation.',
    industry: 'Renewable Energy'
  },
  {
    name: 'Powertage 2026',
    dates: 'June 16-18, 2026',
    start_date: '2026-06-16',
    end_date: '2026-06-18',
    city: 'Zurich',
    country: 'Switzerland',
    venue: 'Messe Zurich',
    website: 'https://www.powertage.ch/en',
    tags: 'Electricity, Power, Swiss Energy, Trade Fair',
    summary: '11th edition - leading networking platform for Swiss electricity industry. 150 exhibitors and 2,000+ visitors where industry players get up to speed, network and advance the new world of energy.',
    industry: 'Renewable Energy'
  },

  // E-Mobility
  {
    name: 'Electric & Hybrid Vehicle Technology Expo Europe 2026',
    dates: 'June 9-11, 2026',
    start_date: '2026-06-09',
    end_date: '2026-06-11',
    city: 'Stuttgart',
    country: 'Germany',
    venue: 'Messe Stuttgart',
    website: 'https://www.evtechexpo.eu/',
    tags: 'Electric Vehicles, E-Mobility, EV Technology, Trade Fair',
    summary: 'Electric & Hybrid Vehicle Technology Expo returns to Stuttgart with 1,100+ manufacturers across the industry supply chain. Navigate complex industry challenges and supply chain risks.',
    industry: 'E-Mobility'
  }
];

// Determine timing based on date
function getTiming(startDate) {
  if (!startDate) return 'Future';
  const eventDate = new Date(startDate);
  const today = new Date();
  return eventDate >= today ? 'Future' : 'Past';
}

// Transform event to database format
function transformToDbFormat(event) {
  let description = event.summary || '';
  if (event.tags) {
    description += `\n\nTags: ${event.tags}`;
  }

  return {
    name: event.name,
    start_date: event.start_date,
    end_date: event.end_date,
    timing: getTiming(event.start_date),
    location: event.venue ? `${event.venue}, ${event.city}` : event.city,
    description: description.trim() || null,
    country: event.country,
    visitor_count: null,
    website_url: event.website || null,
    industry: event.industry,
    focus_area: null,  // Logo URL - to be updated later
    color_code: null,
    target_group: event.tags || null,
    characteristic: null,
    goal: null,
    cost_participants: null,
    cost_booth: null,
    comment: null
  };
}

// Transform event to XLSX row format
function transformToXlsxFormat(event) {
  return {
    'Event Name': event.name,
    '2026 Dates': event.dates,
    'City': event.city,
    'Country': event.country,
    'Venue': event.venue || 'TBD',
    'Website': event.website || '',
    'Logo URL': '',
    'Tags': event.tags || '',
    'Summary': event.summary || '',
    'Aliases': '',
    'Notes': 'Added via research script'
  };
}

async function main() {
  console.log('='.repeat(60));
  console.log('Adding Missing Energy Events to XLSX and Supabase');
  console.log('='.repeat(60));
  console.log(`\nTotal new events to add: ${newEvents.length}\n`);

  // Step 1: Read existing XLSX file
  const xlsxPath = path.join(__dirname, '..', '..', 'Energy_Events_2026_DATABASE.xlsx');
  console.log(`Reading existing XLSX: ${xlsxPath}`);

  let workbook;
  let existingRows = [];

  try {
    workbook = XLSX.readFile(xlsxPath);
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];
    existingRows = XLSX.utils.sheet_to_json(worksheet);
    console.log(`Found ${existingRows.length} existing events in XLSX\n`);
  } catch (err) {
    console.error('Error reading XLSX:', err.message);
    return;
  }

  // Step 2: Check for duplicates
  const existingNames = new Set(existingRows.map(r => r['Event Name']?.toLowerCase().trim()));
  const eventsToAdd = newEvents.filter(e => !existingNames.has(e.name.toLowerCase().trim()));
  const duplicates = newEvents.filter(e => existingNames.has(e.name.toLowerCase().trim()));

  if (duplicates.length > 0) {
    console.log('Skipping duplicates (already in XLSX):');
    duplicates.forEach(d => console.log(`  - ${d.name}`));
    console.log('');
  }

  console.log(`New events to add: ${eventsToAdd.length}\n`);

  if (eventsToAdd.length === 0) {
    console.log('No new events to add. All events already exist in XLSX.');
    return;
  }

  // Step 3: Add to XLSX
  console.log('Adding events to XLSX...');
  const newXlsxRows = eventsToAdd.map(transformToXlsxFormat);
  const allRows = [...existingRows, ...newXlsxRows];

  // Create new worksheet
  const newWorksheet = XLSX.utils.json_to_sheet(allRows);
  workbook.Sheets[workbook.SheetNames[0]] = newWorksheet;

  // Write back to file
  XLSX.writeFile(workbook, xlsxPath);
  console.log(`Updated XLSX with ${eventsToAdd.length} new events`);
  console.log(`Total events in XLSX: ${allRows.length}\n`);

  // Step 4: Check existing events in Supabase
  console.log('Checking existing events in Supabase...');
  const { data: existingDbEvents, error: fetchError } = await supabase
    .from('energy_events')
    .select('id, name, start_date');

  if (fetchError) {
    console.error('Error fetching from Supabase:', fetchError);
    return;
  }

  console.log(`Found ${existingDbEvents.length} existing events in database\n`);

  // Filter out events that already exist in database
  const existingDbNames = new Set(existingDbEvents.map(e => e.name.toLowerCase().trim()));
  const eventsForDb = eventsToAdd.filter(e => !existingDbNames.has(e.name.toLowerCase().trim()));

  if (eventsForDb.length === 0) {
    console.log('All events already exist in Supabase. XLSX updated only.');
    return;
  }

  // Step 5: Insert into Supabase
  console.log(`Inserting ${eventsForDb.length} events into Supabase...`);

  const dbEvents = eventsForDb.map(transformToDbFormat);
  const batchSize = 10;
  let inserted = 0;

  for (let i = 0; i < dbEvents.length; i += batchSize) {
    const batch = dbEvents.slice(i, i + batchSize);

    const { data: insertedData, error: insertError } = await supabase
      .from('energy_events')
      .insert(batch)
      .select();

    if (insertError) {
      console.error(`Error inserting batch:`, insertError.message);
      // Try individual inserts
      for (const event of batch) {
        const { data: singleData, error: singleError } = await supabase
          .from('energy_events')
          .insert(event)
          .select();

        if (singleError) {
          console.error(`  Failed: ${event.name} - ${singleError.message}`);
        } else {
          console.log(`  Inserted: ${event.name}`);
          inserted++;
        }
      }
    } else {
      inserted += insertedData.length;
      for (const evt of insertedData) {
        console.log(`  Inserted: ${evt.name}`);
      }
    }
  }

  // Summary
  console.log('\n' + '='.repeat(60));
  console.log('SUMMARY');
  console.log('='.repeat(60));
  console.log(`XLSX updated: ${eventsToAdd.length} new events added`);
  console.log(`Supabase: ${inserted} events inserted`);
  console.log(`Total events in XLSX: ${allRows.length}`);
  console.log(`Total events in database: ${existingDbEvents.length + inserted}`);
}

main().catch(console.error);
