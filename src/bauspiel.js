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
 const H=[1.24,1.19,1.13],H2=[1.13,1.07,1.0],A=[.95,.8,.66],ROT=[1.42,.56,.36],ROT2=[1.24,.47,.3],EIS=[.72,.76,.82];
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
  becher:(b,C)=>{const L=[[0,0],[.062,0],[.07,.01],[.074,.125],[.066,.125],[.06,.015],[0,.012]].map(q=>new THREE.Vector2(...q));b.g(new THREE.LatheGeometry(L,16),C.wh,0,0,0,0,0,0,1,1,1,[.93,.96,1]);b.g(new THREE.TorusGeometry(.071,.007,6,18),C.sl,0,.125,0,PI/2,0,0,1,1,1,[.5,.75,1.3]);b.g(new THREE.TorusGeometry(.036,.01,6,12),C.wh,.088,.065,0,0,0,0,1,1.1,1,[.9,.93,1]);b.cyl(.063,.063,.004,C.so,0,.1,0,14,[.62,.42,.3])},
  brot:(b,C)=>{for(const y of[0,.045])b.boxC(.19,.032,.12,C.wd,0,y,0,0,0,0,[1.05,.72,.42],.014);b.boxC(.2,.014,.13,C.gr,0,.024,0,0,.05,0,[1.1,1.25,.7],.005);b.boxC(.19,.012,.125,C.rd,.005,.036,0,0,-.06,0,[1.25,.9,.85],.005)},
  kanne:(b,C)=>{const L=[[0,0],[.13,0],[.145,.02],[.12,.26],[.085,.32],[.085,.34],[0,.35]].map(q=>new THREE.Vector2(...q));b.g(new THREE.LatheGeometry(L,18),C.sl,0,0,0,0,0,0,1,1,1,[.55,.85,1.35]);for(let i=0;i<16;i++)b.orb(.008,C.wh,cos(i*2.4)*.135,.03+.014*i,sin(i*2.4)*.135*(1-.01*i),1,1,1,1.05,5);b.orb(.025,C.dk,0,.37,0,1,1,1,1,8);b.cylC(.02,.03,.17,C.sl,.155,.21,0,0,0,-.75,9,[.55,.85,1.35]);b.g(new THREE.TorusGeometry(.085,.013,6,14,PI),C.dk,-.13,.19,0,0,0,PI/2,1,1,1,1.2)},
  hammer:(b,C)=>{b.cylC(.026,.03,.5,C.wd,0,0,0,0,0,0,8,H2);b.cylC(.085,.085,.27,C.wd,0,.27,0,PI/2,0,0,12,[1.1,.85,.58]);for(const z of[-.1,.1])b.g(new THREE.TorusGeometry(.087,.009,5,16),C.dk,0,.27,z,0,0,0,1,1,1,1.3)},
  eimer:(b,C)=>{const L=[[0,.01],[.13,.01],[.14,.02],[.18,.3],[.168,.3],[.13,.04],[0,.04]].map(q=>new THREE.Vector2(...q));b.g(new THREE.LatheGeometry(L,18),C.sn,0,0,0,0,0,0,1,1,1,EIS);b.g(new THREE.TorusGeometry(.178,.01,6,22),C.sn,0,.3,0,PI/2,0,0,1,1,1,EIS.map(v=>v*1.15));b.g(new THREE.TorusGeometry(.176,.008,5,18,PI),C.dk,0,.3,0,0,.6,0,1,1,1,1.6)},
  brettl:(b,C)=>{b.boxC(1.3,.05,.17,C.wd,0,0,0,0,0,0,H,.012)},
  nagel:(b,C)=>{b.cylC(.03,.024,.22,C.wd,0,-.11,0,0,0,0,8,H2.map(v=>v*.86))},
  krumen:(b,C)=>{for(let i=0;i<14;i++){const q=.08+.3*((i*7)%11)/11;b.boxC(.05,.016,.03,C.wd,cos(i*2.4)*q,.012,sin(i*2.4)*q,0,i,.1,H.map(v=>v*(1-.05*(i%4))),.004)}}};
 function kit(){const k=TUN._k();if(!k.K)return null;RB=k.RB;K=k;if(!RB.bs_becher){const C=k.K.C;for(const n in TEILE)RB['bs_'+n]=b=>TEILE[n](b,C);for(const s in SZ)if(SZ[s].teile)for(const n in SZ[s].teile)RB['bs_'+n]=b=>SZ[s].teile[n](b,C,k.K)}return k}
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
 const vor=(P,seit,v,y)=>[P.x+sin(P.yaw)*v-cos(P.yaw)*seit,y+P.y,P.z+cos(P.yaw)*v+sin(P.yaw)*seit];
 const lin=(p,q,k)=>[mix(p[0],q[0],k),mix(p[1],q[1],k),mix(p[2],q[2],k)];
 const bogen=(p,q,h,k)=>{const r=lin(p,q,k);r[1]+=h*4*k*(1-k);return r};
 // Kopf in der Welt (örtlich): Punkt auf dem Hut
 const _v=new THREE.Vector3();
 const kopf=(X,x=0,y=.47,z=0)=>{const H=X&&X.H;if(!H)return[0,2.2,0];_v.set(x,.38+y,z).applyMatrix4(H.B.head.matrixWorld);return[_v.x-S.x,_v.y,_v.z-S.z]};
 const hand=(X,s)=>{const H=X&&X.H;if(!H)return[0,1,0];ARME.hand(H,s,_v);return[_v.x-S.x,_v.y,_v.z-S.z]};
 // Kaffeepause: a trinkt aus dem Becher, b isst sein Brot. Danach geht es weiter
 function pause(S,a,b,t,E,D=6){const k=berg(0,.5,D-.6,D,t);if(a){const s=berg(1.2,1.7,2.5,3,t)+berg(3.8,4.3,4.9,5.3,t),p=lin(vor(a,.16,.42,1.02),vor(a,.05,.36,1.5),s);a.R=[p[0],p[1],p[2],k];a.np-=.16*s;E.t('becher',0,p[0],p[1]-.05,p[2],a.yaw,-.75*s,0,k);if(s<.3&&t>1&&t<D-1&&Math.random()<E.dt*5)E.krume(p[0],p[1]+.1,p[2],0,.22,0,.035,0xffffff,1.1);if(E.bei(1.75)||E.bei(4.35))E.laut('blatt',.3)}
  if(b){const s=berg(.9,1.3,1.7,2.1,t)+berg(2.9,3.3,3.7,4.1,t),p=lin(vor(b,.1,.4,1.05),vor(b,.0,.38,1.47),s);b.R=[p[0],p[1],p[2],k];b.L=[...vor(b,-.1,.4,1.03+.4*s),k*.9];E.t('brot',0,p[0],p[1],p[2],b.yaw,.1,0,k*(1-.16*st(1.5,1.6,t)-.16*st(3.5,3.6,t)));b.np+=.05*sin(t*11)*berg(1.9,2.1,2.8,3,t)+.05*sin(t*11)*berg(3.9,4.1,5,5.2,t)}return k}
 // Hammerschlag: 0 = unten, 1 = ausgeholt. T = Abstand der Schläge
 const schlag=(t,T)=>{const c=(t/T)%1;return c<.55?st(0,.55,c):1-Math.pow(cl((c-.55)/.2),2)*(c<.75?1:1)};
 const trifft=(t,dt,T,von,bis)=>{if(t<von||t>bis)return false;const a=Math.floor((t-von)/T-.75),b=Math.floor((t-dt-von)/T-.75);return a>b&&a>=0};
 const E={dt:0,bei:t=>S.t0<t&&S.t>=t,laut:(n,v=.5)=>{if(S.nah)laut(n,v)},
  t(n,i,x,y,z,ry=0,rx=0,rz=0,s=1){const q=K,k=n+'|'+(S.nr*40+i);S.zeigt.add(k);const m=q.stell('bs_'+n,S.nr*40+i,S.x+x,y,S.z+z,ry,rx,rz,s*S.auf);m.castShadow=true;return m},
  staub:(x,z,r=.12,n=5,art='saege',y=.1)=>CHARS.staub(S.x+x,S.z+z,r,n,art,y),
  krume:(x,y,z,vx,vy,vz,s,f,l=.7,a=0)=>CHARS._tun.kruemel(S.x+x,y,S.z+z,vx,vy,vz,s,TUN._k().farbe(f),l,a)};
 const STUMM={dt:0,bei:()=>false,laut(){},t(){},staub(){},krume(){}};
 const SZ={};
 /*SZENEN-ANFANG*/
 /* Hammer: ziel = Punkt, der getroffen wird, k = 0 unten … 1 ausgeholt. wand: Schlag gegen etwas Senkrechtes */
 const hau=(E,P,z,k,w=1,i=0,wand=0)=>{const s=sin(P.yaw),c=cos(P.yaw);if(wand){const th=mix(0,-1.05,k),h=[z[0]-s*(.14+.16*k),z[1]-.27+.1*k,z[2]-c*(.14+.16*k)];P.R=[...h,w];E.t('hammer',i,h[0],h[1],h[2],P.yaw,th,0,w)}
  else{const th=mix(1.52,.25,k),r=.29+.06*k,h=[z[0]-s*r,z[1]+.13+.5*k,z[2]-c*r];P.R=[...h,w];E.t('hammer',i,h[0],h[1],h[2],P.yaw,th,0,w)}P.tp+=.16*(1-k)*w;P.ty+=(-.22*k+.08)*w};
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
    }else{let i=0;while(i<n-1&&t>=T0(i+1))i++;const u=t-T0(i),gag=i===5,g=gag?G:0,v=gag?Math.max(u<2.15?u:2.15,u-g):u,q=slot(i),zb=BZ+.16,fx=BX-.55,pfx=c=>BX-.5+.3*c;
     // Kalle
     a.x=K0[0];a.z=K0[1];const ya=zu(a,ST[0],ST[1]),yw=zu(a,fx,zb);
     if(!pa){const h=berg(0,.4,.5,.85,u);a.yaw=u<.72||u>2.15&&!gag||gag&&u>4.3?ya:yw;hocke(a,.8*h);a.tp+=.55*h;const top=[ST[0]-.05,.24+.062*(n-1-i),ST[1]],br=vor(a,0,.44,.98),tief=vor(a,0,.5,.72),los=vor(a,0,.62,1.5),kal=u<.42?top:u<.95?lin(top,br,st(.45,.9,u)):u<1.2?lin(br,tief,st(.95,1.18,u)):lin(tief,los,st(1.2,1.42,u)),w=st(.15,.38,u)*(1-st(1.42,1.75,u));
      a.tp+=-.16*berg(1.25,1.45,1.7,2,u)+.12*berg(.95,1.15,1.2,1.3,u);a.hy+=-.05*berg(.95,1.15,1.2,1.35,u)+.03*berg(1.3,1.42,1.5,1.7,u);for(const s of[1,-1]){const e=[kal[0]-cos(a.yaw)*.21*s,kal[1],kal[2]+sin(a.yaw)*.21*s,w];if(s>0)a.R=e;else a.L=e}
      // Der Ziegel: in der Hand, in der Luft, bei Benno, auf dem Dach
      const fang=[fx-.36,BY+1.12,zb+.22];let z=null,rx=.2,ry=a.yaw;if(u>.42&&u<1.42){z=kal;rx=mix(.2,.9,st(.95,1.4,u))}
      else if(u>=1.42&&u<2.02){const k=(u-1.42)/.6;z=bogen(los,gag?[S.hutz?S.hutz[0]:fx,S.hutz?S.hutz[1]:BY+2.25,S.hutz?S.hutz[2]:zb]:fang,.55,k);rx=.9+(gag?2*PI-.9:PI*2-.7)*k;ry=yw}
      else if(gag&&u<4.3){const m=S.hutz=kopf(S.X[1],0,.5,0);z=m;rx=.05*sin(t*3);ry=yw;if(u>3.45)z=lin(m,vor(b,0,.42,1.1),st(3.45,3.95,u))}
      // Benno
      const w0=i?pfx((i-1)%4):fx;b.y=BY;b.z=zb;const gx=pfx(i%4);
      b.x=v<2.15?mix(w0,fx,st(.1,.7,v)):mix(fx,gx,st(2.1,2.45,v));b.gehn=(v>.1&&v<.7&&Math.abs(w0-fx)>.1||v>2.1&&v<2.45&&Math.abs(gx-fx)>.1)?1:0;const yb=zu(b,a.x,a.z);b.yaw=v>2.12?PI:yb;
      const br2=vor(b,0,.42,1.08);
      if(gag&&u<4.3){// verträumt: schaut nach rechts, winkt einem Vogel nach
       b.ny=-1*berg(.5,.9,1.95,2.05,u);b.np=-.25*berg(.5,.9,1.95,2.05,u)+.0;const sch=berg(2.0,2.1,3.1,3.4,u);b.hy-=.07*berg(1.98,2.05,2.1,2.3,u);b.np+=.1*berg(2.0,2.08,2.15,2.3,u);b.L=[...vor(b,-.5,.2,1.1+.05*sin(t*9)),sch];b.R=[...vor(b,.5,.2,1.1-.05*sin(t*9)),sch];b.nr=.09*sin(t*6)*sch;
       if(u>3.1){const m=u<3.5?kopf(S.X[1],0,.44,.05):z,w=st(3.1,3.45,u);b.L=[...vor(b,-.22,.02,0),w];b.R=[...vor(b,.22,.02,0),w];for(const[H,s]of[[b.L,-1],[b.R,1]]){H[0]=m[0]-cos(b.yaw)*.22*s;H[1]=m[1];H[2]=m[2]+sin(b.yaw)*.22*s}}
       // Kalle hält sich den Bauch vor Lachen
       const l=berg(2.25,2.5,3.7,4,u);if(l>0){a.L=[...vor(a,-.08,.3,.95),l];a.R=[...vor(a,.1,.32,.88),l];a.tp+=(.22+.05*sin(t*17))*l;a.np-=.2*l;a.hy+=.012*sin(t*17)*l}}
      else{const f=st(1.3,1.65,u)*(gag?0:1);if(v<2.15){b.L=[...vor(b,-.2,.42,1.08+.1*(1-st(1.9,2.1,u))),f];b.R=[...vor(b,.2,.42,1.08+.1*(1-st(1.9,2.1,u))),f];b.hy-=.05*berg(1.95,2.05,2.08,2.2,u);b.np-=.12*berg(1,1.3,1.8,2.1,u)}}
      if(v>=2.02&&(!gag||u>=4.3)){const k=st(2.3,2.65,v),c=v<2.1&&!gag?lin(fang,br2,st(2.02,2.1,v)):br2;if(v<2.68){z=lin(c,q,k);rx=mix(.2,PI/2-.52,k);ry=b.yaw+(PI-b.yaw)*st(2.1,2.3,v)+PI*0}const w=v<2.75?1:1-st(2.75,2.98,v),m=v<2.68?z:q;b.L=[m[0]-cos(b.yaw)*.2*-1,m[1],m[2]+sin(b.yaw)*.2*-1,w];b.R=[m[0]-cos(b.yaw)*.2,m[1],m[2]+sin(b.yaw)*.2,w];b.tp+=.25*berg(2.3,2.6,2.75,2.95,v);if(v>=2.68)z=null}
      if(z)E.t('ziegel',19,z[0],z[1],z[2],ry,rx,0);liegt=v>=2.68?i+1:i;
      if(E.bei(T0(i)+1.42))E.laut('wisch',.3);if(E.bei(T0(i)+2.02)){E.laut(gag?'klopf':'tipp',.5);if(gag)E.staub(fx,zb,.15,6,'saege',BY+2.2)}if(E.bei(T0(i)+2.68+g)){E.laut('klopf',.35);E.staub(q[0],q[2]+.1,.1,4,'saege',q[1])}
      stapel(n-i-(u>.42?1:0));
     }else{liegt=n;const p=t-ende;a.x=K0[0];a.z=K0[1];a.yaw=p<6.6?.85:ya;b.y=BY;b.x=mix(pfx(3),BX-.1,st(0,.5,p));b.gehn=p<.5?1:0;b.yaw=0;b.z=zb+.24*st(.4,.8,p)*(1-st(6.3,6.8,p));sitz(b,.02,berg(.7,1.2,6.2,6.7,p));const s=berg(1.2,1.5,6,6.3,p);b.ll+=.12*sin(t*3)*s;b.lr-=.12*sin(t*3)*s;a.ny+=.35*berg(1,1.4,3,3.4,p);pause(S,a,b,p-1,E,5.4);
      E.t('kanne',0,ST[0],.2,ST[1],2.4);if(fertig)stapel(n);if(E.bei(T-.5)){E.staub(ST[0],ST[1],.4,10,'saege',.3)}}
     if(!fertig)for(let j=0;j<liegt;j++)auf(slot(j),j)}
    if(E.bei(T-.5)){E.staub(BX,PZ-.2,.7,16,'saege',BY+.5);E.laut('plopp',.5)}}}}
 /* ---------- gemeinsame Sachen für mehrere Szenen ---------- */
 const LEHM=[1.5,1.12,.72],LEHM2=[1.3,.95,.6];
 Object.assign(TEILE,{
  tisch:(b,C)=>{for(let i=0;i<4;i++)b.boxC(1.9+.04*(i%2),.05,.165,C.wd,.02*(i%3-1),.755,-.255+i*.17,0,0,0,H.map(v=>v*(1-.04*(i%3))),.012);for(const x of[-.66,.66]){b.boxC(.09,.08,.66,C.wd,x,.69,0,0,0,0,H2,.012);for(const s of[-1,1])b.boxC(.07,.72,.07,C.wd,x,.34,s*.2,-s*.24,0,0,H2,.012);b.boxC(.05,.05,.46,C.wd,x,.26,0,0,0,0,H2,.01)}},
  stroh1:(b,C)=>{for(let i=0;i<16;i++)b.boxC(.012,.34,.012,C.st,.05*sin(i*2.4),.0+.02*cos(i*5),.05*cos(i*2.4),.25*cos(i*3),0,.25*sin(i*2.4),[1.1,.9,.5].map(v=>v*(1-.05*(i%4))),.003)},
  strohkorb:(b,C)=>{b.cyl(.3,.23,.26,C.wd,0,0,0,18,[1.12,.9,.62]);for(const[y,r]of[[.05,.245],[.15,.275],[.26,.3]])b.g(new THREE.TorusGeometry(r,.02,6,26),C.wd,0,y,0,PI/2,0,0,1,1,1,[1.0,.76,.5]);b.blob(.26,C.st,0,.26,0,1,.4,1,[.8,.62,.34],.16,2,3);for(let i=0;i<60;i++){const a=i*2.4,q=.25*Math.sqrt((i+.5)/60);b.boxC(.2,.011,.013,C.st,cos(a)*q,.35-q*.35+.02*(i%3),sin(a)*q,.2*sin(i*3),i*1.7,.35*sin(i*5),[[1.1,.88,.5],[.95,.74,.4],[1.2,1,.62]][i%3])}},
  stein:(b,C)=>{b.boxC(.3,.17,.24,C.sn,0,0,0,0,0,0,[1.35,.52,.34],.03)}});
 /* ---------- BACKHAUS: Lehm stampfen ----------
    Kalle mauert den Ofenbogen, Benno stampft in der Wanne den Lehm. Dann steckt er fest, zieht, und sitzt auf einmal mitten drin */
 {const WX=-.85,WZ=-.3,OX=1.05,OZ=-.72,OY=.44,R=.44,D=2.2,GA=5*D,GE=GA+8.6,ST=[2.0,-1.02],nr=[0,8,1,7,2,6,3,5,4],
   teile={wanne:(b,C)=>{const n=18;for(let i=0;i<n;i++){const a=i/n*PI*2;b.boxC(.29,.4,.055,C.wd,sin(a)*.8,.2,cos(a)*.8,.08*0,a,0,H2.map(v=>v*(1-.07*(i%3))),.012)}b.cyl(.79,.77,.04,C.wd,0,0,0,26,H2);for(const y of[.09,.31])b.g(new THREE.TorusGeometry(.825,.016,6,40),C.dk,0,y,0,PI/2,0,0,1,1,1,1.3)},
    lehm:(b,C)=>{b.blob(.77,C.so,0,.17,0,1,.1,1,LEHM,.12,4,4);for(let i=0;i<9;i++)b.blob(.12+.03*(i%3),C.so,cos(i*2.4)*(.2+.055*i),.2,sin(i*2.4)*(.2+.055*i),1.3,.45,1.1,i%2?LEHM:LEHM2,.14,i,2);for(let i=0;i<34;i++){const a=i*2.4,q=.7*Math.sqrt((i+.5)/34);b.boxC(.17,.01,.012,C.st,cos(a)*q,.245,sin(a)*q,.1*sin(i),i*1.9,.12*sin(i*3),[1.1,.9,.52])}},
    sockel:(b,C)=>{for(let r=0;r<2;r++)for(let i=0;i<4;i++)b.boxC(.36,.2,.62,C.sn,-.6+i*.38+(r?.06:0),.1+r*.2,0,0,0,0,[[.95,.93,.88],[1.05,1.0,.92],[.86,.85,.82]][(i+r)%3],.05);b.boxC(1.62,.05,.7,C.sn,0,.42,0,0,0,0,[1.1,1.06,.98],.02)},
    lehre:(b,C)=>{const g=new THREE.CylinderGeometry(R-.1,R-.1,.34,20,1,false,-PI/2,PI);g.rotateX(PI/2);b.g(g,C.wd,0,0,0,0,0,0,1,1,1,H);b.boxC((R-.1)*2,.03,.34,C.wd,0,.0,0,0,0,0,H2,.01)},
    keil:(b,C)=>{b.boxC(.2,.158,.38,C.sn,0,0,0,0,0,0,[1.32,.5,.33],.022)},fuge:(b,C)=>{b.boxC(.19,.02,.36,C.so,0,0,0,0,0,0,LEHM,.006)},
    klumpen:(b,C)=>{b.blob(.13,C.so,0,0,0,1.2,.8,1,LEHM,.16,3,3)},fleck:(b,C)=>{b.blob(.09,C.so,0,0,0,1.4,.25,1,LEHM2,.2,5,2)}};
  SZ.lehm={teile,feld:[-1.85,2.5,-1.7,.75],T:9*D+8.6+3.4,T1:9*D+3.4,start:[[OX,-1.38,0],[WX,WZ,.3]],lampe:[.25,.5],
   satz:[['Stein auf Stein, un in der Mitte der Schlussstein.','Der Lehm hält die Hitze. Dat wird knusprig!','Immer schön stampfen, Benno!','Dat wird’n Ofen, da backen noch deine Enkel drin.'],['Das ist ja kalt an den Füßen!','Stampfen macht Spaß. Willst du auch mal?','Mehr Stroh, sonst reißt der Lehm.','Hoffentlich bleib ich nicht wieder stecken.']],
   spiel(S,a,b,t,E,T){const solo=!b;E.t('wanne',0,WX,0,WZ);E.t('lehm',0,WX,.012*sin(t*5.7),WZ,.4);E.t('sockel',0,OX,0,OZ);E.t('lehre',0,OX,OY,OZ);
    const ta=solo?t:t<GA?t:t<GE?GA-.001:t-8.6,i=Math.min(8,Math.floor(ta/D)),u=ta-i*D,gag=!solo&&t>=GA&&t<GE,g=t-GA,fertig=ta>=9*D,win=j=>PI-(j+.5)*PI/9,slot=j=>[OX+cos(win(j))*R,OY+sin(win(j))*R+.02,OZ];
    // Kalle: Stein holen, Lehm drunter, setzen, festklopfen
    a.x=OX;a.z=-1.38;const q=slot(nr[i]);let da=i;
    if(!fertig){const h=gag?0:berg(.05,.4,.55,.9,u);a.yaw=!gag&&u>.0&&u<.75?1.25:0;hocke(a,.85*h);a.tp+=.5*h;const top=[ST[0],.3+.0,ST[1]],br=vor(a,0,.42,1.0),k=gag?br:u<.5?top:u<1.05?lin(top,br,st(.5,.95,u)):lin(br,q,st(1.05,1.5,u)),w=gag?0:st(.2,.42,u)*(1-st(2.0,2.2,u));
     if(u>.45&&!gag){const r=st(1.05,1.5,u)*(win(nr[i])-0);E.t('keil',20,k[0],k[1]+.03*berg(1.5,1.55,1.6,1.66,u)*0,k[2],a.yaw*(1-st(1,1.4,u)),0,mix(0,win(nr[i]),st(1.05,1.5,u)))}
     const kl=u>1.6?.05*Math.max(0,sin((u-1.6)*PI*2/.28)):0;a.R=[k[0]-cos(a.yaw)*.12,k[1]+(u>1.5?.12+kl:0),k[2]+(u>1.5?-.05:sin(a.yaw)*.12),w];a.L=[k[0]+cos(a.yaw)*.12,k[1]+(u>1.5?.02:0),k[2]-sin(a.yaw)*.12-(u>1.5?.06:0),w*(u>1.5?.8:1)];a.tp+=.22*st(1,1.4,u)*(1-st(1.95,2.2,u))*(gag?0:1);
     for(const z of[1.74,2.02])if(!gag&&E.bei((solo||t<GA?0:8.6)+i*D+z)){E.laut('tipp',.5);E.staub(q[0],q[2]+.15,.1,3,'saege',q[1])}
    }else{// Schlussstein: drei kleine Schläge und einmal zufrieden anschauen
     const v=ta-9*D;da=9;if(v<2.1)hau(E,a,[OX-.02,OY+R+.13,OZ],schlag(v-.1,.62)*.55,berg(0,.25,1.95,2.1,v));else{a.L=[...vor(a,-.36,.1,.78),st(2.1,2.4,v)];a.R=[...vor(a,.36,.1,.78),st(2.1,2.4,v)];a.np=.12*sin((v-2.1)*7)}for(let n=0;n<3;n++)if(E.bei(T-3.4+.1+.62*(n+.75))){E.laut('klopf',.4);E.staub(OX,OZ,.12,4,'saege',OY+R+.1)}}
    if(t<T-.35)for(let j=0;j<da;j++){const p=slot(nr[j]);E.t('keil',j,p[0],p[1],p[2],0,0,win(nr[j]));const f=win(nr[j])+PI/18*(nr[j]<4?-1:1);if(nr[j]!==4)E.t('fuge',j,OX+cos(f)*R,OY+sin(f)*R+.02,OZ,0,0,f)}
    const rest=9-da-(!fertig&&!gag&&u>.45?1:0);for(let j=0;j<9;j++)if(j<rest||t>=T-.35)E.t('stein',j,ST[0]+((j%3)-1)*.02+(j%3-1)*.02,.1+(j/3|0)*.18,ST[1]+(j%3-1)*.27,.05*(j%4-1.5));if(E.bei(T-.35)){E.staub(OX,OZ,.6,14,'saege',.7);E.staub(ST[0],ST[1],.4,10,'saege',.3);E.laut('plopp',.5)}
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
     if(p>2.3&&p<4.6){const s=berg(2.5,2.9,4.1,4.5,p);b.L=[-.36,mix(1.0,1.18,st(3.5,4.2,p)),-.3,s];b.ny=.45*s}
     if(p>4.7){const s=berg(4.8,5.0,5.8,6.1,p),w=sin(p*13)*.08;b.L=[...vor(b,-.12,.02,.72+w),s];b.R=[...vor(b,.16,-.02,.72-w),s];b.tr=.05*sin(p*13)*s}}
    if(gag){// Kalle lacht, geht hin und zieht ihn hoch
     const p=g-2.5;if(g<2.5){a.yaw=-.75*st(.3,.7,g);a.L=[...vor(a,-.3,.12,.78),st(.4,.8,g)];a.R=[...vor(a,.3,.12,.78),st(.4,.8,g)]}else{const l=berg(.5,.8,1.35,1.6,p);const V=[OX,-1.38],W=[.08,-.38];if(p<1.45){a.yaw=-.8}else if(p<2.45)geh(a,p,[[1.45,...V],[2.0,.12,-1.2],[2.45,...W]]);else if(p<4.5){a.x=W[0];a.z=W[1];a.yaw=-PI/2;const s=berg(2.5,2.9,4.1,4.5,p);a.L=[-.36,mix(1.02,1.2,st(3.5,4.2,p)),-.3,s];a.tp=-.16*berg(3.4,3.8,4.1,4.4,p)+.12*berg(2.6,2.9,3.4,3.6,p);a.x+=.1*berg(3.4,3.9,4.2,4.5,p)}else if(p<5.6)geh(a,p,[[4.5,...W],[5.05,.12,-1.2],[5.6,...V]],0);
      a.tp+=(.22+.05*sin(t*17))*l;a.np-=.18*l;a.hy+=.012*sin(t*17)*l;if(l){a.L=[...vor(a,-.08,.3,.95),l];a.R=[...vor(a,.1,.32,.86),l]}}}}}}
 /* ---------- SCHEUNE: der schwere Balken ----------
    Beide ziehen den Balken am Seil hoch. Kalle lässt kurz los, weil seine Nase juckt, und schon hängt Benno in der Luft */
 {const PX=1.15,PZ=-1.0,PY=3.42,KP=[-.72,-.1],BE=[-1.62,.22],HU=1.25,JU=4*HU,JE=JU+4.6,HU2=JE+3*HU,
   teile={galgen:(b,C)=>{for(const x of[-1.05,1.05]){for(const s of[-1,1])b.cylC(.06,.075,3.62,C.wd,x,1.74,s*.34,-s*.19,0,0,9,H2);b.g(new THREE.TorusGeometry(.12,.03,6,14),C.st,x,3.44,0,0,PI/2,0,1,1,1,[1.05,.86,.52]);b.cylC(.035,.035,1.06,C.wd,x,.9,0,PI/2,0,0,7,H2);for(const s of[-1,1])b.blob(.15,C.sn,x,.03,s*.68,1.2,.55,1.1,.85,.2,s+3)}b.cylC(.08,.08,2.7,C.wd,0,3.52,0,0,0,PI/2,10,H);for(const s of[-1,1])b.boxC(.07,.75,.07,C.wd,s*.82,3.22,0,0,0,s*.72,H2,.012);b.boxC(.09,.24,.05,C.dk,0,3.36,0,0,0,0,1.2,.01)},
    rolle:(b,C)=>{b.g(new THREE.TorusGeometry(.13,.035,8,22),C.wd,0,0,0,0,0,0,1,1,1,[1.1,.9,.66]);b.cylC(.12,.12,.045,C.wd,0,0,0,PI/2,0,0,18,H2);b.cylC(.025,.025,.14,C.dk,0,0,0,PI/2,0,0,8,1.3);for(let i=0;i<4;i++)b.boxC(.03,.2,.05,C.wd,0,0,0,0,0,i*PI/4,[.95,.76,.56],.005)},
    balken:(b,C)=>{b.boxC(1.9,.2,.2,C.wd,0,0,0,0,0,0,H,.02);for(const s of[-1,1]){for(const[r,q]of[[.07,.9],[.045,1.1],[.022,.85]])b.cylC(r,r,.006,C.wd,s*(.952+.001*(.07-r)*20),0,0,0,0,PI/2,12,H.map(v=>v*q));b.g(new THREE.TorusGeometry(.155,.018,6,14),C.st,s*.5,0,0,0,PI/2,0,1,1,1,[1.1,.92,.58])}for(const x of[-.72,.1,.75])b.boxC(.09,.012,.1,C.wd2,x,.101,0,0,0,0,[.9,.8,.7],.003)}};
  SZ.seilzug={teile,feld:[-2.6,2.45,-1.75,1.05],T:HU2+3.2,T1:7*HU+3.2,start:[[KP[0],KP[1],1.9],[BE[0],BE[1],1.9]],lampe:[2.1,.7],
   satz:[['Hau ruck! Un noch ma!','Nich loslassen, Benno!','Der Balken kommt ganz nach oben.','Ächz … der is aber auch schwer.'],['Hau ruck!','Kalle, bitte nicht wieder loslassen.','Meine Arme werden immer länger.','Oben ist die Luft ganz gut.']],
   spiel(S,a,b,t,E,T){const solo=!b,nZ=solo?7:7,tz=solo?t:t<JU?t:t<JE?JU:t-(JE-JU),n=Math.min(nZ,Math.floor(tz/HU)),c=cl((tz-n*HU)/HU),zieh=st(.15,.62,c),gag=!solo&&t>=JU&&t<JE,g=t-JU,oben=tz>=nZ*HU,v=oben?tz-nZ*HU:0;
    let h=.24+(n+(n<nZ?zieh:0))*.29;const luft=gag?berg(.55,1.15,2.6,3.15,g):0;h-=.62*luft;const weg=v>1.7;
    E.t('galgen',0,PX,0,PZ);const RW=h/.13;E.t('rolle',0,PX,PY-.2,PZ,0,0,-RW);const sw=.05*sin(t*2.1)+.16*luft*sin(g*5);
    if(!weg){E.t('balken',0,PX+sw*.4,h,PZ,.06*sin(t*1.3),0,.03*sin(t*1.7)+.05*sw);for(const s of[-1,1])seil(E,s+1,[PX+sw*.4+s*.5,h+.13,PZ],[PX+sw*.15,h+.62,PZ],.8);seil(E,3,[PX+sw*.15,h+.62,PZ],[PX+.1,PY-.2,PZ])}
    else{E.t('balken',0,PX,.24,PZ,.1,0,0,st(2.1,2.4,v));if(E.bei(T-3.2+1.7)){E.staub(PX,PZ,.9,20,'saege',h);E.laut('plopp',.5)}if(E.bei(T-3.2+2.1)){E.staub(PX,PZ,.8,14,'saege',.3);E.laut('klopf',.5)}}
    // Seil und Hände
    const RO=[PX-.13,PY-.16,PZ],A0=[KP[0],KP[1]],zug=(P,X0,Z0,c,k)=>{P.x=X0;P.z=Z0;P.yaw=Math.atan2(PX-X0,PZ-Z0);P.tp=mix(.12,-.3,k);P.hy-=.035+.03*k;P.ll=mix(.35,.5,k);P.lr=mix(-.2,-.05,k);P.kl=.25*k;P.la=P.ra=.1;P.x-=.1*k*sin(P.yaw);P.z-=.1*k*cos(P.yaw)},
      k=oben||gag&&g>.25?0:zieh*(1-st(.72,.98,c));
    const ende=[solo?KP[0]-.95:BE[0]-.62,.08,solo?.35:.62];
    zug(a,...KP,c,k);const gr=(P,d)=>vor(P,0,mix(.62,.34,k)+d,mix(1.42,1.02,k)-d*.35);let ha=gr(a,0),wa=1;
    if(gag){const los=berg(.25,.5,2.2,2.6,g);wa=1-los;a.tp=mix(a.tp,.02,los);a.ll*=1-los;a.lr*=1-los;if(g>.4&&g<1.5){const s=berg(.45,.75,1.25,1.5,g);a.R=[...lin(vor(a,.15,.4,1.1),vor(a,.02,.3,1.62+.03*sin(g*30)),s),1];a.np=-.1*s;a.L=[...vor(a,-.3,.05,.75),.6]}else if(g>1.5&&g<2.6){a.yaw=mix(a.yaw,Math.atan2(BE[0]-KP[0],BE[1]-KP[1]),1);const s=berg(1.55,1.8,2.1,2.5,g);a.L=[...vor(a,-.4,.4,1.5),s];a.R=[...vor(a,.4,.4,1.5),s];a.hy+=.05*berg(1.55,1.65,1.75,1.9,g)}
     if(E.bei(JU+.55))E.laut('knarz',.4);if(E.bei(JU+3.12)){E.laut('fall',.3);E.staub(BE[0],BE[1],.3,8,'krume',.05)}}
    if(!solo){zug(b,...BE,c,k);let hb=gr(b,0);if(luft>0||gag){// Benno hängt am Seil
      const y=.72*luft;b.y=y;b.x=mix(BE[0],BE[0]+.2,luft);b.tp=mix(b.tp,.05,luft);b.hy=0;const z=sin(g*13)*luft;b.ll=.35*(1-luft)+.65*z;b.lr=-.2*(1-luft)-.65*z;b.kl=.5*luft+.4*Math.max(0,-z);b.kr=.5*luft+.4*Math.max(0,z);b.la=b.ra=.1+.08*luft;b.np=-.25*luft;b.yaw=mix(b.yaw,b.yaw-.5*luft,1);hb=lin(hb,[b.x+.12,y+2.02,b.z-.05],luft)}
     for(const s of[1,-1]){const q=[hb[0]+.0,hb[1]+(s>0?.07:-.07),hb[2],oben?1-st(.9,1.2,v):1];if(s>0)b.R=q;else b.L=q}
     if(!oben||v<1.1){if(wa>.5){seil(E,4,RO,ha);seil(E,5,ha,hb);a.R=[ha[0],ha[1]+.07,ha[2],wa];a.L=[ha[0],ha[1]-.07,ha[2],wa]}else{seil(E,4,RO,hb);seil(E,5,hb,hb.map((q,i)=>q+[0,-.01,0][i]))}seil(E,6,hb,[ende[0]+.1,.12,ende[2]])}
     if(gag&&wa<=.5&&!a.R){a.R=null}}
    else{seil(E,4,RO,ha);seil(E,6,ha,[ende[0]+.1,.12,ende[2]]);a.R=[ha[0],ha[1]+.07,ha[2],1];a.L=[ha[0],ha[1]-.07,ha[2],1]}
    if(!oben||v<1.1||solo)E.t('haufen',0,ende[0],0,ende[2],t*0,0,0,.9+.1*(n/nZ));else E.t('haufen',0,ende[0],0,ende[2]);
    if(oben){// geschafft: festmachen, Stirn abwischen, einschlagen
     const f=st(.9,1.2,v)*(1-st(2.7,3.1,v));if(v>=1.1){seil(E,4,RO,[KP[0]+.3,.12,KP[1]-.05])}a.tp=mix(a.tp,0,f);a.ll*=1-f;a.lr*=1-f;if(b){b.tp=mix(b.tp,0,f);b.ll*=1-f;b.lr*=1-f;if(v>.9){a.yaw=Math.atan2(BE[0]-KP[0],BE[1]-KP[1]);b.yaw=Math.atan2(KP[0]-BE[0],KP[1]-BE[1]);const M=[(KP[0]+BE[0])/2,1.62,(KP[1]+BE[1])/2],s=berg(1.1,1.5,1.62,2,v);a.R=[M[0],M[1],M[2]+.02,s];b.L=[M[0],M[1],M[2]-.02,0];b.R=[M[0]-.0,M[1],M[2],s];a.L=null;b.L=null;if(E.bei(T-3.2+1.5)){E.laut('klopf',.5);E.staub(M[0],M[2],.1,4,'saege',1.6)}}}
     else if(v>.9){const s=berg(1,1.4,2.2,2.6,v);a.R=[...vor(a,.1,.3,1.72),s];a.L=null;a.yaw=.6}}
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
 {const TX=.12,TZ=-.55,K=[.4,-1.28],B0=[-.95,.1],KO=[-1.55,-.35],F=[TX+.05,.98,TZ+.18],
   teile={nistkasten:(b,C)=>{b.boxC(.78,.04,.56,C.wd,0,.02,0,0,0,0,H2,.01);for(const s of[-1,1])b.boxC(.04,.56,.56,C.wd,s*.37,.29,0,0,0,0,H,.01);b.boxC(.74,.56,.04,C.wd,0,.3,-.26,0,0,0,H2,.01);b.boxC(.78,.15,.04,C.wd,0,.09,.27,0,0,0,H,.01);b.boxC(.9,.045,.74,C.wd,0,.62,.02,.16,0,0,H,.012);for(let i=0;i<3;i++)b.boxC(.9,.02,.02,C.wd,0,.6+.04*i+.0,.33-.25*i,.16,0,0,H2,.004);
      const h=new THREE.Shape();h.moveTo(0,-.05);h.bezierCurveTo(-.12,.05,-.05,.11,0,.05);h.bezierCurveTo(.05,.11,.12,.05,0,-.05);b.g(new THREE.ExtrudeGeometry(h,{depth:.012,bevelEnabled:false}),C.rd,0,.09,.291,0,0,0,.9,.9,1,[1.1,.7,.6])},
    ei:(b,C)=>{const g=new THREE.SphereGeometry(.07,14,10);g.scale(1,1.32,1);b.g(g,C.wh,0,0,0,0,0,0,1,1,1,[1.02,.84,.68])},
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
  SZ.nistkasten={teile,feld:[-2.05,2.15,-1.65,.85],T:26.5,T1:26.5,start:[[K[0],K[1],0],[B0[0],B0[1],-1.8]],lampe:[-1.9,.6],
   satz:[['Vier Nägel, und dat Huhn hat’n Zuhause.','Is noch gar nich fertig, du!','Leise, sie sitzt.','Mit Herz drauf, dat muss.'],['Schön weich mit viel Stroh.','Sie hat es eiliger als wir.','Die ist aber zutraulich!','Schau mal, ein Ei!']],
   spiel(S,a,b,t,E,T){const solo=!b;E.t('tisch',0,TX+.32,0,TZ);E.t('nistkasten',0,TX,.78,TZ);const ns=solo?1:st(1.5,5.6,t),neu=t>T-.4;E.t('nest',0,TX,.86,TZ+.02,0,0,0,neu?.45:.45+.55*ns);E.t('strohkorb',0,KO[0],0,KO[1],.4);
    const h=weg(t);E.huhn(0,...h);const da=t>9.2&&t<19;
    if(E.bei(8)||E.bei(9.25)||E.bei(19))E.laut('wisch',.4);if(E.bei(9.7)||E.bei(11.8)||E.bei(16)||E.bei(18.65))E.laut('tuck',.5);if((E.bei(9.7)||E.bei(19.05)))for(let i=0;i<7;i++)E.krume(TX+(Math.random()-.5)*.5,1,TZ+.2,(Math.random()-.5)*.9,.6+Math.random()*.6,.3+Math.random()*.5,.03+Math.random()*.02,i%2?0xfaf6ec:0xe9cf85,1.1);
    // Kalle: vier Nägel ins Dach, dann guckt er, dann klopft er ganz leise weiter
    a.x=K[0];a.z=K[1];const N=j=>[TX-.26+.17*j+.1,1.49,TZ-.14];const T1=1.0;
    const hack=(t0,j0,n,stark)=>{const u=t-t0,j=Math.min(n-1,Math.floor(u/(T1*2.4)));for(let q=0;q<4;q++){const f=q<j0+j?1:q===j0+j?cl((u-j*T1*2.4)/(T1*2)):0;if(q<j0+n&&f>0||q===j0+j)E.t('nagel',q,N(q)[0],N(q)[1]+.1-.085*f,N(q)[2],0,0,0,.8*st(0,.2,u-j*T1*2.4+(q<j0+j?9:0)))}const c=(u-j*T1*2.4),w=berg(-.2,.15,n*T1*2.4-.2,n*T1*2.4+.1,u);if(c<T1*2)hau(E,a,[N(j0+j)[0]-.02,1.5+.1*(1-cl(c/(T1*2))),N(j0+j)[2]],schlag(c,T1)*stark,w);else hau(E,a,[mix(N(j0+j)[0],N(Math.min(3,j0+j+1))[0],st(2,2.4,c)),1.55,N(j0)[2]],.35*stark,w);for(let q=0;q<2;q++)if(E.bei(t0+j*T1*2.4+T1*(q+.75))){E.laut(stark<.5?'tipp':'klopf',stark<.5?.25:.4);E.staub(N(j0+j)[0],N(j0+j)[2],.07,3,'saege',1.5)}a.L=[TX+.3,1.42,TZ-.3,w*.9]};
    if(t<6.9)hack(1.6,0,2,.75);else if(t>13.9&&t<18.9)hack(14,2,2,.3);else{for(let q=0;q<4;q++)if(q<(t>18?4:2)&&!neu)E.t('nagel',q,N(q)[0],N(q)[1]+.015,N(q)[2],0,0,0,.8);E.t('hammer',0,TX+.72,.83,TZ-.2,.6,PI/2,0)}
    if(t>8&&t<14){a.ny=.35*berg(8,8.3,8.9,9.3,t);a.np=.22*berg(9.3,9.7,13.5,13.9,t);const s=berg(9.9,10.3,11.6,11.9,t);a.L=[...vor(a,-.34,.1,.78),s];a.R=[...vor(a,.12,.2,1.98+.03*sin(t*14)),berg(10,10.4,11.3,11.6,t)];const l=berg(12.1,12.3,13.3,13.6,t);if(l){a.L=[...vor(a,-.08,.3,.95),l];a.R=[...vor(a,.1,.32,.86),l];a.tp+=(.2+.05*sin(t*17))*l;a.hy+=.012*sin(t*17)*l}}
    if(t>19.2){a.np=.12*berg(19.5,20,23.5,24,t);a.ny=-.35*berg(20.5,21,24,24.5,t);const s=berg(21.9,22.3,23.6,24,t);a.R=[...vor(a,.3,.3,1.45),s];a.L=[...vor(a,-.34,.1,.78),s]}
    const ei=t>19.05&&!neu;if(solo){if(ei)E.t('ei',0,TX,.98,TZ+.1,0,0,0,st(19,19.1,t)*(1-st(T-1,T-.6,t)));if(t>20&&t<25){a.L=[TX+.06,1.0,TZ+.05,0]}return}
    // Benno: dreimal Stroh holen, dann verscheucht er die Henne nicht, sondern sie ihn
    const G=[-.62,.12],yk=zu({x:B0[0],z:B0[1]},KO[0],KO[1]),yb=zu({x:G[0],z:G[1]},TX,TZ+.2);b.x=B0[0];b.z=B0[1];b.yaw=yk;
    if(t<6){const D=1.95,i=Math.min(2,Math.floor(t/D)),u=t-i*D;if(u<.65)geh(b,u,[[0,i?G[0]:B0[0],i?G[1]:B0[1]],[.4,...B0]],yk);else if(u<1.15)geh(b,u,[[.75,...B0],[1.15,...G]],yb);else{b.x=G[0];b.z=G[1];b.yaw=yb}const gr=berg(.2,.5,.6,.8,u);b.tp+=.55*gr;hocke(b,.35*gr);const k0=[KO[0]+.08,.42,KO[1]+.1],br=vor(b,0,.4,.95),q=u<.6?k0:u<1.15?lin(k0,br,st(.55,.85,u)):lin(br,F,st(1.15,1.5,u)),w=st(.15,.4,u)*(1-st(1.7,1.9,u));b.R=[q[0],q[1],q[2]+.02,w];b.L=[q[0]-.1,q[1]-.02,q[2]+.06,w*.9];b.tp+=.18*berg(1.15,1.45,1.6,1.9,u);if(u>.5&&u<1.62)for(let z=0;z<3;z++)E.t('stroh1',z,q[0]+.03*(z-1),q[1]+.03,q[2],z,1.3+.2*z,.2*z,1-st(1.5,1.62,u));if(E.bei(i*D+1.5)){E.laut('blatt',.4);E.staub(F[0],F[2]+.1,.1,3,'saege',F[1])}}
    else{geh(b,t,[[6,...G],[6.05,...G]],yb);if(t>7.6&&t<9.2){b.ny=-.5*berg(7.8,8.1,8.9,9.2,t);const s=berg(8.05,8.3,8.9,9.3,t);b.L=[...vor(b,-.42,.2,1.25),s];b.R=[...vor(b,.42,.2,1.25),s];b.x-=.12*berg(8.1,8.4,8.9,9.3,t);b.z+=.1*berg(8.1,8.4,8.9,9.3,t)}
     if(t>9.8&&t<13.6){const s=berg(10,10.4,11.6,11.8,t),w=.1*sin(t*9);b.L=[F[0]-.24,1.12+w,F[2]+.28,s];b.R=[F[0]-.02,1.12-w,F[2]+.3,s];b.tp+=.16*s;if(t>11.6){const z=berg(11.85,12,12.9,13.3,t);b.R=[...vor(b,.18+.05*sin(t*30),.3,1.3),z];b.L=null;b.hy-=.04*berg(11.85,11.95,12.05,12.3,t);b.tp-=.12*z;b.np-=.05*z}}
     if(t>14&&t<18.6){b.np=.14;const s=berg(14.3,14.8,17.8,18.3,t);b.L=[...vor(b,-.12,.26,.98),s];b.R=[...vor(b,.12,.28,1.0),s];b.nr=.09*sin(t*1.7)*s}
     if(t>18.9&&t<19.7){const s=berg(18.95,19.05,19.4,19.7,t);b.L=[...vor(b,-.42,.2,1.25),s];b.R=[...vor(b,.42,.2,1.25),s]}
     if(t>19.9){const e0=[TX,.99,TZ+.12],ob=vor(b,.12,.34,1.75),kr=[KO[0]+.05,.42,KO[1]+.05],e=t<21?e0:t<24?lin(e0,ob,st(21,21.7,t)):lin(ob,kr,st(24.4,25.2,t)),w=berg(20.2,20.8,25.3,25.6,t);b.R=[e[0]-.01,e[1]-.03,e[2]+.02,w];b.tp+=.24*berg(20.2,20.7,21,21.4,t);b.np-=.15*berg(21.4,21.8,23.8,24.2,t);if(t>21.6&&t<24)b.yaw=.25;if(t>=24){geh(b,t,[[24,...G],[24.6,...B0]],yk);b.tp+=.4*berg(24.7,25.1,25.4,25.8,t)}if(!neu||t<25.3)E.t('ei',0,...e,0,0,.1);if(E.bei(21.6))E.laut('stern',.4)}else if(ei)E.t('ei',0,TX,.99,TZ+.12);
     if(t>26)geh(b,t,[[26,...B0],[26.5,...B0]],yk)}
    if(E.bei(T-.4)){E.staub(TX,TZ,.5,12,'saege',1.1);E.laut('plopp',.4)}}}}
 /* ---------- KUHSTALL: der Weidezaun ----------
    Benno hält den Pfosten und mag gar nicht hinsehen. Kalle täuscht einmal an. Dann hängt die Stange, Benno lehnt sich gemütlich drauf, und sie gibt nach */
 {const PX=.15,PZ=-.45,K=[1.42,-.62],B=[-.62,-.3],LX=-2.05,HB=1.5,F0=6.0,FD=2.6,N=6,t0=i=>.5+i*HB+(i>3?FD:0),E1=t0(N)+.2,
   teile={pfosten:(b,C)=>{b.cylC(.085,.09,1.5,C.wd,0,.75,0,0,0,0,10,H2);b.cone(.09,.07,C.wd,0,1.5,0,10,H);b.g(new THREE.TorusGeometry(.09,.012,6,16),C.dk,0,1.38,0,PI/2,0,0,1,1,1,1.3);for(const y of[.72,1.18])b.boxC(.06,.13,.05,C.wd2,0,y,-.09,0,0,0,[.8,.72,.64],.01)},
    stange:(b,C)=>{b.cylC(.055,.062,2.42,C.wd,0,0,0,0,0,PI/2,9,H);for(const x of[-.6,.2,.8])b.cylC(.025,.02,.05,C.wd2,x,.05,.02,0,0,.3,6,[.9,.8,.7])},
    schlegel:(b,C)=>{b.cylC(.027,.032,.98,C.wd,0,-.42,0,0,0,0,8,H);b.cylC(.135,.135,.36,C.wd,0,-.95,0,PI/2,0,0,14,[1.08,.88,.64]);for(const z of[-.14,.14])b.g(new THREE.TorusGeometry(.137,.013,6,20),C.dk,0,-.95,z,0,0,0,1,1,1,1.3)}};
  SZ.zaun={teile,feld:[-2.6,2.25,-1.55,.75],T:E1+17.6,T1:E1+8,start:[[K[0],K[1],-PI/2],[B[0],B[1],PI/2]],lampe:[2,.7],
   satz:[['Schön festhalten, Benno!','Da büxt keine Kuh mehr aus.','Ich hab noch nie danebengehauen. Fast nie.','Ein Pfosten noch, dann sitzt dat.'],['Triff bloß den Pfosten!','Ich guck lieber nicht hin.','Die Kühe schauen auch schon.','Hält das wirklich?']],
   spiel(S,a,b,t,E,T){const solo=!b;let i=0;while(i<N-1&&t>=t0(i+1))i++;const u=t-t0(i),schl=t<E1-.1,ant=!solo&&t>=t0(3)+HB&&t<t0(3)+HB+FD,g=t-t0(3)-HB,nh=Math.min(N,Math.max(0,i+(u>.75*HB?1:0)))*(t<.5?0:1),fest=t>=E1-.1?N:nh;
    // alter Zaun links, neuer Pfosten
    const PH=[0,.0];E.t('pfosten',1,LX,-.32,PZ);E.t('pfosten',0,PX,.42-.12*fest-.02*Math.exp(-Math.max(0,u-.75*HB)*8)*(schl?1:0),PZ,.3,0,.02*sin(t*40)*Math.exp(-Math.max(0,u-.75*HB)*6)*(u>.75*HB&&schl?1:0));E.t('erdhaufen',0,PX,-.05,PZ,0,0,0,.35+.5*fest/N);
    E.t('stange',1,(LX+PX)/2-.05,.4,PZ-.12,0,0,.015);
    a.x=K[0];a.z=K[1];a.yaw=-PI/2;const top=1.5+.42-.12*fest;
    if(schl){// ausholen über die Schulter und von oben auf den Pfosten
     let k=ant?mix(0,1,berg(.1,.8,1.0,1.7,g))*1:t<.5?.15:schlag(u,HB);if(ant&&g>1)k=Math.max(k,.12);const hinten=k,p=vor(a,.05,mix(.42,.06,k),mix(1.42,1.95,k)),q=lin([PX+.0,top+.13,PZ],vor(a,.1,-.75,2.35),st(0,1,k)),r=stiel(E,'schlegel',0,p,q,.34,0);a.R=[...r,1];a.L=[...p,1];a.tp=mix(.26,-.18,k);a.hy+=mix(-.04,.02,k);a.ll=.22;a.lr=-.2;a.la=a.ra=.1;
     if(!ant&&t>.5&&E.bei(t0(i)+.75*HB)){E.laut('klopf',.7);E.laut('fall',.12);E.staub(PX,PZ,.12,5,'saege',top+.05);E.staub(PX,PZ,.25,6,'krume',.05)}
     if(ant&&g>1){const l=berg(1.1,1.4,2.2,2.5,g);a.tp+=(.12+.05*sin(t*17))*l;a.hy+=.014*sin(t*17)*l;a.np-=.12*l}}
    else E.t('schlegel',0,1.85,1.02,-1.0,.4,-.12,0);
    if(!solo&&schl){b.x=B[0];b.z=B[1];b.yaw=PI/2;const z=u>.75*HB&&!ant?Math.exp(-(u-.75*HB)*7):0,ds=ant?berg(.1,.5,1.2,1.5,g):berg(.25,.7,.95,1.4,u);b.R=[PX-.07,1.06+.03*sin(t*60)*z,PZ+.07,1];b.L=[PX-.07,.82+.03*sin(t*60)*z,PZ-.02,1];b.tp=.12;b.ny=-.95*ds;b.np=.22*ds;b.nr=.1*ds;b.hy-=.05*ds+.05*z;b.ll=.2;b.lr=-.16;b.la=b.ra=.08;b.x+=.015*sin(t*70)*z;if(ant&&g>1.4){b.ny=.1;b.np=-.08;b.tr=.0}}
    const ha=1.18-.3,YS=1.21-.32;
    if(!schl){const v=t-E1;
     const ZH=PZ-.15,ZU=PZ-.3,HZ=-.98,lx=LX+.1,rx=PX-.02,m=(LX+PX)/2;
     if(solo){// allein: Stange aufheben, einhängen, festnageln
      const p1=st(1.2,2.1,v),y=mix(.06,YS,p1),z=mix(ZU,ZH,p1);if(v<7.3)E.t('stange',0,m,y,z);const w=berg(.9,1.2,2.3,2.6,v),bu=berg(.8,1.15,1.25,1.8,v);if(v<.8)geh(a,v,[[0,...K],[.8,m,HZ]],0);else if(v<2.6){a.x=m;a.z=HZ;a.yaw=0}else if(v<3.2)geh(a,v,[[2.6,m,HZ],[3.2,rx-.12,HZ]],0);else if(v<6.8){a.x=rx-.12;a.z=HZ;a.yaw=0}else geh(a,v,[[6.8,rx-.12,HZ],[7.6,...K]],-PI/2);hocke(a,.8*bu);a.tp+=.5*bu;
      if(w){a.R=[m-.32,y,z-.03,w];a.L=[m+.32,y,z-.03,w]}if(v>3&&v<6.9)hau(E,a,[rx-.02,YS,PZ-.24],schlag(v-3.2,.85)*.7,berg(3,3.3,6.5,6.8,v),0,1);for(let n=0;n<4;n++)if(E.bei(E1+3.2+.85*(n+.75))){E.laut('klopf',.45);E.staub(rx,PZ-.2,.08,3,'saege',YS)}}
     else{// beide stehen hinter dem Zaun und schauen zu uns. Einhängen 0–3 · gemütlich anlehnen 3,4–5 · es kracht · 8–10 wieder rauf, Kalle nagelt
      const kr=st(5.0,5.22,v)*(1-st(8.6,9.4,v)),p1=st(1.4,2.4,v),bg=berg(3.8,4.2,4.9,5,v)*.045,yr=mix(.06,YS,p1)-bg*.4,yl=mix(.06,YS,p1)-bg,z0=mix(ZU,ZH,p1),y1=mix(yl,.07,kr),z1=mix(z0,PZ-.2,kr),auf_=x=>mix(y1,yr,cl((x-lx)/(rx-lx)));
      if(v<17)E.t('stange',0,(lx+rx)/2,(y1+yr)/2,(z1+z0)/2,0,0,Math.atan2(yr-y1,rx-lx));
      const SA=[rx-.26,HZ],SB=[lx+.46,HZ],w=berg(.95,1.2,2.4,2.8,v),bu=berg(.8,1.15,1.3,1.8,v),halt=(P,x,w)=>{P.R=[x-.2,auf_(x-.2)+.02,z1-.05,w];P.L=[x+.2,auf_(x+.2)+.02,z1-.05,w]};
      if(v<1)geh(a,v,[[0,...K],[1,...SA]],0);else if(v<9.4){a.x=SA[0];a.z=SA[1];a.yaw=v>2.9&&v<8.2?-PI/2+.55:0}
      if(v<3){hocke(a,.8*bu);a.tp+=.5*bu;halt(a,SA[0],w)}
      if(v<1)geh(b,v,[[0,...B],[.3,B[0]-.1,-.75],[1,...SB]],0);else if(v<9.3){b.x=SB[0];b.z=SB[1];b.yaw=0}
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
      if(v>=13.4){if(v<14.4)geh(b,v,[[13.4,lx+.3,HZ],[14.1,B[0]-.3,-.85],[14.4,...B]],.5);else{b.x=B[0];b.z=B[1];b.yaw=.5}
       const f=berg(14.9,15.3,16.4,16.9,v);if(v>14.6){a.R=[...vor(a,.34,.3,1.42),f];b.L=[...vor(b,-.34,.1,.8),f];b.R=[...vor(b,.34,.1,.8),f]}if(v>17){b.yaw=PI/2;a.yaw=-PI/2}}}
     if(E.bei(T-.7)){E.staub(PX,PZ,.5,14,'krume',.1);E.staub(-.8,PZ,.8,14,'saege',.8);E.laut('plopp',.5)}
     if(t>T-.7){/* der nächste Pfosten steht schon bereit */E.t('pfosten',0,PX,.42,PZ,.3);E.t('stange',0,(LX+PX)/2,.06,PZ-.3,0,0,0)}}
    else E.t('stange',0,(LX+PX)/2,.06,PZ-.3)}}}
 const ROSA=[1.25,.86,.82],FARBE=[.2,.56,.24];
 Object.assign(TEILE,{
  pinsel:(b,C)=>{b.cylC(.014,.018,.2,C.wd,0,.02,0,0,0,0,8,H);b.cylC(.03,.028,.05,C.sn,0,-.1,0,0,0,0,9,EIS);b.boxC(.055,.1,.03,C.st,0,-.165,0,0,0,0,[.9,.74,.5],.01)},
  topf:(b,C)=>{b.cyl(.11,.095,.17,C.sn,0,.085,0,16,EIS);b.cyl(.098,.098,.01,C.wh,0,.165,0,16,[.96,.94,.88]);b.g(new THREE.TorusGeometry(.11,.008,5,18,PI),C.dk,0,.16,0,0,0,0,1,1,1,1.4);b.boxC(.03,.07,.008,C.wh,.04,.12,.105,0,0,.1,[.96,.94,.88],.003)},
  kelle:(b,C)=>{b.cylC(.018,.021,.14,C.wd,0,.02,0,0,0,0,8,H);b.cylC(.008,.008,.08,C.dk,0,-.08,.01,.2,0,0,5,1.6);b.boxC(.11,.012,.17,C.sn,0,-.12,.07,0,0,0,EIS,.005)},
  sack:(b,C)=>{b.g(new THREE.SphereGeometry(.24,14,12),C.wh,0,.26,0,0,0,0,1,1.25,.8,[.82,.7,.52]);b.blob(.07,C.wh,0,.56,0,1.5,.6,1,[.88,.76,.58],.1,2,2);b.g(new THREE.TorusGeometry(.07,.014,6,14),C.st,0,.5,0,PI/2,0,0,1,1,1,[.9,.7,.42]);b.boxC(.2,.13,.01,C.wh,0,.28,.193,0,0,0,[1,.96,.86],.004)}});
 /* ---------- SCHWEINESTALL: der Futtertrog ----------
    Kalle baut den Trog, Benno streicht ihn an. Ein Ferkel schleicht sich an, klaut den Pinsel und haut damit ab */
 {const TX=.2,TZ=-.5,K=[1.42,-.52],B0=[-.98,-.5],PO=[-1.62,-.18],FS=1.12,
   teile={trog:(b,C)=>{for(const s of[-1,1]){b.boxC(1.5,.05,.36,C.wd,0,.32,s*.15,s*1.0,0,0,s>0?H:H2,.014);b.boxC(.05,.36,.62,C.wd,s*.74,.3,0,0,0,0,H2,.02);b.boxC(.3,.07,.08,C.wd,s*.6,.05,0,0,PI/2,0,H2,.014);b.boxC(.62,.08,.09,C.wd,s*.58,.05,0,0,PI/2,0,H,.014)}b.boxC(1.44,.04,.14,C.wd,0,.17,0,0,0,0,H2,.01)},
    streich:(b,C)=>{b.boxC(1,.05,.37,C.wh,0,.32,.156,1.0,0,0,FARBE,.012)},
    ferkel:(b,C)=>{b.orb(.25,C.wh,0,.31,0,.9,.88,1.25,ROSA,18);b.orb(.185,C.wh,0,.42,.31,1,.95,.95,ROSA,16);b.cylC(.075,.08,.09,C.wh,0,.38,.49,PI/2,0,0,14,[1.15,.68,.66]);for(const s of[-1,1]){b.orb(.016,C.dk,s*.027,.385,.538,1,1,.5,1,7);b.orb(.024,C.dk,s*.085,.47,.465,1,1.1,.7,.5,9);b.orb(.008,C.wh,s*.079,.48,.486,1,1,1,1.3,6);b.g(new THREE.ConeGeometry(.07,.13,8),C.wh,s*.125,.585,.27,.5,s*.4,-s*.4,1,1,.45,[1.1,.7,.68]);for(const z of[-.17,.17]){b.cylC(.052,.045,.18,C.wh,s*.12,.1,z,0,0,0,10,ROSA);b.cylC(.047,.05,.04,C.dk,s*.12,.02,z,0,0,0,10,2.2)}b.orb(.03,C.wh,s*.13,.385,.42,1.2,.8,.5,[1.3,.62,.62],8)}b.g(new THREE.TorusGeometry(.045,.015,6,14,5),C.wh,0,.38,-.33,0,PI/2,0,1,1,1,[1.12,.72,.7]);b.blob(.09,C.so,.17,.34,-.08,.35,1,1.2,ERDE,.12,2,2)}},
   LP=[[0,-2.62,.42],[8.5,-2.62,.42],[10.4,-2.2,.02],[11.25,-2.2,.02],[11.45,-2.1,-.05],[11.7,-2.12,.0],[12.5,-1.3,.72],[13.6,.3,.98],[14.4,1.4,.8],[14.6,1.6,.76],[18.3,1.6,.76],[19.4,.9,1.15],[21,-1.3,1.05],[22,-2.62,.42]],
   F=t=>{for(let i=1;i<LP.length;i++)if(t<LP[i][0]){const A=LP[i-1],B=LP[i],d=[B[1]-A[1],B[2]-A[2]],l=Math.hypot(...d),k=(t-A[0])/(B[0]-A[0]),v=l/(B[0]-A[0]);return[A[1]+d[0]*k,A[2]+d[1]*k,l>.13?Math.atan2(d[0],d[1]):t<9?1.7:t<13?1.85:1.5,l>.13?v>.7?2:1:0]}return[-2.62,.42,1.7,0]};
  SZ.trog={teile,feld:[-2.95,2.25,-1.35,1.3],T:25,T1:25,start:[[K[0],K[1],-PI/2],[B0[0],B0[1],PI/2]],lampe:[2,.5],
   satz:[['Dat wird’n Trog für richtig kleine Ferkel.','Grün? Den Schweinen is dat wurscht.','Haltet dat Ferkel!','Stabil muss er sein. Die schubsen.'],['Schön grün, das passt zum Hof.','He! Mein Pinsel!','Irgendwer guckt mir auf den Pinsel …','Das kitzelt gleich an der Nase.']],
   spiel(S,a,b,t,E,T){const solo=!b,neu=t>T-.4;E.t('trog',0,TX,0,TZ);const fa=t<9.4?cl((t-1.3)/8)*.56:t<19.6?.56:mix(.56,1,st(19.8,23.4,t)),YS=.41,ZS=TZ+.2;
    if(!solo&&!neu&&fa>.01){const m=E.t('streich',0,TX-.71+1.42*fa/2,0,TZ);if(m&&m.scale)m.scale.x*=1.42*fa}
    // Kalle nagelt an der rechten Stirnseite
    a.x=K[0];a.z=K[1];a.yaw=-PI/2+.18;const N=[TX+.72,.5,TZ+.06],jagt=!solo&&t>11.3&&t<18.6;
    {const A=t<11.3||solo&&t<11.6?0:18.9,Z=A?22:11,w=jagt?0:berg(A+.3,A+.7,Z-.3,Z+.1,t);if(w>0){const c=1.05,k=(t-A)%c;hocke(a,.5*w);a.tp+=.34*w;hau(E,a,[N[0],N[1]+.03,N[2]],schlag(k,c)*.6,w);a.L=[N[0]-.05,.56,TZ+.24,w*.9];if(w>.6&&E.bei(A+c*Math.floor((t-A)/c)+.79)){E.laut('klopf',.4);E.staub(N[0],N[2],.07,3,'saege',.55)}}else E.t('hammer',0,TX+.9,.06,TZ-.42,.6,PI/2,0);E.t('nagel',0,N[0],.53+.05*(1-cl((t%19)/10)),N[2],0,0,0,.8)}
    if(solo){E.t('topf',0,...[PO[0]+.6,0,PO[1]]);E.t('pinsel',0,PO[0]+.62,.215,PO[1],.5,PI/2,0);const s=berg(12.2,12.7,17,17.6,t);a.R=s?[...vor(a,.14+.02*sin(t*3),.12,1.72),s]:a.R;a.L=s?[...vor(a,-.34,.1,.8),s]:a.L;a.ny=.3*s;return}
    const fk=F(t),lauf=fk[3],hop=lauf?Math.abs(sin(t*(lauf>1?13:8)))*(lauf>1?.07:.025):0,hat=t>11.45&&t<17.1;
    E.t('ferkel',0,fk[0],hop,fk[1],fk[2],lauf>1?.12*sin(t*13):.22*berg(10.6,10.9,11.1,11.25,t),lauf?.06*sin(t*(lauf>1?6.5:4)):.03*sin(t*2),FS);
    if(E.bei(8.7)||E.bei(16)||E.bei(21.9))E.laut('grunz',.35);if(E.bei(11.45)||E.bei(13))E.laut('quiek',.4);if(lauf>1&&E.bei(11.7+.4*Math.floor((t-11.7)/.4)))E.staub(fk[0],fk[1],.12,2,'krume',.03);
    const sc=[fk[0]+sin(fk[2])*.6,hop+.4,fk[1]+cos(fk[2])*.6];E.t('topf',0,PO[0],0,PO[1]);const PT=[PO[0]+.02,.215,PO[1]],pin=(h,yaw,k)=>E.t('pinsel',0,h[0],h[1],h[2],yaw,k,0);
    // Benno steht links am Trog, man sieht ihn von der Seite. Eintunken: Er dreht sich über vorn zum Topf
    if(t<11.45){const D=2.4,u=t%D,tu=t>8.6?0:t<.2?0:berg(0,.4,.6,1,u),px=TX-.68+1.42*Math.max(.02,fa);b.x=mix(Math.min(-.66,px-.62),B0[0],tu);b.z=B0[1]+.06;b.yaw=mix(PI/2,-1.0,tu);b.gehn=u>.05&&u<1&&t<8.6&&fa>.25?1:0;hocke(b,.45);b.tp+=.32;
     if(t<9.3){const h=lin([px,YS+.2+.06*sin(t*7),ZS+.06],[PO[0]+.03,.37,PO[1]],tu),w=st(0,.3,t);b.R=null;b[tu>.5?'R':'R']=[h[0],h[1]+.03,h[2],w];pin(h,mix(PI,-1,tu),mix(.55,0,tu));b.L=[TX-.72,.52,TZ-.1,w*(1-tu)*.8]}
     else{pin(PT,.5,PI/2);b.x=B0[0]+.05;const s=berg(9.5,9.9,11.1,11.45,t);b.yaw=mix(PI/2,.5,s);b.tp-=.5*s;b.hy+=.11*s;b.L=[...vor(b,-.3,-.08,.75),s];b.R=[...vor(b,.3,-.08,.75),s];b.np-=.1*s}}
    else{if(hat)pin(t<11.5?PT:sc,fk[2]+PI/2,PI/2);const V=[B0[0]+.05,B0[1]+.06];
     if(t<12.5){b.x=V[0];b.z=V[1];b.yaw=-.7;const s=berg(11.65,11.8,12.2,12.5,t);b.L=[...vor(b,-.45,.25,1.5),s];b.R=[...vor(b,.45,.25,1.5),s];b.hy+=.06*berg(11.65,11.73,11.8,11.95,t)}
     else if(t<15.4){geh(b,t,[[12.5,...V],[13.1,-.78,.45],[14.1,-.1,.95],[15.4,.72,.78]],PI/2);const s=berg(12.7,13,14.9,15.3,t);b.tp+=.2*s;b.R=[...vor(b,.2,.62,1.0+.06*sin(t*15)),s];b.L=[...vor(b,-.3,.4,1.15-.06*sin(t*15)),s*.8]}
     else if(t<18.6){b.x=.72;b.z=.78;b.yaw=PI/2-.12;const h=berg(15.4,15.8,17.5,18.1,t);hocke(b,.62*h);b.tp+=.3*h;const g=berg(16.7,16.95,17.1,17.2,t),p=lin(sc,vor(b,.2,.32,1.05),st(17.1,17.6,t));
      const x=fk[0]-.12+.05*sin(t*7);b.R=t>16.6?[p[0],p[1],p[2]-.03,st(16.7,17,t)]:null;b.L=[x,.66,fk[1]-.02,berg(15.8,16.1,17.2,17.5,t)];if(!b.R)b.R=[x-.16,.63,fk[1]+.1,berg(15.8,16.1,16.5,16.7,t)];if(t>=17.1)pin(p,b.yaw,PI/2-.95*st(17.1,17.6,t));b.np+=.05*sin(t*9)*berg(15.9,16.1,17,17.2,t)}
     else{// den Rest streicht er von hinten, über die Kante
      const px=TX-.71+1.42*Math.max(.56,fa),HZ=-1.13,X=-.12;if(t<20)geh(b,t,[[18.6,.72,.78],[19.1,-.62,.5],[19.45,-1.0,-.5],[19.7,-.7,-1.1],[20,X,HZ]],0);else{b.x=X+.35*(cl((fa-.56)/.44));b.z=HZ;b.yaw=0}const k=berg(19.9,20.2,23.4,23.8,t);hocke(b,.4*k);b.tp+=.42*k;const h=t<19.9?vor(b,.2,.32,1.05):lin(vor(b,.2,.32,1.05),[px,YS+.2+.05*sin(t*7),ZS+.05],k);if(!neu)pin(h,b.yaw+PI*0,t<19.9?.6:mix(.6,-.35,k));b.R=[h[0],h[1]+.02,h[2]-.02,1-st(T-.4,T-.1,t)];b.L=[...vor(b,-.34,.1,.8),berg(23.9,24.2,24.4,24.6,t)]}}
    if(jagt){a.yaw=mix(-PI/2+.18,-.5,st(11.4,11.8,t));const l=berg(12.4,12.8,17.6,18.2,t);a.L=[...vor(a,-.08,.3,.95),l];a.R=[...vor(a,.1,.32,.86),l];a.tp+=(.16+.05*sin(t*17))*l;a.hy+=.012*sin(t*17)*l;const z=berg(11.5,11.7,12.2,12.4,t);if(z&&!l)a.R=[...vor(a,.1,.6,1.3),z]}
    if(neu)pin(PT,.5,PI/2);if(E.bei(T-.4)){E.staub(TX,TZ,.8,16,'saege',.4);E.laut('plopp',.4)}}}}
 /* ---------- TRÜFFELSCHWEINE: die junge Eiche ----------
    Benno gräbt, Kalle bringt die kleine Eiche. Einpflanzen, antreten, angießen – und Benno kriegt den letzten Schwall auf die Schuhe */
 {const PX=.1,PZ=.12,K0=[1.75,-.5],KE=[.88,-.5],B0=[-.74,-.42],HP=[-1.5,.05],
   teile={eiche:(b,C)=>{b.cylC(.022,.036,.85,C.br,0,.5,0,.03,0,.04,8,[1,.92,.82]);for(let i=0;i<9;i++){const a=i*2.4,y=.55+.055*i,l=.3-.018*i;b.cylC(.007,.013,l,C.br,cos(a)*l*.4,y+l*.28,sin(a)*l*.4,sin(a)*.95,0,-cos(a)*.95,5,.95);for(let k=0;k<3;k++){const q=.45+.28*k,x=cos(a)*l*q*1.15,z=sin(a)*l*q*1.15,yy=y+l*q*.75,e=a+k*2.1;for(const[d,g]of[[0,.075],[.07,.06],[.125,.04]])b.orb(g,C.gr,x+cos(e)*d,yy+.03*k-.03*d,z+sin(e)*d,1.15,.16,.75,[[.92,1.0,.62],[.78,.92,.5],[1.1,1.1,.62]][(i+k)%3],7)}}
      b.blob(.17,C.so,0,-.02,0,1,.82,1,ERDE2,.14,3,3);for(let i=0;i<7;i++){const a=i*.9;b.cylC(.004,.008,.13,C.wd,cos(a)*.13,-.1,sin(a)*.13,sin(a)*.7,0,-cos(a)*.7,4,[1.1,.9,.66])}},
    loch:(b,C)=>{b.cylC(.27,.27,.012,C.so,0,.012,0,0,0,0,20,[.34,.26,.2]);for(let i=0;i<14;i++){const a=i/14*PI*2;b.blob(.055+.014*(i%3),C.so,cos(a)*.29,.02,sin(a)*.29,1.2,.6,1.1,i%2?ERDE:ERDE2,.16,i,1)}},
    scheibe:(b,C)=>{b.blob(.3,C.so,0,.0,0,1,.22,1,ERDE2,.12,6,3);for(let i=0;i<12;i++){const a=i/12*PI*2;b.blob(.045,C.so,cos(a)*.3,.02,sin(a)*.3,1.2,.7,1.1,ERDE,.14,i,1)}},
    stab:(b,C)=>{b.cylC(.022,.026,1.1,C.wd,0,.5,0,0,0,0,7,H);b.cone(.024,.06,C.wd,0,1.07,0,7,H2)},
    bast:(b,C)=>{b.g(new THREE.TorusGeometry(.055,.011,5,16),C.st,0,0,0,PI/2,0,0,1.4,1,1,[1.1,.9,.52])},
    giess:(b,C)=>{b.cyl(.13,.145,.26,C.sn,0,.0,0,18,[.62,.82,.7]);b.cyl(.135,.13,.02,C.dk,0,.13,0,18,1.2);b.cylC(.018,.03,.34,C.sn,0,.05,.25,.95,0,0,8,[.62,.82,.7]);b.cylC(.055,.02,.05,C.sn,0,.16,.41,.95,0,0,12,[.7,.9,.78]);b.g(new THREE.TorusGeometry(.12,.013,6,18,PI),C.sn,0,.13,-.03,0,PI/2,0,1,1.1,1,[.7,.9,.78])}};
  SZ.eiche={teile,feld:[-2.05,2.25,-1.1,.65],T:27,T1:26,start:[[K0[0],K0[1],-1.1],[B0[0],B0[1],1.0]],lampe:[2.05,.45],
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
     if(!gr){if(t<10.4)geh(a,t,[[6.4,...B],[7.6,1.05,-.42],[8.1,1.05,-.42],[9.4,...B],[10.4,...B]],t<8.1&&t>7.6?1.6:zu({x:B[0],z:B[1]},PX,PZ));const bu=berg(7.5,7.85,8,8.3,t)+berg(9.4,9.7,9.9,10.3,t);hocke(a,.7*bu);a.tp+=.45*bu;const tr=vor(a,0,.42,.62),z=t<7.9?[1.62,.2,-.42]:t<9.4?lin([1.62,.2,-.42],tr,st(7.9,8.2,t)):lin(tr,[PX,.02,PZ],st(9.4,9.8,t));if(!neu)E.t('eiche',0,...(t<9.8?z:[PX,.02,PZ]),.4,0,t<9.8?0:wack);const w=berg(7.6,7.9,9.9,10.3,t);if(w){a.R=[...lin(z,vor(a,.14,.34,.95),.5),w];a.R[0]=z[0]-cos(a.yaw)*.13;a.R[1]=z[1]+.12;a.R[2]=z[2]+sin(a.yaw)*.13;a.L=[z[0]+cos(a.yaw)*.13,z[1]+.12,z[2]-sin(a.yaw)*.13,w]}}
     else E.t('eiche',0,1.62,.2,-.42,.4)}
    else{const Q0=[1.45,-.3];
     if(t<6.6){a.x=K0[0];a.z=K0[1];a.yaw=-1.05+.1*sin(t);a.tp=.02;const h=vor(a,-.02,.36,.72);E.t('eiche',0,h[0],h[1]+.02*sin(t*1.3),h[2],.4,.03*sin(t*1.3));a.L=[h[0]+.0,h[1]+.1,h[2]+.15,1];a.R=[h[0]+.0,h[1]+.02,h[2]-.15,1];a.np=.1}
     else if(t<9.6){geh(a,t,[[6.6,...K0],[8.4,...KE]],zu({x:KE[0],z:KE[1]},PX,PZ));const h=t<8.6?vor(a,-.02,.36,.72):lin(vor(a,-.02,.36,.72),[PX,.02,PZ],st(8.6,9.5,t)),bu=st(8.6,9.4,t);hocke(a,.62*bu);a.tp+=.42*bu;E.t('eiche',0,...h,.4,.03*sin(t*7)*(t<8.4?1:0));const c=cos(a.yaw)*.14,s=sin(a.yaw)*.14;a.R=[h[0]-c,h[1]+mix(.06,.2,bu),h[2]+s,1];a.L=[h[0]+c,h[1]+mix(.06,.2,bu),h[2]-s,1]}
     else{a.x=KE[0];a.z=KE[1];a.yaw=zu(a,PX,PZ);if(!neu)E.t('eiche',0,PX,.02,PZ,.4,0,wack);const h=1-st(14.4,14.9,t),bu=1-st(9.7,10.4,t);hocke(a,.62*bu);a.tp+=.42*bu+.12*h;const g=st(9.7,10.4,t),z=[PX,mix(.2,.62,g),PZ];a.R=[z[0]+.02,z[1],z[2]-.03,h];a.L=[z[0]+.05,z[1]+.14*g+.0,z[2]+.04,h]}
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
     const bu=berg(t0+.9,t0+1.2,t0+1.35,t0+1.7,t),gi=berg(20.4,20.9,23.7,24.2,t),da=t>t0+1.25;hocke(A,.7*bu);A.tp+=.5*bu+.1*gi;const h=vor(A,.1,.36,.98+.06*gi),kn=da?lin(kn0,h,st(t0+1.25,t0+1.6,t)):kn0,weg=t>T-.4;A.R=[kn[0],kn[1]+.24,kn[2],st(t0+.95,t0+1.2,t)*(1-st(T-.4,T-.1,t))];A.L=[kn[0]+cos(A.yaw)*.08,kn[1]-.05,kn[2]-sin(A.yaw)*.08,.9*gi];
     // der Strahl folgt der Tülle; einmal schaut Kalle zu Benno und gießt daneben
     const dn=solo?0:berg(22.0,22.35,23.2,23.6,t);A.yaw-=.52*dn;A.ny=-.25*dn+0;const kip=.62*gi;if(!weg)E.t('giess',0,...kn,A.yaw+(da?0:.0),kip*1.0);
     if(gi>.7){const f=[sin(A.yaw),cos(A.yaw)],tu=[kn[0]+f[0]*(.42*cos(kip)+.17*sin(kip)),kn[1]+.17*cos(kip)-.42*sin(kip),kn[2]+f[1]*(.42*cos(kip)+.17*sin(kip))];const wf=.2+.3*dn,zi=[tu[0]+f[0]*wf,.03,tu[2]+f[1]*wf];for(let s=-1;s<2;s++){const q=[zi[0]-f[1]*.05*s,zi[1],zi[2]+f[0]*.05*s],m=[(tu[0]*1.2+q[0]*.8)/2+f[0]*.04,(tu[1]+q[1])/2+.09,(tu[2]*1.2+q[2]*.8)/2+f[1]*.04];for(let z=0;z<7;z++){const k=((t*2.6+z/7+s*.13)%1+1)%1,p=[tu[0]*(1-k)*(1-k)+2*m[0]*k*(1-k)+q[0]*k*k,tu[1]*(1-k)*(1-k)+2*m[1]*k*(1-k)+q[1]*k*k,tu[2]*(1-k)*(1-k)+2*m[2]*k*(1-k)+q[2]*k*k];E.t('tropfen',(s+1)*7+z,...p,0,0,0,.55+.35*k)}}if(E.bei(20.9+.5*Math.floor((t-20.9)/.5)))E.laut('platsch',.12);if(E.dt&&Math.random()<.35)E.krume(zi[0],.05,zi[2],(Math.random()-.5)*.8,.9,(Math.random()-.5)*.8,.025,0xbfe0f2,.35)}
     if(!solo){// Benno freut sich, wird nass, hüpft
      const V=[-.42,-.4];b.x=V[0];b.z=V[1];b.yaw=zu(b,PX,PZ);if(t<t0+.0)0;const n=berg(22.25,22.4,23.4,23.7,t),s=sin(t*15);b.y=.1*Math.abs(s)*n;b.ll=.6*Math.max(0,s)*n;b.lr=.6*Math.max(0,-s)*n;b.kl=.8*Math.max(0,s)*n;b.kr=.8*Math.max(0,-s)*n;b.np=.3*n;b.L=[...vor(b,-.5,.12,1.15),n];b.R=[...vor(b,.5,.12,1.15),n];b.x-=.12*st(22.3,23,t)*(1-st(25.6,26.4,t));
      const sch=berg(24.2,24.4,25.3,25.6,t);b.lr+=.6*sch;b.kr+=.35*sch+.3*sch*sin(t*24);b.tr-=.08*sch;const l=berg(24.2,24.5,25.6,25.9,t);a.tp+=(.12+.05*sin(t*17))*l;a.hy+=.012*sin(t*17)*l;a.L=[...vor(a,-.08,.3,.92),l]}}
    if(neu)E.t('giess',0,...kn0,.9);if(E.bei(T-.4)){E.staub(PX,PZ,.5,16,'krume',.3);E.laut('plopp',.4)}
    if(t>T-1&&!solo)geh(b,t,[[T-1,-.42,-.4],[T-.4,...B0]],1);if(neu)E.t('eiche',0,1.45,.72,-.33,.4)}}}
/*SZENEN-ENDE*/
 /* ---------- Welche Szene gehört zu welchem Gebäude? ---------- */
 const WER={haus:'ziegel',lager:'seilzug',ofen:'lehm',huehner:'nistkasten',kuehe:'zaun',schweine:'trog',trueffel:'eiche'};
 const szeneVon=o=>WER[o.type]||WER[o.id];
 const an=o=>!!(typeof GAME!=='undefined'&&(GAME.admin||GAME.probe)&&!(GAME.tut&&GAME.tut())&&szeneVon(o)&&SZ[szeneVon(o)]);
 /* Freier Platz: am liebsten mittig vor dem Haus, sonst daneben. frei(x,z,r) kommt aus chars.js, steht = wo schon jemand ist */
 function suche(o,frei,steht,vorn,zuG){const Q=SZ[szeneVon(o)],F=Q.feld,rw=(o.w||2)/2,rd=(o.d||2)/2,L=[];let b=null,bs=1e9;
  for(let z=o.z-rd*.4-F[2];z<=o.z+rd+4.6-F[2]*.5;z+=.25)for(let x=o.x-rw-3.6;x<=o.x+rw+3.6;x+=.35){const dz=z+F[2]-(o.z+rd),neben=x+F[0]>o.x+rw-.2||x+F[1]<o.x-rw+.2;if(dz<-.4&&!neben)continue;const dx=Math.max(0,x+F[0]-(o.x+rw),o.x-rw-(x+F[1]));
   let w=Math.max(0,dz)*1.1+dx*.8+(neben?2.2:0)+Math.max(0,-dz)*.6+Math.abs(x-o.x)*.16;for(const p of steht){const u=Math.hypot(Math.max(0,x+F[0]-p[0],p[0]-x-F[1]),Math.max(0,z+F[2]-p[1],p[1]-z-F[3]));if(u<.5)w+=50;else if(u<1.3)w+=2}if(w<48)L.push([w,x,z])}
  L.sort((p,q)=>p[0]-q[0]);
  for(const[w0,x,z]of L){if(w0>=bs)break;let ok=1,w=w0;for(let u=F[0]+.3;u<=F[1]-.25&&ok;u+=.42)for(let v=F[2]+.3;v<=F[3]-.25;v+=.42){if(!frei(x+u,z+v,.34)){ok=0;break}if(vorn)w+=vorn(x+u,z+v)*.05}
   if(ok){if(zuG)for(const p of[[F[0]+.6,0],[0,0],[F[1]-.6,0]])if(zuG(x+p[0],z+p[1]))w+=1.6;for(const v of[.7,1.3,1.9])for(const u of[F[0]*.6,0,F[1]*.6])if(!frei(x+u,z+F[3]+v,.12))w+=.3}
   if(ok&&w<bs){bs=w;b={x,z,sz:szeneVon(o)}}}return b}
 // Erster Platz der beiden, dahin laufen sie
 const platz=(q,r)=>{const Q=SZ[q.sz],p=Q.start[r==='bb'?1:0];return{x:q.x+p[0],z:q.z+p[1],yaw:p[2]}};
 function start(o,q,nr=0){const Q=SZ[q.sz];S=SS[nr]={id:o.id,type:o.type,area:o.area||'hof',x:q.x,z:q.z,sz:q.sz,Q,nr,t:0,runde:0,hier:[0,0],A:[leer(),leer()],X:[null,null],zeigt:new Set(),war:new Set(),auf:0,t0:0};CHARS.markGrid&&CHARS.markGrid(S.area)}
 function aus(nr=0){const q=SS[nr];if(!q)return;SS[nr]=null;CHARS.markGrid&&CHARS.markGrid(q.area);if(q.an&&(WORLD.area||'hof')===q.area)CHARS.staub(q.x,q.z,1.1,22,'saege',.3);const k=TUN._k();if(k.K&&RB)for(const n of new Set([...q.zeigt,...q.war])){const i=n.lastIndexOf('|');k.weg_('bs_'+n.slice(0,i),+n.slice(i+1),+n.slice(i+1)+1)}for(const X of q.X)if(X&&X.H){X.H.sp=null;X.H.hoehe=0}}
 const sperrt=(a,x,z)=>SS.some(q=>{if(!q||!q.an||a!==q.area)return false;const F=q.Q.feld;return x>q.x+F[0]+.1&&x<q.x+F[1]-.1&&z>q.z+F[2]+.1&&z<q.z+F[3]-.1});
 const verbaut=()=>{const q=SS[0];if(!q)return false;const F=q.Q.feld;return GAME.objects().some(o=>o.id!==q.id&&(o.area||'hof')===q.area&&o.x+(o.w||1)/2>q.x+F[0]+.4&&o.x-(o.w||1)/2<q.x+F[1]-.4&&o.z+(o.d||1)/2>q.z+F[2]+.4&&o.z-(o.d||1)/2<q.z+F[3]-.4)};
 // Benno muss an die zweite Baustelle oder kommt zurück: Die Szene geht dann mit einem oder mit zweien weiter
 const mitten=dt=>{const q=SS[0];if(!q||!q.an||!q.hier[1])return false;q.wart=(q.wart||0)+dt;const g=q.Q.los?q.Q.los(q.t):q.t<.5;if(g)q.wart=0;return!g&&q.wart<30};
 const allein=()=>{const q=SS[0];if(!q)return;if(q.X[1]&&q.X[1].H){q.X[1].H.sp=null;q.X[1].H.hoehe=0}q.X[1]=null;q.hier[1]=0;neu(q)};
 const ruhe=()=>{const q=SS[0];if(q){q.ruht=1;neu(q);for(const X of q.X)if(X&&X.H){X.H.sp=null;X.H.hoehe=0}q.hier=[0,0]}};
 function neu(q){q.t=0;q.t0=0;if(q.Q.neu)q.Q.neu(q)}
 const da=(i=0)=>SS[i]&&SS[i].id;
 const boden=z=>0;
 /* Bewegung: Die Uhr läuft, sobald alle da sind. Wer allein baut, macht die Rolle des ersten */
 function takt(X,rolle,dt,MT){const nr=X.eigen?1:0,q=SS[nr];if(!q)return;S=q;S.nah=MT.nah;const r=rolle==='bb'?1:0,H=X.H,m=H.m;S.X[r]=X;S.hier[r]=2;if(S.ruht)S.ruht=0;
  if(r===0){S.an=1;S.dt=dt;S.zwei=S.hier[1]>0;if(S.hier[1]>0)S.hier[1]--;
   // ein neuer kommt dazu oder einer geht: am Anfang der Runde beginnen
   if(S.war2!==undefined&&S.war2!==S.zwei)neu(S);S.war2=S.zwei;S.t0=S.t;S.t+=dt;const T=S.zwei?S.Q.T:(S.Q.T1||S.Q.T);if(S.t>=T){S.t-=T;S.t0=S.t-dt;S.runde++;if(S.Q.neu)S.Q.neu(S)}}
  const P=S.A[r];rechne();
  const x=S.x+P.x,z=S.z+P.z,d=Math.hypot(x-m.x,z-m.z);m.moving=false;const v=d/Math.max(.001,dt);
  if(d>.5&&!S['nah'+r]){/* noch nicht am Platz: das letzte Stück gehen */const k=Math.min(1,dt*1.7/d);m.tyaw=Math.atan2(x-m.x,z-m.z);m.x+=(x-m.x)*k;m.z+=(z-m.z)*k;m.v=1.6}else{S['nah'+r]=1;const e=d>.06&&!P.gehn?Math.min(1,dt*9):1;m.x+=(x-m.x)*e;m.z+=(z-m.z)*e;m.v=P.gehn&&v<4?v:MT.damp(m.v,0,14,dt);m.tyaw=P.yaw}
  MT.setProps(H,null);H.act='bauspiel';H.sp=P;H.hoehe=P.y;H.lookAt=P.blick||0;H.lookP=0;H.lookT=.5}
 // Die Szene für diesen Augenblick ausrechnen: Haltung und Hände für beide
 function rechne(){if(S.bild===S.t&&S.fertig)return;S.bild=S.t;S.fertig=1;for(const P of S.A){const n=leer();for(const k in n)P[k]=n[k]}
  // Die Sachen stellt erst zeig() hin, darum hier ohne
  E.dt=S.dt||0;S.stumm=1;spiele(STUMM);S.stumm=0}
 const spiele=E=>{try{spiele_(E)}catch(e){if(!S.fehler){S.fehler=1;console.error('BAUSPIEL '+S.sz+' t='+S.t.toFixed(2),e)}}},spiele_=E=>S.Q.spiel(S,S.A[0],S.zwei?S.A[1]:null,S.t,E,S.zwei?S.Q.T:(S.Q.T1||S.Q.T));
 function pose(H,t,w,on,bt,ov){const P=H.sp;if(!P)return;const I=CHARS._tun.POSE,g=H.gl;w=Math.min(1,w*1.02);
  ov[I.TP]+=P.tp*w;ov[I.TY]+=P.ty*w;ov[I.TR]+=P.tr*w;ov[I.NP]+=P.np*w;ov[I.NY]+=P.ny*w;ov[I.NR]+=P.nr*w;ov[I.HY]+=P.hy*w;ov[I.HZ]+=P.hz*w;ov[I.LLP]+=P.ll*w;ov[I.LRP]+=P.lr*w;ov[I.LLA]+=P.la*w;ov[I.LRA]+=P.ra*w;g[0]+=P.kl*w;g[1]+=P.kr*w;ov[I.ALA]+=.05*w;ov[I.ARA]+=.05*w}
 function nach(X,rolle,dt){const q=SS[X.eigen?1:0];if(!q)return;S=q;const k=kit();if(!k)return;const H=X.H,P=S.A[rolle==='bb'?1:0];
  if(P.L||P.R){H.grp.updateMatrixWorld(true);if(P.R&&P.R[3]>.01)k.greif(H,1,S.x+P.R[0],P.R[1],S.z+P.R[2],P.R[3]);if(P.L&&P.L[3]>.01)k.greif(H,-1,S.x+P.L[0],P.L[1],S.z+P.L[2],P.L[3])}else H.grp.updateMatrixWorld(true)}
 function zeig(){for(let i=0;i<2;i++){const q=SS[i];if(!q||!kit())continue;S=q;const sicht=S.an&&WORLD.area===S.area&&!(GAME.wartetBau&&GAME.wartetBau(S.id));S.auf=sicht?1:0;if(sicht&&!S.puff){S.puff=1;CHARS.markGrid&&CHARS.markGrid(S.area);CHARS.staub(S.x,S.z,1.2,24,'saege',.3)}
   S.war=S.zeigt;S.zeigt=new Set();S.huhn=0;if(S.hier[0]>0)S.hier[0]--;const lebt=S.hier[0]>0;E.dt=lebt?S.dt||0:0;for(const P of S.A){const n=leer();for(const k in n)P[k]=n[k]}spiele(lebt&&sicht?E:{...STUMM,t:E.t});S.t0=S.t;
   if(CORE.time().h>=18.5||CORE.time().h<6.5){const L=S.Q.lampe||[S.Q.feld[1]-.25,S.Q.feld[3]-.25];K.stell('wlampe',30+S.nr,S.x+L[0],0,S.z+L[1],.3,0,0,S.auf).castShadow=true}else K.weg_('wlampe',30+S.nr,31+S.nr);
   S.huhnDa=S.huhn;for(const n of S.war)if(!S.zeigt.has(n)){const j=n.lastIndexOf('|');K.weg_('bs_'+n.slice(0,j),+n.slice(j+1),+n.slice(j+1)+1)}}zaehlHuhn()}
 // Angetippt: ein kurzer Satz, passend zu dem, was sie gerade bauen
 const tipp=i=>{const q=SS[0]||SS[1];if(!q)return null;const L=q.Q.satz&&q.Q.satz[i];if(!L)return null;const n=q['s'+i]=((q['s'+i]??Math.floor(Math.random()*L.length)-1)+1)%L.length;return GAME.nachbarSagt(i?'geselle':'zimmerer',L[n])};
 return{an,suche,platz,start,takt,pose,nach,zeig,aus,da,sperrt,verbaut,mitten,allein,ruhe,tipp,SZ,WER,_s:(i=0)=>SS[i]}})();
