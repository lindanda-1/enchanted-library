"""Math3D integration checks on an existing build. Inputs use screen coordinates."""
from argparse import ArgumentParser
from pathlib import Path
from functools import partial
from http.server import ThreadingHTTPServer
from threading import Thread
import shutil
from playwright.sync_api import sync_playwright, expect
from test_web import QuietHandler
import sys
sys.path.insert(0,str(Path(__file__).resolve().parent/'math'))
from probe import PROBE


def visit(browser, origin, w, h, capture):
    mobile = w < 900
    ctx = browser.new_context(viewport={'width':w,'height':h}, is_mobile=mobile, has_touch=mobile,
                              reduced_motion='reduce')
    t = ctx.new_page()
    t.set_default_timeout(17000)
    errors, requests = [], []
    t.on('pageerror',lambda e:errors.append(str(e)))
    t.on('console',lambda m:errors.append(m.text[:200]) if m.type=='error' else None)
    t.on('request',lambda req:requests.append(req.url))
    loc = t.locator
    def act(cmd):
        active=loc(f'#pop [data-do="{cmd}"]:visible')
        e=active.first if active.count() else loc(f'[data-do="{cmd}"]:visible').first
        e.tap() if mobile else e.click()
    def lesson(i):
        act('catalog')
        act('lesson'+str(i))
    def shot(name):
        if capture:
            t.wait_for_timeout(250)
            t.screenshot(path=capture/f'{w}-{name}.jpg',quality=95)
        print(w,name,flush=True)
        assert not errors,errors
    def count(n):
        expect(loc('#metrics b').first).to_have_text(str(n))
    def sync():
        t.evaluate('()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(()=>ok())))')
        t.wait_for_timeout(160)
    def center(el):
        box=el.bounding_box()
        return (box['x']+box['width']/2,box['y']+box['height']/2)
    def place(x,y,z):
        act('more');act('place')
        for i,v in enumerate((x,y,z)):loc('.axes input').nth(i).fill(str(v))
        act('put')
    def drag(start,end):
        if mobile:
            for j in range(7):
                point=dict(x=start[0]+(end[0]-start[0])*j/6,y=start[1]+(end[1]-start[1])*j/6)
                dev.send('Input.dispatchTouchEvent',dict(type='touchMove' if j else 'touchStart',touchPoints=[point]))
            dev.send('Input.dispatchTouchEvent',dict(type='touchEnd',touchPoints=[]))
        else:
            t.mouse.move(*start);t.mouse.down();t.mouse.move(*end,steps=7);t.mouse.up()
    dev=ctx.new_cdp_session(t)
    t.add_init_script(PROBE)
    t.goto(origin+'#math')
    board=loc('#space')
    board.wait_for()
    count(6)
    assert [loc('.projection').nth(i).locator('rect').count() for i in range(3)]==[4,3,5]
    original=t.text_content('#number')
    assert loc('#space canvas').count()==0
    sync()
    assert t.evaluate("""()=>inspectBook.gl.domElement===document.querySelector('#scene')&&
      inspectBook.reading.getObjectByName('Math3D.BookAnchor').parent===inspectBook.reading&&
      !!inspectBook.sun.shadow.map""")
    shot('lab')
    supply=t.evaluate('projectCell(0,0,0,true)')
    dest=t.evaluate('projectCell(2.5,0,1.5)')
    drag(supply,dest);count(7)
    shot('desk-drag')
    act('undo');count(6);act('orbit')
    act('guess6')
    expect(loc('.camera .chosen')).to_have_text('左面')
    count(6)
    act('guess4')
    act('only')
    expect(board).not_to_be_visible()
    act('only')
    act('grid');act('grid')
    act('zoom0')
    expect(loc('.largeMap text')).to_have_count(4)
    loc('.largeMap g').first.click()
    expect(loc('.projection .lit').first).to_be_visible()
    act('view0')
    sync()
    x,y=center(board)
    drag((x,y),(x+96,y+20))
    assert loc('.camera .chosen').count()==0
    if mobile:
        for j in range(5):
            dev.send('Input.dispatchTouchEvent',dict(type='touchMove' if j else 'touchStart',
                touchPoints=[dict(x=x-45-j*6,y=y+j*3,id=1),dict(x=x+45+j*6,y=y+j*3,id=2)]))
        dev.send('Input.dispatchTouchEvent',dict(type='touchEnd',touchPoints=[]))
    else:
        t.mouse.wheel(0,-350);t.keyboard.press('ArrowLeft')
    act('reset')
    lesson(1)
    act('view3');sync()
    # Aim at the centre of (3,0,2) in the exact overhead camera.
    x,y=t.evaluate('projectCell(0,0,0)')
    cell=t.evaluate('projectCell(1,0,0)[0]')-x
    assert abs(t.evaluate('projectCell(0,1,0)[0]')-x)<.001
    assert abs(t.evaluate('projectCell(0,0,1)[1]')-y-cell)<.001
    drag(center(loc('[data-do=stock]')),(x+cell*.5,y-cell*.5))
    count(4)
    sync();act('verify')
    expect(loc('.sideTag')).to_be_visible()
    shot('compare')
    act('view1');act('restore');act('undo');count(3);act('redo');count(4)
    lesson(2)
    act('view3');sync()
    for x0,z0 in [(2,3),(3,3),(3,2)]:
        pt=(x+(x0-2.5)*cell,y+(z0-2.5)*cell)
        t.touchscreen.tap(*pt) if mobile else t.mouse.click(*pt)
        sync()
    count(3);act('verify')
    expect(loc('.projection .extra')).to_have_count(1)
    act('view3');act('move');sync()
    drag((x+cell*.5,y-cell*.5),(x-cell*.5,y-cell*.5))
    act('verify')
    expect(loc('.projection .extra')).to_have_count(0)
    expect(loc('.projection .need')).to_have_count(0)
    shot('restore')
    act('delete');sync()
    pt=(x-cell*.5,y-cell*.5)
    t.touchscreen.tap(*pt) if mobile else t.mouse.click(*pt)
    count(2);act('undo');count(3)
    lesson(3)
    act('verify')
    expect(loc('.notice')).to_contain_text('缺')
    place(3,0,2);act('verify')
    expect(loc('.notice')).to_contain_text('成功')
    shot('hidden')
    lesson(4)
    place(1,0,2);place(1,1,2)
    act('more');act('copy');act('clone0');count(4)
    act('split');act('axis0');act('cut1')
    loc('[data-range=layer]').fill('0')
    act('glass');act('close');shot('layers')
    act('restore');act('view3');act('split');act('hide')
    pt=(x-1.5*cell,y-cell*.5)
    t.touchscreen.tap(*pt) if mobile else t.mouse.click(*pt)
    count(4);act('restore')
    act('foldTools');expect(loc('.tools')).to_be_hidden();act('foldTools')
    act('stats');expect(loc('.content')).to_contain_text('4 立方单位')
    act('save');act('more');act('clear');count(0)
    act('more');act('load');count(4)
    act('coach');act('why');shot('teacher')
    act('close');act('coach');act('demo');sync();act('restore');count(4)
    act('coach');act('method');act('restore')
    act('exit');expect(loc('#workshop')).not_to_be_visible()
    assert t.text_content('#number')==original
    act_count=0
    for _ in range(3):
        t.click('#activity');board.wait_for();count(4)
        assert loc('#space').count()==1 and loc('#space canvas').count()==0
        act('exit');expect(loc('#space')).to_have_count(0)
        assert t.evaluate("!inspectBook.reading.getObjectByName('Math3D.BookAnchor')&&!inspectBook.gl.shadowMap.enabled")
        act_count+=1
    assert sum(u.endswith('/math3d.js') for u in requests)==1
    assert all(u.startswith(origin) for u in requests)
    print('reopened',act_count,'times',errors,flush=True)
    assert not errors,errors
    ctx.close()


if __name__=='__main__':
    parser=ArgumentParser()
    parser.add_argument('folder',type=Path)
    parser.add_argument('--capture',type=Path)
    parser.add_argument('--only',choices=['desktop','phone'])
    a=parser.parse_args()
    if a.capture:a.capture.mkdir(parents=True,exist_ok=True)
    handler=partial(QuietHandler,directory=str(a.folder))
    with ThreadingHTTPServer(('127.0.0.1',0),handler) as srv,sync_playwright() as pw:
        Thread(target=srv.serve_forever,daemon=True).start()
        browser=pw.chromium.launch(executable_path=shutil.which('chromium'),args=['--enable-unsafe-swiftshader'])
        for mode,w,h in [('desktop',1280,800),('phone',390,844)]:
            if not a.only or a.only==mode:visit(browser,f'http://127.0.0.1:{srv.server_port}/',w,h,a.capture)
        browser.close()
