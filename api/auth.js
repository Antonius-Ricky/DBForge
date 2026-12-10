// POST /api/auth?action=register | login | logout
const L = require('./_lib');

const USERNAME = /^[a-z0-9_]{3,20}$/;
const MAX_FAILS = 5;
const LOCK_MS = 15 * 60 * 1000;
const MAX_LOCK_MS = 24 * 60 * 60 * 1000;

function checkPassword(p) {
  if (typeof p !== 'string' || p.length < 8 || p.length > 128) throw new L.HttpError(400, 'invalid_password');
}

async function register(req, res) {
  L.rateLimit('register', req, 5, 60 * 60 * 1000);
  const b = await L.body(req);
  const username = String(b.username || '').trim().toLowerCase();
  if (!USERNAME.test(username)) throw new L.HttpError(400, 'invalid_username');
  checkPassword(b.password);
  const displayName = L.cleanName(b.displayName) || username;
  const p = L.docPath('users', username);
  // Admin names cannot be signed up, so nobody can claim one that is listed but not yet registered.
  if (L.isAdmin(username) || (await L.readDoc(p))) throw new L.HttpError(409, 'username_taken');
  const user = {
    username, displayName, password: await L.hashPassword(b.password),
    createdAt: new Date().toISOString(), failed: 0, lockUntil: 0, sessionVersion: 1
  };
  await L.writeDoc(p, user);
  L.setSession(req, res, user);
  L.send(res, 201, { user: L.publicUser(user) });
}

async function login(req, res) {
  L.rateLimit('login', req, 20, 15 * 60 * 1000);
  const b = await L.body(req);
  const username = String(b.username || '').trim().toLowerCase();
  const password = typeof b.password === 'string' ? b.password.slice(0, 128) : '';
  const p = USERNAME.test(username) ? L.docPath('users', username) : null;
  const user = p && (await L.readDoc(p));
  if (!user) {
    await L.burnTime(password);
    throw new L.HttpError(401, 'invalid_credentials');
  }
  // While locked, the password is not even checked, so guessing gains nothing.
  if (user.lockUntil && user.lockUntil > Date.now()) throw new L.HttpError(429, 'locked', { retryAfter: Math.ceil((user.lockUntil - Date.now()) / 1000) });
  if (!(await L.verifyPassword(password, user.password).catch(() => false))) {
    user.failed = (user.failed || 0) + 1;
    if (user.failed >= MAX_FAILS) user.lockUntil = Date.now() + Math.min(LOCK_MS * 2 ** (user.failed - MAX_FAILS), MAX_LOCK_MS);
    await L.writeDoc(p, user);
    throw new L.HttpError(401, 'invalid_credentials', user.lockUntil > Date.now() ? { retryAfter: Math.ceil((user.lockUntil - Date.now()) / 1000) } : {});
  }
  if (user.failed || user.lockUntil) {
    user.failed = 0;
    user.lockUntil = 0;
    await L.writeDoc(p, user);
  }
  L.setSession(req, res, user);
  L.send(res, 200, { user: L.publicUser(user) });
}

module.exports = L.handler(async (req, res) => {
  if (req.method !== 'POST') throw new L.HttpError(405, 'method_not_allowed');
  const action = new URL(req.url, 'http://x').searchParams.get('action');
  if (action === 'register') return register(req, res);
  if (action === 'login') return login(req, res);
  if (action === 'logout') {
    L.clearSession(req, res);
    return L.send(res, 200, { ok: true });
  }
  throw new L.HttpError(404, 'unknown_action');
});
