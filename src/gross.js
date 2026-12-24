/* ===== GROSS: Die Großlieferung (Testhof, Wunsch von Bastian vom 24.12.2026) =====
   Ab und zu hält Hinnerk vom Landhandel mit Trecker und Anhänger in einer Haltebucht unten an der Landstraße, also vor dem Hof und nicht darauf.
   Auf dem Anhänger stehen neun leere Kisten. Jede volle Kiste bringt sofort Taler und Erfahrung, alle neun zusammen dazu eine Zugabe. Regeln: game.js (gross…), Fenster: ui.js (WINS.gross). */
const GROSS=(()=>{
 const an=()=>typeof GAME!=='undefined'&&!!GAME.admin,PI=Math.PI,TAU=PI*2,cl=(x,a,b)=>x<a?a:x>b?b:x,mix=(a,b,t)=>a+(b-a)*t,sst=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)};
 const HALT=16.6,BZ=37.5,HER=15,WEG=20,HOLZ=[1.35,1.2,1],HELL=[1.12,1.02,.86];
 const laut=(n,v)=>{if(typeof LIFE!=='undefined')LIFE.play(n,v)};
 let K=null,C=null,D=null,V=null,uhr=0,tuck=0;

 /* ---------- HALTEBUCHT ---------- */
 const frei=(x,z)=>an()&&x>9&&x<32&&z>33&&z<49;   // hier steht kein Alleebaum, damit man den Anhänger sieht
 function bau(k){K=k;C=k.C;D=k.A.hof;const B=D.base;D.extraPaths.push({pts:[[14.4,37.7],[27.4,37.7]],w:4,amt:1});K.blockR(D,20,37.2,14.6,2.9);
  // Zaun hinter der Bucht
  for(let i=0;i<7;i++){const x=12.6+i*2.5;B.box(.16,1.05,.16,C.wd2,x,0,35.1,0,HOLZ,.03);B.cone(.12,.1,C.wd2,x,1.05,35.1)}for(const y of[.42,.8])for(let i=0;i<6;i++)B.box(2.5,.13,.06,C.wd,13.85+i*2.5,y,35.1,0,HELL.map(v=>v*(.94+(i*3%4)*.03)),.02);
  // Tafel mit Kiste drauf
  B.sub(12,0,38.7,.32,b=>{for(const s of[-1,1])b.box(.13,2.05,.13,C.wd2,s*.72,0,0,0,HOLZ,.03);b.box(1.75,.95,.08,C.wd,0,1.02,.05,0,HELL,.04);b.box(1.86,.09,.14,C.wd2,0,1.95,.03,0,HOLZ,.03);b.box(1.86,.07,.12,C.wd2,0,.98,.04,0,HOLZ,.03)});
  const c=document.createElement('canvas');c.width=512;c.height=270;const g=c.getContext('2d');g.fillStyle='#4a2f1a';g.strokeStyle='#4a2f1a';g.textAlign='center';g.font='900 74px Nunito, sans-serif';g.fillText('Landhandel',256,84);g.lineWidth=11;g.lineJoin='round';g.strokeRect(166,128,180,104);for(const y of[162,197]){g.beginPath();g.moveTo(166,y);g.lineTo(346,y);g.stroke()}g.fillStyle='#c0392b';for(let i=0;i<4;i++){g.beginPath();g.arc(196+i*40,122,21,0,TAU);g.fill()}g.fillStyle='#4a2f1a';g.fillRect(160,124,192,11);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;const m=new THREE.Mesh(new THREE.PlaneGeometry(1.62,.85),new THREE.MeshLambertMaterial({map:t,transparent:true,alphaTest:.2}));m.position.set(12+Math.sin(.32)*.1,1.49,38.7+Math.cos(.32)*.1);m.rotation.y=.32;D.grp.add(m);
  // Paletten und leere Kisten warten auf den nächsten Trecker
  B.sub(26.6,0,36.3,.12,b=>{for(let j=0;j<2;j++)for(let i=0;i<5;i++)b.box(1.5,.05,.2,C.wd,0,.1+j*.17,-.5+i*.25,0,HELL.map(v=>v*(.92+(i%3)*.05)),.01);for(let j=0;j<2;j++)for(const u of[-.62,0,.62])b.box(.14,.1,1.2,C.wd2,u,j*.17,0,0,HOLZ);kiste(b,-.05,.33,0,1.02,.42,.66,3);kiste(b,.02,.76,.02,1.02,.42,.66,7)});
  K.jahr(D,b=>{if(K.SEA!=='winter')for(const[x,z,i]of[[28.6,35.7,1],[12.9,35.8,4]]){const q=K.grasGeo(9,.5,.3,i,false);q.translate(x,0,z);b.list.push(q)}})}

 /* ---------- KISTEN UND INHALT ---------- */
 function kiste(B,x,y,z,w,h,d,n){const t=HELL.map(v=>v*(.94+(n%3)*.05));B.sub(x,y,z,(n%3-1)*.02,b=>{b.box(w,.04,d,C.wd,0,.02,0,0,t);for(const s of[-1,1]){for(let i=0;i<3;i++){b.box(w,h*.28,.035,C.wd,0,.03+i*h*.335,s*(d/2-.02),0,t,.01);b.box(.035,h*.28,d-.06,C.wd,s*(w/2-.02),.03+i*h*.335,0,0,t,.01)}for(const u of[-1,1])b.box(.06,h+.03,.06,C.wd2,s*(w/2-.05),0,u*(d/2-.05),0,HOLZ)}})}
 // [Form, Größe, Farbe, …]; was hier nicht steht, kommt als Jutesack in die Kiste
 const KUGEL={apfel:[.105,[1.05,.12,.08],1],kirschen:[.066,[.62,.03,.07],1],brombeeren:[.066,[.12,.05,.2],1],haselnuss:[.07,[.55,.32,.14],1.1],kartoffel:[.11,[.66,.46,.24],.8],ei:[.085,[.98,.86,.74],1.25],trueffel:[.09,[.13,.1,.09],.85]};
 function inhalt(b,k){const w=1.02,h=.42,d=.66;let s=11;const r=()=>(s=(s*16807)%2147483647)/2147483647,boden=f=>b.box(w-.08,h*f,d-.08,C.dk,0,.04,0,0,.7),Q=KUGEL[k];
  if(Q){boden(.62);const m=Q[0]>.09?5:Q[0]>.075?6:8,n=Q[0]>.09?4:Q[0]>.075?4:5;for(let i=0;i<m*n;i++){const u=i%m,v=Math.floor(i/m);b.orb(Q[0]*(.92+r()*.16),C.wh,-w/2+.13+u*(w-.26)/(m-1)+(r()-.5)*.03,h*.8+.06*Math.sin(u/(m-1)*PI)+r()*.03,-d/2+.13+v*(d-.26)/(n-1)+(r()-.5)*.03,1,Q[2],1,Q[1].map(c=>c*(.9+r()*.2)),10)}}
  else if(k==='gruenkohl'){boden(.4);for(let i=0;i<6;i++)b.blob(.17,C.lf,-.29+(i%3)*.29,h*.86,-.135+Math.floor(i/3)*.27,1,.85,1,[.75,1.1,.75],.3,i*3+1,2)}
  else if(k==='moehre'){boden(.55);for(let i=0;i<8;i++){const u=-w/2+.13+i*(w-.26)/7;b.orb(.062,C.wh,u,h*(.86+(i%2)*.1),-.1,1,1,2.7,[1,.4,.06],10);for(let j=0;j<3;j++)b.boxC(.03,.02,.2,C.lf,u+(j-1)*.03,h*(.98+(i%2)*.1),.13,-.5,(j-1)*.4,0,[1,1.3,.7])}}
  else if(k==='mais'){boden(.55);for(let i=0;i<7;i++){const u=-w/2+.14+i*(w-.28)/6;b.orb(.075,C.wh,u,h*(.88+(i%2)*.1),-.08,1,1,2.4,[1.05,.72,.12],10);b.orb(.08,C.lf,u,h*(.86+(i%2)*.1),.13,1,.9,1.5,[.9,1.2,.6],8)}}
  else if(k==='weizen'){boden(.5);for(let i=0;i<4;i++){const u=-.34+i*.225;b.cylC(.095,.11,.5,C.st,u,h*.95,.05,1.2,0,0,10,[1.15,.92,.42]);b.cylC(.105,.105,.06,C.rd,u,h*.95,.05,1.2,0,0,10,.9);for(let j=0;j<7;j++){const a=j*.9;b.orb(.045,C.st,u+Math.cos(a)*.075,h*1.02+Math.sin(a)*.06,-.24,.8,.8,2.1,[1.35,1.02,.42],7)}}}
  else if(k==='milch'){for(let i=0;i<4;i++){const u=-.2+(i%2)*.4,v=-.15+(i>1?.3:0);b.cyl(.13,.145,.42,C.sn,u,.06,v,14,1.05);b.cyl(.08,.13,.1,C.sn,u,.48,v,14,1.05);b.cyl(.1,.1,.06,C.sn,u,.57,v,14,.9)}}
  else if(k==='brot'){b.box(w-.08,h*.55,d-.08,C.wh,0,.04,0,0,[1,.96,.86]);for(let i=0;i<6;i++){const u=-.3+(i%3)*.3,v=-.13+(i>2?.26:0);b.orb(.14,C.wd,u,h*.82,v,1.05,.68,.85,[1.05,.76,.46],14);for(const q of[-.06,.03])b.boxC(.02,.015,.12,C.wh,u+q,h*.82+.095,v,0,.4,0,[1,.9,.7])}}
  else if(k==='pilze'){boden(.6);for(let i=0;i<12;i++){const u=-w/2+.15+(i%4)*(w-.3)/3,v=-d/2+.15+Math.floor(i/4)*(d-.3)/2;b.cylC(.04,.05,.14,C.wh,u,h*.75,v,.3*r(),0,.3*r(),8,[.95,.9,.78]);b.orb(.105,C.wd2,u,h*.93+r()*.03,v,1,.62,1,[1.5,1,.62],12)}}
  else if(k==='fisch'){b.box(w-.08,h*.7,d-.08,C.wh,0,.04,0,0,[.86,.95,1.05]);for(let i=0;i<5;i++){const u=-.36+i*.18,y=h*.86+(i%2)*.03;b.orb(.075,C.sn,u,y,.02,.95,.9,3,[.75,.9,1],12);b.orb(.04,C.sn,u,y-.02,.23,.35,1.5,1.1,[.6,.75,.85],8);b.orb(.016,C.dk,u+.03,y+.045,-.15,1,1,1,1,6)}for(let i=0;i<8;i++)b.boxC(.08,.06,.08,C.wh,-.42+i*.12,h*.8,(i%2?1:-1)*.24,i,i*2,0,[.9,1,1.12],.02)}
  else if(k==='speck'){b.box(w-.08,h*.55,d-.08,C.wh,0,.04,0,0,[1,.97,.9]);for(let i=0;i<4;i++)b.sub(-.33+i*.22,h*.72,0,.12,q=>{q.box(.16,.2,.44,C.wh,0,0,0,0,[.75,.2,.17],.04);q.box(.165,.05,.445,C.wh,0,.07,0,0,[1,.86,.78],.02);q.box(.165,.04,.445,C.wh,0,.17,0,0,[1,.88,.8],.02)})}
  else if(k==='apfelkuchen'||k==='butterkuchen'){b.box(w-.08,h*.55,d-.08,C.wh,0,.04,0,0,[1,.96,.86]);for(const u of[-.24,.24]){b.box(.42,.13,.48,C.wd,u,h*.66,0,0,[1.15,.82,.45],.04);for(let i=0;i<9;i++)b.orb(.05,C.wh,u-.13+(i%3)*.13,h*.66+.14,-.15+Math.floor(i/3)*.15,1.2,.45,1,k==='apfelkuchen'?[1,.82,.42]:[1,.95,.8],8)}}
  else{boden(.4);for(const u of[-.24,.24]){b.orb(.24,C.wd,u,h*.75,0,1,1,1.05,[1.05,.88,.64],14);b.cylC(.07,.09,.1,C.wd,u,h*1.32,0,0,0,0,10,[.95,.8,.56]);b.cylC(.08,.08,.03,C.wd2,u,h*1.25,0,0,0,0,10)}}}

 /* ---------- FAHRZEUG (Fahrtrichtung +x) ---------- */
 const rohr=(b,p,q,r,c,t=1)=>b.g(new THREE.TubeGeometry(new THREE.LineCurve3(new THREE.Vector3(...p),new THREE.Vector3(...q)),1,r,8,false),c,0,0,0,0,0,0,1,1,1,t);
 function teile(){const M=K.W.mats.base,bl=[.62,.72,1],G=new THREE.Group(),A=new THREE.Group(),mesh=(f,o)=>{const b=new K.Bd();f(b);const m=new THREE.Mesh(b.geo(),M);m.castShadow=m.receiveShadow=true;m.raycast=()=>{};o.add(m);return m},R=[];
  mesh(B=>{for(const s of[-1,1]){B.g(new THREE.CylinderGeometry(.95,.95,.52,16,1,true,-.2,1.9),C.sl,-.55,.78,s*.82,PI/2,0,0,1,1,1,bl);B.boxC(1.2,.07,.54,C.sl,-.6,1.72,s*.82,0,0,0,bl,.03);B.cylC(.13,.13,.12,C.gl,1.55,1.2,s*.4,0,0,PI/2,14)}
   B.cylC(.42,.42,1.9,C.sl,.65,.98,0,0,0,PI/2,22,bl);B.cylC(.43,.43,.08,C.dk,1.6,.98,0,0,0,PI/2,22,.8);for(let i=0;i<5;i++)B.boxC(.05,.62-Math.abs(i-2)*.1,.05,C.sn,1.66,.98,-.24+i*.12,0,0,0);B.box(1.2,.5,.8,C.sl,-.35,.5,0,0,bl,.08);B.cylC(.24,.24,.04,C.dk,-.2,1.75,0,0,0,.6,18);rohr(B,[.1,1.3,0],[-.2,1.75,0],.03,C.dk);B.boxC(.5,.1,.55,C.wd2,-1,1.25,0,0,0,0,1,.05);B.boxC(.08,.42,.55,C.wd2,-1.26,1.48,0,0,0,.15,1,.04);B.cyl(.055,.055,.95,C.dk,.95,1.35,.12,10,.8);B.cylC(.09,.09,.22,C.dk,.95,2.35,.12,0,0,.4,10,.8);rohr(B,[-1.2,.6,0],[-1.45,.62,0],.06,C.sl)},G);
  const rad=(g,x,y,z,r,b,gr)=>{const o=new THREE.Group();o.position.set(x,y,z);mesh(B=>{B.cylC(r,r,b,C.dk,0,0,0,PI/2,0,0,28,.9);B.cylC(r*.64,r*.64,b+.02,C.rd,0,0,0,PI/2,0,0,22,.95);B.cylC(r*.18,r*.18,b+.06,C.st,0,0,0,PI/2,0,0,12);for(let i=0;i<4;i++){const a=i*PI/2+.4;B.cylC(r*.06,r*.06,b+.04,C.dk,Math.cos(a)*r*.42,Math.sin(a)*r*.42,0,PI/2,0,0,8)}if(gr)for(let k=0;k<14;k++){const a=k/14*TAU;B.boxC(.13,.1,b,C.dk,Math.cos(a)*(r+.01),Math.sin(a)*(r+.01),0,0,z<0?-.25:.25,a,.75)}},o);g.add(o);R.push([o,r])};
  for(const s of[-1,1]){rad(G,-.55,.78,s*.8,.78,.4,1);rad(G,1.35,.42,s*.64,.42,.24,1);for(const u of[-1.35,1.35])rad(A,u,.42,s*.95,.42,.24)}
  mesh(b=>{const t=[.62,.9,.68];b.box(4.4,.12,2.3,C.wd,0,.82,0,0,HELL,.02);for(let i=0;i<11;i++)b.box(.38,.02,2.28,C.wd,-2+i*.4,.94,0,0,HELL.map(v=>v*(.9+(i%3)*.05)));for(const s of[-1,1]){b.box(4.4,.2,.1,C.gn,0,.7,s*1.12,0,t,.02);for(const u of[-2.1,-.7,.7,2.1])b.box(.09,s<0?.12:.42,.09,C.gn,u,.9,s*1.12,0,t,.02);if(s>0)b.box(4.4,.13,.05,C.gn,0,1.16,s*1.15,0,t,.02);rohr(b,[2.1,.6,s*.6],[3.2,.62,0],.05,C.sl)}for(const u of[-1.35,1.35])b.box(.12,.12,1.9,C.sl,u,.38,0);b.cylC(.1,.1,.2,C.sl,3.25,.62,0,0,0,0,10);b.box(.05,.3,2.2,C.gn,-2.2,.94,0,0,t,.02);for(const s of[-1,1])b.cylC(.07,.07,.04,C.rd,-2.24,.78,s*.85,0,0,PI/2,10,1.2);
   for(let j=0;j<2;j++)b.box(4.05,.24*(2-j),.72,C.wd2,0,.95,.72-j*.72,0,[1.25,1.1,.95],.02);for(let i=0;i<9;i++){const p=platz(i);kiste(b,p[0],p[1],p[2],1.02,.42,.66,i)}},A);
  const W=[];for(let i=0;i<9;i++){const o=new THREE.Group(),p=platz(i);o.position.set(...p);A.add(o);W.push({o,k:null,s:0})}
  D.grp.add(G,A);const h=new THREE.Mesh(new THREE.BoxGeometry(4.6,2.2,2.6));h.material.visible=false;h.position.y=1.1;A.add(h);K.W.addPickable(h,'gross');const h2=new THREE.Mesh(new THREE.BoxGeometry(3.6,2.6,2));h2.material.visible=false;h2.position.y=1.3;G.add(h2);K.W.addPickable(h2,'gross');const h3=new THREE.Mesh(new THREE.BoxGeometry(2,2.2,.8));h3.material.visible=false;h3.position.set(12,1.1,38.7);D.grp.add(h3);K.W.addPickable(h3,'gross');
  V={G,A,R,W,x0:null}}
 const platz=i=>{const r=Math.floor(i/3);return[1.35-(i%3)*1.35,.96+.24*(2-r),.72-r*.72]};   // Kiste 0 steht im Bild oben links

 /* ---------- FAHRT ---------- */
 const spur=x=>x>36?40.8:x>27?mix(BZ,40.8,sst(27,36,x)):x>13.5?BZ:mix(42.6,BZ,sst(2,13.5,x));
 // Ort des Treckers aus dem Spielstand: kommt, steht, fährt ab, ist weg
 function lage(){const s=GAME.gross&&GAME.gross();if(!s||!s.st)return null;const n=Date.now();if(s.st==='da'){const u=(n-s.an)/1000/HER;return u<1?{x:HALT+65.5*Math.pow(1-u,1.6),f:1,s}:{x:HALT,f:0,s}}
  const u=(n-s.ab)/1000/WEG;return u<1?{x:HALT-104.5*Math.pow(u,1.7),f:1,s}:{x:null,s}}
 let jetzt={x:null,f:0};
 const faehrt=()=>!!jetzt.f,steht=()=>jetzt.x!=null&&!jetzt.f;
 // Wer auf der Straße unterwegs ist, weicht auf den Grünstreifen aus
 const spurZ=x=>jetzt.f&&jetzt.x!=null&&Math.abs(x-jetzt.x-2)<13?45:0;
 function update(dt){if(!K||!an()||!GAME.gross)return;const da=(K.W.area||'hof')==='hof';const L=lage();jetzt=L||{x:null,f:0};if(!da)return;if(!V){if(!K.W.addPickable||!L)return;teile()}
  uhr+=dt;const x=jetzt.x;V.G.visible=V.A.visible=x!=null;CHARS.hinnerk(x!=null?V:null,dt);if(x==null){V.x0=null;return}
  const e=.05,z=spur(x),n=Math.hypot(e*2,spur(x-e)-spur(x+e)),dx=-e*2/n,dz=(spur(x-e)-spur(x+e))/n,hx=x-dx*1.2,hz=z-dz*1.2;let qx=x+4.7-hx,qz=spur(x+4.7)-hz;const q=Math.hypot(qx,qz);qx/=q;qz/=q;const rue=jetzt.f?.012*Math.sin(uhr*31):0;
  V.G.position.set(x,rue,z);V.G.rotation.y=Math.atan2(-dz,dx);V.A.position.set(hx+qx*3.25,rue*.5,hz+qz*3.25);V.A.rotation.y=Math.atan2(qz,-qx);
  if(V.x0!=null){const w=Math.abs(x-V.x0);for(const[o,r]of V.R)o.rotation.z-=w/r}V.x0=x;
  // Ladung: volle Kisten zeigen ihre Ware, frisch gefüllte federn kurz
  jetzt.s.kisten.forEach((c,i)=>{const w=V.W[i],k=c.ok?c.k:null;if(w.k!==k){for(const m of w.o.children.slice()){w.o.remove(m);m.geometry.dispose()}w.k=k;w.s=0;if(k){const b=new K.Bd();inhalt(b,k);const m=new THREE.Mesh(b.geo(),K.W.mats.base);m.castShadow=m.receiveShadow=true;m.raycast=()=>{};w.o.add(m)}}if(k&&w.s<1){w.s=Math.min(1,w.s+dt*2.6);const u=w.s,g=u<1?1+Math.sin(u*PI*2.2)*.28*(1-u):1;w.o.scale.set(1+(1-g)*.3,Math.max(.05,g*sst(0,.3,u)),1+(1-g)*.3)}});
  if(jetzt.f){if((tuck-=dt)<0&&K.W._dbg&&Math.hypot(K.W._dbg.CAM.cx-x,K.W._dbg.CAM.cz-z)<34){tuck=.2;laut('tuck');CHARS.staub(x+dx*.95,z+dz*.95,.05,1,'stein',2.5)}CHARS.ausWeg(x,z,2.2);CHARS.ausWeg(V.A.position.x,V.A.position.z,2.4)}}
 const ort=()=>V&&V.A.visible?[V.A.position.x,2.75,V.A.position.z]:null;
 return{an,frei,bau,update,ort,faehrt,steht,spurZ,_dbg:{get V(){return V},lage,HALT,HER,WEG}}})();
