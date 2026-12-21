import asyncio, json, sys
sys.path.insert(0, '/home/claude/hof/test')
from chef_lib import *
async def main():
    async with async_playwright() as p:
        R = Run(); pg = await R.start(p, 1280, 720, touch=False, dsf=1)
        await R.ev("()=>{document.getElementById('tip-x').click();window.__G.WORLD.setQuality('mittel');window.__G.WORLD.focus(-4,-20)}")
        await pg.wait_for_timeout(4000)
        # Rauchquelle projizieren
        q = await R.proj(-6 + 0, 9.2, -16)
        sm = await R.ev("()=>window.__G.WORLD._dbg.A.hof.smoke")
        print('smoke', sm)
        s0 = sm[0]; q = await R.proj(s0['x'], s0['y'] + 1.5, s0['z']); print('proj', q, 'puffs', await R.ev("()=>window.__G.WORLD._dbg.LT.puff.count"))
        x, y = max(0, q['x'] - 160), max(0, q['y'] - 140)
        await pg.screenshot(path=SH + 'chef_r2_76_rauch_kotten.png', clip={'x': max(0,x-40), 'y': y, 'width': 400, 'height': 360})
        await R.ev("()=>{const C=window.__G.CORE,t=C.time();C.offset+=((22-t.h+24)%24)*60*1000}"); await pg.wait_for_timeout(4000)
        await pg.screenshot(path=SH + 'chef_r2_77_rauch_nacht.png', clip={'x': max(0,x-40), 'y': y, 'width': 400, 'height': 360})
        await R.b.close()
asyncio.run(main())
