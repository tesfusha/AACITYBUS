/* Accounts for Addis Bus: a phone number and a password, nothing else. Cloudflare Worker with a D1 database.
   The password never comes here: the phone stretches it first (account.js) and sends the result, which is hashed again with its own salt.
   Phone numbers are not checked by SMS, so an account proves nothing about who owns the number. */
const TABLES = [
  'CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY, phone TEXT UNIQUE NOT NULL, salt TEXT NOT NULL, hash TEXT NOT NULL, data TEXT NOT NULL DEFAULT \'{}\', stamp INTEGER NOT NULL DEFAULT 0, made INTEGER NOT NULL)',
  'CREATE TABLE IF NOT EXISTS sessions (token TEXT PRIMARY KEY, user INTEGER NOT NULL, ends INTEGER NOT NULL)',
  'CREATE INDEX IF NOT EXISTS sessions_user ON sessions(user)',
  'CREATE TABLE IF NOT EXISTS tries (who TEXT PRIMARY KEY, n INTEGER NOT NULL, ends INTEGER NOT NULL)'
];
const YEAR = 365 * 864e5, HEAD = { 'content-type': 'application/json', 'cache-control': 'no-store', 'access-control-allow-origin': '*', 'access-control-allow-headers': 'authorization,content-type', 'access-control-allow-methods': 'GET,POST,PUT,DELETE,OPTIONS', 'access-control-max-age': '86400' };
const say = (status, body) => new Response(JSON.stringify(body), { status, headers: HEAD });
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
const sha = async s => hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)));
const random = n => hex(crypto.getRandomValues(new Uint8Array(n)));
const same = (a, b) => { let d = a.length ^ b.length; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i % b.length); return d === 0; };
const ID = /^[0-9]{1,12}$/, LINE = /^[A-Z][A-Za-z0-9-]{1,8}$/;
// only what the app keeps, in the sizes the app uses
function clean(d) {
  const o = {}; if (!d || typeof d !== 'object') return o;
  if (typeof d.name === 'string' && d.name.trim()) o.name = d.name.trim().slice(0, 24);
  for (const k of ['home', 'work']) if (ID.test(String(d[k] ?? ''))) o[k] = d[k];
  o.favs = (Array.isArray(d.favs) ? d.favs : []).filter(x => LINE.test(x)).slice(0, 100);
  o.trips = (Array.isArray(d.trips) ? d.trips : []).filter(r => Array.isArray(r) && r.length === 2 && r.every(x => ID.test(String(x)))).slice(0, 6);
  return o;
}
let ready = false;
export default {
  async fetch(req, env) {
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: HEAD });
    try {
      const db = env.DB, now = Date.now(), at = new URL(req.url).pathname + ' ' + req.method;
      if (!ready) { await db.batch(TABLES.map(x => db.prepare(x))); ready = true; }
      // n tries in a quarter of an hour
      const over = async (who, n) => { const r = await db.prepare('INSERT INTO tries VALUES (?1, 1, ?2) ON CONFLICT(who) DO UPDATE SET n = CASE WHEN ends < ?3 THEN 1 ELSE n + 1 END, ends = CASE WHEN ends < ?3 THEN ?2 ELSE ends END RETURNING n').bind(who, now + 9e5, now).first(); return r.n > n; };
      const open = async user => { const token = random(32); await db.batch([db.prepare('DELETE FROM sessions WHERE ends < ?').bind(now), db.prepare('DELETE FROM tries WHERE ends < ?').bind(now), db.prepare('INSERT INTO sessions VALUES (?, ?, ?)').bind(await sha(token), user, now + YEAR)]); return token; };
      if (at === '/' + ' GET') return say(200, { ok: true });
      if (at === '/join POST' || at === '/enter POST') {
        const raw = await req.text(); if (raw.length > 500) return say(413, { error: 'big' });
        const { phone, key } = JSON.parse(raw); if (!/^\+251[79]\d{8}$/.test(phone) || !/^[0-9a-f]{64}$/.test(key)) return say(400, { error: 'form' });
        const ip = await sha('ip' + (req.headers.get('cf-connecting-ip') || ''));
        if (await over(ip, 60)) return say(429, { error: 'wait' });
        if (at === '/join POST') {
          const salt = random(16), u = await db.prepare('INSERT INTO users (phone, salt, hash, made) VALUES (?, ?, ?, ?) ON CONFLICT(phone) DO NOTHING RETURNING id').bind(phone, salt, await sha(salt + key), now).first();
          return u ? say(200, { token: await open(u.id), data: {}, stamp: 0 }) : say(409, { error: 'taken' });
        }
        if (await over(phone, 10)) return say(429, { error: 'wait' });
        const u = await db.prepare('SELECT * FROM users WHERE phone = ?').bind(phone).first(), h = await sha((u ? u.salt : 'none') + key);
        if (!u || !same(h, u.hash)) return say(401, { error: 'wrong' });
        await db.prepare('DELETE FROM tries WHERE who = ?').bind(phone).run();
        return say(200, { token: await open(u.id), data: JSON.parse(u.data), stamp: u.stamp });
      }
      const token = (req.headers.get('authorization') || '').replace(/^Bearer /, ''), hash = await sha(token);
      const u = token && await db.prepare('SELECT users.* FROM sessions JOIN users ON users.id = sessions.user WHERE token = ? AND ends > ?').bind(hash, now).first();
      if (!u) return say(401, { error: 'out' });
      if (at === '/me GET') return say(200, { data: JSON.parse(u.data), stamp: u.stamp });
      if (at === '/me PUT') {
        const raw = await req.text(); if (raw.length > 8000) return say(413, { error: 'big' });
        await db.prepare('UPDATE users SET data = ?, stamp = ? WHERE id = ?').bind(JSON.stringify(clean(JSON.parse(raw))), now, u.id).run(); return say(200, { stamp: now });
      }
      if (at === '/me DELETE') { await db.batch([db.prepare('DELETE FROM sessions WHERE user = ?').bind(u.id), db.prepare('DELETE FROM users WHERE id = ?').bind(u.id)]); return say(200, { ok: true }); }
      if (at === '/leave POST') { await db.prepare('DELETE FROM sessions WHERE token = ?').bind(hash).run(); return say(200, { ok: true }); }
      return say(404, { error: 'none' });
    } catch (e) { if (e instanceof SyntaxError || e instanceof TypeError) return say(400, { error: 'form' }); console.error(e); return say(500, { error: 'server' }); }
  }
};
