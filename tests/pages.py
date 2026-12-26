"""Presses through the pages on a small phone. Needs Playwright and Chrome. python3 tests/pages.py"""
import pathlib, subprocess, time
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
        go(''); pg.fill('#f-from', 'jemmo 1'); pg.keyboard.press('Enter'); pg.fill('#f-to', 'cmc'); pg.keyboard.press('Enter'); pg.wait_for_timeout(300); assert 'Change bus at' in pg.inner_text('.trip.open .sum')
        go(''); pg.click('[data-mode=num]'); pg.fill('#num', '105'); assert pg.locator('#hits .rows a').count() == 2
        pg.fill('#num', '114'); assert 'no line 114' in pg.inner_text('#hits'); pg.fill('#num', '1'); pg.click('#morenum'); pg.wait_for_timeout(200); assert pg.input_value('#q') == '1'
        go(''); pg.click('[data-mode=num]'); pg.fill('#num', 'sh 28'); pg.keyboard.press('Enter'); pg.wait_for_timeout(200); assert '/line/' in pg.url
        go('')
        for k, n in (('C', 0), ('R', 2), ('G', 1)): pg.click(f'[data-ride={k}]'); assert pg.locator('.ridecard').count() == (n or pg.locator('.ridecard.r-A,.ridecard.r-S').count()) > 0
        go('lines'); pg.click('[data-w=G]'); assert pg.locator('.soon').count() == 1; pg.click('[data-w=C]'); assert pg.locator('#rows>a').count() == 198 and 'marked Sheger' in pg.inner_text('#rows')
        for i in range(pg.locator('[data-hub]').count()): pg.locator('[data-hub]').nth(i).click(); assert pg.locator('.led a').count() >= 5
        go('line/A78'); pg.click('.star'); go('saved'); assert pg.locator('.rows a').count() == 1; pg.fill('#nm', '<b>x'); go(''); assert '<b>x' in pg.inner_text('h1')
        go('help'); pg.fill('#ask1', 'from ayer tena to bole'); pg.keyboard.press('Enter'); assert 'Ayer Tena' in pg.locator('.talk .it').last.inner_text()
        for l, a, b in [('en', 'I want to go to Bole', 'from megenagna'), ('am', 'ቦሌ መሄድ እፈልጋለሁ', 'መገናኛ')]:
            go('', l); pg.click('[data-mode=ask]'); pg.fill('#ask0', a); pg.keyboard.press('Enter'); pg.wait_for_timeout(200); assert pg.locator('[data-pl]').count() >= 4 and fits()
            pg.fill('#ask1', b); pg.keyboard.press('Enter'); assert pg.locator('.talk .it').last.locator('.mini').count() == 1; pg.locator('.talk .it .btn').last.click(); pg.wait_for_timeout(200); assert '/trip/' in pg.url and fits()
        ask = lambda q: (go('help', 'am'), pg.fill('#ask1', q), pg.keyboard.press('Enter'), pg.locator('.talk .it').last.inner_text())[-1]
        for q in ['ከመገናኛ ቦሌ መሄድ እፈልጋለሁ', 'ቦሌ ከመገናኛ', 'I want to go to Bole from Megenagna', 'from Megenagna to Bole', 'ከመገናኛ ወደ ቦሌ']: r = ask(q); assert r.index('መገናኛ') < r.index('ቦሌ'), (q, r)
        for q in ['I want to go to 4 kilo', '4 ኪሎ መሄድ እፈልጋለሁ', 'ወደ 4 ኪሎ']: r = ask(q); assert 'ከየት ነው' in r and 'ኪሎ' in r, (q, r)
        r = ask('78 ቁጥር'); assert '78' in r and 'ጀሞ 2' in r, r; assert 'ወዴት ነው' in ask('ከመገናኛ'); assert 'አላገኘሁትም' in ask('ሰላም ነህ')
        go(''); pg.click('#snd'); pg.wait_for_selector('#snd:not(.busy)', timeout=20000); assert pg.get_attribute('#snd', 'aria-pressed') == 'true'; pg.click('#snd'); assert pg.get_attribute('#snd', 'aria-pressed') == 'false'
        go('line/A78'); pg.click('.star'); assert pg.locator('#toast.on').count() == 1 and pg.locator('.tap').count() == 1
        go('', 'am'); assert 'ሰላም' in pg.inner_text('h1')
    assert not err, err; print('all pages work')
finally: sv.kill()
