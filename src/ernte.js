/* ERNTE: Jede Feldfrucht hat ihre eigene Ernte (Probe und Testhof; in der normalen Version bleibt alles beim Alten).
   Die Figur steigt ins Beet und geht eine Bahn entlang, quer zur Blickrichtung der Kamera. Geerntet wird immer dort, wo sie gerade ist.
   Weizen: Sense, zum Schluss eine Garbe · Möhren: packen, ruckeln, plopp · Kartoffeln: Grabegabel mit Fußtritt, Staude schütteln, einsammeln ·
   Grünkohl: Blätter von unten nach oben abschneiden, bündeln, in die Kiste; der Schopf bleibt stehen · Mais: Kolben abdrehen, Blätter aufziehen, über die Schulter in die Kiepe.
   world.js: feldStart() ruft start(), feldBild() lässt bild() die Pflanzen des Beets zeichnen, welt() liefert den Baukasten.
   chars.js: pose() Haltung, nach() Hände und Werkzeug, update() räumt auf, sobald die Aufgabe endet oder abbricht. */
const ERNTE=(()=>{
 const PI=Math.PI,TAU=PI*2,cl=(v,a,b)=>v<a?a:v>b?b:v,mix=(a,b,t)=>a+(b-a)*t,sst=(a,b,t)=>{t=cl((t-a)/(b-a),0,1);return t*t*(3-2*t)},rr=(a,b)=>a+Math.random()*(b-a),
  berg=(a,b,c,d,t)=>sst(a,b,t)*(1-sst(c,d,t)),wi=d=>Math.atan2(Math.sin(d),Math.cos(d)),zf=i=>(i*.618)%1;
 const HY=0,HZ=1,TP=4,TY=5,TR=6,NP=7,NY=8,NR=9,LLP=14,LRP=15,LLA=16,LRA=17;
 const laut=n=>{if(typeof LIFE!=='undefined')LIFE.play(n)};
 const REIN=.36,BODEN=.27,OBEN=.36;   // Sprung ins Beet; so hoch steht die Figur; Oberkante der Erde
 let K=null,I=null,S=null,R=null,BEET=null;   // S laufende Ernte, R was danach noch in den Händen ist, BEET zuletzt betretenes Beet
 const inn=()=>I||(I=CHARS._tun);
 const _m=new THREE.Matrix4(),_p=new THREE.Vector3(),_q=new THREE.Quaternion(),_q2=new THREE.Quaternion(),_e=new THREE.Euler(),_s=new THREE.Vector3(),_v=new THREE.Vector3(),_w=new THREE.Vector3(),_u=new THREE.Vector3(0,-1,0),_o=new THREE.Vector3(0,1,0);
 const F={erde:new THREE.Color('#6b4a30'),erd2:new THREE.Color('#8a6544'),gold:new THREE.Color('#ffd65a'),stroh:new THREE.Color('#e3c778'),gr:new THREE.Color('#7fae4a'),gr2:new THREE.Color('#4f8a52'),huelle:new THREE.Color('#b9cf78')};
 const wolke=(x,y,z,n,col,s,v,art=0,life=.6)=>{for(let i=0;i<n;i++){const a=rr(0,TAU),q=rr(.3,1)*v;inn().kruemel(x+Math.sin(a)*.08,y,z+Math.cos(a)*.08,Math.sin(a)*q,rr(.7,1.6)*v,Math.cos(a)*q,s*rr(.7,1.3),col,life*rr(.7,1.2),art)}};

 /* ---------- TEILE ---------- */
 // Weiches Blatt aus einem Gitter, von beiden Seiten sichtbar. Wächst entlang +y, w = halbe Breite, bieg = Neigung nach +z, kraus = gewellter Rand
 function blattF(l,w,bieg,kraus,n=7,sp=4){const P=[],N=[],pt=(u,q)=>{const b=w*Math.pow(Math.sin(Math.PI*Math.min(1,.12+.9*u)),.7)*(u>.99?.25:1),kr=kraus*Math.abs(q)*Math.sin(u*21+q*4);return[q*b*(1+.12*Math.sin(u*17)*kraus*8),u*l*(1-.12*bieg*u)+kr*.3,bieg*l*u*u*.55+Math.abs(q)*w*.35+kr]};
  const f=(a,b,c)=>{const e=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],g=[c[0]-a[0],c[1]-a[1],c[2]-a[2]],m=[e[1]*g[2]-e[2]*g[1],e[2]*g[0]-e[0]*g[2],e[0]*g[1]-e[1]*g[0]];P.push(...a,...b,...c,...a,...c,...b);for(const s of[1,1,1,-1,-1,-1])N.push(m[0]*s,m[1]*s,m[2]*s)};
  for(let i=0;i<n;i++)for(let j=0;j<sp;j++){const a=pt(i/n,j/sp*2-1),b=pt(i/n,(j+1)/sp*2-1),c=pt((i+1)/n,(j+1)/sp*2-1),d=pt((i+1)/n,j/sp*2-1);f(a,b,c);f(a,c,d)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.normalizeNormals();return g}
 const HOLZ=[1.0,1.02,.98],EISEN=[.8,.87,.93],WEIDE=[.88,1.04,1.12];
 // geflochtener Korb: Ringe versetzt übereinander, dazwischen Staken
 function flecht(b,r0,r1,h,n,C){const st=Math.round(r1*62);b.cyl(r1*.97,r0*.97,h*.98,C.wd,0,0,0,24,[.62,.68,.64]);for(let i=0;i<n;i++){const u=(i+.5)/n,r=mix(r0,r1,u);b.g(new THREE.TorusGeometry(r,h/n*.56,6,28),C.wd,0,u*h,0,PI/2,0,0,1,1,1,i%2?WEIDE:WEIDE.map(v=>v*.87))}
  for(let i=0;i<st;i++){const a=i/st*TAU,r=(r0+r1)/2+.008;b.cylC(.012,.012,h,C.wd2,Math.cos(a)*r,h/2,Math.sin(a)*r,Math.sin(a)*(r1-r0)/h,0,-Math.cos(a)*(r1-r0)/h,5,[1.2,.95,.68])}
  b.g(new THREE.TorusGeometry(r1+.008,.026,8,30),C.wd,0,h,0,PI/2,0,0,1,1,1,[1.22,.96,.64]);b.cyl(r1*.9,r1*.9,.012,C.dk,0,h*.8,0,22,[1.1,.75,.5])}
 const TEILE={
  moehre(b,C){const o=[1,.4,.085];b.g(new THREE.LatheGeometry([[0,-.52],[.012,-.5],[.04,-.36],[.07,-.18],[.092,-.05],[.088,0],[.05,.025],[0,.028]].map(p=>new THREE.Vector2(...p)),14),C.wh,0,0,0,0,0,0,1,1,1,o);
   for(const[y,a]of[[-.07,.4],[-.14,2.6],[-.2,4.4],[-.27,1.2],[-.11,5.4]]){const r=.092+(y+.05)*.17;b.g(new THREE.TorusGeometry(r,.005,4,8,1.1),C.wh,0,y,0,PI/2,0,a,1,1,1,[.78,.27,.05])}
   for(let i=0;i<7;i++){const a=i*2.4,q=i?.16+.04*(i%2):.03,h=.42+.07*(i%3);K.ast(b,[[Math.cos(a)*.02,.01,Math.sin(a)*.02],[Math.cos(a)*q*.45,h*.55,Math.sin(a)*q*.45],[Math.cos(a)*q,h,Math.sin(a)*q]],.012,.007,C.lf,[.95,1.2,.55],5);
    for(let k=0;k<4;k++){const u=.5+k*.16;for(const s of[-1,1])b.g(blattF(.12-.012*k,.028,.3,.015,3,2),C.lf,Math.cos(a)*q*u*u*1.1,h*u,Math.sin(a)*q*u*u*1.1,s*.9*Math.sin(a+.6),-a,s*.95,1,1,1,k%2?[.62,.9,.4]:[.74,1.02,.46])}}},
  knolle(b,C){b.blob(.105,C.wh,0,0,0,1.36,.86,1,[.57,.36,.155],.12,2,2);for(const[a,e]of[[.4,.5],[2.2,.2],[4,.6],[5.2,-.2]])b.orb(.012,C.wh,Math.cos(a)*.128*Math.cos(e),Math.sin(e)*.09,Math.sin(a)*.1*Math.cos(e),1.3,.6,1.3,[.42,.25,.11],5);b.orb(.03,C.so,.07,.066,.03,1.3,.4,1,.9,6)},
  // Wurzelwerk der Staude mit etwas Erde daran
  wurzel(b,C){b.blob(.085,C.so,0,-.03,0,1.2,.8,1.2,[.9,.8,.72],.35,2,1);for(let i=0;i<9;i++){const a=i*2.4,q=.07+.07*zf(i);K.ast(b,[[0,0,0],[Math.cos(a)*q,-.07,Math.sin(a)*q],[Math.cos(a)*q*1.5,-.15-.07*zf(i*3),Math.sin(a)*q*1.5]],.009,.004,C.wh,[.66,.52,.34],4)}},
  kiste(b,C){b.box(.66,.03,.44,C.wd2,0,0,0,0,1,.01);for(const q of[-1,1]){for(let i=0;i<3;i++){b.boxC(.68,.098,.026,C.wd,0,.075+i*.118,q*.225,0,0,0,i%2?HOLZ:HOLZ.map(v=>v*.9),.008);b.boxC(.026,.098,.45,C.wd,q*.33,.075+i*.118,0,0,0,0,i%2?HOLZ.map(v=>v*.86):HOLZ.map(v=>v*.95),.008)}for(const p of[-1,1])b.boxC(.05,.37,.05,C.wd2,p*.3,.185,q*.195,0,0,0,1.1,.01)}b.box(.6,.02,.38,C.dk,0,.12,0,0,[1,.75,.5])},
  messer(b,C){b.cylC(.024,.03,.17,C.wd2,0,-.0,0,0,0,0,9,[1.35,1,.7]);b.cylC(.032,.032,.022,C.sn,0,.09,0,0,0,0,10,EISEN);const s=new THREE.Shape();s.moveTo(-.022,0);s.lineTo(.03,0);s.quadraticCurveTo(.055,.17,-.03,.31);s.quadraticCurveTo(-.018,.16,-.022,0);b.g(new THREE.ExtrudeGeometry(s,{depth:.012,bevelEnabled:false,curveSegments:8}),C.wh,0,.095,-.006,0,0,0,1,1,1,[.86,.92,.96])},
  korb(b,C){flecht(b,.2,.28,.27,6,C);b.g(new THREE.TorusGeometry(.262,.019,8,24,PI),C.wd,0,.27,0,0,0,0,1,1,1,[1.2,.95,.64])},
  spankorb(b,C){flecht(b,.31,.42,.32,6,C);for(const q of[-1,1])b.g(new THREE.TorusGeometry(.1,.018,7,16,PI),C.wd,q*.43,.32,0,0,PI/2,0,1,1,1,[1.2,.95,.64])},
  kiepe(b,C){flecht(b,.17,.29,.72,12,C);for(const q of[-1,1])b.g(new THREE.TorusGeometry(.27,.022,6,18,PI*1.05),C.wd2,q*.15,.36,.36,0,PI/2,-.1,1.1,1,1,[1.05,.75,.5])},
  kolben(b,C){K.maisKolben(b,.44,.088);b.cylC(.034,.022,.1,C.lf,0,-.05,0,0,0,0,8,[1.1,1.2,.65]);for(let i=0;i<6;i++)b.cylC(.004,.008,.12,C.wd2,Math.cos(i)*.02,.47,Math.sin(i)*.02,Math.sin(i)*.6,0,-Math.cos(i)*.6,4,[1.5,.9,.6])},
  huelle(b,C){b.g(blattF(.48,.085,-.12,.006,7,4),C.lf,0,0,0,0,0,0,1,1,1,[1.2,1.32,.7])},
  halm:'mais',
  gabel(b,C){b.cylC(.026,.03,1.3,C.wd,0,.78,0,0,0,0,9,[1.25,1,.68]);b.cylC(.032,.032,.3,C.wd2,0,1.45,0,0,0,PI/2,9,[1.3,1,.7]);b.cylC(.04,.034,.2,C.sn,0,.18,0,0,0,0,9,EISEN.map(v=>v*.75));b.boxC(.36,.045,.045,C.sn,0,.07,0,0,0,0,EISEN.map(v=>v*.8),.015);for(let i=0;i<4;i++){b.cylC(.018,.014,.3,C.sn,-.15+i*.1,-.07,0,0,0,0,6,EISEN);b.cone(.014,.1,C.sn,-.15+i*.1,-.32,0,6,EISEN,PI)}},
  // Sense: Stiel entlang +y (unten das Blatt), zwei Griffe. Blatt liegt flach, Spitze nach +x
  stiel(b,C){K.ast(b,[[0,0,0],[0,.6,.05],[0,1.3,-.03],[0,2.1,.02]],.036,.028,C.wd,[1.3,1.02,.7],9);for(const y of[1.02,1.86]){b.cylC(.022,.022,.2,C.wd2,0,y,.1,PI/2,0,0,8,[1.35,1,.68]);b.orb(.034,C.wd2,0,y,.21,1,1,1,[1.35,1,.68],8)}b.cylC(.045,.045,.12,C.sn,0,.05,0,0,0,0,10,EISEN.map(v=>v*.7))},
  klinge(b,C){const s=new THREE.Shape();s.moveTo(-.06,-.02);s.quadraticCurveTo(.55,.16,1.12,-.2);s.quadraticCurveTo(.6,-.0,.02,-.13);s.closePath();const g=new THREE.ExtrudeGeometry(s,{depth:.018,bevelEnabled:false,curveSegments:14});g.rotateX(PI/2);b.g(g,C.wh,0,.02,0,0,0,0,1,1,1,[.88,.94,.98]);b.g(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new THREE.Vector3(-.05,.018,-.02),new THREE.Vector3(.55,.018,.16),new THREE.Vector3(1.12,.018,-.2)),14,.013,5),C.sn,0,0,0,0,0,0,1,1,1,EISEN.map(v=>v*.72))},
  garbe(b,C){for(let i=0;i<34;i++){const a=i*2.4,q=Math.sqrt((i+.5)/34),t=1-.13*(i%3),g=[1.08*t,.86*t,.46*t],o=.36*q,u=.27*q,m=.115*q,h=.78+.1*zf(i*3);K.ast(b,[[Math.cos(a)*u,-.62,Math.sin(a)*u],[Math.cos(a)*m,0,Math.sin(a)*m],[Math.cos(a)*o,h-.16,Math.sin(a)*o]],.017,.013,C.st,g,5);
    const x=Math.cos(a)*o*1.1,z=Math.sin(a)*o*1.1;b.g(new THREE.SphereGeometry(.05,7,6),C.st,x,h-.03,z,Math.sin(a)*q*.45,0,-Math.cos(a)*q*.45,.8,2.7,.8,[1.12*t,.84*t,.38*t]);if(i%3===0)for(let k=0;k<3;k++)b.cylC(.002,.004,.18,C.st,x+(k-1)*.03,h+.14,z,.2*(k-1),0,.2,3,[1.2,1,.6])}
   b.g(new THREE.TorusGeometry(.128,.03,8,20),C.wd,0,0,0,PI/2,0,0,1,1,1.5,[1.2,.9,.5]);b.orb(.045,C.wd,0,0,.15,1.4,1,1,[1.2,.9,.5],8);for(const q of[-1,1])b.cylC(.012,.016,.16,C.wd,q*.06,-.06,.16,.2,0,q*.6,5,[1.2,.9,.5])},
  stoppel(b,C){for(let i=0;i<8;i++){const a=i*2.4,q=.05*Math.sqrt(i);b.cylC(.013,.015,.13+.03*(i%3),C.st,Math.cos(a)*q,.05,Math.sin(a)*q,.1*Math.sin(a),0,-.1*Math.cos(a),5,[1.05,.88,.52])}},
  loch(b,C){b.cyl(.2,.2,.012,C.dk,0,0,0,16,[.95,.66,.48]);for(let i=0;i<9;i++){const a=i*.698;b.blob(.07+.02*(i%3),C.so,Math.cos(a)*.22,.01,Math.sin(a)*.21,1.2,.7,1.1,i%2?[.78,.7,.62]:[.68,.6,.52],.3,i,1)}},
  scholle(b,C){b.blob(.13,C.so,0,0,0,1.2,.75,1,[.92,.84,.76],.35,3,1)}};
 // Jede Sorte Teil ist EIN Netz mit vielen Kopien; pro Bild wird neu gefüllt. Ist nichts los, ist alles leer
 const NZ={},CAP={};
 function netz(n){let d=NZ[n];if(d)return d;let g,mt=K.W.mats.base;if(n==='halm'){g=K.geoMais(2,1);mt=K.W.mats.plant}else if(n==='kraut'||n==='huegel'){g=K.geoKartoffel(2,n==='kraut'?1:2);mt=K.W.mats.plant}else if(/^kohl|^bund/.test(n)){g=KOHL.geo(K,2,{kohlA:'A',kohlB:'B',kohlkopf:'kopf',bund:'bund'}[n.split('_')[0]]);mt=K.W.mats.plant}else{const b=new K.Bd(false);TEILE[n](b,K.C);g=b.geo()}const cap={knolle:130,kohlA:90,kohlB:200,kohlkopf:24,bund:34,kraut:24,huegel:24,huelle:120,kolben:44,moehre:44,halm:24,stoppel:44,loch:28,scholle:130}[n.split('_')[0]]||CAP[n]||2,m=new THREE.InstancedMesh(g,mt,cap);m.frustumCulled=false;m.raycast=()=>{};m.count=0;m.visible=false;m.receiveShadow=true;m.castShadow=/^(garbe|kiste|spankorb|korb|kiepe|halm|gabel|stiel|kraut|huegel|kohl.*|bund.*|zwiebel|zopfkraut|spanschale|kuerbis|karre|harke|haufen)$/.test(n);WORLD.scene.add(m);return NZ[n]={m,n:0,cap}}
 function legM(n){const d=netz(n);if(d.n<d.cap)d.m.setMatrixAt(d.n++,_m)}
 function leg(n,x,y,z,ry=0,rx=0,rz=0,s=1,sy=s){if(s<.012)return;_m.compose(_p.set(x,y,z),_q.setFromEuler(_e.set(rx,ry,rz,'YXZ')),_s.set(s,sy,s));legM(n)}
 function legQ(n,x,y,z,q,s=1){if(s<.012)return;_m.compose(_p.set(x,y,z),q,_s.set(s,s,s));legM(n)}
 const leer=()=>{for(const k in NZ)NZ[k].n=0},voll=()=>{for(const k in NZ){const d=NZ[k];if(d.m.count||d.n){d.m.count=d.n;d.m.visible=d.n>0;d.m.instanceMatrix.needsUpdate=true}}};

 /* ---------- HÄNDE ---------- */
 const HAND=.375;
 function greif(H,s,x,y,z,w=1){if(w<.002)return;const A=s>0?H.B.armR:H.B.armL;_v.set(x,y,z);H.B.torso.worldToLocal(_v).sub(A.position);const L=_v.length()||1;_v.divideScalar(L);_q.setFromUnitVectors(_u,_v);A.quaternion.slerp(_q,w);(s>0?H.B.ellR:H.B.ellL).rotation.x*=1-w;const k=mix(1,cl(L/HAND,.72,1.75),w);A.scale.set(1,k,1);H.armLang=1;A.updateMatrixWorld(true)}
 const hand=(H,s)=>{_w.set(0,-HAND,0).applyMatrix4((s>0?H.B.armR:H.B.armL).matrixWorld);return[_w.x,_w.y,_w.z]};
 // Punkt vor der Figur: r nach rechts, f nach vorn
 const vf=(H,r,f)=>{const y=H.m.yaw;return[H.m.x-Math.cos(y)*r+Math.sin(y)*f,H.m.z+Math.sin(y)*r+Math.cos(y)*f]};

 /* ---------- PLAN ---------- */
 const kam=()=>{const a=(WORLD.camAngles?WORLD.camAngles().yaw:0)*PI/180;return[Math.sin(a),Math.cos(a)]};
 // Von world.js beim Beginn: o Beet, k Frucht, L Pflanzplätze, a Drehung, kx/kz Maßstab
 function start(j,o,k,L,a,kx,kz){const wk=j.kind==='raeumen'?'welk':k;if(!K||!ART[wk]||!inn().AV.H)return null;weg();if(ART[wk].sek)j.sec=ART[wk].sek;const c=Math.cos(a),sn=Math.sin(a),m=I.AV.H.m,ka=kam(),X=[c,-sn],Z=[sn,c];
  // Bahn quer zum Blick, vom näheren Ende aus; Q zeigt zur Kamera
  const quer=Math.abs(X[0]*ka[0]+X[1]*ka[1])<=Math.abs(Z[0]*ka[0]+Z[1]*ka[1]);let T=quer?X:Z,Q=quer?Z:X;const hl=quer?2.2*kx:2.2*kz;if((m.x-o.x)*T[0]+(m.z-o.z)*T[1]>0)T=[-T[0],-T[1]];if(Q[0]*ka[0]+Q[1]*ka[1]<0)Q=[-Q[0],-Q[1]];
  const Y={id:j.id,j,k,A:ART[wk],wn:wk==='welk'&&k+(GAME.reife(j.id)<.55?'w0':'w1'),T,Q,ox:o.x,oz:o.z,hl,t:0,sek:j.sec,von:[m.x,m.z],yaw:Math.atan2(T[0],T[1]),da:{},zahl:0,ph:0};Y.q=(-Math.cos(Y.yaw)*Q[0]+Math.sin(Y.yaw)*Q[1])>0?1:-1;   // Hand auf der Seite der Kamera
  Y.P=L.map(([dx,dz,ry,s],i)=>{const lx=dx*kx,lz=dz*kz,x=o.x+lx*c+lz*sn,z=o.z-lx*sn+lz*c;return{i,x,z,ry:ry+a,s:s*(k==='weizen'||k==='mais'?1:1),u:(x-o.x)*T[0]+(z-o.z)*T[1],v:(x-o.x)*Q[0]+(z-o.z)*Q[1]}});
  // Querreihen und die Lücke, in der die Figur geht
  const G=[...Y.P].sort((a,b)=>a.u-b.u),R=[];for(const p of G){const r=R[R.length-1];if(r&&p.u-r[0].u<.24)r.push(p);else R.push([p])}Y.R=R;
  const V=[...R[0]].map(p=>p.v).sort((a,b)=>a-b);let v0=.3,bd=9;for(let i=1;i<V.length;i++){const q=(V[i]+V[i-1])/2;if(Math.abs(q-Y.A.v)<bd){bd=Math.abs(q-Y.A.v);v0=q}}Y.v0=v0;
  Y.A.plan(Y);j.anim='szene';S=Y;BEET={o,x:o.x,z:o.z,T,Q,hl,hb:quer?2.2*kz:2.2*kx,id:o.id,g:1};K.wach(j.sec*1000+900);return Y}
 const ort=(Y,u,v)=>[Y.ox+Y.T[0]*u+Y.Q[0]*v,Y.oz+Y.T[1]*u+Y.Q[1]*v];
 // Reihen auf n Halte verteilen; Ziel ist die Pflanze neben der Bahn (Seite q·Kamera), us = Standplatz
 function halte(Y,n,ende,vor,seite){n=Math.min(n,Y.R.length);const L=[];let k=0;for(let i=0;i<n;i++){const c=Math.ceil((Y.R.length-k)/(n-i)),g=[];for(let q=0;q<c;q++)g.push(...Y.R[k++]);L.push({g,r:Y.R[k-c]})}
  Y.D=(Y.sek-REIN-ende)/n;Y.H=L;L.forEach((h,i)=>{const s=seite(i);h.z=h.r.reduce((a,p)=>{const d=(p.v-Y.v0)*s;return d>0&&d<(a?(a.v-Y.v0)*s:9)?p:a},null)||h.r[0];h.t=REIN+i*Y.D;h.u=h.z.u-vor;h.s=s;h.z.haupt=h});
  return L}
 const gang=(Y,t,a=.6,b=1.1)=>{let u=Y.H[0].u;for(let i=1;i<Y.H.length;i++)u+=(Y.H[i].u-Y.H[i-1].u)*sst(Y.H[i-1].t+Y.D*a,Y.H[i-1].t+Y.D*b,t);return u};
 const halt=(Y,t)=>{const i=cl(Math.floor((t-REIN)/Y.D),0,Y.H.length-1);return Y.H[i]};
 const einmal=(Y,k,f)=>{if(!Y.da[k]){Y.da[k]=1;f()}};
 // Im Bogen von a nach b
 const bogen=(a,b,u,h)=>[mix(a[0],b[0],u),mix(a[1],b[1],u)+h*4*u*(1-u),mix(a[2],b[2],u)];

 /* ---------- PFLANZEN IM BEET (aus world.js, solange geerntet wird) ---------- */
 let push=null;
 function pfl(p,k,kx=0,kz=0,s=1,sy=s,dy=0,x=p.x,z=p.z){_m.compose(_p.set(x,OBEN+dy,z),_q.setFromEuler(_e.set(kx,0,kz)).multiply(_q2.setFromAxisAngle(_o,p.ry)),_s.set(p.s*s,p.s*sy,p.s*s));push(k,_m)}
 // Kippen in Richtung (dx,dz) um den Winkel w
 function kipp(p,k,dx,dz,w,s=1,dy=0,x=p.x,z=p.z){_q.setFromAxisAngle(_v.set(dz,0,-dx).normalize(),w).multiply(_q2.setFromAxisAngle(_o,p.ry));_m.compose(_p.set(x,OBEN+dy,z),_q,_s.set(p.s*s,p.s*s,p.s*s));push(k,_m)}
 function bild(Y,pu){push=pu;const t=Y===S?Y.tn??Y.t:Y.aus?0:9;/* dieselbe Uhr wie nach(), sonst fehlt die Pflanze ein Bild lang */if(Y.aus)return;for(const p of Y.P)Y.A.pflanze(Y,p,t)}

 const zieh=(H,r,f,h)=>{const q=vf(H,r,f);return[q[0],H.gy+h,q[1]]};
 /* ---------- DIE FÜNF ERNTEN ----------
    plan: Halte und Zeiten · u: wo auf der Bahn · dreh: Blick (0 = geradeaus) · pflanze: was im Beet steht · pose: Haltung · nach: Hände und Teile · trag: was danach mitgeht */
 const ART={
 /* WEIZEN: vier weite Schwünge von rechts nach links, die Halme fallen mit, dann die Garbe */
 weizen:{v:.3,plan(Y){const n=4;Y.D=(Y.sek-REIN-.6)/n;Y.U=[-1.75,-.8,.15,1.05].map(u=>u*Y.hl/2.2);for(const p of Y.P)for(let i=0;i<n;i++){const a=p.u-Y.U[i],b=p.v-Y.v0;if(i===n-1||(a/1.32)**2+(b/2.1)**2<1){const w=cl(Math.atan2(-b*Y.q*-1*-1,Math.max(.05,a)),-1.25,1.25);p.t=REIN+Y.D*(i+.1+.5*this.zeit(w));p.w=w;break}}},
  zeit:w=>{let a=0,b=1;for(let i=0;i<12;i++){const m=(a+b)/2;if(-1.3+2.6*sst(0,1,m)<w)a=m;else b=m}return(a+b)/2},
  // Schwungwinkel: − rechts, + links
  phi(Y,t){const c=(t-REIN)/Y.D,n=Math.floor(c),u=c-n;if(t<REIN)return mix(-.5,-1.3,sst(.1,REIN,t));if(n>=4)return mix(-1.3,-.3,sst(4,4.35,c));return u<.6?-1.3+2.6*sst(0,1,(u-.1)/.5):1.3-2.6*sst(.6,1.04,u)},
  u(Y,t){let u=Y.U[0];for(let i=1;i<4;i++)u+=(Y.U[i]-Y.U[i-1])*sst(REIN+Y.D*(i-.45),REIN+Y.D*(i+.12),t);return u},dreh:()=>0,
  pflanze(Y,p,t){const d=t-p.t;if(d<0){if(d>-.07)pfl(p,'weizen1',0,0,1.02,.97);else pfl(p,'weizen1');return}const e=Y.sek-.62,z=sst(e+zf(p.i)*.14,e+.24+zf(p.i)*.14,t);if(z>=1)return;const y=Y.yaw+p.w+.95+.35*(zf(p.i)-.5),dx=Math.sin(y),dz=Math.cos(y),f=Math.min(1,d/.26),w=1.42*f*f+.08*Math.sin(Math.min(1,(d-.26)/.2)*PI)*(d>.26?-1:0),r=.34*sst(0,.3,d),g=Y.gb||[p.x,1,p.z];
   kipp(p,'weizen1',dx,dz,w*(1-z),1-.55*z,.05*(1-f)+.03+z*(g[1]-OBEN-.45)+.35*Math.sin(z*PI),mix(p.x+dx*r,g[0],z),mix(p.z+dz*r,g[2],z))},
  pose(Y,t,w,ov){const f=this.phi(Y,t),e=Y.sek,g=berg(e-.6,e-.42,e-.34,e-.12,t),h=sst(e-.32,e-.05,t),s=1-sst(e-.62,e-.5,t);ov[TY]+=f*.52*s*w;ov[TP]+=(.24*s+.62*g-.06*h)*w;ov[TR]+=-.06*f*s*w;ov[NY]-=f*.22*s*w;ov[NP]+=(-.02-.1*h)*w;ov[HY]-=(.04*s+.13*g)*w;ov[LLP]+=(.2*s+.3*g)*w;ov[LRP]-=(.18*s+.25*g)*w;ov[LLA]+=.12*w;ov[LRA]+=.12*w},
  nach(Y,H,t,dt){const e=Y.sek,m=H.m,f=this.phi(Y,t),da=sst(.04,.22,t)*(1-sst(e-.6,e-.44,t));
   if(da>.01){const r=1/Math.sqrt((Math.cos(f)/1.28)**2+(Math.sin(f)/1.72)**2),y=m.yaw+f-.2,c=(t-REIN)/Y.D,hoch=t<REIN?.3*(1-sst(.1,REIN,t)):c<4&&c%1>.62?.2*Math.sin(cl((c%1-.62)/.38,0,1)*PI):0,b=[m.x+Math.sin(y)*r,OBEN+.05+hoch,m.z+Math.cos(y)*r];
    const ey=m.yaw+f*.5+.75,E=[m.x+Math.sin(ey)*.42,H.gy+1.62,m.z+Math.cos(ey)*.42];_v.set(E[0]-b[0],E[1]-b[1],E[2]-b[2]).normalize();const V=[_v.x,_v.y,_v.z];
    // Griffe zeigen zur Figur
    _w.set(m.x-b[0],0,m.z-b[2]);_w.addScaledVector(_v,-_w.dot(_v)).normalize();const X=new THREE.Vector3().crossVectors(_v,_w);_m.makeBasis(X,_v,_w);_q.setFromRotationMatrix(_m);legQ('stiel',b[0],b[1],b[2],_q,da);
    // Blatt: Spitze in Schwungrichtung, etwas nach innen
    leg('klinge',b[0],b[1],b[2],y+PI/2-PI/2+.22,0,0,da);
    const P=q=>[b[0]+V[0]*q*da,b[1]+V[1]*q*da,b[2]+V[2]*q*da];greif(H,1,...P(1.02),da);greif(H,-1,...P(1.86),da);
    if(c>=0&&c<4){const n=Math.floor(c);if(c%1>.12)einmal(Y,'s'+n,()=>laut('wisch'));if(c%1>.14&&c%1<.58&&Math.random()<dt*46){const y2=y+.45,x=m.x+Math.sin(y2)*r,z=m.z+Math.cos(y2)*r;wolke(x,OBEN+.3,z,2,Math.random()<.5?F.stroh:F.gold,.035,1.1,2,.8)}}}
   for(const p of Y.P)if(t>p.t){Y.zahl++;leg('stoppel',p.x,OBEN,p.z,p.ry,0,0,1-sst(e-.05,e+.4,t+(Y.nt||0)))}
   // Garbe: wächst vor der Figur, wird aufgehoben
   const g=sst(e-.52,e-.26,t);Y.gb=zieh(H,0,.8,.72);if(g>.01){const h=sst(e-.34,e-.06,t),p=zieh(H,0,mix(.82,.68,h),mix(.72,1.05,h));einmal(Y,'g',()=>{laut('rupf')});leg('garbe',p[0],p[1],p[2],m.yaw,.2*h,-.16*h,g*(1+.1*Math.sin(g*PI)));Y.arm=g;for(const q of[1,-1]){const a=vf(H,q*.17,mix(.9,.74,h));greif(H,q,a[0],p[1]-.05,a[1],g)}}},
  trag(Y,H,g){const p=zieh(H,0,.68,1.05);leg('garbe',p[0],p[1],p[2],H.m.yaw,.2,-.16,g);for(const q of[1,-1]){const a=vf(H,q*.17,.74);greif(H,q,a[0],p[1]-.05,a[1],Math.min(1,g*2))}}},

 /* MÖHREN: am Kraut packen, ruckeln, plopp, Erde fällt ab, in den Korb */
 moehre:{v:.9,plan(Y){halte(Y,3,.2,.84,()=>1);for(const h of Y.H){let n=0;for(const p of h.g.sort((a,b)=>Math.hypot(a.x-h.z.x,a.z-h.z.z)-Math.hypot(b.x-h.z.x,b.z-h.z.z)))p.t=p===h.z?h.t+Y.D*.5:h.t+Y.D*.5+.05+.4*Y.D*(n++/h.g.length)}},
  u:(Y,t)=>gang(Y,t,.66,1.1),dreh:Y=>.34*-Y.q,
  pflanze(Y,p,t){const d=t-p.t;if(d>=0)return;const h=p.haupt,v=h?.24:.12;if(d>-v){const a=(h?.2:.14)*sst(-v,-v*.4,d),r=Math.sin(d*62);kipp(p,'moehre1',Y.Q[0]*r+.001,Y.Q[1]*r,a*Math.abs(r),1,.03*sst(-v,0,d))}else pfl(p,'moehre1')},
  griff(Y,t){const h=halt(Y,t),c=(t-h.t)/Y.D;return{h,c,b:t<REIN?0:berg(-.1,.18,.5,.74,c)}},
  pose(Y,t,w,ov){const{h,c,b}=this.griff(Y,t),z=c>.24&&c<.5?Math.sin((t-h.t)*62):0,zug=berg(.24,.48,.5,.62,c),fr=berg(.52,.62,.78,.95,c);ov[TP]+=(.14+.86*b-.2*zug-.1*fr)*w;ov[HY]-=.15*b*w;ov[HZ]-=(.05*b+.06*zug)*w;ov[LLP]+=.42*b*w;ov[LRP]-=.34*b*w;ov[LLA]+=.12*w;ov[LRA]+=.12*w;ov[TR]+=.03*z*w;ov[NP]+=(-.34*b-.1*fr)*w;ov[NY]+=Y.q*-.18*fr*w;ov[TY]+=Y.q*-.16*b*w},
  nach(Y,H,t,dt){const{h,c,b}=this.griff(Y,t),q=Y.q,k=sst(.04,.24,t);this.korb(Y,H,k,b);
   const p=h.z,mm=[p.x,OBEN+.05,p.z];Y.zahl=0;
   for(const o of Y.P){const d=t-o.t;if(d<0)continue;leg('loch',o.x,OBEN-.0,o.z,o.ry,0,0,.85*sst(0,.05,d)*(1-sst(.5,.9,d)));
    einmal(Y,o.i,()=>{laut('plop');wolke(o.x,OBEN+.08,o.z,o.haupt?9:5,Math.random()<.5?F.erde:F.erd2,.06,1.25)});
    if(o.haupt)continue;const u=d/.46;if(u<1){const e=u*u*(3-2*u)*.4+u*.6,a=bogen([o.x,OBEN+.1,o.z],Y.kb,e,.62);leg('moehre',...a,o.ry+u*4,u*3.2,0,mix(1,.72,u))}else Y.zahl++}
   for(const g of Y.H){const d=(t-g.z.t)/Y.D,o=g.z;if(d<0)continue;if(d>.46){Y.zahl++;continue}   // die Möhre in der Hand: hoch, abschütteln, in den Korb
    const a=[o.x,OBEN+.06,o.z],v=zieh(H,q*.16,.78,1.32),e=sst(0,.16,d),f=sst(.24,.44,d),s=d>.12&&d<.3?Math.sin(d*70)*.16:0,x=mix(mix(a[0],v[0],e),Y.kb[0],f),y=mix(mix(a[1],v[1],e)+.16*Math.sin(e*PI),Y.kb[1]+.2,f)+.22*Math.sin(f*PI),z=mix(mix(a[2],v[2],e),Y.kb[2],f);
    leg('moehre',x,y,z,H.m.yaw+.6,.25*Math.sin(e*PI)+s*.5-.5*f,s,mix(1.05,.8,f));if(d<.3&&d>.1&&Math.random()<dt*40)inn().kruemel(x+rr(-.06,.06),y-rr(0,.3),z+rr(-.06,.06),rr(-.3,.3),0,rr(-.3,.3),rr(.03,.06),F.erd2,.5,0);greif(H,q,x,y+.17,z,1-sst(.38,.46,d))}
   if(c<.5&&t<p.t){const s=c>.24?Math.sin((t-h.t)*62)*.05:0;greif(H,q,p.x+Y.Q[0]*s,OBEN+.26+.05*sst(.24,.5,c),p.z+Y.Q[1]*s,sst(0,.18,c))}
   this.inhalt(Y,Y.zahl/Y.P.length)},
  korb(Y,H,g,b=0){const s=-Y.q,p=zieh(H,s*.62,mix(.12,.3,b),mix(1.0,.92,b));greif(H,s,...p,g);const h=hand(H,s),y=h[1]-.55*1.12;Y.k=[h[0],y,h[2]];Y.kb=[h[0],y+.42,h[2]];Y.kg=g;leg('korb',h[0],y,h[2],H.m.yaw+.35,0,0,1.12*g)},
  inhalt(Y,f){const n=Math.round(9*f);for(let i=0;i<n;i++){const a=i*2.4,q=.15*Math.sqrt(i/9);leg('moehre',Y.k[0]+Math.cos(a)*q,Y.k[1]+(.3+.03*(i%2))*Y.kg,Y.k[2]+Math.sin(a)*q,a,.55*Math.sin(i*2),.55*Math.cos(i*3),.74*Y.kg)}},
  trag(Y,H,g){this.korb(Y,H,g);this.inhalt(Y,1)}},

 /* KARTOFFELN: Gabel ansetzen, mit dem Fuß hineintreten, Griff herunterhebeln: die Erde bricht auf, die Staude kippt.
    Dann am Kraut packen, hochziehen und schütteln, die Knollen fallen ab und kullern weg. Zum Schluss alles in den Korb lesen */
 kartoffel:{v:.9,sek:5.75,plan(Y){halte(Y,3,1.2,1.12,()=>1);Y.ges=0;Y.H.forEach((h,i)=>{let n=0;const nb=h.g.filter(p=>p!==h.z).sort((a,b)=>Math.hypot(a.x-h.z.x,a.z-h.z.z)-Math.hypot(b.x-h.z.x,b.z-h.z.z));for(const p of h.g){const he=p===h.z;p.t=h.t+Y.D*(he?.4:.47+.3*(nb.indexOf(p)/nb.length));p.K=[];for(let q=0,m=he?8:4;q<m;q++){const a=p.i*1.7+q*TAU/m+.3,r=(he?.42:.34)+.18*zf(p.i*4+q);p.K.push({a,r,s:.86+.36*zf(p.i*3+q*5),los:he?(q<3?p.t+Y.D*(.05+.04*q):h.t+Y.D*(.62+.036*(q-3))):p.t+.04+.075*q,hang:he&&q>2?q-3:-1})}Y.ges+=p.K.length}});
   const e=Y.R[Y.R.length-1][0].u;Y.ke=ort(Y,e+.42,Y.v0-.05);Y.ue=e-.45;let n=0;const L=Y.P.flatMap(p=>p.K.map(k=>{k.x=p.x+Math.cos(k.a)*(k.r+.16);k.z=p.z+Math.sin(k.a)*(k.r+.16);return k})).sort((a,b)=>Math.hypot(a.x-Y.ke[0],a.z-Y.ke[1])-Math.hypot(b.x-Y.ke[0],b.z-Y.ke[1]));for(const q of L)q.t=Y.sek-1.0+.66*(n++/L.length)},
  // c läuft an jedem Halt von 0 bis 1
  stich(Y,t){const h=halt(Y,t),c=t<REIN?-.1:(t-h.t)/Y.D,E=sst(Y.sek-1.2,Y.sek-1.0,t),l=1-E;return{h,c,E,hoch:(t<REIN?1:sst(.9,1.02,c)+1-sst(.02,.1,c)),ein:.5*sst(.03,.1,c)+.5*sst(.2,.27,c),fuss:berg(.1,.19,.27,.35,c)*l,tritt:berg(.2,.26,.3,.38,c)*l,heb:berg(.36,.5,.6,.86,c)*l,greif:berg(.44,.55,.58,.68,c)*l,sch:berg(.6,.64,.76,.82,c)*l,wurf:berg(.76,.84,.88,.98,c)*l}},
  u(Y,t){const q=this.stich(Y,t);return mix(gang(Y,t,.88,1.06)+.3*q.fuss-.1*q.heb*(1-q.greif)+.22*q.greif,Y.ue,q.E)},dreh:Y=>.34*-Y.q,
  pflanze(Y,p,t){if(t<p.t){const h=p.haupt,r=h?this.stich(Y,t).tritt*(t>h.t?1:0):0;pfl(p,'kartoffel1',.03*r*Math.sin(t*60),0,1,1+.03*r*Math.sin(t*47))}},
  pose(Y,t,w,ov){const q=this.stich(Y,t),{c,E}=q,l=1-E,s=Y.q,LV=s>0?LRP:LLP,LH=s>0?LLP:LRP,b=E*(1-sst(Y.sek-.14,Y.sek,t)),k=Math.sin((t-Y.sek)*17)*b,aus=berg(-.08,.0,.03,.1,c)*l,z=Math.sin(t*44)*q.sch;
   ov[TP]+=((.14-.16*aus+.2*berg(.03,.1,.14,.2,c)*l+.16*q.tritt-.2*q.heb*(1-q.greif)+.62*q.greif-.12*q.sch)*l+.92*b)*w;ov[HY]+=((.05*aus+.05*q.fuss-.1*q.tritt-.09*q.heb*(1-q.greif)-.12*q.greif+.012*z)*l-.17*b)*w;ov[HZ]+=(.05*q.fuss-.07*q.heb*(1-q.greif))*w;
   ov[LV]+=((1.02*q.fuss-.34*q.tritt)+.3*q.greif-.1*q.heb)*w-.34*b*w;ov[LH]+=(-.2*q.fuss-.26*q.greif+.24*q.heb*(1-q.greif))*w+.42*b*w;ov[LLA]+=.12*w;ov[LRA]+=.12*w;
   ov[TY]+=(.16*k+s*(-.1*q.greif-.05*z-.5*q.wurf))*w;ov[TR]+=(.05*k+s*.05*z)*w;ov[NP]-=(.1*q.heb+.3*q.greif+.3*b+.05*q.sch)*w;ov[NY]+=s*(.12*q.sch-.25*q.wurf)*w},
  nach(Y,H,t,dt){const q=this.stich(Y,t),{h,c,E,ein,heb,hoch}=q,m=H.m,s=Y.q,g=sst(.04,.22,t)*(1-sst(Y.sek-1.24,Y.sek-1.08,t)),p=h.z,GS=.76;
   // Gabel: steckt vor der Staude, der Griff kippt zur Figur
   if(!h.f){const y=Y.yaw+this.dreh(Y),v=ort(Y,h.u,Y.v0),fx=p.x-v[0],fz=p.z-v[1],l=Math.hypot(fx,fz)||1;h.f=[fx/l,fz/l,l]}
   const[ux,uz]=h.f,E0=[p.x-ux*.3-uz*0,p.z-uz*.3];if(g>.01){const n=vf(H,s*.08,.62),tr=cl(hoch,0,1),bx=mix(E0[0],n[0],tr*(t<REIN||c>.5?1:.25)),bz=mix(E0[1],n[1],tr*(t<REIN||c>.5?1:.25)),w=-.3-.36*heb-.06*tr,y=OBEN+.44*GS*(1-ein)*(1-tr)+tr*.4-.03*heb,wa=.02*Math.sin(t*60)*q.tritt;
    leg('gabel',bx,y,bz,Math.atan2(ux,uz),w,wa,GS*g);const G=v=>[bx+ux*Math.sin(w)*v*GS,y+Math.cos(w)*v*GS,bz+uz*Math.sin(w)*v*GS],r=[-Math.cos(m.yaw),Math.sin(m.yaw)],A=G(1.43),B=G(1.0),frei=1-Math.max(sst(.42,.5,c)*(1-sst(.86,.97,c)),0);
    greif(H,-s,A[0]-r[0]*s*.07,A[1],A[2]-r[1]*s*.07,g);greif(H,s,...B,g*frei);
    if(t>REIN&&c>.06)einmal(Y,'e'+Y.H.indexOf(h),()=>{laut('schaufel');wolke(E0[0],OBEN+.05,E0[1],4,F.erde,.05,.7)});if(t>REIN&&c>.24)einmal(Y,'f'+Y.H.indexOf(h),()=>{laut('klopf');wolke(E0[0],OBEN+.05,E0[1],7,F.erd2,.055,.9)})}
   const kg=sst(.06,.26,t);Y.k=[Y.ke[0],OBEN-.03,Y.ke[1]];const ru=Y.rk!=null?Math.exp(-(t-Y.rk)*9)*Math.sin((t-Y.rk)*34):0;leg('spankorb',...Y.k,Y.yaw,.05*ru,.04*ru,1.1*kg,1.1*kg*(1-.05*ru));Y.kg=kg;Y.zahl=0;
   for(const o of Y.P){const d=t-o.t;if(d<0)continue;const he=!!o.haupt,a=sst(0,he?.2:.12,d),weg=1-sst(Y.sek-.4,Y.sek,t);
    // aufgebrochene Erde: Schollen heben sich im Kreis, kippen nach außen und fallen um das Loch herum
    if(d<.26){const v=1-sst(0,.26,d);leg('huegel',o.x,OBEN-.03*(1-v),o.z,o.ry,0,0,o.s*(1+.1*(1-v)),o.s*v)}
    leg('loch',o.x,OBEN,o.z,o.ry,0,0,(he?1.55:1.25)*sst(.08,.3,d)*weg);const nS=he?8:5;for(let i=0;i<nS;i++){const an=o.ry+i*TAU/nS,f=cl((d-.012*i)/(he?.5:.4),0,1);if(f>=1&&weg<.02)continue;const r=mix(.1,he?.44:.36,sst(.1,.95,f)),y=OBEN+.03+(he?.2:.24)*Math.sin(Math.min(1,f*1.05)*PI)*(.7+.5*zf(i+o.i)),k=(he?.95:.7)*(.75+.4*zf(i*3+o.i))*sst(0,.12,f)*mix(1,.62,sst(.6,1,f))*(1-sst(1,1.6,d))*weg;leg('scholle',o.x+Math.cos(an)*r,y,o.z+Math.sin(an)*r,-an,0,-f*(1.7+zf(i)),k)}
    einmal(Y,o.i,()=>{laut(he?'rupf':'plop');wolke(o.x,OBEN+.1,o.z,he?14:5,o.i%2?F.erde:F.erd2,.07,he?1.3:.95)});
    // Staude
    let W=null;if(he){const q0=d/Y.D+.4,k1=sst(.5,.6,q0),zi=Math.sin(t*44),sch=berg(.6,.64,.76,.8,q0),wf=cl((q0-.8)/.24,0,1);if(q0<1.3){const v=zieh(H,s*.24,.78,1.08),j=.03*Math.sin(t*52)*(1-k1)*(1-sst(.3,.5,d));let x=mix(o.x,v[0],k1),y=mix(OBEN+.17*a,v[1]+.05*zi*sch,k1),z=mix(o.z,v[2],k1),kw=mix(.42*a,.1+.14*zi*sch,k1)+j,sz=1;
      if(wf>0){const z1=zieh(H,s*1.55,-.25,.12),b=bogen([Y.w0?Y.w0[0]:x,Y.w0?Y.w0[1]:y,Y.w0?Y.w0[2]:z],Y.w1||z1,wf,.55);[x,y,z]=b;kw=.1+2.4*wf;sz=mix(1,.8,wf)*(1-sst(1.12,1.3,q0))}else{Y.w0=[x,y,z];Y.w1=[...ort(Y,h.u-.55,Y.v0+(s*0+1)*1.0)];Y.w1=[Y.w1[0],OBEN+.12,Y.w1[1]]}
      _q.setFromAxisAngle(_v.set(uz,0,-ux).normalize(),kw).multiply(_q2.setFromAxisAngle(_o,o.ry));W={x,y,z,Q:_q.clone(),k1};legQ('kraut',x,y,z,W.Q,o.s*sz);legQ('wurzel',x,y,z,W.Q,o.s*sz*sst(.02,.2,d));
      greif(H,s,x,y+.13,z,berg(.43,.54,.8,.84,q0));if(sch>.3){einmal(Y,'r'+o.i,()=>laut('rupf'));if(Math.random()<dt*46)inn().kruemel(x+rr(-.15,.15),y-rr(.0,.1),z+rr(-.15,.15),rr(-.4,.4),rr(-.2,.3),rr(-.4,.4),rr(.03,.065),Math.random()<.5?F.erde:F.erd2,.55,0)}}}
    else{const y=Y.yaw+(o.v>Y.v0?-1:1)*Y.q*1.2,f=Math.pow(cl(d/.42,0,1),1.8),g2=1-sst(1.0,1.5,d);if(g2>.02){_q.setFromAxisAngle(_v.set(Math.cos(y),0,-Math.sin(y)),1.32*f-.07*Math.sin(cl((d-.42)/.25,0,1)*PI)).multiply(_q2.setFromAxisAngle(_o,o.ry));legQ('kraut',o.x+Math.sin(y)*.12*f,OBEN+.12*Math.sin(f*PI)+.02,o.z+Math.cos(y)*.12*f,_q,o.s*g2)}}
    // Knollen: brechen aus der Erde oder fallen von der Wurzel, hüpfen einmal und kullern aus
    o.K.forEach((k,i)=>{const e=t-k.los,z=t-k.t,S=k.s*1.12,G=OBEN+.085*k.s;if(z>.3){Y.zahl++;return}let x,y,zz,rol=0,sc=S;
     if(e<0){if(!W||k.hang<0)return;const an=k.hang*1.26,L=_v.set(Math.cos(an)*.13,-.13-.05*(k.hang%2),Math.sin(an)*.13).applyQuaternion(W.Q);leg('knolle',W.x+L.x,W.y+L.y,W.z+L.z,an,.5,1.2+.3*Math.sin(t*44+i),S*sst(.02,.16,d));k.p=[W.x+L.x,W.y+L.y,W.z+L.z];return}
     const st=k.p||[o.x+Math.cos(k.a)*.08,G-.12,o.z+Math.sin(k.a)*.08],fl=k.p?Math.sqrt(Math.max(.05,2*(st[1]-G)/9)):.34,u=cl(e/fl,0,1),r=cl((e-fl)/.75,0,1),ro=1-(1-r)*(1-r),X=o.x+Math.cos(k.a)*k.r,Z=o.z+Math.sin(k.a)*k.r;
     x=mix(st[0],X,u)+Math.cos(k.a)*.16*ro;zz=mix(st[2],Z,u)+Math.sin(k.a)*.16*ro;y=k.p?mix(st[1],G,u*u):mix(st[1],G,u)+(.2+.16*zf(i+o.i))*4*u*(1-u);if(u>=1){const b=e-fl;y+=.075*Math.abs(Math.sin(cl(b/.2,0,1)*PI))+.028*Math.abs(Math.sin(cl((b-.2)/.13,0,1)*PI))}
     rol=(u*.6*k.r+.16*ro)/.1;if(z>0){const f=z/.3,b=bogen([x,y,zz],[Y.k[0]+Math.cos(k.a)*.14,Y.k[1]+.4,Y.k[2]+Math.sin(k.a)*.14],f*f*.35+f*.65,.34);{/* im Bogen an der Figur vorbei */const lx=Y.k[0]-x,lz=Y.k[2]-zz,l=Math.hypot(lx,lz)||1,ab=((H.m.x-x)*lz-(H.m.z-zz)*lx)/l,no=(.85-Math.abs(ab))*Math.sin(f*PI);if(no>0&&l>.8){const v=(ab>0?-1:1)*no/l;b[0]+=lz*v;b[2]-=lx*v}}if(f>.85)Y.rk=t;leg('knolle',...b,k.a+f*4,f*4,0,S)}
     else leg('knolle',x,y,zz,-k.a,0,-rol,sc)})}
   // auflesen: beide Hände schaufeln abwechselnd in den Korb
   if(E>.01){const b=E*(1-sst(Y.sek-.12,Y.sek+.05,t));for(const v of[1,-1]){const k=.5+.5*Math.sin((t-Y.sek)*17+(v>0?0:PI)),f=vf(H,v*mix(.6,.26,k),mix(.7,.92,k));greif(H,v,f[0],OBEN+mix(.1,.5,k)+.12*Math.sin(k*PI),f[1],b)}for(const[i,x]of[.95,.72,.5].entries())if(t>Y.sek-x)einmal(Y,'k'+i,()=>laut('plop'))}
   this.inhalt(Y,Y.zahl/Y.ges)},
  inhalt(Y,f){const n=Math.round(17*f);for(let i=0;i<n;i++){const o=i>11,a=i*2.4,q=o?.16*Math.sqrt((i-11)/6):.29*Math.sqrt((i+.6)/12);leg('knolle',Y.k[0]+Math.cos(a)*q*Y.kg,Y.k[1]+(o?.45:.34)*Y.kg,Y.k[2]+Math.sin(a)*q*Y.kg,a,.3*Math.sin(i),.2,1.12*Y.kg)}},
  trag(Y,H,g,t){const e=sst(0,.3,t),p=zieh(H,0,.62,.62);Y.k=[mix(Y.k0?Y.k0[0]:p[0],p[0],e),mix(OBEN-.03,p[1],e),mix(Y.k0?Y.k0[1]:p[2],p[2],e)];Y.kg=g;leg('spankorb',...Y.k,H.m.yaw,0,0,1.1*g);this.inhalt(Y,1);for(const q of[1,-1]){const c=Math.cos(H.m.yaw)*-.46*q,s=Math.sin(H.m.yaw)*.46*q;greif(H,q,Y.k[0]+c*g,Y.k[1]+.4*g,Y.k[2]+s*g,Math.min(1,g*2))}}},

 /* GRÜNKOHL: Drei Züge mit dem Messer, von unten nach oben. Jedes Blatt fällt da ab, wo es sitzt, und kommt in die andere Hand; der Strunk mit dem
    jungen Schopf bleibt stehen. Dann das Bündel zusammendrücken, ausholen und in die Kiste am Ende des Beets werfen */
 gruenkohl:{v:.9,sek:5.3,BL:null,plan(Y){halte(Y,3,.62,.92,()=>1);const L=this.BL||(this.BL=KOHL.LISTE.filter(q=>q.art==='A'||q.art==='B').sort((a,b)=>a.y-b.y));
    Y.H.forEach((h,i)=>{const nb=h.g.filter(p=>p!==h.z).sort((a,b)=>Math.hypot(a.x-h.z.x,a.z-h.z.z)-Math.hypot(b.x-h.z.x,b.z-h.z.z));for(const p of h.g){const he=p===h.z,r=nb.indexOf(p)/nb.length;p.h=h;p.t=h.t+Y.D*(he?.13:.2+.26*r);p.L=L.map((q,j)=>{const z=Math.min(2,j/L.length*3|0),n=L.length/3;return{q,los:he?h.t+Y.D*(.15+.135*z+.028*((j%n)/n-.5)):p.t+.022*j}});
      p.ab=he?h.t+Y.D*.86:h.t+Y.D*(.82+.26*r);p.fl=.46}});
    const e=Y.R[Y.R.length-1][0].u;Y.ke=ort(Y,e+.36,Y.v0-.05);Y.ue=e-.42},
  c(Y,t){const h=halt(Y,t),c=t<REIN?-.1:(t-h.t)/Y.D,E=sst(Y.sek-.56,Y.sek-.32,t);return{h,c,E,b:berg(-.02,.1,.5,.62,c),drueck:berg(.54,.62,.66,.72,c),aus:berg(.67,.77,.79,.86,c),wurf:berg(.79,.87,.92,1.04,c)}},
  u(Y,t){return mix(gang(Y,t,.84,1.05),Y.ue,sst(Y.sek-.62,Y.sek-.34,t))},dreh:(Y,t)=>{const{c,E}=Y.A.c(Y,t);return-Y.q*.5*(1-sst(.6,.76,c)*(1-sst(.96,1.06,c)))*(1-E)},
  // Zug des Messers: welcher (0…2) und wo auf dem Bogen (−1 … 1)
  zug(c){for(let z=2;z>=0;z--)if(c>=.08+.135*z){const u=cl((c-.08-.135*z)/.135,0,1);return[z,(z%2?-1:1)*(1-2*sst(.18,.82,u)),u]}return[0,1,0]},
  pflanze(Y,p,t){const he=!!p.haupt;if(t<p.t)pfl(p,'gruenkohl1',he?.05*Math.sin(t*60)*sst(-.05,0,t-p.t):0,0)},
  pose(Y,t,w,ov){const q=this.c(Y,t),{c,E}=q,s=Y.q,l=1-E,[,x]=this.zug(c),b=q.b*l,k=E*(1-sst(Y.sek-.05,Y.sek+.1,t));
   ov[TP]+=((.12+.66*b+.1*q.drueck-.26*q.aus+.34*q.wurf)*l+.86*k)*w;ov[HY]+=((-.13*b-.06*q.aus+.05*q.wurf)*l-.16*k)*w;ov[HZ]+=(-.03*b-.05*q.aus+.06*q.wurf)*w;ov[TY]+=s*(-.2*b*x-.38*q.aus+.34*q.wurf)*l*w;ov[TR]+=s*(.04*b*x)*w;
   ov[LLP]+=(.32*b-.22*q.aus+.34*q.wurf+.34*k)*w;ov[LRP]+=(-.26*b+.26*q.aus-.3*q.wurf-.28*k)*w;ov[LLA]+=.12*w;ov[LRA]+=.12*w;ov[NP]-=(.3*b+.28*k+.1*q.aus)*w;ov[NY]+=s*(.1*b*x+.2*q.aus-.1*q.wurf)*w},
  // Lage eines Blatts an der Pflanze
  sitz(p,q,sc=1){_q.setFromAxisAngle(_o,p.ry);_v.set(KOHL.R0,q.y,0).applyAxisAngle(_o,0);_v.set(Math.cos(q.a)*KOHL.R0,q.y,Math.sin(q.a)*KOHL.R0).multiplyScalar(p.s).applyQuaternion(_q);const x=p.x+_v.x,y=OBEN+_v.y,z=p.z+_v.z;_q.multiply(_q2.setFromAxisAngle(_o,-q.a)).multiply(_q2.setFromAxisAngle(_u.set(1,0,0),-q.r));_u.set(0,-1,0);return[x,y,z,_q.clone(),p.s*q.s*sc]},
  nach(Y,H,t,dt){const q=this.c(Y,t),{h,c,E}=q,s=Y.q,p=h.z,m=H.m,sea=K.SEA,n=k=>k+'_'+sea,g=sst(.04,.24,t)*(1-sst(Y.sek-.62,Y.sek-.48,t)),kg=sst(.06,.28,t);
   // Kiste am Ende des Beets, federt bei jedem Treffer
   const ru=Y.rk!=null?Math.exp(-(t-Y.rk)*8)*Math.sin((t-Y.rk)*30):0;Y.k=[Y.ke[0],OBEN-.03,Y.ke[1]];Y.kry=Y.yaw;Y.kg=kg;leg('kiste',...Y.k,Y.kry,.05*ru,0,1.12*kg,1.12*kg*(1-.07*ru));
   // Messerhand: zieht im Bogen um den Strunk
   const[z,x]=this.zug(c),b=berg(-.02,.09,.5,.6,c)*(1-E),ya=Math.atan2(m.x-p.x,m.z-p.z)+s*(.25+.95*x),r=.24,Z=[p.x+Math.sin(ya)*r,OBEN+(.2+.13*z)*p.s,p.z+Math.cos(ya)*r];
   // freie Hand: sammelt das Bündel dicht neben der Pflanze, hebt es hoch, holt aus und wirft
   const nah=zieh(H,-s*.3,.72,.74),hoch=zieh(H,s*.04,.56,1.3),aus=zieh(H,-s*.06,.5,.78),vor=zieh(H,s*.02,.8,1.62);let B=nah.map((v,i)=>mix(v,hoch[i],sst(.5,.62,c)));B=B.map((v,i)=>mix(v,aus[i],sst(.66,.77,c)));B=B.map((v,i)=>mix(v,vor[i],sst(.78,.86,c)));
   const ruh=zieh(H,s*.5,.4,.92+.02*Math.sin(t*8)),anB=[B[0],B[1]-.05,B[2]],w1=berg(.52,.6,.86,.96,c);let X=ruh.map((v,i)=>mix(v,Z[i],b));const qs=vf(H,s*.13,0);X=X.map((v,i)=>mix(v,anB[i]+[(qs[0]-m.x),0,(qs[1]-m.z)][i],w1));
   greif(H,s,...X,g);greif(H,-s,B[0],B[1]-.03,B[2],g*sst(-.05,.12,c+(t<REIN?0:.1))*(1-sst(.92,1.0,c)));
   {const hd=hand(H,s),ky=b>.5?ya+PI-s*(z%2?-1:1)*.9:m.yaw+s*.2;_e.set(mix(-.45,1.5,b),ky,0,'YXZ');legQ('messer',hd[0],hd[1]+.02,hd[2],_q.setFromEuler(_e),1.15*g*(1-.0*w1))}
   if(t>REIN&&c<.5)einmal(Y,'z'+Y.H.indexOf(h)+z,()=>laut('schnipp'));
   Y.zahl=0;for(const o of Y.P){const d=t-o.t;if(d<0)continue;const he=!!o.haupt;
    // Strunk mit Schopf: wippt nach jedem Schnitt
    let wi_=0;if(he)for(const l of o.L)if(t>l.los)wi_=Math.max(wi_,Math.exp(-(t-l.los)*9));else;else wi_=Math.exp(-d*5);const kw=.09*wi_*Math.sin(t*46);_q.setFromAxisAngle(_v.set(Y.Q[1],0,-Y.Q[0]),kw).multiply(_q2.setFromAxisAngle(_o,o.ry));legQ(n('kohlkopf'),o.x,OBEN,o.z,_q,o.s);
    let da=0;const oh=[o.x,OBEN+.74,o.z],ziel=he?B:oh,fl=he?.17:.3;for(const l of o.L){const e=t-l.los,[x0,y0,z0,Q,sz]=this.sitz(o,l.q);const k='kohl'+l.q.art;if(e<0){legQ(n(k),x0,y0,z0,Q,sz);continue}const u=e/fl;if(u>=1){da++;continue}if(!l.da){l.da=1;if(Math.random()<(he?.9:.3))inn().kruemel(x0,y0,z0,rr(-.5,.5),rr(.5,1.2),rr(-.5,.5),rr(.03,.05),Math.random()<.5?F.gr:F.gr2,.7,2)}
      // abgeschnitten: sackt kurz ab, dann hinüber ins Bündel, richtet sich dabei auf
      const f=u*u*(3-2*u);_q2.setFromAxisAngle(_o,-l.q.a).multiply(_q.setFromAxisAngle(_v.set(0,0,1),.9));Q.slerp(_q2,f*.8);legQ(n(k),mix(x0,ziel[0],f),mix(y0,ziel[1]-.12,f)-.05*Math.sin(u*PI),mix(z0,ziel[2],f),Q,sz*mix(1,.72,f))}
    // Bündel: wächst mit den Blättern, fliegt in die Kiste
    const fr=da/o.L.length,ew=t-o.ab;if(fr>0&&ew<o.fl){let bx=ziel[0],by=ziel[1],bz=ziel[2],k=(.42+.58*fr)*(he?1.02:.86),kx=he?.35:0,dr=m.yaw;if(he){k*=1-.16*q.drueck;kx=mix(.45,.15,sst(.5,.62,c))-.7*q.aus}else{by-=.12*(1-sst(0,1,fr));const a=o.ab-t;by+=.05*Math.sin(t*5+o.i)-.12*berg(-.16,-.04,-.02,.0,-a)}
      if(ew>0){const u=ew/o.fl,A=he?(Y.H.w===h.t?Y.H.b:(Y.H.w=h.t,Y.H.b=[...B])):[bx,by,bz],j=o.i%4,E1=[Y.k[0]+Y.T[0]*(-.14+.09*j),Y.k[1]+.42,Y.k[2]+Y.T[1]*(-.14+.09*j)],P=bogen(A,E1,u,.35+.13*Math.hypot(A[0]-E1[0],A[2]-E1[2]));[bx,by,bz]=P;kx=.15+1.5*u*u;dr=Y.yaw+u*2.4;k*=mix(1,.82,u);if(he)einmal(Y,'w'+o.i,()=>laut('wisch'));if(u>.9)einmal(Y,'l'+o.i,()=>{Y.rk=t;if(he||o.i%3===0)laut('tipp');wolke(E1[0],E1[1],E1[2],3,F.gr2,.035,.8,2,.5)})}
      _e.set(kx,dr,he?-s*.2*(1-sst(.5,.62,c)):0,'YXZ');legQ(n('bund'),bx,by,bz,_q.setFromEuler(_e),k)}else if(ew>=o.fl)Y.zahl++;
    if(he&&c>.6)einmal(Y,'d'+o.i,()=>{laut('rupf');wolke(B[0],B[1],B[2],5,F.stroh,.03,.8,2,.5)})}
   if(E>.01)for(const v of[1,-1]){const f=this.henkel(Y,v,1);greif(H,v,...f,E)}
   this.inhalt(Y,Y.zahl/Y.P.length)},
  henkel(Y,v,g){const c=Math.cos(Y.kry),s=Math.sin(Y.kry);return[Y.k[0]-c*.4*v*g,Y.k[1]+.2*g,Y.k[2]+s*.4*v*g]},
  inhalt(Y,f){const N=9,n=Math.round(N*f),c=Math.cos(Y.kry),s=Math.sin(Y.kry);for(let i=0;i<n;i++){const o=i>5,x=(o?-.13+(i-6)*.13:-.23+(i%3)*.23)*Y.kg,z=(o?.02:(i<3?-.1:.1))*Y.kg,v=i%2?1:-1;_e.set(o?.5*v:.32*(i<3?-1:1),Y.kry+i*1.1,.3*v*(i%3-1),'YXZ');legQ('bund_'+K.SEA,Y.k[0]+x*c+z*s,Y.k[1]+(o?.36:.27)*Y.kg,Y.k[2]-x*s+z*c,_q.setFromEuler(_e),.66*Y.kg)}},
  trag(Y,H,g,t){const e=sst(0,.3,t),p=zieh(H,0,.66,.72);Y.k=[mix(Y.k0?Y.k0[0]:p[0],p[0],e),mix(OBEN-.03,p[1],e),mix(Y.k0?Y.k0[1]:p[2],p[2],e)];Y.kry+=wi(H.m.yaw-Y.kry)*.25;Y.kg=g;leg('kiste',...Y.k,Y.kry,0,0,1.12*g);this.inhalt(Y,1);for(const v of[1,-1])greif(H,v,...this.henkel(Y,v,g),Math.min(1,g*2))}},

 /* MAIS: Kolben abdrehen, mit der anderen Hand die Blätter aufziehen, über die Schulter in die Kiepe. Die Hände wechseln sich ab */
 mais:{v:.9,plan(Y){halte(Y,5,.3,.62,i=>i%2?-1:1);Y.H.forEach((h,i)=>{for(const p of h.g){const d=Math.hypot(p.x-h.z.x,p.z-h.z.z);p.t=h.t+Y.D*.42+(p===h.z?0:.06+.09*d);p.fall=p.t+.16;p.n=2}})},
  u:(Y,t)=>gang(Y,t,.46,1.06),dreh:(Y,t)=>{const h=halt(Y,t);return(h.s>0?-1:1)*Y.q*.26},
  // Höhe und Ort des Kolbens, der zur Figur zeigt
  kolb(Y,p,i=0){const a=i?3.75:.55,u=i?.52:.36,y=1.62*u*p.s,r=.16*p.s,b=-p.ry+a;return[p.x+Math.cos(b)*r,OBEN+y,p.z+Math.sin(b)*r,-b]},
  pflanze(Y,p,t){const d=t-p.t;if(d<0){const e=p.haupt?sst(-.2,-.02,d):0;pfl(p,'mais1',.05*Math.sin(d*50)*e,.05*Math.cos(d*43)*e)}},
  pose(Y,t,w,ov){const h=halt(Y,t),c=t<REIN?-.2:(t-h.t)/Y.D,q=h.s*Y.q,g=berg(-.1,.2,.42,.62,c),wu=berg(.72,.86,.95,1.15,c);ov[TP]+=(.12+.22*g-.1*wu)*w;ov[TY]+=-q*(.34*g)*w;ov[TR]+=q*.08*g*w;ov[HY]-=(.03+.05*berg(.2,.36,.4,.55,c))*w;ov[NY]-=q*.2*g*w;ov[NP]-=.05*w;ov[LLP]+=.16*g*w;ov[LRP]-=.14*g*w;ov[LLA]+=.12*w;ov[LRA]+=.12*w},
  nach(Y,H,t,dt){const g=sst(.02,.22,t);this.kiepe(Y,H,g);Y.zahl=0;let ges=0;const q0=Y.q;
   for(const p of Y.P){const d=t-p.t;ges+=2;if(d<0)continue;
    // Halm ohne Kolben: wippt zurück, kippt zur Seite und verschwindet
    const f=t-p.fall,k=f>0?1.35*Math.pow(cl(f/.4,0,1),2):.14*Math.sin(cl(d/.16,0,1)*PI)*-1,y=Y.yaw+(p.v>Y.v0?-1:1)*Y.q*1.15,s=p.s*(1-sst(.3,.62,f));if(s>.02){_v.set(Math.cos(y),0,-Math.sin(y));_q.setFromAxisAngle(_v,k).multiply(_q2.setFromAxisAngle(_o,p.ry));legQ('halm',p.x,OBEN-.1*sst(.3,.6,f),p.z,_q,s)}
    einmal(Y,p.i,()=>{laut(p.haupt?'klopf':'tipp');wolke(p.x,OBEN+.75,p.z,p.haupt?7:4,p.i%2?F.huelle:F.gold,.04,1,2,.6)});if(f>.3)einmal(Y,'f'+p.i,()=>wolke(p.x,OBEN+.05,p.z,3,F.erd2,.05,.7));
    for(let i=p.haupt?1:0;i<2;i++){const u=(d-.05*i)/.46;if(u<0)continue;if(u>=1){Y.zahl++;continue}const a=this.kolb(Y,p,i),b=bogen(a,Y.kb,u,.75);this.zeig(b[0],b[1],b[2],a[3]+u*5,u*6.2,0,mix(1,.8,u),.35+.4*u)}}
   // die Kolben in den Händen (zwei Halte überlappen sich)
   Y.H.forEach((h,i)=>{const c=(t-h.t)/Y.D,q=h.s*q0,p=h.z,a=this.kolb(Y,p,0);if(c<-.12||t<.12)return;if(c>1.36){Y.zahl++;return}
    if(c<.42){const tw=sst(.2,.42,c);greif(H,q,a[0],a[1]+.02-.08*tw,a[2],sst(-.12,.18,c));return}
    const v=zieh(H,q*.12,.62,1.22),e=sst(.42,.6,c),f=sst(.86,1.3,c),sch=H.B.torso.matrixWorld,o=_w.set(q>0?-.3:.3,.62,.02).applyMatrix4(sch).toArray();let x=mix(a[0],v[0],e),y=mix(a[1],v[1],e),z=mix(a[2],v[2],e);const auf=sst(.6,.86,c);
    if(f>0){const B=Y.kb,k=1-f;x=k*k*v[0]+2*k*f*(o[0])+f*f*B[0];y=k*k*v[1]+2*k*f*(o[1]+.95)+f*f*B[1];z=k*k*v[2]+2*k*f*(o[2])+f*f*B[2]}
    this.zeig(x,y-.1,z,H.m.yaw+q*.5+tw0(c),.35-1.9*f,-q*.35*(1-f),1.08,.08+.92*auf);if(c>.6&&c<.86&&Math.random()<dt*26)wolke(x,y+.15,z,1,F.huelle,.04,.7,2,.6);
    greif(H,q,x,y-.08,z,1-sst(1.0,1.2,c));const li=berg(.5,.62,.8,.95,c);if(li>.01){const l=vf(H,-q*mix(.05,.24,auf),.66);greif(H,-q,l[0],y+mix(.36,.02,auf),l[1],li)}});
   this.inhalt(Y,Y.zahl/ges)},
  // Kolben mit vier Hüllblättern; auf = 0 geschlossen … 1 aufgezogen
  zeig(x,y,z,ry,rx,rz,s,auf){_q.setFromEuler(_e.set(rx,ry,rz,'YXZ'));const Q=_q.clone();legQ('kolben',x,y,z,Q,s);for(let i=0;i<4;i++){const a=i*PI/2+.4,w=-.04+auf*(i%2?1.5:1.9);_q2.setFromAxisAngle(_o,a);const T=Q.clone().multiply(_q2),R=new THREE.Quaternion().setFromAxisAngle(_v.set(1,0,0),w);_v.set(0,-.02,.055*s).applyQuaternion(T);legQ('huelle',x+_v.x,y+_v.y,z+_v.z,T.multiply(R),s*(1-.12*auf))}},
  kiepe(Y,H,g){H.B.torso.getWorldQuaternion(_q);const Q=_q.clone(),s=1.14*g;_v.set(0,-.06,-.43);H.B.torso.localToWorld(_v);const o=_v.toArray();Y.kq=Q;Y.k=o;Y.kg=g;legQ('kiepe',o[0],o[1],o[2],Q,s);_v.set(0,.86*s,0).applyQuaternion(Q);Y.kb=[o[0]+_v.x,o[1]+_v.y,o[2]+_v.z]},
  inhalt(Y,f){const n=Math.round(10*f);for(let i=0;i<n;i++){const a=i*2.4,q=.19*Math.sqrt(i/10);_v.set(Math.cos(a)*q,.56+.05*(i%3),Math.sin(a)*q).multiplyScalar(1.14*Y.kg).applyQuaternion(Y.kq);_q2.setFromEuler(_e.set(.35*Math.sin(a),a,-.35*Math.cos(a)));legQ('kolben',Y.k[0]+_v.x,Y.k[1]+_v.y,Y.k[2]+_v.z,Y.kq.clone().multiply(_q2),.92*Y.kg)}},
  trag(Y,H,g){this.kiepe(Y,H,g);this.inhalt(Y,1)}}};
 const tw0=c=>2.6*sst(.3,.5,c);

 /* ---------- FIGUR ---------- */
 function pose(H,t0,w,on,bt,ov){const Y=S;if(!Y)return;const t=Y.t,A=Y.A,m=H.m,e=sst(0,REIN,t),hup=Math.sin(cl(t/REIN,0,1)*PI),z=ort(Y,A.u(Y,t),Y.v0),x=mix(Y.von[0],z[0],e),zz=mix(Y.von[1],z[1],e),v=Math.hypot(x-m.x,zz-m.z);m.x=x;m.z=zz;
  A.pose(Y,t,sst(.12,REIN,t),ov);ov[HY]+=.3*hup;ov[LLP]+=.5*hup;ov[LRP]-=.35*hup;
  if(t>REIN){Y.ph+=v*3.4;Y.geh=mix(Y.geh||0,cl(v*26,0,1),.35);const s=Math.sin(Y.ph)*.5*Y.geh;ov[LLP]+=s;ov[LRP]-=s;ov[HY]+=.03*Math.abs(Math.cos(Y.ph))*Y.geh}
  const ya=Y.yaw+A.dreh(Y,t)*sst(.1,REIN+.1,t);I.AV.faceYaw=m.tyaw=ya;m.yaw+=wi(ya-m.yaw)*.12}
 // So hoch steht man an dieser Stelle des Beets; über die Bretter wird gestiegen
 function hoch(x,z){const B=BEET;if(!B)return 0;const dx=x-B.x,dz=z-B.z,d=Math.min(B.hl-Math.abs(dx*B.T[0]+dz*B.T[1]),B.hb-Math.abs(dx*B.Q[0]+dz*B.Q[1]));return BODEN*sst(-.3,.05,d)+.12*berg(-.35,0,.05,.4,d)}
 function nach(H,dt){if(!S&&!R&&!BEET)return;const h=hoch(H.m.x,H.m.z);if(h>0){H.gy+=h;H.grp.position.y=H.gy}
  if(!S&&!R){return}leer();if(I.wohnt()||!H.grp.visible){R=null;voll();return}H.grp.updateMatrixWorld(true);
  if(S&&I.AV.anim==='szene'){S.tn=Math.min(S.t,S.sek);S.A.nach(S,H,S.tn,dt);S.t+=dt}
  else if(R){R.t+=dt;const Y=R.Y;if(I.AV.anim||TUN.szene||R.t>1.5)R.g-=dt*5;if(R.g<=0){R=null;voll();return}Y.nt=R.t;const g=sst(0,1,R.g);if(R.gut)Y.A.trag(Y,H,g,R.t);
   // was im Beet zurückbleibt, verschwindet sacht
   if(R.t<.42&&R.gut){const f=1-sst(.02,.4,R.t);if(Y.k_)for(const p of Y.P)leg(Y.k_,p.x,OBEN-.05*(1-f),p.z,p.ry,0,0,(Y.k_==='stoppel'?1:p.s)*f)}}
  voll()}
 function ende(gut){const Y=S;if(!Y)return;S=null;Y.k_=Y.wn?null:{gruenkohl:'kohlkopf_'+K.SEA,weizen:'stoppel'}[Y.k];Y.k0=Y.ke&&[Y.k[0],Y.k[2]];if(!gut)Y.aus=1;R={Y,t:0,g:gut?1:.01,gut};K.wach(600)}
 function weg(){S=null;R=null;leer();voll()}
 function update(dt){if(!K)return;const A=inn().AV;if(!A.H)return;const m=A.H.m;
  if(S){const q=GAME.queue,da=!!(q&&q.includes(S.j)&&!S.j.cancel)&&GAME.objects().some(o=>o.id===S.id);if(!da&&!S.j.booked)ende(false);else if(A.anim!=='szene'&&(S.t>.1||S.j.booked||!da))ende(S.t>S.sek*.6)}
  if(BEET&&!(GAME.S&&GAME.S.obj[BEET.id]))BEET=null;
  if(BEET){const dx=m.x-BEET.x,dz=m.z-BEET.z,drin=m.area==='hof'&&Math.abs(dx*BEET.T[0]+dz*BEET.T[1])<BEET.hl+.35&&Math.abs(dx*BEET.Q[0]+dz*BEET.Q[1])<BEET.hb+.35;
   if(!drin){if(!S)BEET=null}else if(!S&&!A.anim&&!A.res&&!A.doRes&&!m.moving&&!I.wohnt()){   // fertig: wieder aus dem Beet hinaus, zur nächsten freien Seite
    if((BEET.w=(BEET.w||0)+dt)>.12){BEET.w=0;let b=null,bd=1e9;for(let i=0;i<20;i++){const a=i/20*TAU,s=Math.sin(a),c=Math.cos(a),r=Math.min((BEET.hl+.85)/Math.max(.01,Math.abs(s)),(BEET.hb+.85)/Math.max(.01,Math.abs(c))),x=BEET.x+BEET.T[0]*s*r+BEET.Q[0]*c*r,z=BEET.z+BEET.T[1]*s*r+BEET.Q[1]*c*r;if(WORLD.isBlocked('hof',x,z))continue;const d=Math.hypot(x-m.x,z-m.z);if(d<bd){bd=d;b=[x,z]}}if(b)I.moverGo(m,b[0],b[1],false)}}}}
 return{start,bild,pose,nach,update,weg,welt:k=>{K=k;if(!ART.welk)SORTEN.ernte({ART,TEILE,CAP,HY,HZ,TP,TY,TR,NP,NY,LLP,LRP,LLA,LRA,OBEN,REIN,berg,einmal,halte,gang,halt,zieh,vf,hand,greif,leg,legQ,pfl,kipp,ort,bogen,wolke,laut,F,rr,I:inn,K:()=>K,q0:new THREE.Quaternion(),e0:new THREE.Euler(),rot:new THREE.Color('#d8322f')})},get szene(){return S},laeuft:Y=>Y===S||!!(R&&R.Y===Y&&!Y.aus),_rest:()=>[!!S,!!R,!!BEET,Object.values(NZ).reduce((a,d)=>a+d.m.count,0)]}})();
