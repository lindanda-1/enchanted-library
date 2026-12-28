"""Optional real motion checks for the verified reader, including normal sound cues."""
import argparse
from functools import partial
from http.server import ThreadingHTTPServer
from pathlib import Path
import shutil
from threading import Thread

from playwright.sync_api import expect, sync_playwright

from test_web import QuietHandler, check_package


def travel(browser, url, width, height, capture):
    mobile = width < height
    page = browser.new_page(viewport=dict(width=width, height=height),
                            has_touch=mobile, is_mobile=mobile, reduced_motion='no-preference')
    errors = []
    page.on('pageerror', lambda err: errors.append(str(err)))
    page.on('console', lambda msg: errors.append(msg.text[:380]) if msg.type == 'error' else None)
    page.set_default_timeout(33000)
    # Observe the real offsets used by the final pair of cues. Do not change playback.
    page.add_init_script("""window.voices=[];
      const play=AudioBufferSourceNode.prototype.start;
      AudioBufferSourceNode.prototype.start=function(...args){
        if(this.buffer?.duration>9)voices.push([this.buffer.duration,...args]);
        return play.apply(this,args);
      };""")
    page.goto(url+'#moon')
    loc = page.locator

    def press(selector):
        loc(selector).first.evaluate('button=>button.click()')

    def frame(name, wait=450):
        page.wait_for_timeout(wait)
        if capture:
            page.screenshot(path=capture/f'{width}-{name}.jpg', quality=92)
        assert not errors, errors

    def visit(name):
        press('#modes button:nth-child(6)')
        press('.moonIndex [data-shot='+name+']')

    page.click('#activity')
    frame('lift', 880)
    page.wait_for_selector('#poemLayer.verseReady')
    frame('paper', 3900)
    page.wait_for_selector('#moonJourney[data-shot=home]')
    frame('wash', 460)
    frame('home', 1730)
    visit('dream')
    frame('dream', 2500)
    press('#moonAction')
    frame('combined', 2800)
    press('#moonAction')
    loc('#year').evaluate("e=>{e.value=2.37;e.dispatchEvent(new Event('input'))}")
    frame('travel', 1300)
    visit('lake')
    frame('lake', 1300)
    page.mouse.move(width*.94, height/2)
    page.mouse.down()
    page.mouse.move(width*.54, height/2, steps=3)
    page.mouse.up()
    expect(loc('#moonJourney')).to_have_attribute('data-shot','dunes')
    visit('garden')
    frame('now', 1350)
    press('#moonAction')
    page.wait_for_timeout(1100)
    press('#moonAction')
    frame('past', 3100)
    press('#modes button:nth-child(4)')
    frame('focus')
    press('#modes button:nth-child(5)')
    expect(loc('#moonJourney')).to_have_attribute('data-shot','garden')
    expect(loc('#moonAction')).to_have_text('进入倒影')
    press('#moonAction')
    frame('return', 5500)
    expect(loc('.moonLine')).to_contain_text('什么时候',timeout=12000)
    assert page.evaluate("voices.slice(-2).map(a=>a[2])")==[9,0]
    page.click('#backPage')
    page.wait_for_selector('#windowView',state='detached')
    expect(loc('#number')).to_contain_text('14')
    page.click('#activity')
    page.wait_for_selector('#poemLayer.verseReady')
    press('#moonAction')
    page.wait_for_timeout(1800)
    page.keyboard.press('Escape')
    page.wait_for_selector('#windowView',state='detached')
    assert not errors, errors
    page.close()
    print(width, 'moon motion, two water views, reading, cues, exit and re-entry OK', flush=True)


if __name__ == '__main__':
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('folder', type=Path)
    cli.add_argument('--capture', type=Path, help='Private output directory outside the repository.')
    args = cli.parse_args()
    check_package(args.folder, personal=True)
    if args.capture:
        args.capture.mkdir(parents=True, exist_ok=True)
    handler = partial(QuietHandler, directory=str(args.folder))
    with ThreadingHTTPServer(('127.0.0.1', 0), handler) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever, daemon=True).start()
        browser = pw.chromium.launch(executable_path=shutil.which('chromium'),
                                     args=['--enable-unsafe-swiftshader'])
        for width, height in [(960,600),(390,844)]:
            travel(browser, f'http://127.0.0.1:{server.server_port}/', width, height, args.capture)
        browser.close()
