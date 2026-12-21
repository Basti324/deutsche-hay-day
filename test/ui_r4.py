#!/usr/bin/env python3
"""Oberfläche Runde 4: Shop, Platzieren, Bearbeiten-Modus, Ruinen-Karten auf 390x844, 360x640, 1280x720, 844x390.
   python3 test/ui_r4.py [seite]   (Standard dist/index.html). Fehlt WORLD.setGhost noch, wird dist_ui/mock4.js als Ersatz eingespritzt.
   Prüft Überlappungen (inkl. Bauen-Knopf, Bearbeiten-Leiste, Platzier-Leiste), Knöpfe < 40 px, Scrollen im Shop, und den Ablauf
   Kaufen → Platzieren → ✓, Verschieben → ↻ → ✓, ungültige Stelle → Hinweis. Screenshots: shots/ui_r4t_<größe>_<schritt>.png"""
import asyncio, json, sys, os
sys.path.insert(0, '/home/claude/hof/test')
from chef_lib import *
PAGE = sys.argv[1] if len(sys.argv) > 1 else 'dist/index.html'
MOCK = open('/home/claude/hof/dist_ui/mock4.js', encoding='utf-8').read()
OK = []
def ok(c, m): OK.append(bool(c)); print(('  OK  ' if c else '  XX  ') + m, flush=True)
OVL = """()=>{const sel=['#hudL .t-en','#hudL .t-clock','#hudL .t-lv','#flags','#hudR .t-coin','#btn-menu','#btn-cap','#queue','#tip','#dock','#card','#dbg','#btn-edit','#editbar','#placebar .pb-in'];
 const R=[];for(const s of sel){const e=document.querySelector(s);if(!e)continue;let p=e,vis=true;while(p){if(p.hidden){vis=false;break}p=p.parentElement}if(!vis)continue;const cs=getComputedStyle(e);if(cs.display==='none'||cs.visibility==='hidden'||+cs.opacity<.05)continue;
  let op=e.parentElement;while(op){if(+getComputedStyle(op).opacity<.05){vis=false;break}op=op.parentElement}if(!vis)continue;const r=e.getBoundingClientRect();if(r.width<2||r.height<2)continue;R.push([s,r])}
 const o=[];for(let i=0;i<R.length;i++)for(let j=i+1;j<R.length;j++){const a=R[i][1],b=R[j][1];const w=Math.min(a.right,b.right)-Math.max(a.left,b.left),h=Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top);if(w>2&&h>2)o.push(R[i][0]+' × '+R[j][0]+' ('+Math.round(w)+'×'+Math.round(h)+')')}
 const off=[];for(const[s,r]of R){if(r.left<-1||r.top<-1||r.right>innerWidth+1||r.bottom>innerHeight+1)off.push(s)}
 const small=[];for(const b of document.querySelectorAll('#ui button')){const r=b.getBoundingClientRect();if(r.width<1)continue;let p=b,vis=true;while(p){if(p.hidden||getComputedStyle(p).display==='none'||+getComputedStyle(p).opacity<.05){vis=false;break}p=p.parentElement}if(vis&&(r.width<40||r.height<40))small.push((b.id||b.className||'').toString().slice(0,24)+' '+Math.round(r.width)+'×'+Math.round(r.height))}
 const win=document.querySelector('#wins .win');let wr=null;if(win&&!document.getElementById('wins').hidden){const wb=win.querySelector('.wb');wr='scroll '+(wb?wb.scrollHeight+'/'+wb.clientHeight:'-')}
 return {overlap:o,offscreen:off,small:[...new Set(small)].slice(0,8),win:wr}}"""
