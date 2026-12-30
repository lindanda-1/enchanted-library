"""Check a private V4 build against its source and exercise the actual controls."""
import argparse
import base64
import hashlib
import io
import re
import shutil
import threading
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

from PIL import Image
from playwright.sync_api import sync_playwright, expect

from build import scan


def verify(source, html):
    books, expected = scan(source, partial=True)
    actual, printed = [], []
    for name, data in re.findall(
            rb'<script type="application/octet-stream" id="([^"]+)">([^<]+)</script>', html.read_bytes()):
        key = name.decode()
        if key.startswith('kx/'):
            printed.append(key)
            with Image.open(io.BytesIO(base64.b64decode(data, validate=True))) as image:
                assert image.format == 'JPEG' and image.size == (768, 1080)
                image.load()
            continue
        actual.append(key)
        path, digest = expected[key]
        raw = base64.b64decode(data, validate=True)
        assert hashlib.sha256(raw).hexdigest() == digest and raw == path.read_bytes(), key
        with Image.open(io.BytesIO(raw)) as image:
            assert image.format == 'JPEG' and image.size == (1274, 1800), key
            image.load()
    assert printed == [f'kx/{i}.jpg' for i in range(1,14)]
    assert actual == list(expected)
    print('Verified', len(actual), 'original JPEGs, order, size and hashes')
    return books


