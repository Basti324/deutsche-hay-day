#!/usr/bin/env python3
"""Chef: Nahaufnahmen (max. Zoom) – Kotten, Hühner, Stand mit Ware und Kunde, Wegweiser, Wald-Pilze, Backhaus mit Rauch."""
import asyncio, json, sys
sys.path.insert(0, '/home/claude/hof/test')
from chef_lib import *
GOTO = """([day,h])=>{const C=window.__G.CORE,t=C.time();const target=(334+day)*1440+h*60;C.offset+=(target-t.abs)*1000/C.SPEED;return C.time().label}"""
async def main():
    async with async_playwright() as p:
        R = Run(); pg = await R.start(p, 390, 844, dsf=2)
        await pg.evaluate("localStorage.clear()"); await pg.reload(); await pg.wait_for_function('window.__hofOk===true', timeout=120000)
        await R.ev("()=>{document.getElementById('tip-x').click();const G=window.__G;G.WORLD.setQuality('mittel');G.GAME.dev.setLevel(6);G.GAME.dev.give('apfel',6);G.GAME.dev.give('ei',6);G.GAME.dev.give('weizen',6)}")
        await pg.wait_for_timeout(800)
        for _ in range(6):
            if (await R.ev("()=>window.__G.UI.state"))['popup']: await pg.click('#pop [data-a="ok"]'); await pg.wait_for_timeout(300)
        await R.ev("()=>{document.getElementById('tip-x').click()}")
        await R.ev(GOTO, [1, 10.5])
        async def at(x, z, name, wait=3500):
            await R.ev(f"()=>{{const W=window.__G.WORLD,D=W._dbg.CAM;D.td=D.min;W.focus({x},{z})}}"); await pg.wait_for_timeout(wait); await R.shot(name)
        await at(-6, -13, '70_kotten_tag')
        await at(-15, -3, '71_huehner_tag')
        await R.ev("()=>{const G=window.__G.GAME;G.stallPut(0,'apfel',3,3);G.stallPut(1,'ei',4,5);G.stallPut(2,'weizen',5,3);G.dev.sellAll()}")
        await at(5, 23, '72_stand', 6000)
        await at(2.5, -29, '73_wegweiser')
        await R.ev("()=>{const G=window.__G.GAME;G.enqueue('ofen','backen:brot')}")
        await R.waitq(120000)
        await at(20, -4, '74_backhaus_rauch', 4000)
        await R.ev("()=>{window.__G.UI.close();window.__G.UI.closeCard()}")
        await R.ev("()=>{window.__G.WORLD.showArea('wald',212,16)}"); await at(212, 14, '75_wald_pilze')
        print('ERRS', json.dumps(R.errs[:20], ensure_ascii=False))
        await R.b.close()
asyncio.run(main())
