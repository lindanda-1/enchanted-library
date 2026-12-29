"""Exercise the summer lesson with real mouse/touch input, sound and replay."""
import argparse
from functools import partial
from http.server import ThreadingHTTPServer
from pathlib import Path
import shutil
from threading import Thread

from playwright.sync_api import expect, sync_playwright
from test_web import QuietHandler, check_package


def visit(browser, url, mobile, capture, continuous=False):
    tag = 'phone' if mobile else 'desktop'
    w, h = (390, 844) if mobile else (928, 580)
    t = browser.new_page(viewport=dict(width=w, height=h), has_touch=mobile, is_mobile=mobile,
                         reduced_motion='no-preference' if continuous else 'reduce')
    t.set_default_timeout(45000)
    errors, fetches = [], []
    t.on('pageerror', lambda e: errors.append(str(e)))
    t.on('console', lambda m: errors.append(m.text[:160]) if m.type == 'error' else None)
    t.on('request', lambda r: fetches.append(r.url))
    t.add_init_script("""window.audioClips=[];
      const start=AudioBufferSourceNode.prototype.start;
      AudioBufferSourceNode.prototype.start=function(...args){
        if(this.buffer)audioClips.push(Math.round(this.buffer.duration));
        return start.apply(this,args)
      }""")
    loc = t.locator
    rail = loc('#farmRail input')

    def press(selector):
        el = loc(selector)
        el.tap() if mobile else el.click()

    def act(key):
        press('[data-farm="'+key+'"]:visible')

    def spot(key):
        press('[data-spot="'+key+'"]')

    def jump(at):
        rail.evaluate("(el,v)=>{el.value=v;el.dispatchEvent(new Event('input'))}", at)

    def shot(name):
        if capture:
            t.screenshot(path=capture/f'{tag}-{name}.jpg', quality=91)
        print(tag, name, flush=True)
        assert not errors, errors

    t.goto(url+'#fields')
    t.wait_for_selector('#activity')
    number = loc('#number').inner_text()
    assert not any('unit-fields.js' in r for r in fetches)
    press('#activity')
    t.wait_for_selector('#poemLayer.verseReady')
    expect(loc('#farm')).to_be_visible()
    if continuous:
        t.wait_for_function("Number(document.querySelector('#farmRail input').value)>=10",timeout=30000)
        shot('pencil')
    else:
        jump(16)
        shot('pencil')
        jump(30)
    t.wait_for_selector('[data-spot=p1]',timeout=50000)
    spot('p0')
    expect(loc('#farmPrompt')).to_contain_text('禾苗')
    spot('p1')
    expect(loc('[data-spot=p1]')).to_have_count(0)
    shot('rice')
    spot('p3')
    expect(loc('#farmPlay')).to_be_visible()
    if not continuous:
        jump(48)
    t.wait_for_selector('[data-spot=thread]',timeout=45000)
    box=loc('[data-spot=thread]').bounding_box()
    x,y=box['x']+4,box['y']+box['height']/2
    shot('thread')
    if mobile:
        dev=t.context.new_cdp_session(t)
        for j in range(9):
            dev.send('Input.dispatchTouchEvent',dict(type='touchStart' if not j else 'touchMove',
                touchPoints=[dict(x=x+(box['width']-8)*j/8,y=y)]))
        dev.send('Input.dispatchTouchEvent',dict(type='touchEnd',touchPoints=[]))
    else:
        t.mouse.move(x,y)
        t.mouse.down()
        t.mouse.move(x+box['width']-7,y,steps=8)
        t.mouse.up()
    expect(loc('#farmPlay')).to_be_visible(timeout=10000)
    if not continuous:
        jump(74)
    t.wait_for_selector('[data-farm=plant]',timeout=50000)
    for step in ['挖个浅坑','放入瓜子','轻轻盖土','浇一点水']:
        expect(loc('[data-farm=plant]')).to_have_text(step)
        act('plant')
    shot('planted')
    if not continuous:
        jump(95)
    t.wait_for_selector('#farmPoem',timeout=48000)
    shot('poem')
    if loc('[data-farm=free]').is_visible():
        act('free')
    shot('explore')
    for k in ['tree','rice','flax','garden','girl']:
        spot(k)
        expect(loc('#farmNote')).to_be_visible()
        if k=='rice':
            act('line0')
            expect(loc('#farmNote')).to_contain_text('绩麻')
            act('listen')
            shot('note')
        act('close')
    act('read')
    expect(loc('#farmPoem')).to_be_visible()
    press('#farmTitle')
    act('about')
    expect(loc('#farmNote')).to_contain_text('六十首')
    act('close')
    press('#farmTitle')
    act('recall')
    expect(loc('#verseScroll')).to_be_visible()
    press('#modes button:nth-child(5)')
    press('#farmTitle')
    act('chapter0')
    expect(loc('#farmPlay')).to_have_text('暂停')
    press('#farmPlay')
    held=rail.input_value()
    t.wait_for_timeout(330)
    assert held==rail.input_value()
    press('#backPage')
    t.wait_for_selector('#windowView',state='detached')
    assert loc('#number').inner_text()==number
    clips=set(t.evaluate('audioClips'))
    assert 49 in clips and 22 in clips and 20 in clips,clips
    assert not errors and all(u.startswith(url) for u in fetches),errors
    print(tag,'passed',sorted(clips),number,flush=True)
    t.close()


if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('folder',type=Path)
    p.add_argument('--capture',type=Path)
    p.add_argument('--long',action='store_true')
    p.add_argument('--device',choices=['desktop','phone','both'],default='both')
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
                visit(browser,f'http://127.0.0.1:{srv.server_port}/',mobile,a.capture,a.long and not mobile)
        browser.close()
