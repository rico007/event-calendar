const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

// Load env vars from .env.local
const envPath = path.join(__dirname, '..', '.env.local');
const envContent = fs.readFileSync(envPath, 'utf8');
envContent.split('\n').forEach(line => {
  const [key, ...valueParts] = line.split('=');
  if (key && valueParts.length) {
    process.env[key.trim()] = valueParts.join('=').trim();
  }
});

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

async function delete2025Events() {
  // First, count how many 2025 events exist
  const { data: events2025, error: countError } = await supabase
    .from('events')
    .select('id, name, start_date')
    .gte('start_date', '2025-01-01')
    .lt('start_date', '2026-01-01');

  if (countError) {
    console.error('Error counting events:', countError);
    return;
  }

  console.log('Found ' + events2025.length + ' events from 2025');

  if (events2025.length === 0) {
    console.log('No 2025 events to delete');
    return;
  }

  // Show some examples
  console.log('\nExample events to delete:');
  events2025.slice(0, 5).forEach(e => {
    console.log(`  - ${e.name} (${e.start_date})`);
  });

  // Delete 2025 events
  const { error: deleteError } = await supabase
    .from('events')
    .delete()
    .gte('start_date', '2025-01-01')
    .lt('start_date', '2026-01-01');

  if (deleteError) {
    console.error('Error deleting events:', deleteError);
    return;
  }

  console.log('\nSuccessfully deleted ' + events2025.length + ' events from 2025');

  // Verify remaining events
  const { count: remaining } = await supabase
    .from('events')
    .select('*', { count: 'exact', head: true });

  console.log('Remaining events in database:', remaining);
}

delete2025Events();
