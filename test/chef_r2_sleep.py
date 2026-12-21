import asyncio, sys, json
sys.path.insert(0, '/home/claude/hof/test')
from chef_lib import *
async def main():
    async with async_playwright() as p:
        R = Run(); pg = await R.start(p, 390, 844, dsf=2)
        await R.ev("()=>{const G=window.__G;document.getElementById('tip-x').click();G.WORLD.setQuality('mittel');G.GAME.dev.setLevel(3);G.UI.close()}")
        await pg.wait_for_timeout(600)
        for _ in range(4):
            if (await R.ev("()=>window.__G.UI.state"))['popup']: await pg.click('#pop [data-a="ok"]'); await pg.wait_for_timeout(300)
        await R.ev("()=>{const C=window.__G.CORE,t=C.time();C.offset+=((22.5-t.h+24)%24)*60*1000}")
        # Simulation vorspulen: 40 s Figurenzeit
        await R.ev("()=>{const G=window.__G,t=G.CORE.time();for(let i=0;i<800;i++){G.GAME.update(.05,t);G.CHARS.update(.05,t)}const D=G.WORLD._dbg.CAM;D.td=D.min;G.WORLD.focus(-15,4)}")
        await pg.wait_for_timeout(3500); await R.shot('r2_79_tiere_schlafen')
        print(json.dumps(await R.ev("()=>window.__G.CHARS.debug().npcs")), await R.ev("()=>JSON.stringify(window.__G.GAME.marker('kuehe'))"), await R.ev("()=>JSON.stringify(window.__G.GAME.marker('huehner'))"))
        await R.b.close()
asyncio.run(main())
