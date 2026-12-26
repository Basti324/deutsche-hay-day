/* ===== INTRO: der Film vor dem ersten Spieltag und der Sonntagabend (neu seit 26.12.2026, Probe und Testhof) =====
   Bastian: „es soll ein wirklich hochwertiges intro sein, mit einem dialog den man versteht und schöner animation … es soll einen ja quasi ins spiel führen“,
   „Opa gibt einem erst später die Schlüssel, … weil er es körperlich nicht mehr schafft, aber den Hof auch nicht loslassen will“, „ohne überspringen“, „nicht einsprechen“.
   Zweite Runde nach Bastians Kommentaren vom 26.12.2026: erst die eigene Figur gestalten, dann der Film („für die szenen“) · ruhiger Anfang („startet etwas zu schnell“) · vor jedem Haus ein Blick von draußen, am Telefon beide
   Häuser nebeneinander („man weiß nicht in welchem Haus man ist“) · Fahrgäste, die vorher aussteigen · Hände am Lenkrad · Wackeldackel neu · die Ankunft erschreckt.
   Bühnen, Bus und Figuren stehen in film.js; Straße, Allee und Hof sind die echten. Buch ANFANG: Anruf, Schlüssel, Busfahrt, Ankunft.
   Buch SONNTAG: Am zweiten Spieltag um sechs steht der Bus wirklich wieder da, wie der Fahrer es gesagt hat.
   an(o)  o.buch = anfang | sonntag, o.figur = vor dem Film die eigene Figur gestalten, o.fertig() danach · takt(dt) jedes Bild vor WORLD.render · zeit(t) Tageszeit der Welt im Film
   vorbei(x) der Bus fährt sonntags um sechs nur vorbei und hupt */
