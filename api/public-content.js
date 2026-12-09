import { publicVehicleSummary, readSiteContent } from './_lib/site-content.js';
import { send, sql } from './_lib/server.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') return send(res, 405, { error: 'Yöntem desteklenmiyor' });

  try {
    const { data, updatedAt } = await readSiteContent();
    const rows = await sql()`SELECT data FROM app_state WHERE id = 1`;
    const stored = rows[0]?.data;
    const vehicles = Array.isArray(stored?.vehicles)
      ? stored.vehicles.map(publicVehicleSummary)
      : [];
    return send(res, 200, { data, vehicles, updatedAt }, { 'Cache-Control': 'public, max-age=60, stale-while-revalidate=300' });
  } catch (error) {
    console.error('Herkese açık site içeriği alınamadı:', error);
    return send(res, 500, { error: 'Site içeriği şu anda yüklenemiyor' });
  }
}
