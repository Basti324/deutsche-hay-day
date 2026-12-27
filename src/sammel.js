/* ===== SAMMELSTÜCKE aus dem Hofbuch und dem Fischbuch (Testhof und Probe, seit 27.12.2026) =====
   Jede volle Seite bringt ein Stück für den Hof und 5 Diamanten. Das Stück gehört zum Thema der Seite, kaufen kann man es nirgends.
   Modelle: SAMMEL.bau(B,h,key), Vorderseite +z, Boden y=0, h = {THREE,C,SEA} wie bei DEKO. Aussehen je Jahreszeit. Stand: S.buch.sb = {Seite:1} (abgeholt), aufgestellt wird mit GAME.smStell */
const SAMMEL=(()=>{const PI=Math.PI,TAU=PI*2,HOLZ=[1.1,.94,.7],HELL=[1.25,1.08,.84],EICHE=[.98,.72,.46],ORA=[1.25,.6,.2],ROSA=[1.15,.62,.8],LILA=[.72,.55,1.05],ZINK=[.84,.9,.95],WEISS=[1,.98,.93],ROT=[.85,.12,.1],GELB=[1.15,.8,.14],BLAU=[.2,.45,.75],GRUEN=[.14,.48,.2],TANNE=[.1,.34,.2],MESS=[1.1,.76,.24],EISEN=[.17,.17,.2];
 const S=Math.sin,K=Math.cos;
 // Stange von a nach b
 const st=(B,a,b,r,p,t,r2=r,n=10)=>{const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=Math.hypot(...d);B.cylC(r2,r,l,p,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,Math.atan2(d[2],d[1]),0,-Math.asin(d[0]/l),n,t)};
 const rohr=(B,THREE,P,r,p,t,n=20)=>B.g(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P.map(q=>new THREE.Vector3(...q))),n,r,8),p,0,0,0,0,0,0,1,1,1,t);
 const ring=(B,THREE,R,r,p,x,y,z,rx,ry,rz,t,bo=TAU,n=36)=>B.g(new THREE.TorusGeometry(R,r,8,n,bo),p,x,y,z,rx,ry,rz,1,1,1,t);
 // Blüte: fünf Blätter und die Mitte, zeigt nach vorn oben
 const bluete=(B,C,x,y,z,s,t,m=GELB)=>{for(let k=0;k<5;k++)B.orb(.6*s,C.wh,x+S(k*1.257)*s*.8,y+K(k*1.257)*s*.62,z+K(k*1.257)*-s*.35,1,.9,.55,t,7);B.orb(.45*s,C.wh,x,y+s*.12,z+s*.3,1,1,.8,m,7)};
 // Blumenstrauß passend zur Jahreszeit, wächst aus einer Fläche w x d in Höhe y
 const strauss=(B,C,SEA,x,y,z,w,d,h,n=11)=>{const F={fruehling:[ROSA,GELB,WEISS],sommer:[ROT,WEISS,LILA],herbst:[ORA,LILA,GELB],winter:[ROT,ROT,WEISS]}[SEA],G=SEA==='herbst'?[1.05,.9,.5]:SEA==='winter'?[.5,.72,.58]:1;
  for(let i=0;i<n;i++){const a=i*2.4,q=Math.sqrt((i+.4)/n),X=x+S(a)*q*w/2,Z=z+K(a)*q*d/2,H=h*(1.05-.45*q)*(.85+.3*((i*7)%5)/5);
   if(SEA==='winter'){B.cone(.09,H*1.15,C.lf,X,y-.02,Z,7,G);if(i%2)B.orb(.032,C.wh,X+.02,y+H*.7,Z+.06,1,1,1,F[i%3],7);continue}
   B.blob(.1,C.lf,X,y+H*.35,Z,1,1.15,1,G,.12,i,1);B.twig(.012,.014,H,C.gn,X,y+H/2,Z);bluete(B,C,X,y+H,Z+.02,.062+.012*(i%3),F[i%3],SEA==='herbst'?[.5,.3,.14]:GELB)}};
 const kiste=(B,C,x,y,z,w,d,ne,f)=>B.sub(x,y,z,0,b=>{b.boxC(w,.03,d,C.wd2,0,.02,0,ne);for(const s of[-1,1])for(const q of[.05,.135]){b.boxC(w,.075,.025,C.wd,0,q-s*d/2*S(ne),s*d/2,ne,0,0,HOLZ,.008);b.boxC(.025,.075,d,C.wd,s*w/2,q,0,ne,0,0,HOLZ,.008)}f(b)});
 const M={
 // FELD: Omas Gemüsestand mit gestreifter Plane, vier Kisten und der alten Waage
 d_s_feld(B,{C,THREE,SEA}){const Wi=SEA==='winter';
  for(const s of[-1,1]){st(B,[s*1.12,0,-.42],[s*1.12,2.08,-.42],.045,C.wd2,HOLZ);st(B,[s*1.12,0,.42],[s*1.12,1.72,.42],.045,C.wd2,HOLZ);st(B,[s*1.12,2.05,-.45],[s*1.12,1.68,.62],.035,C.wd2,HOLZ);st(B,[s*1.12,.32,-.42],[s*1.12,.32,.42],.03,C.wd2,HOLZ)}
  B.boxC(2.4,.06,.95,C.wd,0,.74,0,0,0,0,HELL,.015);B.boxC(2.3,.26,.04,C.wd,0,.58,.44,0,0,0,HOLZ,.015);B.boxC(2.2,.05,.8,C.wd2,0,.32,0,0,0,0,1,.012);
  // Plane: zwölf Streifen, vorn mit runden Zipfeln
  for(let i=0;i<12;i++){const x=-1.265+i*.23,t=i%2?WEISS:SEA==='herbst'?ORA:ROT;for(let k=0;k<5;k++){const u=k/5,y=2.13-.4*u-.05*S(u*PI);B.boxC(.232,.024,.27,C.wh,x,y-.04,-.44+u*1.12+.11,.36,0,0,t)}B.cylC(.115,.115,.024,C.wh,x,1.655,.735,PI/2,0,0,16,t);B.boxC(.23,.1,.024,C.wh,x,1.705,.735,0,0,0,t)}
  if(Wi)for(let i=0;i<8;i++)B.blob(.21,C.wh,-1.08+i*.31,1.99-.02*(i%2),-.1+.06*(i%3),1.25,.3,1.7,1.04,.12,i,1);
  // Kisten: Möhren, Kartoffeln, Grünkohl, unten Kürbisse
  const T=.32;
  kiste(B,C,-.86,.8,.13,.52,.5,T,b=>{for(let i=0;i<9;i++){const x=-.2+(i%5)*.1,z=(i/5|0)*.12-.02;b.g(new THREE.ConeGeometry(.045,.3,10),C.wh,x,.16+(i/5|0)*.035-z*.3,z+.06,PI/2+.3,0,.1*S(i*3),1,1,1,[1.3,.46,.08]);for(let k=0;k<3;k++)b.boxC(.018,.02,.16,C.lf,x+(k-1)*.03,.21+.02*k,z-.15,.35,(k-1)*.35,0,1.05)}});
  kiste(B,C,-.29,.8,.13,.52,.5,T,b=>{for(let i=0;i<15;i++)b.blob(.075,C.wh,-.19+(i%5)*.095,.15+(i%2)*.035-((i/5|0)-1)*.045,-.15+(i/5|0)*.15,1.15,.85,1,i%3?[.86,.62,.34]:[.95,.72,.42],.1,i,2)});
  kiste(B,C,.28,.8,.13,.52,.5,T,b=>{for(let i=0;i<4;i++){const x=-.125+(i%2)*.25,z=-.12+(i/2|0)*.24,y=.17-z*.3;for(let k=0;k<9;k++){const a=k*.698;b.blob(.075,C.lf,x+S(a)*.085,y+.02*(k%2),z+K(a)*.085,1,.95,1,[.62,.95,.66],.3,k+i*9,2)}b.blob(.075,C.lf,x,y+.06,z,1,.9,1,[1.05,1.35,.85],.3,i,2)}});
  if(!Wi)for(let i=0;i<3;i++){const x=-.72+i*.7,r=.17+.03*(i%2);for(let k=0;k<8;k++){const a=k/8*TAU;B.orb(r*.62,C.wh,x+K(a)*r*.46,.34+r*.68,.12+S(a)*r*.46,1,1.1,1,ORA.map(v=>v*(k%2?1:.9)),10)}B.cylC(.018,.026,.09,C.gn,x,.34+r*1.45,.12,.2,0,.2,7,.8)}
  else for(let i=0;i<10;i++)B.orb(.085,C.wh,-.75+i*.165,.43+.06*(i%2),.12+.09*(i%3),1,.92,1,[1.05,.62,.28],10);
  // Die alte Waage: Messingsäule, zwei Schalen an Ketten, daneben die Gewichte
  B.boxC(.52,.05,.24,C.wd2,.88,.8,.02,0,0,0,EICHE,.012);B.cyl(.018,.03,.52,C.wh,.88,.82,.02,12,MESS);B.orb(.036,C.wh,.88,1.36,.02,1,1.2,1,MESS,12);st(B,[.64,1.27,.02],[1.12,1.33,.02],.013,C.wh,MESS);
  for(const[x,y]of[[.64,1.27],[1.12,1.33]]){for(let k=0;k<3;k++){const a=k*2.094;st(B,[x,y,.02],[x+S(a)*.1,y-.3,.02+K(a)*.1],.004,C.wh,MESS,.004,5)}B.g(new THREE.SphereGeometry(.12,18,6,0,TAU,PI*.62,PI*.38),C.wh,x,y-.24,.02,0,0,0,1,.7,1,MESS);B.cylC(.115,.115,.012,C.wh,x,y-.297,.02,0,0,0,18,MESS)}
  B.blob(.06,C.wh,.64,1.0,.02,1.2,.85,1,[.92,.7,.4],.1,3,2);for(const[x,h,r]of[[.75,.1,.036],[.86,.075,.03],[.95,.055,.024]]){B.cyl(r,r,h,C.wh,x,.825,.14,12,MESS);B.orb(r*.5,C.wh,x,.835+h,.14,1,1,1,MESS,8)}
  B.boxC(.34,.2,.02,C.wd2,-.05,.56,.475,0,0,.03,[.42,.4,.42],.01);for(let i=0;i<3;i++)B.boxC(.2-.05*(i%2),.016,.006,C.wh,-.06,.61-i*.05,.488,0,0,.03,WEISS)},
 // WALD: Baumstumpf als Tisch, drei Fliegenpilze als Hocker, ein Korb voll
 d_s_wald(B,{C,THREE,SEA}){const Wi=SEA==='winter';
  B.cyl(.5,.6,.62,C.wd2,0,0,0,18,.95);for(let i=0;i<7;i++){const a=i/7*TAU+.3;st(B,[S(a)*.5,.22,K(a)*.5],[S(a)*.86,.02,K(a)*.86],.13,C.wd2,.9,.05,8)}B.cylC(.53,.51,.05,C.wd,0,.64,0,0,0,0,22,HELL);for(const r of[.13,.25,.37,.46])ring(B,THREE,r,.006,C.wd2,0,.667,0,PI/2,0,0,[.8,.6,.4]);
  for(let i=0;i<3;i++){const a=i*2.094+.55,x=S(a)*.98,z=K(a)*.98,h=.34;B.cyl(.13,.17,h,C.wh,x,0,z,14,[1,.95,.84]);ring(B,THREE,.14,.03,C.wh,x,h*.72,z,PI/2,0,0,[1,.96,.88]);B.g(new THREE.SphereGeometry(.34,22,10,0,TAU,0,PI/2),C.wh,x,h-.02,z,0,0,0,1,.62,1,ROT);B.cylC(.335,.2,.05,C.wh,x,h-.03,z,0,0,0,22,[1,.92,.8]);
   if(Wi)B.g(new THREE.SphereGeometry(.35,18,8,0,TAU,0,PI*.36),C.wh,x,h,z,0,0,0,1,.64,1,1.05);else for(let k=0;k<11;k++){const b=k*2.4,q=.09+.085*(k%3)*1.1+.02,y=Math.sqrt(Math.max(0,1-(q/.34)**2))*.34*.62;B.orb(.036-.006*(k%3),C.wh,x+S(b)*q,h-.02+y,z+K(b)*q,1,.45,1,WEISS,8)}}
  // Korb mit Steinpilzen, Äpfeln, Nüssen
  B.sub(.06,.665,.02,.4,b=>{b.cyl(.24,.18,.17,C.wd,0,0,0,18,HELL);for(let k=0;k<3;k++)ring(b,THREE,.2+.022*k,.014,C.wd,0,.035+.055*k,0,PI/2,0,0,k%2?HOLZ:HELL);ring(b,THREE,.245,.02,C.wd,0,.175,0,PI/2,0,0,HOLZ);ring(b,THREE,.235,.016,C.wd,0,.175,0,0,.25,0,HOLZ,PI);
   for(let i=0;i<4;i++){const a=i*1.57+.4,x=S(a)*.11,z=K(a)*.11;b.cylC(.03,.042,.1,C.wh,x,.2,z,.5*K(a),0,-.5*S(a),9,[1,.92,.78]);b.orb(.072,C.wh,x+S(a)*.035,.255,z+K(a)*.035,1,.68,1,[.62,.36,.18],12)}b.orb(.066,C.rd,0,.25,.02,1,.94,1,1,12);b.orb(.06,C.rd,.03,.22,.14,1,.94,1,1.05,12);b.orb(.06,C.gn,-.1,.23,-.02,1,.94,1,[1.3,1.3,.7],12)});
  for(let i=0;i<5;i++)B.orb(.035,C.wd2,-.28+.05*(i%3),.69,.2+.05*(i%2),1,1.1,1,[1.15,.75,.42],8);
  for(let i=0;i<9;i++){const a=i*.7;B.blob(.1,C.lf,S(a)*.66,.05,K(a)*.66,1.3,.6,1.3,SEA==='herbst'?[1.2,.8,.4]:Wi?[.8,1,.86]:1.6,.15,i,1)}
  if(SEA==='herbst')for(let i=0;i<9;i++)B.boxC(.12,.012,.09,C.wh,S(i*2.2)*.95,.014,K(i*3.1)*.9,0,i*1.4,0,i%2?ORA:[.95,.7,.2])},
 // TIERE: Reh und Hase, aus einem Eichenstamm geschnitzt
 d_s_tiere(B,{C,THREE,SEA}){const E=EICHE,D=[.78,.54,.33],L=[1.2,.94,.66];
  B.cyl(.62,.7,.2,C.wd2,0,0,0,20,.9);B.cylC(.63,.61,.03,C.wd,0,.21,0,0,0,0,22,HELL);for(const r of[.2,.36,.52])ring(B,THREE,r,.006,C.wd2,0,.227,0,PI/2,0,0,[.8,.6,.4]);
  B.sub(-.1,.22,-.04,.5,b=>{// das Reh steht und schaut über die Schulter zu dir
   for(const[x,z,v]of[[.085,.27,0],[-.085,.25,.05],[.09,-.27,-.04],[-.09,-.25,.03]]){const h=z>0;st(b,[x,.62,z],[x*1.02,.32,z+(h?.02:-.055)+v],h?.05:.066,C.wd,E,.034,9);st(b,[x*1.02,.32,z+(h?.02:-.055)+v],[x,.05,z+v],.032,C.wd,E,.024,9);b.boxC(.05,.06,.075,C.wd2,x,.03,z+v+.012,0,0,0,D,.012)}
   b.g(new THREE.LatheGeometry([[0,-.44],[.09,-.43],[.165,-.37],[.2,-.27],[.198,-.15],[.178,0],[.186,.13],[.2,.24],[.17,.34],[.09,.4],[0,.41]].map(q=>new THREE.Vector2(...q)),20),C.wd,0,.75,-.02,PI/2,0,0,.86,1,1,E);b.orb(.055,C.wd,0,.86,-.43,.8,1.3,.7,L,9);
   st(b,[0,.82,.28],[.02,1.2,.44],.125,C.wd,E,.075,12);b.orb(.13,C.wd,0,.86,.3,.85,1.1,.95,E,12);
   b.sub(.02,1.27,.46,.75,k=>{k.orb(.115,C.wd,0,.02,0,.88,.95,1.05,E,14);k.cylC(.046,.082,.16,C.wd,0,-.02,.13,PI/2-.18,0,0,12,E);k.orb(.05,C.wd,0,-.036,.205,1,.9,.8,D,10);k.orb(.024,C.dk,0,-.02,.243,1.2,.8,.8,1,8);for(const s of[-1,1]){k.g(new THREE.SphereGeometry(.09,10,8),C.wd,s*.135,.1,-.03,.1,s*-.35,s*-.95,.5,1.35,.28,E);k.g(new THREE.SphereGeometry(.062,8,6),C.wd,s*.137,.102,-.008,.1,s*-.35,s*-.95,.45,1.35,.22,L);k.orb(.021,C.dk,s*.083,.035,.07,1,1.2,1,1,8);st(k,[s*.045,.1,0],[s*.075,.3,-.03],.017,C.wd,L,.011,7);st(k,[s*.062,.2,-.015],[s*.085,.27,.05],.011,C.wd,L,.006,6)}});
   for(let i=0;i<7;i++)b.orb(.02,C.wd,(i%2?1:-1)*(.14+.012*(i%3)),.83+.03*(i%3),-.28+i*.075,.5,1,1,L,7)});
  B.sub(.38,.225,.26,-.35,b=>{b.orb(.12,C.wd,0,.11,-.03,.85,1,1.1,L,12);b.orb(.08,C.wd,0,.24,.06,.9,1,1,L,12);for(const s of[-1,1]){b.g(new THREE.SphereGeometry(.03,8,8),C.wd,s*.035,.36,.02,-.2,0,s*-.12,.8,3,.5,L);b.orb(.012,C.dk,s*.056,.26,.115,1,1,1,1,7);b.orb(.035,C.wd,s*.055,.03,.09,1,.7,1.6,L,8)}b.orb(.012,C.dk,0,.235,.14,1,1,1,1,6);b.orb(.045,C.wh,0,.08,-.16,1,1,1,[1.1,.95,.75],8)});
  for(let i=0;i<8;i++){const a=i*.785+.2;B.blob(.1,C.lf,S(a)*.74,.05,K(a)*.74,1.2,.75,1.2,SEA==='herbst'?[1.2,.8,.4]:SEA==='winter'?[.8,1,.86]:1.7,.15,i,1);if(SEA!=='winter'&&i%2)bluete(B,C,S(a)*.78,.16,K(a)*.78,.035,SEA==='herbst'?LILA:SEA==='sommer'?WEISS:GELB)}
  if(SEA==='winter')for(let i=0;i<5;i++)B.blob(.12,C.wh,S(i*2.5)*.45,.235,K(i*2.5)*.42,1.5,.25,1.3,1.04,.12,i,1)},
 // KÜCHE: Omas alter Eisenherd, aus den Töpfen wachsen Blumen und Kräuter
 d_s_kueche(B,{C,THREE,SEA}){const W=[.94,.9,.8];
  for(const x of[-.58,.58])for(const z of[-.28,.28]){st(B,[x,.24,z],[x*1.08,0,z*1.12],.045,C.dk,EISEN,.03,9)}
  B.boxC(1.32,.62,.76,C.wh,0,.55,0,0,0,0,W,.035);B.boxC(1.42,.06,.86,C.dk,0,.89,0,0,0,0,1.1,.02);B.boxC(1.36,.05,.8,C.dk,0,.25,0,0,0,0,1,.015);
  // Backofenklappe mit Messinggriff, Feuerklappe, Schürze
  B.boxC(.56,.4,.03,C.wh,.26,.58,.39,0,0,0,[.78,.86,.88],.02);st(B,[.06,.72,.45],[.46,.72,.45],.016,C.wh,MESS);for(const x of[.08,.44])st(B,[x,.72,.4],[x,.72,.45],.012,C.wh,MESS);ring(B,THREE,.075,.012,C.wh,.26,.55,.408,0,0,0,MESS);B.boxC(.34,.2,.03,C.dk,-.36,.68,.39,0,0,0,1.2,.015);B.boxC(.34,.13,.03,C.dk,-.36,.45,.39,0,0,0,1.2,.015);for(const y of[.68,.45])B.orb(.022,C.wh,-.24,y,.42,1,1,1,MESS,8);for(let i=0;i<4;i++)B.boxC(.05,.012,.012,C.wh,-.43+i*.05,.45,.408,0,0,0,EISEN);
  st(B,[-.7,.86,.5],[.7,.86,.5],.018,C.wh,MESS);for(const x of[-.68,0,.68])st(B,[x,.87,.42],[x,.86,.5],.012,C.wh,MESS);B.boxC(.3,.36,.018,C.wh,.42,.7,.525,0,0,0,WEISS);for(let i=0;i<3;i++)B.boxC(.302,.03,.02,C.wh,.42,.78-i*.09,.526,0,0,0,ROT);
  // Ofenrohr
  B.cyl(.085,.085,.85,C.dk,-.45,.92,-.24,14,1.15);ring(B,THREE,.088,.014,C.dk,-.45,1.25,-.24,PI/2,0,0,1.4);B.cylC(.17,.13,.05,C.dk,-.45,1.86,-.24,0,0,0,14,1.2);for(let k=0;k<3;k++)st(B,[-.45+S(k*2.1)*.08,1.76,-.24+K(k*2.1)*.08],[-.45+S(k*2.1)*.08,1.84,-.24+K(k*2.1)*.08],.01,C.dk,1);
  // Emailtopf, Kupferkessel, Pfanne
  B.cyl(.2,.19,.24,C.wh,.28,.92,.02,20,[.2,.4,.62]);ring(B,THREE,.2,.014,C.wh,.28,1.16,.02,PI/2,0,0,WEISS);for(const s of[-1,1])ring(B,THREE,.045,.012,C.wh,.28+s*.22,1.08,.02,PI/2,0,0,WEISS);B.cylC(.18,.18,.02,C.so,.28,1.15,.02,0,0,0,18);strauss(B,C,SEA,.28,1.15,.02,.32,.32,.42,11);
  B.orb(.17,C.wh,-.14,1.04,.12,1,.78,1,[1.05,.52,.28],18);B.cyl(.1,.13,.06,C.wh,-.14,1.13,.12,16,[1.05,.52,.28]);st(B,[-.01,1.03,.16],[.1,1.15,.2],.028,C.wh,[1.05,.52,.28],.018);ring(B,THREE,.14,.011,C.dk,-.14,1.15,.12,0,.35,0,1,PI);B.cylC(.09,.09,.02,C.so,-.14,1.185,.12,0,0,0,14);for(let i=0;i<8;i++)B.blob(.05,C.lf,-.14+S(i*2.4)*.06,1.22+.03*(i%3),.12+K(i*2.4)*.06,1,1.2,1,SEA==='winter'?[.6,.8,.65]:[1.1,1.3,.8],.2,i,1);
  B.cylC(.15,.12,.05,C.dk,-.47,.945,.18,0,0,0,18,1.2);st(B,[-.6,.965,.2],[-.86,.99,.25],.014,C.wd2,HOLZ);
  if(SEA==='winter'){B.blob(.24,C.wh,.55,.93,-.24,1,.35,.7,1.04,.12,1,2);B.blob(.2,C.wh,0,.93,-.28,1.3,.3,.5,1.04,.12,2,2);B.cylC(.18,.14,.05,C.wh,-.45,1.9,-.24,0,0,0,14,1.05)}
  for(const s of[-1,1])for(let i=0;i<3;i++)B.blob(.09,C.lf,s*(.66+.05*i),.06,-.1+i*.16,1.2,.9,1.1,SEA==='herbst'?[1.2,.8,.4]:SEA==='winter'?[.8,1,.86]:1.7,.15,i,1)},
 // WETTER: Opas Wettermast mit Hahn, Thermometer, Regenmesser und Windsack
 d_s_wetter(B,{C,THREE,SEA}){
  B.cyl(.36,.42,.16,C.sn,0,0,0,14,.95);st(B,[0,.1,0],[0,2.5,0],.06,C.wd2,HELL,.045,12);
  for(const[a,n]of[[0,0],[1,1],[2,2],[3,3]]){const w=a*PI/2;st(B,[0,2.28,0],[S(w)*.34,2.28,K(w)*.34],.013,C.dk,1);B.orb(.036,C.wh,S(w)*.37,2.28,K(w)*.37,1,1,1,n?MESS:ROT,10)}
  st(B,[0,2.45,0],[0,2.72,0],.015,C.dk,1);B.orb(.035,C.wh,0,2.55,0,1,1,1,MESS,10);
  // Hahn und Pfeil, stehen im Wind
  B.sub(0,2.72,0,-.35,b=>{st(b,[0,0,-.42],[0,0,.4],.013,C.dk,1);b.g(new THREE.ConeGeometry(.05,.13,4),C.dk,0,0,.45,PI/2,0,0,1,1,1,1);b.boxC(.012,.16,.15,C.dk,0,.0,-.42);const H=new THREE.Shape();H.moveTo(.2,.42);H.quadraticCurveTo(.27,.4,.2,.36);H.quadraticCurveTo(.21,.24,.13,.13);H.quadraticCurveTo(.06,.03,-.06,.05);H.quadraticCurveTo(-.17,.1,-.19,.22);H.quadraticCurveTo(-.32,.2,-.32,.36);H.quadraticCurveTo(-.3,.5,-.17,.47);H.quadraticCurveTo(-.24,.4,-.14,.34);H.quadraticCurveTo(-.04,.24,.04,.28);H.quadraticCurveTo(.06,.42,.13,.46);H.closePath();b.g(new THREE.ExtrudeGeometry(H,{depth:.03,bevelEnabled:true,bevelSize:.012,bevelThickness:.01,bevelSegments:2}),C.wh,.015,0,0,0,-PI/2,0,1,1,1,MESS);
   for(let k=0;k<3;k++)b.orb(.03,C.wh,0,.485-.012*Math.abs(k-1),.09+k*.045,.6,1.1,.9,ROT,8);b.orb(.022,C.wh,0,.35,.205,.7,1.4,.8,ROT,8);b.orb(.012,C.dk,.03,.425,.145,1,1,1,1,6);b.orb(.012,C.dk,-.03,.425,.145,1,1,1,1,6)});
  // Wetterhäuschen: Dach, Thermometer, Schiefertafel
  B.boxC(.5,.62,.13,C.wd,0,1.42,.1,0,0,0,HOLZ,.02);for(const s of[-1,1])B.boxC(.38,.04,.3,C.rd,s*.155,1.795,.12,0,0,-s*.5,1,.012);
  B.boxC(.1,.44,.02,C.wh,-.14,1.42,.172,0,0,0,WEISS,.01);const h={fruehling:.16,sommer:.29,herbst:.17,winter:.06}[SEA];B.boxC(.022,h,.012,C.wh,-.14,1.26+h/2,.186,0,0,0,ROT);B.orb(.026,C.wh,-.14,1.245,.186,1,1,.6,ROT,9);for(let i=0;i<7;i++)B.boxC(i%3?.02:.035,.006,.005,C.dk,-.108,1.29+i*.05,.184);
  B.boxC(.23,.3,.02,C.dk,.1,1.46,.172,0,0,0,[1.2,1.25,1.3],.01);if(SEA==='winter')for(let k=0;k<3;k++)B.boxC(.012,.14,.006,C.wh,.1,1.47,.186,0,0,k*PI/3,WEISS);else if(SEA==='herbst'){B.orb(.045,C.wh,.08,1.5,.182,1.2,.8,.15,WEISS,9);B.orb(.04,C.wh,.13,1.49,.182,1.2,.8,.15,WEISS,9);for(let k=0;k<3;k++)B.boxC(.008,.04,.005,C.wh,.06+k*.04,1.41,.186,0,0,.3,[.6,.85,1.1])}else{B.orb(.045,C.wh,.1,1.47,.182,1,1,.15,GELB,12);for(let k=0;k<8;k++)B.boxC(.008,.03,.005,C.wh,.1+S(k*.785)*.075,1.47+K(k*.785)*.075,.184,0,0,-k*.785,GELB)}B.boxC(.26,.025,.05,C.wd2,.1,1.29,.18);
  // Regenmesser am Seitenarm
  st(B,[0,1.0,0],[.42,1.0,.08],.022,C.wd2,HELL);B.cyl(.058,.045,.3,C.gl,.44,.88,.08,14,[1.05,1.2,1.3]);B.cyl(.05,.042,SEA==='herbst'?.2:SEA==='winter'?.05:.11,C.wh,.44,.885,.08,14,[.3,.6,.95]);ring(B,THREE,.06,.012,C.wh,.44,1.18,.08,PI/2,0,0,ZINK);
  // Windsack
  st(B,[0,2.02,0],[-.3,2.06,.02],.016,C.dk,1);ring(B,THREE,.09,.01,C.dk,-.34,2.06,.02,0,PI/2,0,1);for(let i=0;i<5;i++){const x=-.4-i*.115,y=2.05-.016*i*i;B.cylC(.09-.012*i,.078-.012*i,.12,C.wh,x,y,.02,0,0,-PI/2+.05*i,14,i%2?WEISS:ROT)}
  strauss(B,C,SEA,-.26,.02,.36,.34,.2,.26,5);strauss(B,C,SEA,.3,.02,.34,.26,.2,.22,4);if(SEA==='winter')for(const s of[-1,1])B.boxC(.38,.04,.31,C.wh,s*.158,1.835,.12,0,0,-s*.5,1.04,.018)},
 // SCHNEEMÄNNER: der alte Rodelschlitten. Winter: Decke, Laterne, Schlittschuhe. Sonst wachsen Blumen darauf
 d_s_winter(B,{C,THREE,SEA}){const Wi=SEA==='winter';
  for(const s of[-1,1]){rohr(B,THREE,[[-.78,.035,s*.27],[-.3,.02,s*.27],[.4,.02,s*.27],[.7,.06,s*.27],[.86,.2,s*.26],[.86,.36,s*.25],[.76,.44,s*.25]],.026,C.wd,HOLZ,30);rohr(B,THREE,[[-.78,.008,s*.27],[-.3,-.004,s*.27],[.4,-.004,s*.27],[.7,.034,s*.27]],.012,C.wh,ZINK,16);for(const x of[-.52,0,.46])st(B,[x,.04,s*.27],[x,.33,s*.24],.028,C.wd2,HOLZ,.024,9);st(B,[-.72,.345,s*.24],[.8,.4,s*.25],.024,C.wd2,HOLZ)}
  for(let i=0;i<5;i++)B.boxC(1.36,.03,.095,C.wd,-.02,.375,-.21+i*.105,0,0,.035,i%2?HELL:HOLZ,.01);for(const x of[-.52,0,.46])st(B,[x,.3,-.25],[x,.3,.25],.022,C.wd2,HOLZ);st(B,[.77,.44,-.27],[.77,.44,.27],.024,C.wd2,HOLZ);
  rohr(B,THREE,[[.77,.44,.12],[1.0,.2,.3],[.95,.03,.46],[.6,.015,.5]],.012,C.wh,ROT,20);
  if(Wi){B.boxC(.74,.05,.5,C.wh,-.28,.42,0,0,0,.035,ROT,.02);for(let i=0;i<3;i++)B.boxC(.05,.053,.505,C.wh,-.5+i*.22,.421,0,0,0,.035,WEISS,.01);for(const s of[-1,1])B.boxC(.74,.2,.025,C.wh,-.28,.33,s*.262,0,0,.035,ROT,.01);
   B.cyl(.09,.1,.03,C.dk,.3,.41,.02,12);B.cyl(.07,.07,.18,C.st,.3,.44,.02,10,[1.5,1.2,.6]);for(let k=0;k<4;k++)st(B,[.3+S(k*1.57+.8)*.08,.44,.02+K(k*1.57+.8)*.08],[.3+S(k*1.57+.8)*.08,.62,.02+K(k*1.57+.8)*.08],.009,C.dk,1);B.cone(.11,.09,C.dk,.3,.62,.02,12);ring(B,THREE,.05,.008,C.dk,.3,.72,.02,0,0,0,1);
   for(const s of[-1,1])B.sub(-.42+s*.09,.45,.05*s,.3+s*.5,b=>{b.boxC(.09,.05,.24,C.wh,0,.07,0,0,0,0,WEISS,.02);b.boxC(.09,.15,.11,C.wh,0,.14,-.065,0,0,0,WEISS,.03);b.boxC(.012,.05,.3,C.wh,0,.02,.01,0,0,0,ZINK);b.boxC(.095,.03,.115,C.wh,0,.215,-.065,0,0,0,ROT,.01)});
   for(let i=0;i<4;i++)B.blob(.16,C.wh,-.6+i*.42,.01,.32*(i%2?1:-1),1.5,.4,.9,1.04,.12,i,2)}
  else{B.boxC(1.12,.17,.42,C.wd,-.06,.47,0,0,0,.035,HOLZ,.02);B.boxC(1.04,.03,.34,C.so,-.06,.55,0,0,0,.035);strauss(B,C,SEA,-.36,.54,0,.46,.32,.34,10);strauss(B,C,SEA,.22,.56,0,.46,.32,.28,10);for(let i=0;i<9;i++){const x=-.55+i*.125;B.blob(.075,C.lf,x,.49-.07*(i%3),.235,1,1.2,.8,SEA==='herbst'?[1.1,.85,.45]:1.05,.15,i,1);if(i%2)bluete(B,C,x,.46-.05*(i%3),.29,.034,SEA==='herbst'?ORA:LILA)}}},
 // FISCHBUCH: der Angelplatz. Klappstuhl, Rute auf der Gabel, Kescher, Eimer, Gummistiefel
 d_s_angeln(B,{C,THREE,SEA}){const Wi=SEA==='winter',ST=[.22,.46,.34];
  B.sub(-.3,0,-.15,.25,b=>{for(const s of[-1,1]){st(b,[s*.27,0,.24],[s*.27,.62,-.2],.022,C.wd2,HELL);st(b,[s*.24,0,-.24],[s*.24,.5,.22],.022,C.wd2,HELL);st(b,[s*.27,.44,-.08],[s*.27,1.02,-.3],.022,C.wd2,HELL);b.boxC(.06,.03,.44,C.wd,s*.28,.64,.0,0,0,0,HELL,.012);st(b,[s*.28,.45,.19],[s*.28,.63,.17],.016,C.wd2,HELL)}
   for(let i=0;i<5;i++)b.boxC(.5,.018,.105,C.wh,0,.475-.022*S((i+.5)/5*PI),-.18+i*.095,0,0,0,i%2?WEISS:ST);for(let i=0;i<3;i++)b.boxC(.5,.105,.018,C.wh,0,.76+i*.098,-.205-i*.037,-.36,0,0,i%2?WEISS:ST)});
  // Rute liegt schräg auf der Astgabel, Schnur und Pose hängen
  st(B,[.62,.0,.34],[.62,.52,.36],.02,C.wd2,1);for(const s of[-1,1])st(B,[.62,.5,.36],[.62+s*.02,.62,.36+s*.07],.013,C.wd2,1);st(B,[.16,.24,.43],[.44,.46,.385],.026,C.wd,HELL,.02);rohr(B,THREE,[[.4,.43,.39],[.62,.61,.355],[.92,.92,.31],[1.1,1.24,.27],[1.17,1.6,.24]],.011,C.wd,ORA,22);B.cylC(.055,.055,.06,C.wh,.32,.32,.45,PI/2,0,0,14,ZINK);st(B,[.32,.32,.48],[.37,.35,.52],.009,C.dk,1);rohr(B,THREE,[[1.17,1.6,.24],[1.19,1.2,.26],[1.17,.95,.28]],.004,C.wh,WEISS,8);B.orb(.04,C.wh,1.17,.92,.28,1,1.3,1,ROT,10);B.orb(.036,C.wh,1.17,.885,.28,1,1.1,1,WEISS,10);
  // Zinkeimer mit Fisch
  B.sub(.28,0,.5,.3,b=>{b.cyl(.17,.13,.27,C.wh,0,0,0,18,ZINK);ring(b,THREE,.172,.012,C.wh,0,.27,0,PI/2,0,0,ZINK);ring(b,THREE,.17,.008,C.dk,0,.27,0,.95,0,0,1,PI);b.cylC(.155,.155,.02,Wi?C.wh:C.gl,0,.24,0,0,0,0,18,Wi?[.8,.94,1.05]:[.8,1.05,1.2]);if(!Wi){b.g(new THREE.SphereGeometry(.05,12,8),C.wh,.02,.29,0,.5,0,.35,.75,2.1,1,[.55,.68,.62]);b.g(new THREE.ConeGeometry(.075,.12,3),C.wh,-.03,.42,.045,PI+.5,0,.35,1,1,.3,[.8,.4,.28])}});
  // Kescher lehnt am Stuhl
  st(B,[-.86,0,.2],[-.66,1.12,-.3],.018,C.wd,HELL);B.sub(-.62,1.32,-.38,0,b=>{ring(b,THREE,.19,.014,C.wh,0,0,0,-.4,0,-.15,ZINK);for(let k=0;k<9;k++){const a=k*.698;rohr(b,THREE,[[K(a)*.19,S(a)*.175,-S(a)*.07],[K(a)*.13,S(a)*.12-.05,-.16],[0,-.07,-.25]],.005,C.wh,WEISS,6)}for(const r of[.155,.1])ring(b,THREE,r,.004,C.wh,0,-.03,r>.12?-.1:-.19,-.4,0,-.15,WEISS)});
  // Gummistiefel, Köderdose
  for(const s of[-1,1])B.sub(-.78+s*.1,0,.56+s*.02,.35+s*.2,b=>{b.cyl(.075,.066,.34,C.wh,0,.02,0,14,ST);b.boxC(.12,.1,.27,C.wh,0,.065,.07,0,0,0,ST,.045);b.boxC(.13,.03,.29,C.dk,0,.015,.07,0,0,0,1,.01);ring(b,THREE,.076,.012,C.wh,0,.36,0,PI/2,0,0,GELB);if(s>0&&!Wi){b.twig(.01,.012,.2,C.gn,0,.42,0);bluete(b,C,0,.53,.01,.05,SEA==='herbst'?LILA:WEISS)}});
  B.cyl(.07,.07,.08,C.wh,-.16,0,.62,14,ROT);B.cylC(.074,.074,.02,C.wh,-.16,.09,.62,0,0,0,14,WEISS);
  for(let i=0;i<8;i++){const x=.78+.07*(i%4),z=-.32+.09*(i/4|0),h=.5+.12*(i%3);B.twig(.009,.013,h,C.wh,x,h/2,z,.05*(i%3-1),0,.06*(i%4-1.5),5,Wi||SEA==='herbst'?[.8,.66,.36]:[.3,.52,.18]);for(let k=0;k<3;k++)B.g(new THREE.ConeGeometry(.02,h*(1.05-.2*k),4),C.wh,x+.05*S(i*2+k*2.1),h*(.5-.1*k),z+.05*K(i*2+k*2.1),.16*K(i*2+k*2.1),0,-.16*S(i*2+k*2.1),1,1,.35,Wi||SEA==='herbst'?[.86,.7,.36]:[.34+.05*k,.58,.2]);if(i%2)B.cylC(.026,.026,.13,C.wd2,x+.0,h,z,0,0,0,8,[1,.62,.36])}
  if(Wi)for(let i=0;i<4;i++)B.blob(.15,C.wh,S(i*2)*.7,.01,K(i*2.3)*.5,1.5,.4,1.1,1.04,.12,i,2)},
 // ALLES VOLL: Omas Fahrrad mit Korb. Auf dem Gepäckträger liegt ein Kissen für die Katze
 d_s_alles(B,{C,THREE,SEA}){const F=[.2,.52,.5],R=.34,H=[-.56,R,0],V=[.58,R,0],T=[-.02,.31,0],Sa=[-.17,.86,0],L=[.4,.92,0];
  for(const[x]of[H,V]){ring(B,THREE,R-.025,.03,C.dk,x,R,0,0,0,0,1.1,TAU,40);ring(B,THREE,R-.06,.012,C.wh,x,R,0,0,0,0,ZINK,TAU,36);B.cylC(.03,.03,.09,C.wh,x,R,0,PI/2,0,0,12,ZINK);for(let k=0;k<10;k++){const a=k*PI/5;st(B,[x,R,0],[x+K(a)*(R-.06),R+S(a)*(R-.06),0],.004,C.wh,ZINK,.004,5)}}
  // Tiefer Einstieg, wie bei einem Damenrad
  rohr(B,THREE,[[.42,.84,0],[.3,.5,0],[.12,.34,0],T],.028,C.wh,F,18);rohr(B,THREE,[[.42,.76,0],[.24,.52,0],[-.02,.47,0],[-.09,.6,0]],.02,C.wh,F,16);st(B,T,Sa,.026,C.wh,F);st(B,Sa,[-.2,.97,0],.018,C.wh,ZINK);for(const s of[-1,1]){st(B,T,[H[0],R,s*.05],.014,C.wh,F);st(B,[-.13,.74,0],[H[0],R,s*.05],.012,C.wh,F);st(B,[.47,.68,s*.03],[V[0],R,s*.05],.015,C.wh,F)}st(B,[.47,.68,0],L,.026,C.wh,F);st(B,L,[.385,1.02,0],.016,C.wh,ZINK);
  // Schutzbleche, Kettenkasten, Pedale
  for(const[x,a]of[[H[0],.15],[V[0],.55]])for(let i=0;i<9;i++){const w=a+i*.27;B.boxC(.1,.014,.075,C.wh,x+K(w)*(R+.03),R+S(w)*(R+.03),0,0,0,w+PI/2,F,.004)}B.g(new THREE.CapsuleGeometry(.075,.46,6,14),C.wh,-.27,.325,.055,0,0,PI/2-.03,1,1,.35,F);B.cylC(.035,.035,.14,C.wh,T[0],T[1],.02,PI/2,0,0,12,ZINK);st(B,[T[0],T[1],.1],[T[0]+.11,T[1]-.1,.1],.012,C.wh,ZINK);B.boxC(.1,.026,.09,C.dk,T[0]+.11,T[1]-.11,.15,0,0,0,1,.008);st(B,[T[0],T[1],-.08],[T[0]-.11,T[1]+.1,-.08],.012,C.wh,ZINK);B.boxC(.1,.026,.09,C.dk,T[0]-.11,T[1]+.11,-.13,0,0,0,1,.008);
  // Sattel, Lenker mit Holzgriffen, Klingel, Lampe
  B.orb(.1,C.wd2,-.24,1.0,0,1.15,.42,1.05,[1.05,.62,.4],14);B.orb(.06,C.wd2,-.12,.995,0,1.7,.4,.62,[1.05,.62,.4],12);for(const s of[-1,1]){rohr(B,THREE,[[.385,1.02,0],[.42,1.09,s*.1],[.36,1.1,s*.24],[.22,1.06,s*.27]],.014,C.wh,ZINK,14);st(B,[.26,1.07,s*.268],[.14,1.045,s*.272],.022,C.wd2,[1.05,.62,.4])}B.orb(.036,C.wh,.36,1.135,.14,1,.75,1,MESS,12);B.cylC(.062,.04,.08,C.wh,.51,.83,0,0,0,-PI/2,14,ZINK);B.cylC(.055,.055,.012,C.st,.555,.83,0,0,0,PI/2,14,[1.4,1.2,.7]);
  // Korb vorn am Lenker mit Blumen
  B.sub(.6,.93,0,0,b=>{b.cyl(.185,.14,.22,C.wd,0,0,0,18,HELL);for(let k=0;k<4;k++)ring(b,THREE,.147+.012*k,.011,C.wd,0,.03+.052*k,0,PI/2,0,0,k%2?HOLZ:HELL);ring(b,THREE,.188,.016,C.wd,0,.22,0,PI/2,0,0,HOLZ);strauss(b,C,SEA,0,.18,0,.28,.28,.26,10)});
  // Gepäckträger mit Kissen
  for(const s of[-1,1]){st(B,[-.3,.74,s*.07],[-.86,.74,s*.07],.011,C.dk,1);st(B,[H[0]-.12,.74,s*.07],[H[0],R,s*.055],.009,C.dk,1)}for(const x of[-.4,-.6,-.84])st(B,[x,.74,-.07],[x,.74,.07],.009,C.dk,1);B.boxC(.44,.07,.27,C.wh,-.64,.785,0,0,0,0,SEA==='winter'?ROT:[1.05,.45,.42],.03);for(let i=0;i<3;i++)for(let k=0;k<2;k++)B.orb(.017,C.wh,-.79+i*.15,.822,-.07+k*.14,1,.6,1,WEISS,7);
  // Ständer
  st(B,[-.08,.3,-.05],[-.18,0,-.24],.014,C.wh,ZINK);B.boxC(.05,.016,.07,C.dk,-.185,.008,-.25);if(SEA==='winter'){B.blob(.1,C.wh,-.22,1.03,0,1.1,.3,.95,1.04,.1,1,2);for(const x of[H[0],V[0]])B.blob(.13,C.wh,x,.02,.02,1.7,.45,1,1.04,.12,2,2)}else for(let i=0;i<9;i++){const x=-.8+i*.2,z=(i%2?.2:-.18)+.05*S(i*3);B.twig(.008,.01,.16,C.wh,x,.08,z,0,0,0,4,[.3,.52,.18]);bluete(B,C,x,.17,z,.03,SEA==='herbst'?LILA:SEA==='sommer'?WEISS:GELB,SEA==='fruehling'?ORA:GELB)}}};
 //       Seite im Hofbuch → Stück: [Name, Satz, Breite, Tiefe, Höhe]
 const ST={d_s_feld:['Omas Gemüsestand','Mit der alten Waage. Die geht heute noch aufs Gramm genau.',2.8,1.8,2.2],d_s_wald:['Tisch am Waldrand','Ein Baumstumpf, drei Pilze zum Sitzen und ein Korb voll.',2.6,2.6,1],d_s_tiere:['Reh aus Eiche','Aus einem Stück geschnitzt. Der Hase saß noch im Rest vom Stamm.',1.8,1.8,1.7],
  d_s_kueche:['Omas alter Herd','Gekocht wird darauf nicht mehr. Jetzt blüht es aus den Töpfen.',1.8,1.4,1.9],d_s_wetter:['Opas Wettermast','Mit Hahn, Thermometer und Regenmesser. Opa hat jeden Morgen abgelesen.',1.6,1.4,3.2],d_s_winter:['Der alte Rodelschlitten','Im Winter liegt eine Decke darauf, sonst wachsen Blumen.',2.2,1.4,.9],
  d_s_angeln:['Dein Angelplatz','Stuhl, Rute, Kescher und trockene Stiefel. Mehr braucht man nicht.',2.6,1.8,1.6],d_s_alles:['Omas Fahrrad','Damit hat Oma die Eier ausgefahren. Das Kissen hinten gehört jetzt der Katze.',2.2,1.2,1.2]};
 const SEITE={feld:'d_s_feld',wald:'d_s_wald',tiere:'d_s_tiere',kueche:'d_s_kueche',wetter:'d_s_wetter',winter:'d_s_winter',alles:'d_s_alles',fische:'d_s_angeln'};
 function daten(D){for(const k in ST){const[n,s,w,d,h]=ST[k];D.types[k]={kind:'deko',name:n,sub:s};D.foot[k]=[w,d,h]}}
 return{ST,SEITE,daten,hat:k=>!!ST[k],keys:()=>Object.keys(ST),bau:(B,h,k)=>M[k](B,h),mass:k=>ST[k].slice(2)}})();
