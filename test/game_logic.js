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
 return vm.runInContext(code+FAKE+gsrc+'\n;({CORE,LAYOUT,DATA,STORY,GAME,CHARS,WORLD,HOFBUCH,DEKO,TAGE,FISCHEREI,TEICH,RAST,REZEPT,MUEHLE,HOFK,HEINZ})',ctx)}
let fails=0,oks=0;
const ok=(c,m)=>{if(c){oks++;console.log('  ✓',m)}else{fails++;console.log('  ✗ FEHLER:',m)}};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const r1=v=>Math.round(v*10)/10;
async function drain(E){const t0=Date.now();while(E.GAME.queue.length&&Date.now()-t0<8000){await new Promise(r=>setImmediate(r));E.GAME.update(.6)}E.GAME.update(.6)}
// Tiere schlafen nachts: nur die wachen Stunden zählen
function wach(E,sec){while(sec>0){const h=E.CORE.time().h;if(h<6.1||h>=21.9){toH(E,6.2);continue}const d=Math.min(sec,(21.95-h)*60);adv(E,d);sec-=d}}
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
 console.log('\n1) Neues Spiel: leere Startfelder und Ruinen');
 const st=makeStore();let E=boot(st);const ev=rec(E);
 await E.GAME.init(null,'zahm');const G=E.GAME,S=G.S;
 ok(S.v===3,'Spielstand-Version 3');
 ok(S.lv===1&&S.coins===120&&S.energy===70,'Level 1, 120 Taler, Energie 70');
 const objs=G.objects(),placed=objs.filter(o=>o.movable);
 ok(placed.length===3&&placed.map(o=>o.id).join()==='p1,p2,p3'&&placed.every(o=>o.type==='feld'&&o.key==='feld'&&o.crop===null),'3 leere Startfelder (p1–p3, crop null)');
 ok(['haus','lager','stand','bruecke','angel'].every(id=>objs.find(o=>o.id===id).state==='ruine')&&!objs.some(o=>o.type==='ofen'),'Ruinen: Kotten, Scheune, Hofstand, Brücke, Steg; kein Backhaus im Lageplan');
 ok(['rathaus','baeckerei','kneipe','schule','haus_alfons','schuetzenplatz','weg:hof-dorf'].every(id=>objs.some(o=>o.id===id)),'Dorf-Gebäude vorhanden');
 ok(G.view('p1').state==='leer'&&G.marker('p1').icon==='saat','Feld: state leer, Marker saat');
 ok(G.marker('stand').icon==='lock'&&G.marker('stand').text==='Lv 4','Hofstand erst ab Level 4');
 ok(G.cap().max===50&&G.objects()===objs,'Scheunen-Ruine fasst 50; objects() stabil');
 ok(st.getItem('hof2-spielstand')===null,'Startdaten werden beim Laden NICHT gespeichert');

 console.log('\n2) Geschichte: Anfang erzählt die Einführung (test/geschichte.js), hier gibt es noch keine Szene');
 G.update(.6);let sc=(ev.scene||[])[0];ok(!sc,'keine Szene vor der ersten Lieferung');

 console.log('\n3) Säen und ernten');
 let cd=G.card('p1');ok(cd.crops&&cd.crops.find(c=>c.crop==='kartoffel').locked&&cd.actions.find(a=>a.key==='saeen:weizen').enabled&&cd.actions.find(a=>a.key==='saeen:weizen').get.weizen===4,'Karte: Sortenwahl, Kartoffel gesperrt, Weizen +4');
 let r=G.enqueue('p1','saeen:weizen');ok(r.ok,'Weizen säen');await drain(E);
 ok(E.CHARS.log.includes('do saeen')&&G.view('p1').state==='waechst'&&G.view('p1').crop==='weizen'&&S.coins===120&&S.energy===70,"avatarDo('saeen'), wächst, Saat gratis, keine Energie");
 ok(G.objects().find(o=>o.id==='p1').crop==='weizen','objects(): crop am selben Objekt');
 ok(!G.enqueue('p2','saeen:mais',{silent:true}).ok,'Mais erst ab Level 3');S.lv=3;r=G.enqueue('p2','saeen:mais');await drain(E);S.lv=1;ok(S.coins===118,'Mais-Saat kostet 2 Taler');
 adv(E,E.DATA.crops.weizen.grow+1);ok(G.view('p1').state==='reif','nach der Wachszeit reif');
 r=G.enqueue('p1','ernten');await drain(E);ok(G.inv().weizen===7&&S.energy===69&&G.view('p1').state==='leer'&&G.view('p1').crop===null,'geerntet: 3+4 Weizen, Feld wieder leer');
 ok(!G.enqueue('p1','ernten',{silent:true}).ok,'leeres Feld kann nicht geerntet werden');
 ok(st.getItem('hof2-spielstand')!==null,'nach dem Spielen gespeichert');

 console.log('\n4) Kotten reparieren, Holz, Scheune');
 await scenesDone(E);
 const c0=S.coins,e0=S.energy;r=G.enqueue('haus','reparieren');ok(r.ok,'Reparatur eingereiht');await drain(E);
 ok(E.CHARS.log.includes('do bauen')&&G.view('haus').state==='bau'&&S.coins===c0-30&&S.energy===e0-3,"hämmert ('bauen'), Bau läuft, 30 Taler/3 Energie");
 adv(E,31);ok(G.view('haus').state==='ok','Kotten fertig');
 await wood(E,4);r=G.enqueue('lager','reparieren');ok(r.ok,'Scheune reparieren');await drain(E);G.dev.finishBuild();ok(G.cap().max===100,'Scheune fasst 100');
 ok(G.view('brett').state==='ruine'&&G.orders().length===0,'Auftragsbrett ist eine Ruine, keine Aufträge');
 await wood(E,2);r=G.enqueue('brett','reparieren');ok(r.ok,'Auftragsbrett reparieren');await drain(E);G.dev.finishBuild();
 ok(G.view('brett').state==='ok'&&G.orders().length===2&&G.orders()[0].from==='aenne'&&!G.orders()[1].wait,'Brett steht: 2 Aufträge hängen');

 console.log('\n5) Schlafen');
 toH(E,15);ok(!G.canSleep().ok,'15 Uhr: '+G.canSleep().why);
 toH(E,21.5);ok(!G.canSleep().ok,'21:30: '+G.canSleep().why);toH(E,22.5);ok(G.canSleep().ok,'22:30: Schlafen möglich');G.dev.sowAll('weizen');G.dev.energy(10);
 r=G.sleep();ok(r.ok,'sleep() → Figur geht zum Kotten');await drain(E);
 const t6=E.CORE.time();ok(Math.abs(t6.h-6)<.05&&S.energy>=70&&(ev.sleep||[]).length===1&&S.off===E.CORE.offset,'06:00, Energie voll, Ereignis sleep, Uhr-Versatz gespeichert ('+t6.label+')');
 ok(G.objects().filter(o=>o.type==='feld'&&o.crop).every(o=>G.view(o.id).state==='reif'),'übersprungene Nacht zählt: Felder reif');

 console.log('\n6) Aufträge, Level 2');
 await harvestAll(E,'weizen');for(const o of G.orders())if(!o.wait&&o.can)G.deliver(o.id);
 await harvestAll(E,'mais');for(const o of G.orders())if(!o.wait&&o.can)G.deliver(o.id);
 ok(S.stats.auftrag>=1,'Aufträge geliefert: '+S.stats.auftrag);if(S.lv<2)G.dev.xp(G.xpNeed(S.lv)-S.xp);
 const lu=(ev.levelup||[]).find(l=>l.lv===2);ok(lu&&lu.unlocks.includes('Im Laden: Hühnerhof'),'Level 2: '+(lu?lu.unlocks.join('; '):'-'));

 console.log('\n7) Shop, Bauzeit, Platzieren');
 let sh=G.shop();ok(sh.map(c=>c.cat).join()==='tiere,vieh,felder,baeume,gebaeude,deko','Kategorien inkl. gebaeude');
 const hh=sh[0].items.find(i=>i.key==='huehner');ok(hh.price===60&&hh.time===90&&hh.max===1,'Hühnerhof 60 Taler, Bauzeit 90 s');
 ok(sh[2].items.length===1&&sh[2].items[0].key==='feld'&&sh[2].items[0].price===Math.round(35*1.42**3/5)*5,'nur ein Feld im Shop, Preis 100 (3 vorhanden)');
 ok(sh[4].items[0].key==='ofen'&&sh[4].items[0].why==='Ab Level 4','Backhaus im Shop ab Level 4');
 ok(!G.canPlace('huehner',-5,10,0).ok&&!G.canPlace('huehner',0,2.5,0).ok&&!G.canPlace('huehner',90,0,0).ok,'Pättken / Feld / außerhalb abgelehnt');
 toH(E,9);G.dev.coins(500);const spot=G.findSpot('huehner');const oa=(ev.objs||[]).length;r=G.buy('huehner',spot.x,spot.z,0);const hid=r.id;
 ok(r.ok&&ev.objs.length===oa+1&&ev.objs[oa].added[0]===hid,'gekauft '+hid+", 'objs' added");
 let hv=G.view(hid);ok(hv.state==='bau'&&hv.left>0&&G.marker(hid).bau&&G.card(hid).actions.filter(a=>a.key!=='gem:skip').length===0&&/Baustelle/.test(G.card(hid).status),'Baustelle: '+G.card(hid).status);
 adv(E,45);ok(G.view(hid).progress>=.45&&G.view(hid).progress<=.55&&G.view(hid).ready===0,'halb gebaut, noch keine Eier');
 const pmv=G.findSpot(hid,spot.x+1,spot.z+1);r=G.move(hid,pmv.x,pmv.z,0);ok(r.ok&&G.view(hid).state==='bau','Verschieben während der Bauzeit ohne Zeitverlust');
 adv(E,61);hv=G.view(hid);ok(hv.state==='ok'&&hv.count===0&&hv.plaetze===2&&hv.ready===0&&hv.locked===false&&typeof hv.asleep==='boolean','fertig: leerer Stall mit 2 Plätzen');
 adv(E,121);ok(G.view(hid).ready===0,'ohne Hühner keine Eier');G.dev.coins(500);for(const n of[1,2]){r=G.buyTier('t_huhn');ok(r.ok&&r.tiere===n,'Huhn '+n+' gekauft')}ok(!G.buyTier('t_huhn').ok,'drittes Huhn: kein Platz');ok(!G.remove(hid).ok,'Stall lässt sich im normalen Spiel nicht abbauen');
 adv(E,1);wach(E,E.DATA.types.huehner.every+1);ok(G.view(hid).ready===2,'nach einer Runde 2 Eier, neue Hühner kommen satt an');G.enqueue(hid,'sammeln');await drain(E);ok(G.inv().ei===2,'2 Eier');wach(E,E.DATA.types.huehner.every+1);G.enqueue(hid,'sammeln');await drain(E);wach(E,E.DATA.types.huehner.every+1);ok(G.view(hid).ready===0&&G.view(hid).hungrig,'nach der Runde haben sie Hunger');G.dev.give('huehnerfutter',-(S.inv.huehnerfutter||0));G.dev.give('huehnerfutter',2);G.enqueue(hid,'fuettern');await drain(E);ok(!G.view(hid).hungrig&&!(S.inv.huehnerfutter>0),'gefüttert: zwei Säcke');wach(E,E.DATA.types.huehner.every+1);ok(G.view(hid).ready===2,'und legen wieder');G.enqueue(hid,'sammeln');await drain(E);
 const p3=G.objects().find(o=>o.id==='p3'),mv=G.findSpot('p3',12,9,1);r=G.move('p3',mv.x,mv.z,1);ok(r.ok&&p3.rot===1&&p3.stand[0]===r1(p3.x+3),'Feld p3 verschoben und gedreht');
 const dk=buyAt(E,'d_kuebel');ok(dk.ok&&G.marker(dk.id)===null&&G.card(dk.id).actions.length===0,'Deko ohne Marker/Aktion');
 const c1=S.coins;r=G.remove(dk.id);ok(r.ok&&S.coins===c1+7,'Deko abgebaut, halber Preis zurück');

 console.log('\n8) Ausbau mit Bauzeit');
 G.dev.coins(500);for(let i=0;i<3;i++){G.dev.sowAll('weizen');G.dev.ripeAll();G.enqueue('p1','ernten');await drain(E)}
