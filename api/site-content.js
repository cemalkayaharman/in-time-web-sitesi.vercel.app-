import { hasAppHeader, isAuthenticated, readJson, send, sql } from './_lib/server.js';
import { ensureSiteContentSchema, isValidSiteContent, readSiteContent } from './_lib/site-content.js';

export default async function handler(req, res) {
  if (!isAuthenticated(req)) return send(res, 401, { error: 'Giriş gerekli' });

  try {
    if (req.method === 'GET') {
      return send(res, 200, await readSiteContent());
    }

    if (req.method === 'POST') {
      if (!hasAppHeader(req)) return send(res, 403, { error: 'Geçersiz istek' });
      const data = await readJson(req);
      if (!isValidSiteContent(data)) return send(res, 400, { error: 'Site içeriği alanları geçersiz veya çok uzun' });
      await ensureSiteContentSchema();
      const rows = await sql()`
        INSERT INTO site_content (id, data, updated_at)
        VALUES (1, ${JSON.stringify(data)}::jsonb, now())
        ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data, updated_at = now()
        RETURNING updated_at
      `;
      return send(res, 200, { ok: true, updatedAt: rows[0].updated_at });
    }

    return send(res, 405, { error: 'Yöntem desteklenmiyor' });
  } catch (error) {
    console.error('Site yönetimi API hatası:', error);
    return send(res, 500, { error: 'Site içeriği kaydedilemedi' });
  }
}
