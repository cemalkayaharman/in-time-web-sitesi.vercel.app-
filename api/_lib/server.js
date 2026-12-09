import { neon } from '@neondatabase/serverless';
import { createHmac, timingSafeEqual, createHash } from 'node:crypto';

const COOKIE_NAME = 'otorezerv_session';
const SESSION_DAYS = 30;
let sqlClient;

export function sql() {
  if (!sqlClient) {
    if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL tanımlı değil');
    sqlClient = neon(process.env.DATABASE_URL);
  }
  return sqlClient;
}

export async function ensureSchema() {
  await sql()`CREATE TABLE IF NOT EXISTS app_state (id INTEGER PRIMARY KEY, data JSONB NOT NULL, updated_at TIMESTAMPTZ NOT NULL DEFAULT now())`;
}

function getUsername() {
  const username = process.env.APP_USERNAME;
  if (!username) throw new Error('APP_USERNAME tanımlı değil');
  return username;
}
function getPassword() {
  const password = process.env.APP_PASSWORD;
  if (!password) throw new Error('APP_PASSWORD tanımlı değil');
  return password;
}
function sign(value) {
  return createHmac('sha256', `otorezerv:${getPassword()}`).update(value).digest('base64url');
}
function safeEqual(a, b) {
  const left = createHash('sha256').update(String(a)).digest();
  const right = createHash('sha256').update(String(b)).digest();
  return timingSafeEqual(left, right);
}
export function checkCredentials(username, password) {
  return typeof username === 'string' && typeof password === 'string' && safeEqual(username.trim(), getUsername()) && safeEqual(password, getPassword());
}
export function createSessionCookie() {
  const expires = Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000;
  const token = `${expires}.${sign(String(expires))}`;
  return `${COOKIE_NAME}=${token}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${SESSION_DAYS * 86400}`;
}
export function clearSessionCookie() {
  return `${COOKIE_NAME}=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0`;
}
export function isAuthenticated(req) {
  const header = req.headers.cookie || '';
  const match = header.split(';').map(value => value.trim()).find(value => value.startsWith(`${COOKIE_NAME}=`));
  if (!match) return false;
  const [expires, signature] = match.slice(COOKIE_NAME.length + 1).split('.');
  if (!expires || !signature || Number(expires) < Date.now()) return false;
  return safeEqual(signature, sign(expires));
}
// Requiring a custom header forces a CORS preflight, which blocks cross-site form/CSRF writes.
export function hasAppHeader(req) {
  return req.headers['x-otorezerv'] === '1';
}
export async function readJson(req) {
  if (req.body !== undefined && req.body !== null && req.body !== '') return typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > 4 * 1024 * 1024) throw new Error('İstek çok büyük');
    chunks.push(chunk);
  }
  const raw = Buffer.concat(chunks).toString('utf8');
  return raw ? JSON.parse(raw) : {};
}
export function send(res, status, body, extraHeaders = {}) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  for (const [key, value] of Object.entries(extraHeaders)) res.setHeader(key, value);
  res.end(JSON.stringify(body));
}
