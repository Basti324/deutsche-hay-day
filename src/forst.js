/* ===== FORST: der Wald (am 23.12.2026 abgenommen) =====
   Boden mit Moos, Laub, Farn und Heidelbeeren, besondere Orte, neue Sammelstellen und Waldtiere. world.js baut Gelände und Bäume und reicht seinen Baukasten (K) herein. Abschnitte: HILFEN · PILZE · PFLANZEN · ORTE · AUFBAU · SAMMELN · TIERE · ABLAUF */
const FORST=(()=>{
 let K=null,D=null,C=null;const PI=Math.PI,TAU=PI*2,cl=(x,a,b)=>x<a?a:x>b?b:x,sst=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t,rr=(a,b)=>a+Math.random()*(b-a);
 const LC={},lin=h=>{if(LC[h])return LC[h];const c=new THREE.Color(h);return LC[h]=[c.r,c.g,c.b]},mal3=(a,k)=>a.map(v=>v*k),mi3=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t));

 /* ---------- HILFEN ---------- */
 // Form mit eigener Farbe je Ecke: farbe(x,y,z,nx,ny,nz) → [r,g,b]
 function form(B,geo,farbe,x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=1,sz=1){const g=geo.index?geo.toNonIndexed():geo,p=g.attributes.position,o=g.attributes.normal,n=p.count,q=new Float32Array(n*3);for(let i=0;i<n;i++)q.set(farbe(p.getX(i),p.getY(i),p.getZ(i),o.getX(i),o.getY(i),o.getZ(i)),i*3);
  B.g(g,C.wh,x,y,z,rx,ry,rz,sx,sy,sz,1);const a=B.list[B.list.length-1].attributes.color.array;for(let i=0;i<a.length;i++)a[i]*=q[i]}
 const dreh=(pts,seg=14,biege)=>{const g=new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(...p)),seg);if(biege){const p=g.attributes.position;for(let i=0;i<p.count;i++){const v=biege(p.getX(i),p.getY(i),p.getZ(i));p.setXYZ(i,v[0],v[1],v[2])}}return g};
 const setz=(B,geo,x,z,ry=0,s=1,y=0)=>{const g=geo.clone();g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),ry),new THREE.Vector3(s,s,s)));B.list.push(g)};
 const MOOS=i=>K.SEA==='winter'?[.62,.68,.34]:[[.52,.78,.26],[.62,.86,.3],[.44,.68,.26]][i%3],RINDE=[1.12,1.42,1.6],oben=()=>new THREE.Vector3(0,1,0);
 const LAUBF=()=>K.SEA==='herbst'?[lin('#c8622a'),lin('#d99a34'),lin('#9c4a22'),lin('#b98a4a')]:K.SEA==='fruehling'?[lin('#a5794c'),lin('#8a6440'),lin('#b48d5e')]:[lin('#96703f'),lin('#a8834e'),lin('#7d5c38')];
 // Liegendes Laub: flache Blätter in Kreisen verstreut
 function streu(B,x,z,r,n,sd){const s0=K.seedN,F=LAUBF(),L=F.map(()=>[]);K.seed(sd*3.7+11);for(let i=0;i<n;i++){const a=K.rnd()*TAU,q=Math.sqrt(K.rnd())*r,w=K.rnd()*TAU,l=.11+K.rnd()*.09;L[i%F.length].push([new THREE.Vector3(x+Math.cos(a)*q,.025+K.rnd()*.03,z+Math.sin(a)*q),new THREE.Vector3(Math.cos(w),.12+K.rnd()*.22,Math.sin(w)).normalize(),oben(),l,l*.34,.85+K.rnd()*.3])}
  L.forEach((q,i)=>K.blaetter(B,q,C.wh,F[i],.85));K.seedN=s0}
 // Jahresringe auf einer Schnittfläche
 const ringe=(r,w=1)=>(x,y,z)=>{const d=Math.hypot(x,z)/r;return d>.9?mal3(lin('#7a5230'),w):mi3(lin('#e2b478'),lin('#bd8447'),(.5+.5*Math.sin(d*26+Math.sin(Math.atan2(z,x)*3)*.7))*.75).map(v=>v*w)};
 function schnitt(B,r,x,y,z,rx,ry,rz){const g=new THREE.RingGeometry(r*.02,r,18,8);g.rotateX(-PI/2);form(B,g,ringe(r),x,y,z,rx,ry,rz)}
 function stumpf(B,x,z,r,h,sd){B.cyl(r*.94,r*1.16,h,C.wd2,x,0,z,11,RINDE);schnitt(B,r*.93,x,h+.006,z,0,sd,0);K.wurzeln(B,x,z,r*.96,6,r*.5,RINDE,sd);K.polster(B,x-r*.5,h*.8,z+r*.4,r*.52,14,MOOS(sd|0),sd+3,{l:.12,w:.5,sy:.5})}
 // Moospolster: ein flacher Teppich aus vielen kleinen Kissen, zum Rand hin dünner
 function moos(B,x,y,z,r,sd){const w=K.SEA==='winter',n=9;for(let i=0;i<n;i++){const a=i*2.39996+sd,q=r*1.02*Math.sqrt(i/n),u=q/r,R=r*(.46-.16*u+.07*Math.sin(i*4+sd));let g=new THREE.IcosahedronGeometry(1,2);g.deleteAttribute('normal');g.deleteAttribute('uv');g=mergeVertices(g);const p=g.attributes.position;for(let k=0;k<p.count;k++){const v=1+.16*K.nz(p.getX(k)*2.6+sd+i,p.getY(k)*2.6,p.getZ(k)*2.6);p.setXYZ(k,p.getX(k)*v,p.getY(k)*v,p.getZ(k)*v)}g.computeVertexNormals();
   form(B,g,(X,Y,Z)=>{const m=.5+.5*Math.sin(X*23+Math.sin(Z*17)*2)*Math.sin(Z*21+Y*9);return mal3(mi3(lin(w?'#59692f':'#47741f'),lin(w?'#8a975a':'#82aa38'),m*.6+.32*cl(Y,0,1)),.66+.4*cl(Y,0,1))},x+Math.cos(a)*q*1.1,y-.02*u,z+Math.sin(a)*q,0,a,0,R*1.1,R*(.42-.14*u),R)}}

 /* ---------- PILZE ---------- */
 const PF={st:['#6b3a1c','#a9672f','#c98d4c'],ma:['#4f2a18','#7d4526','#a0653a'],rand:'#e9cf9c',stiel:'#efe2c6',schwamm:'#e6d391'};
 // Steinpilz: dicker, bauchiger Stiel, polsterförmiger Hut mit hellem Rand
 function steinpilz(B,x,z,s,ry,f=PF.st,schlank=1){const o=(u,v,w)=>u*schlank;
  form(B,dreh([[.001,0],[.09*schlank,0],[.118*schlank,.05],[.112*schlank,.12],[.084*schlank,.21],[.074*schlank,.3]],12),(X,Y,Z)=>{const n=.5+.5*Math.sin(Math.atan2(Z,X)*9+Y*30);return mi3(mi3(lin('#cfae7c'),lin(PF.stiel),sst(0,.1,Y)),lin('#d8bd92'),n*.35)},x,0,z,0,ry,0,s,s,s);
  form(B,dreh([[.066,.292],[.15,.275],[.218,.288],[.246,.325],[.232,.375],[.18,.425],[.1,.456],[.001,.465]],16,(X,Y,Z)=>{const a=Math.atan2(Z,X),k=1+.05*Math.sin(a*2+ry)+.03*Math.sin(a*5+1);return[X*k,Y+.012*Math.sin(a*3+ry)*Math.hypot(X,Z)/.2,Z*k]}),(X,Y,Z,nx,ny)=>{if(ny<-.35)return mi3(lin(PF.schwamm),lin('#c9b06a'),sst(.12,.07,Math.hypot(X,Z)));const t=sst(.29,.46,Y);return mi3(mi3(lin(PF.rand),lin(f[2]),sst(.29,.325,Y)),mi3(lin(f[1]),lin(f[0]),t),sst(.32,.43,Y))},x,0,z,.05*Math.sin(ry*3),ry,.06*Math.cos(ry*5),s,s,s)}
 // Pfifferling: goldgelber Trichter mit welligem Rand und Leisten
 function pfifferling(B,x,z,s,ry){const w=(X,Y,Z)=>{const a=Math.atan2(Z,X),r=Math.hypot(X,Z),q=sst(.08,.2,r);return[X*(1+q*(.13*Math.sin(a*3+ry)+.07*Math.sin(a*7))),Y+q*.035*Math.sin(a*4+ry*2),Z*(1+q*(.13*Math.sin(a*3+ry)+.07*Math.sin(a*7)))]};
  form(B,dreh([[.001,0],[.036,0],[.045,.06],[.052,.14],[.09,.215],[.165,.275],[.2,.292],[.19,.306],[.12,.28],[.05,.225],[.001,.2]],18,w),(X,Y,Z,nx,ny)=>{const a=Math.atan2(Z,X),r=Math.hypot(X,Z);if(ny>.1&&r<.19&&Y>.19)return mi3(lin('#e98a16'),lin('#ffbe35'),sst(.02,.17,r));const st=.5+.5*Math.sin(a*18);return mi3(mi3(lin('#ffe3a0'),lin('#f6b63e'),sst(.02,.16,Y)),lin('#d9861c'),st*.6*sst(.1,.2,Y))},x,0,z,.08*Math.sin(ry*2),ry,.08*Math.cos(ry*3),s,s,s)}
 // Parasol: hoher, dünner Stiel mit Ring und schuppigem Schirm
 function parasol(B,x,z,s,ry,zu=0){form(B,dreh([[.001,0],[.052,0],[.056,.04],[.034,.09],[.028,.52],[.02,.56]],9),(X,Y,Z)=>{const n=.5+.5*Math.sin(Y*70+Math.sin(Math.atan2(Z,X)*3)*2);return mi3(lin('#efe0c4'),lin('#a98055'),n*.55*sst(.4,.1,Y)+.1)},x,0,z,0,ry,0,s,s,s);
  B.g(new THREE.TorusGeometry(.043*s,.013*s,5,12).rotateX(PI/2),C.wh,x,.4*s,z,0,0,0,1,1.4,1,[.95,.86,.68]);
  const P=zu?[[.02,.5],[.075,.44],[.105,.47],[.1,.55],[.06,.615],[.001,.64]]:[[.02,.545],[.12,.53],[.235,.5],[.262,.512],[.24,.555],[.15,.603],[.07,.625],[.05,.65],[.001,.662]];
  form(B,dreh(P,16),(X,Y,Z,nx,ny)=>{const r=Math.hypot(X,Z),a=Math.atan2(Z,X);if(ny<-.2)return mal3(lin('#f4ead3'),.82+.18*(.5+.5*Math.sin(a*22)));if(r<.075)return lin('#7a4a2a');const sch=Math.sin(a*8+Math.floor(r*28)*1.7)>.15&&r>.09?1:0;return mi3(lin('#ecdcbc'),lin('#a06c40'),sch*.75*sst(.27,.2,r)+.08)},x,0,z,.04*Math.sin(ry),ry,.05*Math.cos(ry*2),s,s,s)}
 // Fliegenpilz: nur zum Anschauen, wird nicht gesammelt
 function fliegenpilz(B,x,z,s,ry,jung=0){form(B,dreh([[.001,0],[.075,0],[.08,.05],[.05,.12],[.042,.34]],10),()=>lin('#f6efe2'),x,0,z,0,ry,0,s,s,s);form(B,dreh([[.044,.27],[.088,.225],[.092,.235],[.046,.29]],12),()=>lin('#fbf5e8'),x,0,z,0,ry,0,s,s,s);
  const w=jung?.15:.235,h=jung?.2:.135,y=.3;form(B,dreh([[.04,y+.01],[w*.8,y-.012],[w,y+.012],[w*.94,y+h*.42],[w*.68,y+h*.78],[w*.34,y+h*.96],[.001,y+h]],16),(X,Y,Z,nx,ny)=>ny<-.2?lin('#f6eede'):mi3(lin('#e8432a'),lin('#c01f17'),sst(y,y+h,Y)),x,0,z,.07*Math.sin(ry),ry,.07*Math.cos(ry*2),s,s,s);
  for(let i=0;i<13;i++){const a=i*2.4+ry,u=Math.sqrt((i+.4)/13)*.9,q=Math.sqrt(Math.max(0,1-u*u));B.orb((.024-.009*u)*s,C.wh,x+Math.cos(a)*u*w*s,(y+.012+q*(h-.008))*s,z+Math.sin(a)*u*w*s,1.1,.6,1.1,[1.08,1.05,.98],6)}}
 // kleine Schwammerl an Stümpfen
 function schwaemmchen(B,x,y,z,n,r,sd){for(let i=0;i<n;i++){const a=i*2.4+sd,q=r*Math.sqrt((i+.5)/n),h=.09+((i*7+3)%5)*.016,X=x+Math.cos(a)*q,Z=z+Math.sin(a)*q;B.cylC(.012,.016,h,C.wh,X,y+h/2,Z,0,0,0,5,lin('#c9a26a'));form(B,dreh([[.012,0],[.055,-.004],[.058,.012],[.035,.036],[.001,.046]],9),(u,v)=>mi3(lin('#e6a851'),lin('#a55a22'),sst(.03,.046,v)),X,y+h-.005,Z)}}
 // Baumpilz: halbrunde Konsolen übereinander
 function konsole(B,x,y,z,ry,s){for(let i=0;i<3;i++){const g=new THREE.SphereGeometry(.2*s*(1-i*.18),12,7,0,PI);form(B,g,(X,Y,Z)=>Z>.15*s*(1-i*.18)?lin('#f0dcb2'):Y<-.02?lin('#d9bd8c'):mi3(lin('#8a5a36'),lin('#c98d52'),(.5+.5*Math.sin(Z*60/s))),x+(i%2?.09:-.05)*s*Math.cos(ry),y+i*.19*s,z+(i%2?-.09:.05)*s*Math.sin(ry),0,ry,0,1,.3,1)}}

 /* ---------- PFLANZEN (je Jahreszeit einmal als Vorlage, dann verteilt) ---------- */
 const VORL={
  // Farn: gebogene Wedel mit vielen schmalen Fiedern
  farn:v=>{const b=new K.Bd(false),S=K.SEA,L=[],up=oben(),W=S==='winter',n=W?4:7,F=S==='herbst'?[lin('#c47a2c'),lin('#a8602a'),lin('#d39a45')]:W?[lin('#8a6a4a'),lin('#a08158'),lin('#7a5c40')]:[lin('#5f9a34'),lin('#74ae3c'),lin('#4c8630')],T=[[],[],[]];K.seed(v*7+90);
   for(let i=0;i<n;i++){const a=i/n*TAU+v*.4+K.rnd()*.3,l=.62+K.rnd()*.22,h=W?.16:.4+K.rnd()*.14,c=Math.cos(a),q=Math.sin(a),P=u=>new THREE.Vector3(c*l*u,h*Math.sin(u*2.35)*1.05+.02,q*l*u),fe=!!(GAME.admin||GAME.probe),m=fe?17:10;K.ast(b,[P(0),P(.35),P(.7),P(1)].map(p=>[p.x,p.y,p.z]),.011,.004,C.wh,lin(W||S==='herbst'?'#8a5a34':'#6f8f3c'),4);
    for(let k=1;k<=m;k++){const u=.14+k*(fe?.0495:.084),p=P(u),t=P(u+.04).sub(p).normalize(),g=.25*Math.sin(Math.min(1,u*1.25)*PI*.86+.32)+.02;for(const s of[-1,1]){const d=new THREE.Vector3(-q*s,-.12,c*s).multiplyScalar(.92).addScaledVector(t,.42).normalize();T[fe?i%3:(i+k)%3].push([p,d,up,fe?g*.92:g,g*(fe?.135:.3),.8+.35*u])}}}
   T.forEach((q,i)=>K.blaetter(b,q,C.wh,F[i],.5));return b.geo()},
  heidel:v=>{const b=new K.Bd(),S=K.SEA;K.seed(v+31);if(S==='winter'){for(let i=0;i<9;i++){const a=i*.7,l=.2+K.rnd()*.16;b.twig(.007,.012,l,C.wd2,Math.cos(a)*.13,l*.45,Math.sin(a)*.13,Math.sin(a)*.6,0,-Math.cos(a)*.6,4,[.8,1,.7])}return b.geo()}
   const t=S==='herbst'?[[1.5,.45,.3],[1.3,.62,.32],[1.05,.8,.4]][v%3]:S==='fruehling'?[.95,1.25,.6]:[.62,.92,.6];K.polster(b,0,.16,0,.3,26,t,v+2,{sy:.62,l:.125,w:.46});K.polster(b,.27,.1,.12,.19,14,mal3(t,1.08),v+9,{sy:.62,l:.11,w:.46});
   for(let i=0;i<9;i++){const a=i*2.4,q=.12+.2*((i*5%7)/7),x=Math.cos(a)*q,z=Math.sin(a)*q,y=.33-q*q*1.5;if(S==='fruehling')b.g(new THREE.OctahedronGeometry(.024,0),C.wh,x,y,z,0,0,0,1,1.3,1,[1.1,.62,.68]);else b.orb(.032,C.wh,x,y,z,1,.95,1,i%4?lin('#33467f'):lin('#6d3350'),6)}return b.geo()},
  moos:v=>{const b=new K.Bd();moos(b,0,.02,0,.42,v+1);return b.geo()},
  laub:v=>{const b=new K.Bd(false);streu(b,0,0,.75,K.SEA==='herbst'?17:K.SEA==='winter'?5:9,v+1);return b.geo()},
  gras:v=>{const g=K.grasGeo(8+v*2,.5+.12*v,.26,v*5+2,true),t=K.SEA==='herbst'?[2.4,1.3,.7]:K.SEA==='winter'?[2.6,1.8,1.3]:[[.95,1.05,.8],[1.25,1.15,.7],[.8,1,.9]][v%3],c=g.attributes.color;for(let j=0;j<c.count;j++)c.setXYZ(j,c.getX(j)*t[0],c.getY(j)*t[1],c.getZ(j)*t[2]);return g},
  // Buschwindröschen und Waldveilchen in kleinen Gruppen
  wind:v=>{const S=K.SEA;if(S==='winter'||S==='herbst')return null;const b=new K.Bd(false),F=[[1.12,1.1,1.06],[.78,.66,1.12],[1.12,.98,.62]][v%3];for(let i=0;i<7;i++){const a=i*2.4+v,q=.09+.075*i,x=Math.cos(a)*q,z=Math.sin(a)*q,h=.17+.06*(i%3);b.cylC(.008,.01,h,C.wh,x,h/2,z,0,0,0,4,lin('#5f8f3a'));b.g(K.kopf(6,.085,.03,.35),C.wh,x,h,z,.25*Math.sin(i*2),i,.25*Math.cos(i),1,1,1,F);b.orb(.018,C.wh,x,h+.015,z,1,.7,1,lin('#f0c63a'),6)}return b.geo()},
  zweig:v=>{const b=new K.Bd();b.cylC(.018,.03,.9,C.wd2,0,.04,0,0,v,PI/2-.05,5,RINDE);b.cylC(.01,.016,.35,C.wd2,.2,.09,.08,.9,v,1.1,4,RINDE);for(let i=0;i<3;i++)zapfen(b,-.3+i*.32,.3-.25*(i%2),i*1.9+v);return b.geo()},
  klee:v=>{const b=new K.Bd(false),S=K.SEA;K.seed(v+61);if(S==='winter')return null;const P=[];for(let i=0;i<11;i++){const a=i*2.4,q=.36*Math.sqrt((i+.5)/11),x=Math.cos(a)*q,z=Math.sin(a)*q,h=.07+K.rnd()*.06;for(let k=0;k<3;k++){const w=k*2.094+i;P.push([new THREE.Vector3(x,h,z),new THREE.Vector3(Math.cos(w),-.1,Math.sin(w)).normalize(),oben(),.085,.042,.85+K.rnd()*.3])}}K.blaetter(b,P,C.lf,S==='herbst'?[1.1,1.1,.5]:[.95,1.3,.62],.9);if(S==='fruehling')for(let i=0;i<4;i++){const a=i*1.7;for(let k=0;k<5;k++)b.g(new THREE.OctahedronGeometry(.026,0),C.wh,Math.cos(a)*.2+Math.cos(k*1.257)*.026,.17,Math.sin(a)*.2+Math.sin(k*1.257)*.026,0,0,0,1,.4,1,[1.1,1.06,1.08])}return b.geo()},
  mai:v=>{if(K.SEA!=='fruehling')return VORL.klee(v);const b=new K.Bd(false),L=[];K.seed(v+71);for(let i=0;i<7;i++){const a=i*2.4,q=.3*Math.sqrt((i+.5)/7),x=Math.cos(a)*q,z=Math.sin(a)*q;for(const s of[-1,1])L.push([new THREE.Vector3(x,0,z),new THREE.Vector3(Math.cos(a+s*.9)*.45,1,Math.sin(a+s*.9)*.45).normalize(),new THREE.Vector3(Math.cos(a+s*.9),.4,Math.sin(a+s*.9)).normalize(),.36,.072,1]);const w=a+1.2;for(let k=0;k<5;k++){const u=k/4;b.orb(.024,C.wh,x+Math.cos(w)*(.03+u*.12),.4-.12*u*u,z+Math.sin(w)*(.03+u*.12),1,1,1,[1.12,1.12,1.06],6)}b.twig(.006,.008,.4,C.lf,x+Math.cos(w)*.03,.2,z+Math.sin(w)*.03,Math.sin(w)*.12,0,-Math.cos(w)*.12,4,[1,1.3,.7])}K.blaetter(b,L,C.lf,[.75,1.12,.6],.3);return b.geo()},
  finger:v=>{const S=K.SEA;if(S!=='sommer')return S==='winter'?null:VORL.farn(v);const b=new K.Bd(false);K.rosette(b,0,0,.34,[.85,1.1,.7],v*3+1);for(let i=0;i<3;i++){const a=i*2.1+v,x=Math.cos(a)*.13,z=Math.sin(a)*.13,h=.95+.22*(i%2);b.twig(.012,.022,h,C.lf,x,h/2,z,0,0,0,5,[.9,1.1,.65]);for(let k=0;k<11;k++){const y=h*(.42+.054*k),w=k*2.2+i,q=.052*(1-k*.045);b.g(new THREE.ConeGeometry(q,q*2.2,7,1),C.wh,x+Math.cos(w)*q*1.1,y,z+Math.sin(w)*q*1.1,Math.sin(w)*.75,0,-Math.cos(w)*.75,1,1,1,v%3===2?[1.1,.95,1]:k%2?[.86,.24,.6]:[.98,.36,.72])}}return b.geo()},
  heide:v=>K.SEA==='sommer'||K.SEA==='herbst'?K.tuff('heide',v+1):VORL.heidel(v),
  fliegen:v=>{if(K.SEA==='winter'||K.SEA==='fruehling')return VORL.laub(v);const b=new K.Bd();fliegenpilz(b,0,0,1.05,v);fliegenpilz(b,.34,.16,.72,v+2);fliegenpilz(b,-.2,.26,.6,v+4,1);streu(b,0,.05,.6,7,v+5);return b.geo()}};
 function zapfen(B,x,z,a){form(B,new THREE.SphereGeometry(.05,8,7),(X,Y,Z)=>mi3(lin('#6f4526'),lin('#b17a45'),.5+.5*Math.sin(Y*150+Math.atan2(Z,X)*4)),x,.05,z,PI/2,a,0,1,1.9,1)}

 /* ---------- ORTE ---------- */
 // Stamm oder Ast mit frei wählbarem Radius und Rindenfurchen; oben immer geschlossen (letzter Radius klein wählen)
 function rohr(B,pts,rad,t,seg=16,furch=.05,sd=0){const kv=new THREE.CatmullRomCurve3(pts.map(q=>new THREE.Vector3(...q))),n=Math.max(8,pts.length*5),g=new THREE.TubeGeometry(kv,n,1,seg,false),a=g.attributes.position,m=rad.length-1;
  for(let i=0;i<=n;i++){const c=kv.getPointAt(i/n),u=i/n*m,k=Math.min(m-1,Math.floor(u)),e=u-k,r0=mix(rad[k],rad[k+1],e*e*(3-2*e));for(let q=0;q<=seg;q++){const v=i*(seg+1)+q,w=q/seg*TAU,r=r0*(1+furch*Math.sin(w*5+sd+Math.sin(i*.45+sd)*.7)+furch*.6*Math.sin(w*9+i*.3));a.setXYZ(v,c.x+(a.getX(v)-c.x)*r,c.y+(a.getY(v)-c.y)*r,c.z+(a.getZ(v)-c.z)*r)}}
  g.computeVertexNormals();const N=g.attributes.normal;for(let i=0;i<=n;i++){const p=i*(seg+1),q=p+seg,x=N.getX(p)+N.getX(q),y=N.getY(p)+N.getY(q),z=N.getZ(p)+N.getZ(q),l=Math.hypot(x,y,z)||1;for(const v of[p,q])N.setXYZ(v,x/l,y/l,z/l)}B.g(g,C.wd2,0,0,0,0,0,0,1,1,1,t);return kv}
 // Efeu: Ranke, die sich den Stamm hochwindet, mit einzelnen, flach anliegenden Blättern
 function efeu(b,mitte,radius,a0,a1,y0,y1,sd){const w=K.SEA==='winter',P=[],L=[];for(let i=0;i<=10;i++){const u=i/10,y=mix(y0,y1,u),a=mix(a0,a1,u)+.12*Math.sin(u*9+sd),m=mitte(y),r=radius(y)+.03;P.push([m[0]+Math.sin(a)*r,y,m[1]+Math.cos(a)*r])}K.ast(b,P,.045,.014,C.wd2,[1,.95,.85],5);K.seed(sd*17+3);
  for(let i=0;i<64;i++){const u=Math.sqrt(K.rnd())*.98,y=mix(y0,y1,1-u)+(K.rnd()-.5)*.24,a=mix(a0,a1,1-u)+(K.rnd()-.5)*(.2+.42*u),m=mitte(y),r=radius(y)+.05+K.rnd()*.05,n=new THREE.Vector3(Math.sin(a),.28,Math.cos(a)).normalize(),q=new THREE.Vector3(Math.cos(a),0,-Math.sin(a)),d=new THREE.Vector3(0,-1,0).addScaledVector(q,(K.rnd()-.5)*1.5).addScaledVector(n,.18).normalize(),l=.2+K.rnd()*.08,p=new THREE.Vector3(m[0]+Math.sin(a)*r,y,m[1]+Math.cos(a)*r);
   // drei Lappen je Blatt
   L.push([p,d,n,l,l*.34,.85+K.rnd()*.4]);for(const s of[-1,1])L.push([p,d.clone().addScaledVector(new THREE.Vector3().crossVectors(d,n),s*.95).normalize(),n,l*.72,l*.24,.8+K.rnd()*.4])}
  K.blaetter(b,L,C.wh,lin(w?'#4d6a3a':'#4f8a34'),.75)}
 // Alte Eiche mit Eulenhöhle: dicker, furchiger Stamm, knorrige Äste, geschlossene Krone
 const EI={x:230.5,z:-4.4},KRONE=[[0,2.3,-1.05,1.35,.55,.4],[-2.1,2.35,-.6,1,.6,2.3],[2.05,2.45,-.8,1,.6,4.4]];
 function alteEiche(b){const t=[1.2,1.55,1.75],w=K.SEA==='winter';
  rohr(b,[[0,-.2,0],[.04,1,0],[-.06,2.2,0],[.02,3.3,-.12],[.12,4.3,-.35],[.1,5.4,-.7]],[1.2,1,.8,.76,.5,.1],t,20,.045,1);K.wurzeln(b,0,0,1,10,.95,[1.1,1.35,1.5],.3);
  // Hauptäste: beginnen tief im Stamm, enden im Laub
  const A=[[[-.1,2.7,-.2],[-1.05,3.55,-.35],[-1.9,4,-.55],[-2.5,4.75,-.75]],[[.15,2.9,-.2],[1.05,3.8,-.45],[1.85,4.15,-.65],[2.4,4.85,-.9]],[[0,3.1,-.3],[-.5,4,-1.2],[-.8,4.8,-1.9]],[[.1,3.2,-.3],[.7,4.2,-1.1],[1.1,5,-1.7]]];
  A.forEach((q,i)=>rohr(b,q,i<2?[.5,.34,.24,.06]:[.42,.28,.05],t,10,.04,i));K.ast(b,[[-1.5,3.8,-.45],[-1.75,4.5,-.1],[-1.6,5.1,.05]],.15,.04,C.wd2,t,6);K.ast(b,[[1.45,3.95,-.55],[1.55,4.6,-.15],[1.35,5.2,0]],.15,.04,C.wd2,t,6);
  // abgestorbener Seitenast mit kleiner Gabel
  K.ast(b,[[.6,2.1,.1],[1.25,2.45,.3],[1.7,2.42,.42],[2.05,2.75,.5]],.17,.03,C.wd2,t,7);K.ast(b,[[1.35,2.45,.32],[1.55,2.85,.2],[1.78,3.05,.15]],.07,.02,C.wd2,t,5);
  // Höhle mit wulstigem Rand
  b.g(new THREE.TorusGeometry(.4,.12,10,24),C.wd2,-.06,2.35,.82,-.05,0,0,.95,1.12,.9,[1.4,1.65,1.8]);form(b,new THREE.CircleGeometry(.42,24),(X,Y)=>mal3([.05,.03,.025],1+Y),-.06,2.35,.85,-.05,0,0,.95,1.1,1);
  konsole(b,-.95,1.05,.35,-1.1,1.05);konsole(b,.9,1.55,.35,1.15,.75);
  const mi=y=>[y<2.2?.02:-.04,y>3?-.1:0],ra=y=>y<1?mix(1.2,1.02,cl(y+.2,0,1)):mix(1.02,.84,cl((y-1)/2.3,0,1));efeu(b,mi,ra,.95,-.75,.15,1.75,2);efeu(b,mi,ra,1.15,1.35,.2,3.1,5);
  moos(b,-.8,.3,.75,.4,2);moos(b,.5,.1,1.2,.36,3);schwaemmchen(b,1.35,.02,.9,7,.22,2)}
 // Erdhügel, oben mit Moos und Gras überwachsen, unten nackte Erde
 function huegel(b,x,y,z,sx,sy,sz){let g=new THREE.IcosahedronGeometry(1,5);g.deleteAttribute('normal');g.deleteAttribute('uv');g=mergeVertices(g);const p=g.attributes.position;for(let k=0;k<p.count;k++){const X=p.getX(k),Y=p.getY(k),Z=p.getZ(k),u=1+.12*K.nz(X*2+4,Y*2,Z*2)+.05*K.nz(X*6,Y*6+3,Z*6);p.setXYZ(k,X*u,Y*u,Z*u)}g.computeVertexNormals();const w=K.SEA==='winter',a=lin(w?'#6f7440':'#567f25'),h=lin(w?'#98965c':'#8fb53c'),e1=lin('#6b4a2e'),e2=lin('#8a6240');
  form(b,g,(X,Y,Z)=>{const n=K.nz(X*3.4,Y*3.4+7,Z*3.4),f=.5+.5*Math.sin(X*31+Math.sin(Z*23)*2)*Math.sin(Z*29+Y*13),m=sst(.24,.46,Y+n*.32-.22*sst(.3,1,Z));if(Z>.3&&Math.hypot(X*1.18/.43,(Y*.84-.34)/.42)<1.05)return[.012,.007,.005];return mal3(mi3(mi3(e1,e2,.5+.5*n),mi3(a,h,f*.6+.3*Y),m),.86+.2*cl(Y,0,1))},x,y,z,0,0,0,sx,sy,sz);
  for(let i=0;i<9;i++){const q=i*2.4,u=.3+.45*((i*5%9)/9),X=Math.cos(q)*u,Z=Math.sin(q)*u-.15,Y=Math.sqrt(Math.max(.1,1-X*X-Z*Z));K.polster(b,x+X*sx,y+Y*sy*.98,z+Z*sz,.16,9,w?[.75,.8,.45]:[.7,.95,.42],i+3,{l:.2,w:.3,sy:.6})}}
 // Umgestürzte Fichte mit Wurzelteller, daneben der Fuchsbau
 const FB={x:205.4,z:-2.6};
 function wurfBaum(b){const t=[1.2,1.5,1.68];K.ast(b,[[.5,.75,-.6],[-1.6,.62,-.7],[-3.6,.5,-.95],[-5.4,.36,-1.4]],.52,.2,C.wd2,t,11);schnitt(b,.2,-5.42,.36,-1.41,0,0,PI/2);
  for(const[u,h]of[[-1.7,.75],[-2.7,.6],[-3.7,.5],[-4.5,.4]])b.cylC(.03,.06,h,C.wd2,u,.95,-.8+Math.sin(u*5)*.25,Math.sin(u*7)*.5,0,Math.cos(u*3)*.5,5,t);
  {let g=new THREE.IcosahedronGeometry(1,5);g.deleteAttribute('normal');g.deleteAttribute('uv');g=mergeVertices(g);const p=g.attributes.position;for(let k=0;k<p.count;k++){const X=p.getX(k),Y=p.getY(k),Z=p.getZ(k),u=1+.16*K.nz(X*2.2+3,Y*2.2,Z*2.2)+.07*K.nz(X*6,Y*6+3,Z*6);p.setXYZ(k,X*u,Y*u,Z*u)}g.computeVertexNormals();
   form(b,g,(X,Y,Z)=>{const n=.5+.5*K.nz(X*3.4,Y*3.4+7,Z*3.4),k=cl(n+.25*K.nz(X*13,Y*13,Z*13),0,1);return mal3(mi3(lin('#4a301d'),lin('#80593a'),k),.8+.25*cl(Y+.4,0,1))},.78,.98,-.55,0,.12,-.08,.36,1.2,1.2);for(let i=0;i<7;i++){const a=i*2.4+.5,q=.35+.6*((i*3%7)/7);b.orb(.07+.04*(i%3),C.wh,1.1,.98+Math.sin(a)*q,-.55+Math.cos(a)*q,.7,.85,1,lin(i%2?'#8f8d8e':'#a39a8c'),7)}}
  for(let i=0;i<11;i++){const a=i/11*TAU+.2,l=1.2+.5*((i*5%7)/7),c=Math.cos(a),s=Math.sin(a);if(1.02+s*l<.05)continue;K.ast(b,[[.8,1.02+s*.6,-.55+c*.6],[1,1.02+s*(l*.75),-.55+c*l*.75],[1.05+.25*Math.sin(i*3),1.02+s*l+.12*Math.sin(i),-.55+c*(l+.1)],[1.2+.3*Math.sin(i*2),1.02+s*(l+.25)+.2*Math.sin(i*4),-.55+c*(l+.3)]],.12,.025,C.wd2,t,6)}
  moos(b,-1.4,1.08,-.65,.4,1);moos(b,-3,.9,-.85,.36,4);konsole(b,-2.3,.65,-.25,0,.9);
  // Bau: Erdhügel unter dem Stamm mit dunklem Eingang nach vorn
  huegel(b,-.62,.02,.05,1.18,.84,.98);b.g(new THREE.TorusGeometry(.42,.13,8,18),C.so,-.62,.36,.86,-.18,0,0,1.05,.95,.8,[1.1,1.15,1.1]);for(let i=0;i<7;i++)b.orb(.1+.05*(i%2),C.wh,-.62+Math.cos(-.35+i*.64)*.55,.38+Math.sin(-.35+i*.64)*.5,.88,1.15,.85,.7,lin(i%2?'#9b9a9c':'#84848c'),7);for(const s of[-1,1])K.ast(b,[[-.62+s*.2,.95,.7],[-.62+s*.5,.72,.92],[-.62+s*.62,.3,1.02],[-.62+s*.85,.02,1.18]],.075,.03,C.wd2,t,6);form(b,new THREE.CircleGeometry(.44,18),()=>[.04,.025,.02],-.62,.36,.89,-.18,0,0,1.05,.95,1);
  for(let i=0;i<8;i++)b.orb(.07+.04*(i%3),C.so,-.62+Math.cos(i*1.9)*.7,.03,1.35+Math.sin(i*2.7)*.32,1.2,.6,1,[1.05,.95,.84],6);moos(b,-1.55,.1,.55,.36,2);streu(b,.3,1.4,1,10,8)}
 // Futterkrippe für das Wild: Heu unter einem kleinen Schindeldach
 const KR={x:205.2,z:11.6};
 function krippe(b){const h=[1,.92,.84];for(const s of[-1,1]){for(const q of[-1,1])b.boxC(.11,2.05,.11,C.wd2,s*.95,1,q*.42,q*.12,0,0,h,.02);b.boxC(.09,.09,1.1,C.wd2,s*.95,1.62,0,0,0,0,h);b.boxC(.09,.09,1,C.wd2,s*.95,.5,0,0,0,0,h)}
  b.boxC(2,.09,.09,C.wd2,0,.62,0,0,0,0,h);for(const q of[-1,1]){b.boxC(2.05,.08,.08,C.wd,0,1.32,q*.4,0,0,0,h);for(let i=0;i<9;i++)b.boxC(.05,.86,.05,C.wd,-.88+i*.22,.97,q*.21,q*.48,0,0,mal3([1.05,.95,.8],.92+.1*(i%3)))}
  K.gableZ(b,0,1.9,0,1.75,0,.62,null,1,C.wd2,[1.25,1.12,1],1.2,{step:.26,old:1});moos(b,-.5,2.28,.5,.34,3);moos(b,.62,2.2,-.4,.28,5);
  if(K.SEA!=='sommer'){K.seed(5);const L=[];for(let i=0;i<150;i++){const a=K.rnd()*TAU,u=(K.rnd()-.5)*1.75,y=.8+K.rnd()*.55,q=(y-.6)*.42*(K.rnd()<.5?-1:1);L.push([new THREE.Vector3(u,y,q),new THREE.Vector3(Math.cos(a)*.6,-.25+K.rnd()*.9,Math.sign(q)*.7).normalize(),new THREE.Vector3(0,.4,Math.sign(q)).normalize(),.26,.018,.8+K.rnd()*.4])}K.blaetter(b,L,C.st,[1.02,.9,.55],.5);b.orb(.5,C.st,0,1.02,0,1.75,.75,.6,[.78,.66,.4],10)}
  // Salzleckstein auf einem Pfahl
  b.cyl(.09,.11,.85,C.wd2,1.75,0,.35,8,h);b.box(.26,.2,.26,C.wh,1.75,.84,.35,.4,[1.02,.86,.8],.06);streu(b,.2,.9,1.2,7,3)}
 // Holzplatz des Försters: gestapelte Stämme mit hellen Schnittflächen
 function polter(b){const R=.36;let n=0;[[4,0],[3,1],[2,2]].forEach(([m,e])=>{for(let i=0;i<m;i++){const x=(i-(m-1)/2)*R*2.04,y=R+e*R*1.76,dz=.14*Math.sin(n*2.3),r=R*(.92+.1*((n*3%5)/5));b.cylC(r,r*1.04,3.3,C.wd2,x,y,dz,PI/2,0,0,12,mal3(RINDE,.94+.12*(n%3)/2));schnitt(b,r*1.03,x,y,1.655+dz,PI/2,0,0);if(n%3===1)form(b,new THREE.CircleGeometry(.09,10),()=>lin('#d8452c'),x+.05,y+.06,1.664+dz);n++}});
  for(const s of[-1,1])for(const q of[-1,1])b.cylC(.06,.075,1.5,C.wd2,s*(R*4.35),.7,q*1.1,0,0,-s*.08,7,[1,.9,.8]);moos(b,.3,2.05,-.6,.34,1);K.polster(b,-1.75,.15,1.3,.3,18,K.BUSCH(1),4,{l:.2});for(let i=0;i<12;i++)b.boxC(.16,.03,.1,C.wd,-1.2+i*.22,.02,2+.25*Math.sin(i*2.6),0,i,0,[1.12,.98,.75])}
 // Bank aus einem halben Stamm
 function bank(b){for(const s of[-1,1])b.cyl(.2,.23,.36,C.wd2,s*.72,0,0,10,RINDE);const g=new THREE.CylinderGeometry(.3,.3,2.1,16,1,false,PI/2,PI);g.rotateZ(PI/2);form(b,g,(X,Y,Z)=>Math.abs(X)>1.04?lin('#dfb176'):mal3(lin('#7a5233'),.9+.2*Math.sin(Z*40)),0,.58,0,0,0,0);b.boxC(2.1,.05,.58,C.wd,0,.59,0,0,0,0,[1.12,.98,.78],.02);b.boxC(2,.34,.06,C.wd,0,1,-.28,-.16,0,0,[1.05,.92,.74],.02);for(const s of[-1,1])b.boxC(.09,.62,.07,C.wd2,s*.72,.82,-.27,-.16,0,0,RINDE)}
 // Insektenhotel: Fächer mit Halmen, Zapfen und Lochholz
 function insekten(b){const h=[.98,.86,.76];for(const s of[-1,1])b.box(.12,1.75,.42,C.wd2,s*.62,0,0,0,h,.02);b.box(1.2,1.42,.05,C.wd2,0,.32,-.16,0,[.55,.48,.44]);for(const y of[.3,.78,1.24,1.7])b.box(1.3,.07,.44,C.wd,0,y,0,0,h,.02);b.box(.06,.5,.4,C.wd,0,.83,0,0,h);
  for(const s of[-1,1])for(let i=0;i<4;i++)b.boxC(.26,.045,.68,C.wd2,s*(.14+i*.2),2.2-i*.125,.02,0,0,s*(-.56+.02*i),mal3([1.3,1.15,1.02],.92+.05*((i*3+s+1)%4)),.01);b.boxC(.13,.05,.72,C.wd2,0,2.29,.02,0,0,0,[1.05,.95,.85],.015);b.boxC(1.02,.09,.3,C.wd2,0,1.85,0,0,0,0,h,.01);b.boxC(.66,.12,.3,C.wd2,0,1.95,0,0,0,0,h,.01);b.boxC(.3,.12,.3,C.wd2,0,2.06,0,0,0,0,h,.01);
  for(let j=0;j<4;j++)for(let i=0;i<13;i++){const x=-.54+i*.09,y=.42+j*.09;b.cylC(.041,.041,.26,C.st,x,y,.04,PI/2,0,0,7,(i+j)%3?[1,.86,.55]:[.8,.68,.42]);b.cylC(.022,.022,.01,C.dk,x,y,.172,PI/2,0,0,6,.6)}
  for(let i=0;i<12;i++)zapfenAn(b,-.5+(i%4)*.135,.92+Math.floor(i/4)*.12,.06);b.box(.54,.4,.3,C.wd,.33,.83,.02,0,[1.12,.96,.74],.02);for(let i=0;i<20;i++)b.cylC(.014+.008*(i%3),.02,.01,C.dk,.12+(i%5)*.1,.9+Math.floor(i/5)*.09,.176,PI/2,0,0,6,.6);
  for(let i=0;i<7;i++)b.box(.15,.09,.3,C.br,-.5+(i%4)*.31,1.32+Math.floor(i/4)*.12,.03,0,[1,.92,.86],.015);for(let i=0;i<14;i++)b.cylC(.03,.03,.3,C.wd2,-.52+i*.08,1.62,.05,PI/2,0,0,6,[1.1,1,.85])}
 function zapfenAn(B,x,y,z){form(B,new THREE.SphereGeometry(.055,8,6),(X,Y,Z)=>mi3(lin('#6f4526'),lin('#b17a45'),.5+.5*Math.sin(Z*150+Math.atan2(Y,X)*4)),x,y,z,0,0,0,1,1,1.7)}
 // Ameisenhaufen aus Nadeln
 const AM={x:225.8,z:-27.6};
 function ameisen(b){const g=dreh([[.001,.92],[.2,.86],[.5,.56],[.8,.22],[1.02,0]].reverse(),20,(X,Y,Z)=>{const k=1+.1*Math.sin(Math.atan2(Z,X)*3+Y*4)+.05*Math.sin(Math.atan2(Z,X)*7);return[X*k,Y,Z*k]});form(b,g,(X,Y,Z)=>mal3(lin('#8a5a34'),.75+.5*(.5+.5*Math.sin(X*47+Z*31)*Math.sin(Y*53+Z*19))));
  K.seed(9);const L=[];for(let i=0;i<150;i++){const a=K.rnd()*TAU,q=Math.sqrt(K.rnd())*.98,y=.92*Math.pow(1-q,.9)+.03,w=a+K.rnd()*3;L.push([new THREE.Vector3(Math.cos(a)*q,y,Math.sin(a)*q),new THREE.Vector3(Math.cos(w),-.2*q,Math.sin(w)).normalize(),new THREE.Vector3(Math.cos(a)*.6,1,Math.sin(a)*.6).normalize(),.2,.012,.7+K.rnd()*.7])}K.blaetter(b,L,C.wd,[1.1,.85,.6],.6);for(let i=0;i<5;i++)b.cylC(.012,.018,.55,C.wd2,Math.cos(i*1.3)*.5,.42,Math.sin(i*1.3)*.5,.9*Math.sin(i),i,.9*Math.cos(i),4,RINDE)}
 // Kleiner Steg am Waldsee
 function steg(b){for(let i=0;i<7;i++)b.boxC(.36,.07,1.3,C.wd,-1.3+i*.4,.2+.006*(i%2),0,0,.02*Math.sin(i*3),0,mal3([1.02,.92,.78],.92+.05*(i%4)),.02);for(const s of[-1,1]){b.boxC(2.9,.08,.1,C.wd2,0,.12,s*.5,0,0,0,RINDE);for(const x of[-1.35,.1])b.cyl(.075,.085,1.05,C.wd2,x,-.55,s*.62,8,RINDE)}}

 /* ---------- AUFBAU ---------- */
 const HEIM=[[209.3,8.6,5.4],[226.6,-6.4,4]];   // Lichtungen, auf denen die Rehe stehen
 const STRAHL=[[214.5,20,1.1],[224.4,13,.9],[213.4,6.4,1.25],[223.6,-1.8,1],[214.6,-7.4,1],[225.4,-17.6,1.15],[210.8,-19.4,1]];
 function raus(f){for(const k in D.trees)D.trees[k]=D.trees[k].filter(p=>{if(!f(p))return true;for(const L of[D.blk,D.aoC])for(let i=L.length-1;i>=0;i--)if(Math.abs(L[i].x-p.x)<.01&&Math.abs(L[i].z-p.z)<.01)L.splice(i,1);return false})}
 // Platz schaffen und die Sicht von vorn frei halten
 const platz=(x,z,r,vorn,b=r)=>raus(p=>Math.hypot(p.x-x,p.z-z)<r+.5*p.s||Math.abs(p.x-x)<b&&p.z>z&&p.z-z<vorn);
 const kit=k=>{K=k;C=k.C;D=k.A.wald};
 function bau(k,vor){kit(k);if(vor)return;const s0=K.seedN,B=D.base;D.forst=true;K.seed(2212);
  platz(208,-24,4.6,10,4.6);platz(EI.x,EI.z,3.2,8,3.2);platz(FB.x-1.2,FB.z,2.6,8.5,3.4);platz(KR.x,KR.z,2.4,8.5,3);platz(235.4,17.6,2.6,8.5,3);platz(AM.x,AM.z,1.6,7,2);platz(234,30,2.4,6,2);platz(224.6,-8.6,1.6,8,2.4);platz(213.6,-26.2,1.4,4,1.4);platz(231.5,-13,1.5,11,5);/* Baum stand vor dem Holzstapel */for(const[x,z,r]of HEIM)raus(p=>Math.hypot(p.x-x,p.z-z)<r*.8);
  const fest=(x,z,r)=>K.blockC(D,x,z,r),erde=(x,z,r,amt)=>D.dirtC.push({x,z,r,amt}),ao=(x,z,r,amt=.45)=>D.aoC.push({x,z,r,amt});
  WUNDER.bau(k,{platz,fest,erde,ao,fliegenpilz,steinpilz,schwaemmchen,moos,konsole,rohr});
  K.jahr(D,b=>{b.sub(EI.x,0,EI.z,0,alteEiche);b.sub(FB.x,0,FB.z,.12,wurfBaum);b.sub(KR.x,0,KR.z,.18,krippe);b.sub(235.4,0,17.6,-.45,polter);b.sub(AM.x,0,AM.z,0,ameisen)});
  // Krone der Eiche: Laub der Waldbäume, dreimal versetzt auf die Äste gesetzt
  (D.packBeere||(D.packBeere=[])).push(...KRONE.map(([x,y,z,q,sy,ry])=>({x:EI.x+x,y,z:EI.z+z,s:q,sy,ry,k:'krone',fix:1})));
  fest(EI.x,EI.z,1.35);ao(EI.x,EI.z,2.6,.55);erde(EI.x,EI.z,2.8,.55);fest(FB.x+.8,FB.z-.5,1.2);for(let i=0;i<5;i++)fest(FB.x-1-i*1.05,FB.z-.75-i*.12,.62);fest(FB.x-.6,FB.z+.2,1);ao(FB.x-1.5,FB.z-.4,2.8,.4);erde(FB.x+.2,FB.z+.9,2.1,.8);
  fest(KR.x,KR.z,1.15);fest(KR.x+1.8,KR.z+.1,.3);ao(KR.x,KR.z,1.8);erde(KR.x,KR.z+.6,1.8,.6);K.blockR(D,235.4,17.6,3.6,3.6);ao(235.4,17.6,2.8,.5);erde(235.4,18.4,3,.6);fest(AM.x,AM.z,1);ao(AM.x,AM.z,1.5);erde(AM.x,AM.z,1.6,.7);
  B.sub(213.6,0,-26.2,-1.15,bank);fest(213.6,-26.2,.9);ao(213.6,-26.2,1.2);B.sub(224.6,0,-8.6,-.28,insekten);fest(224.6,-8.6,.7);ao(224.6,-8.6,1);B.sub(211.9,0,-22.6,.28,steg);
  // große Findlinge mit Moos
  for(const[x,z,s,v]of[[214.6,27.5,1.05,1],[224.9,26.6,.85,2],[203.4,7.2,.95,3],[233.6,8.6,1.05,4],[213.2,-3.4,.75,5],[222.1,-15.6,.95,6],[212.6,-14.2,.7,7],[224.8,-22.6,.75,8],[204.2,-21.2,.95,9],[216.3,-31,.9,2],[234.6,-14.5,1,3]]){if(!K.free('wald',x,z,.2))continue;const g=K.mitAG(K.felsGeo(s,v+40,true));g.translate(x,s*.28,z);B.list.push(g);const g2=K.mitAG(K.felsGeo(s*.42,v+60,true));g2.translate(x+s*1.15,s*.08,z+s*.5);B.list.push(g2);K.jahr(D,b=>{K.polster(b,x-s*.15,s*.86,z+s*.1,s*.42,18,MOOS(v),v+5,{sy:.4,l:.13,w:.5});moos(b,x-s*.9,.04,z+s*.55,.3*s,v)});fest(x,z,s*.95);fest(x+s*1.15,z+s*.5,s*.4);ao(x,z,s*1.7,.5)}
  // Baumstümpfe und liegende Stämme
  for(const[x,z,r,h,v]of[[215.2,11.4,.36,.42,1],[224.6,18.2,.42,.36,2],[207.8,-8.2,.34,.5,3],[232.2,-9.4,.4,.4,4],[216.2,-20.4,.38,.44,5],[203.2,20.6,.4,.5,6]])if(K.free('wald',x,z,.2)){K.jahr(D,b=>{stumpf(b,x,z,r,h,v);if(K.SEA!=='winter')schwaemmchen(b,x+r*1.1,.02,z+r*.7,6,.2,v)});fest(x,z,r*1.2);ao(x,z,r*2.6)}
  for(const[x,z,l,r,ry,v]of[[225.2,-32.4,3,.3,.5,1],[208.6,31.4,2.8,.32,-.35,2],[238.2,6.4,3.2,.34,.7,3]])if(K.free('wald',x,z,.3)){K.jahr(D,b=>b.sub(x,0,z,ry,q=>{K.ast(q,[[-l/2,r*.8,0],[0,r*.9,.12],[l/2,r*.75,0]],r,r*.82,C.wd2,RINDE,10);schnitt(q,r*.99,-l/2-.01,r*.8,0,0,0,PI/2);schnitt(q,r*.81,l/2+.01,r*.75,0,0,0,-PI/2);moos(q,-.3,r*1.65,.05,.34,v);konsole(q,.5,r*.7,r*.85,0,.75);q.cylC(.04,.07,.5,C.wd2,.8,r*1.9,.1,.3,0,-.5,5,RINDE)}));for(let i=-1;i<=1;i++)fest(x+Math.cos(ry)*i*l*.36,z-Math.sin(ry)*i*l*.36,.5);ao(x,z,l*.6,.4)}
  // junge Fichten
  for(const p of K.scatter('wald',900,[188,252,-33,33],5.5,(x,z)=>K.free('wald',x,z,1)&&HEIM.every(h=>Math.hypot(x-h[0],z-h[1])>h[2]+.6)&&Math.hypot(x-EI.x,z-EI.z)>4&&k.sichtFrei('wald',x,z)&&frei(x,z,2.4)?1:0).slice(0,13)){D.trees.fichte.push({x:p.x,z:p.z,s:.24+K.rnd()*.2,ry:K.rnd()*6});fest(p.x,p.z,.35);ao(p.x,p.z,.9)}
  // Waldboden: unter jedem Baum Nadeln und Laub statt Rasen
  for(const q of['fichte','kiefer','eiche','birke'])for(const p of D.trees[q])if(p.x>182&&p.x<258&&p.z>-38&&p.z<38)erde(p.x,p.z+.2,1.9*Math.max(.55,p.s),q==='fichte'||q==='kiefer'?.75:.55);
  // Unterholz verteilen
  const S=D.unter={},box=[185,255,-35,35],nah=(x,z)=>{let d=9;for(const q of['fichte','kiefer','eiche','birke'])for(const p of D.trees[q])d=Math.min(d,Math.hypot(p.x-x,p.z-z));return d},ok=(x,z,m)=>K.free('wald',x,z,m)&&frei(x,z,.55);
  const wirf=(art,n,min,f)=>{S[art]=K.scatter('wald',n*14,box,min,(x,z)=>ok(x,z,.25)&&f(x,z)?1:0).slice(0,n).map((p,i)=>({x:p.x,z:p.z,ry:K.rnd()*TAU,s:.82+K.rnd()*.42,v:i%3}))};
  const heim=(x,z)=>HEIM.some(h=>Math.hypot(x-h[0],z-h[1])<h[2]);
  wirf('farn',150,1.55,(x,z)=>K.pathDist('wald',x,z)>2.6&&!heim(x,z)&&nah(x,z)>.75&&K.nz(x*.12,3,z*.12)>-.25);for(const p of S.farn)p.s*=1.4;wirf('heidel',80,1.5,(x,z)=>!heim(x,z)&&nah(x,z)>.8&&K.nz(x*.1+9,1,z*.1)>.02);for(const p of S.heidel)p.s*=1.25;
  wirf('moos',85,1.5,(x,z)=>nah(x,z)<2.4);wirf('laub',170,1.15,(x,z)=>nah(x,z)<3.2);wirf('zweig',26,4,(x,z)=>nah(x,z)<4);wirf('gras',150,1.3,(x,z)=>nah(x,z)>.7&&K.pathDist('wald',x,z)>1.9);wirf('wind',46,1.8,(x,z)=>K.pathDist('wald',x,z)>2.5&&K.nz(x*.13+1,11,z*.13)>-.12);wirf('klee',60,1.5,(x,z)=>K.pathDist('wald',x,z)>2.3&&K.nz(x*.14+4,7,z*.14)>-.1);wirf('mai',20,1.4,(x,z)=>K.nz(x*.11+2,5,z*.11)>.15);wirf('finger',24,2,(x,z)=>K.pathDist('wald',x,z)<6&&!heim(x,z));wirf('heide',22,1.4,(x,z)=>K.nz(x*.12+6,2,z*.12)>.12);wirf('fliegen',9,6,(x,z)=>nah(x,z)<3.4&&K.pathDist('wald',x,z)<13);
  D.flowerPts=D.flowerPts.filter((p,i)=>i%4===0);K.seedN=s0}
 // frei von Sammelstellen, Orten und Steinen
 function frei(x,z,r){for(const b of D.blk)if(b.t===1&&Math.hypot(b.x-x,b.z-z)<b.r+r)return false;return true}
 // Unterholz einer Jahreszeit in den Sammelbauer legen (nur aus der Nähe gezeichnet, wiegt sich im Wind)
 function stauden(fw){for(const art in D.unter){const T={};for(const p of D.unter[art]){if(Math.hypot(p.x-235.4,p.z-17.6)<2.7)continue;/* Holzplatz des Försters */const g=T[p.v]===undefined?T[p.v]=VORL[art](p.v):T[p.v];if(g)setz(fw,g,p.x,p.z,p.ry,p.s)}for(const k in T)T[k]&&T[k].dispose()}
  const S=K.SEA;K.seed(37);for(let i=0;i<16;i++){const a=.3+i*.39,q=4.7+.35*Math.sin(i*3),x=208+Math.cos(a)*q,z=-24+Math.sin(a)*q;if(x>210.4&&z>-24.4&&z<-20.6||Math.sin(a)>.55&&i%2)continue;const g=K.grasGeo(9,1.15,.3,i+3,true);const t=S==='herbst'?[2.3,1.25,.6]:S==='winter'?[2.6,1.7,1.2]:[.85,1.05,.8],c=g.attributes.color;for(let j=0;j<c.count;j++)c.setXYZ(j,c.getX(j)*t[0],c.getY(j)*t[1],c.getZ(j)*t[2]);setz(fw,g,x,z,i,1);g.dispose()}
  if(S!=='winter')for(let i=0;i<9;i++){const a=i*2.4+.5,q=1.1+2.5*((i*5%9)/9),x=208+Math.cos(a)*q,z=-24+Math.sin(a)*q;const g=new THREE.CircleGeometry(.36+.1*(i%3),14,.25,TAU-.5);g.rotateX(-PI/2);form(fw,g,(X,Y,Z)=>mi3(lin('#3f7d3a'),lin('#79ab4a'),sst(.05,.4,Math.hypot(X,Z))),x,-.075,z,0,i,0);if((S==='sommer'||S==='fruehling')&&i%2===0){for(let k=0;k<2;k++)fw.g(K.kopf(8,.19-.05*k,.055,.45+.35*k),C.wh,x,-.05+.03*k,z,0,k*.4+i,0,1,1,1,i%4?[1.12,.74,.88]:[1.12,1.1,1.05]);fw.orb(.04,C.st,x,.03,z,1,.8,1,[1.2,1,.4],7)}}}

 /* ---------- SAMMELN: Pilze, Holz, Beeren; Obst und Nüsse auf dem Hof ----------
    ARB[id] = laufende Arbeit {art, t0, sek, …}. Jedes Teil wird einzeln genommen und fliegt in den Korb. */
 const ARB={},PLAETZE={},NP=6,NH=4,SEK={pilze:3.6,holz:4.4,beeren:3.6,apfel:3.6,kirsche:3.6,hasel:3.6,weinstock:4.6};
 const SORTE={pilz1:'wpS',pilz2:'wpP',pilz3:'wpM',pilz4:'wpR'};
 const zufall=(i,k)=>{const v=Math.sin(i*12.9898+k*78.233)*43758.5453;return v-Math.floor(v)};
 const feder=u=>u<=0?0:u>=1?1:1-Math.exp(-5.5*u)*Math.cos(11*u);
 const seite=o=>{const s=o.stand||[o.x,o.z+2];return s[0]<o.x?1:-1};
 // Fester Teil der Sammelstellen (je Jahreszeit)
 function pilzStelle(o){const P=PLAETZE[o.id]=[],nr=+o.id.slice(4)||1;for(let i=0;i<NP;i++){const a=i*TAU/NP+nr+.35*Math.sin(i*5),q=.5+.24*(i%2)+.08*Math.sin(i*3+nr);P.push([o.x+Math.cos(a)*q*1.12,o.z+Math.sin(a)*q*.95,.98+.34*zufall(i,nr),a*2.3])}
  K.jahr(D,b=>{const w=K.SEA==='winter';stumpf(b,o.x+.02,o.z-.12,.23,.3,nr);for(let i=0;i<6;i++){const a=i*1.05+nr;moos(b,o.x+Math.cos(a)*.62,.015,o.z+Math.sin(a)*.5,.36,i+nr)}if(w&&DATA.items.zapfen)WINTERW.stumpfDeko(K,b,o.x,o.z,nr);streu(b,o.x,o.z+.1,1.35,w?10:22,nr*7);if(!w)schwaemmchen(b,o.x+.24,.02,o.z-.36,5,.13,nr);
   const f=K.tuff('farn',nr);for(const[u,v,s]of[[-.95,-.75,1.05],[.9,-.85,.9]])setz(b,f,o.x+u,o.z+v,u+nr,s);f.dispose();zapfen(b,o.x+1.05,o.z+.5,1);zapfen(b,o.x-1.1,o.z+.25,2.4)});
  K.erdeWeich(D,o.x,o.z,2,.7);K.blockC(D,o.x,o.z,.75)}
