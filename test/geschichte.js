// Prüft die Geschichte im Neuen Anfang (Level 1 bis 20). Baukasten wie in game_logic.js
// Logik-Test für GAME ohne Browser: node test/game_logic.js
// Lädt core.js, layout.js, data.js, story.js, game.js in eine VM, ersetzt CHARS/WORLD durch Attrappen (virtuelle Zeit über CORE.offset).
const fs=require('fs'),vm=require('vm'),path=require('path');
const R=path.join(__dirname,'..');
const src=['src/core.js','src/layout.js','src/data.js','src/probe.js','src/story.js','src/probe_story.js','src/deko.js','src/sammel.js','src/sorten.js','src/zeiten.js','src/milchbank.js','src/tage.js','src/schneemann.js','src/schild.js','src/fischerei.js','src/teich.js','src/rastkarten.js','src/rast.js','src/rezept.js','src/muehle.js','src/hofkueche.js','src/werkhaus.js','src/obst.js','src/winterwald.js','src/porree.js','src/heinz.js','src/futter.js','src/hofbuch.js','src/wege.js'].map(f=>fs.readFileSync(path.join(R,f),'utf8')).join('\n');
const gsrc=fs.readFileSync(path.join(R,'src/game.js'),'utf8');
const FAKE=`
const WORLD={anchor:()=>null,feldRand:()=>null};
const FORST={sekunden:o=>o&&({pilze:3.6,holz:3.75,beeren:3.6,apfel:3.6,kirsche:3.6,hasel:3.6})[o.type]||null,stehplatz:()=>null,start:()=>{},vertrauen:()=>0};
const CHARS=(()=>{const C={area:'hof',x:-4,z:-7.5,virt:true,goes:0,dos:0,log:[]};
 const tick=()=>new Promise(r=>setImmediate(r));
 C.avatarGo=async(a,x,z)=>{C.goes++;const d=Math.hypot(x-C.x,z-C.z);if(C.virt)CORE.offset+=d/3.5*1000;C.x=x;C.z=z;C.log.push('go '+a+' '+x.toFixed(1)+','+z.toFixed(1));await tick();return true};
 C.avatarTravel=async to=>{const t=LAYOUT.travel.find(t=>t.from===C.area&&t.to===to);if(!t)return false;await C.avatarGo(C.area,t.at[0],t.at[1]);
  CORE.emit('travel',{to});if(C.virt)CORE.offset+=800;C.area=to;C.x=t.arrive[0];C.z=t.arrive[1];C.log.push('reise '+to);await tick();return true};
 C.hammerPlatz=()=>null;C.hammerZurueck=async()=>true;
 C.avatarDo=async(anim,s)=>{C.dos++;if(C.virt)CORE.offset+=s*1000;C.log.push('do '+anim);await tick();return true};C.arbeitsPlatz=()=>null;C.taktDauer=(a,n)=>n;
 C.avatarPos=()=>({area:C.area,x:C.x,z:C.z});C.npcPos=()=>null;return C})();`;
