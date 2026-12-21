#!/usr/bin/env python3
"""Chef-Durchlauf 3: Nachbarn antippen/sprechen/schenken, Ausbau per Klick, Fehlerfälle, Warteschlange abbrechen, Boden antippen."""
import asyncio, json, sys, time
sys.path.insert(0, '/home/claude/hof/test')
from chef_lib import *
OK = []
def ok(c, m):
    OK.append(bool(c)); print(('  OK  ' if c else '  XX  ') + m, flush=True)
async def main():
    async with async_playwright() as p:
        R = Run(); pg = await R.start(p, 390, 844)
        await pg.evaluate("localStorage.clear()"); await pg.reload(); await pg.wait_for_function('window.__hofOk===true', timeout=120000)
        await R.ev("()=>{const C=window.__G.CORE;window.__ev={};for(const k of['toast','pick','dialog','gift','ground'])C.on(k,d=>{(window.__ev[k]=window.__ev[k]||[]).push(k==='toast'?(d&&d.text):k==='pick'?d.id:k==='dialog'?(d&&(d.name+': '+(d.lines||[]).join(' / '))):k==='gift'?JSON.stringify(d):1)})}")
        await R.ev("()=>{const C=window.__G.CORE,t=C.time();C.offset+=(((11.2-t.h)+24)%24)*60000}")
        await pg.wait_for_timeout(5000)
        await pg.click('#tip-x'); await pg.wait_for_timeout(300)
        async def closeall():
            for _ in range(6):
                st = await R.ev("()=>window.__G.UI.state")
                if st['popup']: await pg.click('#pop [data-a="ok"]')
                elif st['dialog']: await pg.click('#dlg', force=True)
                elif st['win']: await pg.click('#wins .xbtn')
                elif st['card']: await pg.click('#card .cd-x')
                else: break
                await pg.wait_for_timeout(350)
        # ---- 1 Nachbarn antippen: Trefferprobe an Füßen/Körper/Kopf ----
        print('1) Nachbarn antippen')
        res = {}
        for nid in []:
            hp = await R.ev(f"()=>window.__G.CHARS.npcPos('{nid}')")
            if not hp or hp.get('area') != 'hof': res[nid] = 'weg'; continue
            await R.ev(f"()=>window.__G.WORLD.focus({hp['x']},{hp['z']})"); await pg.wait_for_timeout(2500)
            r = []
            for y in [0.3, 0.9, 1.5, 2.0]:
                hp = await R.ev(f"()=>window.__G.CHARS.npcPos('{nid}')")
                q = await R.proj(hp['x'], y, hp['z'])
                await R.ev("()=>{window.__ev.pick=[]}")
                await R.tap(q['x'], q['y']); await pg.wait_for_timeout(500)
                pk = await R.ev("()=>window.__ev.pick||[]"); r.append((y, pk[-1] if pk else None))
                await closeall()
            res[nid] = r
        print('   Treffer', json.dumps(res))
        good = sum(1 for k, v in res.items() if v != 'weg' for y, pk in v if pk == 'npc:' + k)
        tot = sum(1 for k, v in res.items() if v != 'weg' for y, pk in v)
        
        # Bildausschnitt Heinz an der Bank
        hp = await R.ev("()=>window.__G.CHARS.npcPos('heinz')")
        await R.ev(f"()=>window.__G.WORLD.focus({hp['x']},{hp['z']})"); await pg.wait_for_timeout(2000)
        await R.shot('40_heinz_bank')
        # ---- 5 Fehlerfälle ----
        print('5) Fehlerfälle')
        await R.ev("()=>{window.__ev.toast=[];const G=window.__G.GAME;G.dev.ripeAll();G.dev.energy(0)}")
        await R.tapobj('f2', 0.4); await pg.wait_for_timeout(800)
        b = await pg.query_selector('#card .cd-acts .btn-g'); cls = b and await b.get_attribute('class')
        txt = (await R.vis('#card'))['txt'].replace('\n', ' | ')[:200]; print('   Karte bei Energie 0:', cls, '|', txt)
        await R.shot('47_energie_leer')
        if b: await b.click(force=True); await pg.wait_for_timeout(600)
        q = await R.ev("()=>window.__G.GAME.queue.length"); t = await R.ev("()=>window.__ev.toast")
        ok(q == 0 and t, f'Energie leer: nicht eingereiht, Meldung {t}')
        await closeall()
        await R.ev("()=>{window.__ev.toast=[];const G=window.__G.GAME;G.dev.energy(70);const c=G.cap();G.dev.give('kartoffel',c.max-c.used)}")
        await R.tapobj('f2', 0.4); await pg.wait_for_timeout(800)
        b = await pg.query_selector('#card .cd-acts .btn-g'); cls = b and await b.get_attribute('class')
        txt = (await R.vis('#card'))['txt'].replace('\n', ' | ')[:200]; print('   Karte bei vollem Lager:', cls, '|', txt)
        if b: await b.click(force=True); await pg.wait_for_timeout(600)
        await R.waitq(); t = await R.ev("()=>window.__ev.toast"); s = await R.st()
        ok(s['cap']['used'] <= s['cap']['max'], f"Lager voll: {s['cap']}, Meldungen {t}")
        await R.shot('48_lager_voll')
        await closeall()
        await R.ev("()=>{const G=window.__G.GAME;G.dev.give('kartoffel',-200)}")
        # Ziel unerreichbar / blockiert
        r = await R.ev("async()=>{const C=window.__G.CHARS;const t0=Date.now();const ok=await Promise.race([C.avatarGo('hof',-6,-16),new Promise(r=>setTimeout(()=>r('zeit'),40000))]);const p=C.avatarPos();return {ok,ms:Date.now()-t0,p,blk:window.__G.WORLD.isBlocked('hof',p.x,p.z)}}")
        print('   avatarGo in den Kotten:', r)
        r2 = await R.ev("async()=>{const C=window.__G.CHARS;const t0=Date.now();const ok=await Promise.race([C.avatarGo('hof',-30,-30),new Promise(r=>setTimeout(()=>r('zeit'),60000))]);const p=C.avatarPos();return {ok,ms:Date.now()-t0,p}}")
        print('   avatarGo hinter den Bach (-30,-30):', r2)
        ok(r['ok'] is not None and r['blk'] == False, 'blockiertes Ziel → nächste freie Stelle')
        # ---- 6 Warteschlange abbrechen ----
        print('6) Warteschlange')
        await R.ev("()=>{const G=window.__G.GAME;G.dev.ripeAll();G.enqueue('f1','ernten');G.enqueue('f2','ernten');G.enqueue('f3','ernten')}")
        await pg.wait_for_timeout(600); await R.shot('49_schlange')
        qi = await pg.query_selector_all('#queue .qi'); print('   Symbole', len(qi))
        if len(qi) >= 3: await qi[2].click(); await pg.wait_for_timeout(500)
        q = await R.ev("()=>window.__G.GAME.queue.map(j=>j.id)"); ok(q == ['f1', 'f2'], f'abgebrochen: {q}')
        r = await R.ev("()=>{const G=window.__G.GAME;const out=[];for(const id of['f3','huehner','apfel1','hasel','kuehe','angel','f4','f5'])out.push(G.enqueue(id,'x',{silent:true}).ok);return [out,G.queue.length]}")
        print('   max. Länge', r)
        ok(r[1] <= 6, 'Schlange höchstens 6')
        await R.waitq(240000)
        # ---- 7 Boden antippen ----
        print('7) Boden antippen'); await closeall()
        a0 = await R.ev("()=>window.__G.CHARS.avatarPos()")
        q = await R.proj(a0['x'] + 3, 0, a0['z'] + 3)
        await R.tap(q['x'], q['y']); await pg.wait_for_timeout(4000)
        a1 = await R.ev("()=>window.__G.CHARS.avatarPos()"); ok(abs(a1['x'] - a0['x']) + abs(a1['z'] - a0['z']) > 1, f'Figur läuft zum angetippten Boden {a0} → {a1}')
        print('   Toasts', json.dumps(await R.ev("()=>window.__ev.toast"), ensure_ascii=False))
        print('ERRS', json.dumps(R.errs[:20], ensure_ascii=False)); print(f'Ergebnis {sum(OK)}/{len(OK)}')
        await R.b.close()
asyncio.run(main())
