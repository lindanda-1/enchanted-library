"""Control for selector retention in automation. No DOM handles cross into Python."""
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from functools import partial
from threading import Thread
import sys
import shutil
from playwright.sync_api import sync_playwright


class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


with ThreadingHTTPServer(('127.0.0.1',0), partial(Quiet,directory=sys.argv[1])) as server, sync_playwright() as pw:
    Thread(target=server.serve_forever,daemon=True).start()
    b=pw.chromium.launch(executable_path=shutil.which('chromium'),args=['--enable-unsafe-swiftshader'])
    t=b.new_page(viewport={'width':1100,'height':730},reduced_motion='reduce')
    dev=t.context.new_cdp_session(t)
    t.add_init_script("""localStorage.setItem('shiguang.math3d.1.current','4');
      localStorage.setItem('shiguang.math3d.1.task4',JSON.stringify({id:4,variation:0,dir:0,
        list:Array.from({length:216},(_,i)=>[i%6,Math.floor(i/36),Math.floor(i/6)%6])}));""")
    t.goto(f'http://127.0.0.1:{server.server_port}/#math')
    for i in range(18):
        assert t.evaluate("""async i=>{
          const wait=()=>new Promise(ok=>requestAnimationFrame(ok));
          const dialog=document.querySelector('#workshop');
          if(i)document.querySelector('#activity').click();
          while(!dialog.open)await wait();
          const root=dialog.firstChild.shadowRoot;
          await wait();await wait();
          if(root.querySelector('#metrics b').textContent!=='216')return false;
          (window.observed ||= []).push(new WeakRef(root.querySelector('#space')));
          root.querySelector('[data-do=exit]').click();
          while(dialog.firstChild)await wait();
          await wait();return true;
        }""",i)
        dev.send('HeapProfiler.collectGarbage')
        if i in [0,8,17]:
            print('closed',i+1,dev.send('Memory.getDOMCounters'),
                  'retained targets',t.evaluate('observed.filter(r=>r.deref()).length'),
                  'JS MiB',round(dev.send('Runtime.getHeapUsage')['usedSize']/1048576,2),flush=True)
    b.close()
