/* ====== KALLES UND BENNOS WERKPLATZ ======
 Bastian, 28.12.2026: „Kannst du Thema Benno und Kalle Bauanimationen mal aufmachen, wir müssen uns da ein neues Konzept ausdenken“
 Vorher suchten sie sich bei jedem Gebäude neu eine Stelle an der Wand, das passte mal gut und mal gar nicht. Jetzt bringen sie ihren Werkplatz mit:
 Zwei Böcke mit einem Balken, dahinter zwei Böcke mit dem Holzvorrat. Benno sägt den Balken auf Länge, Kalle schlägt die Holznägel ein,
 dann tragen sie ihn zusammen auf den Stapel und nehmen den nächsten mit. Sind drei fertig, bringen beide sie zum Haus und schieben sie hinein (Jarvis, 28.12.2026: „Der fertige Balken kommt nie ans Haus“). Alles liegt immer an derselben Stelle, deshalb sitzt jeder Handgriff, egal welches Gebäude daneben steht.
 Der Balken zeigt immer in die Tiefe (z), so sieht man beide von der Seite. Örtlich: 0/0 = Mitte des Balkens auf den vorderen Böcken, −z nach hinten zum Vorrat.
 Bastian, 29.12.2026: „Sie sollten aber auch am gebäude arbeiten, das kann ja eine der Animationen sein“ und „Bei kurzen bauten wie bei dem Wiederaufbau der Scheune sieht man das nicht“. Darum liegen die ersten drei Balken
 schon fertig da: Jeder Bau beginnt damit, dass beide sie zum Haus tragen. Danach nageln sie dort nebeneinander am Rahmen (gang, anbau), erst dann geht es am Bock weiter.
 chars.js ruft suche(), start(), takt() für die Bewegung, nach() für die Hände, zeig() und aus() */
