"""Exercise the shared camera and depth pass on an actual reader build."""
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from functools import partial
from pathlib import Path
from threading import Thread
import sys
import shutil
from playwright.sync_api import sync_playwright, expect
from probe import PROBE


class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def check(t, out):
    errors = []
    t.on("pageerror", lambda e: errors.append(str(e)))
    t.on("console", lambda m: errors.append(m.text[:160]) if m.type == "error" else None)
    t.add_init_script(PROBE)
    t.goto(f"http://127.0.0.1:{server.server_port}/#math")
    t.wait_for_selector(".lab[data-phase=ready]")
    def act(key):
        t.locator(f'[data-do="{key}"]:visible').first.click()

    def shot(label):
        t.evaluate("new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(()=>ok())))")
        t.screenshot(path=out/f"{label}.jpg", quality=90)
        assert not errors, errors
        print(label, flush=True)

    # Move and yaw the book in the live scene. Both the lattice and camera
    # should follow. Restore all transforms before performing pupil actions.
    assert t.evaluate("""()=>{
        const {reading:r,gl}=inspectBook,a=r.getObjectByName('Math3D.BookAnchor');
        const p=a.position.clone(),rot=r.rotation.y,x=r.position.x;
        r.position.x+=.025;r.rotation.y+=.095;
        const result=r.localToWorld(p).distanceTo(a.getWorldPosition(p.clone()));
        r.rotation.y=rot;r.position.x=x;r.updateMatrixWorld();
        return result<1e-6 && gl.shadowMap.enabled && gl.domElement.id==='scene' &&
          document.querySelectorAll('#scene').length===1;
    }""")
    shot("book")
    for i,axis in enumerate(([0,0,1],[1,0,0],[0,1,0]),1):
        act("view"+str(i))
        shot(["front","left","top"][i-1])
        assert t.evaluate("""v=>{
            const p=projectCell(...v),q=projectCell(0,0,0);
            return Math.hypot(p[0]-q[0],p[1]-q[1])<.001 &&
                   inspectBook.camera.projectionMatrix.elements[15]===1;
        }""",axis)
    act("view0")
    act("coach")
    act("classic")
    for spot in [3,4,1,0,2]:
        act("spot"+str(spot))
    expect(t.locator("#found")).to_contain_text("3 / 3")
    assert not t.evaluate("inspectBook.reading.getObjectByName('Math3D.Supply').visible")
    shot("classic")
    act("resume")
    expect(t.locator("#metrics b").first).to_have_text("6")
    for width,height in [(844,390),(360,640),(390,844)]:
        t.set_viewport_size({"width":width,"height":height})
        shot(f"resize-{width}")
        assert t.evaluate("""()=>inspectBook.reading.children.filter(o=>o.name==='Math3D.BookAnchor').length===1""")
    act("exit")
    expect(t.locator("#number")).to_be_visible()
    shot("returned")
    assert not t.evaluate("inspectBook.gl.shadowMap.enabled || !!inspectBook.reading.getObjectByName('Math3D.BookAnchor')")
    assert not errors, errors


if __name__ == "__main__":
    output = Path(sys.argv[2])
    output.mkdir(exist_ok=True, parents=True)
    with ThreadingHTTPServer(("127.0.0.1",0), partial(Quiet, directory=sys.argv[1])) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever, daemon=True).start()
        browser = pw.chromium.launch(executable_path=shutil.which("chromium"), args=["--enable-unsafe-swiftshader"])
        page = browser.new_page(viewport=dict(width=1280,height=800),reduced_motion="reduce")
        check(page, output)
        browser.close()
