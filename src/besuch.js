/* ===== BESUCH: Opa und Oma kommen für einen Nachmittag (nur in der Probe, ab Level 12) =====
   Ein Taxi bringt die beiden ans Tor. Sie gehen mit über den Hof, bleiben an drei Stellen stehen und sagen etwas zu dem, was dort wirklich gebaut ist. Dann holt das Taxi sie wieder ab.
   Alles hängt an den gelesenen Szenen (n12_… in probe_story.js); gespeichert wird nichts Eigenes. */
const BESUCH=(()=>{
 const PI=Math.PI,HALT=-.6,laut=(n,v)=>{if(typeof LIFE!=='undefined')LIFE.play(n,v)},PAAR=['opa','oma'],TOR=[-5,35.8];
 let K=null,D=null,V=null,F=null,st=null,t=0,da=false,ruf=0;
 const seen=id=>{const s=GAME.S&&GAME.S.story;return s&&s.seen[id]};
 const huehner=()=>GAME.objects().find(o=>o.type==='huehner'&&o.state==='ok');
 // Reihenfolge des Rundgangs; ohne Hühnerhof fällt die erste Stelle weg
 const ROUTE=[{id:'n12_huehner',ziel:huehner},{id:'n12_streifen',ort:[-4.6,33.6]},{id:'n12_kotten',ziel:()=>GAME.objects().find(o=>o.id==='haus')},{id:'n12_tschuess',ort:TOR,taxi:1}];
 function dran(){if(!GAME.probe||!GAME.S||!seen('n12_anruf')||seen('n12_tschuess'))return null;if(!seen('n12_da'))return{id:'n12_da',ort:TOR,taxi:1};for(const r of ROUTE)if(!seen(r.id)){if(r.ziel&&!r.ziel())continue;return r}return null}
 const platz=r=>{const o=r.ziel&&r.ziel();return o?[o.x,o.z+(o.d||3)/2+1.7]:r.ort};

 /* ---------- TAXI (Fahrtrichtung -x, kommt von Osten) ---------- */
 const FARBE=[1.12,1.02,.8],GLAS=[.42,.55,.62];
 function form(B,C){const pr=(pts,b,c,tint,bev=.07)=>{const s=new THREE.Shape();pts.forEach((p,i)=>i?s.lineTo(p[0],p[1]):s.moveTo(p[0],p[1]));s.closePath();const g=new THREE.ExtrudeGeometry(s,{depth:b-2*bev,bevelThickness:bev,bevelSize:bev,bevelSegments:3,steps:1,curveSegments:8});g.translate(0,0,-b/2+bev);B.g(g,c,0,0,0,0,0,0,1,1,1,tint)};
  // Unterteil mit Motorhaube und Kofferraum, darauf die Kabine (Front bei -x)
  pr([[-2.22,.5],[-2.24,.86],[-2.1,1.02],[-.92,1.16],[1.5,1.16],[2.12,1.08],[2.22,.92],[2.2,.48],[1.9,.4],[-1.95,.4]],1.78,C.wh,FARBE,.09);
  pr([[-.98,1.1],[-.42,1.68],[.98,1.7],[1.62,1.1]],1.5,C.wh,FARBE,.08);
  // Scheiben: vorne, hinten, je zwei an der Seite
  B.boxC(.04,.6,1.24,C.gl,-.745,1.415,0,0,0,-.785,GLAS,.02);B.boxC(.04,.66,1.24,C.gl,1.375,1.42,0,0,0,.815,GLAS,.02);
  for(const s of[-1,1]){for(const p of[[[-.7,1.2],[-.32,1.6],[.24,1.6],[.24,1.2]],[[.34,1.2],[.34,1.6],[.92,1.6],[1.3,1.2]]]){const h=new THREE.Shape();p.forEach((q,i)=>i?h.lineTo(q[0],q[1]):h.moveTo(q[0],q[1]));h.closePath();const g=new THREE.ExtrudeGeometry(h,{depth:.03,bevelEnabled:false});g.translate(0,0,s>0?.75:-.78);B.g(g,C.gl,0,0,0,0,0,0,1,1,1,GLAS)}
   // Türfugen, Griffe, Zierleiste, Spiegel
   for(const x of[-.86,.29,1.34])B.boxC(.018,.6,.02,C.dk,x,.82,s*.892,0,0,0,.9);for(const x of[.08,1.12])B.boxC(.17,.045,.04,C.sn,x,1.03,s*.9,0,0,0,1.15,.015);B.boxC(3.9,.05,.03,C.dk,-.02,.72,s*.9,0,0,0,.95,.01);B.boxC(.14,.13,.16,C.wh,-.78,1.25,s*.92,0,0,0,FARBE,.03);
   // Radkästen, Lampen
   for(const x of[-1.4,1.36])B.g(new THREE.CylinderGeometry(.45,.45,.06,22),C.dk,x,.46,s*.87,PI/2,0,0,1,1,1,.62);
   B.cylC(.2,.2,.1,C.sn,-2.29,.84,s*.6,0,0,PI/2,20,1.12);B.cylC(.16,.16,.06,C.wh,-2.35,.84,s*.6,0,0,PI/2,20,[1.12,1.08,.86]);B.boxC(.06,.15,.34,C.rd,2.24,.86,s*.62,0,0,0,1.2,.02);B.boxC(.06,.15,.12,C.st,2.24,.86,s*.4,0,0,0,[1.4,.8,.25],.02)}
  // Kühler, Stoßstangen, Kennzeichen
  B.boxC(.09,.32,.76,C.sn,-2.29,.82,0,0,0,0,1.1,.03);for(let i=0;i<7;i++)B.boxC(.04,.24,.045,C.dk,-2.335,.82,-.27+i*.09,0,0,0,.8);for(const x of[-2.3,2.28]){B.boxC(.15,.15,1.76,C.sn,x,.54,0,0,0,0,1.06,.06);B.boxC(.05,.13,.5,C.wh,x+Math.sign(x)*.075,.55,0,0,0,0,1.05,.01)}
  B.box(.24,.05,.6,C.dk,.18,1.73,0,0,.8,.02);B.cylC(.012,.012,.6,C.dk,1.2,1.85,.5,0,0,-.5,5)}
 function teile(){const M=K.W.mats.base,G=new THREE.Group(),R=[],mesh=(f,o)=>{const b=new K.Bd();f(b);const m=new THREE.Mesh(b.geo(),M);m.castShadow=m.receiveShadow=true;m.raycast=()=>{};o.add(m);return m},C=K.C;
  mesh(b=>form(b,C),G);for(const s of[-1,1])for(const x of[-1.4,1.36]){const o=new THREE.Group();o.position.set(x,.4,s*.8);mesh(b=>{b.cylC(.4,.4,.24,C.dk,0,0,0,PI/2,0,0,24,.85);b.cylC(.24,.24,.26,C.sn,0,0,0,PI/2,0,0,20,1.08);b.cylC(.09,.09,.29,C.dk,0,0,0,PI/2,0,0,12);for(let i=0;i<5;i++){const a=i/5*PI*2;b.cylC(.035,.035,.275,C.dk,Math.cos(a)*.165,Math.sin(a)*.165,0,PI/2,0,0,8)}},o);G.add(o);R.push(o)}
  // Dachschild
  const c=document.createElement('canvas');c.width=256;c.height=96;const g=c.getContext('2d');g.fillStyle='#ffd23a';g.fillRect(0,0,256,96);g.fillStyle='#1d1712';g.font='900 76px Nunito, sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('TAXI',128,53);const tx=new THREE.CanvasTexture(c);tx.colorSpace=THREE.SRGBColorSpace;tx.anisotropy=8;
  const ms=new THREE.MeshLambertMaterial({map:tx,emissive:'#ffffff',emissiveMap:tx,emissiveIntensity:.32}),ka=new THREE.MeshLambertMaterial({color:'#ffd23a',emissive:'#7a5a00',emissiveIntensity:.5}),sch=new THREE.Mesh(new THREE.BoxGeometry(.22,.26,.7),[ms,ms,ka,ka,ka,ka]);sch.position.set(.18,1.88,0);sch.raycast=()=>{};sch.castShadow=true;G.add(sch);
  // auch von der Seite lesbar
  const s2=new THREE.Mesh(new THREE.PlaneGeometry(.62,.25),ms);s2.position.set(.18,1.885,.36);s2.raycast=()=>{};sch.scale.set(2.7,1,1);G.add(s2);
  G.scale.setScalar(1.12);D.grp.add(G);G.visible=false;V={G,R,x0:null}}
 const spur=()=>LAYOUT.road.z-1.15;
 function taxi(dt){if(!F){if(V)V.G.visible=false;return}if(!V)teile();F.t+=dt;let x=HALT;
  if(F.art==='her'){const u=Math.min(1,F.t/9);x=HALT+75*Math.pow(1-u,1.7);if(u>=1){F={art:'steht',t:0};laut('hupe');V.nick=1}}
  else if(F.art==='weg'){const u=Math.min(1,Math.max(0,F.t-.5)/10);x=HALT-85*Math.pow(u,1.8);if(u>=1){F=null;V.G.visible=false;V.x0=null;return}}
  V.nick=Math.max(0,(V.nick||0)-dt*1.6);const fahrt=V.x0==null?0:x-V.x0;V.G.visible=(K.W.area||'hof')==='hof';V.G.position.set(x,F.art==='steht'?0:.01*Math.sin(F.t*27),spur());V.G.rotation.z=.03*Math.sin(V.nick*7)*V.nick;K.W.wirft(V.G);for(const o of V.R)o.rotation.z-=fahrt/.45;V.x0=x;
  if(F.art!=='steht')CHARS.ausWeg(x,spur(),2.3)}
 const tuer=i=>[HALT+.1+i*1.15,LAYOUT.road.z-2.75];

 function update(dt){if(!K||!GAME.S||!GAME.probe)return;taxi(dt);const r=dran(),hof=(CHARS.ort()||[])[2]==='hof',red=document.body.classList.contains('dlg-open');
  if(!r){// Abschied gelesen: einsteigen und losfahren
   if(ab===1&&!red){ab=2;PAAR.forEach((id,i)=>CHARS.gast(id,...tuer(i),null,true))}
   if(ab===2&&(PAAR.every(id=>CHARS.gastDa(id))||(ruf+=dt)>12)){ab=0;ruf=0;for(const id of PAAR)CHARS.gastFort(id);if(F&&F.art==='steht'){F={art:'weg',t:0};laut('hupe')}}
   st=null;da=false;return}
  if(st!==r.id){st=r.id;t=0;da=false;ruf=0;F2=0;if(r.id==='n12_tschuess')ab=1;
   if(r.id!=='n12_da'){const p=platz(r);PAAR.forEach((id,i)=>CHARS.gast(id,p[0]+(i?.75:-.75),p[1],CHARS.gastHier(id)?null:[TOR[0]+i,TOR[1]]))}}
  if(!hof||red)return;t+=dt;
  // Tagsüber, bei ruhigem Wetter und freier Straße kommt das Taxi
  if(r.taxi&&!F&&t>(r.id==='n12_da'?20:3)&&!F2){const h=CORE.time().h;if(r.id==='n12_tschuess'||h>=8&&h<17&&!GEWITTER.flucht()&&!GROSS.faehrt()){F={art:'her',t:0};F2=1}}
  if(r.id==='n12_da'){if(F&&F.art==='steht'&&F.t>1&&!CHARS.gastHier('opa'))PAAR.forEach((id,i)=>CHARS.gast(id,TOR[0]+(i?.8:-.8),TOR[1],tuer(i)));da=!!(F&&F.art==='steht'&&F.t>2&&PAAR.every(id=>CHARS.gastDa(id)));if(da){F={art:'weg',t:0};laut('hupe')}if(F&&F.art==='weg'&&CHARS.gastHier('opa'))da=true;return}
  const a=CHARS.ort(),nah=PAAR.every(id=>CHARS.gastDa(id))&&Math.hypot(a[0]-platz(r)[0],a[1]-platz(r)[1])<7;da=(nah||t>70)&&(!r.taxi||!!(F&&F.art==='steht'))}
 let ab=0,F2=0;
 const ist=id=>!!(da&&st===id);
 // Wohin der Pfeil zeigt, bis man bei den beiden steht
 const ziel=()=>{const r=dran();if(!r||r.taxi||da||st!==r.id)return null;const o=r.ziel&&r.ziel();return o?o.id:null};
 // Antippen: hingehen
 function tipp(id){if(id==='fischer'){FISCHER.tipp();return}const p=CHARS.gastHier(id);if(p)CHARS.avatarGo('hof',p[0],p[1]+1.3)}
 return{bau(k){K=k;D=k.A.hof},update,ist,ziel,tipp,istGast:id=>PAAR.includes(id)||id==='fischer',_dbg:{get F(){return F},get V(){return V},get st(){return[st,t,da,ab]},los(){t=99}}}})();
