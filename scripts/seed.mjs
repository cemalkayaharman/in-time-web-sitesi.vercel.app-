import { readFileSync, existsSync } from 'node:fs';
import { neon } from '@neondatabase/serverless';

const envFile = new URL('../.env.development.local', import.meta.url);
if (existsSync(envFile)) {
  for (const line of readFileSync(envFile, 'utf8').split('\n')) {
    const m = line.match(/^([A-Za-z_][A-Za-z0-9_]*)=(.*)$/);
    if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
  }
}

const sql = neon(process.env.DATABASE_URL);
const data = JSON.parse(readFileSync(new URL('../veri.json', import.meta.url), 'utf8'));

await sql`CREATE TABLE IF NOT EXISTS app_state (id INTEGER PRIMARY KEY, data JSONB NOT NULL, updated_at TIMESTAMPTZ NOT NULL DEFAULT now())`;
const existing = await sql`SELECT 1 FROM app_state WHERE id = 1`;
if (existing.length && !process.argv.includes('--force')) {
  console.log('Bulutta zaten veri var, atlandı (üzerine yazmak için --force).');
} else {
  await sql`INSERT INTO app_state (id, data) VALUES (1, ${JSON.stringify(data)}::jsonb)
            ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data, updated_at = now()`;
  console.log(`Aktarıldı: ${data.vehicles?.length ?? 0} araç, ${data.customers?.length ?? 0} müşteri, ${data.reservations?.length ?? 0} kiralama.`);
}
