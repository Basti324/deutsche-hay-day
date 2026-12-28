/* ====== KALLE UND BENNO AM BRUNNEN ======
 Bastian, 28.12.2026: „Kalle und Benno sehen beim Brunnen nicht so aus, als würden sie den Brunnen reparieren … das muss komplett anders und besser werden, überleg dir was neues“
 Kalle mauert den Rand: Stein vom Stapel holen, auf die Lücke setzen, mit drei Schlägen festklopfen, weiter zum nächsten. Der Rand wächst wirklich Stein für Stein.
 Benno steht an der Winde und kurbelt den Schlamm aus dem Schacht: Kübel kommt hoch, kippt in die Holzrinne, der Matsch rutscht auf den Haufen, Kübel wieder runter.
 chars.js ruft start() beim Baubeginn, takt() für die Bewegung, nach() für die Hände und aus() zum Aufräumen. Rinne, Winde und Gerüst stehen in world.js (BRUNNEN[2]) */
const BRUNNENBAU=(()=>{const PI=Math.PI,cl=(v,a,b)=>v<a?a:v>b?b:v,st=(a,b,t)=>{t=cl((t-a)/(b-a),0,1);return t*t*(3-2*t)},mix=(a,b,k)=>a+(b-a)*k;
 // Lücken im Rand von links vorn nach rechts hinten; so geht Kalle immer nur einen halben Schritt weiter
 const LUECKE=[2,1,0,13,12,11],W14=i=>(i+.5)*PI*2/14,RAD=.98,STAPEL=[2.5,1.95],HOL=[2.42,1.3],HASPEL=[-1.9,1.02,0],PL=[-1.9,-.6],NEU=5.3;
 const wo=i=>[Math.cos(W14(i))*RAD,Math.sin(W14(i))*RAD],hin=i=>{const p=wo(i);return[p[0]+1.44,p[1]+.525]},setz=i=>{const p=wo(i);return[p[0]+.8,p[1]+.04]};
 let S=null,RB=null;const V=()=>new THREE.Vector3(),_a=V(),_b=V();
 const laut=(n,v)=>{if(typeof LIFE!=='undefined')LIFE.play(n,v)};
 function kit(){const k=TUN._k();if(!k.K)return null;RB=k.RB;if(!RB.bstein){const C=k.K.C,mo=[.86,.83,.78];
   RB.bstein=b=>{b.boxC(.43,.38,.33,C.sn,0,0,0,0,0,0,[1.05,1.03,.98],.06)};
   RB.bmoertel=b=>b.boxC(.46,.05,.3,C.sn,0,0,0,0,0,0,mo.map(v=>v*1.12),.02);
   RB.bhammer=b=>{b.cylC(.03,.03,.72,C.wd,0,0,0,0,0,PI/2,8,[1.3,.95,.6]);b.boxC(.2,.2,.34,C.wd,.34,0,0,0,0,0,[1.05,.78,.5],.04)};
   RB.bkuebel=b=>{const L=[[0,.02],[.17,.02],[.18,.04],[.235,.38],[.215,.38],[.165,.06],[0,.05]].map(q=>new THREE.Vector2(...q));b.g(new THREE.LatheGeometry(L,18),C.wd,0,0,0,0,0,0,1,1,1,[1.12,.86,.6]);for(const y of[.1,.29])b.g(new THREE.TorusGeometry(.182+.055*(y-.04)/.34,.012,6,24),C.dk,0,y,0,PI/2,0,0,1,1,1,1.1);b.g(new THREE.TorusGeometry(.225,.012,6,20,PI),C.dk,0,.37,0,0,0,0,1,1,1,1.2)};
   RB.bmatsch=b=>{b.cyl(.205,.2,.05,C.so,0,0,0,16,[.72,.58,.46]);for(let i=0;i<5;i++)b.orb(.07,C.so,Math.cos(i*1.3)*.1,.05,Math.sin(i*1.3)*.1,1.2,.6,1.1,[.78,.62,.5],8)};
   RB.bhaufen=b=>{for(const[x,y,z,r]of[[0,.05,0,.42],[.26,.02,.1,.28],[-.24,.02,.12,.3],[.03,.16,-.05,.28],[-.05,.02,.3,.26]])b.blob(r,C.so,x,y,z,1.2,.62,1.05,[.74+y,.6+y,.48+y*.8],.14,(x*9|0)+3,2);for(const[x,y,z,r]of[[.2,.16,.12,.07],[-.2,.15,.2,.06],[.02,.29,.02,.06]])b.blob(r,C.sn,x,y,z,1.1,.8,1,[.8,.8,.76],.1,3,1)};
   RB.bseil=b=>b.cylC(.017,.017,1,C.st,0,-.5,0,0,0,0,6,[1.15,1,.72]);
   /* Handkurbel: Achse, zwei Arme, Griffstange für beide Hände. Ursprung in der Achse */
   RB.bkurbel=b=>{b.cylC(.035,.035,.5,C.dk,.24,0,0,0,0,PI/2,8,1.3);b.boxC(.05,.25,.07,C.wd2,0,.1,0,0,0,0,[1.2,1,.75],.015);b.cylC(.032,.032,.46,C.wd,-.23,.2,0,0,0,PI/2,10,[1.35,1,.66])};
   RB.btrommel=b=>{b.cylC(.12,.12,.42,C.wd,0,0,0,0,0,PI/2,12,[1.1,.88,.62]);for(let i=0;i<6;i++)b.g(new THREE.TorusGeometry(.13,.018,5,16),C.st,-.13+i*.052,0,0,0,PI/2,0,1,1,1,[1.12,.98,.7])}}return k}
 // zeit = Bauzeit in Sekunden: danach richtet sich, wie viele Steine noch fehlen
 function start(o,zeit,teil){const n=cl(Math.floor(zeit*(1-teil)*.9/NEU),2,6);S={o,n,k:0,ph:0,t:0,b:0,bt:2.2,hauf:.45,w:0,tip:0,dep:1,laut:{},P:[0,0,0,0]};S.L=LUECKE.slice(0,n)}
 const da=()=>!!S,P0=()=>{const i=S.L[Math.min(S.k,S.n-1)];return HOL},ort=q=>[S.o.x+q[0],S.o.z+q[1]];
 const plaetze=o=>({mauer:{x:o.x+HOL[0],z:o.z+HOL[1],yaw:0},haspel:{x:o.x+PL[0],z:o.z+PL[1],yaw:0}});
 // Der Platz, den beide zum Arbeiten brauchen (örtlich): hier bleibt niemand stehen
 const frei=(o,x,z,r=.5)=>{const u=x-o.x,w=z-o.z;return!(u>-2.6-r&&u<3.2+r&&w>-1.3-r&&w<2.7+r)};
 const geh=(m,x,z)=>{const d=Math.hypot(x-m.x,z-m.z);return d};
 // Kalle. MT = {moverLine,moverStep,damp,setProps}
 function mauer(X,dt,MT){const H=X.H,m=H.m;S.t+=dt;const t=S.t,i=S.L[Math.min(S.k,S.n-1)],los=p=>{S.ph=p;S.t=0;S.x0=m.x;S.z0=m.z};H.lookAt=null;
  const stehn=y=>{m.tyaw=y;m.v=MT.damp(m.v,0,12,dt)};
  if(S.ph===0){// zum Stapel
   if(S.k>=S.n){los(6);return}if(t===dt){const q=ort(HOL);MT.setProps(H,null);MT.moverLine(m,q[0],q[1])}H.act=null;if(MT.moverStep(m,dt)||!m.moving||t>3)los(1)}
  else if(S.ph===1){stehn(Math.atan2(STAPEL[0]-HOL[0],STAPEL[1]-HOL[1]));H.act='heben';H.beid=1;if(t>1.0)los(2)}
  else if(S.ph===2){H.act=null;if(t===dt){const q=ort(setz(i));MT.moverLine(m,q[0],q[1])}if(MT.moverStep(m,dt)||!m.moving||t>3)los(3)}
  else if(S.ph===3){stehn(-PI/2);H.act=null;if(t>.8)los(4)}
  else if(S.ph===4){// einen Schritt zurück, Blick bleibt am Stein; dabei nimmt er den Hammer
   const q=ort(hin(i)),k=st(0,.5,t),x=mix(S.x0,q[0],k),z=mix(S.z0,q[1],k);m.v=t<.45?.9:0;m.x=x;m.z=z;m.tyaw=-PI/2;H.act=null;if(t>.12)MT.setProps(H,['mallet']);if(t>.55){m.v=0;los(5)}}
  else if(S.ph===5){stehn(-PI/2);H.act='klopfen';H.actT=Math.max(0,t-dt);const Z=MT.ZIM;for(let h=0;h<3;h++)if(t-dt<Z.s[h]&&t>=Z.s[h]){const p=ort(wo(i));CHARS.staub(p[0],p[1],.16,h?4:2,'krume',.72);if(S.nah)laut(h?'hacke':'tipp',.7)}if(t>=Z.T-.03){S.k++;los(0)}}
  else{// alles gesetzt: prüfend noch einmal rundum klopfen
   const c=t%4.4,q=S.L[S.n-1-(Math.floor(t/4.4)%S.n)],p=ort(hin(q));if(c<.7){if(!m.moving&&Math.hypot(p[0]-m.x,p[1]-m.z)>.06)MT.moverLine(m,p[0],p[1]);if(m.moving)MT.moverStep(m,dt);H.act=null;MT.setProps(H,['mallet']);if(!m.moving)stehn(-PI/2)}
   else if(c<.7+MT.ZIM.T-.03){m.moving=false;stehn(-PI/2);H.act='klopfen';H.actT=c-.7-dt;H.festNagel=true}else{stehn(-PI/2);H.act=null;H.lookAt=.35*Math.sin((c-2.5)*2.4)}}}
 // Benno an der Winde. Ein Umlauf: hochkurbeln, kippen, ablassen, durchatmen
 const B={auf:3.4,kipp:4.9,ab:7.2,ende:8.0},UM=3.2*PI*2;
 function haspel(X,dt,MT){const H=X.H,m=H.m;S.b=1;const t0=S.bt,t=S.bt+=dt;m.tyaw=0;m.v=MT.damp(m.v,0,12,dt);H.act=null;MT.setProps(H,null);
  if(t<B.auf){S.dep=1-st(0,B.auf,t);S.tip=0;S.voll=1}else if(t<B.kipp){S.dep=0;S.tip=st(B.auf+.05,B.auf+.55,t)*(1-st(B.kipp-.45,B.kipp,t));const g=st(B.auf+.35,B.auf+.95,t);S.voll=1-g;if(g>0&&g<1){const p=ort([-.1,.25]),q=ort([-.66,1.72]),I=CHARS._tun,FA=TUN._k().farbe;for(let i=0;i<2;i++)if(Math.random()<dt*42){const k=Math.random()*.5;I.kruemel(mix(p[0],q[0],k)+(Math.random()-.5)*.2,1.22-.45*k,mix(p[1],q[1],k),-.42,-.1,1.15,.05+Math.random()*.06,FA(i?0x5b4431:0x6f553c),.75,0)}}if(t0<B.auf+.5&&t>=B.auf+.5&&S.nah)laut('platsch',.5);if(t0<B.auf+1&&t>=B.auf+1){S.hz=1;const q=ort([-.72,1.85]);CHARS.staub(q[0],q[1],.3,8,'krume',.2)}}
  else if(t<B.ab){S.dep=st(B.kipp,B.ab,t);S.tip=0;S.voll=0}else{S.dep=1;S.voll=0;if(t>B.ende)S.bt=0}
  S.hauf+=((S.hz?.45+.13*Math.min(5,(S.zahl||0)):.45)-S.hauf)*Math.min(1,dt*4);if(S.hz===1){S.zahl=(S.zahl||0)+1;S.hz=2}
  S.w=(1-S.dep)*UM;H.lookAt=t>B.auf&&t<B.kipp?-.55:t>B.ab?.25:null;
  const n=Math.floor(S.w/PI);if(n!==S.wn){S.wn=n;if(S.nah&&t<B.ab&&n%2)laut('knarz',.3)}}
 function takt(X,rolle,dt,MT){if(!S)return;S.nah=MT.nah;if(rolle==='mauer')mauer(X,dt,MT);else haspel(X,dt,MT)}
 // Nach der Haltung: Stein in beiden Händen, Hände an die Kurbel
 function nach(X,rolle,dt){if(!S)return;const k=kit();if(!k)return;const H=X.H,m=H.m,y=m.yaw,sn=Math.sin(y),cs=Math.cos(y);
  if(rolle==='haspel'){const T=H.B.torso;T.rotation.x+=.1+.1*Math.cos(S.w)*(S.bt<B.ab?1:0);H.grp.updateMatrixWorld(true);const hy=HASPEL[1]+Math.cos(S.w)*.2,hz=Math.sin(S.w)*.2;for(const s of[1,-1])k.greif(H,s,S.o.x+HASPEL[0]-s*.13,hy,S.o.z+hz,1);return}
  const t=S.t,i=S.L[Math.min(S.k,S.n-1)],p=wo(i);let g=0;S.trag=0;
  // Tragepunkt vor dem Bauch
  const vx=m.x+sn*.5,vz=m.z+cs*.5;let x=vx,z=vz,h=.8+.012*Math.sin(H.ph*2)*(H.walkW||0),ry=y;
  if(S.ph===1){const u=st(.42,.95,t),q=ort([STAPEL[0],STAPEL[1]]);x=mix(q[0],vx,u);z=mix(q[1],vz,u);h=mix(.2+.36*Math.floor((S.n-1-S.k)/3),.8,u);g=st(.12,.4,t);S.trag=1}
  else if(S.ph===2){g=1;S.trag=1}
  else if(S.ph===3){const u=st(.08,.55,t),a=-W14(i)+PI/2;let d=a-y;d=Math.atan2(Math.sin(d),Math.cos(d));if(d>PI/2)d-=PI;if(d<-PI/2)d+=PI;x=mix(vx,S.o.x+p[0],u);z=mix(vz,S.o.z+p[1],u);h=mix(.8,.59+.075,u)+.1*Math.sin(u*PI);ry=y+d*u;g=1-st(.58,.78,t);S.trag=1}
  if(S.trag){S.P=[x,h,z,ry];if(g>.01){H.grp.updateMatrixWorld(true);const c=Math.cos(ry),s0=Math.sin(ry);for(const s of[1,-1])k.greif(H,s,x-s*c*.235,h-.02,z+s*s0*.235,g)}}}
 // Alles zeichnen, was sich bewegt
 function zeig(){const k=kit();if(!S||!k)return;const o=S.o,an=WORLD.area==='hof',s=an?1:0,Y=.59;
  // Rand: vorgebaute Steine, gesetzte Steine, der gerade eingeklopfte sinkt mit jedem Schlag
  LUECKE.forEach((i,n)=>{const p=wo(i),x=o.x+p[0],z=o.z+p[1],ry=-W14(i)+PI/2;let v=n>=S.n||n<S.k?1:0,dy=0;if(n===S.k&&(S.ph===4||S.ph===5)){v=1;dy=.075*(S.ph===4?1:1-.3*st(.4,.45,S.t)-.35*st(.88,.93,S.t)-.35*st(1.36,1.41,S.t))}
   const t=k.stell('bstein',n,x,Y+dy,z,ry,0,0,v*s);t.castShadow=true;t.scale.y=.985;k.stell('bmoertel',n,x,.405,z,ry,0,0,(v||n===S.k)*s)});
  // Stapel und der Stein in den Händen
  const rest=S.n-S.k-(S.trag||S.ph>=3&&S.ph<6?1:0);for(let q=0;q<6;q++){const r=q/3|0,c=q%3;const t=k.stell('bstein',10+q,o.x+STAPEL[0]+(c-1)*.48,.19+r*.38,o.z+STAPEL[1]+(r?.03:0)+(c%2)*.04,(q*.7%.3)-.1,0,0,(q<rest)*s);t.castShadow=true}
  k.stell('bstein',20,S.P[0],S.P[1],S.P[2],S.P[3],0,0,(S.trag?1:0)*s).castShadow=true;
  // Der Hammer liegt auf dem fertigen Rand, solange Kalle beide Hände braucht
  {const p=wo(3),hd=S.ph>=1&&S.ph<4&&true||S.ph===0||S.ph===4&&S.t<.12;k.stell('bhammer',0,o.x+p[0],.88,o.z+p[1]-.02,.5,0,0,(hd?1:0)*s).castShadow=true}
  // Winde, Seil, Kübel
  const [hx,hy,hz]=HASPEL;k.stell('bkurbel',0,o.x+hx+.23,hy,o.z+hz,0,S.w,0,s).castShadow=true;k.stell('btrommel',0,o.x-1.46,hy,o.z,0,S.w,0,s).castShadow=true;
  const oben=2.5,ky=mix(1.36,-.42,S.dep),kp=S.tip*1.95,dir=-.38,hoe=ky+.6;
  k.stell('bseil',0,o.x,oben,o.z,0,0,0,s).scale.set(s||.001,Math.max(.01,oben-hoe),s||.001);
  const M=k.stell('bkuebel',0,o.x+Math.sin(dir)*.12*S.tip,ky+.18*S.tip,o.z+Math.cos(dir)*.12*S.tip,dir,kp,0,s);M.castShadow=true;M.updateMatrixWorld();
  _a.set(0,.3,0).applyMatrix4(M.matrixWorld);const w=k.stell('bmatsch',0,_a.x,_a.y,_a.z,dir,kp,0,(S.voll||0)*s);
  k.stell('bhaufen',0,o.x-.74,0,o.z+1.92,.3,0,0,S.hauf*1.5*s)}
 function aus(){if(!S)return;S=null;const k=TUN._k();if(!k.K||!RB||!RB.bstein)return;for(const n of['bstein','bmoertel','bhammer','bkuebel','bmatsch','bhaufen','bseil','bkurbel','btrommel'])k.weg_(n,0,30)}
 return{start,takt,nach,zeig,aus,da,plaetze,frei,LUECKE,_s:()=>S}})();
