/* DEKO-SETS (Testhof, seit 25.12.2026): vier Sets, eins je Jahreszeit, je drei Stücke. Zu kaufen in der eigenen Jahreszeit (im Testhof immer), stehen bleiben sie das ganze Jahr
   und sehen in jeder Jahreszeit passend aus. Steht ein ganzes Set, kommt selten ein Nachbar gucken und sagt etwas dazu (Sprechblase, kein Gespräch, keine Erfahrung).
   Modelle: DEKO.bau(B,h,key), Vorderseite +z, Boden y=0, h = Baukasten aus world.js mit h.SEA. Daten: DEKO.daten(DATA) */
const DEKO=(()=>{const PI=Math.PI,TAU=PI*2,HOLZ=[1.1,.94,.7],HELL=[1.2,1.05,.82],ORA=[1.25,.62,.22],ROSA=[1.15,.62,.8],LILA=[.72,.55,1.05],ZINK=[.86,.92,.96],WEISS=[1,.98,.93],ROT=[.85,.12,.1],GELB=[1.15,.8,.14],BLAU=[.2,.5,.85],GRUEN=[.14,.48,.2];
 const latten=(B,C,n,w,y0,y1,z,t)=>{for(let i=0;i<n;i++)B.box(w/n-.02,y1-y0,.05,C.wd,-w/2+(i+.5)*w/n,y0,z,0,t,.015)};
 const kuerbis=(B,C,x,y,z,r,t=ORA)=>{for(let i=0;i<8;i++){const a=i/8*TAU;B.orb(r*.62,C.wh,x+Math.cos(a)*r*.44,y+r*.72,z+Math.sin(a)*r*.44,1,1.12,1,t.map(v=>v*(i%2?1:.92)),12)}B.cylC(r*.1,r*.14,r*.42,C.gn,x,y+r*1.5,z,.2,0,.25,7,.8)};
 const fruehling=[
 (B,{C,THREE,SEA,ranke})=>{// Blütenbogen: rosa, rote Rosen, Herbstlaub, Tannengrün mit Beeren
  const F={fruehling:[ROSA,WEISS],sommer:[ROT,WEISS],herbst:[ORA,GELB],winter:[ROT,ROT]}[SEA],G=SEA==='herbst'?[4.2,.95,.35]:SEA==='winter'?[.5,.72,.6]:1;
  if(ranke){// Rankgitter mit Sprossen, daran zwei Triebe je Seite, die sich oben treffen
   for(const z of[-.16,.16]){for(const s of[-1,1])B.box(.07,2,.07,C.wh,s*.85,.1,z,0,1,.015);for(let i=0;i<14;i++){const a=PI*(i+.5)/14;B.boxC(.2,.07,.06,C.wh,-Math.cos(a)*.85,2.08+Math.sin(a)*.72,z,0,0,PI/2-a,1,.012)}}
   for(const s of[-1,1])for(let i=0;i<6;i++)B.boxC(.035,.035,.36,C.wh,s*.85,.62+i*.27,0);for(let i=1;i<9;i++){const a=PI*i/9;B.boxC(.035,.035,.36,C.wh,-Math.cos(a)*.85,2.08+Math.sin(a)*.72,0,0,0,-a)}
   for(const s of[-1,1]){B.cyl(.32,.25,.4,C.wd,s*.85,0,0,16,HOLZ);for(const y of[.08,.3])B.cyl(.27+y*.17,.265+y*.17,.035,C.dk,s*.85,y,0,16,.9);B.cyl(.29,.29,.03,C.so,s*.85,.375,0,14,.9);
    for(const z of[.17,-.17]){const P=[];for(let i=0;i<5;i++)P.push([s*(.85+.05*Math.sin(i*2.1+z*9)),.38+i*.42,z]);for(let i=1;i<=5;i++){const a=PI*i*.105;P.push([s*Math.cos(a)*.87,2.08+Math.sin(a)*.74,z])}ranke(B,P,3.4,s>0?4:9,1,{f:F,laub:G===1?null:G,viel:SEA==='winter'?4:3.4})}}
   return}
  for(const s of[-1,1]){B.box(.12,2,.12,C.wh,s*.85,0,0,0,1,.02);B.cyl(.32,.26,.42,C.wd,s*.85,0,0,14,HOLZ);for(let i=0;i<7;i++)B.blob(.13,C.lf,s*.85+Math.sin(i*2.2)*.09,.5+i*.23,.06+Math.cos(i*3)*.06,1,1,1,G,.12,i,1)}
  for(let i=0;i<=16;i++){const a=PI*i/16,x=-Math.cos(a)*.85,y=2+Math.sin(a)*.72;B.boxC(.2,.1,.12,C.wh,x,y,0,0,0,PI/2-a,1,.02);B.blob(.14,C.lf,x,y+.04,.03,1.1,1,1,G,.12,i,1)}
  for(let i=0;i<34;i++){const u=i/33,links=u<.27,re=u>.73,a=PI*(u-.27)/.46,x=links?-.85:re?.85:-Math.cos(a)*.85,y=links?.5+u/.27*1.5:re?2-(u-.73)/.27*1.5:2+Math.sin(a)*.72;B.orb(SEA==='winter'?.045:.066,C.wh,x+Math.sin(i*5)*.1,y+Math.cos(i*7)*.07,.15,1,1,.7,F[i%3?0:1],8)}},
 (B,{C,SEA})=>{// Strauch in der Milchkanne: Ostereier, Sommerblüten, Lampionblumen, rote Winterbeeren
  B.cyl(.27,.3,.62,C.wh,0,0,0,18,ZINK);B.cyl(.17,.27,.16,C.wh,0,.62,0,18,ZINK);B.cyl(.21,.19,.09,C.wh,0,.78,0,18,ZINK);B.cylC(.305,.305,.05,C.rd,0,.36,0,0,0,0,18);
  const E=[[C.rd,1],[C.st,1],[C.gl,1],[C.wh,LILA],[C.wh,ORA],[C.gn,1]];for(let i=0;i<9;i++){const a=i*2.4,q=.2+.22*(i%3),L=1.05+.25*(i%2),X=Math.sin(a),Z=Math.cos(a),P=d=>[X*Math.sin(q)*d,.78+Math.cos(q)*d,Z*Math.sin(q)*d],m=P(L/2);B.twig(.013,.028,L,C.wd2,m[0],m[1],m[2],Z*q,0,-X*q,5);for(let k=0;k<4;k++){const u=P(L*(.45+k*.17));if(SEA!=='winter')B.blob(.05,C.lf,u[0]+.03*(k%2?1:-1),u[1],u[2],1,1.3,1,SEA==='herbst'?[1.3,.9,.5]:1.1,.1,i+k,0);else for(const q of[0,1])B.orb(.036,C.wh,u[0]+.05*(q?1:-1),u[1]+q*.04,u[2]+.03,1,1,1,ROT,8)}if(SEA==='winter')continue;const u=P(L*(.62+.12*(i%3))),[p,s]=E[i%6];if(SEA==='fruehling')B.orb(.082,p,u[0],u[1]-.1,u[2]+.03,1,1.32,1,s,12);else if(SEA==='herbst'){B.orb(.075,C.wh,u[0],u[1]-.09,u[2]+.03,1,1.1,1,ORA,10);B.cone(.045,.09,C.wh,u[0],u[1]-.22,u[2]+.03,8,ORA,PI)}else{for(let q=0;q<5;q++)B.orb(.04,C.wh,u[0]+Math.sin(q*1.26)*.06,u[1]+Math.cos(q*1.26)*.06,u[2]+.06,1,1,.6,i%2?ROSA:WEISS,8);B.orb(.032,C.st,u[0],u[1],u[2]+.09,1,1,.7,1,8)}}},
 (B,{C,SEA})=>{// Schubkarre: Tulpen, Margeriten, Astern mit Kürbis, Tannengrün mit Kugeln
  B.boxC(.92,.07,.7,C.wd,0,.5,0,0,0,0,HOLZ,.02);for(const s of[-1,1])B.boxC(1.02,.36,.06,C.wd,0,.66,s*.37,s*.22,0,0,HOLZ,.02);for(const s of[-1,1])B.boxC(.06,.36,.76,C.wd,s*.5,.66,0,0,0,-s*.25,HOLZ,.02);
  for(const s of[-1,1]){B.boxC(1.75,.07,.07,C.wd2,.2,.46,s*.27,0,0,.1,1,.02);B.box(.07,.46,.07,C.wd2,.35,0,s*.27)}B.cylC(.24,.24,.09,C.wd2,-.74,.24,0,PI/2,0,0,18);B.cylC(.08,.08,.12,C.rd,-.74,.24,0,PI/2,0,0,12);
  B.box(.88,.16,.62,C.so,0,.62,0);if(SEA==='winter'){for(let i=0;i<9;i++)B.cone(.13,.42+.1*(i%3),C.lf,-.34+(i%5)*.17,.74,-.16+(i/5|0)*.3,9,[.5,.76,.6]);for(let i=0;i<9;i++)B.orb(.055,C.wh,-.36+i*.09,.86+.12*(i%3),.2-.05*(i%2),1,1,1,i%2?ROT:GELB,10);return}
  if(SEA!=='fruehling'){const F=SEA==='sommer'?[WEISS,WEISS,GELB]:[LILA,ROSA,LILA];for(let i=0;i<18;i++){const x=-.38+(i%6)*.15,z=-.22+(i/6|0)*.22,y=.98+.07*((i*5)%3);B.blob(.1,C.lf,x,.84,z,1,1,1,1,.14,i,1);for(let k=0;k<6;k++)B.orb(.032,C.wh,x+Math.sin(k*1.05)*.052,y+Math.cos(k*1.05)*.03,z+.05+Math.cos(k*1.05)*.03,1,.8,1,F[i%3],6);B.orb(.03,C.st,x,y+.02,z+.06,1,.8,1,1,8)}if(SEA==='herbst')kuerbis(B,C,.3,.78,.12,.17);return}
  for(let i=0;i<21;i++){const x=-.38+(i%7)*.127,z=-.22+(i/7|0)*.22,h=.3+.09*((i*5)%3);B.twig(.012,.014,h,C.gn,x,.78+h/2,z);const t=[[C.rd,1],[C.st,1],[C.wh,ROSA],[C.wh,1]][(i*3+(i/7|0))%4];B.orb(.056,t[0],x,.8+h,z,1,1.35,1,t[1],10);B.boxC(.02,.2,.05,C.gn,x+.03,.86,z,0,i,.25)}}];
 const sommer=[
 (B,{C,THREE,SEA})=>{// Liegestuhl mit Sonnenschirm, im Herbst und Winter ist der Schirm zugeklappt
  for(const s of[-1,1]){B.boxC(.06,1.5,.06,C.wd,s*.36,.55,0,-.85,0,0,HOLZ,.015);B.boxC(.06,1.15,.06,C.wd,s*.31,.4,.02,.95,0,0,HOLZ,.015)}for(let i=0;i<9;i++){const u=i/8,z=.5-u*1.05,y=.3+Math.pow(u,1.5)*.78;for(let k=0;k<4;k++)B.boxC(.165,.03,.17,k%2?C.wh:C.rd,-.247+k*.165,y,z,.25+u*.55,0,0)}
  B.cyl(.03,.03,2.3,C.wh,.95,0,-.25,10);if(SEA==='herbst'||SEA==='winter'){B.cone(.17,1.15,C.wh,.95,1.38,-.25,12,BLAU);B.cylC(.11,.11,.06,C.wh,.95,1.7,-.25,0,0,0,12,WEISS);B.boxC(.5,.05,.6,C.wh,.0,.47,.2,.12,0,0,ROT,.02);B.boxC(.5,.3,.05,C.wh,0,.32,.5,0,0,0,ROT,.02)}else for(let i=0;i<10;i++){const a=i/10*TAU,g=new THREE.ConeGeometry(1.05,.5,2,1,true,a,TAU/10);for(const q of[1,-1]){const G=g.clone();if(q<0){const I=G.index.array;for(let k=0;k<I.length;k+=3){const v=I[k];I[k]=I[k+1];I[k+1]=v}G.scale(.99,.98,.99)}B.g(G,C.wh,.95,2.3,-.25,0,0,0,1,1,1,i%2?WEISS:BLAU)}g.dispose()}B.orb(.06,C.rd,.95,2.58,-.25);B.cyl(.26,.32,.12,C.sn,.95,0,-.25,16)},
 (B,{C,SEA})=>{// Zinkwanne mit Ente: im Winter zugefroren, im Herbst schwimmt Laub drin
  const EIS=SEA==='winter';
  B.cyl(.78,.66,.46,C.wh,0,.06,0,28,ZINK);B.cylC(.82,.82,.05,C.wh,0,.51,0,0,0,0,28,1.05);B.cylC(.73,.73,.03,EIS?C.wh:C.gl,0,.53,0,0,0,0,28,EIS?[.78,.93,1.05]:[.75,1.05,1.2]);if(EIS){B.cylC(.12,.12,.045,C.wh,-.32,.75,.14,0,0,0,12,ROT);B.boxC(.07,.16,.03,C.wh,-.2,.66,.24,-.2,0,.2,ROT,.01)}if(SEA==='herbst')for(let i=0;i<6;i++)B.boxC(.12,.012,.08,C.wh,.1+Math.sin(i*2)*.4,.552,Math.cos(i*3)*.45,0,i*1.3,0,i%2?ORA:[.95,.7,.2],0);for(const s of[-1,1])B.boxC(.05,.12,.26,C.dk,s*.82,.42,0,0,0,0,1,.02);
  B.orb(.15,C.st,-.2,.62,.14,1.3,.85,1,1,14);B.orb(.095,C.st,-.33,.76,.14,1,1,1,1,12);B.cone(.035,.09,C.wh,-.44,.7,.14,8,ORA,0,PI/2);B.orb(.014,C.dk,-.38,.79,.2);
  B.sub(.95,0,.35,.3,b=>{b.cyl(.17,.14,.3,C.wh,0,0,0,16,[.7,.9,1.1]);b.boxC(.03,.03,.36,C.dk,0,.4,0)});if(SEA==='sommer')for(let i=0;i<4;i++)B.orb(.045,C.wh,.15+Math.sin(i*2)*.3,.53,Math.cos(i*3)*.35,1,.6,1,1.1,8)},
 (B,{C,SEA})=>{// Wäscheleine, im Winter Wollsachen
  const W=SEA==='winter';
  for(const s of[-1,1]){B.box(.1,1.95,.1,C.wd2,s*1.35,0,0,0,1,.02);B.boxC(.07,.07,.7,C.wd2,s*1.35,1.85,0)}for(const z of[-.28,.28])B.boxC(2.7,.02,.02,C.wh,0,1.87,z);
  const T=W?[[-.98,.62,.36,C.wh,ROT],[-.3,.5,.62,C.wh,[.2,.45,.75]],[.34,.62,.36,C.wh,GRUEN],[.95,.46,.7,C.wh,WEISS]]:[[-.98,.5,.72,C.wh,1],[-.35,.56,.62,C.rd,1],[.3,.46,.78,C.gl,[.95,1,1.1]],[.92,.52,.56,C.st,1]];T.forEach(([x,w,h,p,t],i)=>{for(let k=0;k<5;k++)B.boxC(w/5+.005,h,.03,p,x-w/2+(k+.5)*w/5,1.86-h/2,.28+Math.sin(k*1.5+i)*.03,.05*((i%2)*2-1),0,0,t);for(const s of[-1,1])B.boxC(.03,.1,.05,C.wd,x+s*w*.38,1.88,.28,0,0,0,HELL)});for(const s of[-1,1]){B.boxC(W?.13:.2,W?.34:.5,W?.07:.03,C.wh,-.1+s*.25,W?1.69:1.6,-.28,0,0,s*.03,W?ROT:LILA,W?.03:0);if(W){B.boxC(.22,.12,.08,C.wh,-.05+s*.25,1.5,-.28,0,0,0,ROT,.04);B.boxC(.15,.08,.09,C.wh,-.1+s*.25,1.83,-.28,0,0,0,WEISS,.02)}}
  B.sub(-.4,0,.65,.4,b=>{b.cyl(.3,.24,.3,C.wd,0,0,0,18,HELL);b.blob(.24,C.wh,0,.33,0,1.05,.6,1,1,.2,3,1)})}];
 const herbst=[
 (B,{C,SEA})=>{// Kürbisse, im Frühling und Sommer ein Kürbisbeet mit Ranken und kleinen grünen
  if(SEA==='fruehling'||SEA==='sommer'){const S=SEA==='sommer';B.box(1.5,.16,.95,C.so,0,0,.05,0,1,.05);for(const q of[-1,1]){B.box(1.6,.2,.07,C.wd,0,0,.05+q*.49,0,HOLZ,.02);B.box(.07,.2,1,C.wd,q*.78,0,.05,0,HOLZ,.02)}for(let i=0;i<11;i++){const x=-.6+(i*.41)%1.25,z=-.25+(i*.29)%.62;B.cylC(.17,.03,.05,C.lf,x,.33+.06*(i%3),z,.25*Math.sin(i),i,.25*Math.cos(i),7,1.05);B.twig(.012,.014,.22,C.gn,x,.24,z)}if(S){kuerbis(B,C,-.36,.13,.3,.15,[.95,.95,.35]);kuerbis(B,C,.3,.13,.28,.18,[1.15,.8,.25])}for(let i=0;i<(S?2:4);i++){const x=-.45+i*.32;for(let k=0;k<5;k++)B.orb(.05,C.wh,x+Math.sin(k*1.26)*.07,.45,.1+Math.cos(k*1.26)*.07,1,.5,1,GELB,8)}return}
  kuerbis(B,C,-.42,0,.05,.4);kuerbis(B,C,.44,0,.1,.34,[1.2,.78,.28]);kuerbis(B,C,.02,0,.5,.25,[1.05,.95,.62]);kuerbis(B,C,.02,.5,-.02,.3,[1.22,.55,.2]);B.box(1.5,.1,.9,C.st,0,-.03,.05,0,.95,.03);for(let i=0;i<9;i++)B.boxC(.05,.02,.3,C.st,-.7+i*.17,.08,.5+(i%3)*.06,0,i,0,1.1)},
 (B,{C,THREE})=>{// Drachen am Zaunpfahl
  B.box(.12,1.25,.12,C.wd2,-.55,0,0);B.box(.12,1.25,.12,C.wd2,.55,0,0);for(const y of[.45,.95])B.boxC(1.5,.12,.06,C.wd,0,y,.07,0,0,0,HOLZ,.02);
  B.sub(.1,1.55,.16,0,b=>{const S=new THREE.Shape([[0,.72],[.5,.12],[0,-.72],[-.5,.12]].map(p=>new THREE.Vector2(...p)));b.g(new THREE.ExtrudeGeometry(S,{depth:.03,bevelEnabled:false}),C.rd,0,0,0,0,0,.35);const Q=new THREE.Shape([[0,.72],[.5,.12],[0,.12]].map(p=>new THREE.Vector2(...p)));b.g(new THREE.ExtrudeGeometry(Q,{depth:.02,bevelEnabled:false}),C.st,0,0,.03,0,0,.35);for(const s of[-1,1])b.orb(.05,C.dk,s*.13+.0,.02+s*.05,.06,1,1.2,.5);for(let i=0;i<5;i++)b.orb(.022,C.dk,-.06+i*.07,-.2+Math.abs(i-2)*.03+i*.012,.06,1,1,.5)});
  for(let i=0;i<7;i++){const x=.36+i*.13,y=.86-Math.sin(i*.75)*.22-i*.05;B.boxC(.15,.02,.02,C.wh,x-.06,y+.02,.2,0,0,-.4);if(i%2)for(const s of[-1,1])B.boxC(.12,.08,.03,[C.gl,C.st,C.gn][(i/2|0)%3],x+s*.06,y,.21,0,0,s*.5)}},
 (B,{C,SEA})=>{// Kisten: Äpfel, im Winter Nüsse und Tannenzapfen, im Frühling Salat, im Sommer Tomaten
  const kiste=(b,voll)=>{for(const s of[-1,1])for(const y of[.09,.27])b.boxC(.82,.14,.04,C.wd,0,y,s*.27,0,0,0,HOLZ,.012);for(const s of[-1,1])for(const y of[.09,.27])b.boxC(.04,.14,.54,C.wd,s*.4,y,0,0,0,0,HOLZ,.012);b.box(.8,.04,.54,C.wd2,0,0,0);if(!voll)return;if(SEA==='fruehling'){for(let i=0;i<6;i++){const x=-.27+(i%3)*.27,z=-.13+(i/3|0)*.27;for(let k=0;k<7;k++)b.blob(.075,C.lf,x+Math.sin(k*.9)*.07,.36+.03*(k%2),z+Math.cos(k*.9)*.07,1.1,.8,1.1,[1.25,1.35,.8],.2,k+i,1);b.orb(.07,C.lf,x,.4,z,1,1,1,[1.5,1.55,.9],8)}return}for(let i=0;i<18;i++){const g=i%5===2,w=SEA==='winter';b.orb(w?.07:.088,w?C.wd:g?C.gn:C.rd,-.3+(i%6)*.12,.34+.05*((i*7)%3),-.17+(i/6|0)*.17,1,w?1.2:SEA==='sommer'?.82:.95,1,w?(i%3?[.95,.72,.45]:[.62,.42,.3]):g?[1.3,1.3,.7]:[1.05,1,1],12)}};
  B.sub(-.45,0,0,.06,b=>kiste(b,1));B.sub(.48,0,.02,-.08,b=>kiste(b,1));B.sub(0,.38,-.02,.12,b=>kiste(b,1));B.sub(.2,0,.56,1.1,b=>{b.cylC(.2,.15,.24,C.wd,0,.13,0,0,0,0,16,HELL);for(let i=0;i<6;i++)b.orb(.08,SEA==='fruehling'?C.wh:SEA==='winter'?C.wd:C.rd,Math.sin(i)*.1,.27,Math.cos(i)*.1,1,1,1,SEA==='fruehling'?ROSA:SEA==='winter'?[.95,.72,.45]:1)})}];
 const winter=[
 (B,{C,THREE,SEA})=>{// Schneemann im Winter. Sonst trägt ein Strohmann seinen Hut, Schal und die Möhrennase: im Frühling in der letzten Pfütze, im Herbst mit Kürbis
  if(SEA!=='winter'){const ST=[1.12,.98,.6],HE=SEA==='herbst'?[.62,.3,.22]:SEA==='sommer'?[.34,.58,.82]:[.42,.62,.38];
   B.box(.09,1.3,.09,C.wd2,0,0,0,0,1,.02);B.boxC(1.35,.075,.075,C.wd2,0,1.2,-.02,0,0,.03,1,.02);
   B.blob(.31,C.wh,0,.93,0,1,1.22,.8,HE,.07,3,2);for(const s of[-1,1])B.cylC(.1,.12,.44,C.wh,s*.4,1.19,0,0,0,PI/2+s*.06,12,HE);B.boxC(.17,.16,.03,C.wh,-.12,.86,.25,-.06,0,.1,[1.05,.85,.4],.01);
   for(let i=0;i<16;i++){const a=i/16*TAU,q=i%3*.03;B.boxC(.035,.26+q,.02,C.st,Math.sin(a)*.21,.56,Math.cos(a)*.17,.3*Math.cos(a),a,-.3*Math.sin(a),i%2?ST:[.95,.8,.45],.004)}
   for(const s of[-1,1])for(let i=0;i<7;i++)B.boxC(.2,.022,.022,C.st,s*.69,1.21+Math.sin(i*2.1)*.05,Math.cos(i*2.1)*.05,0,s*Math.cos(i*2.1)*.35,s*Math.sin(i*2.1)*.4,i%2?ST:[.95,.8,.45],.004);
   B.orb(.25,C.st,0,1.55,0,1,1.02,.98,[1.08,.96,.66],18);for(let i=0;i<14;i++){const a=i/14*TAU;B.boxC(.14,.1,.08,C.rd,Math.sin(a)*.22,1.35,Math.cos(a)*.22,0,a,0,1,.03)}B.boxC(.13,.42,.06,C.rd,.18,1.14,.28,-.12,0,.12,1,.02);
   for(let i=0;i<12;i++){const a=(i/12-.5)*4.6+PI;B.boxC(.03,.2,.02,C.st,Math.sin(a)*.24,1.66,Math.cos(a)*.24,-.25*Math.cos(a),a,.25*Math.sin(a),i%2?ST:[.95,.8,.45],.004)}
   B.cylC(.3,.3,.04,C.dk,0,1.76,0,.04,0,-.07,20);B.cylC(.19,.2,.26,C.dk,.01,1.9,0,.04,0,-.07,18);B.cylC(.205,.205,.06,C.rd,0,1.82,0,.04,0,-.07,18);for(const s of[-1,1])B.orb(.034,C.dk,s*.1,1.61,.22);B.g(new THREE.ConeGeometry(.045,.28,10),C.wh,0,1.54,.36,PI/2,0,0,1,1,1,ORA);for(let i=0;i<5;i++)B.orb(.018,C.dk,-.1+i*.05,1.45+Math.abs(i-2)*.018,.236);
   if(SEA==='fruehling'){B.cylC(.55,.6,.02,C.gl,.12,.02,.22,0,0,0,24,[.8,1.05,1.2]);B.cylC(.24,.24,.022,C.gl,-.42,.018,.42,0,0,0,18,[.8,1.05,1.2]);for(const[x,z,r]of[[-.5,-.05,.13],[.58,.02,.1]])B.blob(r,C.wh,x,.03,z,1.3,.6,1,1.05,.14,3,2)}
   else if(SEA==='sommer')for(const[x,z,h]of[[-.45,.2,.62],[-.6,-.05,.85],[.5,.16,.7]]){B.cyl(.018,.022,h,C.gn,x,0,z,7);B.blob(.07,C.lf,x+.07,h*.5,z,1.3,.5,1,1,.1,2,1);for(let k=0;k<9;k++)B.orb(.045,C.wh,x+Math.sin(k*.698)*.09,h+.02+Math.cos(k*.698)*.09,z+.02,1,1,.5,GELB,7);B.orb(.06,C.wd2,x,h+.02,z+.035,1,1,.6,.8,10)}
   else{kuerbis(B,C,.5,0,.22,.2);kuerbis(B,C,-.46,0,.3,.13,[1.2,.8,.25]);for(let i=0;i<7;i++)B.boxC(.12,.012,.09,C.wh,Math.sin(i*2.3)*.6,.012,.25+Math.cos(i*3.1)*.32,0,i*1.4,0,i%2?ORA:[.95,.7,.2],0)}return}
  B.orb(.52,C.wh,0,.44,0,1,.92,1,1.05,20);B.orb(.37,C.wh,0,1.08,0,1,.95,1,1.05,18);B.orb(.27,C.wh,0,1.58,0,1,1,1,1.05,18);for(let i=0;i<14;i++){const a=i/14*TAU;B.boxC(.14,.1,.08,C.rd,Math.sin(a)*.25,1.37,Math.cos(a)*.25,0,a,0,1,.03)}B.boxC(.13,.42,.06,C.rd,.2,1.17,.31,-.12,0,.12,1,.02);
  B.cylC(.3,.3,.04,C.dk,0,1.8,0,0,0,0,20);B.cyl(.19,.2,.26,C.dk,0,1.81,0,18);B.cylC(.205,.205,.06,C.rd,0,1.87,0,0,0,0,18);for(const s of[-1,1])B.orb(.032,C.dk,s*.1,1.65,.24);B.g(new THREE.ConeGeometry(.045,.28,10),C.wh,0,1.58,.38,PI/2,0,0,1,1,1,ORA);for(let i=0;i<5;i++)B.orb(.018,C.dk,-.1+i*.05,1.49+Math.abs(i-2)*.018,.255);for(const y of[.98,1.14])B.orb(.035,C.dk,0,y,.37);
  for(const s of[-1,1]){B.twig(.02,.03,.6,C.wd2,s*.58,1.25,0,0,0,-s*1.05,6);B.twig(.014,.018,.2,C.wd2,s*.8,1.44,0,0,0,-s*.4,5)}},
 (B,{C,SEA})=>{// Schlitten: Geschenke, sonst Blumentöpfe oder Kürbisse
  for(const s of[-1,1]){B.boxC(1.5,.06,.06,C.wd,0,.05,s*.27,0,0,0,HOLZ,.02);for(let i=0;i<5;i++){const a=i/4*PI*.6;B.boxC(.14,.06,.06,C.wd,-.75-Math.sin(a)*.2,.05+(1-Math.cos(a))*.2,s*.27,0,0,-a,HOLZ,.02)}for(const x of[-.45,.1,.6])B.box(.06,.3,.06,C.wd,x,.05,s*.27,0,HOLZ)}for(let i=0;i<4;i++)B.boxC(1.4,.05,.15,C.wd,.05,.37,-.26+i*.175,0,0,0,HELL,.02);
  const G=(x,y,z,w,h,d,p,q,t=1,u=1)=>{B.box(w,h,d,p,x,y,z,0,t,.02);B.box(.07,h+.012,d+.012,q,x,y,z,0,u);B.box(w+.012,h+.012,.07,q,x,y,z,0,u);for(const s of[-1,1])B.orb(.07,q,x+s*.07,y+h+.05,z,1.3,.7,.8,u)};if(SEA!=='winter'){const F={fruehling:[ROSA,GELB],sommer:[ROT,WEISS],herbst:[LILA,ORA]}[SEA];if(SEA==='herbst')kuerbis(B,C,.55,.42,0,.2);for(let i=0;i<(SEA==='herbst'?2:3);i++){const x=-.45+i*.48;B.cyl(.19,.14,.26,C.wd,x,.4,0,16,[1.2,.72,.5]);B.cylC(.2,.2,.05,C.wd,x,.65,0,0,0,0,16,[1.2,.72,.5]);for(let k=0;k<7;k++){const a=k*.9,X=x+Math.sin(a)*.12,Z=Math.cos(a)*.12;B.blob(.09,C.lf,X,.74,Z,1,1,1,1,.14,k,1);B.orb(.06,C.wh,X*1+.01,.86+.04*(k%2),Z+.02,1,.8,1,F[(i+k)%2],8)}}return}G(-.35,.4,0,.42,.36,.42,C.rd,C.st);G(.2,.4,.02,.5,.28,.46,C.gn,C.wh);G(.62,.4,-.04,.26,.44,.3,C.gl,C.rd);G(-.02,.72,0,.32,.26,.3,C.st,C.rd)},
 (B,{C})=>{// Feuerkorb mit Baumstümpfen zum Sitzen
  for(let i=0;i<12;i++){const a=i/12*TAU;B.twig(.02,.02,.62,C.dk,Math.sin(a)*.33,.5,Math.cos(a)*.33,Math.cos(a)*.22,0,-Math.sin(a)*.22,6)}for(const[y,r]of[[.24,.28],[.52,.34],[.8,.4]])for(let i=0;i<18;i++){const a=i/18*TAU;B.boxC(r*.36,.035,.035,C.dk,Math.sin(a)*r,y,Math.cos(a)*r,0,a,0)}for(let i=0;i<3;i++){const a=i/3*TAU;B.boxC(.04,.3,.04,C.dk,Math.sin(a)*.28,.12,Math.cos(a)*.28)}
  for(let i=0;i<6;i++)B.cylC(.06,.06,.6,C.wd2,Math.sin(i*2)*.08,.4+i*.05,Math.cos(i*2)*.08,1.1,i*1.05,0,9);for(let i=0;i<7;i++)B.cone(.1-.008*i,.42-.03*(i%3),C.gl,Math.sin(i*2.2)*.15,.62+.05*(i%2),Math.cos(i*2.2)*.15,8,i%2?[7,1.7,.1]:[6,.85,.05]);/* Glasfarbe leuchtet abends von selbst */
  for(const[x,z,h]of[[-.98,.12,.4],[.95,.2,.36]]){B.cyl(.27,.3,h,C.wd2,x,0,z,16,.95);B.cylC(.25,.25,.03,C.wd,x,h+.01,z,0,0,0,16,HELL);B.cylC(.14,.14,.034,C.wd,x,h+.012,z,0,0,0,14,HOLZ)}B.cylC(.24,.24,.05,C.rd,-.98,.44,.12,0,0,0,16)}];

 // key: [Set, Name, Beschreibung, Preis, ab Level, Höchstzahl, XP, Breite, Tiefe, Höhe]
 const STUECK={
  d_bogen:['fruehling','Blütenbogen','Zum Durchgehen. Blüht jedes Mal anders.',220,15,2,4,2.4,1,2.9],
  d_strauch:['fruehling','Osterstrauch','Zweige in der alten Milchkanne.',90,7,3,2,1.2,1.2,2],
  d_tulpen:['fruehling','Blumenkarre','Eine alte Schubkarre voller Blumen.',130,11,2,3,2.4,1.1,1.3],
  d_liege:['sommer','Liegestuhl','Mit Sonnenschirm. Fehlt nur noch Zeit.',180,14,3,3,2.6,2.2,2.7],
  d_wanne:['sommer','Zinkwanne','Die Ente war schon drin.',120,10,2,3,2.3,1.8,1],
  d_leine:['sommer','Wäscheleine','Hier hängt immer etwas.',95,8,3,2,3,1.5,2],
  d_kuerbis:['herbst','Kürbisse','Vier Stück, und keiner gleicht dem anderen.',110,9,3,2,1.8,1.3,1.1],
  d_drachen:['herbst','Drachen am Zaun','Wartet auf den nächsten Wind.',85,6,2,2,1.8,.9,2.4],
  d_kisten:['herbst','Obstkisten','Frisch gepflückt und gut gestapelt.',140,12,3,3,2,1.6,1.1],
  d_schneemann:['winter','Schneemann','Schmilzt im Frühling. Bis zum nächsten Winter passt ein Strohmann auf seinen Hut auf.',60,5,2,2,1.8,1.4,2.2],
  d_schlitten:['winter','Schlitten','Voll beladen. Wer zieht?',160,13,2,3,2,1,1.3],
  d_feuer:['winter','Feuerkorb','Zwei Baumstümpfe zum Sitzen gehören dazu.',350,16,2,4,2.7,1.2,1.3]};
 const SETS={fruehling:'Frühling',sommer:'Sommer',herbst:'Herbst',winter:'Winter'},IDX={};for(const k in STUECK)(IDX[STUECK[k][0]]=IDX[STUECK[k][0]]||[]).push(k);
 const M={fruehling,sommer,herbst,winter};
 // Steht ein ganzes Set, kommt selten ein Nachbar gucken und denkt laut (kleine Sprechblase, nichts zum Antippen).
 // Jeder hat drei Sätze je Set für die passende Jahreszeit und drei („immer“) für den Rest des Jahres, wenn das Set anders aussieht
 const SPRUCH={
  heinz:{fruehling:['So ’ne Karre hatte mein Vater auch. Mit Mist drin.','Durch den Bogen pass ich gerade so.','Eier am Strauch. Die Hühner gucken schon.'],
   sommer:['Die Ente guckt mich an.','Liegestuhl? Da komm ich nie wieder hoch.','Meine Hemden hingen noch nie so gerade.'],
   herbst:['Schön. Der eine Kürbis steht schief.','Der Drachen will hier weg. Dat seh ich.','Einen Apfel weniger merkt doch keiner.'],
   winter:['Am Feuer bleib ich wat stehen.','Der Schneemann hat ’nen besseren Hut als ich.','Is da für mich auch wat auf dem Schlitten?'],
   immer:['Dat hätt ich mir nich getraut. Aber schön.','Meine Frau darf dat nich sehen. Die will dat auch.','Früher stand hier nur Unkraut.']},
  aenne:{fruehling:['So viele Blumen, und keine davon is meine.','An den Strauch gehören noch Plätzchen.','Unter dem Bogen hätt ich gern geheiratet.'],
   sommer:['Liegestuhl müsste man haben. Und Zeit.','Wäsche an der Luft. Dat riecht man bis zu mir.','Nur fünf Minuten die Füße in die Wanne.'],
   herbst:['Aus dem dicken Kürbis back ich dir wat.','Die Äpfel wären wat für meinen Kuchen.','Dat sieht aus wie bei meiner Oma im Hof.'],
   winter:['Getz fehlt nur noch wat Warmes zu trinken.','Geschenke! Hoffentlich nix zum Abstauben.','Dem Schneemann fehlt ein Schal. Ach nee, hat er.'],
   immer:['Dat machst du mit Liebe, dat sieht man.','Ich geh extra den Umweg hier lang.','So wat bräucht ich vor der Bäckerei.']},
  jupp:{fruehling:['Dat riecht ja besser als meine Küche.','Einmal durchgehen kostet nix, oder?','Tulpen in der Karre. Und wo is der Fahrer?'],
   sommer:['Fehlt nur einer, der sich reinlegt.','In der Wanne halt ich sonst Getränke kalt.','Schirm, Stuhl, Ente. Mehr braucht kein Urlaub.'],
   herbst:['Der Kürbis da hat Ähnlichkeit mit Heinz.','Apfelsaft. Ich sag nur Apfelsaft.','Ein Drachen am Zaun is mir lieber als einer im Haus.'],
   winter:['Ein Feuer, zwei Plätze. Dat reicht für ’ne Kneipe.','Der Schneemann is der ruhigste Gast im Dorf.','Wer den Schlitten zieht, trinkt bei mir umsonst.'],
   immer:['Hier fehlt nur noch ’ne Theke.','Meine Gäste reden schon davon.','Ich guck nur. Ich guck gern.']},
  marlies:{fruehling:['Hier mach ich nächste Woche Unterricht.','Die Kinder würden die Eier sofort zählen.','Tulpen in vier Farben. Eins mit Sternchen.'],
   sommer:['Die Ente bekommt von mir eine Eins.','Ferien. So sehen Ferien aus.','Wer hat die Socken so ordentlich aufgehängt?'],
   herbst:['Der Drachen kommt mir bekannt vor.','Vier Kürbisse. Daraus mache ich eine Rechenaufgabe.','Die Kinder wollen bestimmt alle einen Apfel.'],
   winter:['Der hat ja eine bessere Haltung als ich.','Bitte erst rodeln, dann Hausaufgaben.','Am Feuer könnte man wunderbar vorlesen.'],
   immer:['Das male ich bald mit den Kindern.','So viel Ordnung hätte ich gern im Klassenzimmer.','Ich bleibe nur kurz. Das sage ich immer.']},
  alfons:{fruehling:['Durch so ’nen Bogen geht man gleich gerader.','Dat blüht ja schöner als vorm Rathaus.','Ostern ohne Rede. Wunderbar.'],
   sommer:['Dreißig Jahre im Amt, und nie im Liegestuhl.','Die Ente hat et richtig gemacht.','Weiße Wäsche. Dat is die beste Flagge.'],
   herbst:['Dat kommt ins Gemeindeblatt.','So ’nen Kürbis hatten wir seit Jahren nich.','Den Drachen hätt ich früher genehmigen müssen.'],
   winter:['Dem Schneemann geb ich meine Stimme.','Am Feuer redet et sich leichter als im Saal.','Ein Schlitten voll Geschenke. Und keiner stellt ’nen Antrag.'],
   immer:['Dafür gibt et eigentlich ’ne Urkunde.','Dat zeig ich jedem, der durchs Dorf kommt.','Lindenbrook wird wieder hübsch.']}};
 // Zu welchem Stück des Sets jeder Satz gehört (Stelle in IDX, - = zum ganzen Set): Wer das sagt, steht davor und guckt es an
 const ZU={heinz:['201','102','012','201'],aenne:['210','021','02-','210'],jupp:['202','010','021','201'],marlies:['-12','102','102','012'],alfons:['021','012','-01','021']};
 // Nächster Satz: reihum, damit sich keiner wiederholt, bevor alles einmal dran war. zahl = gespeicherter Zähler je Person
 const spruch=(id,set,jahr,n)=>{const L=(SPRUCH[id]||{})[set===jahr?set:'immer'];if(!L)return null;const i=(n||0)%L.length,q=set===jahr?ZU[id][Object.keys(IDX).indexOf(set)][i]:'-';return[L[i],q==='-'?null:IDX[set][q]]};
 const SYM=()=>{const F='#4b2a1c',s=(k,x)=>`<symbol id="s-${k}" viewBox="0 0 40 40"><ellipse cx="20" cy="36.2" rx="15" ry="2" fill="#000" opacity=".15"/>${x}</symbol>`,p=(d,f,w=1.6)=>`<path d="${d}" fill="${f}" stroke="${F}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`,c=(x,y,r,f,w=1.3)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${F}" stroke-width="${w}"/>`;
  return s('bogen',p('M7 35V19a13 13 0 0126 0v16h-5V20a8 8 0 00-16 0v15z','#5dab44')+[[8,29],[8,21],[11,13],[18,8.4],[26,9.4],[31,15],[32,23],[32,31]].map(([x,y],i)=>c(x,y,2.7,i%2?'#fff6ea':'#f58bb4',1.1)).join(''))
   +s('strauch',p('M20 24L11 8M20 24L15 4M20 24V3M20 24l6-20M20 24l9-15','none',1.8)+p('M13 23h14l2 12H11z','#cfd9de')+p('M11.6 28h16.8','none',2)+[[11,10,'#e0483c'],[16,6,'#ffd047'],[22,5,'#5aa8e0'],[27,8,'#b483e0'],[30,12,'#ff9440']].map(([x,y,f])=>`<ellipse cx="${x}" cy="${y+3}" rx="2.6" ry="3.4" fill="${f}" stroke="${F}" stroke-width="1.1"/>`).join(''))
   +s('tulpen',p('M4 17l6 3','none',3)+p('M8 20h26l-3 10H12z','#c98446')+c(12,32,4,'#7a4a2c')+c(12,32,1.3,'#e0483c',.8)+p('M29 30v5','none',2.4)+[[13,'#e0483c'],[18.5,'#ffd047'],[24,'#f58bb4'],[29.5,'#e0483c']].map(([x,f],i)=>`<path d="M${x} 20v-8" stroke="#3f8a3a" stroke-width="2"/>`+p(`M${x-3} ${8-i%2*2}l1.6 1.8L${x} ${6-i%2*2}l1.4 3.8 1.6-1.8v4a3 3 0 01-6 0z`,f,1.1)).join(''))
   +s('liege',p('M28 35V7','none',2)+p('M16 13a12.5 9.5 0 0124 0z','#fff6ea')+p('M22 12.6c0-5 3-8.6 6-9 3 .4 6 4 6 9z','#4fa3dc')+p('M6 35L22 21M8 21l14 14','none',2.4)+p('M4 16l4-1.6L21 29l-4 2.4z','#e0483c')+p('M9.6 21l3.6-2.4M13.4 25.4l3.6-2.2','none',1.8).replace(/#4b2a1c/g,'#fff6ea'))
   +s('wanne',p('M4 20h32l-3.4 14H7.4z','#cfd9de')+p('M3 18h34v4H3z','#e6eef1')+`<ellipse cx="20" cy="18.6" rx="15" ry="3" fill="#6cc4ea"/>`+p('M12 17c0-3 3-4 6-3.4 1-4.6 8.600-4.600 8.600.4l3.400.8-3.200 1.600c0 3-3 4-6 4-5 0-8.800-1-8.800-3.400z','#ffd047')+c(23.600,12.600,.8,F,.4)+p('M9 26h22','none',1.4))
   +s('leine',p('M5 35V6M35 35V6M2 8h6M32 8h6','none',2.6)+p('M5 9q15 4 30 0','none',1.4)+p('M9 10.600l7 .8v12H9z','#fff6ea')+p('M18 11.500h7v9.500h-7z','#e0483c')+p('M27 11l5-.8v13h-5z','#5aa8e0'))
   +s('kuerbis',[[13,27,8.6,'#f08a2c'],[27.500,28.500,7,'#ffb13c'],[20,16.500,7,'#e8742a']].map(([x,y,r,f])=>`<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r*.8}" fill="${f}" stroke="${F}" stroke-width="1.6"/><ellipse cx="${x}" cy="${y}" rx="${r*.42}" ry="${r*.8}" fill="none" stroke="${F}" stroke-width="1" opacity=".55"/>`+p(`M${x} ${y-r*.8}q.4-2.400 2.400-2.800`,'none',2.2)).join(''))
   +s('drachen',p('M7 35V20M33 35V20','none',3)+p('M4 24h32v3.600H4zM4 30h32v3H4z','#c98446',1.3)+p('M20 2l10 10-10 15L10 12z','#e0483c')+p('M20 2l10 10H10z','#ffd047')+c(17,13.600,1,F,.4)+c(23,13.600,1,F,.4)+p('M17 18q3 2.400 6 0','none',1.4)+p('M20 27q5 2 3 5t4 4','none',1.4))
   +s('kisten',[[4,22],[21,22],[12.500,9]].map(([x,y])=>[2.500,6.500,11,15].map((d,i)=>c(x+d*.93+.3,y+.4+(i%2),2.700,i===2?'#8cc152':'#e0483c',1)).join('')+p(`M${x} ${y+2}h15.500v10.500H${x}z`,'#c98446')+p(`M${x} ${y+7.200}h15.500`,'none',1.2)).join(''))
   +s('schneemann',c(20,28,8,'#fff')+c(20,16.500,5.800,'#fff')+p('M13 11.500h14M15.500 11.500V4h9v7.500z','#3a3340')+p('M15 20.500q5 3 10 0l-.6 3q-4.400 2-8.800 0z','#e0483c',1.2)+c(18,15.500,.8,F,.3)+c(22,15.500,.8,F,.3)+p('M20 17.400l5 1.200-5 .8z','#ff9440',.8)+p('M12.500 25L6 19M27.500 25l6.500-6','none',2)+c(20,27,.9,F,.3)+c(20,31,.9,F,.3))
   +s('schlitten',p('M5 28q-3-5 2-6M5 31h28M9 31v-6M20 31v-6M30 31v-6','none',2.200)+p('M6 23h28v3H6z','#c98446')+p('M8 13h10v10H8z','#e0483c')+p('M13 13v10M8 17.500h10','none',1.8).replace(/#4b2a1c/g,'#ffd047')+p('M19 15h13v8H19z','#4f9d43')+p('M25.500 15v8M19 18.800h13','none',1.8).replace(/#4b2a1c/g,'#fff6ea')+p('M10 11.500q3-3 3 1.500 0-4.500 3-1.500','none',1.800))
   +s('feuer',p('M20 4c1 5 7 7 7 13a7 7 0 01-14 0c0-3 2-4.500 3-7 1 2 2 2.500 2.500 3C19 10 19 7 20 4z','#ff8a2a')+p('M20 13c.6 2.600 3 3.600 3 6a3 3 0 01-6 0c0-2 2-3 3-6z','#ffd047',1)+p('M10 18l3 14h14l3-14M9 18h22M11 24h18M14.500 18l1.500 14M25.500 18L24 32M20 20v12M15 32l-2 4M25 32l2 4','none',2).replace(/#4b2a1c/g,'#3a3340'))};
 function daten(D){if(D.types.d_bogen)return;const L=D.shop.find(c=>c.cat==='deko').items;
  for(const k in STUECK){const[se,name,desc,price,lv,mx,xp,w,d,h]=STUECK[k];D.types[k]={kind:'deko',name,sub:desc};D.foot[k]=[w,d,h];L.push({key:k,type:k,time:0,name,price,step:0,lv,max:[[lv,mx]],xp:0,desc,sea:se,seaName:SETS[se]})}
  try{document.getElementById('ui-sprite').insertAdjacentHTML('beforeend',SYM())}catch(e){}}
 // Set fertig? da = Liste der aufgestellten Stücke (key), hat = schon gemeldete Sets
 const neuFertig=(da,hat)=>Object.keys(IDX).filter(s=>!hat[s]&&IDX[s].every(k=>da.includes(k)));
 return{STUECK,SETS,IDX,SPRUCH,spruch,daten,neuFertig,hat:k=>!!STUECK[k],mass:k=>STUECK[k]&&STUECK[k].slice(7),bau(B,h,k){const s=STUECK[k][0];M[s][IDX[s].indexOf(k)](B,h)}}})();
