/* ===== MAIN: Start und Hauptschleife (Projektleitung) ===== */
const MAIN=(()=>{
 const M={lastIn:0,lastF:0,idleFps:30,maxFps:60};
 // Startauswahl: normales Spiel, neuer Anfang (Probe) oder Testhof. Mit ?start=normal, ?start=probe bzw. ?start=admin direkt hinein. ?start=einfuehrung: nur zum Testen, der erste Tag direkt nach dem Intro, jedes Mal von vorn und mit eigenem Spielstand (alte Links mit ?start=intro führen auch dahin)
 async function wahl(d){const q=(/[?&]start=(normal|probe|admin|intro|einfuehrung)/.exec(location.search)||[])[1];if(q)return q==='intro'?'einfuehrung':q;if(d||!UI.wahl)return'normal';return UI.wahl()}
 async function boot(d){
  let mode=await wahl(d);M.mode=mode;
  try{UI.boot()}catch(e){console.error(e)}
  await new Promise(r=>setTimeout(r,60));
  RAST.start(mode);HEINZ.start(mode);REZEPT.start(mode);MUEHLE.start(mode);FISCHEREI.an_(mode);WUCHS.an_(mode);TEICH.an_(mode);SCHILD.an_(mode);JAHR.start(mode);await GAME.init(d,mode);
  try{WORLD.init(document.getElementById('cv'))}catch(e){console.error(e);UI.fatal&&UI.fatal('Dein Gerät kann die 3D-Ansicht leider nicht anzeigen.');return}
  CHARS.init();UI.init();HEINZB.start();WEGE.start(GAME.S,mode==='admin',mode!=='normal');if(mode==='einfuehrung')INTRO.tor();
  for(const t of['pointerdown','wheel','keydown'])addEventListener(t,()=>{M.lastIn=performance.now()},{passive:true});
  CORE.on('input',()=>{M.lastIn=performance.now()});
  if(location.protocol==='file:'||location.hostname==='127.0.0.1')window.__G={INFOKARTE,WERK,WPLATZ,BAUSPIEL,FISCHER,SAMMEL,WEGE,KUECHE,JAHR,EMPFANG,UFER,MODELS,HEINZB,HEINZHOF,SCHRITTE:STORY.anfang.schritte,STORYIDS:STORY.scenes.map(s=>s.id).filter(i=>!i.startsWith("n2_bus")&&i!=="n2_geblieben"),INTRO,FILM,THREE,LIEBE,SCHNEEMANN,SCHILD,FISCHEREI,TEICH,RAST,RASTKARTEN,MUEHLE,HOFK,HEINZ,REZEPT,DEKO,TAGE,WUNDER,GROSS,BESUCH,HOFBUCH,RAHMEN,TUN,ERNTE,FUTTER,HOLZ,HAGEL,GEWITTER,FORST,CORE,LAYOUT,DATA,WORLD,CHARS,GAME,UI,LIFE,MAIN:M};
  // Alle Materialien übersetzen lassen, solange noch der Ladebalken läuft
  INTRO.bereit();await new Promise(r=>WORLD.vorab(null,null,r));
  window.__hofOk=true;requestAnimationFrame(loop)}
 function loop(now){requestAnimationFrame(loop);if(document.hidden)return;
  const idle=now-M.lastIn>4000&&!(GAME.queue&&GAME.queue.length)&&!INTRO.laeuft&&!JAHR.laeuft&&!KUECHE.laeuft&&!WORLD.filmt(),fps=idle?M.idleFps:M.maxFps;
  if(now-M.lastF<1000/fps-1.5)return;const dt=Math.min(.05,(now-M.lastF)/1000||.016);M.lastF=now;
  const t0=CORE.time(),t=JAHR.zeit(INTRO.zeit(t0));
  try{GAME.update(dt,t0);CHARS.update(dt,t);INTRO.takt(dt);KUECHE.takt(dt);JAHR.takt(dt);WORLD.update(dt,t,idle);try{LIFE.update(dt,t)}catch(e){}try{MODELS.init()}catch(e){}WORLD.render();UI.update(dt,t)}catch(e){console.error(e)}}
 const H=window.claude&&window.claude.hot;
 if(H&&H.snapshot)H.snapshot(()=>GAME.S);
 if(H&&H.ready)H.ready(boot);else boot(H&&H.data);
 return M})();
