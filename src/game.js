/* ===== GAME: Spielsysteme (Spielsysteme) =====
   Abschnitte: HILFEN · OBJEKTMODELL · SPIELSTAND & SPEICHERN · TAKT & ZEIT · OBJEKTE (Zustand) · RUINEN · ERFAHRUNG & LEVEL · WARTESCHLANGE ·
   AUSBAU · SHOP & PLATZIEREN · AUFTRÄGE · VERKAUFSSTAND · NACHBARN · TAGESAUFGABEN · TIPPS · KARTEN & HINWEISE · TESTHILFEN
   Alles ist zeitstempelbasiert (CORE.now()), deshalb läuft der Hof auch offline weiter und wird beim Laden nachgerechnet.
   Objekte: feste aus LAYOUT.objects (teils Ruinen) + vom Spieler platzierte (Startfelder, Shop). GAME.objects() liefert alle.
   view()/marker()/tip() liefern zwischengespeicherte Objekte (2× pro Sekunde neu berechnet, neues Objekt nur bei Änderung). */
const GAME=(()=>{
 let KEY='hof2-spielstand',ADMIN=false;const DOC='hof2',VER=3,QMAX=5,TICK=.5;
 const G={queue:[],sync:'nur auf diesem Gerät'};
 let S=null,acc=0,dirty=false,lastSave=0,ref=null,dbOk=false,dbt=0,writing=false,again=false,running=false,gen=0,fishWait=null,uid=1,tipC=null,
  tipUntil=0,tipPid=null,restored=false,areaHold=false,sOpen=null;
 const sQ=[];
 const pend=[],views={},marks={},planC={};
 const OBJS=[],OBJ={};                       // Objekt-Register (gleiche JS-Objekte, solange sie existieren)

 /* ---------- HILFEN ---------- */
 const now=()=>CORE.now();
 const emit=(e,d)=>CORE.emit(e,d);
 const toast=t=>emit('toast',{text:t});
 const O=id=>OBJ[id];
 const TY=o=>{const T=DATA.types[o.type];return T?T.winter&&CORE.time().season==='winter'?T.winter:T:{kind:'info',name:o.type}};   // Winterfassung einer Sammelstelle: winterwald.js
 const I=k=>DATA.items[k]||{name:k,one:k,many:k,price:[1,2],xp:1};
 const nm=(k,n)=>n===1?I(k).one:I(k).many;
 const qty=(k,n)=>n+' '+nm(k,n);
 const list=o=>{const a=Object.keys(o).map(k=>qty(k,o[k]));return a.length>1?a.slice(0,-1).join(', ')+' und '+a[a.length-1]:(a[0]||'')};
 const sleep=ms=>new Promise(r=>setTimeout(r,ms));
 const within=(p,ms)=>{let h;return Promise.race([Promise.resolve(p),new Promise(r=>{h=setTimeout(()=>r('zeit'),ms)})]).finally(()=>clearTimeout(h))};
 const rnd=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
 const pick=a=>a[Math.floor(Math.random()*a.length)];
 const pickW=w=>{let s=0;for(const k in w)s+=w[k];let r=Math.random()*s;for(const k in w){r-=w[k];if(r<0)return k}return Object.keys(w)[0]};
 const hash=s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0};
 const dayKey=()=>{const d=new Date();/* echte Uhr: now() läuft durch jede verschlafene Nacht ein Stück vor */return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
 const isNpc=id=>typeof id==='string'&&id.startsWith('npc:');
 const SY=()=>typeof STORY!=='undefined'&&STORY?STORY:null;
 const NPCIDS=()=>{const a=DATA.npcs.map(n=>n.id),st=SY();if(st&&st.npcs)for(const k in st.npcs)if(!a.includes(k))a.push(k);return a};
 const npcC={};
 // Nachbar = DATA.npcs bzw. STORY.npcs + STORY.npcPatch (before/after je nach cond) + DATA.planFix (Wechsel Hof↔Dorf höchstens zweimal am Tag)
 function NPC(id){const st=SY(),base=DATA.npcs.find(n=>n.id===id)||(st&&st.npcs&&st.npcs[id]);if(!base)return null;
  const pt=st&&st.npcPatch&&st.npcPatch[id],after=!!(pt&&pt.cond&&S&&condOk(pt.cond)),key=id+'|'+after;if(npcC[key])return npcC[key];
  const n=Object.assign({},base,pt&&pt.before||{},after&&pt.after||{}),fx=DATA.planFix[id];
  if(fx){const pl=after?(fx.after||(pt&&pt.after&&pt.after.plan)||fx.before):fx.before;if(pl)n.plan=pl}
  if(typeof n.home==='string'&&!n.home.startsWith('tuer_')&&LAYOUT.spots['tuer_'+id])n.home='tuer_'+id;
  return npcC[key]=n}
 const locked=o=>(o.lv||1)>S.lv;
 const title=o=>o.type==='feld'&&o.crop?DATA.crops[o.crop].title:TY(o).w?TY(o).name:(o.name||TY(o).name);
 const have=k=>S.inv[k]||0;
 const fmt=s=>CORE.fmt(s),rest_=s=>CORE.rest(s);
 const r1=v=>Math.round(v*10)/10;
 const okState=o=>!!o&&o.state==='ok';
 const REP=o=>{const R=o&&o.ruin?DATA.repair[o.type]:null,k=R&&S&&S.tut&&STORY.anfang.kosten[o.type];return k?{...R,...k}:R};
 // Alles liegt in der Scheune und braucht Platz: Waren, Holz, Steine und (in der Probe) jedes einzelne Werkzeug
 function cap(){let u=0;for(const k in S.inv)u+=S.inv[k];if(S.wild)for(const z in S.wild.zeug)u+=S.wild.zeug[z];if(ADMIN)return{used:u,max:99999};const l=OBJ.lager,s=S.obj.lager,T=DATA.types.lager;
  return{used:u,max:l&&!okState(l)?T.ruinCap:T.cap[((s&&s.stars)||1)-1]}}
 const free=()=>{const c=cap();return Math.max(0,c.max-c.used)};
 // Passt das Holz oder der Stein noch rein, bevor ein Baum oder Fels wegkommt? Das verbrauchte Werkzeug macht einen Platz frei
 const raeumPlatz=h=>{const F=S&&S.wild&&!ADMIN&&DATA.raeumFund[h.art];if(!F)return true;let n=h.zeug?-1:0;for(const k in F)n+=F[k];return n<=free()};
 function give(items){for(const k in items){const n=items[k];if(n>0)S.inv[k]=(S.inv[k]||0)+n}}
 function take(items){for(const k in items){S.inv[k]=(S.inv[k]||0)-items[k];if(S.inv[k]<=0)delete S.inv[k]}}
 function missing(items){const m={};let any=false;for(const k in items){const d=items[k]-have(k);if(d>0){m[k]=d;any=true}}return any?m:null}
 function markDirty(){if(!S)return;S.played=true;dirty=true}
 function apos(){try{return CHARS.avatarPos&&CHARS.avatarPos()}catch(e){return null}}
 function npcXZ(id){try{const p=CHARS.npcPos&&CHARS.npcPos(id);if(!p)return null;if(Array.isArray(p))return[p[0],p[1]];if(typeof p.x==='number')return[p.x,p.z]}catch(e){}return null}
 function fpos(id){
  if(isNpc(id)){const nid=id.slice(4);let p=null;try{p=CHARS.npcPos&&CHARS.npcPos(nid)}catch(e){}   // über dem Kopf: npcPos.top + 0,3 → CHARS.topY + 0,3 → 3,1
   const ty=(typeof CHARS!=='undefined'&&typeof CHARS.topY==='number')?CHARS.topY+.3:3.1;
   if(p&&typeof p.x==='number')return{x:p.x,y:typeof p.top==='number'?p.top+.3:ty,z:p.z};
   if(Array.isArray(p))return{x:p[0],y:ty,z:p[1]};const q=npcPlan(nid);return{x:q.x,y:ty,z:q.z}}
  try{const v=WORLD.anchor&&WORLD.anchor(id);if(v)return{x:v.x,y:v.y,z:v.z}}catch(e){}
  const o=O(id);return o?{x:o.x,y:(o.h||1)+.8,z:o.z}:{x:0,y:2,z:0}}
 function float(id,text,icon,dy){const p=fpos(id);emit('float',{x:p.x,y:p.y+(dy||0),z:p.z,text,icon})}

 /* ---------- OBJEKTMODELL ---------- */
 // rot k = Drehung um y um k·90° (three.js rotation.y = k·π/2). Vorderseite (Arbeitsplatz): 0 → +z, 1 → +x, 2 → −z, 3 → −x. w/d sind gedreht.
 const ROT=r=>(((Math.round(+r)||0)%4)+4)%4;
 const SHOP={};                              // wird in init() aus DATA.shop gefüllt (beim Laden kein Zugriff auf andere Module)
 function shopInit(){for(const c of DATA.shop)for(const it of c.items)SHOP[it.key]=Object.assign({cat:c.cat},it);for(const k of['d_mein','d_fischbrunnen','d_schildb','d_schildc',...(typeof SAMMEL==='undefined'?[]:SAMMEL.keys())])if(DATA.types[k])SHOP[k]={cat:'selbst',key:k,type:k,name:DATA.types[k].name,price:0,step:0,time:0,lv:999,max:[[999,1]],xp:0}}
 function footOf(type,rot){const f=DATA.foot[type]||[1,1,1];return rot&1?{w:f[1],d:f[0],h:f[2]}:{w:f[0],d:f[1],h:f[2]}}
 function standAt(type,x,z,rot){const so=DATA.standOff[type];if(so==null)return null;const off=(DATA.foot[type]||[1,1])[1]/2+so;
  return[r1(x+[0,off,0,-off][rot]),r1(z+[off,0,-off,0][rot])]}
 function findType(t){for(const o of OBJS)if(o.type===t)return o;return null}
 function mkFixed(o){const x={id:o.id,key:o.type,type:o.type,area:o.area,x:o.x,z:o.z,rot:ROT((o.rot||0)/(Math.PI/2)),w:o.w,d:o.d,h:o.h,
   stand:o.stand?o.stand.slice():null,lv:o.lv||1,movable:false,ruin:!!o.ruin,state:'ok',name:o.name||TY(o).name};
  if(o.crop)x.crop=o.crop;if(o.to)x.to=o.to;return x}
 function mkPlaced(p){const it=SHOP[p.key],f=footOf(it.type,p.rot);
  const x={id:p.id,key:p.key,type:it.type,area:'hof',x:p.x,z:p.z,rot:p.rot,w:f.w,d:f.d,h:f.h,stand:standAt(it.type,p.x,p.z,p.rot),lv:1,movable:true,ruin:false,state:'ok',name:it.name};
  if(it.type==='feld')x.crop=null;else if(it.crop)x.crop=it.crop;return x}
 function syncState(o){const s=S.obj[o.id];o.state=(s&&s.st)||(o.ruin?'ruine':'ok');if(o.type==='feld'&&s)o.crop=s.crop||null}
 function buildObjs(){OBJS.length=0;for(const k in OBJ)delete OBJ[k];for(const k in views)delete views[k];for(const k in marks)delete marks[k];
  for(const o of feste(S)){const x=mkFixed(o);syncState(x);if(x.type==='beet'&&x.state==='ok')continue;OBJS.push(x);OBJ[x.id]=x}
  for(const p of S.placed){const x=mkPlaced(p);syncState(x);OBJS.push(x);OBJ[x.id]=x}}
 function objects(){return OBJS}

 /* ---------- SPIELSTAND & SPEICHERN ---------- */
 function objInit(o,t,fresh){const T=TY(o),s={stars:1,n:0};
  if(T.kind==='grow')s.t0=fresh?t:0;                                            // t0 = 0 → reif (Wald, Bäume)
  if(o.type==='feld'){s.crop=null;s.t0=0}                                          // Felder starten leer
  if(T.kind==='tier'){s.ready=0;s.acc=0;s.last=t;s.tiere=0;s.satt=0;s.sn=0}
  if(T.kind==='ofen'||T.kind==='muehle'){s.rec=null;s.end=0}
  if(o.ruin){s.st='ruine';s.bs=0;s.be=0}
  return s}
 function reward(items){let c=0,x=0,k=0;for(const i in items){const it=I(i);c+=(it.price[0]+it.price[1])/2*items[i];x+=it.xp*items[i];k++}
  return{coins:Math.round(c*1.6)+2,xp:Math.round(x*1.2)+1,hearts:k>1?2:1}}
 function makeOrder(s,slot,from,items){if(items.hausrezept&&S&&s===S)REZEPT.zettelNeu();const r=reward(items),n=NPC(from);if(S&&s===S){const f=(DATA.auftrag.lohn?DATA.auftrag.lohn(S.lv):1)*(invEff('pay')||1)*(fremdEff('orderTaler')||1)*((from==='aenne'&&projDone('baeckerei'))||(from==='jupp'&&projDone('kneipe'))?1.25:1);r.coins=Math.round(r.coins*f)}
  return{id:'a'+(s.seq++),slot,from,items,coins:r.coins,xp:r.xp,hearts:r.hearts,note:pick(n.notes)}}
 // Der verlassene Hof hat zwei Ruinen mehr: Brunnen und Beet. Das reparierte Beet wird ein ganz normales Feld
 const WILDBAU=[{id:'brunnen',type:'brunnen',area:'hof',x:-13.5,z:-6.5,w:2.9,d:2.6,h:3.5,stand:[-13.5,-4.4],name:'Brunnen',ruin:true},{id:'beet',type:'beet',area:'hof',x:6.4,z:-2.9,w:4.8,d:4.8,h:1.2,stand:[6.4,.2],name:'Altes Beet',ruin:true}],feste=s=>s&&s.wild?LAYOUT.objects.concat(WILDBAU):LAYOUT.objects;
 function newGame(t,wild){const s={v:VER,savedAt:0,played:false,epoch:t-CORE.VORLAUF,last:t,lv:DATA.start.lv,xp:0,coins:DATA.start.coins,energy:DATA.energy.start,
   inv:Object.assign({},DATA.start.inv),obj:{},placed:[],pseq:1,orders:[],stall:[],npc:{},daily:null,stats:{},tips:{},tipOff:false,area:'hof',seq:1,ichFrage:1};
  // Verlassener Hof: fängt mit der Einführung vom ersten Tag an (seit 29.12.2026 in allen Versionen, von Bastian abgenommen)
  // film = Vorspann (intro.js): 0 bis 2 noch nicht zu Ende gesehen, 9 gesehen. bus = der Sonntagabend steht noch aus
  if(wild){s.wild={weg:[],zeug:{},pech:0};s.bus=0;s.film=0;const a=STORY.anfang.start;s.coins=a.taler;s.energy=a.energie;s.inv={...a.inv};s.tut={i:0,v:7}}else for(const p of LAYOUT.start){const id='p'+(s.pseq++);s.placed.push({id,key:p.key,x:p.x,z:p.z,rot:ROT(p.rot)})}
  return fix(s)}
 function fix(s){const t=now();REZEPT.sync(s);
  const d={lv:1,xp:0,coins:0,energy:0,inv:{},obj:{},placed:[],pseq:1,orders:[],stall:[],npc:{},stats:{},tips:{},tipOff:false,area:'hof',seq:1,played:false,savedAt:0,epoch:t,last:t};
  for(const k in d)if(s[k]===undefined||s[k]===null)s[k]=d[k];
  if(s.daily===undefined)s.daily=null;
  // (95): Fischerhütte und Ententeich stehen nicht mehr im Shop, sie gehören fest zum Hof. Wer sie gekauft hat, bekommt den Kaufpreis zurück, die Stufe vom Teich bleibt
  // Aus Nussöl wurde Grieß (95): Flaschen im Lager werden bezahlt, offene Zettel und Kisten wollen jetzt Grieß
  if(s.inv&&s.inv.nussoel){s.coins+=33*s.inv.nussoel;delete s.inv.nussoel}{const w=s.obj.wassermuehle;if(w&&w.rec==='nussoel')w.rec='griess'}for(const r of s.orders||[])if(r&&r.items&&r.items.nussoel){r.items.griess=r.items.nussoel;delete r.items.nussoel}for(const k of(s.gross&&s.gross.kisten)||[])if(k.k==='nussoel')k.k='griess';if(s.stall)s.stall.forEach((x,i)=>{if(x&&x.item==='nussoel')x.item='griess'});
  {const a=s.obj.ententeich;if(a&&!a.st&&(a.tiere||a.da||(a.stars||1)>1))a.st='ok'}   // seit (104) ist der Teich am Anfang zugewachsen: Wer schon Enten hat, behält ihn
  for(const p of s.placed){const w={fischerhuette:80,ententeich:520}[p&&p.key];if(!w)continue;s.coins+=w;const a=s.obj[p.id];if(a&&p.key==='ententeich'&&LAYOUT.byId.ententeich&&!s.obj.ententeich)s.obj.ententeich={...a,st:'ok',tiere:[3,5,7][(a.stars||1)-1],da:7};delete s.obj[p.id]}
  s.placed=s.placed.filter(p=>p&&SHOP[p.key]);for(const p of s.placed){p.rot=ROT(p.rot);const n=+String(p.id).slice(1);if(n>=s.pseq)s.pseq=n+1}
  // Umstellung 22.12.2026: Auftragsbrett hat Ruine und 5 Stufen. Wer schon spielt, behält seine 4 Aufträge (Stufe 3)
  if(s.vor){const v=s.vor;delete s.vor;s.energy+=v.e||0;s.coins+=v.t||0;for(const k in v.i||{})s.inv[k]=(s.inv[k]||0)+v.i[k]}   // beim Arbeiten geschlossen: Einsatz zurück
  if(s.tut)s.tut.sagt=null;   // beim Gespräch geschlossen: Es wird noch einmal gezeigt
  if(!s.brettNeu){s.brettNeu=1;const a=s.obj.brett;if(a&&!a.st){a.st='ok';a.stars=3}}
  // Einführung vom 23.12.2026, erste Fassung: Wer mittendrin ist, macht an der passenden Stelle der neuen weiter
  if(s.tut&&!s.tut.v){const id=['ankunft','dach','umsehen','fertig','beet','saat'][s.tut.i]||'wald';s.tut={v:4,i:STORY.anfang.schritte.findIndex(q=>q.id===id),k0:s.tut.k0,gab:s.tut.gab,h:s.tut.h}}
  // Bis zum 24.12.2026 kam erst das Dach und dann das Unkraut: Wer mittendrin war, macht an derselben Stelle weiter
  if(s.tut&&s.tut.v===2){s.tut.v=3;s.tut.i=[0,3,4][s.tut.i]??s.tut.i+1}
  // Seit dem 26.12.2026 kommt erst das Umsehen, das Unkraut später: gleiche Stelle im neuen Ablauf
  if(s.tut&&s.tut.v===3){const A=STORY.anfang.schritte,id=['ankunft','umsehen','heinz','dach','fertig','beet','saat','wald','heim','scheune','ernte','brett','auftrag','saat2','abend','schlafen','morgen','steine','ende'][s.tut.i],i=A.findIndex(q=>q.id===id);s.tut.v=7;s.tut.i=i<0?A.length:i}
  // Seit dem 27.12.2026 kommt am zweiten Morgen der Brunnen statt des Ausbaus: ein Schritt mehr. Wer nur noch das letzte Gespräch vor sich hatte, ist fertig
  if(s.tut&&s.tut.v===4){s.tut.v=5;if(s.tut.i>=19)s.tut.i=STORY.anfang.schritte.length}
  // (93): „wald“ ist jetzt zwei Schritte, hingehen und hacken
  if(s.tut&&s.tut.v===5){s.tut.v=6;const w=STORY.anfang.schritte.findIndex(q=>q.id==='holz');if(s.tut.i>=w)s.tut.i++}
  // (94): Nach „ende“ kommen noch das Gespräch und die Glocke am Tor. Wer mit allem fertig war, bleibt fertig
  if(s.tut&&s.tut.v===6){s.tut.v=7;const w=STORY.anfang.schritte.findIndex(q=>q.id==='ende');if(s.tut.i>w)s.tut.i=STORY.anfang.schritte.length}
  if(!s.nach)s.nach={L:[],n:0,t:0};   // nachgewachsenes Unkraut: L = Liste, n = laufende Nummer, t = wann das nächste kommt
  for(const q of s.nach.L)if(!q.t)q.t=t;
  for(const o of feste(s)){const x=mkFixed(o);if(!s.obj[o.id])s.obj[o.id]=objInit(x,t,false);if(x.ruin&&!s.obj[o.id].st)s.obj[o.id].st='ruine'}
  for(const p of s.placed)if(!s.obj[p.id])s.obj[p.id]=objInit(mkPlaced(p),t,false);
  // Umstellung 22.12.2026: Tiere werden einzeln gekauft (vorhandene Tiere bleiben), Trüffelschweinehof hat 3 Stufen, Hofstand ist ausbaubar
  const ALT={huehner:[3,4,5,6,8],kuehe:[2,3,4,5,6],schweine:[2,3,4,5,6],trueffel:[1,2,2,3,3]};
  for(const p of s.placed){const a=s.obj[p.id],k=SHOP[p.key]&&SHOP[p.key].type;if(!a||!ALT[k])continue;if(a.tiere==null)a.tiere=ALT[k][(a.stars||1)-1]||0;if(k==='trueffel'&&a.stars>3){a.stars=3;a.up=0}}
  // Umstellung 24.12.2026: Auf goldenen Zetteln gibt es nur noch Sachen zum Bauen, keine Diamanten oder Trüffel. Hängende Zettel werden angepasst
  for(const r of s.orders||[])if(r&&r.gold){delete r.gems;if(r.zeug==='trueffel'){const w=s.wild||ADMIN;r.zeug=w?'saege':'stein';r.zeugN=w?1:6}}
  for(const r of s.orders||[])if(r&&DATA.zeug[r.zeug])r.zeugN=1;   // seit 25.12.2026: je Auftrag nur ein Werkzeug, auch auf Zetteln, die schon hängen
  if(!s.standNeu){s.standNeu=1;const a=s.obj.stand;if(a&&a.st==='ok')a.stars=Math.max(2,a.stars||1)}
  // Umstellung 22.12.2026: Speicher hat 10 statt 5 Stufen. Das Aussehen bleibt, der Platz wird nie kleiner
  if(!s.lagerNeu){s.lagerNeu=1;const a=s.obj.lager;if(a&&a.st==='ok')a.stars=[1,1,3,4,5,8][a.stars||1]||a.stars}
  // Kotten hat 5 Stufen: Wer ihn schon repariert hatte, behält das große Haus (Stufe 3)
  if(!s.kottenNeu){s.kottenNeu=1;const a=s.obj.haus;if(a&&a.st==='ok')a.stars=Math.max(3,a.stars||1)}
  // Umstellung 23.12.2026: Bäume, Sträucher, Pilzstellen und Holzstapel haben keine Stufen mehr. Wer schon ausgebaut hat, bekommt seine Taler zurück
  if(!s.baumNeu||!s.waldNeu){s.baumNeu=s.waldNeu=1;const ty={};for(const o of LAYOUT.objects)ty[o.id]=o.type;for(const p of s.placed)ty[p.id]=SHOP[p.key].type;
   for(const id in ty){const B=DATA.baumStufen[ty[id]],a=s.obj[id];if(!B||!a)continue;const st=Math.max(a.stars||1,a.up||1);for(let i=1;i<st;i++)s.coins+=B[i-1]||0;a.stars=1;a.up=0;delete a.ub;delete a.ue}}
  // Hund: {k:Rasse, s:'m'|'w', n:Name, wo:'' mitkommen | 'heim' | 'frei'}. waldV = Vertrauen der Waldtiere (0..1)
  if(s.hund===undefined)s.hund=null;if(s.waldV==null)s.waldV=0;
  // Umstellung 23.12.2026: Die Hundehütte ist ein festes Gebäude. Im Testhof ist sie auf dem aufgeräumten Hof schon fertig
  if(!s.huetteNeu){s.huetteNeu=1;if(s.ansicht&&s.ansicht.k!=='w')s.obj.hundehuette.st='ok'}
  while(s.stall.length<DATA.types.stand.slots[0])s.stall.push(null);
  if(!s.story)s.story={seen:{},task:null,chapter:null};if(!s.proj)s.proj={};if(!s.invest)s.invest={};if(s.mayor===undefined)s.mayor=null;
  brettSync(s,t);
  for(const id of NPCIDS())if(!s.npc[id])s.npc[id]={pts:0,hearts:0,talk:-1,gift:-1};
  for(const k in s.inv)if(!(s.inv[k]>0))delete s.inv[k];
  return s}
 // TESTHOF (Admin): eigener Spielstand, höchstes Level, leerer Hof, alles kostet nichts und ist sofort fertig
 const KEYS={normal:'hof2-spielstand',admin:'hof2-testhof',probe:'hof2-probe',einfuehrung:'hof2-einfuehrung'};
 // „Einführung testen“ (Wunsch von Bastian, 26.12.2026): immer von vorn, ohne Film. Die eigene Figur kommt aus dem Spielstand, der zuletzt gespielt wurde. Gibt es noch keine, fragt das Spiel danach
 function vonVorn(){let b=null;try{for(const k of[...Object.values(KEYS),'hof2-intro']){const s=JSON.parse(localStorage.getItem(k)||'null');if(s&&s.ich&&s.ich.c&&(!b||(s.savedAt||0)>b.t))b={t:s.savedAt||0,ich:s.ich}}localStorage.removeItem(KEY)}catch(e){}return b&&b.ich}
 // Einmaliger Neustart der Probe (Wunsch vom 24.12.2026): Bastian will die ganze Geschichte von vorn sehen. Der alte Stand liegt als „-alt“ daneben. Für den nächsten Neustart PSTART hochzählen
 const PSTART='2';try{const L=localStorage,k=KEYS.probe;if(L.getItem(k+'-start')!==PSTART){const a=L.getItem(k);if(a){L.setItem(k+'-alt',a);L.removeItem(k)}L.setItem(k+'-start',PSTART)}}catch(e){}
 function peek(m){try{const s=JSON.parse(localStorage.getItem(KEYS[m]));return s&&s.v===VER&&s.obj&&s.played?{lv:s.lv,coins:s.coins,placed:(s.placed||[]).length,at:s.savedAt}:null}catch(e){return null}}
 // „Wie am Anfang“ und „Alles aufgeräumt“ merken sich im Testhof getrennt, was gebaut wurde. So steht im verlassenen Hof nichts Gekauftes herum, und beim Zurückschalten ist alles wieder da
 let WILD=false,PB=false,zu=false;   // PB = Probe, zu = nichts mehr speichern (die Seite lädt gleich neu)
 function ansicht(s){const k=WILD?'w':'n',a=s.ansicht||(s.ansicht={k:'n',w:[],n:[]});if(a.k!==k){a[a.k]=s.placed||[];s.placed=a[k]||[];a[k]=[]}
  // Auch Kotten, Scheune, Brett … merken sich je Ansicht ihren Zustand: im verlassenen Hof Ruine und nach der Reparatur Stufe 1
  const R=LAYOUT.objects.filter(o=>o.ruin&&s.obj[o.id]),lies=()=>{const m={};for(const o of R)m[o.id]={st:s.obj[o.id].st,stars:s.obj[o.id].stars};return m},setz=(m,st)=>{for(const o of R){const q=s.obj[o.id];q.up=0;q.bs=q.be=0;q.st=m&&m[o.id]?m[o.id].st:st;if(q.st==='bau')q.st='ok';q.stars=m&&m[o.id]?m[o.id].stars:1}};
  if(!a.b){a.b={};const m=lies();for(const i in m)m[i].st='ok';a.b.n=m;if(k==='w')setz(null,'ruine')}else if(a.k!==k){a.b[a.k]=lies();setz(a.b[k],k==='w'?'ruine':'ok')}
  a.k=k;for(const p of k==='w'?s.placed:[])if(p.key==='feld'&&p.x===0&&p.z===2.5){p.x=6.4;p.z=-2.9}   // das erste Beet liegt jetzt neben der Tafel
  return s}
 function adminGame(t){const s=newGame(t);s.placed=[];s.obj={};s.ansicht={k:WILD?'w':'n',w:[],n:[],b:{}};fix(s);s.lv=DATA.maxLv;s.played=true;s.tipOff=true;s.gems=9999;s.inv={holz:200};for(const k in DATA.items)if(!(DATA.weg&&DATA.weg[k]))s.inv[k]=99;for(const o of LAYOUT.objects)if(o.ruin)s.obj[o.id].st=WILD||o.type==='ladestelle'?'ruine':'ok';for(const sc of scenesAll())s.story.seen[sc.id]=1;return s}
 function adminFill(){if(!ADMIN||!S)return;S.coins=999999;if(DATA.ausbauNeu)for(const k of['holz','stein'])if((S.inv[k]||0)<60)S.inv[k]=99;S.energy=eMax();S.gems=9999}
 function loadLocal(){try{return JSON.parse(localStorage.getItem(KEY))}catch(e){return null}}
 function save(){if(!S||!S.played||zu)return;S.off=CORE.offset;S.savedAt=now();dirty=false;lastSave=Date.now();
  try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}push()}
 function setSync(t){G.sync=t;emit('sync',{text:t})}
 function push(){if(!dbOk||!ref||!S||!S.played)return;clearTimeout(dbt);dbt=setTimeout(async()=>{if(writing){again=true;return}writing=true;
  try{await ref.set({json:JSON.stringify(S),savedAt:S.savedAt});setSync('online, auf all deinen Geräten')}catch(e){setSync('nur auf diesem Gerät')}
  writing=false;if(again){again=false;push()}},2500)}
 async function cloud(){if(ADMIN||KEY!==KEYS.normal)return;try{const c=typeof window!=='undefined'&&window.claude;if(!c||!c.use)return;
  const[u,d]=await Promise.all([c.use('user'),c.use('db')]);if(!u||!d)return;const id=await u.id();if(!id)return;
  ref=d.doc('data/users/'+id+'/'+DOC);
  const snap=await Promise.race([ref.get(),new Promise((_,j)=>setTimeout(()=>j(new Error('Zeit')),10000))]);
  if(snap.exists){const r=JSON.parse((snap.data()||{}).json||'null');
   if(r&&r.v===VER&&r.obj&&(!!r.wild||!WILD)&&(r.savedAt||0)>(S.savedAt||0)){adopt(r);if(typeof INTRO!=='undefined'&&INTRO.laeuft)INTRO.ab();if(zu)return;try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}toast('Dein Spielstand ist geladen')}dbOk=true}
  else if(!(snap.metadata&&snap.metadata.fromCache))dbOk=true;
  if(dbOk){setSync('online, auf all deinen Geräten');if(S.played&&(!snap.exists||(S.savedAt||0)>((snap.data()||{}).savedAt||0)))push()}
 }catch(e){setSync('nur auf diesem Gerät')}}
 // Ganzen Spielstand übernehmen (Cloud, Neues Spiel): Warteschlange leeren, Objekte neu aufbauen, alles neu melden
 function adopt(s){if(!ADMIN&&!!s.wild!==WILD&&typeof location!=='undefined'){try{localStorage.setItem(KEY,JSON.stringify({...s,savedAt:now()}))}catch(e){}zu=true;location.reload();return}   // anderer Hof: Die Landschaft entsteht beim Laden
  gen++;G.queue.length=0;restored=false;areaHold=false;tipUntil=0;tipPid=null;if(fishWait){const r=fishWait;fishWait=null;r(null)}
  const old=OBJS.filter(o=>o.movable).map(o=>o.id);
  if((s.off||0)>CORE.offset)CORE.offset=s.off;S=fix(s);CORE.setEpoch(S.epoch);for(const k in planC)delete planC[k];for(const k in npcC)delete npcC[k];sOpen=null;sQ.length=0;buildObjs();if(typeof WEGE!=='undefined'&&WEGE.an())WEGE.start(S,ADMIN,true);/* gelegte Wege gehören zum Spielstand */tick(true);
  emit('objs',{added:OBJS.filter(o=>o.movable).map(o=>o.id),removed:old,moved:[]});
  emit('state');emit('queue');for(const e of['inv','coins','energy','xp','orders','npcs','daily'])emit(e);for(const o of OBJS)emit('obj',{id:o.id})}
 function summary(){let sold=0,ripe=0;for(const x of S.stall)if(x&&x.sold)sold++;for(const o of OBJS)if(o.type==='feld'&&prog(o,now())>=1)ripe++;return{sold,ripe}}
 // Probe-Spielstand von vor dem 24.12.2026: Was die alten Szenen schon erzählt haben, erzählt die neue Geschichte nicht noch einmal
 function storyNeu(){const T=S.story;if(T.neu===4)return;T.neu=4;for(const sc of STORY.scenes)if(sc.statt&&T.seen[sc.statt]&&!T.seen[sc.id])T.seen[sc.id]=T.seen[sc.statt];if(T.task){const sc=STORY.scenes.find(s=>s.id===T.task.scene),ta=sc&&(S.wild&&sc.taskWild||sc.task);if(!ta)T.task=null;else if(ta.text!==T.task.text)T.task={scene:sc.id,text:ta.text,goal:ta.goal,done:false}}}
 let wegSeit=0;
 async function init(d,mode){
  shopInit();ADMIN=mode==='admin';G.admin=ADMIN;PB=G.probe=mode==='probe'||mode==='einfuehrung';G.nurTag=mode==='einfuehrung';ZAHLEN(DATA);if(PB){PROBE(DATA);PROBE_STORY(STORY)}else if(ADMIN){BACKSTUFEN(DATA);OBSTE.daten(DATA);PORREE.daten(DATA);WINTERW.daten(DATA)};/* Die sieben Bäume und Sträucher sind abgenommen (Bastian, 1.1.2027: „Gut so“) */if(!ADMIN)OBSTE.daten(DATA);MAIS(DATA);FUTTER.daten(DATA);AUSBAU(DATA);if(ADMIN||PB){DEKO.daten(DATA);SCHNEEMANN.daten(DATA);SAMMEL.daten(DATA);SCHILD.daten(DATA);FISCHEREI.daten(DATA);TEICH.daten(DATA);RAST.daten(DATA);REZEPT.daten(DATA);MUEHLE.daten(DATA);HOFK.daten(DATA)}if(!ADMIN&&mode!=='zahm')SANFT(DATA);SORTEN.daten(DATA,ADMIN||PB?SORTEN.NEU:['kuerbis']);if(ADMIN||PB)REIHE(DATA);ZEITEN.daten(DATA);shopInit();FISCHEREI.spiel({S:()=>S,locked,have,missing,list,toast,count,float,addXp,meiXp,meiNeu,dirty:markDirty,dialog:d=>emit('dialog',d),taler(n){S.coins+=n;emit('coins')},gems(n){gems();S.gems+=n;emit('gems')}});MUEHLE.spiel({S:()=>S,ovenState,ofenRest,mul:o=>TY(o).mul[S.obj[o.id].stars-1]*meiZ(o),have,missing,list,fmt,free,count,float,addXp,meiXp,meiNeu,give(x){give(x);emit('inv')},dirty:markDirty,neu(){refreshAll(false)},dialog:d=>emit('dialog',d)});if(ADMIN||PB)HOFK.spiel({S:()=>S,dorfRez,srcOk:k=>zutatOk(k),ovenState,ofenRest,mul:o=>TY(o).mul[S.obj[o.id].stars-1]*meiZ(o),have,missing,list,fmt,free,count,float,addXp,meiXp,meiNeu,give(x){give(x);emit('inv')}});HEINZ.spiel({S:()=>S,objs:()=>OBJS,prog,missing,free,welk:o=>!!(S.obj[o.id]&&S.obj[o.id].welk),hunger:o=>!!(FUTTER.SORTE[o.type]&&(G.view(o.id)||{}).hungrig),name:o=>typeof o==='string'?I(o).name:title(o),wer:id=>(NPC(id)||{name:'dem Dorf'}).name,
   kann:o=>{const R=REP(o);return!!R&&!locked(o)&&S.lv>=(R.lv||1)&&S.coins>=(R.taler||0)&&!missing(R.items||{})},ausbau:()=>OBJS.find(o=>{const u=upInfo(o);return u&&!u.busy&&u.can}),xp:()=>S.xp/xpNeed(S.lv),
   ruhig:()=>!sOpen&&!G.warten&&!G.queue.length&&WORLD.area==='hof'&&(typeof UI==='undefined'||!UI.filmFrei||UI.filmFrei()),frei:()=>!DG&&!(AB&&AB.id==='heinz'),tut_:()=>AB&&AB.id==='heinz'?'kiste':DG&&DG.komm?'kommt':'',raw:(x,z)=>typeof CHARS!=='undefined'&&CHARS._raw?CHARS._raw('hof',x,z)||0:0,
   hin(text,o,label){// vor das Gebäude oder daneben, wo wirklich Platz ist
     const t=now(),w=(o.w||2)/2,d=(o.d||2)/2,frei=(x,z)=>typeof CHARS==='undefined'||!CHARS._raw||!CHARS._raw('hof',x,z);let q=null;for(const[u,v]of[[-w*.6,d+.9],[w*.6,d+.9],[0,d+1.4],[w+.9,d*.4],[-w-.9,d*.4],[0,-d-1],[w+1.6,d+1.6],[-w-1.6,d+1.6]])if(!q&&frei(o.x+u,o.z+v))q=[r1(o.x+u),r1(o.z+v)];q=q||[r1(o.x),r1(o.z+d+1.5)];
     DG={id:'heinz',text,ort:o.id,da:0,bis:t+150000,plan:{area:'hof',x:q[0],z:q[1],face:Math.atan2(o.x-q[0],o.z-q[1]),act:'gucken',schau:[o.x,o.z],label,spot:null,from:0}}},komm,wo:()=>{const p=npcPlan('heinz',CORE.time())||{},q=typeof CHARS!=='undefined'&&CHARS.npcPos&&CHARS.npcPos('heinz');return q&&q.area||p.area||'hof'},nah:()=>{const a=apos(),q=npcXZ('heinz');return!!(a&&q&&WORLD.area==='hof'&&Math.hypot(a.x-q[0],a.z-q[1])<16)},
   lohn(n){S.coins+=n;emit('coins');emit('float',{x:(apos()||{x:0}).x,y:1.9,z:(apos()||{z:0}).z,text:'+'+n,icon:'taler'})},toast,dirty:markDirty,dialog:d=>emit('dialog',d)});WEGE.spiel({toast,dirty:markDirty,taler(){emit('coins')},sagt:nachbarSagt});REZEPT.spiel({S:()=>S,have,missing,list,toast,count,addXp,take,spend,gems(n){gems();S.gems+=n;emit('gems')},dirty:markDirty,dialog:d=>emit('dialog',d)});RAST.spiel({S:()=>S,have,missing,list,toast,count,float,addXp,meiXp,meiNeu,free,quelle:k=>srcOk(k),taler(n){S.coins+=n;emit('coins')},floatAn(p,text,icon){emit('float',{x:p.x,y:p.y,z:p.z,text,icon})},dirty:markDirty,dialog:d=>emit('dialog',d)});TEICH.spiel({S:()=>S,have,missing,list,toast,count,float,addXp,meiXp,meiNeu,free,give(x){give(x);emit('inv')},dirty:markDirty,dialog:d=>emit('dialog',d)});FUTTER.spiel({S:()=>S,TY,tierN,tierMax,locked,mul:o=>TY(o).mul[S.obj[o.id].stars-1]*meiZ(o),meiXp,meiNeu,isDay,dayMs,ovenState,ofenRest,have,missing,list,fmt,free,give(x){give(x);emit('inv')},addXp,float,count,muehle:()=>OBJS.some(o=>o.type==='futtermuehle'&&o.state==='ok')});KEY=KEYS[mode]||KEYS.normal;if(KEY!==KEYS.normal)d=null;if(ADMIN){try{const u=/[?&]wild=(\d)/.exec(location.search);WILD=u?u[1]==='1':JSON.parse(localStorage.getItem('hof2-testwild'))===true}catch(e){}}
  const t=now(),ichVor=mode==='einfuehrung'?vonVorn():null;
  const c=[d,loadLocal()].filter(x=>x&&x.v===VER&&x.obj).sort((a,b)=>(b.savedAt||0)-(a.savedAt||0));
  if(mode==='normal'&&c[0]&&!c[0].wild){neuAnfang(c[0]);c.length=0}
  if(c[0]&&(c[0].off||0)>CORE.offset)CORE.offset=c[0].off;          // übersprungene Nächte (Schlafen) bleiben übersprungen
  S=c[0]?fix(ADMIN?ansicht(c[0]):c[0]):ADMIN?adminGame(now()):newGame(now(),mode!=='zahm');if(!ADMIN)WILD=!!S.wild;G.wild=WILD;G.neu=ADMIN||WILD;if(PB&&WILD)storyNeu();if(!S.wild)ohneZeug();{const T=S.story&&S.story.task,sc=T&&sceneById(T.scene),ta=sc&&(S.wild&&sc.taskWild||sc.task);if(ta&&JSON.stringify(ta.goal)===JSON.stringify(T.goal))T.text=ta.text}/* gemerkte Aufgabe: alter Wortlaut (Namen vom 24.12.2026) wird erneuert *//* Probe von vor dem 23.12.2026, in der noch nicht einmal der Kotten steht: neue Einführung */if(!ADMIN&&WILD&&!S.tut&&S.lv<3&&(PB?['haus']:['haus','lager','brett']).some(k=>S.obj[k]&&S.obj[k].st==='ruine')){S.tut={i:0,v:2};S.story.seen={};S.story.task=null}/* im normalen Spiel auch mittendrin: Was schon steht, überspringt die Einführung */if(ADMIN){S.lv=DATA.maxLv;adminFill();/* Hund und Vertrauen lagen im Testhof bis 23.12.2026 außerhalb des Spielstands */try{const a=localStorage,d=JSON.parse(a.getItem('hof2-testhund')),v=+a.getItem('hof2-testvertrauen');if(d&&d.k&&!S.hund)S.hund={k:d.k,s:d.s,n:d.n,wo:d.wo!=null?d.wo:d.heim?'heim':''};if(v&&!S.waldV)S.waldV=v;for(const k of['hof2-testhund','hof2-testvertrauen','hof2-testhuette','hof2-testhuette-n','hof2-testhuette-w'])a.removeItem(k)}catch(e){}}
  if(mode==='einfuehrung'){S.played=true;S.film=9;if(ichVor){S.ich=ichVor;delete S.ichFrage;save()}try{localStorage.removeItem('hof2-intro')}catch(e){}}
  CORE.setEpoch(S.epoch);buildObjs();
  const away=S.played?now()-(S.last||S.savedAt||now()):0,b=summary();const e0=S.energy,jz0=CORE.time(now()-away).season;WELKWEG=[];const ruht_=zeitRuht(away);
  tick(true);                                                     // Offline-Fortschritt nachrechnen
  if(away>60000){const a=summary(),p=[];
   if(a.sold>b.sold)p.push(`am Hofstand wurde ${a.sold-b.sold===1?'einmal':(a.sold-b.sold)+'-mal'} verkauft`);
   if(a.ripe)p.push(a.ripe===1?'ein Feld ist reif':a.ripe+' Felder sind reif');
   // „Willkommen zurück“-Fenster: was inzwischen fertig ist (eigene Umsetzung)
   const rows=[];for(const o of OBJS){const m=marker(o.id);if(!m||!m.ready||m.bau||m.icon==='lock'||m.icon==='hammer')continue;const T=TY(o);if(!['grow','tier','angel','ofen','muehle'].includes(T.kind))continue;
    const c=o.type==='feld'&&o.crop&&DATA.crops[o.crop];rows.push({id:o.id,area:o.area,name:c?c.title:T.w?T.name:(o.name||T.name),icon:m.item||(c&&c.item)||T.w&&T.item||DATA.icons[o.type]||o.type,status:S.obj[o.id].welk?'Eingegangen, muss weg':S.obj[o.id].tot?'Muss weg':c?c.ripe:(T.ripe||'Bereit'),weg:S.obj[o.id].welk||S.obj[o.id].tot?1:0})}
   // der eigene Hof zuerst, Gleiches in einer Zeile
   const zus=[],jz1=CORE.time().season;for(const r of rows.filter(r=>r.area==='hof'&&!r.weg).concat(rows.filter(r=>r.area!=='hof'&&!r.weg),rows.filter(r=>r.weg))){const q=zus.find(z=>z.name===r.name&&z.status===r.status&&z.area===r.area);if(q)q.n++;else zus.push(Object.assign({n:1},r))}
   const jahr=[jz1!==jz0?`Es ist ${CORE.SEASON_NAME[jz1]} geworden.`:'',WELKWEG.length?`${liste(WELKWEG)} ${WELKWEG.length>1||/n$/.test(WELKWEG[0])?'sind':'ist'} eingegangen.`:''].filter(Boolean).join(' ');
   pend.push(['welcome',{away:away/1000,jahr:[ruht_&&ruht_.morgen?'Auf dem Hof ist nur eine Nacht vergangen.':'',jahr].filter(Boolean).join(' '),jz:jz1,rows:zus.slice(0,8),more:zus.slice(8).reduce((n,z)=>n+z.n,0),energy:Math.max(0,Math.round(S.energy-e0)),sold:a.sold-b.sold,text:'Willkommen zurück!'+(p.length?' Während du weg warst, '+p.join(' und ')+'.':'')}])}
  if(typeof addEventListener==='function'){addEventListener('pagehide',save);
   if(typeof document!=='undefined')document.addEventListener('visibilitychange',()=>{if(document.hidden){wegSeit=now();save()}else{const r=wegSeit?zeitRuht(now()-wegSeit):null;wegSeit=0;tick(false);if(r&&r.morgen){emit('energy');toast('Guten Morgen! Auf dem Hof ist eine Nacht vergangen.')}}})}
  await Promise.race([cloud(),sleep(1200)]);
  return S}
 /* ---------- NEUANFANG (25.12.2026, Wunsch von Bastian) ---------- Im normalen Spiel gibt es nur noch einen Hof, und der fängt verlassen an.
    Ein aufgeräumter Hof von früher wird einmal beiseitegelegt (KEY+'-alt', nur zur Sicherheit, im Spiel nicht sichtbar), dann geht es bei Level 1 los.
    Klappt das Beiseitelegen nicht, etwa weil der Speicher voll ist, geht es trotzdem los, der alte Stand wird dann beim ersten Speichern ersetzt. */
 function neuAnfang(s){try{const L=localStorage,k=KEY+'-alt';if(!L.getItem(k))L.setItem(k,JSON.stringify(s));L.removeItem(KEY)}catch(e){}}
 // Auf dem aufgeräumten Hof liegt nichts herum: kein Werkzeug im Shop
 function ohneZeug(){DATA.shop=DATA.shop.filter(c=>c.cat!=='zeug');delete DATA.levelExtra[2];DATA.plan=DATA.plan.map(([l,t])=>[l,t.replace(' und dein erstes Werkzeug','').replace('Hühnerhof, das','Hühnerhof und das').replace(', der Angelsteg und die Säge',' und der Angelsteg').replace(', Apfelbaum und die Spitzhacke',' und Apfelbaum').replace(' und die Schaufel','')]);shopInit()}
 function reset(){const s=ADMIN?adminGame(now()):newGame(now(),WILD);s.played=true;if(ADMIN&&S)s.hund=S.hund;if(ADMIN&&S&&S.ansicht){const L=S.ansicht[WILD?'n':'w']||[];s.ansicht[WILD?'n':'w']=L;s.pseq=S.pseq;for(const p of L)if(S.obj[p.id])s.obj[p.id]=S.obj[p.id]}adopt(s);if(ADMIN)adminFill();save();if(WILD&&!ADMIN){zu=true;location.href=location.pathname+'?start='+(KEY===KEYS.einfuehrung?'einfuehrung':PB?'probe':'normal');return}   // der Wildwuchs entsteht beim Laden
  toast(ADMIN?'Der Testhof ist wieder leer.':'Neues Spiel gestartet. Viel Freude auf dem Hof!')}
 // Gebiet der Spielfigur nach dem Laden wiederherstellen (erst im ersten update(), dann sind CHARS und WORLD bereit)
 function restoreArea(){restored=true;const a=S.area||'hof';if(!LAYOUT.areas[a])return;const p=apos();if(p&&p.area===a)return;
  const tr=LAYOUT.travel.find(x=>x.to===a),pt=tr?tr.arrive:(LAYOUT.areas[a].spawn||LAYOUT.areas[a].cam);
  if(typeof CHARS!=='undefined'&&typeof CHARS.place==='function'){try{CHARS.place(a,pt[0],pt[1]);if(WORLD.showArea)WORLD.showArea(a,pt[0],pt[1])}catch(e){console.error('Gebiet',e)}}
  else{areaHold=true;emit('area',{area:a,x:pt[0],z:pt[1],restore:true})}}   // gespeichertes Gebiet halten, bis jemand die Figur dorthin setzt

 /* ---------- TAKT & ZEIT ---------- */
 // Spielminuten, in denen Tiere wach sind (6–22 Uhr), als Stammfunktion über die absolute Spielzeit
 const DAYF=a=>Math.floor(a/1440)*960+CORE.clamp(a%1440-360,0,960);
 function dayMs(t0,t1){if(t1<=t0)return 0;return(DAYF(CORE.time(t1).abs)-DAYF(CORE.time(t0).abs))/CORE.SPEED*1000}
 function isDay(t){const h=CORE.time(t).h;return h>=6&&h<22}
 // Höchste Energie: steigt mit jeder Stufe vom Kotten
 function eMax(){const a=S&&S.obj&&S.obj.haus,E=DATA.types.haus.energie;return a&&a.st==='ok'?E[CORE.clamp((a.stars||1),1,E.length)-1]:DATA.energy.max}
 // Von selbst lädt nichts nach (Wunsch vom 23.12.2026). Nur wer weg war und dabei eine Nacht verpasst hat (6 Uhr früh), ist ausgeschlafen
 function ausgeschlafen(t){const M=eMax(),tag=q=>Math.floor((CORE.time(q).abs-DATA.village.sleep.to*60)/1440);
  if(S.tut||!S.last||t-S.last<6e4||S.energy>=M||tag(t)<=tag(S.last))return false;S.energy=M;return true}
 function spend(e){if(!e)return;S.energy-=e;emit('energy')}
 /* DIE ZEIT STEHT STILL, WENN DU NICHT DA BIST (Konzept B, von Bastian abgenommen am 1.1.2027, erst Testhof und Probe)
    Tag, Jahreszeit und Wetter bleiben stehen. Wer länger als eine halbe Stunde weg war, kommt am nächsten Morgen zurück, mehr als eine Nacht vergeht nie.
    Felder, Küche und Baustellen laufen nach echter Zeit weiter und warten dann. Eier und Milch liegen morgens bereit, Unkraut wächst nur so viel wie in einer Nacht.
    Gerechnet wird, indem der Anfang des Kalenders nachrückt: Alle Uhren für Feld und Ofen bleiben, wie sie sind. */
 const RUHE={an:()=>ADMIN||PB,ab:6e4,nacht:18e5};
 function zeitRuht(weg){if(!S||!S.played||!RUHE.an()||!(weg>=RUHE.ab)||S.tut||S.bus===0||S.film!=null&&S.film<3)return null;const t=now(),alt=CORE.time(t-weg),morgen=weg>=RUHE.nacht;
  let vor=0;if(morgen){vor=((DATA.village.sleep.to*60+20-alt.abs%1440)%1440+1440)%1440;if(vor<1)vor=1440;vor=Math.min(weg,vor/CORE.SPEED*1000)}
  const ruck=weg-vor;S.epoch=CORE.epoch+ruck;CORE.setEpoch(S.epoch);for(const k in planC)delete planC[k];for(const k in npcC)delete npcC[k];
  for(const o of OBJS){const q=S.obj[o.id];if(!q)continue;if(q.we>0&&q.we<1e15)q.we+=ruck;if(TY(o).kind==='tier'){FUTTER.satt(o,q);if(morgen&&okState(o)&&!q.up&&tierN(o)&&q.satt>0){q.ready=Math.min(tierMax(o),Math.max(1,(q.ready|0)+Math.round(q.satt)));q.satt=0;q.acc=0}q.last=t}}
  if(S.nach&&S.nach.t)S.nach.t+=ruck;if(S.nach)for(const q of S.nach.L)if(q.t)q.t+=ruck;for(const k in S.story.seen)if(S.story.seen[k]>1e12)S.story.seen[k]+=ruck;
  S.last=t-vor;if(morgen&&S.energy<eMax()){S.energy=eMax()}markDirty();return{morgen,h:CORE.time(t).h}}
 function tick(quiet){if(!S)return;const t=now();adminFill();huetteMit();
  if(CORE.time(t).season==='winter')for(const o of OBJS)if(RUHT[o.type]&&o.state==='ok'&&S.obj[o.id])S.obj[o.id].t0=t;
  // Wunsch von Bastian: Während das Spiel zu ist (Lücke > 15 min), vergehen Wahlkampf und Amtszeit nur mit Viertel-Tempo.
  if(!RUHE.an()&&S.last&&t-S.last>9e5&&S.elect){const e=S.elect,sh=(t-S.last)/1000*CORE.SPEED/1440*.75;
   if(e.phase==='amt')e.term+=sh;else if(e.phase==='wahlkampf')e.camp+=sh;else if(e.phase==='fremd'&&e.fremd)e.fremd.until+=sh}
  if(ausgeschlafen(t)&&!quiet)emit('energy');
  if(!quiet){hundTick();futterInfo();bennoAllein()}wetterTick(t,quiet);if(!quiet)grossTick();
  for(const o of OBJS)if(TY(o).kind==='tier')tierTick(o,t);
  if(!quiet){repairTick(t);villageTick(t);visitTick(t);abholTick(t);dekoGast(t);HEINZ.takt(t);nachTick(t);busPuenktlich()}welkTick(t,quiet);
  stallTick(t,quiet);ordersTick(t,quiet);if(!quiet)REZEPT.takt();
  if(dailyEnsure()&&!quiet)emit('daily');
  refreshAll(quiet);if(!quiet)storyTick();tipRefresh();S.last=t}
 function update(dt){if(!S)return;if(G.halt){const n=Date.now();CORE.offset-=n-G.halt;G.halt=n}
  tutUhr(dt||0);if(tutAb>0&&(tutAb-=dt||0)<=0){tutAb=0;try{storyTick()}catch(e){}}if(pend.length){const a=pend.splice(0);for(const p of a)emit(p[0],p[1])}
  if(!restored){restoreArea();try{rueck()}catch(e){console.error(e)}}
  acc+=dt||0;if(acc<TICK)return;acc=0;tick(false);
  const p=apos();if(p&&p.area&&LAYOUT.areas[p.area]){if(areaHold&&p.area===S.area)areaHold=false;if(!areaHold&&p.area!==S.area){S.area=p.area;dirty=true}}
  if(dirty&&Date.now()-lastSave>4000)save()}

 /* ---------- OBJEKTE (Zustand) ---------- */
 function growMs(o){const T=TY(o),s=S.obj[o.id],base=o.type==='feld'?(o.crop?S.tut&&!ADMIN&&o.crop==='weizen'?60:DATA.crops[o.crop].grow:60):T.grow;return base*1000*T.mul[s.stars-1]*meiZ(o)}
 // Selbst gekaufte Obstbäume und Sträucher werden alt (nur mit DATA.alt): ab `grau` Ernten sieht man es, nach `ernten` ist Schluss
 const altBaum=o=>!!(DATA.alt&&o.movable&&(/^(apfel|kirsche|hasel)$/.test(o.type)||neuObst(o.type)));
 const strauch_=o=>/^(hasel|holunder|johannis|stachel|hagebutte)$/.test(o.type);
 const altZeug=o=>strauch_(o)?'axt':'saege';   // Bäume immer mit der Säge, Sträucher mit der Axt
 const baumHolz=(o,s)=>s.alter?(strauch_(o)?2:5):(strauch_(o)?1:2);   // vom Blitz verkohlt: das meiste Holz ist verbrannt
 function yieldOf(o){const T=TY(o),s=S.obj[o.id];if(o.type==='feld'&&!o.crop)return 0;return(o.type==='pilze'&&wetterJetzt()==='nebel'?1:0)+(o.type==='feld'?DATA.crops[o.crop].yield+(DATA.crops[o.crop].frost&&CORE.time().season==='winter'?1:0):T.yield)+T.add[s.stars-1]+(T.mehr?T.mehr.filter(l=>S.lv>=l).length:0)}
 function itemOf(o){return o.type==='feld'?(o.crop?DATA.crops[o.crop].item:null):TY(o).item}
 // WINTERRUHE: Obstbäume und Haselstrauch tragen von Frühling bis Herbst. Im Winter ruhen sie, im Frühling wächst das Obst neu heran
 const neuObst=t=>typeof OBSTE!=='undefined'&&OBSTE.IST(t);
 const RUHT={apfel:1,kirsche:1,hasel:1,weinstock:1},ruht=(o,t)=>(!!RUHT[o.type]||typeof OBSTE!=='undefined'&&OBSTE.ruht(o.type))&&CORE.time(t).season==='winter';
 function bisFruehling(t){const c=CORE.time(t),d=((c.dayIndex%120)+120)%120;const w=d>=110?140-d:20-d;return Math.max(0,(w*1440-c.h*60)/CORE.SPEED)}   // Frühling beginnt am 1. März = Tag 20
/* JAHRESZEITEN (crop.wann): s.we = wann die Frucht eingeht, s.welk = so weit war sie da. Ausgerechnet beim Säen, darum stimmt es auch nach einer Pause */
 const wannOk=(k,t)=>{const w=DATA.crops[k].wann;return!w||w.includes(CORE.time(t).season)};
 const tagMs=(t,d)=>{const c=CORE.time(t);return t+((d-c.dayIndex)*1440-c.h*60)*1000/CORE.SPEED};
 function wannEnde(k,t){const w=DATA.crops[k].wann;if(!w)return 1e16;let d=CORE.time(t).dayIndex;while(w.includes(CORE.seasonOf(d)))d++;return tagMs(t,d)}
 const wannStart=k=>{const w=DATA.crops[k].wann,J=['fruehling','sommer','herbst','winter'];return CORE.SEASON_NAME[J.find((j,i)=>w.includes(j)&&!w.includes(J[(i+3)%4]))||w[0]]};
 const liste=L=>L.length<2?L.join(''):L.slice(0,-1).join(', ')+' und '+L[L.length-1];
 let WELKWEG=[];   // was eingegangen ist, während niemand da war: steht im Fenster „Willkommen zurück!“
 function welkTick(t,quiet){let neu=[];for(const o of OBJS){if(o.type!=='feld'||!o.crop||!DATA.crops[o.crop].wann)continue;const s=S.obj[o.id];if(s.welk)continue;if(s.we==null)s.we=wannOk(o.crop,t)?wannEnde(o.crop,t):1e16;   // gesät, bevor es Jahreszeiten gab: darf noch reif werden
   if(t>=s.we&&!G.queue.some(j=>j.id===o.id&&j.state==='work')){s.welk=CORE.clamp((s.we-s.t0)/growMs(o),.02,1);neu.push(I(o.crop).name);refresh(o.id,quiet)}}
  if(neu.length){markDirty();const L=[...new Set(neu)];if(quiet)WELKWEG=L;else toast(`${CORE.SEASON_NAME[CORE.time(t).season]}: ${liste(L)} ${L.length>1||/n$/.test(L[0])?'sind':'ist'} eingegangen. Räum das Beet ab, dann kannst du neu säen.`)}
  // Vorher Bescheid sagen, eine Viertelstunde und noch einmal drei Minuten
  if(!quiet){let n=1e16;const L=new Set();for(const o of OBJS){const s=S.obj[o.id];if(o.type==='feld'&&o.crop&&!s.welk&&s.we&&s.we-t<9e5){n=Math.min(n,s.we);L.add(I(o.crop).name)}}
   if(L.size){const st=n-t<18e4?2:1,key=Math.round(n/6e5)*10+st;if(S.saisonW!==key){S.saisonW=key;markDirty();toast(`In ${fmt((n-t)/1000)} ist ${CORE.SEASON_NAME[CORE.seasonOf(CORE.time(n+6e4).dayIndex)]}. ${liste([...L])} vorher ernten, sonst geht alles ein.`)}}}}
 function prog(o,t){const s=S.obj[o.id];if(s.welk)return 0;if(s.tot||o.type==='feld'&&!o.crop)return 0;if(ruht(o,t))return 0;return Math.min(o.type==='feld'&&nochGruen()?.7:1,Math.max(0,(t-s.t0)/growMs(o)))}
 // Der Weizen vom ersten Abend wird erst über Nacht reif, so sagt es deine Figur am Morgen
 const nochGruen=()=>!!S.tut&&!ADMIN&&/^(abend|schlafen)$/.test((tutS()||{}).id);
 function leftS(o,t){const s=S.obj[o.id];if(ruht(o,t))return bisFruehling(t)+growMs(o)/1000;return Math.max(0,(s.t0+growMs(o)-t)/1000)}
 const maxSt=o=>{const u=TY(o).up;return u?u.length+1:0};
 const tierN=o=>(S.obj[o.id]&&S.obj[o.id].tiere)||0,tierPl=o=>Math.max(TY(o).cap[Math.min(S.obj[o.id].stars,TY(o).cap.length)-1],tierN(o));   // Tiere im Stall, Plätze im Stall
 function tierMax(o){return tierN(o)*TY(o).perAnimal}
 // AUSBAU: So lange gebaut wird, steht die Produktion still (Ställe, Backhaus, Angelstelle). Was schon fertig ist, kann man abholen
 const baut=o=>{const s=S.obj[o.id];return!!(s&&s.up)},STEHT={tier:1,ofen:1,angel:1,muehle:1,koeder:1,teich:1},steht=o=>baut(o)&&!!STEHT[TY(o).kind];
 const ofenRest=(o,t)=>{const s=S.obj[o.id];return s.up&&s.rest>0?s.rest:s.end-t};   // ms, die im Ofen noch fehlen; der Teig wartet, bis der Ausbau fertig ist
 function weiter(o,s,t){const e=s.ue?Math.min(t,s.ue):t;if(TY(o).kind==='tier')s.last=Math.max(s.last||0,e);if(s.rest>0)s.end=e+s.rest;delete s.rest}
 function tierTick(o,t){const s=S.obj[o.id],T=TY(o);
  if(s.up){s.last=Math.max(s.last,Math.min(t,s.ue));return}
  if(locked(o)||o.state!=='ok'){s.last=t;return}
  const c=tierN(o);if(!c){s.ready=0;s.acc=0;s.last=t;return}const mx=c*T.perAnimal,ev=T.every*1000*meiZ(o),ch=T.chanceUp?T.chanceUp[s.stars-1]:T.chance;return FUTTER.tick(o,s,t,c,mx,ev,ch);}
 function tierLeft(o){const s=S.obj[o.id];return Math.max(0,(TY(o).every*1000*meiZ(o)-s.acc)/1000)}
 function ovenState(o,t){const s=S.obj[o.id];if(!s.rec)return'frei';return ofenRest(o,t)<=0?'fertig':'backt'}
 function buildProg(o,t){const s=S.obj[o.id];return s.be>s.bs?CORE.clamp((t-s.bs)/(s.be-s.bs),0,1):0}
 function mkView0(o,t){const s=S.obj[o.id],T=TY(o),L=locked(o);
  switch(T.kind){
   case'grow':{const p=prog(o,t);
    if(s.welk)return{type:'feld',crop:o.crop,welk:true,field:'welk',stage:1,ripe:false,locked:L,lv:o.lv||1,stars:s.stars};
    if(o.type==='feld')return{type:'feld',crop:o.crop||null,field:!o.crop?'leer':p>=1?'reif':'waechst',stage:!o.crop?0:p>=1?3:p<.12?0:p<.55?1:2,ripe:!!o.crop&&p>=1,locked:L,lv:o.lv||1,stars:s.stars};
    if(o.type==='apfel'||o.type==='hasel'||o.type==='kirsche'||o.type==='weinstock'||neuObst(o.type)){if(s.tot)return{type:o.type,tot:true,alt:s.alter?2:0,ripe:false,fruit:0,ruht:false,locked:false,lv:o.lv||1,stars:1};return{type:o.type,alt:altBaum(o)&&s.n>=DATA.alt.grau?1:0,ripe:p>=1,fruit:Math.floor(p*20)/20,ruht:ruht(o,t),locked:L,lv:o.lv||1,stars:s.stars}}
    return{type:o.type,ready:p>=1,amount:Math.floor(p*20)/20,locked:L,lv:o.lv||1,stars:s.stars}}
   case'tier':return{type:o.type,count:tierN(o),plaetze:tierPl(o),asleep:!isDay(t),ready:L?0:s.ready,full:s.ready>=tierMax(o),locked:L,lv:o.lv||1,stars:s.stars};
   case'ofen':{const st=ovenState(o,t);return{type:'ofen',busy:st==='backt',ready:st==='fertig',recipe:s.rec,
    progress:s.rec?Math.floor(CORE.clamp(1-ofenRest(o,t)/(DATA.recipes[s.rec].time*1000*T.mul[s.stars-1]*meiZ(o)),0,1)*20)/20:0,locked:L,lv:o.lv||1,stars:s.stars}}
   case'lager':{const c=cap();return{type:'lager',used:c.used,max:c.max,fill:Math.floor(c.used/c.max*20)/20,stars:s.stars}}
   case'angel':return{type:'angel',locked:L,lv:o.lv||1,stars:s.stars,cooldown:Math.ceil(Math.max(0,((s.cd||0)-t)/1000)/10)*10};
   case'weg':return{type:'weg',to:o.to,locked:false};
   case'deko':return{type:o.type,locked:false};
   default:
    if(o.type==='stand')return{type:'stand',stars:s.stars,slots:S.stall.map(x=>x?{item:x.item,qty:x.qty,sold:!!x.sold}:{item:null,qty:0,sold:false})};
    if(o.type==='brett'){let n=0,m=0;for(const r of S.orders)if(r&&r.from){n++;if(!missing(r.items))m++}return{type:'brett',orders:n,can:m,stars:s.stars,zettel:S.orders.map(r=>r&&r.from?r.gold?'g':'1':'0').join('')}}
    return T.up&&s?{type:o.type,locked:false,stars:s.stars}:{type:o.type,locked:false}}}
 function mkView(o,t){const v=mkView0(o,t),s=S.obj[o.id];
  if(o.type==='feld'&&o.state==='ok')v.state=v.field;else v.state=o.state;delete v.field;      // Feld: 'leer'|'waechst'|'reif'
  if(o.state==='bau'){v.progress=Math.floor(buildProg(o,t)*20)/20;v.left=Math.ceil(Math.max(0,(s.be-t)/1000)/5)*5}
  if(s&&s.up){v.upgrading=true;v.upProgress=Math.floor(CORE.clamp((t-s.ub)/(s.ue-s.ub),0,1)*20)/20}
  if(s)FUTTER.view(o,v,s,t);if(s&&o.type==='ententeich')TEICH.ansicht(o,v,s);if(s&&MUEHLE.an())MUEHLE.ansicht(o,v,s,t);if(s&&HOFK.an())HOFK.ansicht(o,v,s,t);const ex=extView(o,t);if(ex)Object.assign(v,ex);return v}
 function same(a,b){if(!a||!b)return a===b;for(const k in a){const x=a[k],y=b[k];
   if(Array.isArray(x)){if(!Array.isArray(y)||x.length!==y.length)return false;for(let i=0;i<x.length;i++)if(!same(x[i],y[i]))return false}
   else if(x&&typeof x==='object'){if(!same(x,y))return false}else if(x!==y)return false}
  for(const k in b)if(!(k in a))return false;return true}
 function mkMarker(id,t){
  const qi=G.queue.findIndex(j=>j.id===id);
  if(isNpc(id)){const nid=id.slice(4),n=S.npc[nid];if(!n)return null;const p=npcPlan(nid);if(p.act==='weg')return null;
   if(qi>=0)return{icon:'warte',text:String(qi+1),ready:false};
   if(redenZu())return null;return n.talk!==CORE.time(t).dayIndex?{icon:'reden',text:null,ready:true}:null}
  const o=O(id);if(!o)return null;const T=TY(o),s=S.obj[id];
  if(T.kind==='weg'||T.kind==='deko'||id===HUETTE_&&o.state!=='ok')return null;
  if(o.state==='ruine'){const R=REP(o);if(S.lv<R.lv)return{icon:'lock',text:'Lv '+R.lv,ready:false};
   if(qi>=0)return{icon:'warte',text:String(qi+1),ready:false};return{icon:'hammer',text:null,ready:repairCheck(o,false).ok}}
  if(o.state==='bau')return{icon:'uhr',text:WARTE[id]?'':fmt((s.be-t)/1000),ready:false,bau:true};
  const xm=extMarker(o,t);if(xm!==undefined)return xm;
  if(locked(o))return{icon:'lock',text:'Lv '+o.lv,ready:false};
  if(qi>=0)return{icon:'warte',text:String(qi+1),ready:false,item:itemOf(o)||null};
  if(s){let fm=FUTTER.marker(o,s,t);if(fm===undefined&&MUEHLE.an())fm=MUEHLE.marker(o,s,t);if(fm===undefined&&HOFK.an())fm=HOFK.marker(o,s,t);if(fm===undefined&&o.type==='fischerhuette'&&o.state==='ok')fm=FISCHEREI.marker(o,s,t);if(fm!==undefined)return fm}
  if(steht(o)&&!(T.kind==='tier'&&s.ready>0&&(isDay(t)||T.night))&&!(T.kind==='ofen'&&ovenState(o,t)==='fertig'))return ADMIN?{icon:'hammer',text:null,ready:false}:{icon:'uhr',text:fmt((s.ue-t)/1000),ready:false,bau:true};
  switch(T.kind){
   case'grow':{const it=itemOf(o);if(o.type==='feld'&&!o.crop)return{icon:'saat',text:null,ready:true};if(s.welk)return{icon:'harke',text:null,ready:true};if(s.tot)return{icon:altZeug(o),text:null,ready:true};if(ruht(o,t))return{icon:'zzz',text:null,ready:false,item:it};return prog(o,t)>=1?{icon:'hand',text:null,ready:true,item:it}:{icon:'uhr',text:fmt(leftS(o,t)),ready:false,item:it}}
   case'tier':if(!tierN(o))return{icon:'shop',text:null,ready:true};if(!isDay(t))return{icon:'zzz',text:null,ready:s.ready>0&&!!T.night,item:T.item};   // nachts: schlafen (Eier dürfen trotzdem eingesammelt werden)
    if(s.ready>0)return{icon:'hand',text:null,ready:true,item:T.item};
    return{icon:'uhr',text:fmt(tierLeft(o)),ready:false,item:T.item};
   case'angel':return(s.cd||0)>t?{icon:'uhr',text:rest_((s.cd-t)/1000),ready:false,item:'fisch',pause:true}:{icon:'fisch',text:null,ready:true,item:'fisch'};
   case'ofen':{const st=ovenState(o,t);if(st==='fertig')return{icon:'hand',text:null,ready:true,item:s.rec};
    if(st==='backt')return{icon:'ofen',text:rest_(ofenRest(o,t)/1000),ready:false,item:s.rec};return null}
   case'lager':{const c=cap();return c.used>=c.max?{icon:'lager',text:'voll',ready:false}:null}
   default:
    if(o.type==='brett')return S.orders.some(r=>r&&r.from&&!missing(r.items))?{icon:'auftrag',text:null,ready:true}:null;
    if(o.type==='hundehuette')return S.hund?null:{icon:'pfote',text:null,ready:true};
    if(o.type==='stand')return S.stall.some(x=>x&&x.sold)?{icon:'taler',text:null,ready:true}:null;
    return null}}
 function refresh(id,quiet){if(!S)return;const t=now();
  if(!isNpc(id)){const o=O(id);if(!o){delete views[id];delete marks[id];return}
   const v=mkView(o,t);if(!views[id]||!same(v,views[id])){const had=!!views[id];views[id]=v;if(had&&!quiet)emit('obj',{id})}}
  const m=mkMarker(id,t);if(!same(m,marks[id]))marks[id]=m}
 function refreshAll(quiet){for(const o of OBJS)refresh(o.id,quiet);for(const id of NPCIDS())refresh('npc:'+id,quiet)}
 function view(id){if(!S)return null;if(!views[id]&&O(id))refresh(id,true);return views[id]||null}

 /* ---------- DAS WETTER HILFT MIT (24.12.2026) ----------
    Es hilft nur, es nimmt nie etwas weg. Regen: Felder wachsen ein Zehntel schneller, den ganzen Tag. Gewitter ist auch Regen und wirkt genauso. Sonne scheint oft, darum hilft sie nur mittags
    von 11 bis 17 Uhr und nur dem Obst. So bringt beides übers Jahr etwa gleich viel. Läuft das Spiel nicht, wirkt nichts. */
 const WETTER=[
  {k:'regen',icon:'w-regen',titel:'Regen und Gewitter',kurz:'Felder wachsen schneller',text:'Alle Felder wachsen ein Zehntel schneller, solange es regnet. Bei Gewitter regnet es auch, da gilt dasselbe.',heinz:'Regen! Da freut sich der Acker. Solange es regnet, wächst auf deinen Feldern alles ein bisschen schneller.'},
  {k:'sonne',icon:'w-sonne',titel:'Mittagssonne',kurz:'Obst reift schneller',text:'Obst und Beeren reifen ein Zehntel schneller, aber nur von 11 bis 17 Uhr.',heinz:'Merkst du die Mittagssonne? Zwischen elf und fünf reifen Obst und Beeren damit etwas schneller.'},
  {k:'nebel',icon:'w-nebel',titel:'Nebel',kurz:'Ein Pilz mehr',text:'An jeder Pilzstelle im Geisterholz findest du einen Pilz mehr.',heinz:'Nebel hält sich nur ein paar Stunden. Lauf schnell ins Geisterholz, bei dem Wetter steht an jeder Stelle ein Pilz mehr.'},
  {k:'wind',icon:'w-wind',titel:'Wind',kurz:'Die Mühle mahlt schneller',text:'Die Futtermühle mahlt ein Viertel schneller.',heinz:'Ordentlich Wind heute! Gut für die Futtermühle, die mahlt jetzt ein Viertel schneller.'},
  {k:'schnee',icon:'w-schnee',titel:'Schnee',kurz:'Warmes Essen bringt mehr',text:'Für Aufträge mit Essen aus dem Ofen gibt es ein Fünftel mehr Taler.',heinz:'Bei Schnee wollen alle was Warmes. Lieferst du jetzt Sachen aus dem Backhaus, zahlen die Nachbarn mehr.'}];
 const wetterJetzt=()=>{const t=CORE.time(),w=CORE.weather(t.dayIndex,t.h);return w==='gewitter'?'regen':w!=='sonne'||t.h>=11&&t.h<17?w:''};
 const OBSTIG={apfel:1,kirsche:1,hasel:1,weinstock:1,beeren:1},warm=k=>!!DATA.recipes[k]||Object.keys(DATA.recipes).some(r=>DATA.recipes[r].item===k);
 function wetterFuer(o){const w=wetterJetzt();return w==='regen'&&o.type==='feld'&&o.crop||w==='sonne'&&!(o.type==='beeren'&&CORE.time().season==='winter')&&(OBSTIG[o.type]||neuObst(o.type))&&!ruht(o,now())||w==='nebel'&&o.type==='pilze'||w==='wind'&&o.type==='futtermuehle'?WETTER.find(x=>x.k===w):null}
 function wetterTick(t,quiet){const d=Math.min(2000,Math.max(0,t-(S.wt||t)));S.wt=t;if(quiet||!d)return;const w=wetterJetzt();if(!w)return;
  if(w==='regen'||w==='sonne')for(const o of OBJS){const s=S.obj[o.id];if(s&&o.state==='ok'&&!s.tot&&(w==='regen'?o.type==='feld'&&o.crop:OBSTIG[o.type])&&prog(o,t)<1)s.t0-=d*.1}
  if(w==='wind')for(const o of OBJS){const s=S.obj[o.id];if(o.type==='futtermuehle'&&s&&s.rec&&s.end>t&&!s.up)s.end-=d*.25}
  const G0=S.wetterGes||(S.wetterGes={}),W=WETTER.find(x=>x.k===w);if(W&&!G0[w]&&!sOpen&&!(S.tut&&!ADMIN)&&!freierTag()&&!(S.wetterZuletzt>Date.now()-9e4)&&(w!=='wind'||OBJS.some(o=>o.type==='futtermuehle'))){G0[w]=1;S.wetterZuletzt=Date.now();markDirty();if(ADMIN||PB)toast(W.titel+': '+W.kurz+'.',W.icon);else emit('dialog',{who:'heinz',name:'Heinz',lines:[W.heinz]})}}   // Bastian, 27.12.2026: eine kleine Meldung reicht
 const schneeTaler=r=>wetterJetzt()==='schnee'&&Object.keys(r.items).some(warm)?Math.max(1,Math.round(r.coins*.2)):0;

 /* ---------- DER HUND FINDET ETWAS (24.12.2026) ----------
    Tagsüber buddelt er ab und zu etwas aus und wartet mit einer Sprechblase, bis man ihn antippt. Nicht, wenn er zu Hause bleiben soll.
    FUNDE: [was, Menge von, bis, Gewicht, ab Level, XP]. Alles mit Gewicht teilt sich, was nach SELTEN übrig bleibt.
    SELTEN: [was, Menge von, bis, Chance, ab Level, XP]. Wird vorher gezogen, die Chance gilt also genau (.01 = 1 von 100).
    Beide Listen sind offen für spätere Gegenstände: Was in DATA.items steht, wandert in die Scheune, Taler und Diamanten auf ihr Konto. */
 /* Nur eine kleine Nebensache: Bastian, 31.12.2026 („Die Items vom Hund müssen schlechter gemacht werden“). Vorher bis zu 20 Taler, je zwei bis drei Stück und alle halbe Stunde */
 const FUNDE=[['holz',1,1,34,1,1],['taler',2,5,30,1,1],['stein',1,1,20,1,1],['pilze',1,1,8,4,1],['haselnuss',1,1,8,4,1]],SELTEN=[['diamant',1,1,.01,1,5]];
 // Der erste Fund kommt nach einer Minute, danach etwa alle 30 echten Minuten (Wunsch vom 24.12.2026), auch im Testhof. Dort gibt es einen Knopf zum Ausprobieren
 const fundPause=erst=>erst?6e4:(40+20*Math.random())*6e4;
 function hundTick(){const h=S.hund;if(!h||typeof CHARS==='undefined'||!CHARS.hundSucht||(OBJ.hundehuette||{}).state!=='ok')return;const n=Date.now();if(!h.fz){h.fz=n+fundPause(!h.funde);return}
  if(h.fund||n<h.fz||h.wo==='heim'||CORE.time().isNight||S.tut&&!ADMIN)return;if(!CHARS.hundSucht(hundFand)){h.fz=n+3000;return}h.fz=n+4e4}
 /* Sind die Tiere zum ersten Mal hungrig, erklärt Heinz das Füttern und bringt ein paar Säcke mit. So steht auch auf älteren Höfen nichts still */
 function futterInfo(){if(ADMIN||S.tut||DATA.koerner&&!OBJS.some(o=>o.type==='futtermuehle')||S.futterInfo||sOpen||G.warten||G.queue.some(j=>j.state==='work'))return;const L=OBJS.filter(o=>FUTTER.SORTE[o.type]&&o.state==='ok'&&tierN(o)>0);if(!L.some(o=>S.obj[o.id].satt<=0&&S.obj[o.id].ready<1))return;S.futterInfo=1;
  for(const o of L)give({[FUTTER.SORTE[o.type]]:tierN(o)*2});emit('inv');markDirty();save();emit('dialog',{who:'heinz',name:'Heinz',ruhe:1,lines:['Hömma, deine Tiere haben Hunger. Ohne Futter geben die nix.','Ich hab dir ’n paar Säcke mitgebracht. Tipp den Stall an, dann kannste füttern. Dat reicht für zwei Runden.',OBJS.some(o=>o.type==='futtermuehle')?'Neues Futter machste in deiner Futtermühle.':'Danach machste dat Futter selber. Im Shop bei den Gebäuden gibt et ’ne Futtermühle, die macht aus deiner Ernte Futter.']})}
 function hundFand(){const h=S&&S.hund;if(!h||h.fund)return;const da=L=>L.filter(f=>S.lv>=f[4]);let f=null,r=Math.random();for(const q of da(SELTEN))if((r-=q[3])<0){f=q;break}if(!f){const L=da(FUNDE);let w=Math.random()*L.reduce((a,q)=>a+q[3],0);for(const q of L){f=q;if((w-=q[3])<0)break}}
  h.fund={k:f[0],n:f[1]+Math.floor(Math.random()*(f[2]-f[1]+1))};emit('fund',h.fund);markDirty();if(!h.erkl){h.erkl=1;emit('dialog',{who:'heinz',name:'Heinz',ruhe:1,lines:[`Guck mal, ${h.n} hat wat ausgebuddelt! Tipp auf die Sprechblase, dann gehört et dir.`,'Dat kommt immer mal wieder vor. Meistens Holz, Steine oder ’n paar Taler.']})}}
 // Antippen: Der Fund wandert in die Scheune. Gibt null zurück, wenn gerade nichts da ist
 function hundFund(){const h=S&&S.hund;if(h&&h.fund&&(h.fund.k==='stiefel'||h.fund.k==='trueffel'))h.fund={k:'holz',n:1};const f=h&&h.fund;if(!f)return null;const p=(CHARS.hundOrt&&CHARS.hundOrt())||{x:0,y:1,z:0},P=[p.x,p.y+.4,p.z],zeig=(text,icon)=>emit('float',{x:P[0],y:P[1],z:P[2],text,icon});
  if(DATA.items[f.k]&&free()<f.n)return{ok:false,msg:'Deine Scheune ist voll. Mach erst Platz für den Fund.'};
  if(f.k==='taler'){S.coins+=f.n;zeig('+'+f.n,'taler');emit('coins')}else if(f.k==='diamant'){S.gems=(S.gems||0)+f.n;zeig('+'+f.n,'diamant');emit('gems')}else{give({[f.k]:f.n});zeig('+'+f.n,f.k);emit('inv')}
  addXp(([...FUNDE,...SELTEN].find(q=>q[0]===f.k)||[0,0,0,0,0,2])[5],P);
  h.funde=(h.funde||0)+1;h.fund=null;h.fz=Date.now()+fundPause();count('hundfund',1);markDirty();save();return{ok:true,k:f.k,n:f.n}}

 function marker(id){if(!S)return null;if(id.startsWith('rast:'))return RAST.marker(id);if(id==='gross')return grossGeht()?{icon:'kiste',text:null,ready:true}:null;if(id==='hund'){const f=S.hund&&S.hund.fund;return f?{icon:'hand',item:f.k,text:null,ready:true}:null}if(marks[id]===undefined)refresh(id,true);return marks[id]||null}

 /* ---------- RUINEN ---------- */
 /* WIE VIEL GLEICHZEITIG (Bastian, 27.12.2026): bis Level 9 eine Baustelle, ab Level 10 zwei („Benno ist dann quasi ausgelernt“). Kein Vormerken: Auch was schon als Aufgabe
    in der Warteschlange steht, zählt mit. Felder, Bäume und Deko machst du selbst, die zählen nicht. */
 const SELBST={feld:1,beet:1,apfel:1,hasel:1,kirsche:1,weinstock:1,birne:1,zwetschge:1,walnuss:1,holunder:1,johannis:1,stachel:1,hagebutte:1},bauMax=()=>S.lv>=10?2:1,amBau=o=>!SELBST[o.type]&&o.type.slice(0,2)!=='d_'&&(o.state==='bau'&&(S.obj[o.id]||{}).be>now()||!!(S.obj[o.id]||{}).up);
 const bauVoll=id=>{if(!S||S.tut&&!ADMIN)return null;const L=OBJS.filter(o=>o.id!==id&&(amBau(o)||G.queue.some(j=>j.id===o.id&&(j.kind==='reparieren'||j.kind==='ausbau'))));if(L.length<bauMax())return null;
  return{why:L.length>1?'Kalle und Benno haben beide zu tun':'Kalle und Benno bauen gerade',msg:L.length>1?`Kalle und Benno haben beide schon zu tun: ${title(L[0])} und ${title(L[1])}.`:`Kalle und Benno bauen gerade noch: ${title(L[0])}. Danach kannst du hier anfangen.`}};
 // Einmal erzählen, dass ab jetzt zwei Baustellen gehen. Erst wenn gerade nichts gebaut wird, dann haben die beiden Zeit
 function bennoAllein(){if(ADMIN||S.tut||S.lv<10||S.bau2||sOpen||G.warten||G.queue.length||OBJS.some(amBau)||typeof WORLD!=='undefined'&&WORLD.area!=='hof')return;S.bau2=1;markDirty();emit('dialog',BENNO10)}
 const BENNO10={scene:true,lines:[{who:'zimmerer',text:'Da bisse ja! Hömma, wir haben Neuigkeiten. Sach du et, Benno!',mood:'froh'},{who:'geselle',text:'Ich kann’t getz alleine.',mood:'froh'},{who:'zimmerer',text:'Der is quasi ausgelernt! Ab heute kriegt der Benno seine eigene Baustelle, und ich hab meine.',mood:'lacht'},{who:'du',text:'Dann könnt ihr ja an zwei Gebäuden gleichzeitig bauen!',mood:'froh'},{who:'zimmerer',text:'So is et. Zwei auf einmal, mehr geht nich. Wir sind ja nur zu zweit.'},{who:'geselle',text:'Un Mittach machen wir trotzdem zusammen.',mood:'lacht'}]};
 function repairCheck(o,pending){const R=REP(o);if(!R)return{ok:false,msg:'Hier gibt es nichts zu reparieren.'};
  if(o.state!=='ruine')return{ok:false,msg:o.state==='bau'?'Wird schon repariert.':'Ist schon repariert.',why:'Schon in Arbeit'};
  if(S.lv<R.lv)return{ok:false,msg:`${title(o)} kannst du ab Level ${R.lv} reparieren.`,why:'Ab Level '+R.lv};
  if(teichZu(o))return{ok:false,msg:'Der Teich liegt drüben hinter dem Bach. Erst muss die Brücke wieder halten.',why:'Erst die Brücke reparieren'};
  const bv=!SELBST[o.type]&&bauVoll(o.id);if(bv)return{ok:false,msg:bv.msg,why:bv.why};
  if(S.coins<R.taler)return{ok:false,msg:`Dafür fehlen dir ${R.taler-S.coins} Taler.`,why:'Zu wenig Taler'};
  const m=missing(R.items);if(m)return{ok:false,msg:'Dir fehlen noch '+list(m)+'.',why:'Material fehlt'};
  const pe=pending?pendE():0;if(R.energy&&S.energy-pe<R.energy)return{ok:false,msg:'Dafür fehlt dir gerade Energie. Wenn du schläfst, ist sie morgens wieder voll.',why:'Zu wenig Energie'};
  return{ok:true}}
 function repairInfo(o){const R=REP(o);if(!R)return null;const reqs=[{label:'Level '+R.lv,done:S.lv>=R.lv}];
  for(const k in R.items)reqs.push({label:`${qty(k,R.items[k])} (${Math.min(have(k),R.items[k])}/${R.items[k]})`,done:have(k)>=R.items[k]});
  reqs.push({label:R.taler+' Taler',done:S.coins>=R.taler});reqs.push({label:'Energie '+R.energy,done:S.energy>=R.energy});
  const c=repairCheck(o,true);return{lv:R.lv,cost:R.taler,items:Object.assign({},R.items),energy:R.energy,time:R.time,xp:R.xp,reqs,can:c.ok&&o.state==='ruine',why:c.ok?null:(c.why||c.msg)}}
 /* DER BAU WARTET AUF KALLE UND BENNO (Bastian, 28.12.2026: „Der Bau soll erst starten, wenn Benno und Kalle auch da sind“): Solange sie unterwegs sind, steht noch kein Gerüst und die Bauzeit läuft nicht.
    CHARS sagt mit bautGleich(), ob überhaupt jemand kommt, und ruft bauLos(), sobald beide an ihrem Platz stehen. Nach 20 Sekunden geht es auf jeden Fall los */
 const WARTE={},wartetBau=id=>!!WARTE[id],bauWarte=o=>{try{if(typeof CHARS!=='undefined'&&CHARS.bautGleich&&CHARS.bautGleich(o))WARTE[o.id]=Date.now()}catch(e){}return!!WARTE[o.id]};
 function bauLos(id){if(!WARTE[id])return;const ms=WARTE[id];delete WARTE[id];const s=S&&S.obj[id],o=OBJ[id];if(!s||!o)return;if(s.up&&ADMIN)ADM_UP[id]+=Date.now()-ms;refresh(id,false);if(typeof WORLD!=='undefined'&&WORLD.bauLos)WORLD.bauLos(id);emit('baulos',{id});markDirty()}
 function warteTakt(t){for(const id in WARTE){const s=S.obj[id];if(!s||!s.up&&s.st!=='bau'){delete WARTE[id];continue}const a=s.up?'ub':'bs',b=s.up?'ue':'be',d=t-s[a];if(d>0){s[a]+=d;s[b]+=d}if(d>2e4||Date.now()-WARTE[id]>45e3)bauLos(id)}}
 const kommenBau=(o,z)=>`${title(o)}: Kalle und Benno übernehmen den Bau. Er dauert ${fmt(z)}.`;
 function repairStart(o){const R=REP(o),s=S.obj[o.id],t=now();s.st='bau';s.bs=t;s.be=t+R.time*1000;const wa=bauWarte(o);syncState(o);count('reparatur',1);
  if(!(S.tut&&!ADMIN&&o.id==='haus'))toast(wa?kommenBau(o,R.time):`${title(o)}: Die Reparatur läuft – fertig in ${fmt(R.time)}.`);refresh(o.id,false);markDirty();save()}
 let sofort=null;const bauFertig=id=>{const s=S&&S.obj[id];if(!s||s.st!=='bau')return;sofort=id;s.be=now()-1;try{repairTick(now())}finally{sofort=null}};   // der Film „Zusammen bauen“ macht den Kotten fertig
 // Kurz bevor etwas fertig wird, steigt schon der Staub auf; erst darin verschwindet das Gerüst
 const staubt=o=>(o.w||0)>=2&&typeof LIFE!=='undefined'&&LIFE.staubVor?LIFE.staubVor(o,()=>repairTick(now())):false;
 // Die Fischerhütte gehört zum Angelsteg: gleicher Zustand, gleiche Stufen. Reparieren und Ausbauen laufen immer über den Steg
 const HUETTE_='fischerhuette',huetteMit=()=>{const o=OBJ[HUETTE_];if(!o||!FISCHEREI.gleich(S))return;syncState(o);refresh(HUETTE_,true);emit('ausbau',{id:HUETTE_})};
 function repairTick(t){warteTakt(t);for(const o of OBJS.slice()){const s=S.obj[o.id];if(!s||o.id===HUETTE_||WARTE[o.id])continue;
  if(s.up&&(ADMIN?!(ADM_UP[o.id]>Date.now()):t>=s.ue)&&!staubt(o))upDone(o,s,t);
  if(S.tut&&!ADMIN&&o.id==='haus'&&o.id!==sofort&&o.state==='bau'&&s.be<t+4000&&(/^dach$/.test((tutS()||{}).id)||(tutS()||{}).id==='fertig'&&S.tut.p!=='tun'))s.be=t+4000;   // Einführung: Das Dach wird erst fertig, wenn das Gespräch vorbei ist und du hinschaust
  if(o.state!=='bau'||t<s.be||o.id!==sofort&&staubt(o))continue;
  s.st='ok';const um=o.type===SCHILD.ID&&SCHILD.fertig(s);syncState(o);float(o.id,'Fertig!','hammer');if(TY(o).kind!=='grow'&&o.type!=='beet')emit('ausbau',{id:o.id,fertig:true});
  if(um){toast('Dein neues Hofschild steht!');refresh(o.id,false);markDirty();save();continue}
  if(o.type==='beet'){const R=REP(o);emit('ausbau',{id:o.id,fertig:true,ort:{x:o.x,z:o.z,w:o.w,d:o.d,h:o.h}});toast(R.done);count('repariert',1);addXp(R.xp,o.id);OBJS.splice(OBJS.indexOf(o),1);delete OBJ[o.id];delete views[o.id];delete marks[o.id];emit('objs',{added:[],removed:[o.id],moved:[]});feldHer(o.x,o.z);continue}
  if(o.ruin){const R=REP(o);toast(R.done);count('repariert',1);if(o.type==='lager')emit('inv');if(o.type==='brett')ordersTick(t,false);
   if(o.type==='bruecke')for(const id of NPCIDS())addPts(id,1);addXp(R.xp,o.id)}
  else{const T=TY(o);toast(`${title(o)} ist fertig!`+(T.kind==='tier'?` Jetzt fehlen noch ${T.animal} – die gibt es im Shop.`:''));count('gebaut',1);
   if(T.kind==='tier'){s.ready=0;s.acc=0;s.last=t}if(T.kind==='grow'&&o.type!=='feld')s.t0=ruht(o,t)?t:Math.min(t,s.be)}
  refresh(o.id,false);markDirty();save()}}
 function upDone(o,s,t){const T=TY(o);weiter(o,s,t);s.stars=s.up;s.up=0;s.ub=s.ue=0;
  if(o.type==='stand')slotSync();if(o.type==='brett')ordersTick(t,false);
  toast(`${title(o)}: jetzt Stufe ${s.stars}!`);float(o.id,'★'+s.stars,'stern');emit('ausbau',{id:o.id,fertig:true});addXp(DATA.upXp?DATA.upXp(T.up[s.stars-2].taler):5*s.stars,o.id);if(o.id==='lager')emit('inv');if(o.id==='haus')emit('energy');refresh(o.id,false);markDirty();save()}

 /* ---------- ÜBERRASCHUNGEN IM GEISTERHOLZ (Ablauf und Bilder: wunder.js) ----------
   S.wunder={art, nr, zeit, herz, n, ges}. ges = was Heinz schon erklärt hat. */
const WUSAGT={wald:['Dat Geisterholz hat seine Launen. Wenn et irgendwo glitzert, geh ruhig hin und tipp drauf.','Mal liegt da was, mal guckt dich einer an. Is die Überraschung vorbei, dauert et was, dann glitzert et woanders.'],
 ring:['Ah, du warst am Pilzkreis! Meine Oma hat gesacht, da tanzen nachts die Glühwürmchen, bis et hell wird.','Die Pilze, die sie dir dalassen, kannste ruhig mitnehmen.'],
 kitz:['So nah lässt dat Kitz sonst keinen ran. Dat haste gut gemacht, einfach stehen bleiben.','Dat spricht sich rum im Wald. Ab jetz laufen die Tiere nich mehr so schnell vor dir weg.'],
 kiste:['Alte Kisten im Wald? Die stehen da schon ewig. Früher ham die Leute im Holz allerhand versteckt.','Wat drin is, darfste behalten. Ab und zu taucht noch eine auf.'],
 herz:['H und Ä? Tja … wer dat wohl gewesen is. Keine Ahnung.','Un jetz guck nich so. Ich muss auch los, ich hol noch Brötchen.']};
/* Was in der vergessenen Kiste liegt: Werkzeug und Steine, keine Taler, Diamanten oder Trüffel (Wünsche vom 24.12.2026). [w = wie oft, n = von bis]. Geschenke kommen auch bei voller Scheune an */
const KISTE=[{ware:'stein',n:[4,7],w:3},{zeug:'axt',n:[2,2],w:2},{zeug:'saege',n:[1,2],w:3},{zeug:'spitzhacke',n:[1,2],w:3},{zeug:'schaufel',n:[1,1],w:2}];
// Erst ab Level 3, damit sie nicht in die Einführung platzen
const wunder=()=>{if(!S||!ADMIN&&(S.tut||S.lv<3))return null;const w=S.wunder||(S.wunder={art:null,nr:0,zeit:0,herz:0,n:0,ges:{}});if(w.kitz==null)w.kitz=w.ges.kitz?1:0;return w},kitzDa=()=>!!(S&&S.wunder&&S.wunder.kitz);
// Hofbuch (Seiten, Gewichte, Fenster: hofbuch.js; erst im Testhof)
const buch=()=>S&&(ADMIN||PB&&!S.tut)?S.buch||(S.buch={auf:0,pech:{},e:{}}):null;
function wunderSagt(k){const w=wunder();if(!w||w.ges[k])return;w.ges[k]=1;markDirty();emit('dialog',{who:'heinz',name:'Heinz',ruhe:1,lines:WUSAGT[k]})}
function wunderFund(a,P){const w=wunder();if(!w)return;const zeig=(text,icon,h=0)=>emit('float',{x:P[0],y:P[1]+h,z:P[2],text,icon}),gib=(k,n)=>{const m=Math.min(n,Math.max(0,free()));if(m>0){give({[k]:m});zeig('+'+m,k);emit('inv')}};
 if(a==='ring'){gib('pilze',3);addXp(5,P)}
 else if(a==='kiste'){const L=KISTE.filter(q=>S.lv>=(q.lv||DATA.zeug[q.zeug]&&zeugLv(q.zeug)||1)&&(!q.zeug||ADMIN||S.wild&&zeugKennt(q.zeug)));let r=Math.random()*L.reduce((a,q)=>a+q.w,0);const q=L.find(q=>(r-=q.w)<0)||L[0],n=q.n[0]+Math.floor(Math.random()*(q.n[1]-q.n[0]+1));
  if(q.zeug){zeugDazu(q.zeug,n);zeig('+'+n,q.zeug)}else{give({[q.ware]:n});zeig('+'+n,q.ware);emit('inv')}addXp(5,P)}
 else if(a==='kitz'){addXp(8,P);w.kitz=1;const v=Math.min(1,Math.max(.75,(S.waldV||0)+.25));if(typeof FORST!=='undefined')FORST.vertrauen(v)}
 else if(a==='herz'){w.herz=1;addXp(15,P)}
 if(a!=='herz'){w.art=null;w.zeit=Date.now()+12e5+6e5*Math.random()}
 if(typeof HOFBUCH!=='undefined')HOFBUCH.fund(a);
 w.n++;count('wunder',1);markDirty();save();setTimeout(()=>wunderSagt(a),1900)}

/* ---------- GROSSLIEFERUNG (Fahrzeug: gross.js). Hubert kommt, sobald die Ladestelle repariert ist ----------
   S.gross={st:'da'|'weg', an, bis, ab, nr, kisten:[{k,n,t,x,ok}], voll}. Drei Waren zu je drei Kisten. Jede Kiste zahlt etwas besser als das Brett, alle neun bringen eine Zugabe.
   Zeiten: GRZ. */
const GRZ=()=>({bleibt:12*36e5,pause:4*36e5,schnell:36e5,fest:1e4,erst:2e4});   // Hubert wartet zwölf echte Stunden. Waren alle neun Kisten voll, ist er nach einer Stunde wieder da, sonst nach vier. fest = so lange lädt und feiert er noch
const ladeSt=()=>(OBJ.ladestelle||{}).state||null,ladeOk=()=>ladeSt()==='ok';
function grossNeu(g){const L=new Set();for(const f in DATA.orderWants)for(const k in DATA.orderWants[f])if(!['holz','stein','trueffel'].includes(k)&&avail(k))L.add(k);const W=[...L].sort(()=>Math.random()-.5).slice(0,3);if(!W.length)return false;while(W.length<3)W.push(W[W.length-1]);
 const wert=14+2.2*S.lv,K=[];for(let i=0;i<9;i++){const k=W[Math.floor(i/3)],p=(I(k).price[0]+I(k).price[1])/2,n=CORE.clamp(Math.round(wert/p*(.8+.2*(i%3))),2,24),r=reward({[k]:n});K.push({k,n,t:Math.round(r.coins*1.15),x:Math.round(r.xp*1.1),ok:0})}
 const n=Date.now();Object.assign(g,{st:'da',an:n,bis:n+GRZ().bleibt,kisten:K,nr:(g.nr||0)+1,voll:0});return true}
const grossZug=g=>({t:Math.round(g.kisten.reduce((a,c)=>a+c.t,0)*.25),holz:3,stein:3,gems:1});
function grossWeg(g){g.st='weg';g.ab=Date.now();g.zeit=g.ab+(g.voll?GRZ().schnell:GRZ().pause);markDirty()}
function grossTick(){if(!S||!ladeOk())return;const n=Date.now(),g=S.gross||(S.gross={st:'',zeit:n+GRZ().erst,kisten:[]});if(g.st==='weg'&&g.voll&&g.zeit>g.ab+GRZ().schnell)g.zeit=g.ab+GRZ().schnell;
 if(g.st==='da'&&(n>g.bis||g.voll&&n>g.voll))grossWeg(g);else if(g.st!=='da'&&n>g.zeit){if(grossNeu(g)){markDirty();if(!g.ges){g.ges=1;emit('dialog',{who:'heinz',name:'Heinz',ruhe:1,lines:['Hömma, dat Tuckern unten anne Straße! Dat is der Hubert vom Landhandel mit sein Trecker.','Der hat neun leere Kisten auf’m Anhänger. Für jede volle zahlt er sofort, und besser als die Leute am Brett.','Kriegste alle neun voll, legt er noch wat drauf. Tipp den Anhänger einfach an. Er wartet, aber nich ewig.']})}}else g.zeit=n+3e4}}
const gross=()=>{if(!S||!S.gross||!ladeOk())return null;const g=S.gross;return{...g,zug:g.kisten.length?grossZug(g):null}};
const grossGeht=()=>{const g=S&&S.gross;return!!(ladeOk()&&g&&g.st==='da'&&g.kisten.some(c=>!c.ok&&(S.inv[c.k]||0)>=c.n))};
function grossFuell(i){const g=S&&S.gross,c=g&&g.kisten[i];if(!c||c.ok||g.st!=='da')return{ok:false};if((S.inv[c.k]||0)<c.n)return{ok:false,msg:'Davon hast du noch nicht genug.'};
 S.inv[c.k]-=c.n;c.ok=1;S.coins+=c.t;const P=typeof GROSS!=='undefined'&&GROSS.ort()||null;addXp(c.x,P);count('kiste',1);let voll=false;if(g.kisten.every(q=>q.ok)){voll=true;const z=grossZug(g);S.coins+=z.t;S.gems=(S.gems||0)+z.gems;give({holz:z.holz,stein:z.stein});g.voll=Date.now()+GRZ().fest;count('gross',1);emit('gems')}
 emit('coins');emit('inv');markDirty();save();return{ok:true,voll}}
function grossLos(){const g=S&&S.gross;if(!g||g.st!=='da')return{ok:false};grossWeg(g);save();return{ok:true}}
function grossDa(){const g=S&&S.gross;if(ADMIN&&g&&g.st!=='da')g.zeit=0}

/* ---------- VERLASSENER HOF: AUFRÄUMEN, WERKZEUG, FUNDE, NACHWACHSEN ---------- */
 // Aus dem reparierten Beet wird ein ganz normales Feld
 function feldHer(x,z){const id='p'+(S.pseq++),p={id,key:'feld',x,z,rot:0};S.placed.push(p);const o=mkPlaced(p);OBJS.push(o);OBJ[id]=o;const so=S.obj[id]=objInit(o,now(),true);so.st='ok';so.stars=2;/* Opas altes Beet hat schon einen Rahmen */so.bs=so.be=0;syncState(o);refresh(id,true);emit('objs',{added:[id],removed:[],moved:[]});markDirty();save()}
 const testweg=id=>{try{const k='hof2-testweg',L=JSON.parse(localStorage.getItem(k))||[];L.push(id);localStorage.setItem(k,JSON.stringify(L))}catch(e){}};
 const zeugN=z=>S&&S.wild&&S.wild.zeug[z]||0,zeugLv=z=>DATA.zeug[z].lv;
 // Bastian am 27.12.2026: „man hat schon Werkzeuge ohne dass diese überhaupt erklärt wurden, die axt, regel das“. Funde, Geschenke und Levelbelohnungen bringen ein Werkzeug erst, wenn jemand es gezeigt hat (Szene). Zwei Level später gilt es auf jeden Fall als bekannt
 const ZEUGSZENE={axt:'n2_stumpf',saege:'n3_saege',spitzhacke:'n4_hacke'},zeugKennt=z=>S.lv>=zeugLv(z)&&(!PB||!S.wild||!ZEUGSZENE[z]||!!S.story.seen[ZEUGSZENE[z]]||S.lv>zeugLv(z)+1);
 function wegMerken(id){const i=S.nach.L.findIndex(q=>q.id===id);if(i>=0)S.nach.L.splice(i,1);else if(ADMIN)testweg(id);else if(S.wild&&!S.wild.weg.includes(id))S.wild.weg.push(id);markDirty()}
 // Ein Hindernis ist weg: Werkzeug verbraucht, Erfahrung, Holz oder Steine, beim Jäten selten ein Fund
 function geraeumt(h){if(!S)return;wegMerken(h.id);const ort=[h.x,.6,h.z],W=DATA.wild;if(!S.tut||tutKraut()<3)addXp(DATA.raeumXp[h.art]||1,ort);count('geraeumt',1);if(/unkraut|distel|busch1/.test(h.art))count('unkraut',1);
  if(S.wild){if(h.zeug)S.wild.zeug[h.zeug]=Math.max(0,zeugN(h.zeug)-1);const F=DATA.raeumFund[h.art];if(F)bekommt(F,ort)}
  if(/unkraut|distel|busch1/.test(h.art)&&!S.tut&&Math.random()<W.krautFund){if(S.wild&&Math.random()<.4)bekommt({stein:1},ort);else{const n=rnd(1,3);S.coins+=n;emit('coins');emit('float',{x:h.x,y:1.2,z:h.z,text:'+'+n,icon:'taler'})}toast('Im Unkraut lag noch etwas!')}
  save()}
 function bekommt(F,ort){let y=1.2;for(const k in F){const n=Math.min(F[k],free());if(n>0){give({[k]:n});emit('float',{x:ort[0],y,z:ort[2],text:'+'+n,icon:k});y+=.5}else toast('In der Scheune ist kein Platz mehr.')}emit('inv')}
 function zeugDazu(z,n){if(S.wild){S.wild.zeug[z]=zeugN(z)+n;return}if(ADMIN)try{const k='hof2-testzeugs',a=localStorage,G0=JSON.parse(a.getItem(k)||'null')||{},v=G0[z]!=null?G0[z]:JSON.parse(a.getItem('hof2-testzeug')||'20');G0[z]=v+n;a.setItem(k,JSON.stringify(G0))}catch(e){}}
 // Jeder Levelaufstieg bringt Werkzeug: neu freigeschaltetes zuerst, sonst das, wovon man am wenigsten hat
 function zeugLevel(lv){if(!S.wild)return{};const L=Object.keys(DATA.zeug).filter(z=>zeugLv(z)<=lv&&zeugKennt(z)),out={};if(!L.length)return out;const neu=L.find(z=>zeugLv(z)===lv);
  const nL=DATA.wild.zeugLevel,anz=typeof nL==='function'?nL(lv,!!neu):nL;for(let i=0;i<anz;i++){const z=neu||L.slice().sort((a,b)=>zeugN(a)-zeugN(b)||Math.random()-.5)[0];zeugDazu(z,1);out[z]=(out[z]||0)+1}return out}
 // Beim Ernten tauchen Feldsteine auf (Quelle für den Brunnen), recht selten auch ein Werkzeug
 function fund(o){if(free()<1||S.tut)return;/* in der Einführung kommt beim Ernten nur Ernte (Bastian: „Wieso habe ich gerade beim ernten einen Stein bekommen?“) */const W=DATA.wild,w=S.wild||(S.acker=S.acker||{pech:0}),p=[o.x,1,o.z];if(o.type==='feld'){if(Math.random()<W.steinFund||(w.pech||0)>=2){w.pech=0;bekommt({stein:1},[o.x+.8,1,o.z]);if(!w.st){w.st=1;toast('Beim Ernten kam ein Stein aus dem Acker zum Vorschein. Den kannst du zum Bauen brauchen.','stein')}}else w.pech=(w.pech||0)+1}if(!S.wild)return;
  const L=free()<1?[]:Object.keys(DATA.zeug).filter(z=>zeugKennt(z)&&(!W.zeugVoll||zeugN(z)<W.zeugVoll));if(L.length&&W.zeugPech)w.zp=(w.zp||0)+1;if(L.length&&(Math.random()<W.zeugFund||W.zeugPech&&w.zp>=W.zeugPech)){w.zp=0;const z=W.zeugPech&&Math.random()<.6?L.slice().sort((a,b)=>zeugN(a)-zeugN(b))[0]:pick(L);zeugDazu(z,1);emit('float',{x:p[0]-.8,y:1.6,z:p[2],text:'+1',icon:z});toast('Gefunden: '+DATA.zeug[z].name+'!',z)}}
 // Unkraut wächst nach wie die Hindernisse in Clash of Clans: alle nachStunden echte Stunden eins, auch wenn das Spiel zu ist, höchstens nachMax auf dem ganzen Hof (altes Unkraut zählt mit).
 // Im Winter wächst nichts, das nächste kommt dann am ersten Frühlingstag.
 const KRAUT=/^(unkraut|distel|busch1)$/,TAG=1440e3;
 function krautN(){let n=S.nach.L.length;if(WORLD.hindernisse)for(const id of WORLD.hindernisse()){const h=WORLD.hindernis(id);if(h&&!h.nach&&KRAUT.test(h.art))n++}return n}   // kleine Steine kommen mit der Zeit auch wieder zum Vorschein (nachHer)
 function nachTick(t){const N=S.nach,P=DATA.wild.nachStunden*36e5;if(!N||typeof WORLD==='undefined'||!WORLD.nachPlatz||WORLD.nachBereit&&!WORLD.nachBereit())return;if(!N.t||N.t>t+P*20){N.t=t+P;return}if(t>=N.t)nachWachsen(t)}
 // holt alles nach, was seit N.t gewachsen wäre. Was in den Winter fällt, wartet auf den ersten Frühlingstag
 function nachWachsen(t){const N=S.nach,W=DATA.wild,P=W.nachStunden*36e5,heute=CORE.time(t).dayIndex;let z=N.t,voll=-1,neu=0;
  while(z<=t){let ab=z;while(ab<=t&&CORE.seasonOf(heute-Math.round((t-ab)/TAG))==='winter')ab+=TAG;if(ab>t)break;if(voll<0)voll=krautN();if(voll>=W.nachMax){z=t+P;break}if(nachHer(ab)){voll++;neu++}z+=P}
  if(z!==N.t){N.t=z;markDirty()}if(neu)emit('nach',{id:N.L[N.L.length-1].id,n:neu});return neu}
 // Fast die Hälfte wächst neben vorhandenem Unkraut, so entstehen mit der Zeit zugewucherte Ecken
 function nachHer(t){const N=S.nach,p=WORLD.nachPlatz(N.L.length&&Math.random()<.45?pick(N.L):null);if(!p)return false;const w=Math.random(),art=PB||ADMIN?w<.6?'unkraut':w<.74?'distel':w<.87?'busch1':'kiesel':w<.66?'unkraut':w<.8?'distel':'busch1';N.L.push({id:'hi:'+art+':n'+(++N.n),art,x:p.x,z:p.z,t});return true}

 /* ---------- ERFAHRUNG & LEVEL ---------- */
 const xpNeed=lv=>ADMIN&&lv>=DATA.maxLv?120:   // Testhof: kleine Leiste, damit man sie wachsen sieht
  DATA.next[lv]||DATA.next[DATA.next.length-1];
 // ort = Objekt-Id oder [x,y,z]: Die Erfahrung fliegt von dort als Sterne in die Leiste
 function addXp(n,ort){if(!n||!S)return;const p=typeof ort==='string'?fpos(ort):ort?{x:ort[0],y:ort[1],z:ort[2]}:{};emit('xpflug',{n,x:p.x,y:p.y,z:p.z});S.xp+=n;emit('xp');
  while(S.lv<DATA.maxLv&&S.xp>=xpNeed(S.lv)){S.xp-=xpNeed(S.lv);S.lv++;levelUp(S.lv)}
  if(S.lv>=DATA.maxLv)S.xp=ADMIN?S.xp%xpNeed(S.lv):Math.min(S.xp,xpNeed(S.lv))}
 const maxRoh=(it,lv)=>{let m=0;for(const[l,n]of it.max)if(lv>=l)m=n;return m},maxOf=(it,lv)=>ADMIN?99:maxRoh(it,lv);
 // Was ein Level bringt, ohne etwas zu verändern: art = neu (Beet, Baum, Wald), rep (Ruine), laden, mehr, rezept, stufe, extra
 function levelNeu(lv){const L=[],add=(art,name,m)=>{if(!L.some(x=>x.art===art&&x.name===name))L.push({art,name,...m})};
  for(const o of OBJS)if(!o.movable&&!o.ruin&&(o.lv||1)===lv)add('neu',o.area==='wald'?'Im Geisterholz: '+TY(o).name:title(o),{typ:o.type,crop:o.crop});
  for(const o of OBJS){const R=REP(o);if(R&&R.lv===lv)add('rep',title(o),{typ:o.type,ruine:o.state==='ruine'})}
  for(const k in SHOP){const it=SHOP[k];if(it.lv===lv)add('laden',it.name,{key:k,typ:it.type});else if(lv>it.lv&&maxRoh(it,lv)>maxRoh(it,lv-1))add('mehr',it.name,{key:k,typ:it.type,n:maxRoh(it,lv)})}
  if(lv>1)for(const k in DATA.crops)if(DATA.crops[k].lv===lv)add('saat',I(k).name,{typ:'feld',crop:k,item:k});
  for(const k in DATA.recipes)if(DATA.recipes[k].lv===lv&&!DATA.recipes[k].hk&&!dorfRez(DATA.recipes[k].project))add('rezept',DATA.recipes[k].name+(DATA.recipes[k].st>1?` (${DATA.types.ofen.name} Stufe ${DATA.recipes[k].st})`:''),{item:DATA.recipes[k].item});if(DATA.types.hofkueche)for(const k in HOFK.REZ){const r=HOFK.REZ[k];if(r.lv===lv&&!r.weg&&!dorfRez(r.project))add('rezept',r.name+(r.st>1?` (${(DATA.types[r.haus]||{name:'Ausbau'}).name} Stufe ${r.st})`:''),{item:r.item})}
  for(const k in DATA.types){const T=DATA.types[k];if(T.up)T.up.forEach((u,i)=>{if(u.lv===lv&&!kottenFuer({type:k},i+2))add('stufe',T.name+' ★'+(i+2),{typ:k,titel:T.name,n:i+2,eff:u.eff})})}
  for(const x of(DATA.levelExtra[lv]||[]))add('extra',x);
  return L}
 const NEUTXT={neu:x=>x.name,rep:x=>'Reparieren: '+x.name,laden:x=>'Im Laden: '+x.name,mehr:x=>`Im Laden: ${x.name} (jetzt bis zu ${x.n})`,saat:x=>'Neue Saat: '+x.name,rezept:x=>'Rezept: '+x.name,stufe:x=>'Ausbau: '+x.name.replace(/\s*★\s*(\d)/,', Stufe $1'),extra:x=>x.name};
 function unlock(lv){for(const o of OBJS){if(!o.movable&&!o.ruin&&(o.lv||1)===lv){if(TY(o).kind==='grow')S.obj[o.id].t0=0;refresh(o.id,false)}else if(REP(o)&&REP(o).lv===lv&&o.state==='ruine')refresh(o.id,false)}
  return levelNeu(lv).filter(x=>x.art!=='rep'||lv>1&&x.ruine).map(x=>NEUTXT[x.art](x))}
 function levelUp(lv){if(S.story.spaeter)S.story.spaeter=[];const r=DATA.levelReward(lv);S.coins+=r.taler;S.energy+=r.energie;gems();S.gems+=2;emit('gems');
  const un=unlock(lv),zg=zeugLevel(lv);emit('coins');emit('energy');emit('levelup',{lv,unlocks:un,rewards:{taler:r.taler,diamant:2,energie:r.energie,...zg}});markDirty()}

 /* ---------- WARTESCHLANGE ---------- */
 function actionsOf(o){const T=TY(o),s=S.obj[o.id];
  if(o.state==='ruine'){const R=REP(o),a=[{key:'reparieren',label:'Reparieren',job:title(o)+' reparieren',kind:'reparieren',anim:DATA.repairAnim||'bauen',sec:DATA.repairSec||3,energy:R.energy,n:0,icon:'hammer',items:R.items,taler:R.taler}];
   if(o.type==='lager'&&!S.wild)a.push({key:'oeffnen',label:'Scheune ansehen',panel:'lager'});return a}
  if(o.state==='bau')return o.type==='lager'?[{key:'oeffnen',label:'Scheune ansehen',panel:'lager'}]:[];
  if(s){const a=FUTTER.actions(o,s)||FISCHEREI.actions(o)||TEICH.actions(o,s)||RAST.actions(o)||MUEHLE.actions(o,s)||HOFK.actions(o,s)||SCHILD.actions(o);if(a)return a}
  switch(T.kind){
   case'grow':{if(o.type==='feld'&&!o.crop)return Object.keys(DATA.crops).filter(k=>!S.tut||k==='weizen').map(k=>{const C=DATA.crops[k];
     return{key:'saeen:'+k,label:I(k).name+' säen',job:I(k).name+' säen',kind:'saeen',anim:'saeen',sec:1.6,energy:0,crop:k,taler:C.seed,n:0,icon:k}});
    if(s.welk)return[{key:'raeumen',label:'Abräumen',job:'Verwelktes abräumen',kind:'raeumen',anim:'ernten',sec:3,energy:0,n:0,icon:'harke'}];
    if(s.tot&&s.alter){const z=altZeug(o);return[{key:'faellen',label:strauch_(o)?'Abhacken':'Fällen',job:title(o)+(strauch_(o)?' abhacken':' fällen'),kind:'faellen',anim:z==='saege'?'saegen':'faellen',sec:4,energy:2,n:0,icon:z}]}
    if(s.tot)return[{key:'faellen',label:o.type==='hasel'?'Abhacken':'Fällen',job:title(o)+(o.type==='hasel'?' abhacken':' fällen'),kind:'faellen',anim:o.type==='hasel'?'faellen':'saegen',sec:4,energy:2,n:0,icon:altZeug(o)}];
    const c=o.type==='feld'?DATA.crops[o.crop]:T,it=itemOf(o);
    return[{key:T.act||'ernten',label:T.verb[0].toUpperCase()+T.verb.slice(1),job:I(it).name+' '+(T.verb),kind:'grow',anim:T.anim,sec:T.sec,energy:c.energy,item:it,n:yieldOf(o),icon:it}]}
   case'tier':return[{key:T.act||'sammeln',label:T.job,job:T.job,kind:'tier',anim:T.anim,sec:T.sec,energy:T.energy,item:T.item,n:Math.max(1,s.ready),icon:T.item},...FUTTER.dazu(o,s)];
   case'angel':return[{key:T.act||'angeln',label:'Angeln',job:'Angeln',kind:'angeln',anim:T.anim,sec:T.sec,energy:T.energy,item:'fisch',n:1,icon:'fisch'}];
   case'ofen':{if(s.rec){const r=DATA.recipes[s.rec];return[{key:'holen',label:'Herausholen',job:r.name+' herausholen',kind:'holen',anim:'backen',sec:1.4,energy:0,item:r.item,n:r.out+T.add[s.stars-1],icon:r.item,rec:s.rec}]}
    return Object.keys(DATA.recipes).filter(k=>!DATA.recipes[k].hk).map(k=>{const r=DATA.recipes[k];
     const tu=/brotzeit|gruetze|apfelmus|marmelade|fruehstueck|raeucher|festtafel|pickert|bratkart/.test(k)?' zubereiten':' backen';return{key:'backen:'+k,label:r.name+tu,job:r.name+tu,kind:'backen',anim:T.anim,sec:T.sec,energy:r.energy,item:r.item,n:0,icon:r.item,rec:k,items:r.in,out:r.out+T.add[s.stars-1]}})}
   case'lager':return[{key:'oeffnen',label:'Scheune ansehen',panel:'lager'}];
   case'info':{const xa=extActions(o);if(xa)return xa;if(o.type==='hundehuette')return S.hund?[]:[{key:'hund',label:'Hund aussuchen',panel:'hund'}];return T.panel?[{key:'oeffnen',label:o.type==='brett'?'Aufträge ansehen':o.type==='ladestelle'?'Kisten ansehen':'Stand öffnen',panel:T.panel}]:[]}
   case'weg':return[{key:'reisen',label:o.to==='wald'?'Ins Geisterholz gehen':o.to==='dorf'?'Nach Lindenbrook gehen':'Zurück zum Hof',job:o.to==='wald'?'Ins Geisterholz':o.to==='dorf'?'Nach Lindenbrook':'Zurück zum Hof',kind:'reisen',energy:0,n:0,icon:'weg'}];
   default:return T.panel?[{key:'oeffnen',label:o.type==='brett'?'Aufträge ansehen':o.type==='ladestelle'?'Kisten ansehen':'Stand öffnen',panel:T.panel}]:[]}}
 function npcActions(id){const n=NPC(id);return[
  {key:'sprechen',label:'Sprechen',job:'Mit '+n.name+' sprechen',kind:'reden',anim:'reden',sec:1.2,energy:0,n:0,icon:'reden'},
  {key:'schenken',label:'Schenken',job:n.name+' beschenken',kind:'schenken',anim:'reden',sec:1,energy:0,n:0,icon:'geschenk',choose:'item'}]}
 const pendE=()=>G.queue.reduce((a,j)=>a+(j.paid?0:j.energy||0),0);
 const pendY=()=>G.queue.reduce((a,j)=>a+(j.booked?0:j.n||0),0);
 function notReady(o,t){const T=TY(o);
  if(T.kind==='grow'){if(ruht(o,t))return`${o.name||T.name} hält Winterruhe. Im Frühling trägt er wieder.`;const l=rest_(leftS(o,t));if(o.type==='feld')return`${DATA.crops[o.crop].ripe.replace(/ (ist|sind) (erntereif|reif)$/,' $1 noch nicht reif')} – noch ${l}.`;return`${T.grows} – noch ${l}.`}
  if(steht(o))return`${title(o)} wird gerade ausgebaut. So lange gibt es hier nichts Neues.`;
  if(T.kind==='tier'){if(!tierN(o))return`Der Stall ist noch leer. ${T.animal} gibt es im Shop.`;if(!isDay(t))return`Die ${T.animal} schlafen. Ab 6 Uhr geht’s weiter.`;return`Noch nichts da – in ${fmt(tierLeft(o))} ist es so weit.`}
  return'Das geht gerade nicht.'}
 // Prüft, ob ein Auftrag (jetzt) ausführbar ist. atWork: beim Start der Arbeit (ohne Vormerkungen anderer Aufträge)
 function check(j,atWork){const t=now();
  if(isNpc(j.id)){const id=j.id.slice(4),n=NPC(id);if(!n)return{ok:false,msg:'Wer ist das?'};
   if(npcPlan(id).act==='weg')return{ok:false,msg:`${n.name} ist gerade nicht auf dem Hof.`};
   if(j.kind==='schenken'){if(!j.item||have(j.item)<1)return{ok:false,msg:'Davon hast du nichts mehr in der Scheune.'};
    if(S.npc[id].gift===CORE.time(t).dayIndex)return{ok:false,msg:`${n.name} hat heute schon ein Geschenk bekommen.`}}
   return{ok:true}}
  const o=O(j.id);if(!o)return{ok:false,msg:'Das gibt es nicht mehr.'};const s=S.obj[o.id];
  if(j.kind==='reparieren')return repairCheck(o,!atWork);
  if(o.state!=='ok')return o.ruin?{ok:false,msg:`${title(o)} muss erst repariert werden.`,why:'Erst reparieren'}:{ok:false,msg:`${title(o)} wird noch gebaut.`,why:'Wird gebaut'};
  if(j.kind==='schlafen'){const c=canSleep(j);return c.ok?c:{ok:false,msg:c.why,why:c.why}}
  if(j.kind==='reisen'&&o.to==='dorf'&&S.lv<DATA.village.dorfLv)return{ok:false,msg:`Ins Dorf geht’s ab Level ${DATA.village.dorfLv}.`,why:'Ab Level '+DATA.village.dorfLv};
  if(locked(o))return{ok:false,msg:`Das gibt es erst ab Level ${o.lv}.`,why:'Ab Level '+o.lv};
  {const r=FUTTER.check(j,o,s,t)||FISCHEREI.check(j,o,s)||TEICH.check(j,o,s)||RAST.check(j,o,s)||MUEHLE.check(j,o,s,t)||HOFK.check(j,o,s,t)||SCHILD.check(j,o,s);if(r)return r}
  switch(j.kind){
   case'saeen':{const C=DATA.crops[j.crop];if(!C)return{ok:false,msg:'Diese Sorte kenne ich nicht.'};if(o.crop)return{ok:false,msg:'Auf dem Feld wächst schon etwas.',why:'Schon eingesät'};
    if(S.lv<C.lv)return{ok:false,msg:`${I(j.crop).name} kannst du ab Level ${C.lv} säen.`,why:'Ab Level '+C.lv};
    if(!wannOk(j.crop,t))return{ok:false,msg:`${I(j.crop).name} kannst du erst wieder im ${wannStart(j.crop)} säen.`,why:'Ab '+wannStart(j.crop)};
    if(wannEnde(j.crop,t)-t<C.grow*1000*TY(o).mul[s.stars-1]*meiZ(o)+2e4)return{ok:false,msg:`Dafür ist es zu spät: ${I(j.crop).name} wird bis zur nächsten Jahreszeit nicht mehr reif.`,why:'Wird nicht reif'};
    if(S.coins<C.seed)return{ok:false,msg:`Die Saat kostet ${C.seed} Taler.`,why:'Zu wenig Taler'};break}
   case'faellen':if(s.alter&&s.tot&&S.wild&&zeugN(altZeug(o))<1){const z=altZeug(o)==='axt'?'eine Axt':'eine Säge';return{ok:false,msg:`Dafür brauchst du ${z}. Die gibt es auch im Shop.`,why:'Es fehlt '+z}}if(s.tot&&S.wild&&free()<baumHolz(o,s)-(s.alter&&!strauch_(o)?1:0))return{ok:false,msg:'In der Scheune ist kein Platz für das Holz.',why:'Scheune voll'};break;
   case'angeln':if(baut(o))return{ok:false,msg:'Die Angelstelle wird gerade ausgebaut. Danach beißen die Forellen wieder.',why:'Wird ausgebaut'};if((s.cd||0)>t)return{ok:false,msg:`Die ${DATA.fische?'Fische':'Forellen'} sind verscheucht – noch ${rest_((s.cd-t)/1000)}.`,why:'Pause – noch '+rest_((s.cd-t)/1000)};break;
   case'raeumen':if(!s.welk)return{ok:false,msg:'Hier ist nichts verwelkt.',why:'Nichts zu tun'};break;
   case'grow':if(s.welk)return{ok:false,msg:'Das ist eingegangen. Räum das Beet ab, dann kannst du neu säen.',why:'Eingegangen'};if(o.type==='feld'&&!o.crop)return{ok:false,msg:'Das Feld ist leer – erst säen.',why:'Leer'};if(prog(o,t)<1)return{ok:false,msg:notReady(o,t),why:'Noch nicht reif'};break;
   case'tier':if(!isDay(t)&&!TY(o).night)return{ok:false,msg:`Die ${TY(o).animal} schlafen – ab 6 Uhr geht’s weiter.`,why:'Schlafen – ab 6 Uhr'};
    if(s.ready<1)return{ok:false,msg:notReady(o,t),why:baut(o)?'Wird ausgebaut':isDay(t)?'Noch nichts da':'Schlafen gerade'};break;
   case'backen':{const r=DATA.recipes[j.rec];if(baut(o))return{ok:false,msg:'Das Backhaus wird gerade ausgebaut. Danach kannst du wieder backen.',why:'Wird ausgebaut'};if(s.rec)return{ok:false,msg:'Im Ofen ist schon etwas.',why:'Ofen belegt'};
    if(r.st&&s.stars<r.st)return{ok:false,msg:`${r.name} kannst du backen, sobald dieses Backhaus Stufe ${r.st} hat.`,why:'Ab Stufe '+r.st};
    if(S.lv<r.lv)return{ok:false,msg:`${r.name} kannst du ab Level ${r.lv} backen.`,why:'Ab Level '+r.lv};
    {const q=dorfRez(r.project);if(q)return{ok:false,msg:q[0],why:q[1]}}
    const m=missing(r.in);if(m)return{ok:false,msg:'Noch nötig: '+list(m)+'.',why:'Zutaten fehlen'};break}
   case'holen':if(ovenState(o,t)!=='fertig')return{ok:false,msg:'Es ist noch nichts fertig.',why:'Noch nicht fertig'};break}
  const pe=atWork?0:pendE(),py=atWork?0:pendY();
  if(j.energy&&S.energy-pe<j.energy)return{ok:false,msg:'Dafür fehlt dir gerade Energie. Wenn du schläfst, ist sie morgens wieder voll.',why:'Zu wenig Energie'};
  const need=j.kind==='tier'?1:(j.n||0);
  if(need&&free()-py<need)return{ok:false,msg:`Deine Scheune ist voll! Liefer Aufträge${OBJ.stand&&OBJ.stand.state==='ok'?', verkauf etwas am Hofstand':''} oder bau die Scheune aus.`,why:'Scheune voll'};
  return{ok:true}}
 function enqueue(id,key,opts){opts=opts||{};if(id===HUETTE_&&key==='reparieren')id='angel';if(key==='gem:skip')return gemSkip(id);
  const fail=m=>{if(!opts.silent)toast(m);return{ok:false,msg:m}};
  if(!S)return fail('Einen Moment noch …');
  let a,o=null;
  if(isNpc(id)){const nid=id.slice(4);if(!NPC(nid)&&!rivalOf(nid))return fail('Wer ist das?');if(!NPC(nid)){const rp=rivalPlan(nid,CORE.time());if(!rp||rp.act==='weg')return fail('Gerade nicht da.');emit('dialog',rivalTalk(nid));return{ok:true,dialog:true}}const acts=npcActions(nid);a=acts.find(x=>x.key===key)||acts[0];
   if(a.kind==='schenken'&&!opts.item)opts.item=bestGift(nid);
   if(a.kind==='schenken'&&!opts.item)return fail('Du hast nichts zum Verschenken in der Scheune.')}
  else{o=O(id);if(!o)return fail('Das gibt es hier nicht.');const acts=actionsOf(o);
   if(!acts.length)return fail(o.state==='bau'?`${title(o)} wird gerade repariert.`:'Hier gibt es gerade nichts zu tun.');
   a=acts.find(x=>x.key===key)||(opts.recipe&&acts.find(x=>x.key==='backen:'+opts.recipe))||(key==='saeen'&&acts.find(x=>x.key==='saeen:'+(opts.crop||(S.obj[id]&&S.obj[id].last)||'weizen')));
   if(!a&&/^backen/.test(key||'')&&S.obj[id]&&S.obj[id].rec)return fail(ovenState(o,now())==='fertig'?'Hol erst heraus, was fertig ist.':'Im Ofen backt schon etwas – noch '+rest_(ofenRest(o,now())/1000)+'.');
   if(!a&&key==='ernten'&&o.type==='feld'&&!o.crop)return fail('Das Feld ist leer – erst säen.');
   a=a||acts.find(x=>x.kind&&check(mkJob(id,x,opts),false).ok)||acts[0];
   if(a.panel){emit('panel',{name:a.panel,id});return{ok:true,panel:a.panel}}
   if(a.kind!=='reparieren'&&locked(o))return fail(`Das wird erst ab Level ${o.lv} freigeschaltet.`)}
  if(G.queue.length+(G.raeumN||0)>=QMAX)return fail('Deine Warteschlange ist voll – höchstens 5 Aufgaben auf einmal.');
  if(G.queue.some(j=>j.id===id))return fail('Das steht schon in der Warteschlange.');
  if(S.tut&&!ADMIN&&!(o&&tutDarf(o.type,a.key,id)))return fail(tutHilfe());
  const j=mkJob(id,a,opts),c=check(j,false);if(!c.ok)return fail(c.msg);
  G.queue.push(j);markDirty();emit('queue');refresh(id,true);run();
  return{ok:true,msg:j.label,uid:j.uid}}
 function mkJob(id,a,opts){return{uid:uid++,id,action:a.key,icon:a.icon,label:a.job||a.label,state:'wait',kind:a.kind,anim:a.anim||'sammeln',sec:a.sec||1.5,
  energy:a.energy||0,item:a.kind==='schenken'?opts.item:a.item,n:a.n||0,rec:a.rec||null,crop:a.crop||null,taler:a.taler||0,opts}}
 function cancel(u){const i=G.queue.findIndex(j=>j.uid===u);if(i<0)return{ok:false,msg:'Nicht gefunden.'};const j=G.queue[i];
  if(j.state==='work')return{ok:false,msg:'Das ist gleich fertig.'};
  j.cancel=true;G.queue.splice(i,1);emit('queue');refresh(j.id,true);for(const q of G.queue)refresh(q.id,true);return{ok:true}}
 // Warteschlangen-Liste: eine Aufgabe eins nach vorn. Was gerade läuft, bleibt vorn
 function vor(u){const L=G.queue,i=L.findIndex(j=>j.uid===u);if(i<2)return{ok:false};const j=L[i];if(/^weg:/.test(j.id)||/^weg:/.test(L[i-1].id))return{ok:false,msg:'Der Weg dorthin kommt zuerst.'};L[i]=L[i-1];L[i-1]=j;emit('queue');return{ok:true}}
 async function run(){if(running)return;running=true;const g=gen;
  try{while(G.queue.length&&g===gen){const j=G.queue[0];
    try{await doJob(j,g)}catch(e){console.error('Warteschlange',e);const v=S.vor;if(v&&!j.booked&&g===gen){delete S.vor;S.energy+=v.e||0;S.coins+=v.t||0;give(v.i||{});emit('energy');emit('coins');emit('inv')}   // misslungen: Einsatz zurück
     toast('Hoppla, da ist etwas schiefgegangen.')}
    if(g!==gen)break;const i=G.queue.indexOf(j);if(i>=0)G.queue.splice(i,1);j.state='done';
    emit('queue');refresh(j.id,false);for(const q of G.queue)refresh(q.id,true)}}
  finally{running=false;if(g!==gen&&G.queue.length)run()}}
 async function doJob(j,g){const npc=isNpc(j.id),o=npc?null:O(j.id);
  if(!npc&&!o)return;
  while(G.raeumt&&g===gen&&!j.cancel)await sleep(120);if(g!==gen||j.cancel)return;   // erst das Aufräumen zu Ende bringen
  j.state='walk';emit('queue');refresh(j.id,true);
  if(j.kind==='reisen'){const c=check(j,true);if(!c.ok){toast(c.msg);return}const p=apos();if(p&&p.area===o.to)return;
   await goArea(o.to,g);if(g!==gen)return;arrived(o.to);markDirty();return}
  const area=npc?npcPlan(j.id.slice(4)).area:o.area,p=apos();
  if(p&&p.area&&p.area!==area){await goArea(area,g);if(g!==gen)return;arrived(area);if(j.cancel)return}
  let x,z,spr=null;
  if(npc){const id=j.id.slice(4),pl=npcPlan(id);if(pl.act==='weg'){toast(`${NPC(id).name} ist gerade nicht auf dem Hof.`);return}
   const q=npcXZ(id)||[pl.x,pl.z],a=apos()||{x:q[0],z:q[1]+2};let dx=a.x-q[0],dz=a.z-q[1];const d=Math.hypot(dx,dz);if(d<.01){dx=0;dz=1}else{dx/=d;dz/=d}
   x=q[0]+dx*1.3;z=q[1]+dz*1.3}
  else[x,z]=o.stand||[o.x,o.z+o.d/2+.8];
  // Beim Säen und Ernten beginnt die Figur an einem Ende des Beets und geht daran entlang
  const rand=o&&o.type==='feld'&&(j.kind==='saeen'||j.kind==='grow'||j.kind==='raeumen')?WORLD.feldRand(o.id):null;if(rand){[x,z]=rand.von;j.sec=j.kind==='saeen'?2.8:3.2}
  // Pilze, Holz, Beeren und Obst werden Stück für Stück eingesammelt
  const stk=o&&j.kind==='grow'?FORST.sekunden(o):null;if(stk){j.sec=stk;const s=FORST.stehplatz(o);if(s)[x,z]=s}
  // Bauen: gleich an die Stelle der Wand gehen, an der gehämmert wird
  const HZ=typeof HOLZ==='undefined'?null:HOLZ;if(j.kind==='faellen'){const P=CHARS.arbeitsPlatz(o.x,o.z,1.5,HZ&&HZ.gern());if(P){x=P.x;z=P.z;if(P.sprung){if(!CHARS.zuFuss())CHARS.plopp(x,z,o.x,o.z);else spr=P}}j.sec=CHARS.taktDauer(j.anim==='saegen'?'saegen':'faellen',4)}
  if(o&&j.anim==='bauen'){const P=CHARS.hammerPlatz(o);if(P){x=P.x;z=P.z;if(P.sprung){if(!CHARS.zuFuss())CHARS.plopp(x,z,o.x,o.z);else spr=P}}}
  const TU=typeof TUN==='undefined'?null:TUN,tn=TU&&o&&j.kind==='tier'?TU.plan(o,j):TU&&o&&(j.kind==='backen'||j.kind==='holen')?TU.back(o,j):TU&&o?j.kind==='fuettern'?TU.plan(o,j):j.kind==='mahlen'||j.kind==='saecke'?FUTTER.back(o,j):j.kind==='koedern'||j.kind==='kholen'?FISCHEREI.back(o,j):j.kind==='teich'?TEICH.back(o,j):j.kind==='rast'?RAST.back(o,j):j.kind==='wmahlen'||j.kind==='wsaecke'?MUEHLE.back(o,j):j.kind==='hkochen'||j.kind==='hteller'?HOFK.back(o,j):null:null;if(tn)[x,z]=tn;   // ins Gehege hinein (tun.js)
  // Einführung: Ab der Scheune bauen Kalle und Benno. Die Figur gibt nur den Auftrag und hämmert nicht selbst
  const zimmer=S.tut&&!ADMIN&&j.anim==='bauen'&&o&&o.id!=='haus'&&o.id!=='beet',film=S.tut&&!ADMIN&&j.anim==='bauen'&&(j.id==='haus'||j.id==='beet');   // Kotten: Das gemeinsame Bauen zeigt der Film „Zusammen bauen“. Beet: Heinz hämmert von Anfang an mit, der neue Rahmen erscheint im Staub
  const ok=zimmer||await within(spr&&!tn?CHARS.hinSprung(spr,o.x,o.z):CHARS.avatarGo(area,x,z),90000);
  if(g!==gen||j.cancel)return;
  if(!npc&&!O(j.id))return;                                   // inzwischen entfernt
  if(ok===false){toast('Da komme ich gerade nicht hin.');return}
  if(tn&&!await within(FUTTER.hat(j)?FUTTER.rein(j):FISCHEREI.hat(j)?FISCHEREI.rein(j):TEICH.hat(j)?TEICH.rein(j):RAST.hat(j)?RAST.rein(j):MUEHLE.hat(j)?MUEHLE.rein(j):HOFK.hat(j)?HOFK.rein(j):TU.rein(o,j,free()),20000)||g!==gen)return;
  const c=check(j,true);if(!c.ok){toast(c.msg);return}
  spend(j.energy);j.paid=true;const V=S.vor={e:j.energy||0,t:0,i:{}};   // bezahlt, aber noch nicht fertig: Geht das Spiel jetzt zu, gibt es beim Laden alles zurück

  if(j.kind==='backen'){V.i={...DATA.recipes[j.rec].in};take(V.i);emit('inv')}
  if(o){const q=FUTTER.einsatz(j,o)||FISCHEREI.einsatz(j)||TEICH.einsatz(j)||RAST.einsatz(j)||MUEHLE.einsatz(j)||HOFK.einsatz(j,o)||SCHILD.einsatz(j);if(q){V.i=q;take(q);emit('inv')}}
  if(j.kind==='reparieren'){const R=REP(o);V.t=R.taler;V.i={...R.items};S.coins-=R.taler;take(R.items);emit('coins');emit('inv')}
  if((j.kind==='saeen'||j.kind==='schild')&&j.taler){V.t=j.taler;S.coins-=j.taler;emit('coins')}
  j.state='work';emit('queue');emit('job:start',{job:j});markDirty();if(rand)WORLD.feldStart(j,rand);if(stk)FORST.start(o,stk);
  const ab=j.kind==='faellen',a0=ab&&apos(),hz=zimmer?await sleep(700):film?await sleep(j.id==='beet'&&typeof LIFE!=='undefined'&&LIFE.staubVor&&LIFE.staubVor(o,()=>{})?520:150):await within(ab&&HZ?HZ.baum(o,GAME.view(o.id),j.anim==='saegen',j):CHARS.avatarDo(j.anim,j.sec,TU&&TU.dreh(),stk?[o.x,o.z]:null),(j.sec+8)*1000);
  if(ab&&!(hz&&hz.ganz)&&!j.cancel&&g===gen&&typeof GEWITTER!=='undefined'){const dx=o.x-a0.x,dz=o.z-a0.z,d=Math.hypot(dx,dz)||1;await within(GEWITTER.umfallen(o,dx/d,dz/d),4000)}
  if(j.anim==='bauen'&&!zimmer&&!film&&!j.cancel&&g===gen&&!(j.kind==='ausbau'&&CHARS.hsAn&&CHARS.hsAn()))await within(CHARS.hammerZurueck(),2500);
  if(g!==gen)return;
  let res;if(j.kind==='angeln')res=await fishing(j,g);
  if(g!==gen)return;
  delete S.vor;book(j,res);j.booked=true;
  emit('job:done',{job:j})}
 // Reisen mit Umstieg (Wald ↔ Dorf über den Hof)
 async function goArea(a,g){for(let i=0;i<3;i++){const p=apos();if(!p||p.area===a)return;const direct=LAYOUT.travel.some(t=>t.from===p.area&&t.to===a);
   await within(CHARS.avatarTravel(direct?a:'hof'),60000);if(g!==gen)return}}
 function arrived(a){const q=apos();S.area=(q&&q.area)||a;areaHold=false;dirty=true;if(a==='wald')count('reise',1);if(a==='dorf')count('dorf',1);tutAnkunft(a)}
 async function fishing(j,g){emit('fish:start',{job:j,id:j.id});let done=false;
  let h;const p=new Promise(r=>{fishWait=r;h=setTimeout(()=>{if(fishWait===r){fishWait=null;r(null)}},FISCHEREI.lern()?900000:FISCHEREI.an()?150000:45000)});
  const loop=(async()=>{while(!done&&g===gen){const t0=Date.now();try{await within(CHARS.avatarDo('angeln',.8),3000)}catch(e){break}if(Date.now()-t0<50)await sleep(250)}})();
  const n=await p;clearTimeout(h);done=true;await within(loop,3000);return n}
 // Probe: welche Fische jetzt beißen
 function fischJetzt(){const t=CORE.time(),h=t.h;return(DATA.fische||[]).filter(f=>S.lv>=f.lv&&(!f.jahr||f.jahr.includes(t.season))&&(f.von==null||(f.von<f.bis?h>=f.von&&h<f.bis:h>=f.von||h<f.bis)))}
 function fischZiehen(){const L=fischJetzt();let r=Math.random()*L.reduce((a,f)=>a+f.w,0);for(const f of L)if((r-=f.w)<0)return f;return L[0]}
 function fishResult(hit){if(!fishWait)return{ok:false,msg:'Gerade wird nicht geangelt.'};
  const s=S.obj.angel||{stars:1};
  const n=hit?1+(Math.random()<DATA.types.angel.double[s.stars-1]?1:0):0;const r=fishWait;fishWait=null;r(n);return{ok:true,fish:n}}
 const tierCount={ei:'eier',milch:'milch',speck:'speck',trueffel:'trueffel'};
 function book(j,res){const t=now();
  if(j.kind==='reden'){const r=talk(j.id.slice(4));emit('dialog',r);return}
  if(j.kind==='schenken'){gift(j.id.slice(4),j.item);return}
  const o=O(j.id);if(!o)return;const s=S.obj[o.id],T=TY(o);let item=j.item,n=0,xp=0;
  if(FUTTER.book(j,o,s,t)||FISCHEREI.book(j,o,s,t)||TEICH.book(j,o,s)||RAST.book(j,o)||MUEHLE.book(j,o,s,t)||HOFK.book(j,o,s,t)||SCHILD.book(j,o,s,t)){if(j.kind==='schild')syncState(o);refresh(o.id,false);refresh('lager',false);markDirty();return}
  switch(j.kind){
   case'reparieren':repairStart(o);return;
   case'ausbau':upgrade(o.id,true);return;
   case'schlafen':doSleep();return;
   case'faellen':{if(!s.tot)return;if(s.alter&&S.wild){const z=altZeug(o);S.wild.zeug[z]=Math.max(0,zeugN(z)-1)}const h=Math.min(baumHolz(o,s),free()),p=[o.x,1.2,o.z];wegObj(o);count('blitzbaum',1);if(h){give({holz:h});emit('float',{x:o.x,y:1.2,z:o.z,text:'+'+h,icon:'holz'});emit('inv')}addXp(3,p);markDirty();save();return}
   case'raeumen':s.crop=null;s.welk=0;s.we=null;syncState(o);addXp(1,o.id);refresh(o.id,false);markDirty();save();return;
   case'saeen':s.crop=j.crop;s.last=j.crop;s.t0=t;s.welk=0;s.we=DATA.crops[j.crop].wann?wannEnde(j.crop,t):null;syncState(o);count('saat',1);float(o.id,I(j.crop).name,j.crop);addXp(1,o.id);refresh(o.id,false);markDirty();return;
   case'grow':n=Math.min(yieldOf(o),free(itemOf(o)));s.t0=t;s.n++;xp=o.type==='feld'?DATA.crops[o.crop].xp:T.xp;
    if(o.type==='feld'){count('ernte',1);count(o.crop,n);item=itemOf(o);s.crop=null;s.we=null;syncState(o)}
    else if(o.area==='wald'){count('wald',1);if(o.type==='holz')count('holz',1);if(S.tut&&!ADMIN)xp=1}else{count('obst',1);if(altBaum(o)){const A=DATA.alt,L=title(o);if(s.n>=A.ernten){s.tot=t;s.alter=1;toast(`${L}: Das war die letzte Ernte. ${strauch_(o)?'Hack den Strauch ab':'Fäll den Baum'}, dann ist Platz für einen neuen.`)}else if(s.n===A.grau)toast(`${L}: Die Blätter werden dünner. Noch ${A.ernten-A.grau} Ernten, dann ist ${strauch_(o)?'der Strauch':'der Baum'} zu alt.`)}}break;
   case'tier':tierTick(o,t);n=Math.min(s.ready,free());s.ready-=n;s.n++;xp=T.xp;count(tierCount[T.item]||T.item,n);
    if(!n&&T.chance)toast('Heute hat das Trüffelschwein nichts gefunden.');break;
   case'angeln':s.cd=!res&&FISCHEREI.lern()?0:t+(FISCHEREI.an()?120:DATA.village.angelPause)*1000*meiZ(o);count('angeln',1);if(res==null){toast('Der Fisch ist weggeschwommen. Versuch’s gleich nochmal!');return}
    if(!res){float(o.id,'Daneben',null);return}
    s.n++;xp=T.xp;if(FISCHEREI.an()){const r=FISCHEREI.wiegen(o);xp=r.xp;item=r.item;if(r.taler)emit('float',{x:o.x,y:2.2,z:o.z,text:'+'+r.taler,icon:'taler'});if(r.dialog)setTimeout(()=>emit('dialog',r.dialog),1800);if(!item)break}else if(DATA.fische){if(Math.random()<DATA.stiefel){count('stiefel',1);toast(S.stats.stiefel%2?'Ein alter Gummistiefel! Linker Fuß, Größe 43.':'Noch ein Gummistiefel. Wieder der linke!');xp=2;break}const f=fischZiehen();item=f.k;xp=f.xp;if(!(S.stats['f_'+item]>0)&&item!=='fisch')toast(`Dein erster ${I(item).one}!`);count('f_'+item,1)}
    n=Math.min(res,free());count('fisch',n);if(n>1&&!FISCHEREI.an())toast(`Doppelter Fang – zwei ${I(item).many}!`);break;
   case'backen':{const r=DATA.recipes[j.rec];s.rec=j.rec;s.end=t+(s.dau=r.time*1000*T.mul[s.stars-1]*meiZ(o));float(o.id,'Im Ofen',r.item);refresh(o.id,false);markDirty();return}
   case'holen':{const r=DATA.recipes[s.rec]||DATA.recipes.brot;item=r.item;n=Math.min(r.out+T.add[s.stars-1],free());s.rec=null;s.end=0;s.n++;xp=r.xp;count('backen',1);count('r_'+item,1);if(/kuchen/.test(item))count('kuchen',1);break}}
  if(n>0){S.inv[item]=(S.inv[item]||0)+n;float(o.id,'+'+n,item);emit('inv');if((ADMIN||PB)&&typeof HOFBUCH!=='undefined')HOFBUCH.ware(item,n)}
  if(xp)addXp(xp+meiXp(o,xp),o.id);meiNeu(o);if(j.kind==='grow'||j.kind==='tier')fund(o);
  refresh(o.id,false);refresh('lager',false);markDirty()}

 /* ---------- AUSBAU ---------- */
 /* STERNE (Bastian, 26.12.2026, Testhof und Probe): Statt „erst benutzen, dann ausbauen“ sammelt jedes Gebäude beim Benutzen drei Sterne.
    Jeder Stern macht ein bisschen schneller, gibt etwas mehr Erfahrung, und was von dort kommt, bringt etwas mehr Taler. Gezählt wird immer, auch im normalen Spiel. */
 const MEI={ab:[100,250,500],zeit:[0,.03,.06,.1],xp:[0,.05,.1,.15],taler:[0,.03,.06,.1],name:['','Bronze','Silber','Gold']};
 const NUTZ={feld:'ernten',huehner:'Eier holen',kuehe:'melken',schweine:'Speck holen',trueffel:'Trüffel holen',angel:'angeln',ofen:'backen',futtermuehle:'mahlen',fischerhuette:'Köder machen',ententeich:'Teich versorgen',wassermuehle:'mahlen',hofkueche:'kochen',molkerei:'arbeiten',brett:'liefern',stand:'verkaufen',holz:'Holz holen',pilze:'sammeln',beeren:'pflücken'};
 // Bastian, 25.12.2026, seit dem 27.12.2026 in allen Versionen: Ab Stufe 3 darf ein Gebäude dem Kotten höchstens eine Stufe voraus sein. Das ersetzt das Level, damit es nie mehr als zwei Bedingungen sind.
 // Die Scheune hat zehn eigene Stufen, das Trüffelgehege kommt erst nach dem fertigen Kotten: Für beide gilt weiter das Level
 const kottenFuer=(o,st)=>st>2&&!['haus','lager','trueffel'].includes(o.type)&&S.obj.haus?st-1:0;
 const nutzN=(o,s)=>o.type==='brett'?S.stats.auftrag||0:o.type==='stand'?S.stats.stand||0:s.n||0;
 function mei(o){if(!o||!(ADMIN||PB)||!NUTZ[o.type])return 0;const s=S.obj[o.id];if(!s)return 0;const n=nutzN(o,s);let i=0;while(i<3&&n>=MEI.ab[i])i++;return i}
 function meiZ(o){return 1-MEI.zeit[mei(o)]}
 // Von welchem Gebäude eine Ware kommt; gibt es mehrere davon, zählt das beste
 function meiW(k){if(!(ADMIN||PB))return 0;const ty=DATA.crops[k]?'feld':HOFK.sorte(k)?HOFK.sorte(k).haus:DATA.recipes[k]||Object.values(DATA.recipes).some(r=>r.item===k)?'ofen':k==='fisch'||(DATA.fische||[]).some(f=>f.k===k)?'angel':DATA.futter&&DATA.futter[k]?'futtermuehle':/^(mehl|schrot|griess)$/.test(k)?'wassermuehle':/^(entenei|schilf|federn)$/.test(k)?'ententeich':null;let b=0;for(const o of OBJS)if(NUTZ[o.type]&&(ty?o.type===ty:TY(o).item===k))b=Math.max(b,mei(o));return b}
 function meiXp(o,xp){const p=MEI.xp[mei(o)]*xp;if(!p)return 0;const v=(S.mr||0)+p,n=Math.floor(v+1e-9);S.mr=v-n;return n}   // Bruchteile sammeln sich an
 function meiTaler(r){let w=0,p=0;for(const k in r.items){const q=I(k).price,m=(q[0]+q[1])/2*r.items[k];w+=m;p+=m*MEI.taler[meiW(k)]}const f=(w?p/w:0)+MEI.taler[mei(OBJ.brett)];return f?Math.max(1,Math.round(r.coins*f)):0}
 function meiNeu(o){const s=o&&S.obj[o.id],m=mei(o);if(!m||(s.ms||0)>=m)return;s.ms=m;markDirty();emit('stern',{id:o.id,st:m,name:MEI.name[m],title:title(o)})}
 function meiInfo(o){const s=S.obj[o.id];if(!(ADMIN||PB)||!NUTZ[o.type]||o.state!=='ok')return null;const m=mei(o),n=nutzN(o,s),b=MEI.ab[m];return{st:m,n,ab:b||0,von:m?MEI.ab[m-1]:0,naechster:MEI.name[m+1]||null,name:MEI.name[m],tun:NUTZ[o.type],jetzt:m?[MEI.zeit[m],MEI.xp[m],MEI.taler[m]].map(v=>Math.round(v*100)):null,dann:m<3?[MEI.zeit[m+1],MEI.xp[m+1],MEI.taler[m+1]].map(v=>Math.round(v*100)):null}}
 function upInfo(o){const u=upInfo0(o);if(u&&u.can&&!u.busy&&!SELBST[o.type]){const v=bauVoll(o.id);if(v){u.can=false;u.why=v.why;u.voll=v.msg}const r=HOFK.sorte((S.obj[o.id]||{}).rec);if(r&&HOFK.mein(o)){u.can=false;u.why='Erst abholen, dann ausbauen';u.voll=`Hier steht noch: ${r.name}. Wenn es fertig und abgeholt ist, können Kalle und Benno ausbauen.`}}return u}
 function upInfo0(o){if(o.id===HUETTE_)o=OBJ.angel;if(teichZu(o))return null;const T=TY(o),s=S.obj[o.id];if(!T.up||!s||s.stars>=maxSt(o)||locked(o)||o.state!=='ok')return null;if(S.tut&&!ADMIN&&!s.up)return null;   // was „Ausbauen“ heißt, erklärt Kalle erst ganz am Schluss der Einführung
  if(DATA.ausbauNeu&&!s.up){const u=T.up[s.stars-1],kt=kottenFuer(o,s.stars+1),kd=!kt||S.obj.haus.stars>=kt,reqs=kt?[{label:'Kotten auf Stufe '+kt,done:kd,ort:'haus'}]:ADMIN?[]:[{label:'Level '+u.lv,done:S.lv>=u.lv}],mat=Object.keys(u.items).every(k=>have(k)>=u.items[k]),lv=kt?kd:ADMIN||S.lv>=u.lv,tal=S.coins>=u.taler;
   return{toStars:s.stars+1,label:'Ausbauen auf Stufe '+(s.stars+1),time:u.zeit,cost:u.taler,items:{...u.items},effect:u.eff,reqs,kosten:true,can:lv&&mat&&tal,
    why:!lv?(kt?'Erst den Kotten auf Stufe '+kt+' ausbauen':'Ab Level '+u.lv):!mat?'Dir fehlt noch Baustoff':!tal?`Dir fehlen ${u.taler-S.coins} Taler`:null}}
  if(s.up){const t=now();return{toStars:s.up,label:'Wird ausgebaut auf Stufe '+s.up,busy:true,left:Math.ceil(Math.max(0,s.ue-t)/1000),progress:CORE.clamp((t-s.ub)/(s.ue-s.ub),0,1),reqs:[],can:false,why:'Wird gerade ausgebaut',cost:0,items:{},effect:T.up[s.up-2].eff,time:(s.ue-s.ub)/1000}}const u=T.up[s.stars-1],reqs=[];
  const kt=kottenFuer(o,s.stars+1);reqs.push(kt?{label:'Kotten auf Stufe '+kt,done:S.obj.haus.stars>=kt,ort:'haus'}:{label:'Level '+u.lv,done:S.lv>=u.lv});
  if(u.n)reqs.push({label:`${u.n}-mal ${T.done} (${Math.min(s.n,u.n)}/${u.n})`,done:s.n>=u.n});
  for(const k in(u.items||{}))reqs.push({label:`${qty(k,u.items[k])} (${Math.min(have(k),u.items[k])}/${u.items[k]})`,done:have(k)>=u.items[k]});
  const ok1=reqs.every(r=>r.done);if(G.neu)reqs.push({label:`${u.taler} Taler Lohn für Kalle und Benno (${Math.min(S.coins,u.taler)}/${u.taler})`,done:S.coins>=u.taler});
  return{toStars:s.stars+1,label:'Ausbauen auf Stufe '+(s.stars+1),time:u.zeit||DATA.upTime[s.stars-1]||60,cost:u.taler,items:Object.assign({},u.items||{}),effect:u.eff,reqs,
   can:ok1&&S.coins>=u.taler,why:ok1?(S.coins>=u.taler?null:'Dir fehlen '+(u.taler-S.coins)+' Taler'):'Bedingungen fehlen'}}
 /* Restzeit eines laufenden Ausbaus für das Schild über dem Gebäude (Wunsch vom 24.12.2026), vorerst nur im Testhof. Neubau und Reparatur zeigen keins. */
 // Restzeit für das Schild über dem Gebäude: Ausbau, Neubau und Reparatur, nie für Waren. In der Einführung wartet das Dach auf das Gespräch, da steht dann nichts
 // Leiste „hier wird etwas hergestellt“ über Backhaus und Mühlen: Ware, Restzeit, wie weit (dau = ganze Dauer, steht seit (95) im Stand)
 const herRest=id=>{const s=S&&S.obj[id],o=s&&s.rec&&OBJ[id];if(!o||s.up||o.state!=='ok'||!(ADMIN||PB))return null;const l=ofenRest(o,now());if(l<=0)return null;return{rest:l/1000,teil:CORE.clamp(1-l/Math.max(s.dau||0,l,1),0,1),item:warenArt(s.rec)}};
 const warenArt=r=>{const q=DATA.recipes[r]||DATA.futter&&DATA.futter[r]||MUEHLE.an()&&MUEHLE.sorte(r)||HOFK.sorte(r);return q&&q.item||r};
 const bauRest=id=>{const s=S&&S.obj[id],o=s&&OBJ[id];if(!s||!o||WARTE[id])return null;let a,b,t=now();if(s.up){if(ADMIN){t=Date.now();b=ADM_UP[id]||0;a=b-ADM_BAU}else{a=s.ub;b=s.ue}}else if(o.state==='bau'){a=s.bs;b=s.be;if(S.tut&&!ADMIN&&b-t<4500)return null}else return null;
  return{rest:Math.max(0,b-t)/1000,teil:CORE.clamp((t-a)/Math.max(1,b-a),0,1)}};
 const ADM_UP={},ADM_BAU=80000;   // Testhof: Ausbau dauert immer 80 echte Sekunden, auch bei angehaltener Uhr. So lang ist eine Bau-Szene von Kalle und Benno
 // Der Ausbau ist eine Aufgabe. Die Figur hämmert zuerst, danach steht das Gerüst (los = es geht wirklich los)
 function upgrade(id,los){if(!S)return{ok:false};if(id===HUETTE_)id='angel';const o=O(id);if(!o)return{ok:false,msg:'Das gibt es hier nicht.'};
  const u=upInfo(o);if(!u){const m=o.state!=='ok'?`${title(o)} muss erst repariert werden.`:S.obj[id]&&maxSt(o)&&S.obj[id].stars>=maxSt(o)?'Das ist schon voll ausgebaut.':'Hier gibt es nichts auszubauen.';toast(m);return{ok:false,msg:m}}
  if(u.busy){toast(u.why+'.');return{ok:false,msg:u.why+'.'}}
  if(S.tut&&!ADMIN&&!los&&!tutDarf(o.type,'ausbau')){toast(tutHilfe());return{ok:false,msg:tutHilfe()}}
  if(!u.can){if(u.voll){toast(u.voll);return{ok:false,msg:u.voll}}if(u.kosten){toast(u.why+'.');return{ok:false,msg:u.why+'.'}}const r=u.reqs.find(x=>!x.done),m=r?'Noch nicht ganz: '+r.label+'.':u.why+'.';toast(m);return{ok:false,msg:m}}
  if(!los){const fail=m=>{toast(m);return{ok:false,msg:m}};if(G.queue.some(j=>j.id===id))return fail('Das steht schon in der Warteschlange.');if(G.queue.length>=QMAX)return fail('Deine Warteschlange ist voll – höchstens 5 Aufgaben auf einmal.');
   G.queue.push(mkJob(id,{key:'ausbau',icon:'hammer',label:title(o)+' ausbauen',kind:'ausbau',anim:'bauen',sec:DATA.repairSec},{}));emit('queue');refresh(id,true);run();return{ok:true,wartet:true}}
  S.coins-=u.cost;take(u.items);const s=S.obj[id],t=now();if(TY(o).kind==='tier')tierTick(o,t);if((TY(o).kind==='ofen'||TY(o).kind==='muehle')&&s.rec&&s.end>t)s.rest=s.end-t;s.up=s.stars+1;s.ub=t;s.ue=ADMIN?t+5e6:t+u.time*1000;if(ADMIN)ADM_UP[id]=Date.now()+ADM_BAU;const wa=bauWarte(o);emit('ausbau',{id,wartet:wa});
  count('ausbau',1);emit('coins');emit('inv');markDirty();
  toast(wa&&!ADMIN?kommenBau(o,u.time):ADMIN?`${title(o)} wird ausgebaut …`:`${title(o)} wird ausgebaut – fertig in ${fmt(u.time)} (${u.effect}).`);
  refresh(id,false);save();return{ok:true,stars:s.stars,toStars:s.up,time:u.time}}

 /* ---------- SHOP & PLATZIEREN ---------- */
 const ownedOf=key=>{let n=0;for(const o of OBJS)if(o.movable&&o.key===key)n++;return n};
 const priceOf=it=>{const n=ownedOf(it.key);return it.wachs?Math.round(it.price*Math.pow(it.wachs,n)/5)*5:it.price+(it.step||0)*n};
 const shopIcon=it=>it.crop||(DATA.types[it.type]&&DATA.types[it.type].item)||it.key;
 function shopEntry(it){if(it.stall)return viehEntry(it);if(it.zeug)return zeugEntry(it);const owned=ownedOf(it.key),max=maxOf(it,Math.max(S.lv,it.lv)),price=priceOf(it),f=footOf(it.type,0),lvLock=S.lv<it.lv,full=!lvLock&&owned>=max,zeit=!!it.sea&&!ADMIN&&CORE.time().season!==it.sea;   // Deko-Sets gibt es nur in ihrer Jahreszeit, im Testhof immer
  let why=null;if(lvLock)why='Ab Level '+it.lv;else if(zeit)why='Gibt es im '+it.seaName;else if(full){const nx=it.max.find(([l,n])=>l>S.lv&&n>owned);why=`Höchstzahl erreicht (${owned}/${max})`+(nx?` – mehr ab Level ${nx[0]}`:'')}
  const e={key:it.key,type:it.type,name:it.name,price,time:ADMIN?0:it.time||0,lv:it.lv,owned,max,locked:lvLock||full||zeit,why,afford:S.coins>=price,w:f.w,d:f.d,h:f.h,desc:it.desc,icon:shopIcon(it),xp:it.xp||0,sea:it.sea||null,seaName:it.seaName||null};
  if(it.crop)e.crop=it.crop;if(!e.locked&&it.time&&!SELBST[it.type]){const v=bauVoll();if(v){e.voll=v.msg;e.why=v.why;e.can=false}}return e}
 // WERKZEUG, HOLZ, STEINE: Heinz verkauft jeden Spieltag nur ein paar Stück
 const kaufTag=()=>{const w=S.wild,d=CORE.time().dayIndex;if(!w)return{};if(!w.kauf||w.kauf.d!==d)w.kauf={d,n:{}};return w.kauf.n};
 // Werkzeug: höchstens zeugTag Stück je echtem Tag, alle Sorten zusammen
 const echtTag=()=>{const w=S.wild,d=new Date().toDateString();if(!w)return{d,n:0};if(!w.echt||w.echt.d!==d)w.echt={d,n:0};return w.echt};
 function zeugEntry(it){const lvLock=S.lv<it.lv,jeTag=!it.ware&&DATA.wild.zeugTag,max=jeTag||maxRoh(it,Math.max(S.lv,it.lv)),da=jeTag?echtTag().n:kaufTag()[it.key]||0,voll=!lvLock&&da>=max,platz=free()<(it.ware?it.n:1);
  return{key:it.key,type:'zeug',zeug:true,name:it.name,price:it.price,time:0,lv:it.lv,owned:da,max,habe:it.ware?have(it.ware):zeugN(it.zeug),echt:!!jeTag,locked:lvLock||voll,why:lvLock?'Ab Level '+it.lv:voll?(jeTag?'Morgen gibt es wieder welche':'Heute ausverkauft'):platz?'Dafür ist in der Scheune kein Platz':null,can:!platz,afford:S.coins>=it.price,w:1,d:1,h:1,desc:it.desc,icon:it.ware||it.zeug,xp:0}}
 function buyZeug(key){if(!S||!S.wild)return{ok:false,msg:'Das gibt es hier nicht.'};const it=SHOP[key];if(!it||!it.zeug)return{ok:false,msg:'Das gibt es im Laden nicht.'};const e=zeugEntry(it);
  if(e.why)return{ok:false,msg:e.why+'.'};if(S.coins<it.price)return{ok:false,msg:`Dafür fehlen dir ${it.price-S.coins} Taler.`};if(e.echt)echtTag().n++;else{const n=kaufTag();n[key]=(n[key]||0)+1}S.coins-=it.price;
  if(it.ware){give({[it.ware]:it.n});emit('inv')}else zeugDazu(it.zeug,1);count('werkzeug',1);emit('coins');toast(it.name+' gekauft!',it.ware||it.zeug);markDirty();save();return{ok:true}}
 // TIERE: werden einzeln gekauft und ziehen in einen Stall mit freiem Platz
 const teichZu=o=>o.type==='ententeich'&&TEICH.zu(),staelle=it=>OBJS.filter(o=>o.type===it.stall&&o.state==='ok'&&!teichZu(o)),viehOf=it=>OBJS.reduce((n,o)=>n+(o.type===it.stall?tierN(o):0),0),viehItem=type=>{for(const k in SHOP)if(SHOP[k].stall===type)return SHOP[k];return null};
 function viehEntry(it){const L=staelle(it),da=viehOf(it),pl=L.reduce((n,o)=>n+tierPl(o),0),frei=L.some(o=>tierN(o)<tierPl(o)),price=it.price+it.step*da,T=DATA.types[it.stall],lvLock=S.lv<it.lv,bau=OBJS.some(o=>o.type===it.stall&&o.state==='bau');
  const why=lvLock?'Ab Level '+it.lv:!L.length?(bau?`${T.name} wird noch gebaut`:it.stall==='ententeich'?(OBJ.bruecke&&OBJ.bruecke.state!=='ok'?'Erst die Brücke reparieren':'Erst den Ententeich herrichten'):`Erst ${T.name} kaufen`):!frei?it.stall==='ententeich'?'Kein Platz mehr – Entenhaus ausbauen':'Kein Platz mehr – Stall ausbauen':null;
  return{key:it.key,type:'vieh',stall:it.stall,vieh:true,name:it.name,price,time:0,lv:it.lv,owned:da,max:pl,locked:!!why,why,afford:S.coins>=price,w:1,d:1,h:1,desc:it.desc,icon:DATA.types[it.stall].item||it.key,xp:it.xp||0}}
 function buyTier(key,id){if(!S)return{ok:false,msg:'Einen Moment noch …'};const it=SHOP[key];if(!it||!it.stall)return{ok:false,msg:'Das gibt es im Laden nicht.'};const e=viehEntry(it);
  let o=id?O(id):null;if(o&&(o.type!==it.stall||o.state!=='ok'||teichZu(o)))o=null;if(!o)o=staelle(it).find(q=>tierN(q)<tierPl(q));
  if(S.lv<it.lv||!o)return{ok:false,msg:e.why||'Dafür fehlt ein Stall.'};if(tierN(o)>=tierPl(o))return{ok:false,msg:'In diesem Stall ist kein Platz mehr. Bau ihn aus.'};
  if(S.coins<e.price)return{ok:false,msg:`Dafür fehlen dir ${e.price-S.coins} Taler.`};
  const s=S.obj[o.id];S.coins-=e.price;if(!s.tiere){s.acc=0;s.ready=0;s.last=now()}s.tiere=tierN(o)+1;count('tierkauf',1);emit('coins');float(o.id,'+1 '+it.name,'herz');toast(`${it.name} ist eingezogen: ${TY(o).name}, ${s.tiere} von ${tierPl(o)} Plätzen belegt.`);addXp(it.xp||0,o.id);refresh(o.id,false);markDirty();save();return{ok:true,id:o.id,tiere:s.tiere}}
 // Heinz’ Hofladen: bezahlen, mitnehmen, fertig. Jede Ware gibt es am Tag nur einmal
 function heinzKauf(i){const W=S&&HEINZB.an()?HEINZB.ware():null,w=W&&W[i];if(!w)return{ok:false,msg:'Das gibt es hier nicht.'};if(w.weg)return{ok:false,msg:'Das hast du heute schon mitgenommen.'};if(S.coins<w.p)return{ok:false,msg:`Dafür fehlen dir ${w.p-S.coins} Taler.`};if(free()<w.n)return{ok:false,msg:'Deine Scheune ist voll. Mach erst etwas Platz.'};S.coins-=w.p;w.weg=1;if(w.z)zeugDazu(w.z,w.n);else give({[w.k]:w.n});emit('coins');emit('inv');markDirty();save();return{ok:true,msg:`${w.n} × ${w.z?w.name:DATA.items[w.k][w.n>1?'many':'one']} mitgenommen.`}}
 function shop(){if(!S)return[];return DATA.shop.map(c=>({cat:c.cat,name:c.name,items:c.items.map(shopEntry)}))}
 function typeOfKey(k){const o=O(k);if(o)return o.type;const it=SHOP[k];return it?it.type:null}
 function footprint(k,rot){const t=typeOfKey(k);if(!t)return null;const o=O(k);return footOf(t,rot==null&&o?o.rot:ROT(rot))}
 const inRect=(px,pz,x,z,w,d)=>Math.abs(px-x)<w/2&&Math.abs(pz-z)<d/2;
 function inZone(area,x,z){for(const b of LAYOUT.buildZone)if(b.area===area&&x>=b.x0&&x<=b.x1&&z>=b.z0&&z<=b.z1)return true;return false}
 function segDist(px,pz,a,b){const dx=b[0]-a[0],dz=b[1]-a[1],l=dx*dx+dz*dz;let t=l?((px-a[0])*dx+(pz-a[1])*dz)/l:0;t=CORE.clamp(t,0,1);return Math.hypot(px-a[0]-t*dx,pz-a[1]-t*dz)}
 function lineDist(px,pz,pts){let m=1e9;for(let i=1;i<pts.length;i++)m=Math.min(m,segDist(px,pz,pts[i-1],pts[i]));return m}
 // Ersatz-Prüfung des Bodens, solange WORLD.buildable fehlt: Wege, Straße, Bach, feste LAYOUT-Deko
 function groundWhy(area,x,z){
  for(const p of LAYOUT.paths)if(p.area===area&&lineDist(x,z,p.pts)<p.w/2+.15)return p.kind==='hofplatz'?'Das ist der Hofplatz.':'Da verläuft ein Pättken.';
  const R=LAYOUT.road;if(R.area===area&&Math.abs(z-R.z)<R.w/2+.3)return'Das ist die Straße.';
  const B=LAYOUT.brook;if(B.area===area&&lineDist(x,z,B.pts)<B.w/2+.8)return'Das ist zu nah am Bach.';
  for(const d of LAYOUT.deco)if(d.area===area&&Math.hypot(d.x-x,d.z-z)<1.4)return'Da steht schon etwas.';
  return null}
 function canPlace(k,x,z,rot){if(!S)return{ok:false,why:'Einen Moment noch …'};
  let type,self=O(k)||null;
  if(self){if(!self.movable)return{ok:false,why:'Das lässt sich nicht verschieben.'};type=self.type}else{const it=SHOP[k];if(!it)return{ok:false,why:'Unbekanntes Objekt.'};type=it.type}
  x=+x;z=+z;if(!isFinite(x)||!isFinite(z))return{ok:false,why:'Ungültige Stelle.'};
  rot=rot==null&&self?self.rot:ROT(rot);
  const area='hof',f=footOf(type,rot),WB=typeof WORLD!=='undefined'&&typeof WORLD.buildable==='function'?WORLD.buildable:null;
  const nx=Math.max(2,Math.ceil(f.w/.5)+1),nz=Math.max(2,Math.ceil(f.d/.5)+1);let im=0;const IW=S.wild&&!ADMIN&&WB&&WORLD.imWeg;   // im = es liegt nur Gerümpel im Weg
  for(let i=0;i<nx;i++)for(let k2=0;k2<nz;k2++){const px=x-f.w/2+.05+(f.w-.1)*i/(nx-1),pz=z-f.d/2+.05+(f.d-.1)*k2/(nz-1);
   if(!inZone(area,px,pz))return{ok:false,why:'Hier ist kein Bauland.'};if(WEGE.fest(px,pz))return{ok:false,why:'Vor der Tür muss ein Weg frei bleiben.'};
   for(const r of LAYOUT.frei)if(r.area===area&&px>r.x0&&px<r.x1&&pz>r.z0&&pz<r.z1)return{ok:false,why:r.why};
   if(WB){let b=true;try{b=WB(area,px,pz)}catch(e){}if(!b){if(!IW||!WORLD.grundFrei(area,px,pz))return{ok:false,why:'Hier kannst du nicht bauen.'};im=1}}
   else{const g=groundWhy(area,px,pz);if(g)return{ok:false,why:g}}}
  const gap=DATA.placeGap;
  for(const o of OBJS){if(o===self||o.area!==area)continue;
   if(Math.abs(o.x-x)<(o.w+f.w)/2+gap&&Math.abs(o.z-z)<(o.d+f.d)/2+gap)return{ok:false,why:`Zu nah an: ${title(o)}.`};
   if(o.stand&&inRect(o.stand[0],o.stand[1],x,z,f.w+.6,f.d+.6))return{ok:false,why:`Das versperrt den Platz vor: ${title(o)}.`}}
  for(const k3 in LAYOUT.spots){const sp=LAYOUT.spots[k3];if(sp.area===area&&inRect(sp.x,sp.z,x,z,f.w+1,f.d+1))return{ok:false,why:'Hier treffen sich die Nachbarn – such dir eine andere Stelle.'}}
  const st=standAt(type,x,z,rot);
  if(st){const b=LAYOUT.areas[area].bounds;if(st[0]<b[0]+1||st[0]>b[1]-1||st[1]<b[2]+1||st[1]>b[3]-1)return{ok:false,why:'Der Platz davor liegt außerhalb.'};
   for(const o of OBJS){if(o===self||o.area!==area)continue;if(inRect(st[0],st[1],o.x,o.z,o.w+.6,o.d+.6))return{ok:false,why:'Der Platz davor ist versperrt.'}}
   const B=LAYOUT.brook;if(lineDist(st[0],st[1],B.pts)<B.w/2+.3)return{ok:false,why:'Der Platz davor liegt im Bach.'};
   if(Math.abs(st[1]-LAYOUT.road.z)<LAYOUT.road.w/2)return{ok:false,why:'Der Platz davor liegt auf der Straße.'};
   try{if(typeof WORLD!=='undefined'&&WORLD.isBlocked&&WORLD.isBlocked(area,st[0],st[1])&&!(self&&inRect(st[0],st[1],self.x,self.z,self.w+.2,self.d+.2))){
    if(!IW||!WORLD.imWeg(st[0],st[1],.5,.5).length)return{ok:false,why:'Der Platz davor ist versperrt.'};im=2}}catch(e){}}
  if(im){const L=WORLD.imWeg(x,z,f.w,f.d);if(st)for(const id of WORLD.imWeg(st[0],st[1],.5,.5))if(!L.includes(id))L.push(id);if(L.length)return{ok:false,im:L,why:imText(L)};return{ok:false,why:'Hier kannst du nicht bauen.'}}
  return{ok:true,why:null}}
 // Was im Weg liegt: Werkzeug je Art, was davon fehlt und ob ein Teil erst später geht
 function imBedarf(L){const z={},r={n:L.length,z,hand:0,fehlt:{},lv:0};for(const id of L){const h=WORLD.hindernis(id);if(!h)continue;if(h.lv>S.lv)r.lv=Math.max(r.lv,h.lv);if(h.zeug)z[h.zeug]=(z[h.zeug]||0)+1;else r.hand++}
  for(const k in z)if(z[k]>zeugN(k))r.fehlt[k]=z[k]-zeugN(k);r.ok=!r.lv&&!Object.keys(r.fehlt).length;return r}
 function imText(L){const b=imBedarf(L);return(L.length===1?'1 Teil liegt':L.length+' Teile liegen')+' im Weg'+(b.lv?` – eins davon geht erst ab Level ${b.lv}`:'')+'.'}
 // Nächste gültige Stelle (1-m-Raster) um x,z – für „Kaufen startet in der Bildmitte“
 function findSpot(k,x,z,rot){if(!S)return null;const c=LAYOUT.areas.hof.cam;x=Math.round(x==null?c[0]:x);z=Math.round(z==null?c[1]+8:z);rot=ROT(rot);const F=footprint(k,0);if(!F)return null;const RO=Math.abs(F.w-F.d)<.2?[rot]:[rot,ROT(rot+1)];   // passt es so nicht, dann vielleicht quer
  for(const ro of RO)for(let r=0;r<=30;r++)for(let dx=-r;dx<=r;dx++)for(let dz=-r;dz<=r;dz++){if(Math.max(Math.abs(dx),Math.abs(dz))!==r)continue;
   if(canPlace(k,x+dx,z+dz,ro).ok)return{x:x+dx,z:z+dz,rot:ro}}
  if(!S.wild||ADMIN||!WORLD.imWeg)return null;let b=null,bw=1e9;   // nichts frei: die Stelle, die am wenigsten Arbeit macht
  for(const ro of RO)for(let r=0;r<=30;r++)for(let dx=-r;dx<=r;dx++)for(let dz=-r;dz<=r;dz++){if(Math.max(Math.abs(dx),Math.abs(dz))!==r||r*.12>=bw)continue;const c=canPlace(k,x+dx,z+dz,ro);if(!c.im)continue;const q=imBedarf(c.im);let w=r*.12+q.hand*.4+(ro!==rot?.5:0);for(const t in q.z)w+=q.z[t];for(const t in q.fehlt)w+=q.fehlt[t]*2.5;if(q.lv)w+=60;
   if(w<bw){bw=w;b={x:x+dx,z:z+dz,rot:ro,im:c.im}}}
  return b}
 function buy(key,x,z,rot){if(!S)return{ok:false,msg:'Einen Moment noch …'};const it=SHOP[key];if(!it)return{ok:false,msg:'Das gibt es im Laden nicht.'};
  if(it.stall)return buyTier(key);
  const e=shopEntry(it);if(e.locked)return{ok:false,msg:e.why};if(e.voll)return{ok:false,msg:e.voll};
  if(S.coins<e.price)return{ok:false,msg:`Dafür fehlen dir ${e.price-S.coins} Taler.`};
  rot=ROT(rot);const c=canPlace(key,x,z,rot);if(!c.ok)return{ok:false,msg:c.why};
  S.coins-=e.price;const id='p'+(S.pseq++),p={id,key,x:r1(+x),z:r1(+z),rot};S.placed.push(p);
  const o=mkPlaced(p),t=now();OBJS.push(o);OBJ[id]=o;const so=S.obj[id]=objInit(o,t,true);so.st='bau';so.bs=ADMIN?t-2000:t;so.be=ADMIN?t-1000:t+(it.time||0)*1000*(fremdEff('buildTime')||1);
  if(key.slice(0,2)==='d_'){so.st='ok';so.bs=so.be=0;count('gebaut',1)}else if(!ADMIN&&it.time)bauWarte(o);   // Deko steht sofort, ohne Baustelle
  syncState(o);refresh(id,true);
  count('kauf',1);emit('coins');emit('objs',{added:[id],removed:[],moved:[]});toast(it.time?wartetBau(id)?kommenBau(o,it.time):`${it.name}: Der Bau läuft, fertig in ${fmt(it.time)}.`:`${it.name} aufgestellt!`);const zahl=S.placed.filter(q=>q.key===key).length,M=S.meist||(S.meist={});if(zahl>(M[key]||0)){M[key]=zahl;addXp(it.xp||0,id)}   // abbauen und neu kaufen bringt keine Erfahrung
  if(it.sea)dekoSet();
  markDirty();save();return{ok:true,msg:`${it.name} aufgestellt`,id}}
 const aufHof=(k,t)=>{const p=npcPlan(k,t);return!!p&&(p.area||'hof')==='hof'&&p.act!=='weg'};
 // Deko-Set vollständig: gleich kommt ein Nachbar gucken, später ab und zu wieder. DG = wer gerade guckt
 let DG=null,dgNext=0;
 function dekoSet(){const hat=S.dekoSets||(S.dekoSets={});for(const s of DEKO.neuFertig(S.placed.map(p=>p.key),hat)){hat[s]=1;toast(DEKO.SETS[s]+(s==='fruehling'?'s':'')+'-Set ist vollständig!');dekoGast(now(),s)}}
 // Wer guckt: jemand, der sowieso gerade auf dem Hof ist oder seine Kiste abholt. Nur beim frisch vollen Set kommt extra einer
 const dgPlan=(id,text,o,t)=>{const F=DATA.foot[o.key],a=F[0]/2+.75,b=F[1]/2+.45,r=o.rot||0,x=r1(o.x+[-a,b,a,-b][r]),z=r1(o.z+[b,a,-b,-a][r]);return{id,text,ort:o.id,da:0,bis:t+150000,plan:{area:o.area,x,z,face:Math.atan2(o.x-x,o.z-z),act:'gucken',schau:[o.x,o.z],label:'Guckt sich deinen Schneemann an',spot:null,from:0}}};
 function dekoGast(t,set,wer){if(DG&&DG.komm){kommTick(t);return}if(!S||!DG&&!S.dekoSets&&!S.sm||wer&&!DEKO.SPRUCH[wer])return;
  if(DG){const o=OBJ[DG.ort],q=npcXZ(DG.id);if(sOpen)DG.bis=Math.max(DG.bis,t+60000);if(!o||t>DG.bis)DG=null;else if(!DG.da&&q&&Math.hypot(q[0]-DG.plan.x,q[1]-DG.plan.z)<1.6){DG.da=t;DG.bis=t+lesen(DG.text)+4500}}
  schneeWort(t);if(DG||!set&&!wer&&AB||!set&&t<dgNext&&!(S.sm&&S.sm.ph==='fertig'))return;if(!dgNext&&!set){dgNext=t+10*60000;return}
  const h=CORE.time(t).h;if(h<8||h>=19||G.queue.length>3)return;
  const hier=k=>aufHof(k,t);
  if(!set&&!wer){const g=SCHNEEMANN.gast(Object.keys(DEKO.SPRUCH).filter(k=>S.npc[k]&&kennt(k)&&hier(k)));if(g&&g[2]&&OBJ[g[2]]){const o=OBJ[g[2]];g[3]();DG=dgPlan(g[0],g[1],o,t);markDirty();return}}
  const L=(set?[set]:Object.keys(DEKO.SETS)).filter(s=>DEKO.IDX[s].every(k=>OBJS.some(o=>o.key===k)));if(!L.length){dgNext=t+600000;return}   // etwa jeden zweiten Spieltag
  const s=L[Math.floor(Math.random()*L.length)],D=S.dekoWer||(S.dekoWer={}),da0=wer?[wer]:Object.keys(DEKO.SPRUCH).filter(k=>S.npc[k]&&kennt(k)&&k!==D.zuletzt),nah=da0.filter(hier),da=wer?da0:nah.length||!set?nah:da0,w=da[Math.floor(Math.random()*da.length)];if(!w){dgNext=t+60000;return}   // nie zweimal hintereinander derselbe
  const jahr=CORE.time(t).season,zk=w+(s===jahr?s:'immer'),[text,stueck]=DEKO.spruch(w,s,jahr,D[zk]);
  // Er stellt sich zu dem Stück, über das er redet
  const A=OBJS.filter(o=>stueck?o.key===stueck:DEKO.IDX[s].includes(o.key)),o=A[Math.floor(Math.random()*A.length)];if(!o)return;
  const F=DATA.foot[o.key],a=F[0]/2+.75,b=F[1]/2+.45,r=o.rot||0,x=r1(o.x+[-a,b,a,-b][r]),z=r1(o.z+[b,a,-b,-a][r]);   // schräg daneben, damit man das Stück sieht
  dgNext=t+(40+Math.random()*30)*60000;D[zk]=(D[zk]||0)+1;D.zuletzt=w;markDirty();
  DG={id:w,text,ort:o.id,da:0,bis:t+150000,plan:{area:o.area,x,z,face:Math.atan2(o.x-x,o.z-z),act:'gucken',schau:[o.x,o.z],label:'Guckt sich deine Deko an',spot:null,from:0}}}
 // Schneemann: Beim ersten Wechsel der Jahreszeit erklärt eine kurze Meldung, was mit ihm passiert
 function schneeWort(t){const w=CORE.time(t).season==='winter'?1:0,da=OBJS.some(o=>o.key==='d_schneemann'),M=S.schneeM||(S.schneeM={});if(!da){M.w=null;return}if(M.w==null){M.w=w;return}if(M.w===w)return;M.w=w;if(!w)for(const o of OBJS)if(o.key==='d_schneemann')SCHNEEMANN.schmelzA(o);if(M['s'+w])return;M['s'+w]=1;
  toast(w?'Es ist Winter: Aus dem Strohmann ist wieder ein Schneemann geworden.':'Der Schneemann ist geschmolzen. Mit Hut und Schal steht dort jetzt ein Strohmann.');markDirty()}
 /* Heinz kommt zu dir: Er läuft von dort, wo er gerade ist, den ganzen Weg her und taucht nicht einfach neben dir auf (Bastian, 26.12.2026). Läufst du weiter, geht er dir nach.
    Ist er da und du hast nichts zu tun, geht es mit fn weiter. Arbeitest du gerade, sagt er satz im Vorbeigehen als Sprechblase */
 function kommZiel(){const a=apos(),q=npcXZ('heinz')||[a.x+4,a.z],d=Math.hypot(q[0]-a.x,q[1]-a.z)||1;DG.a=[a.x,a.z];const x=r1(a.x+(q[0]-a.x)/d*1.9),z=r1(a.z+(q[1]-a.z)/d*1.9);DG.plan={area:'hof',x,z,face:Math.atan2(a.x-x,a.z-z),act:'gucken',schau:[a.x,a.z],label:DG.label,spot:null,from:0,tempo:1.65}}
 function komm(fn,label,satz){if(typeof CHARS==='undefined'||!CHARS.npcPos||!apos()){fn();return}const t=now();DG={id:'heinz',komm:fn,label,satz,text:'',da:0,bis:t+150000};kommZiel()}
 function kommTick(t){const a=apos(),q=npcXZ('heinz');if(t>DG.bis){DG=null;return}if(DG.da||!a||WORLD.area!=='hof')return;if(Math.hypot(a.x-DG.a[0],a.z-DG.a[1])>3)kommZiel();
  if(!q||Math.hypot(q[0]-a.x,q[1]-a.z)>4.2){DG.nah=0;return}
  if(sOpen||G.warten||typeof UI!=='undefined'&&UI.filmFrei&&!UI.filmFrei()){DG.nah=0;DG.bis=Math.max(DG.bis,t+40000);return}   // du hast gerade etwas offen: Er wartet
  if(!G.queue.length){const f=DG.komm;DG=null;f();return}
  DG.nah=DG.nah||t;if(DG.satz&&t>DG.nah+2500){DG.text=DG.satz;DG.da=t;DG.bis=t+lesen(DG.satz)+1500}}
 // Eine Sprechblase bleibt nur so lange stehen, wie man zum Lesen braucht (Bastian, 26.12.2026: „müssen auch nicht ewig angezeigt werden“)
 const lesen=s=>Math.max(3000,Math.min(6500,1700+48*String(s).length));
 // Ein Nachbar sagt im Vorbeigehen etwas
 let NS=null;function nachbarSagt(id,text){if(!S||sOpen||sagt()||typeof UI!=='undefined'&&UI.filmFrei&&!UI.filmFrei())return false;NS={id,text,bis:now()+lesen(text)};return true}
 const sagt=()=>DG&&DG.da&&now()<DG.da+lesen(DG.text)?{id:DG.id,text:DG.text}:AB&&AB.sag&&now()<AB.sag.bis?{id:AB.id,text:AB.sag.text}:NS&&now()<NS.bis?{id:NS.id,text:NS.text}:null;
 // Der selbst gebaute Schneemann steht als Deko-Stück auf dem Hof (schneemann.js)
 function smStell(x,z,key='d_mein'){const c=canPlace(key,x,z,0);if(!c.ok)return null;const id='p'+(S.pseq++),p={id,key,x:r1(x),z:r1(z),rot:0};S.placed.push(p);const o=mkPlaced(p);OBJS.push(o);OBJ[id]=o;const so=S.obj[id]=objInit(o,now(),true);so.st='ok';so.bs=so.be=0;syncState(o);refresh(id,true);emit('objs',{added:[id],removed:[],moved:[]});markDirty();return id}
 const smNeu=()=>emit('objs',{added:[],removed:[],moved:[]}),smRaus=id=>{const o=O(id);if(o)wegObj(o)},datum=d=>{const t=CORE.time(CORE.now()+(d-CORE.time().dayIndex)*1440000);return t.dayOfMonth?t.dayOfMonth+'. '+t.monthName:String(t.dateLabel||t.label||'').replace(/^[^,]*, /,'')};
 function move(id,x,z,rot){if(!S)return{ok:false,msg:'Einen Moment noch …'};const o=O(id);if(!o)return{ok:false,msg:'Das gibt es nicht.'};
  if(!o.movable)return{ok:false,msg:'Das lässt sich nicht verschieben.'};
  if(G.queue.some(j=>j.id===id))return{ok:false,msg:'Warte kurz – dort wird gerade gearbeitet.'};
  rot=rot==null?o.rot:ROT(rot);const c=canPlace(id,x,z,rot);if(!c.ok)return{ok:false,msg:c.why};
  const p=S.placed.find(q=>q.id===id),f=footOf(o.type,rot);p.x=o.x=r1(+x);p.z=o.z=r1(+z);p.rot=o.rot=rot;o.w=f.w;o.d=f.d;o.stand=standAt(o.type,o.x,o.z,rot);
  emit('objs',{added:[],removed:[],moved:[id]});refresh(id,true);markDirty();save();return{ok:true,msg:'Verschoben'}}
 // Entfernen (gibt die Hälfte des Grundpreises zurück); Startfelder zählen wie gekaufte
 // Abbauen gibt es nur im Testhof. Im normalen Spiel lassen sich nur Deko-Stücke wieder verkaufen
 const canRemove=id=>{const o=O(id);return!!(o&&o.movable&&(ADMIN||TY(o).kind==='deko'))};
 // Objekt ohne Erstattung vom Hof nehmen
 function wegObj(o){const id=o.id;S.placed=S.placed.filter(q=>q.id!==id);delete S.obj[id];OBJS.splice(OBJS.indexOf(o),1);delete OBJ[id];delete views[id];delete marks[id];emit('objs',{added:[],removed:[id],moved:[]})}
 /* Blitz in einen Obstbaum: Er trägt nicht mehr, bis er gefällt ist */
 const blitzBar=id=>{const o=O(id);return!!(o&&/^(apfel|kirsche|hasel)$/.test(o.type)&&o.movable&&o.state==='ok'&&!S.obj[id].tot&&!G.queue.some(j=>j.id===id))};
 function blitzBaum(id){if(!S||!blitzBar(id))return false;S.obj[id].tot=now();S.blitz={id,t:now()};count('blitz_'+(O(id).type==='hasel'?'strauch':'baum'),1);refresh(id,false);markDirty();save();return true}
 function remove(id){if(!S)return{ok:false};const o=O(id);if(o&&!canRemove(id))return{ok:false,msg:'Gebäude lassen sich nicht abbauen, nur verschieben.'};if(!o||!o.movable)return{ok:false,msg:'Das lässt sich nicht entfernen.'};
  if(G.queue.some(j=>j.id===id))return{ok:false,msg:'Warte kurz – dort wird gerade gearbeitet.'};
  const it=SHOP[o.key],back=Math.floor((it?it.price:0)/2);
  {const M=S.meist||(S.meist={}),n=S.placed.filter(q=>q.key===o.key).length;if(n>(M[o.key]||0))M[o.key]=n}S.placed=S.placed.filter(q=>q.id!==id);delete S.obj[id];OBJS.splice(OBJS.indexOf(o),1);delete OBJ[id];delete views[id];delete marks[id];
  S.coins+=back;emit('coins');emit('objs',{added:[],removed:[id],moved:[]});markDirty();save();return{ok:true,msg:back?`Abgebaut – ${back} Taler zurück`:'Abgebaut',coins:back}}

 /* ---------- AUFTRÄGE ---------- */
 // Ware ist „verfügbar“, wenn es eine fertige, freigeschaltete Quelle gibt (Feld, Stall, Baum, Wald, Steg, Backhaus mit Rezept)
 const fischArt=k=>(DATA.fische||[]).some(f=>f.k===k);
 // Feldfrucht: Es zählt, ob man sie jetzt säen kann, nicht ob gerade ein Feld davon steht (ein verwelktes zählt also nicht mehr).
 // Für Speisen reicht auch ein Vorrat in der Scheune, darum gibt es Kartoffelgerichte auch im Winter
 const frei=k=>S.lv>=DATA.crops[k].lv,zutatOk=k=>srcOk(k)||!!DATA.crops[k]&&frei(k)&&have(k)>=5;
 function srcOk(k){if(DATA.crops[k])return frei(k)&&wannOk(k,now());if(MUEHLE.an()&&MUEHLE.quelle(k)||HOFK.sorte(k)&&HOFK.quelle(k))return true;for(const o of OBJS){if(o.state!=='ok'||locked(o)||S.obj[o.id].tot||ruht(o,now()))continue;const T=TY(o);
   if((T.kind==='grow'||T.kind==='tier'&&tierN(o)>0)&&itemOf(o)===k)return true;if(o.type==='ententeich'&&!teichZu(o)&&(k==='entenei'&&tierN(o)&&CORE.time().season!=='winter'||k==='schilf'&&TEICH.mausZeit()||k==='federn'&&S.inv.federn>0))return true;if(T.kind==='angel'&&(k==='fisch'||FISCHEREI.an()&&fischArt(k)&&FISCHEREI.saison(k)))return true}
  for(const r in DATA.recipes){const R=DATA.recipes[r];if(R.item===k&&!R.hk&&rezOk(R)&&(!R.project||projDone(R.project))&&Object.keys(R.in).every(zutatOk))return true}
  return false}
 // Rezepte hängen an der Stufe des Backhauses (st) und am Level. Ein zweites Backhaus fängt wieder bei Stufe 1 an
 const rezOk=R=>S.lv>=R.lv&&OBJS.some(o=>o.type==='ofen'&&okState(o)&&(!R.st||S.obj[o.id].stars>=R.st));
 // Außerhalb ihrer Jahreszeit steht eine Feldfrucht nur auf dem Zettel, wenn genug davon in der Scheune liegt
 const avail=k=>S.lv>=(DATA.orderMinLv[k]||1)&&(srcOk(k)||!!DATA.crops[k]&&zutatOk(k));
 function genOrder(slot){if(S.tut&&!ADMIN){const a=STORY.anfang.auftrag;if(slot!==0||S.stats.auftrag>0)return null;const r=makeOrder(S,0,a.from,{...a.items});if(a.taler)r.coins=a.taler;return r}const busy=new Set(S.orders.filter(r=>r&&r.from).map(r=>r.from));
  const mix=NPCIDS().filter(id=>ADMIN||!S.wild||id==='aenne'||kennt(id)).sort(()=>Math.random()-.5),fams=mix.filter(id=>!busy.has(id)).concat(mix.filter(id=>busy.has(id)));   // erst Nachbarn ohne Zettel, sonst hängt jemand einen zweiten auf
  return neuAuftrag(slot,fams)}
 /* Größe passt zum Level, keine Ware hängt doppelt am Brett, mindestens ein Zettel geht mit Feldfrüchten oder Vorrat.
    Große Zettel zahlen mehr, ab und zu liegt ein Werkzeug dabei. Goldener Zettel: Regeln in DATA.auftrag.gold, S.gz = Lieferungen seit dem letzten */
 /* Feldfrüchte außerhalb ihrer Jahreszeit stehen nur ab und zu auf einem Zettel, nur wenn noch genug davon in der Scheune liegt, und bringen ein Viertel mehr:
    So lohnt sich ein Vorrat, und kein Zettel hängt fest, weil gerade nichts davon wächst */
 const gebackt=k=>!!DATA.recipes[k]||!!HOFK.sorte(k),frucht=k=>!!DATA.crops[k];
 function neuAuftrag(slot,fams){const A=DATA.auftrag,da=S.orders.filter((r,i)=>r&&r.from&&i!==slot),hat=new Set(da.flatMap(r=>Object.keys(r.items))),leicht=da.some(r=>Object.keys(r.items).every(k=>frucht(k)||have(k)>=r.items[k]));
  const go=A.gold,gz=S.gz||0,weg=(S.orders[slot]||{}).weg,wi=A.winter&&S.lv>=A.winter.ab&&CORE.time().season==='winter',gold=S.lv>=go.ab&&!da.some(r=>r.gold)&&(Math.random()<(go.chance+go.plus*gz)*(weg?go.weg:1)||!weg&&gz>=go.spaet),q=Math.random(),art=gold?'gross':(S.lv<3||q<.35)&&!wi?'klein':S.lv<6||q<.78?'normal':'gross';
  for(const streng of[true,false])for(const f of fams){const ow=DATA.orderWants[f]||{},w={};for(const k in ow)if((avail(k)||k==='hausrezept'&&have(k)>0)&&(k!=='hausrezept'||REZEPT.zettel(hat.has(k)))&&(!streng||!hat.has(k)&&(leicht||frucht(k)||have(k)>=6)))w[k]=ow[k]*(frucht(k)?(wannOk(k,now())?1:have(k)>=5?.35:0):gebackt(k)?wi?A.winter.back*((HOFK.sorte(k)||{}).haus==='hofkueche'?1.5:1)/* im Winter wollen alle etwas Warmes */:1.1:FISCHEREI.an()&&fischArt(k)&&!da.some(r=>Object.keys(r.items).some(fischArt))?2.6:1.3)*(hat.has(k)?.15:1);
   for(const k in w)if(!w[k])delete w[k];if(!Object.keys(w).length||wi&&streng&&Object.keys(w).length<2)continue;const n=Math.min(Object.keys(w).length,A[art].waren),items={};let back=0;
   while(Object.keys(items).length<n&&Object.keys(w).length){const k=pickW(w);delete w[k];if(gebackt(k)&&back>=(gold?2:A.backArten?A.backArten(art,S.lv):1))continue;const m=DATA.orderQty[k]||[1,3],g=gebackt(k);if(g)back++;items[k]=g?DATA.einzeln&&DATA.einzeln[k]?1:rnd(1,A.back(S.lv)):m[1]===1?1:Math.max(1,Math.round(rnd(m[0],m[1])*A.menge(S.lv)*(n===1?1.25:1)));if(frucht(k)&&!wannOk(k,now()))items[k]=Math.min(items[k],have(k))}
   const r=makeOrder(S,slot,f,items),fa=(n<A[art].waren&&!gold?1:A[art].f)*(Object.keys(items).some(FISCHEREI.seltenAuf)?1.4:1);r.coins=Math.round(r.coins*fa*(gold?A.gold.f:1)*(Object.keys(items).some(k=>frucht(k)&&!wannOk(k,now()))?1.25:1));r.xp=Math.round(r.xp*fa*(gold?1.5:1));if(gold){S.gz=0;r.gold=1;{const G0=go.schatz.filter(g=>S.lv>=g.lv&&(g.zeug?S.wild||ADMIN:!(S.wild||ADMIN)));let q=Math.random()*G0.reduce((a,g)=>a+g.w,0);const g=G0.find(g=>(q-=g.w)<0)||G0[0];r.zeug=g.zeug||g.ware;r.zeugN=g.n;return r}}if(!S.wild)return r;
   const Z=Object.keys(DATA.zeug).filter(z=>zeugKennt(z)&&zeugN(z)<DATA.wild.zeugVoll);if(Z.length&&Math.random()<A.zeug+(f==='heinz'?.15:0))r.zeug=Z.sort((a,b)=>zeugN(a)-zeugN(b))[0];return r}
  return null}
 // Das Auftragsbrett bestimmt, wie viele Zettel hängen: Ruine keine, dann 2 bis 6 je Stufe. Die ersten Zettel sind fest vorgegeben
 function ordersN(s){const a=s.obj.brett;return a&&a.st==='ok'?DATA.types.brett.auftraege[Math.min(5,a.stars||1)-1]:0}
 function brettSync(s,t){const n=ordersN(s);let ch=s.orders.length!==n;if(s.orders.length>n)s.orders.length=n;
  for(let i=0;i<n;i++)if(!s.orders[i]){const f=!s.erste&&!s.tut&&DATA.orderFirst[i];s.orders[i]=f&&S===s?makeOrder(s,i,f.from,Object.assign({},f.items)):{slot:i,wait:t};ch=true}
  if(n&&S===s)s.erste=1;return ch}
 // Neue Jahreszeit: Zettel, die man jetzt monatelang nicht mehr erfüllen kann (Schilf im Frühling, Enteneier im Winter), werden sofort gegen neue getauscht
 function ordersJahr(t){const j=CORE.time(t).season;if(S.oj===j||S.tut)return false;S.oj=j;let ch=false;S.orders.forEach((r,i)=>{if(r&&r.from&&Object.keys(r.items).some(k=>have(k)<r.items[k]&&!srcOk(k))){S.orders[i]={slot:i,wait:t};ch=true}});return ch}
 function ordersTick(t,quiet){let ch=brettSync(S,t);if(ordersJahr(t))ch=true;
  for(let i=0;i<S.orders.length;i++){const r=S.orders[i];if(r&&!r.from&&t>=(r.wait||0)){const n=genOrder(i);if(n){S.orders[i]=n;ch=true}}}
  if(ch&&!quiet){emit('orders');emit('npcs')}}
 function orders(){if(!S)return[];const t=now();return S.orders.map((r,i)=>{
  if(!r||!r.from){const sec=Math.max(0,((r&&r.wait)||t)-t)/1000;return{id:'w'+i,slot:i,wait:true,gem:sec>1&&!S.tut?gemZeit(sec):0,in:Math.ceil(sec),text:sec>0?'Ein neuer Auftrag in '+fmt(sec):'Gleich kommt ein neuer Auftrag'}}
  const n=NPC(r.from),its=Object.keys(r.items).map(k=>({item:k,name:I(k).name,need:r.items[k],have:have(k),ok:have(k)>=r.items[k]}));
  return{id:r.id,slot:i,wait:false,from:r.from,who:n.name,family:n.family,note:r.note,items:its,coins:r.coins,mehr:schneeTaler(r),stern:meiTaler(r),xp:r.xp,gold:!!r.gold,gems:r.gems||0,zeug:r.zeug||null,zeugN:r.zeugN||1,can:its.every(x=>x.ok)}})}
 function deliver(oid){if(!S)return{ok:false};const i=S.orders.findIndex(r=>r&&r.id===oid);if(i<0)return{ok:false,msg:'Diesen Auftrag gibt es nicht mehr.'};
  const r=S.orders[i],m=missing(r.items);if(m){const msg='Dir fehlen noch '+list(m)+'.';toast(msg);return{ok:false,msg}}
  const mehr=schneeTaler(r)+meiTaler(r);if(mehr)r.coins+=mehr;take(r.items);if(r.items.hausrezept)REZEPT.verkauft('hausrezept',r.items.hausrezept);S.coins+=r.coins;
  S.orders[i]={slot:i,wait:now()};
  float('brett','+'+r.coins,'taler');if(!r.gold)S.gz=(S.gz||0)+1;if(r.zeug){if(DATA.items[r.zeug])give({[r.zeug]:r.zeugN||1});else zeugDazu(r.zeug,r.zeugN||1);const b=OBJ.brett;emit('float',{x:b.x+.9,y:2.6,z:b.z,text:'+'+(r.zeugN||1),icon:r.zeug})}if(r.gold)count('gold',1);if(r.gems){gems();S.gems+=r.gems;emit('gems')}
  count('auftrag',1);emit('inv');emit('coins');emit('orders');addXp(r.xp+meiXp(OBJ.brett,r.xp),'brett');meiNeu(OBJ.brett);ordersTick(now(),false);
  const kiste=kisteNeu(r);emit('geliefert',{slot:i,kiste:kiste&&kiste.id});refresh('brett',false);markDirty();save();return{ok:true,coins:r.coins,xp:r.xp}}   // Aufträge geben kein Vertrauen mehr, bis das Thema dran ist (Bastian, 25.12.2026)
 /* ---------- KISTEN ABHOLEN (Testhof, seit 25.12.2026) ----------
    Eine gelieferte Kiste steht auf der Milchbank neben dem Brett (milchbank.js), bis der Nachbar sie selbst abholt. Bezahlt ist sie schon beim Liefern.
    Mancher kommt bald, mancher erst nach ein paar Minuten (auf). Jeder Besuch ist anders: eilig und gleich wieder weg, geradewegs hin und zurück, erst noch gucken (ph: bummel),
    kurz ausruhen, auf seinen Zettel sehen oder mit der Kiste im Arm noch eine Runde drehen. Wer mehrere Kisten hat, kommt mit der Schubkarre und nimmt sie alle mit.
    S.kisten: {id, from, p = Platz 0 bis 5 (erst drei nebeneinander, dann drei darauf). Ist alles voll, geht die Kiste gleich mit dem Nachbarn weg, seit = geliefert, auf = frühestens abholen}. AB = wer gerade abholt.
    ph ohne Karre: deko, bummel, komm, hoch, (bummel mit Kiste,) weg. Mit Karre: hol (geht sie holen), park, dann je Kiste komm, hoch, trag, zuletzt greif, weg. Auftritt: tun.js */
 const KPL=6,FUHRE=4;let AB=null,abNext=0,abAlt=false;
 const kistenAn=()=>(ADMIN||PB&&!S.tut)&&okState(OBJ.brett);
 function kisteNeu(r){if(!kistenAn())return null;const L=S.kisten||(S.kisten=[]);let p=0;while(p<KPL&&L.some(k=>k.p===p))p++;if(p>=KPL)return null;const t=now(),W=(TAGE.KISTE[r.from]||{warte:[40,90]}).warte,k={id:r.id,from:r.from,p,w:{...r.items},seit:t,auf:t+Math.min(180,W[0]+Math.random()*(W[1]-W[0])+(Math.random()<.5?30+Math.random()*90:0))*1000};L.push(k);if(L.length>3){let i=0;for(const q of L)q.auf=Math.min(q.auf,t+(25+15*i++)*1000)}return k}   // höchstens drei echte Minuten (Bastian, 26.12.2026); wird es voll, kommen alle bald
 // Was über der Kiste stand, rutscht nach
 function kisteWeg(kid){const L=S&&S.kisten,i=L?L.findIndex(k=>k.id===kid):-1;if(i<0)return;const[k]=L.splice(i,1);for(const q of L)if(q.p%3===k.p%3&&q.p>k.p)q.p-=3;markDirty()}
 const kistenOrt=p=>{const o=OBJ.brett,M=MILCHBANK,x=o.x+M.X+(p%3-1)*M.REIHE,z=o.z+M.Z+.05;return{x,y:M.DECK+(p/3|0)*.3,z,sx:x+(p%3?.6:-.6),sz:z+.62}};   // Mitte der Kiste und wo man davor steht
 const karreOrt=()=>{const o=OBJ.brett,x=o.x+MILCHBANK.X-.12,z=o.z+MILCHBANK.Z+2.05;return{x,z,hx:x+1.12,hz:z,lz:z-.78}};   // Mitte der abgestellten Karre, Platz an den Griffen, Platz zum Beladen
 // Schnee bleibt auf den Kisten liegen: wenn es schneit nach einer Minute, sonst im Winter nach vier
 const kisteSchnee=k=>CORE.time().season==='winter'&&now()-(k.seit||0)>(CORE.wetter==='schnee'?6e4:24e4);
 const abPlan=(x,z,face,act,label,schau,mehr)=>({area:'hof',x:r1(x),z:r1(z),face,act,label,schau,spot:null,from:0,tempo:AB.karre?.92:AB.eil?1.4:1,...mehr});
 const abWeg=(label,mehr)=>{const id=AB.id,n=NPC(id),d=LAYOUT.spots['tuer_'+id]||LAYOUT.spots[n&&n.home]||LAYOUT.spots.west;return abPlan(d.x,d.z,0,'weg',label,null,{drin:0,...mehr})};
 function abholTick(t){const L=S.kisten;if(!L||!kistenAn())return;if(!abAlt){abAlt=true;for(const k of L.slice())if(t-k.auf>6e5)kisteWeg(k.id)}   // lange weg gewesen: längst abgeholt
  if(AB){if(sOpen)AB.bis=Math.max(AB.bis,t+60000);const k=L.find(q=>q.id===AB.kid),P=AB.ph;
   if(P==='deko'){if(!DG||DG.id!==AB.id)abKomm(k,t);return}
   if(P==='hol'){const q=CHARS.npcPos&&CHARS.npcPos(AB.id);if(!q||q.area&&q.area!=='hof'||t>AB.bis){if(q)AB.karre=0;AB.karre?abPark(t):abKomm(k,t)}return}
   if(P==='bummel'){const q=npcXZ(AB.id);if(!AB.da&&q&&Math.hypot(q[0]-AB.plan.x,q[1]-AB.plan.z)<1.6){AB.da=1;AB.bis=t+(AB.plan.ruht?5+Math.random()*5:9+Math.random()*9)*1000}if(!k&&!AB.oben||t>AB.bis){if(AB.oben){kisteHeim(AB.id);return}if(k&&AB.noch-->0&&bummel(t))return;abKomm(k,t)}return}
   if(P==='weg'){const q=CHARS.npcPos&&CHARS.npcPos(AB.id);if((AB.oben||AB.karre)&&(!q||q.area&&q.area!=='hof')){AB.oben=AB.karre=0;AB.bis=Math.min(AB.bis,t+15000)}if(t>AB.bis){AB=null;abNext=t+15000}return}   // zu Hause abgestellt, erst danach wieder der normale Tag
   if(P==='hoch'||P==='trag'||P==='greif'||P==='fund'){if(t>AB.bis)kisteHeim(AB.id);return}
   if(!k||t>AB.bis){if(k){k.auf=t+90000;if((k.v=(k.v||0)+1)>3)kisteWeg(k.id)}if(AB.drauf)kisteHeim(AB.id);else{AB=null;abNext=t+15000}}return}
  const h=CORE.time(t).h;if(t<abNext||h<7||h>=20||sOpen||G.warten)return;
  const k=L.find(q=>(q.auf<t||aufHof(q.from,t)&&q.auf-t<9e4)&&S.npc[q.from]&&kennt(q.from)&&!(DG&&DG.id===q.from)&&!TAGE.FEST.test((npcPlan(q.from,t)||{}).label||''));if(!k)return;
  const mein=L.filter(q=>q.from===k.from),K=TAGE.KISTE[k.from]||{},alt=Math.min(...mein.map(q=>q.seit||t));AB={id:k.from,kid:k.id,ph:'komm',war:[],spaet:t-alt>15e4,eil:Math.random()<(K.eile||0),l:mein.slice(0,FUHRE).map(q=>q.id),karre:mein.length>1?1:0,drauf:0,noch:0};
  if(AB.karre){if(aufHof(k.from,t)&&CHARS.npcPos&&CHARS.npcPos(k.from)){AB.ph='hol';AB.bis=t+90000;AB.plan=abWeg('Holt erst noch seine Schubkarre'.replace('seine',(NPC(k.from)||{}).frau||/^(aenne|marlies)$/.test(k.from)?'ihre':'seine'))}else abPark(t);return}
  if(AB.eil){abKomm(k,t);return}
  if(dgNext&&t>=dgNext&&Math.random()<.5)dekoGast(t,null,k.from);if(DG&&DG.id===k.from){AB.ph='deko';return}
  AB.noch=Math.random()<.3?1:0;if(h<19&&Math.random()<.5&&bummel(t))return;abKomm(k,t)}
 // Ein Stück über den Hof: am liebsten zu dem, was ihn interessiert, höchstens 24 m vom Brett weg. Manchmal auch nur zum eigenen Zettel oder kurz gar nichts tun
 function bummel(t){const b=OBJ.brett,w0=Math.random(),los=(x,z,face,act,schau,label,mehr)=>{AB.ph='bummel';AB.da=0;AB.bis=t+60000;AB.plan=abPlan(x,z,face,act,label,schau,mehr);return true};
  if(!AB.oben&&w0<.2&&!AB.war.includes('zettel')&&S.orders.some(r=>r&&r.from===AB.id)){AB.war.push('zettel');const q=LAYOUT.spots.brett.plaetze[1];return los(q[0],q[1],q[2],'lesen',null,'Sieht nach dem nächsten Zettel',{ruht:1})}
  if(w0>.8&&!AB.war.includes('ruhe')){AB.war.push('ruhe');const x=b.x+MILCHBANK.X+2.4+Math.random()*1.4,z=b.z+3+Math.random()*1.5;return los(x,z,Math.random()*1.6-.8,'gucken',null,AB.oben?'Steht noch ein bisschen in der Gegend':'Tut einen Moment lang gar nix',{ruht:1})}
  const L=OBJS.filter(o=>o.area==='hof'&&okState(o)&&TAGE.SIEHT[TAGE.art(o.type)]&&!AB.war.includes(TAGE.art(o.type))&&Math.hypot(o.x-b.x,o.z-b.z)<24),G=TAGE.LIEB[AB.id]||[],l=L.filter(o=>G.includes(TAGE.art(o.type))),A=l.length&&Math.random()<.75?l:L,o=A[Math.floor(Math.random()*A.length)];if(!o)return false;
  const F=footOf(o.type,o.rot||0),w=o.w||F.w,d=o.d||F.d,s=o.x>b.x?-1:1,x=r1(o.x+s*Math.min(1.4,w/2)),z=r1(o.z+d/2+.9);AB.war.push(TAGE.art(o.type));return los(x,z,Math.atan2(o.x-x,o.z-z),'gucken',[o.x,o.z],TAGE.SIEHT[TAGE.art(o.type)])}
 const abText=()=>{const K=TAGE.KISTE[AB.id]||{};return AB.karre?`Holt ${AB.l.length} Kisten mit der Schubkarre`:AB.eil&&K.schnell||K.text||'Holt die bestellte Kiste ab'};
 function abPark(t){const q=karreOrt();AB.ph='park';AB.bis=t+150000;AB.plan=abPlan(q.hx,q.hz,-Math.PI/2,'parken',abText(),[q.x,q.z])}
 function abKomm(k,t){if(!k){AB=null;return}AB.kid=k.id;const q=kistenOrt(k.p);   // jeder nimmt seine eigene; steht eine darauf, rutscht die nach
  AB.ph='komm';AB.bis=t+(AB.drauf||AB.steht?30000:150000);AB.plan=abPlan(q.sx,q.sz,Math.atan2(q.x-q.sx,q.z-q.sz),'kiste',abText(),[q.x,q.z])}
 // Von tun.js gemeldet: Kiste ist in den Händen, danach geht es nach Hause oder zur Karre
 function kisteHoch(id){if(!AB||AB.id!==id||AB.ph!=='komm')return;AB.inh=(S.kisten.find(k=>k.id===AB.kid)||{}).w;kisteWeg(AB.kid);AB.ph='hoch';AB.bis=now()+11000;AB.oben=1}
 // Karre: steht (parkt) · Kiste zur Karre tragen · Kiste liegt drauf, die nächste holen oder zurück an die Griffe
 function kistePark(id){if(!AB||AB.id!==id||AB.ph!=='park')return;AB.steht=1;abNaechste()}
 function kisteTrag(id){if(!AB||AB.id!==id||AB.ph!=='hoch')return;const q=karreOrt();AB.ph='trag';AB.bis=now()+20000;AB.plan=abPlan(q.x+(AB.drauf%2?.22:-.2),q.lz,0,'laden',abText(),[q.x+(AB.drauf%2?.22:-.2),q.z])}
 function kisteLad(id){if(!AB||AB.id!==id||AB.ph!=='trag')return;AB.oben=0;(AB.lad||(AB.lad=[]))[AB.drauf]=AB.inh;AB.drauf++;abNaechste()}
 // Unterwegs ist etwas aus der Kiste gekullert (liebe.js): hin, aufheben, weiter nach Hause
 function kisteFund(id,x,z,schau,label){if(!AB||AB.id!==id||AB.ph!=='weg')return;AB.ph='fund';AB.bis=now()+25000;AB.plan={...abPlan(x,z,null,'bueck',label,schau),x,z}}
 function kisteWeiter(id){if(!AB||AB.id!==id||AB.ph!=='fund')return;AB.ph='weg';AB.bis=now()+180000;AB.plan=abWeg('Bringt die Kiste nach Hause')}
 const fundSagt=(id,text)=>{if(!AB||AB.id!==id)return false;AB.sag={text,bis:now()+lesen(text)};return true};
 function abNaechste(){const k=S.kisten.find(q=>AB.l.includes(q.id)),q=karreOrt();if(k){abKomm(k,now());return}AB.ph='greif';AB.bis=now()+20000;AB.plan=abPlan(q.hx,q.hz,-Math.PI/2,'parken','Hat alles aufgeladen',[q.x,q.z])}
 // Mit der Kiste im Arm noch eine kleine Runde, sonst nach Hause
 function kisteHeim(id){if(!AB||AB.id!==id)return;AB.steht=0;const t=now();if(AB.ph==='hoch'&&AB.oben&&!AB.karre&&!AB.eil&&!AB.spaet&&CORE.time(t).h<19&&Math.random()<.06&&bummel(t))return;   // selten, die Kiste ist ja schwer
  AB.ph='weg';AB.bis=t+180000;AB.plan=abWeg(AB.karre?'Schiebt die Schubkarre nach Hause':'Bringt die Kiste nach Hause')}
 // Ein Satz dazu, als Sprechblase: Entschuldigung, wenn es gedauert hat, sonst nur manchmal etwas. Nie zweimal hintereinander derselbe
 function kisteSagt(id){if(!AB||AB.id!==id||AB.sag)return false;const X=TAGE.SAGT[id];if(!X)return false;const art=AB.spaet?'spaet':AB.eil?'eilig':AB.karre?'karre':'danke';if(Math.random()>({spaet:.5,danke:.35}[art]||.6))return false;
  const t=CORE.time(),tag=TAGE.tag(t.dayIndex),so=t.season==='sommer',gilt={schule:tag<5&&!so&&t.h>=12,ferien:so,amt:tag<5&&t.h>=12&&!S.mayor&&!['amt','fremd'].includes(elS().phase),regen:CORE.weather(t.dayIndex)==='regen',schnee:t.season==='winter'},D=S.abWort||(S.abWort={}),L=X[art].filter(e=>typeof e==='string'||gilt[e[1]]),E=art==='spaet'&&L.some(e=>typeof e!=='string')&&Math.random()<.6?L.filter(e=>typeof e!=='string'):L,
   T=E.map(e=>typeof e==='string'?e:e[0]),A=T.filter(x=>x!==D[id]),text=(A.length?A:T)[Math.floor(Math.random()*(A.length||T.length))];if(!text)return false;D[id]=text;AB.sag={text,bis:now()+lesen(text)};return true}
 /* Den Hof umbenennen (Bastian, 28.12.2026: „einmal kostenlos, danach Diamanten“). S.hofNeu zählt mit. Ohne zweites Argument fragt man nur nach dem Preis */
 const HOFPREIS=50;function hofName(n,frei){const g=S&&S.ich||{},alt=(g.hof||'').trim(),p=frei||!alt||!S.hofNeu?0:HOFPREIS;if(n===undefined)return p;if(!n||n===alt)return{ok:false};if(gems()<p)return{ok:false,msg:`Dafür brauchst du ${p} Diamanten.`};if(p){S.gems-=p;emit('gems')}if(alt&&!frei)S.hofNeu=(S.hofNeu||0)+1;ich({...g,hof:n});return{ok:true}}
 // Nach dem Liefern hängt sofort ein neuer Zettel. Nur wer einen abnimmt, wartet, und das lässt sich mit Diamanten überspringen
 function auftragSofort(slot){const r=S&&S.orders[slot],t=now(),sec=r&&!r.from?((r.wait||0)-t)/1000:0;if(!(sec>0))return{ok:false};const n=gemZeit(sec);if(gems()<n)return{ok:false,msg:`Dafür brauchst du ${n} Diamanten.`};
  S.gems-=n;r.wait=0;ordersTick(t,false);emit('gems');refresh('brett',false);markDirty();save();return{ok:true,gems:n}}
 function discard(oid){if(!S)return{ok:false};if(S.tut)return{ok:false,msg:'Den Zettel brauchst du jetzt.'};const i=S.orders.findIndex(r=>r&&r.id===oid);if(i<0)return{ok:false,msg:'Diesen Auftrag gibt es nicht mehr.'};
  const D=DATA.orderPause.discard,sek=Math.round(D[Math.min(i,D.length-1)]*(invEff('orders')||1)*meiZ(OBJ.brett));S.orders[i]={slot:i,wait:now()+sek*1000,weg:1};if(S.gz)S.gz--;emit('orders');emit('npcs');refresh('brett',false);markDirty();return{ok:true,sek}}

 /* ---------- VERKAUFSSTAND ---------- */
 const priceRange=k=>{const p=I(k).price,m=invEff('price')||1;return[p[0],Math.round(p[1]*m)]};
 const standOk=()=>okState(OBJ.stand);
 const slotsN=()=>DATA.types.stand.slots[Math.min(5,((S.obj.stand||{}).stars)||1)-1]+(invEff('slots')||0);
 function slotSync(){const n=slotsN();while(S.stall.length<n)S.stall.push(null);while(S.stall.length>n){const x=S.stall.pop();if(x){if(x.sold)S.coins+=x.qty*x.price;else give({[x.item]:x.qty})}}}
 function sellDelay(k,q,price){const[a,b]=priceRange(k),f=b>a?Math.pow(CORE.clamp((price-a)/(b-a),0,1),1.4):0,F=DATA.stall.fast,W=DATA.stall.slow;
  const lo=CORE.lerp(F[0],W[0],f),hi=CORE.lerp(F[1],W[1],f);return(lo+Math.random()*(hi-lo))*(1+(q-1)*.04)*(invEff('sell')||1)*meiZ(OBJ.stand)}
 function stallPut(slot,item,q,price){if(!S)return{ok:false};const fail=m=>({ok:false,msg:m});
  if(!standOk())return fail('Der Hofstand muss erst repariert werden.');
  slotSync();
  if(!(slot>=0&&slot<slotsN()))return fail('Diesen Platz gibt es nicht.');
  if(S.stall[slot])return fail('Dieser Platz ist schon belegt.');
  if(!DATA.items[item])return fail('Diese Ware kenne ich nicht.');
  q=Math.floor(q||1);if(q<1)return fail('Wie viele möchtest du verkaufen?');
  if(q>DATA.stall.maxQty)return fail(`Höchstens ${DATA.stall.maxQty} Stück pro Platz.`);
  if(have(item)<q)return fail(`Du hast nur ${qty(item,have(item))}.`);
  const[a,b]=priceRange(item);price=Math.round(CORE.clamp(price||a,a,b));
  const t=now();take({[item]:q});S.stall[slot]={item,qty:q,price,at:t,sell:t+sellDelay(item,q,price)*1000,sold:false};
  count('standPut',1);emit('inv');refresh('stand',false);markDirty();save();return{ok:true,msg:`${qty(item,q)} für je ${price} Taler auf dem Stand`}}
 function stallTick(t,quiet){let ch=false;S.stall.forEach((x,i)=>{if(x&&!x.sold&&t>=x.sell){x.sold=true;ch=true;count('stand',1);count('waren',x.qty);REZEPT.verkauft(x.item,x.qty);
   if(!quiet){emit('stall:sold',{slot:i,item:x.item,qty:x.qty,price:x.price});toast(`VERKAUFT! Ein Reisender hat ${qty(x.item,x.qty)} gekauft.`)}}});
  if(ch&&!quiet)refresh('stand',false)}
 function stallCollect(slot){if(!S)return{ok:false};const x=S.stall[slot];if(!x)return{ok:false,msg:'Hier liegt nichts.'};
  if(x.sold){const c=x.qty*x.price+Math.round(x.qty*x.price*(MEI.taler[meiW(x.item)]+MEI.taler[mei(OBJ.stand)]));S.coins+=c;S.stall[slot]=null;meiNeu(OBJ.stand);float('stand','+'+c,'taler');emit('coins');refresh('stand',false);markDirty();save();return{ok:true,coins:c}}
  if(free()<x.qty){const m='In der Scheune ist kein Platz, um die Ware zurückzunehmen.';toast(m);return{ok:false,msg:m}}
  give({[x.item]:x.qty});S.stall[slot]=null;emit('inv');refresh('stand',false);markDirty();save();return{ok:true,back:true,msg:'Ware zurück in die Scheune genommen'}}
 function stall(){if(!S)return{slots:[]};slotSync();const t=now();
  return{open:standOk(),why:standOk()?null:'Der Hofstand muss erst repariert werden.',max:slotsN(),maxQty:DATA.stall.maxQty,
   slots:S.stall.map((x,i)=>x?{slot:i,item:x.item,name:I(x.item).name,qty:x.qty,price:x.price,total:x.qty*x.price,sold:!!x.sold,
   left:x.sold?0:Math.ceil(Math.max(0,x.sell-t)/1000)}:{slot:i,item:null,qty:0,price:0,total:0,sold:false,left:0})}}

 /* ---------- NACHBARN ---------- */
 // Testhof: eigene Wochenpläne (tage.js), sonst der feste Tag der Figur
 function wochenplan(n,t){if(!ADMIN&&!PB||typeof TAGE==='undefined')return n;const w=CORE.weather(t.dayIndex),L=TAGE.plan(n.id,{t:TAGE.tag(t.dayIndex),jahr:t.season,regen:w==='regen',zettel:S.orders.some(r=>r&&r.from===n.id),stand:standOk(),back:projDone('baeckerei'),linde:projDone('kneipe'),amt:!S.mayor&&!['amt','fremd'].includes(elS().phase)});return L?{id:n.id,plan:L}:n}
 function planIdx(n,h){let k=n.plan.length-1;for(let i=0;i<n.plan.length;i++)if(n.plan[i][0]<=h)k=i;return k}
 const planM=new Map();
 function planObj(n,k){let c=planM.get(n.plan);if(!c){c=[];planM.set(n.plan,c)}const e=n.plan[k],kw=/^Bringt Blumen zum Bildstock/.test(e[3])&&CORE.time().season==='winter'?k+'w':k;if(c[kw])return c[kw];const sp=LAYOUT.spots[e[1]]||LAYOUT.spots.hof;
  return c[kw]={area:sp.area||'hof',x:sp.x,z:sp.z,face:sp.face||0,act:e[2],label:kw===k?e[3]:e[3].replace('Blumen','Tannengrün'),spot:e[1],from:e[0],drin:e[4]}}
 // Neuer Anfang: Wer in der Geschichte noch nicht dran war, ist nirgends zu sehen
 const FREMD={area:'hof',x:undefined,z:undefined,face:0,act:'weg',label:'Kennst du noch nicht',spot:'west',from:0};
 function kennt(id){if(!S||ADMIN||!PB&&!S.tut)return true;if(id==='heinz')return!S.tut||S.tut.i>=STORY.anfang.schritte.findIndex(q=>q.id==='heinz');const x=(STORY.kennt||{jupp:'x',aenne:'x',marlies:'x',alfons:'x'})[id];/* In der Einführung ist nur Heinz da */return!x||!!S.story.seen[x]||!!sOpen&&sOpen.id===x}
 function npcPlan(id,t){if(!kennt(id))return FREMD;if(DG&&DG.id===id)return DG.plan;if(AB&&AB.id===id&&AB.ph!=='deko')return AB.plan;if(t==null)t=CORE.time();else if(typeof t==='number')t=CORE.time(t);let n=NPC(id);if(!n)return S?rivalPlan(id,t)||(S.wild&&!ADMIN?FREMD:null):null;
  n=wochenplan(n,t);return planObj(n,planIdx(n,t.h!==undefined?t.h:t.hour))}
 function nextPlan(n,h){const k=planIdx(n,h),cur=n.plan[k];for(let i=1;i<=n.plan.length;i++){const e=n.plan[(k+i)%n.plan.length];if(e[3]!==cur[3])return e}return cur}
 function moodOf(id){const s=S.npc[id],r=S.orders.find(x=>x&&x.from===id);
  if(r)return missing(r.items)?'Hofft auf '+list(r.items):'Freut sich auf deine Lieferung';
  return DATA.moods[s.hearts]}
 function npcs(){if(!S)return[];const t=CORE.time();return NPCIDS().map(NPC).map(n=>{const s=S.npc[n.id],p=npcPlan(n.id,t),nx=nextPlan(wochenplan(n,t),t.h);let moving=false;
  if(p.act!=='weg'){const q=npcXZ(n.id);if(q)moving=Math.hypot(q[0]-p.x,q[1]-p.z)>1.6}
  return{id:n.id,fremd:!kennt(n.id),name:n.name,full:n.full,role:n.role,family:n.family,about:n.about,hearts:s.hearts,pts:s.pts,ptsNeed:s.hearts<5?DATA.heartPts[s.hearts]:0,
   mood:moodOf(n.id),doing:moving?'Unterwegs':p.label,next:moving?p.label:nx[3],nextAt:moving?null:nx[0],here:p.act!=='weg',act:p.act,
   vertrauen:{pts:s.pts,need:s.hearts<5?DATA.heartPts[s.hearts]:0},
   status:moving?'Unterwegs. Danach: '+p.label:p.label,likes:n.likes.slice(),talked:s.talk===t.dayIndex,gifted:s.gift===t.dayIndex,want:wantOf(n.id)}})}
 function wantOf(id){const r=S.orders.find(x=>x&&x.from===id);if(!r)return null;const k=Object.keys(r.items)[0];return{order:r.id,item:k,need:r.items[k],have:Math.min(have(k),r.items[k]),items:Object.keys(r.items).length}}
 function addPts(id,p){const s=S.npc[id];if(!s||!p)return false;let up=false;s.pts+=p;
  while(s.hearts<5&&s.pts>=DATA.heartPts[s.hearts]){s.pts-=DATA.heartPts[s.hearts];s.hearts++;up=true;heartGift(id,s.hearts)}
  if(s.hearts>=5)s.pts=0;emit('npcs');if(npcPlan(id).act!=='weg')float('npc:'+id,'+'+p+' Vertrauen','herz');refresh('npc:'+id,true);return up}
 const herzSatz=(id,h)=>(DATA.herzSatz&&DATA.herzSatz[id]||[])[h-1]||(id==='marlies'?'Ich glaube, wir werden richtig gute Freunde. Hier, das ist für dich!':DATA.heartUp);
 function heartGift(id,h){const n=NPC(id),items=Object.assign({},n.thanks),taler=15*h,energie=5;
  const room=free();for(const k in items)items[k]=Math.min(items[k],room);give(items);S.coins+=taler;S.energy+=energie;
  emit('inv');emit('coins');emit('energy');
  emit('gift',{title:`${n.name} mag dich! ${'♥'.repeat(h)}`,text:herzSatz(id,h),from:id,items:Object.assign({},items,{taler,energie})})}
 function talk(id){const n=NPC(id);if(!n&&S&&rivalOf(id))return rivalTalk(id);if(!n||!S)return null;const s=S.npc[id],t=CORE.time();
  if(npcPlan(id,t).act==='weg')return{name:n.name,portrait:id,lines:[`${n.name} ist gerade nicht auf dem Hof.`],hearts:s.hearts};
  count('plausch',1);
  const lines=[pick(n.greet)],first=s.talk!==t.dayIndex;
  const hoch=id==='marlies';if(!first)lines.push(pick(hoch?['Zweimal an einem Tag! Das trage ich ins Klassenbuch ein.','Da bist du ja wieder. Hast du etwas vergessen?']:DATA.talkAgain));
  else{const r=S.orders.find(x=>x&&x.from===id),tier=s.hearts<=1?0:s.hearts<=3?1:2;
   if(r&&missing(r.items)&&Math.random()<.5)lines.push(pick(n.order).replace('{items}',list(r.items)));
   else if(Math.random()<.3){const w=CORE.weather(t.dayIndex,t.h);lines.push(hoch?{schnee:'Es schneit! Heute lernt bei mir keiner mehr etwas.',regen:'Bei Regen messen die Kinder, wie voll der Eimer wird.',nebel:'Bei dem Nebel zähle ich die Kinder lieber zweimal.',sonne:'Bei der Sonne machen wir Unterricht auf der Wiese.',wind:'Der Wind hat mir heute drei Hefte geklaut.',gewitter:'Es grummelt. Vom Blitz bis zum Donner zählen, das üben wir gerade.',hagel:'Hagel! Stell dich lieber unter.',wolken:'Grau in grau. Da malen die Kinder die Sonne eben selbst.'}[w]:id!=='heinz'&&w==='regen'?'Regen is gut für die Felder. Für meine Schuhe nich.':DATA.weatherLine[w])}
   lines.push(pick(n.lines[tier]));
   s.talk=t.dayIndex;dailyMet(id);count('gespraech',1);
   if(addPts(id,1))lines.push(herzSatz(id,s.hearts))}
  markDirty();return{name:n.name,portrait:id,lines,hearts:s.hearts,first}}
 function bestGift(id){const n=NPC(id);for(const k of n.likes)if(have(k)>0)return k;let b=null;for(const k in S.inv)if(!b||S.inv[k]>S.inv[b])b=k;return b}
 function gift(id,item){if(!S)return{ok:false};const n=NPC(id);if(!n)return{ok:false,msg:'Wer ist das?'};const s=S.npc[id],d=CORE.time().dayIndex;
  item=item||bestGift(id);
  const fail=m=>{toast(m);return{ok:false,msg:m}};
  if(!item||have(item)<1)return fail('Davon hast du nichts in der Scheune.');
  if(s.gift===d)return fail(`${n.name} hat heute schon ein Geschenk bekommen. Morgen wieder!`);
  take({[item]:1});s.gift=d;const liked=n.likes.includes(item);
  const line=pick(n.gift[liked?'liked':'ok']).replace('{item}',I(item).name);
  emit('inv');count('schenken',1);markDirty();emit('dialog',{name:n.name,portrait:id,lines:[line]});
  const v=liked?3:1,up=addPts(id,v);save();return{ok:true,liked,line,vertrauen:v,hearts:s.hearts,up}}

 /* ---------- GESCHICHTE (Story-Maschine) ---------- */
 // Auslöser (alle Schlüssel gleichzeitig): start, level (≥), repaired, bought, unlocked, project, mayor, hour (≥), first, after; Ziele zusätzlich invest, invests, have, count
 const FIRST={ernte:'ernte',saat:'saat',auftrag:'auftrag',angeln:'angeln',backen:'backen',verkauf:'stand',schlafen:'schlafen',dorf:'dorf'};
 const scenesAll=()=>{const st=SY();if(!st||!st.scenes)return[];const w=!!(S&&S.wild);return st.scenes.filter(x=>w||!x.nurWild)},wenn=sc=>S&&S.wild&&sc.whenWild||sc.when;
 function sceneById(id){if(synth[id])return synth[id];const st=SY();if(!st)return null;const a=(st.scenes||[]).find(x=>x.id===id);if(a)return a;const rc=recurring(id);if(rc)return Object.assign({chapter:null,side:true},rc,{recurring:true});
  for(const k in st.invests||{}){const sc=st.invests[k].scene;if(sc&&sc.id===id)return sc}return null}
 function unlockedKey(k){
  if(k==='ausbau')return S.lv>=2&&OBJS.some(o=>o.state==='ok'&&TY(o).up&&!locked(o));
  if(k==='wahl')return!!elS().ever||elS().phase!=='keine';
  if(k==='kandidatur')return(S.stats.kandidatur||0)>0;
  if(k==='wahlkampf')return(S.stats.programm||0)>0;
  if(k==='wahlabend')return(S.stats.wahl||0)>0;
  if(k==='schuetzenfest')return S.lv>=15&&investDone('schuetzenplatz');
  if(k==='dorf')return S.lv>=DATA.village.dorfLv;
  if(SHOP[k])return S.lv>=SHOP[k].lv;
  if(DATA.repair[k])return S.lv>=DATA.repair[k].lv;
  const pd=projDef(k);if(pd)return S.lv>=pd.lv;
  return false}
 const gehalten=()=>{const e=elS();return e.phase==='amt'?e.promises.filter(id=>optDone(id,e)).length:0};   // eingelöste Wahlversprechen, auch die ohne Bau
 const basis=id=>(S.story.basis&&S.story.basis[id])||{};   // Zählerstand beim Gespräch, für Aufgaben „ab jetzt“
 function condOk(w,id){if(!w||!S)return false;const t=CORE.time();
  for(const k in w){const v=w[k];switch(k){
   case'start':if(!v)return false;break;
   case'bus':if(S.bus!==v||v===1&&t.dayIndex<=S.busTag)return false;break;   // 1 = am Tag, nachdem der Bus ohne einen gefahren ist
   case'level':if(S.lv<v)return false;break;
   case'saat':if(!wannOk(v,now()))return false;break;   // nur, wenn die Feldfrucht gerade wächst
   case'repaired':if(!(OBJ[v]?OBJ[v].state==='ok':v==='beet'&&S.obj.beet&&S.obj.beet.st==='ok'))return false;break;
   case'tiere':if(!OBJS.some(o=>o.type===v&&tierN(o)>0))return false;break;
   case'besuch':if(typeof BESUCH!=='undefined'&&!BESUCH.ist(v))return false;break;
   case'tag':if(t.h<8||t.h>=19)return false;break;
   case'naechster':{const z=S.story.seen[v];if(!z||CORE.time(z).dayIndex>=t.dayIndex)return false;break}   // frühestens am Tag nach dieser Szene
   case'warm':if(t.season==='winter')return false;break;   // draußen feiern: nicht im Winter
   case'obst':if(t.season==='winter'&&have(v)<5)return false;break;   // im Winter trägt kein Baum: warten, außer es liegt genug in der Scheune
   case'wach':if(t.h<6.5||t.h>=21.5)return false;break;   // nur wenn das Dorf wach ist
   case'bought':if(!OBJS.some(o=>o.movable&&o.key===v&&!(S.wild&&o.state==='bau')))return false;break;
   case'unlocked':if(!unlockedKey(v))return false;break;
   case'blitz':{const B=S.blitz,o=B&&O(B.id);if(!o||!S.obj[B.id].tot||now()-B.t<5000||(o.type==='hasel'?'strauch':'baum')!==v)return false;break}   // erst wenn der Baum liegt und raucht
   case'gold':if(!S.orders.some(r=>r&&r.gold))return false;break;
   case'project':if(!(Array.isArray(v)?v:[v]).every(projDone))return false;break;
   case'mayor':if(!!S.mayor!==!!v)return false;break;
   case'hour':if(!(t.h>=v||(v>=18&&t.h<6)))return false;break;
   case'first':if(!(S.stats[FIRST[v]||v]>0))return false;break;
   case'after':if(!S.story.seen[v])return false;break;
   case'invest':if(!investDone(v))return false;break;
   case'invests':if(Math.max(investCount(),gehalten())<v)return false;break;
   case'stufe':for(const id in v)if(!(S.obj[id]&&(S.obj[id].stars||1)>=v[id]))return false;break;
   case'have':for(const i in v)if(have(i)<v[i])return false;break;
   case'weg':if(!S.wild||!S.wild.weg.includes(v))return false;break;
   case'count':for(const i in v)if((S.stats[i]||0)<v[i])return false;break;
   case'seit':for(const i in v)if((S.stats[i]||0)-(basis(id)[i]||0)<v[i])return false;break;
   case'fertig':{const sc=sceneById(v),ta=sc&&(S.wild&&sc.taskWild||sc.task);if(!S.story.seen[v]||ta&&!condOk(ta.goal,v))return false;break}
   default:return false}}
  return true}
 function goalProg(g,id){if(!g)return null;if(g.seit){const k=Object.keys(g.seit)[0];return{have:Math.max(0,Math.min((S.stats[k]||0)-(basis(id)[k]||0),g.seit[k])),need:g.seit[k]}}if(g.kraut)return{have:tutKraut(),need:g.kraut};if(g.guck)return{have:Math.min(g.guck,Object.keys((S.tut||{}).gs||{}).length),need:g.guck};if(g.hab){const k=Object.keys(g.hab)[0];return{have:Math.min(have(k),g.hab[k]),need:g.hab[k],...(k==='stein'?null:{item:k})}}if(g.stufe){const k=Object.keys(g.stufe)[0];return{have:Math.min((S.obj[k]||{}).stars||1,g.stufe[k]),need:g.stufe[k]}}if(g.level)return{have:Math.min(S.lv,g.level),need:g.level};if(g.invests)return{have:Math.min(Math.max(investCount(),gehalten()),g.invests),need:g.invests};
  if(g.have){const k=Object.keys(g.have)[0];return{have:Math.min(have(k),g.have[k]),need:g.have[k],item:k}}
  if(g.count){const k=Object.keys(g.count)[0];return{have:Math.min(S.stats[k]||0,g.count[k]),need:g.count[k]}}
  if(g.unlocked==='wahl'){const n=NPCIDS().filter(id=>S.npc[id].hearts>=DATA.village.mayor.hearts).length;return{have:Math.min(n,DATA.village.mayor.npcs),need:DATA.village.mayor.npcs}}
  return null}
 function chapterOf(id){const st=SY();return st&&st.chapters?st.chapters.find(c=>c.id===id)||null:null}
 function emitScene(sc){sOpen={id:sc.id,at:Date.now()};const st=SY(),who=(st&&st.who)||{};
  // schon: Wofür die Szene bitten will, steht längst. [Bedingung, Nummer der Zeile, andere Zeile]
  const roh=S.wild&&(sc.je?sc.je(S,OBJS):sc.linesWild)||sc.lines||[],mal=S.wild&&sc.schon&&condOk(sc.schon[0],sc.id)?roh.map((l,i)=>i===sc.schon[1]?sc.schon[2]:l):roh;
  const lines=mal.map(l=>({who:l.who,name:l.who==='du'&&S.ich&&S.ich.n?S.ich.n:who[l.who]!==undefined?who[l.who]:((NPC(l.who)||{}).name||''),text:l.text,mood:l.mood||null,tu:l.tu||null}));
  const ch=null;   // keine Kapitel mehr: alles läuft über das Level
  emit('scene',{id:sc.id,hin:sc.hin,spaet:sc.spaet,gleich:!!sc.gleich,ort:sc.ort==='blitz'?S.blitz&&S.blitz.id:sc.ort,lines,chapter:ch?{id:ch.id,title:ch.title,intro:ch.intro}:null,event:sc.event||null,side:!!sc.side,task:sc.task&&!sc.side?{text:sc.task.text}:null})}

 /* ---------- EINFÜHRUNG (nur verlassener Hof) ----------
    Ablauf und Texte stehen in STORY.anfang. S.tut = {i: Schritt, p: 'tun', k0: gejätet vorher, h: Uhrzeit}. Solange sie läuft, steht die Uhr. */
 const tutS=()=>S&&S.tut?STORY.anfang.schritte[S.tut.i]:null,tutKraut=()=>S&&S.tut?(S.stats.unkraut||0)-(S.tut.k0||0):0;
 function tutZiel(z){for(const k in z){const v=z[k];
   if(k==='bau'){const s=S.obj[v];if(!s||s.st==='ruine')return false}
   else if(k==='kraut'){if(tutKraut()<v)return false}
   else if(k==='guck'){if(Object.keys(S.tut.gs||{}).length<v)return false}
   else if(k==='feld'){if(!OBJS.some(o=>o.type==='feld'&&o.crop))return false}
   else if(k==='ernte'||k==='auftrag'||k==='schlafen'){if(!(S.stats[k]>=v))return false}
   else if(k==='hab'){if(missing(v))return false}
   else if(k==='ort'){if((apos()||{}).area!==v)return false}
   else if(k==='ausbau'){const s=S.obj[v];if(!s||s.stars<2)return false}
   else if(!condOk({[k]:v}))return false}return true}
 // Darf man das gerade? art = Objektart oder 'kraut', key = Aktion, id = genau dieses Objekt (Wegweiser)
 function tutDarf(art,key,id){const st=tutS();if(!st)return true;if(S.tut.p!=='tun')return false;if(art==='weg')return!!id&&(st.darf||[]).includes(id+':reisen');return(st.darf||[]).some(d=>d===art||key&&(d===art+':'+key)||!key&&d.startsWith(art+':'))}
 // Umsehen: Angetippte Dinge von früher, die Figur geht hin und erzählt etwas dazu. Rückgabe: ob der Tipp dafür war
 function tutGuck(id){const st=tutS();if(!st||!st.guck||S.tut.p!=='tun'||!st.guck[id])return false;const T=S.tut,gs=T.gs||(T.gs={});if(sOpen)return true;const o=OBJ[id],C=typeof CHARS!=='undefined'?CHARS:null;
  if(!gs[id]){gs[id]=1;markDirty();emit('story')}const auf=id==='haus'&&T.tuer;if(C&&C.ansehen)C.ansehen(o);emitScene({id:'tut:guck:'+id,lines:auf?st.guck[id].filter(l=>!l.tu):st.guck[id],ort:id});return true}
 /* Haustür vom Kotten in der Einführung: null = gibt es hier nicht, 0 = zu, 1 = umgefallen. Der Auftritt mit dem Schlüssel meldet am Ende tuerAuf */
 const tuer=()=>!S||ADMIN||!S.wild?null:!S.tut?0:S.tut.tuer||S.tut.gs&&S.tut.gs.haus&&!sOpen?1:0,tuerAuf=()=>{if(S&&S.tut){S.tut.tuer=1;markDirty();save()}};
 const tutHilfe=()=>{const st=tutS();return st&&st.hilfe||'Einen Moment noch.'};
 function tutUhr(dt){if(!S||!S.tut||ADMIN)return;const st=tutS(),T=S.tut,ziel=st?st.uhr:T.h,n=now();if(T.h==null)T.h=ziel;else if(T.h<ziel&&!(st&&st.ziel&&st.ziel.schlafen&&tutZiel(st.ziel)))T.h=Math.min(ziel,T.h+((ziel-T.h)*1.6+.02)*dt);
  const c=CORE.time(n);S.epoch=CORE.epoch+(c.h-T.h-.004)*60/CORE.SPEED*1000;CORE.setEpoch(S.epoch)}
 // Bis die Einführung vorbei ist, geht die Figur jeden Weg zu Fuß (chars.js)
 const zuFuss=()=>!!S&&!ADMIN&&!!S.tut;
 function tutFilm(st,gleich){if(typeof CHARS!=='undefined'&&CHARS.halt)CHARS.halt();return INTRO.an({buch:st.film,gleich,fertig(){if(S&&S.tut){S.tut.film=st.id;/* nach dem Abend am Feuer ist es sofort Nacht, sonst leuchtet kurz noch einmal das Abendrot (Jarvis, 28.12.2026) */if(st.film==='abend'){S.tut.h=21.5;tutUhr(0)}}markDirty();setTimeout(()=>{try{storyTick()}catch(e){}},0)}})}
 /* Im Geisterholz beginnt der Film, solange die Wolken noch zu sind: Man sieht sich nicht erst dort stehen (Bastian, 29.12.2026: „Wenn man ins geisterholz geht sollte sofort die cutszene kommen bevor man dort spawnt“) */
 function tutAnkunft(a){const st=tutS();if(!st||S.tut.p!=='tun'||!st.ziel||st.ziel.ort!==a||!tutZiel(st.ziel)||typeof INTRO==='undefined'||INTRO.laeuft)return;const n=STORY.anfang.schritte[S.tut.i+1],film=n&&n.film===a&&S.tut.film!==n.id,hin=n&&a==='hof'&&n.hin&&n.lines&&S.tut.sagt!==n.id&&OBJ[n.hin];if(!film&&!hin)return;S.tut.i++;S.tut.p=null;markDirty();save();emit('tut',{fertig:st.id});emit('story');if(film)return tutFilm(n,true);
  // Zurück mit dem Holz: Wenn die Wolken aufgehen, stehen schon alle an der Scheune und reden, statt dass man allein davorsteht
  const p=[[1,3.2],[0,3.6],[-1.5,3.4],[2,4],[0,4.6]].map(([x,z])=>[hin.x+x,hin.z+(hin.d||3)/2+z]).find(([x,z])=>!WORLD.isBlocked('hof',x,z));if(p){if(CHARS.halt)CHARS.halt();CHARS.place('hof',p[0],p[1],0);WORLD.showArea('hof',p[0],p[1])}
  S.tut.sagt=n.id;emitScene({id:'tut:'+n.id,lines:n.lines,hin:n.hin,spaet:n.spaet,ort:n.ort,gleich:!!p})}
 let tutAb=0;   // so viele Sekunden fliegen Garben und Taler noch, erst danach redet jemand (Jarvis, 29.12.2026)
 function tutTick(){const st=tutS();if(!st){tutEnde();return}const T=S.tut;if(tutAb>0&&T.p!=='tun')return;
  if(T.p==='tun'){if(st.ziel&&!tutZiel(st.ziel)){tutFehlt(st);return}if(st.guck&&sOpen)return;T.i++;T.p=null;markDirty();save();emit('tut',{fertig:st.id});emit('story');{const n=STORY.anfang.schritte[T.i],w=n&&n.film?0:st.ziel&&(st.ziel.ernte&&st.id!=='morgen'||st.ziel.auftrag)?st.ziel.auftrag?2100:1600:250;if(w>250)tutAb=w/1000;else setTimeout(()=>{try{storyTick()}catch(e){}},w)}return}

  if(T.k0==null||T.i&&STORY.anfang.schritte[T.i].id==='kraut')T.k0=S.stats.unkraut||0;
  if(st.ziel&&!st.ziel.kraut&&!st.fest&&!(st.film&&T.film!==st.id)&&tutZiel(st.ziel)){T.i++;return tutTick()}   // schon erledigt: überspringen
  // Erst sieht man, wie Heinz nebenan stutzt und losgeht (intro.js), dann redet er. Wer mittendrin neu lädt, sieht es noch einmal
  if(st.film&&T.film!==st.id&&typeof INTRO!=='undefined'){if(INTRO.laeuft||WORLD.area!==(st.film==='wald'?'wald':'hof')||!UI.filmFrei())return;if(tutFilm(st))return}
  if(st.lines&&T.sagt!==st.id){T.sagt=st.id;emitScene({id:'tut:'+st.id,lines:st.lines,hin:st.hin,spaet:st.spaet,ort:st.ort});return}tutLos()}
 // Fehlt mitten im Schritt das Material (etwa in einem alten Spielstand), bringt Heinz es noch einmal
 function tutFehlt(st){if(G.queue.length)return;const o=OBJ[st.ziel.bau||st.ziel.repaired],R=o&&o.state==='ruine'&&REP(o),m=R&&missing(R.items);if(m){give(m);emit('inv');emit('tut',{gib:m});markDirty()}if(S.energy<4){S.energy=8;emit('energy');markDirty()}
  if(st.mind&&st.ziel.ausbau&&!(S.obj[st.ziel.ausbau]||{}).up){const d={};if(S.coins<(st.mind.taler||0)){d.taler=st.mind.taler-S.coins;S.coins=st.mind.taler;emit('coins')}if(have('holz')<(st.mind.holz||0)){d.holz=st.mind.holz-have('holz');give({holz:d.holz});emit('inv')}if(d.taler||d.holz){emit('tut',{gib:d});markDirty()}}}
 function tutLos(){const st=tutS();if(!st)return;const T=S.tut;T.sagt=null;
  if(st.gib&&!(T.gab||(T.gab={}))[st.id]){T.gab[st.id]=1;for(const k in st.gib)S.inv[k]=(S.inv[k]||0)+st.gib[k];emit('inv');emit('tut',{gib:st.gib})}
  // Niemand bleibt stecken: Was für diesen Schritt fehlt, legt Heinz dazu
  if(st.mind){const d={},m=st.mind;if((m.taler||0)>S.coins){d.taler=m.taler-S.coins;S.coins=m.taler;emit('coins')}if((m.holz||0)>have('holz')){d.holz=m.holz-have('holz');give({holz:d.holz});emit('inv')}if(d.taler||d.holz)emit('tut',{gib:d})}if(S.energy<8){S.energy=8;emit('energy')}
  if(st.reward){S.coins+=st.reward.taler||0;emit('coins');emit('tut',{gib:st.reward})}
  T.p='tun';if(!st.ziel)T.i++,T.p=null;markDirty();save();emit('story');for(const o of OBJS)refresh(o.id,false);setTimeout(()=>{try{storyTick()}catch(e){}},0)}
 function merkBasis(id,g){if(g&&g.seit){const B=S.story.basis||(S.story.basis={});B[id]={};for(const k in g.seit)B[id][k]=S.stats[k]||0}}
 function tutEnde(){const z=now();for(const id of STORY.anfangWeg)S.story.seen[id]=z;S.tut=null;const d=sceneById(STORY.anfangDanach);const tk=d&&(d.taskWild||d.task);if(tk){merkBasis(d.id,tk.goal);S.story.task={scene:d.id,text:tk.text,goal:tk.goal,done:false}}
  // Der freie Tag beginnt mit festen Zetteln (einer davon Weizen, der liegt schon in der Scheune), und Heinz ist nach zwei Tagen Helfen kein Fremder mehr
  S.orders.forEach((r,i)=>{const f=DATA.orderFirst[i];if(f)S.orders[i]=makeOrder(S,i,f.from,{...f.items})});{const h=S.npc.heinz;if(h&&!h.hearts){h.hearts=1;h.pts=0}emit('npcs')}
  if(S.nach)S.nach.t=0;S.visit={next:z+20*60000,cur:null};if(typeof HEINZ!=='undefined'&&HEINZ.haeng)HEINZ.haeng();markDirty();save();emit('tut',{ende:true});emit('story');emit('orders');for(const o of OBJS)refresh(o.id,false)}
 // Worauf der Pfeil zeigt: Objekt, Hindernis, 'kraut' (nächstes Büschel) oder ein Knopf unten ('dock:shop')
 function pfeil(){if(!S||sOpen||G.bett||G.queue.some(j=>j.state==='work')||S.tut&&G.queue.length&&!/^k(raut|iesel)$/.test((tutS()||{}).pfeil))return null;const obj=t=>{const o=OBJ[t]||OBJS.find(o=>o.type===t&&o.area===((apos()||{}).area||'hof'))||OBJS.find(o=>o.type===t);return o?o.id:null};
  if(S.tut){const st=tutS();if(!st||S.tut.p!=='tun'||!st.pfeil)return null;const ar=(apos()||{}).area||'hof',hz=st.pfeil==='holz'&&ar==='wald'&&OBJS.find(q=>q.type==='holz'&&prog(q,now())>=1),z=st.pfeil==='kraut'||st.pfeil==='kiesel'?st.pfeil:st.pfeil==='guck'?Object.keys(st.guck).find(k=>!(S.tut.gs||{})[k])||null:st.pfeil==='holz'?(ar==='wald'?hz?hz.id:null:'weg:hof-wald'):obj(st.pfeil),o=OBJ[z];if(!z||o&&(o.state==='bau'||S.obj[z]&&S.obj[z].up||o.type==='feld'&&o.crop&&prog(o,now())<1))return{ziel:null,ort:z,tut:true};return{ziel:z,ort:z,tut:true}}
  if(!S.wild||ADMIN||freierTag())return null;if(typeof BESUCH!=='undefined'&&BESUCH.ziel()){const ar=(apos()||{}).area||'hof';return{ziel:ar==='hof'?BESUCH.ziel():ar==='wald'?'weg:wald-hof':'weg:dorf-hof'}}const tk=S.story.task;if(!tk||tk.done)return null;const g=tk.goal,ar=(apos()||{}).area||'hof',nach=(a,z)=>ar===a?z:'weg:'+ar+'-'+a;let z=null;
  if(g.repaired){const o=OBJ[g.repaired],R=REP(o);if(!o||o.state!=='ruine')return null;const f=R&&R.items||{};
   if((f.holz||0)>have('holz')){if(ar!=='wald')z='weg:'+ar+'-wald';else{const h=OBJS.find(q=>q.type==='holz'&&prog(q,now())>=1);z=h?h.id:null}}else z=nach(o.area,o.id)}
  else if(g.first==='hund')z=OBJ.hundehuette&&OBJ.hundehuette.state==='bau'?null:nach('hof','hundehuette');
  else if(g.weg)z=nach('hof',g.weg);else if(g.tiere&&OBJS.some(o=>o.type===g.tiere&&o.state==='bau')||g.bought&&OBJS.some(o=>o.movable&&o.key===g.bought&&o.state==='bau'))z=null;else if(g.bought||g.tiere)z='dock:shop';else if(g.first==='dorf'&&S.lv<DATA.village.dorfLv)z=null;else if(g.first==='dorf'||g.seit&&(g.seit.dorf||g.seit.plausch)||g.count&&g.count.linde)z=ar==='hof'?'weg:hof-dorf':ar==='wald'?'weg:wald-hof':g.count?'kneipe':null;
  else if(g.first==='angeln')z=nach('hof','angel');else if(g.first==='auftrag'||g.count&&g.count.auftrag||g.seit&&g.seit.auftrag&&S.orders.some(r=>r&&r.from&&!missing(r.items)))z=nach('hof','brett');else if(g.first==='verkauf')z=nach('hof','stand');else if(g.project)z=ar==='hof'?'weg:hof-dorf':ar==='wald'?'weg:wald-hof':g.project;else if(g.unlocked==='kandidatur'||g.unlocked==='wahlkampf'||g.invests||g.invest||elS().phase==='wahl'&&(g.unlocked==='wahlabend'||g.seit&&g.seit.wahl))z=ar==='hof'?'weg:hof-dorf':ar==='wald'?'weg:wald-hof':'rathaus';else if(g.stufe)z=nach('hof',Object.keys(g.stufe)[0]);
   else if(g.first==='backen'||g.seit&&(g.seit.kuchen||/^r_/.test(Object.keys(g.seit)[0]))){const o=OBJS.find(o=>o.type==='ofen'&&o.state==='ok');z=o?nach('hof',o.id):null}else if(g.seit&&g.seit.ernte){const o=OBJS.find(o=>o.type==='feld'&&o.state==='ok'&&o.crop&&prog(o,now())>=1)||OBJS.find(o=>o.type==='feld'&&o.state==='ok'&&!o.crop);z=o?nach('hof',o.id):null}
  if(z&&z.startsWith('weg:')&&!OBJ[z])z='weg:'+ar+'-hof';return z?{ziel:OBJ[z]||z.includes(':')?z:null}:null}
 /* Der Busfahrer hat gesagt (seit 26.12.2026 auch im normalen Spiel, alte Spielstände ohne Intro haben kein S.bus): Sonntagabend um sechs. S.bus: 0 = kommt noch, 1 = war da (Film), 2 = verpasst, es hängt ein Zettel am Tor. Danach fährt er jeden Sonntag um sechs vorbei und hupt */
 function busTick(){if(ADMIN||!S.wild||S.bus==null&&!PB||S.tut||typeof INTRO==='undefined'||INTRO.laeuft)return false;let t=CORE.time();const so=t.dayIndex%7===0;   // Tag 20 ist der erste Spieltag, ein Samstag
  if(S.bus===0){{const zu=(t.dayIndex-21)*24+t.h-18.2;if(zu>0){S.epoch=CORE.epoch+zu*60/CORE.SPEED*1000;CORE.setEpoch(S.epoch);markDirty();t=CORE.time()}}if(t.dayIndex===21&&t.h>=18&&WORLD.area==='hof'&&UI.filmFrei()){S.bus=1;S.busTag=t.dayIndex;markDirty();save();INTRO.an({buch:'sonntag'});return true}return false}
  return false}
 // Bastian am 27.12.2026: „jeden Sonntag um Punkt 18 uhr am hof vorbei fährt und zwar nur um 18 uhr an dem sonntag und sonst nie“. Er fährt so los, dass er genau um sechs am Tor vorbeikommt (INTRO.VORLAUF Sekunden). Läuft unabhängig von Gesprächen und Arbeit, aufgerufen aus update
 function busPuenktlich(){if(ADMIN||!S||!S.wild||S.tut||!(S.bus>0||S.bus==null&&PB)||typeof INTRO==='undefined'||!INTRO.VORLAUF||INTRO.laeuft)return;const t=CORE.time(),ab=18-INTRO.VORLAUF*CORE.SPEED/60;if(t.dayIndex%7||t.h<ab||t.h>ab+.12||S.busTag===t.dayIndex||WORLD.area!=='hof')return;S.busTag=t.dayIndex;markDirty();INTRO.vorbei((t.h-ab)*60/CORE.SPEED)}
 /* DER ZWEITE TAG (Bastian, 27.12.2026: „Finde es gut dass man den zweiten Tag dann selber arbeiten kann, geb einem aber Tipps was man als nächstes machen könnte, aber lass einen dabei frei arbeiten, nur Tipps geben“
    und „Lass den zweiten Tag immer gleiche Bedingungen haben“): Von der Einführung bis zum Bus um sechs gibt es keine Aufgabe, keinen Pfeil und keine Szene, nur einen kleinen Tipp, der zum Hof passt.
    Das Wetter steht fest (core.js: Sonne), die ersten Zettel stehen fest (DATA.orderFirst), Besuch kommt erst danach */
 const freierTag=()=>!!S&&!ADMIN&&!!S.wild&&!S.tut&&S.bus===0&&CORE.time().dayIndex<=21;
 function tagTipp(){const h=CORE.time().h,ar=(apos()||{}).area||'hof',L=[],F=OBJS.filter(o=>o.type==='feld'&&o.state==='ok'),da=k=>OBJS.some(o=>o.type===k),zu=(id,a)=>typeof WORLD!=='undefined'&&WORLD.hindernisse&&WORLD.hindernisse().some(q=>a.test(q));
  if(h>=17)return'Um sechs kommt der Bus. Bis dahin kannst du noch machen, was du willst.';
  if(S.energy<3)return'Deine Kraft ist fast alle. Kraut, Pfützen und kleine Steine gehen auch ohne.';
  if(F.some(o=>o.crop&&prog(o,now())>=1))L.push('Dein Weizen ist reif und wartet auf dich.');
  if(S.orders.some(r=>r&&r.from&&!missing(r.items)))L.push('Am Auftragsbrett hängt ein Zettel, den du gleich erfüllen kannst.');
  if(L.length)return L[0];
  if(F.some(o=>!o.crop))L.push('Ein Feld ist leer. Säe Weizen nach, dann hast du bald wieder welchen.');
  if(ar==='wald'){L.push(WINTERW.an()?'Im Winter findest du hier Tannenzapfen und Tannengrün. Pilze und Brombeeren machen Pause.':'Holz, Pilze und Brombeeren wachsen hier immer wieder nach.');return L[L.length-1]}
  if(S.lv>1&&!da('huehner'))L.push(S.coins<(SHOP.huehner||{price:60}).price?'Im Shop gibt es jetzt den Hühnerhof. Dafür brauchst du noch ein paar Taler.':'Im Shop gibt es jetzt den Hühnerhof. Deine Taler reichen schon.');
  if(S.orders.some(r=>r&&r.from&&r.items.brombeeren&&have('brombeeren')<r.items.brombeeren))L.push('Heinz wünscht sich Brombeeren. Die wachsen im Geisterholz.');
  if(F.length<2&&S.coins>=(SHOP.feld||{price:35}).price)L.push('Im Shop gibt es ein zweites Feld. Dann erntest du doppelt so viel.');
  L.push('Zupf noch mehr Unkraut. Das bringt Erfahrung, und der Hof sieht gleich besser aus.');
  if(zu('',/^hi:kiesel/))L.push('Auf der Wiese liegen noch kleine Steine. Die brauchst du später zum Bauen.');
  if(have('holz')<6)L.push('Hol dir einen kleinen Vorrat Holz aus dem Geisterholz.');
  if(zu('',/^hi:pfuetze/))L.push('Die Pfützen auf dem Hof kannst du mit der Hand wegwischen.');
  L.push('Unten am Hoftor hängt Heinz’ Glocke. Läute, wenn du eine Frage hast.');
  return L[Math.floor(CORE.time().abs/45)%L.length]}
 function storyTick(){if(!S||sOpen||G.warten||G.queue.some(j=>j.state==='work'))return;if(S.tut&&!ADMIN){tutTick();return}if(busTick())return;if(freierTag())return;
  if(typeof TUN!=='undefined'&&TUN.wartet)return;   // erst zu Ende liefern, dann reden
  const tk=S.story.task;if(tk&&!tk.done&&condOk(tk.goal,tk.scene)){tk.done=true;toast('Aufgabe geschafft: '+tk.text);emit('story')}
  const Q=S.story.q||(S.story.q=[]);if(sQ.length){for(const id of sQ.splice(0))if(id)Q.push(id);markDirty()}while(Q.length){const id=Q[0],sc=sceneById(id);if(sc&&(sc.recurring||!S.story.seen[id])){emitScene(sc);return}Q.shift()}   // erst nach dem Lesen von der Liste (sceneDone)
  // Alte Spielstände: Werner hatte sein Amt schon niedergelegt, obwohl Bäckerei oder Linde noch zu sind. Dann gäbe es im Rathaus nichts zu tun (Jarvis, 1.1.2027)
  if(!PB&&S.story.task&&!S.story.task.done&&S.story.task.scene==='k6_ruecktritt'&&elS().phase==='keine'&&!wahlOk()){delete S.story.seen.k6_ruecktritt;S.story.task=null;markDirty();emit('story')}
  const wart=S.story.task&&!S.story.task.done;   // eine neue Hauptaufgabe wartet, bis die alte geschafft oder auf später verschoben ist
  for(const sc of scenesAll())if(!S.story.seen[sc.id]&&!(wart&&sc.warte)&&condOk(wenn(sc),sc.id)){if(S.wild&&sc.klar&&condOk(sc.klar)){merkBasis(sc.id,(sc.taskWild||sc.task||{}).goal);S.story.seen[sc.id]=now();markDirty();continue}if(amOrt(sc)){emitScene(sc);return}}   // klar: Wovon die Szene redet, ist längst fertig. Dann fällt sie weg
  if(!S.story.task||S.story.task.done||S.wild&&nurLevel(S.story.task.goal)){const q=offen();if(q&&!(S.story.task&&!S.story.task.done&&S.story.task.scene===q.scene)){S.story.task=q;markDirty();emit('story')}}}
 // Was an einem Ort passiert ist (sc.ort), wird erst erzählt, wenn die Figur im selben Gebiet ist
 const szOrt=sc=>sc.ort&&(sc.ort==='blitz'&&S.blitz&&O(S.blitz.id)||OBJ[sc.ort]||OBJS.find(o=>o.type===sc.ort&&o.state==='ok'))||null;
 const amOrt=sc=>{if(!S.wild||ADMIN||!sc.ort)return true;const o=szOrt(sc),p=apos();if(!o||!p||o.area===p.area)return true;const T=S.story.ortT||(S.story.ortT={}),t=T[sc.id]||(T[sc.id]=now());return now()-t>120000||now()<t};   // höchstens zwei Minuten warten, sonst hinge die Geschichte
 // Jüngste schon erzählte Aufgabe, die noch nicht geschafft ist
 // „Erreiche Level X“ ist nur ein Platzhalter und verdrängt nie eine richtige Aufgabe
 const nurLevel=g=>!!g&&g.level!=null&&Object.keys(g).length===1,zuFrueh=g=>{const d=g&&g.project&&projDef(g.project);return!!(d&&d.after&&!projDone(d.after))};
 function offen(){let b=null,z=-1,g=-1;for(const sc of scenesAll()){const n=S.story.seen[sc.id],ta=S.wild&&sc.taskWild||sc.task;if(n&&ta&&!sc.side&&!(S.story.spaeter||[]).includes(sc.id)&&!condOk(ta.goal,sc.id)){const w=nurLevel(ta.goal)||zuFrueh(ta.goal)?0:1;if(w<g||w===g&&n<z)continue;g=w;z=n;b={scene:sc.id,text:ta.text,goal:ta.goal,done:false}}}return b}
 // Kleine Aufgabe nebenbei: die älteste erzählte, die noch offen ist
 function neben(){if(!S.wild||S.tut)return null;let b=null,z=1/0;for(const sc of scenesAll()){const n=S.story.seen[sc.id];if(n&&sc.side&&sc.task&&n<z&&!condOk(sc.task.goal,sc.id)){z=sc.id==='n12_da'?0:n;b=sc}}return b}
 // „Später“: Die Aufgabe macht Platz und kommt beim nächsten Level wieder
 function spaeter(){const tk=S&&S.story.task;if(!tk||tk.done||S.tut)return{ok:false};(S.story.spaeter=S.story.spaeter||[]).push(tk.scene);S.story.task=null;toast('Gut, das machst du später. Beim nächsten Level fragt dich wieder jemand.');emit('story');markDirty();save();setTimeout(()=>{try{storyTick()}catch(e){}},400);return{ok:true}}
 function sceneDone(id){if(!S)return{ok:false};if(String(id).startsWith('tut:')){sOpen=null;if(S.tut&&!String(id).startsWith('tut:guck:'))tutLos();return{ok:true}}const sc=sceneById(id);if(!sc)return{ok:false,msg:'Unbekannte Szene.'};
  if(sOpen&&sOpen.id===id)sOpen=null;{const Q=S.story.q||[],i=Q.indexOf(id);if(i>=0)Q.splice(i,1)}if(S.story.seen[id]&&!sc.recurring)return{ok:true};S.story.seen[id]=now();
  if(sc.chapter!=null&&!sc.side)S.story.chapter=sc.chapter;
  const ta=S.wild&&sc.taskWild||sc.task;if(ta)merkBasis(id,ta.goal);if(sc.nimm&&S.wild&&!Array.isArray(sc.nimm)){for(const k in sc.nimm)take({[k]:Math.min(have(k),sc.nimm[k])});emit('inv')}else if(sc.nimm&&S.wild){const k=sc.nimm.find(k=>have(k)>0);if(k){take({[k]:1});emit('inv')}}if(ta&&!sc.side&&!condOk(ta.goal,id))S.story.task=nurLevel(ta.goal)&&S.wild?offen():{scene:id,text:ta.text,goal:ta.goal,done:false};   // was schon geschafft ist, wird keine Aufgabe mehr
  const r=sc.reward;if(r){if(r.zeug&&S.wild)for(const k in r.zeug)S.wild.zeug[k]=(S.wild.zeug[k]||0)+r.zeug[k];if(r.taler){S.coins+=r.taler;emit('coins')}if(r.energie){S.energy+=r.energie;emit('energy')}if(r.items){give(r.items);emit('inv')}
   if(r.taler||r.energie||r.items)emit('gift',{title:'Ein Dankeschön',text:'',items:Object.assign({},r.items||{},r.taler?{taler:r.taler}:{},r.energie?{energie:r.energie}:{})});if(r.xp)addXp(r.xp)}
if(sc.event==='schuetzenfest'&&!S.fest){S.fest=now();emit('town',{id:'schuetzenfest'})}
  emit('story');markDirty();save();setTimeout(()=>{try{storyTick()}catch(e){}},0);return{ok:true}}
 function story(){if(!S)return null;const all=scenesAll(),st=SY(),chs=(st&&st.chapters)||[],cid=S.story.chapter!=null?S.story.chapter:(chs[0]&&chs[0].id),ch=chapterOf(cid),tk=S.story.task;
  return{chapter:ch?{id:ch.id,title:ch.title,intro:ch.intro,index:chs.indexOf(ch)+1,count:chs.length}:null,
   task:S.tut?(tutS()&&tutS().aufgabe&&S.tut.p==='tun'?{text:tutS().aufgabe,done:false,progress:goalProg(tutS().ziel),scene:'tut'}:(v=>v&&v.aufgabe?{text:v.aufgabe,done:true,progress:null,scene:'tut'}:null)(STORY.anfang.schritte[S.tut.i-1])):freierTag()?{text:tagTipp(),tipp:true,done:false,progress:null,scene:'tipp'}:tk?{text:!tk.done&&elS().phase==='wahl'&&/^(e_wahlkampf|w_)/.test(tk.scene)?'Geh ins Rathaus und eröffne den Wahlabend':tk.text,done:!!tk.done,progress:goalProg(tk.goal,tk.scene),scene:tk.scene,spaeter:!!S.wild&&!tk.done}:null,neben:(q=>q?{text:q.task.text,scene:q.id}:null)(neben()),progress:{seen:all.filter(x=>S.story.seen[x.id]).length,total:all.length},open:sOpen?sOpen.id:null,fest:!!S.fest}}

 /* ---------- DORF: PROJEKTE, BÜRGERMEISTER, INVESTITIONEN ---------- */
 const DEFPROJ={baeckerei:{name:'Bäckerei Hölscher',npc:'aenne',suggest:{lv:5,taler:200,items:{weizen:20,holz:10,ei:6,milch:4},time:300}},
  kneipe:{name:'Gasthaus „Zur Linde“',npc:'jupp',suggest:{lv:8,taler:450,items:{holz:20,kartoffel:12,gruenkohl:8,fisch:4,speck:6},time:480}}};
 function projDef(id){const st=SY(),p=(st&&st.projects&&st.projects[id])||DEFPROJ[id];if(!p)return null;const g=p.suggest||DEFPROJ[id].suggest;
  return Object.assign({},p,{id,lv:g.lv,taler:g.taler,items:g.items,time:g.time,after:DATA.village.projectAfter[id]||null})}
 const projS=id=>S.proj[id]||(S.proj[id]={given:{},taler:0,st:'offen',bs:0,be:0});
 // Martinas und Willis Rezepte sind die Belohnung für ihre Dorfprojekte (Bastian, 1.1.2027: „Mach die änderungen“). Testhof: alles frei
 const DREZ={baeckerei:['Das Rezept bekommst du von Martina, sobald ihre Bäckerei wieder backt.','Nach der Bäckerei'],kneipe:['Das Rezept bekommst du von Willi, sobald die „Linde“ wieder offen ist.','Nach der „Linde“']},dorfRez=p=>p&&!ADMIN&&!projDone(p)?DREZ[p]||null:null;
 const projDone=id=>!!(S&&S.proj[id]&&S.proj[id].st==='done');
 function project(id){if(!S)return null;const d=projDef(id);if(!d)return null;const s=projS(id),t=now();
  const lockLv=S.lv<d.lv,lockAfter=false,state=s.st!=='offen'?s.st:(lockLv||lockAfter?'gesperrt':'offen');
  const items=Object.keys(d.items).map(k=>({item:k,name:I(k).name,need:d.items[k],given:s.given[k]||0,have:have(k)}));
  const can=state==='offen'&&(items.some(x=>x.given<x.need&&x.have>0)||(s.taler<d.taler&&S.coins>0));
  return{id,name:d.name,desc:d.desc||'',npc:d.npc,lv:d.lv,state,locked:state==='gesperrt',why:lockLv?'Ab Level '+d.lv:lockAfter?`Erst die ${projDef(d.after).name} fertig machen`:null,
   items,taler:{need:d.taler,given:s.taler},time:d.time,progress:state==='bau'?CORE.clamp((t-s.bs)/(s.be-s.bs),0,1):state==='done'?1:0,
   left:state==='bau'?Math.ceil(Math.max(0,s.be-t)/1000):0,done:state==='done',can,effect:d.effect||'',
   text:state==='done'?(d.open||d.done||''):state==='bau'?(d.bau||''):(d.closed||d.desc||'')}}
 const projects=()=>Object.keys(Object.assign({},DEFPROJ,(SY()&&SY().projects)||{})).map(project);
 function projectGive(id,item){if(!S)return{ok:false};const p=project(id);if(!p)return{ok:false,msg:'Dieses Projekt gibt es nicht.'};
  if(p.state!=='offen')return{ok:false,msg:p.state==='gesperrt'?p.why+'.':p.done?'Schon fertig.':'Wird schon gebaut.'};
  const d=projDef(id),s=projS(id),got={};
  for(const x of p.items){if(item&&item!==x.item)continue;const n=Math.min(x.need-x.given,have(x.item));if(n>0){take({[x.item]:n});s.given[x.item]=x.given+n;got[x.item]=n}}
  if(!item||item==='taler'){const n=Math.min(d.taler-s.taler,S.coins);if(n>0){S.coins-=n;s.taler+=n;got.taler=n;emit('coins')}}
  if(!Object.keys(got).length)return{ok:false,msg:'Dir fehlt gerade, was hier noch gebraucht wird.'};
  emit('inv');const full=Object.keys(d.items).every(k=>(s.given[k]||0)>=d.items[k])&&s.taler>=d.taler;
  const gi=Object.assign({},got);delete gi.taler;const txt=[list(gi),got.taler?got.taler+' Taler':''].filter(Boolean).join(' und ');
  if(full){const t=now();s.st='bau';s.bs=t;s.be=t+d.time*1000;toast(`${d.name}: Alles da! Fertig in ${fmt(d.time)}.`)}else toast(`${d.name}: ${txt} abgegeben.`);
  count('projekt',1);count(id==='kneipe'?'lindeTeil':'projektTeil',1);emit('project',{id});refresh(id,false);markDirty();save();return{ok:true,given:got,full}}
 // Investitionen
 const INVIDS=()=>{const st=SY();return Object.keys((st&&st.invests)||LAYOUT.invest||{})};
 const INVNEED={laternen:['strasse_dorf'],schuetzenplatz:['laternen','markt']};
 function invDef(id){const st=SY(),p=(st&&st.invests&&st.invests[id])||{};const g=p.suggest||{lv:10,taler:500,items:{holz:10},time:600};
  return Object.assign({},p,{id,name:p.name||id,lv:g.lv,taler:g.taler,items:g.items||{},time:Math.round(g.time*DATA.village.investMul),needs:INVNEED[id]||[],eff:DATA.village.investEffect[id]||{}})}
 const invS=id=>S.invest[id]||(S.invest[id]={st:'offen',bs:0,be:0});
 const investDone=id=>!!(S&&S.invest[id]&&S.invest[id].st==='done');
 const investCount=()=>S?Object.keys(S.invest).filter(investDone).length:0;
 function invEff(k){if(!S)return null;let r=null;for(const id in S.invest)if(investDone(id)){const e=DATA.village.investEffect[id]||{};if(e[k]!=null)r=k==='slots'?(r||0)+e[k]:e[k]}return r}
 function invest(id){if(!S)return null;const d=invDef(id),s=invS(id),t=now();
  const miss=d.needs.filter(x=>!investDone(x)),why=!S.mayor?'Nur als Bürgermeister':S.lv<d.lv?'Ab Level '+d.lv:miss.length?'Erst: '+miss.map(x=>invDef(x).name).join(', '):null;
  const state=s.st!=='offen'?s.st:why?'gesperrt':'offen',m=missing(d.items),afford=S.coins>=d.taler&&!m;
  return{id,name:d.name,desc:d.desc||'',effect:d.effect||'',cost:{taler:d.taler,items:Object.assign({},d.items)},time:d.time,lv:d.lv,needs:d.needs.slice(),state,
   locked:state==='gesperrt',why:state==='offen'&&!afford?(m?'Dir fehlen '+list(m):'Dir fehlen '+(d.taler-S.coins)+' Taler'):why,can:state==='offen'&&afford,
   progress:state==='bau'?CORE.clamp((t-s.bs)/(s.be-s.bs),0,1):state==='done'?1:0,left:state==='bau'?Math.ceil(Math.max(0,s.be-t)/1000):0,done:state==='done',
   text:state==='done'?(d.done||''):state==='bau'?(d.bau||''):''}}
 const invests=()=>S?INVIDS().map(invest):[];
 function investStart(id){if(!S)return{ok:false};const v=invest(id);if(!v)return{ok:false,msg:'Unbekannt.'};if(!v.can)return{ok:false,msg:(v.why||'Geht gerade nicht')+'.'};
  const s=invS(id),t=now();S.coins-=v.cost.taler;take(v.cost.items);s.st='bau';s.bs=t;s.be=t+v.time*1000;emit('coins');emit('inv');
  toast(`${v.name}: Die Arbeiten beginnen – fertig in ${fmt(v.time)}.`);emit('invest',{id});count('investition',1);markDirty();save();return{ok:true,time:v.time}}
 // Bürgermeister
 function wahlOk(){return S.lv>=DATA.village.mayor.lv&&projDone('baeckerei')&&projDone('kneipe')&&(!PB||!!S.story.seen.k6_ruecktritt||!!elS().ever)}   // Probe: erst wenn Werner sein Amt niedergelegt hat
 function mayor(){if(!S)return null;const M=DATA.village.mayor,n=NPCIDS().filter(id=>S.npc[id].hearts>=M.hearts).length;
  return{is:!!S.mayor,since:S.mayor?S.mayor.since:null,can:wahlOk(),phase:elS().phase,reqs:[{label:'Level '+M.lv,done:S.lv>=M.lv},{label:'Bäckerei wieder offen',done:projDone('baeckerei')},
   {label:'„Linde“ wieder offen',done:projDone('kneipe')}]}}
 function becomeMayor(){if(S.mayor)return;S.mayor={since:now()};S.kasseDay=CORE.time().dayIndex;toast('Lindenbrook hat gewählt: Du bist jetzt Bürgermeister!');emit('mayor',{is:true});
  for(const k in npcC)delete npcC[k];refresh('rathaus',false);markDirty();save()}
 /* ---------- BESUCHER (wie die Kunden bei Hay Day): Ab und zu kommt ein Nachbar auf den Hof und möchte etwas kaufen ----------
    Grenzen, damit es nicht zu stark wird: höchstens etwa einmal pro Spieltag, der Besucher bestimmt Ware und Menge,
    nur einfache Waren, mittlerer Preis (der Hofstand bringt mehr), nach ein paar Minuten geht er wieder. */
 const VIS={lv:2,gap:[18,30],stay:6,retry:5,max:5,no:{trueffel:1,apfelkuchen:1,brot:1,speck:1}};
 function visitPick(){const P=[];for(const id in DATA.orderWants){const s=S.npc[id];if(!s||!kennt(id)||/Schläft/.test((npcPlan(id)||{}).label||''))continue;for(const k in DATA.orderWants[id]){if(VIS.no[k]||have(k)<2)continue;P.push([id,k])}}
  if(!P.length)return null;const[from,item]=P[Math.floor(Math.random()*P.length)],q=DATA.orderQty[item]||[2,4],n=Math.max(1,Math.min(have(item),VIS.max,q[0]+Math.floor(Math.random()*(q[1]-q[0]+1)))),p=I(item).price;
  return{id:'v'+(S.seq++),from,item,n,coins:Math.max(1,Math.round(n*(p[0]+p[1])/2))}}
 function visitTick(t){if(!S||ADMIN||S.tut||S.lv<VIS.lv)return;if(!S.visit)S.visit={next:t+(VIS.gap[0]+Math.random()*(VIS.gap[1]-VIS.gap[0]))*60000,cur:null};const V=S.visit;
  if(V.cur){if(t>=V.cur.until){const n=NPC(V.cur.from);V.cur=null;V.next=t+(VIS.gap[0]+Math.random()*(VIS.gap[1]-VIS.gap[0]))*60000;toast(n.name+' ist wieder gegangen.');emit('visitor',null);markDirty()}return}
  if(t<V.next||CHARS_SLEEP())return;const c=visitPick();if(!c){V.next=t+VIS.retry*60000;return}c.until=t+VIS.stay*60000;V.cur=c;emit('visitor',visitor());markDirty()}
 const CHARS_SLEEP=()=>{try{return typeof CHARS!=='undefined'&&CHARS.sleeping}catch(e){return false}};
 function visitor(){const c=S&&S.visit&&S.visit.cur;if(!c)return null;const n=NPC(c.from);return{id:c.id,from:c.from,who:n.name,item:c.item,name:I(c.item).name,n:c.n,have:have(c.item),coins:c.coins,left:Math.max(0,Math.ceil((c.until-now())/1000)),can:have(c.item)>=c.n}}
 function visitEnd(){const V=S.visit;V.cur=null;V.next=now()+(VIS.gap[0]+Math.random()*(VIS.gap[1]-VIS.gap[0]))*60000;emit('visitor',null);markDirty();save()}
 function visitSell(){const c=S&&S.visit&&S.visit.cur;if(!c)return{ok:false,msg:'Der Besuch ist schon wieder weg.'};const n=NPC(c.from);
  if(have(c.item)<c.n){const msg='Dafür hast du nicht mehr genug '+I(c.item).name+'.';toast(msg);return{ok:false,msg}}
  take({[c.item]:c.n});S.coins+=c.coins;count('besuch',1);emit('inv');emit('coins');addPts(c.from,1);addXp(Math.max(1,Math.round(c.n*(I(c.item).xp||1)/2)));visitEnd();
  return{ok:true,coins:c.coins,msg:`${n.name} bedankt sich: +${c.coins} Taler`}}
 function visitNo(){const c=S&&S.visit&&S.visit.cur;if(!c)return{ok:false};const n=NPC(c.from);visitEnd();return{ok:true,msg:n.name+' nickt und geht weiter.'}}
 function villageTick(t){
  for(const id in S.proj){const s=S.proj[id];if(s.st==='bau'&&t>=s.be){s.st='done';const d=projDef(id);toast(d.done||d.name+' ist fertig!');addXp(id==='kneipe'?60:40);
   for(const k in npcC)delete npcC[k];emit('project',{id});emit('town',{id});refresh(id,false);markDirty();save()}}
  for(const id in S.invest){const s=S.invest[id];if(s.st==='bau'&&t>=s.be){s.st='done';const d=invDef(id);toast(d.done||d.name+' ist fertig!');
   if(d.eff.trust)for(const n of NPCIDS())addPts(n,d.eff.trust);if(d.scene&&d.scene.id)sQ.push(d.scene.id);addXp(30);emit('town',{id});markDirty();save()}}
  electionTick();
  if(S.mayor){const di=CORE.time(t).dayIndex;if(S.kasseDay==null)S.kasseDay=di;if(di>S.kasseDay&&PB&&elS().phase!=='amt')S.kasseDay=di;   // Probe: ohne gewonnene Wahl kein Kassengeld
   if(di>S.kasseDay){const K=DATA.village.kasse,days=Math.min(7,di-S.kasseDay),pay=(K.base+K.per*investCount())*days;
   S.kasseDay=di;S.coins+=pay;emit('coins');toast(`Gemeindekasse: +${pay} Taler für Lindenbrook-Arbeit.`);markDirty()}}}
 // Schlafen (21–6 Uhr) – Sprung über CORE.offset, die Zeit zählt für alles mit
 function canSleep(j){if(!S)return{ok:false,why:'Einen Moment noch …'};const c=CORE.time(),V=DATA.village.sleep;if(!(c.h>=V.from||c.h<V.to))return{ok:false,why:`Schlafen geht erst ab ${V.from} Uhr.`};
  if(G.queue.some(q=>q!==j&&q.kind!=='schlafen'))return{ok:false,why:'Erst die Warteschlange abarbeiten.'};return{ok:true,why:null}}
 function goSleep(){const c=canSleep(null);if(!c.ok)return{ok:false,msg:c.why};if(G.queue.some(q=>q.kind==='schlafen'))return{ok:true,msg:'Unterwegs ins Bett'};
  if(!okState(OBJ.haus)){doSleep();return{ok:true,msg:'Gute Nacht'}}   // solange der Kotten kaputt ist, geht es ohne Umweg
  return enqueue('haus','schlafen')}
 // Erst geht die Figur durch die Haustür, dann springt die Zeit
 function doSleep(){if(G.bett)return;if(typeof CHARS!=='undefined'&&CHARS.hinein&&okState(OBJ.haus)){G.bett=1;emit('bett');CHARS.hinein(()=>{G.bett=0;if(S)doSleep2()});return}doSleep2()}
 function doSleep2(){const from=now(),t=CORE.time(),to6=DATA.village.sleep.to*60;let d=((to6-t.abs%1440)%1440+1440)%1440;if(d<1)d=1440;
  CORE.offset+=d/CORE.SPEED*1000;S.off=CORE.offset;S.energy=Math.max(S.energy,eMax());if(S.tut)S.tut.h=DATA.village.sleep.to;count('schlafen',1);
  emit('sleep',{from,to:now()});emit('energy');tick(false);if(!S.tut)toast('Guten Morgen! Du hast gut geschlafen – die Energie ist voll.');markDirty();save()}
 // Feste Dorf-Objekte: zusätzliche Felder für view(), Marker, Aktionen
 function extView(o){switch(o.type){case'baeckerei':case'kneipe':{const p=project(o.type);return p?{project:p.state,open:p.done}:null}
  case'rathaus':return{mayor:!!S.mayor,election:elS().phase};case'schuetzenplatz':return{ready:investDone('schuetzenplatz'),fest:!!S.fest};default:return null}}
 function extMarker(o,t){if(o.type==='baeckerei'||o.type==='kneipe'){const p=project(o.type);if(!p||p.locked||p.done)return null;
   return p.state==='bau'?{icon:'uhr',text:rest_(p.left),ready:false,bau:true}:{icon:'hammer',text:null,ready:p.can}}
  if(o.type==='ententeich')return TEICH.marker(o,S.obj[o.id]);
  if(o.type==='rathaus'){const ph=elS().phase;if(ph==='offen'||ph==='wahl')return{icon:'wahl',text:null,ready:true};return S.mayor&&invests().some(v=>v.can)?{icon:'taler',text:null,ready:true}:null}
  return undefined}
 function extActions(o){if(o.type==='baeckerei'||o.type==='kneipe')return[{key:'oeffnen',label:'Dorfprojekt ansehen',panel:'projekt'}];
  if(o.type==='rathaus'){const ph=elS().phase;return S.mayor?[{key:'oeffnen',label:'Investitionen planen',panel:'rathaus'}].concat(ph!=='amt'?[{key:'wahl',label:'Zur Wahl',panel:'wahl'}]:[]):ph!=='keine'?[{key:'wahl',label:ph==='offen'?'Kandidieren':'Zur Wahl',panel:'wahl'}]:[]}
  if(o.type==='haus'&&o.state==='ok')return[{key:'schlafen',label:'Schlafen gehen',job:'Schlafen gehen',kind:'schlafen',anim:'reden',sec:.12,energy:0,n:0,icon:'mond'}];
  return null}
 function npc(id){if(!S)return null;const n=npcs().find(x=>x.id===id);if(!n)return null;const p=npcPlan(id),q=npcXZ(id),d=NPC(id);
  return Object.assign(n,{area:p.area,x:q?q[0]:p.x,z:q?q[1]:p.z,spot:p.spot,home:d.home||null,homeArea:(LAYOUT.spots[d.home]||{}).area||null})}

 /* ---------- WAHL (12.8): Kandidatur, Wahlkampf, Wahl, Amtszeit ---------- */
 const EL=()=>{const d=DATA.village.election,st=SY(),e=(st&&st.election)||{},yd=CORE.YDAYS||120;
  return Object.assign({},d,{campaign:e.days||d.campaign,term:e.term||d.term||yd,households:Math.max(0,(e.votes||40)-d.familyVotes*NPCIDS().length)})};
 // „3 Monate“ / „4 Tage“ (Monat = Länge eines Monats in CORE.MDAYS)
 function zeitText(days){const md=(CORE.MDAYS&&CORE.MDAYS[0])||30;if(days>=md){const m=Math.round(days/md);return m===1?'1 Monat':m+' Monate'}return days===1?'1 Tag':days+' Tage'}
 const tageText=d=>d===1?'1 Tag':d+' Tage';
 const synth={};   // erzeugte Szenen (Zwischenstand je Jahreszeit)
 function elS(){if(!S.elect)S.elect={phase:'keine',opts:[],picked:[],rivals:[],running:false,camp:0,deeds:0,term:0,promises:[],base:{},record:{kept:0,broken:0,terms:0,wins:0,votes:0},result:null,fremd:null,seed:1,ever:false,wasMayor:false};
  if(S.trust==null)S.trust=EL().trustStart;return S.elect}
 const dayNow=()=>CORE.time().dayIndex;
 const RSCN=()=>{const st=SY();return(st&&st.election&&st.election.scenes)||{}};
 function recurring(id){const sc=RSCN();for(const k in sc){const v=sc[k];if(v&&v.id===id)return v;if(v&&!v.id&&typeof v==='object')for(const r in v)if(v[r]&&v[r].id===id)return v[r]}return null}
 function rivalsDef(){const st=SY(),r=st&&st.rivals,base=DATA.village.rivals;
  if(r&&!Array.isArray(r))return Object.keys(r).map((k,i)=>{const x=r[k],b=base[i]||base[0];return{id:k,name:x.full||x.name||b.name,short:x.name||b.name,role:x.role||b.role,base:b.base,
   program:(x.program||[]).map(p=>typeof p==='string'?p:p.name),programText:(x.program||[]).map(p=>typeof p==='string'?'':p.text||''),lean:x.lean||{},
   effect:typeof x.effect==='object'?x.effect.text:(x.effect||b.effect),eff:(x.effect&&x.effect.suggest)||{},slogan:x.slogan||'',poster:x.poster||'',lines:x.lines||{},greet:x.greet||[]}});
  return base.map(b=>Object.assign({program:[],lean:{},eff:{},lines:{},greet:[]},b))}
 const rivalOf=id=>rivalsDef().find(r=>r.id===id)||null;
 // Vorrat der Vorhaben: Investitionen (STORY.invests) + Dorfziele (STORY.pledges bzw. DATA.village.goals)
 function pledgeDef(id){const st=SY(),p=st&&st.pledges&&st.pledges[id];if(p){const g=(p.suggest&&p.suggest.goal)||{};return Object.assign({id},p,{goal:g})}
  const G0=DATA.village.goals[id];return G0?{id,name:G0.name,promise:G0.desc,desc:G0.desc,likes:DATA.village.popular[id]||{},hard:G0.hearts?3:G0.n>=20?2:1,
   goal:G0.hearts?{hearts:G0.hearts}:G0.stat==='auftrag'?{auftraege:G0.n}:G0.stat==='stand'?{verkauf:G0.n}:{stat:G0.stat,n:G0.n}}:null}
 const PLEDGES=()=>{const st=SY();return Object.keys((st&&st.pledges)||DATA.village.goals)};
 const DIFF=['leicht','leicht','mittel','schwer'];
 function optInfo(id){const pl=pledgeDef(id);
  if(pl){const L=pl.likes||{};return{id,kind:'ziel',name:pl.name,promise:pl.promise||pl.desc,desc:pl.desc,likes:L,popularity:Object.values(L).reduce((a,b)=>a+b,0),difficulty:DIFF[pl.hard||2],hard:pl.hard||2,goal:pl.goal}}
  const d=invDef(id),L=d.likes||DATA.village.popular[id]||{};
  return{id,kind:'invest',name:d.name,promise:d.promise||d.desc||'',desc:d.desc||d.effect||'',likes:L,popularity:Object.values(L).reduce((a,b)=>a+b,0),
   difficulty:DIFF[d.hard||(d.taler>=1000?3:d.taler>=550?2:1)],hard:d.hard||2,cost:{taler:d.taler,items:Object.assign({},d.items)},time:d.time}}
 const delta=(e,k)=>(S.stats[k]||0)-((e.base||{})[k]||0);
 function optVal(id,e){const pl=pledgeDef(id);if(!pl){const v=invest(id);return{have:v&&v.done?1:(v?v.progress||0:0),need:1}}const g=pl.goal;
  if(g.hearts){const ids=NPCIDS(),n=g.npcs||ids.length;return{have:Math.min(n,ids.filter(x=>S.npc[x].hearts>=g.hearts).length),need:n}}
  if(g.auftraege)return{have:Math.min(g.auftraege,delta(e,'auftrag')),need:g.auftraege};
  if(g.verkauf)return{have:Math.min(g.verkauf,delta(e,'waren')),need:g.verkauf};
  if(g.taler)return{have:Math.min(g.taler,delta(e,'kasse')),need:g.taler};
  if(g.items){const k=Object.keys(g.items)[0],n=g.items[k];if(g.perSeason){const q=Math.ceil(EL().term/((CORE.MDAYS&&CORE.MDAYS[0]||30)*3));let h=0;
    for(let i=0;i<q;i++)h+=Math.min(n,delta(e,'pledge_'+id+'_'+i));return{have:h,need:n*q,item:k,perSeason:n}}return{have:Math.min(n,delta(e,'pledge_'+id)),need:n,item:k}}
  if(g.stat)return{have:Math.min(g.n,delta(e,g.stat)),need:g.n};return{have:0,need:1}}
 const optDone=(id,e)=>{const v=optVal(id,e);return v.have>=v.need};
 const MEHR=2;
 // Stimmen: je benannter Nachbar familyVotes, dazu namenlose Haushalte; Anteil aus Vertrauen, Programm, Wahlkampf, Bilanz
 function votes(){const e=elS(),E2=EL(),rv=e.rivals.length?e.rivals:rivalsDef();
  const like=(n)=>e.picked.reduce((a,id)=>a+((optInfo(id).likes||{})[n]||0),0);
  const mehr=PB&&!e.record.wins?MEHR:0;   // Probe: Beide haben mehr Rückhalt im Dorf, ohne Wahlkampf verliert man die erste Wahl knapp
  const rec=e.record.kept*1-e.record.broken*2,deeds=Math.min(e.deeds,20)*.15;const res={du:0};for(const r of rv)res[r.id]=0;
  const share=(you,others,w)=>{const sum=you+others.reduce((a,b)=>a+b,0);res.du+=w*you/sum;rv.forEach((r,i)=>res[r.id]+=w*others[i]/sum)};
  for(const n of NPCIDS()){share(Math.max(.2,1+S.npc[n].hearts*.6+like(n)*.4+deeds+rec+S.trust/50),rv.map(r=>(r.base||2.2)+mehr+((r.lean||{})[n]||0)*.5),E2.familyVotes)}
  const avg=f=>NPCIDS().reduce((a,x)=>a+f(x),0)/NPCIDS().length;
  share(Math.max(.2,1+S.trust/25+avg(like)*.4+deeds+rec),rv.map(r=>(r.base||2.2)+mehr+avg(n=>(r.lean||{})[n]||0)*.5),E2.households);
  const total=E2.households+E2.familyVotes*NPCIDS().length,out={total};let sum=0;for(const k in res){out[k]=Math.round(res[k]);sum+=out[k]}out.du+=total-sum;return out}
 // ganze Tage bis zum Ende von Wahlkampf oder Amtszeit (nach einer Pause stehen dort krumme Werte)
 const tageRest=(e,d)=>Math.max(0,Math.ceil((e.phase==='wahlkampf'?e.camp+EL().campaign:e.phase==='amt'?e.term+EL().term:e.phase==='fremd'&&e.fremd?e.fremd.until:d)-d-1e-6));
 function election(){if(!S)return null;const e=elS(),d=dayNow(),E2=EL();
  const prom=e.promises.map(id=>{const v=optVal(id,e);return Object.assign(optInfo(id),{done:v.have>=v.need,progress:CORE.clamp(v.have/v.need,0,1),have:v.have,need:v.need,item:v.item||null})});
  return{phase:e.phase,running:e.running,options:e.opts.map(id=>Object.assign(optInfo(id),{picked:e.picked.includes(id)})),picked:e.picked.slice(),
   rivals:e.rivals.map(r=>({id:r.id,name:r.name,short:r.short||r.name,role:r.role,program:r.program.slice(),programText:(r.programText||[]).slice(),slogan:r.slogan||'',poster:r.poster||'',effect:r.effect})),
   days:tageRest(e,d),term:E2.term,termText:zeitText(E2.term),
   poll:e.phase==='wahlkampf'||e.phase==='wahl'?votes():null,promises:prom,termLeft:e.phase==='amt'?tageRest(e,d):0,
   record:Object.assign({},e.record),trust:Math.round(S.trust),result:e.result,mayor:!!S.mayor,fremd:e.fremd?Object.assign({},e.fremd):null,
   text:elText(e,d),canRun:e.phase==='offen'&&!e.running,canVote:e.phase==='wahl',why:e.phase==='keine'?'Ab Level '+DATA.village.mayor.lv+', wenn Bäckerei und „Linde“ wieder offen sind':null}}
 function elText(e,d){const st=SY(),U=(st&&st.election&&st.election.ui)||{},E2=EL();let t='';
  const left=tageRest(e,d);
  if(e.phase==='offen')t=e.running?(U.auswahl||''):(U.offen||'');else if(e.phase==='wahlkampf')t=(U.wahlkampf||'').replace('{tage}',tageText(left));
  else if(e.phase==='wahl')t=U.wahl||'';else if(e.phase==='amt')t=(left<=E2.knapp&&U.knapp?U.knapp:U.amt||'').replace('{zeit}',zeitText(left)).replace('{n}',e.promises.filter(id=>optDone(id,e)).length);
  else if(e.phase==='fremd'&&e.fremd)t=(U.fremd||'').replace('{name}',e.fremd.name).replace('{zeit}',zeitText(left));
  return t}
 function elEmit(extra){emit('election',Object.assign({phase:elS().phase},extra||{}))}
 function electionRun(){if(!S)return{ok:false};const e=elS();if(e.phase!=='offen')return{ok:false,msg:e.phase==='keine'?election().why+'.':'Gerade ist keine Wahl.'};
  const r=CORE.rng(hash('wahl|'+(++e.seed)+'|'+S.lv+'|'+dayNow()));
  const pool=INVIDS().filter(id=>!investDone(id)).concat(PLEDGES().filter(id=>{const p=pledgeDef(id);return!(p.goal.hearts&&optDone(id,{base:{}}))}));
  for(let i=pool.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]]}
  e.opts=pool.slice(0,6);e.picked=[];e.running=true;e.rivals=rivalsDef().slice(0,2).map(x=>({id:x.id,name:x.name,short:x.short,role:x.role,base:x.base||2.2,effect:x.effect||'',eff:x.eff||{},
   program:x.program.slice(0,2),programText:(x.programText||[]).slice(0,2),lean:Object.assign({},x.lean),slogan:x.slogan,poster:x.poster}));
  count('kandidatur',1);elEmit({run:true});markDirty();save();return{ok:true,options:election().options}}
 function electionPick(ids){if(!S)return{ok:false};const e=elS();if(!e.running||e.phase!=='offen')return{ok:false,msg:'Erst kandidieren.'};
  ids=(ids||[]).filter((x,i,a)=>e.opts.includes(x)&&a.indexOf(x)===i);if(ids.length!==2)return{ok:false,msg:'Wähle genau 2 Vorhaben.'};
  e.picked=ids;e.phase='wahlkampf';e.camp=dayNow();e.deeds=0;count('programm',1);toast('Der Wahlkampf beginnt! Sprich mit den Leuten, mach Geschenke und erfülle Aufträge.');
  elEmit({picked:ids});markDirty();save();return{ok:true}}
 function electionVote(){if(!S)return{ok:false};const e=elS();if(e.phase!=='wahl')return{ok:false,msg:e.phase==='wahlkampf'?'Der Wahlkampf läuft noch.':'Gerade ist keine Wahl.'};
  // Gleichstand: Der Amtsinhaber bleibt; ohne Amt braucht man mehr Stimmen als jeder Gegner
  const v=votes(),wasM=!!S.mayor,first=!(e.record.votes>0),top=e.rivals.slice().sort((a,b)=>v[b.id]-v[a.id])[0],tie=v.du===v[top.id],won=v.du>v[top.id]||(tie&&wasM),best=won?'du':top.id;
  e.result={votes:v,winner:best,won,tie,day:dayNow()};e.running=false;e.record.votes++;
  const RS=RSCN(),ab=sceneById(first?'k6_wahlabend':RS.abend&&RS.abend.id),gleich=!!ab&&!sOpen&&(ab.recurring||!S.story.seen[ab.id]);if(ab&&!gleich)sQ.push(ab.id);
  if(won){e.record.wins++;if(!S.mayor){S.mayor={since:now()};S.kasseDay=dayNow();emit('mayor',{is:true})}e.phase='amt';e.term=dayNow();e.promises=e.picked.slice();e.base=Object.assign({},S.stats);e.season=CORE.time().season;e.warned=false;
   if(e.record.wins>1)sQ.push(wasM?(RS.wiederwahl&&RS.wiederwahl.id):(RS.sieg&&RS.sieg.id));
   }
  else{const r=e.rivals.find(x=>x.id===best)||e.rivals[0];if(S.mayor){S.mayor=null;emit('mayor',{is:false})}e.phase='fremd';
   e.fremd={id:r.id,name:r.name,effect:r.effect,eff:r.eff||{},until:dayNow()+(DATA.nachwahl||EL().term)};e.promises=[];
   const nl=RS.niederlage&&RS.niederlage[r.id];if(nl)sQ.push(nl.id);}
  for(const k in npcC)delete npcC[k];count('wahl',1);elEmit({result:e.result});emit('story');markDirty();save();if(gleich)emitScene(ab);return{ok:true,result:e.result,szene:gleich?ab.id:null}}
 function electionTick(){if(ADMIN)return;const e=elS(),d=dayNow(),RS=RSCN();
  if(e.phase==='keine'&&wahlOk()){e.phase='offen';e.ever=true;for(const k in npcC)delete npcC[k];elEmit()}
  if(e.phase==='wahlkampf'&&d>=e.camp+EL().campaign){e.phase='wahl';toast('Heute ist Wahltag! Eröffne im Rathaus den Wahlabend.');elEmit()}
 if(e.phase==='amt'&&d<e.term+EL().term){const se=CORE.time().season,st=SY(),SS=st&&st.election&&st.election.season;
   if(e.season!==se){if(e.season&&SS&&SS[se]){const all=e.promises.every(id=>optDone(id,e)),id='w_zwischen_'+se;
     synth[id]={id,chapter:null,side:true,recurring:true,lines:[{who:'alfons',text:SS[se][all?0:1]}]};sQ.push(id)}e.season=se}
   const left=e.term+EL().term-d;if(left<=EL().knapp&&!e.warned&&!e.promises.every(id=>optDone(id,e))){e.warned=true;toast(elText(e,d))}}
  if(e.phase==='amt'&&d>=e.term+EL().term){let kept=0,broken=0;for(const id of e.promises)optDone(id,e)?kept++:broken++;
   e.record.terms++;e.record.kept+=kept;e.record.broken+=broken;
   if(broken){S.trust=Math.max(0,S.trust-EL().broken*broken);for(const n of NPCIDS()){const s=S.npc[n];if(s.hearts>0){s.hearts--;s.pts=0}}emit('npcs');
    toast(`Die Amtszeit ist um. ${broken===1?'Ein Versprechen':broken+' Versprechen'} nicht gehalten – das Dorf ist enttäuscht.`)}
   if(kept){S.trust=Math.min(100,S.trust+EL().kept*kept);for(const n of NPCIDS())addPts(n,kept);if(!broken)toast('Die Amtszeit ist um – alle Versprechen gehalten! Lindenbrook vertraut dir.')}
   const k=broken===0?'gehalten':kept===0?'gebrochen':'teils';if(RS[k])sQ.push(RS[k].id);if(RS.neuwahl)sQ.push(RS.neuwahl.id);
   e.phase='offen';e.running=false;elEmit({termEnd:{kept,broken}})}
  if(e.phase==='fremd'&&d>=e.fremd.until){e.phase='offen';e.fremd=null;e.running=false;if(RS.fremd_ende)sQ.push(RS.fremd_ende.id);elEmit()}}
 function electionDeed(k){const e=S&&S.elect;if(e&&e.phase==='wahlkampf'&&['gespraech','schenken','auftrag'].includes(k)){e.deeds++;S.trust=Math.min(100,S.trust+.5)}}
 const fremdEff=k=>{const e=S&&S.elect;return e&&e.phase==='fremd'&&e.fremd&&e.fremd.eff?e.fremd.eff[k]:null};
 // Dorfziele mit Abgabe: Gemeindekasse und Waren (z. B. Brote für die Schule)
 function kasseGive(n){if(!S)return{ok:false};n=Math.floor(Math.min(n||0,S.coins));if(n<=0)return{ok:false,msg:'Wie viele Taler?'};S.coins-=n;count('kasse',n);emit('coins');elEmit();markDirty();save();return{ok:true,taler:n,msg:`${n} Taler in die Gemeindekasse eingezahlt.`}}
 function pledgeGive(id){if(!S)return{ok:false};const e=elS(),p=pledgeDef(id);if(!p||!p.goal.items||!e.promises.includes(id))return{ok:false,msg:'Dafür gibt es gerade nichts abzugeben.'};
  const k=Object.keys(p.goal.items)[0],v=optVal(id,e);let key='pledge_'+id,room=v.need-v.have;
  if(v.perSeason){const qi=Math.floor((dayNow()-e.term)/((CORE.MDAYS&&CORE.MDAYS[0]||30)*3));key+='_'+qi;room=v.perSeason-delta(e,key)}
  const n=Math.min(room,have(k));if(n<=0)return{ok:false,msg:room<=0?(v.perSeason?'Für diese Jahreszeit schon erledigt.':'Schon erledigt.'):`Dir fehlen ${I(k).many}.`};
  take({[k]:n});count(key,n);emit('inv');elEmit();markDirty();save();return{ok:true,given:{[k]:n},msg:`${qty(k,n)} abgegeben.`}}
 // Gegenkandidaten als Figuren: Tagesplan nur rund um Wahlkampf, Wahl und ihre Amtszeit
 const RIVALPLAN={gisela:[[0,'west_dorf','weg','Ist zu Hause'],[9,'d_kirche','stehen','Verteilt Flugblätter vor der Kirche'],[12,'west_dorf','weg','Rechnet zu Hause nach'],[14,'d_schuetzen','stehen','Hängt Wahlplakate auf'],[17,'west_dorf','weg','Ist zu Hause']],
  ludger:[[0,'ost_dorf','weg','Ist zu Hause'],[10,'d_schuetzen','stehen','Misst den Schützenplatz aus'],[13,'d_platz','stehen','Hält eine Rede auf dem Dorfplatz'],[16,'ost_dorf','weg','Telefoniert mit der Baufirma']]};
 function rivalPlan(id,t){const e=S&&S.elect;if(!e||!['wahlkampf','wahl','fremd'].includes(e.phase)||!e.rivals.some(r=>r.id===id))return null;
  const pl=RIVALPLAN[id]||RIVALPLAN.gisela,n={id,plan:pl};return planObj(n,planIdx(n,t.h!==undefined?t.h:t.hour))}
 function rivalTalk(id){const r=rivalOf(id);if(!r)return null;const e=elS(),L=r.lines||{},poll=e.phase==='wahlkampf'||e.phase==='wahl'?votes():null;
  const key=e.phase==='fremd'?(e.fremd&&e.fremd.id===id?'amt':'niederlage'):poll?(poll[id]>poll.du?'vorn':'hinten'):'vorstellung';
  const pickL=x=>Array.isArray(x)?x[Math.floor(Math.random()*x.length)]:x;let lines=[];
  if(r.greet&&r.greet.length)lines.push(pickL(r.greet));const t=L[key]||L.wahlkampf||L.vorstellung;if(t)lines=lines.concat(Array.isArray(t)?[pickL(t)]:[t]);
  if(!lines.length)lines=[r.slogan||'Moin.'];return{name:r.short||r.name,portrait:id,lines:lines.map(x=>typeof x==='string'?x:x.text||''),rival:true}}
 function rivalCard(id){const r=rivalOf(id);if(!r)return null;const p=rivalPlan(id,CORE.time());
  return{id:'npc:'+id,title:r.short||r.name,icon:'npc:'+id,portrait:id,sub:r.role,status:p?p.label:r.slogan,slogan:r.slogan,program:r.program,rival:true,stars:0,maxStars:0,
   need:{energy:0,items:{}},get:{},actions:[{key:'sprechen',label:'Sprechen',enabled:!!p&&p.act!=='weg',why:p&&p.act!=='weg'?null:'Nicht da'}],upgrade:null,locked:false,queued:false}}

 /* ---------- TAGESAUFGABEN ---------- */
 function dailyNeed(x){if(!x.need)return true;if(x.need==='obst')return['apfel','haselnuss','kirschen'].some(srcOk);if(x.need==='stand')return standOk();return srcOk(x.need)&&!(DATA.crops[x.need]&&!wannOk(x.need,now()))}
 function dailyEnsure(){const k=dayKey();if(S.daily&&S.daily.key===k)return false;
  const r=CORE.rng(hash(k+'|'+S.lv)),lv=S.lv;
  const da=new Set(),geht=x=>x.lv<=lv&&dailyNeed(x)&&!da.has(x.c)&&!(redenZu()&&(x.c==='reden'||x.c==='schenken'));   // nichts doppelt: dieselbe Arbeit soll nicht zweimal zählen
  const tasks=DATA.daily.map(cat=>{let opts=cat.filter(geht);if(!opts.length)opts=DATA.daily.flat().filter(geht);if(!opts.length)opts=[DATA.daily[0][1]];const d=opts[Math.floor(r()*opts.length)%opts.length];da.add(d.c);
   return{c:d.c,icon:d.icon,text:d.text,goal:d.goal(lv),claimed:false,done:false}});
  S.daily={key:k,lv,c:{},met:[],tasks,bonus:false};return true}
 function dailyMet(id){if(!S.daily)return;if(!S.daily.met.includes(id)){S.daily.met.push(id);count('reden',1)}}
 function count(k,n){if(!S)return;S.stats[k]=(S.stats[k]||0)+n;if(n)electionDeed(k);if(!S.daily||!n)return;
  const c=S.daily.c;c[k]=(c[k]||0)+n;let ch=false;
  for(const x of S.daily.tasks)if(x.c===k&&!x.done&&c[k]>=x.goal){x.done=true;ch=true;toast('Tagesaufgabe geschafft: '+taskLabel(x))}
  if(ch)emit('daily')}
 const taskLabel=x=>x.text.replace('{n}-mal',x.goal===1?'einmal':x.goal+'-mal').replace('{n}',x.goal);
 function daily(){if(!S||!S.daily)return[];const c=S.daily.c,rw=DATA.dailyReward(S.daily.lv);
  return S.daily.tasks.map(x=>({icon:x.icon,label:taskLabel(x),prog:Math.min(x.goal,c[x.c]||0),goal:x.goal,done:!!x.done,claimed:!!x.claimed,reward:{taler:rw.taler,xp:rw.xp}}))}
 function claimDaily(i){if(!S||!S.daily)return{ok:false};const x=S.daily.tasks[i];if(!x)return{ok:false,msg:'Diese Aufgabe gibt es nicht.'};
  if(x.claimed)return{ok:false,msg:'Schon abgeholt.'};if(!x.done)return{ok:false,msg:'Noch nicht geschafft.'};
  const rw=DATA.dailyReward(S.daily.lv);x.claimed=true;S.coins+=rw.taler;emit('coins');emit('daily');addXp(rw.xp);
  if(!S.daily.bonus&&S.daily.tasks.every(y=>y.claimed)){S.daily.bonus=true;const b=DATA.dailyBonus(S.daily.lv);S.coins+=b.taler;S.energy+=b.energie;gems();S.gems+=1;emit('gems');
   emit('coins');emit('energy');emit('gift',{title:'Alle Tagesaufgaben geschafft!',text:'Neue Aufgaben gibt es nach Mitternacht, nach deiner echten Uhr.',items:{taler:b.taler,energie:b.energie}})}
  markDirty();save();return{ok:true,reward:rw}}

 /* ---------- TIPPS (Heinz führt durch die ersten Schritte) ---------- */
 const notRuin=id=>!OBJ[id]||OBJ[id].state!=='ruine';
 const tipDone={saat:()=>S.stats.saat>0,ernte:()=>S.stats.ernte>0,kotten:()=>notRuin('haus'),holz:()=>notRuin('lager')||have('holz')>=4,scheune:()=>notRuin('lager'),
  auftrag:()=>S.stats.auftrag>0,shop:()=>S.stats.kauf>0,stand:()=>notRuin('stand'),reden:()=>S.stats.gespraech>0,ausbau:()=>S.stats.ausbau>0};
 const TIPLV={shop:2,stand:7,ausbau:3};
 function tipCalc(){if(!S)return null;
  if(S.energy<2&&!G.queue.length)return{who:'heinz',id:'energie',text:DATA.tipEnergy};
  const c=cap();if(c.used>=c.max*.95)return{who:'heinz',id:'voll',text:DATA.tipFull};
  if(freierTag())return null;if(scenesAll().length){const tk=S.story.task;return tk&&!tk.done?{who:'heinz',id:'task:'+tk.scene,text:tk.text,task:true}:null}
  for(const x of DATA.tips){if(S.tips[x.id]||x.id==='reden'&&redenZu()||S.lv<(TIPLV[x.id]||1)||tipDone[x.id]&&tipDone[x.id]())continue;return{who:'heinz',id:x.id,text:x.text}}
  return null}
 // Pause: derselbe Hinweis und Zusatzhinweise (Energie, Lager) bleiben aus, bis die Pause vorbei ist; ist der pausierte Schritt erledigt, kommt der nächste sofort.
 // tipSkip(id): Schritt überspringen, danach 3 min ganz Ruhe. tipSkip('alle') = tipsOff(true).
 function tipShown(){if(!S||S.tipOff)return null;const n=tipCalc();if(!n||now()>=tipUntil)return n;
  if(!tipPid||tipPid==='*'||n.id===tipPid||n.id==='energie'||n.id==='voll')return null;return n}
 function tipRefresh(){if(S&&S.tut){if(tipC){tipC=null;emit('tip',null)}return}const n=tipShown();if(!same(n,tipC)){tipC=n;emit('tip',n)}}
 function tip(){if(tipC===null&&S)tipRefresh();return tipC}
 function tipPause(min){if(!S)return null;tipUntil=now()+(min==null?3:min)*60000;tipPid=tipC?tipC.id:tipPid;tipRefresh();return{until:tipUntil,id:tipPid}}
 function tipsOff(v){if(!S)return false;if(typeof v==='boolean'&&v!==!!S.tipOff){S.tipOff=v;if(!v){tipUntil=0;tipPid=null}markDirty();save();tipRefresh()}return!!S.tipOff}
 function tipSkip(id){if(!S)return;if(id==='alle')return tipsOff(true);const k=id||(tipC&&tipC.id);if(k&&k!=='energie'&&k!=='voll'){S.tips[k]=1;markDirty()}tipUntil=now()+3*60000;tipPid='*';tipRefresh()}

 /* ---------- KARTEN & HINWEISE ---------- */
 const TIERTXT={
  huehner:{n:r=>`${qty('ei',r)} ${r===1?'liegt':'liegen'} im Nest`,full:'Die Nester sind voll',fullDay:'Die Nester sind voll – sammel die Eier ein!',
   sleep:'Die Hühner schlafen im Stall. Ab 6 Uhr legen sie wieder.',night:'. Die Hühner schlafen schon – die Eier kannst du trotzdem holen.',wait:l=>'Die Hühner scharren im Hof – nächstes Ei in '+l},
  kuehe:{n:r=>`Die Kühe geben ${r} Milch`,full:'Die Euter sind voll',fullDay:'Die Euter sind voll – Zeit zum Melken!',
   sleep:'Die Kühe schlafen im Stall. Morgen früh gibt’s wieder Milch.',night:'. Jetzt schlafen die Kühe – ab 6 Uhr kannst du melken.',wait:l=>'Die Kühe käuen wieder – frische Milch in '+l},
  schweine:{n:r=>`${r} Speck liegt bereit`,full:'Die Speckkammer ist voll',fullDay:'Die Speckkammer ist voll – hol den Speck ab!',
   sleep:'Die Bentheimer schlafen tief und fest im Stroh.',night:'. Die Schweine schlafen – ab 6 Uhr kannst du den Speck holen.',wait:l=>'Die Bentheimer suhlen sich – Speck in '+l},
  trueffel:{n:r=>r===1?'Das Trüffelschwein hat einen Trüffel erschnüffelt!':`Das Trüffelschwein hat ${r} Trüffel erschnüffelt!`,full:'Mehr Trüffel findet es gerade nicht',fullDay:'Mehr Trüffel findet es gerade nicht – hol sie dir!',
   sleep:'Das Trüffelschwein schnarcht unter dem Baumstumpf.',night:'. Es schläft jetzt – ab 6 Uhr kannst du die Trüffel holen.',wait:l=>'Das Trüffelschwein wühlt mit dem Rüssel – vielleicht findet es in '+l+' etwas'}};
 function tiereKarte(c,o){const vi=viehItem(o.type),cnt=tierN(o),pl=tierPl(o);if(!vi)return;const e=viehEntry(vi);c.tiere={n:cnt,max:pl,label:TY(o).animal,key:vi.key,name:vi.name,price:e.price,can:cnt<pl&&S.coins>=e.price&&S.lv>=vi.lv,why:cnt>=pl?(S.obj[o.id].stars<maxSt(o)?o.type==='ententeich'?'Alle Plätze belegt – bau das Entenhaus aus':'Alle Plätze belegt – bau den Stall aus':'Alle Plätze belegt'):S.lv<vi.lv?'Ab Level '+vi.lv:S.coins<e.price?`Dir fehlen ${e.price-S.coins} Taler`:null}}
 function card(id){if(!S)return null;if(isNpc(id))return npcCard(id.slice(4));const o0=O(id);if(!o0)return null;const o=id===HUETTE_&&o0.state!=='ok'?O(id='angel'):o0;
  const T=TY(o),s=S.obj[id],t=now(),L=locked(o),okS=o.state==='ok',star=!!T.up&&okS;
  const c={id,key:o.key,type:o.type,title:title(o),icon:o.type==='feld'?o.crop:T.w&&T.item||DATA.icons[o.type]||o.type,sub:'',stars:star?s.stars:0,maxStars:star?maxSt(o):0,status:'',
   need:{energy:0,items:{}},get:{},actions:[],upgrade:null,repair:null,state:o.state,movable:o.movable,locked:L,lv:o.lv||1,progress:null,left:null,energy:S.energy,
   queued:G.queue.some(j=>j.id===id)};
  const qd=c.queued;
  const acts=actionsOf(o).map(a=>{const x={key:a.key,label:a.label,enabled:true,why:null};if(a.icon)x.icon=a.icon;
   if(a.panel){x.panel=a.panel;return x}
   x.need={energy:a.energy||0,items:Object.assign({},a.items||{})};if(a.taler)x.need.taler=a.taler;
   x.get=a.kind==='backen'||a.kind==='mahlen'||a.kind==='hkochen'&&a.out>1?{[a.item]:a.out}:a.kind==='reparieren'?{xp:REP(o).xp}:a.kind==='saeen'?{[a.crop]:DATA.crops[a.crop].yield+TY(o).add[s.stars-1]}:a.n?{[a.item]:a.n}:{};
   if(a.crop){x.crop=a.crop;if(DATA.crops[a.crop].wann)x.wann=DATA.crops[a.crop].wann}
   if(L&&a.kind!=='reparieren'){x.enabled=false;x.why='Ab Level '+o.lv}
   else if(qd&&a.kind!=='angeln'){x.enabled=false;x.why='Hier ist schon etwas eingeplant';if(G.queue.some(j=>j.id===id&&j.action===a.key)){x.why='Steht schon in der Warteschlange';x.label='In der Warteschlange'}}
   else if(G.queue.length>=QMAX){x.enabled=false;x.why='Warteschlange voll'}
   else{const r=check(mkJob(id,a,{}),false);uid--;if(!r.ok){x.enabled=false;x.why=r.why||r.msg}}
   return x});
  c.actions=acts;const main=acts.find(a=>a.need&&a.enabled)||acts.find(a=>a.need);if(main){c.need=main.need;c.get=main.get}
  if(o.ruin&&!okS){const R=REP(o);c.repair=repairInfo(o);
   if(o.state==='ruine'){c.sub='Ruine – muss repariert werden';c.status=R.ruin;if(S.lv<R.lv)c.status+=` Reparieren geht ab Level ${R.lv}.`}
   else{const l=(s.be-t)/1000;c.sub='Baustelle';c.status=R.bau+' – noch '+rest_(l);c.progress=buildProg(o,t);c.left=Math.ceil(Math.max(0,l))}
   if(o.type==='lager'){if(o.state==='ruine')c.status='Das Dach ist offen, die Wand morsch. Hier wird jede Ernte nass, lagern kann man so nichts.'}
   return c}
  if(!o.ruin&&o.state==='bau'){const l=(s.be-t)/1000;c.sub=T.sub||'';c.status=(T.kind==='grow'&&o.type!=='feld'?`Frisch gepflanzt – wächst noch ${rest_(l)} an`:`Baustelle – noch ${rest_(l)}`)+(T.kind==='tier'?`. Danach kaufst du im Shop die Tiere dazu.`:'');
   c.progress=buildProg(o,t);c.left=Math.ceil(Math.max(0,l));c.actions=[];c.need={energy:0,items:{}};c.get={};c.stars=c.maxStars=0;return c}
  if(L)c.status='Gesperrt – ab Level '+o.lv;
  if(s.tot&&s.alter){c.sub='Alt geworden';c.status=`${DATA.alt.ernten} Ernten sind geschafft, hier wächst nichts mehr. Mit ${altZeug(o)==='axt'?'der Axt':'der Säge'} ${strauch_(o)?'kommt der Strauch':'kommt der Baum'} weg, das Holz behältst du.`;return c}
  if(s.tot){c.sub='Vom Blitz getroffen';c.status=o.type==='hasel'?'Der Strauch ist auseinandergebrochen, hier wächst nichts mehr. Hack ihn ab, dann ist wieder Platz.':'Der Stamm ist gespalten, hier wächst nichts mehr. Fäll den Baum, dann ist wieder Platz.';return c}
  if(s.welk){c.sub=I(o.crop).name+' – eingegangen';c.status=`Im ${CORE.SEASON_NAME[CORE.time(t).season]} wächst das nicht. Räum das Beet ab, dann kannst du neu säen.`;return c}
  switch(T.kind){
   case'grow':{if(o.type==='feld'&&!o.crop){c.sub=T.sub;c.status='Das Feld ist leer – was möchtest du säen?';c.icon='saat';
     c.crops=Object.keys(DATA.crops).map(k=>{const C=DATA.crops[k];return{crop:k,name:I(k).name,seed:C.seed,lv:C.lv,locked:S.lv<C.lv,grow:C.grow,yield:C.yield+TY(o).add[s.stars-1]}});break}
    const p=prog(o,t),cr=o.type==='feld'?DATA.crops[o.crop]:null;c.sub=cr?'Ein Feld nur für '+I(o.crop).name:T.sub;c.progress=p;c.left=Math.ceil(leftS(o,t));if(cr&&s.we&&s.we-t<36e5)c.sub=`Nur noch ${rest_((s.we-t)/1000)}, dann ist ${CORE.SEASON_NAME[CORE.seasonOf(CORE.time(s.we+6e4).dayIndex)]}`;if(altBaum(o)&&s.n>=DATA.alt.grau)c.sub='Wird alt – noch '+(DATA.alt.ernten-s.n===1?'eine Ernte':(DATA.alt.ernten-s.n)+' Ernten');
    if(!L&&ruht(o,t))c.status='Winterruhe – im Frühling wächst neues Obst heran.';else if(!L)c.status=p>=1?(cr?cr.ripe:T.ripe):(cr?cr.stages[p<.12?0:p<.55?1:2]:T.grows)+' – noch '+rest_(leftS(o,t));break}
   case'teich':tiereKarte(c,o);c.sub=T.sub;break;
   case'tier':{const cnt=tierN(o),pl=tierPl(o),day=isDay(t),X=TIERTXT[o.type]||TIERTXT.huehner;c.sub=T.sub;tiereKarte(c,o);
    if(!L&&!cnt)c.status='Der Stall ist noch leer. Kauf dein erstes Tier.';else if(!L){const r=s.ready;
     if(r>0){c.status=X.n(r);if(r>=tierMax(o))c.status=day?X.fullDay:X.full;if(!day)c.status+=X.night}
     else c.status=!day?X.sleep:X.wait(rest_(tierLeft(o)));
     if(day&&r<tierMax(o)){c.left=Math.ceil(tierLeft(o));c.progress=1-c.left/(T.every*meiZ(o))}c.asleep=!day}
    break}
   case'angel':c.sub=T.sub;if(!L&&(s.cd||0)>t){c.status=`Die ${DATA.fische?'Fische':'Forellen'} sind verscheucht – in ${rest_((s.cd-t)/1000)} beißen sie wieder.`;c.left=Math.ceil((s.cd-t)/1000);c.cooldown=c.left;break}if(!L)c.status=CORE.time(t).isNight?'Im Mondlicht ziehen die Forellen ihre Bahnen. Tipp im richtigen Moment!':'Im Bach stehen Forellen. Tipp im richtigen Moment!';if(!L&&DATA.fische)c.status=`Jetzt beißen: ${fischJetzt().map(f=>I(f.k).name).join(', ')}. Tipp im richtigen Moment!`;break;
   case'ofen':{c.sub=T.sub;if(L)break;const st=ovenState(o,t);
    if(st==='frei')c.status='Der Ofen ist warm. Was möchtest du backen?';
    else{const r=DATA.recipes[s.rec],tot=r.time*1000*T.mul[s.stars-1]*meiZ(o);if(st==='fertig')c.status=r.ready;else{c.status=r.busy+' – noch '+rest_(ofenRest(o,t)/1000);c.left=Math.ceil(ofenRest(o,t)/1000);c.progress=1-ofenRest(o,t)/tot}}
    break}
   case'lager':{const k=cap();c.sub=T.sub;c.status=`${k.used} von ${k.max} Plätzen belegt`+(k.used>=k.max?' – voll!':k.used>=k.max*.9?' – fast voll!':'');c.progress=k.used/k.max;break}
   case'weg':c.sub=o.to==='wald'?'Richtung Geisterholz':o.to==='dorf'?'Richtung Lindenbrook':'Richtung Hof';c.status=o.to==='wald'?'Das Pättken führt ins Geisterholz – '+(WINTERW.an()?'Holz, Tannengrün und Tannenzapfen.':'Pilze, Holz und Brombeeren.'):o.to==='dorf'?(S.lv<DATA.village.dorfLv?`Ins Dorf geht’s ab Level ${DATA.village.dorfLv}.`:'Die Landstraße führt ins Dorf Lindenbrook.'):'Hier geht’s zurück zum Hof.';c.icon='weg';break;
   case'deko':c.sub=T.sub||'';c.icon=o.key;c.status='Schmückt deinen Hof. Beim Verschieben kannst du es auch wieder abbauen.';break;
   default:
    c.sub=T.sub||'';
    if(o.type==='brett'){const os=orders(),n=os.filter(x=>!x.wait).length,m=os.filter(x=>!x.wait&&x.can).length;
     c.status=m?(m===1?'Du kannst einen Auftrag erfüllen!':`Du kannst ${m} Aufträge erfüllen!`):n?(n===1?'Ein Auftrag wartet auf dich':`${n} Aufträge warten auf dich`):'Gleich hängen neue Aufträge'}
    else if(o.type==='stand'){const sl=S.stall,u=sl.filter(Boolean).length,v=sl.filter(x=>x&&x.sold).length;
     c.status=v?(v===1?'Etwas wurde verkauft – hol dir die Taler ab!':`${v}-mal verkauft – hol dir die Taler ab!`):u?`${u} von ${sl.length} Plätzen belegt`:'Der Stand ist leer. Stell etwas zum Verkauf hin!'}
    else if(o.type==='haus'){const night=CORE.time(t).isNight;c.sleep=canSleep(null);c.status=night?'Die Fenster leuchten warm. Drinnen knistert der Ofen.':['Klein, aber dein: eine schlichte Holzkate.','Ein gemütliches Holzhaus mit rotem Dach.','Dein Kotten mit grünem Deelentor – wieder wie neu.','Mit Anbau und Gauben ist jetzt richtig Platz.','Der schönste Kotten weit und breit.'][(s.stars||1)-1]+` Höchste Energie: ${eMax()}.`}
    else if(o.type==='hundehuette'){const h=S.hund;if(!h)c.status='Noch steht sie leer. Wer soll hier einziehen?';else{const w=h.wo||'';c.status=typeof CHARS!=='undefined'&&CHARS.hundNacht==='drin'?h.n+' schläft gerade.':w==='heim'?h.n+' ist zu Hause und passt auf den Hof auf.':w==='frei'?h.n+' streift über den Hof und kommt abends von selbst nach Hause.':h.n+' begleitet dich überallhin. Nachts schläft '+h.n+' in der Hütte.';c.status+=w==='heim'?` Zu Hause buddelt ${h.n} nichts aus.`:` Hängt eine Sprechblase über ${h.n}, tipp darauf: Dann gibt es einen Fund für dich.`;
      c.wahl={titel:`Was soll ${h.n} machen?`,an:w,L:[['','Mitkommen','i-fuss'],['heim','Zu Hause bleiben','i-haus'],['frei','Frei herumlaufen','i-pfote']]}}}
    else if(o.type==='brunnen')c.status='Klares, kaltes Wasser. Schon Opa hat hier jeden Morgen den ersten Eimer hochgeholt.';
    else if(o.type==='bruecke')c.status='Die Brücke trägt wieder – hier kommst du trockenen Fußes über den Bach.';
    else if(o.type==='baeckerei'||o.type==='kneipe'){const p=project(o.type);c.project=p;c.sub=p.text||c.sub;
     c.status=p.done?(p.text||'Wieder geöffnet!'):p.state==='bau'?`${p.text} – noch ${rest_(p.left)}`:p.locked?`Dorfprojekt: ${p.why}.`:'Dorfprojekt: '+(p.desc||'Hilf beim Wiederaufbau.');
     if(p.state==='bau'){c.progress=p.progress;c.left=p.left}if(p.locked)c.actions.forEach(a=>{a.enabled=false;a.why=p.why})}
    else if(o.type==='rathaus'){c.mayor=mayor();c.election=election();const ph=c.election.phase;if(ph==='offen')c.status='Werner hat sein Amt niedergelegt – Lindenbrook wählt neu. Lass dich aufstellen!';else if(ph==='wahlkampf')c.status=`Wahlkampf! Noch ${c.election.days} ${c.election.days===1?'Tag':'Tage'} bis zur Wahl.`;else if(ph==='wahl')c.status='Wahltag – die Urne steht bereit.';else if(ph==='fremd')c.status=`${c.election.fremd.name} ist Bürgermeister. ${c.election.fremd.effect}`;else c.status=S.mayor?'Dein Amtszimmer. Hier planst du, was Lindenbrook als Nächstes bekommt.':'Bürgermeister Werner Tenbrink sitzt hier über den Akten.'+(!PB&&!ADMIN&&S.lv>=DATA.village.mayor.lv-2&&!wahlOk()?' Gewählt wird erst, wenn '+[S.lv<DATA.village.mayor.lv?'du Level '+DATA.village.mayor.lv+' bist':'',projDone('baeckerei')?'':'die Bäckerei wieder backt',projDone('kneipe')?'':'die „Linde“ wieder offen ist'].filter(Boolean).join(' und ')+'.':'')}
    else if(o.type==='schule')c.status='Die Dorfschule. Sabine unterrichtet hier und wohnt oben unterm Dach.';
    else if(o.type==='haus_alfons')c.status='Haus Tenbrink. Am Spalier wachsen Werners Tomaten.';
    else if(o.type==='schuetzenplatz')c.status=S.fest?'Hier wurde wieder Schützenfest gefeiert!':investDone('schuetzenplatz')?'Der Schützenplatz ist hergerichtet – die Vogelstange steht.':'Verwildert. Hier stand früher das Festzelt.'}
  // Backhaus: Was erst mit einer späteren Stufe oder einem späteren Level geht, steht mit Schloss unter „Kommt später dazu“ und nicht bei den Knöpfen (Bastian, 29.12.2026)
  if(T.kind==='ofen'&&s&&!s.rec){const rz=a=>/^backen:/.test(a.key||'')?DATA.recipes[a.key.slice(7)]:null,zu=(c.actions||[]).filter(a=>{const r=rz(a);return r&&(r.st>s.stars||S.lv<r.lv)});if(zu.length){c.actions=c.actions.filter(a=>!zu.includes(a));c.gesperrt=zu.sort((a,b)=>(rz(a).st||0)-(rz(b).st||0)||rz(a).lv-rz(b).lv).map(a=>{const r=rz(a);return[r.item,r.name,r.st>s.stars?'Ab Stufe '+r.st:'Ab Level '+r.lv]})}}
  FUTTER.card(c,o,s,t);if(FISCHEREI.an())FISCHEREI.card(c,o);if(TEICH.an()&&s){TEICH.card(c,o,s);RAST.card(c,o);REZEPT.card(c,o);SCHILD.card(c,o,s);MUEHLE.card(c,o,s,t);HOFK.card(c,o,s,t)}
  if((ADMIN||PB)&&s&&s.rec&&!s.up&&c.left!=null&&(T.kind==='ofen'||T.kind==='muehle')&&ofenRest(o,t)>0){const a=warenArt(s.rec),h=(c.actions||[]).find(q=>/^(holen|saecke|wsaecke|hteller)/.test(q.key));c.her={item:a,name:I(a).name,n:h&&h.get&&h.get[a]||0};c.progress=herRest(o.id).teil;c.actions=(c.actions||[]).filter(q=>q!==h||q.enabled!==false);c.status=c.status.replace(/(,| –) noch [^.]*$/,'').replace(/([^.!])$/,'$1.')}
  if(steht(o)&&T.kind!=='muehle'){const da=T.kind==='tier'?s.ready>0:T.kind==='ofen'&&ovenState(o,t)==='fertig',W={tier:'Die Tiere machen so lange Pause.',ofen:s.rec?'Der Teig wartet so lange im Ofen.':'So lange wird nicht gebacken.',angel:'So lange kannst du hier nicht angeln.'}[T.kind];
   c.status='Wird gerade ausgebaut. '+W+(da?' Was fertig ist, kannst du noch abholen.':'');c.progress=c.left=null}
  if(!L){const W=wetterFuer(o);if(W)c.wetter={icon:W.icon,text:W.kurz}}
  if(!L){const m=meiInfo(o);if(m)c.meister=m}
  if(star&&!L){c.upgrade=upInfo(o);if(id===HUETTE_){c.stars=S.obj.angel.stars;c.maxStars=maxSt(OBJ.angel)}if(c.upgrade&&!c.upgrade.busy&&STEHT[T.kind])c.upgrade.pause='Während des Ausbaus steht hier alles still.';if(!c.upgrade&&s.stars>=maxSt(o))c.maxed=true}
  return c}
 // Sprechen und Schenken beim Antippen einer Person ruhen, bis geklärt ist, wie das laufen soll (Bastian, 27.12.2026: „sollte nocht verfügbar sein bis das nicht geklärt ist“). Der Code bleibt
 const redenZu=()=>ADMIN||WILD;
 function npcCard(id){const n=NPC(id);if(!n)return rivalCard(id);const s=S.npc[id],t=CORE.time(),p=npcPlan(id,t),here=p.act!=='weg',info=npcs().find(x=>x.id===id);
  const talked=s.talk===t.dayIndex,gifted=s.gift===t.dayIndex,qd=G.queue.some(j=>j.id==='npc:'+id),full=G.queue.length>=QMAX,anyItem=Object.keys(S.inv).length>0;
  const a1={key:'sprechen',label:'Sprechen',enabled:here&&!qd&&!full,why:!here?n.name+' ist nicht da':qd?'Steht schon in der Warteschlange':full?'Warteschlange voll':null,need:{energy:0,items:{}},get:talked?{}:{vertrauen:1}};
  const a2={key:'schenken',label:'Schenken',enabled:here&&!qd&&!full&&!gifted&&anyItem,choose:'item',likes:n.likes.slice(),
   why:!here?n.name+' ist nicht da':gifted?'Heute schon beschenkt':!anyItem?'Nichts in der Scheune':qd?'Steht schon in der Warteschlange':full?'Warteschlange voll':null,need:{energy:0,items:{}},get:{vertrauen:3},
   note:'Lieblingsware +3 Vertrauen, sonst +1'};
  return{id:'npc:'+id,title:n.name,icon:'npc:'+id,portrait:id,sub:n.role+' · '+n.family,stars:0,maxStars:0,hearts:s.hearts,maxHearts:5,pts:s.pts,ptsNeed:s.hearts<5?DATA.heartPts[s.hearts]:0,
   vertrauen:{pts:s.pts,need:s.hearts<5?DATA.heartPts[s.hearts]:0},
   mood:info.mood,doing:info.doing,next:info.next,likes:n.likes.slice(),about:n.about,
   status:here?info.status:info.doing+' – '+n.name+' ist gerade nicht auf dem Hof',talked,gifted,need:a1.need,get:a1.get,actions:redenZu()?[]:[a1,a2],upgrade:null,locked:false,queued:qd}}

 /* ---------- ÜBERSICHT FÜR DIE OBERFLÄCHE ---------- */
 /* ---------- Diamanten: seltene zweite Währung. Es gibt sie für Levelaufstiege und erledigte Tagesaufgaben; damit überspringt man Wartezeiten,
    füllt Energie auf oder kauft fehlende Waren. (Echtgeld-Käufe gibt es nicht – das ginge erst in einer Store-App.) ---------- */
 const GEM={start:20,perMin:1,energy:5,talerPerGem:12},gemZeit=s=>DATA.gemZeit?DATA.gemZeit(s):Math.max(1,Math.ceil(s/60*GEM.perMin));
 function gems(){if(!S)return 0;if(S.gems==null)S.gems=GEM.start;return S.gems}
 // Restzeit eines Objekts in Sekunden + Art der Wartezeit
 function waitOf(o,t){const s=S.obj[o.id],T=TY(o);if(!s)return null;if(ADMIN&&s.up){const l=(ADM_UP[o.id]||0)-Date.now();return l>0?['up',l/1000]:null}if(o.state==='bau')return['bau',(s.be-t)/1000];
  if(T.kind==='grow'&&!(o.type==='feld'&&!o.crop)&&o.state==='ok'&&!s.tot&&!s.welk&&!ruht(o,t)){const l=leftS(o,t);if(l>0)return['grow',l]}
  if(s.up&&STEHT[T.kind])return s.ue>t?['up',(s.ue-t)/1000]:null;
  if(T.kind==='tier'&&FUTTER.satt(o,s)<=0)return s.up&&s.ue>t?['up',(s.ue-t)/1000]:null;
  if(T.kind==='tier'&&o.state==='ok'&&isDay(t)&&s.ready<tierMax(o)){const l=tierLeft(o);if(l>0)return['tier',l]}
  if(T.kind==='angel'&&(s.cd||0)>t)return['angel',(s.cd-t)/1000];
  if((T.kind==='ofen'||T.kind==='muehle'||T.kind==='koeder')&&s.rec&&s.end>t)return['ofen',(s.end-t)/1000];
  if(s.up&&s.ue>t)return['up',(s.ue-t)/1000];return null}
 /* Die Fischerhütte wird mit dem Steg gebaut: „Sofort fertig“ an der Hütte gilt dem Steg, sonst waren die Diamanten weg und der Bau lief weiter (Bastian, 28.12.2026) */const gemId=id=>{const s=id===HUETTE_&&S&&S.obj.angel;return s&&(s.st==='bau'||s.up)?'angel':id};
 function gemCost(id){id=gemId(id);const o=O(id);if(!o||!S)return 0;const w=waitOf(o,now());return w&&w[1]>1?gemZeit(w[1]):0}
 function gemSkip(id){id=gemId(id);const o=O(id);if(!o||!S)return{ok:false};const t=now(),w=waitOf(o,t),n=gemCost(id);if(!w||!n)return{ok:false,msg:'Hier gibt es nichts zu überspringen.'};
  if(gems()<n){toast(`Dafür brauchst du ${n} Diamanten – du hast ${S.gems}.`);return{ok:false,msg:'Zu wenig Diamanten'}}
  const s=S.obj[o.id],v=t-1000;S.gems-=n;/* Kalle und Benno sind noch unterwegs: dann eben ohne sie, sonst passierte nach „Sofort fertig!“ bis zu 45 Sekunden lang nichts (Bastian, 31.12.2026) */if(w[0]==='bau'||w[0]==='up')delete WARTE[o.id];/* eine Sekunde Vorsprung: Bei angehaltener Uhr (Testhof) springt die Zeit je Bild ein paar Tausendstel zurück, sonst blieb es bei „1 s“ stehen */if(w[0]==='bau')s.be=v;else if(w[0]==='grow')s.t0=v-growMs(o);else if(w[0]==='tier'){s.acc=TY(o).every*1000;s.last=t}else if(w[0]==='angel')s.cd=0;else if(w[0]==='ofen')s.end=v;else if(w[0]==='up'){s.ue=v;delete ADM_UP[o.id]}
  emit('gems');tick(false);refresh(o.id,false);markDirty();save();toast('Sofort fertig!');return{ok:true,msg:'Sofort fertig!',gems:n}}
 function gemEnergy(){if(!S)return{ok:false};const M=eMax();if(S.energy>=M)return{ok:false,msg:'Deine Energie ist schon voll.'};if(gems()<GEM.energy)return{ok:false,msg:`Dafür brauchst du ${GEM.energy} Diamanten.`};
  S.gems-=GEM.energy;S.energy=M;emit('gems');emit('energy');markDirty();save();return{ok:true,msg:'Energie aufgefüllt!'}}
 function gemPrice(k,n){const it=DATA.items[k];if(!it)return 0;return Math.max(1,Math.ceil((it.price?it.price[1]:10)*(n||1)/GEM.talerPerGem))}
 function gemBuy(k,n){n=Math.max(1,n|0);if(!S||!DATA.items[k])return{ok:false};const c=gemPrice(k,n),cp=cap();if(cp.used+n>cp.max)return{ok:false,msg:'Dafür ist in der Scheune kein Platz.'};
  if(gems()<c)return{ok:false,msg:`Dafür brauchst du ${c} Diamanten.`};S.gems-=c;S.inv[k]=(S.inv[k]||0)+n;emit('gems');emit('inv');refreshAll(false);markDirty();save();return{ok:true,msg:'Gekauft!',gems:c}}
 // Karte um die Diamanten-Aktion ergänzen
 function cardG(id){const c=card(id);if(!c||isNpc(id))return c;const n=gemCost(id);if(n>0){c.actions=(c.actions||[]).concat([{key:'gem:skip',label:'Sofort fertig',gem:n,kind:'gem',icon:'diamant',enabled:gems()>=n,why:gems()>=n?'':'Zu wenig Diamanten',need:{energy:0,items:{}},get:null}])}return c}
 function hud(){if(!S)return null;const c=cap(),M=eMax();
  return{energy:S.energy,energyMax:M,coins:S.coins,gems:gems(),lv:S.lv,xp:S.xp,xpNeed:xpNeed(S.lv),used:c.used,max:c.max}}
 // Hund: ohne Angabe lesen, sonst einziehen lassen bzw. ändern (beim ersten Mal zählt es für die Geschichte)
 function ich(d){if(d&&S){S.ich=d;if((ADMIN||PB)&&WORLD.hofName)WORLD.hofName(d.hof);delete S.ichFrage;markDirty();save()}return S&&S.ich||null}
 function hund(d){if(d&&S){const neu=!S.hund;S.hund=Object.assign({wo:''},S.hund,d);if(neu)count('hund',1);refresh('hundehuette',false);markDirty();save()}return S&&S.hund}
 const waldV=v=>{if(v!=null&&S){S.waldV=CORE.clamp(v,0,1);markDirty()}return S?S.waldV:0};
 function energyInfo(){const h=hud();return h?{cur:h.energy,max:h.energyMax}:null}

 /* ---------- TESTHILFEN ---------- */
 // Zeitsprünge im Testhof: immer vorwärts, damit nichts rückwärts läuft
 function jump(ms){CORE.offset+=ms;if(S.nach){if(S.nach.t)S.nach.t+=ms;for(const q of S.nach.L)q.t+=ms}markDirty();tick(false);emit('state')}
 const admin={
  // Kleine Details zum Anschauen (liebe.js): Willi holt gleich eine Kiste ab und verliert einen Apfel, der Kater sitzt am Fenster, Spatzen kommen zur Figur
  detail(v){if(!ADMIN)return{};if(sOpen||G.warten)return{msg:'Lass das Gespräch erst zu Ende gehen, dann klappt es.'};const h=CORE.time().h;if(h<7||h>18.5)admin.hour(11);if(v==='apfel'){if(!okState(OBJ.brett))return{msg:'Dafür muss erst das Auftragsbrett stehen.'};if(AB)return{msg:'Gerade holt schon jemand eine Kiste ab. Versuch es gleich noch einmal.'};S.kisten=S.kisten||[];S.kisten=S.kisten.filter(k=>k.p);const t=now(),k={id:'probe'+t,from:'jupp',p:0,w:{apfel:6,speck:2},seit:t-1000,auf:t};S.kisten.unshift(k);LIEBE.zeig('apfel');AB={id:'jupp',l:[k.id],war:['zettel','ruhe'],noch:0,plan:null};abKomm(k,t);const o=OBJ.brett;return{ok:1,x:o.x+2,z:o.z+2,msg:'Willi holt gleich seine Äpfel ab. Schau ihm nach.'}}
   const p=LIEBE.zeig(v);return{ok:1,...p}},
  xp(n,ort){if(ADMIN)addXp(n,ort)},
  hundFund(){if(ADMIN&&S.hund&&!S.hund.fund){S.hund.fz=1;return true}return false},
  // zeigt, wie der aufgeräumte Hof nach so vielen Tagen ohne Spielen aussieht (0 = frisch aufgeräumt)
  nachSim(tage){const t=now();S.nach.L=[];S.nach.t=t-(tage*3-1)*288e5;const n=tage?nachWachsen(t):0;if(!n){S.nach.t=t+288e5;emit('nach',{n:0})}save();return n},
  season(z){const t=CORE.time();if(t.season===z)return;let d=t.dayIndex+1;while(CORE.seasonOf(d)!==z)d++;jump((d+12-t.dayIndex)*1440*1000)},
  hour(h){const t=CORE.time();jump(((h-t.h+24)%24)*60*1000)},
  wetter(w){CORE.wetter=w||null},
  // Obstbaum zum Zeigen: vorhandener, sonst wird einer hingestellt
  obstbaum(art='baum'){const ok=q=>blitzBar(q.id)&&(q.type==='hasel')===(art==='strauch'),frei=q=>!CHARS.gruppen().some(g=>g.visible&&Math.hypot(g.position.x-q.x,g.position.z-q.z)<3);let o=OBJS.find(q=>ok(q)&&frei(q))||OBJS.find(ok);if(!o){const k=art==='strauch'?'hasel':'apfel',p=findSpot(k),b=p&&buy(k,p.x,p.z,0);o=b&&b.ok&&O(b.id);if(o){const s=S.obj[o.id];s.st='ok';s.bs=s.be=0;s.t0=0;syncState(o);refresh(o.id,false)}}return o?{id:o.id,x:o.x,z:o.z}:null},
  hold(on){G.halt=on?Date.now():0},
  reif(){dev.ripeAll();tick(false)},leer(){reset()},
  futter(){FUTTER.auffuellen();emit('inv');refreshAll(false);markDirty();save()},hunger(){const n=FUTTER.hungrig();refreshAll(false);markDirty();save();return n},
  // Stufe eines Gebäudes rauf oder runter, Tier wieder wegnehmen (nur Testhof)
  // Unter Stufe 1 liegt bei Kotten, Scheune, Hofstand und Angelsteg die Ruine
  ruinBar(id){if(id===HUETTE_)id='angel';const o=O(id);return!!(ADMIN&&o&&o.ruin&&(maxSt(o)||o.type==='hundehuette'||o.type==='ladestelle'||o.type==='hofschild'))},
  stufe(id,d){if(id===HUETTE_)id='angel';const o=O(id);if(!ADMIN||!o||!maxSt(o)&&o.type!=='hundehuette'&&o.type!=='ladestelle'&&o.type!=='hofschild')return{ok:false};const s=S.obj[id];
   if(o.ruin&&(o.state==='ruine'&&d>0||o.state==='ok'&&d<0&&s.stars<=1)){s.up=0;s.stars=1;s.bs=s.be=0;s.um=0;s.st=d>0?'ok':'ruine';syncState(o);if(o.type==='brett')ordersTick(now(),false);emit('inv');emit('energy');refresh(id,true);markDirty();save();return{ok:true,stars:1,ruine:d<0}}
   if(o.state!=='ok')return{ok:false};if(s.up){s.ue=0;weiter(o,s,now())}s.up=0;s.stars=CORE.clamp(s.stars+(+d||0),1,maxSt(o));if(TY(o).kind==='tier'){s.tiere=Math.min(tierN(o),TY(o).cap[s.stars-1]);s.ready=Math.min(s.ready,tierMax(o))}if(o.type==='stand')slotSync();if(o.type==='brett')ordersTick(now(),false);emit('inv');refresh(id,false);markDirty();save();return{ok:true,stars:s.stars}},
  // Ein einzelnes Gebäude wieder zur Ruine machen, auch mitten im Bau
  ruine(id){const o=O(id);if(!ADMIN||!o||!o.ruin)return;const s=S.obj[id];s.up=0;s.ub=s.ue=0;s.bs=s.be=0;s.st='ruine';s.stars=1;delete ADM_UP[id];syncState(o);huetteMit();refresh(id,true);markDirty();save()},
  // Im verlassenen Hof wieder alles wie am ersten Tag: Ruinen, Stufe 1
  ruinen(){if(!ADMIN)return;if(!WILD){if(S.ansicht&&S.ansicht.b)delete S.ansicht.b.w;save();return}for(const o of OBJS)if(o.ruin){const s=S.obj[o.id];s.up=0;s.bs=s.be=0;s.st='ruine';s.stars=1;syncState(o)}markDirty();save()},
  // Repariertes Beet auf der Startfläche: wird ein ganz normales Feld. false = wieder wegnehmen
  beet(an,x,z){if(!ADMIN)return;const da=OBJS.find(o=>o.type==='feld'&&o.x===x&&o.z===z);if(!an){if(da)remove(da.id);return}if(da)return;feldHer(x,z)},
  stern(id){const o=O(id);if(!ADMIN||!o||!NUTZ[o.type])return{ok:false};const s=S.obj[id],m=mei(o),n=m<3?MEI.ab[m]:0;if(o.type==='brett')S.stats.auftrag=n;else if(o.type==='stand')S.stats.stand=n;else s.n=n;if(!n)s.ms=0;meiNeu(o);refresh(id,false);markDirty();save();return{ok:true,st:mei(o)}},
  tierWeg(id){const o=O(id);if(!ADMIN||!o||!tierN(o))return{ok:false};S.obj[id].tiere--;S.obj[id].ready=Math.min(S.obj[id].ready,tierMax(o));refresh(id,false);markDirty();save();return{ok:true}}};
 // Größere Gehege: Steht ein alter Stall jetzt zu eng, rückt er auf den nächsten freien Platz
 // Größere Gebäude: Neben Speicher, Kotten und Angelsteg (und wo jetzt Trecker und Kisten stehen) wird Platz frei gemacht
 const FREI=[[13.5,18,-20.5,-13.8],[19.4,26.8,-13,-9]].concat(LAYOUT.frei.map(r=>[r.x0,r.x1,r.z0,r.z1])),inFrei=o=>o.area==='hof'&&FREI.some(r=>o.x+o.w/2>r[0]&&o.x-o.w/2<r[1]&&o.z+o.d/2>r[2]&&o.z-o.d/2<r[3]);
 function rueck(){if(S.fuss2&&S.platz7)return;const tier=!S.fuss2;S.fuss2=S.platz7=1;delete S.platz6;const mv=[];for(const o of OBJS){if(!o.movable||!(tier&&TY(o).kind==='tier'||inFrei(o))||canPlace(o.id,o.x,o.z,o.rot).ok)continue;const f=findSpot(o.id,o.x,o.z,o.rot);if(!f)continue;const p=S.placed.find(q=>q.id===o.id);p.x=o.x=f.x;p.z=o.z=f.z;o.stand=standAt(o.type,o.x,o.z,o.rot);mv.push(o.id)}
  if(mv.length){emit('objs',{added:[],removed:[],moved:mv});toast(tier?'Die Gehege sind jetzt größer. Ein Stall ist dafür ein Stück gerückt.':'Die Gebäude brauchen jetzt mehr Platz. Auf dem Hof ist dafür etwas ein Stück gerückt.');markDirty();save()}}
 const dev={
  give(k,n){S.inv[k]=(S.inv[k]||0)+(n==null?10:n);if(S.inv[k]<=0)delete S.inv[k];emit('inv');markDirty();refreshAll(false)},
  setLevel(n){n=CORE.clamp(Math.floor(n),1,DATA.maxLv);while(S.lv<n){S.lv++;unlock(S.lv)}if(n<S.lv)S.lv=n;S.xp=0;emit('xp');emit('orders');refreshAll(false);markDirty()},
  ripeAll(){const t=now();for(const o of OBJS){const T=TY(o),s=S.obj[o.id];if(T.kind==='grow')s.t0=0;if(T.kind==='tier'){s.ready=tierMax(o);s.acc=0;s.last=t}if((T.kind==='ofen'||T.kind==='muehle'||T.kind==='koeder')&&s.rec)s.end=t-1000}
   refreshAll(false)},
  hundFand,
  repairAll(){const t=now();for(const o of OBJS)if(o.ruin&&o.state!=='ok'){const s=S.obj[o.id];s.st='bau';s.bs=t-2000;s.be=t-1000;syncState(o)}tick(false)},
  bauHalt(id,ms){if(id===HUETTE_)id='angel';if(!ADMIN)return;const s=S.obj[id];if(s&&s.st==='bau')s.be=now()+ms;else ADM_UP[id]=Date.now()+ms},bauAb(id){const o=O(id);if(ADMIN&&o&&o.ruin&&o.state==='ruine')repairStart(o)},
 finishBuild(){const t=now()-1000;for(const k in ADM_UP)delete ADM_UP[k];for(const o of OBJS){const s=S.obj[o.id];if(o.state==='bau')s.be=t;if(s&&s.up)s.ue=t}for(const id in S.proj)if(S.proj[id].st==='bau')S.proj[id].be=t;for(const id in S.invest)if(S.invest[id].st==='bau')S.invest[id].be=t;tick(false)},
  sowAll(c){for(const o of OBJS)if(o.type==='feld'&&o.state==='ok'&&!o.crop){const s=S.obj[o.id];s.crop=c||'weizen';s.t0=0;syncState(o)}refreshAll(false)},
  noPause(){const s=S.obj.angel;if(s)s.cd=0;refreshAll(false)},
  visitNow(){if(!S.visit)S.visit={next:0,cur:null};S.visit.cur=null;S.visit.next=0;visitTick(now());return visitor()},
  seeAll(){for(const sc of scenesAll())S.story.seen[sc.id]=1;sOpen=null},
  mayor(){becomeMayor()},
  campaignEnd(){const e=elS();if(e.phase==='wahlkampf')e.camp=dayNow()-EL().campaign;tick(false)},
  termEnd(){const e=elS();if(e.phase==='amt')e.term=dayNow()-EL().term;if(e.phase==='fremd')e.fremd.until=dayNow();tick(false)},
  energy(n){S.energy=n;emit('energy')},
  coins(n){S.coins=n;emit('coins')},
  xp(n,ort){addXp(n,ort)},
  sellAll(){for(const x of S.stall)if(x&&!x.sold)x.sell=0;tick(false)},
  newOrders(){for(const r of S.orders)if(r&&!r.from)r.wait=0;tick(false)},
  hearts(id,p){addPts(id,p)},
  tick(){tick(false)},
  save(){markDirty();save()},
  reset,state:()=>S};

 Object.defineProperty(G,'S',{get:()=>S,enumerable:true});
 return Object.assign(G,{reife:id=>{const o=O(id);return o&&o.crop?S.obj[id].welk||prog(o,now()):0},visitor,visitSell,visitNo,gems,gemCost,gemSkip,gemEnergy,gemPrice,gemBuy,gemInfo:()=>Object.assign({have:gems()},GEM),init,update,objects,view,marker,card:cardG,enqueue,cancel,vor,upgrade,inv:()=>S?S.inv:{},cap,orders,deliver,discard,auftragSofort,
  shop,heinzKauf,buyZeug,footprint,canPlace,imBedarf,findSpot,buy,move,remove,election,electionRun,electionPick,electionVote,kasseGive,pledgeGive,story,sceneDone,npc,projects,project,projectGive,mayor,invests,invest,investStart,canSleep,sleep:goSleep,
  wartetBau,bauLos,bauZeit:id=>{const s=S&&S.obj[id];return s?(s.up?s.ue-s.ub:s.be-s.bs)/1000:0},lager:k=>have(k),kenntWen:kennt,tut:()=>S&&S.tut&&!ADMIN?{schritt:(tutS()||{}).id,tun:S.tut.p==='tun',kraut:tutS()&&tutS().ziel&&tutS().ziel.kraut?tutS().ziel.kraut-tutKraut():tutS()&&tutS().pfeil==='kiesel'?Math.max(0,5-have('stein')):0}:null,bauFertig,zuFuss,tuer,tuerAuf,filmUhr(dt){if(S&&S.tut)tutUhr(dt);else if(S&&S.wild&&!ADMIN){S.epoch=now()-CORE.VORLAUF;CORE.setEpoch(S.epoch)}},filmDa(){if(S){S.film=9;markDirty();save()}},tutDarf,tutGuck,tutHilfe,ladeSt,ich,hofName,hundFund,bauRest,herRest,gross,grossFuell,grossLos,grossDa,wunder,kitzDa,buch,buchNeu:()=>markDirty(),smStell,smNeu,smRaus,datum,wunderSagt,wunderFund,wunderNeu:()=>markDirty(),wunderHerzen:(x,y,z)=>CHARS.herzen(x,y,z),wetterListe:()=>({L:WETTER,jetzt:wetterJetzt()}),blitzBar,blitzBaum,pfeil,stall,stallPut,stallCollect,priceRange,npcs,npcPlan,nachbarSagt,wochentag:t=>ADMIN?TAGE.NAMEN[TAGE.tag(t.dayIndex)]:'',sagt,kisten:()=>S&&kistenAn()&&S.kisten||[],kistenAn:()=>!!S&&kistenAn(),kistenOrt,abholer:()=>AB,kisteHoch,kisteFund,kisteWeiter,fundSagt,kisteHeim,kistePark,kisteTrag,kisteLad,kisteSagt,kisteSchnee,karreOrt,talk,gift,fishResult,spaeter,gesehen:k=>{if(S){count(k,1);markDirty()}},daily,claimDaily,tip,tipSkip,tipPause,tipsOff,hud,hund,waldV,energyInfo,xpNeed,levelNeu,zeugN,geraeumt,wegMerken,nachL:()=>S&&S.nach?S.nach.L:[],wildWeg:()=>S&&S.wild?S.wild.weg:[],raeumPlatz,zeugAlle:()=>S&&S.wild?Object.keys(DATA.zeug).filter(z=>zeugN(z)>0).map(z=>[z,zeugN(z)]):ADMIN?[]:null,xpBedarf:lv=>DATA.next[lv]||DATA.next[DATA.next.length-1],reset,save,
  adminDo:admin,peek,reset,buyTier,canRemove,title:id=>{if(isNpc(id)){const n=NPC(id.slice(4));return n?n.name:id}const o=O(id);return o?title(o):id},itemName:nm,dev})})();
