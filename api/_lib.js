// Shared server code for the Vercel functions (files starting with _ are not routes).
// Storage: JSON documents in Vercel Blob (private) when a store is connected,
// otherwise in the local .data folder (for development only).
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const { promisify } = require('util');

const scrypt = promisify(crypto.scrypt);
const SCRYPT = { N: 16384, r: 8, p: 1, maxmem: 64 * 1024 * 1024 };
const SESSION_DAYS = 30;
const COOKIE = 'dbf_session';
const MAX_BODY = 256 * 1024;
const DATA_DIR = path.join(__dirname, '..', '.data');

class HttpError extends Error {
  constructor(status, code, extra) { super(code); this.status = status; this.code = code; this.extra = extra || {}; }
}

function secret() {
  const s = process.env.AUTH_SECRET;
  if (!s || s.length < 32) throw new HttpError(500, 'server_misconfigured');
  return s;
}

/* ---------- storage ---------- */
// A connected store gives either BLOB_STORE_ID (Vercel's default, OIDC) or a read-write token.
const useBlob = () => {
  const on = !!(process.env.BLOB_STORE_ID || process.env.BLOB_READ_WRITE_TOKEN);
  // Vercel's disk is read-only, so without a store there is nowhere to save.
  if (!on && process.env.VERCEL) throw new HttpError(500, 'server_misconfigured');
  return on;
};
const access = () => (process.env.BLOB_ACCESS === 'public' ? 'public' : 'private');

// File names are an HMAC of the username, so they cannot be guessed from the name.
function docPath(kind, username) {
  const h = crypto.createHmac('sha256', secret()).update('dbforge:' + username).digest('hex').slice(0, 40);
  return `dbforge/${kind}/${h}.json`;
}

async function readDoc(p) {
  if (useBlob()) {
    const { get } = require('@vercel/blob');
    try {
      const r = await get(p, { access: access(), useCache: false });
      if (!r || r.statusCode !== 200 || !r.stream) return null;
      return JSON.parse(await new Response(r.stream).text());
    } catch (e) {
      if (e && /not.?found/i.test(e.name + ' ' + e.message)) return null;
      throw e;
    }
  }
  try {
    return JSON.parse(await fs.promises.readFile(path.join(DATA_DIR, p), 'utf8'));
  } catch (e) {
    if (e.code === 'ENOENT') return null;
    throw e;
  }
}

async function writeDoc(p, obj) {
  const body = JSON.stringify(obj);
  if (useBlob()) {
    const { put } = require('@vercel/blob');
    await put(p, body, { access: access(), addRandomSuffix: false, allowOverwrite: true, contentType: 'application/json', cacheControlMaxAge: 60 });
    return;
  }
  const file = path.join(DATA_DIR, p);
  await fs.promises.mkdir(path.dirname(file), { recursive: true });
  const tmp = file + '.' + crypto.randomBytes(4).toString('hex') + '.tmp';
  await fs.promises.writeFile(tmp, body);
  await fs.promises.rename(tmp, file);
}

// Every stored document under a folder, e.g. 'dbforge/users/'.
async function listDocs(prefix) {
  if (useBlob()) {
    const { list } = require('@vercel/blob');
    const out = [];
    let cursor;
    do {
      const r = await list({ prefix, cursor, limit: 1000 });
      out.push(...r.blobs.map((b) => b.pathname));
      cursor = r.hasMore ? r.cursor : null;
    } while (cursor);
    return out;
  }
  try {
    const files = await fs.promises.readdir(path.join(DATA_DIR, prefix));
    return files.filter((f) => f.endsWith('.json')).map((f) => prefix + f);
  } catch (e) {
    if (e.code === 'ENOENT') return [];
    throw e;
  }
}

/* ---------- admins ---------- */
// ADMIN_USERNAMES="name1,name2". Register the account first, then add its name here.
const isAdmin = (username) => String(process.env.ADMIN_USERNAMES || '').toLowerCase().split(',').map((s) => s.trim()).filter(Boolean).includes(username);

/* ---------- passwords ---------- */
async function hashPassword(password) {
  const salt = crypto.randomBytes(16);
  const key = await scrypt(password, salt, 64, SCRYPT);
  return ['scrypt', SCRYPT.N, SCRYPT.r, SCRYPT.p, salt.toString('base64'), key.toString('base64')].join('$');
}
async function verifyPassword(password, stored) {
  const [alg, N, r, p, salt, hash] = String(stored).split('$');
  if (alg !== 'scrypt') return false;
  const expected = Buffer.from(hash, 'base64');
  const key = await scrypt(password, Buffer.from(salt, 'base64'), expected.length, { N: +N, r: +r, p: +p, maxmem: SCRYPT.maxmem });
  return crypto.timingSafeEqual(key, expected);
}
// Spend the same time when the user does not exist, so timing does not reveal valid names.
let dummyHash = null;
async function burnTime(password) {
  if (!dummyHash) dummyHash = await hashPassword('dbforge-dummy-password');
  await verifyPassword(password, dummyHash).catch(() => false);
}

