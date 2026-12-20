"""Build or verify the public web page and the self-contained book. Use Python 3.9+."""
import argparse
import base64
import json
from pathlib import Path
import re
import zipfile

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "src"
WEB = ROOT / "docs" / "index.html"
ZIP = ROOT / "downloads" / "ScienceExplorer.zip"
GUIDE = ROOT / "guide" / "README.txt"
TOKENS = re.compile(r"@@([a-zA-Z0-9_./:-]+)@@")


def b64(path):
    return base64.b64encode(path.read_bytes()).decode("ascii")


def media(offline):
    clips = {}
    for name in ("par", "eug", "bac", "onion"):
        poster = b64(ROOT / "assets" / "images" / (name + ".jpg"))
        movie = WEB.parent / (name + ".mp4")
        if not movie.is_file():
            raise FileNotFoundError(movie)
        clips[name] = ({"src": b64(movie), "img": poster} if offline
                       else {"img": poster, "url": movie.name})
    return "const mediaPack=" + json.dumps(clips)


def render(offline):
    def expand(match):
        name = match.group(1)
        if name == "media":
            return media(offline)
        if name == "stream":
            mode = "offline" if offline else "online"
            return (SRC / f"stream-{mode}.js").read_text("utf-8").rstrip("\n")
        if name == "description":
            return "" if offline else (SRC / "description.html").read_text("utf-8")
        if name.startswith("base64:"):
            return b64(ROOT / "assets" / name.split(":", 1)[1])
        if name.startswith("vendor/"):
            return (ROOT / name).read_text("utf-8")
        return TOKENS.sub(expand, (SRC / name).read_text("utf-8"))

    return TOKENS.sub(expand, (SRC / "index.html").read_text("utf-8")).encode("utf-8")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="verify without writing")
    args = parser.parse_args()
    web, offline = render(False), render(True)
    files = {"index.html": offline, "README.txt": GUIDE.read_bytes()}
    if not args.check:
        WEB.write_bytes(web)
        ZIP.parent.mkdir(parents=True, exist_ok=True)
        with zipfile.ZipFile(ZIP, "w") as z:
            for name, data in files.items():
                z.writestr(zipfile.ZipInfo(name), data, compress_type=zipfile.ZIP_DEFLATED)
    if WEB.read_bytes() != web:
        raise SystemExit("Web edition differs from source. Run python3 tools/build.py")
    with zipfile.ZipFile(ZIP) as z:
        if set(z.namelist()) != set(files) or any(z.read(k) != v for k, v in files.items()):
            raise SystemExit("Offline edition differs from source. Run python3 tools/build.py")
    print("OK - web page, standalone book and learning guide match their sources.")


if __name__ == "__main__":
    main()
