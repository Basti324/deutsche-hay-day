/* ===== PORREE: Feldfrucht für Sommer, Herbst und Winter (A129, vorerst nur im Testhof) =====
   Bastian: „Bau Porree erstmal ein und designe es schön. Mach auch eine Wachs und ernte animation“.
   daten()  Ware, Feld, Symbol (Level und Preise vorläufig)
   geo()    drei Stufen: dünne Halme in der Rille, halbhoch, dick und angehäufelt mit weißem Schaft und breitem Blattfächer
   teile() und ernte() für ernte.js: rütteln, herausziehen, Erde abschlagen, in den Arm legen, zum Schluss kommt eine Schnur um das Bund */
const PORREE=(()=>{
 const PI=Math.PI,TAU=PI*2,cl=(v,a,b)=>v<a?a:v>b?b:v,mix=(a,b,t)=>a+(b-a)*t,sst=(a,b,t)=>{t=cl((t-a)/(b-a),0,1);return t*t*(3-2*t)},zf=i=>(i*.618)%1;
 const SYM=`<g stroke="#4b2a1c" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"><path d="M18 20C15 12 9 8 4 8c1 6 6 11 12 15zM22 20c3-8 9-12 14-12-1 6-6 11-12 15z" fill="#4f9470"/><path d="M18.500 21C16 12 13 6 10 2c-2 7 0 14 6 21zM21.500 21C24 12 27 6 30 2c2 7 0 14-6 21z" fill="#6fae7c"/><path d="M17 21c0-8 1-14 3-19 2 5 3 11 3 19z" fill="#8cc48a"/><path d="M16 18.500q4 3 8 0l.6 16.500q-4.600 2.600-9.200 0z" fill="#fdf8e6"/><path d="M16 18.500q4 3 8 0l.2 6q-4.200 2.600-8.400 0z" fill="#c4dc9a"/><path d="M17 36l-1.600 2.600M20 36.600v2.800M23 36l1.600 2.600" fill="none"/></g>`;
 function daten(D){if(D.crops.porree)return;
  D.items.porree={name:'Porree',one:'Stange Porree',many:'Stangen Porree',price:[12,16],xp:4,art:'der',src:'Feld'};
  D.crops.porree={item:'porree',title:'Porreefeld',seed:10,lv:20,grow:600,yield:3,energy:1,xp:9,stages:['Frisch gesteckt','Der Porree treibt lange Blätter','Die Stangen werden dick'],ripe:'Der Porree ist reif',color:0x5f9f72,wann:['sommer','herbst','winter']};
  D.order.splice(D.order.indexOf('gruenkohl')+1,0,'porree');D.orderQty.porree=[2,4];for(const[f,n]of[['heinz',2],['marlies',3]])if(D.orderWants[f])D.orderWants[f].porree=n;
  try{const s=document.getElementById('ui-sprite');if(s&&!document.getElementById('i-porree'))s.insertAdjacentHTML('beforeend',`<symbol id="i-porree" viewBox="0 0 40 40">${SYM}</symbol>`)}catch(e){}}
 let K=null;

 /* ---------- PFLANZE ---------- */
 /* Langes Blatt mit Rinne: o Ansatz, a Richtung, l Länge, w halbe Breite, e0 Steigung am Ansatz, hg wie weit es überhängt (Bogenmaß), dreh = leichte Drehung um sich selbst.
    Beide Seiten werden gezeichnet, die Unterseite ist heller. Unten hellgrün, oben blaugrün */
 function blatt(b,C,o,a,l,w,e0,hg,t=1,dreh=0,n=8){const G=[],c=Math.cos(a),s=Math.sin(a);let x=o[0],y=o[1],z=o[2];
  for(let i=0;i<=n;i++){const u=i/n,e=e0-hg*Math.pow(u,1.7),d=dreh*u,br=w*(.92+.35*Math.sin(Math.min(1,u*1.6)*PI))*Math.pow(1-Math.pow(u,2.6),.8)+.002,ri=.5*(1-.55*u);G.push([-1,-.5,0,.5,1].map(q=>{const h=ri*br*(Math.abs(q)-.35),r=q*br;return[x-s*r*Math.cos(d)-Math.sin(e)*c*h,y+Math.cos(e)*h+r*Math.sin(d),z+c*r*Math.cos(d)-Math.sin(e)*s*h]}));x+=c*Math.cos(e)*l/n;z+=s*Math.cos(e)*l/n;y+=Math.sin(e)*l/n}
  const P=[],N=[],H=[],U=[.50,.70,.30],M=[.13,.38,.19],O=[.15,.37,.25],farbe=(i,q,un)=>{const u=i/n,f=sst(0,.34,u),g=sst(.5,1,u),m=q===2?1.42:q===0||q===4?1.12:.94;return[0,1,2].map(k=>mix(mix(U[k],M[k],f),O[k],g)*m*t*(un?1.22:1))};
  const v=(i,q,un)=>{const p=G[i][q],A=G[Math.min(n,i+1)][q],B=G[Math.max(0,i-1)][q],L=G[i][Math.min(4,q+1)],R=G[i][Math.max(0,q-1)],e=[A[0]-B[0],A[1]-B[1],A[2]-B[2]],f=[L[0]-R[0],L[1]-R[1],L[2]-R[2]];let m=[e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]];const k=(un?1:-1)/(Math.hypot(...m)||1);P.push(...p);N.push(m[0]*k,m[1]*k+(un?.15:.25),m[2]*k);H.push(farbe(i,q,un))};
  for(let i=0;i<n;i++)for(let q=0;q<4;q++){v(i,q,0);v(i,q+1,0);v(i+1,q,0);v(i+1,q,0);v(i,q+1,0);v(i+1,q+1,0);v(i,q,1);v(i+1,q,1);v(i,q+1,1);v(i+1,q,1);v(i+1,q+1,1);v(i,q+1,1)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.normalizeNormals();b.g(g,C.wh,0,0,0,0,0,0,1,1,1,1);const k=b.list[b.list.length-1].attributes.color.array;H.forEach((h,i)=>{for(let j=0;j<3;j++)k[i*3+j]*=h[j]})}
 // Schaft: unten weiß, nach oben hellgrün, feine Längsstreifen. y0 bis y1
 function schaft(b,C,y0,y1,r,weiss=.5){const m=9,n=14,P=[];for(let i=0;i<=m;i++){const u=i/m;P.push(new THREE.Vector2(r*(1.16-.26*sst(0,.16,u)+.1*sst(.55,1,u))*(i===0?.55:1),mix(y0,y1,u)))}const g=new THREE.LatheGeometry(P,n);b.g(g,C.wh,0,0,0,0,0,0,1,1,1,1);
  const c=b.list[b.list.length-1].attributes.color.array,q=g.attributes.position,I=g.index.array;for(let i=0;i<I.length;i++){const u=(q.getY(I[i])-y0)/(y1-y0),a=Math.atan2(q.getZ(I[i]),q.getX(I[i])),f=sst(weiss,1,u),s=1-.07*(.5+.5*Math.sin(a*14));for(let k=0;k<3;k++)c[i*3+k]*=mix([1.04,1.03,.95][k],[.50,.70,.30][k],f)*s}}
 // Fächer: Blätter abwechselnd links und rechts, unten außen, die jungen stehen oben in der Mitte
 function faecher(b,C,y,r,n,l,w,k=1){b.g(new THREE.LatheGeometry([[r*1.02,y-.02],[r*1.0,y+.05*k],[r*.72,y+.13*k],[r*.3,y+.24*k],[0,y+.3*k]].map(p=>new THREE.Vector2(...p)),12),C.wh,0,0,0,0,0,0,1,1,1,[.44,.66,.28]);for(let i=0;i<n;i++){const u=i/(n-1),s=i%2?1:-1,a=(s>0?0:PI)+.16*Math.sin(i*2.3);blatt(b,C,[s*r*.55*(1-u*.8),y+.028*i*k,.012*Math.sin(i*1.9)],a,l*(1.02-.3*Math.abs(u-.45)),w*(1.04-.3*u),mix(.98,1.5,Math.sqrt(u)),mix(1.28,.3,u)+.22*Math.sin(i*1.7),.94+.05*(i%3),.35*Math.sin(i*2.7),i<n-2?8:6)}}
 function wurzel(b,C,y,r,n=16){for(let i=0;i<n;i++){const a=i*2.4,q=r*(.3+.7*zf(i)),l=.07+.06*zf(i*3);K.ast(b,[[Math.cos(a)*q*.7,y+.01,Math.sin(a)*q*.7],[Math.cos(a)*q*1.3,y-l*.5,Math.sin(a)*q*1.3],[Math.cos(a+.5)*q*1.7,y-l,Math.sin(a+.5)*q*1.7]],.005,.0022,C.wh,[.86,.78,.58],3)}}
 function geo(kit,st){K=kit;const C=K.C,B=new K.Bd(),soil=[.98,.96,.94];
  // angehäufelte Reihe: Mit jeder Stufe wird der Damm höher
  if(st)B.orb(.33,C.so,0,-.03,0,st===2?.74:.62,st===2?.52:.34,1.62,soil,14);for(let i=0;i<(st?8:4);i++){const a=i*2.4,q=.17+.09*zf(i*3);B.orb(.032+.018*zf(i*5),C.so,Math.cos(a)*q*(st?1:.6),st===2?.085-.02*(i%2):.03,Math.sin(a)*q*1.25,1.2,.7,1,[1.1,1.06,1.02],6)}
  if(!st){schaft(B,C,.0,.13,.017,.1);faecher(B,C,.11,.017,4,.34,.022,.7);return B.geo()}
  if(st===1){schaft(B,C,.04,.33,.042,.3);faecher(B,C,.26,.042,6,.6,.052,.8);return B.geo()}
  schaft(B,C,.05,.52,.075,.5);faecher(B,C,.42,.075,8,.8,.088);return B.geo()}
 const platz=rnd=>{const a=[];for(const x of[-1.5,-.5,.5,1.5])for(let j=0;j<7;j++)a.push([x+(rnd()-.5)*.07,-1.62+j*.54+(rnd()-.5)*.06,(j+(x>0?1:0))%2*PI+(rnd()-.5)*.3,.92+rnd()*.16]);return a};

 /* ---------- ERNTE ---------- */
 const NB=11;   // so viele Stangen liegen am Ende im Arm
 function ernte(T,erst){const{ART,TEILE,CAP,HY,HZ,TP,TY,TR,NP,NY,LLP,LRP,LLA,LRA,OBEN,REIN,berg,einmal,halte,gang,halt,zieh,greif,leg,legQ,pfl,kipp,bogen,wolke,laut,F,I,rr}=T;K=T.K();
  Object.assign(CAP,{porree:46,porreeband:2});const Q0=new THREE.Quaternion(),Q1=new THREE.Quaternion(),E0=new THREE.Euler(),V0=new THREE.Vector3();
  // Stange zum Tragen: Nullpunkt am Wurzelende, wächst nach oben
  TEILE.porree=(b,C)=>{schaft(b,C,0,.54,.07,.6);faecher(b,C,.45,.07,7,.62,.075,.8);wurzel(b,C,0,.05)};
  TEILE.porreeband=(b,C)=>{for(const y of[-.018,.004,.026])b.g(new THREE.TorusGeometry(.2,.014,7,26),C.wd,0,y,0,PI/2,0,0,1,.82,1,[1.35,1.05,.6]);for(const q of[-1,1]){b.g(new THREE.TorusGeometry(.055,.012,6,14),C.wd,q*.055,.0,.18,0,q*.5,0,1,.7,1,[1.35,1.05,.6]);b.cylC(.011,.013,.15,C.wd,q*.045,-.08,.19,.15,0,q*.4,5,[1.35,1.05,.6])}b.orb(.03,C.wd,0,0,.19,1.2,1,1,[1.3,1,.56],8)};
  ART.porree={v:.9,sek:5.3,plan(Y){halte(Y,4,.75,.8,()=>1);for(const h of Y.H){let n=0;for(const p of h.g.sort((a,b)=>Math.hypot(a.x-h.z.x,a.z-h.z.z)-Math.hypot(b.x-h.z.x,b.z-h.z.z)))p.t=p===h.z?h.t+Y.D*.36:h.t+Y.D*.42+.46*Y.D*(n++/h.g.length)}},
   u:(Y,t)=>gang(Y,t,.7,1.1),dreh:Y=>.34*-Y.q,
   // rütteln, dabei bricht die Erde auf und die Stange kommt ein Stück hoch
   pflanze(Y,p,t){const d=t-p.t;if(d>=0)return;const v=p.haupt?.34:.16;if(d>-v){const f=sst(-v,0,d);kipp(p,'porree1',Y.T[0]+.001,Y.T[1],(p.haupt?.13:.1)*Math.sin(d*(p.haupt?34:46))*f-.06*f,1,.07*f)}else pfl(p,'porree1')},
   g(Y,t){const h=halt(Y,t),c=(t-h.t)/Y.D;return{h,c,b:t<REIN?0:berg(-.1,.12,.38,.58,c)}},
   pose(Y,t,w,ov){const{c,b}=this.g(Y,t),rue=c>.1&&c<.36?Math.sin((c-.1)*Y.D*34):0,ruck=berg(.3,.38,.44,.58,c),kl=c>.52&&c<.7?Math.sin((c-.52)*52):0,e=sst(Y.sek-.6,Y.sek-.2,t);
    ov[TP]+=(.1+.78*b-.36*ruck+.02*rue)*w;ov[HY]-=(.19*b-.08*ruck)*w;ov[HZ]-=.14*ruck*w;ov[LLP]+=.46*b*w;ov[LRP]-=.34*b*w;ov[LLA]+=.13*w;ov[LRA]+=.13*w;ov[TR]+=.03*(kl+rue*b)*w;ov[NP]+=(-.3*b+.1*e)*w;ov[NY]-=Y.q*.24*e*w;ov[TY]+=Y.q*(-.16*b+.14*ruck)*w},
   /* Das Bund liegt im Arm auf der Seite, die von der Kamera weg zeigt: Schäfte unten vor dem Bauch, der grüne Schopf über der Schulter */
   bund(Y,H,g,b,n,band=0,hoch=0){const s=-Y.q,p=zieh(H,s*mix(.27,.4,b),mix(.43,.45,b),mix(.8,.74,b)+.1*hoch),yaw=H.m.yaw;Q0.setFromEuler(E0.set(-.3+.5*b,yaw,-s*(.34-.1*hoch),'YXZ'));Y.k=p;Y.kg=g;const N=Math.round(n);
    for(let i=0;i<N;i++){const a=i*2.4,q=.115*Math.sqrt((i+.4)/NB)*(1-.12*band);V0.set(Math.cos(a)*q,-.05*zf(i*3),Math.sin(a)*q*.82).multiplyScalar(g).applyQuaternion(Q0);Q1.setFromEuler(E0.set(.16*Math.sin(a)*(1-.5*band),a+PI/2,-.16*Math.cos(a)*(1-.5*band)*0,'YXZ'));const x=p[0]+V0.x,y=p[1]+V0.y,z=p[2]+V0.z;legQ('porree',x,y,z,Q1.premultiply(Q0),.92*g)}
    if(band>.01){V0.set(0,.27,0).multiplyScalar(g).applyQuaternion(Q0);legQ('porreeband',p[0]+V0.x,p[1]+V0.y,p[2]+V0.z,Q0,mix(1.7,1,band)*g*Math.min(1,band*3))}
    V0.set(s*.1,.14,.15).applyQuaternion(Q0);greif(H,s,p[0]+V0.x,p[1]+V0.y,p[2]+V0.z,g);V0.set(0,.3,0).applyQuaternion(Q0);Y.ziel=[p[0]+V0.x*0,p[1]+.02,p[2]]},
   nach(Y,H,t,dt){const{h,c,b}=this.g(Y,t),q=Y.q,k=sst(.04,.24,t);let da=0;for(const o of Y.P)if(t-o.t>(o.haupt?Y.D*.62:.44))da++;const E=sst(Y.sek-.62,Y.sek-.34,t);this.bund(Y,H,k,b,NB*da/Y.P.length,E,E);const Z=Y.ziel;
    for(const o of Y.P){const d=t-o.t;if(d<-.3)continue;leg('loch',o.x,OBEN,o.z,o.ry,0,0,(o.haupt?.8:.62)*sst(-.3,.05,d)*(1-sst(.6,1.1,d)));if(o.haupt&&d<.5)for(let i=0;i<6;i++){const a=i*1.047+o.i,f=sst(-.3,.15,d);leg('scholle',o.x+Math.cos(a)*(.12+.17*f),OBEN+.02+.07*Math.sin(f*PI),o.z+Math.sin(a)*(.12+.17*f),a,.6*f,0,.62*f*(1-sst(.3,.5,d)))}
     if(d<0)continue;einmal(Y,o.i,()=>{laut(o.haupt?'rupf':'plop');wolke(o.x,OBEN+.08,o.z,o.haupt?10:4,o.i%2?F.erde:F.erd2,.06,1.2)});
     if(!o.haupt){const u=d/.44;if(u<1){const e=u*u*.5+u*.5;leg('porree',...bogen([o.x,OBEN-.04,o.z],Z,e,.55),o.ry+u*3,Math.sin(u*PI)*.9,0,mix(1,.92,u)*o.s)}continue}
     // die Stange in der Hand: herausziehen, abschlagen, zu den anderen in den Arm
     const e=d/Y.D;if(e>.62)continue;const a=[o.x,OBEN-.04,o.z],v=zieh(H,q*.3,.72,.86),f=sst(0,.18,e),z=sst(.4,.6,e),s=e>.18&&e<.4?Math.sin((e-.18)*62):0,P=[0,1,2].map(i=>mix(mix(a[i],v[i],f),Z[i],z));P[1]+=.1*Math.sin(f*PI)+.16*Math.sin(z*PI)+.035*Math.abs(s);const rz=.2*s*(1-z);leg('porree',...P,H.m.yaw+PI*.5,.12*s-.3*z,rz,1.02);
     if(Math.abs(s)>.35){if(Math.random()<dt*60)I().kruemel(P[0]+rr(-.06,.06),P[1]-.03,P[2]+rr(-.06,.06),rr(-.5,.5),rr(-.1,.4),rr(-.5,.5),rr(.03,.055),Math.random()<.5?F.erde:F.erd2,.5,0);if(s>.9)einmal(Y,'k'+o.i,()=>laut('klopf'))}
     greif(H,q,P[0]-Math.sin(rz)*.4,P[1]+.42,P[2],1-sst(.5,.61,e))}
    if(c<.36&&t<Y.sek-.8){const p=h.z,r=c>.1?.05*Math.sin((c-.1)*Y.D*34):0;greif(H,q,p.x+Y.T[0]*r,OBEN+.46+.06*sst(.1,.36,c),p.z+Y.T[1]*r,sst(-.02,.14,c))}
    // zum Schluss: Schnur drum, die freie Hand zieht sie fest
    if(E>.01){V0.set(q*.13,.27,.2).applyQuaternion(Q0);greif(H,q,Y.k[0]+V0.x,Y.k[1]+V0.y,Y.k[2]+V0.z,sst(.05,.6,E));if(E>.75)einmal(Y,'fertig',()=>{laut('plop');wolke(Y.k[0],Y.k[1]+.3,Y.k[2],6,F.gr,.035,.9,2,.6)})}},
   trag(Y,H,g,t){this.bund(Y,H,g,0,NB,1,1-sst(0,.5,t))}}}
 return{daten,geo,platz,ernte,SYM,schaft:(k,...a)=>{K=K||k;schaft(...a)},blatt:(k,...a)=>{K=K||k;blatt(...a)},
  // liegende Stange für Kisten: Mitte bei x,y,z, Länge l entlang der Tiefe
  liegend(k,b,C,x,y,z,l,r,i=0,dreh=0){K=K||k;b.sub(x,y,z,dreh,q=>{q.g(new THREE.CylinderGeometry(r*.92,r,l*.56,12,1).rotateX(PI/2),C.wh,0,0,-l*.22,0,0,0,1,1,1,[.98,.96,.84]);q.g(new THREE.CylinderGeometry(r,r*.92,l*.2,12,1).rotateX(PI/2),C.wh,0,0,l*.14,0,0,0,1,1,1,[.62,.8,.42]);for(let j=0;j<5;j++)q.g(new THREE.CylinderGeometry(r*.12,r*.62,l*.34,5,1).scale(1,1,.4).rotateX(PI/2),C.wh,(j-2)*r*.42,(j%2)*r*.4,l*.36,-.12*(j%2),(j-2)*.16,0,1,1,1,j%2?[.2,.46,.27]:[.28,.55,.3]);for(let j=0;j<5;j++)q.g(new THREE.CylinderGeometry(r*.05,r*.03,l*.09,3,1).rotateX(PI/2),C.wh,Math.cos(j*1.3)*r*.5,Math.sin(j*1.3)*r*.5,-l*.54,0,0,0,1,1,1,[.8,.72,.52])})}}})();
