"""Chef-Testwerkzeug: Browser starten, Seite laden, Hilfen fürs Klicken auf 3D-Objekte."""
import asyncio, os, json
from playwright.async_api import async_playwright
LOC = '/home/claude/three-local/node_modules/three/'
ROOT = '/home/claude/hof'
SH = ROOT + '/shots/'
class Run:
    def __init__(s): s.errs = []; s.failed = []; s.log = []
    async def start(s, p, w=390, h=844, touch=True, page='dist/index.html', ctx=None, dsf=1):
        if not hasattr(s, 'b'):
            s.b = await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files'])
        s.ctx = ctx or await s.b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=dsf, has_touch=touch, is_mobile=touch)
        s.pg = await s.ctx.new_page()
        s.pg.on('console', lambda m: s.errs.append(m.type + ': ' + m.text) if m.type in ('error', 'warning') and 'GL Driver' not in m.text and 'GPU stall' not in m.text else None)
        s.pg.on('pageerror', lambda e: s.errs.append('PAGEERROR: ' + str(e)))
        s.pg.on('requestfailed', lambda r: s.failed.append(r.url))
        async def route(r): await r.fulfill(path=LOC + r.request.url.split('three@0.170.0/')[1], content_type='application/javascript')
        await s.pg.route('https://cdn.jsdelivr.net/**', route)
        await s.pg.route('https://fonts.googleapis.com/**', lambda r: r.abort())
        await s.pg.route('https://fonts.gstatic.com/**', lambda r: r.abort())
        await s.pg.goto('file://' + ROOT + '/' + page)
        await s.pg.wait_for_function('window.__hofOk===true', timeout=120000)
        return s.pg
    async def ev(s, js, arg=None):
        return await s.pg.evaluate(js, arg) if arg is not None else await s.pg.evaluate(js)
    async def shot(s, name, full=False):
        await s.pg.screenshot(path=SH + 'chef_' + name + '.png'); print('   [shot] chef_' + name + '.png', flush=True)
    async def proj(s, x, y, z):
        return await s.ev("([x,y,z])=>window.__G.WORLD.project(new window.__G.WORLD.camera.position.constructor(x,y,z))", [x, y, z])
    async def objxy(s, oid, y=0.3):
        return await s.ev("([id,y])=>{const G=window.__G,o=G.LAYOUT.byId[id];const V=G.WORLD.camera.position.constructor;return G.WORLD.project(new V(o.x,y,o.z))}", [oid, y])
    async def tap(s, x, y):
        await s.pg.mouse.click(x, y)
    async def tapobj(s, oid, y=0.3):
        p = await s.objxy(oid, y); await s.tap(p['x'], p['y']); return p
    async def waitq(s, ms=150000):
        return await s.ev("async(ms)=>{const G=window.__G.GAME;const t0=Date.now();while(G.queue.length&&Date.now()-t0<ms)await new Promise(r=>setTimeout(r,150));return G.queue.length}", ms)
    async def st(s):
        return await s.ev("()=>{const G=window.__G.GAME;return {lv:G.S.lv,xp:G.S.xp,coins:G.S.coins,energy:Math.round(G.S.energy*10)/10,inv:G.inv(),cap:G.cap(),q:G.queue.map(j=>j.id+':'+j.action+':'+j.state)}}")
    async def stats(s):
        return await s.ev("()=>window.__G.WORLD.stats()")
    async def vis(s, sel):
        return await s.ev("(sel)=>{const e=document.querySelector(sel);if(!e)return null;const r=e.getBoundingClientRect(),cs=getComputedStyle(e);return {hidden:e.hidden,disp:cs.display,vis:cs.visibility,op:cs.opacity,x:r.x,y:r.y,w:r.width,h:r.height,txt:(e.innerText||'').slice(0,300)}}", sel)
