"""Test studio or explicitly selected owner-only builds over loopback."""
import argparse
import hashlib
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import re
import shutil
from threading import Thread
from urllib.parse import urlsplit

from playwright.sync_api import expect, sync_playwright

ROOT = Path(__file__).resolve().parents[2]
MOVIES = ['bac.mp4', 'eug.mp4', 'par.mp4', 'onion.mp4']


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def check_package(folder, personal=False):
    actual = {f.relative_to(folder).as_posix() for f in folder.rglob('*') if f.is_file()}
    expected = {'index.html', 'math3d.js', 'science.js', 'cunwan.js', 'window.png', 'desk.png', *MOVIES}
    expected.update(f'unit-{key}.js' for key in ('world','fields','ice','garden','moon','plum'))
    expected.update(['pdfjs/pdf.min.mjs','pdfjs/pdf.worker.min.mjs','pdfjs/LICENSE'])
    expected.update(f'kx/{n}.jpg' for n in range(1, 14))
    if personal:
        hashes = Path(__file__).with_name('pages.sha256').read_text().splitlines()
        for row in hashes:
            digest, name = row.split()
            assert hashlib.sha256((folder/name).read_bytes()).hexdigest()==digest, name
            expected.add(name)
        print('Verified',len(hashes),'original JPEGs against the edition manifest')
    assert actual == expected, actual ^ expected
    html = (folder / 'index.html').read_text()
    assert 'application/octet-stream' not in html
    if not personal:
        assert not re.search(r'(yw|sx)/[0-9]+\.jpg|1211001502191|1221001502141', html)
    assert (folder/'window.png').read_bytes()==(ROOT/'assets/images/room.png').read_bytes()
    for name in MOVIES:
        assert (folder/name).read_bytes() == (ROOT/'docs'/name).read_bytes()
    print('Package verified. All four V3 movies match.')


