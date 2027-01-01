/* ===== LIFE: Leben in der Welt – Schmetterlinge, Vögel, Blüten/Laub, Glühwürmchen, Wolkenschatten, Geräusche =====
   Eigenständiges Modul: liest nur WORLD.scene/camera/area, LAYOUT, CORE. Vier Draw Calls für alle Flieger, Wolkenschatten liegen im Bodenmaterial. */
const LIFE=(()=>{
 const L={on:true,sound:true};
 try{L.on=localStorage.getItem('hof2-leben')!=='0';L.sound=localStorage.getItem('hof2-ton')!=='0'}catch(e){}
 const NB=4,NV=7,NS=3,NP=26,NG=7;     // … NG = Gartenvögel am Boden (Spatz, Rotkehlchen, Amsel, Blaumeise)                       // Schmetterlinge, Zugvögel, Schwalben, Blätter/Blüten/Hagel, Glühwürmchen
 let MVb=null,MVw=null,MSh=null;
 let MT=null;const NT=30,tp=[];
 let MG=null;const gb=[],flock={x:0,z:0,t:0};
 let MB=null,MV=null,MP=null,TX={},clouds=[],D=null,COL=null,T=0,area='',ready=false;
 const bf=[],bird={t:99,x:0,z:0,dx:1,dz:0,y:15},sw=[],pet=[];
 const rnd=(a,b)=>a+Math.random()*(b-a);
 // Flügelmuster: [Grundfarbe, Saum, Fleckfarbe]
 const BPAT=[['#ffffff','#2a2a2a','#2a2a2a'],['#ffd23a','#3a2a10','#ff8a1c'],['#ff8a2a','#2a1a10','#ffffff'],['#6fb4ff','#16305a','#ffffff'],['#f59ac4','#5a2040','#ffffff'],['#fff2a8','#6a5a20','#ff9a3c'],['#b88cff','#33205a','#ffe07a'],['#ff5a4a','#3a1010','#ffe07a']];
 function bounds(){const b=LAYOUT.areas[area||'hof'].bounds;return{x0:b[0],x1:b[1],z0:b[2],z1:b[3]}}
 const _v=new THREE.Vector3();
 function center(){const c=WORLD.camera;c.getWorldDirection(_v);const k=_v.y<-.05?-c.position.y/_v.y:40;return{x:c.position.x+_v.x*k,z:c.position.z+_v.z*k}}
 // Halbe Breite und Tiefe des sichtbaren Bodens. Alles, was fliegt, verteilt sich darüber, egal wie weit man herauszoomt. k = Fläche gegenüber der normalen Ansicht
 const SI={w:22,t:20,k:1};
 function sicht(c){const p=WORLD.camera,q=Math.hypot(p.position.x-c.x,p.position.y,p.position.z-c.z),h=q*Math.tan(p.fov*Math.PI/360),cl=CORE.clamp;SI.w=cl(h*p.aspect*1.05,9,62);SI.t=cl(h*q/Math.max(1,p.position.y)*1.1,11,48);SI.k=cl(SI.w*SI.t/440,.6,2)}
 // Bilder für Flügel, Blätter usw. werden einmal gezeichnet (kein Laden von Dateien)
 function tex(w,h,draw){const cv=document.createElement('canvas');cv.width=w;cv.height=h;draw(cv.getContext('2d'),w,h);const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t}
 function makeTex(){
  // Schmetterlingsflügel: Körperseite links (u = 0). Alle Muster nebeneinander in einem Streifen.
  TX.bf=tex(64*BPAT.length,64,(x,W,H)=>{BPAT.forEach(([base,edge,spot],i)=>{x.save();x.translate(i*64,0);
    const wing=()=>{x.beginPath();x.moveTo(2,34);x.bezierCurveTo(8,2,56,-4,61,16);x.bezierCurveTo(64,30,40,36,26,36);x.bezierCurveTo(44,40,50,58,34,61);x.bezierCurveTo(20,63,6,50,2,34);x.closePath()};
    wing();x.fillStyle=edge;x.fill();x.save();wing();x.clip();x.translate(1.5,0);x.scale(.86,.86);x.translate(3,5);wing();const g=x.createLinearGradient(0,0,60,0);g.addColorStop(0,base);g.addColorStop(1,base);x.fillStyle=g;x.fill();x.restore();
    x.fillStyle=spot;for(const[cx,cy,r]of[[46,16,5],[33,50,4.5],[52,26,2.5]]){x.beginPath();x.arc(cx,cy,r,0,7);x.fill()}
    x.strokeStyle=edge;x.globalAlpha=.35;x.lineWidth=1.2;for(const[ex,ey]of[[54,12],[50,28],[38,52],[26,56]]){x.beginPath();x.moveTo(4,34);x.lineTo(ex,ey);x.stroke()}x.restore()})});
  // Vogel: links Flügel (Körperseite u = 0), rechts Rumpf von oben (Kopf oben)
  TX.bird=tex(128,64,(x)=>{x.fillStyle='#fff';x.beginPath();x.moveTo(0,22);x.bezierCurveTo(22,6,48,4,63,14);x.bezierCurveTo(52,20,44,24,40,30);x.bezierCurveTo(34,34,26,36,20,42);x.bezierCurveTo(12,46,4,46,0,44);x.closePath();x.fill();
   x.translate(64,0);x.beginPath();x.ellipse(32,30,9,17,0,0,7);x.fill();x.beginPath();x.arc(32,11,6.5,0,7);x.fill();x.beginPath();x.moveTo(29,5);x.lineTo(32,-1);x.lineTo(35,5);x.fill();
   x.beginPath();x.moveTo(25,42);x.lineTo(18,63);x.lineTo(32,52);x.lineTo(46,63);x.lineTo(39,42);x.closePath();x.fill()});
  // Blatt, Blütenblatt, Pusteblumen-Schirmchen, Hagelkorn in einem Streifen
  TX.pt=tex(256,64,(x)=>{x.fillStyle='#fff';x.beginPath();x.moveTo(4,32);x.quadraticCurveTo(26,2,60,32);x.quadraticCurveTo(26,62,4,32);x.fill();x.strokeStyle='rgba(0,0,0,.35)';x.lineWidth=2;x.beginPath();x.moveTo(6,32);x.lineTo(56,32);x.stroke();
   for(const k of[18,30,42]){x.beginPath();x.moveTo(k,32);x.lineTo(k+8,22);x.moveTo(k,32);x.lineTo(k+8,42);x.stroke()}
   x.translate(64,0);const g=x.createRadialGradient(20,32,2,32,32,30);g.addColorStop(0,'#fff');g.addColorStop(1,'rgba(255,255,255,.75)');x.fillStyle=g;x.beginPath();x.moveTo(6,32);x.bezierCurveTo(14,6,52,4,58,30);x.bezierCurveTo(54,58,16,58,6,32);x.fill();
   x.translate(64,0);x.strokeStyle='#fff';x.lineWidth=1.6;for(let i=0;i<12;i++){const a=i/12*6.283;x.beginPath();x.moveTo(32,32);x.lineTo(32+Math.cos(a)*24,32+Math.sin(a)*24);x.stroke();x.beginPath();x.arc(32+Math.cos(a)*24,32+Math.sin(a)*24,2.6,0,7);x.fillStyle='#fff';x.fill()}
   x.translate(64,0);const h=x.createRadialGradient(26,26,2,32,32,26);h.addColorStop(0,'#fff');h.addColorStop(.7,'#dfeaf6');h.addColorStop(1,'rgba(200,220,240,0)');x.fillStyle=h;x.beginPath();x.arc(32,32,26,0,7);x.fill()});
  // Gartenvögel von der Seite (Blick nach rechts): Spatz, Rotkehlchen, Amsel, Blaumeise
  TX.gb=tex(256,64,(x)=>{const K=[{b:'#8a6a4a',w:'#5a4230',br:'#d9c9b0',h:'#6a4a34',bk:'#4a3a2a'},{b:'#8a7a62',w:'#6a5a46',br:'#e8632a',h:'#8a7a62',bk:'#3a3028'},{b:'#22201e',w:'#15140f',br:'#2a2826',h:'#22201e',bk:'#f29a1c'},{b:'#7fb0e0',w:'#3f78c0',br:'#ffd84a',h:'#3f78c0',bk:'#2a2a2a'}];
   K.forEach((k,i)=>{x.save();x.translate(i*64,0);x.strokeStyle='#3a2a20';x.lineWidth=2;x.lineCap='round';for(const lx of[28,35]){x.beginPath();x.moveTo(lx,48);x.lineTo(lx+1,60);x.moveTo(lx-3,60);x.lineTo(lx+5,60);x.stroke()}
    x.fillStyle=k.w;x.beginPath();x.moveTo(16,36);x.lineTo(2,30);x.lineTo(4,42);x.closePath();x.fill();                                   // Schwanz
    x.fillStyle=k.b;x.beginPath();x.ellipse(30,37,17,13,-.15,0,7);x.fill();x.fillStyle=k.br;x.beginPath();x.ellipse(36,41,11,8.5,-.1,0,7);x.fill(); // Körper, Brust
    x.fillStyle=k.w;x.beginPath();x.ellipse(25,36,11,7,.25,0,7);x.fill();                                                                  // Flügel
    x.fillStyle=k.h;x.beginPath();x.arc(45,23,10.5,0,7);x.fill();if(i===3){x.fillStyle='#fff';x.beginPath();x.ellipse(47,26,7,5,0,0,7);x.fill()}
    x.fillStyle=k.bk;x.beginPath();x.moveTo(54,20);x.lineTo(63,24);x.lineTo(54,27);x.closePath();x.fill();
    x.fillStyle='#fff';x.beginPath();x.arc(48,21,3.4,0,7);x.fill();x.fillStyle='#111';x.beginPath();x.arc(49,21,2,0,7);x.fill();x.restore()})});
  TX.glow=tex(64,64,(x)=>{const g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,220,1)');g.addColorStop(.25,'rgba(230,255,120,.8)');g.addColorStop(1,'rgba(200,255,80,0)');x.fillStyle=g;x.fillRect(0,0,64,64)})}
 // Echter 3D-Vogel (Blick nach +z, Länge 1): Rumpf mit hellem Bauch, Kopf, Schnabel, Gabelschwanz + ein Flügel (wird gespiegelt). Farben stecken in den Ecken.
 function birdGeo(){const paint=(g,fn)=>{g=g.index?g.toNonIndexed():g;const p=g.attributes.position,c=new Float32Array(p.count*3),k=new THREE.Color();for(let i=0;i<p.count;i++){k.set(fn(p.getX(i),p.getY(i),p.getZ(i)));c[i*3]=k.r;c[i*3+1]=k.g;c[i*3+2]=k.b}
   g.setAttribute('color',new THREE.BufferAttribute(c,3));g.deleteAttribute('uv');return g},M=new THREE.Matrix4(),P=[];
  const add=(g,x,y,z,sx,sy,sz,rx,ry,rz,fn)=>{g.applyMatrix4(M.compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx||0,ry||0,rz||0)),new THREE.Vector3(sx,sy,sz)));P.push(paint(g,fn))};
  const BACK=0x26324a,BELLY=0xf3efe6,THROAT=0xb5452c,BEAK=0x2a2622;
  add(new THREE.SphereGeometry(.5,10,7),0,0,0,.34,.3,1,0,0,0,(x,y)=>y<-.03?BELLY:BACK);                         // Rumpf
  add(new THREE.SphereGeometry(.17,8,6),0,.07,.5,1,1,1.05,0,0,0,(x,y,z)=>y<.03&&z>.5?THROAT:BACK);               // Kopf
  add(new THREE.ConeGeometry(.055,.17,5),0,.06,.72,1,1,1,Math.PI/2,0,0,()=>BEAK);                                 // Schnabel
  for(const s of[-1,1])add(new THREE.BoxGeometry(.07,.025,.55),s*.09,.02,-.68,1,1,1,0,s*-.28,0,()=>BACK);         // Gabelschwanz
  const body=mergeGeometries(P);body.computeVertexNormals();
  // Flügel: Wurzel bei x = 0, Spitze bei x ≈ 1,15, leicht nach hinten gepfeilt, mit etwas Dicke
  const W=[[0,.3],[.45,.22],[.85,.02],[1.15,-.42],[.8,-.22],[.42,-.16],[0,-.22]],sh=new THREE.Shape(W.map(([x,z])=>new THREE.Vector2(x,z)));
  let wing=new THREE.ExtrudeGeometry(sh,{depth:.03,bevelEnabled:false});wing.rotateX(Math.PI/2);wing.translate(0,.045,0);wing=paint(wing,(x,y,z)=>x>.8?0x161c2c:y<.03?0x8f98a8:BACK);wing.computeVertexNormals();
  return{body,wing}}
 function solid(geo,n){const m=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}),q=new THREE.InstancedMesh(geo,m,n);q.frustumCulled=false;q.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  for(let i=0;i<n;i++){D.position.set(0,-50,0);D.scale.set(0,0,0);D.updateMatrix();q.setMatrixAt(i,D.matrix);q.setColorAt(i,COL.set(0xffffff))}WORLD.scene.add(q);return q}
 /* Blüten im Frühling (abgenommen am 23.12.2026): gewölbte Blütenblätter mit Kerbe und Farbverlauf, ab und zu eine ganze Blüte.
    Sie lösen sich aus blühenden Bäumen, schaukeln zu Boden, bleiben kurz liegen und vergehen. Dazu treiben einzelne Blätter mit dem Wind vorbei: drei in der normalen Ansicht, bis zu fünf, wenn man weit herauszoomt (NWI). */
 const NWI=5,NBL=11+NWI,NBG=3;let ML=null,MGB=null;const blt=[];
 function blattGeo(){const U=7,V=6,P=[],F=[],I=[],a=new THREE.Color(0xe8769f),b=new THREE.Color(0xffd9e6),w=new THREE.Color(0xffffff),k=new THREE.Color();
  for(let i=0;i<=U;i++)for(let j=0;j<=V;j++){const u=i/U,v=j/V*2-1,br=.05+.36*Math.pow(Math.sin(Math.min(1,u*.62+.03)*Math.PI),.8)*(u>.8?1-(u-.8)*1.5:1),z=u*(1-.055*Math.exp(-v*v*14)*u*u*u*u)-.17*v*v*u*u;P.push(v*br,.30*v*v*br+.26*u*u-.1*u,z);
   k.copy(a).lerp(b,Math.min(1,u*2.1)).lerp(w,Math.max(0,u-.45)*1.1);k.multiplyScalar(1-.09*Math.exp(-v*v*60)*(1-u*.7));F.push(k.r,k.g,k.b)}
  for(let i=0;i<U;i++)for(let j=0;j<V;j++){const q=i*(V+1)+j;I.push(q,q+V+1,q+1,q+1,q+V+1,q+V+2)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(F,3));g.setIndex(I);g.computeVertexNormals();return g}
 function blueteGeo(){const L=[],gelb=(g,c)=>{g.deleteAttribute('uv');const n=g.attributes.position.count,k=new THREE.Color(c),f=new Float32Array(n*3);for(let i=0;i<n;i++)f.set([k.r,k.g,k.b],i*3);g.setAttribute('color',new THREE.BufferAttribute(f,3));L.push(g)};
  for(let i=0;i<5;i++){const g=blattGeo();g.scale(.62,.62,.56);g.translate(0,0,.03);g.rotateY(i*1.2566);L.push(g)}
  gelb(new THREE.SphereGeometry(.075,8,6).scale(1,.6,1).translate(0,.02,0),0xc4d65a);for(let i=0;i<8;i++){const w=i*.785,r=.13+.03*(i%2);gelb(new THREE.CylinderGeometry(.008,.008,.13,4).rotateX(.6).rotateY(w).translate(Math.sin(w)*r*.6,.07,Math.cos(w)*r*.6),0xfff0d8);gelb(new THREE.SphereGeometry(.026,6,4).translate(Math.sin(w)*r,.13,Math.cos(w)*r),0xf2b52e)}
  return mergeGeometries(L)}
 function bluetenWolke(g,n){const m=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide,emissive:0x6a5058}),q=new THREE.InstancedMesh(g,m,n);q.frustumCulled=false;q.name='blueten';q.instanceMatrix.setUsage(THREE.DynamicDrawUsage);for(let i=0;i<n;i++){hide(q,i);q.setColorAt(i,COL.set(0xffffff))}WORLD.scene.add(q);return q}
 // Blühende Bäume im Bild: eigene Apfel- und Kirschbäume, dazu die blühenden Bäume am Rand
 function bluetenBaum(c){const A=WORLD._dbg.A.hof,L=[],nah=o=>Math.abs(o.x-c.x)<SI.w*1.1&&Math.abs(o.z-c.z)<SI.t*1.2;for(const o of GAME.objects())if((o.type==='apfel'||o.type==='kirsche')&&o.area==='hof'&&o.state==='ok'&&nah(o))L.push([o.x,o.z,()=>{const w=rnd(-.5,3.6);return[o.x+Math.cos(w)*1.25,rnd(1.9,3.3),o.z+Math.sin(w)*1.15,o.type==='kirsche']}])
  for(const p of A.packTrees||[])if(p.k==='birke'&&Math.abs(Math.sin(p.x*3.7+p.z*9.1)*1571.3)%1<.45&&nah(p))L.push([p.x,p.z,()=>{const w=rnd(0,6.28),r=1.5*p.s;return[p.x+Math.cos(w)*r,rnd(3,5)*p.s,p.z+Math.abs(Math.sin(w))*r]}]);
  // reihum: der Baum mit den wenigsten Blättern in der Luft ist als Nächstes dran
  for(const b of L)b.n=blt.reduce((a,q)=>a+(q.da&&!q.wi&&q.bx===b[0]&&q.bz===b[1]?1:0),Math.random()*.5);return L.sort((a,b)=>a.n-b.n)}
 function blueten(dt,t,c,an,area){if(!ML){if(!an)return;ML=bluetenWolke(blattGeo(),NBL);MGB=bluetenWolke(blueteGeo(),NBG);for(let i=0;i<NBL+NBG;i++)blt.push({da:0,w:rnd(0,7),wi:i<NWI})}
  if(blt.area!==area){blt.area=area;for(const p of blt)if(p.da){p.da=0;p.w=rnd(0,3);p.t=0}}
  let L=null;const FA=[0xffffff,0xffeaf1,0xffc4d8];blt.forEach((p,i)=>{const ganz=i>=NBL,M=ganz?MGB:ML,n=ganz?i-NBL:i;
   if(!p.da){hide(M,n);p.w-=dt;if(!an||p.w>0)return;
    if(p.wi){if(i>=Math.round(3*SI.k))return;Object.assign(p,{da:1,x:c.x+rnd(-1.05,.55)*SI.w,z:c.z+rnd(-.85,.8)*SI.t,y0:rnd(1.4,3.4),y:3,ph:rnd(0,6.28),h:rnd(0,6.28),dr:rnd(-.8,.8),s:rnd(.26,.34),t:0,dau:rnd(10,15),v:rnd(.9,1.4),f:FA[Math.random()*3|0]});return}
    if(area!=='hof')return;L=L||bluetenBaum(c);p.w=rnd(1,5);if(!L.length||blt.reduce((a,q)=>a+(q.wi?0:q.da),0)>=Math.min(L.length*5,Math.round(9*SI.k)))return;const B=L.shift(),q=B[2]();Object.assign(p,{da:1,bx:B[0],bz:B[1],x:q[0],y:q[1],z:q[2],ph:rnd(0,6.28),h:rnd(0,6.28),dr:rnd(-.7,.7),s:ganz?rnd(.36,.42):rnd(.24,.3),t:0,li:0,ld:rnd(4,8),f:q[3]?FA[2]:FA[Math.random()*2|0]})}
   p.t+=dt;let roll,pit,sk=Math.min(1,p.t*3);
   if(p.wi){// mit dem Wind: in weiten Bögen auf und ab, dabei dreht es sich langsam
    if(p.t>p.dau){p.da=0;p.w=rnd(3,11);hide(M,n);return}const b=p.t*.8+p.ph,bo=.5+.5*Math.sin(p.t*.45+p.ph);p.x+=p.v*(.6+.7*bo)*dt;p.z+=.34*Math.sin(b*.7)*dt;p.y=p.y0+.55*Math.sin(b)+.16*Math.sin(b*2.7)-p.t*.05;p.h+=p.dr*dt*(.5+bo);roll=.7*Math.sin(b*1.6);pit=.35+.5*Math.sin(b*1.1);sk=Math.min(1,p.t*1.2,(p.dau-p.t)*1.2)}
   else 
   if(p.y>.05){// schaukeln: an den Umkehrpunkten fast stehen, dazwischen gleiten
    p.ph+=dt*2.1;const g=Math.cos(p.ph);p.y=Math.max(.05,p.y-(ganz?.8:.34+.5*g*g)*dt);const a=ganz?.25:.95*g;p.x+=(.38+Math.cos(p.h)*a)*dt;p.z+=(.1-Math.sin(p.h)*a)*dt;p.h+=p.dr*dt*(ganz?2.6:.6);roll=(ganz?.18:.75)*Math.sin(p.ph);pit=.15+.25*Math.sin(p.ph*.7);p.r0=roll;p.p0=pit}
   else{p.li+=dt;const e=Math.min(1,p.li*3);roll=p.r0*(1-e);pit=p.p0*(1-e);sk=Math.min(1,Math.max(0,(p.ld-p.li)/1.2));if(p.li>p.ld){p.da=0;p.w=rnd(1,6);hide(M,n);return}}
   if(vorCam(p.x,p.y,p.z,2.5)){hide(M,n);return}D.position.set(p.x,p.y,p.z);D.rotation.set(pit,p.h,roll);D.scale.setScalar(p.s*sk*klein(p.x,p.y,p.z));D.updateMatrix();M.setMatrixAt(n,D.matrix);M.setColorAt(n,COL.set(p.f))});
  for(const M of[ML,MGB]){M.instanceMatrix.needsUpdate=true;M.instanceColor.needsUpdate=true}}
 // Instanz-Wolke mit Bildausschnitt je Instanz (aCell = Spalte, Spaltenzahl)
 function cloud(t,n,cols,o={}){const g=new THREE.PlaneGeometry(1,1);g.rotateX(-Math.PI/2);g.translate(.5,0,0);const cell=new Float32Array(n);g.setAttribute('aCell',new THREE.InstancedBufferAttribute(cell,1));
  const m=new THREE.MeshBasicMaterial({map:t,side:THREE.DoubleSide,fog:true,toneMapped:false,alphaTest:o.add?0:.35,transparent:!!o.add,depthWrite:!o.add,blending:o.add?THREE.AdditiveBlending:THREE.NormalBlending});
  m.onBeforeCompile=sh=>{sh.vertexShader='attribute float aCell;\n'+sh.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\n vMapUv=vec2((vMapUv.x+aCell)/'+cols.toFixed(1)+',vMapUv.y);')};m.customProgramCacheKey=()=>'wolke'+cols;   // sonst teilen sich alle Wolken die Spaltenzahl der ersten
  const q=new THREE.InstancedMesh(g,m,n);q.frustumCulled=false;q.renderOrder=3;q.instanceMatrix.setUsage(THREE.DynamicDrawUsage);q.userData.cell=cell;
  for(let i=0;i<n;i++){D.position.set(0,-50,0);D.scale.set(0,0,0);D.updateMatrix();q.setMatrixAt(i,D.matrix);q.setColorAt(i,COL.set(0xffffff))}WORLD.scene.add(q);return q}
 function init(){if(ready||!WORLD.scene)return;ready=true;D=new THREE.Object3D();D.rotation.order='YXZ';COL=new THREE.Color();makeTex();
  MB=cloud(TX.bf,NB*2,BPAT.length);{const G=birdGeo();MVb=solid(G.body,NV+NS);MVw=solid(G.wing,(NV+NS)*2)}
  MSh=cloud(TX.glow,NV+NS,1);MSh.material.color.set(0x000000);MSh.material.transparent=true;MSh.material.alphaTest=0;MSh.material.opacity=.28;MSh.material.depthWrite=false;MSh.renderOrder=2;MP=cloud(TX.pt,NP,4);MT=cloud(TX.glow,NT,1,{add:true});for(let i=0;i<NT;i++)tp.push({t:9,d:1,x:0,y:0,z:0,vx:0,vy:0,vz:0,s:.3,c:0xffffff});MG=cloud(TX.gb,NG,4);
  for(let i=0;i<NG;i++)gb.push({x:0,z:0,tx:0,tz:0,y:0,w:rnd(0,2),ph:rnd(0,6),k:i%4,air:0,face:1});
  for(let i=0;i<NB;i++){const pat=i%BPAT.length;MB.userData.cell[i*2]=MB.userData.cell[i*2+1]=pat}MB.geometry.attributes.aCell.needsUpdate=true;
  // Wolkenschatten
  for(let i=0;i<3;i++)clouds.push({ox:rnd(-70,70),oz:rnd(-40,40),s:rnd(38,64),v:rnd(1.6,2.6)});
  for(let i=0;i<NB;i++)bf.push({x:0,y:1,z:0,h:rnd(0,6),ph:rnd(0,6),tx:0,tz:0,s:rnd(.5,.72),rest:0});
  for(let i=0;i<NS;i++)sw.push({a:rnd(0,6),r:rnd(9,16),w:rnd(.5,.8)*(i%2?1:-1),ph:rnd(0,6),cx:0,cz:0});
  for(let i=0;i<NP;i++)pet.push({x:0,y:-9,z:0,vy:0,ph:rnd(0,6),s:rnd(.2,.32)});

  respawn()}
 // neues Ziel dort, wo gerade kein anderer Schmetterling ist
 /* SCHMETTERLINGE: Sie lesen das Höhenraster aus world.js. Niedriges (Zäune, Beete, Körbe) überfliegen sie, Hohes (Häuser, Bäume, Büsche) umfliegen sie, Figuren weichen sie aus.
    Hinsetzen nur auf freie Blüten. Je Bild ein paar Nachschlagen im Raster, keine Strahlen */
 const HOCH=2.6;let FR=null,FRt=0,leut=[];
 const hoehe=(x,z)=>{if(!FR)return WORLD.isBlocked(area,x,z)?9:0;const i=Math.floor((x-FR.x0)/FR.r),j=Math.floor((z-FR.z0)/FR.r);return i<0||j<0||i>=FR.nx||j>=FR.nz?0:FR.d[j*FR.nx+i]};
 const mensch=(x,z)=>{let m=9;for(const p of leut)m=Math.min(m,Math.hypot(p.x-x,p.z-z));return m};
 function bfZiel(f,c){let b=-1;f.bl=null;f.best=1e9;f.bt=0;
  if(Math.random()<.5&&WORLD.blueten){const B=WORLD.blueten(area);let bd=1e9;for(const q of B){const d=Math.hypot(q[0]-f.x,q[2]-f.z)*rnd(.6,1.6);if(d<bd&&q!==f.bz&&Math.abs(q[0]-c.x)<SI.w*.85&&Math.abs(q[2]-c.z)<SI.t*.85&&mensch(q[0],q[2])>1.6&&!bf.some(g=>g!==f&&Math.hypot(g.tx-q[0],g.tz-q[2])<1)){bd=d;f.bl=q}}if(f.bl){f.bz=f.bl;f.tx=f.bl[0];f.tz=f.bl[2];return}}
  for(let i=0;i<12;i++){const x=c.x+rnd(-1,1)*SI.w*.9,z=c.z+rnd(-1,1)*SI.t*.9;let m=hoehe(x,z)>=HOCH?0:1;if(m)for(const g of bf)if(g!==f)m=Math.max(m,Math.min(40,Math.hypot(g.tx-x,g.tz-z)));if(m>b){b=m;f.tx=x;f.tz=z}if(i>3&&b>0)break}}
 // steckt fest (dort wurde gebaut): zum nächsten freien Feld
 function bfFrei(f){for(let r=.5;r<12;r+=.5)for(let a=0;a<6.28;a+=.5/r){const x=f.x+Math.sin(a)*r,z=f.z+Math.cos(a)*r;if(hoehe(x,z)<HOCH){f.x=x;f.z=z;return}}}
 const AUSW=[0,.45,-.45,.9,-.9,1.4,-1.4,2,-2,2.6,-2.6,3.14];
 function bfFlug(f,c,dt){let dx=f.tx-f.x,dz=f.tz-f.z,dd=Math.hypot(dx,dz);if(dd<(f.best??1e9)-.5){f.best=dd;f.bt=0}else f.bt=(f.bt||0)+dt;   // kommt er nicht näher, sucht er sich etwas anderes
 
  const weg=Math.max(Math.abs(f.x-c.x)/SI.w,Math.abs(f.z-c.z)/SI.t);
  if(!f.bl&&dd<.6||f.bt>3.5||f.fest>1.2||Math.max(Math.abs(f.tx-c.x)/SI.w,Math.abs(f.tz-c.z)/SI.t)>1.3||f.bl&&mensch(f.tx,f.tz)<1.1){f.fest=0;bfZiel(f,c);if(weg>1.6){const s=f.tx<c.x?-1:1;f.x=c.x+s*SI.w*1.35;f.z=f.tz}dx=f.tx-f.x;dz=f.tz-f.z;dd=Math.hypot(dx,dz)}
  if(hoehe(f.x,f.z)>=HOCH)bfFrei(f);
  // freie Richtung suchen, möglichst nah an der gewünschten; die einmal gewählte Seite bleibt
  const want=Math.atan2(dx,dz),sd=f.sd||1,nah=f.bl&&dd<1.3;let h=want,frei=false,bw=want,bn=-1;for(const o of AUSW){h=want+o*sd;frei=true;let n=0;for(const s of[.25,.5,1,1.5]){if(s>dd+.3)break;const x=f.x+Math.sin(h)*s,z=f.z+Math.cos(h)*s;if(hoehe(x,z)>=HOCH||!nah&&mensch(x,z)<.85){frei=false;break}n++}if(n>bn){bn=n;bw=h}if(frei){if(o*sd<0&&o)f.sd=-1;else if(o)f.sd=1;break}}
  if(!frei)h=bw;let dh=h-f.h;dh=Math.atan2(Math.sin(dh),Math.cos(dh));f.h+=dh*Math.min(1,dt*(nah?9:h===want?2.2:5))+(nah?0:Math.sin(T*3+f.ph)*dt*1.8);
  // Höhe: über alles, was gleich kommt, mit Luft; erst steigen, dann hinüber
  const sx=Math.sin(f.h),cz=Math.cos(f.h);let hm=hoehe(f.x,f.z);for(const s of[.6,1.2]){const q=hoehe(f.x+sx*s,f.z+cz*s);if(q<HOCH)hm=Math.max(hm,q)}
  let y=1.2+Math.sin(T*2.1+f.ph)*.55+Math.sin(T*8+f.ph)*.1;if(hm>.25)y=Math.max(y,hm+.42+.12*Math.sin(T*2.1+f.ph));if(nah)y=f.bl[1]+.08+Math.max(0,dd-.25)*.7;f.y+=(y-f.y)*Math.min(1,dt*(nah?5:4));
  let v=nah?Math.min(2.2,.35+dd*1.5):2.2;const q=hoehe(f.x+sx*(v*dt+.12),f.z+cz*(v*dt+.12)),jetzt=hoehe(f.x,f.z);f.fest=q>=HOCH?(f.fest||0)+dt:0;if(q>=HOCH)v=0;else if(q>.25&&q>jetzt&&f.y<q+.2)v*=.12;f.x+=sx*v*dt;f.z+=cz*v*dt;
  for(const p of leut){const ax=f.x-p.x,az=f.z-p.z,a=Math.hypot(ax,az)||.01;if(a<.95){const k=Math.min(.95-a,5*dt)/a,X=f.x+ax*k,Z=f.z+az*k;if(hoehe(X,Z)<HOCH){f.x=X;f.z=Z}f.y+=(2.7-f.y)*Math.min(1,dt*3)}}
  if(nah&&dd<.09){f.rest=rnd(3,7);f.x=f.tx;f.z=f.tz}}
 function respawn(){const c=center(),b=bounds();sicht(c);FR=WORLD.flugRaster?WORLD.flugRaster(area):null;
  for(const f of bf){bfZiel(f,c);f.bl=null;f.x=f.tx;f.z=f.tz;f.y=Math.max(rnd(.7,1.6),Math.min(HOCH,hoehe(f.x,f.z))+.45);f.rest=0}
  for(const s of sw){s.cx=c.x+rnd(-6,6);s.cz=c.z+rnd(-6,6)}
  flock.x=c.x+rnd(-8,8);flock.z=c.z+rnd(-4,10);for(const g of gb){g.x=g.tx=flock.x+rnd(-4,4);g.z=g.tz=flock.z+rnd(-3,3);g.air=0}
  for(const p of pet){p.x=c.x+rnd(-1.2,1.2)*SI.w;p.z=c.z+rnd(-1.1,1.1)*SI.t;p.y=rnd(0,9)}}
 // Was direkt vor der Kamera vorbeifliegt, würde das ganze Bild verdecken und wird deshalb ausgeblendet
 // Im Gespräch und beim Umsehen ist die Kamera ganz nah: Dann verschwindet weich alles, was zwischen Kamera und Figuren fliegt, sonst wirkt ein Falter so groß wie ein Kopf
 let nahR=0,nachF=0;const vorCam=(x,y,z,r)=>{const c=WORLD.camera.position;r=Math.max(r,nahR);return(x-c.x)**2+(y-c.y)**2+(z-c.z)**2<r*r},
  klein=(x,y,z)=>{if(!nahR)return 1;const c=WORLD.camera.position;return CORE.clamp((Math.hypot(x-c.x,y-c.y,z-c.z)-nahR)/1.6,0,1)};
 function put(M,i,x,y,z,h,roll,sx,sz,col,k,pitch){if(M!==MSh&&vorCam(x,y,z,2.5)){hide(M,i);return}D.position.set(x,y,z);D.rotation.set(pitch||0,h,roll);if(M===MB){const g=klein(x,y,z);sx*=g;sz*=g}D.scale.set(sx,1,sz);D.updateMatrix();M.setMatrixAt(i,D.matrix);
  if(col!==undefined){COL.set(col);if(k!==undefined)COL.multiplyScalar(k);M.setColorAt(i,COL)}}
 const hide=(M,i)=>{D.position.set(0,-50,0);D.scale.set(0,0,0);D.updateMatrix();M.setMatrixAt(i,D.matrix)};
 // Ein Vogel = Rumpf + zwei Flügel (echte 3D-Teile) + weicher Schatten am Boden. fl = Flügelschlag (rad), bank = Schräglage, pitch = Nase hoch/runter
 function drawBird(k,x,y,z,h,fl,sc,col,kd,bank,pitch){if(vorCam(x,y,z,4.5)||nahR&&vorCam(x,y,z,nahR+9)){hideBird(k);return}if(nahR){const c=WORLD.camera.position;sc*=CORE.clamp((Math.hypot(x-c.x,y-c.y,z-c.z)-nahR-9)/4,.001,1)}D.position.set(x,y,z);D.rotation.set(pitch||0,h,bank||0);D.scale.set(sc,sc,sc);D.updateMatrix();MVb.setMatrixAt(k,D.matrix);MVb.setColorAt(k,COL.set(col));
  for(const s of[1,-1]){D.position.set(x,y+.03*sc,z);D.rotation.set(pitch||0,h,(bank||0)+s*fl);D.scale.set(s*sc,sc,sc);D.updateMatrix();MVw.setMatrixAt(k*2+(s>0?0:1),D.matrix);MVw.setColorAt(k*2+(s>0?0:1),COL.set(col))}
  const ss=sc*(1.6+y*.12);D.position.set(x-ss/2,.07,z);D.rotation.set(0,0,0);D.scale.set(ss,1,ss*.7);D.updateMatrix();MSh.setMatrixAt(k,D.matrix);MSh.setColorAt(k,COL.set(0x000000))}
 function hideBird(k){hide(MVb,k);hide(MVw,k*2);hide(MVw,k*2+1);hide(MSh,k)}
 function update(dt,t){if(!ready){init();if(!ready)return}for(const m of[MB,MVb,MVw,MSh,MP,MG,MT])m.visible=L.on;if(!L.on){WORLD.cloudShade&&WORLD.cloudShade(null);snd(dt,t);fx(dt);return}
  T+=dt;if(WORLD.area!==area){area=WORLD.area;respawn();bird.t=rnd(3,8)}
  if(WORLD.filmBild)nachF=14;else if(nachF>0)nachF-=dt;nahR=WORLD.filmBild?9:WORLD.filmt&&WORLD.filmt()?6:WORLD.nahAb?WORLD.nahAb():0;const c=center();sicht(c);const lit=CORE.clamp(t.light,0,1),day=lit>.45,night=t.isNight,wet=WORLD.filmBild&&!WORLD.filmWetter?'sonne':CORE.weather(t.dayIndex,t.h),rain=wet==='regen'||wet==='gewitter'||wet==='schnee'||wet==='hagel',kd=.45+.55*lit;
  const windy=wet==='wind';HAGEL.update(dt,wet==='hagel',c,SI);GEWITTER.update(dt,wet==='gewitter',c,SI);HAGEL.schirme(dt,HAGEL.an());L.hail=HAGEL.staerke()>.25;L.windy=windy;const nebel=wet==='nebel';   // im Nebel fliegt niemand
  // Schmetterlinge: flattern in Bögen, setzen sich zwischendurch kurz hin und klappen die Flügel langsam auf und zu
  const bOn=day&&!rain&&!windy&&!nebel&&t.season!=='winter',bN=t.season==='fruehling'?3:t.season==='sommer'?4:1;     // nur ein paar (Wunsch vom 23.12.), im Winter keine
  if(bOn){if((FRt-=dt)<0){FRt=1;FR=WORLD.flugRaster?WORLD.flugRaster(area):null}leut=CHARS.gruppen().filter(g=>g.visible).map(g=>g.position)}
  const fk=nahR||WORLD.filmt&&WORLD.filmt()?WORLD.camera.position:null;   // Im Film nie direkt vor der Kamera: Dort wäre ein Falter so groß wie eine Figur
  bf.forEach((f,n)=>{const i=n*2;if(!bOn||n>=bN||fk&&Math.hypot(f.x-fk.x,f.y-fk.y,f.z-fk.z)<8){hide(MB,i);hide(MB,i+1);return}
   if(f.rest>0&&f.bl&&mensch(f.x,f.z)<1.1)f.rest=0;if(f.rest>0){f.rest-=dt;if(f.rest<=0)bfZiel(f,c);f.y+=((f.bl?f.bl[1]:f.y)+.05-f.y)*Math.min(1,dt*5);const fl=1.15+Math.sin(T*2.2+f.ph)*.35;put(MB,i,f.x,f.y,f.z,f.h,fl,f.s,f.s,0xffffff,kd);put(MB,i+1,f.x,f.y,f.z,f.h,-fl,-f.s,f.s,0xffffff,kd);return}
   bfFlug(f,c,dt);
   const fl=.15+Math.abs(Math.sin(T*13+f.ph))*1.2;put(MB,i,f.x,f.y,f.z,f.h,fl,f.s,f.s,0xffffff,kd);put(MB,i+1,f.x,f.y,f.z,f.h,-fl,-f.s,f.s,0xffffff,kd)});
  // Funken beim Sprung der Figur: ein Kranz steigt am alten Platz auf, einer sprüht am neuen auseinander
  for(let i=0;i<NT;i++){const q=tp[i];if(q.t>q.d){hide(MT,i);continue}q.t+=dt;if(q.t<0){hide(MT,i);continue}const u=q.t/q.d,sz=q.s*(1-u)*(1+u);q.x+=q.vx*dt*(1-u);q.z+=q.vz*dt*(1-u);q.y+=q.vy*dt;put(MT,i,q.x-sz/2,q.y,q.z,0,0,sz,sz,q.c,1,-1.1)}
  staubTakt(dt);MT.instanceMatrix.needsUpdate=true;if(MT.instanceColor)MT.instanceColor.needsUpdate=true;
  // Zugvögel: ein Keil zieht ab und zu hoch über den Hof, mit Flügelschlag und Gleitphasen
  bird.t-=dt;if(nachF>0)bird.t=Math.max(bird.t,8);if(bird.t<=0&&bird.t>-900){if(day&&!rain&&!nebel&&t.season!=='winter'){const a=t.season==='herbst'?Math.PI/2+rnd(-.5,.5):t.season==='fruehling'?-Math.PI/2+rnd(-.5,.5):rnd(0,6.283);bird.dx=Math.cos(a);bird.dz=Math.sin(a);bird.x=c.x-bird.dx*75;bird.z=c.z-bird.dz*75;bird.y=rnd(8.5,11);bird.t=-1000;snd.flock=1}else bird.t=rnd(6,14)}
  for(let k=0;k<NV;k++){if(bird.t>-900||nachF>0||k>4||nebel||t.season==='winter'||WORLD.camera.position.y<bird.y+9){hideBird(k);continue}   // im Winter sind keine Zugvögel unterwegs
  
   const row=Math.ceil(k/2),side=k%2?1:-1,bx=bird.x-bird.dx*row*2.6+(-bird.dz)*side*row*2,bz=bird.z-bird.dz*row*2.6+bird.dx*side*row*2,h=Math.atan2(bird.dx,bird.dz);
   const ga=Math.min(1,Math.max(0,(.55-Math.sin(T*.5+k*1.3))*2.5)),fl=.1+ga*Math.sin(T*4.2+k*1.7)*.4;drawBird(k,bx,bird.y+Math.sin(T*.9+k)*.2,bz,h,fl,.72,0xd8d2c4,kd,0,0)}
  if(bird.t<-900){bird.x+=bird.dx*11*dt;bird.z+=bird.dz*11*dt;if(Math.hypot(bird.x-c.x,bird.z-c.z)>85&&(bird.x-c.x)*bird.dx+(bird.z-c.z)*bird.dz>0)bird.t=t.season==='herbst'?rnd(25,45):t.season==='fruehling'?rnd(40,70):rnd(80,140)}
  // Schwalben: jagen tagsüber in weiten Schleifen dicht über Hof und Feldern
  sw.forEach((s,n)=>{const k=NV+n;if(n>1||nachF>0||!day||rain||nebel||t.season==='winter'||t.season==='herbst'){hideBird(k);return}   // Schwalben sind Sommergäste
   s.cx+=(c.x-s.cx)*Math.min(1,dt*.25);s.cz+=(c.z-s.cz)*Math.min(1,dt*.25);s.a+=s.w*.6*dt;const rr=s.r*(1+.35*Math.sin(s.a*1.7+s.ph)),x=s.cx+Math.cos(s.a)*rr,z=s.cz+Math.sin(s.a)*rr*.8;
   const y=5.6+Math.sin(s.a*1.3+s.ph)*1.1+Math.sin(T*.3+s.ph)*.4,h=Math.atan2(-Math.sin(s.a)*s.w,Math.cos(s.a)*s.w),ga=Math.min(1,Math.max(0,(.3-Math.sin(T*.7+s.ph))*2.5)),fl=.12+ga*Math.sin(T*8+s.ph)*.45,pt=-Math.cos(s.a*1.3+s.ph)*.08;
   drawBird(k,x,y,z,h,fl,GAME.tut&&GAME.tut()?.24:.3,0xffffff,kd,s.w>0?-.22:.22,pt)});
  // Gartenvögel: hüpfen als kleiner Trupp über den Hof, picken, drehen sich um und flattern ein Stück weiter. Im Winter bleiben Rotkehlchen, Amsel und Meise.
  {const A=WORLD.camAngles?WORLD.camAngles():{yaw:0,el:48},yw=A.yaw*Math.PI/180,el=A.el*Math.PI/180,rx=Math.cos(yw),rz=-Math.sin(yw),gOn=false; // Gartenvögel abgeschaltet (auf Wunsch entfernt)
   flock.t-=dt;if(flock.t<=0||Math.hypot(flock.x-c.x,flock.z-c.z)>30){flock.t=rnd(9,20);flock.x=c.x+rnd(-12,12);flock.z=c.z+rnd(-6,12);for(const g of gb){g.tx=flock.x+rnd(-4,4);g.tz=flock.z+rnd(-3,3);g.air=1}}
   gb.forEach((g,n)=>{if(!gOn||(t.season==='winter'&&g.k===0&&n>3)){hide(MG,n);return}
    const dx=g.tx-g.x,dz=g.tz-g.z,dd=Math.hypot(dx,dz);let y=0,tilt=0;
    if(g.air){const sp=7;if(dd<.3){g.air=0}else{g.x+=dx/dd*sp*dt;g.z+=dz/dd*sp*dt;y=Math.min(2.2,dd*.5)+Math.sin(T*30+g.ph)*.08;g.face=(dx*rx+dz*rz)>=0?1:-1}}
    else{g.w-=dt;if(g.w<=0){g.w=rnd(.5,2.2);if(Math.random()<.6){g.tx=g.x+rnd(-1.6,1.6);g.tz=g.z+rnd(-1.6,1.6)}}
     if(dd>.12){g.x+=dx/dd*1.5*dt;g.z+=dz/dd*1.5*dt;y=Math.abs(Math.sin(T*11+g.ph))*.16;g.face=(dx*rx+dz*rz)>=0?1:-1}else tilt=Math.max(0,Math.sin(T*3.2+g.ph))>.75?.6:0}     // stehen bleiben = picken
    const sz=.8,cell=t.season==='winter'&&g.k===0?1:g.k;if(MG.userData.cell[n]!==cell){MG.userData.cell[n]=cell;MG.geometry.attributes.aCell.needsUpdate=true}
    D.position.set(g.x-rx*sz/2*g.face,y+.02+sz*.5*Math.cos(el),g.z-rz*sz/2*g.face);D.rotation.set(Math.PI/2-el,yw,0);D.scale.set(sz*g.face,1,sz*(1-tilt*.3));D.updateMatrix();MG.setMatrixAt(n,D.matrix);MG.setColorAt(n,COL.set(0xffffff).multiplyScalar(kd))});
   MG.instanceMatrix.needsUpdate=true;if(MG.instanceColor)MG.instanceColor.needsUpdate=true}
  MB.instanceMatrix.needsUpdate=true;if(MB.instanceColor)MB.instanceColor.needsUpdate=true;for(const m of[MVb,MVw,MSh]){m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true}
  blueten(dt,t,c,day&&!rain&&!windy&&t.season==='fruehling',area);
  // Laub im Herbst, sonst nichts (Blütenblätter im Frühling: siehe blueten); an windigen Tagen fegen Blätter quer durchs Bild
  const pc=t.season==='herbst'?[0xe08a2c,0xc8502e,0xe3b53a]:null,pN=windy?Math.round(Math.min(NP,18*SI.k)):t.season==='herbst'?Math.round(Math.min(NP,16*SI.k)):area==='wald'?0:9,wind=wet==='nebel'?.5:1.6;
  for(let k=0;k<NP;k++){const p=pet[k];if(k>=pN){hide(MP,k);continue}
   if(windy&&day){const wc=t.season==='winter'?[0xffffff,0xe8eef6,0xffffff]:t.season==='herbst'?[0xe08a2c,0xc8502e,0xe3b53a]:[0x6fb23e,0x9fd058,0xe6d27a];
    p.y+=Math.sin(T*3+p.ph)*1.2*dt-.25*dt;p.x+=(9+Math.sin(T*.7+p.ph)*4)*dt;p.z+=Math.cos(T*1.3+p.ph)*1.5*dt;if(p.y<.1||p.y>9||p.x-c.x>SI.w*1.45){p.x=c.x-rnd(1,1.55)*SI.w;p.z=c.z+rnd(-1.2,1.2)*SI.t;p.y=rnd(.5,7)}
    put(MP,k,p.x,p.y,p.z,T*5+p.ph,Math.sin(T*6+p.ph)*1.4,p.s*1.5,p.s,wc[k%3],kd,Math.sin(T*4+p.ph));continue}
   if(!pc||rain||!day){hide(MP,k);continue}
   p.y-=.75*dt;p.x+=(wind+Math.sin(T*1.1+p.ph)*.9)*dt;p.z+=Math.cos(T*.9+p.ph)*.6*dt;
   if(p.y<.05||p.x-c.x>SI.w*1.35){p.x=c.x+rnd(-1.35,1)*SI.w;p.z=c.z+rnd(-1.1,1.1)*SI.t;p.y=rnd(5,10)}
   put(MP,k,p.x,p.y,p.z,T*1.7+p.ph,Math.sin(T*2.4+p.ph)*1.2,p.s*1.05,p.s*.88,pc[k%3],kd,Math.sin(T*1.9+p.ph)*.8)}
  MP.instanceMatrix.needsUpdate=true;if(MP.instanceColor)MP.instanceColor.needsUpdate=true;
  gluehen(dt,t,c,night&&!rain&&!windy&&wet!=='nebel');
  // Wolkenschatten nur bei Sonne/Wolken/Wind am Tag
  const cOn=day&&(wet==='sonne'||wet==='wolken'||wet==='wind'),b=bounds(),span=(b.x1-b.x0)+160;
  // Der Schatten wird im Bodenmaterial gerechnet und läuft so auch über Hügel und Erdwälle
  if(WORLD.cloudShade){if(cOn)for(const u of clouds){u.ox+=u.v*(windy?4:1)*dt;if(u.ox>span/2)u.ox=-span/2;u.x=(b.x0+b.x1)/2+u.ox;u.z=(b.z0+b.z1)/2+u.oz}WORLD.cloudShade(cOn?clouds:null,(wet==='wolken'?.26:.19)*lit)}
  snd(dt,t);fx(dt)}

 /* ---------- GLÜHWÜRMCHEN ----------
    Jedes ist ein kleiner Käfer mit hellem Hinterleib, weichem Schein, Leuchtspur und Lichtfleck im Gras. Die Männchen fliegen in Schleifen und leuchten auf und ab,
    die Weibchen sitzen im Gras und glimmen ruhig vor sich hin. Jedes hat seinen festen Platz: Ein Raster (WRA) liegt über der ganzen Gegend, in jedem Feld wohnt eins, ab und zu zwei. So leuchtet es überall, nicht nur an einer Stelle.
    Gerechnet und gezeichnet werden nur die im Bild. */
 const NW=48,WSP=7,WRA=9;let MW=null;const wurm=[],_qk=new THREE.Quaternion(),_qx=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1,0,0),Math.PI/2),_re=new THREE.Vector3(),weich=(a,b,x)=>{x=CORE.clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
 function wurmBild(x){const kreis=(cx,r,st)=>{const g=x.createRadialGradient(cx,32,0,cx,32,r);st.forEach(([p,c])=>g.addColorStop(p,c));x.fillStyle=g;x.fillRect(cx-32,0,64,64)};
  kreis(32,32,[[0,'rgba(255,255,235,1)'],[.16,'rgba(255,255,190,1)'],[.3,'rgba(225,255,110,.75)'],[.55,'rgba(180,245,60,.18)'],[1,'rgba(160,240,50,0)']]);   // Lichtpunkt
  kreis(96,31,[[0,'rgba(255,255,255,.55)'],[.25,'rgba(255,255,255,.3)'],[.6,'rgba(255,255,255,.08)'],[1,'rgba(255,255,255,0)']])}                                   // Schein
 const wurmFrei=(x,z)=>!(WORLD.isBlocked&&WORLD.isBlocked(area,x,z))&&!(WORLD.wegBei&&WORLD.wegBei(area,x,z));
 function wurmPlatz(w){for(let i=0;i<14;i++){w.hx=w.rx+rnd(-.42,.42)*WRA;w.hz=w.rz+rnd(-.42,.42)*WRA;if(wurmFrei(w.hx,w.hz)){w.ok=1;break}w.ok=0}
  w.x=w.hx;w.z=w.hz;w.y=w.sitz?.16:rnd(.5,1.2);w.sp=[];w.an=0;w.t=rnd(-1,9)}
 function wurmRaster(){const b=bounds(),nx=Math.round((b.x1-b.x0)/WRA),nz=Math.round((b.z1-b.z0)/WRA);wurm.length=0;wurm.area=area;
  for(let i=0;i<nx;i++)for(let j=0;j<nz;j++)for(let k=Math.random()<.2?2:1;k--;)wurm.push({rx:b.x0+(i+.5)*(b.x1-b.x0)/nx,rz:b.z0+(j+.5)*(b.z1-b.z0)/nz,fr:(i+j)%2===0&&!k,sitz:Math.random()<.2,ph:rnd(0,6.283),h:rnd(0,6.283),d:rnd(3.4,5.6),v:rnd(.75,1.15),far:Math.random()*4|0,da:0,st:0})}
 function gluehen(dt,t,c,an){if(!MW){if(!an)return;const tx=tex(128,64,wurmBild);MW=cloud(tx,NW*(3+WSP),2,{add:true});MW.renderOrder=4}
  MW.visible=an&&L.on;if(!MW.visible)return;if(wurm.area!==area)wurmRaster();const so=t.season==='sommer',fr=t.season==='fruehling',cam=WORLD.camera;_qk.copy(cam.quaternion).multiply(_qx);_re.set(1,0,0).applyQuaternion(cam.quaternion);let n=0;
  // cell 0 = Lichtpunkt, 1 = Schein; flach = liegt am Boden
  const male=(x,y,z,s,hex,k,cell,flach)=>{if(k<.012||n>=MW.count)return;D.scale.set(s,1,s);if(flach){D.position.set(x-s/2,y,z);D.quaternion.identity()}else{D.position.set(x-_re.x*s/2,y-_re.y*s/2,z-_re.z*s/2);D.quaternion.copy(_qk)}D.updateMatrix();MW.setMatrixAt(n,D.matrix);MW.setColorAt(n,COL.set(hex).multiplyScalar(k));MW.userData.cell[n]=cell;n++};
  for(const w of wurm){if(!(so||fr&&w.fr)||Math.abs(w.rx-c.x)>SI.w+WRA||Math.abs(w.rz-c.z)>SI.t*1.15+WRA){w.da=0;continue}
   if(!w.da){w.da=1;if(!w.ok||!wurmFrei(w.hx,w.hz))wurmPlatz(w)}if(!w.ok)continue;w.t+=dt;   // im Frühling nur jedes zweite Feld
   // Leuchten: langsam an, ruhig halten, sanft aus; kurz vor dem Verlöschen ein leises Flackern
   const u=((w.t+w.ph*3)%w.d)/w.d,g=w.sitz?.55+.3*Math.sin(w.t*1.1+w.ph)+.06*Math.sin(w.t*7+w.ph):weich(.02,.16,u)*(1-weich(.5,.74,u))*(1-.12*Math.sin(w.t*19)*weich(.4,.6,u));w.an+=(g-w.an)*Math.min(1,dt*9);
   if(!w.sitz){// Schleifen um den eigenen Platz: beim Leuchten steigt es im Bogen auf, im Dunkeln sinkt es und sucht sich eine neue Richtung
    const zu=Math.atan2(w.hx-w.x,w.hz-w.z),ab=Math.hypot(w.hx-w.x,w.hz-w.z);let dh=Math.atan2(Math.sin(zu-w.h),Math.cos(zu-w.h));w.h+=(dh*Math.min(1,Math.max(0,ab-1)*.7)+Math.sin(w.t*.9+w.ph)*1.5+Math.sin(w.t*2.3+w.ph*2)*.7)*dt;
    const v=w.v*(.55+.6*w.an);w.x+=Math.sin(w.h)*v*dt;w.z+=Math.cos(w.h)*v*dt;const ho=.55+.35*Math.sin(w.ph*5)+(w.an*.75-.1)+.12*Math.sin(w.t*2.7+w.ph);w.y+=(ho-w.y)*Math.min(1,dt*1.4)+Math.sin(w.t*11+w.ph)*.05*dt}
   w.st-=dt;if(w.st<=0){w.st=.075;w.sp.unshift([w.x,w.y,w.z,w.an]);if(w.sp.length>WSP)w.sp.pop()}
   const k=w.an,ton=[0xd8ff62,0xeaff70,0xc4f552,0xffe978][w.far];
   if(!w.sitz)for(let q=1;q<w.sp.length;q++){const s=w.sp[q],f=1-q/(WSP+.5);male(s[0],s[1],s[2],.2*f+.05,ton,s[3]*f*f*.42,0)}
   const fern=1+Math.max(0,cam.position.y-22)*.022;male(w.x,w.y,w.z,(w.sitz?.9:1.5)*(.8+.2*k)*fern,ton,k*.62,1);male(w.x,w.y,w.z,(w.sitz?.2:.24+.05*k)*fern,0xffffff,k*1.25,0);male(w.x,.09,w.z,w.sitz?1.1:1.9-w.y*.3,ton,k*(w.sitz?.3:.24/(.6+w.y)),1,1)}
  for(;n<NW*(3+WSP);n++)hide(MW,n);MW.geometry.attributes.aCell.needsUpdate=true;MW.instanceMatrix.needsUpdate=true;if(MW.instanceColor)MW.instanceColor.needsUpdate=true}

 /* ---------- Lichtstimmung über dem Bild: kräftigere Farben, Vignette, Sonnenschein von der Sonnenseite, Lichtstrahlen am Morgen/Abend ----------
    Läuft als Ebene des Browsers über der 3D-Ansicht (kostet fast keine Rechenleistung). */
 let FX=null,fxT=0;
 function fxInit(){const cv=document.getElementById('cv');if(!cv||FX)return;const st=document.createElement('style');
  st.textContent='#atmo{position:fixed;inset:0;pointer-events:none;overflow:hidden}#atmo i{position:absolute;inset:0;display:block}'+
   '#blitz{position:absolute;inset:0;opacity:0;mix-blend-mode:screen;background:radial-gradient(ellipse 62% 46% at var(--x,50%) -4%,rgba(214,226,255,.95),rgba(150,176,255,.42) 42%,rgba(120,150,255,0) 72%),linear-gradient(rgba(170,190,255,.34),rgba(150,175,255,.1) 45%,rgba(150,175,255,.05))}#blitz svg{position:absolute;left:0;top:0;width:100%;height:16%;filter:drop-shadow(0 0 7px rgba(150,180,255,.95))}#atmo .gl{mix-blend-mode:screen}#atmo .ry{mix-blend-mode:screen;inset:-30%;background:repeating-linear-gradient(115deg,rgba(255,236,190,0) 0 5%,rgba(255,236,190,.55) 7%,rgba(255,236,190,0) 10% 17%,rgba(255,236,190,.35) 19%,rgba(255,236,190,0) 23%);'+
   '-webkit-mask-image:linear-gradient(160deg,#000 0%,rgba(0,0,0,.5) 35%,transparent 70%);mask-image:linear-gradient(160deg,#000 0%,rgba(0,0,0,.5) 35%,transparent 70%);animation:atmoRy 26s ease-in-out infinite alternate}'+
   '@keyframes atmoRy{from{transform:translateX(-3%)}to{transform:translateX(3%)}}#atmo .vg{background:radial-gradient(ellipse at 50% 45%,rgba(0,0,0,0) 55%,rgba(10,16,40,.34) 100%)}#atmo .tn{mix-blend-mode:soft-light}';
  document.head.appendChild(st);const d=document.createElement('div');d.id='atmo';d.innerHTML='<i class="tn"></i><i class="gl"></i><i class="ry"></i><i class="vg"></i>';cv.insertAdjacentElement('afterend',d);
  FX={cv,d,tn:d.children[0],gl:d.children[1],ry:d.children[2],vg:d.children[3]}}
 function fx(dt){fxT-=dt;if(fxT>0)return;fxT=.4;if(!FX){fxInit();if(!FX)return}const a=WORLD.atmo?WORLD.atmo():null;
  if(!L.on||!a||a.lvl==='niedrig'){FX.d.style.display='none';FX.cv.style.filter='';return}FX.d.style.display='';
  const n=a.night,g=a.gold,sun=a.sunK*(1-n),c=WORLD.camera;
  FX.cv.style.filter=`saturate(${(1.28+.06*g-.16*n).toFixed(2)}) contrast(${(1.1+.02*g).toFixed(2)})`;
  // Sonnenseite auf dem Bildschirm: Sonnenrichtung in Kamerakoordinaten
  _v.set(a.sun[0],a.sun[1],a.sun[2]).transformDirection(c.matrixWorldInverse);const sx=50+_v.x*60,sy=Math.max(-25,18-_v.y*45);
  FX.gl.style.background=`radial-gradient(ellipse at ${sx.toFixed(0)}% ${sy.toFixed(0)}%,rgba(255,${(214-60*g)|0},${(150-70*g)|0},${(.07*sun+.3*g*(1-n)).toFixed(3)}) 0%,rgba(255,200,140,0) 62%)`;
  FX.ry.style.opacity=(g*(1-n)*.5*a.sunK).toFixed(3);FX.ry.style.transform=_v.x>0?'scaleX(-1)':'';
  FX.tn.style.background=n>.5?`rgba(40,70,160,${(.22*n).toFixed(3)})`:`rgba(255,${(200-50*g)|0},${(120-40*g)|0},${(.05+.13*g).toFixed(3)})`}

 /* ---------- Geräusche (alles im Gerät erzeugt, keine Dateien) ---------- */
 let AC=null,master=null,noise=null,windG=null,nextChirp=2,nextAnimal=9;
 function audio(){if(AC||!L.sound)return;const K=window.AudioContext||window.webkitAudioContext;if(!K)return;try{AC=new K()}catch(e){return}
  master=AC.createGain();master.gain.value=.5;master.connect(AC.destination);
  const buf=AC.createBuffer(1,AC.sampleRate*2,AC.sampleRate),d=buf.getChannelData(0);let l=0;for(let i=0;i<d.length;i++){l=l*.98+(Math.random()*2-1)*.02;d[i]=l*6}
  noise=buf;const src=AC.createBufferSource();src.buffer=buf;src.loop=true;const f=AC.createBiquadFilter();f.type='lowpass';f.frequency.value=420;windG=AC.createGain();windG.gain.value=0;
  src.connect(f);f.connect(windG);windG.connect(master);src.start()}
 // Donner: kurzer Knall, dann langes tiefes Grollen
 function donner(wann,v){if(!AC||!L.sound||!noise)return;const t0=AC.currentTime+wann;const g0=(f,vol,an,ab,st)=>{const s=AC.createBufferSource(),q=AC.createBiquadFilter(),g=AC.createGain();s.buffer=noise;s.loop=true;q.type='lowpass';q.frequency.setValueAtTime(f,t0+st);q.frequency.exponentialRampToValueAtTime(Math.max(50,f*.3),t0+st+ab);g.gain.setValueAtTime(.0001,t0+st);g.gain.exponentialRampToValueAtTime(vol*v,t0+st+an);g.gain.exponentialRampToValueAtTime(.0001,t0+st+ab);s.connect(q);q.connect(g);g.connect(AC.destination);s.start(t0+st);s.stop(t0+st+ab+.1)};
  if(v>.8)g0(1400,.3,.02,.5,0);g0(190,.6,.12,2.6,.05);g0(110,.5,.5,3.4,.7);g0(150,.28,.3,1.8,1.5)}
 function tone(f0,f1,dur,vol=.12,type='sine',when=0){if(!AC||!L.sound)return;const t0=AC.currentTime+when,o=AC.createOscillator(),g=AC.createGain();o.type=type;
  o.frequency.setValueAtTime(f0,t0);o.frequency.exponentialRampToValueAtTime(Math.max(30,f1),t0+dur);g.gain.setValueAtTime(.0001,t0);g.gain.exponentialRampToValueAtTime(vol,t0+.012);
  g.gain.exponentialRampToValueAtTime(.0001,t0+dur);o.connect(g);g.connect(master);o.start(t0);o.stop(t0+dur+.03)}
 function thud(vol=.2,freq=900,dur=.07,when=0){if(!AC||!L.sound||!noise)return;const t0=AC.currentTime+when,s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=noise;
  f.type='bandpass';f.frequency.value=freq;f.Q.value=1.2;g.gain.setValueAtTime(vol,t0);g.gain.exponentialRampToValueAtTime(.0001,t0+dur);s.connect(f);f.connect(g);g.connect(master);s.start(t0,Math.random());s.stop(t0+dur+.02)}
 const chirp=()=>{const b=rnd(2400,3800),n=2+(Math.random()*4|0);for(let i=0;i<n;i++)tone(b*rnd(.9,1.15),b*rnd(1.1,1.5),rnd(.05,.11),.035,'sine',i*rnd(.09,.14))};
 const cluck=()=>{for(let i=0;i<3;i++)tone(520,300,.07,.05,'square',i*.13);tone(700,420,.16,.05,'square',.42)};
 const moo=()=>{tone(150,118,1.1,.07,'sawtooth');tone(300,236,1.1,.025,'sine')};
 const oink=()=>{for(let i=0;i<2;i++){tone(190,120,.14,.06,'sawtooth',i*.2);thud(.05,500,.1,i*.2)}};
 const cricket=()=>{for(let i=0;i<5;i++)tone(4300,4300,.03,.02,'sine',i*.055)};
 const SFX={/* Rotkehlchen: perlende, fallende Töne */vogel:(v=.8)=>{const T=[3900,4600,3500,5100,4200,3300,3900,2900,4400,3600];T.forEach((f,i)=>tone(f*rnd(.97,1.03),f*rnd(.8,1.25),rnd(.05,.12),.03*v,'sine',i*.095+rnd(0,.03)))},
  /* Windbö: schwillt an und ab */boe:(v=.8)=>{for(let i=0;i<34;i++){const k=Math.sin(Math.PI*i/33);thud(.05*v*k,300+620*k+rnd(-60,60),.26,i*.1)}},hofglocke:()=>[0,430,900].forEach((d,i)=>setTimeout(()=>{const v=.13-i*.035;tone(1175,1172,1.5,v,'sine');tone(2820,2815,.9,v*.42,'sine');tone(3560,3550,.5,v*.25,'triangle');thud(.03,3200,.03)},d)),klingel:()=>[0,1,2,5,6,7].forEach(i=>setTimeout(()=>{tone(i%2?2350:2090,i%2?2350:2090,.16,.022,'triangle');tone(4180,4180,.09,.008,'sine')},i*62)),tropf:()=>tone(900+Math.random()*500,1500,.06,.035,'sine'),knirsch:()=>thud(.09,1500+Math.random()*700,.05),stern:()=>[784,1047,1319,1568].forEach((f,i)=>setTimeout(()=>{tone(f,f,.34,.09,'triangle');tone(f*2,f*2,.2,.03,'sine')},i*85)),platsch:()=>{thud(.22,900,.1);tone(300,140,.16,.07);tone(620,980,.07,.04,'sine',.1)},plop:()=>tone(420,760,.09,.1),pop:()=>{tone(520,980,.1,.11);tone(980,1300,.08,.06,'sine',.07)},coin:()=>{tone(1320,1320,.07,.08,'triangle');tone(1760,1760,.16,.08,'triangle',.07)},
  level:()=>[523,659,784,1047].forEach((f,i)=>tone(f,f,.22,.1,'triangle',i*.11)),talk:()=>{tone(300,380,.06,.05,'triangle');tone(380,330,.07,.05,'triangle',.07)},
  step:()=>thud(.05,300,.05),
  // Waldtiere (nur im neuen Wald): Specht, Waldkauz, Frosch
  // Stern kommt in der Leiste an: jeder ein Stück höher
  muenze:n=>{const f=2100*Math.pow(1.0595,Math.min(9,(n|0)*1.5));tone(f,f*.995,.13,.04,'triangle');tone(f*1.52,f*1.51,.2,.022,'sine',.02);thud(.05,3200,.02)},
  xp:n=>{const f=880*Math.pow(1.0595,Math.min(12,(n|0)*2));tone(f,f*1.01,.1,.055,'triangle');tone(f*2,f*2,.07,.02,'sine',.02)},
  // Trecker der Großlieferung
  hupe:()=>{for(const[f,v]of[[392,.05],[494,.04]]){tone(f,f*.99,.2,v,'sawtooth');tone(f,f*.98,.42,v,'sawtooth',.27)}},
  tuck:()=>{thud(.13,170,.07);thud(.05,420,.04,.09)},
  // Intro: Töne der kleinen Melodie, Telefon, Rotstift, Landbus und Bustür
  note:f=>{tone(f,f,1.5,.05,'triangle');tone(f*2,f*2,.9,.014,'sine')},bass:f=>tone(f*2,f*2,2.2,.04,'sine'),brumm:()=>{for(let i=0;i<7;i++)thud(.12,150,.07,i*.11)},kratz:()=>thud(.035,3400,.09),diesel:()=>{thud(.1,120,.09);thud(.05,240,.06,.08)},zisch:()=>{thud(.16,3800,.5);thud(.1,5200,.7,.05);thud(.12,600,.08,.62)},
  specht:()=>{for(let i=0;i<9;i++)thud(.055,1250,.022,i*.058)},uhu:()=>{tone(392,370,.34,.05);tone(372,366,.12,.035,'sine',.72);tone(400,352,.62,.055,'sine',.9)},quak:()=>{for(let i=0;i<2;i++)tone(168,128,.13,.035,'sawtooth',i*.2)},
  // Abbauen: Axt, Spitzhacke, Säge, Schaufel, Rupfen, Umfallen, Aufheben
  tuer:()=>{thud(.1,900,.05);for(let i=0;i<5;i++)tone(330+i*22,300+i*26,.09,.012,'sawtooth',.1+i*.085)},tuerzu:()=>{thud(.3,260,.1);thud(.1,1500,.04,.02)},axt:()=>{thud(.3,620,.07);thud(.12,1900,.03)},pick:()=>{thud(.2,2400,.04);tone(2100,1700,.09,.045,'triangle');thud(.14,700,.06,.02)},saege:()=>thud(.13,1500,.16),/* Holz und Seil unter Last */knarz:(v=.3)=>{for(let i=0;i<7;i++)tone(150+34*i+Math.random()*26,120+30*i,.045,.05*v+.008,'sawtooth',i*.038+Math.random()*.012);thud(.05*v,420,.2)},plopp:(v=.5)=>{tone(330,760,.09,.16*v);thud(.1*v,700,.05)},grunz:(v=.35)=>{for(let i=0;i<2;i++){tone(170,112,.13,.13*v,'sawtooth',i*.19);thud(.12*v,480,.1,i*.19)}},quiek:(v=.4)=>{tone(720,1240,.1,.12*v,'triangle');tone(1240,860,.13,.1*v,'triangle',.1)},wuff:(v=.4)=>{tone(330,190,.12,.26*v,'triangle');thud(.2*v,520,.09)},schaufel:()=>{thud(.14,1100,.12);thud(.16,380,.12,.16)},tipp:()=>{thud(.12,1100,.04)},klopf:()=>{thud(.26,820,.06);tone(210,150,.08,.07,'triangle')},blatt:()=>{thud(.06,3600,.16);thud(.075,2300,.24,.13);thud(.04,3000,.1,.38);thud(.09,700,.05,.56)},wisch:()=>{thud(.11,2300,.2);thud(.07,1300,.16,.08)},schnipp:()=>{thud(.1,3400,.05);tone(2600,1900,.06,.03,'triangle');thud(.12,2500,.05,.05)},schnapp:()=>{thud(.2,2700,.07);tone(2200,1300,.12,.05,'triangle');thud(.2,1100,.1,.05);thud(.12,2600,.14,.09)},rupf:()=>{thud(.12,2600,.09);thud(.08,1500,.06,.05)},fall:()=>{thud(.42,190,.28);thud(.22,900,.16,.03);thud(.12,2300,.2,.06)},bruch:()=>{thud(.26,520,.12);thud(.2,1200,.08,.07);thud(.16,760,.1,.15)},heben:()=>{thud(.1,500,.07);tone(330,520,.12,.05,'sine',.05)},build:()=>{thud(.2,700,.09);tone(660,880,.14,.08,'triangle',.08);tone(880,1320,.2,.08,'triangle',.2)},sleep:()=>[392,330,262].forEach((f,i)=>tone(f,f,.5,.07,'sine',i*.35))};
 const play=(n,v)=>{audio();if(AC&&AC.state==='suspended')AC.resume();SFX[n]&&SFX[n](v)};
 function snd(dt,t){if(!AC||!L.sound){if(windG)windG.gain.value=0;return}
  const wet=WORLD.filmBild&&!WORLD.filmWetter?'sonne':CORE.weather(t.dayIndex,t.h);const gu=wet==='wind'?.2+.14*Math.sin(T*.7)*Math.sin(T*.23+1):0;windG.gain.value+=((wet==='gewitter'?.3+.05*Math.sin(T*.6):wet==='regen'?.16:wet==='hagel'?.2:wet==='wind'?.22+gu:wet==='schnee'?.05:.035)-windG.gain.value)*Math.min(1,dt*2);
  if(L.hail&&L.on){snd.h=(snd.h||0)-dt;if(snd.h<=0){snd.h=rnd(.035,.1);const k=HAGEL.staerke();if(Math.random()<.22)tone(rnd(1900,2900),rnd(1500,1800),.035,.028*k,'triangle');else if(Math.random()<.3)thud(rnd(.05,.11)*k,rnd(500,800),.045);else thud(rnd(.04,.12)*k,rnd(2400,4800),.022)}}   // Klackern auf Holz, Ziegeln und Boden
  nextChirp-=dt;if(nextChirp<=0){if(t.isNight){if(t.season!=='winter')cricket();nextChirp=rnd(.5,1.6)}else{if(wet!=='regen'&&t.season!=='winter'||Math.random()<.3)chirp();nextChirp=t.season==='fruehling'?rnd(.8,3):t.season==='sommer'?rnd(1.2,5):t.season==='herbst'?rnd(3,8):rnd(5,12)}}
  nextAnimal-=dt;if(nextAnimal<=0){nextAnimal=rnd(9,22);if(!t.isNight&&WORLD.area==='hof'&&typeof GAME!=='undefined'&&GAME.objects){const o=GAME.objects().filter(x=>x.state==='ok'&&['huehner','kuehe','schweine','trueffel'].includes(x.type));
    if(o.length){const k=o[Math.random()*o.length|0].type;k==='huehner'?cluck():k==='kuehe'?moo():oink()}}}
  if(snd.flock){snd.flock=0;for(let i=0;i<3;i++)tone(1900,1500,.12,.03,'sine',i*.3)}}
 /* Weicher Baustaub: 20 Wölkchen, die beim Fertigwerden rund ums Haus aufsteigen und verwehen */
 const BST=[],STZ={},STW=new Set();function bauStaub(o){if(!MT||!MT.parent)return;if(!BST.length){const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');for(let i=0;i<44;i++){const a=i*2.399,r=Math.sqrt(i/44)*44,x=64+Math.cos(a)*r,y=64+Math.sin(a)*r,h=[255,226,244,205][i%4],q=g.createRadialGradient(x,y,1,x,y,9+(i*7)%13);q.addColorStop(0,`rgba(${h},${h},${h},.34)`);q.addColorStop(1,`rgba(${h},${h},${h},0)`);g.fillStyle=q;g.fillRect(0,0,128,128)}const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;for(let i=0;i<28;i++){const q=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,depthWrite:false,color:['#dcc9a8','#c8b08a','#e6d8bd'][i%3]}));q.raycast=()=>{};q.visible=false;MT.parent.add(q);BST.push({q,t:9,d:1})}}
  BST.id=o.id;BST.t=STZ[o.id]=performance.now();const w=(o.w||4)/2,d=(o.d||4)/2,h=o.h||3;BST.forEach((s,i)=>{const a=i*2.399,oben=i%3===2;s.t=-.03*(i%7);s.d=1.9+.12*(i%7);s.a=a;if(i<18){   // Vorhang vor dem Haus: drei Reihen übereinander, damit man den Wechsel dahinter nicht sieht
    const q=i%6,z=i/6|0;s.x=o.x+(q-2.5)/2.5*w*1.05+(z%2?.25:-.2);s.z=o.z+d*(z===2?.5:1)+.7-z*.2;s.y=.45+z*h*.42;s.t=-.02*(i*7%9);s.a=q/5*3.14;s.g=Math.min(5,1.5+w*.68)}
   else{s.x=o.x+Math.cos(a)*w*(oben?.7:1.05);s.z=o.z+Math.sin(a)*d*(oben?.7:1.05)+.3;s.y=oben?h*.75:.35+h*.3*(i%2);s.g=Math.min(2.6,1.1+w*.35)}})}
 // true = der Staub steigt gerade erst auf, mit dem Wechsel noch kurz warten. weiter() meldet sich, sobald er dicht ist
 const staubVor=(o,weiter)=>{if(!MT||!MT.parent||!L.on||document.hidden||WORLD.area!==(o.area||'hof'))return false;const n=performance.now(),jung=n-(STZ[o.id]||-1e9);if(jung<3000)return jung<480;if(STW.has(o.id))return true;
  // Werden zwei Gebäude zugleich fertig, kommt eins nach dem anderen dran. Für jedes läuft höchstens ein Zeitgeber
  const andere=BST.id!==o.id?1200-(n-(BST.t||-1e9)):0,zeit=ms=>{STW.add(o.id);setTimeout(()=>{STW.delete(o.id);weiter()},ms)};if(andere>0){zeit(andere);return true}bauStaub(o);/* Bauteil und Holzstapel von Kalle und Benno verschwinden im selben Staub */if(typeof BAUSPIEL!=='undefined')for(const p of BAUSPIEL.wand(o.id))puff(p[0],p[1],p[2],1.75,2.1,4);zeit(500);return true};
 /* Weiche Wölkchen für die Bau-Szenen (Vorrat von 30, werden reihum benutzt) */
 const PUF=[];let pufN=0;const puff=(x,y,z,g,d,f)=>{if(!MT||!MT.parent)return;if(!PUF.length){const c=document.createElement('canvas');c.width=c.height=96;const k=c.getContext('2d');for(let i=0;i<30;i++){const a=i*2.399,r=Math.sqrt(i/30)*27,x0=48+Math.cos(a)*r,y0=48+Math.sin(a)*r,h=[255,238,250,226][i%4],q=k.createRadialGradient(x0,y0,1,x0,y0,10+(i*7)%9);q.addColorStop(0,`rgba(${h},${h},${h},.42)`);q.addColorStop(1,`rgba(${h},${h},${h},0)`);k.fillStyle=q;k.fillRect(0,0,96,96)}const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;for(let i=0;i<30;i++){const q=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,depthWrite:false}));q.raycast=()=>{};q.visible=false;MT.parent.add(q);PUF.push({q,t:9,d:1})}}
  const s=PUF[pufN++%30];s.x=x;s.y=y;s.z=z;s.g=g;s.d=d;s.t=0;s.a=pufN*2.4;s.q.material.color.set(['#fdf6e6','#f3e8d2','#e9dcc2','#eaf7ff','#e0cfb0'][f||0])};
 const pufTakt=dt=>{for(const s of PUF){if(s.t>s.d){s.q.visible=false;continue}s.t+=dt;const k=Math.min(1,s.t/s.d),v=1-Math.exp(-s.t*4);s.q.visible=true;s.q.position.set(s.x+Math.cos(s.a)*.12*v,s.y+.22*v,s.z);s.q.scale.setScalar(s.g*(.55+.6*v));s.q.material.rotation=s.a+s.t*.4;s.q.material.opacity=.95*Math.min(1,s.t/.1)*(1-Math.max(0,(k-.4)/.6))}};
 const staubTakt=dt=>{pufTakt(dt);for(const s of BST){if(s.t>s.d){s.q.visible=false;continue}s.t+=dt;if(s.t<0)continue;const k=Math.min(1,s.t/s.d),v=1-Math.exp(-s.t*3);s.q.visible=true;s.q.position.set(s.x+Math.cos(s.a)*v*.7,s.y+v*.35+s.t*.12,s.z+Math.sin(s.a)*v*.6);s.q.scale.setScalar(s.g*(.6+.9*v));s.q.material.rotation=s.a+s.t*.2;s.q.material.opacity=.85*Math.min(1,s.t/.32)*(1-Math.max(0,(k-.34)/.66))}};
 function hooks(){addEventListener('pointerdown',()=>{audio();if(AC&&AC.state==='suspended')AC.resume()},{passive:true});
  let lastCoin=0;CORE.on('pick',()=>play('plop'));CORE.on('teleport',e=>{play('pop');if(!MT||!e||!e.from)return;let n=0;const burst=(p,cnt,up,del)=>{for(let j=0;j<cnt&&n<NT;j++,n++){const q=tp[n],a=j/cnt*6.283+rnd(-.3,.3),r=rnd(.5,1.1);q.t=-del-rnd(0,.08);q.d=rnd(.45,.75);q.x=p[0]+Math.cos(a)*r*.4;q.z=p[1]+Math.sin(a)*r*.4;q.y=rnd(.2,1.6);q.vx=Math.cos(a)*r*1.6;q.vz=Math.sin(a)*r*1.6;q.vy=up*rnd(.8,2.2);q.s=rnd(.3,.6);q.c=j%3?0xffe08a:0xffffff}};burst(e.from,12,2.2,0);burst(e.to,18,1.2,.14)});CORE.on('job:done',()=>play('pop'));CORE.on('platsch',e=>{play('platsch');if(CHARS.staub)CHARS.staub(e.x,e.z,.4,9,'wasser')});
  // Ausbau: Hämmern und Staubwolken am Gerüst, zum Schluss Funken
  const bauAn=e=>{if(e.wartet)return;const o=e.ort||(GAME.objects()||[]).find(q=>q.id===e.id);if(!o||!MT)return;const w=(o.w||4)*.4,d=(o.d||4)*.4,wolke=(cnt,up,fb,g=0)=>{for(let n=0;n<Math.min(cnt,NT);n++){const q=tp[n],a=n/cnt*6.283;q.t=-rnd(0,.25);q.d=rnd(.5,.9);q.x=o.x+Math.cos(a)*w;q.z=o.z+Math.sin(a)*d;q.y=rnd(.2,2.4);q.vx=Math.cos(a)*.9;q.vz=Math.sin(a)*.9;q.vy=up*rnd(.6,1.6);q.s=rnd(.35,.8);q.c=fb[n%fb.length];if(g){q.s=rnd(.14,.3);q.y=rnd(.3,(o.h||2.4)*.9);q.x=o.x+Math.cos(a)*w*1.3;q.z=o.z+Math.sin(a)*d*1.3}}};
   // Fertig: Eine Staubwolke hüllt den Wechsel vom Gerüst zum fertigen Haus ein, dazu Funken
   if(e.fertig){play('level');wolke(30,1.8,[0xffe08a,0xffffff,0xffc94a],1);if((o.w||0)>=2&&!(performance.now()-(STZ[o.id]||-1e9)<3000))bauStaub(o);return}for(let k=0;k<5;k++)setTimeout(()=>{if(k)for(let i=0;i<3;i++)setTimeout(()=>play(i%2?'klopf':'tipp'),i*230);wolke(12,.7,[0xd8c3a0,0xc7ae88,0xefe2c8])},150+k*900)};CORE.on('ausbau',bauAn);CORE.on('baulos',e=>{if((GAME.view(e.id)||{}).upgrading)bauAn(e)});
  CORE.on('levelup',()=>play('level'));CORE.on('dialog',()=>play('talk'));CORE.on('scene',()=>play('talk'));CORE.on('sleep',()=>play('sleep'));
  CORE.on('coins',()=>{const n=performance.now();if(n-lastCoin>400){lastCoin=n;play('coin')}});CORE.on('objs',d=>{if(d&&d.added&&d.added.length&&d.added.length<3)play('build')});}
 hooks();
 const set=(k,key,v)=>{if(v===undefined)return L[k];L[k]=!!v;try{localStorage.setItem(key,v?'1':'0')}catch(e){}if(k==='sound'&&v)audio();return L[k]};
 return{_dbg:{get blt(){return blt},bf,pet,SI,flock,gb,sw,bird,wurm},update,play,donner,staubVor,puff,_neuAC:()=>{AC=null;audio()},enabled:v=>set('on','hof2-leben',v),sound:v=>set('sound','hof2-ton',v)}})();
