"""Exercise own local PDFs via file chooser. Bind only to loopback."""
import argparse
from functools import partial
from http.server import ThreadingHTTPServer
from pathlib import Path
import shutil
import threading
from urllib.parse import urlsplit

from playwright.sync_api import expect, sync_playwright
from test_web import QuietHandler, check_package


def run(browser,origin,opts,mobile):
    ctx=browser.new_context(viewport={'width':390,'height':844} if mobile else {'width':1280,'height':800},
        has_touch=mobile,is_mobile=mobile,reduced_motion='reduce')
    page=ctx.new_page()
    page.set_default_timeout(20000)
    errors=[]
    urls=[]
    page.on('pageerror',lambda exc:errors.append(str(exc)))
    page.on('console',lambda m: print('Console',m.text[:170]) if m.type=='error' else None)
    def check(route):
        req=route.request
        if req.url.startswith('blob:'):
            route.continue_()
            return
        urls.append(req.url)
        if req.method!='GET' or not req.url.startswith(origin):
            errors.append(req.method+' outside local reader')
            return route.abort()
        route.continue_()
    ctx.route('**/*',check)
    def wait_desk():
        page.wait_for_selector('body[data-mode="desk"]')
    def read(key):
        page.click('#'+key)
        page.click('#openBook')
        page.wait_for_selector('body[data-mode="read"]')
        expect(page.locator('#title')).to_contain_text('PDF')
        expect(page.locator('#activity')).not_to_be_visible()
    def install(key,pdf,n):
        page.click('#importPdf')
        page.set_input_files('#file-'+key,pdf)
        expect(page.locator('#pdfPreview')).to_contain_text(f'共 {n} 张',timeout=25000)
        expect(page.locator('#installPdf')).to_be_disabled()
        page.check('#editionOk')
        if key=='sx':
            page.uncheck('#keepPdf')
        page.click('#installPdf')
        expect(page.locator('#'+key)).to_contain_text('PDF',timeout=14000)
        read(key)
        expect(page.locator('#number')).to_contain_text('/ '+str(n))
        page.click('#contents')
        page.locator('.row').last.click()
        expect(page.locator('#number')).to_have_text(f'{n} / {n}',timeout=25000)
        page.click('#prev')
        expect(page.locator("#number")).not_to_have_text(f"{n} / {n}",timeout=24000)
        page.click('#number')
        page.fill('input','6')
        page.keyboard.press('Enter')
        expect(page.locator('#number')).to_have_text(('6' if mobile else '6–7')+f' / {n}',timeout=18000)
        page.click('#enlarge')
        page.click('#more')
        expect(page.locator('#scale')).to_have_text('150%')
        page.wait_for_function("document.querySelector('#full').naturalWidth > 1000")
        page.click('#done')
        page.click('#return')
        wait_desk()
        print('Imported',key,n,'pages, contents, end, reverse, jump and zoom OK')
    page.goto(origin)
    wait_desk()
    assert not any('pdfjs/' in u for u in urls)
    page.click('#importPdf')
    page.set_input_files('#file-yw',opts.wrong)
    expect(page.locator('#pdfPreview')).to_contain_text('不符',timeout=25000)
    page.click('#dismiss')
    install('yw',opts.chinese,opts.yw_count)
    install('sx',opts.math,opts.sx_count)
    page.reload()
    wait_desk()
    expect(page.locator('#sx')).not_to_contain_text('PDF')
    read('yw')
    expect(page.locator('#number')).to_contain_text('6')
    page.click('#return')
    wait_desk()
    page.click('#importPdf')
    page.click('.remove')
    page.click('#removePdf')
    expect(page.locator('#yw')).to_contain_text('取出课本' if opts.personal else '村晚')
    page.reload()
    wait_desk()
    expect(page.locator('#yw')).to_contain_text('取出课本' if opts.personal else '村晚')
    assert not errors,errors
    requested={urlsplit(u).path for u in urls}
    allowed={'/','/desk.png','/kx/1.jpg','/pdfjs/pdf.min.mjs','/pdfjs/pdf.worker.min.mjs'}
    if opts.personal:
        allowed.update(['/yw/1.jpg','/sx/1.jpg'])
    assert requested <= allowed,requested
    print(page.viewport_size,'wrong edition rejected, cache, no-cache, resume, removal and request allowlist OK')
    ctx.close()


if __name__=='__main__':
    cli=argparse.ArgumentParser(description=__doc__)
    for field in ('folder','chinese','math','wrong'):
        cli.add_argument(field,type=Path)
    cli.add_argument('--yw-count',type=int,default=10)
    cli.add_argument('--sx-count',type=int,default=10)
    cli.add_argument('--personal',action='store_true')
    opts=cli.parse_args()
    check_package(opts.folder,opts.personal)
    with ThreadingHTTPServer(('127.0.0.1',0),partial(QuietHandler,directory=str(opts.folder))) as srv,sync_playwright() as p:
        threading.Thread(target=srv.serve_forever,daemon=True).start()
        browser=p.chromium.launch(executable_path=shutil.which('chromium'),args=['--enable-unsafe-swiftshader'])
        for mobile in [False,True]:
            run(browser,f'http://127.0.0.1:{srv.server_port}/',opts,mobile)
        browser.close()