G.dev.setLevel(3);S.obj.p1.n=0;ok(!/benutzen/.test(G.card('p1').upgrade.why||'')&&!G.card('p1').meister,'Ausbau ohne „erst benutzen“, im normalen Spiel noch keine Sterne');S.inv.holz=0;ok(/Baustoff/.test(G.card('p1').upgrade.why),'ohne Holz und Steine kein Ausbau');G.dev.give('holz',3);G.dev.give('stein',2);
 const m0=S.coins;r=G.upgrade('p1');ok(r.ok&&r.wartet&&S.coins===m0&&G.queue.some(j=>j.kind==='ausbau'),'Ausbau: erst geht die Figur hin und hämmert, bezahlt wird beim Baubeginn');ok(G.upgrade('p1').ok===false,'Derselbe Ausbau steht nicht doppelt in der Warteschlange');
 await drain(E);r={ok:G.view('p1').upgrading,time:Math.round((S.obj.p1.ue-S.obj.p1.ub)/1000)};ok(E.CHARS.log.includes('do bauen')&&S.coins<m0&&r.ok&&G.card('p1').stars===1&&G.view('p1').upgrading&&r.time===60,'Ausbau bezahlt, ★2 in 60 s');
 ok(G.card('p1').upgrade.busy,'Karte: wird ausgebaut');adv(E,61);ok(G.card('p1').stars===2,'★2 nach der Bauzeit');

 console.log('\n9) Dorf, Nachbarn, Werner');
 if(S.lv<3)ok(!G.enqueue('weg:hof-dorf','reisen',{silent:true}).ok,'Lv '+S.lv+': noch nicht ins Dorf');G.dev.setLevel(3);
 r=G.enqueue('weg:hof-dorf','reisen');await drain(E);ok(E.CHARS.area==='dorf'&&S.stats.dorf===1&&S.area==='dorf','ins Dorf gereist');
 r=G.enqueue('weg:dorf-hof','reisen');await drain(E);G.enqueue('weg:hof-wald','reisen');await drain(E);
 toH(E,11.2);const pa=G.npcPlan('alfons');ok(pa&&pa.area==='dorf','Werner hat einen Tagesplan ('+pa.label+')');
 const ach=E.CHARS.log.length;r=G.enqueue('npc:alfons','sprechen');await drain(E);
 ok(E.CHARS.area==='dorf'&&E.CHARS.log.slice(ach).filter(x=>x.startsWith('reise')).join()==='reise hof,reise dorf','vom Wald zu Werner: Umstieg über den Hof');
 const dlg=(ev.dialog||[]).slice(-1)[0];ok(dlg&&dlg.name==='Werner','Gespräch mit Werner: '+(dlg?dlg.lines.join(' / '):'-'));
 const na=G.npc('alfons');ok(na&&na.area==='dorf'&&na.home==='tuer_alfons','npc(alfons): area dorf, home tuer_alfons');
 toH(E,3);ok(G.npcs().every(n=>n.act==='weg'&&G.npc(n.id).spot===G.npc(n.id).home),'nachts alle zu Hause (tuer_<id>)');
 const check=(E2,label)=>{let clash=[],hops={};for(const id of E2.GAME.npcs().map(n=>n.id)){let last=null,h=0;for(let x=0;x<24;x+=.5){const a=E2.GAME.npcPlan(id,{h:x}).area;if(last&&a!==last)h++;last=a}hops[id]=h}
  for(let x=0;x<24;x+=.25){const at={};for(const n of E2.GAME.npcs()){const p=E2.GAME.npcPlan(n.id,{h:x});if(p.act==='weg')continue;if(at[p.spot])clash.push(x+' '+p.spot);at[p.spot]=1}}
  ok(!clash.length&&Object.values(hops).every(h=>h<=2),label+': keine Überschneidung, Gebietswechsel/Tag '+JSON.stringify(hops)+(clash.length?' '+clash.slice(0,4).join(','):''))};
 check(E,'Tagespläne vorher');

 console.log('\n10) Angelsteg, Pause, Brücke');
 G.dev.coins(1000);await wood(E,10);G.enqueue('angel','reparieren');G.enqueue('bruecke','reparieren');await drain(E);G.dev.finishBuild();
 let fishSeen=0;E.CORE.on('fish:start',()=>{fishSeen++;setImmediate(()=>G.fishResult(true))});
 toH(E,10);r=G.enqueue('angel','angeln');await drain(E);ok(fishSeen===1&&G.inv().fisch>=1,'Forelle gefangen');
 ok(G.view('angel').cooldown>=170&&G.marker('angel').pause&&!G.enqueue('angel','angeln',{silent:true}).ok,'Pause: cooldown '+G.view('angel').cooldown+' s, Angeln gesperrt');
 ok(/verscheucht/.test(G.card('angel').status),'Karte: '+G.card('angel').status);adv(E,181);ok(G.enqueue('angel','angeln',{silent:true}).ok,'nach 3 min wieder angeln');await drain(E);

 console.log('\n11) Backhaus aus dem Shop');
 G.dev.setLevel(4);const ov=buyAt(E,'ofen');ok(ov.ok&&G.objects().find(o=>o.id===ov.id).type==='ofen','Backhaus gekauft ('+ov.id+')');
 G.dev.give('weizen',3);r=G.enqueue(ov.id,'backen:brot');ok(r.ok,'Brot backen');await drain(E);adv(E,E.DATA.recipes.brot.time+1);G.enqueue(ov.id,'holen');await drain(E);ok(G.inv().brot===1,'1 Brot');

 console.log('\n12) Dorfprojekt Bäckerei');
 if(!G.admin){G.dev.setLevel(5);const a=G.card(ov.id).actions.find(a=>a.key==='backen:butterkuchen');ok(a&&!a.enabled&&a.why==='Nach der Bäckerei','Butterkuchen erst nach der Bäckerei');r=G.enqueue(ov.id,'backen:butterkuchen');ok(!r.ok,'und lässt sich auch nicht backen: '+r.msg);E.GAME.S.lv=4}
 let pj=G.project('baeckerei');ok(pj.state==='gesperrt'&&pj.why==='Ab Level 5','Bäckerei ab Level 5');
 ok(G.project('kneipe').locked,'„Linde“ gesperrt');
 G.dev.setLevel(5);pj=G.project('baeckerei');ok(pj.state==='offen'&&G.marker('baeckerei').icon==='hammer','Bäckerei offen, Hammer-Marker');
 for(const x of pj.items)G.dev.give(x.item,Math.ceil(x.need/2));G.dev.coins(100);r=G.projectGive('baeckerei');ok(r.ok&&!r.full,'teilweise abgegeben: '+JSON.stringify(r.given));
 for(const x of G.project('baeckerei').items)G.dev.give(x.item,x.need);G.dev.coins(1000);r=G.projectGive('baeckerei');ok(r.ok&&r.full&&G.project('baeckerei').state==='bau','alles da → Bau');
 const jp=G.npcPlan('aenne',{h:8}).label;adv(E,G.project('baeckerei').left+1);ok(G.project('baeckerei').done&&(ev.town||[]).some(x=>x.id==='baeckerei')&&G.view('baeckerei').open,"fertig: 'town', view.open");
 ok(G.npcPlan('aenne',{h:8}).label!==jp,'Martinas Tagesplan wechselt: '+G.npcPlan('aenne',{h:8}).label);
 G.dev.give('weizen',2);G.dev.give('milch',2);G.dev.give('ei',1);ok(G.card(ov.id).actions.find(a=>a.key==='backen:butterkuchen').enabled,'neues Rezept Butterkuchen');
 ok(G.project('kneipe').why==='Ab Level 8','„Linde“ ab Level 8');

 console.log('\n13) Hofstand');
 {const l=S.lv;S.lv=3;ok(!G.enqueue('stand','reparieren',{silent:true}).ok,'Lv 3: Hofstand noch nicht');S.lv=l}G.dev.setLevel(7);await wood(E,8);G.dev.coins(1000);
 r=G.enqueue('stand','reparieren');ok(r.ok,'Hofstand reparieren');await drain(E);G.dev.finishBuild();G.dev.give('weizen',4);
 r=G.stallPut(0,'weizen',2,2);ok(r.ok,r.msg);adv(E,G.stall().slots[0].left+1);ok(G.stall().slots[0].sold&&S.stats.stand===1,'verkauft');G.stallCollect(0);

 console.log('\n14) Schweine, Trüffel, Kirschen, „Linde“');
 G.dev.setLevel(9);G.dev.coins(6000);toH(E,10);
 ok(G.shop().flatMap(c=>c.items).find(i=>i.key==='trueffel').locked,'Trüffelschweinehof: Lv 9 noch gesperrt');
 S.lv=11;const sw=buyAt(E,'schweine'),ki=buyAt(E,'kirsche');S.lv=9;ok(sw.ok&&ki.ok,'gekauft und fertig gebaut');G.buyTier('t_schwein');G.buyTier('t_schwein');adv(E,1);
 wach(E,E.DATA.types.schweine.every+1);ok(G.view(sw.id).ready===2,'2 Speck nach einer Runde');adv(E,E.DATA.types.kirsche.grow+1);G.enqueue(ki.id,'ernten');await drain(E);ok(G.inv().kirschen===4,'4 Kirschen');
 for(const x of G.project('kneipe').items)G.dev.give(x.item,x.need);r=G.projectGive('kneipe');G.dev.finishBuild();ok(G.project('kneipe').done,'„Linde“ wieder offen');
 check(E,'Tagespläne nach den Projekten');

 console.log('\n14b) Ausbau: so lange keine Produktion');
 {G.dev.setLevel(9);G.dev.coins(9000);G.dev.give('holz',60);G.dev.give('stein',40);toH(E,8);const kk=buyAt(E,'huehner');const id=(kk.ok?kk.id:G.objects().find(o=>o.type==='huehner').id),so=S.obj[id];if(!so.tiere)G.buyTier('t_huhn',id);so.n=99;so.stars=1;so.ready=0;so.acc=0;so.last=E.CORE.now();
  r=G.upgrade(id,true);const dauer=r.time;ok(r.ok&&G.card(id).upgrade.busy&&/Pause/.test(G.card(id).status),'Hühnerhof im Ausbau: '+G.card(id).status);
  adv(E,dauer-2);ok(so.up&&so.ready===0&&so.acc<50,'während des Ausbaus keine Eier ('+dauer+' s)');adv(E,3);ok(!so.up&&so.stars===2&&so.acc<=3000,'Ausbau fertig, Eier zählen erst ab jetzt');toH(E,9);so.ready=0;so.acc=0;so.satt=1;so.last=E.CORE.now();wach(E,E.DATA.types.huehner.every+1);ok(G.view(id).ready>0,'danach legen sie wieder');
  so.up=3;so.ub=E.CORE.now();so.ue=so.ub+60000;so.ready=1;G.update(.6);for(const k in S.inv)if(S.inv[k]>5)S.inv[k]=5;r=G.enqueue(id,G.card(id).actions[0].key);ok(r.ok,'fertige Eier kann man im Ausbau noch holen');await drain(E);G.dev.finishBuild();G.update(.6);
  const of=G.objects().find(o=>o.type==='ofen'),oo=S.obj[of.id];if(oo.rec){oo.rec=null;oo.end=0}oo.stars=1;oo.n=99;G.dev.give('weizen',8);G.dev.give('holz',5);G.dev.give('stein',20);G.dev.energy(60);r=G.enqueue(of.id,'backen:brot');await drain(E);const rest=G.card(of.id).left;r=G.upgrade(of.id,true);adv(E,r.time-2);const r2=Math.round(oo.rest/1000);ok(Math.abs(r2-rest)<=2&&G.view(of.id).busy,'Backhaus: der Teig wartet ('+rest+' s, nach dem Ausbau noch '+r2+' s)');
  adv(E,3);ok(oo.stars===2&&oo.end>E.CORE.now(),'danach backt er weiter');adv(E,rest+2);ok(G.view(of.id).ready,'und wird fertig');G.enqueue(of.id,'holen');await drain(E);
  oo.up=3;oo.ub=E.CORE.now();oo.ue=oo.ub+60000;ok(!G.enqueue(of.id,'backen:brot',{silent:true}).ok&&!oo.rec,'im Ausbau kann man nicht backen');G.dev.finishBuild();G.update(.6);
  const an=S.obj.angel;an.cd=0;if(an.st==='ok'){an.up=2;an.ub=E.CORE.now();an.ue=an.ub+60000;ok(!G.enqueue('angel','angeln',{silent:true}).ok,'im Ausbau kann man nicht angeln');G.dev.finishBuild();G.update(.6)}}

 console.log('\n15) Wahl, Bürgermeister, Investitionen, Gemeindekasse');
 for(const x of E.STORY.scenes)if(x.chapter<6)S.story.seen[x.id]=1;await scenesDone(E);
 ok(G.election().phase==='keine','Lv 9: noch keine Wahl');G.dev.setLevel(10);G.update(.6);
 let el=G.election();ok(el.phase==='offen'&&el.canRun&&!G.mayor().is,'Lv 10 + beide Projekte: Wahl ausgerufen, NICHT automatisch Bürgermeister');
 ok(G.card('rathaus').actions.some(a=>a.panel==='wahl')&&G.marker('rathaus').icon==='wahl','Rathaus: Kandidieren (panel wahl, Marker wahl)');
 r=G.electionRun();el=G.election();ok(r.ok&&el.options.length===6&&el.rivals.length===2&&el.rivals.every(x=>x.program.length===2),'Kandidatur: 6 Vorhaben, 2 Gegner ('+el.rivals.map(x=>x.name+': '+x.program.join(' + ')).join(' | ')+')');
 console.log('    Vorhaben:',el.options.map(o=>o.name+' ['+o.kind+', '+o.difficulty+', Beliebtheit '+o.popularity+']').join(' | '));
 ok(!G.electionPick([el.options[0].id]).ok,'genau 2 wählen');
 const inv2=el.options.filter(o=>o.kind==='invest').map(o=>o.id),pick=(inv2.length>=2?inv2:el.options.map(o=>o.id)).slice(0,2);
 r=G.electionPick(pick);ok(r.ok&&G.election().phase==='wahlkampf'&&G.election().days===2,'Wahlprogramm: '+pick.join(', ')+' – Wahlkampf 2 Tage');
 ok(!G.electionVote().ok,'Wahl erst nach dem Wahlkampf');
 ok(!G.investStart(pick[0]).ok,'Investieren nur im Amt');
 toH(E,13.5);const rp=G.npcPlan('gisela');ok(rp&&rp.area==='dorf'&&G.card('npc:gisela').rival,'Gegnerin Renate hat im Wahlkampf einen Tagesplan ('+rp.label+')');
 const rt=G.talk('ludger');ok(rt&&rt.lines.length>=1,'Jürgen: '+(rt?rt.lines.join(' / '):'-'));
 const p0=G.election().poll;for(const id of['heinz','aenne','jupp','marlies','alfons'])G.dev.hearts(id,10);toH(E,12);
 for(const id of['heinz','jupp']){if(G.npcPlan(id).act!=='weg'){G.enqueue('npc:'+id,'sprechen');await drain(E)}}
 const p1=G.election().poll;ok(p1.du>p0.du&&p1.total===40,'Umfrage (40 Stimmen) steigt mit Vertrauen/Wahlkampf: '+JSON.stringify(p0)+' → '+JSON.stringify(p1));
 G.dev.campaignEnd();ok(G.election().phase==='wahl'&&G.election().canVote,'Wahltag');
 r=G.electionVote();ok((r.result.winner==='du')===r.result.won&&'tie' in r.result,'winner passt zu won, Gleichstand-Feld vorhanden');ok(r.ok&&r.result.won&&G.mayor().is&&G.election().phase==='amt'&&(ev.mayor||[]).length>=1,'gewählt: '+JSON.stringify(r.result.votes));
 await scenesDone(E,true);
 ok(G.story().progress&&['k6_wahlabend','k6_sieg'].every(id=>S.story.seen[id]),'Szenen k6_wahlabend und k6_sieg gespielt');
 el=G.election();ok(el.promises.length===2&&el.termLeft===E.CORE.YDAYS&&el.term===120&&el.termText==='12 Monate','Amtszeit ein Spieljahr ('+el.term+' Tage), 2 Versprechen: '+el.promises.map(x=>x.name).join(', '));
 ok(/Amtsjahr: noch 12 Monate/.test(el.text),'Statustext: '+el.text);
 ok(G.invests().length===7&&G.card('rathaus').actions.some(a=>a.panel==='rathaus'),'7 Investitionen, Rathaus: Investitionen planen');
 G.dev.give('holz',200);G.dev.give('brot',30);G.dev.give('speck',20);G.dev.coins(9000);G.dev.setLevel(12);
 const one=pick.find(id=>G.invest(id).can)||pick[0];r=G.investStart(one);ok(r.ok&&G.invest(one).state==='bau'&&r.time>=1440,'Investition '+one+': '+r.time+' s Bauzeit');
 adv(E,r.time+1);ok(G.invest(one).done&&(ev.town||[]).some(x=>x.id===one),"fertig, 'town'");
 for(let i=0;i<4;i++){G.update(.6);const o=G.story().open;if(o){if(o==='i_'+one)ok(true,'Abschluss-Szene '+o);G.sceneDone(o)}await sleep(2)}
 ok(G.election().promises.find(x=>x.id===one).done,'Versprechen 1 gehalten');
 for(const id of['markt','strasse_hof'])if(!G.invest(id).done){G.investStart(id);G.dev.finishBuild()}
 ok(G.stall().max===(G.card('stand').stars===1?8:9)&&G.priceRange('weizen')[1]===5,'Wochenmarkt: 3 Plätze mehr, Weizen bis 5 Taler');
 r=G.kasseGive(100);ok(r.ok&&S.stats.kasse===100,'kasseGive: '+r.msg);
 const k0=S.coins;adv(E,1441);ok(S.coins>k0,'Gemeindekasse zahlt: +'+(S.coins-k0)+' Taler');
 const sz0=(ev.scene||[]).length;adv(E,31*1440);await scenesDone(E,true);ok((ev.scene||[]).slice(sz0).some(x=>/^w_zwischen_/.test(x.id)&&x.lines[0].who==='alfons'),'Zwischenstand von Werner zur neuen Jahreszeit');
 const tr0=G.election().trust,h0=G.npcs().map(n=>n.hearts),allKept=G.election().promises.every(x=>x.done);G.dev.termEnd();el=G.election();
 if(!allKept)ok(el.trust<tr0&&G.npcs().every((n,i)=>n.hearts===Math.max(0,h0[i]-1))&&el.record.broken>=1,'Versprechen gebrochen: Dorfvertrauen '+tr0+' → '+el.trust+', −1 Herz');
 else ok(el.trust>=tr0&&el.record.kept===2,'beide Versprechen gehalten: Vertrauen '+tr0+' → '+el.trust);
 ok(el.phase==='offen'&&G.mayor().is,'Neuwahl: man muss sich neu aufstellen (noch im Amt)');
 await scenesDone(E,true);
 G.electionRun();const opts2=G.election().options.map(o=>o.id);G.electionPick(opts2.slice(0,2));
 for(const id of G.npcs().map(n=>n.id)){S.npc[id].hearts=0;S.npc[id].pts=0}S.trust=0;S.elect.record.broken=3;G.dev.campaignEnd();
 r=G.electionVote();ok(r.result.winner!=='du'&&!r.result.won,'Niederlage: winner = Gegner');ok(r.ok&&!r.result.won&&!G.mayor().is&&G.election().phase==='fremd'&&G.election().fremd,'Neuwahl verloren: '+(G.election().fremd||{}).name+' regiert ('+JSON.stringify(r.result.votes)+')');
 await scenesDone(E,true);
 ok(!G.investStart('bus').ok,'Gegner im Amt: keine Investitionen');G.dev.termEnd();ok(G.election().phase==='offen','nach dessen Amtszeit wieder Wahl');


 console.log('\n16) Speichern / Neuladen / Offline');
 const ids=G.objects().filter(o=>o.movable).map(o=>o.id+'@'+o.x+','+o.z+','+o.rot+','+o.state+','+(o.crop||'')).join(' ');G.dev.save();
 const lvS=S.lv,coinsS=S.coins,offS=E.CORE.offset,phS=G.election().phase;
 const E2=boot(st);E2.CHARS.place=(a)=>{E2.CHARS.area=a};await E2.GAME.init(null,'zahm');E2.GAME.update(.1);
 ok(E2.CORE.offset>=offS,'Uhr-Versatz (Schlafen) wiederhergestellt');
 ok(E2.GAME.S.lv===lvS&&E2.GAME.S.coins===coinsS&&E2.GAME.election().phase===phS&&E2.GAME.project('kneipe').done,'Level, Taler, Wahlphase, Projekte gleich');
 ok(E2.GAME.objects().filter(o=>o.movable).map(o=>o.id+'@'+o.x+','+o.z+','+o.rot+','+o.state+','+(o.crop||'')).join(' ')===ids,'platzierte Objekte gleich (Lage, Drehung, Zustand, Sorte)');
 const E3s=makeStore();E3s.setItem('hof2-spielstand',JSON.stringify({v:2,obj:{},savedAt:Date.now(),played:true,lv:9,coins:9999}));
 const E3=boot(E3s);await E3.GAME.init(null,'zahm');ok(E3.GAME.S.lv===1&&E3.GAME.S.coins===120,'alter Spielstand (v2) wird verworfen');
 const st4=makeStore(),E4=boot(st4);await E4.GAME.init(null,'zahm');E4.GAME.dev.coins(500);E4.GAME.dev.setLevel(2);const b4=buyAt(E4,'huehner',0,false);E4.GAME.dev.save();const off4=E4.CORE.offset;
 const E5=boot(st4);E5.CORE.offset=off4+300e3;await E5.GAME.init(null,'zahm');E5.GAME.update(.6);ok(E5.GAME.view(b4.id).state==='ok','Bauzeit läuft offline weiter');

 console.log('\n17) Cloud (Attrappe)');
 const sets=[];const mkClaude=(doc,fromCache)=>({use:async k=>k==='user'?{id:async()=>'u1'}:{doc:p=>({get:async()=>({exists:!!doc,data:()=>doc,metadata:{fromCache}}),set:async x=>{sets.push([p,x])}})}});
 const E6=boot(makeStore(),{window:{claude:mkClaude(null,false)}});await E6.GAME.init(null,'zahm');await sleep(50);ok(sets.length===0,'frisches Spiel: nichts geschrieben');
 E6.GAME.enqueue('p1','saeen:weizen');await drain(E6);E6.GAME.dev.save();await sleep(2700);ok(sets.length===1&&sets[0][0]==='data/users/u1/hof2','nach dem Spielen: Cloud-Dokument');
 const saved=JSON.parse(st.getItem('hof2-spielstand'));const cloudDoc={json:JSON.stringify(Object.assign({},saved,{savedAt:Date.now()+9e9,coins:4242})),savedAt:Date.now()+9e9};
 const E7=boot(makeStore(),{window:{claude:mkClaude(cloudDoc,false)}});await E7.GAME.init(null,'zahm');ok(E7.GAME.S.coins===4242,'neuerer Cloud-Stand übernommen');

 console.log('\n18) Ohne STORY: Ersatz-Tipps');
 {const E8=boot(makeStore(),null,true);await E8.GAME.init(null,'zahm');E8.GAME.update(.6);ok(E8.GAME.tip()&&E8.GAME.tip().id==='saat','Tipp: säen');E8.GAME.tipPause();ok(E8.GAME.tip()===null,'tipPause');}

 console.log('\n19) Karten');
 {const E9=boot(makeStore());await E9.GAME.init(null,'zahm');ok(!E9.GAME.daily&&!E9.DATA.daily&&!E9.GAME.S.daily,'keine Tagesaufgaben mehr');
  // Umkippen um 2 Uhr: müde um 0 und 1 Uhr, um 2 Uhr nach Hause, am nächsten Tag halbe Energie
  const G9=E9.GAME,S9=G9.S;S9.tut=null;S9.played=true;S9.bus=1;S9.film=null;const ev9=[];for(const k of['muede','umkippen'])E9.CORE.on(k,d=>ev9.push(k+(d&&d.s||'')));E9.CORE.on('sleep',d=>ev9.push('schlaf'+(d.kipp?'K':'')));
  const vor=async h=>{for(let i=0;i<400&&!(Math.abs(E9.CORE.time().h-h)<.11);i++){E9.CORE.offset+=5e3;G9.update(.6);await sleep(0)}};await vor(23.5);S9.energy=60;const tg=E9.CORE.time().dayIndex;
  await vor(.5);await vor(1.5);ok(ev9.join()==='muede1,muede2','0 und 1 Uhr: müde ('+ev9.join()+')');for(let i=0;i<40&&!ev9.includes('schlafK');i++){E9.CORE.offset+=3e3;G9.update(.6);await sleep(0)}
  const z=E9.CORE.time();ok(ev9.join()==='muede1,muede2,umkippen,schlafK'&&Math.abs(z.h-6)<.2&&z.dayIndex===tg+1,'2 Uhr: umgekippt, aufgewacht um '+z.label+' ('+ev9.join()+')');ok(S9.energy===Math.round(G9.hud().energyMax/2),'nur halbe Energie: '+S9.energy+' von '+G9.hud().energyMax)}
 let bad=0;for(const o of G.objects()){const c=G.card(o.id);if(!c||!c.title||!c.status){bad++;console.log('    leer:',o.id)}}ok(!bad,'alle Karten vollständig');
 for(const id of['rathaus','baeckerei','kneipe','schuetzenplatz','haus',ov.id])console.log('    '+G.card(id).title+' – '+G.card(id).status);

 console.log('\n19b) Testhof (Admin)');
 {const sa=makeStore(),N=boot(sa);await N.GAME.init(null,'normal');N.GAME.dev.coins(77);N.GAME.dev.save();const vor=sa.getItem('hof2-spielstand');
  const T=boot(sa);await T.GAME.init(null,'admin');const g=T.GAME;g.update(.6);
  N.HOFBUCH.ware('kartoffel',4);ok(N.GAME.buch()===null&&!N.GAME.S.buch,'normale Version: kein Hofbuch');
  ok(g.S.lv===T.DATA.maxLv&&g.S.placed.length===0&&g.objects().every(o=>o.state==='ok'||o.id==='ladestelle'),'Testhof: höchstes Level, leer, nichts kaputt');
  const alle=g.shop().flatMap(c=>c.items);ok(alle.every(i=>(i.vieh||!i.locked)&&i.afford&&i.time===0),'alles im Shop frei und sofort fertig ('+alle.length+')');
  const r=[];for(const k of['huehner','kuehe','schweine','trueffel','ofen','trueffel']){const b=buyAt(T,k,r.length%4,false);r.push(b.ok)}g.update(.6);ok(r.every(Boolean)&&g.objects().every(o=>o.state==='ok'||o.id==='ladestelle'),'alle Ställe gekauft, auch zweimal');
  const k1=g.objects().find(o=>o.type==='kuehe');{const e0=g.card(k1.id).meister;for(let i=1;i<4;i++)g.adminDo.stern(k1.id);const e3=g.card(k1.id).meister;ok(e0.st===0&&e0.ab===100&&e3.st===3&&e3.n===500&&e3.jetzt.join()==='10,15,10','Sterne: 100, 250, 500-mal benutzt');g.S.orders[0]={id:'st',slot:0,from:'heinz',items:{milch:2},coins:100,xp:10,note:''};ok(g.orders()[0].stern===10,'goldener Stern: Milch bringt im Auftrag 10 % mehr');g.dev.give('milch',2);const c0=g.S.coins;g.deliver('st');ok(g.S.coins===c0+110,'und wird auch so bezahlt');g.adminDo.stern(k1.id);ok(g.card(k1.id).meister.st===0,'Sterne wieder weg')}const holzV=g.S.inv.holz,up=g.upgrade(k1.id,true);ok(g.S.inv.holz<holzV,'Ausbau kostet im Testhof Holz');g.update(.6);ok(up.ok&&g.view(k1.id).upgrading&&g.view(k1.id).stars===1,'Ausbau: Baustelle läuft');g.dev.finishBuild();g.update(.6);ok(g.view(k1.id).stars===2,'Ausbau fertig');for(let i=0;i<3;i++)g.buyTier('t_kuh',k1.id);ok(g.view(k1.id).count===3,'3 Kühe auf Stufe 2');g.adminDo.stufe(k1.id,-1);ok(g.view(k1.id).stars===1&&g.view(k1.id).count===2,'Stufe runter: 2 Kühe passen noch');ok(g.stall().max===5,'Hofladen Stufe 1: 5 Plätze');
  ok(g.orders().length===2,'Auftragsbrett Stufe 1: 2 Aufträge');for(let i=0;i<4;i++)g.adminDo.stufe('brett',1);g.update(.6);ok(g.orders().filter(o=>!o.wait).length===6&&g.view('brett').stars===5,'Auftragsbrett Stufe 5: 6 Aufträge hängen');for(let i=0;i<5;i++)g.adminDo.stufe('brett',-1);ok(g.orders().length===0&&g.view('brett').state==='ruine','Brett als Ruine: keine Aufträge');g.adminDo.stufe('brett',1);
  {const alt=JSON.parse(JSON.stringify(N.GAME.S));delete alt.brettNeu;alt.obj.brett={stars:1,n:0};alt.savedAt=1;alt.orders=[0,1,2,3].map(i=>({id:'x'+i,slot:i,from:'heinz',items:{weizen:1},coins:5,xp:2,hearts:1,note:''}));const sb=makeStore();sb.setItem('hof2-spielstand',JSON.stringify(alt));const B=boot(sb);await B.GAME.init(null,'normal');ok(B.GAME.card('brett').stars===3&&B.GAME.orders().map(o=>o.id).join()==='x0,x1,x2,x3','alter Spielstand: Brett Stufe 3, alle 4 Aufträge bleiben');
   alt.placed=[{id:'p90',key:'feld',x:0,z:-4,rot:0},{id:'p91',key:'feld',x:12,z:2.5,rot:0}];alt.pseq=99;delete alt.platz4;const sc=makeStore();sc.setItem('hof2-spielstand',JSON.stringify(alt));const C2=boot(sc);await C2.GAME.init(null,'normal');C2.GAME.update(.6);const f=C2.GAME.objects().find(o=>o.id==='p90'),h=C2.GAME.objects().find(o=>o.id==='p91');ok(f&&(f.x!==0||f.z!==-4)&&C2.GAME.canPlace('p90',f.x,f.z,f.rot).ok&&h.x===12,'Feld auf dem neuen Platz vom Auftragsbrett rückt zur Seite ('+f.x+', '+f.z+')')}for(let i=0;i<4;i++)g.adminDo.stufe('stand',1);ok(g.stall().max===9&&g.card('stand').stars===5,'Hofladen Stufe 5: 9 Plätze');const nO=g.objects().length;ok(g.remove(k1.id).ok&&g.objects().length===nO-1,'Entfernen geht im Testhof');
  for(const z of['winter','sommer','fruehling','herbst']){const v=T.CORE.now();g.adminDo.season(z);if(T.CORE.time().season!==z||T.CORE.now()<v)ok(false,'Sprung '+z)}g.adminDo.hour(23);ok(Math.floor(T.CORE.time().h)===23&&T.CORE.time().season==='herbst','Jahreszeit und Uhrzeit springen');
  {// Ein Trog für alle: 1 Sack bei 6 Schweinen, nachfüllen während die Runde läuft
   g.adminDo.hour(8);g.update(.6);let r;const st=g.objects().find(o=>o.type==='schweine'),so=g.S.obj[st.id],F='schweinefutter',setz=n=>{g.S.inv[F]=n},ev=T.DATA.types.schweine.every;so.stars=5;so.up=0;g.update(.6);for(let i=0;i<8;i++)g.buyTier('t_schwein',st.id);g.update(.6);
   ok(g.view(st.id).count===6,'Testhof: 6 Schweine');so.ready=0;so.satt=0;so.acc=0;so.sn=6;setz(1);g.update(.6);ok(g.view(st.id).hungrig&&g.card(st.id).trog.voll===0&&g.card(st.id).trog.max===6,'Trog leer, Platz für 6 Säcke');
   r=g.enqueue(st.id,'fuettern');await drain(T);ok(r.ok&&so.satt===2&&!g.S.inv[F]&&g.card(st.id).trog.voll===1,'1 Sack liegt im Trog');wach(T,ev/2);const ac=so.acc;setz(9);r=g.enqueue(st.id,'fuettern');await drain(T);ok(r.ok&&so.satt===12&&g.S.inv[F]===4&&so.acc>=ac,'5 Säcke nachgefüllt, die Runde läuft weiter');
   ok(!g.enqueue(st.id,'fuettern',{silent:true}).ok,'voller Trog nimmt nichts mehr');wach(T,ev*2+2);ok(so.ready===12&&so.satt===0,'6 Säcke = 12 Speck');so.ready=2;g.update(.6);ok(g.card(st.id).actions.map(a=>a.key).join()==='sammeln,fuettern'&&g.card(st.id).actions[1].label==='4 Säcke nachfüllen','Speck liegt noch da: abholen oder nachfüllen');
   g.adminDo.hour(8);g.update(.6);so.ready=0;so.satt=0;so.acc=0;setz(1);g.update(.6);g.enqueue(st.id,'fuettern');await drain(T);wach(T,ev+2);ok(so.ready===2&&so.satt===0,'1 Sack = 2 Speck, auch bei 6 Schweinen')}
  {g.dev.setLevel(12);g.update(.6);let gn=0,gut=true;for(let i=0;i<400&&gn<25;i++){g.S.orders=g.S.orders.map(()=>null);g.dev.newOrders();g.update(.6);for(const q of g.S.orders)if(q&&q.zeug&&(q.zeugN||1)!==1)gut=false;for(const q of g.S.orders)if(q&&q.gold){gn++;if(q.gems||!T.DATA.zeug[q.zeug])gut=false}g.S.gz=8}ok(gn>5&&gut,'goldene Zettel: nur ein Werkzeug, keine Diamanten ('+gn+')')}
  {const st=makeStore(),A=boot(st);await A.GAME.init(null,'admin');const s=A.GAME.S,i=s.orders.findIndex(q=>q&&q.from);Object.assign(s.orders[i],{gold:1,zeug:'schaufel',zeugN:2});A.GAME.dev.save();const B=boot(st);await B.GAME.init(null,'admin');const S=B.GAME.S,q=S.orders[i],F=[];B.CORE.on('float',e=>{if(e.icon==='schaufel')F.push(e.text)});for(const k in q.items)S.inv[k]=99;const r=B.GAME.deliver(q.id);ok(q.zeugN===1&&r.ok&&F.join()==='+1','alter Zettel mit zwei Schaufeln bringt jetzt nur eine')}
  g.dev.save();ok(sa.getItem('hof2-spielstand')===vor&&!!sa.getItem('hof2-testhof'),'normaler Spielstand unberührt');
  // Wetter hilft mit: Regen und Mittagssonne verkürzen die Reifezeit um etwa ein Elftel, Nebel bringt einen Pilz mehr, Schnee ein Fünftel mehr Taler
  {const reif=(w,typ)=>{g.adminDo.season('sommer');g.adminDo.hour(11);const o=g.objects().find(q=>q.type===typ);if(!o)return NaN;const s=g.S.obj[o.id];T.CORE.wetter='wolken';g.update(.6);const a=T.CORE.now();if(typ==='feld'){s.crop='weizen';o.crop='weizen'}s.t0=a;T.CORE.wetter=w;let n=0;while(g.reife(o.id)<1&&n++<900){T.CORE.offset+=1000;g.update(.6);if(typ!=='feld'&&n>=180)break}return typ==='feld'?n:(T.CORE.now()-s.t0)/1000/n};
   const fk=g.shop().flatMap(c=>c.items).find(i=>i.type==='feld');buyAt(T,fk.key,0,false);g.dev.finishBuild();g.update(.6);const a=reif('wolken','feld'),b=reif('regen','feld');ok(b<a*.95&&b>a*.88,`Regen: Weizen reif nach ${b} statt ${a} Sekunden`);const c=reif('wolken','beeren'),d=reif('sonne','beeren');ok(d>c*1.08&&d<c*1.12,`Mittagssonne: Beeren reifen ${d.toFixed(2)}-mal so schnell (vorher ${c.toFixed(2)})`);
   g.S.orders[0]={id:'w1',slot:0,from:'heinz',items:{brot:1},coins:100,xp:5,hearts:1,note:''};g.S.inv.brot=5;T.CORE.wetter='schnee';ok(g.orders()[0].mehr===20&&g.deliver('w1').coins===120,'Schnee: Auftrag mit Brot zahlt 120 statt 100 Taler');T.CORE.wetter=null}
  // Hund: Der Fund landet in der Scheune
  {g.hund({k:'golden',s:'m',n:'Balu'});g.S.hund.fund={k:'pilze',n:2};const v=g.S.inv.pilze||0,r=g.hundFund();ok(r.ok&&g.S.inv.pilze===v+2&&g.hundFund()===null,'Hund: 2 Pilze gefunden, zweimal antippen bringt nichts')}
  {g.S.gross={st:'',zeit:0,kisten:[]};g.update(.6);ok(g.ladeSt()==='ruine'&&!g.gross(),'Ladestelle ist erst eine Ruine, Hubert kommt noch nicht');g.adminDo.stufe('ladestelle',1);g.grossDa();g.update(.6);const v=g.gross();ok(v&&v.st==='da'&&v.kisten.length===9,'Großlieferung: Hubert kommt mit neun Kisten');const c=v.kisten[0],h=g.S.inv[c.k]||0;g.S.inv[c.k]=0;ok(!g.grossFuell(0).ok,'Leere Vorräte: Kiste bleibt leer');for(const q of v.kisten)g.S.inv[q.k]=(g.S.inv[q.k]||0)+q.n;const t0=g.S.coins,w=g.S.inv[c.k];g.grossFuell(0);ok(g.S.coins===t0+c.t&&g.S.inv[c.k]===w-c.n&&!g.grossFuell(0).ok,'Volle Kiste zahlt sofort, aber nur einmal');
   for(let k=1;k<9;k++)g.grossFuell(k);ok(g.S.coins===t0+v.kisten.reduce((a,q)=>a+q.t,0)+v.zug.t,'Alle neun voll: Zugabe kommt dazu');g.grossLos();ok(g.gross().st==='weg'&&!g.grossFuell(1).ok,'Hubert fährt weg')}
  {const v=g.wunder();v.art='kiste';const t0=g.S.coins;g.wunderFund('kiste',[0,1,0]);ok(g.S.coins===t0&&v.art===null&&v.zeit>Date.now()+11e5,'Kiste im Wald: Seltenes statt Taler, danach ist lange Pause')}
  {const v=g.gross();ok(g.S.gross.zeit-g.S.gross.ab===36e5,'Großlieferung fertig: Hubert ist nach einer Stunde wieder da')}
  {const v=g.wunder();v.art='kitz';g.wunderFund('kitz',[0,1,0]);ok(v.kitz===1&&g.kitzDa(),'Rehkitz: einmal gefunden, danach nie wieder');let k=0;for(let i=0;i<60;i++){v.art=null;v.zeit=0;g.update(1);g.update(1);if(v.art==='kitz')k++}ok(k===0,'Rehkitz kommt nicht noch einmal')}
  {const H=T.HOFBUCH;g.S.buch=null;const b=g.buch();H.ware('kartoffel',4);const e=b.e.kartoffel;ok(e&&e.n===1&&e.g>=80&&e.neu===1,'Hofbuch: Kartoffel mit Gewicht eingetragen');for(let i=0;i<400;i++)H.ware('kartoffel',4);ok(b.e.herzkartoffel&&b.e.kartoffel.p===1&&b.e.kartoffel.g>460,'Hofbuch: Herzkartoffel und Prachtstück kommen irgendwann');
   ok(H.zahl()[0]===2&&H._dbg.alle().every(f=>f[1]&&f[2]&&f[4]),'Hofbuch: 2 gefunden, jedes Feld hat Name, Bild und Tipp ('+H.zahl()[1]+')');const kn=T.HOFBUCH.knopf();ok(kn.includes('Hofbuch aufschlagen'),'Hofbuch: Knopf im Kotten')}
  g.adminDo.leer();ok(g.S.placed.length===0&&g.S.lv===T.DATA.maxLv,'Hof leeren');}
 // Seit dem 24.12.2026 gelten Trog, Hubert, Überraschungen und das Schild mit der Restzeit überall
 for(const m of['normal','probe']){const N=boot(makeStore());await N.GAME.init(null,m);const g=N.GAME;g.update(.6);const o=g.objects().find(q=>q.id==='ladestelle');
  ok(o&&o.state==='ruine'&&!g.gross()&&!g.wunder()&&!g.buch(),m+': Ladestelle ist eine Ruine, noch keine Überraschungen, kein Hofbuch');ok(!g.canPlace('feld',21,33.5,0).ok,m+': auf die Ladestelle kann man nichts bauen');
  g.S.tut=null;g.S.lv=8;ok(!g.card('ladestelle').repair.can,m+': Ladestelle erst ab Level 9');g.S.lv=9;g.S.coins=9999;g.S.energy=50;Object.assign(g.S.inv,{holz:20,stein:20});g.S.obj.lager.st='ok';ok(!!g.wunder(),m+': Überraschungen ab Level 3');
  const s=g.S.obj.ladestelle,t0=N.CORE.now();s.st='bau';s.bs=t0;s.be=t0+300000;o.state='bau';g.update(.6);const z=g.bauRest('ladestelle');ok(z&&z.rest>295&&z.rest<=300&&z.teil<.02,m+': Schild zeigt die Restzeit der Reparatur');adv(N,150);const y=g.bauRest('ladestelle');ok(y&&Math.abs(y.teil-.5)<.02,m+': Balken zur Hälfte voll');adv(N,151);ok(!g.bauRest('ladestelle')&&g.ladeSt()==='ok',m+': fertig, Schild weg');
  g.S.gross={st:'',zeit:0,kisten:[]};g.update(.6);const v=g.gross();ok(v&&v.st==='da'&&v.kisten.length===9,m+': Hubert kommt');
  const f=g.objects().find(q=>q.type==='feld'&&q.state==='ok');if(f){const fs=g.S.obj[f.id];fs.crop='weizen';fs.t0=N.CORE.now();f.crop='weizen';g.update(.6);ok(!g.bauRest(f.id),m+': kein Schild, solange nur Weizen wächst')}}

 console.log('\n19e) Aufträge: Feldfrüchte und Vorrat');
 {const E3=boot(makeStore());await E3.GAME.init(null,'admin');const G3=E3.GAME,S3=G3.S,wann=j=>{let n=0;while(E3.CORE.time().season!==j&&n++<500)E3.CORE.offset+=60000*24};S3.lv=20;S3.tut=0;
  const zaehl=(k,n=300)=>{let z=0;S3.orders=[0,1,2,3].map(i=>({slot:i,wait:0}));for(let i=0;i<n;i++){S3.orders[i%4]={slot:i%4,wait:0};G3.update(.6);const r=S3.orders[i%4];if(r&&r.items&&r.items[k])z++}return z};
  {wann('sommer');S3.inv.kuerbis=0;ok(zaehl('kuerbis')===0,'Kürbis im Sommer ohne Vorrat: kein Zettel');S3.inv.kuerbis=20;ok(zaehl('kuerbis')>0,'Kürbis im Sommer mit Vorrat: ab und zu ein Zettel');
   for(const o of G3.objects())if(o.type==='feld')o.crop=null;wann('sommer');ok(zaehl('kartoffel')>0,'Kartoffeln im Sommer stehen auch dann auf einem Zettel, wenn gerade kein Feld davon wächst');
   wann('winter');S3.inv.kartoffel=0;ok(zaehl('kartoffel')===0&&zaehl('mais')>=0,'Kartoffeln im Winter ohne Vorrat: kein Zettel')}}

 console.log('\n20) Balancing: Spieler-Simulation 10 und 30 Minuten');
 for(const mins of[10,30]){const Eb=boot(makeStore());await Eb.GAME.init(null,'zahm');const Gb=Eb.GAME,t0=Eb.CORE.now(),lvAt={};let acts=0,lastWald=-1e9;
  const prio=['huehner','t_huhn','t_kuh','feld','apfel','kuehe','ofen'];
  while(Eb.CORE.now()-t0<mins*60e3){Gb.update(.6);const so=Gb.story().open;if(so)Gb.sceneDone(so);
   for(const o of Gb.orders())if(!o.wait&&o.can)Gb.deliver(o.id);
   for(const s of Gb.stall().slots)if(s.sold)Gb.stallCollect(s.slot);
   for(const o of Gb.objects())if(o.state==='ruine'&&Gb.marker(o.id)&&Gb.marker(o.id).ready&&Gb.enqueue(o.id,'reparieren',{silent:true}).ok)acts++;
   for(const k of prio){const it=Gb.shop().flatMap(c=>c.items).find(i=>i.key===k);if(it&&!it.locked&&Gb.S.coins>=it.price+40){const r=it.vieh?Gb.buyTier(k):buyAt(Eb,k,0,false);if(r.ok)acts++}}
   for(const o of Gb.objects()){if(o.area!=='hof'||o.state!=='ok')continue;const m=Gb.marker(o.id);
    if(m&&m.ready&&(m.icon==='hand'||m.icon==='saat')){const k=o.type==='feld'&&!o.crop?'saeen:'+(['weizen','mais','moehre','kartoffel','gruenkohl'][acts%5]):'x';if(Gb.enqueue(o.id,k,{silent:true}).ok||Gb.enqueue(o.id,'saeen:weizen',{silent:true}).ok)acts++}}
   const needWood=Gb.objects().some(o=>o.state==='ruine'&&Gb.S.lv>=Eb.DATA.repair[o.type].lv&&(Gb.inv().holz||0)<((Eb.DATA.repair[o.type].items||{}).holz||0));
   if(!Gb.queue.length&&needWood&&Eb.CORE.now()-lastWald>90e3){lastWald=Eb.CORE.now();Gb.enqueue('weg:hof-wald','reisen');await drain(Eb);
    for(const id of['holz1','holz2','pilz1','pilz2','beere1'])if(Gb.marker(id)&&Gb.marker(id).ready&&Gb.enqueue(id,'x',{silent:true}).ok)acts++;await drain(Eb);Gb.enqueue('weg:wald-hof','reisen')}
   if(Gb.canSleep().ok&&!Gb.queue.length){Gb.sleep();acts++}
   if(Gb.queue.length)await drain(Eb);else Eb.CORE.offset+=5000;
   const mm=Math.floor((Eb.CORE.now()-t0)/60e3);if(lvAt[Gb.S.lv]===undefined)lvAt[Gb.S.lv]=mm}
  console.log(`    nach ${mins} min: Level ${Gb.S.lv} (${Gb.S.xp}/${Gb.xpNeed(Gb.S.lv)} XP), ${Gb.S.coins} Taler, Energie ${Gb.S.energy}, ${acts} Aktionen, Kapitel ${(Gb.story().chapter||{}).index}; Level nach min ${JSON.stringify(lvAt)}`);
  console.log(`      repariert: ${Gb.objects().filter(o=>o.ruin&&o.state==='ok').map(o=>o.id)} | besitzt: ${Gb.objects().filter(o=>o.movable).map(o=>o.key)}`);
  if(mins===10)ok(Gb.S.lv>=3,'in den ersten 10 Minuten Level 3 erreicht')}

 {const E1=boot(makeStore());await E1.GAME.init(null,'zahm');const S1=E1.GAME.S;S1.obj.brett.st='ok';S1.obj.brett.stars=5;E1.GAME.dev.setLevel(12);adv(E1,2);adv(E1,2);
  const w=[0,1,2,3,4,5].map(i=>{const o=E1.GAME.orders()[i];E1.GAME.discard(o.id);return Math.round(E1.GAME.orders()[i].in/60)});ok(w.join()==='1,3,5,7,9,11','abgelehnte Aufträge: Wartezeit je Platz '+w.join(', ')+' Minuten')}
 // Bäume und Sträucher ohne Stufen: alter Spielstand mit ausgebautem Apfelbaum (Stufe 3) und Brombeerhecke (wird gerade Stufe 2)
 {const st=makeStore(),E1=boot(st);await E1.GAME.init(null,'zahm');E1.GAME.dev.setLevel(5);E1.GAME.dev.coins(500);const sp=E1.GAME.findSpot('apfel'),b=E1.GAME.buy('apfel',sp.x,sp.z,0),S1=E1.GAME.S;adv(E1,120);
  S1.obj[b.id].stars=3;const be=E1.LAYOUT.objects.find(o=>o.type==='beeren').id;S1.obj[be].up=2;S1.obj[be].ue=E1.CORE.now()+9e6;delete S1.baumNeu;const c0=S1.coins;E1.GAME.dev.save();
  const E2=boot(st);await E2.GAME.init(null,'zahm');const S2=E2.GAME.S,k=E2.GAME.card(b.id);
  ok(S2.coins-c0===50+140+40&&S2.obj[b.id].stars===1&&!S2.obj[be].up,'alte Baumstufen: '+(S2.coins-c0)+' Taler erstattet');
  ok(!k.upgrade&&!k.maxed&&!k.maxStars&&k.get.apfel===3&&E2.GAME.upgrade(b.id).ok===false&&!E2.GAME.card(be).upgrade,'Apfelbaum und Brombeerhecke ohne Ausbau, 3 Äpfel je Ernte')}

 // Energie kommt nur durch Schlafen, Level und Diamanten zurück (Wunsch vom 23.12.2026), nicht von selbst
 {const st=makeStore(),E1=boot(st);await E1.GAME.init(null,'zahm');const S1=E1.GAME.S,h=E1.CORE.time().h;E1.CORE.offset+=((9-h+24)%24)*60e3;E1.GAME.update(.6);S1.energy=10;adv(E1,300);ok(S1.energy===10,'Energie bleibt nach 5 Minuten bei 10');
  E1.GAME.dev.save();const E2=boot(st);E2.CORE.offset=E1.CORE.offset+3*60e3;await E2.GAME.init(null,'zahm');ok(E2.GAME.S.energy===10,'kurz weg ohne Nacht: nichts dazu');
  E2.GAME.S.energy=10;E2.GAME.dev.save();const E3=boot(st);E3.CORE.offset=E2.CORE.offset+32*60e3;await E3.GAME.init(null,'zahm');ok(E3.GAME.S.energy===E3.GAME.hud().energyMax||E3.GAME.S.energy>=70,'eine Nacht weg: ausgeschlafen ('+E3.GAME.S.energy+')')}
 // Hundehütte: Ruine bis Level 5, danach reparieren, dann zieht der Hund ein und bleibt im Spielstand
 {const st=makeStore(),E1=boot(st);await E1.GAME.init(null,'zahm');const G=E1.GAME;ok(G.view('hundehuette').state==='ruine'&&!G.S.hund&&!G.repairInfo?.('hundehuette')?.ok,'neues Spiel: Hundehütte ist Ruine, kein Hund');
  G.dev.setLevel(4);G.dev.coins(500);G.dev.give('holz',8);ok(!G.enqueue('hundehuette','reparieren',{silent:true}).ok,'Level 4: Hundehütte noch nicht');G.dev.setLevel(5);const r=G.enqueue('hundehuette','reparieren');await drain(E1);G.dev.finishBuild();ok(r.ok&&G.view('hundehuette').state==='ok'&&G.marker('hundehuette').icon==='pfote'&&G.card('hundehuette').actions[0].panel==='hund','fertige Hütte wartet auf die Auswahl');
  G.hund({k:'dackel',s:'w',n:'Wilma'});G.hund({wo:'heim'});ok(!G.marker('hundehuette')&&!G.card('hundehuette').actions.length&&G.card('hundehuette').wahl.an==='heim','Auswahl nur einmal, Karte zeigt die drei Möglichkeiten');
  const E2=boot(st);await E2.GAME.init(null,'zahm');const h=E2.GAME.S.hund;ok(h.n==='Wilma'&&h.k==='dackel'&&h.wo==='heim','Hund bleibt im Spielstand')}

 // Neuer Anfang (Probe): verlassener Hof mit den echten Regeln, eigener Spielstand
 {const FI={laeuft:false,L:[],an(o){if(FI.laeuft)return false;FI.laeuft=true;FI.o=o;FI.L.push(o.buch);return true},aus(){FI.laeuft=false;if(FI.o.buch==='bau')G.bauFertig('haus');FI.o.fertig()}},st=makeStore(),E1=boot(st,{INTRO:FI,UI:{filmFrei:()=>!FI.laeuft}});await E1.GAME.init(null,'probe');const G=E1.GAME,S1=G.S;ok(G.wild&&!G.admin&&!S1.placed.length&&G.view('beet').state==='ruine'&&G.view('brunnen').state==='ruine'&&S1.lv===1,'Probe: keine Felder, Beet und Brunnen sind Ruinen');
  // Einführung: bindend, Uhr steht, Heinz bringt das Material
  const wo=()=>(G.tut()||{}).schritt,weiter=async(s)=>{for(let i=0;i<40&&!(wo()===s&&G.tut().tun)&&G.tut();i++){G.update(.6);if(FI.laeuft)FI.aus();const o=G.story().open;if(o)G.sceneDone(o);await sleep(2)}G.update(.6);return wo()===s};
  const uhr=()=>E1.CORE.time().h,reise=a=>{E1.CHARS&&(E1.CHARS.ort_=a)},laeuft=async()=>{for(let i=0;i<40&&G.tut();i++){G.update(.6);if(FI.laeuft)FI.aus();const o=G.story().open;if(o)G.sceneDone(o);await sleep(2)}};
  ok(S1.coins===0&&S1.energy===25&&!(S1.inv.holz>0),'Start ohne Taler und ohne Holz');ok(G.tutWeg===undefined,'Einführung lässt sich nicht überspringen');
  ok(await weiter('umsehen')&&G.pfeil().ziel==='haus'&&S1.coins===0&&G.npcs().every(n=>n.fremd&&!n.here),'erst umsehen, und zwar allein: noch ist keiner da');
  ok(!G.tutGuck('stand')&&!G.tutDarf('kraut'),'nur Dinge von früher zählen, kein Unkraut');for(const q of['haus','beet','brunnen']){ok(G.tutGuck(q)&&G.story().open==='tut:guck:'+q,'Umsehen: '+q);G.update(.6);G.sceneDone('tut:guck:'+q);if(q==='beet')ok(wo()==='umsehen'&&G.pfeil()&&G.pfeil().ziel==='lager','Pfeil zeigt auf das nächste')}
  E1.WORLD.area='hof';ok(await weiter('dach')&&S1.inv.holz===6&&G.pfeil().ziel==='haus'&&G.npcs().filter(n=>!n.fremd).map(n=>n.id).join()==='heinz','dann kommt Heinz rüber: 6 Holz für den Kotten, die anderen kennt man noch nicht');
  ok(!G.enqueue('beet','reparieren',{silent:true}).ok&&!G.enqueue('weg:hof-wald','reisen',{silent:true}).ok&&!G.tutDarf('kraut')&&!G.enqueue('lager','reparieren',{silent:true}).ok,'anderes geht noch nicht');
  const h0=uhr();adv(E1,240);ok(Math.abs(uhr()-h0)<.35,'vier Minuten später ist es noch '+E1.CORE.time().label);
  let r=G.enqueue('haus','reparieren');await drain(E1);S1.inv={};S1.coins=0;for(let i=0;i<40&&!FI.laeuft;i++){G.update(.6);await sleep(25)}G.dev.finishBuild();G.update(.6);ok(r.ok&&FI.L.join()==='heinz,bau'&&G.view('haus').state==='bau','beim Reparieren läuft der Film „Zusammen bauen“, so lange steht das Gerüst');
  FI.aus();ok(G.view('haus').state==='ok','am Ende vom Film steht der Kotten');ok(await weiter('beet')&&S1.inv.holz===2,'danach kommt das Beet, Holz ist da');delete E1.WORLD.area;
  r=G.enqueue('beet','reparieren');await drain(E1);G.dev.finishBuild();G.update(.6);const F=G.objects().filter(o=>o.type==='feld');ok(r.ok&&F.length===1&&F[0].x===6.4&&!G.view('beet'),'aus dem Beet wird das erste Feld');
  ok(await weiter('saat')&&!/moehre|kartoffel/.test(JSON.stringify(G.card(F[0].id).actions)),'dann wird gesät, nur Weizen');G.enqueue(F[0].id,'saeen:weizen');await drain(E1);
  ok(await weiter('kraut')&&G.pfeil().ziel==='kraut'&&G.tutDarf('kraut'),'jetzt erst das Unkraut');
  const x0=S1.xp;for(let i=0;i<3;i++)G.geraeumt({id:'hi:unkraut:'+i,art:'unkraut',x:i,z:9});ok(S1.xp===x0+3&&S1.wild.weg.length===3,'drei Büschel weg: 3 XP, gemerkt');
  ok(await weiter('wald')&&G.pfeil().ziel==='weg:hof-wald'&&!G.enqueue('weg:hof-dorf','reisen',{silent:true}).ok&&!G.tutDarf('feld','ernten'),'dann Holz holen: Pfeil auf den Wegweiser, das Dorf bleibt zu');
  G.enqueue('weg:hof-wald','reisen');await drain(E1);G.update(.6);E1.WORLD.area='wald';ok(await weiter('holz')&&FI.L.includes('wald')&&G.S.area==='wald'&&/^holz/.test(G.pfeil().ziel),'im Wald zeigt der Pfeil auf einen Holzstapel');
  for(const h of['holz1','holz2'])G.enqueue(h,'ernten',{silent:true});await drain(E1);ok(await weiter('heim')&&S1.inv.holz===6&&G.pfeil().ziel==='weg:wald-hof','sechs Holz, zurück zum Hof');
  G.enqueue('weg:wald-hof','reisen');await drain(E1);E1.WORLD.area='hof';G.update(.6);ok(await weiter('scheune')&&S1.inv.holz===10&&G.view('lager').state==='ruine','jetzt die Scheune, noch vor der Ernte');
  r=G.enqueue('lager','reparieren');await drain(E1);G.dev.finishBuild();ok(r.ok&&await weiter('ernte')&&G.view('lager').state==='ok'&&S1.inv.holz===6,'Scheune steht, sechs Holz bleiben liegen');
  G.dev.ripeAll();G.enqueue(F[0].id,'ernten');await drain(E1);ok(await weiter('brett'),'dann das Auftragsbrett');S1.inv.holz=6;G.enqueue('brett','reparieren');await drain(E1);G.dev.finishBuild();
  ok(await weiter('auftrag')&&S1.lv===1&&S1.inv.weizen>=3,'Weizen reicht für Martina, noch Level 1 ('+S1.xp+' XP)');const A1=G.orders().filter(o=>!o.wait);ok(A1.length===1&&A1[0].can,'genau ein Zettel hängt, er geht auf');G.deliver(A1[0].id);
  ok(await weiter('saat2')&&S1.lv===1&&S1.coins===16,'Martina zahlt 16 Taler, sonst nichts (Level '+S1.lv+', '+S1.xp+' XP)');G.enqueue(F[0].id,'saeen:weizen');await drain(E1);
  ok(await weiter('schlafen')&&G.pfeil().ziel==='haus','abends geht es ins Bett');adv(E1,30);ok(uhr()>21.3&&uhr()<21.7&&G.canSleep().ok,'es ist '+E1.CORE.time().label+', Energie '+S1.energy);
  const T0=E1.CORE.time().dayIndex;G.sleep();await drain(E1);G.update(.6);ok(E1.CORE.time().dayIndex===T0+1&&uhr()>=5.9&&uhr()<6.4&&S1.energy>=70,'am nächsten Morgen um '+E1.CORE.time().label+' ausgeschlafen');
  ok(await weiter('morgen')&&G.card(F[0].id).progress>=1,'der Weizen ist über Nacht reif');G.enqueue(F[0].id,'ernten');await drain(E1);
  ok(await weiter('steine')&&G.pfeil().ziel==='kiesel'&&G.tutDarf('kiesel'),'zweiter Tag: erst kleine Steine aufheben');for(let i=0;i<5;i++)G.geraeumt({id:'hi:kiesel:'+i,art:'kiesel',x:i,z:9});if(!(S1.inv.stein>=5))S1.inv.stein=5;
  ok(await weiter('brunnen')&&S1.coins>=12&&S1.inv.holz>=4&&G.pfeil().ziel==='brunnen'&&!G.upgrade('brett').ok,'dann der Brunnen ('+S1.coins+' Taler), noch kein Ausbau');r=G.enqueue('brunnen','reparieren');await drain(E1);G.dev.finishBuild();ok(r.ok&&G.view('brunnen').state==='ok','Brunnen steht wieder');
  {const c0=S1.coins;ok(await weiter('bleiben')||wo()==='glocke'||!G.tut(),'nach dem Brunnen redet Heinz noch mit dir');await laeuft();ok(FI.L.includes('glocke'),'am Tor hängt Heinz die Hofglocke auf (Film)');ok(S1.coins===c0+15,'Heinz gibt fünfzehn Taler für die Fahrkarte ('+c0+' → '+S1.coins+')')}
  await laeuft();ok(!G.tut()&&G.pfeil()===null,'Einführung vorbei: freier Tag ohne Pfeil');{const Z=G.orders().filter(o=>!o.wait);ok(Z.length===2&&Z.some(o=>o.items.weizen||(o.items[0]&&o.items[0].item==='weizen')||/weizen/i.test(JSON.stringify(o.items)))&&new Set(Z.map(o=>o.from)).size===2,'zwei feste Zettel von zwei Leuten, einer mit Weizen');ok(G.npcs().find(n=>n.id==='heinz').hearts===1,'Heinz hat dich schon ein bisschen ins Herz geschlossen')}
  const h1=uhr();adv(E1,60);ok(uhr()-h1>.8,'jetzt läuft die Uhr');for(let i=0;i<6;i++){G.update(.6);await sleep(2)}ok(!G.story().open,'Scheune, Schlafen und Ausbau werden nicht noch einmal erklärt');
  // Jeder Ausbau kostet Taler und Holz; normale Version unverändert
  {const T=E1.DATA.types,alle=Object.keys(T).filter(k=>T[k].up&&k!=='fischerhuette');ok(alle.every(k=>T[k].up.every(u=>u.taler>0&&u.items&&u.items.holz>0)),'Probe: alle '+alle.reduce((n,k)=>n+T[k].up.length,0)+' Ausbauten kosten Taler und Holz');ok(Object.entries(E1.DATA.crops).map(([k,c])=>k+c.lv).join()==='weizen1,mais3,moehre5,gruenkohl9,kartoffel10,zwiebel13,kuerbis16,erdbeere18','Probe: Felder in Bastians Reihenfolge');
   const En=boot(makeStore());await En.GAME.init(null,'zahm');ok(En.DATA.types.feld.up[0].items.stein===2&&En.DATA.crops.mais.lv===3&&!En.DATA.recipes.marmelade&&!En.DATA.fische&&En.DATA.types.futtermuehle&&En.DATA.auftrag,'normales Spiel: neue Ausbaukosten, Futtermühle und Aufträge');
   const sa=makeStore(),Ea=boot(sa);await Ea.GAME.init(null,'probe');Ea.GAME.S.tut={i:6,p:'tun'};Ea.GAME.dev.save();const Eb=boot(sa);await Eb.GAME.init(null,'probe');ok(Eb.GAME.tut().schritt==='wald','alte Einführung mittendrin: weiter beim Holzholen');
   for(const[i,z]of[[1,'umsehen'],[2,'heinz'],[3,'dach'],[4,'fertig'],[7,'wald'],[14,'abend']]){Eb.GAME.S.tut={i,p:'tun',v:3};Eb.GAME.dev.save();const Ed=boot(sa);await Ed.GAME.init(null,'probe');const t=Ed.GAME.S.tut,id=t&&Ed.STORY.anfang.schritte[t.i].id;ok(id===z,'Stand vom 25.12. bei '+i+': weiter bei '+z+(id===z?'':' statt '+id))}
   Eb.GAME.S.tut={i:4,p:'tun',v:2};Eb.GAME.dev.save();const Ec=boot(sa);await Ec.GAME.init(null,'probe');ok(Ec.GAME.tut().schritt==='beet','Einführung vom Vormittag: weiter an derselben Stelle')}
  // Hund: Diamant 1 von 100, kein Stiefel, kein Trüffel, jeder Fund bringt XP
  {const g=G,s=g.S,z={},h0=s.hund,l0=s.lv;s.lv=12;g.hund({k:'golden',s:'m',n:'Balu'});const n=20000;for(let i=0;i<n;i++){s.hund.fund=null;s.hund.erkl=1;g.dev.hundFand();z[s.hund.fund.k]=(z[s.hund.fund.k]||0)+1}const d=z.diamant/n*100;ok(!z.stiefel&&!z.trueffel&&d>.75&&d<1.28,'Hund: '+Object.entries(z).map(([k,v])=>k+' '+(v/n*100).toFixed(1)).join(', '));
   const xp0=s.xp;s.hund.fund={k:'taler',n:8};g.hundFund();ok(s.xp===xp0+1,'Hund: auch Taler bringen XP');s.hund=h0;s.lv=l0}

  S1.inv.holz=0;S1.wild.weg.length=0;S1.wild.zeug&&(S1.wild.zeug.axt=0);
  G.dev.setLevel(1);S1.xp=0;G.dev.xp(28);ok(S1.lv===2&&G.zeugN('axt')===0,'Level 2: noch keine Axt, die hat noch keiner gezeigt');S1.story.seen.n2_stumpf=1;G.dev.setLevel(1);S1.xp=0;G.dev.xp(28);ok(S1.lv===2&&G.zeugN('axt')===2,'Axt gezeigt: Level 2 bringt zwei');G.geraeumt({id:'hi:baum:1',art:'baum',zeug:'axt',x:3,z:9});ok(G.zeugN('axt')===1&&G.inv().holz===2,'Baum fällen: Axt weg, 2 Holz');
  S1.energy=70;for(let i=0;i<30&&(S1.inv.stein||0)<5;i++){const f=F[0].id;S1.inv.weizen=0;G.enqueue(f,'saeen:weizen',{silent:true});await drain(E1);G.dev.ripeAll();S1.energy=70;G.enqueue(f,'ernten',{silent:true});await drain(E1)}ok(S1.inv.stein>=5,'beim Ernten tauchen Steine auf');
  ok(G.view('brunnen').state==='ok'&&!G.card('brunnen').actions.length,'am fertigen Brunnen gibt es nichts mehr zu reparieren');
  // Obstbäume werden alt: nach 12 Ernten ist Schluss, Fällen braucht Werkzeug und bringt Holz
  {G.dev.setLevel(9);S1.coins=500;const nr0=G.objects().length;const b=G.objects().find(o=>o.type==='apfel'&&o.movable)||(()=>{const id='p'+(S1.pseq++);S1.placed.push({id,key:'apfel',x:14,z:16,rot:0});S1.obj[id]={st:'ok',stars:1,n:0,t0:0};return null})();G.dev.save();const Ex=boot(st);await Ex.GAME.init(null,'probe');const g=Ex.GAME,s=g.S,a=g.objects().find(o=>o.type==='apfel'&&o.movable),z=s.obj[a.id];while(Ex.CORE.time().season==='winter')Ex.CORE.offset+=1440e3;
   s.inv={};const ern=async n=>{for(let i=0;i<n;i++){s.energy=70;s.inv.apfel=0;g.dev.ripeAll();g.enqueue(a.id,'ernten',{silent:true});await drain(Ex)}};z.n=0;await ern(7);ok(g.view(a.id).alt===0,'Apfelbaum nach 7 Ernten noch jung');await ern(1);ok(g.view(a.id).alt===1&&/4 Ernten/.test(g.card(a.id).sub),'ab der 8. Ernte sieht man das Alter');
   await ern(4);ok(g.view(a.id).tot&&g.view(a.id).alt===2,'nach 12 Ernten ist Schluss');s.wild.zeug.saege=0;s.energy=70;ok(!g.enqueue(a.id,'faellen',{silent:true}).ok,'ohne Säge geht Fällen nicht');s.wild.zeug.saege=1;s.inv={};const c=s.coins;g.enqueue(a.id,'faellen');await drain(Ex);ok(!g.view(a.id)&&s.inv.holz===5&&s.coins===c&&g.zeugN('saege')===0,'gefällt: 5 Holz, keine Taler, Säge verbraucht')}
  // Werkzeug im Shop: höchstens drei am echten Tag, alle Sorten zusammen; Holz und Steine gibt es dort nicht
  {const lv0=S1.lv,c0=S1.coins;S1.lv=9;S1.coins=9999;S1.wild.echt=null;const r=['w_axt','w_spitzhacke','w_saege','w_schaufel'].map(k=>G.buyZeug(k).ok);ok(r.join()==='true,true,true,false','Shop: drei Werkzeuge am Tag, dann Schluss');ok(!G.shop().some(c=>c.items.some(i=>i.key==='w_holz'||i.key==='w_stein')),'Shop: kein Holz, keine Steine');S1.lv=lv0;S1.coins=c0}
  {const R=E1.DATA.recipes;ok(R.brot.st===1&&R.butterkuchen.st===2&&R.apfelkuchen.st===3&&R.stuten.st===4&&!R.kaffeetafel,'Gebäck hängt an der Stufe des Backhauses')}
  // Fische je nach Jahreszeit, Uhrzeit, Köder und Steg-Stufe, nur in der Probe
  {const sf=makeStore(),E0=boot(sf);await E0.GAME.init(null,'probe');E0.GAME.S.tut=null;E0.GAME.dev.setLevel(12);E0.GAME.S.obj.angel.st='ok';E0.GAME.S.obj.angel.stars=5;{const z=E0.GAME.S;z.placed.push({id:'p901',key:'fischerhuette',x:2,z:20,rot:0},{id:'p902',key:'ententeich',x:20,z:20,rot:0});z.obj.p901={st:'ok',stars:2};z.obj.p902={st:'ok',stars:2,eier:1};z.coins=100}E0.GAME.dev.save();const Ef=boot(sf);Ef.FISCHEREI.an_('probe');Ef.TEICH.an_('probe');await Ef.GAME.init(null,'probe');const g=Ef.GAME,s=g.S,C=Ef.CORE,F=Ef.FISCHEREI,was=(jz,h)=>{let n=0;while((C.time().season!==jz||C.time().h<h||C.time().h>=h+1)&&n++<4000)C.offset+=60e3*(C.time().season!==jz?20:.5);return F.jetzt().map(f=>f.k)};
   const A=was('sommer',12),W=was('sommer',23),B=was('winter',7),D=was('fruehling',23);ok(A.includes('barsch')&&!A.includes('aal')&&!A.includes('wels')&&W.includes('wels')&&B.includes('hecht')&&!B.includes('wels')&&D.includes('aal')&&!D.includes('barsch'),'es beißen: Sommer mittags '+A+'; Sommernacht '+W+'; Winter früh '+B+'; Frühlingsnacht '+D);
   g.update(.6);ok(!g.shop().some(c=>c.items.some(i=>i.key==='fischerhuette'||i.key==='ententeich')),'Fischerhütte und Ententeich stehen nicht im Shop');ok(s.coins===700&&!s.obj.p901&&!s.obj.p902&&!s.placed.some(p=>/fischer|teich/.test(p.key))&&s.obj.ententeich.stars===2&&s.obj.ententeich.tiere===5,'alter Stand: Hütte und Teich umgezogen, 600 Taler zurück');
   ok(g.view('fischerhuette').state==='ok'&&s.obj.fischerhuette.stars===5&&g.card('fischerhuette').stars===5,'Fischerhütte ist so weit wie der Steg');s.obj.angel.stars=2;g.update(.6);ok(s.obj.fischerhuette.stars===2&&g.card('fischerhuette').upgrade&&/Stufe 3/.test(g.card('fischerhuette').upgrade.label),'Ausbau an der Hütte ist der Ausbau vom Steg');s.obj.angel.stars=5;g.update(.6);
   ok(F.platz()>=0&&g.card('angel').fisteg,'Steg-Karte kennt Köder und Fischbuch');
   {const o=F.chancen('').map(q=>q.f.k).sort().join();ok(o==='fisch,rotauge,stichling'||o==='fisch,rotauge','ohne Köder beißen nur die Gewöhnlichen: '+o)}
   const da={};for(let i=0;i<60;i++){s.energy=70;s.obj.angel.cd=0;s.inv={};s.fi.dose={k_wurm:5};s.fi.an='k_wurm';const t=setInterval(()=>g.fishResult(true),2);g.enqueue('angel','angeln',{silent:true});await drain(Ef);clearInterval(t);for(const k in s.inv)da[k]=1}ok(da.aal&&!da.barsch&&!da.karpfen&&Object.keys(s.fi.buch).length>=3,'nachts gefangen: '+Object.keys(da).join(', '));
   s.fi.dose={k_wurm:1};s.fi.an='k_wurm';s.energy=70;s.obj.angel.cd=0;{const t=setInterval(()=>g.fishResult(true),2);g.enqueue('angel','angeln',{silent:true});await drain(Ef);clearInterval(t)}ok(!(s.fi.dose.k_wurm>0),'ein Wurf verbraucht einen Köder');
   {const z=()=>s.obj.fischerhuette;s.energy=70;s.fi.dose={};s.inv.mais=2;let r=g.enqueue('fischerhuette','koedern:k_mais');await drain(Ef);ok(r.ok&&z().rec==='k_mais'&&!s.fi.dose.k_mais&&s.inv.mais===1,'Maiskörner kommen nicht sofort, sie quellen erst');
    const k=g.card('fischerhuette');ok(/quellen/.test(k.status)&&k.left>200&&g.marker('fischerhuette').icon==='uhr','Karte und Schild zeigen die Restzeit: '+k.status);ok(!g.enqueue('fischerhuette','kholen').ok&&!k.actions.some(a=>/^koedern/.test(a.key)),'vorher kann man nichts holen und nichts Neues anfangen');
    C.offset+=4*60e3+500;g.update(.6);ok(g.marker('fischerhuette').ready,'nach vier Minuten fertig');r=g.enqueue('fischerhuette','kholen');await drain(Ef);ok(r.ok&&s.fi.dose.k_mais===6&&!z().rec,'ein Maiskolben gibt 5 Maiskörner, auf der höchsten Stufe 6: '+s.fi.dose.k_mais);
    for(const q of['k_wurm','k_teig','k_happen']){s.inv.brot=2;s.inv.moehre=2;s.inv.rotauge=2;s.energy=70;g.enqueue('fischerhuette','koedern:'+q);await drain(Ef);C.offset+=16*60e3;g.update(.6);g.enqueue('fischerhuette','kholen');await drain(Ef);ok(s.fi.dose[q]>=2,q+' fertig und geholt: '+s.fi.dose[q])}s.fi.dose={}}
   // Ententeich: Eier am Morgen, Schilf nur im Herbst und Winter, warme Milch nur für Schlittschuhkinder
   {s.coins=99999;s.lv=20;const o=g.objects().find(q=>q.type==='ententeich');s.obj[o.id].tiere=0;s.obj[o.id].stars=1;s.obj.bruecke.st='ruine';ok(!g.buyTier('t_ente',o.id).ok&&!g.enqueue(o.id,'teich:korn',{silent:true}).ok&&/Brücke/.test(g.card(o.id).status),'ohne Brücke keine Enten');s.obj.bruecke.st='ok';const P=[1,2,3].map(()=>{const c=s.coins;g.buyTier('t_ente',o.id);return c-s.coins});ok(P.join()==='90,130,170'&&s.obj[o.id].tiere===3,'drei Enten einzeln gekauft: '+P);if(o){const so=s.obj[o.id],zu=(jz,h)=>was(jz,h);zu('sommer',9);s.inv={weizen:3,milch:2};s.energy=70;so.eier=3;g.enqueue(o.id,'teich:eier',{silent:true});await drain(Ef);ok(s.inv.entenei>=3&&so.eier===0,'Enteneier geholt: '+s.inv.entenei);
     g.enqueue(o.id,'teich:korn',{silent:true});await drain(Ef);ok(s.inv.weizen===2&&!g.enqueue(o.id,'teich:korn').ok,'Körner streuen: einmal am Tag');ok(!g.enqueue(o.id,'teich:schilf').ok,'im Sommer bleibt das Schilf stehen');
     zu('winter',15);g.enqueue(o.id,'teich:schilf',{silent:true});await drain(Ef);ok(s.inv.schilf===2,'im Winter zwei Bündel Schilf');const m0=s.inv.milch;g.enqueue(o.id,'teich:milch',{silent:true});await drain(Ef);ok(s.inv.milch===m0-1,'warme Milch für die Schulkinder')}}
   const mk=F.L.every(f=>{const G=F.grenzen(f);return G[1]<G[2]&&G[2]<G[3]});ok(mk&&F.L.length===12,'zwölf Fische, jede Medaille braucht mehr Gewicht als die davor');
   // Rastplatz: nur in Testhof und Probe, Gast bekommt sein Essen, zahlt, geht; unbedient wird der Ruf langsam schlechter
   {const sr=makeStore(),Er=boot(sr);Er.RAST.start('admin');await Er.GAME.init(null,'admin');const G=Er.GAME,s=G.S,R=Er.RAST,rs=()=>s.rast,um=h=>{for(let i=0;i<h*20;i++){Er.CORE.offset+=3e3;R.takt()}};G.adminDo.season('sommer');G.adminDo.hour(10);G.adminDo.wetter&&G.adminDo.wetter('sonne');G.update(.6);
    for(let i=0;i<4;i++)G.adminDo.stufe('rastplatz',-1);ok(G.view('rastplatz').state==='ruine','Rastplatz: erst eine Ruine');s.coins=9999;s.inv.holz=99;s.inv.stein=99;s.energy=70;ok(G.enqueue('rastplatz','reparieren',{silent:true}).ok,'Rastplatz lässt sich reparieren');await drain(Er);Er.CORE.offset+=400e3;G.update(.6);G.update(.6);ok(G.view('rastplatz').state==='ok','Rastplatz steht');
    G.adminDo.hour(10);R.takt();R.takt();const echt=Math.random;Math.random=()=>.99;const g=R.gastNeu(0);ok(!!g&&g.ph==='an','ein Radler kommt');um(.5);ok(g.ph==='wart','er sitzt und hat Hunger');s.inv[g.w]=3;s.coins=500;const c0=s.coins,ak=G.card('rastplatz').actions;ok(ak&&ak.some(a=>/bringen/.test(a.label)),'Karte zeigt, was er möchte');const r=G.enqueue('rastplatz','rast:'+g.i,{silent:true});ok(r.ok,'bringen: '+(r.msg||''));Math.random=echt;await drain(Er);Math.random=()=>.99;ok(s.inv[g.w]===2&&s.coins>c0&&g.ph==='iss','Essen gebracht, '+(s.coins-c0)+' Taler');um(2.2);ok(!rs().g.length,'danach ist der Platz wieder frei');
    G.adminDo.hour(10);R.takt();R.takt();const r0=rs().ruf;R.gastNeu(0);um(4);ok(!rs().g.length&&rs().ruf<r0&&rs().ruf>r0-.05,'nicht bedient: fährt weiter, es kommen nur ein klein wenig weniger');rs().n=4;rs().seit=4;rs().k=[];G.adminDo.hour(10);R.takt();R.takt();{const q=R.gastNeu(0);ok(q.kv===1&&!rs().k.length,'fünfter Gast: Man sieht vorher, dass sie eine Karte dabei hat');um(.5);um(3);ok(rs().g.length===1,'mit Karte wartet sie länger');s.inv[q.w]=2;ok(G.card('rastplatz').rast.neu==='Radlerin','die Karte steht im Fenster');ok(G.enqueue('rastplatz','rast:'+q.i,{silent:true}).ok,'Essen mit Karte bringen');await drain(Er);ok(rs().k.length===1&&rs().k[0]===0&&q.ka===1,'Die Karte aus Husum gibt es sofort beim Essen');um(2.5)}
    rs().seit=60;ok(!R._dbg.karteFaellig(rs()),'frühestens nach drei echten Tagen die nächste');rs().tag='';ok(R._dbg.karteFaellig(rs()),'spätestens nach sechzig Gästen die nächste');Math.random=echt;const W=j=>R.lust({season:j,h:13,dayIndex:3},'sonne',1,.5);ok(W('sommer')>W('fruehling')&&W('fruehling')>W('herbst')&&W('herbst')>W('winter')&&R.lust({season:'sommer',h:13,dayIndex:3},'regen',1,.5)===0&&R.lust({season:'sommer',h:13,dayIndex:3},'regen',2,.5)>0,'Sommer viel, Winter wenig, bei Regen nur unter das Dach');
    s.coins=9999;s.lv=20;const u=G.upgrade?G.upgrade('rastplatz'):null;ok(!u||u.ok!==false,'Ausbau geht: '+JSON.stringify(u||'').slice(0,80));Er.CORE.offset+=2e6;G.update(.6);G.update(.6);
    // Während gebaut wird, kommt niemand und der Ruf bleibt; meistens wünschen sie sich, was schon da ist
    {G.adminDo.hour(11);R.takt();R.takt();rs().g=[];rs().ruf=1;Math.random=()=>.99;R.gastNeu(0);rs().g[0].ph='wart';s.obj.rastplatz.up={end:9e15};um(3);ok(!rs().g.length&&rs().ruf===1,'Ausbau am Rastplatz: keine Gäste, kein schlechter Ruf');Math.random=()=>0;um(1);ok(!rs().g.length,'und es kommt auch niemand');delete s.obj.rastplatz.up;Math.random=echt;
     for(const k in s.inv)s.inv[k]=0;s.inv.apfel=5;let da=0;for(let i=0;i<400;i++){rs().g=[];if(R.gastNeu(0).w==='apfel')da++}ok(da>240,'drei von vier Radlern wollen etwas, das in der Scheune liegt ('+da+' von 400)');rs().g=[]}
    const Nr=boot(makeStore());Nr.RAST.start('normal');await Nr.GAME.init(null,'normal');ok(!Nr.GAME.objects().some(o=>o.type==='rastplatz'),'normales Spiel: kein Rastplatz')}
   // Hausrezept: drei Zutaten, Sterne, Heft, einmal wählen, Zettel, Wechsel mit Diamanten; nach dem Laden ist alles noch da
   {const sr=makeStore(),Er=boot(sr);Er.REZEPT.start('admin');Er.MUEHLE.start('admin');await Er.GAME.init(null,'admin');const G=Er.GAME,s=G.S,R=Er.REZEPT,S5=(z,te,ob)=>R.sterne(z,te,ob);
    ok(S5(['gruenkohl','kirschen','fisch'],'milch')===1&&S5(['apfel','apfel','apfel'],'milch')===1&&S5(['apfel','kirschen','brombeeren'],'butter')===2&&S5(['apfel','kirschen','brombeeren'],'milch')===3&&S5(['apfel','kirschen','brombeeren'],'milch','sahne')===4&&S5(['apfel','haselnuss','kirschen'],'butter','sahne')===5&&S5(['kartoffel','speck','zwiebel'],'butter','kaese')===5&&S5(['kartoffel','fisch','trueffel'],'butter')===5,'Sterne von eins bis fünf');
    ok(R.name(['apfel','haselnuss','kirschen'])==='Apfel-Nuss-Kuchen'&&/Matsch$/.test(R.name(['gruenkohl','kirschen','fisch'])),'Namen von allein: '+R.name(['kirschen','erdbeere','haselnuss'],[],'quark'));{const F=['apfel','kirschen','erdbeere','brombeeren','haselnuss','kuerbis','moehre','kartoffel','gruenkohl','speck','zwiebel','pilze','mais','fisch','trueffel'],Z_=[0,0,0,0,0,0];let max=0;for(let a=0;a<15;a++)for(let b=a;b<15;b++)for(let c=b;c<15;c++)for(const t of['milch','butter','quark'])for(const o of[null,'sahne','kaese']){const s=S5([F[a],F[b],F[c]],t,o);Z_[s]++;max=Math.max(max,s)}ok(max===5&&Z_[5]/Z_.reduce((x,y)=>x+y)<.12&&F.every(k=>['milch','butter','quark'].some(t=>F.some(q=>F.some(w=>[null,'sahne','kaese'].some(o=>S5([k,q,w],t,o)>4))))),'nie mehr als fünf Sterne, fünf sind selten, und mit jeder Zutat sind sie möglich: '+Z_.join(' '))}
    s.coins=99999;const p=G.findSpot('ofen'),b=G.buy('ofen',p.x,p.z,p.rot||0);Er.CORE.offset+=9e6;G.update(.6);G.update(.6);const of=G.objects().find(o=>o.type==='ofen');ok(!!of&&of.state==='ok','Backhaus steht');const mal=()=>{while(Er.CORE.time().h<9||Er.CORE.time().h>=18)Er.CORE.offset+=6e5;R.takt();Er.CORE.offset+=4e4;R.takt()};mal();ok(!(s.hr&&s.hr.da),'Martina platzt nicht mitten in den Bau vom Backhaus');s.stats.backen=1;{const wm=G.objects().find(q=>q.id==='wassermuehle');s.obj.wassermuehle.st='ruine';wm.state='ruine'}mal();ok(!(s.hr&&s.hr.da),'ohne Mühle kein Mehl, also noch kein Heft');{const wm=G.objects().find(q=>q.id==='wassermuehle');s.obj.wassermuehle.st='ok';wm.state='ok'}mal();ok(s.hr&&s.hr.da===1,'Martina bringt das Heft');
    for(const k of['mehl','weizen','ei','apfel','haselnuss','kirschen','milch','butter','sahne'])s.inv[k]=9;s.energy=70;ok(G.card(of.id).rezept&&!Er.DATA.recipes.versuch,'Karte: Rezeptheft, kein Probekuchen in der Liste');{const ha=G.objects().find(o=>o.type==='haus');if(ha)ok(ha.state!=='ok'||G.card(ha.id).kueche,'Kotten: In die Küche')}
    const back=async(z,te='butter',ob)=>R.kueche.backen(z,te,ob);
    const r1=await back(['kirschen','apfel','haselnuss'],'butter','sahne');ok(r1.ok&&r1.e.st===5&&s.hr.h.length===1&&s.hr.h[0].st===5&&s.energy===68,'erster Versuch steht im Heft, fünf Sterne '+(r1.msg||''));ok(s.inv.kirschen===8&&s.inv.mehl===8&&s.inv.ei===8&&s.inv.weizen===9&&s.inv.butter===8&&s.inv.sahne===8,'Zutaten und ein Mehl und ein Ei für den Teig sind verbraucht');
    ok(!(await back(['apfel','kirschen','haselnuss'],'butter','sahne')).ok&&!R.kueche.backen(['apfel','kirschen','kirschen']).ok&&s.hr.h.length===1,'dieselbe Mischung gibt es nur einmal');await back(['apfel','haselnuss','kirschen'],'milch');ok(s.hr.h.length===2,'zweiter Versuch');ok(!Er.DATA.recipes.hausrezept,'noch kein Hausrezept');ok(R._dbg.waehlen(0).ok&&Er.DATA.recipes.hausrezept&&Er.DATA.items.hausrezept.name===s.hr.h[0].n,'zum Hausrezept gemacht: '+Er.DATA.items.hausrezept.name+' '+Er.DATA.items.hausrezept.price);
    ok(G.enqueue(of.id,'backen:hausrezept',{silent:true}).ok,'Hausrezept lässt sich backen');await drain(Er);Er.CORE.offset+=Er.DATA.recipes.hausrezept.time*1000+2e3;G.update(.6);G.enqueue(of.id,'holen');await drain(Er);ok(s.inv.hausrezept>=1,'und liegt in der Scheune');
    s.gems=100;ok(!R._dbg.waehlen(1).ok,'Wechsel erst, wenn das alte verkauft ist');const n0=s.inv.hausrezept;s.inv.hausrezept=0;R.verkauft('hausrezept',31);ok(R.ruhm()===1,'nach dreißig Stück reden die Nachbarn');const g0=s.gems;ok(R._dbg.waehlen(1).ok&&g0-s.gems===30&&s.hr.w.n===0,'Wechsel kostet 30 Diamanten und fängt bei null an');
    let mit=0,zwei=0;s.lv=20;s.inv.hausrezept=5;for(let i=0;i<400;i++){s.stats.auftrag=(s.stats.auftrag||0)+1;s.orders=s.orders.map((r,k)=>({slot:k,wait:0}));G.update(.6);Er.CORE.offset+=1e3;const m=s.orders.filter(r=>r&&r.items&&r.items.hausrezept).length;if(m)mit++;if(m>1)zwei++}ok(mit>20&&mit<150&&!zwei,'auf Zetteln ab und zu, nie zwei zugleich ('+mit+' von 400 Runden)');
    s.inv.hausrezept=0;s.gems=99;s.stall[0]={item:'hausrezept',qty:2,price:5,sold:false};ok(!R._dbg.waehlen(0).ok,'kein Wechsel, solange noch welche auf dem Hofstand liegen');s.stall[0]=null;s.orders[0]={id:'x',slot:0,from:'heinz',items:{hausrezept:1},coins:9,xp:1};ok(R._dbg.waehlen(0).ok&&!(s.orders[0]&&s.orders[0].id==='x'),'Wechsel nimmt den alten Zettel vom Brett');R._dbg.waehlen(1);{const q=Er.DATA.recipes.hausrezept,p=Er.DATA.items.hausrezept.price;ok(q.time>=540&&Math.abs(q.time-540-7*(p[0]+p[1]))<60,'teures Hausrezept backt länger ('+q.time+' s)')}
    R.umbenennen(1,'Oma <b>Gerdas</b> Kuchen');ok(Er.DATA.items.hausrezept.name==='Oma bGerdas/b Kuchen','umbenennen ohne Sonderzeichen');s.inv.hausrezept=2;G.save&&G.save();await new Promise(r=>setTimeout(r,30));
    const Ez=boot(sr);Ez.REZEPT.start('admin');await Ez.GAME.init(null,'admin');ok(Ez.DATA.items.hausrezept&&Ez.GAME.S.hr.h.length===2,'nach dem Laden ist das Rezept noch da');const Nr=boot(makeStore());Nr.REZEPT.start('normal');await Nr.GAME.init(null,'normal');Nr.REZEPT.takt();ok(!Nr.GAME.S.hr,'normales Spiel: kein Rezeptheft')}
   // Volle Scheune am Teich, Goldstern für neue Waren, Zettel zur neuen Jahreszeit, seltene Fische nur einzeln
   {const st=makeStore(),Et=boot(st);Et.MUEHLE.start('admin');Et.TEICH.an_('admin');await Et.GAME.init(null,'admin');const G=Et.GAME,s=G.S,te={type:'ententeich',id:'tx'};s.lv=30;s.coins=99999;s.obj.bruecke.st='ok';ok(G.buyTier('t_ente').ok,'erste Ente gekauft');G.update(.6);const o=G.objects().find(q=>q.type==='ententeich');G.adminDo.season('herbst');G.adminDo.hour(10);G.update(.6);s.obj[o.id].eier=3;s.energy=50;const w0=s.inv.weizen;s.inv.weizen=1e7;
    ok(!G.enqueue(o.id,'teich:eier',{silent:true}).ok&&!G.enqueue(o.id,'teich:schilf',{silent:true}).ok&&s.energy===50,'volle Scheune: keine Eier, kein Schilf, keine Energie weg');s.inv.weizen=w0;
    ok(!Et.DATA.types.ententeich.up[0].items.schilf&&Et.DATA.recipes.struwen.in.entenei===2,'Teich Stufe 2 ohne Schilf, Struwen brauchen Enteneier');
    G.adminDo.season('winter');G.adminDo.hour(15);G.adminDo.wetter('sonne');G.update(.6);{const q=s.obj[o.id];q.schilf=Et.CORE.time().dayIndex;q.eier=0;const m=Et.TEICH.marker(o,q);ok(m&&m.icon==='milch','Winternachmittag: die Milch für die Schulkinder hat ein Zeichen')}
    s.oj='herbst';s.inv.schilf=0;s.orders[0]={id:'s',slot:0,from:'jupp',items:{schilf:1},coins:9,xp:1};s.orders[1]={id:'w',slot:1,from:'jupp',items:{weizen:1},coins:9,xp:1};G.adminDo.season('fruehling');G.update(.6);Et.CORE.offset+=2e3;G.update(.6);G.update(.6);ok(!(s.orders[0]&&s.orders[0].id==='s')&&s.orders[1]&&s.orders[1].id==='w','Frühling: der Zettel mit Schilf ist getauscht, der mit Weizen bleibt');
    ok(Et.DATA.items.fisch.name==='Bachforelle'&&Object.keys(Et.DATA.orderQty).filter(k=>(Et.DATA.fische||[]).some(f=>f.k===k&&k==='wels')).every(k=>Et.DATA.orderQty[k][1]===1),'Bachforelle heißt überall so, Wels nur einzeln')}
   {const sw=makeStore(),Ew=boot(sw);Ew.MUEHLE.start('admin');await Ew.GAME.init(null,'admin');const G=Ew.GAME,s=G.S,M=Ew.MUEHLE,o=()=>G.objects().find(q=>q.id==='wassermuehle');
    ok(!!o(),'die Wassermühle steht am Bach');s.obj.wassermuehle.st='ruine';o().state='ruine';M.takt();ok(Ew.DATA.recipes.brot.in.weizen===3,'ohne Mühle backt man mit Weizen');ok(!G.canPlace('feld',-19,18,0).ok,'auf der Mühle kann man nichts bauen');
    s.obj.wassermuehle.st='ok';o().state='ok';M.takt();ok(Ew.DATA.recipes.brot.in.mehl===1&&!Ew.DATA.recipes.brot.in.weizen,'mit Mühle backt man mit Mehl');
    s.inv.weizen=20;s.inv.mehl=0;const A=()=>G.card('wassermuehle').actions,ob=o(),q=s.obj.wassermuehle;ok(A().length===1&&A()[0].key==='wmahlen:mehl','auf Stufe 1 gibt es nur Mehl');
    const j={kind:'wmahlen',rec:'mehl'};ok(M.einsatz(j).weizen===9,'neun Weizen gehen hinein');M.book(j,ob,q,Ew.CORE.now());ok(q.rec==='mehl'&&q.end>Ew.CORE.now(),'das Rad dreht sich');ok(!M.check(j,ob,q,Ew.CORE.now()).ok,'nicht zweimal gleichzeitig');ok(!M.check({kind:'wsaecke'},ob,q,Ew.CORE.now()).ok,'erst abholen, wenn es fertig ist');
    ok(M.marker(ob,q,Ew.CORE.now()).icon==='uhr','beim Mahlen zeigt eine Uhr die Zeit');q.end=1;ok(M.marker(ob,q,Ew.CORE.now()).ready,'fertig: Zeichen über der Mühle');M.book({kind:'wsaecke'},ob,q,Ew.CORE.now());ok(s.inv.mehl===3&&!q.rec,'drei Säcke Mehl aus neun Weizen');
    ok(M.quelle('mehl')&&!M.quelle('schrot')&&!M.quelle('griess'),'Zettel fragen nur nach dem, was die Mühle kann');q.stars=3;ok(A().length===2&&M.quelle('griess')&&!M.quelle('schrot'),'auf Stufe 3 gibt es Mehl und Grieß');
    const En=boot(makeStore());En.MUEHLE.start('normal');await En.GAME.init(null,'normal');ok(!En.GAME.objects().some(x=>x.id==='wassermuehle')&&!En.DATA.items.mehl&&En.DATA.recipes.brot.in.weizen===3,'normales Spiel: keine Mühle, Brot wie immer')}
   const En=boot(makeStore());await En.GAME.init(null,'zahm');ok(!En.DATA.fische&&!En.DATA.items.hecht,'normales Spiel: nur Forellen')}
  // Unkraut wächst wie bei Clash of Clans: alle 8 echte Stunden eins, höchstens 45, im Winter nichts
  let nr=0;E1.WORLD.nachPlatz=()=>({x:nr++,z:5});const wie=tage=>{while(E1.CORE.time().dayIndex%120!==0)E1.CORE.offset+=1440e3;S1.nach.L=[];S1.nach.t=E1.CORE.now()+288e5;E1.CORE.offset+=tage*864e5;G.update(.6);return S1.nach.L.length};
  S1.nach.L=[];S1.nach.t=E1.CORE.now()+288e5;E1.CORE.offset+=600e3;G.update(.6);ok(S1.nach.L.length===0,'nach 10 Minuten wächst noch nichts');
  const w1=wie(1),w3=wie(3),w7=wie(7),w60=wie(60);ok(w1===3&&w3===9&&w7===21&&w60===45,`Unkraut nach 1, 3, 7 und 60 Tagen: ${w1}, ${w3}, ${w7}, ${w60}`);
  {const L=S1.nach.L;ok(L.every((q,i)=>!i||q.t>L[i-1].t-1440e3*2)&&L.every(q=>E1.CORE.time(q.t).season!=='winter'),'im Winter ist nichts gewachsen')}
  const n0=S1.wild.weg.length;G.geraeumt({...S1.nach.L[0]});ok(S1.nach.L.length===44&&S1.wild.weg.length===n0,'Nachgewachsenes verschwindet wieder');
  G.dev.save();const E2=boot(st);await E2.GAME.init(null,'probe');ok(E2.GAME.wild&&E2.GAME.S.wild.weg.length===n0&&E2.GAME.objects().filter(o=>o.type==='feld').length===1&&!E2.GAME.view('beet'),'Probe bleibt gespeichert');
  const E3=boot(st);await E3.GAME.init(null,'zahm');ok(!E3.GAME.wild&&E3.GAME.objects().filter(o=>o.type==='feld').length===3&&!E3.GAME.view('beet')&&!E3.GAME.view('brunnen'),'normales Spiel unberührt: drei Felder, kein Beet, kein Brunnen')}

 // Deko-Sets: nur im Testhof, bei einem vollen Set kommt ein Nachbar gucken (Sprechblase)
 {const N=boot(makeStore()),P=boot(makeStore()),st=makeStore(),A=boot(st),D=e=>e.GAME.shop().find(c=>c.cat==='deko').items.filter(i=>i.sea);await N.GAME.init(null,'zahm');await P.GAME.init(null,'probe');await A.GAME.init(null,'admin');
  ok(!D(N).length&&D(P).length===12&&D(P).some(i=>i.locked)&&D(A).length===12&&D(A).every(i=>!i.locked),'Deko-Sets: zwölf Stücke in Testhof und Probe (dort nach Level), keins im normalen Spiel');
  {const G=A.GAME,x=buyAt(A,'d_mein');ok(!x.ok,'den eigenen Schneemann gibt es nicht zu kaufen');let id=null;for(let X=-20;X<30&&!id;X++)for(let Z=-10;Z<30&&!id;Z++)id=G.smStell(X,Z);ok(id&&G.objects().some(o=>o.id===id&&o.type==='d_mein')&&G.move(id,G.objects().find(o=>o.id===id).x,G.objects().find(o=>o.id===id).z,1).ok,'er steht als Deko auf dem Hof und lässt sich drehen');G.smRaus(id);ok(!G.objects().some(o=>o.id===id),'und er lässt sich wieder einpacken');
   const F=G.objects().filter(o=>o.type==='feld'),L=G.queue.length;ok(typeof G.vor==='function'&&L===0,'Warteschlange: vorziehen gibt es')}
  toH(A,10);const g=A.GAME,kauf=k=>buyAt(A,k),a=kauf('d_bogen'),b=kauf('d_strauch');ok(a.ok&&b.ok&&!(g.S.dekoSets||{}).fruehling,'zwei von drei: noch kein volles Set');const c=kauf('d_tulpen');ok(c.ok&&g.S.dekoSets.fruehling===1&&!g.S.dekoSets.sommer,'drei von drei: Frühlings-Set vollständig');
  const guckt=()=>g.npcs().filter(n=>g.npcPlan(n.id).label==='Guckt sich deine Deko an');ok(guckt().length===1&&!g.story().open&&g.sagt()===null,'ein Nachbar kommt gucken, ohne Gespräch: '+guckt().map(n=>n.name));adv(A,160);g.update(.6);ok(!guckt().length,'danach geht er wieder');
  const SP=A.DEKO.SPRUCH,alle=Object.values(SP).flatMap(q=>Object.values(q).flat());ok(Object.keys(SP).length===5&&Object.values(SP).every(q=>['fruehling','sommer','herbst','winter','immer'].every(k=>q[k].length===3))&&new Set(alle).size===75&&alle.every(x=>x.length<62),'fünf Nachbarn mit je 15 eigenen Sprechblasen: '+alle.length);
  {const wer=[];let vor=g.S.dekoWer.zuletzt,gleich=0,mal=0,war=null;for(let i=0;i<900&&mal<12;i++){adv(A,60);g.update(.6);const n=guckt()[0];if(n&&war!==n.id){mal++;if(n.id===vor)gleich++;vor=n.id;wer.push(n.name+'@'+i)}war=n?n.id:null}ok(mal>=6&&!gleich&&mal<=900/40,'Besuche in 15 Stunden: '+mal+', nie zweimal derselbe hintereinander: '+wer.slice(0,6))}
  const LV=A.GAME.shop().find(c=>c.cat==='deko').items.filter(i=>i.sea).map(i=>A.DEKO.STUECK[i.key][4]);ok(new Set(LV).size===12&&Math.min(...LV)===5&&Math.max(...LV)===16,'zwölf Stücke auf zwölf Level verteilt: '+LV.sort((a,b)=>a-b));
  g.remove(c.id);const x=g.S.xp;kauf('d_tulpen');ok(g.S.xp===x,'Set noch einmal vollständig: keine Erfahrung');g.dev.save();const A2=boot(st);await A2.GAME.init(null,'admin');ok(A2.GAME.objects().filter(o=>/^d_(bogen|strauch|tulpen)$/.test(o.type)).length===3,'Deko bleibt gespeichert')}

 // Tagespläne im Testhof: jeder Tag, jede Jahreszeit, jedes Wetter auf Logik geprüft
 {const A=boot(makeStore()),N=boot(makeStore());await A.GAME.init(null,'admin');await N.GAME.init(null,'zahm');const T=A.TAGE,SP=A.LAYOUT.spots,bad=[],hofLeer=[];let lagen=0,maxHof=0,labels=new Set();
  const um=(L,h)=>{let e=L[0];for(const q of L)if(q[0]<=h)e=q;return e},hof=e=>e[2]!=='weg'&&SP[e[1]].area==='hof'&&!['bach','bildstock'].includes(e[1]),haus=(id,e)=>e[4]?e[1]:e[2]==='weg'?'tuer_'+id:e[1];
  for(let t=0;t<7;t++)for(const jahr of['fruehling','sommer','herbst','winter'])for(let m=0;m<64;m++){const c={t,jahr,regen:!!(m&1),zettel:!!(m&2),back:!!(m&4),linde:!!(m&8),amt:!!(m&16),stand:!!(m&32)};if(jahr==='winter'&&c.regen)continue;lagen++;const L={};for(const id of T.wer){const l=L[id]=T.plan(id,c),w=id+JSON.stringify(c);
    if(l[0][0]!==0||l.some((e,i)=>i&&e[0]<=l[i-1][0]))bad.push('Reihenfolge '+w);for(const e of l){labels.add(e[3]);if(!SP[e[1]]||!['weg','stehen','sitzen','lesen','arbeiten'].includes(e[2])||e[3].length>58)bad.push('Eintrag '+e);if(e[2]==='sitzen'&&!SP[e[1]].bench)bad.push('keine Bank '+e);if(e[1]==='brett'&&!c.zettel)bad.push('am Brett ohne Zettel '+w);if(e[1]==='kunde'&&!c.stand)bad.push('kein Hofstand '+w);
      if(jahr==='winter'&&(e[2]==='sitzen'||/Garten|Gerani|Libell|Laub|Kaulq/.test(e[3])))bad.push('Winter '+e);if(c.regen&&e[2]!=='weg')bad.push('Regen '+e);if(jahr==='sommer'&&/Unterrichtet|Schultor|Hefte/.test(e[3]))bad.push('Ferien '+e);if(t>=5&&/Unterrichtet|Akten|Schultor/.test(e[3]))bad.push('Wochenende '+e);if(!c.linde&&/Zapft|Fr\u00fchschoppen|in der \u201eLinde/.test(e[3]))bad.push('Linde zu '+e);if(!c.back&&/Verkauft Br|Holt Br\u00f6tchen|Backstube ein/.test(e[3]))bad.push('B\u00e4ckerei zu '+e);if(!c.amt&&/im Rathaus|Rathausschl|Kreis/.test(e[3]))bad.push('kein Amt '+e)}
    for(const h of[3,23.5])if(um(l,h)[2]!=='weg')bad.push('nachts drau\u00dfen '+w);{let z=0;l.forEach((e,i)=>{if(hof(e))z+=(l[i+1]?l[i+1][0]:24)-e[0]});if(z>(id==='heinz'?3:1.6))bad.push('zu lange auf dem Hof '+z+' '+w);l.forEach((e,i)=>{const d=(l[i+1]?l[i+1][0]:24)-e[0];if(d>5.1&&!/Schläft|Zapft/.test(e[3]))bad.push('dauert zu lange '+d+' '+e+' '+id)})}let k=0;for(let i=1;i<l.length;i++)if(hof(l[i])&&!hof(l[i-1]))k++;if(k>(id==='heinz'?2:1))bad.push('zu oft auf dem Hof '+w)}
   for(let h=0;h<24;h++){const n=T.wer.filter(id=>hof(um(L[id],h))).length;maxHof=Math.max(maxHof,n)}
   if(t===4){const o=['heinz','jupp','marlies','alfons'].map(id=>haus(id,um(L[id],20)));if(new Set(o).size!==1)bad.push('Doppelkopf an '+o+' '+JSON.stringify(c))}else if(T.wer.some(id=>/Doppelkopf/.test(JSON.stringify(L[id]))))bad.push('Doppelkopf am falschen Tag '+t)}
  ok(!bad.length,'Tagespl\u00e4ne logisch: '+lagen+' Lagen, '+labels.size+' verschiedene T\u00e4tigkeiten, h\u00f6chstens '+maxHof+' gleichzeitig auf dem Hof '+[...new Set(bad)].slice(0,6).join(' | '));ok(maxHof<=2,'nie mehr als zwei Nachbarn gleichzeitig auf dem Hof: '+maxHof);
  ok(T.tag(20)===5&&A.GAME.npcs().length===5&&A.GAME.npcs().every(n=>n.next&&n.doing),'erster Tag ist ein Samstag ("nur übers Wochenende"), N\u00e4chstes steht immer da');ok(N.GAME.npcs().every(n=>!/Knie drin|Doppelkopf/.test(n.doing+n.next)),'normales Spiel behält die alten Pläne')}
 // Gelieferte Kisten bleiben stehen, bis der Nachbar sie holt (nur Testhof)
 // Kotten-Regel (Testhof): ab Stufe 3 darf ein Gebäude dem Kotten nur eine Stufe voraus sein, nie mehr als zwei Bedingungen
 {const A=boot(makeStore()),N=boot(makeStore());await A.GAME.init(null,'admin');await N.GAME.init(null,'zahm');const g=A.GAME,up=id=>g.card(id).upgrade;g.S.obj.haus.stars=1;g.S.coins=1e6;g.S.obj.brett.stars=1;ok(up('brett').reqs.length===0,'Stufe 2 geht ohne Kotten');
  g.S.obj.brett.stars=2;g.S.stats.auftrag=999;g.S.inv.holz=g.S.inv.stein=99;let u=up('brett');ok(!u.can&&u.reqs.length===1&&u.reqs[0].label==='Kotten auf Stufe 2'&&!u.reqs[0].done&&/Kotten/.test(u.why),'Auftragsbrett Stufe 3 braucht Kotten 2: '+u.why);ok(!g.upgrade('brett').ok,'und lässt sich vorher nicht ausbauen');
  g.S.obj.haus.stars=2;u=up('brett');ok(u.can&&u.reqs[0].done,'mit Kotten 2 geht es');ok(!up('lager')||!(up('lager').reqs||[]).some(r=>/Kotten/.test(r.label)),'Scheune ist ausgenommen');const h=N.GAME.card('haus').upgrade,f=N.GAME.S;f.obj.lager.stars=3;ok(!N.GAME.objects().some(o=>{const c=N.GAME.card(o.id);return c&&c.upgrade&&(c.upgrade.reqs||[]).some(r=>/Kotten/.test(r.label))}),'normales Spiel: alles wie vorher')}
 {const st=makeStore(),A=boot(st),N=boot(makeStore());await A.GAME.init(null,'admin');await N.GAME.init(null,'zahm');const g=A.GAME;ok(!N.GAME.kistenAn()&&g.kistenAn(),'Kistenplatz nur im Testhof');toH(A,10);adv(A,30);g.update(.6);
  const lief=()=>{const r=g.orders().find(o=>!o.wait);for(const i of r.items)g.S.inv[i.item]=(g.S.inv[i.item]||0)+99;const c=g.deliver(r.id);return[r,c]};const[r,c]=lief();ok(c.ok&&g.kisten().length===1&&g.kisten()[0].from===r.from&&g.kisten()[0].p===0,'gelieferte Kiste steht auf der Milchbank');
  for(let i=0;i<7;i++){adv(A,200/1000);g.update(.6);lief()}ok(g.kisten().length===6&&new Set(g.kisten().map(k=>k.p)).size===6,'h\u00f6chstens sechs Kisten, jede auf ihrem Platz: '+g.kisten().map(k=>k.p));
  // Spielt nach, was tun.js meldet: parken, heben, aufladen, losgehen
  let hebt=0,wer=[],bum=new Set(),karre=0,max=0,fehl='';const alle=(H)=>{for(let i=0;i<2600&&g.kisten().length;i++){adv(A,5);const h=A.CORE.time().h;if(h>17)toH(A,9);else if(i%40===39)toH(A,(h+1)%24);g.update(.6);const a=g.abholer();if(!a)continue;if(a.ph==='bummel')bum.add(g.npcPlan(a.id).label);
    if(a.ph==='park'){karre++;g.kistePark(a.id);if(!/Schubkarre/.test(g.npcPlan(a.id).label))fehl='Text'}
    for(let q=0;q<9&&a.ph==='komm'&&g.npcPlan(a.id).act==='kiste';q++){const v=g.kisten().length,w=g.kisten().find(k=>k.id===a.kid);if(!w||w.from!==a.id)fehl='falsche Kiste';if(!q)wer.push(a.id);g.kisteHoch(a.id);if(g.kisten().length!==v-1||g.kisten().some(k=>k.p>2&&!g.kisten().some(z=>z.p===k.p-3)))fehl='schwebt';hebt++;if(!a.karre)break;g.kisteTrag(a.id);g.kisteLad(a.id)}
    if(a.karre&&a.drauf)max=Math.max(max,a.drauf);if(a.ph==='greif'||a.ph==='hoch'){g.kisteHeim(a.id);if(a.ph!=='bummel'&&!/Bringt die Kiste|Schiebt die Schubkarre/.test(g.npcPlan(a.id).label))fehl='Heimweg'}}};
  alle();ok(hebt===6&&!g.kisten().length&&!fehl,'alle sechs werden abgeholt, nichts schwebt: '+wer+' '+fehl);
  for(let i=0;i<300&&g.abholer();i++){adv(A,5);g.update(.6)}{const t=A.CORE.now();g.S.kisten=[0,1,2,3,4,5].map(p=>({id:'q'+p,from:p===4?'aenne':'jupp',p,seit:t,auf:t}));hebt=0;wer=[];karre=0;max=0;alle();ok(hebt===6&&!fehl&&karre===1&&max===4&&wer.length===3,'fünf Kisten von einem: vier auf der Schubkarre, dann der Rest: '+wer+' '+max+fehl)}
  for(let i=0;i<300&&g.abholer();i++){adv(A,5);g.update(.6)}{const t=A.CORE.now();for(let i=0;i<14;i++)lief();ok(g.kisten().length===6&&g.kisten().every(k=>k.auf-t<18e4),'vierzehn Aufträge auf einmal: sechs Kisten stehen, alle kommen in drei Minuten');hebt=0;alle();ok(hebt===6&&!fehl,'und keine bleibt hängen')}
  {const art=new Set();for(let i=0;i<44&&art.size<3;i++){const k=A.CORE.now();g.S.kisten=[{id:'e'+i,from:['heinz','aenne','jupp','alfons'][i%4],p:0,seit:k,auf:k}];const v=bum.size;for(let j=0;j<400&&!g.abholer();j++){adv(A,5);if(A.CORE.time().h>17)toH(A,9);g.update(.6)}const x=g.abholer();art.add(x.eil?'eilig':x.ph==='bummel'?'erst gucken':'geradewegs');alle();if(g.abholer()&&g.abholer().ph==='bummel')art.add('mit Kiste gucken');for(let j=0;j<120&&g.abholer();j++){adv(A,5);g.update(.6)}}ok(art.size>=3,'jeder Besuch ist anders: '+[...art]+' · '+[...bum])}
  {let n=0;for(const w in A.TAGE.SAGT)for(const k of['spaet','eilig','karre','danke'])for(const e of A.TAGE.SAGT[w][k]){const s=typeof e==='string'?e:e[0];n++;if(s.length>64||/[—–]/.test(s))fehl=s}ok(n>60&&!fehl,n+' Sätze zum Abholen, alle passen in die Sprechblase '+fehl)}
  {const a=new Set();for(let r=0;r<40;r++){g.S.kisten.length=0;lief();const k=g.kisten()[0];a.add(k.auf-A.CORE.now()>12e4);if(k.auf-A.CORE.now()>181e3)a.add('zu lang')}ok(a.size===2,'manche kommen bald, manche später, keiner erst nach mehr als drei Minuten');g.S.kisten.length=0};lief();g.dev.save();const B=boot(st);await B.GAME.init(null,'admin');ok(B.GAME.kisten().length===1,'Kisten bleiben gespeichert')}

 // Pilzstelle und Holzstapel ohne Stufen: alter Spielstand bekommt die Taler zurück
 {const st=makeStore(),E1=boot(st);await E1.GAME.init(null,'zahm');E1.GAME.dev.setLevel(9);const S1=E1.GAME.S,id=t=>E1.LAYOUT.objects.find(o=>o.type===t).id;S1.obj[id('holz')].stars=3;S1.obj[id('pilze')].up=2;S1.obj[id('pilze')].ue=E1.CORE.now()+9e6;delete S1.waldNeu;const c0=S1.coins;E1.GAME.dev.save();
  const E2=boot(st);await E2.GAME.init(null,'zahm');const S2=E2.GAME.S;ok(S2.coins-c0===40+120+40&&S2.obj[id('holz')].stars===1&&!S2.obj[id('pilze')].up&&!E2.GAME.card(id('holz')).upgrade&&!E2.GAME.card(id('pilze')).upgrade,'Pilze und Holz ohne Ausbau: '+(S2.coins-c0)+' Taler erstattet');
  let n=0;for(let l=1;l<=30;l++)for(const x of E2.GAME.levelNeu(l))if(x.art==='stufe'&&/Pilzstelle|Holzstapel/.test(x.titel))n++;ok(n===0,'kein Ausbau von Pilzen oder Holz in der Level-Übersicht')}
 // Jahreszeiten auf dem Feld (Testhof, seit 25.12.2026): Mais geht im Winter ein, Weizen nicht; normal bleibt alles wie es war
 {const A=boot(makeStore());await A.GAME.init(null,'admin');const g=A.GAME;g.update(.6);g.adminDo.season('herbst');g.adminDo.hour(10);const fk=g.shop().flatMap(c=>c.items).find(i=>i.type==='feld');for(let i=0;i<3;i++)buyAt(A,fk.key,0,false);g.dev.finishBuild();g.update(.6);
  const F=g.objects().filter(o=>o.type==='feld'),sae=async(o,k)=>{const r=g.enqueue(o.id,'saeen:'+k);if(r.ok)await drain(A);return r};ok(F.length>=3,'Testhof: drei Felder');
  ok((await sae(F[0],'mais')).ok&&(await sae(F[1],'weizen')).ok,'im Herbst Mais und Weizen gesät');const e=await sae(F[2],'erdbeere');ok(!e.ok&&/Frühling/.test(e.msg),'Erdbeeren im Herbst: '+e.msg);
  g.adminDo.season('winter');g.update(.6);g.update(.6);ok(g.view(F[0].id).welk&&!g.view(F[1].id).welk,'Winter: Mais ist eingegangen, Weizen steht');ok(!g.card(F[0].id).actions.some(a=>a.key==='ernten')&&g.card(F[0].id).actions[0].key==='raeumen','Verwelktes kann man nur abräumen, nicht ernten');
  const e0=g.S.energy,m0=g.S.inv.mais||0,r=g.enqueue(F[0].id,'raeumen');await drain(A);ok(r.ok&&!g.S.obj[F[0].id].crop&&g.S.energy>=e0&&(g.S.inv.mais||0)===m0,'Abräumen: Beet frei, kostet keine Kraft, bringt keinen Mais');ok(!(await sae(F[0],'mais')).ok&&(await sae(F[0],'gruenkohl')).ok,'im Winter kein Mais, aber Grünkohl');
  const N=boot(makeStore());await N.GAME.init(null,'zahm');ok(!N.DATA.crops.zwiebel&&!N.DATA.items.erdbeere&&N.DATA.crops.kuerbis&&N.DATA.crops.mais.wann.length===3,'normales Spiel: Jahreszeiten und Kürbis, Zwiebeln und Erdbeeren noch nicht')}
 // Hofküche und Hofmolkerei (Testhof + Probe, seit 28.12.2026)
 {const A=boot(makeStore());await A.GAME.init(null,'admin');const g=A.GAME,Z=A.HOFK.REZ;g.update(.6);g.adminDo.hour(10);const L=g.shop().flatMap(c=>c.items),bau=t=>{const it=L.find(i=>i.type===t);buyAt(A,it.key,0,false);g.dev.finishBuild();const o=g.objects().find(o=>o.type===t);g.S.obj[o.id].be=1;g.update(.6);return o.id};
  const h=bau('hofkueche'),m=bau('molkerei');ok(h&&m,'Hofküche und Hofmolkerei lassen sich bauen');for(const k in Z){for(const i of Object.keys(Z[k].use||Z[k].need||{}))g.S.inv[i]=50}
  const kann=id=>g.card(id).actions.map(a=>a.key.split(':')[1]).join();ok(kann(h)==='gruenkohlspeck,pilzpfanne'&&kann(m)==='butter','Stufe 1: '+kann(h)+' | '+kann(m));
  for(const[id,k]of[[h,'gruenkohlspeck'],[m,'butter']]){g.S.energy=50;const i0=JSON.stringify(g.S.inv),r=g.enqueue(id,'hkochen:'+k);await drain(A);ok(r.ok&&JSON.stringify(g.S.inv)!==i0&&g.view(id).busy,k+' läuft, Zutaten sind ab');ok(!g.enqueue(id,'hkochen:'+k).ok,'zweimal gleichzeitig geht nicht');g.S.obj[id].end=1;g.update(.6);const v=g.S.inv[k]||0;ok(g.view(id).ready&&g.enqueue(id,'hteller').ok,k+' ist fertig');await drain(A);ok((g.S.inv[k]||0)>v&&!g.view(id).busy,k+' liegt in der Scheune: +'+((g.S.inv[k]||0)-v))}
  for(let i=0;i<2;i++){g.adminDo.stufe(h,1);g.adminDo.stufe(m,1)}ok(kann(h)==='gruenkohlspeck,pilzpfanne,pickert,bratkartoffeln,kuerbissuppe,fruehstueck'&&kann(m)==='butter,sahne,kaese,quark','Stufe 3: '+kann(h)+' | '+kann(m));
  // Korbhaus, Kelterei und Weinstock
  g.S.lv=30;g.S.coins=99999;const kb=bau('korbhaus'),ke=bau('kelterei'),ws=bau('weinstock');ok(kb&&ke&&ws,'Korbhaus, Kelterei und Weinstock lassen sich bauen');
  ok(kann(kb)==='eierkorb'&&kann(ke)==='traubensaft','Stufe 1: '+kann(kb)+' | '+kann(ke));for(let i=0;i<2;i++){g.adminDo.stufe(kb,1);g.adminDo.stufe(ke,1)}ok(kann(kb)==='eierkorb,kartoffelkorb,hundekorb'&&kann(ke)==='traubensaft,rosinen,wein','Stufe 3: '+kann(kb)+' | '+kann(ke));
  for(const i of['schilf','holz','federn','trauben'])g.S.inv[i]=50;
  for(const[id,k]of[[kb,'eierkorb'],[kb,'kartoffelkorb'],[kb,'hundekorb'],[ke,'traubensaft'],[ke,'rosinen'],[ke,'wein']]){g.S.energy=50;const i0=JSON.stringify(g.S.inv),r=g.enqueue(id,'hkochen:'+k);await drain(A);ok(r.ok&&JSON.stringify(g.S.inv)!==i0&&g.view(id).busy,k+' läuft, Zutaten sind ab');g.S.obj[id].end=1;g.update(.6);const v=g.S.inv[k]||0;ok(g.view(id).ready&&g.enqueue(id,'hteller').ok,k+' ist fertig');await drain(A);ok((g.S.inv[k]||0)>v&&!g.view(id).busy,k+' liegt in der Scheune: +'+((g.S.inv[k]||0)-v))}
  {g.dev.ripeAll();g.update(.6);g.S.energy=60;const v=g.S.inv.trauben,r=g.enqueue(ws,'ernten');await drain(A);ok(r.ok&&g.S.inv.trauben>v,'Weinstock geerntet: +'+(g.S.inv.trauben-v)+' '+(r.msg||''))}
  const N=boot(makeStore());await N.GAME.init(null,'zahm');ok(!N.GAME.shop().flatMap(c=>c.items).some(i=>/hofkueche|molkerei|korbhaus|kelterei|weinstock/.test(i.type))&&!N.DATA.items.butter&&!N.DATA.items.trauben,'normales Spiel: alle fünf noch nicht da')}
 console.log('\n== Die Zeit steht still, wenn man nicht da ist');
 for(const[min,name]of[[10,'zehn Minuten'],[600,'zehn Stunden'],[6000,'vier Tage']]){const st=makeStore(),A=boot(st);await A.GAME.init(null,'admin');const g=A.GAME;g.S.played=true;toH(A,15);buyAt(A,'feld');buyAt(A,'feld');buyAt(A,'huehner');g.update(.6);for(let i=0;i<3;i++)g.buyTier&&g.buyTier('t_huhn');g.dev.sowAll('weizen');const hu=g.objects().find(o=>o.type==='huehner');let v=null;
  if(hu){v=g.S.obj[hu.id];v.tiere=3;v.ready=0;v.acc=0;v.satt=3;v.sn=3;v.last=A.CORE.now()}g.S.energy=20;const kr=g.S.nach?g.S.nach.L.length:0,t0=A.CORE.time();g.dev.save();const j=JSON.parse(st.getItem([...Object.keys(st._m)].find(k=>/testhof|spielstand/.test(k))));
  const dt=min*6e4,B=boot(st),off=B.CORE.offset;B.CORE.offset=(j.off||0)+dt;j.off=B.CORE.offset;st.setItem([...Object.keys(st._m)].find(k=>/testhof|spielstand/.test(k)),JSON.stringify(j));await B.GAME.init(null,'admin');const t1=B.CORE.time(),s=B.GAME.S,d=t1.abs-t0.abs,fe=B.GAME.objects().filter(o=>o.type==='feld'&&o.crop);
  ok(min<30?d<1.5:d>14*60&&d<16.5*60,`${name} weg: auf dem Hof sind ${r1(d/60)} Stunden vergangen, es ist ${r1(t1.h)} Uhr, ${t1.season}`);
  ok(fe.length&&fe.every(o=>(B.GAME.marker(o.id)||{}).ready),`${name} weg: Weizen trotzdem reif`);
  if(hu)ok(min<30?s.obj[hu.id].ready<1:s.obj[hu.id].ready>=1,`${name} weg: Eier ${s.obj[hu.id].ready}`);
  ok(!fe.some(o=>s.obj[o.id].welk),`${name} weg: nichts eingegangen`);ok((s.nach?s.nach.L.length:0)-kr<=3,`${name} weg: Unkraut +${(s.nach?s.nach.L.length:0)-kr}`)}
 console.log(`\nErgebnis: ${oks} ok, ${fails} Fehler`);process.exit(fails?1:0)})().catch(e=>{console.error(e);process.exit(2)});
