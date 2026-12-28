/* TUN: Auftritte. Die Figur geht wirklich ins Gehege (durch das Tor, das sich öffnet), sammelt Eier, melkt, holt Speck aus der
   Räucherkammer und gräbt mit dem Schwein Trüffel aus. Ein Auftritt (SZ) gehört zu genau einer Aufgabe aus der Warteschlange.
   game.js:  plan() beim Losgehen, rein() am Tor, danach avatarDo('tun', SZ.sek). Endet die Aufgabe (oder wird sie abgebrochen),
   merkt takt() das selbst, räumt alles auf, und die Figur geht durchs Tor wieder hinaus.
   chars.js: weg() Wege im Gehege, pose()/nach() Haltung und Hände, tier() Tiere während eines Besuchs, einzug() neues Tier.
   world.js: zeig() Tor, Nest und Räucherkammer; legenest() Stroh im Hühnerhof.
   Backhaus: back() beim Losgehen, sonst derselbe Ablauf; ofenBild() zeigt, was im Ofen liegt. */
const TUN=(()=>{
 const PI=Math.PI,TAU=PI*2,cl=(v,a,b)=>v<a?a:v>b?b:v,mix=(a,b,t)=>a+(b-a)*t,sst=(a,b,t)=>{t=cl((t-a)/(b-a),0,1);return t*t*(3-2*t)},rr=(a,b)=>a+Math.random()*(b-a),
  damp=(a,b,l,dt)=>a+(b-a)*(1-Math.exp(-l*dt)),wi=d=>Math.atan2(Math.sin(d),Math.cos(d)),berg=(a,b,c,d,t)=>sst(a,b,t)*(1-sst(c,d,t));
 const HY=0,HZ=1,TP=4,TY=5,TR=6,NP=7,NY=8,NR=9,ALP=10,ALA=11,ARP=12,ARA=13,LLP=14,LRP=15,LLA=16,LRA=17;
 const laut=(n,v)=>{if(typeof LIFE!=='undefined')LIFE.play(n,v)};
 let I=null,K=null,SZ=null,T0=0,uhr=0;const inn=()=>I||(I=CHARS._tun);
 const KAMMER=[0,-3.05];

 /* ---------- GEHEGE ALS RAUM ---------- */
 // Rahmen: örtliche Achsen des Geheges, Tor, Platz davor (vor) und dahinter (drin)
 function rahmen(P){return rahmenJ(P&&P.info)}
 function rahmenJ(J){if(!J||!J.tor)return null;if(J.R)return J.R;const a=J.yaw,c=Math.cos(a),s=Math.sin(a),odd=Math.abs(s)>.5,A=J.torA,ax=Math.cos(A),az=-Math.sin(A);
  const R=J.R={yaw:a,c,s,ox:J.ox,oz:J.oz,hw:(odd?J.od:J.ow)/2,hd:(odd?J.ow:J.od)/2,tor:J.tor,ax,az,vor:[J.tor[0]+ax*1.05,J.tor[1]+az*1.05],drin:[J.tor[0]-ax*1.1,J.tor[1]-az*1.1]};
  R.sp=(R.tor[0]-R.ox)*c-(R.tor[1]-R.oz)*s<0?-1:1;R.welt=(x,z)=>[R.ox+x*c+z*s,R.oz-x*s+z*c];R.hier=(x,z)=>[(x-R.ox)*c-(z-R.oz)*s,(x-R.ox)*s+(z-R.oz)*c];return R}
 // In welchem Gehege steht die Figur?
 function innen(m){const L=inn().PENS;for(let i=0;i<L.length;i++){const P=L[i],R=P.area===m.area&&!P.hidden&&rahmen(P);if(!R)continue;const dx=m.x-R.ox,dz=m.z-R.oz;if(Math.abs(dx*R.c-dz*R.s)<R.hw+.04&&Math.abs(dx*R.s+dz*R.c)<R.hd+.04)return P}return null}
 // Darf dort die Mitte der Figur sein? tiere: auch Tiere sperren (außer ohne)
 function gesperrt(P,x,z,tiere,ohne,luft=.34){const J=P.info,R=rahmen(P),dx=x-R.tor[0],dz=z-R.tor[1],a=dx*R.ax+dz*R.az,q=Math.abs(dz*R.ax-dx*R.az);
  if(a>-1.25&&a<1.3&&q<.42){if(a>-.4)return false}
  else{const e=.16;let ok=x>J.x0-e&&x<J.x1+e&&z>J.z0-e&&z<J.z1+e;if(!ok&&P.kind==='pigB'){const lx=(x-R.ox)*R.c-(z-R.oz)*R.s,lz=(x-R.ox)*R.s+(z-R.oz)*R.c,k=lx*R.sp;ok=k>-1&&k<1.75&&lz>-R.hd+.55&&lz<0}
   if(!ok)return true;const h=J.house;if(h&&Math.abs(x-h.x)<h.w/2+.3&&Math.abs(z-h.z)<h.d/2+.3)return true}
  if(J.hin)for(const h of J.hin){if(h[2]===.45&&Math.hypot(h[0]-R.tor[0],h[1]-R.tor[1])<1.1)continue;if(Math.hypot(x-h[0],z-h[1])<h[2]+luft)return true}
  if(tiere&&P.kind!=='hen'){const Kk=I.KO[P.kind],S=I.kapS(P.kind);for(let i=0;i<P.n;i++){const b=P.A[i];if(!b||b===ohne||tiere===2&&!(b.halt&&b.halt.yaw!=null))continue;const o=b.halt&&b.halt.yaw!=null?b.halt:b,s=Math.sin(o.yaw)*S,c=Math.cos(o.yaw)*S;if(I.segD(x,z,o.x+s*Kk.h,o.z+c*Kk.h,o.x+s*Kk.v,o.z+c*Kk.v)<Kk.R*S+luft+.06)return true}}
  return false}
 // Kleine Wegsuche im Gehege (25-cm-Raster), schreibt Punkte ab n in out. Liefert die neue Anzahl
 let PFV=0;const ZC=.25,NM=56,G={sp:new Uint8Array(NM*NM),d:new Float32Array(NM*NM),v:new Int32Array(NM*NM),zu:new Uint8Array(NM*NM),q:new Int32Array(NM*NM)},WP=new Float32Array(NM*NM*2);
 function pfad(P,x0,z0,x1,z1,out,n){const R=rahmen(P),nx=Math.min(NM,Math.ceil((R.hw+1.1)*2/ZC)),nz=Math.min(NM,Math.ceil((R.hd+1.1)*2/ZC)),zu=(x,z)=>{const h=R.hier(x,z);return[cl(Math.floor((h[0]+nx*ZC/2)/ZC),0,nx-1),cl(Math.floor((h[1]+nz*ZC/2)/ZC),0,nz-1)]},ort=c=>R.welt((c%nx+.5)*ZC-nx*ZC/2,((c/nx|0)+.5)*ZC-nz*ZC/2);
  /* erst um alle Tiere herum, dann nur um das, das stillhält, zuletzt geradeaus */PFV=3;for(let versuch=0;versuch<3;versuch++){const mitT=versuch===0?1:versuch===1?2:0;for(let c=0;c<nx*nz;c++){const p=ort(c);G.sp[c]=gesperrt(P,p[0],p[1],mitT)?1:0;G.d[c]=1e9;G.zu[c]=0;G.v[c]=-1}
   const sicht=(x,z,u,v)=>{for(let q=0;q<=6;q++)if(gesperrt(P,x+(u-x)*q/6,z+(v-z)*q/6,mitT,null,.0))return false;return true},nahe=(x,z)=>{const[i,j]=zu(x,z);let b=-1,bd=1e9;for(let v=-5;v<=5;v++)for(let u=-5;u<=5;u++){const ii=i+u,jj=j+v;if(ii<0||jj<0||ii>=nx||jj>=nz||G.sp[jj*nx+ii])continue;const p=ort(jj*nx+ii),d=Math.hypot(p[0]-x,p[1]-z);if(d<bd&&(versuch>1||sicht(x,z,p[0],p[1]))){bd=d;b=jj*nx+ii}}return b};
   const a=nahe(x0,z0),b=nahe(x1,z1);if(a<0||b<0)continue;G.d[a]=0;let m=0;G.q[m++]=a;let da=false;
   while(m){let bi=0;for(let i=1;i<m;i++)if(G.d[G.q[i]]<G.d[G.q[bi]])bi=i;const c=G.q[bi];G.q[bi]=G.q[--m];if(G.zu[c])continue;G.zu[c]=1;if(c===b){da=true;break}const ci=c%nx,cj=c/nx|0;
    for(let k=0;k<8;k++){const u=[1,-1,0,0,1,1,-1,-1][k],v=[0,0,1,-1,1,-1,1,-1][k],ii=ci+u,jj=cj+v;if(ii<0||jj<0||ii>=nx||jj>=nz)continue;const o=jj*nx+ii;if(G.sp[o]||G.zu[o])continue;if(k>3&&(G.sp[cj*nx+ii]||G.sp[jj*nx+ci]))continue;const w=G.d[c]+(k>3?1.414:1);if(w<G.d[o]){if(G.d[o]>1e8&&m<G.q.length)G.q[m++]=o;G.d[o]=w;G.v[o]=c}}}
   if(!da)continue;
   let L=0;for(let c=b;c!==-1;c=G.v[c])L++;let i=L;for(let c=b;c!==-1;c=G.v[c]){i--;const p=ort(c);WP[i*2]=p[0];WP[i*2+1]=p[1]}
   // glätten: so weit geradeaus wie möglich
   const frei=(ax,az,bx,bz)=>{const d=Math.hypot(bx-ax,bz-az),k=Math.ceil(d/.12);for(let q=1;q<k;q++)if(gesperrt(P,ax+(bx-ax)*q/k,az+(bz-az)*q/k,mitT))return false;return true};
   let cx=x0,cz=z0,s=0;while(s<L){let w=s;while(w+1<L&&frei(cx,cz,WP[(w+1)*2],WP[(w+1)*2+1]))w++;if(w===L-1&&frei(cx,cz,x1,z1))break;cx=WP[w*2];cz=WP[w*2+1];if(n*2+3<out.length&&Math.hypot(cx-out[n*2-2],cz-out[n*2-1])>.1){out[n*2]=cx;out[n*2+1]=cz;n++}s=w+1}
   PFV=versuch;break}
  out[n*2]=x1;out[n*2+1]=z1;return n+1}
 // Unter den Plätzen den besten nehmen, zu dem die Figur vom Tor aus auch frei hinkommt
 function wahl(P,L){L.sort((a,b)=>a.w-b.w);const v=rahmen(P).vor;for(let i=0;i<L.length&&i<12;i++){const b=L[i],h=b.a.halt;b.a.halt={x:b.px===undefined?b.x:b.px,z:b.pz===undefined?b.z:b.pz,yaw:b.yaw};WT[0]=v[0];WT[1]=v[1];pfad(P,v[0],v[1],b.ex,b.ez,WT,1);b.a.halt=h;if(PFV<2)return b}
  // kein freier Weg: die Kuh, die dem Tor am nächsten steht; die anderen weichen aus
  const T=rahmen(P).tor;L.sort((a,b)=>Math.hypot(a.ex-T[0],a.ez-T[1])-Math.hypot(b.ex-T[0],b.ez-T[1]));return L[0]||null}
 // Weg der Figur, wenn Start oder Ziel in einem Gehege liegt (sonst 0 = ganz normal). Hinaus und hinein immer durchs Tor
 const WT=new Float32Array(1024);
 function weg(m,x,z){if(!I&&typeof CHARS==='undefined')return 0;const A=innen(m),T=SZ&&SZ.zielAn&&Math.hypot(x-SZ.ziel.x,z-SZ.ziel.z)<.05?SZ.P:null;if(!A&&!T)return 0;const out=m.path;let n=1;out[0]=m.x;out[1]=m.z;
  if(A&&A===T)return pfad(A,m.x,m.z,x,z,out,n);let ex=m.x,ez=m.z;
  if(A){const v=rahmen(A).vor;n=pfad(A,m.x,m.z,v[0],v[1],out,n);ex=v[0];ez=v[1];if(Math.hypot(x-ex,z-ez)<.1)return n}
  const v=T?rahmen(T).vor:null,zx=v?v[0]:x,zz=v?v[1]:z;if(Math.hypot(zx-ex,zz-ez)>.25){const k=I.findPath(m.area,ex,ez,zx,zz,false,WT);for(let i=1;i<k&&n*2+1<out.length;i++){out[n*2]=WT[i*2];out[n*2+1]=WT[i*2+1];n++}}
  if(T)n=pfad(T,zx,zz,x,z,out,n);return n}

 // Im Gehege geht die Figur ruhiger und gleitet an den Tieren entlang, nie durch sie hindurch. Kommt sie nicht weiter, sucht sie neu
 const SR={x:0,z:0,P:null,st:0,neu:0,frei:0,b:0,bg:0,gx:0,T:0,L:0};
 function schritt(m,dt){const P=innen(m);if(!P||!m.moving){SR.P=null;return}if(SR.P!==P){SR.P=P;SR.x=m.x;SR.z=m.z;SR.st=SR.neu=SR.frei=0;SR.b=SR.bg=1e9;SR.gx=m.gx;SR.T=SR.L=0}SR.T+=dt;if(SR.gx!==m.gx){SR.gx=m.gx;SR.T=SR.L=0;SR.b=SR.bg=1e9;SR.st=SR.neu=0}if(m.v>3)m.v=3;
  if(SR.frei>0){SR.frei-=dt;SR.x=m.x;SR.z=m.z;return}
  if(P.kind!=='hen'){const Q=I.KO[P.kind],S=I.kapS(P.kind),R=Q.R*S+.36,l=Math.min(m.pi,m.pn-1),zx=m.path[l*2]-m.x,zz=m.path[l*2+1]-m.z,zd=Math.hypot(zx,zz)||1;let nx=m.x,nz=m.z,an=false;
   for(let i=0;i<P.n;i++){const a=P.A[i];if(!a)continue;const s=Math.sin(a.yaw)*S,c=Math.cos(a.yaw)*S,t=cl(((nx-a.x)*s+(nz-a.z)*c)/(S*S),Q.h,Q.v),dx=nx-a.x-s*t,dz=nz-a.z-c*t,d=Math.hypot(dx,dz)||.01,o=R-d;if(o<=0||SZ&&SZ.tierA===a&&Math.hypot(m.gx-nx,m.gz-nz)<.45)continue;
    const ux=dx/d,uz=dz/d,p=Math.min(o,3.4*dt+.01);nx+=ux*p;nz+=uz*p;an=true;if((zx*ux+zz*uz)/zd<-.55){const w=zx*uz-zz*ux>0?1:-1;nx+=uz*w*2.1*dt;nz-=ux*w*2.1*dt}}
   let zu=false;if(gesperrt(P,nx,nz,0,null,an?.04:-.12)&&!gesperrt(P,SR.x,SR.z,0,null,an?.04:-.12)){const l=an?.04:-.12;zu=true;if(Math.abs(nx-SR.x)>.004&&!gesperrt(P,nx,SR.z,0,null,l))nz=SR.z;else if(Math.abs(nz-SR.z)>.004&&!gesperrt(P,SR.x,nz,0,null,l))nx=SR.x;else{nx=SR.x;nz=SR.z}}
   m.x=nx;m.z=nz;if(an&&l<m.pn-1&&Math.hypot(m.path[l*2]-nx,m.path[l*2+1]-nz)<.7)m.pi=l+1;
   let w=0;for(let i=m.pi,x=nx,z=nz;i<m.pn;i++){w+=Math.hypot(m.path[i*2]-x,m.path[i*2+1]-z);x=m.path[i*2];z=m.path[i*2+1]}
   SR.neu+=zu?dt*2:dt;SR.st+=dt;if(w<SR.b-.12){SR.b=w;SR.neu=0}if(w<SR.bg-.12){SR.bg=w;SR.st=0}if(!SR.L)SR.L=w/2.4+4;
   if(SR.neu>.8){SR.neu=0;SR.b=1e9;I.moverGo(m,m.gx,m.gz,m.gex)}if(SR.st>3.4||SR.T>SR.L){SR.st=0;SR.T=SR.L-2.5;SR.bg=1e9;SR.frei=.9;SR.n=(SR.n||0)+1}}
  SR.x=m.x;SR.z=m.z}

 /* ---------- TOR ---------- */
 let TOR=null,torMesh=null;   // das eine Tor, das sich gerade bewegt
 const torHoehe=(o,v)=>o.type==='trueffel'?.98:o.type==='kuehe'&&(v.stars||v.stufe||1)>=5?1.2:1;
 function torNimm(P){if(TOR&&TOR.P===P)return TOR;if(TOR)return null;TOR={P,v:0,an:0,soll:0};K&&K.wach(60);return TOR}
 function torLauf(dt){if(!TOR)return;const P=TOR.P,R=rahmen(P),D=K&&K.dtor;if(!R||!D||P.hidden){TOR=null;if(torMesh)torMesh.visible=false;K&&K.wach(60);return}
  const a0=TOR.v;TOR.v+=cl(TOR.soll-TOR.v,-dt*3.6,dt*4.6);if(a0<.04&&TOR.v>=.04)laut('klopf');if(a0>.03&&TOR.v<=.03)laut('tipp');
  if(TOR.soll===0&&TOR.v<=0){TOR.zu=(TOR.zu||0)+dt;if(TOR.zu>.1){TOR=null;torMesh.visible=false;K.wach(60);return}}else TOR.zu=0;
  if(!torMesh){torMesh=new THREE.Mesh(D.geometry,D.material);torMesh.castShadow=false;torMesh.receiveShadow=true;torMesh.raycast=()=>{};WORLD.scene.add(torMesh)}
  if(torMesh.geometry!==D.geometry)torMesh.geometry=D.geometry;torMesh.visible=true;const J=P.info,e=sst(0,1,TOR.v);
  torAn(torMesh,R,J,e);torMesh.scale.set(1,TOR.h||1,1)}
 // Angel des Tors: 80 cm neben der Mitte; offen steht es nach innen am Zaun
 const torAngel=(R,A)=>[R.tor[0]-Math.sin(A)*.8,R.tor[1]-Math.cos(A)*.8];
 function torAn(m,R,J,e){const p=torAngel(R,J.torA);m.position.set(p[0],0,p[1]);m.rotation.set(0,J.torA-1.72*e,0)}

 /* ---------- WAS IN DER WELT STEHT (world.js) ---------- */
 // Legenest: flacher Strohkranz im Hühnerhof, sechs Eier haben Platz
 function legenest(B,x,z){const st=[1.1,.96,.62];B.cyl(.4,.44,.05,C.st,x,0,z,18,[.92,.78,.5]);
  for(let i=0;i<34;i++){const a=i/34*TAU,q=.39+.045*Math.sin(i*2.3);B.boxC(.36,.045,.05,C.st,x+Math.cos(a)*q,.075+.035*(i%3),z+Math.sin(a)*q,0,-a+PI/2+.28*Math.sin(i*1.7),.14*Math.sin(i*3.1),i%2?st:[.95,.8,.48],.015)}
  for(let i=0;i<12;i++){const a=i*2.4,q=.08+.022*i;B.boxC(.26,.02,.025,C.st,x+Math.cos(a)*q,.058,z+Math.sin(a)*q,0,a*1.7,0,i%2?[1.1,.98,.66]:[.98,.84,.52])}
  for(let i=0;i<9;i++){const a=i*.7+.3;B.boxC(.3,.016,.02,C.st,x+Math.cos(a)*(.56+.05*(i%3)),.014,z+Math.sin(a)*(.54+.05*(i%2)),0,a+.8*(i%2),0,[1.05,.92,.58])}
  return[0,1,2,3,4,5].map(i=>i?[x+Math.cos(i*TAU/5+.3)*.21,.075,z+Math.sin(i*TAU/5+.3)*.21]:[x,.075,z])}
 const C_={wh:0,dk:1,br:2,rf:3,sl:4,wd:5,wd2:6,gn:7,gr:8,lf:9,st:10,so:11,sn:12,gl:13,sk:14,rd:15},C=C_;
 function eiForm(b,braun){const g=new THREE.SphereGeometry(.088,14,10),p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i);if(y>0){p.setY(i,y*1.42);const k=1-.16*sst(0,.088,y);p.setX(i,p.getX(i)*k);p.setZ(i,p.getZ(i)*k)}}g.computeVertexNormals();b.g(g,C.wh,0,.085,0,0,0,0,1,1,1,braun?[.98,.72,.5]:[1.02,.97,.88])}
 // Speckseite: Schwarte, Fett und Fleisch in Streifen, oben eine Schnur. Ursprung = Schnur oben
 function speckForm(b){const q=(w,h,d,z,p,t,y=0)=>b.boxC(w,h,d,p,0,-.36+y,z,0,0,0,t,.03);q(.34,.5,.05,-.045,C.st,[.82,.5,.22]);q(.335,.495,.035,-.008,C.wh,[1,.9,.8]);q(.33,.49,.045,.025,C.wh,[.86,.36,.3]);
  for(const[y,h]of[[.15,.05],[.02,.045],[-.12,.06]])b.boxC(.3,h,.012,C.wh,.0,-.36+y,.05,0,0,.05*Math.sin(y*40),[1,.86,.76],.005);b.g(new THREE.TorusGeometry(.055,.01,6,14),C.st,0,-.055,0,0,0,0,1,1,1,[1,.9,.7])}
 // Räucherkammer: gemauerter Sockel, Bretter, kleines Ziegeldach und Ofenrohr. Vorderseite zeigt nach +z
 const KB={w:1.12,d:.86,h:1.52,hy:1.34,hz:.24};
 function kammerForm(b){const w=KB.w,d=KB.d,h=KB.h,t=[1,.84,.64],in_=[.34,.25,.19];b.box(w+.1,.26,d+.08,C.br,0,0,0,0,[.98,.92,.88],.03);for(let r=0;r<2;r++)for(let i=0;i<5;i++)b.boxC(.2,.09,.02,C.br,-w/2+.13+i*.22-(r%2)*.05,.07+r*.12,d/2+.045,0,0,0,i%2?[1.1,1,.95]:[.86,.8,.76],.01);
  b.box(w,h-.26,.06,C.wd,0,.26,-d/2+.03,0,t);b.box(w-.1,h-.3,.03,C.dk,0,.27,-d/2+.075,0,in_);for(const q of[-1,1]){b.box(.06,h-.26,d,C.wd,q*(w/2-.03),.26,0,0,t);b.box(.03,h-.3,d-.1,C.dk,q*(w/2-.075),.27,0,0,in_);for(let i=0;i<3;i++)b.box(.025,h-.28,.02,C.wd2,q*(w/2+.004),.27,-d/4+i*d/4,0,.75)}
  b.box(w-.1,.03,d-.08,C.dk,0,.26,0,0,[.5,.38,.3]);for(let i=0;i<5;i++)b.cylC(.045,.05,.5,C.wd2,-.2+i*.1,.33+(i%2)*.06,-.12,0,1.35+.1*i,PI/2,7,[.9,.75,.6]);
  b.box(w,.1,.08,C.wd2,0,h-.1,d/2-.04,0,1.05,.01);b.cylC(.022,.022,w-.14,C.dk,0,KB.hy+.02,KB.hz,0,0,PI/2,8,.8);for(let i=0;i<3;i++)b.g(new THREE.TorusGeometry(.03,.009,5,10,PI*1.4),C.dk,(i-1)*.33,KB.hy-.02,KB.hz,0,PI/2,.4,1,1,1,1.2);
  K.gableZ(b,0,h,0,w,d,.34,C.wd,t,C.rf,[.95,.9,.88],.07,{step:.28,fk:.5});b.cyl(.07,.07,.6,C.dk,.26,h+.12,-.16,10,1.1);b.cone(.13,.1,C.dk,.26,h+.76,-.16,10,1.2)}
 // Tür; q = Seite der Angel (+1 rechts, −1 links): sie öffnet sich immer von der Kamera weg
 function kammerTuer(b,q=-1){const w=KB.w-.1,h=KB.h-.36;for(let i=0;i<5;i++)b.box(w/5-.012,h,.05,C.wd,-q*(w/10+i*w/5),0,0,0,i%2?[1.08,.9,.68]:[.98,.82,.62],.01);for(const y of[.18,h-.28])b.box(w-.08,.09,.03,C.wd2,-q*w/2,y,.035,0,1,.01);b.boxC(.09,w*1.02,.03,C.wd2,-q*w/2,h/2,.034,0,0,q*.82,1,.01);b.g(new THREE.TorusGeometry(.055,.014,6,14),C.dk,-q*(w-.1),h/2,.07,0,0,0,1,1,1,1.2);
  b.boxC(.17,.1,.02,C.wh,-q*w/2,h-.36,.07,0,0,0,[.98,.62,.56],.01)}
 let D={};
 function welt(kit){K=Object.assign({},kit);Object.defineProperty(K,'SEA',{get:()=>kit.SEA});const M=kit.W.mats,mk=(n,f,m,cap)=>{const b=new kit.Bd();f(b);const g=b.geo();if(m===M.world)kit.mitAG(g);const d=kit.dyn(n,g,m,cap,'hof');d.m.castShadow=true;D[n]={geometry:g,material:m}};
  mk('tor',b=>{b.boxC(.05,.06,.3,C.dk,.07,.75,1.5,0,0,0,1.2,.01);b.box(.07,.95,.08,C.wd2,0,.06,.06,0,1.05,.01);b.box(.07,.95,.08,C.wd2,0,.06,1.5,0,1.05,.01);for(const y of[.2,.5,.8])b.boxC(.05,.12,1.56,C.wd,.01,y,.78,0,0,0,y===.5?1.1:1,.015);b.boxC(.045,.09,1.62,C.wd2,.045,.5,.78,-.44,0,0,1.12,.01)},M.world,8);
  mk('torF',b=>{const wv=[1.1,.92,.68];for(let k=0;k<5;k++)b.boxC(.05,.1,1.55,C.wd,(k%2-.5)*.03,.2+k*.15,.8,0,0,0,k%2?wv:wv.map(v=>v*.88),.02);for(const z of[.04,.8,1.55])b.box(.08,.92,.08,C.wd2,0,0,z,0,1)},M.world,4);
  mk('eiA',b=>eiForm(b,0),M.base,8);mk('eiB',b=>eiForm(b,1),M.base,8);mk('speckS',speckForm,M.base,8);mk('kammer',kammerForm,M.world,4);mk('kammerT',b=>kammerTuer(b,-1),M.world,4);mk('kammerU',b=>kammerTuer(b,1),M.world,4)}
 const eiArt=i=>i%3===1?'eiB':'eiA';
 // Räucherkammer eines Schweinestalls: Tür zeigt zur Seite, damit man Figur, Haken und Tür von vorn wie von hinten sieht
 function kammer(P){return kammerR(rahmen(P))}
 function kammerR(R){if(!R)return null;if(R.k)return R.k;const p=R.welt(KAMMER[0],KAMMER[1]),quer=Math.abs(R.s)>.5,yaw=quer?R.yaw:R.yaw+R.sp*PI/2;const s=Math.sin(yaw);return R.k={x:p[0],z:p[1],yaw,s,c:Math.cos(yaw),h:s>=-.1?1:-1}}
 const kOrt=(k,x,z)=>[k.x+x*k.c+z*k.s,k.z-x*k.s+z*k.c];
 function zeig(o,v,fx){const J=fx.pen;if(!J||!J.tor)return;if(!J.ow){J.ow=o.w;J.od=o.d;J.ox=o.x;J.oz=o.z;J.yaw=(o.rot||0)*PI/2}const R=rahmenJ(J);
  if(!(TOR&&TOR.P.id===o.id)){const p=torAngel(R,J.torA);K.stell(o.type==='trueffel'?'torF':'tor',p[0],0,p[1],0,J.torA,0,1,torHoehe(o,v),1)}
  FUTTER.zeig(o,v,R,K.stell);
  const mein=SZ&&SZ.o.id===o.id&&SZ.an;
  if(o.type==='huehner'&&fx.eggs&&!mein){const n=Math.min(6,v.ready|0);for(let i=0;i<n;i++){const e=fx.eggs[i];K.stell(eiArt(i),e[0],e[1],e[2],.5*Math.sin(i*2),i*1.3,.45*Math.cos(i*3),1,1,1)}}
  if(o.type==='schweine'){const k=kammerR(R);K.stell('kammer',k.x,0,k.z,0,k.yaw,0,1,1,1);if(!mein){const t=kOrt(k,k.h*(KB.w/2-.05),KB.d/2+.01);K.stell(k.h>0?'kammerU':'kammerT',t[0],.29,t[1],0,k.yaw,0,1,1,1)}}}

 // Tor für die Vorschau beim Hinstellen; Maße im eigenen Maßstab des Geheges
 function vorschau(o,J,mat){const d=D[o.type==='trueffel'?'torF':'tor'];if(!d||!J||!J.tor)return null;const A=J.tor[0]<0?PI:0,m=new THREE.Mesh(d.geometry,mat);m.position.set(J.tor[0]-Math.sin(A)*.8,0,J.tor[1]-Math.cos(A)*.8);m.rotation.y=A;m.scale.y=torHoehe(o,{stars:o.stars||1});
  if(o.type==='schweine'){const sp=J.tor[0]<0?-1:1,w=(o.rot|0)%2?0:sp*PI/2,k=new THREE.Mesh(D.kammer.geometry,mat);k.rotation.y=w-A;const x=KAMMER[0]*sp-m.position.x,z=KAMMER[1]-m.position.z,c=Math.cos(A),q=Math.sin(A);k.position.set((x*c-z*q),0,(x*q+z*c));k.renderOrder=9;m.add(k)}return m}

 /* ---------- REQUISITEN (einmal gebaut, danach nur bewegt) ---------- */
 const RQ={};
 const RB={korb(b){b.cyl(.27,.2,.24,C.wd,0,0,0,18,[1.12,.86,.58]);b.cyl(.235,.235,.012,C.dk,0,.236,0,18,[.9,.6,.4]);for(const[y,r]of[[.06,.222],[.13,.245],[.235,.272]])b.g(new THREE.TorusGeometry(r,.018,6,26),C.wd2,0,y,0,PI/2,0,0,1,1,1,[1.15,.92,.68]);b.g(new THREE.TorusGeometry(.25,.018,7,22,PI),C.wd2,0,.235,0,0,0,0,1,1,1,[1.1,.88,.62])},
  eimer(b){const g=new THREE.CylinderGeometry(.215,.165,.3,20,1,true);b.g(g,C.sn,0,.15,0,0,0,0,1,1,1,[.86,.93,1]);const h=new THREE.CylinderGeometry(.205,.158,.29,20,1,true);h.scale(-1,1,1);b.g(h,C.sn,0,.152,0,0,0,0,1,1,1,[.6,.66,.72]);b.cyl(.165,.165,.02,C.sn,0,0,0,20,[.62,.68,.74]);for(const[y,r]of[[.3,.215],[.1,.186]])b.g(new THREE.TorusGeometry(r,.012,6,26),C.sn,0,y,0,PI/2,0,0,1,1,1,[.72,.78,.84])},
  buegel(b){b.g(new THREE.TorusGeometry(.212,.01,6,22,PI),C.dk,0,0,0,0,0,0,1,1,1,1.6);b.cylC(.022,.022,.12,C.wd,0,.212,0,0,0,PI/2,8,1.1)},
  milch(b){b.cyl(.198,.198,.012,C.wh,0,0,0,20,[1.05,1.04,1]);for(let i=0;i<5;i++)b.orb(.028,C.wh,Math.cos(i*1.3)*.1,.012,Math.sin(i*1.3)*.1,1,.4,1,1.1,6)},
  strahl(b){b.cyl(.011,.008,1,C.wh,0,0,0,6,1.12)},
  schemel(b){b.cyl(.23,.22,.055,C.wd,0,.33,0,18,[1.15,.95,.7]);for(let k=0;k<3;k++){const a=k*TAU/3+.5;b.cylC(.026,.034,.36,C.wd2,Math.cos(a)*.15,.17,Math.sin(a)*.15,Math.sin(a)*.2,0,-Math.cos(a)*.2,7,1)}},
// Lieferkiste: Latten, darin Brot und Äpfel auf Stroh; im Testhof liegt darin, was bestellt war (liebe.js)
  latten(b){b.box(.5,.03,.34,C.wd2,0,0,0,0,1,.01);for(const q of[-1,1]){for(let i=0;i<2;i++){b.boxC(.52,.115,.025,C.wd,0,.09+i*.135,q*.175,0,0,0,i?[1.15,.95,.7]:[1.05,.86,.62],.008);b.boxC(.025,.115,.35,C.wd,q*.25,.09+i*.135,0,0,0,0,[1,.84,.62],.008)}for(const p of[-1,1])b.boxC(.045,.29,.045,C.wd2,p*.225,.15,q*.15,0,0,0,1.05,.008)}},
  kiste(b){RB.latten(b);b.blob(.2,C.st,0,.17,0,1.1,.4,.72,[1.1,.95,.55],.25,5,2);for(let i=0;i<9;i++)b.boxC(.13,.012,.018,C.st,-.19+i*.047,.255,(i%3-1)*.09,0,i*1.3,(i%2?1:-1)*.2,[1.15,1,.6],.003);
   b.orb(.1,C.wd,-.1,.29,-.04,1.25,.72,.85,[1.35,1,.62],14);for(let i=0;i<3;i++)b.boxC(.018,.012,.1,C.wh,-.16+i*.06,.357-.008*Math.abs(i-1),-.04,0,.35,0,[1.05,.9,.65],.004);
   for(const[x,z]of[[.09,.07],[.17,-.03],[.06,-.09],[-.02,.1]]){b.orb(.062,C.rd,x,.29,z,1,.92,1,1.05,12);b.cylC(.006,.006,.035,C.wd2,x,.355,z,0,0,.2,5,1)}},
  /* Backhaus. Ursprung jeweils unten in der Mitte; Endung R = roh, H = halb gebacken */
  schieber(b){b.box(.5,.026,.46,C.wh,0,-.026,0,0,[.84,.68,.47],.01);for(let i=-1;i<2;i++)b.boxC(.008,.004,.44,C.wh,i*.12,.001,0,0,0,0,[.66,.5,.32],.001);b.boxC(.2,.03,.16,C.wh,0,-.013,-.28,0,0,0,[.78,.62,.42],.01);b.cylC(.025,.027,1.5,C.wh,0,-.005,-1.05,PI/2,0,0,8,[.74,.57,.38])},
  schuessel(b){const g=new THREE.SphereGeometry(.27,22,9,0,TAU,PI/2,PI/2);b.g(g,C.wd2,0,.215,0,0,0,0,1,.8,1,[1.5,1.25,.95]);const h=new THREE.SphereGeometry(.25,22,9,0,TAU,PI/2,PI/2);h.scale(-1,1,1);b.g(h,C.wd2,0,.218,0,0,0,0,1,.78,1,[1.15,.95,.72]);b.g(new THREE.TorusGeometry(.26,.017,7,28),C.wd2,0,.215,0,PI/2,0,0,1,1,1,[1.65,1.38,1.05]);b.cyl(.12,.13,.03,C.wd2,0,0,0,16,1.1)},
  teig:b=>teigF(b,TEIG),teigM:b=>teigF(b,[.36,.1,.3],1),teigG:b=>teigF(b,[.92,.12,.12],1),teigA:b=>teigF(b,[1,.86,.38],1),teigK:b=>teigF(b,[1,.84,.44]),
  loeffel(b){b.cylC(.017,.02,.46,C.wd,0,-.13,0,0,0,0,8,[1.2,.98,.7]);b.orb(.05,C.wd,0,-.38,0,1,1.3,.45,[1.15,.92,.66],10)},
  pumperR:b=>pumperF(b,[.72,.5,.3]),pumperH:b=>pumperF(b,[.42,.25,.14]),pumper:b=>pumperF(b,[.25,.14,.08]),
  laibR:b=>laibF(b,C.wh,TEIG,[.94,.86,.68]),laibH:b=>laibF(b,C.wh,[.9,.68,.4],[1,.88,.66]),laib:b=>laibF(b,C.wh,[.54,.3,.13],[.95,.76,.48]),
  stutenR:b=>stutenF(b,C.wh,TEIG),stutenH:b=>stutenF(b,C.wh,[.92,.73,.46]),stuten:b=>stutenF(b,C.wh,[.6,.35,.15]),
  kuchenR:b=>kuchenF(b,C.wh,TEIG,[.8,.85,.42]),kuchen:b=>kuchenF(b,C.wh,[.78,.51,.24],[.82,.45,.14]),
  blechR:b=>blechF(b,C.wh,TEIG),blech:b=>blechF(b,C.wh,[.86,.58,.26]),
  topfM:b=>topfF(b,[.42,.12,.34]),topfG:b=>topfF(b,[1,.14,.12]),topfA:b=>topfF(b,[1.15,.95,.42]),
  pfanneB(b){pfanneF(b);for(let i=0;i<15;i++){const a=i*2.4,q=.045*Math.sqrt(i);b.cyl(.058,.058,.022,C.st,Math.cos(a)*q,.05+(i%3)*.012,Math.sin(a)*q,10,i%3?[1.2,.95,.42]:[1.05,.72,.28])}for(let i=0;i<5;i++)b.boxC(.07,.02,.035,C.rd,Math.cos(i*1.26)*.1,.092,Math.sin(i*1.26)*.1,0,i,0,[.95,.62,.58],.005)},
  pfanneS(b){pfanneF(b);for(const[x,z,y,s]of[[-.1,-.02,.05,1],[.085,-.065,.052,.95],[.02,.1,.058,1.02]]){b.orb(.088*s,C.wd,x,y+.012,z,1,.36,1,[1.45,1.2,.82],16);b.g(new THREE.TorusGeometry(.078*s,.014,5,18),C.wd,x,y+.01,z,PI/2,0,0,1,1,1,[.98,.58,.26]);for(let i=0;i<5;i++){const a=i*2.5+x*20,r=.018+.034*((i*3)%5)/4;b.orb(.0105,C.dk,x+Math.cos(a)*r,y+.041-r*.12,z+Math.sin(a)*r,1.3,.7,1,[.75,.32,.24],6)}for(let i=0;i<9;i++){const a=i*2.4+1,r=.06*Math.sqrt(i/9);b.orb(.0055,C.sn,x+Math.cos(a)*r,y+.043-r*.13,z+Math.sin(a)*r,1,.6,1,1.2,4)}}},
  pfanneP(b){pfanneF(b);for(const[x,z,y]of[[-.09,-.03,.05],[.08,-.06,.052],[.01,.1,.056]]){b.cyl(.092,.092,.026,C.wd,x,y,z,14,[1.3,.88,.42]);b.g(new THREE.TorusGeometry(.085,.012,5,16),C.wd,x,y+.018,z,PI/2,0,0,1,1,1,[.95,.55,.25])}},
  pfanneF(b){pfanneF(b);b.blob(.2,C.st,0,.05,0,1,.22,1,[1.25,1.02,.42],.15,5,2);for(const[x,z]of[[-.07,.03],[.09,-.03]]){b.blob(.085,C.wh,x,.09,z,1.1,.2,1,1.08,.2,3,2);b.orb(.034,C.st,x,.108,z,1,.6,1,[1.45,.92,.18],10)}for(let i=0;i<3;i++)b.boxC(.13,.016,.035,C.rd,.0+i*.03,.1,.1-i*.09,0,i*.7,0,[.95,.58,.54],.005)},
  fisch(b){b.box(.52,.03,.34,C.wh,0,0,0,0,[.5,.34,.2],.01);for(const q of[-1,1]){b.orb(.15,C.wd,-.02*q,.065,q*.075,1.35,.32,.4,[1.15,.78,.36],14);b.orb(.06,C.wd,.16,.062,q*.075,1.1,.55,.75,[.98,.62,.3],10);for(const u of[-1,1])b.boxC(.09,.016,.045,C.wd,-.24,.06,q*.075+u*.022,0,u*.5,0,[.95,.6,.28],.005);b.orb(.011,C.wh,.185,.085,q*.075+.03,1,1,1,1,6)}for(let i=0;i<3;i++)b.orb(.03,C.lf,.05-i*.1,.05,.0,1.4,.6,1,[.8,1,.6],6)},
  brett(b){brettF(b);b.orb(.12,C.wd,-.13,.1,-.05,1.15,.65,.85,[1.05,.66,.36],14);for(let i=0;i<4;i++)b.boxC(.012,.09,.11,C.rd,.06+i*.035,.075,-.06,0,0,.35,[.98,.62,.58],.004);b.boxC(.13,.075,.09,C.st,-.1,.07,.1,0,.4,0,[1.35,1.1,.42],.01);for(let i=0;i<3;i++)b.orb(.034,C.rd,.09+i*.055,.062,.1-(i%2)*.03,1,1,1,1,9)},
  kaffee(b){brettF(b);b.cyl(.15,.15,.07,C.wd,-.09,.03,0,18,[1.3,.88,.45]);for(let i=0;i<6;i++)b.orb(.03,C.rd,-.09+Math.cos(i*1.05)*.09,.105,Math.sin(i*1.05)*.09,1,.7,1,1,8);b.cyl(.055,.07,.15,C.wh,.15,.03,-.05,14,[.86,.95,1.1]);b.g(new THREE.TorusGeometry(.04,.01,6,12),C.wh,.215,.11,-.05,0,0,0,1,1,1,[.86,.95,1.1]);b.cyl(.042,.034,.055,C.wh,.13,.03,.11,12,1.05);b.cyl(.036,.036,.006,C.dk,.13,.08,.11,12,[.8,.5,.32])},
  fest(b){brettF(b);b.cyl(.12,.1,.05,C.dk,-.13,.03,.02,16,1);for(let i=0;i<8;i++){const a=i*2.4,q=.032*Math.sqrt(i);b.cyl(.04,.04,.02,C.st,-.13+Math.cos(a)*q,.075,.02+Math.sin(a)*q,9,[1.2,.92,.4])}b.orb(.11,C.wd,.1,.06,-.09,1.3,.34,.42,[1.15,.78,.36],12);b.cyl(.075,.05,.075,C.wh,.12,.03,.09,14,1.05);b.cyl(.066,.066,.008,C.rd,.12,.1,.09,14,[1,.3,.28])},
  // Kiste, auf der Schnee liegen geblieben ist
  kistes(b){RB.kiste(b);for(const[x,z,r]of[[-.15,.04,.13],[.03,-.05,.15],[.17,.05,.12],[-.02,.09,.11]])b.orb(r,C.wh,x,.3,z,1.2,.42,.95,[1.02,1.03,1.06],12);for(const q of[-1,1])b.boxC(.5,.03,.04,C.wh,0,.3,q*.175,0,0,0,[1.02,1.03,1.06],.014)},
  // Schubkarre: Ursprung am Boden unter der Mitte der Mulde, vorn (+z) das Rad, hinten die Griffe
  karre(b){const g=[.62,.92,.6],h=[1.25,1,.74];for(const q of[-1,1]){b.boxC(.055,.055,1.72,C.wd,q*.27,.43,-.24,.06,q*-.07,0,h,.016);b.cylC(.036,.036,.2,C.dk,q*.33,.48,-1.02,PI/2+.06,0,0,10,1.5);b.boxC(.05,.42,.05,C.wd2,q*.27,.2,-.34,.12,0,0,[1.1,.95,.75],.012);b.boxC(.045,.055,.42,C.wd,q*.15,.3,.6,.5,q*-.3,0,h,.012);
    b.boxC(.045,.2,1.0,C.gn,q*.36,.56,.02,0,0,q*-.2,g,.016);b.boxC(.052,.03,1.02,C.wd,q*.38,.665,.02,0,0,q*-.2,h,.01)}
   b.boxC(.68,.045,.98,C.gn,0,.465,.02,0,0,0,g,.016);for(const[z,a]of[[.52,.2],[-.48,-.2]])b.boxC(.7,.2,.045,C.gn,0,.56,z,a,0,0,g,.016);b.boxC(.5,.05,.05,C.wd2,0,.12,-.33,0,0,0,1,.01);b.cylC(.028,.028,.3,C.dk,0,.2,.74,0,0,PI/2,8,1.4)},
  karrerad(b){b.g(new THREE.TorusGeometry(.165,.036,8,22),C.dk,0,0,0,0,PI/2,0,1,1,1,1.05);b.cylC(.05,.05,.09,C.wd2,0,0,0,0,0,PI/2,10,1.2);for(let i=0;i<4;i++)b.boxC(.03,.3,.028,C.wd,0,0,0,i*PI/4,0,0,[1.2,1,.78],.006)},
  zettel(b){b.boxC(.5,.62,.014,C.wh,0,-.24,0,0,0,0,[1,.97,.86],.004);b.orb(.085,C.rd,0,-.14,.008,1,1,.2,1,9);for(let q=0;q<3;q++)b.boxC(q===2?.2:.34,.028,.008,C.wd2,q===2?-.07:0,-.31-q*.075,.009,0,0,0,.9)},
  ei0:b=>eiForm(b,0),ei1:b=>eiForm(b,1),speck:speckForm,
  schippe(b){b.cylC(.026,.03,.2,C.wd2,0,.02,0,0,0,0,8,[1.2,.95,.7]);b.cylC(.012,.012,.12,C.dk,0,-.13,0,0,0,0,6,1.2);const s=new THREE.Shape();s.moveTo(-.065,0);s.lineTo(.065,0);s.lineTo(.06,-.14);s.quadraticCurveTo(0,-.27,-.06,-.14);b.g(new THREE.ExtrudeGeometry(s,{depth:.012,bevelEnabled:false}),C.sn,0,-.17,-.006,0,0,0,1,1,1,[.82,.88,.95])},
  trueffel(b){b.blob(.1,C.dk,0,0,0,1.15,.92,1.05,[1.9,1.45,1.15],.16,3,3);for(let i=0;i<12;i++){const y=1-2*(i+.5)/12,q=Math.sqrt(1-y*y),a=i*2.4;b.orb(.022,C.dk,Math.cos(a)*q*.105,y*.085,Math.sin(a)*q*.098,1,.8,1,[1.2,.9,.72],5)}},
  loch(b){b.cyl(.27,.27,.012,C.dk,0,.004,0,20,[.75,.5,.36]);for(let i=0;i<14;i++){const a=i/14*TAU;b.blob(.09+.03*(i%3),C.so,Math.cos(a)*.31,.02,Math.sin(a)*.29,1.2,.7,1.1,i%2?[.66,.5,.38]:[.55,.41,.31],.3,i,1)}}};
 // Backwaren: gemeinsame Formen
 const TEIG=[1.02,.95,.8],teigF=(b,t,fr)=>{b.blob(.19,C.wh,0,0,0,1.1,.5,1.05,t,.12,4,3);if(!fr)b.orb(.07,C.wh,.06,.07,.03,1.2,.6,1,t.map(v=>v*1.02),9);else for(let i=0;i<9;i++)b.orb(.045,C.wh,Math.cos(i*2.4)*.04*Math.sqrt(i),.085-.006*i,Math.sin(i*2.4)*.04*Math.sqrt(i),1,.9,1,t.map(v=>v*(i%2?1.25:.9)),8)},
  pumperF=(b,t)=>{b.boxC(.5,.25,.27,C.wh,0,.13,0,0,0,0,t,.045);b.boxC(.4,.012,.2,C.wh,0,.256,0,0,0,0,t.map(v=>v*1.35),.005);for(let i=0;i<26;i++){const x=-.21+((i*37)%43)/100,z=-.1+((i*17)%21)/100;b.orb(.011,C.wh,x,.262,z,1.4,.6,1,[.86,.62,.36],5);if(i<16)b.orb(.011,C.wh,-.21+i*.028,.05+((i*7)%16)/100,.137,1.4,1,.5,[.72,.5,.28],5)}},
  laibF=(b,p,t,u)=>{b.orb(.2,p,0,.11,0,1.25,.62,.9,t,18);for(let i=-1;i<2;i++)b.boxC(.035,.022,.22,C.wh,i*.11,.226-Math.abs(i)*.022,0,0,.45,-i*.25,u,.01)},
  stutenF=(b,p,t)=>{for(let i=0;i<7;i++){const x=-.2+i*.067,h=1-.32*Math.abs(i-3)/3;for(const q of[-1,1])b.orb(.085*h,p,x,.075*h+(i%2===(q>0?1:0)?.025:0),q*.055*h,1.1,.95,1.05,i%2?t:t.map(v=>v*1.1),10)}for(let i=0;i<7;i++)b.orb(.018,C.wd,-.17+i*.056,.165-.02*Math.abs(i-3)/3,(i%2?1:-1)*.03,1.3,.8,1,[.95,.62,.36],6)},
  kuchenF=(b,p,t,f)=>{b.cyl(.255,.22,.075,C.sn,0,0,0,24,[.66,.7,.76]);b.cyl(.238,.238,.02,p,0,.068,0,24,t);b.cyl(.205,.205,.014,C.st,0,.08,0,22,f);for(let i=-1;i<2;i++){const l=2*Math.sqrt(.044-(i*.12)**2);b.boxC(.036,.02,l,p,i*.12,.102,0,0,0,0,t,.006);b.boxC(l,.02,.036,p,0,.108,i*.12,0,0,0,t.map(v=>v*1.05),.006)}for(let i=0;i<14;i++){const a=i/14*TAU;b.orb(.036,p,Math.cos(a)*.226,.095,Math.sin(a)*.226,1,.75,1,t,7)}},
  blechF=(b,p,t)=>{b.box(.56,.045,.42,C.dk,0,0,0,0,1.25,.012);b.box(.52,.05,.38,p,0,.018,0,0,t,.014);for(let i=0;i<12;i++)b.orb(.022,C.st,-.195+(i%4)*.13,.068,-.12+(i/4|0)*.12,1.2,.4,1,[1.45,1.18,.5],7);for(let i=0;i<14;i++)b.boxC(.034,.008,.016,C.wh,-.22+(i*.137)%.44,.073,-.15+(i*.211)%.3,0,i*1.7,0,[1.05,.95,.76],.003)},
  topfF=(b,t)=>{b.cyl(.2,.17,.19,C.dk,0,0,0,22,[1.25,1.2,1.2]);b.g(new THREE.TorusGeometry(.2,.014,6,26),C.dk,0,.19,0,PI/2,0,0,1,1,1,1.7);b.cyl(.187,.187,.008,C.wh,0,.188,0,22,t);for(let i=0;i<6;i++)b.orb(.032,C.wh,Math.cos(i*1.9)*.11,.194,Math.sin(i*1.9)*.1,1,.55,1,t.map(v=>v*1.25+.05),8);for(const q of[-1,1])b.g(new THREE.TorusGeometry(.042,.011,6,14),C.dk,q*.225,.13,0,0,0,0,1,1,1,1.7)},
  pfanneF=b=>{b.cyl(.235,.2,.055,C.dk,0,0,0,24,[1.1,1.05,1.05]);b.g(new THREE.TorusGeometry(.232,.012,6,28),C.dk,0,.056,0,PI/2,0,0,1,1,1,1.6);b.cyl(.215,.215,.008,C.dk,0,.04,0,22,.7);b.boxC(.17,.022,.05,C.dk,.3,.055,0,0,0,.12,1.5,.01)},
  brettF=b=>b.box(.56,.03,.36,C.wh,0,0,0,0,[.7,.5,.31],.012);
 // rq(art, nr): Netz holen, beim ersten Mal bauen
 function rq(n,i=0){const k=n+i;let m=RQ[k];if(m)return m;const f=RQ['_'+n]||(RQ['_'+n]=(()=>{const b=new K.Bd(false);RB[n](b);return b.geo()})());m=RQ[k]=new THREE.Mesh(f,K.W.mats.base);m.castShadow=n==='kiste'||n==='karre'||n==='kistes'||n==='schieber'||n==='schuessel'||n in BKS;m.receiveShadow=true;m.visible=false;m.frustumCulled=false;m.raycast=()=>{};m.rotation.order='YXZ';WORLD.scene.add(m);return m}
 function stell(n,i,x,y,z,ry=0,rx=0,rz=0,s=1){const m=rq(n,i);m.visible=s>.01;m.position.set(x,y,z);m.rotation.set(rx,ry,rz);m.scale.setScalar(s);return m}
 const weg_=(n,von=0,bis=9)=>{for(let i=von;i<bis;i++){const m=RQ[n+i];if(m)m.visible=false}};
 function allesWeg(){for(const k in RQ)if(RQ[k].isMesh)RQ[k].visible=false}

 /* ---------- HÄNDE ---------- */
 const _v=new THREE.Vector3(),_q=new THREE.Quaternion(),_u=new THREE.Vector3(0,-1,0),HAND=.375;
 // Hand (1 = rechts, −1 = links) greift nach einem Punkt in der Welt; w = 0…1. Der Arm dreht sich in der Schulter und streckt sich ein wenig
 const greif=ARME.greif;
 const hand=(H,s)=>ARME.hand(H,s,_v);
 // Punkt vor der Figur: r = zur Seite der Arbeitshand (q, der Kamera zugewandt), f = nach vorn (Rahmen des Standplatzes, nicht der gerade drehenden Figur)
 const vor=(Z,r,f)=>[Z.x-Math.cos(Z.yaw)*r*Z.q+Math.sin(Z.yaw)*f,Z.z+Math.sin(Z.yaw)*r*Z.q+Math.cos(Z.yaw)*f];
 const wolke=(x,y,z,n,col,s,v,art,life=.7)=>{for(let i=0;i<n;i++){const a=rr(0,TAU),q=rr(.3,1)*v;I.kruemel(x+Math.sin(a)*.06,y,z+Math.cos(a)*.06,Math.sin(a)*q,rr(.5,1.4)*v,Math.cos(a)*q,s*rr(.7,1.3),col,life*rr(.7,1.2),art)}};
 const F={erde:new THREE.Color('#6b4a30'),erd2:new THREE.Color('#8a6544'),milch:new THREE.Color('#ffffff'),rauch:new THREE.Color('#d9d6d0'),stroh:new THREE.Color('#e3c778'),gold:new THREE.Color('#ffd65a'),gold2:new THREE.Color('#fff4c4'),herz:new THREE.Color('#f0607a')};

 /* ---------- AUFTRITTE ---------- */
 const kam=()=>{const a=(WORLD.camAngles?WORLD.camAngles().yaw:0)*PI/180;return[Math.sin(a),Math.cos(a)]};   // Richtung zur Kamera
 // Knien und Bücken (k = 0…1), Schemel
 const knie=(ov,k,w)=>{ov[HY]-=.335*k*w;ov[LLP]-=1.36*k*w;ov[LRP]-=1.36*k*w;ov[LLA]+=.08*k*w;ov[LRA]+=.08*k*w};
 const rand=(J,x,z,k,w)=>{const u=x+k[0]*w,v=z+k[1]*w;return u<J.x0||u>J.x1||v<J.z0||v>J.z1?1.6:0};   // nicht dicht hinter dem Zaun (Schild und Latten verdecken sonst)
 // Steht das Stallgebäude zwischen dieser Stelle und der Kamera?
 const HOCH={hen:2.1,cow:4.6,pigB:2.5,pigT:4.4};function verdeckt(P,x,z,k){const h=P.info.house;if(!h)return 0;const H=HOCH[P.kind],w=h.w/2+(P.kind==='cow'?1.1:P.kind==='pigT'?.9:.35),d=h.d/2+(P.kind==='hen'?.35:.9);for(let s=.3;s<H/1.1;s+=.35){const u=x+k[0]*s,v=z+k[1]*s;if(Math.abs(u-h.x)<w&&Math.abs(v-h.z)<d&&.7+1.11*s<H)return 7}
  // Baum im Trüffelhof, Silo, Anbau
  const B=P.info.hin;if(B)for(const b of B)if(b[2]>=.9){const Hb=P.kind==='cow'?6:P.kind==='pigT'?4.2:H,r=b[2]+(P.kind==='pigT'?.85:.3);for(let s=.3;.7+1.11*s<Hb;s+=.35)if(Math.hypot(x+k[0]*s-b[0],z+k[1]*s-b[1])<r)return 6}return 0}
 const SITZ=1.2;   // so weit neben der Mitte der Kuh sitzt die Figur
 const ART={huehner:{
   // Platz neben dem Nest, von der Kamera aus möglichst von der Seite zu sehen
   plan(S){const L=S.fx.eggs;let x=0,z=0;for(const e of L){x+=e[0]/L.length;z+=e[2]/L.length}S.nest=[x,z];return platzAn(S.P,x,z,.98)},
   sek:S=>{S.n=cl(S.n,1,6);S.je=cl(2.75/S.n,.42,.85);return .5+S.n*S.je+.5},
   pose(S,t,w,ov){const k=berg(0,.42,S.sek-.45,S.sek,t),g=S.griff||0;knie(ov,k,w);ov[TP]+=(.5+.2*g)*k*w;ov[TY]-=S.q*.16*(1-g)*k*w;ov[NP]-=.3*k*w;ov[NY]-=S.q*.35*(1-g)*k*w;ov[TR]-=S.q*.03*g*k*w},
   nach(S,H,t){const Z=S.ziel,L=S.fx.eggs,k=berg(0,.42,S.sek-.45,S.sek,t),kb=vor(Z,.66,.42),kw=Z.yaw+.5;tragAb(S,H,'korb',kb,0,kw,k,S.q);
    // Reihenfolge: das nächste Ei zuerst
    if(!S.ord){const p=vor(Z,.3,.2);S.ord=[...Array(S.n).keys()].sort((a,b)=>Math.hypot(L[a][0]-p[0],L[a][2]-p[1])-Math.hypot(L[b][0]-p[0],L[b][2]-p[1]));S.da=0}
    let hx=kb[0],hy=.42,hz=kb[1],hw=0;S.griff=0;const korb=rq('korb');
    for(let i=0;i<L.length;i++){const r=S.ord.indexOf(i);if(r<0){stellEi(i,L[i][0],L[i][1],L[i][2]);if(i>=S.da0)rqEi(i).visible=false;continue}
     const u=(t-.44-r*S.je)/S.je,sl=korbEi(r,korb);if(u<.36)stellEi(i,L[i][0],L[i][1],L[i][2]);else if(u<.86){const e=sst(.36,.86,u);stellEi(i,mix(L[i][0],sl[0],e),mix(L[i][1],sl[1]+.1*(1-e),e)+.34*Math.sin(e*PI),mix(L[i][2],sl[2],e),1.5*e)}else{stellEi(i,sl[0],sl[1],sl[2]);if(S.da<=r){S.da=r+1;laut('plop')}}
     if(u>=0&&u<1){const g=u<.36?sst(0,.33,u):1-sst(.36,.86,u),e=rqEi(i).position,b=[kb[0],.5,kb[1]];if(u<.36){hx=mix(b[0],L[i][0],g);hz=mix(b[2],L[i][2],g);hy=mix(b[1],L[i][1]+.2,g)+.12*Math.sin(g*PI)}else if(u<.86){hx=e.x;hy=e.y+.19;hz=e.z}else{hx=b[0];hz=b[2];hy=b[1]}S.griff=g;hw=1;if(u>.3&&S.st!==r){S.st=r;laut('rupf');wolke(L[i][0],.12,L[i][2],2,F.stroh,.03,.7,0,.5)}}}
    const w1=k*(S.ab>=1?1:0);if(hw&&w1>.01)greif(H,S.q,hx,hy,hz,w1);{const p=S.nest,a=vor(Z,-.32,.62);greif(H,-S.q,a[0],.1,a[1],sst(.25,.5,t)*(1-sst(S.sek-.5,S.sek-.25,t)))}}},

  kuehe:{
   plan(S){const P=S.P,A=P.A,k=kam(),J=P.info,ky=Math.atan2(k[0],k[1]);const L=[];
    // Die Kuh zeigt der Kamera die hintere Seite, die Figur sitzt an der Seite: so sind Euter, Eimer und Hände frei zu sehen
    for(let i=0;i<220;i++){const x=rr(J.x0+.5,J.x1-.5),z=rr(J.z0+.3,J.z1-.3),lx=i%2?1:-1,yaw=ky+PI+lx*rr(-.05,.75),c=Math.cos(yaw),s=Math.sin(yaw),sicht=Math.abs((k[0]*c-k[1]*s)*lx-.24)*1.6+rand(J,x,z,k,1.7)+verdeckt(P,x,z,k);
     for(let j=0;j<P.n;j++){const a=A[j];if(!a||a.halt)continue;const g=a.sc*I.CFG.cowScale,wg=Math.hypot(a.x-x,a.z-z)*.8+Math.abs(wi(a.yaw-yaw))*.5+(a.lie>.2?4:0)+sicht;if(!tierFrei(P,x,z,yaw,a))continue;
      const ex=x+c*lx*SITZ-s*.33*g,ez=z-s*lx*SITZ-c*.33*g;if(gesperrt(P,ex,ez,false,a,.42)||P.A.some((b,q)=>q<P.n&&b!==a&&I.segD(ex,ez,b.x-Math.sin(b.yaw)*.4,b.z-Math.cos(b.yaw)*.4,b.x+Math.sin(b.yaw)*1.3,b.z+Math.cos(b.yaw)*1.3)<1.05))continue;L.push({w:wg,a,x,z,yaw,lx,ex,ez})}}
    const best=wahl(P,L);
    if(!best)return null;S.tierA=best.a;S.lx=best.lx;best.a.halt={x:best.x,z:best.z,yaw:best.yaw,v:1.15,t:0};S.platz=[(best.x+best.ex)/2,(best.z+best.ez)/2,1.7];return{x:best.ex,z:best.ez,yaw:Math.atan2(best.x-best.ex-Math.sin(best.yaw)*.33,best.z-best.ez-Math.cos(best.yaw)*.33)}},
   sek:()=>4.5,
   pose(S,t,w,ov){const k=berg(.25,.7,4.05,4.45,t),m=berg(.75,.95,3.3,3.5,t),p=berg(3.35,3.6,3.95,4.15,t),c=Math.sin(t*TAU*2.1);
    ov[HY]-=.15*k*w;ov[HZ]-=.05*k*w;ov[LLP]+=1.12*k*w;ov[LRP]+=1.12*k*w;ov[LLA]+=.36*k*w;ov[LRA]+=.36*k*w;ov[TP]+=(.42*k-.1*p)*w;ov[NP]+=(-.2*k)*w;ov[TR]+=.035*c*m*w;ov[HY]+=.006*Math.abs(c)*m*w;ov[NY]+=(-.14*k+.5*p*-S.lx)*w;ov[NR]+=.06*Math.sin(t*4)*m*w;ov[TP]+=.4*berg(0,.2,.25,.5,t)*w},
   nach(S,H,t,dt){const Z=S.ziel,a=S.tierA,c=a.sc*I.CFG.cowScale,s=S.lx,sy=Math.sin(a.yaw),cy=Math.cos(a.yaw),P=(x,z)=>[a.x+(x*cy+z*sy)*c,a.z+(-x*sy+z*cy)*c];
    const ab=berg(0,.4,4.1,4.5,t),be=P(s*.6,-.35),yb=S.ziel.yaw+PI/2;tragAb(S,H,'eimer',be,0,yb,ab,S.q);tragAb(S,H,'schemel',[Z.x-Math.sin(Z.yaw)*.05,Z.z-Math.cos(Z.yaw)*.05],0,Z.yaw,ab,-S.q);
    const voll=cl((t-.85)/2.5,0,1),ey=RQ.eimer0?RQ.eimer0.position.y:0;S.voll=Math.max(S.voll||0,voll);
    a.neig=(a.neig||0)+((t>.6&&t<4?-s*.05:0)-(a.neig||0))*Math.min(1,dt*3);a.wedel=t<4.2?.42:0;
    const an=berg(.72,.95,3.3,3.5,t);for(const q of[1,-1]){const ph=t*2.1+(q>0?0:.5),u=ph-Math.floor(ph),zug=u<.55?sst(0,.5,u):1-sst(.55,1,u),lz=-.35+(q*s>0?-.1:.1)*1.05,p=P(s*.27,lz),y=(.53-.09*zug)*c;
     // Streicheln zum Schluss: rechte Hand klopft den Bauch
     greif(H,q,p[0],y,p[1],an);
     if(q===S.q){const pt=berg(3.4,3.62,3.95,4.15,t),h=P(s*.47,-.05);greif(H,q,h[0],(.95+.06*Math.sin(t*15))*c,h[1],pt)}
     const m=rq('strahl',q>0?0:1),spr=an>.9&&u>.12&&u<.5;m.visible=spr;if(spr){const zy=.05+.2*S.voll,g=be[0]+(p[0]-be[0])*.2,gz=be[1]+(p[1]-be[1])*.2,hy=y-.1;_v.set(p[0]-g,hy-zy,p[1]-gz);const L=_v.length();m.position.set(g,zy,gz);m.quaternion.setFromUnitVectors(_o,_v.divideScalar(L));m.scale.set(2.3,L,2.3);
      if(S['z'+q]!==Math.floor(ph)){S['z'+q]=Math.floor(ph);laut(S.voll>.3?'plop':'tipp')}if(Math.random()<dt*26)I.kruemel(g,zy+.02,gz,rr(-.4,.4),rr(.5,1.1),rr(-.4,.4),.018,F.milch,.35,0)}}
    if(t>3.5&&!S.hz){S.hz=1;herz(a.x+sy*.5,1.55,a.z+cy*.5,3)}}},

  schweine:{
   plan(S){const k=kammer(S.P),p=kOrt(k,.02,1.2);S.k=k;{const c=kam();S.by=Math.atan2(c[0],c[1])+.35}zuschauer(S,k,p);return{x:p[0],z:p[1],yaw:Math.atan2(k.x-p[0],k.z-p[1])}},
   sek:S=>{S.m=S.n>1?2:1;return S.m>1?3.6:3},
   pose(S,t,w,ov){const E=S.sek,b=S.beug||0,k=Math.min(1,berg(0,.16,.28,.5,t)+berg(E-.5,E-.3,E-.2,E,t)),d=Math.max(b,k);   // zum Korb dreht sich die Figur zur Seite, weg von der Kammer
    ov[TY]-=S.q*1.12*d*w;ov[TP]+=.5*d*w;ov[HY]-=.09*d*w;ov[NP]-=.16*d*w;ov[LLP]+=.14*d*w;ov[LRP]-=.12*d*w;ov[LLA]+=.08*w;ov[LRA]+=.08*w;ov[HY]+=.045*(S.reck||0)*(1-d)*w;ov[NP]-=.05*w},
   nach(S,H,t,dt){const E=S.sek,Z=S.ziel,k=S.k,kb=vor(Z,.74,.06);tragAb(S,H,'korb',kb,0,Z.yaw+.5,berg(0,.32,E-.35,E,t),S.q);
    // Tür: auf .4–.8, zu am Ende
    const auf=berg(.4,.85,E-.85,E-.45,t),th=k.h*auf*2.0,an=kOrt(k,k.h*(KB.w/2-.05),KB.d/2+.01),tb=tuer(k.h);tb.visible=true;tb.position.set(an[0],.29,an[1]);tb.rotation.set(0,k.yaw+th,0);S.offen=auf;
    if(auf>.1&&!S.q1){S.q1=1;laut('klopf')}if(auf>.4&&t<1.5&&(S.rt=(S.rt||0)-dt)<=0){S.rt=.09;const p=kOrt(k,rr(-.3,.3),.45);I.kruemel(p[0],rr(.8,1.35),p[1],k.s*.35,.45,k.c*.35,rr(.12,.2),F.rauch,1.1,1)}
    const gw=(KB.w-.1)*.9,gx=an[0]-k.h*Math.cos(k.yaw+th)*gw+Math.sin(k.yaw+th)*.1,gz=an[1]+k.h*Math.sin(k.yaw+th)*gw+Math.cos(k.yaw+th)*.1;
    greif(H,-S.q,gx,.88,gz,Math.max(berg(.25,.42,.8,1,t),berg(E-.98,E-.85,E-.5,E-.35,t)));
    // Speckseiten: abnehmen, in den Korb legen
    S.beug=0;S.reck=0;const korb=rq('korb'),t0=.92,dT=(E-.95-t0)/S.m;for(let i=0;i<3;i++){const nr=i===1?0:i===2?1:2,hx=(i-1)*.33,p=kOrt(k,hx,KB.hz),da=nr<S.m||nr<S.da0;if(!da){weg_('speck',i,i+1);continue}
     const u=nr<S.m?(t-t0-nr*dT)/dT:-1,zp=[korb.position.x,korb.position.y+.62-.02*nr,korb.position.z];
     if(u<.3){const r=u>.12?sst(.12,.3,u):0;stell('speck',i,p[0]+k.s*.14*r,KB.hy+.07*r+(t>.8&&u<.12?0:0),p[1]+k.c*.14*r,k.yaw,.06*Math.sin(t*5+i)*(t>.7&&t<2?1:0));if(u>0){const g=sst(0,.16,u),q=RQ['speck'+i].position;haltSpeck(S,H,q,k,g);S.reck=g}}
     else if(u<.86){const e=sst(.3,.78,u),q=[mix(p[0]+k.s*.14,zp[0],e),mix(KB.hy+.07,zp[1],e)+.12*Math.sin(e*PI),mix(p[1]+k.c*.14,zp[2],e)];stell('speck',i,q[0],q[1],q[2],k.yaw+wi(S.by-k.yaw)*e,-.12*e,(nr?-.1:.1)*e,mix(1,.86,e));haltSpeck(S,H,RQ['speck'+i].position,k,1-sst(.78,.86,u));S.beug=sst(.3,.7,u);if(e>.95&&S.da!==nr+1){S.da=nr+1;laut('plop')}}
     else{const d=korb.matrixWorld;_v.set((nr?-.07:.07),.62-.02*nr,0).applyMatrix4(korb.updateMatrixWorld()||korb.matrixWorld);stell('speck',i,_v.x,_v.y,_v.z,S.by+(korb.rotation.y-(Z.yaw+.5)),-.12,nr?-.1:.1,.86);if(u<1.2)S.beug=Math.max(S.beug,1-sst(.86,1.1,u))}}}},

  trueffel:{
   plan(S){const P=S.P,J=P.info,k=kam(),sc=I.CFG.pigScale,L=[];for(let i=0;i<170;i++){const x=rr(J.x0+.7,J.x1-.7),z=rr(J.z0+.5,J.z1-.5),s=i%2?1:-1,q=rr(-.35,.45),fx=k[1]*s*Math.cos(q)+k[0]*Math.sin(q),fz=-k[0]*s*Math.cos(q)+k[1]*Math.sin(q),ex=x+fx*.96,ez=z+fz*.96,rn=rand(J,x,z,k,1.6)+verdeckt(P,x,z,k);   // f = Loch → Figur
     if(J.hin.some(h=>Math.hypot(h[0]-x,h[1]-z)<h[2]+.42))continue;for(const dr of[2.7,-2.7]){const w=Math.atan2(fx,fz)+dr,px=x+Math.sin(w)*1.02*sc,pz=z+Math.cos(w)*1.02*sc,yaw=w+PI;
      for(let j=0;j<P.n;j++){const a=P.A[j];if(!a||a.halt)continue;const wg=Math.hypot(a.x-px,a.z-pz)+Math.abs(wi(a.yaw-yaw))*.4+(a.side>.2?3:0)+Math.max(0,Math.cos(w)*k[1]+Math.sin(w)*k[0]-.2)*2+rn+P.A.reduce((v,b,q)=>v+(q<P.n&&b!==a&&Math.hypot(b.x-x,b.z-z)<1.7?.9:0),0);if(!tierFrei(P,px,pz,yaw,a)||gesperrt(P,ex,ez,true,a,.42)||gesperrt(P,ex+fx*.62,ez+fz*.62,false,null,.12))continue;L.push({w:wg,a,x,z,px,pz,yaw,ex,ez})}}}
    const best=wahl(P,L);
    if(!best)return null;S.tierA=best.a;S.loch=[best.x,best.z];S.platz=[(best.x+best.ex)/2,(best.z+best.ez)/2,1.5];best.a.halt={x:best.px,z:best.pz,yaw:best.yaw,v:1.3,t:0,akt:'wuehlen'};return{x:best.ex,z:best.ez,yaw:Math.atan2(best.x-best.ex,best.z-best.ez)}},
   sek:()=>4.5,
   pose(S,t,w,ov){const k=berg(.05,.5,2.78,3.12,t),gr=berg(.45,.65,2.2,2.4,t),c=Math.sin((t-.5)*TAU*2.2),zi=berg(2.3,2.55,2.72,2.95,t),ho=berg(2.8,3.12,3.55,3.75,t),ko=berg(3.58,3.84,4.05,4.45,t);knie(ov,k,w);
    ov[TP]+=(.42*k+.12*gr+.06*c*gr+.16*zi-.1*ho+.66*ko)*w;ov[TY]+=S.q*((-.04+.07*c*gr)*k-.22*ho-.75*ko)*w;ov[NP]+=(-.1*k-.3*ho-.12*ko)*w;ov[NY]-=S.q*(.55*ho+.15*ko)*w;ov[NR]+=.1*ho*Math.sin(t*7)*w;ov[HY]+=(.03*ho*Math.abs(Math.sin(t*8))-.1*ko)*w;ov[LLA]+=.07*(ho+ko)*w;ov[LRA]+=.07*(ho+ko)*w;ov[LLP]+=.14*ko*w;ov[LRP]-=.12*ko*w},
   nach(S,H,t,dt){const Z=S.ziel,L=S.loch,kb=vor(Z,.72,.22);tragAb(S,H,'korb',kb,0,Z.yaw+.5,berg(0,.42,4.05,4.45,t),S.q);const gr=berg(.5,.7,2.15,2.35,t);
    S.tief=Math.max(S.tief||0,cl((t-.5)/1.7,0,1));stell('loch',0,L[0],.012,L[1],.3,0,0,.35+.65*S.tief);
    // Schippe: sticht, hebelt, wirft Erde zur Seite
    const c=(t-.5)*2.2,u=c-Math.floor(c),st=u<.4?sst(0,.4,u):1-sst(.45,1,u),se=vor(Z,.3,.5),hx=L[0]+(se[0]-L[0])*.42,hz=L[1]+(se[1]-L[1])*.42,hy=.52-.17*st;
    if(gr>.01)greif(H,S.q,hx,hy,hz,gr);if(t>.45&&t<4.2){if(t<2.25){const h=hand(H,S.q);const m=stell('schippe',0,h.x,h.y,h.z);_v.set(L[0]-h.x,-.42,L[1]-h.z).normalize();m.quaternion.setFromUnitVectors(_u,_v);m.scale.setScalar(sst(.45,.6,t))}else{const p=vor(Z,.42,.55),e=sst(2.25,2.4,t);stell('schippe',0,mix(hx,p[0],e),mix(.45,.21,e),mix(hz,p[1],e),Z.yaw,.35)}}else if(RQ.schippe0)RQ.schippe0.visible=false;
    if(t>.5&&t<2.2&&S.sn!==Math.floor(c)&&u>.42){S.sn=Math.floor(c);laut('schaufel');const n=Math.atan2(se[0]-L[0],se[1]-L[1])+rr(.4,1.4);for(let i=0;i<7;i++){const a=n+rr(-.5,.5);I.kruemel(L[0],.12,L[1],Math.sin(a)*rr(.5,1.4),rr(1.2,2.3),Math.cos(a)*rr(.5,1.4),rr(.03,.06),i%2?F.erde:F.erd2,.7,0)}}
    // Trüffel: herausziehen, hochhalten, in den Korb
    const zi=sst(2.35,2.6,t),raus=sst(2.7,3.12,t),ab=sst(3.58,3.88,t),hq=vor(Z,.8,.34),hoch=[hq[0],1.86,hq[1]],ko=rq('korb'),q=[mix(mix(L[0],hoch[0],raus),kb[0],ab),mix(mix(.12,hoch[1],raus),.46,ab),mix(mix(L[1],hoch[2],raus),kb[1],ab)];
    if(t<3.95)greif(H,S.q,q[0],q[1]-(raus>0?.02:0),q[2],zi*(1-sst(3.9,4,t)));greif(H,-S.q,...lin3(vor(Z,-.34,.5),.12),berg(.4,.6,2.62,2.8,t)*.96);
    const fert=t>3.9,m=stell('trueffel',0,...(fert?korbOrt(ko,0,.3,0):[q[0],q[1]+(raus>0?.13:-.06),q[2]]),t*(raus>.9&&ab<.1?1.2:.2),.2,0,t<2.3?0:mix(1.05,1.5,raus)*(1-.15*ab));
    if(t>2.68&&!S.p){S.p=1;laut('rupf');wolke(L[0],.15,L[1],9,F.erde,.05,1.5,0,.7)}if(raus>.95&&!S.j){S.j=1;laut('pop');for(let i=0;i<9;i++){const a=i/9*TAU;I.kruemel(q[0],q[1]+.13,q[2],Math.cos(a)*.9,Math.sin(a)*.9+.5,Math.sin(a)*.4,.045,i%2?F.gold:F.gold2,.8,2)}const p=S.tierA;if(p&&p.halt){p.halt.akt='hopsen'}}
    if(fert&&!S.d){S.d=1;laut('plop')}if(t>2.15&&t<2.6&&S.tierA.halt)S.tierA.halt.akt=S.tierA.halt.akt==='hopsen'?'hopsen':'schauen'}}};
 const _o=new THREE.Vector3(0,1,0),lin3=(p,y)=>[p[0],y,p[1]];
 const korbOrt=(m,x,y,z)=>{m.updateMatrixWorld();_v.set(x,y,z).applyMatrix4(m.matrixWorld);return[_v.x,_v.y,_v.z]};
 const rqEi=i=>rq(i%3===1?'ei1':'ei0',i),stellEi=(i,x,y,z,k=0)=>stell(i%3===1?'ei1':'ei0',i,x,y,z,i*1.3+k,.5*Math.sin(i*2),.45*Math.cos(i*3));
 const korbEi=(r,m)=>korbOrt(m,r?Math.cos(r*TAU/5)*.13:0,.215+(r?0:.05),r?Math.sin(r*TAU/5)*.13:0);
 let tuerM=null;const tuer=h=>{const g=D[h>0?'kammerU':'kammerT'].geometry;if(tuerM)tuerM.geometry=g;else{tuerM=new THREE.Mesh(g,D.kammerT.material);tuerM.receiveShadow=true;tuerM.raycast=()=>{};WORLD.scene.add(tuerM)}return tuerM};
 function haltSpeck(S,H,p,k,w){const c=k.c*.15,s=k.s*.15;greif(H,1,p.x+c+k.s*.05,p.y-.2,p.z-s+k.c*.05,w);greif(H,-1,p.x-c+k.s*.05,p.y-.42,p.z+s+k.c*.05,w)}
 function herz(x,y,z,n){laut('pop');for(let i=0;i<n;i++)HZ_.push({x:x+rr(-.25,.25),y,z:z+rr(-.2,.2),t:-i*.14})}
 // Herzen (eigene kleine Bilder, immer zur Kamera)
 const HZ_=[];let hzM=null;const _m=new THREE.Matrix4(),_s=new THREE.Vector3();
 function herzen(dt){if(!HZ_.length){if(hzM)hzM.visible=false;return}if(!hzM){const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');g.beginPath();g.moveTo(32,56);g.bezierCurveTo(-6,30,8,6,24,10);g.quadraticCurveTo(30,12,32,20);g.quadraticCurveTo(34,12,40,10);g.bezierCurveTo(56,6,70,30,32,56);g.fillStyle='#ee4a62';g.fill();g.lineWidth=4;g.strokeStyle='#fff';g.stroke();const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;hzM=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false}),16);hzM.frustumCulled=false;hzM.renderOrder=34;hzM.raycast=()=>{};WORLD.scene.add(hzM)}
  let n=0;for(let i=HZ_.length-1;i>=0;i--){const p=HZ_[i];p.t+=dt;if(p.t<0)continue;if(p.t>1.5){HZ_.splice(i,1);continue}if(n>=16)continue;const k=p.t/1.5,s=.34*Math.min(1,k*6)*(1-sst(.7,1,k));_v.set(p.x+.1*Math.sin(p.t*5+i),p.y+p.t*.75,p.z);_m.compose(_v,WORLD.camera.quaternion,_s.set(s,s,s));hzM.setMatrixAt(n++,_m)}hzM.count=n;hzM.visible=n>0;hzM.instanceMatrix.needsUpdate=true}

 // Freier Platz im Abstand r um einen Punkt, Blick dorthin; am liebsten seitlich zur Kamera
 function platzAn(P,x,z,r){const k=kam(),R=rahmen(P);let b=null,bs=1e9;for(let i=0;i<24;i++){const a=i/24*TAU,sx=Math.sin(a),sz=Math.cos(a),px=x+sx*r,pz=z+sz*r,auf=sx*k[0]+sz*k[1],w=Math.abs(auf-.12)*1.6+Math.hypot(px-R.tor[0],pz-R.tor[1])*.06+(gesperrt(P,px+sx*.62,pz+sz*.62,false,null,.12)?1.2:0);if(w>=bs||gesperrt(P,px,pz,true,null,.38))continue;bs=w;b={x:px,z:pz,yaw:Math.atan2(-sx,-sz)}}return b}
 // Passt ein Tier so an diese Stelle (Hindernisse, andere Tiere, Rand)?
 function tierFrei(P,x,z,yaw,a){const Q=I.KO[P.kind],S=I.kapS(P.kind),s=Math.sin(yaw)*S,c=Math.cos(yaw)*S,J=P.info,ax=x+s*Q.h,az=z+c*Q.h,bx=x+s*Q.v,bz=z+c*Q.v,rd=Q.R*S*.8;if(Math.min(ax,bx)<J.x0-.1||Math.max(ax,bx)>J.x1+.1||Math.min(az,bz)<J.z0-.1||Math.max(az,bz)>J.z1+.1)return false;
  if(J.hin)for(const h of J.hin)if(I.segD(h[0],h[1],ax,az,bx,bz)<h[2]+rd)return false;
  for(let i=0;i<P.n;i++){const b=P.A[i];if(!b||b===a)continue;const u=Math.sin(b.yaw)*S,v=Math.cos(b.yaw)*S;if(I.nah(ax,az,bx,bz,b.x+u*Q.h,b.z+v*Q.h,b.x+u*Q.v,b.z+v*Q.v)<Q.R*S*2.12)return false}return true}
 // Bis zu drei wache Schweine kommen näher und schauen zu
 function zuschauer(S,k,fig){const P=S.P,J=P.info,L=P.A.slice(0,P.n).filter(a=>a.side<.2&&a.lie<.2).sort((a,b)=>Math.hypot(a.x-k.x,a.z-k.z)-Math.hypot(b.x-k.x,b.z-k.z)).slice(0,3),R=rahmen(P);S.zu=[];for(const a of L){let b=null,bs=1e9;for(let i=0;i<40;i++){const h=R.welt(R.sp*rr(-1.2,3),rr(-1.1,1.6)),x=h[0],z=h[1],d=Math.hypot(x-fig[0],z-fig[1]);if(d<1.75)continue;const yaw=Math.atan2(fig[0]-x,fig[1]-z),w=d*.7+Math.hypot(a.x-x,a.z-z)*.5;if(w>=bs||S.zu.some(q=>Math.hypot(q.halt.x-x,q.halt.z-z)<1.25)||!tierFrei(P,x,z,yaw,a))continue;bs=w;b={x,z,yaw}}if(b){a.halt={...b,v:1.15,t:0,sacht:1};S.zu.push(a)}}}

 // Tragen: Hände halten Korb, Eimer oder Schemel. ab = 0 (in der Hand) … 1 (steht am Boden)
 function tragAb(S,H,n,p,y,yaw,ab,s=1){S.ab=ab;const m=rq(n),h=trageOrt(H,n,s);const e=ab,w=1;
  if(e<=.001){haengen(H,n,s);return}
  const gh=GH[n],zx=p[0],zz=p[1];
  // die Hand führt das Teil zum Boden und bleibt am Griff, bis es steht
  const x=mix(h[0],zx,e),z=mix(h[2],zz,e),yy=mix(h[1]-gh,y,e)+.1*Math.sin(e*PI);m.visible=true;m.position.set(x,yy,z);m.rotation.set(0,H.m.yaw+wi(yaw-H.m.yaw)*e,0);m.scale.setScalar(1);m.updateMatrixWorld();if(n==='eimer')milch(S);
  greif(H,s,x,yy+gh+.02,z,1-sst(.9,1,e))}
 const GH={korb:.485,eimer:.52,schemel:.36},_h=[0,0,0];
 // wo die Hand beim Tragen ist (Arm leicht abgespreizt)
 function trageOrt(H,n,s){const y=H.m.yaw,r=(n==='schemel'?.66:.7)*s;_h[0]=H.m.x-Math.cos(y)*r+Math.sin(y)*.06;_h[1]=H.gy+(n==='eimer'?.86:.84);_h[2]=H.m.z+Math.sin(y)*r+Math.cos(y)*.06;return _h}
 function haengen(H,n,s,g=1){const h=trageOrt(H,n,s),sw=.05*Math.sin(H.ph)*H.walkW;greif(H,s,h[0]+Math.sin(H.m.yaw)*sw,h[1],h[2]+Math.cos(H.m.yaw)*sw,1);const o=hand(H,s),m=rq(n);m.visible=g>.02;m.position.set(o.x,o.y-GH[n]*g+.02,o.z);m.rotation.set(sw*1.6,H.m.yaw+(n==='korb'?.5:PI/2),0);m.scale.setScalar(g);m.updateMatrixWorld()}
 function milch(S){const m=rq('eimer');const v=(S&&S.voll)||0;const mi=rq('milch'),b=rq('buegel');mi.visible=m.visible&&v>.02;const s=m.scale.x;_v.set(0,.03+.22*v,0).applyMatrix4(m.matrixWorld);mi.position.copy(_v);mi.rotation.copy(m.rotation);mi.scale.setScalar(s*(.82+.16*v));b.visible=m.visible;_v.set(0,.3,0).applyMatrix4(m.matrixWorld);b.position.copy(_v);const ab=S&&S.ab!=null?S.ab:0;b.rotation.set(m.rotation.x+1.35*sst(.85,1,ab),m.rotation.y,0);b.scale.setScalar(s)}

 /* ---------- ABLAUF ---------- */
 let TRG=null;   // was die Figur nach dem Auftritt noch hinausträgt
 const da=j=>{const q=GAME.queue;return!!(q&&q.includes(j)&&!j.cancel)};
 // Aufgabe beginnt: Platz suchen, Tier rufen. Liefert den Platz vor dem Tor (oder null = wie früher von außen)
 function plan(o,j){aus();const P=inn().PENS.find(q=>q.id===o.id),A=j.kind==='fuettern'?FUTTER.art(o,j):ART[o.type];if(!P||!A||!K||P.asleep||P.hidden||!P.info||!rahmen(P)||P.area!==WORLD.area)return null;const v=GAME.view(o.id)||{};
  const S={o,j,P,A,t:0,phase:'hin',n:Math.max(1,v.ready|0),da0:Math.min(6,v.ready|0),fx:{eggs:WORLD.nest(o.id)}};if(o.type==='huehner'&&!S.fx.eggs||j.kind==='fuettern'&&!P.n)return null;
  if(o.type!=='schweine'&&o.type!=='huehner'&&!P.n)return null;S.ziel=A.plan(S);if(!S.ziel){loslassen(S);return null}S.sek=A.sek(S);{const k=kam(),y=S.ziel.yaw;S.q=S.ziel.q=-Math.cos(y)*k[0]+Math.sin(y)*k[1]<0?-1:1}SZ=S;return rahmen(P).vor}
 // Vor dem Tor angekommen: hineingehen, auf das Tier warten. false = abgebrochen
 async function rein(o,j,frei){if(BF&&BF.j===j)return bfStart(j);const S=SZ;if(!S||S.j!==j)return true;const m=CHARS.avatar.m,R=rahmen(S.P);if(!R){aus();return true}
  if(Math.hypot(m.x-R.vor[0],m.z-R.vor[1])>1.3&&innen(m)!==S.P)sprung(R.drin[0],R.drin[1]);   // Tor zugestellt: mit einem Plopp hinein
  S.phase='rein';S.zielAn=true;S.uh=uhr;const ok=await CHARS.avatarGo(o.area,S.ziel.x,S.ziel.z);if(SZ!==S||!da(j)||ok===false){if(SZ===S)aus();return false}
  await new Promise(r=>{S.warte=r});if(SZ!==S||!da(j)){if(SZ===S)aus();return false}
  const v=GAME.view(o.id)||{};S.n=Math.max(1,Math.min(v.ready|0,frei||99));S.da0=Math.min(6,Math.max(S.n>6?6:0,v.ready|0));S.sek=S.A.sek(S);j.sec=S.sek;j.anim='tun';S.phase='arbeit';S.t=0;S.an=true;K.wach(80);return true}
 const dreh=()=>FUTTER.dreh()||FISCHEREI.dreh()||TEICH.dreh()||RAST.dreh()||MUEHLE.dreh()||HOFK.dreh()||(BF&&BF.phase==='arbeit'?{yaw:BF.y0}:SZ&&SZ.phase==='arbeit'?{yaw:SZ.ziel.yaw}:null);
 function sprung(x,z){const D=I.DOG.H.m,p=[D.x,D.z],A=I.AV,s=[A.H.m.x,A.H.m.z];CHARS.plopp(x,z,x-(x-s[0]),z);D.x=p[0];D.z=p[1]}
 function loslassen(S){for(const a of S.P.A){if(a.halt&&a.halt.fr)continue;if(a.halt&&!a.halt.frei){a.halt=null;if(a.akt==='schauen')a.akt=null;a.unter=a.toMud=false;a.q=1+(Math.random()*2|0);a.wait=rr(.2,1.2)}a.blick=null;a.wedel=0;a.neig=0;a.eilig=false}}
 // Auftritt beenden: Tiere frei, Teile weg; was in den Händen ist, trägt die Figur noch hinaus
 function aus(){const S=SZ;if(!S)return;SZ=null;loslassen(S);const an=S.phase==='rein'||S.phase==='arbeit';if(S.warte){const r=S.warte;S.warte=null;r()}
  if(S.lochAus==null&&RQ.loch0&&RQ.loch0.visible)LOCH=2.5;
  TRG=an?{art:S.o.type,S,g:1}:null;if(!TRG)teileWeg();if(tuerM)tuerM.visible=false;weg_('strahl',0,2);weg_('schippe',0,1);K.wach(120)}
 let LOCH=0;
 function teileWeg(){for(const k in RQ)if(RQ[k].isMesh&&k!=='loch0'&&!/^kiste/.test(k)&&!RQ[k].ofen)RQ[k].visible=false}

 function pose(H,t,w,on,bt,ov){if(HT){htPose(HT,t,w,ov);return}if(FUTTER.pose(H,t,w,ov)||FISCHEREI.pose(H,t,w,ov)||TEICH.pose(H,t,w,ov)||RAST.poseIch(H,t,w,ov)||MUEHLE.pose(H,t,w,ov)||HOFK.pose(H,t,w,ov))return;if(LF&&LF.phase==='arbeit'){lfPose(LF,t,w,ov);return}if(BF){if(BF.phase==='arbeit')bfPose(BF,Math.min(t,BF.sek),w,ov);return}const S=SZ||EX;if(S&&S.phase==='arbeit')S.A.pose(S,t,w,ov,bt,on)}
 let EX=null;
 // nach der Haltung: Hände an die Dinge legen, Teile mitführen
 function nach(H,dt){if(H.armLang){H.B.armR.scale.set(1,1,1);H.B.armL.scale.set(1,1,1);H.armLang=0}
  if(HT){htNach(HT,H,dt);return}
  if(LF){lfNach(LF,H,dt);return}
  if(FUTTER.nach(H,dt)||FISCHEREI.nach(H,dt)||TEICH.nach(H,dt)||RAST.nach(H)||MUEHLE.nach(H)||HOFK.nach(H))return;
  if(BF||BK){H.grp.updateMatrixWorld(true);bfNach(H,dt);if(BF)return}
  if(SZ&&SZ.phase==='arbeit'&&I.AV.anim==='tun'){H.grp.updateMatrixWorld(true);SZ.t=H.actT;SZ.A.nach(SZ,H,Math.min(H.actT,SZ.sek),dt);return}
  if(SZ&&SZ.phase==='rein'){H.grp.updateMatrixWorld(true);if(SZ.A.trage)SZ.A.trage(H,SZ);else trage(SZ.o.type,H,null);return}
  if(TRG){H.grp.updateMatrixWorld(true);if(!innen(H.m)&&Math.hypot(H.m.x-TRA(TRG)[0],H.m.z-TRA(TRG)[1])>.7||I.wohnt())TRG.g-=dt*4;if(TRG.g<=0){TRG=null;teileWeg();return}if(TRG.S.A.trage)TRG.S.A.trage(H,TRG.S,Math.max(.01,TRG.g));else trage(TRG.art,H,TRG.S,TRG.g)}}
 const TRA=T=>{const R=rahmen(T.S.P);return R?R.tor:[1e9,1e9]};
 function trage(art,H,S,g=1){const q=(S||SZ).q;if(art==='kuehe'){haengen(H,'eimer',q,g);if(S)S.ab=0;milch(S);haengen(H,'schemel',-q,g);return}
  haengen(H,'korb',q,g);const k=rq('korb');if(!S)return;
  if(art==='huehner'){const n=S.da||0;for(let r=0;r<S.n&&S.ord;r++){const i=S.ord[r];if(r<n){const p=korbEi(r,k);const m=stellEi(i,p[0],p[1],p[2]);m.scale.setScalar(g)}else rqEi(i).visible=false}for(let i=0;i<6;i++)if(!S.ord||S.ord.indexOf(i)<0){if(RQ['ei0'+i])RQ['ei0'+i].visible=false;if(RQ['ei1'+i])RQ['ei1'+i].visible=false}}
  if(art==='schweine')for(let i=0;i<3;i++){const nr=i===1?0:i===2?1:2;if(nr<(S.da||0)){const p=korbOrt(k,nr?-.07:.07,.62-.02*nr,0);stell('speck',i,p[0],p[1],p[2],k.rotation.y+S.by-S.ziel.yaw-.5,-.12,nr?-.1:.1,.86*g)}else weg_('speck',i,i+1)}
  if(art==='trueffel'){if(S.d){const p=korbOrt(k,0,.3,0);stell('trueffel',0,p[0],p[1],p[2],1,.2,0,1.25*g)}else weg_('trueffel')}}

 // Tiere während des Besuchs. null = normaler Tagesablauf, sonst: läuft das Tier?
 function tier(P,a,n,dt,v,turn){const h=a.halt;if(h)return h.weg?einLauf(P,a,h,dt):haltLauf(P,a,n,h,dt,turn);
  if(P.info.torFrei>uhr&&P.kind!=='hen'){const R=rahmen(P),x=a.x+Math.sin(a.yaw)*.25-R.drin[0]+R.ax*.5,z=a.z+Math.cos(a.yaw)*.25-R.drin[1]+R.az*.5,q=Math.hypot(x,z)||.01,w=P.kind==='cow'?2.5:1.9;   // jemand will durchs Tor: davor Platz machen
   if(q<w){if(liegt(a)){a.akt=null;return false}const J=P.info;let ux=x/q-R.ax*.8,uz=z/q-R.az*.8;const l=Math.hypot(ux,uz)||1;ux/=l;uz/=l;if(ux<0?a.x<J.x0+.5:a.x>J.x1-.5)ux=0;if(uz<0?a.z<J.z0+.5:a.z>J.z1-.5)uz=0;if(Math.abs(ux)+Math.abs(uz)<.3){ux=-R.ax;uz=-R.az}const s=1.25*dt;a.akt=null;a.unter=a.toMud=false;a.wait=.5;a.x+=ux*s;a.z+=uz*s;a.yaw+=wi(Math.atan2(ux-R.ax*.1,uz-R.az*.1)-a.yaw)*Math.min(1,2.6*dt);a.blick=null;return true}}
  if(SR.P===P&&SR.st>.45){const m=I.AV.H.m,x=a.x+Math.sin(a.yaw)*.25-m.x,z=a.z+Math.cos(a.yaw)*.25-m.z,q=Math.hypot(x,z)||.01;   // die Figur kommt nicht durch: aufstehen und zur Seite treten
   if(q<2.1){if(liegt(a)){if(a.akt)a.akt=null;return false}const fx=Math.sin(m.tyaw),fz=Math.cos(m.tyaw),se=x*fz-z*fx>0?1:-1;let ux=x/q+fz*se*.9,uz=z/q-fx*se*.9;const l=Math.hypot(ux,uz)||1,J=P.info;ux/=l;uz/=l;if(a.x+ux*.5<J.x0+.4||a.x+ux*.5>J.x1-.4)ux*=-.6;if(a.z+uz*.5<J.z0+.4||a.z+uz*.5>J.z1-.4)uz*=-.6;a.akt=null;a.unter=a.toMud=false;a.wait=.6;a.x+=ux*1.15*dt;a.z+=uz*1.15*dt;a.yaw+=wi(Math.atan2(ux,uz)-a.yaw)*Math.min(1,2.4*dt);a.blick=null;return true}}
  if(SZ&&SZ.P===P&&SZ.platz&&SZ.phase!=='hin'&&!liegt(a)){const p=SZ.platz,x=a.x-p[0],z=a.z-p[1],q=Math.hypot(x,z)||.01,sn=Math.sin(a.yaw)*.7,cn=Math.cos(a.yaw)*.7,q2=Math.hypot(x+sn,z+cn);if(Math.min(q,q2)<p[2]){a.akt=null;a.unter=a.toMud=false;a.wait=.4;const s=.95*dt;a.x+=x/q*s;a.z+=z/q*s;if(q2<q)a.yaw+=wi(Math.atan2(x,z)-a.yaw)*Math.min(1,2.2*dt);a.blick=null;return true}}   // Arbeitsplatz frei machen
  const g=P.info.gast;if(!g)return null;const dx=a.x-g[0],dz=a.z-g[1],d=Math.hypot(dx,dz)||.01;
  if(P.kind==='hen'){if(d<1.35||a.flucht>0){a.flucht=d<1.35?.35:a.flucht-dt;if(!a.eilig){a.eilig=true;a.akt=null;a.unter=false;if((SZ||{}).gack!==1&&SZ){SZ.gack=1;laut('rupf')}if(Math.random()<.5)wolke(a.x,.4,a.z,2,F.milch,.05,.6,2,1)}
     const J=P.info,cx=(J.x0+J.x1)/2-a.x,cz=(J.z0+J.z1)/2-a.z,rand=Math.min(a.x-J.x0,J.x1-a.x,a.z-J.z0,J.z1-a.z)<.4?1:0,q=Math.hypot(cx,cz)||1,sg=dx*cz-dz*cx>0?1:-1;let ux=dx/d+(rand?cx/q*.7-dz/d*sg*.0:0),uz=dz/d+(rand?cz/q*.7:0);for(let i=0;i<n;i++){const b=P.A[i];if(b===a)continue;const ex=a.x-b.x,ez=a.z-b.z,w=Math.hypot(ex,ez)||.01;if(w<.95){ux+=ex/w*(.95-w)*2.6;uz+=ez/w*(.95-w)*2.6}}const l=Math.hypot(ux,uz)||1,s=Math.min(1,l)*2.1*dt;a.x+=ux/l*s;a.z+=uz/l*s;a.yaw=a.yaw+wi(Math.atan2(ux,uz)-a.yaw)*Math.min(1,12*dt);a.gt=0;a.blick=null;return true}
    if(a.eilig&&!a.unter){a.eilig=false;a.wait=rr(.1,.5);a.q=1;if(Math.random()<.45)I.starte(a,'hen','flattern')}
    if(a.unter&&Math.hypot(a.tx-g[0],a.tz-g[1])<1.5){a.unter=false;a.wait=rr(.3,1)}if(d<3)a.blick=wi(Math.atan2(-dx,-dz)-a.yaw);else a.blick=null;return null}
  if(a.akt==='suhlen'||a.lie>.2||a.side>.2||a.akt==='liegen'){a.blick=null;return null}
  // Kühe und Schweine bleiben stehen und schauen her
  a.blick=wi(Math.atan2(-dx,-dz)-a.yaw);if(a.unter){a.unter=a.toMud=false;a.wait=rr(.4,1.5)}if(a.akt){if(a.akt==='hopsen'||a.akt==='umsehen')a.akt=null;return null}if(a.wait<.3)a.wait=.3;a.wait-=dt;return false}
 const liegt=a=>a.lie>.2||a.side>.2||a.sit>.2;
 function haltLauf(P,a,n,h,dt,turn){if(h.seit)return FUTTER.ruecken(P,a,h,dt);h.t+=dt;const dx=h.x-a.x,dz=h.z-a.z,d=Math.hypot(dx,dz);if(a.akt&&!h.da&&(a.akt!=='suhlen'||a.at<9))a.akt=null;
  if(!h.da&&(a.side>.25||a.lie>.25))return false;
  if(d>.07&&!h.nah){let ux=dx/d,uz=dz/d;const Q=I.KO[P.kind],S=I.kapS(P.kind),w=Q.R*S*2.4;if(!h.ger)for(let i=0;i<n;i++){const b=P.A[i];if(b===a)continue;const ex=b.x-a.x,ez=b.z-a.z,q=Math.hypot(ex,ez),vo=(ex*dx+ez*dz)/d;if(q>w+Q.v*S||vo<=0||vo>d+.2)continue;const se=ex*uz-ez*ux>0?-1:1,k=1.2*(1-q/(w+Q.v*S))+.2,ox=ux;ux+=uz*se*k;uz-=ox*se*k}
   const l=Math.hypot(ux,uz)||1,da=wi(Math.atan2(ux,uz)-a.yaw),s=Math.min(d,h.v*(h.t>6?1.6:1)*dt*(d<.35?1:h.ger&&Math.abs(da)>.3?0:Math.max(.15,1-Math.abs(da)/1.4)));a.x+=ux/l*s;a.z+=uz/l*s;if(d>.35)a.yaw+=wi(Math.atan2(ux,uz)-a.yaw)*(1-Math.exp(-(turn+1.5)*(h.eng?.4:1)*dt));else a.yaw+=wi(h.yaw-a.yaw)*(1-Math.exp(-3*dt));if(h.sacht&&h.t>3.5)h.nah=1;return true}
  h.nah=1;const da=wi(h.yaw-a.yaw);a.yaw+=da*(1-Math.exp(-5*dt));const g=P.info.gast||h.guck;
  if(h.sacht){a.blick=g?wi(Math.atan2(g[0]-a.x,g[1]-a.z)-a.yaw):0;if(!a.akt&&h.sitz===undefined)h.sitz=Math.random()<.35?1:0;if(h.sitz===1&&Math.abs(da)<.1){h.sitz=2;I.starte(a,P.kind,'sitzen')}if(a.akt){a.at+=dt;if(a.at>a.ad-.6)a.at=a.ad-.6}return Math.abs(da)>.3}
  if(Math.abs(da)<.06||h.da){if(!h.da)a.lx=undefined;h.da=true;a.x=h.x;a.z=h.z;a.yaw=h.akt==='hopsen'?a.yaw:h.yaw}
  if(h.akt&&h.akt!=='schauen'){if(a.akt!==h.akt){I.starte(a,P.kind,h.akt);a.ad=99;if(h.akt==='hopsen')a.ad=1.9;h.f=(h.f||0)+1}a.at+=dt;if(a.akt==='hopsen'&&a.at>=a.ad){a.akt=null;h.akt='schauen';h.yaw=a.yaw}a.blick=null}
  else{if(h.akt==='schauen'&&a.akt)a.akt=null;const u=(uhr*.23+a.ph0)%1;a.blick=g&&(h.akt||u<.32)?wi(Math.atan2(g[0]-a.x,g[1]-a.z)-a.yaw):u>.7?Math.sin(uhr*.9)*.35:0}
  return Math.abs(da)>.25}

 /* ---------- EIN NEUES TIER ZIEHT EIN: kommt durchs Tor, die anderen schauen, zum Schluss ein Hüpfer ---------- */
 let EINZ=0;
 function einzug(P,a){const R=rahmen(P);if(!R||P.asleep||P.area!==WORLD.area||!K)return false;const J=P.info;let b=null,bs=-1e9;for(let i=0;i<40;i++){const h=[rr(J.x0+.4,J.x1-.4),rr(J.z0+.4,J.z1-.4)],w=Math.min(Math.hypot(h[0]-R.tor[0],h[1]-R.tor[1]),3.2)+rr(0,.6);if(w<=bs||!tierFrei(P,h[0],h[1],Math.atan2(h[0]-R.drin[0],h[1]-R.drin[1]),a))continue;bs=w;b=h}if(!b)return false;
  const tief=P.kind==='cow'?2.3:P.kind==='hen'?1.15:1.8,s=P.kind==='cow'?2.1:P.kind==='hen'?1.2:1.6;a.x=R.tor[0]+R.ax*s;a.z=R.tor[1]+R.az*s;a.yaw=Math.atan2(-R.ax,-R.az);a.lx=undefined;a.halt={weg:[[R.tor[0]-R.ax*tief,R.tor[1]-R.az*tief],b],i:0,frei:true,v:P.kind==='hen'?1.5:P.kind==='cow'?1.25:1.5,t:0,w:.45+.9*Math.max(0,EINZ-uhr)};EINZ=Math.max(EINZ,uhr)+1;return true}
 function einLauf(P,a,h,dt){h.t+=dt;a.akt=null;const T=torNimm(P);if(!h.i)P.info.torFrei=uhr+.3;if(h.w>0){h.w-=dt;if(T&&h.w<.45)T.einz=.4;return false}if(!h.i&&T)T.einz=.7;
  const z=h.weg[h.i],dx=z[0]-a.x,dz=z[1]-a.z,d=Math.hypot(dx,dz);if(h.i)h.t2=(h.t2||0)+dt;
  // drinnen: ab hier weicht es aus wie alle anderen; ist der Platz verstellt, bleibt es, wo es ist
  if(d<.12||h.t>12||h.t2>4){h.i++;h.frei=false;if(h.i>=h.weg.length||h.t>12){a.halt=null;a.unter=false;a.q=1;a.wait=.2;a.lx=undefined;I.starte(a,P.kind,P.kind==='hen'?'flattern':'hopsen');herz(a.x,P.kind==='cow'?1.8:1,a.z,3);return false}return true}
  const ux=dx/d,uz=dz/d,Q=I.KO[P.kind],S=I.kapS(P.kind);let zu=false;   // steht jemand davor, wartet es kurz
  for(let i=0;i<P.n&&!zu;i++){const b=P.A[i];if(!b||b===a)continue;const s=Math.sin(b.yaw)*S,c=Math.cos(b.yaw)*S,L=Q.v*S,v=I.nah(a.x,a.z,a.x+ux*(L+.5*S),a.z+uz*(L+.5*S),b.x+s*Q.h,b.z+c*Q.h,b.x+s*Q.v,b.z+c*Q.v);if(v<2*Q.R*S&&(b.x-a.x)*ux+(b.z-a.z)*uz>0)zu=true}
  if(zu&&(h.i||h.t<6)){if(h.i&&(h.zu=(h.zu||0)+dt)>.8)h.t2=9;return false}
  const s=Math.min(d,h.v*dt);a.x+=ux*s;a.z+=uz*s;a.yaw+=wi(Math.atan2(ux,uz)-a.yaw)*(1-Math.exp(-(h.i?3.2:6)*dt));return true}

/* ---------- DIE HAUSTÜR VOM KOTTEN (Einführung) ----------
    Hingehen, den großen Schlüssel aus der Tasche holen, aufschließen, die Tür zittert und kippt nach innen. sag(1) beim Aufschließen, sag(2), wenn sie liegt. */
 let HT=null,SL=null;const HTS={hoch:.55,loch:1.35,rein:1.75,dreh:2.75,raus:3.15,zit:3.35,kipp:4.15,da:4.85,ende:6.7};
 const BQ=new THREE.Quaternion(),HO=new THREE.Vector3(0,1,0);function schluessel(){if(SL)return SL;const G=SL=new THREE.Group(),e=new THREE.MeshPhongMaterial({color:0x8a6a42,shininess:60,specular:0x806a48}),r=new THREE.MeshLambertMaterial({color:0xb8322c}),mk=(g,m,x,y,z,rx=0,ry=0,rz=0)=>{const q=new THREE.Mesh(g,m);q.position.set(x,y,z);q.rotation.set(rx,ry,rz);q.castShadow=true;G.add(q);return q};
  // Spitze zeigt nach +z, die Griffringe liegen in der Hand
  for(let i=0;i<3;i++){const a=PI/2+i/3*TAU;mk(new THREE.TorusGeometry(.034,.0115,8,18),e,Math.cos(a)*.037,0,-.02-Math.sin(a)*.037,PI/2)}
  mk(new THREE.CylinderGeometry(.015,.015,.25,12),e,0,0,.145,PI/2);mk(new THREE.TorusGeometry(.021,.0095,8,16),e,0,0,.045);mk(new THREE.BoxGeometry(.02,.085,.024),e,0,-.045,.245);mk(new THREE.BoxGeometry(.02,.06,.022),e,0,-.034,.205);
  // rotes Band, hängt am hinteren Ring
  G.band=mk(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0,.01,-.07],[.022,-.06,-.085],[.03,-.15,-.08],[0,-.19,-.075],[-.03,-.15,-.08],[-.02,-.06,-.075]].map(p=>new THREE.Vector3(p[0],p[1],p[2]+.073)),true),30,.0075,7,true),r,0,0,-.073);G.scale.setScalar(1.9);G.visible=false;WORLD.scene.add(G);return G}
 async function haustuer(sag){const o=WORLD.tuerOrt(),fert=()=>{WORLD.tuerStell(1);GAME.tuerAuf();if(SL)SL.visible=false;HT=null};if(!o||WORLD.area!=='hof'){sag(2);fert();return}
  const m=inn().AV.H.m,c=Math.cos(o.yaw),s=Math.sin(o.yaw),P=(x,z)=>[o.x+x*c+z*s,o.z-x*s+z*c],vor=P(1.05,1.75),st=P(.92,.86);
  await CHARS.avatarGo('hof',vor[0],vor[1]);await CHARS.hinSprung({x:st[0],z:st[1]},st[0],st[1]);inn().AV.ein=null;const b=Math.atan2(o.loch[0]-m.x,o.loch[2]-m.z),S=HT={o,sag,n:0,pu:[],x:m.x,z:m.z,weg:P(1.2,1.95),yaw:b};
  await Promise.race([CHARS.avatarDo('tun',HTS.ende,{yaw:b}),new Promise(r=>setTimeout(r,(HTS.ende+4)*1000))]);if(S.n<8)sag(2);fert()}
 function htPose(S,t,w,ov){const T=HTS,k=berg(.7,T.loch,T.raus,T.zit,t),sch=berg(T.kipp+.35,T.da-.05,T.da+.7,T.da+1.3,t),nach=sst(T.da+.6,T.da+1.4,t);
  ov[TP]+=(.13*k-.2*sch+.07*nach)*w;ov[NP]+=(.16*k-.12*sch+.2*nach)*w;ov[LLP]+=-.12*sch*w;ov[LRP]+=.22*sch*w;ov[NR]+=.1*berg(T.zit+.1,T.zit+.4,T.kipp,T.kipp+.3,t)*w}
 function htNach(S,H,dt){const T=HTS,t=H.actT,m=H.m,L=S.o.loch,f=H.s,y=m.yaw,ort=(r,h,v)=>[m.x+(Math.cos(y)*r+Math.sin(y)*v)*f,H.gy+h*f,m.z+(-Math.sin(y)*r+Math.cos(y)*v)*f],G=schluessel(),A=I.AV;H.grp.updateMatrixWorld(true);
  const ein=(n,b,fn)=>{if(S.n===n&&t>=b){S.n++;fn()}},wolk=(x,z,n,h,r,raus=0)=>{const a=S.pu.length;HOLZ.staub(S,{x,y:h,z},n,r);for(let i=a;i<S.pu.length;i++){const c=S.pu[i];c.v.z+=raus*rr(.5,1.2);c.v.y*=rr(.6,2);c.s*=rr(1,1.5);c.t=-rr(0,.14)}};HOLZ.staubLauf(S,dt*.6);
  // Schlüssel: Tasche, vor die Brust, ans Loch, hinein, drehen (er hakt erst), wieder heraus. Er steht dabei aufrecht in der Hand und kippt erst genau vor dem Loch nach vorn (Bastian, 27.12.2026: „Der Schlüssel geht einmal durch die wand“)
  const ya=S.o.yaw,nx=Math.sin(ya),nz=Math.cos(ya),steck=sst(T.loch,T.rein,t)-sst(T.dreh+.1,T.raus,t),an=sst(.65,1.12,t)*(1-sst(T.raus+.2,T.raus+.6,t)),auf=1-sst(1.02,T.loch,t)*(1-sst(T.raus-.02,T.raus+.25,t)),da=sst(.3,T.hoch,t)*(1-sst(T.raus+.45,T.raus+.7,t)),
   dr=.55*sst(T.rein+.1,T.rein+.35,t)-.15*sst(T.rein+.35,T.rein+.5,t)+(PI-.4)*sst(T.rein+.62,T.dreh,t),ab=.62-.24*steck,p0=ort(-.36,.5,.06),p1=ort(-.2,.82,.4),h=sst(.3,.8,t)*(1-sst(T.raus+.25,T.raus+.6,t)),z=[0,1,2].map(i=>mix(mix(p0[i],p1[i],h),L[i]+(i===0?nx*ab:i===2?nz*ab:0),an));
  const gw=sst(.05,.3,t)*(1-sst(T.raus+.55,T.raus+.85,t));greif(H,S.q||1,z[0],z[1],z[2],gw);G.visible=da>.02;G.position.set(z[0],z[1],z[2]);G.rotation.order='YXZ';G.rotation.set(-1.42*auf,mix(y,wi(ya+PI-y)+y,an),dr);G.scale.setScalar(1.9*Math.max(.01,da));G.band.quaternion.copy(G.quaternion).invert().multiply(BQ.setFromAxisAngle(HO,G.rotation.y));   // das Band hängt immer nach unten
  // schützend die Arme vors Gesicht, wenn es staubt
  const sb=berg(T.kipp+.4,T.da,T.da+.6,T.da+1.15,t);if(sb>.01)for(const q of[1,-1]){const u=ort(-.2*q,1.0,.42);greif(H,q,u[0],u[1],u[2],sb)}
  // Tür: ruckt beim Drehen, zittert, kippt immer schneller und federt einmal nach
  const zi=berg(T.zit,T.zit+.35,T.kipp+.1,T.kipp+.3,t),fk=cl((t-T.kipp)/(T.da-T.kipp),0,1),u=t-T.da,fe=u>0?.075*Math.abs(Math.sin(u*9))*Math.exp(-u*5.5):0;if(t<T.da+1)WORLD.tuerStell(Math.pow(fk,2.6)-fe,zi*(Math.sin(t*43)+.6*Math.sin(t*27))+.5*berg(T.dreh-.08,T.dreh,T.dreh+.02,T.dreh+.16,t));
  ein(0,.35,()=>laut('tipp'));ein(1,T.rein-.12,()=>{laut('tipp');S.sag(1)});ein(2,T.rein+.3,()=>laut('tipp'));ein(3,T.dreh-.05,()=>laut('klopf'));
  ein(4,T.zit+.2,()=>{laut('heben');CHARS.staub(S.o.x,S.o.z+.1,.4,6,'holz',2);wolk(S.o.x,S.o.z+.1,3,2,.4)});ein(5,T.kipp+.05,()=>{laut('heben');const g=S.weg;A.gang={von:[m.x,m.z],nach:g,sek:.8,t:-.25,yaw:Math.atan2(S.o.x-g[0],S.o.z-.6-g[1])}});
  ein(6,T.da,()=>{laut('fall');for(const q of[-.4,0,.4])wolk(S.o.x+q,S.o.z+.1,5,.45,.35,1.9);wolk(S.o.x,S.o.z-1,8,.7,.6,1.2);CHARS.staub(S.o.x,S.o.z+.2,.4,9,'holz',.4)});ein(7,T.da+.35,()=>{S.sag(2);wolk(S.o.x,S.o.z+.4,6,.7,.5,1)})}

