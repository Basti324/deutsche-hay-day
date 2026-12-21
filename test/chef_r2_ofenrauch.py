import asyncio, sys, json
sys.path.insert(0, '/home/claude/hof/test')
from chef_lib import *
async def main():
    async with async_playwright() as p:
        R = Run(); pg = await R.start(p, 1280, 720, touch=False, dsf=1)
        await R.ev("()=>{const G=window.__G;G.GAME.tipsOff(true);G.WORLD.setQuality('mittel');G.GAME.dev.setLevel(4);G.GAME.dev.give('weizen',6);G.UI.close()}")
        await pg.wait_for_timeout(500)
        for _ in range(5):
            if (await R.ev("()=>window.__G.UI.state"))['popup']: await pg.click('#pop [data-a="ok"]'); await pg.wait_for_timeout(300)
        await R.ev("()=>window.__G.GAME.enqueue('ofen','backen:brot')"); await R.waitq(120000)
        await R.ev("()=>{const D=window.__G.WORLD._dbg.CAM;D.td=D.def;window.__G.WORLD.focus(21,-5)}"); await pg.wait_for_timeout(3500)
        sm = await R.ev("()=>window.__G.WORLD._dbg.A.hof.smoke"); print(sm, 'puffs', await R.ev("()=>window.__G.WORLD._dbg.LT.puff.count"))
        s = [x for x in sm if x.get('id') == 'ofen'][0]
        q = await R.proj(s['x'], s['y'] + 1, s['z']); print(q)
        await pg.screenshot(path=SH + 'chef_r2_86_ofenrauch.png', clip={'x': max(0, q['x'] - 220), 'y': max(0, q['y'] - 200), 'width': 440, 'height': 380})
        await R.b.close()
asyncio.run(main())
