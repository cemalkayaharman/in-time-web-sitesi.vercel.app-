import { clearSessionCookie, send } from './_lib/server.js';

export default function handler(req, res) {
  if (req.method !== 'POST') return send(res, 405, { error: 'Yöntem desteklenmiyor' });
  return send(res, 200, { ok: true }, { 'Set-Cookie': clearSessionCookie() });
}
