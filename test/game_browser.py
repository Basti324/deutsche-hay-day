#!/usr/bin/env python3
"""Browser-Durchlauf für die Spielsysteme (Rolle game), Runde 4:
   python3 test/game_browser.py dist_game/index.html
   Feld ernten, Kotten reparieren, Holz aus dem Wald, Scheune reparieren, Aufträge, Hühnerhof kaufen und platzieren, Eier,
   Hofstand reparieren und verkaufen, Angelsteg reparieren und angeln, Nachbar, Verschieben, Tipps/Tiere nachts,
   Neuladen = Spielstand bleibt (inkl. platzierter Objekte und Gebiet). Screenshots unter shots/game_*.png."""
import asyncio, sys, os, json
from playwright.async_api import async_playwright
LOC = '/home/claude/three-local/node_modules/three/'
PAGE = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else 'dist_game/index.html')
SHOTS = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'shots')
res = []
def ok(c, m):
    res.append(bool(c)); print(('  ✓ ' if c else '  ✗ FEHLER: ') + m, flush=True)

WAITQ = "async()=>{const G=window.__G.GAME;const t0=Date.now();while(G.queue.length&&Date.now()-t0<120000)await new Promise(r=>setTimeout(r,150));return G.queue.length}"
ADV = "s=>{window.__G.CORE.offset+=s*1000;window.__G.GAME.update(1)}"
TOH = "h=>{const C=window.__G.CORE,t=C.time();C.offset+=(((h-t.h)+24)%24)*60000;window.__G.GAME.update(1)}"
WOOD = """async n=>{const G=window.__G.GAME,w=async()=>{const t0=Date.now();while(G.queue.length&&Date.now()-t0<120000)await new Promise(r=>setTimeout(r,150))};
 if(window.__G.CHARS.avatarPos().area!=='wald'){G.enqueue('weg:hof-wald','reisen');await w()}
 for(let i=0;i<10&&(G.inv().holz||0)<n;i++){G.dev.ripeAll();G.enqueue('holz1','ernten',{silent:true});G.enqueue('holz2','ernten',{silent:true});await w()}
 G.enqueue('weg:wald-hof','reisen');await w();return G.inv().holz||0}"""

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=1)
        pg = await ctx.new_page()
        errs, failed = [], []
        pg.on('console', lambda m: errs.append(m.type + ': ' + m.text) if m.type in ('error',) and 'GL Driver' not in m.text else None)
        pg.on('pageerror', lambda e: errs.append('PAGEERROR: ' + str(e)))
        pg.on('requestfailed', lambda r: failed.append(r.url))
        async def route(r): await r.fulfill(path=LOC + r.request.url.split('three@0.170.0/')[1], content_type='application/javascript')
        await pg.route('https://cdn.jsdelivr.net/**', route)
        await pg.route('https://fonts.googleapis.com/**', lambda r: r.abort())
        await pg.route('https://fonts.gstatic.com/**', lambda r: r.abort())
        await pg.goto('file://' + PAGE)
        await pg.wait_for_function('window.__hofOk===true', timeout=90000)
        ev = lambda js, *a: pg.evaluate(js, *a)
        await ev("()=>{const C=window.__G.CORE;window.__ev={};for(const k of['levelup','toast','stall:sold','fish:start','dialog','obj','objs','float','gift','sleep','scene'])C.on(k,d=>{(window.__ev[k]=window.__ev[k]||[]).push(d)});"
                 "C.on('fish:start',()=>setTimeout(()=>window.__fish=window.__G.GAME.fishResult(true),600))}")
        s = await ev("()=>{const G=window.__G.GAME;return {lv:G.S.lv,coins:G.S.coins,energy:G.S.energy,inv:G.inv(),placed:G.objects().filter(o=>o.movable).map(o=>o.id+':'+o.key),ruins:G.objects().filter(o=>o.state==='ruine').map(o=>o.id),tip:G.tip()&&G.tip().id}}")
        print('Start:', json.dumps(s, ensure_ascii=False))
        ok(s['lv'] == 1 and s['coins'] == 120 and s['energy'] == 70, 'neues Spiel: Level 1, 120 Taler, Energie 70')
        ok(s['placed'] == ['p1:feld', 'p2:feld', 'p3:feld'] and len(s['ruins']) == 5, '3 leere Startfelder, 5 Ruinen')
        ok(await ev("()=>localStorage.getItem('hof2-spielstand')===null"), 'Startdaten nicht gespeichert')
        await pg.screenshot(path=SHOTS + '/game_10_start.png')

        print('1) Weizen säen und ernten (über die Karte)')
        await ev("()=>window.__G.GAME.enqueue('p1','saeen:weizen')"); await ev(WAITQ)
        ok((await ev("()=>window.__G.GAME.view('p1').state")) == 'waechst', 'Weizen gesät')
        await ev(ADV, 61)
        await ev("()=>window.__G.CORE.emit('pick',{id:'p1'})")
        if await pg.query_selector('#stubcard'):
            card = await pg.inner_text('#stubcard'); print('   Karte:', card.replace('\n', ' | ')); await pg.click('#stubcard button')
        else:
            c = await ev("()=>window.__G.GAME.card('p1')"); print('   Karte:', c['title'], '|', c['status'])
            await ev("()=>window.__G.GAME.enqueue('p1','ernten')")
        await ev(WAITQ)
        ok((await ev("()=>window.__G.GAME.view('p1').state")) == 'leer', 'Feld nach der Ernte leer')
        s = await ev("()=>({inv:window.__G.GAME.inv(),energy:window.__G.GAME.S.energy,xp:window.__G.GAME.S.xp})")
        ok(s['inv'].get('weizen') == 6 and s['energy'] == 69 and s['xp'] == 3, f"Weizen {s['inv'].get('weizen')}, Energie {s['energy']}, XP {s['xp']}")

        print('2) Kotten reparieren')
        c = await ev("()=>window.__G.GAME.card('haus')"); print('   Karte:', c['status'], '|', ', '.join(x['label'] for x in c['repair']['reqs']))
        await ev("()=>window.__G.GAME.enqueue('haus','reparieren')"); await ev(WAITQ)
        v = await ev("()=>window.__G.GAME.view('haus')"); ok(v['state'] == 'bau', 'Kotten im Bau, Fortschritt ' + str(v.get('progress')))
        await pg.screenshot(path=SHOTS + '/game_11_bau.png')
        await ev(ADV, 31)
        ok((await ev("()=>window.__G.GAME.view('haus').state")) == 'ok', 'Kotten fertig')

        print('3) Holz aus dem Wald, Scheune reparieren')
        h = await ev(WOOD, 4); ok(h >= 4, f'{h} Holz geholt')
        await ev("()=>window.__G.GAME.enqueue('lager','reparieren')"); await ev(WAITQ); await ev(ADV, 46)
        ok((await ev("()=>({s:window.__G.GAME.view('lager').state,m:window.__G.GAME.cap().max})")) == {'s': 'ok', 'm': 100}, 'Scheune fertig, fasst 100')

        print('4) Aufträge liefern, Level 2')
        await ev("async()=>{const G=window.__G.GAME;G.dev.sowAll('weizen');G.dev.ripeAll();for(const id of['p1','p2','p3'])G.enqueue(id,'ernten');}"); await ev(WAITQ)
        r = await ev("()=>{const G=window.__G.GAME;let n=0;for(const o of G.orders())if(!o.wait&&o.can&&G.deliver(o.id).ok)n++;if(G.S.lv<2)G.dev.xp(G.xpNeed(G.S.lv)-G.S.xp);return {n,lv:G.S.lv,lu:(window.__ev.levelup||[]).map(l=>l.lv)}}")
        ok(r['n'] >= 1 and r['lv'] >= 2, f"{r['n']} Aufträge geliefert, Level {r['lv']}")

        print('5) Hühnerhof kaufen und platzieren')
        await ev(TOH, 9)
        r = await ev("()=>{const G=window.__G.GAME,s=G.findSpot('huehner');const r=G.buy('huehner',s.x,s.z,0);return {r,s,ev:(window.__ev.objs||[]).slice(-1)[0],v:G.view(r.id)}}")
        hid = r['r'].get('id'); ok(r['r']['ok'] and r['ev']['added'] == [hid] and r['v']['state'] == 'bau', f"gekauft {hid} bei {r['s']}, 'objs' added, Baustelle ({r['v'].get('left')} s)")
        await pg.screenshot(path=SHOTS + '/game_12_baustelle.png')
        await ev(ADV, 121); ok((await ev("id=>window.__G.GAME.view(id).state", hid)) == 'ok', 'Hühnerhof nach 2 min fertig')
        a = await ev("id=>{try{const v=window.__G.WORLD.anchor(id);return v?[+v.x.toFixed(1),+v.y.toFixed(1),+v.z.toFixed(1)]:null}catch(e){return 'fehler'}}", hid)
        print('   WORLD.anchor(' + str(hid) + '):', a)
        await ev(ADV, 121); await ev("id=>window.__G.GAME.enqueue(id,'sammeln')", hid); await ev(WAITQ)
        ok((await ev("()=>window.__G.GAME.inv().ei||0")) == 3, '3 Eier gesammelt')
        r = await ev("()=>{const G=window.__G.GAME,s=G.findSpot('p3',12,9,1);return {s,r:G.move('p3',s.x,s.z,1),o:G.objects().find(o=>o.id==='p3'),ev:(window.__ev.objs||[]).slice(-1)[0]}}")
        ok(r['r']['ok'] and r['o']['rot'] == 1 and r['ev']['moved'] == ['p3'], f"Möhrenfeld verschoben nach {r['s']} und gedreht")
        await pg.screenshot(path=SHOTS + '/game_12_platziert.png')

        print('6) Hofstand reparieren (ab Level 7) und verkaufen')
        await ev("()=>{const G=window.__G.GAME;G.dev.setLevel(7);G.dev.coins(Math.max(G.S.coins,300))}")
        h = await ev(WOOD, 8)
        await ev("()=>window.__G.GAME.enqueue('stand','reparieren')"); await ev(WAITQ); await ev(ADV, 91)
        r = await ev("()=>window.__G.GAME.stallPut(0,'ei',2,4)"); ok(r['ok'], r.get('msg', ''))
        left = await ev("()=>window.__G.GAME.stall().slots[0].left"); await ev(ADV, left + 1)
        sold = await ev("()=>({s:window.__G.GAME.stall().slots[0].sold,e:(window.__ev['stall:sold']||[]).length})")
        ok(sold['s'] and sold['e'] == 1, f"nach {left} s verkauft, 'stall:sold'")
        r = await ev("()=>window.__G.GAME.stallCollect(0)"); ok(r['ok'] and r['coins'] == 8, f"abgeholt: +{r.get('coins')} Taler")

        print('7) Angelsteg reparieren und angeln')
        await ev("()=>{const G=window.__G.GAME;G.dev.coins(Math.max(G.S.coins,200))}")
        await ev(WOOD, 4)
        await ev("()=>window.__G.GAME.enqueue('angel','reparieren')"); await ev(WAITQ); await ev(ADV, 61)
        await ev("()=>window.__G.GAME.enqueue('angel','angeln')"); await ev(WAITQ)
        f = await ev("()=>({f:window.__G.GAME.inv().fisch||0,s:(window.__ev['fish:start']||[]).length})")
        ok(f['s'] == 1 and f['f'] >= 1, 'Forelle gefangen: ' + json.dumps(f))

        print('8) Nachbar ansprechen und beschenken')
        await ev(TOH, 11.2)
        await ev("()=>window.__G.GAME.enqueue('npc:heinz','sprechen')"); await ev(WAITQ)
        d = await ev("()=>(window.__ev.dialog||[]).slice(-1)[0]")
        ok(d and len(d['lines']) >= 2, 'Heinz: ' + (' / '.join(d['lines']) if d else '-'))
        await ev("()=>window.__G.GAME.dev.give('speck',1)")
        r = await ev("()=>window.__G.GAME.gift('heinz','speck')"); ok(r['ok'] and r['liked'], 'Geschenk: ' + r.get('line', ''))
        fy = await ev("()=>{const f=(window.__ev.float||[]).filter(x=>/Vertrauen/.test(x.text)).slice(-1)[0];return f&&f.y}")
        ok(fy is not None and fy > 2.6, f'Vertrauen-Zahl über dem Kopf (y={fy})')

        print('9) Tiere nachts (Kuhweide)')
        r = await ev("()=>{const G=window.__G.GAME;G.dev.coins(Math.max(G.S.coins,400));const s=G.findSpot('kuehe');const r=G.buy('kuehe',s.x,s.z,0);G.dev.finishBuild();return r}")
        ok(r['ok'], 'Kuhweide gekauft: ' + str(r.get('id')))
        await ev("()=>window.__G.GAME.dev.ripeAll()"); await ev(TOH, 23)
        m = await ev("id=>({k:window.__G.GAME.marker(id),r:window.__G.GAME.enqueue(id,'sammeln',{silent:true})})", r['id'])
        ok(m['k'] and m['k']['icon'] == 'zzz' and not m['r']['ok'], '23 Uhr: Kühe zzz, Melken gesperrt: ' + m['r'].get('msg', ''))
        await ev(TOH, 10)

        print('9b) Schlafen und Dorf')
        await ev(TOH, 21.5)
        r = await ev("()=>window.__G.GAME.sleep()"); await ev(WAITQ)
        t = await ev("()=>({h:window.__G.CORE.time().h,e:(window.__ev.sleep||[]).length})")
        ok(r['ok'] and abs(t['h'] - 6) < .1, f"geschlafen bis {t['h']:.2f} Uhr")
        await ev("()=>window.__G.GAME.enqueue('weg:hof-dorf','reisen')"); await ev(WAITQ)
        ok((await ev("()=>window.__G.GAME.S.area")) == 'dorf', 'im Dorf Lindenbrook')
        await pg.screenshot(path=SHOTS + '/game_14_dorf.png')
        await ev("()=>window.__G.GAME.enqueue('weg:dorf-hof','reisen')"); await ev(WAITQ)

        print('10) Neuladen = Spielstand bleibt (im Wald gespeichert)')
        await ev("()=>window.__G.GAME.enqueue('weg:hof-wald','reisen')"); await ev(WAITQ)
        Q = "()=>{const G=window.__G.GAME;return {lv:G.S.lv,coins:G.S.coins,inv:G.inv(),h:G.npcs().map(n=>n.hearts),area:G.S.area,placed:G.objects().filter(o=>o.movable).map(o=>o.id+'@'+o.x+','+o.z+','+o.rot),states:G.objects().filter(o=>o.ruin).map(o=>o.id+':'+o.state)}}"
        await ev("()=>window.__G.GAME.dev.save()")
        before = await ev(Q)
        await pg.reload()
        await pg.wait_for_function('window.__hofOk===true', timeout=90000)
        await pg.wait_for_timeout(1500)
        after = await ev(Q)
        ok(before == after, 'gleicher Stand nach Neuladen: ' + json.dumps({k: after[k] for k in ('lv', 'coins', 'area', 'states')}, ensure_ascii=False))
        a = await ev("()=>({place:typeof window.__G.CHARS.place==='function',c:window.__G.CHARS.avatarPos().area,w:window.__G.WORLD.area})")
        if a['place']:
            ok(a['c'] == 'wald' and a['w'] == 'wald', 'Figur und Ansicht wieder im Wald: ' + json.dumps(a))
        else:
            print('   (Platzhalter-Figuren ohne CHARS.place: Ereignis area, Gebiet gespeichert =', after['area'], ')')
        await pg.screenshot(path=SHOTS + '/game_13_neuladen.png')
        info = await ev("()=>{const r=window.__G.WORLD.renderer.info.render;return {calls:r.calls,tris:r.triangles}}")
        print('INFO', json.dumps(info))
        onlyFonts = all('fonts.g' in u for u in failed)
        errs2 = [e for e in errs if not ('Failed to load resource' in e and onlyFonts)]
        ok(not errs2, 'keine Konsolenfehler' + ('' if not errs2 else ': ' + json.dumps(errs2[:6], ensure_ascii=False)))
        await b.close()
    print(f"\nErgebnis: {sum(res)} ok, {len(res) - sum(res)} Fehler")
    sys.exit(0 if all(res) else 1)
asyncio.run(main())
