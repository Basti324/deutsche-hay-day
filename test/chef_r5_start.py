#!/usr/bin/env python3
"""Runde 5 / Teil 1+2: Neues Spiel, Einstiegsszenen, Säen → Ernten, Kotten + Scheune reparieren (Holz aus dem Wald). Nur Tippen."""
import asyncio
from chef5 import *
async def main():
    async with async_playwright() as p:
        R = Run(); await R.start(p, 390, 844); s = P(R); pg = R.pg
        await s.fresh()
        objs = await R.ev("()=>window.__G.GAME.objects().filter(o=>o.area==='hof').map(o=>o.id+':'+o.type+':'+o.state)"); print('Hof-Objekte:', objs)
        ok(sum(1 for o in objs if ':feld:' in o) == 3 and 'haus:haus:ruine' in objs and 'lager:lager:ruine' in objs and not any(t in ' '.join(objs) for t in ['huehner', 'kuehe', 'ofen']), 'Start: 3 Felder, Kotten/Scheune als Ruine, keine Ställe/Backhaus')
        fv = await R.ev("()=>window.__G.GAME.objects().filter(o=>o.type==='feld').map(o=>window.__G.GAME.view(o.id).state)"); ok(all(x == 'leer' for x in fv), f'Felder leer: {fv}')
        await R.shot('r5_01_start_dialog'); st = await s.st(); ok(st['dialog'], 'Einstiegsszene läuft als Dialogfeld'); print('   dlg:', await s.dlgtext())
        pt = await R.ev("()=>{const e=document.querySelector('#dlg svg use,#dlg img');return e?(e.getAttribute('href')||e.src||'').slice(0,40):null}"); print('   Porträt:', pt)
        n = await s.clear(60, log=True); print('   Tipps bis Ende der Einstiegsszenen:', n, 'Szenen:', await R.ev("()=>window.__ev.scene"))
        g = await s.g(); print('   Stand:', json.dumps(g, ensure_ascii=False)); ok(g['story'] and g['story']['task'], f"Aufgabe nach Einstieg: {g['story']}")
        await pg.wait_for_timeout(800); await R.shot('r5_02_start_hof')
        flag = await R.vis('#story'); ok(flag and not flag['hidden'] and flag['w'] > 50, f"Aufgaben-Fähnchen sichtbar: {flag and flag['txt'][:80]!r}")
        tip = await R.vis('#tip'); print('   Tipp:', tip and (tip['hidden'], tip['txt'][:100]))
        # Fähnchen antippen
        await pg.click('#story'); await pg.wait_for_timeout(700); print('   Fähnchen →', await s.st(), '|', await s.wintxt(260)); await R.shot('r5_03_story_fenster')
        bs = await s.btns('#wins button'); print('   Knöpfe:', [b['t'] for b in bs][:8])
        await s.clicksel('#wins .xbtn')
        # ---- Säen ----
        print('2) Säen'); await s.tapobj('p1'); c = await s.cardtxt(); print('   Karte:', c and c[:260]); await R.shot('r5_04_feld_karte')
        bs = await s.btns('#card button'); print('   Knöpfe:', [(b['t'], b['off']) for b in bs])
        hit = await s.clicktext('Weizen', '#card') or await s.clicktext('Säen', '#card') or await s.clicktext('säen', '#card')
        await pg.wait_for_timeout(500); st = await s.st(); print('   nach Tipp:', st, '|', await s.wintxt(300))
        if st['win']:
            await R.shot('r5_05_sortenwahl'); bs = await s.btns('#wins button'); print('   Sorten-Knöpfe:', [(b['t'], b['off']) for b in bs])
            await s.clicktext('Weizen', '#wins')
        await pg.wait_for_timeout(500); q = await R.ev("()=>window.__G.GAME.queue.map(j=>j.id+':'+j.action)"); ok(any('saeen' in x for x in q), f'Säen in der Warteschlange: {q}')
        await s.waitq(); v = await R.ev("()=>window.__G.GAME.view('p1')"); ok(v['state'] == 'waechst' and v['crop'] == 'weizen', f"Feld wächst: {v['state']} {v['crop']}")
        await s.clear(20, log=True)
        # die anderen beiden Felder über Marker säen
        for fid in ['p2', 'p3']:
            await s.tapobj(fid); 
            if not await s.clicktext('Weizen', '#card'): await s.clicktext('Säen', '#card')
            if (await s.st())['win']: await s.clicktext('Weizen', '#wins')
            await s.waitq(); await s.clear(10)
        await pg.wait_for_timeout(500); await R.shot('r5_06_gesaet')
        left = await R.ev("()=>{const c=window.__G.GAME.card('p1');return [c.status,c.left]}"); print('   Wachstum:', left)
        await s.skip(70); await s.clear(10, log=True)
        v = await R.ev("()=>window.__G.GAME.view('p1')"); ok(v['state'] == 'reif', f"nach 70 s reif: {v['state']}")
        g0 = await s.g(); await s.tapobj('p1'); c = await s.cardtxt(); print('   Karte reif:', c and c[:200]); await R.shot('r5_07_reif_karte')
        await s.clicktext('Warteschlange', '#card') or await s.clicktext('Ernten', '#card'); await s.waitq(); await s.clear(20, log=True)
        g1 = await s.g(); v = await R.ev("()=>window.__G.GAME.view('p1')")
        ok(g1['inv'].get('weizen', 0) > g0['inv'].get('weizen', 0) and v['state'] == 'leer', f"Ernte: Weizen {g0['inv'].get('weizen')}→{g1['inv'].get('weizen')}, Feld danach {v['state']}, Energie {g0['en']}→{g1['en']}, XP {g0['xp']}→{g1['xp']}")
        print('   Aufgabe:', g1['story'])
        # ---- Kotten reparieren ----
        print('3) Kotten reparieren'); await s.tapobj('haus', 1.5); c = await s.cardtxt(); print('   Karte:', c and c[:300]); await R.shot('r5_08_kotten_ruine')
        r = await s.clicktext('Reparieren', '#card'); await pg.wait_for_timeout(400); print('   Schlange:', await R.ev("()=>window.__G.GAME.queue.map(j=>j.id+':'+j.action)"))
        await s.waitq(); await s.clear(10, log=True); v = await R.ev("()=>window.__G.GAME.view('haus')"); ok(v['state'] == 'bau', f"Kotten im Bau: {v['state']} {v.get('progress')}")
        await s.focus(-6, -14); await R.shot('r5_09_kotten_bau'); mk = await R.ev("()=>window.__G.GAME.marker('haus')"); print('   Marker:', mk)
        await s.skip(40); await s.clear(20, log=True); v = await R.ev("()=>window.__G.GAME.view('haus')"); ok(v['state'] == 'ok', f"Kotten fertig: {v['state']}")
        await pg.wait_for_timeout(1200); await R.shot('r5_10_kotten_fertig')
        # ---- Scheune: braucht Holz → Wald ----
        print('4) Scheune'); g = await s.g(); print('   Stand:', json.dumps(g, ensure_ascii=False))
        await s.tapobj('lager', 1.5); st = await s.st(); c = await s.cardtxt(); print('   UI:', st, '| Karte:', c and c[:300], '| Fenster:', await s.wintxt(300)); await R.shot('r5_11_scheune_ruine')
        bs = await s.btns('#card button, #wins button'); print('   Knöpfe:', [(b['t'], b['off']) for b in bs])
        await s.clicktext('Reparieren'); await pg.wait_for_timeout(700); print('   Meldungen:', await R.ev("()=>window.__ev.toast.slice(-3)"), 'Schlange', await R.ev("()=>window.__G.GAME.queue.length"))
        await R.ev("()=>{window.__G.UI.closeCard();window.__G.UI.close()}")
        # in den Wald über den Karte-Knopf
        await pg.click('#dock [data-dock="karte"]'); await pg.wait_for_timeout(700); print('   Karte-Fenster:', await s.wintxt(400)); await R.shot('r5_12_karte')
        bs = await s.btns('#wins button'); print('   Knöpfe:', [(b['t'], b['off']) for b in bs])
        tr = await R.ev("()=>[...document.querySelectorAll('#wins [data-a=travel]')].map(b=>b.dataset.to+':'+b.className)"); print('   Reiseziele:', tr)
        await s.clicksel('#wins [data-a="travel"][data-to="wald"]'); await s.waitq(); await pg.wait_for_timeout(2500); await s.clear(20, log=True)
        a = await R.ev("()=>window.__G.WORLD.area"); ok(a == 'wald', f'im Wald: {a}'); await R.shot('r5_13_wald')
        for hid in ['holz1', 'holz2']:
            await s.tapobj(hid, 0.5); c = await s.cardtxt(); print('   ', hid, c and c[:120])
            await s.clicktext('Warteschlange', '#card'); await s.waitq(); await s.clear(10, log=True)
        g = await s.g(); ok(g['inv'].get('holz', 0) >= 4, f"Holz {g['inv'].get('holz', 0)}, Energie {g['en']}")
        await pg.click('#dock [data-dock="karte"]'); await pg.wait_for_timeout(700); await s.clicksel('#wins [data-a="travel"][data-to="hof"]'); await s.waitq(); await pg.wait_for_timeout(2500); await s.clear(10, log=True)
        await s.tapobj('lager', 1.5); c = await s.cardtxt(); print('   Scheune-Karte:', c and c[:200], '| Fenster:', await s.wintxt(200))
        await s.clicktext('Reparieren'); await s.waitq(); await s.clear(10, log=True); await s.skip(50); await s.clear(20, log=True)
        v = await R.ev("()=>window.__G.GAME.view('lager')"); g = await s.g(); ok(v['state'] == 'ok', f"Scheune fertig: {v['state']}, Lager {g['cap']}, Taler {g['coins']}, Lv {g['lv']}")
        print('   Aufgabe jetzt:', g['story']); await s.focus(2, -8); await pg.wait_for_timeout(800); await R.shot('r5_14_hof_repariert')
        print('   Szenen:', await R.ev("()=>window.__ev.scene")); print('   Meldungen:', json.dumps(await R.ev("()=>window.__ev.toast"), ensure_ascii=False))
        await R.ev("()=>window.__G.GAME.dev.save()"); await pg.wait_for_timeout(500)
        import pathlib; pathlib.Path('/tmp/r5_save1.json').write_text(await R.ev("()=>localStorage.getItem('hof2-spielstand')||''"))
        summary(R); await R.b.close()
asyncio.run(main())
