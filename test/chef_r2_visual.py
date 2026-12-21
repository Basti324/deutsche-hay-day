#!/usr/bin/env python3
"""Chef: Optik & Leistung. Tageszeiten, Jahreszeiten, Zoom, Figurengröße, Qualitätsstufen, Schattenkarten-Updates."""
import asyncio, json, sys
sys.path.insert(0, '/home/claude/hof/test')
from chef_lib import *
GOTO = """([day,h])=>{const C=window.__G.CORE,t=C.time();const target=(334+day)*1440+h*60;C.offset+=(target-t.abs)*1000/C.SPEED;return C.time().label+' '+C.time().dateLabel+' '+C.weather(C.time().dayIndex)}"""
async def main():
    async with async_playwright() as p:
        R = Run(); pg = await R.start(p, 390, 844, dsf=2)
        await pg.evaluate("localStorage.clear()"); await pg.reload(); await pg.wait_for_function('window.__hofOk===true', timeout=120000)
        await R.ev("()=>{window.__G.UI.close();document.getElementById('tip-x').click()}")
        # Schattenkarten-Zähler
        await R.ev("()=>{const sm=window.__G.WORLD.renderer.shadowMap,o=sm.render.bind(sm);window.__shN=0;sm.render=(a,b,c)=>{if(sm.enabled&&(sm.needsUpdate||sm.autoUpdate))window.__shN++;o(a,b,c)}}")
        # Figurengröße in Pixeln bei Standard-Zoom
        await pg.wait_for_timeout(1500)
        cam = await R.ev("()=>{const D=window.__G.WORLD._dbg.CAM;return {cd:D.cd,min:D.min,max:D.max,def:D.def}}"); print('Kamera', cam)
        fig = await R.ev("()=>{const G=window.__G,a=G.CHARS.avatarPos(),V=G.WORLD.camera.position.constructor;const H=G.CHARS.topY||1.8;const f=G.WORLD.project(new V(a.x,0,a.z)),h=G.WORLD.project(new V(a.x,H,a.z));const k=G.WORLD.project(new V(-11,0,-16)),k2=G.WORLD.project(new V(-1,0,-16));return {figurHoeheM:H,fig:Math.round(f.y-h.y),kottenBreite:Math.round(k2.x-k.x),bildbreite:innerWidth,bildhoehe:innerHeight}}")
        print('Figur (CHARS.topY) in px bei Standard-Zoom', fig)
        for q in ['hoch', 'mittel', 'niedrig']:
            await R.ev(f"()=>window.__G.WORLD.setQuality('{q}')"); await pg.wait_for_timeout(2500)
            await R.ev("()=>{window.__shN=0}"); await pg.wait_for_timeout(5000)
            s = await R.stats(); n = await R.ev("()=>window.__shN"); print(f'Stufe {q}: {json.dumps(s)} | Schatten-Updates in 5 s ohne Eingabe: {n}')
        await R.ev("()=>window.__G.WORLD.setQuality('hoch')"); await pg.wait_for_timeout(1500)
        # ganz herauszoomen
        await R.ev("()=>{const D=window.__G.WORLD._dbg.CAM;D.td=D.max}"); await pg.wait_for_timeout(3500)
        print('max. Zoom-out', json.dumps(await R.stats())); await R.shot('r2_50_weit')
        await R.ev("()=>{const D=window.__G.WORLD._dbg.CAM;D.td=D.min;const a=window.__G.CHARS.avatarPos();window.__G.WORLD.focus(a.x,a.z)}"); await pg.wait_for_timeout(3500)
        fig2 = await R.ev("()=>{const G=window.__G,a=G.CHARS.avatarPos(),V=G.WORLD.camera.position.constructor;const H=G.CHARS.topY||1.8;const f=G.WORLD.project(new V(a.x,0,a.z)),h=G.WORLD.project(new V(a.x,H,a.z));return Math.round(f.y-h.y)}")
        print('Figur in px bei max. Zoom-in', fig2, json.dumps(await R.stats())); await R.shot('r2_51_nah')
        await R.ev("()=>{const D=window.__G.WORLD._dbg.CAM;D.td=D.def;window.__G.WORLD.focus(2,-4)}"); await pg.wait_for_timeout(3000)
        # Tageszeiten
        for name, day, h in [('52_morgen0700', 0, 7.0), ('53_mittag', 0, 12.5), ('54_daemmerung', 0, 16.8), ('55_nacht', 0, 22.0)]:
            print(name, await R.ev(GOTO, [day, h])); await pg.wait_for_timeout(3500); await R.shot(name)
            if name == '55_nacht':
                print('Nacht-Stats', json.dumps(await R.stats()))
                await R.ev("()=>{const D=window.__G.WORLD._dbg.CAM;D.td=D.min;window.__G.WORLD.focus(-6,-10)}"); await pg.wait_for_timeout(3500); await R.shot('r2_56_nacht_nah')
                await R.ev("()=>{const D=window.__G.WORLD._dbg.CAM;D.td=D.def;window.__G.WORLD.focus(2,-4)}"); await pg.wait_for_timeout(2500)
        # Kuhstall nachts (Kühe schlafen) – Level 2 nötig
        await R.ev("()=>window.__G.GAME.dev.setLevel(3)"); await R.ev("()=>window.__G.UI.close()")
        await R.ev("()=>{const D=window.__G.WORLD._dbg.CAM;D.td=D.min;window.__G.WORLD.focus(-15,8)}"); await pg.wait_for_timeout(4000)
        st = await R.ev("()=>window.__G.UI.state")
        if st['popup']: await pg.click('#pop [data-a="ok"]'); await pg.wait_for_timeout(500)
        await R.shot('r2_57_kuehe_nacht')
        # Tag, Tiere nah
        print(await R.ev(GOTO, [1, 10.0])); await pg.wait_for_timeout(4000); await R.shot('r2_58_tiere_tag')
        await R.ev("()=>{window.__G.WORLD.focus(0,4)}"); await pg.wait_for_timeout(3000); await R.shot('r2_59_felder_nah')
        await R.ev("()=>{window.__G.WORLD.focus(-24,4)}"); await pg.wait_for_timeout(3000); await R.shot('r2_60_bach_nah')
        # Sommer
        await R.ev("()=>{const D=window.__G.WORLD._dbg.CAM;D.td=D.def;window.__G.WORLD.focus(2,-4)}")
        print(await R.ev(GOTO, [212, 11.0])); await pg.wait_for_timeout(4000); await R.shot('r2_61_sommer'); print('Sommer-Stats', json.dumps(await R.stats()))
        print(await R.ev(GOTO, [300, 11.0])); await pg.wait_for_timeout(4000); await R.shot('r2_62_herbst')
        print('ERRS', json.dumps(R.errs[:20], ensure_ascii=False))
        await R.b.close()
asyncio.run(main())
