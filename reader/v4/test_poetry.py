"""Exercise the original page, 3D poem, paint export and recall on an owner build."""
import argparse
from functools import partial
from http.server import ThreadingHTTPServer
from pathlib import Path
import shutil
from threading import Thread

from PIL import Image
from playwright.sync_api import expect, sync_playwright
from test_web import QuietHandler, check_package


def lesson(browser, url, mobile, capture):
    tag = 'phone' if mobile else 'desktop'
    w, h = (390, 844) if mobile else (1280, 800)
    t = browser.new_page(viewport={'width': w, 'height': h}, has_touch=mobile,
                         is_mobile=mobile, reduced_motion='reduce')
    errors, fetches = [], []
    t.on('pageerror', lambda err: errors.append(str(err)))
    t.on('console', lambda msg: errors.append(msg.text[:200]) if msg.type == 'error' else None)
    t.on('response', lambda r: errors.append(r.url) if r.status >= 400 else None)
    t.on('request', lambda r: fetches.append(r.url))
    t.set_default_timeout(14000)
    loc = t.locator

    def press(selector, n=0):
        button = loc(selector).nth(n)
        if mobile:
            button.tap()
        else:
            button.click()

    def shot(name):
        if capture:
            t.screenshot(path=capture/f'{tag}-{name}.png')

    t.goto(url+'#cunwan')
    t.wait_for_selector('body[data-mode=read]')
    position = t.inner_text('#number')
    assert '9' in position and not any('cunwan.js' in src for src in fetches)
    shot('reading')
    if mobile:
        t.touchscreen.tap(284, 605)
    else:
        t.mouse.click(942, 623)
    t.wait_for_selector('#poemLayer.verseReady')
    expect(loc('#windowView img')).to_be_visible()
    expect(loc('#verses button')).to_have_count(4)
    expect(loc('#options button').first).to_be_in_viewport()
    shot('scope')
    press('#readAll')
    expect(loc('#verses button').first).to_have_class('reading')
    press('#readAll')
    press('#options button', 1)
    expect(loc('#answer')).to_contain_text('再想')
    press('#options button', 0)
    press('#verses button', 1)
    expect(loc('#hour')).to_have_value('24')
    shot('sky')
    if mobile:
        loc('#hour').focus()
        t.keyboard.press('End')
        for _ in range(3):
            t.keyboard.press('PageDown')
    else:
        t.mouse.move(813, 193)
        t.mouse.down()
        t.mouse.move(813, 345, steps=6)
        t.mouse.up()
    expect(loc('#answer')).to_contain_text('太阳有一部分')
    shot('sunset')
    press('#verses button', 2)
    press('#hands button')
    expect(loc('#hands button').first).to_have_attribute('aria-pressed', 'true')
    press('#hands button', 1)
    press('#options button', 1)
    press('#verses button', 3)
    press('#recordTune')
    for i in (0, 2, 3, 6):
        press('.bamboo button', i)
    press('#recordTune')
    press('#playTune')
    press('#options button')
    expect(loc('#verseProgress')).to_have_text('研读完成')
    shot('tune')
    press('#modes button', 1)
    loc('#path').focus()
    t.keyboard.press('End')
    press('#saveWork')
    press('#lessonBody .choices button')
    expect(loc('#path')).to_have_value('0')
    press('#loadWork')
    expect(loc('#path')).to_have_value('144')
    with t.expect_download() as downloaded:
        press('#downloadPoem')
    png = downloaded.value
    with Image.open(png.path()) as im:
        assert im.size == (1560, 1050)
        assert im.crop((505, 310, 1270, 750)).convert('L').getextrema()[0] < 100
    if capture:
        png.save_as(capture/f'{tag}-keepsake.png')
    press('#modes button', 2)
    press('#nextGate')
    press('.verseTask .choices button', 1)
    expect(loc('#nextGate')).to_be_disabled()
    for i in (0, 0, 1, 0):
        press('.verseTask .choices button', i)
    press('#nextGate')
    for i in (1, 3, 0, 2):
        press('.verseTask>button', i)
    press('#nextGate')
    for blind in (False, True):
        press('#tryRecite')
        expect(loc('#verseScroll')).to_be_hidden()
        assert bool(loc('#poemLayer.blind').count()) == blind
        shot('blind' if blind else 'wordless')
        press('#reveal')
        expect(loc('.reciteLine')).to_have_count(4)
        if not blind:
            press('#nextGate')
    press('#recited')
    expect(loc('.taskResult')).to_contain_text('自评')
    press('#backPage')
    expect(loc('#windowView')).to_have_count(0)
    expect(loc('#number')).to_have_text(position)
    expect(loc('#activity')).to_contain_text('已研读')
    t.reload()
    t.wait_for_selector('body[data-mode=read]')
    if mobile:
        press('#activity')
    else:
        t.mouse.click(816, 270)
    expect(loc('#verseProgress')).to_have_text('研读完成')
    press('#verses button', 3)
    expect(loc('#playTune')).to_be_enabled()
    press('#modes button', 1)
    press('#loadWork')
    expect(loc('#path')).to_have_value('144')
    if mobile:
        t.set_viewport_size({'width': h, 'height': w})
        t.wait_for_timeout(350)
        shot('rotated')
        t.set_viewport_size({'width': w, 'height': h})
        t.wait_for_timeout(300)
    t.keyboard.press('Escape')
    expect(loc('#windowView')).to_have_count(0)
    expect(loc('#number')).to_have_text(position)
    press('#next')
    expect(loc('#number')).to_contain_text('10')
    assert len([src for src in fetches if src.endswith('/cunwan.js')]) == 2
    assert all(src.startswith(url) and 'science.js' not in src for src in fetches)
    assert not errors, errors
    t.close()
    print(tag, 'page → village → four lines → music → art → five recall steps → reload → turn OK')


if __name__ == '__main__':
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('folder', type=Path)
    cli.add_argument('--capture', type=Path)
    args = cli.parse_args()
    check_package(args.folder, personal=True)
    if args.capture:
        args.capture.mkdir(parents=True, exist_ok=True)
    handler = partial(QuietHandler, directory=str(args.folder))
    with ThreadingHTTPServer(('127.0.0.1', 0), handler) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever, daemon=True).start()
        browser = pw.chromium.launch(executable_path=shutil.which('chromium'),
                                     args=['--enable-unsafe-swiftshader'])
        for mobile in (False, True):
            lesson(browser, f'http://127.0.0.1:{server.server_port}/', mobile, args.capture)
        browser.close()
