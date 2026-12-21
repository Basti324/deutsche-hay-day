#!/usr/bin/env python3
"""Chef: Oberfläche auf 390x844, 360x640, 1280x720 – Screenshots aller Fenster und Überlappungsprüfung."""
import asyncio, json, sys
sys.path.insert(0, '/home/claude/hof/test')
from chef_lib import *
OVL = """()=>{const sel=['#hudL .t-en','#hudL .t-clock','#hudL .t-lv','#flags','#hudR .t-coin','#btn-menu','#btn-cap','#queue','#tip','#dock','#card','#toasts','#dbg'];
 const R=[];for(const s of sel){const e=document.querySelector(s);if(!e||e.hidden)continue;const cs=getComputedStyle(e);if(cs.display==='none'||cs.visibility==='hidden'||+cs.opacity<.05)continue;const r=e.getBoundingClientRect();if(r.width<2||r.height<2)continue;R.push([s,r])}
 const o=[];for(let i=0;i<R.length;i++)for(let j=i+1;j<R.length;j++){const a=R[i][1],b=R[j][1];const w=Math.min(a.right,b.right)-Math.max(a.left,b.left),h=Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top);if(w>2&&h>2)o.push(R[i][0]+' × '+R[j][0]+' ('+Math.round(w)+'×'+Math.round(h)+')')}
 const off=[];for(const[s,r]of R){if(r.left<-1||r.top<-1||r.right>innerWidth+1||r.bottom>innerHeight+1)off.push(s+' '+JSON.stringify([Math.round(r.left),Math.round(r.top),Math.round(r.right),Math.round(r.bottom)]))}
 const small=[];for(const b of document.querySelectorAll('#ui button')){const r=b.getBoundingClientRect(),cs=getComputedStyle(b);if(r.width<1||cs.visibility==='hidden')continue;let p=b,vis=true;while(p){if(p.hidden||getComputedStyle(p).display==='none'){vis=false;break}p=p.parentElement}if(vis&&(r.width<40||r.height<40))small.push((b.id||b.className||b.textContent.trim().slice(0,12))+' '+Math.round(r.width)+'×'+Math.round(r.height))}
 const win=document.querySelector('#wins .win');let wr=null;if(win&&!document.getElementById('wins').hidden){const r=win.getBoundingClientRect();wr=[Math.round(r.left),Math.round(r.top),Math.round(r.right),Math.round(r.bottom)];const wb=win.querySelector('.wb');if(wb)wr.push('scroll '+wb.scrollHeight+'/'+wb.clientHeight)}
 return {overlap:o,offscreen:off,small:[...new Set(small)].slice(0,12),win:wr}}"""
async def run_vp(p, R, name, w, h, touch):
    pg = await R.start(p, w, h, touch=touch)
    await pg.evaluate("localStorage.clear()"); await pg.reload(); await pg.wait_for_function('window.__hofOk===true', timeout=120000)
    await R.ev("()=>{const G=window.__G.GAME;G.dev.give('ei',4);G.dev.give('apfel',3);G.dev.give('holz',5);G.enqueue('f1','ernten');G.enqueue('f2','ernten');G.enqueue('f3','ernten')}")
    await pg.wait_for_timeout(1500)
    async def snap(tag):
        await R.shot(f'r2_{name}_{tag}'); o = await R.ev(OVL); print(f'  [{name} {tag}]', json.dumps(o, ensure_ascii=False))
    await snap('hud')
    await R.ev("()=>window.__G.UI.card('f4')"); await pg.wait_for_timeout(700); await snap('karte')
    await R.ev("()=>window.__G.UI.closeCard()")
    for k in ['orders', 'stall', 'lager', 'nachbarn', 'karte', 'daily', 'menu']:
        await R.ev(f"()=>window.__G.UI.open('{k}')"); await pg.wait_for_timeout(700); await snap('win_' + k)
        if k == 'stall':
            await pg.click('#wins .slot.free'); await pg.wait_for_timeout(600); await snap('win_sell')
        await R.ev("()=>window.__G.UI.close()")
    await R.ev("()=>window.__G.CORE.emit('dialog',{name:'Änne',portrait:'aenne',lines:['Moin! Schön, dat du da bist. Ich hab heute frische Brötchen gebacken – willst du probieren?']})")
    await pg.wait_for_timeout(2500); await snap('dialog'); await R.ev("()=>{for(let i=0;i<4;i++)document.getElementById('dlg').click()}")
    await R.ev("()=>window.__G.CORE.emit('levelup',{lv:3,unlocks:['Grünkohlfeld','Haselnussstrauch','Ausbau: Hühnerhof ★2'],rewards:{taler:30,energie:15}})")
    await pg.wait_for_timeout(900); await snap('levelup'); await R.ev("()=>document.querySelector('#pop [data-a=\"ok\"]').click()")
    await R.ev("()=>window.__G.CORE.emit('fish:start',{})"); await pg.wait_for_timeout(900); await snap('angeln')
    await R.ev("()=>document.getElementById('fs-x').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))"); await pg.wait_for_timeout(1800)
    await R.ev("()=>window.__G.UI.open('menu')"); await pg.wait_for_timeout(300)
    await R.ev("()=>document.querySelector('#wins [data-a=\"dbg\"]').click()"); await R.ev("()=>window.__G.UI.close()"); await pg.wait_for_timeout(1200); await snap('debug_overlay')
    print('   stats', json.dumps(await R.stats()))
    await R.ctx.close()
async def main():
    async with async_playwright() as p:
        R = Run()
        await run_vp(p, R, 'p390', 390, 844, True)
        await run_vp(p, R, 's360', 360, 640, True)
        await run_vp(p, R, 'l1280', 1280, 720, False)
        await run_vp(p, R, 'q844', 844, 390, True)
        print('ERRS', json.dumps(R.errs[:20], ensure_ascii=False))
        await R.b.close()
asyncio.run(main())
