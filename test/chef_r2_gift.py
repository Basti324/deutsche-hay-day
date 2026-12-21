import asyncio, sys
sys.path.insert(0, '/home/claude/hof/test')
from chef_lib import *
async def main():
    async with async_playwright() as p:
        R = Run(); pg = await R.start(p, 390, 844, dsf=3)
        await R.ev("()=>{window.__G.WORLD.setQuality('niedrig');window.__G.UI.open('gift',{id:'npc:heinz',key:'schenken',likes:['kartoffel','holz']})}")
        await pg.wait_for_timeout(1200)
        b = await R.vis('#wins .win'); print(b)
        await pg.screenshot(path=SH + 'chef_r2_78_geschenk_kopf.png', clip={'x': b['x'], 'y': b['y'], 'width': b['w'], 'height': 200})
        print(await R.ev("()=>document.querySelector('#wins .wh').innerHTML.slice(0,400)"))
        await R.b.close()
asyncio.run(main())