def run(browser, origin, mobile, capture, labs, personal=False):
    viewport = {'width': 390, 'height': 844} if mobile else {'width': 1280, 'height': 800}
    ctx = browser.new_context(viewport=viewport, is_mobile=mobile, has_touch=mobile,
                              reduced_motion='reduce' if mobile else 'no-preference')
    t = ctx.new_page()
    t.set_default_timeout(24000)
    errors, requests = [], []
    t.on('pageerror', lambda e: errors.append(str(e)))
    t.on('console', lambda m: errors.append(m.text[:250]) if m.type == 'error' else None)
    t.on('response', lambda r: errors.append(r.url) if r.status >= 400 else None)
    t.on('request', lambda r: requests.append(r.url))
    prefix = 'phone' if mobile else 'desktop'

    def shot(name):
        if capture:
            capture.mkdir(parents=True, exist_ok=True)
            t.screenshot(path=capture/f'{prefix}-{name}.png')

    def mode(state):
        t.wait_for_selector(f'body[data-mode="{state}"]')

    def turn_to(n):
        t.click('#number')
        t.fill('input', str(n))
        t.keyboard.press('Enter')
        expect(t.locator('#number')).to_contain_text(str(n)+' /')

    def activate(x, y):
        if mobile:
            t.touchscreen.tap(x, y)
        else:
            t.mouse.click(x, y)

    t.goto(origin)
    mode('desk')
    expect(t.locator('#scene')).to_be_visible()
    shot('desk')
    initial = {'/', '/kx/1.jpg', '/desk.png'}
    if personal:
        initial.update(['/yw/1.jpg','/sx/1.jpg'])
    assert {urlsplit(url).path for url in requests} == initial, requests
    t.evaluate('window.activePaper=document.querySelector("#scene")')
    t.click('#help')
    for value in ['fluid', 'high', 'standard']:
        t.select_option('#quality', value)
    t.click('#dismiss')
    # Select the actual exposed surface of the middle book, including normal motion.
    t.evaluate("""() => {
      window.states=[];
      new MutationObserver(()=>states.push([document.body.dataset.mode,performance.now()]))
        .observe(document.body,{attributes:true,attributeFilter:['data-mode']});
    }""")
    activate(*( (131,387) if mobile else (210,497) ))
    mode('placed')
    t.wait_for_timeout(450)
    mode('placed')
    expect(t.locator('#title')).to_contain_text('科学')
    expect(t.locator('nav')).not_to_be_visible()
    assert not any('science.js' in url or '/kx/2.' in url for url in requests)
    if not mobile:
        ms=t.evaluate('states[1][1]-states[0][1]')
        print('Selection duration including frame scheduling',round(ms),'ms')
        assert 1650 < ms < 5000
    shot('placed')
    activate(*( (195,392) if mobile else (640,435) ))
    mode('read')
    expect(t.locator('#number')).to_have_text(('3' if mobile else '2–3')+' / 13')
    shot('science')
    t.click('#perspective')
    expect(t.locator('#perspective')).to_have_attribute('aria-pressed','true')
    shot('focus')
    t.click('#perspective')
    expect(t.locator('#perspective')).to_have_attribute('aria-pressed','false')
    if not mobile:
        # Grab a top corner, stop and compare two renders. Cancel it, then turn both ways.
        t.mouse.move(1050,138)
        t.mouse.down()
        t.mouse.move(733,156,steps=4)
        t.wait_for_timeout(290)
        shot('held')
        frozen=t.locator('#scene').screenshot()
        t.wait_for_timeout(330)
        assert t.locator('#scene').screenshot()==frozen
        t.mouse.move(995,151)
        t.mouse.up()
        t.wait_for_timeout(640)
        expect(t.locator('#number')).to_have_text('2–3 / 13')
        t.mouse.move(1040,655)
        t.mouse.down()
        t.mouse.move(563,600,steps=4)
        t.mouse.up()
        expect(t.locator('#number')).to_have_text('4–5 / 13')
        t.click('#prev')
        expect(t.locator('#number')).to_have_text('2–3 / 13')
    assert not any('science.js' in url for url in requests)
    t.emulate_media(reduced_motion='reduce')
    if labs:
        # Enter through the page illustration, then through each of the other five controls.
        for i,back in enumerate(['#back','#back','#putBack','#back4','#fold','#fold']):
            if i:
                turn_to(2*i+3)
                if i==2:
                    t.emulate_media(reduced_motion='no-preference')
                    activate(*((197,411) if mobile else (865,389)))
                else:
                    t.click('#activity')
            else:
                activate(*( (202,395) if mobile else (855,370) ))
            t.wait_for_selector('body.experiment')
            f=t.locator('#scienceLayer')
            assert not t.locator('iframe').count()
            assert t.evaluate('activePaper===document.querySelector("#scene") && activePaper.isConnected')
            expect(t.locator('#scene')).to_be_visible()
            expect(f.locator('#lab')).to_be_visible()
            if i==2:
                expect(f.locator('#toEye')).to_be_visible(timeout=9000)
                expect(t.locator('#windowView')).to_be_visible()
            else:
                t.wait_for_timeout(1800)
            if i<2:
                before=f.locator('#adjust').input_value()
                f.locator('#adjust').press('ArrowRight')
                assert before!=f.locator('#adjust').input_value()
            shot('lab'+str(i+1))
            if i==2:
                # Look through the same microscope, then return via the model.
                assert t.locator('#windowView img').evaluate('p=>p.naturalWidth>0')
                activate(*((209,297) if mobile else (732,310)))
                expect(f.locator('#partText')).to_be_visible()
                f.locator('#dismiss').click()
                f.locator('#toEye').click()
                t.wait_for_selector('#scienceLayer #lab.viewing')
                f.locator('#plates button').nth(1).click()
                expect(f.locator('#subject')).to_have_text('眼虫')
                t.wait_for_function('''() => {
                    const film=document.querySelector('#scienceLayer').shadowRoot.querySelector('#film');
                    return film.videoWidth>0 && !film.paused && film.currentTime>0;
                }''')
                f.locator('#slow').click()
                expect(f.locator('#slow')).to_have_attribute('aria-pressed','true')
                f.locator('#coarse').press('ArrowRight')
                shot('ocular')
                f.locator('#microBack').click()
                expect(f.locator('#toEye')).to_be_visible(timeout=10000)
            f.locator(back).click()
            t.wait_for_selector('body:not(.experiment)')
            expect(t.locator('#number')).to_contain_text(f'{2*i+3} / 13')
            assert t.locator('iframe, #windowView').count()==0
            if i==2:
                t.emulate_media(reduced_motion='reduce')
            print(prefix,'science',i+1,'entered and returned')
        # Check browser decoding separately from the in-lesson controls.
        for movie in MOVIES:
            ok=t.evaluate("""async file=>{
              const v=document.createElement('video');
              v.muted=true; v.playsInline=true; v.src=file;
              await v.play();
              await new Promise(resolve=>setTimeout(resolve,260));
              const ok=v.currentTime>0 && v.videoWidth>0 && v.videoHeight>0;
              v.pause();v.removeAttribute('src');v.load();return ok;
            }""",movie)
            assert ok, movie
        print(prefix,'video decoding OK')
    t.click('#return')
    mode('desk')
    # Physical book covers bypass saved positions. Returning a closed book must also work.
    for key,name,coords in [('sx','数学',(130,412) if mobile else (210,539)),
                            ('yw','语文',(165,323) if mobile else (283,400))]:
        activate(*coords)
        mode('placed')
        expect(t.locator('#title')).to_contain_text(name)
        t.click('#return')
        mode('desk')
        t.click('#'+key)
        mode('placed')
        t.click('#openBook')
        mode('read')
        if key=='sx':
            t.click('[data-do=exit]')
            expect(t.locator('#workshop')).not_to_be_visible()
        if personal:
            turn_to(8 if mobile and key=='sx' else 9)
            shot(key+'-original')
        position=t.inner_text('#number')
        t.click('#activity')
        if key=='yw':
            t.click('#skipFilm')
        else:
            t.click('[data-do=coach]:visible')
            t.click('[data-do=classic]')
        selector='#verses button' if key=='yw' else '#positions button'
        t.locator(selector).first.click()
        shot(key)
        t.click('#backPage')
        expect(t.locator('#number')).to_have_text(position)
        t.click('#return')
        mode('desk')
    t.click('#kx')
    mode('placed')
    t.click('#openBook')
    mode('read')
    if labs:
        expect(t.locator('#number')).to_contain_text('13 / 13')
    t.click('#return')
    mode('desk')
    assert not errors,errors
    assert all(url.startswith(origin) for url in requests)
    print(prefix,'three-book loop, focus, bookmark, overlays, no network outside test server OK')
    ctx.close()


if __name__=='__main__':
    cli=argparse.ArgumentParser(description=__doc__)
    cli.add_argument('folder',type=Path)
    cli.add_argument('--capture',type=Path)
    cli.add_argument('--personal',action='store_true',help='Require owner-only edition and validate each original')
    cli.add_argument('--quick',action='store_true',help='Skip the six experiments and video decoders')
    cli.add_argument('--only',choices=['desktop','phone'])
    args=cli.parse_args()
    check_package(args.folder,args.personal)
    handler=partial(QuietHandler,directory=str(args.folder))
    with ThreadingHTTPServer(('127.0.0.1',0),handler) as server,sync_playwright() as p:
        Thread(target=server.serve_forever,daemon=True).start()
        browser=p.chromium.launch(executable_path=shutil.which('chromium'),
                                  args=['--enable-unsafe-swiftshader'])
        for mobile in [False,True]:
            if args.only and mobile != (args.only=='phone'):
                continue
            run(browser,f'http://127.0.0.1:{server.server_port}/',mobile,args.capture,not args.quick,args.personal)
        browser.close()
