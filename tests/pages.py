"""Presses through the pages on a small phone. Needs Playwright and Chrome. python3 tests/pages.py"""
import os, pathlib, subprocess, time
SHOT = os.environ.get('SHOT')
from playwright.sync_api import sync_playwright
sv = subprocess.Popen(['python3', '-m', 'http.server', '4622', '-d', str(pathlib.Path(__file__).parent.parent)], stdout=-3, stderr=-3); time.sleep(1)
U = 'http://localhost:4622/'; err = []
try:
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/usr/bin/google-chrome')
        pg = b.new_context(viewport={'width': 320, 'height': 640}, service_workers='block').new_page(); pg.on('pageerror', lambda e: err.append(str(e)))
        go = lambda h, l='en': (pg.goto('about:blank'), pg.goto(U + f'?lang={l}#/{h}'), pg.wait_for_timeout(250))
        fits = lambda: pg.evaluate('document.documentElement.scrollWidth<=innerWidth')
        for h in ['', 'trip', 'lines', 'saved', 'help', 'line/A78', 'line/RE-W', 'place/x', 'nonsense']: go(h); assert fits(), h
        go(''); pg.fill('#f-from', 'jemmo 1'); pg.keyboard.press('Enter'); pg.fill('#f-to', 'cmc'); pg.keyboard.press('Enter'); pg.wait_for_timeout(300); assert 'Change to the train at' in pg.inner_text('.trip.open .sum')
        go(''); pg.click('[data-mode=num]'); pg.fill('#num', '105'); assert pg.locator('#hits .rows a').count() == 1
        pg.fill('#num', '114'); assert 'no line 114' in pg.inner_text('#hits'); pg.fill('#num', '1'); pg.click('#morenum'); pg.wait_for_timeout(200); assert pg.input_value('#q') == '1'
        go(''); pg.click('[data-mode=num]'); pg.fill('#num', '28'); pg.keyboard.press('Enter'); pg.wait_for_timeout(200); assert '/line/' in pg.url
        go('')
        for k, n in (('C', 0), ('R', 2), ('G', 1)): pg.click(f'[data-ride={k}]'); assert pg.locator('.ridecard').count() == (n or pg.locator('.ridecard.r-A,.ridecard.r-S').count()) > 0
        go('lines'); pg.click('[data-w=G]'); assert pg.locator('.soon').count() == 1; pg.click('[data-w=C]'); assert pg.locator('#rows>a').count() == 126
        for i in range(pg.locator('[data-hub]').count()): pg.locator('[data-hub]').nth(i).click(); assert pg.locator('.led a').count() >= 5
        go('line/A78'); pg.click('.star'); go('saved'); assert pg.locator('.rows a').count() == 1; pg.fill('#nm', '<b>x'); go(''); assert '<b>x' in pg.inner_text('h1')
        go('help'); pg.fill('#ask1', 'from ayer tena to bole'); pg.keyboard.press('Enter'); assert 'Ayer Tena' in pg.locator('.talk .it').last.inner_text()
        for l, a, b in [('en', 'I want to go to Bole', 'from megenagna'), ('am', 'ቦሌ መሄድ እፈልጋለሁ', 'መገናኛ')]:
            go('', l); pg.click('[data-mode=ask]'); pg.fill('#ask0', a); pg.keyboard.press('Enter'); pg.wait_for_timeout(200); assert pg.locator('[data-pl]').count() >= 4 and fits()
            pg.fill('#ask1', b); pg.keyboard.press('Enter'); assert pg.locator('.talk .it').last.locator('.mini').count() == 1; pg.locator('.talk .it .btn').last.click(); pg.wait_for_timeout(200); assert '/trip/' in pg.url and fits()
        ask = lambda q: (go('help', 'am'), pg.fill('#ask1', q), pg.keyboard.press('Enter'), pg.locator('.talk .it').last.inner_text())[-1]
        for q in ['ከመገናኛ ቦሌ መሄድ እፈልጋለሁ', 'ቦሌ ከመገናኛ', 'I want to go to Bole from Megenagna', 'from Megenagna to Bole', 'ከመገናኛ ወደ ቦሌ']: r = ask(q); assert r.index('መገናኛ') < r.index('ቦሌ'), (q, r)
        for q in ['I want to go to 4 kilo', '4 ኪሎ መሄድ እፈልጋለሁ', 'ወደ 4 ኪሎ']: r = ask(q); assert 'ከየት ነው' in r and 'ኪሎ' in r, (q, r)
        r = ask('78 ቁጥር'); assert '78' in r and 'ጀሞ 2' in r and 'ሰሚት' not in r, r; assert 'ወዴት ነው' in ask('ከመገናኛ'); assert 'አላገኘሁትም' in ask('ሰላም ነህ')
        go(''); pg.click('#snd'); pg.wait_for_selector('#snd:not(.busy)', timeout=20000); assert pg.get_attribute('#snd', 'aria-pressed') == 'true'; pg.click('#snd'); assert pg.get_attribute('#snd', 'aria-pressed') == 'false'
        go('line/A78'); pg.click('.star'); assert pg.locator('#toast.on').count() == 1 and pg.locator('.wave').count() == 0
        go('', 'am'); assert 'ሰላም' in pg.inner_text('h1')
        # "tell me when to get off": the phone rides along the trip
        c = pg.context.browser.new_context(viewport={'width': 390, 'height': 780}, service_workers='block', permissions=['geolocation'], geolocation={'latitude': 8.9, 'longitude': 38.7}); pg = c.new_page(); pg.on('pageerror', lambda e: err.append(str(e)))
        go('help'); pg.fill('#ask1', 'from kality to cmc'); pg.keyboard.press('Enter'); pg.locator('.talk .it .btn').last.click(); pg.wait_for_timeout(300)
        pg.evaluate("window.buzz=0;Navigator.prototype.vibrate=x=>{buzz+=x.length>3;return true};0"); pg.click('.trip.open .bell'); pg.wait_for_selector('#watch:not([hidden])'); assert pg.get_attribute('.bell', 'aria-pressed') == 'true'
        pts = pg.evaluate('Alarm.on.points'); assert len(pts) >= 2; pg.wait_for_function("document.querySelector('#watch b').textContent.includes('km')")
        for i, q in enumerate(pts):
            c.set_geolocation({'latitude': q['lat'] + q['gap'] * .6 / 111.32, 'longitude': q['lon']}); pg.wait_for_selector('#watch.soon', timeout=8000); assert q['name'] in pg.inner_text('#watch b') and pg.evaluate('buzz') == i + 1
            if i == 0 and SHOT: pg.screenshot(path=SHOT + '/soon.png')
            c.set_geolocation({'latitude': q['lat'], 'longitude': q['lon']}); pg.wait_for_selector('#watch:not(.soon)', timeout=8000)
        assert 'You are at' in pg.inner_text('#watch'); pg.click('#watch button'); assert pg.locator('#watch').is_hidden() and pg.get_attribute('.bell', 'aria-pressed') == 'false'
        go('trip'); c.clear_permissions()
        # corrections: the e-mail holds the line, the kind and the words
        c = pg.context.browser.new_context(viewport={'width': 360, 'height': 720}, service_workers='block'); pg = c.new_page(); pg.on('pageerror', lambda e: err.append(str(e)))
        go('line/A78'); pg.evaluate("window.sent='';HTMLAnchorElement.prototype.click=function(){sent=this.href}"); pg.click('.fixl'); pg.wait_for_timeout(200); assert pg.input_value('#fw') == '78' and fits(); pg.click('#fix .btn'); assert pg.inner_text('.fixsay') and not pg.evaluate('sent')
        pg.click('.kinds button >> nth=1'); pg.fill('#ft', 'Stops at A & B? 100%'); pg.dispatch_event('#fix .btn', 'pointerdown', {'clientX': 90, 'clientY': 500}); assert pg.locator('.wave').count() >= 1
        pg.click('#fix .btn'); import urllib.parse as up; q = up.parse_qs(up.urlsplit(pg.evaluate('sent')).query); assert '78' in q['subject'][0] and 'Stops at A & B? 100%' in q['body'][0] and 'Where it stops' in q['body'][0] and pg.locator('#fixdone').is_visible() and fits()
        # at a terminal every number is written once in each list
        for q in ['Mexico', 'Megenagna', 'Autobis Tera', 'Piassa', '4 Kilo']:
            go('terminal/' + str(pg.evaluate("n=>BUS.places.filter(p=>p[0]===n).sort((a,b)=>b[3]-a[3])[0][5]", q)))
            for k in ['leave', 'come', 'pass']:
                pg.click(f'[data-k={k}]'); n = pg.eval_on_selector_all('#rows .plate', 'e=>e.map(x=>x.textContent.trim())'); hrefs = pg.eval_on_selector_all('#rows a', 'e=>e.map(x=>x.hash)'); assert len(hrefs) == len(set(hrefs)) == int(pg.inner_text(f'[data-k={k}] b') or 0), (q, k, n); assert fits()
        # inside the Android app: no touch rings, four tabs, a back button, a home page that does not scroll
        c = pg.context.browser.new_context(viewport={'width': 360, 'height': 720}, service_workers='block'); c.add_init_script("window.AddisApp={watch:()=>'',stop(){},state:()=>''}"); pg = c.new_page(); pg.on('pageerror', lambda e: err.append(str(e)))
        go('', 'am'); assert pg.locator('#nav a').count() == 5 and pg.evaluate('document.documentElement.scrollHeight<=innerHeight+1')
        pg.click('#nav a >> nth=1'); pg.wait_for_timeout(200); assert pg.inner_text('#title') == 'ተርሚናል'; pg.fill('#q', 'legehar'); pg.click('.rows a >> nth=0'); pg.wait_for_timeout(200); assert pg.inner_text('#title') == 'ለገሀር' and fits() and pg.locator('.rows a').count() >= 10; pg.click('.tabs3 button >> nth=1'); assert 'ከ' in pg.inner_text('.rows a >> nth=0'); pg.click('#goback')
        pg.click('#nav a >> nth=2'); pg.wait_for_timeout(200); assert pg.locator('.wave').count() == 0 and pg.inner_text('#title') == 'መስመሮች'; pg.click('.rows a >> nth=0'); pg.wait_for_timeout(200); assert fits(); pg.click('#goback'); pg.wait_for_timeout(200); assert pg.url.endswith('#/lines')
    assert not err, err; print('all pages work')
finally: sv.kill()
