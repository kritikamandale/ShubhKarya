// Bootstrap ONLY an empty, disposable local/CI PostgreSQL database.
import pg from 'pg';
import bcrypt from 'bcryptjs';
import { randomBytes } from 'node:crypto';
import { appendFile } from 'node:fs/promises';
import { readFile } from 'node:fs/promises';
const url = new URL(process.env.DATABASE_URL);
if (
  !['localhost', '127.0.0.1'].includes(url.hostname) ||
  url.pathname !== '/eventnest_test' ||
  url.search
)
  throw new Error('Expected a local eventnest_test database');
const client = new pg.Client({ connectionString: url.href });
await client.connect();
try {
  const { rows } = await client.query("select count(*) from pg_tables where schemaname='public'");
  if (Number(rows[0].count)) throw new Error('Test database must be empty');
  // Plain PostgreSQL lacks Supabase's policy helper. No identity is supplied by this shim.
  await client.query(`CREATE SCHEMA auth;
    CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS
    $$ SELECT nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$`);
  for (const name of ['001_initial_schema', '002_event_pass', '003_recovery']) {
    await client.query(
      await readFile(new URL('../supabase/migrations/' + name + '.sql', import.meta.url), 'utf8')
    );
    console.log('Applied', name);
  }
  if (process.env.GITHUB_ACTIONS && process.env.GITHUB_ENV) {
    const password = randomBytes(24).toString('hex') + '#Az1';
    const hash = await bcrypt.hash(password, 12);
    await client.query(
      "INSERT INTO users(full_name,email,role,password_hash) VALUES ('Test Host','host@example.test','host',$1),('Test Vendor','vendor@example.test','vendor',$1)",
      [hash]
    );
    await appendFile(
      process.env.GITHUB_ENV,
      'SK_TEST_HOST=host@example.test\nSK_TEST_VENDOR=vendor@example.test\nSK_TEST_PASSWORD=' +
        password +
        '\n'
    );
  }
} finally {
  await client.end();
}
