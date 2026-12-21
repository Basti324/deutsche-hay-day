#!/usr/bin/env python3
"""Chef: Wege prüfen (keine Punkte in gesperrten Zellen/Wasser), Boden antippen, Picking-Konflikte Bank/Hühnerhof."""
import asyncio, json, sys
sys.path.insert(0, '/home/claude/hof/test')
from chef_lib import *
CHK = """()=>{const G=window.__G,W=G.WORLD,C=G.CHARS,L=G.LAYOUT;const res=[];
 const starts=[[-4,-7.5],[2,-31],[5,20.4],[-22.2,7],[19,8.2],[-10.4,-2],[-30,-30],[12,16.6]];
 const goals=L.objects.filter(o=>o.area==='hof').map(o=>[o.id,o.stand[0],o.stand[1]]);
 for(const s of starts)for(const g of goals){const p=C.testPath('hof',s[0],s[1],g[1],g[2]);if(!p.length){res.push({from:s,to:g[0],err:'kein Weg'});continue}
  let bad=0,water=0,pts=[[s[0],s[1]],...p];
  for(let i=1;i<pts.length;i++){const[a,b]=[pts[i-1],pts[i]];const d=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.ceil(d/.2));
   for(let k=0;k<=n;k++){const x=a[0]+(b[0]-a[0])*k/n,z=a[1]+(b[1]-a[1])*k/n;if(W.isBlocked('hof',x,z)){bad++;if(x<-17)water++}}}
  if(bad)res.push({from:s,to:g[0],bad,water,path:p.slice(0,12)})}
 const wg=L.objects.filter(o=>o.area==='wald');for(const g of wg){const p=C.testPath('wald',220,29,g.stand[0],g.stand[1]);let bad=0;const pts=[[220,29],...p];
  for(let i=1;i<pts.length;i++){const[a,b]=[pts[i-1],pts[i]];const d=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.ceil(d/.2));for(let k=0;k<=n;k++){const x=a[0]+(b[0]-a[0])*k/n,z=a[1]+(b[1]-a[1])*k/n;if(W.isBlocked('wald',x,z))bad++}}
  if(bad||!p.length)res.push({wald:g.id,bad,len:p.length})}
 return res}"""
async def main():
    async with async_playwright() as p:
        R = Run(); pg = await R.start(p, 390, 844)
        await pg.evaluate("localStorage.clear()"); await pg.reload(); await pg.wait_for_function('window.__hofOk===true', timeout=120000)
        await R.ev("()=>{document.getElementById('tip-x').click();window.__G.GAME.dev.setLevel(10)}")
        await pg.wait_for_timeout(800)
        for _ in range(3):
            if (await R.ev("()=>window.__G.UI.state"))['popup']: await pg.click('#pop [data-a="ok"]'); await pg.wait_for_timeout(300)
        r = await R.ev(CHK); print('Weg-Prüfung: Probleme', len(r)); print(json.dumps(r[:12]))
        # Boden antippen auf freier Fläche
        await R.ev("()=>{window.__ev=[];window.__G.CORE.on('ground',d=>window.__ev.push(d));window.__G.CORE.on('pick',d=>window.__ev.push(d))}")
        a0 = await R.ev("()=>window.__G.CHARS.avatarPos()")
        q = await R.proj(2, 0, -4); await R.tap(q['x'], q['y']); await pg.wait_for_timeout(5000)
        a1 = await R.ev("()=>window.__G.CHARS.avatarPos()"); print('Boden-Tipp', await R.ev("()=>window.__ev"), a0, '→', a1)
        # Picking Heinz an der Bank aus verschiedenen Kamerapositionen (Bank -11.5,-7 direkt am Hühnerhof)
        out = []
        for fx, fz in [(-11.5, -7), (2, -4), (-11.5, 0), (-11.5, -14), (-4, -7), (-18, -7)]:
            await R.ev(f"()=>window.__G.WORLD.focus({fx},{fz})"); await pg.wait_for_timeout(2200)
            for y in [0.5, 1.0, 1.5]:
                await R.ev("()=>{window.__ev=[]}")
                q = await R.proj(-11.5, y, -7)
                if not q['on'] or q['y'] < 60 or q['y'] > 760: continue
                await R.tap(q['x'], q['y']); await pg.wait_for_timeout(400)
                e = await R.ev("()=>window.__ev.map(x=>x.id||'ground')"); out.append(((fx, fz), y, e[-1] if e else None))
                await R.ev("()=>{window.__G.UI.closeCard();window.__G.UI.close()}")
        print('Tippen auf Bankplatz (-11.5,-7) [Heinz sitzt dort 11 Uhr nicht unbedingt]:', out)
        print('Heinz-Position jetzt', await R.ev("()=>window.__G.CHARS.npcPos('heinz')"), await R.ev("()=>window.__G.CORE.time().label"))
        print('ERRS', json.dumps(R.errs[:20], ensure_ascii=False))
        await R.b.close()
asyncio.run(main())
