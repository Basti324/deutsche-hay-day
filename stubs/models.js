/* ===== MODELS: fertige 3D-Modelle (KayKit Medieval Hexagon Pack, CC0, Kay Lousberg) =====
   Kleinkram am Hof (Brunnen, Fässer, Kisten, Säcke, Schubkarre, Holz) kommt aus Modell-Dateien. Die Gebäude bleiben im eigenen Fachwerk. Abschaltbar mit ?modelle=0 in der Adresse. */
const MODELS=(()=>{
 const DIR='models/kaykit/',on=!/[?&]modelle=0/.test(location.search);
 const MAP={};   // Gebäude bleiben im eigenen Fachwerk (Probelauf mit Paket-Häusern gefiel weniger)
 const DECO=[['building_well_red',-13.5,-6.5,2.8,0],['barrel',-15.3,-9.9,1.3,0],['barrel',-14.2,-10.4,1.3,1],['crate_A_big',18.3,-11.3,1.7,.3],['crate_B_small',19.6,-10.5,1.1,-.4],['sack',5.2,-11.2,1.4,.8],['sack',6.2,-11,1.4,2],
  ['wheelbarrow',-1.5,-7.2,2.3,2.4],['resource_lumber',18.6,-8.4,2.4,.2],['bucket_water',-12.2,-5.2,1,0],['crate_open',-11.6,-8.2,1.5,.5]];
 // Schnee wie in der übrigen Welt: liegt auf allem, was nach oben zeigt, und taut mit der Jahreszeit
 // Waldkronen, die zwischen Kamera und Bildmitte stehen, werden durchscheinend (gilt nur für Instanzen = Wald, nicht für die eigenen Obstbäume)
 const ZIEL={get value(){return WORLD._dbg.CAM.cd||30}},FADE='#ifdef USE_INSTANCING\n{float nah=1.-smoothstep(.5,.74,length(vViewPosition)/uZiel),mi=1.-smoothstep(.45,.85,length(vCP.xy/vCP.w*vec2(1.,.9)));vec2 px=mod(floor(gl_FragCoord.xy),4.);float ra=fract(dot(px,vec2(.25,.5625))+mod(px.x*px.y,2.)*.1875);if(ra<nah*mi*.9)discard;}\n#endif';
 function snowy(m,lo,hi,leaf){m.onBeforeCompile=sh=>{const G=WORLD._dbg.GU;sh.uniforms.uSnow=G.snow;sh.uniforms.uSnowCol=G.snowCol;
   sh.vertexShader='varying vec3 vWN;varying vec3 vWP;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vWN=normalize(mat3(modelMatrix)*normal);vWP=(modelMatrix*vec4(position,1.)).xyz;');
   let f='uniform float uSnow;uniform vec3 uSnowCol;varying vec3 vWN;varying vec3 vWP;\n'+sh.fragmentShader;
   f=f.replace('#include <color_fragment>','#include <color_fragment>\n {float wv=sin(vWP.x*5.3+vWP.y*3.1)*sin(vWP.z*4.7-vWP.y*2.3)*'+(leaf?'.24':'.09')+';float sk=smoothstep('+lo+','+hi+',normalize(vWN).y+wv)*uSnow;'+(leaf?'float sh0=clamp(vColor.r,.55,1.);diffuseColor.rgb=mix(diffuseColor.rgb,uSnowCol*sh0,sk);':'diffuseColor.rgb=mix(diffuseColor.rgb,uSnowCol,sk);')+'}');
   if(leaf){sh.uniforms.uZiel=ZIEL;sh.vertexShader=sh.vertexShader.replace('varying vec3 vWN;','varying vec3 vWN;varying vec4 vCP;').replace('#include <project_vertex>','#include <project_vertex>\n vCP=gl_Position;');
    f='uniform float uZiel;varying vec4 vCP;\n'+f.replace('#include <map_fragment>',FADE+'\n#include <map_fragment>')}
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
 const NDIR='models/natur/',tcache={},trees={},leafMs={};let leafM=null;
 const LEAF={fruehling:[1.05,1.62,.95],sommer:[.9,1.45,.9],herbst:[6.4,1.35,.3],winter:[.62,.95,.85]};
 function prepTree(sc){sc.traverse(m=>{if(!m.isMesh)return;m.castShadow=true;const old=m.material;if(old.map)old.map.colorSpace=THREE.SRGBColorSpace;
   if(/Lea/.test(old.name)){const ge=m.geometry,p=ge.attributes.position,nn=ge.attributes.normal,bb=new THREE.Box3().setFromBufferAttribute(p),c=bb.getCenter(new THREE.Vector3()),R=bb.getSize(new THREE.Vector3()).length()*.42,v=new THREE.Vector3(),col=new Float32Array(p.count*3);
    for(let k=0;k<p.count;k++){v.fromBufferAttribute(p,k).sub(c);const rad=Math.min(1,v.length()/R),hy=Math.min(1,Math.max(0,(v.y/R+1)*.5));v.normalize();v.y+=1.5;v.normalize();nn.setXYZ(k,v.x,v.y,v.z);const b=(.5+.5*rad)*(.72+.38*hy);col[k*3]=b;col[k*3+1]=b;col[k*3+2]=b}
    ge.setAttribute('color',new THREE.BufferAttribute(col,3));nn.needsUpdate=true;
    const nadel=/Pine/.test(old.name),lk=nadel?'nadel':'laub';let lm=leafMs[lk];
    if(!lm){lm=leafMs[lk]=new THREE.MeshLambertMaterial({map:old.map,alphaTest:.42,side:THREE.DoubleSide,vertexColors:true});lm.userData.kind=lk;snowy(lm,nadel?'.5':'.58',nadel?'.8':'.86',true);
     lm.userData.depth=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map:old.map,alphaTest:.42});if(nadel){lm.color.setRGB(.95,1.75,1.15);lm.userData.nadel=1}else leafM=lm}
    m.material=lm;m.customDepthMaterial=lm.userData.depth;m.receiveShadow=false;m.userData.leaf=1}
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
 // Frühlingsblüten: kleine Büschel aus zwei bis drei fünfblättrigen Blüten. Die Stellen (Ort + Richtung nach außen) sind vorberechnet: gleichmäßig verteilt, außen auf dem Laub und mit Abstand zu den Früchten
 const BLP={"CommonTree_1":[[-0.36,5.35,-1.14,-0.06,0.62,-0.78],[0.64,3.56,1.53,0.36,-0.66,0.66],[0.81,2.96,-0.74,0.35,-0.87,-0.35],[1.53,5.32,0.01,0.97,-0.1,0.23],[-1.24,4.71,0.84,-0.78,-0.09,0.62],[-1.28,3.41,-0.85,-0.53,-0.76,-0.38],[-0.1,6.62,0.24,-0.3,0.83,0.47],[0.1,5.61,1.12,0.06,0.8,0.59],[-0.86,3.62,1.65,-0.48,-0.54,0.69],[0.7,6.17,-0.79,0.24,0.72,-0.64],[-1.0,5.92,0.38,-0.38,0.92,0.12],[1.14,4.21,0.59,0.98,-0.17,-0.14],[0.63,4.75,1.32,0.57,0.33,0.75],[0.29,4.78,-0.39,0.92,-0.35,0.17],[0.5,5.89,0.17,0.22,0.78,0.59],[1.14,3.84,-0.4,0.99,-0.03,-0.1],[-0.8,4.58,-1.27,-0.36,-0.02,-0.93],[-0.08,6.51,-0.65,-0.36,0.83,-0.43],[-0.78,4.35,1.4,-0.67,0.02,0.74],[-0.46,5.8,-0.64,-0.52,0.71,-0.48],[-0.98,5.22,-0.83,-0.55,0.63,-0.54],[1.11,6.11,-0.02,0.69,0.67,0.27],[0.49,3.68,0.89,0.43,-0.9,0.05],[-1.21,3.72,-0.3,-0.66,-0.75,0.06],[0.76,5.5,-0.84,0.55,0.06,-0.83],[-0.52,6.51,-0.31,-0.62,0.77,-0.15]],"CommonTree_2":[[0.8,5.27,0.55,0.83,0.42,0.35],[-1.01,3.7,-0.68,-0.23,-0.85,-0.46],[-0.34,3.75,1.88,0.2,-0.62,0.76],[-0.35,7.04,0.11,-0.5,0.85,-0.14],[0.75,3.79,-0.89,0.08,-0.85,-0.52],[1.1,3.63,0.78,0.5,-0.85,0.18],[-1.21,5.05,0.41,-0.61,0.5,0.62],[1.14,6.23,-0.58,0.61,0.72,-0.34],[-0.2,5.54,-0.55,-0.74,0.47,-0.49],[1.21,4.94,-0.84,0.74,-0.13,-0.66],[-0.01,4.38,1.06,-0.08,-0.72,0.68],[-1.16,5.11,-0.77,-0.47,0.48,-0.74],[0.66,6.95,0.27,0.47,0.87,0.15],[1.21,4.59,0.95,0.89,-0.26,0.38],[-0.97,4.08,0.61,-0.32,-0.76,0.56],[0.31,6.66,-0.5,-0.17,0.92,-0.35],[1.5,4.13,-0.48,0.83,-0.55,-0.09],[-1.56,4.31,-0.03,-0.9,-0.45,0.01],[-0.06,6.06,-0.47,-0.82,0.45,-0.36],[1.11,4.37,-0.96,0.53,-0.42,-0.73],[0.68,5.27,-0.95,0.05,-0.25,-0.97],[-1.24,4.24,-0.55,-0.64,-0.56,-0.53],[0.02,6.85,-0.17,-0.19,0.9,-0.39],[0.77,6.8,-0.08,0.36,0.93,0.05],[1.39,4.21,0.85,0.87,-0.46,0.2],[-0.92,4.0,-0.98,-0.19,-0.65,-0.74]],"CommonTree_5":[[0.58,5.59,0.61,0.45,0.85,0.28],[-0.78,5.8,-1.43,-0.54,0.58,-0.61],[-1.21,4.21,0.99,-0.78,0.02,0.62],[-0.88,4.31,-0.92,-0.7,-0.44,-0.56],[0.64,6.13,-0.78,0.45,0.87,-0.21],[-1.07,5.41,0.31,-0.74,0.67,0.11],[0.23,5.08,-1.05,0.62,0.09,-0.78],[-0.26,3.81,1.2,0.27,-0.36,0.89],[-0.05,5.49,0.95,-0.01,0.7,0.72],[0.02,4.5,-1.25,0.21,-0.53,-0.82],[0.19,6.16,-1.06,0.16,0.91,-0.39],[-0.8,3.81,0.94,-0.42,-0.52,0.74],[-0.92,5.61,-1.1,-0.69,0.59,-0.43]]};
 let blM=null;
 function bluetenGeo(f,r0,rosa){const pos=[],nor=[],col=[],v=new THREE.Vector3(),p=new THREE.Vector3(),t=new THREE.Vector3(),b=new THREE.Vector3(),A=new THREE.Vector3(),B=new THREE.Vector3(),D=new THREE.Vector3();
  const put=(q,cl)=>{pos.push(q.x,q.y,q.z);nor.push(v.x,v.y,v.z);col.push(cl[0],cl[1],cl[2])},aus=rosa?[1,.66,.79]:[1,.91,.94],inn=rosa?[1,.45,.62]:[1,.66,.77],mit=[1,.82,.3];
  (BLP[f]||BLP.CommonTree_5).forEach((e,k)=>{v.set(e[3],e[4]+.15,e[5]).normalize();t.set(-v.z,.01,v.x).normalize();b.crossVectors(v,t);const n=2+(k%3?1:0);
   for(let u=0;u<n;u++){const w=k*2.1+u*6.283/n,r=r0*(u===0?1:.78),of=r0*(u===0?.55:1.05);p.set(e[0],e[1],e[2]).addScaledVector(t,Math.cos(w)*of).addScaledVector(b,Math.sin(w)*of).addScaledVector(v,.13+u*.015);
    for(let q=0;q<5;q++){const a=w+q*1.2566,dir=(an,ra,h,o)=>o.copy(p).addScaledVector(t,Math.cos(an)*ra).addScaledVector(b,Math.sin(an)*ra).addScaledVector(v,h);
     dir(a-.5,r*.72,r*.16,A);dir(a+.5,r*.72,r*.16,B);dir(a,r,r*.2,D);put(p,inn);put(A,aus);put(B,aus);put(A,aus);put(D,aus);put(B,aus)}
    for(let q=0;q<3;q++){const a=w+q*2.094;A.copy(p).addScaledVector(v,r*.12).addScaledVector(t,Math.cos(a)*r*.24).addScaledVector(b,Math.sin(a)*r*.24);put(A,mit)}}});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));return g}
 function blMat(){return blM||(blM=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide,emissive:0x3a2c30}),blM.onBeforeCompile=sh=>{sh.uniforms.uZiel=ZIEL;sh.vertexShader='varying vec4 vCP;\n'+sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n vCP=gl_Position;');sh.fragmentShader='uniform float uZiel;varying vec4 vCP;\n'+sh.fragmentShader.replace('#include <map_fragment>',FADE+'\n#include <map_fragment>').replace('#include <normal_fragment_begin>','float faceDirection=1.0;vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;')},blM)}
 function blueten(sc,f){let leaf=null;sc.traverse(m=>{if(m.isMesh&&m.userData.leaf)leaf=m});if(!leaf)return;const m=new THREE.Mesh(bluetenGeo(f,.185,f==='CommonTree_5'),blMat());m.userData.blossom=1;m.visible=false;m.position.copy(leaf.position);m.quaternion.copy(leaf.quaternion);m.scale.copy(leaf.scale);leaf.parent.add(m)}
 function loadTree(f){if(!tcache[f])tcache[f]=new Promise((res,rej)=>L.load(NDIR+f+'.gltf',g=>{const t=prepTree(g.scene);try{if(!/Pine/.test(f)){twigs(t);blueten(t,f)}}catch(e){console.warn('Zweige',e)}res(t)},undefined,rej));return tcache[f]}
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
  if(!forestDone)buildForest();if(forestSeason!==s){forestSeason=s;const w=s==='winter';for(const F of forest)if(F.laub){if(F.part==='leaf')F.im.visible=!w;else if(F.part==='twig')F.im.visible=w;else if(F.part==='bl')F.im.visible=s==='fruehling'}WORLD.shDirty=true}
  for(const id in trees){const t=trees[id];if(!t.g)continue;t.g.visible=WORLD.area===(t.area||'hof');growTree(t);const w=s==='winter';if(t.w!==s){t.w=s;t.g.traverse(m=>{if(m.userData.blossom)m.visible=s==='fruehling';else if(m.userData.leaf)m.visible=!w;else if(m.userData.twig)m.visible=w});WORLD.shDirty=true}}}
 // ---- Wald in Hofnähe: dieselben Paket-Bäume, als Instanzen je Kachel (wenige Zeichenaufrufe, Kacheln außerhalb des Bildes fallen weg) ----
 const WALD={eiche:['CommonTree_3',.82],birke:['CommonTree_5',.8],fichte:['Pine_5',.92],kiefer:['Pine_2',.95],weide:['CommonTree_2',.68]},forest=[];let forestDone=false;
 function parts(sc){sc.updateMatrixWorld(true);const o={};sc.traverse(m=>{if(!m.isMesh||m.userData.blossom)return;const g=m.geometry.clone();g.applyMatrix4(m.matrixWorld);o[m.userData.twig?'twig':m.userData.leaf?'leaf':'bark']={g,mat:m.material,dep:m.customDepthMaterial}});return o}
 // leichte Fassung für den Wald: Laub = weniger, dafür größere Blattkarten; Holz = grobes Raster
 function thin(g,keep,grow){const n=g.index?g.toNonIndexed():g.clone(),p=n.attributes.position,T=p.count/3,par=new Int32Array(T).map((_,i)=>i),find=i=>{while(par[i]!==i)i=par[i]=par[par[i]];return i},at=new Map();
  for(let i=0;i<p.count;i++){const k=Math.round(p.getX(i)*500)+','+Math.round(p.getY(i)*500)+','+Math.round(p.getZ(i)*500),t=i/3|0;if(at.has(k))par[find(t)]=find(at.get(k));else at.set(k,t)}
  const gr=new Map();for(let t=0;t<T;t++){const r=find(t);(gr.get(r)||gr.set(r,[]).get(r)).push(t)}
  const names=Object.keys(n.attributes),out={};for(const a of names)out[a]=[];let c=0;for(const ts of gr.values()){c++;if((c*.61803%1)>keep)continue;let x=0,y=0,z=0,m=0;for(const t of ts)for(let q=0;q<3;q++){x+=p.getX(t*3+q);y+=p.getY(t*3+q);z+=p.getZ(t*3+q);m++}x/=m;y/=m;z/=m;
   for(const t of ts)for(let q=0;q<3;q++){const i=t*3+q;for(const a of names){const A=n.attributes[a];if(a==='position')out[a].push(x+(p.getX(i)-x)*grow,y+(p.getY(i)-y)*grow,z+(p.getZ(i)-z)*grow);else for(let w=0;w<A.itemSize;w++)out[a].push(A.array[i*A.itemSize+w])}}}
  const g2=new THREE.BufferGeometry();for(const a of names)g2.setAttribute(a,new THREE.Float32BufferAttribute(out[a],n.attributes[a].itemSize));return[g2,gr.size]}
 function coarse(g,r){const n=g.index?g.toNonIndexed():g.clone(),p=n.attributes.position,cell=new Map(),key=[];for(let i=0;i<p.count;i++){const k=Math.round(p.getX(i)/r)+','+Math.round(p.getY(i)/(r*2.2))+','+Math.round(p.getZ(i)/r);key.push(k);const c=cell.get(k)||cell.set(k,[0,0,0,0]).get(k);c[0]+=p.getX(i);c[1]+=p.getY(i);c[2]+=p.getZ(i);c[3]++}
  const names=Object.keys(n.attributes),out={};for(const a of names)out[a]=[];for(let t=0;t<p.count;t+=3){if(key[t]===key[t+1]||key[t]===key[t+2]||key[t+1]===key[t+2])continue;for(let q=0;q<3;q++){const i=t+q,c=cell.get(key[i]);for(const a of names){const A=n.attributes[a];if(a==='position')out[a].push(c[0]/c[3],c[1]/c[3],c[2]/c[3]);else for(let w=0;w<A.itemSize;w++)out[a].push(A.array[i*A.itemSize+w])}}}
  const g2=new THREE.BufferGeometry();for(const a of names)g2.setAttribute(a,new THREE.Float32BufferAttribute(out[a],n.attributes[a].itemSize));return g2}
 function lite(pt,nadel){const o={},tri=g=>(g.index?g.index.count:g.attributes.position.count)/3;for(const k in pt){const q=pt[k];let g=q.g;
   if(k==='leaf'){const r=thin(g,nadel?.6:.3,nadel?1.2:1.75);g=r[0]}else if(k==='bark')g=coarse(g,.2);else g=coarse(g,.09);o[k]={g,mat:q.mat,dep:q.dep};LITE.push([k,tri(q.g),tri(g)])}return o}
 const LITE=[];
 function buildForest(){const A=WORLD._dbg&&WORLD._dbg.A;if(forestDone||!A)return;for(const a in A)if(!A[a].packTrees)return;forestDone=true;
  const M4=new THREE.Matrix4(),P=new THREE.Vector3(),Q=new THREE.Quaternion(),S=new THREE.Vector3(),Y=new THREE.Vector3(0,1,0),col=new THREE.Color(),TL=45;
  for(const a in A){const by={};for(const p of A[a].packTrees){const k=p.k+'|'+Math.floor(p.x/TL)+'|'+Math.floor(p.z/TL);(by[k]||(by[k]=[])).push(p)}
   for(const k in by){const list=by[k],kind=k.split('|')[0],[f,sc]=WALD[kind];loadTree(f).then(src=>{const pt=src.userData.parts||(src.userData.parts=lite(parts(src),/Pine/.test(f)));
     if(kind==='birke'){const wk=list.filter(p=>Math.abs(Math.sin(p.x*3.7+p.z*9.1)*1571.3)%1<.45);if(wk.length){if(!pt.bl)pt.bl=bluetenGeo('CommonTree_5',.24,false);const im=new THREE.InstancedMesh(pt.bl,blMat(),wk.length);
       wk.forEach((p,i)=>{const h=Math.abs(Math.sin(p.x*12.9898+p.z*78.233)*43758.5453)%1,s=sc*p.s*(.9+h*.25);im.setMatrixAt(i,M4.compose(P.set(p.x,0,p.z),Q.setFromAxisAngle(Y,p.ry+h*6.28),S.set(s,s*(.94+h*.14),s)))});
       im.instanceMatrix.needsUpdate=true;im.computeBoundingSphere();im.computeBoundingBox();im.name='wald-blueten';im.visible=false;A[a].grp.add(im);forest.push({im,part:'bl',laub:true})}}
     for(const part of['bark','leaf','twig']){const q=pt[part];if(!q)continue;const im=new THREE.InstancedMesh(q.g,q.mat,list.length);im.castShadow=part!=='twig';im.receiveShadow=false;if(q.dep)im.customDepthMaterial=q.dep;
      list.forEach((p,i)=>{const h=Math.abs(Math.sin(p.x*12.9898+p.z*78.233)*43758.5453)%1,s=sc*p.s*(.9+h*.25);im.setMatrixAt(i,M4.compose(P.set(p.x,0,p.z),Q.setFromAxisAngle(Y,p.ry+h*6.28),S.set(s,s*(.94+h*.14),s)));
       if(part==='leaf'){const v=.86+h*.3;if(kind==='birke')col.setRGB(v*1.12,v*1.05,v*.7);else if(kind==='weide')col.setRGB(v*1.05,v*1.08,v*.85);else if(kind==='eiche')col.setRGB(v*.92,v*.95,v);else col.setRGB(v,v,v);im.setColorAt(i,col)}});
      im.instanceMatrix.needsUpdate=true;if(im.instanceColor)im.instanceColor.needsUpdate=true;im.computeBoundingSphere();im.computeBoundingBox();im.name='wald-'+kind;A[a].grp.add(im);
      const laub=kind!=='fichte'&&kind!=='kiefer';if(part==='twig')im.visible=false;forest.push({im,part,laub})}forestSeason=null;WORLD.shDirty=true}).catch(e=>console.warn('Modell fehlt',f,e))}}}
 let forestSeason=null;
 function init(){if(ready||!on||typeof WORLD==='undefined'||!WORLD.scene)return;ready=true;L=new GLTFLoader();
  for(const ev of['objs','obj','repair','built','job:done'])CORE.on(ev,()=>setTimeout(()=>{sync();syncTrees()},60));CORE.on('area',()=>setTimeout(vis,0));sync();syncTrees();deco();setInterval(vis,700);setInterval(tickTrees,250)}
 function vis(){for(const id in live){const m=live[id];if(m.g)m.g.visible=WORLD.area===(m.area||'hof')}}
 return{LITE,init,sync:()=>sync(),get on(){return on}}})();
