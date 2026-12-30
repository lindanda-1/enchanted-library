"""Package only verified, privately held pages of the grade 5 spring volumes."""
import argparse
import base64
import hashlib
import json
import re
import shutil
import science
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]


def read(path):
    return path.read_text(encoding='utf-8')


def section(path, start, stop):
    code = read(path)
    a = code.index(start)
    return code[a:code.index(stop, a)]


def sources():
    book = ROOT / 'src/book.js'
    geometry = section(book, 'function mesh(', '// Real page edge')
    # Reverse the diagonal lead when grabbed by the upper corner.
    diag = 'diag=(coverMode?.035:.43)*s'
    if geometry.count(diag) != 1:
        raise ValueError('Check the V3 surface adapter')
    return '\n'.join([
        section(ROOT / 'src/engine.js', 'const clamp=', 'function look('),
        geometry.replace(diag, diag + '*corner'),
        section(book, 'let audio;', 'function openBook()'),
        read(HERE/'images.js'),
    ])


def ranges(numbers):
    groups = []
    for n in numbers:
        if groups and n == groups[-1][1] + 1:
            groups[-1][1] = n
        else:
            groups.append([n, n])
    return groups


def scan(source, partial=False):
    books = json.loads(read(HERE / 'books.json'))
    paths = {}
    for book in books:
        key = book['key']
        if not re.fullmatch('[a-z]+', key):
            raise ValueError(key)
        folder = source / key
        if not folder.is_dir():
            folder = source / book['subject']
        for n in range(1, book['total'] + 1):
            name = f'{key}/{n}.jpg'
            if name in paths:
                raise ValueError(name)
            paths[name] = folder / f'{n}.jpg'
    expected = {}
    for row in read(HERE / 'pages.sha256').splitlines():
        digest, name = row.split()
        if name in expected or name not in paths or not re.fullmatch('[a-f0-9]{64}', digest):
            raise ValueError(f'Invalid verification record {name}')
        expected[name] = digest
    files = {}
    for name, path in paths.items():
        if not path.exists():
            continue
        if hashlib.sha256(path.read_bytes()).hexdigest() != expected.get(name):
            raise ValueError(f'Unverified or incorrect edition: {name}')
        files[name] = (path, expected[name])
    for b in books:
        pages = range(1, b['total'] + 1)
        b['pages'] = [i for i in pages if f"{b['key']}/{i}.jpg" in files]
        b['missing'] = ranges(i for i in pages if i not in b['pages'])
        print(b['subject'], b['code'], len(b['pages']), '/', b['total'], '缺页', b['missing'])
        if not {1, 2, b['total']}.issubset(b['pages']):
            raise ValueError('Front, inside and rear covers required')
    if not partial and len(files) != len(paths):
        raise ValueError('Incomplete volumes. Use --allow-partial for an explicitly partial edition.')
    return books, files


def encode(data):
    return base64.b64encode(data).decode('ascii')


