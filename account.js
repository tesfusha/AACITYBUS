/* An account with a phone number and a password, so that home, work, saved lines and trips follow the person to another phone.
   API is the address of server/worker.js. While it is empty there is no account anywhere in the app. */
(function (root) {
  'use strict';
  const API = root.ADDIS_API || '';
  const text = new TextEncoder(), hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
  const get = () => { try { return JSON.parse(localStorage.getItem('bus.account')); } catch (e) { return null; } };
  const put = v => { try { if (v) localStorage.setItem('bus.account', JSON.stringify(v)); else localStorage.removeItem('bus.account'); } catch (e) { /* private window */ } };
  // 0911…, 911…, +251 911… and 251911… are one number
  function phone(s) { const d = String(s).replace(/\D/g, '').replace(/^(00)?251/, '').replace(/^0/, ''); return /^[79]\d{8}$/.test(d) ? '+251' + d : null; }
  // the password stays on the phone; what is sent is slow to guess from
  async function stretch(number, pass) { const k = await crypto.subtle.importKey('raw', text.encode(pass.normalize('NFKC')), 'PBKDF2', false, ['deriveBits']); return hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: text.encode('addisbus|' + number), iterations: 300000 }, k, 256)); }
  async function call(method, path, body, token) {
    const stop = new AbortController(), t = setTimeout(() => stop.abort(), 15000); let r;
    try { r = await fetch(API + path, { method, signal: stop.signal, headers: Object.assign({}, body ? { 'content-type': 'application/json' } : {}, token ? { authorization: 'Bearer ' + token } : {}), body: body ? JSON.stringify(body) : undefined }); } catch (e) { throw 'net'; } finally { clearTimeout(t); }
    const j = await r.json().catch(() => ({})); if (!r.ok) throw j.error || 'server'; return j;
  }
  let timer = 0, read = () => ({}), write = () => {};
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  async function push() { clearTimeout(timer); const a = get(); if (!a || !a.dirty) return; const sent = read(), r = await call('PUT', '/me', sent, a.token), b = get(); if (b && b.token === a.token) put(Object.assign(b, { stamp: r.stamp, dirty: !same(sent, read()) })); }
  // what is on this phone and what is in the account, both kept
  function join(mine, theirs) { const o = Object.assign({}, theirs, mine), u = (x, y, k) => [...(x || []), ...(y || [])].filter((v, i, l) => l.findIndex(w => String(w) === String(v)) === i).slice(0, k); o.favs = u(mine.favs, theirs.favs, 100); o.trips = u(mine.trips, theirs.trips, 6); return o; }
  root.Account = {
    on: !!API && !!(root.crypto && crypto.subtle), get user() { return get(); }, phone,
    wire(r, w) { read = r; write = w; },
    async enter(fresh, number, pass) { const n = phone(number), r = await call('POST', fresh ? '/join' : '/enter', { phone: n, key: await stretch(n, pass) }); put({ phone: n, token: r.token, stamp: r.stamp, dirty: true }); write(join(read(), r.data)); push().catch(() => {}); },
    changed() { const a = get(); if (!a || !API) return; a.dirty = true; put(a); clearTimeout(timer); timer = setTimeout(() => push().catch(() => {}), 1500); },
    // on opening: send what is waiting, otherwise take what another phone has changed
    async sync() { const a = get(); if (!a || !API) return false; try { if (a.dirty) { await push(); return false; } const r = await call('GET', '/me', null, a.token), b = get(); if (b && !b.dirty && b.token === a.token && r.stamp > a.stamp) { put(Object.assign(b, { stamp: r.stamp })); write(r.data); return true; } } catch (e) { if (e === 'out') { put(null); return true; } } return false; },
    async leave() { const a = get(); if (!a) return; await push(); await call('POST', '/leave', null, a.token).catch(e => { if (e !== 'out') throw e; }); put(null); write({}); },
    async remove() { const a = get(); if (!a) return; await call('DELETE', '/me', null, a.token); put(null); }
  };
})(window);
