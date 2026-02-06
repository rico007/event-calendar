/**
 * Comprehensive script to fix all event data issues based on research
 * - Correct 2025 dates to 2026
 * - Fix country errors
 * - Fix location errors
 * - Fix typos
 * - Remove duplicates
 * - Add missing end dates for multi-day events
 */

const { createClient } = require('@supabase/supabase-js');

const SUPABASE_URL = 'https://chdbssstiuvxlaqczjtr.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNoZGJzc3N0aXV2eGxhcWN6anRyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njc3OTU0NjksImV4cCI6MjA4MzM3MTQ2OX0.scOdAhwk_khptZJe0nbPXdIVu9Q6ZT4UxNBH_LQtD2E';

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// All corrections based on research
const corrections = [
  // Q1 2026 corrections
  { name: 'DLD', updates: { start_date: '2026-01-15', end_date: '2026-01-17' }},
  { name: 'Handelsblatt Sicherheit & Verteidigung', updates: { start_date: '2026-01-21', end_date: '2026-01-23' }},
  { name: 'Perspektiven der Verteidigungswirtschaft 2026', updates: { start_date: '2026-01-26', end_date: '2026-01-27' }},
  { name: 'Austrian Defence Innovation Conference', updates: { start_date: '2026-01-28', end_date: '2026-01-30', country: 'Austria' }},
  { name: 'Web Summit', updates: { start_date: '2026-02-01', end_date: '2026-02-04', country: 'Qatar' }},
  { name: 'SZ-Versicherungstag', updates: { start_date: '2026-02-04', end_date: '2026-02-05' }},
  { name: 'Data Spaces Symposium', updates: { start_date: '2026-02-10', end_date: '2026-02-11' }},
  { name: 'Münchener Security Conference', updates: { start_date: '2026-02-13', end_date: '2026-02-15' }},
  { name: 'Hamburger IT-Strategietage', updates: { start_date: '2026-02-18', end_date: '2026-02-20' }},
  { name: 'SZ-Digitalgipfel', updates: { start_date: '2026-03-03', end_date: '2026-03-04' }},
  { name: 'Schwarz Digits Cyber Security Conference', updates: { start_date: '2026-03-04', end_date: '2026-03-06' }},
  { name: 'TUM Münchener Management Kolloquium ', updates: { start_date: '2026-03-10', end_date: '2026-03-11' }},
  { name: 'Bitkom Transform 2026', updates: { start_date: '2026-03-18', end_date: '2026-03-19' }},
  { name: 'Gartner CIO Leadership Forum', updates: { start_date: '2026-03-23', end_date: '2026-03-24' }},
  { name: 'CloudFest', updates: { start_date: '2026-03-23', end_date: '2026-03-26' }},
  { name: 'DataCloud Energy Europe', updates: { start_date: '2026-03-25', end_date: '2026-03-26', country: 'Belgium', location: 'Brussels' }},
  { name: 'Confare CIO Summit', updates: { start_date: '2026-03-25', end_date: '2026-03-26' }},

  // Q2 2026 corrections
  { name: 'Versicherungsforen Leipzig: Messekongress Schadenmanagement & Assistance', updates: { start_date: '2026-04-14', end_date: '2026-04-15' }},
  { name: 'Congress der Controller', updates: { start_date: '2026-04-27', end_date: '2026-04-28' }},
  { name: 'CDAO Germany (Datenmanagement)', updates: { start_date: '2026-04-28', end_date: '2026-04-29' }},
  { name: 'European AI and Cloud Summit', updates: { start_date: '2026-05-05', end_date: '2026-05-07' }},
  { name: 'Cloud Expo Europe', updates: { start_date: '2026-05-06', end_date: '2026-05-07' }},
  { name: 'InsureNXT', updates: { start_date: '2026-05-20', end_date: '2026-05-21' }},
  { name: 'Handelsblatt/Schwarz/Stackit Technology Experience Convention Heilbronn', updates: { start_date: '2026-05-31', end_date: '2026-06-02' }},
  { name: 'Datacloud Global Congress Cannes', updates: { start_date: '2026-06-01', end_date: '2026-06-04' }},
  { name: 'SuperReturn', updates: { start_date: '2026-06-08', end_date: '2026-06-12' }},
  { name: 'IT-Executive Club Forum', updates: { start_date: '2026-06-09', end_date: '2026-06-09' }},
  { name: 'Datacenter Expert Summit', updates: { start_date: '2026-06-10', end_date: '2026-06-11', location: 'Dreieich' }},
  { name: 'Gitex AI Europe', updates: { start_date: '2026-06-30', end_date: '2026-07-01' }},

  // H2 2026 corrections
  { name: 'Adesso Digital Day', updates: { start_date: '2026-06-18', end_date: '2026-06-18', location: 'Düsseldorf' }},
  { name: 'Farnborough Airshow', updates: { start_date: '2026-07-20', end_date: '2026-07-24', location: 'Farnborough' }},
  { name: 'AI in Insurance 2026', updates: { start_date: '2026-09-16', end_date: '2026-09-17' }},
  { name: 'Finance Summit/CFO Kongress', updates: { start_date: '2026-09-16', end_date: '2026-09-17' }},
  { name: 'Bits & Pretzels (u.a. CIO-Summit)', updates: { start_date: '2026-09-28', end_date: '2026-09-30' }},
  { name: 'Cloud & Datacenter Conference', updates: { start_date: '2026-09-30', end_date: '2026-10-01' }},
  { name: 'Bayerischer Finanzgipfel', updates: { start_date: '2026-10-08', end_date: '2026-10-08' }},
  { name: 'DSEI Germany', updates: { start_date: '2027-03-09', end_date: '2027-03-12' }},
  { name: 'IAA (Fokus: Unternehmensveranstaltungen, u.a. E.ON NeX)', updates: { start_date: '2027-09-07', end_date: '2027-09-12' }},
  { name: 'DSEI UK', updates: { start_date: '2027-09-07', end_date: '2027-09-10' }},

  // 2025 events needing 2026 dates
  { name: 'IDC Middle East CIO Summit 2025', updates: { name: 'IDC Middle East CIO Summit 2026', start_date: '2026-02-11', end_date: '2026-02-12' }},
  { name: 'Gartner Finance Symposium/Xpo', updates: { start_date: '2026-06-08', end_date: '2026-06-09' }},
  { name: 'Intwernationale Luftfahrtausstellung (ILA)', updates: { name: 'Internationale Luftfahrtausstellung (ILA)', start_date: '2026-06-10', end_date: '2026-06-14' }},
  { name: 'Globsec Forum', updates: { start_date: '2026-05-21', end_date: '2026-05-23', location: 'Prague' }},
  { name: 'Atlantik-Brücke', updates: { start_date: '2026-06-14', end_date: '2026-06-14' }},
  { name: 'Handelsblatt CFO Summit', updates: { start_date: '2026-06-23', end_date: '2026-06-24' }},
  { name: 'Sustainability Reporting Europe', updates: { start_date: '2026-06-02', end_date: '2026-06-03' }},
  { name: 'Familienunternehmer: Bayern-Kongress', updates: { start_date: '2026-06-17', end_date: '2026-06-18', location: 'Nuremberg' }},
  { name: 'Convoco', updates: { start_date: '2026-07-15', end_date: '2026-07-17', country: 'Austria' }},
  { name: 'Code Jahrestagung Bundeswehr-Universität München', updates: { start_date: '2026-07-14', end_date: '2026-07-15' }},
  { name: 'Handelsblatt Wirtschaftsfaktor Rüstung', updates: { start_date: '2026-09-14', end_date: '2026-09-15' }},
  { name: 'BWI Industry Days', updates: { start_date: '2026-09-02', end_date: '2026-09-03' }},
  { name: 'MS&D  International conference on maritime security and defence', updates: { start_date: '2026-09-03', end_date: '2026-09-04' }},
  { name: 'IISS Prague Defence Summit', updates: { start_date: '2026-09-03', end_date: '2026-09-05' }},
  { name: 'Confare CIOSUMMIT', updates: { start_date: '2026-09-09', end_date: '2026-09-09' }},
  { name: 'Digitalgipfel der Bundesrgierung', updates: { start_date: '2026-09-15', end_date: '2026-09-16' }},
  { name: 'CSRD & Sustainability Reporting', updates: { start_date: '2026-09-15', end_date: '2026-09-16' }},
  { name: 'Handelsblatt ESG-Reporting und -Steuerung', updates: { start_date: '2026-09-15', end_date: '2026-09-16' }},
  { name: 'Forum Bundeswehrlogistik', updates: { start_date: '2026-09-15', end_date: '2026-09-16' }},
  { name: 'Dataspace Forum', updates: { start_date: '2026-09-15', end_date: '2026-09-16', country: 'Switzerland' }},
  { name: 'FinOp X Europe', updates: { start_date: '2026-09-23', end_date: '2026-09-23' }},
  { name: 'Warsaw Security Forum', updates: { start_date: '2026-10-12', end_date: '2026-10-13' }},
  { name: 'Versicherungsforen: Data Driven Insurance', updates: { start_date: '2026-10-07', end_date: '2026-10-08' }},
  { name: 'Handelsblatt Summit Zukunft IT', updates: { start_date: '2026-09-07', end_date: '2026-09-09', location: 'Düsseldorf' }},
  { name: 'GSIS Global Security and Innovation Summit', updates: { start_date: '2026-12-09', end_date: '2026-12-10' }},
  { name: 'CCX Cloud Computing Conference', updates: { start_date: '2026-11-04', end_date: '2026-11-05' }},
  { name: 'CIO Forward Tech Munich', updates: { start_date: '2026-11-04', end_date: '2026-11-05' }},
  { name: 'Microsoft AI Tour', updates: { start_date: '2026-11-06', end_date: '2026-11-06' }},
  { name: 'Gartner IT Symposium/Xpo', updates: { start_date: '2026-11-09', end_date: '2026-11-12' }},
  { name: 'ServiceNow World Forum', updates: { start_date: '2026-11-12', end_date: '2026-11-12' }},
  { name: 'Handelsblatt Summit Künstliche Intelligenz 2025', updates: { name: 'Handelsblatt Summit Künstliche Intelligenz 2026', start_date: '2026-11-16', end_date: '2026-11-17' }},
  { name: 'Berlin Security Conference', updates: { start_date: '2026-11-03', end_date: '2026-11-04' }},
  { name: 'SZ-Wirtschaftsgipfel', updates: { start_date: '2026-11-17', end_date: '2026-11-19' }},
  { name: 'Alasca Summit', updates: { start_date: '2026-11-15', end_date: '2026-11-15' }},
  { name: 'Gartner DACH CIO Executive Summit', updates: { start_date: '2026-06-15', end_date: '2026-06-16' }},
  { name: 'Handelsblatt Cybersecurity', updates: { start_date: '2026-11-11', end_date: '2026-11-11' }},
  { name: 'Versicherungsforen: Messekongress IT für Versicherungen', updates: { start_date: '2026-11-24', end_date: '2026-11-25' }},
  { name: 'AWS Reinvent', updates: { start_date: '2026-11-30', end_date: '2026-12-04' }},
  { name: 'DWT Cyber Defence Conference | IT Konferenz', updates: { start_date: '2026-03-03', end_date: '2026-03-05' }},
  { name: 'Informatik Aktuell IT-Tage', updates: { start_date: '2026-12-07', end_date: '2026-12-10' }},
  { name: 'Aviation Forum', updates: { start_date: '2026-12-10', end_date: '2026-12-11', location: 'München' }},
  { name: 'Mittler Report Sicherheitspolitische und Wehrtechnische Tagung', updates: { start_date: '2026-12-10', end_date: '2026-12-11' }},

  // AWS Summit correction (was listed as Berlin, should be Hamburg)
  { name: 'AWS Summit Berlin', updates: { name: 'AWS Summit Hamburg', start_date: '2026-05-20', end_date: '2026-05-20', location: 'Hamburg' }},
];

