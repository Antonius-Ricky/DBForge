// Local server: serves the site and runs the /api functions like Vercel does.
// Accounts are stored in .data/ (no Vercel Blob needed). Run: npm run dev
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const root = __dirname;
const port = Number(process.env.PORT) || 3000;

// A stable local secret so local accounts survive restarts.
if (!process.env.AUTH_SECRET) {
  const file = path.join(root, '.data', 'dev-secret');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  if (!fs.existsSync(file)) fs.writeFileSync(file, crypto.randomBytes(32).toString('hex'));
  process.env.AUTH_SECRET = fs.readFileSync(file, 'utf8').trim();
}

const api = { '/api/auth': require('./api/auth'), '/api/user': require('./api/user'), '/api/admin': require('./api/admin') };
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.json': 'application/json' };

http.createServer((req, res) => {
  const url = new URL(req.url, 'http://localhost');
  if (api[url.pathname]) return api[url.pathname](req, res);
  let rel = decodeURIComponent(url.pathname);
  if (rel === '/') rel = '/index.html';
  const file = path.normalize(path.join(root, rel));
  const blocked = !file.startsWith(root + path.sep) || /[\\/](\.|node_modules|api|test)/.test(file.slice(root.length)) || file.endsWith('dev-server.js');
  if (blocked) { res.statusCode = 404; return res.end('Not found'); }
  fs.readFile(file, (err, data) => {
    if (err) { res.statusCode = 404; return res.end('Not found'); }
    res.setHeader('Content-Type', TYPES[path.extname(file)] || 'application/octet-stream');
    res.end(data);
  });
}).listen(port, () => console.log(`DBForge running at http://localhost:${port}`));
