import 'dotenv/config';
import { createApp } from './app';
import { getPool, initDb } from './db';

async function main() {
  const pool = getPool();

  const maxAttempts = 30;
  for (let i = 1; i <= maxAttempts; i++) {
    try {
      await pool.query('SELECT 1');
      break;
    } catch (err) {
      if (i === maxAttempts) throw err;
      console.log(`Waiting for database (${i}/${maxAttempts})...`);
      await new Promise((r) => setTimeout(r, 1000));
    }
  }

  await initDb(pool);

  const app = createApp();
  const port = Number(process.env.PORT) || 4000;
  app.listen(port, () => {
    console.log(`Backend listening on http://localhost:${port}`);
  });
}

main().catch((err) => {
  console.error('Fatal startup error:', err);
  process.exit(1);
});
