import asyncio, sys, json
sys.path.insert(0, '/home/claude/hof/test')
from chef_lib import *
async def main():
    async with async_playwright() as p:
        R = Run(); pg = await R.start(p, 390, 844)
        await pg.evaluate("localStorage.clear()"); await pg.reload(); await pg.wait_for_function('window.__hofOk===true', timeout=120000)
        await R.ev("()=>{window.__G.GAME.tipsOff(true);window.__G.WORLD.focus(6,4)}"); await pg.wait_for_timeout(2500)
        mk = await R.ev("()=>{const M=[...document.querySelectorAll('#marks .mk.rdy')].filter(e=>e.style.display!=='none');const m=M[0];if(!m)return null;const r=m.querySelector('.mk-c').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}")
        print('bereites Symbol bei', mk)
        q0 = await R.ev("()=>window.__G.GAME.queue.length")
        await pg.mouse.move(mk[0], mk[1]); await pg.mouse.down()
        for i in range(1, 13): await pg.mouse.move(mk[0] + 8 * i, mk[1] + 12 * i); await pg.wait_for_timeout(50)
        await pg.mouse.up(); await pg.wait_for_timeout(1200)
        q1 = await R.ev("()=>window.__G.GAME.queue.map(j=>j.id)"); st = await R.ev("()=>window.__G.UI.state")
        print('Schlange vorher', q0, 'nachher', q1, 'UI', st)
        # echter Tipp auf ein bereites Symbol muss weiter wirken
        await R.ev("()=>{window.__G.UI.closeCard();window.__G.WORLD.focus(6,4)}"); await pg.wait_for_timeout(2500)
        mk = await R.ev("()=>{const M=[...document.querySelectorAll('#marks .mk.rdy')].filter(e=>e.style.display!=='none');const m=M[0];if(!m)return null;const r=m.querySelector('.mk-c').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}")
        q0 = await R.ev("()=>window.__G.GAME.queue.length"); await pg.mouse.click(mk[0], mk[1]); await pg.wait_for_timeout(800)
        print('Tipp auf bereites Symbol: Schlange', q0, '→', await R.ev("()=>window.__G.GAME.queue.map(j=>j.id)"))
        await R.b.close()
asyncio.run(main())