const WPLATZ=(()=>{const PI=Math.PI,cl=(v,a,b)=>v<a?a:v>b?b:v,st=(a,b,t)=>{t=cl((t-a)/(b-a),0,1);return t*t*(3-2*t)},mix=(a,b,k)=>a+(b-a)*k;
 const OB=.85,DI=.17,LG=2.1,AB=.3,HINTEN=-2.5,GASSE=.66,GRIFF=.6,SLOT=[-.2,0,.2],NG=[-.92,-.76,-.6,-.44],SCHN=LG/2-AB,SB=.16;
 const KP=[1.44,NG[0]+.525],BP=[-.92,SCHN-.34],WK=[.5,0];   // Arbeitsplätze von Kalle und Benno
 const FELD=[-1.45,1.95,HINTEN-1.25,1.45];                     // so viel Platz braucht alles zusammen
 const ZEIT={arbeit:9.4,hin:1.5,heb:.55,trag:1.75,setz:.5,dreh:.75,pause:3.4,heb3:.6,schieb:1.1,anbau:6.5};
 /* Rahmen am Haus: steht vor dem Gerüst, quer zur Richtung, in der das Bündel hineingeschoben wird. Örtlich: 0/0 = wo das Bündel zum Schieben steht */
 const RZ=-.98,RH=1.84,NX={wk:.86,ws:-.7},NS=.26,RF=RZ+1.56;
 let S=null,RB=null,NR=0;const SS=[null,null];   // 0 = Kalle (mit Benno), 1 = Benno allein an der zweiten Baustelle
 const nimm=i=>{NR=i;return S=SS[i]};
 const laut=(n,v)=>{if(typeof LIFE!=='undefined')LIFE.play(n,v)};
 function kit(){const k=TUN._k();if(!k.K)return null;RB=k.RB;if(!RB.wbock){const C=k.K.C,H=[1.28,1.03,.74],R=[1.02,.84,.62];
   RB.wbock=b=>{const h=OB-DI;b.boxC(.72,.1,.13,C.wd,0,h-.05,0,0,0,0,H,.02);for(const x of[-.27,.27])for(const s of[-1,1])b.boxC(.075,h+.02,.085,C.wd2,x+Math.sign(x)*.03,(h-.06)/2,s*.13,-s*.27,0,Math.sign(x)*.09,R,.015);for(const s of[-1,1])b.boxC(.56,.06,.045,C.wd2,0,.26,s*.18,0,0,0,R,.012)};
   const balken=(b,l,z)=>b.boxC(DI,DI,l,C.wd,0,0,z,0,0,0,[1.42,1.1,.72],.018),stirn=(b,z,s)=>{for(const[r,c]of[[.066,.9],[.044,1.15],[.022,.85]])b.cylC(r,r,.006,C.wd,0,0,z+s*.002*(1+(.07-r)*20),PI/2,0,0,14,[1.5*c,1.2*c,.82*c])};
   RB.wbalken=b=>{balken(b,LG-AB,-AB/2);stirn(b,-LG/2,-1);stirn(b,LG/2-AB,1)};
   RB.wende=b=>{balken(b,AB-.012,0);stirn(b,AB/2,1);stirn(b,-AB/2,-1)};
   RB.wnagel=b=>{b.cylC(.036,.03,.3,C.wd,0,-.15,0,0,0,0,9,[1.02,.72,.42])};
   /* Handsäge: Ursprung in der Mitte des Blatts, Griff bei −x, Zähne unten */
   RB.wsaege=b=>{const g=new THREE.Shape();g.moveTo(-.42,.13);g.lineTo(.44,.075);g.lineTo(.44,0);for(let i=0;i<22;i++){const x=.44-i*.039;g.lineTo(x-.02,-.02);g.lineTo(x-.039,0)}g.lineTo(-.42,.13);b.g(new THREE.ExtrudeGeometry(g,{depth:.012,bevelEnabled:false}).translate(0,0,-.006),C.wh,0,0,0,0,0,0,1,1,1,[.7,.76,.84]);
    b.g(new THREE.TorusGeometry(.082,.03,8,18),C.wd2,-.5,.07,0,0,0,0,.8,1.2,1,[1.05,.62,.4]);b.boxC(.09,.17,.045,C.wd2,-.42,.07,0,0,0,0,[1.05,.62,.4],.015);for(const y of[.03,.1])b.cylC(.014,.014,.05,C.dk,-.42,y,0,PI/2,0,0,8,1.7)};
   /* Laterne für den Abend, steht vorn im Gras */
  RB.wrahmen=b=>{const H=[1.34,1.06,.72],R=[1.1,.88,.62];for(const s of[-1,1]){b.boxC(.15,2.36,.13,C.wd,s*1.42,1.18,-.07,0,0,0,H,.02);b.boxC(.09,.62,.08,C.wd2,s*1.2,2.02,-.08,0,0,s*.72,R,.012)}b.boxC(2.72,.2,.32,C.wd,0,RH,-.16,0,0,0,H,.018);b.boxC(3.1,.15,.15,C.wd,0,2.4,-.07,0,0,0,H,.02)};
  RB.wlampe=b=>{b.boxC(.26,.05,.26,C.dk,0,.03,0);b.boxC(.19,.3,.19,C.gl,0,.21,0,0,0,0,[1.5,1.25,.75]);for(const[x,z]of[[-1,-1],[1,-1],[-1,1],[1,1]])b.boxC(.03,.32,.03,C.dk,x*.1,.21,z*.1);b.cone(.2,.15,C.dk,0,.37,0,4,1);b.g(new THREE.TorusGeometry(.07,.012,6,14),C.dk,0,.55,0)};
  RB.wmehl=b=>{b.blob(.2,C.sn,0,.0,0,1.5,.34,1.1,[1.12,.92,.6],.1,5,2);b.blob(.11,C.sn,.2,.0,.1,1.3,.3,1,[1.16,.95,.62],.1,3,1)}}return k}
 const ort=(x,z)=>[S.x+x,S.z+z];
 // Freier Platz neben dem Gebäude: frei(x,z,r) kommt aus chars.js (Gebäude, Gerüst, Wege, Zäune), steht = wo schon jemand ist
 function suche(o,frei,steht,vorn,zu){const rw=(o.w||2)/2,rd=(o.d||2)/2,F=FELD,L=[];let b=null,bs=1e9;
  for(let z=o.z-rd-2;z<=o.z+rd+6.5;z+=.5)for(let x=o.x-rw-5;x<=o.x+rw+5;x+=.5){const dx=Math.max(0,x+F[0]-(o.x+rw),o.x-rw-(x+F[1])),dz=Math.max(0,z+F[2]-(o.z+rd),o.z-rd-(z+F[3])),d=Math.hypot(dx,dz);if(d>4||!dx&&!dz)continue;
   // vor dem Haus gut, daneben gut, dahinter sieht man nichts
   let w=d+(z<o.z-rd*.3?6:0)+Math.abs(z-1-(o.z+rd))*.25+Math.abs(x-o.x)*.08;for(const p of steht){const u=Math.hypot(Math.max(0,x+F[0]-p[0],p[0]-x-F[1]),Math.max(0,z+F[2]-p[1],p[1]-z-F[3]));if(u<.5)w+=50;else if(u<1.5)w+=2}
   if(w<48)L.push([w,x,z])}
  L.sort((p,q)=>p[0]-q[0]);
  for(const[w0,x,z]of L){if(w0>=bs)break;let ok=1,w=w0;for(let u=F[0]+.4;u<=F[1]-.3&&ok;u+=.45)for(let v=F[2]+.35;v<=F[3]-.3;v+=.45){if(!frei(x+u,z+v,.4)){ok=0;break}if(vorn)w+=vorn(x+u,z+v)*.12}
   // Niemand steht mitten auf dem Weg, nichts steht zwischen der Kamera und den beiden (Jarvis, 28.12.2026)
   if(ok){if(vorn)for(const p of[KP,BP])w+=vorn(x+p[0],z+p[1])*1.3;if(zu)for(const p of[KP,BP,[0,0],[0,HINTEN]])if(zu(x+p[0],z+p[1]))w+=1.4;for(const v of[1.75,2.4,3.05])for(const u of[-1.1,-.4,.4,1.2])if(!frei(x+u,z+v,.12))w+=.3;var zi=ziel(o,x,z,frei);const r=Math.max(Math.abs(zi.x-o.x)-rw,Math.abs(zi.z-o.z)-rd);if(r>1.6)w+=r;if(!zi.ra)w+=1.2;else if(Math.abs(zi.a)>3)w+=1}
   if(ok&&w<bs){bs=w;b={x,z,zi}}}return b}
 /* Wohin die fertigen Balken kommen: gerade auf die nächste Wand zu. a = Drehung gegenüber „nach hinten“, x/z = wo das Bündel zum Schieben steht, d = Weg dahin */
 function ziel(o,sx,sz,frei){const rz=sz+HINTEN,hw=(o.w||2)/2,hd=(o.d||2)/2,dx=Math.max(0,Math.abs(sx-o.x)-hw),dz=Math.max(0,Math.abs(rz-o.z)-hd),quer=dx>dz,a=quer?(o.x<sx?PI/2:-PI/2):(o.z<rz?0:PI),fx=-Math.sin(a),fz=-Math.cos(a),
   ex=quer?0:cl(sx,o.x-Math.max(0,hw-.8),o.x+Math.max(0,hw-.8))-sx,ez=quer?cl(rz,o.z-Math.max(0,hd-.8),o.z+Math.max(0,hd-.8))-rz:0,max=(quer?dx:dz)+.8;let s=0;
  // Schritt für Schritt vor, bis die Balken am Gerüst sind oder einer der beiden davorsteht
  for(;s<max;s+=.12){const k=max?s/max:0,x=sx+ex*k+fx*s,z=rz+ez*k+fz*s;if(frei&&(!frei(x+fx*(LG/2-.25),z+fz*(LG/2-.25),.12)||[1,-1].some(q=>!frei(x+fx*.75+fz*q*GASSE,z+fz*.75-fx*q*GASSE,.3))))break}
  const k=max?s/max:0,q={x:sx+ex*k+fx*s,z:rz+ez*k+fz*s,a,d:s,rein:1.5};
  // Ist vor dem Rahmen Platz für beide, nageln sie dort
  q.R=q;q.seite=q.ra=!!frei&&[NX.wk,NX.wk-2*NS,NX.ws,NX.ws-2*NS].every(x=>{const g=rund(q,x,RF);return frei(g[0],g[1],.3)});
  // Am besten vorn an der Hauswand: Da sieht man sofort, dass sie am Gebäude arbeiten. Von der Seite stand der Rahmen wie eine Latte im Gras (Jarvis, 29.12.2026)
  if(frei&&q.a!==0){let b=null,bs=1e9;for(let z=o.z+hd+1;z<o.z+hd+3.25;z+=.12)for(let i=0;i<=8;i++){const x=o.x+Math.sign(sx-o.x||1)*(hw-1.2)*(1-i/4),w=(z-o.z-hd)*2+i*.12;if(w>=bs||hw<1.2)continue;const v={x,z,a:0};if([-1.4,-.7,0,.7,1.4].every(u=>frei(x+u,z+RZ,.1))&&[NX.wk,NX.wk-2*NS,NX.ws,NX.ws-2*NS].every(u=>frei(x+u,z+RF,.3))){bs=w;b=v}}if(b){q.R=b;q.ra=true;q.vorn=1}}
  return q}
 const platz=(q,r)=>r==='wk'?{x:q.x+KP[0],z:q.z+KP[1],yaw:-PI/2}:{x:q.x+BP[0],z:q.z+BP[1],yaw:PI/2};
 function start(o,q,nr=0,zwei=0){NR=nr;S=SS[nr]={id:o.id,area:o.area||'hof',x:q.x,z:q.z,k:0,ph:'arbeit',t:0,fertig:[0,0,0],n:0,an:0,holz:0,sage:0,by:0,bz:0,bx:0,da:{},wo:{},reste:0,mehl:.35,solo:0,zi:q.zi||ziel(o,q.x,q.z),satz:0};if(zwei){S.ph='hol';S.k=3;S.fertig=[1,1,1]}CHARS.markGrid&&CHARS.markGrid(S.area)}
 function aus(nr=0){if(!nimm(nr))return;const a=S.area,q=S;S=SS[nr]=null;WORLD.bauLicht(2+nr);CHARS.markGrid&&CHARS.markGrid(a);if(q.an&&(WORLD.area||'hof')===a)for(const z of[0,HINTEN])CHARS.staub(q.x,q.z+z,.7,16,'saege',.3);const k=TUN._k();if(!k.K||!RB||!RB.wbock)return;for(const n of['wbock','wbalken','wende','wnagel','wsaege','wmehl','wlampe','wrahmen'])k.weg_(n,nr*30,nr*30+30)}
 const sperrt=(a,x,z)=>SS.some(q=>{if(!q||!q.an||a!==q.area)return false;if(x-q.x>-.6&&x-q.x<.6&&z-q.z>HINTEN-1.2&&z-q.z<1.2)return true;if(!q.zi.ra)return false;const Q=q.zi.R;const dx=x-Q.x,dz=z-Q.z,c=Math.cos(Q.a),s=Math.sin(Q.a);return Math.abs(dx*c-dz*s)<1.55&&Math.abs(dx*s+dz*c-RZ)<.24});
 // Steht inzwischen etwas Neues auf dem Platz? Dann zieht der Werkplatz um
 const verbaut=()=>{const q=SS[0];return!!q&&GAME.objects().some(o=>o.id!==q.id&&(o.area||'hof')===q.area&&o.x+(o.w||1)/2>q.x+FELD[0]+.4&&o.x-(o.w||1)/2<q.x+FELD[1]-.4&&o.z+(o.d||1)/2>q.z+FELD[2]+.4&&o.z-(o.d||1)/2<q.z+FELD[3]-.4)};
 // Gewitter: Alles bleibt liegen, bis die beiden im Trockenen sind
 const ruhe=()=>{const q=SS[0];if(q&&!q.ruht){q.ruht=1;q.ph='arbeit';q.t=0;q.k=Math.min(2,q.k);q.fertig[q.k]=0;q.n=q.ab=q.hoch=q.quer=q.bz=q.leer=0;q.wo={}}};
 // Mitten beim Tragen lässt Benno nicht los: erst wenn beide wieder an ihrem Platz stehen, geht er an die zweite Baustelle
 const mitten=dt=>{const q=SS[0];if(!q||!q.an||!q.benno||q.ph==='arbeit'||q.ph==='roll'){if(q)q.wart=0;return false}q.wart=(q.wart||0)+dt;return q.wart<45};
 // Benno geht an die zweite Baustelle: Kalle macht allein weiter
 const allein=()=>{const q=SS[0];if(!q)return;q.benno=0;if(q.ph!=='arbeit'&&q.ph!=='roll'&&q.an){for(const z of[0,HINTEN])CHARS.staub(q.x,q.z+z,.5,10,'saege',.6);q.k=Math.min(2,q.k);q.fertig[q.k]=0;q.leer=0;q.ph='arbeit';q.t=0;q.n=0;q.ab=0;q.hoch=q.quer=q.bz=0;q.wo={}}};
 // Ablauf. Kalles Uhr führt, Benno richtet sich danach
 const naechste={arbeit:'antreten',antreten:'heb',heb:'trag',trag:'setz',setz:'dreh',dreh:'heb2',heb2:'trag2',trag2:'setz2',setz2:'platz',platz:'arbeit',pause:'heb3',heb3:'haus',haus:'schieb',schieb:'gang',hol:'heb3',gang:'anbau',anbau:'zurueck',zurueck:'dreh'};
 function weiter(p){S.ph=p||naechste[S.ph];if(S.ph==='gang'&&!S.zi.ra)S.ph=S.leer?'zurueck':'arbeit';if(S.ph==='anbau')S.nn=0;S.t=0;S.wo={};if(S.ph==='arbeit'){S.n=0;S.sage=0;S.ab=0;S.mehl=Math.min(1,S.mehl+.16)}}
 function uhr(dt){const t0=S.t;S.t+=dt;const p=S.ph,t=S.t,Z=ZEIT,beide=S.benno;
  if(p==='arbeit'){if(t>Z.arbeit){weiter(beide?0:'roll')}}
  else if(p==='roll'){/* allein: Balken auf die nächste Seite drehen und dort weitermachen */S.rol=st(.75,1.5,t);if(t0<1.5&&t>=1.5&&S.nah)laut('klopf',.45);if(t>2.4){S.rol=0;S.solo++;if(S.solo%2){S.n=0;S.ab=0;weiter('gang')}else weiter('arbeit')}}
  // Am Anfang holen beide die fertigen Balken, am Haus stellen sie sich an den Rahmen und nageln
  else if(p==='hol'){if(S.wo.wk&&S.wo.ws&&t>.3||t>9)weiter()}
  else if(p==='gang'){if(S.wo.wk&&(S.wo.ws||!beide)&&t>.2||t>(S.zi.vorn?14:9))weiter()}
  else if(p==='anbau'){if(t>Z.anbau)weiter(S.leer?0:'platz')}
  else if(p==='antreten'||p==='platz'){if(S.wo.wk&&(S.wo.ws||!beide)&&t>.5||t>(beide?4:9))weiter()}
  else if(p==='heb'||p==='heb2'){if(t0<.3&&t>=.3&&S.nah)laut('tipp',.5);if(t>Z.heb)weiter()}
  else if(p==='trag'||p==='trag2'){if(t>Z.trag)weiter()}
  else if(p==='setz'){if(t0<.32&&t>=.32){if(S.nah)laut('klopf',.6);CHARS.staub(S.x,S.z+HINTEN,.3,5,'saege',OB)}if(t>Z.setz){S.fertig[S.k]=1;S.k++;weiter(S.k>2?'pause':0)}}
  else if(p==='setz2'){if(t0<.32&&t>=.32){if(S.nah)laut('klopf',.6);CHARS.staub(S.x,S.z,.3,5,'saege',OB)}if(t>Z.setz)weiter()}
  else if(p==='dreh'){if(t>Z.dreh)weiter()}
  else if(p==='pause'){if(t>Z.pause)weiter()}
  // Drei Balken fertig: Beide heben das Bündel an, gehen damit zum Haus und schieben es hinein
  else if(p==='heb3'){if(t0<.3&&t>=.3&&S.nah)laut('tipp',.5);if(t>Z.heb3)weiter()}
  else if(p==='haus'){if(t>hausZeit())weiter()}
  else if(p==='schieb'){if(t0<.12&&t>=.12&&S.nah)laut('klopf',.6);if(t0<.8&&t>=.8){const q=bund();CHARS.staub(q.x-Math.sin(S.zi.a)*1.1,q.z-Math.cos(S.zi.a)*1.1,.35,9,'saege',OB)}if(t>Z.schieb){S.fertig=[0,0,0];S.k=0;S.leer=1;weiter()}}
  else if(p==='zurueck'){/* Während sie zurückgehen, liegt schon neues Holz bereit */if(S.leer&&t>.35){S.leer=0;for(const z of[-.7,0,.7])CHARS.staub(S.x,S.z+HINTEN+z,.45,10,'saege',OB);if(S.nah)laut('plopp',.5)}if(S.wo.wk&&S.wo.ws&&t>.6||t>(S.zi.vorn?12:6))weiter()}
  // Wo der getragene Balken gerade ist
  const h=S.ph,u=S.t,slot=SLOT[Math.min(2,S.k)];S.hoch=h==='heb'?st(.18,Z.heb,u):h==='heb2'?st(.18,Z.heb,u):h==='trag'||h==='trag2'?1:h==='setz'||h==='setz2'?1-st(0,.32,u):0;
  const g=u=>{const a=.16,k=cl(u/Z.trag,0,1);return k<a?k*k/(2*a*(1-a)):k>1-a?1-(1-k)*(1-k)/(2*a*(1-a)):(k-a/2)/(1-a)};S.weg=h==='trag'?g(u):h==='trag2'?1-g(u):h==='setz'||h==='dreh'||h==='heb2'||h==='pause'||BUND[h]?1:0;
  S.bz=HINTEN*S.weg;S.quer=slot*(h==='setz'?st(0,.3,u):h==='heb2'?1-st(.15,Z.heb,u):0)}
 const BUND={heb3:1,haus:1,schieb:1,zurueck:1},hausZeit=()=>Math.max(S.zi.a?1.5:.5,S.zi.d/1.15+(S.zi.a?.7:.2));
 // Das Bündel aus drei Balken: Mitte, Drehung, Höhe und wie weit es schon hineingeschoben ist
 function bund(){const p=S.ph,t=S.t,Q=S.zi,T=hausZeit(),k=p==='heb3'?0:p==='haus'?cl(t/T,0,1):1,e=k*k*(3-2*k),w=st(0,.75,k);return{x:mix(S.x,Q.x,e),z:mix(S.z+HINTEN,Q.z,e),a:Q.a*w,h:p==='heb3'?st(.18,ZEIT.heb3,t):1,s:p==='schieb'?st(.1,.95,t):0}}
 const rund=(q,x,z)=>[q.x+x*Math.cos(q.a)+z*Math.sin(q.a),q.z-x*Math.sin(q.a)+z*Math.cos(q.a)];
 /* Lohnt der Weg nach vorn? Ist die Gasse am Haus zu, wäre es ein Umweg ums ganze Haus. Dann bleibt der Rahmen an der Seite. In der Einführung ist der Bau vorher fertig, da zählt nur der Hinweg */
 function wegPruefen(m0,MT){S.gpr=1;const Q=S.zi;if(!Q.vorn)return;const m={...m0,path:new Float32Array(m0.path.length),moving:false},kurz=(a,b)=>{m.x=a[0];m.z=a[1];if(!MT.moverGo(m,b[0],b[1],false))return false;let l=0;for(let i=1;i<m.pn;i++)l+=Math.hypot(m.path[i*2]-m.path[i*2-2],m.path[i*2+1]-m.path[i*2-1]);const n=m.pn*2;return Math.hypot(m.path[n-2]-b[0],m.path[n-1]-b[1])<.6&&l<Math.hypot(a[0]-b[0],a[1]-b[1])*1.5+2},tut=!!(GAME.tut&&GAME.tut());
  const ok=['wk','ws'].every((r,i)=>{const s=i?-1:1,A=platz(S,r),f=rund(Q.R,NX[r],RF),von=rund(Q,s*GASSE,-s*GRIFF);return(!S.leer&&S.ph!=='hol'||kurz(von,f))&&(tut||kurz(f,[S.x+s*1.1,S.z+HINTEN-s*GRIFF])&&kurz([A.x,A.z],f)&&kurz(f,[A.x,A.z]))});
  if(!ok){Q.R=Q;Q.vorn=0;Q.ra=Q.seite;CHARS.markGrid&&CHARS.markGrid(S.area)}}
 function takt(X,rolle,dt,MT){if(!nimm(X.eigen?1:0))return;S.nah=MT.nah;const H=X.H,m=H.m,ich=rolle==='wk',s=ich?1:-1;if(!S.gpr&&S.an)wegPruefen(m,MT);if(ich){S.kalle=1;S.an=1;uhr(dt)}else{S.benno=2;if(!S.kalle)S.an=1}
  H.lookAt=null;H.act=null;H.festNagel=false;const p=S.ph,t=S.t,A=platz(S,rolle),halt=y=>{m.tyaw=y;m.v=MT.damp(m.v,0,14,dt)},gx=S.x+s*GASSE,gz=(ich?-1:1)*GRIFF;
  const stand=(w,y)=>{m.moving=false;m.x=gx;m.z=S.z+w+gz;halt(y)};
  if(p==='arbeit'){m.moving=false;
   if(ich){const u=t-.5,T=MT.ZIM.T,n=cl(Math.floor(u/T),0,3),c=u-n*T,k=(n+(n<3?st(1.5,1.8,c):0))*SB;m.x=A.x;m.z=A.z+k;halt(A.yaw);MT.setProps(H,['mallet']);if(u>=0&&u<T*4-.05){H.act='klopfen';H.actT=u-dt;S.n=n;S.c=c;for(let h=0;h<3;h++)if(c-dt<MT.ZIM.s[h]&&c>=MT.ZIM.s[h]){CHARS.staub(S.x,S.z+NG[n],.08,h?4:2,'saege',OB);if(S.nah)laut(h?'klopf':'tipp',.55)}}else{if(u>=0){S.n=4;S.c=0}H.lookAt=u<0?null:.3*Math.sin((u-T*4)*3)}}
   else{m.x=A.x;m.z=A.z;halt(A.yaw);MT.setProps(H,null);const u=t-.7,D=6.6;if(u>0&&u<D){H.act='saegen';H.actT=u*.55}else H.lookAt=u<0?null:-.25;
    const f=cl(u/D,0,1);S.sage=f;S.hub=u>0&&u<D?Math.sin(u*PI*2*1.15)*Math.min(1,u*2,(D-u)*3):0;const z=Math.floor(u*2.3);if(u>0&&u<D){if(z!==S.zz){S.zz=z;if(S.nah)laut('saege',.4)}if(Math.random()<dt*34)CHARS._tun.kruemel(S.x-.05+Math.random()*.12,OB-DI-.01,S.z+SCHN+(Math.random()-.5)*.05,(Math.random()-.6)*.5,.1,(Math.random()-.5)*.3,.02+Math.random()*.025,TUN._k().farbe(0xf0d08f),.7,0)}
    if(u>=D&&!S.ab){S.ab=.001;if(S.nah)laut('klopf',.5)}if(S.ab)S.ab+=dt}}
  else if(p==='roll'){if(ich){m.moving=false;const k=st(0,.65,t)*(1-st(1.65,2.3,t)),x0=A.x,z0=A.z+3*SB*(1-st(1.65,2.3,t));m.v=t<.65||t>1.65&&t<2.3?.9:0;m.x=mix(x0,S.x+.86,k);m.z=mix(z0,S.z-.1,k);m.tyaw=A.yaw;MT.setProps(H,t<.3||t>2?['mallet']:null)}else{stand(0,PI)}}
  else if(p==='antreten'){MT.setProps(H,null);if(!S.wo[rolle]){const z=S.z+gz;if(S.wo['l'+rolle]===undefined){S.wo['l'+rolle]=1;MT.moverLine(m,gx,z)}if(MT.moverStep(m,dt)||!m.moving){m.moving=false;S.wo[rolle]=1}}if(S.wo[rolle])stand(0,PI)}
  else if(p==='heb'||p==='setz'||p==='pause'){stand(p==='heb'?0:HINTEN,PI);if(p==='pause'){m.tyaw=t>.3&&t<2.9?(ich?-PI/2:PI/2):PI;if(t>.5&&t<2.7)H.act=ich===(t<1.7)?'plaudern':null;H.lookAt=0}}
  else if(p==='heb3'||p==='haus'||p==='schieb'){m.moving=false;MT.setProps(H,null);const q=bund(),v=p==='schieb'?.3*st(.1,.5,t)*(ich?-.4:1):0,g=rund(q,s*GASSE,(ich?-1:1)*GRIFF-v);const d=Math.hypot(g[0]-m.x,g[1]-m.z)/Math.max(.001,dt);if(p==='heb3')halt(PI);else m.v=p==='schieb'?MT.damp(m.v,0,8,dt):Math.min(2.2,d);m.x=g[0];m.z=g[1];if(p!=='heb3'){const y=PI+q.a;m.tyaw=Math.atan2(Math.sin(y),Math.cos(y))}}
  // Am Rahmen: zwischen zwei Nägeln ein kleiner Schritt zur Seite
  else if(p==='gang'||p==='anbau'){const Q=S.zi.R,y0=PI+Q.a,y=Math.atan2(Math.sin(y0),Math.cos(y0)),T=MT.ZIM.T,u=p==='anbau'?t-.35:-1,n=cl(Math.floor(u/T),0,3),c=u-n*T,g=rund(Q,NX[rolle]-NS*(u<0?0:Math.min(2,n)+(n<2?st(1.5,1.8,c):0)),RF);
   if(p==='gang'){if(!S.wo[rolle]){MT.setProps(H,t>.25?['mallet']:null);if(S.wo['l'+rolle]===undefined){S.wo['l'+rolle]=1;(S.leer&&!S.zi.vorn?MT.moverLine:MT.moverGo)(m,g[0],g[1],false);if(!m.moving&&Math.hypot(g[0]-m.x,g[1]-m.z)>.3)MT.moverLine(m,g[0],g[1])}if(MT.moverStep(m,dt)||!m.moving){m.moving=false;S.wo[rolle]=1}}if(S.wo[rolle]){const k=Math.min(1,dt*9);m.x+=(g[0]-m.x)*k;m.z+=(g[1]-m.z)*k;halt(y)}}
   else{m.moving=false;m.x=g[0];m.z=g[1];halt(y);if(u>=0&&u<T*3-.05){H.act='nageln';H.actT=u-dt;S.nn=n;S.nc=c;for(let h=0;h<3;h++)if(c-dt<MT.ZIM.s[h]&&c>=MT.ZIM.s[h]){const w=rund(Q,NX[rolle]-NS*n+.32,RZ+.1);CHARS.staub(w[0],w[1],.08,h?4:2,'saege',RH-.05);if(S.nah&&ich)laut(h?'klopf':'tipp',.55)}}else if(u>=0){S.nn=3;H.lookAt=.35*Math.sin((u-T*3)*3)}}}
  else if(p==='hol'){MT.setProps(H,null);if(!S.wo[rolle]){const z=S.z+HINTEN+gz;if(S.wo['l'+rolle]===undefined){S.wo['l'+rolle]=1;MT.moverLine(m,gx,z)}if(MT.moverStep(m,dt)||!m.moving){m.moving=false;S.wo[rolle]=1}}if(S.wo[rolle])stand(HINTEN,PI)}
  else if(p==='zurueck'){MT.setProps(H,null);if(!S.wo[rolle]){const z=S.z+HINTEN+gz;/* von vorn außen herum, das letzte Stück gerade an den Bock */if(S.wo['l'+rolle]===undefined){S.wo['l'+rolle]=S.zi.vorn?0:1;if(S.zi.vorn&&MT.moverGo(m,S.x+s*1.1,z,false));else MT.moverLine(m,gx,z)}if(MT.moverStep(m,dt)||!m.moving){if(S.wo['l'+rolle]){m.moving=false;S.wo[rolle]=1}else{S.wo['l'+rolle]=1;MT.moverLine(m,gx,z)}}}if(S.wo[rolle])stand(HINTEN,0)}
  else if(p==='trag'||p==='trag2'){m.moving=false;m.tyaw=p==='trag'?PI:0;m.x=gx;const z=S.z+S.bz+gz;m.v=Math.abs(z-m.z)/Math.max(.001,dt);if(m.v>3)m.v=3;m.z=z}
  else if(p==='dreh'||p==='heb2')stand(HINTEN,0);
  else if(p==='setz2')stand(0,0);
  else if(p==='platz'){if(!S.wo[rolle]){if(S.wo['l'+rolle]===undefined){S.wo['l'+rolle]=1;(S.benno?MT.moverLine:MT.moverGo)(m,A.x,A.z,false)}if(MT.moverStep(m,dt)||!m.moving){m.moving=false;S.wo[rolle]=1}}if(S.wo[rolle]){m.x=A.x;m.z=A.z;halt(A.yaw);if(ich)MT.setProps(H,['mallet'])}}}
 // Nach der Haltung: die Hände. Beim Tragen liegt nur die innere Hand am Balken, der Arm hängt fast gerade
 function nach(X,rolle,dt){if(!nimm(X.eigen?1:0))return;const k=kit();if(!k)return;const H=X.H,ich=rolle==='wk',s=ich?1:-1,p=S.ph,t=S.t;
  if(p==='arbeit'){if(ich)return;const w=st(.15,.6,t)*(1-st(ZEIT.arbeit-1.4,ZEIT.arbeit-.9,t));if(w<.01)return;H.grp.updateMatrixWorld(true);const g=saegeLage();k.greif(H,1,g.gx,g.gy,g.gz,w);k.greif(H,-1,S.x-.07,OB+.03,S.z+SCHN-.62,w);return}
  if(p==='roll'){if(!ich)return;const w=st(.5,.72,t)*(1-st(1.5,1.72,t)),a=(S.rol||0)*1.1;if(w<.01)return;H.grp.updateMatrixWorld(true);for(const s of[1,-1])k.greif(H,s,S.x+DI*.5+.02-.05*a,OB-.02-.06*Math.cos(a*2),S.z-.1-s*.24,w);return}
  if(p==='heb3'||p==='haus'||p==='schieb'){const g=p==='heb3'?st(0,.2,t):p==='haus'?1:1-st(.5,.8,t);if(g<.01)return;H.grp.updateMatrixWorld(true);const q=bund(),h=rund(q,s*(.2+DI/2+.02),(ich?-1:1)*GRIFF-.1-(p==='schieb'?.45*st(.1,.5,t):0));k.greif(H,ich?-1:1,h[0],OB-DI*.55+q.h*.09,h[1],g);return}
  const g=p==='heb'||p==='heb2'?st(0,.2,t):p==='trag'||p==='trag2'?1:p==='setz'||p==='setz2'?1-st(.32,.5,t):0;if(g<.01)return;H.grp.updateMatrixWorld(true);const vor=p==='heb2'||p==='trag2'||p==='setz2'?1:-1;
  k.greif(H,ich?(vor<0?-1:1):(vor<0?1:-1),S.x+S.quer+s*(DI/2+.02),OB-DI*.55+S.hoch*.09,S.z+S.bz+(ich?-1:1)*GRIFF+vor*.1,g)}
 // Säge: schräg im Schnitt, der Griff zeigt zu Benno
 function saegeLage(){const f=S.sage||0,a=.36*(1-f*.75),x=S.x-.1+.17*(S.hub||0),y=OB+.02-DI*f,z=S.z+SCHN;return{x,y,z,a,gx:x-.5*Math.cos(a)-.0,gy:y+.5*Math.sin(a)+.07,gz:z}}
 function zeig(){for(let i=0;i<2;i++)if(SS[i]){nimm(i);bild()}}
 function bild(){const k=kit();if(!S||!k)return;const NO=NR*30;const an=S.an&&WORLD.area===S.area&&!(GAME.wartetBau&&GAME.wartetBau(S.id)),s=an?1:0;if(an&&!S.puff){S.puff=1;CHARS.markGrid&&CHARS.markGrid(S.area);for(const z of[0,HINTEN])CHARS.staub(S.x,S.z+z,.7,16,'saege',.3)}
  const gy=WORLD.groundY?0:0,B=(n,i,x,y,z,ry=0,rx=0,rz=0,v=1)=>{const m=k.stell(n,NO+i,S.x+x,y,S.z+z,ry,rx,rz,v*s);m.castShadow=true;return m},p=S.ph,Y=OB-DI/2;
  [.62,-.62,HINTEN+.62,HINTEN-.62].forEach((z,i)=>B('wbock',i,0,0,z));
  // Vorrat und fertige Balken, dazu der, an dem gerade gearbeitet wird
  const fertigK=p==='antreten'||p==='heb'||p==='trag'||p==='setz';
  for(let i=0;i<3;i++){const vorn=i===S.k&&p!=='dreh'&&p!=='pause'&&p!=='setz_',W=vorn&&p==='roll'?(S.rol||0)*PI/2:0;let x=SLOT[i],y=Y,z=HINTEN;if(vorn){x=S.quer;y=Y+S.hoch*.09;z=S.bz;if(p==='heb2'&&S.t<.15)x=SLOT[i]}
   if(BUND[p]&&p!=='zurueck'){/* das Bündel */const q=bund(),sl=-q.s*S.zi.rein,o=rund(q,SLOT[i],sl),v=1-st(.93,1,p==='schieb'?S.t/ZEIT.schieb:0);y=Y+q.h*.09;B('wbalken',i,o[0]-S.x,y,o[1]-S.z,q.a,0,0,v);B('wende',i,0,0,0,0,0,0,0);for(let j=0;j<4;j++){const n=rund(q,SLOT[i],sl+NG[j]);B('wnagel',i*4+j,n[0]-S.x,y+DI/2+.05,n[1]-S.z,0,0,0,v)}continue}
   if(S.leer){B('wbalken',i,0,0,0,0,0,0,0);B('wende',i,0,0,0,0,0,0,0);for(let j=0;j<4;j++)B('wnagel',i*4+j,0,0,0,0,0,0,0);continue}
   B('wbalken',i,x,y,z,0,0,W);const roh=!(S.fertig[i]||vorn&&(fertigK||(p==='arbeit'||p==='roll')&&S.ab));B('wende',i,x,y,z+LG/2-AB/2+.006,0,0,W,roh?1:0);
   for(let j=0;j<4;j++){let v=S.fertig[i]||vorn&&fertigK?1:0,r=.05;if(W||vorn&&p==='roll')v=1-st(.75,1,S.rol||0);if(vorn&&p==='arbeit'){if(j<S.n)v=1;else if(j===S.n&&S.t>.5){const c=S.c||0;v=st(0,.15,c);r=nagel(c)}}B('wnagel',i*4+j,x-Math.sin(W)*(DI/2+r),y+Math.cos(W)*(DI/2+r),z+NG[j],0,0,W,v)}}
  // Das abgesägte Ende fällt herunter und bleibt liegen
  const fall=S.ab?cl(S.ab/.42,0,1):0;if(S.ab&&!S.fiel&&fall>=1){S.fiel=1;S.reste=Math.min(3,S.reste+1);CHARS.staub(S.x+.1,S.z+LG/2+.1,.2,6,'saege',.1);if(S.nah)laut('klopf',.4)}if(!S.ab)S.fiel=0;
  const RO=[[.12,.13,1.2,.9],[-.3,.13,1.08,-1.1],[-.08,.3,1.16,1.5]];B('wende',5,mix(0,.1,fall),mix(Y,.14,fall*fall),mix(LG/2-AB/2,1.2,fall),.9*fall,-.9*Math.sin(fall*PI),0,S.ab&&!S.fiel?1:0);RO.forEach((q,i)=>B('wende',6+i,q[0],q[1],q[2],q[3],0,0,i<S.reste?1:0));
  // Rahmen am Haus mit den Nägeln, die gerade hineingeschlagen werden. Beim nächsten Mal sitzen sie schon und neue kommen dazu
  if(S.zi.ra){const Q=S.zi.R,o=rund(Q,0,RZ);B('wrahmen',0,o[0]-S.x,0,o[1]-S.z,Q.a);['wk','ws'].forEach((r,w)=>{for(let j=0;j<3;j++){let v=0,d=.05;if(p==='anbau'&&(!w||S.benno)){if(j<S.nn)v=1;else if(j===S.nn&&S.t>.35){v=st(0,.15,S.nc||0);d=nagel(S.nc||0)}}else if(p!=='gang'&&S.genagelt&&(!w||S.genagelt>1))v=1;const g=rund(Q,NX[r]-NS*j+.32,RZ+d);B('wnagel',12+w*3+j,g[0]-S.x,RH,g[1]-S.z,0,PI/2,-Q.a,v)}});if(p==='anbau'&&S.nn>2)S.genagelt=Math.max(S.genagelt||0,S.benno?2:1)}
  {const h=CORE.time().h,n=h>=18.5||h<6.5,i=SS.indexOf(S);B('wlampe',0,.72,0,1.3,.3,0,0,n?1:0);if(UFER.an())if(n&&S.an&&(WORLD.area||'hof')===S.area)WORLD.bauLicht(2+i,S.x+.72,.75,S.z+1.45);else WORLD.bauLicht(2+i)}
  B('wmehl',0,.02,.01,SCHN,.4,0,0,S.mehl);
  // Säge: im Schnitt, sonst liegt sie auf dem hinteren Bock neben dem Holz
  {const t=S.t,w=p==='arbeit'&&S.benno?st(.15,.6,t)*(1-st(ZEIT.arbeit-1.4,ZEIT.arbeit-.9,t)):0,g=saegeLage(),r=[-.33,.42,.62];if(w>0){const m=k.stell('wsaege',NO,mix(S.x+r[0],g.x,w),mix(r[1],g.y,w)+.12*Math.sin(w*PI),mix(S.z+r[2],g.z,w),0,0,mix(-PI*.5,-g.a,w),s);m.castShadow=true}else B('wsaege',0,r[0],r[1],r[2],0,0,-PI*.5)}}
 // Angetippt: ein kurzer Satz, sie arbeiten dabei weiter
 const SATZ=[['Hömma, nich so nah anne Säge!','Dat wird wat, wart ma ab.','Vier Nägel, und dat hält hundert Jahre.','Der Benno sägt, und ich pass auf.'],['Moment, ich bin gleich durch.','Riecht gut, so frisches Holz.','Kalle redet, ich säge.','Dat passt auf den Millimeter.']];
 const tipp=i=>{const q=SS[0]||SS[1];if(!q)return;const n=q['s'+i]=((q['s'+i]??Math.floor(Math.random()*4)-1)+1)%4;return GAME.nachbarSagt(i?'geselle':'zimmerer',SATZ[i][n])};
 const nagel=c=>{const N=[.2,.15,.1,.05];let y=N[0];const s=[.42,.9,1.38];for(let i=0;i<3;i++)y=mix(y,N[i+1],st(s[i]-.005,s[i]+.03,c));return y};
 return{_kit:kit,suche,platz,start,takt,nach,zeig,aus,sperrt,verbaut,allein,mitten,ruhe,tipp,da:(i=0)=>SS[i]&&SS[i].id,an:o=>o.id!=='brunnen'&&o.id!=='beet',_s:(i=0)=>SS[i]}})();
