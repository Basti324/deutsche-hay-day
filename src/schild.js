/* ===== HOFSCHILD MIT DEINEM HOFNAMEN (Testhof und Probe, seit 26.12.2026) =====
   Zwei Schilder zum Kaufen und Hinstellen: Eichenbrett (d_schildb) und Wagenrad (d_schildc). Die Schrift ist ein eigenes Bild vor dem Brett und zeigt den Hofnamen aus der Charaktererstellung.
   bau(B,key): Vorderseite +z, Boden y=0. */
const SCHILD=(()=>{const PI=Math.PI;
 const EI2=[.8,.58,.38],HELL=[1.3,1.12,.85];
 function tafel(txt,w,h,o={}){const c=document.createElement('canvas');c.width=1024;c.height=Math.round(1024*h/w);const g=c.getContext('2d');
  let s=c.height*(o.g||.62);do{g.font=`900 ${s}px Nunito, sans-serif`;s*=.96}while(g.measureText(txt).width>c.width*.9);g.textAlign='center';g.textBaseline='middle';const x=c.width/2,y=c.height*(o.y||.52);
  const e=Math.max(3,s*.045);g.fillStyle=o.hell||'rgba(255,226,170,.75)';g.fillText(txt,x+e*.6,y+e);g.fillStyle=o.dunkel||'#2c170c';g.fillText(txt,x,y);
  if(o.zier){g.strokeStyle=o.dunkel||'#2c170c';g.lineWidth=5;g.globalAlpha=.8;g.strokeRect(20,20,c.width-40,c.height-40)}
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshLambertMaterial({map:t,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));m.receiveShadow=true;return m}
 // dickes Brett mit lebendiger Baumkante
 function bohle(b,C,w,h,d,x,y,z,t=[1.12,.9,.66],sd=1){const n=26,P=[];for(let i=0;i<=n;i++){const u=i/n;P.push([-w/2+u*w,h/2+.05*Math.sin(u*9+sd)+.035*Math.sin(u*23+sd*2)])}for(let i=n;i>=0;i--){const u=i/n;P.push([-w/2+u*w,-h/2+.05*Math.sin(u*8+sd*3)+.03*Math.sin(u*19+sd)])}
  const S=k=>new THREE.Shape(P.map(p=>new THREE.Vector2(p[0]*(1+k/w),p[1]*(1+k*2/h))));b.g(new THREE.ExtrudeGeometry(S(.09),{depth:d*.8,bevelEnabled:false}),C.wd2,x,y,z-d/2,0,0,0,1,1,1,[.72,.55,.42]);b.g(new THREE.ExtrudeGeometry(S(0),{depth:d,bevelEnabled:true,bevelSize:.02,bevelThickness:.02,bevelSegments:2}),C.wh,x,y,z-d/2,0,0,0,1,1,1,[t[0]*.62,t[1]*.54,t[2]*.46]);for(let i=0;i<5;i++)b.boxC(w*(.5+.08*((i*7)%5)),.014,.01,C.wh,(((i*13)%7)-3)*w*.025,y-h*.36+i*h*.18,z+d/2+.022,0,0,.006*((i%3)-1),[t[0]*.46,t[1]*.38,t[2]*.32])}
 const pfahl=(b,C,x,z,h,r=.13,t=[1,.86,.72])=>{b.cyl(r*.9,r,h,C.wd2,x,0,z,12,t);b.cone(r*1.02,.16,C.wd2,x,h,z,12,t);b.cyl(r*1.9,r*2.3,.14,C.sn,x,0,z,12,.85)};
 const beet=(K,b,x,z,w,sd)=>{const{C}=K;for(let i=0;i<Math.round(w/.3);i++)b.orb(.15+.03*Math.sin(i*3+sd),C.sn,x-w/2+(i+.5)*.3,.07,z+.32+.05*Math.sin(i*2),1.1,.8,.9,.9+.12*Math.sin(i*5),10);b.box(w,.1,.55,C.so,x,0,z,0,.9,.04);K.flowers(b,x-w/2+.1,x+w/2-.1,z-.2,z+.2,Math.round(w*7),sd);K.tufts(b,x-w/2,x+w/2,z-.3,z+.15,Math.round(w*4),sd+3,.18,.34)};
 const M={
 d_schildb(K,b){const{C}=K;for(const q of[-1,1])pfahl(b,C,q*1.35,-.08,1.95,.14);bohle(b,C,3.2,.98,.17,0,1.28,.06,[1.22,1.02,.76],1);for(const q of[-1.35,1.35])for(const y of[1.02,1.55])b.orb(.05,C.dk,q,y,.17,1,1,.6,.9,8);
  b.cylC(.03,.03,1.1,C.wd2,0,.98,.155,0,0,PI/2,6,[.5,.38,.28]);b.g(new THREE.TorusGeometry(.09,.022,8,16),C.dk,0,.98,.17,0,0,0,1,1,1,.9);
  for(const s of[-1,1])for(let i=0;i<5;i++)b.cylC(.018,.03,.13,C.st,s*(.2+i*.08),.98+.035,.165,0,0,-s*(1.1),6,[1.25,.95,.4]);
  beet(K,b,0,.42,3,5);K.kanne(b,1.95,.35,1);if(K.SEA!=='winter')K.flowers(b,1.83,2.07,.25,.45,8,3);b.orb(.3,C.sn,-1.95,.16,.3,1.3,.8,1,.88,14);b.orb(.18,C.sn,-1.6,.1,.55,1.2,.8,1,.96,12);
  // Rotkehlchen auf dem Pfosten
  b.orb(.1,C.wd,-1.35,2.2,-.06,1,.95,1.15,[.85,.72,.55],12);b.orb(.075,C.st,-1.35,2.21,.02,1,1,.6,[1.45,.6,.25],12);b.orb(.07,C.wd,-1.35,2.31,.0,1,1,1,[.85,.72,.55],12);b.cone(.02,.05,C.dk,-1.35,2.29,.08,6,.8,PI/2)},
 d_schildc(K,b){const{C}=K;const r=1.02,y=r+.04;b.sub(0,0,0,0,c=>{c.g(new THREE.TorusGeometry(r-.08,.085,10,40),C.wd,0,y,0,0,0,0,1,1,1,EI2);c.g(new THREE.TorusGeometry(r+.01,.03,8,40),C.dk,0,y,0,0,0,0,1,1,1.9,.85);for(let i=0;i<10;i++){const a=i*PI/5+.1;c.cylC(.035,.05,r-.1,C.wd,Math.cos(a)*r*.47,y+Math.sin(a)*r*.47,0,0,0,a-PI/2,8,EI2)}c.cylC(.17,.17,.3,C.wd2,0,y,0,PI/2,0,0,16,EI2);c.cylC(.07,.07,.36,C.dk,0,y,0,PI/2,0,0,12,.8)});
  bohle(b,C,3.0,.62,.13,0,.86,.24,HELL,4);for(const q of[-1.25,1.25])pfahl(b,C,q,.1,1.02,.09);
  K.kanne(b,-1.8,.3,1);K.kanne(b,1.75,.15,.92);beet(K,b,0,.55,2.6,8);for(let i=0;i<8;i++){const a=.5+i*.24;K.polster(b,Math.cos(a)*r,y+Math.sin(a)*r,.02,.19,12,[1,1.1,.85],i+9,{l:.18});if(K.SEA!=='winter')b.orb(.06,C.wh,Math.cos(a)*r+.05,y+Math.sin(a)*r+.08,.16,1,1,.7,[1,.9,.75],8)}}};
 // Lage der Schrift: [Breite, Höhe, y, z]
 const TX={d_schildb:[2.5,.6,1.36,.176],d_schildc:[2.8,.52,.855,.354]};
 const WARE={d_schildb:['Hofschild aus Eiche','Mit deinem Hofnamen. Das Rotkehlchen saß schon da.',180,3,[4.2,1.6,2.4]],d_schildc:['Hofschild mit Wagenrad','Mit deinem Hofnamen und Rosen auf Opas altem Rad.',240,6,[4,1.7,2.2]]};
 const SYM={schildb:'<path d="M8 36V9M32 36V9" stroke="#4b2a1c" stroke-width="4" stroke-linecap="round"/><path d="M3 12q8-3 17 0t17 0v13q-8 3-17 0t-17 0z" fill="#e2b877" stroke="#4b2a1c" stroke-width="1.8"/><path d="M9 17.500h22M13 21.500h14" stroke="#4b2a1c" stroke-width="2.200" stroke-linecap="round"/><circle cx="12" cy="33" r="2.600" fill="#e0483c"/><circle cx="20" cy="34" r="2.600" fill="#ffd047"/><circle cx="28" cy="33" r="2.600" fill="#b483e0"/>',
  schildc:'<circle cx="20" cy="17" r="12.500" fill="none" stroke="#4b2a1c" stroke-width="5"/><circle cx="20" cy="17" r="12.500" fill="none" stroke="#c98446" stroke-width="2.600"/><path d="M20 5v24M8 17h24M11.500 8.500l17 17M28.500 8.500l-17 17" stroke="#a8683a" stroke-width="2"/><circle cx="12" cy="7" r="2.800" fill="#fff6ea" stroke="#4b2a1c"/><circle cx="20" cy="4.500" r="2.800" fill="#f58bb4" stroke="#4b2a1c"/><circle cx="28" cy="7" r="2.800" fill="#fff6ea" stroke="#4b2a1c"/><path d="M3 22q8-2.500 17 0t17 0v10q-8 2.500-17 0t-17 0z" fill="#e2b877" stroke="#4b2a1c" stroke-width="1.800"/><path d="M9 27.500h22" stroke="#4b2a1c" stroke-width="2.400" stroke-linecap="round"/>'};
 function daten(D){if(D.types.d_schildb)return;const L=D.shop.find(c=>c.cat==='deko').items;for(const k in WARE){const[name,desc,price,lv,f]=WARE[k];D.types[k]={kind:'deko',name,sub:desc};D.foot[k]=f;L.push({key:k,type:k,time:0,name,price,step:0,lv,max:[[lv,1]],xp:3,desc})}
  try{document.getElementById('ui-sprite').insertAdjacentHTML('beforeend',Object.keys(SYM).map(k=>`<symbol id="s-${k}" viewBox="0 0 40 40">${SYM[k]}</symbol>`).join(''))}catch(e){}}
 const hat=k=>!!M[k],bau=(B,k)=>{const K=WORLD.bausatz();K.seedN=5;M[k](K,B)};
 /* Schrift: folgt dem Schild, wenn man es verschiebt, und dem Namen, wenn man ihn ändert */
 const T={};let uhr=0;const name=()=>{const i=GAME.S&&GAME.S.ich;return i&&i.hof||'Mein Hof'};
 function update(dt){if(typeof GAME==='undefined'||!(GAME.admin||GAME.probe)||!GAME.S)return;uhr-=dt;if(uhr>0)return;uhr=.3;const da={};
  for(const o of GAME.objects())if(M[o.type]){da[o.id]=1;const k=[o.x,o.z,o.rot||0,o.type,name()].join('|'),q=T[o.id];if(q&&q.k===k){q.m.visible=WORLD.area===(o.area||'hof');continue}if(q){WORLD.scene.remove(q.m);q.t.material.map.dispose();q.t.geometry.dispose()}
    const[w,h,y,z]=TX[o.type],t=tafel(name(),w,h),m=new THREE.Group();t.position.set(0,y,z);t.raycast=()=>{};m.add(t);m.position.set(o.x,0,o.z);m.rotation.y=(o.rot||0)*PI/2;WORLD.scene.add(m);T[o.id]={m,t,k}}
  for(const id in T)if(!da[id]){WORLD.scene.remove(T[id].m);delete T[id]}}
 return{daten,hat,bau,update}})();