function makeStore(){const m={};return{getItem:k=>k in m?m[k]:null,setItem:(k,v)=>{m[k]=String(v)},removeItem:k=>{delete m[k]},_m:m}}
// futter.js legt beim Laden Farben und Vektoren an, gezeichnet wird hier nichts
const NIX=new Proxy(function(){},{get:(t,k)=>k===Symbol.toPrimitive?()=>0:NIX,construct:()=>NIX,apply:()=>NIX,set:()=>true});
function boot(store,extra,noStory){
 const ctx={THREE:NIX,console,setTimeout,clearTimeout,setImmediate,Date,Math,JSON,Promise,localStorage:store,...(extra||{})};
 vm.createContext(ctx);
 const code=noStory?src.replace(/const STORY=\(\(\)=>\{[\s\S]*(?=\/\* DEKO-SETS)/,'const STORY={chapters:[],scenes:[],npcs:{}};'):src;
 return vm.runInContext(code+FAKE+gsrc+'\n;({CORE,LAYOUT,DATA,STORY,GAME,CHARS,WORLD,HOFBUCH,HEINZ,MUEHLE,RAST,HOFK})',ctx)}
let fails=0,oks=0;
const ok=(c,m)=>{if(c){oks++;console.log('  ✓',m)}else{fails++;console.log('  ✗ FEHLER:',m)}};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const r1=v=>Math.round(v*10)/10;
async function drain(E){const t0=Date.now();while(E.GAME.queue.length&&Date.now()-t0<8000){await new Promise(r=>setImmediate(r));E.GAME.update(.6)}E.GAME.update(.6)}
function adv(E,sec){E.CORE.offset+=sec*1000;E.GAME.update(.6)}
function rec(E){const ev={};for(const k of['toast','levelup','float','dialog','gift','fish:start','stall:sold','obj','objs','orders','npcs','daily','queue','job:start','job:done','panel','inv','coins','energy','xp','tip','area','scene','story','sleep','project','town','mayor','invest','election'])
 E.CORE.on(k,d=>{(ev[k]=ev[k]||[]).push(d)});return ev}
const toH=(E,h)=>{const t=E.CORE.time();E.CORE.offset+=((h-t.h+24)%24)*60000;E.GAME.update(.6)};
function buyAt(E,key,rot,fin){const s=E.GAME.findSpot(key,null,null,rot||0);if(!s)return{ok:false,msg:'kein Platz'};const r=E.GAME.buy(key,s.x,s.z,s.rot);if(r.ok&&fin!==false)E.GAME.dev.finishBuild();return r}
async function wood(E,n){if(E.CHARS.area!=='wald'){E.GAME.enqueue('weg:hof-wald','reisen');await drain(E)}
 for(let i=0;i<20&&(E.GAME.inv().holz||0)<n;i++){E.GAME.dev.ripeAll();for(const id of['holz1','holz2'])E.GAME.enqueue(id,'ernten',{silent:true});await drain(E)}
 E.GAME.enqueue('weg:wald-hof','reisen');await drain(E)}
async function harvestAll(E,crop){E.GAME.dev.sowAll(crop||'weizen');E.GAME.dev.ripeAll();for(const o of E.GAME.objects())if(o.type==='feld'&&o.state==='ok')E.GAME.enqueue(o.id,'ernten',{silent:true});await drain(E)}
async function scenesDone(E,log){const G=E.GAME;for(let i=0;i<6;i++){G.update(.6);const o=G.story().open;if(o){if(log)console.log('    Szene:',o);G.sceneDone(o)}await sleep(2)}}

(async()=>{
 // Geht beim Arbeiten etwas schief, kommt die Energie zurück und das Feld bleibt reif
 {const E=boot(makeStore());await E.GAME.init(null,'zahm');const G=E.GAME,S=G.S,err=console.error;G.dev.sowAll('weizen');G.dev.ripeAll();const f=G.objects().find(o=>o.type==='feld'&&o.state==='ok'),e0=S.energy;E.WORLD.feldRand=()=>({von:[0,0],nach:[1,0],yaw:0});E.WORLD.feldStart=()=>{throw new Error('Probe')};console.error=()=>{};G.enqueue(f.id,'ernten');await drain(E);console.error=err;ok(S.energy>=e0&&S.energy<e0+1&&S.obj[f.id].crop==='weizen'&&!S.vor,'Arbeit misslungen: Energie zurück ('+r1(e0)+' → '+r1(S.energy)+'), Feld noch reif')}
 // Neue Geschichte „Nur übers Wochenende“: Level 1 bis 20 laufen in der richtigen Reihenfolge durch, und jeder kommt erst, wenn er dran ist
 {const st=makeStore(),E1=boot(st);E1.MUEHLE.start('probe');E1.RAST.start('probe');await E1.GAME.init(null,'probe');const G=E1.GAME,s=G.S;s.wm={h:1};s.tut={i:999,p:null,v:3,h:9};for(const k of['haus','lager','brett','brunnen'])if(s.obj[k])s.obj[k].st='ok';G.update(.6);s.bus=1;const folge=[],da={},FI={dorf:'dorf',angeln:'angeln',backen:'backen',verkauf:'stand',hund:'hund'};let leer=0,alt='';
  const kennt=()=>{for(const n of G.npcs())if(!n.fremd&&!da[n.id])da[n.id]=[s.lv,folge[folge.length-1]||'']};
  // höchstens einmal je Level versuchen, sonst dreht sich der Prüflauf im Kreis
  const versucht={},kauf=k=>{if(versucht[k+s.lv])return;versucht[k+s.lv]=1;s.coins=9999;s.inv={holz:40,stein:20};const r=buyAt(E1,k);if(!r||!r.ok)console.log('    nicht gekauft (Level '+s.lv+'):',k,r&&r.msg)};
  const tun=g=>{for(const k in g||{}){const v=g[k];if(k==='seit'||k==='count')for(const x in v)s.stats[x]=(s.stats[x]||0)+v[x];else if(k==='have')Object.assign(s.inv,v);else if(k==='repaired'){s.obj[v]=s.obj[v]||{};s.obj[v].st='ok';const o=G.objects().find(q=>q.id===v);if(o)o.state='ok'}else if(k==='bought')kauf(v);
    else if(k==='tiere'){let o=G.objects().find(q=>q.type===v);if(!o){kauf(v);o=G.objects().find(q=>q.type===v)}s.coins=9999;G.buyTier({huehner:'t_huhn',schweine:'t_schwein',kuehe:'t_kuh'}[v],o.id)}else if(k==='weg')s.wild.weg.push(v);else if(k==='project')s.proj[v]={...(s.proj[v]||{}),st:'done'};else if(k==='stufe'){for(const x in v)s.obj[x].stars=v[x]}
    else if(k==='invest'||k==='invests'){const L=k==='invest'?[v]:Object.keys(E1.STORY.invests).slice(0,v);for(const id of L)s.invest[id]=Object.assign(s.invest[id]||{},{st:'done'})}
    else if(k==='unlocked'){if(v==='kandidatur')G.electionRun();else if(v==='wahlkampf')G.electionPick(G.election().options.slice(0,2).map(o=>o.id));else if(v==='wahlabend'){for(const n of G.npcs())G.dev.hearts(n.id,10);s.trust=95;G.dev.campaignEnd();G.update(.6);G.electionVote()}}
    else if(k==='first'){for(const x of[v,FI[v]])s.stats[x]=(s.stats[x]||0)+1;if(v==='hund'&&!s.hund)G.hund({k:'dackel',s:'m',n:'Test'})}}};
  const lauf=async()=>{for(let i=0;i<400&&leer<14;i++){while(E1.CORE.time().h<9||E1.CORE.time().h>18)E1.CORE.offset+=60e3;G.update(.6);await sleep(1);const o=G.story().open;if(o){folge.push(o);kennt();G.sceneDone(o);leer=0;continue}const tk=s.story.task;if(tk&&!tk.done&&!(tk.goal.bought&&versucht[tk.goal.bought+s.lv]&&!G.objects().some(o=>o.key===tk.goal.bought||o.type===tk.goal.bought))){tun(tk.goal);leer=tk.scene===alt?leer+1:0;alt=tk.scene}else if(++leer===6)E1.CORE.offset+=150e3;for(const q of folge){const sc=E1.STORY.scenes.find(x=>x.id===q);if(sc&&sc.side&&sc.task&&!sc._ok){sc._ok=1;tun(sc.task.goal);leer=0}}
    if(process.env.SPUR&&i%20===0)console.log(i,s.lv,o,JSON.stringify(tk))}};
  for(let l=1;l<=20;l++){if(l>1)G.dev.setLevel(l);leer=0;await lauf()}
  // Niemand redet, bevor man ihn kennengelernt hat
  const erst=E1.STORY.kennt,zuFrueh=[];folge.forEach((q,i)=>{const sc=E1.STORY.scenes.find(x=>x.id===q);for(const l of sc&&(sc.linesWild||sc.lines)||[])if(erst[l.who]&&folge.indexOf(erst[l.who])>i)zuFrueh.push(q+':'+l.who)});ok(!zuFrueh.length,'niemand redet zu früh'+(zuFrueh.length?': '+zuFrueh.join(' '):''));
  const pos=x=>folge.indexOf(x),soll=['n2_zettel','n2_stumpf','n2_stall','n2_huehner','n3_muehle','n3_haelt','n3_saege','n3_still','n4_weizen','n4_hacke','n4_klappe','n4_mehl','n5_jaulen','n5_bleibt','n5_mauern','n6_broetchen','n4_verkehr','n4_preis','n7_schulamt','n8_butter','n8_linde','n8_stuhl','n8_anruf','n9_rast','n10_schild','n11_steg','n3_forellen','n10_wiese','n7_speck','n12_anruf','n12_da','n12_kotten','n12_tschuess','n13_warm','n9_pfanne','n15_bruecke','n15_mais','n13_kirsche','n17_angel','n18_dach','n19_decke','n20_koffer'];
  ok(soll.every((x,i)=>pos(x)>=0&&(!i||pos(x)>pos(soll[i-1]))),'Geschichte bis Level 20 in der richtigen Reihenfolge ('+folge.length+' Szenen)'+(soll.every(x=>pos(x)>=0)?'':', fehlt: '+soll.filter(x=>pos(x)<0)));if(process.env.SPUR)console.log(folge.join(' '));
  ok(da.jupp[0]===3&&da.aenne[0]===4&&da.marlies[0]===6&&da.alfons[0]===10,'kennengelernt: '+Object.entries(da).map(([k,v])=>k+' Level '+v[0]).join(', '))}

 // Andere Reihenfolgen: Die Wahl wartet auf Werner, Erledigtes wird nicht mehr erzählt, das Fest sperrt nichts
 {const E2=boot(makeStore());await E2.GAME.init(null,'probe');const G=E2.GAME,s=G.S,sc=id=>E2.STORY.scenes.find(x=>x.id===id);s.tut=null;for(const x of E2.STORY.scenes)if(!/^(n10_wiese|n1[1-9]|n20|k|e_wahl|e_rat|w_)/.test(x.id))s.story.seen[x.id]=1;s.proj={baeckerei:{st:'done',given:{}},kneipe:{st:'done',given:{}}};s.story.task=null;G.dev.setLevel(10);G.update(.6);
  ok(G.election().phase==='keine','Wahl bleibt zu, bis Werner zurücktritt');s.story.seen.k6_ruecktritt=1;G.update(.6);ok(G.election().phase==='offen','nach Werners Rücktritt ist die Wahl offen');
  G.electionRun();G.electionPick(G.election().options.slice(0,2).map(o=>o.id));for(const k in s.npc)s.npc[k].hearts=0;let p=G.election().poll;ok(p.du<=Math.max(p.gisela,p.ludger),'ohne Wahlkampf reicht es nicht: '+[p.du,p.gisela,p.ludger].join(' zu '));for(const k in s.npc)s.npc[k].hearts=4;s.elect.deeds=8;p=G.election().poll;ok(p.du>Math.max(p.gisela,p.ludger),'mit Wahlkampf gewinnt man: '+[p.du,p.gisela,p.ludger].join(' zu '));
  {const W=sc('k8_fest').whenWild;ok(W.warm===1,'das Schützenfest wartet den Winter ab');const koch=E2.STORY.scenes.filter(x=>/^n1[3-9]_/.test(x.id)&&x.task&&Object.keys(x.task.goal.seit||{}).some(k=>/^r_/.test(k))).length;ok(koch===1,'Level 13 bis 19: nur noch ein Kochauftrag, dazu die Reibekuchen')}
  ok(!!sc('k7_plan').side,'der Schützenplatz sperrt keine anderen Szenen');
  const M=/Herr Bürgermeister|der vom Kotten|der Bürgermeister\.|liebster Bürgermeister|stellt den Bürgermeister/,F=[];const such=(o,w)=>{for(const k in o||{}){const v=o[k];if(typeof v==='string'){if(M.test(v)||/dreißig Jahre (Amt|Bürger|hab ich da vorn)/i.test(v))F.push(v)}else if(v&&typeof v==='object')such(v)}};for(const o of[E2.STORY.scenes,E2.STORY.npcPatch,E2.STORY.election,E2.STORY.npcs])such(o);ok(!F.length,'keine Anrede, die nur zu einem Mann passt'+(F.length?': '+F[0]:''))}
 {const E3=boot(makeStore());await E3.GAME.init(null,'probe');const G=E3.GAME,s=G.S;s.tut=null;s.bus=1;for(const x of E3.STORY.scenes)if(!/^(n[2-9]|n1|n20|k[678]|e_wahl|e_rat)/.test(x.id))s.story.seen[x.id]=1;s.story.task=null;for(const id of['n2_huehner'])s.story.seen[id]=1;G.dev.setLevel(2);G.dev.repairAll();s.stats.eier=1;for(let i=0;i<8;i++){G.update(.6);await sleep(1);const o=G.story().open;if(o)G.sceneDone(o)}ok(!!s.story.seen.n2_eimer&&!s.story.task?.scene?.includes('eimer'),'Brunnen schon heil: Heinz erzählt nicht mehr, wo er steht')}

 // Normales Spiel: verlassener Hof, seit 29.12.2026 mit der Einführung (dieselbe wie in der Probe), danach die bisherige Geschichte ab dem ersten Auftrag
 {const st=makeStore(),E=boot(st);await E.GAME.init(null,'normal');const G=E.GAME,s=G.S;ok(s.film===0&&s.bus===0,'neues normales Spiel: Intro und Sonntagabend stehen noch aus');ok(!E.STORY.scenes.concat(Object.values(E.STORY.npcPatch)).some(x=>/(für|aus) (einen|einem)( einzigen)? Taler/.test(JSON.stringify(x))),'normales Spiel: der Hof kommt von Opa, nicht für einen Taler');const an=E.STORY.anfang;ok(!!s.wild&&!!s.tut&&s.tut.i===0&&s.coins===an.start.taler&&!G.objects().some(o=>o.type==='feld'),'neues normales Spiel: verlassener Hof mit Einführung, '+s.coins+' Taler');
  ok(!E.STORY.scenes.some(x=>['k1_ankunft','e_saeen','e_ernten','k1_kotten','e_wald','e_brett','e_schlafen','e_morgen','w_brunnen'].includes(x.id)),'die alten Anfangsszenen sind weg');
  ok(G.npcs().filter(n=>!n.fremd).every(n=>n.id==='heinz'),'in der Einführung ist nur Heinz da');
  s.film=9;s.tut={i:999,p:null,v:7,h:9};for(const k of['haus','lager','brett','brunnen'])if(s.obj[k])s.obj[k].st='ok';G.update(.6);s.bus=1;ok(!s.tut&&/zwei Aufträge/.test((G.story().task||{}).text||''),'nach der Einführung: '+(G.story().task||{}).text);
  const folge=[];const weiter=async()=>{for(let i=0;i<25;i++){while(E.CORE.time().h<9||E.CORE.time().h>18)E.CORE.offset+=60e3;G.update(.6);await sleep(1);const o=G.story().open;if(o){folge.push(o);G.sceneDone(o)}}};
  s.stats.auftrag=3;await weiter();const stu=G.story().task;ok(/Baumstumpf/.test(stu.text)&&s.wild.zeug.axt>=1,'Heinz bringt die Axt: '+stu.text);s.wild.weg.push('hi:stumpf:12.8:9.0');await weiter();ok(/Hühnerhof/.test(G.story().task.text),'danach der Hühnerhof');
  G.dev.setLevel(3);s.story.seen.k2_bruecke=1;await weiter();ok(folge.includes('w_saege')&&s.wild.zeug.saege>=1,'Level 3: Säge');ok(!folge.some(x=>/^n\d/.test(x)),'keine Szene aus der Probe');ok(G.shop().some(c=>c.cat==='zeug')&&!E.DATA.recipes.marmelade,'Werkzeug im Shop, neue Gerichte nur in der Probe');
  if(process.env.SPUR)console.log(folge.join(' '));}
 // Wer im normalen Spiel noch am alten Anfang steht (Level 1, Scheune oder Brett kaputt), kommt in die Einführung, und was schon steht, wird übersprungen
 {const st=makeStore(),E0=boot(st);await E0.GAME.init(null,'normal');const S0=E0.GAME.S;S0.film=9;S0.played=true;S0.tut=null;S0.story.seen={k1_ankunft:1,e_saeen:1};S0.story.task={scene:'e_saeen',text:'Repariere das alte Beet',goal:{repaired:'beet'},done:false};S0.obj.haus.st='ok';E0.GAME.save();
  const E1=boot(st);await E1.GAME.init(null,'normal');const S1=E1.GAME.S;ok(!!S1.tut&&!S1.story.task&&S1.obj.haus.st==='ok','alter Anfang im normalen Spiel: weiter mit der Einführung, der Kotten bleibt heil');for(let i=0;i<5;i++)E1.GAME.update(.6);ok(!!S1.tut,'und sie läuft (Schritt '+S1.tut.i+')')
  S0.obj.lager.st='ok';S0.obj.brett.st='ok';S0.lv=2;E0.GAME.save();const E2=boot(st);await E2.GAME.init(null,'normal');ok(!E2.GAME.S.tut,'wer Kotten, Scheune und Brett hat, spielt einfach weiter');E2.GAME.update(.6);E2.GAME.update(.6);ok(!!E2.GAME.story(),'ohne Fehler, Aufgabe: '+((E2.GAME.story().task||{}).text||'keine'))}
 {const st=makeStore();const E0=boot(st);await E0.GAME.init(null,'zahm');E0.GAME.S.played=true;E0.GAME.S.lv=8;E0.GAME.S.coins=777;E0.GAME.save();
  const E1=boot(st);await E1.GAME.init(null,'normal');const S1=E1.GAME.S;ok(E1.GAME.wild&&S1.lv===1&&!!S1.tut,'alter Hof: fängt einmal neu an, auf dem verlassenen Hof');ok(JSON.parse(st._m['hof2-spielstand-alt']).lv===8,'der alte Stand liegt zur Sicherheit daneben');
  S1.played=true;S1.tut=null;S1.lv=4;S1.coins=55;E1.GAME.save();const E2=boot(st);await E2.GAME.init(null,'normal');ok(E2.GAME.wild&&E2.GAME.S.lv===4&&E2.GAME.S.coins===55,'danach bleibt der neue Hof, wie er ist');
  const voll=boot({...makeStore(),getItem:k=>k==='hof2-spielstand'?JSON.stringify({...S1,wild:null,lv:8}):null,setItem:()=>{throw new Error('voll')}});await voll.GAME.init(null,'normal');ok(voll.GAME.wild&&voll.GAME.S.lv===1,'Speicher voll: startet trotzdem')}

 // Jarvis, 1.1.2027: „Erreiche Level X“ verdrängte die Bäckerei, Heinz erklärte den Hühnerhof, der schon stand
 {const E=boot(makeStore());await E.GAME.init(null,'normal');const G=E.GAME,s=G.S,lauf=async n=>{for(let i=0;i<n;i++){while(E.CORE.time().h<9||E.CORE.time().h>18)E.CORE.offset+=60e3;G.update(.6);await sleep(1);const o=G.story().open;if(o)G.sceneDone(o)}},txt=()=>(G.story().task||{}).text||'';
  s.film=9;s.played=true;s.tut=null;s.bus=2;s.lv=5;for(const id of['haus','lager','brett','beet','stand','bruecke','angel']){if(s.obj[id])s.obj[id].st='ok';const o=G.objects().find(x=>x.id===id);if(o)o.state='ok'}
  for(const x of E.STORY.scenes){if(x.id==='e_projekte')break;s.story.seen[x.id]=1}s.story.task={scene:'e_projekte',text:'Dorfprojekt: Bring Martinas Bäckerei wieder zum Laufen',goal:{project:'baeckerei'},done:false};s.story.seen.e_projekte=2;s.story.seen.k4_start=2;s.story.seen.e_hofstand=3;s.stats.stand=1;
  G.sceneDone('k4_verkauf');ok(/Bäckerei/.test(txt()),'nach dem ersten Verkauf bleibt die Bäckerei die Aufgabe ('+txt()+')');
  s.story.task={scene:'k4_verkauf',text:'Erreiche Level 8',goal:{level:8},done:false};await lauf(6);ok(/Bäckerei/.test(txt()),'Spielstand, dem sie schon verdrängt wurde: Sie kommt zurück ('+txt()+')');
  s.lv=8;await lauf(10);ok(!s.story.seen.k5_start&&/Bäckerei/.test(txt()),'die „Linde“ kommt erst nach der Bäckerei dran');s.proj.baeckerei={given:{},taler:0,st:'done',bs:0,be:0};await lauf(20);ok(!!s.story.seen.k3_baeckerei&&!!s.story.seen.k5_start&&/Linde/.test(txt()),'danach die „Linde“ ('+txt()+')')
  const sc=id=>E.STORY.scenes.find(x=>x.id===id);ok(sc('e_shop').klar.bought==='huehner'&&sc('e_huehner').klar.tiere==='huehner','Hühnerhof und Hühner schon da: Heinz erklärt sie nicht mehr');
  ok(['kuehe','schweine','trueffel'].every(k=>{const q=E.STORY.scenes.find(x=>x.when&&(x.when.tiere===k||x.when.bought===k)&&/^e_/.test(x.id));return q&&q.when.tiere===k&&!q.when.bought}),'Kühe und Schweine werden erst gelobt, wenn welche im Stall stehen')}
 {const st=makeStore(),E=boot(st);await E.GAME.init(null,'normal');const s=E.GAME.S;s.film=9;s.played=true;s.tut=null;s.bus=2;s.lv=6;for(const id of['haus','lager','brett','beet'])if(s.obj[id])s.obj[id].st='ok';E.GAME.update(.6);s.last=E.CORE.now();E.GAME.save();
  const E2=boot(st),L=[];E2.CORE.offset=E.CORE.offset+40*86400e3/60*1;E2.CORE.on('welcome',d=>L.push(d));await E2.GAME.init(null,'normal');for(let i=0;i<4;i++)E2.GAME.update(.6);const d=L[0];ok(!!d&&/^Es ist .* geworden/.test(d.jahr||''),'nach langer Pause sagt das Fenster, dass die Jahreszeit gewechselt hat ('+(d&&d.jahr)+')');
  ok(!!d&&new Set(d.rows.map(r=>r.area+r.name+r.status)).size===d.rows.length&&d.rows.findIndex(r=>r.area!=='hof')>=d.rows.filter(r=>r.area==='hof').length-(d.rows.every(r=>r.area==='hof')?1e9:0),'der Hof zuerst, Gleiches nur einmal');
  const st3=makeStore(),E3=boot(st3),L3=[];await E3.GAME.init(null,'normal');const q=E3.GAME.S;q.film=9;q.played=true;q.tut=null;q.bus=2;q.lv=6;for(const id of['haus','lager','brett','beet'])if(q.obj[id])q.obj[id].st='ok';E3.CORE.offset+=(60-E3.CORE.time().dayIndex%120+120)%120*1440e3;q.coins=9999;E3.GAME.update(.6);q.lv=9;buyAt(E3,'feld');E3.GAME.dev.finishBuild&&E3.GAME.dev.finishBuild();const f=E3.GAME.objects().find(o=>o.type==='feld'&&o.area==='hof');ok(!!f,'Feld für die Probe steht');if(f){const o3=q.obj[f.id];o3.crop=f.crop='mais';o3.welk=1;q.last=E3.CORE.now();E3.GAME.save();const E4=boot(st3);E4.CORE.offset=E3.CORE.offset+36e5;E4.CORE.on('welcome',d=>L3.push(d));await E4.GAME.init(null,'normal');for(let i=0;i<4;i++)E4.GAME.update(.6);const w=L3[0]&&L3[0].rows.find(r=>r.id===f.id);ok(!!w&&w.status==='Eingegangen, muss weg','ein eingegangenes Feld heißt nicht „reif“ ('+(w?w.status:'nicht in der Liste')+')')}}

 // Heinz guckt nach dem Rechten (heinz.js): Glocke am Ende von Level 2, dann Besuch, wenn etwas neu ist, kein Anruf am Sonntag
 {const E=boot(makeStore());await E.GAME.init(null,'probe');const G=E.GAME,s=G.S,W=E.WORLD,D=[];W.area='hof';W.hindernisse=W.hindernisse||(()=>[]);E.CHARS.npcPos=id=>id==='heinz'?{area:'hof',x:E.CHARS.x+1,z:E.CHARS.z}:null;s.tut=null;for(const q of E.STORY.scenes)s.story.seen[q.id]=1;s.story.task=null;s.bus=1;s.visit=null;E.CORE.on('dialog',d=>D.push(d.lines.map(l=>l.text||l).join(' ')));
  const stunde=h=>{const t=E.CORE.time();E.CORE.offset+=((h-t.h+24)%24)*60000;s.story.q=[];s.orders.forEach((_,i)=>{s.orders[i]=null});G.update(.6);G.update(.6)};
  G.dev.setLevel(2);s.xp=0;stunde(10);const vor=D.length;G.dev.setLevel(3);stunde(11);ok(!vor&&s.hz.gl===1&&D.some(x=>/Dann läute/.test(x)),'Heinz: Glocke hängt erst am Ende von Level 2');
  s.coins=9999;s.inv={holz:40,stein:20};buyAt(E,'huehner');G.update(.6);D.length=0;let da=0,ruf=0,bes=0;for(let i=0;i<10*24;i++){const t=E.CORE.time();stunde((Math.floor(t.h)+1.2)%24);while(D.length){const x=D.shift();if(/Sach ich doch/.test(x))da=1;if(/Telefon klingelt/.test(x))ruf++}bes=s.hz.n}
  ok(da&&bes>=1&&bes<=4,'Heinz: Kontrollgang beim neuen Hühnerhof, in zehn Tagen '+bes+' Besuche');ok(!ruf,'Heinz: Opa ruft sonntags nicht mehr an');
  ok(!E.HEINZ.fund&&!('w' in s.hz),'Heinz: kein geliehenes Werkzeug mehr')}
 console.log(`\nErgebnis: ${oks} ok, ${fails} Fehler`);process.exit(fails?1:0)})().catch(e=>{console.error(e);process.exit(2)});
