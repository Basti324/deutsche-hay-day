/* ===== INTRO: der Film vor dem ersten Spieltag (Probe und Testhof, seit 25.12.2026) =====
   Bastian: „es muss ein intro als video sein um in das spielreinzufinden“, „der weg dahin und der plan übers wochenende muss ins intro“.
   Freitagabend in der Stadt ruft Opa an, im Kalender wird das Wochenende eingekreist. Samstagmorgen fährt der erste Bus durch die Allee. Er hält hier eigentlich
   nicht mehr (passt zum späteren Dorfprojekt „Bushaltestelle“). An der offenen Bustür hält der Film an: Wer steigt aus? Dann geht die eigene Figur mit der Tasche zum Hof.
   Alles in der Spielgrafik, keine Filmdatei: Die Straße, die Allee und der Hof sind die echten. Jederzeit überspringbar.
   an(o)  Film starten, o.figur = an der Bustür nach der Figur fragen · takt(dt)  jedes Bild vor WORLD.render · zeit(t)  Morgenlicht für die Welt */
const INTRO=(()=>{
 const PI=Math.PI,cl=(v,a,b)=>v<a?a:v>b?b:v,mix=(a,b,t)=>a+(b-a)*t,sst=(a,b,t)=>{t=cl((t-a)/(b-a),0,1);return t*t*(3-2*t)},laut=(n,v)=>{if(typeof LIFE!=='undefined')LIFE.play(n,v)};
 const HALT=-1.4,V3=(a,b,t)=>a.map((q,i)=>mix(q,b[i],t));
 let F=null,K=null,BUS=null,ZI=null,TA=null;const spur=()=>LAYOUT.road.z-1.1;

 /* ---------- DREHBUCH ----------
    d Dauer · ort zimmer|welt · cam(t,u) → [Kamera, Blickpunkt, Winkel] · bus(t) → x oder null · T Untertitel [von, bis, wer, Text] · karte = Schrift oben links · an(t0) einmal am Anfang */
 const D=[
  {id:'anruf',d:7.4,ort:'zimmer',karte:'Freitagabend in der Stadt',cam:(t,u)=>[V3([.5,2.0,4.5],[.25,1.72,3.7],sst(0,1,u)),V3([.05,1.12,0],[.1,1.1,0],u),34],
   T:[[1.9,7.2,'Opa','Elf Jahre war keiner mehr auf dem Hof. Fährst du mal hin und guckst nach?']]},
  {id:'plan',d:5.4,ort:'zimmer',cam:(t,u)=>[V3([-.35,2.0,2.4],[-.75,2.05,1.45],sst(0,.8,u)),V3([-.8,1.75,-1],[-.98,1.86,-1],sst(0,.7,u)),34],
   T:[[.3,5.1,'Du','Samstag hin, Sonntag zurück. Mehr Zeit hab ich nicht, Opa.']]},
  {id:'schluessel',d:5.6,ort:'zimmer',cam:(t,u)=>[V3([1.5,1.75,1.9],[1.15,1.5,1.35],sst(0,1,u)),[.72,.98,.3],32],
   T:[[.2,5.0,'Opa','Mehr brauchst du auch nicht. Und wenn der Schlüssel klemmt: ruckeln.']]},
  {id:'allee',d:6.2,ort:'welt',karte:'Samstagmorgen, der erste Bus',bus:t=>126-t*8.4,cam:(t,u)=>[V3([62,1.5,44.6],[61,2.6,45.2],u),V3([90,2.4,41.2],[74,2.0,40.9],u),30],T:[]},
  {id:'fahrt',d:8.8,ort:'welt',bus:t=>102-t*7.4,cam:(t,u)=>{const x=102-t*7.4,q=sst(0,1,u);return[[x+mix(-15,-8.6,q),mix(1.5,2.5,q),mix(43.4,45.0,q)],[x+mix(-3,-1.6,q),mix(2.1,1.95,q),41],36]},
   T:[[.5,4.2,'Busfahrer','Hövelkamp? Da hält schon lange kein Bus mehr.'],[4.5,8.6,'Busfahrer','Na komm. Für dich mach ich eine Ausnahme.']]},
  {id:'halt',d:8.2,ort:'welt',bus:t=>HALT+46*Math.pow(1-cl(t/5.2,0,1),1.75),cam:(t,u)=>[V3([-1.4,3.3,28.5],[-4.2,2.5,31.6],sst(0,.95,u)),V3([17,1.7,41],[-4.3,2.0,40.4],sst(.05,.72,u)),38],
   T:[[4.7,8.1,'Busfahrer','Sonntagabend um sechs, genau hier. Sei pünktlich!']],tuer:t=>sst(5.6,6.7,t)},
  {id:'frage',d:.6,ort:'welt',bus:()=>HALT,tuer:()=>1,cam:()=>[[-4.2,2.5,31.6],[-4.3,2.0,40.4],38],T:[],frage:1},
  {id:'aussteigen',d:6.0,ort:'welt',figur:1,bus:t=>t<3.4?HALT:HALT-2.3*Math.pow(t-3.4,2),tuer:t=>1-sst(2.6,3.4,t),cam:(t,u)=>[V3([-4.0,2.3,32.4],[-3.6,2.9,29.8],sst(.1,1,u)),V3([-5.0,1.75,39],[-5.0,1.7,37],sst(.4,1,u)),36],
   T:[[1.2,4.2,'Du','Bis Sonntag!']]},
  {id:'hof',d:9.6,ort:'welt',figur:2,cam:(t,u)=>{const q=sst(0,.9,u);return[V3([-5,3.0,45.5],[-4.4,13.5,35.5],q),V3([-5,2.0,30],[-1.5,5.2,-10],q),mix(36,42,q)]},T:[],titel:[3.2,9.2]}];
 const DAU=D.reduce((a,s)=>a+s.d,0);

 /* ---------- BUS: alter Landbus, Fahrtrichtung -x, Tür zur Hofseite ---------- */
 const ROT=[.74,.15,.12],CR=[1.08,1.0,.82],GLAS=[.4,.53,.6];
 function busBau(){const W=K.W,C=K.C,M=W.mats.base,G=new THREE.Group(),R=[],mesh=(f,o)=>{const b=new K.Bd();f(b);const m=new THREE.Mesh(b.geo(),M);m.castShadow=m.receiveShadow=true;m.raycast=()=>{};o.add(m);return m};
  // Umriss von der Seite, von z0 bis z1 gezogen, Ecken weich
  const pr=(B,pts,z0,z1,c,tint,bev=.08)=>{const s=new THREE.Shape();pts.forEach((p,i)=>i?s.lineTo(p[0],p[1]):s.moveTo(p[0],p[1]));s.closePath();const g=new THREE.ExtrudeGeometry(s,{depth:z1-z0-2*bev,bevelThickness:bev,bevelSize:bev,bevelSegments:3,steps:1,curveSegments:6});g.translate(0,0,z0+bev);B.g(g,c,0,0,0,0,0,0,1,1,1,tint)};
  const b0=1.12;   // halbe Breite
  mesh(B=>{const unten=[[-4.72,.62],[-4.9,1.0],[-4.86,1.72],[4.78,1.72],[4.86,1.0],[4.7,.62]],oben=[[-4.8,1.66],[-4.42,3.18],[-4.1,3.56],[-3.5,3.72],[4.0,3.72],[4.5,3.52],[4.78,3.05],[4.82,1.66]];
   // Südhälfte durchgehend, Nordhälfte mit Lücke für die Tür
   pr(B,unten,-.02,b0,C.wh,ROT);pr(B,oben,-.02,b0-.03,C.wh,CR);
   pr(B,[[-4.72,.62],[-4.9,1.0],[-4.86,1.72],[-4.52,1.72],[-4.52,.62]],-b0,.1,C.wh,ROT,.05);pr(B,[[-3.28,.62],[-3.28,1.72],[4.78,1.72],[4.86,1.0],[4.7,.62]],-b0,.1,C.wh,ROT);
   pr(B,[[-4.8,1.66],[-4.44,3.2],[-4.36,3.2],[-4.6,1.66]],-b0+.03,.1,C.wh,CR,.03);pr(B,[[-3.28,1.66],[-3.28,3.2],[4.74,3.2],[4.78,3.05],[4.82,1.66]],-b0+.03,.1,C.wh,CR);pr(B,[[-4.44,3.12],[-4.1,3.56],[-3.5,3.72],[4.0,3.72],[4.5,3.52],[4.74,3.12]],-b0+.03,.1,C.wh,CR);
   // Zierleiste, Dachreling mit Gepäck
   for(const s of[-1,1])for(const[x0,x1]of s<0?[[-3.24,4.74]]:[[-4.8,4.74]]){B.boxC(x1-x0,.09,.05,C.sn,(x0+x1)/2,1.72,s*(b0+.012),0,0,0,1.1,.02);B.boxC(x1-x0,.05,.04,C.wh,(x0+x1)/2,1.18,s*(b0+.005),0,0,0,CR,.015)}
   for(const s of[-1,1]){B.boxC(5.6,.06,.06,C.sn,1.1,4.02,s*.86,0,0,0,1.05,.02);for(let i=0;i<6;i++)B.boxC(.05,.32,.05,C.sn,-1.65+i*1.1,3.87,s*.86,0,0,0,1.0,.01)}for(let i=0;i<6;i++)B.boxC(.05,.04,1.72,C.sn,-1.65+i*1.1,3.8,0,0,0,0,.95,.01);
   B.boxC(1.25,.5,.86,C.wh,-.7,4.08,-.05,0,.08,0,[.55,.33,.18],.07);B.boxC(.16,.52,.9,C.wh,-1.02,4.08,-.05,0,.08,0,[.36,.2,.1],.02);B.boxC(.16,.52,.9,C.wh,-.38,4.08,-.05,0,.08,0,[.36,.2,.1],.02);B.boxC(1.0,.42,.7,C.wh,.75,4.04,.12,0,-.12,0,[.24,.42,.4],.06);B.boxC(.9,.34,.6,C.wh,.72,4.42,.08,0,.1,0,[.78,.56,.24],.06);
   B.cylC(.24,.24,1.3,C.wh,2.2,4.08,0,PI/2,0,0,18,[.46,.5,.3]);for(const z of[-.4,.4])B.cylC(.252,.252,.07,C.dk,2.2,4.08,z,PI/2,0,0,18,.8);
   // Fenster: vorne schräg, Seiten, hinten
   B.boxC(.05,1.02,1.86,C.gl,-4.7,2.38,0,0,0,-.245,GLAS,.02);B.boxC(.07,1.06,.06,C.wh,-4.72,2.38,0,0,0,-.245,CR,.01);B.boxC(.05,.85,1.6,C.gl,4.83,2.45,0,0,0,.02,GLAS,.02);
   for(const s of[-1,1])for(let i=0;i<7;i++){const x=-3.72+i*1.14;if(s<0&&i===0)continue;B.boxC(.96,.98,.05,C.gl,x+.1,2.46,s*(b0+.0),0,0,0,GLAS,.02);B.boxC(.9,.05,.03,C.sn,x+.1,2.68,s*(b0+.03),0,0,0,1.05,.01);if(i%2)B.boxC(.34,.72,.03,C.wh,x+.36,2.5,s*(b0+.026),0,0,0,[.92,.72,.5],.01)}
   // Front: Kühler, Lampen, Stoßstange, Scheibenwischer, Kennzeichen
   B.boxC(.1,.52,1.0,C.sn,-4.9,1.22,0,0,0,0,1.1,.05);for(let i=0;i<8;i++)B.boxC(.05,.42,.05,C.dk,-4.955,1.22,-.36+i*.103,0,0,0,.75);for(const s of[-1,1]){B.cylC(.23,.23,.12,C.sn,-4.92,1.24,s*.8,0,0,PI/2,22,1.12);B.cylC(.18,.18,.07,C.wh,-4.985,1.24,s*.8,0,0,PI/2,22,[1.15,1.1,.85]);B.cylC(.075,.075,.07,C.wh,-4.93,.92,s*.82,0,0,PI/2,14,[1.2,.62,.16]);B.boxC(.02,.6,.03,C.dk,-4.78,2.2,s*.36,s*.5,0,-.245,.8);B.boxC(.07,.3,.17,C.wh,4.87,1.2,s*.86,0,0,0,[.85,.1,.08],.03)}
   for(const x of[-4.95,4.92])B.boxC(.17,.2,2.2,C.sn,x,.7,0,0,0,0,1.06,.07);B.boxC(.05,.17,.62,C.wh,-5.05,.72,0,0,0,0,1.05,.01);
   for(const s of[-1,1]){B.boxC(.05,.05,.36,C.dk,-4.62,2.78,s*1.26,0,0,0,.9);B.boxC(.1,.42,.24,C.dk,-4.66,2.6,s*1.45,0,0,0,.95,.04)}
   // Radkästen
   for(const x of[-2.45,2.9])for(const s of[-1,1])B.g(new THREE.CylinderGeometry(.74,.74,.07,26),C.dk,x,.66,s*(b0-.02),PI/2,0,0,1,1,1,.55);
   // Einstieg: warme Rückwand, Stufen, Haltestange, Sitz
   B.boxC(1.24,2.6,.05,C.wh,-3.9,2.0,-.05,0,0,0,[.86,.66,.42],.01);B.boxC(1.24,.18,.98,C.wh,-3.9,.7,-.58,0,0,0,[.3,.27,.26],.02);B.boxC(1.24,.2,.6,C.wh,-3.9,.9,-.36,0,0,0,[.38,.34,.32],.02);B.cylC(.03,.03,1.7,C.sn,-3.4,1.85,-.72,0,0,0,10,1.15);
   B.boxC(.46,.7,.12,C.wh,-3.58,1.62,-.16,0,0,0,[.3,.42,.32],.05);
   // Fahrer: Jacke, Kopf, Schnauzer, Mütze
   B.g(new THREE.SphereGeometry(.36,18,14),C.wh,-4.02,1.55,-.34,0,0,0,.95,1.15,.7,[.2,.32,.48]);B.g(new THREE.SphereGeometry(.34,20,16),C.wh,-4.02,2.18,-.4,0,0,0,1,.95,.9,[1.0,.78,.6]);B.g(new THREE.SphereGeometry(.06,10,8),C.wh,-4.04,2.14,-.71,0,0,0,1,1,1,[1.0,.66,.5]);for(const s of[-1,1]){B.g(new THREE.SphereGeometry(.04,10,8),C.dk,-4.03+s*.13,2.24,-.67,0,0,0,1,1.15,.6,.5);B.g(new THREE.SphereGeometry(.09,10,8),C.wh,-4.03+s*.075,2.05,-.68,0,0,s*-.35,1.25,.55,.6,[.66,.62,.58])}
   B.boxC(.44,.3,.6,C.wh,-4.0,1.3,-.42,0,0,0,[.24,.24,.28],.1);for(const s of[-1,1]){B.cylC(.1,.09,.62,C.wh,-4.0+s*.13,1.12,-.7,.25,0,0,12,[.24,.24,.28]);B.g(new THREE.CapsuleGeometry(.085,.42,5,12),C.wh,-4.16+s*.24,1.66,-.5,.9,0,s*.5+.5,1,1,1,[.2,.32,.48]);B.g(new THREE.SphereGeometry(.085,12,10),C.wh,-4.3+s*.16,1.72,-.66,0,0,0,1,1,1,[1.0,.76,.58])}
   B.cylC(.35,.35,.12,C.wh,-4.02,2.42,-.4,.06,0,0,22,[.17,.24,.36]);B.cylC(.4,.36,.1,C.wh,-4.02,2.52,-.4,.06,0,0,22,[.2,.28,.42]);B.boxC(.44,.04,.22,C.dk,-4.02,2.38,-.74,.25,0,0,.7,.02);
   B.g(new THREE.TorusGeometry(.27,.03,8,24),C.dk,-4.36,1.66,-.4,0,PI/2-.5,0,1,1,1,.8)},G);
  // Räder
  for(const s of[-1,1])for(const x of[-2.45,2.9]){const o=new THREE.Group();o.position.set(x,.6,s*(b0-.1));mesh(b=>{b.cylC(.6,.6,.34,C.dk,0,0,0,PI/2,0,0,30,.82);b.cylC(.36,.36,.37,C.wh,0,0,0,PI/2,0,0,24,CR);b.cylC(.13,.13,.42,C.sn,0,0,0,PI/2,0,0,14,1.05);for(let i=0;i<6;i++){const a=i/6*PI*2;b.cylC(.045,.045,.4,C.dk,Math.cos(a)*.25,Math.sin(a)*.25,0,PI/2,0,0,8)}},o);G.add(o);R.push(o)}
  // Zwei Türflügel, drehen nach außen
  const TU=[-1,1].map(s=>{const o=new THREE.Group();o.position.set(-3.9+s*.6,0,-b0+.02);mesh(b=>{b.boxC(.58,1.02,.07,C.wh,-s*.29,1.17,0,0,0,0,ROT,.03);b.boxC(.58,1.5,.07,C.wh,-s*.29,2.4,0,0,0,0,CR,.03);b.boxC(.42,1.2,.09,C.gl,-s*.29,2.42,0,0,0,0,GLAS,.02);b.boxC(.04,.5,.12,C.sn,-s*.52,1.6,0,0,0,0,1.1,.01)},o);G.add(o);return[o,s]});
  // Zielschild vorn und an der Seite
  const schild=(txt,w,h)=>{const c=document.createElement('canvas');c.width=512;c.height=Math.round(512*h/w);const g=c.getContext('2d');g.fillStyle='#20242a';g.fillRect(0,0,c.width,c.height);g.fillStyle='#ffd66b';g.font=`900 ${Math.round(c.height*.66)}px Nunito, sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(txt,256,c.height*.54,490);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshLambertMaterial({map:t,emissive:'#ffffff',emissiveMap:t,emissiveIntensity:.5}));m.raycast=()=>{};G.add(m);return m};
  const a=schild('7  Kreisstadt',1.7,.36);a.position.set(-4.5,3.34,0);a.rotation.set(0,-PI/2,0);a.rotateX(-.7);const s2=schild('7  Kreisstadt',1.9,.3);s2.position.set(-1.7,3.36,-b0-.002);s2.rotation.y=PI;const s3=schild('7  Kreisstadt',1.9,.3);s3.position.set(-1.7,3.36,b0+.002);
  G.scale.setScalar(1.08);K.A.hof.grp.add(G);G.visible=false;BUS={G,R,TU,x0:null}}
 function busStell(x,tuer,t){if(!BUS)busBau();const G=BUS.G;if(x==null){G.visible=false;BUS.x0=null;return}G.visible=true;const v=BUS.x0==null?0:x-BUS.x0,f=Math.min(1,Math.abs(v)*30);BUS.x0=x;G.position.set(x,.012*Math.sin(t*23)*(f*.8+.2),spur());G.rotation.z=.006*Math.sin(t*3.1)*f;G.rotation.x=.004*Math.sin(t*2.3+1)*f;
  for(const o of BUS.R)o.rotation.z-=v/.65;for(const[o,s]of BUS.TU)o.rotation.y=-s*(tuer||0)*1.75;if(f>.05)CHARS.ausWeg(x,spur(),3)}

 /* ---------- WOCHENENDTASCHE an der linken Hand ---------- */
 function tasche(an){const H=CHARS._tun.AV.H;if(!TA&&an){const C=K.C,b=new K.Bd();b.boxC(.2,.34,.56,C.wh,0,-.24,0,0,0,0,[.58,.34,.17],.09);b.boxC(.215,.09,.575,C.wh,0,-.37,0,0,0,0,[.36,.19,.09],.04);for(const s of[-1,1]){b.boxC(.215,.35,.05,C.wh,0,-.24,s*.15,0,0,0,[.38,.2,.1],.02);b.g(new THREE.TorusGeometry(.13,.017,8,18,PI),C.wh,s*.06,-.08,0,0,PI/2,0,1,1,1,[.36,.19,.09])}b.boxC(.1,.02,.42,C.sn,0,-.065,0,0,0,0,1,.005);TA=new THREE.Mesh(b.geo(),K.W.mats.base);TA.castShadow=true;TA.raycast=()=>{}}
  if(!TA)return;if(an&&TA.parent!==H.B.armL){H.B.armL.add(TA);TA.position.set(.02,-.4,.02)}TA.visible=!!an;if(!an&&TA.parent)TA.parent.remove(TA)}

 /* ---------- ZIMMER in der Stadt: eigener kleiner Raum mit eigenem Licht ---------- */
 function zimmer(){const s=new THREE.Scene();s.background=new THREE.Color('#2a2230');const L=c=>new THREE.MeshLambertMaterial({color:c}),RB=(w,h,d,c,x,y,z,r=.03,ry=0)=>{const m=new THREE.Mesh(new RoundedBoxGeometry(w,h,d,3,Math.min(r,w/2.01,h/2.01,d/2.01)),typeof c==='string'?L(c):c);m.position.set(x,y,z);m.rotation.y=ry;m.castShadow=m.receiveShadow=true;s.add(m);return m},
   CY=(a,b,h,c,x,y,z,n=28)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(a,b,h,n),L(c));m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;s.add(m);return m},
   tx=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d'),t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;f(g,w,h);return{t,g,c}};
  // Wand mit Tapete, Fußleiste, Fenster mit den Lichtern der Stadt
  const wt=tx(512,512,(g,w,h)=>{g.fillStyle='#c9b49a';g.fillRect(0,0,w,h);for(let y=0;y<8;y++)for(let x=0;x<8;x++){g.save();g.translate(x*64+(y%2?32:0),y*64+32);g.fillStyle='rgba(250,238,220,.42)';for(let i=0;i<4;i++){g.rotate(PI/2);g.beginPath();g.ellipse(0,-9,4.2,8,0,0,PI*2);g.fill()}g.fillStyle='rgba(120,92,72,.3)';g.beginPath();g.arc(0,0,3,0,PI*2);g.fill();g.restore()}});wt.t.wrapS=wt.t.wrapT=THREE.RepeatWrapping;wt.t.repeat.set(2.4,1.5);
  const wand=new THREE.Mesh(new THREE.PlaneGeometry(8,5),new THREE.MeshLambertMaterial({map:wt.t}));wand.position.set(0,2,-1.06);wand.receiveShadow=true;s.add(wand);
  const nacht=tx(512,512,(g,w,h)=>{const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'#1b2350');q.addColorStop(.55,'#4a3f78');q.addColorStop(.86,'#d0784f');q.addColorStop(1,'#f0a45c');g.fillStyle=q;g.fillRect(0,0,w,h);g.fillStyle='rgba(255,255,240,.8)';for(let i=0;i<34;i++)g.fillRect((i*97)%w,(i*53)%210,2,2);
   for(const[lay,c]of[[0,'#3a3260'],[1,'#241f42']])for(let i=0;i<9;i++){const bw=46+((i*37+lay*19)%34),x=i*60-20+lay*22,bh=120+((i*71+lay*47)%150)-lay*30;g.fillStyle=c;g.fillRect(x,h-bh,bw,bh);if(i%3===1){g.beginPath();g.moveTo(x-3,h-bh);g.lineTo(x+bw/2,h-bh-34);g.lineTo(x+bw+3,h-bh);g.fill()}for(let y=h-bh+12;y<h-8;y+=20)for(let k=6;k<bw-10;k+=15)if((i*7+y*3+k*5+lay)%5<2){g.fillStyle=(k+y)%3?'#ffd27a':'#fff0b8';g.fillRect(x+k,y,8,11);g.fillStyle=c}}});
  const fe=new THREE.Mesh(new THREE.PlaneGeometry(1.7,1.7),new THREE.MeshBasicMaterial({map:nacht.t}));fe.position.set(1.05,2.25,-1.04);s.add(fe);for(const[w,h,x,y]of[[1.92,.12,1.05,3.13],[1.92,.12,1.05,1.37],[.12,1.86,.14,2.25],[.12,1.86,1.96,2.25],[.07,1.7,1.05,2.25],[1.7,.06,1.05,2.5]])RB(w,h,.1,'#f3e7d2',x,y,-1.0,.02);RB(2.1,.08,.34,'#e9d8bb',1.05,1.29,-.9,.03);
  // Vorhang, Blumentopf
  for(const q of[-1,1])for(let i=0;i<4;i++){const c=CY(.075,.095,2.1,i%2?'#7d8f86':'#8ea096',1.05+q*(1.0+i*.105),2.2,-.9);c.castShadow=true}RB(2.75,.05,.05,'#7a4a2c',1.05,3.28,-.88,.02);
  CY(.13,.09,.2,'#c0683c',1.62,1.43,-.86);for(let i=0;i<13;i++){const a=i*2.4,m=new THREE.Mesh(new THREE.SphereGeometry(.07,10,8),L(i%3?'#5f9a4a':'#78b45a'));m.scale.set(.5,1.5,.5);m.position.set(1.62+Math.sin(a)*.09,1.6+.05*(i%4),-.86+Math.cos(a)*.08);m.rotation.set(Math.cos(a)*.6,0,-Math.sin(a)*.6);m.castShadow=true;s.add(m)}
  // Tisch
  const holz=tx(512,256,(g,w,h)=>{g.fillStyle='#a98362';g.fillRect(0,0,w,h);for(let i=0;i<90;i++){g.strokeStyle=`rgba(${i%2?'90,48,22':'235,176,120'},${.08+.1*((i*13)%7)/7})`;g.lineWidth=1+((i*7)%4);const y=(i*37)%h;g.beginPath();g.moveTo(0,y);g.bezierCurveTo(w*.3,y+8*Math.sin(i),w*.6,y-8*Math.cos(i),w,y+4);g.stroke()}g.fillStyle='rgba(60,28,12,.5)';for(const y of[0,85,170])g.fillRect(0,y,w,2.5)});
  RB(3.9,.1,1.9,new THREE.MeshLambertMaterial({map:holz.t}),0,.86,.15,.04);for(const x of[-1.75,1.75])for(const z of[-.6,.9])CY(.06,.05,.85,'#8a5230',x,.42,z);
  const bo=new THREE.Mesh(new THREE.PlaneGeometry(9,7),L('#7a5236'));bo.rotation.x=-PI/2;bo.position.set(0,0,1.5);bo.receiveShadow=true;s.add(bo);
  // Lampe
  CY(.17,.19,.04,'#e2b53a',-1.45,.93,-.35);CY(.018,.018,.62,'#e2b53a',-1.45,1.23,-.35);const sch=new THREE.Mesh(new THREE.CylinderGeometry(.14,.27,.28,32,1,true),new THREE.MeshBasicMaterial({color:'#ffe6b4',side:THREE.DoubleSide}));sch.position.set(-1.45,1.62,-.35);s.add(sch);
  // Kalender: Das Wochenende wird mit dem roten Stift eingekreist
  const kal=tx(640,760,()=>{}),kMal=k=>{const g=kal.g,w=640,h=760;g.fillStyle='#fffaf0';g.fillRect(0,0,w,h);g.fillStyle='#b8322c';g.fillRect(0,0,w,170);g.fillStyle='#fff6e4';g.font='900 100px Nunito, sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('März',w/2,92);const N=['Mo','Di','Mi','Do','Fr','Sa','So'];g.font='900 42px Nunito, sans-serif';for(let i=0;i<7;i++){g.fillStyle=i>4?'#b8322c':'#6a4a3a';g.fillText(N[i],62+i*86,222)}
    g.font='800 46px Nunito, sans-serif';let d=-4;for(let r=0;r<5;r++)for(let i=0;i<7;i++){d++;if(d<1||d>31)continue;g.fillStyle=i>4?'#b8322c':'#3a2a2a';g.fillText(d,62+i*86,300+r*84)}
    if(k>0){g.strokeStyle='#d8261c';g.lineWidth=11;g.lineCap='round';g.beginPath();const n=60,m=Math.floor(n*Math.min(1,k/.62));for(let i=0;i<=m;i++){const a=-2.4+i/n*6.9,rx=94+3*Math.sin(i*.4)+i*.09,ry=46+2.4*Math.cos(i*.5)+i*.06,x=535+Math.cos(a)*rx*.98,y=300+84+Math.sin(a)*ry;i?g.lineTo(x,y):g.moveTo(x,y)}g.stroke();
     const q=cl((k-.66)/.34,0,1);if(q>0){g.save();g.beginPath();g.rect(24,250,310*Math.min(1,q*1.35),100);g.clip();g.fillStyle='#d8261c';g.font='italic 900 62px Nunito, sans-serif';g.translate(176,302);g.rotate(-.05);g.fillText('Opas Hof',0,0);g.restore();const p=sst(.74,1,q);if(p>0){g.beginPath();g.moveTo(318,306);g.quadraticCurveTo(318+60*p,300,318+112*p,306+50*p);g.stroke();if(p>.95){g.beginPath();g.moveTo(404,350);g.lineTo(432,358);g.lineTo(434,328);g.stroke()}}}}kal.t.needsUpdate=true};kMal(0);
  RB(1.0,1.2,.03,'#e7d8c0',-1.0,1.93,-1.035,.01);const kl=new THREE.Mesh(new THREE.PlaneGeometry(.96,1.14),new THREE.MeshLambertMaterial({map:kal.t}));kl.position.set(-1.0,1.93,-1.015);s.add(kl);CY(.03,.03,.05,'#b8322c',-1.0,2.56,-1.0).rotation.x=PI/2;
  const stift=new THREE.Group();{const a=new THREE.Mesh(new THREE.CylinderGeometry(.018,.018,.34,8),L('#d8261c')),b=new THREE.Mesh(new THREE.ConeGeometry(.018,.06,8),L('#f0d2a8'));a.position.y=.2;b.position.y=.0;b.rotation.x=PI;stift.add(a,b);a.castShadow=true;s.add(stift);stift.visible=false}
  // Telefon: brummt auf dem Tisch
  const tel=new THREE.Group(),an=tx(256,480,(g,w,h)=>{const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'#3f7a5a');q.addColorStop(1,'#1f4a3a');g.fillStyle=q;g.fillRect(0,0,w,h);g.fillStyle='#ffe9c8';g.beginPath();g.arc(128,150,62,0,PI*2);g.fill();g.fillStyle='#e8a884';g.beginPath();g.arc(128,150,46,0,PI*2);g.fill();g.fillStyle='#f4f1ea';for(const s of[-1,1]){g.beginPath();g.ellipse(128+s*16,170,18,9,s*.35,0,PI*2);g.fill();g.beginPath();g.ellipse(128+s*44,138,9,20,0,0,PI*2);g.fill()}g.fillStyle='#2a1a16';for(const s of[-1,1]){g.beginPath();g.arc(128+s*15,142,5,0,PI*2);g.fill()}g.fillStyle='#fff';g.font='900 66px Nunito, sans-serif';g.textAlign='center';g.fillText('Opa',128,290);g.fillStyle='#e2574c';g.beginPath();g.arc(70,400,34,0,PI*2);g.fill();g.fillStyle='#69c46a';g.beginPath();g.arc(186,400,34,0,PI*2);g.fill()});
  {const k=new THREE.Mesh(new RoundedBoxGeometry(.3,.035,.56,3,.016),L('#26262c'));k.castShadow=true;const d=new THREE.Mesh(new THREE.PlaneGeometry(.265,.51),new THREE.MeshBasicMaterial({map:an.t}));d.rotation.x=-PI/2;d.position.y=.0185;tel.add(k,d);tel.position.set(-.08,.93,.42);tel.rotation.y=-.12;s.add(tel)}
  // Umschlag mit dem Schlüssel (krumme Nase)
  RB(.62,.012,.4,'#f4ead4',.72,.917,.32,.004,.28);{const G=new THREE.Group(),m=L('#8c6a3c'),A=(g,x,y,z,rx=0,ry=0,rz=0)=>{const q=new THREE.Mesh(g,m);q.position.set(x,y,z);q.rotation.set(rx,ry,rz);q.castShadow=true;G.add(q)};A(new THREE.TorusGeometry(.075,.018,10,26),-.2,0,0,PI/2);A(new THREE.CylinderGeometry(.018,.018,.36,12),.04,0,0,0,0,PI/2);A(new THREE.TorusGeometry(.026,.01,8,16),-.1,0,0,0,PI/2);A(new THREE.BoxGeometry(.035,.022,.1),.2,0,.06,0,.35);A(new THREE.BoxGeometry(.03,.022,.075),.14,0,.045,0,-.1);G.position.set(.72,.944,.33);G.rotation.y=.5;s.add(G)}
  // Tasse und offene Wochenendtasche mit Pulli
  CY(.1,.085,.18,'#3f8f86',-.72,1.0,.12);CY(.085,.085,.01,'#4a2a18',-.72,1.087,.12);{const h=new THREE.Mesh(new THREE.TorusGeometry(.055,.016,8,20),L('#3f8f86'));h.position.set(-.83,1.0,.12);h.castShadow=true;s.add(h)}
  RB(.98,.5,.56,'#8a5f40',1.28,1.17,-.32,.12,-.12);RB(1.0,.12,.58,'#5e3218',1.28,.98,-.32,.05,-.12);for(const x of[-.3,.3])RB(.09,.52,.585,'#61351a',1.28+x*.99,1.17,-.32+x*.12,.02,-.12);for(const z of[-.2,.2]){const h=new THREE.Mesh(new THREE.TorusGeometry(.2,.024,8,22,PI),L('#5e3218'));h.position.set(1.28+z*.1,1.4,-.32+z);h.rotation.y=-.12;h.castShadow=true;s.add(h)}RB(.7,.14,.3,'#c8463a',1.28,1.44,-.32,.06,-.12);RB(.4,.12,.26,'#e8dcc0',1.15,1.5,-.3,.05,.1);
  // Licht
  s.add(new THREE.HemisphereLight(0xe8e2f2,0x5a4a58,1.15));const la=new THREE.PointLight(0xffd6a2,3.6,9,1.7);la.position.set(-1.45,1.75,-.1);s.add(la);const sp=new THREE.SpotLight(0xffe8cc,24,12,.62,.7,1.7);sp.position.set(-1.7,4.4,3.0);sp.target.position.set(.2,.9,0);sp.castShadow=true;sp.shadow.mapSize.set(1024,1024);sp.shadow.bias=-.0006;sp.shadow.radius=4;sp.shadow.camera.near=1;sp.shadow.camera.far=9;s.add(sp,sp.target);const mo=new THREE.DirectionalLight(0x8fa8ff,.55);mo.position.set(2,3,-1);s.add(mo);
  return{s,tel,stift,kMal,k0:-1,c:new THREE.PerspectiveCamera(34,1,.05,40),la,weg(){s.traverse(o=>{if(o.isMesh){o.geometry.dispose();if(o.material.map)o.material.map.dispose();o.material.dispose()}});if(sp.shadow.map)sp.shadow.map.dispose()}}}
 function zimmerTakt(S,t){const Z=ZI,r=S.id==='anruf'&&t%1.5<.85&&t<2.2?1:0;Z.tel.position.x=-.08+r*.006*Math.sin(t*150);Z.tel.rotation.y=-.12+r*.012*Math.sin(t*131);if(S.id==='anruf'&&t<2.2){const n=Math.floor(t/1.5);if(F.br!==n){F.br=n;laut('brumm')}}
  const k=S.id==='plan'?cl((t-1.0)/2.9,0,1):S.id==='anruf'?0:1;if(Math.abs(k-Z.k0)>.004){Z.k0=k;Z.kMal(k)}const kr=k/.62,q=cl((k-.66)/.34,0,1);Z.stift.visible=k>0&&k<1&&S.id==='plan';if(Z.stift.visible){const a=-2.4+Math.min(1,kr)*6.9;let px=535+Math.cos(a)*97,py=384+Math.sin(a)*48;if(k>.62){const v=sst(.62,.66,k);const z=Math.min(1,q*1.35),p=sst(.74,1,q);px=mix(px,p>0?318+112*p:40+280*z,v);py=mix(py,p>0?306+50*p:308-12*z+13*Math.sin(q*40),v)}Z.stift.position.set(-1.0+(px/640-.5)*.96,1.93-(py/760-.5)*1.14+.02,-.985);Z.stift.rotation.set(.75,0,-.5+.05*Math.sin(t*20));if((F.kr=(F.kr||0)+1)%9===0)laut('kratz')}}

 /* ---------- ANZEIGE: Balken, Untertitel, Titel, Überspringen ---------- */
 let E=null;
 function schirm(){if(E)return;E=document.createElement('div');E.id='film';E.innerHTML='<i class="fi-o"></i><i class="fi-u"></i><div class="fi-k"></div><div class="fi-t" aria-live="polite"><b></b><span></span></div><div class="fi-n"><strong>Hövelkamp</strong><em></em></div><div class="fi-s"></div><button type="button" class="fi-w">Überspringen</button>';document.body.appendChild(E);E.querySelector('.fi-w').addEventListener('click',e=>{e.stopPropagation();weiter()})}
 const el=q=>E.querySelector(q),klasse=(e,k,an)=>{if(e.classList.contains(k)!==!!an)e.classList.toggle(k,!!an)};
 const schwarz=v=>{const e=el('.fi-s');v=v.toFixed(2);if(e.dataset.v!==v){e.dataset.v=v;e.style.opacity=v}};

 // Kleine eigene Melodie, langsam und warm: Zimmer in Moll, unterwegs in Dur
 const LIED=[[.2,220],[1.0,262],[1.8,330],[3.4,294],[5.0,262],[6.6,247],[8.2,220],[9.8,262],[11.4,330],[13,392],[14.6,330],[16.2,294],
  [18.6,262],[19.2,330],[19.8,392],[21,523],[22.2,494],[22.8,440],[23.4,392],[24.6,440],[25.2,392],[25.8,330],[27,294],[28.2,330],[28.8,392],[29.4,440],[30.6,392],[31.8,330],[32.4,294],[33,262],[34.2,330],[35.4,392],[36.6,523],[38,494],[39.4,440]];
 const LIED2=[[.4,392],[1,440],[1.6,523],[2.8,494],[3.4,440],[4,392],[5.2,330],[6.4,392],[7.6,262],[8.2,330],[8.8,392],[9.4,523],[10.6,587],[11.2,523],[11.8,440],[13,392],[14.2,440],[14.8,494],[15.4,523],[16.2,523]];
 function musik(){const n=F.nachher?LIED2:LIED,t=F.nachher?F.ges-F.nachher:F.ges;while(F.ln<n.length&&n[F.ln][0]<=t){const f=n[F.ln][1];if(t-n[F.ln][0]<.4){laut('note',f);if(F.ln%3===0)laut('bass',f/4)}F.ln++}}

 /* ---------- ABLAUF ---------- */
 function starte(o={}){if(F)return false;K=WORLD.bausatz();schirm();F={i:-1,t:0,ges:0,o,ln:0,m0:null};document.body.classList.add('film');GAME.warten=true;el('.fi-n em').textContent='';klasse(el('.fi-n'),'an',0);schwarz(1);WORLD.film(bild);naechste();return true}
 function naechste(){F.i++;F.t=0;if(F.i>=D.length){ende();return}const S=D[F.i];el('.fi-k').textContent=S.karte||'';if(S.ort==='zimmer'&&!ZI)ZI=zimmer();if(S.ort==='welt'&&ZI){ZI.weg();ZI=null}
  if(S.ort==='welt'&&WORLD.area!=='hof')WORLD.showArea('hof');
  if(S.id==='aussteigen'){const n=(GAME.ich()||{}).hof;el('.fi-n em').textContent=n?'„'+n+'“':'';F.nachher=F.ges;F.ln=0}
  if(S.figur===1){CHARS.halt&&CHARS.halt();CHARS.place('hof',-5.6,38.5,PI);{const m=CHARS._tun.AV.H.m;m.yaw=m.tyaw=PI}tasche(1);F.los=0}}
 // Überspringen: erst bis zur Figur, danach bis zum Spiel
 function weiter(){if(!F||F.pause)return;const q=D.findIndex(s=>s.frage);if(F.o.figur&&F.i<q){F.i=q-1;naechste();F.t=D[q].d;return}ende()}
 function frage(){F.pause=true;document.body.classList.add('film-halt');UI.open('ich');const ab=e=>{if(!e||e.kind!=='ich'||!F)return;F.pause=false;document.body.classList.remove('film-halt');naechste()};F.ab=ab}
 CORE.on('ui:close',e=>{if(F&&F.ab&&e&&e.kind==='ich'){const f=F.ab;F.ab=null;setTimeout(()=>f(e),0)}});
 function ende(){const o=F.o;F=null;document.body.classList.remove('film','film-halt');if(E){E.remove();E=null}if(ZI){ZI.weg();ZI=null}if(BUS)busStell(null);tasche(0);WORLD.film(null);const s=LAYOUT.areas.hof;CHARS.halt&&CHARS.halt();CHARS.place('hof',...s.spawn);WORLD.showArea('hof',...s.cam);GAME.warten=false;if(o.fertig)o.fertig()}
 function takt(dt){if(!F)return;GAME.warten=true;if(F.pause){const S=D[F.i];busStell(S.bus(S.d),1,F.ges+=dt);return}F.t+=dt;F.ges+=dt;let S=D[F.i];if(F.t>=S.d){if(S.frage&&F.o.figur){F.t=S.d;frage();return}naechste();if(!F)return;S=D[F.i]}const t=F.t,u=cl(t/S.d,0,1);
  if(S.ort==='zimmer')zimmerTakt(S,t);busStell(S.bus?S.bus(t):null,S.tuer?S.tuer(t):0,F.ges);musik();
  // Geräusche vom Bus
  if(S.bus&&S.id!=='frage'){const x=S.bus(t),vor=S.bus(Math.max(0,t-.05));if(Math.abs(x-vor)>.02&&F.ges>(F.mt||0)){F.mt=F.ges+.17;laut('diesel')}if(S.id==='halt'&&t>5.3&&!F.hu){F.hu=1;laut('zisch')}if(S.id==='aussteigen'&&t>3.2&&!F.h2){F.h2=1;laut('hupe')}}
  // Eigene Figur: winken, dann mit der Tasche den Weg hinauf
  if(S.figur){const A=CHARS._tun.AV.H,B=A.B,m=A.m;if(S.figur===1){const w=sst(1.1,1.5,t)*(1-sst(3.9,4.3,t));if(t<4.9)m.tyaw=mix(PI,PI*1.74,sst(.7,1.2,t)*(1-sst(4.2,4.8,t)));B.armR.rotation.set(-.2*w,0,-.14-2.3*w-.3*Math.sin(t*10)*w);B.head.rotation.y+=.25*w}if(t>5.0&&S.figur===1&&!F.los){F.los=1;CHARS._tun.moverGo(m,-5,14,false);m.vmax0=m.vmax}}
  // Text
  const q=(S.T||[]).find(z=>t>=z[0]&&t<z[1]),tb=el('.fi-t');if(q&&F.q!==q){el('.fi-t b').textContent=q[2]==='Du'?((GAME.ich()||{}).n||'Du'):q[2];el('.fi-t span').textContent=q[3];tb.dataset.w=q[2]==='Du'?'du':q[2]==='Opa'?'opa':'bus';laut('talk')}F.q=q||null;klasse(tb,'an',!!q);klasse(el('.fi-k'),'an',S.karte&&t>.5&&t<4.6);klasse(el('.fi-n'),'an',S.titel&&t>S.titel[0]&&t<S.titel[1]);
  // Blenden: Anfang, Zimmer → Straße, Ende
  const n=D[F.i+1],hart=(a,b)=>!a||!b||a.ort!==b.ort;let v=0;if(hart(D[F.i-1],S))v=Math.max(v,1-sst(0,.9,t));if(hart(S,n))v=Math.max(v,sst(S.d-.7,S.d-.05,t));schwarz(v)}
 // Wird von WORLD.render gerufen. true = selbst gezeichnet
 function bild(r){if(!F)return false;const S=D[Math.max(0,F.i)],t=F.t,[p,q,f]=S.cam(t,cl(t/S.d,0,1)),b=r.domElement,a=(b.clientWidth||innerWidth)/(b.clientHeight||innerHeight),fov=a<1.6?2*Math.atan(Math.tan(f*PI/360)*1.6/a)*180/PI:f;
  if(S.ort==='zimmer'&&ZI){const c=ZI.c;c.aspect=a;c.fov=fov;c.position.set(...p);c.lookAt(...q);c.updateProjectionMatrix();r.toneMappingExposure=1.02;r.shadowMap.needsUpdate=true;r.render(ZI.s,c);return true}
  r.toneMappingExposure=1.3;WORLD.filmCam(p,q,fov,S.bus&&S.id!=='allee'&&S.id!=='fahrt'?[-4.6,3.6,34.2,sst(2.5,5,S.id==='halt'?t:9)]:null);return false}
 // Die Welt steht im Film auf Samstagmorgen, egal wie spät es im Spiel ist
 const zeit=t=>F&&!GAME.halt?CORE.time(CORE.now()+(9.2-t.h)*60000):t;
 return{an:starte,takt,zeit,get laeuft(){return!!F},DAU,_dbg:{D,get F(){return F},spring(id,t){const i=D.findIndex(s=>s.id===id);F.i=i-1;naechste();F.t=t||0},busStell,zimmer}}})();
