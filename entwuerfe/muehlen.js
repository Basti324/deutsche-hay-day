/* ENTWURF, nicht im Spiel: vier Vorschläge für die zweite Mühle (25.12.2026). Vorderseite +z, Boden y=0.
   Aufruf: MUEHLEN.wasser(B,h,st) usw., st = 1 (Anfang) bis 3 (fertig), Wassermühle: 0 Ruine, .5 Baustelle, 1 bis 3 Stufen. h = Baukasten aus world.js (siehe entwuerfe/LIESMICH.md) */
const MUEHLEN=(()=>{const PI=Math.PI,TAU=PI*2,HELL=[1.2,1.05,.82],HOLZ=[1.04,.88,.66],DUNK=[.92,.86,.82],CREME=[1,.96,.86],SAND=[1.12,1.04,.84];
 // Fachwerkwand in Breite w und Höhe hh, Außenseite bei z, unten bei y. streben = Felder mit Schrägen
 function fach(B,h,w,hh,y,z,felder=4,streben=[0]){const{C}=h;B.boxC(w,hh,.1,C.wh,0,y+hh/2,z-.07,0,0,0,CREME);const q=w/felder;
  for(const yy of[y+.08,y+hh*.52,y+hh-.08])B.boxC(w+.04,.15,.13,C.dk,0,yy,z-.02,0,0,0,DUNK,.02);for(let i=0;i<=felder;i++)B.boxC(.15,hh,.14,C.dk,-w/2+i*q,y+hh/2,z-.02,0,0,0,DUNK,.02);
  for(const f of streben){const x=-w/2+(f+.5)*q,s=f<felder/2?1:-1,L=Math.hypot(q-.14,hh*.44);B.boxC(L,.11,.11,C.dk,x,y+hh*.29,z-.02,0,0,s*Math.atan2(hh*.44,q-.14),DUNK,.015)}}
 const sack=(B,h,x,y,z,t=[1,.88,.66],s=1,band=[.35,.62,.95])=>{const{C,THREE}=h;B.g(new THREE.LatheGeometry([[0,0],[.17,.005],[.225,.05],[.24,.16],[.225,.3],[.17,.42],[.075,.49],[.062,.52],[.1,.585],[.085,.6],[0,.565]].map(q=>new THREE.Vector2(q[0]*s,q[1]*s)),16),C.wh,x,y,z,0,x*3,0,1,1,.86,t);B.g(new THREE.TorusGeometry(.072*s,.022*s,6,14),C.wh,x,y+.508*s,z,PI/2,0,0,1,1,1,band)};
 const stein=(B,h,x,y,z,r=.5,d=.18,rx=0)=>{const{C}=h;B.cylC(r,r,d,C.sn,x,y,z,rx,0,0,24,[.95,.93,.88]);B.cylC(r*.2,r*.2,d+.01,C.dk,x,y,z,rx,0,0,12,.6);};
 const tuer=(B,h,x,y,z,w=1,hh=2)=>{const{C,planks}=h;B.box(w+.2,hh+.14,.12,C.wd,x,y,z,0,HELL,.03);planks(B,w,hh,.1,C.gn,x,y+.02,z+.05,4,[1.05,1.12,1.05]);B.orb(.05,C.dk,x-w*.34,y+hh*.5,z+.13,1,1,1,1.4,8);for(const q of[.22,.72])B.box(w*.7,.08,.03,C.dk,x+w*.1,y+hh*q,z+.1,0,.9,.01);B.box(w+.3,.12,.4,C.sn,x,y-.1,z+.24,0,.92,.04)};
 const DACHROT=[1,.94,.9];
 const pfl=(B,h,x0,x1,z0,z1,sd)=>h.pflaster(B,x0,x1,z0,z1,sd);

 /* ---------- 1. WASSERMÜHLE: am Bach, das Rad steht links im Wasser ---------- */
 function rad(B,h,r=1.75,b=.8,alt=0){// Achse entlang x; alt = verwittert, mit Lücken
  const{C,THREE}=h,HOLZ=alt?[.5,.6,.85]:[1.04,.88,.66],HELL=alt?[.56,.68,.95]:[1.2,1.05,.82],nR=alt?1:0;for(const s of[-1,1]){B.g(new THREE.TorusGeometry(r-.12,.085,8,44),C.wd,s*b/2,0,0,0,PI/2,0,1,1,1,HOLZ);B.g(new THREE.TorusGeometry(r-.42,.055,8,40),C.wd,s*b/2,0,0,0,PI/2,0,1,1,1,HOLZ);
   for(let i=0;i<8;i++){if(nR&&(i===3||s>0&&i===6))continue;const a=i/8*TAU;B.boxC(.1,r-.12,.13,C.wd2,s*b/2,Math.cos(a)*(r-.12)/2,Math.sin(a)*(r-.12)/2,a,0,0,1.08,.02)}}
  for(let i=0;i<16;i++){if(nR&&[2,3,7,8,9,13].includes(i))continue;const a=(i+.5)/16*TAU,c=Math.cos(a),q=Math.sin(a);B.boxC(b+.12,.44,.055,C.wd,0,c*(r-.2),q*(r-.2),a+.28,0,0,HELL.map(v=>v*(i%2?1:.9)),.01)}
  B.cylC(.16,.16,b+1.1,C.wd2,.25,0,0,0,0,PI/2,14,1.1);for(const s of[-1,1])B.cylC(.24,.24,.12,C.dk,s*(b/2+.06),0,0,0,0,PI/2,16,1.2)}
 function wasser(B,h,st=3){const{C,TI,SEA,gableZ,win,planks,lantern,kranz,klinker,efeu,flowers,THREE}=h,w=5,d=4.6,fz=d/2,H=3.5;
  // Mauer im Bachbett, Wasserrinne
  for(let i=0;i<9;i++)for(let j=0;j<3;j++)B.orb(.34,C.sn,-w/2-.12,-.35+j*.33,-fz+.3+i*.52+(j%2)*.24,.7,.62,.95,[.95-.05*((i*3+j)%4),.92-.05*((i+j)%3),.88],9);
  if(st<1){// Ruine (0) und Baustelle (.5): gestufte Mauerreste, eine Ecke Fachwerk steht noch, Dachbalken im Haus, das Rad hängt schief
   const MO=[.62,.78,.42],zieg=(x,z,l,ry,hh)=>B.sub(x,0,z,ry,b=>{const n=Math.round(l/.5),dx=l/n;for(let i=0;i<n;i++){const H0=hh(i/(n-1)),X=-l/2+(i+.5)*dx;b.box(dx+.01,H0,.36,C.br,X,0,0,0,[.6,.5,.46],0);for(const q of[0,1])b.sub(X,0,0,q*PI,e=>klinker(e,dx-.02,H0-.06,0,.02,.185,i*3+q+7,.55));b.box(dx-.06,.05,.42,C.lf,X,H0-.01,0,0,MO.map(v=>v*(.85+.1*(i%3))),.02);for(let q=0;q<2;q++)b.boxC(.2,.1,.17,C.br,X-.12+q*.24,H0+.05+.02*q,.07-.14*q,.05*q,.3*(i+q),.04*(i%3-1),[.95,.86,.8],.02)}});
   zieg(0,-fz+.2,w,0,u=>1.1+Math.max(0,2.1-Math.abs(u-.2)*5.2)+.12*Math.sin(u*19));zieg(-w/2+.2,0,d-.5,PI/2,u=>.75+u*1.55+.1*Math.sin(u*23));zieg(w/2-.2,-.5,d-1.4,PI/2,u=>.45+u*u*1.1+.09*Math.sin(u*17));
   zieg(-1.72,fz-.2,1.55,0,u=>1.15-u*.75);zieg(1.55,fz-.2,1.9,0,u=>.35+u*.35);
   for(const x of[-.86,.52])B.box(.18,x<0?2.15:1.7,.2,C.wd2,x,.0,fz-.12,x<0?.05:0,[.8,.74,.7],.03);B.boxC(1.75,.17,.2,C.wd2,-.2,2.02,fz-.12,0,0,-.26,[.78,.72,.68],.03);
   B.sub(-.75,0,fz+.55,.35,b=>{b.boxC(1,.09,1.9,C.gn,.1,.16,.2,.09,0,.05,[1.3,1.25,1.1],.02);for(const z of[-.35,.8])b.boxC(.95,.05,.12,C.dk,.1,.23,z,.09,0,.05,.9,.01)});
   for(const[x,y,z,l,rz,ry]of[[-.9,1.5,-.6,4.1,.62,.35],[.7,1.05,-.2,3.7,-.5,.85],[1.1,.85,.6,2.9,.22,-.6],[-.4,.5,.9,2.7,.1,1.3]])B.boxC(l,.2,.19,C.wd2,x,y,z,0,ry,rz,[.72,.68,.66],.03);
   for(let i=0;i<17;i++)B.boxC(.4,.07,.32,C.rf,-1.5+(i*.73)%3.1,.12+.04*(i%4),-1.3+(i*.47)%2.5,.2*Math.sin(i),i*1.7,.25*Math.cos(i*2),[.8,.72,.68],.02);
   for(let i=0;i<9;i++)B.orb(.13+.05*(i%3),C.sn,-2.1+(i*.83)%4.6,.08,fz+.45+.45*((i*7)%4)/3,1.1,.75,1,i%3?[.85,.5,.4]:.9,7);
   B.sub(-w/2-.75,.62,0,0,b=>{const a=new B.constructor(false);rad(a,h,1.7,.8,1);const g=a.geo();g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(.3,.1,.17)));b.list.push(g)});
   for(let i=0;i<7;i++){const a=2.4+i*.32;B.blob(.13,C.lf,-w/2-.75,.62+Math.cos(a)*1.55,Math.sin(a)*1.55,1.3,.6,1,h.LAUB(),.2,i,1)}
   for(let i=0;i<34;i++){const u=i/34,y=.1+u*2.6;B.blob(.13-.05*u,C.lf,-1.45+.42*Math.sin(i*1.9)*(1-u*.5),y,-fz+.44,1.2,1,.5,h.LAUB(),.2,i,1);if(i<16)B.blob(.11,C.lf,-2.15+.3*Math.sin(i*2.3),.1+i*.07,fz+.04,1.2,1,.5,h.LAUB(),.2,i+9,1)}
   for(let i=0;i<8;i++){const a=i/8*TAU;B.cylC(.018,.018,.34,C.wd,-1.5+Math.sin(a)*.17,3.02,-fz+.2+Math.cos(a)*.17,PI/2,0,a+.8,5,HELL)}
   h.tufts(B,-w/2,w/2,fz+.35,fz+1.3,20,3,.35,.8);h.tufts(B,-1.6,1.7,-1.3,1.2,16,5,.4,.9);h.bush(B,w/2+.75,-fz+.4,.6,C.lf,h.LAUB(),4);h.bush(B,1.2,-1.2,.45,C.lf,h.LAUB(),7);B.sub(1.9,0,-.4,0,b=>{b.twig(.06,.1,2.2,C.wd2,0,0,0,.05,0,.12,7);b.sub(-.25,1.75,0,0,e=>{h.bush(e,0,0,.62,C.lf,h.LAUB(),3);h.bush(e,.25,.15,.42,C.lf,h.LAUB(),5)})});
   stein(B,h,1.75,.5,fz+.55,.55,.2,PI/2-.25);if(!st)return;
   const q=new B.constructor(false);wasser(q,h,0);const V=h.vermessen([q.geo()],{x0:-w/2-1,x1:w/2+1,z0:-fz-1,z1:fz+1});h.massGeruest(B,V,{vorn:0,dach:1,lager:1,ziel:1,holz:1});return}
  if(st===1){// Erste Stufe: frisch repariert, niedrig, Bretterwand auf den alten Mauern, kleines Rad
   const H1=2.55;B.box(w+.24,.34,d+.24,C.sn,0,0,0,0,.86,.05);B.box(w,1.25,d,C.br,0,.3,0,0,[.92,.86,.82]);B.box(w+.1,.12,d+.1,C.sn,0,1.5,0,0,.98,.03);B.box(w-.1,H1-1.55,d-.1,C.wd,0,1.58,0,0,HOLZ);
   for(let k=0;k<4;k++){const ww=k%2?d:w,z=k%2?w/2:fz;B.sub(0,0,0,k*PI/2,b=>{klinker(b,ww-.1,1.14,0,.34,z+.004,60+k,.4);const n=Math.round(ww/.42);for(let i=0;i<n;i++)b.boxC(ww/n-.03,H1-1.6,.07,C.wd,-ww/2+(i+.5)*ww/n,1.6+(H1-1.6)/2,z-.01,0,0,0,HOLZ.map(v=>v*(i%3?1.02:.9)),.01)})}
   gableZ(B,0,H1,0,w,d,2.1,C.wd,HOLZ,C.wd,[.72,.6,.5],.45,{barge:C.wd2});for(let i=0;i<11;i++)B.boxC(.05,Math.max(.2,2-Math.abs(i-5)*.38),.05,C.wd2,-2+i*.4,H1+Math.max(.1,1-Math.abs(i-5)*.19),fz+.03,0,0,0,1,.01);
   tuer(B,h,.55,.3,fz+.02,1.05,1.95);win(B,-1.3,1.3,fz+.02,.7,.6,{});win(B,0,H1+.55,fz+.06,.5,.5,{});
   B.sub(-w/2-.72,.72,-.1,0,b=>{const r=new B.constructor(false);rad(r,h,1.3,.7);b.list.push(r.geo())});B.boxC(.12,1.3,.28,C.wd2,-w/2-1.3,.4,-.1,0,0,0,1,.03);for(let i=0;i<6;i++)B.orb(.09+.04*(i%3),C.wh,-w/2-.72+((i*.37)%1-.5)*.6,-.32,.9+((i*.61)%1)*.6,1.3,.6,1.3,[.95,1.02,1.1],8);
   for(const[x,z,b]of[[1.75,fz+.65,[.35,.62,.95]],[2.2,fz+.5,[.95,.75,.3]]])sack(B,h,x,.02,z,[1,.9,.7],1,b);stein(B,h,-1.4,.5,fz+.5,.5,.17,PI/2-.2);lantern(B,1.4,1.95,fz+.12);return}
  B.box(w+.24,.34,d+.24,C.sn,0,0,0,0,.86,.05);B.box(w,1.35,d,C.br,0,.3,0,0,[.98,.92,.88]);B.box(w+.1,.12,d+.1,C.sn,0,1.62,0,0,.98,.03);B.box(w-.1,H-1.7,d-.1,C.wh,0,1.7,0,0,CREME);
  for(let k=0;k<4;k++){const ww=k%2?d:w,z=k%2?w/2:fz;B.sub(0,0,0,k*PI/2,b=>{klinker(b,ww-.1,1.26,0,.34,z+.004,60+k,.4);fach(b,h,ww,H-1.7,1.72,z+.02,k%2?4:5,k%2?[0,3]:[0,4])})}
  gableZ(B,0,H,0,w,d,2.5,C.wh,CREME,C.rf,DACHROT,.5,{barge:C.wd,wulst:.5});
  for(const s of[1])B.sub(0,0,0,0,b=>{for(const y of[H+.08,H+1.0])b.boxC(y>H+.5?w*.6:w,.15,.12,C.dk,0,y,s*(fz+.03),0,0,0,DUNK,.02);for(const x of[-1.1,0,1.1])b.boxC(.14,x?1.35:2.2,.12,C.dk,x,H+(x?.7:1.05),s*(fz+.03),0,0,0,DUNK,.02);win(b,0,H+.62,fz+.04,.55,.6,{})});
  tuer(B,h,.55,.3,fz+.02,1.05,2.1);kranz(B,.55,1.75,fz+.2,.17);win(B,-1.35,2.55,fz+.02,.85,.85,{shut:1,box:1});win(B,1.75,1.15,fz+.02,.55,.55,{});win(B,1.85,2.6,fz+.02,.6,.7,{box:1});
  B.sub(0,0,0,PI/2,b=>{win(b,.9,2.6,w/2+.03,.8,.8,{shut:1});win(b,-1,2.6,w/2+.03,.8,.8,{shut:1})});B.sub(0,0,0,-PI/2,b=>{win(b,1.45,2.75,w/2+.03,.6,.6,{});});
  // Ladeluke mit Winde
  B.boxC(.16,.16,1.3,C.wd2,-1.35,H+1.55,fz+.5,0,0,0,1.05,.02);B.cylC(.012,.012,1.6,C.dk,-1.35,H+.7,fz+1.05,0,0,0,5,1.3);sack(B,h,-1.35,H-.6,fz+1.05);
  // Rad mit Rinne
  B.sub(-w/2-.78,1.05,-.1,0,b=>{const r=new B.constructor(false);rad(r,h,st===2?1.5:1.78,.82);b.list.push(r.geo())});
  B.boxC(.12,1.5,.3,C.wd2,-w/2-1.42,.6,-.1,0,0,0,1,.03);
  const ry=2.98,rl=3.4;for(const[x,y,ww,hh]of[[0,0,.8,.07],[-.38,.17,.07,.36],[.38,.17,.07,.36]])B.boxC(ww,hh,rl,C.wd,-w/2-.78+x,ry+y,-fz-.35,.05,0,0,HOLZ,.02);B.boxC(.66,.05,rl+.06,C.wh,-w/2-.78,ry+.17,-fz-.33,.05,0,0,[.5,.78,1.05],.01);
  for(const z of[-fz-1.8,-fz-.5])for(const s of[-1,1])B.boxC(.12,ry+.1,.12,C.wd2,-w/2-.78+s*.42,ry/2,z,0,0,s*.03,1.02,.02);
  // Wasser fällt auf das Rad, Gischt
  B.boxC(.6,.05,.5,C.wh,-w/2-.78,ry+.08,1.43-fz+.1,.5,0,0,[.6,.85,1.1],.02);for(let i=0;i<9;i++)B.orb(.1+.05*(i%3),C.wh,-w/2-.78+((i*.37)%1-.5)*.8,-.32+.05*(i%2),1.1+((i*.61)%1)*.8,1.3,.6,1.3,[.95,1.02,1.1],8);
  // Steg, Säcke, Mühlstein am Haus
  pfl(B,h,-1.4,2.7,fz+.1,fz+2,4);for(const[x,z,b]of[[1.75,fz+.65,[.35,.62,.95]],[2.2,fz+.5,[.95,.75,.3]],[2.05,fz+1.05,[.35,.62,.95]]])sack(B,h,x,.02,z,[1,.9,.7],1,b);stein(B,h,-1.4,.5,fz+.5,.5,.17,PI/2-.2);
  lantern(B,1.4,2.05,fz+.12);if(st>2){efeu(B,w/2-.3,.3,2.6,fz+.14,2);flowers(B,-w/2+.2,-.3,fz+.5,fz+.9,9,3);
   // Anbau rechts: Ölpresse unter Schleppdach
   B.box(1.9,.2,3,C.sn,w/2+.95,0,-.5,0,.88,.04);for(const z of[-1.9,.9])B.box(.16,2.1,.16,C.wd2,w/2+1.75,.2,z,0,1.05,.03);B.boxC(2.35,.12,3.5,C.rf,w/2+.95,2.62,-.5,0,0,-.27,[.86,.8,.78],.03);for(let i=0;i<5;i++)B.boxC(.46,.09,3.5,C.rf,w/2+.05+i*.45,2.93-i*.125,-.5,0,0,-.3,DACHROT.map(v=>v*(i%2?1:.93)),.03);
   const px=w/2+.95,pz=.1;for(const s of[-1,1])B.box(.17,1.5,.2,C.wd,px+s*.5,.2,pz,0,HOLZ,.03);B.boxC(1.35,.2,.24,C.wd,px,1.72,pz,0,0,0,HELL,.03);B.cylC(.075,.075,.85,C.sn,px,1.35,pz,0,0,0,10,[1.1,1.1,1.15]);B.cyl(.3,.27,.42,C.wd,px,.42,pz,16,HOLZ);B.box(1.2,.22,.6,C.wd2,px,.2,pz,0,1,.03);B.cylC(.025,.025,1.1,C.wd,px,1.92,pz,0,.5,PI/2,8,HELL);B.cyl(.09,.11,.26,C.st,px+.45,.42,pz+.5,12,[1.05,.72,.2]);B.cyl(.09,.11,.26,C.st,px+.7,.2,pz+.75,12,[1.05,.72,.2])}}

 /* ---------- 2. PFERDEMÜHLE: runder Schuppen, innen geht das Kaltblut im Kreis ---------- */
 function pferd(b,h){const{C,THREE}=h,F=[1.05,.72,.46],F2=[.95,.62,.38],M=[1.25,1.1,.85];// schaut nach +x
  b.blob(.52,C.wd,0,1.18,0,1.62,1,1,F,.03,1,3);b.blob(.47,C.wd,-.62,1.24,0,1.05,1.02,1.02,F,.03,2,3);b.blob(.43,C.wd,.56,1.22,0,1,1.05,.95,F,.03,3,3);
  b.cylC(.23,.36,.95,C.wd,.98,1.66,0,0,0,-.62,14,F);b.blob(.25,C.wd,1.34,2.02,0,1.15,1,.86,F,.02,4,3);b.cylC(.15,.21,.5,C.wd,1.6,1.86,0,0,0,-2.0,12,F);b.blob(.165,C.wh,1.76,1.76,0,1.05,.95,1,[.9,.72,.62],.02,5,2);b.boxC(.34,.05,.09,C.wh,1.58,1.99,0,0,0,-.55,1,.02);
  for(const s of[-1,1]){b.orb(.036,C.dk,1.46,2.07,s*.195,1,1.15,.6,.7,9);b.orb(.012,C.wh,1.475,2.085,s*.215,1,1,1,1.2,6);b.orb(.03,C.dk,1.85,1.8,s*.07,1,1,.7,.6,7);b.g(new THREE.ConeGeometry(.07,.2,8),C.wd,1.24,2.29,s*.12,s*.2,0,.1,1,1,1,F2)}
  for(let i=0;i<8;i++){const u=i/7;b.blob(.13,C.wh,1.22-u*.62,2.24-u*.6,.03*Math.sin(i*3),.9,1.15,.8,M,.12,i,1)}b.blob(.11,C.wh,1.4,2.24,0,1.3,.7,.8,M,.1,3,1);
  for(const[x,s,k]of[[.62,1,.12],[.62,-1,-.16],[-.72,1,-.12],[-.72,-1,.15]]){b.cylC(.13,.2,.62,C.wd,x+k*.35,.82,s*.24,0,0,k,12,F);b.cylC(.105,.12,.45,C.wd,x+k*.95,.38,s*.24,0,0,k*.4,12,F2);b.cylC(.13,.2,.24,C.wh,x+k*1.1,.15,s*.24,0,0,0,12,M);b.cylC(.14,.155,.08,C.dk,x+k*1.1,.04,s*.24,0,0,0,12,.9)}
  b.cylC(.05,.1,.75,C.wh,-1.16,1.02,0,0,0,-.18,10,M);b.blob(.13,C.wh,-1.2,.7,0,.8,1.7,.8,M,.12,2,1);
  // Kummet und Geschirr
  b.g(new THREE.TorusGeometry(.37,.075,10,26),C.dk,.74,1.4,0,0,PI/2,.5,1,1.12,1,[1.2,.55,.4]);b.g(new THREE.TorusGeometry(.5,.028,8,30),C.dk,-.1,1.2,0,0,PI/2,0,1,1,1,.8);for(const s of[-1,1])b.boxC(1.5,.06,.03,C.dk,-.1,1.15,s*.52,0,0,.03,.8,.01)}
 function ross(B,h,st=3){const{C,THREE,lantern,flowers,kranz,planks}=h,n=8,R=3.5,yH=2.75,zR=.0,CO=Math.cos(PI/8);const stroh=[.8,.79,1.02];
  const okt=(ao,au,hh)=>{const g=new THREE.CylinderGeometry(ao/CO,au/CO,hh,8,1).rotateY(PI/8).toNonIndexed();g.computeVertexNormals();return g};
  B.g(okt(R+.05,R+.1,.12),C.sn,0,.04,0,0,0,0,1,1,1,.86);B.g(okt(R-.12,R-.12,.05),C.so,0,.11,0,0,0,0,1,1,1,[1.25,1.1,.9]);
  // ausgetretener Kreis
  B.g(new THREE.TorusGeometry(2.25,.42,6,40),C.so,0,.08,0,PI/2,0,0,1,1,.18,[1.05,.9,.76]);
  for(let k=0;k<8;k++)B.sub(0,0,0,(k+.5)*PI/4,b=>{const r=R/CO-.16;b.box(.26,.16,.26,C.sn,0,.1,r,0,.92,.04);b.box(.17,yH,.17,C.wd2,0,.2,r,0,1.05,.03);if(st>1)b.boxC(.09,.75,.09,C.wd2,0,yH-.2,r-.27,-.75,0,0,1.05,.02)});
  for(let k=0;k<8;k++)B.sub(0,0,0,k*PI/4,b=>{const L=2*R*Math.tan(PI/8);b.boxC(L+.1,.18,.18,C.wd2,0,yH+.2,R-.12,0,0,0,1.04,.03);for(const s of[-1,1])b.boxC(.09,.7,.09,C.wd2,s*(L/2-.3),yH-.08,R-.12,0,0,s*.75,1.05,.02);
   if(k>1&&k<7){planks(b,L-.2,.85,.07,C.wd,0,.18,R-.13,7,HOLZ);b.boxC(L-.1,.08,.15,C.wd,0,1.06,R-.13,0,0,0,HELL,.02)}});
  // Achse mit großem Kammrad
  B.cyl(.16,.18,3.1,C.wd2,0,.1,0,14,1.08);B.cyl(.42,.46,.16,C.sn,0,.1,0,18,.9);if(st>1){B.g(new THREE.TorusGeometry(1.15,.1,8,40),C.wd,0,2.42,0,PI/2,0,0,1,1,1,HOLZ);for(let i=0;i<6;i++)B.boxC(1.2,.1,.13,C.wd,Math.cos(i*PI/3)*.6,2.42,-Math.sin(i*PI/3)*.6,0,i*PI/3,0,HELL,.02);for(let i=0;i<24;i++)B.boxC(.07,.17,.07,C.wd2,Math.cos(i*PI/12)*1.17,2.3,Math.sin(i*PI/12)*1.17,0,0,0,1.1,.01)}
  const a=-1.05;B.sub(0,0,0,a,b=>{b.boxC(2.5,.13,.13,C.wd,1.2,1.12,0,0,0,0,HELL,.02);b.sub(2.25,.1,0,-PI/2-.12,q=>pferd(q,h))});
  // Dach: Zelt aus Strohlagen, bei Stufe 1 nur die Sparren
  if(st===1){for(let k=0;k<8;k++)B.sub(0,0,0,(k+.5)*PI/4,b=>b.boxC(.12,.12,4.5,C.wd,0,yH+1.3,2.0,.5,0,0,HELL,.02));for(let i=0;i<5;i++)B.boxC(.62,.42,.42,C.st,-3.1+(i%3)*.65,.24+(i>2?.42:0),R+.6,0,.05*i,0,[1.05,.92,.6],.06)}
  else{const lag=7;for(let j=0;j<lag;j++){const r0=(R+.55)*(1-j/lag)+.12,r1=(R+.55)*(1-(j+1)/lag)+.02,y=yH+.18+j*.31;B.g(okt(r1+.12,r0,.42),C.st,0,y+.2,0,0,0,0,1,1,1,stroh.map(v=>v*(j%2?1:.92)));}
   for(let k=0;k<8;k++)B.sub(0,0,0,(k+.5)*PI/4,b=>b.boxC(.3,.14,4.6,C.st,0,yH+1.42,2.05,.51,0,0,stroh.map(v=>v*.82),.06));
   B.cyl(.34,.42,.42,C.wd,0,yH+2.25,0,10,HOLZ);B.cone(.62,.6,C.st,0,yH+2.62,0,10,stroh);B.sub(0,yH+3.15,0,.4,b=>{b.cylC(.02,.02,.5,C.dk,0,.2,0,0,0,0,6,1);pferdchen(b,h)});if(h.SEA==='winter')for(let j=0;j<3;j++)B.g(okt(1.9-j*.62,2.5-j*.62,.34),C.wh,0,yH+1.42+j*.4,0,0,0,0,1,1,1,[1.02,1.03,1.06])}
  // Mahlhaus rechts: hier laufen die Steine
  if(st>1)B.sub(R+1.25,0,-.35,0,b=>{const w=2.5,d=3,H=2.15,fz=d/2;b.box(w+.16,.25,d+.16,C.sn,0,0,0,0,.88,.04);b.box(w,.8,d,C.br,0,.2,0,0,[.98,.92,.88]);b.box(w-.08,H-.9,d-.08,C.wh,0,1,0,0,CREME);for(let k=0;k<4;k++){const ww=k%2?d:w,z=k%2?w/2:fz;b.sub(0,0,0,k*PI/2,q=>{h.klinker(q,ww-.1,.72,0,.24,z+.004,30+k,.4);fach(q,h,ww,H-1,1.02,z+.02,3,[0,2])})}
    h.gableZ(b,0,H,0,w,d,1.45,C.wh,CREME,C.rf,DACHROT,.35,{barge:C.wd,wulst:.45});tuer(b,h,-.35,.22,fz+.02,.8,1.6);h.win(b,.72,1.62,fz+.03,.42,.5,{box:1});h.win(b,0,H+.62,fz+.03,.4,.4,{});kranz(b,-.35,1.35,fz+.18,.14);lantern(b,-1.02,1.5,fz+.12)});
  if(st>1){for(const[x,z,t]of[[R+2.15,1.75,[.35,.62,.95]],[R+1.75,1.95,[.95,.75,.3]]])sack(B,h,x,.02,z,[1,.9,.7],1,t);stein(B,h,R+.25,.42,2.1,.42,.16,PI/2-.25)}
  // Heuraufe, Tränke
  B.sub(-R-.5,0,1.1,PI/2,b=>{b.box(1.5,.4,.5,C.wd,0,.12,0,0,HOLZ,.04);b.box(1.34,.05,.36,C.wh,0,.46,0,0,[.55,.8,1.05]);for(const s of[-1,1])b.box(.12,.52,.56,C.wd2,s*.6,0,0,0,1,.02)});if(st>2){flowers(B,-2.2,2.2,R+.25,R+.6,16,5);h.bush(B,-R-.4,-1.2,.7,C.lf,h.LAUB(),3)}}
 const pferdchen=(b,h)=>{const{C}=h,D=[.75,.75,.8];b.boxC(.5,.16,.03,C.dk,0,.55,0,0,0,0,D,.03);for(const x of[-.2,-.12,.12,.2])b.boxC(.04,.2,.03,C.dk,x,.4,0,0,0,x*.6,D);b.boxC(.09,.26,.03,C.dk,.25,.7,0,0,0,-.5,D);b.boxC(.2,.09,.03,C.dk,.35,.82,0,0,0,-.2,D)};

 /* ---------- 3. TRECKERSCHUPPEN: der alte Bulldog treibt über einen Riemen mehrere Maschinen an ---------- */
 function lanz(B,h){const{C,THREE}=h,bl=[.62,.72,1.0],ro=[1.05,.5,.45];for(const s of[-1,1]){B.cylC(.78,.78,.42,C.dk,-.55,.78,s*.78,PI/2,0,0,22,.9);B.cylC(.5,.5,.44,C.rd,-.55,.78,s*.78,PI/2,0,0,18,.9);B.cylC(.14,.14,.48,C.dk,-.55,.78,s*.78,PI/2,0,0,12,1.2);for(let i=0;i<14;i++){const a=i/14*TAU;B.boxC(.11,.1,.44,C.dk,-.55+Math.cos(a)*.79,.78+Math.sin(a)*.79,s*.78,0,0,a,.75,.02)}B.cylC(.42,.42,.24,C.dk,1.15,.42,s*.55,PI/2,0,0,18,.9);B.cylC(.25,.25,.26,C.rd,1.15,.42,s*.55,PI/2,0,0,16,.9);B.boxC(1.05,.08,.42,C.sl,-.55,1.62,s*.78,0,0,0,bl,.04);B.boxC(.1,.6,.42,C.sl,-.02,1.35,s*.78,0,0,.3,bl,.03)}
  B.boxC(2.1,.62,.62,C.sl,.5,1.05,0,0,0,0,bl,.12);B.cylC(.36,.36,.42,C.sl,1.5,1.05,0,0,0,PI/2,20,bl);B.cylC(.2,.2,.1,C.dk,1.74,1.12,0,0,0,PI/2,16,1.2);B.cyl(.09,.09,1.15,C.dk,.95,1.3,0,12,1.1);B.cyl(.14,.09,.2,C.dk,.95,2.35,0,12,1.1);B.boxC(.5,.1,.5,C.dk,-.75,1.45,0,0,0,0,1,.04);B.boxC(.1,.45,.5,C.dk,-1.02,1.68,0,0,0,.15,1,.04);B.cylC(.02,.02,.6,C.dk,-.25,1.62,0,0,0,.7,6,1.3);B.g(new THREE.TorusGeometry(.2,.024,8,22),C.dk,-.44,1.84,0,0,PI/2,0,1,1,1,1.2);B.cylC(.36,.36,.16,C.wd2,.62,1.05,.5,PI/2,0,0,22,1.15);B.cylC(.07,.07,.2,C.dk,.62,1.05,.5,PI/2,0,0,10,1.4)}
 function riemen(B,h,x0,y0,r0,x1,y1,r1,z){const{C}=h,L=Math.hypot(x1-x0,y1-y0),a=Math.atan2(y1-y0,x1-x0),nx=-Math.sin(a),ny=Math.cos(a);for(const s of[-1,1]){const ax=x0+nx*r0*s,ay=y0+ny*r0*s,bx=x1+nx*r1*s,by=y1+ny*r1*s,l=Math.hypot(bx-ax,by-ay),w=Math.atan2(by-ay,bx-ax);B.boxC(l,.022,.13,C.wd2,(ax+bx)/2,(ay+by)/2-(s<0?.05:.02),z,0,0,w,[.95,.62,.42])}}
 function trecker(B,h,st=3){const{C,THREE,lantern,planks,win,flowers}=h,w=st===1?3.4:st===2?5.4:7.4,d=3.4,H=2.9,x0=-1.2,cx=x0+w/2;
  B.box(w+.3,.14,d+.3,C.sn,cx,0,0,0,.86,.04);for(let i=0;i<Math.round(w/.42);i++)B.boxC(.4,.05,d,C.wd,x0+.21+i*.42,.16,0,0,0,0,[1,.88,.7].map(v=>v*(i%2?1:.93)),.01);
  const N=Math.round(w/2);for(let i=0;i<=N;i++)for(const s of[-1,1])B.box(.2,s>0?H:H+.75,.2,C.wd2,x0+i*w/N,.14,s*(d/2-.05),0,1.05,.03);
  planks(B,w,2.6,.09,C.wd,cx,.16,-d/2-.02,Math.round(w/.3),[.98,.82,.62]);for(const s of[0,1])B.sub(x0+s*w,0,0,PI/2,b=>planks(b,d-.1,s?2.3:2.3,.08,C.wd,0,.16,0,9,[.94,.8,.62]));
  B.boxC(w+.1,.2,.2,C.wd2,cx,H+.02,d/2-.05,0,0,0,1.05,.03);for(let i=0;i<=N;i++)B.boxC(.12,.7,.12,C.wd2,x0+i*w/N+(i===N?-.25:.25),H-.25,d/2-.05,0,0,i===N?-.75:.75,1.05,.02);
  // Pultdach aus Blechtafeln, Stufe 3 mit Pfannen
  const an=Math.atan2(.78,d);for(let i=0;i<Math.round(d/.45)+3;i++)B.boxC(w+.9,.11,.52,C.rf,cx,H+.42+i*.108-.14,d/2+.5-i*.47,an,0,0,(st>2?DACHROT:[.8,.78,.78]).map(v=>v*(i%2?1:.92)),.035);if(h.SEA==='winter')B.boxC(w+.8,.13,d+.6,C.wh,cx,H+.98,-.1,an,0,0,[1.02,1.03,1.06],.05);
  // Transmission: lange Welle unter dem Dach mit Scheiben
  const yw=2.5,zw=-.35;B.cylC(.05,.05,w+.7,C.sn,cx-.3,yw,zw,0,0,PI/2,10,[1.1,1.1,1.15]);const MA=[[.35],[2.35],[4.4]].slice(0,st).map(q=>q[0]+x0+.3);
  const scheibe=(x,y,r,z=zw)=>{B.cylC(r,r,.15,C.wd,x,y,z,0,0,PI/2,22,HOLZ);B.cylC(r*.25,r*.25,.17,C.dk,x,y,z,0,0,PI/2,12,1.2)};
  // Antrieb: links außen steht der Bulldog quer davor
  scheibe(x0-.45,yw,.42);const RI=(x,ya,ra,yb,rb,za,zb)=>{const L=Math.hypot(yb-ya,zb-za),a=Math.atan2(zb-za,yb-ya);for(const s of[-1,1]){const oy=-Math.sin(a)*s,oz=Math.cos(a)*s,y1=ya+oy*ra,z1=za+oz*ra,y2=yb+oy*rb,z2=zb+oz*rb;B.boxC(.12,Math.hypot(y2-y1,z2-z1),.022,C.wd2,x,(y1+y2)/2,(z1+z2)/2,Math.atan2(z2-z1,y2-y1),0,0,[.95,.62,.42])}};
  B.sub(x0-.95,0,2.7,-PI/2,b=>lanz(b,h));RI(x0-.45,1.05,.36,yw,.42,2.08,zw);
  MA.forEach((x,i)=>{scheibe(x,yw,.26);
   if(i===0){// Mahlstuhl
    B.cyl(.52,.56,.62,C.wd,x,.19,.1,18,HOLZ);for(const y of[.3,.72])B.g(new THREE.TorusGeometry(.56,.02,6,26),C.dk,x,y,.1,PI/2,0,0,1,1,1,1.3);B.cyl(.46,.46,.16,C.sn,x,.8,.1,22,[.95,.93,.88]);B.g(new THREE.CylinderGeometry(.42,.12,.4,4,1,true),C.wd,x,1.3,.1,0,PI/4,0,1,1,1,HELL);for(const s of[-1,1])B.boxC(.06,.5,.06,C.wd2,x+s*.3,1.2,.1,0,0,s*-.1,1);B.boxC(.26,.05,.55,C.wd,x,.62,.78,.45,0,0,HELL,.01);sack(B,h,x,.18,1.15,[1,.95,.82],1.05);RI(x,1.05,.18,yw,.26,-.45,zw);B.cylC(.18,.18,.13,C.wd,x,1.05,-.45,0,0,PI/2,16,HOLZ)}
   if(i===1){// Haferquetsche, grün, mit Schwungrad
    B.box(.8,.75,.7,C.sn,x,.45,0,0,[.42,.72,.5],.06);for(const a of[-1,1])for(const b of[-1,1])B.box(.1,.32,.1,C.sn,x+a*.32,.16,b*.26,0,[.35,.6,.42],.02);B.g(new THREE.CylinderGeometry(.5,.2,.42,4,1,true),C.sn,x,1.4,0,0,PI/4,0,1,1,1,[.5,.82,.58]);B.g(new THREE.TorusGeometry(.42,.05,8,28),C.dk,x+.5,.85,0,0,PI/2,0,1,1,1,1.2);for(let k=0;k<5;k++)B.boxC(.04,.8,.05,C.dk,x+.5,.85,0,k*PI/5,0,0,1.2);B.boxC(.4,.05,.5,C.sn,x,.5,.55,.5,0,0,[.5,.82,.58],.01);B.cyl(.3,.24,.32,C.wd,x,.17,.95,16,HOLZ);B.blob(.26,C.st,x,.48,.95,1,.35,1,[1.1,.98,.72],.1,2,2);RI(x,.95,.18,yw,.26,-.45,zw)}
   if(i===2){// Ölpresse mit Spindel
    for(const s of[-1,1])B.box(.18,1.55,.22,C.wd2,x+s*.5,.16,0,0,1.08,.03);B.boxC(1.4,.22,.26,C.wd2,x,1.72,0,0,0,0,1.1,.03);B.box(1.3,.24,.7,C.wd,x,.16,0,0,HOLZ,.03);B.cyl(.32,.3,.5,C.wd,x,.4,0,18,HELL);for(const y of[.5,.8])B.g(new THREE.TorusGeometry(.325,.018,6,24),C.dk,x,y,0,PI/2,0,0,1,1,1,1.3);B.cylC(.08,.08,.95,C.sn,x,1.35,0,0,0,0,12,[1.1,1.1,1.15]);B.g(new THREE.TorusGeometry(.38,.035,8,26),C.dk,x,1.95,0,PI/2,0,0,1,1,1,1.2);for(const q of[[.35,.75],[.58,.62],[.05,.85]])B.cyl(.085,.1,.3,C.st,x+q[0]-.3,.17,q[1]+.2,12,[1.05,.72,.2])}});
  lantern(B,x0+w+.05,1.7,d/2+.12);if(st>2){flowers(B,x0+2,x0+w,d/2+.3,d/2+.6,12,4);for(const[x,z]of[[x0+w-.6,1.15],[x0+w-.2,1.35]])sack(B,h,x,.17,z,[1,.9,.7],1,[.95,.75,.3])}
  // Blechschild auf dem Dach
  if(st>1)B.sub(cx,H+.42,d/2+.55,0,b=>{b.boxC(2,.5,.06,C.wd,0,.2,0,-.12,0,0,HELL,.03);for(const s of[-1,1])b.boxC(.07,.5,.07,C.wd2,s*.75,-.05,-.06,0,0,0,1);b.sub(0,.2,.045,0,q=>{for(let i=0;i<3;i++)q.orb(.075,C.st,-.5+i*.5,0,0,1,1.5,.4,[1.15,.92,.42],10)})})}

 /* ---------- 4. SPEICHER: schmales Fachwerkhaus, mit jeder Stufe kommt ein Stockwerk dazu ---------- */
 function speicher(B,h,st=3){const{C,THREE,win,kranz,lantern,klinker,gableZ,efeu,flowers,planks}=h,w=3.7,d=3.7,E=[2.25,1.95,1.85].slice(0,st);let y=.3,u=0;
  B.box(w+.3,.34,d+.3,C.sn,0,0,0,0,.86,.05);
  E.forEach((hh,j)=>{const W=w+j*.3,D=d+j*.3,fz=D/2;
   if(j){B.box(W+.04,.2,D+.04,C.dk,0,y-.06,0,0,DUNK,.03);for(let k=0;k<4;k++)B.sub(0,0,0,k*PI/2,b=>{for(let i=0;i<6;i++){b.boxC(.17,.17,.3,C.dk,(i-2.5)*(W-.3)/5,y-.13,fz-.06,0,0,0,DUNK,.03)}});y+=.1}
   if(!j){B.box(W,hh,D,C.br,0,y,0,0,[.98,.92,.88]);for(let k=0;k<4;k++)B.sub(0,0,0,k*PI/2,b=>klinker(b,W-.1,hh-.1,0,y+.05,fz+.004,70+k,.42))}
   else{B.box(W-.08,hh,D-.08,C.wh,0,y,0,0,CREME);for(let k=0;k<4;k++)B.sub(0,0,0,k*PI/2,b=>fach(b,h,W,hh,y,fz+.02,4,k===0?[]:[0,3]))}
   if(!j){tuer(B,h,-.45,y,fz+.02,1.05,1.75);kranz(B,-.45,y+1.25,fz+.2,.16);win(B,1.15,y+1.25,fz+.02,.55,.6,{box:1});lantern(B,-1.35,y+1.25,fz+.14)}
   else if(j<E.length){// Ladeluke in der Mitte, Fenster daneben
    B.box(.92,1.3,.1,C.wd,0,y+.2,fz+.03,0,HELL,.02);for(const s of[-1,1])planks(B,.4,1.16,.07,C.gn,s*.21,y+.27,fz+.08,2,[1.05,1.12,1.05]);for(const s of[-1,1])win(B,s*(W/2-.55),y+hh*.62,fz+.03,.42,.6,{box:j===1})}
   B.sub(0,0,0,PI/2,b=>win(b,.2,y+hh*.62,W/2+.03,.62,.65,{shut:1}));B.sub(0,0,0,-PI/2,b=>win(b,-.2,y+hh*.62,W/2+.03,.62,.65,{shut:1}));y+=hh;u=j});
  const W=w+u*.3,D=d+u*.3,fz=D/2;gableZ(B,0,y,0,W,D,2.35,C.wh,CREME,C.rf,DACHROT,.42,{barge:C.wd,wulst:.48});for(const yy of[y+.08,y+.95])B.boxC(yy>y+.5?W*.6:W,.14,.12,C.dk,0,yy,fz+.03,0,0,0,DUNK,.02);for(const s of[-1,1])B.boxC(.13,1.1,.12,C.dk,s*.85,y+.6,fz+.03,0,0,0,DUNK,.02);
  win(B,0,y+.52,fz+.04,.5,.5,{});
  // Kranbalken mit Seil und Sack
  B.boxC(.17,.17,1.5,C.wd2,0,y+1.72,fz+.55,0,0,0,1.08,.03);B.boxC(.1,.7,.1,C.wd2,0,y+1.42,fz+.3,.75,0,0,1.05,.02);B.cylC(.17,.17,.09,C.wd,0,y+1.55,fz+1.15,0,0,PI/2,16,HELL);const ys=st===1?y-.35:y-1.7;B.cylC(.014,.014,y+1.5-ys-.5,C.wd,.0,(y+1.5+ys+.5)/2,fz+1.3,0,0,0,6,[1.2,1,.7]);sack(B,h,0,ys,fz+1.3,[1,.9,.7],1.05);
  // Außentreppe rechts, sobald es ein Obergeschoss gibt
  if(st>1){const n=8;for(let i=0;i<n;i++){B.boxC(.95,.08,.34,C.wd,W/2+.62-u*.0,.42+i*.265,1.55-i*.36,0,0,0,HELL.map(v=>v*(i%2?1:.93)),.02)}for(const s of[-1,1])B.boxC(.09,.24,3.55,C.wd2,W/2+.62+s*.46,1.2,.3,.635,0,0,1.02,.02);for(let i=0;i<4;i++)B.box(.08,.85,.08,C.wd2,W/2+1.08,.42+i*.66,1.5-i*.9,0,1.05,.02);B.boxC(.08,.08,3.6,C.wd,W/2+1.08,2.18,.18,.635,0,0,HOLZ,.02);B.box(1.1,.1,1.1,C.wd,W/2+.58,2.42,-1.55,0,HELL,.02);for(const z of[-1.05,-2.05])B.box(.14,2.4,.14,C.wd2,W/2+1.05,.02,z,0,1.02,.02)}
  pfl(B,h,-1.8,2.2,fz+.1,fz+1.9,6);for(const[x,z,t]of[[1.05,fz+.55,[.35,.62,.95]],[1.5,fz+.4,[.95,.75,.3]],[1.4,fz+.95,[.45,.75,.5]]])sack(B,h,x,.02,z,[1,.9,.7],1,t);
  B.sub(-1.75,0,fz+.75,.35,b=>{// Sackkarre
   for(const s of[-1,1]){b.boxC(.06,1.5,.06,C.wd,s*.2,.72,0,-.4,0,0,HELL,.015);b.cylC(.17,.17,.07,C.dk,s*.3,.17,-.02,0,0,PI/2,16,1)}for(const q of[.35,.8,1.2])b.boxC(.44,.05,.05,C.wd2,0,q,.12-q*.38+.1,-.4,0,0,1.05);b.boxC(.46,.04,.3,C.dk,0,.06,.36,0,0,0,1.1);sack(b,h,0,.12,.3,[1,.95,.82],.95,[.35,.62,.95])});
  if(st>2){efeu(B,-W/2+.75,.3,2,d/2+.12,5);flowers(B,-1.9,-1.1,d/2+.35,d/2+.6,6,3)}}
 return{wasser,ross,trecker,speicher,pferd,sack}})();
