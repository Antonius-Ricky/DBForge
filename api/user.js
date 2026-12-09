// GET   /api/user  -> profile + saved progress
// PUT   /api/user  -> save progress  { progress, updatedAt }
// PATCH /api/user  -> change display name  { displayName }
const L = require('./_lib');

const MAX_PROGRESS = 200 * 1024;

module.exports = L.handler(async (req, res) => {
  const user = await L.currentUser(req);
  if (req.method === 'GET') {
    const saved = await L.readDoc(L.docPath('progress', user.username));
    return L.send(res, 200, { user: L.publicUser(user), progress: saved ? saved.data : null, updatedAt: saved ? saved.updatedAt : 0 });
  }
  if (req.method === 'PUT') {
    L.rateLimit('progress', req, 120, 60 * 1000);
    const b = await L.body(req);
    if (!b.progress || typeof b.progress !== 'object' || Array.isArray(b.progress)) throw new L.HttpError(400, 'bad_progress');
    if (JSON.stringify(b.progress).length > MAX_PROGRESS) throw new L.HttpError(413, 'too_large');
    const updatedAt = Number(b.updatedAt) || Date.now();
    await L.writeDoc(L.docPath('progress', user.username), { updatedAt, savedAt: Date.now(), data: b.progress });
    return L.send(res, 200, { ok: true, updatedAt });
  }
  if (req.method === 'PATCH') {
    L.rateLimit('profile', req, 20, 60 * 1000);
    const b = await L.body(req);
    const name = L.cleanName(b.displayName);
    if (!name) throw new L.HttpError(400, 'invalid_name');
    user.displayName = name;
    await L.writeDoc(L.docPath('users', user.username), user);
    return L.send(res, 200, { user: L.publicUser(user) });
  }
  throw new L.HttpError(405, 'method_not_allowed');
});
