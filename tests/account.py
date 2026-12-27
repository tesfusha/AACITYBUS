"""Two phones and one account, against the real server code. Start it first: cd server && npx wrangler dev --port 8787, then python3 tests/account.py"""
import json, os, pathlib, subprocess, time, urllib.request, urllib.error
from playwright.sync_api import sync_playwright
API = 'http://localhost:8787'; SHOT = os.environ.get('SHOT'); num = '09' + str(int(time.time()))[-8:]
def req(m, p, b=None, tok=None):
    r = urllib.request.Request(API + p, method=m, data=json.dumps(b).encode() if b is not None else None, headers={'content-type': 'application/json', **({'authorization': 'Bearer ' + tok} if tok else {})})
    try: x = urllib.request.urlopen(r); return x.status, json.load(x)
    except urllib.error.HTTPError as e: return e.code, json.load(e)
K = 'a' * 64; ph = '+2517' + str(int(time.time()))[-8:]
assert req('POST', '/join', {'phone': ph, 'key': K})[0] == 200 and req('POST', '/join', {'phone': ph, 'key': K}) == (409, {'error': 'taken'})
s, j = req('POST', '/enter', {'phone': ph, 'key': K}); assert s == 200
assert req('PUT', '/me', {'name': 'x' * 90, 'home': '12', 'favs': ['A78', '<b>', 5], 'trips': [['1', '2'], ['x', '2']], 'evil': 1}, j['token'])[0] == 200
assert req('GET', '/me', None, j['token'])[1]['data'] == {'name': 'x' * 24, 'home': '12', 'favs': ['A78'], 'trips': [['1', '2']]}
assert req('GET', '/me')[0] == 401 and req('GET', '/me', None, 'b' * 64)[0] == 401 and req('POST', '/join', {'phone': '123', 'key': K})[0] == 400 and req('POST', '/enter', 'x')[0] == 400
for i in range(10): assert req('POST', '/enter', {'phone': ph, 'key': 'b' * 64})[0] == 401, i
assert req('POST', '/enter', {'phone': ph, 'key': K})[0] == 429
assert req('POST', '/leave', {}, j['token'])[0] == 200 and req('GET', '/me', None, j['token'])[0] == 401
sv = subprocess.Popen(['python3', '-m', 'http.server', '4624', '-d', str(pathlib.Path(__file__).parent.parent)], stdout=-3, stderr=-3); time.sleep(1); err = []
try:
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/usr/bin/google-chrome')
        def phone():
            c = b.new_context(viewport={'width': 360, 'height': 720}, device_scale_factor=2, service_workers='block'); c.add_init_script(f"window.ADDIS_API='{API}';window.AddisApp={{watch:()=>'',stop(){{}},state:()=>''}}"); g = c.new_page(); g.on('pageerror', lambda e: err.append(str(e))); return g
        go = lambda g, h, l='am': (g.goto('about:blank'), g.goto(f'http://localhost:4624/?lang={l}#/{h}'), g.wait_for_timeout(500))
        kept = lambda g: g.evaluate("({me:JSON.parse(localStorage['bus.me']||'{}'),fav:JSON.parse(localStorage['bus.fav']||'[]')})")
        def enter(g, new, n, w): g.click(f'[data-acc="{new}"]'); g.fill('#accphone', n); g.fill('#accpass', w); g.click('#acc .btn')
        A = phone(); go(A, 'line/A78'); A.click('.star'); go(A, 'saved'); A.fill('#nm', 'Abel')
        if SHOT: A.screenshot(path=SHOT + '/acc1.png')
        enter(A, 1, '12345', 'secret1'); assert '0911' in A.inner_text('.accsay'); enter(A, 1, num, 'abc'); assert '6' in A.inner_text('.accsay')
        enter(A, 1, num, 'secret1'); A.wait_for_selector('.acc.in', timeout=20000); A.wait_for_timeout(1500)
        if SHOT: A.screenshot(path=SHOT + '/acc2.png')
        B = phone(); go(B, 'line/A105'); B.click('.star'); go(B, 'saved', 'en'); enter(B, 1, num, 'other12'); B.wait_for_function("document.querySelector('.accsay').textContent.includes('Sign in')")
        enter(B, '', num, 'other12'); B.wait_for_function("document.querySelector('.accsay').textContent.includes('not right')")
        enter(B, '', '+251 ' + num[1:], 'secret1'); B.wait_for_selector('.acc.in', timeout=20000); k = kept(B); assert k['me']['name'] == 'Abel' and set(k['fav']) == {'A78', 'A105'}, k
        B.wait_for_timeout(1500); go(A, 'saved'); A.wait_for_timeout(1500); assert set(kept(A)['fav']) == {'A78', 'A105'}
        # without internet the change waits, and goes when the app is opened again
        A.context.set_offline(True); A.fill('#nm', 'Sara'); A.wait_for_timeout(2500); A.context.set_offline(False); go(A, ''); A.wait_for_timeout(1500); go(B, 'saved'); B.wait_for_timeout(1500); assert kept(B)['me']['name'] == 'Sara'
        B.click('#accout'); B.wait_for_selector('#acc'); assert kept(B) == {'me': {}, 'fav': []}
        go(A, 'saved'); A.click('#accdel'); A.click('#accdel'); A.wait_for_selector('#acc'); assert kept(A)['me']['name'] == 'Sara'
        enter(A, '', num, 'secret1'); A.wait_for_function("document.querySelector('.accsay').textContent.length>5"); assert A.locator('.acc.in').count() == 0
        go(A, ''); assert A.evaluate('document.documentElement.scrollHeight<=innerHeight+1'); A.click('[data-mode=num]'); A.wait_for_timeout(300); assert A.evaluate('document.documentElement.scrollWidth<=innerWidth')
        if SHOT: A.screenshot(path=SHOT + '/num0.png')
        A.fill('#num', '78'); A.wait_for_timeout(300)
        if SHOT: A.screenshot(path=SHOT + '/num1.png')
        A.keyboard.press('Enter'); A.wait_for_timeout(300); assert '/line/A78' in A.url
    assert not err, err; print('accounts work')
finally: sv.kill()
