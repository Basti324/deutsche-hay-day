#!/usr/bin/env python3
"""Gemeinsames Test-Werkzeug. Beispiel:
   python3 test/harness.py dist/index.html shots/name --w 390 --h 844 --wait 4000 --js "window.__G.CORE.offset=12*60e3"
   Öffnet die Seite in Chromium (SwiftShader), leitet three.js auf die lokale Kopie um, wartet auf window.__hofOk,
   führt optional JS aus und speichert einen Screenshot <prefix>.png. Gibt Konsolenfehler und renderer.info aus."""
import asyncio, sys, json, argparse
from playwright.async_api import async_playwright
LOC = '/home/claude/three-local/node_modules/three/'
ap = argparse.ArgumentParser(); ap.add_argument('page'); ap.add_argument('out')
ap.add_argument('--w', type=int, default=390); ap.add_argument('--h', type=int, default=844)
ap.add_argument('--wait', type=int, default=3000); ap.add_argument('--js', action='append', default=[])
ap.add_argument('--mobile', action='store_true')
a = ap.parse_args()
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files'])
        pg = await b.new_page(viewport={'width': a.w, 'height': a.h}, device_scale_factor=2, is_mobile=a.mobile, has_touch=a.mobile)
        errs = []
        pg.on('console', lambda m: errs.append(m.type + ': ' + m.text) if m.type in ('error', 'warning') and 'GL Driver' not in m.text else None)
        pg.on('pageerror', lambda e: errs.append('PAGEERROR: ' + str(e)))
        async def route(r): await r.fulfill(path=LOC + r.request.url.split('three@0.170.0/')[1], content_type='application/javascript')
        await pg.route('https://cdn.jsdelivr.net/**', route)
        await pg.route('https://fonts.googleapis.com/**', lambda r: r.abort())
        await pg.route('https://fonts.gstatic.com/**', lambda r: r.abort())
        import os
        await pg.goto('file://' + os.path.abspath(a.page))
        try: await pg.wait_for_function('window.__hofOk===true', timeout=90000)
        except Exception as e: print('START FEHLGESCHLAGEN', e)
        for js in a.js:
            r = await pg.evaluate('async()=>{' + js + '}')
            if r is not None: print('JS:', r)
        await pg.wait_for_timeout(a.wait)
        await pg.screenshot(path=a.out + '.png')
        info = await pg.evaluate("()=>{try{const r=window.__G.WORLD.renderer.info.render;return {calls:r.calls,tris:r.triangles}}catch(e){return null}}")
        print('INFO', json.dumps(info)); print('FEHLER', json.dumps(errs[:15], ensure_ascii=False))
        await b.close()
asyncio.run(main())