/* ---------- LIEFERUNG AM AUFTRAGSBRETT ----------
    Gebucht ist beim Tipp auf „Liefern“; das hier ist nur der Auftritt danach, sobald der Hof wieder zu sehen ist: Kiste hinstellen, Zettel abnehmen. */
 const LS=3.5;let LF=null,LW=null,KI=null;   // LF Auftritt, LW wartende Lieferung, KI abgestellte Kiste
 const zettelOrt=(L,i)=>{if(L<2)return[i%2?.525:-.525,1.36,.22];if(L===2)return[(i%3-1)*.8,1.44,.14];const W=[0,0,0,.82,.88,.94][L],y0=L===3?.72:.86,n=L+1,o=i<3?[i%3-1,1]:n===4?[0,0]:n===5?[i===3?-.5:.5,0]:[(i-3)%3-1,0];return[o[0]*W,y0+1.5*(o[1]?.735:L===4?.32:.3),.13]};
 const uiZu=()=>{const u=typeof UI!=='undefined'&&UI.state;return!!(u&&(u.win||u.dialog||u.popup||u.fishing||u.placing))};   // ein Fenster oder Gespräch verdeckt den Hof
 const lfFrei=()=>K&&inn().AV.H&&!SZ&&!BF&&!TRG&&!(GAME.queue&&GAME.queue.length)&&!GAME.tut()&&!I.wohnt()&&WORLD.area==='hof'&&I.AV.H.m.area==='hof'&&!innen(I.AV.H.m)&&!I.AV.anim&&!I.AV.res&&!I.AV.doRes&&!uiZu();
 async function liefern(slot,kid){if(LF||!lfFrei())return;const o=GAME.objects().find(q=>q.type==='brett');if(!o||o.state&&o.state!=='ok')return;const v=GAME.view(o.id)||{},a=(o.rot||0)*PI/2,c=Math.cos(a),s=Math.sin(a),P=(x,z)=>[o.x+x*c+z*s,o.z-x*s+z*c],n=zettelOrt(cl(v.stars||1,1,5),slot|0),k=kam();
  const q=n[0]>.05&&!kid?-1:1,st=P(n[0]-q*.66,n[2]+.8),zt=P(n[0],n[2]),S={q,z:[zt[0],n[1]+.24*(1),zt[1]],yb:a,n,phase:'hin',ziel:{x:st[0],z:st[1],yaw:0},g:0,t:0,t0:0,y:.01};
  const ks=kid&&GAME.kisten().find(k=>k.id===kid);if(ks){if(!await aufPalette(S,ks))return;S.t0=1.36}else{
  // Kiste neben der Figur, ein Stück vor dem Brett
  const kp=P(n[0]-q*1.24,n[2]+1.24);S.k=[kp[0],kp[1]];KI=null;weg_('kiste',0,1);LF=S;K.wach(200)}const ok=await CHARS.avatarGo('hof',st[0],st[1]);if(LF!==S)return;const m=I.AV.H.m;
  if(!ok||(GAME.queue||[]).length||Math.hypot(m.x-st[0],m.z-st[1])>.45){lfAus();return}
  S.ziel.x=m.x;S.ziel.z=m.z;S.ziel.yaw=Math.atan2(S.k[0]-m.x,S.k[1]-m.z);S.yz=Math.atan2(S.z[0]-m.x,S.z[2]-m.z);S.phase='arbeit';await CHARS.avatarDo('tun',LS-S.t0,{yaw:S.t0?S.yz:S.ziel.yaw});if(LF===S)lfAus()}
 // Testhof: erst die Kiste auf die Milchbank, dann ans Brett zum Zettel
 async function aufPalette(S,ks){const q=GAME.kistenOrt(ks.p);S.k=[q.x,q.z];S.y=q.y;S.kid=ks.id;S.w=ks.w;KI=null;weg_('kiste',0,1);LF=S;K.wach(200);const ok=await CHARS.avatarGo('hof',q.sx,q.sz);if(LF!==S)return false;const m=I.AV.H.m;
  if(!ok||(GAME.queue||[]).length||Math.hypot(m.x-q.sx,m.z-q.sz)>.6){lfAus();return false}
  S.ziel.x=m.x;S.ziel.z=m.z;S.ziel.yaw=S.yz=Math.atan2(q.x-m.x,q.z-m.z);S.phase='arbeit';await CHARS.avatarDo('tun',1.3,{yaw:S.ziel.yaw});if(LF!==S)return false;S.steht=1;S.trag=0;weg_('kiste',0,1);S.phase='hin';return true}
 // Schluss oder Abbruch: Hände leer; eine abgestellte Kiste bleibt noch kurz stehen, dann ist sie abgeholt
 function lfAus(){const S=LF;if(!S)return;LF=null;weg_('zettel');if(S.kid)weg_('kiste',0,1);else if(S.steht)KI={x:S.k[0],z:S.k[1],ry:S.kr,t:5};else S.trag?KI={mit:1,t:.25}:weg_('kiste',0,1);K.wach(200)}
 function lfPose(S,t,w,ov){t+=S.t0;const k=berg(.1,.62,.95,1.35,t)*(1-.85*cl(S.y/.75,0,1)),g=berg(1.55,1.95,2.15,2.5,t);knie(ov,k,w);ov[TP]+=(.55*k-.06*g)*w;ov[NP]+=(.1*k-.22*g+.3*berg(2.3,2.6,2.9,3.2,t))*w}
 const lfHalt=(H,f,h)=>{const y=H.m.yaw;return[H.m.x+Math.sin(y)*f,h,H.m.z+Math.cos(y)*f]};
 function lfFass(H,p,ry,w){const c=Math.cos(ry)*.27,s=-Math.sin(ry)*.27,rx=-Math.cos(H.m.yaw),rz=Math.sin(H.m.yaw),d=c*rx+s*rz>0?1:-1;greif(H,1,p[0]+c*d,p[1]+.17,p[2]+s*d,w);greif(H,-1,p[0]-c*d,p[1]+.17,p[2]-s*d,w)}
 function lfNach(S,H,dt){H.grp.updateMatrixWorld(true);S.g=Math.min(1,S.g+dt*5);const vo=lfHalt(H,.56,.74+.02*Math.sin(H.ph*2)*H.walkW);
  if(S.phase==='hin'){if(S.steht)return;S.trag=1;LIEBE.kiste(stell('kiste',0,vo[0],vo[1],vo[2],H.m.yaw,0,0,S.g),S.w);lfFass(H,vo,H.m.yaw,S.g);return}
  if(I.AV.anim!=='tun')return;const t=S.t=Math.min(H.actT+S.t0,LS),u=sst(.25,.85,t);if(t>(S.kid?1.35:1.25))H.m.tyaw=I.AV.faceYaw=t<2?S.yz:S.yb+S.q*1.15;
  if(!S.steht){const p=[mix(vo[0],S.k[0],u),mix(vo[1],S.y,u)+(S.kid?.16*Math.sin(u*PI):0),mix(vo[2],S.k[1],u)];S.kr=S.kid?gleich(H.m.yaw)*(1-u):H.m.yaw;stell('kiste',0,p[0],p[1],p[2],S.kr);lfFass(H,p,S.kr,1);if(t>=.86){S.steht=1;S.trag=0;laut('plop');wolke(S.k[0],S.y+.05,S.k[1],4,F.erd2,.05,.6,0,.5)}}
  else{if(!S.kid)stell('kiste',0,S.k[0],.01,S.k[1],S.kr);else weg_('kiste',0,1);const l=1-sst(.88,1.15,t);if(l>.01)lfFass(H,[S.k[0],S.y,S.k[1]],S.kr,l)}
  // Zettel: greifen, abnehmen, kurz ansehen, einstecken
  const g=sst(1.4,1.85,t);if(t>1.85){if(!S.ab){S.ab=1;laut('rupf');wolke(S.z[0],S.z[1],S.z[2],3,F.gold2,.04,.5,1,.5)}const a=sst(1.85,2.35,t),e=sst(2.9,3.25,t),y=H.m.yaw,r=S.q,b=lfHalt(H,.62,1.2),h=lfHalt(H,.12,.72),sx=-Math.cos(y)*.3*r,sz=Math.sin(y)*.3*r;const x=mix(mix(S.z[0],b[0],a),h[0]+sx,e),yy=mix(mix(S.z[1],b[1],a)+.1*Math.sin(a*PI),h[1],e),z=mix(mix(S.z[2],b[2],a),h[2]+sz,e);
    const sk=mix(mix(1,.62,a),.02,e);stell('zettel',0,x,yy,z,S.yb-S.q*.75*a,-.3*a,.1*Math.sin(t*9)*(1-a),sk);greif(H,S.q,x,yy,z,1-sst(3.2,3.45,t))}
  else if(g>.01)greif(H,S.q,S.z[0],S.z[1],S.z[2],g)}
 function lfUpdate(dt){if(LW){if(uiZu()){if(UI.state.win)LW.ende=uhr+40;if(uhr<LW.ende)LW.auf=Math.max(LW.auf,uhr+.3)}   /* Fenster zu, Gespräch zu Ende: dann erst */
   if(LW.auf<uhr){if(lfFrei()){const s=LW;LW=null;liefern(s.slot,s.kiste)}else if(LW.auf<uhr-1.2)LW=null}}
  if(LF){if((GAME.queue||[]).length||SZ||I.wohnt()||WORLD.area!=='hof')lfAus();else K.wach(80)}
  milchbank();holzkarre();
  if(KI){KI.t-=dt;const m=RQ.kiste0;if(!m||KI.t<=0||WORLD.area!=='hof'){KI=null;if(m)m.visible=false}else{const g=cl(KI.t/.25,0,1);if(!KI.mit){m.position.set(KI.x,.01,KI.z);if(KI.t<.25&&!KI.f){KI.f=1;laut('plop');wolke(KI.x,.2,KI.z,6,F.gold,.05,.8,1,.7)}}m.scale.setScalar(Math.max(.01,g))}}}
 /* Heinz' Schubkarre für das Holz, solange die Scheune kaputt ist (Bastian, 27.12.2026: „wo wird das Holz eigentlich gelagert wenn die Scheune noch kaputt ist lass dir für diese kurze Frequenz vor dem Bau der Scheune etwas einfallen“).
    Im Geisterholz steht sie neben dem Holzplatz, danach neben der Scheune. Man sieht jedes Scheit, das man wirklich hat. Kalle und Benno verbauen es, dann ist sie weg */
 // Jedes Holz sind knapp drei gespaltene Scheite: Ein Stapel ergibt acht, und genau die fliegen beim Hacken hinein (forst.js). Vorher flogen die Scheite in den Unterstand und danach ganze Stämme aus dem leeren Hackklotz (Jarvis, 28.12.2026)
 // Im Geisterholz stehen zwei Karren, an jedem Holzplatz eine: Die Plätze liegen 25 Meter auseinander
 const HK={n:0,w:null,L:[],je:[0,0]},scheite=n=>Math.round(n*8/3),KG=.55;
 function holzkarre(){const T=GAME.probe&&GAME.S&&GAME.S.tut?GAME.tut():null,o=T&&/^(wald|holz|heim|scheune)$/.test(T.schritt)&&GAME.objects().find(q=>q.id==='lager'),an=o&&o.state!=='ok'&&!GAME.kistenAn(),wa=WORLD.area==='wald';
  if(!an){if(HK.w){HK.w=null;HK.n=0;WORLD.sperre('holz');WORLD.sperre('holz2');weg_('karre',0,2);weg_('karrerad',0,2);weg_('karrholz',0,60)}HK.L=[];return}
  const n=Math.min(30,scheite(GAME.S.inv.holz||0));
  if(HK.w!==WORLD.area){HK.w=WORLD.area;HK.n=HK.v=n;HK.t=-9;HK.je=[n,0];const P=wa?['holz1','holz2'].map(id=>GAME.objects().find(q=>q.id===id)).filter(Boolean):null;HK.L=P?P.map(h=>{const s=h.stand&&h.stand[0]>h.x?-1:1;return{id:h.id,x:h.x-4.2*s,z:h.z+.5,ry:2.3*s}}):[{x:o.x-o.w/2-.75,z:o.z+o.d/2-1.1,ry:2.95}];
   ['holz','holz2'].forEach((k,i)=>HK.L[i]?WORLD.sperre(k,{a:HK.w,x:HK.L[i].x,z:HK.L[i].z,r:.95}):WORLD.sperre(k));weg_('karre',HK.L.length,2);weg_('karrerad',HK.L.length,2);weg_('karrholz',30,60)}
  if(n>HK.n){if(wa){const a=CHARS.avatarPos(),d=HK.L.map(k=>Math.hypot(a.x-k.x,a.z-k.z));HK.je[d[1]<d[0]?1:0]+=n-HK.n;HK.v=n}else{HK.v=HK.v0=HK.n;HK.t=uhr}HK.n=n;K.wach(1800)}else if(n<HK.n&&o.state!=='ruine')HK.n=n;
  if(!RB.karrholz)RB.karrholz=b=>FORST.scheit(b);
  HK.L.forEach((k,q)=>{stell('karre',q,k.x,0,k.z,k.ry);stell('karrerad',q,k.x+Math.sin(k.ry)*.74,.2,k.z+Math.cos(k.ry)*.74,k.ry);
   for(let i=0;i<30;i++){const f=wa?i<HK.je[q]?1:0:i>=HK.n?0:i<HK.v?1:cl((uhr-HK.t-.1-(i-HK.v0)*.13)/.6,0,1);if(f<=0){weg_('karrholz',q*30+i,q*30+i+1);continue}if(!wa&&f>=1&&i>=HK.v){HK.v=i+1;if(i%2)laut('plop')}const p=karrePlatz(k,i);stell('karrholz',q*30+i,p[0],p[1]+.75*(1-f*f),p[2],p[4],0,p[3],KG)}})}
 // Wo Scheit i in der Karre liegt: acht je Lage, abwechselnd mit der Rinde nach oben und unten. [x, y, z, gewendet, Winkel]
 function karrePlatz(k0,i){const{x,z,ry}=k0,s=Math.sin(ry),c=Math.cos(ry),e=Math.floor(i/8),r=i%8,k=r%4,j=r>>2,u=(k-1.5)*(.2-.012*e),v=(j-.5)*.42+((i*7)%5-2)*.012-.05,f=(k+e)%2;return[x+c*u+s*v,.55+e*.135+(f?-.012:.012),z-s*u+c*v,f?PI:0,ry+PI/2+((i*3)%5-2)*.025]}
 const karreHolz=id=>{const q=HK.w==='wald'?HK.L.findIndex(k=>k.id===id):-1;return q<0?null:{n:HK.je[q],g:KG,platz:i=>karrePlatz(HK.L[q],i)}};
 // Milchbank neben dem Brett: wird je Jahreszeit und Stufe des Brettes neu gebaut. kiste1 bis kiste6 sind die Plätze, kiste7 trägt der Nachbar. Fällt eine weg, rutscht die darüber nach
 const PH={},BM={m:null,key:''};let NB=null;
 function milchbank(){if(!GAME.admin&&!GAME.probe||!GAME.kistenOrt)return;const o=GAME.objects().find(q=>q.id==='brett');if(!o||o.state==='ruine'){if(BM.m&&BM.m.visible){BM.m.visible=false;weg_('kiste',1,14);weg_('kistes',1,8);weg_('karre',0,1);weg_('karrerad',0,1)}return}if(!GAME.kistenAn()&&!(GAME.probe&&GAME.S.tut&&o.state==='ok'))return;   // steht, sobald das Brett steht, auch in der Einführung; wird das Brett gerade ausgebaut, bleibt alles stehen
  const st=cl((GAME.view('brett')||{}).stars||1,1,5),key=K.SEA+st;if(BM.key!==key){BM.key=key;const b=new K.Bd();MILCHBANK.bau(b,{C,THREE,SEA:K.SEA},st);const g=b.geo();if(BM.m){WORLD.scene.remove(BM.m);BM.m.geometry.dispose()}const m=BM.m=new THREE.Mesh(g,K.W.mats.world);m.name='milchbank';m.castShadow=m.receiveShadow=true;m.raycast=()=>{};m.position.set(o.x+MILCHBANK.X,0,o.z+MILCHBANK.Z);m.updateMatrixWorld(true);WORLD.scene.add(m);WORLD.festDazu(m,'hof')}BM.m.visible=true;
  const L=GAME.kisten();for(let p=0;p<6;p++){const k=L.find(q=>q.p===p),da=k&&!(LW&&LW.kiste===k.id)&&!(LF&&LF.kid===k.id&&!LF.steht);if(!da){weg_('kiste',p+1,p+2);weg_('kistes',p+1,p+2);continue}
   const q=GAME.kistenOrt(p);let y=PH[k.id]??q.y;if(y>q.y+.004){y=Math.max(q.y,y-.035);K.wach(20);if(y<=q.y+.004)laut('plop')}else y=q.y;const sn=GAME.kisteSchnee(k);weg_(sn?'kiste':'kistes',p+1,p+2);PH[k.id]=y;stell(sn?'kistes':'kiste',p+1,q.x,y,q.z,[.06,-.05,-.09,.08,.05,-.07][p]);LIEBE.kiste(RQ[(sn?'kistes':'kiste')+(p+1)],k.w,sn)}
  if(NB&&--NB.f<0){NB=null;weg_('kiste',7,14);weg_('karre',0,1);weg_('karrerad',0,1)}}
 // Nachbar holt seine Kiste: einen Schritt vor, sich mit geradem Blick hinüberlehnen, zufassen, mit etwas Schwung vor den Bauch heben, kurz zur Spielfigur nicken, heimtragen.
 // Mehrere Kisten: Karre abstellen, eine nach der anderen aufladen, an die Griffe, losschieben. NB: t = Zeit seit der Ankunft an der Stelle (im Tempo der Figur), y = Höhe der Kiste
 function hebPose(t,w,ov,H){const fuss=(k,s)=>{ov[LLP]+=.36*k*s*w;ov[LRP]-=.3*k*s*w};if(!NB||NB.H!==H){const k=berg(.25,.75,.9,1.45,t);knie(ov,k,w);ov[TP]+=.5*k*w;ov[NP]+=.12*k*w;return}
  t=NB.t;if(NB.act==='bueck'){const a=berg(.05,.5,.72,1.25,t);knie(ov,a*.8,w);ov[TP]+=(.52*a+.08)*w;ov[NP]+=(.2*a+.3*berg(1.3,1.45,1.8,2,t))*w;return}if(NB.act==='laden'){const a=berg(.02,.42,.6,1,t);fuss(a,1);ov[TP]+=.4*a*w;ov[HY]-=.07*a*w;ov[NP]-=.08*a*w;return}if(NB.act==='parken'){const a=berg(0,.28,.45,.85,t);ov[TP]+=.2*a*w;ov[HY]-=.05*a*w;ov[NP]-=.1*a*w;return}
  const gu=(TAGE.KISTE[NB.id]||{}).guck||0;if(gu&&NB.g){const b=berg(1.75,2,2+gu-.2,2+gu,t);ov[NP]+=.42*b*w;ov[NY]+=.16*Math.sin(t*5)*b*w;if(t>2+gu)t-=gu;else if(t>1.65)t=1.65}
  const tief=cl((.82-NB.y)/.3,0,1),a=berg(.12,.62,.92,1.42,t),z=berg(.86,.98,1.02,1.24,t),r=berg(1.02,1.34,1.5,1.95,t);fuss(a,1);ov[TP]+=((.24+.2*tief)*a+.05*z-.14*r)*w;ov[HY]-=((.045+.055*tief)*a+.03*z)*w;ov[HZ]+=.05*a*w;ov[NP]+=(-.1*a+.28*berg(1.7,1.9,1.95,2.15,t)+.2*berg(2.1,2.25,2.3,2.5,t))*w}
 const eng=a=>Math.atan2(Math.sin(a),Math.cos(a)),gleich=a=>{a=eng(a);return a>PI/2?a-PI:a<-PI/2?a+PI:a};   // Kiste von vorn wie von hinten gleich
 // Schubkarre: an den Händen oder abgestellt. Gekippt wird um das Rad, die Kisten auf ihr machen alles mit
 const KW=new THREE.Vector3(),LAD=[[0,.2],[0,-.18]];
 function karre(A,H,dt,frei){const m=H.m,o=GAME.karreOrt(),n=NB,ab=A.steht;let x=o.x,z=o.z,ry=-PI/2;if(!ab){x=m.x+Math.sin(m.yaw)*1.12;z=m.z+Math.cos(m.yaw)*1.12;ry=m.yaw}
  if(n.kx==null||!ab){if(n.kx!=null)n.dreh=(n.dreh||0)+Math.hypot(x-n.kx,z-n.kz)/.2;n.kx=x;n.kz=z;n.ky=ry}else{const e=Math.min(1,dt*9);n.kx+=(x-n.kx)*e;n.kz+=(z-n.kz)*e;n.ky+=eng(ry-n.ky)*e}
  n.kipp=damp(n.kipp||0,ab||frei?0:.075,8,dt);const r=.012*Math.sin(H.ph*2)*H.walkW,g=stell('karre',0,n.kx,.74*n.kipp,n.kz,n.ky,n.kipp+r*.4,r);g.updateMatrixWorld(true);
  g.localToWorld(KW.set(0,.2,.74));const q=stell('karrerad',0,KW.x,.2,KW.z,n.ky,n.dreh||0);q.updateMatrixWorld(true);if(!ab)LIEBE.rad(H,q.position.x,q.position.z,n.ky,'hof');
  for(let i=0;i<4;i++){if(i>=A.drauf){weg_('kiste',10+i,11+i);continue}const p=LAD[i%2];g.localToWorld(KW.set(p[0],.49+(i>1?.3:0),p[1]));LIEBE.kiste(stell('kiste',10+i,KW.x,KW.y,KW.z,n.ky+[.03,-.04,-.05,.04][i],n.kipp),(A.lad||[])[i])}
  const w=!ab?1:n.act==='parken'?sst(.1,.45,n.t):0;if(w>0){H.grp.updateMatrixWorld(true);for(const s of[1,-1]){g.localToWorld(KW.set(-s*.33,.5,-1.02));greif(H,s,KW.x,KW.y,KW.z,w)}}}
 // act = kiste, parken oder laden, sobald er an der Stelle steht. Gibt true zurück, wenn es weitergeht (neues Ziel)
 function nachbar(id,H,dt,act){const A=GAME.abholer&&GAME.abholer();if(!A||A.id!==id||!H.grp.visible||H.m.area!=='hof'||A.ph==='deko'||A.ph==='hol')return false;const m=H.m,X=TAGE.KISTE[id]||{},gu=X.guck||0;
  if(!NB||NB.id!==id)NB={id,H,g:0,t:0,key:'',y:.5,x:0,z:0,act:''};NB.f=2;NB.act=act;K.wach(40);const key=act?act+A.ph.replace('hoch','komm')+A.drauf:'';if(key!==NB.key){NB.key=key;NB.t=0;if(act)NB.sagt=0}NB.t+=dt*(X.tempo||1);const t=NB.t,naeher=(x,z)=>{const e=Math.min(1,dt*5);m.x+=(x-m.x)*e;m.z+=(z-m.z)*e},du=()=>{const a=I.AV.H.m;return a.area==='hof'&&Math.hypot(a.x-m.x,a.z-m.z)<14?a:null};
  if(A.karre){const o=GAME.karreOrt();if(act==='parken')naeher(o.hx,o.hz);karre(A,H,dt,act==='parken'&&A.ph==='park');
   if(act==='parken'){if(A.ph==='park'&&t>.75){laut('plop');GAME.kistePark(id);return true}if(A.ph==='greif'){if(!NB.sagt){NB.sagt=1;const a=du();if(a&&GAME.kisteSagt(id))NB.sagt=2}if(t>(NB.sagt===2?2.6:.7)){GAME.kisteHeim(id);return true}}}}
  if(act==='kiste'&&A.ph==='komm'){const k=GAME.kisten().find(q=>q.id===A.kid);if(!k)return false;const p=k.p,q=GAME.kistenOrt(p);NB.x=q.x;NB.y=q.y;NB.z=q.z;NB.g=0;naeher(q.sx,q.sz);
   H.grp.updateMatrixWorld(true);lfFass(H,[q.x,q.y,q.z],0,sst(.4,.82,t));if(t<.9)return false;if(GAME.kisteSchnee(k))wolke(q.x,q.y+.35,q.z,12,F.milch,.045,.7,1,.7);NB.t0=t;laut('rupf');GAME.kisteHoch(id)}
  if(!A.oben){weg_('kiste',7,8);return false}
  H.grp.updateMatrixWorld(true);const vo=lfHalt(H,.54,.78+.02*Math.sin(H.ph*2)*H.walkW),hoch=A.ph==='hoch'&&!NB.g;let u=hoch?sst(0,.62,t-NB.t0):1,p=u<1?[mix(NB.x,vo[0],u),mix(NB.y,vo[1],u)+.13*Math.sin(u*PI),mix(NB.z,vo[2],u)]:vo,ry=gleich(m.yaw)*u;
  if(act==='laden'){const o=GAME.karreOrt();naeher(A.plan.x,o.lz);const i=A.drauf,v=sst(.08,.5,t),L=LAD[i%2],zx=o.x-L[1],zy=.49+(i>1?.3:0);p=[mix(vo[0],zx,v),mix(vo[1],zy,v)+.14*Math.sin(v*PI),mix(vo[2],o.z,v)];ry=mix(gleich(m.yaw),gleich(-PI/2),v);
   if(t>.55){laut('plop');weg_('kiste',7,8);GAME.kisteLad(id);return true}}
  // Etwas verloren (liebe.js): umdrehen, bücken, zurücklegen
  if(LIEBE.apfel(A,H,dt,p,act))return true;
  LIEBE.kiste(stell('kiste',7,p[0],p[1],p[2],ry),A.inh);const L_=A.ph==='fund'&&act==='bueck'?LIEBE.heben(A,t,p):null;if(L_){const h=L_[1],q=I.AV.H;greif(H,-1,p[0]-Math.cos(m.yaw)*-.24,p[1]+.1,p[2]-Math.sin(m.yaw)*.24,1);greif(H,1,L_[0][0],L_[0][1],L_[0][2],h);if(t>1)NB.sagt=NB.sagt||(GAME.fundSagt(id,LIEBE.heimSatz())?1:1);if(t>2){GAME.kisteWeiter(id);return true}return false}
  lfFass(H,p,ry,1);
  if(A.ph==='hoch'){const z=t-NB.t0;if(z>.7)NB.g=1;if(A.karre){if(z>.75+(A.drauf?0:gu)){GAME.kisteTrag(id);return true}return false}
   if(z>.7+gu){const a=du();if(a){if(!NB.sagt)NB.sagt=GAME.kisteSagt(id)?2:1;const c=WORLD.camera.position,d=Math.atan2(a.x-m.x,a.z-m.z);m.tyaw=NB.sagt===2?d+cl(eng(Math.atan2(c.x-m.x,c.z-m.z)-d),-1.2,1.2):d}}   // wer spricht, zeigt auch dem Spieler sein Gesicht
   if(z>(A.eil?1:1.75)+gu+(NB.sagt===2?1.6:0)){GAME.kisteHeim(id);return true}}
  return false}
 CORE.on('geliefert',e=>{LW={slot:e.slot,kiste:e.kiste,auf:uhr+.12,ende:uhr+40}});

