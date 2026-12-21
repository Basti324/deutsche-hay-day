import asyncio, sys, json
sys.path.insert(0, '/home/claude/hof/test')
from chef_lib import *
OK = []
def ok(c, m):
    OK.append(bool(c)); print(('  OK  ' if c else '  XX  ') + m, flush=True)
CAMJ = "()=>{const D=window.__G.WORLD._dbg.CAM;return [+D.cx.toFixed(2),+D.cz.toFixed(2),+D.cd.toFixed(2)]}"
async def drag(pg, x, y, dx, dy):
    await pg.mouse.move(x, y); await pg.mouse.down()
    for i in range(1, 11): await pg.mouse.move(x + dx * i / 10, y + dy * i / 10); await pg.wait_for_timeout(40)
    await pg.mouse.up(); await pg.wait_for_timeout(1500)
async def main():
    async with async_playwright() as p:
        R = Run(); pg = await R.start(p, 390, 844)
        await pg.evaluate("localStorage.clear()"); await pg.reload(); await pg.wait_for_function('window.__hofOk===true', timeout=120000)
        await pg.wait_for_timeout(1500)
        # Tipp-× → Pause
        t0 = await R.vis('#tip'); await pg.click('#tip-x'); await pg.wait_for_timeout(1500); t1 = await R.vis('#tip')
        ok(t0 and not t0['hidden'] and (t1['hidden'] or t1['disp'] == 'none'), f"Heinz-Hinweis per × weg: {t1 and (t1['hidden'], t1['disp'])}")
        await pg.wait_for_timeout(4000); t2 = await R.vis('#tip'); ok(t2['hidden'] or t2['disp'] == 'none', 'bleibt nach 4 s weg (Pause)')
        # Ziehen nach Karte + Auftrag
        c0 = await R.ev(CAMJ)
        await R.tapobj('f1', 0.4); await pg.wait_for_timeout(800)
        b = await pg.query_selector('#card .cd-acts .btn-g'); await b.click(); await pg.wait_for_timeout(800)
        c1 = await R.ev(CAMJ); await drag(pg, 200, 500, -120, -200); c2 = await R.ev(CAMJ)
        ok(abs(c2[0] - c1[0]) + abs(c2[1] - c1[1]) > 2, f'Ziehen nach Karte + Auftrag: {c1} → {c2}')
        # Ziehen, das auf einem Hinweis-Symbol beginnt
        mk = await R.ev("()=>{const m=[...document.querySelectorAll('#marks .mk')].find(e=>e.style.display!=='none');if(!m)return null;const r=m.querySelector('.mk-c').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}")
        if mk:
            c3 = await R.ev(CAMJ); await drag(pg, mk[0], mk[1], 100, 150); c4 = await R.ev(CAMJ); st = await R.ev("()=>window.__G.UI.state")
            ok(abs(c4[0] - c3[0]) + abs(c4[1] - c3[1]) > 2 and not st['card'], f'Ziehen ab Hinweis-Symbol verschiebt Kamera {c3} → {c4}, keine Karte ({st["card"]})')
        # Mausrad-Zoom
        z0 = await R.ev(CAMJ); await pg.mouse.move(200, 450)
        for _ in range(5): await pg.mouse.wheel(0, 200); await pg.wait_for_timeout(80)
        await pg.wait_for_timeout(1500); z1 = await R.ev(CAMJ)
        for _ in range(12): await pg.mouse.wheel(0, -300); await pg.wait_for_timeout(60)
        await pg.wait_for_timeout(1500); z2 = await R.ev(CAMJ); lim = await R.ev("()=>{const D=window.__G.WORLD._dbg.CAM;return [D.min,D.max]}")
        ok(z1[2] > z0[2] and z2[2] < z1[2] and z2[2] >= lim[0] - .01, f'Mausrad: {z0[2]} → raus {z1[2]} → rein {z2[2]} (Grenzen {lim})')
        # Kartenrand
        await R.ev("()=>window.__G.WORLD.focus(-100,-100)"); await pg.wait_for_timeout(2500); e = await R.ev(CAMJ); ok(e[0] >= -33.1 and e[1] >= -33.1, f'Grenze am Kartenrand: {e}')
        await R.waitq()
        # Menü: Tipps aus
        await R.ev("()=>window.__G.UI.open('menu')"); await pg.wait_for_timeout(600)
        tg = await R.ev("()=>[...document.querySelectorAll('#wins .tgl')].map(b=>b.textContent.trim())"); print('   Schalter im Menü', tg)
        await R.shot('r2_87_menu')
        await R.ev("()=>window.__G.UI.close()")
        # G2: Melken nachts gesperrt
        await R.ev("()=>{const G=window.__G.GAME;G.dev.setLevel(2)}"); await pg.wait_for_timeout(500)
        for _ in range(3):
            if (await R.ev("()=>window.__G.UI.state"))['popup']: await pg.click('#pop [data-a=\"ok\"]'); await pg.wait_for_timeout(300)
        await R.ev("()=>{const C=window.__G.CORE,t=C.time();C.offset+=((23-t.h+24)%24)*60000}"); await pg.wait_for_timeout(1500)
        r = await R.ev("()=>({e:window.__G.GAME.enqueue('kuehe','melken',{silent:true}),m:window.__G.GAME.marker('kuehe'),c:window.__G.GAME.card('kuehe').status})"); print('   Kühe nachts', json.dumps(r, ensure_ascii=False))
        ok(not r['e']['ok'] and r['m']['icon'] == 'zzz', 'Melken nachts gesperrt, Symbol zzz')
        # G4: Wald speichern
        await R.ev("()=>{const C=window.__G.CORE,t=C.time();C.offset+=((10-t.h+24)%24)*60000}")
        await R.ev("()=>window.__G.GAME.enqueue('weg:hof-wald','reisen')"); await R.waitq(); await pg.wait_for_timeout(5000)
        await R.ev("()=>window.__G.GAME.dev.save()")
        await pg.reload(); await pg.wait_for_function('window.__hofOk===true', timeout=120000); await pg.wait_for_timeout(2500)
        a = await R.ev("()=>({w:window.__G.WORLD.area,c:window.__G.CHARS.avatarPos().area})"); ok(a['w'] == 'wald' and a['c'] == 'wald', 'nach Neuladen im Wald: ' + json.dumps(a))
        await R.shot('r2_88_neuladen_wald')
        print('ERRS', json.dumps(R.errs[:10], ensure_ascii=False)); print(f'Ergebnis {sum(OK)}/{len(OK)}')
        await R.b.close()
asyncio.run(main())
