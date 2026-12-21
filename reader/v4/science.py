"""Use the existing V3 book for its original printed spreads and live labs."""
import base64
import hashlib
import json
import shutil
from pathlib import Path
import zipfile

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
ORIGINAL = ROOT / 'downloads/ScienceExplorer.zip'


def original():
    with zipfile.ZipFile(ORIGINAL) as z:
        return z.read('index.html').decode()


def insert(doc, tag, code):
    if doc.count(tag) != 1:
        raise ValueError('V3 integration point changed: ' + tag)
    return doc.replace(tag, code + tag)


def render_pages(folder):
    """Cache outside Git. Only V3 canvases are read, never screenshots of textbooks."""
    from playwright.sync_api import sync_playwright
    folder.mkdir(mode=0o700, parents=True, exist_ok=True)
    doc = original()
    version = hashlib.sha256(doc.encode()).hexdigest()
    stamp = folder / 'prints.json'
    if stamp.exists():
        meta = json.loads(stamp.read_text())
        if meta['source'] == version and len(meta['pages']) == 13 and all(
            (folder / name).exists() and hashlib.sha256((folder / name).read_bytes()).hexdigest() == sha
            for name, sha in meta['pages'].items()
        ):
            return
    doc = insert(doc, 'gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei', 't.print=c;')
    doc = insert(doc, 'window.__qa=', '''
    window.printed=()=>[folios[0],pageAt(-1),...textures].map(
      t=>(t.print||t).toDataURL("image/jpeg",.96).split(",")[1]);
    ''')
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=shutil.which('chromium'),
            args=['--enable-unsafe-swiftshader'])
        page = browser.new_page(viewport={'width':1024, 'height':700})
        page.on('pageerror', lambda e: print(str(e)))
        page.set_content(doc, timeout=90000)
        page.wait_for_function('typeof window.printed==="function"', timeout=30000)
        page.evaluate('document.fonts.ready')
        page.evaluate('new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))')
        if page.evaluate('window.__qa.state().engine') != 'WebGL':
            raise ValueError('WebGL is required for the original science illustrations')
        raw = page.evaluate('window.printed()')
        browser.close()
    if len(raw) != 13:
        raise ValueError('Expected a cover and six original spreads')
    checks = {}
    for i, encoded in enumerate(raw,1):
        name = str(i)+'.jpg'
        data = base64.b64decode(encoded,validate=True)
        (folder / name).write_bytes(data)
        checks[name] = hashlib.sha256(data).hexdigest()
    stamp.write_text(json.dumps({'source':version,'pages':checks}))


def edition(folder):
    render_pages(folder)
    meta = json.loads((folder/'prints.json').read_text())
    titles = json.loads((ROOT/'src/art.js').read_text().split('const lessons=')[1].splitlines()[0].replace("'", '"'))[0]
    info = dict(key='kx',subject='科学',color='#18554e',code='micro-world-v3',total=13,
                chapters=[[1,'封面']]+[[2*i+3,t] for i,t in enumerate(titles)],
                pages=list(range(1,14)),missing=[],lessons=titles)
    images = {'kx/'+name:(folder/name, digest) for name,digest in meta['pages'].items()}
    return info,images


def lab_script(web=False):
    """Reuse the V3 module bodies, with the actual V4 page as their camera target."""
    src = ROOT/'src'
    def read(path):
        return (src/path).read_text(encoding='utf-8')

    def adapt(body,old,new):
        if body.count(old)!=1:
            raise ValueError('V3 adapter mismatch: '+old)
        return body.replace(old,new)

    shell=read('index.html')
    ui=shell.split('</head><body>',1)[1].split('<script>',1)[0]
    for sub in ('atlas','onion','microscope'):
        ui=adapt(ui,'@@ui/'+sub+'.html@@',read('ui/'+sub+'.html'))
    studio=read('ui/studio.html')
    ui+='<div hidden id="shine"></div>'+studio[studio.index('<style>\n#lab.learning'):]
    ui+='''<style>
      :host{--bookSerif:"Songti SC",serif;color:#fff;font:16px system-ui}
      *{box-sizing:border-box}
      [hidden],#tip{display:none!important}
      #lab{background:transparent!important}
      button{cursor:pointer}
      #lab>canvas{touch-action:none}
      #lab #bench{pointer-events:none}
      #lab.micro.viewing #bench{pointer-events:auto}
    </style>'''
    engine=read('engine.js')
    engine=engine[engine.index('function texturePage('):]
    for name in ['art','models','illustrations','optics','microscope','onion','atlas','discover']:
        engine+='\n'+read(name+'.js')+'\n'
    # Retain original optics, controls, raycasting and the live eyepiece HUD.
    # Replace only the old lesson-3 CSS zoom and its detached camera.
    old_camera = engine[engine.index('function renderScope(){'):engine.index('function toOcular(enter){')]
    hud = old_camera[old_camera.index('const glassFade='):old_camera.rindex('\n}')]
    camera = adapt((HERE/'scope-camera.js').read_text(), '/* V3 OCULAR HUD */', hud)
    engine = adapt(engine, old_camera, camera)
    engine = adapt(engine, 'dir>0?1180:870', 'reader.reduced.matches?0.1:dir>0?1980:1490')
    engine = adapt(engine, 'function restorePaper(){', 'function restorePaper(){scopeRim.visible=bounce.visible=false;')
    # Print coordinates must remain well-defined in the one-page phone layout.
    # V3 inferred a page width from the distance to a centred spine.
    for old,new in [
        ('2*(ax-w/2)*642','2*pageRadius()*642'),
        ('goalY=goalX*1.45','goalY=goalX*reader.aspectCorrection()'),
        ('Math.abs(origin[0]-w/2)*.2','pageRadius()*.2'),
        ('(ax-w/2)*.0047','pageRadius()*.0047'),
        ('(ax-w/2)*1.57','pageRadius()*1.57'),
        ('Math.abs(ox-w/2)*.0065','pageRadius()*.0065'),
        ('Math.abs(ox-w/2)*1.92','pageRadius()*1.92'),
        ('const pic=new Image(),scene','const pic=onionPhoto,scene'),
        ("addEventListener('resize',()=>{if(!panel.hidden)paint()})",''),
    ]:
        engine=adapt(engine,old,new)
    # Reuse the same video and license metadata as tools/build.py.
    import importlib.util
    spec=importlib.util.spec_from_file_location('v3_build',ROOT/'tools/build.py')
    v3=importlib.util.module_from_spec(spec)
    spec.loader.exec_module(v3)
    engine=adapt(engine,'@@stream@@',read('stream-online.js' if web else 'stream-offline.js'))
    engine=adapt(engine,'@@media@@',v3.media(not web))
    def expand(match):
        tag=match.group(1)
        if not tag.startswith('base64:'):
            raise ValueError(tag)
        return v3.b64(ROOT/'assets'/tag[7:])
    engine=v3.TOKENS.sub(expand,engine)
    js=(HERE/'lab.js').read_text()
    window_url = 'window.png' if web else 'data:image/png;base64,'+v3.b64(ROOT/'assets/images/room.png')
    js=adapt(js,'/* WINDOW URL */',json.dumps(window_url))
    js=adapt(js,'/* SCIENCE UI */',json.dumps(ui,ensure_ascii=False))
    return adapt(js,'/* SCIENCE ENGINE */','const onionPhoto=new Image();\n'+engine)
