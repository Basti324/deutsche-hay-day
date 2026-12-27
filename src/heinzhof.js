/* HEINZ’ HOF im Film „Heinz kommt“ (Bastian, 26.12.2026: „dieser ist ja auch bei der einführung einmal kurz zu sehen, lies dir dafür einmal vorher die infos aus dem bericht durch“).
   So wie im Bericht besprochen: dieselben Gebäude wie bei dir, nur weiter. Der Kotten ist eine Stufe voraus, dazu Scheune, Backhaus, Hühner, Weizen, Apfelbäume und eine Ecke, an der er immer baut.
   Eine eigene kleine Bühne auf der Wiese weit hinter der Straße, sie steht nur während des Films. Westen (−x) zeigt zu deinem Hof. Der Ursprung liegt gleich neben dem Hofplatz */
const HEINZHOF=(()=>{const PI=Math.PI,TAU=PI*2,ORT=[0,112];let E=null;const{huehner,falter,baeume,rauch,zf}=EMPFANG.teile;
 // [Art, x, z, Drehung, {Stufe …}]: Vorderseiten schauen nach Westen zum Hofplatz
 const LISTE=[['haus',13.5,-9.5,-PI/2+.22,{s:2}],['lager',17.5,9.5,-PI/2-.3,{s:3}],['ofen',3.9,-14.4,.12,{s:1}],['huehner',3.4,11.4,PI,{s:2,w:6,d:5,key:'huehner'}],
  ['deko',8.2,-5.2,-1.3,{key:'d_bank'}],['deko',8.6,-3.2,.2,{key:'d_kuebel'}],['deko',7.2,-8.2,.4,{key:'d_lavendel'}],['deko',12.0,3.2,-.9,{key:'d_heu'}],['deko',13.2,4.6,-.4,{key:'d_heu'}],['deko',10.6,.8,-1.2,{key:'d_geraet'}],['deko',3.6,-7.6,.2,{key:'d_laterne'}],
  ...[-7.4,-10.6].map(z=>['deko',-3.6,z,PI/2,{key:'d_zaun',w:3.2,d:1}]),...[4.6,7.8,11].map(z=>['deko',-3.6,z,PI/2,{key:'d_zaun',w:3.2,d:1}])];
 const BAUM=[[1.8,14.6,.6,1.3,0],[9.5,16.5,2,1.2,1],[20.5,-1.5,1.1,1.5,0],[-1.6,-14.6,.3,1.2,1],[24,16,2.4,1.5,1],[25,-15,.8,1.45,0]];
 // Sandiger Hofplatz und der Weg nach Westen zum Nachbarn
 const WEG=[[-30,-6.5,1.7],[-14,-4.6,1.7],[-6,-3.2,1.8],[1,-3.4,2.3],[7,-4.2,2.6],[9.5,-6.5,2.2]],PLATZ=[[5,-4,5.4,3.6,.1],[10,-10.5,3.2,5,.2],[10.5,2.5,4.4,4.6,-.3],[13.2,8.6,2,4.4,.3],[5.6,-11.3,4.6,1.7,.12]];
 const ab=(x,z)=>{let m=99;for(let i=0;i<WEG.length-1;i++){const[a,b,r]=WEG[i],[c,d]=WEG[i+1],u=Math.max(0,Math.min(1,((x-a)*(c-a)+(z-b)*(d-b))/((c-a)**2+(d-b)**2)));m=Math.min(m,Math.hypot(x-a-(c-a)*u,z-b-(d-b)*u)-r)}for(const[a,b,p,q]of PLATZ)m=Math.min(m,(Math.hypot((x-a)/p,(z-b)/q)-1)*Math.min(p,q));return m};
 /* Boden in zwei Bildern (Bastian, 27.12.2026: „Heinz Hof sieht sehr unscharf aus“): der Hofplatz mit 64 Punkten je Meter, der Weg dahinter gröber. Dazu Sandkorn, Radspuren, ausgefranster Rand und echte Kieselsteine */
 let KORN=null;const korn=()=>{if(KORN)return KORN;const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d'),I=g.createImageData(256,256);for(let i=0;i<65536;i++){const v=zf(i*.73),h=v>.5;I.data[i*4]=h?255:110;I.data[i*4+1]=h?238:74;I.data[i*4+2]=h?200:38;I.data[i*4+3]=Math.pow(Math.abs(v-.5)*2,3)*74}g.putImageData(I,0,0);return KORN=c};
 function boden1(N,mx,mz,W){const c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d'),S=N/W,P=(x,z)=>[(x-mx+W/2)*S,(z-mz+W/2)*S],drin=(x,z,r=1)=>Math.abs(x-mx)<W/2+r&&Math.abs(z-mz)<W/2+r;g.lineCap=g.lineJoin='round';
  const fleck=(x,z,a,b,r,f)=>{if(!drin(x,z,a))return;g.fillStyle=f;g.beginPath();g.ellipse(...P(x,z),a*S,b*S,r,0,TAU);g.fill()};
  for(const[k,f]of[[.75,'rgba(190,156,98,.2)'],[.4,'rgba(204,168,108,.42)'],[.12,'rgba(214,180,120,.8)'],[-.12,'#dcb980']]){g.strokeStyle=g.fillStyle=f;for(let i=0;i<WEG.length-1;i++){g.lineWidth=(WEG[i][2]*2+k*2)*S;g.beginPath();g.moveTo(...P(WEG[i][0],WEG[i][1]));g.lineTo(...P(WEG[i+1][0],WEG[i+1][1]));g.stroke()}for(const[x,z,a,b,r]of PLATZ){g.beginPath();g.ellipse(...P(x,z),(a+k)*S,(b+k)*S,r,0,TAU);g.fill()}}
  // Rand: kleine Sandzungen greifen ins Gras, damit er nicht wie mit dem Lineal gezogen ist
  for(let i=0;i<5200;i++){const x=mx+(zf(i*1.9+3)-.5)*W,z=mz+(zf(i*2.7+8)-.5)*W,w=ab(x,z);if(w<-.25||w>.5)continue;fleck(x,z,.1+zf(i+.3)*.22,.07+zf(i+.7)*.15,i,w>.2?'rgba(214,180,120,.55)':'#dcb980')}
  g.globalCompositeOperation='source-atop';
  // festgetretene Mitte heller, zum Rand hin dunkler, zwei Radspuren
  for(let i=0;i<900;i++){const x=mx+(zf(i*3.3+1)-.5)*W,z=mz+(zf(i*4.1+2)-.5)*W,w=ab(x,z);if(w>.4)continue;fleck(x,z,.5+zf(i+.2)*.9,.35+zf(i+.6)*.6,i,w<-1.1?'rgba(238,208,150,.13)':'rgba(166,122,70,.12)')}
  for(const q of[-.62,.62])for(const[lw,f]of[[.34,'rgba(150,108,62,.2)'],[.2,'rgba(140,98,54,.2)']]){g.strokeStyle=f;g.lineWidth=lw*S;g.beginPath();WEG.slice(0,-1).forEach(([x,z],i)=>g[i?'lineTo':'moveTo'](...P(x,z+q)));g.stroke()}
  g.fillStyle=g.createPattern(korn(),'repeat');g.fillRect(0,0,N,N);
  for(let i=0;i<Math.round(W*W*5);i++){const x=mx+(zf(i)-.5)*W,z=mz+(zf(i+.5)-.5)*W,a=.018+zf(i+.2)*.035;fleck(x+.012,z+.014,a,a*.8,i,'rgba(110,76,42,.4)');fleck(x,z,a,a*.75,i,i%3?'rgba(178,140,94,.9)':'rgba(246,230,196,.9)')}
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=16;const m=new THREE.Mesh(new THREE.PlaneGeometry(W,W).rotateX(-PI/2),new THREE.MeshLambertMaterial({map:t,transparent:true,depthWrite:false}));m.position.set(mx,.03,mz);m.receiveShadow=true;m.renderOrder=1;return m}
 // Kiesel, vor allem am Rand vom Weg
 function kiesel(){const n=150,m=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.1,1),new THREE.MeshLambertMaterial({color:'#fff'}),n),M=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),p=new THREE.Vector3(),s=new THREE.Vector3(),c=new THREE.Color();let k=0;for(let i=0;i<4000&&k<n;i++){const x=zf(i*2.1+5)*34-15,z=zf(i*1.7+4)*26-14,w=ab(x,z);if(w>.45||w<-.5&&zf(i+.9)>.12||FREI.some(f=>Math.hypot(x-f[0],z-f[1])<f[2]-.6))continue;const g=.35+zf(i+.4)*.75;m.setMatrixAt(k,M.compose(p.set(x,.02,z),q.setFromEuler(e.set(0,i,0)),s.set(g*1.2,g*.6,g)));m.setColorAt(k++,c.set(['#a49c90','#8f877d','#c2b6a2','#b39a7c'][i%4]))}m.count=k;m.castShadow=m.receiveShadow=true;m.frustumCulled=false;return m}
 const boden=()=>{const G=new THREE.Group();G.add(boden1(2048,3,-1.5,32),boden1(768,-29,-1.5,32),kiesel());return G};
 const FREI=[[13.5,-9.5,5.6],[17.5,9.5,6],[3.9,-14.4,2.7],[3.4,11.4,4.2]];
 function pflanzen(){const F={gras:[],halm:[],weizen:[],mohn:[],margerite:[],kornblume:[],butter:[],sonne:[]},frei=(x,z,r=0)=>FREI.some(f=>Math.hypot(x-f[0],z-f[1])<f[2]+r);
  for(let i=0;i<6400;i++){const x=zf(i*1.7)*52-20,z=zf(i*2.3+9)*46-23,w=ab(x,z);if(w<.35||frei(x,z))continue;const n=.5+.5*Math.sin(x*.55+z*.3)*Math.cos(z*.7-x*.2);if(zf(i+.3)>.25+n*.6)continue;const nah=Math.hypot(x+3,z+2)<5;F[!nah&&zf(i+.8)<.1?'halm':'gras'].push([x,z,zf(i+.6)*TAU,.42+zf(i+.4)*(nah?.18:.5)])}
  const A=['mohn','margerite','kornblume','butter','margerite'];for(let i=0;i<620;i++){const x=zf(i*3.1+2)*44-14,z=zf(i*1.3+5)*40-20,w=ab(x,z);if(w<.5||w>7||frei(x,z,.4)||Math.hypot(x+3,z+2)<3.2)continue;if(Math.sin(x*.8+1)*Math.cos(z*.9)<-.05+.5*zf(i))continue;F[A[Math.floor((x*.35+z*.22+50+zf(i+.2)*1.4)%5)]].push([x,z,zf(i+.1)*TAU,.75+zf(i+.9)*.4])}
  for(let i=0;i<26;i++)for(let k=0;k<26;k++){const x=22+i*.58,z=-7+k*.6+(i%2)*.3;if(!frei(x,z,.6)&&Math.hypot(x-20.5,z+1.5)>1.6)F.weizen.push([x+zf(i*k)*.15,z+zf(i+k)*.15,zf(i*7+k)*TAU,.95+zf(i+k*3)*.2])}
  for(const[x,z,k]of[[8.9,-6.9,1.05],[7.2,-14.2,1.15],[7.6,-13.6,.95],[13,14.4,1.2],[12.4,14.9,1]])F.sonne.push([x,z,-PI/2+zf(x)*.6,k]);return F}
 // Die Ecke, an der er immer baut: ein angefangener Unterstand, Bretterstapel und Sägebock
 function baustelle(G){const W=FILM.werk(),{M,box,cyl}=W,ho=W.tx('hhbau',256,64,FILM.holzBild('#d79a55','#8a5426',2)),X=(x,z)=>[x+9.6,z+4.6];const p=(x,z,h)=>{const[a,b]=X(x,z);box(.16,h,.16,ho,a,h/2,b,.02)};
  for(const x of[-1.1,1.1])for(const z of[-.9,.9])p(x,z,z<0?2.5:2.1);const q=(w,d,x,y,z,rx=0)=>{const[a,b]=X(x,z);box(w,.14,d,ho,a,y,b,.02,rx)};q(2.5,.14,0,2.56,-.9);q(2.5,.14,0,2.16,.9);for(const x of[-.95,0,.95])q(.12,2.5,x,2.46,0,.21);
  for(let i=0;i<4;i++)q(2.4,.26,0,2.62-.058*i,-1.02+.28*i,.21);
  {const[a,b]=X(2.6,.4);for(let i=0;i<3;i++)for(let k=0;k<3-i;k++)box(.24,.09,2.2,ho,a-.3+k*.3+i*.14,.09+i*.1,b,.01,0,.04*((i+k)%3-1))}W.fertig(G);return{weg(){W.weg()}}}
 function an(){if(E)return E;const G=new THREE.Group();G.position.set(ORT[0],0,ORT[1]);E={G,t:0,L:[]};
  const S=WORLD.schaustuecke(LISTE,pflanzen());G.add(S.G);E.L.push(S);const B=boden();G.add(B);E.L.push({weg(){B.traverse(m=>{if(m.geometry){m.geometry.dispose();m.material.map&&m.material.map.dispose();m.material.dispose();m.dispose&&m.dispose()}});KORN=null}});
  for(const f of[()=>huehner(G,[[2,10.6,2.4],[4.2,11.2,-2.2],[3,12.4,1.2],[5,10.2,-1.2],[2.6,3.4,2.6],[4.4,2.2,-2.4]]),()=>falter(G,[[-2.4,3.2,'#ffe27a'],[3.4,-7.6,'#fff6ea'],[7,-2.4,'#ffb35c']]),()=>baeume(G,BAUM),()=>baustelle(G)])try{E.L.push(f())}catch(e){console.warn('Heinz’ Hof',e)}
  E.L.push(rauch(G,S.rauch));G.traverse(m=>{m.raycast=()=>{}});WORLD.bausatz().A.hof.grp.add(G);G.updateMatrixWorld(true);return E}
 function takt(dt){if(!E)return;E.t+=dt;for(const l of E.L)if(l.takt)l.takt(E.t,Math.min(dt,.05))}
 function weg(){if(!E)return;const e=E;E=null;for(const l of e.L)try{l.weg()}catch(_){}e.G.removeFromParent()}
 return{ORT,an,takt,weg,get da(){return E}}})();
