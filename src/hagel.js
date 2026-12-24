/* ===== HAGEL: Eiskörner, die auf Dächer und Boden prasseln, abspringen, liegen bleiben und schmelzen (23.12.2026, vorerst nur im Testhof, wartet auf Abnahme) =====
   Damit man ihn nicht mit Schnee verwechselt: runde, glänzende Eiskugeln statt Flocken, schneller schräger Fall mit Leuchtspur, Springen, Kullern, Liegenbleiben.
   Die Höhe von Dächern und Bäumen kommt aus einem kleinen Tiefenbild von oben (karte), das nur beim Beginn und nach Kamerafahrten neu gezeichnet wird. */
const HAGEL=(()=>{
 const NF=150,NL=1000,NS=40,R=96,HOCH=16;   // fallende Körner, liegende Körner, Spritzer, Auflösung der Höhenkarte
 let K=null,M=null,L=null,S=null,Z=null,D=null,C=null,da=0,liegt=0,ziel=0,naechst=0,nSp=0,KA=null;const fl=[],li=[],sp=[];
 const rnd=(a,b)=>a+Math.random()*(b-a);
 function bau(){D=new THREE.Object3D();C=new THREE.Color();const sc=WORLD.scene,eis=new THREE.MeshPhongMaterial({color:0xe4f2fb,emissive:0x4a6478,specular:0xffffff,shininess:90,flatShading:true});
  const kugel=new THREE.IcosahedronGeometry(1,1),mk=(g,m,n,o)=>{const q=new THREE.InstancedMesh(g,m,n);q.frustumCulled=false;q.name='hagel';q.renderOrder=o;q.instanceMatrix.setUsage(THREE.DynamicDrawUsage);for(let i=0;i<n;i++)weg(q,i);sc.add(q);return q};
  M=mk(kugel,eis,NF,0);L=mk(new THREE.IcosahedronGeometry(1,0).scale(1,.86,1),eis,NL,0);
  // Leuchtspur: schmal, oben durchsichtig
  const g=new THREE.CylinderGeometry(.18,.9,1,5,1,true).translate(0,.5,0),n=g.attributes.position.count,f=new Float32Array(n*4);for(let i=0;i<n;i++)f.set([1,1,1,g.attributes.position.getY(i)>.5?0:.62],i*4);g.setAttribute('color',new THREE.BufferAttribute(f,4));
  S=mk(g,new THREE.MeshBasicMaterial({color:0xdcefff,vertexColors:true,transparent:true,depthWrite:false,toneMapped:false}),NF,5);
  // Aufprall: kleiner Kranz aus Splittern
  const cv=document.createElement('canvas');cv.width=cv.height=64;const x=cv.getContext('2d');x.strokeStyle='#fff';x.lineCap='round';for(let i=0;i<8;i++){const a=i/8*6.283+.2,r=i%2?26:19;x.lineWidth=i%2?3.4:5;x.beginPath();x.moveTo(32+Math.cos(a)*12,32+Math.sin(a)*12);x.lineTo(32+Math.cos(a)*r,32+Math.sin(a)*r);x.stroke()}
  const t=new THREE.CanvasTexture(cv);Z=mk(new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,toneMapped:false,opacity:.85}),NS,4);
  for(let i=0;i<NF;i++)fl.push({an:0});for(let i=0;i<NL;i++)li.push({r:0,x:0,y:0,z:0,k:0,ph:Math.random()});for(let i=0;i<NS;i++)sp.push({t:9});
  K={rt:new THREE.WebGLRenderTarget(R,R),cam:new THREE.OrthographicCamera(-1,1,1,-1,.1,HOCH+2),mat:new THREE.MeshDepthMaterial({side:THREE.DoubleSide}),d:new Uint8Array(R*R*4),x:1e9,z:1e9,w:1,t:1};
  K.mat.blending=THREE.NoBlending;K.cam.up.set(0,0,-1)}
 // Regenschirme: Während des Schauers spannt jeder seinen auf, beim Arbeiten bleibt er zu
 const FARBE=[0xc8352f,0x2f6fb0,0xe2a72e,0x4b8f4a,0x8a5aa8,0xd9773a,0x3b9a98];let SG=null;const SM=[];
 function schirm(H,i){if(!SG){const n=8,r=.6,p=[],f=[],z=(a,v)=>{const q=r*Math.sin(v)/Math.sin(1.1)*(v>1?1-.07*Math.pow(Math.abs(Math.sin(a*n/2)),.8):1);return[Math.cos(a)*q,.36*(Math.cos(v)-Math.cos(1.1))/(1-Math.cos(1.1)),Math.sin(a)*q]};
   for(let s=0;s<n;s++)for(let u=0;u<4;u++)for(let v=0;v<4;v++){const a=(s+u/4)/n*6.2832,b=(s+(u+1)/4)/n*6.2832,c=v/4*1.1,d=(v+1)/4*1.1,h=s%2?1:.8;for(const q of[z(a,c),z(b,d),z(a,d),z(a,c),z(b,c),z(b,d)]){p.push(...q);f.push(h,h,h)}}
   SG=new THREE.BufferGeometry();SG.setAttribute('position',new THREE.Float32BufferAttribute(p,3));SG.setAttribute('color',new THREE.Float32BufferAttribute(f,3));SG.computeVertexNormals()}
  const g=new THREE.Group(),d=new THREE.Mesh(SG,new THREE.MeshLambertMaterial({color:FARBE[i%FARBE.length],vertexColors:true,side:THREE.DoubleSide})),st=new THREE.Mesh(new THREE.CylinderGeometry(.018,.018,1,6).translate(0,-.1,0),new THREE.MeshLambertMaterial({color:0x6b4a2e})),k=new THREE.Mesh(new THREE.SphereGeometry(.035,8,6).translate(0,.4,0),st.material);d.castShadow=true;g.add(d,st,k);g.position.set(0,1.6,.02);g.rotation.x=-.12;g.visible=false;H.grp.add(g);return{g,s:0,H}}
 function schirme(dt,an){const L=CHARS.menschen();L.forEach((H,i)=>{if(!H)return;let q=SM[i];if(!q||q.H!==H){if(!an)return;q=SM[i]=schirm(H,i)}const auf=an&&(!H.act||H.act==='schutz')&&!(i&&GEWITTER.an());   // bei Gewitter rennen die anderen lieber heim
   if(!auf&&q.s<.01){q.g.visible=false;return}q.s+=((auf?1:0)-q.s)*Math.min(1,dt*7);q.g.visible=true;const k=q.s;q.g.scale.set(.15+.85*k,.6+.4*k,.15+.85*k);q.g.rotation.z=.05*Math.sin(performance.now()/420+i)})}
 const weg=(q,i)=>{D.position.set(0,-60,0);D.scale.setScalar(0);D.updateMatrix();q.setMatrixAt(i,D.matrix)};
 // Höhenkarte der sichtbaren Gegend
 function karte(c,si){const r=WORLD.renderer,sc=WORLD.scene,cam=K.cam,aus=[];K.x=c.x;K.z=c.z;K.w=si.w*1.5;K.t=si.t*1.5;cam.left=-K.w;cam.right=K.w;cam.top=K.t;cam.bottom=-K.t;cam.position.set(c.x,HOCH,c.z);cam.lookAt(c.x,0,c.z);cam.updateProjectionMatrix();cam.updateMatrixWorld();
  sc.traverse(o=>{if(o.visible&&(o.isPoints||o.name==='hagel'||o.name==='blueten'||o.material&&o.material.transparent)){aus.push(o);o.visible=false}});for(const g of CHARS.gruppen())if(g.visible){aus.push(g);g.visible=false}
  const sh=r.shadowMap.autoUpdate,bg=sc.background,rt=r.getRenderTarget(),cc=r.getClearColor(new THREE.Color()),ca=r.getClearAlpha(),ac=r.autoClear;r.shadowMap.autoUpdate=false;r.autoClear=true;sc.background=null;sc.overrideMaterial=K.mat;r.setClearColor(0,1);
  try{r.setRenderTarget(K.rt);r.clear();r.render(sc,cam);r.readRenderTargetPixels(K.rt,0,0,R,R,K.d);K.ok=1}catch(e){K.ok=0}
  sc.overrideMaterial=null;sc.background=bg;r.setRenderTarget(rt);r.setClearColor(cc,ca);r.shadowMap.autoUpdate=sh;r.autoClear=ac;for(const o of aus)o.visible=true}
 function hoehe(x,z){if(!K.ok)return 0;const u=Math.floor((x-K.x+K.w)/(2*K.w)*R),v=Math.floor((K.z-z+K.t)/(2*K.t)*R);if(u<0||v<0||u>=R||v>=R)return 0;const d=K.d[(v*R+u)*4];if(!d)return 0;const h=HOCH-.1-(1-d/255)*(HOCH+1.9);return h<.32&&h>-.32?0:h}
 function spritz(x,y,z,s){const q=sp[nSp];nSp=(nSp+1)%NS;q.t=0;q.x=x;q.y=y;q.z=z;q.s=s;q.r=Math.random()*3}
 function lege(q,x,y,z,r){q.x=x;q.y=y;q.z=z;q.r=r;q.k=0;q.n=1}
 // an = es hagelt gerade; c = Bildmitte, si = halbe Breite und Tiefe des sichtbaren Bodens
 function update(dt,an,c,si){if(!M){if(!an)return;bau()}da+=((an?1:0)-da)*Math.min(1,dt*(an?.8:1.6));const viel=Math.min(1,Math.max(.55,si.k*.8));
  if(!an&&da<.01&&liegt===0){if(M.visible)M.visible=S.visible=Z.visible=L.visible=false;KA=null;return}M.visible=S.visible=Z.visible=L.visible=true;
  if(an&&(KA!==WORLD.area||Math.abs(c.x-K.x)>si.w*.35||Math.abs(c.z-K.z)>si.t*.35||Math.abs(K.w-si.w*1.5)>si.w*.3)){if(KA!==WORLD.area)for(const q of li)q.r=0;KA=WORLD.area;karte(c,si)}
  const nF=an||da>.05?Math.round(NF*viel*da):0,g=.05*Math.max(1,Math.sqrt(si.k)*1.12);   // kirschgroß; weiter weg etwas größer, damit man sie sieht
  for(let i=0;i<NF;i++){const p=fl[i];
   if(!p.an){if(i>=nF||Math.random()>dt*5){weg(M,i);weg(S,i);continue}Object.assign(p,{an:1,x:c.x+rnd(-1.15,1)*si.w,z:c.z+rnd(-1.1,1)*si.t,y:rnd(9,15),vx:rnd(2.4,4.2),vy:-rnd(20,26),vz:rnd(-.6,.9),r:g*rnd(.75,1.5)*(Math.random()<.07?1.7:1),n:0,t:0,ro:rnd(0,6)})}
   p.t+=dt;p.vy-=(p.n?21:6)*dt;const y0=p.y;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.ro+=dt*(p.n?14:4);const h=hoehe(p.x,p.z);
   if(p.y<h+p.r&&p.vy<0){
    if(h<-.32){p.an=0;spritz(p.x,-.02,p.z,.7);weg(M,i);weg(S,i);continue}   // ins Wasser
    if(y0<h-.8){p.vx*=-.5;p.vz*=-.5;p.x+=p.vx*dt*2}   // seitlich gegen eine Wand
    else{const e=.5,gx=(hoehe(p.x+e,p.z)-hoehe(p.x-e,p.z))/(2*e),gz=(hoehe(p.x,p.z+e)-hoehe(p.x,p.z-e))/(2*e),dach=h>.35;p.y=h+p.r;if(!p.n)spritz(p.x,p.y+.03,p.z,p.r*6.5);p.n++;
     const v=Math.min(13,-p.vy)*rnd(.24,.42)/(p.n*.5+.5);p.vy=Math.max(v,dach?1.6:0);const s=dach?2.3:.5,f=p.n===1?1:.72;p.vx=(p.vx*.35+rnd(-1.6,1.6)*(p.n<3?1:.4))*f-Math.max(-1.4,Math.min(1.4,gx))*s;p.vz=(p.vz*.35+rnd(-1.6,1.6)*(p.n<3?1:.4))*f-Math.max(-1.4,Math.min(1.4,gz))*s;
     if(!dach&&p.n>=3||p.n>9){p.an=0;if(!dach&&Math.random()<.55){lege(li[naechst],p.x,p.r*.62,p.z,p.r);li[naechst].k=1;naechst=(naechst+1)%Math.round(NL*viel)}weg(M,i);weg(S,i);continue}}}
   if(p.t>5){p.an=0;weg(M,i);weg(S,i);continue}
   if(p.y>WORLD.camera.position.y-6){weg(M,i);weg(S,i);continue}   // nicht direkt vor der Linse
   D.position.set(p.x,p.y,p.z);D.rotation.set(p.ro,p.ro*.7,0);D.scale.setScalar(p.r);D.updateMatrix();M.setMatrixAt(i,D.matrix);
   if(p.n)weg(S,i);else{const l=1.5;D.rotation.set(0,0,Math.atan2(p.vx,-p.vy));D.scale.set(p.r*.8,l,p.r*.8);D.updateMatrix();S.setMatrixAt(i,D.matrix)}}
  // liegende Körner: füllen sich langsam auf, wandern mit dem Bild mit und schmelzen am Ende
  const nL=Math.round(NL*viel);ziel=an?Math.min(nL,ziel+dt*nL/16):Math.max(0,ziel);liegt=0;const bx=si.w*1.3,bz=si.t*1.25;
  for(let i=0;i<NL;i++){const q=li[i];if(i>=nL&&an){q.r=0}
   if(an&&!q.r&&i<ziel&&i<nL){const x=c.x+rnd(-1,1)*bx,z=c.z+rnd(-1,1)*bz;if(hoehe(x,z)===0)lege(q,x,0,z,g*rnd(.65,1.35));else continue;q.y=q.r*.62}
   if(!q.r){weg(L,i);continue}
   if(an){let w=0;while(q.x<c.x-bx){q.x+=2*bx;w=1}while(q.x>c.x+bx){q.x-=2*bx;w=1}while(q.z<c.z-bz){q.z+=2*bz;w=1}while(q.z>c.z+bz){q.z-=2*bz;w=1}if(w&&hoehe(q.x,q.z)!==0){q.r=0;weg(L,i);continue}q.k=Math.min(1,q.k+dt*3)}
   else{q.k-=dt*(.028+.05*q.ph);if(q.k<=0){q.r=0;weg(L,i);continue}}
   liegt++;const k=q.k<1?Math.pow(q.k,.6):1;D.position.set(q.x,q.y*k,q.z);D.rotation.set(q.ph*6,q.ph*11,0);D.scale.set(q.r*k,q.r*k*(an?1:.55+.45*k),q.r*k);D.updateMatrix();L.setMatrixAt(i,D.matrix)}
  if(!an)ziel=0;
  for(let i=0;i<NS;i++){const q=sp[i];q.t+=dt;const u=q.t/.2;if(u>=1){weg(Z,i);continue}D.position.set(q.x,q.y,q.z);D.rotation.set(0,q.r,0);D.scale.setScalar(q.s*(.45+.75*u)*(1-u*u*.5));D.updateMatrix();Z.setMatrixAt(i,D.matrix)}
  for(const q of[M,L,S,Z])q.instanceMatrix.needsUpdate=true}
 return{update,schirme,an:()=>da>.3||GEWITTER.an(),staerke:()=>da,_dbg:{fl,li,hoehe:(x,z)=>hoehe(x,z),k:()=>K}}})();
