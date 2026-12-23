/* ===== HUNDE: acht Rassen aus einem Guss, mit Knien, Lidern und Kiefer (vorerst nur im Testhof) =====
   Jeder Hund wird beim Aussuchen einmal modelliert: weiche Grundkörper verschmelzen zu EINER Oberfläche, Farben und Knochen gehen fließend
   ineinander über. Netz-Raum in Metern, Blick nach +z. Bewegung: Pfoten stehen fest auf dem Boden, die Beine rechnen sich daraus selbst. */
const HUND=(()=>{
 const PI=Math.PI,TAU=PI*2,cl=(x,a,b)=>x<a?a:x>b?b:x,sst=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t;
 const RASSEN={
  labrador:{name:'Labrador',R:.178,L:.34,H:.18,lr:.05,hr:.172,hb:1.05,m:[.088,.074,.118],ohr:'kipp',rute:'otter',f:'#3d3a43',h:'#54505b',o:'#2e2b33',iris:'#7a4a22',g:1.02,brust:1.04},
  golden:{name:'Golden Retriever',R:.174,L:.36,H:.19,lr:.049,hr:.168,hb:1.02,m:[.084,.07,.122],ohr:'haeng',rute:'fahne',fell:1,f:'#dc9a47',h:'#f6d9a2',o:'#c17c33',iris:'#5e3416',g:1.05},
  dackel:{name:'Dackel',R:.132,L:.5,H:.075,lr:.042,hr:.142,hb:.95,m:[.064,.058,.138],ohr:'lang',rute:'duenn',f:'#a55a2f',h:'#cf8b55',o:'#7c3f1f',iris:'#5a2f14',g:.94},
  muensterlaender:{name:'Kleiner Münsterländer',R:.162,L:.36,H:.195,lr:.045,hr:.157,hb:.99,m:[.072,.064,.125],ohr:'feder',rute:'fahne',fell:.6,f:'#f6f1e8',h:'#fffdf8',o:'#6d3b21',k:'#7f4827',iris:'#7a4a22',g:.98},
  schaeferhund:{name:'Deutscher Schäferhund',R:.168,L:.4,H:.205,lr:.046,hr:.156,hb:.98,m:[.07,.063,.142],ohr:'steh',rute:'busch',fell:.35,f:'#c98f4d',h:'#ecc78f',o:'#4a352a',s:'#332925',iris:'#5a3416',g:1.08},
  hovawart:{name:'Hovawart',R:.177,L:.38,H:.19,lr:.051,hr:.168,hb:1.03,m:[.082,.069,.12],ohr:'haeng',rute:'fahne',fell:1,f:'#34302f',h:'#d39a58',o:'#2a2625',marken:1,iris:'#5a3416',g:1.1},
  spitz:{name:'Großspitz',R:.158,L:.27,H:.165,lr:.041,hr:.15,hb:1.04,m:[.056,.05,.095],ohr:'stehklein',rute:'ring',fell:1.7,f:'#f5eee1',h:'#fffdf7',o:'#e9dcc8',iris:'#3a2314',g:.96},
  rottweiler:{name:'Rottweiler',R:.192,L:.35,H:.18,lr:.058,hr:.178,hb:1.1,m:[.098,.078,.1],ohr:'kipp',rute:'duenn',f:'#302b2a',h:'#b9713a',o:'#282322',marken:1,iris:'#4a2812',g:1.08,brust:1.08}};

 /* ---------- Maße ---------- */
 function masse(k){const Q=RASSEN[k]||RASSEN.labrador,{R,L,H,lr,hr,hb,m}=Q,M={Q,k,R,lr,hr,by:H+R*.9,zf:L*.5,zb:-L*.5,lx:R*.55};
  M.hy=M.by+R*.78+hr*.86;M.hz=M.zf+hr*.72;M.my=M.hy-hr*.3;M.mz=M.hz+hr*.7+m[2]*.42;M.F=Q.fell||0;
  const sy=M.by-R*.12,hs=sy-lr,ys=lr*1.02;M.sF=[M.lx,sy,M.zf*.86];M.eF=[M.lx*1.02,ys+hs*.5,M.zf*.86-R*.17];M.wF=[M.lx,ys,M.zf*.86+lr*.1];
  M.sB=[M.lx*.95,sy,M.zb*.78];M.eB=[M.lx*1.02,ys+hs*.52,M.zb*.78+R*.2];M.wB=[M.lx,ys,M.zb*.78-R*.12];
  M.hals=[0,M.by+R*.42,M.zf*.72];M.kopf=[0,M.hy-hr*.42,M.hz-hr*.42];M.kiefer=[0,M.my-m[1]*.25,M.hz+hr*.42];
  M.auge=[hr*.43*hb,M.hy+hr*.08,M.hz+hr*.8];M.ohr=[hr*(Q.ohr[0]==='s'&&Q.ohr!=='lang'?.5:.74)*hb,M.hy+hr*(Q.ohr[0]==='s'?.72:.52),M.hz-hr*.1];
  M.ru=[0,M.by+R*.48,M.zb-R*.62];return M}

 /* ---------- Formen ---------- */
 const rotM=(rx,ry,rz)=>{const e=new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx,ry,rz)).elements;return[e[0],e[1],e[2],e[4],e[5],e[6],e[8],e[9],e[10]]};  // Zeilen der Umkehrung
 class Guss{constructor(){this.P=[]}
  // Ellipsoid
  e(b,col,c,r,k=.03,rot){const m=Math.max(...r);this.P.push({t:0,b,col,c,r,k,q:rot?rotM(...rot):null,lo:c.map(v=>v-m),hi:c.map(v=>v+m)});return this}
  // Kegelstumpf mit runden Enden; fx = seitliche Breite
  c(b,col,a,z,r1,r2,k=.03,fx=1){const d=[z[0]-a[0],z[1]-a[1],z[2]-a[2]],m=Math.max(r1,r2)*Math.max(1,fx);this.P.push({t:1,b,col,c:a,d,dd:d[0]*d[0]/(fx*fx)+d[1]*d[1]+d[2]*d[2]||1e-9,r1,r2,fx,k,lo:[0,1,2].map(i=>Math.min(a[i],z[i])-m),hi:[0,1,2].map(i=>Math.max(a[i],z[i])+m)});return this}
  // Strähnenlinie: mehrere Punkte [x,y,z,r]
  l(b,col,pts,k=.02,fx=1){for(let i=0;i<pts.length-1;i++)this.c(Array.isArray(b)?b[Math.min(b.length-1,i)]:b,col,pts[i],pts[i+1],pts[i][3],pts[i+1][3],i?.005:k,fx);return this}}
 function dP(p,x,y,z){x-=p.c[0];y-=p.c[1];z-=p.c[2];
  if(p.t){x/=p.fx;const dx=p.d[0]/p.fx,h=cl((x*dx+y*p.d[1]+z*p.d[2])/p.dd,0,1);x-=dx*h;y-=p.d[1]*h;z-=p.d[2]*h;return(Math.sqrt(x*x+y*y+z*z)-(p.r1+(p.r2-p.r1)*h))*Math.min(1,p.fx)}
  const q=p.q;if(q){const a=q[0]*x+q[1]*y+q[2]*z,b=q[3]*x+q[4]*y+q[5]*z;z=q[6]*x+q[7]*y+q[8]*z;x=a;y=b}
  const r=p.r,X=x/r[0],Y=y/r[1],Z=z/r[2],k0=Math.sqrt(X*X+Y*Y+Z*Z);if(k0<1e-6)return-Math.min(r[0],r[1],r[2]);const u=X/r[0],v=Y/r[1],w=Z/r[2];return k0*(k0-1)/Math.sqrt(u*u+v*v+w*w)}
 const smin=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25};
 const RAND=.075;
 // Wertrauschen 0..1
 const hsh=(i,j,k)=>{let h=(i*374761393+j*668265263+k*1274126177)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967295};
 function rausch(x,y,z){const i=Math.floor(x),j=Math.floor(y),k=Math.floor(z);x-=i;y-=j;z-=k;x=x*x*(3-2*x);y=y*y*(3-2*y);z=z*z*(3-2*z);
  return mix(mix(mix(hsh(i,j,k),hsh(i+1,j,k),x),mix(hsh(i,j+1,k),hsh(i+1,j+1,k),x),y),mix(mix(hsh(i,j,k+1),hsh(i+1,j,k+1),x),mix(hsh(i,j+1,k+1),hsh(i+1,j+1,k+1),x),y),z)}
 // Oberfläche aus dem Guss ziehen (Surface Nets), danach auf die genaue Fläche schieben; Normalen, Farbe, Schatten in Mulden, Knochen je Ecke
 function netz(G,cell,fell,mal,bi,OUT){const P=G.P,lo=[9,9,9],hi=[-9,-9,-9];for(const p of P)for(let i=0;i<3;i++){lo[i]=Math.min(lo[i],p.lo[i]-cell*3);hi[i]=Math.max(hi[i],p.hi[i]+cell*3)}
  const nx=Math.ceil((hi[0]-lo[0])/cell)+1,ny=Math.ceil((hi[1]-lo[1])/cell)+1,nz=Math.ceil((hi[2]-lo[2])/cell)+1,sx=1,sy=nx,sz=nx*ny,F=new Float32Array(nx*ny*nz).fill(1);
  for(const p of P){const a=[0,1,2].map(i=>Math.max(0,Math.floor((p.lo[i]-RAND-lo[i])/cell))),b=[nx,ny,nz].map((n,i)=>Math.min(n-1,Math.ceil((p.hi[i]+RAND-lo[i])/cell)));
   for(let k=a[2];k<=b[2];k++)for(let j=a[1];j<=b[1];j++)for(let i=a[0];i<=b[0];i++){const q=k*sz+j*sy+i,d=dP(p,lo[0]+i*cell,lo[1]+j*cell,lo[2]+k*cell);F[q]=smin(F[q],d,p.k)}}
  const f=(x,y,z)=>{let v=1;for(const p of P){if(x<p.lo[0]-RAND||x>p.hi[0]+RAND||y<p.lo[1]-RAND||y>p.hi[1]+RAND||z<p.lo[2]-RAND||z>p.hi[2]+RAND)continue;v=smin(v,dP(p,x,y,z),p.k)}return fell?v-fell(x,y,z):v};G.f=f;
  if(fell)for(let q=0,k=0;k<nz;k++)for(let j=0;j<ny;j++)for(let i=0;i<nx;i++,q++)if(F[q]<.06&&F[q]>-.06)F[q]-=fell(lo[0]+i*cell,lo[1]+j*cell,lo[2]+k*cell);
  const id=new Int32Array(nx*ny*nz).fill(-1),V=[];
  for(let k=0;k<nz-1;k++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){const q=k*sz+j*sy+i;let m=0,X=0,Y=0,Z=0,n=0;const c=[F[q],F[q+1],F[q+sy],F[q+sy+1],F[q+sz],F[q+sz+1],F[q+sz+sy],F[q+sz+sy+1]];for(let e=0;e<8;e++)if(c[e]<0)m|=1<<e;if(!m||m===255)continue;
   for(const[a,b]of[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]]){if((m>>a&1)===(m>>b&1))continue;const t=c[a]/(c[a]-c[b]);X+=(a&1)+((b&1)-(a&1))*t;Y+=(a>>1&1)+((b>>1&1)-(a>>1&1))*t;Z+=(a>>2)+((b>>2)-(a>>2))*t;n++}
   id[q]=V.length/3;V.push(lo[0]+(i+X/n)*cell,lo[1]+(j+Y/n)*cell,lo[2]+(k+Z/n)*cell)}
  const I=[],quad=(a,b,c,d,s)=>{if(a<0||b<0||c<0||d<0)return;s?I.push(a,b,c,a,c,d):I.push(a,c,b,a,d,c)};
  for(let k=1;k<nz-1;k++)for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){const q=k*sz+j*sy+i,s=F[q]<0;
   if(s!==F[q+1]<0)quad(id[q-sy-sz],id[q-sz],id[q],id[q-sy],s);if(s!==F[q+sy]<0)quad(id[q-1-sz],id[q-1],id[q],id[q-sz],s);if(s!==F[q+sz]<0)quad(id[q-1-sy],id[q-sy],id[q],id[q-1],s)}
  const n=V.length/3,N=new Float32Array(n*3),C=new Float32Array(n*3),SI=new Uint16Array(n*4),SW=new Float32Array(n*4),FL=new Float32Array(n*4),h=.003,wc=[0,0,0],c=[0,0,0];
  for(let i=0;i<n;i++){let x=V[i*3],y=V[i*3+1],z=V[i*3+2],gx,gy,gz;for(let s=0;s<2;s++){const v=f(x,y,z);gx=f(x+h,y,z)-f(x-h,y,z);gy=f(x,y+h,z)-f(x,y-h,z);gz=f(x,y,z+h)-f(x,y,z-h);const l=Math.hypot(gx,gy,gz)||1;gx/=l;gy/=l;gz/=l;if(s)break;const st=cl(v*2*h/l,-cell*.6,cell*.6);x-=gx*st;y-=gy*st;z-=gz*st}
   V[i*3]=x;V[i*3+1]=y;V[i*3+2]=z;N[i*3]=gx;N[i*3+1]=gy;N[i*3+2]=gz;
   let W=0,near=9,nb=0;wc[0]=wc[1]=wc[2]=0;const bw={};for(const p of P){if(x<p.lo[0]-RAND||x>p.hi[0]+RAND||y<p.lo[1]-RAND||y>p.hi[1]+RAND||z<p.lo[2]-RAND||z>p.hi[2]+RAND)continue;const d=Math.max(0,dP(p,x,y,z));if(d<near){near=d;nb=p.b}
     const a=Math.exp(-d/.006);W+=a;for(let e=0;e<3;e++)wc[e]+=p.col[e]*a;const g=Math.exp(-d/.024);if(!(bw[p.b]>g))bw[p.b]=Math.max(bw[p.b]||0,g)}
   for(let e=0;e<3;e++)c[e]=wc[e]/(W||1);const ln=mal?mal(x,y,z,gx,gy,gz,nb,c)||0:0;
   let ao=1;{const v1=f(x+gx*.022,y+gy*.022,z+gz*.022)/.022,v2=f(x+gx*.055,y+gy*.055,z+gz*.055)/.055;ao=.45+.55*cl(v1*.45+v2*.55,0,1)}
   ao*=(.74+.26*sst(0,.34,y))*(.86+.14*(gy*.5+.5));for(let e=0;e<3;e++)C[i*3+e]=c[e]*ao;
   const L=Object.entries(bw).sort((a,b)=>b[1]-a[1]).slice(0,4);let s=0;for(const e of L)s+=e[1]*e[1];L.forEach((e,j)=>{SI[i*4+j]=bi[e[0]];SW[i*4+j]=e[1]*e[1]/s});if(!L.length){SI[i*4]=bi.body;SW[i*4]=1}
   FL[i*4]=x;FL[i*4+1]=y;FL[i*4+2]=z;FL[i*4+3]=(/^(leg|low|paw|ear|hals|chest)/.test(nb)?1:0)+(ln?2:0)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(V),3));g.setAttribute('normal',new THREE.BufferAttribute(N,3));g.setAttribute('color',new THREE.BufferAttribute(C,3));g.setAttribute('skinIndex',new THREE.BufferAttribute(SI,4));g.setAttribute('skinWeight',new THREE.BufferAttribute(SW,4));g.setAttribute('aF',new THREE.BufferAttribute(FL,4));g.setIndex(I);OUT.push(g);return f}
 const lin=h=>{const c=new THREE.Color(h);return[c.r,c.g,c.b]};

 /* ---------- Modellieren ---------- */
 function baue(k,sex,grob){const M=masse(k),{Q,R,lr,hr,by,zf,zb,lx,hy,hz,my,mz,F}=M,{hb,m}=Q,cf=lin(Q.f),ch=lin(Q.h),co=lin(Q.o),ck=lin(Q.k||Q.f),cs=lin(Q.s||Q.f),br=Q.brust||1;
  const O=M.ohr,defs=[['root',null,[0,0,0]],['body','root',[0,by,zb*.6]],['chest','body',[0,by,zf*.05]],['hals','chest',M.hals],['head','hals',M.kopf],['jaw','head',M.kiefer],['zunge','jaw',[0,M.my-m[1]*.45,M.mz-m[2]*.1]]];
  for(const[s,n]of[[1,'L'],[-1,'R']]){const X=p=>[p[0]*s,p[1],p[2]];defs.push(['lid'+n,'head',X(M.auge)],['aug'+n,'head',X(M.auge)],['ear'+n,'head',X(O)],['legF'+n,'chest',X(M.sF)],['lowF'+n,'legF'+n,X(M.eF)],['pawF'+n,'lowF'+n,X(M.wF)],['legB'+n,'body',X(M.sB)],['lowB'+n,'legB'+n,X(M.eB)],['pawB'+n,'lowB'+n,X(M.wB)])}
  // Rute: Linie aus Punkten [y, z, Dicke] ab dem Ansatz
  const RT={otter:[[-.03,.07,.052],[.01,-.03,.05],[.06,-.11,.042],[.13,-.185,.033],[.2,-.235,.018]],duenn:[[-.02,.05,.04],[.03,-.03,.032],[.1,-.085,.025],[.18,-.12,.018],[.26,-.13,.008]],busch:[[-.02,.06,.05],[-.05,-.03,.056],[-.12,-.1,.062],[-.2,-.145,.056],[-.28,-.16,.02]],
   fahne:[[-.03,.07,.046],[.015,-.035,.05],[.075,-.125,.048],[.155,-.2,.04],[.24,-.25,.014]],ring:[[-.05,.02,.05],[.05,-.045,.075],[.155,-.03,.088],[.205,.075,.082],[.14,.15,.05]]}[Q.rute],rk=k==='dackel'?.85:1,TP=RT.map(([y,z,r])=>[0,M.ru[1]+y*rk,M.ru[2]+z*rk,r*rk]);M.TP=TP;
  defs.push(['tail','body',TP[0].slice(0,3)],['tail2','tail',TP[1].slice(0,3)],['tail3','tail2',TP[2].slice(0,3)],['tail4','tail3',TP[3].slice(0,3)]);
  const bones={list:[],B:{},idx:{}};for(const[n,p,w]of defs){const b=new THREE.Bone();b.name=n;b.userData.w=w;const q=p&&bones.B[p];if(q){const u=q.userData.w;b.position.set(w[0]-u[0],w[1]-u[1],w[2]-u[2]);q.add(b)}else b.position.set(...w);b.userData.rest=b.position.clone();bones.idx[n]=bones.list.length;bones.B[n]=b;bones.list.push(b)}
  const G=new Guss(),bi=bones.idx,out=[];
  // Rumpf: tiefe Brust, schmalere Taille, Kruppe
  G.e('chest',cf,[0,by+R*.02,zf*.62],[R*.94*br,R*1.04,R*1.04],.05);G.c('body',cf,[0,by+R*.06,zf*.4],[0,by+R*.1,zb*.55],R*.88,R*.78,.05,1.02);G.e('body',cf,[0,by+R*.08,zb*.72],[R*.84,R*.9,R*.92],.05);
  G.e('chest',cf,[0,by-R*.06,zf*.62+R*.62],[R*.56*br,R*.7,R*.46],.06);
  G.c('chest',cf,[0,by+R*.4,zf*.7],[0,by+R*.86,zf*.9],R*.7,R*.62,.06);G.c('hals',cf,[0,by+R*.72,zf*.86],[0,hy-hr*.4,hz-hr*.42],R*.62,hr*.62,.05);
  // Kopf: Schädel, Backen, Stirn, Schnauze mit Lefzen
  G.e('head',cf,[0,hy,hz],[hr*hb,hr*.92,hr*.98],.05);for(const s of[-1,1]){G.e('head',cf,[s*hr*.48*hb,hy-hr*.3,hz+hr*.2],[hr*.5,hr*.44,hr*.56],.05);G.e('head',cf,[s*hr*.36*hb,hy+hr*.36,hz+hr*.52],[hr*.3,hr*.2,hr*.28],.04)}
  G.c('head',cf,[0,my+m[1]*.42,hz+hr*.62],[0,my+m[1]*.26,mz+m[2]*.52],m[0]*.74,m[0]*.56,.045,1);G.e('head',cf,[0,my,mz],[m[0]*.9,m[1]*.82,m[2]*.96],.03);
  for(const s of[-1,1])G.e('head',cf,[s*m[0]*.4,my-m[1]*.3,mz+m[2]*.4],[m[0]*.58,m[1]*.56,m[2]*.52],.022);
  // Beine
  for(const[s,n]of[[1,'L'],[-1,'R']]){const X=(p,dx=0,dy=0,dz=0)=>[p[0]*s+dx*s,p[1]+dy,p[2]+dz];
   G.e('legF'+n,cf,X(M.sF,-R*.02,-R*.04,0),[R*.4,R*.62,R*.5],.05);G.c('legF'+n,cf,X(M.sF,0,-R*.1),X(M.eF),R*.36,lr*1.22,.035);G.c('lowF'+n,cf,X(M.eF),X(M.wF,0,lr*.35),lr*1.16,lr*.92,.025);
   G.e('legB'+n,cf,X(M.sB,-R*.02,-R*.1,R*.05),[R*.42,R*.72,R*.68],.05);G.c('legB'+n,cf,X(M.sB,0,-R*.2,R*.08),X(M.eB),R*.42,lr*1.3,.04);G.c('lowB'+n,cf,X(M.eB),X(M.wB,0,lr*.9,-lr*.15),lr*1.25,lr*.86,.025);G.c('pawB'+n,cf,X(M.wB,0,lr*.9,-lr*.15),X(M.wB,0,0,0),lr*.86,lr*.86,.02);
   for(const[q,w]of[['F',M.wF],['B',M.wB]]){const b='paw'+q+n;G.e(b,cf,X(w,0,-lr*.3,lr*.42),[lr*1.12,lr*.72,lr*1.3],.018);for(let i=0;i<4;i++){const u=(i-1.5)/1.5;G.e(b,cf,X(w,u*lr*.72,-lr*.42,lr*(1.52-.26*u*u)),[lr*.36,lr*.5,lr*.52],.007)}}}
  // Rute
  G.l(['tail','tail2','tail3','tail4'],cf,TP,.03);
  // Langes Fell als Strähnen: Brustlatz, Bauch, Hosen, Rute, Backen
  const zu=(i,a)=>(hsh(i,a,7)-.5);
  if(F){const tr=grob?.7:1;
   if(F>1){// Spitz: runde Mähne und dichter Pelz
    G.e('chest',cf,[0,by+R*.22,zf*.72],[R*1.22,R*1.24,R*1.06],.05);G.e('body',cf,[0,by+R*.12,zb*.62],[R*1.12,R*1.06,R*1.16],.05);G.e('chest',ch,[0,by+R*.1,zf*.62+R*.72],[R*.86,R*1.02,R*.66],.05);G.e('hals',cf,[0,by+R*.95,zf*.8+R*.1],[hr*1.12,hr*.72,hr*.9],.05);
    for(let j=0;j<3;j++)for(let i=0;i<13;i++){const a=(i-6)/6*2.2+(j%2)*.17,q=R*(1.0-.08*j),x=Math.sin(a)*q,z=zf*.7+Math.cos(a)*q*.95,y=by+R*(.62-.5*j);G.c('chest',Math.abs(a)<1?ch:cf,[x,y,z],[x*1.12,y-R*.5,zf*.7+Math.cos(a)*q*1.04],R*.27,R*.035,.018)}
    for(let j=0;j<5;j++)for(let i=0;i<11;i++){const a=(i-5)/5*2.35+(j%2)*.22,z=mix(zf*.35,zb*1.05,j/4),q=R*(1.05-.03*j)+zu(i,j)*.015,x=Math.sin(a)*q,y=by+R*.16+Math.cos(a)*q;G.c(j<2?'chest':'body',cf,[x*.94,y-.006,z],[x*1.06,y-R*(.12+.3*Math.abs(Math.sin(a))),z-R*(.42+zu(j,i)*.2)],R*.27,R*.06,.03)}
    for(const s of[-1,1])for(let i=0;i<6;i++){const u=i/5;G.c('head',cf,[s*hr*(.84-.2*u)*hb,hy+hr*(.12-.62*u),hz-hr*(.12-.2*u)],[s*hr*(1.2-.2*u)*hb,hy-hr*(.2+.68*u),hz-hr*(.3-.22*u)],hr*.28,hr*.05,.022)}
    for(const s of[-1,1])for(let i=0;i<5;i++)G.c(s>0?'legBL':'legBR',ch,[s*lx*1.05,by-R*(.1+i*.14),zb*.8-R*.45],[s*lx*1.15,by-R*(.52+i*.12),zb*.8-R*(.86-i*.08)],R*.26,R*.03,.016)}
   else{for(let j=0;j<3;j++)for(let i=0;i<7;i++){const a=(i-3)/3*(1.05-.15*j)+(j%2)*.14,x=Math.sin(a)*R*.62,y=by+R*(.42-.36*j)+zu(i,j)*.02,z=zf*.62+R*(.62+.34*Math.cos(a*1.1));G.c('chest',Q.marken?cf:ch,[x,y,z],[x*1.04+zu(i,j+3)*.02,y-R*(.42+.12*F),z+R*.03-j*R*.05],R*.2,R*.015,.018*tr)}
    for(let i=0;i<8;i++){const u=i/7,z=mix(zf*.75,zb*.35,u);G.c(u<.4?'chest':'body',Q.marken?cf:ch,[zu(i,1)*R*.5,by-R*.72,z],[zu(i,1)*R*.5,by-R*(.98+.14*F-.12*u),z-R*.18],R*.2,R*.014,.016)}
    for(const s of[-1,1]){const n=s>0?'L':'R';for(let i=0;i<5;i++)G.c('legB'+n,Q.marken&&i>2?ch:ch===cf?cf:Q.marken?cf:ch,[s*lx*1.0,by-R*(.05+i*.17),zb*.78-R*.5],[s*lx*1.05,by-R*(.4+i*.17),zb*.78-R*(.62+.16*F-.05*i)],R*.21,R*.014,.016);
     for(let i=0;i<4;i++)G.c('lowF'+n,Q.marken?ch:ch,[s*M.eF[0],M.eF[1]+lr*(.5-i*.55),M.eF[2]-lr*.55],[s*M.eF[0],M.eF[1]-lr*(.5+i*.55),M.eF[2]-lr*(1.1+.7*F)],lr*.55,lr*.08,.012);
     for(let i=0;i<3;i++)G.c('head',cf,[s*hr*.72*hb,hy-hr*(.18+.2*i),hz-hr*.1],[s*hr*(.86-.08*i)*hb,hy-hr*(.52+.16*i),hz-hr*.22],hr*.2,hr*.02,.016)}}
   if(Q.rute==='fahne')for(let i=1;i<10;i++){const u=i/10*3.6,j=Math.min(3,u|0),t=u-j,a=TP[j],b=TP[j+1],y=mix(a[1],b[1],t),z=mix(a[2],b[2],t);G.c(['tail','tail2','tail3','tail4'][j],Q.marken?ch:ch,[0,y-.012,z],[zu(i,2)*.02,y-.045-.055*F*Math.sin(u/3.8*PI),z-.035],.03,.004,.014)}
   if(Q.rute==='busch')for(let i=1;i<9;i++){const u=i/9*3.4,j=Math.min(3,u|0),t=u-j,a=TP[j],b=TP[j+1],s=i%2?1:-1,y=mix(a[1],b[1],t),z=mix(a[2],b[2],t);G.c(['tail','tail2','tail3','tail4'][j],cf,[s*.02,y,z],[s*.04,y-.075,z-.02],.034,.005,.014)}
   if(Q.rute==='ring')for(let i=0;i<22;i++){const u=.4+i/22*3.3,j=Math.min(3,u|0),t=u-j,a=TP[j],b=TP[j+1],w=i/22*2.6,sd=(i%3-1);G.c(['tail','tail2','tail3','tail4'][j],ch,[0,mix(a[1],b[1],t),mix(a[2],b[2],t)],[sd*.06+zu(i,5)*.02,mix(a[1],b[1],t)+Math.sin(w-.6)*.045*(sd?.75:1),mix(a[2],b[2],t)-Math.cos(w-.6)*.045*(sd?.75:1)],.062,.03,.045)}}
  // Fellrelief: feine Wellen entlang der Wuchsrichtung
  const fl=F?(x,y,z)=>{const kopf=z>hz-hr*.6&&y>hy-hr*.6?.25:1,bein=y<by-R*.75?.35:1,a=.0055*Math.min(1,F)*kopf*bein,dn=z>zf*.2?1:.35;const w=rausch(x*42+3,y*mix(42,13,dn)+z*8,z*mix(13,42,dn))*.65+rausch(x*85,y*mix(85,24,dn)+9,z*mix(24,85,dn))*.35;return a*(w-.42)*2}:null;

  // Farben
  const mi=(c,q,a)=>{if(a>0)for(let e=0;e<3;e++)c[e]=mix(c[e],q[e],Math.min(1,a))},ra=(x,y,z,s=30)=>rausch(x*s+11,y*s+5,z*s+17)-.5;
  const fk=(x,y,z,c,r,w=.12,n=.25)=>{const d=Math.hypot((x-c[0])/r[0],(y-c[1])/r[1],(z-c[2])/r[2])+ra(x,y,z)*n;return 1-sst(1-w,1+w,d)};
  const D=lin('#1b1513'),tan=ch;
  const mal=(x,y,z,nx,ny,nz,b,c)=>{const ax=Math.abs(x),s=x<0?-1:1,kopf=b==='head'||b==='hals'&&y>hy-hr*.8,leib=b==='chest'||b==='body'||b==='hals'&&!kopf||k==='schaeferhund'&&/^leg/.test(b),bein=/^(leg|low|paw)/.test(b),rute=b.startsWith('tail');
   const schn=fk(ax,y,z,[0,my-m[1]*.1,mz+m[2]*.25],[m[0]*1.12,m[1]*1.12,m[2]*1.1],.16,.12);
   if(Q.marken){const u=M.eF[1];
    if(kopf){mi(c,tan,fk(ax,y,z,[M.auge[0]*.86,M.auge[1]+hr*.33,M.auge[2]+hr*.02],[hr*.15,hr*.1,hr*.3],.25,.1));mi(c,tan,Math.max(fk(ax,y,z,[m[0]*.95,my-m[1]*.25,mz-m[2]*.1],[m[0]*.95,m[1]*.85,m[2]*1.15],.18,.12),fk(ax,y,z,[hr*.62*hb,hy-hr*.42,hz+hr*.42],[hr*.34,hr*.3,hr*.4],.25,.15)));mi(c,tan,fk(0,y,z,[0,my-m[1]*.9,mz-m[2]*.4],[1,m[1]*.55,m[2]*1.2],.2,.1))}
    if(leib)mi(c,tan,fk(ax,y,z,[R*.36,by-R*.02,zf*.62+R*1.02],[R*.3,R*.2,R*.42],.2,.18));
    if(bein){const hi=b.includes('B');mi(c,tan,sst(u+lr*.9,u-lr*.5,y+ra(x,y,z)*.05-(nz>0||hi&&nz<0?.02:0)));mi(c,co,b.startsWith('paw')?fk(ax,y,z,[lx,lr*1.0,(hi?M.wB:M.wF)[2]+lr*1.35],[lr*.12,lr*.6,lr*.9],.4,.1)*.35:0)}
    if(rute)mi(c,tan,sst(-.2,-.75,ny)*.75*(y<TP[1][1]+.02?1:.35))}
   else if(k==='schaeferhund'){
    if(leib){mi(c,ch,sst(.1,-.6,ny)*.8);mi(c,ch,fk(ax,y,z,[0,by-R*.1,zf*.6+R*1],[R*.55,R*.6,R*.5],.3,.2)*.8);const u=y-by-R*(.02+.5*sst(zf*.5,zf*1.4,z))+ra(x,y,z,22)*R*.55;mi(c,cs,sst(-R*.12,R*.16,u))}
    if(b==='hals'&&!kopf)mi(c,cs,sst(.2,-.5,nz)*.8);
    if(kopf){mi(c,cs,schn);mi(c,cs,sst(hy+hr*.5,hy+hr*.95,y+ra(x,y,z)*.03)*.55*sst(hz+hr*.7,hz,z));mi(c,ch,fk(ax,y,z,[hr*.66*hb,hy-hr*.35,hz+hr*.38],[hr*.36,hr*.32,hr*.4],.4,.2)*.75);mi(c,ch,fk(ax,y,z,[M.auge[0]*.85,M.auge[1]+hr*.34,M.auge[2]],[hr*.14,hr*.09,hr*.3],.4,.1)*.8);mi(c,cs,fk(ax,y,z,[0,hy+hr*.25,hz+hr*.95],[hr*.13,hr*.42,hr*.3],.5,.15)*.6)}
    if(bein)mi(c,ch,.45*sst(by-R*.4,by-R*.8,y));if(rute)mi(c,cs,.25+.65*sst(-.4,.4,ny+ra(x,y,z)*.8))}
   else if(k==='muensterlaender'){
    if(leib||/^leg/.test(b)){const g=Math.max(fk(x,y,z,[R*.72,by+R*.42,zf*.3],[R*.72,R*.62,R*.72],.05,.35),fk(x,y,z,[-R*.62,by+R*.5,zb*.15],[R*.72,R*.62,R*.86],.05,.35),fk(x,y,z,[R*.12,by+R*.7,zb*1.12],[R*.95,R*.62,R*.6],.05,.35));mi(c,ck,g);
     const t=sst(.7,.79,rausch(x*62,y*62,z*62))*sst(.35,.6,rausch(x*11+4,y*11,z*11)+.12);mi(c,ck,t*.85)}
    if(b==='hals'&&!kopf)mi(c,ck,sst(by+R*.95,by+R*1.12,y+ra(x,y,z)*.05));
    if(/^(low|paw)/.test(b))mi(c,ck,sst(.72,.8,rausch(x*70,y*70,z*70))*.75);
    if(kopf){mi(c,ck,1);const w=Math.max(fk(ax,y,z,[0,hy+hr*.42,hz+hr*.72],[hr*(.1+.05*sst(hy,hy+hr,y)),hr*.72,hr*.6],.16,.1),schn);mi(c,ch,w);mi(c,ck,sst(.74,.8,rausch(x*85,y*85,z*85))*.6*schn)}
    if(rute)mi(c,ck,sst(TP[3][1]+.03,TP[3][1]-.005,y+ra(x,y,z)*.03))}
   else{// einfarbige Rassen: unten, an Brust, Schnauze und Hosen heller, Rücken dunkler
    const t=k==='labrador'?.3:k==='spitz'?.7:k==='golden'?.85:.7;if(leib){mi(c,ch,sst(.25,-.75,ny)*t);mi(c,ch,fk(ax,y,z,[0,by-R*.05,zf*.6+R*1.02],[R*.62,R*.85,R*.5],.45,.25)*t*.8);mi(c,co,sst(.55,1,ny)*(k==='spitz'?.25:.45))}
    if(kopf){mi(c,ch,schn*(k==='labrador'?.55:k==='dackel'?.6:.85));mi(c,ch,fk(ax,y,z,[M.auge[0]*.9,M.auge[1]+hr*.32,M.auge[2]],[hr*.16,hr*.1,hr*.3],.5,.1)*.5);mi(c,co,sst(hy+hr*.4,hy+hr,y)*.35)}
    if(/^(low|paw)/.test(b))mi(c,ch,sst(M.eF[1],0,y)*t*.8)}
   // Unterwolle: leichter Farbwechsel
   const w=1+ra(x,y,z,16)*.09+ra(x,y,z,48)*.07;for(let e=0;e<3;e++)c[e]*=w;return kopf||!F?0:1};
  const cell=(grob?1.55:1)*(k==='dackel'?.0106:.0124),f=netz(G,cell,fl,mal,bi,out);
  M.f=f;const vorn=(x,y,z0)=>{let z=z0;for(let i=0;i<90;i++){const d=f(x,y,z);if(d<.0004)break;z-=cl(d*.8,.0006,.012)}return z};

  // Ohren (eigener Guss, damit sie frei schlackern)
  for(const[s,n]of[[1,'L'],[-1,'R']]){const E=new Guss(),b='ear'+n,o=Q.ohr,X=(dx,dy,dz)=>[O[0]*s+dx*hr*s,O[1]+dy*hr,O[2]+dz*hr],oc=co;
   if(o[0]==='s'){const g=o==='steh'?1:.74,rz=-s*.16;E.c(b,k==='schaeferhund'?co:cf,X(0,-.12,0),X(.16*g,.86*g,-.04),hr*.43*g,hr*.1*g,.02,1.05);
    netz(E,cell*.9,null,(x,y,z,nx,ny,nz,_,c)=>{const u=(y-O[1])/hr/g,w=Math.abs((x-(O[0]*s+.16*s*hr*u))/hr/g);mi(c,k==='schaeferhund'?lin('#d9ae84'):lin('#efb9ad'),sst(.25,.6,nz)*sst(.34*(1-u*.8),.25*(1-u*.8),w)*sst(-.02,.1,u)*sst(.86,.66,u));if(k==='schaeferhund')mi(c,cf,sst(.12,-.1,u)*.8);return 0},bi,out);
    const g0=out[out.length-1],p=g0.attributes.position,q=g0.attributes.normal;/* Ohrmuschel eindellen und flacher machen */for(let i=0;i<p.count;i++){const u=(p.getY(i)-O[1])/hr/g,zz=(p.getZ(i)-O[2]);let nz=q.getZ(i);p.setZ(i,O[2]+zz*(nz>.2?.12:.62)-(nz>.2?hr*.03:0))}g0.computeVertexNormals()}
   else{const L={kipp:[[.02,.08,.02,.24],[.2,-.02,.08,.26],[.3,-.36,.14,.3],[.28,-.68,.18,.2]],haeng:[[.0,.08,0,.24],[.2,-.08,.03,.27],[.27,-.5,.06,.34],[.24,-.96,.1,.24]],lang:[[.0,.06,0,.23],[.2,-.12,.04,.27],[.27,-.68,.08,.37],[.24,-1.22,.12,.28]],feder:[[.0,.08,0,.24],[.2,-.1,.03,.27],[.27,-.58,.06,.35],[.24,-1.05,.1,.26]]}[o];
    for(let i=0;i<L.length-1;i++){const a=L[i],c2=L[i+1];E.c(b,oc,X(a[0],a[1],a[2]),X(c2[0],c2[1],c2[2]),hr*a[3],hr*c2[3],.006,.36)}
    if(F)for(let i=0;i<6;i++){const u=(i-2.5)/2.5,y0=L[3][1]*(.72+.12*(i%2));E.c(b,oc,X(.27,y0+.1,.08+u*.24),X(.25,y0-.36-.1*(1-u*u),.06+u*.3),hr*.13,hr*.012,.014,.5)}
    netz(E,cell*.95,F?(x,y,z)=>.006*(rausch(x*60,y*14,z*60)-.4):null,(x,y,z,nx,ny,nz,_,c)=>{const u=(O[1]-y)/hr;mi(c,k==='muensterlaender'?ck:cf,sst(.15,-.1,u)*.7);if(k==='golden')mi(c,lin(Q.f),sst(.5,1.2,u)*.35);const w=1+ra(x,y,z,40)*.12;for(let e=0;e<3;e++)c[e]*=w;return F?1:0},bi,out)}}

  // Kleine Teile: Augen mit Lidern, Nase, Maul, Zunge, Krallen, Halsband
  const fest=(g,b,col,ao)=>{if(!g.index){const n=g.attributes.position.count,a=new Uint32Array(n);for(let i=0;i<n;i++)a[i]=i;g.setIndex(new THREE.BufferAttribute(a,1))}for(const a of Object.keys(g.attributes))if(a!=='position'&&a!=='normal')g.deleteAttribute(a);const p=g.attributes.position,n=p.count,C=new Float32Array(n*3),S=new Uint16Array(n*4),W=new Float32Array(n*4),A=new Float32Array(n*4),c=typeof col==='string'?lin(col):col,q=[0,0,0];
    for(let i=0;i<n;i++){q[0]=c[0];q[1]=c[1];q[2]=c[2];if(typeof ao==='function')ao(p.getX(i),p.getY(i),p.getZ(i),q);C.set(q,i*3);S[i*4]=bi[b];W[i*4]=1;if(b==='hals'){S[i*4+1]=bi.chest;W[i*4]=.5;W[i*4+1]=.5}A[i*4+3]=-1}g.setAttribute('color',new THREE.BufferAttribute(C,3));g.setAttribute('skinIndex',new THREE.BufferAttribute(S,4));g.setAttribute('skinWeight',new THREE.BufferAttribute(W,4));g.setAttribute('aF',new THREE.BufferAttribute(A,4));out.push(g)};
  const _m=new THREE.Matrix4(),kug=(r,x,y,z,sx=1,sy=1,sz=1,rx=0,ry=0,rz=0,ws=20,hs=14,t0=0,t1=PI)=>new THREE.SphereGeometry(r,ws,hs,0,TAU,t0,t1).applyMatrix4(_m.compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)),new THREE.Vector3(sx,sy,sz)));
  const er=hr*(k==='spitz'?.18:.19),ez=vorn(M.auge[0],M.auge[1],M.auge[2]+.2)-er*.5;M.auge[2]=ez;
  for(const[s,n]of[[1,'L'],[-1,'R']]){const ex=M.auge[0]*s,ey=M.auge[1],yw=s*.3;const u=(a,b,c)=>{const v=new THREE.Vector3(a,b,c).applyEuler(new THREE.Euler(-.05,yw,0));return[ex+v.x,ey+v.y,ez+v.z]};
   fest(kug(er*1.1,ex,ey,ez,1,1.03,1),'aug'+n,'#15100f');fest(kug(er,...u(0,0,er*.14),1,1.04,1),'aug'+n,'#0f0b0a');
   const I1=lin(Q.iris),I2=lin('#2a160c');fest(kug(er*.8,...u(0,-er*.03,er*.47),1,1.04,.92,0,yw),'aug'+n,Q.iris,(x,y,z,c)=>{const t=sst(ey+er*.75,ey-er*.45,y);for(let e=0;e<3;e++)c[e]=mix(I2[e],I1[e],t)});
   fest(kug(er*.46,...u(0,er*.02,er*.87),1,1.06,.86,0,yw),'aug'+n,'#070505');fest(kug(er*.24,...u(er*.27,er*.36,er*1.1),1,1.05,.5,0,yw,0,12,8),'aug'+n,'#ffffff');fest(kug(er*.11,...u(-er*.27,-er*.28,er*1.14),1,1,.5,0,yw,0,10,6),'aug'+n,'#ffffff');
   // Lid: Halbkugel, die von oben über das Auge klappt
   const lc=Q.marken||k==='schaeferhund'?(Q.marken?cf:lin('#a8743c')):k==='muensterlaender'?ck:cf;fest(kug(er*1.17,ex,ey,ez,1,1.03,1.03,-1.4,yw,0,20,10,0,PI*.5),'lid'+n,lc);{const w=new THREE.TorusGeometry(er*1.17,.0034,5,22,PI).rotateX(PI/2);w.applyMatrix4(_m.compose(new THREE.Vector3(ex,ey,ez),new THREE.Quaternion().setFromEuler(new THREE.Euler(-1.4,yw,0)),new THREE.Vector3(1,1.03,1.03)));fest(w,'lid'+n,'#140f0e')}
   for(const b of['lid','aug']){const q=bones.B[b+n];q.position.z+=ez-(hz+hr*.8);q.userData.rest.copy(q.position);q.userData.w=[ex,ey,ez]}}
  // Nase
  const nz=vorn(0,my+m[1]*.4,mz+m[2]+.15),nw=m[0]*.44;M.nase=[0,my+m[1]*.42,nz];fest(kug(nw,0,my+m[1]*.42,nz-nw*.12,1.14,.82,.72,.18),'head','#1a1414');for(const s of[-1,1]){fest(kug(nw*.5,s*nw*.62,my+m[1]*.38,nz-nw*.02,1,.95,.85),'head','#1a1414');fest(kug(nw*.2,s*nw*.5,my+m[1]*.4,nz+nw*.42,1,1.25,.6,0,s*.4,s*.5,10,8),'head','#050303')}fest(kug(nw*.3,nw*.26,my+m[1]*.42+nw*.56,nz+nw*.12,1.6,.45,.8,.3,0,0,12,8),'head','#8a8080');
  // Maullinie: folgt der Oberfläche
  {const L=[];for(let i=-14;i<=14;i++){const u=i/14,x=u*m[0]*.78,y=my-m[1]*(.2+.34*Math.sin(Math.min(1,Math.abs(u)*1.5)*PI/2)-.3*sst(.55,1,Math.abs(u)));L.push(new THREE.Vector3(x,y,vorn(x,y,mz+m[2]+.12)+.0006))}fest(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(L),40,.0036,6),'head','#1a1212');const y0=my-m[1]*.2,Z=[0,1,2,3].map(i=>{const y=mix(my+m[1]*.18,y0,i/3);return new THREE.Vector3(0,y,vorn(0,y,mz+m[2]+.12)+.0006)});fest(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Z),8,.0032,6),'head','#1a1212')}
  // Unterkiefer mit Maulhöhle und Zunge
  const kc=Q.marken?tan:k==='schaeferhund'?cs:k==='muensterlaender'||k==='spitz'?ch:cf.map((v,i)=>mix(v,ch[i],.6)),ky=my-m[1]*.62,kz=mz-m[2]*.02;
  fest(kug(1,0,ky-m[1]*.02,kz,m[0]*.52,m[1]*.4,m[2]*.86),'jaw',kc,(x,y,z,c)=>{if(y>ky+m[1]*.14){c[0]=.16;c[1]=.03;c[2]=.03}});fest(kug(1,0,ky+m[1]*.2,kz-m[2]*.05,m[0]*.6,m[1]*.24,m[2]*.78),'head','#3a1414');
  fest(kug(1,0,ky+m[1]*.17,kz+m[2]*.24,m[0]*.4,m[1]*.1,m[2]*.72,.12),'zunge','#e2737f',(x,y,z,c)=>{if(Math.abs(x)<m[0]*.05){c[0]*=.8;c[1]*=.7;c[2]*=.7}});
  // Krallen
  for(const[s,n]of[[1,'L'],[-1,'R']])for(const[q,w]of[['F',M.wF],['B',M.wB]])for(let i=0;i<4;i++){const u=(i-1.5)/1.5;fest(kug(lr*.13,w[0]*s+u*lr*.72*s,w[1]-lr*.62,w[2]+lr*(2.0-.26*u*u),.8,.75,1.5,.35,0,0,8,6),'paw'+q+n,'#3a302c')}
  // Halsband: liegt eng am Hals an, blau für Rüden, rosa für Hündinnen
  {const col=sex==='w'?'#e4608f':sex==='m'?'#3a7bcb':'#c83a32',hell=sex==='w'?'#f7a3c0':sex==='m'?'#8fbdf0':'#e88a80',A=new THREE.Vector3(0,by+R*(F>1?1.02:.86),zf*.9+(F>1?R*.06:0)),ax=new THREE.Vector3(0,hy-hr*.4-(by+R*.72),hz-hr*.42-zf*.86).normalize(),U=new THREE.Vector3(1,0,0),W=new THREE.Vector3().crossVectors(ax,U).normalize(),n=48,P=[],pts=[];
   for(let i=0;i<n;i++){const a=i/n*TAU,d=U.clone().multiplyScalar(Math.cos(a)).addScaledVector(W,Math.sin(a));let r=.02;for(let j=0;j<80;j++){const v=f(A.x+d.x*r,A.y+d.y*r,A.z+d.z*r);if(v>.001)break;r+=.004}pts.push({d,r})}
   for(let q=0;q<3;q++){const r0=pts.map(p=>p.r);pts.forEach((p,i)=>p.r=Math.max(r0[i]-.004,(r0[i]*2+r0[(i+1)%n]+r0[(i+n-1)%n])/4))}
   const V=[],I=[],B=.021,D2=.011,prof=[[-B*.9,-.016],[-B*.85,D2],[0,D2*1.15],[B*.85,D2],[B*.9,-.016]];for(let i=0;i<=n;i++){const p=pts[i%n];for(const[a,o]of prof){const v=A.clone().addScaledVector(p.d,p.r+o-.003).addScaledVector(ax,a);V.push(v.x,v.y,v.z)}}for(let i=0;i<n;i++)for(let j=0;j<4;j++){const a=i*5+j;I.push(a,a+5,a+1,a+1,a+5,a+6)}
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(V,3));g.setIndex(I);g.computeVertexNormals();const nn=g.attributes.normal;if(nn.getX(2)*pts[0].d.x<0){for(let i=0;i<I.length;i+=3){const t=I[i];I[i]=I[i+1];I[i+1]=t}g.setIndex(I);g.computeVertexNormals()}
   const c2=lin(hell);let vi=0;fest(g,'hals',col,(x,y,z,c)=>{const j=vi++%5;if(j===2)for(let e=0;e<3;e++)c[e]=mix(c[e],c2[e],.35)});
   let fi=0,best=-9;pts.forEach((p,i)=>{if(p.d.z>best){best=p.d.z;fi=i}});const p=pts[fi],T=A.clone().addScaledVector(p.d,p.r+.016).addScaledVector(ax,-.018);const mar=new THREE.CylinderGeometry(.027,.027,.009,20).rotateX(PI/2);mar.translate(T.x,T.y-.024,T.z+.002);fest(mar,'hals','#f2c43a');fest(new THREE.TorusGeometry(.026,.004,6,20).translate(T.x,T.y-.024,T.z+.007),'hals','#c98f1e');fest(new THREE.TorusGeometry(.009,.003,6,10).translate(T.x,T.y+.006,T.z),'hals','#d8dde2');
   for(const[x,y,r]of[[0,-.005,.0085],[-.012,.005,.0048],[-.0045,.0105,.005],[.0045,.0105,.005],[.012,.005,.0048]])fest(kug(r,T.x+x,T.y-.024+y,T.z+.0065,1,1,.35,0,0,0,8,6),'hals','#a06a14')}
  const geo=mergeGeometries(out);out.forEach(g=>g.dispose());geo.computeBoundingSphere();return{geo,bones,M,Q,by}}

 /* ---------- Material: Lambert mit Randlicht wie bei den Figuren, dazu feine Haare nach der Ruhelage ---------- */
 function material(uRim,uNight){const m=new THREE.MeshLambertMaterial({vertexColors:true});m.onBeforeCompile=sh=>{sh.uniforms.uRim=uRim||{value:.18};sh.uniforms.uNight=uNight||{value:0};
   sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 aF;varying vec4 vF;').replace('#include <begin_vertex>','#include <begin_vertex>\nvF=aF;');
   sh.fragmentShader=sh.fragmentShader.replace('#include <common>',`#include <common>
uniform float uRim,uNight;varying vec4 vF;
float hh(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float hn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(hh(i),hh(i+vec3(1,0,0)),f.x),mix(hh(i+vec3(0,1,0)),hh(i+vec3(1,1,0)),f.x),f.y),mix(mix(hh(i+vec3(0,0,1)),hh(i+vec3(1,0,1)),f.x),mix(hh(i+vec3(0,1,1)),hh(i+vec3(1,1,1)),f.x),f.y),f.z);}`)
    .replace('#include <color_fragment>',`#include <color_fragment>
 if(vF.w>-.5){float px=length(fwidth(vF.xyz)),lg=step(1.5,vF.w),dn=clamp(vF.w-2.*lg,0.,1.);vec3 st=mix(vec3(1.,1.,.16),vec3(1.,.16,1.),dn);
  float k=lg>.5?150.:240.,a=(1.-smoothstep(.25,.9,px*k)),b=(1.-smoothstep(.25,.9,px*k*.45));vec3 q=vF.xyz+.006*vec3(sin(vF.z*40.),sin(vF.x*38.+vF.z*21.),sin(vF.y*33.));
  float n=(hn(q*k*st)-.5)*a+(hn(q*k*.45*st+7.)-.5)*b*.8;diffuseColor.rgb*=1.+n*(lg>.5?.34:.2);}`)
    .replace('#include <opaque_fragment>',`float rimF=1.-clamp(dot(normalize(vNormal),normalize(vViewPosition)),0.,1.);
 vec3 rimC=mix(diffuseColor.rgb,vec3(.62,.72,1.)*(.35+.65*dot(diffuseColor.rgb,vec3(.33))),uNight*.55);
 outgoingLight+=rimC*uRim*rimF*rimF*(.6+.4*rimF)+diffuseColor.rgb*uNight*.16+vec3(.55,.52,.6)*rimF*rimF*rimF*.05;
 #include <opaque_fragment>`)};m.customProgramCacheKey=()=>'hund-fell';return m}
 /* ---------- Bewegung ----------
    Kanäle: Zielhaltung Z (weich nachgeführt) + Überlagerung O (sofort: Gang, Wedeln, Zittern). Pfoten haben Ziele auf dem Boden (relativ zur Ruhelage). */
 const K={dy:0,dz:1,bp:2,bw:3,br:4,cp:5,cw:6,np:7,nw:8,nr:9,hp:10,hw:11,hr:12,jaw:13,zu:14,lid:15,oz:16,oL:17,oR:18,tp:19,tw:20,tc:21,tv:22,dx:23,ik:24,fu:25,fl:26,PF:27};   // ab PF: vier Pfoten × (x,y,z,Neigung), FL FR BL BR
 const NK=K.PF+16,BEINE=[['F','L'],['F','R'],['B','L'],['B','R']];
 const huell=(t,d,a=.3,b=a)=>Math.min(sst(0,a,t),1-sst(d-b,d,t)),zack=x=>Math.abs(((x%1)+1)%1*2-1);
 class Rig{constructor(d){this.B=d.bones.B;this.M=d.M;this.Q=d.Q;this.Z=new Float32Array(NK);this.O=new Float32Array(NK);this.p=new Float32Array(NK);this.f=new Float32Array(NK);this.t=Math.random()*9;this.ph=0;this.gg=0;this.zw=2;this.zt=9;this.m1=new THREE.Matrix4();this.m2=new THREE.Matrix4();this.m3=new THREE.Matrix4();this.v=new THREE.Vector3();this.oh=[0,0];this.erst=true;this.hoch=0;
   const M=this.M,B=this.B;for(const n of['FL','FR','BL','BR']){B['leg'+n].rotation.order='ZXY'}for(const n of['hals','head','tail','tail2','tail3','tail4','chest','body'])B[n].rotation.order='YXZ';
   const l=(a,b)=>Math.hypot(b[1]-a[1],b[2]-a[2]);this.LF=[l(M.sF,M.eF),l(M.eF,M.wF)];this.LB=[l(M.sB,M.eB),l(M.eB,M.wB)];this.lf=(this.LF[0]+this.LF[1])*.985;this.lb=(this.LB[0]+this.LB[1])*.985;
   this.sy=M.sF[1]-M.by;this.sz=M.sF[2]-M.zb*.6;   // Schulter vom Rumpfgelenk aus
   // Sitzen: Kruppe auf den Boden, so weit aufrichten, dass die Vorderbeine gestreckt stehen
   this.sitDy=M.R*.86-M.by;let a=.2;for(;a<1.02;a+=.02){if(M.by+this.sitDy+this.sy*Math.cos(a)+this.sz*Math.sin(a)>=this.lf+M.wF[1])break}this.sitA=a;
   this.lieDy=M.R*.9-M.by;const hub=(M.R*.92-M.by)/this.sz;this.bowA=Math.asin(cl(-hub,0,.62));
   this.rw=M.Q.rute==='ring'?.5:Math.atan2(M.TP[3][1]-M.TP[0][1],M.TP[0][2]-M.TP[3][2]);
   this.hz=M.kopf[2]-M.hals[2];this.hy=M.kopf[1]-M.hals[1];
   // Kopf auf den Boden: Winkel, um den Hals und Kopf sinken müssen
   this.senk=y0=>{const L=Math.hypot(this.hy,this.hz),a0=Math.atan2(this.hy,this.hz),h=M.hals[1]+y0;return cl(a0-Math.asin(cl((M.hr*.62-h)/L,-1,1)),0,1.9)}}
  // Nase auf Höhe y bringen, Kopf dabei um kn geneigt: liefert den Halswinkel
  nase(y,kn,bp=0,dy=0){const M=this.M,ny=M.nase[1]-M.kopf[1],nz=M.nase[2]-M.kopf[2],hy=M.hals[1]-M.by,hz=M.hals[2]-M.zb*.6,b=M.by+dy+hy*Math.cos(bp)-hz*Math.sin(bp)+ny*Math.cos(kn)-nz*Math.sin(kn);let a=0;for(;a<2;a+=.04)if(b+this.hy*Math.cos(a+bp)-this.hz*Math.sin(a+bp)<=y)break;return a}
  pf(i,x,y,z,n){const o=K.PF+i*4,Z=this.Z;Z[o]=x;Z[o+1]=y;Z[o+2]=z;Z[o+3]=n||0}
  // Grundhaltungen
  sitzen(w=1){const Z=this.Z,M=this.M,a=this.sitA*w,zs=M.zb*.6+this.sz*Math.cos(a)-this.sy*Math.sin(a);Z[K.dy]=this.sitDy;Z[K.bp]=-a;Z[K.np]=a*.2;Z[K.hp]=a*.72;Z[K.tp]=a-this.rw+.06;for(const i of[0,1])this.pf(i,(i?1:-1)*M.R*.12,0,zs-M.wF[2]+M.R*.06);for(const i of[2,3])this.pf(i,(i===2?1:-1)*M.R*.34,0,M.zb*.6+this.lb*.72-M.wB[2])}
  liegen(kopf=0){const Z=this.Z,M=this.M;Z[K.dy]=this.lieDy;Z[K.bp]=-.06;const zs=M.zb*.6+this.sz;for(const i of[0,1])this.pf(i,(i?-1:1)*M.R*.06,0,zs-M.wF[2]+this.lf*.86);for(const i of[2,3])this.pf(i,(i===2?1:-1)*M.R*.42,0,M.zb*.6+this.lb*.72-M.wB[2]);Z[K.tp]=-this.rw-.1;Z[K.tw]=.45;if(kopf){const s=this.senk(this.lieDy)*kopf;Z[K.np]=s;Z[K.hp]=-s*.92}}
  verbeugen(w=1){const Z=this.Z,M=this.M;Z[K.bp]=this.bowA*w;Z[K.dy]=.015*w;for(const i of[0,1])this.pf(i,(i?-1:1)*M.R*.16*w,0,this.lf*.72*w);Z[K.np]=-this.bowA*.75*w;Z[K.hp]=-this.bowA*.45*w;Z[K.tp]=.1*w}
  // Ein Bild: v = Tempo in Netz-Metern je Sekunde, dreh = Drehtempo, art = Haltung, akt/u/d = Einlage mit Zeit und Dauer, blick = Winkel zur Figur, freude 0..1
  schritt(dt,e){const Z=this.Z,O=this.O,M=this.M,Q=this.Q;Z.fill(0);O.fill(0);Z[K.ik]=1;const t=this.t+=dt,v=e.v||0,go=v>.04||Math.abs(e.dreh||0)>1.2,{art='steh',akt=null,u=0,d=1,blick=0,freude=.4}=e,E=akt?huell(u,d,Math.min(.35,d*.25)):0;let rate=e.rate||9,zu=0,hechel=e.hechel||0,wed=freude,wt=8+5*freude,atem=1.6;
   if(art==='sitz')this.sitzen();else if(art==='lieg')this.liegen();else if(art==='schlaf'){this.liegen(1);zu=1;wed=0;atem=.95;rate=3.4;Z[K.hr]=.12;Z[K.oz]=.1;
     // Träumen: ab und zu zucken Pfoten und Ohren
     const tr=sst(.82,.95,Math.sin(t*.31))*Math.sin(t*21);O[K.PF+1]+=Math.max(0,tr)*.012;O[K.PF+13]+=Math.max(0,-tr)*.01;O[K.oL]+=tr*.12}
   else if(art==='roll'){/* Netzstelle: eingerollt schlafen */this.liegen(.9);Z[K.cw]=.55;Z[K.nw]=.62;Z[K.hw]=.4;Z[K.tw]=1.05;Z[K.br]=.12;this.pf(0,-M.R*.2,0,this.lf*.45);this.pf(1,-M.R*.1,0,this.lf*.3);zu=1;wed=0;atem=.95;rate=3.4}
   else if(art==='schnupper'){const kn=.8,s=this.nase(M.R*.16,kn,.06);Z[K.np]=s;Z[K.hp]=kn-s-.06;Z[K.bp]=.06;O[K.nw]+=.3*Math.sin(t*1.7)+.12*Math.sin(t*4.1);O[K.hp]+=.05*Math.sin(t*19);O[K.jaw]+=.03*Math.sin(t*19);Z[K.tp]=.1;Z[K.oz]=.12;wed=.35}
   // Einlagen
   if(akt)switch(akt){
    case'schuetteln':{const q=sst(0,.12,u)*(1-sst(d-.35,d,u)),w=t*31;O[K.hr]+=.5*q*Math.sin(w);O[K.nr]+=.2*q*Math.sin(w-.5);O[K.br]+=.24*q*Math.sin(w-1.5);O[K.tw]+=.7*q*Math.sin(w-2.6);O[K.oL]+=1.0*q*(.5+.5*Math.sin(w));O[K.oR]+=1.0*q*(.5-.5*Math.sin(w));for(const i of[0,1,2,3])Z[K.PF+i*4]=(i%2?-1:1)*M.R*.16*q;Z[K.dy]=-.02*q;zu=q>.4;wed=0;break}
    case'kratzen':{this.sitzen(.8);const q=sst(.25,.6,u)*(1-sst(d-.45,d-.1,u)),w=Math.sin(t*27);Z[K.br]=.2*q;Z[K.nr]=-.3*q;Z[K.hr]=-.42*q;Z[K.nw]=.35*q;Z[K.np]+=.18*q;const o=K.PF+8;Z[o]=mix(Z[o],M.R*.55,q);Z[o+1]=(M.by*.95+.03)*q;Z[o+2]=mix(Z[o+2],M.zf*1.0-M.wB[2],q);Z[o+3]=-.8*q;O[o+1]+=.028*w*q;O[o+2]+=.02*w*q;O[K.hr]+=.05*w*q;O[K.oL]+=.3*Math.max(0,w)*q;zu=q>.5;wed=.1;break}
    case'spielen':{this.verbeugen(E);const h=Math.max(0,Math.sin(u*7.5))*(u%2.1<.9?1:0)*E;O[K.dy]+=.03*h;O[K.bw]+=.12*Math.sin(u*7.5)*E;hechel=1;wed=1.25;wt=16;Z[K.oz]=-.2*E;break}
    case'schwanz':{Z[K.cw]=.75*E;Z[K.nw]=.6*E;Z[K.hw]=.4*E;Z[K.tw]=-.9*E;wed=.1;hechel=1;break}
    case'strecken':{const a=huell(u,d*.55,.5),b=sst(d*.5,d*.62,u)*(1-sst(d-.4,d,u));this.verbeugen(a*1.12);Z[K.np]-=.22*a;O[K.dz]+=-.03*a;if(b>0){Z[K.dz]=M.R*.42*b;Z[K.bp]+=-.1*b;Z[K.dy]-=.012*b;Z[K.np]-=.3*b;for(const i of[2,3]){const q=i===2?sst(.02,.5,b):sst(.5,.98,b);Z[K.PF+i*4+2]=-M.R*.55*q;Z[K.PF+i*4+3]=.55*q}}O[K.jaw]+=.75*huell(u-d*.12,d*.32,.25);O[K.zu]+=.5*huell(u-d*.12,d*.32,.25);zu=a>.6;wed=.05;rate=5;break}
    case'gaehnen':{const a=huell(u,d,.45);Z[K.np]+=-.28*a;Z[K.hp]+=-.12*a;O[K.jaw]+=.85*a;O[K.zu]+=.8*a;O[K.hr]+=.05*Math.sin(u*6)*a;Z[K.oz]=.3*a;zu=a>.45;wed=.05;break}
    case'bellen':{const n=Math.floor(u/.42),q=u%.42,b=n<3?sst(0,.05,q)*(1-sst(.1,.24,q)):0;Z[K.np]+=-.2*E;O[K.jaw]+=.62*b;O[K.hp]+=-.18*b;O[K.dy]+=.016*b;O[K.dz]+=.02*b;O[K.bp]+=-.05*b;Z[K.oz]=-.2*E;wed=.7;wt=13;break}
    case'pfote':{this.sitzen();const q=sst(.15,.5,u)*(1-sst(d-.45,d-.1,u)),o=K.PF+4;Z[o+1]=this.lf*.62*q;Z[o+2]+=this.lf*.62*q;Z[o]=M.R*.1*q;Z[o+3]=-.35*q;O[o+1]+=.035*Math.sin(u*8)*q;Z[K.br]=.1*q;Z[K.hr]=.16*q;wed=1.1;hechel=.6;break}
    case'kopfschief':{Z[K.hr]=.5*E*(e.seite||1);Z[K.hp]+=-.05*E;Z[K.oz]=-.25*E;O[K.oL]+=.25*E;O[K.oR]+=.1*E;wed=.15;break}
    case'waelzen':{const q=sst(.1,.75,u)*(1-sst(d-.8,d-.1,u)),w=t*9.5;Z[K.br]=PI*q*(e.seite||1);Z[K.dy]=mix(0,M.R*1.12-M.by,sst(0,.5,q));Z[K.ik]=1-q;Z[K.fu]=q;Z[K.np]=.8*q;Z[K.hp]=-.45*q;O[K.bw]+=.16*Math.sin(w)*q;O[K.br]+=.2*Math.sin(w)*q;O[K.cw]+=-.25*Math.sin(w)*q;O[K.nw]+=.3*Math.sin(w-.8)*q;Z[K.tp]=.5*q;hechel=1.1*q;wed=.8;O[K.oL]+=-.6*q;O[K.oR]+=-.6*q;rate=7;break}
    case'buddeln':{const kn=.75,s=this.nase(M.R*.34,kn,.2,-.02);Z[K.bp]=.2*E;Z[K.dy]=-.02*E;Z[K.np]=s*E;Z[K.hp]=(kn-s-.2)*E;const w=t*17;for(const i of[0,1]){const q=Math.sin(w+i*PI),c=Math.cos(w+i*PI);O[K.PF+i*4+2]+=(M.R*.4+M.R*.55*q)*E;O[K.PF+i*4+1]+=Math.max(0,c)*M.R*.42*E;O[K.PF+i*4+3]+=.5*q*E}O[K.dy]+=.008*Math.sin(w*2)*E;O[K.hw]+=.05*Math.sin(w)*E;wed=1;wt=14;break}
    case'freuen':{const w=u*9,h=Math.max(0,Math.sin(w))*E;Z[K.bp]=-.12*E;O[K.dy]+=.07*h;O[K.bp]+=-.32*h;for(const i of[0,1]){O[K.PF+i*4+1]+=M.R*.95*h;O[K.PF+i*4+2]+=M.R*.35*h;O[K.PF+i*4+3]+=.9*h}Z[K.np]=.1*E;O[K.bw]+=.18*Math.sin(w*.5)*E;hechel=1;wed=1.5;wt=17;Z[K.oz]=.35*E;break}
    case'fressen':{const kn=.8,s=this.nase(.13,kn,.05);Z[K.np]=s*E;Z[K.hp]=(kn-s-.05)*E;Z[K.bp]=.05*E;O[K.jaw]+=.2*(.5+.5*Math.sin(t*13))*E;O[K.hp]+=.05*Math.sin(t*13)*E;wed=.7;break}}
   // Gangarten: Schritt, Trab, Galopp mit fließendem Wechsel. Eine Pfote steht fest, solange sie den Boden berührt.
   const vv=go?Math.max(v,Math.abs(e.dreh||0)*M.R*.45):0,bl=this.lf*.92,g1=bl*2.6,g2=bl*8.2,trab=sst(g1*.8,g1*1.25,vv),gal=sst(g2*.88,g2*1.15,vv);
   this.gg+=((vv>.04?1:0)-this.gg)*(1-Math.exp(-10*dt));const W=this.gg;
   if(W>.01&&this.p[K.ik]>.5){const du=mix(mix(.64,.5,trab),.34,gal),weg=Math.min(vv*.62*du*1.1,mix(mix(bl*.62,bl*.95,trab),bl*1.35,gal)),fr=Math.min(6.5,du*Math.max(vv,.05)/Math.max(weg,.02));this.ph=(this.ph+fr*dt)%1;const ph=this.ph,lift=mix(mix(.3,.42,trab),.6,gal)*bl;
    const off=[[.25,.5,.5],[.75,0,.6],[0,0,0],[.5,.5,.1]];const rw=e.rueck?-1:1;
    for(let i=0;i<4;i++){const o=off[i];let a=mix(o[0],o[1]===0&&o[0]>.5?1:o[1],trab);a=mix(a,o[2],gal);const f=(ph+a)%1,q=K.PF+i*4;let z,y=0,n=0;if(f<du){z=weg*(.5-f/du)}else{const s=(f-du)/(1-du),ss=s*s*(3-2*s);z=weg*(-.5+ss);y=lift*Math.sin(PI*Math.pow(s,.8))*(i<2?1:.85);n=(1.15*Math.sin(PI*s)*(1-s)+(i<2?.35:0)*Math.sin(PI*s))}O[q+1]+=y*W;O[q+2]+=z*W*rw;O[q+3]+=n*W;O[q]+=-(i%2?-1:1)*M.lx*.18*trab*W}
    const p2=ph*TAU;O[K.dy]+=(-.012*trab+(1-gal)*trab*.02*Math.cos(p2*2)+gal*.05*Math.sin(p2+.4))*W;O[K.bp]+=gal*.17*Math.sin(p2-1.1)*W;O[K.cp]+=gal*.24*Math.sin(p2-.2)*W;O[K.br]+=(1-gal)*.035*Math.sin(p2)*W;O[K.cw]+=(1-gal)*.05*Math.cos(p2)*W;O[K.bw]+=-(1-gal)*.035*Math.cos(p2)*W;
    O[K.np]+=(-gal*.24*Math.sin(p2-.6)+(1-trab)*.055*Math.sin(p2*2)+.12*trab+.12*gal)*W;O[K.hp]+=(-.1*trab-gal*.1)*W;O[K.oz]+=(.12*trab+.35*gal)*W;O[K.oL]+=(.1+.22*Math.sin(p2*2+1))*trab*W;O[K.oR]+=(.1+.22*Math.sin(p2*2+1.6))*trab*W;Z[K.tp]+=(.08*trab-.25*gal)*W;hechel=Math.max(hechel,trab*.35+gal*.7)}
   // Kopf zur Figur, Umschauen, Atmen, Wedeln, Zwinkern
   if(art!=='schlaf'&&art!=='roll'&&art!=='schnupper'&&!/schwanz|waelzen|buddeln|fressen|strecken/.test(akt||'')){const b=cl(blick,-1.25,1.25)*(1-.55*W);Z[K.nw]+=b*.5;Z[K.hw]+=b*.42;Z[K.cw]+=b*.1;Z[K.hr]+=.07*Math.sin(t*.53)*(1-W);Z[K.np]+=.03*Math.sin(t*.8)*(1-W)}
   O[K.cp]+=.012*Math.sin(t*atem*2.2);O[K.dy]+=.0022*Math.sin(t*atem*2.2);
   this.hoch+=((hechel>.3?1:0)-this.hoch)*(1-Math.exp(-4*dt));const he=this.hoch;O[K.jaw]+=he*(.24+.05*Math.sin(t*15));O[K.zu]+=he*(.85+.15*Math.sin(t*15));O[K.cp]+=he*.014*Math.sin(t*15);
   const ws=Math.sin(t*wt)*wed;O[K.tw]+=.42*ws;O[K.tv]+=.3*Math.sin(t*wt-.8)*wed;O[K.bw]+=.045*Math.sin(t*wt)*sst(.8,1.3,wed);Z[K.tp]+=.12*wed*(art==='lieg'?0:1);
   this.zw-=dt;if(this.zw<0){this.zw=2+Math.random()*4;this.zt=0}this.zt+=dt;const blinz=this.zt<.2?Math.sin(PI*this.zt/.2):0;Z[K.lid]=zu?1:0;
   this.ot=(this.ot||2)-dt;if(this.ot<0){this.ot=2.5+Math.random()*5;this.oz=0;this.os=Math.random()<.5}this.oz=(this.oz||0)+dt;if(this.oz<.3&&!W)O[this.os?K.oL:K.oR]+=.35*Math.sin(PI*this.oz/.3);
   // Zusammenführen
   const k=this.erst?1:1-Math.exp(-rate*dt),kl=this.erst?1:1-Math.exp(-14*dt),p=this.p,f=this.f;this.erst=false;for(let i=0;i<NK;i++){p[i]+=(Z[i]-p[i])*(i===K.lid?kl:k);f[i]=p[i]+O[i]}f[K.lid]=Math.min(1,Math.max(p[K.lid],blinz));
   // Ohren schwingen bei Hängeohren nach
   this.stelle()}
  stelle(){const B=this.B,f=this.f,M=this.M,Q=this.Q,R=n=>B[n].userData.rest,st=Q.ohr[0]==='s'&&Q.ohr!=='lang';
   B.body.position.set(R('body').x+f[K.dx],Math.max(M.R*.55,R('body').y+f[K.dy]),R('body').z+f[K.dz]);B.body.rotation.set(f[K.bp],f[K.bw],f[K.br]);B.chest.rotation.set(f[K.cp],f[K.cw],0);B.hals.rotation.set(f[K.np],f[K.nw],f[K.nr]);B.head.rotation.set(f[K.hp],f[K.hw],f[K.hr]);
   const ja=cl(f[K.jaw],0,.95),zu=cl(f[K.zu],0,1);B.jaw.rotation.x=ja*.62;B.zunge.scale.set(1,1,.62+.5*zu);B.zunge.position.z=R('zunge').z+M.Q.m[2]*(-.22+.42*zu);B.zunge.rotation.x=.42*zu*sst(.1,.4,ja);
   for(const n of['lidL','lidR']){const q=cl(f[K.lid],0,1);B[n].rotation.x=2.15*q;B[n].scale.setScalar(1+.05*Math.min(1,q*2.5));B[n].position.z=R(n).z-M.hr*.05*q;B[n.replace('lid','aug')].scale.set(1-.12*q,1-.12*q,1-.55*q)};
   const ol=cl(f[K.oL],-.7,1.3),or=cl(f[K.oR],-.7,1.3),oz=f[K.oz];if(st){B.earL.rotation.set(-oz*1.5,0,ol*-.35-.2*oz);B.earR.rotation.set(-oz*1.5,0,or*.35+.2*oz)}else{B.earL.rotation.set(oz*.7,0,Math.max(0,ol)*1.1+Math.min(0,ol)*.2);B.earR.rotation.set(oz*.7,0,-(Math.max(0,or)*1.1+Math.min(0,or)*.2))}
   const tw=f[K.tw],tv=f[K.tv],ring=Q.rute==='ring'?.35:1;B.tail.rotation.set(f[K.tp]*ring,tw*.62*ring,0);B.tail2.rotation.set(f[K.tc]+f[K.tp]*.16*ring,(tw*.26+tv*.3)*ring,0);B.tail3.rotation.set(f[K.tc],(tw*.2+tv*.45)*ring,0);B.tail4.rotation.set(f[K.tc],(tw*.15+tv*.5)*ring,0);
   // Beine: aus den Pfotenzielen rechnen
   const mb=this.m1.compose(B.body.position,this.q1||(this.q1=new THREE.Quaternion()).setFromEuler(B.body.rotation),this.e1||(this.e1=new THREE.Vector3(1,1,1)));this.q1.setFromEuler(B.body.rotation);mb.compose(B.body.position,this.q1,this.e1);
   const mc=this.m2.compose(B.chest.position,(this.q2||(this.q2=new THREE.Quaternion())).setFromEuler(B.chest.rotation),this.e1).premultiply(mb),ib=(this.i1||(this.i1=new THREE.Matrix4())).copy(mb).invert(),ic=(this.i2||(this.i2=new THREE.Matrix4())).copy(mc).invert(),v=this.v,ik=cl(f[K.ik],0,1);
   for(let i=0;i<4;i++){const[q,n]=BEINE[i],s=n==='L'?1:-1,h=q==='F',up=B['leg'+q+n],lo=B['low'+q+n],pa=B['paw'+q+n],w=h?M.wF:M.wB,o=K.PF+i*4,[l1,l2]=h?this.LF:this.LB,j=up.userData.rest;
    v.set(w[0]*s+f[o],w[1]+Math.max(0,f[o+1]),w[2]+f[o+2]).applyMatrix4(h?ic:ib).sub(j);const S=h?M.sF:M.sB,Ee=h?M.eF:M.eB;
    const rz=cl(Math.atan2(v.x-(w[0]-S[0])*s*.0,-v.y),-.75,.75)*(v.y<0?1:0),Y=-Math.hypot(v.x,v.y)*(v.y<0?1:-1),D=cl(Math.hypot(Y,v.z),Math.abs(l1-l2)+.004,(l1+l2)*.998),A=Math.atan2(v.z,-Y),be=Math.acos(cl((l1*l1+D*D-l2*l2)/(2*l1*D),-1,1)),U=A+(h?-1:1)*be;
    const kz=l1*Math.sin(U),ky=-l1*Math.cos(U),tz=Math.sin(A)*D,ty=-Math.cos(A)*D,Wi=Math.atan2(tz-kz,-(ty-ky)),U0=Math.atan2(Ee[2]-S[2],S[1]-Ee[1]),W0=Math.atan2(w[2]-Ee[2],Ee[1]-w[1]);
    let a=-(U-U0),b=-((Wi-W0)-(U-U0));b=Math.atan2(Math.sin(b),Math.cos(b));const par=f[K.bp]+(h?f[K.cp]:0);let c=-(a+b+par)+f[o+3];
    if(ik<1){/* frei in der Luft (auf dem Rücken) */const x=Math.sin(this.t*7+i*1.7),fa=h?-.55+.3*x:.5+.3*x,fb=h?1.35+.25*x:-1.2+.25*x,g=f[K.fu];a=mix(fa,a,ik);b=mix(fb,b,ik);c=mix(h?.7:-.2,c,ik)}
    up.rotation.set(a,0,rz*ik+(1-ik)*s*.35);lo.rotation.x=b;pa.rotation.x=cl(c,-1.6,1.7)}}
  // Sofort in eine Haltung springen (für Bilder)
  bild(e){this.erst=true;this.hoch=e.hechel?1:0;this.zw=9;this.zt=9;this.ot=9;this.oz=9;this.gg=0;this.schritt(.016,e)}}
 return{RASSEN,masse,baue,material,Rig}})();
