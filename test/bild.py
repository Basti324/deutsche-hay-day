# Bilder von Gebäuden im Testhof. Braucht: pip install playwright pillow, playwright install chromium
import asyncio,sys,subprocess,time
from playwright.async_api import async_playwright
import os
PORT=os.environ.get('PORT','8766')   # eigener Port je Lauf, dann gehen mehrere gleichzeitig
LOC=os.environ.get('THREE_DIR','/tmp/three/node_modules/three')+'/'   # vorher: npm i --prefix /tmp/three three@0.170.0
ROOT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','docs')
A=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']
async def page(b,q='',w=844,h=390,s=2,wait=True):
    c=await b.new_context(viewport={'width':w,'height':h},device_scale_factor=s,has_touch=True);pg=await c.new_page();pg.errs=[]
    pg.on('pageerror',lambda e:pg.errs.append(str(e)));pg.on('console',lambda m:pg.errs.append(m.text) if m.type=='error' and 'ERR_FAILED' not in m.text else None)
    async def route(r): await r.fulfill(path=LOC+r.request.url.split('three@0.170.0/')[1],content_type='application/javascript')
    await pg.route('https://cdn.jsdelivr.net/**',route)
    for u in('https://fonts.googleapis.com/**','https://fonts.gstatic.com/**'): await pg.route(u,lambda r:r.abort())
    await pg.goto('http://127.0.0.1:'+PORT+'/index.html'+q)
    if wait: await pg.wait_for_function('window.__hofOk===true',timeout=90000)
    return pg
async def cam(pg,x,z,yaw,el,k,area='hof',ms=2500):
    await pg.evaluate(f"()=>{{const G=window.__G;if(G.WORLD.area!=='{area}')G.WORLD.showArea('{area}',{x},{z});G.WORLD.focus({x},{z});G.WORLD.camAngle({yaw},{el});const C=G.WORLD._dbg.CAM;C.td=Math.min(C.max,C.min*{k}*2.2)}}");await pg.wait_for_timeout(ms)
HIDE="()=>document.querySelectorAll('body > *').forEach(e=>{if(e.tagName!=='CANVAS'&&!e.querySelector('canvas'))e.style.visibility='hidden'})"
SHOW="()=>document.querySelectorAll('body > *').forEach(e=>{e.style.visibility=''})"
def go(fn):
    srv=subprocess.Popen([sys.executable,'-I','-m','http.server',PORT,'--bind','127.0.0.1','-d',ROOT],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
    async def m():
        async with async_playwright() as p:
            b=await p.chromium.launch(args=A);await fn(b);await b.close()
    try: asyncio.run(m())
    finally: srv.terminate()

from PIL import Image
# Aufruf: python3 test/bild.py ziel.png  art:stufe:se:hour:dx:dz:yaw:el:k ...
async def f(b):
    pg=await page(b,'?start=admin');await pg.wait_for_timeout(2500);await pg.evaluate(HIDE)
    T=dict(kuehe='t_kuh',schweine='t_schwein',huehner='t_huhn',trueffel='t_trueffel');ID={};im=[]
    await pg.evaluate("()=>{const A=__G.GAME.adminDo;A.hold(true);__G.WORLD.setQuality('mittel');A.wetter('sonne')}")
    for n,a in enumerate(sys.argv[2:]):
        art,st,se,hr,dx,dz,y,e,k=a.split(':')
        if art not in ID:
            ID[art]=await pg.evaluate("(t)=>{const g=__G.GAME;let o=g.objects().find(o=>o.type===t);if(o)return [o.x,o.z,o.id];const p=g.findSpot(t,{kuehe:-13,schweine:10,huehner:0,trueffel:2,ofen:14}[t]||12,t==='trueffel'?20:9,0),q=g.buy(t,p.x,p.z,0);g.dev.tick();g.dev.tick();return [p.x,p.z,q.id]}",art);await pg.wait_for_timeout(1500)
        o=ID[art]
        await pg.evaluate(f"()=>{{const A=__G.GAME.adminDo;A.season('{se}');A.hour({hr});for(let i=0;i<5;i++)A.stufe('{o[2]}',-1);for(let i=1;i<{st};i++)A.stufe('{o[2]}',1);"+(f"for(let i=0;i<6;i++)__G.GAME.buyTier('{T[art]}','{o[2]}')" if art in T else '')+"}")
        await cam(pg,o[0]+float(dx),o[1]+float(dz),float(y),float(e),float(k),ms=3200);p=f'/tmp/k_{PORT}_{n}.png';await pg.screenshot(path=p);im.append(p)
    print(pg.errs[:4],await pg.evaluate("()=>{const r=__G.WORLD.renderer.info.render;return [r.calls,r.triangles]}"))
    C=1 if len(im)<3 else 2;R=-(-len(im)//C);o=Image.new('RGB',(1000*C,464*R),'white')
    for i,p in enumerate(im):o.paste(Image.open(p).convert('RGB').resize((996,460),Image.LANCZOS),((i%C)*1000,(i//C)*464))
    o.save(sys.argv[1])
go(f)
