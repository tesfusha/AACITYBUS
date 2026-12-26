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
        go(''); pg.fill('#f-from', 'jemmo 1'); pg.keyboard.press('Enter'); pg.fill('#f-to', 'cmc'); pg.keyboard.press('Enter'); pg.wait_for_timeout(300); assert 'Change at' in pg.inner_text('.trip.open .sum')
        go(''); pg.click('[data-mode=num]'); pg.fill('#num', '105'); assert pg.locator('#hits .rows a').count() == 2
        pg.fill('#num', '114'); assert 'no line 114' in pg.inner_text('#hits'); pg.fill('#num', '1'); pg.click('#morenum'); pg.wait_for_timeout(200); assert pg.input_value('#q') == '1'
        go(''); pg.click('[data-mode=num]'); pg.fill('#num', 'sh 28'); pg.keyboard.press('Enter'); pg.wait_for_timeout(200); assert '/line/' in pg.url
        go('')
        for k in 'ASR': pg.click(f'[data-ride={k}]'); assert pg.locator('.ridecard').count() == pg.locator(f'.ridecard.r-{k}').count() > 0
        for i in range(pg.locator('[data-hub]').count()): pg.locator('[data-hub]').nth(i).click(); assert pg.locator('.led a').count() >= 5
        go('line/A78'); pg.click('.star'); go('saved'); assert pg.locator('.rows a').count() == 1; pg.fill('#nm', '<b>x'); go(''); assert '<b>x' in pg.inner_text('h1')
        go('help'); pg.fill('#ask1', 'from ayer tena to bole'); pg.keyboard.press('Enter'); assert 'Ayer Tena' in pg.locator('.talk .it').last.inner_text()
        go('', 'am'); assert 'ሰላም' in pg.inner_text('h1')
    assert not err, err; print('all pages work')
finally: sv.kill()
