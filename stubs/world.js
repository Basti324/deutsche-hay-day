/* PLATZHALTER – echte Version: src/world.js (Welt & Licht). Graue Kästen, einfache Kamera. */
const WORLD=(()=>{const W={area:'hof',uTime:{value:0},mats:{}};const pick=[],anch={};
 const rc=new THREE.Raycaster(),v2=new THREE.Vector2(),pl=new THREE.Plane(new THREE.Vector3(0,1,0),0),tv=new THREE.Vector3();
 function init(cv){const r=W.renderer=new THREE.WebGLRenderer({canvas:cv,antialias:true});r.setPixelRatio(Math.min(devicePixelRatio,2));
  const sc=W.scene=new THREE.Scene();sc.background=new THREE.Color(0xcfe3ee);W.camera=new THREE.PerspectiveCamera(35,1,1,800);
  sc.add(new THREE.HemisphereLight(0xffffff,0x88aa66,1.6));const sun=new THREE.DirectionalLight(0xffffff,1.5);sun.position.set(-30,60,20);sc.add(sun);
  W.mats.base=new THREE.MeshLambertMaterial({color:0xffffff});
  for(const a of Object.values(LAYOUT.areas)){const[x0,x1,z0,z1]=a.bounds;const g=new THREE.Mesh(new THREE.PlaneGeometry(x1-x0,z1-z0),new THREE.MeshLambertMaterial({color:0x9cc46a}));g.rotation.x=-Math.PI/2;g.position.set((x0+x1)/2,0,(z0+z1)/2);sc.add(g)}
  for(const o of LAYOUT.objects){const m=new THREE.Mesh(new THREE.BoxGeometry(o.w,o.h,o.d),new THREE.MeshLambertMaterial({color:o.type==='feld'?0x8a5530:0xb07040}));m.position.set(o.x,o.h/2,o.z);m.userData.id=o.id;sc.add(m);pick.push(m);anch[o.id]=new THREE.Vector3(o.x,o.h+.6,o.z)}
  W.ring=new THREE.Mesh(new THREE.RingGeometry(1.6,1.9,32),new THREE.MeshBasicMaterial({color:0xffe14d}));W.ring.rotation.x=-Math.PI/2;W.ring.visible=false;sc.add(W.ring);
  [W.cx,W.cz]=LAYOUT.areas.hof.cam;W.dist=80;resize();addEventListener('resize',resize);
  let down=null;cv.addEventListener('pointerdown',e=>{down={x:e.clientX,y:e.clientY,cx:W.cx,cz:W.cz,m:0}});
  cv.addEventListener('pointermove',e=>{if(!down)return;const dx=e.clientX-down.x,dy=e.clientY-down.y;down.m=Math.max(down.m,Math.hypot(dx,dy));const k=W.dist/innerHeight*.6;W.cx=down.cx-dx*k;W.cz=down.cz-dy*k*1.3});
  cv.addEventListener('pointerup',e=>{if(down&&down.m<6)tap(e.clientX,e.clientY);down=null});
  cv.addEventListener('wheel',e=>{W.dist=CORE.clamp(W.dist*(1+e.deltaY*.001),25,140)},{passive:true})}
 function tap(x,y){v2.set(x/innerWidth*2-1,-y/innerHeight*2+1);rc.setFromCamera(v2,W.camera);
  const h=rc.intersectObjects(pick,true).find(h=>{let o=h.object;while(o&&!o.userData.id)o=o.parent;return o&&o.visible});
  if(h){let o=h.object;while(!o.userData.id)o=o.parent;CORE.emit('pick',{id:o.userData.id});return}
  const p=new THREE.Vector3();if(rc.ray.intersectPlane(pl,p))CORE.emit('ground',{area:W.area,x:p.x,z:p.z})}
 function resize(){W.renderer.setSize(innerWidth,innerHeight,false);W.camera.aspect=innerWidth/innerHeight;W.camera.updateProjectionMatrix()}
 function update(){const c=W.camera,el=1.03;c.position.set(W.cx,W.dist*Math.sin(el),W.cz+W.dist*Math.cos(el));c.lookAt(W.cx,0,W.cz);if(W.hl){const o=LAYOUT.byId[W.hl];if(o)W.ring.position.set(o.x,.05,o.z)}}
 function isBlocked(area,x,z){for(const o of LAYOUT.objects){if(o.area!==area||o.type==='weg')continue;if(Math.abs(x-o.x)<o.w/2&&Math.abs(z-o.z)<o.d/2)return true}return false}
 return Object.assign(W,{init,update,render:()=>W.renderer.render(W.scene,W.camera),isBlocked,bounds:a=>LAYOUT.areas[a].bounds,
  showArea(a,x,z){W.area=a;W.cx=x;W.cz=z},focus(x,z){W.cx=x;W.cz=z},
  project(v){tv.copy(v).project(W.camera);return{x:(tv.x+1)/2*innerWidth,y:(1-tv.y)/2*innerHeight,on:tv.z<1&&Math.abs(tv.x)<1.2&&Math.abs(tv.y)<1.2}},
  anchor:id=>anch[id]||null,highlight(id){W.hl=id;W.ring.visible=!!id},addPickable(obj,id){obj.userData.id=id;pick.push(obj)},
  setQuality(){},stats:()=>({fps:0,calls:W.renderer.info.render.calls,tris:W.renderer.info.render.triangles,lvl:'mittel',pr:1})})})();