def build(source, output, partial, web=False, prints=None, showcase=False, personal_preview=False):
    if output.suffix != '.html' or ROOT in output.resolve().parents:
        raise ValueError('Use a new private HTML file outside the checkout')
    if output.exists():
        raise FileExistsError(output)
    if personal_preview:
        if web or showcase or not partial or (output.parent.exists() and any(output.parent.iterdir())):
            raise ValueError('Use --personal-preview --allow-partial with an empty private directory')
        web=True
    elif web != showcase or (web and partial):
        raise ValueError('Only studio materials are allowed on the web. Use --web --showcase.')
    if showcase:
        if not web or (output.parent.exists() and any(output.parent.iterdir())):
            raise ValueError('Use an empty, dedicated directory for the online edition')
        # No local textbook files are scanned or copied into the hosted site.
        books = json.loads(read(HERE/'books.json'))
        for b,lesson in zip(books,['村晚','观察物体（三）']):
            b.update(total=3, code='studio-'+b['key'], sample=True,
                     pages=[1,2,3], missing=[], chapters=[[1,'封面'],[3,lesson]])
        files = {}
    else:
        books, files = scan(source, partial)
    if personal_preview:
        for b in books:
            b['allowLocalPdf'] = True
    kx, illustrations = science.edition(prints or HERE / '.science-prints')
    books.insert(1,kx)
    files.update(illustrations)
    lab = science.lab_script(web).encode()
    window_url = 'window.png' if web else 'data:image/png;base64,'+encode((ROOT/'assets/images/room.png').read_bytes())
    track = encode((HERE/'poetry/cunwan.mp3').read_bytes())
    cut = ('motion', 'stock', 'window', 'views', 'pasture', 'herd', 'play')
    village = '\n'.join(read(HERE/'poetry'/'cut'/f'{part}.js') for part in cut)
    poem_src = ("'use strict';(()=>{\n"+village+
                '\nwindow.createVillage=createVillage;window.cunwanScore="'+track+'";})();').encode()
    worlds = ("'use strict';(()=>{\n"+read(HERE/'unit/world.js')+'\n'+read(HERE/'unit/scenes.js')+
              '\nwindow.createPaperWorld=createPaperWorld;})();').encode()
    extras = {'unit-world.js': worlds}
    math = HERE / 'math'
    lab_parts = ('model', 'projection', 'paper', 'stage', 'input', 'lesson', 'layout', 'app')
    engine = '\n'.join(read(math / (name + '.js')) for name in lab_parts)
    extras['math3d.js'] = ("(()=>{'use strict';\n" + engine +
        '\nwindow.Math3D={mount,layout,css:' + json.dumps(read(math / 'lab.css')) + '};})();').encode()
    for story in ('fields','ice','garden','moon','plum'):
        track = encode((HERE/'unit'/f'{story}.mp3').read_bytes())
        extras[f'unit-{story}.js'] = ('window.bookClips??={};window.bookClips["'+story+'"]="'+track+'";').encode()
    # Load the garden atlas only on its own page. The same module is inlined offline.
    garden = HERE/'unit/garden'
    images = {name: encode((garden/f'{name}.webp').read_bytes())
              for name in ('summer','path','border','paper','pieces','wash','flora','courtyard')}
    media = json.dumps(images,separators=(',',':'))+','+read(garden/'pieces.json')
    extras['unit-garden.js'] += ('(()=>{'+read(garden/'eyes.js')+read(garden/'theatre.js')+read(garden/'walk.js')+
        'window.createGarden=(...args)=>gardenTheatre(...args,'+media+');'+
        'window.gardenWalk=gardenWalk;})();').encode()
    moon = HERE/'unit/moon'
    images = {name: encode((moon/f'{name}.webp').read_bytes())
              for name in 'home garden willow reed lotus lake dunes peaks port boat ship'.split()}
    parts = ['shaders', 'craft', 'shore', 'scroll', 'ambience', 'night', 'story']
    lib = read(HERE/'poetry/cut/motion.js')+'\n'+'\n'.join(read(moon/f'{part}.js') for part in parts)
    extras['unit-moon.js'] += ("(()=>{'use strict';"+lib+'\nwindow.makeMoon=(...a)=>moonTheatre(...a,'+
        json.dumps(images,separators=(',',':'))+',"'+encode((moon/'ending.mp3').read_bytes())+
        '");window.moonUI=moonUI;})();').encode()
    plum = HERE/'unit/plum'
    atlas = {p.stem: encode(p.read_bytes()) for p in sorted(plum.glob('*')) if p.suffix in ('.mp3','.webp')}
    reels = '\n'.join(read(p) for p in [HERE/'poetry/cut/motion.js', *sorted(plum.glob('*.js'))])
    extras['unit-plum.js'] += ("(()=>{'use strict';"+reels+
        '\nconst plates='+json.dumps(atlas)+',strokes='+read(plum/'strokes.json')+
        ',license='+json.dumps(read(plum/'ARPHICPL.txt'))+';window.makePlum=makePlum;window.plumUI=plumUI;})();').encode()
    farm = HERE/'unit/fields'
    drawings = {p.stem: 'data:image/webp;base64,'+encode(p.read_bytes()) for p in sorted(farm.glob('*.webp'))}
    recordings = {p.stem: encode(p.read_bytes()) for p in sorted(farm.glob('*.mp3'))}
    show = '\n'.join(read(p) for p in [HERE/'poetry/cut/motion.js', *sorted(farm.glob('*.js'))])
    extras['unit-fields.js'] += ("(()=>{'use strict';"+show+'\nwindow.makeSummer=(...args)=>summerBook(...args,'+
        json.dumps(drawings)+','+json.dumps(recordings)+');window.farmUI=farmUI;})();').encode()
    winter = HERE/'unit/ice'
    fileset = {k.stem: 'data:image/webp;base64,'+encode(k.read_bytes()) for k in sorted(winter.glob('*.webp'))}
    fileset.update({k.stem: encode(k.read_bytes()) for k in sorted(winter.glob('*.mp3'))})
    film = read(HERE/'poetry/cut/motion.js')+'\n'+'\n'.join(read(k) for k in sorted(winter.glob('*.js')))
    extras['unit-ice.js'] += ("(()=>{'use strict';"+film+'\nconst media='+json.dumps(fileset)+
        ';window.makeWinter=async(T,old,options)=>{const props={...media};'+
        'await Promise.all(Object.entries(media).filter(([,v])=>v.startsWith("data:image")).map(async([k,v])=>{'+
        'const i=new Image();i.src=v;await i.decode();props[k]=new T.Texture(i);props[k].needsUpdate=true;}));'+
        'return winterBook(T,old,options,'+read(winter/'puppet.json')+',props);};})();').encode()
    script = '\n'.join([
        "'use strict'; (() => {",
        'const books = ' + json.dumps(books, ensure_ascii=False) + ';',
        'const gl=null, blank=null, W=1, D=1800/1274, NX=56, NZ=26;',
        'let corner=1, muted=false; const $=id=>document.getElementById(id), source=new Map();',
        sources().replace('function src(n, book)', 'function storedPage(n, book)'),
        'const tex = c => c;', read(ROOT/'src/art.js').replace("'P O E T R Y','G E O M E T R Y'", "'五 年 级  下 册','五 年 级  下 册'"), read(HERE/'lessons.js'),
        read(HERE / 'scene.js'), 'const roomURL='+json.dumps(window_url)+';',read(HERE / 'window-view.js'),
        read(HERE/'unit/catalog.js').replace('1211001502191','studio-yw' if showcase else '1211001502191'),
        read(HERE/'activities.js'),read(HERE/'unit/learning.js'),read(HERE/'unit/notebook.js'),read(HERE/'unit/notes.js'),read(HERE/'unit/coach.js'),read(HERE/'poetry/camera.js'),read(HERE/'poetry/reader.js'),read(HERE/'poetry/sounds.js'),read(HERE/'poetry/study.js'), read(HERE/'local-pdf.js'), read(HERE/'effects.js'), read(HERE / 'desk.js'), read(HERE/'turn.js'), '})();'
    ])
    html = (read(HERE / 'index.html')
            .replace('/* STYLE */', read(HERE / 'desk.css'))
            .replace('desk.png', 'data:image/png;base64,' + encode((HERE / 'desk.png').read_bytes()))
            .replace('/* THREE */', read(ROOT / 'vendor/three.min.js'))
            .replace('/* LICENSE */', '/*' + read(ROOT / 'vendor/THREE-LICENSE.txt') + '*/')
            .replace('/* APP */', script))
    html = html.replace('/* ACTIVITIES */', read(HERE / 'activities.css')+'\n'+read(HERE/'poetry/poem.css')+'\n'+read(HERE/'unit/unit.css')+'\n'+read(HERE/'unit/coach.css')+'\n'+read(garden/'walk.css')+'\n'+read(moon/'night.css')+'\n'+read(winter/'winter.css')+'\n'+read(farm/'fields.css')+'\n'+read(plum/'plum.css'))
    start, end = html.split('<!-- PAGES -->')
    output.parent.mkdir(mode=0o700, parents=True, exist_ok=True)
    if web:
        # A private preview may use only the individually verified local records.
        allowed = {f'kx/{n}.jpg' for n in range(1,14)}
        if personal_preview:
            allowed.update(row.split()[1] for row in read(HERE/'pages.sha256').splitlines())
        if set(files) != allowed:
            raise ValueError('Missing or unexpected page in the selected web edition')
        (output.parent/'pdfjs').mkdir(mode=0o700)
        for name in ('pdf.min.mjs','pdf.worker.min.mjs','LICENSE'):
            shutil.copyfile(ROOT/'vendor'/'pdfjs'/name,output.parent/'pdfjs'/name)
        for clip in ('onion','par','bac','eug'):
            shutil.copyfile(ROOT/'docs'/f'{clip}.mp4',output.parent/f'{clip}.mp4')
        for name, (path, digest) in files.items():
            if hashlib.sha256(path.read_bytes()).hexdigest() != digest:
                raise ValueError(name)
            dest = output.parent / name
            dest.parent.mkdir(mode=0o700, exist_ok=True)
            shutil.copyfile(path,dest)
        shutil.copyfile(ROOT/'assets/images/room.png',output.parent/'window.png')
        (output.parent / 'science.js').write_bytes(lab)
        (output.parent / 'cunwan.js').write_bytes(poem_src)
        for name, data in extras.items():
            (output.parent / name).write_bytes(data)
        (output.parent / 'desk.png').write_bytes((HERE / 'desk.png').read_bytes())
        start=start.replace('data:image/png;base64,'+encode((HERE/'desk.png').read_bytes()), 'desk.png')
        files = {}
    with output.open('xb') as f:
        output.chmod(0o600)
        f.write(start.encode())
        for name, (path, digest) in files.items():
            data = path.read_bytes()
            if hashlib.sha256(data).hexdigest() != digest:
                raise ValueError(f'Source changed during build: {name}')
            f.write(f'<script type="application/octet-stream" id="{name}">'.encode())
            f.write(base64.b64encode(data))
            f.write(b'</script>\n')
        if not web:
            f.write(b'<script>')
            f.write(lab+b'\n'+poem_src+b'\n'+b'\n'.join(extras.values()))
            f.write(b'</script>')
        f.write(end.encode())
    print(output, output.stat().st_size, 'bytes')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('source', type=Path)
    parser.add_argument('output', type=Path)
    parser.add_argument('--allow-partial', action='store_true')
    parser.add_argument('--web', action='store_true', help='Build studio-only public test in an empty directory')
    parser.add_argument('--prints', type=Path, help='Private cache for the 13 original V3 science faces')
    parser.add_argument('--showcase',action='store_true',help='Host originals from the studio only, no textbook images')
    parser.add_argument('--personal-preview',action='store_true',
                        help='Verified partial books for a dedicated owner-only preview. Never publish publicly.')
    args = parser.parse_args()
    build(args.source, args.output, args.allow_partial, args.web, args.prints, args.showcase, args.personal_preview)
