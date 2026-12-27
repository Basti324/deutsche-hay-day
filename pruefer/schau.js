#!/usr/bin/env node
/* WERKZEUG DES PRÜFERS: spielt das Spiel wirklich und macht Bilder. Zeit läuft künstlich, ein ganzer Spieltag dauert ein bis zwei Minuten.
   Aufruf:  node pruefer/schau.js <was> [werte]      Ergebnis: Bilder und Bögen im Ordner AUS (Vorgabe: <tmp>/pruefer)
     spielen <name> [bis-schritt]      spielt die Einführung von vorn mit echten Tipps, ein Bild je Schritt, schreibt alle Sätze mit. Legt vor jedem Schritt einen Spielstand ab: stand_<name>_<schritt>.json
     film <buch> <name> <ms> [von-bis] Film abspielen, alle ms ein Bild. Bücher: anfang heinz bau sonntag wehr und was sonst in src/intro.js bei BUCH steht
     szene <buch> <name> <nr> <t1,t2,…> [x,y,z,zielx,ziely,zielz,brennweite]   eine Szene zu genauen Zeiten (ms), auf Wunsch mit eigener Kamera
     nah <name> <ms> <anzahl> [winkel] die eigene Figur aus der Nähe, was sie gerade tut (mit LADE=Spielstand). winkel in Grad, 0 = von vorn
     skript <datei.js> <name> [werte]  eigenes kleines Drehbuch: module.exports=async({p,ev,lauf,foto,tipp,log,Z,rest,arg,N,sicher,film})=>{…}. Zum Vorspulen, Antippen, Nachfragen
     tippen <name>                     tippt jedes Ding im Bild an und hält fest, welche Karte aufgeht (mit LADE)
   Umgebung: DOCS=ordner der Fassung (Vorgabe docs/) · START=probe|normal|admin|einfuehrung · LADE=stand.json · W=844 H=390 · FIGUR='{"f":4}' (f Frisur, hf Haarfarbe, h Haut, m Mütze, k Kleid/Oberteil, b Hose, ba Bart, br Brille, sc Schuh, g Frau; Listen in src/ui.js und src/figur.js; braucht LADE) · ZEIT=sekunden bis Schluss (Vorgabe 85) · FILM=0 spult Filme beim Spielen vor · PORT · AUS
   Ein geladener Spielstand kennt nur, was vor ihm passiert ist: Filme und Zettel, die davon abhängen, sehen dann manchmal anders aus als im echten Ablauf. Im Zweifel von vorn spielen.
   Nie dieselbe PORT-Nummer zweimal gleichzeitig. Höchstens zwei Läufe auf einmal. */
