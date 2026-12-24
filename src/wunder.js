/* ===== WUNDER: Überraschungen im Geisterholz (nur im Testhof, bis Bastian es abnimmt) =====
   Vier Orte im Wald, an denen ab und zu etwas Besonderes passiert. Man erkennt es nur am Glitzern: Pilzring mit Glühwürmchen, Rehkitz, vergessene Kiste
   und einmalig das Herz in der Buche. Orte (Pilzkreis, Wurzelbaum, Buche) stehen immer da, forst.js macht den Platz frei. */
const WUNDER=(()=>{
 const an=()=>typeof GAME!=='undefined'&&!!GAME.admin,PI=Math.PI,TAU=PI*2,cl=(x,a,b)=>x<a?a:x>b?b:x,mix=(a,b,t)=>a+(b-a)*t,sst=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)},rr=(a,b)=>a+Math.random()*(b-a);
 // [x, z, Radius zum Freihalten, Sicht nach vorn, so weit weg bleibt die Figur stehen]
 const ORT={ring:[212.8,9.4,3,7,2.9],kiste:[228.2,2.6,3,8,2.6],herz:[213.4,-10.4,2.6,8,2]},KI=[1.35,1.7];
 let K=null,D=null,C=null,gebaut=false,GL=null,KIS=null,WU=null,LI=null,uhr=0,lauf=null,FL=[];
 const laut=(n,v)=>{if(typeof LIFE!=='undefined')LIFE.play(n,v)},warte=ms=>new Promise(r=>setTimeout(r,ms));

 /* ---------- FESTE ORTE ---------- */
 function bau(k,H){K=k;D=k.A.wald;C=k.C;const B=D.base,W=()=>K.SEA==='winter';
  for(const n in ORT){const[x,z,r,v]=ORT[n];H.platz(x,z,r,v,{ring:4.2,kiste:5.2,herz:4.6}[n])}
  // Pilzkreis: niemand weiß, warum die Pilze hier im Kreis wachsen
  {const[x,z]=ORT.ring;H.fest(x,z,2.15);H.ao(x,z,2.6,.3);K.jahr(D,b=>{for(let i=0;i<19;i++){const a=i/19*TAU+.09*Math.sin(i*7),q=1.8+.13*Math.sin(i*3.1),X=x+Math.cos(a)*q,Z=z+Math.sin(a)*q*.92;if(W()){if(i%2)H.schwaemmchen(b,X,0,Z,3,.09,i);continue}
     if(i%4===1)H.steinpilz(b,X,Z,1.02+.3*Math.sin(i*5),i);else H.fliegenpilz(b,X,Z,1.12+.34*Math.sin(i*4.3),i,i%5===2);if(i%3===0)H.fliegenpilz(b,x+Math.cos(a+.13)*(q+.3),z+Math.sin(a+.13)*(q+.27),.62+.14*Math.sin(i),i+3,1)}H.moos(b,x,-.03,z,1.05,4)})}
  // Wurzelbaum: zwischen seinen Wurzeln liegt manchmal etwas
  {const[x,z]=ORT.kiste,t=[1.16,1.34,1.5];H.fest(x,z-.1,1.45);H.ao(x,z,3,.55);H.erde(x+.3,z+1.2,2.6,.6);K.jahr(D,b=>b.sub(x,0,z,0,b=>{H.rohr(b,[[0,-.2,0],[.06,1.1,0],[.02,2.4,-.05],[-.12,3.9,-.25],[.05,5,-.6]],[1.15,.98,.86,.7,.4],t,20,.05,2);
    for(const[a,l,h]of[[1.2,2.35,.85],[2.35,2.5,.8],[.1,2.7,.85],[3.5,2.1,.7],[5.2,1.9,.6]]){const c=Math.cos(a),n=Math.sin(a);K.ast(b,[[c*.6,h+.8,n*.6],[c*1.15,h+.34,n*1.15],[c*l*.75,h*.5,n*l*.75],[c*l,-.12,n*l]],.32,.12,C.wd2,t,9)}
    H.rohr(b,[[-.1,3.2,-.1],[-1,3.9,-.4],[-1.9,4.9,-.7]],[.42,.28,.05],t,10,.04,1);H.rohr(b,[[.1,3.3,-.1],[1.1,4.1,-.5],[2,5,-.8]],[.42,.28,.05],t,10,.04,3);H.moos(b,-.75,.62,.85,.34,2);H.moos(b,.9,.02,2.2,.4,5);H.konsole(b,-.62,1.55,.72,-.7,.85);if(!W()){H.steinpilz(b,-1.75,1.75,.8,1);H.steinpilz(b,-2,1.95,.55,3)}}));
   krone(x,z,[[0,3.5,-.3,1.35,.62,.8],[-2,3.1,-.5,.95,.62,2],[2.1,3.2,-.6,1,.62,4]])}
  // Buche: glatte, silbergraue Rinde, in die jemand vor langer Zeit etwas geritzt hat
  {const[x,z]=ORT.herz,t=[.66,.65,.6];H.fest(x,z,.95);H.ao(x,z,2.2,.5);H.erde(x,z+.4,2.2,.5);K.jahr(D,b=>b.sub(x,0,z,0,b=>{const s=W()?1.08:1,q=t.map(v=>v*s);K.ast(b,[[0,-.1,0],[0,1.6,0],[.06,3.4,0],[-.05,5.2,-.2]],.74,.42,C.wh,q,26);for(let i=0;i<8;i++){const a=i*.785+.35,c=Math.cos(a),n=Math.sin(a),l=1.05+(i*5%3)*.2;K.ast(b,[[c*.4,.8,n*.4],[c*.72,.32,n*.72],[c*l,.08,n*l],[c*(l+.5),-.12,n*(l+.5)]],.25,.08,C.wh,q,9)}
     K.ast(b,[[.2,3.3,0],[1.2,4.3,.05],[2.1,5,-.2]],.26,.09,C.wh,q,10);K.ast(b,[[-.2,3.6,0],[-1.2,4.6,-.2],[-2.1,5.2,-.4]],.24,.09,C.wh,q,10);for(const[y,w]of[[1.05,.3],[3,.34]])K.ast(b,[[-w,y,.66],[0,y+.05,.75],[w,y,.66]],.022,.022,C.wh,[.4,.38,.34],5);if(!W()){H.steinpilz(b,-1.1,1.25,.62,2);H.steinpilz(b,-1.32,1.36,.42,5)}}));
   krone(x,z,[[0,3.6,-.3,1.3,.62,.3],[-2,3.2,-.5,.95,.62,3],[2.1,3.2,-.5,.95,.62,5]]);herzBild(x,z)}
  gebaut=true}
 const krone=(x,z,L)=>(D.packBeere||(D.packBeere=[])).push(...L.map(([a,y,b,q,sy,ry])=>({x:x+a,y,z:z+b,s:q,sy,ry,k:'krone',fix:1})));
 // Herz mit H + Ä, in die Rinde geschnitten: dunkler Rand, helles Holz
 function herzBild(x,z){const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d');g.lineJoin=g.lineCap='round';const h=()=>{g.beginPath();g.moveTo(256,452);g.bezierCurveTo(60,320,20,190,90,112);g.bezierCurveTo(150,50,236,84,256,158);g.bezierCurveTo(276,84,362,50,422,112);g.bezierCurveTo(492,190,452,320,256,452)};
  for(const[w,f,o]of[[36,'#4b3a2c',0],[19,'#dfc190',3]]){g.strokeStyle=g.fillStyle=f;g.lineWidth=w;g.save();g.translate(o,o);h();g.stroke();g.restore();g.font='900 124px Nunito, sans-serif';g.textAlign='center';g.textBaseline='middle';g.lineWidth=w*.55;g.save();g.translate(o*.7,o*.7);g.strokeText('H + Ä',256,234);g.fillText('H + Ä',256,234);g.restore()}
  const T=new THREE.CanvasTexture(c);T.colorSpace=THREE.SRGBColorSpace;T.anisotropy=8;const m=new THREE.Mesh(new THREE.CylinderGeometry(.735,.755,1.12,20,1,true,-.8,1.6),new THREE.MeshLambertMaterial({map:T,transparent:true,alphaTest:.3}));m.position.set(x,1.95,z);m.receiveShadow=true;D.grp.add(m)}

 /* ---------- BEWEGLICHE TEILE ---------- */
 const punktBild=(r,g2)=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');g2(g);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t};
 const wolke=(n,map,add,re=30)=>{const m=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map,transparent:true,depthWrite:false,fog:false,blending:add?THREE.AdditiveBlending:THREE.NormalBlending}),n);m.frustumCulled=false;m.renderOrder=re;m.raycast=()=>{};m.count=0;D.grp.add(m);return m};
 function teile(){GL=wolke(26,punktBild(1,g=>{g.translate(32,32);g.fillStyle='#fffbe0';g.shadowColor='#ffd75a';g.shadowBlur=10;g.beginPath();for(let i=0;i<8;i++){const a=i*PI/4,r=i%2?5:27;g[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}g.closePath();g.fill()}),false,32);
  WU=wolke(46,punktBild(1,g=>{const q=g.createRadialGradient(32,32,1,32,32,31);q.addColorStop(0,'rgba(255,255,225,1)');q.addColorStop(.16,'rgba(246,255,140,1)');q.addColorStop(.34,'rgba(190,240,70,.55)');q.addColorStop(1,'rgba(150,230,40,0)');g.fillStyle=q;g.fillRect(0,0,64,64)}),false,31);
  LI=new THREE.PointLight(0xd6ff6a,0,8,1.3);LI.position.set(ORT.ring[0],1.3,ORT.ring[1]);
  // Kiste mit Deckel zum Aufklappen
  const M=K.W.mats.base,G=new THREE.Group(),de=new THREE.Group(),E=[1.25,1.02,.5],b=new K.Bd(),d=new K.Bd(),i=new K.Bd();b.box(1.2,.6,.78,C.wd2,0,.02,0,0,[1.55,1.4,1.2],.05);for(const y of[.2,.42])b.box(1.215,.018,.795,C.wd2,0,y,0,0,[.8,.72,.6]);for(const u of[-.5,.5])b.box(.1,.64,.83,C.st,u,.01,0,0,E,.02);b.box(1.24,.07,.82,C.st,0,.55,0,0,E,.02);b.box(1.24,.06,.82,C.st,0,.02,0,0,E,.02);for(const s of[-1,1])b.g(new THREE.TorusGeometry(.09,.02,6,14),C.st,s*.63,.34,0,0,PI/2,0,1,1,1,E);
  d.g(new THREE.CylinderGeometry(.4,.4,1.2,18,1,false,0,PI),C.wd2,0,0,.4,0,0,PI/2,1,1,1,[1.55,1.4,1.2]);for(const u of[-.5,.5])d.g(new THREE.CylinderGeometry(.425,.425,.1,18,1,false,0,PI),C.st,u,0,.4,0,0,PI/2,1,1,1,E);d.box(.2,.24,.07,C.st,0,-.13,.8,0,E,.02);d.box(.05,.09,.02,C.dk,0,-.06,.84,0,.45);
  i.box(1.06,.04,.64,C.dk,0,.5,0,0,.5);for(let n=0;n<12;n++){const a=n*2.4,q=.09*Math.sqrt(n);i.g(new THREE.CylinderGeometry(.075,.075,.022,14),C.st,-.12+Math.cos(a)*q*1.3,.56+.02*(n%3),Math.sin(a)*q*.8,.5*Math.sin(n*2),n,.5*Math.cos(n*3),1,1,1,[1.5,1.2,.4])}i.cylC(.075,.075,.42,C.wh,.32,.6,.02,.2,.5,PI/2,12,[1.05,.95,.74]);i.cylC(.08,.08,.05,C.rd,.32,.6,.02,.2,.5,PI/2,12,1);
  const m1=new THREE.Mesh(b.geo(),M),m2=new THREE.Mesh(d.geo(),M),m3=new THREE.Mesh(i.geo(),M);de.position.set(0,.6,-.4);de.add(m2);G.add(m1,m3,de);for(const m of[m1,m2,m3]){m.castShadow=m.receiveShadow=true;m.raycast=()=>{}}G.position.set(ORT.kiste[0]+KI[0],0,ORT.kiste[1]+KI[1]);G.rotation.y=-.2;G.visible=false;D.grp.add(G);KIS={G,de,auf:0,s:1};
  // Trefferflächen; das Kitz und die Rehe haben ihre eigene in forst.js
  const flaeche=(id,x,y,z,w,h,d)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d));m.material.visible=false;m.position.set(x,y,z);D.grp.add(m);K.W.addPickable(m,'wu:'+id);return m};flaeche('ring',ORT.ring[0],.35,ORT.ring[1],4,.7,3.7);KIS.t=flaeche('kiste',ORT.kiste[0]+KI[0],.55,ORT.kiste[1]+KI[1],1.5,1.2,1.2);flaeche('herz',ORT.herz[0],1.8,ORT.herz[1],1.7,3.4,1.6)}

 /* ---------- ABLAUF ----------
    Es ist höchstens eine Überraschung gleichzeitig da, dazu das Herz, bis es gefunden ist. Nach dem Finden dauert es bis zur nächsten 20 bis 30 echte Minuten, also etwa einen Spieltag. */
 const st=()=>GAME.wunder(),R={art:null};
 // Das Rehkitz gibt es nur ein einziges Mal (s.kitz), danach sind alle Tiere im Wald für immer zutraulicher (FORST: BODEN)
 const FOLGE=['ring','kiste','kitz'];
 function takt(){const s=st();if(!s||lauf)return;const n=Date.now(),w=K.SEA==='winter';if(s.art&&s.art!==R.art){R.art=s.art;if(s.art==='kiste'){KIS.auf=0;KIS.s=1}}
  if(w&&s.art==='ring')s.art=null;if(s.kitz&&s.art==='kitz')s.art=null;if(!s.art&&n>(s.zeit||0)){let i=(s.nr||0)%3;while(FOLGE[i]==='ring'&&w||FOLGE[i]==='kitz'&&s.kitz)i=(i+1)%3;s.art=FOLGE[i];s.nr=i+1;GAME.wunderNeu()}}
 // Knöpfe im Testhof
 function zeig(a){const s=st();if(a==='herz')s.herz=0;else{if(a==='kitz')s.kitz=0;s.art=a;R.art=null}GAME.wunderNeu();return a==='kitz'?[tier('kitz').x,tier('kitz').z]:ORT[a]}
 const tier=n=>FORST._dbg.TI[n];
 const _m=new THREE.Matrix4(),_p=new THREE.Vector3(),_s=new THREE.Vector3(),_q=new THREE.Quaternion(),_z=new THREE.Vector3(0,0,1);
 // Wo glitzert es gerade?
 function stelle(){const s=st(),L=[];if(!s||!GL)return L;if(!s.herz)L.push([ORT.herz[0],1.95,ORT.herz[1]+.85,.62,.5,.15]);if(s.art==='ring')L.push([ORT.ring[0],.55,ORT.ring[1],1.9,.35,1.7]);if(s.art==='kiste'&&KIS.auf<.1)L.push([KIS.G.position.x,.85,KIS.G.position.z+.2,.7,.4,.45]);if(s.art==='kitz'&&tier('kitz')&&!lauf){const T=tier('kitz');L.push([T.x,.75*T.s,T.z,.5,.45,.5])}return L}
 function update(dt){if(!gebaut||!an())return;if(!GL){if(!K.W||!K.W.addPickable||!FORST._dbg.TI.kitz)return;teile()}uhr+=dt;const da=(K.W.area||'hof')==='wald',s=st();if(!s)return;takt();if(da&&!s.ges.wald&&CHARS.avatarPos().area==='wald'&&!(typeof UI.busy==='function'&&UI.busy()))GAME.wunderSagt('wald');
  const L=da?stelle():[],cam=K.W.camera.quaternion;let n=0;for(const[x,y,z,a,b,c]of L)for(let i=0;i<8&&n<26;i++){const t=(uhr*.62+i*.377)%1,k=Math.sin(t*PI),e=Math.floor(uhr*.62+i*.377)*12.9+i*78.2,u=Math.sin(e)*43758.5%1,v=Math.sin(e*1.7)*23421.6%1,w=Math.sin(e*2.3)*9741.3%1;_q.setFromAxisAngle(_z,uhr*.5+i).premultiply(cam);const g=(.13+.12*((i*5%8)/8))*k;GL.setMatrixAt(n++,_m.compose(_p.set(x+u*a,y+v*b+t*.18,z+w*c),_q,_s.set(g,g,g)))}
  GL.count=n;GL.visible=n>0;if(n)GL.instanceMatrix.needsUpdate=true;
  KIS.G.visible=s.art==='kiste'||KIS.s<1&&KIS.s>.02||!!(lauf&&lauf.art==='kiste');KIS.t.position.y=KIS.G.visible?.55:-20;KIS.t.updateMatrixWorld();KIS.G.scale.setScalar(KIS.s);KIS.de.rotation.x=-1.85*KIS.auf;
  // Glühwürmchen: ruhig über dem Ring, solange er wartet; beim Antippen steigen sie im Kreis auf
  let w=0;const A=s.art==='ring'||lauf&&lauf.art==='ring';if(da&&A){const T=lauf&&lauf.art==='ring'?lauf.t:0,auf=sst(.2,2.4,T),aus=1-sst(3.6,4.9,T),nacht=K.ENV.night;for(let i=0;i<46;i++){if(!T&&i>17+16*nacht)break;const a=i*2.399+uhr*(.25+.1*(i%3))+auf*T*1.7,r=mix(.5+1.9*Math.sqrt((i*7%23)/23),1.1+.5*Math.sin(i),auf),y=.45+.55*Math.sin(uhr*.8+i*1.7)*.5+.5*((i*5)%7)/7+auf*(.25+(i%12)*.27),g=(.15+.05*(i%3))*(.55+.45*Math.sin(uhr*2.6+i*2.1))*(1+.9*auf)*aus*(.8+.5*nacht);
    WU.setMatrixAt(w++,_m.compose(_p.set(ORT.ring[0]+Math.cos(a)*r,y,ORT.ring[1]+Math.sin(a)*r*.9),cam,_s.set(g,g,g)))}}
  WU.count=w;WU.visible=w>0;if(w)WU.instanceMatrix.needsUpdate=true;if(lauf)lauf.t+=dt}
 const ort=()=>{const p=CHARS.avatarPos();return p.area==='wald'?[p.x,p.z]:[999,999]};
 const frei=(x,z,u,v)=>{for(let i=1;i<9;i++)if(K.W.isBlocked('wald',mix(x,u,i/9),mix(z,v,i/9)))return false;return true};
 const hin=async(x,z,d,sicht)=>{const a=ort(),L=[];for(let i=0;i<16;i++){const w=i*TAU/16;L.push([x+Math.sin(w)*d,z+Math.cos(w)*d])}L.sort((p,q)=>Math.hypot(p[0]-a[0],p[1]-a[1])-Math.hypot(q[0]-a[0],q[1]-a[1]));L.sort((p,q)=>(p[1]<z)-(q[1]<z));for(const p of L)if(!K.W.isBlocked('wald',p[0],p[1])&&(!sicht||frei(x,z,p[0],p[1]))){await CHARS.avatarGo('wald',p[0],p[1]);const n=ort();if(Math.hypot(n[0]-p[0],n[1]-p[1])<1.2)return true}return false};
 async function tipp(id){const a=id.slice(3),s=st();if(!an()||!s||lauf||(GAME.queue||[]).length||CHARS.beschaeftigt())return;const o=ORT[a];
  if(a==='herz'){if(s.herz){GAME.wunderHerzen(o[0],2.6,o[1]+.9);laut('pop');return}if(!await start('herz',o))return;await CHARS.avatarDo('schauen',1.6,{yaw:blick(o[0],o[1])});GAME.wunderHerzen(o[0],2.6,o[1]+.9);GAME.wunderFund('herz',[o[0],2.4,o[1]+.9]);lauf=null;return}
  if(a!==s.art)return;
  if(a==='ring'){if(!await start('ring',o))return;lauf.t=.01;laut('stern');CHARS.avatarDo('schauen',3.4,{yaw:blick(o[0],o[1])});await warte(2300);GAME.wunderFund('ring',[o[0],1.4,o[1]]);await warte(2700);lauf=null}
  else if(a==='kiste'){const x=KIS.G.position.x,z=KIS.G.position.z;if(!await start('kiste',[x,z,0,0,1.5]))return;CHARS.avatarDo('schauen',4,{yaw:blick(x,z)});await warte(500);laut('tuer');await fahr(.7,u=>{KIS.auf=u<.75?1.12*sst(0,.75,u):1.12-.12*sst(.75,1,u)});CHARS.staub(x,z,.4,8,'holz',.7);laut('stern');GAME.wunderFund('kiste',[x,1.3,z]);await warte(3600);await fahr(.8,u=>{KIS.s=1-u});KIS.s=0;lauf=null}}
 const blick=(x,z)=>{const a=ort();return Math.atan2(x-a[0],z-a[1])};
 async function start(art,o){lauf={art,t:0};if(!await hin(o[0],o[1],o[4])){lauf=null;return false}return true}
 const fahr=(sek,f)=>new Promise(r=>{let t0=0;const g=n=>{if(!t0)t0=n;const u=Math.min(1,(n-t0)/1000/sek);f(u);u<1?requestAnimationFrame(g):r()};requestAnimationFrame(g)});
 // Rehkitz: Tippt man es an, bleibt die Figur ganz still stehen. Es kommt neugierig näher, schnuppert und springt zurück zur Ricke
 async function kitz(){const s=st(),T=tier('kitz');if(!an()||!s||s.art!=='kitz'||lauf||!T||(GAME.queue||[]).length||CHARS.beschaeftigt())return false;const a=ort();if(Math.hypot(a[0]-T.x,a[1]-T.z)>7.5||!frei(T.x,T.z,a[0],a[1])){lauf={art:'kitz',t:0};T.zahm=1;T.st='schau';T.t=0;T.dau=99;await hin(T.x,T.z,5,1)}else lauf={art:'kitz',t:0};
  T.zahm=1;const p=ort(),w=Math.atan2(T.x-p[0],T.z-p[1]);CHARS.avatarDo('schauen',9,{yaw:w});T.st='schau';T.t=0;T.dau=99;await warte(900);
  for(const d of[2.9,1.35]){T.tx=p[0]+Math.sin(w)*d;T.tz=p[1]+Math.cos(w)*d;T.fr=T.nach=null;T.st='geh';T.t=0;for(let i=0;i<60&&T.st==='geh';i++)await warte(100);T.st='schau';T.t=0;T.dau=99;await warte(d>2?700:500)}
  GAME.wunderHerzen(T.x,1.2,T.z);laut('pop');await warte(900);GAME.wunderFund('kitz',[T.x,1.3,T.z]);await warte(1500);const M=tier('reh');T.zahm=0;if(M){T.tx=M.x+.9;T.tz=M.z+.7;T.hz=M.hz;T.st='flieh';T.t=0}lauf=null;return true}
 return{an,bau,update,tipp,kitz,zeig,_dbg:{ORT,get lauf(){return lauf},get KIS(){return KIS},st}}})();
