import { neon } from '@neondatabase/serverless';
import { env } from './env.js';

let sqlClient = null;
let schemaInitialized = false;

/**
 * Returns a Neon SQL client if DATABASE_URL is configured, or null for local fallback mode.
 */
export function getDb() {
  if (!env.databaseUrl || env.databaseUrl.includes('[user]:[password]')) {
    return null;
  }
  if (!sqlClient) {
    sqlClient = neon(env.databaseUrl);
  }
  return sqlClient;
}

/**
 * Ensures required tables exist in Postgres when DATABASE_URL is active.
 */
export async function ensureSchema() {
  if (schemaInitialized) return;
  const sql = getDb();
  if (!sql) return;

  try {
    await sql`
      CREATE TABLE IF NOT EXISTS loan_applications (
        id SERIAL PRIMARY KEY,
        loan_id VARCHAR(30) UNIQUE NOT NULL,
        borrower_name VARCHAR(150) NOT NULL,
        nida VARCHAR(60) NOT NULL,
        phone VARCHAR(40) NOT NULL,
        age INT,
        gender VARCHAR(20),
        marital_status VARCHAR(30),
        category VARCHAR(80),
        location VARCHAR(150),
        monthly_revenue VARCHAR(100),
        amount NUMERIC(15, 2) NOT NULL,
        duration_months INT NOT NULL,
        total_repayment NUMERIC(15, 2),
        monthly_installment NUMERIC(15, 2),
        due_date VARCHAR(40),
        status VARCHAR(30) NOT NULL DEFAULT 'Pending',
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `;

    await sql`
      CREATE TABLE IF NOT EXISTS loan_rules_config (
        id INT PRIMARY KEY DEFAULT 1,
        rules_json JSONB NOT NULL,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `;

    schemaInitialized = true;
  } catch (err) {
    console.error('[DB] Schema initialization error:', err.message);
  }
}
