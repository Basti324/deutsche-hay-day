#!/usr/bin/env python3
"""Setzt die Module zu dist/index.html zusammen.
   python3 build.py              -> alle Module echt (fehlt eine Datei, wird der Platzhalter genommen)
   python3 build.py --real world -> nur world.js echt, Rest Platzhalter (mehrere: --real world,chars)
   python3 build.py --out pfad   -> anderes Ziel"""
import os, sys, re
ROOT = os.path.dirname(os.path.abspath(__file__))
SRC, STUB = os.path.join(ROOT, 'src'), os.path.join(ROOT, 'stubs')
ORDER = ['core', 'layout', 'data', 'probe', 'story', 'probe_story', 'meshes', 'kohl', 'feld', 'deko', 'sammel', 'sammelbild', 'milchbank', 'tage', 'kiesel', 'ufer', 'world', 'wege', 'hunde', 'wunder', 'gross', 'besuch', 'wuchs', 'obst', 'winterwald', 'forst', 'figur', 'arme', 'brunnenbau', 'werkplatz', 'bauspiel', 'chars', 'tun', 'klein', 'liebe', 'schneemann', 'infokarte', 'schild', 'fischerei', 'fischer', 'teich', 'rastkarten', 'rast', 'rezept', 'muehle', 'hofkueche', 'werkhaus', 'heinz', 'porree', 'sorten', 'zeiten', 'ernte', 'futter', 'holz', 'game', 'rahmen', 'hofbuch', 'ui', 'schirm', 'hofbild', 'film', 'empfang', 'heinzhof', 'heinzbesuch', 'notiz', 'intro', 'kueche', 'jahr', 'hagel', 'gewitter', 'life', 'models', 'main']
FIXED = {'arme', 'brunnenbau', 'werkplatz', 'bauspiel', 'kiesel', 'ufer', 'wege', 'core', 'layout', 'main', 'probe', 'probe_story', 'futter', 'rahmen', 'hofbuch', 'feld', 'besuch', 'deko', 'sammel', 'sammelbild', 'milchbank', 'tage', 'liebe', 'sorten', 'klein', 'hofbild', 'film', 'empfang', 'heinzhof', 'heinzbesuch', 'notiz', 'intro', 'kueche', 'jahr', 'schneemann', 'infokarte', 'schild', 'fischerei', 'fischer', 'teich', 'rastkarten', 'rast', 'rezept', 'muehle', 'hofkueche', 'werkhaus', 'wuchs', 'obst', 'porree', 'winterwald', 'heinz', 'zeiten'}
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
<script type="importmap">{"imports":{"three":"https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js","three/addons/":"https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/"}}</script>
<link rel="modulepreload" href="https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js">
<link rel="modulepreload" href="https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/utils/BufferGeometryUtils.js">
<link rel="modulepreload" href="https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/geometries/RoundedBoxGeometry.js">
<link rel="modulepreload" href="https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/loaders/GLTFLoader.js">
<style>
''' + css + '''
</style>
</head>
<body>
<canvas id="cv" aria-label="Hofansicht"></canvas>
''' + body + '''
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
    import hashlib
    nr = open(os.path.join(SRC, 'version.txt'), encoding='utf-8').read().strip()
    kenn = hashlib.sha256(web.encode()).hexdigest()[:10]
    D = os.path.join(ROOT, 'docs'); os.makedirs(D, exist_ok=True)
    schreib = lambda n, t: open(os.path.join(D, n), 'w', encoding='utf-8').write(t)
    # Das Spiel. Wer es am Handy ohne Hülle öffnet, landet wieder in der Hülle
    schreib('spiel.html', web.replace('user-scalable=no">\n', 'user-scalable=no">\n<script>window.__V=["%s","%s"];if(self===top&&!/[?&]quer=1/.test(location.search)&&matchMedia("(pointer:coarse)").matches&&navigator.maxTouchPoints)location.replace("./"+location.search)</script>\n' % (nr, kenn), 1))
    # Die kleine Startseite: Hülle fürs Querformat, holt immer die neueste Fassung (src/huelle.js)
    schreib('index.html', web[:web.index('<link rel="preconnect"')] + '<style>html,body{margin:0;height:100%;background:#2b1d2e}</style>\n</head>\n<body>\n<script>\n' + open(os.path.join(SRC, 'huelle.js'), encoding='utf-8').read() + '</script>\n</body>\n</html>\n')
    schreib('version.txt', nr + ' ' + kenn + '\n')
print('gebaut:', out, f'{len(head)//1024} KB', '| Quellen:', ', '.join(used))
