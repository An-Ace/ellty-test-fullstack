import { Pool } from 'pg';

let pool: Pool | null = null;

export function setPool(p: Pool): void {
  pool = p;
}

export function getPool(): Pool {
  if (!pool) {
    pool = new Pool({
      connectionString:
        process.env.DATABASE_URL ||
        'postgres://app:app@localhost:5432/numbers',
    });
  }
  return pool;
}

export async function initDb(p: Pool = getPool()): Promise<void> {
  await p.query(`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      username TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now()
    );

    CREATE TABLE IF NOT EXISTS nodes (
      id SERIAL PRIMARY KEY,
      parent_id INTEGER REFERENCES nodes(id) ON DELETE CASCADE,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      operation TEXT,
      operand DOUBLE PRECISION NOT NULL,
      value DOUBLE PRECISION NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
      CONSTRAINT op_consistency CHECK (
        (parent_id IS NULL AND operation IS NULL) OR
        (parent_id IS NOT NULL AND operation IN ('+', '-', '*', '/'))
      )
    );

    CREATE INDEX IF NOT EXISTS idx_nodes_parent ON nodes(parent_id);
  `);
}

export async function resetDbForTests(): Promise<void> {
  if (pool) {
    await pool.end().catch(() => {});
    pool = null;
  }
}
