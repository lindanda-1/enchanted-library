"""Play the new lesson from page 16, using controls visible to the reader."""
import argparse
from functools import partial
from http.server import ThreadingHTTPServer
from pathlib import Path
import shutil
from threading import Thread

from playwright.sync_api import expect, sync_playwright
from test_web import QuietHandler, check_package


def continuous(browser, url):
    """Let the real playback clock reach both gifts, with no seeks or acceleration."""
    t = browser.new_page(viewport={'width': 800, 'height': 540})
    t.set_default_timeout(60000)
    errors = []
    t.on('pageerror', lambda e: errors.append(str(e)))
    t.on('console', lambda m: errors.append(m.text[:180]) if m.type == 'error' else None)
    t.goto(url + '#plum')
    t.wait_for_selector('body[data-mode=read]')
    t.click('#activity')
    t.wait_for_selector('#poemLayer.verseReady')
    t.evaluate("""() => {
        window.timeline = new Set();
        window.spokenLines = new Set();
        function sample() {
            timeline.add(document.querySelector('#plumTitle').innerText);
            const line = document.querySelector('#plumCaption').textContent;
            if (line) spokenLines.add(line);
            requestAnimationFrame(sample);
        }
        sample();
    }""")
    for value in (19, 54, 88, 118, 174, 219, 254, 280):
        t.wait_for_function("v=>Number(document.querySelector('#plumControls input').value)>=v",
                            arg=value, timeout=80000)
        print('playback', value, t.evaluate('[timeline.size, spokenLines.size]'), flush=True)
        assert not errors, errors
    expect(t.locator('[data-pm=play]')).to_have_text('重看')
    t.click('[data-pm=scroll]')
    t.click('[data-pm=event3]')
    expect(t.locator('#plumNote')).to_contain_text('传承')
    assert t.evaluate('timeline.size===8 && spokenLines.size===27')
    assert not errors, errors
    t.close()


def visit(browser, url, mobile, capture):
    tag = 'phone' if mobile else 'desktop'
    w, h = (390, 844) if mobile else (896, 560)
    t = browser.new_page(viewport=dict(width=w, height=h), has_touch=mobile, is_mobile=mobile,
                         reduced_motion='reduce' if mobile else 'no-preference')
    t.set_default_timeout(45000)
    errors, fetches = [], []
    t.on('pageerror', lambda e: errors.append(str(e)))
    t.on('console', lambda m: errors.append(m.text[:180]) if m.type == 'error' else None)
    t.on('request', lambda r: fetches.append(r.url))
    t.add_init_script("""window.clips=[];
      const start=AudioBufferSourceNode.prototype.start;
      AudioBufferSourceNode.prototype.start=function(...args){
        if(this.buffer)clips.push([Math.round(this.buffer.duration),args[1],args[2]]);
        return start.apply(this,args)
      }""")
    loc = t.locator
    rail = loc('#plumControls input')

    def press(selector):
        el = loc(selector)
        el.tap() if mobile else el.click()

    def act(key):
        press('[data-pm="'+key+'"]:visible')

    def jump(at):
        rail.evaluate("(el,v)=>{el.value=v;el.dispatchEvent(new Event('input'))}", at)

    def shot(name):
        if capture:
            t.screenshot(path=capture/f'{tag}-{name}.jpg', quality=94)
        print(tag, name,flush=True)
        assert not errors, errors

    t.goto(url+'#plum')
    t.wait_for_selector('#activity')
    number = loc('#number').inner_text()
    assert '16' in number
    assert not any('unit-plum.js' in r for r in fetches)
    press('#activity')
    t.wait_for_selector('#poemLayer.verseReady')
    expect(loc('#plumFilm')).to_be_visible()
    if mobile:
        act('play')
    t.wait_for_function("Number(document.querySelector('#plumControls input').value)>0")
    act('play')
    value=rail.input_value()
    t.wait_for_timeout(350)
    assert value==rail.input_value()
    act('index')
    assert loc('.plumList [data-pm^=part]').count()==8
    act('study1')
    act('poem0')
    expect(loc('#plumNote')).to_contain_text('九月九日')
    act('source')
    expect(loc('#evidence img')).to_be_visible()
    press('.sourceBack')
    act('close')
    # Render every ink-wash variant, including the shared atlas and panorama.
    for at in (18, 164, 230):
        jump(at)
        t.wait_for_timeout(500)
        shot('wash'+str(at))
    jump(149)
    wind=loc('#plumScene input')
    wind.focus()
    wind.press('End')
    expect(loc('#plumScene output')).to_have_text('100%')
    shot('snow')
    jump(196)
    expect(wind).to_have_count(0)
    shot('pier')
    act('events')
    for i,at in enumerate([44,76,113,126,195]):
        act('event'+str(i))
        expect(rail).to_have_value(str(at),timeout=12000)
    shot('events')
    act('close')
    act('words')
    for i in (range(10) if not mobile else [4,7,8]):
        act('word'+str(i))
        assert loc('#plumNote svg path').count()>3
    act('glyph1')
    shot('strokes')
    act('source')
    expect(loc('#evidence')).to_contain_text('12 页')
    press('.sourceBack')
    act('close')
    jump(246)
    shot('soul')
    jump(280)
    shot('gifts')
    act('silk')
    act('gifts')
    act('scroll')
    shot('inspect')
    act('gifts')
    act('quiz')
    act('pick0')
    expect(loc('#plumNote')).to_contain_text('归不归')
    for i,k in enumerate([1,2,0]):
        act('pick'+str(k))
        expect(loc('#plumNote header')).to_contain_text(str(i+1)+' / 3')
        act('advance')
    act('index')
    act('classic')
    expect(loc('#verseScroll')).to_be_visible()
    press('#modes button:nth-child(5)')
    act('index')
    act('part3')
    expect(loc('[data-pm=play]')).to_have_text('暂停')
    press('#poemSound')
    press('#backPage')
    t.wait_for_selector('#windowView',state='detached')
    assert loc('#number').inner_text()==number
    durations={row[0] for row in t.evaluate('clips')}
    assert {39,49,204}<=durations,durations
    assert not errors and all(u.startswith(url) for u in fetches),errors
    print(tag,'passed',number,flush=True)
    t.close()


if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('folder',type=Path)
    p.add_argument('--capture',type=Path)
    p.add_argument('--device',choices=['desktop','phone','both'],default='both')
    p.add_argument('--long', action='store_true', help='Also play the entire 280 seconds on desktop')
    a=p.parse_args()
    check_package(a.folder,personal=True)
    if a.capture:
        a.capture.mkdir(parents=True,exist_ok=True)
    handler=partial(QuietHandler,directory=str(a.folder))
    with ThreadingHTTPServer(('127.0.0.1',0),handler) as srv,sync_playwright() as pw:
        Thread(target=srv.serve_forever,daemon=True).start()
        browser=pw.chromium.launch(executable_path=shutil.which('chromium'),args=['--enable-unsafe-swiftshader'])
        for mobile in (False,True):
            if a.device in ('both','phone' if mobile else 'desktop'):
                visit(browser,f'http://127.0.0.1:{srv.server_port}/',mobile,a.capture)
        if a.long:
            continuous(browser, f'http://127.0.0.1:{srv.server_port}/')
        browser.close()
