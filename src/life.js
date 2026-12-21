/* ===== LIFE: Leben in der Welt – Schmetterlinge, Vögel, Blüten/Laub, Glühwürmchen, Wolkenschatten, Geräusche =====
   Eigenständiges Modul: liest nur WORLD.scene/camera/area, LAYOUT, CORE. Ein Draw Call für alle Flieger, drei für Wolkenschatten. */
const LIFE=(()=>{
 const L={on:true,sound:true};
 try{L.on=localStorage.getItem('hof2-leben')!=='0';L.sound=localStorage.getItem('hof2-ton')!=='0'}catch(e){}
 const NB=9,NV=7,NP=46,NF=26,N=NB*2+NV*2+NP+NF;           // Schmetterlinge, Vögel (je 2 Flügel), Blätter, Glühwürmchen
 let mesh=null,clouds=[],D=null,COL=null,T=0,area='',ready=false;
 const bf=[],bird={t:99,x:0,z:0,dx:1,dz:0,y:15,gap:6},pet=[],fly=[];
 const rnd=(a,b)=>a+Math.random()*(b-a);
 const BCOL=[0xffffff,0xffd84a,0xff9a3c,0x7fb8ff,0xf7a8c8,0xfff3b0];
 function bounds(){const b=LAYOUT.areas[area||'hof'].bounds;return{x0:b[0],x1:b[1],z0:b[2],z1:b[3]}}
 // Mittelpunkt des Bildes auf dem Boden – dort spielt sich das Leben ab
 const _v=new THREE.Vector3();
 function center(){const c=WORLD.camera;c.getWorldDirection(_v);const k=_v.y<-.05?-c.position.y/_v.y:40;return{x:c.position.x+_v.x*k,z:c.position.z+_v.z*k}}
 function init(){if(ready||!WORLD.scene)return;ready=true;D=new THREE.Object3D();D.rotation.order='YXZ';COL=new THREE.Color();
  const g=new THREE.PlaneGeometry(1,1);g.rotateX(-Math.PI/2);g.translate(.5,0,0);       // Scharnier an der Kante x = 0
  mesh=new THREE.InstancedMesh(g,new THREE.MeshBasicMaterial({side:THREE.DoubleSide,fog:true,toneMapped:false}),N);
  mesh.frustumCulled=false;mesh.renderOrder=3;mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  for(let i=0;i<N;i++){D.position.set(0,-50,0);D.scale.set(0,0,0);D.updateMatrix();mesh.setMatrixAt(i,D.matrix);mesh.setColorAt(i,COL.set(0xffffff))}
  WORLD.scene.add(mesh);
  // Wolkenschatten: weiche dunkle Flecken, die langsam über das Land ziehen
  const cv=document.createElement('canvas');cv.width=cv.height=128;const x=cv.getContext('2d'),gr=x.createRadialGradient(64,64,6,64,64,64);
  gr.addColorStop(0,'rgba(0,0,0,1)');gr.addColorStop(.55,'rgba(0,0,0,.75)');gr.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=gr;x.fillRect(0,0,128,128);
  const tex=new THREE.CanvasTexture(cv);
  for(let i=0;i<3;i++){const m=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:tex,transparent:true,opacity:.2,depthWrite:false,color:0x1a2a40,fog:false}));
   m.rotation.x=-Math.PI/2;m.renderOrder=1;m.userData={ox:rnd(-70,70),oz:rnd(-40,40),s:rnd(38,64),v:rnd(1.6,2.6)};WORLD.scene.add(m);clouds.push(m)}
  for(let i=0;i<NB;i++)bf.push({x:0,y:1,z:0,h:rnd(0,6),ph:rnd(0,6),tx:0,tz:0,c:BCOL[i%BCOL.length],s:rnd(.42,.6),live:false});
  for(let i=0;i<NP;i++)pet.push({x:0,y:-9,z:0,vy:0,ph:rnd(0,6),s:rnd(.16,.26)});
  for(let i=0;i<NF;i++)fly.push({x:0,y:1,z:0,ph:rnd(0,6),bx:0,bz:0});
  respawn()}
 function respawn(){const c=center(),b=bounds();
  for(const f of bf){f.x=c.x+rnd(-18,18);f.z=c.z+rnd(-18,18);f.tx=f.x;f.tz=f.z;f.y=rnd(.7,1.6);f.live=true}
  for(const p of pet){p.x=c.x+rnd(-26,26);p.z=c.z+rnd(-22,22);p.y=rnd(0,9)}
  for(const f of fly){f.bx=CORE.clamp(c.x+rnd(-22,22),b.x0,b.x1);f.bz=CORE.clamp(c.z+rnd(-18,18),b.z0,b.z1)}}
 function put(i,x,y,z,h,roll,sx,sz,col,k){D.position.set(x,y,z);D.rotation.set(0,h,roll);D.scale.set(sx,1,sz);D.updateMatrix();mesh.setMatrixAt(i,D.matrix);
  if(col!==undefined){COL.set(col);if(k!==undefined)COL.multiplyScalar(k);mesh.setColorAt(i,COL)}}
 const hide=i=>{D.position.set(0,-50,0);D.scale.set(0,0,0);D.updateMatrix();mesh.setMatrixAt(i,D.matrix)};
 function update(dt,t){if(!ready){init();if(!ready)return}mesh.visible=L.on;for(const c of clouds)c.visible=L.on;if(!L.on){snd(dt,t);fx(dt);return}
  T+=dt;if(WORLD.area!==area){area=WORLD.area;respawn();bird.t=rnd(3,8)}
  const c=center(),lit=CORE.clamp(t.light,0,1),day=lit>.45,night=t.isNight,wet=CORE.weather(t.dayIndex),rain=wet==='regen'||wet==='schnee',kd=.35+.65*lit;let i=0;
  // Schmetterlinge: flattern in kleinen Bögen von Ziel zu Ziel, nur bei Tag und trockenem Wetter, nicht im Winter
  const bOn=day&&!rain&&t.season!=='winter';
  for(const f of bf){if(!bOn){hide(i++);hide(i++);continue}
   const dx=f.tx-f.x,dz=f.tz-f.z,dd=Math.hypot(dx,dz);if(dd<.6||Math.hypot(f.x-c.x,f.z-c.z)>34){f.tx=c.x+rnd(-20,20);f.tz=c.z+rnd(-18,18)}
   const want=Math.atan2(dx,dz);let dh=want-f.h;dh=Math.atan2(Math.sin(dh),Math.cos(dh));f.h+=dh*Math.min(1,dt*2.2)+Math.sin(T*3+f.ph)*dt*1.6;
   const sp=2.1;f.x+=Math.sin(f.h)*sp*dt;f.z+=Math.cos(f.h)*sp*dt;f.y=1.15+Math.sin(T*2.3+f.ph)*.45+Math.sin(T*9+f.ph)*.08;
   const fl=.25+Math.abs(Math.sin(T*15+f.ph))*1.05;put(i++,f.x,f.y,f.z,f.h,fl,f.s,f.s*.8,f.c,kd);put(i++,f.x,f.y,f.z,f.h,-fl,-f.s,f.s*.8,f.c,kd)}
  // Vögel: ab und zu zieht ein kleiner Keil über den Himmel
  bird.t-=dt;if(bird.t<=0&&bird.t>-900){if(day&&!rain){const a=rnd(0,6.283);bird.dx=Math.cos(a);bird.dz=Math.sin(a);bird.x=c.x-bird.dx*70;bird.z=c.z-bird.dz*70;bird.y=rnd(13,18);bird.t=-1000;snd.flock=1}else bird.t=rnd(6,14)}
  for(let k=0;k<NV;k++){if(bird.t>-900){hide(i++);hide(i++);continue}
   const row=Math.ceil(k/2),side=k%2?1:-1,bx=bird.x-bird.dx*row*2.2+(-bird.dz)*side*row*1.7,bz=bird.z-bird.dz*row*2.2+bird.dx*side*row*1.7,h=Math.atan2(bird.dx,bird.dz),fl=Math.sin(T*7+k)*.75;
   put(i++,bx,bird.y+Math.sin(T*1.3+k)*.3,bz,h,fl,1.1,.55,0x2b2f3a,kd);put(i++,bx,bird.y+Math.sin(T*1.3+k)*.3,bz,h,-fl,-1.1,.55,0x2b2f3a,kd)}
  if(bird.t<-900){bird.x+=bird.dx*11*dt;bird.z+=bird.dz*11*dt;if(Math.hypot(bird.x-c.x,bird.z-c.z)>80&&(bird.x-c.x)*bird.dx+(bird.z-c.z)*bird.dz>0)bird.t=rnd(14,30)}
  // Blüten (Frühling), Pusteblumen-Flöckchen (Sommer), Laub (Herbst), nichts im Winter (dort schneit es ohnehin)
  const pc=t.season==='fruehling'?[0xffe3ee,0xffffff,0xffc7dc]:t.season==='sommer'?[0xffffff,0xfdfbe6,0xffffff]:t.season==='herbst'?[0xd9822b,0xc0492b,0xe3b23c]:null,wind=wet==='nebel'?.5:1.6;
  for(let k=0;k<NP;k++){const p=pet[k];if(!pc||rain||!day){hide(i++);continue}
   p.y-=(t.season==='sommer'?.35:.75)*dt;p.x+=(wind+Math.sin(T*1.1+p.ph)*.9)*dt;p.z+=Math.cos(T*.9+p.ph)*.6*dt;
   if(p.y<.05||p.x-c.x>30){p.x=c.x+rnd(-30,22);p.z=c.z+rnd(-22,22);p.y=rnd(5,10)}
   put(i++,p.x,p.y,p.z,T*1.7+p.ph,Math.sin(T*2.4+p.ph)*1.2,p.s,p.s*.8,pc[k%3],kd)}
  // Glühwürmchen: nur nachts im Sommerhalbjahr
  const fOn=night&&!rain&&(t.season==='sommer'||t.season==='fruehling'||t.season==='herbst');
  for(let k=0;k<NF;k++){const f=fly[k];if(!fOn){hide(i++);continue}
   if(Math.hypot(f.bx-c.x,f.bz-c.z)>36){f.bx=c.x+rnd(-24,24);f.bz=c.z+rnd(-20,20)}
   const gl=.35+.65*Math.max(0,Math.sin(T*1.6+f.ph));put(i++,f.bx+Math.sin(T*.5+f.ph)*1.6,1+Math.sin(T*.7+f.ph*2)*.6,f.bz+Math.cos(T*.4+f.ph)*1.6,T,.6,.11*gl+.03,.11*gl+.03,0xeaff7a,gl)}
  mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;
  // Wolkenschatten nur bei Sonne/Wolken am Tag
  const cOn=day&&(wet==='sonne'||wet==='wolken'),b=bounds(),span=(b.x1-b.x0)+160;
  for(const m of clouds){const u=m.userData;m.visible=cOn;if(!cOn)continue;u.ox+=u.v*dt;if(u.ox>span/2)u.ox=-span/2;
   m.position.set((b.x0+b.x1)/2+u.ox,.09,(b.z0+b.z1)/2+u.oz);m.scale.set(u.s,u.s*.7,1);m.material.opacity=(wet==="wolken"?.26:.19)*lit}
  snd(dt,t);fx(dt)}

 /* ---------- Lichtstimmung über dem Bild: kräftigere Farben, Vignette, Sonnenschein von der Sonnenseite, Lichtstrahlen am Morgen/Abend ----------
    Läuft als Ebene des Browsers über der 3D-Ansicht (kostet fast keine Rechenleistung). */
 let FX=null,fxT=0;
 function fxInit(){const cv=document.getElementById('cv');if(!cv||FX)return;const st=document.createElement('style');
  st.textContent='#atmo{position:fixed;inset:0;pointer-events:none;overflow:hidden}#atmo i{position:absolute;inset:0;display:block}'+
   '#atmo .gl{mix-blend-mode:screen}#atmo .ry{mix-blend-mode:screen;inset:-30%;background:repeating-linear-gradient(115deg,rgba(255,236,190,0) 0 5%,rgba(255,236,190,.55) 7%,rgba(255,236,190,0) 10% 17%,rgba(255,236,190,.35) 19%,rgba(255,236,190,0) 23%);'+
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
 const SFX={plop:()=>tone(420,760,.09,.1),pop:()=>{tone(520,980,.1,.11);tone(980,1300,.08,.06,'sine',.07)},coin:()=>{tone(1320,1320,.07,.08,'triangle');tone(1760,1760,.16,.08,'triangle',.07)},
  hammer:()=>{for(let i=0;i<3;i++)thud(.22,1400,.05,i*.24)},level:()=>[523,659,784,1047].forEach((f,i)=>tone(f,f,.22,.1,'triangle',i*.11)),talk:()=>{tone(300,380,.06,.05,'triangle');tone(380,330,.07,.05,'triangle',.07)},
  step:()=>thud(.05,300,.05),build:()=>{thud(.2,700,.09);tone(660,880,.14,.08,'triangle',.08);tone(880,1320,.2,.08,'triangle',.2)},sleep:()=>[392,330,262].forEach((f,i)=>tone(f,f,.5,.07,'sine',i*.35))};
 const play=n=>{audio();if(AC&&AC.state==='suspended')AC.resume();SFX[n]&&SFX[n]()};
 function snd(dt,t){if(!AC||!L.sound){if(windG)windG.gain.value=0;return}
  const wet=CORE.weather(t.dayIndex);windG.gain.value+=((wet==='regen'?.16:wet==='schnee'?.05:.035)-windG.gain.value)*Math.min(1,dt);
  nextChirp-=dt;if(nextChirp<=0){if(t.isNight){if(t.season!=='winter')cricket();nextChirp=rnd(.5,1.6)}else{if(wet!=='regen'&&t.season!=='winter'||Math.random()<.3)chirp();nextChirp=rnd(1.2,5)}}
  nextAnimal-=dt;if(nextAnimal<=0){nextAnimal=rnd(9,22);if(!t.isNight&&WORLD.area==='hof'&&typeof GAME!=='undefined'&&GAME.objects){const o=GAME.objects().filter(x=>x.state==='ok'&&['huehner','kuehe','schweine','trueffel'].includes(x.type));
    if(o.length){const k=o[Math.random()*o.length|0].type;k==='huehner'?cluck():k==='kuehe'?moo():oink()}}}
  if(snd.flock){snd.flock=0;for(let i=0;i<3;i++)tone(1900,1500,.12,.03,'sine',i*.3)}}
 function hooks(){addEventListener('pointerdown',()=>{audio();if(AC&&AC.state==='suspended')AC.resume()},{passive:true});
  let lastCoin=0;CORE.on('pick',()=>play('plop'));CORE.on('job:done',()=>play('pop'));CORE.on('levelup',()=>play('level'));CORE.on('dialog',()=>play('talk'));CORE.on('scene',()=>play('talk'));CORE.on('sleep',()=>play('sleep'));
  CORE.on('coins',()=>{const n=performance.now();if(n-lastCoin>400){lastCoin=n;play('coin')}});CORE.on('objs',d=>{if(d&&d.added&&d.added.length&&d.added.length<3)play('build')});
  CORE.on('job:start',d=>{if(d&&/repar|bau/.test(d.kind||d.key||d.act||''))play('hammer')})}
 hooks();
 const set=(k,key,v)=>{if(v===undefined)return L[k];L[k]=!!v;try{localStorage.setItem(key,v?'1':'0')}catch(e){}if(k==='sound'&&v)audio();return L[k]};
 return{update,play,enabled:v=>set('on','hof2-leben',v),sound:v=>set('sound','hof2-ton',v)}})();