// Events to delete (duplicates)
const eventsToDelete = [
  // Duplicate AI Summit Kitzbühel with wrong date (Jun 15 instead of Jun 17-18)
  // Keep the one with correct dates from fix_skipped_events.js
];

async function main() {
  console.log('Starting comprehensive event data fix...\n');

  let updated = 0;
  let failed = 0;
  let notFound = 0;

  for (const correction of corrections) {
    const { name, updates } = correction;

    // Find the event
    const { data: event, error: findError } = await supabase
      .from('it_events')
      .select('id, name')
      .eq('name', name)
      .single();

    if (findError || !event) {
      console.log(`⚠ Not found: ${name}`);
      notFound++;
      continue;
    }

    // Update timing based on new date
    if (updates.start_date) {
      updates.timing = new Date(updates.start_date) > new Date() ? 'Future' : 'Past';
    }

    // Apply updates
    const { error: updateError } = await supabase
      .from('it_events')
      .update(updates)
      .eq('id', event.id);

    if (updateError) {
      console.log(`✗ Failed to update: ${name} - ${updateError.message}`);
      failed++;
    } else {
      const changes = Object.entries(updates)
        .filter(([k]) => k !== 'timing')
        .map(([k, v]) => `${k}=${v}`)
        .join(', ');
      console.log(`✓ Updated: ${name} (${changes})`);
      updated++;
    }
  }

  // Delete duplicate AI Summit Kitzbühel with wrong date
  console.log('\nChecking for duplicates to remove...');

  const { data: aiSummits } = await supabase
    .from('it_events')
    .select('id, name, start_date')
    .ilike('name', '%AI Summit Kitz%');

  if (aiSummits && aiSummits.length > 1) {
    // Keep the one with Jun 17-18 dates, delete others
    for (const summit of aiSummits) {
      if (summit.start_date !== '2026-06-17') {
        const { error } = await supabase
          .from('it_events')
          .delete()
          .eq('id', summit.id);

        if (!error) {
          console.log(`🗑 Deleted duplicate: ${summit.name} (${summit.start_date})`);
        }
      }
    }
  }

  // Check for duplicate NATO Summit entries
  const { data: natoSummits } = await supabase
    .from('it_events')
    .select('id, name, start_date, location')
    .ilike('name', '%NATO Summit%');

  if (natoSummits && natoSummits.length > 1) {
    // Keep the one we added with correct Ankara location
    const correctOne = natoSummits.find(s => s.location === 'Ankara');
    for (const summit of natoSummits) {
      if (correctOne && summit.id !== correctOne.id) {
        const { error } = await supabase
          .from('it_events')
          .delete()
          .eq('id', summit.id);

        if (!error) {
          console.log(`🗑 Deleted duplicate: ${summit.name} (${summit.location})`);
        }
      }
    }
  }

  console.log('\n=== Summary ===');
  console.log(`Updated: ${updated}`);
  console.log(`Not found: ${notFound}`);
  console.log(`Failed: ${failed}`);
}

main().catch(console.error);
