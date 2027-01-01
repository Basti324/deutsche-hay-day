/* ====== BAUSPIEL: FÜR JEDEN BAU EINE EIGENE ANIMATION ======
 Bastian, 31.12.2026: „Überlege und baue für jeden bau wo man die beiden zimmermänner braucht eine passende Animation … achte auf die details dass es ein schönes cozy spiel wird mit viel liebe im Detail“
 Vorher standen Kalle und Benno an jedem Gebäude am selben Bock mit demselben Balken (werkplatz.js, das bleibt für die Einführung und das normale Spiel).
 Jetzt hat jedes Gebäude seine eigene kleine Szene mit eigenem Material, und in jeder passiert einmal etwas Lustiges.
 Eine Szene steht in SZ: feld = Platz, den sie braucht (örtlich: 0/0 = Mitte am Boden, +z zum Betrachter, −z zum Haus), T = Dauer einer Runde,
 spiel(S,a,b,t,E) beschreibt für die Zeit t, wo jeder steht, wie er sich hält und wohin seine Hände greifen (a = Kalle, b = Benno; allein macht der eine die Hauptarbeit, dann ist der andere null), und stellt mit E.t() alle Sachen hin.
 Weil alles aus der Zeit t gerechnet wird, sieht jede Runde gleich sauber aus. chars.js ruft suche(), start(), takt() für die Bewegung, pose() für die Haltung, nach() für die Hände, zeig() und aus() */
const BAUSPIEL=(()=>{const PI=Math.PI,cl=(v,a=0,b=1)=>v<a?a:v>b?b:v,st=(a,b,t)=>{t=cl((t-a)/(b-a));return t*t*(3-2*t)},mix=(a,b,k)=>a+(b-a)*k,sin=Math.sin,cos=Math.cos,berg=(a,b,c,d,t)=>st(a,b,t)*(1-st(c,d,t));
 const laut=(n,v)=>{if(typeof LIFE!=='undefined')LIFE.play(n,v)};
 let S=null,RB=null,K=null;const SS=[null,null];
 /* ---------- Sachen ---------- H = frisches helles Holz, A = altes dunkles Holz */
 const H=[1.24,1.19,1.13],H2=[1.13,1.07,1.0],A=[.95,.8,.66],ROT=[1.25,.4,.2],ROT2=[1.05,.33,.17],EIS=[.72,.76,.82];
 const schal=(b,C,f,g)=>{for(let i=0;i<20;i++){const a=i/20*PI*2;b.blob(.088,C.wh,sin(a)*.235,.012*sin(i*2),cos(a)*.225,1,.92,1,i%5===4?g:f,.1,i,1)}for(let i=0;i<20;i++){const a=(i+.5)/20*PI*2;b.blob(.075,C.wh,sin(a)*.21,.085,cos(a)*.2,1,.85,1,i%5===3?g:f,.1,i+3,1)}for(let i=0;i<7;i++)b.boxC(.15,.052,.05,C.wh,.1+.004*i,-.06-.05*i,.29+.012*i-.0012*i*i,-.12,0,.08,i%3===2?g:f,.018);for(let i=0;i<5;i++)b.cylC(.008,.006,.07,C.wh,.06+.028*i,-.42,.335,0,0,0,5,g)};
 const TEILE={
  /* Bühne: breiter Bretterboden auf vier Pfosten, Oberkante 0. Ursprung Mitte oben */
  buehne:(b,C)=>{const w=2.5,d=1.25,y=.95;for(const x of[-1,1])for(const z of[-1,1]){b.cylC(.07,.08,y,C.wd,x*(w/2-.12),-y/2-.03,z*(d/2-.12),0,0,0,8,H2);b.blob(.14,C.sn,x*(w/2-.12)+.02,-y+.03,z*(d/2-.12)+.02,1.2,.55,1.1,.85,.2,3)}
   for(const z of[-1,1]){b.cylC(.05,.05,w+.14,C.wd,0,-.12,z*(d/2-.12),0,0,PI/2,8,H2);const L=Math.hypot(w-.3,y-.3);b.cylC(.035,.035,L,C.wd,0,-y/2-.05,z*(d/2-.03),0,0,PI/2+Math.atan2(y-.3,w-.3)*z,7,H2)}
   for(const x of[-1,1])for(const z of[-1,1])b.g(new THREE.TorusGeometry(.085,.022,6,12),C.st,x*(w/2-.12),-.13,z*(d/2-.12),0,.4,.3,1,1,1,[1.05,.86,.52]);
   for(let i=0;i<7;i++)b.boxC(w+.05*(i%2),.055,.17,C.wd,.02*(i%3-1),-.028,-d/2+.09+i*(d-.18)/6,0,.004*(i%3-1),0,H.map(v=>v*(1-.04*(i%3))),.012);
   for(let i=0;i<14;i++)b.cylC(.012,.012,.006,C.dk,(i%2?1:-1)*(w/2-.12),.002,-d/2+.09+(i>>1)*(d-.18)/6,0,0,0,6,1.4)},
  tritt:(b,C)=>{for(const s of[-1,1])b.boxC(.05,.12,1.12,C.wd,s*.27,.46,.02,.95,0,0,H2,.012);for(const[y,z]of[[.22,.36],[.48,.14],[.72,-.05]])b.boxC(.56,.045,.24,C.wd,0,y,z,0,0,0,H,.012)},
  /* Dachlatten: schräges Stück Dach, auf das die Ziegel kommen. Ursprung unten Mitte, lehnt nach −z */
  latten:(b,C)=>{for(const x of[-.86,0,.86])b.boxC(.09,1.42,.08,C.wd,x,.62,-.36,-.52,0,0,H2,.012);for(let i=0;i<4;i++){const u=.14+i*.37;b.boxC(1.96,.05,.05,C.wd,0,u*cos(.52)+.02,-u*sin(.52)+.06,-.52,0,0,H,.01)}for(const x of[-.86,.86])b.boxC(.07,1.3,.07,C.wd,x,.55,-.78,0,0,0,H2,.012)},
  ziegel:(b,C)=>{const F=[[-.17,.015,.42],[-.085,-.035,-.18],[.0,-.035,.18],[.085,.02,.62],[.165,.045,-.35]];for(const[x,y,r]of F)b.boxC(.115,.038,.46,C.sn,x,y,0,0,0,r,r>.4?ROT:ROT2,.012);b.boxC(.4,.05,.04,C.sn,0,.0,.235,0,0,0,ROT,.012);b.boxC(.12,.05,.05,C.sn,0,-.06,-.19,0,0,0,ROT2,.012)},
  palette:(b,C)=>{for(let i=0;i<5;i++)b.boxC(.1,.035,.72,C.wd,-.32+i*.16,.115,0,0,0,0,A.map(v=>v*(1.1-.05*(i%2))),.01);for(const z of[-.28,0,.28])b.boxC(.76,.085,.08,C.wd,0,.05,z,0,0,0,A,.01)},
  /* Becher aus Emaille, Butterbrot, Kanne */
  /* Winterschals: dick gestrickt, ein Ende hängt vorn herunter */
  schala:(b,C)=>schal(b,C,[1.25,.3,.24],[1.02,.97,.86]),schalb:(b,C)=>schal(b,C,[.3,.5,.95],[1.02,.97,.86]),
  becher:(b,C)=>{/* blauer Emaillebecher mit weißen Tupfen, groß genug, dass man ihn vom Hof aus sieht */const L=[[0,0],[.088,0],[.096,.014],[.1,.17],[.09,.17],[.084,.02],[0,.017]].map(q=>new THREE.Vector2(...q));b.g(new THREE.LatheGeometry(L,18),C.sl,0,0,0,0,0,0,1,1,1,[.55,.85,1.5]);b.g(new THREE.TorusGeometry(.096,.01,6,20),C.wh,0,.17,0,PI/2,0,0,1,1,1,[1,1,.98]);b.g(new THREE.TorusGeometry(.05,.014,6,14),C.sl,.12,.088,0,0,0,0,1,1.1,1,[.5,.78,1.4]);for(let i=0;i<14;i++)b.orb(.009,C.wh,cos(i*2.4)*.099,.03+.009*i,sin(i*2.4)*.099,1,1,1,1.05,5);b.cyl(.086,.086,.004,C.so,0,.136,0,16,[.62,.42,.3])},
  brot:(b,C)=>{for(const y of[0,.045])b.boxC(.19,.032,.12,C.wd,0,y,0,0,0,0,[1.05,.72,.42],.014);b.boxC(.2,.014,.13,C.gr,0,.024,0,0,.05,0,[1.1,1.25,.7],.005);b.boxC(.19,.012,.125,C.rd,.005,.036,0,0,-.06,0,[1.25,.9,.85],.005)},
  kanne:(b,C)=>{const L=[[0,0],[.13,0],[.145,.02],[.12,.26],[.085,.32],[.085,.34],[0,.35]].map(q=>new THREE.Vector2(...q));b.g(new THREE.LatheGeometry(L,18),C.sl,0,0,0,0,0,0,1,1,1,[.55,.85,1.35]);for(let i=0;i<16;i++)b.orb(.008,C.wh,cos(i*2.4)*.135,.03+.014*i,sin(i*2.4)*.135*(1-.01*i),1,1,1,1.05,5);b.orb(.025,C.dk,0,.37,0,1,1,1,1,8);b.cylC(.02,.03,.17,C.sl,.155,.21,0,0,0,-.75,9,[.55,.85,1.35]);b.g(new THREE.TorusGeometry(.085,.013,6,14,PI),C.dk,-.13,.19,0,0,0,PI/2,1,1,1,1.2)},
  hammer:(b,C)=>{b.cylC(.026,.03,.5,C.wd,0,0,0,0,0,0,8,H2);b.cylC(.085,.085,.27,C.wd,0,.27,0,PI/2,0,0,12,[1.1,.85,.58]);for(const z of[-.1,.1])b.g(new THREE.TorusGeometry(.087,.009,5,16),C.dk,0,.27,z,0,0,0,1,1,1,1.3)},
  eimer:(b,C)=>{const L=[[0,.01],[.13,.01],[.14,.02],[.18,.3],[.168,.3],[.13,.04],[0,.04]].map(q=>new THREE.Vector2(...q));b.g(new THREE.LatheGeometry(L,18),C.sn,0,0,0,0,0,0,1,1,1,EIS);b.g(new THREE.TorusGeometry(.178,.01,6,22),C.sn,0,.3,0,PI/2,0,0,1,1,1,EIS.map(v=>v*1.15));b.g(new THREE.TorusGeometry(.176,.008,5,18,PI),C.dk,0,.3,0,0,.6,0,1,1,1,1.6)},
  brettl:(b,C)=>{b.boxC(1.3,.05,.17,C.wd,0,0,0,0,0,0,H,.012)},
  nagel:(b,C)=>{b.cylC(.03,.024,.22,C.wd,0,-.11,0,0,0,0,8,H2.map(v=>v*.86))},
  krumen:(b,C)=>{for(let i=0;i<14;i++){const q=.08+.3*((i*7)%11)/11;b.boxC(.05,.016,.03,C.wd,cos(i*2.4)*q,.012,sin(i*2.4)*q,0,i,.1,H.map(v=>v*(1-.05*(i%4))),.004)}}};
 function kit(){const k=TUN._k();if(!k.K)return null;RB=k.RB;K=k;if(!RB.wlampe)WPLATZ._kit();if(!RB.bs_becher){const C=k.K.C;for(const n in TEILE)RB['bs_'+n]=b=>TEILE[n](b,C);for(const s in SZ)if(SZ[s].teile)for(const n in SZ[s].teile)RB['bs_'+n]=b=>SZ[s].teile[n](b,C,k.K)}return k}
 /* ---------- Hilfen für die Szenen ---------- */
 const leer=()=>({x:0,z:0,y:0,yaw:0,tp:0,ty:0,tr:0,np:0,ny:0,nr:0,hy:0,hz:0,ll:0,lr:0,la:0,ra:0,kl:0,kr:0,hl:0,hr:0,L:null,R:null,gehn:0,blick:0,schwung:0});
 // In die Hocke: a = 0 … 1. Oberschenkel nach vorn, Schienbein zurück, die Füße bleiben unter der Hüfte
 const hocke=(P,a)=>{const w=a*1.35,e=Math.asin(.185*sin(w)/.255);P.ll=P.lr=w;P.kl=P.kr=w+e;P.hy-=.44-.185*cos(w)-.255*cos(e);P.la=P.ra=.12*a};
 const knien=(P,k)=>{P.ll=P.lr=.12*k;P.kl=P.kr=1.62*k;P.hy-=.225*k;P.la=P.ra=.1*k};
 const sitz=(P,h,k=1)=>{const y=h/1.5+.1-.46;P.hy=mix(P.hy,y,k);P.ll=P.lr=1.42*k;P.kl=P.kr=1.3*k;P.la=P.ra=.06*k};
 // Weg aus Punkten [t,x,z]: weich hin, Blick in Laufrichtung, solange es sich lohnt
 const geh=(P,t,W,yaw)=>{let i=0;while(i<W.length-2&&t>=W[i+1][0])i++;const a=W[i],c=W[i+1],k=cl((t-a[0])/(c[0]-a[0])),d=Math.hypot(c[1]-a[1],c[2]-a[2]),e=k<.15?k*k/(.3*.85):k>.85?1-(1-k)*(1-k)/(.3*.85):(k-.075)/.85;P.x=mix(a[1],c[1],e);P.z=mix(a[2],c[2],e);if(d>.12&&k>0&&k<1){P.gehn=1;P.yaw=Math.atan2(c[1]-a[1],c[2]-a[2])}else if(yaw!=null)P.yaw=yaw;return e};
 const zu=(P,x,z)=>Math.atan2(x-P.x,z-P.z);
 // Punkt vor der Figur: seit = nach rechts (aus Sicht der Figur), vor, hoch
 /* Örtlich ⇄ Welt: Die Szene am Haus dreht sich mit dem Gebäude */
 const nw=(x,z)=>{const c=S.co,s=S.si;return[S.x+x*c+z*s,S.z-x*s+z*c]},no=(X,Z)=>{const x=X-S.x,z=Z-S.z,c=S.co,s=S.si;return[x*c-z*s,x*s+z*c]};
 const vor=(P,seit,v,y)=>[P.x+sin(P.yaw)*v-cos(P.yaw)*seit,y+P.y,P.z+cos(P.yaw)*v+sin(P.yaw)*seit];
 const lin=(p,q,k)=>[mix(p[0],q[0],k),mix(p[1],q[1],k),mix(p[2],q[2],k)];
 const bogen=(p,q,h,k)=>{const r=lin(p,q,k);r[1]+=h*4*k*(1-k);return r};
 // Kopf in der Welt (örtlich): Punkt auf dem Hut
 const _v=new THREE.Vector3();
 const kopf=(X,x=0,y=.47,z=0)=>{const H=X&&X.H;if(!H)return[0,2.2,0];_v.set(x,.38+y,z).applyMatrix4(H.B.head.matrixWorld);const q=no(_v.x,_v.z);return[q[0],_v.y,q[1]]};
 const hand=(X,s)=>{const H=X&&X.H;if(!H)return[0,1,0];ARME.hand(H,s,_v);const q=no(_v.x,_v.z);return[q[0],_v.y,q[1]]};
 // Kaffeepause: a trinkt aus dem Becher, b isst sein Brot. Danach geht es weiter
 function pause(S,a,b,t,E,D=6){const k=berg(0,.5,D-.6,D,t);if(a){const s=berg(1.2,1.7,2.5,3,t)+berg(3.8,4.3,4.9,5.3,t),p=lin(vor(a,.16,.42,1.02),vor(a,.07,.56,1.1),s);/* Er pustet in den heißen Kaffee: Der Becher bleibt frei vor der Brust, unter Bart und Halstuch passt er nicht */a.R=[p[0],p[1],p[2],k];a.np+=.2*s;E.t('becher',0,p[0],p[1]-.05,p[2],a.yaw,-.12*s,0,k);if(t>1&&t<D-1&&Math.random()<E.dt*(s>.5?5:1.5))E.puff(p[0],p[1]+.15,p[2],.15,.9);if(E.bei(1.75)||E.bei(4.35))E.laut('blatt',.3)}
  if(b){const s=berg(.9,1.3,1.7,2.1,t)+berg(2.9,3.3,3.7,4.1,t),q=.12*s,p=vor(b,0,.5+.06*s,1.06+q);/* Das Brot liegt vor beiden Händen, er beugt sich zum Abbeißen hinunter */b.R=[...vor(b,.15,.42,1+q),k];b.L=[...vor(b,-.15,.42,1+q),k];b.np+=.22*s;E.t('brot',0,p[0],p[1],p[2],b.yaw,.35,0,1.25*k*(1-.16*st(1.5,1.6,t)-.16*st(3.5,3.6,t)));b.np+=.05*sin(t*11)*berg(1.9,2.1,2.8,3,t)+.05*sin(t*11)*berg(3.9,4.1,5,5.2,t)}return k}
 // Hammerschlag: 0 = unten, 1 = ausgeholt. T = Abstand der Schläge
 const schlag=(t,T)=>{const c=(t/T)%1;return c<.55?st(0,.55,c):1-Math.pow(cl((c-.55)/.2),2)*(c<.75?1:1)};
 const trifft=(t,dt,T,von,bis)=>{if(t<von||t>bis)return false;const a=Math.floor((t-von)/T-.75),b=Math.floor((t-dt-von)/T-.75);return a>b&&a>=0};
 // Werkzeug springt nicht in die Hand: Es legt den Weg vom Ablegeplatz in einer Viertelsekunde zurück
 const WERKZEUG=new Set(['hammer','schlegel','pinsel','spaten','giess','saege2','kelle','stampfer','zieh','lappen','schaufel']),_o=new THREE.Vector3(),_qa=new THREE.Quaternion();
 const gleit=(k,m)=>{if(!m.position||!S.gl)return;const g=S.gl[k]||(S.gl[k]={p:new THREE.Vector3(),q:new THREE.Quaternion(),o:new THREE.Vector3(),d:1,n:-9});if(!m.isMesh)return;const neu=S.bildnr-g.n>1;if(neu){g.o.set(0,0,0);g.d=1}else if(g.p.distanceTo(m.position)>.3*Math.max(1,(S.dt||0)/.034)){g.o.add(g.p).sub(m.position);g.q0=(g.q0||new THREE.Quaternion()).copy(g.qz||m.quaternion);g.d=0}
  g.p.copy(m.position);g.n=S.bildnr;const z=Math.exp(-(S.dt||0)*10);g.o.multiplyScalar(z);g.d=1-(1-g.d)*z;if(g.d<.995){m.position.add(g.o);if(g.q0)m.quaternion.copy(_qa.copy(g.q0).slerp(m.quaternion,g.d))}g.qz=(g.qz||new THREE.Quaternion()).copy(m.quaternion);m.updateMatrix&&m.updateMatrix()};
 const E={dt:0,bei:t=>S.t0<t&&S.t>=t,laut:(n,v=.5)=>{if(S.nah)laut(n,v)},
  t(n,i,x,y,z,ry=0,rx=0,rz=0,s=1){if(S.wechsel&&S.hd)for(let r=0;r<2;r++)if(S['geht'+r])for(const h of S.hd[r])if(h&&h[3]>.3&&Math.hypot(h[0]-x,h[1]-y,h[2]-z)<.45)return;/* was einer in der Hand hätte, schwebt nicht allein da, solange er noch unterwegs ist */const q=K,k=n+'|'+(S.nr*40+i);S.zeigt.add(k);const w=nw(x,z),m=q.stell('bs_'+n,S.nr*40+i,w[0],y,w[1],ry+S.rot,rx,rz,s*S.auf);m.castShadow=true;if(WERKZEUG.has(n))gleit(k,m);return m},
  staub:(x,z,r=.12,n=5,art='saege',y=.1)=>{const w=nw(x,z);CHARS.staub(w[0],w[1],r,n,art,y)},
  /* helles Wölkchen, wenn eine Runde von vorn beginnt: deckt zu, was zurückspringt */wolke:(x,z,r,y)=>{for(let i=0;i<13;i++){const w=i*2.4,q=Math.sqrt((i+.5)/13);const n=nw(x+Math.cos(w)*q*(r*.95+.1),z+.2+r*.35+.03*i);LIFE.puff(n[0],Math.max(.25,y+Math.sin(w)*q*(.3+r*.3)),n[1],.95+.35*r+.12*(i%3),.62+.05*(i%4),i%3)}},
  puff:(x,y,z,g,d)=>{const w=nw(x,z);LIFE.puff(w[0],y,w[1],g,d,0)},
  krume:(x,y,z,vx,vy,vz,s,f,l=.7,a=0)=>CHARS._tun.kruemel(...(w=>[w[0],y,w[1]])(nw(x,z)),vx*S.co+vz*S.si,vy,vz*S.co-vx*S.si,s,TUN._k().farbe(f),l,a)};
 const STUMM={dt:0,bei:()=>false,laut(){},t(){},staub(){},wolke(){},puff(){},krume(){}};
 const SZ={};
 /*SZENEN-ANFANG*/
 /* Hammer: ziel = Punkt, der getroffen wird, k = 0 unten … 1 ausgeholt. wand: Schlag gegen etwas Senkrechtes */
 const hau=(E,P,z,k,w=1,i=0,wand=0)=>{let s=sin(P.yaw),c=cos(P.yaw);if(wand){const th=mix(0,-1.05,k),h=[z[0]-s*(.14+.16*k),z[1]-.27+.1*k,z[2]-c*(.14+.16*k)];P.R=[...h,w];E.t('hammer',i,h[0],h[1],h[2],P.yaw,th,0,w)}
  else{/* der Stiel kommt schräg von rechts, so bleibt der Hammer neben dem Gesicht */const th=mix(1.52,.25,k),r=.31+.06*k,q=.2*k*w,h=[0,z[1]+.13+.5*k,0],rx=-c*q,rz=s*q,gy=P.yaw+.75;s=sin(gy);c=cos(gy);h[0]=z[0]-s*r+rx;h[2]=z[2]-c*r+rz;P.R=[...h,w];E.t('hammer',i,h[0],h[1],h[2],gy,th,0,w)}P.tp+=.16*(1-k)*w;P.ty+=(-.22*k+.08)*w};
 const _y=new THREE.Vector3(0,1,0),_d=new THREE.Vector3();
 const seil=(E,i,p,q,d=1)=>{const m=E.t('seil',i,(p[0]+q[0])/2,(p[1]+q[1])/2,(p[2]+q[2])/2);if(!m||!m.quaternion)return;_d.set(q[0]-p[0],q[1]-p[1],q[2]-p[2]);const l=_d.length()||.01;m.quaternion.setFromUnitVectors(_y,_d.divideScalar(l));m.scale.set(d*S.auf||.001,l,d*S.auf||.001)};
 Object.assign(TEILE,{seil:(b,C)=>{b.cylC(.022,.022,1,C.st,0,0,0,0,0,0,7,[1.15,.98,.66])},
  haufen:(b,C)=>{for(let i=0;i<3;i++)b.g(new THREE.TorusGeometry(.24-.03*i,.028,7,22),C.st,.01*i,.03+.05*i,0,PI/2,0,i,1,1,1,[1.15-.06*i,.98-.05*i,.66])}});
 /* ---------- KOTTEN: Dachziegel ----------
    Kalle wirft die Ziegel hoch, Benno fängt sie und deckt das neue Stück Dach. Den sechsten verpasst er: Er schaut gerade woanders hin, und der Ziegel landet auf seinem Hut */
 {const BX=.75,BZ=-1.02,BY=.95,D=3,G=2.3,n=8,PZ=BZ-.3,K0=[-1.45,.05],ST=[-.85,.98],T0=i=>i*D+(i>5?G:0),EN=T0(8),
   slot=j=>{const r=j>>2,c=j%4,u=.24+.4*r;return[BX-.66+.44*c,BY+u*cos(.52)+.09,PZ-u*sin(.52)+.12]};
  SZ.ziegel={feld:[-2.35,2.15,-1.85,1.4],T:EN+7.4,T1:n*2.7+7.4,start:[[K0[0],K0[1],.7],[BX,-.1,PI]],lampe:[-2,1.05],
   satz:[['Hömma, Benno, fang!','Ziegel für Ziegel, dann regnet dat nich rein.','Nich träumen da oben!','So’n Dach hält hundert Jahre.'],['Hab ihn!','Von hier oben sieht man den ganzen Hof.','Nicht so doll, Kalle!','Der nächste, bitte.']],
   spiel(S,a,b,t,E,T){E.t('buehne',0,BX,BY,BZ);E.t('latten',0,BX,BY,PZ);E.t('tritt',0,BX+.75,0,BZ+1.02);const solo=!b,sx=solo?BX-1:ST[0],sz=solo?BZ+.2:ST[1],sy=solo?BY:0;if(!solo)E.t('palette',0,sx,0,sz,.3);
    const ende=solo?n*2.7:EN,pa=t>ende,fertig=t>T-.5;let liegt=0;
    const auf=(q,j)=>E.t('ziegel',j,q[0],q[1],q[2],0,PI/2-.52,0),stapel=m=>{for(let j=0;j<8;j++)if(j<m)E.t('ziegel',20+j,sx+(solo?0:(j%2-.5)*.02),sy+(solo?.03:.18)+j*.062,sz,solo?1.57:.3+.06*(j%3-1),0,0)};
    if(solo){// allein: Er steht selbst oben, nimmt vom Stapel und legt
     const i=Math.min(n-1,Math.floor(t/2.7)),u=t-i*2.7,q=slot(i),gx=BX-.5+.22*(i%4);a.y=BY;a.z=BZ+.18;a.x=pa?BX-.15:mix(i?BX-.5+.22*((i-1)%4):BX-.4,gx,st(.9,1.4,u));
     if(!pa){liegt=u>2?i+1:i;const g=berg(.1,.45,.6,.95,u),x0=BX-.45;a.x=mix(mix(i?BX-.5+.22*((i-1)%4):BX-.4,x0,st(0,.3,u)),gx,st(.85,1.4,u));a.gehn=u>.85&&u<1.4||u<.3?1:0;a.yaw=u<.8?-PI/2-.2:PI;hocke(a,.75*g);a.tp+=.5*g;const top=[sx+.05,BY+.1+.062*(n-1-i),sz],br=vor(a,0,.42,.95),h=u<.45?top:u<1.45?lin(top,br,st(.5,.95,u)):lin(br,q,st(1.45,1.95,u)),w=st(.2,.42,u)*(1-st(2.05,2.3,u));if(u>.45&&u<2)E.t('ziegel',19,h[0],h[1],h[2],a.yaw+(u<1.3?0:PI-a.yaw)+0,mix(.3,PI/2-.52,st(1.45,1.9,u)),0);for(const s of[1,-1]){const d=[cos(a.yaw)*.2*s,0,-sin(a.yaw)*.2*s];(s>0?0:0);const p=[h[0]-d[0],h[1],h[2]-d[2],w];if(s>0)a.R=p;else a.L=p}
      a.tp+=.22*berg(1.5,1.9,2.1,2.4,u);if(E.bei(i*2.7+1.98)){E.laut('klopf',.35);E.staub(q[0],q[2]+.1,.1,4,'saege',q[1])}}else liegt=n;
     stapel(n-liegt-(!pa&&u>.45&&u<=2?1:0));if(!fertig)for(let j=0;j<liegt;j++)auf(slot(j),j);
     if(pa){const p=t-ende;a.yaw=mix(PI,0,st(0,.4,p));a.z=BZ+.18+.2*st(.4,.8,p)*(1-st(6,6.5,p));a.gehn=0;sitz(a,.02,berg(.6,1.1,6,6.5,p));pause(S,a,null,p-.8,E,5.6)}
    }else{let i=0;while(i<n-1&&t>=T0(i+1))i++;const u=t-T0(i),gag=i===5,g=gag?G:0,v=gag?Math.max(Math.min(u,2.05),u-g):u,q=slot(i),zb=BZ+.16,fx=BX-.55,pfx=c=>BX-.5+.3*c;
     // Kalle
     a.x=K0[0];a.z=K0[1];const ya=zu(a,ST[0],ST[1]),yw=zu(a,fx,zb);
     if(!pa){const h=berg(0,.4,.5,.85,u);a.yaw=mix(ya,yw,st(.6,1.0,u)*(1-(gag?st(4.2,4.6,u):st(2.05,2.45,u))));hocke(a,.8*h);a.tp+=.55*h;const top=[ST[0]-.05,.24+.062*(n-1-i),ST[1]],br=vor(a,0,.44,.98),tief=vor(a,0,.5,.72),los=vor(a,0,.62,1.5),kal=u<.42?top:u<.95?lin(top,br,st(.45,.9,u)):u<1.2?lin(br,tief,st(.95,1.18,u)):lin(tief,los,st(1.2,1.42,u)),w=st(.15,.38,u)*(1-st(1.42,1.75,u));
      a.tp+=-.16*berg(1.25,1.45,1.7,2,u)+.12*berg(.95,1.15,1.2,1.3,u);a.hy+=-.05*berg(.95,1.15,1.2,1.35,u)+.03*berg(1.3,1.42,1.5,1.7,u);for(const s of[1,-1]){const e=[kal[0]-cos(a.yaw)*.21*s,kal[1],kal[2]+sin(a.yaw)*.21*s,w];if(s>0)a.R=e;else a.L=e}
      // Der Ziegel: in der Hand, in der Luft, bei Benno, auf dem Dach
      const fang=[fx-.36,BY+1.12,zb+.22];let z=null,rx=.2,ry=a.yaw;if(u>.42&&u<1.42){z=kal;rx=mix(.2,.9,st(.95,1.4,u))}
      else if(u>=1.42&&u<2.02){const k=(u-1.42)/.6;z=bogen(los,gag?[S.hutz?S.hutz[0]:fx,S.hutz?S.hutz[1]:BY+2.95,S.hutz?S.hutz[2]:zb]:fang,.55,k);rx=.9+(gag?2*PI-.9:PI*2-.7)*k;ry=yw}
      else if(gag&&u>=2.02&&u<4.3){/* liegt oben auf dem Hut, wippt, rutscht beim Nicken über die Krempe in Bennos Hände */const m=S.hutz=kopf(S.X[1],0,.52,0);z=m;rx=.06*sin(t*6);ry=yw}
      else if(gag)S.hutz=kopf(S.X[1],0,.52,0)
      // Benno
      const w0=i?pfx((i-1)%4):fx;b.y=BY;b.z=zb;const gx=pfx(i%4);
      b.x=v<2.1?mix(w0,fx,st(.05,1.1,v)):mix(fx,gx,st(2.1,2.45,v));b.gehn=(v>.05&&v<1.1&&Math.abs(w0-fx)>.1||v>2.1&&v<2.45&&Math.abs(gx-fx)>.1)?1:0;const yb=zu(b,a.x,a.z);b.yaw=yb+rund(PI-yb)*st(2.08,2.4,v);
      const br2=vor(b,0,mix(gag&&u>=2?.6:.42,.42,st(2.3,2.6,v)),1.1);
      if(gag&&u<4.3){// verträumt: schaut nach rechts, winkt einem Vogel nach
       b.ny=-1*berg(.5,.9,1.95,2.05,u);b.np=-.25*berg(.5,.9,1.95,2.05,u)+.0;const sch=berg(2.0,2.1,3.1,3.4,u);b.hy-=.07*berg(1.98,2.05,2.1,2.3,u);b.np+=.1*berg(2.0,2.08,2.15,2.3,u);b.L=[...vor(b,-.5,.2,1.1+.05*sin(t*9)),sch];b.R=[...vor(b,.5,.2,1.1-.05*sin(t*9)),sch];b.nr=.09*sin(t*6)*sch;
       b.np+=.62*berg(3.2,3.5,3.75,4.1,u);b.tp+=.12*berg(3.2,3.5,3.75,4.1,u);
       if(u>3.0){const w=st(3.0,3.35,u);b.L=[...vor(b,-.22,.6,1.1),w];b.R=[...vor(b,.22,.6,1.1),w]}if(u>3.42){const m=z,vk=vor(b,0,.8,1.9),h=vor(b,0,.6,1.12);z=u<3.62?lin(m,vk,st(3.42,3.62,u)):lin(vk,h,Math.pow(cl((u-3.62)/.22),1.6));rx=mix(rx,.2,st(3.42,3.84,u));ry=mix(yw,b.yaw,st(3.42,3.84,u));if(E.bei(T0(i)+3.84))E.laut('tipp',.5)}
       // Kalle hält sich den Bauch vor Lachen
       const l=berg(2.25,2.5,3.7,4,u);if(l>0){a.L=[...vor(a,-.08,.3,.95),l];a.R=[...vor(a,.1,.32,.88),l];a.tp+=(.22+.05*sin(t*17))*l;a.np-=.2*l;a.hy+=.012*sin(t*17)*l}}
      else{const f=st(1.3,1.65,u)*(gag?0:1);if(v<2.15){b.L=[...vor(b,-.2,.42,1.08+.1*(1-st(1.9,2.1,u))),f];b.R=[...vor(b,.2,.42,1.08+.1*(1-st(1.9,2.1,u))),f];b.hy-=.05*berg(1.95,2.05,2.08,2.2,u);b.np-=.12*berg(1,1.3,1.8,2.1,u)}}
      if(v>=2.02&&(!gag||u>=4.3)){const k=st(2.3,2.65,v),c=v<2.1&&!gag?lin(fang,br2,st(2.02,2.1,v)):br2;if(v<2.68){z=lin(c,q,k);rx=mix(.2,PI/2-.52,k);ry=b.yaw}const w=v<2.75?1:1-st(2.75,2.98,v),m=v<2.68?z:q;b.L=[m[0]-cos(b.yaw)*.2*-1,m[1],m[2]+sin(b.yaw)*.2*-1,w];b.R=[m[0]-cos(b.yaw)*.2,m[1],m[2]+sin(b.yaw)*.2,w];b.tp+=.25*berg(2.3,2.6,2.75,2.95,v);if(v>=2.68)z=null}
      if(z)E.t('ziegel',19,z[0],z[1],z[2],ry,rx,0);liegt=v>=2.68?i+1:i;
      if(E.bei(T0(i)+1.42))E.laut('wisch',.3);if(E.bei(T0(i)+2.02)){E.laut(gag?'klopf':'tipp',.5);if(gag)E.staub(fx,zb,.15,6,'saege',BY+2.9)}if(E.bei(T0(i)+2.68+g)){E.laut('klopf',.35);E.staub(q[0],q[2]+.1,.1,4,'saege',q[1])}
      stapel(n-i-(u>.42?1:0));
     }else{liegt=n;const p=t-ende,fx0=pfx(0);a.x=K0[0];a.z=K0[1];a.yaw=p<6.6?.85:ya;b.y=BY;b.x=mix(mix(pfx(3),BX-.1,st(0,.7,p)),fx0,st(6.8,7.35,p));b.gehn=p<.7||p>6.8?1:0;b.yaw=0;b.z=zb+.24*st(.4,.8,p)*(1-st(6.3,6.8,p));sitz(b,.02,berg(.7,1.2,6.2,6.7,p));const s=berg(1.2,1.5,6,6.3,p);b.ll+=.12*sin(t*3)*s;b.lr-=.12*sin(t*3)*s;a.ny+=.35*berg(1,1.4,3,3.4,p);pause(S,a,b,p-1,E,5.4);
      E.t('kanne',0,ST[0],.2,ST[1],2.4);if(fertig)stapel(n);if(E.bei(T-.5)){E.staub(ST[0],ST[1],.4,10,'saege',.3)}}
     if(!fertig)for(let j=0;j<liegt;j++)auf(slot(j),j)}
    if(E.bei(T-.5-.14))E.wolke(BX,PZ-.2,.7,BY+.5);if(E.bei(T-.5)){E.staub(BX,PZ-.2,.7,16,'saege',BY+.5);E.laut('plopp',.5)}}}}
 /* ---------- gemeinsame Sachen für mehrere Szenen ---------- */
 const LEHM=[1.5,1.12,.72],LEHM2=[1.3,.95,.6];
 Object.assign(TEILE,{
  tisch:(b,C)=>{for(let i=0;i<4;i++)b.boxC(1.9+.04*(i%2),.05,.165,C.wd,.02*(i%3-1),.755,-.255+i*.17,0,0,0,H.map(v=>v*(1-.04*(i%3))),.012);for(const x of[-.66,.66]){b.boxC(.09,.08,.66,C.wd,x,.69,0,0,0,0,H2,.012);for(const s of[-1,1])b.boxC(.07,.72,.07,C.wd,x,.34,s*.2,-s*.24,0,0,H2,.012);b.boxC(.05,.05,.46,C.wd,x,.26,0,0,0,0,H2,.01)}},
  stroh1:(b,C)=>{for(let i=0;i<16;i++)b.boxC(.012,.34,.012,C.st,.05*sin(i*2.4),.0+.02*cos(i*5),.05*cos(i*2.4),.25*cos(i*3),0,.25*sin(i*2.4),[1.1,.9,.5].map(v=>v*(1-.05*(i%4))),.003)},
  strohkorb:(b,C)=>{b.cyl(.3,.23,.26,C.wd,0,0,0,18,[1.12,.9,.62]);for(const[y,r]of[[.05,.245],[.15,.275],[.26,.3]])b.g(new THREE.TorusGeometry(r,.02,6,26),C.wd,0,y,0,PI/2,0,0,1,1,1,[1.0,.76,.5]);b.blob(.26,C.st,0,.26,0,1,.4,1,[.8,.62,.34],.16,2,3);for(let i=0;i<60;i++){const a=i*2.4,q=.25*Math.sqrt((i+.5)/60);b.boxC(.2,.011,.013,C.st,cos(a)*q,.35-q*.35+.02*(i%3),sin(a)*q,.2*sin(i*3),i*1.7,.35*sin(i*5),[[1.1,.88,.5],[.95,.74,.4],[1.2,1,.62]][i%3])}},
  stein:(b,C)=>{b.boxC(.3,.17,.24,C.sn,0,0,0,0,0,0,[1.35,.52,.34],.03)}});
 /* ---------- BACKHAUS: Lehm stampfen ----------
    Kalle mauert den Ofenbogen, Benno stampft in der Wanne den Lehm. Dann steckt er fest, zieht, und sitzt auf einmal mitten drin */
 {const WX=-1.05,WZ=-.3,OX=1.05,OZ=-.72,OY=.44,R=.44,D=2.2,GA=5*D,GE=GA+8.6,ST=[2.0,-1.02],nr=[0,8,1,7,2,6,3,5,4],
   teile={wanne:(b,C)=>{const n=18;for(let i=0;i<n;i++){const a=i/n*PI*2;b.boxC(.29,.4,.055,C.wd,sin(a)*.8,.2,cos(a)*.8,.08*0,a,0,H2.map(v=>v*(1-.07*(i%3))),.012)}b.cyl(.79,.77,.04,C.wd,0,0,0,26,H2);for(const y of[.09,.31])b.g(new THREE.TorusGeometry(.825,.016,6,40),C.dk,0,y,0,PI/2,0,0,1,1,1,1.3)},
    lehm:(b,C)=>{b.blob(.77,C.so,0,.17,0,1,.1,1,LEHM,.12,4,4);for(let i=0;i<9;i++)b.blob(.12+.03*(i%3),C.so,cos(i*2.4)*(.2+.055*i),.2,sin(i*2.4)*(.2+.055*i),1.3,.45,1.1,i%2?LEHM:LEHM2,.14,i,2);for(let i=0;i<34;i++){const a=i*2.4,q=.7*Math.sqrt((i+.5)/34);b.boxC(.17,.01,.012,C.st,cos(a)*q,.245,sin(a)*q,.1*sin(i),i*1.9,.12*sin(i*3),[1.1,.9,.52])}},
    sockel:(b,C)=>{for(let r=0;r<2;r++)for(let i=0;i<4;i++)b.boxC(.36,.2,.62,C.sn,-.6+i*.38+(r?.06:0),.1+r*.2,0,0,0,0,[[.95,.93,.88],[1.05,1.0,.92],[.86,.85,.82]][(i+r)%3],.05);b.boxC(1.62,.05,.7,C.sn,0,.42,0,0,0,0,[1.1,1.06,.98],.02)},
    lehre:(b,C)=>{const g=new THREE.CylinderGeometry(R-.1,R-.1,.34,20,1,false,-PI/2,PI);g.rotateX(PI/2);b.g(g,C.wd,0,0,0,0,0,0,1,1,1,H);b.boxC((R-.1)*2,.03,.34,C.wd,0,.0,0,0,0,0,H2,.01)},
    keil:(b,C)=>{b.boxC(.2,.158,.38,C.sn,0,0,0,0,0,0,[1.32,.5,.33],.022)},fuge:(b,C)=>{b.boxC(.19,.02,.36,C.so,0,0,0,0,0,0,LEHM,.006)},
    klumpen:(b,C)=>{b.blob(.13,C.so,0,0,0,1.2,.8,1,LEHM,.16,3,3)},fleck:(b,C)=>{b.blob(.09,C.so,0,0,0,1.4,.25,1,LEHM2,.2,5,2)}};
  SZ.lehm={teile,feld:[-2.05,2.5,-1.7,.75],T:9*D+8.6+3.4,T1:9*D+3.4,start:[[OX,-1.38,0],[WX,WZ,.3]],lampe:[.25,.5],
   satz:[['Stein auf Stein, un in der Mitte der Schlussstein.','Der Lehm hält die Hitze. Dat wird knusprig!','Immer schön stampfen, Benno!','Dat wird’n Ofen, da backen noch deine Enkel drin.'],['Das schmatzt ja richtig!','Stampfen macht Spaß. Willst du auch mal?','Mehr Stroh, sonst reißt der Lehm.','Hoffentlich bleib ich nicht wieder stecken.']],
   spiel(S,a,b,t,E,T){const solo=!b;E.t('wanne',0,WX,0,WZ);E.t('lehm',0,WX,.012*sin(t*5.7),WZ,.4);E.t('sockel',0,OX,0,OZ);E.t('lehre',0,OX,OY,OZ);
    const ta=solo?t:t<GA?t:t<GE?GA-.001:t-8.6,i=Math.min(8,Math.floor(ta/D)),u=ta-i*D,gag=!solo&&t>=GA&&t<GE,g=t-GA,fertig=ta>=9*D,win=j=>PI-(j+.5)*PI/9,slot=j=>[OX+cos(win(j))*R,OY+sin(win(j))*R+.02,OZ];
    // Kalle: Stein holen, Lehm drunter, setzen, festklopfen
    a.x=OX;a.z=-1.38;const q=slot(nr[i]);let da=i;
    if(!fertig){const h=gag?0:berg(.05,.4,.55,.9,u);a.yaw=gag?0:1.25*berg(0,.3,.65,1.1,u);hocke(a,.85*h);a.tp+=.5*h;const top=[ST[0],.3+.0,ST[1]],br=vor(a,0,.42,1.0),k=gag?br:u<.5?top:u<1.05?lin(top,br,st(.5,.95,u)):lin(br,q,st(1.05,1.5,u)),w=gag?0:st(.2,.42,u)*(1-st(2.0,2.2,u));
     if(u>.45&&!gag){const r=st(1.05,1.5,u)*(win(nr[i])-0);E.t('keil',20,k[0],k[1]+.03*berg(1.5,1.55,1.6,1.66,u)*0,k[2],a.yaw*(1-st(1,1.4,u)),0,mix(0,win(nr[i]),st(1.05,1.5,u)))}
     const kl=u>1.6?.05*Math.max(0,sin((u-1.6)*PI*2/.28)):0;a.R=[k[0]-cos(a.yaw)*.12,k[1]+(u>1.5?.12+kl:0),k[2]+(u>1.5?-.05:sin(a.yaw)*.12),w];a.L=[k[0]+cos(a.yaw)*.12,k[1]+(u>1.5?.02:0),k[2]-sin(a.yaw)*.12-(u>1.5?.06:0),w*(u>1.5?.8:1)];a.tp+=.22*st(1,1.4,u)*(1-st(1.95,2.2,u))*(gag?0:1);
     for(const z of[1.74,2.02])if(!gag&&E.bei((solo||t<GA?0:8.6)+i*D+z)){E.laut('tipp',.5);E.staub(q[0],q[2]+.15,.1,3,'saege',q[1])}
    }else{// Schlussstein: drei kleine Schläge und einmal zufrieden anschauen
     const v=ta-9*D;da=9;if(v<2.1)hau(E,a,[OX-.02,OY+R+.13,OZ],schlag(v-.1,.62)*.55,berg(0,.25,1.95,2.1,v));else{a.L=[...vor(a,-.36,.1,.78),st(2.1,2.4,v)];a.R=[...vor(a,.36,.1,.78),st(2.1,2.4,v)];a.np=.12*sin((v-2.1)*7)}for(let n=0;n<3;n++)if(E.bei(T-3.4+.1+.62*(n+.75))){E.laut('klopf',.4);E.staub(OX,OZ,.12,4,'saege',OY+R+.1)}}
    if(t<T-.35)for(let j=0;j<da;j++){const p=slot(nr[j]);E.t('keil',j,p[0],p[1],p[2],0,0,win(nr[j]));const f=win(nr[j])+PI/18*(nr[j]<4?-1:1);if(nr[j]!==4)E.t('fuge',j,OX+cos(f)*R,OY+sin(f)*R+.02,OZ,0,0,f)}
    const rest=9-da-(!fertig&&!gag&&u>.45?1:0);for(let j=0;j<9;j++)if(j<rest||t>=T-.35)E.t('stein',j,ST[0]+((j%3)-1)*.02+(j%3-1)*.02,.1+(j/3|0)*.18,ST[1]+(j%3-1)*.27,.05*(j%4-1.5));if(E.bei(T-.35-.14))E.wolke(OX,OZ,.6,.7);if(E.bei(T-.35)){E.staub(OX,OZ,.6,14,'saege',.7);E.staub(ST[0],ST[1],.4,10,'saege',.3);E.laut('plopp',.5)}
    if(solo){E.t('brettl',0,WX+.1,.43,WZ,.5);E.t('klumpen',0,WX-.1,.5,WZ+.05);E.t('klumpen',1,WX+.2,.5,WZ-.12);return}
    // Benno
    b.x=WX;b.z=WZ;b.y=.2;b.yaw=.32;
    if(!gag){const f=t*PI*2/1.15,s=sin(f),l=Math.max(0,s),r=Math.max(0,-s);b.ll=.95*l;b.kl=1.25*l;b.lr=.95*r;b.kr=1.25*r;b.tr=.07*s;b.x+=.05*s;b.hy+=.03*Math.abs(cos(f))-.02;b.yaw+=.35*sin(t*.7);b.np=.1*sin(f*2)*.5+.06;const o=.85*st(0,.4,t);b.L=[...vor(b,-.52,.16,1.02+.09*s),o];b.R=[...vor(b,.52,.16,1.02-.09*s),o];
     const n=Math.floor((f-.0)/PI-.9),n0=Math.floor((f-E.dt*PI*2/1.15)/PI-.9);if(n!==n0&&E.dt){E.laut('platsch',.16);for(let z=0;z<3;z++)E.krume(WX+(Math.random()-.5)*.5,.3,WZ+(Math.random()-.5)*.5,(Math.random()-.5)*.8,1.2+Math.random(),(Math.random()-.5)*.8,.03+Math.random()*.03,0xb98a55,.6)}}
    else if(g<2.5){// steckt fest
     const z=st(.2,.7,g),r=z*(.5+.5*sin(g*9)*.25)+.0,zi=.02*sin(g*41)*z;b.lr=.55*z+zi;b.kr=.75*z;b.tp=.5*z+.06*sin(g*4.5);b.hy-=.05*z;b.np=.05;b.tr=-.08*z;const kn=vor(b,.16,.34,.5+.03*sin(g*4.5));b.R=[kn[0]-.08,kn[1],kn[2],z];b.L=[kn[0]+.1,kn[1],kn[2],z];if(E.bei(GA+.8)||E.bei(GA+1.6))E.laut('knarz',.3)}
    else{const p=g-2.5,sitzt=st(.32,.72,p)*(1-st(3.6,4.4,p)),wind=berg(0,.12,.45,.7,p);if(E.bei(GA+2.5))E.laut('plopp',.7);if(E.bei(GA+3.12)){E.laut('platsch',.6);for(let z=0;z<22;z++){const w=z/22*PI*2;E.krume(WX+cos(w)*.35,.35,WZ+sin(w)*.35,cos(w)*(1+Math.random()),1.6+Math.random()*1.4,sin(w)*(1+Math.random()),.035+Math.random()*.04,z%3?0xb98a55:0x9a7043,.9)}}
     b.y=.2+.14*berg(0,.15,.25,.5,p);sitz(b,.13,sitzt);b.kl=.5*sitzt;b.kr=.55*sitzt;b.ll=1.5*sitzt+.2*wind;b.lr=1.42*sitzt+1.1*wind;b.kr+=.6*wind;b.tp=-.25*wind-.05*sitzt+.35*berg(3.5,3.8,4,4.4,p);b.z=WZ-.16*sitzt;
     const arm=vor(b,-.55,.1+.25*sin(p*16),1.35),arr=vor(b,.55,.1-.25*sin(p*16),1.35);b.L=[...arm,wind];b.R=[...arr,wind];
     if(p>.8&&p<2.3){const s=berg(.8,1.1,1.9,2.2,p);b.L=[...vor(b,-.42,.35,.92),s];b.R=[...vor(b,.42,.35,.92),s];b.np=.16*berg(.8,1,1.3,1.5,p);b.nr=.1*berg(1.4,1.6,2,2.2,p)}
     if(p>2.3&&p<4.6){const s=berg(2.7,3.0,4.1,4.5,p);b.L=[-.36,mix(1.0,1.18,st(3.5,4.2,p)),-.13,s];b.ny=.45*s}
     if(p>4.7){const s=berg(4.8,5.0,5.8,6.1,p),w=sin(p*13)*.08;b.L=[...vor(b,-.12,.02,.72+w),s];b.R=[...vor(b,.16,-.02,.72-w),s];b.tr=.05*sin(p*13)*s}}
    if(gag){// Kalle lacht, geht hin und zieht ihn hoch
     const p=g-2.5;if(g<2.5){a.yaw=-.75*st(.3,.7,g);a.L=[...vor(a,-.3,.12,.78),st(.4,.8,g)];a.R=[...vor(a,.3,.12,.78),st(.4,.8,g)]}else{const l=berg(.4,.65,1.15,1.35,p);const V=[OX,-1.38],W=[.35,.05];if(p<1.3){a.yaw=-.8}else if(p<2.75)geh(a,p,[[1.3,...V],[1.85,.1,-1.25],[2.4,.1,-.35],[2.75,...W]]);else if(p<4.5){a.x=W[0];a.z=W[1];a.yaw=-1.8;const s=berg(2.7,3.0,4.1,4.5,p);a.L=[-.34,mix(1.02,1.2,st(3.5,4.2,p)),-.13,s];a.tp=-.16*berg(3.4,3.8,4.1,4.4,p)+.12*berg(2.6,2.9,3.4,3.6,p);a.x+=.1*berg(3.4,3.9,4.2,4.5,p)}else if(p<5.95)geh(a,p,[[4.5,...W],[4.85,.1,-.35],[5.4,.1,-1.25],[5.95,...V]],0);
      a.tp+=(.22+.05*sin(t*17))*l;a.np-=.18*l;a.hy+=.012*sin(t*17)*l;if(l){a.L=[...vor(a,-.08,.3,.95),l];a.R=[...vor(a,.1,.32,.86),l]}}}}}}
 /* ---------- SCHEUNE: der schwere Balken ----------
    Beide ziehen den Balken am Seil hoch. Kalle lässt kurz los, weil seine Nase juckt, und schon hängt Benno in der Luft */
 {const PX=1.15,PZ=-1.0,PY=3.42,KP=[-.72,-.1],BE=[-2.1,.32],HU=1.25,JU=4*HU,JE=JU+4.6,HU2=JE+3*HU,
   teile={galgen:(b,C)=>{for(const x of[-1.05,1.05]){for(const s of[-1,1])b.cylC(.06,.075,3.62,C.wd,x,1.74,s*.34,-s*.19,0,0,9,H2);b.g(new THREE.TorusGeometry(.12,.03,6,14),C.st,x,3.44,0,0,PI/2,0,1,1,1,[1.05,.86,.52]);b.cylC(.035,.035,1.06,C.wd,x,.9,0,PI/2,0,0,7,H2);for(const s of[-1,1])b.blob(.15,C.sn,x,.03,s*.68,1.2,.55,1.1,.85,.2,s+3)}b.cylC(.08,.08,2.7,C.wd,0,3.52,0,0,0,PI/2,10,H);for(const s of[-1,1])b.boxC(.07,.75,.07,C.wd,s*.82,3.22,0,0,0,s*.72,H2,.012);b.boxC(.09,.24,.05,C.dk,0,3.36,0,0,0,0,1.2,.01)},
    rolle:(b,C)=>{b.g(new THREE.TorusGeometry(.13,.035,8,22),C.wd,0,0,0,0,0,0,1,1,1,[1.1,.9,.66]);b.cylC(.12,.12,.045,C.wd,0,0,0,PI/2,0,0,18,H2);b.cylC(.025,.025,.14,C.dk,0,0,0,PI/2,0,0,8,1.3);for(let i=0;i<4;i++)b.boxC(.03,.2,.05,C.wd,0,0,0,0,0,i*PI/4,[.95,.76,.56],.005)},
    balken:(b,C)=>{b.boxC(1.9,.2,.2,C.wd,0,0,0,0,0,0,H,.02);for(const s of[-1,1]){for(const[r,q]of[[.07,.9],[.045,1.1],[.022,.85]])b.cylC(r,r,.006,C.wd,s*(.952+.001*(.07-r)*20),0,0,0,0,PI/2,12,H.map(v=>v*q));b.g(new THREE.TorusGeometry(.155,.018,6,14),C.st,s*.5,0,0,0,PI/2,0,1,1,1,[1.1,.92,.58])}for(const x of[-.72,.1,.75])b.boxC(.09,.012,.1,C.wd2,x,.101,0,0,0,0,[.9,.8,.7],.003)}};
  SZ.seilzug={teile,feld:[-3.05,2.45,-1.75,1.05],T:HU2+4.8,T1:7*HU+4.8,start:[[KP[0],KP[1],1.9],[BE[0],BE[1],1.9]],lampe:[2.1,.7],
   satz:[['Hau ruck! Un noch ma!','Nich loslassen, Benno!','Der Balken kommt ganz nach oben.','Ächz … der is aber auch schwer.'],['Hau ruck!','Kalle, bitte nicht wieder loslassen.','Meine Arme werden immer länger.','Oben ist die Luft ganz gut.']],
   spiel(S,a,b,t,E,T){const solo=!b,nZ=solo?7:7,tz=solo?t:t<JU?t:t<JE?JU:t-(JE-JU),n=Math.min(nZ,Math.floor(tz/HU)),c=cl((tz-n*HU)/HU),zieh=st(.15,.62,c),gag=!solo&&t>=JU&&t<JE,g=t-JU,oben=tz>=nZ*HU,v=oben?tz-nZ*HU:0;
    const ab=oben?st(2.7,4.6,v):0,frei=oben?berg(.9,1.2,2.2,2.5,v):0;let h=.24+(n+(n<nZ?zieh:0))*.29*(1-ab);const luft=gag?berg(.55,1.15,2.6,3.15,g):0;h-=.62*luft;const weg=false;
    E.t('galgen',0,PX,0,PZ);const RW=h/.13;E.t('rolle',0,PX,PY-.2,PZ,0,0,-RW);const sw=.05*sin(t*2.1)+.16*luft*sin(g*5);
    if(!weg){E.t('balken',0,PX+sw*.4,h,PZ,.06*sin(t*1.3),0,.03*sin(t*1.7)+.05*sw);for(const s of[-1,1])seil(E,s+1,[PX+sw*.4+s*.5,h+.13,PZ],[PX+sw*.15,h+.62,PZ],.8);seil(E,3,[PX+sw*.15,h+.62,PZ],[PX+.1,PY-.2,PZ])}
    if(E.bei(T-4.8+1.05))E.laut('klopf',.4);if(E.bei(T-4.8+2.8)||E.bei(T-4.8+3.6))E.laut('knarz',.25);if(E.bei(T-.25-.14)){E.wolke(PX,PZ,.7,.06);E.wolke(PX,PZ,.45,.95)};if(E.bei(T-.25)){E.staub(PX,PZ,.8,12,'krume',.06);E.laut('fall',.35)}
    // Seil und Hände
    const RO=[PX-.13,PY-.16,PZ],A0=[KP[0],KP[1]],zug=(P,X0,Z0,c,k)=>{P.x=X0;P.z=Z0;P.yaw=Math.atan2(PX-X0,PZ-Z0);P.tp=mix(.12,-.3,k);P.hy-=.035+.03*k;P.ll=mix(.35,.5,k);P.lr=mix(-.2,-.05,k);P.kl=.25*k;P.la=P.ra=.1;P.x-=.1*k*sin(P.yaw);P.z-=.1*k*cos(P.yaw)},
      k=oben||gag&&g>.25?0:zieh*(1-st(.72,.98,c));
    const ende=[solo?KP[0]-.95:BE[0]-.62,.08,solo?.35:.62];
    zug(a,...KP,c,k);const gr=(P,d)=>vor(P,0,mix(.62,.34,k)+d,mix(1.42,1.02,k)-d*.35);let ha=gr(a,0),wa=1;
    if(gag){const los=berg(.25,.5,2.2,2.6,g);wa=1-los;a.tp=mix(a.tp,.02,los);a.ll*=1-los;a.lr*=1-los;{const nv=berg(.3,.75,2.35,2.95,g);a.x+=.1*nv;a.z+=.42*nv;a.gehn=g>.3&&g<.75||g>2.35&&g<2.95?1:0}{const dy=berg(1.3,1.7,2.3,2.7,g);a.yaw=mix(a.yaw,-.75,dy)}if(g>.4&&g<1.5){const s=berg(.45,.75,1.2,1.45,g);a.R=[...lin(vor(a,.15,.4,1.1),vor(a,.05,.72,1.32+.03*sin(g*30)),s),1-st(1.2,1.5,g)];a.np=-.1*s;a.L=[...vor(a,-.3,.05,.75),.6*(1-st(1.2,1.5,g))]}else if(g>=1.5&&g<2.6){const s=berg(1.5,1.8,2.1,2.5,g);a.L=[...vor(a,-.4,.4,1.5),s];a.R=[...vor(a,.4,.4,1.5),s];a.hy+=.05*berg(1.55,1.65,1.75,1.9,g)}
     if(E.bei(JU+.55))E.laut('knarz',.4);if(E.bei(JU+3.12)){E.laut('fall',.3);E.staub(BE[0],BE[1],.3,8,'krume',.05)}}
    if(!solo){zug(b,...BE,c,k);let hb=gr(b,0);if(luft>0||gag){// Benno hängt am Seil
      const y=.72*luft;b.y=y;b.x=mix(BE[0],BE[0]+.06,luft);b.tp=mix(b.tp,.05,luft);b.hy=0;const z=sin(g*13)*luft;b.ll=.35*(1-luft)+.65*z;b.lr=-.2*(1-luft)-.65*z;b.kl=.5*luft+.4*Math.max(0,-z);b.kr=.5*luft+.4*Math.max(0,z);b.la=b.ra=.1+.08*luft;b.np=-.25*luft;b.yaw=mix(b.yaw,b.yaw-.5*luft,1);hb=lin(hb,[b.x+.12,y+2.02,b.z-.05],luft)}
     for(const s of[1,-1]){const q=[hb[0]+.0,hb[1]+(s>0?.07:-.07),hb[2],1-frei];if(s>0)b.R=q;else b.L=q}
     if(!oben||v<1.1||v>2.35){if(wa>.5){seil(E,4,RO,ha);seil(E,5,ha,hb);a.R=[ha[0],ha[1]+.07,ha[2],wa];a.L=[ha[0],ha[1]-.07,ha[2],wa]}else{seil(E,4,RO,hb);seil(E,5,hb,hb.map((q,i)=>q+[0,-.01,0][i]))}seil(E,6,hb,[ende[0]+.1,.12,ende[2]])}
     if(gag&&wa<=.5&&!a.R){a.R=null}}
    else{seil(E,4,RO,ha);seil(E,6,ha,[ende[0]+.1,.12,ende[2]]);a.R=[ha[0],ha[1]+.07,ha[2],1];a.L=[ha[0],ha[1]-.07,ha[2],1]}
    if(!oben||v<1.1||v>2.35||solo)E.t('haufen',0,ende[0],0,ende[2],t*0,0,0,.9+.1*(n/nZ));else E.t('haufen',0,ende[0],0,ende[2]);
    if(oben){// geschafft: festmachen, Stirn abwischen, einschlagen
     const f=frei;if(v>=1.1&&v<=2.35){const PF=[PX-1.0,.62,PZ+.12];seil(E,4,RO,PF);for(let j=0;j<3;j++)seil(E,7+j,[PF[0]-.12,.56+.05*j,PF[2]+.02],[PF[0]+.05,.58+.05*j,PF[2]+.04]);seil(E,6,PF,[ende[0]+.1,.12,ende[2]])}a.tp=mix(a.tp,0,f);a.ll*=1-f;a.lr*=1-f;if(b){b.tp=mix(b.tp,0,f);b.ll*=1-f;b.lr*=1-f;if(v>.9&&v<2.3){a.yaw=Math.atan2(BE[0]-KP[0],BE[1]-KP[1]);b.yaw=Math.atan2(KP[0]-BE[0],KP[1]-BE[1]);const M=[(KP[0]+BE[0])/2,1.62,(KP[1]+BE[1])/2],s=berg(1.1,1.5,1.62,2,v);a.R=[M[0]+.05,M[1],M[2]+.02,s];b.R=[M[0]-.05,M[1],M[2],s];a.L=null;b.L=null;if(E.bei(T-4.8+1.5)){E.laut('klopf',.5);E.staub(M[0],M[2],.1,4,'saege',1.6)}}}
     else if(v>.9&&v<2.3){const s=berg(1,1.3,1.9,2.2,v);a.R=[...vor(a,.1,.3,1.72),s];a.L=null;a.yaw=.6}}
    if(!oben&&!gag&&E.bei((solo||t<JU?0:JE-JU)+n*HU+.3))E.laut('knarz',.25)}}}
 const NASS=[.62,.8,1.0],ERDE=[.72,.56,.44],ERDE2=[.58,.45,.36];
 // Werkzeug mit langem Stiel: p = obere Hand, q = Punkt, auf den die Spitze zeigt. Gibt den Punkt der unteren Hand zurück
 const stiel=(E,n,i,p,q,ab=.5,dreh=0,s=1)=>{const m=E.t(n,i,p[0],p[1],p[2],0,0,0,s);_d.set(q[0]-p[0],q[1]-p[1],q[2]-p[2]).normalize();const r=[p[0]+_d.x*ab,p[1]+_d.y*ab,p[2]+_d.z*ab];if(m&&m.quaternion){const qy=new THREE.Quaternion().setFromAxisAngle(_y,dreh);m.quaternion.setFromUnitVectors(_y.clone().negate(),_d).multiply(qy)}return r};
 Object.assign(TEILE,{
  // Ursprung an der oberen Hand, Blatt unten bei −1.05
  spaten:(b,C)=>{b.cylC(.024,.026,.82,C.wd,0,-.38,0,0,0,0,8,H);b.cylC(.022,.022,.2,C.wd,0,.02,0,0,0,PI/2,8,H2);b.boxC(.035,.1,.05,C.wd,0,-.02,0,0,0,0,H2,.01);b.boxC(.23,.3,.022,C.sn,0,-.92,0,0,0,0,EIS,.008);b.boxC(.2,.03,.026,C.sn,0,-1.075,0,0,0,0,EIS.map(v=>v*1.2),.01);b.cylC(.034,.03,.18,C.dk,0,-.74,0,0,0,0,8,1.4)},
  erdhaufen:(b,C)=>{for(const[x,y,z,r]of[[0,.06,0,.3],[.2,.03,.08,.2],[-.19,.03,.06,.21],[.02,.16,-.03,.18]])b.blob(r,C.so,x,y,z,1.15,.62,1.05,y>.1?ERDE:ERDE2,.16,(x*9|0)+4,2);for(let i=0;i<9;i++)b.blob(.035+.012*(i%3),i%3?C.so:C.sn,cos(i*2.4)*(.2+.03*(i%4)),.12-.012*i,sin(i*2.4)*(.2+.03*(i%4)),1,.8,1,i%3?ERDE:[.8,.76,.7],.14,i,1)},
  scholle:(b,C)=>{b.blob(.1,C.so,0,0,0,1.2,.7,1.1,ERDE,.2,3,2);b.boxC(.12,.02,.1,C.gr,.02,.06,0,.1,.3,.1,[.9,1,.8],.006)},
  strahl:(b,C)=>{b.cylC(.022,.03,1,C.gl===0?0:C.wh,0,0,0,0,0,0,8,NASS)},
  tropfen:(b,C)=>{b.orb(.03,C.wh,0,0,0,1,1.3,1,NASS,7)}});
 /* Huhn: dieselbe Form wie im Gehege, einzeln beweglich */
 const HUHN={};
 E.huhn=(i,x,y,z,yaw,o={})=>{const nr=S.nr*4+i;let G=HUHN[nr];if(!G){const g=CHARS._tun.henGeos(),mt=new THREE.MeshLambertMaterial({vertexColors:true}),M=q=>{const m=new THREE.Mesh(q,mt);m.castShadow=true;m.receiveShadow=true;m.raycast=()=>{};return m};G=HUHN[nr]=new THREE.Group();G.k={b:M(g.body),h:M(g.head),l:[M(g.leg),M(g.leg)],w:[M(g.wing),M(g.wing)]};G.add(G.k.b,G.k.h,...G.k.l,...G.k.w);WORLD.scene.add(G)}
  const s=CHARS._tun.CFG.henScale*1.05,q=o.sitz||0;G.visible=S.auf>0;S.huhn=(S.huhn||0)|1<<i;G.position.set(S.x+x,y-.13*q*s,S.z+z);G.rotation.set(0,yaw,o.neig||0);G.scale.setScalar(s*S.auf||.001);
  G.k.h.position.set(0,.42-.2*(o.pick||0)+(o.nick||0),.13+.12*(o.pick||0));G.k.h.rotation.set(1.5*(o.pick||0),o.kopf||0,0,'YXZ');for(const e of[0,1]){const l=G.k.l[e];l.position.set((e?1:-1)*.075,.17,0);l.rotation.x=(o.lauf||0)*sin((o.t||0)*16+e*PI)*.6;l.scale.setScalar(q>.6?.001:1);const w=G.k.w[e];w.position.set((e?1:-1)*.19,.36,0);w.rotation.z=(e?1:-1)*(o.flatter||0)*(.7+.5*sin((o.t||0)*38))}return G};
 STUMM.huhn=()=>{};
 const zaehlHuhn=()=>{for(const k in HUHN){const n=+k>>2,i=+k&3,q=SS[n];if(!q||!(q.huhnDa&1<<i))HUHN[k].visible=false}};
 /* ---------- HÜHNERSTALL: der Nistkasten ----------
    Kalle nagelt, Benno stopft Stroh hinein. Da kommt schon die erste Henne und setzt sich rein, bevor er fertig ist. Zum Dank liegt nachher ein Ei drin */
 {const TX=.12,TZ=-.55,K=[.4,-1.6],B0=[-.95,.1],KO=[-1.55,-.35],F=[TX+.05,.98,TZ+.18],
   teile={nistkasten:(b,C)=>{b.boxC(.78,.04,.56,C.wd,0,.02,0,0,0,0,H2,.01);for(const s of[-1,1])b.boxC(.04,.56,.56,C.wd,s*.37,.29,0,0,0,0,H,.01);b.boxC(.74,.56,.04,C.wd,0,.3,-.26,0,0,0,H2,.01);b.boxC(.78,.15,.04,C.wd,0,.09,.27,0,0,0,H,.01);b.boxC(.9,.045,.74,C.wd,0,.62,.02,.16,0,0,H,.012);for(let i=0;i<3;i++)b.boxC(.9,.02,.02,C.wd,0,.6+.04*i+.0,.33-.25*i,.16,0,0,H2,.004);
      const h=new THREE.Shape();h.moveTo(0,-.05);h.bezierCurveTo(-.12,.05,-.05,.11,0,.05);h.bezierCurveTo(.05,.11,.12,.05,0,-.05);b.g(new THREE.ExtrudeGeometry(h,{depth:.012,bevelEnabled:false}),C.rd,0,.09,.291,0,0,0,.9,.9,1,[1.1,.7,.6])},
    ei:(b,C)=>{const g=new THREE.SphereGeometry(.07,14,10);g.scale(1,1.32,1);b.g(g,C.wh,0,0,0,0,0,0,1,1,1,[1.16,1.13,1.06])},
    nest:(b,C)=>{b.blob(.3,C.st,0,.0,0,1,.3,.75,[.85,.66,.36],.16,2,3);for(let i=0;i<40;i++){const a=i*2.4,q=.28*Math.sqrt((i+.5)/40);b.boxC(.2,.011,.013,C.st,cos(a)*q,.07+.012*(i%3),sin(a)*q*.75,.15*sin(i*3),i*1.7,.3*sin(i*5),[[1.1,.88,.5],[.95,.74,.4],[1.2,1,.62]][i%3])}}},
   weg=t=>{// Henne: [x,y,z,yaw,{…}]
    if(t<6)return[1.75+.12*sin(t*.5),0,.35,-1.9+.3*sin(t*.7),{pick:Math.pow(Math.max(0,sin(t*1.9)),2),t}];
    if(t<7.4){const k=st(6,7.4,t);return[mix(1.75,1.12,k),0,mix(.35,.12,k),-2.3,{lauf:1,t,nick:.02*sin(t*18)}]}
    if(t<8)return[1.12,0,.12,-2.35,{t,kopf:.5*sin((t-7.4)*9),sitz:.35*berg(7.6,7.85,7.9,8,t)}];
    if(t<8.55){const k=(t-8)/.55,p=bogen([1.12,0,.12],[.98,.78,-.38],.42,k);return[...p,-2.0,{t,flatter:1}]}
    if(t<9.2)return[.98,.78,-.38,-1.6-.2*st(8.6,9.1,t),{t,kopf:-.4*sin((t-8.5)*7)}];
    if(t<9.65){const k=(t-9.2)/.45,p=bogen([.98,.78,-.38],[TX,.9,TZ+.02],.2,k);return[...p,mix(-1.8,0,k),{t,flatter:1-k}]}
    if(t<18.6){const w=t-9.65;return[TX,.9+.015*sin(w*2.2),TZ+.02,.0+.12*sin(w*.8),{t,sitz:st(9.7,10.1,t),kopf:t<13.2?.9*sin(w*2.1)*st(9.9,10.4,t):t<14?0:.25*sin(w*.9),pick:.55*berg(11.75,11.88,11.95,12.1,t),neig:.08*sin(t*9)*berg(9.7,9.9,10.8,11.2,t)}]}
    if(t<19)return[TX,.9,TZ+.04,0,{t,sitz:1-st(18.6,18.9,t),flatter:berg(18.7,18.8,18.9,19,t)}];
    if(t<19.55){const k=(t-19)/.55,p=bogen([TX,.9,TZ+.04],[.75,0,.42],.32,k);return[...p,.5,{t,flatter:1}]}
    const k=st(19.6,22.5,t);return[mix(.75,1.75,k),0,mix(.42,.35,k),t<22.5?1.6:mix(1.6,-1.9+.3*sin(26.5*.7),st(22.5,24,t)),{lauf:t<22.4?1:0,t,nick:.02*sin(t*18)*(t<22.4?1:0),pick:t>24?Math.pow(Math.max(0,sin((t-24)*1.9)),2):0}]};
  SZ.nistkasten={teile,feld:[-2.05,2.15,-1.95,.85],T:26.5,T1:26.5,start:[[K[0],K[1],0],[B0[0],B0[1],-1.8]],lampe:[-1.9,.6],
   satz:[['Vier Nägel, und dat Huhn hat’n Zuhause.','Is noch gar nich fertig, du!','Leise, sie sitzt.','Mit Herz drauf, dat muss.'],['Schön weich mit viel Stroh.','Sie hat es eiliger als wir.','Die ist aber zutraulich!','Schau mal, ein Ei!']],
   spiel(S,a,b,t,E,T){const solo=!b;E.t('tisch',0,TX+.32,0,TZ);E.t('nistkasten',0,TX,.78,TZ);const ns=solo?1:st(1.5,5.6,t),neu=t>T-.4;E.t('nest',0,TX,.86,TZ+.02,0,0,0,neu?.45:.45+.55*ns);E.t('strohkorb',0,KO[0],0,KO[1],.4);
    const h=weg(t);E.huhn(0,...h);const da=t>9.2&&t<19;
    if(E.bei(8)||E.bei(9.25)||E.bei(19))E.laut('wisch',.4);if(E.bei(9.7)||E.bei(11.8)||E.bei(16)||E.bei(18.65))E.laut('tuck',.5);if((E.bei(9.7)||E.bei(19.05)))for(let i=0;i<7;i++)E.krume(TX+(Math.random()-.5)*.5,1,TZ+.2,(Math.random()-.5)*.9,.6+Math.random()*.6,.3+Math.random()*.5,.03+Math.random()*.02,i%2?0xfaf6ec:0xe9cf85,1.1);
    // Kalle: vier Nägel ins Dach, dann guckt er, dann klopft er ganz leise weiter
    a.x=K[0];a.z=K[1];const N=j=>[TX-.26+.17*j+.1,1.47,TZ-.05];const T1=1.0;
    const hack=(t0,j0,n,stark)=>{const u=t-t0,j=Math.min(n-1,Math.floor(u/(T1*2.4)));for(let q=0;q<4;q++){const f=q<j0+j?1:q===j0+j?cl((u-j*T1*2.4)/(T1*2)):0;if(q<j0+n&&f>0||q===j0+j)E.t('nagel',q,N(q)[0],N(q)[1]+.1-.085*f,N(q)[2],0,0,0,.8*st(0,.2,u-j*T1*2.4+(q<j0+j?9:0)))}const c=(u-j*T1*2.4),w=berg(-.2,.15,n*T1*2.4-.2,n*T1*2.4+.1,u);if(c<T1*2)hau(E,a,[N(j0+j)[0]-.02,1.5+.1*(1-cl(c/(T1*2))),N(j0+j)[2]],schlag(c,T1)*stark,w);else hau(E,a,[mix(N(j0+j)[0],N(Math.min(3,j0+j+1))[0],st(2,2.4,c)),1.55,N(j0)[2]],.35*stark,w);for(let q=0;q<2;q++)if(E.bei(t0+j*T1*2.4+T1*(q+.75))){E.laut(stark<.5?'tipp':'klopf',stark<.5?.25:.4);E.staub(N(j0+j)[0],N(j0+j)[2],.07,3,'saege',1.5)}a.L=[TX+.3,1.42,TZ-.3,w*.9]};
    if(t<6.9)hack(1.6,0,2,.75);else if(t>13.9&&t<18.9)hack(14,2,2,.3);else{for(let q=0;q<4;q++)if(q<(t>18?4:2)&&!neu)E.t('nagel',q,N(q)[0],N(q)[1]+.015,N(q)[2],0,0,0,.8);E.t('hammer',0,TX+.72,.83,TZ-.2,.6,PI/2,0)}
    if(t>8&&t<14){a.ny=.35*berg(8,8.3,8.9,9.3,t);a.np=.22*berg(9.3,9.7,13.5,13.9,t);const s=berg(9.9,10.3,11.6,11.9,t);a.L=[...vor(a,-.34,.1,.78),s];a.R=[...vor(a,.6,.16,1.72+.03*sin(t*14)),berg(10,10.4,11.3,11.6,t)];const l=berg(12.1,12.3,13.3,13.6,t);if(l){a.L=[...vor(a,-.08,.3,.95),l];a.R=[...vor(a,.1,.32,.86),l];a.tp+=(.2+.05*sin(t*17))*l;a.hy+=.012*sin(t*17)*l}}
    if(t>19.2){a.np=.12*berg(19.5,20,23.5,24,t);a.ny=-.35*berg(20.5,21,24,24.5,t);const s=berg(21.9,22.3,23.6,24,t);a.R=[...vor(a,.44,.42,1.3),s];a.L=[...vor(a,-.34,.1,.78),s]}
    const ei=t>19.05&&!neu;if(solo){if(ei)E.t('ei',0,TX,.98,TZ+.1,0,0,0,st(19,19.1,t)*(1-st(T-1,T-.6,t)));if(t>20&&t<25){a.L=[TX+.06,1.0,TZ+.05,0]}return}
    // Benno: dreimal Stroh holen, dann verscheucht er die Henne nicht, sondern sie ihn
    const G=[-.8,-.1],yk=zu({x:B0[0],z:B0[1]},KO[0],KO[1]),yb=zu({x:G[0],z:G[1]},TX,TZ+.2);b.x=B0[0];b.z=B0[1];b.yaw=yk;
    if(t<6){const D=1.95,i=Math.min(2,Math.floor(t/D)),u=t-i*D;if(u<.65)geh(b,u,[[0,i?G[0]:B0[0],i?G[1]:B0[1]],[.4,...B0]],yk);else if(u<1.15)geh(b,u,[[.75,...B0],[1.15,...G]],yb);else{b.x=G[0];b.z=G[1];b.yaw=yb}const gr=berg(.2,.5,.6,.8,u);b.tp+=.55*gr;hocke(b,.35*gr);const k0=[KO[0]+.08,.42,KO[1]+.1],br=vor(b,0,.4,.95),q=u<.6?k0:u<1.15?lin(k0,br,st(.55,.85,u)):lin(br,F,st(1.15,1.5,u)),w=st(.15,.4,u)*(1-st(1.7,1.9,u));b.R=[q[0],q[1],q[2]+.02,w];b.L=[q[0]-.1,q[1]-.02,q[2]+.06,w*.9];b.tp+=.18*berg(1.15,1.45,1.6,1.9,u);if(u>.5&&u<1.62)for(let z=0;z<3;z++)E.t('stroh1',z,q[0]+.03*(z-1),q[1]+.03,q[2],z,1.3+.2*z,.2*z,1-st(1.5,1.62,u));if(E.bei(i*D+1.5)){E.laut('blatt',.4);E.staub(F[0],F[2]+.1,.1,3,'saege',F[1])}}
    else{geh(b,t,[[6,...G],[6.05,...G]],yb);if(t>7.6&&t<9.2){b.ny=-.5*berg(7.8,8.1,8.9,9.2,t);const s=berg(8.05,8.3,8.9,9.3,t);b.L=[...vor(b,-.42,.2,1.25),s];b.R=[...vor(b,.42,.2,1.25),s];b.x-=.12*berg(8.1,8.4,8.9,9.3,t);b.z+=.1*berg(8.1,8.4,8.9,9.3,t)}
     if(t>9.8&&t<13.6){const s=berg(10,10.4,11.6,11.8,t),w=.1*sin(t*9);b.L=[F[0]-.24,1.12+w,F[2]+.28,s];b.R=[F[0]-.02,1.12-w,F[2]+.3,s];b.tp+=.16*s;if(t>11.6){const z=berg(11.85,12,12.9,13.3,t);b.R=[...vor(b,.18+.05*sin(t*30),.3,1.3),z];b.L=null;b.hy-=.04*berg(11.85,11.95,12.05,12.3,t);b.tp-=.12*z;b.np-=.05*z}}
     if(t>14&&t<18.6){b.np=.14;const s=berg(14.3,14.8,17.8,18.3,t);b.L=[...vor(b,-.12,.26,.98),s];b.R=[...vor(b,.12,.28,1.0),s];b.nr=.09*sin(t*1.7)*s}
     if(t>18.9&&t<19.7){const s=berg(18.95,19.05,19.4,19.7,t);b.L=[...vor(b,-.42,.2,1.25),s];b.R=[...vor(b,.42,.2,1.25),s]}
     if(t>19.9){const e0=[TX,.99,TZ+.12],ob=vor({x:b.x,z:b.z,y:0,yaw:.25},0,.66,1.2),kr=[KO[0]+.05,.42,KO[1]+.05],e=t<21?e0:t<24?lin(e0,ob,st(21,21.7,t)):lin(ob,kr,st(24.4,25.2,t)),w=berg(20.2,20.8,25.3,25.6,t);const zw=t>=21&&t<24.4?berg(21,21.6,24,24.4,t):0;const eg=1+.75*zw;b.R=[e[0]-.01-.07*zw,e[1]-.03-.1*zw,e[2]+.02+.02*zw,w];if(zw)b.L=[e[0]+.08,e[1]-.13,e[2]+.04,zw];b.tp+=.24*berg(20.2,20.7,21,21.4,t);b.np-=.15*berg(21.4,21.8,23.8,24.2,t);if(t>21.6&&t<24)b.yaw=.25;if(t>=24){geh(b,t,[[24,...G],[24.6,...B0]],yk);b.tp+=.4*berg(24.7,25.1,25.4,25.8,t)}if(!neu||t<25.3)E.t('ei',0,e[0],e[1]+.03*zw,e[2]+.04*zw,0,0,.1,eg);if(E.bei(21.6))E.laut('stern',.4)}else if(ei)E.t('ei',0,TX,.99,TZ+.12);
     if(t>26)geh(b,t,[[26,...B0],[26.5,...B0]],yk)}
    if(E.bei(T-.4-.14))E.wolke(TX,TZ,.5,1.1);if(E.bei(T-.4)){E.staub(TX,TZ,.5,12,'saege',1.1);E.laut('plopp',.4)}}}}
 /* ---------- KUHSTALL: der Weidezaun ----------
    Benno hält den Pfosten und mag gar nicht hinsehen. Kalle täuscht einmal an. Dann hängt die Stange, Benno lehnt sich gemütlich drauf, und sie gibt nach */
 {const PX=.15,PZ=-.45,K=[1.42,-.62],B=[-.68,-1.0],LX=-2.05,HB=1.5,F0=6.0,FD=2.6,N=6,t0=i=>.5+i*HB+(i>3?FD:0),E1=t0(N)+.2,
   teile={pfosten:(b,C)=>{b.cylC(.085,.09,1.5,C.wd,0,.75,0,0,0,0,10,H2);b.cone(.09,.07,C.wd,0,1.5,0,10,H);b.g(new THREE.TorusGeometry(.09,.012,6,16),C.dk,0,1.38,0,PI/2,0,0,1,1,1,1.3);for(const y of[.72,1.18])b.boxC(.06,.13,.05,C.wd2,0,y,-.09,0,0,0,[.8,.72,.64],.01)},
    stange:(b,C)=>{b.cylC(.055,.062,2.42,C.wd,0,0,0,0,0,PI/2,9,H);for(const x of[-.6,.2,.8])b.cylC(.025,.02,.05,C.wd2,x,.05,.02,0,0,.3,6,[.9,.8,.7])},
    schlegel:(b,C)=>{b.cylC(.027,.032,.98,C.wd,0,-.42,0,0,0,0,8,H);b.cylC(.135,.135,.36,C.wd,0,-.95,0,PI/2,0,0,14,[1.08,.88,.64]);for(const z of[-.14,.14])b.g(new THREE.TorusGeometry(.137,.013,6,20),C.dk,0,-.95,z,0,0,0,1,1,1,1.3)}};
  SZ.zaun={teile,feld:[-2.6,2.25,-1.55,.75],T:E1+17.6,T1:E1+8,start:[[K[0],K[1],-PI/2],[B[0],B[1],.95]],lampe:[2,.7],
   satz:[['Schön festhalten, Benno!','Da büxt keine Kuh mehr aus.','Ich hab noch nie danebengehauen. Fast nie.','Ein Pfosten noch, dann sitzt dat.'],['Triff bloß den Pfosten!','Ich guck lieber nicht hin.','Die Kühe schauen auch schon.','Hält das wirklich?']],
   spiel(S,a,b,t,E,T){const solo=!b;let i=0;while(i<N-1&&t>=t0(i+1))i++;const u=t-t0(i),schl=t<E1-.1,ant=!solo&&t>=t0(3)+HB&&t<t0(3)+HB+FD,g=t-t0(3)-HB,nh=Math.min(N,Math.max(0,i+(u>.75*HB?1:0)))*(t<.5?0:1),fest=t>=E1-.1?N:nh;
    // alter Zaun links, neuer Pfosten
    const PH=[0,.0];E.t('pfosten',1,LX,-.32,PZ);E.t('pfosten',0,PX,.42-.12*fest-.02*Math.exp(-Math.max(0,u-.75*HB)*8)*(schl?1:0),PZ,.3,0,.02*sin(t*40)*Math.exp(-Math.max(0,u-.75*HB)*6)*(u>.75*HB&&schl?1:0));E.t('erdhaufen',0,PX,-.05,PZ,0,0,0,.35+.5*fest/N);
    E.t('stange',1,(LX+PX)/2-.05,.4,PZ-.12,0,0,.015);
    a.x=K[0];a.z=K[1];a.yaw=-PI/2;const top=1.5+.42-.12*fest;
    if(schl){// ausholen über die Schulter und von oben auf den Pfosten
     let k=ant?mix(0,1,berg(.1,.8,1.0,1.7,g))*1:t<.5?.15:schlag(u,HB);if(ant&&g>1)k=Math.max(k,.12);const hinten=k,p=vor(a,mix(.05,.25,k),mix(.42,.5,k),mix(1.42,1.22,k)),q=lin([PX+.0,top+.13,PZ],vor(a,.85,.3,2.5),st(0,1,k)),r=stiel(E,'schlegel',0,p,q,.34,0);a.R=[...r,1];a.L=[...p,1];a.tp=mix(.26,-.08,k);a.hy+=mix(-.04,.02,k);a.ll=.22;a.lr=-.2;a.la=a.ra=.1;
     if(!ant&&t>.5&&E.bei(t0(i)+.75*HB)){E.laut('klopf',.7);E.laut('fall',.12);E.staub(PX,PZ,.12,5,'saege',top+.05);E.staub(PX,PZ,.25,6,'krume',.05)}
     if(ant&&g>1){const l=berg(1.1,1.4,2.2,2.5,g);a.tp+=(.12+.05*sin(t*17))*l;a.hy+=.014*sin(t*17)*l;a.np-=.12*l}}
    else E.t('schlegel',0,1.85,1.02,-1.0,.4,-.12,0);
    if(!solo&&schl){b.x=B[0];b.z=B[1];b.yaw=.95;const z=u>.75*HB&&!ant?Math.exp(-(u-.75*HB)*7):0,ds=ant?berg(.1,.5,1.2,1.5,g):berg(.25,.7,.95,1.4,u);b.R=[PX-.07,1.06+.03*sin(t*60)*z,PZ+.07,1];b.L=[PX-.07,.82+.03*sin(t*60)*z,PZ-.02,1];b.tp=.03;b.ny=-.95*ds;b.np=.22*ds;b.nr=.1*ds;b.hy-=.05*ds+.05*z;b.ll=.2;b.lr=-.16;b.la=b.ra=.08;b.x+=.015*sin(t*70)*z;if(ant&&g>1.4){b.ny=.1;b.np=-.08;b.tr=.0}}
    const ha=1.18-.3,YS=1.21-.32;
    if(!schl){const v=t-E1;
     const ZH=PZ-.15,ZU=PZ-.3,HZ=-.98,lx=LX+.1,rx=PX-.02,m=(LX+PX)/2;
     if(solo){// allein: Stange aufheben, einhängen, festnageln
      const p1=st(1.2,2.1,v),y=mix(.06,YS,p1),z=mix(ZU,ZH,p1);if(v<7.3)E.t('stange',0,m,y,z);const w=berg(.9,1.2,2.3,2.6,v),bu=berg(.8,1.15,1.25,1.8,v);if(v<.8)geh(a,v,[[0,...K],[.8,m,HZ]],0);else if(v<2.6){a.x=m;a.z=HZ;a.yaw=0}else if(v<3.2)geh(a,v,[[2.6,m,HZ],[3.2,rx-.12,HZ]],0);else if(v<6.8){a.x=rx-.12;a.z=HZ;a.yaw=0}else geh(a,v,[[6.8,rx-.12,HZ],[7.6,...K]],-PI/2);hocke(a,.8*bu);a.tp+=.5*bu;
      if(w){a.R=[m-.32,y,z-.03,w];a.L=[m+.32,y,z-.03,w]}if(v>3&&v<6.9)hau(E,a,[rx-.02,YS,PZ-.24],schlag(v-3.2,.85)*.7,berg(3,3.3,6.5,6.8,v),0,1);for(let n=0;n<4;n++)if(E.bei(E1+3.2+.85*(n+.75))){E.laut('klopf',.45);E.staub(rx,PZ-.2,.08,3,'saege',YS)}}
     else{// beide stehen hinter dem Zaun und schauen zu uns. Einhängen 0–3 · gemütlich anlehnen 3,4–5 · es kracht · 8–10 wieder rauf, Kalle nagelt
      const kr=st(5.0,5.22,v)*(1-st(8.6,9.4,v)),p1=st(1.4,2.4,v),bg=berg(3.8,4.2,4.9,5,v)*.045,yr=mix(.06,YS,p1)-bg*.4,yl=mix(.06,YS,p1)-bg,z0=mix(ZU,ZH,p1),y1=mix(yl,.07,kr),z1=mix(z0,PZ-.2,kr),auf_=x=>mix(y1,yr,cl((x-lx)/(rx-lx)));
      if(v<17)E.t('stange',0,(lx+rx)/2,(y1+yr)/2,(z1+z0)/2,0,0,Math.atan2(yr-y1,rx-lx));
      const SA=[rx-.1,HZ],SB=[lx+.46,HZ],w=berg(.95,1.2,2.4,2.8,v),bu=berg(.8,1.15,1.3,1.8,v),halt=(P,x,w)=>{P.R=[x-.2,auf_(x-.2)+.02,z1-.05,w];P.L=[x+.2,auf_(x+.2)+.02,z1-.05,w]};
      if(v<1.05)geh(a,v,[[0,...K],[.2,...K],[1.05,...SA]],0);else if(v<9.4){a.x=SA[0];a.z=SA[1];a.yaw=v>2.9&&v<8.2?-PI/2+.55:0}
      if(v<3){hocke(a,.8*bu);a.tp+=.5*bu;halt(a,SA[0],w)}
      if(v<1)geh(b,v,[[0,...B],[.8,...SB]],0);else if(v<9.3){b.x=SB[0];b.z=SB[1];b.yaw=0}
      if(v<3){hocke(b,.8*bu);b.tp+=.5*bu;halt(b,SB[0],w)}
      else if(v<8){const le=berg(3.3,3.9,5.0,5.15,v),f=st(5.0,5.22,v)*(1-st(6.5,7.4,v));b.tp+=.34*le;b.np+=-.2*le+.1*berg(4.1,4.4,4.6,4.9,v);b.nr=.12*le;b.ll=-.05*le;b.lr=.35*le;b.kr=.5*le;b.z+=.02*le;hocke(b,1*f);b.tp+=.5*f;b.np+=-.3*berg(5.6,5.9,6.4,6.8,v);b.ny=.35*berg(5.7,5.95,6.2,6.5,v)-.0;
       const h=st(3.2,3.7,v)*(1-st(5.35,5.6,v));if(h){b.R=[SB[0]-.12,auf_(SB[0]-.12)+.09,z1-.03,h];b.L=[SB[0]+.16,auf_(SB[0]+.16)+.09,z1-.03,h]}
       const n=berg(7.0,7.2,7.8,8.05,v);if(n){b.R=[...vor(b,.05+.03*sin(v*18),.36,1.42),n];b.L=null;b.np=.05*n}
       if(E.bei(E1+4.98))E.laut('bruch',.5);if(E.bei(E1+5.2)){E.laut('fall',.5);E.staub(lx+.1,PZ-.2,.35,12,'krume',.08)}
       const l=berg(5.6,5.9,7.4,7.8,v);if(l){a.L=[...vor(a,-.08,.3,.95),l];a.R=[...vor(a,.1,.32,.86),l];a.tp+=(.22+.05*sin(t*17))*l;a.hy+=.012*sin(t*17)*l}}
      if(v>=8&&v<13.4){// Benno hebt sie wieder hoch und nagelt sein Ende selber fest, Kalle hält gegen
       const w=berg(8.2,8.6,9.5,9.8,v),bu=berg(8.1,8.5,8.7,9.3,v);if(v>=9.3){b.x=mix(SB[0],lx+.3,st(9.6,10,v));b.z=HZ;b.yaw=0}hocke(b,.8*bu);b.tp+=.5*bu;if(v<9.8)halt(b,b.x,w);else hau(E,b,[lx+.06,YS,PZ-.24],schlag(v-10.2,.85)*.7,berg(10,10.3,12.7,13,v),0,1);
       const k=berg(8.8,9.3,12.9,13.3,v);a.R=[SA[0]-.2,YS+.03,ZH-.05,k];a.L=[SA[0]+.16,YS+.03,ZH-.05,k];a.tp+=.1*k;a.ny=-.45*berg(9.6,10,12.6,13,v);for(let n=0;n<3;n++)if(E.bei(E1+10.2+.85*(n+.75))){E.laut('klopf',.45);E.staub(lx+.06,PZ-.2,.08,3,'saege',YS)}}
      if(v>=9.4&&v<13.6){a.x=SA[0];a.z=HZ;a.yaw=0}
      if(v>=13.6){if(v<14.4)geh(a,v,[[13.6,...SA],[14.4,...K]],-.4);else a.yaw=-.5}
      if(v>=13.4){if(v<14.4)geh(b,v,[[13.4,lx+.3,HZ],[14.4,...B]],.5);else{b.x=B[0];b.z=B[1];b.yaw=.5}
       const f=berg(14.9,15.3,16.4,16.9,v);if(v>14.6){a.R=[...vor(a,.34,.3,1.42),f];b.L=[...vor(b,-.34,.1,.8),f];b.R=[...vor(b,.34,.1,.8),f]}if(v>17){b.yaw=.95;a.yaw=-PI/2}}}
     if(E.bei(T-.7-.14))E.wolke(PX,PZ,.5,.1);if(E.bei(T-.7)){E.staub(PX,PZ,.5,14,'krume',.1);E.staub(-.8,PZ,.8,14,'saege',.8);E.laut('plopp',.5)}
     if(t>T-.7){/* der nächste Pfosten steht schon bereit */E.t('pfosten',0,PX,.42,PZ,.3);E.t('stange',0,(LX+PX)/2,.06,PZ-.3,0,0,0)}}
    else E.t('stange',0,(LX+PX)/2,.06,PZ-.3)}}}
 const BORKE=[.6,.5,.42];
 const ROSA=[1.25,.86,.82],FARBE=[.2,.56,.24];
 Object.assign(TEILE,{
  pinsel:(b,C)=>{b.cylC(.014,.018,.2,C.wd,0,.02,0,0,0,0,8,H);b.cylC(.03,.028,.05,C.sn,0,-.1,0,0,0,0,9,EIS);b.boxC(.055,.1,.03,C.st,0,-.165,0,0,0,0,[.9,.74,.5],.01)},
  topf:(b,C)=>{b.cyl(.11,.095,.17,C.sn,0,.085,0,16,EIS);b.cyl(.098,.098,.01,C.wh,0,.165,0,16,[.96,.94,.88]);b.g(new THREE.TorusGeometry(.11,.008,5,18,PI),C.dk,0,.16,0,0,0,0,1,1,1,1.4);b.boxC(.03,.07,.008,C.wh,.04,.12,.105,0,0,.1,[.96,.94,.88],.003)},
  kelle:(b,C)=>{b.cylC(.018,.021,.14,C.wd,0,.02,0,0,0,0,8,H);b.cylC(.008,.008,.08,C.dk,0,-.08,.01,.2,0,0,5,1.6);b.boxC(.11,.012,.17,C.sn,0,-.12,.07,0,0,0,EIS,.005)},
  sack:(b,C)=>{b.g(new THREE.SphereGeometry(.24,14,12),C.wh,0,.26,0,0,0,0,1,1.25,.8,[.82,.7,.52]);b.blob(.07,C.wh,0,.56,0,1.5,.6,1,[.88,.76,.58],.1,2,2);b.g(new THREE.TorusGeometry(.07,.014,6,14),C.st,0,.5,0,PI/2,0,0,1,1,1,[.9,.7,.42]);b.boxC(.2,.13,.01,C.wh,0,.28,.193,0,0,0,[1,.96,.86],.004)}});
 /* ---------- SCHWEINESTALL: der Futtertrog ----------
    Kalle baut den Trog, Benno streicht ihn an. Ein Ferkel schleicht sich an, klaut den Pinsel und haut damit ab */
 {const TX=.2,TZ=-.5,K=[1.56,-.36],B0=[-.98,-.5],PO=[-1.62,-.18],FS=1.12,
   teile={trog:(b,C)=>{for(const s of[-1,1]){b.boxC(1.5,.05,.36,C.wd,0,.32,s*.15,s*1.0,0,0,s>0?H:H2,.014);b.boxC(.05,.36,.62,C.wd,s*.74,.3,0,0,0,0,H2,.02);b.boxC(.3,.07,.08,C.wd,s*.6,.05,0,0,PI/2,0,H2,.014);b.boxC(.62,.08,.09,C.wd,s*.58,.05,0,0,PI/2,0,H,.014)}b.boxC(1.44,.04,.14,C.wd,0,.17,0,0,0,0,H2,.01)},
    streich:(b,C)=>{b.boxC(1,.05,.37,C.wh,0,.32,.156,1.0,0,0,FARBE,.012)},
    ferkel:(b,C)=>{b.orb(.25,C.wh,0,.31,0,.9,.88,1.25,ROSA,18);b.orb(.185,C.wh,0,.42,.31,1,.95,.95,ROSA,16);b.cylC(.075,.08,.09,C.wh,0,.38,.49,PI/2,0,0,14,[1.15,.68,.66]);for(const s of[-1,1]){b.orb(.016,C.dk,s*.027,.385,.538,1,1,.5,1,7);b.orb(.024,C.dk,s*.085,.47,.465,1,1.1,.7,.5,9);b.orb(.008,C.wh,s*.079,.48,.486,1,1,1,1.3,6);b.g(new THREE.ConeGeometry(.07,.13,8),C.wh,s*.125,.585,.27,.5,s*.4,-s*.4,1,1,.45,[1.1,.7,.68]);for(const z of[-.17,.17]){b.cylC(.052,.045,.18,C.wh,s*.12,.1,z,0,0,0,10,ROSA);b.cylC(.047,.05,.04,C.dk,s*.12,.02,z,0,0,0,10,2.2)}b.orb(.03,C.wh,s*.13,.385,.42,1.2,.8,.5,[1.3,.62,.62],8)}b.g(new THREE.TorusGeometry(.045,.015,6,14,5),C.wh,0,.38,-.33,0,PI/2,0,1,1,1,[1.12,.72,.7]);b.blob(.09,C.so,.17,.34,-.08,.35,1,1.2,ERDE,.12,2,2)}},
   LP=[[0,-2.62,.42],[8.5,-2.62,.42],[10.4,-2.2,.02],[11.25,-2.2,.02],[11.45,-2.1,-.05],[11.7,-2.12,.0],[12.5,-1.3,.8],[13.6,-.5,1.05],[14.6,.25,.95],[18.3,.25,.95],[19.4,.05,1.25],[21,-1.3,1.12],[22,-2.62,.42]],
   F=t=>{for(let i=1;i<LP.length;i++)if(t<LP[i][0]){const A=LP[i-1],B=LP[i],d=[B[1]-A[1],B[2]-A[2]],l=Math.hypot(...d),k=(t-A[0])/(B[0]-A[0]),v=l/(B[0]-A[0]);return[A[1]+d[0]*k,A[2]+d[1]*k,l>.13?Math.atan2(d[0],d[1]):t<9?1.7:t<13?1.85:1.5,l>.13?v>.7?2:1:0]}return[-2.62,.42,1.7,0]};
  SZ.trog={teile,feld:[-2.95,2.25,-1.35,1.3],T:25,T1:25,start:[[K[0],K[1],-PI/2],[B0[0],B0[1],PI/2]],lampe:[2,.5],
   satz:[['Dat wird’n Trog für richtig kleine Ferkel.','Grün? Den Schweinen is dat wurscht.','Haltet dat Ferkel!','Stabil muss er sein. Die schubsen.'],['Schön grün, das passt zum Hof.','He! Mein Pinsel!','Irgendwer guckt mir auf den Pinsel …','Das kitzelt gleich an der Nase.']],
   spiel(S,a,b,t,E,T){const solo=!b,neu=t>T-.4;E.t('trog',0,TX,0,TZ);const fa=solo?cl((t-12.9)/4.6):t<9.4?cl((t-1.3)/8)*.56:t<19.6?.56:mix(.56,1,st(19.8,23.4,t)),YS=.41,ZS=TZ+.2;
    if(!neu&&fa>.01){const m=E.t('streich',0,solo?TX+.71-1.42*fa/2:TX-.71+1.42*fa/2,0,TZ);if(m&&m.scale)m.scale.x*=1.42*fa}
    // Kalle nagelt an der rechten Stirnseite
    a.x=K[0];a.z=K[1];a.yaw=-PI/2+.18;const N=[TX+.72,.5,TZ+.06],jagt=!solo&&t>11.3&&t<18.6;
    {const A=t<11.3||solo&&t<11.6?0:18.9+(solo?.4:0),Z=A?22:11,w=jagt?0:berg(A+.3,A+.7,Z-.3,Z+.1,t);if(w>0){const c=1.05,k=(t-A)%c;hocke(a,.75*w);a.tp+=.1*w;hau(E,a,[N[0],N[1]+.03,N[2]],schlag(k,c)*.6,w);a.L=[N[0]-.05,.56,TZ+.24,w*.9];if(w>.6&&E.bei(A+c*Math.floor((t-A)/c)+.79)){E.laut('klopf',.4);E.staub(N[0],N[2],.07,3,'saege',.55)}}else E.t('hammer',0,TX+.9,.06,TZ-.42,.6,PI/2,0);E.t('nagel',0,N[0],.53+.05*(1-cl((t%19)/10)),N[2],0,0,0,.8)}
    if(solo){/* allein: er holt sich den Pinsel und streicht den Trog selbst an, von hinten über die Kante */
     const PK=[1.28,-.98],HZ=-1.13,wo=t<14.5?.98:t<16.1?.46:-.06,wp=t<14.5?.98:t<16.1?mix(.98,.46,st(14.5,14.85,t)):mix(.46,-.06,st(16.1,16.45,t)),px=TX+.71-1.42*Math.max(.04,Math.min(.97,fa)),PT=[PK[0]+.02,.215,PK[1]];E.t('topf',0,PK[0],0,PK[1]);
     if(t>11.4&&t<19.2){if(t<12.2)geh(a,t,[[11.4,...K],[12.2,.98,HZ]],.5);else if(t<17.8){a.x=wp;a.z=HZ;a.yaw=.5*(1-st(12.7,12.9,t));a.gehn=Math.abs(wp-wo)>.02&&(t>14.5&&t<14.85||t>16.1&&t<16.45)?1:0}else geh(a,t,[[17.8,-.06,HZ],[18.7,.95,HZ],[18.75,.95,HZ],[19.2,...K]],-PI/2+.18);
      const k=berg(12.2,12.45,17.5,17.8,t);hocke(a,.5*k);a.tp=.26*k;const hp=lin(vor(a,.2,.32,1.05),[px,YS+.2+.06*sin(t*7),ZS+.05],st(12.65,12.95,t)*(1-st(17.5,17.8,t))),h=t<12.7?lin(PT,vor(a,.2,.32,1.05),st(12.45,12.7,t)):t>18.35?lin(vor(a,.2,.32,1.05),PT,st(18.35,18.65,t)):hp,w=berg(12.2,12.4,18.6,18.9,t);a.R=[h[0],h[1]+.02,h[2]-.02,w];a.L=[...vor(a,-.34,.1,.8),berg(17.8,18,18.3,18.6,t)];
      if(t>12.45&&t<18.65)E.t('pinsel',0,...h,a.yaw,mix(PI/2,mix(.6,-.35,st(12.65,12.95,t)*(1-st(17.5,17.8,t))),st(12.45,12.7,t)*(1-st(18.35,18.65,t))),0);else E.t('pinsel',0,...PT,.5,PI/2,0)}else E.t('pinsel',0,...PT,.5,PI/2,0);return}
    const fk=F(t),lauf=fk[3],hop=lauf?Math.abs(sin(t*(lauf>1?13:8)))*(lauf>1?.07:.025):0,hat=t>11.45&&t<17.1;
    E.t('ferkel',0,fk[0],hop,fk[1],fk[2],lauf>1?.12*sin(t*13):.22*berg(10.6,10.9,11.1,11.25,t),lauf?.06*sin(t*(lauf>1?6.5:4)):.03*sin(t*2),FS);
    if(E.bei(8.7)||E.bei(16)||E.bei(21.9))E.laut('grunz',.35);if(E.bei(11.45)||E.bei(13))E.laut('quiek',.4);if(lauf>1&&E.bei(11.7+.4*Math.floor((t-11.7)/.4)))E.staub(fk[0],fk[1],.12,2,'krume',.03);
    const sc=[fk[0]+sin(fk[2])*.6,hop+.4,fk[1]+cos(fk[2])*.6];E.t('topf',0,PO[0],0,PO[1]);const PT=[PO[0]+.02,.215,PO[1]],pin=(h,yaw,k)=>E.t('pinsel',0,h[0],h[1],h[2],yaw,k,0);
    // Benno steht links am Trog, man sieht ihn von der Seite. Eintunken: Er dreht sich über vorn zum Topf
    if(t<11.45){const D=2.4,u=t%D,tu=t>8.6?0:t<.2?0:berg(0,.4,.6,1,u),px=TX-.68+1.42*Math.max(.02,fa);b.x=mix(Math.min(-.66,px-.62),B0[0],tu);b.z=B0[1]+.06;b.yaw=mix(PI/2,-1.0,tu);b.gehn=u>.05&&u<1&&t<8.6&&fa>.25?1:0;hocke(b,.7);b.tp+=.1;
     if(t<9.3){const h=lin([px,YS+.2+.06*sin(t*7),ZS+.06],[PO[0]+.03,.37,PO[1]],tu),w=st(0,.3,t);b.R=null;b[tu>.5?'R':'R']=[h[0],h[1]+.03,h[2],w];pin(h,mix(PI,-1,tu),mix(.55,0,tu));b.L=[TX-.72,.52,TZ-.1,w*(1-tu)*.8]}
     else{pin(PT,.5,PI/2);b.x=B0[0]+.05;const s=berg(9.5,9.9,11.1,11.45,t);b.yaw=mix(PI/2,.5,s);b.tp-=.5*s;b.hy+=.11*s;b.L=[...vor(b,-.3,-.08,.75),s];b.R=[...vor(b,.3,-.08,.75),s];b.np-=.1*s}}
    else{if(hat)pin(t<11.5?PT:sc,fk[2]+PI/2,PI/2);const V=[B0[0]+.05,B0[1]+.06];
     if(t<12.5){b.x=V[0];b.z=V[1];b.yaw=-.7;const s=berg(11.65,11.8,12.2,12.5,t);b.L=[...vor(b,-.45,.25,1.5),s];b.R=[...vor(b,.45,.25,1.5),s];b.hy+=.06*berg(11.65,11.73,11.8,11.95,t)}
     else if(t<15.4){geh(b,t,[[12.5,...V],[13.2,-1.3,.35],[14.3,-1.0,.92],[15.4,-.63,.95]],PI/2);const s=berg(12.7,13,14.9,15.3,t);b.tp+=.2*s;b.R=[...vor(b,.2,.62,1.0+.06*sin(t*15)),s];b.L=[...vor(b,-.3,.4,1.15-.06*sin(t*15)),s*.8]}
     else if(t<18.6){b.x=-.63;b.z=.95;b.yaw=PI/2-.12;const h=berg(15.4,15.8,17.5,18.1,t);hocke(b,.62*h);b.tp+=.3*h;const g=berg(16.7,16.95,17.1,17.2,t),p=lin(sc,vor(b,.2,.32,1.05),st(17.1,17.6,t));
      const x=fk[0]-.12+.05*sin(t*7);b.R=t>16.6?[p[0],p[1],p[2]-.03,st(16.7,17,t)]:null;b.L=[x,.66,fk[1]-.02,berg(15.8,16.1,17.2,17.5,t)];if(!b.R)b.R=[x-.16,.63,fk[1]+.1,berg(15.8,16.1,16.5,16.7,t)];if(t>=17.1)pin(p,b.yaw,PI/2-.95*st(17.1,17.6,t));b.np+=.05*sin(t*9)*berg(15.9,16.1,17,17.2,t)}
     else{// den Rest streicht er von hinten, über die Kante
      const px=TX-.71+1.42*Math.max(.56,fa),HZ=-1.13,X=-.3;if(t<20)geh(b,t,[[18.6,-.63,.95],[19.0,-1.1,.4],[19.4,-1.1,-.6],[19.7,-.85,-1.1],[20,X,HZ]],0);else{b.x=X+.5*(cl((fa-.56)/.44));b.z=HZ;b.yaw=0}const k=berg(19.9,20.2,23.4,23.8,t);hocke(b,.5*k);b.tp+=.26*k;const h=t<19.9?vor(b,.2,.32,1.05):lin(vor(b,.2,.32,1.05),[px,YS+.2+.05*sin(t*7),ZS+.05],k);if(!neu)pin(h,b.yaw+PI*0,t<19.9?.6:mix(.6,-.35,k));b.R=[h[0],h[1]+.02,h[2]-.02,1-st(T-.4,T-.1,t)];b.L=[...vor(b,-.34,.1,.8),berg(23.9,24.2,24.4,24.6,t)]}}
    if(jagt){a.yaw=mix(-PI/2+.18,-.5,st(11.4,11.8,t));const l=berg(12.4,12.8,17.6,18.2,t);a.L=[...vor(a,-.08,.3,.95),l];a.R=[...vor(a,.1,.32,.86),l];a.tp+=(.16+.05*sin(t*17))*l;a.hy+=.012*sin(t*17)*l;const z=berg(11.5,11.7,12.2,12.4,t);if(z&&!l)a.R=[...vor(a,.1,.6,1.3),z]}
    if(neu)pin(PT,.5,PI/2);if(E.bei(T-.4-.14))E.wolke(TX,TZ,.8,.4);if(E.bei(T-.4)){E.staub(TX,TZ,.8,16,'saege',.4);E.laut('plopp',.4)}}}}
 /* ---------- TRÜFFELSCHWEINE: die junge Eiche ----------
    Benno gräbt, Kalle bringt die kleine Eiche. Einpflanzen, antreten, angießen – und Benno kriegt den letzten Schwall auf die Schuhe */
 {const EI=()=>({fruehling:'eichef',sommer:'eiche',herbst:'eicheh',winter:'eichew'})[CORE.time().season]||'eiche',PX=.1,PZ=.12,K0=[1.75,-.5],KE=[.88,-.5],B0=[-.74,-.42],HP=[-1.5,.05],
   eichlein=(b,C,art)=>{const FB={s:[[.92,1.0,.62],[.78,.92,.5],[1.1,1.1,.62]],f:[[1.25,1.35,.62],[1.1,1.25,.55],[1.4,1.4,.7]],h:[[1.25,.62,.2],[1.1,.5,.16],[1.4,.82,.25]],w:[[.8,.5,.28],[.7,.42,.24],[.86,.56,.32]]}[art],FM=art==='h'||art==='w'?C.wd:C.gr;b.cylC(.022,.036,.85,C.wd,0,.5,0,.03,0,.04,8,BORKE);for(let i=0;i<9;i++){const a=i*2.4,y=.55+.055*i,l=.3-.018*i;b.cylC(.007,.013,l,C.wd,cos(a)*l*.4,y+l*.28,sin(a)*l*.4,sin(a)*.95,0,-cos(a)*.95,5,BORKE);for(let k=0;k<3;k++){const q=.45+.28*k,x=cos(a)*l*q*1.15,z=sin(a)*l*q*1.15,yy=y+l*q*.75,e=a+k*2.1;for(const[d,g]of[[0,.075],[.07,.06],[.125,.04]])if(art!=='w'||(i*3+k)%4===0&&d<.1)b.orb(g*(art==='w'?.8:1),FM,x+cos(e)*d,yy+.03*k-.03*d,z+sin(e)*d,1.15,.16,.75,FB[(i+k)%3],7);else if(!d)b.orb(.014,C.wd,x,yy,z,1,1.6,1,[.7,.5,.36],5)}}
      b.blob(.17,C.so,0,-.02,0,1,.82,1,ERDE2,.14,3,3);for(let i=0;i<7;i++){const a=i*.9;b.cylC(.004,.008,.13,C.wd,cos(a)*.13,-.1,sin(a)*.13,sin(a)*.7,0,-cos(a)*.7,4,[1.1,.9,.66])}},
   teile={eiche:(b,C)=>eichlein(b,C,'s'),eichef:(b,C)=>eichlein(b,C,'f'),eicheh:(b,C)=>eichlein(b,C,'h'),eichew:(b,C)=>eichlein(b,C,'w'),
    loch:(b,C)=>{b.cylC(.27,.27,.012,C.so,0,.012,0,0,0,0,20,[.34,.26,.2]);for(let i=0;i<14;i++){const a=i/14*PI*2;b.blob(.055+.014*(i%3),C.so,cos(a)*.29,.02,sin(a)*.29,1.2,.6,1.1,i%2?ERDE:ERDE2,.16,i,1)}},
    scheibe:(b,C)=>{b.blob(.3,C.so,0,.0,0,1,.22,1,ERDE2,.12,6,3);for(let i=0;i<12;i++){const a=i/12*PI*2;b.blob(.045,C.so,cos(a)*.3,.02,sin(a)*.3,1.2,.7,1.1,ERDE,.14,i,1)}},
    stab:(b,C)=>{b.cylC(.022,.026,1.1,C.wd,0,.5,0,0,0,0,7,H);b.cone(.024,.06,C.wd,0,1.07,0,7,H2)},
    bast:(b,C)=>{b.g(new THREE.TorusGeometry(.055,.011,5,16),C.st,0,0,0,PI/2,0,0,1.4,1,1,[1.1,.9,.52])},
    giess:(b,C)=>{b.cyl(.13,.145,.26,C.sn,0,.0,0,18,[.62,.82,.7]);b.cyl(.135,.13,.02,C.dk,0,.13,0,18,1.2);b.cylC(.018,.03,.34,C.sn,0,.05,.25,.95,0,0,8,[.62,.82,.7]);b.cylC(.055,.02,.05,C.sn,0,.16,.41,.95,0,0,12,[.7,.9,.78]);b.g(new THREE.TorusGeometry(.12,.013,6,18,PI),C.sn,0,.13,-.03,0,PI/2,0,1,1.1,1,[.7,.9,.78])}};
  SZ.eiche={teile,feld:[-2.05,2.25,-1.1,.65],T:27,T1:26.8,start:[[K0[0],K0[1],-1.1],[B0[0],B0[1],1.0]],lampe:[2.05,.45],
   satz:[['Unter Eichen wachsen de Trüffel.','In dreißig Jahren is dat’n Prachtbaum.','Schön antreten, aber mit Gefühl.','So’n Baum pflanzt man für de Enkel.'],['Nicht auf die Schuhe, Kalle!','Tief genug? Das kleine Ding wird groß.','Wachs schön, kleine Eiche.','Jetzt hab ich nasse Socken.']],
   spiel(S,a,b,t,E,T){const solo=!b;const G=solo?a:b,neu=t>T-.4;const tg=t,D=1.55,n=4,gr=tg<n*D+.2,tief=cl(tg/(n*D)),zu_=st(11.2,14.6,t);
    // Loch, Erdhaufen
    if(!neu){if(t>.75)E.t(zu_<.98?'loch':'scheibe',0,PX,0,PZ,0,0,0,zu_<.98?.35+.65*tief:1);E.t('erdhaufen',0,HP[0],-.08*(1-tief)-.12*zu_,HP[1],0,0,0,Math.max(.02,(.25+.75*tief)*(1-.96*zu_)))}
    const stand=t>9.6&&!neu,wack=.05*sin(t*8)*berg(9.6,9.7,9.9,10.4,t)+.02*sin(t*1.6);
    // Graben: stechen, heben, zum Haufen kippen
    const B=B0;
    if(gr){const u=(tg-.1)%D,yL=zu({x:B[0],z:B[1]},PX,PZ),yH=zu({x:B[0],z:B[1]},...HP);G.x=B[0];G.z=B[1];const k=berg(.62,.95,1.1,1.45,u);G.yaw=mix(yL,yH+2*PI*0,k);const se=berg(.05,.25,.42,.62,u),p=vor(G,.06,mix(.42,.3,k),mix(1.24,1.12,k)-.16*se),q=lin([PX-.12,-.05-.1*se,PZ+.05],[mix(PX,HP[0],k*.8),.42,mix(PZ,HP[1],k*.8)],st(.45,.75,u)*(1-st(1.35,1.55,u))),r=stiel(E,'spaten',0,p,q,.42,G.yaw);G.R=[...p,1];G.L=[...r,1];G.tp+=.22+.2*se;hocke(G,.18+.25*se);const dreh=st(.5,.7,u);if(u>.45&&u<1.02){const e=vor(G,0,1.0,.4);const d=new THREE.Vector3(q[0]-p[0],q[1]-p[1],q[2]-p[2]).normalize();E.t('scholle',0,p[0]+d.x*.98,p[1]+d.y*.98+.05,p[2]+d.z*.98,G.yaw)}
     for(let i=0;i<n;i++){if(E.bei(.1+i*D+.24)){E.laut('schaufel',.45);E.staub(PX,PZ,.14,5,'krume',.05)}if(E.bei(.1+i*D+1.05)){E.laut('knirsch',.2);E.staub(HP[0],HP[1],.2,6,'krume',.25)}}}
    else if(t<11.2||t>14.7)E.t('spaten',0,HP[0]+.12,.98,HP[1]-.42,.5,-.06,.05);
    // die Eiche
    const TR=a,steh=[1.62,.2,-.72];
    if(solo){// Kalle alleine: gräbt, holt den Baum, tritt an, gießt
     if(!gr){if(t<10.4)geh(a,t,[[6.4,...B],[7.6,1.05,-.42],[8.35,1.05,-.42],[9.35,...B],[10.4,...B]],t<8.35&&t>7.6?1.6:zu({x:B[0],z:B[1]},PX,PZ));else{a.x=B[0];a.z=B[1];a.yaw=zu(a,PX,PZ)}if(t>8.1&&t<9.8)a.yaw=t<8.9?mix(1.6,-PI/2,st(8.1,8.6,t)):mix(-PI/2,zu({x:B[0],z:B[1]},PX,PZ),st(9.2,9.6,t));const bu=berg(7.5,7.85,8,8.3,t)+berg(9.55,9.85,10,10.35,t);hocke(a,.7*bu);a.tp+=.45*bu;const tr=vor(a,0,.42,.62),z=t<7.9?[1.62,.2,-.42]:t<9.6?lin([1.62,.2,-.42],tr,st(7.9,8.15,t)):lin(tr,[PX,.02,PZ],st(9.6,9.95,t));if(!neu)E.t(EI(),0,...(t<9.95?z:[PX,.02,PZ]),.4,0,t<9.95?0:wack);const w=berg(7.6,7.9,9.9,10.3,t);if(w){a.R=[...lin(z,vor(a,.14,.34,.95),.5),w];a.R[0]=z[0]-cos(a.yaw)*.13;a.R[1]=z[1]+.12;a.R[2]=z[2]+sin(a.yaw)*.13;a.L=[z[0]+cos(a.yaw)*.13,z[1]+.12,z[2]-sin(a.yaw)*.13,w]}}
     else E.t(EI(),0,1.62,.2,-.42,.4)}
    else{const Q0=[1.45,-.3];
     if(t<6.6){a.x=K0[0];a.z=K0[1];a.yaw=-1.05+.1*sin(t);a.tp=.02;const h=vor(a,-.02,.62,.46);E.t(EI(),0,h[0],h[1]+.02*sin(t*1.3),h[2],.4,.03*sin(t*1.3));a.L=[h[0]+.0,h[1]+.1,h[2]+.15,1];a.R=[h[0]+.0,h[1]+.1,h[2]-.15,1];a.np=.1}
     else if(t<9.6){geh(a,t,[[6.6,...K0],[8.4,...KE]],zu({x:KE[0],z:KE[1]},PX,PZ));const h=t<8.6?vor(a,-.02,.62,.46):lin(vor(a,-.02,.62,.46),[PX,.02,PZ],st(8.6,9.5,t)),bu=st(8.6,9.4,t);hocke(a,.8*bu);a.tp+=.2*bu;E.t(EI(),0,...h,.4,.03*sin(t*7)*(t<8.4?1:0));const c=cos(a.yaw)*.14,s=sin(a.yaw)*.14;a.R=[h[0]-c,h[1]+mix(.06,.2,bu),h[2]+s,1];a.L=[h[0]+c,h[1]+mix(.06,.2,bu),h[2]-s,1]}
     else{a.x=KE[0];a.z=KE[1];a.yaw=zu(a,PX,PZ);if(!neu)E.t(EI(),0,PX,.02,PZ,.4,0,wack);const h=1-st(14.4,14.9,t),bu=1-st(9.7,10.4,t);hocke(a,.8*bu);a.tp+=.2*bu+.1*h;const g=st(9.7,10.4,t),z=[PX,mix(.2,.62,g),PZ];a.R=[z[0]+.02,z[1],z[2]-.03,h];a.L=[z[0]+.05,z[1]+.14*g+.0,z[2]+.04,h]}
     // Benno wartet, schaufelt zu
     if(!gr&&t<11.2){b.x=B0[0];b.z=B0[1];b.yaw=zu(b,PX,PZ);const s=berg(6.6,7,10.6,11,t);b.np=.12*st(8,9,t);b.R=[...vor(b,.34,.1,.8),s];b.L=[...vor(b,-.34,.1,.8),s]}
     if(t>9.6&&t<9.62)0}
    // zuschaufeln und antreten
    if(t>=11.2&&t<14.7){const u=(t-11.2)%1.15,yL=zu({x:B[0],z:B[1]},PX,PZ),yH=zu({x:B[0],z:B[1]},...HP),k=1-berg(.0,.0,.3,.65,u)-st(.95,1.15,u);G.x=B[0];G.z=B[1];const kk=cl(1-berg(.35,.65,.85,1.12,u));G.yaw=mix(yL,yH,kk);const p=vor(G,.06,.34,1.14),q=lin([PX-.14,.2,PZ+.05],[HP[0]+.2,.18,HP[1]],kk),r=stiel(E,'spaten',0,p,q,.42,G.yaw),w=1-st(14.4,14.7,t);G.R=[...p,w];G.L=[...r,w];G.tp+=.28;hocke(G,.25);if(u>.25&&u<.75){const d=new THREE.Vector3(q[0]-p[0],q[1]-p[1],q[2]-p[2]).normalize();E.t('scholle',0,p[0]+d.x*.98,p[1]+d.y*.98+.05,p[2]+d.z*.98,G.yaw)}for(let i=0;i<3;i++)if(E.bei(11.2+i*1.15+.76)){E.laut('knirsch',.35);E.staub(PX,PZ,.18,7,'krume',.12)}if(E.bei(14.2))E.laut('schaufel',.2)}
    if(t>=14.7&&t<17.8){// antreten: abwechselnd mit einem Fuß
     const V=[-.42,-.4];geh(G,t,[[14.7,...B],[15.2,...V]],zu({x:V[0],z:V[1]},PX,PZ));if(t>15.2){const z=Math.max(0,sin((t-15.2)*PI*2/.8)),w=berg(15.2,15.3,17.5,17.7,t);G.lr=.95*z*w;G.kr=.7*z*w;G.tr=-.07*z*w;G.L=[...vor(G,-.42,.1,1.0),w*.8];G.R=[...vor(G,.42,.1,1.0),w*.8];for(let i=0;i<3;i++)if(E.bei(15.2+.8*i+.42)){E.laut('knirsch',.3);E.staub(PX-.2,PZ+.1,.1,3,'krume',.05)}}}
    // gießen: Kalle (allein: auch Kalle)
    const kn0=[1.62,.13,.12],A=a,GP=[.98,-.46],t0=17.8;
    if(t<t0+.0&&!neu)E.t('giess',0,...kn0,.9);
    if(t>=t0){if(t<t0+2.6)geh(A,t,[[t0,...(solo?[-.42,-.4]:KE)],[t0+(solo?.5:.2),solo?-.05:KE[0]+.1,solo?-.6:KE[1]],[t0+(solo?1.1:.9),1.24,-.36],[t0+1.6,1.24,-.36],[t0+2.4,...GP]],t<t0+1.9?zu({x:1.24,z:-.36},kn0[0],kn0[2]):zu({x:GP[0],z:GP[1]},PX,PZ));else{A.x=GP[0];A.z=GP[1];A.yaw=zu(A,PX,PZ)}
     // Kanne zurückstellen und zum nächsten Bäumchen gehen
     const zr=solo?st(24.5,24.95,t):st(25.35,25.8,t);if(solo&&t>24.2)geh(A,t,[[24.2,...GP],[24.5,1.2,-.4],[25.05,1.2,-.4],[T-.1,...B0]],t<25.1?zu({x:1.2,z:-.4},kn0[0],kn0[2]):zu({x:B0[0],z:B0[1]},PX,PZ));if(!solo&&t>25)geh(A,t,[[25,...GP],[25.35,1.2,-.4],[25.9,1.2,-.4],[26.5,...K0]],t<26?zu({x:1.2,z:-.4},kn0[0],kn0[2]):-1.05);
     const bu=berg(t0+.9,t0+1.2,t0+1.35,t0+1.7,t)+(solo?berg(24.35,24.65,24.9,25.15,t):berg(25.2,25.5,25.75,26,t)),gi=berg(20.4,20.9,23.7,24.2,t),da=t>t0+1.25;hocke(A,.7*bu);A.tp+=.5*bu+.1*gi;const h=vor(A,.1,.36,.98+.06*gi),kn=da?zr>0?lin(h,kn0,zr):lin(kn0,h,st(t0+1.25,t0+1.6,t)):kn0,weg=t>T-.4;A.R=[kn[0],kn[1]+.24,kn[2],st(t0+.95,t0+1.2,t)*(1-(solo?st(24.95,25.2,t):st(25.8,26.05,t)))];A.L=[kn[0]+cos(A.yaw)*.08,kn[1]-.05,kn[2]-sin(A.yaw)*.08,.9*gi];
     // der Strahl folgt der Tülle; einmal schaut Kalle zu Benno und gießt daneben
     const dn=solo?0:berg(22.0,22.35,23.2,23.6,t);A.yaw-=.52*dn;A.ny=-.25*dn+0;const kip=.62*gi;if(!weg)E.t('giess',0,...kn,A.yaw+(da?0:.0),kip*1.0);
     if(gi>.7){const f=[sin(A.yaw),cos(A.yaw)],tu=[kn[0]+f[0]*(.42*cos(kip)+.17*sin(kip)),kn[1]+.17*cos(kip)-.42*sin(kip),kn[2]+f[1]*(.42*cos(kip)+.17*sin(kip))];const wf=.2+.3*dn,zi=[tu[0]+f[0]*wf,.03,tu[2]+f[1]*wf];for(let s=-1;s<2;s++){const q=[zi[0]-f[1]*.05*s,zi[1],zi[2]+f[0]*.05*s],m=[(tu[0]*1.2+q[0]*.8)/2+f[0]*.04,(tu[1]+q[1])/2+.09,(tu[2]*1.2+q[2]*.8)/2+f[1]*.04];for(let z=0;z<7;z++){const k=((t*2.6+z/7+s*.13)%1+1)%1,p=[tu[0]*(1-k)*(1-k)+2*m[0]*k*(1-k)+q[0]*k*k,tu[1]*(1-k)*(1-k)+2*m[1]*k*(1-k)+q[1]*k*k,tu[2]*(1-k)*(1-k)+2*m[2]*k*(1-k)+q[2]*k*k];E.t('tropfen',(s+1)*7+z,...p,0,0,0,.55+.35*k)}}if(E.bei(20.9+.5*Math.floor((t-20.9)/.5)))E.laut('platsch',.12);if(E.dt&&Math.random()<.35)E.krume(zi[0],.05,zi[2],(Math.random()-.5)*.8,.9,(Math.random()-.5)*.8,.025,0xbfe0f2,.35)}
     if(!solo){// Benno freut sich, wird nass, hüpft
      const V=[-.42,-.4];b.x=V[0];b.z=V[1];b.yaw=zu(b,PX,PZ);if(t<t0+.0)0;const n=berg(22.25,22.4,23.4,23.7,t),s=sin(t*15);b.y=.1*Math.abs(s)*n;b.ll=.6*Math.max(0,s)*n;b.lr=.6*Math.max(0,-s)*n;b.kl=.8*Math.max(0,s)*n;b.kr=.8*Math.max(0,-s)*n;b.np=.3*n;b.L=[...vor(b,-.5,.12,1.15),n];b.R=[...vor(b,.5,.12,1.15),n];b.x-=.12*st(22.3,23,t)*(1-st(25.6,26.4,t));
      const sch=berg(24.2,24.4,25.3,25.6,t);b.lr+=.6*sch;b.kr+=.35*sch+.3*sch*sin(t*24);b.tr-=.08*sch;const l=berg(24.2,24.5,24.9,25.15,t);a.tp+=(.12+.05*sin(t*17))*l;a.hy+=.012*sin(t*17)*l;a.L=[...vor(a,-.08,.3,.92),l]}}
    if(neu)E.t('giess',0,...kn0,.9);if(E.bei(T-.4-.14)){E.wolke(PX,PZ,.5,.3);if(b)E.wolke(K0[0]-.4,K0[1]+.35,.5,.7)};if(E.bei(T-.4)){E.staub(PX,PZ,.5,16,'krume',.3);E.laut('plopp',.4)}
    if(t>T-1&&!solo)geh(b,t,[[T-1,-.42,-.4],[T-.4,...B0]],1);if(neu){const h=vor({x:K0[0],z:K0[1],yaw:-1.05,y:0},-.02,.62,.46);if(solo)E.t(EI(),0,1.62,.2,-.42,.4);else E.t(EI(),0,h[0],mix(.2,h[1],st(T-.35,T-.05,t)),h[2],.4)}}}}
 /* kleine Haltungen, die öfter vorkommen */
 const lach=(P,l,t)=>{if(l<=0)return;P.L=[...vor(P,-.08,.3,.95),l];P.R=[...vor(P,.1,.32,.86),l];P.tp+=(.18+.05*sin(t*17))*l;P.np-=.14*l;P.hy+=.012*sin(t*17)*l},
  huefte=(P,s,r=1,l=1)=>{if(s<=0)return;if(r)P.R=[...vor(P,.34,.1,.8),s];if(l)P.L=[...vor(P,-.34,.1,.8),s]},
  schreck=(P,s)=>{if(s<=0)return;P.L=[...vor(P,-.45,.25,1.5),s];P.R=[...vor(P,.45,.25,1.5),s];P.hy+=.05*s};
 const WEIDE=[1.02,.82,.5],WEIDE2=[.86,.66,.38],WEIDE3=[1.14,.96,.62];
 /* ---------- KELTEREI: das Mostfass ----------
    Kalle treibt die Reifen auf, Benno hält die Dauben. Dann horcht er neugierig ins Fass, und Kalle klopft */
 {const H0=.92,rad=y=>.36+.085*Math.sin(PI*cl(y/H0)),K=[-.98,-.42],B0=[.92,-.42],RS=[-1.62,.3],
   teile={dauben:(b,C)=>{const n=16;for(let i=0;i<n;i++){const a=i/n*PI*2,h=H.map(v=>v*[1,.93,1.05,.97][i%4]);for(let k=0;k<6;k++){const y0=H0*k/6,y1=H0*(k+1)/6,r=(rad(y0)+rad(y1))/2;const g=new THREE.BoxGeometry(2*r*Math.tan(PI/n)+.012,H0/6+.006,.035);g.rotateX(Math.atan2(rad(y1)-rad(y0),H0/6));b.g(g,C.wd,sin(a)*r,(y0+y1)/2,cos(a)*r,0,a,0,1,1,1,h)}}b.cylC(.33,.33,.02,C.wd,0,.05,0,0,0,0,20,[.5,.44,.4]);b.cylC(.35,.35,.012,C.wd,0,.4,0,0,0,0,20,[.3,.26,.24])},
    reif:(b,C)=>{b.cylC(1,1,.055,C.dk,0,0,0,0,0,0,28,1.5,1)},
    ring:(b,C)=>{const g=new THREE.TorusGeometry(1,.022,6,34);g.scale(1,1,1.6);b.g(g,C.dk,0,0,0,PI/2,0,0,1,1,1,1.7)},
    deckel:(b,C)=>{for(let i=0;i<5;i++){const x=-.26+i*.13,l=2*Math.sqrt(.335*.335-x*x*.92);b.boxC(.128,.035,l,C.wd,x,0,0,0,0,0,H.map(v=>v*(1-.05*(i%2))),.006)}b.boxC(.56,.03,.09,C.wd,0,.03,0,0,0,0,H2,.008);b.cylC(.028,.034,.05,C.wd,.0,.06,.0,0,0,0,9,[.8,.62,.46])}};
  SZ.fass={teile,feld:[-2.0,1.75,-1.05,.7],T:27,T1:19,start:[[K[0],K[1],1.1],[B0[0],B0[1],-1.1]],lampe:[1.65,.25],
   satz:[['Eng muss der Reif sitzen, sonst läuft der Most weg.','Hömma, is da einer drin?','Dat Fass überlebt uns beide.','Apfelsaft im Herbst, dat wird fein.'],['Das riecht jetzt schon nach Äpfeln.','Hallo? Haaallo!','Meine Ohren klingeln noch.','Ich halte, du haust.']],
   spiel(S,a,b,t,E,T){const solo=!b,neu=t>T-.4,FX=0,FZ=0;E.t('dauben',0,FX,0,FZ);const ring=(i,y,f=1)=>E.t('ring',i,FX,y,FZ,0,0,0,rad(y)*1.0*f+.03);
    ring(0,.1);ring(1,.3);// zwei neue Reifen: aufheben, überstülpen, runterklopfen
    a.x=K[0];a.z=K[1];const ya=zu(a,FX,FZ),yr=zu(a,RS[0],RS[1]);a.yaw=ya;const Y=[.6,.8],D=5.2;let i=t<D?0:1,u=t-i*D;const ar=t<2*D;
    for(let j=0;j<2;j++){if(j<i||!ar){if(!neu)ring(2+j,Y[j])}else if(j>i||neu)E.t('ring',2+j,RS[0],.03+.045*(1-j),RS[1],0,0,0,.42)}
    if(ar){const bu=berg(.05,.4,.55,.95,u);a.yaw=mix(yr,ya,st(.7,1.15,u)*(1-st(5,5.2,u)*(i?0:1)));hocke(a,.75*bu);a.tp+=.5*bu;const auf0=[RS[0],.06,RS[1]],br=vor(a,0,.5,1.05),ob=[FX,H0+.12,FZ];const fest=st(2.0,2.15,u);
     const sl=n=>cl((u-2.35-n*.62-.44)/.05);const y=mix(H0-.03,Y[i],(sl(0)+sl(1)+sl(2)+sl(3))/4),p=u<.5?auf0:u<1.1?lin(auf0,br,st(.5,.95,u)):u<1.7?lin(br,ob,st(1.1,1.6,u)):[FX,mix(ob[1],y,fest),FZ];E.t('ring',2+i,...p,0,u<1.6?.25*berg(.5,.8,1.2,1.6,u):0,.12*berg(1.6,1.8,1.9,2.1,u),mix(.42,rad(Math.min(y,p[1]))+.03,st(1.6,2.1,u)));
     const w=berg(.15,.4,1.85,2.1,u);if(u<2.12)for(const s of[1,-1]){const q=[p[0]-cos(a.yaw)*.3*s-sin(a.yaw)*.24,p[1],p[2]+sin(a.yaw)*.3*s-cos(a.yaw)*.24,w];if(s>0)a.R=q;else a.L=q}
     if(u>=2.0){const n=Math.min(3,Math.floor((u-2.35)/.62)),k=u<2.35?.3:schlag(u-2.35-n*.62,.62)*.6,hw=berg(2.05,2.3,4.75,5.05,u),z=[FX-sin(ya)*.36,y+.03,FZ-cos(ya)*.36];hau(E,a,z,k,hw);a.L=[z[0]+.1,y+.02,z[2]+.24,hw*.85];a.tp+=.1*hw;for(let q=0;q<4;q++)if(E.bei(i*D+2.35+q*.62+.465)){E.laut('klopf',.45);E.staub(z[0],z[2],.08,3,'saege',y+.05)}}}
    // Deckel drauf
    const DL=[-1.45,.03,-.35],d0=solo?10.8:20.0,v=t-d0,dp=v<.6||neu?DL:v<2?null:[FX,H0-.02,FZ];
    if(v>0&&v<5.4){const bu=berg(.1,.5,.6,1,v),yd=zu(a,DL[0],DL[2]);a.yaw=mix(yd,ya,st(.75,1.2,v));hocke(a,.75*bu);a.tp+=.5*bu;const br=vor(a,0,.5,1.05),p=v<.55?DL:v<1.2?lin(DL,br,st(.55,1.0,v)):lin(br,[FX,H0-.02,FZ],st(1.2,1.8,v));if(!neu)E.t('deckel',0,...p,.4,.3*berg(.6,.9,1.2,1.6,v));const w=berg(.15,.45,1.85,2.1,v);for(const s of[1,-1]){const q=[p[0]-cos(a.yaw)*.24*s-sin(a.yaw)*.2,p[1]+.02,p[2]+sin(a.yaw)*.24*s-cos(a.yaw)*.2,w];if(s>0)a.R=q;else a.L=q}
     if(v>2.1){const hw=berg(2.1,2.4,4.3,4.6,v);hau(E,a,[FX-.18,H0+.03,FZ-.05],schlag(v-2.4,.62)*.5,hw);for(let q=0;q<3;q++)if(E.bei(d0+2.4+q*.62+.465)){E.laut('klopf',.5);E.staub(FX-.1,FZ,.1,3,'saege',H0)}}}
    else E.t('deckel',0,...(v>=5.4&&!neu?[FX,H0-.02,FZ]:DL),.4);
    if(!(t>=2.05&&t<5.05||t>=D+2.05&&t<D+5.05||t>=2*D&&t<2*D+5.6&&!solo||v>2.1&&v<4.6))E.t('hammer',0,-1.2,.05,.42,.7,PI/2,0);
    if(!solo){b.x=B0[0];b.z=B0[1];b.yaw=zu(b,FX,FZ);const yb=b.yaw;
     if(t<10.3){const w=st(0,.3,t)*(1-st(10,10.3,t)),r=.02*Math.exp(-Math.max(0,((u-2.35)%.62+.62)%.62-.465)*9)*(u>2.35&&u<4.8?1:0);b.R=[FX+.24,.72+r,FZ-.32,w];b.L=[FX+.36,.7+r,FZ+.1,w];b.tp+=.2*w;b.np=.05;b.ny=.12*sin(t*.9)}
     else{const g=t-10.4;// horcht: Er beugt sich vor. Kalle schleicht mit dem Hammer an und klopft
      const s=berg(.3,.9,3.5,3.6,g),sch=berg(3.5,3.62,4.2,4.7,g);b.tp+=.44*s-.16*sch;b.nr=-.3*berg(.8,1.2,3.4,3.55,g);b.np+=-.1*s;b.R=[FX+.27,H0+.03,FZ-.22,s];b.L=[FX+.3,H0+.03,FZ+.14,s];hocke(b,.42*s);b.x+=.06*s;
      if(sch>0){schreck(b,sch);b.x+=.1*sch;b.y=.12*berg(3.5,3.62,3.66,3.8,g)}b.x+=.0;const oh=berg(4.7,5.1,7.2,7.6,g);if(oh>0){b.R=[...vor(b,.3,.1,1.62+.012*sin(t*26)),oh];b.L=[...vor(b,-.3,.1,1.62+.012*sin(t*26)),oh];b.nr=.12*sin(t*7)*oh;b.np=.08*oh}
      huefte(b,berg(12.4,12.8,15.6,16,g));if(v>1.2&&v<4.6){b.np=.12}
      const kh=berg(1.9,2.5,4.1,4.4,g),kk=g<3.2?.35:g<3.5?mix(.35,1,st(3.2,3.4,g)):0;if(g<5.2){hau(E,a,[FX-.36,.52,FZ-.2],g>3.48?0:kk*.7,Math.max(kh,g<5.2?berg(1.7,1.9,4.4,5,g):0),0,1);a.ny=.1*kh;a.tp+=.12*kh;a.np+=.1*berg(1.2,1.6,3.3,3.5,g)}
      if(E.bei(10.4+3.5)){E.laut('klopf',.9);E.laut('fall',.35);E.staub(FX,FZ,.3,8,'saege',H0)}lach(a,berg(5.0,5.3,7.8,8.2,g),t)}}
    if(E.bei(T-.4-.14))E.wolke(FX,FZ,.6,.6);if(E.bei(T-.4)){E.staub(FX,FZ,.6,16,'saege',.6);E.laut('plopp',.4)}}}}
 /* ---------- KORBHAUS: die geflochtene Wand ----------
    Beide flechten Weidenruten zwischen die Stäbe. Am Ende hat Benno seinen Ärmel mit eingeflochten und zieht die ganze Wand hinter sich her */
 {const PZ=.1,W=2.3,N=8,D=1.9,K=[-.97,-.5],B0=[.97,-.5],y=i=>.17+.098*i,E1=N*D+.4,RU=[-1.65,.12],
   teile={stecken:(b,C)=>{for(let i=0;i<7;i++){const x=-W/2+.08+i*(W-.16)/6;b.cylC(.022,.028,1.16,C.wd,x,.58,0,0,0,.02*(i%3-1),7,H2);b.cylC(.018,.018,.012,C.wd,x,1.165,0,0,0,0,7,H)}b.boxC(W+.1,.08,.12,C.wd,0,.04,0,0,0,0,H,.014)},
    ruten:(b,C)=>{const pts=[];for(let i=0;i<=24;i++)pts.push(new THREE.Vector3(-W/2+W*i/24,0,.034*cos(i/24*6*PI)));const cu=new THREE.CatmullRomCurve3(pts);for(let k=0;k<2;k++)b.g(new THREE.TubeGeometry(cu,40,.022,5),C.wd,0,-.022+.045*k,0,0,0,0,1,1,1,[WEIDE,WEIDE3][k]);for(const s of[-1,1])b.cylC(.02,.014,.1,C.wd,s*(W/2+.04),0,0,0,0,PI/2+.2*s,5,WEIDE2)},
    rute:(b,C)=>{const pts=[];for(let i=0;i<=10;i++)pts.push(new THREE.Vector3(-1+.2*i,.05*Math.sin(i*.6),.02*cos(i)));b.g(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),22,.016,5),C.wd,0,0,0,0,0,0,1,1,1,WEIDE3)},
    aermel:(b,C)=>{b.cylC(.062,.075,1,C.wh,0,0,0,0,0,0,14,[1.06,1.03,.97])},zipfel:(b,C)=>{/* der Stoff liegt über der Kante und läuft vorn durch das Geflecht */const W1=[1.06,1.03,.97];b.boxC(.17,.05,.2,C.wh,0,.0,-.06,0,0,0,W1,.022);b.boxC(.165,.17,.035,C.wh,0,-.09,.045,-.06,0,.02,W1,.015);b.boxC(.16,.12,.03,C.wh,.006,-.27,.05,.06,0,-.03,W1,.013);b.boxC(.19,.06,.05,C.wh,.0,-.355,.05,0,0,-.03,[.95,.92,.87],.02);b.orb(.014,C.dk,.05,-.355,.08,1,1,.5,1,7)},
    buendel:(b,C)=>{for(let i=0;i<22;i++){const a=i*2.4,r=.11*Math.sqrt(i/22);b.cylC(.012,.017,1.5+.1*(i%3),C.wd,cos(a)*r,.12+sin(a)*r,.05*(i%3-1),0,0,PI/2+.02*(i%3-1),5,[WEIDE,WEIDE2,WEIDE3][i%3])}for(const x of[-.35,.35])b.g(new THREE.TorusGeometry(.125,.016,6,16),C.st,x,.12,0,0,PI/2,0,1,1,1,[.95,.72,.42])}};
  SZ.flechten={teile,feld:[-2.65,2.2,-1.2,.55],T:E1+9.4,T1:E1+2,start:[[K[0],K[1],.35],[B0[0],B0[1],-.35]],lampe:[1.75,.2],
   satz:[['Vorne, hinten, vorne, hinten. Ganz einfach.','Weide muss man wässern, dann bricht se nich.','Wo is dein Ärmel, Benno?','Dat hält jeden Wind ab.'],['Drüber … drunter … oder drunter?','Ich glaub, ich hänge fest.','Das wird ein richtig großer Korb!','Hilfst du mir mal kurz, Kalle?']],
   spiel(S,a,b,t,E,T){const solo=!b,neu=t>T-.4,g=t-E1,gag=!solo&&g>0&&!neu;let i=Math.min(N,Math.floor(t/D)),u=t-i*D;if(neu)i=0;
    const zug=gag?berg(1.0,1.5,1.7,1.95,g)+berg(2.3,2.75,2.95,3.2,g)*1.2+.0:0,kip=-.3*zug;E.t('stecken',0,0,0,PZ,0,kip);for(let j=0;j<Math.min(i,N);j++)E.t('ruten',j,0,y(j)*cos(kip),PZ+y(j)*sin(kip)+(j%2?.002:0),j%2?PI:0,kip);E.t('buendel',0,-1.78,0,.36,.18);
    a.x=K[0];a.z=K[1];a.yaw=.3;a.np=.12;if(b){b.x=B0[0];b.z=B0[1];b.yaw=-.3;b.np=.12}
    if(i<N&&!neu){// die Rute wandert von Kalles Seite quer durch; beide führen sie nur mit den Fingerspitzen
     const k=st(.35,1.45,u),x=mix(-1.95,0,k),yy=mix(.2,y(i)+.03+.05*(1-k),st(0,.34,u)),wz=.03*sin(u*22)*(k>0&&k<1?1:0);E.t('rute',0,x,yy,PZ+wz,0,0,.03*(1-k),1.14*st(0,.12,u));const w=1;a.tp+=.16;const ax=mix(-1.3,-.75,k);a.R=[Math.min(-.87,ax),yy+.02,PZ-.09,w*st(0,.2,t)];a.L=[-.67,yy+.03,PZ-.08,.95*st(0,.2,t)];hocke(a,.62*(1-i/N));a.tp+=.14*(1-i/N);
     if(b){b.tp+=.16+.14*(1-i/N);hocke(b,.62*(1-i/N));const p=st(.9,1.4,u);b.R=[mix(.59,.75,p),yy+.03,PZ-.08,st(0,.2,t)];b.L=[mix(.95,1.17,p),yy+.03,PZ-.08,st(0,.2,t)];b.np+=.04*sin(t*4)}else a.L=[mix(-.4,.1,k),yy+.03,PZ-.08,.95*st(0,.2,t)];
     if(E.bei(i*D+.5))E.laut('wisch',.14);if(E.bei(i*D+1.5)){E.laut('tipp',.35);E.krume((Math.random()-.5)*1.2,yy,PZ,.2,.6,.4,.02,0xb99a5a,.6)}}
    else if(solo){huefte(a,berg(.2,.6,T-E1-.8,T-E1-.4,g));a.np=.1*sin(t*5)}
    if(gag){// Benno will gehen, der Ärmel hängt fest
     const HK=[.72,.94,PZ-.02],los=g>5.6;b.yaw=mix(-.3,.9,st(.3,.8,g)*(1-st(3.2,3.6,g)));b.x+=.3*zug;b.z-=.22*zug;b.tp=-.2*zug;b.tr=-.08*zug;b.hy+=.0;if(!los){const an_=[HK[0],HK[1]*cos(kip),HK[2]+HK[1]*sin(kip)],hd=[an_[0]+.2+.26*zug,an_[1]+.1+.08*zug,an_[2]-.2-.16*zug];b.R=[...hd,st(0,.4,g)];/* das Ende der Rute hängt in seinem Ärmel */if(g>.25){E.t('zipfel',0,an_[0],an_[1]+.02,an_[2]+.03,0,kip);const m=E.t('aermel',0,(an_[0]+hd[0])/2,(an_[1]+hd[1])/2+.01,(an_[2]+hd[2])/2);if(m&&m.quaternion){_d.set(hd[0]-an_[0],hd[1]-an_[1],hd[2]-an_[2]);const l=_d.length()||.01;m.quaternion.setFromUnitVectors(_y,_d.divideScalar(l));m.scale.y=l*1.1}}}b.ny=-1.0*berg(1.5,1.7,2.1,2.3,g)-.35*berg(3.3,3.7,5,5.4,g);b.np=.2*berg(3.2,3.6,5.2,5.5,g);
     if(E.bei(E1+1.25)||E.bei(E1+2.55))E.laut('knarz',.4);lach(a,berg(2.1,2.5,3.8,4.1,g),t);a.ny=.3*berg(1.6,1.9,4,4.4,g);
     const h=berg(4.2,4.6,5.5,5.8,g);if(h>0){a.x=K[0]+.5*st(4.0,4.5,g)*(1-st(6.4,6.9,g));a.tp+=.24*h;a.R=null;a.L=[HK[0]-.16+.05*sin(t*11),HK[1]+.02,HK[2]-.02,h]}else a.x=K[0]+.5*st(4.0,4.5,g)*(1-st(6.4,6.9,g));a.gehn=g>4&&g<4.5||g>6.4&&g<6.9?1:0;
     if(los){const f=berg(5.6,5.85,6.2,6.8,g);b.x+=.22*f;b.tp=-.3*f;b.ll=.4*f;b.R=[...vor(b,.5,.1,1.4),f];b.L=[...vor(b,-.5,.1,1.4),f];const an=berg(6.9,7.3,8.4,8.7,g);b.R=an>0?[...vor(b,.18,.4,1.18),an]:b.R;b.L=an>0?[...vor(b,-.02,.36,1.08+.03*sin(t*10)),an]:b.L;b.np+=.15*an;if(E.bei(E1+5.6)){E.laut('plopp',.5);for(let z=0;z<6;z++)E.krume(HK[0],HK[1],HK[2],(Math.random()-.5),1,.3+Math.random()*.5,.02,0xcdb074,.8)}}}
    if(E.bei(T-.4-.14))E.wolke(0,PZ,.9,.6);if(E.bei(T-.4)){E.staub(0,PZ,.9,18,'saege',.6);E.laut('plopp',.4)}}}}
 /* ---------- HOFKÜCHE: die Backsteinmauer ----------
    Benno bringt viel zu viele Steine auf einmal, man sieht ihn gar nicht mehr. Kalle nimmt Stein für Stein runter und mauert. Der letzte fällt Benno auf den Fuß */
 {const WX=-.45,WZ=.12,K=[-.62,-.55],BP=[1.1,-.35],BS=[1.95,-.45],n=7,D=2.5,G0=2.6,G1=G0+6*D,
   slot=j=>{const r=j<3?0:j<5?1:2,c=j<3?j:j<5?j-3:j-5;return[WX-.44+c*.44+(r===1?.22:r===2?.44:0),.33+r*.165,WZ]},
   teile={mauer:(b,C)=>{for(let r=0;r<2;r++)for(let i=0;i<4;i++)b.boxC(.42,.145,.24,C.sn,-.66+i*.44+(r?-.0:.0),.075+r*.165,0,0,0,0,[[1.35,.52,.34],[1.24,.46,.3],[1.45,.6,.4]][(i+r*2)%3],.02);for(let r=0;r<2;r++)b.boxC(1.74,.022,.21,C.sn,0,.155+r*.165,0,0,0,0,[1.0,.96,.88],.004)},
    ziegelst:(b,C)=>{b.boxC(.42,.145,.24,C.sn,0,0,0,0,0,0,[1.35,.52,.34],.022)},
    moertel:(b,C)=>{b.boxC(.4,.022,.21,C.sn,0,0,0,0,0,0,[1.0,.96,.88],.006)},
    kuebel:(b,C)=>{b.cyl(.2,.165,.24,C.dk,0,0,0,18,1.5);b.cyl(.19,.19,.02,C.sn,0,.2,0,18,[1.02,.98,.9]);b.blob(.13,C.sn,.02,.22,0,1.1,.4,1,[1.05,1,.92],.12,2,2);b.g(new THREE.TorusGeometry(.2,.01,5,18,PI),C.dk,0,.22,0,-.9,0,0,1,1,1,2)}};
  SZ.mauern={teile,feld:[-1.7,2.6,-1.2,.6],T:G1+9.4,T1:n*2.6+2.4,start:[[K[0],K[1],0],[BS[0],BS[1],-1.4]],lampe:[-1.6,.2],
   satz:[['Dat sind’n bisschen viele, Benno.','Stein, Mörtel, klopf. So geht dat.','Immer schön im Verband mauern.','Da kocht bald de ganze Nachbarschaft.'],['Ich seh gar nichts mehr!','Nimm lieber die obersten zuerst.','Aua! Mein Zeh!','Geht schon … geht schon …']],
   spiel(S,a,b,t,E,T){const solo=!b,neu=t>T-.4,KU=[-1.42,0,.05];E.t('mauer',0,WX,0,WZ);E.t('kuebel',0,...KU);a.x=K[0];a.z=K[1];a.yaw=0;
    const tl=solo?2.6:D,t0=solo?.2:G0,i=Math.floor((t-t0)/tl),u=(t-t0)-i*tl,max=solo?n:6;let liegt=t<t0?0:Math.min(max,i+(u>1.5?1:0));if(neu)liegt=0;for(let j=0;j<liegt;j++){const q=slot(j);E.t('ziegelst',j,...q);E.t('moertel',j,q[0],q[1]-.083,q[2])}
    // Benno mit dem wackligen Stapel
    let nimm=null;const sx=solo?.75:0;
    if(solo){for(let j=0;j<n-(i<n&&t>=t0?Math.min(n,i+(u>.45?1:0)):t<t0?0:n);j++)E.t('ziegelst',20+j,.72,.08+.15*(j>>1),-.35+(j%2-.5)*.27,.0);nimm=[.72,.1+.15*((n-1-Math.min(n-1,Math.max(0,i)))>>1),-.35]}
    else{const da=Math.max(0,7-(t<t0||neu?0:Math.min(6,i+(u>.4?1:0)))),geht=t<2.2||neu;if(geht)geh(b,neu?0:t,[[0,...BS],[.35,...BS],[2.2,...BP]],-1.15);else if(t<G1+6){b.x=BP[0];b.z=BP[1];b.yaw=-1.0}
     const wo=(geht?.09:.045)*Math.min(1,da/5),tr=wo*sin(t*3.1);b.tr=-tr*.7;const h=vor(b,0,.52,.8);const zeh=t>G1&&!neu;
     if(!zeh){b.R=[...vor(b,.17,.46,.74),1];b.L=[...vor(b,-.17,.46,.74),1];b.tp-=.05;b.np=da>4?-.12:.05;b.ny=(da>3?.25*sin(t*1.7):0);for(let j=0;j<da;j++){const q=tr*j*j*.055;E.t('ziegelst',20+j,h[0]+cos(b.yaw)*q,h[1]+.08+.15*j,h[2]-sin(b.yaw)*q,b.yaw+.09*sin(j*2.4)+.03*sin(t*3+j),0,-tr*.3*j*.4)}nimm=[h[0]+cos(b.yaw)*tr*da*da*.055,h[1]+.08+.15*da,h[2]]}
     else{// der letzte Stein rutscht ihm runter, er hüpft auf einem Bein
      const g=t-G1,fe=cl((g-.35)/.3),p0=vor(b,0,.4,.88),p1=vor(b,.12,.42,.08);if(g<.35){b.R=[...vor(b,.17,.36,.74),1];b.L=[...vor(b,-.17,.36,.74),1];b.np=.1}if(g<7.2)E.t('ziegelst',20,p0[0]+(p1[0]-p0[0])*fe,mix(p0[1],p1[1],fe*fe),p0[2]+(p1[2]-p0[2])*fe,b.yaw+.8*fe,0,.5*Math.sin(fe*PI));if(E.bei(G1+.65)){E.laut('klopf',.7);E.staub(p1[0],p1[2],.2,6,'krume',.05)}
      const hu=berg(.68,.85,3.6,4.1,g);b.y=.13*Math.abs(sin(g*8.5))*hu;b.lr=1.15*hu;b.kr=1.55*hu;const f=vor(b,.1,.34,.72+b.y);b.R=[f[0],f[1],f[2],hu];b.L=[...vor(b,-.02,.36,.66+b.y),hu];b.tp+=.22*hu;b.np-=.2*hu;b.yaw=-1+.9*st(.8,1.6,g)*(1-st(5.6,6.2,g));b.nr=.1*sin(g*8.5)*hu;if(hu>.5&&E.bei(G1+.74+.37*Math.floor((g-.74)/.37)))E.staub(b.x,b.z,.12,2,'krume',.03);
      const wi=berg(4.3,4.6,5.4,5.8,g);b.R=wi>0?[...vor(b,.28,.22,1.35+.06*sin(g*12)),wi]:b.R;if(g>6){geh(b,t,[[G1+6,...BP],[G1+7.2,...BS],[T,...BS]],g<8.7?0:-1.4);const bu=berg(7.2,7.65,7.8,8.5,g);hocke(b,.8*bu);b.tp+=.3*bu;const he=st(7.7,8.45,g),w=st(7.3,7.65,g);if(g>7.3){b.R=[...lin([BS[0]-.2,.3,.12],vor(b,.17,.46,.74),he),w];b.L=[...lin([BS[0]+.2,.3,.12],vor(b,-.17,.46,.74),he),w]}if(g>7.65&&!neu)for(let j=0;j<7;j++){const z=vor(b,0,.52,.88+.15*j);E.t('ziegelst',20+j,...lin([BS[0],.45+.02*j,.14],z,cl(he*1.25-.03*j)),b.yaw+.09*sin(j*2.4)*he)}if(E.bei(G1+7.7))E.laut('klopf',.35)}lach(a,berg(1.2,1.6,3.6,4,g),t);a.yaw=.9*berg(.7,1.1,5,5.6,g);huefte(a,berg(4.2,4.6,5.2,5.6,g))}
     if(geht){for(const z of[.8,1.4,2])if(E.bei(z))E.laut('tipp',.2)}a.yaw+=t<t0?.8*st(.3,.9,t)*(1-st(t0-.4,t0,t)):0}
    // Kalle nimmt, setzt, klopft
    if(t>=t0&&i<max&&!neu){const q=slot(i),wg=berg(0,.3,.55,.95,u);a.yaw=1.05*wg;a.gehn=u<.32||u>.6&&u<1.1||u>2.1&&u<2.45?1:0;a.x=K[0]+.44*wg+(q[0]-WX)*.55*st(.7,1.1,u)*(1-st(2.1,2.45,u));a.tp+=.1*wg+.3*berg(.95,1.4,1.95,2.3,u);const br=vor(a,.05,.42,1.12),p=u<.42?nimm:u<.95?lin(nimm,br,st(.42,.85,u)):lin(br,q,st(.95,1.45,u)),w=st(.08,.35,u)*(1-st(1.6,1.8,u));if(u>.4&&u<=1.5)E.t('ziegelst',19,...p,mix(a.yaw,0,st(.8,1.3,u)));if(u>.95)E.t('moertel',19,q[0],q[1]-.083,q[2]);a.L=[p[0]+.13,p[1]+(u>1.4?.06:.02),p[2]-.1,w];a.R=[p[0]-.15,p[1]+(u>1.4?.06:.02),p[2]-.1,w*(u<1?1:1)];
     if(u>1.6){const k=Math.max(0,sin((u-1.7)*PI/.24))*.06,ww=berg(1.6,1.75,2.15,2.4,u);a.R=[q[0]-.08,q[1]+.13+k,q[2]-.06,ww];a.L=[q[0]+.16,q[1]+.11,q[2]-.08,ww*.7]}if(E.bei(t0+i*tl+1.5)){E.laut('klopf',.35);E.staub(q[0],q[2]+.1,.1,3,'saege',q[1])}if(E.bei(t0+i*tl+1.82)||E.bei(t0+i*tl+2.06))E.laut('tipp',.35)}
    else if(solo&&t>t0+n*tl){huefte(a,berg(t0+n*tl+.1,t0+n*tl+.4,T-.7,T-.4,t));a.np=.1*sin(t*6)}
    if(!solo){E.t('palette',0,BS[0]+.02,0,.2,1.57);for(let j=0;j<6;j++)E.t('ziegelst',30+j,BS[0]+.02+.03*sin(j*2),.21+.15*(j>>1),.2+(j%2-.5)*.27,.05*sin(j*3))}E.t('kelle',0,KU[0]+.1,.42,KU[2],.6,.35,.3);if(E.bei(T-.4-.14))E.wolke(WX,WZ,.7,.5);if(E.bei(T-.4)){E.staub(WX,WZ,.7,18,'saege',.5);E.laut('plopp',.4)}}}}
 /* ---------- HOFMOLKEREI: die neue Scheibe ----------
    Benno putzt und putzt, der Fleck geht nicht weg. Er sitzt nämlich auf Kalles Seite */
 {const FX=0,FZ=-.1,YW=1.0,K=[-.84,-.36],B0=[.9,.0],FL=[.02,1.18],nx=sin(YW),nz=cos(YW),px=cos(YW),pz=-sin(YW),pt=(u,y,d)=>[FX+px*u+nx*d,y,FZ+pz*u+nz*d],
   teile={rahmen:(b,C)=>{for(const s of[-1,1])b.boxC(.075,1.3,.075,C.wh,s*.6,.98,0,0,0,0,[1,.98,.93],.012);for(const y of[.35,1.62])b.boxC(1.275,.075,.075,C.wh,0,y,0,0,0,0,[1,.98,.93],.012);b.boxC(.035,1.2,.04,C.wh,-.24,.98,0,0,0,0,[1,.98,.93],.008);b.boxC(1.2,.035,.04,C.wh,0,.72,0,0,0,0,[1,.98,.93],.008);for(const s of[-1,1]){b.boxC(.09,.1,.72,C.wd,s*.45,.05,0,0,0,0,H2,.014);b.boxC(.07,.26,.07,C.wd,s*.45,.2,0,0,0,0,H,.01);for(const z of[-1,1])b.boxC(.05,.42,.05,C.wd,s*.45,.2,z*.17,z*.75,0,0,H,.01)}},
    glas:(b,C)=>{b.boxC(1.17,1.21,.008,C.wh,0,.98,0,0,0,0,[.55,.76,.86],.001);for(const[x,y,l]of[[.3,1.28,.5],[.38,1.22,.34],[-.42,1.2,.3],[.1,.55,.2]])b.boxC(.022,l,.01,C.wh,x,y,0,0,0,-.62,[1,1.02,1.05],.001)},
    fleck2:(b,C)=>{b.blob(.075,C.so,0,0,0,1.2,1,.12,[.5,.36,.24],.2,4,2);for(const[x,y,r]of[[.09,.03,.018],[-.07,-.055,.022],[.03,-.09,.015]])b.orb(r,C.so,x,y,0,1,1,.3,[.5,.36,.24],7)},
    lappen:(b,C)=>{b.blob(.075,C.wh,0,0,0,1.25,.95,.45,[.3,.52,.95],.22,3,3);b.boxC(.12,.13,.014,C.wh,.02,-.08,.01,.1,0,.2,[.3,.52,.95],.006);for(let i=-1;i<2;i++)b.boxC(.012,.13,.016,C.wh,.02+i*.035,-.08,.011,.1,0,.2,[1,.96,.9],.002)},
    hauch:(b,C)=>{b.cylC(.14,.14,.005,C.wh,0,0,0,PI/2,0,0,22,[.98,1.02,1.06])}};
  SZ.scheibe={teile,feld:[-1.6,1.7,-1.0,.75],T:23.8,T1:16,start:[[K[0],K[1],PI/2-.25],[B0[0],B0[1],-PI/2+.25]],lampe:[-1.5,.55],
   satz:[['Da is noch’n Fleck.','Nee. Da. Weiter oben. Da!','Durchblick muss sein in der Milchkammer.','Ich sach ma nix.'],['Der geht einfach nicht weg!','Ich putz doch schon die ganze Zeit.','So klar wie unser Bach!','Ach … der ist auf deiner Seite?']],
   spiel(S,a,b,t,E,T){const solo=!b,neu=t>T-.35;E.t('rahmen',0,FX,0,FZ,YW);E.t('glas',0,FX,0,FZ,YW);const weg=solo?12.6:18.9;const wieder=solo?neu:t>T-.8;if(t<weg||wieder)E.t('fleck2',0,...pt(FL[0],FL[1],.006),YW,0,0,t>weg-.8&&!wieder?mix(1,.25,st(weg-.8,weg,t)):1);
    a.x=K[0];a.z=K[1];a.yaw=PI/2-.28;const zeig=(w,k=0)=>{a.R=[...pt(FL[0]+.03,FL[1]+.0,-.1-.05*k),w]};
    const wisch=(P,s,w,hell=0,r=.14,f=5.2)=>{const p=pt(FL[0]+r*sin(t*f),FL[1]+r*.6*cos(t*f),s*.045),h=pt(FL[0]+r*sin(t*f),FL[1]+r*.6*cos(t*f),s*.11);P[s>0?'L':'R']=[...h,w];return p},lap=(p,y=YW)=>E.t('lappen',0,p[0],p[1]-.03,p[2],y,0,0,1.55);
    if(solo){// allein: erst nur gucken, dann von einer Seite, dann von der anderen
     if(t<.2||t>=T-.3){a.x=K[0]}const h=()=>vor(a,.2,.34,.95);
     if(t<6){lap(lin(vor(a,.2,.34,.95),wisch(a,-1,berg(1,1.4,1.5,1.9,t)*0),0));a.R=[...vor(a,.2,.32,.95),st(0,.3,t)];a.np=.1;a.tp+=.2*berg(1,1.6,3.6,4.2,t);a.ny=.12*sin(t*1.4)}
     else if(t<14){const w=berg(6,6.4,13.2,13.7,t);const p=wisch(a,-1,1);const q=lin(vor(a,.2,.32,.95),pt(FL[0]+.14*sin(t*5.2),FL[1]+.08*cos(t*5.2),-.11),w);a.R=[...q,1];lap(lin(vor(a,.2,.36,.95),p,w));a.tp+=.1*w;if(w>.8&&E.bei(6.4+.6*Math.floor((t-6.4)/.6)))E.laut('wisch',.12)}
     else{a.R=[...vor(a,.2,.32,.95),1-st(T-.4,T-.1,t)];lap(vor(a,.2,.36,.95));huefte(a,berg(14.1,14.4,15.2,15.5,t),0,1)}if(E.bei(weg))E.laut('stern',.4);if(E.bei(T-.35)){E.staub(FX,FZ,.4,8,'saege',.9)}return}
    b.x=B0[0];b.z=B0[1];b.yaw=-PI/2+.05;
    const P1=berg(1.6,2.0,5.2,5.6,t),P2=berg(8.0,8.4,13.4,13.8,t),pw=P1+P2,ruh=vor(b,-.16,.34,1.0),wp=wisch(b,1,1,0,t>8?.17:.13,t>10.5?8.5:5.2),wh=pt(FL[0]+(t>8?.17:.13)*sin(t*(t>10.5?8.5:5.2)),FL[1]+(t>8?.1:.08)*cos(t*(t>10.5?8.5:5.2)),.11);
    if(t<19.4){b.L=[...lin(ruh,wh,pw),1];lap(lin([ruh[0],ruh[1],ruh[2]],wp,pw))}
    b.tp+=.1*pw+.03*sin(t*8.5)*P2;b.hy+=.012*sin(t*17)*P2*(t>10.5?1:0);if(pw>.8&&E.bei(1.6+.5*Math.floor((t-1.6)/.5)))E.laut('wisch',.12);
    // Kalle tippt von drüben an die Stelle
    const z1=berg(.4,.8,1.5,1.9,t),z2=berg(6.0,6.35,7.6,8,t),z3=berg(14.0,14.35,15.4,15.8,t);zeig(Math.max(z1,z2,z3),Math.abs(sin(t*7)));for(const q of[.95,1.35,6.6,7.05,14.6,15.05])if(E.bei(q))E.laut('tipp',.4);
    a.nr=.1*berg(5.6,6,7.4,7.8,t);a.np=-.02;huefte(a,berg(2.2,2.6,5.4,5.8,t),0,1);{/* er kratzt sich am Kopf und schaut noch einmal genau hin */const kr=berg(8.7,9.1,12.9,13.4,t);if(kr>0){a.R=[...vor(a,.64+.03*sin(t*11),.12,1.74),kr];a.nr=.13*kr;a.tp+=.1*berg(10.8,11.2,12.4,12.8,t)}}
    // Benno: ganz nah ran, anhauchen, wieder wischen
    const nah=berg(5.7,6.1,7.6,7.9,t);b.tp+=.2*nah;b.np+=.05*nah;const h=berg(9.4,9.7,9.9,10.2,t);b.tp+=.16*h;if(t>9.6&&t<10.9)E.t('hauch',0,...pt(FL[0],FL[1],.014),YW,0,0,mix(1,.15,st(10.1,10.9,t)));if(E.bei(9.65))E.laut('wisch',.35);
    const rat=berg(15.6,16,17.4,17.8,t);if(rat>0){/* ratlos: dreht sich zu uns und kratzt sich am Kopf */b.yaw=mix(b.yaw,-.35,berg(15.4,15.9,17.1,17.7,t));b.R=[...vor(b,.62+.03*sin(t*12),.12,1.74),rat];b.nr=-.12*rat}
    // Kalle nimmt einen Finger – und weg ist er
    const f=berg(17.2,17.7,18.9,19.2,t);if(f>0){a.R=[...pt(FL[0]+.05*sin(t*14)*st(17.9,18,t),FL[1]+.02*cos(t*14),-.1),f];a.L=null}
    if(E.bei(18.9)){E.laut('stern',.45)}const st_=berg(18.95,19.15,20.2,20.8,t);if(st_>0){b.np=-.12*st_;b.hy+=.03*st_;b.R=[...vor(b,.4,.24,1.3),st_]}
    if(t>=19.4){const q=st(19.4,19.8,t);lap(t<T-.1?vor(b,-.16,.34,mix(1.0,.86,q)):ruh);b.L=[...vor(b,-.16,.34,mix(1.0,.86,q)),1]}
    const l=berg(20.2,20.6,22,22.4,t);a.yaw=mix(a.yaw,.55,berg(19.9,20.4,22.1,22.6,t));b.yaw=mix(b.yaw,-.6,berg(20,20.5,22.1,22.6,t));lach(a,l,t);if(l>0){const r=b.L;lach(b,l,t+.13);b.L=r}
    // Kalle klopft zufrieden an die Scheibe, und schon ist da wieder ein Fleck
    const pa=berg(T-1.3,T-.95,T-.6,T-.2,t);if(pa>0){a.R=[...pt(FL[0]+.03,FL[1],-.1),pa];a.L=null}if(E.bei(T-.8)){E.laut('platsch',.35);const q=pt(FL[0],FL[1],.05);for(let z=0;z<9;z++)E.krume(...q,(Math.random()-.5)*1.3,.4+Math.random()*1.1,.25+Math.random()*.5,.022+Math.random()*.022,z%3?0x7a5230:0x9a7043,.8)}}}}
 /* ---------- FUTTERMÜHLE: der Mühlstein ----------
    Rillen in den Stein schlagen, das staubt. Kalle pustet den Staub weg, genau in Bennos Gesicht */
 {const PZ=.08,YT=.66,K=[-1.16,-.38],B0=[1.14,-.42],N=8,D=1.55,G0=N*D+.3,
   teile={tuch:(b,C)=>{b.blob(.1,C.wh,0,0,0,1.1,.8,.7,[1,.98,.95],.22,3,3);for(let i=0;i<5;i++)b.boxC(.06,.1,.008,C.wh,.05*(i-2),-.06+.02*(i%2),.03*sin(i*2),.2*sin(i),i,.3*(i-2),[1,.97,.92],.003);for(let i=0;i<6;i++)b.orb(.012,C.rd,cos(i)*.07,.03*sin(i*2),.05+.01*(i%2),1,1,.5,[1.1,.6,.6],5)},stein2:(b,C)=>{b.cylC(.74,.74,.24,C.sn,0,.5,0,0,0,0,40,[.98,.95,.9]);b.cylC(.72,.74,.03,C.sn,0,.632,0,0,0,0,40,[1.12,1.09,1.03]);b.cylC(.12,.12,.02,C.dk,0,.648,0,0,0,0,18,.6);b.cylC(.15,.15,.012,C.sn,0,.646,0,0,0,0,18,[.85,.82,.78]);for(let i=0;i<9;i++)b.blob(.035,C.sn,cos(i*2.4)*.73,.42+.03*(i%5),sin(i*2.4)*.73,1,1,1,[.86,.83,.78],.2,i,1);for(const s of[-1,1]){b.cylC(.12,.13,1.35,C.wd,s*.38,.25,0,PI/2,0,0,11,H2);for(const z of[-1,1])b.cylC(.115,.115,.01,C.wd,s*.38,.25,z*.676,PI/2,0,0,11,H);b.boxC(.34,.13,.12,C.wd,s*.38,.065,.45,0,0,0,H2,.012);b.boxC(.34,.13,.12,C.wd,s*.38,.065,-.45,0,0,0,H2,.012)}},
    rille:(b,C)=>{b.boxC(.52,.007,.04,C.sn,.42,0,0,0,0,0,[.56,.53,.5],.002);for(let k=0;k<2;k++)b.boxC(.3-.09*k,.007,.03,C.sn,.52,0,.1+.09*k,0,.42,0,[.6,.57,.54],.002)},
    mehlst:(b,C)=>{for(let i=0;i<26;i++){const a=i*2.4,r=.62*Math.sqrt((i+.5)/26);b.blob(.03+.015*(i%3),C.sn,cos(a)*r,0,sin(a)*r,1.3,.35,1.2,[1.25,1.22,1.15],.2,i,1)}},
    meissel:(b,C)=>{b.cylC(.018,.018,.2,C.dk,0,.1,0,0,0,0,8,2.4);b.boxC(.034,.05,.012,C.sn,0,.02,0,0,0,0,EIS,.004);b.cylC(.026,.022,.02,C.dk,0,.205,0,0,0,0,8,2)}};
  SZ.muehlstein={teile,feld:[-1.8,1.8,-1.05,.95],T:G0+10.6,T1:G0+3.4,start:[[K[0],K[1],1.2],[B0[0],B0[1],-1.2]],lampe:[-1.65,.6],
   satz:[['Rille für Rille, dann mahlt er auch fein.','Der wiegt mehr als wir beide zusammen.','Puh, dat staubt!','Gesundheit!'],['Ha… ha… hatschi!','Kalle! Nicht in meine Richtung!','Das wird ein feines Futter.','Jetzt hab ich Mehl auf der Nase.']],
   spiel(S,a,b,t,E,T){const solo=!b,neu=t>T-.4,g=t-G0;E.t('stein2',0,0,0,PZ);let n=neu?0:t<N*D?Math.floor(t/D+.25):N;n=Math.min(N,n);const ord=[4,0,5,1,3,7,2,6];for(let j=0;j<n;j++)E.t('rille',j,0,YT-.006,PZ,ord[j]*PI/4+.2);
    if(!neu&&g<3.1&&n>1)E.t('mehlst',0,0,YT+.0,PZ,0,0,0,Math.min(1,.4+.6*n/N));
    a.x=K[0];a.z=K[1];a.yaw=zu(a,0,PZ);if(b){b.x=B0[0];b.z=B0[1];b.yaw=zu(b,0,PZ)}
    const mei=(P,i,sx,w,ph)=>{const c=.62,k=t+ph,z=[sx*(.44+.06*sin(Math.floor(k/D)*2.1)),YT,PZ-.12+.16*sin(Math.floor(k/D)*1.7)],s=schlag(k%c,c)*.5;P.tp+=.2*w;hocke(P,.18*w);E.t('meissel',i,...z,0,0,sx*-.18,w);hau(E,P,[z[0]+sx*.02,z[1]+.24,z[2]],s,w,i);const h=sx<0?'L':'R';const q=[z[0]+sx*.03,z[1]+.12,z[2],w];if(sx<0)P.L=q;else P.L=q;if(w>.7&&E.bei(Math.floor(k/c)*c+.465-ph)){E.laut('klopf',.28);E.staub(z[0],z[2],.08,3,'mehl',YT+.03);E.krume(z[0],YT+.05,z[2],(Math.random()-.5)*1.2,1.2,.4+Math.random()*.6,.02,0xcfcabd,.6)}};
    const w=t<N*D?berg(0,.3,N*D-.4,N*D,t):0;if(w>0){mei(a,0,-1,w,0);if(b)mei(b,1,1,w,.31)}
    if(!w){E.t('hammer',0,-.52,YT+.03,PZ+.3,.5,PI/2,0);if(b)E.t('hammer',1,.5,YT+.03,PZ+.32,2.4,PI/2,0)}
    if(g>0&&!neu){// tief Luft holen … und pusten
     const ein=berg(.5,1.3,1.7,1.95,g),pu=berg(1.8,2.0,2.7,3.1,g);a.tp+=-.2*ein+.55*pu;a.hy+=.05*ein;a.np+=-.18*ein+.05*pu;huefte(a,Math.max(ein,pu));hocke(a,.2*pu);if(E.bei(G0+1.95)||E.bei(G0+2.35))E.laut('wisch',.6);
     if(pu>.6&&E.bei(G0+1.95+.09*Math.floor((g-1.95)/.09))){const k=(g-1.95)/.8;E.puff(mix(-.4,solo?.6:.85,k),YT+.16+.6*k,PZ-.05,.42,.55)}
     if(b){const fr=berg(2.6,2.8,3.4,3.7,g);b.np-=.18*fr;b.ny=.35*fr;b.L=[...vor(b,-.2,.36,1.5),fr];b.R=[...vor(b,.25,.3,1.45),fr];if(E.bei(G0+2.75))E.staub(b.x-.1,b.z+.2,.35,14,'mehl',1.7);
      const ha=berg(4.0,4.7,5.2,5.3,g)*.6+berg(4.6,5.05,5.2,5.3,g)*.4,tsch=berg(5.25,5.36,5.7,6.2,g);b.np+=-.32*ha+.35*tsch;b.tp+=-.16*ha+.5*tsch;b.hy+=.05*ha;b.R=ha+tsch>0&&fr<=0?[...vor(b,.05,.34,1.42),Math.max(ha,tsch)]:b.R;b.x+=.12*tsch;b.y=.06*berg(5.25,5.33,5.36,5.45,g);if(E.bei(G0+5.3)){E.laut('wisch',.8);E.laut('plopp',.4);E.staub(b.x-.5,b.z+.25,.3,14,'mehl',1.35)}
      lach(a,berg(5.7,5.9,6.5,6.8,g)+berg(7.9,8.2,8.6,8.9,g),t);
      // Kalle wirft ihm sein Taschentuch zu, Benno putzt sich die Nase
      const h0=vor(a,.2,.62,1.2),h1=vor(a,.3,.72,1.45),f0=vor(b,.1,.66,1.35),nz=[...vor(b,.04,.68,1.72+.03*sin(t*22)*berg(7.75,7.9,8.4,8.6,g))];
      if(g>6.6&&g<8.95){const T_=g<7.0?lin(h0,h1,st(6.8,7,g)):g<7.45?bogen(h1,f0,.5,(g-7)/.45):lin(f0,nz,st(7.5,7.75,g)*(1-st(8.6,8.85,g)));E.t('tuch',0,T_[0],T_[1],T_[2],g<7.45?g*9:b.yaw,g>=7&&g<7.45?g*14:.2,0,st(6.6,6.8,g)*(1-st(8.75,8.95,g)));const wa=berg(6.6,6.8,7,7.3,g);if(wa>0)a.R=[T_[0],T_[1],T_[2],g<7?wa:0];if(g>=7.45||g>7.1){b.R=[...(g<7.45?f0:T_),berg(7.1,7.35,8.6,8.9,g)];b.L=[...(g<7.45?vor(b,-.1,.66,1.3):[T_[0]-.02,T_[1]-.06,T_[2]]),berg(7.1,7.35,8.6,8.9,g)]}if(E.bei(G0+7))E.laut('wisch',.35);if(E.bei(G0+7.8)||E.bei(G0+8.15))E.laut('quak',.35)}
      {const s=berg(7.7,7.9,8.4,8.6,g);b.tp+=.16*s;b.hy+=.02*sin(t*22)*s;b.np+=.12*s}const wi=berg(8.9,9.2,9.9,10.2,g);if(wi>0){for(const[P,s]of[[a,1],[b,1]])P.tp+=.18*wi;a.L=[-.35+.18*sin(t*6),YT+.05,PZ,wi];b.R=[.35+.18*sin(t*6+1),YT+.05,PZ-.05,wi];if(E.bei(G0+9.3)||E.bei(G0+9.7))E.laut('wisch',.2)}}
     }
    if(E.bei(T-.4-.14))E.wolke(0,PZ,.7,YT);if(E.bei(T-.4)){E.staub(0,PZ,.7,16,'mehl',YT);E.laut('plopp',.4)}}}}
 /* ---------- WASSERMÜHLE: das Schaufelrad ----------
    Schaufel für Schaufel kommt dran, dann Probelauf. Benno legt sein Brot kurz auf eine Schaufel … und drüben beißt Kalle hinein */
 {const RX=0,RY=1.08,RZ=-.18,R=.8,N=8,K=[-1.42,.0],B0=[1.42,.0],D=2.0,G0=N*D/2+.6,ST=PI/4,
   teile={bock:(b,C)=>{for(const z of[-.3,.3])for(const s of[-1,1]){b.boxC(.08,1.3,.07,C.wd,s*.26,.56,z,0,0,s*.4,H2,.012)}for(const z of[-.3,.3]){b.boxC(.24,.12,.09,C.wd,0,1.04,z,0,0,0,H,.014);b.boxC(.8,.06,.06,C.wd,0,.3,z,0,0,0,H,.01)}for(const s of[-1,1])b.boxC(.07,.07,.72,C.wd,s*.5,.05,0,0,0,0,H2,.012)},
    rad:(b,C)=>{for(const z of[-.15,.15]){b.g(new THREE.TorusGeometry(R-.1,.045,7,40),C.wd,0,0,z,0,0,0,1,1,1.1,H);for(let i=0;i<4;i++)b.boxC(.07,(R-.1)*2,.05,C.wd,0,0,z,0,0,i*PI/4,H2,.01)}b.cylC(.1,.1,.42,C.wd,0,0,0,PI/2,0,0,14,H);b.cylC(.045,.045,.78,C.dk,0,0,0,PI/2,0,0,10,1.6);for(const z of[-.2,.2])b.g(new THREE.TorusGeometry(.1,.014,6,18),C.dk,0,0,z,0,0,0,1,1,1,1.7)},
    schaufel:(b,C)=>{b.boxC(.34,.035,.42,C.wd,R+.03,0,0,0,0,0,H,.01);b.boxC(.035,.1,.42,C.wd,R-.13,.05,0,0,0,0,H2,.01);for(const z of[-.15,.15])b.cylC(.014,.014,.014,C.dk,R-.04,.022,z,0,0,0,7,2)}};
  SZ.muehlrad={teile,feld:[-2.25,2.25,-.85,.75],T:G0+17.4,T1:N*D+5.6,start:[[K[0],K[1],PI/2],[B0[0],B0[1],-PI/2]],lampe:[-2.1,.6],
   satz:[['Schaufel für Schaufel, wie bei Oppa.','Probelauf! Finger weg!','Hmm, lecker. Danke, Benno!','Dat dreht sich wie geschmiert.'],['Mein Brot! Wo ist mein Brot?','Das läuft ja wie von selbst!','Ich leg das nur kurz hier ab.','Kalle … kaust du da was?']],
   spiel(S,a,b,t,E,T){const solo=!b,neu=t>T-.4,D1=solo?D:D,ges=solo?N*D:N*D/2,ph=t<ges?Math.floor(t/D):ges/D,u=t-ph*D;
    // Drehwinkel: bei der Montage je Takt ein Stück, danach läuft es
    const schritt=solo?1:1,rast=(Math.min(ph,ges/D)+(t<ges?st(1.55,1.95,u):0))*ST*schritt,g=t-ges-.6;let lauf=0;const v0=.0;if(g>.6){const q=Math.min(g,solo?4.4:11.6)-.6;lauf=.55*(q<1?q*q/2:q-.5)}const w=rast+lauf;
    E.t('bock',0,RX,0,RZ);if(!neu)E.t('rad',0,RX,RY,RZ,0,0,w);else E.t('rad',0,RX,RY,RZ,0,0,0);
    // Schaufel i sitzt in Radkoordinaten bei Winkel phi; eingesetzt wird rechts (0) und links (PI)
    const da=[];for(let k=0;k<(t<ges?ph:ges/D);k++){da.push(-k*ST);if(!solo)da.push(PI-k*ST)}if(t<ges&&u>1.15){da.push(-ph*ST);if(!solo)da.push(PI-ph*ST)}if(neu)da.length=0;da.forEach((p,i)=>E.t('schaufel',i,RX,RY,RZ,0,0,w+p));
    const LS=[-1.95,.35],RS=[1.95,.35],rest=N/2-Math.min(4,ph+(t<ges&&u>.35?1:0));if(!solo)for(let j=0;j<(neu?4:rest);j++){E.t('schaufel',10+j,LS[0]-R,.03+.05*j,LS[1],.25);E.t('schaufel',14+j,RS[0]-R,.03+.05*j,RS[1],-.25)}else for(let j=0;j<(neu?N:N-Math.min(N,ph+(t<ges&&u>.35?1:0)));j++)E.t('schaufel',10+j,(j%2?1.98:1.62)-R,.03+.05*(j>>1),.4,0);
    const mont=(P,s,A)=>{P.x=s*1.42;P.z=0;const yR=-s*PI/2+s*.18,yS=zu(P,A[0],A[1]);if(t<ges){const bu=berg(.02,.3,.4,.7,u);P.yaw=mix(yS,yR,st(.45,.8,u)*(1-st(1.75,1.98,u)*(ph<ges/D-1?1:0)));hocke(P,.75*bu);P.tp+=.45*bu;const br=vor(P,0,.42,1.05),zi=[RX+s*(R+.03),RY,RZ],p=u<.35?[A[0],.12,A[1]]:u<.8?lin([A[0],.12,A[1]],br,st(.35,.7,u)):lin(br,zi,st(.75,1.12,u)),h=st(.05,.3,u)*(1-st(1.5,1.75,u));if(u>.35&&u<=1.15)E.t('schaufel',18+(s>0?1:0),p[0]-s*0-(R+.03)*cos(s>0?0:PI),p[1],p[2],0,0,s>0?0:PI);const q=u<1.12?p:zi;P.R=[q[0]+s*.12,q[1]-.02,q[2]+(s>0?-.16:.16)*-1*(s>0?1:1)*1,h];P.L=[q[0]+s*.12,q[1]-.02,q[2]+(s>0?.16:-.16)*-1,h];const kl=u>1.15&&u<1.55?.06*Math.max(0,sin((u-1.15)*PI/.2)):0;P.R[1]+=u>1.12?.08+kl:0;P.tp+=.1*h}else P.yaw=yR};
    mont(a,solo?1:-1,solo?[1.8,.4]:LS);if(b)mont(b,1,RS);if(E.bei(ph*D+1.13)&&t<ges){E.laut('klopf',.35);E.staub(RX+(solo?1:-1)*R,RZ,.1,3,'saege',RY);if(!solo)E.staub(RX+R,RZ,.1,3,'saege',RY)}if(t<ges&&E.bei(ph*D+1.6))E.laut('knarz',.25);
    if(g>0&&!neu){const s1=solo?1:-1;// anschubsen
     const an=berg(.1,.5,.7,1.1,g);a.tp+=.2*an;a.R=[RX+s1*(R+.12),RY+.18-.32*st(.5,.85,g),RZ+.12,an];a.L=[RX+s1*(R+.12),RY+.18-.32*st(.5,.85,g),RZ-.12,an];if(E.bei(ges+1.15))E.laut('knarz',.4);
     if(solo){huefte(a,berg(1.4,1.8,4.2,4.7,g));a.ny=.0;a.np=-.08+.1*sin(t*3)}
     else{// Das Brot: Benno beißt ab, legt es auf eine Schaufel, wenn sie bei ihm waagerecht vorbeikommt; das Rad trägt es oben herum zu Kalle
      const tA=3.4,tB=tA+PI/(.55);// halbe Umdrehung
      const bh=vor(b,-.14,.38,1.12),mu=vor(b,-.04,.7,1.3);let p,ry=0;const auf_=g2=>{const f=0+.55*(g2-tA);return[RX+cos(f)*(R+.06),RY+sin(f)*(R+.06)+.06,RZ+.14]};
      // Drehsinn: Rad dreht rechts nach oben
      if(g<2.7){const bi=berg(1.7,2.0,2.2,2.5,g);p=lin(bh,mu,bi);b.L=[p[0],p[1]-.04,p[2],berg(1.1,1.4,9,9,g)];b.np+=.06*bi}else if(g<tA){p=lin(bh,auf_(tA),st(2.7,3.3,g));b.L=[p[0]+.05,p[1]-.02,p[2]+.02,1];b.tp+=.12*st(2.7,3.2,g)}else if(g<tB){p=auf_(g);const e=1-st(tA+.05,tA+.4,g);b.L=[...lin(vor(b,-.2,.3,1.1),[p[0]+.05,p[1],p[2]],e),1-st(tA+.3,tA+.8,g)]}else{const ka=vor(a,.1,.36,1.08),km=vor(a,.04,.7,1.3),bi=berg(tB+.7,tB+1,tB+1.3,tB+1.6,g)+berg(tB+2.2,tB+2.5,tB+2.8,tB+3.1,g);p=lin(lin(auf_(tB),ka,st(tB,tB+.5,g)),km,bi)}
      const kw=berg(tB-.7,tB-.15,tB+5.2,tB+5.6,g);if(g>tB-.7){const z=auf_(tB);a.R=[...(g<tB?lin(vor(a,.1,.36,1.05),[z[0]-.05,z[1]+.02,z[2]+.03],st(tB-.7,tB-.15,g)):[p[0]-.02,p[1]-.02,p[2]]),kw]}
      if(g>1.1&&g<tB+5.2)E.t('brot',0,p[0],p[1],p[2],.3,.0,0,g>tB+2.8?1.25:1.6);if(E.bei(ges+.6+tB+1.1)||E.bei(ges+.6+tB+2.6)){E.laut('knirsch',.3);for(let z=0;z<4;z++)E.krume(a.x+.35,1.45,a.z+.1,(Math.random()-.5)*.6,.4,(Math.random()-.5)*.6,.02,0xe0b878,.7)}
      // Benno winkt dem Rad zu, dreht sich um, sucht sein Brot
      if(g>4.4){const wg=berg(4.8,5.2,6.6,7,g);b.yaw=mix(b.yaw,.5,wg);const su=berg(tB+.2,tB+.6,tB+3,tB+3.4,g);b.np+=.25*su;b.ny=.55*sin(g*2.6)*su;if(wg>0){b.L=[...vor(b,-.3,-.05,.8),wg];b.R=[...vor(b,.3,-.05,.8),wg]}const ra=berg(tB+2.0,tB+2.4,tB+3.4,tB+3.8,g);if(ra>0)b.R=[...vor(b,.18+.03*sin(t*13),.08,1.72),ra];const ze=berg(tB+4.0,tB+4.3,tB+5.2,tB+5.6,g);if(ze>0){b.R=[...vor(b,.05,.62,1.35),ze];b.L=[...vor(b,-.34,.1,.8),ze];b.np-=.08*ze}a.yaw=mix(a.yaw,.55,berg(tB+3.0,tB+3.4,tB+5.4,tB+5.8,g));lach(a,berg(tB+5.6,tB+5.9,tB+6.8,tB+7.1,g),t)}}}
    if(E.bei(T-.4-.14))E.wolke(RX,RZ,.8,RY);if(E.bei(T-.4)){E.staub(RX,RZ,.8,18,'saege',RY);E.laut('plopp',.4)}}}}
 const BLAU=[.32,.56,.92],ROTT=[1.1,.34,.28],KREM=[1,.96,.86];
 /* ---------- AUFTRAGSBRETT: Hängt es gerade? ----------
    Benno winkt: links höher, rechts höher. Kalle schiebt. Es war die ganze Zeit Benno, der den Kopf schief hält */
 {const PX=-.5,PZ=0,YB=1.0,K=[PX,-.62],B0=[1.6,.08],
   teile={gestell:(b,C)=>{for(const s of[-1,1]){b.cylC(.055,.065,1.42,C.wd,s*.78,.71,0,0,0,0,9,H2);b.cylC(.06,.06,.03,C.wd,s*.78,1.43,0,0,0,0,9,H);b.boxC(.1,.09,.62,C.wd,s*.78,.045,0,0,0,0,H2,.014);for(const z of[-1,1])b.boxC(.055,.4,.055,C.wd,s*.78,.2,z*.15,-z*.7,0,0,H,.01)}b.cylC(.04,.04,1.6,C.wd,0,1.3,-.03,0,0,PI/2,8,H2);for(const s of[-1,1])b.cylC(.014,.014,.09,C.dk,s*.36,1.3,.03,PI/2,0,0,6,1.7)},
    tafel:(b,C)=>{for(let i=0;i<4;i++)b.boxC(1.18,.148,.035,C.wd,0,-.23+i*.153,0,0,0,0,H.map(v=>v*[1,.93,1.04,.96][i]),.008);for(const s of[-1,1]){b.boxC(.07,.7,.06,C.wd,s*.6,0,.005,0,0,0,H2,.012);b.boxC(1.27,.07,.06,C.wd,0,s*.335,.005,0,0,0,H2,.012)}for(const[x,y,r,c]of[[-.3,.08,.06,KREM],[.05,-.05,-.05,[1,.9,.7]],[.35,.1,.03,[.86,.95,1]]]){b.boxC(.24,.3,.006,C.wh,x,y,.022,0,0,r,c,.001);for(let k=0;k<3;k++)b.boxC(.15,.012,.004,C.dk,x+r*(.05-.06*k)*-1,y+.05-.06*k,.027,0,0,r,2.4,.001);b.orb(.017,C.rd,x-r*.13,y+.13,.03,1,1,.8,1.1,7)}}};
  SZ.tafel={teile,feld:[-1.6,2.2,-1.05,.6],T:25,T1:15,start:[[K[0],K[1],0],[B0[0],B0[1],-1.1]],lampe:[-1.55,.35],
   satz:[['Hängt dat jetz gerade oder nich?','Links hoch, rechts hoch … entscheid dich ma!','Du hältst den Kopf schief, Benno.','Da kommen de Aufträge ran.'],['Rechts ein bisschen höher!','Halt! Zu viel! Zurück!','Hm … irgendwas ist da schief.','Perfekt. Fast.']],
   spiel(S,a,b,t,E,T){const solo=!b,neu=t>T-.35;E.t('gestell',0,PX,0,PZ);
    // Schieflage der Tafel
    let r=.2;const K_=solo?[[0,.2],[1.5,.2],[2.3,-.14],[4,-.14],[4.7,.08],[6,.08],[6.6,0],[99,0]]:[[0,.22],[2.4,.22],[3.3,-.2],[5.6,-.2],[6.5,.17],[8.8,.17],[9.6,-.11],[11.8,-.11],[12.6,0],[99,0]];for(let i=1;i<K_.length;i++)if(t<K_[i][0]){r=mix(K_[i-1][1],K_[i][1],st(K_[i-1][0],K_[i][0],t));break}if(neu)r=.22;const zi=.008*sin(t*19)*(solo?0:berg(3,3.2,9.4,9.8,t));r+=zi;
    E.t('tafel',0,PX,YB,PZ+.05,0,0,r);for(const s of[-1,1])seil(E,s+1,[PX+s*.36,1.3,PZ+.05],[PX+s*.5*cos(r)-.33*sin(r)*0,YB+.33+s*.5*sin(r),PZ+.05],.5);
    a.x=K[0];a.z=K[1];a.yaw=0;const h0=solo?6.9:20.4,na=berg(h0,h0+.4,h0+3.4,h0+3.8,t),halt=1-na;const e=s=>[PX+s*.62*cos(r),YB-.12+s*.62*sin(r),PZ-.02];a.R=[...e(-1),halt];a.L=[...e(1),1-na*.0];a.tp+=.05;a.tr=.12*r;const guck=solo?1:berg(1.6,2,2.4,2.8,t)+berg(4.6,5,5.4,5.8,t)+berg(7.8,8.2,8.8,9.2,t);a.ny=solo?0:.75*Math.min(1,guck+berg(12.8,13.2,19.6,20.2,t));a.np=solo?.32*(1-na):.04;if(solo)a.nr=-r*1.2;
    if(na>0){hau(E,a,[PX-.36,1.34,PZ+.02],schlag(t-h0-.4,.75)*.6,na);a.np=0;for(let n=0;n<4;n++)if(E.bei(h0+.4+.75*(n+.75))){E.laut('klopf',.4);E.staub(PX-.36,PZ+.05,.07,3,'saege',1.32)}}else E.t('hammer',0,PX-1.02,.05,PZ+.3,.6,PI/2,0);
    if(solo){huefte(a,berg(T-3.9,T-3.5,T-1,T-.6,t));if(t>T-4&&t<T-.6){a.np=.05}}
    else{b.x=B0[0];b.z=B0[1];b.yaw=zu(b,PX,PZ)+.62;huefte(b,1,1,0);// Kopf schief – mit jedem Mal schiefer
     const sch=.3*berg(.6,1.2,15.9,16.2,t);b.nr=sch;const wi=(q,s)=>{const w=berg(q,q+.35,q+1.5,q+1.9,t);if(w>0){b.L=[...vor(b,-.24-.0,.42,1.28+s*(.2+.1*sin((t-q)*9))),w]}};wi(2.0,1);wi(5.1,-1);wi(8.3,1);const hm=berg(9.9,10.2,11.9,12.3,t);if(hm>0){b.L=[...vor(b,-.05,.42,1.46),hm];b.np=.06*sin(t*2.4)*hm}
     // Kalle lässt los, tritt neben ihn und hält den Kopf genauso schief, bis Benno es merkt
     if(t>13.2&&t<19.4){const W=[-.1,-.62],zb=zu({x:W[0],z:W[1]},B0[0],B0[1])-.35;geh(a,t,[[13.2,...K],[13.9,...W],[18.0,...W],[18.8,...K]],t<18?zb:0);const l=1-st(13.2,13.5,t)+st(18.9,19.3,t);a.R=[...e(-1),l];a.L=[...e(1),l];a.ny=.3*berg(13.9,14.2,17.4,17.9,t);a.nr=-.34*berg(14.3,14.8,16.2,16.6,t);a.np=.05*berg(14.3,14.8,16.2,16.6,t);if(l<.1)huefte(a,berg(14,14.4,16.2,16.6,t),1,1);b.yaw=mix(b.yaw,zu(b,...W)+.25,berg(14.2,14.6,17.4,17.9,t));if(E.bei(16.05))E.laut('plopp',.4);const q=berg(16.6,16.8,17.7,18,t);lach(a,q,t);lach(b,q,t+.3)}
     const ah=berg(18.2,18.6,19.8,20.2,t);if(ah>0){b.L=[...vor(b,-.3,.36,1.5),ah];b.np=-.1*ah;b.hy+=.03*ah}const ok=berg(21.4,21.8,24,24.4,t);if(ok>0)b.L=[...vor(b,-.24,.4,1.32),ok]}
    if(E.bei(T-.35-.14))E.wolke(PX,PZ,.7,1);if(E.bei(T-.35)){E.staub(PX,PZ,.7,14,'saege',1);E.laut('plopp',.4)}}}}
 /* ---------- HOFSTAND: die neue Markise ----------
    Das gestreifte Tuch ausschütteln. Eine Böe, und Benno steht da wie ein Gespenst */
 {const K=[-1.42,-.2],B0=[1.42,-.2],n=11,BR=.2,ZT=-.1,
   teile={bahn:(b,C)=>{b.boxC(BR+.006,.014,.95,C.wh,0,0,0,0,0,0,ROTT,.004);b.boxC(BR+.006,.13,.012,C.wh,0,-.062,.475,0,0,0,ROTT,.004)},bahn2:(b,C)=>{b.boxC(BR+.006,.014,.95,C.wh,0,0,0,0,0,0,KREM,.004);b.boxC(BR+.006,.13,.012,C.wh,0,-.062,.475,0,0,0,KREM,.004)},
    geist:(b,C)=>{for(let i=0;i<14;i++){const a0=i/14*PI*2,p=[];for(let k=0;k<=9;k++){const q=k/9;p.push(q)}const g=new THREE.BufferGeometry(),V=[],I=[],N=9,M=3;for(let k=0;k<=N;k++)for(let m=0;m<=M;m++){const q=k/N,a=a0+m/M*PI*2/14,r=q<.45?.94*Math.pow(Math.sin(q/.45*PI/2),.72):mix(.94,1.0+.06*Math.sin(a*7),(q-.45)/.55),y=q<.45?2.95-.76*(1-Math.cos(q/.45*PI/2)):mix(2.19,.5+.04*Math.sin(a*7+1),(q-.45)/.55);V.push(sin(a)*r,y,cos(a)*r)}for(let k=0;k<N;k++)for(let m=0;m<M;m++){const u=k*(M+1)+m;I.push(u,u+M+1,u+1,u+1,u+M+1,u+M+2)}g.setAttribute('position',new THREE.Float32BufferAttribute(V,3));g.setIndex(I);const h=g.toNonIndexed();h.computeVertexNormals();h.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(h.attributes.position.count*2),2));b.g(h,C.wh,0,0,0,0,0,0,1,1,1,i%2?ROTT:KREM)}/* zwei Kulleraugen und ein staunender Mund */for(const e of[-1,1])b.sub(sin(e*.3)*.965,1.95,cos(e*.3)*.965,e*.3,q=>q.orb(.1,C.dk,0,0,0,.85,1.3,.16,.55,16));b.orb(.085,C.dk,0,1.58,.985,1,1.15,.16,.55,14)},
    rohr:(b,C)=>{b.cylC(.026,.026,1.1,C.wd,0,0,0,PI/2,0,0,8,H)}};
  SZ.markise={teile,feld:[-2.05,2.05,-1.0,.75],T:25,T1:12,start:[[K[0],K[1],PI/2],[B0[0],B0[1],-PI/2]],lampe:[-2.0,.6],
   satz:[['Ordentlich ausschütteln, da is noch Winter drin.','Uaah! Ach … du bist dat.','Rot-weiß, dat sieht man bis Lindenbrook.','Straff ziehen, Benno!'],['Buuuh!','Wer hat das Licht ausgemacht?','Eins, zwei, hoch!','Schöner Stoff. Und so luftig.']],
   spiel(S,a,b,t,E,T){const solo=!b;a.x=K[0];a.z=K[1];a.yaw=PI/2-.15;const YH=1.15;
    const tuch=(L,R,f)=>{for(let i=0;i<n;i++){const k=(i+.5)/n,q=f(k),d=.02,q2=f(Math.min(1,k+d)),q1=f(Math.max(0,k-d)),x=mix(L[0],R[0],k),w=(R[0]-L[0])*2*d,y=mix(L[1],R[1],k)+q,ry=Math.atan2(q2-q1+(R[1]-L[1])*2*d,w),m=E.t(i%2?'bahn2':'bahn',i>>1,x,y,ZT+mix(L[2]||0,R[2]||0,k),0,0,ry);if(m&&m.scale)m.scale.x*=Math.abs(R[0]-L[0])/(n*BR)*1/Math.max(.5,cos(ry))}};
    if(solo){// über die Stange gehängt und glatt gestrichen
     const PF=[-.2,1.5];E.t('rohr',0,-.9,1.02,ZT);E.t('rohr',1,1.05,1.02,ZT);for(const x of[-.9,1.05])for(const z of[-.45,.45])E.t('brettl',(x>0?2:0)+(z>0?1:0),x,.5,ZT+z,0,0,PI/2);const wind=sin(t*2.1);tuch([-.98,1.06],[1.13,1.06],k=>-.12*sin(k*PI)+.035*sin(k*9-t*3.4)*sin(k*PI)+.02*wind*sin(k*PI));const w=berg(.2,.6,T-.8,T-.3,t),s=sin(t*3.2);a.x=-1.42;a.tp+=.2*w;a.L=[-1.02+.12*s,1.1,ZT-.25,w];a.R=[-1.02+.12*s,1.1,ZT+.22,w];if(E.bei(Math.floor(t/1.96)*1.96+.6))E.laut('wisch',.14);return}
    b.x=B0[0];b.z=B0[1];b.yaw=-PI/2+.15;const g=t-9,vorn=t<9.3,geist=t>9.6&&t<16.35;
    const hoch=(P,s,y,w)=>{const x=s*.98;P.L=[x,y,ZT+(s<0?-.3:.3)*1,w];P.R=[x,y,ZT+(s<0?.3:-.3)*1,w];P.tp+=.1*w;P.x-=0};
    if(vorn||t>17.4&&t<T){// schütteln
     const T0=vorn?0:17.4,u=t-T0,am=vorn?1:1-st(20.4,21,t),sa=u*3.6,y1=YH+.22*sin(sa)*am,y2=YH+.22*sin(sa-.9)*am,zus=vorn?0:st(21,23.4,t),L=[mix(-1.0,-.32,zus),y1,0],R=[mix(1.0,.32,zus),y2,0];
     tuch(L,R,k=>.2*am*sin(k*PI)*sin(k*7.5-sa*1.0)-.05*sin(k*PI)-zus*.62*Math.pow(sin(k*PI),.8));a.x=mix(K[0],-.86,zus);b.x=mix(B0[0],.86,zus);a.gehn=b.gehn=zus>.01&&zus<.99?1:0;const w=1;a.L=[L[0]-.03,y1,ZT-.3,w];a.R=[L[0]-.03,y1,ZT+.32,w];b.L=[R[0]+.03,y2,ZT+.32,w];b.R=[R[0]+.03,y2,ZT-.3,w];a.tp+=.12;b.tp+=.12;a.hy+=.02*sin(sa)*am;b.hy+=.02*sin(sa-.9)*am;if(am>.5&&E.bei(T0+Math.floor(u/1.745)*1.745+.5)){E.laut('wisch',.3);E.staub((Math.random()-.5)*1.4,ZT,.4,4,'krume',YH+.1)}}
    else if(t<9.65){// die Böe hebt Kalles Seite an und legt alles über Benno
     const k=st(9.3,9.7,t),vz=1.0*sin(k*PI),L=[mix(-1.0,.5,k),mix(YH,3.05,k)+.5*sin(k*PI),vz],R=[mix(1.0,2.35,k),mix(YH,3.05,k)+.35*sin(k*PI),vz];tuch(L,R,q=>.3*sin(q*PI)*(1-k)+.06*sin(q*12-t*14));a.L=[...vor(a,-.3,.5,1.6),berg(9.3,9.5,9.8,10,t)];a.R=[...vor(a,.3,.5,1.6),berg(9.3,9.5,9.8,10,t)];b.R=[...vor(b,.2,.3,1.3+.4*k),1];b.L=[...vor(b,-.2,.3,1.3+.4*k),1];b.np=-.15*k;if(E.bei(9.35))E.laut('wisch',.8);if(E.bei(9.95))E.laut('wisch',.5)}
    if(geist){// das Gespenst tapst los
     const V=[[9.7,...B0],[11.0,...B0],[12.4,.72,.05],[13.0,.72,.05],[13.9,.64,0],[14.6,.64,0],[16.2,.64,0]];geh(b,t,V,0);b.yaw=-PI/2+.95;const bu=berg(13.0,13.25,14.2,14.5,t);b.hy+=.05*bu;const wa=.07*sin(t*5.5);b.tr=wa*.6;/* das Tuch fällt von oben über den Hut und wird am Ende nach oben weggezogen */const auf=Math.max(1-st(9.6,9.98,t),st(15.95,16.35,t)),zug=st(15.95,16.35,t),sy=mix(1.05,.12,auf);const m=E.t('geist',0,b.x+.05*sin(b.yaw)*(1-auf)+.1*zug,3.2-2.95*sy+.55*zug+.03*Math.abs(sin(t*5.5)),b.z+.05*cos(b.yaw),b.yaw+.15*sin(t*2.7),.03*sin(t*5.5+1),wa*(1-auf)+.35*zug,1.1);if(m&&m.scale){m.scale.y*=sy/1.1*(1+.03*bu);m.scale.x*=1+.1*bu}b.L=[...vor(b,-.3,.38,1.42+.05*sin(t*7)),1];b.R=[...vor(b,.3,.38,1.42-.05*sin(t*7)),1];if(E.bei(13.05))E.laut('quak',0);
     for(const z of[11.4,12.1,13.3])if(E.bei(z))E.laut('knarz',.15)}
    if(t>9.8&&t<17.4){// Kalle: erst baff, dann erschrocken, dann zieht er das Tuch weg
     const er=berg(13.05,13.2,13.9,14.3,t);schreck(a,er);a.y=.12*berg(13.05,13.17,13.2,13.35,t);a.x=K[0]-.25*berg(13.1,13.3,14.6,15.2,t);a.np=-.06*berg(10,10.3,12.8,13,t);lach(a,berg(14.2,14.5,15.0,15.3,t),t);if(t>15){a.x=mix(K[0],-1.05,st(15.2,15.8,t)*(1-st(16.8,17.4,t)));a.gehn=t<15.8||t>16.8?1:0;const z=berg(15.6,15.95,16.3,16.7,t),zg=st(15.95,16.35,t);a.R=[-.5,1.1+.3*zg,.12+.3*zg,z];a.L=[-.5,1.1+.3*zg,-.28,z]}}
    if(t>=16.35&&t<17.4){const k=st(16.35,17.3,t);b.x=mix(.64,B0[0],k);b.z=mix(0,B0[1],k);b.yaw=mix(-PI/2+.95,-PI/2+.15,k);b.gehn=1;/* erst nach vorn über die Köpfe, dann runter, zuletzt zwischen die beiden */const ru=st(.1,.62,k),vz=1.0*st(-.25,.12,k)*(1-st(.6,1,k)),L=[mix(-.75,-1.0,k),mix(2.95,YH,ru),vz],R=[mix(.7,1.0,k),mix(3.1,YH,ru),vz];tuch(L,R,q=>-.12*sin(q*PI)*(1-k)+.05*sin(q*11-t*13)*(1-k));const wb=st(16.95,17.25,t);b.L=[...lin(vor(b,-.3,.38,1.42),[R[0]+.03,R[1],ZT+.3],wb),1];b.R=[...lin(vor(b,.3,.38,1.42),[R[0]+.03,R[1],ZT-.3],wb),1];a.R=[...lin(vor(a,.3,.5,1.4),[L[0],L[1],ZT+vz+.3],wb),1];a.L=[...lin(vor(a,-.3,.5,1.4),[L[0],L[1],ZT+vz-.3],wb),1];if(E.bei(16.05)){E.laut('wisch',.6);E.staub(.15,0,.4,8,'krume',1.4)}}
    if(E.bei(T-.3-.14))E.wolke(0,ZT,.7,1);if(E.bei(T-.3)){E.staub(0,ZT,.7,14,'saege',1);E.laut('plopp',.4)}}}}
 /* ---------- LADESTELLE: feststampfen ----------
    Jedes Mal, wenn Kalle den schweren Stampfer fallen lässt, hüpft Benno mitsamt Pflasterstein und Kaffeebecher in die Luft */
 {const K=[-1.05,-.35],B0=[.85,-.55],D=2.0,N=8,KX=1.72,
   teile={flaeche:(b,C)=>{b.blob(1.0,C.so,0,-.02,0,1.75,.05,.75,[.6,.72,.72],.08,5,4);for(let i=0;i<26;i++){const a=i*2.4,q=Math.sqrt((i+.5)/26);b.blob(.03+.012*(i%3),C.sn,cos(a)*q*1.6,.035,sin(a)*q*.66,1.2,.6,1,[.95,.9,.82],.2,i,1)}},
    pflaster:(b,C)=>{b.boxC(.3,.13,.26,C.sn,0,0,0,0,0,0,[1.0,.97,.92],.045)},
    stampfer:(b,C)=>{b.cylC(.17,.19,.42,C.wd,0,.21,0,0,0,0,14,H2);for(const y of[.06,.36])b.cylC(.195,.198,.05,C.dk,0,y,0,0,0,0,18,1.6);b.cylC(.03,.034,.85,C.wd,0,.82,0,0,0,0,8,H);b.cylC(.026,.026,.62,C.wd,0,1.14,0,0,0,PI/2,8,H)},
    kiste:(b,C)=>{for(let i=0;i<3;i++)b.boxC(.44,.1,.32,C.wd,0,.055+i*.108,0,0,0,0,H.map(v=>v*(1-.06*(i%2))),.01);b.boxC(.47,.03,.35,C.wd,0,.345,0,0,0,0,H2,.008)}};
  SZ.stampfen={teile,feld:[-1.75,2.1,-1.2,.75],T:N*D+8.6,T1:N*D+1.5,start:[[K[0],K[1],.35],[B0[0],B0[1],0]],lampe:[-1.7,.5],
   satz:[['Und … hopp! Fest wie Beton.','Da kann de dickste Trecker drauf stehn.','Wat hüpfste denn so, Benno?','Gleichmäßig muss dat sein.'],['Uff! Vorsicht!','Mein Kaffee!','Der Stein lag doch schon richtig …','Ich glaub, ich hab Schluckauf.']],
   spiel(S,a,b,t,E,T){const solo=!b,neu=t>T-.4,ende=N*D,i=Math.min(N-1,Math.floor(t/D)),u=t-i*D,ar=t<ende;E.t('flaeche',0,.1,0,.12);const ta=i%3,/* allein liegen die Steine schon, er stampft einen nach dem anderen fest */pq=j=>[.38+(j%4)*.33+(j>3?.16:0),.1+(j>3?.28:0)],st_=j=>j<0||j>=N?[K[0],K[1]]:[pq(j)[0]-.36,pq(j)[1]-.5],wo=!solo?K:ar?[0,1].map(q=>mix(st_(i-1)[q],st_(i)[q],st(0,.42,u))):[0,1].map(q=>mix(st_(N-1)[q],K[q],st(.2,1.2,t-ende))),sx=solo?wo[0]+.36:K[0]+.42+.12*(ta-1),sz=solo?wo[1]+.5:K[1]+.5+.05*ta;
    // Stampfer: heben, halten, fallen
    const hub=ar?st(.25,1.05,u)*(1-(u>1.25?cl((u-1.25)/.13)**2:0)):0,sto=ar&&u>1.38?Math.exp(-(u-1.38)*6)*Math.abs(sin((u-1.38)*11)):0;a.x=wo[0];a.z=wo[1];a.gehn=solo&&(ar?u<.42:t-ende>.2&&t-ende<1.2)?1:0;a.yaw=zu(a,wo[0]+.42,wo[1]+.5)*.9;
    const G2=ende+.8,rueck=!solo&&t>G2;let ky=0;if(!solo&&t>ende){const g=t-ende;const s2=cl((g-2.62)/.4);ky=(g>2.62&&g<3.02?.2*sin(s2*PI):0);a.y=ky}
    const by=.03+.42*hub+ky*1.2+(solo&&ar?.09:0);E.t('stampfer',0,sx,by,sz,a.yaw+PI/2*0);a.R=[sx-cos(a.yaw)*.25,by+1.15,sz+sin(a.yaw)*.25,1];a.L=[sx+cos(a.yaw)*.25,by+1.15,sz-sin(a.yaw)*.25,1];a.hy+=-.1+.12*hub;a.tp+=.16-.14*hub;a.ll=.12*(1-hub);a.lr=-.12*(1-hub);a.np=.1-.14*hub;
    if(ar&&E.bei(i*D+1.38)){E.laut('fall',.55);E.laut('klopf',.25);E.staub(sx,sz,.25,9,'krume',.04)}
    // Pflaster
    const m=solo?N:neu?0:ar?i+(u>1.0?1:0):N,pp=j=>[.38+(j%4)*.33+(j>3?.16:0),.055,.1+(j>3?.28:0)];const hop=(k)=>.16*k;for(let j=0;j<m;j++){const q=pp(j);if(solo){const f=neu?0:ar?(j<i||j===i&&u>1.38?1:0):1;E.t('pflaster',j,q[0],q[1]+.075*(1-f)+.03*sto*(j===i?0:1),q[2],.06*sin(j*3)+.1*(1-f)*sin(j*5+1),.16*(1-f)*sin(j*2.3+1),.14*(1-f)*cos(j*3.1))}else E.t('pflaster',j,q[0],q[1]+(j===m-1?.14:.03)*sto,q[2],.06*sin(j*3),j===m-1?.3*sto:0,0)}if(!solo)for(let j=0;j<8-m-(ar&&u>.3&&u<=1?1:0);j++)E.t('pflaster',20+j,KX+.0+(j%2-.5)*.32,.065+.13*(j>>1),-.75,.05*(j%3));
    if(solo){return}
    E.t('kiste',0,KX,0,-.12,.1);const kb=.36+.3*sto,ge=t-ende,tr=berg(5.75,6.1,6.6,6.95,ge),KB=[KX,kb+(t>ende?.22*berg(2.62,2.8,2.85,3.02,ge):0),-.1],PB={...b,x:1.0,z:B0[1],yaw:.55,y:0},HB=vor(PB,.1,.42,1.05),MB=vor(PB,.02,.74,1.24),BE=ge>5.3&&ge<7.1?lin(lin(KB,HB,berg(5.38,5.75,6.95,7.05,ge)),MB,tr):KB,mix3=(p,q,k)=>[p[0]-.02,p[1]+.06,p[2]-.03];E.t('becher',0,...BE,1,-.5*tr);if(E.bei(ende+6.3))E.laut('tipp',.2);
    const hu=sto*.3;b.x=B0[0]+(ar?.0:0);b.z=B0[1];if(ar){const q=pp(i),ho=berg(.0,.3,.42,.72,u),bx=j=>j<0?B0[0]:.62+.192*(j%4);b.x=mix(bx(i-1),bx(i),st(0,.34,u))+.3*ho;b.yaw=mix(0,PI/2+.35,ho);b.gehn=u<.2||u>.5&&u<.75?1:0;hocke(b,.68);b.tp+=.42;b.y=hu;const st0=[KX-.05,.3,-.72],p=u<.32?st0:u<.7?lin(st0,vor(b,0,.45,.72),st(.32,.6,u)):lin(vor(b,0,.45,.72),[q[0],q[1]+.03,q[2]],st(.65,1.0,u));if(u>.3&&u<=1)E.t('pflaster',19,...p,b.yaw*.5);const w=st(.05,.25,u)*(1-st(1.36,1.4,u));b.R=[p[0]-cos(b.yaw)*.14,p[1]+.05,p[2]+sin(b.yaw)*.14,w];b.L=[p[0]+cos(b.yaw)*.14,p[1]+.05,p[2]-sin(b.yaw)*.14,w];if(sto>.03){const z=st(1.36,1.44,u)*(1-st(1.65,1.95,u));b.R=[...vor(b,.5,.2,1.3),z];b.L=[...vor(b,-.5,.2,1.3),z];b.np=-.2*z}else b.np=.12}
    else{// Rache: Benno steht auf, holt Schwung und stampft selber auf
     const g=t-ende;b.x=mix(1.3,1.0,st(.0,.5,g));b.yaw=mix(0,-.75,st(.1,.6,g));huefte(b,berg(.5,.9,2.0,2.3,g));b.np=.08;const he=berg(1.9,2.4,2.5,2.62,g);b.lr=1.25*he;b.kr=1.3*he;b.hy+=.04*he;b.tp-=.1*he;b.la=.1;if(he>0){b.L=[...vor(b,-.5,.1,1.35),he];b.R=[...vor(b,.5,.1,1.35),he]}if(E.bei(ende+2.62)){E.laut('fall',.6);E.staub(b.x-.2,b.z+.25,.3,10,'krume',.04)}
     const er=berg(2.62,2.72,3.2,3.6,g);if(er>.01){a.np=-.2*er;a.ny=.5*er}a.ny=Math.max(a.ny,.55*berg(3,3.4,6.8,7.4,g));a.yaw=mix(a.yaw,.7,berg(3,3.4,6.8,7.4,g));lach(b,berg(3.6,3.9,4.7,5.0,g),t);const la=berg(4.2,4.5,5.1,5.4,g);{/* Feierabend: Benno trinkt seinen Kaffee, Kalle wischt sich die Stirn */const n=berg(5.0,5.4,7.0,7.4,g);b.yaw=mix(b.yaw,.55,n);if(n>0&&g>5.0){b.R=null;b.L=[...mix3(BE,KB,1),n]}const wi=berg(5.3,5.7,6.7,7.1,g);if(wi>0){a.R=[...vor(a,.42+.06*sin(t*5),.42,1.86),wi];a.np=-.06*wi;a.hy-=.03*wi}}a.hy+=.014*sin(t*17)*la;a.tp+=.05*sin(t*17)*la;if(g>7.4){b.yaw=mix(-.75,0,st(7.4,8,g));b.x=mix(1.0,.62,st(7.4,8.2,g));b.gehn=g<8.2?1:0}}
    if(E.bei(T-.4-.14))E.wolke(.9,.2,.8,.1);if(E.bei(T-.4)){E.staub(.9,.2,.8,16,'krume',.1);E.laut('plopp',.4)}}}}
 /* ---------- HUNDEHÜTTE: Platz! ----------
    Kalle nagelt das Dach, Benno probiert aus, ob man davor gut sitzen kann. Braver Benno! */
 {const HX=-.62,HZ=-.35,K=[-1.52,-.65],B0=[.55,-.2],V=[.42,.3],
   teile={huette:(b,C)=>{const W=1.1,Hh=.78,D=.8;for(const s of[-1,1])for(let i=0;i<5;i++)b.boxC(.04,.15,D,C.wd,s*W/2,.1+i*.155,0,0,0,0,H.map(v=>v*[1,.94,1.05,.97,1.02][i]),.008);for(let i=0;i<5;i++)b.boxC(W,.15,.04,C.wd,0,.1+i*.155,-D/2,0,0,0,H2,.008);for(let i=0;i<5;i++)b.boxC(W,.15,.04,C.wd,0,.1+i*.155,D/2,0,0,0,H.map(v=>v*[1.03,.95,1,.93,1.04][i]),.008);{const tor=(w,h)=>{const s=new THREE.Shape();s.moveTo(-w,0);s.lineTo(w,0);s.lineTo(w,h);s.absarc(0,h,w,0,PI,false);s.lineTo(-w,0);return s};b.g(new THREE.ExtrudeGeometry(tor(.33,.36),{depth:.03,bevelEnabled:false,curveSegments:14}),C.wd,0,.07,D/2+.005,0,0,0,1,1,1,H2);b.g(new THREE.ExtrudeGeometry(tor(.26,.36),{depth:.008,bevelEnabled:false,curveSegments:14}),C.dk,0,.07,D/2+.032,0,0,0,1,1,1,.45)}b.boxC(W+.02,.05,D+.02,C.wd,0,.03,0,0,0,0,H2,.01);const g=new THREE.Shape();g.moveTo(-W/2,0);g.lineTo(W/2,0);g.lineTo(0,.42);g.closePath();for(const z of[-D/2-.02,D/2-.02])b.g(new THREE.ExtrudeGeometry(g,{depth:.04,bevelEnabled:false}),C.wd,0,.85,z,0,0,0,1,1,1,H);
      const h=new THREE.Shape();h.absarc(-.09,.03,.045,PI/2,PI*1.5,false);h.lineTo(.09,-.015);h.absarc(.09,.03,.045,-PI/2,PI/2,false);h.closePath();b.g(new THREE.ExtrudeGeometry(h,{depth:.012,bevelEnabled:false}),C.wh,0,1.0,D/2+.03,0,0,0,1,1,1,KREM);b.boxC(.24,.04,.012,C.wh,0,1.01,D/2+.036,0,0,0,KREM,.004)},
    dachb:(b,C)=>{b.boxC(.16,.03,.98,C.wd,0,0,0,0,0,0,[1.12,.42,.3],.008)},
    napf:(b,C)=>{b.cyl(.15,.19,.1,C.wh,0,.05,0,20,[.45,.66,.95]);b.cyl(.13,.13,.012,C.wd,0,.1,0,18,[.7,.45,.3]);for(let i=0;i<8;i++)b.blob(.028,C.wd,cos(i*2.4)*.07,.115,sin(i*2.4)*.07,1.2,.8,1,[.95,.62,.4],.2,i,1)}};
  SZ.platz={teile,feld:[-2.1,2.2,-1.2,.95],T:27,T1:18,start:[[K[0],K[1],.9],[B0[0],B0[1],-1]],lampe:[-2.0,.5],
   satz:[['Sitz! … Fein, Benno.','Dat Dach muss dicht sein, nasser Hund müffelt.','Der Knochen über der Tür, dat is Handarbeit.','Passt da auch’n großer rein?'],['Wuff!','Da würd ich auch einziehen.','Schön kuschelig hier.','Ich teste nur den Platz.']],
   spiel(S,a,b,t,E,T){const solo=!b,neu=t>T-.4;E.t('huette',0,HX,0,HZ);
    // Dachbretter: Kalle legt und nagelt, links und rechts je vier
    const wi=.652,slot=j=>{const s=j<4?-1:1,k=(j%4+.5)/4*.72;return[HX+s*(.58-k*cos(wi)+.02),.86+k*sin(wi)*1.0+.02,HZ,-s*-wi]},D=2.1,n=8,j0=Math.min(n,Math.floor(t/D)),gag=!solo&&t>8.4&&t<21.2;let j=solo?j0:t<8.4?j0:t<21.2?4:Math.min(n,4+Math.floor((t-21.2)/1.35)),u=solo||t<8.4?t-j*D:(t-21.2)%1.35;
    for(let q=0;q<n;q++){if(neu||q>=j)continue;const p=slot(q);E.t('dachb',q,p[0],p[1],p[2],0,0,q<4?wi:-wi)}for(let q=0;q<(neu?8:n-j-(gag?0:u>.3?1:0));q++)E.t('dachb',10+q,-1.85,.05+.035*q,.2,.35+.05*(q%3));
    a.x=K[0];a.z=K[1];a.yaw=.95;
    if(j<n&&!gag&&!neu){const sch=t>=21.2&&!solo,f=sch?1.35/2.1:1,v=u/f,p=slot(j),l0=[-1.85,.2,.2],bu=berg(.0,.3,.4,.75,v);a.yaw=mix(zu(a,l0[0],l0[2]),zu(a,HX,HZ+.1),st(.4,.75,v)*(1-st(1.95,2.1,v)));hocke(a,.6*bu);a.tp+=.5*bu+.15*st(.7,1,v);const br=vor(a,0,.42,1.05),z=v<.35?l0:v<.8?lin(l0,br,st(.35,.7,v)):lin(br,p,st(.75,1.1,v));if(v>.3)E.t('dachb',19,...z,mix(.35,0,st(.5,1,v)),0,(j<4?wi:-wi)*st(.8,1.1,v));const w=st(.05,.3,v)*(1-st(1.15,1.3,v));a.L=[z[0]+.02,z[1]+.03,z[2]-.2,Math.max(w,.8*berg(1.1,1.2,1.85,2,v))];a.R=[z[0]-.05,z[1]+.03,z[2]+.2,w];if(v>1.15)hau(E,a,[p[0]-.02,p[1]+.03,p[2]+.1],schlag((v-1.2)%.4,.4)*.45,berg(1.15,1.28,1.85,2.0,v));for(const q of[1.5,1.9])if(E.bei(t-u+q*f)){E.laut('klopf',.35);E.staub(p[0],p[2]+.1,.07,3,'saege',p[1])}}
    else if(!gag||solo){huefte(a,berg(n*D+.2,n*D+.6,T-.9,T-.5,t))}
    if(solo)return;
    E.t('napf',0,HX-.12,0,.62);
    if(t<9.2){geh(b,t,[[0,...B0],[9.2,...B0]],zu({x:B0[0],z:B0[1]},HX,HZ)+.25);huefte(b,berg(.3,.8,2.8,3.2,t));b.np=.16*berg(3.2,3.6,6.5,7,t);b.ny=-.1+.15*sin(t*.9);const den=berg(4,4.4,7.6,8,t);if(den>0){b.R=[...vor(b,.06,.36,1.44),den];b.L=[...vor(b,-.2,.3,1.0),den]}}
    else{geh(b,t,[[9.2,...B0],[10.2,...V],[20.0,...V],[21.0,...B0]],.0);if(t>21.3)b.yaw=zu(b,HX,HZ)+.25;
     const s=berg(10.7,11.3,19.0,19.7,t);if(t>10.5&&t<20)b.yaw=0;hocke(b,1.0*s);b.tp+=.12*s;const pf=.03*sin(t*8)*berg(12,12.4,13.6,14,t);if(s>0){b.R=[...vor(b,.17,.36,.68+pf+.24*0),s];b.L=[...vor(b,-.17,.36,.68-pf),s]}b.nr=.24*berg(11.6,12,12.9,13.3,t)-.24*berg(13.3,13.7,14.4,14.8,t);b.np=-.12*s+.12*berg(17.0,17.2,17.5,17.8,t)*sin(t*12);b.hy+=.02*Math.max(0,sin(t*8))*berg(12,12.4,13.6,14,t);
     if(E.bei(12.0)||E.bei(12.45)){E.laut('wuff',.4);b.np=-.2}
     // Kalle kommt rum, sagt Sitz, tätschelt den Hut, gibt ein Stück Brot
     const KP=[1.93,.02];if(t>9.2&&t<21.2){geh(a,t,[[9.2,...K],[9.7,-1.1,-1.05],[10.8,1.35,-1.05],[11.4,...KP],[18.9,...KP],[19.5,1.35,-1.05],[20.6,-1.1,-1.05],[21.1,...K]],t<19?-.95:.95);if(t>11.3&&t<18.9)a.yaw=-.95;const ze=berg(11.0,11.4,12.6,13,t);if(ze>0)a.L=[...vor(a,-.12,.5,1.42),ze];/* Kalle hält ein Stück Brot hoch, wirft es, und Benno schnappt es aus der Luft */const hz=berg(13.5,13.95,15.85,16.2,t),ho=vor(a,-.66,.5,1.62+.03*sin(t*4)),wu=st(15.25,15.5,t)*(1-st(15.5,15.7,t)),hw=lin(ho,vor(a,-.62,-.05,1.66),wu),hv=lin(hw,vor(a,-.12,.55,1.3),st(15.5,15.72,t));if(hz>0)a.L=[...hv,hz];
      const mu=S.X&&S.X[1]?kopf(S.X[1],0,-.22,.5):[V[0],1.3,V[1]+.5],fl=cl((t-15.68)/.6);if(t>13.75&&fl<1)E.t('brot',0,...(fl>0?bogen(vor(a,-.12,.55,1.34),mu,.75,fl):[hv[0],hv[1]+.07,hv[2]]),a.yaw+fl*5,fl*7,0,1.25);const gu=berg(13.7,14.1,15.6,15.8,t);b.ny=.5*gu;b.np-=.14*gu;const sn=berg(16.05,16.2,16.3,16.5,t);b.np-=.2*sn;b.hy+=.1*sn;b.ny+=.35*sn;if(E.bei(16.28)){E.laut('knirsch',.35)}if(E.bei(16.8)||E.bei(17.25)){E.laut('knirsch',.25);for(let z=0;z<4;z++)E.krume(V[0],1.1,V[1]+.5,(Math.random()-.5)*.6,.4,.3,.02,0xe0b878,.7)}if(E.bei(14.2))E.laut('wuff',.3);
      lach(a,berg(17.6,17.9,18.6,18.9,t),t)}}
    if(E.bei(T-.4-.14))E.wolke(HX,HZ,.7,1);if(E.bei(T-.4)){E.staub(HX,HZ,.7,16,'saege',1);E.laut('plopp',.4)}}}}
 /* ---------- FISCHERHÜTTE: das Boot streichen ----------
    Kalle stützt sich auf und schaut aufs Wasser. Benno streicht einfach weiter, auch über Kalles Hand */
 {const BZ=.05,K=[-1.62,-.6],B0=[1.2,-.62],LB=1.3,HP=[-.8,.955,-.12],TO=[2.0,.1],
   prof=x=>{const q=cl(1-Math.pow(Math.abs(x)/1.32,2.6));return[.44*Math.pow(q,.7)+.02,.36*Math.pow(q,.6)+.02]},
   teile={pinselb:(b,C)=>{b.cylC(.02,.026,.24,C.wd,0,.05,0,0,0,0,9,H);b.cylC(.046,.043,.07,C.sn,0,-.1,0,0,0,0,11,EIS);b.boxC(.085,.12,.045,C.st,0,-.18,0,0,0,0,[.9,.74,.5],.014);b.boxC(.088,.07,.05,C.wh,0,-.215,0,0,0,0,BLAU,.016)},
    boot:(b,C)=>{const n=22,m=8;const mach=(c,s,t0)=>{const V=[],I=[];for(let i=0;i<=n;i++){const x=-1.32+2.64*i/n,[w,h]=prof(x);for(let k=0;k<=m;k++){const a=PI*k/m;V.push(x*(1+.0),.62+Math.sin(a)*h*s+.05*Math.pow(Math.abs(x)/1.32,3)*-1,-Math.cos(a)*w*s)}}for(let i=0;i<n;i++)for(let k=0;k<m;k++){const u=i*(m+1)+k;I.push(u,u+1,u+m+1,u+1,u+m+2,u+m+1)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(V,3));g.setIndex(I);const h=g.toNonIndexed();h.computeVertexNormals();h.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(h.attributes.position.count*2),2));b.g(h,c,0,0,0,0,0,0,1,1,1,t0)};mach(C.wd,1,H);b.cylC(.03,.03,2.3,C.wd,0,.985,0,0,0,PI/2,8,H2);for(let i=0;i<9;i++){const x=-1.12+i*.28,[w,h]=prof(x);b.g(new THREE.TorusGeometry(1,.02,4,16,PI),C.wd,x,.62,0,0,PI/2,0,w+.004,h+.004,.6,H2)}for(const z of[-1,1])for(let i=0;i<10;i++){const x0=-1.32+i*.264,x1=x0+.264,[w0]=prof(x0),[w1]=prof(x1);b.boxC(Math.hypot(.264,w1-w0)+.01,.05,.04,C.wd,(x0+x1)/2,.62,z*(w0+w1)/2,0,-z*Math.atan2(w1-w0,.264),0,H2,.008)}for(const x of[-.72,.72]){b.boxC(.09,.09,1.0,C.wd,x,.57,0,0,0,0,H2,.012);for(const z of[-1,1])b.boxC(.06,.6,.06,C.wd,x,.27,z*.36,z*.2,0,0,H,.01)}},
    lack:(b,C)=>{/* ein Streifen Farbe: Länge 1/10 des Boots, wird je Abschnitt eigens geformt */},
    hand2:(b,C)=>{b.orb(.15,C.wh,0,0,0,1,1,1,BLAU,16);for(const[x,l]of[[-.05,.09],[.045,.14]]){b.cylC(.016,.02,l,C.wh,x,-.13-l/2,.02,0,0,0,8,BLAU);b.orb(.027,C.wh,x,-.13-l,.02,1,1.25,1,BLAU,9)}}};
   for(let i=0;i<10;i++)teile['lack'+i]=(b,C)=>{const n=3,m=8,s=1.03,x0=-1.3+.26*i,V=[],I=[];for(let q=0;q<=n;q++){const x=x0+.262*q/n,[w,h]=prof(x);for(let k=0;k<=m;k++){const a=PI*(.1+.8*k/m);V.push(x,.62+Math.sin(a)*h*s+.008,-Math.cos(a)*w*s)}}for(let q=0;q<n;q++)for(let k=0;k<m;k++){const u=q*(m+1)+k;I.push(u,u+1,u+m+1,u+1,u+m+2,u+m+1)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(V,3));g.setIndex(I);const h=g.toNonIndexed();h.computeVertexNormals();h.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(h.attributes.position.count*2),2));b.g(h,C.wh,0,0,0,0,0,0,1,1,1,BLAU)};delete teile.lack;
  SZ.boot={teile,feld:[-2.6,2.3,-1.15,.75],T:27,T1:20,start:[[K[0],K[1],.3],[B0[0],B0[1],-.3]],lampe:[-1.75,.45],
   satz:[['Schöner Tach heute, woll?','Meine Hand! Benno!!','Zweimal streichen, sonst säuft se ab.','Blau wie de Sommer.'],['Oh. Das war gar nicht das Boot.','Immer schön in eine Richtung.','Wie soll es denn heißen?','Steht dir gut, das Blau.']],
   spiel(S,a,b,t,E,T){const solo=!b,neu=t>T-.4;const LS=m=>{if(m&&m.scale)m.scale.x*=LB};LS(E.t('boot',0,0,0,BZ));E.t('topf',0,TO[0],0,TO[1]);
    const P=solo?a:b,f=neu?0:solo?cl((t-.6)/(T-4)):t<10.5?.62*cl((t-.6)/9.9):t<16?mix(.62,.8,st(11,12.4,t)):.8+.2*cl((t-19)/5.4),nL=f*10,xP=(1.3-2.6*f)*LB;for(let i=0;i<10;i++)if(9-i<nL-.02)LS(E.t('lack'+i,0,0,0,BZ));
    // Der Pinsel wandert mit der Farbkante von rechts nach links
    const mal=(Q,w,x,frei,px)=>{const y=.62+prof(x/LB)[1]*.98,s=sin(t*6),h=[x+.03,y+.2-.05*Math.abs(s),BZ-.02+.2*s];if(!frei){Q.x=px!==undefined?px:Math.min(1.5,x+.48);Q.z=-.66;Q.yaw=-.3}Q.tp+=.24*w;Q.np=.08;Q.R=[h[0],h[1]+.03,h[2],w];E.t('pinselb',0,...lin(vor(Q,.2,.32,1.0),h,w),0,s*.35,0);if(!frei)Q.gehn=0;if(w>.8&&E.bei(Math.floor(t/.524)*.524+.2))E.laut('wisch',.07)};
    if(solo){mal(a,t<T-2.6?st(.1,.5,t):1-st(T-2.6,T-2.2,t),Math.max(-1.35,xP));huefte(a,berg(T-2.3,T-1.9,T-.9,T-.6,t),0,1);return}
    // Kalle stützt sich auf und schaut in die Ferne
    a.x=K[0];a.z=K[1];const druck=t>13.4;const ruht=st(1.2,1.8,t)*(1-st(13.0,13.2,t));a.yaw=.15;a.L=[HP[0],HP[1]+.03,HP[2],ruht];a.tp+=.1*ruht;a.tr=-.03*ruht;a.ny=-.75*berg(1.6,2.2,11.9,12.3,t);a.np=-.06*berg(1.6,2.2,11.9,12.3,t);huefte(a,ruht,1,0);if(t<1.4)huefte(a,1-st(.9,1.3,t));
    const zur=t>24.9;if(zur)geh(b,t,[[24.9,-2.6*.5*LB+.48,-.66],[25.0,-2.6*.5*LB+.48,-.66],[T-.1,...B0]],-.3);mal(b,berg(.1,.5,12.5,12.9,t)+berg(18.6,19,24.5,24.9,t),t<14?Math.max(-.6,xP):xP,zur,t>12.5&&t<18.8?mix(mix(-.12,.35,st(12.9,13.4,t)),xP+.48,st(17.7,18.6,t)):undefined);if(t>12.5&&t<18.8){b.yaw=-.5;if(t>17.7&&t<18.6)b.gehn=1}
    // Die Hand bekommt Farbe ab
    const farb=t>11.4&&t<24.6;const HA=a.L;if(farb){const g=t;if(t>12.0&&t<13.0){a.ny=0;a.np=.22*berg(12,12.4,12.9,13.1,t)}if(t>=12.95){const h=berg(12.95,13.15,16.4,16.9,t),q=vor(a,-.28,.4,1.42+.02*sin(t*14)*berg(13.2,13.4,14.4,14.8,t));a.L=[...lin([HP[0],HP[1]+.03,HP[2]],q,st(12.95,13.15,t)),h];a.ny=.35*h;a.np=.02;const w=berg(17.0,17.4,19.4,19.9,t);if(t>16.9){a.L=[...vor(a,-.12+.04*sin(t*13),.36,.92),w];a.R=[...vor(a,.1-.04*sin(t*13),.38,.92),w];a.ny=0;a.np=.14*w}}
     const m=S.X&&S.X[0]?hand(S.X[0],-1):null;if(m)E.t('hand2',0,m[0],m[1],m[2],a.yaw,0,0,t<19.6?1:mix(1,.01,st(19.0,19.6,t)))}
    if(E.bei(13.0)){E.laut('plopp',.5)}
    if(t>13&&t<18.6){const e=berg(13.3,13.5,14.4,14.8,t);b.L=[...vor(b,-.12,.36,1.46),e];b.np=-.05*e;const l=berg(14.8,15.1,16.8,17.2,t),r=b.R;lach(b,l,t);b.R=[...vor(b,.2,.32,1.0),1];const sch=berg(15.2,15.6,16.4,16.8,t);a.nr=.12*sch}
    if(t>16.9){geh(a,t,[[16.9,...K],[18.5,-2.5,-.1],[25.5,-2.5,-.1],[T-.1,...K]],t<25.5?.75:.15);}if(t>20.4)huefte(a,berg(20.4,20.9,25,25.4,t));if(t>24.8){const z=berg(24.9,25.2,26,26.4,t);b.L=[...vor(b,-.34,.1,.8),z];b.R=[...vor(b,.2,.32,1.0),1]}
    if(E.bei(T-.4-.14))E.wolke(0,BZ,1.5,.9);if(E.bei(T-.4)){E.staub(0,BZ,1,16,'saege',.9);E.laut('plopp',.4)}}}}
 /* ---------- ANGELSTEG: der Holzbart ----------
    Kalle schält den Pfahl, die Späne fliegen, und einer landet genau unter Bennos Nase */
 {const LZ=.05,YL=.86,LX=-.42,K=[-1.28,-.66],B0=[1.4,-.58],D=1.7,
   teile={boecke:(b,C)=>{for(const x of[-.85,.85]){for(const s of[-1,1]){b.boxC(.075,1.02,.075,C.wd,x,.5,s*.14,s*.42,0,0,H2,.012)}b.boxC(.06,.06,.5,C.wd,x,.34,0,0,0,0,H,.01)}},
    pfahl:(b,C)=>{b.cylC(.115,.13,2.5,C.wd,0,0,0,0,0,PI/2,13,BORKE);for(const[x,a]of[[-.4,.6],[.3,2],[.8,-.4],[-.9,1.6]])b.cylC(.03,.035,.05,C.wd,x,cos(a)*.12,sin(a)*.12,a,0,0,7,[.5,.4,.34]);b.cylC(.105,.105,.012,C.wd,1.25,0,0,0,0,PI/2,13,H)},
    blank:(b,C)=>{b.cylC(.122,.126,.21,C.wd,0,0,0,0,0,PI/2,13,H.map(v=>v*1.06))},
    zieh:(b,C)=>{b.boxC(.46,.012,.055,C.sn,0,0,0,0,0,0,EIS,.004);for(const s of[-1,1])b.cylC(.022,.026,.15,C.wd,s*.24,.0,-.07,PI/2-.1,0,s*.12,8,H2)},
    span:(b,C)=>{const p=[];for(let i=0;i<=20;i++){const a=i*.62,r=.045+.0012*i;p.push(new THREE.Vector3(-.1+.01*i,cos(a)*r,sin(a)*r))}const cu=new THREE.CatmullRomCurve3(p);b.g(new THREE.TubeGeometry(cu,40,.013,4),C.wd,0,0,0,0,0,0,1,1,1.0,[1.35,1.12,.78])},
    bart:(b,C)=>{for(const s of[-1,1]){const p=[];for(let i=0;i<=14;i++){const q=i/14,a=q*5.2;p.push(new THREE.Vector3(s*(.02+.17*Math.min(1,q*1.6)+(q>.55?.05*sin((q-.55)*9):0)),-.02*sin(q*3)+(q>.55?.06*(1-cos((q-.55)*9)):0),-.06*Math.min(1,q*1.6)**2))}b.g(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p),26,.027,6),C.wd,0,0,0,0,0,0,1,1,1,[1.3,1.06,.72])}},
    haufen2:(b,C)=>{for(let i=0;i<26;i++){const a=i*2.4,r=.55*Math.sqrt(i/26);b.g(new THREE.TorusGeometry(.04+.01*(i%3),.011,4,10,4.6),C.wd,cos(a)*r,.03+.04*(1-r/.55),sin(a)*r*.6,i,i*2,i*1.3,1,1,1,[1.3-.1*(i%3),1.06-.08*(i%3),.72-.05*(i%3)])}}};
  SZ.schaelen={teile,feld:[-1.95,2.4,-1.1,.7],T:27.4,T1:9*D+3,start:[[K[0],K[1],0],[B0[0],B0[1],-.35]],lampe:[-1.6,.5],
   satz:[['Rinde muss ab, sonst fault der Pfahl.','Steht dir, der Bart!','Lange Späne, dat is de Kunst.','Der Steg hält, bis de Fische lachen.'],['Hömma, ich bin der Kalle!','Kitzelt ganz schön, so ein Bart.','Hier riecht’s nach Wald.','Bin ich jetzt auch Meister?']],
   spiel(S,a,b,t,E,T){const solo=!b,neu=t>T-.4;{const m1=E.t('boecke',0,LX+.5,0,LZ);if(m1&&m1.scale)m1.scale.x*=1.34;const m2=E.t('pfahl',0,LX+.46,YL+.12,LZ);if(m2&&m2.scale)m2.scale.x*=1.3}const gag=!solo&&t>8.5&&t<18.7,tz=solo?t:t<8.5?t:t<18.7?8.5-.001:t-10.2,i=Math.min(8,Math.floor(tz/D)),u=tz-i*D,fertig=tz>=9*D;const nn=neu?0:fertig?9:i+(u>1.05?1:0);for(let j=0;j<nn;j++)E.t('blank',j,LX-.9+.215*j,YL+.12,LZ);if(nn&&!neu)E.t('haufen2',0,LX,0,LZ+.42,0,0,0,.4+.07*nn);
    // Kalle zieht das Messer in kurzen Zügen zu sich
    const xk=LX-.9+.215*Math.min(8,i);a.x=mix(xk-.0,xk+.215,st(1.35,1.65,u)*(i<8&&!gag?1:0))+.04;a.gehn=u>1.35&&u<1.65&&!gag&&i<8?1:0;a.z=-.66;a.yaw=0;if(!solo&&t>25.7)geh(a,t,[[25.7,xk+.04,-.66],[T-.1,...K]],0);
    if(!fertig&&!gag&&!neu){const k=st(.25,.5,u)*0+(u<.45?0:u<1.05?st(.45,1.05,u):1-st(1.1,1.45,u)),z=mix(LZ+.1,LZ-.11,k),y=YL+.245-.02*k,x=a.x-.04;E.t('zieh',0,x,y,z,0,.25*k,0);a.R=[x-.24,y+.02,z-.13,1];a.L=[x+.24,y+.02,z-.13,1];a.tp+=.36-.16*k;hocke(a,.12);if(E.bei(t-u+.5)&&u<1.05)E.laut('saege',.18);if(u>.5&&u<1.3){const q=cl((u-.5)/.8);E.t('span',0,x+.05,y+.06+.22*q-.75*q*q,z+.05+.75*q,q*5,q*7,q*3,.5+.6*Math.min(1,q*2))}}
    else E.t('zieh',0,LX,YL+.255,LZ,.1);
    if(solo){huefte(a,berg(9*D+.2,9*D+.6,T-1.7,T-1.4,t));if(t>T-1.4)geh(a,t,[[T-1.4,xk+.04,-.66],[T-.1,LX-.86,-.66]],0);return}
    {const w=j=>Math.max(B0[0],LX-.9+.215*j+1.42);b.x=neu?B0[0]:t>25.7?mix(w(8),B0[0],st(25.7,26.8,t)):mix(w(i),w(Math.min(8,i+1)),gag?0:st(1.35,1.65,u));b.gehn=t>25.7&&t<26.8?1:0}b.z=B0[1];b.yaw=-.5;const bv=b.x-B0[0];const ha=t<8.4?1:0;if(t<8.6||t>19){const w=t<8.6?st(0,.3,t)*(1-st(8.3,8.6,t)):st(19,19.4,t)*(1-st(25.4,25.7,t));b.R=[.86+bv,YL+.26,LZ-.06,w];b.L=[1.1+bv,YL+.26,LZ-.02,w];b.tp+=.22*w;b.np=.12*w;b.ny=.1*sin(t*.8)}
    if(gag){const g=t-8.5,m0=S.X&&S.X[1]?kopf(S.X[1],0,-.13,.455):[B0[0],1.8,B0[1]+.4];
     // Kalle zieht einen besonders langen Span, er segelt hoch und bleibt hängen
     if(g<1.1){const k=st(.2,.8,g),z=mix(LZ+.1,LZ-.13,k);a.R=[a.x-.28,YL+.27,z-.13,1];a.L=[a.x+.2,YL+.27,z-.13,1];a.tp+=.36-.2*k;if(E.bei(8.8))E.laut('saege',.3)}
     const fl=cl((g-.75)/1.25);if(g>.75&&fl<1){const p=bogen([a.x+.1,YL+.3,LZ],m0,.75,fl);E.t('span',0,...p,fl*7,fl*9,0,1.25)}
     if(fl>=1&&g<9.2){const w=g>8.6?st(8.6,9.2,g):0;E.t('bart',0,m0[0],m0[1]-1.0*w*w*1.4,m0[2]+.15*w,b.yaw+(S.X[1]&&S.X[1].H?0:0)+b.ny,.0,.06*sin(t*20)*berg(2.0,2.1,2.4,2.8,g)+w*2)}
     if(E.bei(10.5)){E.laut('tipp',.5)}b.ny=0;b.np=.0;b.yaw=mix(-.5,.0,st(1.2,1.8,g)*(1-st(9.3,9.9,g)));const sch=berg(2.0,2.1,2.5,2.9,g);schreck(b,sch*.8);
     // Er schielt, probiert den Bart aus und spielt Kalle
     const zw=berg(3.6,4.0,5.6,6.0,g);if(zw>0){b.R=[m0[0]-.24-.02*sin(t*6),m0[1]+.03,m0[2]+.02,zw];b.L=null;b.nr=.08*sin(t*3)*zw;b.np=-.06*zw}const st1=berg(6.0,6.4,8.2,8.6,g);huefte(b,st1);b.tp-=.12*st1;b.np-=.1*st1;b.hy+=.02*st1;b.nr+=.06*sin(t*5)*st1;const nie=berg(8.4,8.55,8.7,9.1,g);b.np+=.3*nie;b.tp+=.2*nie;if(E.bei(17.0)){E.laut('wisch',.5)}
     a.x=xk+.04;if(g>1.4){a.yaw=mix(0,.75,st(1.4,1.8,g)*(1-st(9.3,9.9,g)));lach(a,berg(2.6,3.0,4.6,5,g),t);const zu2=berg(5.2,5.6,7.8,8.2,g);if(zu2>0){a.L=[...vor(a,-.05,.4,1.5+.0),0];a.R=[...vor(a,.14+.05*sin(t*5),.42,1.44),zu2];a.np=-.05*zu2;a.nr=.08*sin(t*5)*zu2}}}
    if(E.bei(T-.4-.14))E.wolke(0,LZ,1.1,1);if(E.bei(T-.4)){E.staub(0,LZ,1.1,18,'saege',1);E.laut('plopp',.4)}}}}
 /* ---------- BRÜCKE: die lange Bohle ----------
    Benno sägt, Kalle macht Pause und sitzt auf dem falschen Ende. Der Kaffee überlebt */
 {const YB=.62,BZ=0,SX=.4,XE=2.0,K=[1.36,-.02],B0=[-.42,-.62],
   teile={bock2:(b,C)=>{for(const z of[-.26,.26])for(const s of[-1,1])b.boxC(.07,.86,.07,C.wd,0,.36,z,s*.62,0,0,H2,.012);b.boxC(.07,.07,.6,C.wd,0,.28,0,0,0,0,H,.012);b.boxC(.09,.09,.72,C.wd,0,.55,0,0,0,0,H,.012)},
    bohle:(b,C)=>{b.boxC(1,.09,.42,C.wd,0,0,0,0,0,0,H,.004);for(const x of[-.35,.05,.3])b.boxC(.09,.006,.07,C.wd2,x,.047,.06*(x>0?-1:1),0,0,0,[.95,.86,.76],.002)},
    saege2:(b,C)=>{b.boxC(.78,.14,.01,C.sn,0,-.02,0,0,0,-.05,EIS,.002);for(let i=0;i<15;i++)b.boxC(.03,.03,.012,C.sn,-.36+i*.052,-.095-.0025*i*1.0+.02,0,0,0,PI/4,EIS,.001);b.boxC(.05,.24,.045,C.wd,-.42,.0,0,0,0,.1,H2,.014);b.boxC(.05,.13,.04,C.wd,.4,.02,0,0,0,-.1,H2,.012)}};
  SZ.bohlen={teile,feld:[-1.85,2.3,-1.15,.95],T:25,T1:15,start:[[K[0],K[1],0],[B0[0],B0[1],0]],lampe:[-1.75,.45],
   satz:[['Ich mach ma eben Pause.','Wieso guckste so, Benno?','Eiche. Da kann ne Kuh drüber laufen.','Autsch. Aber der Kaffee is noch drin!'],['Gleich bin ich durch!','Sitzt du da bequem, Kalle?','Ratsch, ratsch, ratsch …','Oh. Du hast auf dem Ende gesessen.']],
   spiel(S,a,b,t,E0,T){/* alles etwas schräg, dann sieht man Säge und Bohle besser */const DR=.3,c_=cos(DR),s_=sin(DR),dr=(x,z)=>[x*c_-z*s_,x*s_+z*c_],E=Object.create(E0);E.t=(n,i,x,y,z,ry=0,...r)=>{const q=dr(x,z);return E0.t(n,i,q[0],y,q[1],ry-DR,...r)};E.staub=(x,z,...r)=>{const q=dr(x,z);E0.staub(q[0],q[1],...r)};E.krume=(x,y,z,...r)=>{const q=dr(x,z);E0.krume(q[0],y,q[1],...r)};
    const solo=!b,neu=t>T-.4,FA=solo?10.6:11.6,s=cl((t-.8)/(FA-1)),ab=t>FA&&!neu,g=t-FA,f=ab?cl(g/.26):0;E.t('bock2',0,-1.05,0,BZ);E.t('bock2',1,.1,0,BZ);
    // Die Bohle: links fest, rechts das Ende, das gleich abfällt
    const teil=(i,x,y,l,rz)=>{const m=E.t('bohle',i,x,y,BZ,0,0,rz);if(m&&m.scale)m.scale.x*=l};teil(0,(-1.5+SX)/2,YB+.02,SX+1.5,0);const he=solo?0:st(19.1,20.1,t);if(he>0&&!neu){const m=E.t('bohle',1,mix(1.25,1.12,he),mix(.16,.83,he)+.12*sin(he*PI),mix(BZ,.62,he),-1.15*he,0,mix(-.13,PI/2,he));if(m&&m.scale)m.scale.x*=XE-SX-.01}else{const w=ab?-.42*f:-.035*s*s,x=(SX+XE)/2;teil(1,x+.05*f,mix(YB+.02-.02*s,.16,f*f),XE-SX-.01,ab?-.13*f:w)}
    // sägen
    const P=solo?a:b;P.x=B0[0];P.z=B0[1];P.yaw=.5;const ar=t<FA&&!neu,w=(solo?st(.2,.6,t):st(.1,.5,t))*(1-st(FA,FA+.4,t)),k=sin(t*5.2),q=[SX,YB+.13-.16*s,BZ-.05+.12*k];if(ar||g<.3){E.t('saege2',0,q[0],q[1],q[2]-.02,-PI/2,0,-.18);const h=[q[0]-.0,q[1]+.05,q[2]-.44];P.R=[h[0]-.02,h[1]+.04,h[2],w];P.L=[SX-.42,YB+.1,BZ+.02,w];P.tp+=.3+.07*k;P.np=.14;hocke(P,.14);if(ar&&E.dt&&Math.random()<.45)E.krume(SX,YB-.02,BZ+(Math.random()-.5)*.2,(Math.random()-.5)*.3,.1,(Math.random()-.5)*.3,.02,0xe6c890,.6);if(ar&&E.bei(Math.floor(t/1.208)*1.208+.3))E.laut('saege',.2)}else E.t('saege2',0,-.75,YB+.08,BZ,.2,PI/2,0);
    if(E.bei(FA))E.laut('bruch',.5);if(E.bei(FA+.26)){E.laut('fall',.6);E.staub(1.1,BZ,.5,14,'krume',.08)}
    if(solo){huefte(a,berg(FA+.5,FA+.9,T-1,T-.6,t));a.np=.12*berg(FA+.5,FA+.9,T-1,T-.6,t)}
    else{// Kalle sitzt mit seinem Becher auf dem Ende
     const auf=st(17.6,18.5,t),sy=mix(YB+.07,.21,f*f);a.x=K[0]+.4*auf;a.z=mix(K[1]+.1,.42,auf);a.yaw=mix(-.1,-.9,auf);sitz(a,sy,1-auf);if(auf>0&&auf<1){a.tp+=.5*sin(auf*PI)}a.tp+=.0;const wu=.06*Math.exp(-Math.max(0,g-.26)*4)*sin(g*22)*(g>.26?1:0);a.hy+=wu*.6;if(!ab){const bl_=.24*sin(t*2.2);a.kl-=.72+bl_;a.kr-=.72-bl_;a.la=a.ra=.14;a.ny=.3*sin(t*.6);a.np=-.05}else{a.kl-=mix(.72,1.12,f)*(1-auf);a.kr-=mix(.72,1.12,f)*(1-auf);a.la=.16*(1-auf);a.ra=.16*(1-auf);a.ll+=.05*(1-auf)}
     const sch=berg(FA+.02,FA+.12,FA+.5,FA+.9,t),trink=berg(3.4,3.8,4.6,5,t)+berg(7.6,8,8.8,9.2,t)+berg(FA+3.1,FA+3.5,FA+4.4,FA+4.8,t),be=lin(vor(a,.17+.34*st(18.5,19,t),.36,1.06),vor(a,.04,.72,1.24),trink),h=lin(be,vor(a,.74,.42,1.72),sch),bw=neu?0:1;if(!neu){const m=sch>.02&&S.X&&S.X[0]?hand(S.X[0],1):null;if(m)E0.t('becher',0,m[0],m[1]-.04,m[2],a.yaw-DR);else E.t('becher',0,h[0],h[1]-.07,h[2],a.yaw,-.35*trink);a.R=[h[0]-.03,h[1]-.02,h[2],1];a.np+=-.1*trink}
     if(sch>0){a.L=[...vor(a,-.55,.15,1.35),sch];a.tp-=.2*sch}
     const bl=berg(FA+1.2,FA+1.6,FA+2.6,FA+3,t);a.ny=bl*-.6;const da=berg(FA+3.0,FA+3.3,FA+4.6,FA+5,t);
     // Benno merkt es
     b.yaw=mix(.5,.95,berg(FA+.5,FA+.9,18.8,19.3,t));const er=berg(FA+.5,FA+.75,FA+1.8,FA+2.2,t);if(er>0){b.R=[...vor(b,.14,.36,1.5),er];b.L=[...vor(b,-.14,.36,1.5),er]}const la=berg(FA+2.4,FA+2.8,FA+4.2,FA+4.6,t);lach(b,la,t);
     const ho=berg(18.6,19.0,19.2,20.1,t),hw=st(18.7,19.05,t)*(neu?0:1);if(hw>0){hocke(a,.7*ho);a.tp+=.45*ho;a.yaw=mix(-.9,-.25,st(18.5,19,t));a.L=[...lin([1.35,.24,.2],[1.27,1.2,.72],he),hw];a.np=.12*berg(19.8,20,20.6,21,t);a.ny=.45*berg(19.8,20.1,20.7,21,t);if(E.bei(20.1))E.laut('klopf',.35)}if(t>20.8){huefte(b,berg(20.9,21.3,T-1.2,T-.8,t));lach(a,berg(21,21.4,23.4,23.8,t)*.8,t);if(hw>0)a.L=[1.27,1.2,.72,hw]}if(neu){a.x=K[0];a.z=mix(.42,K[1]+.1,0)}}
    for(const P of[a,b])if(P){const q=dr(P.x,P.z);P.x=q[0];P.z=q[1];P.yaw-=DR;for(const h of['L','R'])if(P[h]){const z=dr(P[h][0],P[h][2]);P[h]=[z[0],P[h][1],z[1],P[h][3]]}}
    if(E.bei(T-.4-.14))E.wolke(.4,BZ,1,.8);if(E.bei(T-.4)){E.staub(.4,BZ,1,18,'saege',.8);E.laut('plopp',.4)}}}}
 /* ---------- HOFSCHILD: Willkom… ----------
    Benno malt große, schöne Buchstaben. So große, dass das letzte Stück nicht mehr draufpasst */
 {const FX=-.3,FZ=0,YW=.52,YB=1.06,K=[-1.42,-.12],B0=[.92,.34],px=cos(YW),pz=-sin(YW),nx=sin(YW),nz=cos(YW),pt=(u,y,d)=>[FX+px*u+nx*d,y,FZ+pz*u+nz*d],
   L=[['W',-.62,.0,.22,.36],['I',-.45,.0,.05,.36],['L',-.35,.0,.12,.36],['L',-.19,.0,.12,.36],['K',-.02,.0,.15,.36],['O',.18,.0,.16,.36],['M',.39,.0,.18,.36],['M',.62,.13,.12,.13],['E',.62,-.045,.1,.12],['N',.62,-.21,.1,.12]],
   F={W:[[0,1,.25,0],[.25,0,.5,.7],[.5,.7,.75,0],[.75,0,1,1]],I:[[.5,0,.5,1]],L:[[0,1,0,0],[0,0,1,0]],K:[[0,0,0,1],[0,.42,1,1],[.3,.58,1,0]],O:[[.2,0,.8,0],[.8,0,1,.3],[1,.3,1,.7],[1,.7,.8,1],[.8,1,.2,1],[.2,1,0,.7],[0,.7,0,.3],[0,.3,.2,0]],M:[[0,0,0,1],[0,1,.5,.35],[.5,.35,1,1],[1,1,1,0]],E:[[0,0,0,1],[0,1,1,1],[0,.5,.8,.5],[0,0,1,0]],N:[[0,0,0,1],[0,1,1,0],[1,0,1,1]]},
   teile={staffelei:(b,C)=>{for(const s of[-1,1])b.boxC(.06,1.5,.06,C.wd,s*.5,.74,-.05,-.08,0,s*-.05,H2,.012);b.boxC(.055,1.45,.055,C.wd,0,.7,-.42,.3,0,0,H2,.012);b.boxC(1.5,.06,.12,C.wd,0,.70,.02,0,0,0,H,.012);{const h=new THREE.Shape();h.moveTo(0,-.05);h.bezierCurveTo(-.12,.05,-.05,.11,0,.05);h.bezierCurveTo(.05,.11,.12,.05,0,-.05);b.g(new THREE.ExtrudeGeometry(h,{depth:.03,bevelEnabled:false}),C.rd,0,1.47,-.03,0,0,0,1.1,1.1,1,[1.1,.6,.55])}},
    pinselg:(b,C)=>{b.cylC(.02,.026,.26,C.wd,0,.06,0,0,0,0,9,H);b.cylC(.042,.04,.07,C.sn,0,-.1,0,0,0,0,11,EIS);b.boxC(.075,.12,.04,C.st,0,-.18,0,0,0,0,[.9,.74,.5],.014);b.boxC(.078,.06,.045,C.dk,0,-.22,0,0,0,0,[.55,1.5,.75],.014)},
    tafelb:(b,C)=>{for(let i=0;i<3;i++)b.boxC(1.55,.195,.045,C.wd,0,.86+i*.2,.0,0,0,0,[KREM,[.96,.92,.82],KREM][i],.01);for(const s of[-1,1])b.boxC(.06,.64,.06,C.wd,s*.79,1.06,.0,0,0,0,H,.012);for(const y of[.735,1.385])b.boxC(1.64,.05,.07,C.wd,0,y,0,0,0,0,H,.014)}};
   L.forEach((l,i)=>{teile['bu'+i]=(b,C)=>{const[z,x,y,w,h]=l,d=Math.max(.018,h*.13);for(const[x0,y0,x1,y1]of F[z]){const ax=x-w/2+x0*w,ay=YB+y-h/2+y0*h,bx=x-w/2+x1*w,by=YB+y-h/2+y1*h;b.boxC(d,Math.hypot(bx-ax,by-ay)+d*.7,.008,C.dk,(ax+bx)/2,(ay+by)/2,.027,0,0,Math.atan2(-(bx-ax),by-ay),[.55,1.5,.75],.002)}}});
  const ZT=[[.6,2.0],[2.2,2.9],[3.1,4.0],[4.2,5.1],[5.3,6.6],[6.8,8.1],[8.3,9.8],[13.4,14.6],[14.9,15.8],[16.1,17.0]];
  SZ.schrift={teile,feld:[-1.95,1.6,-.85,.95],T:25,T1:21,start:[[K[0],K[1],.9],[B0[0],B0[1],-1.9]],lampe:[.42,.9],
   satz:[['Willkom. Da fehlt aber noch wat.','Schön schreiben kannste ja, Benno.','Vorher ausmessen, sach ich immer.','Hauptsache de Leute kommen.'],['Schön groß, damit man es liest!','Oh oh. Das wird eng.','Passt doch! Ungefähr.','W, I, L, L … wie geht’s weiter?']],
   spiel(S,a,b,t,E,T){const solo=!b,neu=t>T-.4,P=solo?a:b;E.t('staffelei',0,FX,0,FZ,YW);/* am Ende dreht Kalle die Tafel um: hinten ist sie noch leer */const TW=T-1.3,dw=PI*st(TW,TW+.8,t),oy=YB*(1-cos(dw)),oz=-YB*Math.sin(dw),TF=[FX+nx*oz,oy,FZ+nz*oz,YW,dw];E.t('tafelb',0,...TF);let akt=-1;for(let i=0;i<L.length;i++){if(dw<PI*.6&&t>ZT[i][0]+(ZT[i][1]-ZT[i][0])*.45)E.t('bu'+i,0,...TF,0,1);if(t>=ZT[i][0]&&t<ZT[i][1])akt=i}
    // malen: der Pinsel fährt den Buchstaben ab
    let n=0;while(n<L.length-1&&t>=ZT[n][1])n++;const l=L[n],u=cl((t-ZT[n][0])/(ZT[n][1]-ZT[n][0])),seg=F[l[0]],q=Math.min(seg.length-1,Math.floor(u*seg.length)),v=u*seg.length-q,x=l[1]-l[3]/2+mix(seg[q][0],seg[q][2],v)*l[3],y=YB+l[2]-l[4]/2+mix(seg[q][1],seg[q][3],v)*l[4];
    const pause=berg(9.9,10.3,12.7,13.2,t),ende=st(17.1,17.5,t),w=st(.2,.55,t)*(1-pause)*(1-ende),Pp=pt(x,y,.12),fx=cl((l[1]+.6)/1.25);
    P.x=mix(.24,B0[0]+.12,fx);P.z=mix(.66,.38,fx);P.x=solo?P.x:P.x;if(t>17.2)P.x=mix(P.x,B0[0]+.16,0);const y0=-1.75-.0;P.yaw=Math.atan2(Pp[0]-P.x,Pp[2]-P.z)*1+.25;const ru=vor(P,-.2,.32,1.02),hh=lin(ru,[Pp[0]+.05,Pp[1]+.0,Pp[2]+.08],w);P.L=[...hh,1];P.tp+=.06*w;P.np=.05+.02*sin(t*5);E.t('pinselg',0,...lin([ru[0],ru[1]+.1,ru[2]],[Pp[0]+.02,Pp[1]+.06,Pp[2]+.05],w),YW,.7*w,.4*w,.95);if(w>.8&&akt>=0&&E.bei(ZT[akt][0]+.2))E.laut('wisch',.08);
    const TOPF=solo?[1.42,.62]:null;if(solo)E.t('topf',0,TOPF[0]-.1,0,TOPF[1]+.1);
    if(pause>0){// Oh. Kein Platz mehr
     P.yaw=mix(P.yaw,-1.2,0);P.np+=-.05*pause;P.R=[...vor(P,.2+.03*sin(t*12),.08,1.72),pause];P.nr=-.14*pause;P.x+=.1*pause}
    if(ende>0){const s=berg(17.4,17.9,T-1.5,T-1,t);huefte(P,s,1,0);P.yaw=mix(P.yaw,-.55,s);P.np=-.06*s}
    if(!solo){// Kalle hält den Topf, schaut, dreht den Kopf mit
     a.x=K[0];a.z=K[1];a.yaw=.95;const z=vor(a,-.02,.36,.86),st_=berg(19.0,19.4,22.4,22.9,t);E.t('topf',0,z[0],z[1]-.06,z[2],.8);a.L=[z[0]+.05,z[1]-.03,z[2]-.12,1];a.R=[z[0]-.02,z[1]-.02,z[2]+.12,1];a.ny=.12*sin(t*.8);a.nr=.0;const zw=berg(10.8,11.2,12.8,13.2,t);a.ny=.3*zw+a.ny*(1-zw);if(zw>0){a.R=[...vor(a,.13+.04*sin(t*4),.4,1.42),zw];a.nr=.12*zw}a.nr+=.28*berg(17.6,18.1,18.8,19.2,t);if(st_>0){a.tp+=(.12+.05*sin(t*17))*st_;a.hy+=.013*sin(t*17)*st_;a.np-=.12*st_}const l2=berg(20.4,20.8,22.4,22.9,t);b.hy+=.012*sin(t*16)*l2;b.tp+=.05*l2*sin(t*16);b.np-=.06*l2;if(E.bei(20.2))E.laut('stern',.3)}
    {const h=berg(TW-.45,TW-.1,TW+.55,TW+.9,t);if(h>0){const u=-.7,q=pt(u,YB+.27*cos(dw),.08+.27*sin(dw)),k=[q[0]-.05,q[1],q[2]];if(!solo){a.R=null;a.L=[...k,h];a.R=[...vor(a,.16,.36,.86),1];a.np=.05}else a.R=[...pt(.7,YB+.27*cos(dw),.08+.27*sin(dw)),h]}if(E.bei(TW+.1))E.laut('knarz',.4);if(E.bei(TW+.8))E.laut('klopf',.4)}}}}
 /* ---------- ENTENTEICH: Schilf bündeln ----------
    Eine Ente sucht sich den schönsten Platz auf dem ganzen Bau: Bennos Hut */
 {const BX=0,BZ=.02,YB=.5,K=[-.95,-.5],B0=[.95,-.5],
   teile={gestell2:(b,C)=>{for(const x of[-.55,.55])for(const s of[-1,1])b.cylC(.032,.038,1.0,C.wd,x,.36,0,s*.62,0,0,8,H2);b.cylC(.03,.03,1.3,C.wd,0,.2,0,0,0,PI/2,8,H)},
    rohr2:(b,C)=>{for(let i=0;i<15;i++){const w=i*2.4,q=.085*Math.sqrt(i/15),y=sin(w)*q*.8,z=cos(w)*q*1.25;b.cylC(.011,.017,1.7+.1*(i%3),C.st,.02*(i%4),y,z,0,0,PI/2+.01*(i%3-1),5,[[.8,.74,.5],[.68,.66,.42],[.92,.82,.56]][i%3]);if(i%2)b.cylC(.03,.03,.17,C.wd,.86+.05*(i%4),y+.01,z,0,0,PI/2,7,[.62,.42,.3])}},
    band:(b,C)=>{b.g(new THREE.TorusGeometry(1,.1,6,20),C.st,0,0,0,0,PI/2,0,1,1,1.6,[1.05,.8,.45])},
    stapel:(b,C)=>{for(let k=0;k<5;k++){const y=.12+.2*(k>2?1:0),z=(k>2?k-3.5:k-1)*.24;for(let i=0;i<9;i++){const a=i*2.4,r=.1*Math.sqrt(i/9);b.cylC(.018,.022,1.35,C.st,.03*(i%3-1),y+sin(a)*r,z+cos(a)*r,0,0,PI/2,5,[[.8,.74,.5],[.68,.66,.42],[.92,.82,.56]][i%3])}for(const x of[-.35,.35])b.g(new THREE.TorusGeometry(.115,.014,6,16),C.st,x,y,z,0,PI/2,0,1,1,1,[.95,.7,.4])}},
    ente:(b,C)=>{b.orb(.17,C.wh,0,.15,0,.92,.78,1.3,[1,.98,.93],16);b.g(new THREE.ConeGeometry(.08,.16,10),C.wh,0,.2,-.23,-1.05,0,0,1,1,.6,[1,.98,.93]);for(const s of[-1,1]){b.orb(.13,C.wh,s*.115,.17,-.03,.34,.62,1.1,[.93,.9,.84],12);b.boxC(.05,.012,.08,C.or||C.rd,s*.06,.012,.05,0,0,0,[1.4,.75,.2],.005)}b.cylC(.055,.075,.17,C.wh,0,.27,.16,.2,0,0,12,[1,.98,.93])},
    entk:(b,C)=>{b.orb(.095,C.wh,0,0,0,.95,.95,1.02,[1,.98,.93],14);b.orb(.05,C.st,0,-.015,.105,1.0,.42,1.3,[1.55,.82,.2],10);for(const s of[-1,1]){b.orb(.016,C.dk,s*.07,.025,.05,.7,1,1,.4,8);b.orb(.005,C.wh,s*.079,.031,.056,1,1,1,1.4,5)}}},
   bez=(p,m,q,k)=>[0,1,2].map(i=>(1-k)*(1-k)*p[i]+2*k*(1-k)*m[i]+k*k*q[i]),
   ente=(E,p,yaw,o={})=>{E.t('ente',0,p[0],p[1]+(o.hop||0),p[2],yaw,0,o.wack||0,1.15);const c=cos(yaw),s=sin(yaw),kz=.2+.05*(o.vor||0),ky=.4-.08*(o.vor||0)+(o.hop||0);E.t('entk',0,p[0]+s*kz*1.15,p[1]+ky*1.12,p[2]+c*kz*1.15,yaw+(o.ny||0),o.np||0,0,1.15)};
  SZ.schilf={teile,feld:[-1.75,2.0,-1.1,.95],T:26,T1:15,start:[[K[0],K[1],.7],[B0[0],B0[1],-.7]],lampe:[-1.7,.6],
   satz:[['Nich bewegen, Benno. Se guckt.','Schilf hält dat Wasser ab, seit tausend Jahren.','Schön fest binden, sonst rutscht et.','Dein Hut hat jetz Federn.'],['Sitzt die da etwa auf mir?','Pst … nicht erschrecken.','Quak. Entschuldigung.','Ist sie schon weg?']],
   spiel(S,a,b,t,E,T){const solo=!b,neu=t>T-.4;E.t('gestell2',0,BX,0,BZ);const D=4.0,ta=solo?t:t<8?t:t<20.6?8-.001:t-12.6,i=Math.min(solo?2:2,Math.floor(ta/D)),u=ta-i*D,LG=[-1.38,.32];
    // Bündel wächst: hinlegen, zusammendrücken, zubinden
    const lag=neu?0:Math.min(3,i+(u>1.1?1:0)),gag=!solo&&t>=8&&t<20.6,fest=i>=2||gag?1:0;for(let j=0;j<lag;j++)E.t('rohr2',j,BX,YB+.075*j+.07,BZ+(j-1)*.03,0,j*1.3);for(let j=0;j<(neu?3:3-Math.min(3,i+(u>.35&&!gag?1:0)));j++)E.t('rohr2',6+j,LG[0]+.12,.1+.11*j,LG[1],.35,j);E.t('stapel',0,1.55,0,-.35,PI/2-.2);
    for(let j=0;j<(neu?0:Math.min(2,i));j++)E.t('band',j,BX+(j?.42:-.42),YB+.07,BZ,0,0,0,.15);
    a.x=K[0];a.z=K[1];if(!gag&&!neu&&ta<3*D){const bu=berg(.0,.3,.42,.75,u),yl=zu({x:K[0],z:K[1]},LG[0],LG[1]);a.yaw=mix(yl,.75,st(.4,.8,u)*(1-st(3.75,4,u)*(i<2?1:0)));hocke(a,.7*bu+.18);a.tp+=.5*bu+.2;const br=vor(a,.1,.4,.95),q=u<.35?[LG[0]+.12,.12,LG[1]]:u<.75?lin([LG[0]+.12,.12,LG[1]],br,st(.35,.7,u)):lin(br,[BX,YB+.05*i+.08,BZ],st(.7,1.1,u));if(u>.35&&u<=1.1)E.t('rohr2',9,...q,mix(.35,0,st(.4,1,u)),i*1.3);const w=st(.05,.3,u)*(1-st(1.2,1.4,u));a.R=[q[0]-.4,q[1]+.03,q[2]-.03,w];a.L=[q[0]-.05,q[1]+.03,q[2]-.05,w];
     // binden: ruhig, nur ein kleines Ziehen
     const bi=berg(1.6,1.95,3.2,3.6,u),z=sin(u*7)*.03;if(bi>0){a.L=[BX-.26,YB+.17+z,BZ-.06,bi];a.R=[BX-.56,YB+.15-z,BZ-.02,bi];if(u>2.6)E.t('band',4,BX+(i===1?.42:-.42),YB+.07,BZ,0,0,0,.15)}if(E.bei(t-u+1.1))E.laut('blatt',.35);if(E.bei(t-u+2.6))E.laut('knarz',.2)}
    else if(solo){huefte(a,berg(3*D+.2,3*D+.6,T-.9,T-.5,t));a.yaw=.6}
    if(solo){const z=t*.35;ente(E,[1.0+.25*sin(z),0,.5],1.2*Math.cos(z)>0?1.4:-1.4,{np:.3*Math.max(0,sin(t*2.1)),hop:.012*Math.abs(sin(t*6))});if(E.bei(6.2))E.laut('quak',.3);return}
    b.x=B0[0];b.z=B0[1];b.yaw=-.7;const HU=S.X&&S.X[1]?kopf(S.X[1],0,.5,0):[B0[0],2.5,B0[1]];
    if(!gag){const w=st(0,.3,t)*(neu?0:1);b.L=[BX+.68,YB+.14,BZ-.08,w];b.R=[BX+.3,YB+.15,BZ-.1,w];b.tp+=.34*w;hocke(b,.2*w);b.np=.1;b.ny=.1*sin(t*.8)}
    // die Ente: watschelt, schaut hoch, flattert auf den Hut, macht es sich gemütlich, fliegt wieder runter
    const g=t-8;if(!gag){const z=t<8?st(1,7.2,t):1-st(21,25,t),x=mix(1.75,1.35,z),lf=t<7.2&&t>1||t>21&&t<25;ente(E,[x,0,.62],t<8?(t<7.2?-1.4:-2.2):1.3,{hop:lf?.014*Math.abs(sin(t*7)):0,wack:lf?.07*sin(t*7):0,np:t>7.3&&t<8?-.4:.0});if(E.bei(7.4))E.laut('quak',.35)}
    else{const auf0=[1.35,0,.62];if(g<.5)ente(E,auf0,-2.4,{np:-.5});else if(g<1.3){const k=(g-.5)/.8;ente(E,bez([1.35,0,.62],[HU[0]+.95,HU[1]+.95,HU[2]+.35],HU,st(0,1,k)),-2.0,{wack:.16*sin(t*40),np:-.2})}else if(g<11.0){const s=g>8.7?0:1;ente(E,[HU[0],HU[1]-.02+.012*sin(t*3),HU[2]],b.yaw+.25*sin(g*.9),{ny:.6*sin(g*1.3),np:.5*berg(4.4,4.7,5.4,5.7,g)*(.6+.4*sin(t*9)),wack:.05*sin(t*9)*berg(1.3,1.5,2.2,2.6,g)})}else if(g<11.8){const k=(g-11)/.8;ente(E,bez(HU,[HU[0]+1.15,HU[1]+.75,HU[2]+.1],[1.35,0,.62],k*k*(3-2*k)),1.0,{wack:.16*sin(t*40)})}else ente(E,[1.35,0,.62],.6,{ny:.4*sin(g*2),hop:.02*Math.abs(sin(g*8))*(g<12.2?1:0)});
     if(E.bei(8.5)||E.bei(19.0))E.laut('wisch',.5);if(E.bei(9.6)||E.bei(12.6)||E.bei(19.9))E.laut('quak',.35);
     // Benno erstarrt, schielt nach oben, ganz vorsichtig
     const er=st(1.3,1.6,g)*(1-st(11,11.6,g));b.yaw=mix(-.7,-.15,er);const w0=1-st(1.2,1.5,g)+st(11.8,12.4,g);b.L=[BX+.68,YB+.14,BZ-.08,w0];b.R=[BX+.3,YB+.15,BZ-.1,w0];b.tp+=.34*w0;hocke(b,.2*w0+.08*berg(1.3,1.45,1.6,1.9,g));b.np=.1*w0-.1*er;if(er>0){b.L=[...vor(b,-.46,.14,.98+.02*sin(t*5)),er];b.R=[...vor(b,.46,.14,.98-.02*sin(t*5)),er]}b.nr=.05*sin(t*1.7)*er;
     // Kalle: Pst! und lacht in sich hinein
     a.yaw=mix(.75,1.15,st(1.4,1.9,g)*(1-st(11.6,12.2,g)));const ps=berg(2.0,2.4,4.6,5,g);if(ps>0){a.R=[...vor(a,.06,.42,1.45),ps];a.np=.04}lach(a,berg(5.4,5.8,8.2,8.6,g)*.85,t);const wk=berg(9.2,9.6,10.8,11.2,g);if(wk>0)a.R=[...vor(a,.28+.1*sin(t*8),.4,1.42),wk]}
    if(E.bei(T-.4-.14))E.wolke(BX,BZ,.6,.6);if(E.bei(T-.4)){E.staub(BX,BZ,.6,14,'saege',.6);E.laut('plopp',.4)}}}}
 /* ---------- RASTPLATZ: die Bank ----------
    Das Brett liegt schon auf dem Klotz, ist aber noch nicht fest. Benno setzt sich. Kalle setzt sich auch. Und dann wippen zwei erwachsene Männer */
 {const YB=.5,BZ=.0,K=[-1.2,-.2],B0=[1.35,-.2],SK=[-1.02,.02],SB=[1.02,.02],YR=1.12,
   teile={klotz:(b,C)=>{b.cylC(.2,.23,.42,C.wd,0,.21,0,0,0,0,14,BORKE);b.cylC(.195,.195,.02,C.wd,0,.425,0,0,0,0,14,H);b.g(new THREE.TorusGeometry(.12,.008,4,18),C.wd2,0,.437,0,PI/2,0,0,1,1,1,[1.1,1,.9]);b.g(new THREE.TorusGeometry(.06,.008,4,14),C.wd2,0,.437,0,PI/2,0,0,1,1,1,[1.1,1,.9])},
    brett2:(b,C)=>{b.boxC(2.5,.075,.42,C.wd,0,0,0,0,0,0,H,.02);for(const x of[-.7,.2,.85])b.boxC(.11,.006,.05,C.wd2,x,.04,.08*(x>0?1:-1),0,0,0,[.95,.86,.76],.002)},
    fuss:(b,C)=>{b.cylC(.12,.14,.42,C.wd,0,.21,0,0,0,0,11,BORKE);b.cylC(.115,.115,.02,C.wd,0,.425,0,0,0,0,11,H)}};
  SZ.bank={teile,feld:[-1.85,1.95,-1.0,.95],T:27,T1:13,start:[[K[0],K[1],.6],[B0[0],B0[1],-.6]],lampe:[-1.8,.65],
   satz:[['Eigentlich wird dat ne Bank.','Noch ma! Noch ma!','Probesitzen gehört dazu.','Dat erzählste keinem, Benno.'],['Huiii!','Du bist ja schwerer als ich!','Das ist besser als jede Bank.','Höher, Kalle!']],
   spiel(S,a,b,t,E,T){const solo=!b,neu=t>T-.4;E.t('klotz',0,0,0,BZ);a.x=K[0];a.z=K[1];a.yaw=.6;let r=0;
    if(solo){// Füße drunter, festnageln
     r=.17*(1-st(3.2,3.6,t));if(neu)r=.17;E.t('brett2',0,0,YB+.0+0*r,BZ,0,0,r);for(const[i,s,t0]of[[0,1,.4],[1,-1,3.2]]){/* die Klötze liegen bereit, er schiebt sie mit der Hand drunter */const p=[s*.95,0,BZ],l=[s*.62,0,-.98],k=neu?0:st(t0+1.0,t0+1.45,t),q=lin(l,p,k);E.t('fuss',i,...q);const w=neu?0:berg(t0+.75,t0+.98,t0+1.5,t0+1.75,t);if(w>0)a.R=[q[0],.3,q[2]-.1,w]}
     const w=berg(.5,.9,1.6,2,t)+berg(3.4,3.8,4.4,4.8,t);if(t<5.2)geh(a,t,[[0,...K],[.4,...K],[1.2,.8,-.6],[2.4,.8,-.6],[3.4,-.7,-.6],[5.2,-.7,-.6]],.1);else{a.x=-.7;a.z=-.6;a.yaw=.1}hocke(a,.55*berg(1.1,1.4,1.9,2.3,t)+.55*berg(3.8,4.1,4.6,5,t));a.tp+=.4*berg(1.1,1.4,1.9,2.3,t)+.4*berg(3.8,4.1,4.6,5,t);if(t>5.2){hau(E,a,[-.62,YB+.05,BZ-.05],schlag(t-5.4,.8)*.6,berg(5.2,5.5,10,10.4,t));for(let n=0;n<6;n++)if(E.bei(5.4+.8*(n+.75))){E.laut('klopf',.4);E.staub(-.62,BZ,.08,3,'saege',YB)}}if(E.bei(1.8)||E.bei(4.6))E.laut('klopf',.35);if(E.bei(T-.4-.14))E.wolke(0,BZ,.9,.5);if(E.bei(T-.4)){E.staub(0,BZ,.9,14,'saege',.5);E.laut('plopp',.4)}return}
    // Winkel des Bretts: + = links tief (Kalle), − = rechts tief (Benno)
    const R0=.19;const W=[[0,R0*.9],[2.2,R0*.9],[2.6,-R0],[7.0,-R0],[7.45,R0],[8.6,R0]];for(let i=1;i<W.length;i++)if(t<W[i][0]&&t>=W[i-1][0])r=mix(W[i-1][1],W[i][1],st(W[i-1][0],W[i][0],t));
    const wipp=t>8.6&&t<18.6;if(wipp)r=R0*cos((t-8.6)*PI*2/2.5);else if(t>=18.6)r=R0;if(t>=22&&!neu)r=mix(R0,0,st(22,22.6,t));if(neu)r=R0*.9;
    E.t('brett2',0,0,YB,BZ,0,0,r);const y=s=>YB+.04+s*.98*-Math.sin(-r)*1;// Höhe am Sitz: s=+1 rechts
    const hL=YB+.04-.98*sin(r),hR=YB+.04+.98*sin(r);
    // Benno setzt sich zuerst (rechts), Kalle danach (links)
    const sb=st(1.7,2.3,t)*(1-st(19.6,20.3,t)),sa=st(6.4,7.1,t)*(1-st(20.6,21.3,t));
    geh(b,t,[[0,...B0],[.5,...B0],[1.3,SB[0],SB[1]+.32],[19.7,SB[0],SB[1]+.32],[20.8,1.42,.25],[21.6,...B0],[27,...B0]],t<1.3?-.6:t<20.2?0:-.6);if(t>1.3&&t<20.2){b.yaw=mix(-.6,-YR,st(1.3,1.7,t));b.gehn=0;b.z=mix(SB[1]+.32,SB[1]-.02,sb)}sitz(b,Math.max(.02,hR),sb);
    geh(a,t,[[0,...K],[5.0,...K],[5.9,SK[0]-.2,.55],[6.2,SK[0],SK[1]+.32],[20.7,SK[0],SK[1]+.32],[21.6,-1.5,.2],[22.2,...K],[27,...K]],t<5?.75:.0);if(t>6.2&&t<21.2){a.yaw=mix(0,YR,st(6.2,6.6,t));a.gehn=0;a.z=mix(SK[1]+.32,SK[1]-.02,sa)}sitz(a,Math.max(.02,hL),sa);
    // unten Beine an, oben baumeln
    for(const[P,h,s]of[[b,hR,sb],[a,hL,sa]]){const ob=cl((h-YB+.05)/.2);/* oben hängen die Beine herunter, unten stehen die Füße auf der Erde */for(const k of['ll','lr'])P[k]=mix(P[k],mix(1.5,1.42,ob),s);for(const k of['kl','kr'])P[k]=mix(P[k],mix(.12,1.15,ob),s);P.la+=.3*s;P.ra+=.3*s;P.kl+=.22*sin(t*6)*ob*s;P.kr-=.22*sin(t*6)*ob*s;P.tp+=(h-YB)*.9*s}
    // Plumps: Benno erschrickt, dann hebt Kalles Seite … und umgekehrt
    const s1=berg(2.3,2.5,3.1,3.5,t);schreck(b,s1);if(E.bei(2.6)||E.bei(7.45)){E.laut('klopf',.5);E.staub(t<5?1.1:-1.1,BZ,.25,7,'krume',.05)}lach(a,berg(2.9,3.3,4.6,5,t),t);const s2=berg(7.15,7.35,7.8,8.2,t);schreck(b,s2*.9);
    if(wipp||t>8.2&&t<19){const w=berg(8.3,8.7,18.4,18.9,t);for(const[P,x,h]of[[a,-1,hL],[b,1,hR]]){const u=t*PI*2/2.5;const hh=h+(YB+.04-h)*.36+.07;P.L=[P.x-x*.38,hh,BZ-x*.17,w];P.R=[P.x-x*.38,hh,BZ+x*.17,w];P.tr+=-.6*r*w*0;P.np-=.08*w}
     // einer reißt oben die Arme hoch
     const ja=(P,t0)=>{const j=berg(t0,t0+.25,t0+.75,t0+1.05,t);if(j>0){P.L=[...vor(P,-.42,.2,1.75+P.hy*0),j];P.R=[...vor(P,.42,.2,1.75),j]}};ja(a,12.0);ja(b,13.3);ja(a,14.5);ja(b,15.8);for(let n=0;n<8;n++)if(E.bei(8.6+1.25*(n+1))){E.laut('knarz',.22);E.laut('tipp',.3)}}
    // Räuspern, aufstehen, unschuldig gucken, ein Fuß drunter
    if(t>19){const q=berg(21.8,22.2,25.6,26.2,t);huefte(a,q);a.ny=.5*berg(22.6,23,24,24.4,t);huefte(b,q);b.ny=-.5*berg(22.6,23,24,24.4,t);b.np=-.12*berg(24.2,24.5,25.4,25.8,t);a.np=-.12*berg(24.2,24.5,25.4,25.8,t);if(t>22&&!neu){const k=st(22,22.5,t);E.t('fuss',0,-.95,0,BZ,0,0,0,k);E.t('fuss',1,.95,0,BZ,0,0,0,k);if(E.bei(22.2)){E.laut('plopp',.5);E.staub(0,BZ,1,12,'saege',.2)}}}
    if(E.bei(T-.4-.14))E.wolke(0,BZ,.9,.5);if(E.bei(T-.4)){E.staub(0,BZ,.9,14,'saege',.5);E.laut('plopp',.4)}}}}
 /* ---------- AM HAUS ----------
    Bastian, 31.12.2026: „da sind soviele Fehler in den Animationen … dass ich mich frage ob das überhaupt Sinn macht bei jedem Gebäude eine Animation selber zu machen, ausserdem kann ich mir viele Animationen nicht in einer längeren Spanne vorstellen und für jedes Gebäude Upgrade gleich“
    Darum eine einzige Szene, die direkt an der Hauswand spielt: Kalle und Benno bauen ein neues Stück Wand an und streichen es. Wie weit es ist, sagt die echte Bauzeit: Wer nach zehn Minuten wiederkommt, sieht mehr Bretter.
    Die Szene besteht aus kurzen Handgriffen (CLIP), die sich abwechseln: Ist ein Brett fällig, kommt ein Brett, sonst wird nachgenagelt, gemessen, geschaut oder Pause gemacht. Material und Farbe wechseln je Gebäude und Stufe.
    Örtlich: z = 0 ist die Wand, +z zeigt zum Betrachter. Hinten die Wand, vorn der Holzstapel, auf dem sie auch sitzen */
 const AM={/* Material des Hauses und die Farbe, wenn sie ein Holzteil bauen. Neben Steinhäusern wechseln sich Fachwerk mit Ziegeln und eine Bretterwand von Stufe zu Stufe ab */haus:['stein','braun'],lager:['brett','braun'],ofen:['stein','braun'],kelterei:['brett','braun'],hofkueche:['stein','gruen'],molkerei:['stein','blau'],wassermuehle:['stein','braun'],huehner:['zaun','weiss'],kuehe:['zaun','weiss'],schweine:['zaun','braun'],trueffel:['zaun','gruen']};
 const AFB={weiss:[1.24,1.2,1.1],rot:[.78,.09,.06],braun:[.31,.115,.05],gruen:[.1,.36,.14],blau:[.2,.42,.8]};
 const BW=2.6,ZW=.1,SB=.5,SZ_=1.98;/* Breite der Wand, ihre Vorderseite, Höhe und Ort des Stapels */
 const nag=(b,C,s)=>{for(const x of[-.22*s,.5*s])for(const y of[-.07,.07])b.cylC(.02,.02,.012,C.dk,x,y,.03,PI/2,0,0,8,1.5)};
 const reihe_=(b,C,v)=>{/* ganze Reihe, jede zweite um einen halben Stein versetzt */for(let i=0;i<7+v;i++){const h=v&&(i===0||i===7);b.boxC(h?.165:.35,.13,.12,C.sn,v?h?(i?1:-1)*(BW/2-.093):-BW/2+i*.371:-BW/2+.186+i*.371,0,0,0,0,0,(i+v)%3===1?ROT2:(i+v)%3?ROT:[1.18,.38,.22],.014)}b.boxC(BW,.158,.1,C.sn,0,0,-.004,0,0,0,[1.06,1.02,.94],.003)};
 const AMT={
  rahmen:(b,C)=>{for(const x of[-1,1]){b.boxC(.13,2.42,.13,C.wd,x*(BW/2+.03),1.2,0,0,0,0,H,.018);b.cylC(.03,.03,.02,C.wd,x*(BW/2+.03),2.02,.07,PI/2,0,0,8,H2)}for(const x of[-.43,.43])b.boxC(.09,2.2,.08,C.wd,x,1.15,-.01,0,0,0,H2,.012);b.boxC(BW+.32,.14,.15,C.wd,0,2.44,0,0,0,0,H,.018);b.boxC(BW+.2,.12,.14,C.wd,0,.07,0,0,0,0,A,.015)},
  /* am Haus: dunkle Latten auf der alten Wand, sie verschwinden unter den Brettern */
  rahmend:(b,C)=>{for(const x of[-1,1])b.boxC(.09,2.14,.07,C.wd,x*(BW/2-.05),1.13,.03,0,0,0,A,.012);for(const x of[-.43,.43])b.boxC(.08,2.14,.06,C.wd,x,1.13,.03,0,0,0,A,.012);b.boxC(BW,.09,.1,C.wd,0,.05,.05,0,0,0,A,.012)},
  /* gemauert wird auf einem Streifen Bruchstein */
  sockel:(b,C)=>{for(let i=0;i<5;i++)b.boxC(BW/5-.012,.1,.17,C.sn,-BW/2+BW/10+i*BW/5,.052,.045,0,0,0,[.72+.05*(i%2),.74+.05*(i%2),.78+.04*(i%3)],.02)},
  /* freies Bauteil: zwei schräge Stützen dahinter, damit es sichtbar steht */
  stuetzen:(b,C)=>{for(const x of[-.86,.86]){b.boxC(.09,2.0,.09,C.wd,x,.9,-.46,.5,0,0,H2,.014);b.boxC(.09,.08,1.0,C.wd,x,.05,-.45,0,0,0,A,.014);b.cylC(.045,.06,.3,C.wd,x,.12,-.93,0,0,0,8,A)}},
  zrahmen:(b,C)=>{for(const x of[-1.3,-.43,.43,1.3]){b.boxC(.13,1.36,.13,C.wd,x,.66,-.01,0,0,0,H,.018);b.boxC(.17,.05,.17,C.wd,x,1.36,-.01,0,0,0,H2,.014)}},
  /* ein halbes Brett: 1,3 breit */
  halb:(b,C)=>{b.boxC(1.296,.278,.05,C.wd,0,0,0,0,0,0,H,.012);for(const[y,q]of[[-.05,.7],[.06,.45]])b.boxC(q,.007,.004,C.wd,.12*(y>0?-1:1),y,.026,0,0,.01,A,.001);b.cylC(.022,.022,.004,C.wd,.3,.04,.026,PI/2,0,0,9,[.8,.55,.36])},
  latte:(b,C)=>{b.boxC(1.296,.2,.05,C.wd,0,0,0,0,0,0,H,.012);b.boxC(.6,.007,.004,C.wd,.1,.03,.026,0,0,.01,A,.001)},
  naegell:(b,C)=>nag(b,C,-1),naegel:(b,C)=>nag(b,C,1),
  amstein:(b,C)=>{b.boxC(.35,.13,.12,C.sn,0,0,0,0,0,0,ROT,.014)},amhalb:(b,C)=>{b.boxC(.165,.13,.12,C.sn,0,0,0,0,0,0,ROT2,.014)},
  steinr:(b,C)=>reihe_(b,C,0),steinv:(b,C)=>reihe_(b,C,1),
  stapel:(b,C)=>{for(const x of[-.95,0,.95])b.boxC(.12,.12,.62,C.wd,x,.06,0,0,0,0,A,.012);for(let r=0;r<4;r++)for(let i=0;i<3;i++)b.boxC(BW-.03*((i+r)%3),.085,.2,C.wd,.02*((i*2+r)%3-1),.165+r*.092,-.21+i*.21,0,.004*(i-1),0,H.map(v=>v*(1-.05*((i+r)%3))),.012)},
  steinh:(b,C)=>{/* Ziegel auf der Palette */for(let i=0;i<4;i++)b.boxC(.12,.05,.46,C.wd,-.27+i*.18,.03,0,0,0,0,A,.01);for(let r=0;r<4;r++)for(let i=0;i<2;i++)for(let k=0;k<3;k++)b.boxC(.34,.13,.13,C.sn,-.18+i*.36,.12+r*.135,-.15+k*.15,0,.02*((i+r+k)%3-1),0,(i+r+k)%3?ROT:ROT2,.012)},
  quast:(b,C)=>{b.cylC(.022,.028,.3,C.wd,0,-.02,0,0,0,0,9,H2);b.boxC(.2,.06,.07,C.sn,0,.15,0,0,0,0,EIS,.012);b.boxC(.19,.13,.06,C.st,0,.235,0,0,0,0,[.98,.84,.62],.014)},
  waage:(b,C)=>{b.boxC(1.05,.1,.05,C.wd,0,0,0,0,0,0,[1.2,.92,.24],.012);b.cylC(.026,.026,.15,C.gl,0,.02,.028,0,0,PI/2,10,[.75,1.25,.5]);for(const x of[-.5,.5])b.boxC(.03,.11,.056,C.sn,x,0,0,0,0,0,EIS,.006)},
  mkelle:(b,C)=>{b.cylC(.024,.028,.16,C.wd,0,0,0,0,0,0,9,H2);b.cylC(.01,.01,.1,C.dk,0,.12,.02,.35,0,0,6,1.6);b.boxC(.13,.18,.014,C.sn,0,.25,.045,.1,0,0,EIS,.006)},
  mkuebel:(b,C)=>{const L=[[0,.01],[.15,.01],[.2,.26],[.185,.26],[.14,.04],[0,.04]].map(q=>new THREE.Vector2(...q));b.g(new THREE.LatheGeometry(L,18),C.dk,0,0,0,0,0,0,1,1,1,1.5);b.blob(.17,C.sn,0,.2,0,1,.25,1,[1.0,.97,.9],.12,5,2)}};
 for(const f in AFB){const F=AFB[f];
  AMT['anstrich_'+f]=(b,C)=>{/* ein Streifen Farbe auf sieben Brettern, Ursprung oben */for(let r=0;r<7;r++)b.boxC(.262,.277,.012,C.wh,0,-.14-r*.29,0,0,0,0,F.map(v=>v*(1-.025*(r%3))),.004)};
  AMT['zstrich_'+f]=(b,C)=>{for(let r=0;r<3;r++)b.boxC(.262,.2,.012,C.wh,0,-.1-r*.36,0,0,0,0,F,.004)};
  AMT['topf_'+f]=(b,C)=>{const L=[[0,0],[.125,0],[.13,.01],[.13,.25],[.12,.25],[.118,.03],[0,.03]].map(q=>new THREE.Vector2(...q));b.g(new THREE.LatheGeometry(L,20),C.sn,0,0,0,0,0,0,1,1,1,EIS);b.cylC(.119,.119,.02,C.wh,0,.2,0,0,0,0,20,F);b.boxC(.05,.13,.006,C.wh,.05,.18,.128,0,.35,0,F,.002);b.g(new THREE.TorusGeometry(.128,.008,5,18,PI),C.dk,0,.24,0,1.35,0,0,1,1,1,1.6)};
  AMT['borste_'+f]=(b,C)=>{b.boxC(.196,.08,.068,C.wh,0,.275,0,0,0,0,F,.014)}}
 const HX=1.28,HZ_=.8,VO=1.36,WY=s=>PI+s*DW,DW=1.02,links=P=>{P.L=P.R;P.R=null};/* Benno steht rechts und nimmt die linke Hand, sonst verdeckt er sie selbst *//* Platz an der Wand. Sie stehen schräg davor, so sieht man Gesicht und Werkzeug */
 const am={feld:[-2.15,2.15,.1,2.95],T:12,teile:AMT,lampe:[1.75,2.2],start:[[-HX,HZ_,WY(-1)],[HX,HZ_,WY(1)]],los:t=>t<.3,satz:[
   ['Dat wächst, siehste?','Benno, halt ma dat andere Ende.','Erst messen, dann meckern.','Noch zwei Reihen, dann gibbet Kaffee.'],['Kalle sacht, ich nagel schief. Stimmt gar nich.','Sitzt!','Riechste dat frische Holz?','Ich hab Farbe am Ohr, oder?']],
  /* p = wie viel der Bauzeit herum ist */
  p:(q,vor=0)=>{if(q.pT!=null)return q.pT;const r=GAME.bauRest&&GAME.bauRest(q.id);if(!r)return 0;const D=q.dau=r.rest/Math.max(.001,1-r.teil);return Math.min(1,r.teil+vor/Math.max(20,D))},
  art(q){if(q.am)return q.am;const M=AM[q.type]||AM.lager,zaun=M[0]==='zaun',frei=!zaun&&!q.flach,z=(GAME.S.obj[q.id]||{}).stars||0,m=frei&&z%2?'brett':M[0];return q.am={m,frei,f:m==='stein'?null:M[1],n:m==='stein'?52:zaun?6:14,y0:zaun?.32:.27,dy:zaun?.36:m==='stein'?.157:.29,o:zaun?1.14:2.15}},
  soll(q){/* wie weit die Wand sein soll, wenn der nächste Handgriff fertig ist */const p=am.p(q,14),W=am.art(q);return{n:Math.min(W.n,Math.floor((q.n0||0)+cl(p/(W.f?.58:.9))*(W.n-(q.n0||0)+.999))),f:!W.f?0:Math.min(10,Math.floor(cl((p-.6)/.34)*10.999)),p}},
  /* nächster Handgriff */
  neu(q){const W=am.art(q),zwei=q.zwei;let Z=am.soll(q);const e=q.hist||(q.hist=[]);if(q.n==null||!q.fest&&q.pT==null){if(q.dau)q.fest=1;/* kurze Bauzeit: Ein Teil hängt schon, damit alles fertig und gestrichen ist, bevor der Staub kommt */const da=am.p(q),k=W.m==='stein'?4:2,v=q.pT!=null||!q.dau?0:Math.max(0,W.n-k*Math.max(1,Math.floor(W.f?q.dau*.55/15:q.dau*.88/7.5)));q.n0=v;Z=am.soll(q);q.n=Math.max(v,Math.min(W.n,Math.floor(v+cl(da/(W.f?.58:.9))*(W.n-v+.999)))-(Z.n<W.n?2:0));if(W.m!=='stein'&&q.n<W.n)q.n-=q.n%2;q.fa=Math.max(0,Z.f-(Z.f<10?1:0))}
   if(!q.folge)q.folge=zwei?am.reihe:[0,1,2,3,4,5,6,7,8,9];
   if(q.clip){q.n=Math.max(q.n,q.nz||0);q.fa=Math.max(q.fa,q.fz||0)}
   q.nz=q.n;q.fz=q.fa;const malt=W.f&&Z.n>=W.n&&q.n>=W.n&&Z.p>.61;let c;
   if(q.test){c=q.test}else if(!malt&&q.n<Z.n&&!(e[0]==='mauern'&&e[1]==='mauern'&&Z.n<W.n&&Z.n-q.n<9)/* nach zweimal Mauern erst etwas anderes, die Steine kommen danach mit */||q.n<W.n&&Z.n>=W.n||q.n<2)c=W.m==='stein'?'mauern':'brett';
   else if(malt&&q.fa<Z.f)c='streichen';
   else{const L=(W.f&&(malt||q.n>=W.n)?['streichen','pause','schauen','streichen']:W.m==='stein'?['fugen','pause','waage','fugen','schauen']:['nageln','waage','pause','nageln','schauen']).filter(k=>e[0]!==k&&(k!=='pause'||!q.eng&&!e.slice(0,4).includes('pause')));c=L[Math.floor(Math.random()*L.length)]}
   e.unshift(c);e.length=Math.min(e.length,6);q.clip=c;const V=CLIP[c];q.T=zwei?V.T:V.T1||V.T;q.wahl=Math.random();
   if(c==='brett'){q.nz=Math.min(W.n,q.n+(zwei?2:1));if(zwei&&q.n%2)q.n--}
   if(c==='mauern')q.nz=Math.min(W.n,Math.max(q.n+1,Z.n));if(c==='streichen')q.fz=Math.max(q.fa,Z.f)},
  spiel(S,a,b,t,E,T){if(!S.clip)am.neu(S);const W=am.art(S),f=W.f,zaun=W.m==='zaun';
   // Grundstellung an der Wand
   a.x=-HX;a.z=HZ_;a.yaw=WY(-1);if(b){b.x=HX;b.z=HZ_;b.yaw=WY(1)}
   E.t(zaun?'zrahmen':W.frei?'rahmen':W.m==='stein'?'sockel':'rahmend',0,0,0,0);if(W.frei)E.t('stuetzen',0,0,0,0);E.t('stapel',0,0,0,SZ_);if(W.m==='stein'){E.t('steinh',0,-1.62,0,1.55,.1);E.t('steinh',1,1.62,0,1.55,-.1)}
   const Z=CLIP[S.clip].spiel(S,a,b,t,E,S.T||T,W)||{},n=Z.n??S.n,fa=Z.f??S.fa;
   // was schon hängt
   if(W.m==='stein'){const g=Math.floor(n/4),r=n%4;for(let i=0;i<g;i++)E.t(i%2?'steinv':'steinr',i,0,W.y0-.1+i*W.dy,ZW-.07);for(let i=0;i<r;i++){const p=am.stein(W,g*4+i,0),q=am.stein(W,g*4+i,1),T_=g%2&&!i?'amhalb':'amstein';E.t(T_,i,...p);if(q)E.t(T_,4+i,...q)}}
   else for(let i=0;i<n;i++){const x=(i%2?1:-1)*BW/4,y=W.y0+(i>>1)*W.dy;E.t(zaun?'latte':'halb',i,x,y,ZW-.03);E.t(i%2?'naegel':'naegell',i,x,y,ZW-.03)}
   // Anstrich: der letzte Streifen wächst von oben nach unten
   const st_=(i,k)=>{if(k<=.01)return;const m=E.t((zaun?'zstrich_':'anstrich_')+f,i,am.sx(i),W.o,ZW+(W.m==='stein'?.004:.002));if(m&&m.scale)m.scale.y=k*S.auf||.001};for(let i=0;i<Math.floor(fa);i++)st_(S.folge[i],1);if(Z.neuF)for(const[i,k]of Z.neuF)st_(i,k);
   if(f&&(n>=W.n||fa>0))for(const s of[-1,1])E.t('topf_'+f,s>0?1:0,s*1.12,SB+.03,SZ_-.1,s*.4)},
  reihe:[0,9,1,8,2,7,3,6,4,5],sx:i=>-BW/2+.13+i*.26,
  stein:(W,n,s)=>{const r=Math.floor(n/4),i=n%4,v=r%2,z=s?1:-1;if(s&&i===3&&!v)return null;return[v?z*(i?BW/2-i*.371:BW/2-.093):z*(BW/2-.186-i*.371),W.y0-.1+r*W.dy,ZW-.07]}};
 /* Ein Schritt zur Seite oder zurück, ohne sich umzudrehen */
 const schritt=(P,x,z,k)=>{const d=Math.hypot(x-P.x,z-P.z);P.x=mix(P.x,x,k);P.z=mix(P.z,z,k);if(k>.02&&k<.98&&d>.15)P.gehn=1};
 /* Stellt P so an die Wand, dass die Hand h wirklich erreicht: Kalle (s = -1) arbeitet rechts, Benno (s = 1) links. Unten kniet er sich hin und beugt sich vor. k = wie weit er schon da ist */
 const stell=(P,h,s,k,dreh=DW,fest)=>{const tief=cl((1.05-h[1])/.45),yw=PI+s*mix(dreh,Math.min(dreh,.5),tief),l=.26*tief,rx=s*cos(yw)*.25,rz=-s*sin(yw)*.25,Z0=.68,rem=Math.sqrt(Math.max(.04,.55-Math.pow(1.2-.2*tief-h[1],2))),dz=Z0+rz+cos(yw)*.5*l-h[2],dx=fest||Math.sqrt(Math.max(0,rem*rem-dz*dz))*.85;
  let px=h[0]+s*dx-rx-(fest?0:sin(yw)*.5*l);if(am.paar&&s*px<.75)px=s*.75;/* Hüte berühren sich nie */schritt(P,px,Z0,k);const d=((yw-P.yaw+PI)%TAU_+TAU_)%TAU_-PI;P.yaw+=d*k;if(tief>0)hocke(P,tief*k);P.tp+=l*k;P.np-=l*.7*k},TAU_=PI*2;
 const CLIP={
  /* Ein neues Brett: Jeder fasst ein Ende, seitwärts zur Wand, hochheben, andrücken, annageln, ansehen */
  brett:{T:15,T1:12.5,spiel(S,a,b,t,E,T,W){am.paar=!!b;const n=S.n,r=n>>1,y=W.y0+r*W.dy,teil=W.m==='zaun'?'latte':'halb',Z=ZW-.03,oben=SB+.06;
   if(b){const EX=1.78,L=[[a,-1],[b,1]];const vorz=st(3,4.6,t),hoch=st(4.5,5.4,t),bz=t<3?SZ_-.2:mix(SZ_-.2,Z,vorz),by=t<2.2?oben:t<4.5?mix(oben,.98,st(2.2,2.9,t)):mix(.98,y,hoch),fest=st(5.3,5.6,t);
     for(const s of[-1,1])E.t(teil,n+(s>0?1:0),s*BW/4,by,bz);
     for(const[P,s]of L){const q=s<0?0:.12;/* von der Wand ans Ende des Stapels */if(t<1.5)geh(P,t-q*.5,[[0,s*HX,HZ_],[.35,s*HX,HZ_],[1.4,s*EX,SZ_-.18]],-s*PI/2);else if(t<5.6){P.x=s*EX;P.z=mix(SZ_-.18,.42,vorz);P.yaw=-s*PI/2;if(vorz>.02&&vorz<.98)P.gehn=1}else geh(P,t-q,[[5.6,s*EX,.42],[6.5,s*1.66,.8]],WY(s));
      const bk=berg(1.5,2.1,2.3,2.9,t);P.tp+=.5*bk;P.np-=.2*bk;P.hy-=.06*bk;const g=st(1.6,2.05,t)*(1-st(5.4,5.75,t));if(g>0){const hx=s*(BW/2-.06);P.L=[hx,by-.03,bz+s*.13,g];P.R=[hx,by-.03,bz-s*.13,g];if(by>1.4)P.np-=.12*g}{const k=cl((.95-y)/.5)*berg(4.5,5.3,5.5,6.3,t);if(k>0){hocke(P,k);P.tp+=.22*k;P.np-=.15*k}}
      // nageln: zwei Nägel, jeder drei Schläge
      const w=berg(6.6,6.95,11.1,11.8,t);if(w>0){const u=t-q*2,k=u<9?0:1,q2=st(8.6,9.3,u),z=[s*mix(1.15,.43,q2),y,Z+.05];const h=u<8.9&&u>7||u>9.3&&u<11.1?schlag(u-(k?9.3:7),.6):.5*st(6.6,7,u)*(1-st(11.1,11.4,u))+0;stell(P,[z[0]+s*.15,y-.2,ZW+.16],s,w);hau(E,P,z,h,w,s>0?1:0,1);if(s>0)links(P);
        const d=E.dt||0;if(trifft(u,d,.6,k?9.3:7,k?11:8.8)){E.laut('klopf',.45);E.staub(z[0],Z+.12,.04,2,'krume',y)}}
      // zurücktreten und schauen
      if(t>11.8){P.yaw=PI+s*mix(DW,.3,st(11.8,12.4,t)*(1-st(14.1,14.9,t)));schritt(P,s*.9,VO,st(11.8,12.4,t)*(1-st(14.1,14.9,t)));schritt(P,s*HX,HZ_,st(14.1,14.9,t));const h=berg(12,12.4,13.9,14.3,t);huefte(P,h);P.nr+=.14*s*berg(12.4,12.8,13.4,13.8,t);if(s<0)P.np+=.22*(berg(13,13.15,13.2,13.35,t)+berg(13.4,13.55,13.6,13.75,t));else P.ny+=.5*berg(12.9,13.2,13.7,14,t)}}
     if(fest>=1)for(const s of[-1,1])if(t>(9))E.t(s>0?'naegel':'naegell',20+(s>0?1:0),s*BW/4,y,Z);if(E.bei(2.15))E.laut('tipp',.5);if(E.bei(5.4)){E.laut('klopf',.35);E.staub(0,.3,.5,6,'saege',.1)}return{n}}
   // allein: ein kurzes Brett, vor dem Bauch gedreht
   const s=n%2?1:-1,X=s*BW/4,P=a,dr=st(2.6,3.6,t),yaw=PI*dr*s;const hoch=st(3.7,4.6,t);if(t<1.4)geh(P,t,[[0,-HX,HZ_],[.2,-HX,HZ_],[1.2,X,1.05]],0);else{P.x=X;P.z=mix(1.05,.72,dr);P.yaw=t<11.4?yaw:PI*s}
   const by=t<2?oben:mix(mix(oben,1.0,st(2,2.6,t)),y,hoch),v=t<3.7?mix(.66,.56,st(2,2.6,t)):mix(.56,P.z-Z,hoch),bx=P.x+sin(P.yaw)*v,bz=P.z+cos(P.yaw)*v;if(t<2){E.t(teil,n,X,oben,SZ_-.2)}else if(t<4.6)E.t(teil,n,bx,by,bz,P.yaw);else E.t(teil,n,X,y,Z);
   {const k=cl((.95-y)/.5)*berg(3.8,4.5,4.8,5.4,t);if(k>0){hocke(P,k);P.tp+=.22*k;P.np-=.15*k}}const bk=berg(1.3,1.8,2,2.5,t);P.tp+=.5*bk;P.hy-=.05*bk;const g=st(1.4,1.85,t)*(1-st(4.7,5,t));if(g>0){const c=cos(P.yaw),q=sin(P.yaw),px=t<2?X:bx,pz=t<2?SZ_-.2:bz;P.R=[px-c*.34,by-.05,pz+q*.34,g];P.L=[px+c*.34,by-.05,pz-q*.34,g]}
   const w=berg(5,5.5,9.3,10,t);if(w>0){const k=t<7.2?0:1,z=[X+mix(.4,-.4,st(6.9,7.5,t)),y,Z+.05],h=t<7&&t>5.4||t>7.5&&t<9.2?schlag(t-(k?7.5:5.4),.55):.5;stell(P,[z[0]-.15,y-.2,ZW+.16],-1,w);hau(E,P,z,h,w,0,1);if(trifft(t,E.dt||0,.55,k?7.5:5.4,k?9.1:7)){E.laut('klopf',.45);E.staub(z[0],Z+.12,.04,2,'krume',y)}}
   if(t>9.5){schritt(P,X,VO,st(9.4,10.2,t));huefte(P,berg(10,10.4,11.3,11.6,t));P.nr+=.14*berg(10.3,10.7,11,11.3,t);{const k=st(11.5,12.4,t);schritt(P,-HX,HZ_,k);P.yaw=mix(s*PI,s*PI-(s>0?DW:DW),k)}}if(t>7.2)E.t(s>0?'naegel':'naegell',20,X,y,Z);if(E.bei(4.6)){E.laut('klopf',.35);E.staub(X,.3,.3,4,'saege',.1)}return{n}}},
  /* Ziegel: umdrehen, einen vom Stapel nehmen, setzen, zweimal festklopfen */
  mauern:{T:7.4,spiel(S,a,b,t,E,T,W){am.paar=!!b;const n0=S.n,nz=S.nz,k=st(.2,1.6,t),n=t<4.2?Math.min(nz-1,Math.floor(mix(n0,nz-1,k)+.001)):nz-1;
   for(const[P,s]of b?[[a,0],[b,1]]:[[a,0]]){const z=s?1:-1,p=am.stein(W,nz-1,s),u=t-(s?.25:0),hx=z*1.62,hz=1.55;/* Ziegelhaufen steht am Rand */const wx=p?cl(Math.abs(p[0])+.5,.9,1.68)*z:z*HX;P.x=mix(z*HX,wx,0);
     geh(P,u,u<2.4?[[0,z*HX,HZ_],[.3,z*HX,HZ_],[1.1,z*1.12,1.2]]:[[2.3,z*1.12,1.2],[3.4,wx,.86]],PI);/* außen herum drehen, zum Ziegelstapel und zurück */P.yaw=z*(u<2.4?mix(PI+DW,1.05,st(.35,1,u)):mix(1.05,PI+DW,st(2.4,3.3,u)));
     const nk=berg(1,1.5,1.9,2.4,u);P.tp+=.42*nk;P.hy-=.05*nk;if(!p){huefte(P,berg(3.4,3.8,6.2,6.6,u));P.np+=.2*berg(4.2,4.5,5.5,5.9,u);continue}
     stell(P,[p[0],p[1]+.06,ZW+.15],z,st(2.6,3.5,u)*(1-st(6.3,7.1,u)));
     // Stein in der rechten Hand
     const nimm=[hx,.68,hz],c=vor(P,s?-.12:.12,.42,.98+P.hy),ziel=[p[0],p[1],p[2]+.02],q=u<1.7?nimm:u<2.4?bogen(nimm,c,.1,st(1.7,2.35,u)):u<3.5?c:lin(c,ziel,st(3.5,4.2,u)),g=st(1.1,1.6,u)*(1-st(4.3,4.6,u));if(u<4.45||1)E.t(Math.floor((nz-1)/4)%2&&(nz-1)%4===0?'amhalb':'amstein',10+s,...q,u<4?mix(z*.1,0,st(1.7,2.3,u)):0);P.R=[q[0]+.02,q[1]+.04,q[2]+(u<1.7?0:.1),g];
     // festklopfen mit dem Kellenstiel
     const w=berg(4.4,4.7,6.1,6.4,u);if(w>0){const h=[ziel[0],ziel[1]+.17+.12*schlag(u-4.8,.6),ziel[2]+.14];P.R=[...h,w];E.t('mkelle',s,h[0],h[1],h[2],PI,PI-.3,0,w);if(trifft(u,E.dt||0,.6,4.8,6)){E.laut('klopf',.3);E.staub(p[0],ZW+.05,.05,1,'krume',p[1])}}
     if(s)links(P);if(u>6.3){schritt(P,z*HX,HZ_,st(6.4,7.1,u))}}return{n}}},
  /* Fugen glattstreichen */
  fugen:{T:9,spiel(S,a,b,t,E,T,W){am.paar=!!b;const g=Math.max(0,Math.floor(S.n/4)-1);for(const[P,s]of b?[[a,0],[b,1]]:[[a,0]]){const z=s?1:-1,y=W.y0-.02+Math.max(0,g-(s?2:0))*W.dy,w=berg(.4,.9,T-1,T-.5,t),x=z*(.92+.2*sin(t*1.9+s*1.3));stell(P,[z*.95,y-.1,ZW+.22],z,w);const h=[x,y-.1,ZW+.22];P.R=[...h,w];if(s)links(P);E.t('mkelle',s,h[0],h[1],h[2],PI,-.45,.3*cos(t*1.9+s*1.3),w);P.ty+=.06*sin(t*1.9+s)*w;P.np+=.1*w}return{}}},
  nageln:{T:10,spiel(S,a,b,t,E,T,W){am.paar=!!b;const R=Math.max(1,S.n>>1);for(const[P,s]of b?[[a,0],[b,1]]:[[a,0]]){const z=s?1:-1,u=t-s*.35,D=.62,k=u<4.6?0:1,q2=st(4.2,5,u),x=z*mix(1.15,.43,q2),y=W.y0+mix(Math.max(0,R-1-(s?0:1)),Math.max(0,R-1-(s?1:0)),q2)*W.dy,Z=[x,y+.05,ZW+.02],w=berg(.3,.8,T-1,T-.5,u);stell(P,[x+z*.15,y-.17,ZW+.16],z,w);
     const sl=u>1&&u<4||u>5.2&&u<8.2,h=sl?schlag(u-(k?5.2:1),D):.5;hau(E,P,Z,h,w,s,1);if(s)links(P);if(trifft(u,E.dt||0,D,k?5.2:1,k?8.1:3.9)){E.laut('klopf',.4);E.staub(x,ZW+.1,.04,2,'krume',y)}if(k)P.ny+=-z*.35*berg(8.3,8.6,9,9.3,u)}return{}}},
  /* Wasserwaage: Kalle hält sie an, Benno schaut von hinten und zeigt, welche Seite hoch muss */
  waage:{T:9,spiel(S,a,b,t,E,T,W){am.paar=!!b;const r=W.m==='stein'?Math.max(1,Math.floor(S.n/4))*W.dy+W.y0-.12:W.y0+Math.max(0,(S.n>>1)-1)*W.dy+(W.m==='zaun'?.16:.2),y=cl(r,.9,1.95),k=berg(.9,1.5,7.4,8,t),k0=st(0,.9,t)*(1-st(8,8.9,t));stell(a,[-.34,y-.05,ZW+.13],-1,k0);
     const kipp=.1*berg(1.4,1.8,3,3.6,t)-.05*berg(3.4,3.8,4.4,5,t),c=lin([a.x+.62,.95,a.z-.1],[-.22,y,ZW+.05],k),da=st(.2,.7,t)*(1-st(8.1,8.7,t));E.t('waage',0,c[0],c[1],c[2],0,0,kipp,da);a.R=[c[0]-.12,c[1]-.05,c[2]+.08,da];a.L=[c[0]-.42,c[1]-.05-.3*kipp,c[2]+.08,da];a.nr=.16*sin(t*1.5)*k;
     if(b){schritt(b,.95,VO,st(.3,1.1,t)*(1-st(7.9,8.7,t)));b.yaw=PI+.35;const z=berg(1.7,2,3.2,3.6,t);if(z>0)b.R=[...vor(b,.16,.52,1.35+.16*sin(t*7)),z];huefte(b,berg(1.4,1.8,7,7.5,t),z<.05?1:0,1);b.np+=.24*(berg(5.2,5.35,5.4,5.55,t)+berg(5.7,5.85,5.9,6.05,t));b.nr=-.12*berg(1.5,1.8,3.2,3.6,t)}return{}}},
  schauen:{T:8,spiel(S,a,b,t,E){for(const[P,s]of b?[[a,-1],[b,1]]:[[a,-1]]){{const k=st(.1,1,t)*(1-st(6.9,7.8,t));P.yaw=PI+s*mix(DW,.3,k);schritt(P,s*.8,VO+.02,k)}const h=berg(1,1.5,6.3,6.8,t),ze=s<0?berg(2,2.4,3.4,3.8,t):0;huefte(P,h,ze<.02?1:0,1);if(ze>0)P.R=[...vor(P,.12,.55,1.55),ze];P.nr+=.13*s*berg(1.6,2,3.2,3.6,t);P.ny+=(s<0?-.55:.55)*berg(4.2,4.6,5.6,6,t);P.np+=.2*(berg(5,5.12,5.16,5.3,t)+berg(5.35,5.47,5.5,5.65,t))}return{}}},
  /* Pause: auf dem Holzstapel, Gesicht zu uns */
  pause:{T:17,spiel(S,a,b,t,E,T){for(const[P,s]of b?[[a,-1],[b,1]]:[[a,-1]]){const u=t-(s>0?.25:0);if(u<8)geh(P,u,u<1.3?[[0,s*HX,HZ_],[.2,s*HX,HZ_],[1.3,s*1.78,1.7]]:[[1.3,s*1.78,1.7],[2,s*1.6,2.5],[2.8,s*.84,2.62]],0);else geh(P,u,u<14.9?[[14.1,s*.84,2.62],[14.9,s*1.6,2.5]]:u<15.6?[[14.9,s*1.6,2.5],[15.6,s*1.78,1.7]]:[[15.6,s*1.78,1.7],[16.7,s*HX,HZ_]],u<14.2?0:WY(s));
      const k=berg(2.8,3.4,13.4,14,u);if(k>0){sitz(P,SB+.03,k);P.z=mix(P.z,SZ_+.24,k);P.yaw=0}if(u>2.8&&u<14)P.gehn=0}
     if(t>3.6&&t<13.2){pause(S,a,b,(t-3.6),E,9.5)}return{}}},
  /* Streichen: umdrehen, eintunken, zurück an die Wand, von oben nach unten */
  streichen:{T:10.4,spiel(S,a,b,t,E,T,W){am.paar=!!b;const f0=S.fa,fz=S.fz,neuF=[],L=b?[[a,-1,0],[b,1,1]]:[[a,-1,0]];
     // welche Streifen gerade dran sind: erst kommen die fälligen, sonst wird noch einmal drübergestrichen
     const of=[];for(let i=f0;i<fz;i++)of.push(S.folge[i]);const je=[of.filter(i=>i<5),of.filter(i=>i>4)];if(!b){je[0]=of}
     for(const[P,s,r]of L){const Q=je[r],alt=s<0?Math.floor(S.wahl*4.99):9-Math.floor(S.wahl*4.99),i=Q.length?Q[Q.length-1]:alt,x=am.sx(i),px=b?s*Math.max(.9,Math.abs(x)+.48):x-.48,u=t-r*.45,top=W.o-.12,bot=W.m==='zaun'?.3:.42;
      const tx=b?s*.86:cl(px,-1,1),tz=1.18,tp=[s*1.12,SB+.36,SZ_-.1],hin=st(.2,1,u)*(1-st(2.4,3.3,u)),w=st(.3,.8,u)*(1-st(T-1.1,T-.6,u));
      P.x=mix(s*HX,px,st(2.4,3.3,u));P.z=mix(HZ_,.86,st(2.4,3.3,u));P.x=mix(P.x,tx,hin);P.z=mix(P.z,tz,hin);if(hin>.02&&hin<.98)P.gehn=1;P.yaw=s*mix(PI+.95,.12,hin);
      const tu=berg(1.1,1.5,1.9,2.3,u);P.tp+=.3*tu;
      // drei Bahnen: auf und ab
      const v=cl((u-3.5)/5.4),bahn=(1-cos(v*PI*2*2.5))/2,y=mix(top,bot,bahn),wy=u<3.5?mix(1.25,top,st(2.7,3.5,u)):y,tief=cl((.8-wy)/.6);
      const an=st(2.8,3.4,u),off=vor(P,s>0?-.2:.2,.46,1.05),dip=[tp[0],tp[1]+.2-.17*tu,tp[2]],frei=lin(off,dip,berg(.9,1.3,2,2.4,u)),th=mix(.4,2.45,cl((top-y)/(top-bot))),wand=[x,wy-.29*cos(th),ZW+.03+.29*sin(th)],h=lin(frei,wand,an),py=P.yaw;stell(P,wand,s,an*(1-st(T-1.3,T-.6,u)),.62,.27);
      if(w>0){P.R=[h[0],h[1],h[2],w];const rx=mix(mix(0,PI*.94,berg(.9,1.3,2,2.4,u)),th,an);E.t('quast',r,h[0],h[1],h[2],mix(py,s*PI,an),rx,0,w);if(u>1.6)E.t('borste_'+W.f,r,h[0],h[1],h[2],mix(py,s*PI,an),rx,0,w)}P.np-=.14*an*(1-tief)*cl((wy-1.3)/.7);if(s>0)links(P);
      if(Q.length){const g=cl((top-(wy))/(top-bot)),max=v>=.2?1:u>3.5?g:0;for(let e=0;e<Q.length;e++){const K=Q.length>1&&e<Q.length-1?st(3.5+e*.2,4.4+e*.2,u):max;if(K>0)neuF.push([Q[e],K])}}
      if(E.bei(1.6+r*.45)||E.bei(3.6+r*.45)||E.bei(5.8+r*.45))E.laut('blatt',.35);if(u>T-.9)schritt(P,s*HX,HZ_,st(T-.8,T-.15,u))}
     return{f:f0,neuF}}}};
 for(const k in AMT)if(TEILE[k])console.error('doppelt '+k);
 SZ.am=am;
/*SZENEN-ENDE*/
 /* ---------- Welche Szene gehört zu welchem Gebäude? ---------- */
 const WER={haus:'ziegel',lager:'seilzug',ofen:'lehm',huehner:'nistkasten',kuehe:'zaun',schweine:'trog',trueffel:'eiche',kelterei:'fass',korbhaus:'flechten',hofkueche:'mauern',molkerei:'scheibe',futtermuehle:'muehlstein',wassermuehle:'muehlrad',brett:'tafel',stand:'markise',ladestelle:'stampfen',hundehuette:'platz',fischerhuette:["schaelen","boot"],bruecke:'bohlen',hofschild:'schrift',ententeich:'schilf',rastplatz:'bank'};
 /* Mehrere Szenen für ein Gebäude wechseln sich von Stufe zu Stufe ab */const szeneVon=o=>{const w=WER[o.type]||WER[o.id];return Array.isArray(w)?w[((GAME.S&&GAME.S.obj[o.type==='fischerhuette'?'angel':o.id]||{}).stars||0)%w.length]:w};
 const an=o=>!!(typeof GAME!=='undefined'&&(GAME.admin||GAME.probe)&&!(GAME.tut&&GAME.tut())&&szeneVon(o)&&SZ[szeneVon(o)]);
 /* Freier Platz: am liebsten mittig vor dem Haus, sonst daneben. frei(x,z,r) kommt aus chars.js, steht = wo schon jemand ist */
 const DAVOR=o=>GAME.objects().filter(q=>q.id!==o.id&&q.area===(o.area||'hof')&&(q.h||0)>1.4).concat(WORLD.hindernisse().map(i=>WORLD.hindernis(i)).filter(h=>h&&(h.h||0)>1.4)).concat(WORLD.baeume(o.area||'hof').map(q=>({x:q.x,z:q.z,w:2.6*q.s,d:1.2*q.s,h:4.2*q.s}))).concat((LAYOUT.deco||[]).filter(q=>q.type==='bildstock'&&q.area===(o.area||'hof')).map(q=>({x:q.x,z:q.z,w:1.7,d:1.4,h:2.7}))).flatMap(q=>q.type==='wassermuehle'?/* Giebel nach vorn: hoch nur in der Mitte, rechts das niedrige Vordach */[[-1.9,1.6,3.6],[0,2.4,5.6],[1.9,1.6,3.6],[3.8,2.4,2.6]].map(([u,w,h])=>({x:q.x+u,z:q.z,w,d:q.d,h})):[{x:q.x,z:q.z,w:(q.w||(q.h>=3?2:1))+(q.h>3?1.4:0)/* Dachüberstand */,d:q.d||1,h:q.h}]);
 function amHaus(o,frei,zaun){if(!AM[o.type]||zaun!==(AM[o.type][0]==='zaun'))return null;const L=WORLD.werkstelle(o.id);if(!L)return null;for(const q of L){const c=Math.cos(q.rot),s=Math.sin(q.rot);let ok=1,eng=0;for(let u=-1.75;u<=1.8&&ok;u+=.35)for(const v of[.8,1.2,1.7,2.2,2.6])if(!frei(q.x+u*c+v*s,q.z-u*s+v*c,v>2.5?.15:.25)){if(v>2.1){eng=1;continue}ok=0;break}if(ok)return{x:q.x,z:q.z,rot:q.rot,eng,flach:1,sz:'am'}}return null}
 function suche(o,frei,steht,vorn,zuG){const ah=amHaus(o,frei,false)||amHaus(o,frei,true);if(ah)return ah;/* kein glattes Stück Wand frei: Das Bauteil entsteht neben dem Haus, nie vor Tür oder Ofen */const am_=AM[o.type]&&AM[o.type][0]!=='zaun',sz_=am_?'am':szeneVon(o),Q=SZ[sz_],F=am_?[-2.15,2.15,-1.1,2.95]:Q.feld,rw=(o.w||2)/2,rd=(o.d||2)/2,L=[];let b=null,bs=1e9;
  for(let z=o.z-rd*.4-F[2];z<=o.z+rd+4.6-F[2]*.5;z+=.25)for(let x=o.x-rw-3.6;x<=o.x+rw+3.6;x+=.35){const dz=z+F[2]-(o.z+rd),neben=x+F[0]>o.x+rw-.2||x+F[1]<o.x-rw+.2;if((dz<-.4||am_)&&!neben)continue;const dx=Math.max(0,x+F[0]-(o.x+rw),o.x-rw-(x+F[1]));
   let w=Math.max(0,dz)*1.1+dx*.8+(neben?2.2:0)+Math.max(0,-dz)*.6+Math.abs(x-o.x)*.16;for(const p of steht){const u=Math.hypot(Math.max(0,x+F[0]-p[0],p[0]-x-F[1]),Math.max(0,z+F[2]-p[1],p[1]-z-F[3]));if(u<.5)w+=50;else if(u<1.3)w+=2}if(w<48)L.push([w,x,z])}
  // Davor und daneben alles voll: weiter außen, bei niedrigen Bauten auch dahinter
  const pruef=()=>{L.sort((p,q)=>p[0]-q[0]);
  for(const[w0,x,z]of L){if(w0>=bs)break;let ok=1,w=w0;for(let u=F[0]+.3;u<=F[1]-.25&&ok;u+=.42)for(let v=F[2]+.3;v<=F[3]-.25;v+=.42){if(!frei(x+u,z+v,.34)){ok=0;break}if(vorn)w+=vorn(x+u,z+v)*(am_?.16:.05)}
   if(ok){if(zuG)for(const p of[[F[0]+.6,0],[0,0],[F[1]-.6,0]])if(zuG(x+p[0],z+p[1]))w+=1.6;for(const v of[.4,.9,1.5])for(const u of[F[0]*.95,F[0]*.5,0,F[1]*.5,F[1]*.95])if(!frei(x+u,z+F[3]+v,.12))w+=.45
    /* nichts Hohes davor, was die beiden im Bild verdeckt */for(const q of DAVOR(o)){const vh=q.z+q.d/2-(z+F[2]+.6);if(vh<.6)continue;const v0=Math.max(.3,q.z-q.d/2-z),vd=Math.min(x+F[1],q.x+q.w/2)-Math.max(x+F[0],q.x-q.w/2);if(vd>.2&&q.h-v0*.62>.9)w+=Math.min(1,vd/1.1)*Math.min(am_?14:4.6,(q.h-v0*.62)*(am_?5:1.9))}}
   if(ok&&w<bs){bs=w;b={x,z,sz:sz_}}}};pruef();
  /* neben dem Haus nur halb hinter einem Dach: auch etwas weiter weg suchen */if(!b||am_&&bs>9){L.length=0;const hoch=(o.h||3)>2.6;for(let z=o.z-rd-5.5-F[3];z<=o.z+rd+6;z+=.35)for(let x=o.x-rw-6.5;x<=o.x+rw+6.5;x+=.45){const ueber=x+F[1]>o.x-rw-.3&&x+F[0]<o.x+rw+.3,hint=o.z-rd-(z+F[3]);if(ueber&&am_&&hint<4||ueber&&hint<.3&&z+F[2]<o.z+rd-.4||ueber&&hoch&&hint>=.3&&hint<4)continue;/* höchstens ein paar Schritte vom Haus weg, sonst arbeiten sie nur an der Hauswand */if(Math.hypot(Math.max(0,x+F[0]+.4-(o.x+rw),o.x-rw-(x+F[1]-.4)),Math.max(0,z-(o.z+rd),o.z-rd-(z+F[3]-.6)))>2.4)continue;let w=Math.hypot(x-o.x,(z-o.z)*(z<o.z?1.25:1));for(const p of steht)if(p[0]>x+F[0]-.6&&p[0]<x+F[1]+.6&&p[1]>z+F[2]-.6&&p[1]<z+F[3]+.6)w+=90;if(w<48)L.push([w,x,z])}pruef()}return b}
 // Erster Platz der beiden, dahin laufen sie
 const platz=(q,r)=>{const Q=SZ[q.sz],p=Q.start[r==='bb'?1:0],a=q.rot||0,c=Math.cos(a),s=Math.sin(a);return{x:q.x+p[0]*c+p[1]*s,z:q.z-p[0]*s+p[1]*c,yaw:p[2]+a}};
 const drin=(q,x,z,u,v0,v1)=>{const X=x-q.x,Z=z-q.z,F=q.Q.feld,a=X*q.co-Z*q.si,b=X*q.si+Z*q.co;return a>F[0]-u&&a<F[1]+u&&b>F[2]-v0&&b<F[3]+v1},grasWeg=(a,x,z)=>SS.some(q=>q&&a===q.area&&drin(q,x,z,.2,.2,1));
 function start(o,q,nr=0){const Q=SZ[q.sz];S=SS[nr]={id:o.id,type:o.type,area:o.area||'hof',x:q.x,z:q.z,rot:q.rot||0,eng:q.eng,flach:q.flach,co:Math.cos(q.rot||0),si:Math.sin(q.rot||0),sz:q.sz,Q,nr,t:0,runde:0,hier:[0,0],A:[leer(),leer()],W:[{},{}],X:[null,null],zeigt:new Set(),war:new Set(),auf:0,t0:0};CHARS.markGrid&&CHARS.markGrid(S.area);WORLD.grasFrei(grasWeg,S.area)}
 function aus(nr=0){const q=SS[nr];if(!q)return;SS[nr]=null;WORLD.bauLicht(nr);CHARS.markGrid&&CHARS.markGrid(q.area);WORLD.grasFrei(grasWeg,q.area);if(q.an&&(WORLD.area||'hof')===q.area)CHARS.staub(q.x,q.z,1.1,22,'saege',.3);const k=TUN._k();if(k.K&&RB)for(const n of new Set([...q.zeigt,...q.war])){const i=n.lastIndexOf('|');k.weg_('bs_'+n.slice(0,i),+n.slice(i+1),+n.slice(i+1)+1)}for(const X of q.X)if(X&&X.H){X.H.sp=null;X.H.hoehe=0}}
 // Steht hier jemand mitten in der Szene oder davor im Bild? (der Hund räumt dann den Platz)
 const imBild=(a,x,z)=>SS.some(q=>{return!!q&&!!q.an&&a===q.area&&drin(q,x,z,.8,.2,3)});
 /* Der Eingang zur Szene: vorn oder an der Seite, nie von hinten. Hinten steht die Wand, an der sie arbeiten. Vorher liefen sie zum nächsten freien Fleck, und der lag oft dahinter, also mitten durch die Mauer (Bastian, 1.1.2027).
    vorn = steht er schon auf der richtigen Seite? */
 const inS=(a,x,z)=>SS.find(q=>!!q&&!!q.an&&a===q.area&&drin(q,x,z,.05,.05,.05)),lok=(q,x,z)=>{const X=x-q.x,Z=z-q.z;return[X*q.co-Z*q.si,X*q.si+Z*q.co]},
  kante=q=>q.sz==='am'?.5:(q.Q.feld[2]+q.Q.feld[3])/2,
  tor=(a,x,z,frei)=>{const q=inS(a,x,z);if(!q)return null;const F=q.Q.feld,[u,v]=lok(q,x,z),k=kante(q),wv=Math.max(v,k+.2);let b=null,bs=1e9;for(const[p,w]of[[u,F[3]+.35],[F[0]-.4,wv],[F[1]+.4,wv],[u*.5,F[3]+.35],[F[0]*.8,F[3]+.35],[F[1]*.8,F[3]+.35]]){const X=q.x+p*q.co+w*q.si,Z=q.z-p*q.si+w*q.co,d=Math.hypot(p-u,w-v)+(frei(X,Z)?0:50);if(d<bs){bs=d;b=[X,Z]}}return bs<40?b:null},
  vorn=(a,x,z)=>SS.every(q=>{if(!q||!q.an||a!==q.area)return true;const[u,v]=lok(q,x,z);return v>kante(q)||u<q.Q.feld[0]-2.6||u>q.Q.feld[1]+2.6});
 const sperrt=(a,x,z)=>SS.some(q=>{return!!q&&!!q.an&&a===q.area&&drin(q,x,z,-.1,-.1,-.1)});
 const verbaut=()=>{const q=SS[0];if(!q)return false;let F=q.Q.feld;if(q.rot){const E=[[0,2],[0,3],[1,2],[1,3]].map(([i,k])=>[F[i]*q.co+F[k]*q.si,F[k]*q.co-F[i]*q.si]),X=E.map(p=>p[0]),Z=E.map(p=>p[1]);F=[Math.min(...X),Math.max(...X),Math.min(...Z),Math.max(...Z)]}return GAME.objects().some(o=>o.id!==q.id&&(o.area||'hof')===q.area&&o.x+(o.w||1)/2>q.x+F[0]+.4&&o.x-(o.w||1)/2<q.x+F[1]-.4&&o.z+(o.d||1)/2>q.z+F[2]+.4&&o.z-(o.d||1)/2<q.z+F[3]-.4)};
 // Benno muss an die zweite Baustelle oder kommt zurück: Die Szene geht dann mit einem oder mit zweien weiter
 const mitten=dt=>{const q=SS[0];if(!q||!q.an||!q.hier[1])return false;q.wart=(q.wart||0)+dt;const g=q.Q.los?q.Q.los(q.t):q.t<.5;if(g)q.wart=0;return!g&&q.wart<30};
 const allein=()=>{const q=SS[0];if(!q)return;if(q.X[1]&&q.X[1].H){q.X[1].H.sp=null;q.X[1].H.hoehe=0}q.X[1]=null;q.hier[1]=0;neu(q)};
 const ruhe=()=>{const q=SS[0];if(q){q.ruht=1;neu(q);for(const X of q.X)if(X&&X.H){X.H.sp=null;X.H.hoehe=0}q.hier=[0,0]}};
 // Beide gehen für eine Weile an die Hauswand: Die Sachen bleiben am Anfang der Runde liegen
 const pausiert=nr=>{const q=SS[nr];if(!q)return;q.t=0;q.t0=0;for(const X of q.X)if(X&&X.H){X.H.sp=null;X.H.hoehe=0}q.X=[null,null];q.hier=[0,0];q.war2=undefined;q.nah0=q.nah1=0;q.wechsel=1;q.sam=0;q.los=0;q.geht0=q.geht1=1};
 function neu(q){q.t=0;q.t0=0;if(q.Q.neu)q.Q.neu(q)}
 /* Am Haus ist jeder Handgriff verschieden lang */const dauer=()=>S.Q===SZ.am&&S.T||(S.zwei?S.Q.T:(S.Q.T1||S.Q.T));
 const da=(i=0)=>SS[i]&&SS[i].id;
 const boden=z=>0;
 /* Bewegung: Die Uhr läuft, sobald alle da sind. Wer allein baut, macht die Rolle des ersten */
 function takt(X,rolle,dt,MT){const nr=X.eigen?1:0,q=SS[nr];if(!q)return;S=q;S.nah=MT.nah;const r=rolle==='bb'?1:0,H=X.H,m=H.m;S.X[r]=X;S.hier[r]=2;if(S.ruht)S.ruht=0;
  if(r===0){S.an=1;S.dt=dt;S.zwei=S.hier[1]>0;if(S.hier[1]>0)S.hier[1]--;
   // ein neuer kommt dazu oder einer geht: am Anfang der Runde beginnen
   if(S.war2!==undefined&&S.war2!==S.zwei){neu(S);/* erst gehen beide in Ruhe auf ihre Plätze, dann läuft die Uhr wieder */S.nah0=S.nah1=0;S.wechsel=1;S.sam=0;S.los=S.zwei?0:1.3}S.war2=S.zwei;if(S.wechsel){S.sam+=dt;if(S.nah0&&(!S.zwei||S.nah1)||S.sam>8)S.wechsel=0}S.t0=S.t;if(!S.wechsel)S.t+=dt;const T=dauer();if(S.t>=T){S.t-=T;S.t0=S.t-dt;S.runde++;if(S.Q.neu)S.Q.neu(S)}}
  const P=S.A[r];rechne();
  const[x,z]=nw(P.x,P.z),d=Math.hypot(x-m.x,z-m.z);m.moving=false;const v=d/Math.max(.001,dt),O=S.X[1-r];let geht=0;
  if(S.wechsel&&!S['nah'+r]&&(r===0&&S.los>0||r===1&&!S.nah0&&O&&O.H&&Math.hypot(O.H.m.x-x,O.H.m.z-z)<1.2)){/* einen Augenblick stehen: Benno geht gerade los, oder Kalle macht erst den Platz frei */if(r===0)S.los-=dt;geht=1;m.v=MT.damp(m.v,0,12,dt)}
  else if(d>(S.wechsel?.07:.5)&&!S['nah'+r]){geht=1;/* noch nicht am Platz: das letzte Stück gehen */const k=Math.min(1,dt*1.7/d);m.tyaw=Math.atan2(x-m.x,z-m.z);m.x+=(x-m.x)*k;m.z+=(z-m.z)*k;m.v=1.6}else{S['nah'+r]=1;const e=d>.06&&!P.gehn?Math.min(1,dt*9):1;m.x+=(x-m.x)*e;m.z+=(z-m.z)*e;m.v=P.gehn&&v<4?v:MT.damp(m.v,0,14,dt);m.tyaw=P.yaw+S.rot}
  S['geht'+r]=geht;MT.setProps(H,null);H.act='bauspiel';H.sp=geht&&S.wechsel?leer():P;H.hoehe=geht?0:P.y;H.lookAt=P.blick||0;H.lookP=0;H.lookT=.5}
 // Die Szene für diesen Augenblick ausrechnen: Haltung und Hände für beide
 function rechne(){if(S.bild===S.t&&S.fertig)return;S.bild=S.t;S.fertig=1;for(const P of S.A){const n=leer();for(const k in n)P[k]=n[k]}
  // Die Sachen stellt erst zeig() hin, darum hier ohne
  E.dt=S.dt||0;S.stumm=1;spiele(STUMM);S.stumm=0;S.hd=S.A.map(P=>[P.L,P.R]);if(wx().nass)for(let r=0;r<2;r++){const u=(S.t+r*5.3)%10.6,k=berg(0,.18,.65,.95,u);if(k>0)S.A[r].ny+=.3*sin(u*24)*k}for(let r=0;r<2;r++)weich(S.A[r],S.W[r]||(S.W[r]={}),S.dt||0)}
 /* Nichts darf springen: Wechselt eine Haltung, eine Drehung oder ein Handgriff in einem einzigen Bild, holt die Figur das in etwa einer Viertelsekunde weich nach. Schnelle, gewollte Bewegungen (Hammerschlag, Hüpfen) bleiben unter der Schwelle und ganz scharf */
 const WS={tp:.3,ty:.3,tr:.25,np:.3,ny:.32,nr:.25,hy:.09,ll:.5,lr:.5,kl:.6,kr:.6,la:.3,ra:.3,y:.16},rund=v=>v-PI*2*Math.round(v/(PI*2));
 function weich(P,W,dt){const f=Math.max(1,dt/.034),z=Math.exp(-dt*10),neu=!W.v;const v=W.v||(W.v={}),o=W.o||(W.o={});
  for(const k in WS){const w=P[k];if(!neu&&Math.abs(w-v[k])>WS[k]*f)o[k]=v[k]+(o[k]||0)-w;v[k]=w;if(o[k]){o[k]*=z;if(Math.abs(o[k])<.002)o[k]=0;P[k]=w+o[k]}}
  if(!neu&&Math.abs(rund(P.yaw-v.yaw))>.3*f)o.yaw=rund(v.yaw+(o.yaw||0)-P.yaw);v.yaw=P.yaw;if(o.yaw){o.yaw*=z;if(Math.abs(o.yaw)<.004)o.yaw=0;P.yaw+=o.yaw}
  for(const s of['L','R']){const h=W[s]||(W[s]={w:0,p:null,o:[0,0,0]}),q=P[s],w=q?cl(q[3]==null?1:q[3]):0;
   if(q){if(h.p&&h.w>.08&&Math.hypot(q[0]-h.p[0],q[1]-h.p[1],q[2]-h.p[2])>.26*f)for(let i=0;i<3;i++)h.o[i]=h.p[i]+h.o[i]-q[i];else if(h.w<=.08)h.o=[0,0,0];h.p=[q[0],q[1],q[2]]}
   for(let i=0;i<3;i++)h.o[i]*=z;h.w=neu?w:h.w+cl(w-h.w,-dt*4.8,dt*4.8);if(h.p)P[s]=h.w>.01?[h.p[0]+h.o[0],h.p[1]+h.o[1],h.p[2]+h.o[2],h.w]:null}}
 const spiele=E=>{try{spiele_(E)}catch(e){if(!S.fehler){S.fehler=1;console.error('BAUSPIEL '+S.sz+' t='+S.t.toFixed(2),e)}}},spiele_=E=>S.Q.spiel(S,S.A[0],S.zwei?S.A[1]:null,S.t,E,dauer());
 function pose(H,t,w,on,bt,ov){const P=H.sp;if(!P)return;const I=CHARS._tun.POSE,g=H.gl;w=Math.min(1,w*1.02);
  ov[I.TP]+=P.tp*w;ov[I.TY]+=P.ty*w;ov[I.TR]+=P.tr*w;ov[I.NP]+=P.np*w;ov[I.NY]+=P.ny*w;ov[I.NR]+=P.nr*w;ov[I.HY]+=P.hy*w;ov[I.HZ]+=P.hz*w;ov[I.LLP]+=P.ll*w;ov[I.LRP]+=P.lr*w;ov[I.LLA]+=P.la*w;ov[I.LRA]+=P.ra*w;g[0]+=P.kl*w;g[1]+=P.kr*w;ov[I.ALA]+=.05*w;ov[I.ARA]+=.05*w}
 // Der Kopf ist groß: Keine Hand greift hinein, sie bleibt immer außen dran
 const draussen=(h,c,P)=>{let x=h[0]-c[0],y=h[1]-c[1],z=h[2]-c[2],d=Math.hypot(x,y,z);const R=.63;if(d>=R)return h;x+=sin(P.yaw)*.12;z+=cos(P.yaw)*.12;d=Math.hypot(x,y,z)||1;return[c[0]+x/d*R,c[1]+y/d*R,c[2]+z/d*R]};
 function nach(X,rolle,dt){const q=SS[X.eigen?1:0];if(!q)return;S=q;const k=kit();if(!k)return;const H=X.H,P=S.A[rolle==='bb'?1:0];
  if((P.L||P.R)&&!(S.wechsel&&S[rolle==='bb'?'geht1':'geht0'])){H.grp.updateMatrixWorld(true);const c=kopf(X,0,0,0);for(const s of[1,-1]){const h=s>0?P.R:P.L;if(h&&h[3]>.01){const q=draussen(h,c,P),w=nw(q[0],q[2]);k.greif(H,s,w[0],q[1],w[1],h[3])}}}else H.grp.updateMatrixWorld(true)}
 /* Sie arbeiten bei jedem Wetter: im Winter mit dickem Schal und Atemwölkchen, im Regen tropft es von der Hutkrempe */
 const WX={t:-9,w:'',win:false,nass:false},wx=()=>{const n=CORE.now();if(Math.abs(n-WX.t)>900){WX.t=n;const t=CORE.time();WX.win=t.season==='winter';WX.w=CORE.weather(t.dayIndex,t.h);WX.nass=!WX.win&&/regen|gewitter/.test(WX.w)}return WX};
 function wetter(lebt){const w=wx();if(!w.win&&!w.nass)return;for(let r=0;r<(S.zwei?2:1);r++){const X=S.X[r];if(!X||!X.H||!X.H.B)continue;const P=S.A[r],yaw=(X.H.m.yaw??P.yaw+S.rot)-S.rot;
   if(w.win){const n=kopf(X,0,-.4,0);E.t(r?'schalb':'schala',0,n[0],n[1],n[2],yaw,P.tp*.6);
    if(lebt&&E.dt){/* ein weiches Wölkchen je Atemzug */const z=S.t+r*1.4,u=z%3.1;for(const k of[.1,.35])if(u>=k&&u-E.dt<k){const m=kopf(X,.04*(k>.2?1:-1),-.22+.1*k,.66+.5*k);E.puff(m[0],m[1],m[2],.26+.3*k,.8)}}}
   else if(lebt&&E.dt&&Math.random()<E.dt*7){const a=Math.random()*PI*2,m=kopf(X,sin(a)*.66,.42,cos(a)*.62);E.krume(m[0],m[1],m[2],0,-.2,0,.02,0xa9d3ea,.8)}}}
 function zeig(){for(let i=0;i<2;i++){const q=SS[i];if(!q||!kit())continue;S=q;const sicht=S.an&&WORLD.area===S.area&&!(GAME.wartetBau&&GAME.wartetBau(S.id));S.auf=sicht?1:0;if(sicht&&!S.puff){S.puff=1;CHARS.markGrid&&CHARS.markGrid(S.area);CHARS.staub(S.x,S.z,1.2,24,'saege',.3)}
   S.war=S.zeigt;S.zeigt=new Set();S.gl||(S.gl={});S.bildnr=(S.bildnr||0)+1;S.huhn=0;if(S.hier[0]>0)S.hier[0]--;const lebt=S.hier[0]>0;E.dt=lebt?S.dt||0:0;for(const P of S.A){const n=leer();for(const k in n)P[k]=n[k]}spiele(lebt&&sicht?E:{...STUMM,t:E.t});if(sicht)wetter(lebt);S.t0=S.t;
   if(CORE.time().h>=18.5||CORE.time().h<6.5){const L=S.Q.lampe||[S.Q.feld[1]-.25,S.Q.feld[3]-.25],w=nw(L[0],L[1]),w2=nw(L[0]*.8,L[1]*.8+.15);K.stell('wlampe',30+S.nr,w[0],0,w[1],.3,0,0,S.auf).castShadow=true;if(S.auf)WORLD.bauLicht(S.nr,w2[0],.75,w2[1]);else WORLD.bauLicht(S.nr)}else{K.weg_('wlampe',30+S.nr,31+S.nr);WORLD.bauLicht(S.nr)}
   S.huhnDa=S.huhn;for(const n of S.war)if(!S.zeigt.has(n)){const j=n.lastIndexOf('|');K.weg_('bs_'+n.slice(0,j),+n.slice(j+1),+n.slice(j+1)+1)}}zaehlHuhn()}
 // Angetippt: ein kurzer Satz, passend zu dem, was sie gerade bauen
 const tipp=i=>{const q=i?SS[1]||SS[0]:SS[0]||SS[1];if(!q)return null;/* wer allein arbeitet, ruft nicht nach dem anderen */const A=q.Q.satz&&q.Q.satz[i];if(!A)return null;const B=q.zwei?A:A.filter(z=>!/Benno|Kalle|entscheid dich|Uaah/.test(z)),L=B.length?B:A,n=q['s'+i]=((q['s'+i]??Math.floor(Math.random()*L.length)-1)+1)%L.length;return GAME.nachbarSagt(i?'geselle':'zimmerer',L[n])};
 /* Wo steht das Bauteil? Der Baustaub hüllt es am Ende mit ein */const wand=id=>{const q=SS.find(q=>q&&q.an&&q.id===id&&q.sz==='am');if(!q)return[];const P=[];for(let i=0;i<20;i++){const st=i>13,u=st?((i-14)%3-1)*.8:((i%5)-2)*.62,v=st?SZ_+.25:ZW+.3,y=st?.35:.45+(i/5|0)*.8;P.push([q.x+u*q.co+v*q.si,y,q.z-u*q.si+v*q.co])}return P};
 return{wand,AM,an,suche,platz,start,takt,pose,nach,zeig,aus,da,imBild,sperrt,tor,vorn,verbaut,mitten,allein,ruhe,pausiert,tipp,SZ,WER,_s:(i=0)=>SS[i]}})();
