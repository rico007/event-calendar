#!/usr/bin/env node
/**
 * Insert researched 2027 editions of logistics events as NEW rows in the
 * Supabase `events` table. Existing 2026 rows are never modified.
 *
 * Input:
 *   data/research-2027/logistics_events_2026_snapshot.json  (2026 rows, read from Supabase)
 *   data/research-2027/results/batch_*.json                 (sub-agent research results)
 *
 * Only results with status "confirmed_2027" that pass validation AND are listed in
 * data/research-2027/confidence_tiers.json tier "A" (2027 start date found on an
 * official page by an automated page check) are inserted. Tier "B" rows are
 * reported as "needs_review".
 * Each new row copies the 2026 row's metadata (industry, tags, aliases, logo...)
 * and overrides the researched fields (dates, location, description, website...).
 *
 * Re-runnable: an event is skipped when a row with the same name (case-insensitive)
 * and a 2027 start date already exists in the table.
 *
 * Usage (run from the app/ directory):
 *   node scripts/insert_2027_editions.js            # dry run: validate, write preview, no DB writes
 *   node scripts/insert_2027_editions.js --apply    # insert (needs SUPABASE_SERVICE_KEY, read from env or .env.local)
 *
 * Outputs data/research-2027/insert_preview.json (rows to insert) and
 * data/research-2027/report.json (counts and skip reasons).
 */

const fs = require('fs');
const path = require('path');

const SUPABASE_URL = 'https://chdbssstiuvxlaqczjtr.supabase.co';
const TABLE = 'events';
const DIR = path.join(__dirname, '..', 'data', 'research-2027');
const APPLY = process.argv.includes('--apply');

/**
 * Return the public anon key (already committed in scripts/upsert_events.js),
 * used for read-only duplicate checks.
 * @returns {string}
 */
function anonKey() {
  const src = fs.readFileSync(path.join(__dirname, 'upsert_events.js'), 'utf8');
  const m = src.match(/eyJ[A-Za-z0-9._-]+/);
  if (!m) throw new Error('Anon key not found in scripts/upsert_events.js');
  return m[0];
}

/**
 * Return the service-role key from the environment or app/.env.local.
 * Only called in --apply mode.
 * @returns {string}
 */
function serviceKey() {
  if (process.env.SUPABASE_SERVICE_KEY) return process.env.SUPABASE_SERVICE_KEY;
  const envFile = path.join(__dirname, '..', '.env.local');
  if (fs.existsSync(envFile)) {
    for (const line of fs.readFileSync(envFile, 'utf8').split('\n')) {
      const m = line.match(/^\s*(SUPABASE_SERVICE_KEY|SUPABASE_SERVICE_ROLE_KEY)\s*=\s*"?([^"\s]+)"?/);
      if (m) return m[2];
    }
  }
  throw new Error('SUPABASE_SERVICE_KEY not set (env or app/.env.local)');
}

/**
 * Extract the trailing "Tags:" / "Also known as:" lines of a 2026 description
 * so they can be re-attached to the new description.
 * @param {string|null} desc
 * @returns {string} suffix starting with "\n\n", or ""
 */
function metaSuffix(desc) {
  if (!desc) return '';
  const parts = desc.split(/\n\n/).filter((p) => /^(Tags:|Also known as:)/.test(p.trim()));
  return parts.length ? '\n\n' + parts.join('\n\n') : '';
}

/** @param {string} s @returns {boolean} true for a valid 2027 ISO date */
const is2027 = (s) => typeof s === 'string' && /^2027-\d{2}-\d{2}$/.test(s) && !isNaN(Date.parse(s));

/** Replace em/en dashes with hyphens (house style). */
const clean = (s) => (typeof s === 'string' ? s.replace(/[–—]/g, '-').trim() : s);

/**
 * Validate one research result and build the insert row.
 * @returns {{row?: object, reason?: string}}
 */
