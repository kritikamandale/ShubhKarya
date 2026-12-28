import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import * as schema from './schema';

function createPool() {
  const url = process.env.DATABASE_URL ? new URL(process.env.DATABASE_URL) : undefined;
  const local = url && ['localhost','127.0.0.1','[::1]'].includes(url.hostname);
  if (url && !local) {
    // pg connection-string SSL options otherwise override the verified TLS settings.
    for (const key of ['ssl','sslmode','sslrootcert']) url.searchParams.delete(key);
  }
  const pool = new Pool({
    connectionString: url?.href,
    ssl: local ? false : { rejectUnauthorized: true,
      ca: process.env.DATABASE_CA_CERT?.replace(/\\n/g, '\n') },
    max: 5,
    allowExitOnIdle: process.env.NODE_ENV === 'test',
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 5000,
    query_timeout: 15000,
  });
  pool.on('error', () => console.error('Idle PostgreSQL connection failed'));
  return pool;
}
const shared = globalThis as typeof globalThis & { shubhPool?: Pool };
const pool = shared.shubhPool ??= createPool();

export const db = drizzle(pool, { schema });
export * from './schema';
