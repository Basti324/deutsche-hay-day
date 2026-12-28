/* ===== DER FISCHER (Testhof und Probe, seit 27.12.2026) =====
   Er heißt Fiete (Bastian, 28.12.2026) und hat den Fischladen im Dorf. Er redet wenig und leise. Seine Macke: Der Fisch, der ihm entwischt ist, wird bei jedem Erzählen größer.
   1. Der erste Fang: Er steht am Steg und hilft (Anzeige unter dem Wasser: fischerei.js, lern()). Das Rotauge darf entwischen, dann geht es ohne Warten noch einmal los.
   2. Prachtstücke: Fängt man von einer Art das erste, steht er am Steg. Geht man hin, gibt es ein kurzes Gespräch (P). Nach dem zwölften schenkt er den Brunnen „Der goldene Wels“.
   Stand in S.fi: lern 1 = gefangen, Schlusssatz fehlt noch, 2 = fertig · zeig [Arten, die er noch nicht gesehen hat] · gez = wie viele er gesehen hat · moin = einmal begrüßt */
const FISCHER=(()=>{
 const st=()=>GAME.S&&GAME.S.fi,steg=()=>GAME.objects().find(o=>o.type==='angel'&&o.state==='ok'),TOR=[-5,35.8];
 const F=(text,mood)=>({who:'fischer',name:'Fiete',text,mood:mood||null}),D=text=>({who:'du',name:'Du',text,mood:null});
 const P={
  fisch:['Sieh dir die Punkte an, rot und schwarz. So eine Forelle steht nur in sauberem Wasser.'],
  rotauge:['So ein großes Rotauge ist an vielen Hechten vorbeigekommen.','Dann hatte es heute einfach Pech.'],
  stichling:['Das ist ein Riese.','Der passt in meine Hand!','Für einen Stichling ist das ein Riese.'],
  barsch:['Vorsicht mit der Rückenflosse, die piekst.','Zu spät.'],
  rotfeder:['Halt sie mal in die Sonne. Goldener wird es am Bach nicht.'],
  schleie:['Früher hieß die Schleie Doktorfisch. Man hat geglaubt, sie macht die anderen Fische gesund.','Und stimmt das?','Krank hab ich hier noch keinen gesehen.'],
  karpfen:['So einen alten Karpfen fängt man nicht mit Kraft. Den fängt man mit Geduld.','Und mit Mais.','Und mit Mais.'],
  aal:['Der ist weit draußen im Atlantik geschlüpft. Und dann schwimmt er bis in deinen Bach.','Da darf er sich jetzt ausruhen.'],
  hecht:['Schöner Hecht. Zähl die Zähne lieber nicht mit dem Finger.'],
  quappe:['Eine Quappe. Die wird erst munter, wenn uns die Füße abfrieren.','Meine sind schon ab.'],
  zander:['Augen wie Glas. Damit sieht er im trüben Wasser mehr als wir am hellen Tag.'],
  wels:['Das ist er. Von dem erzähl ich seit zwanzig Jahren.','Der war doch immer viel größer.','Im Wasser sehen sie größer aus.']};
 // Der Entwischte wächst
 const GR=['Mir ist hier mal einer entwischt. So lang wie mein Arm.',0,'Meiner damals war größer. Einen Meter, bestimmt.',0,'Der mir entwischt ist, hatte anderthalb Meter. Mindestens.',0,'Meiner war so lang wie ein Kahn. Ein kleiner Kahn.',0,'So lang wie der Steg war meiner. Mit dem Schwanz.'];
 const frei=()=>!(GAME.queue||[]).length&&!CHARS.beschaeftigt()&&!UI.busy()&&!document.body.matches('.win-open,.dlg-open,.fish-open,.edit-mode,.nacht-an,.intro-an')&&WORLD.area==='hof';
 let geht=0,vor=0,T=0,ruhe=0,gemeldet=0;
 // Was er gerade von einem möchte
 function wunsch(){const s=st();if(!s||!FISCHEREI.an()||!steg()||GAME.S.tut)return null;
  if(!s.zeig){s.zeig=s.brunnen?[]:FISCHEREI.L.filter(f=>s.buch[f.k]&&s.buch[f.k].m[3]).map(f=>f.k);s.gez=s.brunnen?12:0}
  const h=CORE.time().h;if(GEWITTER.flucht())return null;if(s.lern===1)return'fang';if(FISCHEREI.lern())return h>=6&&h<22?'lern':null;return s.zeig.length&&h>=7&&h<21?'zeig':null}
 const platz=()=>{const o=steg();return o?[o.x+7.6,o.z+.8]:null};
 function rede(w){const s=st();ruhe=24;
  if(w==='lern'){s.moin=1;CORE.emit('scene',{id:'fi_moin',side:true,ort:'angel',lines:[F('Moin. Schön leise hier.'),D('Hallo! Angelst du auch an diesem Steg?'),F('Früher, mit deinem Opa. Ich bin Fiete, mir gehört der Fischladen im Dorf.'),F('Da vorne steht ein Rotauge. Tipp den Steg an, ich sag dir, wann du ziehen musst.')]})}
  else if(w==='fang'){s.lern=2;s.info=1;zeigt='rotauge';CORE.emit('scene',{id:'fi_fang',side:true,lines:[D('Ich hab einen! Guck mal!','froh'),F('Dein erstes Rotauge. Und beim ersten Mal nicht losgelassen!','froh'),D('Ganz schön klein.'),F('Mein erstes war kleiner. Ich hab trotzdem drei Tage davon erzählt.'),F('Dein Opa stand früher genau da, wo du jetzt stehst. Erzähl es ihm, der freut sich.')]})}
  else if(w==='zeig'){const k=s.zeig.shift(),n=s.gez=(s.gez||0)+1,L=[],b=s.buch[k]||{g:0},f=FISCHEREI.L.find(q=>q.k===k);L.push(D(`Guck mal! ${f.one||f.name}, ${FISCHEREI.kg(b.g)}.`));P[k].forEach((t,i)=>L.push(i%2?D(t):F(t,i?null:'froh')));
   const alle=FISCHEREI.L.every(q=>s.buch[q.k]&&s.buch[q.k].m[3])&&!s.zeig.length;if(k!=='wels'&&GR[n-1]&&!alle)L.push(F(GR[n-1]));
   if(alle&&!s.brunnen){s.brunnen=1;L.push(F('Zwölf Prachtstücke. Das hat vor dir noch keiner geschafft.'),F('Ich hab dir etwas gebaut. Einen Brunnen, mit dem alten Wels obendrauf. Such dir einen großen Platz aus.','froh'),D('Ich weiß gar nicht, was ich sagen soll.'),F('Dann sag nichts. Ist besser für die Fische.'))}
   zeigt=k;CORE.emit('scene',{id:'fi_'+k,side:true,lines:L})}
  GAME.buchNeu()}
 /* ---------- DAS PRACHTSTÜCK IN DEN HÄNDEN ----------
    Solange die beiden reden, hält die Spielfigur den Fisch quer vor dem Bauch. [Länge in m, Höhe zur Länge, Rücken, Bauch, Flossen, Muster] */
 const FI={fisch:[.62,.27,[.62,.5,.24],[1.15,.95,.55],[.8,.55,.3],'punkt'],rotauge:[.5,.33,[.5,.62,.66],[1.1,1.15,1.12],[1.1,.35,.2]],stichling:[.2,.28,[.45,.55,.4],[1.2,.5,.4],[.7,.75,.6]],barsch:[.54,.36,[.42,.52,.26],[1.1,1.02,.7],[1.2,.4,.18],'streif'],rotfeder:[.5,.38,[.75,.62,.28],[1.3,1.05,.5],[1.25,.25,.15]],schleie:[.58,.34,[.34,.42,.2],[.85,.78,.36],[.3,.36,.2]],karpfen:[.74,.4,[.55,.42,.22],[1.15,.9,.48],[.7,.45,.28],'schuppe'],aal:[.95,.09,[.24,.26,.2],[.95,.92,.7],[.26,.28,.22]],hecht:[.92,.19,[.38,.5,.24],[1.1,1.1,.75],[.95,.5,.25],'punkth'],quappe:[.68,.21,[.45,.38,.22],[1.05,.95,.7],[.5,.42,.28],'fleck'],zander:[.82,.22,[.42,.5,.42],[1.1,1.12,1.0],[.65,.7,.55],'streif'],wels:[1.08,.25,[.24,.25,.27],[.85,.82,.76],[.3,.3,.32],'bart']};
 let zeigt=null,fm=null,fk='',fw=0;const sst=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
 // Der Kopf zeigt nach -x, die Seite zum Betrachter nach +z
 function fisch(b,C,k){const[L,q,R,B,F,M]=FI[k],h=L*q,n=11,dick=k==='aal'?.8:.52,prof=u=>Math.pow(Math.sin(Math.PI*Math.min(1,.09+u*.88)),k==='aal'||k==='wels'||k==='quappe'?.55:.8)*(k==='wels'||k==='quappe'?1.12-.62*u:1.04-.18*u);
  const P=[],N=20;for(let i=0;i<=N;i++){const u=i/N;P.push(new THREE.Vector2(Math.max(.001,prof(u)*h/2*(i===0?.25:1)),u*L*.86))}
  const g=new THREE.LatheGeometry(P,18);g.rotateZ(-Math.PI/2);g.translate(-L/2,0,0);const boden=g.clone();b.g(g,C.wh,0,0,0,0,0,0,1,1,dick,R);b.g(boden,C.wh,0,-h*.075,0,0,0,0,.965,.93,dick*1.015,B);
  const flosse=(x,y,w,hh,rz,t=F)=>{const s=new THREE.Shape();s.moveTo(-w/2,0);s.quadraticCurveTo(-w*.2,hh*1.1,w*.35,hh);s.quadraticCurveTo(w*.3,hh*.4,w/2,0);s.closePath();b.g(new THREE.ExtrudeGeometry(s,{depth:.008,bevelEnabled:true,bevelSize:.003,bevelThickness:.003,bevelSegments:1}),C.wh,x,y,-.004,0,0,rz,1,1,1,t)};
  const s=new THREE.Shape(),sw=h*(k==='aal'?.5:.62);s.moveTo(0,h*.1);s.quadraticCurveTo(L*.09,h*.18,L*.17,sw);s.quadraticCurveTo(L*(k==='wels'||k==='quappe'||k==='aal'?.19:.1),0,L*.17,-sw);s.quadraticCurveTo(L*.09,-h*.18,0,-h*.1);b.g(new THREE.ExtrudeGeometry(s,{depth:.01,bevelEnabled:true,bevelSize:.004,bevelThickness:.004,bevelSegments:1}),C.wh,L*.33,0,-.005,0,0,0,1,1,1,F);
  if(k==='aal'||k==='quappe'||k==='wels'){flosse(L*.12,h*.3,L*.5,h*.34,-.05,F);flosse(L*.12,-h*.3,L*.5,h*.3,Math.PI+.05,F)}else if(k==='hecht'){flosse(L*.2,h*.3,L*.16,h*.55,-.12);flosse(L*.2,-h*.3,L*.14,h*.45,Math.PI+.12)}
  else{flosse(-L*.04,h*.42,L*.3,h*.42,-.06);flosse(L*.19,-h*.3,L*.13,h*.34,Math.PI+.14);flosse(-L*.03,-h*.42,L*.12,h*.32,Math.PI+.1)}
  for(const z of[-1,1]){const ex=-L*.4,ry=prof(.1)*h/2;b.orb(h*.075,C.wh,ex,ry*.34,z*ry*dick*.86,1,1,.55,[1.2,1.05,.6],12);b.orb(h*.045,C.dk,ex-.001,ry*.34,z*(ry*dick*.86+h*.03),1,1,.5,.4,10);
   b.g(new THREE.TorusGeometry(prof(.24)*h*.34,.005,5,14,Math.PI*.9),C.wh,-L*.27,0,z*prof(.24)*h/2*dick*.82,0,z>0?.25:-.25,-Math.PI*.45,.5,1,1,R.map(v=>v*.62));b.sub(-L*.2,-h*.1,z*prof(.3)*h/2*dick*.96,z*-.5,c=>{const f=new THREE.Shape();f.moveTo(0,h*.07);f.quadraticCurveTo(L*.1,h*.06,L*.12,-h*.16);f.quadraticCurveTo(L*.04,-h*.12,0,-h*.05);c.g(new THREE.ExtrudeGeometry(f,{depth:.006,bevelEnabled:false}),C.wh,0,0,0,0,0,0,1,1,1,F)});
   const punkte=(n,t,r,sx=1,sy=1)=>{for(let i=0;i<n;i++){const u=.24+.5*((i*.618)%1),v=(((i*.37)%1)-.22)*.95,rr=prof(u)*h/2,yy=rr*v;b.orb(r,C.wh,-L/2+u*L*.86,yy,z*rr*dick*Math.sqrt(Math.max(.05,1-v*v))*1.0,sx,sy,.35,typeof t==='function'?t(i):t,8)}};
   if(M==='punkt')punkte(15,i=>i%3?[.2,.16,.12]:[1.2,.22,.14],h*.045);else if(M==='punkth')punkte(20,[1.1,1.1,.6],h*.05,1.7,.8);else if(M==='fleck')punkte(12,[.22,.19,.13],h*.09,1.5,1);else if(M==='schuppe')punkte(22,[.85,.66,.34],h*.045,1,1);
   else if(M==='streif')for(let i=0;i<6;i++){const u=.26+i*.09,rr=prof(u)*h/2;b.orb(1,C.wh,-L/2+u*L*.86,rr*.34,z*rr*dick*.8,L*.012,rr*.52,h*.05,R.map(v=>v*.42),8)}}
  if(M==='bart')for(const z of[-1,1]){b.g(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0,0,0],[-.07,.03,.05*z],[-.13,-.02,.13*z],[-.14,-.1,.17*z]].map(q=>new THREE.Vector3(...q))),10,.007,5),C.wh,-L*.47,0,z*.03,0,0,0,1,1,1,R.map(v=>v*.8))}}
 /* Jedes Bild: Fisch in die Hände legen. Kleine Fische liegen in einer Hand auf Brusthöhe */
 function haelt(dt){const an=zeigt&&FI[zeigt]&&document.body.matches('.dlg-open')&&!document.body.matches('.win-open,.fish-open')&&WORLD.area==='hof';if(!an&&zeigt&&(zw+=dt)>1.2)zeigt=null;if(an)zw=0;if(!an&&!fm)return;
  const k_=typeof TUN!=='undefined'&&TUN._k(),H=k_&&k_.I&&k_.I.AV.H;if(!H||!k_.K)return;const m=H.m;fw=Math.min(1,Math.max(0,fw+(an&&!m.moving?dt*2.6:-dt*3.4)));
  if(an&&fk!==zeigt){weg();const b=new k_.K.Bd(false);fk=zeigt;fisch(b,k_.K.C,fk);fm=new THREE.Mesh(b.geo(),k_.K.W.mats.base);fm.castShadow=fm.receiveShadow=true;fm.raycast=()=>{};WORLD.scene.add(fm)}
  if(!fm)return;if(fw<=0){if(!an)weg();else fm.visible=false;return}const S=H.s||1,w=sst(0,1,fw),L=FI[fk][0],kl=L<.3,cam=WORLD.camera.position,ca=Math.atan2(cam.x-m.x,cam.z-m.z),dr=Math.atan2(Math.sin(m.yaw-ca),Math.cos(m.yaw-ca)),fy=ca+dr*.3,s=Math.sin(m.yaw),c=Math.cos(m.yaw),fs=Math.sin(fy),fc=Math.cos(fy),hoch=(kl?1.0:.9)*S+(H.gy||0)+.012*Math.sin(performance.now()/420),vor=(kl?.42:.43)*S,O=(q,v,y)=>[m.x+c*q+s*v,y,m.z-s*q+c*v];
  // Große Fische rücken ein Stück vom Fischer weg, sonst stößt die Schwanzflosse an ihn
  const F_=CHARS.gastHier('fischer'),qs=kl||!F_?0:-Math.sign((F_[0]-m.x)*fc-(F_[1]-m.z)*fs)*Math.max(0,L/2-.33)*.75*S,M0=O(0,vor,hoch),p=kl?O(-.12*S,vor,hoch):[M0[0]+fc*qs,hoch,M0[2]-fs*qs];fm.visible=true;fm.position.set(...p);fm.rotation.set(0,fy,kl?0:.1,'YXZ');fm.scale.setScalar(S*(kl?1.15:1)*Math.max(.02,w));H.grp.updateMatrixWorld(true);
  // Der Fisch zeigt der Kamera seine Seite, auch wenn die Figur den Fischer ansieht. Beide Hände von unten, die eine hinter dem Kopf, die andere vor der Schwanzflosse
  const hh=L*FI[fk][1]*.5*S,b=Math.min(.24,L*.3)*S,G=(q,sd,dy=0)=>{const M=O(0,vor,hoch-hh*.8-.03+dy),a=[M[0]+fc*q-fs*.015,M[1],M[2]-fs*q-fc*.015];k_.greif(H,sd,a[0],a[1],a[2],w)};if(kl)G(-.12*S,1,-.01);else{G(qs-b,1,-b*.1);G(qs+b,-1,b*.1)}k_.K.wach&&k_.K.wach(80)}
 let zw=0;const weg=()=>{if(fm){WORLD.scene.remove(fm);fm.geometry.dispose()}fm=null;fk='';fw=0};
 // Die Spielregeln stehen nicht im Gespräch, sondern danach auf einem kleinen Zettel
 function info(){const s=st();s.info=0;GAME.buchNeu();UI.hinweis({titel:'Dein Fischbuch',sym:'i-fischbuch',bild:FISCHEREI.bild('rotauge',{id:'hw'}).replace('<svg','<svg class="frei"'),text:'Jeder neue Fisch kommt ins Fischbuch. Die ganz großen heißen Prachtstücke. Zeig sie Fiete!',klein:'Nach jedem Fang braucht der Bach zwei Minuten Ruhe.',knopf:'Fischbuch ansehen',tun:()=>UI.open('fischbuch')})}
 function update(dt){if(!GAME.S||!(GAME.admin||GAME.probe))return;try{haelt(dt)}catch(e){console.warn('Fischer',e);zeigt=null;weg()}if((T-=dt)>0)return;T=.4;ruhe-=.4;if(st().info&&!zeigt&&!UI.busy()&&!document.body.matches('.win-open,.dlg-open,.fish-open'))info();const w=wunsch(),hier=CHARS.gastHier('fischer');
  if(!w){if(hier&&!document.body.matches('.dlg-open,.fish-open')){if(!geht){geht=1;CHARS.gast('fischer',TOR[0],TOR[1])}else if(CHARS.gastDa('fischer')){CHARS.gastFort('fischer');geht=0}}return}
  if(!frei())return;const p=platz(),a=CHARS.ort();
  if(!hier||geht){geht=0;const q=WORLD.project(new THREE.Vector3(p[0],1,p[1]),{}),sicht=!q.hinten&&q.x>-60&&q.x<innerWidth+60&&q.y>-60&&q.y<innerHeight+90;CHARS.gast('fischer',p[0],p[1],hier?null:sicht&&w!=='fang'?TOR:p)}
  // Nur melden, wenn man nicht sowieso gleich bei ihm steht und mit ihm redet
  if(w==='zeig'&&!(a&&a[2]==='hof'&&Math.hypot(a[0]-p[0],a[1]-p[1])<9)&&gemeldet<(st().gez||0)+st().zeig.length){gemeldet=(st().gez||0)+st().zeig.length;UI.toast('Fiete steht am Steg. Zeig ihm dein Prachtstück!','i-'+st().zeig[0])}
  if(w==='lern'&&(st().moin||GAME.probe)){if(GAME.probe&&!st().moin&&(GAME.S.story.seen||{}).n3_forellen)st().moin=1;return}if(!hier||!a||a[2]!=='hof')return;
  const d=Math.hypot(a[0]-hier[0],a[1]-hier[1]);if(d<5.5&&(ruhe<=0||w==='fang')||hin&&d<7){hin=0;
   // Neben der Hütte und vor der Wassermühle sieht man die beiden nicht: Geredet wird rechts daneben auf dem Weg
   if(a[0]<steg().x+7.8||a[1]<steg().z-1.6){if(vor>0){vor-=.4;return}vor=6;const o=steg();ruhe=3;Promise.resolve(CHARS.avatarGo('hof',o.x+9.4,o.z+1)).then(()=>{vor=0;if(wunsch()===w&&frei())rede(w)});return}
   rede(w)}}
 // Antippen: hingehen, dann spricht er. Hat er nichts Neues, sagt er trotzdem einen Satz
 let hin=0;function tipp(){const p=CHARS.gastHier('fischer');if(!p)return;CHARS.avatarGo('hof',p[0]+1.4,p[1]+.6);const w=wunsch();if(w==='lern'&&st().moin)UI.toast('Tipp den Angelsteg an, Fiete hilft dir.','i-fisch');else if(w){hin=1;ruhe=0}}
 // Testhof: noch einmal von vorn anfangen, ein Prachtstück zum Zeigen, alle zwölf
 // „Von der Ruine an“: Steg und Hütte sind wieder verfallen, Fischbuch und Köder leer, Fiete kennt man noch nicht (Bastian, 28.12.2026: „komplett angucken mit beginn des wiederaufbaus“)
 const test={ruine(){const o=GAME.objects().find(q=>q.type==='angel');FISCHEREI.test.leer();test.lern();GAME.S.fi.lern=0;zeigt=null;ruhe=0;if(CHARS.gastHier('fischer'))CHARS.gastFort('fischer');geht=0;GAME.adminDo.ruine(o.id);WORLD.focus(o.x+3,o.z+1)},lern(){const s=st();s.lern=0;s.moin=0;GAME.S.stats.fisch=0;const o=steg();if(o&&GAME.S.obj[o.id])GAME.S.obj[o.id].cd=0},zeig(n=1){const s=st();s.lern=2;GAME.S.stats.fisch=GAME.S.stats.fisch||1;s.zeig=s.zeig||[];for(const f of FISCHEREI.L)if(n>0&&!(s.buch[f.k]&&s.buch[f.k].m[3])){const b=s.buch[f.k]||(s.buch[f.k]={n:0,g:0,m:[0,0,0,0]});b.n++;b.m[3]=1;b.g=Math.max(b.g,Math.round(f.g[1]+(f.g[2]-f.g[1])*.92));s.zeig.push(f.k);n--}ruhe=0},alle(){test.zeig(12)}};
 return{update,tipp,test,_rede:rede,_wunsch:wunsch}})();