function buildRow(r, orig) {
  if (r.status !== 'confirmed_2027') return { reason: r.status || 'no_status' };
  if (!orig) return { reason: 'source_row_missing' };
  if (!is2027(r.start_date) || !is2027(r.end_date)) return { reason: 'invalid_dates' };
  if (r.end_date < r.start_date) return { reason: 'end_before_start' };
  if (!r.source_url) return { reason: 'no_source_url' };
  const body = clean(r.description) || (orig.description || '').split(/\n\n/)[0];
  return {
    row: {
      name: clean(r.name) || orig.name,
      start_date: r.start_date,
      end_date: r.end_date,
      timing: 'Future',
      location: clean(r.location) || orig.location,
      description: body + metaSuffix(orig.description),
      country: clean(r.country) || orig.country,
      visitor_count: clean(r.visitor_count) || orig.visitor_count,
      website_url: r.website_url || orig.website_url,
      industry: orig.industry,
      focus_area: r.logo_url || orig.focus_area,
      color_code: orig.color_code,
      target_group: orig.target_group,
      characteristic: orig.characteristic,
      goal: orig.goal,
      cost_participants: orig.cost_participants,
      cost_booth: orig.cost_booth,
      comment: `2027 edition (copied from ${orig.id}). Source: ${r.source_url}`,
    },
  };
}

/**
 * Fetch names of events that already have a 2027 start date.
 * @returns {Promise<Set<string>>} lower-cased "name|start_date" keys and names
 */
async function existing2027() {
  const key = anonKey();
  const res = await fetch(
    `${SUPABASE_URL}/rest/v1/${TABLE}?select=name,start_date&start_date=gte.2027-01-01&start_date=lt.2028-01-01`,
    { headers: { apikey: key, Authorization: `Bearer ${key}` } }
  );
  if (!res.ok) throw new Error(`Read failed: ${res.status} ${await res.text()}`);
  const set = new Set();
  for (const e of await res.json()) set.add(`${e.name.toLowerCase()}|${e.start_date}`);
  return set;
}

async function main() {
  const snapshot = JSON.parse(fs.readFileSync(path.join(DIR, 'logistics_events_2026_snapshot.json'), 'utf8'));
  const byId = new Map(snapshot.map((e) => [e.id, e]));
  const files = fs.readdirSync(path.join(DIR, 'results')).filter((f) => /^batch_\d+\.json$/.test(f)).sort();
  const results = files.flatMap((f) => JSON.parse(fs.readFileSync(path.join(DIR, 'results', f), 'utf8')));

  // Only insert rows whose 2027 date was verified on an official page (tier A).
  // Tier B (third-party source or unverifiable) stays out for manual review.
  const tiersFile = path.join(DIR, 'confidence_tiers.json');
  const tierA = fs.existsSync(tiersFile)
    ? new Set(JSON.parse(fs.readFileSync(tiersFile, 'utf8')).A.map((x) => `${x.source_id}|${x.start_date}`))
    : null;

  const already = await existing2027();
  const rows = [];
  const skipped = [];
  const seen = new Set();
  for (const r of results) {
    const { row, reason } = buildRow(r, byId.get(r.source_id));
    if (!row) { skipped.push({ name: r.name_2026, reason, next_edition: r.next_edition || null, notes: r.notes || null }); continue; }
    if (tierA && !tierA.has(`${r.source_id}|${r.start_date}`)) { skipped.push({ name: row.name, reason: 'needs_review', notes: r.notes || null }); continue; }
    const k = `${row.name.toLowerCase()}|${row.start_date}`;
    if (already.has(k)) { skipped.push({ name: row.name, reason: 'already_in_db' }); continue; }
    if (seen.has(k)) { skipped.push({ name: row.name, reason: 'duplicate_in_results' }); continue; }
    seen.add(k);
    rows.push(row);
  }

  const counts = {};
  for (const s of skipped) counts[s.reason] = (counts[s.reason] || 0) + 1;
  const report = { results: results.length, to_insert: rows.length, skipped: counts, skipped_detail: skipped };
  fs.writeFileSync(path.join(DIR, 'insert_preview.json'), JSON.stringify(rows, null, 1));
  fs.writeFileSync(path.join(DIR, 'report.json'), JSON.stringify(report, null, 1));
  console.log(`Results: ${results.length} | to insert: ${rows.length} | skipped:`, counts);

  if (!APPLY) { console.log('Dry run. Preview in data/research-2027/insert_preview.json. Use --apply to insert.'); return; }

  const key = serviceKey();
  let inserted = 0;
  for (let i = 0; i < rows.length; i += 50) {
    const batch = rows.slice(i, i + 50);
    const res = await fetch(`${SUPABASE_URL}/rest/v1/${TABLE}`, {
      method: 'POST',
      headers: { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
      body: JSON.stringify(batch),
    });
    if (!res.ok) { console.error(`Insert failed at row ${i}: ${res.status} ${await res.text()}`); process.exit(1); }
    inserted += batch.length;
    console.log(`Inserted ${inserted}/${rows.length}`);
  }
  console.log('Done.');
}

main().catch((e) => { console.error(e.message); process.exit(1); });