/* Holzplatz (Bastian, 29.12.2026: „So richtig gut sehen die Holzstellen auch immernoch nicht aus, das kannst du besser“; am selben Tag abgenommen, seitdem in allen Versionen):
    Ein vom Sturm umgeworfener Baum mit Wurzelteller. Davon sind vier Stücke abgesägt, jedes liegt anders, eins steht schon aufrecht. Daneben der Holzstoß aus gespaltenen Scheiten zwischen vier Pfählen */
 const HL=.6,HR=.42;
 // Wo die vier Stücke liegen: [x (zum Holzstoß hin), y, z, Drehung, aufrecht, Dicke]. Nummer 0 wird zuerst gehackt. Zwei stehen schon aufrecht, eins zeigt den Schnitt nach vorn, eins liegt noch dort, wo es vom Stamm abgesägt wurde
 const HP=[[.2,.4,.86,-1.02,0,.95],[1.02,HL/2,.66,.4,1,.97],[.7,HL/2,-.28,1.3,1,1.04],[-.16,.425,-.13,.42,0,1.02]];
 /* Rinde aus echten Platten mit Furchen und Querrissen, jede Fläche hat genau eine Farbe: So bleibt sie auch von ganz nah scharf (Bastian, 29.12.2026: „der sieht so scheiße aus was war denn da los“).
    Alles am Stamm (Rinde, Wurzeln, Schnitt, Scheite) nimmt dieselben Farben */
 const RF_=['#5a412f','#7d5d43','#93704f','#a88460','#bd9a74'],hz=(a,b=0)=>{const v=Math.sin(a*127.1+b*311.7+4.3)*43758.5453;return v-Math.floor(v)};
 // Flächen sammeln und als eine Form anmelden: F.v(A,B,C,D,Farbe) = Viereck, F.d = Dreieck
 const flaechen=()=>{const P=[],F=[],o={d(A,B,C_,f){P.push(...A,...B,...C_);F.push(f,f,f)},v(A,B,C_,D_,f){o.d(A,B,C_,f);o.d(A,C_,D_,f)},fertig(b,x=0,y=0,z=0,rx=0,ry=0,rz=0){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(P),3));g.computeVertexNormals();let i=0;form(b,g,()=>F[i++],x,y,z,rx,ry,rz)}};return o};
 const platte=(n,k,hell=1)=>mal3(mi3(lin(RF_[1]),lin(RF_[4]),.12+.76*hz(n,k)),hell);
 // Jahresringe als klare Bänder; q = 0 (Mitte) bis 1 (außen)
 const BAND=[0,.09,.2,.27,.4,.46,.6,.655,.77,.82,.885,.94,1],bandF=(i,a=0)=>i>=11?lin(RF_[1]):i===10?lin('#b98552'):mal3(mi3(lin('#d39a58'),lin('#f0cf98'),sst(1,8,i)),(i%2?1:.86)*(.97+.06*hz(i,a)));
 // Stück Stamm längs der x-Achse mit beiden Schnittflächen, r(X) = Radius an der Stelle X. zu = welche Enden einen Schnitt bekommen
 function stammHolz(b,l,rad,sd,zu=[1,1],n=20,reihe=.075){const Fl=flaechen(),m=Math.max(5,Math.round(l/reihe)),Q=[],h=l/2;
  for(let i=0;i<=m;i++){const Z=[],X0=-h+l*i/m,rand=i===0||i===m;for(let k=0;k<n;k++){const lk=4+Math.floor(hz(k,sd)*4),riss=!rand&&(i+Math.floor(hz(k,sd+9)*7))%lk===0,X=rand?X0:X0+(hz(k,sd+3)-.5)*reihe*.7;
    const w=q=>(k+q)/n*TAU+.05*Math.sin(X0*4.6+(k+q)*1.9+sd)+.045*Math.sin(X0*13+(k+q)*3.1+sd),R=rad(X0),bu=1+.02*Math.sin(k*2.3+X0*3+sd),pt=(q,f,x)=>{const a=w(q),r=R*f;return[x,Math.cos(a)*r,Math.sin(a)*r]};
    Z.push(pt(0,.935,X0),pt(.09,riss?.965:.992*bu,X),pt(.5,riss?.962:1.022*bu,X+(rand?0:.012*Math.sin(k*5+i))),pt(.91,riss?.965:.992*bu,X))}Q.push(Z)}
  const c=n*4,ob=(A)=>A[1]/(Math.hypot(A[1],A[2])||1);
  for(let i=0;i<m;i++)for(let j=0;j<c;j++){const A=Q[i][j],B=Q[i][(j+1)%c],C_=Q[i+1][(j+1)%c],D_=Q[i+1][j],k=j>>2,q=j&3;let f;if(q===0||q===3)f=mal3(lin(RF_[0]),.9+.3*hz(i,j));else{const lk=4+Math.floor(hz(k,sd)*4),s=Math.floor((i+Math.floor(hz(k,sd+9)*7))/lk),an=(i+Math.floor(hz(k,sd+9)*7))%lk;f=platte(k*7+s,sd,(an===0?.8:an===lk-1?.86:1)*(.95+.1*hz(i*3+j,sd)));const mo=sst(.72,1,ob(A))*(K.SEA==='winter'?.12:.42)*hz(k+s*3,sd+5);f=mi3(f,lin('#7f8f45'),mo)}Fl.v(A,B,C_,D_,f)}
  for(const s of[0,1])if(zu[s]){const R=Q[s?m:0],X=s?h:-h;for(let i=0;i<BAND.length-1;i++){const u=BAND[i],v=BAND[i+1],e=x=>1+.02*Math.sin(x*3+i);for(let j=0;j<c;j++){const P=(q,k)=>{const Z=R[q%c],a=q/c*TAU,w=k>.99?1:k*(1+.025*Math.sin(a*3+sd));return[X,Z[1]*w,Z[2]*w]},f=bandF(i,j>>3);const A=P(j,u),B=P(j+1,u),C_=P(j+1,v),D_=P(j,v);if(s){if(u)Fl.v(A,D_,C_,B,f);else Fl.d(A,D_,C_,f)}else{if(u)Fl.v(A,B,C_,D_,f);else Fl.d(A,C_,D_,f)}}}
   // Trockenrisse von der Mitte nach außen
   for(const[a,L]of rad(0)<.2?[[.7+sd,.6]]:[[.7+sd,.72],[2.8+sd,.5],[4.6+sd,.42]]){const ro=rad(X),x=X+(s?.004:-.004),c1=Math.cos(a),n1=Math.sin(a),w=Math.min(.02,ro*.07),A=[x,c1*ro*.05,n1*ro*.05],M1=[x,c1*ro*L*.5-n1*w,n1*ro*L*.5+c1*w],M2=[x,c1*ro*L*.5+n1*w,n1*ro*L*.5-c1*w],E=[x,c1*ro*L,n1*ro*L],f=lin('#7a4f2c');if(s){Fl.v(A,M2,E,M1,f)}else Fl.v(A,M1,E,M2,f)}}
  return Fl}
 // Wurzel oder Ast: kantiges Rohr, das sich verjüngt, mit hellen Rücken und dunklen Furchen
 function knorr(b,pts,rad,sd,n=9,schnitt_=0){const kv=new THREE.CatmullRomCurve3(pts.map(q=>new THREE.Vector3(...q))),m=Math.max(6,Math.round(kv.getLength()/.085)),Fl=flaechen(),R=[],fr=kv.computeFrenetFrames(m,false),g=rad.length-1;
  for(let i=0;i<=m;i++){const u=i/m,k=Math.min(g-1,Math.floor(u*g)),e=u*g-k,r=mix(rad[k],rad[k+1],e),c=kv.getPointAt(u),N=fr.normals[i],B=fr.binormals[i],Z=[];for(let j=0;j<n;j++){const a=j/n*TAU+u*.9+.1*Math.sin(i*.8+j*2+sd),q=r*(j%3===0?.84:1.05)*(1+.07*Math.sin(i*1.3+j*2.1+sd));Z.push([c.x+(N.x*Math.cos(a)+B.x*Math.sin(a))*q,c.y+(N.y*Math.cos(a)+B.y*Math.sin(a))*q,c.z+(N.z*Math.cos(a)+B.z*Math.sin(a))*q])}R.push(Z)}
  for(let i=0;i<m;i++)for(let j=0;j<n;j++){const f=j%3===2?mal3(lin(RF_[1]),.72+.16*hz(i,j)):platte(j*3+(i>>2),sd+2,(j%3?1:.84)*(.94+.12*hz(i,j+sd)));Fl.v(R[i][j],R[i+1][j],R[i+1][(j+1)%n],R[i][(j+1)%n],f)}
  const E=R[m],z=kv.getPointAt(1),M=[z.x,z.y,z.z];for(let j=0;j<n;j++){if(schnitt_){const I=q=>E[q%n].map((v,i)=>mix(M[i],v,.8));Fl.v(I(j),E[j],E[(j+1)%n],I(j+1),lin('#b98552'));Fl.d(M,I(j),I(j+1),lin(j%2?'#eccb94':'#e3bd80'))}else Fl.d(M,E[j],E[(j+1)%n],lin(RF_[2]))}
  Fl.fertig(b)}
 // Gespaltenes Scheit: Kuchenstück aus dem Stamm. Achse x, Spitze unten, Rinde oben
 function scheit(b,l,r,w,sd,fein,x=0,y=0,z=0,rx=0,ry=0,k=1,U0=.14){const Fl=flaechen(),h=l/2,PL=5,N=fein?PL*4-2:4,pt=(u_,a,X)=>{const u=U0+(1-U0)*u_;return[X,Math.cos(a)*r*u-r*.55,Math.sin(a)*r*u]},BU=fein?[0,.2,.27,.46,.53,.68,.74,.86,.93,1]:[0,.3,.4,.66,.75,.9,1],m=BU.length-1;
  /* fein: Platten mit Furchen wie am Stamm */const aw=(i,X=0)=>{if(!fein)return -w+2*w*i/N;const p_=i>>2,q=i&3,b_=2*w/PL;return i===0?-w:i===N?w:-w+b_*(p_+[.06,.47,.88,.97][q])+.03*Math.sin(X*11+p_*2.1+sd)},rr_=i=>fein?(i===0||i===N?.99:[1,1.03,1,.945][i&3]):1+(i%2?.03:-.015);
  // Rinde: Platten längs
  const mR=fein?5:2;for(let i=0;i<N;i++)for(let j=0;j<mR;j++){const X=-h+l*j/mR,Y=-h+l*(j+1)/mR,f=fein?(i&3)>1&&i<N-1?mal3(lin(RF_[0]),.95+.25*hz(i,j)):platte((i>>2)*5+((j+(i>>2))>>1),sd,(j+(i>>2))%2?1:.84):platte(i*5+((j+i)>>1),sd,i%2?1:.8);Fl.v(pt(rr_(i),aw(i,X),X),pt(rr_(i+1),aw(i+1,X),X),pt(rr_(i+1),aw(i+1,Y),Y),pt(rr_(i),aw(i,Y),Y),f)}
  // Spaltflächen: helle Fasern längs, leicht uneben
  const nf=fein?7:4;for(const s of[-1,1])for(let i=0;i<nf;i++){const u=i/nf,v=(i+1)/nf,q=(t_,X)=>{const p=pt(t_===1?rr_(0):t_,s*w,X),d=(t_>0&&t_<1?.012:0)*Math.sin(t_*19+sd+s);return[p[0],p[1]-s*0+d*Math.sin(w),p[2]-s*d*Math.cos(w)]},f=i===nf-1&&fein?lin('#b98552'):mal3(mi3(lin('#d29a5a'),lin('#efcd97'),.25+.75*v),k*(.88+.2*hz(i+s*3,sd)));s<0?Fl.v(q(u,h),q(u,-h),q(v,-h),q(v,h),f):Fl.v(q(u,-h),q(u,h),q(v,h),q(v,-h),f)}
  // Stirnseiten: Jahresringe als Bögen
  for(const s of[-1,1])for(let i=0;i<m;i++)for(let j=0;j<N;j++){const u=BU[i],v=BU[i+1],e=(t_,q)=>pt(t_===1?rr_(q):t_,aw(q,s*h),s*h),f=i===m-1?lin(RF_[1]):mal3(mi3(lin('#d39a58'),lin('#f0cf98'),sst(.15,.7,u)),k*(i%2?.86:1.02));if(s>0)Fl.v(e(u,j),e(v,j),e(v,j+1),e(u,j+1),f);else Fl.v(e(u,j),e(u,j+1),e(v,j+1),e(v,j),f)}
  Fl.v(pt(0,-w,-h),pt(0,-w,h),pt(0,w,h),pt(0,w,-h),mal3(lin('#c98f50'),k*.9));Fl.fertig(b,x,y,z,rx,ry,0)}
 function holzNeu(b,o,s){const Z=o.z,X=o.x-s*.35,wi=K.SEA==='winter',W=(u,v)=>[X+s*u,Z+v],sd=o.x*.7+o.z;
  /* der umgeworfene Baum: Wurzelteller, daran das letzte Stück Stamm mit frischem Schnitt */
  const tx=X-s*2.0,tz=Z-.62,ry=s>0?-.24:PI+.24,ax=(u,h=0,q=0)=>{const c=Math.cos(ry),n=Math.sin(ry);return[tx+c*u+n*q,h,tz-n*u+c*q]};
  b.sub(tx,.5,tz,ry,k=>{
   // Stamm: läuft zur Wurzel hin breit aus und liegt am Stück, vorn der frische Schnitt
   const RW=[];for(let i=0;i<11;i++)RW.push(-2.35+i*.5+.14*Math.sin(i*4.1+sd));
   stammHolz(k,1.75,X=>.475+.03*sst(.9,-.3,X)+.2*Math.pow(sst(-.3,-.88,X),1.6),sd,[0,1],21).fertig(k,.42);
   // herausgerissene Erde zwischen den Wurzeln: ein unregelmäßiger Klumpen
   {let g=new THREE.IcosahedronGeometry(1,5);g.deleteAttribute('normal');g.deleteAttribute('uv');g=mergeVertices(g);const p=g.attributes.position;for(let i=0;i<p.count;i++){const X=p.getX(i),Y=p.getY(i),Z=p.getZ(i),u=1+.17*K.nz(X*2.2+3+sd,Y*2.2,Z*2.2)+.08*K.nz(X*6,Y*6+3,Z*6);p.setXYZ(i,X*u,Y*u,Z*u)}g=g.toNonIndexed();g.computeVertexNormals();let i=0,f=null;form(k,g,(X,Y,Z)=>{if(i++%3===0){const n=.5+.5*K.nz(X*3.4,Y*3.4+7,Z*3.4);f=mal3(mi3(lin('#7a5536'),lin('#b08558'),cl(n+.3*(hz(i,2)-.5),0,1)),.86+.22*cl(Y+.4,0,1))}return f},-.52,.06,0,0,0,0,.27,.86,.88)}
   // Wurzeln: wachsen dick aus dem Stamm, biegen nach außen und laufen dünn aus
   RW.forEach((a,i)=>{const c=Math.cos(a),n=Math.sin(a),l=1.05+.36*hz(i,3),d=.13+.05*hz(i,8),q=.34*Math.sin(i*2.3+sd),P=(r,x,v=0)=>[x,c*r-n*v,n*r+c*v];if(c<-.86)return;
    knorr(k,[P(.36,.12),P(.56,-.18),P(.8,-.36,q*.15),P(l,-.42+.08*Math.sin(i*3),q*.6),P(l+.24,-.36+.16*Math.sin(i*5),q*1.25)],[d*1.25,d*1.1,d*.8,d*.5,.02],i+sd,9);
    knorr(k,[P(.78,-.36,q*.12),P(.98,-.52,-.12-q*.2),P(1.16+.14*hz(i,1),-.6,-.26-q*.3)],[d*.5,d*.32,.012],i+sd+40,6);
    if(i%2)knorr(k,[P(l*.96,-.42,q*.5),P(l+.1,-.54,q*.3),P(l+.24,-.66,q*.42)],[d*.3,.022,.008],i+60,5)});
   for(let i=0;i<8;i++){const a=i*TAU/8+.35*Math.sin(i*3.3+sd),c=Math.cos(a),n=Math.sin(a),v=.13*Math.sin(i*2.7+sd),d=.05+.03*hz(i,21),P=(r,x,q=0)=>[x,c*r-n*q+.06,n*r+c*q];if(c<-.8)continue;knorr(k,[P(.04,-.74),P(.28,-.84,v*.5),P(.56,-.78,v),P(.84,-.62,v*.4),P(1,-.56,-v*.5)],[d*1.3,d*1.2,d,d*.7,.015],i+sd+80,6);if(i%2)knorr(k,[P(.42,-.82,v*.8),P(.54,-.94,v+.1),P(.6,-1.05,v+.2)],[d*.7,d*.4,.01],i+90,5)}
   knorr(k,[[-.7,.08,.02],[-.9,.1,.04],[-1.02,.05,.03]],[.17,.13,.1],sd+7,9,1);
   // Steine, die mit herausgerissen wurden
   for(let i=0;i<8;i++){const a=hz(i,12)*TAU,q=.3+.42*hz(i,15);if(Math.cos(a)*q<-.35)continue;k.blob(.055+.05*hz(i,17),C.wh,-.7+.06*hz(i,4),Math.cos(a)*q+.06,Math.sin(a)*q,.8,.9,1,lin(i%2?'#a3a09c':'#b9b0a2'),.16,i,1)}
   // Aststumpf mit hellem Schnitt
   knorr(k,[[.55,.28,.16],[.57,.52,.3],[.53,.72,.4]],[.12,.092,.082],3,9,1)});
  {const p=ax(.28,.98,-.12);moos(b,p[0],p[1],p[2],.34,o.z|0);const q=ax(.68,.93,-.2);moos(b,q[0],q[1],q[2],.2,(o.z|0)+4);if(!wi&&K.SEA!=='fruehling'){const c=ax(.35,0,.66);schwaemmchen(b,c[0],c[1],c[2],6,.14,o.z|0)}}
  // wo der Baum stand, liegen ein paar Erdklumpen
  for(let i=0;i<11;i++){const u=.25+1*zufall(i,4),v=(zufall(i,6)-.5)*2,r=.05+.075*zufall(i,1);b.blob(r,C.wh,tx-s*u,.015,tz+v,1.25,.62,1,mal3(lin('#8f6a47'),.8+.4*zufall(i,9)),.3,i,1.01)}
  /* Holzstoß: vier Pfähle, zwei Unterleger, die Schnittflächen schauen nach vorn */
  const x=o.x+s*2.02,H=.62;for(const q of[-1,1])for(const v of[-1,1]){const h=1.2+.1*((q+v)&2?1:0);knorr(b,[[x+q*.765,-.06,Z-.12+v*.24],[x+q*.8,h*.5,Z-.12+v*.262],[x+q*.835,h,Z-.12+v*.25]],[.056,.05,.045],q*3+v+o.z,9,1)}
  for(const v of[-1,1])b.cylC(.06,.06,1.66,C.wd2,x,.06,Z-.12+v*.22,0,0,PI/2,8,RINDE);
  // Vier Lagen, jede anders: dicke und dünne Scheite, dazwischen runde Knüppel. Dahinter ist es dunkel, man schaut nicht hindurch
  K.seed(o.x*3+7);for(let r=0;r<4;r++){const voll=r<3,ende=voll?.68:.4,y=.235+r*.214;let u=voll?-.68:-.5+.1*(o.z&1),i=r;while(u<ende){const rund=K.rnd()<.17,k=.86+.22*K.rnd(),dz=(K.rnd()-.5)*.08,L=.77+.07*K.rnd();
    if(rund){const R=.078+.024*K.rnd();for(const v of voll?[0,1]:[0])b.sub(x+u+R,.235+r*.214-.112+R+v*(.225-2*R)+(v?0:0),Z-.12+dz*(v?1:-1),-PI/2,q=>stammHolz(q,L-.02,()=>R*(v?.98:1),r*5+i+v,[1,1],7,.2).fertig(q));u+=R*2+.012;continue}
    let w=.4+.2*K.rnd();const R=.25+.018*K.rnd(),auf=voll?i%2:1,rest=(.69-u)/1.77;if(voll&&R*Math.sin(w)>rest){if(rest<.06)break;w=Math.asin(rest/R)}const bb=R*Math.sin(w)*(voll?1.24:1.96);b.sub(x+u+bb*(voll?.62:.5),y+(auf?.008:-.008),Z-.12+dz,-PI/2,q=>scheit(q,L,R,w,r*7+i,0,0,0,0,(auf?0:PI)+(K.rnd()-.5)*.12,0,k,.24));u+=bb+.012;i++}
   if(voll)b.boxC(1.12,.17,.52,C.wh,x,y-.02,Z-.12,0,0,0,lin('#4a3222'))}
  // Sägemehl unter den Schnitten, feine Späne, Rindenstücke
  for(const[u,v,r]of[[-.42,.12,.3],[.3,.2,.34],[.95,.45,.22]]){const p=W(u,v);for(let i=0;i<5;i++){const w=i*2.4+u*3,q=i?r*.52:0;b.blob(r*(i?.42:.62),C.wh,p[0]+Math.cos(w)*q*1.3,-.005,p[1]+Math.sin(w)*q*.75,1.3,.22,.9,mal3(lin('#d9b078'),.88+.07*i),.24,i+3,2)}}
  K.seed(o.x);for(let i=0;i<34;i++){const p=W(-1+K.rnd()*2.9,.35+K.rnd()*1.1);b.boxC(.05+.06*K.rnd(),.014,.03+.03*K.rnd(),C.wh,p[0],.016,p[1],0,K.rnd()*3,.3*(K.rnd()-.5),mal3(lin('#dfb67e'),.78+.34*K.rnd()))}
  for(let i=0;i<5;i++){const p=W(-.7+K.rnd()*2.2,.5+K.rnd()*.7);b.boxC(.17,.03,.09,C.wd2,p[0],.02,p[1],0,K.rnd()*3,.12,mal3(RINDE,.9))}
  streu(b,o.x,Z+.5,2.1,9,o.x);const f=K.tuff('farn',o.x|0);setz(b,f,tx+s*.75,tz-.72,o.z,1);setz(b,f,x+s*.35,Z-.95,o.x,.85);setz(b,f,X+s*.35,Z-.95,o.x+2,.7);f.dispose()}
 const KLH=.766;   // Höhe des Hackklotzes, darauf steht das Stück genau auf
 const rundNeu=b=>stammHolz(b,HL,()=>HR,2.3,[1,1],18).fertig(b);
 const scheitNeu=b=>scheit(b,.6,.33,.78,1,1);
 // Ort und Lage eines Stücks: [x,y,z,rx,ry,rz,Größe]
 const hort=(o,s,i)=>{const p=HP[i];return[o.x-s*.35+s*p[0],p[1],o.z+p[2],0,s>0?-p[3]:PI+p[3],p[4]?PI/2:0,p[5]]};
 function holzStelle(o){const s=seite(o);K.blockR(D,o.x,o.z,o.w+.5,o.d);D.dirtC.push({x:o.x,z:o.z+.3,r:3,amt:.65});D.dirtC.push({x:o.x-s*3.1,z:o.z-.6,r:1.5,amt:1});D.aoR.push({x:o.x,z:o.z,w:o.w,d:o.d,amt:.4});K.jahr(D,b=>holzNeu(b,o,s))}
 // Brombeerhecke: lange, bogige Ranken in allen Höhen, dreiteilige gezähnte Blätter, Beeren in Trauben an den Ranken
 function beerenStelle(o){K.seed(o.x*3+o.z);const RK=[];for(let i=0;i<17;i++){const a=i*2.39996+.2,q=i%3,l=q===0?1.62:q===1?1.28:.85,h=q===0?.95+K.rnd()*.3:q===1?1.35+K.rnd()*.3:1.6+K.rnd()*.25,x0=(K.rnd()-.5)*1.3,z0=(K.rnd()-.5)*.5,c=Math.cos(a)*1.3*l,n=Math.sin(a)*.92*l,b=(K.rnd()-.5)*.7,P=[[o.x+x0,.05,o.z+z0],[o.x+x0*.8+c*.32,h*.78,o.z+z0+n*.32],[o.x+c*.72+b*.3,h,o.z+n*.72-b*.2],[o.x+c*.98+b*.6,h*.72,o.z+n-b*.3],[o.x+c*1.12+b*.8,h*(q===0?.2:.42),o.z+n*1.14-b*.4]];RK.push({a,P,cv:new THREE.CatmullRomCurve3(P.map(p=>new THREE.Vector3(...p)))})}
  const F=D.fruit[o.id];if(F&&!F.rk){F.rk=1;RK.forEach((r,i)=>{if(Math.sin(r.a)<-.35)return;const p=r.cv.getPoint(.62+.1*(i%3));for(let k=0;k<2+(i%2);k++){const w=k*2.1+i;F.pts.push([p.x+Math.cos(w)*.085,p.y-.1-.05*k,p.z+Math.sin(w)*.085+.04])}})}
  K.jahr(D,b=>{const w=K.SEA==='winter',h=K.SEA==='herbst',G=h?[lin('#a8642c'),lin('#7f8a32'),lin('#b5432a')]:[lin('#4f8f2c'),lin('#66a63a'),lin('#3f7a28')],L=[[],[],[]],up=oben();K.seed(o.x*7);
   RK.forEach((r,i)=>{K.ast(b,r.P,.034,.012,C.wd2,w?[1.3,.75,.8]:[1.15,.72,.6],5);const m=w?3:11;for(let k=0;k<m;k++){const u=w?.35+k*.2:.2+k*.078,p=r.cv.getPoint(u),t=r.cv.getTangent(u),q=new THREE.Vector3().crossVectors(t,up).normalize().multiplyScalar(k%2?1:-1),d0=q.clone().addScaledVector(t,.35).setY(.22-.3*u+(K.rnd()-.5)*.3).normalize(),st=p.clone().addScaledVector(d0,.09),g=(.25+K.rnd()*.07)*(1.05-.35*u),n=up.clone().addScaledVector(d0,.25).normalize(),to=.82+K.rnd()*.38,Q=L[(i+k)%3];K.ast(b,[[p.x,p.y,p.z],[st.x,st.y+.01,st.z]],.008,.006,C.wd2,[.95,.95,.6],4);
      const e=new THREE.Vector3().crossVectors(d0,up).normalize();Q.push([st,d0,n,g*1.12,g*.36,to]);for(const s of[-1,1])Q.push([st,d0.clone().multiplyScalar(.45).addScaledVector(e,s).setY(-.05).normalize(),n,g*.92,g*.31,to*.93])}
     for(let k=2;k<9;k++){const p=r.cv.getPoint(k*.105);b.g(new THREE.ConeGeometry(.011,.05,4),C.wd2,p.x,p.y+.03,p.z,.4*Math.sin(k*3),0,.5*Math.cos(k*2),1,1,1,[1.3,.7,.6])}});
   L.forEach((q,i)=>{if(q.length)K.blaetter(b,q,C.wh,w?lin('#6f6a3c'):G[i],.55)});streu(b,o.x,o.z+.4,1.8,9,o.x)})}
 // Teile, die sich ändern, als Instanzen
 function buildDyn(){const M=K.W.mats,mk=(n,f,cap,m=M.world)=>{const b=new K.Bd();f(b);const d=K.dyn(n,K.mitAG(b.geo()),m,cap,'wald');d.m.castShadow=true};
  mk('wpS',b=>steinpilz(b,0,0,1.12,1),8);mk('wpP',b=>{pfifferling(b,0,0,1.2,1);pfifferling(b,.17,.09,.85,3);pfifferling(b,-.1,.17,.7,5)},8);mk('wpM',b=>steinpilz(b,0,0,1.1,2,PF.ma,.72),8);mk('wpR',b=>parasol(b,0,0,1.15,1),8);mk('wpZ',b=>parasol(b,0,0,1.05,2,1),8);
  if(DATA.items.zapfen)WINTERW.netze(K,mk,M);mk('wRund',rundNeu,24);mk('wScheit',scheitNeu,120,M.base);mk('wKlotz',b=>stammHolz(b,KLH,X=>.42+.07*sst(.05,-KLH/2,X),5.7,[0,1],19).fertig(b),4,M.base);/* ohne Schnee: frisch gespalten */
  mk('wAst',b=>{K.ast(b,[[-.95,.1,0],[-.2,.16,.1],[.9,.09,-.05]],.075,.035,C.wd2,RINDE,7);K.ast(b,[[.1,.15,.08],[.4,.24,.4],[.75,.2,.62]],.04,.015,C.wd2,RINDE,5);K.ast(b,[[-.35,.14,.05],[-.1,.26,-.3],[.15,.2,-.55]],.035,.012,C.wd2,RINDE,5)},16);
  const b=new K.Bd(false);for(let j=0;j<3;j++)for(let i=0;i<(j===1?6:4);i++){const a=i*TAU/(j===1?6:4)+j*.5,q=j===1?.05:.03;b.orb(.036,C.wh,Math.cos(a)*q,(j-1)*.043,Math.sin(a)*q,1,1,1,[.72,1.05,1.5][j],7);if(j>0)b.orb(.011,C.wh,Math.cos(a)*q*1.35,(j-1)*.043+.027,Math.sin(a)*q*1.35+.006,1,1,1,5,5)}K.dyn('wBeere',b.geo(),M.base,130,'wald',true)}
 // Korb der Figur in der Welt
 const KART={pilze:'pilz',beeren:'beere',apfel:'apfel',kirsche:'kirsche',hasel:'nuss',weinstock:'traube'};
 const kart=t=>WINTERW.an()&&(t==='pilze'||t==='beeren')?t==='pilze'?'zapfen':'tanne':KART[t]||(OBSTE.IST(t)?'ob_'+t:null),korbArt=()=>{for(const id in ARB){const A=ARB[id];if(kart(A.type)&&performance.now()-A.t0<A.sek*1000)return kart(A.type)}return null};
 function korb(){const o=CHARS.korbOrt&&CHARS.korbOrt();if(o)return[o[0],o[1]+.12,o[2]];const h=CHARS.haltung(),c=Math.cos(h.yaw),s=Math.sin(h.yaw);return[h.x+s*.62+c*.42,1.28,h.z+c*.62-s*.42]}
 // Dauer einer Sammelarbeit (null = nichts zum Sammeln)
 const sekunden=(o)=>o&&(SEK[o.type]||OBSTE.IST(o.type)&&OBSTE.ART[o.type].sek)||null;
 // Beim Obstpflücken steht die Figur seitlich vor dem Baum, damit man Hände, Früchte und Korb sieht
 function stehplatz(o){if(OBSTE.IST(o.type))return OBSTE.platz(o,K.W);/* Weinstock: genau davor, auf der Seite, auf der die Trauben hängen */if(o.type==='weinstock'){const a=(o.rot|0)*PI/2,q=Math.cos(a),s=Math.sin(a),W=K.W;for(const[x,z]of[[.35,1.35],[-.35,1.35],[1.2,1.35],[-1.2,1.35]]){const X=o.x+x*q+z*s,Z=o.z-x*s+z*q;if(!W.isBlocked(o.area,X,Z))return[X,Z]}return null}if(!/^(apfel|kirsche|hasel)$/.test(o.type))return null;const p=CHARS.ort(),b=o.type==='hasel'?1.95:1.55,q=o.type==='hasel'?.75:.95,W=K.W,s0=p[2]===o.area&&p[0]>o.x?1:-1;for(const s of[s0,-s0]){const x=o.x+s*b,z=o.z+q;if(!W.isBlocked(o.area,x,z)&&!W.isBlocked(o.area,x+s*.3,z+.3))return[x,z]}return null}
 function start(o,sek){if(!sekunden(o))return;const p=CHARS.ort();ARB[o.id]={t0:performance.now(),sek,da:{},av:[p[0],p[1]],type:o.type};K.wach(sek*1000+900)}
 const lauf=o=>{const A=ARB[o.id];if(!A)return null;let t=(performance.now()-A.t0)/1000;/* Beim Holz zählt die Bewegung der Figur: Der Klotz springt genau dann auseinander, wenn die Axt trifft */if(A.type==='holz'){const h=CHARS.hieb();if(h!=null)A.off=t-h;if(A.off!=null)t-=A.off}if(t>A.sek+.45){delete ARB[o.id];return null}return[A,t]};
 // Ein Teil auf dem Weg in den Korb: u = Zeit seit dem Griff. Liefert [x,y,z,Größe] oder null, wenn es im Korb liegt
 function flug(x,y,z,u,T,hoch){const w=u/T;if(w>=1)return null;const k=korb(),e=sst(0,1,w);return[mix(x,k[0],e),mix(y,k[1],e)+Math.sin(w*PI)*hoch,mix(z,k[2],e),1-.55*e*e]}
 const erst=(A,i,f)=>{if(!A.da[i]){A.da[i]=1;f()}},laut=n=>{if(typeof LIFE!=='undefined')LIFE.play(n)};
 // Kleiner Haufen neben dem Hackklotz: unten fünf mit dem Rücken nach unten, die hellen Spaltflächen oben, darauf drei quer. Werte: x, y, z, Neigung um die Achse, Drehung
 const HAUF=[[-.72,.15,.1,PI,1.38],[-.24,.15,-.05,PI,1.68],[.25,.15,.06,PI,1.5],[.73,.15,-.04,PI,1.76],[-.3,.19,.72,PI,.22],[.42,.19,.7,PI,-.3],[-.02,.44,.02,PI*1.02,.12],[.06,.17,1.16,PI*.97,.55]];
 const hauf=(x,z,i)=>{const p=HAUF[i];return[x+p[0],p[1],z+p[2],p[3],p[4]]};
 // Zeichnet den Stand einer Sammelstelle; true = erledigt, world.js zeichnet nichts eigenes
 function zeig(o,v){if(o.area!=='wald')return false;
  if(K.SEA==='winter'&&WINTERW.an()&&(o.type==='pilze'||o.type==='beeren'))return WINTERW.zeig(o,v,lauf(o),{flug,erst,laut,staub:(...a)=>CHARS.staub(...a),stell:K.stell,fuell:(...a)=>CHARS.korbFuell(...a),wach:K.wach});
  if(o.type==='pilze'){if(v.locked)return true;const a=v.ready?1:cl(v.amount??0,0,1),P=PLAETZE[o.id],L=lauf(o),so=SORTE[o.id]||'wpS';
   let da=0;P.forEach((p,i)=>{let[x,z,s,ry]=p,y=0,n=so,w=cl((a*1.12-i/NP*.4)/.72,0,1),rx=0,rz=0,g=.3+.7*w,sy=1;if(w<.04&&!L)return;if(so==='wpR'&&(w<.55||i%3===1))n='wpZ';
    if(L){const[A,t]=L;g=1;const rang=(i*5+2)%NP,ts=(.13+.82*rang/NP)*A.sek+.1,u=t-ts;if(u>0){erst(A,i,()=>{laut('pop');CHARS.staub(x,z,.12,4,'erde',.35);CHARS.staub(x,z,.2,2,'laub',.4)});const f=flug(x,.05,z,u,.5,.55);if(!f){da++;return}x=f[0];y=f[1];z=f[2];g=f[3];rz=u*2.4;rx=u*1.2}else if(u>-.24){const q=1+u/.24;rz=Math.sin(u*62)*.16*q;y=.05*q;sy=1+.1*q}}
    else if(w<1)y=-.05*(1-w);
    K.stell(n,x,y,z,rx,ry,rz,s*g,s*g*sy,s*g)});if(L)CHARS.korbFuell('pilz',da/NP);return true}
  if(o.type==='holz'){const s=seite(o),L=lauf(o),a=v.ready?1:cl(v.amount??0,0,1),X=o.x-s*.35,neuR=(o.fL||(o.fL={r:null,t:0}));
   if(neuR.r===false&&v.ready){neuR.t=performance.now();CHARS.staub(X,o.z,1.2,10,'laub',.4);K.wach(700)}neuR.r=!!v.ready;const pop=neuR.t?feder((performance.now()-neuR.t)/650):1;
   if(v.locked)return true;
   if(L){const[A,t]=L;let da=0;let h=CHARS.haltung();{/* der Platz gilt vom ersten Augenblick bis zum letzten Scheit */if(!A.platz&&CHARS.hieb()!=null)A.platz={x:h.x,z:h.z,yaw:CHARS.blick()};h=A.platz||h}const bx=h.x+Math.sin(h.yaw)*1.575,bz=h.z+Math.cos(h.yaw)*1.575,ziel=(i,k)=>hauf(bx+Math.sin(h.yaw)*.3,bz+1.0,i*2+k),fort=sst(A.sek-.02,A.sek+.42,t);{const g=sst(0,.16,t)*(1-sst(A.sek+.15,A.sek+.42,t));if(g>.02)K.stell('wKlotz',bx,KLH/2*g,bz,0,h.yaw+.6,PI/2,g,g,g)}   // Die Scheite fallen auf einen kleinen Haufen neben dem Hackklotz. Ist der letzte Schlag getan, springen sie von dort in die Leiste (Bastian, 28.12.2026: „wo die item dann so hinfliegen wie in die XP Leiste“)
    for(let i=0;i<NH;i++){const th=(i+.74)/1.15,vor=.62,R=hort(o,s,i);if(t<th-vor){K.stell('wRund',R[0],R[1],R[2],R[3],R[4],R[5],R[6],R[6],R[6]);continue}
     if(t<th){const w=sst(0,1,(t-th+vor)/(vor-.27)),y=mix(R[1],1.0,w)+Math.sin(w*PI)*.5,g=mix(R[6],.78,w);K.stell('wRund',mix(R[0],bx,w),y,mix(R[2],bz,w),0,mix(R[4],h.yaw,w),mix(R[5],PI/2,w),g,g,g);continue}
     erst(A,i,()=>{laut('axt');CHARS.staub(bx,bz,.35,9,'holz',1)});for(let k=0;k<2;k++){const u=(t-th-.05*k)/.62,p=ziel(i,k);if(u>=1){da++;const f=1-fort;if(f>.03)K.stell('wScheit',p[0],p[1]+fort*.9,p[2],0,p[4],p[3],f,f,f);continue}const e=sst(0,1,u),q=k?1:-1,g=1;K.stell('wScheit',mix(bx+q*.12*Math.cos(h.yaw),p[0],e),mix(1,p[1],e)+Math.sin(Math.max(0,u)*PI)*.85,mix(bz-q*.12*Math.sin(h.yaw),p[2],e),u*6.28*(1-e*.0),mix(h.yaw,p[4],e),mix(PI/2,p[3],e),g,g,g)}}
    return true}
   if(v.ready)for(let i=0;i<NH;i++){const R=hort(o,s,i),g=R[6]*pop;K.stell('wRund',R[0],R[1]*pop,R[2],R[3],R[4],R[5],g,g,g)}
   else for(let i=0;i<3;i++){const w=feder(cl((a-.2-i*.24)/.12,0,1));if(w>.02)K.stell('wAst',X+(i-1)*.45,.1*i+.12,o.z+(i-1)*.12,0,i*2.4+.3,.05*(i-1),w*1.05,w*1.05,w*1.05)}
   return true}
  if(o.type==='beeren'){obst(o,v,D.fruit[o.id],'wBeere');return true}
  return false}
 // Früchte an Bäumen und Sträuchern: reifen einzeln, werden beim Pflücken eine nach der anderen in den Korb geholt
 const _f=new THREE.Color(),FA={apfel:[0x8fb34a,0xd8402c],nuss:[0x9cb85a,0x8a5a32],kirsche:[0xc8d65a,0xb0101e],wBeere:[0x9db35a,0x4a1c6c],traube:[0x8fae5a,0x5a2f8c]},_g=new THREE.Color(),_r=new THREE.Color(0xc02a3e);
 // Die neuen Bäume und Sträucher (obst.js): schütteln oder pflücken
 function neuObst(o,F,L){if(!L)return false;const[A,t]=L,n=F.pts.length,kind=F.kind;let da=0;if(OBSTE.weise(o.type)==='schuettel')da=OBSTE.ernten(o,F,A,t,K,korb,laut);else if(OBSTE.STA[o.type]||OBSTE.HAND[o.type])da=OBSTE.pfluecken(o,F,A,t,K,korb,laut);else{
   const ord=F.pts.map((p,i)=>[Math.hypot(p[0]-A.av[0],p[2]-A.av[1])+.35*Math.abs(p[1]-(OBSTE.weise(o.type)==='hoch'?2:1.1)),i]).sort((a,b)=>a[0]-b[0]),r=[];ord.forEach((q,i)=>r[q[1]]=i);
   for(let i=0;i<n;i++){let[x,y,z]=F.pts[i],g=1,ry=i*1.7;const u=t-(.1+.82*r[i]/n)*A.sek;if(u>0){erst(A,i,()=>{if(r[i]%3===0)laut('plop');if(r[i]%2===0)CHARS.staub(x,z,.2,2,'blatt',y)});const k=flug(x,y,z,u,.42+.05*Math.max(0,y-2),.3);if(!k){da++;continue}x=k[0];y=k[1];z=k[2];g=k[3];ry+=u*7}else if(u>-.16)x+=Math.sin(u*70)*.03;K.stell(kind,x,y,z,0,ry,0,g,g,g,OBSTE.farbe(kind,1,i))}da/=n}
  CHARS.korbFuell(kind,da);return true}
 function obst(o,v,F,art){if(!F)return false;const beere=o.type==='beeren',f=beere?(v.ready||v.ripe?1:cl(v.amount??v.fruit??0,0,1)):cl(v.fruit??(v.ripe?1:0),0,1),L=lauf(o),n=F.pts.length,kind=art||(F.kind==='apfel'?'apfel':F.kind==='nuss'?'nuss':F.kind==='traube'?'traube':'kirsche');if(!L&&f<.12)return true;if(OBSTE.IST(o.type))return neuObst(o,F,L);const[c0,c1]=FA[kind],z0=L?1:f;
  let ord=null,da=0;if(L){ord=F.pts.map((p,i)=>[Math.hypot(p[0]-L[0].av[0],p[2]-L[0].av[1])+.35*Math.abs(p[1]-1.9),i]).sort((a,b)=>a[0]-b[0]);const r=[];ord.forEach((q,i)=>r[q[1]]=i);ord=r}
  for(let i=0;i<n;i++){const h=zufall(i,3),w=Math.min(beere&&i%5===2?.62:1,cl((z0*1.35-h*.35),0,1));if(w<.1)continue;let[x,y,z]=F.pts[i],g=(.45+.55*w)*(beere?1.55:kind==='apfel'?1:1.05),ry=i;
   if(L){const[A,t]=L,ts=(.1+.82*ord[i]/n)*A.sek,u=t-ts;if(u>0){erst(A,i,()=>{if(ord[i]%3===0||n<9){laut('plop')}if(ord[i]%2===0)CHARS.staub(x,z,.25,2,'blatt',y)});const k=flug(x,y,z,u,.42+.05*Math.max(0,y-2),.3);if(!k){da++;continue}x=k[0];y=k[1];z=k[2];g*=k[3];ry+=u*9}else if(u>-.16)x+=Math.sin(u*70)*.03}
   _f.set(c0).lerp(_g.set(c1),w*w);if(beere)w<.6?_f.set(c0).lerp(_r,w/.6):_f.copy(_r).lerp(_g.set(c1),(w-.6)/.4);if(kind==='traube'){_f.setRGB(.13,.045,.27);g=(L?1:.7+.3*w)*(g/(.45+.55*w)/1.05)}K.stell(kind,x,y,z,0,ry,0,g,g,g,_f)}
  if(L)CHARS.korbFuell(KART[o.type],da/n);
  if(L&&typeof MODELS!=='undefined'&&MODELS.wackeln)MODELS.wackeln(o.id,L[1]<L[0].sek?Math.sin(L[1]*11)*.012*sst(0,.3,L[1]):0);
  if(!L&&f>=1)for(const p of F.ground)K.stell(kind,p[0],p[1],p[2],0,0,0,.9,.9,.9,_f.set(c1));return true}

 /* ---------- TIERE: aus demselben Guss wie die Hunde (weiche Körper mit Knochen) ---------- */
 const uN={value:0},uR={value:.2};let FELL=null,SCH=null;
 // defs = [Name, Eltern, Ort in Ruhe]; fuell(G) = Körperformen; mal = Farbe je Ecke; extra(E) = Augen und kleine Teile
 function mach(defs,fuell,mal,cell,extra,fell){const B={},idx={},list=[];for(const[n,p,w]of defs){const b=new THREE.Bone();b.name=n;b.userData.w=w;const q=p&&B[p];if(q){const u=q.userData.w;b.position.set(w[0]-u[0],w[1]-u[1],w[2]-u[2]);q.add(b)}else b.position.set(...w);b.userData.p0=b.position.clone();idx[n]=list.length;B[n]=b;list.push(b)}
  const G=new HUND.Guss(),out=[];fuell(G);const f=HUND.netz(G,cell,fell||null,(x,y,z,nx,ny,nz,b,c)=>{const v=1+(HUND.rausch(x*22,y*22,z*22)-.5)*.1;const r=mal?mal(x,y,z,nx,ny,nz,b,c):0;for(let i=0;i<3;i++)c[i]*=v;return r||0},idx,out);
  const E={f,B,fest(g,b,col,farbe){if(!g.index){const n=g.attributes.position.count,a=new Uint32Array(n);for(let i=0;i<n;i++)a[i]=i;g.setIndex(new THREE.BufferAttribute(a,1))}for(const k of Object.keys(g.attributes))if(k!=='position'&&k!=='normal')g.deleteAttribute(k);const p=g.attributes.position,n=p.count,cc=new Float32Array(n*3),si=new Uint16Array(n*4),sw=new Float32Array(n*4),af=new Float32Array(n*4),c0=lin(col);
     for(let i=0;i<n;i++){cc.set(farbe?farbe(p.getX(i),p.getY(i),p.getZ(i)):c0,i*3);si[i*4]=idx[b];sw[i*4]=1;af[i*4+3]=-1}g.setAttribute('color',new THREE.BufferAttribute(cc,3));g.setAttribute('skinIndex',new THREE.BufferAttribute(si,4));g.setAttribute('skinWeight',new THREE.BufferAttribute(sw,4));g.setAttribute('aF',new THREE.BufferAttribute(af,4));out.push(g)},
   kug:(r,x,y,z,sx=1,sy=1,sz=1,rx=0,ry=0,rz=0)=>new THREE.SphereGeometry(r,14,10).applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)),new THREE.Vector3(sx,sy,sz))),
   // Auge auf der Oberfläche in Richtung d, vom Punkt c aus gesucht
   auge(b,c,d,er,iris='#3a2214',hell=1){const l=Math.hypot(...d),n=d.map(v=>v/l);let t=.4;for(let i=0;i<120;i++){const e=f(c[0]+n[0]*t,c[1]+n[1]*t,c[2]+n[2]*t);if(e<.0005)break;t-=cl(e*.8,.0006,.012)}const o=t-er*.42,P=k=>[c[0]+n[0]*k,c[1]+n[1]*k,c[2]+n[2]*k],q=P(o);
    this.fest(this.kug(er*1.1,...P(o-er*.12)),b,'#17100d');this.fest(this.kug(er,...q),b,iris);this.fest(this.kug(er*.66,...P(o+er*.45)),b,'#0b0706');const w=P(o+er*.86);if(hell){this.fest(this.kug(er*.27,w[0]+er*.12,w[1]+er*.34,w[2]+er*.14),b,'#ffffff');this.fest(this.kug(er*.12,w[0]-er*.1,w[1]-er*.25,w[2]),b,'#ffffff')}return q}};
  if(extra)extra(E);const geo=mergeGeometries(out);out.forEach(g=>g.dispose());geo.computeBoundingSphere();const m=new THREE.SkinnedMesh(geo,FELL||(FELL=HUND.material(uR,uN)));m.add(list[0]);m.updateMatrixWorld(true);m.bind(new THREE.Skeleton(list));m.receiveShadow=true;m.boundingSphere=geo.boundingSphere.clone();m.boundingSphere.radius*=1.5;m.raycast=()=>{};
  const grp=new THREE.Group();grp.add(m);grp.rotation.order='YXZ';for(const n in B)B[n].rotation.order='YXZ';return{grp,B,m,Z:{},R:{}}}
 // weicher Schatten unter einem Tier
 function schatten(T,rx,rz){if(!SCH){const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),q=g.createRadialGradient(32,32,3,32,32,31);q.addColorStop(0,'rgba(20,24,30,.5)');q.addColorStop(.6,'rgba(20,24,30,.24)');q.addColorStop(1,'rgba(20,24,30,0)');g.fillStyle=q;g.fillRect(0,0,64,64);SCH=new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2})}
  const m=new THREE.Mesh(new THREE.PlaneGeometry(rx*2,rz*2).rotateX(-PI/2),SCH);m.renderOrder=2;D.grp.add(m);T.sch=m}
 function stehlen(T,name,r,h){D.grp.add(T.grp);const g=new THREE.Mesh(new THREE.SphereGeometry(r,8,6),UNS);g.position.y=h;T.grp.add(g);K.W.addPickable(g,'wt:'+name);T.name=name}
 const UNS=new THREE.MeshBasicMaterial({visible:false});
 // Haltung: Z = Ziel je Knochen {name:[x,y,z]}, weich nachgeführt mit Tempo k; O = sofortige Überlagerung
 function haltung(T,Z,k,dt,O){const e=1-Math.exp(-k*dt);for(const n in T.B){const b=T.B[n],z=Z[n],r=T.R[n]||(T.R[n]=[0,0,0]);for(let i=0;i<3;i++)r[i]+=((z?z[i]:0)-r[i])*e;const o=O&&O[n];b.rotation.set(r[0]+(o?o[0]:0),r[1]+(o?o[1]:0),r[2]+(o?o[2]:0))}const hy=T.R._y||(T.R._y=[0]);hy[0]+=((Z._y||0)-hy[0])*e;const w=T.B.body;w.position.y=w.userData.p0.y+hy[0]+((O&&O._y)||0)}
 const stelleHin=(T,x,y,z,yaw,s)=>{T.grp.position.set(x,y,z);T.grp.rotation.y=yaw;if(s!=null)T.grp.scale.setScalar(s);if(T.sch){T.sch.position.set(x,.03,z);T.sch.rotation.y=yaw;const k=cl(1-y*.35,.35,1);T.sch.scale.set(k,1,k);T.sch.visible=T.grp.visible}};

 // REH: Ricke, Bock mit Gehörn und geflecktes Kitz
 function rehBauen(art){const kitz=art==='kitz',bock=art==='bock',f=lin(kitz?'#a27550':bock?'#8f6a4a':'#a47a56'),h=lin('#ecd2a6'),dk=lin('#3a2620'),ws=lin('#fff6e6'),HL=kitz?1.12:1,L=kitz?.17:.23,bl=.66,ky=1.27,kz=.47;let gw=0;
  const defs=[['body',null,[0,.8,-.18]],['chest','body',[0,.8,.06]],['hals','chest',[0,.9,.25]],['head','hals',[0,ky,kz-.03]],['tail','body',[0,.9,-.36]]];for(const[s,n]of[[1,'L'],[-1,'R']]){defs.push(['ear'+n,'head',[s*.075,ky+.1,kz-.05]],['legF'+n,'chest',[s*.075,.72,.2]],['lowF'+n,'legF'+n,[s*.075,.38,.2]],['legB'+n,'body',[s*.08,.76,-.26]],['lowB'+n,'legB'+n,[s*.08,.42,-.33]])}
  const T=mach(defs,G=>{G.e('chest',f,[0,.79,.14],[.125,.165,.17],.06);G.c('body',f,[0,.79,.08],[0,.81,-.2],.135,.13,.06);G.e('body',f,[0,.82,-.25],[.128,.15,.14],.06);G.c('chest',f,[0,.86,.2],[0,.98,.3],.095,.075,.06);G.c('hals',f,[0,.96,.28],[0,ky-.02,kz-.06],.072,.056,.05);
    G.e('head',f,[0,ky+.02,kz],[.088*HL,.082*HL,.105],.04);G.c('head',f,[0,ky-.005,kz+.05],[0,ky-.055,kz+.19],.058,.036,.04);G.e('head',f,[0,ky-.055,kz+.19],[.04,.034,.04],.02);
    for(const[s,n]of[[1,'L'],[-1,'R']]){G.c('ear'+n,f,[s*.075,ky+.08,kz-.05],[s*.17,ky+.2,kz-.08],.034,.042,.015,.55);G.c('ear'+n,f,[s*.17,ky+.2,kz-.08],[s*.215,ky+.265,kz-.085],.04,.012,.012,.5);
     G.e('legF'+n,f,[s*.075,.7,.19],[.05,.11,.065],.04);G.c('legF'+n,f,[s*.075,.66,.2],[s*.075,.38,.2],.04,.027,.03);G.c('lowF'+n,f,[s*.075,.38,.2],[s*.075,.07,.205],.028,.02,.015);G.c('lowF'+n,dk,[s*.075,.055,.21],[s*.075,.03,.235],.025,.026,.008);
     G.e('legB'+n,f,[s*.075,.72,-.25],[.062,.15,.095],.05);G.c('legB'+n,f,[s*.08,.64,-.23],[s*.08,.42,-.33],.05,.029,.03);G.c('lowB'+n,f,[s*.08,.42,-.33],[s*.08,.07,-.28],.029,.02,.015);G.c('lowB'+n,dk,[s*.08,.055,-.275],[s*.08,.03,-.25],.025,.026,.008)}
    G.c('tail',ws,[0,.9,-.36],[0,.84,-.415],.036,.026,.02)},
   (x,y,z,nx,ny,nz,b,c)=>{const m=(q,a)=>{if(a>0)for(let i=0;i<3;i++)c[i]=mix(c[i],q[i],Math.min(1,a))},ax=Math.abs(x);if(b==='body'||b==='chest'||/^leg/.test(b)){m(h,sst(-.35,-.9,ny)*.85);if(b==='body'||/^legB/.test(b))m(ws,sst(-.33,-.365,z)*sst(.62,.7,y)*sst(.13,.09,ax));if(kitz&&y>.76&&ny>-.3){const n=HUND.rausch(x*19+5,y*19,z*19);m(ws,sst(.68,.76,n)*.95)}}
    if(b==='hals')m(h,sst(.4,.95,nz)*.45*sst(1.05,1.2,y));if(b==='head'){m(h,sst(ky-.02,ky-.07,y)*.85);m(ws,sst(kz+.155,kz+.185,z)*sst(ky-.05,ky-.075,y));m(dk,sst(kz+.17,kz+.2,z)*sst(ky-.055,ky-.035,y)*.9);m(mal3(f,.75),sst(ky+.06,ky+.1,y)*.6)}if(/^ear/.test(b)){m(h,sst(.25,.7,nz)*.95);m(dk,sst(ky+.23,ky+.26,y)*.8)}if(/^low/.test(b))m(mal3(f,.7),sst(.35,.12,y)*.5);return b==='tail'?1:0},.0128,
   E=>{gw=0;for(const s of[-1,1])E.auge('head',[0,ky+.025,kz+.02],[s*.8,.12,.42],kitz?.03:.027,'#2c1810');E.fest(E.kug(.022,0,ky-.045,kz+.225,1.15,.85,.7),'head','#1c1312');
    if(bock)for(const s of[-1,1]){const A=(a,z,r1,r2)=>{const d=new THREE.Vector3(z[0]-a[0],z[1]-a[1],z[2]-a[2]),g=new THREE.CylinderGeometry(r2,r1,d.length(),7);g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3((a[0]+z[0])/2,(a[1]+z[1])/2,(a[2]+z[2])/2),new THREE.Quaternion().setFromUnitVectors(oben(),d.normalize()),new THREE.Vector3(1,1,1)));gw+=g.index.count;E.fest(g,'head','#7a5636',(x,y)=>mi3(lin('#5d3d26'),lin('#e0c69a'),sst(ky+.2,ky+.36,y)))};
      A([s*.04,ky+.07,kz-.02],[s*.065,ky+.22,kz-.05],.018,.014);A([s*.065,ky+.21,kz-.05],[s*.06,ky+.36,kz-.1],.014,.004);A([s*.063,ky+.19,kz-.045],[s*.075,ky+.27,kz+.05],.011,.003);A([s*.062,ky+.26,kz-.065],[s*.085,ky+.33,kz-.16],.01,.003)}},(x,y,z)=>.0025*(HUND.rausch(x*70,y*30,z*30)-.5));
  T.s=kitz?.92:bock?1.5:1.42;T.st='grasen';T.t=rr(0,3);T.dau=rr(5,10);T.ph=0;T.v=0;T.ohrT=rr(1,3);T.kitz=kitz;T.gw=gw;return T}

 // EICHHÖRNCHEN: Ruhehaltung aufrecht sitzend
 function hoernchenBauen(){const f=lin('#a8683f'),h=lin('#fff1dc'),d=lin('#74452a');
  const defs=[['body',null,[0,.13,0]],['chest','body',[0,.25,.01]],['head','chest',[0,.4,.04]],['tail','body',[0,.1,-.1]],['tail2','tail',[0,.12,-.28]],['tail3','tail2',[0,.13,-.46]]];for(const[s,n]of[[1,'L'],[-1,'R']])defs.push(['ear'+n,'head',[s*.055,.52,.02]],['armo'+n,'chest',[s*.075,.3,.05]],['leg'+n,'body',[s*.085,.1,.03]]);
  const T=mach(defs,G=>{G.e('body',f,[0,.13,0],[.115,.125,.12],.05);G.e('chest',f,[0,.27,.015],[.085,.115,.085],.05);G.e('head',f,[0,.45,.05],[.09,.082,.095],.035);G.e('head',f,[0,.43,.12],[.048,.042,.05],.03);for(const[s,n]of[[1,'L'],[-1,'R']]){G.e('head',f,[s*.045,.425,.085],[.045,.04,.045],.02);G.c('ear'+n,f,[s*.055,.51,.02],[s*.068,.59,.005],.026,.012,.012,.7);G.c('ear'+n,d,[s*.068,.585,.005],[s*.075,.65,-.012],.011,.002,.01);
     G.c('armo'+n,f,[s*.075,.31,.05],[s*.07,.24,.11],.032,.024,.02);G.c('armo'+n,f,[s*.07,.24,.11],[s*.08,.3,.155],.024,.02,.012);G.e('leg'+n,f,[s*.085,.1,.03],[.055,.085,.085],.03);G.c('leg'+n,f,[s*.085,.025,.02],[s*.085,.022,.14],.026,.022,.015)}
    const S=[[0,.1,-.08,.045],[0,.1,-.17,.068],[0,.115,-.29,.09],[0,.125,-.42,.095],[0,.135,-.54,.082],[0,.14,-.64,.052],[0,.145,-.71,.02]];S.forEach((p,i)=>{if(i<6)G.c(i<2?'tail':i<4?'tail2':'tail3',f,p,S[i+1],p[3],S[i+1][3],.03)});for(let i=0;i<30;i++){const u=.6+i/30*5,j=Math.min(5,u|0),t=u-j,a=S[j],b=S[j+1],q=mix(a[3],b[3],t),w=i*2.4,X=Math.cos(w)*q,Y=mix(a[1],b[1],t),Zz=mix(a[2],b[2],t),H=Math.sin(w)*q;G.c(j<2?'tail':j<4?'tail2':'tail3',f,[X*.6,Y+H*.6,Zz],[X*1.2,Y+H*1.2,Zz-.085],q*.36,.006,.016)}},
   (x,y,z,nx,ny,nz,b,c)=>{const m=(q,a)=>{if(a>0)for(let i=0;i<3;i++)c[i]=mix(c[i],q[i],Math.min(1,a))};if((b==='body'||b==='chest')&&Math.abs(x)<.09)m(h,sst(.35,.75,nz)*sst(.085,.05,Math.abs(x)));if(b==='head')m(h,sst(.415,.39,y)*sst(.07,.12,z));if(/^tail/.test(b))m(d,sst(.3,-.6,ny)*.4);if(/^leg/.test(b))m(d,sst(.05,.02,y)*.5);return/^tail/.test(b)?1:0},.0105,
   E=>{for(const s of[-1,1])E.auge('head',[0,.455,.06],[s*.8,.12,.55],.024,'#1d110c');E.fest(E.kug(.011,0,.435,.171,1.2,.85,.8),'head','#2a1715');E.fest(E.kug(.032,.05,.318,.175,1,1.15,1),'armoL','#8a5a30');E.fest(E.kug(.026,.05,.34,.175,1.15,.5,1.15),'armoL','#5e3a1e')},(x,y,z)=>.003*(HUND.rausch(x*80,y*34,z*60)-.45));
  T.s=1.45;T.st='boden';T.t=0;T.dau=5;T.takt=rr(0,9);return T}

 // HASE: kauert in Ruhe, lange Löffel
 function haseBauen(){const f=lin('#a88560'),h=lin('#f4e6cf'),d=lin('#5a4230');
  const defs=[['body',null,[0,.16,-.12]],['chest','body',[0,.17,.06]],['head','chest',[0,.29,.17]],['tail','body',[0,.17,-.25]]];for(const[s,n]of[[1,'L'],[-1,'R']])defs.push(['ear'+n,'head',[s*.035,.4,.14]],['ear2'+n,'ear'+n,[s*.055,.56,.1]],['legF'+n,'chest',[s*.055,.15,.12]],['legB'+n,'body',[s*.085,.13,-.12]]);
  const T=mach(defs,G=>{G.e('body',f,[0,.17,-.12],[.115,.145,.15],.05);G.e('chest',f,[0,.17,.05],[.092,.12,.13],.05);G.c('chest',f,[0,.21,.1],[0,.3,.16],.07,.06,.04);G.e('head',f,[0,.335,.19],[.072,.073,.098],.03);G.e('head',f,[0,.312,.26],[.046,.042,.045],.025);
    for(const[s,n]of[[1,'L'],[-1,'R']]){G.c('ear'+n,f,[s*.035,.39,.15],[s*.055,.56,.1],.026,.034,.012,.75);G.c('ear2'+n,f,[s*.055,.56,.1],[s*.072,.72,.065],.034,.012,.012,.75);G.c('legF'+n,f,[s*.052,.15,.12],[s*.05,.03,.16],.036,.024,.025);G.c('legF'+n,h,[s*.05,.025,.16],[s*.05,.022,.205],.025,.022,.01);G.e('legB'+n,f,[s*.085,.13,-.1],[.06,.115,.115],.035);G.c('legB'+n,f,[s*.09,.03,-.13],[s*.09,.024,.045],.032,.026,.015)}G.e('tail',h,[0,.18,-.27],[.05,.055,.045],.015)},
   (x,y,z,nx,ny,nz,b,c)=>{const m=(q,a)=>{if(a>0)for(let i=0;i<3;i++)c[i]=mix(c[i],q[i],Math.min(1,a))};if(b==='body'||b==='chest'){m(h,sst(-.2,-.8,ny)*.8);m(d,sst(.6,1,ny)*.35)}if(b==='head'){m(h,sst(.3,.27,y)*.9);m(h,sst(.03,0,Math.abs(Math.abs(x)-.055))*sst(.37,.35,y)*sst(.17,.2,z)*.4)}if(/^ear/.test(b)){m(lin('#e9b9a2'),sst(.35,.75,nz)*sst(.7,.64,y)*.85);m(d,sst(.665,.7,y))}return 0},.0108,
   E=>{for(const s of[-1,1])E.auge('head',[0,.345,.19],[s*.85,.1,.35],.022,'#6a3e1c');E.fest(E.kug(.012,0,.33,.302,1.2,.8,.7),'head','#d58d86')},(x,y,z)=>.0025*(HUND.rausch(x*80,y*40,z*40)-.5));
  T.s=1.5;T.st='sitz';T.t=0;T.dau=4;T.hop=0;return T}

 // FUCHS: schaut aus seinem Bau (nur der Vorderkörper)
 function fuchsBauen(){const f=lin('#bd7440'),h=lin('#fff2e0'),d=lin('#2c1c18');const defs=[['body',null,[0,.2,-.2]],['chest','body',[0,.22,0]],['head','chest',[0,.42,.12]],['jaw','head',[0,.38,.2]]];for(const[s,n]of[[1,'L'],[-1,'R']])defs.push(['ear'+n,'head',[s*.085,.56,.1]],['armo'+n,'chest',[s*.08,.2,.06]],['lid'+n,'head',[s*.07,.47,.21]]);
  return Object.assign(mach(defs,G=>{G.e('body',f,[0,.2,-.2],[.14,.15,.22],.05);G.e('chest',f,[0,.22,.02],[.13,.16,.14],.05);G.c('chest',f,[0,.28,.05],[0,.4,.11],.1,.09,.04);G.e('head',f,[0,.47,.13],[.125,.105,.12],.04);for(const[s,n]of[[1,'L'],[-1,'R']]){G.e('head',f,[s*.075,.44,.13],[.075,.065,.08],.035);G.c('ear'+n,f,[s*.085,.54,.1],[s*.125,.71,.075],.062,.012,.02,.9);G.c('armo'+n,f,[s*.08,.2,.06],[s*.075,.05,.16],.046,.036,.03);G.e('armo'+n,d,[s*.075,.035,.2],[.042,.034,.055],.015)}G.c('head',f,[0,.445,.2],[0,.41,.345],.062,.027,.04);G.c('jaw',h,[0,.4,.2],[0,.385,.31],.034,.018,.012)},
   (x,y,z,nx,ny,nz,b,c)=>{const m=(q,a)=>{if(a>0)for(let i=0;i<3;i++)c[i]=mix(c[i],q[i],Math.min(1,a))},ax=Math.abs(x);if(b==='chest')m(h,sst(.2,.7,nz)*sst(.1,.06,ax));if(b==='head'){m(h,sst(.455,.425,y)*sst(.1,.15,z));m(h,sst(.05,.09,ax)*sst(.47,.43,y))}if(/^ear/.test(b)){m(h,sst(.3,.7,nz)*sst(.66,.6,y)*.9);m(d,Math.max(sst(.655,.69,y),sst(-.2,-.7,nz)*.85))}if(/^armo/.test(b))m(d,sst(.16,.1,y));return 0},.0115,
   E=>{for(const s of[-1,1])E.auge('head',[0,.475,.13],[s*.5,.1,.86],.025,'#c07a1e');E.fest(E.kug(.024,0,.418,.372,1.1,.85,.8),'head','#17100f')},(x,y,z)=>.004*(HUND.rausch(x*60,y*26,z*40)-.45)),{s:.98,u:0,ziel:1,t:0,dau:6})}

 // WALDKAUZ in der alten Eiche
 function eulenBauen(){const f=lin('#9a7450'),h=lin('#efdcbb'),d=lin('#5e4028');const defs=[['body',null,[0,.16,0]],['head','body',[0,.38,.01]]];for(const[s,n]of[[1,'L'],[-1,'R']])defs.push(['lid'+n,'head',[s*.062,.425,.1]],['fl'+n,'body',[s*.13,.3,0]]);
  const T=mach(defs,G=>{G.e('body',f,[0,.17,0],[.15,.19,.135],.05);G.e('head',f,[0,.42,.01],[.155,.13,.13],.04);for(const[s,n]of[[1,'L'],[-1,'R']]){G.e('head',h,[s*.064,.42,.09],[.072,.075,.045],.012);G.e('fl'+n,d,[s*.135,.18,-.01],[.04,.16,.1],.012);G.c('body',lin('#e2b25a'),[s*.05,.01,.09],[s*.055,-.005,.14],.02,.014,.006)}},
   (x,y,z,nx,ny,nz,b,c)=>{const m=(q,a)=>{if(a>0)for(let i=0;i<3;i++)c[i]=mix(c[i],q[i],Math.min(1,a))};if(b==='body'){m(h,sst(.25,.7,nz)*.85);m(d,sst(.25,.7,nz)*sst(.6,.8,.5+.5*Math.sin(y*85+Math.sin(x*60)*1.6))*.75)}if(b==='head'){const r=Math.hypot(Math.abs(x)-.064,y-.42);m(d,sst(.012,.004,Math.abs(r-.075))*sst(.05,.09,z)*.8);m(d,sst(.02,0,Math.abs(x))*sst(.44,.5,y)*.6);if(z<.06)m(d,sst(.62,.74,HUND.rausch(x*36,y*36,z*36))*.6)}return 0},.0115,
   E=>{for(const[s,n]of[[1,'L'],[-1,'R']]){const q=E.auge('head',[s*.062,.425,0],[s*.1,.02,1],.036,'#6b3a12');E.B['lid'+n].position.set(q[0],q[1]-.38,q[2]-.01);const g=new THREE.SphereGeometry(.049,16,9,0,TAU,0,PI*.54);g.rotateX(1.25);g.translate(...q);E.fest(g,'lid'+n,'#d9bf95')}const k=new THREE.ConeGeometry(.02,.055,8);k.rotateX(PI*.82);k.translate(0,.385,.152);E.fest(k,'head','#e0a93c')},(x,y,z)=>.0035*(HUND.rausch(x*50,y*26,z*50)-.45));return Object.assign(T,{s:1.28,wach:0,dr:0,drT:2})}

 // BUNTSPECHT am Stamm (Blick zum Stamm = +z)
 function spechtBauen(){const sw=lin('#26232a'),ws=lin('#fbf5ea'),ro=lin('#d8352a');const defs=[['body',null,[0,0,0]],['head','body',[0,.19,.01]],['tail','body',[0,-.14,0]],['flL','body',[.07,.09,-.02]],['flR','body',[-.07,.09,-.02]]];
  return Object.assign(mach(defs,G=>{G.e('body',sw,[0,.02,0],[.078,.155,.075],.035);G.e('head',sw,[0,.235,.02],[.066,.062,.07],.03);G.c('tail',sw,[0,-.12,0],[0,-.27,.075],.04,.02,.02,1.1);for(const[s,n]of[[1,'L'],[-1,'R']]){G.e('fl'+n,sw,[s*.075,0,-.02],[.028,.15,.065],.012);G.c('body',lin('#7a7268'),[s*.035,-.05,.05],[s*.04,-.04,.11],.012,.01,.006)}},
   (x,y,z,nx,ny,nz,b,c)=>{const m=(q,a)=>{if(a>0)for(let i=0;i<3;i++)c[i]=mix(c[i],q[i],Math.min(1,a))},ax=Math.abs(x);if(b==='body'){m(ws,sst(.1,.6,nz)*.95);m(ro,sst(-.06,-.1,y)*sst(-.2,.3,nz))}if(b==='head'){m(ws,sst(.03,.05,ax)*sst(.25,.225,y));m(ro,sst(.02,-.03,z)*sst(.215,.235,y));m(ws,sst(.05,.08,z)*sst(.235,.21,y))}if(/^fl/.test(b)){m(ws,sst(.55,.75,.5+.5*Math.sin(y*95))*sst(.0,-.05,y));m(ws,sst(.035,.0,Math.abs(y-.07))*sst(-.05,-.01,z)*.95)}return 0},.0095,
   E=>{for(const s of[-1,1])E.auge('head',[0,.245,.03],[s*.9,.1,.35],.0145,'#5a1e14');const k=new THREE.ConeGeometry(.017,.11,8);k.rotateX(PI/2);k.translate(0,.232,.135);E.fest(k,'head','#4a4440')}),{s:1.5})}

 // IGEL: nur abends und nachts, im Winter schläft er
 function igelBauen(){const f=lin('#c9a17a'),d=lin('#5b4636');const defs=[['body',null,[0,.12,-.03]],['head','body',[0,.12,.13]]];for(const[s,n]of[[1,'L'],[-1,'R']])defs.push(['legF'+n,'body',[s*.07,.07,.08]],['legB'+n,'body',[s*.075,.07,-.1]]);
  return Object.assign(mach(defs,G=>{G.e('body',d,[0,.14,-.04],[.145,.135,.18],.03);G.e('head',f,[0,.12,.13],[.078,.075,.08],.03);G.c('head',f,[0,.11,.17],[0,.1,.265],.045,.017,.025);for(const[s,n]of[[1,'L'],[-1,'R']]){G.e('head',f,[s*.06,.17,.12],[.026,.028,.014],.01);G.c('legF'+n,f,[s*.07,.07,.08],[s*.075,.02,.11],.026,.022,.015);G.c('legB'+n,f,[s*.075,.07,-.1],[s*.08,.02,-.07],.026,.022,.015)}},null,.0115,
   E=>{for(const s of[-1,1])E.auge('head',[0,.13,.13],[s*.6,.2,.75],.017,'#1c110c');E.fest(E.kug(.019,0,.103,.278),'head','#1a1211');const M=new THREE.Matrix4(),q=new THREE.Quaternion(),L=[];for(let i=0;i<230;i++){const u=1-(i+.5)/230*1.32,a=i*2.39996,r=Math.sqrt(Math.max(0,1-u*u)),n=new THREE.Vector3(Math.cos(a)*r,u,Math.sin(a)*r);if(n.z>.62&&n.y<.5)continue;const p=new THREE.Vector3(n.x*.142,.14+n.y*.132,-.04+n.z*.175),w=n.clone();w.z-=.55;w.normalize();const g=new THREE.ConeGeometry(.0095,.085,4,1,true);g.applyMatrix4(M.compose(p.addScaledVector(w,.032),q.setFromUnitVectors(oben(),w),new THREE.Vector3(1,1,1)));L.push(g)}const g=mergeGeometries(L);E.fest(g,'body','#6b5341',(x,y,z)=>{const e=Math.hypot(x/.142,(y-.14)/.132,(z+.04)/.175);return mi3(lin('#4b382c'),lin('#efdcb8'),sst(1.12,1.5,e))})}),{s:1.55,st:'lauf',t:0,dau:6,rund:0,x:226,z:23,yaw:2,tx:226,tz:23})}

 // FROSCH am Waldsee
 function froschBauen(){const f=lin('#6fae3c'),h=lin('#eef0b8'),d=lin('#3f7426');const defs=[['body',null,[0,.05,0]],['kehl','body',[0,.075,.1]]];for(const[s,n]of[[1,'L'],[-1,'R']])defs.push(['leg'+n,'body',[s*.08,.06,-.07]],['armo'+n,'body',[s*.06,.06,.07]]);
  return Object.assign(mach(defs,G=>{G.c('body',f,[0,.07,-.07],[0,.1,.06],.075,.075,.04,1.15);G.e('body',f,[0,.115,.085],[.09,.05,.068],.03);G.e('kehl',h,[0,.08,.1],[.066,.035,.05],.02);for(const[s,n]of[[1,'L'],[-1,'R']]){G.e('body',f,[s*.055,.16,.08],[.032,.032,.032],.015);G.c('leg'+n,f,[s*.075,.06,-.08],[s*.14,.085,.0],.04,.028,.02);G.c('leg'+n,f,[s*.14,.08,0],[s*.13,.02,-.09],.025,.018,.012);G.c('leg'+n,f,[s*.13,.018,-.09],[s*.17,.014,.01],.017,.012,.01);G.c('armo'+n,f,[s*.065,.07,.07],[s*.085,.016,.12],.022,.015,.012)}},
   (x,y,z,nx,ny,nz,b,c)=>{const a=sst(-.1,-.6,ny);for(let i=0;i<3;i++)c[i]=mix(c[i],h[i],a);const n=sst(.68,.76,HUND.rausch(x*30+3,y*30,z*30))*sst(0,.4,ny);for(let i=0;i<3;i++)c[i]=mix(c[i],d[i],n*.8);return 0},.0098,
   E=>{for(const s of[-1,1])E.auge('body',[s*.055,.16,.08],[s*.55,.3,.75],.0215,'#e0b02a')}),{s:1.5,st:'sitz',t:rr(0,5),dau:rr(5,12)})}

 /* ---------- ABLAUF ---------- */
 const TI={},LAUTT={};let bauT=0,uhr=0,LS=null,LIB=null,AME=null,RING=null;
 const ton=(n,alle=0)=>{if(performance.now()-(LAUTT[n]||0)<alle*1000)return;LAUTT[n]=performance.now();if(typeof LIFE!=='undefined')LIFE.play(n)};
 const sichtbar=(x,z,r=26)=>{const c=K.W._dbg.CAM;return Math.hypot(x-c.cx,z-c.cz)<r};
 const wegFrei=(x,z,u,v,r=.45)=>{const l=Math.hypot(u-x,v-z),n=Math.max(1,Math.ceil(l/.5));for(let i=1;i<=n;i++){const a=mix(x,u,i/n),b=mix(z,v,i/n);if(K.W.isBlocked('wald',a,b)||K.W.isBlocked('wald',a+r,b)||K.W.isBlocked('wald',a-r,b))return false}return true};
 // Kleine Tiere setzen sich nicht mitten in Farn oder Heidelbeeren
 const offen=(x,z)=>!['farn','heidel'].some(k=>D.unter[k].some(p=>Math.abs(p.x-x)<1.05&&p.z-z<1.7&&p.z-z>-.8));
 const winkel=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
 const BAUPLAN=[['reh',()=>{const T=rehBauen('ricke');T.x=208.4;T.z=9.4;T.yaw=.9;T.hz=0;return T},.16,.42],['kitz',()=>{const T=rehBauen('kitz');T.x=210;T.z=10.4;T.yaw=2.2;T.hz=0;return T},.11,.28],['bock',()=>{const T=rehBauen('bock');T.x=226.2;T.z=-5.2;T.yaw=-.6;T.hz=1;return T},.17,.44],
  ['hoernchen',()=>hoernchenBauen(),.24,.24],['hase',()=>{const T=haseBauen();T.x=219;T.z=17;T.yaw=1;return T},.24,.32],['fuchs',()=>fuchsBauen(),0,0],['eule',()=>eulenBauen(),0,0],['specht',()=>spechtBauen(),0,0],['igel',()=>igelBauen(),.26,.32],['frosch0',()=>froschBauen(),0,0],['frosch1',()=>froschBauen(),0,0],['frosch2',()=>froschBauen(),0,0]];
 const HIT={reh:[.62,.75],kitz:[.5,.62],bock:[.62,.75],hoernchen:[.3,.3],hase:[.32,.25],fuchs:[.3,.42],eule:[.28,.28],specht:[.3,.05],igel:[.26,.15],frosch0:[.2,.1],frosch1:[.2,.1],frosch2:[.2,.1]};
 function lebenBauen(){const[n,f,rx,rz]=BAUPLAN[bauT++],T=f(),h=HIT[n];T.grp.scale.setScalar(T.s);if(rx)schatten(T,rx*T.s,rz*T.s);stehlen(T,n,h[0],h[1]);T.grp.name='tier-'+n;TI[n]=T;if(n==='eule')stelleHin(T,EI.x-.06,1.86,EI.z+.66,0);if(n==='hoernchen')hSetz(T);if(n==='specht')sSetz(T);if(n.startsWith('frosch'))fSetz(T,+n[6]);
  if(bauT===BAUPLAN.length)kleines()}
 // Lichtstrahlen, Libellen, Ameisen, Wasserringe
 function kleines(){const c=document.createElement('canvas');c.width=64;c.height=128;const g=c.getContext('2d'),I=g.createImageData(64,128);for(let y=0;y<128;y++)for(let x=0;x<64;x++){const u=x/63*2-1,v=y/127,a=Math.pow(Math.max(0,1-u*u),2)*(.8+.2*Math.sin(u*5+1))*sst(0,.25,v)*sst(1,.55,v),i=(y*64+x)*4;I.data[i]=255;I.data[i+1]=238;I.data[i+2]=190;I.data[i+3]=a*255}g.putImageData(I,0,0);
  LS=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,fog:false}),STRAHL.length*2);LS.frustumCulled=false;LS.name='waldlicht';LS.renderOrder=6;D.grp.add(LS);
  const M=K.W.mats,b=new K.Bd(false);b.cylC(.022,.03,.42,C.wh,0,0,-.12,PI/2,0,0,7,lin('#1f8fb5'));b.orb(.05,C.wh,0,0,.12,1,1,1.1,lin('#1b6f94'),8);for(const s of[-1,1])b.orb(.026,C.wh,s*.03,.02,.16,1,1,1,lin('#27333a'),6);const f=new THREE.PlaneGeometry(.36,.085);f.rotateX(-PI/2);f.translate(.18,0,0);
  LIB=[];for(let i=0;i<4;i++){const G=new THREE.Group();G.add(new THREE.Mesh(i?LIB[0].k:b.geo(),M.base));const F=[];for(const q of[[1,.06],[-1,.06],[1,-.05],[-1,-.05]]){const w=new THREE.Mesh(f,LIB.fm||(LIB.fm=new THREE.MeshBasicMaterial({color:0xe4f6ff,transparent:true,opacity:.55,side:THREE.DoubleSide,depthWrite:false})));w.position.set(0,.03,q[1]);w.scale.x=q[0];G.add(w);F.push(w)}G.scale.setScalar(1.25);D.grp.add(G);LIB.push({g:G,k:G.children[0].geometry,F,x:208,z:-22,y:.9,tx:208,tz:-24,ty:1,t:0,h:0,ph:i*1.7})}
  AME=new THREE.InstancedMesh(new THREE.SphereGeometry(.035,6,4).scale(.75,.7,1.5),new THREE.MeshLambertMaterial({color:0x4a2016}),46);AME.frustumCulled=false;AME.name='ameisen';D.grp.add(AME);
  RING=[];for(let i=0;i<4;i++){const m=new THREE.Mesh(new THREE.RingGeometry(.86,1,28).rotateX(-PI/2),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0,depthWrite:false}));m.visible=false;D.grp.add(m);RING.push({m,t:9})}}
 const _m=new THREE.Matrix4(),_q=new THREE.Quaternion(),_e=new THREE.Euler(),_p=new THREE.Vector3(),_s=new THREE.Vector3();
 const ringAn=(x,z)=>{const r=RING&&RING.find(r=>r.t>1.4);if(r){r.t=0;r.m.position.set(x,-.04,z);r.m.visible=true}};

 // Tiere laufen dorthin, wohin sie schauen: erst drehen, dann los. Sonst gleiten sie seitwärts
 const gerade=(T,dx,dz,min)=>{const c=Math.cos(winkel(T.yaw,Math.atan2(dx,dz)));return Math.max(min,c>0?c*c:0)};
 // JAHRESZEITEN DER TIERE: Winterfell, Kitz wächst und verliert seine Punkte, der Bock trägt im Winter kein Gehörn
 let JZ='fruehling',jzDa={};
 function fell(T,n){const a=T.m.geometry.attributes.color,c0=T.c0||(T.c0=a.array.slice()),p=T.m.geometry.attributes.position,N=T.m.geometry.attributes.normal,w=JZ==='winter',reh=T.kitz!==undefined,gr=w?(reh?.8:n==='hoernchen'?.38:n==='hase'?.28:0):0,he=w?(reh?.86:n==='hoernchen'?.82:1):1,ohne=T.kitz&&(w||JZ==='herbst'),kf=lin('#a27550');
  for(let i=0;i<p.count;i++){let r=c0[i*3],g=c0[i*3+1],b=c0[i*3+2];if(ohne&&g>kf[1]*1.12&&p.getY(i)>.7&&p.getY(i)<1.02&&p.getZ(i)>-.34&&N.getY(i)>-.45){r=kf[0];g=kf[1];b=kf[2]}if(gr&&g<.5){const l=.3*r+.55*g+.15*b;r=mix(r,l*1.12,gr)*he;g=mix(g,l*.98,gr)*he;b=mix(b,l*.86,gr)*he}a.array[i*3]=r;a.array[i*3+1]=g;a.array[i*3+2]=b}a.needsUpdate=true;
  if(T.gw){const g=T.m.geometry;g.setDrawRange(0,w?g.index.count-T.gw:Infinity)}
  if(T.kitz)T.s={fruehling:.8,sommer:.94,herbst:1.1,winter:1.22}[JZ];
  if(n==='bock'){const h=w?0:1;if(T.hz!==h){T.hz=h;T.st='grasen';T.t=0;T.x=w?211.6:226.2;T.z=w?7.2:-5.2}}}
 // Futterkrippe im Winter: Plätze davor und dahinter (Blick zum Heu)
 // Kürzester freier Weg: direkt oder über einen Punkt neben der Krippe. Liefert das nächste Ziel oder null
 const ueber=(T,x,z)=>{if(wegFrei(T.x,T.z,x,z,.2))return[x,z];for(const[a,b]of[[3.1,2.3],[3,-.6],[2.6,-2.6]]){const u=KR.x+a,v=KR.z+b;if(wegFrei(T.x,T.z,u,v,.2)&&wegFrei(u,v,x,z,.2))return[u,v]}return null};
 const FRESS=[[-.55,1.7,PI],[.6,1.7,PI],[-.5,-1.7,0],[.6,-1.7,0]];
 /* SCHEU UND VERTRAUEN: Erst schauen die Tiere hoch, dann gehen sie ein paar Schritte weg. Richtig flüchten sie nur,
    wenn jemand rennt, der Hund dabei ist oder man ihnen fast auf die Füße tritt. Ruhige Besuche schaffen Vertrauen, Aufscheuchen kostet etwas davon. */
 const SU={v:null,lauf:0,x:0,z:0,hund:null,sp:0,s:0};
 const BODEN=()=>GAME.kitzDa&&GAME.kitzDa()?.6:0;   // wer das Rehkitz gestreichelt hat, fängt nie wieder bei null an
 const vertrauen=()=>Math.max(BODEN(),SU.v===null?(SU.v=cl(+GAME.waldV()||0,0,1)):SU.v);
 const vSetz=v=>{SU.v=cl(v,BODEN(),1);GAME.waldV(+SU.v.toFixed(3))};
 function scheuTakt(dt,av){// rennt die Figur (länger als eine gute Sekunde am Stück unterwegs)? Ist der Hund mit im Wald? War es ruhig?
  const q=Math.hypot(av[0]-SU.x,av[1]-SU.z);SU.x=av[0];SU.z=av[1];const v=q<3&&dt>0?q/dt:0;SU.s=v>2.6?SU.s+dt:Math.max(0,SU.s-dt*2.5);SU.lauf=SU.s>1.15;
  const h=CHARS.dog;SU.hund=h&&h.grp.visible&&h.m.area==='wald'?[h.m.x,h.m.z]:null;
  let nah=0;for(const n of['reh','bock','hase','kitz'])if(TI[n]&&Math.hypot(TI[n].x-av[0],TI[n].z-av[1])<11)nah=1;if(nah&&!SU.lauf)SU.v=cl(vertrauen()+dt/260,0,1);SU.sp-=dt;if(SU.sp<0){SU.sp=5;vSetz(vertrauen())}}
 // Abstände in Metern: a = hochschauen, b = ein paar Schritte weg, c = flüchten
 function scheu(x,z,av,k=1){let d=Math.hypot(av[0]-x,av[1]-z),p=av;const V=vertrauen();let c=mix(2.1,1.05,V);if(SU.lauf)c=mix(5.6,3.2,V);if(SU.hund){const e=Math.hypot(SU.hund[0]-x,SU.hund[1]-z);if(e<d+1.5){c=mix(6.4,3.8,V);if(e<d){d=e;p=SU.hund}}}
  return{d,p,a:Math.max(mix(8.4,5,V)*k,c*k),b:mix(4.8,2.2,V)*k,c:c*k,V}}
 // Eichhörnchen, Fuchs, Specht und Frosch: gleiche Regel, nur mit einem Abstand
 const nahe=r=>r*(SU.lauf||SU.hund?1.3:mix(.9,.45,vertrauen()));
 const weggelaufen=()=>vSetz(vertrauen()-.04);
 // Rehe: grasen, schauen, gehen, bei Annäherung in Sprüngen davon
 function rehLauf(T,dt,av){const d=Math.hypot(av[0]-T.x,av[1]-T.z);T.t+=dt;const flucht=()=>{T.fr=T.nach=null;let best=null,bs=-1;for(let i=0;i<46;i++){const h=HEIM[i%2],a=rr(0,TAU),q=Math.sqrt(Math.random())*h[2]*.85,x=h[0]+Math.cos(a)*q,z=h[1]+Math.sin(a)*q,e=Math.hypot(x-av[0],z-av[1]),w=Math.abs(winkel(Math.atan2(av[0]-T.x,av[1]-T.z),Math.atan2(x-T.x,z-T.z)));if(e<6.5||w<.7||Math.hypot(x-KR.x,z-KR.z)<2.9||!wegFrei(T.x,T.z,x,z))continue;if(e+w*2>bs){bs=e+w*2;best=[x,z,i%2]}}if(best){T.tx=best[0];T.tz=best[1];T.hz=best[2];T.st='flieh';T.t=0;T.ph=0;return true}return false};
  {const A=scheu(T.x,T.z,av);T.sch_a=A.a;av=A.p;
   if(T.st!=='flieh'&&(A.d<A.c||T.schreck)){T.schreck=0;if(flucht())weggelaufen();else if(T.st!=='schau'){T.st='schau';T.t=0;T.dau=1.2}}
   else if(A.d<A.b&&(T.st==='schau'&&T.t>.75||T.st==='fressen'&&T.t>1.2)){// ein paar Schritte von der Figur weg, nicht hastig
    const w=Math.atan2(T.x-av[0],T.z-av[1]);for(let i=0;i<16;i++){const a=w+rr(-1,1)*(.3+i*.08),q=rr(2.4,3.8),x=T.x+Math.sin(a)*q,z=T.z+Math.cos(a)*q;if(!wegFrei(T.x,T.z,x,z)||Math.hypot(x-KR.x,z-KR.z)<2.9||Object.values(TI).some(o=>o!==T&&o.kitz!==undefined&&Math.hypot(o.x-x,o.z-z)<1.2))continue;T.tx=x;T.tz=z;T.fr=T.nach=null;T.st='geh';T.t=0;T.weg=1;break}}
   else if(T.st==='grasen'&&A.d<A.a&&uhr>(T.duld||0)){T.st='schau';T.t=0;T.dau=mix(5,1.8,A.V)}
   else if(T.st==='schau'&&A.d<A.a&&A.d>=A.b&&T.t>T.dau){T.duld=uhr+rr(5,9)+8*A.V;T.st='grasen';T.t=0;T.dau=rr(6,13)}}
  if(T.st==='grasen'&&T.t>T.dau){T.st='schau';T.t=0;T.dau=d<7?1.5:rr(1.6,3.6)}
  else if(T.st==='fressen'&&T.t>T.dau){T.fr=null;T.st='schau';T.t=0;T.dau=rr(1.5,3)}
  else if(T.st==='schau'&&T.t>T.dau&&d>T.sch_a){if(JZ==='winter'&&T.hz===0&&Math.random()<.7){for(const i of[0,1,2,3].sort(()=>Math.random()-.5)){const[a,b,y]=FRESS[i],x=KR.x+a,z=KR.z+b,ok=ueber(T,x,z);if(ok&&!Object.values(TI).some(o=>o!==T&&o.kitz!==undefined&&Math.hypot((o.fr!=null?o.zu[0]:o.x)-x,(o.fr!=null?o.zu[1]:o.z)-z)<.9)){[T.tx,T.tz]=ok;T.nach=ok[0]===x?null:[x,z];T.zu=[x,z];T.fr=y;T.st='geh';T.t=0;break}}}if(T.st==='schau'&&Math.random()<.5){for(let i=0;i<14;i++){const h=HEIM[T.hz],mu=T.kitz&&TI.reh&&TI.reh.hz===T.hz?TI.reh:null,a=rr(0,TAU),x=mu?mu.x+Math.cos(a)*1.7:h[0]+Math.cos(a)*rr(.5,h[2]*.8),z=mu?mu.z+Math.sin(a)*1.7:h[1]+Math.sin(a)*rr(.5,h[2]*.8);if(wegFrei(T.x,T.z,x,z)&&Math.hypot(x-KR.x,z-KR.z)>2.9&&Math.hypot(x-T.x,z-T.z)>1&&!Object.values(TI).some(o=>o!==T&&o.kitz!==undefined&&Math.hypot(o.x-x,o.z-z)<1.3)){T.tx=x;T.tz=z;T.st='geh';T.t=0;break}}if(T.st==='schau'&&Math.hypot(T.x-KR.x,T.z-KR.z)<2.9){const h=HEIM[0],ok=ueber(T,h[0],h[1]);if(ok){[T.tx,T.tz]=ok;T.nach=ok[0]===h[0]?null:[h[0],h[1]];T.st='geh'}}if(T.st==='schau')T.st='grasen'}else if(T.st==='schau')T.st='grasen';T.t=0;T.dau=rr(6,13)}
  if(T.kitz&&TI.reh&&TI.reh.hz!==T.hz&&T.st!=='flieh'&&T.t>.5&&wegFrei(T.x,T.z,TI.reh.tx??TI.reh.x,TI.reh.tz??TI.reh.z)){T.tx=(TI.reh.tx??TI.reh.x)+.9;T.tz=(TI.reh.tz??TI.reh.z)+.7;T.hz=TI.reh.hz;T.st='flieh';T.t=0}
  const Z={},O={};let y=0;const rueck=()=>{T.v=0;T.t=0;T.weg=0;if(T.st==='geh'&&T.fr!=null){T.st='fressen';T.dau=rr(9,18)}else{T.st='schau';T.dau=rr(1,2.4)}};
  if(T.st==='geh'||T.st==='flieh'){const fl=T.st==='flieh',dx=T.tx-T.x,dz=T.tz-T.z,l=Math.hypot(dx,dz),vm=fl?(T.kitz?6.3:7.2):T.weg?1.75:T.kitz?1.35:1.25,al=gerade(T,dx,dz,fl?.35:0);T.v+=((l<.8&&!fl?.5:vm)-T.v)*Math.min(1,dt*(fl?6:3));T.yaw+=winkel(T.yaw,Math.atan2(dx,dz))*Math.min(1,dt*(fl?9:3.4));const st=Math.min(l,T.v*dt*al);if(l>.01){T.x+=dx/l*st;T.z+=dz/l*st}if(l<(T.nach?.5:.12)){if(T.nach&&!fl){[T.tx,T.tz]=T.nach;T.nach=null}else rueck()}
   if(fl){T.ph+=dt*2.05;const u=T.ph%1,h=Math.sin(Math.min(1,u/.72)*PI);y=u<.72?h*.52:0;const p=u<.72?Math.cos(u/.72*PI):-1+2*sst(.72,1,u);Z.body=[-.26*p*.9,0,0];Z.hals=[.12+.18*p,0,0];Z.head=[-.1,0,0];Z.tail=[-1.5,0,0];const s=u<.72?h:0;for(const n of['L','R']){const q=n==='L'?.08:-.08;Z['legF'+n]=[-.85*p-.25*s+q,0,0];Z['lowF'+n]=[1.25*s*(p<0?.5:1),0,0];Z['legB'+n]=[.95*p+q,0,0];Z['lowB'+n]=[-.55*s*(p>0?.3:1),0,0]}for(const n of['L','R'])Z['ear'+n]=[-.5,0,0]}
   else{T.ph+=dt*Math.max(.35,T.v*al)*(T.kitz?.85:.56);const g=(n,o)=>{const u=((T.ph+o)%1)*TAU;return[Math.sin(u)*.42,Math.max(0,Math.cos(u))]};for(const[n,o]of[['BL',0],['FL',.22],['BR',.5],['FR',.72]]){const[a,h]=g(n,o);Z['leg'+n]=[a,0,0];Z['low'+n]=[n[0]==='F'?h*.75:-h*.5,0,0];if(n[0]==='B')Z['leg'+n][0]+=h*.15}Z.hals=[.22+.05*Math.sin(T.ph*TAU*2),0,0];Z.head=[-.12,0,0];Z._y=.012*Math.sin(T.ph*TAU*2)}}
  else if(T.st==='fressen'){T.yaw+=winkel(T.yaw,T.fr)*Math.min(1,dt*3);const k=Math.sin(uhr*.55+T.s*9)>-.5;Z.hals=[k?(T.kitz?.35:.95):.25,.12*Math.sin(uhr*.4+T.s*7),0];Z.head=[k?-.45:-.1,k?0:.4*Math.sin(uhr*.7),0];Z.legFL=[-.14,0,0];Z.legBR=[-.12,0,0];O.head=[.05*Math.sin(uhr*8+T.s*7),.04*Math.sin(uhr*3.9),0]}
  else if(T.st==='grasen'){Z._y=-.035;Z.body=[.13,0,0];Z.chest=[.12,0,0];Z.hals=[1.62,.18*Math.sin(uhr*.32+T.s*9),0];Z.head=[-.62,0,0];Z.legFL=[-.5,0,0];Z.legFR=[.12,0,0];Z.lowFL=[.1,0,0];Z.legBL=[-.02,0,0];Z.legBR=[-.24,0,0];Z.lowBL=[-.06,0,0];O.head=[.05*Math.sin(uhr*9+T.s*7)*(Math.sin(uhr*1.1+T.s)>-.4?1:0),.05*Math.sin(uhr*4.4),0]}
  else{const w=d<T.sch_a+1?cl(winkel(T.yaw,Math.atan2(av[0]-T.x,av[1]-T.z)),-1.25,1.25):.6*Math.sin(uhr*.8+T.s*5);Z.hals=[-.06,w*.55,0];Z.head=[.02,w*.45,0];O.head=[Math.sin(uhr*7)*.012,0,0]}
  // Ohren und Schwänzchen zucken
  T.ohrT-=dt;if(T.ohrT<0){T.ohrT=rr(1.2,4);T.ohr=[Math.random()<.5?'L':'R',uhr]}if(T.ohr&&uhr-T.ohr[1]<.4)O['ear'+T.ohr[0]]=[0,.7*Math.sin((uhr-T.ohr[1])*31),0];if(T.st!=='flieh')O.tail=[0,.5*Math.sin(uhr*17)*sst(.6,.9,Math.sin(uhr*.9+T.s*4)),0];O._y=.004*Math.sin(uhr*2.1+T.s);
  haltung(T,Z,T.st==='flieh'?22:T.st==='geh'?14:5,dt,O);stelleHin(T,T.x,y,T.z,T.yaw,T.s)}

 // Eichhörnchen: sucht am Boden, knabbert, hüpft zum Stamm, klettert hoch, verschwindet in der Krone, kommt woanders wieder herunter
 function hBaeume(){if(D.hB)return D.hB;const L=[];for(const k of['fichte','kiefer','eiche','birke'])for(const p of D.trees[k])if(p.s>.8&&p.x>202&&p.x<238&&p.z>-22&&p.z<30&&K.pathDist('wald',p.x,p.z)<8){const n=[...D.trees.fichte,...D.trees.eiche,...D.trees.birke,...D.trees.kiefer].filter(q=>q!==p&&q.s>.6&&Math.abs(q.x-p.x)<1.6&&q.z>p.z&&q.z-p.z<4).length;if(!n&&wegFrei(p.x,p.z+.9,p.x+.3,p.z+1.8,.1))L.push(p)}return D.hB=L.length?L:[D.trees.fichte[0]]}
 const stamm=p=>.29*p.s,RC=new THREE.Raycaster(),HOEH=[.15,.7,1.3,1.9,2.5,3.1,3.7];
 function rinde(p,a,h){const k='r'+Math.round(a*7);p.rd=p.rd||{};let L=p.rd[k];if(!L){const T=D.stM||(D.stM=(()=>{const q=[];D.grp.traverse(m=>{if(m.isInstancedMesh&&/^wald-(fichte|kiefer|eiche|birke)/.test(m.name))q.push(m)});return q})()),w=Math.round(a*7)/7,sx=Math.sin(w),sz=Math.cos(w);let vor=stamm(p);
   L=p.rd[k]=HOEH.map(y=>{RC.set(_p.set(p.x+sx*1.3,y,p.z+sz*1.3),_s.set(-sx,0,-sz));RC.far=1.7;let b=null;for(const m of T)for(const q of RC.intersectObject(m,false)){const d=1.3-q.distance;if(d>.05&&d<vor*1.35+.06&&(b==null||d<b))b=d}return vor=b??vor*.93})}
  const i=HOEH.findIndex(y=>y>h);if(i<=0)return i?L[L.length-1]:L[0];return mix(L[i-1],L[i],(h-HOEH[i-1])/(HOEH[i]-HOEH[i-1]))}
 function hSetz(T){const B=hBaeume(),p=B[Math.floor(Math.random()*B.length)];T.b=p;T.st='runter';T.t=0;T.a=rr(-.5,.5);T.h=3.3;T.yaw=T.a}
 function hoernLauf(T,dt,av){T.t+=dt;const Z={},O={},p=T.b,R=T.st==='weg'?.3:rinde(p,T.a,T.st==='boden'?.15:T.h)+.03,d=Math.hypot(av[0]-T.x,av[1]-T.z)||9;let y=0,s=T.s,kl=0;
  const lang=()=>{Z.body=[1.15,0,0];Z.chest=[.1,0,0];Z.head=[-1.1,0,0];Z.tail=[-.95,0,0];Z.tail2=[.32,0,0];Z.tail3=[-.3,0,0];Z._y=-.02};
  if(T.st==='runter'||T.st==='hoch'){kl=T.st==='hoch'?1:-1;const takt=(uhr*3.4)%1,v=(T.angst?3.4:1.35)*(takt<.62?1.5:.12);T.h+=kl*v*dt;T.x=p.x+Math.sin(T.a)*R;T.z=p.z+Math.cos(T.a)*R;y=T.h;s*=sst(3.5,2.9,T.h);lang();Z.body=[1.48,0,0];Z.chest=[-.06,0,0];Z.tail=[-1.3,0,0];Z.head=[kl>0?-.9:-1.05,.3*Math.sin(uhr*2.3),0];const f=Math.sin(takt*TAU);for(const n of['L','R']){const q=n==='L'?1:-1;Z['armo'+n]=[-.5+f*.7*q,0,q*.5];Z['leg'+n]=[-.7-f*.6*q,0,q*.35]}O.tail=[.12*Math.sin(uhr*7),.2*Math.sin(uhr*4),0];
   if(kl<0&&T.h<.18){T.st='boden';T.t=0;T.yaw=T.a;T.n=2+Math.floor(rr(0,3));T.akt='schau';T.dau=1.2;T.x=p.x+Math.sin(T.a)*(R+.18);T.z=p.z+Math.cos(T.a)*(R+.18)}if(kl>0&&T.h>3.45){T.st='weg';T.t=0;T.dau=JZ==='winter'?rr(14,30):JZ==='herbst'?rr(1.5,4):rr(3,8)}}
  else if(T.st==='weg'){T.grp.visible=false;if(T.sch)T.sch.visible=false;T.x=0;if(T.t>T.dau&&!(K.ENV.night>.6)){T.grp.visible=true;T.angst=0;hSetz(T)}return}
  else{if(!T.angst&&d<nahe(2.6)||T.schreck){T.schreck=0;T.angst=1;T.akt='huepf';T.tx=p.x+Math.sin(T.a)*(R+.15);T.tz=p.z+Math.cos(T.a)*(R+.15);T.heim=1}
   if(T.akt==='huepf'){const dx=T.tx-T.x,dz=T.tz-T.z,l=Math.hypot(dx,dz),v=T.angst?3.6:1.9;T.yaw+=winkel(T.yaw,Math.atan2(dx,dz))*Math.min(1,dt*13);const u=(uhr*3.3)%1,b=u<.7;if(b&&l>.01){const q=Math.min(l,v*1.35*dt*gerade(T,dx,dz,.25));T.x+=dx/l*q;T.z+=dz/l*q}y=b?Math.sin(u/.7*PI)*.2:0;lang();const g=b?Math.cos(u/.7*PI):-1;Z.body=[1.1-.3*g,0,0];for(const n of['L','R']){Z['armo'+n]=[-.9*g-.3,0,0];Z['leg'+n]=[.7*g-.6,0,0]}O.tail=[.18*g,0,0];
    if(l<.08){if(T.heim){T.heim=0;T.st='hoch';T.t=0;T.h=.15}else{T.akt=JZ==='herbst'&&Math.random()<.6?'graben':Math.random()<.6?'knabber':'schau';T.t=0;T.dau=T.akt==='graben'?3.2:T.akt==='knabber'?rr(4,7):rr(1.5,3)}}}
   else{Z.tail=[1.2,0,0];Z.tail2=[.42,0,0];Z.tail3=[-1.15,0,0];if(T.akt==='graben'){const g=T.t<2.3,w=Math.sin(uhr*(g?24:9));lang();Z.body=[1.38,0,0];Z.head=[-.35,0,0];Z.tail=[-.7,0,0];Z.tail2=[.5,0,0];O.armoL=[-1.15+.5*w*(g?1:.4),0,.1];O.armoR=[-1.15-.5*w*(g?1:.4),0,-.1];O.body=[.03*w,0,0];if(g&&Math.random()<dt*7)CHARS.staub(T.x+Math.sin(T.yaw)*.2,T.z+Math.cos(T.yaw)*.2,.06,1,'erde',.05)}else if(T.akt==='knabber'){Z.armoL=[0,-.62,0];Z.armoR=[0,.62,0];Z.head=[.16,0,0];Z.chest=[.1,0,0];O.head=[.035*Math.sin(uhr*26),0,0];O.armoL=[.05*Math.sin(uhr*26),0,0];O.armoR=[.05*Math.sin(uhr*26+1),0,0]}else{Z.head=[-.08,.7*Math.sin(uhr*1.7),0];Z.armoL=[.25,0,0];Z.armoR=[.25,0,0]}O.tail2=[.1*Math.sin(uhr*2.4),0,0];O.tail3=[.22*Math.sin(uhr*2.4-.7),0,0];
    if(T.t>T.dau){if(--T.n<0||K.ENV.night>.6){T.heim=1;T.akt='huepf';T.tx=p.x+Math.sin(T.a)*(R+.15);T.tz=p.z+Math.cos(T.a)*(R+.15)}else for(let i=0;i<9;i++){const a=T.a+rr(-1,1),q=R+rr(.7,2.3),x=p.x+Math.sin(a)*q,z=p.z+Math.cos(a)*q;if(offen(x,z)&&wegFrei(T.x+(x-T.x)*.4,T.z+(z-T.z)*.4,x,z,.15)){T.tx=x;T.tz=z;T.akt='huepf';break}}T.t=0}}}
  haltung(T,Z,kl?16:T.akt==='huepf'?20:8,dt,O);stelleHin(T,T.x,y,T.z,kl?T.a+(kl>0?PI:0):T.yaw,s);T.grp.rotation.x=0;if(kl){T.grp.rotation.x=kl>0?-PI/2:PI/2;if(T.sch)T.sch.visible=false}}

 // Hase: hoppelt, macht Männchen, flitzt weg
 function haseLauf(T,dt,av){T.t+=dt;const d=Math.hypot(av[0]-T.x,av[1]-T.z),Z={},O={};let y=0;const ziel=(fl)=>{for(let i=0;i<24;i++){const a=rr(0,TAU),q=fl?rr(6,10):rr(1.2,4),x=T.x+Math.cos(a)*q,z=T.z+Math.sin(a)*q;if(x<203||x>238||z<-20||z>30||K.pathDist('wald',x,z)<.6&&!fl||Math.hypot(x-av[0],z-av[1])<(fl?d+2:4)||!offen(x,z)||!wegFrei(T.x,T.z,x,z,.3))continue;T.tx=x;T.tz=z;T.st=fl?'flitz':'hoppel';T.ph=0;T.t=0;return true}return false};
  {const A=scheu(T.x,T.z,av,.85);av=A.p;if(T.st!=='flitz'&&(A.d<A.c||T.schreck)){T.schreck=0;if(ziel(true))weggelaufen()}
   else if(T.st==='sitz'&&A.d<A.b&&T.t>.7){const w=Math.atan2(T.x-av[0],T.z-av[1]);for(let i=0;i<12;i++){const a=w+rr(-1,1)*(.3+i*.09),q=rr(1.4,2.6),x=T.x+Math.sin(a)*q,z=T.z+Math.cos(a)*q;if(x<203||x>238||z<-20||z>30||!offen(x,z)||!wegFrei(T.x,T.z,x,z,.3))continue;T.tx=x;T.tz=z;T.st='hoppel';T.ph=0;T.t=0;break}}
   else if(T.st==='sitz'&&A.d<A.a&&!T.maenn&&T.t<T.dau-1.6){T.maenn=1;T.t=Math.min(T.t,.3)}}
  if(T.st==='hoppel'||T.st==='flitz'){const fl=T.st==='flitz',dx=T.tx-T.x,dz=T.tz-T.z,l=Math.hypot(dx,dz);T.yaw+=winkel(T.yaw,Math.atan2(dx,dz))*Math.min(1,dt*11);T.ph+=dt*(fl?3.3:1.75);const u=T.ph%1,an=fl?.86:.52,b=u<an;if(b&&l>.01){const q=Math.min(l,(fl?7.4:2.7)*dt*gerade(T,dx,dz,.25));T.x+=dx/l*q;T.z+=dz/l*q}const w=b?u/an:1,g=Math.cos(w*PI);y=b?Math.sin(w*PI)*(fl?.34:.24):0;Z.body=[b?-.3*g+.05:0,0,0];Z.head=[b?.2*g:0,0,0];for(const n of['L','R']){Z['legF'+n]=[b?-1*g-.2:0,0,0];Z['legB'+n]=[b?1.1*g+.35:0,0,0];Z['ear'+n]=[fl?-.95:-.35-.15*g,0,0]}if(l<.1){T.st='sitz';T.t=0;T.dau=JZ==='winter'?rr(6,13):rr(3,7);T.maenn=Math.random()<(JZ==='fruehling'?.7:.45)}}
  else{if(T.t>T.dau&&!ziel(false)){T.t=0;T.dau=2}const m=T.maenn&&T.t>.6&&T.t<T.dau-.8;if(m){Z.body=[-.95,0,0];Z.head=[.85,.6*Math.sin(uhr*1.2),0];Z.legBL=[.95,0,0];Z.legBR=[.95,0,0];Z.legFL=[.5,0,0];Z.legFR=[.5,0,0];Z._y=.07}else{Z.head=[.12+.12*Math.sin(uhr*.7),.3*Math.sin(uhr*.5),0];O.head=[.03*Math.sin(uhr*24)*sst(-.2,.3,Math.sin(uhr*1.3)),0,0]}for(const[n,q]of[['L',0],['R',2]])Z['ear'+n]=[.08*Math.sin(uhr*1.1+q)-(d<5?0:.25),(n==='L'?.25:-.25)*Math.sin(uhr*.6+q),0]}
  haltung(T,Z,T.st==='sitz'?7:22,dt,O);stelleHin(T,T.x,y,T.z,T.yaw,T.s)}

 // Fuchs: kommt halb aus dem Bau, schaut sich um, gähnt, duckt sich weg
 function fuchsLauf(T,dt,av){T.t+=dt;const X=FB.x-.5,Zz=FB.z+1.02,d=Math.hypot(av[0]-X,av[1]-Zz);if(d<nahe(3.4)||T.schreck){T.schreck=0;T.ziel=0;T.t=0;T.dau=rr(4,7)}else if(T.t>T.dau){T.ziel=T.ziel?0:1;T.t=0;T.dau=JZ==='winter'?(T.ziel?rr(16,28):rr(2,4)):T.ziel?rr(9,16):rr(3,6)}
  T.st=T.ziel&&T.u>.9?'raus':'drin';T.u+=(T.ziel-T.u)*Math.min(1,dt*(T.ziel?1.6:7));const g=sst(5.2,6.4,(T.t%11)+2),gaehn=T.ziel&&T.t%11>6?Math.sin(cl((T.t%11-6)/1.6,0,1)*PI):0,Z={head:[-.05-.35*gaehn,(1-gaehn)*(d<8?cl(winkel(0,Math.atan2(av[0]-X,av[1]-Zz)),-1,1)*.8:.65*Math.sin(uhr*.75)),.08*Math.sin(uhr*.5)],jaw:[.75*gaehn,0,0]},O={};for(const[n,q]of[['L',1],['R',-1]]){Z['ear'+n]=[gaehn*-.5,q*.2*Math.sin(uhr*1.3+q),0];Z['armo'+n]=[-.12,0,0]}O._y=.006*Math.sin(uhr*2.2);
  haltung(T,Z,6,dt,O);T.grp.visible=T.u>.04;stelleHin(T,X,.03-.05*(1-T.u),Zz-.85+T.u*.85,.05,T.s)}
 // Waldkauz: schläft am Tag, ist nachts wach
 function euleLauf(T,dt,t,av){const nacht=t.light<.35;if(T.schreck){T.schreck=0;T.wach=5;ton('uhu')}T.wach=Math.max(0,T.wach-dt);const auf=nacht||T.wach>0;T.drT-=dt;if(T.drT<0){T.drT=rr(1.4,4);T.dr=auf?rr(-1.3,1.3):0;if(nacht&&Math.random()<(JZ==='herbst'||JZ==='winter'?.3:.16)&&sichtbar(EI.x,EI.z,18))ton('uhu',22)}if(auf&&T.wach>0)T.dr=cl(winkel(0,Math.atan2(av[0]-EI.x,av[1]-EI.z)),-1.4,1.4);const z=uhr%4.3<.13?1:0,l=auf?z:1,Z={head:[auf?.12:.3,T.dr,T.wach>0?.22*Math.sin(uhr*1.5):0]},O={_y:.006*Math.sin(uhr*1.4)};O.lidL=O.lidR=[l?0:-2.7,0,0];haltung(T,Z,9,dt,O);T.grp.rotation.x=.14}
 // Buntspecht: trommelt am Stamm, rückt höher, fliegt zum nächsten Baum
 function sSetz(T){const B=hBaeume().filter(p=>p!==T.b);const p=B[Math.floor(Math.random()*B.length)]||T.b||hBaeume()[0];T.b=p;T.a=rr(-1.1,-.75)*(Math.random()<.5?-1:1);T.h=rr(1.5,1.9);T.st='klopf';T.t=0;T.n=3+Math.floor(rr(0,3))}
 function spechtLauf(T,dt,t,av){const tag=t.light>.4;T.grp.visible=tag;if(!tag)return;T.t+=dt;const p=T.b,R=rinde(p,T.a,T.h)+.1,X=p.x+Math.sin(T.a)*R,Zz=p.z+Math.cos(T.a)*R,Z={},O={};
  if(T.st==='flug'){const w=T.t/T.dau;if(w>=1){T.st='klopf';T.t=0;T.f=null}else{const e=sst(0,1,w),x=mix(T.f[0],X,e),z=mix(T.f[2],Zz,e),y=mix(T.f[1],T.h,e)+Math.sin(w*PI)*1.6,s=Math.sin(uhr*26);O.flL=[0,0,1.1+s*.8];O.flR=[0,0,-1.1-s*.8];haltung(T,{head:[-.6,0,0],tail:[.4,0,0]},9,dt,O);stelleHin(T,x,y,z,Math.atan2(X-T.f[0],Zz-T.f[2]),T.s);T.grp.rotation.x=.9*Math.sin(Math.min(1,w*3,(1-w)*3)*PI/2);return}}
  const nah=Math.hypot(av[0]-X,av[1]-Zz)<nahe(2.8);if(T.schreck||nah&&T.t>.6){T.schreck=0;T.f=[X,T.h,Zz];sSetz(T);T.st='flug';T.t=0;T.dau=cl(Math.hypot(T.b.x-T.f[0],T.b.z-T.f[2])/6.5,.9,3);return}
  const u=T.t%2.6,tr=JZ==='fruehling'||Math.floor(T.t/2.6)%3===0;if(u<.85&&tr){O.head=[.42*Math.max(0,Math.sin(u*TAU*8.2))-.2,0,0];O._y=0;if(T.kl!==Math.floor(T.t/2.6)){T.kl=Math.floor(T.t/2.6);if(sichtbar(X,Zz,15))ton('specht',2);T.n--}if(Math.random()<dt*3)CHARS.staub(X-Math.sin(T.a)*.1,Zz-Math.cos(T.a)*.1,.08,1,'holz',T.h+.3)}else if(u>1.5&&u<1.72){T.h+=dt*1.1;O._y=.03}else Z.head=[-.15,.9*Math.sin(uhr*1.9),0];
  if(T.n<0){T.f=[X,T.h,Zz];sSetz(T);T.st='flug';T.t=0;T.dau=cl(Math.hypot(T.b.x-T.f[0],T.b.z-T.f[2])/6.5,.9,3);return}
  haltung(T,Z,10,dt,O);stelleHin(T,X,T.h,Zz,T.a+PI,T.s);T.grp.rotation.x=-.04}
 // Igel: tapst abends durchs Laub, rollt sich ein
 function igelLauf(T,dt,t,av){const da=t.season!=='winter'&&(t.h>(t.season==='herbst'?16.5:18.5)||t.h<6.8);T.grp.visible=da;if(T.sch)T.sch.visible=da;if(!da)return;T.t+=dt;const d=Math.hypot(av[0]-T.x,av[1]-T.z),Z={},O={};if(d<2.2||T.schreck){T.schreck=0;T.kug=2.6}T.kug=Math.max(0,(T.kug||0)-dt);T.rund+=((T.kug>0?1:0)-T.rund)*Math.min(1,dt*7);
  if(T.rund<.2){const dx=T.tx-T.x,dz=T.tz-T.z,l=Math.hypot(dx,dz);if(l<.1||T.t>T.dau){if(T.t>T.dau*.4)for(let i=0;i<14;i++){const a=rr(0,TAU),q=rr(1.5,4.5),x=T.x+Math.cos(a)*q,z=T.z+Math.sin(a)*q;if(x>204&&x<237&&z>-20&&z<29&&offen(x,z)&&wegFrei(T.x,T.z,x,z,.25)){T.tx=x;T.tz=z;T.t=0;T.dau=rr(6,12);break}}Z.head=[.2+.12*Math.sin(uhr*9),.35*Math.sin(uhr*1.6),0]}else{T.yaw+=winkel(T.yaw,Math.atan2(dx,dz))*Math.min(1,dt*4);T.x+=dx/l*.62*dt;T.z+=dz/l*.62*dt;const u=uhr*13;for(const[n,o]of[['FL',0],['BR',0],['FR',PI],['BL',PI]])O['leg'+n]=[.6*Math.sin(u+o),0,0];O.body=[0,0,.05*Math.sin(u)];Z.head=[.12,.25*Math.sin(uhr*1.8),0]}}
  haltung(T,Z,9,dt,O);T.B.head.scale.setScalar(1-.75*T.rund);T.B.head.position.z=T.B.head.userData.p0.z-.1*T.rund;for(const n of['FL','FR','BL','BR'])T.B['leg'+n].scale.setScalar(1-.85*T.rund);T.B.body.scale.set(1,1+.12*T.rund,1-.13*T.rund);stelleHin(T,T.x,-.045*T.rund,T.z,T.yaw,T.s)}
 // Frösche: sitzen am Ufer, springen ins Wasser, tauchen wieder auf
 const UFER=[[212.5,-20.9,-2.3],[204.6,-20.6,-3.9],[210.6,-28.1,-.7]];
 function fSetz(T,i){[T.x,T.z,T.yaw]=UFER[i];T.i=i;T.st='sitz';T.t=rr(0,3);T.dau=rr(6,14)}
 function froschLauf(T,dt,t,av){const da=t.season!=='winter';T.grp.visible=da&&T.st!=='tauch';if(!da)return;T.t+=dt;const d=Math.hypot(av[0]-T.x,av[1]-T.z),[x0,z0,y0]=UFER[T.i],Z={},O={};let y=.03,x=x0,z=z0;
  if(T.st==='sitz'){if(d<nahe(2.3)||T.schreck||T.t>T.dau&&Math.random()<dt*.25){T.schreck=0;T.st='sprung';T.t=0}else{const q=Math.sin(uhr*.7+T.i*2)>.55?1:0;T.B.kehl.scale.setScalar(1+(q?.55*Math.abs(Math.sin(uhr*5)):.1*Math.abs(Math.sin(uhr*3))));if(q&&sichtbar(208,-24,11))ton('quak',(JZ==='fruehling'?3:7)+T.i*2.3)}}
  if(T.st==='sprung'){const w=T.t/.62,ux=(208-x0)/Math.hypot(208-x0,-24-z0),uz=(-24-z0)/Math.hypot(208-x0,-24-z0);x=x0+ux*1.9*w;z=z0+uz*1.9*w;y=.03+Math.sin(w*PI)*.75-.2*w;const s=Math.sin(Math.min(1,w*1.3)*PI);for(const n of['L','R']){Z['leg'+n]=[1.5*s,0,0];Z['armo'+n]=[-.8*s,0,0]}Z.body=[-.5+w*1.1,0,0];if(w>=1){T.st='tauch';T.t=0;T.dau=rr(5,10);ringAn(x,z);if(sichtbar(208,-24,14))ton('platsch',1);CHARS.staub(x,z,.2,7,'wasser',.05);return}}
  else if(T.st==='tauch'){if(T.t>T.dau&&d>3){T.st='sitz';T.t=0;T.dau=rr(8,16)}return}
  haltung(T,Z,T.st==='sprung'?24:8,dt,O);stelleHin(T,x,y,z,y0,T.s)}

 // jeden Schritt, solange der Wald zu sehen ist
 function update(dt,t){if(!D||!D.forst||K.W.area!=='wald'||typeof CHARS==='undefined')return;uhr+=dt;if(bauT<BAUPLAN.length){if(uhr>.25&&(bauT===0||(uhr*60|0)%3===0))lebenBauen()}
  const p=CHARS.ort(),E=K.ENV;let av=p[2]==='wald'?p:[999,999];scheuTakt(dt,av);uN.value=E.night||0;
  JZ=t.season;for(const n in TI)if(jzDa[n]!==JZ){jzDa[n]=JZ;if(TI[n].m)fell(TI[n],n)}
  if(typeof HOFBUCH!=='undefined'&&HOFBUCH.zeichnet())av=[999,999];   // die Figur steht still und zeichnet: keiner läuft weg
  const ruh=TI.kitz&&TI.kitz.zahm?[999,999]:av;   // Kitz ist gerade zutraulich: Ricke und Kitz laufen nicht weg
  if(TI.reh)rehLauf(TI.reh,dt,ruh);if(TI.kitz)rehLauf(TI.kitz,dt,ruh);if(TI.bock)rehLauf(TI.bock,dt,av);if(TI.hoernchen)hoernLauf(TI.hoernchen,dt,av);if(TI.hase)haseLauf(TI.hase,dt,av);if(TI.fuchs)fuchsLauf(TI.fuchs,dt,av);if(TI.eule)euleLauf(TI.eule,dt,t,av);if(TI.specht)spechtLauf(TI.specht,dt,t,av);if(TI.igel)igelLauf(TI.igel,dt,t,av);for(let i=0;i<3;i++)if(TI['frosch'+i])froschLauf(TI['frosch'+i],dt,t,av);
  if(!LS)return;
  // Lichtstrahlen fallen schräg durch die Kronen, nur bei Tag und schönem Wetter
  const wx=CORE.weather(t.dayIndex,t.h),hell=t.light*(wx==='sonne'?1:wx==='wolken'||wx==='wind'?.45:wx==='nebel'?.6:0)*(t.season==='winter'?.55:1);LS.visible=hell>.03;if(LS.visible){LS.material.opacity=.13*hell;const c=K.W._dbg.CAM;STRAHL.forEach(([x,z,s],i)=>{for(let k=0;k<2;k++){const b=(.72+.28*Math.sin(uhr*.31+i*1.9+k))*s,w=2.7*b*(k?.7:1);_e.set(-.12,.18,-.42);_q.setFromEuler(_e);LS.setMatrixAt(i*2+k,_m.compose(_p.set(x+1.5+k*1.1+.15*Math.sin(uhr*.2+i),3.1,z+k*.35),_q,_s.set(w,7.4*s,1)))}});LS.instanceMatrix.needsUpdate=true}
  // Libellen über dem Waldsee
  const lib=t.season==='sommer'&&t.light>.4&&wx!=='regen'&&wx!=='hagel';for(const L of LIB){L.g.visible=lib;if(!lib)continue;L.t-=dt;if(L.t<0){L.t=rr(.8,3.2);const a=rr(0,TAU),q=rr(.6,4.6);L.tx=208+Math.cos(a)*q;L.tz=-24+Math.sin(a)*q;L.ty=rr(.45,1.5)}const dx=L.tx-L.x,dz=L.tz-L.z;L.x+=dx*Math.min(1,dt*2.6);L.z+=dz*Math.min(1,dt*2.6);L.y+=(L.ty-L.y)*Math.min(1,dt*2);if(Math.hypot(dx,dz)>.3)L.h+=winkel(L.h,Math.atan2(dx,dz))*Math.min(1,dt*9);L.g.position.set(L.x,L.y+.05*Math.sin(uhr*3+L.ph),L.z);L.g.rotation.y=L.h;const f=Math.sin(uhr*70+L.ph)*.55;L.F.forEach((w,i)=>{w.rotation.z=(i%2?-1:1)*(i>1?-f:f)})}
  // Ameisenstraße: hin und zurück zum Haufen
  AME.visible=t.season!=='winter'&&t.light>.2;if(AME.visible){for(let i=0;i<46;i++){const u=((uhr*.035+i/46)%1),hin=i%2?1:-1,s=hin>0?u:1-u,w=s*4.4,x=AM.x+.5+w*.8+.35*Math.sin(w*1.7),z=AM.z+.75+w*.42+.3*Math.sin(w*1.1+1)+hin*.05,k=sst(0,.06,s)*sst(1,.94,s);_e.set(0,Math.atan2(.8+.6*Math.cos(w*1.7),.42+.33*Math.cos(w*1.1+1))+(hin>0?0:PI),0);_q.setFromEuler(_e);AME.setMatrixAt(i,_m.compose(_p.set(x,.035+.01*Math.abs(Math.sin(uhr*17+i)),z),_q,_s.set(k,k,k)))}AME.instanceMatrix.needsUpdate=true}
  for(const r of RING){r.t+=dt;if(r.t>1.4){r.m.visible=false;continue}const s=.15+r.t*.95;r.m.scale.set(s,1,s);r.m.material.opacity=.6*(1-r.t/1.4)}}
 // Tier angetippt: es reagiert, keine Meldung
 function tipp(id){if(id==='wt:kitz'&&WUNDER.kitz())return;const T=TI[id.slice(3)];if(T&&typeof HOFBUCH!=='undefined'&&HOFBUCH.tier(id.slice(3),T))return;if(T&&!T.zahm)T.schreck=1}
 return{obstWeise:()=>{for(const id in ARB){const A=ARB[id];if(OBSTE.IST(A.type)&&performance.now()-A.t0<A.sek*1000)return[OBSTE.weise(A.type),(performance.now()-A.t0)/1000,A.type,A]}return null},lese:()=>{for(const id in ARB)if(ARB[id].type==='weinstock'&&performance.now()-ARB[id].t0<ARB[id].sek*1000)return true;return false},scheit:scheitNeu,igel:igelBauen,reh:()=>TI.reh&&TI.kitz?[(TI.reh.x+TI.kitz.x)/2,(TI.reh.z+TI.kitz.z)/2]:[LAYOUT.W-11,10],korbArt,kit,bau,stauden,pilzStelle,holzStelle,beerenStelle,buildDyn,zeig,obst,sekunden,stehplatz,start,laeuft:id=>!!ARB[id],update,tipp,vertrauen:v=>v==null?vertrauen():vSetz(v),_dbg:{SU,vSetz,scheu,TI,ARB,HEIM,EI,FB,KR,AM,lebenBauen}}})();
