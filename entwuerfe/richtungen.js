/* ENTWURF, nicht im Spiel: vier Richtungen, wie die Häuser im Dorf verschiedener werden können (Bastian, 25.12.2026: „denk dir gerne immer mehrere mögliche Design-Richtungen aus“).
   Grundlage sind immer die heutigen Häuser. RICHTUNG.um(nr,o) ändert die Angaben für townHouse, RICHTUNG.dach zeichnet andere Dachformen, RICHTUNG.wand Mauerwerk, RICHTUNG.dazu Dinge vor dem Haus.
   1 = nur Farben, 2 = andere Baustoffe, 3 = andere Dächer, 4 = jedes Haus zeigt, wer da wohnt, 5 = 3 und 4 zusammen */
const RICHTUNG=(()=>{const PI=Math.PI,wer=o=>o.w===9?'baeckerei':o.w===11?'rathaus':o.w===8&&o.d===7?'alfons':o.w===8.4?'heinz':o.d===8?'kneipe':'schule';
 const F={blau:[.2,.42,.72],tuerkis:[.18,.55,.55],rot:[.72,.16,.14],gelb:[1.05,.72,.16],beere:[.62,.18,.36],gruen:[.2,.45,.2],braun:[.42,.26,.16],creme:[1.02,.95,.8]};
 const A={
 1:{baeckerei:{roofP:'wh',roofT:[.86,.42,.3],T:F.gelb},kneipe:{roofP:'wh',roofT:[.3,.42,.34],T:F.gruen},alfons:{roofP:'wh',roofT:[.4,.48,.6],T:F.blau},schule:{roofP:'wh',roofT:[.56,.28,.22],T:F.tuerkis},rathaus:{roofP:'wh',roofT:[.34,.34,.4],T:F.rot},heinz:{T:F.gruen}},
 2:{baeckerei:{wt:[1.12,.93,.66],giebel:[.98,.92,.8],T:F.braun},kneipe:{wall:'white',wt:[.98,.86,.62],stein:1,T:F.gruen},alfons:{wall:'brick',wt:[1.1,.98,.9],balken:1,T:F.rot},schule:{wall:'white',wt:[.98,.86,.62],stein:1,T:F.tuerkis},rathaus:{wall:'white',wt:[.98,.97,.94],ecken:1,T:F.braun},heinz:{}},
 3:{baeckerei:{dach:'krueppel'},kneipe:{dach:'mansard',roofT:[.95,.85,.82]},alfons:{dach:'reet'},schule:{dach:'walm',gWin:0},rathaus:{dach:'treppe'},heinz:{dach:'reet'}},
 4:{baeckerei:{gWin:0},kneipe:{},alfons:{},schule:{},rathaus:{},heinz:{}}};
 // 5 = meine Empfehlung: Dächer aus 3, dazu die Zeichen der Bewohner aus 4
 A[5]={...A[3],baeckerei:{...A[3].baeckerei,gWin:0}};
 const um=(nr,o,C)=>{const a=(A[nr]||{})[wer(o)];if(!a)return o;const n={...o,...a};if(a.roofP){n.roofP=C[a.roofP];n.dach=n.dach||'sattel'}if(a.T){n.doorP=C.wh;n.doorT=a.T;n.shutP=C.wh;n.shutT=a.T;n.shut=1}return n};
 // Dachfläche in Ziegelreihen: axis x oder z, von (r0,y0) am Rand bis (r1,y1) oben, Länge l0 unten bis l1 oben
 const hang=(B,p,t,axis,s,r0,y0,r1,y1,l0,l1,o={})=>{const L=Math.hypot(r0-r1,y1-y0),n=o.n||Math.max(2,Math.round(L/(o.st||.42))),a=Math.atan2(y1-y0,r0-r1),st=L/n,dk=o.dk||.1;
  for(let i=0;i<n;i++){const u=(i+.5)/n,r=r0+(r1-r0)*u,y=y0+(y1-y0)*u+.1,l=l0+(l1-l0)*(i+.35)/n,k=o.glatt?1:i%2?.93:1.04,T=t.map(v=>v*k);if(l<.05)continue;
   const c=o.mz||0;if(axis==='x')B.boxC(st*1.2,dk,l,p,s*r,y,c,0,0,-s*(a+(o.glatt?0:-.07)),T,Math.min(.05,dk*.45));else B.boxC(l,dk,st*1.2,p,0,y,c+s*r,s*(a+(o.glatt?0:-.07)),0,0,T,Math.min(.05,dk*.45))}};
 // Gratziegel über der Kante zwischen zwei Dachflächen
 const grat=(B,THREE,p,t,a,b,g=.3)=>{const A=new THREE.Vector3(...a),E=new THREE.Vector3(...b),D=E.clone().sub(A),l=D.length(),e=new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),D.clone().normalize())),n=Math.max(2,Math.round(l/.45));for(let i=0;i<n;i++){const c=A.clone().addScaledVector(D,(i+.5)/n);B.cylC(g*.62,g*.7,l/n+.05,p,c.x,c.y,c.z,e.x,e.y,e.z,9,t.map(v=>v*(i%2?.8:.88)))}};
 const giebelwand=(B,THREE,wp,wt,pts,d)=>{const sh=new THREE.Shape(pts.map(q=>new THREE.Vector2(q[0],q[1])));for(const z of[d/2-.18,-d/2])B.g(new THREE.ExtrudeGeometry(sh,{depth:.18,bevelEnabled:false}),wp,0,pts.y,z,0,0,0,1,1,1,wt)};
 function dach(B,h,o,w,d,H,rise,wp,wt){const{C,THREE}=h,p=o.roofP??C.rf,t=Array.isArray(o.roofT)?o.roofT:[1,1,1],y=H+.25,hw=w/2,ov=.5,first=(l,yy,T)=>B.boxC(.44,.28,l,p,0,yy+.16,0,0,0,0,(T||t).map(v=>v*.82),.1),brett=(L,x,yy,a,z)=>B.boxC(L,.28,.08,C.wh,x,yy,z,0,0,a,1,.02);
  const sl=rise/hw,ry=q=>y+rise-q*sl;
  if(o.dach==='walm'){const e=d/2-1.3,f=.45;for(const s of[-1,1]){hang(B,p,t,'x',s,hw+f,y-f*sl*.8,0,y+rise,d+2*f,2*e*.5);hang(B,p,t,'z',s,d/2+f,y-f*sl*.8,e*.5,y+rise,w+2*f,.1)}for(const s of[-1,1])for(const q of[-1,1])grat(B,THREE,p,t,[s*(hw+f),y-f*sl*.8+.1,q*(d/2+f)],[0,y+rise+.12,q*e]);first(2*e+.3,y+rise);B.box(w+.2,.16,d+.2,C.wh,0,y-.1,0,0,1,.03);return}
  if(o.dach==='krueppel'){const u=.5,yk=y+rise*u,xk=hw*(1-u),e=1.25;for(const s of[-1,1]){hang(B,p,t,'x',s,hw+ov,y-ov*sl,xk,yk,d+1,d+1);hang(B,p,t,'x',s,xk,yk,0,y+rise,d+1,d+1-2*e);hang(B,p,t,'z',s,d/2+.55,yk-.12,d/2-e+.5,y+rise,2*xk+.35,.15);const L=Math.hypot(hw+ov-xk,(hw+ov-xk)*sl),a=Math.atan2(sl,1);for(const z of[-d/2-.5,d/2+.5])brett(L,s*(hw+ov+xk)/2,ry((hw+ov+xk)/2),-s*a,z);for(const q of[-1,1])grat(B,THREE,p,t,[s*(xk+.1),yk+.06,q*(d/2+.5)],[0,y+rise+.12,q*(d/2-e+.5)])}
   first(d+1-2*e,y+rise);const P=[[-hw,0],[hw,0],[xk,rise*u],[-xk,rise*u]];P.y=y;giebelwand(B,THREE,wp,wt,P,d);return}
  if(o.dach==='sattel'){for(const s of[-1,1]){hang(B,p,t,'x',s,hw+ov,y-ov*sl,0,y+rise,d+1,d+1,{st:.36});const L=Math.hypot(hw+ov,(hw+ov)*sl),a=Math.atan2(sl,1);for(const z of[-d/2-.5,d/2+.5])brett(L,s*(hw+ov)/2,ry((hw+ov)/2),-s*a,z)}first(d+1,y+rise);const P=[[-hw,0],[hw,0],[0,rise]];P.y=y;giebelwand(B,THREE,wp,wt,P,d);return}
  if(o.dach==='mansard'){const xk=hw-1.15,yk=y+rise*.62;for(const s of[-1,1]){hang(B,p,t,'x',s,hw+.42,y-.15,xk,yk,d+.9,d+.9,{st:.36});hang(B,p,t,'x',s,xk+.12,yk,0,y+rise,d+.9,d+.9);const a=Math.atan2(yk-y+.15,hw+.42-xk),a2=Math.atan2(y+rise-yk,xk);for(const z of[-d/2-.46,d/2+.46]){brett(Math.hypot(hw+.42-xk,yk-y+.15)+.1,s*(hw+.42+xk)/2,(y-.15+yk)/2+.06,-s*a,z);brett(Math.hypot(xk,y+rise-yk)+.1,s*xk/2,(yk+y+rise)/2+.06,-s*a2,z)}
    // Gauben
    for(const z of[-d/4,d/4]){B.sub(s*(hw-.35),y+.25,z,s*PI/2,b=>{b.box(1.05,1.15,1.1,C.wh,0,0,-.35,0,1,.03);h.win(b,0,.68,.22,.62,.75,{});b.boxC(.8,.1,1.5,p,-.33,1.36,-.3,0,0,.6,t.map(v=>v*.9),.03);b.boxC(.8,.1,1.5,p,.33,1.36,-.3,0,0,-.6,t.map(v=>v*.9),.03)})}}
   first(d+.9,y+rise);const P=[[-hw,0],[hw,0],[xk,rise*.62],[0,rise],[-xk,rise*.62]];P.y=y;giebelwand(B,THREE,wp,wt,P,d);return}
  if(o.dach==='reet'){const R=[.46,.47,.6],u=.55,yk=y+rise*u,xk=hw*(1-u),e=1.1,g={glatt:0,dk:.42,st:.3};for(const s of[-1,1]){hang(B,C.st,R,'x',s,hw+.75,y-.75*sl,xk,yk,d+1.3,d+1.3,g);hang(B,C.st,R,'x',s,xk,yk,0,y+rise,d+1.3,d+1.3-2*e,g);hang(B,C.st,R,'z',s,d/2+.65,yk-.2,d/2-e+.55,y+rise,2*xk+.7,.35,g);for(const q of[-1,1])grat(B,THREE,C.st,R,[s*(xk+.2),yk+.1,q*(d/2+.6)],[0,y+rise+.15,q*(d/2-e+.55)],.42)}
   for(let i=0;i<9;i++)B.boxC(1.05,.34,(d+1.3-2*e)/9-.03,C.st,0,y+rise+.2,(i-4)*(d+1.3-2*e)/9,0,0,0,R.map(v=>v*(i%2?.72:.8)),.12);
   const P=[[-hw,0],[hw,0],[xk,rise*u],[-xk,rise*u]];P.y=y;giebelwand(B,THREE,wp,wt,P,d);return}
  // Treppengiebel wie in Münster
  h.gableZ(B,0,y,0,w,d-.3,rise,wp,wt,p,t,.1,{});const n=6,SA=[.98,.86,.62];for(const s of[1,-1])for(let i=0;i<n;i++){const x=hw*(1-i/n)+.12,yy=y+rise*i/n,hh=rise/n+.02;B.box(2*x,hh+(i===n-1?.55:.42),.42,wp,0,yy-.02,s*(d/2-.19),0,wt,.03);for(const q of[-1,1])B.box(hw/n+.26,.13,.56,C.wh,q*(x-hw/n/2-.02),yy+hh+.4,s*(d/2-.19),0,SA,.03)}
  B.box(.9,.16,.6,C.wh,0,y+rise+.55,d/2-.19,0,SA,.03);B.orb(.2,C.wh,0,y+rise+.86,d/2-.19,1,1.1,1,SA,12)}
 // Mauerwerk: Sandsteinquader auf der ganzen Wand oder nur an den Ecken, Bretter im Giebel, Balken vor Klinker
 function wand(B,h,o,w,d,H,rise,fz){const{C}=h,SA=[.98,.86,.62];
  const quader=(b,W,z,HH)=>{const nx=Math.round(W/.95),ny=Math.round(HH/.46);for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const v=.88+.05*((i*5+j*7)%5);b.box(W/nx-.035,HH/ny-.035,.05,C.wh,-W/2+(i+.5)*W/nx+(j%2?W/nx*.24*(i%2?1:-1):0)*0,.27+j*HH/ny,z,0,SA.map(e=>e*v),.02)}};
  if(o.stein){B.sub(0,0,0,0,b=>quader(b,w,fz,H));B.sub(0,0,0,PI,b=>quader(b,w,fz,H));for(const s of[1,-1])B.sub(0,0,0,s*PI/2,b=>quader(b,d,w/2,H))}
  if(o.ecken)for(const s of[1,-1])for(const q of[1,-1])for(let j=0;j<Math.round(H/.42);j++){const l=j%2?.75:.5;B.box(l,.38,.12,C.wh,s*(w/2-l/2+.05),.28+j*.42,q*(fz+.01),0,SA,.03);B.box(.12,.38,1.25-l,C.wh,s*(w/2+.01),.28+j*.42,q*(fz-(1.25-l)/2+.05),0,SA,.03)}
  if(o.ecken)B.box(w+.24,.2,d+.24,C.wh,0,H*.5,0,0,SA,.03);
  if(o.giebel){const n=Math.round(w/.36);for(const s of[1,-1])for(let i=0;i<n;i++){const x=-w/2+(i+.5)*w/n,hh=rise*(1-Math.abs(x)/(w/2))-.1;if(hh>.12)B.box(w/n-.03,hh,.07,C.wh,x,H+.28,s*(fz+.03),0,[.3,.48,.36].map(v=>v*(i%2?1:.92)),.015)}B.box(w+.1,.2,.16,C.wh,0,H+.14,fz+.03,0,1,.03)}}
 // Fahne in Rot und Weiß an einer schräg stehenden Stange, zur Seite gedreht, damit man das Tuch sieht
 const fahne=(B,C,x,y,z,ry,k)=>B.sub(x,y,z,ry,b=>{b.cylC(.04*k,.04*k,1.9*k,C.wh,0,.42*k,.72*k,1.05,0,0,9,[1,.95,.85]);b.orb(.08*k,C.st,0,.9*k,1.56*k,1,1,1,[1.3,.95,.3],10);for(let i=0;i<6;i++)b.boxC(.03,1.15*k,.17*k,C.wh,.035*Math.sin(i*1.3),(-.05-.02*i)*k,(.52+i*.165)*k,0,.2*Math.cos(i*1.3),0,i<3?[.75,.14,.12]:[1,1,.96],.01)});
 // Richtung 4: Dinge, die erzählen, wer hier wohnt
 function dazu(X,h,o,w,d,H,rise,fz){const{C,THREE,flowers,SEA}=h,B=o.B2||X.B,k=wer(o),WI=SEA==='winter';
  if(k==='baeckerei'){// große Brezel im Giebel, Rosen am Haus, Brotkorb und Mehlsäcke
   const T=[1.35,.8,.36],y=H+1.05,z=fz+.3;B.cylC(.78,.78,.1,C.wh,0,y+.05,z-.12,PI/2,0,0,36,[1,.96,.86]);for(const s of[-1,1])B.g(new THREE.TorusGeometry(.3,.1,10,26),C.wd,s*.27,y+.12,z,0,0,0,1,1,1,T);B.g(new THREE.TorusGeometry(.55,.11,10,26,PI),C.wd,0,y-.05,z+.02,0,0,PI,1,.72,1,T);
   for(let i=0;i<3;i++){B.orb(.34,C.wh,2.9+i*.62,.36,fz+.95-(i%2)*.25,.95,1.15,.85,[.95,.84,.62],14);B.orb(.14,C.wh,2.9+i*.62,.82,fz+.95-(i%2)*.25,1,.7,1,[.88,.76,.55],10)}}
  if(k==='kneipe'){// Weinlaub über die Front, Lichterkette, Fässer
   for(let i=0;i<46;i++){const u=i/45,x=-w/2+.2+u*(w-.4),y=H+.02+.32*Math.sin(u*19)+.12*Math.sin(u*47);h.polster(B,x,y,fz+.2,.32,14,WI?[.8,.62,.5]:SEA==='herbst'?[1.6,.5,.3]:[1,1.05,.8],i,{l:.26})}
   for(const x of[-w/2+.25,w/2-.25])for(let i=0;i<11;i++)h.polster(B,x+.12*Math.sin(i*1.7),.35+i*.33,fz+.17,.3,14,WI?[.8,.62,.5]:SEA==='herbst'?[1.6,.5,.3]:[1,1.05,.8],i+60,{l:.26});
   for(let i=0;i<13;i++){const u=i/12,x=-w/2+.4+u*(w-.8);B.orb(.09,C.gl,x,H-.55-.22*Math.sin(u*PI*3)**2,fz+.42,1,1.25,1,[1.7,1.25,.55],8)}}
  if(k==='alfons'){// Fahne, Amtsschild, Bank mit Aktentasche, Tomatenspalier bis unters Dach
   fahne(B,C,-1.9,H+.9,fz,.8,1);
   for(let q=0;q<4;q++)B.box(.06,2.9,.06,C.wh,2+q*.5,.2,fz+.16,0,F.creme,.01);for(let q=0;q<6;q++)B.box(1.7,.06,.06,C.wh,2.75,.5+q*.48,fz+.18,0,F.creme,.01);if(!WI)for(let i=0;i<26;i++){const x=2+(i*.37)%1.6,y=.4+(i*.53)%2.6;h.polster(B,x,y,fz+.26,.2,10,[.95,1.1,.7],i,{l:.2});if(i%2)B.orb(.1,C.rd,x+.08,y-.05,fz+.44,1,.95,1,1.2,10)}}
  if(k==='schule'){// Kreidetafel, bunte Ranzen, Papierketten, Hüpfkästchen
   B.box(1.9,1.25,.1,C.wd,4.05-w/2+4.6,.65,fz+.14,0,1.1,.03);for(let i=0;i<9;i++){const u=i/8,x=-w/2+.6+u*(w-1.2),cc=[F.rot,F.gelb,F.blau,F.gruen,F.beere][i%5];B.boxC(.34,.42,.04,C.wh,x,H-.32-.28*Math.sin(u*PI*2)**2,fz+.32,0,0,PI/4*0+.1*(i%3-1),cc,.02)}
   [F.rot,F.blau,F.gelb].forEach((c,i)=>{B.box(.46,.52,.28,C.wh,-1.4+i*.62,.02,fz+.75,.15*(i-1),c,.08);B.box(.4,.2,.06,C.wh,-1.4+i*.62,.3,fz+.9,.15*(i-1),c.map(v=>v*1.3),.03)});
   for(let i=0;i<6;i++)B.box(.62,.03,.62,C.wh,(i%3===2?.33:0)+3.2+(i%3===2?-.33:0)+(i===2||i===5?.34:0),0,fz+1+i*.66,0,[1.05,1.05,1],.02)}
  if(k==='rathaus'){// Wappen, Blumenkästen, Fahnen
   for(const s of[-1,1])fahne(B,C,s*1.7,H-.9,fz,s*.75,1.15)}}
 return{um,dach,wand,dazu,wer}})();
