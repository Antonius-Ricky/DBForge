// GET /api/admin -> every account with a progress summary. Only for usernames in ADMIN_USERNAMES.
// Passwords and the users' typed queries are never returned.
const L = require('./_lib');

const STAGES = ['copper', 'bronze', 'iron', 'steel', 'mythril'];
const TOPICS = ['select', 'union', 'order', 'alter', 'view', 'update', 'delete'];

// Progress is sent by the user's browser, so keep only numbers and known names.
const num = (v, max = 1e15) => (Number.isFinite(+v) ? Math.min(max, Math.max(0, +v)) : 0);
const score = (v) => (v == null || !Number.isFinite(+v) ? null : Math.round(num(v, 100)));
const list = (v) => (Array.isArray(v) ? v : []);

function summarize(data) {
  const d = data && typeof data === 'object' ? data : {};
  const stages = {};
  STAGES.forEach((key) => {
    const p = (d.progress && d.progress[key]) || {};
    const bests = {};
    for (let i = 0; i < 20; i++) {
      const s = score(p.bests && p.bests[i]);
      if (s != null) bests[i] = s;
    }
    stages[key] = {
      best: score(p.best), cleared: p.cleared === true, bests,
      history: list(p.history).slice(-10).map((h) => ({ t: num(h && h.t), score: score(h && h.score) || 0 }))
    };
  });
  const activity = list(d.activity).slice(0, 40)
    .filter((a) => a && TOPICS.includes(a.topic) && Number.isInteger(a.s) && a.s >= 0 && a.s < 5 && Number.isInteger(a.q) && a.q >= 0 && a.q < 20)
    .map((a) => ({ t: num(a.t), s: a.s, q: a.q, topic: a.topic, score: score(a.score) || 0 }));
  const stats = d.stats || {};
  return { stages, activity, attempts: Math.round(num(stats.attempts, 1e7)), hints: Math.round(num(stats.hints, 1e7)) };
}

module.exports = L.handler(async (req, res) => {
  if (req.method !== 'GET') throw new L.HttpError(405, 'method_not_allowed');
  const me = await L.currentUser(req);
  if (!L.isAdmin(me.username)) throw new L.HttpError(403, 'forbidden');
  L.rateLimit('admin', req, 30, 60 * 1000);
  const paths = await L.listDocs('dbforge/users/');
  const users = [];
  for (let i = 0; i < paths.length; i += 10) {
    const batch = await Promise.all(paths.slice(i, i + 10).map(async (p) => {
      const u = await L.readDoc(p);
      if (!u || !u.username) return null;
      const saved = await L.readDoc(L.docPath('progress', u.username));
      return {
        username: u.username, displayName: u.displayName, createdAt: u.createdAt, admin: L.isAdmin(u.username),
        locked: u.lockUntil > Date.now(), lastSaved: saved ? num(saved.savedAt) : 0,
        ...summarize(saved && saved.data)
      };
    }));
    users.push(...batch.filter(Boolean));
  }
  L.send(res, 200, { users, generatedAt: Date.now() });
});
