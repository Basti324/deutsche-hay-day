/* ===== FELD: für jede Stufe ein eigenes Aussehen (24.12.2026) =====
   1 Acker mit Pflöcken und Schnur, 2 Bretterrahmen, 3 weißer Lattenzaun mit grünen Pfosten, 4 Feldsteinmauer mit Blumen und Vogelscheuche, 5 Klinkermauer mit Sandstein, Pumpe und Wasserrohren.
   Aufruf aus world.js: FELD.bau(X,Breite,Tiefe,Frucht,Stufe,Baukasten) und FELD.baustelle(B,nächste Stufe,Breite,Tiefe,Baukasten). Maße: Pflanzen stehen auf y=.36 und reichen bis 1,75 von der Mitte. */
const FELD=(()=>{
 const PI=Math.PI,TAU=PI*2;
 const HOLZ=[1.12,.98,.8],SAND=[1.16,1.06,.82],KUPFER=[1.5,.78,.42];
 const ERDE=[.98,.9,.86,.8,.74];
 // Erde: dunkler und feiner, je besser das Feld ist
 function erde(B,C,w,d,k,st,h=.26,rand=.26){const t=ERDE[st-1];if(UFER.an()){B.box(w-rand,h-.05,d-rand,C.so,0,0,0,0,t*.8,.04);UFER.acker(B,C,w-rand,d-rand,k,t,h);return}
  B.box(w-rand,h,d-rand,C.so,0,0,0,0,t,.04);
  for(let i=0;i<5;i++)B.boxC(.46*k,.13,d-rand-.24,C.so,(-1.6+i*.8)*k,h+.02,0,0,0,0,t*(i%2?1.08:1.02),.06)}
 const schild=(B,C,x,z,mk,schoen)=>{B.box(.07,.8,.07,C.wd2,x,0,z,0,1);B.boxC(.5,.36,.04,C.wd,x,.78,z+.02,-.25,0,0,mk?[.95,.86,.76]:[.72,.62,.54],.02);if(schoen)for(const s of[-1,1])B.boxC(.34,.05,.1,C.rf,x+s*.13,1.02,z-.03,0,0,s*-.5,1,.02);if(mk)B.sub(x,.785,z+.052,0,mk)};
 // vier Seiten: f(b,Länge,Seite) zeichnet eine Seite entlang x, außen ist +z
 const seiten=(B,w,d,f,nur=[0,1,2,3])=>{for(const s of nur)B.sub([0,w/2,0,-w/2][s],0,[d/2,0,-d/2,0][s],s*PI/2,b=>f(b,s%2?d:w,s))};

 /* 1: einfacher Acker. Kein Holz, nur aufgeworfene Erde, ein paar Lesesteine und eine gespannte Schnur */
 function s1(X,w,d,k,mk,h){const{C,tufts,stamm}=h,B=X.B,q=Math.SQRT2/2;
  B.g(new THREE.CylinderGeometry((w-.62)*q,(w-.1)*q,.27,4,1),C.so,0,.13,0,0,PI/4,0,1,1,d/w,.96);
  if(UFER.an())UFER.acker(B,C,w-.6,d-.6,k,.98,.27);else for(let i=0;i<5;i++)B.boxC(.46*k,.13,d-.75,C.so,(-1.6+i*.8)*k,.28,0,0,0,0,i%2?1.04:.98,.06);
  for(let i=0;i<34;i++){const s=i%4,u=((i*.618)%1-.5)*(w-.3),r=w/2-.13-((i*7)%5)*.035,x=[u,r,-u,-r][s],z=[r,u,-r,-u][s];B.orb(.055+.028*((i*3)%4),C.so,x,.05+((i*5)%3)*.03,z,1.2,.7,1,.9+.06*(i%4),6)}
  for(const[x,z,r]of[[-1.98,1.72,.15],[-1.78,1.98,.11],[1.96,-1.6,.14],[2.02,.55,.1],[-2.02,-.7,.12]])B.orb(r,C.sn,x*w/4.4,.06,z*d/4.4,1.15,.7,1,[1,.97,.9],8);
  const e=[[-1,1],[1,1],[1,-1],[-1,-1]].map(([a,b])=>[a*(w/2-.12),b*(d/2-.12)]);
  e.forEach(([x,z],i)=>{stamm(B,x,-.1,z,x+(i%2?.03:-.04),.62,z+(i>1?.03:-.02),.042,i);const n=e[(i+1)%4];let P=null;for(let j=0;j<=6;j++){const t=j/6,p=[x+(n[0]-x)*t,.5-.13*Math.sin(PI*t),z+(n[1]-z)*t];if(P){const L=Math.hypot(p[0]-P[0],p[1]-P[1],p[2]-P[2]),a=i%2?0:Math.atan2(p[1]-P[1],p[0]-P[0]),c=i%2?Math.atan2(p[1]-P[1],p[2]-P[2]):0;B.boxC(i%2?.022:L,.022,i%2?L:.022,C.wh,(p[0]+P[0])/2,(p[1]+P[1])/2,(p[2]+P[2])/2,-c,0,a,[.98,.86,.6])}P=p}B.cylC(.056,.056,.05,C.wh,x,.5,z,0,0,0,7,[.95,.82,.56])});
  tufts(B,-w/2+.05,-w/2+.3,-d/2+.2,d/2-.2,5,3,.2,.36);tufts(B,w/2-.3,w/2-.05,-d/2+.2,d/2-.2,5,4,.2,.36);tufts(B,-w/2+.2,w/2-.9,d/2-.18,d/2-.02,4,5,.18,.3);
  B.box(.05,.7,.05,C.wd2,w/2-.5,0,d/2+.02,0,1);B.boxC(.42,.28,.035,C.wd,w/2-.5,.68,d/2+.05,-.2,0,.05,1.02,.01);if(mk)B.sub(w/2-.5,.68,d/2+.075,0,b=>mk(b))}

 /* 2: Bretterrahmen */
 function brett(b,C,L,s){b.box(L,.36,.14,C.wd2,0,0,-.07,0,1.05,.03);b.box(.2,.46,.2,C.wd2,-L/2+.07,0,-.07,0,.95,.04)}
 function s2(X,w,d,k,mk,h){const{C}=h,B=X.B;erde(B,C,w,d,k,1);seiten(B,w,d,(b,L,s)=>brett(b,C,L,s));schild(B,C,w/2-.35,d/2+.12,mk)}

 /* 3: niedriger Lattenzaun in Weiß mit grünen Pfosten, vorn steht die Gießkanne */
 const WEISS=[1.04,1.02,.96],GRUEN=[.34,.6,.4];
 function latten(b,C,L,s){for(const y of[.15,.34])b.boxC(L-.1,.055,.04,C.wh,0,y,-.13,0,0,0,WEISS.map(v=>v*.93),.01);const n=Math.max(4,Math.round((L-.3)/.215)),q=(L-.3)/n;
  for(let i=0;i<n;i++){const x=-L/2+.15+(i+.5)*q,v=.95+.025*((i*3+s)%3),f=WEISS.map(k=>k*v);b.boxC(.125,.4,.035,C.wh,x,.24,-.09,0,0,0,f,.012);b.g(new THREE.CylinderGeometry(0,.0885,.07,4,1),C.wh,x,.475,-.09,0,PI/4,0,1,1,.28,f)}}
 function pfosten(B,C,x,z,h=.6){B.box(.17,h,.17,C.sn,x,0,z,0,GRUEN,.02);B.box(.22,.04,.22,C.sn,x,h,z,0,GRUEN.map(v=>v*1.25),.012);B.orb(.075,C.sn,x,h+.1,z,1,1,1,GRUEN.map(v=>v*1.25),12)}
 function kanne(b,C){const Z=[1.25,1.35,1.5];b.cyl(.15,.17,.3,C.sn,0,0,0,14,Z);b.cyl(.155,.155,.025,C.sn,0,.29,0,14,Z.map(v=>v*.8));b.cylC(.022,.034,.42,C.sn,.27,.25,0,0,0,-.85,8,Z);b.cylC(.075,.03,.07,C.sn,.44,.4,0,0,0,-.85,10,Z);b.g(new THREE.TorusGeometry(.15,.017,6,18,PI),C.sn,-.02,.29,0,0,0,.25,1,1.05,1,Z);b.g(new THREE.TorusGeometry(.11,.016,6,14,PI),C.sn,-.16,.17,0,0,0,PI/2,1,1,1,Z)}
 function s3(X,w,d,k,mk,h){const{C,tufts}=h,B=X.B;erde(B,C,w,d,k,3,.26,.3);seiten(B,w,d,(b,L,s)=>latten(b,C,L,s));
  for(const[a,b]of[[-1,-1],[1,-1],[-1,1],[1,1]])pfosten(B,C,a*(w/2-.1),b*(d/2-.1));for(const a of[-1,1]){pfosten(B,C,0,a*(d/2-.1),.54);pfosten(B,C,a*(w/2-.1),0,.54)}
  tufts(B,-w/2+.2,w/2-.9,d/2+.02,d/2+.14,6,7,.16,.26);B.sub(-w/2+.42,0,d/2+.22,-.5,b=>kanne(b,C));schild(B,C,w/2-.5,d/2+.12,mk)}

 /* 4: Feldsteinmauer, in den Ecken Blumen, hinten steht eine Vogelscheuche */
 function steine(b,C,L,s){for(let j=0;j<2;j++){const n=j?11:10;for(let i=0;i<n;i++){const v=.84+.07*((i*7+j*3+s*5)%6),f=[[v*1.04,v,v*.9],[v,v*.98,v*.98],[v*1.1,v*.98,v*.82]][(i+j+s)%3],q=L/n;b.orb(.24,C.sn,-L/2+(i+.5)*q,.13+j*.22+.012*(i%3),-.13+.012*((i*3)%3),q*2.2,j?.52:.62,.66,f,9)}}}
 function blumen(b,C,h,sd){const w=h.SEA==='winter';b.blob(.17,w?C.wd:C.lf,0,.05,0,1.15,.75,1.1,w?[.7,.52,.4]:h.LAUB(),.25,sd,1);if(w)return;for(let i=0;i<9;i++){const a=i*2.4+sd,r=.05+.14*Math.sqrt(i/9),f=h.flor(i%2?sd:sd+2);b.orb(.055,f[0],Math.cos(a)*r,.17+.045*Math.cos(r*7)-.02*(i%2),Math.sin(a)*r,1,.75,1,f[1],8);b.orb(.02,C.st,Math.cos(a)*r,.21+.045*Math.cos(r*7)-.02*(i%2),Math.sin(a)*r,1,.8,1,[1.2,.95,.3],6)}}
 function scheuche(b,C,h){b.box(.075,1.55,.075,C.wd2,0,0,0,0,1);b.boxC(1.15,.065,.065,C.wd2,0,1.12,0,0,0,.05,1);
  const J=[.62,.78,1.1];b.blob(.24,C.wh,0,.98,0,.95,1.12,.7,J,.1,3,2);for(const s of[-1,1]){b.cylC(.085,.1,.42,C.wh,s*.3,1.12+s*.012,0,0,0,PI/2+s*.05,9,J);for(let i=0;i<6;i++)b.boxC(.2,.018,.018,C.st,s*.58,1.11+s*.03+.025*Math.sin(i*2.1),.03*Math.cos(i*2.1),0,i*.2-.5,i*.16-.4,[1.2,1.05,.6])}
  b.boxC(.5,.05,.36,C.wd2,0,.79,0,0,0,0,.8,.02);b.boxC(.13,.13,.02,C.rd,.09,.96,.165,0,0,.2,1);b.orb(.17,C.wh,0,1.42,0,1,1.06,.95,[1.05,.88,.6],12);for(const s of[-1,1])b.orb(.024,C.dk,s*.06,1.45,.155,1,1,.6,1,7);b.g(new THREE.ConeGeometry(.026,.1,6),C.rf,0,1.41,.19,PI/2,0,0,1,1,1,[1.3,.9,.6]);b.boxC(.11,.014,.014,C.dk,0,1.345,.15,0,0,.12,1);
  b.cyl(.29,.31,.03,C.st,0,1.53,0,16,[1.02,.84,.5]);b.cyl(.13,.17,.17,C.st,0,1.55,0,14,[1.1,.92,.56]);b.cyl(.172,.176,.045,C.rd,0,1.565,0,14,1);for(let i=0;i<7;i++)b.boxC(.016,.12,.016,C.st,Math.cos(i*.9)*.15,1.29,Math.sin(i*.9)*.12,.2*Math.sin(i),0,.3*Math.cos(i),[1.15,1,.55]);
  if(h.SEA==='winter')b.cyl(.27,.29,.03,C.wh,0,1.56,0,14,[1.02,1.03,1.06])}
 function s4(X,w,d,k,mk,h){const{C}=h,B=X.B;erde(B,C,w,d,k,4,.27,.5);seiten(B,w,d,(b,L,s)=>steine(b,C,L-.1,s));for(const[a,b]of[[-1,-1],[1,-1],[-1,1],[1,1]])B.orb(.27,C.sn,a*(w/2-.14),.22,b*(d/2-.14),1,1.02,1,a*b>0?[1.02,.98,.88]:[.9,.89,.88],11);
  [[-1,1,1],[1,1,4],[1,-1,2]].forEach(([a,b,sd])=>B.sub(a*(w/2-.15),.44,b*(d/2-.15),sd,q=>blumen(q,C,h,sd)));B.sub(-w/2+.34,.1,-d/2+.32,.35,b=>scheuche(b,C,h));schild(B,C,w/2-.72,d/2+.1,mk,1)}

 /* 5: Klinkermauer mit Sandsteinplatten, Eckpfosten mit Blumenschalen, Schwengelpumpe und Kupferrohre zum Bewässern */
 function klinker(b,C,L,s){for(let j=0;j<3;j++){const n=11,q=L/n;for(let i=-1;i<n;i++){let x0=-L/2+(i+(j%2?.5:0))*q,x1=x0+q;x0=Math.max(x0,-L/2);x1=Math.min(x1,L/2);if(x1-x0<.05)continue;const v=.88+.07*((i*5+j*7+s*3+21)%5);b.boxC(x1-x0-.022,.108,.2,C.br,(x0+x1)/2,.06+j*.125,-.12,0,0,0,[v*.84,v*.92,v*.9])}}b.boxC(L,.36,.17,C.sn,0,.18,-.12,0,0,0,[1.02,.95,.86]);
  const m=6,p=L/m;for(let i=0;i<m;i++)b.boxC(p-.016,.085,.33,C.sn,-L/2+(i+.5)*p,.42,-.13,0,0,0,SAND.map(v=>v*(.95+.05*((i*3+s)%3))),.028)}
 function schale(b,C,h,sd){b.cyl(.2,.1,.13,C.sn,0,0,0,14,SAND);b.cyl(.225,.21,.04,C.sn,0,.12,0,14,SAND.map(v=>v*1.06));b.sub(0,.1,0,0,q=>blumen(q,C,h,sd))}
 function pumpe(b,C,h){const G=[.42,.72,.5],w=h.SEA==='winter';b.box(.42,.1,.42,C.sn,0,0,0,0,SAND,.03);b.cyl(.085,.105,.72,C.sn,0,.1,0,14,G);for(const y of[.14,.5,.8])b.cyl(.118,.118,.045,C.sn,0,y,0,14,G.map(v=>v*1.25));b.cyl(.12,.1,.13,C.sn,0,.84,0,14,G);b.cone(.13,.13,C.sn,0,.97,0,14,G.map(v=>v*1.15));b.orb(.04,C.st,0,1.12,0,1,1,1,[1.3,1,.4],9);
  b.cylC(.036,.045,.22,C.sn,.15,.66,0,0,0,PI/2-.2,10,G);b.cylC(.036,.036,.1,C.sn,.265,.61,0,0,0,.15,10,G);b.cylC(.018,.022,.62,C.sn,-.2,1.02,0,0,0,.95,8,G.map(v=>v*1.2));b.orb(.038,C.wd,-.46,.84,0,1.3,1,1,1.2,9);if(w)b.blob(.12,C.wh,0,1.02,0,1.1,.5,1.1,[1.02,1.03,1.06],.1,2,1)}
 function rohre(B,C,w,d,k){const y=.5,z0=-d/2+.36;B.cylC(.032,.032,w-1.1,C.st,.12,y,z0,0,0,PI/2,8,KUPFER);for(const q of[-1.2,-.4,.4,1.2]){const x=q*k,L=d-.85;B.cylC(.026,.026,L,C.st,x,y,z0+L/2,PI/2,0,0,8,KUPFER);B.orb(.045,C.st,x,y,z0,1,1,1,[1.3,1,.4],8);B.orb(.04,C.st,x,y,z0+L,1,1,1,[1.3,1,.4],8);
   for(let i=0;i<4;i++){const z=z0+(i+.6)*L/4;B.cyl(.014,.014,.13,C.st,x,y,z,6,KUPFER);B.cyl(.045,.02,.04,C.st,x,y+.12,z,9,[1.35,1.05,.42]);if(i%2)B.box(.03,y-.2,.03,C.wd2,x,.2,z+.1,0,.9)}}}
 function s5(X,w,d,k,mk,h){const{C}=h,B=X.B;erde(B,C,w,d,k,5,.28,.5);seiten(B,w,d,(b,L,s)=>klinker(b,C,L-.3,s));
  const E=[[-1,-1],[1,-1],[-1,1],[1,1]];E.forEach(([a,b],i)=>{const x=a*(w/2-.17),z=b*(d/2-.17);for(let j=0;j<4;j++)B.box(.35,.118,.35,C.br,x,j*.125,z,0,[.82+.05*(j%2),.9,.87],.015);B.box(.36,.49,.02,C.sn,x,0,z,0,[1,.93,.84]);B.box(.45,.09,.45,C.sn,x,.5,z,0,SAND,.03);if(i)B.sub(x,.59,z,i,q=>schale(q,C,h,[0,2,4,1][i]))});
  B.sub(-w/2+.17,.55,-d/2+.17,-.5,b=>pumpe(b,C,h));rohre(B,C,w,d,k);schild(B,C,w/2-.8,d/2+.1,mk,1)}

 function bau(X,w,d,crop,st,h){const mk=h.CROP_MARK[crop];[s1,s2,s3,s4,s5][Math.max(1,Math.min(5,st||1))-1](X,w,d,w/4.4,mk,h);X.h=1;h.xR(X,0,0,w,d);h.xDirt(X,0,0,w+.8,d+.8,.5,.7);h.xAO(X,0,0,w+.3,d+.3,.35,.5)}

 /* AUSBAU: Zwei Seiten bekommen schon die neue Umrandung, daneben liegt das Material, an den anderen Seiten ist abgesteckt */
 function baustelle(B,n,w,d,h){const{C,stamm,pflock,wimpelSeil}=h,NEU=[null,null,brett,latten,steine,klinker][n],hw=w/2,hd=d/2;if(!NEU)return;
  // etwas größer als die alte Umrandung, damit das Neue sie verdeckt
  B.sub(0,0,0,0,b=>seiten(b,w+.24,d+.24,(q,L,s)=>NEU(q,C,L*(s===1?.55:1),s),[2,3]));
  for(const[a,z,c,e]of[[hw+.14,hd+.14,-hw-.14,hd+.14],[hw+.14,hd+.14,hw+.14,-hd*.2]]){pflock(B,a,z,1);pflock(B,c,e,1);wimpelSeil(B,a,z,c,e,.62)}
  if(n===2)for(let i=0;i<7;i++)B.boxC(1.9,.075,.2,C.wd,-.5+.03*(i%3),.06+(i/3|0)*.085,hd+.5+(i%3)*.22,0,.03*(i%2),0,[1.2,1.04,.82],.01);
  else if(n===3){for(let i=0;i<10;i++)B.boxC(.62,.045,.13,C.wh,-.95+(i%5)*.03,.05+(i/5|0)*.05,hd+.45+(i%5)*.15,0,.04*(i%3-1),0,WEISS,.01);for(let i=0;i<3;i++)B.boxC(1.5,.05,.06,C.wh,.35,.05+i*.052,hd+.55,0,.03*(i-1),0,WEISS.map(v=>v*.93),.01);
   for(let i=0;i<3;i++)B.boxC(.6,.15,.15,C.sn,.2+(i%2)*.1,.09+(i/2|0)*.15,hd+.85+(i%2)*.17,0,.08*i,0,GRUEN,.015);B.cyl(.13,.12,.2,C.sn,1.05,0,hd+1,14,[1.2,1.2,1.24]);B.cyl(.115,.115,.012,C.sn,1.05,.196,hd+1,14,GRUEN.map(v=>v*1.3));B.boxC(.05,.03,.26,C.wd,1.05,.225,hd+1.02,0,.6,0,1.2,.01)}
  else if(n===4)for(let i=0;i<13;i++){const u=i<8?0:i<12?1:2,j=i-(u?u===1?8:12:0);B.orb(.19+.03*(i%3),C.sn,-.95+(j%4)*.36+u*.18+(i<8&&i>3?.1:0),.13+u*.2,hd+.55+(u?u*.12:(j/4|0)*.32),1.15,.75,1,[1-.05*(i%3),.97-.05*(i%3),.88],9)}
  else{for(let j=0;j<4;j++)for(let i=0;i<4;i++)for(let q=0;q<2;q++)if(j<3||i<2)B.boxC(.38,.12,.19,C.br,-1+i*.4,.07+j*.125,hd+.5+q*.21,0,0,0,[.76+.05*((i+j*2+q)%4),.9,.86],.01);for(let i=0;i<3;i++)B.boxC(.7,.085,.36,C.sn,.95,.06+i*.1,hd+.6,0,.05*i,0,SAND,.025);B.cylC(.032,.032,1.6,C.st,0,.05,hd+1.02,0,.04,PI/2,8,KUPFER);B.cylC(.032,.032,1.6,C.st,.05,.05,hd+1.1,0,-.02,PI/2,8,KUPFER)}
  // Schubkarre-Ersatz: Spaten steckt neben dem Material
  stamm(B,hw-.35,-.02,hd+.75,hw-.28,.95,hd+.68,.028,1);B.boxC(.2,.26,.025,C.sn,hw-.352,.08,hd+.752,-.06,0,-.07,1.05,.01);B.boxC(.2,.045,.045,C.wd,hw-.275,.96,hd+.675,0,0,-.07,1.2,.01)}
 return{bau,baustelle}})();
