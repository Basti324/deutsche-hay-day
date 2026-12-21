#!/usr/bin/env python3
"""Chef-Durchlauf 2: kompletter Spielablauf per Klicks (Handy 390x844)."""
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
        await R.ev("()=>{const C=window.__G.CORE;window.__ev={};for(const k of['levelup','toast','stall:sold','fish:start','dialog','obj','gift','travel','job:start','job:done','panel','ground','pick'])C.on(k,d=>{(window.__ev[k]=window.__ev[k]||[]).push(k==='toast'?(d&&d.text):k==='pick'?d.id:k==='dialog'?(d&&d.name):1)})}")
        await pg.wait_for_timeout(1500)
        T0 = time.time()
        async def bring(oid, y=0.3):
            # Runde 2: Kamera per WORLD.focus auf das Ziel (Kamera ist näher), danach prüfen, ob es frei im Bild liegt
            await R.ev(f"()=>{{const o=window.__G.LAYOUT.byId['{oid}'];window.__G.WORLD.focus(o.x,o.z)}}"); await pg.wait_for_timeout(2200)
            return await R.objxy(oid, y)
        async def cardact(oid, idx=0, label=None):
            await bring(oid); await R.tapobj(oid, 0.4); await pg.wait_for_timeout(900)
            c = await R.vis('#card')
            if not c or c['hidden']: print('    Karte nicht offen für', oid, await R.ev("()=>window.__G.UI.state")); return None
            sel = '#card .cd-acts .btn-g'
            btns = await pg.query_selector_all(sel)
            labs = [await b.inner_text() for b in btns]
            print('    Karte', oid, '|', c['txt'].split('\n')[0], '| Knöpfe:', labs)
            if label:
                for b, l in zip(btns, labs):
                    if label in l: await b.click(); return l
            if btns: await btns[idx].click(); return labs[idx]
        # ---------- 0 Ziehen und Zoomen ----------
        c0 = await R.ev("()=>{const D=window.__G.WORLD._dbg.CAM;return [D.cx,D.cz,D.cd]}")
        await pg.mouse.move(195, 560); await pg.mouse.down()
        for i in range(1, 11): await pg.mouse.move(195 - 15 * i, 560 - 20 * i); await pg.wait_for_timeout(40)
        await pg.mouse.up(); await pg.wait_for_timeout(1500)
        c1 = await R.ev("()=>{const D=window.__G.WORLD._dbg.CAM;return [D.cx,D.cz,D.cd]}")
        ok(abs(c1[0]-c0[0])+abs(c1[1]-c0[1]) > 2, f'Ziehen verschiebt die Kamera {c0[:2]} → {c1[:2]}')
        # nach Karte + Auftrag erneut ziehen (Hinweis Figuren-Team)
        await R.tapobj('f1', 0.4) if (await R.objxy('f1'))['on'] else None
        await pg.wait_for_timeout(600)
        await R.ev("()=>{window.__G.UI.closeCard()}")
        # ---------- 1 Ernte ----------
        print('1) Weizen ernten'); s0 = await R.st()
        await cardact('f1'); await R.waitq(); s1 = await R.st()
        ok(s1['inv'].get('weizen', 0) > s0['inv'].get('weizen', 0) and s1['energy'] < s0['energy'] and s1['xp'] > s0['xp'], f"Weizen {s0['inv'].get('weizen')}→{s1['inv'].get('weizen')}, Energie {s0['energy']}→{s1['energy']}, XP {s0['xp']}→{s1['xp']}")
        # ---------- 2 Eier ----------
        print('2) Eier'); v = await R.ev("()=>window.__G.GAME.view('huehner')"); print('    view', v)
        await cardact('huehner'); await pg.wait_for_timeout(300); await R.shot('r2_10_huehner_laufen'); await R.waitq(); s2 = await R.st()
        ok(s2['inv'].get('ei', 0) > s1['inv'].get('ei', 0), f"Eier {s1['inv'].get('ei')}→{s2['inv'].get('ei')}")
        await R.shot('r2_11_huehner')
        # ---------- 3 Apfelbaum ----------
        print('3) Apfelbaum'); v = await R.ev("()=>window.__G.GAME.view('apfel1')"); print('    view', v)
        if not v.get('ripe'):
            await R.ev("()=>{window.__G.GAME.dev.ripeAll()}")
        await cardact('apfel1'); await R.waitq(); s3 = await R.st()
        ok(s3['inv'].get('apfel', 0) > s2['inv'].get('apfel', 0), f"Äpfel {s2['inv'].get('apfel',0)}→{s3['inv'].get('apfel',0)}")
        await R.shot('r2_12_apfel')
        # ---------- 4 Auftrag ----------
        print('4) Auftrag liefern')
        await R.ev("()=>window.__G.GAME.dev.give('weizen',10)")
        await pg.click('#dock [data-dock="auftraege"]'); await pg.wait_for_timeout(800); await R.shot('r2_13_auftraege')
        w = await R.vis('#wins'); print('    Fenster', (w or {}).get('txt', '')[:300].replace('\n', ' | '))
        b = await pg.query_selector('#wins .btn-g[data-a="deliver"]:not(.off)')
        c0 = (await R.st())['coins']
        if b: await b.click(); await pg.wait_for_timeout(800)
        c1 = (await R.st())['coins']; ok(b is not None and c1 > c0, f'geliefert per Klick, Taler {c0}→{c1}')
        await pg.wait_for_timeout(500); pop = await R.vis('#pop'); print('    Popup', pop and pop['hidden'], (pop or {}).get('txt', '')[:200].replace('\n', ' | '))
        await R.shot('r2_14_nach_lieferung')
        # Fenster schließen / Level-up bestätigen
        for _ in range(3):
            st = await R.ev("()=>window.__G.UI.state")
            if st['popup']:
                await R.shot('r2_15_levelup'); await pg.click('#pop [data-a="ok"]'); await pg.wait_for_timeout(600)
            elif st['win']:
                await pg.click('#wins .xbtn'); await pg.wait_for_timeout(500)
        lu = await R.ev("()=>(window.__ev.levelup||[]).length"); ok(lu >= 1, f'Level-up-Ereignisse: {lu}')
        # ---------- 5 Stand ----------
        print('5) Verkaufsstand')
        await pg.click('#dock [data-dock="stand"]'); await pg.wait_for_timeout(800); await R.shot('r2_16_stand')
        await pg.click('#wins .slot.free'); await pg.wait_for_timeout(700)
        it = await pg.query_selector('#wins .sl-it[data-k="ei"]')
        if it: await it.click(); await pg.wait_for_timeout(400)
        await R.shot('r2_17_verkaufen')
        await pg.click('#wins [data-a="put"]'); await pg.wait_for_timeout(700)
        sl = await R.ev("()=>window.__G.GAME.stall().slots[0]"); print('    Platz 0', sl)
        ok(sl and sl.get('item') == 'ei', 'Eier auf dem Stand')
        await pg.click('#wins .xbtn'); await pg.wait_for_timeout(300)
        # Zeit vorspulen
        left = (sl or {}).get('left') or 400
        await R.ev(f"()=>{{window.__G.CORE.offset+={(left+2)*1000}}}"); await pg.wait_for_timeout(2500)
        await R.bring if False else None
        q = await bring('stand'); await pg.wait_for_timeout(2500); await R.shot('r2_18_stand_verkauft_welt')
        sold = await R.ev("()=>({s:window.__G.GAME.stall().slots[0].sold,e:(window.__ev['stall:sold']||[]).length})"); ok(sold['s'] and sold['e'] >= 1, 'verkauft: ' + json.dumps(sold))
        await pg.click('#dock [data-dock="stand"]'); await pg.wait_for_timeout(800)
        c0 = (await R.st())['coins']; b = await pg.query_selector('#wins [data-a="collect"]')
        if b: await b.click(); await pg.wait_for_timeout(600)
        c1 = (await R.st())['coins']; ok(c1 > c0, f'eingesammelt: Taler {c0}→{c1}')
        await pg.click('#wins .xbtn'); await pg.wait_for_timeout(300)
        # ---------- 6 Nachbar ----------
        print('6) Nachbar ansprechen und beschenken')
        await R.ev("()=>{const C=window.__G.CORE,t=C.time();C.offset+=(((11.2-t.h)+24)%24)*60000}"); await pg.wait_for_timeout(6000)
        npcs = await R.ev("()=>window.__G.GAME.npcs().map(n=>[n.id,n.doing||n.status,JSON.stringify(window.__G.CHARS.npcPos(n.id))])"); print('    Nachbarn', npcs)
        hp = await R.ev("()=>window.__G.CHARS.npcPos('heinz')")
        if hp:
            await R.ev(f"()=>window.__G.WORLD.focus({hp['x']},{hp['z']})"); await pg.wait_for_timeout(2500)
            hp = await R.ev("()=>window.__G.CHARS.npcPos('heinz')")
            q = await R.proj(hp['x'], 1.4, hp['z']); await R.tap(q['x'], q['y']); await pg.wait_for_timeout(900)
            st = await R.ev("()=>window.__G.UI.state"); print('    UI nach Tippen auf Heinz', st)
            ok(st['card'] == 'npc:heinz', 'Nachbar-Karte offen')
            await R.shot('r2_19_heinz_karte')
            b = await pg.query_selector('#card .cd-acts .btn-g'); 
            if b: await b.click()
            await R.waitq(); await pg.wait_for_timeout(800)
            st = await R.ev("()=>window.__G.UI.state"); ok(st['dialog'], 'Gesprächsfenster offen'); await R.shot('r2_20_gespraech')
            for _ in range(12):
                st = await R.ev("()=>window.__G.UI.state")
                if not st['dialog']: break
                await pg.click('#dlg', force=True); await pg.wait_for_timeout(350)
            # Schenken
            hp = await R.ev("()=>window.__G.CHARS.npcPos('heinz')"); await R.ev(f"()=>window.__G.WORLD.focus({hp['x']},{hp['z']})"); await pg.wait_for_timeout(2200)
            hp = await R.ev("()=>window.__G.CHARS.npcPos('heinz')"); q = await R.proj(hp['x'], 1.4, hp['z']); await R.tap(q['x'], q['y']); await pg.wait_for_timeout(900)
            bs = await pg.query_selector_all('#card .cd-acts .btn-g')
            if len(bs) > 1: await bs[1].click(); await pg.wait_for_timeout(700)
            await R.shot('r2_21_geschenk_wahl')
            h0 = await R.ev("()=>window.__G.GAME.npcs().find(n=>n.id==='heinz').hearts")
            g = await pg.query_selector('#wins [data-a="give"]')
            if g: await g.click()
            await R.waitq(); await pg.wait_for_timeout(800)
            h1 = await R.ev("()=>{const n=window.__G.GAME.npcs().find(n=>n.id==='heinz');return [n.hearts,window.__G.GAME.S.npc&&JSON.stringify(window.__G.GAME.S.npc.heinz)]}")
            print('    Herzen', h0, '→', h1)
            ok((await R.ev("()=>(window.__ev.dialog||[]).length")) >= 2, 'Geschenk-Reaktion als Dialog')
            await R.shot('r2_22_geschenk_dialog')
            for _ in range(15):
                st = await R.ev("()=>window.__G.UI.state")
                if st['dialog']: await pg.click('#dlg', force=True); await pg.wait_for_timeout(350)
                elif st['popup']: await R.shot('r2_23_popup_geschenk'); await pg.click('#pop [data-a="ok"]'); await pg.wait_for_timeout(500)
                else: break
        # ---------- 7 Ausbau ----------
        print('7) Ausbau Weizenfeld')
        for i in range(3):
            await R.ev("()=>window.__G.GAME.dev.ripeAll()"); await R.ev("()=>window.__G.GAME.enqueue('f1','ernten')"); await R.waitq()
        await R.ev("()=>window.__G.GAME.dev.coins(500)")
        await bring('f1'); await R.tapobj('f1', 0.4); await pg.wait_for_timeout(900)
        up = await pg.query_selector('#card [data-up]'); cls = up and await up.get_attribute('class'); print('    Ausbau-Knopf', cls)
        if up: await up.click(); await pg.wait_for_timeout(700)
        stars = await R.ev("()=>window.__G.GAME.card('f1').stars"); ok(stars == 2, f'Weizenfeld Stufe {stars}')
        await R.shot('r2_24_ausbau')
        await pg.click('#card .cd-x') if await pg.query_selector('#card:not([hidden]) .cd-x') else None
        # ---------- 8 Tagesaufgaben ----------
        print('8) Tagesaufgaben'); d = await R.ev("()=>window.__G.GAME.daily()"); print('    ', json.dumps(d, ensure_ascii=False)[:400])
        await pg.click('#flags .flag'); await pg.wait_for_timeout(700); await R.shot('r2_25_tagesaufgaben')
        cb = await pg.query_selector('#wins [data-a="claim"]'); c0 = (await R.st())['coins']
        if cb: await cb.click(); await pg.wait_for_timeout(600)
        d2 = await R.ev("()=>window.__G.GAME.daily().map(x=>[x.done,x.claimed])"); ok(cb is not None and any(x[1] for x in d2), f'Tagesaufgabe abgeholt: {d2}')
        for _ in range(3):
            st = await R.ev("()=>window.__G.UI.state")
            if st['popup']: await pg.click('#pop [data-a="ok"]'); await pg.wait_for_timeout(500)
            elif st['win']: await pg.click('#wins .xbtn'); await pg.wait_for_timeout(400)
        # ---------- 9 Reise ----------
        print('9) Reise in den Wald')
        await pg.click('#dock [data-dock="karte"]'); await pg.wait_for_timeout(700); await R.shot('r2_26_karte')
        await pg.click('#wins [data-a="travel"]')
        for _ in range(200):
            if await R.ev("()=>(window.__ev.travel||[]).length"): break
            await pg.wait_for_timeout(150)
        await pg.wait_for_timeout(700); await R.shot('r2_27_wolken')
        await R.waitq(); await pg.wait_for_timeout(1500)
        a = await R.ev("()=>({w:window.__G.WORLD.area,c:window.__G.CHARS.avatarPos()})"); ok(a['w'] == 'wald' and a['c']['area'] == 'wald', 'im Wald ' + json.dumps(a))
        await R.shot('r2_28_wald'); print('    STATS Wald', json.dumps(await R.stats()))
        s = await R.st()
        await cardact('pilz1'); await R.waitq()
        await cardact('holz1'); await pg.wait_for_timeout(600); await R.shot('r2_29_holz'); await R.waitq()
        s2 = await R.st(); ok(s2['inv'].get('pilze', 0) > s['inv'].get('pilze', 0) and s2['inv'].get('holz', 0) > s['inv'].get('holz', 0), f"Pilze {s['inv'].get('pilze',0)}→{s2['inv'].get('pilze',0)}, Holz {s['inv'].get('holz',0)}→{s2['inv'].get('holz',0)}")
        await pg.click('#dock [data-dock="karte"]'); await pg.wait_for_timeout(700); await pg.click('#wins [data-a="travel"]'); await R.waitq(); await pg.wait_for_timeout(1500)
        ok((await R.ev("()=>window.__G.WORLD.area")) == 'hof', 'zurück auf dem Hof'); await R.shot('r2_30_zurueck')
        # ---------- 10 Angeln ----------
        print('10) Angeln')
        await R.ev("()=>{const G=window.__G.GAME;if(G.S.lv<2)G.dev.setLevel(2)}"); await pg.wait_for_timeout(500)
        for _ in range(3):
            st = await R.ev("()=>window.__G.UI.state")
            if st['popup']: await pg.click('#pop [data-a="ok"]'); await pg.wait_for_timeout(500)
        f0 = (await R.st())['inv'].get('fisch', 0)
        await cardact('angel')
        for _ in range(600):
            if await R.ev("()=>window.__G.UI.state.fishing"): break
            await pg.wait_for_timeout(150)
        await pg.wait_for_timeout(300); await R.shot('r2_31_angeln')
        hit = False
        for _ in range(200):
            cls = await R.ev("()=>document.getElementById('fish').className")
            if cls == 'bite':
                bx = await R.vis('#fish .fs-ring'); await pg.mouse.click(bx['x'] + bx['w'] / 2, bx['y'] + bx['h'] / 2); hit = True; break
            await pg.wait_for_timeout(60)
        await pg.wait_for_timeout(400); await R.shot('r2_32_angeln_treffer'); await R.waitq(); f1 = (await R.st())['inv'].get('fisch', 0)
        ok(hit and f1 > f0, f'Fisch {f0}→{f1}')
        # ---------- 11 Backhaus ----------
        print('11) Backhaus')
        await R.ev("()=>{const G=window.__G.GAME;G.dev.setLevel(4);G.dev.give('weizen',6)}"); await pg.wait_for_timeout(500)
        for _ in range(4):
            st = await R.ev("()=>window.__G.UI.state")
            if st['popup']: await R.shot('r2_33_levelup4'); await pg.click('#pop [data-a="ok"]'); await pg.wait_for_timeout(500)
        await cardact('ofen', label='Brot'); await pg.wait_for_timeout(500); await R.waitq()
        v = await R.ev("()=>window.__G.GAME.view('ofen')"); print('    Ofen', v); await R.shot('r2_34_ofen_backt')
        await R.ev("()=>{window.__G.CORE.offset+=9*60000}"); await pg.wait_for_timeout(1500)
        b0 = (await R.st())['inv'].get('brot', 0)
        await cardact('ofen'); await R.waitq(); b1 = (await R.st())['inv'].get('brot', 0)
        ok(b1 > b0, f'Brot {b0}→{b1}')
        # ---------- 12 Neuladen ----------
        print('12) Neuladen')
        await pg.wait_for_timeout(5000)
        before = await R.ev("()=>{const G=window.__G.GAME;return {lv:G.S.lv,coins:G.S.coins,inv:G.inv(),h:G.npcs().map(n=>n.hearts),f1:G.card('f1').stars}}")
        await pg.reload(); await pg.wait_for_function('window.__hofOk===true', timeout=120000)
        after = await R.ev("()=>{const G=window.__G.GAME;return {lv:G.S.lv,coins:G.S.coins,inv:G.inv(),h:G.npcs().map(n=>n.hearts),f1:G.card('f1').stars}}")
        ok(before == after, 'Stand nach Neuladen gleich: ' + json.dumps(after, ensure_ascii=False) + ('' if before == after else ' VORHER ' + json.dumps(before, ensure_ascii=False)))
        await pg.wait_for_timeout(2000); await R.shot('r2_35_neu_geladen')
        print('Toasts:', json.dumps(await R.ev("()=>window.__ev&&window.__ev.toast"), ensure_ascii=False))
        print('ERRS', json.dumps(R.errs[:20], ensure_ascii=False))
        print(f'Ergebnis {sum(OK)}/{len(OK)} in {time.time()-T0:.0f}s')
        await R.b.close()
asyncio.run(main())