const INTRO=(()=>{
 const PI=Math.PI,cl=(v,a,b)=>v<a?a:v>b?b:v,mix=(a,b,t)=>a+(b-a)*t,sst=(a,b,t)=>{t=cl((t-a)/(b-a),0,1);return t*t*(3-2*t)},laut=(n,v)=>{if(typeof LIFE!=='undefined')LIFE.play(n,v)};
 const V3=(a,b,t)=>a.map((q,i)=>mix(q,b[i],t)),HALT=-1.4,spur=()=>LAYOUT.road.z-1.1;
 let F=null,E=null,ST=null,SU=null,AS=null,NS=null,BU=null,IC=null,TF=null,HS=null;
 // Kamerafahrt: von [Ort, Blickpunkt, Winkel] nach [Ort, Blickpunkt, Winkel], weich
 const fahrt=(a,b)=>(t,u)=>{const q=sst(-.08,1.08,u);return[V3(a[0],b[0],q),V3(a[1],b[1],q),mix(a[2],b[2]||a[2],q)]},steh=(p,q,f,n=.06)=>fahrt([p,q,f],[V3(p,q,n),q,f]);

 /* ---------- HALTUNGEN ---------- */
 const LEHNE={armL:[-.5,0,.34],ellL:[-.75,0,0]},ZEIGT={armL:[-1.15,0,.35],ellL:[-.75,0,.2]},BART={armL:[-1.2,-.35,.05],ellL:[-1.5,0,-.35]},HAND={armL:[-.75,0,.5],ellL:[-1.15,0,.5]};
 const strickt=(t,ruhe=0,zeigt=0)=>SU.strickt(t,ruhe,zeigt);
 const opa=(P,y=0,x=0,neig)=>{SU.opa.griff.L=P===LEHNE?SU.opaLehne:null;SU.opa.ziel({armL:[0,0,.1],ellL:[-.12,0,0],...P,head:neig||[0,.05,-.06]});SU.opa.blick(y,x)},oma=(y,x)=>SU.oma.blick(y,x);
 const fahrer=(zu,hoch=0)=>{const f=BU.fa;f.gruesst=0;f.dreh=zu;f.blick(-zu*.92,hoch)};   // Der Fahrer dreht vor allem den Kopf, die Hände bleiben am Lenkrad
 // Sitzen: Hände liegen auf den Oberschenkeln, wenn sie nichts anderes tun
 const schoss={L:()=>({p:IC.B.hips.localToWorld(new THREE.Vector3(.13,.12,.235)),a:new THREE.Vector3(-.9,0,.42).transformDirection(IC.m.matrixWorld)}),R:()=>({p:IC.B.hips.localToWorld(new THREE.Vector3(-.13,.12,.235)),a:new THREE.Vector3(.9,0,.42).transformDirection(IC.m.matrixWorld)})};
 const sitzt=(P={},y=0,x=0)=>{IC.sitzt=1;for(const s of['L','R']){const b=!P['arm'+s];IC.griff[s]=b?schoss[s]:null;IC.offen[s]=b}IC.ziel({...FILM.SITZ,torso:[0,0,0],head:[0,0,0],...P});IC.blick(y,x)};
 // Drehstuhl am Schreibtisch: die Figur und das Oberteil drehen sich zusammen, die Füße baumeln
 const SX=0,SZ=-.2,stuhl=(ry=.42)=>{ST.setzStuhl(SX,SZ,ry);FILM.setz(IC,SX+.03*Math.sin(ry),.518,SZ+.03*Math.cos(ry),ry);ST.telFrei=0;ST.schl.visible=ST.brief.visible=ST.stift.visible=false},baumeln=t=>({knieL:[1.36+.13*Math.sin(t*1.9),0,0],knieR:[1.36+.13*Math.sin(t*1.9+2.2),0,0]}),hin=(A,s,p,a,k)=>{A.offen[s]=0;A.griff[s]=p?()=>({p,a,k}):null},v3=(x,y,z)=>new THREE.Vector3(x,y,z);
 const platz=()=>FILM.setz(IC,-2.01,1.5,-.8,-PI/2,1.22);

 /* ---------- DREHBUCH ----------
    o Bühne: strasse | stadt (dein Haus) · nordsee | stube (Opa und Oma) · beide (links du, rechts Opa, c und c2) · bus (Kamera fährt im Bus mit, Maße ab Busmitte) · welt · ich = eigene Figur ist da · k Schrift oben links · w wer spricht (O Opa, W Oma, B Busfahrer, D du) · t Text · d Mindestdauer
    c Kamera(t,u) · x Ort des Busses(t) · tu(t) Tür 0..1 · an() einmal am Anfang · im(t,u,dt) jedes Bild · s Sonne von · h Lampen [x,y,z,Stärke,Reichweite] · bl Blende am Anfang (Sekunden) · m Musik */
 const rollt=(x0,v=5.6)=>t=>x0-v*t,LI=[[-3.9,3.1,-.4,.09,7],[.6,3.3,0,.12,9]],NORD=[-.45,.62,-.7],SUED=[-.5,.62,.6];
 const BLICK={gang:fahrt([[-4.66,2.98,-1.0],[.2,1.95,.12],43],[[-4.5,2.95,-.96],[.2,1.97,.1],42]),zwei:steh([-4.5,2.78,-.62],[-2.35,2.29,.13],58),profil:steh([-4.5,2.72,-1.05],[-3.25,2.3,.72],45),nah:steh([-4.42,2.62,-.62],[-3.3,2.4,.72],45),dackel:fahrt([[-3.62,2.66,-.75],[-4.66,2.24,-.34],40],[[-3.82,2.55,-.66],[-4.66,2.26,-.35],36]),
   du:steh([-3.85,2.7,-.5],[-1.97,2.4,-.74],46),fenster:fahrt([[-4.0,2.4,-4.4],[-2.2,2.33,-1.0],27],[[-3.6,2.42,-4.3],[-2.18,2.33,-1.0],25]),aussen:fahrt([[-11.5,1.5,3.1],[-3,2.2,.3],36],[[-9.0,2.4,4.1],[-1.8,2.1,0],36]),tuer:steh([-1.8,2.75,.1],[-3.7,2.32,-.25],55)};
 const NORDSEE=fahrt([[-4.6,1.7,10.6],[-1.2,2.5,-.6],40],[[-2.6,1.75,8.2],[-.6,2.3,-.6],38]),DUTEL=steh([1.45,1.5,1.75],[.02,1.17,-.2],40,.04),OPATEL=steh([-.42,1.5,1.95],[-1.12,1.1,-.6],46,.04);
 const amTel=(P={},y=0,x=0,t=0)=>{stuhl();sitzt({...baumeln(t),...P},y,x);IC.handy(1);ST.tel.visible=false};
 const DH=106,TAF=[21,0,37.6];   // hier steht das Ortsschild
 const ANFANG=[
  // 1 · Zu Hause: erst das Haus, dann das Zimmer, dann du. Niemand redet, bis man angekommen ist
  {o:'strasse',ich:1,k:'Freitagabend in der Stadt',bl:2.2,m:'stadt',d:8,c:(t,u)=>{const q=sst(.0,1,u);return[V3([-3.4,1.7,13.2],[-.35,4.35,7.0],q),V3([-.3,3.7,0],[0,4.62,-.4],q),mix(42,30,q)]},an(){IC.m.position.set(...AS.platz);IC.m.rotation.y=.35;sitzt({},.25,.12)},im(t){sitzt({},t>4.6?-.35:.25,t>4.6?-.05:.12)}},
  {o:'stadt',ich:1,bl:.7,d:7,c:fahrt([[1.5,1.95,4.1],[-.15,1.32,-.6],41],[[1.15,1.75,3.3],[-.05,1.24,-.5],39]),an(){stuhl();ST.tel.visible=true;ST.aus=1;ST.an=0;ST.klingelt=0;ST.kreis=0;sitzt({head:[.2,0,0]},-.1,.1)},
    im(t){IC.zu=IC.staunt=t>1.9&&t<3.6?1:0;if(t<1.5)sitzt({...baumeln(t),head:[.2,0,0]},-.1,.1);else if(t<3.9)sitzt({armL:[-.15,0,2.6],armR:[-.15,0,-2.6],ellL:[0,0,-.1],ellR:[0,0,.1],legL:[-1.62,.16,0],legR:[-1.62,-.16,0],knieL:[.55,0,0],knieR:[.55,0,0],torso:[-.16,0,.05*Math.sin(t*2)],head:[-.24,0,0]});else sitzt({...baumeln(t),torso:[.05,.12,0]},1.0,-.02)}},   // recken und gähnen, dann der Blick aus dem Fenster
  {o:'stadt',ich:1,w:'D',t:'Endlich Wochenende.',d:3.8,c:fahrt([[1.0,1.5,2.35],[.02,1.2,-.25],33],[[.9,1.47,2.15],[.02,1.21,-.25],32]),an(){stuhl()},im(t){IC.lacht=0;IC.zu=t>2.2&&t<3?1:0;sitzt({...baumeln(t),torso:[-.1,0,0]},.15,-.03)}},
  // Das Handy brummt auf dem Schreibtisch: hindrehen, vorbeugen, zugreifen
  {o:'stadt',ich:1,d:4.7,c:fahrt([[1.95,1.55,-1.22],[.16,1.13,-.36],40],[[1.75,1.5,-1.14],[.14,1.17,-.32],39]),an(){IC.zu=0},im(t){const q=sst(1.1,2.1,t),g=sst(2.3,3.2,t),h=sst(3.7,4.6,t);stuhl(mix(.42,2.35,q));ST.aus=t<.5?1:0;ST.klingelt=t>.5&&t<3.6&&(t-.5)%1.5<.85;if(t>.5&&t<3.5){const n=Math.floor((t-.5)/1.5);if(F.br!==n){F.br=n;laut('brumm')}}
    sitzt({torso:[mix(.02,.42,g)-.4*h,0,0],head:[-.1*g,0,0],...(t<2.2?baumeln(t):{})},t<1?.1:t<1.7?.6:0,mix(.3,.1,h));const T=ST.TEL,a=[T[0],T[1]+.012,T[2]],b=[SX+.3,1.13,SZ-.12];if(t>2.3){const P=V3(a,b,h);hin(IC,'R',v3(...P),v3(...V3([-Math.sin(T[3]),0,-Math.cos(T[3])],[.2,.95,0],h)).normalize());if(h>0){ST.telFrei=1;const e=ST.tel;e.position.set(...P);e.rotation.set(1.1*h,T[3]-.2*h,0,'YXZ')}}}},
  {o:'stadt',ich:1,w:'D',t:'Opa? So spät noch?',d:3.8,c:DUTEL,an(){amTel({torso:[0,0,0]},.05,0)},im(t){IC.lacht=0;amTel({head:[0,0,t>1.6?.1:0]},.05,0,t);ST.aus=0;ST.klingelt=0;ST.an=.1+t}},
  // 2 · Bei Opa und Oma: wieder erst das Haus
  {o:'nordsee',k:'Zur selben Zeit an der Nordsee',bl:.8,m:'stube',d:5.8,c:NORDSEE},
  {o:'stube',bl:.4,w:'O',t:'Na, mein Kind. Stör ich?',d:5,c:fahrt([[.35,1.95,4.9],[.1,1.3,-.7],35],[[.12,1.7,3.7],[.02,1.18,-.6],34]),an(){opa(LEHNE,.15);oma(-.1,.12)},im(t){strickt(t)}},
  {o:'beide',ich:1,w:'D',t:'Nein, gar nicht! Ich bin grad erst nach Hause gekommen.',c:DUTEL,c2:OPATEL,an(){amTel({},.05);opa(LEHNE,.05,.04)}},
  {o:'stube',w:'O',t:'Es geht um den alten Hof. In Hövelkamp, weißt du noch? Dat kleine Dorf im Münsterland.',c:steh([-.36,1.52,1.95],[-1.1,1.22,-.6],34),an(){opa(ZEIGT,.1,-.02)},im(t){strickt(t);if(t>2.6)opa(LEHNE,.2,.05)}},
  {o:'stube',w:'O',t:'Eine Allee, ein Bach, und Nachbarn, die einfach so inne Küche stehn. Da hab ich mein Leben lang geackert.',c:fahrt([[-.75,2.0,.35],[-1.42,2.12,-2],37],[[-.95,2.2,-.05],[-1.5,2.34,-2],32]),an(){opa(LEHNE,-.2,-.1)}},
  {o:'stube',w:'O',t:'Seit elf Jahren steht er leer. Der Rücken macht dat nich mehr mit, die Knie auch nich.',c:steh([-1.98,1.52,1.65],[-1.12,1.21,-.6],33),an(){opa(LEHNE,.1,.16,[.1,0,-.05])},im(t){strickt(t);if(t>3.6)opa(HAND,.1,.02)}},
  {o:'stube',w:'O',t:'Aber hergeben konnt ich ihn nie. Hab immer gesacht: Nächstes Jahr fahr ich wieder hin.',c:steh([-1.7,1.5,1.35],[-1.12,1.22,-.6],33),an(){opa(BART,-.15,.12,[.08,-.1,.04])},im(t){strickt(t);if(t>3.4)opa(LEHNE,.05,.1)}},
  {o:'stube',w:'W',t:'Dat sacht er jedes Jahr. Nu frag endlich!',c:steh([.58,1.47,1.85],[1.17,1.14,-.6],34),an(){oma(-.45,-.02);opa(LEHNE,.4)},im(t){const w=sst(.4,.9,t),q=sst(2.3,2.9,t)*(1-sst(4.2,4.8,t));strickt(t,w,q);oma(mix(-.1,-.6,w)+(t>.9&&t<2.2?.13*Math.sin(t*8.5):0),mix(.3,-.02,w));if(t>3)opa(LEHNE,.55,.02)}},
  {o:'beide',ich:1,w:'O',t:'Ja, ja. … Magst du ihn haben? Er soll getz dir gehören.',c:DUTEL,c2:OPATEL,an(){amTel({},.05);opa(HAND,.12,0)},im(t){if(t>2.6)amTel({torso:[-.12,0,0],head:[-.06,0,0],armL:[-.9,0,.5],ellL:[-1.1,0,.4]},.1,-.06)}},
  {o:'beide',ich:1,w:'D',t:'Ich? … Da war ich als Kind doch jeden Sommer! Steht er denn überhaupt noch?',c:DUTEL,c2:OPATEL,an(){amTel({torso:[-.12,0,0],armL:[-.9,0,.5],ellL:[-1.1,0,.4]},.1,-.06);opa(LEHNE,.05,.02)},im(t){if(t>1.6)amTel({torso:[.05,0,0],armL:[-1.0,.1,.35],ellL:[-.9,0,.3]},.02,0);if(t>4)amTel({head:[0,0,.12]},.05,.02)}},
  {o:'beide',ich:1,w:'O',t:'Dat weiß keiner so genau. Guck einfach ma nach, ob dat Dach noch drauf is.',c:DUTEL,c2:OPATEL,an(){amTel({head:[0,0,.12]},.05,.02);opa(HAND,.1)},im(t){if(t>2.4)opa(LEHNE,.2,.03);if(t>4)IC.lacht=1}},
  {o:'stube',w:'W',t:'Und den Schlüssel bring ich morgen zur Post. Bevor er sich dat wieder anders überlegt.',d:5.6,c:steh([-2.15,1.66,1.6],[-.38,1.16,-.6],38),an(){oma(-.4,0);opa(BART,.45)},im(t){if(t<3)strickt(t);if(t>3.4){opa(BART,-.1,.18);oma(.12,.05)}}},
  // 3 · Der Schlüssel
  {o:'stadt',ich:1,k:'Ein paar Tage später',bl:1.1,m:'stadt',w:'D',t:'Der alte Schlüssel. Er hat ihn wirklich hergegeben.',d:6.8,c:fahrt([[1.75,1.42,-.8],[.12,1.1,-.26],37],[[1.6,1.42,-.78],[.08,1.19,-.24],37]),
    an(){stuhl(2.0);ST.tel.visible=true;ST.aus=1;ST.klingelt=0;ST.kreis=0},
    im(t){const q=sst(.7,2.0,t),w=sst(2.4,3.4,t),ry=2.0,L=(l,y,f)=>v3(SX+l*Math.cos(ry)+f*Math.sin(ry),y,SZ-l*Math.sin(ry)+f*Math.cos(ry));stuhl(ry);sitzt({torso:[mix(.12,.02,q),0,0],head:[0,0,.08*w]},mix(.02,-.3,q),mix(.22,.02,q));const e=L(.1,mix(.94,.905,w),.43);ST.brief.visible=ST.schl.visible=true;ST.brief.position.copy(e);ST.brief.rotation.set(-.18-.3*w,ry,.03,'YXZ');hin(IC,'L',ST.brief.localToWorld(v3(.2,-.02,0)),v3(0,1,0));
     const p=L(mix(.02,-.34,q),mix(1.25,1.3,q)+.12*Math.sin(q*PI),mix(.4,.34,q)),b=Math.exp(-Math.max(0,t-2)*.7)*q;hin(IC,'R',p,v3(0,1,0));ST.schl.position.copy(p);ST.schl.rotation.set(0,ry+.55*Math.sin((t-.7)*1.1)*q,.16*b*Math.sin(t*5.2),'YXZ');ST.schl.scale.setScalar(.84);
     IC.lacht=0;if(t>1.9&&!F.kl){F.kl=1;laut('note',1568)}if(t>.7&&!F.kp){F.kp=1;laut('kratz')}}},
  // Der Kalender: Stift in der wandnahen Hand, die Spitze läuft wirklich auf dem Kreis
  {o:'stadt',ich:1,w:'D',t:'Nächstes Wochenende fahr ich hin. Nur mal gucken. Sonntagabend bin ich wieder hier.',d:7,c:fahrt([[-2.0,1.6,.75],[-.72,1.36,-1.4],35],[[-1.75,1.58,1.0],[-.62,1.36,-1.3],36]),an(){ST.setzStuhl(SX,SZ,.9);ST.schl.visible=ST.brief.visible=false;ST.stift.visible=true;ST.tel.visible=true;ST.aus=1},
    im(t){const k=cl((t-.8)/2.7,0,1),w=sst(3.7,4.5,t);ST.kreis=k;IC.m.position.set(-.45,.276,-1.16);IC.m.rotation.y=mix(-PI/2-.62,-.5,w);IC.steht();IC.blick(mix(-.06,-.12,w),mix(.12,.02,w));if(k<1&&t<3.7)IC.ziel({torso:[.1,.12,.04]});
     const z=ST.kp(k),d=v3(.2,-.78,.6).normalize();if(t<.8)z.z+=.05*(1-t/.8);const p=z.clone().addScaledVector(d,.15),q=IC.m.localToWorld(v3(-.32,.72,.27)),P=p.lerp(q,w),a=v3(-d.x,-d.y,-d.z).lerp(v3(.15,.9,.35),w).normalize();hin(IC,'R',P,a);ST.stift.quaternion.setFromUnitVectors(v3(0,1,0),a.clone().negate());ST.stift.position.copy(P).addScaledVector(a,.15);
     IC.lacht=t>5.4?1:0;if(k>0&&k<1&&(F.kr=(F.kr||0)+1)%9===0)laut('kratz')}},
  // 4 · Der Bus: erst voll, dann steigen alle anderen aus
  {o:'welt',ich:1,sitz:1,k:'Samstagmorgen, der erste Bus',bl:1.2,m:'bus',d:6,s:SUED,x:rollt(124,8.6),an(){IC.griff={};BU.gaeste(1)},c:fahrt([[62,1.5,44.6],[92,2.4,41.2],30],[[60.5,2.7,45.3],[74,2.0,40.9],30])},
  {o:'bus',ich:1,d:5.6,x:rollt(108),c:BLICK.gang,an(){platz();fahrer(0);BU.gaeste(1);sitzt({},.1,0)},im(t){sitzt({},t<1.4?.1:t<3.4?-.95:.75,t>1.4&&t<3.4?-.04:0)}},
  // Drei Dörfer weiter steigen alle anderen aus: Man sieht, wo sie bleiben
  {o:'welt',ich:1,sitz:1,k:'Drei Dörfer weiter',bl:.9,d:8.6,s:NORD,x:()=>DH,tu:t=>1-sst(7.2,8,t),c:fahrt([[DH-1.9,2.3,33.0],[DH-5.2,1.75,39],40],[[DH-2.1,2.15,33.4],[DH-5.7,1.65,39],38]),an(){fahrer(.8);BU.gaeste(1);for(const a of BU.GA){a.raus=1;a.m.visible=false}},
   im(t,u,dt){sitzt({},-.9,-.05);BU.GA.forEach((a,i)=>raus(a,t-.1-i*1.55,dt,[[-6.2,35.8],[-7.3,37.6],[-4.9,36.9]][i],i===0||i===2));if(t>5.6&&t<7){BU.fa.gruesst=1;BU.fa.ziel({armR:[-1.5,0,-.5],ellR:[-.9,0,-.4+.3*Math.sin(t*9)]})}else BU.fa.gruesst=0;if(t>7.2&&!F.z0){F.z0=1;laut('zisch')}}},
  {o:'bus',ich:1,w:'B',t:'So, dat waren die Letzten. Und du? Wo soll et denn hingehen?',x:rollt(108),c:BLICK.zwei,an(){platz();BU.gaeste(0);sitzt({},.5,0)},im(t){fahrer(t>1.6&&t<5?1:.1);sitzt({},t<2?-.7:.3,0)}},
  {o:'bus',ich:1,w:'D',t:'Nach Hövelkamp, bitte.',x:rollt(98),c:BLICK.du,an(){platz();fahrer(.3);sitzt({},.25,-.02)}},
  {o:'bus',ich:1,w:'B',t:'Hövelkamp? Da steigt schon seit Jahren keiner mehr aus.',x:rollt(92),c:BLICK.profil,im(t){fahrer(t>.3&&t<3?1:.12)}},
  {o:'bus',ich:1,w:'D',t:'Da steht der Hof von meinem Opa. Also, jetzt ist es meiner.',x:rollt(84),s:NORD,c:BLICK.fenster,an(){platz();sitzt({},-.85,-.03)},im(t){sitzt({},t<3.4?-.85:-.3,-.03)}},
  {o:'bus',ich:1,w:'B',t:'Der olle Kotten an der Allee? Da brennt ja schon ewig kein Licht mehr.',x:rollt(78),c:BLICK.nah,im(t){fahrer(t>.4&&t<3.4?1:.1,t>3.4?-.05:0)}},
  {o:'bus',w:'B',ich:1,t:'Früher war da richtig wat los! Backstube, Wirtschaft, Schützenfest. Getz fahr ich immer nur vorbei.',x:rollt(112),s:SUED,c:BLICK.aussen,an(){platz();sitzt();fahrer(0)}},
  {o:'bus',ich:1,d:2.8,x:rollt(74),c:BLICK.dackel,an(){fahrer(0)}},
  {o:'bus',ich:1,w:'D',t:'Ich bleib auch nur übers Wochenende.',x:rollt(70),c:BLICK.zwei,an(){platz();sitzt({},.3,0)},im(t){fahrer(t>1.2?.9:.05)}},
  {o:'bus',ich:1,w:'B',t:'Weißt du wat? Dann halt ich da heute an. Nur für dich.',x:rollt(62),c:BLICK.profil,im(t){fahrer(t<3.2?1:.1)}},
  // 5 · Ankunft: das gelbe Ortsschild, dann hält der Bus
  {o:'welt',ich:1,sitz:1,bl:.3,d:3.6,s:[.66,.55,-.42],x:t=>TAF[0]+17-10*t,c:(t,u)=>[V3([TAF[0]+4.6,1.75,34.9],[TAF[0]+4.1,1.85,34.6],u),V3([TAF[0]-.6,2.05,38.6],[TAF[0]-1.6,2.0,38.9],u),40]},
  {o:'welt',ich:1,sitz:1,d:6,s:NORD,x:t=>HALT+36*Math.pow(1-cl(t/4.6,0,1),1.75),c:(t,u)=>[V3([-2.6,3.0,33.6],[-5.2,2.5,32.6],sst(0,.95,u)),V3([13,1.9,40.5],[-4.4,2.0,40.4],sst(.03,.72,u)),38],tu:t=>sst(4.9,5.9,t),im(t){fahrer(sst(4.8,5.6,t));if(t>4.6&&!F.z1){F.z1=1;laut('zisch')}},h:[[-5.2,3.0,38.2,.06,9],[-3.5,3.2,40.8,.05,7]]},
  {o:'welt',w:'B',t:'So, da wären wir. Hövelkamp! Sonntagabend um sechs steh ich wieder genau hier.',s:NORD,x:()=>HALT,tu:()=>1,c:steh([-6.1,2.0,36.9],[-4.85,2.35,41.4],36),an(){fahrer(1)},h:[[-5.6,3.0,38.4,.07,9],[-3.9,3.1,40.6,.06,7]]},
  {o:'bus',ich:1,w:'D',t:'Abgemacht. Sonntag um sechs!',x:()=>HALT,tu:()=>1,c:BLICK.tuer,an(){fahrer(1);IC.m.position.set(-3.66,.95,-.42);IC.m.rotation.y=.3;IC.steht()},im(t){BU.fa.lacht=t>1?1:0;t>.5&&t<2.6?IC.ziel({armR:[-1.1,0,-.35],ellR:[-1.0,0,-.3]}):IC.steht()}},
  {o:'welt',m:'hof',d:4.2,ich:1,s:NORD,x:()=>HALT,tu:()=>1,c:fahrt([[-9.2,1.9,33.8],[-5.0,1.8,39.8],37],[[-9.0,2.1,32.2],[-5.0,1.55,37.9],37]),an(){fahrer(1);aussteigen(0,0)},im(t,u,dt){aussteigen(t,dt)},h:[[-5.6,3.0,38.0,.06,9],[-3.9,3.1,40.6,.05,7]]},
  {o:'welt',w:'D',t:'Danke fürs Anhalten! Bis Sonntag!',ich:1,s:NORD,x:()=>HALT,tu:()=>1,c:steh([-8.6,2.5,33.2],[-4.7,1.9,39.0],36),an(){IC.m.position.set(-5,0,37.4)},im(t){const A=IC;A.m.rotation.y=mix(PI,.35,sst(0,.7,t));A.blick(0,-.1);t>.6&&t<3.4?A.winkt(t):A.steht()},h:[[-5.6,3.0,38.0,.06,9],[-3.9,3.1,40.6,.05,7]]},
  {o:'welt',w:'B',t:'Bis Sonntag! Aber pass auf: So ’n Hof wächst einem schneller ans Herz, als man denkt.',ich:1,s:NORD,x:()=>HALT,tu:()=>1,c:steh([-6.05,2.05,36.2],[-4.8,2.3,41.4],35),an(){fahrer(1);IC.m.position.set(-3.55,0,37.6);IC.m.rotation.y=-.2;IC.steht()},im(t){BU.fa.lacht=t>3?1:0},h:[[-5.6,3.0,38.4,.07,9],[-3.9,3.1,40.6,.06,7]]},
  {o:'welt',d:5.4,ich:1,s:NORD,x:t=>t<1.5?HALT:HALT-1.7*Math.pow(t-1.5,2),tu:t=>1-sst(.2,1.1,t),c:fahrt([[-.6,2.0,33.8],[-5.0,1.9,40],38],[[-1.0,2.2,33.2],[-9.5,1.8,40.5],38]),an(){IC.m.position.set(-4.9,0,37.4);IC.m.rotation.y=.1;fahrer(0)},im(t){if(t>1.1&&!F.h2){F.h2=1;laut('hupe')}if(t>.1&&!F.z2){F.z2=1;laut('zisch')}IC.m.rotation.y=mix(.1,-1.2,sst(2.2,4,t));t>1.4&&t<4.2?IC.winkt(t):IC.steht()}},
  // 6 · Der Schreck: gut gelaunt umgedreht, stehen geblieben, Tasche fällt
  {o:'welt',d:4.8,ich:1,s:NORD,c:fahrt([[-3.9,2.0,31.4],[-5.0,1.7,37.0],36],[[-4.3,2.0,32.2],[-5.0,1.75,36.4],33]),an(){IC.m.position.set(-5,0,37.6);IC.m.rotation.y=-1.2},im(t,u,dt){IC.m.rotation.y=mix(-1.2,-PI,sst(0,.8,t));if(t>.8&&t<2){IC.m.position.z-=dt*1.1;IC.gang(dt,1.1)}else if(t<2.5)IC.steht();else{IC.ziel({armL:[-.25,0,2.4],ellL:[0,0,.72],armR:[-.25,0,-2.4],ellR:[0,0,-.72],torso:[-.14,0,0],head:[-.04,0,0]});IC.staunt=1;plumps(t-2.5)}}},
  {o:'welt',w:'D',t:'Ach du Schreck … Das soll Opas Hof sein?',d:5.4,ich:1,c:fahrt([[-3.0,2.7,41.4],[-4.2,2.0,26],40],[[-2.7,3.1,41.0],[-3.6,2.2,22],41]),an(){IC.ziel({armL:[-.25,0,2.4],ellL:[0,0,.72],armR:[-.25,0,-2.4],ellR:[0,0,-.72]})},im(t){if(F.tz)plumps(9);if(t>2.6){IC.steht();IC.blick(.3*Math.sin(t*1.6),0)}}},
  {o:'welt',w:'D',t:'Na ja … Das Dach ist noch drauf. Zur Hälfte.',d:4.6,ich:1,s:NORD,c:steh([-3.7,2.0,32.6],[-5.0,1.75,36.3],33),im(t){IC.steht();IC.blick(t<2.4?0:.12,t<2.4?-.1:.06);IC.ziel({head:[0,0,.08]})}},
  {o:'welt',d:10.4,ich:1,titel:[1.6,8.0],an(){CHARS.halt&&CHARS.halt();CHARS.place('hof',...LAYOUT.areas.hof.spawn);F.da=0;IC.steht()},im(t,u,dt){if(t>4)F.da=1;if(IC.m.position.z>30.5){IC.m.position.z-=dt*1.5;IC.gang(dt,1.5)}else IC.steht()},c:(t,u)=>{const Z=WORLD.filmZiel(),q=sst(.0,1,u);const a=V3([-3.9,2.3,40.0],[-3.4,17,44],sst(0,.62,u)),b=V3([-5,2.3,18],[-2,3,-6],sst(0,.62,u));const k=sst(.45,1,u);return[V3(a,Z.p,k),V3(b,Z.q,k),mix(38,Z.fov,k),k]}}];

 const SONNTAG=[
  {o:'welt',k:'Sonntagabend, sechs Uhr',bl:1.0,m:'bus',d:6.4,x:t=>HALT+46*Math.pow(1-cl(t/4.9,0,1),1.75),c:(t,u)=>[V3([-2.6,3.0,33.6],[-5.2,2.5,32.6],sst(0,.95,u)),V3([15,1.9,40.5],[-4.4,2.0,40.4],sst(.05,.72,u)),38],tu:t=>sst(5.3,6.2,t),im(t){fahrer(sst(5.2,6,t));if(t>1.4&&!F.h1){F.h1=1;laut('hupe')}if(t>5&&!F.z1){F.z1=1;laut('zisch')}},h:[[-5.2,3.0,38.2,.2,10],[-3.5,3.2,40.8,.22,8]]},
  {o:'welt',ich:1,w:'B',t:'Sechs Uhr, wie versprochen! Na, hast du deine Tasche gepackt?',x:()=>HALT,tu:()=>1,c:steh([-6.1,2.1,36.0],[-4.8,2.3,41.4],36),an(){fahrer(1);IC.m.position.set(-3.7,0,37.5);IC.m.rotation.y=-.25;IC.steht()},h:[[-5.6,3.0,38.4,.24,10],[-3.9,3.1,40.6,.26,8]]},
  {o:'welt',ich:1,w:'D',t:'Eigentlich bin ich hier noch gar nicht fertig. Gestern hab ich zum ersten Mal Weizen gesät!',x:()=>HALT,tu:()=>1,c:steh([-8.0,2.0,39.7],[-4.9,1.62,37.3],36),an(){IC.m.position.set(-4.9,0,37.4);IC.m.rotation.y=-.5;IC.blick(.1,-.08)},im(t){t>.6&&t<4?IC.ziel({armR:[-1.1,0,-.3],ellR:[-.8,0,-.2+.2*Math.sin(t*3)],armL:[-1.0,0,.3],ellL:[-.8,0,.2-.2*Math.sin(t*3+1)]}):IC.steht()},h:[[-6.4,3.2,39.4,.26,10],[-3.9,3.1,40.6,.2,8]]},
  {o:'welt',ich:1,w:'D',t:'Und Heinz von nebenan hat mir geholfen. Und Eintopf gebracht. Einfach so.',x:()=>HALT,tu:()=>1,c:steh([-7.6,2.4,35.2],[-4.8,1.95,39.6],37),an(){fahrer(1)},h:[[-6.0,3.2,38.0,.24,10],[-3.9,3.1,40.6,.22,8]]},
  {o:'welt',ich:1,w:'B',t:'Eintopf? Ach herrje. Dann is et zu spät. So hat dat bei meiner Frau auch angefangen.',x:()=>HALT,tu:()=>1,c:steh([-6.0,2.05,37.1],[-4.8,2.38,41.5],34),an(){fahrer(1)},im(t){BU.fa.lacht=t>2.6?1:0},h:[[-5.6,3.0,38.4,.24,10],[-3.9,3.1,40.6,.26,8]]},
  {o:'welt',ich:1,w:'D',t:'Fahr ruhig ohne mich. Ich bleib noch ein bisschen.',x:()=>HALT,tu:()=>1,c:steh([-7.9,1.95,39.3],[-4.9,1.66,37.3],33),an(){IC.blick(.1,-.08)},im(t){t>1.6&&t<3.2?IC.ziel({armR:[-.7,0,-.55],ellR:[-1.1,0,-.5]}):IC.steht()},h:[[-6.4,3.2,39.4,.26,10],[-3.9,3.1,40.6,.2,8]]},
  {o:'welt',ich:1,w:'B',t:'Dacht ich mir. Ich komm jeden Sonntag um sechs hier vorbei. Dann hup ich, und du winkst!',x:()=>HALT,tu:()=>1,c:steh([-6.1,2.1,36.0],[-4.8,2.3,41.4],35),an(){fahrer(1);IC.m.position.set(-3.7,0,37.5);IC.m.rotation.y=-.25;IC.steht()},h:[[-5.6,3.0,38.4,.24,10],[-3.9,3.1,40.6,.26,8]]},
  {o:'welt',ich:1,d:6.2,x:t=>t<1.4?HALT:HALT-1.6*Math.pow(t-1.4,2),tu:t=>1-sst(.2,1.1,t),c:fahrt([[-.6,2.0,33.8],[-5.0,1.9,40],38],[[-1.0,2.2,33.2],[-9.5,1.8,40.5],38]),an(){IC.m.position.set(-4.9,0,37.4);IC.m.rotation.y=0;fahrer(0)},im(t){if(t>2.6&&!F.h2){F.h2=1;laut('hupe')}if(t>.1&&!F.z2){F.z2=1;laut('zisch')}IC.m.rotation.y=mix(0,-1.2,sst(2.2,4,t));t>1.6&&t<5?IC.winkt(t):IC.steht()},h:[[-6.0,3.2,38.0,.2,10]]},
  {o:'welt',ich:1,m:'hof',w:'D',t:'Opa? Ich bin noch auf dem Hof. Ich bleib noch, ja?',d:5.4,c:fahrt([[-7.0,2.1,33.0],[-4.9,1.65,37.4],36],[[-6.6,2.0,33.6],[-4.9,1.7,37.4],33]),an(){IC.m.position.set(-4.9,0,37.4);IC.m.rotation.y=PI+.35;IC.blick(0,-.04);IC.handy(1)},im(){IC.ziel({armR:[-.25,0,-2.35],ellR:[0,0,-.7],armL:[0,0,.1]})},h:[[-7.0,3.2,34.0,.26,10]]},
  {o:'nordsee',k:'Zur selben Zeit an der Nordsee',bl:.5,d:3.8,c:NORDSEE},
  {o:'stube',bl:.3,w:'O',t:'Soso. Nur übers Wochenende.',d:4.6,c:steh([-.36,1.52,1.95],[-1.1,1.22,-.6],34),an(){opa(LEHNE,.1);oma(-.3,0)},im(t){strickt(t)}},
  {o:'stube',w:'W',t:'Hab ich doch gesacht! Dat macht zehn Taler, mein Lieber.',d:5.6,c:steh([-2.15,1.66,1.6],[-.38,1.16,-.6],38),an(){oma(-.5,0);opa(LEHNE,.5)},im(t){strickt(t,sst(.3,.8,t)*(1-sst(3.4,4,t)),sst(.9,1.4,t)*(1-sst(3,3.5,t)));SU.opa.lacht=t>2.8?1:0}},
  {o:'stube',w:'O',t:'Die zahl ich gern.',d:4.4,c:steh([-.28,1.44,1.5],[-1.1,1.24,-.6],31),an(){opa(LEHNE,.05,.02);SU.opa.lacht=1},im(t){strickt(t)},ab:.9}];
 const BUCH={anfang:ANFANG,sonntag:SONNTAG},lang=S=>S.t?Math.max(S.d||0,1.5+S.t.length*.066):S.d||3;for(const B of Object.values(BUCH))for(const S of B)S.D=lang(S);
 const dauer=B=>B.reduce((a,s)=>a+s.D,0);

 // Die eigene Figur steigt die Stufen hinab: Sie duckt sich unter dem Türrahmen durch und richtet sich draußen auf
 function aussteigen(t,dt){const A=IC,q=cl((t-.25)/2.2,0,1),z=mix(40.3,37.4,q),b=z>39.86?mix(.77,.95,cl((z-39.86)/.34,0,1)):z>39.5?mix(.57,.77,(z-39.5)/.36):z>39.1?mix(0,.57,(z-39.1)/.4):0,g=sst(39.7,38.2,z)||0;A.m.scale.setScalar(mix(1.05,1.5,sst(0,1,cl((39.75-z)/1.6,0,1))));A.m.rotation.y=PI;A.boden=b;A.m.position.set(-5,b,z);if(q>0&&q<1){A.gang(dt,1.25);const k=1-cl((39.6-z)/.9,0,1);if(k>0)A.ziel({torso:[.26*k,0,0],head:[.12*k,0,0]},1)}else A.steht()}
 // Ein Fahrgast steigt aus, geht ein Stück zur Seite, dreht sich um (und winkt)
 function raus(A,t,dt,[zx,zz],winkt){const H=WORLD.bausatz().A.hof.grp,tx=DH-3.6;A.m.visible=t>0;if(t<=0)return;if(A.m.parent!==H)H.add(A.m);const q=cl(t/1.7,0,1),z=mix(40.3,37.7,q);A.m.scale.setScalar(mix(1.05,1.45,sst(0,1,cl((39.75-z)/1.6,0,1))));A.sitzt=0;A.boden=z>39.86?mix(.77,.95,cl((z-39.86)/.34,0,1)):z>39.5?mix(.57,.77,(z-39.5)/.36):z>39.1?mix(0,.57,(z-39.1)/.4):0;
  if(q<1){A.m.rotation.y=PI;A.m.position.set(tx,A.boden,z);A.gang(dt,1.5);return}
  const x1=DH+zx,L=Math.hypot(x1-tx,zz-37.7),s=Math.min(1,(t-1.7)*1.45/L),w=Math.atan2(x1-tx,zz-37.7),dreh=(a,b,k)=>a+((b-a+PI*3)%(PI*2)-PI)*k;A.m.position.set(mix(tx,x1,s),0,mix(37.7,zz,s));if(s<1){A.m.rotation.y=dreh(PI,w,sst(1.7,2.2,t));A.gang(dt,1.45)}else{const e=t-1.7-L/1.45;A.m.rotation.y=dreh(w,Math.atan2(DH-1.8-x1,40-zz),sst(0,.6,e));A.steht();if(winkt&&e>.4)A.winkt(t,1);A.lacht=1}}
 // Vor Schreck fällt die Tasche in den Sand
 function plumps(t){const T=IC.tasche;if(!F.tz){const H=WORLD.bausatz().A.hof.grp;H.attach(T);F.tz=[T.position.toArray(),T.rotation.toArray().slice(0,3)];laut('plop')}const q=cl(t/.34,0,1),y=F.tz[0][1];T.position.y=mix(y,.98,q*q)+.07*Math.sin(PI*cl((t-.34)/.2,0,1));T.rotation.set(mix(F.tz[1][0],0,q),F.tz[1][1],mix(F.tz[1][2],-.12,q))}

 /* ---------- BUS in der Welt ---------- */
 let bx=null;
 function busDa(){if(!BU){BU=FILM.bus();WORLD.bausatz().A.hof.grp.add(BU.G);BU.G.traverse(o=>{o.raycast=()=>{}});BU.fa.dreh=0;BU.fd=0}return BU}
 function busStell(x,tuer,t,dt){const G=busDa().G;if(x==null){G.visible=false;BU.neu();return}G.visible=true;BU.fd+=((BU.fa.dreh||0)-BU.fd)*(1-Math.exp(-dt*5));BU.fa.m.rotation.y=-PI/2-BU.fd*.3;BU.tuer(tuer||0);const v=Math.abs(BU.stell(x,spur(),t,dt));bx=x;if(v>.01)CHARS.ausWeg(x,spur(),3);return v}
 function busFort(){if(!BU)return;BU.G.parent&&BU.G.parent.remove(BU.G);BU.weg();BU=null}

 /* ---------- ANZEIGE: Balken, Text, Titel ---------- */
 function schirm(){if(E)return;E=document.createElement('div');E.id='film';E.innerHTML='<i class="fi-ob"></i><i class="fi-u"></i><i class="fi-m"></i><div class="fi-k"></div><div class="fi-t" aria-live="polite"><b></b><span><u></u><s></s></span></div><div class="fi-n"><strong>Deutsche Hay Day</strong><em></em></div><div class="fi-s"></div>'+(GAME.admin?'<button type="button" class="fi-w" aria-label="Film schließen">Schließen</button>':'');document.body.appendChild(E);const w=E.querySelector('.fi-w');if(w)w.addEventListener('click',e=>{e.stopPropagation();if(F&&!F.steht)NOTIZ.schluss(ende)});if(TEST())NOTIZ.an(E,{titel:F&&F.B===SONNTAG?'Sonntagabend':'Anfang',weg:!!w,halt:j=>{if(F)F.steht=j},i:()=>F?Math.min(F.i,F.B.length-1):-1,szenen:()=>{let z=0;return F.B.map(s=>{const q={z,k:s.k,t:s.t,w:s.w?s.w==='D'?'Du':WER[s.w][0]:''};z+=s.D;return q})}})}
 const TEST=()=>!!(GAME.admin||GAME.probe),el=q=>E.querySelector(q),klasse=(e,k,an)=>{if(e.classList.contains(k)!==!!an)e.classList.toggle(k,!!an)};
 const schwarz=v=>{const e=el('.fi-s');v=v.toFixed(2);if(e.dataset.v!==v){e.dataset.v=v;e.style.opacity=v}};
 const WER={O:['Opa','opa'],W:['Oma','oma'],B:['Busfahrer','bus'],D:['Du','du']};

 /* ---------- MUSIK: eine kleine eigene Melodie, je Bühne ein Stück davon. Zahl = Länge in Schlägen, - = Pause ---------- */
 const TON={c:0,d:2,e:4,f:5,g:7,a:9,h:11},fr=n=>440*Math.pow(2,((+n[1]-4)*12+TON[n[0]]-9)/12);
 const LIED={stadt:[.46,'a3 e4 c4 e4 a4 - e4 - f3 c4 a3 c4 f4 - c4 - g3 d4 h3 d4 g4 - d4 - c4 e4 g4 e4 h3 - - -'],stube:[.36,'c4 e4 g4 a4 - g4 e4 - c4 d4 - - f4 a4 g4 e4 - c4 d4 e4 d4 c4 - - e4 g4 c5 h4 - a4 g4 - e4 a4 - - f4 a4 g4 e4 - d4 c4 - - - - -'],
  bus:[.25,'g4 - e4 g4 c5 - g4 - a4 - f4 a4 d4 - - - g4 - f4 d4 h3 - d4 - c4 - e4 g4 c5 - - -'],hof:[.38,'c4 - g4 - e5 - d5 c5 a4 - - - g4 - - - f4 - a4 - c5 - h4 a4 g4 - - - e4 - - - c4 - g4 - c5 - d5 e5 f5 - e5 - d5 - h4 - c5 - - - - - - -']};for(const k in LIED)LIED[k][1]=LIED[k][1].split(' ');
 function musik(dt){const L=LIED[F.mu];if(!L)return;F.mz-=dt;if(F.mz>0)return;F.mz+=L[0];const n=L[1][F.mn%L[1].length];if(n!=='-'){laut('note',fr(n));if(F.mn%4===0)laut('bass',fr(n)/(n[1]>4?4:2))}F.mn++}

 /* ---------- ABLAUF ---------- */
 function starte(o={}){if(F)return false;fahrtEnde();const B=BUCH[o.buch]||ANFANG;F={B,i:-1,t:0,ges:0,o,vor:0,mz:.6,mn:0};schirm();document.body.classList.add('film');if(o.figur)frage();GAME.warten=true;klasse(el('.fi-n'),'an',0);schwarz(1);if(WORLD.area!=='hof')WORLD.showArea('hof');WORLD.film(bild);return true}
 // Bühnen nacheinander aufbauen, solange das Bild noch dunkel ist
 const braucht=(S,o)=>S.o===o||S.o==='beide'&&(o==='stadt'||o==='stube'),kommt=o=>F.B.slice(Math.max(0,F.i)).some(s=>braucht(s,o)),da=o=>({stadt:ST,stube:SU,strasse:AS,nordsee:NS})[o];
 const weg=o=>{const Z=da(o);if(!Z)return;if(IC&&IC.m.parent===Z.s)IC.m.removeFromParent();Z.weg();if(o==='stadt')ST=null;else if(o==='stube')SU=null;else if(o==='strasse')AS=null;else NS=null};
 const bauen=[()=>{if(kommt('strasse'))AS=FILM.strasse()},()=>{if(kommt('stadt'))ST=FILM.stadt()},()=>{if(kommt('nordsee'))NS=FILM.nordsee()},()=>{if(kommt('stube'))SU=FILM.stube()},()=>{busDa();if(kommt('bus'))BU.innen()},()=>{figur()}];
 function figur(){if(IC)return;const g=GAME.ich()||{};IC=FILM.ich({...CHARS.ICH0,...(g.c||{})},F.B===ANFANG);IC.m.traverse(o=>{o.raycast=()=>{}});WORLD.bausatz().A.hof.grp.add(IC.m);IC.m.visible=false;IC.steht();IC.hart();if(F.B===ANFANG&&!TF){TF=FILM.tafel('Hövelkamp','Münsterland');TF.G.position.set(...TAF);TF.G.rotation.y=1.85;WORLD.bausatz().A.hof.grp.add(TF.G);HS=FILM.halt();HS.G.position.set(DH-6.6,0,38.7);HS.G.rotation.y=PI;WORLD.bausatz().A.hof.grp.add(HS.G)}}
 function naechste(){F.i++;F.t=0;if(F.i>=F.B.length){if(TEST())NOTIZ.schluss(ende);else ende();return}const S=F.B[F.i];
  el('.fi-k').textContent=S.k||'';if(S.m&&S.m!==F.mu){F.mu=S.m;F.mz=.35;F.mn=0}if(IC){IC.m.visible=!!S.ich;if(S.ich){const P=S.o==='beide'?ST.s:da(S.o)?da(S.o).s:S.o==='bus'||S.sitz?BU.G:WORLD.bausatz().A.hof.grp;if(IC.m.parent!==P)P.add(IC.m);IC.m.scale.setScalar(S.o==='bus'||S.sitz?1.22:S.o==='welt'?1.5:1);IC.boden=0;IC.griff={};IC.sitzt=0;IC.staunt=0;IC.handy(0);IC.blick(0,0);if(!F.tz)IC.tasche.visible=F.B===ANFANG&&S.o==='welt'&&!S.sitz;if(S.sitz){platz();sitzt({},.3,0)}}}if(S.titel){const n=(GAME.ich()||{}).hof;el('.fi-n em').innerHTML='Dein Hof im Münsterland'+(n?'<b></b>':'');if(n)el('.fi-n em b').textContent='„'+n+'“'}
  WORLD.filmSonne=S.s||null;if(BU&&S.x)BU.neu((S.x(.05)-S.x(0))/.05);for(const A of alle()){A.redet=0;A.lacht=0}for(const A of alle())A.zu=0;if(BU&&F.B===ANFANG&&F.i>=ANFANG.findIndex(q=>q.w==='B')&&BU.GA.some(a=>a.m.visible))BU.gaeste(0);if(S.an)S.an();if(S.im)S.im(0,0,0);for(const A of alle())if(!S.weich)A.hart();klasse(E,'fi-2',S.o==='beide');
  if(S.w){const W=WER[S.w];el('.fi-t b').textContent=S.w==='D'?((GAME.ich()||{}).n||'Du'):W[0];el('.fi-t').dataset.w=W[1];F.nz=-1;breite(S.t)}
  for(const o of['strasse','stadt','nordsee','stube'])if(da(o)&&!kommt(o))weg(o)}
 // Der Kasten ist nur so breit wie die längste Zeile
 function breite(t){const x=el('.fi-t span'),u=el('.fi-t u');x.style.width='';el('.fi-t s').textContent='';u.textContent=t;const R=document.createRange();R.selectNodeContents(u);const L=[...R.getClientRects()];if(L.length>1){const w=Math.max(...L.map(q=>q.right))-Math.min(...L.map(q=>q.left)),c=getComputedStyle(x);x.style.width=Math.ceil(w+parseFloat(c.paddingLeft)+parseFloat(c.paddingRight)+3)+'px'}}
 const alle=()=>[SU&&SU.opa,SU&&SU.oma,BU&&BU.fa,IC].filter(Boolean),wer=w=>w==='O'?SU&&SU.opa:w==='W'?SU&&SU.oma:w==='B'?BU&&BU.fa:IC&&IC.m.visible?IC:null;
 function frage(){F.pause=true;document.body.classList.add('film-halt');UI.open('ich');F.ab=()=>{if(!F)return;F.pause=false;document.body.classList.remove('film-halt')}}
 CORE.on('ui:close',e=>{if(F&&F.ab&&e&&e.kind==='ich'){const f=F.ab;F.ab=null;setTimeout(f,0)}});
 function ende(){const o=F.o,B=F.B;F=null;document.body.classList.remove('film','film-halt');if(E){E.remove();E=null;if(TEST())NOTIZ.weg()}for(const q of['strasse','stadt','nordsee','stube'])weg(q);if(TF){TF.weg();TF=null}if(HS){HS.weg();HS=null}busFort();if(IC){IC.weg();IC=null}WORLD.film(null);CHARS._tun.AV.H.grp.visible=true;
  if(B===ANFANG){CHARS.halt&&CHARS.halt();CHARS.place('hof',...LAYOUT.areas.hof.spawn)}GAME.warten=false;if(o.fertig)o.fertig()}
 function takt(dt){vorbeiTakt(dt);if(!F||F.pause)return;GAME.warten=true;CHARS._tun.AV.H.grp.visible=!!F.da;
  if(F.vor<=bauen.length+5){const n=F.vor++;try{if(n<bauen.length)bauen[n]()}catch(e){console.error(e);ende();return}if(n===bauen.length+5){BU.gaeste(0);naechste()}else return}
  if(!F)return;if(TEST())NOTIZ.takt(F.i>=0&&!F.steht);if(F.steht)return;   // angehalten zum Kommentieren
  F.ges+=dt;let S=F.B[F.i];
  F.t+=dt;if(F.t>=S.D){naechste();if(!F||F.steht)return;S=F.B[F.i]}
  const t=F.t,u=cl(t/S.D,0,1);if(S.im)S.im(t,u,dt);
  // Text erscheint Buchstabe für Buchstabe, dazu bewegt sich der Mund
  const tb=el('.fi-t'),t0=S.k?1.5:.35,n=S.t?cl(Math.floor((t-t0)*36),0,S.t.length):0;klasse(tb,'an',S.t&&t>t0-.05&&t<S.D-.12);if(S.t&&F.nz!==n){if(F.nz<=0&&n>0)laut('talk');F.nz=n;el('.fi-t u').textContent=S.t.slice(0,n);el('.fi-t s').textContent=S.t.slice(n)}
  {const A=S.w&&wer(S.w),an=n>0&&t<t0+S.t.length*.058&&!/[….]/.test(S.t[Math.max(0,n-1)]);for(const B of alle())B.redet+=((B===A&&an?1:0)-B.redet)*Math.min(1,dt*14);if(ST){ST.laut=0}}
  for(const o of['stadt','stube'])if(braucht(S,o)&&da(o))da(o).takt(F.ges,dt);if(da(S.o)&&!/^st[au][du]/.test(S.o))da(S.o).takt(t,dt);if(IC&&IC.m.visible)IC.takt(dt);
  const innen=S.o!=='bus'&&S.o!=='welt',v=busStell(innen||!S.x?null:S.x(t),S.tu?S.tu(t):0,F.ges,dt);if(v>.02&&F.ges>(F.mt||0)){F.mt=F.ges+.17;laut('diesel')}
  musik(dt);klasse(el('.fi-k'),'an',S.k&&t>.5&&t<Math.min(S.D-.3,4.6));klasse(el('.fi-n'),'an',S.titel&&t>S.titel[0]&&t<S.titel[1]);
  const N=F.B[F.i+1],ab=N?N.bl||0:S.ab||0;let b=S.bl?1-sst(0,S.bl,t):0;if(ab)b=Math.max(b,sst(S.D-Math.min(.6,ab),S.D-.04,t));schwarz(b)}
 // Wird von WORLD.render gerufen. true = selbst gezeichnet
 const K=new THREE.PerspectiveCamera(34,1,.05,60);
 function innenBild(r,Z,p,q,f,a,hoch,teil){K.aspect=a;K.fov=f;K.position.set(...p);K.lookAt(...q);const h=r.domElement.clientHeight||innerHeight,w=h*a;if(hoch)K.setViewOffset(w,h,0,h*hoch,w,h);else if(K.view)K.clearViewOffset();K.updateProjectionMatrix();r.toneMappingExposure=1.04;r.shadowMap.needsUpdate=teil==null||F.t<.1||(F.gb=(F.gb||0)+(teil?0:1))%2===teil;if(teil!=null){const W2=Math.round(w)+(teil?0:0),x=teil?Math.ceil(w):0;r.setScissorTest(true);r.setViewport(x,0,W2,h);r.setScissor(x,0,W2,h);r.render(Z.s,K);r.setScissorTest(false);r.setViewport(0,0,w*2,h);r.setScissor(0,0,w*2,h);return true}r.render(Z.s,K);return true}
 function bild(r){if(!F)return false;const b=r.domElement,a=(b.clientWidth||innerWidth)/(b.clientHeight||innerHeight),weit=f=>a<1.6?2*Math.atan(Math.tan(f*PI/360)*1.6/a)*180/PI:f;
  if(F.i<0){// noch dunkel: jede Bühne einmal zeichnen, damit später nichts stockt
   // Die eigene Figur sitzt dabei in jeder Bühne und alles Versteckte ist zu sehen: So ist beim ersten Umschalten nichts mehr zu laden
   const n=F.vor-1-bauen.length,Z=[AS,ST,NS,SU][n];if(IC&&n>=0){IC.m.visible=IC.tasche.visible=true;IC.handy(1);if(Z){Z.s.add(IC.m);if(Z===ST)ST.schl.visible=ST.brief.visible=ST.stift.visible=true;IC.m.position.set(0,Z===NS||Z===AS?2:.2,0)}else if(BU){BU.G.add(IC.m);platz();BU.gaeste(1)}}
   if(n>=0&&Z)return innenBild(r,Z,Z===AS||Z===NS?[0,3,10]:[0,1.7,4],Z===AS||Z===NS?[0,3,0]:[0,1.2,-.6],Z===AS||Z===NS?60:50,a);r.toneMappingExposure=1.3;if(BU){BU.G.visible=true;BU.G.position.set(HALT,0,spur())}WORLD.filmCam([-7.6,2.5,33],[-4.7,2.0,40.4],37,LI);return false}
  const S=F.B[Math.min(F.i,F.B.length-1)],t=F.i<F.B.length?F.t:S.D,[p,q,f,k]=S.c(t,cl(t/S.D,0,1)),hoch=S.t?.055:0,ff=S.t?f*1.17:f,fov=k?mix(weit(f),f,k):weit(ff);   // Platz für den Text: Bild etwas höher und etwas weiter
  if(S.o==='beide'){const[p2,q2,f2]=S.c2(t,cl(t/S.D,0,1));innenBild(r,ST,p,q,f,a/2,hoch,0);return innenBild(r,SU,p2,q2,f2,a/2,hoch,1)}
  if(da(S.o))return innenBild(r,da(S.o),p,q,fov,a,hoch);
  {const L=[IC];if(BU&&BU.G.visible){BU.G.updateMatrixWorld(true);L.push(BU.fa,...BU.GA,BU.WD)}for(const A of L)if(A&&A.m.visible){A.m.updateMatrixWorld(true);A.m.skeleton.update()}}   // Knochen gleich mitziehen, sonst sitzen die Leute beim Bildwechsel ein Bild lang daneben
  r.toneMappingExposure=mix(1.28,1.02,k||0);if(S.o==='bus'){const x=bx,z=spur(),y=BU.G.position.y*.6;WORLD.filmCam([p[0]+x,p[1]+y,p[2]+z],[q[0]+x,q[1]+y*.6,q[2]+z],fov,LI.map(l=>[l[0]+x,l[1],l[2]+z,l[3],l[4]]),0,hoch);return false}
  WORLD.filmCam(p,q,fov,S.h,k,hoch);return false}
 // Am Anfang steht die Welt auf Samstagmorgen, egal wie spät es im Spiel ist; der Sonntagabend spielt zu seiner echten Zeit
 const zeit=t=>F&&!GAME.halt?CORE.time(CORE.now()+((F.B===SONNTAG?18.9:9.2)-t.h)*60000):t;

 /* ---------- Jeden Sonntag um sechs fährt der Bus vorbei und hupt ---------- */
 let VB=null;function vorbei(){if(F||VB||BU||WORLD.area!=='hof')return false;busDa();VB={t:0};return true}
 function fahrtEnde(){if(VB){VB=null;busFort()}}
 function vorbeiTakt(dt){if(!VB)return;if(WORLD.area!=='hof'){fahrtEnde();return}VB.t+=dt;const x=122-VB.t*9;if(x<-118){fahrtEnde();return}busStell(x,0,VB.t,dt);if(x<24&&!VB.h){VB.h=1;laut('hupe')}if(Math.abs(x)<50&&VB.t>(VB.m||0)){VB.m=VB.t+.17;laut('diesel')}}
 return{an:starte,takt,zeit,vorbei,get laeuft(){return!!F},get DAU(){return dauer(ANFANG)},_dbg:{BUCH,dauer,get F(){return F},get BU(){return BU},get SU(){return SU},get ST(){return ST},get AS(){return AS},get NS(){return NS},get IC(){return IC},spring(i,t){F.i=i-1;naechste();F.t=t||0}}}})();
