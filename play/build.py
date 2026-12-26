#!/usr/bin/env python3
"""Makes the browser version in play/ from the game files in ios/web/.

Run it after any change in ios/web/ or to web.css, web.js or sw.template.js:
    python3 play/build.py
"""
import hashlib, json, re, shutil
from pathlib import Path

OUT = Path(__file__).resolve().parent
SRC = OUT.parent / 'ios' / 'web'
OWN = {'build.py', 'check-safari.sh', 'web.css', 'web.js', 'sw.template.js'}  # written by hand, kept
STYLED = {'index.html', 'u.js', 'v17.js', 'bg.js', 'anim.js', 'intro.js'}  # files that size things in vh

HEAD = '''<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>Play Chess Bingo</title><meta name="description" content="Play Chess Bingo in your browser. Win by checkmate, or by five in a row on your bingo card.">
<link rel="manifest" href="manifest.webmanifest"><link rel="icon" href="icon.png"><link rel="apple-touch-icon" href="touch-icon.png">
<meta name="theme-color" content="#0c3325"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="Chess Bingo"><meta name="apple-mobile-web-app-status-bar-style" content="black">
<script src="web.js"></script>'''
MANIFEST = {
    'name': 'Chess Bingo', 'short_name': 'Chess Bingo', 'id': './', 'start_url': './', 'scope': './',
    'display': 'standalone', 'orientation': 'portrait', 'background_color': '#030a07', 'theme_color': '#0c3325',
    'icons': [{'src': 'icon.png', 'sizes': '192x192', 'type': 'image/png'},
              {'src': 'touch-icon.png', 'sizes': '180x180', 'type': 'image/png'}],
}


def once(text, old, new):
    if text.count(old) != 1:
        raise SystemExit(f'Expected exactly one {old[:60]!r} in ios/web/index.html, found {text.count(old)}.')
    return text.replace(old, new)


def usable_height(text):
    """1vh counts the space behind Safari's bars, so use --vh from web.css. Script-run keyframes keep vh."""
    return re.sub(r"(?<![\w.#-])(?<!transform:'translateY\()(-?[\d.]+)vh\b", r'calc(\1*var(--vh))', text)


for p in OUT.iterdir():
    if p.name not in OWN:
        shutil.rmtree(p) if p.is_dir() else p.unlink()
shutil.copytree(SRC, OUT, dirs_exist_ok=True)
shutil.copyfile(OUT.parent / 'ios/icons/AppIcon60x60@3x.png', OUT / 'touch-icon.png')

for name in STYLED:
    (OUT / name).write_text(usable_height((SRC / name).read_text('utf-8')), 'utf-8')
page = (OUT / 'index.html').read_text('utf-8')
page = once(page, '<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,user-scalable=no">', HEAD)
page = once(page, '</style>', (OUT / 'web.css').read_text('utf-8') + '</style>')
(OUT / 'index.html').write_text(page, 'utf-8')
(OUT / 'manifest.webmanifest').write_text(json.dumps(MANIFEST, indent=1) + '\n', 'utf-8')

files = sorted(p.relative_to(OUT).as_posix() for p in OUT.rglob('*')
               if p.is_file() and p.name not in (OWN | {'sw.js'}) - {'web.js'})
worker = (OUT / 'sw.template.js').read_text('utf-8')
digest = hashlib.sha256(worker.encode())
for f in files:
    digest.update(f.encode() + (OUT / f).read_bytes())
(OUT / 'sw.js').write_text(worker.replace('@VERSION@', digest.hexdigest()[:12]).replace('@FILES@', json.dumps(files)), 'utf-8')
print(f'play/ built: {len(files)} files, version {digest.hexdigest()[:12]}')
