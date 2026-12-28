import pg from 'pg';
const { Pool } = pg;

if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is required');
const pool = new Pool({ connectionString: process.env.DATABASE_URL });

async function run() {
  try {
    const query = `SELECT * FROM "vendors" LIMIT 5;`;
    const res = await pool.query(query);
    console.log("Total vendors returned:", res.rows.length);
    console.log(res.rows);
  } catch (err) {
    console.error("POSTGRES ERROR:", err);
  } finally {
    process.exit(0);
  }
}
run();
