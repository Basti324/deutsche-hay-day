/* ===== GEWITTER: starker Regen, Blitze, Donner (23.12.2026, vorerst nur im Testhof, wartet auf Abnahme) =====
   Dauert eine knappe Minute. Es blitzt am Himmel: Der Hof wird hell, am oberen Bildrand leuchtet es auf, der Donner kommt etwas später.
   Ganz selten (etwa jedes siebte Gewitter) schlägt ein Blitz wirklich ein, immer weit weg von Personen und Gebäuden: meist in die Wiese (kurz nackte Erde, dann wächst Gras darüber),
   manchmal in einen Obstbaum, noch seltener in einen Haselnussstrauch. Die tragen danach nicht mehr und müssen weg. Alle außer der Spielfigur bringen sich in Sicherheit.
   Höchstens zwei sanfte Aufhellungen je Blitz, kein schnelles Flackern. */
const GEWITTER=(()=>{
 const NR=110;let B=null,G=null,R=null,D=null,da=0,vor=0,dran=0,naechst=3,hell=0,t=9,dauer=.5,FL=[];const rnd=(a,b)=>a+Math.random()*(b-a),ri=[];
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
  ast.forEach((L,i)=>{band(L,i?.12:.26,[.25,.42,1],i?.35:.5);band(L,i?.03:.07,[1,1,1],1)});B.geometry.dispose();const g=B.geometry=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(f,3))}
 /* Himmel: Leuchten am oberen Bildrand, dazu ein feiner Blitz, der hinter den Wolken verschwindet */
 let HI=null;
 function himmel(ein){if(!HI){HI=document.createElement('div');HI.id='blitz';HI.innerHTML='<svg viewBox="0 0 1000 300" preserveAspectRatio="none"><defs><linearGradient id="blg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".55" stop-color="#dfe8ff" stop-opacity=".8"/><stop offset="1" stop-color="#b9ccff" stop-opacity="0"/></linearGradient></defs><g fill="none" stroke="url(#blg)" stroke-linecap="round" stroke-linejoin="round"></g></svg>';const a=document.getElementById('atmo');(a||document.body).appendChild(HI)}
  HI.firstChild.style.display=ein?'none':'';const x0=rnd(140,860),L=[],weg=(x,y,yb,st,w)=>{let d=`M${x.toFixed(0)} ${y.toFixed(0)}`;const P=[[x,y]];while(y<yb){y+=rnd(12,26);x+=rnd(-st,st);P.push([x,y]);d+=`L${x.toFixed(0)} ${y.toFixed(0)}`}L.push(`<path d="${d}" stroke-width="${w}" vector-effect="non-scaling-stroke"/>`);return P};
  const H=weg(x0,-10,rnd(170,250),24,3.2);for(let i=0,n=2+Math.floor(Math.random()*2);i<n;i++){const q=H[2+Math.floor(Math.random()*(H.length-4))];weg(q[0],q[1],q[1]+rnd(50,110),34,1.6)}
  HI.querySelector('g').innerHTML=L.join('');HI.style.setProperty('--x',(x0/10).toFixed(1)+'%')}
 function blitz(c,si){t=0;dauer=rnd(.45,.65);himmel();FL=[false,rnd(.55,.85)];if(typeof LIFE!=='undefined')LIFE.donner(rnd(.9,2.6),rnd(.45,.75))}
 /* Einschlag: ort = 'wiese' oder 'baum'. Nie näher als 6 m an einer Person, nie näher als 3 m an einem Gebäude */
 const leute=(x,z,r=6)=>CHARS.gruppen().some(g=>g.visible&&Math.hypot(g.position.x-x,g.position.z-z)<r);
 const obst=()=>GAME.objects().filter(o=>GAME.blitzBar(o.id)&&!leute(o.x,o.z));
 // Blitze suchen sich das Höchste: Ein Haselnussstrauch (knapp 3 m) wird viermal seltener getroffen als ein Obstbaum, kleine Büsche nie
 const los=L=>{const g=o=>/^(hasel|holunder|johannis|stachel|hagebutte)$/.test(o.type)?1:4;let w=Math.random()*L.reduce((s,o)=>s+g(o),0);return L.find(o=>(w-=g(o))<0)};
 const wieseOk=(x,z)=>!WORLD.isBlocked('hof',x,z)&&![[1.2,0],[-1.2,0],[0,1.2],[0,-1.2]].some(d=>WORLD.isBlocked('hof',x+d[0],z+d[1])||WORLD.wegBei('hof',x+d[0],z+d[1]))&&!WORLD.wegBei('hof',x,z)&&Math.abs(z-LAYOUT.road.z)>4.5&&!GAME.objects().some(o=>o.area==='hof'&&o.w&&Math.abs(o.x-x)<o.w/2+3&&Math.abs(o.z-z)<o.d/2+3)&&!WORLD.hindernisse().some(i=>{const h=WORLD.hindernis(i);return h&&Math.hypot(h.x-x,h.z-z)<(h.r||1)+1.3})&&!leute(x,z);
 function wiese(c,si){for(let i=0;i<60;i++){const x=c.x+rnd(-.8,.8)*si.w,z=c.z+rnd(-.9,.45)*si.t;if(wieseOk(x,z))return[x,z]}return null}
 function einschlag(ort,c,si,wo){if(!B)bau();let p=wo||null,o=null;if(!p&&ort==='baum'){const L=obst().filter(q=>Math.abs(q.x-c.x)<si.w*.85&&Math.abs(q.z-c.z)<si.t*.8);o=los(L);if(o)p=[o.x,o.z]}else if(p&&ort==='baum'){o=GAME.objects().find(q=>q.x===p[0]&&q.z===p[1]&&GAME.blitzBar(q.id));if(!o||leute(p[0],p[1],2.4))return false}   // bestimmter Baum: trifft ihn wirklich oder gar nicht
  if(!p)p=wiese(c,si);if(!p)return false;
  himmel(true);t=0;dauer=.75;zack(p[0],p[1],30);G.position.set(p[0],.12,p[1]);G.scale.setScalar(9);FL=[true,1];if(typeof LIFE!=='undefined')LIFE.donner(.12,1);
  if(o){GAME.blitzBaum(o.id);brechen(o);CHARS.staub(o.x,o.z,.8,22,'holz',1.6);CHARS.staub(o.x,o.z,.6,14,'reif',1.2)}else{WORLD.frischErde(p[0],p[1],1.5);CHARS.staub(p[0],p[1],.7,24,'erde',.5);CHARS.staub(p[0],p[1],.5,10,'laub',.4)}return p}
 /* Beide Bewegungen setzen den Baum aus seinen Bruchstücken zusammen (WORLD.blitzTeile), solange ist der echte unsichtbar */
 const lauf=(s,f)=>new Promise(r=>{const t0=performance.now(),q=()=>{const u=Math.min(1,(performance.now()-t0)/s/1000);f(u);u<1?requestAnimationFrame(q):r()};requestAnimationFrame(q)}),ton=n=>{if(typeof LIFE!=='undefined')LIFE.play(n)};
 const GLUT=new Map(),raucht=id=>{const t=GLUT.get(id);return!!t&&performance.now()-t<40000};
 function stuecke(o){const T=WORLD.blitzTeile(o.type),w=new THREE.Group(),h=new THREE.Group(),mk=(q,p)=>{const m=new THREE.Mesh(q,WORLD.mats.world);m.castShadow=m.receiveShadow=true;p.add(m);return m};w.position.set(o.x,0,o.z);h.rotation.y=(o.rot|0)*Math.PI/2;w.add(h);const boden=mk(T.boden,h),steht=mk(T.steht,h);
  const liegt=T.liegt.map(q=>{const g=new THREE.Group();g.position.set(q.x,q.y,0);mk(q.g,g).position.set(-q.x,-q.y,0);h.add(g);return{g,w:q.w}});WORLD.scene.add(w);WORLD.hideObject(o.id,true);return{w,h,boden,steht,liegt,weg(){WORLD.scene.remove(w);w.traverse(m=>{if(m.isMesh)m.geometry.dispose()})}}}
 // Einschlag: Der Stamm steht noch einen Augenblick ganz da, reißt auf, und die Bruchstücke schlagen auf den Boden
 let BR=0;
 function brechen(o){const n=++BR,S=stuecke(o),st=/^(hasel|holunder|johannis|stachel|hagebutte)$/.test(o.type),ry=(o.rot|0)*Math.PI/2,c=Math.cos(ry),s=-Math.sin(ry),setz=k=>{for(const q of S.liegt)q.g.rotation.z=q.w*k};GLUT.set(o.id,performance.now());setz(1);
  return(async()=>{try{await lauf(.22,u=>{setz(1-.05*u);S.steht.rotation.z=.02*Math.sin(u*40)*(1-u)});ton('bruch');await lauf(st?.55:.85,u=>setz(.95*(1-Math.pow(u,2.3))));ton('fall');const L=st?[-1.1,1.1]:[1.1,1.7];for(const d of L){CHARS.staub(o.x+d*c,o.z+d*s,.6,10,'laub',.5);CHARS.staub(o.x+d*c,o.z+d*s,.5,6,'erde',.2)}
   await lauf(.5,u=>setz(.09*Math.abs(Math.sin(u*Math.PI*2))*(1-u)*(1-u)))}finally{S.weg();WORLD.hideObject(o.id,false)}})()}
 // Fällen: Der stehende Rest kippt um (dx, dz = Richtung) und verschwindet mit den Bruchstücken; danach nimmt GAME den Baum vom Hof. Alte Bäume (nicht vom Blitz) kippen im Ganzen
 function umfallen(o,dx,dz){const v=GAME.view(o.id),ax=new THREE.Vector3(dz,0,-dx);
  if(v&&v.tot&&!v.alt){const S=stuecke(o),st=/^(hasel|holunder|johannis|stachel|hagebutte)$/.test(o.type),q=new THREE.Quaternion(),k=S.h.quaternion.clone().invert(),p=ax.clone().applyQuaternion(k),dreh=w=>S.steht.quaternion.copy(q.setFromAxisAngle(p,w));GLUT.delete(o.id);
   return(async()=>{try{ton('bruch');if(st){for(let i=0;i<3;i++)CHARS.staub(o.x,o.z,.5,6,'erde',.2);await lauf(.6,u=>{S.w.position.y=.28*u*u;S.w.rotation.x=.12*Math.sin(u*14)*(1-u);S.boden.position.y=-S.w.position.y})}else{await lauf(1.05,u=>dreh(1.42*Math.pow(u,2.6)));ton('fall');for(let i=1;i<4;i++){CHARS.staub(o.x+dx*i,o.z+dz*i,.8,6,'holz',.4);CHARS.staub(o.x+dx*i,o.z+dz*i,.8,4,'erde',.3)}await lauf(.24,u=>dreh(1.42+.06*Math.sin(u*9)*(1-u)))}
     await lauf(.45,u=>S.w.scale.setScalar(Math.max(.02,1-u*u)))}finally{S.weg()}WORLD.frischErde(o.x,o.z,1.3)})()}
  const g=new THREE.Group();for(const[q]of WORLD.teile(o.id)){const m=new THREE.Mesh(q.clone(),WORLD.mats.world);m.castShadow=true;g.add(m)}const h=new THREE.Group();h.position.set(o.x,0,o.z);g.rotation.y=(o.rot|0)*Math.PI/2;h.add(g);WORLD.scene.add(h);WORLD.hideObject(o.id,true);const bm=typeof MODELS!=='undefined'&&MODELS.baum&&MODELS.baum(o.id);if(bm){const c=bm.clone(true);c.position.set(0,c.position.y,0);h.add(c);MODELS.zeig(o.id,false)}
  return(async()=>{ton('bruch');await lauf(1.1,u=>h.quaternion.setFromAxisAngle(ax,1.5*Math.pow(u,2.6)));ton('fall');for(let i=1;i<4;i++)CHARS.staub(o.x+dx*i,o.z+dz*i,1,8,'holz',.4);await lauf(.22,u=>h.quaternion.setFromAxisAngle(ax,1.5+.05*Math.sin(u*9)*(1-u)));await lauf(.45,u=>h.scale.setScalar(Math.max(.02,1-u*u)));WORLD.scene.remove(h);g.children.forEach(m=>m.geometry.dispose());WORLD.frischErde(o.x,o.z,1.3)})()}
 function update(dt,an,c,si){if(!B){if(!an)return;bau()}da+=((an?1:0)-da)*Math.min(1,dt*.8);t+=dt;
  // Beim Aufziehen wird einmal gewürfelt, ob es in diesem Gewitter einen echten Einschlag gibt (14 %), und wann
  if(an&&!vor){vor=1;dran=Math.random()<.14?rnd(14,34):0}else if(!an)vor=0;if(dran>0&&an&&(dran-=dt)<=0&&WORLD.area==='hof')einschlag(Math.random()<.3?'baum':'wiese',c,si);
  if(an&&da>.5){naechst-=dt;if(naechst<=0){naechst=rnd(5,12);blitz(c,si)}}
  const u=t/dauer,k=u>=1?0:u<.12?1:u<.3?.35:u<.42?.85:(1-u)/.58*.8;hell=k*(FL[1]||0);B.visible=G.visible=!!FL[0]&&k>.02;if(HI)HI.style.opacity=k>.02?(k*(FL[0]?.6:1)).toFixed(3):'0';B.material.opacity=k;G.material.opacity=k*.9;
  const n=Math.round(NR*da*Math.min(1,Math.max(.5,si.k)));R.visible=da>.05;if(R.visible){const s0=.42*Math.max(1,Math.sqrt(si.k));for(let i=0;i<NR;i++){const q=ri[i];q.t+=dt/.42;if(q.t>1){q.t=Math.random()*.25;q.x=c.x+rnd(-1.1,1.1)*si.w;q.z=c.z+rnd(-1.1,1)*si.t;q.s=s0*rnd(.7,1.3);q.da=i<n&&!WORLD.isBlocked(WORLD.area,q.x,q.z)}
   const e=q.da?q.s*(.2+.8*q.t)*(1-q.t*q.t*.6):0;D.position.set(q.x||0,.05,q.z||0);D.scale.setScalar(e);D.updateMatrix();R.setMatrixAt(i,D.matrix)}R.instanceMatrix.needsUpdate=true}}
 return{update,einschlag,umfallen,raucht,_brechen:brechen,flucht:()=>da>.12&&!!vor,an:()=>da>.3,staerke:()=>da,hell:()=>hell,_blitz:(c,si)=>{if(!B)bau();blitz(c,si)},_halt:v=>{t=v;dauer=1e3}}})();
