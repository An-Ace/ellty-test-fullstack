import { newDb } from 'pg-mem';
import { Pool } from 'pg';
import { initDb, setPool, resetDbForTests } from './db';

export async function setupInMemoryDb(): Promise<Pool> {
  const mem = newDb();
  const adapters = mem.adapters.createPg();
  const pool = new adapters.Pool() as unknown as Pool;
  setPool(pool);
  await initDb(pool);
  return pool;
}

export async function teardownInMemoryDb(): Promise<void> {
  await resetDbForTests();
}
