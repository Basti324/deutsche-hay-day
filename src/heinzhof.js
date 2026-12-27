/* HEINZ’ HOF im Film „Heinz kommt“ (Bastian, 26.12.2026: „dieser ist ja auch bei der einführung einmal kurz zu sehen, lies dir dafür einmal vorher die infos aus dem bericht durch“).
   So wie im Bericht besprochen: dieselben Gebäude wie bei dir, nur weiter. Der Kotten ist eine Stufe voraus, dazu Scheune, Backhaus, Hühner, Weizen, Apfelbäume und eine Ecke, an der er immer baut.
   Eine eigene kleine Bühne auf der Wiese weit hinter der Straße, sie steht nur während des Films. Westen (−x) zeigt zu deinem Hof. Der Ursprung ist die Stelle, an der Heinz ausmistet */
const HEINZHOF=(()=>{const PI=Math.PI,TAU=PI*2,ORT=[0,112];let E=null;const{huehner,falter,baeume,rauch,zf}=EMPFANG.teile;
 // [Art, x, z, Drehung, {Stufe …}]: Vorderseiten schauen nach Westen zum Hofplatz
 const LISTE=[['haus',13.5,-9.5,-PI/2+.22,{s:2}],['lager',17.5,9.5,-PI/2-.3,{s:3}],['ofen',8.6,-14.8,-.35,{s:1}],['huehner',3.4,11.4,PI,{s:2,w:6,d:5,key:'huehner'}],
  ['deko',8.2,-5.2,-1.3,{key:'d_bank'}],['deko',8.6,-3.2,.2,{key:'d_kuebel'}],['deko',7.2,-8.2,.4,{key:'d_lavendel'}],['deko',12.0,3.2,-.9,{key:'d_heu'}],['deko',13.2,4.6,-.4,{key:'d_heu'}],['deko',10.6,.8,-1.2,{key:'d_geraet'}],['deko',3.6,-7.6,.2,{key:'d_laterne'}],
  ...[-7.4,-10.6].map(z=>['deko',-3.6,z,PI/2,{key:'d_zaun',w:3.2,d:1}]),...[4.6,7.8,11].map(z=>['deko',-3.6,z,PI/2,{key:'d_zaun',w:3.2,d:1}])];
 const BAUM=[[1.8,14.6,.6,1.3,0],[9.5,16.5,2,1.2,1],[20.5,-1.5,1.1,1.5,0],[2.8,-13.4,.3,1.15,1],[24,16,2.4,1.5,1],[25,-15,.8,1.45,0]];
 // Sandiger Hofplatz und der Weg nach Westen zum Nachbarn
 const WEG=[[-30,-6.5,1.7],[-14,-4.6,1.7],[-6,-3.2,1.8],[1,-3.4,2.3],[7,-4.2,2.6],[9.5,-6.5,2.2]],PLATZ=[[5,-4,5.4,3.6,.1],[10,-10.5,3.2,5,.2],[10.5,2.5,4.4,4.6,-.3],[13.2,8.6,2,4.4,.3],[7,-12,3.4,2,.2]];
 const ab=(x,z)=>{let m=99;for(let i=0;i<WEG.length-1;i++){const[a,b,r]=WEG[i],[c,d]=WEG[i+1],u=Math.max(0,Math.min(1,((x-a)*(c-a)+(z-b)*(d-b))/((c-a)**2+(d-b)**2)));m=Math.min(m,Math.hypot(x-a-(c-a)*u,z-b-(d-b)*u)-r)}for(const[a,b,p,q]of PLATZ)m=Math.min(m,(Math.hypot((x-a)/p,(z-b)/q)-1)*Math.min(p,q));return m};
 function boden(){const N=1024,W=64,c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d'),S=N/W,P=(x,z)=>[(x+W/2)*S,(z+W/2)*S];g.lineCap=g.lineJoin='round';
  for(const[k,f]of[[1.0,'rgba(196,160,102,.22)'],[.55,'rgba(204,168,108,.4)'],[.18,'rgba(214,180,120,.75)'],[-.3,'#dcb980']]){g.strokeStyle=g.fillStyle=f;for(let i=0;i<WEG.length-1;i++){g.lineWidth=(WEG[i][2]*2+k*2)*S;g.beginPath();g.moveTo(...P(WEG[i][0],WEG[i][1]));g.lineTo(...P(WEG[i+1][0],WEG[i+1][1]));g.stroke()}for(const[x,z,a,b,r]of PLATZ){g.beginPath();g.ellipse(...P(x,z),(a+k)*S,(b+k)*S,r,0,TAU);g.fill()}}
  for(let i=0;i<5200;i++){const x=zf(i)*W-W/2,z=zf(i+.5)*W-W/2;g.globalCompositeOperation='source-atop';g.fillStyle=i%3?'rgba(140,100,58,.16)':'rgba(255,240,205,.3)';g.beginPath();g.ellipse(...P(x,z),1+zf(i+.2)*2.4,.8+zf(i+.7)*1.6,i,0,TAU);g.fill()}
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;const m=new THREE.Mesh(new THREE.PlaneGeometry(W,W).rotateX(-PI/2),new THREE.MeshLambertMaterial({map:t,transparent:true,depthWrite:false}));m.position.y=.03;m.receiveShadow=true;m.renderOrder=1;return m}
 const FREI=[[13.5,-9.5,5.6],[17.5,9.5,6],[8.6,-14.8,2.6],[3.4,11.4,4.2],[0,0,1.9],[-1.6,1.2,1.4]];
 function pflanzen(){const F={gras:[],halm:[],weizen:[],mohn:[],margerite:[],kornblume:[],butter:[],sonne:[]},frei=(x,z,r=0)=>FREI.some(f=>Math.hypot(x-f[0],z-f[1])<f[2]+r);
  for(let i=0;i<6400;i++){const x=zf(i*1.7)*52-20,z=zf(i*2.3+9)*46-23,w=ab(x,z);if(w<.35||frei(x,z))continue;const n=.5+.5*Math.sin(x*.55+z*.3)*Math.cos(z*.7-x*.2);if(zf(i+.3)>.25+n*.6)continue;const nah=Math.hypot(x+3,z+2)<5;F[!nah&&zf(i+.8)<.1?'halm':'gras'].push([x,z,zf(i+.6)*TAU,.42+zf(i+.4)*(nah?.18:.5)])}
  const A=['mohn','margerite','kornblume','butter','margerite'];for(let i=0;i<620;i++){const x=zf(i*3.1+2)*44-14,z=zf(i*1.3+5)*40-20,w=ab(x,z);if(w<.5||w>7||frei(x,z,.4)||Math.hypot(x+3,z+2)<3.2)continue;if(Math.sin(x*.8+1)*Math.cos(z*.9)<-.05+.5*zf(i))continue;F[A[Math.floor((x*.35+z*.22+50+zf(i+.2)*1.4)%5)]].push([x,z,zf(i+.1)*TAU,.75+zf(i+.9)*.4])}
  for(let i=0;i<26;i++)for(let k=0;k<26;k++){const x=22+i*.58,z=-7+k*.6+(i%2)*.3;if(!frei(x,z,.6)&&Math.hypot(x-20.5,z+1.5)>1.6)F.weizen.push([x+zf(i*k)*.15,z+zf(i+k)*.15,zf(i*7+k)*TAU,.95+zf(i+k*3)*.2])}
  for(const[x,z,k]of[[8.9,-6.9,1.05],[9.4,-12.6,1.15],[9.0,-13.0,.95],[13,14.4,1.2],[12.4,14.9,1]])F.sonne.push([x,z,-PI/2+zf(x)*.6,k]);return F}
 // Die Ecke, an der er immer baut: ein angefangener Unterstand, Bretterstapel und Sägebock
 function baustelle(G){const W=FILM.werk(),{M,box,cyl}=W,ho=W.tx('hhbau',256,64,FILM.holzBild('#d79a55','#8a5426',2)),X=(x,z)=>[x+9.6,z+4.6];const p=(x,z,h)=>{const[a,b]=X(x,z);box(.16,h,.16,ho,a,h/2,b,.02)};
  for(const x of[-1.1,1.1])for(const z of[-.9,.9])p(x,z,z<0?2.5:2.1);const q=(w,d,x,y,z,rx=0)=>{const[a,b]=X(x,z);box(w,.14,d,ho,a,y,b,.02,rx)};q(2.5,.14,0,2.56,-.9);q(2.5,.14,0,2.16,.9);for(const x of[-.95,0,.95])q(.12,2.5,x,2.46,0,.21);
  for(let i=0;i<4;i++)q(2.4,.26,0,2.62-.058*i,-1.02+.28*i,.21);
  {const[a,b]=X(2.6,.4);for(let i=0;i<3;i++)for(let k=0;k<3-i;k++)box(.24,.09,2.2,ho,a-.3+k*.3+i*.14,.09+i*.1,b,.01,0,.04*((i+k)%3-1))}W.fertig(G);return{weg(){W.weg()}}}
 function an(){if(E)return E;const G=new THREE.Group();G.position.set(ORT[0],0,ORT[1]);E={G,t:0,L:[]};
  const S=WORLD.schaustuecke(LISTE,pflanzen());G.add(S.G);E.L.push(S);const B=boden();G.add(B);E.L.push({weg(){B.geometry.dispose();B.material.map.dispose();B.material.dispose()}});
  for(const f of[()=>huehner(G,[[2,10.6,2.4],[4.2,11.2,-2.2],[3,12.4,1.2],[5,10.2,-1.2],[2.6,3.4,2.6],[4.4,2.2,-2.4]]),()=>falter(G,[[-2.4,3.2,'#ffe27a'],[3.4,-7.6,'#fff6ea'],[7,-2.4,'#ffb35c']]),()=>baeume(G,BAUM),()=>baustelle(G)])try{E.L.push(f())}catch(e){console.warn('Heinz’ Hof',e)}
  E.L.push(rauch(G,S.rauch));G.traverse(m=>{m.raycast=()=>{}});WORLD.bausatz().A.hof.grp.add(G);G.updateMatrixWorld(true);return E}
 function takt(dt){if(!E)return;E.t+=dt;for(const l of E.L)if(l.takt)l.takt(E.t,Math.min(dt,.05))}
 function weg(){if(!E)return;const e=E;E=null;for(const l of e.L)try{l.weg()}catch(_){}e.G.removeFromParent()}
 return{ORT,an,takt,weg,get da(){return E}}})();