def exercise(chromium, url, mobile, books, capture, fallback=False):
    dimensions = (390, 844) if mobile else (1280, 800)
    context = chromium.new_context(
        is_mobile=mobile, has_touch=mobile, viewport=dict(zip(('width', 'height'), dimensions)),
        reduced_motion='reduce', device_scale_factor=2 if mobile else 1)
    page = context.new_page()
    errors, requests = [], []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('console', lambda m: errors.append(m.text[:250]) if m.type == 'error' and not fallback else None)
    page.set_default_timeout(20000)

    def intercept(route):
        requests.append(route.request.url)
        if route.request.url == url:
            route.continue_()
        else:
            route.abort()
    context.route('**/*', intercept)

    def shot(label):
        if capture:
            capture.mkdir(mode=0o700, parents=True, exist_ok=True)
            page.screenshot(path=capture / (('mobile-' if mobile else 'desktop-') + label + '.png'))

    def shows(n, total=132):
        expect(page.locator('#number')).to_have_text(str(n) + ' / ' + str(total), timeout=16000)

    def open_placed():
        page.wait_for_selector('body[data-mode="placed"]')
        expect(page.locator('nav')).not_to_be_visible()
        page.click('#openBook')
        page.wait_for_selector('body[data-mode="read"]')

    def goto(n):
        page.click('#number')
        page.fill('input', str(n))
        page.keyboard.press('Enter')

    def swipe(start, end, y, save=False):
        if mobile:
            cdp = context.new_cdp_session(page)
            for event, x in [('touchStart', start), ('touchMove', end)]:
                cdp.send('Input.dispatchTouchEvent', dict(type=event, touchPoints=[dict(x=x, y=y)]))
            page.wait_for_timeout(120)
            cdp.send('Input.dispatchTouchEvent', dict(type='touchEnd', touchPoints=[]))
            cdp.detach()
        else:
            page.mouse.move(start, y)
            page.mouse.down()
            page.mouse.move(end, y, steps=3)
            if save:
                page.wait_for_timeout(200)
                shot('curl')
            page.mouse.up()

    page.goto(url)
    page.wait_for_selector('body[data-mode="desk"]')
    assert page.locator('#scene').is_visible() != fallback
    if not fallback:
        shot('desk')
    page.click('#sound')
    expect(page.locator('#sound')).to_have_attribute('aria-pressed', 'false')
    page.click('#sound')
    page.click('#help')
    expect(page.locator('#content')).to_contain_text('五年级下册')
    page.select_option('#quality','fluid')
    page.select_option('#quality','standard')
    page.click('#dismiss')
    if fallback:
        page.click('#yw')
        open_placed()
        shows('2–3')
        page.click('#next')
        shows('4–5')
        page.click('#return')
        page.wait_for_selector('body[data-mode="desk"]')
        assert not errors, errors
        print('Flat fallback OK')
        context.close()
        return
    page.click('#kx')
    open_placed()
    shows(3 if mobile else '2–3',13)
    shot('science')
    page.click('#contents')
    page.locator('.row').last.click()
    shows(13 if mobile else '12–13',13)
    expect(page.locator('#activity')).to_have_text('做实验')
    page.click('#return')
    page.wait_for_selector('body[data-mode="desk"]')
    for b in books:
        yw = b['key'] == 'yw'
        x, y = ((165, 323) if yw else (130, 412)) if mobile else ((283, 400) if yw else (210, 539))
        if mobile:
            page.touchscreen.tap(x, y)
        else:
            page.mouse.click(x, y)
        open_placed()
        expect(page.locator('#title')).to_contain_text(b['subject'])
        if yw:
            shows(3 if mobile else '2–3')
        else:
            page.click('[data-do=exit]')
            shows(8 if mobile else '8–9')
        page.click('#contents')
        page.get_by_text('原书目录', exact=False).first.click()
        shows((5 if yw else 6) if mobile else ('4–5' if yw else '6–7'))
        goto(8)
        shows(8 if mobile else '8–9')
        shot(b['key'])
        if mobile and yw:
            page.click('#next')
            shows(9)
        page.click('#activity')
        if yw:
            if not fallback:
                page.click('#skipFilm')
            page.locator('#verses button').nth(1).click()
            page.locator('#hour').focus()
            page.keyboard.press('End')
            for _ in range(3):
                page.keyboard.press('PageDown')
            expect(page.locator('#answer')).to_contain_text('太阳有一部分')
            for index,option in ((0,0),(2,1),(3,0)):
                page.locator('#verses button').nth(index).click()
                page.locator('#options button').nth(option).click()
            expect(page.locator('#answer')).to_contain_text('四句')
            shot('poem')
        else:
            page.click('[data-do=coach]:visible')
            page.click('[data-do=classic]')
            for i in range(3):
                page.locator('#positions button').nth(i).click()
            expect(page.locator('#found')).to_contain_text('3 / 3')
            page.locator('#views button').nth(1).click()
            expect(page.locator('.projection.front .mx-map rect')).to_have_count(3)
            page.locator('#views button').first.click()
            box=page.locator('#space').bounding_box()
            page.mouse.move(box['x']+48,box['y']+96)
            page.mouse.down()
            page.mouse.move(box['x']+100,box['y']+108)
            page.mouse.up()
            shot('cubes')
        page.click('#backPage')
        if mobile and yw:
            page.click('#prev')
            shows(8)
        page.click('#enlarge')
        expect(page.locator('#full')).to_have_attribute('alt', b['subject']+'下册 · 第 8 张')
        if not mobile:
            page.click('#other')
            expect(page.locator('#full')).to_have_attribute('alt', b['subject']+'下册 · 第 9 张')
        assert page.evaluate('window.innerWidth') == dimensions[0]
        page.click('#more')
        expect(page.locator('#scale')).to_have_text('150%')
        page.mouse.move(200, 360)
        page.mouse.down()
        page.mouse.move(155, 290, steps=3)
        page.mouse.up()
        assert 'translate(0px, 0px)' not in page.locator('#full').get_attribute('style')
        page.click('#done')
        if yw:
            page.emulate_media(reduced_motion='no-preference')
        swipe(350, 315, 500) if mobile else swipe(1020, 945, 660)
        page.wait_for_timeout(550)
        shows(8 if mobile else '8–9')
        swipe(350, 87, 500) if mobile else swipe(1020, 580, 660, yw)
        shows(9 if mobile else '10–11')
        swipe(28, 285, 345) if mobile else swipe(225, 709, 165)
        shows(8 if mobile else '8–9')
        page.emulate_media(reduced_motion='reduce')
        if not mobile and yw:
            page.set_viewport_size({'width': 390, 'height': 844})
            shows(9)
            page.set_viewport_size({'width': 1280, 'height': 800})
            shows('8–9')
        if b['missing']:
            low, high = b['missing'][0]
            goto(low-1)
            shows('30–31' if yw and not mobile else low-1)
            page.click('#next')
            expect(page.locator('#content')).to_contain_text(f'{low}–{high}')
            page.click('#stay')
            goto(low)
            page.click('#skip')
            shows(128 if mobile else '128–129')
            page.click('#prev')
            page.click('#skip')
            shows('30–31' if yw and not mobile else low-1)
        goto(132)
        shows(132)
        expect(page.locator('#next')).to_be_disabled()
        goto(1)
        shows(1)
        expect(page.locator('#prev')).to_be_disabled()
        goto(8 if yw else 24)
        shows((8 if yw else 24) if mobile else ('8–9' if yw else '24–25'))
        page.click('#return')
        page.wait_for_selector('body[data-mode="desk"]')
    page.reload()
    page.wait_for_selector('body[data-mode="desk"]')
    for key, expected in [('yw', 8), ('sx', 24)]:
        page.click('#'+key)
        open_placed()
        shows(expected if mobile else f'{expected}–{expected+1}')
        page.click('#return')
        page.wait_for_selector('body[data-mode="desk"]')
    assert requests == [url, url], requests
    assert not errors, errors
    print('OK', dimensions, 'three volumes, interactive lessons, page turns, gaps, drag, zoom, local resume, no external requests')
    context.close()


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('source', type=Path)
    parser.add_argument('html', type=Path)
    parser.add_argument('--capture', type=Path)
    args = parser.parse_args()
    catalog = verify(args.source, args.html)
    class OnlyBook(BaseHTTPRequestHandler):
        def do_GET(self):
            if self.path != '/private.html':
                return self.send_error(404)
            self.send_response(200)
            self.send_header('Content-Type', 'text/html; charset=utf-8')
            self.send_header('Content-Length', str(args.html.stat().st_size))
            self.end_headers()
            with args.html.open('rb') as f:
                shutil.copyfileobj(f, self.wfile)

    with ThreadingHTTPServer(('127.0.0.1', 0), OnlyBook) as local, sync_playwright() as p:
        threading.Thread(target=local.serve_forever, daemon=True).start()
        url = f'http://127.0.0.1:{local.server_port}/private.html'
        for flat in (False, True):
            browser = p.chromium.launch(executable_path=shutil.which('chromium'), args=[
                '--disable-webgl' if flat else '--enable-unsafe-swiftshader'])
            if not flat:
                exercise(browser, url, True, catalog, args.capture)
            exercise(browser, url, False, catalog, args.capture, flat)
            browser.close()