async def run_vp(p, R, name, w, h):
    pg = await R.start(p, w, h, touch=w < h or h < 500, page=PAGE)
    await pg.evaluate("localStorage.clear()"); await pg.reload(); await pg.wait_for_function('window.__hofOk===true', timeout=120000)
    print(f'[{name}] Ersatz:', await pg.evaluate(MOCK))
    await R.ev("()=>{const G=window.__G.GAME;G.tipsOff&&G.tipsOff(true);G.dev.setLevel(5);G.dev.coins(2000)}"); await pg.wait_for_timeout(600)
    await R.ev("()=>document.querySelectorAll('#pop [data-a=\"ok\"]').forEach(b=>b.click())"); await pg.wait_for_timeout(500)
    async def skip():   # Szenen der Geschichte / Level-up wegtippen (Runde 5)
        for _ in range(80):
            st = await R.ev("()=>window.__G.UI.state")
            if st['popup']: await R.ev("()=>document.querySelector('#pop [data-a=\"ok\"]').click()")
            elif st['dialog']: await R.ev("()=>document.getElementById('dlg').click()")
            else: break
            await pg.wait_for_timeout(60)
    R.skip = skip
    await skip()
    async def snap(tag):
        await skip()
        await pg.screenshot(path=SH + f'ui_r4t_{name}_{tag}.png'); o = await R.ev(OVL)
        bad = o['overlap'] or o['offscreen'] or o['small']
        ok(not bad, f'[{name} {tag}] {json.dumps(o, ensure_ascii=False)}')
        return o
    await snap('hud')
    # Shop: alle Kategorien
    await skip()
    await pg.click('#dock [data-dock="shop"]'); await pg.wait_for_timeout(600)
    for c in ['tiere', 'felder', 'baeume', 'deko']:
        await pg.click(f'#wins [data-a="cat"][data-c="{c}"]'); await pg.wait_for_timeout(300); await snap('shop_' + c)
    # Kaufen → Platzieren
    await pg.click('#wins [data-a="cat"][data-c="tiere"]'); await pg.wait_for_timeout(200)
    n0 = await R.ev("()=>window.__G.GAME.objects().filter(o=>o.movable).length"); c0 = await R.ev("()=>window.__G.GAME.S.coins")
    await pg.click('#wins [data-a="shopbuy"][data-k="huehner"]'); await pg.wait_for_timeout(1500)
    st = await R.ev("()=>window.__G.UI.state"); ok(st['edit'] and st['placing'] == 'huehner', f'[{name}] Kaufen startet Platzieren {st}')
    await snap('platzieren')
    await R.ev("()=>window.__G.CORE.emit('ground',{area:'hof',x:2,z:-9})"); await pg.wait_for_timeout(400)
    why = await R.ev("()=>document.getElementById('pb-why').hidden?'':document.getElementById('pb-why').textContent")
    ok(bool(why), f'[{name}] ungültige Stelle zeigt Hinweis: {why}'); await snap('ungueltig')
    sp = await R.ev("()=>window.__G.GAME.findSpot?window.__G.GAME.findSpot('huehner'):null")
    if sp: await R.ev(f"()=>window.__G.CORE.emit('ghost:move',{{x:{sp['x']},z:{sp['z']}}})"); await pg.wait_for_timeout(400)
    await skip()
    await pg.click('#placebar .pb-ok'); await pg.wait_for_timeout(800)
    n1 = await R.ev("()=>window.__G.GAME.objects().filter(o=>o.movable).length"); c1 = await R.ev("()=>window.__G.GAME.S.coins"); st = await R.ev("()=>window.__G.UI.state")
    ok(n1 == n0 + 1 and c1 < c0 and not st['edit'], f'[{name}] gekauft: Objekte {n0}→{n1}, Taler {c0}→{c1}, Bearbeiten aus: {not st["edit"]}')
    # Bearbeiten: Verschieben, Drehen, ✓
    await skip()
    await pg.click('#btn-edit'); await pg.wait_for_timeout(600); await snap('bearbeiten')
    pid = await R.ev("()=>{const o=window.__G.GAME.objects().filter(o=>o.movable&&o.type==='feld');return o[o.length-1].id}")
    await R.ev(f"()=>window.__G.UI.move('{pid}')"); await pg.wait_for_timeout(500)
    await pg.click('#placebar .pb-r'); await pg.wait_for_timeout(400); await snap('verschieben')
    r0 = await R.ev(f"()=>window.__G.GAME.objects().find(o=>o.id==='{pid}').rot")
    valid = await R.ev("()=>!document.querySelector('#placebar .pb-ok').classList.contains('off')")
    if valid: await pg.click('#placebar .pb-ok')
    else: await pg.click('#placebar .pb-x')
    await pg.wait_for_timeout(600); r1 = await R.ev(f"()=>window.__G.GAME.objects().find(o=>o.id==='{pid}').rot")
    ok(valid and r1 != r0, f'[{name}] Feld gedreht abgestellt: rot {r0}→{r1} (gültig: {valid})')
    await pg.click('#editbar [data-eb="done"]'); await pg.wait_for_timeout(400)
    # Ruinen-Karte und Hofstand-Ruine
    await skip()
    await R.ev("()=>window.__G.UI.card('lager')"); await pg.wait_for_timeout(900); o = await snap('ruine')
    txt = (await R.vis('#card'))['txt']; ok('Reparatur' in txt and 'Ruine' in txt, f'[{name}] Ruinen-Karte zeigt Reparatur')
    await R.ev("()=>window.__G.UI.closeCard()"); await pg.click('#dock [data-dock="stand"]'); await pg.wait_for_timeout(600); await snap('stand_ruine')
    await R.ev("()=>window.__G.UI.close()")
    await R.ctx.close()
async def main():
    async with async_playwright() as p:
        R = Run()
        for n, w, h in [('p390', 390, 844), ('s360', 360, 640), ('l1280', 1280, 720), ('q844', 844, 390)]: await run_vp(p, R, n, w, h)
        print('ERRS', json.dumps([e for e in R.errs if 'ERR_FAILED' not in e][:10], ensure_ascii=False)); print(f'Ergebnis {sum(OK)}/{len(OK)}')
        await R.b.close()
asyncio.run(main())
