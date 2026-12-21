#!/usr/bin/env python3
"""Chef: Leistungs-Grenzfälle (Sommer/Winter, Zoom ganz raus, Wald, 1280x720 und 390x844, Stufe hoch) + Schatten-Updates im Leerlauf."""
import asyncio, json, sys
sys.path.insert(0, '/home/claude/hof/test')
from chef_lib import *
GOTO = """([day,h])=>{const C=window.__G.CORE,t=C.time();const target=(334+day)*1440+h*60;C.offset+=(target-t.abs)*1000/C.SPEED;return C.time().label+' '+C.time().dateLabel}"""
async def main():
    async with async_playwright() as p:
        R = Run()
        for (w, h, touch) in [(1280, 720, False), (390, 844, True)]:
            pg = await R.start(p, w, h, touch=touch)
            await pg.evaluate("localStorage.clear()"); await pg.reload(); await pg.wait_for_function('window.__hofOk===true', timeout=120000)
            await R.ev("()=>{document.getElementById('tip-x').click();const G=window.__G;G.GAME.dev.setLevel(10);G.WORLD.setQuality('hoch');const sm=G.WORLD.renderer.shadowMap,o=sm.render.bind(sm);window.__shN=0;sm.render=(a,b,c)=>{if(sm.enabled&&(sm.needsUpdate||sm.autoUpdate))window.__shN++;o(a,b,c)}}")
            await pg.wait_for_timeout(1000)
            for _ in range(4):
                if (await R.ev("()=>window.__G.UI.state"))['popup']: await pg.click('#pop [data-a="ok"]'); await pg.wait_for_timeout(300)
            res = []
            for season, day in [('Winter', 1), ('Sommer', 212), ('Herbst', 300)]:
                await R.ev(GOTO, [day, 11.0])
                for zoom in ['def', 'max']:
                    for area in ['hof', 'wald']:
                        await R.ev(f"()=>{{const W=window.__G.WORLD,D=W._dbg.CAM;if(W.area!=='{area}')W.showArea('{area}');D.td=D.{zoom};D.cd=D.{zoom}}}")
                        await pg.wait_for_timeout(2500)
                        s = await R.stats(); res.append((season, zoom, area, s['calls'], s['tris'], s['shadowCalls'], s['shadowTris']))
            await R.ev("()=>{const W=window.__G.WORLD,D=W._dbg.CAM;W.showArea('hof');D.td=D.def}")
            for r in res: print(f'  {w}x{h} hoch {r[0]:7s} zoom={r[1]} {r[2]:4s}: calls {r[3]:3d} tris {r[4]:7d} | Schatten calls {r[5]} tris {r[6]}')
            await pg.wait_for_timeout(6000); await R.ev("()=>{window.__shN=0;window.__fr=0;const W=window.__G.WORLD,o=W.render;W.render=()=>{window.__fr++;o()}}")
            await pg.wait_for_timeout(20000)
            print(f'  {w}x{h}: Leerlauf 20 s: Bilder {await R.ev("()=>window.__fr")}, Schattenkarten-Updates {await R.ev("()=>window.__shN")}')
            await R.ctx.close()
        await R.b.close()
asyncio.run(main())
