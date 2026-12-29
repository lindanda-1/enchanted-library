"""First four Chinese lessons on the verified personal edition."""
import argparse
from functools import partial
from http.server import ThreadingHTTPServer
from pathlib import Path
import shutil
from threading import Thread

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
    # Observe real playback calls without replacing the browser audio clock.
    t.add_init_script("""window.takes=[];
      const start=AudioBufferSourceNode.prototype.start;
      AudioBufferSourceNode.prototype.start=function(...args) {
        if(this.buffer?.duration>20)window.takes.push([this.context.state,...args]);
        return start.apply(this,args);
      };""")
    t.set_default_timeout(35000)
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

    t.goto(url+'#unit')
    t.wait_for_selector('#unitList')
    shot('menu')
    expect(loc('#unitList button')).to_have_count(6)
    assert not any('/unit-' in src for src in fetches)
    for j,key in enumerate(['fields','ice','cunwan','garden','moon','plum']):
        if j:
            press('#unitMenu')
        press('#unitList button[data-story="'+key+'"]')
        expect(loc('#activity')).to_be_visible()
        t.wait_for_function('!document.querySelector("dialog[open]")')
        if j in (0,3): shot('paper'+str(j))
        press('#activity')
        t.wait_for_selector('#poemLayer.verseReady')
        assert not errors, errors
        expect(loc('#poemLayer')).to_have_attribute('data-story',key)
        if key=='moon':
            def at(phase):
                expect(loc('#moonJourney')).to_have_attribute('data-shot',phase)
            at('page')
            press('#moonAction')
            at('home')
            press('#moonAction')
            at('stars')
            press('#oneStar')
            expect(loc('.moonText h2')).to_contain_text('1 颗')
            press('#moonAction')
            at('willow')
            press('#shakeTree')
            expect(loc('.moonLine')).to_contain_text('乐此不疲')
            press('#moonAction')
            at('pond')
            press('#moonAction')
            press('#moonAction')
            expect(loc('.moonText h2')).to_have_text('相映成趣')
            press('#moonAction')
            at('dream')
            if mobile:
                press('#moonAction')
            else:
                a,b=[e.bounding_box() for e in loc('.twins button').all()]
                t.mouse.move(a['x']+a['width']/2,a['y']+a['height']/2)
                t.mouse.down()
                t.mouse.move(b['x']+b['width']/2,b['y']+b['height']/2,steps=5)
                t.mouse.up()
            expect(loc('.twins.together button').first).to_be_visible()
            shot('moon-dream')
            press('#moonAction')
            at('scroll')
            loc('#year').fill('2')
            expect(loc('.moonText h2')).to_have_text('济南')
            press('[data-year="5"]')
            press('#moonAction')
            for place in ['lake','dunes','sea','peaks']:
                at(place)
                press('#moonAction')
                press('#moonAction')
            at('choice')
            press('[data-pick=dunes]')
            expect(loc('[data-pick=dunes]')).to_have_attribute('aria-pressed','true')
            press('#moonAction')
            at('garden')
            press('#moonAction')
            press('#moonAction')
            expect(loc('.moonLine')).to_contain_text('借景抒情')
            shot('moon-garden')
            press('#lookUp')
            press('#moonAction')
            press('#moonAction')
            at('return')
            press('#lastPage')
            expect(loc('#evidence img')).to_be_visible()
            press('.sourceBack')
            press('#moonAction')
            at('port')
            press('#moonAction')
            at('letter')
            loc('#myTown').fill('我家门前')
            loc('#myMoon').fill('在月亮下散步')
            press('#moonAction')
            expect(loc('.moonLetter [role=status]')).to_contain_text('已保存')
            press('#modes button',5)
            press('.moonIndex [data-shot=home]')
            press('#moonMap')
            press('.moonIndex [data-shot=letter]')
            expect(loc('#myMoon')).to_have_value('在月亮下散步')
            press('#modes button',3)
            press('#goStudy')
            press('#readAll')
        if key=='plum':
            press('#plumTitle')
            press('[data-pm=classic]')
            press('#readAll')
        if key=='fields':
            press('#farmTitle')
            press('[data-farm=study]')
            press('#readAll')
        if key=='ice':
            expect(loc('#winter')).to_be_visible()
            press('#iceLearn')
            press('[data-study="6"]')
            press('#goStudy')
            press('#readAll')
        expect(loc('#cinema')).to_be_visible()
        assert t.evaluate("takes.at(-1)[0]==='running'")
        if key!='cunwan':
            assert t.evaluate("takes.at(-1)[3]===22")
            press('#chapters button',2)
            press('#holdFilm')
            t.wait_for_timeout(250)
            shot(key+'-film')
            expect(loc('#holdFilm')).to_have_text('继续')
        press('#skipFilm')
        t.wait_for_timeout(240)
        shot(key)
        if key=='garden':
            expect(loc('#summerWalk')).to_be_visible()
            press('#gardenScreen')
            expect(loc('#gardenScreen')).to_have_attribute('aria-pressed','true')
            press('#gardenScreen')
            expect(loc('#gardenScreen')).to_have_attribute('aria-pressed','false')
            press('#tryGarden button')
            for plant,label in [('sun','向日葵'),('red','百日菊'),('melon','黄瓜'),('gold','谷子'),('brush','狗尾草')]:
                press('[data-herb='+plant+']')
                expect(loc('.garden-caption b')).to_have_text(label)
                expect(loc('#poemLayer')).to_have_attribute('data-plant',plant)
                shot(plant)
            press('#bigger')
            press('#smaller')
            press('#homeGarden')
            expect(loc('#specimens')).to_be_hidden()
            press('[data-place=butterfly]')
            expect(loc('[data-place=butterfly]')).to_have_class('found')
            press('[data-place=grain]')
            press('#tryGarden button',1)
            expect(loc('.garden-caption')).to_contain_text('狗尾草')
            press('#tryGarden button')
            expect(loc('.garden-caption')).to_contain_text('慢慢教')
            shot('identify')
            press('[data-place=dragon]')
            for _ in range(3):
                press('#tryGarden button')
            expect(loc('.garden-caption')).to_contain_text('让它飞')
            press('[data-place=pail]')
            # Draw upward from the wooden tub. Reduced-motion also has a held splash.
            x,y = (.44*w, .54*h) if mobile else (.46*w,.65*h)
            t.mouse.move(x,y)
            t.mouse.down()
            t.mouse.move(x+13,y-.25*h,steps=4)
            t.mouse.up()
            expect(loc('.garden-caption')).to_contain_text('下雨啰')
            expect(loc('#gardenPlaces .found')).to_have_count(4)
            shot('rain')
            press('[data-place=memory]')
            press('#gardenText')
            expect(loc('#evidence')).to_have_attribute('aria-label','课本第 7 页')
            press('.sourceBack')
            press('#gardenWrite')
            loc('#gardenAfter textarea').fill('我想起了您教我辨认谷穗的时候。')
            press('#gardenSave')
            expect(loc('#gardenAfter [role=status]')).to_contain_text('这台设备')
            press('#gardenAgain')
            expect(loc('#gardenPlaces')).to_be_visible()
        press('#modes button',3)
        expect(loc('.focusNav button')).to_have_count(5)
        # Check all four close readings, including later text references.
        summaries = loc('.focusNav').evaluate("""nav => {
          const summaries=[];
          for (let i of [3,2,1,0]) {
            document.querySelectorAll('.focusNav button')[i].click();
            const q=s=>document.querySelector(s);
            const hidden=q('.reply').textContent;
            q('#getHint').click();
            const hint=q('.reply').textContent;
            q('#explain').click();
            summaries.push([q('.rhythm').textContent,
              document.querySelectorAll('.wordEntry small').length,
              q('#readClue').textContent, !hidden && !!hint && hint!==q('.reply').textContent]);
          }
          document.querySelector('.focusNav button').click();
          return summaries;
        }""")
        assert len({title for title, *_ in summaries})==4
        assert all(n>=2 and '页' in ref and ok for _,n,ref,ok in summaries)
        if j<3:
            assert all(len(title)==7 for title,*_ in summaries)
        press('#listenFocus')
        press('#seeFocus')
        press('#readClue')
        t.wait_for_function('document.querySelector("#evidence img")?.naturalWidth===1274')
        press('.sourceBack')
        press('#getHint')
        expect(loc('.reply')).not_to_be_empty()
        hint = loc('.reply').inner_text()
        press('#explain')
        expect(loc('.reply')).not_to_have_text(hint)
        press('#nextFocus')
        expect(loc('.focusNav button').nth(1)).to_have_attribute('aria-pressed','true')
        press('.focusNav button',4)
        draft = '昼出耘田夜绩麻，村庄儿女各当家。童孙未解供耕织，也傍桑阴学种瓜。' if key=='fields' else '我读到的画面'
        if key=='fields':
            loc('#writeBack').fill(draft.replace('耘','云'))
            press('#checkWriting')
            expect(loc('.reply')).to_contain_text('第1句第3字')
        loc('#writeBack').fill(draft)
        if key=='fields':
            press('#checkWriting')
            expect(loc('.reply')).to_contain_text('顺序都对')
        press('#saveDraft')
        press('.focusNav button',0)
        press('.focusNav button',4)
        expect(loc('#writeBack')).to_have_value(draft)
        shot(key+'-writing')
        press('#modes button',0)
        if key!='cunwan':
            for i in range(4):
                press('#verses button',i)
                expect(loc('#hands input')).to_have_count(1)
                loc('#hands input').fill('100')
                for k in range(2):
                    press('#options button',k)
                    if 'solved' in loc('#verses button').nth(i).get_attribute('class'):
                        break
            expect(loc('#verseProgress')).to_have_text('研读完成')
            press('#modes button',1)
            if j>2:
                loc('#observation').fill('我记住了这个细节')
                press('#saveNote')
            else:
                press('#saveWork')
                press('#loadWork')
            press('#modes button',2)
            if j>2:
                for i in [1,2,0]:press('.unitCards button',i)
                press('.unitCards button',[1,2,0][j-3])
                expect(loc('.taskResult')).to_contain_text('读懂了')
                press('#modes button',1)
                expect(loc('#observation')).to_have_value('我记住了这个细节')
            else:
                press('.gateTrack button',1)
                for i in [[0,1,0,1],[1,1,0,0]][j]:press('.verseTask button',i)
                expect(loc('#nextGate')).to_be_enabled()
        press('#backPage')
        expect(loc('#windowView')).to_have_count(0)
        expect(loc('#number')).to_contain_text(str([8,8,9,10,14,16][j]))
        assert not errors, errors
        print(tag,key,'OK', flush=True)
    assert sum(src.endswith('/unit-world.js') for src in fetches)==1
    assert sum('/unit-' in src for src in fetches)==6
    assert all(src.startswith(url) for src in fetches)
    t.close()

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
