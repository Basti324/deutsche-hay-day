/* ===== MODELS: fertige 3D-Modelle (KayKit Medieval Hexagon Pack, CC0, Kay Lousberg) =====
   Kleinkram am Hof (Brunnen, Fässer, Kisten, Säcke, Schubkarre, Holz) kommt aus Modell-Dateien. Die Gebäude bleiben im eigenen Fachwerk. Abschaltbar mit ?modelle=0 in der Adresse. */
const MODELS=(()=>{
 const DIR='models/kaykit/',on=!/[?&]modelle=0/.test(location.search);
 const MAP={};   // Gebäude bleiben im eigenen Fachwerk (Probelauf mit Paket-Häusern gefiel weniger)
 const DECO=[['building_well_red',-13.5,-6.5,2.8,0],['barrel',-15.3,-9.9,1.3,0],['barrel',-14.2,-10.4,1.3,1],['crate_A_big',18.3,-11.3,1.7,.3],['crate_B_small',19.6,-10.5,1.1,-.4],['sack',5.2,-11.2,1.4,.8],['sack',6.2,-11,1.4,2],
  ['wheelbarrow',-1.5,-7.2,2.3,2.4],['resource_lumber',18.6,-8.4,2.4,.2],['bucket_water',-12.2,-5.2,1,0],['crate_open',-11.6,-8.2,1.5,.5]];
 // Schnee wie in der übrigen Welt: liegt auf allem, was nach oben zeigt, und taut mit der Jahreszeit
 function snowy(m,lo,hi,leaf){m.onBeforeCompile=sh=>{const G=WORLD._dbg.GU;sh.uniforms.uSnow=G.snow;sh.uniforms.uSnowCol=G.snowCol;
   sh.vertexShader='varying vec3 vWN;varying vec3 vWP;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vWN=normalize(mat3(modelMatrix)*normal);vWP=(modelMatrix*vec4(position,1.)).xyz;');
   let f='uniform float uSnow;uniform vec3 uSnowCol;varying vec3 vWN;varying vec3 vWP;\n'+sh.fragmentShader;
   f=f.replace('#include <color_fragment>','#include <color_fragment>\n {float wv=sin(vWP.x*5.3+vWP.y*3.1)*sin(vWP.z*4.7-vWP.y*2.3)*'+(leaf?'.24':'.09')+';float sk=smoothstep('+lo+','+hi+',normalize(vWN).y+wv)*uSnow;'+(leaf?'float sh0=clamp(vColor.r,.55,1.);diffuseColor.rgb=mix(diffuseColor.rgb,uSnowCol*sh0,sk);':'diffuseColor.rgb=mix(diffuseColor.rgb,uSnowCol,sk);')+'}');
   if(leaf)f=f.replace('#include <normal_fragment_begin>','float faceDirection=1.0;vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;');
   sh.fragmentShader=f};m.customProgramCacheKey=()=>'schnee'+lo+hi+(leaf?1:0)}
 const cache={},live={};let L=null,ready=false,decoDone=false;
 function load(f){if(!cache[f])cache[f]=new Promise((res,rej)=>{L.load(DIR+f+'.gltf',g=>{g.scene.traverse(m=>{if(m.isMesh){m.castShadow=true;m.receiveShadow=true;const mt=m.material;if(mt.map)mt.map.colorSpace=THREE.SRGBColorSpace;mt.metalness=0;mt.roughness=.85;if(!mt.userData.sn){mt.userData.sn=1;snowy(mt,'.45','.7')}}});res(g.scene)},undefined,rej)});return cache[f]}
 function fit(src,w){const o=src.clone(true),b=new THREE.Box3().setFromObject(o),s=b.getSize(new THREE.Vector3()),k=w/Math.max(s.x,s.z),g=new THREE.Group();o.scale.setScalar(k);o.position.y=-b.min.y*k;g.add(o);return g}
 function drop(id){const m=live[id];if(!m)return;if(m.g){WORLD.scene.remove(m.g)}delete live[id];try{WORLD.hideObject(id,false)}catch(e){}}
 function sync(){if(!ready||!on)return;const list=(typeof GAME!=='undefined'&&GAME.objects&&GAME.objects())||[],seen={};
  for(const o of list){const d=MAP[o.type];if(!d||o.state!=='ok')continue;seen[o.id]=1;let m=live[o.id];const rot=(o.rot||0)*(o.id[0]==='p'?Math.PI/2:1);
   if(!m){m=live[o.id]={g:null};load(d.f).then(src=>{if(live[o.id]!==m)return;m.g=fit(src,d.w);WORLD.scene.add(m.g);try{WORLD.addPickable(m.g,o.id)}catch(e){}place(o,m,d,rot);WORLD.hideObject(o.id,true);WORLD.shDirty=true}).catch(e=>{console.warn('Modell fehlt',d.f,e);delete live[o.id]})}
   else if(m.g){place(o,m,d,rot);WORLD.hideObject(o.id,true)}}
  for(const id in live)if(!seen[id]&&!live[id].deco)drop(id)}
 function place(o,m,d,rot){m.g.position.set(o.x,0,o.z+(d.dz||0));m.g.rotation.y=rot;m.g.visible=WORLD.area===o.area;m.area=o.area}
 // Kleinkram sperrt den Weg: Die Zellen werden ins feste Hindernis-Raster der Welt eingetragen, danach rechnen die Figuren ihre Wege neu
 function block(){const RA=WORLD._dbg&&WORLD._dbg.RA,R=RA&&RA.hof;if(!R)return false;const RS=.25;
  for(const[f,x,z,w]of DECO){const r=w*.5+.1;for(let j=Math.floor((z-r-R.b[2])/RS);j<=Math.floor((z+r-R.b[2])/RS);j++)for(let i=Math.floor((x-r-R.b[0])/RS);i<=Math.floor((x+r-R.b[0])/RS);i++){
    if(i<0||j<0||i>=R.nx||j>=R.nz)continue;const cx=R.b[0]+(i+.5)*RS,cz=R.b[2]+(j+.5)*RS;if(Math.hypot(cx-x,cz-z)<=r){R.g0[j*R.nx+i]=1;R.g[j*R.nx+i]=1}}}
  try{CORE.emit('objs',{added:[],removed:[],moved:[]})}catch(e){}return true}
 function deco(){if(decoDone)return;decoDone=true;let n=0;const tb=setInterval(()=>{if(block()||++n>20)clearInterval(tb)},500);for(const[f,x,z,w,r]of DECO)load(f).then(src=>{const g=fit(src,w);g.position.set(x,0,z);g.rotation.y=r;g.userData.hof=1;WORLD.scene.add(g);live['deco:'+f+x]={g,area:'hof',deco:1};WORLD.shDirty=true}).catch(()=>{})}
 // ---- Obstbäume aus dem Stylized Nature MegaKit (Quaternius, CC0): echter Stamm mit Ästen, Krone aus gemalten Blättern ----
 const NDIR='models/natur/',tcache={},trees={};let leafM=null;
 const LEAF={fruehling:[1.05,1.62,.95],sommer:[.9,1.45,.9],herbst:[6.4,1.35,.3],winter:[.62,.95,.85]};
 function prepTree(sc){sc.traverse(m=>{if(!m.isMesh)return;m.castShadow=true;const old=m.material;if(old.map)old.map.colorSpace=THREE.SRGBColorSpace;
   if(/Leaves/.test(old.name)){const ge=m.geometry,p=ge.attributes.position,nn=ge.attributes.normal,bb=new THREE.Box3().setFromBufferAttribute(p),c=bb.getCenter(new THREE.Vector3()),R=bb.getSize(new THREE.Vector3()).length()*.42,v=new THREE.Vector3(),col=new Float32Array(p.count*3);
    for(let k=0;k<p.count;k++){v.fromBufferAttribute(p,k).sub(c);const rad=Math.min(1,v.length()/R),hy=Math.min(1,Math.max(0,(v.y/R+1)*.5));v.normalize();v.y+=.7;v.normalize();nn.setXYZ(k,v.x,v.y,v.z);const b=(.5+.5*rad)*(.72+.38*hy);col[k*3]=b;col[k*3+1]=b;col[k*3+2]=b}
    ge.setAttribute('color',new THREE.BufferAttribute(col,3));nn.needsUpdate=true;
    if(!leafM){leafM=new THREE.MeshLambertMaterial({map:old.map,alphaTest:.42,side:THREE.DoubleSide,vertexColors:true});
     snowy(leafM,'.58','.86',true);
     leafM.userData.depth=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map:old.map,alphaTest:.42})}
    m.material=leafM;m.customDepthMaterial=leafM.userData.depth;m.receiveShadow=false;m.userData.leaf=1}
   else{m.material=new THREE.MeshLambertMaterial({map:old.map,color:new THREE.Color().setRGB(1.45,1.3,1.15)});snowy(m.material,'.12','.5');m.receiveShadow=true}});return sc}
 // Wintergeäst: dünne Zweige vom nächsten Ast zu den Stellen, an denen sonst Laub sitzt. So hat der kahle Baum eine volle, natürliche Krone
 let twigM=null;
 function twigs(sc){let bark=null,leaf=null;sc.traverse(m=>{if(m.isMesh){if(m.userData.leaf)leaf=m;else bark=m}});if(!bark||!leaf)return;
  const bp=bark.geometry.attributes.position,lp=leaf.geometry.attributes.position,A=new THREE.Vector3(),E=new THREE.Vector3(),D=new THREE.Vector3(),Y=new THREE.Vector3(0,1,0),q=new THREE.Quaternion(),gs=[];let y0=1e9;for(let i=0;i<lp.count;i++)y0=Math.min(y0,lp.getY(i));
  const nodes=[];for(let i=0;i<bp.count;i+=2)if(bp.getY(i)>y0*.8)nodes.push([bp.getX(i),bp.getY(i),bp.getZ(i),.05]);
  const seg=(a,b,r0,r1)=>{D.subVectors(b,a);const l=D.length();if(l<.05)return;const g=new THREE.CylinderGeometry(r1,r0,l,5,1,true);q.setFromUnitVectors(Y,D.normalize());g.applyQuaternion(q);g.translate((a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2);gs.push(g)};
  const N=150;for(let k=0;k<N;k++){const i=Math.floor((k*.61803%1)*lp.count);E.fromBufferAttribute(lp,i);let bd=1e9,bn=null;for(const n of nodes){const d=(n[0]-E.x)**2+((n[1]-E.y)*1.2)**2+(n[2]-E.z)**2+(n[1]>E.y?.35:0);if(d<bd){bd=d;bn=n}}
   if(!bn)continue;A.set(bn[0],bn[1],bn[2]);const M=A.clone().lerp(E,.5);M.y+=.1*Math.sin(k*3.1);M.x+=.08*Math.sin(k*5.7);M.z+=.08*Math.cos(k*4.3);const r=Math.min(.055,.022+Math.sqrt(bd)*.03);seg(A,M,r,r*.7);seg(M,E,r*.7,r*.25);
   nodes.push([M.x,M.y,M.z],[E.x,E.y,E.z])}
  const g=mergeGeometries(gs);gs.forEach(x=>x.dispose());if(!twigM){twigM=new THREE.MeshLambertMaterial({color:0x7a4a33});snowy(twigM,'.12','.5')}
  const m=new THREE.Mesh(g,twigM);m.castShadow=true;m.userData.twig=1;m.visible=false;m.position.copy(bark.position);m.quaternion.copy(bark.quaternion);m.scale.copy(bark.scale);bark.parent.add(m)}
 function loadTree(f){if(!tcache[f])tcache[f]=new Promise((res,rej)=>L.load(NDIR+f+'.gltf',g=>{const t=prepTree(g.scene);try{twigs(t)}catch(e){console.warn('Zweige',e)}res(t)},undefined,rej));return tcache[f]}
 function syncTrees(){if(!ready||!on)return;const D=WORLD._dbg,list=(typeof GAME!=='undefined'&&GAME.objects&&GAME.objects())||[],seen={};
  for(const o of list){const d=D.treeOf(o);if(!d)continue;seen[o.id]=1;let t=trees[o.id];
   if(!t){t=trees[o.id]={g:null,k:.13};loadTree(d.f).then(src=>{if(trees[o.id]!==t)return;t.g=src.clone(true);WORLD.scene.add(t.g);WORLD.shDirty=true;putTree(o,t,d)}).catch(e=>{console.warn('Modell fehlt',d.f,e);delete trees[o.id]})}
   else if(t.g)putTree(o,t,d)}
  for(const id in trees)if(!seen[id]){if(trees[id].g)WORLD.scene.remove(trees[id].g);delete trees[id];WORLD.shDirty=true}}
 function putTree(o,t,d){t.o=o;t.d=d;t.area=o.area;t.g.position.set(o.x,0,o.z);t.g.rotation.y=WORLD._dbg.angOf(o);growTree(t,true);t.g.visible=WORLD.area===o.area}
 // frisch gepflanzt: Der Baum wächst vom Setzling auf volle Größe (wie der Fortschritt der Pflanzzeit)
 function growTree(t,snap){let k=1;if(t.o.state==='bau'){let v=null;try{v=GAME.view(t.o.id)}catch(e){}const p=v&&v.progress!=null?v.progress:0,q=p*p*(3-2*p);k=.13+.87*q}
  const old=t.k;t.k=snap&&k===1?1:t.k+(k-t.k)*.25;if(Math.abs(t.k-k)<.004)t.k=k;t.g.scale.setScalar(t.d.s*t.k);if(Math.abs(old-t.k)>.002)WORLD.shDirty=true}
 function tickTrees(){let s='sommer';try{s=CORE.time().season}catch(e){}if(leafM&&leafM.userData.s!==s){leafM.userData.s=s;leafM.color.setRGB(...(LEAF[s]||LEAF.sommer));WORLD.shDirty=true}
  for(const id in trees){const t=trees[id];if(!t.g)continue;t.g.visible=WORLD.area===(t.area||'hof');growTree(t);const w=s==='winter';if(t.w!==w){t.w=w;t.g.traverse(m=>{if(m.userData.leaf)m.visible=!w;else if(m.userData.twig)m.visible=w});WORLD.shDirty=true}}}
 function init(){if(ready||!on||typeof WORLD==='undefined'||!WORLD.scene)return;ready=true;L=new GLTFLoader();
  for(const ev of['objs','obj','repair','built','job:done'])CORE.on(ev,()=>setTimeout(()=>{sync();syncTrees()},60));CORE.on('area',()=>setTimeout(vis,0));sync();syncTrees();deco();setInterval(vis,700);setInterval(tickTrees,250)}
 function vis(){for(const id in live){const m=live[id];if(m.g)m.g.visible=WORLD.area===(m.area||'hof')}}
 return{init,sync:()=>sync(),get on(){return on}}})();
