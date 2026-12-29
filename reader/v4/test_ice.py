"""Play the real winter film on the verified edition. --long runs the desktop cut in real time."""
import argparse
from pathlib import Path
from functools import partial
from threading import Thread
from http.server import ThreadingHTTPServer
import shutil

from playwright.sync_api import sync_playwright, expect
from test_web import QuietHandler, check_package


def check(browser, origin, phone, long, capture):
    name = 'phone' if phone else 'desktop'
    w, h = (390, 844) if phone else (904, 574)
    t = browser.new_page(viewport=dict(width=w, height=h), is_mobile=phone,
                         has_touch=phone, reduced_motion='reduce' if phone else 'no-preference')
    t.set_default_timeout(55000)
    errors, requests = [], []
    t.on('console', lambda m: errors.append(m.text[:150]) if m.type == 'error' else None)
    t.on('pageerror', lambda e: errors.append(str(e)))
    t.on('request', lambda r: requests.append(r.url))
    t.add_init_script("""window.clips=[];window.notes=0;
        const start=AudioBufferSourceNode.prototype.start, strike=OscillatorNode.prototype.start;
        AudioBufferSourceNode.prototype.start=function(...a){
            if(this.buffer)clips.push(Math.round(this.buffer.duration*100)/100);
            return start.apply(this,a)
        };
        OscillatorNode.prototype.start=function(...a){window.notes++;return strike.apply(this,a)};""")
    loc = t.locator
    dev = t.context.new_cdp_session(t) if phone else None

    def click(selector):
        b = loc(selector)
        b.tap() if phone else b.click()

    def shot(title):
        if capture:
            t.wait_for_timeout(200)
            t.screenshot(path=capture/f'{name}-{title}.jpg', quality=92)

    def drag(x, y, x1, y1):
        if phone:
            for j in range(7):
                dev.send('Input.dispatchTouchEvent', dict(
                    type='touchStart' if j == 0 else 'touchMove',
                    touchPoints=[dict(x=x+(x1-x)*j/6, y=y+(y1-y)*j/6)]))
            dev.send('Input.dispatchTouchEvent', dict(type='touchEnd', touchPoints=[]))
        else:
            t.mouse.move(x, y)
            t.mouse.down()
            t.mouse.move(x1, y1, steps=3)
            t.mouse.up()

    def menu(i):
        click('#iceLearn')
        click(f'#iceMenu [data-study="{i}"]')

    def seek(pos):
        loc('#iceSeek').evaluate("""(e,s)=>{e.value=s;e.dispatchEvent(new Event('input'))}""",pos)

    def act(action):
        click('[data-act="'+action+'"]')

    def center(selector):
        box = loc(selector).bounding_box()
        return [box['x']+box['width']/2, box['y']+box['height']/2]

    t.goto(origin+'#ice')
    expect(loc('#activity')).to_be_visible()
    number = loc('#number').inner_text()
    click('#activity')
    t.wait_for_selector('#poemLayer.verseReady')
    expect(loc('#winter')).to_be_visible()
    expect(loc('#iceTime')).to_contain_text('0:52.5')
    if long:
        t.evaluate('window.mark=[performance.now(),Number(iceSeek.value)]')
        t.wait_for_function('Number(iceSeek.value)>14', timeout=45000)
        rate=t.evaluate('(Number(iceSeek.value)-mark[1])*1000/(performance.now()-mark[0])')
        print('timeline rate',rate,flush=True)
        assert 1.65<rate<2.35
        shot('climb')
        t.wait_for_function('Number(iceSeek.value)>30', timeout=40000)
        shot('courtyard')
    for j, (gate, when) in enumerate(zip(['lift','thread','inspect','hit'],[43,54,58.5,65])):
        if not long:
            menu(4)
            act('a'+str(j))
        expect(loc('#winter')).to_have_attribute('data-gate',gate,timeout=49000)
        shot(gate)
        t.wait_for_timeout(390)
        assert float(loc('#iceSeek').input_value()) == when
        print(name, gate, when, 'held',flush=True)
        if j == 0:
            drag(w*.5, h*.51, w*.5, h*.48)
            assert loc('#winter').get_attribute('data-gate') == 'lift'
            drag(w*.5, h*.51, w*.5, h*.27)
        elif j == 1:
            drag(*center('#iceArrow'), *center('#iceTarget'))
        elif j == 2:
            drag(w*.73, h*.45, w*.32, h*.54)
            act('plus')
            shot('bronze')
            act('minus')
            if long:
                t.wait_for_timeout(6300)
            act('inspect')
        else:
            loc('#iceForce').evaluate("el=>{el.value=92;el.dispatchEvent(new Event('input'))}")
            expect(loc('#iceCall output')).to_have_text('92%')
            before = t.evaluate('window.notes')
            for i in range(3):
                xy = center('#iceTarget')
                t.touchscreen.tap(*xy) if phone else t.mouse.click(*xy)
                if i < 2:
                    expect(loc('#iceCall')).to_contain_text(str(i+1)+' / 3')
                    t.wait_for_timeout(570)
            assert t.evaluate('window.notes') >= before+18
        # A slow paint at 2x may already show the next stop by the time
        # Playwright samples the DOM. It must never stay at the old stop.
        expect(loc('#winter')).not_to_have_attribute('data-gate',gate)
        assert loc('#winter').get_attribute('data-gate') in ('', ['thread','inspect','hit',''][j])
    if long:
        t.wait_for_function('Number(iceSeek.value)>73',timeout=26000)
        shot('wave')
        t.wait_for_function('Number(iceSeek.value)>84',timeout=24000)
        shot('shards')
        t.wait_for_function('Number(iceSeek.value)===105',timeout=40000)
    else:
        seek(85.2)
        shot('shards')
        seek(105)
    expect(loc('[data-act=replay]')).to_be_visible()
    shot('crystal')
    point = center('#iceTarget')
    t.touchscreen.tap(*point) if phone else t.mouse.click(*point)
    t.wait_for_function('Number(iceSeek.value)<10')
    click('#icePlay')
    menu(2)
    expect(loc('#iceSheet')).to_contain_text('zhì zǐ')
    act('speak')
    act('next')
    expect(loc('#iceSheet')).to_contain_text('银钲')
    shot('notes')
    act('close')
    menu(3)
    for _ in range(3):
        act('next')
    click('#iceSheet summary')
    expect(loc('#iceSheet')).to_contain_text('清响')
    act('close')
    menu(5)
    for verse in ['稚子金盆','彩丝穿取','敲成玉磬','忽作玻璃']:
        assert verse not in loc('#poemLayer').inner_text()
        act('hint')
        expect(loc('#iceSheet')).to_contain_text(verse)
        act('next')
    act('close')
    menu(1)
    expect(loc('#iceSheet')).to_contain_text('杨万里')
    t.wait_for_timeout(420)
    act('close')
    click('#poemSound')
    expect(loc('#poemSound')).to_have_attribute('aria-pressed','false')
    # Starting a recitation while muted must re-enable and track its verse.
    menu(1)
    expect(loc('#poemSound')).to_have_attribute('aria-pressed','true')
    expect(loc('#iceSheet p span.lit')).to_have_count(1,timeout=12000)
    act('close')
    click('#poemSound')
    held = loc('#iceSeek').input_value()
    menu(7)
    expect(loc('#iceStatus')).to_contain_text('静音')
    for track,title in [('voice','人声'),('fx','音效'),('music','配乐'),('hello','笑声')]:
        click('[data-preview="'+track+'"]')
        expect(loc('#iceStatus')).to_contain_text('试听'+title)
    expect(loc('#poemSound')).to_have_attribute('aria-pressed','true')
    loc('#mix-music').evaluate("el=>{el.value=31; for(const type of ['input','change'])el.dispatchEvent(new Event(type,{bubbles:true}))}")
    expect(loc('#iceStatus')).to_contain_text('保存在本机')
    shot('mix')
    act('doneMix')
    assert loc('#iceSeek').input_value()==held
    clips = t.evaluate('window.clips')
    assert any(21.9 <= v <= 22.1 for v in clips) and any(79 <= v <= 81 for v in clips), clips
    if long:
        assert all(any(abs(v-q)<.13 for v in clips) for q in [7.50,7.93,7.98,10.34]), clips
    click('#backPage')
    t.wait_for_selector('#windowView',state='detached')
    assert loc('#number').inner_text() == number
    click('#activity')
    t.wait_for_selector('#poemLayer.verseReady')
    expect(loc('#winter')).to_have_count(1)
    menu(7)
    expect(loc('#mix-music')).to_have_value('31')
    act('resetMix')
    expect(loc('#mix-music')).to_have_value('78')
    act('close')
    click('#backPage')
    t.wait_for_selector('#windowView',state='detached')
    assert loc('#number').inner_text() == number
    assert not errors, errors
    assert all(url.startswith(origin) for url in requests)
    print(name, 'ice OK', sorted(set(clips)), 'restored', number,flush=True)
    t.close()


if __name__ == '__main__':
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('folder',type=Path)
    cli.add_argument('--capture',type=Path)
    cli.add_argument('--long',action='store_true')
    cli.add_argument('--device',choices=['desktop','phone','both'],default='both')
    args = cli.parse_args()
    check_package(args.folder,personal=True)
    if args.capture:
        args.capture.mkdir(parents=True,exist_ok=True)
    handler = partial(QuietHandler,directory=str(args.folder))
    with ThreadingHTTPServer(('127.0.0.1',0),handler) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever,daemon=True).start()
        browser = pw.chromium.launch(executable_path=shutil.which('chromium'),args=['--enable-unsafe-swiftshader'])
        for mobile in [False,True]:
            if args.device != ('desktop' if mobile else 'phone'):
                check(browser,f'http://127.0.0.1:{server.server_port}/',mobile,args.long and not mobile,args.capture)
        browser.close()