/* ---------- sessions (signed cookie, no server state) ---------- */
const b64 = (s) => Buffer.from(s).toString('base64url');
const sign = (data) => crypto.createHmac('sha256', secret()).update(data).digest('base64url');

function makeToken(user) {
  const payload = b64(JSON.stringify({ u: user.username, v: user.sessionVersion || 1, exp: Date.now() + SESSION_DAYS * 864e5 }));
  return payload + '.' + sign(payload);
}
function readToken(token) {
  if (!token || token.length > 1000) return null;
  const [payload, sig] = token.split('.');
  if (!payload || !sig) return null;
  const good = Buffer.from(sign(payload));
  const given = Buffer.from(sig);
  if (good.length !== given.length || !crypto.timingSafeEqual(good, given)) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString());
    return data.exp > Date.now() ? data : null;
  } catch (e) { return null; }
}

function cookies(req) {
  const out = {};
  String(req.headers.cookie || '').split(';').forEach((p) => {
    const i = p.indexOf('=');
    if (i > 0) out[p.slice(0, i).trim()] = decodeURIComponent(p.slice(i + 1).trim());
  });
  return out;
}
const isHttps = (req) => req.headers['x-forwarded-proto'] === 'https' || (req.socket && req.socket.encrypted);
function setSession(req, res, user) {
  res.setHeader('Set-Cookie', `${COOKIE}=${makeToken(user)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${SESSION_DAYS * 86400}${isHttps(req) ? '; Secure' : ''}`);
}
function clearSession(req, res) {
  res.setHeader('Set-Cookie', `${COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${isHttps(req) ? '; Secure' : ''}`);
}

async function currentUser(req) {
  const data = readToken(cookies(req)[COOKIE]);
  if (!data) throw new HttpError(401, 'not_signed_in');
  const user = await readDoc(docPath('users', data.u));
  if (!user || (user.sessionVersion || 1) !== data.v) throw new HttpError(401, 'not_signed_in');
  return user;
}

/* ---------- rate limits (per server instance; the account lockout is the durable guard) ---------- */
const buckets = new Map();
function rateLimit(name, req, limit, windowMs) {
  const ip = String(req.headers['x-forwarded-for'] || (req.socket && req.socket.remoteAddress) || '?').split(',')[0].trim();
  const k = name + ':' + ip, now = Date.now();
  const hits = (buckets.get(k) || []).filter((t) => now - t < windowMs);
  if (hits.length >= limit) throw new HttpError(429, 'rate_limited', { retryAfter: Math.ceil((windowMs - (now - hits[0])) / 1000) });
  hits.push(now);
  buckets.set(k, hits);
  if (buckets.size > 5000) buckets.clear();
}

/* ---------- request / response ---------- */
async function body(req) {
  const type = String(req.headers['content-type'] || '');
  if (!type.startsWith('application/json')) throw new HttpError(415, 'json_required');
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string') return JSON.parse(req.body);
  let size = 0;
  const chunks = [];
  for await (const c of req) {
    size += c.length;
    if (size > MAX_BODY) throw new HttpError(413, 'too_large');
    chunks.push(c);
  }
  try { return JSON.parse(Buffer.concat(chunks).toString() || '{}'); } catch (e) { throw new HttpError(400, 'bad_json'); }
}

// Requests that change data must come from this site.
function sameOrigin(req) {
  if (req.method === 'GET') return;
  const origin = req.headers.origin;
  if (origin) {
    let host;
    try { host = new URL(origin).host; } catch (e) { throw new HttpError(403, 'bad_origin'); }
    if (host !== req.headers.host) throw new HttpError(403, 'bad_origin');
  }
}

function send(res, status, data) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(data));
}

function handler(fn) {
  return async (req, res) => {
    try {
      sameOrigin(req);
      await fn(req, res);
    } catch (e) {
      if (e instanceof HttpError) {
        if (e.extra.retryAfter) res.setHeader('Retry-After', String(e.extra.retryAfter));
        return send(res, e.status, { error: e.code, ...e.extra });
      }
      console.error(e);
      send(res, 500, { error: 'server_error' });
    }
  };
}

const publicUser = (u) => ({ username: u.username, displayName: u.displayName, createdAt: u.createdAt, isAdmin: isAdmin(u.username) });
const cleanName = (s) => String(s || '').replace(/[\u0000-\u001f\u007f<>]/g, '').trim().slice(0, 40);

module.exports = {
  HttpError, docPath, readDoc, writeDoc, listDocs, isAdmin, hashPassword, verifyPassword, burnTime,
  setSession, clearSession, currentUser, rateLimit, body, send, handler, publicUser, cleanName
};
