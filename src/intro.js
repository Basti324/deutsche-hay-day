/* ===== INTRO: der Film vor dem ersten Spieltag und der Sonntagabend (neu seit 26.12.2026, Probe und Testhof) =====
   Bastian: „es soll ein wirklich hochwertiges intro sein, mit einem dialog den man versteht und schöner animation … es soll einen ja quasi ins spiel führen“,
   „Opa gibt einem erst später die Schlüssel, … weil er es körperlich nicht mehr schafft, aber den Hof auch nicht loslassen will“, „ohne überspringen“, „nicht einsprechen“.
   Bühnen, Bus und Figuren stehen in film.js; Straße, Allee und Hof sind die echten. Buch ANFANG: Anruf, Schlüssel, Busfahrt. An der offenen Bustür hält der Film an: Wer steigt aus?
   Buch SONNTAG: Am zweiten Spieltag um sechs steht der Bus wirklich wieder da, wie der Fahrer es gesagt hat.
   an(o)  o.buch = anfang | sonntag, o.figur = an der Bustür nach der Figur fragen, o.fertig() danach · takt(dt) jedes Bild vor WORLD.render · zeit(t) Tageszeit der Welt im Film
   vorbei(x) der Bus fährt sonntags um sechs nur vorbei und hupt */
const INTRO=(()=>{
 const PI=Math.PI,cl=(v,a,b)=>v<a?a:v>b?b:v,mix=(a,b,t)=>a+(b-a)*t,sst=(a,b,t)=>{t=cl((t-a)/(b-a),0,1);return t*t*(3-2*t)},laut=(n,v)=>{if(typeof LIFE!=='undefined')LIFE.play(n,v)};
 const V3=(a,b,t)=>a.map((q,i)=>mix(q,b[i],t)),HALT=-1.4,spur=()=>LAYOUT.road.z-1.1;
 let F=null,E=null,ST=null,SU=null,BU=null,IC=null;
 // Kamerafahrt: von [Ort, Blickpunkt, Winkel] nach [Ort, Blickpunkt, Winkel], weich
 const fahrt=(a,b)=>(t,u)=>{const q=sst(-.08,1.08,u);return[V3(a[0],b[0],q),V3(a[1],b[1],q),mix(a[2],b[2]||a[2],q)]},steh=(p,q,f,n=.06)=>fahrt([p,q,f],[V3(p,q,n),q,f]);

 /* ---------- HALTUNGEN ---------- */
 const HOERER={armR:[-.25,0,-2.5],ellR:[0,0,-.64]},LEHNE={armL:[-.5,0,.34],ellL:[-.75,0,0]},ZEIGT={armL:[-1.15,0,.35],ellL:[-.75,0,.2]},BART={armL:[-1.2,-.35,.05],ellL:[-1.5,0,-.35]},HAND={armL:[-.75,0,.5],ellL:[-1.15,0,.5]};
 const STRICK={armL:[-.8,-.25,-.1],armR:[-.8,.25,.1],ellL:[-.95,0,-.5],ellR:[-.95,0,.5]};
 const strickt=t=>SU.oma.ziel({...STRICK,ellL:[-.95+.07*Math.sin(t*7),0,-.5+.05*Math.sin(t*7+1)],ellR:[-.95+.07*Math.sin(t*7+PI),0,.5+.05*Math.sin(t*7+PI)]});
 const opa=(P,y=0,x=0,neig)=>{SU.opa.ziel({...HOERER,...P,head:neig||[0,.05,-.08]});SU.opa.blick(y,x)},oma=(y,x)=>SU.oma.blick(y,x);
 const fahrer=(zu,hoch=0)=>{const f=BU.fa;f.dreh=zu;f.blick(-zu*.45,hoch)};

 /* ---------- DREHBUCH ----------
    o Bühne: stadt | stube | bus (Kamera fährt im Bus mit, Maße ab Busmitte) | welt · k Schrift oben links · w wer spricht (O Opa, W Oma, B Busfahrer, D du) · t Text · d Mindestdauer
    c Kamera(t,u) · x Ort des Busses(t) · tu(t) Tür 0..1 · an() einmal am Anfang · im(t,u,dt) jedes Bild · s Sonne von · h Lampen [x,y,z,Stärke,Reichweite] · bl Blende am Anfang (Sekunden) · m Musik */
 const rollt=(x0,v=5.6)=>t=>x0-v*t,LI=[[-3.9,3.1,-.4,.09,7],[.6,3.3,0,.12,9]],NORD=[-.45,.62,-.7],SUED=[-.5,.62,.6];
 const BLICK={gast:steh([-1.35,2.66,-.86],[-3.75,2.16,.2],46),profil:steh([-4.5,2.72,-1.05],[-3.25,2.18,.72],42),nah:steh([-4.42,2.62,-.62],[-3.3,2.3,.68],37),dackel:fahrt([[-3.75,2.62,-.66],[-4.62,2.2,-.24],40],[[-3.95,2.5,-.55],[-4.62,2.22,-.26],36]),
   fenster:fahrt([[-1.05,2.62,.35],[-1.25,2.35,-3],50],[[-1.3,2.6,.1],[-1.6,2.35,-3],48]),aussen:fahrt([[-11.5,1.5,3.1],[-3,2.2,.3],36],[[-9.0,2.4,4.1],[-1.8,2.1,0],36]),hinten:steh([3.6,2.85,0],[-4,2.25,0],44)};
 const ANFANG=[
  {o:'stadt',k:'Freitagabend in der Stadt',bl:1.6,m:'stadt',d:5.2,c:fahrt([[.35,2.05,4.1],[.1,1.62,-.5],36],[[.05,1.85,2.7],[-.05,1.36,-.4],35]),an(){ST.post.visible=ST.schl.visible=false;ST.aus=1;ST.an=0;ST.klingelt=0;ST.kreis=0},im(t){ST.aus=t<2?1:0;ST.klingelt=t>2&&(t-2)%1.5<.85;if(t>2){const n=Math.floor((t-2)/1.5);if(F.br!==n){F.br=n;laut('brumm')}}}},
  {o:'stadt',w:'D',t:'Opa? So spät noch?',d:3.6,c:fahrt([[-.05,1.72,1.35],[-.13,.96,.16],32],[[-.1,1.55,1.05],[-.14,.96,.17],31]),im(t){ST.aus=0;ST.klingelt=t<.55;ST.an=t<.7?0:t-.6;ST.laut=0}},
  {o:'stube',k:'Zur selben Zeit an der Nordsee',bl:.5,m:'stube',w:'O',t:'Na, mein Kind. Stör ich?',d:5.4,c:fahrt([[.35,1.95,4.9],[.1,1.3,-.7],35],[[.12,1.7,3.7],[.02,1.18,-.6],34]),an(){opa(LEHNE,.15);oma(-.1,.12)},im:strickt},
  {o:'stube',w:'O',t:'Ich muss mit dir über den alten Hof reden. Den in Hövelkamp, weißt du noch, dat kleine Dorf.',c:steh([-.36,1.52,1.95],[-1.1,1.22,-.6],34),an(){opa(ZEIGT,.1,-.02)},im(t){strickt(t);if(t>2.6)opa(LEHNE,.2,.05)}},
  {o:'stube',w:'O',t:'Seit elf Jahren steht er leer. Der Rücken macht dat nich mehr mit, die Knie auch nich.',c:fahrt([[-.75,2.0,.35],[-1.42,2.12,-2],37],[[-.95,2.2,-.05],[-1.5,2.34,-2],32]),an(){opa(LEHNE,-.2,-.1)}},
  {o:'stube',w:'O',t:'Aber hergeben konnt ich ihn nie. Hab immer gesacht: Nächstes Jahr fahr ich wieder hin.',c:steh([-1.98,1.52,1.65],[-1.12,1.21,-.6],33),an(){opa(BART,-.15,.12,[.08,-.1,.04])},im(t){strickt(t);if(t>3.4)opa(LEHNE,.05,.1)}},
  {o:'stube',w:'W',t:'Dat sacht er jedes Jahr. Nu frag endlich!',c:steh([.58,1.47,1.85],[1.17,1.14,-.6],34),an(){oma(-.45,-.02);opa(LEHNE,.4)},im(t){if(t<.9)strickt(t);else SU.oma.ziel({...STRICK,armR:[-1.25,.1,-.1],ellR:[-1.0,0,.1]})}},
  {o:'stube',w:'O',t:'Ja, ja. … Magst du ihn haben? Er soll getz dir gehören.',c:steh([-.28,1.44,1.5],[-1.1,1.24,-.6],31),an(){opa(HAND,.12,0)},im:strickt},
  {o:'stadt',bl:.35,m:'stadt',w:'D',t:'Der Hof … Da war ich als Kind jeden Sommer.',c:fahrt([[.05,1.5,.75],[-.48,1.2,-.72],34],[[-.2,1.42,.25],[-.52,1.17,-.72],31]),an(){ST.klingelt=0;ST.aus=0;ST.an=ST.an||12},im(t,u,dt){ST.an+=dt;ST.laut=0}},
  {o:'stadt',w:'D',t:'Steht er denn überhaupt noch?',c:fahrt([[1.35,1.85,1.75],[.55,1.75,-1.1],38],[[1.1,1.82,1.4],[.6,1.85,-1.1],36]),im(t,u,dt){ST.an+=dt}},
  {o:'stube',bl:.35,m:'stube',w:'O',t:'Dat weiß keiner so genau. Guck einfach ma nach, ob dat Dach noch drauf is.',c:steh([-.42,1.54,1.95],[-1.1,1.21,-.6],34),an(){opa(HAND,.1);oma(-.1,.12)},im(t){strickt(t);if(t>2.4)opa(LEHNE,.35,.05)}},
  {o:'stube',w:'W',t:'Und den Schlüssel bring ich morgen zur Post. Bevor er sich dat wieder anders überlegt.',d:5.6,c:steh([-2.15,1.66,1.6],[-.38,1.16,-.6],38),an(){oma(-.4,0);opa(BART,.45)},im(t){if(t<3)strickt(t);if(t>3.4){opa(BART,-.1,.18);oma(.12,.05)}}},
  {o:'stadt',k:'Ein paar Tage später',bl:1.1,m:'stadt',w:'D',t:'Der alte Schlüssel. Er hat ihn wirklich hergegeben.',d:6,c:fahrt([[.55,1.9,1.55],[.34,.96,.3],34],[[.42,1.55,1.05],[.38,.95,.34],31]),
    an(){ST.aus=1;ST.klingelt=0;ST.post.visible=ST.schl.visible=true},im(t){const q=sst(.7,1.5,t),k=cl((t-1.9)/.42,0,1);ST.post.position.z=1.5*(1-q);ST.post.rotation.y=0;ST.schl.visible=t>1.88;ST.schl.position.y=.94+.55*(1-k*k)+.05*Math.sin(PI*cl((t-2.32)/.18,0,1));if(t>2.3&&!F.kl){F.kl=1;laut('note',1568);laut('kratz')}}},
  {o:'stadt',w:'D',t:'Nächstes Wochenende fahr ich hin. Nur mal gucken. Sonntagabend bin ich wieder hier.',d:6.4,c:fahrt([[-1.0,2.2,1.35],[-1.7,2.12,-1.2],35],[[-1.25,2.22,.72],[-1.76,2.2,-1.2],33]),im(t){ST.kreis=cl((t-1.0)/3.1,0,1);if(ST.kreis>0&&ST.kreis<1&&(F.kr=(F.kr||0)+1)%9===0)laut('kratz')}},
  {o:'welt',k:'Samstagmorgen, der erste Bus',bl:1.2,m:'bus',d:6.4,s:SUED,x:rollt(124,8.6),c:fahrt([[62,1.5,44.6],[92,2.4,41.2],30],[[60.5,2.7,45.3],[74,2.0,40.9],30])},
  {o:'bus',w:'B',t:'Morgen! Dich hab ich hier ja noch nie gesehen. Wo soll et denn hingehen?',x:rollt(108),c:BLICK.gast,an(){fahrer(.15)},im(t){fahrer(t>.8&&t<4.2?.75:.1)}},
  {o:'bus',w:'D',t:'Nach Hövelkamp, bitte.',x:rollt(98),c:BLICK.dackel,an(){fahrer(0)}},
  {o:'bus',w:'B',t:'Hövelkamp? Da steigt schon seit Jahren keiner mehr aus.',x:rollt(92),c:BLICK.profil,im(t){fahrer(t>.3&&t<2.8?1:.15)}},
  {o:'bus',w:'D',t:'Da steht der Hof von meinem Opa. Also, jetzt ist es meiner.',x:rollt(84),c:BLICK.fenster},
  {o:'bus',w:'B',t:'Der olle Kotten an der Allee? Da brennt ja schon ewig kein Licht mehr.',x:rollt(78),c:BLICK.nah,im(t){fahrer(t>.4&&t<3.4?1:.1,t>3.4?-.05:0)}},
  {o:'bus',w:'B',t:'Früher war da richtig wat los! Backstube, Wirtschaft, Schützenfest. Getz fahr ich immer nur vorbei.',x:rollt(112),s:SUED,c:BLICK.aussen,an(){fahrer(0)}},
  {o:'bus',w:'D',t:'Ich bleib auch nur übers Wochenende.',x:rollt(70),c:BLICK.gast,im(t){fahrer(t>1.2?.6:.05)}},
  {o:'bus',w:'B',t:'Weißt du wat? Dann halt ich da heute an. Nur für dich.',x:rollt(62),c:BLICK.profil,im(t){fahrer(t<3.2?1:.1)}},
  {o:'welt',bl:.3,d:6.6,s:NORD,x:t=>HALT+46*Math.pow(1-cl(t/5.2,0,1),1.75),c:(t,u)=>[V3([-2.6,3.0,33.6],[-5.2,2.5,32.6],sst(0,.95,u)),V3([15,1.9,40.5],[-4.4,2.0,40.4],sst(.05,.72,u)),38],tu:t=>sst(5.5,6.5,t),im(t){fahrer(sst(5.4,6.2,t));if(t>5.2&&!F.z1){F.z1=1;laut('zisch')}},h:[[-5.2,3.0,38.2,.06,9],[-3.5,3.2,40.8,.05,7]]},
  {o:'welt',w:'B',t:'So, da wären wir. Hövelkamp! Sonntagabend um sechs steh ich wieder genau hier.',s:NORD,x:()=>HALT,tu:()=>1,c:steh([-6.1,2.0,36.9],[-4.85,2.35,41.4],36),an(){fahrer(1)},h:[[-5.6,3.0,38.4,.07,9],[-3.9,3.1,40.6,.06,7]]},
  {o:'welt',w:'D',t:'Abgemacht. Sonntag um sechs!',s:NORD,x:()=>HALT,tu:()=>1,c:steh([-7.6,2.5,35.0],[-4.7,2.0,40.4],37),an(){fahrer(1)},im(t){BU.fa.lacht=1},frage:1,h:[[-5.6,3.0,38.4,.07,9],[-3.9,3.1,40.6,.06,7]]},
  {o:'welt',m:'hof',d:4.4,ich:1,s:NORD,x:()=>HALT,tu:()=>1,c:fahrt([[-9.2,1.9,33.8],[-5.0,1.8,39.8],37],[[-9.0,2.1,32.2],[-5.0,1.55,37.9],37]),an(){fahrer(1)},im(t,u,dt){aussteigen(t,dt)},h:[[-5.6,3.0,38.0,.06,9],[-3.9,3.1,40.6,.05,7]]},
  {o:'welt',w:'D',t:'Danke fürs Anhalten! Bis Sonntag!',ich:1,s:NORD,x:()=>HALT,tu:()=>1,c:steh([-8.6,2.5,33.2],[-4.7,1.9,39.0],36),im(t){const A=IC;A.m.rotation.y=mix(PI,.35,sst(0,.7,t));A.blick(0,-.1);t>.6&&t<3.4?A.winkt(t):A.steht()},h:[[-5.6,3.0,38.0,.06,9],[-3.9,3.1,40.6,.05,7]]},
  {o:'welt',w:'B',t:'Bis Sonntag! Aber pass auf: So ’n Hof wächst einem schneller ans Herz, als man denkt.',ich:1,s:NORD,x:()=>HALT,tu:()=>1,c:steh([-6.05,2.05,36.2],[-4.8,2.3,41.4],35),an(){fahrer(1);IC.m.position.set(-3.55,0,37.6);IC.m.rotation.y=-.2;IC.steht()},im(t){BU.fa.lacht=t>3?1:0},h:[[-5.6,3.0,38.4,.07,9],[-3.9,3.1,40.6,.06,7]]},
  {o:'welt',d:5.4,ich:1,s:NORD,x:t=>t<1.5?HALT:HALT-1.7*Math.pow(t-1.5,2),tu:t=>1-sst(.2,1.1,t),c:fahrt([[-.6,2.0,33.8],[-5.0,1.9,40],38],[[-1.0,2.2,33.2],[-9.5,1.8,40.5],38]),an(){IC.m.position.set(-4.9,0,37.4);IC.m.rotation.y=.1;fahrer(0)},im(t){if(t>1.1&&!F.h2){F.h2=1;laut('hupe')}if(t>.1&&!F.z2){F.z2=1;laut('zisch')}IC.m.rotation.y=mix(.1,-1.2,sst(2.2,4,t));t>1.4&&t<4.2?IC.winkt(t):IC.steht()}},
  {o:'welt',w:'D',t:'Hallo, alter Hof. Lange nicht gesehen.',d:6.4,ich:1,c:fahrt([[-3.6,1.9,42.6],[-5.0,2.0,26],38],[[-3.9,2.3,40.0],[-5.0,2.3,18],38]),an(){IC.m.position.set(-5,0,37.2);IC.m.rotation.y=PI;IC.blick(0,-.05)},im(t,u,dt){if(t>1.6){IC.m.position.z-=dt*1.5;IC.gang(dt,1.5)}else IC.steht()}},
  {o:'welt',d:10.4,ich:1,titel:[1.6,8.0],an(){CHARS.halt&&CHARS.halt();CHARS.place('hof',...LAYOUT.areas.hof.spawn);F.da=0},im(t,u,dt){if(t>4)F.da=1;if(IC.m.position.z>30.5){IC.m.position.z-=dt*1.5;IC.gang(dt,1.5)}else IC.steht()},c:(t,u)=>{const Z=WORLD.filmZiel(),q=sst(.0,1,u);const a=V3([-3.9,2.3,40.0],[-3.4,17,44],sst(0,.62,u)),b=V3([-5,2.3,18],[-2,3,-6],sst(0,.62,u));const k=sst(.45,1,u);return[V3(a,Z.p,k),V3(b,Z.q,k),mix(38,Z.fov,k),k]}}];

 const SONNTAG=[
  {o:'welt',k:'Sonntagabend, sechs Uhr',bl:1.0,m:'bus',d:6.4,x:t=>HALT+46*Math.pow(1-cl(t/4.9,0,1),1.75),c:(t,u)=>[V3([-2.6,3.0,33.6],[-5.2,2.5,32.6],sst(0,.95,u)),V3([15,1.9,40.5],[-4.4,2.0,40.4],sst(.05,.72,u)),38],tu:t=>sst(5.3,6.2,t),im(t){fahrer(sst(5.2,6,t));if(t>1.4&&!F.h1){F.h1=1;laut('hupe')}if(t>5&&!F.z1){F.z1=1;laut('zisch')}},h:[[-5.2,3.0,38.2,.2,10],[-3.5,3.2,40.8,.22,8]]},
  {o:'welt',ich:1,w:'B',t:'Sechs Uhr, wie versprochen! Na, hast du deine Tasche gepackt?',x:()=>HALT,tu:()=>1,c:steh([-6.1,2.1,36.0],[-4.8,2.3,41.4],36),an(){fahrer(1);IC.m.position.set(-3.7,0,37.5);IC.m.rotation.y=-.25;IC.steht()},h:[[-5.6,3.0,38.4,.24,10],[-3.9,3.1,40.6,.26,8]]},
  {o:'welt',ich:1,w:'D',t:'Eigentlich bin ich hier noch gar nicht fertig. Gestern hab ich zum ersten Mal Weizen gesät!',x:()=>HALT,tu:()=>1,c:steh([-8.0,2.0,39.7],[-4.9,1.62,37.3],36),an(){IC.m.position.set(-4.9,0,37.4);IC.m.rotation.y=-.5;IC.blick(.1,-.08)},im(t){t>.6&&t<4?IC.ziel({armR:[-1.1,0,-.3],ellR:[-.8,0,-.2+.2*Math.sin(t*3)],armL:[-1.0,0,.3],ellL:[-.8,0,.2-.2*Math.sin(t*3+1)]}):IC.steht()},h:[[-6.4,3.2,39.4,.26,10],[-3.9,3.1,40.6,.2,8]]},
  {o:'welt',ich:1,w:'D',t:'Und Heinz von nebenan hat mir Eintopf gebracht. Einfach so.',x:()=>HALT,tu:()=>1,c:steh([-7.6,2.4,35.2],[-4.8,1.95,39.6],37),an(){fahrer(1)},h:[[-6.0,3.2,38.0,.24,10],[-3.9,3.1,40.6,.22,8]]},
  {o:'welt',ich:1,w:'B',t:'Eintopf? Ach herrje. Dann is et zu spät. So hat dat bei meiner Frau auch angefangen.',x:()=>HALT,tu:()=>1,c:steh([-6.0,2.05,37.1],[-4.8,2.38,41.5],34),an(){fahrer(1)},im(t){BU.fa.lacht=t>2.6?1:0},h:[[-5.6,3.0,38.4,.24,10],[-3.9,3.1,40.6,.26,8]]},
  {o:'welt',ich:1,w:'D',t:'Fahr ruhig ohne mich. Ich bleib noch ein bisschen.',x:()=>HALT,tu:()=>1,c:steh([-7.9,1.95,39.3],[-4.9,1.66,37.3],33),an(){IC.blick(.1,-.08)},im(t){t>1.6&&t<3.2?IC.ziel({armR:[-.7,0,-.55],ellR:[-1.1,0,-.5]}):IC.steht()},h:[[-6.4,3.2,39.4,.26,10],[-3.9,3.1,40.6,.2,8]]},
  {o:'welt',ich:1,w:'B',t:'Dacht ich mir. Ich komm jeden Sonntag um sechs hier vorbei. Dann hup ich, und du winkst!',x:()=>HALT,tu:()=>1,c:steh([-6.1,2.1,36.0],[-4.8,2.3,41.4],35),an(){fahrer(1);IC.m.position.set(-3.7,0,37.5);IC.m.rotation.y=-.25;IC.steht()},h:[[-5.6,3.0,38.4,.24,10],[-3.9,3.1,40.6,.26,8]]},
  {o:'welt',ich:1,d:6.2,x:t=>t<1.4?HALT:HALT-1.6*Math.pow(t-1.4,2),tu:t=>1-sst(.2,1.1,t),c:fahrt([[-.6,2.0,33.8],[-5.0,1.9,40],38],[[-1.0,2.2,33.2],[-9.5,1.8,40.5],38]),an(){IC.m.position.set(-4.9,0,37.4);IC.m.rotation.y=0;fahrer(0)},im(t){if(t>2.6&&!F.h2){F.h2=1;laut('hupe')}if(t>.1&&!F.z2){F.z2=1;laut('zisch')}IC.m.rotation.y=mix(0,-1.2,sst(2.2,4,t));t>1.6&&t<5?IC.winkt(t):IC.steht()},h:[[-6.0,3.2,38.0,.2,10]]},
  {o:'welt',ich:1,m:'hof',w:'D',t:'Opa? Ich bin noch auf dem Hof. Ich bleib noch, ja?',d:5.4,c:fahrt([[-7.0,2.1,33.0],[-4.9,1.65,37.4],36],[[-6.6,2.0,33.6],[-4.9,1.7,37.4],33]),an(){IC.m.position.set(-4.9,0,37.4);IC.m.rotation.y=PI+.35;IC.blick(0,-.04);IC.handy(1)},im(){IC.ziel({armR:[-.25,0,-2.35],ellR:[0,0,-.7],armL:[0,0,.1]})},h:[[-7.0,3.2,34.0,.26,10]]},
  {o:'stube',k:'Zur selben Zeit an der Nordsee',bl:.5,w:'O',t:'Soso. Nur übers Wochenende.',d:4.6,c:steh([-.36,1.52,1.95],[-1.1,1.22,-.6],34),an(){opa(LEHNE,.1);oma(-.3,0)},im:strickt},
  {o:'stube',w:'W',t:'Hab ich doch gesacht! Dat macht zehn Taler, mein Lieber.',d:5.6,c:steh([-2.15,1.66,1.6],[-.38,1.16,-.6],38),an(){oma(-.5,0);opa(LEHNE,.5)},im(t){t>.8&&t<3?SU.oma.ziel({...STRICK,armR:[-1.25,.1,-.1],ellR:[-1.0,0,.1]}):strickt(t);SU.opa.lacht=t>2.8?1:0}},
  {o:'stube',w:'O',t:'Die zahl ich gern.',d:4.4,c:steh([-.28,1.44,1.5],[-1.1,1.24,-.6],31),an(){opa(LEHNE,.05,.02);SU.opa.lacht=1},im:strickt,ab:.9}];
 const BUCH={anfang:ANFANG,sonntag:SONNTAG},lang=S=>S.t?Math.max(S.d||0,1.5+S.t.length*.066):S.d||3;for(const B of Object.values(BUCH))for(const S of B)S.D=lang(S);
 const dauer=B=>B.reduce((a,s)=>a+s.D,0);

 // Die eigene Figur steigt die Stufen hinab
 function aussteigen(t,dt){const A=IC,q=cl((t-.35)/2.5,0,1),z=mix(40.55,37.4,q),b=z>40.2?.95:z>39.86?mix(.77,.95,(z-39.86)/.34):z>39.5?mix(.57,.77,(z-39.5)/.36):z>39.1?mix(0,.57,(z-39.1)/.4):0;A.m.rotation.y=PI;A.boden=b;A.m.position.set(-5,b,z);if(q>0&&q<1)A.gang(dt,1.25);else A.steht()}

 /* ---------- BUS in der Welt ---------- */
 let bx=null;
 function busDa(){if(!BU){BU=FILM.bus();WORLD.bausatz().A.hof.grp.add(BU.G);BU.G.traverse(o=>{o.raycast=()=>{}});BU.fa.dreh=0;BU.fd=0}return BU}
 function busStell(x,tuer,t,dt){const G=busDa().G;if(x==null){G.visible=false;BU.neu();return}G.visible=true;BU.fd+=((BU.fa.dreh||0)-BU.fd)*(1-Math.exp(-dt*5));BU.fa.m.rotation.y=-PI/2-BU.fd*.95;BU.tuer(tuer||0);const v=Math.abs(BU.stell(x,spur(),t,dt));bx=x;if(v>.01)CHARS.ausWeg(x,spur(),3);return v}
 function busFort(){if(!BU)return;BU.G.parent&&BU.G.parent.remove(BU.G);BU.weg();BU=null}

 /* ---------- ANZEIGE: Balken, Text, Titel ---------- */
 function schirm(){if(E)return;E=document.createElement('div');E.id='film';E.innerHTML='<i class="fi-ob"></i><i class="fi-u"></i><div class="fi-k"></div><div class="fi-t" aria-live="polite"><b></b><span><u></u><s></s></span></div><div class="fi-n"><strong>Deutsche Hay Day</strong><em></em></div><div class="fi-s"></div>'+(GAME.admin?'<button type="button" class="fi-w" aria-label="Film schließen">Schließen</button>':'');document.body.appendChild(E);const w=E.querySelector('.fi-w');if(w)w.addEventListener('click',e=>{e.stopPropagation();if(F&&!F.steht)NOTIZ.schluss(ende)});if(TEST())NOTIZ.an(E,{titel:F&&F.B===SONNTAG?'Sonntagabend':'Anfang',weg:!!w,halt:j=>{if(F)F.steht=j},i:()=>F?Math.min(F.i,F.B.length-1):-1,szenen:()=>{let z=0;return F.B.map(s=>{const q={z,k:s.k,t:s.t,w:s.w?s.w==='D'?'Du':WER[s.w][0]:''};z+=s.D;return q})}})}
 const TEST=()=>!!(GAME.admin||GAME.probe),el=q=>E.querySelector(q),klasse=(e,k,an)=>{if(e.classList.contains(k)!==!!an)e.classList.toggle(k,!!an)};
 const schwarz=v=>{const e=el('.fi-s');v=v.toFixed(2);if(e.dataset.v!==v){e.dataset.v=v;e.style.opacity=v}};
 const WER={O:['Opa','opa'],W:['Oma','oma'],B:['Busfahrer','bus'],D:['Du','du']};

 /* ---------- MUSIK: eine kleine eigene Melodie, je Bühne ein Stück davon. Zahl = Länge in Schlägen, - = Pause ---------- */
 const TON={c:0,d:2,e:4,f:5,g:7,a:9,h:11},fr=n=>440*Math.pow(2,((+n[1]-4)*12+TON[n[0]]-9)/12);
 const LIED={stadt:[.46,'a3 e4 c4 e4 a4 - e4 - f3 c4 a3 c4 f4 - c4 - g3 d4 h3 d4 g4 - d4 - c4 e4 g4 e4 h3 - - -'],stube:[.36,'c4 e4 g4 a4 - g4 e4 - c4 d4 - - f4 a4 g4 e4 - c4 d4 e4 d4 c4 - - e4 g4 c5 h4 - a4 g4 - e4 a4 - - f4 a4 g4 e4 - d4 c4 - - - - -'],
  bus:[.25,'g4 - e4 g4 c5 - g4 - a4 - f4 a4 d4 - - - g4 - f4 d4 h3 - d4 - c4 - e4 g4 c5 - - -'],hof:[.38,'c4 - g4 - e5 - d5 c5 a4 - - - g4 - - - f4 - a4 - c5 - h4 a4 g4 - - - e4 - - - c4 - g4 - c5 - d5 e5 f5 - e5 - d5 - h4 - c5 - - - - - - -']};for(const k in LIED)LIED[k][1]=LIED[k][1].split(' ');
 function musik(dt){const L=LIED[F.mu];if(!L)return;F.mz-=dt;if(F.mz>0)return;F.mz+=L[0];const n=L[1][F.mn%L[1].length];if(n!=='-'){laut('note',fr(n));if(F.mn%4===0)laut('bass',fr(n)/(n[1]>4?4:2))}F.mn++}

 /* ---------- ABLAUF ---------- */
 function starte(o={}){if(F)return false;fahrtEnde();const B=BUCH[o.buch]||ANFANG;F={B,i:-1,t:0,ges:0,o,vor:0,mz:.6,mn:0};schirm();document.body.classList.add('film');GAME.warten=true;klasse(el('.fi-n'),'an',0);schwarz(1);if(WORLD.area!=='hof')WORLD.showArea('hof');WORLD.film(bild);return true}
 // Bühnen nacheinander aufbauen, solange das Bild noch dunkel ist
 const bauen=[()=>{if(F.B.some(s=>s.o==='stadt'))ST=FILM.stadt()},()=>{if(F.B.some(s=>s.o==='stube'))SU=FILM.stube()},()=>{busDa()},()=>{if(!F.o.figur||F.B===SONNTAG)figur()}];
 function figur(){if(IC)return;const g=GAME.ich()||{};IC=FILM.ich({...CHARS.ICH0,...(g.c||{})},F.B===ANFANG);IC.m.traverse(o=>{o.raycast=()=>{}});WORLD.bausatz().A.hof.grp.add(IC.m);IC.m.visible=false;IC.steht();IC.hart()}
 function naechste(){F.i++;F.t=0;if(F.i>=F.B.length){if(TEST())NOTIZ.schluss(ende);else ende();return}const S=F.B[F.i];
  el('.fi-k').textContent=S.k||'';if(S.m&&S.m!==F.mu){F.mu=S.m;F.mz=.35;F.mn=0}if(S.ich)figur();if(IC)IC.m.visible=!!S.ich;if(S.titel){const n=(GAME.ich()||{}).hof;el('.fi-n em').textContent=n?'„'+n+'“':''}
  WORLD.filmSonne=S.s||null;if(BU&&(S.x))BU.neu();for(const A of alle()){A.redet=0;A.lacht=0}if(S.an)S.an();for(const A of alle())if(!S.weich)A.hart();
  if(S.w){const W=WER[S.w];el('.fi-t b').textContent=S.w==='D'?((GAME.ich()||{}).n||'Du'):W[0];el('.fi-t').dataset.w=W[1];F.nz=-1;breite(S.t)}
  if(S.o!=='stadt'&&ST&&!F.B.slice(F.i).some(s=>s.o==='stadt')){ST.weg();ST=null}if(S.o!=='stube'&&SU&&!F.B.slice(F.i).some(s=>s.o==='stube')){SU.weg();SU=null}}
 // Der Kasten ist nur so breit wie die längste Zeile
 function breite(t){const x=el('.fi-t span'),u=el('.fi-t u');x.style.width='';el('.fi-t s').textContent='';u.textContent=t;const R=document.createRange();R.selectNodeContents(u);const L=[...R.getClientRects()];if(L.length>1){const w=Math.max(...L.map(q=>q.right))-Math.min(...L.map(q=>q.left)),c=getComputedStyle(x);x.style.width=Math.ceil(w+parseFloat(c.paddingLeft)+parseFloat(c.paddingRight)+3)+'px'}}
 const alle=()=>[SU&&SU.opa,SU&&SU.oma,BU&&BU.fa,IC].filter(Boolean),wer=w=>w==='O'?SU&&SU.opa:w==='W'?SU&&SU.oma:w==='B'?BU&&BU.fa:IC&&IC.m.visible?IC:null;
 function frage(){F.pause=true;document.body.classList.add('film-halt');UI.open('ich');F.ab=()=>{if(!F)return;F.pause=false;document.body.classList.remove('film-halt');naechste()}}
 CORE.on('ui:close',e=>{if(F&&F.ab&&e&&e.kind==='ich'){const f=F.ab;F.ab=null;setTimeout(f,0)}});
 function ende(){const o=F.o,B=F.B;F=null;document.body.classList.remove('film','film-halt');if(E){E.remove();E=null;if(TEST())NOTIZ.weg()}if(ST){ST.weg();ST=null}if(SU){SU.weg();SU=null}busFort();if(IC){IC.weg();IC=null}WORLD.film(null);CHARS._tun.AV.H.grp.visible=true;
  if(B===ANFANG){CHARS.halt&&CHARS.halt();CHARS.place('hof',...LAYOUT.areas.hof.spawn)}GAME.warten=false;if(o.fertig)o.fertig()}
 function takt(dt){vorbeiTakt(dt);if(!F)return;GAME.warten=true;CHARS._tun.AV.H.grp.visible=!!F.da;
  if(F.vor<=bauen.length+4){const n=F.vor++;try{if(n<bauen.length)bauen[n]()}catch(e){console.error(e);ende();return}if(n===bauen.length+4){naechste()}else return}
  if(!F)return;if(TEST())NOTIZ.takt(F.i>=0&&!F.pause&&!F.steht);if(F.steht)return;   // angehalten zum Kommentieren
  F.ges+=dt;let S=F.B[F.i];if(F.pause){if(S.im)S.im(S.D,1,dt);busStell(S.x(S.D),1,F.ges,dt);return}
  F.t+=dt;if(F.t>=S.D){if(S.frage&&F.o.figur){F.t=S.D;frage();return}naechste();if(!F||F.steht)return;S=F.B[F.i]}
  const t=F.t,u=cl(t/S.D,0,1);if(S.im)S.im(t,u,dt);
  // Text erscheint Buchstabe für Buchstabe, dazu bewegt sich der Mund
  const tb=el('.fi-t'),t0=S.k?1.5:.35,n=S.t?cl(Math.floor((t-t0)*36),0,S.t.length):0;klasse(tb,'an',S.t&&t>t0-.05&&t<S.D-.12);if(S.t&&F.nz!==n){if(F.nz<=0&&n>0)laut('talk');F.nz=n;el('.fi-t u').textContent=S.t.slice(0,n);el('.fi-t s').textContent=S.t.slice(n)}
  {const A=S.w&&wer(S.w),an=n>0&&t<t0+S.t.length*.058&&!/[….]/.test(S.t[Math.max(0,n-1)]);for(const B of alle())B.redet+=((B===A&&an?1:0)-B.redet)*Math.min(1,dt*14);if(ST){ST.laut=0}}
  if(S.o==='stadt'&&ST)ST.takt(F.ges,dt);if(S.o==='stube'&&SU)SU.takt(F.ges,dt);if(IC&&IC.m.visible)IC.takt(dt);
  const innen=S.o==='stadt'||S.o==='stube',v=busStell(innen||!S.x?null:S.x(t),S.tu?S.tu(t):0,F.ges,dt);if(v>.02&&F.ges>(F.mt||0)){F.mt=F.ges+.17;laut('diesel')}
  musik(dt);klasse(el('.fi-k'),'an',S.k&&t>.5&&t<Math.min(S.D-.3,4.6));klasse(el('.fi-n'),'an',S.titel&&t>S.titel[0]&&t<S.titel[1]);
  const N=F.B[F.i+1],ab=N?N.bl||0:S.ab||0;let b=S.bl?1-sst(0,S.bl,t):0;if(ab)b=Math.max(b,sst(S.D-Math.min(.6,ab),S.D-.04,t));schwarz(b)}
 // Wird von WORLD.render gerufen. true = selbst gezeichnet
 const K=new THREE.PerspectiveCamera(34,1,.05,60);
 function innenBild(r,Z,p,q,f,a,hoch){K.aspect=a;K.fov=f;K.position.set(...p);K.lookAt(...q);const h=r.domElement.clientHeight||innerHeight,w=h*a;if(hoch)K.setViewOffset(w,h,0,h*hoch,w,h);else if(K.view)K.clearViewOffset();K.updateProjectionMatrix();r.toneMappingExposure=1.04;r.shadowMap.needsUpdate=true;r.render(Z.s,K);return true}
 function bild(r){if(!F)return false;const b=r.domElement,a=(b.clientWidth||innerWidth)/(b.clientHeight||innerHeight),weit=f=>a<1.6?2*Math.atan(Math.tan(f*PI/360)*1.6/a)*180/PI:f;
  if(F.i<0){// noch dunkel: jede Bühne einmal zeichnen, damit später nichts stockt
   const Z=F.vor===2?ST:F.vor===3?SU:null;if(Z)return innenBild(r,Z,[0,1.7,4],[0,1.2,-.6],34,a);r.toneMappingExposure=1.3;if(BU){BU.G.visible=true;BU.G.position.set(HALT,0,spur())}WORLD.filmCam([-7.6,2.5,33],[-4.7,2.0,40.4],37,LI);return false}
  const S=F.B[Math.min(F.i,F.B.length-1)],t=F.i<F.B.length?F.t:S.D,[p,q,f,k]=S.c(t,cl(t/S.D,0,1)),hoch=S.t?.055:0,ff=S.t?f*1.17:f,fov=k?mix(weit(f),f,k):weit(ff);   // Platz für den Text: Bild etwas höher und etwas weiter
  if(S.o==='stadt'||S.o==='stube')return innenBild(r,S.o==='stadt'?ST:SU,p,q,fov,a,hoch);
  r.toneMappingExposure=mix(1.28,1.02,k||0);if(S.o==='bus'){const x=bx,z=spur(),y=BU.G.position.y*.6;WORLD.filmCam([p[0]+x,p[1]+y,p[2]+z],[q[0]+x,q[1]+y*.6,q[2]+z],fov,LI.map(l=>[l[0]+x,l[1],l[2]+z,l[3],l[4]]),0,hoch);return false}
  WORLD.filmCam(p,q,fov,S.h,k,hoch);return false}
 // Am Anfang steht die Welt auf Samstagmorgen, egal wie spät es im Spiel ist; der Sonntagabend spielt zu seiner echten Zeit
 const zeit=t=>F&&!GAME.halt?CORE.time(CORE.now()+((F.B===SONNTAG?18.9:9.2)-t.h)*60000):t;

 /* ---------- Jeden Sonntag um sechs fährt der Bus vorbei und hupt ---------- */
 let VB=null;function vorbei(){if(F||VB||BU||WORLD.area!=='hof')return false;busDa();VB={t:0};return true}
 function fahrtEnde(){if(VB){VB=null;busFort()}}
 function vorbeiTakt(dt){if(!VB)return;if(WORLD.area!=='hof'){fahrtEnde();return}VB.t+=dt;const x=122-VB.t*9;if(x<-118){fahrtEnde();return}busStell(x,0,VB.t,dt);if(x<24&&!VB.h){VB.h=1;laut('hupe')}if(Math.abs(x)<50&&VB.t>(VB.m||0)){VB.m=VB.t+.17;laut('diesel')}}
 return{an:starte,takt,zeit,vorbei,get laeuft(){return!!F},get DAU(){return dauer(ANFANG)},_dbg:{BUCH,dauer,get F(){return F},get BU(){return BU},get SU(){return SU},get ST(){return ST},get IC(){return IC},spring(i,t){F.i=i-1;naechste();F.t=t||0}}}})();
