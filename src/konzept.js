/* ===== KONZEPT: 3D-Entwürfe, die noch NICHT im Spiel sind =====
   Nur aktiv mit ?konzept=… in der Adresse, sonst tut die Datei nichts. Werte (mehrere mit Komma):
   mine (neues Gebiet, Steinbruch) · stellen (Abbaustellen, im Steinbruch) · ofen (Schmelzofen in Stufen, im Steinbruch)
   laden (Eisenwaren im Dorf) · wald (Überraschungen im Geisterholz) · tour (Pättkestour am Hof) · trecker (Großlieferung) · tisch (neue Baustoffe)
   Aufbau: KONZEPT.gebiet hängt das Gebiet „mine“ an, bau() stellt Dinge in die Gebiete, pflanzen() räumt danach Bäume und Gras auf. */
const KONZEPT=(()=>{
 const Q=((/[?&]konzept=([\w,]+)/.exec(typeof location!=='undefined'?location.search||'':'')||[])[1]||'').split(',').filter(Boolean),hat=k=>Q.includes(k),an=Q.length>0;
 const MINE=hat('mine')||hat('stellen')||hat('ofen')||hat('tisch'),MX=440;
 const cl=(v,a,b)=>v<a?a:v>b?b:v,sst=(a,b,x)=>{const t=cl((x-a)/(b-a),0,1);return t*t*(3-2*t)},nz=(x,y,z)=>Math.sin(x*1.7+y*3.1+z*2.3)*Math.sin(x*2.9-z*1.3+y*.7);
 const zuf=s=>{let n=Math.floor(Math.abs(s*997))%2147483646+1;return()=>(n=n*16807%2147483647)/2147483647};
 let K,C,T3;   // Baukasten aus WORLD
 /* ---------- STEINBRUCH: Gelände ---------- */
 const R1=12.6,R2=17,R3=21.6,H1=3.7,H2=7.5,CX=2,CZ=-1,SX=1.22;   // Kessel: innen eben, dahinter zwei Absätze, darüber der bewaldete Berg
 function berg(u,z){const v=6-z+2.6*nz(u*.07,1.2,z*.07)-3.2*sst(10,0,Math.abs(u+24))+3*sst(8,30,Math.abs(u-6));return(14.2*sst(0,37,v)+1.1*nz(u*.13,4,z*.13)*sst(8,20,v))*sst(-108,-44,z)*(1-sst(52,100,Math.abs(u)))}
 const dr=a=>1.25*Math.sin(a*2.7+.5)+.75*Math.sin(a*6.1+2)-.35*Math.sin(a*11+1);   // Ausbuchtungen, damit die Wand gewachsen und nicht gemauert wirkt
 const qr=(u,z)=>{const a=(u-CX)/SX,b=CZ-z;return Math.hypot(a,b)-(b>0?dr(Math.atan2(b,a)):0)};
 const pkt=(R,a)=>{const q=R+dr(a);return[CX+SX*q*Math.cos(a),CZ-q*Math.sin(a)]};
 function hoehe(x,z){const u=x-MX,h=Math.max(0,berg(u,z));if(z>9)return 0;const q=qr(u,z);if(z>CZ){const s=Math.abs(u-CX);if(s<R1*SX+.5)return 0;return h*sst(R1*SX+.5,R1*SX+3,s)}
  return q<R1+.45?0:q<R2+.45?Math.min(h,H1):q<R3+.45?Math.min(h,H2):h}
 const SAND=[1.02,.86,.6],SAND2=[.95,.78,.52],SANDH=[1.12,.98,.74];
 // Sandstein in Bänken: Schicht für Schicht einzelne Quader, oben ausgefranst
 function fels(B,w,h,d,x,y,z,rx,ry,rz,t,sd,k=.13){let g=new THREE.BoxGeometry(w,h,d,Math.max(2,Math.round(w/.55)),2,2);const P=g.attributes.position;
  for(let i=0;i<P.count;i++){const X=P.getX(i),Y=P.getY(i),Z=P.getZ(i),e=Math.abs(Math.abs(X)-w/2)<.01?1:0,f=Math.abs(Math.abs(Y)-h/2)<.01?1:0,v=Math.abs(Math.abs(Z)-d/2)<.01?1:0,c=e+f+v>1?.09:0;P.setXYZ(i,X*(1-c*h/w)+k*nz(X*2.1+sd,Y*2.7,Z*1.7+sd),Y*(1-c)+k*.55*nz(X*1.9,Y*2+sd*3,Z*2.3),Z*(1-c*h/d)+k*1.3*nz(X*2.4+sd*2,Y*3.1,Z*1.1))}
  g.deleteAttribute('normal');g.deleteAttribute('uv');g=mergeVertices(g,.02);g.computeVertexNormals();g=g.toNonIndexed();const N=Float32Array.from(g.attributes.normal.array);g.computeVertexNormals();const M=g.attributes.normal.array;for(let i=0;i<M.length;i+=3){const a=M[i]*.5+N[i]*.5,b=M[i+1]*.5+N[i+1]*.5,c=M[i+2]*.5+N[i+2]*.5,l=Math.hypot(a,b,c)||1;M[i]=a/l;M[i+1]=b/l;M[i+2]=c/l}B.g(g,C.wh,x,y,z,rx,ry,rz,1,1,1,t)}
 const STO=(()=>{let a=1.5;while(pkt(R1,a)[0]>-5.6)a+=.002;const[x,z]=pkt(R1,a);return{x:x+.35,z:z+1.75,r:.34}})();   // Stolleneingang sitzt in der untersten Wand
 const BANK=[[1,.76,.42],[1.06,.87,.54],[.93,.67,.35],[1.02,.81,.48],[1.08,.9,.6],[.86,.58,.29],[1,.79,.45]];
 function wand(B,R,y0,top,sd,a0=.02,a1=Math.PI-.02){const r=zuf(sd),S=[.95,.6,1.15,.8,.5,1.05,.7];let y=y0-.15,k=0;
  while(y<top+.1){const h=S[(k+sd)%7]*(1+.1*r());let a=a0+r()*.06;while(a<a1){const l=1+r()*2.3,da=l/(R*1.1),m=a+da/2;a+=da;const[u,z]=pkt(R,m),[u1,z1]=pkt(R,m+.02),dx=u1-u,dz=z1-z,L=Math.hypot(dx,dz),nx=-dz/L*-1,nn=dx/L*-1;let ix=dz/L,iz=-dx/L;if(ix*(CX-u)+iz*(CZ-z)<0){ix=-ix;iz=-iz}
     const[ou,oz]=pkt(R+1.2,m),aussen=Math.min(top,berg(ou,oz));if(y0&&berg(...pkt(R-.6,m))<y0-.05||y+h*.55>aussen+.12||y+h>top+.85||y0&&[a-da-.02,m,a+.02].some(v=>berg(...pkt(R-1.2,v))<y0-.15)||R===R1&&y<2.7&&Math.abs(u-STO.x+.3)<Math.max(1.6,.95+l/2))continue;const j=(r()-.5)*.95+(k%3===1?.2:0)-(y-y0)*.1,f=.88+r()*.2,ll=l*L/(.02*R*1.1);
     const nahSt=R===R1&&Math.abs(u-STO.x)<4.5,hoch=!nahSt&&r()<.2&&y+h*1.7<aussen?1.75:1,wel=(nahSt?.2:1)*(.2*Math.sin(m*3.1+R)+.11*Math.sin(m*9+k)),vor=hoch>1?.32:0;fels(B,(ll+.3)*(hoch>1?.8:1),h*hoch+.12,2.2,u+ix*(.2+j*.62+vor),y+h*hoch/2+(y>y0+.3?wel:wel*.3),z+iz*(.2+j*.62+vor),(r()-.5)*.05,Math.atan2(-dz,dx),.1*Math.cos(m*3.1+R)+(r()-.5)*.09,BANK[(k+sd+(r()<.18?1:0))%7].map(v=>v*f),r()*50,.12)}
   y+=h;k++}}
 const brocken=(B,x,y,z,s,sd,t=SAND)=>B.blob(s,C.wh,x,y+s*.42,z,1.15,.72,1,t.map(v=>v*(.92+.16*((sd*7)%5)/5)),.26,sd,1);
 function haufen(B,x,z,r,n,sd,t=SAND){const q=zuf(sd);B.blob(r*.8,C.wh,x,.05,z,1.05,.5,1,t.map(v=>v*.86),.2,sd,2);for(let i=0;i<n;i++){const a=i*2.4,d=r*Math.sqrt((i+.5)/n),y=Math.max(0,(1-d/r)*r*.5);brocken(B,x+Math.cos(a)*d*1.05,y-.05,z+Math.sin(a)*d,.2+q()*.2,sd+i,t)}}
 function quader(B,x,y,z,w,h,d,ry,t=SANDH){B.boxC(w,h,d,C.wh,x,y+h/2,z,0,ry,0,t,.05)}
 function palette(B,x,z,ry,n=9){B.sub(x,0,z,ry,b=>{for(const s of[-.5,0,.5])b.box(1.5,.1,.14,C.wd2,0,0,s);for(let i=0;i<5;i++)b.box(.24,.05,1.2,C.wd,-.6+i*.3,.1,0,0,1.05);for(let i=0;i<n;i++){const e=Math.floor(i/4);quader(b,-.36+(i%2)*.72,.15+e*.36,-.27+(i%4>1?.54:0),.68,.34,.5,(i%3-1)*.02,[SANDH,SAND,[1.06,.93,.68]][i%3])}})}
 /* ---------- Holz, Schienen, Lore, Kran ---------- */
 const EIS=[.62,.64,.7],ROST=[1.15,.62,.42],HZ=[1.18,1.2,1.2],HZH=[1.06,1.03,1];
 function schienen(B,pts){const c=new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(p[0],0,p[1]))),L=c.getLength(),n=Math.round(L/.62);for(let i=0;i<=n;i++){const u=i/n,p=c.getPointAt(u),t=c.getTangentAt(u);B.boxC(1.5,.1,.24,C.wd2,p.x,.06,p.z,0,Math.atan2(t.x,t.z)+((i*7)%5-2)*.02,0,i%3?HZ:[.8,.68,.54],.02)}
  for(const s of[-.48,.48]){const m=Math.round(L/.4);for(let i=0;i<m;i++){const a=c.getPointAt(i/m),b=c.getPointAt((i+1)/m),ta=c.getTangentAt(i/m),tb=c.getTangentAt((i+1)/m),ax=a.x+ta.z*s,az=a.z-ta.x*s,bx=b.x+tb.z*s,bz=b.z-tb.x*s;B.boxC(.09,.1,Math.hypot(bx-ax,bz-az)+.03,C.sl,(ax+bx)/2,.16,(az+bz)/2,0,Math.atan2(bx-ax,bz-az),0,[1.15,1.05,1])}}return c}
 function lore(B,x,z,ry,ware){B.sub(x,.2,z,ry,b=>{for(const u of[-.48,.48])for(const w of[-.5,.5]){b.cylC(.22,.22,.09,C.dk,u,.22,w,0,0,Math.PI/2,14,1.3);b.cylC(.07,.07,.14,C.sn,u,.22,w,0,0,Math.PI/2,8,.8)}b.box(1.06,.12,1.7,C.wd2,0,.32,0,0,HZ,.03);
   // Wanne: oben breiter als unten
   for(const s of[-1,1]){b.boxC(.08,.82,1.78,C.sl,s*.6,.86,0,0,0,-s*.2,[1.02,1,1],.02);b.boxC(1.28,.82,.08,C.sl,0,.86,s*.8,s*.12,0,0,[.94,.92,.94],.02);b.boxC(.13,.1,1.96,C.dk,s*.69,1.27,0,0,0,0,1.5,.03);b.boxC(1.42,.1,.13,C.dk,0,1.27,s*.9,0,0,0,1.5,.03);for(const w of[-.45,.45])b.boxC(.05,.8,.1,C.dk,s*.655,.86,w,0,0,-s*.2,1.5)}
   b.box(1.05,.05,1.5,C.dk,0,.44,0,0,.7);b.boxC(.08,.08,.5,C.dk,0,.4,1.05,0,0,0,1.4,.02);if(ware)ware(b)})}
 const ladung=(t,sd)=>b=>{b.blob(.62,C.wh,0,1.02,0,.92,.45,1.25,t.map(v=>v*.75),.2,sd,2);for(let i=0;i<13;i++){const a=i*2.4,d=.55*Math.sqrt((i+.5)/13);b.blob(.19+.06*((i*7)%3)/2,C.wh,Math.cos(a)*d*.85,1.3-d*.18,Math.sin(a)*d*1.3,1.1,.8,1,t.map(v=>v*(.85+.1*((i*5)%4))),.28,sd+i,1)}};
 function stollen(B,X,x,z,ry){const w=2.5,h=2.75;B.sub(x,0,z,ry,b=>{b.boxC(w+.6,h+.3,.2,C.dk,0,h/2,-1.55,0,0,0,.16);for(const s of[-1,1])b.boxC(.16,h,1.6,C.dk,s*(w/2+.02),h/2,-.8,0,0,0,.4);b.boxC(w,.1,1.6,C.dk,0,h-.05,-.8,0,0,0,.35);
   // gemauerte Wangen und Rahmen aus dicken Balken
   const r=zuf(31);for(const s of[-1,1])for(let k=0;k<6;k++)fels(b,1.1+r()*.3,.6,1.9,s*(w/2+.75+r()*.12),.26+k*.55,-.95+r()*.1,0,(r()-.5)*.05,0,BANK[(k*3+(s>0?1:0))%7].map(v=>v*(.9+r()*.2)),r()*40,.07);for(let k=0;k<4;k++)fels(b,1.5,.65,1.9,-1.95+k*1.3,h+.72,-.95,0,(r()-.5)*.04,0,BANK[(k*2+1)%7].map(v=>v*(.92+r()*.15)),r()*40,.07);
   for(const q of[.18,-.75]){for(const s of[-1,1])b.cylC(.17,.2,h+.1,C.wd2,s*(w/2-.02),h/2,q,0,0,s*.045,12,HZ);b.cylC(.2,.2,w+1.1,C.wd2,0,h+.12,q,0,0,Math.PI/2,12,HZH);for(const s of[-1,1])b.cylC(.09,.09,1,C.wd2,s*(w/2-.38),h-.36,q,0,0,s*.8,8,HZ)}
   for(const s of[-1,1])b.cylC(.19,.19,.03,C.wd,s*(w/2+.56),h+.12,.18,0,0,Math.PI/2,12,[1.25,1.1,.85]);for(let i=0;i<7;i++)b.boxC(.36,.08,1.25,C.wd,-1.15+i*.385,h+.36,-.28,0,0,0,[1,.86,.66],.02);
   b.boxC(1.7,.52,.09,C.wd,0,h+.12,.42,0,0,0,[1.1,.95,.74],.03);
   b.box(.05,.3,.05,C.dk,.72,h-.36,.26);})}
 function kran(B,x,z,ry){B.sub(x,0,z,ry,b=>{// Schwenkkran aus Holz: Mast, Ausleger, Strebe, Flaschenzug, Winde
   quader(b,0,0,0,1.5,.5,1.5,0,SAND);b.cylC(.2,.25,6.4,C.wd2,0,3.6,0,0,0,0,12,HZH);for(const q of[.95,2.1,5.9])b.cylC(.27,.27,.12,C.dk,0,q,0,0,0,0,12,1.5);for(const[a,c]of[[1,0],[-1,0],[0,1],[0,-1]])b.boxC(.16,1.9,.16,C.wd2,a*.62,1.15,c*.62,-c*.6,0,a*.6,HZ,.02);
   b.boxC(.26,5.2,.24,C.wd2,2.15,5.15,0,0,0,-1.2,HZH,.03);b.boxC(.18,3.5,.18,C.wd2,1.25,3.95,0,0,0,-.78,HZ,.02);const ex=4.55,ey=6.05;b.cylC(.022,.022,4.55,C.dk,2.27,6.4,0,0,0,Math.PI/2+.08,6,1.3);
   for(const s of[-1,1])b.boxC(.34,.44,.05,C.dk,ex,ey-.35,s*.13,0,0,0,1.5,.02);b.cylC(.17,.17,.18,C.wd,ex,ey-.35,0,Math.PI/2,0,0,14,1);for(const s of[-.12,.12])b.cylC(.022,.022,2.3,C.wd,ex+s,ey-1.6,0,0,0,0,6,[1.2,1.1,.85]);for(const s of[-1,1])b.boxC(.3,.36,.05,C.dk,ex,ey-2.8,s*.11,0,0,0,1.5,.02);b.cylC(.14,.14,.16,C.wd,ex,ey-2.8,0,Math.PI/2,0,0,14,1);b.cylC(.03,.03,.4,C.dk,ex,ey-3.05,0,0,0,0,7,1.4);
   for(const s of[-1,1])b.cylC(.02,.02,.95,C.dk,ex+s*.32,ey-3.4,0,0,0,s*.85,5,1.4);quader(b,ex,ey-4.35,0,1.3,.72,.8,.18,SANDH);for(const s of[-.38,.38])b.boxC(.06,.78,.88,C.dk,ex+s,ey-3.99,s*-.07,0,.18,0,1.2);
   b.cylC(.2,.2,.8,C.wd,-.1,1.55,.42,0,0,Math.PI/2,12,[1.05,.9,.65]);for(let i=0;i<6;i++)b.g(new THREE.TorusGeometry(.215,.028,6,16),C.wd,-.32+i*.09,1.55,.42,0,Math.PI/2,0,1,1,1,[1.25,1.15,.9]);for(const s of[-1,1]){b.cylC(.3,.3,.05,C.dk,-.1+s*.44,1.55,.42,0,0,Math.PI/2,16,1.5);}b.boxC(.05,.5,.06,C.dk,.42,1.75,.42,0,0,0,1.4);b.cylC(.03,.03,.3,C.wd,.56,1.98,.42,0,0,Math.PI/2,8,1.2)})}
 function huette(B,x,z,ry){B.sub(x,0,z,ry,b=>{// offene Steinmetzhütte
   for(const[u,w,h]of[[-2,-1.3,2.5],[2,-1.3,2.5],[-2,1.3,3],[2,1.3,3]]){quader(b,u,0,w,.42,.22,.42,0,SAND);b.box(.2,h,.2,C.wd2,u,.2,w,0,HZH,.03)}b.box(4.4,.18,.18,C.wd2,0,2.95,1.3,0,HZH,.03);b.box(4.4,.18,.18,C.wd2,0,2.5,-1.3,0,HZ,.03);for(const s of[-1,1])b.boxC(.13,.9,.13,C.wd2,s*1.68,2.7,1.3,0,0,s*.8,HZ,.02);
   for(let i=0;i<10;i++)b.boxC(.5,.07,3.6,C.wd,-2.3+i*.51,2.98+(i%2)*.035,0,.175,0,0,[1,.84,.62].map(v=>v*(.92+(i*7%4)*.05)),.02);b.box(4,1.5,.08,C.wd,0,.4,-1.32,0,[.92,.78,.6],.02);for(let i=0;i<9;i++)b.box(.03,1.5,.1,C.wd2,-1.8+i*.45,.4,-1.31);
   // Werkbank mit Quader, Fäustel und Meißel
   b.box(2.2,.12,.95,C.wd,-.2,.86,.1,0,HZH,.03);for(const s of[-1,1])for(const w of[-.3,.45])b.box(.14,.86,.14,C.wd2,-.2+s*.9,0,w,0,HZ);quader(b,-.45,.98,.08,.85,.46,.5,.12,SANDH);b.boxC(.09,.09,.42,C.wd,.45,1.03,.2,0,.7,0,1.15,.02);b.boxC(.2,.16,.16,C.dk,.58,1.06,.36,0,.7,0,1.6,.03);b.cylC(.025,.025,.34,C.sn,.15,1.01,.35,0,.3,Math.PI/2,7,.8);
   for(let i=0;i<4;i++){b.cylC(.035,.035,1.25,C.wd,-1.5+i*.42,1.5,-1.2,.1,0,.05*(i%2?1:-1),7,HZH)}b.boxC(.62,.09,.1,C.dk,-1.5,2.08,-1.14,.1,0,.1,1.5,.03);b.boxC(.34,.2,.14,C.dk,-1.08,2.1,-1.14,.1,0,0,1.5,.03);b.boxC(.3,.36,.05,C.dk,-.66,.98,-1.25,.1,0,0,1.5,.03);b.boxC(.24,.18,.16,C.dk,-.24,2.08,-1.14,.1,0,0,1.5,.03)})}
 function quelle(B,x,z){// Wasser tritt aus dem Fels und fällt über zwei Stufen in ein kleines Becken
   B.sub(x,0,z,0,b=>{const r=zuf(5);for(let e=0;e<3;e++)for(let i=0;i<5-e;i++)fels(b,1.1+r()*.5,.72,1.2,-1.9+e*.45+i*.95,.3+e*.62,-1.5-e*.12,0,(r()-.5)*.3,0,BANK[(i*2+e*3)%7].map(v=>v*(.85+r()*.2)),r()*40,.12);fels(b,1.3,.32,1.1,.05,1.6,-.85,.05,.1,0,BANK[1],3,.05);fels(b,1.6,.3,1,.15,.74,-.5,.06,-.08,0,BANK[0],8,.06);for(let i=0;i<7;i++)K.polster(b,-1.7+i*.6,.3+(i*3%4)*.5,-.9,.24,10,[.72,1,.5],i+4,{l:.2,w:.36,sy:.6})})}
 // Wasser als eigenes, leicht leuchtendes Netz (das Palettenglas würde nachts wie ein Fenster leuchten)
 let WM=null;const wasserM=()=>WM||(WM=new THREE.MeshLambertMaterial({color:0x7cc4e6,emissive:0x16394a,transparent:true,opacity:.86}));
 const glutM=(c=0xff7a1e)=>new THREE.MeshBasicMaterial({color:c,toneMapped:false});
 const netz=(D,g,m,x,y,z,rx=0,ry=0,rz=0,s=[1,1,1])=>{const q=new THREE.Mesh(g,m);q.position.set(x,y,z);q.rotation.set(rx,ry,rz);q.scale.set(...s);D.grp.add(q);return q};
 // Leuchtschein: weiche Scheibe zur Kamera, dazu eigenes Punktlicht (nur Entwurf)
 const SCHEIN=[];function schein(D,x,y,z,r,c=0xff8a30,k=1,licht=0,nurNacht=true){const m=K.W.mats.glow.clone();m.color.set(c);const q=new THREE.Mesh(new THREE.PlaneGeometry(2,2),m);q.position.set(x,y,z);q.scale.setScalar(r);q.renderOrder=6;D.grp.add(q);let L=null;if(licht){L=new THREE.PointLight(c,0,licht*3.4,1.5);L.position.set(x,y,z);D.grp.add(L)}SCHEIN.push({q,m,k,L,licht,nurNacht})}
 function schild(D,text,w,h,x,y,z,ry=0,o={}){const c=document.createElement('canvas'),S=200;c.width=w*S;c.height=h*S;const g=c.getContext('2d');g.fillStyle=o.bg||'#5a3a22';g.fillRect(0,0,c.width,c.height);if(o.rand!==0){g.strokeStyle=o.fg||'#f2dfb4';g.lineWidth=S*.03;g.strokeRect(S*.05,S*.05,c.width-S*.1,c.height-S*.1)}g.fillStyle=o.fg||'#f2dfb4';g.textAlign='center';g.textBaseline='middle';const Z=[].concat(text);Z.forEach((t,i)=>{let f=c.height/(Z.length+.45)*(i&&o.klein||1)*.92;g.font=`900 ${f}px Nunito, sans-serif`;while(g.measureText(t).width>c.width*.88){f*=.95;g.font=`900 ${f}px Nunito, sans-serif`}g.fillText(t,c.width/2,c.height*((i+.5)*.86/Z.length+.09))});
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;const m=netz(D,new THREE.PlaneGeometry(w,h),new THREE.MeshLambertMaterial({map:t}),x,y,z,0,ry);m.receiveShadow=true;return m}
 /* ---------- GEBIET MINE ---------- */
 function mineBau(D){const B=D.base,X0=MX,karg=hat('ofen')||hat('stellen')||hat('tisch');
  B.sub(X0,0,0,0,b=>{wand(b,R1,0,H1,3);wand(b,R2,H1,H2,11);wand(b,R3,H2,12.6,5,.2,Math.PI-.34)});
  // Absätze: loses Gestein, Leitern, kleine Bäume kommen in pflanzen()
  B.sub(X0,0,0,0,b=>{const r=zuf(77);for(let i=0;i<26;i++){const a=.35+r()*2.45,R=i%2?R1+1.6+r()*2:R2+1.5+r()*2,[u,z]=pkt(R,a),y=hoehe(u+X0,z);if(y<1)continue;brocken(b,u,y-.08,z,.2+r()*.42,i)}
   for(const[u,z,q]of[[19.6,-2.2,1.5],[20.4,-3.9,1.7],[20.2,-.6,1],[18.4,-.4,.7]])fels(b,q*1.9,q*1.25,q*1.6,u,hoehe(u+X0,z)+q*.3,z,.1,u*2,.12,BANK[1].map(v=>v*.9),u*7,.2);for(const[a,R,q,n]of[[.62,R2,1.5,18],[1.9,R2,1.7,22],[2.5,R3,1.6,18],[1.15,R3,1.5,16],[2.72,R1,1.2,14]]){const[u,z]=pkt(R-1.1,a),y=hoehe(u+X0,z);for(let i=0;i<n;i++){const w=i*2.4,d=q*Math.sqrt((i+.5)/n);brocken(b,u+Math.cos(w)*d*1.3,y-.12+(1-d/q)*.75,z+Math.sin(w)*d*.6,.2+((i*7)%5)*.07,i+R,SAND)}}for(let i=0;i<16;i++){const a=.25+r()*2.65,R=R1-1-r()*.6,[u,z]=pkt(R,a);if(Math.abs(u+5.4)<2.8)continue;brocken(b,u,-.05,z,.18+r()*.34,i+40)}
   // Leitern von Absatz zu Absatz
   for(const[a,R,y0,y1]of[[1.32,R1,0,H1],[1.02,R2,H1,H2]]){const[u,z]=pkt(R-1.95,a);b.sub(u,y0,z,a-Math.PI/2,q=>{for(const s of[-.28,.28])q.boxC(.09,y1-y0+1.1,.09,C.wd,s,(y1-y0)/2+.35,-.1,-.16,0,0,HZH,.02);for(let i=0;i<10;i++)q.boxC(.6,.06,.07,C.wd,0,.35+i*(y1-y0)/9.5,.24-i*.066,0,0,0,[1.15,1,.8])})}});
  // Bewuchs hängt über die Kanten
  K.jahr(D,b=>{const w=K.SEA==='winter',r=zuf(52);for(let i=0;i<34;i++){const R=[R1,R2,R3][i%3],a=.25+r()*2.65,[u,z]=pkt(R+.25,a),[ou,oz]=pkt(R+1.4,a),y=hoehe(ou+X0,oz);if(y<1.2||i%3===0&&Math.abs(u+5.6)<2.4)continue;K.polster(b,X0+u,y+.1,z,.42+r()*.4,16,w?[.8,.85,.55]:K.SEA==='herbst'?[1.1,.9,.42]:[.82,1.02,.52],i+2,{sy:.45,l:.34,w:.3});if(i%2&&!w)K.polster(b,X0+u+.4,y-.35,z+.35,.34,12,K.SEA==='herbst'?[1.2,.8,.35]:[.72,.95,.5],i+60,{sy:.95,sz:.6,l:.26,w:.36})}});
  const sx=STO.x,sz=STO.z,sr=STO.r;B.sub(X0,0,0,0,b=>stollen(b,null,sx,sz,sr));K.lantern(B,X0+sx+.95,1.95,sz-.15);D.lamps.push({x:X0+sx+.95,y:2,z:sz+.35});
  schein(D,X0+sx+.95,2.2,sz+.1,.9,0xffb050,.5);schein(D,X0+sx-.1,1.3,sz-.5,1.5,0xff9a3c,.3);schild(D,'Glückauf-Stollen',1.62,.44,X0+sx+Math.sin(sr)*.48,2.87,sz+Math.cos(sr)*.48,sr);
  if(!hat('stellen')&&!hat('tisch')){const L=[[sx-.6,sz-1.5],[sx+.1,sz+.6],[-4,-7],[-1.2,-3.4],[2.4,-1.6],[7,-1.6],[10,-1.6]];B.sub(X0,0,0,0,b=>{schienen(b,L);b.sub(10.5,0,-1.6,0,q=>{for(const s of[-1,1])q.box(.2,.9,.2,C.wd2,0,0,s*.5,0,HZ,.03);q.box(.26,.26,1.7,C.wd,-.02,.55,0,0,HZH,.04)})})}
  if(!karg){B.sub(X0,0,0,0,b=>{lore(b,-3.35,-6.05,.72,ladung([.17,.17,.185],3));lore(b,6.7,-1.6,Math.PI/2,ladung(SAND,9));
    haufen(b,-12.2,-3.3,1.9,26,4);haufen(b,3.6,-9.8,1.7,22,8);haufen(b,-9.9,-6.1,1.1,12,12,[.15,.15,.165]);palette(b,-8.2,2.2,.25,11);palette(b,-10.6,2.9,-.12,7);palette(b,12.2,1.8,.1,9);kran(b,8.2,-7.6,-.62);huette(b,-11.2,7.6,.42);quelle(b,15,-5.2);
    // Karren, Werkzeug am Stein, Bretterstapel
    b.sub(1.2,0,2.6,.5,q=>{q.boxC(1,.09,.75,C.wd,0,.55,0,0,0,.08,HZH,.02);for(const s of[-1,1]){q.boxC(1.05,.34,.06,C.wd,0,.74,s*.38,s*.25,0,.08,[1,.86,.65],.02);q.boxC(1.7,.07,.07,C.wd2,-.75,.52,s*.3,0,0,-.05,HZ,.02);q.box(.07,.5,.07,C.wd2,-.35,0,s*.3)}q.cylC(.27,.27,.09,C.wd2,.68,.27,0,Math.PI/2,0,0,16,HZ);q.cylC(.08,.08,.14,C.dk,.68,.27,0,Math.PI/2,0,0,8,1.4);for(let i=0;i<5;i++)brocken(q,-.25+(i%3)*.26,.58+(i>2?.18:0),-.12+(i%2)*.24,.19,i+3)});
    quader(b,4.6,0,3.6,1.5,.8,.95,.3);quader(b,6.3,0,4.1,1.2,.7,.9,-.15,SAND);quader(b,5.35,.8,3.75,1.25,.62,.85,.1,[1.08,.94,.7]);
    b.boxC(.07,1.3,.07,C.wd,3.65,.62,3.95,.12,0,.42,HZH,.02);b.g(new THREE.TorusGeometry(.42,.055,7,14,1.9),C.dk,3.72,.85,3.98,0,.2,.62,1,1,1,1.6)})
   K.stumpf&&K.jahr(D,b=>{K.stumpf(b,X0-13.6,11.5,.55,.55,3);K.stumpf(b,X0+13,10.6,.45,.5,5)});
   // Wegweiser und Laternen am Zugang
   for(const[u,z]of[[-3.4,13.2],[9.6,3.9],[-11.6,.2]]){K.lantern(B,X0+u,2.5,z,true);D.lamps.push({x:X0+u,y:2.7,z});schein(D,X0+u,2.75,z,.85,0xffb050,.45);D.pools.push({x:X0+u,y:.07,z:z+.3,r:3.4,k:1})}
   B.sub(X0+5.4,0,13.4,-.12,b=>{for(const s of[-1,1])b.box(.18,2.4,.18,C.wd2,s*1.15,0,0,0,HZH,.03);b.box(2.7,.95,.12,C.wd,0,1.35,.06,0,HZH,.04);b.boxC(3.1,.1,.6,C.wd2,0,2.5,.03,.25,0,0,HZ,.02)});schild(D,['Steinbruch','am Geisterholz'],2.4,.78,X0+5.4-.017,1.83,13.54,-.12,{klein:.75});
   // Quelle: Wasserfäden und Kranz
   {const N=(g,x,y,z,rx)=>netz(D,g,wasserM(),X0+15+x,y,-5.2+z,rx),st=(w,h)=>new THREE.CylinderGeometry(w*.42,w*.5,h,14).applyMatrix4(new THREE.Matrix4().makeScale(1,1,.28));N(st(.6,.95),.08,1.3,-.3,.06);N(st(.8,.85),.16,.38,.05,.05);N(new THREE.SphereGeometry(.34,16,8).applyMatrix4(new THREE.Matrix4().makeScale(1,.18,1.3)),.06,1.76,-.62,0);N(new THREE.SphereGeometry(.42,16,8).applyMatrix4(new THREE.Matrix4().makeScale(1,.16,1)),.12,.9,-.22,0);
    const g=new THREE.MeshLambertMaterial({color:0xf4fbff,emissive:0x20384a});for(let i=0;i<15;i++){const a=i*2.4;netz(D,new THREE.SphereGeometry(.06+.05*(i%3),8,6),g,X0+15.16+Math.cos(a)*.4*(i%4)/3,i<5?.93:-.03,-5.2+(i<5?-.05:.16)+Math.sin(a)*.2)}}}
  D.pools.push({x:X0+sx+1,y:.07,z:sz+2,r:3.6,k:1.1})
  D.dirtC.push({x:X0+CX,z:-3,r:19,amt:.5});if(!karg){mensch('zimmerer',X0-8.3,-5.2,-1.75,'picken',['pick']);mensch('geselle',X0+4.9,-3.9,-.55,'schaufeln',['spade'])}}
 /* ---------- FIGUREN ---------- */
 const LEUTE=[];const mensch=(key,x,z,yaw,act,props,o={})=>LEUTE.push({key,x,z,yaw,act,props:props||[],...o});
 /* Zustände der Lampen je Bild */
 function takt(dt=.05){if(hat('wald'))rehe();for(const p of LEUTE){if(!p.H){if(typeof CHARS==='undefined'||!CHARS.avatar)break;p.H=CHARS.figur(p.key,p.props,p.look);const m=p.H.m;m.area=p.area||'mine';m.x=p.x;m.z=p.z;m.yaw=m.tyaw=p.yaw;p.H.act=p.act;if(p.lookAt!=null)p.H.lookAt=p.lookAt;if(p.k)p.H.grp.scale.multiplyScalar(p.k);CHARS.figurZeug(p.H,p.props)}p.H.grp.visible=K.W.area===(p.area||'mine');CHARS.figurStell(p.H,dt);if(p.nach)p.nach(p.H)}
  const n=K&&K.ENV.night||0,g=K&&K.ENV.gold||0;for(const s of SCHEIN){const k=s.nurNacht?Math.max(n,g*.35):Math.max(.35,n);s.m.opacity=s.k*k;s.q.quaternion.copy(K.W.camera.quaternion);if(s.L)s.L.intensity=s.licht*(s.nurNacht?k:Math.max(.1,n))*1.5}}
 if(MINE){LAYOUT.areas.mine={name:'Steinbruch',bounds:[MX-34,MX+34,-30,30],cam:[MX,0],spawn:[MX,20]};const a0=LAYOUT.areaOf;LAYOUT.areaOf=x=>x>MX-80?'mine':a0(x);
  LAYOUT.paths.push({area:'mine',w:3,pts:[[MX-3,34],[MX-1,24],[MX+1.5,15],[MX+2,6]]},{area:'mine',w:2.4,pts:[[MX+2,6],[MX-7,6.5],[MX-11,9.6]]});
  if(!hat('ofen')&&!hat('stellen')&&!hat('tisch'))LAYOUT.ponds.push({area:'mine',x:MX+15,z:-3.1,r:1.7})}
 const TEIL={};   // weitere Entwürfe: TEIL[gebiet] = [Funktion …]
 const dazu=(k,geb,fn)=>{if(hat(k))(TEIL[geb]||(TEIL[geb]=[])).push(fn)};
 function bau(D,a,k){K=k;C=k.C;if(a==='mine'){D.extraPaths.push({pts:[[MX-5.5,-1.5],[MX+10,-1.5]],w:13,amt:.95},{pts:[[MX-3,-7],[MX+7,-7]],w:8,amt:.95},{pts:[[MX-7,4],[MX+11,4]],w:5,amt:.8});mineBau(D)}for(const f of TEIL[a]||[])f(D)}
 function pflanzen(D,a){if(a!=='mine'){for(const f of(TEIL['p_'+a]||[]))f(D);return}
  const frei=p=>{const u=p.x-MX,q=qr(u,p.z);if(p.z>CZ)return Math.abs(u-CX)>R1*SX+2.2||p.z>16&&Math.abs(u-2)>9||p.z>24;return q>R3+1.6&&true};
  for(const t in D.trees)D.trees[t]=D.trees[t].filter(p=>frei(p)&&!(p.z>5&&p.z<28&&Math.abs(p.x-MX-1)<17));for(const t in D.trees)for(const p of D.trees[t])p.y=hoehe(p.x,p.z)-.1;
  D.hedge=D.hedge.filter(frei);for(const p of D.hedge)p.y=hoehe(p.x,p.z)-.05;
  // junge Birken und Kiefern auf den Absätzen, dichter Wald oben
  const A=(k,u,z,s)=>D.trees[k].push({x:MX+u,z,s,ry:u*3,y:hoehe(MX+u,z)-.08});for(const[k,u,z,s]of[['birke',10.5,-14,.62],['kiefer',-10.6,-11.6,.55],['birke',-3,-17.4,.55],['kiefer',17.5,-10.8,.7],['fichte',5,-20.6,.5],['birke',-14.2,-14.4,.7]])A(k,u,z,s);
  for(const[u,z,s]of[[-9.4,-12.6,.6],[12.6,-12.6,.55],[1.8,-15.7,.5],[-16,-8.4,.8],[20,-6.6,.8],[7.5,-19.4,.6]])D.hedge.push({x:MX+u,z,s,ry:u,y:hoehe(MX+u,z)-.05});
  const r=zuf(19);for(let i=0;i<420;i++){const u=-46+r()*98,z=-23.5-r()*34,y=hoehe(MX+u,z);if(!frei({x:MX+u,z})||y<2)continue;if([...D.trees.eiche,...D.trees.birke,...D.trees.fichte,...D.trees.kiefer].some(p=>Math.hypot(p.x-MX-u,p.z-z)<2.3))continue;D.trees[['eiche','birke','fichte','eiche'][i%4]].push({x:MX+u,z,s:.9+r()*.5,ry:r()*6,y:y-.1})}
  D.plant.list=D.plant.list.filter(g=>{g.computeBoundingBox();const b=g.boundingBox;return b.max.y<.1||(b.min.x+b.max.x)/2>MX+15.8});
  for(const p of D.tuftPts){p.y=hoehe(p.x,p.z)-.02;if(p.y>.3)p.s*=1.15}D.tuftPts=D.tuftPts.filter(p=>{const u=p.x-MX,q=qr(u,p.z);return!(p.z<CZ&&[R1,R2,R3].some(R=>Math.abs(q-R-.2)<1.1))});
  D.flowerPts=D.flowerPts.filter(p=>hoehe(p.x,p.z)<.03&&qr(p.x-MX,p.z)>R1);for(const s of D.stones)if(s.y===0)s.y=hoehe(s.x,s.z);for(const f of(TEIL.p_mine||[]))f(D)}
 /* ---------- ABBAUSTELLEN ---------- */
 const KOHLE=[.3,.3,.33],ERZ={sand:BANK[1],kohle:[.15,.15,.165],eisen:[.42,.13,.07],kupfer:[.2,.6,.46],kristall:[.8,.92,1.15]};
 function kristall(D,x,y,z,l,r,rx,rz,c=0xbfe3ff){const g=new THREE.CylinderGeometry(r*.92,r,l,6,1);g.translate(0,l/2,0);const t=new THREE.ConeGeometry(r*.92,r*1.7,6);t.translate(0,l+r*.85,0);const m=new THREE.MeshLambertMaterial({color:c,emissive:0x2f5f8f,transparent:true,opacity:.88,flatShading:true});for(const q of[g,t])netz(D,q,m,x,y,z,rx,0,rz)}
 // art: Sorte, voll: 2 = voll, 1 = halb, 0 = leer
 function stelle(D,B,x,z,art,voll,sd){const r=zuf(sd*13+7),F=ERZ[art],grau=[.56,.5,.43],f=v=>grau.map(q=>q*(v||1));B.sub(x,0,z,0,b=>{
   // Felssockel aus Bruchstein, bei jeder Sorte gleich
   for(let i=0;i<9;i++){const a=i*.7,q=1.15+r()*.12;b.blob(.3+r()*.16,C.wh,Math.cos(a)*q,.1,Math.sin(a)*q*.82,1.15,.62,1,(art==='sand'?BANK[i%7]:f(.9+r()*.3)),.26,sd+i,1)}
   if(voll===0){b.blob(1,C.wh,0,.02,0,1.05,.16,.85,art==='sand'?[.86,.68,.42]:f(.82),.16,sd,2);for(let i=0;i<9;i++){const a=i*2.4,q=.75*Math.sqrt(i/9);b.blob(.1+r()*.08,C.wh,Math.cos(a)*q,.2,Math.sin(a)*q*.8,1.1,.75,1,(k=>F.map(v=>v*k))(.8+r()*.4),.25,i,1)}return}
   const h=voll===2?1:.56;
   if(art==='sand'){const L=voll===2?[[0,.0,1.95,.75,1.35],[.05,.72,1.7,.7,1.2],[-.12,1.4,1.2,.5,.95]]:[[0,0,1.95,.62,1.35],[-.45,.58,.85,.42,1]];L.forEach(([u,y,w,hh,d],i)=>fels(b,w,hh,d,u,y+hh/2+.05,0,0,(i%2-.5)*.16,0,BANK[[0,3,1][i]],sd+i,.07));for(const u of[-.5,0,.5])b.cylC(.035,.035,.1,C.dk,u,.62,.68,Math.PI/2,0,0,7,.7);if(voll===1){fels(b,.75,.5,.6,1,.25,.75,0,.5,0,BANK[4],9,.06);fels(b,.5,.36,.45,-1.1,.18,.8,0,-.4,0,BANK[1],12,.06)}}
   else{const G=art==='kohle'?[.5,.46,.42]:art==='eisen'?[.5,.27,.17]:art==='kupfer'?[.52,.47,.4]:[.42,.42,.48],g=(w,hh,d,u,y,v,ry,t,k=.12)=>fels(b,w,hh,d,u,y+hh/2,v,(r()-.5)*.08,ry,(r()-.5)*.1,t,sd+u*3+y*7,k),ton=v=>F.map(q=>q*v);
    // Felskern aus groben Brocken
    g(2.05,.66*h+.12,1.4,0,-.06,0,.1,G);
    if(art==='kohle'){g(1.95,.62*h,1.42,.02,.62*h,.04,-.06,ton(1));if(voll===2){g(1.5,.42,1.1,-.1,1.2,-.08,.16,G.map(v=>v*1.12));g(.9,.5,.8,.62,1.05,.1,.5,ton(1.25))}for(const[u,y,v,q]of[[-.75,.2,.82,.24],[-.2,.12,.95,.3],[.5,.18,.9,.26],[.95,.5*h,.55,.26],[-1,.6*h,.45,.25],[.1,.95*h,.72,.27],[-.5,.85*h,.7,.22]])b.blob(q,C.wh,u,y+.1,v,1.1,.85,1,ton(.9+r()*.5),.34,sd+u*9,1)}
    else{if(voll===2){g(1.6,.75,1.2,-.12,.6,-.05,-.18,G.map(v=>v*1.1));g(1,.6,.85,.2,1.18,-.12,.3,G.map(v=>v*.95))}else g(1,.42,.8,-.35,.36,-.1,-.3,G.map(v=>v*1.1));
     if(art!=='kristall'){const N=voll===2?[[-.72,.25,.72,.34],[.05,.2,.82,.38],[.78,.3,.62,.32],[-.95,.62,.2,.28],[.5,.72,.62,.3],[-.3,.85,.62,.34],[.95,.85,.1,.24],[-.62,1.2,.3,.27],[.15,1.32,.42,.3],[.58,1.3,.05,.24],[-.05,1.72,-.05,.28],[.4,1.7,.1,.18],[-.35,1.6,.2,.17]]:[[-.72,.18,.75,.27],[.15,.15,.82,.3],[.85,.25,.5,.24],[-.45,.62,.32,.25],[.35,.42,.45,.22]];
      N.forEach(([u,y,v,q],i)=>{b.blob(q,C.wh,u,y,v,1.12,.86,1,ton(.75+(i*5%4)*.17),.34,sd+i*3,1);if(art==='kupfer'&&i%2===0)b.blob(q*.55,C.wh,u+q*.75,y-.06,v+.12,1.1,.8,1,[1.05,.5,.26],.3,i+sd,1);if(art==='eisen'&&i%3===1)b.blob(q*.6,C.wh,u-q*.7,y+.04,v+.1,1.1,.8,1,[1,.62,.24],.3,i+sd,1)})}}}
   if(voll===1)for(let i=0;i<6;i++){const a=.4+i*.42;b.blob(.13+r()*.09,C.wh,Math.cos(a)*1.45,.1,Math.sin(a)*1.2,1.1,.8,1,(k=>F.map(v=>v*k))(.8+r()*.4),.28,i+sd,1)}});
  if(art==='kristall'&&voll){const L=voll===2?[[.05,1.55,-.05,1,.24,.12,.05],[-.42,1.25,.12,.8,.19,.3,.42],[.5,1.2,.1,.85,.2,.25,-.45],[.25,1.1,.42,.6,.16,.75,-.15],[-.3,.75,.6,.55,.15,.85,.35],[.85,.75,.3,.5,.14,.5,-.95],[-.95,.65,.2,.45,.13,.4,1],[.45,.45,.68,.4,.12,.95,-.3]]:[[-.35,.62,.1,.55,.17,.35,.35],[.4,.5,.25,.42,.14,.5,-.45],[-.75,.4,.4,.32,.11,.7,.7]];for(const[u,y,w,l,q,rx,rz]of L)kristall(D,x+u,y,z+w,l,q,rx,rz)}}
 if(hat('stellen'))(TEIL.mine||(TEIL.mine=[])).push(D=>{const B=D.base,N=[['sand','Sandstein'],['kohle','Kohle'],['eisen','Raseneisenerz'],['kupfer','Kupfererz'],['kristall','Bergkristall']],ab=4.7;N.forEach(([a,n],i)=>{const x=MX+2+(i-2)*ab;for(let v=0;v<3;v++)stelle(D,B,x,-4.6+v*4,a,2-v,i*5+v+1);
   B.sub(x,0,6.4,0,b=>{for(const s of[-.95,.95])b.box(.12,.75,.12,C.wd2,s,0,0,0,HZ,.02);b.boxC(2.6,.72,.1,C.wd,0,.86,.03,-.35,0,0,HZH,.03)});const m=schild(D,n,2.4,.56,x,.885,6.49,0);m.rotation.x=-.35});
  ['voll','halb','leer'].forEach((t,i)=>{const x=MX-9.9,z=-3.6+i*4;B.sub(x,0,z,.3,b=>{b.box(.13,1,.13,C.wd2,0,0,0,0,HZ,.02);b.boxC(1.35,.6,.09,C.wd,0,1.1,.06,-.2,0,0,HZH,.03)});const m=schild(D,t,1.2,.46,x+.033,1.115,z+.112,0);m.rotation.set(-.2,.3,0,'YXZ')})});
 /* ---------- SCHMELZOFEN in drei Stufen ---------- */
 const GLUT=[];   // leuchtende Teile: [x,y,z,…] in Weltlage, je Ofen eigenes Netz
 const LEHM=[.8,.5,.3],ZG=[.74,.93,.95];
 const kohlen=(B,x,z,r,n,sd)=>haufen(B,x,z,r,n,sd,[.15,.15,.165]);
 function esse(b,x,y,z,w,h,ry=0){b.sub(x,y,z,ry,q=>{for(let i=0;i<9;i++){const u=Math.PI*(i+.5)/9;q.boxC(.3,.24,.34,C.br,Math.cos(u)*(w/2+.12),h+Math.sin(u)*(w/2+.12),0,0,0,u-Math.PI/2,i%2?[.8,.78,.76]:[.98,.92,.88],.03)}for(const s of[-1,1])for(let k=0;k<Math.round(h/.24);k++)q.boxC(.3,.22,.34,C.br,s*(w/2+.13),.12+k*.24,0,0,0,0,k%2?[.8,.78,.76]:[.98,.92,.88],.03)})}
 const OFEN={
  1(X){const B=X.B;B.cyl(1.5,1.65,.22,C.wh,0,0,0,18,BANK[1]);const r=zuf(3);for(let i=0;i<15;i++){const a=i/15*6.283+.2;if(Math.sin(a)>.93)continue;B.blob(.3,C.wh,Math.cos(a)*1.42,.24,Math.sin(a)*1.42,1.1,.8,1,BANK[i%7].map(v=>v*(.85+r()*.2)),.2,i,1)}
   // Schacht aus Lehm, von Hand gestrichen: ein leicht unrunder Drehkörper
   {const pr=[[1.2,.2],[1.17,.5],[1.13,.9],[1.02,1.3],[.89,1.7],[.76,2.05],[.68,2.3],[.7,2.45],[.72,2.56],[.66,2.62],[.54,2.6],[.5,2.45],[.48,2.2]].map(q=>new THREE.Vector2(q[0],q[1])),g=new THREE.LatheGeometry(new THREE.SplineCurve(pr).getPoints(40),40),P=g.attributes.position;for(let i=0;i<P.count;i++){const X=P.getX(i),Y=P.getY(i),Z=P.getZ(i),k=1+.035*nz(X*2.2,Y*3.1,Z*2.2)+.014*Math.sin(Y*17+X*2);P.setXYZ(i,X*k,Y,Z*k)}g.computeVertexNormals();B.g(g,C.wh,0,0,0,0,0,0,1,1,1,LEHM)}B.cyl(.5,.5,.03,C.dk,0,2.3,0,16,.35);
   
   // Ofenloch
   B.g(new THREE.TorusGeometry(.36,.14,10,20,Math.PI),C.wh,0,.6,1.17,-.05,0,0,1,1.05,.8,LEHM.map(v=>v*.86));for(const s of[-1,1])B.boxC(.27,.42,.24,C.wh,s*.36,.4,1.18,0,0,0,LEHM.map(v=>v*.86),.08);X.glut=[[0,.62,1.2,.29,'loch'],[0,2.36,0,.46,'oben']];
   // Handblasebalg mit Düse
   B.sub(1.95,0,.5,-1.95,b=>{b.box(.62,.42,.5,C.wd2,0,0,0,0,HZ,.03);b.boxC(.62,.07,1.05,C.wd,0,.46,-.1,0,0,0,HZH,.03);b.boxC(.62,.07,1.05,C.wd,0,.84,-.16,.24,0,0,HZH,.03);for(let i=0;i<4;i++)b.boxC(.56-(i%2)*.06,.09,.92-i*.03,C.wd2,0,.53+i*.085,-.13,.06*i,0,0,[1.5,1.15,.85],.04);b.cylC(.035,.07,.75,C.dk,0,.5,.72,Math.PI/2-.05,0,0,9,1.5);b.boxC(.09,.07,.5,C.wd,0,.98,-.82,.24,0,0,HZH,.02)});
   kohlen(B,-2.1,.9,.72,16,5);haufen(B,-1.75,-1,.6,11,8,[.62,.24,.13]);B.sub(-1.55,0,2.1,.4,b=>{b.box(.75,.13,.42,C.wd2,0,0,0,0,HZ,.03);b.boxC(.5,.12,.2,C.dk,0,.18,0,0,0,0,[2.2,1.4,1],.04)});B.sub(1.35,0,2.2,-.5,b=>{b.cyl(.3,.25,.48,C.wd,0,0,0,14,HZH);for(const y of[.1,.34])b.cyl(.305,.29,.05,C.dk,0,y,0,14,1.3);b.cyl(.26,.26,.02,C.gl,0,.41,0,14,[.6,.75,.8])});B.boxC(.05,1.5,.05,C.wd,.9,.95,1.7,-.45,0,.25,HZH,.01);X.fx.smoke.push({x:0,y:2.8,z:0,k:.6});X.h=2.7},
  2(X){const B=X.B;B.box(3.3,.35,3.1,C.wh,0,0,0,0,BANK[0],.06);for(let i=0;i<8;i++)B.boxC(.44,.3,.16,C.wh,-1.5+i*.43,.18,1.56,0,0,0,BANK[i%7],.05);
   B.box(2.5,1.75,2.4,C.br,0,.35,0,0,ZG,.03);B.box(2.62,.14,2.52,C.sn,0,2.1,0,0,[1.05,.95,.82],.03);for(let k=0;k<4;k++)B.box(2.3-k*.32,.42,2.2-k*.3,C.br,0,2.24+k*.4,0,0,ZG,.03);B.box(1.12,1.9,1.1,C.br,0,3.8,0,0,ZG,.03);B.box(1.34,.2,1.32,C.br,0,5.6,0,0,[.7,.7,.7],.03);B.box(1.24,.1,1.22,C.sl,0,5.8,0,0,.9,.03);B.box(.7,.04,.7,C.dk,0,5.9,0,0,.35);
   for(const y of[.85,1.85])B.box(2.58,.09,2.48,C.dk,0,y,0,0,1.4,.02);B.sub(0,.35,1.22,0,b=>{b.boxC(.86,1.0,.06,C.dk,0,.5,.0,0,0,0,.25);b.cylC(.43,.43,.06,C.dk,0,.98,0,Math.PI/2,0,0,20,.25)});esse(B,0,.35,1.24,.86,.98);X.glut=[[0,.86,1.27,.42,'bogen']];
   B.box(1.3,.12,.6,C.sn,0,.32,1.75,0,.9,.03);B.box(.34,.1,1.3,C.wh,0,.36,1.9,0,BANK[2],.03);
   // großer Blasebalg im Holzgestell
   B.sub(2.75,0,.1,0,b=>{for(const[u,w]of[[-.65,-.95],[.95,-.95],[-.65,.95],[.95,.95]])b.box(.16,2.3,.16,C.wd2,u,0,w,0,HZ,.03);for(const w of[-.95,.95])b.box(1.8,.15,.15,C.wd2,.15,2.25,w,0,HZ,.03);b.box(.15,.15,2.1,C.wd2,.15,2.36,0,0,HZ,.03);b.box(1.55,.09,1.25,C.wd,.15,.72,0,0,HZH,.04);b.boxC(1.55,.09,1.25,C.wd,.15,1.42,0,0,0,.22,HZH,.04);for(let i=0;i<6;i++)b.boxC(1.42-(i%2)*.1,.12,1.16-(i%2)*.1,C.wd2,.15,.84+i*.09,0,0,0,.034*i,[1.55,1.1,.75],.05);for(const w of[-.4,.4])b.box(.16,.72,.16,C.wd2,.1,0,w,0,HZ);b.cylC(.07,.14,.95,C.dk,-1.05,.85,0,0,0,Math.PI/2+.05,10,1.5);b.boxC(2.9,.11,.11,C.wd,.95,2.55,0,0,0,-.2,HZH,.03);b.cylC(.018,.018,.95,C.wd,.75,2.08,0,0,0,0,6,[1.2,1.1,.85]);b.cylC(.018,.018,.7,C.wd,2.25,1.92,0,0,0,0,6,[1.2,1.1,.85]);b.cylC(.05,.05,.4,C.wd,2.25,1.55,0,Math.PI/2,0,0,8,HZH)});
   kohlen(B,-2.5,-.5,.95,22,4);haufen(B,-2.45,1.4,.75,15,9,[.62,.24,.13]);B.sub(1.7,0,2.35,-.2,b=>{for(let i=0;i<5;i++)b.boxC(.62,.13,.22,C.dk,(i<3?(i-1)*.0:0),.08+(i>2?.14:0),(i<3?(i-1)*.27:(i-3.5)*.28),0,0,0,[2,1.5,1.2],.04)});B.cyl(.34,.3,.6,C.wd,-1.35,0,2.35,14,HZH);for(const y of[.12,.42])B.cyl(.35,.34,.05,C.dk,-1.35,y,2.35,14,1.3);B.cyl(.3,.3,.02,C.gl,-1.35,.52,2.35,14,[.6,.75,.8]);X.fx.smoke.push({x:0,y:6.1,z:0,k:1});X.h=6},
  3(X){const B=X.B;B.box(4.2,.4,3.9,C.wh,-1.2,0,0,0,BANK[0],.06);// Schacht: achteckig, nach oben schlanker, mit Eisenreifen
   B.cyl(1.55,1.95,3.2,C.br,-1.2,.4,0,8,ZG);for(const y of[.75,1.7,2.65])B.cyl(1.98-(y-.4)*.125,2-(y-.4)*.125,.13,C.dk,-1.2,y,0,8,1.5);B.cyl(1.78,1.6,.22,C.sn,-1.2,3.6,0,8,[1.05,.95,.82]);B.cyl(.98,1.5,1.2,C.br,-1.2,3.82,0,8,ZG);B.cyl(.66,.92,4.3,C.br,-1.2,5,0,12,ZG);for(const y of[5.9,7.3,8.7])B.cyl(.9-(y-5)*.06,.91-(y-5)*.06,.1,C.dk,-1.2,y,0,12,1.5);B.cyl(.88,.76,.3,C.br,-1.2,9.2,0,12,[.72,.72,.72]);B.cyl(.8,.86,.12,C.sl,-1.2,9.5,0,12,.9);B.cyl(.5,.5,.03,C.dk,-1.2,9.62,0,12,.3);
   B.sub(-1.2,.4,1.86,0,b=>{b.boxC(1,.95,.3,C.dk,0,.48,-.05,0,0,0,.25);b.cylC(.5,.5,.3,C.dk,0,.95,-.05,Math.PI/2,0,0,20,.25);esse(b,0,0,.12,1,.95)});X.glut=[[-1.2,.98,2.0,.5,'bogen'],[-1.2,.62,3.1,.2,'rinne']];
   // Gießrinne aus Sandstein, davor das Sandbett mit Barrenformen
   for(const s of[-1,1])B.boxC(.2,.28,1.75,C.wh,-1.2+s*.29,.52,2.95,.1,0,0,BANK[3],.05);B.boxC(.5,.16,1.75,C.wh,-1.2,.42,2.95,.1,0,0,BANK[5],.03);for(const w of[2.5,3.5])B.box(.9,.36,.22,C.br,-1.2,0,w,0,ZG,.03);B.box(3.2,.3,1.5,C.wd2,-1.2,0,4.55,0,HZ,.04);B.box(2.95,.05,1.26,C.wh,-1.2,.28,4.55,0,[.82,.66,.44]);X.barren=[];for(let i=0;i<5;i++){B.boxC(.36,.05,.82,C.dk,-2.32+i*.56,.335,4.55,0,0,0,.45,.02);X.barren.push([-2.32+i*.56,.37,4.55])}
   // Halle: Fachwerk mit Ziegeldach, vorn offen
   const hx=2.75;B.box(3.9,.2,4,C.wh,hx,0,-.1,0,BANK[2],.05);for(const u of[-1.75,1.75])for(const w of[-1.75,1.55]){B.box(.24,2.9,.24,C.wd2,hx+u,.2,w,0,HZ,.03)}B.box(3.6,2.5,.16,C.wh,hx,.2,-1.75,0,[1,.94,.82],.02);B.sub(hx+1.75,0,0,Math.PI/2,b=>{b.box(3.2,2.5,.14,C.wh,.1,.2,0,0,[1,.94,.82],.02);K.win(b,.1,1.75,.08,.9,1,{});for(const u of[-1.1,1.25])b.box(.18,2.6,.2,C.wd2,u,.2,.02,0,HZ,.02);b.box(3.4,.17,.2,C.wd2,.1,1,.02,0,HZ,.02)});for(const w of[-1.75,1.55])B.box(3.9,.24,.24,C.wd2,hx,3,w,0,HZ,.03);for(const s of[-1,1])B.boxC(.15,1.1,.15,C.wd2,hx+s*1.35,2.62,1.55,0,0,s*.8,HZ,.02);
   K.gableZ(B,hx,3.2,-.1,3.8,3.5,1.7,C.wh,[1,.94,.82],C.rf,[.78,.86,.86],.42,{barge:C.wd2,wulst:.45,step:.42});for(const u of[-.9,0,.9])B.box(.14,1.1-Math.abs(u)*.5,.1,C.wd2,hx+u,3.25,1.7,0,HZ,.02);
   // Werkstatt in der Halle: Amboss, Zangen, Barrenstapel
   B.cyl(.32,.36,.55,C.wd2,2.2,.2,1.1,14,HZ);B.box(.26,.16,.2,C.dk,2.2,.75,1.1,0,1.3,.02);B.box(.62,.17,.28,C.dk,2.2,.9,1.1,0,1.5,.04);B.cone(.12,.34,C.dk,2.52,.985,1.1,10,1.5,0,-Math.PI/2);for(let i=0;i<11;i++){const e=i<5?0:i<9?1:2;B.boxC(.2,.13,.62,C.dk,3.35+(i<5?i:i<9?i-4.5:i-8)*.235,.28+e*.14,1.05,0,0,0,[2,1.6,1.35],.04)}for(let i=0;i<4;i++)B.boxC(.04,.8,.04,C.dk,1.7+i*.5,1.75,-1.62,0,0,.12*(i%2?1:-1),1.5);B.box(2.4,.07,.1,C.wd,2.5,2.15,-1.63,0,HZH);
   // Aufgabebühne mit Rampe hinten, Gießkran
   B.boxC(.2,3.1,.2,C.wd2,.75,1.6,2.5,0,0,0,HZH,.03);B.boxC(2.1,.16,.16,C.wd2,-.05,3.05,2.95,0,.45,0,HZ,.02);B.cylC(.02,.02,1.2,C.dk,-.85,2.45,3.33,0,0,0,6,1.4);B.cyl(.3,.22,.42,C.dk,-.85,1.45,3.33,16,1.5);B.g(new THREE.TorusGeometry(.32,.025,6,18,Math.PI),C.dk,-.85,1.8,3.33,0,.45,0,1,.8,1,1.5);
   kohlen(B,-4.15,.2,1.05,26,4);haufen(B,-4,2.25,.85,18,9,[.62,.24,.13]);haufen(B,-3.6,-1.7,.7,12,2,[.3,.74,.56]);X.fx.smoke.push({x:-1.2,y:9.9,z:0,k:1.4});K.lantern(B,.98,2.35,1.85);X.fx.lamps.push({x:.98,y:2.45,z:2});X.h=9.6}};
 function ofenHin(D,st,x,z,mit){const X=K.newX();OFEN[st](X);const F={x0:-6.5,x1:6.5,z0:-5.5,z1:6.5},g=X.B.geo();
  if(mit){const Y=K.newX();OFEN[mit](Y);const gb=new K.Bd();gb.sp=1;try{const V=K.vermessen([g],F),V1=K.vermessen([Y.B.geo()],F);K.rohbau(gb,V,V1);V.plus(V1);K.massGeruest(gb,V,{dach:1,lager:1,ziel:mit,holz:2})}catch(e){console.warn('Gerüst',e.message)}const q=gb.geo();if(q){q.translate(x,0,z);D.base.list.push(q)}}
  g.translate(x,0,z);D.base.list.push(g);for(const s of X.fx.smoke)D.smoke.push({...s,x:x+s.x,z:z+s.z,on:!mit});for(const l of X.fx.lamps){D.lamps.push({x:x+l.x,y:l.y,z:z+l.z});schein(D,x+l.x,l.y,z+l.z,.75,0xffb050,.4)}
  if(!mit)for(const[u,y,w,r,art]of X.glut||[]){const M=glutM(art==='rinne'?0xffa030:0xff8420);if(art==='oben')netz(D,new THREE.CircleGeometry(r,24),M,x+u,y,z+w,-Math.PI/2);else if(art==='rinne')netz(D,new THREE.BoxGeometry(.34,.06,1.7),M,x+u,y-.08,z+w-.12,.1);else{const f=new THREE.Shape();f.moveTo(-r,0);f.lineTo(-r,r*1.15);f.absarc(0,r*1.15,r,Math.PI,0,true);f.lineTo(r,0);f.closePath();netz(D,new THREE.ShapeGeometry(f,16),M,x+u,y-r*1.15,z+w+.03,0)}
    if(art==='loch'||art==='bogen'){for(let i=0;i<9;i++)netz(D,new THREE.IcosahedronGeometry(.07+.05*(i%3),0),glutM(i%2?0xffd060:0xe04410),x+u+(i/8-.5)*r*1.6,y-r*1.1+.05+(i%2)*.05,z+w+.08);schein(D,x+u,y+.1,z+w+.5,r*4,0xff6a18,.42,st*2+4,false);D.pools.push({x:x+u,y:.08,z:z+w+1.4,r:2.4+st*.6,k:.6})}else schein(D,x+u,y+.15,z+w,r*(art==='oben'?2.6:5),0xff8a30,.6,0,false)}
  if(!mit)for(const[u,y,w]of X.barren||[]){netz(D,new THREE.BoxGeometry(.28,.06,.72),glutM(u<-1.5?0xff6a18:u<-.6?0xffb040:0xd8431a),x+u,y,z+w);schein(D,x+u,y+.1,z+w,.6,0xff7a24,.4,0,false)}
  D.aoR.push({x,z,w:st*1.6+3,d:4.5,amt:.45});D.dirtC.push({x,z:z+1.5,r:4+st,amt:.7})}
 if(hat('ofen'))(TEIL.mine||(TEIL.mine=[])).push(D=>{const z=4.6;D.extraPaths.push({pts:[[MX-13,6],[MX+15,6]],w:9.5,amt:.95});ofenHin(D,1,MX-12.2,z+.8);ofenHin(D,2,MX-5.6,z);ofenHin(D,2,MX+2.9,z,3);ofenHin(D,3,MX+13,z);
  mensch('geselle',MX-9.4,z+2.4,-1.7,'schauen',[]);mensch('zimmerer',MX+9.2,z+5,.9,'schaufeln',['spade'])});

 /* ---------- FACHGESCHÄFT im Dorf: „Eisen-Tönne“, Eisenwaren und Baustoffe ---------- */
 const W1=[.62,.62,.66];
 // Werkzeuge als kleine Bauteile (Stiel senkrecht, Kopf oben), Mitte unten
 const ZEUG={axt(b,x,y,z,k=1){b.boxC(.055*k,.95*k,.05*k,C.wd,x,y+.47*k,z,0,0,0,HZH,.02);b.boxC(.12*k,.17*k,.08*k,C.dk,x,y+.84*k,z,0,0,0,1.6,.02);b.boxC(.24*k,.25*k,.045*k,C.sn,x+.15*k,y+.83*k,z,0,0,-.12,[.95,1,1.08],.02)},
  hacke(b,x,y,z,k=1){b.boxC(.055*k,1*k,.05*k,C.wd,x,y+.5*k,z,0,0,0,HZH,.02);for(const s of[-1,1]){b.boxC(.34*k,.09*k,.07*k,C.sl,x+s*.16*k,y+.95*k,z,0,0,-s*.16,[1.1,1.05,1.05],.02);b.boxC(.2*k,.05*k,.05*k,C.sn,x+s*.4*k,y+.88*k,z,0,0,-s*.45,[.95,1,1.08],.01)}},
  spaten(b,x,y,z,k=1){b.boxC(.05*k,.8*k,.05*k,C.wd,x,y+.72*k,z,0,0,0,HZH,.02);b.boxC(.28*k,.4*k,.035*k,C.sn,x,y+.2*k,z,0,0,0,[.9,.95,1.05],.05);b.boxC(.22*k,.06*k,.06*k,C.wd,x,y+1.12*k,z,0,0,0,HZH,.02)},
  saege(b,x,y,z,k=1){for(let i=0;i<4;i++)b.boxC(.22*k,(.22-i*.03)*k,.02*k,C.sn,x+(-.3+i*.21)*k,y+.2*k,z,0,0,0,[1.05,1.08,1.15]);b.boxC(.24*k,.26*k,.06*k,C.wd,x-.5*k,y+.2*k,z,0,0,0,HZH,.05)},
  hammer(b,x,y,z,k=1){b.boxC(.05*k,.6*k,.045*k,C.wd,x,y+.3*k,z,0,0,0,HZH,.02);b.boxC(.3*k,.13*k,.13*k,C.sl,x,y+.6*k,z,0,0,0,[1.1,1.05,1.05],.02)}};
 function bohlen(B,x,z,L,n,ry,t=HZH){B.sub(x,0,z,ry,b=>{for(const s of[-.38,.38])b.box(.14,.14,1.1,C.wd2,s*L,0,0,0,HZ);for(let i=0;i<n;i++){const e=Math.floor(i/4);b.boxC(L*(.97+(i*7%3)*.02),.09,.24,C.wd,(i*5%3-1)*.03,.2+e*.13,-.4+(i%4)*.265,0,0,0,t.map(v=>v*(.9+(i*3%5)*.05)),.015);if(i%4===0&&e)for(const s of[-.35,.35])b.box(.05,.035,1,C.wd2,s*L,.115+e*.13,0,0,HZ)}})}
 const TOENNE={cell:17,skin:'#eab890',hair:['ring','#8a4a24'],top:['belly','#c9b48a'],rolled:1,sleeve:['#c9b48a'],apronD:'#6a4426',legs:'#4a5260',shoes:'#2c2826',shX:.335,mous:'#8a4a24',face:{brow:'#2e2622',bw:.085,ca:.75,cheek:'232,98,96'}};
 function ladenBau(D){const X0=LAYOUT.D-37.2,Z0=-10.8,X=K.newX(),B=X.B,w=9,d=7,fz=d/2+.24,H=5.1;
  K.townHouse(X,{w,d,H,floors:2,rise:3.1,wall:'brick',wt:[.8,.92,.94],open:true,doorX:0,doorP:C.gn,doorT:[.72,.95,.78],nW:3,boxes:0,shut:0,roofT:[.76,.86,.88]});
  // Ladenfront aus grünem Holz: zwei Schaufenster, Tür in der Mitte
  const GR=[.72,.95,.78],GR2=[.62,.84,.68];B.box(8.66,2.85,.3,C.gn,0,.28,d/2+.1,0,[.5,.66,.55]);B.box(1.34,2.5,.1,C.wh,0,.3,fz+.02,0,1,.02);B.box(1.12,2.36,.1,C.gn,0,.32,fz+.06,0,GR,.02);B.box(.74,.95,.08,C.gl,0,1.45,fz+.1,0,K.TI.cream);B.box(.06,.95,.12,C.gn,0,1.45,fz+.1,0,GR2);B.box(.74,.06,.12,C.gn,0,1.9,fz+.1,0,GR2);B.box(.76,.7,.05,C.gn,0,.5,fz+.12,0,GR2,.02);B.orb(.055,C.st,.44,1.3,fz+.16,1,1,1,1.2);for(const s of[-1,1])B.box(3.4,.62,.2,C.wh,s*2.6,.28,fz+.06,0,BANK[1],.03);for(const s of[-1,1]){const x=s*2.55;B.box(3.2,2.05,.16,C.gn,x,.82,fz+.05,0,GR,.03);B.box(2.86,1.62,.1,C.gl,x,1.02,fz+.1,0,K.TI.cream);for(const u of[-1.47,0,1.47])B.box(.09,1.7,.14,C.gn,x+u,1,fz+.15,0,GR2);B.box(3.02,.09,.14,C.gn,x,2.16,fz+.15,0,GR2);B.box(3.3,.12,.42,C.gn,x,.86,fz+.28,0,GR,.03)}
  for(const u of[-4.32,-.86,.86,4.32])B.box(.24,2.95,.24,C.gn,u,.25,fz+.08,0,GR2,.04);B.box(8.95,.2,.34,C.gn,0,3.12,fz+.1,0,GR,.04);B.box(6.7,.7,.12,C.gn,0,3.42,d/2+.1,0,GR2,.04);
  // Auslage: Werkzeug hängt und steht im Fenster
  ZEUG.axt(B,-3.65,1.02,fz+.23,1);ZEUG.hacke(B,-2.95,1.02,fz+.23,1);ZEUG.saege(B,-1.85,1.62,fz+.22,.95);ZEUG.hammer(B,-2.18,1.02,fz+.24,.75);ZEUG.hammer(B,-1.6,1.02,fz+.24,.62);
  ZEUG.spaten(B,1.5,1.02,fz+.23,1);ZEUG.spaten(B,2.02,1.02,fz+.23,.9);for(let i=0;i<3;i++){B.cylC(.17,.17,.05,C.sl,2.78+i*.42,1.85-(i%2)*.1,fz+.22,Math.PI/2,0,0,16,[1.15,1.1,1.1]);B.cylC(.05,.05,.07,C.dk,2.78+i*.42,1.85-(i%2)*.1,fz+.23,Math.PI/2,0,0,8,.8)}B.cyl(.2,.16,.32,C.sl,2.75,1,fz+.3,12,[1.2,1.2,1.25]);B.cyl(.17,.17,.02,C.dk,2.75,1.3,fz+.3,12,.6);B.cyl(.22,.2,.36,C.sn,3.35,1,fz+.3,12,1);B.cyl(.16,.16,.3,C.rd,3.8,1,fz+.3,12,[.9,.8,.8]);
  // Rollmarkise grün-weiß
  for(let i=0;i<14;i++)B.boxC(.632,.055,1.25,i%2?C.wh:C.gn,-4.11+i*.632,3.08,fz+.66,.36,0,0,i%2?[1,.97,.9]:[.8,1.05,.85],.012);for(let i=0;i<14;i++)B.boxC(.62,.2,.04,i%2?C.wh:C.gn,-4.11+i*.632,2.78,fz+1.24,0,0,0,i%2?[1,.97,.9]:[.8,1.05,.85],.06);
  // Nasenschild mit Amboss
  B.box(.09,.09,1.15,C.dk,-4.35,4.95,fz+.55,0,1.3);B.boxC(.05,.7,.05,C.dk,-4.35,4.68,fz+.3,.85,0,0,1.3);for(const q of[.45,.95])B.box(.03,.22,.03,C.dk,-4.35,4.73,fz+q,0,1.3);B.cylC(.52,.52,.08,C.gn,-4.35,4.22,fz+.7,0,0,Math.PI/2,26,GR2);B.cylC(.56,.56,.06,C.st,-4.35,4.22,fz+.7,0,0,Math.PI/2,26,[1.1,.85,.45]);for(const s of[-1,1]){const x=-4.35+s*.06;B.box(.05,.14,.62,C.st,x,4.25,fz+.7,0,[1.15,.92,.5],.02);B.box(.05,.14,.24,C.st,x,4.1,fz+.7,0,[1.15,.92,.5]);B.box(.05,.1,.42,C.st,x,4,fz+.7,0,[1.15,.92,.5],.02)}
  // vor dem Laden: Nagelfässer, Leiter, Eimerstapel, Bank mit Ware
  for(const[u,t]of[[-3.9,[.6,.6,.66]],[-3.2,[.75,.55,.4]]]){B.cyl(.3,.25,.6,C.wd,u,0,fz+.95,14,HZH);for(const y of[.1,.44])B.cyl(.31,.3,.05,C.dk,u,y,fz+.95,14,1.3);for(let i=0;i<14;i++)B.boxC(.02,.2,.02,C.sn,u+Math.cos(i*2.4)*.17*(i%3)/2,.62,fz+.95+Math.sin(i*2.4)*.17*(i%3)/2,.5*Math.sin(i*3),0,.6*Math.cos(i*5),t)}
  for(let i=0;i<4;i++)B.cyl(.24,.17,.3,C.sn,3.15,.0+i*.13,fz+1,14,[1.02,1.05,1.1]);B.box(1.1,.42,.5,C.wd,4.05,0,fz+1,.05,HZH,.03);for(let i=0;i<4;i++)ZEUG.hammer(B,3.68+i*.24,.36,fz+1,.6);
  for(const s of[-.22,.22])B.boxC(.07,3.1,.09,C.wd,4.72+s*0,1.5,fz-1.6+s,0,0,.14,HZH,.02);for(let i=0;i<9;i++)B.boxC(.05,.05,.46,C.wd,4.92-.0-i*.045,.25+i*.32,fz-1.6,0,0,0,[1.1,1,.9]);
  // HOF links: Pflaster, Zaun, Schleppdach mit Bohlen, Steinpaletten, Ziegel, Säcke, Sandkasten
  const hx=-8.3;B.box(6.9,.06,8.2,C.sn,hx,0,.55,0,[1.12,.98,.8]);
  for(const[u,v,h]of[[-11.4,-3,3.1],[-8.2,-3,3.1],[-5.1,-3,3.1],[-11.4,-.6,2.6],[-8.2,-.6,2.6],[-5.1,-.6,2.6]])B.box(.18,h,.18,C.wd2,u,.05,v,0,HZ,.03);for(const[v,h]of[[-3,3.1],[-.6,2.6]])B.box(6.6,.17,.17,C.wd2,-8.25,h,v,0,HZ,.02);for(let i=0;i<14;i++)B.boxC(.5,.07,3.5,C.wd2,-11.5+i*.5,3.05+(i%2)*.03,-1.75,.205,0,0,[1.35,1.2,1.05].map(v=>v*(.9+(i*7%4)*.05)),.015);
  B.sub(-8.25,0,-3.12,0,b=>{K.planks(b,6.7,2.7,.07,C.wd,0,.1,0,16,[.92,.82,.7])});
  bohlen(B,-10,-1.9,2.7,16,0);bohlen(B,-6.6,-1.9,2.7,12,0,[.92,.82,.7]);for(let i=0;i<9;i++)B.cylC(.11,.11,2.4,C.wd2,-7.6+(i%5)*.23+(i>4?.11:0),.95+(i>4?.2:0),-2,Math.PI/2,0,0,10,[1.25,1.2,1.1]);
  palette(B,-10.6,2.1,.08,11);palette(B,-8.75,2.35,-.1,8);B.sub(-6.7,0,2.2,.05,b=>{for(const s of[-.45,.45])b.box(1.4,.1,.14,C.wd2,0,0,s,0,HZ);for(let i=0;i<36;i++)b.boxC(.36,.15,.2,C.br,-.4+(i%3)*.4,.19+Math.floor(i/12)*.165,-.36+(Math.floor(i/3)%4)*.24,0,0,0,[.82+(i*7%5)*.05,.95,.95],.015)});
  for(let i=0;i<7;i++)K.sack(B,-10.9+(i%3)*.55,.75+Math.floor(i/3)*.02+(i>2&&i<5?.35:i>4?-.3:0),i,1);
  // Zaun mit offenem Tor zur Straße
  for(const[a,b2]of[[-11.8,-10.1],[-6.6,-4.9]])for(let i=0;i<6;i++){B.box(.24,1.15,.05,C.wd,a+.14+i*.29,.08,4.6,0,[.95,.9,.82].map(v=>v*(.93+(i*3%4)*.04)),.02);if(!i)for(const y of[.35,.85])B.box(b2-a,.09,.07,C.wd2,(a+b2)/2,y,4.55,0,HZ)}for(let i=0;i<27;i++)B.box(.05,1.15,.24,C.wd,-11.85,.08,-3+i*.29,0,[.95,.9,.82].map(v=>v*(.93+(i*3%4)*.04)),.02);for(const y of[.35,.85])B.box(.07,.09,7.8,C.wd2,-11.8,y,.75,0,HZ);
  for(const u of[-10.05,-6.65]){B.box(.24,2.9,.24,C.wd2,u,0,4.6,0,HZ,.03);B.boxC(.12,.8,.12,C.wd2,u+(u<-8?.32:-.32),2.42,4.6,0,0,u<-8?-.8:.8,HZ,.02)}B.box(3.9,.2,.24,C.wd2,-8.35,2.86,4.6,0,HZ,.03);B.box(3,.56,.1,C.wd,-8.35,3.04,4.62,0,HZH,.03);
  const g=B.geo();g.translate(X0,0,Z0);D.base.list.push(g);for(const s of X.fx.smoke)D.smoke.push({...s,x:X0+s.x,z:Z0+s.z,on:true});
  schild(D,'Eisen-Tönne',2.9,.58,X0-1.72,3.77,Z0+d/2+.172,0,{bg:'#23452f',rand:0});schild(D,'Eisenwaren und Baustoffe',3.3,.44,X0+1.55,3.76,Z0+d/2+.172,0,{bg:'#23452f',rand:0});schild(D,'Holz · Stein · Ziegel',2.8,.42,X0-8.35,3.32,Z0+4.68,0,{bg:'#a87a48',fg:'#3a2416',rand:0});
  for(const u of[-4.32,4.32]){K.lantern(D.base,X0+u,2.05,Z0+fz+.42)}for(const[u,v,y]of[[-4.32,fz+.55,2.2],[4.32,fz+.55,2.2],[-8.3,-.7,2.3]]){D.lamps.push({x:X0+u,y,z:Z0+v});schein(D,X0+u,y+.1,Z0+v,.8,0xffb050,.4)}K.lantern(D.base,X0-8.3,2.05,Z0-.6);
  for(const u of[-2.55,2.55]){D.pools.push({x:X0+u,y:.09,z:Z0+fz+1.7,r:2.4,k:1})}D.pools.push({x:X0-8.3,y:.1,z:Z0+.6,r:3,k:.9});{const L=new THREE.PointLight(0xffb060,0,11,1.4);L.position.set(X0,2.3,Z0+fz+2.6);D.grp.add(L);const q=new THREE.Object3D();q.quaternion;SCHEIN.push({q,m:{},k:1,L,licht:6,nurNacht:true})}
  K.jahr(D,b=>{K.kuebel(b,X0-1.35,Z0+fz+.85,3);K.kuebel(b,X0+1.35,Z0+fz+.85,5)});
  // Handkarre mit Bohlen vor dem Tor, Weg zur Straße
  D.base.sub(X0-3.2,0,Z0+8.5,.12,b=>{b.box(1.9,.09,.95,C.wd,0,.55,0,0,HZH,.02);for(const s of[-1,1])for(const u of[-.55,.55]){b.cylC(.34,.34,.08,C.wd2,u,.34,s*.55,Math.PI/2,0,0,18,HZ);b.cylC(.09,.09,.12,C.dk,u,.34,s*.56,Math.PI/2,0,0,8,1.4)}for(let i=0;i<6;i++)b.boxC(2.3,.08,.22,C.wd,.05,.69+(i>3?.09:0),-.33+(i%4)*.22,0,0,0,HZH.map(v=>v*(.9+(i%3)*.06)),.01);b.boxC(1.3,.06,.06,C.wd2,-1.5,.6,0,0,0,-.25,HZ);b.boxC(.06,.06,.5,C.wd2,-2.1,.76,0,0,0,0,HZ)});
  D.extraPaths.push({pts:[[X0,Z0+5],[X0,-1]],w:2.6,amt:.95},{pts:[[X0-8,Z0+7.6],[X0,Z0+7.6]],w:6,amt:.9},{pts:[[X0-8.35,Z0+4.6],[X0-8.35,-1]],w:3,amt:.95},{pts:[[X0-4,Z0+4.9],[X0+4,Z0+4.9]],w:2.2,amt:.9});K.blockR(D,X0-3.5,Z0+1,19,11.5);D.aoR.push({x:X0,z:Z0,w:9.6,d:7.6,amt:.7},{x:X0-8.3,z:Z0-1.8,w:7,d:3.6,amt:.5});
  mensch('toenne',X0-4.7,Z0+fz+2.3,.3,'schauen',[],{area:'dorf',look:TOENNE});
  mensch('zimmerer',X0-6.4,Z0+8.4,1.1,'schauen',[],{area:'dorf'})}
 if(hat('laden')){dazu('laden','dorf',ladenBau);dazu('laden','p_dorf',D=>{const X0=LAYOUT.D-37.2,im=p=>p.x>X0-14.5&&p.x<X0+6.5&&p.z>-17.5&&p.z<6;for(const t in D.trees)D.trees[t]=D.trees[t].filter(p=>!im(p));D.hedge=D.hedge.filter(p=>!im(p))})}

 /* ---------- Überraschungen im Geisterholz (vier kleine Szenen) ---------- */
 const WP={pilz:[212.8,9.4],reh:[226.4,-5.8],fund:[228.2,2.6],herz:[213.4,-10.4]};
 const rohr=(b,p,q,r,c,t=1,n=8)=>b.g(new THREE.TubeGeometry(new THREE.LineCurve3(new THREE.Vector3(...p),new THREE.Vector3(...q)),1,r,n,false),c,0,0,0,0,0,0,1,1,1,t);
 function waldBau(D){const{ast,wurzeln,pilzE,moosAuf,farnBusch}=K,B=D.base;
  // 1. Pilzring mit Glühwürmchen
  {const[x,z]=WP.pilz,r=zuf(5);K.jahr(D,b=>{for(let i=0;i<19;i++){const a=i/19*6.283+r()*.1,q=1.75+r()*.16;pilzE(b,x+Math.cos(a)*q,z+Math.sin(a)*q*.92,.45+r()*.5,i%4===0?0:2);if(i%3===0)pilzE(b,x+Math.cos(a+.13)*(q+.26),z+Math.sin(a+.13)*(q+.24),.34+r()*.2,2)}for(let i=0;i<5;i++)farnBusch(b,x-2.9+Math.sin(i*4)*.6+(i>2?6:0),z-1.6+i%3*1.1,.95,i)});
   {const w=[[-.5,-.1],[.35,-.3],[.05,.35]];w.forEach(([u,v],i)=>B.orb(.09,C.wh,x+u,.03,z+v,1.3,.4,1,[.9,1,.8],8))}
   for(let i=0;i<34;i++){const a=r()*6.283,q=.3+r()*2.9,y=.35+r()*2.1,s=schein(D,x+Math.cos(a)*q,y,z+Math.sin(a)*q,.13+r()*.09,0xd6ff5a,1,0,true);netz(D,new THREE.SphereGeometry(.022,8,6),new THREE.MeshBasicMaterial({color:0xf4ffb0}),x+Math.cos(a)*q,y,z+Math.sin(a)*q).castShadow=false}
   const L=new THREE.PointLight(0xbfff60,0,7,1.3);L.position.set(x,1.1,z);D.grp.add(L);SCHEIN.push({q:new THREE.Object3D(),m:{},k:1,L,licht:7,nurNacht:true})}
  // 3. Fund im Wurzelwerk: Truhe und verlorener Rucksack
  {const[x,z]=WP.fund,t=[1.02,.9,.8];ast(B,[[x,0,z],[x+.05,2,z],[x-.15,4.4,z-.1],[x+.2,7,z]],1.05,.55,C.wd2,t,14);wurzeln(B,x,z,.95,8,1.5,t,2.2);
   for(const[a,l,h]of[[1.25,2.3,.8],[2.3,2.5,.8],[.12,2.7,.85]]){const c=Math.cos(a),n=Math.sin(a);ast(B,[[x+c*.6,h+.75,z+n*.6],[x+c*1.15,h+.35,z+n*1.15],[x+c*l*.75,h*.55,z+n*l*.75],[x+c*l,-.12,z+n*l]],.3,.13,C.wd2,t,9)}
   B.orb(1.9,C.lf,x-.6,8.3,z,1.4,.8,1.2,[.8,1,.7],2);moosAuf(B,x-.5,z+1.1,.6,4);
   K.jahr(D,b=>{farnBusch(b,x-2.1,z+.8,1.1,1);farnBusch(b,x+2.5,z-.1,1.1,4);farnBusch(b,x-1.7,z-.6,1,2);pilzE(b,x-1.55,z+1.75,.6,0);pilzE(b,x-1.8,z+1.95,.42,0);});
   B.sub(x+1.35,0,z+1.5,-.12,b=>{const E=[.95,.78,.42];b.box(1.2,.62,.78,C.wd2,0,.02,0,0,[1.3,1.12,.95],.04);b.box(1.06,.05,.64,C.dk,0,.62,0,0,.5);for(const u of[-.5,0,.5])b.box(.1,.66,.83,C.st,u,.01,0,0,E,.02);b.box(1.24,.07,.82,C.st,0,.56,0,0,E,.02);b.box(.2,.2,.06,C.st,0,.36,.41,0,[1.1,.92,.5],.02);b.box(.05,.09,.02,C.dk,0,.4,.445,0,.4);
    // Deckel steht offen
    const g=new THREE.CylinderGeometry(.42,.42,1.2,18,1,false,0,Math.PI);b.g(g,C.wd2,0,.68,-.4,0,-Math.PI/2+Math.PI/2,Math.PI/2,1,1,1,[1.3,1.12,.95]);
    b.orb(.2,C.rd,-.32,.63,.05,1.5,.6,1.2,[.7,.75,.9]);b.orb(.13,C.st,.05,.68,.12,1,1,1,[1.35,1.05,.35]);b.orb(.1,C.st,.2,.68,-.04,1,1,1,[1.35,1.05,.35]);b.cylC(.09,.09,.3,C.wh,-.02,.75,-.15,.5,0,1.2,10,[1.05,.95,.72])});kristall(D,x+1.7,.6,z+1.6,.36,.09,.15,-.3);schein(D,x+1.35,1.05,z+1.85,.9,0xffd870,.22,0,false);{const L=new THREE.PointLight(0xffe2b0,7,9,1.2);L.position.set(x+1.2,2.6,z+4.2);D.grp.add(L)};
   B.sub(x-.25,0,z+1.75,.3,b=>{const R=[.72,.85,.62];b.boxC(.62,.72,.4,C.gn,0,.4,0,-.16,0,0,R,.13);b.boxC(.66,.3,.46,C.gn,0,.72,.02,-.1,0,0,[.62,.74,.54],.1);b.boxC(.44,.34,.16,C.gn,0,.26,.27,-.16,0,0,[.62,.74,.54],.06);for(const u of[-.17,.17]){b.boxC(.06,.4,.05,C.wd2,u,.55,.27,-.16,0,0,[1.5,1.2,.9],.01);b.boxC(.09,.08,.03,C.st,u,.42,.3,-.16,0,0,1.1)}b.cylC(.14,.14,.72,C.wd,0,.98,-.02,0,0,Math.PI/2,12,[.95,.8,.62]);for(const u of[-.2,.2])b.cylC(.147,.147,.06,C.wd2,u,.98,-.02,0,0,Math.PI/2,12,[1.5,1.2,.9])});
   mensch('du',x+3.1,z+2.3,-1.75,'schauen',[],{area:'wald'})}
  // 4. Buche mit Herz und Buchstaben
  {const[x,z]=WP.herz,t=[.62,.6,.56];ast(B,[[x,0,z],[x,1.6,z],[x+.08,3.4,z],[x-.1,7,z]],.72,.5,C.wh,t,24);for(let i=0;i<8;i++){const a=i*.785+.35,c=Math.cos(a),n=Math.sin(a),l=1.05+(i*5%3)*.2;ast(B,[[x+c*.4,.75,z+n*.4],[x+c*.72,.3,z+n*.72],[x+c*l,.08,z+n*l],[x+c*(l+.5),-.12,z+n*(l+.5)]],.24,.09,C.wh,t,9)}ast(B,[[x+.3,3.5,z],[x+1.4,4.6,z+.2],[x+2.6,5.4,z]],.24,.1,C.wh,t,9);ast(B,[[x-.3,3.9,z],[x-1.4,5,z-.2],[x-2.5,5.6,z]],.22,.1,C.wh,t,9);
   K.jahr(D,b=>{if(K.SEA!=='winter')for(const[u,y,v,q]of[[0,7.2,0,2],[-2.3,6.2,0,1.5],[2.4,6.1,.1,1.5],[.6,5.9,-1.2,1.5]])b.blob(q,C.lf,x+u,y,z+v,1.2,.8,1,K.SEA==='herbst'?[1.6,.9,.35]:[.9,1.1,.7],.2,u*3+y,2);farnBusch(b,x-1.9,z+.2,1,3);farnBusch(b,x+1.8,z-.3,1.1,6);pilzE(b,x-.95,z+1.1,.5,0);pilzE(b,x-1.15,z+1.25,.36,0)});
   const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d');g.lineJoin=g.lineCap='round';const herz=()=>{g.beginPath();g.moveTo(256,452);g.bezierCurveTo(60,320,20,190,90,112);g.bezierCurveTo(150,50,236,84,256,158);g.bezierCurveTo(276,84,362,50,422,112);g.bezierCurveTo(492,190,452,320,256,452)};
   for(const[w,f,o]of[[40,'#4b3a2c',0],[22,'#e8cf9c',3]]){g.strokeStyle=f;g.lineWidth=w;g.save();g.translate(o,o);herz();g.stroke();g.restore();g.font='900 128px Nunito, sans-serif';g.textAlign='center';g.textBaseline='middle';g.lineWidth=w*.55;g.save();g.translate(o*.7,o*.7);g.strokeText('H + Ä',256,232);g.fillStyle=f;g.fillText('H + Ä',256,232);g.restore()}
   const T=new THREE.CanvasTexture(c);T.colorSpace=THREE.SRGBColorSpace;T.anisotropy=8;const m=netz(D,new THREE.CylinderGeometry(.69,.715,1.16,20,1,true,-.85,1.7),new THREE.MeshLambertMaterial({map:T,transparent:true,alphaTest:.3}),x+.01,1.95,z);m.receiveShadow=true;m.castShadow=false;
   mensch('kind',x+1.75,z+1.15,-2.1,'schauen',[],{area:'wald'})}
  for(const k of['pilz','fund','herz'])K.blockR(D,WP[k][0],WP[k][1],3,3)}
 if(hat('wald')){dazu('wald','wald',waldBau);dazu('wald','p_wald',D=>{const im=p=>Object.entries(WP).some(([k,[x,z]])=>Math.hypot(p.x-x,p.z-z)<(k==='reh'?2.4:3.2)||Math.abs(p.x-x)<(k==='reh'?3.8:2.8)&&p.z>z&&p.z<z+(k==='reh'?9:8));for(const t in D.trees)D.trees[t]=D.trees[t].filter(p=>!im(p))})}
 // Reh und Kitz stehen für das Bild still auf der Lichtung
 function rehe(){const T=typeof FORST!=='undefined'&&FORST._dbg.TI;if(!T||!T.reh||!T.kitz)return;const[x,z]=WP.reh;for(const[t,u,v,y,st]of[[T.reh,-.5,0,.95,'schau'],[T.kitz,.85,.75,-.75,'grasen']]){t.x=x+u;t.z=z+v;t.yaw=y;t.hz=1;t.st=st;t.t=.6;t.dau=99;t.fr=t.nach=null;t.v=0;t.schreck=0}if(T.bock){T.bock.x=205.5;T.bock.z=11}}

 /* ---------- Pättkestour: Radler rasten am Hofrand ---------- */
 function rad(B,x,z,ry,t,neig=.1){B.sub(x,0,z,ry,b0=>{const b=b0,k=(p)=>[p[0],p[1],p[2]+p[1]*neig],R=(p,q,r,c,tt)=>rohr(b,k(p),k(q),r,c,tt);
  for(const wx of[-.62,.62]){b.g(new THREE.TorusGeometry(.4,.035,8,26),C.dk,wx,.43,.43*neig,neig,0,0,1,1,1,.9);b.g(new THREE.TorusGeometry(.365,.014,6,26),C.sn,wx,.43,.43*neig,neig,0,0,1,1,1,1.1);for(let i=0;i<5;i++){const a=i*.628,c=Math.cos(a)*.36,s=Math.sin(a)*.36;R([wx-c,.43-s,0],[wx+c,.43+s,0],.006,C.sn,1.1)}b.cylC(.045,.045,.12,C.sl,wx,.43,.43*neig,Math.PI/2,0,0,8)}
  R([-.18,.95,0],[-.08,.4,0],.028,C.wh,t);R([-.16,.86,0],[.44,.92,0],.028,C.wh,t);R([-.08,.4,0],[.46,.84,0],.03,C.wh,t);R([-.62,.43,0],[-.08,.4,0],.02,C.wh,t);R([-.62,.43,0],[-.16,.84,0],.018,C.wh,t);R([.42,1.08,0],[.62,.43,0],.026,C.wh,t);
  b.boxC(.32,.07,.17,C.wd2,-.2,1,1*neig,neig,0,0,[1.2,.95,.75],.035);R([.41,1.12,-.27],[.41,1.12,.27],.018,C.sn,1.1);for(const s of[-1,1])R([.41,1.12,s*.27],[.27,1.1,s*.31],.024,C.dk,.8);b.cylC(.1,.1,.03,C.sl,-.08,.4,.04+.4*neig,Math.PI/2,0,0,12);R([-.08,.4,.08],[.02,.24,.08],.014,C.sn,1);b.boxC(.12,.03,.09,C.dk,.03,.23,.13+.23*neig,0,0,0);
  b.boxC(.4,.03,.2,C.sl,-.66,.9,.9*neig,0,0,0);for(const s of[-1,1])b.boxC(.36,.3,.12,C.wh,-.66,.74,s*.16+.74*neig,neig,0,0,t.map(v=>v*.75),.04);R([-.1,.4,-.05],[-.02,.02,-.26],.016,C.sl,1);b.boxC(.2,.17,.24,C.wd,.62,1,neig,neig,0,0,[.95,.8,.6],.03);b.orb(.05,C.gl,.55,.86,.06+.86*neig,1,1,1,1.1)})}
 function tourBau(D){const x=-13.6,z=8.6,B=D.base;
  K.bench({x:x-.05,z:z-.95,face:0},D);K.bench({x:x-2.1,z:z+.1,face:Math.PI/2},D);
  // Tisch mit karierter Decke und Brotzeit
  B.box(1.9,.07,.95,C.wd,x,.66,z,0,HZH,.02);for(const u of[-.75,.75])for(const v of[-.35,.35])B.box(.09,.66,.09,C.wd2,x+u,0,z+v,0,HZ,.02);for(let i=0;i<8;i++)for(let j=0;j<6;j++)B.box(.17,.012,.17,(i+j)%2?C.wh:C.rd,x-.6+i*.17,.73,z-.42+j*.17,0,(i+j)%2?1:[.95,.9,.9]);
  const y=.742;B.box(.5,.04,.3,C.wd,x-.25,y,z+.12,.15,HZH,.02);B.orb(.15,C.wd,x-.3,y+.13,z+.12,1.35,.75,.9,[.95,.72,.45]);for(let i=0;i<3;i++)B.cylC(.09,.09,.025,C.wd,x-.02+i*.035,y+.1,z+.1,0,0,1.1,12,[1.25,1.1,.8]);B.cyl(.14,.14,.09,C.st,x+.28,y,z-.12,16,[1.25,1.05,.45]);B.cyl(.17,.17,.02,C.wh,x+.28,y,z-.12,16);B.cyl(.1,.13,.32,C.wh,x+.62,y,z+.1,14,[.7,.8,1]);B.g(new THREE.TorusGeometry(.08,.018,6,12),C.wh,x+.75,y+.17,z+.1,0,0,0,1,1,1,[.7,.8,1]);for(const[u,v]of[[-.62,-.2],[-.05,-.27],[.5,-.3],[-.72,.25]]){B.cyl(.055,.05,.13,C.wh,x+u,y,z+v,12,[1,.95,.85]);B.cyl(.045,.045,.01,C.wd2,x+u,y+.125,z+v,10,.7)}for(let i=0;i<4;i++)B.orb(.06,C.rd,x+.42+(i%2)*.12,y+.05+(i>2?.08:0),z+.3+(i>1?.08:0),1,1,1,[1,.95,.9]);
  rad(B,x+3.5,z-1,.5,[1.05,.35,.28]);rad(B,x+4.3,z-.35,.5,[.3,.6,.75]);rad(B,x+5.1,z+.3,.5,[1.05,.8,.3]);
  // Wegweiser der Tour
  B.box(.16,2.5,.16,C.wd2,x-5,0,z-1.4,0,HZ,.03);B.box(1.6,.36,.07,C.wd,x-4.55,2,z-1.3,.08,HZH,.03);B.box(1.3,.32,.07,C.wd,x-5.35,1.56,z-1.3,-.06,HZH,.03);B.cone(.16,.16,C.wd2,x-5,2.5,z-1.4);schild(D,'Pättkestour',1.45,.28,x-4.547,2.18,z-1.258,.08,{bg:'#a87a48',fg:'#3a2416',rand:0});schild(D,'Rast am Hof',1.16,.25,x-5.35,1.72,z-1.258,-.06,{bg:'#a87a48',fg:'#3a2416',rand:0});
  K.jahr(D,b=>K.kuebel(b,x-2.75,z-1.35,4));D.dirtC.push({x:x+.3,z:z+.3,r:3.6,amt:.45});K.blockR(D,x,z,9,4.5);
  const o={area:'hof'};const R1L={cell:7,skin:'#f0bf98',hat:['helmet','#3f8fd0'],hair:['sides','#3a2a1e'],top:['jacket','#e8c23a'],legs:'#3a3f4a',shoes:'#2c2826',face:{brow:'#3a2a1e'}},R2L={cell:8,skin:'#efbd96',hair:['bun','#cfcac2'],top:['coatTop','#8a5a9a'],skirt:['coat','#8a5a9a'],legs:'#4a4450',shoes:'#3a2a2a',face:{brow:'#8a8078'}};mensch('radler1',x-.56,z-.95,0,'sitzen',[],{...o,look:R1L});mensch('radler2',x+.5,z-.95,0,'sitzen',[],{...o,look:R2L});mensch('frau',x-2.1,z+.1,Math.PI/2,'sitzen',[],o);mensch('wanderer',x+3.3,z-2.3,.1,'lesen',[],o);mensch('aenne',x+1.65,z+.75,-1.75,'tragen',['basket'],o)}
 dazu('tour','hof',tourBau);for(const[k,x,z,w,d]of[['tour',-13,10.5,5.5,6],['trecker',11,-3.6,6,3.5]])dazu(k,'p_hof',D=>{D.plant.list=D.plant.list.filter(g=>{if(!g.boundingBox)g.computeBoundingBox();const q=g.boundingBox,u=(q.min.x+q.max.x)/2,v=(q.min.z+q.max.z)/2;return Math.abs(u-x)>w||Math.abs(v-z)>d});if(D.tuftPts)D.tuftPts=D.tuftPts.filter(p=>Math.abs(p.x-x)>w||Math.abs(p.z-z)>d)});

 /* ---------- Großlieferung: Trecker mit Anhänger und neun Kisten ---------- */
 function trecker(B,bl){for(const s of[-1,1]){B.cylC(.78,.78,.4,C.dk,-.55,.78,s*.8,Math.PI/2,0,0,28,.9);B.cylC(.5,.5,.42,C.rd,-.55,.78,s*.8,Math.PI/2,0,0,24,.9);B.cylC(.14,.14,.46,C.st,-.55,.78,s*.8,Math.PI/2,0,0,12);for(let k=0;k<14;k++){const a=k/14*6.283;B.boxC(.13,.1,.4,C.dk,-.55+Math.cos(a)*.79,.78+Math.sin(a)*.79,s*.8,0,s*.25,a,.75)}
    B.cylC(.42,.42,.24,C.dk,1.35,.42,s*.64,Math.PI/2,0,0,22,.9);B.cylC(.26,.26,.26,C.rd,1.35,.42,s*.64,Math.PI/2,0,0,18,.9);B.g(new THREE.CylinderGeometry(.95,.95,.52,16,1,true,-.2,1.9),C.sl,-.55,.78,s*.82,Math.PI/2,0,0,1,1,1,bl);B.boxC(1.2,.07,.54,C.sl,-.6,1.72,s*.82,0,0,0,bl,.03);B.cylC(.13,.13,.12,C.gl,1.55,1.2,s*.4,0,0,Math.PI/2,14)}
   B.cylC(.42,.42,1.9,C.sl,.65,.98,0,0,0,Math.PI/2,22,bl);B.cylC(.43,.43,.08,C.dk,1.6,.98,0,0,0,Math.PI/2,22,.8);for(let i=0;i<5;i++)B.boxC(.05,.62-Math.abs(i-2)*.1,.05,C.sn,1.66,.98,-.24+i*.12,0,0,0);B.box(1.2,.5,.8,C.sl,-.35,.5,0,0,bl,.08);B.cylC(.24,.24,.04,C.dk,-.2,1.75,0,0,0,.6,18);rohr(B,[.1,1.3,0],[-.2,1.75,0],.03,C.dk);B.boxC(.5,.1,.55,C.wd2,-1,1.25,0,0,0,0,1,.05);B.boxC(.08,.42,.55,C.wd2,-1.26,1.48,0,0,0,.15,1,.04);B.cyl(.055,.055,.95,C.dk,.95,1.35,.12,10,.8);B.cylC(.09,.09,.22,C.dk,.95,2.35,.12,0,0,.4,10,.8)}
 function kiste(B,x,y,z,w,h,d,art,n){const t=[1.05,.98,.88].map(v=>v*(.94+(n%3)*.05));B.sub(x,y,z,(n%3-1)*.025,b=>{b.box(w,.04,d,C.wd,0,.02,0,0,t);for(const s of[-1,1]){for(let i=0;i<3;i++){b.box(w,h*.28,.035,C.wd,0,.03+i*h*.335,s*(d/2-.02),0,t,.01);b.box(.035,h*.28,d-.06,C.wd,s*(w/2-.02),.03+i*h*.335,0,0,t,.01)}for(const u of[-1,1])b.box(.06,h+.03,.06,C.wd2,s*(w/2-.05),0,u*(d/2-.05),0,HZ)}
   const r=zuf(n+3),fuell=(q,p,tt,sy=1,m=5,k=4)=>{b.box(w-.08,h*.62,d-.08,C.dk,0,.04,0,0,.7);for(let i=0;i<m*k;i++)b.orb(q*(.92+r()*.16),p,-w/2+.13+(i%m)*(w-.26)/(m-1)+(r()-.5)*.03,h*.8+.05*Math.sin((i%m)/(m-1)*3.14)+r()*.03,-d/2+.13+Math.floor(i/m)*(d-.26)/(k-1)+(r()-.5)*.03,1,sy,1,tt,10)};
   if(art==='apfel'){fuell(.105,C.rd,[1.05,.95,.9])}else if(art==='kartoffel')fuell(.11,C.wh,[.62,.42,.22],.8);else if(art==='kohl'){b.box(w-.08,h*.4,d-.08,C.dk,0,.04,0,0,.7);for(let i=0;i<6;i++)b.orb(.165,C.lf,-.29+(i%3)*.29,h*.86,-.135+Math.floor(i/3)*.27,1,.9,1,[1.35,1.45,.95],14)}
   else if(art==='moehre'){b.box(w-.08,h*.55,d-.08,C.dk,0,.04,0,0,.7);for(let i=0;i<8;i++){const u=-w/2+.13+i*(w-.26)/7;b.orb(.062,C.wh,u,h*(.86+(i%2)*.1),.1,1,1,2.7,[1,.4,.06],10);for(let j=0;j<3;j++)b.boxC(.03,.02,.2,C.lf,u+(j-1)*.03,h*(.98+(i%2)*.1),-.13,.5,(j-1)*.4,0,[1,1.3,.7])}}
   else if(art==='milch'){for(let i=0;i<4;i++){const u=-.18+(i%2)*.36,v=-.15+(i>1?.3:0);b.cyl(.125,.14,.42,C.sn,u,.06,v,14,1.05);b.cyl(.08,.125,.1,C.sn,u,.48,v,14,1.05);b.cyl(.1,.1,.06,C.sn,u,.57,v,14,.9)}}
   else if(art==='brot'){b.box(w-.08,h*.55,d-.08,C.wh,0,.04,0,0,[1,.96,.86]);for(let i=0;i<4;i++){const u=-.17+(i%2)*.34,v=-.13+(i>1?.26:0);b.orb(.16,C.wd,u,h*.8,v,1.05,.65,.75,[.9,.62,.36],14);for(const q of[-.06,.03])b.boxC(.02,.015,.13,C.wh,u+q,h*.8+.1,v,0,.4,0,[1,.9,.7])}}})}
 function treckerBau(D){const x=9.6,z=-8.4,B=D.base;
  B.sub(x+4.4,0,z+.1,-.04,b=>trecker(b,K.TI.lanz));
  // Anhänger
  B.sub(x,0,z,0,b=>{const t=[.62,.9,.68];b.box(4.4,.12,2.3,C.wd,0,.82,0,0,HZH,.02);for(let i=0;i<11;i++)b.box(.38,.02,2.28,C.wd,-2+i*.4,.94,0,0,HZH.map(v=>v*(.9+(i%3)*.05)));for(const s of[-1,1]){b.box(4.4,.2,.1,C.gn,0,.7,s*1.12,0,t,.02);for(const u of[-2.1,-.7,.7,2.1])b.box(.09,s>0?.12:.42,.09,C.gn,u,.9,s*1.12,0,t,.02);if(s<0)b.box(4.4,.13,.05,C.gn,0,1.16,s*1.15,0,t,.02);for(const u of[-1.35,1.35]){b.cylC(.42,.42,.24,C.dk,u,.42,s*.95,Math.PI/2,0,0,24,.9);b.cylC(.25,.25,.26,C.rd,u,.42,s*.95,Math.PI/2,0,0,18,.9);b.cylC(.07,.07,.3,C.st,u,.42,s*.95,Math.PI/2,0,0,10)}}for(const u of[-1.35,1.35])b.box(.12,.12,1.9,C.sl,u,.38,0);for(const s of[-1,1])rohr(b,[2.1,.6,s*.6],[3.2,.62,0],.05,C.sl);b.cylC(.1,.1,.2,C.sl,3.25,.62,0,0,0,0,10);b.box(.05,.3,2.2,C.gn,-2.2,.94,0,0,t,.02);
   // hintere Reihe steht erhöht, damit man in alle Kisten sieht
   for(let j=0;j<2;j++)b.box(4.05,.24*(2-j),.72,C.wd2,0,.95,-.72+j*.72,0,[1.25,1.1,.95],.02);
   const A=['apfel','brot',null,'kohl','milch','kartoffel',null,'moehre',null];A.forEach((a,i)=>kiste(b,-1.35+(i%3)*1.35,.96+.24*(2-Math.floor(i/3)),-.72+Math.floor(i/3)*.72,1.02,.42,.66,a,i))});
  // Korb und Karre am Boden
  B.sub(x-1.1,0,z+3,.3,b=>kiste(b,0,0,0,.95,.42,.66,'apfel',4));K.blockR(D,x+1.5,z,9,3);D.aoR.push({x:x,z:z,w:4.6,d:2.4,amt:.6},{x:x+4.3,z:z,w:3.4,d:1.9,amt:.6});D.extraPaths.push({pts:[[x-4,z+.6],[x+8,z+.6]],w:4.6,amt:.95});
  mensch('jupp',x+6.6,z+1.9,-.5,'schauen',[],{area:'hof'});mensch('du',x-3.3,z+1.9,1.9,'tragen',['basket'],{area:'hof'})}
 if(hat('trecker')){for(const k in LAYOUT)if(Array.isArray(LAYOUT[k]))for(let i=LAYOUT[k].length-1;i>=0;i--){const q=LAYOUT[k][i];if(q&&(q.type==='bulldog'||q.type==='kisten'))LAYOUT[k].splice(i,1)}dazu('trecker','hof',treckerBau)}

 /* ---------- Neue Baustoffe auf dem Holztisch ---------- */
 function tischBau(D){const X=MX+1,Z=5,Y=.9;D.base.sub(X,0,Z,0,b=>{for(let i=0;i<5;i++)b.box(6.3,.1,.36,C.wd,0,Y-.1,-.74+i*.37,0,HZH.map(v=>v*(.9+(i*3%4)*.04)),.02);for(const u of[-2.9,2.9]){for(const v of[-.7,.7])b.box(.17,Y-.1,.17,C.wd2,u,0,v,0,HZ,.03);b.box(.1,.12,1.4,C.wd2,u,.3,0,0,HZ)}b.box(5.9,.14,.08,C.wd2,0,Y-.24,.72,0,HZ);b.box(5.8,.1,.12,C.wd2,0,.32,0,0,HZ);
   // Stein
   quader(b,-2.6,Y,0,.62,.36,.44,.12);quader(b,-2.55,Y+.36,-.02,.46,.27,.36,-.15,SAND);
   // Kohle in flacher Holzkiste
   b.box(.7,.05,.56,C.wd,-1.74,Y,0,-.05,HZH);for(const s of[-1,1]){b.box(.7,.15,.04,C.wd,-1.74,Y,s*.27,0,HZH);b.box(.04,.15,.56,C.wd,-1.74+s*.34,Y,0,0,HZH)}for(let i=0;i<22;i++){const e=i>11?1:0;b.blob(.105,C.wh,-1.98+(i%4)*.16+e*.03,Y+.14+e*.1+(i>18?.06:0),-.16+(Math.floor(i/4)%3)*.16,1.1,.85,1,[.13,.13,.145].map(v=>v*(.8+(i*7%5)*.12)),.32,i*3+1,1)}
   // Eisenbarren
   const barren=(u,y,v,ry)=>{const g=new THREE.CylinderGeometry(.15,.19,.62,4,1);g.rotateY(Math.PI/4);g.rotateX(Math.PI/2);const m=new THREE.BoxGeometry(.24,.15,.62),P=m.attributes.position;for(let i=0;i<P.count;i++)if(P.getY(i)>0){P.setX(i,P.getX(i)*.7);P.setZ(i,P.getZ(i)*.9)}m.computeVertexNormals();b.g(m,C.wh,u,y+.075,v,0,ry,0,1,1,1,[.36,.41,.5])};barren(-.98,Y,-.1,.85);barren(-.76,Y,.1,.78);barren(-.87,Y+.15,0,.95);
   // Nägel: Häufchen und Bündel auf Leinen
   b.box(.66,.015,.6,C.wh,0,Y,0,.1,[1,.93,.78]);const r=zuf(9);for(let i=0;i<46;i++){const a=r()*6.283,q=Math.sqrt(r())*.2,h=Y+.03+(1-q/.2)*.11*r(),w=r()*6.283,c=Math.cos(w)*.11,s=Math.sin(w)*.11,x=Math.cos(a)*q,z=Math.sin(a)*q-.03;rohr(b,[x-c,h,z-s],[x+c,h+.02,z+s],.0105,C.sn,[.85,.88,.95],5);b.cylC(.026,.026,.012,C.sn,x+c,h+.02,z+s,Math.PI/2,Math.PI/2-w,0,8,[.95,.98,1.05])}
   // Kupferblech: Tafel und Rolle
   const KU=[.92,.34,.13];b.box(.68,.022,.56,C.wh,.88,Y,.02,.06,KU);b.box(.6,.022,.5,C.wh,.9,Y+.022,.01,-.08,[1,.4,.17]);b.g(new THREE.CylinderGeometry(.14,.14,.52,26,1,true),C.wh,.86,Y+.19,-.06,0,.2,Math.PI/2,1,1,1,KU);b.g(new THREE.TorusGeometry(.135,.011,6,26),C.wh,.86+.256,Y+.19,-.112,0,Math.PI/2+.2,0,1,1,1,[1.1,.5,.24]);b.g(new THREE.TorusGeometry(.09,.011,6,22),C.wh,.86+.25,Y+.18,-.11,0,Math.PI/2+.2,0,1,1,1,[1.1,.5,.24]);b.cylC(.125,.125,.5,C.dk,.86,Y+.19,-.06,0,.2,Math.PI/2,20,[.9,.5,.4]);
   // Glas im Holzgestell
   for(const s of[-1,1])b.box(.07,.1,.5,C.wd2,1.78+s*.26,Y,-.02,0,HZ);for(const v of[-.17,-.02,.13]){for(const s of[-1,1])b.box(.05,.09,.03,C.wd2,1.78+s*.26,Y+.1,v+.035,0,HZ)}
   // Ziegel
   for(let i=0;i<9;i++)b.boxC(.34,.13,.19,C.br,2.5+(i%2)*.36-(i===8?-.18:0),Y+.067+Math.floor(i/4)*.137,-.1+(Math.floor(i/2)%2)*.21-(i===8?-.1:0),0,(i%3-1)*.03,0,[.85+(i*3%4)*.06,.95,.92],.015)});
  const gm=new THREE.MeshPhongMaterial({color:0xbfe9e4,transparent:true,opacity:.36,shininess:160,specular:0xffffff,side:THREE.DoubleSide,depthWrite:false}),gk=new THREE.MeshLambertMaterial({color:0x5fb8a4,transparent:true,opacity:.85});for(const[v,h]of[[-.17,.72],[-.02,.62],[.13,.5]]){const m=netz(D,new THREE.BoxGeometry(.6,h,.018),gm,X+1.78,Y+.1+h/2,Z+v);m.castShadow=false;for(const s of[-1,1])netz(D,new THREE.BoxGeometry(.012,h,.022),gk,X+1.78+s*.3,Y+.1+h/2,Z+v);netz(D,new THREE.BoxGeometry(.612,.012,.022),gk,X+1.78,Y+.1+h,Z+v)}
  ['Stein','Kohle','Eisen','Nägel','Kupfer','Glas','Ziegel'].forEach((t,i)=>schild(D,t,.7,.21,X+[-2.6,-1.74,-.89,0,.88,1.78,2.68][i],Y-.235,Z+.947,0,{rand:0}));D.base.box(6.1,.27,.05,C.wd2,X,Y-.37,Z+.915,0,HZ,.02);lore(D.base,X-5.2,Z-3.6,.5,ladung([.17,.17,.185],3));D.base.sub(X,0,0,0,b=>{haufen(b,6.6,Z-4.2,1.3,26,8);palette(b,3.9,Z-4.4,.2,10);haufen(b,-6.4,Z-5.6,1.1,20,18,[.15,.15,.165]);quader(b,-7.6,0,Z-1.6,.9,.55,.6,.3)});mensch('toenne',X+.45,Z-1.45,0,'schauen',[],{look:TOENNE})}
 dazu('tisch','mine',tischBau);

 return{an,Q,hat,gebiet:MINE?['mine']:[],hoehe,bau,pflanzen,takt,TEIL,dazu,MX,get K(){return K},hilf:{zuf,netz,schein,schild,glutM,wasserM,haufen,quader,palette,brocken,lore,ladung,schienen,huette,kran,SAND,SAND2,SANDH,EIS,ROST,HZ,HZH,sst,cl}}})();
