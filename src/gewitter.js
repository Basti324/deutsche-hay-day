/* ===== GEWITTER: starker Regen, Blitze, Donner (23.12.2026, vorerst nur im Testhof, wartet auf Abnahme) =====
   Macht nichts kaputt. Blitze schlagen immer abseits von Häusern und Figuren ein, der Donner kommt je nach Entfernung etwas später.
   Höchstens zwei sanfte Aufhellungen je Blitz, kein schnelles Flackern. */
const GEWITTER=(()=>{
 const NR=110;let B=null,G=null,R=null,D=null,da=0,naechst=3,hell=0,t=9,dauer=.5,FL=[];const rnd=(a,b)=>a+Math.random()*(b-a),ri=[];
 function bau(){D=new THREE.Object3D();const sc=WORLD.scene,add=THREE.AdditiveBlending;
  B=new THREE.Mesh(new THREE.BufferGeometry(),new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:THREE.DoubleSide,toneMapped:false,fog:false,blending:add}));B.frustumCulled=false;B.renderOrder=8;B.visible=false;B.name='hagel';sc.add(B);
  const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),q=x.createRadialGradient(64,64,0,64,64,64);q.addColorStop(0,'rgba(240,246,255,1)');q.addColorStop(.25,'rgba(190,215,255,.6)');q.addColorStop(1,'rgba(120,160,255,0)');x.fillStyle=q;x.fillRect(0,0,128,128);
  G=new THREE.Mesh(new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false,toneMapped:false,fog:false,blending:add}));G.visible=false;G.renderOrder=7;G.name='hagel';sc.add(G);
  // Tropfen, die auf dem Boden zerspringen
  const k=document.createElement('canvas');k.width=k.height=64;const y=k.getContext('2d');y.strokeStyle='rgba(235,246,255,.95)';y.lineWidth=5;y.beginPath();y.arc(32,32,24,0,7);y.stroke();y.fillStyle='rgba(235,246,255,.9)';y.beginPath();y.arc(32,32,4,0,7);y.fill();
  R=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(k),transparent:true,opacity:.5,depthWrite:false}),NR);R.frustumCulled=false;R.renderOrder=3;R.name='hagel';for(let i=0;i<NR;i++)ri.push({t:Math.random(),d:1});sc.add(R)}
 // gezackter Blitz als Band, das zur Kamera schaut: heller Kern, bläulicher Saum, zwei bis vier Äste
 function zack(x,z,h){const p=[],f=[],c=WORLD.camera.position,yw=Math.atan2(c.x-x,c.z-z),ux=Math.cos(yw),uz=-Math.sin(yw);
  const band=(L,w,col,a)=>{for(let i=0;i<L.length-1;i++){const[A,C]=[L[i],L[i+1]],k0=w*(1-i/L.length*.45),k1=w*(1-(i+1)/L.length*.45),V=(q,s,k)=>[x+ux*(q[0]+s*k),q[1],z+uz*(q[0]+s*k)];for(const q of[V(A,-1,k0),V(A,1,k0),V(C,1,k1),V(A,-1,k0),V(C,1,k1),V(C,-1,k1)]){p.push(...q);f.push(col[0]*a,col[1]*a,col[2]*a)}}};
  const weg=(sx,sy,ex,ey,n,str)=>{const L=[];for(let i=0;i<=n;i++){const u=i/n;L.push([sx+(ex-sx)*u+(i&&i<n?rnd(-str,str):0),sy+(ey-sy)*u])}return L};
  const H=weg(rnd(-4,4),h,0,.05,30,.62),ast=[H];for(let i=0,n=2+Math.floor(Math.random()*3);i<n;i++){const q=H[6+Math.floor(Math.random()*19)],s=Math.random()<.5?-1:1;ast.push(weg(q[0],q[1],q[0]+s*rnd(2.5,5.5),Math.max(1.5,q[1]-rnd(3,7)),9,.34))}
  ast.forEach((L,i)=>{band(L,i?.2:.42,[.25,.42,1],i?.35:.5);band(L,i?.045:.1,[1,1,1],1)});B.geometry.dispose();const g=B.geometry=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(f,3))}
 function blitz(c,si){t=0;dauer=rnd(.45,.65);const nah=Math.random()<.68;let ok=false;if(nah)for(let i=0;i<24&&!ok;i++){const x=c.x+rnd(-.85,.85)*si.w,z=c.z+rnd(-1.05,.25)*si.t;
    if(GAME.objects().some(o=>o.area===WORLD.area&&o.w&&Math.abs(o.x-x)<o.w/2+3&&Math.abs(o.z-z)<o.d/2+3)||CHARS.gruppen().some(g=>g.visible&&Math.hypot(g.position.x-x,g.position.z-z)<6))continue;ok=true;zack(x,z,30);G.position.set(x,.12,z);G.scale.setScalar(9)}
  FL=[ok,rnd(.7,1)*(ok?1:.6)];if(typeof LIFE!=='undefined')LIFE.donner(ok?rnd(.25,.7):rnd(1.2,2.6),ok?1:.5)}
 function update(dt,an,c,si){if(!B){if(!an)return;bau()}da+=((an?1:0)-da)*Math.min(1,dt*.8);t+=dt;
  if(an&&da>.5){naechst-=dt;if(naechst<=0){naechst=rnd(4.5,11);blitz(c,si)}}
  const u=t/dauer,k=u>=1?0:u<.12?1:u<.3?.35:u<.42?.85:(1-u)/.58*.8;hell=k*(FL[1]||0);B.visible=G.visible=!!FL[0]&&k>.02;B.material.opacity=k;G.material.opacity=k*.9;
  const n=Math.round(NR*da*Math.min(1,Math.max(.5,si.k)));R.visible=da>.05;if(R.visible){const s0=.42*Math.max(1,Math.sqrt(si.k));for(let i=0;i<NR;i++){const q=ri[i];q.t+=dt/.42;if(q.t>1){q.t=Math.random()*.25;q.x=c.x+rnd(-1.1,1.1)*si.w;q.z=c.z+rnd(-1.1,1)*si.t;q.s=s0*rnd(.7,1.3);q.da=i<n&&!WORLD.isBlocked(WORLD.area,q.x,q.z)}
   const e=q.da?q.s*(.2+.8*q.t)*(1-q.t*q.t*.6):0;D.position.set(q.x||0,.05,q.z||0);D.scale.setScalar(e);D.updateMatrix();R.setMatrixAt(i,D.matrix)}R.instanceMatrix.needsUpdate=true}}
 return{update,an:()=>da>.3,staerke:()=>da,hell:()=>hell,_blitz:(c,si)=>{if(!B)bau();blitz(c,si)},_halt:v=>{t=v;dauer=1e3}}})();
