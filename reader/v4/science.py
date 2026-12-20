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


def lab_document(web=False):
    source = (ROOT/'docs/index.html').read_text() if web else original()
    doc = insert(source, 'window.__qa=', (HERE / 'lab.js').read_text())
    return insert(doc, '</head>', '''<style>
    #shelf,body>header,#tip,#nav,#hint{display:none!important}
    #room{background-image:none!important;background-color:#785333}
    </style>''')
