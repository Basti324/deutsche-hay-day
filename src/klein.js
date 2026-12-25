/* ===== KLEINE TIERE: Heinz' Kater und Willis Spatzen, modelliert wie die Hunde (hunde.js): weiche Grundkörper verschmelzen zu einer Oberfläche =====
   Gerechnet wird groß (Kater × 2,4, Spatz × 6), damit die Rundungen fein werden, und danach verkleinert. Blick nach +z. Gebaut wird erst, wenn man sie das erste Mal sieht. */
const KLEIN=(()=>{
 const PI=Math.PI,TAU=PI*2,cl=(v,a,b)=>v<a?a:v>b?b:v,mix=(a,b,k)=>a+(b-a)*k,sst=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)};
 const lin=h=>{const c=new THREE.Color(h);return[c.r,c.g,c.b]},mi=(c,q,a)=>{if(a>0){a=Math.min(1,a);for(let e=0;e<3;e++)c[e]=mix(c[e],q[e],a)}};
 const fk=(x,y,z,c,r,w=.15)=>1-sst(1-w,1+w,Math.hypot((x-c[0])/r[0],(y-c[1])/r[1],(z-c[2])/r[2]));
 // festes Kleinteil (Auge, Nase, Schnurrhaar) an einem Knochen
 function fest(out,g,bi,col,f){if(!g.index){const n=g.attributes.position.count,a=new Uint32Array(n);for(let i=0;i<n;i++)a[i]=i;g.setIndex(new THREE.BufferAttribute(a,1))}for(const a of Object.keys(g.attributes))if(a!=='position'&&a!=='normal')g.deleteAttribute(a);
  const p=g.attributes.position,n=p.count,C=new Float32Array(n*3),S=new Uint16Array(n*4),W=new Float32Array(n*4),A=new Float32Array(n*4),c=lin(col),q=[0,0,0];for(let i=0;i<n;i++){q[0]=c[0];q[1]=c[1];q[2]=c[2];if(f)f(p.getX(i),p.getY(i),p.getZ(i),q);C.set(q,i*3);S[i*4]=bi;W[i*4]=1;A[i*4+3]=-1}
  g.setAttribute('color',new THREE.BufferAttribute(C,3));g.setAttribute('skinIndex',new THREE.BufferAttribute(S,4));g.setAttribute('skinWeight',new THREE.BufferAttribute(W,4));g.setAttribute('aF',new THREE.BufferAttribute(A,4));out.push(g)}
 const _m=new THREE.Matrix4(),kug=(r,p,s=[1,1,1],w=[0,0,0],ws=18,hs=12)=>new THREE.SphereGeometry(r,ws,hs).applyMatrix4(_m.compose(new THREE.Vector3(...p),new THREE.Quaternion().setFromEuler(new THREE.Euler(...w)),new THREE.Vector3(...s)));
 const haar=(P,r)=>new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P.map(p=>new THREE.Vector3(...p))),8,r,4);
 // Oberfläche von vorn suchen
 const vorn=(f,x,y,z)=>{for(let i=0;i<120;i++){const d=f(x,y,z);if(d<.0005)break;z-=cl(d*.8,.0008,.02)}return z};
 let MT=null;const stoff=()=>MT||(MT=HUND.material(CHARS._tun.MAT.uRim,CHARS._tun.MAT.uNight));
 function haut(out,knochen,z,schatten=true){const g=mergeGeometries(out);out.forEach(q=>q.dispose());if(z!==1){g.scale(1/z,1/z,1/z)}g.computeBoundingSphere();if(!knochen)return g;
  for(const b of knochen){b.position.divideScalar(z)}const m=new THREE.SkinnedMesh(g,stoff());m.add(knochen[0]);m.updateMatrixWorld(true);m.bind(new THREE.Skeleton(knochen));m.castShadow=schatten;m.receiveShadow=true;m.frustumCulled=false;m.raycast=()=>{};return m}
 function knochen(defs){const L=[],B={},ix={};for(const[n,p,w]of defs){const b=new THREE.Bone(),q=B[p];b.rotation.order='YXZ';b.w=w;b.position.set(...(q?w.map((v,i)=>v-q.w[i]):w));if(q)q.add(b);ix[n]=L.length;B[n]=b;L.push(b)}return{L,B,ix}}

 /* ---------- DER KATER ----------
    Rot getigert, weiße Brust, weiße Pfoten, grüne Augen. art 'sitz' oder 'lauf' */
 const Z=2.4;
 function kater(art){const sitz=art==='sitz',G=new HUND.Guss(),v=(x,y,z)=>[x*Z,y*Z,z*Z],r=(...a)=>a.map(q=>q*Z),R=[.71,.3,.08],HE=[.93,.5,.19],WS=[1,.93,.82],DU=[.36,.1,.022],RO=[.93,.52,.42];
  const kx=0,ky=sitz?.372:.33,kz=sitz?.07:.262,hal=sitz?[0,.27,.035]:[0,.262,.17];
  const D=[['root',null,[0,0,0]],['leib','root',v(0,sitz?.1:.24,sitz?-.05:0)],['head','leib',v(0,ky-.045,kz-.035)],['ohrL','head',v(.042,ky+.045,kz-.01)],['ohrR','head',v(-.042,ky+.045,kz-.01)],['lidL','head',v(.0315,ky+.006,kz+.05)],['lidR','head',v(-.0315,ky+.006,kz+.05)]];
  const SW=sitz?[[.0,.045,-.15,.03],[.1,.03,-.145,.029],[.152,.027,-.06,.028],[.148,.026,.04,.027],[.095,.026,.118,.026],[.03,.027,.142,.021]]:[[0,.268,-.155,.024],[0,.29,-.215,.023],[0,.345,-.258,.022],[0,.41,-.262,.0215],[0,.468,-.236,.021],[0,.505,-.196,.017]];
  if(sitz)D.push(['s1','leib',v(.148,.026,.04)],['s2','s1',v(.095,.026,.118)]);else D.push(['s1','leib',v(...SW[0])],['s2','s1',v(...SW[2])],['s3','s2',v(...SW[3])]);
  const BE=[];if(!sitz)for(const[n,x,z]of[['VL',.043,.118],['VR',-.043,.118],['HL',.046,-.115],['HR',-.046,-.115]]){D.push([n,'leib',v(x,.2,z)],[n+'2',n,v(x,.105,z+(n[0]==='V'?.004:-.022))]);BE.push([n,x,z])}
  const{L,B,ix}=knochen(D);
  if(sitz){G.e('leib',R,v(0,.09,-.062),r(.098,.09,.1),.06);G.c('leib',R,v(0,.13,-.045),v(0,.245,.022),.09*Z,.066*Z,.08);G.e('leib',R,v(0,.2,.04),r(.062,.085,.05),.07);
   for(const s of[-1,1]){G.e('leib',R,v(s*.068,.078,-.028),r(.052,.07,.088),.05,[-.25,0,0]);G.c('leib',R,v(s*.034,.19,.052),v(s*.034,.035,.088),.029*Z,.0215*Z,.045);G.e('leib',WS,v(s*.035,.02,.103),r(.026,.019,.034),.03);G.e('leib',WS,v(s*.085,.018,.052),r(.025,.0175,.044),.03);
    for(const q of[-1,0,1])G.e('leib',WS,v(s*.035+q*.0145,.0155,.128),r(.0095,.0125,.013),.01)}}
  else{G.c('leib',R,v(0,.236,.1),v(0,.242,-.1),.073*Z,.069*Z,.05);G.e('leib',R,v(0,.232,.125),r(.066,.078,.062),.05);G.e('leib',R,v(0,.243,-.115),r(.07,.073,.062),.05);
   for(const[n,x,z]of BE){const h=n[0]==='H',s=x>0?1:-1;G.e(n,R,v(x,h?.2:.195,z),r(h?.04:.034,h?.066:.056,h?.057:.043),.05);G.c(n,R,v(x,h?.17:.165,z+(h?.012:0)),v(x,.105,z+(h?-.024:.004)),(h?.032:.0265)*Z,.0205*Z,.03);G.c(n+'2',R,v(x,.105,z+(h?-.024:.004)),v(x,.028,z+(h?-.012:.006)),.0205*Z,.0175*Z,.02);G.e(n+'2',WS,v(x,.0185,z+(h?.004:.022)),r(.0235,.0185,.033),.025);for(const q of[-1,0,1])G.e(n+'2',WS,v(x+q*.0135,.015,z+(h?.032:.05)),r(.009,.012,.012),.01)}}
  G.c('leib',R,v(...hal),v(0,ky-.03,kz-.025),(sitz?.06:.052)*Z,.047*Z,.06);
  // Kopf: runder Schädel, breite Backen, kleine Schnauze
  G.e('head',R,v(0,ky,kz),r(.08,.068,.067),.05);for(const s of[-1,1]){G.e('head',R,v(s*.04,ky-.02,kz+.02),r(.042,.035,.036),.045);G.e('head',WS,v(s*.0155,ky-.025,kz+.062),r(.0205,.0165,.0175),.02)}G.e('head',R,v(0,ky-.006,kz+.052),r(.017,.02,.024),.03);G.e('head',WS,v(0,ky-.04,kz+.048),r(.018,.013,.02),.02);
  for(const[s,n]of[[1,'ohrL'],[-1,'ohrR']])G.c(n,R,v(s*.044,ky+.036,kz-.008),v(s*.058,ky+.087,kz-.012),.031*Z,.0095*Z,.022);
  for(let i=0;i<SW.length-1;i++)G.c(sitz?i<3?'leib':i<4?'s1':'s2':i<2?'s1':i<3?'s2':'s3',i===SW.length-2?WS:R,v(...SW[i]),v(...SW[i+1]),SW[i][3]*Z,SW[i+1][3]*Z,.02);
  const ra=HUND.rausch,streif=(u,b)=>sst(.38-b,.62,Math.abs(((u%1)+1)%1*2-1));
  const mal=(x,y,z,nx,ny,nz,b,c)=>{x/=Z;y/=Z;z/=Z;const ax=Math.abs(x),w=(ra(x*60+3,y*60,z*60)-.5)*.35,hd=b==='head'||b.startsWith('ohr');
   if(hd){const X=ax,Y=y-ky,Zk=z-kz;mi(c,HE,fk(X,Y,Zk,[.04,-.018,.045],[.04,.034,.04],.4)*.6);
    // Stirn: drei Streifen, die ein M bilden, dazu zwei Wangenstreifen
    const st=sst(.03,.07,Y)*(1-sst(.05,.075,Math.abs(X-.0)*1));mi(c,DU,sst(.62,.95,Math.cos((X-.0)*TAU/.026))*sst(.022,.036,Y)*(1-sst(.03,.045,X))*sst(-.06,0,Zk)*.8);mi(c,DU,sst(.35,.8,Math.sin(Y*150-X*80+1.4))*sst(.046,.06,X)*(1-sst(-.002,.02,Y))*(1-sst(.02,.05,Zk))*.75);mi(c,DU,sst(.4,.85,Math.sin(Zk*130+1+w*2))*sst(.03,.05,Y)*(1-sst(-.02,.0,Zk))*.7);
    mi(c,WS,Math.max(fk(X,Y,Zk,[.012,-.032,.066],[.031,.02,.032],.25),fk(X,Y,Zk,[0,-.052,.035],[.045,.022,.05],.3)));mi(c,WS,fk(X,Y,Zk,[0,-.004,.075],[.0075,.026,.03],.4)*.85);mi(c,HE,fk(X,Y,Zk,[.03,.024,.05],[.017,.009,.03],.4)*.7);
    if(b.startsWith('ohr')&&nz>.25){const u=(Y-.036)/.06;mi(c,RO,sst(.2,.55,nz)*sst(-.05,.15,u)*sst(1,.72,u)*sst(.021*(1.05-u),.012*(1.05-u),Math.abs(X-(.043+.017*u)))*.95)}
    return 0}
   if(b[0]==='s'&&b.length===2||b==='leib'&&(sitz?z<-.1&&y<.07&&ax>.02||ax>.115&&y<.06:z<-.18)){if(c[0]<.9)mi(c,DU,streif((sitz?Math.atan2(z,x)*1.55:(y*9+z*-3))+w*.4,.1)*.8);return 0}
   // Rumpf: Aalstrich und senkrechte, leicht gebogene Tigerstreifen, Bauch und Brust hell
   if(!/^[VH][LR]/.test(b)||y>.13){const u=sitz?(y-.03)*13+z*6-ax*3:z*13+Math.sin(y*20)*.25;mi(c,DU,streif(u+w*.7,.1)*sst(sitz?.024:.014,.045,ax+(ny>.6?.03:0))*sst(-.75,-.1,ny+.35)*.95);if(!sitz)mi(c,DU,sst(.78,.95,ny)*(1-sst(.008,.022,ax))*.8);else mi(c,DU,sst(-.2,-.7,nz)*(1-sst(.01,.026,ax))*.8)}
   else mi(c,DU,streif(y*17+w,.05)*.7*sst(.05,.07,y));
   mi(c,HE,sst(-.25,-.85,ny)*.7);if(sitz)mi(c,WS,fk(ax,y,z,[0,.215,.098],[.044,.105,.055],.3));else mi(c,WS,fk(ax,y,z,[0,.215,.19],[.04,.06,.05],.35));
   mi(c,WS,sst(.052,.036,y+w*.02)*(sitz?sst(.03,.06,z)*(1-0):1));return 1};
  const out=[],f=HUND.netz(G,.019,(x,y,z)=>.0035*(ra(x*46,y*30,z*46)-.42)*2,mal,ix,out);
  // Ohrmuscheln innen flacher
  {const g=out[0],p=g.attributes.position,n=g.attributes.normal;for(let i=0;i<p.count;i++){const X=Math.abs(p.getX(i))/Z,Y=p.getY(i)/Z-ky,q=p.getZ(i)/Z-kz;if(Y<.05||X<.02||X>.085||Math.abs(q)>.05)continue;const u=cl((Y-.05)/.042,0,1);if(n.getZ(i)>.1)p.setZ(i,p.getZ(i)-.016*Z*sst(0,.35,u)*sst(1.05,.7,u)*sst(.018,.004,Math.abs(X-(.048+.014*u))))}g.computeVertexNormals()}
  // Augen: schräg, grün, senkrechte Pupille; Lid zum Blinzeln
  const H=ix.head,ex=.0315,ey=ky+.006,er=.0165;for(const s of[-1,1]){const ez=vorn(f,s*ex*Z,ey*Z,(kz+.14)*Z)/Z-er*.55,yw=s*.34,o=(a,b,c)=>{const q=new THREE.Vector3(a,b,c).applyEuler(new THREE.Euler(-.08,yw,0));return v(s*ex+q.x,ey+q.y,ez+q.z)};
   fest(out,kug(er*1.13*Z,o(0,0,0),[1.1,.97,.95],[0,yw,s*.22]),H,'#2a1008');fest(out,kug(er*Z,o(0,0,er*.19),[1.08,.95,.95],[0,yw,s*.22],22,16),H,'#93b83a',(x,y,z,c)=>{const t=sst(ey+.012,ey-.012,y/Z);c[0]=mix(.16,.58,t);c[1]=mix(.3,.68,t);c[2]=mix(.05,.12,t)});
   fest(out,kug(er*.66*Z,o(0,0,er*.8),[.62,1.16,.62],[0,yw,0]),H,'#080504');fest(out,kug(er*.23*Z,o(er*.3,er*.36,er*1.17),[1,1,.6],[0,yw,0],10,8),H,'#ffffff');fest(out,kug(er*.11*Z,o(-er*.3,-er*.3,er*1.15),[1,1,.6],[0,yw,0],8,6),H,'#ffffff');
   {const b=B[s>0?'lidL':'lidR'],h=b.parent.w,w=v(s*ex,ey,ez),g=new THREE.SphereGeometry(er*1.2*Z,18,8,0,TAU,0,PI*.5).applyMatrix4(_m.compose(new THREE.Vector3(...w),new THREE.Quaternion().setFromEuler(new THREE.Euler(-1.02,yw,-s*.12)),new THREE.Vector3(1.08,.96,1)));b.position.set(w[0]-h[0],w[1]-h[1],w[2]-h[2]);fest(out,g,ix[s>0?'lidL':'lidR'],'#e08a3a')}
   // Schnurrhaare
   for(let i=0;i<3;i++){const y0=ky-.021-i*.0055,x0=.024+i*.001,z0=vorn(f,s*x0*Z,y0*Z,(kz+.14)*Z)/Z;fest(out,haar([v(s*x0,y0,z0-.002),v(s*(x0+.032),y0+.004-i*.005,z0+.003),v(s*(x0+.066),y0-.003-i*.01,z0-.014)],.0011*Z),H,'#fff8ee')}}
  {const ny=ky-.0135,nz=vorn(f,0,ny*Z,(kz+.14)*Z)/Z;fest(out,kug(.0088*Z,v(0,ny,nz-.001),[1.15,.8,.7]),H,'#e07f78');for(const s of[-1,1])fest(out,haar([0,.4,1].map(u=>{const x=s*u*.0165,y=ny-.0115-.007*Math.sin(u*PI*.8)+.001;return v(x,y,vorn(f,x*Z,y*Z,(kz+.14)*Z)/Z+.0004)}),.0011*Z),H,'#7a3320');fest(out,haar([0,1].map(u=>{const y=ny-.004-.008*u;return v(0,y,vorn(f,0,y*Z,(kz+.14)*Z)/Z+.0004)}),.001*Z),H,'#7a3320')}
  const m=haut(out,L,Z);m.B=B;return m}

 /* ---------- DER SPATZ ----------
    Haussperling, Männchen: graue Kappe, kastanienbrauner Nacken, schwarzer Latz, helle Wangen, gestreifter Rücken. Teile: leib (Flügel angelegt), rumpf (ohne Flügel, zum Fliegen), kopf, flL, flR */
 const Q=6;
 function spatz(teil){const G=new HUND.Guss(),v=(x,y,z)=>[x*Q,y*Q,z*Q],r=(...a)=>a.map(q=>q*Q),ra=HUND.rausch,BR=lin('#a9683a'),KA=lin('#7d3c1c'),GR=lin('#8f8a83'),SC=lin('#1d1613'),HL=lin('#efe4d0'),BA=lin('#d3c6b1'),DB=lin('#4a2c1a'),BN=lin('#c98a66'),out=[],ix={a:0};
  if(teil==='kopf'){// Ursprung = Halsansatz
   G.e('a',GR,v(0,.022,.008),r(.043,.041,.044),.05);G.e('a',HL,v(0,.006,.012),r(.041,.03,.04),.05);G.c('a',SC,v(0,.016,.045),v(0,.0125,.074),.0135*Q,.0035*Q,.02);
   const f=HUND.netz(G,.022,null,(x,y,z,nx,ny,nz,b,c)=>{x=Math.abs(x)/Q;y/=Q;z/=Q;if(z>.052&&x<.016&&Math.hypot(x,y-.014)<.02){c[0]=.055;c[1]=.045;c[2]=.045;return 0}const nb=HL.slice();mi(nb,GR,.0);c[0]=nb[0];c[1]=nb[1];c[2]=nb[2];
     mi(c,KA,sst(.018,.026,y+ .1*Math.max(0,-z))*sst(.012,.026,x+Math.max(0,-z)*.6));mi(c,KA,sst(-.012,-.026,z)*sst(-.004,.01,y));mi(c,GR,sst(.034,.044,y)*sst(.03,.02,x)*sst(-.02,-.008,z));
     mi(c,SC,fk(x,y,z,[.026,.022,.044],[.018,.008,.022],.35));mi(c,SC,fk(x,y,z,[0,-.008,.045],[.021,.022,.028],.25));return 0},ix,out);
   for(const s of[-1,1]){const ez=.034,ex=.038;let x=ex;for(let i=0;i<40&&f(s*x*Q,.0255*Q,ez*Q)>0;i++)x-=.0006;fest(out,kug(.0092*Q,v(s*(x-.003),.0255,ez),[1,1,1]),0,'#0c0806');fest(out,kug(.0026*Q,v(s*(x+.0036),.0285,ez+.0035),[1,1,1],[0,0,0],8,6),0,'#ffffff')}
   return haut(out,null,Q)}
  if(teil==='flL'||teil==='flR'){// Ursprung = Schulter, Flügel zeigt nach außen
   const s=teil==='flL'?1:-1;G.e('a',BR,v(s*.034,.002,-.004),r(.042,.0085,.03),.03);for(let i=0;i<7;i++){const u=i/6,x=.03+.07*u,l=.062-.012*u,a=-.15+.75*u;G.c('a',DB,v(s*x*.9,-.001+.0006*i,-.004),v(s*(x+Math.sin(a)*l),-.002,-.004-Math.cos(a)*l),.011*Q,.0052*Q,.016,1.1)}
   HUND.netz(G,.026,null,(x,y,z,nx,ny,nz,b,c)=>{x=s*x/Q;z/=Q;mi(c,BR,sst(-.022,-.01,z)*.9);mi(c,HL,fk(x,0,z,[.042,0,-.021],[.03,1,.005],.4)*.95);mi(c,SC,sst(.6,.8,Math.sin(x*420))*sst(-.02,-.03,z)*.45);if(ny<-.3)mi(c,BA,.65);return 0},ix,out);const g=out[0],p=g.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,p.getY(i)*.55);g.computeVertexNormals();return haut(out,null,Q)}
  // Rumpf: rund wie ein Ei, Brust nach vorn, Schwanz leicht angehoben
  G.e('a',BR,v(0,.082,0),r(.058,.056,.068),.06,[-.3,0,0]);G.e('a',BA,v(0,.074,.026),r(.052,.052,.046),.06);G.c('a',BR,v(0,.105,.034),v(0,.122,.05),.04*Q,.036*Q,.06);G.c('a',BR,v(0,.077,-.045),v(0,.075,-.088),.033*Q,.016*Q,.05);
  for(const i of[-1,0,1])G.c('a',DB,v(i*.006,.077,-.08),v(i*.015,.082,-.148),.0115*Q,.0085*Q,.014);
  if(teil==='leib')for(const s of[-1,1]){G.e('a',BR,v(s*.047,.09,-.004),r(.017,.034,.05),.03,[-.34,s*.12,0]);G.c('a',DB,v(s*.046,.083,-.035),v(s*.02,.088,-.098),.0165*Q,.006*Q,.022)}
  for(const s of[-1,1])G.e('a',BA,v(s*.022,.04,.002),r(.016,.02,.018),.03);
  const fl=teil==='leib';HUND.netz(G,.027,null,(x,y,z,nx,ny,nz,b,c)=>{const ax=Math.abs(x)/Q;y/=Q;z/=Q;const w=(ra(x*8,y*48,z*48)-.5);
    const bauch=sst(.12,-.35,ny-nz*.45+(fl&&ax>.045&&y>.062?.9:0))*(z>-.085?1:0),schw=z<-.088;if(schw){mi(c,DB,1);mi(c,BR,sst(.5,.9,Math.sin(ax*900))*.4);return 0}mi(c,BR,1);
    // Rücken: dunkle Längsstreifen, Flügel mit weißer Binde und dunklen Schwingen
    mi(c,SC,sst(.35,.85,Math.sin(ax*520+.6))*sst(.2,.6,ny)*(1-sst(.03,.036,ax))*.8*sst(-.075,-.05,z));
    if(fl&&ax>.036&&ny>-.55){mi(c,KA,sst(-.02,.01,z)*.75);mi(c,HL,sst(.0085,.004,Math.abs(z+.012+(y-.09)*.5))*sst(.04,.046,ax));mi(c,DB,sst(-.022,-.034,z)*.8);mi(c,BR,sst(.5,.9,Math.sin((y*1.1+ax*.4)*640))*sst(-.03,-.045,z)*.55)}
    mi(c,BA,bauch);mi(c,HL,bauch*sst(.03,0,ax)*.5);mi(c,SC,fk(ax,y,z,[0,.108,.08],[.023,.03,.03],.3));mi(c,KA,sst(.112,.128,y)*sst(.03,.0,z));for(let e=0;e<3;e++)c[e]*=1+w*.16;return 0},ix,out);
  for(const s of[-1,1]){fest(out,haar([v(s*.02,.032,.004),v(s*.022,.016,-.003),v(s*.023,.004,.006)],.0032*Q),0,'#b9785a');for(const[a,l]of[[-.45,.02],[0,.023],[.45,.02],[PI,.014]])fest(out,haar([v(s*.023,.0035,.006),v(s*.023+Math.sin(a)*l*.5,.0042,.006+Math.cos(a)*l*.5),v(s*.023+Math.sin(a)*l,.0022,.006+Math.cos(a)*l)],.0024*Q),0,'#b9785a')}
  return haut(out,null,Q)}
 return{kater,spatz,stoff}})();
