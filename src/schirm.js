/* SCHIRM: Regenschirme für alle Figuren (Hagel und Gewitter). Runde Kuppel aus acht gespannten Bahnen mit Bogenkante,
   darunter Schienen und Streben, Stock mit Spitze und gebogenem Holzgriff. Die Hand hält den Griff, der Schirm steht über dem Kopf.
   Beim Aufspannen klappt er wirklich auf, beim Gehen wippt er nach, Hagelkörner lassen ihn zucken.
   hagel.js ruft update() aus schirme(); die Haltung der übrigen Glieder steht in chars.js (Tätigkeit „schutz“). */
const SCHIRM=(()=>{
 const PI=Math.PI,TAU=PI*2,cl=(v,a,b)=>v<a?a:v>b?b:v,mix=(a,b,t)=>a+(b-a)*t,sst=(a,b,t)=>{t=cl((t-a)/(b-a),0,1);return t*t*(3-2*t)},rr=(a,b)=>a+Math.random()*(b-a);
 const N=8,R=.68,TI=.33,HK=1.45,BOG=1.22,QU=8,LA=9;   // Bahnen, Halbmesser, Höhe der Kuppel, Griff bis Krone, Wölbung, Feinheit
 // Verlauf einer Schiene von der Krone (v = 0) zur Spitze (v = 1); k = 0 zugeklappt … 1 aufgespannt. Rückgabe [Abstand vom Stock, Höhe]
 const prof=(v,k)=>{const t=v*BOG;return[mix(.022+.05*Math.sin(v*PI)+.012*v,R*Math.sin(t)/Math.sin(BOG),k),mix(-R*1.13*v,-TI*(1-Math.cos(t))/(1-Math.cos(BOG)),k)]};
 // Punkt auf dem Stoff: w = 0…1 quer über die Bahn. Zwischen den Schienen spannt er sich gerade und hängt etwas durch, die Kante schwingt nach innen
 const stoff=(i,w,v,k)=>{const m=Math.sin(w*PI),[r,y]=prof(v*(1-.105*m*v*v*k),k),a=(i+w)/N*TAU,g=Math.cos(PI/N)/Math.cos((w-.5)*TAU/N),q=r*mix(1,g,.85*k)+(1-k)*.035*m*sst(0,.3,v);return[Math.cos(a)*q,y-.03*k*m*Math.sin(Math.min(1,v*1.1)*PI*.8),Math.sin(a)*q]};

 /* ---------- MUSTER ---------- von oben gesehen gemalt; Farbe je Bahn, Saum, Zierrat */
 const MUSTER=[
  {a:'#c23a34',b:'#b2302c',saum:'#f6e7cf'},                                  // du: rot mit cremefarbenem Saum
  {a:'#2f5f93',b:'#28547f',saum:'#e9f1f7',art:'punkte',c:'#f2f6fa'},         // blau mit Punkten
  {a:'#efb93a',b:'#fff3d6',saum:'#d9982a'},                                  // gelb und creme im Wechsel
  {a:'#3f7a4c',b:'#3f7a4c',saum:'#2c5a38',art:'karo',c:'#e9dcae',d:'#24492f'},// grünes Karo
  {a:'#8a62a6',b:'#7d5699',saum:'#ecd9f3',art:'blumen',c:'#fbeffb',d:'#f0c14e'},
  {a:'#e07f45',b:'#e07f45',saum:'#fbe6cd',art:'ringe',c:'#fbe6cd'},
  {a:'#3a8f8d',b:'#eef4ea',saum:'#2a6f6e'},                                  // türkis und weiß im Wechsel
  {a:'#6b4a3a',b:'#5f4133',saum:'#e3b46a',art:'punkte',c:'#e8c58c'},
  {a:'#d86d8b',b:'#f9dfe6',saum:'#b84f6e'},
  {a:'#39414f',b:'#323a47',saum:'#c9473f'}];
 const TX=[];
 function bild(i){i%=MUSTER.length;if(TX[i])return TX[i];const m=MUSTER[i],S=512,c=document.createElement('canvas');c.width=c.height=S;const x=c.getContext('2d'),M=S/2,Q=M*.98;
  for(let n=0;n<N;n++){x.beginPath();x.moveTo(M,M);x.arc(M,M,M*1.42,n/N*TAU,(n+1)/N*TAU+.004);x.closePath();x.fillStyle=n%2?m.b:m.a;x.fill()}
  if(m.art==='punkte')for(let q=0;q<5;q++){const z=q*7+3;for(let i=0;i<z;i++){const a=(i+.5*(q%2))/z*TAU,r=Q*(.14+.18*q);x.fillStyle=m.c;x.beginPath();x.arc(M+Math.cos(a)*r,M+Math.sin(a)*r,Q*.036,0,7);x.fill()}}
  if(m.art==='ringe')for(const[r,b]of[[.28,.05],[.52,.05],[.74,.05]]){x.strokeStyle=m.c;x.lineWidth=Q*b;x.beginPath();x.arc(M,M,Q*r,0,7);x.stroke()}
  if(m.art==='karo'){for(const[b,f,al,o]of[[.13,m.d,.55,0],[.03,m.c,.8,.12]])for(let j=-4;j<=4;j++){x.globalAlpha=al;x.fillStyle=f;const p=M+(j*.3+o)*Q-b*Q/2;x.fillRect(p,0,b*Q,S);x.fillRect(0,p,S,b*Q)}x.globalAlpha=1}
  if(m.art==='blumen')for(let q=0;q<4;q++){const z=[1,6,11,15][q];for(let i=0;i<z;i++){const a=(i+.35*q)/z*TAU,r=Q*[0,.3,.55,.79][q],X=M+Math.cos(a)*r,Y=M+Math.sin(a)*r;x.fillStyle=m.c;for(let k=0;k<5;k++){const b=k*1.2566+i;x.beginPath();x.arc(X+Math.cos(b)*Q*.034,Y+Math.sin(b)*Q*.034,Q*.027,0,7);x.fill()}x.fillStyle=m.d;x.beginPath();x.arc(X,Y,Q*.02,0,7);x.fill()}}
  x.strokeStyle=m.saum;x.lineWidth=Q*.075;x.beginPath();x.arc(M,M,Q*.965,0,7);x.stroke();
  // Nähte entlang der Schienen
  x.globalAlpha=.3;x.strokeStyle='#241a18';x.lineWidth=2.4;for(let n=0;n<N;n++){x.beginPath();x.moveTo(M,M);x.lineTo(M+Math.cos(n/N*TAU)*Q,M+Math.sin(n/N*TAU)*Q);x.stroke()}x.globalAlpha=1;
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;t.flipY=false;return TX[i]=t}

 /* ---------- TEILE ---------- */
 let ST=null;   // Stock und Griff: für alle gleich. Nullpunkt = Hand am Griff, Stock nach +y
 function stock(){if(ST)return ST;const farb=(g,c)=>{const f=new THREE.Color(c),n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++)f.toArray(a,i*3);g.setAttribute('color',new THREE.BufferAttribute(a,3));g.deleteAttribute('uv');return g.index?g.toNonIndexed():g},L=[],cyl=(a,b,h,y,c,s=10)=>L.push(farb(new THREE.CylinderGeometry(a,b,h,s).translate(0,y+h/2,0),c));
  cyl(.0145,.0145,HK-.12,.12,'#4a4c54');cyl(.03,.045,.035,HK-.012,'#e8dcc4',14);cyl(.017,.021,.05,HK+.02,'#5a5c66');cyl(.005,.0155,.085,HK+.07,'#b9bec8');
  cyl(.024,.021,.03,.125,'#d9b45a',12);   // Zwinge zwischen Stock und Griff
  const P=[[0,.13],[0,.05],[0,-.03],[0,-.1]];for(let i=1;i<=8;i++){const a=i/8*PI*1.08;P.push([.062-.062*Math.cos(a),-.1-.066*Math.sin(a)])}P.push([.132,-.075]);
  L.push(farb(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P.map(([z,y])=>new THREE.Vector3(0,y,z))),40,.0235,10),'#a8683a'));L.push(farb(new THREE.SphereGeometry(.027,10,8).translate(0,-.073,.132),'#8a5230'));
  const g=mergeGeometries(L);L.forEach(q=>q.dispose());return ST={g,m:new THREE.MeshLambertMaterial({vertexColors:true})}}
 let IX=null,UV=null;
 function stoffGeo(){const g=new THREE.BufferGeometry(),n=N*(QU+1)*(LA+1);if(!IX){IX=[];UV=[];for(let i=0;i<N;i++)for(let l=0;l<=LA;l++)for(let q=0;q<=QU;q++){const a=(i+q/QU)/N*TAU,v=l/LA;UV.push(.5+Math.cos(a)*v*.49,.5+Math.sin(a)*v*.49);if(l<LA&&q<QU){const o=(i*(LA+1)+l)*(QU+1)+q;if(l)IX.push(o,o+1,o+QU+1);IX.push(o+1,o+QU+2,o+QU+1)}}}
  g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*3),3));g.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(n*3),3));g.setAttribute('uv',new THREE.Float32BufferAttribute(UV,2));g.setIndex(IX);return g}
 function stoffForm(g,k){const p=g.attributes.position;let j=0;for(let i=0;i<N;i++)for(let l=0;l<=LA;l++)for(let q=0;q<=QU;q++)p.setXYZ(j++,...stoff(i,q/QU,l/LA,k));p.needsUpdate=true;g.computeVertexNormals();
  // an der Krone zeigen alle nach oben, dort laufen die Bahnen zusammen
  const n=g.attributes.normal;for(let i=0;i<N;i++)for(let q=0;q<=QU;q++)n.setXYZ(i*(LA+1)*(QU+1)+q,0,1,0)}
 // Schienen, Streben und Kugelspitzen als Netz aus Dreikantstäben
 const SG=6;let GI=null;const nG=N*((SG+1)*3+6+6);
 function gestGeo(){const g=new THREE.BufferGeometry();if(!GI){GI=[];let o=0;const stab=n=>{for(let i=0;i<n;i++)for(let s=0;s<3;s++){const a=o+i*3+s,b=o+i*3+(s+1)%3;GI.push(a,b,a+3,b,b+3,a+3)}o+=(n+1)*3};for(let i=0;i<N;i++){stab(SG);stab(1);for(const[a,b,c]of[[0,2,4],[2,1,4],[1,3,4],[3,0,4],[2,0,5],[1,2,5],[3,1,5],[0,3,5]])GI.push(o+a,o+b,o+c);o+=6}}
  g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(nG*3),3));g.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(nG*3),3));g.setIndex(GI);return g}
 function gestForm(g,k){const p=g.attributes.position;let j=0;const lauf=mix(-.8,-.4,k);
  for(let i=0;i<N;i++){const a=i/N*TAU,c=Math.cos(a),s=Math.sin(a),ring=(r,y,d)=>{p.setXYZ(j++,c*r-s*d,y,s*r+c*d);p.setXYZ(j++,c*r+s*d,y,s*r-c*d);p.setXYZ(j++,c*(r-d*.5*k),y-d*1.6,s*(r-d*.5*k))};
   for(let q=0;q<=SG;q++){const[r,y]=prof(q/SG,k);ring(r+.002,y-.006,.0065)}
   const[r,y]=prof(.52,k);ring(.02,lauf,.005);ring(r,y-.012,.005);
   const[r1,y1]=prof(1,k),b=.017,m=r1+.008;for(const[u,v,w]of[[1,0,0],[-1,0,0],[0,0,1],[0,0,-1],[0,1,0],[0,-1,0]])p.setXYZ(j++,c*(m+u*b)-s*w*b,y1+v*b-.003,s*(m+u*b)+c*w*b)}
  p.needsUpdate=true;g.computeVertexNormals();return lauf}
 let GM=null,HU=null;
 function bau(H,i){const S=stock();GM=GM||new THREE.MeshLambertMaterial({color:0xa9aeb8,emissive:0x1c1e22,side:THREE.DoubleSide});HU=HU||new THREE.CylinderGeometry(.024,.024,.07,10);
  const g=new THREE.Group(),k=new THREE.Group(),t=bild(i),G=stoffGeo(),Q=gestGeo(),a=new THREE.Mesh(G,new THREE.MeshLambertMaterial({map:t,emissiveMap:t,emissive:0x2c2c2c})),b=new THREE.Mesh(G,new THREE.MeshLambertMaterial({map:t,color:0xb4aeb6,emissiveMap:t,emissive:0x2e2c30,side:THREE.BackSide})),c=new THREE.Mesh(Q,GM),st=new THREE.Mesh(S.g,S.m),hu=new THREE.Mesh(HU,GM);
  k.position.y=HK;k.add(a,b,c,hu);g.add(k,st);for(const m of[a,b,c,st,hu]){m.raycast=()=>{};m.frustumCulled=false}a.castShadow=st.castShadow=true;a.material.shadowSide=THREE.DoubleSide;g.visible=false;g.name='schirm';H.grp.add(g);
  return{H,i,g,k:k,G,Q,hu,s:0,auf:-1,ax:0,az:0,vx:0,vz:0,dy:0,vy:0,ph:rr(0,6),tick:0}}

 /* ---------- HALTEN ---------- */
 const _v=new THREE.Vector3(),_w=new THREE.Vector3(),_q=new THREE.Quaternion(),_u=new THREE.Vector3(0,-1,0),_o=new THREE.Vector3(0,1,0),_a=new THREE.Vector3(),HAND=.375,L=[],EIS=new THREE.Color('#eef7ff'),NASS=new THREE.Color('#a9cdea');
 // Griff im Kreuz der Figur (rechts = −x) und Krone über dem Kopf; breite Hüte brauchen mehr Platz neben dem Stock
 const ort=H=>{const b=H.L&&H.L.hut==='schlapp'?.1:0;return[[-.5-b*.6,.99,.35+b],[-.12-b,2.38,.07+b*.6]]};
 function halt(q,dt,ww){const H=q.H,B=H.B,s=q.s,[G,K]=q.o||(q.o=ort(H)),heb=sst(0,.42,s),hip=B.hips.position.y-B.hips.userData.rest.y;
  // Federn: Schritt, Wind und Hagel
  const zx=-.05+.07*ww+.035*Math.sin(H.ph*2)*ww+.018*Math.sin(q.t*1.3+q.ph),zz=.05*Math.sin(H.ph)*ww+.02*Math.sin(q.t*.9+q.ph*2);q.vx+=((zx-q.ax)*95-q.vx*7)*dt;q.vz+=((zz-q.az)*95-q.vz*7)*dt;q.ax+=q.vx*dt;q.az+=q.vz*dt;q.vy+=((hip-q.dy)*160-q.vy*11)*dt;q.dy=cl(q.dy+q.vy*dt,-.14,.14);
  // zugeklappt vor dem Bauch, dann hochgestreckt
  _a.set(mix(-.36,G[0],heb),mix(.62,G[1],heb)+q.dy,mix(.3,G[2],heb));_v.set(K[0]-G[0],K[1]-G[1],K[2]-G[2]).normalize();_w.set(.1,.35,.94).normalize().lerp(_v,sst(.02,.45,s)).normalize();
  q.g.position.copy(_a);q.g.quaternion.setFromUnitVectors(_o,_w);_q.setFromAxisAngle(_v.set(1,0,0),q.ax*heb);q.g.quaternion.premultiply(_q);_q.setFromAxisAngle(_v.set(0,0,1),q.az*heb);q.g.quaternion.premultiply(_q);
  q.g.scale.setScalar(Math.max(.001,sst(0,.16,s)));
  // aufspannen: schnappt am Ende kurz über
  const u=cl((s-.42)/.58,0,1),k=u>=1?1:cl(sst(0,.62,u)*1.05-.05*sst(.62,1,u),0,1.05);if(Math.abs(k-q.auf)>.002){q.auf=k;stoffForm(q.G,k);q.hu.position.y=gestForm(q.Q,k)-.02}
  // der Arm greift den Griff
  const A=B.armR,w=sst(0,.18,s);H.grp.updateMatrixWorld(true);_v.set(0,.0,0).applyMatrix4(q.g.matrixWorld);ARME.greif(H,1,_v.x,_v.y,_v.z,w,1.5);q.arm=1}
 function tropf(q,dt,eis){const wo=(a,v)=>{const[r,y]=prof(v,1);return _v.set(Math.cos(a)*r,HK+y+.02,Math.sin(a)*r).applyMatrix4(q.g.matrixWorld)},kr=CHARS._tun.kruemel;
  if(eis>.25){q.tick-=dt;if(q.tick<=0){q.tick=rr(.12,.55);const a=rr(0,TAU),v=rr(.2,.95),k=rr(.5,1);q.vx+=Math.sin(a)*v*k*.9;q.vz-=Math.cos(a)*v*k*.9;q.vy-=.22*k;const p=wo(a,v),n=1+(Math.random()<.4);for(let i=0;i<n;i++)kr(p.x,p.y,p.z,Math.cos(a)*rr(.4,1.3)+rr(-.3,.3),rr(1.2,2.4),Math.sin(a)*rr(.4,1.3)+rr(-.3,.3),rr(.03,.05),EIS,.6,0)}}
  else if(Math.random()<dt*5){const p=wo(Math.floor(rr(0,N))/N*TAU,1);kr(p.x,p.y-.04,p.z,0,-.2,0,rr(.022,.034),NASS,.55,0)}}
 /* Gewitter: Kein Schirm, der zieht den Blitz an (Bastian, 27.12.2026). Beide Hände halten den Kragen zu, der Kopf geht ein */
 const KRAGEN=[-.13,1.04,.36];let ducken=0;
 function kragen(H,w){const y=KRAGEN[1]+(H.B.hips.position.y-H.B.hips.userData.rest.y)-.05*w;H.B.neck&&(H.B.neck.rotation.x+=.2*w);H.B.torso.rotation.x+=.1*w;H.grp.updateMatrixWorld(true);for(const s of[1,-1]){_v.set(KRAGEN[0]*s,y,KRAGEN[2]).applyMatrix4(H.grp.matrixWorld);ARME.greif(H,s,_v.x,_v.y,_v.z,w,1.5)}}
 function update(dt,an){const blitzt=GEWITTER.an();const M=CHARS.menschen();dt=Math.min(dt,.05);for(let i=0;i<M.length;i++){const H=M[i];if(!H)continue;let q=L[i];if(!q||q.H!==H){if(!an)continue;q=L[i]=bau(H,i)}
   const auf=an&&(!H.act||H.act==='schutz')&&!H.bike&&!blitzt;   // bei der Arbeit bleibt er zu
   if(!i){const v=ducken;ducken=cl(ducken+dt*(blitzt&&(!H.act||H.act==='schutz')&&!H.bike?2.2:-3),0,1);if(ducken>0)kragen(H,sst(0,1,ducken));else if(v){H.B.armR.scale.set(1,1,1);H.B.armL.scale.set(1,1,1)}}
   q.s=cl(q.s+dt*(auf?1.25:-2.4),0,1);q.t=(q.t||0)+dt;if(q.s<=0||!H.grp.visible){if(q.g.visible||q.arm){q.g.visible=false;q.arm=0;H.B.armR.scale.set(1,1,1)}continue}
   q.g.visible=true;halt(q,dt,H.walkW||0);if(q.s>=1)tropf(q,dt,HAGEL.staerke())}}
 return{update,_dbg:{L,MUSTER,prof}}})();
