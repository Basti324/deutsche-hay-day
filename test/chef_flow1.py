#!/usr/bin/env python3
"""Chef-Durchlauf 1: Start, Heinz-Hinweis, Weizenfeld per Tippen, Karte, Warteschlange, Weg prüfen, Ernte."""
import asyncio, json, sys
sys.path.insert(0, '/home/claude/hof/test')
from chef_lib import *
TRACK = """async(ms)=>{const G=window.__G;const out=[];const t0=Date.now();
 while(Date.now()-t0<ms){const p=G.CHARS.avatarPos();if(p)out.push([+p.x.toFixed(2),+p.z.toFixed(2),p.area,G.WORLD.isBlocked(p.area,p.x,p.z)?1:0,(G.GAME.queue[0]||{}).state||'-']);
  if(!G.GAME.queue.length)break;await new Promise(r=>setTimeout(r,120))}return out}"""
async def main():
    async with async_playwright() as p:
        R = Run(); pg = await R.start(p, 390, 844)
        await pg.evaluate("localStorage.clear()")
        await pg.reload(); await pg.wait_for_function('window.__hofOk===true', timeout=120000)
        await pg.wait_for_timeout(2500)
        await R.shot('01_start')
        tip = await R.vis('#tip'); print('TIP', json.dumps(tip, ensure_ascii=False))
        print('STATS start', json.dumps(await R.stats()))
        s0 = await R.st(); print('S0', json.dumps(s0, ensure_ascii=False))
        av = await R.ev("()=>window.__G.CHARS.avatarPos()"); print('avatar', av)
        # Weizenfeld antippen (Feldmitte)
        pt = await R.tapobj('f1', 0.4); print('tap f1 at', pt)
        await pg.wait_for_timeout(900)
        card = await R.vis('#card'); print('CARD', json.dumps(card, ensure_ascii=False))
        await R.shot('02_karte')
        hl = await R.ev("()=>window.__G.UI.state"); print('UI', hl)
        btn = await pg.query_selector('#card .btn-g[data-ai="0"]')
        if btn:
            await btn.click()
        await pg.wait_for_timeout(500)
        print('Q', await R.ev("()=>window.__G.GAME.queue.map(j=>j.label+':'+j.state)"))
        await pg.wait_for_timeout(1500)
        await R.shot('03_laeuft')
        tr = await R.ev(TRACK, 90000)
        bl = [x for x in tr if x[3]]
        print('Weg-Proben', len(tr), 'davon in gesperrten Zellen', len(bl), bl[:10])
        print('Weg (jede 4.)', tr[::4][:40])
        s1 = await R.st(); print('S1', json.dumps(s1, ensure_ascii=False))
        await pg.wait_for_timeout(1200)
        await R.shot('04_geerntet')
        print('STATS', json.dumps(await R.stats()))
        print('ERRS', json.dumps(R.errs[:20], ensure_ascii=False)); print('FAILED', R.failed)
        await R.b.close()
asyncio.run(main())
