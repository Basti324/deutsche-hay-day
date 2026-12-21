import asyncio, sys, json
sys.path.insert(0, '/home/claude/hof/test')
from chef_lib import *
GOTO = """([day,h])=>{const C=window.__G.CORE,t=C.time();const target=(334+day)*1440+h*60;C.offset+=(target-t.abs)*1000/C.SPEED;return C.time().label}"""
async def main():
    async with async_playwright() as p:
        R = Run(); pg = await R.start(p, 390, 844, dsf=2)
        await pg.evaluate("localStorage.clear()"); await pg.reload(); await pg.wait_for_function('window.__hofOk===true', timeout=120000)
        await R.ev("()=>{const G=window.__G;G.GAME.tipsOff(true);G.WORLD.setQuality('mittel');G.GAME.dev.setLevel(6);G.GAME.dev.give('apfel',6);G.GAME.dev.give('ei',6);G.GAME.dev.give('weizen',9);G.GAME.dev.give('kartoffel',4)}")
        await pg.wait_for_timeout(800)
        for _ in range(6):
            if (await R.ev("()=>window.__G.UI.state"))['popup']: await pg.click('#pop [data-a="ok"]'); await pg.wait_for_timeout(300)
        print(await R.ev(GOTO, [1, 10.5]))
        await R.ev("()=>{const G=window.__G.GAME;G.stallPut(0,'apfel',3,3);G.stallPut(1,'ei',4,5);G.stallPut(2,'weizen',5,3);G.stallPut(3,'kartoffel',4,4)}")
        async def at(x, z, name, zoom='def', wait=3500):
            await R.ev(f"()=>{{const W=window.__G.WORLD,D=W._dbg.CAM;D.td=D.{zoom};W.focus({x},{z})}}"); await pg.wait_for_timeout(wait); await R.shot(name)
        await at(5, 22.5, 'r2_80_stand_ware')
        await at(5, 22.5, 'r2_81_stand_ware_nah', 'min')
        await R.ev("()=>{window.__G.GAME.enqueue('ofen','backen:brot')}"); await R.waitq(120000)
        await at(20, -3, 'r2_82_backhaus_rauch', 'def', 4000)
        await at(-4, -16, 'r2_83_kotten_rauch', 'def', 3000)
        print(await R.ev(GOTO, [1, 23.0]))
        await R.ev("()=>{const G=window.__G,t=G.CORE.time();for(let i=0;i<900;i++){G.GAME.update(.05,t);G.CHARS.update(.05,t)}}")
        await at(-15, 9, 'r2_84_kuehe_nacht', 'def', 3500)
        await at(-15, 6, 'r2_85_kuehe_nacht_nah', 'min', 3500)
        print('kuehe', json.dumps(await R.ev("()=>{const d=window.__G.CHARS.debug();return d.cows||d.animals||Object.keys(d)}"))[:600])
        print('ERRS', json.dumps(R.errs[:10], ensure_ascii=False))
        await R.b.close()
asyncio.run(main())
