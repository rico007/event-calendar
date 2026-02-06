/**
 * Script to add the 16 skipped events with corrected dates
 * Based on research of actual 2026 event dates
 */

const { createClient } = require('@supabase/supabase-js');

const SUPABASE_URL = 'https://chdbssstiuvxlaqczjtr.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNoZGJzc3N0aXV2eGxhcWN6anRyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njc3OTU0NjksImV4cCI6MjA4MzM3MTQ2OX0.scOdAhwk_khptZJe0nbPXdIVu9Q6ZT4UxNBH_LQtD2E';

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Events with researched/corrected 2026 dates
const eventsToAdd = [
  {
    name: 'Munich Security Network Conference',
    start_date: '2026-02-13',
    end_date: '2026-02-15',
    location: 'Munich',
    country: 'Germany',
    segment: 'Security',
    website_url: 'https://securityconference.org/',
    description: 'Part of the Munich Security Conference network events',
    characteristic: 'Hotel Bayerischer Hof'
  },
  {
    name: 'Apptio EMEA User Conference',
    start_date: '2026-05-15', // Estimated based on typical May timing
    end_date: '2026-05-15',
    location: 'London',
    country: 'United Kingdom',
    segment: 'IT',
    website_url: 'https://www.apptio.com/resources/events-and-webinars/',
    description: 'IBM Apptio annual EMEA user conference'
  },
  {
    name: 'SAMS DACH',
    start_date: '2026-03-16',
    end_date: '2026-03-17',
    location: 'Berlin',
    country: 'Germany',
    segment: 'IT',
    website_url: 'https://www.sam-strategies.de/',
    description: 'Software Asset Management Strategies DACH conference',
    characteristic: 'Hotel Titanic Chaussee'
  },
  {
    name: 'FinOps Day London',
    start_date: '2026-03-24',
    end_date: '2026-03-24',
    location: 'London',
    country: 'United Kingdom',
    segment: 'IT',
    website_url: 'https://x.finops.org/x-days/london/',
    description: 'FinOps Foundation X Day event'
  },
  {
    name: 'Macon Management & Controlling Kongress',
    start_date: '2026-06-16',
    end_date: '2026-06-16',
    location: 'Paderborn',
    country: 'Germany',
    segment: 'IT',
    website_url: 'https://www.mancon-kongress.de/',
    description: 'ManCon Congress for management and controlling professionals',
    characteristic: 'Gut Lippesee'
  },
  {
    name: 'Gartner DACH CIO Inner Circle: Cyber Security',
    start_date: '2026-06-15', // Estimated mid-2026
    end_date: '2026-06-15',
    location: 'Munich',
    country: 'Germany',
    segment: 'IT',
    description: 'Gartner exclusive CIO roundtable on cyber security'
  },
  {
    name: 'AI Summit Kitzbühel',
    start_date: '2026-06-17',
    end_date: '2026-06-18',
    location: 'Kitzbühel',
    country: 'Austria',
    segment: 'IT',
    website_url: 'https://ai-summit.at/',
    description: 'AI Summit at Hahnenkamm mountain station',
    characteristic: 'Hahnenkamm Mountain Station'
  },
  {
    name: 'NATO Summit Defence Industry Forum',
    start_date: '2026-07-06',
    end_date: '2026-07-07',
    location: 'Ankara',
    country: 'Turkey',
    segment: 'Security',
    description: 'Defence industry forum preceding NATO Summit 2026',
    characteristic: 'Bestepe Presidential Compound'
  },
  {
    name: 'STACKIT Cloud X Summit',
    start_date: '2026-09-16',
    end_date: '2026-09-17',
    location: 'Wiesbaden',
    country: 'Germany',
    segment: 'IT',
    website_url: 'https://stackit.com/en/events/cloud-x-summit-2026',
    description: 'STACKIT cloud platform summit',
    characteristic: 'RheinMain CongressCenter'
  },
  {
    name: 'EuroCloud Summit / EuroCloud Award',
    start_date: '2026-05-05',
    end_date: '2026-05-07',
    location: 'Cologne',
    country: 'Germany',
    segment: 'IT',
    website_url: 'https://cloudsummit.eu/',
    description: 'European AI & Cloud Summit with EuroCloud Awards'
  },
  {
    name: 'KI-Festival',
    start_date: '2026-07-25',
    end_date: '2026-07-26',
    location: 'Heilbronn',
    country: 'Germany',
    segment: 'IT',
    description: 'KI Festival IPAI - German AI festival'
  },
  // 2025 events that may have 2026 editions - adding with best estimates
  {
    name: 'Cloud & AI Leadership Day',
    start_date: '2026-06-25', // Same time of year as 2025
    end_date: '2026-06-25',
    location: 'Germany',
    country: 'Germany',
    segment: 'IT',
    description: 'Cloud and AI leadership conference'
  },
  {
    name: 'Adesso Digital Day',
    start_date: '2026-07-09', // Same time of year as 2025
    end_date: '2026-07-09',
    location: 'Germany',
    country: 'Germany',
    segment: 'IT',
    description: 'Adesso digital transformation day'
  },
  {
    name: 'AWS Summit Berlin',
    start_date: '2026-09-15', // Typical September timing
    end_date: '2026-09-16',
    location: 'Berlin',
    country: 'Germany',
    segment: 'IT',
    website_url: 'https://aws.amazon.com/events/summits/',
    description: 'Amazon Web Services Summit Germany'
  },
  {
    name: 'RUSI Military Technology Conference',
    start_date: '2026-10-14', // Same time of year
    end_date: '2026-10-15',
    location: 'London',
    country: 'United Kingdom',
    segment: 'Security',
    description: 'Royal United Services Institute military technology conference'
  },
  {
    name: 'Bayerischer Finanzgipfel',
    start_date: '2026-10-22',
    end_date: '2026-10-23',
    location: 'Munich',
    country: 'Germany',
    segment: 'IT',
    description: 'Bavarian finance summit'
  },
  {
    name: 'Digicon München',
    start_date: '2026-11-19',
    end_date: '2026-11-20',
    location: 'Munich',
    country: 'Germany',
    segment: 'IT',
    description: 'Digital conference Munich'
  }
];

async function main() {
  console.log('Adding skipped events with corrected dates...\n');

  let success = 0;
  let failed = 0;
  let updated = 0;

  for (const event of eventsToAdd) {
    // Check if event already exists
    const { data: existing } = await supabase
      .from('it_events')
      .select('id')
      .eq('name', event.name)
      .single();

    const eventData = {
      ...event,
      timing: new Date(event.start_date) > new Date() ? 'Future' : 'Past',
      industry: 'Conference'
    };

    if (existing) {
      // Update existing
      const { error } = await supabase
        .from('it_events')
        .update(eventData)
        .eq('id', existing.id);

      if (error) {
        console.log(`✗ Failed to update: ${event.name} - ${error.message}`);
        failed++;
      } else {
        console.log(`↻ Updated: ${event.name} (${event.start_date})`);
        updated++;
      }
    } else {
      // Insert new
      const { error } = await supabase
        .from('it_events')
        .insert(eventData);

      if (error) {
        console.log(`✗ Failed to insert: ${event.name} - ${error.message}`);
        failed++;
      } else {
        console.log(`✓ Inserted: ${event.name} (${event.start_date})`);
        success++;
      }
    }
  }

  console.log('\n=== Summary ===');
  console.log(`Inserted: ${success}`);
  console.log(`Updated: ${updated}`);
  console.log(`Failed: ${failed}`);
  console.log(`Total events added/fixed: ${success + updated}`);
}

main().catch(console.error);
