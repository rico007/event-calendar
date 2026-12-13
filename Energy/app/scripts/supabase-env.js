/**
 * Shared Supabase config for the maintenance scripts in this folder.
 *
 * Reads NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY from the
 * environment, falling back to app/.env.local (the same file the Next.js app
 * uses). Keys are never hard-coded in the scripts.
 */
const fs = require('fs');
const path = require('path');

/**
 * Parse KEY=value lines from app/.env.local.
 * @returns {Record<string, string>} variables found, or {} if the file is missing
 */
function readEnvLocal() {
  const file = path.join(__dirname, '..', '.env.local');
  if (!fs.existsSync(file)) return {};
  const vars = {};
  for (const line of fs.readFileSync(file, 'utf8').split('\n')) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*"?([^"\r\n]*)"?\s*$/);
    if (m) vars[m[1]] = m[2];
  }
  return vars;
}

/**
 * Return the Supabase URL and anon key, or throw with setup instructions.
 * @returns {{ url: string, anonKey: string }}
 */
function getSupabaseConfig() {
  const local = readEnvLocal();
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || local.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || local.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) {
    throw new Error(
      'Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in the environment or in app/.env.local'
    );
  }
  return { url, anonKey };
}

module.exports = { getSupabaseConfig };
