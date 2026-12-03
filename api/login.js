import { checkPassword, createSessionCookie, hasAppHeader, readJson, send } from './_lib/server.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') return send(res, 405, { error: 'Yöntem desteklenmiyor' });
  if (!hasAppHeader(req)) return send(res, 403, { error: 'Geçersiz istek' });

  try {
    const { password } = await readJson(req);
    if (!checkPassword(password)) {
      await new Promise(r => setTimeout(r, 800));
      return send(res, 401, { error: 'Şifre hatalı' });
    }
    return send(res, 200, { ok: true }, { 'Set-Cookie': createSessionCookie() });
  } catch (err) {
    console.error('Login hatası:', err);
    return send(res, 500, { error: 'Sunucu hatası' });
  }
}