/* ---------- BACKHAUS (am 24.12.2026 abgenommen, in allen Versionen) ----------
    Backen: Teig rühren, Schüssel auf die Ofenbank, mit dem Brotschieber in den Ofen, Mehl von den Händen klatschen.
    Herausholen: das Fertige mit dem Schieber von der Ofenbank nehmen, daran riechen, in den Korb. Was im Ofen liegt, sieht man die ganze Backzeit (ofenBild). */
 // Rezept → [Form, wie viele höchstens zu sehen sind, Größe, Zwischenstufen beim Backen, was in der Schüssel ist (leer = Teig)]
 const BKR={brot:['laib',2,.8,'RH'],pumpernickel:['pumper',1,1,'RH'],stuten:['stuten',2,.85,'RH'],apfelkuchen:['kuchen',1,1,'R'],butterkuchen:['blech',1,.95,'R'],marmelade:['topfM',1,1,'','M'],rotegruetze:['topfG',1,1,'','G'],apfelmus:['topfA',1,1,'','A'],bratkartoffeln:['pfanneB',1,1.05,'','K'],pickert:['pfanneP',1,1.05,'','K'],struwen:['pfanneS',1,1.05,''],fruehstueck:['pfanneF',1,1.05,'','K'],raeucherfisch:['fisch',1,1,'','K'],brotzeit:['brett',1,1,'','K'],kaffeetafel:['kaffee',1,1,'',''],festtafel:['fest',1,1,'','K']};
 const BKS={};for(const k in BKR){BKS[BKR[k][0]]=1;for(const e of BKR[k][3])BKS[BKR[k][0]+e]=1}
 const bkForm=(r,p)=>{const F=BKR[r]||BKR.brot;return F[0]+(p>=.8||!F[3]?'':p>=.42&&F[3].length>1?'H':p>=.6?'':'R')};
 let BF=null,BK=null;   // BF Auftritt am Ofen, BK Korb, den die Figur danach noch in der Hand hat
 const OF={o:null,v:null,t:0,d:0,B:null},MUND=[-.92,1.93],BANK=2.24,SCHR=.42;   // Ofenmund im Maß des Backhauses; Fertiges liegt vorn auf der Ofenbank (unter dem Vordach sähe man es sonst nicht); von schräg links wird geschoben
 const ofenRahmen=o=>{const a=(o.rot|0)*PI/2,c=Math.cos(a),s=Math.sin(a);return{a,yb:a+PI-SCHR,P:(x,z)=>[o.x+x*c+z*s,o.z-x*s+z*c]}};
 const bkZahl=(r,o)=>{const T=DATA.types.ofen,R=DATA.recipes[r]||DATA.recipes.brot,v=GAME.view(o.id)||{};return Math.max(1,Math.min((BKR[r]||BKR.brot)[1],R.out+(T.add[(v.stars||1)-1]||0)))};
 // Platz i von n auf dem Schieber und im Ofen (quer zur Schieberichtung)
 const quer=(i,n)=>n<2?0:(i?1:-1)*.135;
 function back(o,j){bfAus();if(!K||!inn().AV.H||o.area!==WORLD.area)return null;const r=j.kind==='backen'?j.rec:(GAME.view(o.id)||{}).recipe;if(!r)return null;
  const hol=j.kind!=='backen',B=ofenRahmen(o),M=B.P(MUND[0],hol?BANK:MUND[1]),u=[Math.sin(B.yb),Math.cos(B.yb)],q=[-u[1],u[0]],D=hol?1.42:1.74;
  BF={o,j,r,B,M,F:BKR[r]||BKR.brot,n:bkZahl(r,o),art:j.kind,phase:'hin',t:0,g:0};BK=null;return[M[0]-u[0]*D-q[0]*.27,M[1]-u[1]*D-q[1]*.27]}
 // Am Ofen angekommen. Steht dort etwas im Weg, bückt sich die Figur nur kurz
 function bfStart(j){const S=BF,m=I.AV.H.m,dx=S.M[0]-m.x,dz=S.M[1]-m.z,d=Math.hypot(dx,dz);if(d<(S.art==='backen'?1.4:1.1)||d>2.15||Math.abs(wi(Math.atan2(dx,dz)-S.B.yb))>.75){bfAus();return true}
  S.x=m.x;S.z=m.z;S.D=Math.sqrt(Math.max(.5,d*d-.0729));S.yb=Math.atan2(dx,dz)+Math.asin(.27/d);const k=kam(),ky=Math.atan2(k[0],k[1]);S.by=ky+(wi(S.yb-ky)<0?-1:1)*.95;
  S.q=-Math.cos(S.by)*k[0]+Math.sin(S.by)*k[1]<0?-1:1;S.y0=S.art==='backen'?S.by:S.yb;S.sek=j.sec=S.art==='backen'?4.7:4.2;j.anim='tun';S.phase='arbeit';S.t=0;S.da=0;K.wach(80);return true}
 function bfAus(){const S=BF;if(!S)return;BF=null;OF.t=0;for(const k in RQ)if(RQ[k].isMesh&&(k==='schuessel0'||k.startsWith('teig')||k==='loeffel0'||RQ[k].back))RQ[k].visible=false;
  if(S.art==='holen'&&S.phase==='arbeit'&&S.trag)BK={S,g:1};else weg_('korb');K.wach(200)}
 // Punkt r nach rechts und f nach vorn, von der Figur aus in Blickrichtung y
 const vf=(S,y,r,f)=>[S.x-Math.cos(y)*r+Math.sin(y)*f,S.z+Math.sin(y)*r+Math.cos(y)*f];
 const ware=(n,i,x,y,z,ry,rx,rz,s)=>{const m=stell(n,i,x,y,z,ry,rx,rz,s);m.back=1;return m};
 const dampf=(S,x,y,z,dt,k=9)=>{if(Math.random()<dt*k)I.kruemel(x+rr(-.12,.12),y,z+rr(-.08,.08),rr(-.08,.08),rr(.45,.8),rr(-.08,.08),rr(.07,.12),F.rauch,rr(.8,1.2),1)};
 function bfPose(S,t,w,ov){let b=0,v=0,h=0;
  if(S.art==='backen'){const r=berg(.1,.35,1.7,1.9,t),c=Math.sin((t-.35)*TAU*1.9);b=berg(1.72,2.02,2.12,2.4,t);v=berg(2.78,3.12,3.26,3.6,t);h=berg(2.1,2.3,3.55,3.75,t);const k=berg(3.75,3.95,4.4,4.65,t);
   ov[TP]+=(.08*r+.05*k)*w;ov[NP]+=(.2*r-.06*k)*w;ov[TR]+=.045*c*r*w;ov[HY]+=.012*Math.abs(c)*r*w;ov[NR]+=.05*c*r*w}
  else{h=berg(.05,.25,1.6,1.85,t);v=berg(.28,.62,.78,1.15,t);const a=berg(2.6,2.85,3.05,3.25,t),k=berg(3.2,3.45,3.52,3.75,t),z=berg(3.62,3.85,3.95,4.2,t),x=S.F[3].length>1?berg(1.95,2.05,2.45,2.55,t):0;   // riechen, ablegen, Korb nehmen, von Hand zu Hand
   ov[NP]-=.24*a*w;ov[HY]+=.035*a*w;ov[TP]+=(.62*k+.3*z-.06*a)*w;ov[HY]-=.09*k*w;ov[LLP]+=.14*k*w;ov[LRP]-=.12*k*w;ov[TR]+=.07*Math.sin((t-1.95)*PI/.17)*x*w;ov[NP]+=.1*x*w}
  ov[TP]+=(.4*b+.08*h+.24*v)*w;ov[HZ]+=(.1*b+.2*v)*w;ov[NP]-=(.1*b+.2*v+.05*h)*w;ov[LLP]+=(.3*b+.42*v)*w;ov[LRP]-=(.22*b+.34*v)*w;ov[LLA]+=.08*(b+v)*w;ov[TY]-=.42*h*w;ov[NY]+=.36*h*w}
 // Schieber: Blatt im Abstand f vor der Figur; beide Hände bleiben am Stiel
 function schieb(S,H,f,y,g,w){const p=vf(S,S.yb,.27,f),m=stell('schieber',0,p[0],y,p[1],S.yb,0,0,g);m.ofen=1;S.sch=g>.01;if(w>.01){const a=vf(S,S.yb,.27,f-1),b=vf(S,S.yb,.27,f-.7);greif(H,1,a[0],y,a[1],w);greif(H,-1,b[0],y,b[1],w)}return p}
 const aufS=(S,p,i,y)=>{const q=quer(i,S.n);return[p[0]-Math.cos(S.yb)*q,y,p[1]+Math.sin(S.yb)*q]};
 const ladeRy=S=>S.yb+(S.F[1]>1?PI/2:0);
 function bfNach(H,dt){if(BK&&!BF){BK.g-=dt*1.6;const g=Math.min(1,BK.g*1.6);if(g<=.02){weg_('korb');for(const k in RQ)if(RQ[k].back)RQ[k].visible=false;BK=null;return}haengen(H,'korb',BK.S.q,g);bkKorb(BK.S,g);return}
  const S=BF,m=H.m;if(!S)return;
  if(S.phase==='hin'){if(S.art==='holen'){S.g=Math.min(1,S.g+dt*4);haengen(H,'korb',1,S.g)}return}
  if(I.AV.anim!=='tun')return;S.t=Math.max(S.t,Math.min(H.actT,S.sek));(S.art==='backen'?bfBacken:bfHolen)(S,H,S.t,dt,m)}
 function bfBacken(S,H,t,dt,m){m.tyaw=I.AV.faceYaw=t<1.62||t>3.62?S.by:S.yb;const y=m.yaw,f=S.F,form=bkForm(S.r,0);
  // Schüssel: vor dem Bauch, dann auf die Ofenbank
  const h=vf(S,y,-.03,.5),bk=S.B.P(-1.55,2.33),e=sst(1.74,2.08,t),gs=sst(0,.18,t)*(1-sst(4.35,4.6,t)),bx=mix(h[0],bk[0],e),by=mix(.56,.83,e)+.1*Math.sin(e*PI),bz=mix(h[1],bk[1],e);
  stell('schuessel',0,bx,by,bz,0,0,0,gs);const an=(t-.35)*TAU*1.9,rl=berg(.3,.45,1.55,1.7,t),rest=1-.94*sst(2.3,2.3+.2*S.n,t),tg=stell('teig'+(f[4]||''),0,bx,by+.1,bz,an*.35*(t<1.7?1:0),.08*Math.cos(an)*rl,.08*Math.sin(an)*rl,gs*rest);tg.scale.y*=1+.14*Math.sin(an*2)*rl;
  {const ca=Math.cos(an),sa=Math.sin(an),z=[bx+.1*ca*rl,by+.1,bz+.1*sa*rl],l=1-rl,ob=[bx+.15*ca*rl+.17*l,by+.46-.05*l,bz+.13*sa*rl-.06*l],q=stell('loeffel',0,ob[0],ob[1],ob[2],0,0,0,gs*(t<1.72?1:1-sst(2.15,2.35,t)));_v.set(z[0]-ob[0],z[1]-ob[1],z[2]-ob[2]).normalize();q.quaternion.setFromUnitVectors(_u,_v);
   greif(H,1,ob[0],ob[1]+.02,ob[2],berg(.12,.32,1.55,1.72,t))}
  const li=[bx+Math.cos(y)*.25,bz-Math.sin(y)*.25],re=[bx-Math.cos(y)*.25,bz+Math.sin(y)*.25];greif(H,-1,li[0],by+.14,li[1],berg(.02,.18,2.1,2.3,t));greif(H,1,re[0],by+.14,re[1],berg(1.62,1.76,2.1,2.3,t));
  if(rl>.5){if(Math.random()<dt*7)I.kruemel(bx+rr(-.15,.15),by+.2,bz+rr(-.12,.12),rr(-.25,.25),rr(.3,.6),rr(-.2,.2),rr(.03,.055),f[4]?F.gold2:F.milch,.6,1);if(S.rn!==Math.floor(an/TAU)){S.rn=Math.floor(an/TAU);laut('tipp')}}
  if(e>=1&&!S.k1){S.k1=1;laut('klopf')}
  // Schieber: aufnehmen, hineinschieben, mit einem Ruck wieder heraus
  const D=S.D,ab=3.22,fk=t<ab?mix(.98,D,sst(2.76,3.12,t)):t<3.36?mix(D,D-.26,sst(ab,3.36,t)):mix(D-.26,.92,sst(3.36,3.62,t)),sy=mix(.94,.865,sst(2.8,3.05,t)-sst(3.4,3.6,t)),g=sst(2.02,2.2,t)*(1-sst(3.62,3.8,t)),p=schieb(S,H,fk,sy,g,berg(2.08,2.24,3.6,3.74,t)),ziel=vf(S,S.yb,.27,D);
  for(let i=0;i<S.n;i++){const u=sst(2.24+i*.17,2.52+i*.17,t);if(u<=0){weg_(form,i,i+1);continue}const a=t<ab?aufS(S,p,i,sy+.004):aufS(S,ziel,i,mix(.869,.85,sst(ab,ab+.1,t)));ware(form,i,mix(bx,a[0],u),mix(by+.1,a[1],u)+.3*Math.sin(u*PI),mix(bz,a[2],u),ladeRy(S),0,0,f[2]*mix(.4,1,u));if(u>=1&&S.da<=i){S.da=i+1;laut('plop')}}
  if(t>3.02&&!S.f){S.f=1;laut('klopf');for(let i=0;i<9;i++)I.kruemel(ziel[0]+rr(-.3,.3),rr(.95,1.25),ziel[1]+.05,Math.sin(S.B.a)*rr(.2,.9)+rr(-.4,.4),rr(.8,1.9),Math.cos(S.B.a)*rr(.2,.9)+rr(-.3,.3),rr(.018,.032),i%2?GLUT:F.gold,rr(.4,.7),0);wolke(ziel[0],1.35,ziel[1],4,F.rauch,.12,.5,1,1.1)}
  // Mehl von den Händen klatschen
  const c=berg(3.72,3.86,4.42,4.62,t);if(c>.01){const s=Math.abs(Math.cos((t-3.98)*PI/.26)),o=.045+.17*(1-(1-s)*(1-s)),z=t>3.98-.13&&t<4.24+.13?1-(s>.999?0:0):0,d=z?.045+.17*Math.abs(Math.sin((t-3.98)*PI/.26)):.215;for(const q of[1,-1]){const a=vf(S,y,q*d,.46);greif(H,q,a[0],.93,a[1],c)}
   for(let i=0;i<2;i++)if(t>3.98+i*.26&&S.kl!==i+1&&(S.kl||0)<i+1){S.kl=i+1;laut('klopf');const a=vf(S,y,0,.5);wolke(a[0],.95,a[1],f[4]?3:7,f[4]?F.stroh:F.milch,f[4]?.03:.05,.75,1,.75)}}}
 function bfHolen(S,H,t,dt,m){m.tyaw=I.AV.faceYaw=t<1.55?S.yb:S.by;const y=m.yaw,form=bkForm(S.r,1),kb=vf(S,S.by,S.q*.42,.46),heiss=S.F[3].length>1;
  tragAb(S,H,'korb',[kb[0],kb[1]],0,S.by+.5,berg(0,.24,3.66,4.1,t),t<2?1:S.q);const korb=rq('korb');
  const D=S.D,fk=t<.78?mix(1,D,sst(.26,.62,t)):mix(D,.96,sst(.78,1.16,t)),sy=mix(.94,.835,sst(.26,.5,t)-sst(.8,1.05,t)),g=sst(.05,.22,t)*(1-sst(1.66,1.84,t)),p=schieb(S,H,fk,sy,g,berg(.1,.24,1.62,1.76,t)),ziel=vf(S,S.yb,.27,D);
  if(t>.6&&!S.f){S.f=1;laut('klopf');wolke(ziel[0],1.35,ziel[1],5,F.rauch,.12,.5,1,1.1)}
  for(let i=0;i<S.n;i++){const a=t<.72?aufS(S,ziel,i,.85):aufS(S,p,i,sy+.012),ry=ladeRy(S);let x=a[0],yy=a[1],z=a[2],r=ry,s=S.F[2];const kp=bkPlatz(S,korb,i);
   if(i){const u=sst(1.24,1.56,t);x=mix(x,kp[0],u);yy=mix(yy,kp[1],u)+.42*Math.sin(u*PI);z=mix(z,kp[2],u);if(u>=1&&S.da<1){S.da=1;laut('plop')}}
   else if(t>1.5){const u=sst(1.5,1.84,t),v=(t-1.95)/.17,wurf=heiss&&t>1.95&&t<2.46,n=Math.min(2,Math.floor(v)),sd=wurf?mix(n%2?-1:1,n%2?1:-1,v-n)*.2:t<=1.95&&heiss?.2*sst(1.8,1.95,t):heiss?-.2*(1-sst(2.46,2.6,t)):0,riech=berg(2.55,2.85,3.05,3.25,t),h=vf(S,y,heiss?sd:0,.52),hy=.92+(wurf?.2*Math.sin((v-n)*PI):0)+.2*riech,e=sst(3.2,3.5,t);
    S.hot=wurf?n:-1;x=mix(mix(x,h[0],u),kp[0],e);yy=mix(mix(yy,hy,u)+.16*Math.sin(u*PI),kp[1],e)+.22*Math.sin(e*PI);z=mix(mix(z,h[1],u),kp[2],e);r=ry+wi(y+(S.F[1]>1?0:0)-ry)*u;
    // Hände: beide darunter, beim heißen Brot abwechselnd
    const hw=berg(1.66,1.84,3.5,3.62,t);for(const q of[1,-1]){const nur=heiss&&t>1.84&&t<2.56,c=vf(S,y,nur?q*.2:sd+q*.2,.5),da=!nur||Math.abs(sd-q*.2)<.16;greif(H,q,e>0?mix(c[0],kp[0]+(-Math.cos(y))*q*.16,e):c[0],e>0?yy+.05:nur?(da?Math.min(yy,.95):.86):yy-.0,e>0?mix(c[1],kp[2]+Math.sin(y)*q*.16,e):c[1],hw)}
    if(wurf&&S.wn!==n){S.wn=n;laut('tipp')}if(t>2.8&&!S.h){S.h=1;herz(x,2.45,z,3)}if(e>=1&&S.da<S.n){S.da=S.n;laut('plop')}}
   ware(form,i,x,yy,z,r,0,0,s*(t>3.2&&!i||i&&t>1.24?mix(1,.82,i?sst(1.24,1.56,t):sst(3.2,3.5,t)):1));if(t>.78&&t<3.4)dampf(S,x,yy+.2,z,dt,7)}
  S.trag=t>3.4}
 const GLUT=new THREE.Color('#ff8a30');
 const bkPlatz=(S,k,i)=>korbOrt(k,S.n<2?0:(i?1:-1)*.07,S.F[0]==='laib'||S.F[0]==='stuten'?.16+(i?0:.05):.21,S.n<2?0:(i?1:-1)*.06);
 function bkKorb(S,g){const k=rq('korb'),f=bkForm(S.r,1);for(let i=0;i<S.n;i++){const p=bkPlatz(S,k,i);ware(f,i,p[0],p[1],p[2],k.rotation.y-.5+(S.F[1]>1?0:0),0,0,S.F[2]*.82*g)}}
 // Was im Ofen liegt, und der Schieber an der Wand
 function ofenBild(dt){if((OF.t-=dt)<=0){OF.t=.4;const o=GAME.objects().find(q=>q.type==='ofen');OF.o=o&&(!o.state||o.state==='ok')?o:null;OF.v=OF.o?GAME.view(o.id)||{}:null;OF.B=OF.o?ofenRahmen(o):null}
  const o=OF.o,hof=WORLD.area==='hof'&&!(typeof UI!=='undefined'&&UI.state&&(UI.state.placing||UI.state.edit)),ar=BF&&BF.phase==='arbeit',v=OF.v;
  if(!o||!hof){if(OF.an){OF.an=0;for(const k in RQ)if(RQ[k].ofen)RQ[k].visible=false}return}OF.an=1;
  if(!(ar&&BF.sch)){const p=OF.B.P(-2.02,1.86),m=stell('schieber',0,p[0],1.72,p[1],OF.B.a,-(PI/2+.1),0,1);m.ofen=1}
  const r=!ar&&(v.busy||v.ready)?v.recipe:null,fo=r?bkForm(r,v.ready?1:v.progress||0):'',n=r?bkZahl(r,o):0;
  if(OF.f!==fo+n){for(const k in RQ)if(RQ[k].ofen&&k!=='schieber0')RQ[k].visible=false;OF.f=fo+n}
  if(r){const S={yb:OF.B.yb,n,F:BKR[r]||BKR.brot},M=OF.B.P(MUND[0],v.ready?BANK:MUND[1]);for(let i=0;i<n;i++){const a=aufS(S,M,i,.85),m=stell(fo,'o'+i,a[0],a[1],a[2],ladeRy(S),0,0,S.F[2]);m.ofen=1}
   if(v.ready&&(OF.d-=dt)<=0){OF.d=.28;I.kruemel(M[0]+rr(-.2,.2),1.02,M[1]+.08,rr(-.05,.05),rr(.4,.65),rr(-.05,.05),rr(.08,.13),F.rauch,1.5,1)}}}
 function bfUpdate(dt){const S=BF;if(S){if(!da(S.j)&&(S.phase!=='arbeit'||S.j.booked||S.j.cancel||I.AV.anim!=='tun')||S.phase==='arbeit'&&I.AV.anim!=='tun'&&(S.t>.3||S.j.booked)||I.wohnt()||WORLD.area!=='hof')bfAus();else K.wach(80)}ofenBild(dt)}

 /* ---------- JEDES BILD ---------- */
 const hundP={x:0,z:0,area:'hof',moving:false,v:0};
 // Der Hund geht nicht mit ins Gehege, er wartet am Tor
 function hund(m){const P=innen(m),R=P&&rahmen(P);if(!R)return m;hundP.area=m.area;hundP.x=R.vor[0]+R.ax*.7-R.az*.9;hundP.z=R.vor[1]+R.az*.7+R.ax*.9;return hundP}
 function update(dt,area){uhr+=dt;if(!K||!inn().AV.H)return;bfUpdate(dt);FUTTER.update(dt);FISCHEREI.update(dt);TEICH.update(dt);RAST.update(dt);MUEHLE.update(dt);HOFK.update(dt);HEINZ.update(dt,area);lfUpdate(dt);const m=I.AV.H.m,P=innen(m),L=I.PENS;for(let i=0;i<L.length;i++){const q=L[i];if(!q.info)continue;if(q===P){const g=q.info.gast||(q.info.gast=[0,0,.5]);g[0]=m.x;g[1]=m.z}else if(q.info.gast){q.info.gast=null;for(const a of q.A)a.blick=null}}
  const S=SZ;if(S){if(!da(S.j)&&(S.phase!=='hin'||S.j.state==='done'||S.j.cancel)||S.P.hidden||L.indexOf(S.P)<0||S.P.asleep&&S.phase==='hin'){if(S.phase==='rein'&&I.AV.res)CHARS.halt();EX=null;aus()}
   else if(S.phase==='arbeit'&&I.AV.anim!=='tun'&&S.t>S.sek*.5&&S.j.booked)aus();
   else if(S.warte){const a=S.tierA;if(!a||a.halt&&a.halt.da||uhr-S.uh>9){if(a&&a.halt&&!a.halt.da){a.halt.da=true}m.tyaw=S.ziel.yaw;const r=S.warte;S.warte=null;r()}else m.tyaw=Math.atan2(a.x-m.x,a.z-m.z)}}
  // Tor
  {const J=P&&!SZ&&I.AV.anim!=='tun'?P.info:SZ&&SZ.phase!=='arbeit'?SZ.P.info:null;if(J&&J.tor&&(P&&!SZ||Math.hypot(m.x-J.tor[0],m.z-J.tor[1])<(SZ.phase==='rein'?2.6:9)))J.torFrei=uhr+.3}   // Tiere machen das Tor frei
  let soll=null;if(P&&!SZ)soll=P;else if(SZ&&SZ.phase==='rein')soll=SZ.P;else if(TRG&&TRG.S.P.info)soll=TRG.S.P;
  if(soll){const R=rahmen(soll);if(R&&Math.hypot(m.x-R.tor[0],m.z-R.tor[1])<(P?2.4:1.5)){const T=torNimm(soll);if(T)T.fig=.12}}
  if(TOR){TOR.fig=(TOR.fig||0)-dt;TOR.einz=(TOR.einz||0)-dt;TOR.soll=TOR.fig>0||TOR.einz>0?1:0;if(TOR.soll)TOR.warte=0;else if(TOR.v>.05&&(TOR.warte=(TOR.warte||0)+dt)<7){const P=TOR.P,R=P.info&&rahmen(P);if(R&&P.kind!=='hen'){const x=R.tor[0]-R.ax*.75,z=R.tor[1]-R.az*.75,Q=I.KO[P.kind],S=I.kapS(P.kind);for(let i=0;i<P.n;i++){const a=P.A[i];if(!a)continue;const s=Math.sin(a.yaw)*S,c=Math.cos(a.yaw)*S;if(I.segD(x,z,a.x+s*Q.h,a.z+c*Q.h,a.x+s*Q.v,a.z+c*Q.v)<.85+Q.R*S){TOR.soll=1;P.info.torFrei=uhr+.3;break}}}}K.dtor=D[TOR.P.kind==='pigT'?'torF':'tor'];torLauf(dt)}
  // Fertig oder untätig im Gehege: durchs Tor hinaus
  if(P&&!SZ&&!I.AV.anim&&!I.AV.res&&!I.AV.doRes&&!m.moving&&!I.wohnt()){const v=rahmen(P).vor;I.moverGo(m,v[0]+rahmen(P).ax*.5,v[1]+rahmen(P).az*.5,false)}
  if(LOCH>0&&RQ.loch0){LOCH-=dt;RQ.loch0.scale.setScalar(Math.max(.01,Math.min(1,LOCH)));if(LOCH<=0)RQ.loch0.visible=false}
  // Räucherkammer raucht leise
  if((T0-=dt)<=0){T0=.55;for(const q of L){if(q.kind!=='pigB'||q.area!==area||q.hidden||!q.info||q.o.state&&q.o.state!=='ok')continue;const k=kammer(q);if(!k||Math.random()<.35)continue;const p=kOrt(k,.26,-.16);I.kruemel(p[0],KB.h+.9,p[1],rr(-.05,.15),rr(.35,.55),rr(-.05,.05),rr(.1,.16),F.rauch,2.2,1)}}
  herzen(dt)}
 const farbe=h=>FB_[h]||(FB_[h]=new THREE.Color(h)),FB_={};
 // Hausrezept: Kuchen in der Form, belegt mit dem, was drin ist (rezept.js). col = Farben der drei Zutaten, f = Füllung
 function kuchenForm(rec,n,col,f,schwarz){const mach=roh=>b=>{const t=roh?TEIG:schwarz?[.36,.22,.12]:[.8,.53,.26],q=roh?.9:1;b.cyl(.255,.22,.075,C.sn,0,0,0,24,[.66,.7,.76]);b.cyl(.238,.238,.02,C.wh,0,.068,0,24,t);b.cyl(.205,.205,.016,C.wh,0,.08,0,22,f.map(v=>v*(schwarz&&!roh?.45:q)));
   for(let i=0;i<22;i++){const a=i/22*TAU;b.orb(.034,C.wh,Math.cos(a)*.226,.086,Math.sin(a)*.226,1,.62,1,t.map(v=>v*(i%2?1:1.1)),8)}
   const P=[];for(let i=0;i<9;i++)P.push([.146,i/9*TAU,i%2]);for(let i=0;i<4;i++)P.push([.06,i/4*TAU+.3,i%2?0:2]);P.forEach(([r,a,k],i)=>{const[c0,g]=col[k%col.length],x=Math.cos(a)*r,z=Math.sin(a)*r,y=.094+(schwarz?-.008*(i%3):0),c=c0.map(v=>v*(schwarz&&!roh?.5:1)*(.94+.1*(i%3)));
    if(g==='w')b.boxC(.062,.036,.05,C.wh,x,y+.012,z,.12*(i%3-1),a*2.3,.1*(i%2),c,.008);else if(g==='s'){b.cylC(.043,.043,.013,C.wh,x,y+.008,z,.22*Math.sin(a),0,-.22*Math.cos(a),14,c);b.cylC(.022,.022,.015,C.wh,x,y+.0095,z,.22*Math.sin(a),0,-.22*Math.cos(a),10,c.map(v=>Math.min(1.1,v*1.18)))}
    else if(g==='r')b.g(new THREE.TorusGeometry(.031,.0095,6,16),C.wh,x,y+.01,z,PI/2+.15*(i%3-1),0,0,1,1,1,c);else if(g==='b'){for(let q=0;q<3;q++)b.orb(.024,C.wh,x+Math.cos(q*2.1+a)*.018,y+.012,z+Math.sin(q*2.1+a)*.018,1.1,.7,1.1,c.map(v=>v*(.85+.15*q)),7)}
    else if(g==='h'){b.orb(.036,C.wh,x,y+.008,z,1,.62,1,c,10);b.orb(.021,C.wh,x,y+.028,z,1,.9,1,c.map(v=>v*1.03),9)}else{b.orb(.032,C.wh,x,y+.014,z,1,.9,1,c,11);if(c0[0]>.8&&c0[1]<.3)b.cylC(.004,.004,.035,C.lf,x+.006,y+.05,z,0,0,-.3,5,1)}})};
  for(const k of['_'+n,'_'+n+'R'])delete RQ[k];RB[n]=mach(false);RB[n+'R']=mach(true);BKS[n]=BKS[n+'R']=1;BKR[rec]=[n,1,1,'R']}
 return{haustuer,karreHolz,get anTuer(){return HT},kuchenForm,latten:b=>RB.latten(b),_k:()=>({get K(){return K},I:inn(),RB,RQ,GH,F,farbe,rq,stell,weg_,greif,hand,haengen,vor,wolke,kam,verdeckt,gesperrt,platzAn,tierFrei}),back,get backen(){return BF},KAMMER,legenest,welt,zeig,vorschau,weg,schritt,zuFuss:()=>!!(SZ&&SZ.phase==='rein'),innen,plan,rein,dreh,pose,nach,tier,einzug,hund,update,aus,herz,get szene(){return SZ},hebPose,nachbar,get liefer(){return LF},get wartet(){return!!(LW||LF)},_rq:RQ,_innen:()=>({SZ,TRG,TOR,SR,PFV,pfad,gesperrt}),rahmen}})();
