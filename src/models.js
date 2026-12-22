/* ===== MODELS: fertige 3D-Modelle (KayKit Medieval Hexagon Pack, CC0, Kay Lousberg) =====
   Probelauf: Fertige Gebäude (Kotten, Scheune, Hofstand, Backhaus) werden durch Modelle aus Dateien ersetzt, dazu etwas Kleinkram am Hof.
   Ruinen und Baustellen bleiben wie bisher. Abschaltbar mit ?modelle=0 in der Adresse. */
const MODELS=(()=>{
 const DIR='models/kaykit/',on=!/[?&]modelle=0/.test(location.search);
 const MAP={haus:{f:'building_home_A_red',w:11.5,dz:.3},lager:{f:'building_home_B_red',w:10.5,dz:0},stand:{f:'building_market_red',w:6.2,dz:0},ofen:{f:'building_blacksmith_red',w:5.6,dz:0}};
 const DECO=[['building_well_red',-13.5,-6.5,2.8,0],['barrel',-11.4,-11.2,1.3,0],['barrel',-12.4,-10.4,1.3,1],['crate_A_big',16.4,-13.2,1.7,.3],['crate_B_small',17.6,-12.4,1.1,-.4],['sack',4.6,-12.4,1.4,.8],['sack',5.6,-12.1,1.4,2],
  ['wheelbarrow',-1.5,-7.2,2.3,2.4],['resource_lumber',17.4,-8.2,2.4,.2],['bucket_water',-12.2,-5.2,1,0],['crate_open',-11.6,-8.2,1.5,.5]];
 const cache={},live={};let L=null,ready=false,decoDone=false;
 function load(f){if(!cache[f])cache[f]=new Promise((res,rej)=>{L.load(DIR+f+'.gltf',g=>{g.scene.traverse(m=>{if(m.isMesh){m.castShadow=true;m.receiveShadow=true;const mt=m.material;if(mt.map)mt.map.colorSpace=THREE.SRGBColorSpace;mt.metalness=0;mt.roughness=.85}});res(g.scene)},undefined,rej)});return cache[f]}
 function fit(src,w){const o=src.clone(true),b=new THREE.Box3().setFromObject(o),s=b.getSize(new THREE.Vector3()),k=w/Math.max(s.x,s.z),g=new THREE.Group();o.scale.setScalar(k);o.position.y=-b.min.y*k;g.add(o);return g}
 function drop(id){const m=live[id];if(!m)return;if(m.g){WORLD.scene.remove(m.g)}delete live[id];try{WORLD.hideObject(id,false)}catch(e){}}
 function sync(){if(!ready||!on)return;const list=(typeof GAME!=='undefined'&&GAME.objects&&GAME.objects())||[],seen={};
  for(const o of list){const d=MAP[o.type];if(!d||o.state!=='ok')continue;seen[o.id]=1;let m=live[o.id];const rot=(o.rot||0)*(o.id[0]==='p'?Math.PI/2:1);
   if(!m){m=live[o.id]={g:null};load(d.f).then(src=>{if(live[o.id]!==m)return;m.g=fit(src,d.w);WORLD.scene.add(m.g);try{WORLD.addPickable(m.g,o.id)}catch(e){}place(o,m,d,rot);WORLD.hideObject(o.id,true);WORLD.shDirty=true}).catch(e=>{console.warn('Modell fehlt',d.f,e);delete live[o.id]})}
   else if(m.g){place(o,m,d,rot);WORLD.hideObject(o.id,true)}}
  for(const id in live)if(!seen[id]&&!live[id].deco)drop(id);WORLD.shDirty=true}
 function place(o,m,d,rot){m.g.position.set(o.x,0,o.z+(d.dz||0));m.g.rotation.y=rot;m.g.visible=WORLD.area===o.area;m.area=o.area}
 function deco(){if(decoDone)return;decoDone=true;for(const[f,x,z,w,r]of DECO)load(f).then(src=>{const g=fit(src,w);g.position.set(x,0,z);g.rotation.y=r;g.userData.hof=1;WORLD.scene.add(g);live['deco:'+f+x]={g,area:'hof',deco:1};WORLD.shDirty=true}).catch(()=>{})}
 function init(){if(ready||!on||typeof WORLD==='undefined'||!WORLD.scene)return;ready=true;L=new GLTFLoader();
  for(const ev of['objs','obj','repair','built','job:done'])CORE.on(ev,()=>setTimeout(sync,60));CORE.on('area',()=>setTimeout(vis,0));sync();deco();setInterval(vis,700);setInterval(sync,4000)}
 function vis(){for(const id in live){const m=live[id];if(m.g)m.g.visible=WORLD.area===(m.area||'hof')}}
 return{init,sync:()=>sync(),get on(){return on}}})();
