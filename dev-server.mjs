import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { readFileSync, existsSync } from 'node:fs';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('.', import.meta.url));
const port = Number(process.env.PORT) || 3000;

const envFile = join(root, '.env.development.local');
if (existsSync(envFile)) {
  for (const line of readFileSync(envFile, 'utf8').split('\n')) {
    const m = line.match(/^([A-Za-z_][A-Za-z0-9_]*)=(.*)$/);
    if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
  }
}

const routes = {
  '/api/data': () => import('./api/data.js'),
  '/api/login': () => import('./api/login.js'),
  '/api/logout': () => import('./api/logout.js'),
};

const types = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8',
  '.png': 'image/png', '.svg': 'image/svg+xml', '.ico': 'image/x-icon',
};
const publicFiles = new Set(['index.html', 'app.js', 'styles.css', 'manifest.json', 'sw.js', 'icon-192.png', 'icon-512.png']);

createServer(async (req, res) => {
  const pathname = new URL(req.url, 'http://localhost').pathname.replace(/\/$/, '') || '/';
  try {
    if (routes[pathname]) {
      const mod = await routes[pathname]();
      return await mod.default(req, res);
    }
    let file = normalize(pathname).replace(/^\/+/, '');
    if (!publicFiles.has(file)) file = 'index.html';
    const full = join(root, 'public', file);
    await stat(full);
    res.setHeader('Content-Type', types[extname(full)] || 'application/octet-stream');
    res.end(await readFile(full));
  } catch (err) {
    console.error(err);
    res.statusCode = 500;
    res.end('Sunucu hatası');
  }
}).listen(port, '0.0.0.0', () => console.log(`OtoRezerv dev sunucusu: http://localhost:${port}`));
