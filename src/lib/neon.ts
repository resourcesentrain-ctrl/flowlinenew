import { neon } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-http';

if (!process.env.NEON_DATABASE_URL) {
  throw new Error('NEON_DATABASE_URL is not set');
}

function normalizeConnectionString(raw: string): string {
  let value = raw.trim();
  // If copied from Neon CLI snippet like: psql 'postgresql://...'
  if (value.startsWith('psql ')) {
    // Try to extract the URL inside quotes
    const m = value.match(/["'](postgres(?:ql)?:\/\/[^"']+)["']/i);
    if (m && m[1]) return m[1];
    // Fallback: remove leading 'psql '
    value = value.replace(/^psql\s+/i, '');
  }
  // Strip any surrounding quotes
  value = value.replace(/^['"]|['"]$/g, '');
  // As a last resort, capture the first postgres URL substring
  const urlMatch = value.match(/postgres(?:ql)?:\/\/[^\s]+/i);
  if (urlMatch) return urlMatch[0];
  return value;
}

const connectionString = normalizeConnectionString(process.env.NEON_DATABASE_URL);
const sql = neon(connectionString);
export const db = drizzle(sql);
export type DbClient = typeof db; 