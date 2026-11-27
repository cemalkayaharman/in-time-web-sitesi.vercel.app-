import { ensureSchema, hasAppHeader, isAuthenticated, readJson, send, sql } from './_lib/server.js';

let schemaReady = false;

function isValidData(data) {
  return data && typeof data === 'object' && !Array.isArray(data) &&
    Array.isArray(data.vehicles) && Array.isArray(data.reservations);
}

export default async function handler(req, res) {
  if (!isAuthenticated(req)) return send(res, 401, { error: 'Giriş gerekli' });

  try {
    if (!schemaReady) {
      await ensureSchema();
      schemaReady = true;
    }

    if (req.method === 'GET') {
      const rows = await sql()`SELECT data, updated_at FROM app_state WHERE id = 1`;
      if (rows.length === 0) return send(res, 200, { empty: true });
      return send(res, 200, { data: rows[0].data, updatedAt: rows[0].updated_at });
    }

    if (req.method === 'POST') {
      if (!hasAppHeader(req)) return send(res, 403, { error: 'Geçersiz istek' });
      const data = await readJson(req);
      if (!isValidData(data)) return send(res, 400, { error: 'Geçersiz veri formatı' });

      const rows = await sql()`
        INSERT INTO app_state (id, data, updated_at)
        VALUES (1, ${JSON.stringify(data)}::jsonb, now())
        ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data, updated_at = now()
        RETURNING updated_at
      `;
      return send(res, 200, { ok: true, updatedAt: rows[0].updated_at });
    }

    return send(res, 405, { error: 'Yöntem desteklenmiyor' });
  } catch (err) {
    console.error('Veri API hatası:', err);
    return send(res, 500, { error: 'Sunucu hatası' });
  }
}
