"""Chef Runde 5: gemeinsame Hilfen – echtes Bedienen (Tippen) der Oberfläche."""
import sys, json, time
sys.path.insert(0, '/home/claude/hof/test')
from chef_lib import *
OK = []
def ok(c, m):
    OK.append((bool(c), m)); print(('  OK  ' if c else '  XX  ') + m, flush=True)
def summary(R):
    bad = [m for c, m in OK if not c]
    errs = [e for e in R.errs if 'ERR_FAILED' not in e]
    print('KONSOLE', json.dumps(errs[:12], ensure_ascii=False)); print(f'Ergebnis {len(OK)-len(bad)}/{len(OK)}'); [print('   FEHLT:', b) for b in bad]
UIS = "()=>window.__G.UI.state"
class P:
    """Spieler: nur Tippen."""
    def __init__(s, R): s.R = R; s.pg = R.pg; s.scenes = []
    async def fresh(s, tips=True):
        await s.pg.evaluate("localStorage.clear()"); await s.pg.reload(); await s.pg.wait_for_function('window.__hofOk===true', timeout=120000)
        await s.hook(); await s.pg.wait_for_timeout(1200)
    async def hook(s):
        await s.R.ev("()=>{const C=window.__G.CORE;window.__ev={scene:[],toast:[],pick:[],dialog:[],err:[]};C.on('scene',d=>window.__ev.scene.push(d.id));C.on('toast',d=>window.__ev.toast.push(d&&d.text));C.on('pick',d=>window.__ev.pick.push(d.id));C.on('dialog',d=>window.__ev.dialog.push(d&&d.name))}")
    async def st(s): return await s.R.ev(UIS)
    async def dlgtext(s):
        return await s.R.ev("()=>{const e=document.getElementById('dlg');return e.hidden?null:e.innerText.replace(/\\n+/g,' | ').slice(0,260)}")
    async def tapdlg(s):
        # Tippen ins Dialogfeld (auf den Weiter-Knopf, sonst Kasten)
        b = await s.R.ev("()=>{const e=document.querySelector('#dlg [data-a],#dlg button,#dlg .dl-box');if(!e)return null;const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}")
        if b: await s.pg.mouse.click(b[0], b[1])
        else: await s.pg.mouse.click(195, 700)
    async def clear(s, maxn=60, log=False):
        """Schließt Dialoge/Popups per Tippen, bis nichts mehr offen ist. Gibt Zahl der Tipps zurück."""
        n = 0; idle = 0
        while n < maxn:
            st = await s.st()
            if st['popup']:
                if log: print('     popup:', (await s.R.vis('#pop'))['txt'][:120].replace('\n', ' | '))
                b = await s.pg.query_selector('#pop [data-a="ok"]')
                if b: await b.click()
                else: await s.pg.mouse.click(195, 600)
                await s.pg.wait_for_timeout(450); n += 1; idle = 0
            elif st['dialog']:
                if log: print('     dlg:', await s.dlgtext())
                await s.tapdlg(); await s.pg.wait_for_timeout(260); n += 1; idle = 0
            else:
                idle += 1
                if idle >= 3: break
                await s.pg.wait_for_timeout(500)
        return n
    async def focus(s, x, z, wait=1800):
        await s.R.ev(f"()=>window.__G.WORLD.focus({x},{z})"); await s.pg.wait_for_timeout(wait)
    async def obj(s, oid):
        return await s.R.ev("(id)=>{const o=window.__G.GAME.objects().find(o=>o.id===id);return o?{x:o.x,z:o.z,w:o.w,d:o.d,h:o.h,area:o.area,state:o.state,type:o.type,stand:o.stand}:null}", oid)
    async def tapobj(s, oid, y=0.5, foc=True):
        o = await s.obj(oid)
        if foc: await s.focus(o['x'], o['z'])
        q = await s.R.proj(o['x'], y, o['z']); await s.pg.mouse.click(q['x'], q['y']); await s.pg.wait_for_timeout(800); return q
    async def cardtxt(s):
        c = await s.R.vis('#card'); return None if (not c or c['hidden']) else c['txt'].replace('\n', ' | ')
    async def wintxt(s, n=400):
        c = await s.R.vis('#wins'); return None if (not c or c['hidden']) else c['txt'].replace('\n', ' | ')[:n]
    async def btns(s, sel='#card button'):
        return await s.R.ev("(sel)=>[...document.querySelectorAll(sel)].filter(b=>b.offsetParent!==null).map(b=>({t:b.innerText.replace(/\\n+/g,' ').trim().slice(0,50),c:b.className,a:b.dataset.a||b.dataset.ai||b.dataset.up||'',off:b.classList.contains('off')||b.disabled}))", sel)
    async def clicktext(s, text, scope='#ui', exact=False):
        """Tippt auf den sichtbaren Knopf mit diesem Text."""
        b = await s.R.ev("([text,scope,exact])=>{const L=[...document.querySelectorAll(scope+' button')].filter(b=>b.offsetParent!==null&&(exact?b.innerText.trim()===text:b.innerText.includes(text)));const e=L[0];if(!e)return null;e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}", [text, scope, exact])
        if not b: return False
        await s.pg.mouse.click(b[0], b[1]); await s.pg.wait_for_timeout(600); return True
    async def clicksel(s, sel):
        b = await s.R.ev("(sel)=>{const e=[...document.querySelectorAll(sel)].find(b=>b.offsetParent!==null);if(!e)return null;e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}", sel)
        if not b: return False
        await s.pg.mouse.click(b[0], b[1]); await s.pg.wait_for_timeout(600); return True
    async def waitq(s, ms=180000):
        t0 = time.time()
        while time.time() - t0 < ms / 1000:
            if not await s.R.ev("()=>window.__G.GAME.queue.length"): return True
            st = await s.st()
            if st['dialog'] or st['popup']: await s.clear(8)
            await s.pg.wait_for_timeout(300)
        return False
    async def g(s):
        return await s.R.ev("()=>{const G=window.__G.GAME,S=G.S;return {lv:S.lv,xp:S.xp,coins:S.coins,en:Math.round(S.energy),inv:G.inv(),cap:G.cap(),story:G.story()&&{ch:G.story().chapter&&G.story().chapter.title,task:G.story().task&&G.story().task.text,open:G.story().open},t:window.__G.CORE.time().label}}")
    async def skip(s, sec):
        await s.R.ev(f"()=>{{window.__G.CORE.offset+={int(sec*1000)}}}"); await s.pg.wait_for_timeout(1300)
    async def hour(s, h):
        await s.R.ev(f"()=>{{const C=window.__G.CORE,t=C.time();C.offset+=((({h}-t.h)+24)%24)*60000/C.SPEED}}"); await s.pg.wait_for_timeout(1500)
