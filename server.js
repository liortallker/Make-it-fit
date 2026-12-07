// Make it fit - serves the app and connects its assistant (chat, product and part understanding) to Claude.
// No dependencies: Node 18+ (built-in fetch). Set ANTHROPIC_API_KEY on the server to turn the AI on.
const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3000;
const KEY = process.env.ANTHROPIC_API_KEY || '';
const MODEL = process.env.ANTHROPIC_MODEL || 'claude-sonnet-5-5';
const PUB = path.join(__dirname, 'public');
const APP = path.join(__dirname, 'dist', 'tochen-standalone.html');
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2' };

function send(res, code, body, type) {
  const isObj = typeof body === 'object' && !Buffer.isBuffer(body);
  res.writeHead(code, { 'Content-Type': isObj ? 'application/json; charset=utf-8' : (type || 'text/plain; charset=utf-8'), 'Cache-Control': 'no-cache' });
  res.end(isObj ? JSON.stringify(body) : body);
}

// a simple guard for the API key: at most 40 AI requests per visitor per 10 minutes
const hits = new Map();
function allowed(ip) {
  const now = Date.now(), h = (hits.get(ip) || []).filter(t => now - t < 600000);
  if (h.length >= 40) { hits.set(ip, h); return false; }
  h.push(now); hits.set(ip, h); return true;
}

// pictures arrive as data URLs; Claude takes them as image blocks
function imageBlock(src) {
  const m = /^data:(image\/(png|jpeg|jpg|gif|webp));base64,(.+)$/.exec(src || '');
  if (!m) return null;
  return { type: 'image', source: { type: 'base64', media_type: m[1] === 'image/jpg' ? 'image/jpeg' : m[1], data: m[3] } };
}

async function askClaude({ messages, images, json }) {
  if (!Array.isArray(messages) || !messages.length) throw new Error('No messages');
  const msgs = messages.slice(-20).map(m => ({ role: m.role === 'assistant' ? 'assistant' : 'user', content: String(m.content || '').slice(0, 60000) }));
  while (msgs.length && msgs[0].role !== 'user') msgs.shift();
  const last = msgs[msgs.length - 1];
  const imgs = (images || []).slice(0, 6).map(imageBlock).filter(Boolean);
  if (imgs.length || json) {
    last.content = imgs.concat([{ type: 'text', text: last.content + (json ? '\n\nReply with the JSON object only - no words before or after it, no code fences.' : '') }]);
  }
  const r = await fetch((process.env.ANTHROPIC_BASE_URL || 'https://api.anthropic.com') + '/v1/messages', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-api-key': KEY, 'anthropic-version': '2023-06-01' },
    body: JSON.stringify({ model: MODEL, max_tokens: json ? 4000 : 1200, messages: msgs })
  });
  const j = await r.json();
  if (!r.ok) { const e = new Error((j.error && j.error.message) || 'Claude error ' + r.status); e.status = r.status; throw e; }
  const text = (j.content || []).filter(b => b.type === 'text').map(b => b.text).join('');
  if (!json) return { text };
  const s = text.indexOf('{'), e = text.lastIndexOf('}');
  if (s < 0 || e < 0) throw new Error('No JSON in the answer');
  return { json: JSON.parse(text.slice(s, e + 1)) };
}

http.createServer((req, res) => {
  const url = new URL(req.url, 'http://x');
  if (url.pathname === '/api/health') return send(res, 200, { ai: !!KEY, model: KEY ? MODEL : null });
  if (url.pathname === '/api/sample' && req.method === 'POST') {
    if (!KEY) return send(res, 503, { error: 'ANTHROPIC_API_KEY is not set on the server' });
    const ip = (req.headers['x-forwarded-for'] || req.socket.remoteAddress || '').split(',')[0].trim();
    if (!allowed(ip)) return send(res, 429, { error: 'Too many requests, try again in a few minutes' });
    let body = '', size = 0;
    req.on('data', ch => { size += ch.length; if (size > 15e6) req.destroy(); else body += ch; });
    req.on('end', async () => {
      try { send(res, 200, await askClaude(JSON.parse(body || '{}'))); }
      catch (err) { console.error(err.message); send(res, err.status === 429 ? 429 : 500, { error: String(err.message || err) }); }
    });
    return;
  }
  let p = decodeURIComponent(url.pathname);
  if (p === '/' || p === '/index.html') return fs.readFile(APP, (err, data) => err ? send(res, 500, 'App file missing - run: python3 scripts/build-standalone.py') : send(res, 200, data, MIME['.html']));
  const file = path.normalize(path.join(PUB, p));
  if (!file.startsWith(PUB)) return send(res, 403, 'Forbidden');
  fs.readFile(file, (err, data) => {
    if (err) return send(res, 404, 'Not found');
    send(res, 200, data, MIME[path.extname(file)] || 'application/octet-stream');
  });
}).listen(PORT, () => console.log(`Make it fit on http://localhost:${PORT}  (AI: ${KEY ? 'on, ' + MODEL : 'off - set ANTHROPIC_API_KEY'})`));
