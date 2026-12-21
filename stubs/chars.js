/* PLATZHALTER – echte Version: src/chars.js (Figuren & Tiere). Roter Stift, läuft geradeaus. */
const CHARS=(()=>{let av,goal=null,res=null,doT=0,doRes=null,area='hof';
 const go=(x,z)=>new Promise(r=>{goal=[x,z];res=r});
 function init(){av=new THREE.Mesh(new THREE.CapsuleGeometry(.35,1,4,8),new THREE.MeshLambertMaterial({color:0xd04030}));const s=LAYOUT.areas.hof.spawn;av.position.set(s[0],.85,s[1]);WORLD.scene.add(av)}
 function update(dt){if(goal){const dx=goal[0]-av.position.x,dz=goal[1]-av.position.z,d=Math.hypot(dx,dz),s=3.5*dt;
   if(d<=s){av.position.x=goal[0];av.position.z=goal[1];goal=null;const r=res;res=null;r&&r(true)}else{av.position.x+=dx/d*s;av.position.z+=dz/d*s}}
  if(doRes){doT-=dt;if(doT<=0){const r=doRes;doRes=null;r(true)}}}
 return{init,update,avatarGo:(a,x,z)=>go(x,z),
  async avatarTravel(to){const t=LAYOUT.travel.find(t=>t.from===area&&t.to===to);if(!t)return false;await go(t.at[0],t.at[1]);CORE.emit('travel',{to});await new Promise(r=>setTimeout(r,800));
   area=to;av.position.set(t.arrive[0],.85,t.arrive[1]);WORLD.showArea(to,t.arrive[0],t.arrive[1]);return true},
  avatarDo:(a,s)=>new Promise(r=>{doT=s;doRes=r}),avatarPos:()=>({area,x:av.position.x,z:av.position.z}),npcPos:()=>null}})();
