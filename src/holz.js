/* HOLZ: Bäume fällen, Stämme zersägen, Kleinholz hacken. Überall dieselbe Bewegung, auch beim Blitzbaum in der normalen Version.
   Der Baum wird an der Schnittstelle wirklich geteilt (zerlege): unten der Stumpf, oben der Rest, dazwischen ein Stück Stamm, in dem Kerbe oder Sägeschnitt wachsen.
   Alles läuft auf einer Uhr (S.t): ansetzen, schlagen oder sägen, knacken, kippen, aufschlagen, in Stücke zerfallen, einsammeln.
   ui.js (Aufräumen) und game.js (Blitzbaum, alter Obstbaum) rufen hind() und baum(); chars.js ruft pose() und nach(). */
const HOLZ=(()=>{
 const PI=Math.PI,TAU=PI*2,cl=(v,a,b)=>v<a?a:v>b?b:v,mix=(a,b,t)=>a+(b-a)*t,sst=(a,b,t)=>{t=cl((t-a)/(b-a),0,1);return t*t*(3-2*t)},rr=(a,b)=>a+Math.random()*(b-a),
  berg=(a,b,c,d,t)=>sst(a,b,t)*(1-sst(c,d,t)),zf=i=>(i*.618)%1;
 const HY=0,HZ=1,TP=4,TY=5,TR=6,NP=7,NY=8,NR=9,LLP=14,LRP=15,LLA=16,LRA=17;
 const laut=n=>{if(typeof LIFE!=='undefined')LIFE.play(n)};
 const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),UP=V(0,1,0);
 let K=null,I=null,S=null;const inn=()=>I||(I=CHARS._tun);
 const _m=new THREE.Matrix4(),_n=new THREE.Matrix4(),_p=V(),_q=new THREE.Quaternion(),_s=V(),_v=V(),_w=V(),_u=V(0,-1,0);
 const add=(a,b,k=1)=>a.clone().addScaledVector(b,k),lin=(a,b,t)=>a.clone().lerp(b,t);
 const F={span:new THREE.Color('#f3d9a6'),span2:new THREE.Color('#d9ae74'),rinde:new THREE.Color('#8a6a4c'),mehl:new THREE.Color('#f6e0b0'),schnee:new THREE.Color('#f4f8ff'),staub:new THREE.Color('#cdb894')};
 const LAUB={fruehling:['#8fc04a','#6fa63a'],sommer:['#6d9c3a','#557f2e'],herbst:['#d98a35','#c4602c'],winter:['#f4f8ff','#e3ebf5']};let LF={};
 const laubF=()=>{const s=K.SEA;return(LF[s]||(LF[s]=(LAUB[s]||LAUB.sommer).map(c=>new THREE.Color(c))))[Math.random()<.5?0:1]};
 const krume=(x,y,z,vx,vy,vz,s,c,l,a)=>inn().kruemel(x,y,z,vx,vy,vz,s,c,l,a);
 const wolke=(p,n,col,s,v,art=0,life=.6,r=.1)=>{for(let i=0;i<n;i++){const a=rr(0,TAU),q=rr(.3,1)*v;krume(p.x+Math.sin(a)*r,p.y+rr(-r,r)*.5,p.z+Math.cos(a)*r,Math.sin(a)*q,rr(.5,1.4)*v,Math.cos(a)*q,s*rr(.7,1.3),typeof col==='function'?col():col,life*rr(.7,1.2),art)}};

 /* ---------- WERKZEUG ---------- */
 const EISEN=[.8,.87,.93],STIEL=[1.3,1.03,.7],AXL=1.2,SGL=1.5;
 const TEILE={
  // Axt: Stiel entlang +y, Kopf oben, Schneide nach +x
  axt(b,C){K.ast(b,[[-.012,0,0],[.012,.4,0],[-.008,.85,0],[0,1.24,0]],.034,.029,C.wd,STIEL,9);b.orb(.045,C.wd,-.014,.01,0,1.2,.8,.9,STIEL,9);
   const s=new THREE.Shape();s.moveTo(-.1,-.055);s.lineTo(.03,-.05);s.quadraticCurveTo(.1,-.07,.15,-.15);s.quadraticCurveTo(.2,0,.15,.135);s.quadraticCurveTo(.09,.065,.03,.055);s.lineTo(-.1,.055);s.closePath();
   let s_=1.35;const keil=(sc,d,t,p)=>{const g=new THREE.ExtrudeGeometry(sc,{depth:1,bevelEnabled:false,curveSegments:8}),a=g.attributes.position;for(let i=0;i<a.count;i++){const x=a.getX(i);a.setXYZ(i,x*s_,a.getY(i)*s_,(a.getZ(i)-.5)*d*(x<.03?1:Math.max(.08,1-(x-.03)/.135)))}g.computeVertexNormals();b.g(g,p,0,AXL,0,0,0,0,1,1,1,t)};
   keil(s,.08,EISEN.map(v=>v*.62),C.sn);const e=new THREE.Shape();e.moveTo(.112,-.1);e.quadraticCurveTo(.13,-.12,.152,-.153);e.quadraticCurveTo(.204,0,.152,.138);e.quadraticCurveTo(.125,.1,.112,.085);e.quadraticCurveTo(.15,0,.112,-.1);keil(e,.095,[1.02,1.08,1.12],C.wh);
   b.boxC(.03,.02,.03,C.wd,0,AXL+.085,0,0,0,0,[1.5,1.2,.8],.006)},
  // Große Handsäge: Blatt entlang +x, Zähne nach −y, hinten der Bügelgriff, darauf ein Knauf für die zweite Hand
  saege(b,C){const s=new THREE.Shape(),N=42;s.moveTo(0,.012);for(let i=0;i<N;i++){s.lineTo((i+.5)/N*SGL,-.012);s.lineTo((i+1)/N*SGL,.012)}s.lineTo(SGL,.07);s.quadraticCurveTo(SGL*.5,.155,0,.19);s.closePath();const g=new THREE.ExtrudeGeometry(s,{depth:.014,bevelEnabled:false,curveSegments:10});g.translate(0,0,-.007);b.g(g,C.wh,0,0,0,0,0,0,1,1,1,[.8,.86,.9]);
   for(let i=0;i<3;i++)b.cylC(.013,.013,.03,C.sn,.04+i*.05,.1-.02*(i%2),0,PI/2,0,0,8,[1.2,.95,.5]);
   b.boxC(.16,.17,.04,C.wd2,-.03,.1,0,0,0,0,[1.5,1.05,.68],.015);K.ast(b,[[-.08,.17,0],[-.19,.17,0],[-.225,.08,0],[-.18,-.005,0],[-.08,.03,0]],.026,.026,C.wd2,[1.55,1.1,.72],9);
   b.cylC(.02,.024,.13,C.wd2,.03,.235,0,0,0,0,9,[1.5,1.05,.68]);b.orb(.036,C.wd2,.03,.305,0,1,.8,1,[1.55,1.1,.72],10)},
  // Rundholz: Länge 1 entlang +y, Halbmesser 1, helle Schnittflächen mit Jahresringen
  scheit(b,C){b.g(new THREE.CylinderGeometry(1,1,1,14,1,true),C.wd2,0,0,0,0,0,0,1,1,1,[1.12,.98,.86]);kopf(b,C)},
  rinde(b,C){b.g(new THREE.CylinderGeometry(1,1,1,14,1,true),C.wh,0,0,0,0,0,0,1,1,1,[.30,.105,.04]);for(let i=0;i<9;i++){const a=i*.698,l=.3+.5*zf(i*3);b.boxC(.07,l,.07,C.wh,Math.sin(a)*.985,zf(i)*(1-l)-(1-l)/2,Math.cos(a)*.985,0,a,0,[.2,.066,.028])}kopf(b,C)},
  birke(b,C){b.g(new THREE.CylinderGeometry(1,1,1,14,1,true),C.wh,0,0,0,0,0,0,1,1,1,[1.02,1,.95]);for(let i=0;i<9;i++){const a=i*2.4,y=zf(i)*.8-.4;b.boxC(.5,.025,.06,C.dk,Math.sin(a),y,Math.cos(a),0,a,0,.8)}kopf(b,C)},
  kohl(b,C){b.g(new THREE.CylinderGeometry(1,1,1,14,1,true),C.dk,0,0,0,0,0,0,1,1,1,[.62,.55,.5]);kopf(b,C)},
  // Wurzelstock, eine Hälfte: flache helle Seite bei x=0, Wurzeln nach außen; Schnittfläche für gekappte Ruten
  halb(b,C){halbStock(b,C,C.wd2,[.95,.8,.66])},halbk(b,C){halbStock(b,C,C.wd,[.17,.15,.15])},
  schnitt(b,C){b.g(new THREE.CylinderGeometry(1,1,.12,12),C.wh,0,0,0,0,0,0,1,1,1,[.93,.7,.38]);b.g(new THREE.CylinderGeometry(.5,.5,.14,10),C.wh,0,0,0,0,0,0,1,1,1,[.72,.49,.24])},
  mehl(b,C){b.blob(1,C.wh,0,0,0,1.15,.42,1,[1.0,.8,.5],.25,3,2);for(let i=0;i<12;i++){const a=i*2.4,q=1.05+.09*i/3;b.blob(.13,C.wh,Math.cos(a)*q,0,Math.sin(a)*q,1.2,.5,1,[1.0,.82,.52],.3,i,0)}},
  splitter(b,C){for(let i=0;i<7;i++){const h=.5+.5*zf(i*3);b.g(new THREE.ConeGeometry(.09,h,4),C.wh,(i-3)*.27,h/2-.05,.06*Math.sin(i*2),.12*Math.sin(i*3),0,.1*Math.cos(i*2),1,1,.7,i%3?[.92,.69,.36]:[.7,.48,.23])}},
  // Span: kleiner heller Keil
  span(b,C){b.boxC(1,.22,.55,C.wh,0,0,0,0,0,0,[.9,.66,.33]);b.boxC(.6,.16,.4,C.wh,.55,.05,0,0,0,.25,[.95,.74,.42])}};
 function kopf(b,C){for(const s of[-1,1])for(const[r,t,d]of[[.985,[.42,.27,.14],0],[.9,[.9,.67,.35],.004],[.62,[.7,.48,.23],.008],[.55,[.92,.69,.37],.012],[.26,[.66,.45,.21],.016]])b.g(new THREE.CircleGeometry(r,16),C.wh,0,s*(.5+d),0,-s*PI/2,0,0,1,1,1,t)}
 function halbStock(b,C,pal,t){const g=new THREE.SphereGeometry(1,12,9,PI/2,PI),a=g.attributes.position;for(let i=0;i<a.count;i++){const x=Math.abs(a.getX(i)),y=a.getY(i),z=a.getZ(i),k=1+.1*Math.sin(z*7+y*5)+.07*Math.sin(x*9);a.setXYZ(i,x*.33*k,y*.21*(1+.12*Math.sin(z*9+x*6)),z*.31*k)}
  if(g.index){const I=g.index;/* Umlaufsinn richten */const n=g.attributes.normal;g.computeVertexNormals();if(n.getX(60)*a.getX(60)<0){for(let i=0;i<I.count;i+=3){const v=I.getX(i);I.setX(i,I.getX(i+1));I.setX(i+1,v)}g.computeVertexNormals()}}b.g(g,pal,0,0,0,0,0,0,1,1,1,t);
  const d=new THREE.CircleGeometry(1,18);b.g(d,C.wh,.002,0,0,0,-PI/2,0,.3,.2,1,[.9,.66,.35]);b.g(new THREE.CircleGeometry(1,14),C.wh,-.002,.01,.02,0,-PI/2,0,.17,.1,1,[.68,.45,.21]);
  for(let i=0;i<5;i++){const w=(i-2)*.62,c=Math.cos(w),e=Math.sin(w),l=.24+.12*zf(i*3);K.ast(b,[[c*.2,-.05,e*.2],[c*(.3+l*.4),-.12-.03*(i%2),e*(.3+l*.4)],[c*(.3+l),-.27-.05*zf(i),e*(.3+l)]],.055,.012,pal,t,5)}}
 const NZ={};
 function netz(n){let d=NZ[n];if(d)return d;const b=new K.Bd(false);TEILE[n](b,K.C);const cap=n==='schnitt'?48:/scheit|birke|kohl|rinde/.test(n)?9:n==='span'?70:2,m=new THREE.InstancedMesh(b.geo(),K.W.mats.base,cap);m.name='holz-'+n;m.frustumCulled=false;m.raycast=()=>{};m.count=0;m.visible=false;m.receiveShadow=true;m.castShadow=n!=='mehl';WORLD.scene.add(m);return NZ[n]={m,n:0,cap}}
 const legM=(n,M)=>{const d=netz(n);if(d.n<d.cap)d.m.setMatrixAt(d.n++,M)},leer=()=>{for(const k in NZ)NZ[k].n=0},voll=()=>{for(const k in NZ){const d=NZ[k];if(d.m.count||d.n){d.m.count=d.n;d.m.visible=d.n>0;d.m.instanceMatrix.needsUpdate=true}}};
 // Lage aus Richtungen: y und x (beide senkrecht aufeinander)
 const lage=(o,x,y,s=1)=>{const z=_v.crossVectors(x,y);_m.makeBasis(x,y,z);_m.scale(_s.set(s,s,s));_m.setPosition(o);return _m};

 /* ---------- HOLZ TEILEN ----------
    Rahmen: O Schnittmitte, n Achse des Stamms, u von dort kommt das Werkzeug, s = n×u. Alles in Lage zum Fuß.
    T: Teile {g Netz, m Lage zum Fuß, mat, inst, col, dep, holz: 1 = alles Rinde, 2 = nach Farbe, 0 = kein Holz, unten: bleibt liegen} */
 const FL=15;   // Ort 3, Richtung 3, uv 2, Farbe 3, Maserung 3, Zufall 1
 function sammler(){return{o:{}}}
 function rein(E,q,L){const k=q.mat.uuid+(q.inst?'i':'')+(q.liegt?'l':''),d=E.o[k]||(E.o[k]={q,L:[]});for(const v of L)d.L.push(v)}
 function lesen(g,m){const A=g.attributes,ix=g.index,n=ix?ix.count:A.position.count,nm=new THREE.Matrix3().getNormalMatrix(m),L=new Float32Array(n*FL);for(let j=0;j<n;j++){const i=ix?ix.getX(j):j,o=j*FL;_v.fromBufferAttribute(A.position,i).applyMatrix4(m);L[o]=_v.x;L[o+1]=_v.y;L[o+2]=_v.z;_v.fromBufferAttribute(A.normal,i).applyMatrix3(nm).normalize();L[o+3]=_v.x;L[o+4]=_v.y;L[o+5]=_v.z;
   if(A.uv){L[o+6]=A.uv.getX(i);L[o+7]=A.uv.getY(i)}if(A.color){L[o+8]=A.color.getX(i);L[o+9]=A.color.getY(i);L[o+10]=A.color.getZ(i)}else L[o+8]=L[o+9]=L[o+10]=1;if(A.aG){L[o+11]=A.aG.getX(i);L[o+12]=A.aG.getY(i);L[o+13]=A.aG.getZ(i)}if(A.aRnd)L[o+14]=A.aRnd.getX(i)}return L}
 function geo(L){const n=L.length/FL,g=new THREE.BufferGeometry(),at=(k,o,s)=>{const a=new Float32Array(n*s);for(let i=0;i<n;i++)for(let j=0;j<s;j++)a[i*s+j]=L[i*FL+o+j];g.setAttribute(k,new THREE.BufferAttribute(a,s))};at('position',0,3);at('normal',3,3);at('uv',6,2);at('color',8,3);at('aG',11,3);at('aRnd',14,1);return g}
 let KOHLE=false;   // verkohlte Bäume haben eine graue Rinde (Palettenfeld sn), die sonst Schnee ist
 const HF_=()=>{const C=K.C;return KOHLE?[C.wd,C.wd2,C.sn,C.dk]:[C.wd,C.wd2,C.wh,C.dk]};
 const pal=(u,v)=>Math.floor(u*4)+4*Math.floor((1-v)*4);
 function netzTeil(q,g){const m=q.inst?new THREE.InstancedMesh(g,q.mat,1):new THREE.Mesh(g,q.mat);m.frustumCulled=false;m.raycast=()=>{};m.castShadow=q.cast!==false;m.receiveShadow=q.recv!==false;m.matrixAutoUpdate=false;if(q.dep)m.customDepthMaterial=q.dep;if(q.inst&&q.col)m.setColorAt(0,q.col);m.name='holz-teil';WORLD.scene.add(m);return m}
 const setzM=(L,M)=>{for(const l of L){const X=l.m0?_n.multiplyMatrices(M,l.m0):M;if(l.m.isInstancedMesh){l.m.setMatrixAt(0,X);l.m.instanceMatrix.needsUpdate=true}else{l.m.matrix.copy(X);l.m.matrixWorldNeedsUpdate=true}}};
 function zerlege(T,O,n,u,H,rMax){const s=V().crossVectors(n,u),up=sammler(),lo=sammler(),W=HF_(),Lup=[],Llo=[],roh=[],ein=T.map(q=>q.holz?{q,L:lesen(q.g,q.m)}:null);
  const ko=(L,o,k)=>(L[o]-O.x)*k.x+(L[o+1]-O.y)*k.y+(L[o+2]-O.z)*k.z;
  let dom=-1;const istH=(q,L,o)=>{if(q.holz===1)return true;const p=pal(L[o+6],L[o+7]);return dom<0?W.includes(p):p===dom};
  // Schnittlinien der Rinde mit einer Ebene quer zum Stamm: [p,q,Ecke] paarweise
  const ebene=(h,cp,cq,r)=>{const R=[];for(const e of ein){if(!e)continue;const L=e.L;for(let t=0;t<L.length;t+=FL*3){if(!istH(e.q,L,t))continue;const a=[ko(L,t,n)-h,ko(L,t+FL,n)-h,ko(L,t+FL*2,n)-h];if((a[0]>0)===(a[1]>0)&&(a[1]>0)===(a[2]>0))continue;const P=[];for(let i=0;i<3;i++){const j=(i+1)%3;if((a[i]>0)===(a[j]>0))continue;const k=a[i]/(a[i]-a[j]),v=new Float32Array(FL);for(let f=0;f<FL;f++)v[f]=mix(L[t+i*FL+f],L[t+j*FL+f],k);P.push([ko(v,0,u),ko(v,0,s),v])}if(P.length===2&&P.every(p=>Math.hypot(p[0]-cp,p[1]-cq)<r))R.push([P[0],P[1],e.q])}}return R};
  let cp=0,cq=0,r=rMax,Z=null;for(let i=0;i<3;i++){Z=ebene(0,cp,cq,r);if(Z.length<3)return null;let a=0,b=0,g=0;for(const[A,B]of Z){const l=Math.hypot(A[0]-B[0],A[1]-B[1])+1e-6;a+=(A[0]+B[0])/2*l;b+=(A[1]+B[1])/2*l;g+=l}cp=a/g;cq=b/g;const D=Z.flatMap(([A,B])=>[Math.hypot(A[0]-cp,A[1]-cq),Math.hypot(B[0]-cp,B[1]-cq)]).sort((a,b)=>a-b);r=Math.max(.12,D[D.length>>1]*1.75)}
  // die häufigste Holzfarbe ist die Rinde; Äste, Flecken und Splitter darin zählen nicht zum Umriss
  {const N={};let g=0;for(const[A,B,q]of Z){if(q.holz===1)continue;const p=pal(A[2][6],A[2][7]);N[p]=(N[p]||0)+Math.hypot(A[0]-B[0],A[1]-B[1]);if(N[p]>g){g=N[p];dom=p}}}
  // Umriss: größter Abstand je Winkel, mit Farbe und Maserung an dieser Stelle
  const NA=40,umriss=h=>{const Z=ebene(h,cp,cq,r*1.25),R=[];for(let i=0;i<NA;i++){const c=Math.cos(i/NA*TAU),e=Math.sin(i/NA*TAU);let b=null;for(const[A,B,q]of Z){const ax=A[0]-cp,ay=A[1]-cq,dx=B[0]-A[0],dy=B[1]-A[1],D=dx*e-dy*c;if(Math.abs(D)<1e-9)continue;const k=(ay*c-ax*e)/D;if(k<-.001||k>1.001)continue;const x=(ax+dx*k)*c+(ay+dy*k)*e;if(x>0&&(!b||x>b.r)){const v=new Float32Array(FL);for(let f=0;f<FL;f++)v[f]=mix(A[2][f],B[2][f],k);b={r:x,v,q}}}R.push(b)}
    if(R.filter(Boolean).length<NA*.35)return null;for(let i=0;i<NA;i++)if(!R[i]){let a=1,b=1;while(!R[(i-a+NA)%NA])a++;while(!R[(i+b)%NA])b++;const A=R[(i-a+NA)%NA],B=R[(i+b)%NA];R[i]={r:mix(A.r,B.r,a/(a+b)),v:a<b?A.v:B.v,q:A.q,neu:1}}return R.map(x=>({r:x.r,v:x.v,q:x.q}))};
  const U0=umriss(-H),U1=umriss(H);if(!U0||!U1)return null;const RM=(U0.reduce((a,x)=>a+x.r,0)+U1.reduce((a,x)=>a+x.r,0))/NA/2,Rv=Math.max(...U0.slice(0,3).concat(U1.slice(0,3)).map(x=>x.r)),bq=U1[0].q;
  // Stamm eine Handbreit über dem Schnitt: dort stützt sich die freie Hand ab
  let hand=null;{const Q=ebene(.42,cp,cq,r*2);if(Q.length>2){let a=0,b=0,g=0;for(const[A,B]of Q){const l=Math.hypot(A[0]-B[0],A[1]-B[1])+1e-6;a+=(A[0]+B[0])/2*l;b+=(A[1]+B[1])/2*l;g+=l}a/=g;b/=g;const D=Q.map(([A])=>Math.hypot(A[0]-a,A[1]-b)).sort((x,y)=>x-y);hand={m:add(add(add(O,n,.42),u,a),s,b),r:Math.min(RM*1.3,D[D.length>>1])}}}
  // verteilen und an den beiden Ebenen abschneiden
  const kapp=(P,h,z)=>{const R=[];for(let i=0;i<P.length;i++){const A=P[i],B=P[(i+1)%P.length],a=(ko(A,0,n)-h)*z,b=(ko(B,0,n)-h)*z;if(a>=0)R.push(A);if((a>=0)!==(b>=0)){const k=a/(a-b),v=new Float32Array(FL);for(let f=0;f<FL;f++)v[f]=mix(A[f],B[f],k);R.push(v)}}return R};
  const nah=(L,o)=>Math.hypot(ko(L,o,u)-cp,ko(L,o,s)-cq)<r*1.25;let hoch=0;const pk=[];
  T.forEach((q,qi)=>{if(!q.holz){(q.unten?Llo:Lup).push({m:netzTeil(q,q.g),m0:q.m,eigen:q.neu});if(!q.unten){const a=q.g.attributes.position;for(let i=0;i<a.count;i+=7)pk.push(_v.fromBufferAttribute(a,i).applyMatrix4(q.m).clone())}return}
   const L=ein[qi].L;for(let t=0;t<L.length;t+=FL*3){const a=[0,1,2].map(i=>ko(L,t+i*FL,n)),mi=Math.min(...a),ma=Math.max(...a);
    if((istH(q,L,t)||ma-mi>.35&&W.includes(pal(L[t+6],L[t+7])))&&mi<H&&ma>-H&&(nah(L,t)||nah(L,t+FL)||nah(L,t+FL*2))){const P=[0,1,2].map(i=>L.subarray(t+i*FL,t+(i+1)*FL));for(const[z,E]of[[1,up],[-1,lo]]){if(q.unten&&z>0)continue;const Q=kapp(P,H*z,z);for(let i=1;i+1<Q.length;i++)for(const v of[Q[0],Q[i],Q[i+1]])rein(E,q,v)}continue}
    rein(!q.unten&&(a[0]+a[1]+a[2])/3>0?up:lo,q,L.subarray(t,t+FL*3));if(!q.unten&&mi>0){if(ma>hoch&&istH(q,L,t))hoch=ma;if(t%(FL*21)===0)pk.push(V(L[t],L[t+1],L[t+2]))}}});
  for(const[E,L]of[[up,Lup],[lo,Llo]])for(const k in E.o)L.push({m:netzTeil(E.o[k].q,geo(E.o[k].L)),eigen:1});
  // das Stück mit der Kerbe: für jede Hälfte ein Netz Rinde und ein Netz helles Holz
  const mk=(q,wood)=>({m:netzTeil(wood?{mat:K.W.mats.base}:{...q},new THREE.BufferGeometry()),eigen:1}),B={up:[mk(bq),mk(bq,1)],lo:[mk(bq),mk(bq,1)]};Lup.push(...B.up);Llo.push(...B.lo);
  const wu=((K.C.wh%4)+.5)/4,wv=1-(Math.floor(K.C.wh/4)+.5)/4,HE=h=>[.57*h,.425*h,.215*h];
  // Sprünge in der Rindentextur (Nahtstellen) glätten
  const md=U0.map((a,i)=>Math.abs(U0[(i+1)%NA].v[6]-a.v[6])).sort((a,b)=>a-b)[NA>>1]*3+.004;for(let i=0;i<NA;i++){const a=U0[i].v,b=U1[i].v;if(Math.abs(a[6]-b[6])>md*2){const c=Float32Array.from(b);c[6]=a[6];U1[i]={...U1[i],v:c}}}
  const pkt=(y,f,i)=>{const a=U0[i],b=U1[i],k=(y+H)/(2*H),R=mix(a.r,b.r,k),c=Math.cos(i/NA*TAU),e=Math.sin(i/NA*TAU);let p=cp+R*c;const q=cq+R*e,z=f-p;const tief=p>f?p-f:0;if(p>f)p=f+.006*Math.sin(i*2.7+y*90);return{y,p,q,k,i,c,e,tief,z}};
  const welt=(P)=>[O.x+n.x*P.y+u.x*P.p+s.x*P.q,O.y+n.y*P.y+u.y*P.p+s.y*P.q,O.z+n.z*P.y+u.z*P.p+s.z*P.q];
  let dunkler=1;function haelfte(zeilen,ziel,kappe){const RI=[],HO=[],holz=(P,N,t)=>{for(const x of P)HO.push(...x,...N,wu,wv,...t,0,0,0,0)};
   const tri=(a,b,c,t)=>{const A=welt(a),B=welt(b),C=welt(c),e=[B[0]-A[0],B[1]-A[1],B[2]-A[2]],f=[C[0]-A[0],C[1]-A[1],C[2]-A[2]],N=[e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]],l=Math.hypot(...N);if(l<1e-9)return;holz([A,B,C],N.map(v=>v/l),t)};
   for(let j=0;j+1<zeilen.length;j++){const[y0,f0]=zeilen[j],[y1,f1]=zeilen[j+1];for(let i=0;i<NA;i++){const i2=(i+1)%NA,Q=[pkt(y0,f0,i),pkt(y0,f0,i2),pkt(y1,f1,i2),pkt(y1,f1,i)],d=Math.max(...Q.map(x=>x.tief));
     if(d>.002){const h=dunkler*(1.6-.22*cl(d/RM,0,1)-.1*(j%2)),t=HE(h);tri(Q[0],Q[1],Q[2],t);tri(Q[0],Q[2],Q[3],t)}
     else if(y1-y0>1e-5){const a=U0[i],b=U1[i],a2=U0[i2],b2=U1[i2],du=Math.abs(a2.v[6]-a.v[6])>md?0:a2.v[6]-a.v[6],V_=(P,A,B,m)=>{const w=welt(P),N=add(u.clone().multiplyScalar(P.c),s,P.e),k=P.k,x=f=>mix(A.v[f],B.v[f],k);RI.push(...w,N.x,N.y,N.z,q2(bq)?a.v[6]:mix(a.v[6],b.v[6],k)+(m?du:0),q2(bq)?a.v[7]:x(7),x(8),x(9),x(10),P.y*1000,(P.i||m*NA)*RM*157,a.v[13],0)},I2=i2||NA;
      for(const[k,m]of[[0,0],[1,1],[2,1],[0,0],[2,1],[3,0]])V_(Q[k],m?a2:a,m?b2:b,m,b)}}}
   if(kappe){const f=zeilen[kappe>0?zeilen.length-1:0][1],M=[],RS=[[0,1.2],[.26,1.2],[.27,1.55],[.55,1.55],[.56,1.32],[.62,1.32],[.63,1.58],[.92,1.58],[.93,1.05],[1,1.05]];const P=(k,i)=>{const x=pkt(0,f,i);return{y:0,p:cp+(x.p-cp)*k,q:cq+(x.q-cq)*k}};
    // Mitte des Rests, damit die Ringe auch bei tiefer Kerbe innen bleiben
    for(let j=0;j+1<RS.length;j++){if(RS[j+1][0]-RS[j][0]<.02)continue;const t=RS[j+1][1],T3=HE(t);for(let i=0;i<NA;i++){const i2=(i+1)%NA,a=P(RS[j][0],i),b=P(RS[j][0],i2),c=P(RS[j+1][0],i2),d=P(RS[j+1][0],i);if(kappe>0){tri(a,d,c,T3);tri(a,c,b,T3)}else{tri(a,c,d,T3);tri(a,b,c,T3)}}}}
   for(const[l,L]of[[ziel[0],RI],[ziel[1],HO]]){l.m.geometry.dispose();l.m.geometry=geo(L);l.m.visible=L.length>0}}
  const q2=q=>q.holz===2;
  // vorn(y) = bis hierher (von u aus gesehen) ist das Holz weg; art 'saege' = schmaler Schlitz
  function kerbe(art,f,w=0,auf=0){const c=cp,INF=1e9;let a,b;dunkler=art==='saege'&&!auf?.62:1;if(art==='saege'){const g=.021;a=[[-H,INF],[-g,INF],[-g,c+f],[0,c+f]];b=[[0,c+f],[g,c+f],[g,INF],[H,INF]]}
   else if(art==='axt'){const N=7,tiefe=Rv-f,z=(y,B)=>y>=B?INF:c+Rv-tiefe*(1-y/B);a=[];b=[];const wo=w*1.25,wl=w*.75;for(let i=0;i<=N;i++){const y=H*i/N;b.push([y,z(y,wo)]);a.unshift([-y,z(y,wl)])}}
   else{a=[[-H,INF],[0,INF]];b=[[0,INF],[H,INF]]}haelfte(a,B.lo,auf?1:0);haelfte(b,B.up,auf?-1:0)}
  kerbe();
  const v0=U1[NA>>1].v,rp=bq.holz===2?pal(v0[6],v0[7]):-1,birke=rp===K.C.wh,dunkel=bq.holz===2&&(rp===K.C.dk||v0[8]+v0[9]+v0[10]<1.1);
  return{hand,R:RM,Rv,cp,cq,n,u,s,O,Lup,Llo,kerbe,hoch,pk,scheit:birke?'birke':dunkel?'kohl':bq.inst?'rinde':'scheit',mitte:add(add(O,u,cp),s,cq),
   weg(){for(const l of[...Lup,...Llo]){WORLD.scene.remove(l.m);if(l.eigen)l.m.geometry.dispose();if(l.m.isInstancedMesh)l.m.dispose()}}}}

 /* ---------- HÄNDE ---------- */
 const HAND=.375;
 // Punkt auf der Rinde, der der Schulter am nächsten liegt
 function stuetz(H,s,c,r){const a=(s>0?H.B.armR:H.B.armL).getWorldPosition(V()),d=V(a.x-c.x,0,a.z-c.z).normalize(),p=add(c,d,r+.02);return p}
 function greif(H,s,p,w=1,mx=1.75){if(w<.002)return;const A=s>0?H.B.armR:H.B.armL;_w.copy(p);H.B.torso.worldToLocal(_w).sub(A.position);const L=_w.length()||1;_w.divideScalar(L);_q.setFromUnitVectors(_u,_w);A.quaternion.slerp(_q,w);(s>0?H.B.ellR:H.B.ellL).rotation.x*=1-w;const k=mix(1,cl(L/HAND,.72,mx),w);A.scale.set(1,k,1);H.armLang=1;A.updateMatrixWorld(true)}
 // Punkt vor der Figur: r nach rechts, f nach vorn, y über dem Boden
 const vf=(H,r,y,f)=>{const a=S.yaw;return V(H.m.x-Math.cos(a)*r+Math.sin(a)*f,H.gy+y,H.m.z+Math.sin(a)*r+Math.cos(a)*f)};

 /* ---------- PLAN ---------- */
 const kam=()=>{const a=(WORLD.camAngles?WORLD.camAngles().yaw:0)*PI/180;return[Math.sin(a),Math.cos(a)]};
 // Stellplatz: am liebsten seitlich, damit man Werkzeug und Kerbe sieht; beim liegenden Stamm neben ihm, nie am Ende
 const gern=n=>(x,z)=>{const k=kam(),c=x*k[0]+z*k[1];return n?(c>.2?4:0)+9*Math.abs(x*n.x+z*n.z):c<-.45?4:c>.6?3:0};
 const D_AXT=1.42,HB=.3;
 /* o: {art:'axt'|'saege', modus:'baum'|'stamm'|'nur', x,y,z Fuß, T Teile, h Schnitthöhe, n Achse (Stamm), r Halbmesser geschätzt, schlaege, treffer(i), laub, aus(an) echte Teile verstecken} */
 function bauen(o){const m=inn().AV.H.m,fuss=V(o.x,o.y||0,o.z),von=[m.x,m.z];let f=V(o.x-m.x,0,o.z-m.z).normalize();const ka=kam(),Y={o,t:0,da:{},fuss,von,art:o.art,modus:o.modus,ph:0,sp:[],pu:[]};
  let O=V(0,o.h||.7,0),n=UP.clone();
  if(o.modus==='stamm'){n=o.n.clone().normalize();const d=V(m.x-o.x,0,m.z-o.z),a=cl(d.dot(n)-(o.mitte||0),-.22*o.L,.22*o.L)+(o.mitte||0);f=V(n.z,0,-n.x);if(f.dot(d)>0)f.negate();O=add(o.c||V(),n,a)}
  const r=V(-f.z,0,f.x);let q=r.x*ka[0]+r.z*ka[1]<-.25?-1:1;Y.f=f;Y.r=r;Y.q=q;Y.yaw=Math.atan2(f.x,f.z);
  const oben=o.modus!=='baum'||false,sg=o.art==='saege';
  // von hier kommt das Werkzeug ins Holz
  const w=sg?1.45:1.12,u=o.modus==='baum'?add(r.clone().multiplyScalar(q*Math.sin(w)),f,-Math.cos(w)):add(UP.clone().multiplyScalar(Math.cos(HB)),f,Math.sin(HB));u.normalize();Y.u=u;Y.oben=oben;
  let Z=null;KOHLE=!!o.kohle;if(o.T){if(o.modus==='stamm'){/* Achse zeigt nach rechts */if(n.dot(r)<0)n.negate()}Z=zerlege(o.T,O,n,u,o.modus==='stamm'?(sg?.1:.2):Math.min(sg?.1:.19,(o.h||.7)*.55),o.r||.6);if(Z)o.aus(true)}
  Y.Z=Z;Y.R=Z?Z.R:o.r0||.15;Y.Rv=Z?Z.Rv:Y.R;const M=Y.M=add(Z?Z.mitte:O,fuss);   // Mitte des Schnitts in der Welt
  // Standplatz
  const R=Y.R;Y.A=cl((SGL-.15-2*R)/2,.12,.33);const D=sg?R+Y.A+.98:oben?D_AXT:1.3+.45*R,seit=sg?(o.modus==='baum'?q*(.36-Y.Rv):q*.3):0;Y.D=D;
  Y.steh=[M.x-f.x*D-r.x*seit,M.z-f.z*D-r.z*seit];Y.zug=Math.hypot(Y.steh[0]-von[0],Y.steh[1]-von[1]);
  // zurücktreten: ein Schritt nach hinten, wenn dort frei ist, sonst wieder auf den Platz von vorher
  Y.rueck=von;for(const e of[.75,.5]){const x=Y.steh[0]-f.x*e,z=Y.steh[1]-f.z*e;if(!WORLD.isBlocked(m.area,x,z)&&!WORLD.isBlocked(m.area,(x+von[0])/2,(z+von[1])/2)&&Math.hypot(x-von[0],z-von[1])<1.3){Y.rueck=[x,z];break}}
  // Zeiten
  Y.t0=Y.zug>.7?.42:.32;const N=o.schlaege||(sg?4:3);Y.N=N;
  if(sg){Y.P=.84;Y.s0=Y.t0+.16;Y.ab=Y.s0+N*Y.P}else{Y.P=.82;Y.s0=Y.t0+.6;Y.ab=Y.s0+(N-1)*Y.P+.2}
  const ganz=Z&&o.modus!=='nur';if(!ganz)Y.sek=Y.ab+(o.ende??.12);
  else if(o.modus==='stamm'){Y.tF=Y.ab-.02;Y.tL=Y.tF+.46;Y.L=o.L;stuecke(Y,o.L)}
  else{Y.tF=Y.ab+.02;Y.Tf=1.15+.05*cl(Z.hoch-3,0,3);Y.tI=Y.tF+Y.Tf;Y.tL=Y.tI+.44;kippPlan(Y);stuecke(Y,Z.hoch*.66)}
  if(ganz){Y.tS=Y.tL+.3;Y.sek=Y.tS+Y.sch.length*.075+.5}
  return Y}
 // Wohin fällt er? Von der Figur weg, leicht zur freieren Seite. Und wie weit, bis er mit den Ästen aufliegt
 function kippPlan(Y){const Z=Y.Z,L=Z.hoch;let b=null,bk=1e9;for(const a of[0,.35,-.35,.7,-.7,1.05,-1.05]){const y=Y.yaw+a,dx=Math.sin(y),dz=Math.cos(y);let k=Math.abs(a)*1.2;for(let e=1.4;e<L+.8;e+=.7)if(WORLD.isBlocked('hof',Y.fuss.x+dx*e,Y.fuss.z+dz*e))k+=1;if(k<bk){bk=k;b=V(dx,0,dz)}}
  Y.d=b;Y.ax=V().crossVectors(UP,b);Y.H=add(Z.mitte,b,Z.R*.8);const P=Z.pk.map(p=>{const v=p.clone().sub(Y.H);return[v.dot(b),v.y]}),h=Y.H.y;const unter=w=>{let n=0;const c=Math.cos(w),s=Math.sin(w);for(const[p,y]of P)if(h+y*c-p*s<.02)n++;return n/P.length};let lo=1.2,hi=1.85;for(let i=0;i<12;i++){const m=(lo+hi)/2;if(unter(m)>.16)hi=m;else lo=m}Y.w1=Math.max(1.3,lo)}
 const neig=(Y,t)=>{const u=(t-Y.tF)/Y.Tf;if(u<=0)return 0;if(u<1)return Y.w1*(.075*sst(0,.42,u)+.925*Math.pow(cl((u-.24)/.76,0,1),2.7));const e=t-Y.tI;return Y.w1-.075*Math.abs(Math.sin(e*13))*Math.exp(-e*7.5)};
 function stuecke(Y,L){const Z=Y.Z,n=cl(Math.round(L/(.55+Z.R*.9)),2,6),l=L/n;Y.sch=[];for(let i=0;i<n;i++){const k=Y.modus==='stamm'?-L/2+l*(i+.5)-(Y.Z.O.clone().sub(Y.o.c||V()).dot(Z.n)-(Y.o.mitte||0)):l*(i+.5);Y.sch.push({k,l:l*.94,r:Z.R*(Y.modus==='stamm'?.97:mix(.98,.52,(i+.5)/n)),v:[rr(-.5,.5),rr(1.5,2.3),rr(-.5,.5)],w:rr(-2.4,2.4),i})}}
 // Lage des oberen Teils (Welt)
 function oberM(Y,t){const M=new THREE.Matrix4().makeTranslation(Y.fuss.x,Y.fuss.y,Y.fuss.z),Z=Y.Z;
  if(Y.modus==='baum'){let z=0;if(Y.zt!=null&&t<Y.tF){const e=t-Y.zt;z=.024*Math.min(1.5,3.2/Math.max(2,Z.hoch))*Math.exp(-e*6.5)*Math.sin(e*40)}if(Y.art==='saege'&&t>Y.s0&&t<Y.tF)z+=.0035*Math.sin(t*38);if(t>Y.tF-.02&&t<Y.tF+.5)z+=.009*Math.sin(t*55)*(1-sst(Y.tF+.1,Y.tF+.5,t));
   const w=neig(Y,t),k=Y.modus==='baum'&&t>Y.tL?1-sst(0,.2,t-Y.tL):1;M.multiply(_n.makeTranslation(Y.H.x,Y.H.y,Y.H.z)).multiply(_n.makeRotationAxis(Y.ax,w));if(k<1){/* Äste ziehen sich zum Stamm zusammen */const c=add(Z.mitte,Y.H,-1);M.multiply(_n.makeTranslation(c.x,0,c.z)).multiply(_n.makeScale(Math.max(.001,k),Math.max(.001,k*.4+.6),Math.max(.001,k))).multiply(_n.makeTranslation(-c.x,0,-c.z))}
   M.multiply(_n.makeTranslation(-Y.H.x,-Y.H.y,-Y.H.z));if(z){const p=Z.mitte;M.multiply(_n.makeTranslation(p.x,p.y,p.z)).multiply(_n.makeRotationAxis(Z.s,z)).multiply(_n.makeTranslation(-p.x,-p.y,-p.z))}}
  return M}
 // Hälften des liegenden Stamms: sinken an der Schnittstelle, springen auseinander, rollen ein Stück
 function halbM(Y,t,z){const Z=Y.Z,M=new THREE.Matrix4().makeTranslation(Y.fuss.x,Y.fuss.y,Y.fuss.z),e=t-Y.tF,p=Z.mitte;let sh=0,ro=0,kn=0,ho=0;if(e>0){sh=.17*sst(0,.22,e);ro=.32*sst(.02,.36,e);ho=.1*Math.sin(cl(e/.2,0,1)*PI)+.03*Math.sin(cl((e-.2)/.14,0,1)*PI);kn=.1*Math.sin(cl(e/.24,0,1)*PI)}
  else if(Y.zt!=null){const a=t-Y.zt;kn=.014*Math.exp(-a*8)*Math.sin(a*36)}if(Y.art==='saege'&&t>Y.s0&&e<0)ho+=.004*Math.sin(t*30);
  const k=t>Y.tL?1-sst(0,.16,t-Y.tL):1,q=p.clone().addScaledVector(Z.n,z*sh);q.y+=ho;M.multiply(_n.makeTranslation(q.x,q.y,q.z)).multiply(_n.makeRotationAxis(Z.s,-z*kn)).multiply(_n.makeRotationAxis(Z.n,ro*z));if(k<1)M.multiply(_n.makeScale(Math.max(.001,k),Math.max(.001,k),Math.max(.001,k)));M.multiply(_n.makeTranslation(-p.x,-p.y,-p.z));return M}

 /* ---------- TAKT ---------- */
 // Axt: 0 = im Holz, 1 = ganz ausgeholt
 function schwung(Y,t){const c=(t-Y.s0)/Y.P;if(c<-1)return[.35,0];if(c<0){const b=1+c;return[b<.5?mix(.4,1,sst(0,.5,b)):b<.66?1+.03*Math.sin((b-.5)/.16*PI):1-Math.pow((b-.66)/.34,2.3),0]}
  const i=Math.min(Y.N-1,Math.floor(c)),u=c-i;if(i===Y.N-1)return[u<.2?.0:.16*sst(.2,.42,u),u];return[u<.17?0:u<.3?.13*sst(.17,.3,u):u<.66?mix(.13,1,sst(.3,.66,u)):u<.73?1:1-Math.pow((u-.73)/.27,2.3),u]}
 // Säge: Zug vor und zurück (−1 … 1) und wie tief sie schon ist (0 … 1)
 function zug(Y,t){const x=(t-Y.s0)/Y.P;if(x<=0)return[-1,0];if(x>=Y.N)return[-1,1];return[-Math.cos(x*TAU),(x-Math.sin(x*2*TAU)/(2*TAU))/Y.N]}
 const einmal=(Y,k,f)=>{if(!Y.da[k]){Y.da[k]=1;f()}};

 function pose(H,t0,w,on,bt,ov){const Y=S;if(!Y)return;if(Y.modus==='strauch')return poseS(H,ov);const t=Y.t,m=H.m,q=Y.q,e=sst(0,Y.t0,t),LV=q>0?LLP:LRP,LH=q>0?LRP:LLP;let x=mix(Y.von[0],Y.steh[0],e),z=mix(Y.von[1],Y.steh[1],e),dy=0;
  const hup=Y.zug>.7?Math.sin(cl(t/Y.t0,0,1)*PI):0;dy+=.2*hup;const sg=Y.art==='saege',ab=Y.ab;
  const an=sst(0,Y.t0,t)*(1-sst(ab+(sg?.02:.1),ab+.42,t));let geh=Math.sin(cl(t/Y.t0,0,1)*PI)*(1-hup)*Math.min(1,Y.zug*2);
  ov[LLA]+=.12;ov[LRA]+=.12;
  if(sg){const[s,tf]=zug(Y,t),st=Y.modus==='baum';if(st){const v=q*Math.max(0,tf*Y.R*1.75-.2)*an;x+=Y.r.x*-v;z+=Y.r.z*-v}
   // Ausfallschritt, der ganze Körper geht mit
   ov[LV]+=(.6+.05*s)*an;ov[LH]-=(.55-.07*s)*an;ov[HY]-=(.15-.012*s)*an;ov[HZ]+=(.02+.085*s)*an;ov[TP]+=((st?.4:.52)+.11*s+(st?0:.12*tf))*an;ov[TY]+=q*(.05+.2*s)*an;ov[TR]+=q*-.05*an;ov[NP]-=(.16+.06*s)*an;ov[NY]-=q*(.02+.14*s)*an}
  else{const[k,u]=schwung(Y,t),hit=k<.02&&t>=Y.s0-.02?Math.exp(-u*Y.P*9):0,s=Y.oben;
   ov[LV]+=mix(.4,.24,k)*an;ov[LH]-=mix(.36,.3,k)*an;ov[HY]-=(mix(s?.16:.11,.02,k)+.03*hit)*an;ov[HZ]+=mix(.07,-.06,k)*an;ov[TP]+=(s?mix(.62,-.14,k):mix(.36,.06,k))*an;ov[TY]+=q*(s?mix(.04,-.32,k):mix(.38,-1.0,k))*an;ov[TR]+=q*(s?0:mix(-.06,.09,k))*an;ov[NY]-=q*(s?mix(.02,-.26,k):mix(.26,-.8,k))*an;ov[NP]+=(s?mix(-.18,.06,k):mix(-.12,-.02,k))*an;
   ov[LLA]+=.05*an;ov[LRA]+=.05*an}
  let ya=Y.yaw-(sg||Y.oben?0:Y.q*.16*schwung(Y,t)[0]*an);
  if(Y.tF!=null&&t>ab){const b=sst(ab+.12,ab+.62,t);x=mix(x,Y.rueck[0],b);z=mix(z,Y.rueck[1],b);geh+=Math.sin(cl((t-ab-.12)/.5,0,1)*PI);
   if(Y.modus==='baum'){const w1=neig(Y,t)/Y.w1,n=sst(ab+.1,ab+.4,t)*(1-sst(Y.tL,Y.tS,t));ov[NP]-=(.34*(1-w1)-.12*w1)*n;ov[TP]-=.07*(1-w1)*n;const e=t-Y.tI;if(e>0)dy-=.05*Math.exp(-e*8)*Math.cos(e*22)*-1*(e<.3?1:0);ya+=cl(Math.atan2(Math.sin(Math.atan2(Y.d.x,Y.d.z)-Y.yaw),Math.cos(Math.atan2(Y.d.x,Y.d.z)-Y.yaw)),-.6,.6)*.8*n}
   const f=sst(Y.tS-.1,Y.tS+.2,t);ov[TP]+=.13*f;ov[NP]+=.1*f;let r=0;for(const c of Y.sch){const a=t-Y.tS-c.i*.075-.34;if(a>0)r+=Math.exp(-a*16)*.03}ov[HY]-=r}
  geh=cl(geh,0,1);if(geh>.01){Y.ph+=.26;const s=Math.sin(Y.ph)*.42*geh;ov[LLP]+=s;ov[LRP]-=s;dy+=.03*Math.abs(Math.cos(Y.ph))*geh}
  ov[HY]+=dy;m.x=x;m.z=z;inn().AV.faceYaw=m.tyaw=ya;m.yaw+=Math.atan2(Math.sin(ya-m.yaw),Math.cos(ya-m.yaw))*(t<Y.t0?.3:.22)}

 /* ---------- JEDES BILD: Werkzeug, Hände, Holz ---------- */
 function nach(H,dt){const Y=S;if(!Y)return;leer();if(inn().wohnt()||!H.grp.visible){voll();return}const t=Math.min(Y.t,Y.sek),Z=Y.Z,sg=Y.art==='saege',q=Y.q,W=WORLD;H.grp.updateMatrixWorld(true);if(Y.modus==='strauch'){nachS(Y,H,t,dt);W.shDirty=true;spanLauf(Y,dt);puffLauf(Y,dt);Y.t+=dt;voll();return}
  const da=sst(.02,.2,t)*(1-(Y.tF!=null?sst(Y.tS-.22,Y.tS,t):sst(Y.sek-.08,Y.sek+.06,t)));
  if(sg)saegen(Y,H,t,dt,da);else hacken(Y,H,t,dt,da);
  if(Z){if(Y.modus==='stamm'){setzM(Z.Lup,halbM(Y,t,1));setzM(Z.Llo,halbM(Y,t,-1));if(t>Y.tF)bruch(Y,H,t,dt)}
   else{setzM(Z.Lup,oberM(Y,t));const k=t>Y.tS+.1?1-sst(0,.3,t-Y.tS-.1):1;_m.makeTranslation(Y.fuss.x,Y.fuss.y,Y.fuss.z);if(k<1){const b=k<.04?.001:.5+.5*k;_m.scale(_s.set(b,Math.max(.001,k),b))};setzM(Z.Llo,_m.clone());if(t>Y.tF)fallen(Y,H,t,dt)}
   W.shDirty=true}
  spanLauf(Y,dt);puffLauf(Y,dt);Y.t+=dt;voll()}

 const RUHE={axt:[.5,.98,.2],saege:[.48,.98,.16]};
 function hacken(Y,H,t,dt,da){const q=Y.q,[k,c]=schwung(Y,t),i=cl(Math.floor((t-Y.s0)/Y.P),-1,Y.N-1),R=Y.R,u=Y.u;
  // Treffer: Kerbe wächst, Späne fliegen, der Baum zittert
  if(t>=Y.s0&&i>=0)for(let n=0;n<=i;n++)einmal(Y,'h'+n,()=>{Y.zt=t;laut('axt');const g=(n+1)/Y.N;Y.vor=mix(Y.Rv,Y.modus==='stamm'?-R*.86:-R*.45,Math.pow(g,.85));if(Y.Z)Y.Z.kerbe('axt',Y.vor,Math.min(.17,.07+.11*g));else Y.vor=0;const p=add(Y.M,u,Math.max(Y.vor,-R*.2)+.05);spaene(p,u,16+n*3,Y);Y.o.treffer&&Y.o.treffer(n+1);if(Y.modus==='baum')rieseln(Y,5)});
  const naechste=cl(Math.floor((t-Y.s0)/Y.P+.999),0,Y.N-1),z=Y.vz??(Y.vz=Y.Rv),ziel=Y.Z?mix(Y.Rv,Y.modus==='stamm'?-R*.86:-R*.45,Math.pow((naechste+1)/Y.N,.85)):-.06;Y.vz=k>.5?ziel:c>0&&t>=Y.s0?(Y.vor??ziel):ziel;
  const h1=Y.oben?add(Y.f.clone().multiplyScalar(Math.cos(HB)),UP,-Math.sin(HB)):V().crossVectors(UP,u).multiplyScalar(1).normalize();if(!Y.oben){if(h1.dot(Y.f)<0)h1.negate();h1.addScaledVector(UP,-.2).normalize()}
  const N=V().crossVectors(h1,u).negate().normalize(),be=(Y.oben?2.15:1.95)*k,h=h1.clone().applyAxisAngle(N,-be);if(!Y.oben)h.addScaledVector(UP,.1*sst(0,1,k)).normalize();
  const e=V().crossVectors(N,h);e.addScaledVector(h,-e.dot(h)).normalize();const zi=k<.02&&c>0?.012*Math.sin(c*Y.P*60)*Math.exp(-c*Y.P*14):0,el=1.1,e1=V().crossVectors(N,h1).normalize();
  const kopf0=add(add(Y.M,u,Y.vz),e1,-.225+zi),A0=add(kopf0,h1,-el),A1=Y.oben?vf(H,q*.15,1.72,.5):vf(H,q*.14,1.04,.5);
  let A=lin(A0,A1,sst(0,1,k));if(!Y.oben)A.addScaledVector(Y.r,q*.12*Math.sin(k*PI));else A.addScaledVector(Y.f,.12*Math.sin(k*PI));let hd=h,ed=e,gl=mix(.6,.32,sst(.1,1,k));
  // Pause: Axt steht neben der Figur
  const ru=Y.tF!=null?sst(Y.ab+.04,Y.ab+.42,t):0,vo=1-sst(.0,Y.t0+.05,t),rz=Math.max(ru,vo);if(rz>0){const r=RUHE.axt,hr=V(0,-1,0).addScaledVector(Y.f,.1).normalize(),P=vf(H,q*r[0],r[1],r[2]);const Ar=add(P,hr,-.12);A=lin(A,Ar,rz);A.addScaledVector(UP,.14*Math.sin(rz*PI));const hq=_q.clone().setFromUnitVectors(h,hr),hp=new THREE.Quaternion().slerp(hq,rz);hd=h.clone().applyQuaternion(hp);const er=Y.f.clone().addScaledVector(hd,-Y.f.dot(hd)).normalize();ed=e.clone().applyQuaternion(hp).lerp(er,rz);ed.addScaledVector(hd,-ed.dot(hd)).normalize();gl=mix(gl,.98,rz)}
  const fuss=add(A,hd,el-AXL);if(da>.01)legM('axt',lage(fuss,ed,hd,da));
  greif(H,q,add(A,hd,el-gl),da);greif(H,-q,add(A,hd,.02),da*(1-sst(.0,.5,rz)))}

 function saegen(Y,H,t,dt,da){const q=Y.q,[s,tf]=zug(Y,t),u=Y.u,x=Y.modus==='baum'?V().crossVectors(UP,u).normalize():add(Y.f.clone().multiplyScalar(Math.cos(HB)),UP,-Math.sin(HB));if(x.dot(Y.f)<0)x.negate();
  const R=Y.R,vor=mix(Y.Rv+.004,Y.modus==='stamm'?-R*.96:-R*.72,tf);
  if(Y.Z&&!Y.da.k&&t>Y.s0&&t<Y.ab+.05&&(Y.kt==null||t-Y.kt>.045)){Y.kt=t;Y.Z.kerbe('saege',vor)}
  // Takt: ein Geräusch und Sägemehl bei jedem Zug, auf der Seite der Figur mehr
  const n=Math.floor((t-Y.s0)/Y.P*2);if(t>=Y.s0&&t<Y.ab&&n!==Y.zn){Y.zn=n;laut('saege');if(n%2===0){Y.zt=t;Y.o.treffer&&Y.o.treffer(n/2+1)}}
  const nahK=add(add(Y.M,u,Math.min(vor,Y.Rv*.8)),x,-Math.sqrt(Math.max(.02,R*R-Math.min(vor*vor,R*R*.96))));
  if(t>Y.s0&&t<Y.ab&&Y.R>0){const v=Math.abs(Math.sin((t-Y.s0)/Y.P*TAU)),zu=Math.sin((t-Y.s0)/Y.P*TAU)<0;const E=zu?nahK:add(nahK,x,2*Math.sqrt(Math.max(.02,R*R-Math.min(vor*vor,R*R*.96)))),z=zu?-1:1;for(let i=0;i<2;i++)if(Math.random()<dt*(zu?60:42)*v)krume(E.x+rr(-.04,.04),E.y-.02,E.z+rr(-.04,.04),z*Y.f.x*rr(.2,1)+rr(-.25,.25),rr(-.1,.6),z*Y.f.z*rr(.2,1)+rr(-.25,.25),rr(.018,.042),Math.random()<.7?F.mehl:F.span2,rr(.5,.8),0)}
  if(Y.Z||Y.modus==='baum'){const g=sst(0,1,tf)*(Y.tF!=null?1-sst(Y.tS+.1,Y.tS+.4,t):1);if(g>.02&&t>Y.s0){_m.makeRotationY(Y.yaw);_m.scale(_s.set(.24*g,.16*g,.2*g));_m.setPosition(nahK.x-Y.f.x*.1,Y.fuss.y+.015,nahK.z-Y.f.z*.1);legM('mehl',_m)}}
  const an=sst(Y.t0-.05,Y.s0,t);let o=add(add(Y.M,u,vor),x,-R-.1-Y.A+Y.A*s),y=u.clone(),xx=x.clone();if(an<1){o.addScaledVector(u,.3*(1-an))}
  const ru=Y.tF!=null?sst(Y.ab+.0,Y.ab+.42,t):0,vo=1-sst(0,Y.t0+.02,t),rz=Math.max(ru,vo);
  if(rz>0){const r=RUHE.saege,xr=add(Y.f.clone().multiplyScalar(.86),UP,-.5).normalize(),P=vf(H,q*r[0],r[1],r[2]),yr=UP.clone().addScaledVector(xr,-xr.y).normalize(),or=add(add(P,xr,.17),yr,-.08),raus=sst(0,.45,rz),dr=sst(.35,1,rz);
   if(ru>0){o.addScaledVector(x,-Y.A*.4*raus);o.addScaledVector(u,.32*raus)}o=lin(o,or,dr);_q.setFromRotationMatrix(lage(V(),xx,y));const Q=_q.clone(),Q2=new THREE.Quaternion().setFromRotationMatrix(lage(V(),xr,yr));Q.slerp(Q2,dr);xx=V(1,0,0).applyQuaternion(Q);y=V(0,1,0).applyQuaternion(Q)}
  if(da>.01)legM('saege',lage(o,xx,y,da));greif(H,q,add(add(o,xx,-.2),y,.08),da);
  const zw=da*(1-sst(0,.35,rz));if(Y.modus==='baum'&&Y.Z){// die andere Hand stützt sich am Stamm ab
   const w=1-sst(Y.ab-.1,Y.ab+.05,t),hs=Y.Z.hand,p=hs?stuetz(H,-q,add(hs.m,Y.fuss),hs.r):add(add(add(Y.M,Y.f,-R*.8),Y.r,-q*R*.62),UP,.42);greif(H,-q,p,zw*w,1.95)}else greif(H,-q,add(add(o,xx,.03),y,.3),zw)}

 function spaene(p,u,n,Y){for(let i=0;i<n;i++){const a=rr(-1.1,1.1),k=rr(.8,2.1),d=u.clone().applyAxisAngle(UP,a);Y.sp.push({p:V(p.x+rr(-.05,.05),p.y+rr(-.03,.05),p.z+rr(-.05,.05)),v:V(d.x*k,rr(.9,2.4),d.z*k),a:V(rr(-1,1),rr(-1,1),rr(-1,1)).normalize(),w:rr(6,16),r:rr(0,6),t:0,d:rr(.9,1.5),s:rr(.045,.1)})}while(Y.sp.length>66)Y.sp.shift()}
 // Staubwolken: weiche Scheiben, die zur Kamera schauen
 let PU=null;
 function puff(Y,p,n,r){for(let i=0;i<n;i++){const a=rr(0,TAU);Y.pu.push({p:V(p.x+Math.cos(a)*r*rr(.3,1),p.y+rr(0,.12),p.z+Math.sin(a)*r*rr(.3,1)),v:V(Math.cos(a)*.7,rr(.15,.4),Math.sin(a)*.7),t:0,s:rr(.55,1)})}}
 function puffLauf(Y,dt){if(!Y.pu.length&&!(PU&&PU.count))return;if(!PU){const g=new THREE.PlaneGeometry(1,1),mt=K.W.mats.puff.clone();mt.color.set(0xd9c6a2);mt.opacity=.42;PU=new THREE.InstancedMesh(g,mt,40);PU.name='holz-staub';PU.frustumCulled=false;PU.raycast=()=>{};PU.renderOrder=5;WORLD.scene.add(PU)}
  let n=0;const Q=WORLD.camera.quaternion;for(let i=Y.pu.length-1;i>=0;i--){const c=Y.pu[i];c.t+=dt;const u=c.t/.75;if(u>=1){Y.pu.splice(i,1);continue}c.p.addScaledVector(c.v,dt*(1-u));const s=c.s*(.35+.9*Math.sqrt(u))*(1-sst(.35,1,u));if(n<40)PU.setMatrixAt(n++,_m.compose(c.p,Q,_s.set(s,s,s)))}PU.count=n;PU.visible=n>0;PU.instanceMatrix.needsUpdate=true}
 function spanLauf(Y,dt){for(let i=Y.sp.length-1;i>=0;i--){const c=Y.sp[i];c.t+=dt;if(c.t>c.d){Y.sp.splice(i,1);continue}if(!c.da){c.v.y-=8.5*dt;c.p.addScaledVector(c.v,dt);c.r+=c.w*dt;if(c.p.y<Y.fuss.y+.03){c.p.y=Y.fuss.y+.03;if(c.v.y<-1.2){c.v.y*=-.28;c.v.x*=.4;c.v.z*=.4}else{c.da=1;c.a.set(0,1,0)}}}const s=c.s*(1-sst(c.d-.25,c.d,c.t));_m.compose(c.p,_q.setFromAxisAngle(c.a,c.r),_s.set(s,s,s));legM('span',_m)}}
 // Laub (im Winter Schnee) rieselt aus der Krone
 function rieseln(Y,n){if(!Y.o.laub&&K.SEA!=='winter')return;const Z=Y.Z;if(!Z)return;for(let i=0;i<n;i++){const p=Z.pk[Math.floor(Math.random()*Z.pk.length)];if(!p||p.y<1)continue;krume(Y.fuss.x+p.x,Y.fuss.y+p.y,Y.fuss.z+p.z,rr(-.3,.3),-.1,rr(-.3,.3),rr(.05,.085),laubF(),rr(1.1,1.8),2)}}

 function fallen(Y,H,t,dt){const Z=Y.Z,d=Y.d,Hw=add(Y.H,Y.fuss);
  einmal(Y,'k',()=>{laut('bruch');Z.kerbe(Y.art,Y.art==='axt'?-Y.R*.45:-Y.R*.72,.14,1);spaene(add(Y.M,Y.u,-.1),Y.u,8,Y);rieseln(Y,6)});
  // Splitter an der Bruchstelle
  const sp=sst(Y.tF+.1,Y.tF+.4,t)*(t>Y.tS+.1?1-sst(0,.25,t-Y.tS-.1):1);if(sp>.02){const x=Y.ax,k=Y.R*.62;_m.makeBasis(x,UP,V().crossVectors(x,UP));_m.scale(_s.set(k,.2*sp,k*.8));_m.setPosition(Hw.x-d.x*.03,Y.fuss.y+(Hw.y-.02-Y.fuss.y)*(t>Y.tS+.1?1-sst(0,.3,t-Y.tS-.1):1),Hw.z-d.z*.03);legM('splitter',_m)}
  if(t<Y.tI&&t>Y.tF+.35&&Math.random()<dt*16)rieseln(Y,1);
  einmal(Y,'s2',()=>0);if(t>Y.tF+.55)einmal(Y,'kn',()=>laut('axt'));
  const L=Z.hoch;if(t>=Y.tI)einmal(Y,'i',()=>{laut('fall');for(let i=0;i<5;i++){const a=.6+L*(i+.4)/5,x=Hw.x+d.x*a,z=Hw.z+d.z*a,b=.25+(i>1?.55:.1);puff(Y,V(x,Y.fuss.y+.15,z),3,b+.15);if(i>1)wolke(V(x,Y.fuss.y+.35,z),Y.o.laub?6:3,Y.o.laub||K.SEA==='winter'?laubF:F.rinde,.075,1.5,Y.o.laub?2:0,1.1,b)}});
  if(t>=Y.tL)scheite(Y,H,t,dt,oberM(Y,Y.tL-.001),0)}
 function bruch(Y,H,t,dt){const Z=Y.Z;einmal(Y,'k',()=>{laut('bruch');Z.kerbe(Y.art,Y.art==='axt'?-Y.R*.86:-Y.R*.96,.14,1);spaene(add(Y.M,Y.u,-.1),Y.u,12,Y);puff(Y,V(Y.M.x,Y.fuss.y+.15,Y.M.z),4,.35)});if(t>=Y.tL)scheite(Y,H,t,dt,null)}
 // Der Stamm zerfällt in Stücke, sie hüpfen einmal und fliegen der Figur in die Arme
 function scheite(Y,H,t,dt,M0){const Z=Y.Z,e=t-Y.tL;einmal(Y,'z',()=>{laut('pop');const a=Y.sch;for(const c of a){const p=ort0(Y,c,M0);wolke(p,3,Y.o.laub?laubF:F.rinde,.07,1.2,Y.o.laub?2:0,.9,.35);puff(Y,p,2,.3)}});
  const brust=vf(H,0,1.02,.66),ab=1-sst(Y.sek-.2,Y.sek-.02,t);let arm=sst(Y.tS-.12,Y.tS+.16,t);
  for(const c of Y.sch){const p0=c.p0||(c.p0=ort0(Y,c,M0)),q0=c.q0||(c.q0=ausr(Y,c,M0));const h=cl(e/.32,0,1),bod=Y.fuss.y+c.r*.98,y=e<.32?mix(p0.y,bod,h)+c.v[1]*.16*Math.sin(h*PI):bod,p=V(p0.x+c.v[0]*.34*h,Math.max(bod,y),p0.z+c.v[2]*.34*h),Q=q0.clone().premultiply(new THREE.Quaternion().setFromAxisAngle(UP,c.w*.22*h));
   // liegend: Achse waagerecht
   {const a=V(0,1,0).applyQuaternion(Q),b=V(a.x,a.y*(1-h),a.z).normalize();Q.premultiply(new THREE.Quaternion().setFromUnitVectors(a,b))}
   const f=cl((t-Y.tS-c.i*.075)/.36,0,1);let s=1;if(f>0){const j=c.i%3,z=vf(H,(j-1)*.2*(j===1?0:1),1.02+(j===1?.17:0),.66+.0*j),g=f*f*(3-2*f);p.lerp(z,g);p.y+=.75*4*g*(1-g)*.8;s=mix(1,.52,g);const quer=new THREE.Quaternion().setFromUnitVectors(UP,add(Y.f.clone().multiplyScalar(.25),Y.r).normalize());Q.slerp(quer,g);if(f>=1){einmal(Y,'c'+c.i,()=>laut('tipp'));if(c.i>=3&&c.i<Y.sch.length)s*=1-sst(0,.14,t-Y.tS-c.i*.075-.36);s*=ab}}
   const l=mix(c.l,Math.min(c.l,1.15),f)*s,r=c.r*mix(1,.92,h)*s*mix(1,Math.min(1,.2/c.r/.52),f);if(s<.02)continue;_m.compose(p,Q,_s.set(r,l,r));legM(Z.scheit,_m)}
  const w=arm*(1-sst(Y.sek-.12,Y.sek,t)*.6);for(const z of[1,-1])greif(H,z,vf(H,z*.3,.88,.6),w)}
 function ort0(Y,c,M0){const Z=Y.Z;if(M0)return add(Z.mitte,Z.n,c.k).applyMatrix4(M0);const z=c.k>=0?1:-1;return add(add(Z.mitte,Z.n,c.k+z*.17),Y.fuss)}
 function ausr(Y,c,M0){const Q=new THREE.Quaternion().setFromUnitVectors(UP,Y.Z.n);if(M0){const R=new THREE.Quaternion();M0.decompose(V(),R,V());Q.premultiply(R)}return Q}

 /* ---------- STRAUCH ABHACKEN ----------
    Vom Blitz getroffen oder alt und kahl: Die freie Hand greift ein Bündel Ruten und biegt es her, die Axt kappt es am Fuß, es wandert auf einen Haufen.
    Dann spalten zwei Hiebe den Wurzelstock, beide Hände ziehen ihn aus der Erde, und das Holz kommt dazu auf die Arme.
    Die Ruten sind die echten Netze des Strauchs: nach zusammenhängenden Stücken sortiert, in Schnitthöhe geteilt */
 const HC=.17,yv=a=>V(Math.sin(a),0,Math.cos(a)),rv=a=>V(-Math.cos(a),0,Math.sin(a)),zuQ=(a,b)=>new THREE.Quaternion().setFromUnitVectors(a,b);
 // Zusammenhängende Stücke eines Netzes: Dreiecke, tiefster und höchster Punkt, ein paar Stützpunkte
 function klumpen(q){const L=lesen(q.g,q.m),n=L.length/FL/3,par=new Int32Array(n).map((_,i)=>i),fi=i=>{while(par[i]!==i)i=par[i]=par[par[i]];return i},at=new Map();
  for(let i=0;i<n*3;i++){const k=Math.round(L[i*FL]*400)+','+Math.round(L[i*FL+1]*400)+','+Math.round(L[i*FL+2]*400),t=i/3|0;if(at.has(k))par[fi(t)]=fi(at.get(k));else at.set(k,t)}
  const G=new Map();for(let t=0;t<n;t++){const w=fi(t);(G.get(w)||G.set(w,[]).get(w)).push(t)}
  return[...G.values()].map(T=>{let lo=V(0,9,0),hi=V(0,-9,0);const P=[],m=V();T.forEach((t,j)=>{for(let i=0;i<3;i++){const o=(t*3+i)*FL,p=V(L[o],L[o+1],L[o+2]);m.add(p);if(p.y<lo.y)lo=p;if(p.y>hi.y)hi=p;if((j*3+i)%Math.max(1,T.length*3/14|0)===0)P.push(p)}});P.push(lo,hi);return{q,L,T,lo,hi,P,m:m.divideScalar(T.length*3)}})}
 // Ein Bündel aus Stücken: über der Schnitthöhe in das Bündel, darunter in den Stock (Seite −1 oder 1)
 function buendel(Cs,schnitt,unter,r){const E=sammler(),caps=[];let b=V(),n=0;
  const teil=(c,z,ab)=>{for(const t of c.T){const P=[0,1,2].map(i=>c.L.subarray((t*3+i)*FL,(t*3+i+1)*FL)),Q=[];if(!schnitt){if(z>0)for(const v of P)ab(v);continue}for(let i=0;i<3;i++){const A=P[i],B=P[(i+1)%3],a=(A[1]-HC)*z,e=(B[1]-HC)*z;if(a>=0)Q.push(A);if((a>=0)!==(e>=0)){const k=a/(a-e),v=new Float32Array(FL);for(let f=0;f<FL;f++)v[f]=mix(A[f],B[f],k);Q.push(v);if(z>0)(c.X||(c.X=[])).push(V(v[0],v[1],v[2]))}}for(let i=1;i+1<Q.length;i++){ab(Q[0]);ab(Q[i]);ab(Q[i+1])}}};
  const oben=[];for(const c of Cs){const l=[];teil(c,1,v=>l.push(Float32Array.from(v)));oben.push([c,l]);if(c.X){const p=c.X.reduce((a,x)=>a.add(x),V()).divideScalar(c.X.length),R=c.X.reduce((a,x)=>Math.max(a,x.distanceTo(p)),0);if(R>.008&&R<.16)caps.push({p,r:R*.96});b.add(p);n++;if(unter){const s=p.dot(r)>0?1:-1;teil(c,-1,v=>rein(unter[s],c.q,v))}}}
  if(!n){let m=null;for(const c of Cs)for(const p of c.P)if(!m||Math.hypot(p.x,p.z)<Math.hypot(m.x,m.z))m=p;b=m.clone();n=1}else b.divideScalar(n);
  const ax=V();let g=0;for(const c of Cs)for(const p of c.P){const d=p.clone().sub(b),l=d.length();if(l>.25){ax.addScaledVector(d,l);g++}}if(!g)ax.set(0,1,0);ax.normalize();
  const zur=zuQ(ax,UP);let len=.2;const f=l=>{_v.set(l[0],l[1],l[2]).sub(b).applyQuaternion(zur);l[0]=_v.x;l[1]=_v.y;l[2]=_v.z;len=Math.max(len,_v.y);_v.set(l[3],l[4],l[5]).applyQuaternion(zur);l[3]=_v.x;l[4]=_v.y;l[5]=_v.z};
  for(const[c,l]of oben)for(const v of l){f(v);rein(E,c.q,v)}for(const c of caps)c.l=c.p.clone().sub(b).applyQuaternion(zur);
  return{E,b,ax,len,caps,Q0:zuQ(UP,ax),gl:cl(len*.5,.3,.62)}}
 const netzE=(E,A)=>Object.values(E.o).map(d=>{const m=netzTeil({...d.q,inst:0},geo(d.L));A.push(m);return{m}});
 function bauenS(o){const m=inn().AV.H.m,fuss=V(o.x,0,o.z),von=[m.x,m.z],yaw=Math.atan2(o.x-m.x,o.z-m.z),f=yv(yaw),r=rv(yaw),ka=kam();let q=r.x*ka[0]+r.z*ka[1]<-.25?-1:1;
  const frei=s=>!WORLD.isBlocked(m.area,o.x+r.x*s*1.5-f.x*.5,o.z+r.z*s*1.5-f.z*.5);if(!frei(-q)&&frei(q))q=-q;
  const Y={o,t:0,da:{},fuss,von,art:'axt',modus:'strauch',ph:0,sp:[],pu:[],f,r,q,yaw,yaw0:yaw,M:add(fuss,UP,.2),R:.2};KOHLE=!!o.kohle;
  // sortieren: Boden, stehende Ruten in vier Sektoren (vorn zuerst), liegende Bruchstücke
  const alle=[],boden=[],lie=[];for(const q of o.T){const k=klumpen(q);if(q.rolle==='boden')boden.push(...k);else if(q.rolle==='liegt')lie.push(k);else for(const c of k)(c.hi.y<.14?boden:alle).push(c)}
  const Sk=[[],[],[],[]],fest=[],rest=[];for(const c of alle)(c.lo.y<HC-.02&&c.hi.y>HC+.12?fest:rest).push(c);const sek=c=>{const a=c.hi.x*r.x*q+c.hi.z*r.z*q,b=c.hi.x*f.x+c.hi.z*f.z;return b<.05?(a>0?0:1):(a>0?3:2)};
  for(const c of fest)Sk[c.s=sek(c)].push(c);const da=[...fest];rest.sort((a,b)=>a.lo.y-b.lo.y);for(const c of rest){let b=null,bd=1e9;for(const e of da)for(const p of e.P){const d=p.distanceToSquared(c.lo);if(d<bd){bd=d;b=e}}c.s=b?b.s:0;Sk[c.s].push(c);da.push(c)}
  const unter={'-1':sammler(),1:sammler()},eigen=[];Y.B=Sk.filter(k=>k.length).map(k=>buendel(k,true,unter,r));
  Y.N=Y.B.length;for(const k of lie){const g=[...k].sort((a,b)=>a.m.z-b.m.z),h=g.length>>1;for(const t of[g.slice(0,h),g.slice(h)])if(t.length){const b=buendel(t,false,null,r);b.liegt=1;Y.B.push(b)}}
  for(const b of Y.B)b.L=netzE(b.E,eigen);const bo=sammler();for(const c of boden)for(const t of c.T)rein(bo,c.q,c.L.subarray(t*3*FL,(t+1)*3*FL));
  Y.boden=netzE(bo,eigen);Y.stub={'-1':netzE(unter[-1],eigen),1:netzE(unter[1],eigen)};
  Y.Z={weg(){for(const m of eigen){WORLD.scene.remove(m);m.geometry.dispose()}}};o.aus(true);
  // Zeiten
  Y.P=.8;Y.t0=.4;Y.B.forEach((b,i)=>{b.i=i;b.t=b.liegt?99:Y.t0+.52+i*Y.P});const l=Y.tZ=Y.t0+.52+(Y.N-1)*Y.P;Y.H=[l+.98,l+1.62];Y.tL=Y.H[1]+.3;Y.tP=Y.tL+.52;Y.tS=Y.tP+.2;Y.B.forEach((b,i)=>b.s=Y.tS+.06*i);Y.sek=Y.tS+.06*Y.B.length+.86;Y.tF=Y.tP;
  // Standplätze: je Bündel ein kleiner Schritt um den Strauch, zum Spalten zurück, zum Heben dicht heran
  const ort=(a,d)=>[fuss.x-Math.sin(yaw+a)*d,fuss.z-Math.cos(yaw+a)*d];Y.W=[[0,von]];Y.B.slice(0,Y.N).forEach((b,i)=>Y.W.push([b.t-.62,ort([.22,-.12,-.2,.24][i%4]*q,i<2?1.42:1.2)]));Y.W.push([l+.32,ort(0,1.4)],[Y.H[1]+.16,ort(0,.92)],[Y.tP+.04,ort(0,1.2)]);
  Y.hau=add(add(fuss,r,-q*1.25),f,-.62);return Y}
 // Stelle der Figur zur Zeit t und wie schnell sie gerade geht
 function stelle(Y,t){let p=Y.W[0][1],g=0;for(let i=1;i<Y.W.length;i++){const[a,z]=Y.W[i],d=i===1?Y.t0:.34,k=sst(a<0?0:a,(a<0?0:a)+d,t);if(k>0&&k<1){g=Math.sin(k*PI)*Math.min(1,Math.hypot(z[0]-p[0],z[1]-p[1])*3)}p=[mix(p[0],z[0],k),mix(p[1],z[1],k)]}return[p,g]}
 // Ausholen der Axt: 0 = im Holz, 1 = ganz oben; dazu der Hieb, um den es geht
 function holen(Y,t){const T=[...Y.B.slice(0,Y.N).map(b=>b.t),...Y.H];let i=T.findIndex(x=>t<x);if(i<0)return[.18*sst(.06,.2,t-Y.H[1]),T.length-1,t-Y.H[1]];const d=i?T[i]-T[i-1]:.9,b=1-(T[i]-t)/d,e=i?t-T[i-1]:9;let k=b<.12&&i?0:b<.36?mix(i?0:.3,.36,sst(.12,.36,b)):b<.66?mix(.36,1,sst(.36,.66,b)):b<.8?1+.03*Math.sin((b-.66)/.14*PI):1-Math.pow((b-.8)/.2,2.2);return[k,i,e]}
 const phasen=(Y,t)=>{const o=sst(Y.tZ+.2,Y.tZ+.55,t)*(1-sst(Y.H[1]+.12,Y.H[1]+.36,t)),l=sst(Y.H[1]+.14,Y.tL+.12,t)*(1-sst(Y.tP,Y.tP+.26,t));return{c:sst(.05,Y.t0,t)*(1-sst(Y.tZ+.2,Y.tZ+.55,t)),o,l,g:sst(Y.tP,Y.tP+.3,t)}};
 function poseS(H,ov){const Y=S,t=Y.t,m=H.m,q=Y.q,[p,geh]=stelle(Y,t),[k,i,e]=holen(Y,t),F=phasen(Y,t),LV=q>0?LLP:LRP,LH=q>0?LRP:LLP,hit=k<.02?Math.exp(-e*9):0,zi=berg(.05,.18,.28,.44,e)*F.c;
  ov[LLA]+=.12;ov[LRA]+=.12;ov[LV]+=(.42-.1*k)*F.c+mix(.4,.24,k)*F.o+.42*F.l+.1*F.g;ov[LH]-=(.34-.06*k)*F.c+mix(.36,.3,k)*F.o+.26*F.l+.08*F.g;
  ov[HY]-=(mix(.17,.09,k)+.03*hit-.05*zi)*F.c+(mix(.16,.02,k)+.03*hit)*F.o+.2*F.l;ov[HZ]+=(.05-.05*k)*F.c+mix(.07,-.06,k)*F.o;
  ov[TP]+=(mix(.6,.36,k)-.24*zi)*F.c+mix(.62,-.14,k)*F.o+.88*F.l+.12*F.g;ov[TY]+=q*((mix(.14,-.42,k)+.42*zi)*F.c+mix(.04,-.3,k)*F.o);ov[TR]+=q*.07*zi*F.c;
  ov[NP]+=mix(-.22,-.12,k)*F.c+mix(-.18,.06,k)*F.o-.3*F.l+.05*F.g;ov[NY]-=q*((mix(.06,-.26,k)+.1*zi)*F.c+mix(.02,-.24,k)*F.o);
  // ziehen mit aller Kraft, dann gibt die Erde nach
  const kr=berg(Y.tL+.16,Y.tL+.3,Y.tP-.03,Y.tP+.02,t),lo=t>Y.tP?Math.exp(-(t-Y.tP)*6)*Math.sin((t-Y.tP)*15):0;ov[TP]-=.16*kr+.3*lo;ov[HY]+=.05*kr+.05*lo+.008*Math.sin(t*52)*kr;ov[TR]+=.025*Math.sin(t*47)*kr;ov[HZ]-=.05*kr;
  let x=0;for(const b of Y.B){const a=t-b.s-.36;if(a>0)x+=Math.exp(-a*15)*.025}ov[HY]-=x;
  if(geh>.01){Y.ph+=.26;const s=Math.sin(Y.ph)*.42*geh;ov[LLP]+=s;ov[LRP]-=s;ov[HY]+=.03*Math.abs(Math.cos(Y.ph))*geh}
  m.x=p[0];m.z=p[1];const ya=Math.atan2(Y.fuss.x-p[0],Y.fuss.z-p[1]);Y.yaw=ya;inn().AV.faceYaw=m.tyaw=ya;m.yaw+=Math.atan2(Math.sin(ya-m.yaw),Math.cos(ya-m.yaw))*.3}
 // Lage eines Bündels: gebogen am Fuß, gezogen, geworfen, auf dem Haufen, zuletzt auf den Armen. d = Richtung zur Spitze, w = wie weit zusammengerafft
 function rute(Y,H,b,t){const q=Y.q,f=yv(Y.yaw),r=rv(Y.yaw),B0=add(Y.fuss,b.b);let B=B0.clone(),d=b.ax.clone(),w=1,s=1,hand=null;
  if(!b.liegt){const zu=sst(b.t-.46,b.t-.14,t),Gh=vf(H,-q*.2,.86,.92),e=t-b.t,pl=b.len>1.6?sst(.02,.42,t):0;/* große Sträucher: die Ruten weichen der Figur aus */if(pl){const nah=Math.max(0,-d.dot(yv(Y.yaw0)));d.addScaledVector(yv(Y.yaw0),(nah*1.15+.05)*pl).addScaledVector(rv(Y.yaw0),d.dot(rv(Y.yaw0))*.5*pl*(nah>.05?1:0)).normalize()}d.lerp(Gh.clone().sub(B0).normalize(),.8*zu).normalize();w=mix(mix(1,.8,pl),.6,zu);
   if(e>0){if(!b.dh){b.dh=d.clone();b.g=add(B0,d,b.gl)}const S1=vf(H,-q*.6,1.02,.5),z=sst(0,.27,e),dz=add(add(UP.clone().multiplyScalar(.75),r,-q*.5),f,.45).normalize();d=b.dh.clone().lerp(dz,z).normalize();w=mix(.6,.42,z);const G=lin(b.g,S1,z);G.y+=.1*Math.sin(z*PI);B=add(G,d,-b.gl);
    if(e>.3){if(!b.w0)b.w0=[add(B,d,b.len/2),d.clone()];const u=cl((e-.3)/.36,0,1),n=b.i,dp=add(yv(Y.yaw0+.12*(n%2?1:-1)+.05*n),UP,.05).normalize(),Z=add(add(Y.hau,rv(Y.yaw0),.09*((n%3)-1)),UP,.1+.055*n),C=lin(b.w0[0],Z,u);C.y=mix(b.w0[0].y,Z.y,u*u)+.32*4*u*(1-u)*.6;d=b.w0[1].clone().lerp(dp,sst(0,1,u)).normalize();const a=e-.66;if(a>0){C.y+=.06*Math.abs(Math.sin(a*13))*Math.exp(-a*8);d.y+=.1*Math.sin(a*16)*Math.exp(-a*8);d.normalize()}B=add(C,d,-b.len/2);
     if(u>=1)einmal(Y,'p'+n,()=>{laut('tipp');puff(Y,Y.hau,2,.3);wolke(add(Y.hau,UP,.12),7,Y.o.kohle?RUSS:F.rinde,.045,.9,0,.6,.35)})}}
   const los=sst(b.t+.27,b.t+.34,t);if(t>b.t-.5&&los<1)hand=[add(B,d,b.gl),sst(b.t-.5,b.t-.24,t)*(1-los)]}
  // auf die Arme, quer vor der Brust gestapelt
  const g0=cl((t-b.s)/.38,0,1);if(g0>0){if(!b.a0)b.a0=[add(B,d,b.len/2),d.clone(),w];const g=g0*g0*(3-2*g0),n=b.i,ks=Math.min(.8,1.45/b.len),re=n%4,ho=n>>2,Z=vf(H,.04*(re-1.5),1.04+.1*ho+.035*(re%2),.52+.1*re),C=lin(b.a0[0],Z,g);C.y+=.7*4*g*(1-g)*.8;const dq=add(r.clone().multiplyScalar(n%2?1:-1),f,.12*((n%3)-1)).normalize();d=b.a0[1].clone().lerp(dq,g);if(d.lengthSq()<.02)d.copy(dq);d.normalize();s=mix(1,ks,g);w=mix(b.a0[2],b.len>1.6?.4:.6,g);const f0=1-sst(Y.sek-.3,Y.sek-.02,t);s*=f0;B=add(C,d,-b.len*s/2);if(g0>=1)einmal(Y,'c'+n,()=>laut('tipp'))}
  return{B,Q:zuQ(b.ax,d).multiply(b.Q0),w,s,hand}}
 const RUSS=new THREE.Color('#3a3331'),ERDE=new THREE.Color('#5d3a26');
 function nachS(Y,H,t,dt){const q=Y.q,f=yv(Y.yaw),r=rv(Y.yaw),[k,i,e]=holen(Y,t),F=phasen(Y,t),koh=!!Y.o.kohle,farb=koh?RUSS:F_.rinde;let griff=null;
  // Ruten
  for(const b of Y.B){const z=rute(Y,H,b,t);_m.compose(z.B,z.Q,_s.set(Math.max(.001,z.w*z.s),Math.max(.001,z.s),Math.max(.001,z.w*z.s)));setzM(b.L,_m.clone());if(z.hand&&z.hand[1]>0)griff=z.hand;
   if(!b.liegt&&t>b.t)for(const c of b.caps){_p.copy(c.l).multiply(_v.set(z.w*z.s,z.s,z.w*z.s)).applyQuaternion(z.Q).add(z.B);_m.compose(_p,z.Q,_s.set(c.r*z.s*mix(1,z.w,.6),.1*z.s,c.r*z.s*mix(1,z.w,.6)));legM('schnitt',_m)}
   if(!b.liegt&&t>=b.t)einmal(Y,'h'+b.i,()=>{laut('axt');laut('bruch');const p=add(Y.fuss,b.b);spaene(p,add(add(UP.clone().multiplyScalar(.6),r,-q*.6),f,-.3).normalize(),15,Y);wolke(add(p,UP,.35),10,farb,.04,.8,0,.7,.25);puff(Y,V(p.x,.1,p.z),2,.25)})}
  // Wurzelstock: Hälften sitzen in der Erde, klaffen nach jedem Hieb weiter, kommen mit den Händen heraus
  const da=sst(.1,Y.t0+.3,t),h1=t>Y.H[0]?1:0,h2=t>Y.H[1]?1:0,fe=(x,a)=>x<0?0:a*(1-Math.exp(-x*22)*Math.cos(x*30)),kl=fe(t-Y.H[0],.05)+fe(t-Y.H[1],.3),kr=berg(Y.tL+.16,Y.tL+.3,Y.tP-.03,Y.tP,t),he=sst(Y.tP,Y.tP+.3,t),aus=1-sst(Y.sek-.3,Y.sek-.02,t),Hd={};
  for(const s of[1,-1]){const z=kr*Math.sin(t*46+s)*.02,E0=add(add(Y.fuss,rv(Y.yaw0),s*kl*.55),UP,-.03+.06*kr*sst(Y.tL,Y.tP,t)+z*.4),Z=vf(H,s*.2,.9,.56),C=lin(E0,Z,he);C.y+=.22*Math.sin(he*PI);
   const Q=new THREE.Quaternion().setFromAxisAngle(yv(Y.yaw0),s*(kl*1.25+z+.35*he)).multiply(_q.setFromAxisAngle(UP,Y.yaw0+(s>0?PI:0))),sc=mix(1,.74,he)*aus;
   _m.compose(C,Q,_s.set(sc,sc*da,sc));legM(koh?'halbk':'halb',_m);
   // Stümpfe der Ruten fahren mit
   const D=Q.clone().multiply(_q.setFromAxisAngle(UP,Y.yaw0+(s>0?PI:0)).invert());_m.compose(C,D,_s.set(sc,sc,sc)).multiply(_n.makeTranslation(0,.03,0));const Ms=_m.clone();setzM(Y.stub[s],Ms);
   for(const b of Y.B)if(!b.liegt&&t>b.t)for(const c of b.caps)if((c.p.dot(Y.r)>0?1:-1)===s){_n.compose(_p.copy(c.p),_q.identity(),_s.set(c.r,.1,c.r)).premultiply(Ms);legM('schnitt',_n)}
   Hd[s]=add(add(C,V(rv(Y.yaw0).x*s,0,rv(Y.yaw0).z*s),.24*sc),UP,.1*sc)}
  Y.H.forEach((h,n)=>{if(t>=h)einmal(Y,'s'+n,()=>{laut('axt');if(n)laut('bruch');spaene(add(Y.fuss,UP,.22),UP,16+8*n,Y);puff(Y,add(Y.fuss,UP,.1),2+n,.35);wolke(add(Y.fuss,UP,.15),8,ERDE,.05,1,0,.7,.25)})});
  if(kr>.2&&Math.random()<dt*40)wolke(add(Y.fuss,UP,.08),1,ERDE,.055,1.1,0,.7,.32);
  if(t>=Y.tP)einmal(Y,'raus',()=>{laut('rupf');laut('plop');wolke(add(Y.fuss,UP,.15),26,ERDE,.07,1.7,0,.9,.35);puff(Y,add(Y.fuss,UP,.1),5,.4);WORLD.frischErde(Y.fuss.x,Y.fuss.z,1.3)});
  if(t>Y.tP&&t<Y.tP+.7&&Math.random()<dt*26)wolke(vf(H,rr(-.3,.3),.8,.56),1,ERDE,.045,.3,0,.6,.06);
  // verbrannter Fleck und altes Laub gehen mit der frischen Erde
  {const g=1-sst(Y.tP,Y.tP+.5,t);_m.compose(Y.fuss,_q.identity(),_s.set(g<.03?.001:.6+.4*g,Math.max(.001,g),g<.03?.001:.6+.4*g));setzM(Y.boden,_m.clone())}
  axtS(Y,H,t,k,i,e,F,f,r,griff);
  // Hände: am Stock, dann unter der Last
  const hu=sst(Y.tL-.12,Y.tL+.14,t);if(hu>0)for(const s of[1,-1]){const tr=vf(H,s*.3,.9,.6),p=lin(Hd[s],tr,sst(Y.tP+.15,Y.tP+.4,t));greif(H,s,p,hu*(1-.7*sst(Y.sek-.12,Y.sek,t)),1.9)}}
 const F_=F;
 // Axt: einhändig seitlich an den Fuß der Rute, beidhändig von oben auf den Stock, danach liegt sie im Gras
 function axtS(Y,H,t,k,i,e,F,f,r,griff){const q=Y.q,T=Y.B[Math.min(i,Y.N-1)],vor=k<.03&&e<.3?Y.B[cl(i-1,0,Y.N-1)]:T,zi=k<.02?.014*Math.sin(e*55)*Math.exp(-e*13):0;
  const schlag=(P,h1,el,rad,A1)=>{const N=V().crossVectors(h1,rad).normalize(),e1=rad.clone().addScaledVector(h1,-rad.dot(h1)).normalize(),h=h1.clone().applyAxisAngle(N,-A1[1]*k),ed=e1.clone().applyAxisAngle(N,-A1[1]*k),A0=add(add(P,e1,-.2+zi),h1,-el);const A=lin(A0,A1[0],sst(0,1,k));return[A,h,ed]};
  // seitlich
  const p=add(Y.fuss,(k<.03&&e<.3&&i>0&&i<=Y.N?vor:T).b),hs=add(add(f.clone().multiplyScalar(.8),UP,-.4),r,-q*.22).normalize(),X=schlag(p,hs,.72,add(r.clone().multiplyScalar(-q*.85),UP,-.5),[add(vf(H,q*.52,1.12,.34),UP,.1*Math.sin(k*PI)),1.75]);
  // von oben
  const O=schlag(add(Y.fuss,UP,.17),add(f.clone().multiplyScalar(Math.cos(HB)),UP,-Math.sin(HB)),1.1,UP.clone().negate(),[add(vf(H,q*.15,1.72,.5),f,.12*Math.sin(k*PI)),2.15]);
  const o=sst(Y.tZ+.2,Y.tZ+.55,t);let A=lin(X[0],O[0],o);const Q=new THREE.Quaternion().setFromRotationMatrix(lage(V(),X[2],X[1])),Q2=new THREE.Quaternion().setFromRotationMatrix(lage(V(),O[2],O[1]));Q.slerp(Q2,o);let el=mix(.72,1.1,o);
  const an=sst(.02,.24,t),ab=sst(Y.H[1]+.12,Y.H[1]+.42,t);let hd=UP.clone().applyQuaternion(Q),fu=add(A,hd,el-AXL);
  // Ablegen: neben die Figur ins Gras
  if(ab>0){const L=Y.axl||(Y.axl=[add(add(Y.fuss,rv(Y.yaw0),q*.95),yv(Y.yaw0),-1.25).setY(.05),new THREE.Quaternion().setFromRotationMatrix(lage(V(),rv(Y.yaw0).multiplyScalar(q),yv(Y.yaw0)))]);fu=lin(fu,L[0],ab);fu.y+=.35*Math.sin(ab*PI);Q.slerp(L[1],ab);hd=UP.clone().applyQuaternion(Q)}
  const s=an*(1-sst(Y.sek-.4,Y.sek-.1,t));if(s>.01){_m.compose(fu,Q,_s.set(s,s,s));legM('axt',_m)}
  const gl=mix(mix(.72,1.0,.35),mix(.6,.32,sst(.1,1,k)),o),wa=an*(1-sst(.15,.6,ab));greif(H,q,add(fu,hd,AXL-mix(.72,gl,o)),wa);
  // freie Hand: am Bündel, sonst bereit; beim Spalten am Stielende
  const fr=o<.99?1-o:0;if(griff)greif(H,-q,griff[0],griff[1]*fr);if(o>0)greif(H,-q,add(fu,hd,AXL-el+.02),o*wa)}

 /* ---------- VON AUSSEN ---------- */
 function fertig(ok){const Y=S;S=null;leer();voll();if(PU){PU.count=0;PU.visible=false}if(!Y)return;if(Y.Z){Y.Z.weg();if(!ok)Y.o.aus(false)}WORLD.shDirty=true}
 async function los(o){if(!K||!inn().AV.H)return{ok:false};if(S)fertig(false);const Y=o.modus==='strauch'?bauenS(o):bauen(o);S=Y;if(o.j)o.j.sec=Y.sek;K.wach(Y.sek*1000+600);const ok=await CHARS.avatarDo('holz',Y.sek,{yaw:Y.yaw});if(S===Y)fertig(ok);return{ok,ganz:Y.tF!=null}}
 // Die Figur meldet sich im selben Bild fertig wie hier: Zu Ende Gespieltes darf nicht noch einmal aufblitzen
 function update(){if(S&&S.t>.2&&inn().AV.anim!=='holz')fertig(S.t>S.sek-.15)}

 // Teile eines Hindernisses (WORLD.hindStoff): Bäume aus dem Wald oder Stücke aus den großen Netzen
 function stoff(id,h){const F=WORLD.hindStoff(id),T=[],hin=new THREE.Matrix4().makeTranslation(-h.x,-(h.y||0),-h.z);
  for(const q of F.seg){const g=new THREE.BufferGeometry();for(const k of['position','normal','uv','color','aG']){const a=q.g.attributes[k];if(!a)continue;const s=a.itemSize,A=k==='position'?q.o:a.array.slice(q.s*s,(q.s+q.n)*s);g.setAttribute(k,new THREE.BufferAttribute(A,s))}T.push({g,m:hin,mat:q.mat,holz:2,cast:q.cast,neu:1})}
  for(const q of F.inst){if(!q.m.visible)continue;const mt=q.m.material,holz=mt.map&&!mt.alphaTest?1:0;let col=null;if(q.m.instanceColor){col=new THREE.Color();q.m.getColorAt(q.i,col)}T.push({g:q.m.geometry,m:hin.clone().multiply(q.o),mat:mt,inst:1,col,holz,dep:q.m.customDepthMaterial,cast:q.m.castShadow,recv:q.m.receiveShadow})}return T}
 // Achse, Mitte und Länge eines liegenden Stamms aus seiner Rinde
 function achse(T){const P=[],W=[K.C.wd2,K.C.wh];for(const q of T){const a=q.g.attributes.position,u=q.g.attributes.uv;for(let i=0;i<a.count;i++)if(W.includes(pal(u.getX(i),u.getY(i))))P.push(_v.fromBufferAttribute(a,i).applyMatrix4(q.m).clone())}if(P.length<20)return null;
  const c=V();P.forEach(p=>c.add(p));c.divideScalar(P.length);let xx=0,zz=0,xz=0;for(const p of P){const x=p.x-c.x,z=p.z-c.z;xx+=x*x;zz+=z*z;xz+=x*z}const a=.5*Math.atan2(2*xz,xx-zz),n=V(Math.cos(a),0,Math.sin(a)),L=P.map(p=>(p.x-c.x)*n.x+(p.z-c.z)*n.z).sort((a,b)=>a-b),lo=L[L.length*.01|0],hi=L[L.length*.99|0];const s=V(-n.z,0,n.x),y=P.map(p=>p.y).sort((a,b)=>a-b);return{n,L:hi-lo,mitte:0,c:add(c,n,(hi+lo)/2).setY(y[y.length>>1])}}
 // Schuppen: das Brett oder der Pfosten in Höhe y, der am besten vor der Figur steht (nicht der Traktor darunter)
 function holzBei(T,y,mx,mz){let B=null,bd=9;for(const q of T){if(!q.holz)continue;const L=lesen(q.g,q.m);for(let t=0;t<L.length;t+=FL*3){const p=pal(L[t+6],L[t+7]);if(p!==K.C.wd&&p!==K.C.wd2)continue;const a=L[t+1],b=L[t+FL+1],c=L[t+2*FL+1];if(Math.min(a,b,c)>y||Math.max(a,b,c)<y+.5)continue;const x=(L[t]+L[t+FL]+L[t+2*FL])/3,z=(L[t+2]+L[t+FL+2]+L[t+2*FL+2])/3,d=Math.abs(Math.hypot(x-mx,z-mz)-1.45);if(d<bd){bd=d;B=[x,z]}}}return bd<.9?B:null}
 const HACK={stumpf:[.12,.42],busch:[.4,.45],hecke:[.4,.45],zaun:[0,.7],schrott:[.45,.55]};
 const kann=h=>/^(tot|totgross|baum|baumgross|stamm|stammgross|stumpf|busch|hecke|zaun|schrott|schuppen)$/.test(h.art);
 // Wo soll die Figur stehen? [Abstand, Vorliebe]
 function platz(h){const g=gern();if(/^stamm/.test(h.art)){const A=achse(stoff(h.id,h));return[1.5,A?gern(A.n):g]}if(/^tot|^baum/.test(h.art))return[1.5,g];if(h.art==='schuppen')return[3.7,undefined];return[D_AXT+(HACK[h.art]||[.2])[0],undefined]}
 // Hindernis im verlassenen Hof. treffer(i) nur bei Kleinholz: das Wackeln und Zerfallen macht dann ui.js. Rückgabe: ok, und ob das Ende schon gezeigt wurde
 async function hind(h,treffer){const sg=/^tot|^baum|schuppen/.test(h.art),art=sg?'saege':'axt',m=inn().AV.H.m,aus=an=>{WORLD.hindForm(h.id,an?{s:.0001}:null)},b={art,x:h.x,y:h.y||0,z:h.z,aus};
  if(/^tot|^baum/.test(h.art)){const T=stoff(h.id,h),klein=h.art==='tot';const o={...b,modus:'baum',T,h:klein?.55:.68,r:.75,laub:h.art.startsWith('baum'),schlaege:/gross$/.test(h.art)?4:3};return los(o)}
  if(/^stamm/.test(h.art)){const T=stoff(h.id,h),A=achse(T);if(A)return los({...b,modus:'stamm',T,n:A.n,L:A.L,c:A.c,mitte:0,r:.7,schlaege:h.art==='stammgross'?5:3})}
  const[e,y]=HACK[h.art]||[.25,.5],dx=m.x-h.x,dz=m.z-h.z,d=Math.hypot(dx,dz)||1;if(sg){const P=holzBei(stoff(h.id,h),.95,m.x-h.x,m.z-h.z)||[dx/d*1.75,dz/d*1.75];return los({...b,modus:'baum',x:h.x+P[0],z:h.z+P[1],h:.95,r0:.1,schlaege:5,treffer})}
  return los({...b,modus:'nur',x:h.x+dx/d*e,z:h.z+dz/d*e,h:y,r0:.05,schlaege:3,treffer})}
 // Obstbaum: vom Blitz getroffen (Bruchstücke aus world.js) oder alt
 function obstTeile(o,blitz){const Ry=new THREE.Matrix4().makeRotationY((o.rot|0)*PI/2),mat=WORLD.mats.world,T=[];if(blitz){const B=WORLD.blitzTeile(o.type);T.push({g:B.boden,m:Ry,mat,holz:2,unten:1,neu:1},{g:B.steht,m:Ry,mat,holz:2,neu:1});for(const q of B.liegt)T.push({g:q.g,m:Ry,mat,holz:0,unten:1,neu:1})}
  else{const hin=new THREE.Matrix4().makeTranslation(-o.x,0,-o.z);for(const[g,M]of WORLD.teile(o.id))T.push({g,m:hin.clone().multiply(M),mat,holz:2});
   const G=paket(o.id);if(G){G.updateMatrixWorld(true);G.traverse(m=>{if(!m.isMesh||!m.visible)return;const D=m.userData;T.push({g:m.geometry,m:hin.clone().multiply(m.matrixWorld),mat:m.material,holz:D.leaf||D.twig||D.blossom?0:1,dep:m.customDepthMaterial,cast:m.castShadow,recv:m.receiveShadow})})}}return T}
 const paket=id=>typeof MODELS!=='undefined'&&MODELS.baum?MODELS.baum(id):null,verstecke=(id,an)=>{WORLD.hideObject(id,an);if(paket(id))MODELS.zeig(id,!an)};
 // Haselstrauch, vom Blitz getroffen oder alt: Ruten kappen, Stock spalten und herausheben
 function strauch(o,v,j){const blitz=!!(v&&v.tot&&!v.alt),T=obstTeile(o,blitz);if(blitz)T.forEach((q,i)=>{q.rolle=i===0?'boden':i===1?'steht':'liegt'});return los({j,art:'axt',modus:'strauch',T,x:o.x,z:o.z,kohle:blitz,aus:an=>verstecke(o.id,an)})}
 function baum(o,v,saege,j){if(o.type==='hasel')return strauch(o,v,j);
  const blitz=!!(v&&v.tot&&!v.alt),T=obstTeile(o,blitz);return los({j,art:saege?'saege':'axt',modus:'baum',T,x:o.x,y:0,z:o.z,h:.5,r:.8,laub:false,schlaege:4,kohle:blitz,aus:an=>verstecke(o.id,an)})}
 return{staub:puff,staubLauf:puffLauf,welt:k=>{K=k},pose,nach,update,hind,kann,platz,baum,gern,get szene(){return S},_rest:()=>[!!S,Object.values(NZ).reduce((a,d)=>a+d.m.count,0),WORLD.scene.children.filter(m=>m.name==='holz-teil').length]}})();
