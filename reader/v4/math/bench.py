"""Local software-renderer probe. Not a device frame-rate certification."""
import sys, shutil
from playwright.sync_api import sync_playwright
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread

with ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=sys.argv[1])) as srv, sync_playwright() as pw:
    Thread(target=srv.serve_forever,daemon=True).start()
    browser=pw.chromium.launch(executable_path=shutil.which('chromium'),args=['--enable-unsafe-swiftshader'])
    t=browser.new_page(viewport={'width':1100,'height':730},reduced_motion='reduce')
    errors=[]
    t.on('pageerror',lambda e:errors.append(str(e)))
    t.on('console',lambda m:errors.append(m.text[:110]) if m.type=='error' else None)
    dev=t.context.new_cdp_session(t)
    url=f'http://127.0.0.1:{srv.server_port}/#math'
    board=t.locator('#space')
    t.goto(url)
    board.wait_for()
    for n in [6,216]:
        if n==216:
            t.evaluate("""() => {
                const task=JSON.parse(localStorage.getItem('shiguang.math3d.1.task4')||'{}');
                task.list=Array.from({length:216},(_,i)=>[i%6,Math.floor(i/36),Math.floor(i/6)%6]);
                localStorage.setItem('shiguang.math3d.1.current','4');
                localStorage.setItem('shiguang.math3d.1.task4',JSON.stringify({...task,id:4,variation:0,dir:0}));
            }""")
            t.reload();board.wait_for()
        assert t.locator('#metrics b').first.inner_text()==str(n)
        frames=board.evaluate("""async c=>{
            const canvas=document.getElementById('scene');
            const gl=canvas.getContext('webgl2')||canvas.getContext('webgl');
            const ext=gl.getExtension('WEBGL_debug_renderer_info');
            const times=[];
            for(let i=0;i<40;i++){
                c.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true}));
                times.push(await new Promise(r=>requestAnimationFrame(r)));
            }
            return [ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):'unknown',Math.round(39000/(times[39]-times[0]))];
        }""")
        print('blocks',n,'render-loop Hz',frames,flush=True)
    # Hit one top face on the dense surface, then verify that undo restores it.
    t.click('.camera [data-do=view3]');t.click('[data-do=delete]')
    board.click()
    assert t.locator('#metrics b').first.inner_text()=='215'
    t.click('[data-do=undo]')
    assert t.locator('#metrics b').first.inner_text()=='216'
    heap=[]
    for i in range(18):
        t.click('[data-do=exit]');t.wait_for_selector('#space',state='detached')
        t.wait_for_timeout(180)
        dev.send('HeapProfiler.collectGarbage')
        heap.append(round(dev.send('Runtime.getHeapUsage')['usedSize']/1048576,2))
        if i in [0,8,17]:
            print('closed',i+1,dev.send('Memory.getDOMCounters'),flush=True)
        t.click('#activity');board.wait_for()
        assert board.count()==1
    print("post-close JS heap MiB",heap,flush=True)
    assert not errors,errors
    browser.close()
