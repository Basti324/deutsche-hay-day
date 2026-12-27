#!/usr/bin/env python3
"""Setzt die Module zu dist/index.html zusammen.
   python3 build.py              -> alle Module echt (fehlt eine Datei, wird der Platzhalter genommen)
   python3 build.py --real world -> nur world.js echt, Rest Platzhalter (mehrere: --real world,chars)
   python3 build.py --out pfad   -> anderes Ziel"""
import os, sys, re
ROOT = os.path.dirname(os.path.abspath(__file__))
SRC, STUB = os.path.join(ROOT, 'src'), os.path.join(ROOT, 'stubs')
ORDER = ['core', 'layout', 'data', 'probe', 'story', 'probe_story', 'meshes', 'kohl', 'feld', 'deko', 'milchbank', 'tage', 'world', 'wege', 'hunde', 'wunder', 'gross', 'besuch', 'forst', 'figur', 'chars', 'tun', 'klein', 'liebe', 'schneemann', 'schild', 'fischerei', 'teich', 'rastkarten', 'rast', 'rezept', 'muehle', 'heinz', 'sorten', 'ernte', 'futter', 'holz', 'game', 'rahmen', 'hofbuch', 'ui', 'schirm', 'hofbild', 'film', 'empfang', 'heinzhof', 'notiz', 'intro', 'kueche', 'jahr', 'hagel', 'gewitter', 'life', 'models', 'main']
FIXED = {'wege', 'core', 'layout', 'main', 'probe', 'probe_story', 'futter', 'rahmen', 'hofbuch', 'feld', 'besuch', 'deko', 'milchbank', 'tage', 'liebe', 'sorten', 'klein', 'hofbild', 'film', 'empfang', 'heinzhof', 'notiz', 'intro', 'kueche', 'jahr', 'schneemann', 'schild', 'fischerei', 'teich', 'rastkarten', 'rast', 'rezept', 'muehle', 'heinz'}
args = sys.argv[1:]
real = None
out = os.path.join(ROOT, 'dist', 'index.html')
if '--real' in args: real = set(args[args.index('--real') + 1].split(','))
if '--out' in args: out = args[args.index('--out') + 1]
# data.js gehört zu game, ui.css/ui.html zu ui
def use_real(m):
    owner = {'data': 'game'}.get(m, m)
    return m in FIXED or real is None or owner in real
def pick(name, mod):
    src, stub = os.path.join(SRC, name), os.path.join(STUB, name)
    if use_real(mod) and os.path.exists(src): return src
    return stub
parts, used = [], []
for m in ORDER:
    p = pick(m + '.js', m); used.append(os.path.relpath(p, ROOT))
    parts.append('/* ==== ' + os.path.relpath(p, ROOT) + ' ==== */\n' + open(p, encoding='utf-8').read())
css_p, html_p = pick('ui.css', 'ui'), pick('ui.html', 'ui')
used += [os.path.relpath(css_p, ROOT), os.path.relpath(html_p, ROOT)]
css, body = open(css_p, encoding='utf-8').read(), open(html_p, encoding='utf-8').read()
head = '''<!doctype html>
<html lang="de">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover,user-scalable=no">
<title>Deutsche Hay Day</title>
<meta name="claude:search" content="Gemütliches 3D-Farmspiel fürs Handy im Münsterland: eigene Spielfigur mit Warteschlange und Energie, Tag und Nacht, Jahreszeiten mit Schnee, Felder, Hühner und Kühe, Obst, Wald mit Pilzen und Holz, Angeln, Backhaus, Auftragsbrett, Verkaufsstand und Nachbarn mit Tagesablauf.">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Caveat:wght@700&family=Nunito:wght@600;700;800;900&display=swap" rel="stylesheet">
<style>
''' + css + '''
</style>
</head>
<body>
<canvas id="cv" aria-label="Hofansicht"></canvas>
''' + body + '''
<script type="importmap">{"imports":{"three":"https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js","three/addons/":"https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/"}}</script>
<script type="module">
import * as THREE from 'three';
import {mergeGeometries,mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
''' + '\n'.join(parts) + '''
</script>
</body>
</html>
'''
os.makedirs(os.path.dirname(out), exist_ok=True)
open(out, 'w', encoding='utf-8').write(head)
js = '\n'.join(parts)
open(os.path.join(os.path.dirname(out), '_module.mjs'), 'w', encoding='utf-8').write(
    "import * as THREE from 'three';\nimport {mergeGeometries,mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js';\nimport {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';\nimport {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';\n" + js)
# Webseiten-Fassung (docs/): dieselbe Seite mit App-Angaben für den Startbildschirm (Vollbild, Querformat)
if os.path.abspath(out) == os.path.join(ROOT, 'dist', 'index.html'):
    web = head.replace('<title>Deutsche Hay Day</title>', '<title>Deutsche Hay Day</title>\n<link rel="manifest" href="manifest.webmanifest">\n<meta name="theme-color" content="#2b1d2e">\n<meta name="mobile-web-app-capable" content="yes">\n<meta name="apple-mobile-web-app-capable" content="yes">\n<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">\n<meta name="apple-mobile-web-app-title" content="Deutsche Hay Day">\n<link rel="apple-touch-icon" href="icon-180.png">\n<link rel="icon" href="icon-192.png">\n<meta name="robots" content="noindex">', 1)
    # Immer quer: die Hülle läuft vor allem anderen (src/huelle.js)
    web = web.replace('user-scalable=no">\n', 'user-scalable=no">\n<script>\n' + open(os.path.join(SRC, 'huelle.js'), encoding='utf-8').read() + '</script>\n', 1)
    os.makedirs(os.path.join(ROOT, 'docs'), exist_ok=True)
    open(os.path.join(ROOT, 'docs', 'index.html'), 'w', encoding='utf-8').write(web)
print('gebaut:', out, f'{len(head)//1024} KB', '| Quellen:', ', '.join(used))
