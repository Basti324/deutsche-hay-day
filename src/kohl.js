/* KOHL: Grünkohl. Fester Strunk, darauf ein dichter Schopf aus krausen, gebogenen Blättern; unten hängen die alten Blätter.
   Drei Stufen (0 jung, 1 halb, 2 reif), vier Jahreszeiten (im Winter Reif auf den Blatträndern, denn Grünkohl ist Wintergemüse).
   Die reife Pflanze besteht aus wenigen Blattformen, darum kann ernte.js jedes Blatt einzeln an seiner Stelle abschneiden (LISTE).
   world.js holt sich die Netze (geo) und tauscht sie beim Wechsel der Jahreszeit (jahr), ernte.js nimmt teil(). */
const KOHL=(()=>{
 const PI=Math.PI,GA=2.39996,cl=(v,a,b)=>v<a?a:v>b?b:v,mix=(a,b,t)=>a+(b-a)*t,mix3=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t));
 // innen = Blattfläche, rand = krauser Rand, rippe = Mittelrippe, alt = hängende alte Blätter, herz = junge Blätter in der Mitte, reif = Anteil Raureif
 const FARBE={
  fruehling:{innen:[.09,.31,.10],rand:[.25,.56,.22],rippe:[.62,.86,.42],alt:[.30,.46,.12],herz:[.40,.74,.28],holz:[.52,.60,.30],reif:0},
  sommer:{innen:[.035,.175,.095],rand:[.13,.39,.215],rippe:[.52,.76,.46],alt:[.26,.40,.13],herz:[.30,.62,.31],holz:[.48,.55,.31],reif:0},
  herbst:{innen:[.04,.145,.095],rand:[.15,.32,.215],rippe:[.58,.62,.44],alt:[.50,.38,.09],herz:[.24,.50,.28],holz:[.50,.47,.30],reif:0},
  winter:{innen:[.022,.125,.085],rand:[.10,.30,.22],rippe:[.50,.66,.54],alt:[.22,.29,.16],herz:[.17,.43,.33],holz:[.46,.46,.36],reif:1}};
 /* Ein Blatt, Ansatz im Nullpunkt, wächst nach +x. l Länge, w halbe Breite, e Steigung am Ansatz, h wie weit es sich biegt, st Anteil Stiel, k Kräuselung, sch Wölbung */
 const FORM={
  A:{l:.43,w:.115,e:.42,h:2.05,st:.24,k:.5,sch:-.15,n:6},     // alt, hängt am Strunk herunter
  B:{l:.54,w:.145,e:.98,h:2.1,st:.24,k:.75,sch:.15,n:7},      // großes Außenblatt in weitem Bogen
  C:{l:.43,w:.13,e:1.32,h:1.5,st:.18,k:.85,sch:.25,n:6},      // Schopf, steiler
  D:{l:.25,w:.075,e:1.45,h:-.35,st:.12,k:.9,sch:.5,n:4}};     // Herz, rollt sich ein
 /* Blattfläche als schlichtes Band, ringsum am Rand runde, gewölbte Läppchen, die abwechselnd nach oben und unten schlagen: das ist die Krause */
 function blatt(f,F,ton=1,art='B',z=0){const n=f.n,P=[],H=[],E=[],I=[],alt=art==='A',herz=art==='D',M=[];
  const farb=(c,r)=>{if(alt)c=mix3(c,F.alt,.62);if(herz)c=mix3(c,F.herz,.6);c=c.map(v=>v*ton);return F.reif?mix3(c,[.86,.98,1.06],r*(alt?.7:1)):c},pkt=(p,c,e)=>{P.push(p);H.push(c);E.push(e);return P.length-1};
  // Mittellinie fein abfahren
  const G=[];{let x=0,y=0;for(let i=0;i<=40;i++){const u=i/40,e=f.e-f.h*Math.pow(u,1.25);G.push([x,y,e]);x+=Math.cos(e)*f.l/40;y+=Math.sin(e)*f.l/40}}
  const mit=u=>{const q=cl(u,0,1)*40,i=Math.min(39,q|0),k=q-i;return[mix(G[i][0],G[i+1][0],k),mix(G[i][1],G[i+1][1],k),mix(G[i][2],G[i+1][2],k)]},breit=t=>f.w*Math.sqrt(Math.max(0,1-Math.pow(Math.abs(t-.56)/(t<.56?.66:.5),2.3)));
  // Fläche
  for(let i=0;i<=n;i++){const u=i<1?0:f.st+(.95-f.st)*(i-1)/(n-1),t=cl((u-f.st)/(1-f.st),0,1),[x,y,e]=mit(u),b=i<2?.017:breit(t)*.86,nx=-Math.sin(e),ny=Math.cos(e);
   for(const q of[-1,0,1]){const o=i>1?b*f.sch*q*q:q?0:-.006;pkt([x+nx*o,y+ny*o,b*q],i<2?farb(F.rippe,0):farb(q?F.innen.map(v=>v*(1+.3*u)):mix3(F.rippe,F.innen,.45+.4*u),q?.05:.12),0)}
   if(i)for(const q of[0,1]){const a=(i-1)*3+q;I.push([a,a+1,a+4],[a,a+4,a+3])}}
  // Läppchen: Mitte tief und dunkel, Rand hell
  const lapp=(u,s,gr,j)=>{const t=cl((u-f.st)/(1-f.st),0,1),[x,y,e]=mit(u),b=s?breit(t):0,nx=-Math.sin(e),ny=Math.cos(e),tx=Math.cos(e),ty=Math.sin(e),r=gr*(.92+.16*Math.sin(j*2.7+z)),w=f.k*(j%2?1:-.5)+.2,o=b*f.sch,m=[x+nx*o+(s?0:tx*r*.4),y+ny*o+(s?0:ty*r*.4),s*(b-.2*r)];
   // Achsen des Läppchens: l längs des Blatts, a nach außen, h Normale, um w gekippt
   const A=s?[0,0,s]:[tx,ty,0],L=s?[tx,ty,0]:[0,0,1],c=Math.cos(w),d=Math.sin(w),a=A.map((v,i)=>v*c+[nx,ny,0][i]*d),h=A.map((v,i)=>-v*d+[nx,ny,0][i]*c),hell=j%2?1.22:.92,c0=pkt(m.map((v,i)=>v-h[i]*r*.38),farb(F.innen.map(v=>v*.72),.0),0),N=5,R=[];
   for(let i=0;i<N;i++){const g=(i+.5*(j%2))/N*2*PI,ro=r*(1+.1*Math.sin(g*3+j)),ca=Math.cos(g),sa=Math.sin(g),au=cl(ca,-1,1);R.push(pkt(m.map((v,k)=>v+(L[k]*sa*1.12+a[k]*ca)*ro+h[k]*r*.12*(1+au)),farb(mix3(F.innen,F.rand,.45+.55*Math.max(0,au)).map(v=>v*hell),(j%2?.08:.0)+.55*Math.max(0,au)),au>.2?1:0))}
   for(let i=0;i<N;i++){const p=R[i],q=R[(i+1)%N];I.push(s<0||!s?[c0,p,q]:[c0,q,p])}};
  const m=art==='D'?3:art==='A'?5:7;let j=0;for(const s of[-1,1])for(let i=0;i<m;i++){const u=f.st+(1-f.st)*(.1+.8*(i+(s>0?.2:0))/(m-.6));lapp(u,s,f.w*(.33+.1*Math.sin(PI*i/(m-1)))*(m===3?1.35:m===5?1.15:1),j++)}lapp(.965,0,f.w*.46,j);
  return{P,H,I,E}}
 // sammelt Blätter in einem Netz mit beiden Seiten; weiche Normalen, etwas nach oben gezogen, damit der Schopf rund wirkt.
 // Im Winter dürfen nur die Ränder nach oben zeigen, sonst legt der Schnee (Shader) die ganze Pflanze zu
 function sammler(win){const P=[],N=[],H=[];return{P,N,H,dazu(L,y,a,s=1,r=0,rollen=0){const c=Math.cos(a),n=Math.sin(a),cr=Math.cos(rollen),sr=Math.sin(rollen),W=L.P.map(([x,h,z])=>{x=x*s+r;h*=s;z*=s;const z1=z*cr-h*sr,h1=z*sr+h*cr;return[x*c-z1*n,y+h1,x*n+z1*c]}),M=W.map(()=>[0,0,0]);
   for(const t of L.I){const[A,B,C]=t.map(i=>W[i]),e=[B[0]-A[0],B[1]-A[1],B[2]-A[2]],f=[C[0]-A[0],C[1]-A[1],C[2]-A[2]],m=[e[2]*f[1]-e[1]*f[2],e[0]*f[2]-e[2]*f[0],e[1]*f[0]-e[0]*f[1]];for(const i of t)for(let k=0;k<3;k++)M[i][k]+=m[k]}
   for(const m of M){const l=Math.hypot(...m)||1;for(let k=0;k<3;k++)m[k]/=l}
   const v=(i,z)=>{P.push(...W[i]);const m=M[i],q=[m[0]*z+c*.15,m[1]*z*(z<0?.4:1)+.5,m[2]*z+n*.15],l=Math.hypot(...q)||1;let k=q[1]/l;if(win){const g=L.E[i]&&z>0?.5:.16;if(k>g){const w=Math.sqrt((1-g*g)/Math.max(.01,1-k*k));q[0]=q[0]/l*w||c;q[2]=q[2]/l*w||n;q[1]=g}}N.push(...q);H.push(L.H[i][0]*(z<0?.8:1),L.H[i][1]*(z<0?.84:1),L.H[i][2]*(z<0?.84:1))};
   for(const[A,B,C]of L.I){v(A,1);v(C,1);v(B,1);v(A,-1);v(B,-1);v(C,-1)}},
  ab(B,K){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.normalizeNormals();B.g(g,K.C.wh,0,0,0,0,0,0,1,1,1,1);const c=B.list[B.list.length-1].attributes.color.array;for(let i=0;i<H.length;i++)c[i]*=H[i]}}}

 /* ---------- PFLANZE ---------- */
 const R0=.035;
 // Die Blätter der reifen Pflanze von unten nach oben: Form, Höhe, Winkel, Größe, Neigung
 const LISTE=[];{let j=0;const L=(art,n,y0,y1,s0,s1)=>{for(let i=0;i<n;i++,j++)LISTE.push({art,y:mix(y0,y1,n>1?i/(n-1):0),a:j*GA+.12*Math.sin(j*3.1),s:mix(s0,s1,n>1?i/(n-1):0)*(1+.06*Math.sin(j*2.3)),r:.16*Math.sin(j*1.7),ton:.92+.16*((j*5)%7)/6})};
  L('A',4,.15,.25,.92,1);L('B',9,.29,.46,1,.94);L('C',8,.47,.56,1,.84);L('D',5,.56,.61,1,.8)}
 const JUNG=[[],[]];for(let i=0;i<8;i++)JUNG[0].push({art:i<5?'B':'D',y:.05+.012*i,a:i*GA,s:i<5?.62-.04*i:.6,r:.1*Math.sin(i*2),ton:1});
 for(let i=0;i<15;i++)JUNG[1].push({art:i<2?'A':i<7?'B':i<11?'C':'D',y:.09+.021*i,a:i*GA+.4,s:(i<2?.72:i<7?.86-.03*(i-2):i<11?.82:.86),r:.13*Math.sin(i*1.9),ton:.94+.1*(i%3)/2});
 function strunk(K,B,h,F,narben){const T=(x,k=1)=>x.map(v=>v*k);K.ast(B,[[0,-.05,0],[.012,h*.4,.006],[-.006,h*.75,-.004],[0,h,0]],.052*(h>.3?1:.7),.03,K.C.wh,T(F.holz),8);
  for(let i=0;i<narben;i++){const a=i*GA+1,y=.05+i*.03;B.orb(.016,K.C.wh,Math.cos(a)*.045,y,Math.sin(a)*.045,1,.6,1,T(F.holz,i%2?1.45:.7),5)}}
 function geo(K,st,teil='ganz'){const F=FARBE[K.SEA]||FARBE.sommer,B=new K.Bd(true,st===2?.12:.2),S=sammler(F.reif),M={},bl=(art,ton)=>M[art+ton]||(M[art+ton]=blatt(FORM[art],F,ton,art,ton*9));
  if(teil==='A'||teil==='B'||teil==='C'){const X=new K.Bd(false);S.dazu(blatt(FORM[teil],F,1,teil,9),0,0);S.ab(X,K);return X.geo()}
  if(teil==='bund'){// Bündel: Stiele unten zusammen, Schnur, oben ein krauser Strauß. Nullpunkt = Schnur, wächst nach +y
   const X=new K.Bd(false);for(let i=0;i<9;i++){const a=i*GA,q=i/9,f={...FORM.B,e:1.5-.42*Math.sqrt(q),h:.55+1.0*q,l:.5-.04*(i%3),w:.15};S.dazu(blatt(f,F,.92+.03*(i%5),'B',i),-.14,a,1,.012+.03*q)}S.ab(X,K);
   for(let i=0;i<7;i++){const a=i*GA,q=.042*Math.sqrt(i/7);X.cylC(.013,.015,.13,K.C.wh,Math.cos(a)*q,-.17,Math.sin(a)*q,.2*Math.sin(a),0,-.2*Math.cos(a),6,F.rippe)}for(const y of[-.012,.012])X.g(new THREE.TorusGeometry(.058,.013,6,16),K.C.wd,0,y-.07,0,PI/2,0,0,1,1,1,[1.35,1.05,.62]);return X.geo()}
  const L=st===2?LISTE:JUNG[st];if(st)B.orb(.25,K.C.so,0,-.02,0,1.15,.3,1.15,[.98,.96,.94],9);strunk(K,B,st===2?.6:st?.34:.1,F,st===2?6:st?3:0);
  for(const q of L)if(teil!=='kopf'||q.art==='C'||q.art==='D')S.dazu(bl(q.art,q.ton),q.y,q.a,q.s,R0,q.r);
  if(teil==='kopf')for(const q of L)if(q.art==='A'||q.art==='B')B.cylC(.015,.019,.045,K.C.wh,Math.cos(q.a)*.058,q.y+.012,Math.sin(q.a)*.058,Math.sin(q.a)*1.0,0,-Math.cos(q.a)*1.0,6,F.rippe.map(v=>v*1.15));   // Schnittstellen
  S.ab(B,K);return B.geo()}
 // Jahreszeit gewechselt: neue Netze in dieselben Mengen setzen
 function jahr(K,DYN){[['a',0],['0',1],['1',2]].forEach(([k,st])=>{const d=DYN['gruenkohl'+k];if(!d)return;const alt=d.m.geometry;d.m.geometry=geo(K,st);alt.dispose()})}
 return{geo,jahr,LISTE,FORM,R0}})();