const fs=require('fs'),os=require('os'),path=require('path'),{spawn,execSync}=require('child_process');
const pw=(()=>{for(const p of['playwright','/opt/node22/lib/node_modules/playwright','/usr/local/lib/node_modules/playwright','/usr/lib/node_modules/playwright'])try{return require(p)}catch(e){}throw new Error('Playwright fehlt')})();
const E=process.env,[,,was,...arg]=process.argv,WZ=path.resolve(__dirname,'..'),AUS=E.AUS||path.join(os.tmpdir(),'pruefer'),DOCS=E.DOCS||WZ+'/docs',PORT=E.PORT||8321,W=+(E.W||844),H=+(E.H||390),ZEIT=+(E.ZEIT||85);
fs.mkdirSync(AUS,{recursive:true});if(!was){console.log(fs.readFileSync(__filename,'utf8').split('*/')[0]);process.exit()}
// three.js kommt im Spiel aus dem Netz; hier einmal über npm geholt
const TJ=path.join(os.tmpdir(),'pruefer-three');if(!fs.existsSync(TJ+'/node_modules/three/build')){fs.mkdirSync(TJ,{recursive:true});execSync('npm i three@0.170.0 --no-audit --no-fund --silent --prefix '+JSON.stringify(TJ))}
// Zustand des Spiels, wie ihn ein Spieler sieht
const Z=()=>{const G=__G.GAME,t=G.tut&&G.tut(),$=s=>document.querySelector(s),vis=e=>!!e&&!e.hidden&&e.getClientRects().length>0,R=e=>{const r=e.getBoundingClientRect();return[r.x,r.y,r.width,r.height].map(Math.round)},T=(s,n)=>vis($(s))?$(s).innerText.replace(/\n+/g,' | ').slice(0,n):'';
 const e=$('#pfeil'),m=e&&!e.hidden?/translate3d\(([\d.-]+)px, ?([\d.-]+)px.*rotate\(([\d.-]+)/.exec(e.style.transform):null,D=$('#dlg'),bx=$('#dl-box'),q=G.pfeil&&G.pfeil(),I=__G.INTRO;
 return{s:t&&t.schritt,tun:!!(t&&t.tun),film:!!(I&&I.laeuft),fi:I&&I._dbg.F?I._dbg.F.i:-1,d:!!D&&!D.hidden,w:!!D&&D.classList.contains('wart'),more:!!$('#dl-more')&&!$('#dl-more').classList.contains('hide'),name:$('#dl-name')&&!$('#dl-name').hidden?$('#dl-name').textContent:'',txt:$('#dl-txt')?.textContent||'',box:vis(bx)?R(bx):null,pf:m?[+m[1],+m[2],+m[3]]:null,rand:!!e&&e.classList.contains('rand'),ziel:q&&q.ziel,q:G.queue.length,bes:__G.CHARS.beschaeftigt(),
  uhr:__G.CORE.time().h.toFixed(2),tag:__G.CORE.time().dayIndex,taler:G.S.coins,kraft:Math.round(G.S.energy),lv:G.S.lv,xp:Math.round(G.S.xp),waren:JSON.stringify(G.S.inv),zeug:JSON.stringify(G.S.wild&&G.S.wild.zeug),ort:__G.CHARS.ort().map(v=>typeof v==='number'?+v.toFixed(1):v),karte:T('#card',220),win:T('#wins',160),aufgabe:T('#story',160),toast:[...document.querySelectorAll('#toasts>*')].filter(vis).map(x=>x.innerText.replace(/\n/g,' ')).join(' ## '),pop:[...document.querySelectorAll('#pop,#levelup,#feier')].filter(vis).map(x=>x.innerText.replace(/\n+/g,' | ').slice(0,300)).join(';')}};
(async()=>{const srv=spawn('python3',['-I','-m','http.server',PORT,'--bind','127.0.0.1','-d',DOCS],{stdio:'ignore'}),t0=Date.now(),rest=()=>ZEIT-(Date.now()-t0)/1000,log=(...a)=>console.log(((Date.now()-t0)/1000).toFixed(0)+'s',...a);await new Promise(r=>setTimeout(r,500));
 const b=await pw.chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),fehler=new Set();
 try{const L=E.LADE?JSON.parse(fs.readFileSync(E.LADE)):null,c=await b.newContext({viewport:{width:W,height:H},deviceScaleFactor:+(E.DSF||1)}),p=await c.newPage();
  await p.route(/jsdelivr|googleapis|gstatic|unpkg/,r=>{const m=r.request().url().match(/three@[^/]+\/(.*?)(\?|$)/),f=m&&TJ+'/node_modules/three/'+m[1];f&&fs.existsSync(f)?r.fulfill({path:f,contentType:'text/javascript'}):r.abort()});
  p.on('pageerror',e=>fehler.add('PAGE '+e.message));p.on('console',m=>{if(m.type()==='error'&&!/ERR_FAILED|GPU stall/.test(m.text()))fehler.add(m.text().slice(0,300))});
  if(E.FIGUR&&L)for(const k in L.ls)if(/^hof2-(probe|einfuehrung|farm|normal)?$/.test(k)||k==='hof2-probe')try{const s=JSON.parse(L.ls[k]);if(s.ich){s.ich.c={...s.ich.c,...JSON.parse(E.FIGUR)};L.ls[k]=JSON.stringify(s)}}catch(e){}
  if(L)await p.addInitScript(ls=>{if(!sessionStorage.getItem('spg')){sessionStorage.setItem('spg','1');for(const k in ls)localStorage.setItem(k,ls[k])}},L.ls);
  await p.clock.install({time:new Date(L?L.t:'2027-06-10T10:00:00')});
  await p.goto(`http://127.0.0.1:${PORT}/spiel.html?start=${E.START||(L?'probe':'einfuehrung')}`).catch(()=>{});await p.waitForFunction('window.__hofOk===true',null,{timeout:60000});
  await p.evaluate(()=>{const W=__G.WORLD;window._r=W.render.bind(W);W.render=()=>{}});   // gezeichnet wird nur, wenn ein Bild gebraucht wird
  await p.clock.pauseAt(new Date(await p.evaluate(()=>Date.now()+4000)));
  const ev=(f,a)=>p.evaluate(f,a),lauf=async(ms,st=50)=>{for(let i=0;i<ms;i+=st)await p.clock.runFor(st)};let nr=0;const bilder=[];
  const foto=async(n,clip)=>{const f=path.join(AUS,`${n}.jpg`);await ev(()=>_r());await p.screenshot({path:f,type:'jpeg',quality:86,clip});bilder.push(f);return path.basename(f)};
  const tipp=async(x,y)=>{await ev(()=>_r());await p.mouse.move(x,y);await p.mouse.down();await lauf(60,20);await p.mouse.up();await lauf(40,20)};
  const bogen=(name,sp=4,br=Math.round(1800/4))=>{if(!bilder.length)return;const r=require('child_process').spawnSync('python3',['-I','-c',`import sys,os
from PIL import Image,ImageDraw
o,c,w=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]);f=sys.argv[4:]
for s in range(0,len(f),c*6):
 g=f[s:s+c*6];a=[Image.open(x) for x in g];h=int(a[0].height*w/a[0].width);O=Image.new('RGB',(c*w,-(-len(a)//c)*h))
 for i,x in enumerate(a):
  O.paste(x.resize((w,h)),(i%c*w,i//c*h));ImageDraw.Draw(O).text((i%c*w+6,i//c*h+4),os.path.basename(g[i])[:-4],fill=(255,255,0))
 O.save(o+(f'_{s//(c*6)+1}' if len(f)>c*6 else '')+'.png')`,path.join(AUS,'BOGEN_'+name),String(sp),String(br),...bilder],{encoding:'utf8'});log(r.status?'Bogen ging nicht: '+r.stderr.slice(-200):'Bogen: '+path.join(AUS,'BOGEN_'+name+'*.png'))};
  // Film starten. Ein neuer Spielstand spielt von selbst den Anfangsfilm: Der muss erst weg, sonst sieht man still und heimlich den falschen Film
  const film=async buch=>{if(await ev(()=>__G.INTRO.laeuft)){await ev(()=>__G.INTRO.ab());await lauf(2500,50)}await ev(b=>{try{__G.UI.close()}catch(e){}__G.INTRO.an({buch:b,fertig(){}})},buch);let da=false;for(let k=0;k<120&&!da;k++){await lauf(100,50);da=await ev(b=>{const D=__G.INTRO._dbg,F=D.F;return !!F&&F.i>=0&&F.B===D.BUCH[b]},buch)}if(!da)throw new Error('Film „'+buch+'“ startet nicht')};
  const sicher=async f=>{const o=await ev(()=>{__G.GAME.save();const l={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);l[k]=localStorage.getItem(k)}if(l['hof2-einfuehrung']){l['hof2-probe']=l['hof2-einfuehrung'];l['hof2-probe-start']='2';delete l['hof2-einfuehrung']}return{ls:l,t:Date.now(),a:__G.CHARS.ort()}});fs.writeFileSync(path.join(AUS,f),JSON.stringify(o))};
  await lauf(3000,100);if(L&&L.a){await ev(a=>__G.CHARS.place(a[2]||'hof',a[0],a[1]),L.a);await lauf(1500,100)}log('bereit');
  if(was==='spielen'){const N=arg[0]||'sp',BIS=arg[1];let last='',lt='',ts='',ruhe=0,za=0,rm=0;const F=k=>foto(`${N}_${String(++nr).padStart(3,'0')}_${k}`);
   if(await ev(()=>{const i=document.querySelector('#ihn');return!!i&&i.getClientRects().length>0})){await F('figur');await p.locator('#ihn').click();await p.keyboard.type('Mika');await p.locator('#ihh').click().catch(()=>{});await p.keyboard.type('Hof Mika').catch(()=>{});await lauf(200);const q=await p.locator('[data-a=ihok]').boundingBox();await tipp(q.x+q.width/2,q.y+q.height/2)}
   while(rest()>4){const s=await ev(Z);if(s.toast&&s.toast!==ts){ts=s.toast;log('  MELDUNG',s.toast)}
    if(s.s!==last){last=s.s;log(`===== ${s.s||'frei'} · Tag ${s.tag} ${s.uhr} Uhr · Taler ${s.taler} Kraft ${s.kraft} Level ${s.lv} (${s.xp} XP) Waren ${s.waren} Werkzeug ${s.zeug}`);if(s.s)await sicher(`stand_${N}_${s.s}.json`)}
    if(BIS&&s.s===BIS&&s.tun){log('Ziel erreicht');break}
    if(s.pop){await lauf(600);log('  FENSTER',s.pop,await F('fenster'));const k=await ev(()=>{const e=[...document.querySelectorAll('#pop button,#levelup button,#feier button')].find(b=>b.getClientRects().length);if(!e)return null;const r=e.getBoundingClientRect();return[r.x+r.width/2,r.y+r.height/2]});if(k)await tipp(k[0],k[1]);await lauf(600);continue}
    if(!s.s&&!s.d&&!s.film){if(++za>25){log('frei',JSON.stringify(s));await F('frei');await sicher(`stand_${N}_frei.json`);break}}else za=0;
    if(s.film&&E.FILM==='0'){for(let k=0;k<80&&!(await ev(()=>{const F=__G.INTRO._dbg.F;return F&&F.i>=0}));k++)await lauf(100,50);await ev(()=>{const D=__G.INTRO._dbg;if(D.F)D.spring(D.F.B.length-1,0)});for(let k=0;k<60&&await ev(()=>__G.INTRO.laeuft);k++)await lauf(400,40);continue}
    if(s.film){log('film Szene',s.fi,await F('film'+s.fi));await lauf(1500);continue}
    if(s.d&&s.box&&!s.w){ruhe=0;if(!s.more){await lauf(150);continue}log(`[${s.name||'Erzähler'}] ${s.txt}`,await F((s.s||'')+'_text'));await tipp(s.box[0]+s.box[2]/2,s.box[1]+s.box[3]/2);await lauf(200);continue}
    const key=[s.s,s.tun,s.ziel,s.q,s.karte.slice(0,30),s.win.slice(0,30)].join('|');if(key!==lt){lt=key;ruhe=0;log(' ·',s.s,'Ziel',s.ziel,s.aufgabe?'Aufgabe: '+s.aufgabe:'',s.karte&&'Karte: '+s.karte,s.win&&'Fenster: '+s.win)}ruhe++;
    if(s.pf&&!s.q&&!s.bes&&!s.d){await lauf(1900);const u=await ev(Z);if(!u.pf||u.d||u.ziel!==s.ziel)continue;const a=u.pf[2]*Math.PI/180;await F(s.s+'_ziel');if(u.rand){await tipp(u.pf[0]+Math.sin(a)*25,u.pf[1]-Math.cos(a)*25);await lauf(1800);if(++rm>5){log('   Randpfeil führt nicht zum Ziel');rm=0;await ev(()=>{const z=__G.GAME.pfeil(),o=z&&__G.GAME.objects().find(q=>q.id===z.ziel);o&&__G.WORLD.focus(o.x,o.z)});await lauf(800)}continue}rm=0;await tipp(u.pf[0]-Math.sin(a)*14,u.pf[1]+Math.cos(a)*14);await lauf(700);continue}
    if(ruhe%6===1&&(s.q||s.bes||s.w))await F((s.s||'')+'_tut');if(ruhe===120)log('   HÄNGT?',JSON.stringify(s),await F('haengt'));if(ruhe>200)break;await lauf(400)}
   bogen(N)}
  else if(was==='film'||was==='szene'){const[buch,N]=arg;await film(buch);
   const B=await ev(()=>__G.INTRO._dbg.F.B.map((s,i)=>({i,D:s.D,o:s.o,w:s.w,t:s.t,k:s.k})));
   if(was==='film'){const ms=+arg[2]||1000,[v,z]=(arg[3]||'0-99').split('-').map(Number);for(const q of B){if(q.i<v||q.i>z||rest()<4)continue;log(`Szene ${q.i} (${q.D&&q.D.toFixed(1)} s) ${q.o} ${q.k?'„'+q.k+'“ ':''}${q.t?`[${q.w}] ${q.t}`:''}`);await ev(i=>__G.INTRO._dbg.spring(i,0),q.i);await lauf(200,40);for(let t=200;t<q.D*1000-150;t+=ms){await foto(`${N}_${String(q.i).padStart(2,'0')}_${String(t).padStart(5,'0')}`);await lauf(ms,40)}}}
   else{const i=+arg[2];if(arg[4])await ev(([s,k])=>{const D=__G.INTRO._dbg,q=k.split(',').map(Number);(D.F.B[s].G||D.F.B[s]).c=()=>[[q[0],q[1],q[2]],[q[3],q[4],q[5]],q[6]||35]},[i,arg[4]]);await ev(i=>__G.INTRO._dbg.spring(i,0),i);let t=0;for(const z of arg[3].split(',').map(Number)){await lauf(z-t,33);t=z;await foto(`${N}_${i}_${String(z).padStart(5,'0')}`)}}
   bogen(N)}
  else if(was==='nah'){const[N,ms,n,wi]=[arg[0],+arg[1]||150,+arg[2]||12,(+arg[3]||40)*Math.PI/180];await ev(wi=>{const W=__G.WORLD,c=W.camera,r=W.renderer,o=r.render.bind(r);r.render=(s,k)=>{if(k===c){const m=__G.CHARS._tun.AV.H.m,a=m.yaw+wi;c.position.set(m.x+Math.sin(a)*4.6,2.1,m.z+Math.cos(a)*4.6);c.lookAt(m.x,1.05,m.z);c.fov=36;c.near=.1;c.updateProjectionMatrix();c.updateMatrixWorld()}return o(s,k)}},wi);for(let i=0;i<n&&rest()>3;i++){await foto(`${N}_${String(i*ms).padStart(5,'0')}`,{x:W/2-H/2,y:0,width:H,height:H});await lauf(ms,33)}bogen(N,6,300)}
  else if(was==='tippen'){const N=arg[0]||'t',O=await ev(()=>__G.GAME.objects().filter(o=>o.area===__G.WORLD.area).map(o=>[o.id,o.x,o.z,o.type]));for(const[id,x,z,ty]of O){if(rest()<4)break;await ev(([x,z])=>{try{__G.UI.closeCard()}catch(e){}try{__G.UI.close()}catch(e){}document.querySelectorAll('#wins .xbtn').forEach(b=>b.getClientRects().length&&b.click());__G.WORLD.focus(x,z)},[x,z]);await lauf(900,60);await ev(()=>_r());const q=await ev(([x,z])=>{const c=__G.WORLD.camera,v=c.position.clone().set(x,.8,z).project(c);return[(v.x+1)/2*innerWidth,(1-v.y)/2*innerHeight]},[x,z]);await tipp(q[0],q[1]);await lauf(500);const s=await ev(Z);log(id,ty,'→',s.karte||s.win||s.toast||'nichts geht auf');await foto(`${N}_${id.replace(/\W/g,'')}`)}bogen(N)}
  else if(was==='skript'){const N=arg[1]||'sk';await require(path.resolve(arg[0]))({p,ev,lauf,foto,tipp,log,Z,rest,arg:arg.slice(2),N,sicher,film});bogen(N)}
  else log('Unbekannt:',was)}
 catch(e){console.log('FEHLER',e.stack.slice(0,900))}finally{console.log('Fehler im Spiel:',[...fehler].join(' / ')||'keine');await b.close().catch(()=>{});srv.kill();process.exit()}})();
