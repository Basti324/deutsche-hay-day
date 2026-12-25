/* ENTWURF, nicht im Spiel: Häuser mit eigener Form, eigenem Dach und eigener Farbe (Bastian, 25.12.2026: „sehen am Ende alle sehr gleich aus“).
   Vorderseite +z, Boden y=0. HAEUSER.backhaus|scheune|huehner|schweine(B,h), h = Baukasten aus world.js (siehe LIESMICH.md) */
const HAEUSER=(()=>{const PI=Math.PI,TAU=PI*2,SAND=[1.02,.88,.62],HELL=[1.2,1.05,.82];
 const viel=(i,j)=>.86+.07*((i*5+j*3)%5);
 // Schindelreihen auf einem Kegel
 const kegel=(B,C,R,r1,y0,y1,z0,n,t)=>{const L=Math.hypot(R-r1,y1-y0),a=Math.atan2(y1-y0,R-r1);B.cylC(r1,R,y1-y0,C.wd2,0,(y0+y1)/2-.06,z0,0,0,0,40,.7);
  for(let k=0;k<n;k++){const u=k/n,r=R+(r1-R)*u,y=y0+(y1-y0)*u,m=Math.max(8,Math.round(TAU*r/.42)),b=TAU*r/m;for(let i=0;i<m;i++){const w=(i+(k%2)*.5)/m*TAU,v=viel(i,k);B.sub(0,0,z0,w,q=>q.boxC(b*.96,.07,L/n*1.35,C.wd,0,y+.08,r-.1,a,0,0,t.map(e=>e*v),.02))}}};
 const bogenTuer=(B,C,w,hh,z,t)=>{const n=5,p=w/n;for(let i=0;i<n;i++){const x=-w/2+(i+.5)*p,H=hh-w/2+Math.sqrt(Math.max(0,w*w/4-x*x));B.box(p-.02,H,.12,C.wh,x,0,z,0,t.map(v=>v*(i%2?1:.92)),.02)}for(const y of[.45,1.25])B.box(w*.8,.09,.04,C.dk,0,y,z+.07,0,1,.01);B.orb(.055,C.st,w*.3,hh*.5,z+.12,1,1,1,1.1,8)};
 const bogenStein=(B,C,w,hh,z,t)=>{const r=w/2+.16;for(let i=0;i<=10;i++){const a=PI*i/10;B.boxC(.3,.32,.4,C.wh,-Math.cos(a)*r,hh-w/2+Math.sin(a)*r,z,0,0,PI/2-a,t.map(v=>v*(i%2?1:.9)),.05)}for(const s of[-1,1])for(let i=0;i<3;i++)B.boxC(.34,.42,.4,C.wh,s*r,.22+i*.44,z,0,0,0,t.map(v=>v*(i%2?.9:1)),.05)};

 // BACKHAUS: runder Turm aus Sandstein, Holzschindeln, dicker Schornstein, blaue Tür
 function backhaus(B,h){const{C,win,lantern,flowers,THREE}=h,R=2,H=2.5;B.cyl(R-.06,R,H,C.wh,0,0,0,44,SAND);
  for(let j=0;j<8;j++)for(let i=0;i<20;i++){const a=(i+(j%2)*.5)/20*TAU;if(Math.abs(Math.sin(a/2))<.2&&j<7)continue;const v=viel(i,j);B.sub(0,0,0,a,q=>q.boxC(.56,.27,.12,C.wh,0,.17+j*.31,R-.02-.007*j,0,0,0,SAND.map(e=>e*v*1.04),.05))}
  kegel(B,C,2.65,.14,H-.1,H+2.5,0,9,[.82,.66,.5]);B.orb(.16,C.st,0,H+2.62,0,1,1.2,1,1.1,10);
  bogenTuer(B,C,1.1,2,R+.02,[.16,.42,.72]);bogenStein(B,C,1.1,2,R-.02,[1.1,1,.8]);B.box(1.6,.14,.6,C.sn,0,0,R+.35,0,1,.05);
  // Ofen als runder Anbau, vorne das Feuerloch
  B.sub(2.3,0,.4,.5,q=>{q.g(new THREE.SphereGeometry(1.25,26,14,0,TAU,0,PI/2),C.wh,0,.55,0,0,0,0,1,1,1,[1.08,.98,.82]);q.cyl(1.25,1.32,.6,C.wh,0,0,0,30,SAND.map(v=>v*.9));q.g(new THREE.CylinderGeometry(.42,.42,.3,22,1,false),C.dk,0,.95,1.12,PI/2,0,0,1,1,1,.5);q.g(new THREE.CircleGeometry(.36,20),C.gl,0,.95,1.285,0,0,0,1,1,1,[1.6,.75,.2]);
   for(let i=0;i<=8;i++){const a=PI*i/8;q.boxC(.2,.2,.24,C.br,-Math.cos(a)*.52,.95+Math.sin(a)*.52,1.17,0,0,PI/2-a,[1.1,1,.95],.03)}q.box(1.3,.1,.45,C.sn,0,.5,1.25,0,1.05,.03);for(let i=0;i<3;i++)q.orb(.15,C.wd,-.35+i*.34,.68,1.36,1.3,.75,1,[1.35,.95,.5],12)});
  B.cyl(.34,.42,3.3,C.wh,1.9,1.2,-.7,20,SAND.map(v=>v*.95));B.cyl(.46,.4,.3,C.wh,1.9,4.4,-.7,20,SAND);B.cyl(.27,.27,.06,C.dk,1.9,4.68,-.7,16,.5);
  B.sub(0,0,0,-.75,q=>{win(q,0,1.5,R+.06,.6,.7,{box:1})});for(let i=0;i<9;i++)B.cylC(.13,.13,.7,C.wd2,-2.3+(i%3)*.27+(i>5?.14:0),.14+Math.floor(i/3)*.24,1.25,PI/2,0,0,10,[1.1,.95,.75]);
  // Brezel als Schild
  B.box(.08,.08,.9,C.dk,-.95,2.15,R-.1,0,1,.02);for(const s of[-1,1])B.g(new THREE.TorusGeometry(.17,.055,8,20),C.wd,-.95,1.78,R+.55+s*.15,0,PI/2,0,1,1,1,[1.4,.9,.45]);lantern(B,.95,1.85,R-.12);flowers(B,-2.4,-1,R+.1,R+.6,8,4)}

 // SCHEUNE: dunkles Holz, rundes Blechdach, gelbe Tore, dazu ein Silo
 function scheune(B,h){const{C,planks,lantern,win,THREE}=h,w=7,d=5.4,H=2.6,RR=w/2+.35,hh=2.7,DUN=[.42,.4,.44],BL=[.56,.68,.76];
  B.box(w+.2,.35,d+.2,C.sn,0,0,0,0,.95,.04);B.box(w-.2,H,d-.2,C.wd2,0,.3,0,0,.5);
  const bretter=(b,W,z)=>{const n=Math.round(W/.36);for(let i=0;i<n;i++)b.box(W/n-.025,H,.08,C.wd,-W/2+(i+.5)*W/n,.3,z,0,DUN.map(v=>v*(.9+.1*(i%3))),.015)};
  for(const s of[0,PI])B.sub(0,0,0,s,b=>bretter(b,w,d/2));for(const s of[PI/2,-PI/2])B.sub(0,0,0,s,b=>{bretter(b,d,w/2);for(const x of[-1.4,1.4])win(b,x,1.75,w/2+.07,.7,.7,{})});
  // Giebel folgt dem runden Dach
  const top=x=>H+.3+hh*Math.sqrt(Math.max(0,1-(x/RR)*(x/RR)));for(const s of[1,-1])for(let i=0;i<20;i++){const x=-w/2+(i+.5)*w/20;B.box(w/20-.025,top(x)-H-.3,.08,C.wd,x,H+.3,s*(d/2),0,DUN.map(v=>v*(.92+.1*(i%3))),.01)}
  const n=26;for(let i=0;i<n;i++){const a0=PI*i/n,a1=PI*(i+1)/n,x0=-Math.cos(a0)*RR,x1=-Math.cos(a1)*RR,y0=H+.3+Math.sin(a0)*hh,y1=H+.3+Math.sin(a1)*hh,L=Math.hypot(x1-x0,y1-y0);B.boxC(L+.03,.12,d+.9,C.wh,(x0+x1)/2,(y0+y1)/2+.05,0,0,0,Math.atan2(y1-y0,x1-x0),BL.map(v=>v*(i%2?1:.95)),.02);if(i%2)B.boxC(.07,.1,d+.92,C.wh,x1,y1+.13,0,0,0,Math.atan2(y1-y0,x1-x0),BL.map(v=>v*1.12),.02)}
  for(const s of[1,-1])for(let i=0;i<n;i++){const a=PI*(i+.5)/n;B.boxC(PI*RR/n+.05,.22,.1,C.wh,-Math.cos(a)*(RR+.02),H+.3+Math.sin(a)*(hh+.02),s*(d/2+.42),0,0,Math.atan2(hh*Math.cos(a),RR*Math.sin(a)),[1,.98,.92],.02)}
  // gelbes Tor
  const GE=[1.15,.78,.16];for(const s of[-1,1]){const x=s*.86;for(let i=0;i<5;i++)B.box(.32,2.5,.1,C.wh,x-.66+i*.33,.3,d/2+.08,0,GE.map(v=>v*(i%2?1:.93)),.02);B.box(1.68,.16,.05,C.wh,x,.42,d/2+.15,0,1,.01);B.box(1.68,.16,.05,C.wh,x,2.55,d/2+.15,0,1,.01);B.boxC(2.55,.14,.05,C.wh,x,1.56,d/2+.15,0,0,s*.95,1,.01)}B.box(3.9,.1,.14,C.dk,0,2.95,d/2+.14,0,1,.02);
  B.cylC(.62,.62,.12,C.wh,0,4.15,d/2+.04,PI/2,0,0,30,[1,.98,.92]);B.cylC(.5,.5,.14,C.gl,0,4.15,d/2+.05,PI/2,0,0,28,1);B.box(1,.07,.05,C.wh,0,4.12,d/2+.13,0,1);B.box(.07,1,.05,C.wh,0,3.65,d/2+.13,0,1);
  lantern(B,-2.35,2.3,d/2+.12);lantern(B,2.35,2.3,d/2+.12);for(let i=0;i<3;i++)B.box(.62,.55,.62,C.wd,-2.7+i*.5-(i>1?.75:0),(i>1?.55:0),d/2+.75,i*.12,HELL,.03);for(const[x,z]of[[2.5,.9],[3.1,.75]])B.cylC(.42,.42,.5,C.st,x,.42,d/2+z,0,0,PI/2,18,1)}

 // HÜHNERHAUS: buntes Haus auf Stelzen mit langer Leiter und Wellendach
 function huehner(B,h){const{C,win,THREE,flowers}=h,w=3,d=2.5,y=1.25,H=1.75,TK=[.2,.62,.62],WE=[1,.98,.92];
  for(const x of[-1.25,1.25])for(const z of[-1,1]){B.cyl(.1,.12,y,C.wd2,x,0,z,10,[1.1,.95,.8]);B.boxC(.09,.9,.09,C.wd2,x*.82,y-.32,z,0,0,x>0?-.75:.75,[1.1,.95,.8],.02)}
  B.box(w+.3,.14,d+.3,C.wd,0,y-.02,0,0,HELL,.03);const wand=(b,W,z)=>{for(let i=0;i<8;i++)b.box(W,H/8-.012,.09,C.wh,0,y+.12+i*H/8,z,0,TK.map(v=>v*(i%2?1:.94)),.02);for(const s of[-1,1])b.box(.15,H+.05,.13,C.wh,s*W/2,y+.1,z,0,WE,.02)};
  B.box(w-.1,H,d-.1,C.wh,0,y+.1,0,0,TK.map(v=>v*.7));for(const[a,W,z]of[[0,w,d/2],[PI,w,d/2],[PI/2,d,w/2],[-PI/2,d,w/2]])B.sub(0,0,0,a,b=>wand(b,W,z));
  // Dach: geschwungen, rosa Wellen
  const RO=[1.05,.5,.42],top=y+H+.1;for(const s of[1,-1])for(let k=0;k<6;k++){const u=k/6,x=1.95*(1-u),yy=top+1.35*Math.pow(u,.8)-.12,u2=(k+1)/6,yn=top+1.35*Math.pow(u2,.8)-.12,L=Math.hypot(1.95/6,yn-yy);for(let i=0;i<9;i++)B.boxC(L*1.3,.08,.36,C.wh,s*(x-1.95/12),(yy+yn)/2+.03*(i%2),-1.52+i*.38,0,0,-s*Math.atan2(yn-yy,1.95/6),RO.map(v=>v*viel(i,k)),.035)}
  for(const s of[1,-1])for(let i=0;i<7;i++){const x=-w/2+(i+.5)*w/7,hh=1.25*Math.pow(1-Math.abs(x)/1.95,.8);B.box(w/7-.015,hh,.09,C.wh,x,top-.04,s*(d/2-.02),0,WE,.01)}B.cylC(.1,.1,3.5,C.wh,0,top+1.28,0,PI/2,0,0,12,RO.map(v=>v*.85));
  // rundes Fenster, Klappe, Leiter
  B.cylC(.3,.3,.08,C.wh,0,top+.35,d/2+.03,PI/2,0,0,24,[1.1,.78,.2]);B.cylC(.22,.22,.1,C.gl,0,top+.35,d/2+.04,PI/2,0,0,22,1);win(B,.85,y+1.05,d/2+.06,.62,.62,{box:1});
  B.box(.74,.95,.08,C.dk,-.62,y+.12,d/2+.03,0,.5,.02);B.box(.98,.12,.1,C.wh,-.62,y+1.07,d/2+.07,0,WE,.02);for(const s of[-1,1])B.box(.12,1,.1,C.wh,-.62+s*.43,y+.1,d/2+.07,0,WE,.02);
  B.sub(-.62,0,d/2+.1,0,b=>{const L=2.7,a=Math.atan2(y,2.35);b.boxC(.62,.07,L,C.wd,0,y/2+.03,1.22,a,0,0,HELL,.02);for(let i=0;i<8;i++){const u=(i+.5)/8;b.boxC(.6,.05,.07,C.wd2,0,y*(1-u)+.09,.05+u*2.35,a,0,0,1,.01)}});
  for(const[x,z]of[[1.1,1.9],[-1.9,1.7]]){B.cylC(.36,.36,.16,C.st,x,.1,z,0,0,0,18,1);for(let i=0;i<3;i++)B.orb(.1,C.wh,x-.1+i*.11,.24,z+.05*(i%2),1,1.25,1,[1.05,.95,.85],10)}
  B.cyl(.025,.025,.8,C.dk,0,top+1.35,1.2,8);B.orb(.13,C.rd,0,top+2.2,1.2,1.4,1,.4,1,10);B.cone(.1,.28,C.rd,-.2,top+2.2,1.2,6,1,0,.6);B.orb(.07,C.rd,.18,top+2.36,1.2,1,1,.6,1,8);flowers(B,.4,1.6,1.4,2,7,5)}

 // SCHWEINESTALL: niedrig, Feldsteine, Grasdach mit Blumen
 function schweine(B,h){const{C,SEA,win,lantern,THREE}=h,w=4.6,d=3.4,H=1.7;const FS=[[.92,.9,.88],[.78,.76,.78],[1,.94,.82],[.7,.72,.76]];B.box(w-.1,H,d-.1,C.wh,0,0,0,0,[.62,.58,.54]);
  const wand=(b,W,z,sd,loch)=>{const nx=Math.round(W/.42);for(let j=0;j<5;j++)for(let i=0;i<nx;i++){const x=-W/2+(i+.5+(j%2?.25:-.1))*W/nx;if(loch&&loch.some(([a,c,o])=>Math.abs(x-a)<c&&j*.36<o))continue;b.orb(.25,C.wh,x,.17+j*.35,z,1.02+.1*((i+j)%3),.76,.5,FS[(i*3+j*2+sd)%4],10)}};
  B.sub(0,0,0,0,b=>wand(b,w,d/2,0,[[-1.1,.62,1.5],[1.1,.62,1.5]]));B.sub(0,0,0,PI,b=>wand(b,w,d/2,1));for(const s of[PI/2,-PI/2])B.sub(0,0,0,s,b=>wand(b,d,w/2,2));
  for(const x of[-1.1,1.1]){for(let i=0;i<3;i++)B.box(.92-.12*i*i*.5,.45,.1,C.dk,x,i*.42,d/2+.02,0,.35);for(let i=0;i<=8;i++){const a=PI*i/8;B.boxC(.22,.24,.34,C.br,x-Math.cos(a)*.58,.85+Math.sin(a)*.58,d/2+.05,0,0,PI/2-a,[1.05,.95,.9],.04)}for(const s of[-1,1])for(let i=0;i<2;i++)B.boxC(.24,.38,.34,C.br,x+s*.58,.2+i*.4,d/2+.05,0,0,0,[1.05-.1*i,.95,.9],.04);B.box(.95,.75,.08,C.wd,x,0,d/2+.24,0,[1.15,.62,.72],.03)}
  // Grasdach: dicke Polster auf Holz, Blumen darin
  const G=SEA==='herbst'?[1.25,.95,.5]:SEA==='winter'?[2.3,1.9,2.4]:[1,1.05,.8];for(const s of[1,-1]){const a=.42;B.boxC(2.95,.16,d+.9,C.wd,s*1.33,H+.52,0,0,0,-s*a,[1.05,.9,.7],.03);B.boxC(2.9,.26,d+.8,C.lf,s*1.33,H+.7,0,0,0,-s*a,G.map(v=>v*.75),.1);for(let i=0;i<6;i++)for(let j=0;j<9;j++){const x=(i+.5)/6*2.75,z=-d/2-.3+(j+.5)*(d+.6)/9;B.orb(.3,C.lf,s*(x+.03*(j%3)),H+1.38-x*Math.tan(a)*.98+.03*((i+j)%3),z,1,.42,1,G.map(v=>v*viel(i,j)),9)}}
  for(let i=0;i<30&&SEA!=='winter';i++){const x=-2.3+(i*.77)%4.6,z=-1.7+(i*1.31)%3.6,y=H+1.52-Math.abs(x)*.43;B.cyl(.012,.012,.2,C.lf,x,y,z,5);B.orb(.065,C.wh,x,y+.22,z,1,.6,1,[[1.1,.25,.2],[1.15,.85,.2],[1,1,.95],[.62,.45,1]][i%4],8)}
  B.cylC(.19,.19,d+.95,C.wd2,0,H+1.36,0,PI/2,0,0,14,[1.1,.95,.8]);for(const s of[1,-1]){const n=9;for(let i=0;i<n;i++){const x=-w/2+(i+.5)*w/n;B.box(w/n-.02,Math.max(.1,1.12-Math.abs(x)*.45),.1,C.wd,x,H-.02,s*(d/2-.05),0,[1.1,.95,.72].map(v=>v*(i%2?1:.92)),.01)}}
  B.cylC(.2,.2,.06,C.gl,0,H+.55,d/2+.03,PI/2,0,0,20,1);B.g(new THREE.TorusGeometry(.22,.045,8,22),C.wh,0,H+.55,d/2+.06,0,0,0,1,1,1,[1,.98,.92]);lantern(B,0,1.5,d/2+.25);
  B.cyl(.42,.34,.5,C.wd,2.8,0,1.6,16,[1.1,.95,.75]);B.cyl(.36,.36,.04,C.st,2.8,.46,1.6,16,1)}
 return{backhaus,scheune,huehner,schweine}})();
