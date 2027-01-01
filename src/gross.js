/* ===== GROSS: Die Großlieferung =====
   Unten an der Landstraße steht eine verfallene Ladestelle. Ist sie repariert, hält dort Hubert vom Landhandel mit Trecker und Anhänger, also vor dem Hof und nicht darauf.
   Auf dem Anhänger stehen neun leere Kisten. Jede volle Kiste bringt sofort Taler und Erfahrung, alle neun zusammen dazu eine Zugabe. Regeln: game.js (gross…), Fenster: ui.js (WINS.gross). */
const GROSS=(()=>{
 const PI=Math.PI,TAU=PI*2,cl=(x,a,b)=>x<a?a:x>b?b:x,mix=(a,b,t)=>a+(b-a)*t,sst=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)};
 const HALT=16.6,BZ=37.5,HER=15,WEG=20,HOLZ=[1.35,1.2,1],HELL=[1.12,1.02,.86];
 const laut=(n,v)=>{if(typeof LIFE!=='undefined')LIFE.play(n,v)};
 let K=null,C=null,D=null,V=null,uhr=0,tuck=0;
 const VOR=4.6;   // Sekunden zwischen „er fährt“ und dem Anrollen: so lange braucht Hubert vom Anhänger bis auf den Sitz

 /* ---------- HALTEBUCHT ---------- */
 const frei=(x,z)=>x>9&&x<32&&z>33&&z<49;   // hier steht kein Alleebaum, damit man den Anhänger sieht
 function bau(k){K=k;C=k.C;D=k.A.hof;const B=D.base;D.extraPaths.push({pts:[[14.4,37.7],[27.4,37.7]],w:4,amt:1});K.blockR(D,20,37.2,14.6,2.9);
  schild()}
 // Schild im Giebel, nur an der fertigen Ladestelle
 let SCH=null;
 function schild(){const c=document.createElement('canvas');c.width=640;c.height=150;const g=c.getContext('2d');g.fillStyle='#4a2f1a';g.textAlign='center';g.textBaseline='middle';g.font='900 104px Nunito, sans-serif';g.fillText('Landhandel',320,80);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;SCH=new THREE.Mesh(new THREE.PlaneGeometry(1.75,.41),new THREE.MeshLambertMaterial({map:t,transparent:true,alphaTest:.2}));SCH.position.set(OX,3.06,OZ+1.9);SCH.raycast=()=>{};SCH.visible=false;D.grp.add(SCH)}

 /* ---------- LADESTELLE: 1 = eingestürzt, 2 = wird gebaut, 3 = fertig. Mitte des Bodens, vorne ist +z ---------- */
 const OX=21,OZ=34.2,PX=[-3.9,-1.3,1.3,3.9],ALT=[.86,.8,.74],NEU=[1.38,1.14,.84],FE=[1.14,.94,.72];
 const sockel=(b,luecke,t=1)=>{b.box(8.3,.44,2,C.sn,0,0,0,0,[.8*t,.78*t,.73*t],.04);for(let j=0;j<2;j++)for(let i=0;i<14;i++){if(luecke&&luecke(i,j))continue;const w=8.5/14,v=(.92+((i*7+j*5)%6)*.035)*t;b.boxC(w-.03,.23,.2,C.sn,-4.25+(i+.5+(j?.25:-.1))*w*.98,.12+j*.235,1.02,0,0,0,[v*1.04,v,v*.93],.05)}for(const s of[-1,1])for(let j=0;j<2;j++)for(let i=0;i<4;i++)b.boxC(.2,.23,.48,C.sn,s*4.2,.12+j*.235,-.72+i*.5,0,0,0,[1.0*t,.97*t,.9*t],.05)};
 const boden=(b,t,ok=()=>1)=>{for(let i=0;i<21;i++)if(ok(i))b.box(.39,.08,2.3,C.wd,-4.1+i*.41,.47,.02,0,t.map(v=>v*(.92+(i*5%4)*.05)),.02)};
 const pfosten=(b,x,z,h,t)=>{b.box(.2,h,.2,C.wd2,x,.54,z,0,t,.03);b.box(.3,.1,.3,C.sn,x,.53,z,0,.95,.02)};
 const buegel=(b,x,z,s,t)=>b.boxC(.1,.96,.1,C.wd2,x+s*.35,2.58,z,0,0,s*-.78,t,.02);
 function haus(X,st,h){K=K||h;C=h.C;const B=X.B,w=h.SEA==='winter';X.h=st===1?2:4;h.xR(X,0,.1,9.2,2.8);h.xAO(X,0,0,9.4,3,.6);
  if(st===1){h.xDirt(X,0,.8,10,4,.4);sockel(B,(i,j)=>j&&(i>9&&i<13||i===3)||!j&&i===11,.86);boden(B,ALT,i=>i%7!==3&&(i<13||i%3));
   // rechts ist alles eingestürzt, links steht noch ein Rest
   for(const[x,z,k]of[[-3.9,.85,.03],[-3.9,-.85,-.02],[-1.3,-.85,.06]])b1(B,x,z,k);function b1(b,x,z,k){b.boxC(.2,2.5,.2,C.wd2,x+k*1.2,1.75,z,0,0,-k,ALT,.03)}B.boxC(.2,1.1,.2,C.wd2,-1.35,1,.85,.1,0,.12,ALT,.03);B.boxC(2.9,.18,.18,C.wd2,-2.65,3.02,-.85,0,0,-.02,ALT,.03);
   B.sub(-2.7,2.66,-.35,0,b=>{for(let i=0;i<7;i++)if(i!==4)b.boxC(.36,.06,1.75,C.wd,-1.25+i*.39,.12-i*.07,0,.5,0,-.18,ALT.map(v=>v*(.9+i%3*.07)),.02);for(let r=0;r<3;r++)for(let i=0;i<6;i++)if((i*3+r*5)%4)b.boxC(.37,.07,.5,C.rf,-1.1+i*.4,.36-i*.07-r*.23,-.5+r*.45,.5,(i%3-1)*.05,-.18,[.8,.7,.66],.03)});
   B.sub(2.3,.55,.35,.22,b=>{for(let i=0;i<8;i++)b.boxC(.36,.06,2.1,C.wd,-1.45+i*.4,.42-i*.03,.1,.42,(i%3-1)*.06,-.08,ALT.map(v=>v*(.88+i%3*.08)),.02);for(let r=0;r<4;r++)for(let i=0;i<7;i++)if((i*5+r*3)%5>1)b.boxC(.37,.07,.5,C.rf,-1.3+i*.41,.8-i*.03-r*.2,-.7+r*.44,.42,(i%3-1)*.08,-.08,[.82,.7,.66],.03);b.boxC(3,.18,.18,C.wd2,.2,.14,1.05,0,-.12,.06,ALT,.03)});
   B.boxC(.2,2.4,.2,C.wd2,4.7,.35,.9,1.35,.5,.1,ALT,.03);B.boxC(.2,2.1,.2,C.wd2,.4,.72,1.15,.2,0,1.5,ALT,.03);
   for(let i=0;i<13;i++)B.boxC(.34,.06,.3,C.rf,-4.4+((i*37)%91)/10,.05,1.5+((i*23)%17)/14,i%3*.1,i*1.1,.06,[.78,.67,.62],.02);
   // Schild am Boden, kaputte Kisten, alte Kanne
   B.sub(-2.2,.1,1.75,.25,b=>{b.boxC(2.1,.07,.52,C.wd,0,.12,0,-.32,0,.05,[1,.88,.7],.02);b.boxC(.07,.5,.05,C.wd2,-.7,.1,-.12,-.32,.2,0,ALT)});B.sub(-3,.55,.45,.3,b=>kiste(b,0,0,0,1,.42,.62,3));B.boxC(.9,.05,.16,C.wd,-1.75,.63,.5,0,.7,.1,ALT);B.boxC(.8,.05,.16,C.wd,-1.95,.68,.42,0,-.4,-.1,ALT);B.cylC(.16,.18,.5,C.sn,-4.95,.17,1.25,Math.PI/2,.7,0,14,[.85,.72,.6]);B.cylC(.1,.15,.12,C.sn,-4.72,.17,1.52,Math.PI/2,.7,0,14,[.85,.72,.6]);
   for(const[x,z,r]of[[1.7,1.4,.2],[2.4,1.65,.24],[2.9,1.3,.17],[-.6,1.5,.16]])B.boxC(r*1.8,r*1.2,r*1.4,C.sn,x,r*.55,z,.1,x*3,.08,[.88,.9,.84],.05);
   if(!w){for(const[x,y,z,s]of[[-4.1,.45,1.1,2],[-.4,.44,1.12,5],[3.8,.44,1.1,8]])B.blob(.24,C.lf,x,y,z,1.5,.45,.7,[.62,.85,.5],.2,s,1);h.efeu(B,-3.95,.6,1.7,1,3)}
   for(const[x,z,r,s]of[[-4.8,.6,.7,3],[4.9,-.2,.8,7],[1.1,1.75,.6,11],[3.6,1.8,.7,15],[.3,-.2,.45,19],[-3.4,1.7,.45,23]])h.unkraut(B,x,z,r,12,s,s%2);return}
  if(st===2){h.xDirt(X,0,.9,10,4,.5);sockel(B,null,1);boden(B,NEU,i=>i<15);for(const x of PX)for(const z of[-.85,.85])pfosten(B,x,z,2.4,NEU);for(const z of[-.85,.85]){B.boxC(8.2,.18,.18,C.wd2,0,3,z,0,0,0,NEU,.02);for(const x of PX)for(const s of[-1,1])if(Math.abs(x+s*.6)<4.2)buegel(B,x,z,s,NEU)}
   for(let i=0;i<9;i++)for(const s of[-1,1])B.boxC(.1,1.62,.12,C.wd2,-4+i,3.42,s*.62,s*.96,0,0,NEU,.02);B.boxC(8.6,.14,.14,C.wd2,0,3.92,0,0,0,0,NEU,.02);
   for(let r=0;r<3;r++)B.boxC(8.6,.05,.09,C.wd,0,3.2+r*.24,-1.07+r*.35,-.62,0,0,[1.2,.98,.72]);for(let r=0;r<2;r++)for(let i=0;i<9;i++)B.boxC(.4,.07,.44,C.rf,-3.95+i*.42,3.2+r*.24,-1.1+r*.35,-.6,0,0,[1.1,.95,.9],.03);
   // Gerüst links und hinten, Leiter, Material
   for(const x of[-5.1,-2.6,0,2.6,5.1])for(const z of[-1.55,-2.15]){h.stamm(B,x,0,z,x,3.3,z,.07,x>0?1:2);h.bund(B,x,2.02,z,.11)}for(const z of[-1.55,-2.15]){h.stamm(B,-5.3,2.02,z,5.3,2.02,z,.055,1);h.stamm(B,-5.3,2.9,z,5.3,2.9,z,.045,0)}for(let i=0;i<3;i++)B.boxC(10.3,.05,.2,C.wd,0,2.1,-1.63-i*.22,0,0,.002*(i-1),[1.2,1,.76],.012);
   h.leiter(B,-3.1,0,1.75,3,1.02,.22);h.ziegelKuebel(B,-1.2,1.75,-1);h.pflock(B,4.8,1.85);h.pflock(B,1,1.85);h.wimpelSeil(B,1,1.85,4.8,1.85);for(let i=0;i<4;i++)B.box(2.2,.08,.24,C.wd,2.9+(i%2)*.06,.54+i*.085,.5,.03*(i%3-1),[1.3,1.08,.8],.01);h.richtkranz(B,0,3.95,0,.8);return}
  // fertig
  sockel(B,null,1.02);boden(B,[1.16,.97,.75]);for(const x of PX)for(const z of[-.85,.85])pfosten(B,x,z,2.4,FE);for(const z of[-.85,.85]){B.boxC(8.2,.18,.18,C.wd2,0,3,z,0,0,0,FE,.03);for(const x of PX)for(const s of[-1,1])if(Math.abs(x+s*.6)<4.2)buegel(B,x,z,s,FE)}
  // Rückwand: unten Bretter, oben Gefache in Weiß
  for(let k=0;k<3;k++){const x=-2.6+k*2.6;for(let i=0;i<6;i++)B.box(.39,1.15,.07,C.wd,x-1+i*.4,.55,-.86,0,[1.08*(.93+i%3*.05),.86,.62],.015);B.boxC(2.45,.1,.12,C.wd2,x,1.74,-.85,0,0,0,FE,.02);B.box(2.4,1.16,.08,C.wh,x,1.76,-.88,0,[1,.97,.9]);B.boxC(.1,1.4,.1,C.wd2,x-.55,2.34,-.83,0,0,k%2?.5:-.5,FE,.02);B.boxC(.1,1.16,.1,C.wd2,x+.45,2.34,-.83,0,0,0,FE,.02)}
  // Dach längs, davor ein Zwerchgiebel mit dem Schild
  const RT=[1.12,.96,.92];B.sub(0,3.06,0,Math.PI/2,q=>K.gableZ(q,0,0,0,2.1,8.5,1.05,C.wd,[1.1,.9,.66],C.rf,RT,.38,{barge:C.wh,step:.3}));K.gableZ(B,0,3.06,.66,2.9,1.55,1.12,C.wh,[1,.97,.9],C.rf,RT,.3,{barge:C.wd2,step:.3});
  B.boxC(3.1,.16,.18,C.wd2,0,2.99,1.42,0,0,0,FE,.03);B.boxC(2.88,.05,1.5,C.wd2,0,3.04,.64,0,0,0,FE,.01);B.boxC(2.3,.54,.07,C.wd,0,3.05,1.85,0,0,0,[1.5,1.28,.96],.03);for(const y of[2.79,3.32])B.boxC(2.4,.07,.12,C.wd2,0,y,1.86,0,0,0,FE,.02);for(const s of[-1,1])B.boxC(.07,.3,.07,C.wd2,s*.75,3.45,1.8,0,0,0,FE,.01);for(const s of[-1,1]){B.boxC(.12,.95,.12,C.wd2,s*1.3,2.62,1.2,.72,0,0,FE,.02)}
  // Schwenkkran am rechten Ende mit einer Kiste am Seil
  B.box(.24,3.1,.24,C.wd2,4.75,0,.95,0,FE,.03);B.box(.5,.16,.5,C.sn,4.75,0,.95,0,.98,.04);B.boxC(.17,.17,1.9,C.wd2,4.75,3.02,1.55,0,0,0,FE,.03);B.boxC(.12,1.05,.12,C.wd2,4.75,2.55,1.35,.78,0,0,FE,.02);B.cylC(.16,.16,.1,C.sl,4.75,2.86,2.35,0,0,Math.PI/2,16,1.1);B.cylC(.018,.018,2.2,C.so,4.88,1.9,1.05,0,0,0,6,[1.9,1.7,1.35]);B.cylC(.13,.13,.3,C.wd,4.98,1.1,.95,0,0,Math.PI/2,12,[1.2,1,.75]);
  // Ladung auf der Rampe: Kannen, Säcke, Kisten, Fass
  for(const[x,z]of[[-3.35,.35],[-2.95,.55],[-3.05,.05]]){B.cyl(.15,.17,.5,C.sn,x,.56,z,16,1.06);B.cyl(.09,.15,.12,C.sn,x,1.06,z,16,1.06);B.cyl(.12,.12,.06,C.sn,x,1.18,z,16,.92);for(const s of[-1,1])B.g(new THREE.TorusGeometry(.07,.018,6,12),C.sn,x+s*.17,.98,z,0,0,0,1,1,1,.9)}
  const T=[1.05,.88,.64];for(const[x,y,z,r]of[[-1.95,.76,-.3,.2],[-1.5,.76,-.35,1],[-1.75,1.12,-.35,.5]]){if(UFER.an()){/* Jutesäcke, einer steht, einer lehnt, mit Kordel */const o=y>1;B.sub(x,.555,o?.12:z,r,b=>FUTTER.sackForm(b,Math.round(r*2)%3,0,o?.9:1.05));continue}B.orb(.3,C.wd,x,y,z,.95,.8,.8,T,16);B.cylC(.06,.1,.12,C.wd,x+.24,y+.12,z+.05,0,0,-.9,10,[.95,.8,.56])}
  B.sub(1.9,.55,-.3,.06,b=>{kiste(b,0,0,0,1.02,.42,.66,1);inhalt(b,'moehre')});B.sub(1.95,.55,.42,-.05,b=>{kiste(b,0,0,0,1.02,.42,.66,4);inhalt(b,'gruenkohl')});B.sub(3.05,.55,-.3,0,b=>{kiste(b,0,0,0,1.02,.42,.66,2);kiste(b,.03,.44,0,1.02,.42,.66,5);b.sub(.03,.44,0,0,q=>inhalt(q,'kartoffel'))});
  B.cyl(.27,.27,.72,C.wd,-.85,.55,-.42,18,[1.1,.88,.6]);for(const y of[.68,1.05])B.cyl(.285,.285,.05,C.dk,-.85,y,-.42,18,.9);
  // Sackkarre, Treppe links, Laternen, Blumen
  B.sub(.35,.56,.35,.5,b=>{for(const s of[-1,1]){b.boxC(.06,1.25,.06,C.wd2,s*.2,.66,-.1,-.2,0,0,[.7,1.05,.8],.02);b.cylC(.13,.13,.06,C.dk,s*.27,.13,-.02,0,0,Math.PI/2,16,.9)}for(const y of[.4,.75,1.1])b.boxC(.4,.05,.05,C.wd2,0,y,-.05-y*.2+.08,0,0,0,[.7,1.05,.8],.01);b.boxC(.46,.03,.26,C.sl,0,.05,.13,0,0,0,1.1)});
  for(let i=0;i<2;i++)B.box(.42,.19*(2-i),1.2,C.sn,-4.55-i*.4,0,.1,0,[1.04-.05*i,1-.05*i,.93],.04);
  for(const x of[-2.6,2.6]){B.boxC(.05,.3,.05,C.dk,x,2.82,1.0,0,0,0,.8);B.box(.2,.28,.2,C.wh,x,2.42,1,0,[1.25,1.02,.55],.03);B.cone(.18,.14,C.dk,x,2.7,1,8,.8);B.box(.22,.04,.22,C.dk,x,2.39,1,0,.8)}
  for(const x of[-2.6,2.6]){X.fx.lamps.push({x,y:2.56,z:1.1});h.xPool(X,x,2,2.6,.9)}
  for(const x of[-4.95,2.2]){const z=x<0?1.35:1.42;if(UFER.an()){/* 31.12.2026 von nah: Kasten aus Brettern, richtige Blüten, im Winter Tannengrün mit Beeren */const T=[1.12,.92,.68];for(const s of[-1,1]){for(const y of[.09,.25])B.boxC(.95,.15,.035,C.wd,x,y,z+s*.185,0,0,0,T.map(v=>v*(y>.2?1:.92)),.012);for(const y of[.09,.25])B.boxC(.035,.15,.36,C.wd,x+s*.458,y,z,0,0,0,T.map(v=>v*.95),.012);for(const u of[-1,1])B.boxC(.06,.36,.06,C.wd2,x+s*.45,.18,z+u*.18,0,0,0,[1,.86,.7],.014)}B.box(.88,.02,.33,C.so,x,.29,z,0,.9);
    for(let i=0;i<6;i++){const u=x-.35+i*.14,v=z+(i%2-.5)*.13;if(w){for(let k=0;k<7;k++){const a=k*.9+i;B.cylC(.004,.026,.26,C.lf,u+Math.sin(a)*.05,.4,v+Math.cos(a)*.04,Math.cos(a)*.5,0,-Math.sin(a)*.5,5,[[.42,.7,.5],[.5,.8,.55],[.36,.62,.44]][k%3])}if(i%2)for(let k=0;k<3;k++)B.orb(.022,C.wh,u+(k-1)*.045,.45+.03*(k%2),v+.08,1,1,1,[1.1,.2,.18],8)}else UFER.blumen(B,C,u,.4+.03*(i%3),v,.125,h.flor(i),h.LAUB(),i+3,3)}continue}B.box(.95,.34,.4,C.wd,x,0,z,0,[1.12,.92,.68],.04);for(let i=0;i<9;i++){const u=x-.36+(i%5)*.18,v=z-.07+Math.floor(i/5)*.13;B.orb(.1,C.lf,u,.38,v,1,.85,1,h.LAUB(),8);const f=w?[C.lf,[.55,.8,.55]]:h.flor(i);B.orb(.075,f[0],u+.02,.49+(i%2)*.05,v+.02,1,.85,1,f[1],9)}}
  if(!w)h.efeu(B,3.95,.6,2.1,1.0,5,1);h.pflaster(B,-4.4,4.6,1.35,2,7)}

 // Seil und Kiste am Kran sind ein eigenes Teil, damit sie pendeln können (SEIL)
 function seil(b){b.cylC(.018,.018,1.15,C.so,0,-.58,0,0,0,0,6,[1.9,1.7,1.35]);b.sub(0,-1.81,0,.25,b=>{kiste(b,0,0,0,.86,.4,.6,2);for(let i=0;i<15;i++)b.orb(.095,C.wh,-.3+(i%5)*.15,.38+.04*Math.sin(i*2),-.17+Math.floor(i/5)*.17,1,.95,1,[1.05,.12+(i%3)*.05,.08],10);
  for(const s of[-1,1])for(const u of[-1,1])b.g(new THREE.TubeGeometry(new THREE.LineCurve3(new THREE.Vector3(s*.4,.4,u*.26),new THREE.Vector3(0,.68,0)),1,.015,6,false),C.so,0,0,0,0,0,0,1,1,1,[1.9,1.7,1.35])})}
 let SEIL=null,sw=0,sv=0;
 // Pendel: leichter Wind, dazu ein Stoß, wenn der Trecker vorbeifährt oder eine Kiste landet
 function kran(dt){const da=GAME.ladeSt()==='ok';if(!SEIL){if(!da||!K.W.mats)return;const b=new K.Bd();seil(b);SEIL=new THREE.Mesh(b.geo(),K.W.mats.base);SEIL.position.set(OX+4.75,2.86,OZ+2.35);SEIL.castShadow=SEIL.receiveShadow=true;SEIL.raycast=()=>{};D.grp.add(SEIL)}SEIL.visible=da;if(!da)return;const st=Math.min(dt,.05);sv+=(-sw*11-sv*.55+.32*Math.sin(uhr*1.1)*(1+.6*Math.sin(uhr*.31)))*st;sw+=sv*st;SEIL.rotation.set(sw*.6,.12*Math.sin(uhr*.5),sw)}

 /* ---------- KISTEN UND INHALT ---------- */
 function kiste(B,x,y,z,w,h,d,n){const t=HELL.map(v=>v*(.94+(n%3)*.05));B.sub(x,y,z,(n%3-1)*.02,b=>{b.box(w,.04,d,C.wd,0,.02,0,0,t);for(const s of[-1,1]){for(let i=0;i<3;i++){b.box(w,h*.28,.035,C.wd,0,.03+i*h*.335,s*(d/2-.02),0,t,.01);b.box(.035,h*.28,d-.06,C.wd,s*(w/2-.02),.03+i*h*.335,0,0,t,.01)}for(const u of[-1,1])b.box(.06,h+.03,.06,C.wd2,s*(w/2-.05),0,u*(d/2-.05),0,HOLZ)}})}
 // [Form, Größe, Farbe, …]; was hier nicht steht, kommt als Jutesack in die Kiste
 const KUGEL={zwiebel:[.1,[.96,.5,.18],.95],erdbeere:[.066,[.98,.07,.06],1.1],kuerbis:[.15,[.98,.38,.06],.8],apfel:[.105,[1.05,.12,.08],1],kirschen:[.066,[.62,.03,.07],1],brombeeren:[.066,[.12,.05,.2],1],haselnuss:[.07,[.55,.32,.14],1.1],kartoffel:[.11,[.66,.46,.24],.8],ei:[.085,[.98,.86,.74],1.25],trueffel:[.09,[.13,.1,.09],.85]};
 function inhalt(b,k){const w=1.02,h=.42,d=.66;let s=11;const r=()=>(s=(s*16807)%2147483647)/2147483647,boden=f=>b.box(w-.08,h*f,d-.08,C.dk,0,.04,0,0,.7),Q=KUGEL[k];
  if(Q){boden(.62);const m=Q[0]>.09?5:Q[0]>.075?6:8,n=Q[0]>.09?4:Q[0]>.075?4:5;for(let i=0;i<m*n;i++){const u=i%m,v=Math.floor(i/m);b.orb(Q[0]*(.92+r()*.16),C.wh,-w/2+.13+u*(w-.26)/(m-1)+(r()-.5)*.03,h*.8+.06*Math.sin(u/(m-1)*PI)+r()*.03,-d/2+.13+v*(d-.26)/(n-1)+(r()-.5)*.03,1,Q[2],1,Q[1].map(c=>c*(.9+r()*.2)),10)}}
  else if(k==='gruenkohl'){boden(.4);for(let i=0;i<6;i++)b.blob(.17,C.lf,-.29+(i%3)*.29,h*.86,-.135+Math.floor(i/3)*.27,1,.85,1,[.75,1.1,.75],.3,i*3+1,2)}
  else if(k==='porree'){boden(.5);for(let i=0;i<7;i++)PORREE.liegend(K,b,C,-w/2+.15+i*(w-.3)/6,h*(.84+(i%2)*.1),(i%2)*.03,.78,.06,i,.05*Math.sin(i*3))}
  else if(k==='moehre'){boden(.55);for(let i=0;i<8;i++){const u=-w/2+.13+i*(w-.26)/7;b.orb(.062,C.wh,u,h*(.86+(i%2)*.1),-.1,1,1,2.7,[1,.4,.06],10);for(let j=0;j<3;j++)b.boxC(.03,.02,.2,C.lf,u+(j-1)*.03,h*(.98+(i%2)*.1),.13,-.5,(j-1)*.4,0,[1,1.3,.7])}}
  else if(k==='mais'){boden(.55);for(let i=0;i<7;i++){const u=-w/2+.14+i*(w-.28)/6;b.orb(.075,C.wh,u,h*(.88+(i%2)*.1),-.08,1,1,2.4,[1.05,.72,.12],10);b.orb(.08,C.lf,u,h*(.86+(i%2)*.1),.13,1,.9,1.5,[.9,1.2,.6],8)}}
  else if(k==='weizen'){boden(.5);for(let i=0;i<4;i++){const u=-.34+i*.225;b.cylC(.095,.11,.5,C.st,u,h*.95,.05,1.2,0,0,10,[1.15,.92,.42]);b.cylC(.105,.105,.06,C.rd,u,h*.95,.05,1.2,0,0,10,.9);for(let j=0;j<7;j++){const a=j*.9;b.orb(.045,C.st,u+Math.cos(a)*.075,h*1.02+Math.sin(a)*.06,-.24,.8,.8,2.1,[1.35,1.02,.42],7)}}}
  else if(k==='milch'){for(let i=0;i<4;i++){const u=-.2+(i%2)*.4,v=-.15+(i>1?.3:0);b.cyl(.13,.145,.42,C.sn,u,.06,v,14,1.05);b.cyl(.08,.13,.1,C.sn,u,.48,v,14,1.05);b.cyl(.1,.1,.06,C.sn,u,.57,v,14,.9)}}
  else if(k==='brot'){b.box(w-.08,h*.55,d-.08,C.wh,0,.04,0,0,[1,.96,.86]);for(let i=0;i<6;i++){const u=-.3+(i%3)*.3,v=-.13+(i>2?.26:0);b.orb(.14,C.wd,u,h*.82,v,1.05,.68,.85,[1.05,.76,.46],14);for(const q of[-.06,.03])b.boxC(.02,.015,.12,C.wh,u+q,h*.82+.095,v,0,.4,0,[1,.9,.7])}}
  else if(k==='pilze'){boden(.6);for(let i=0;i<12;i++){const u=-w/2+.15+(i%4)*(w-.3)/3,v=-d/2+.15+Math.floor(i/4)*(d-.3)/2;b.cylC(.04,.05,.14,C.wh,u,h*.75,v,.3*r(),0,.3*r(),8,[.95,.9,.78]);b.orb(.105,C.wd2,u,h*.93+r()*.03,v,1,.62,1,[1.5,1,.62],12)}}
  else if(k==='fisch'){b.box(w-.08,h*.7,d-.08,C.wh,0,.04,0,0,[.86,.95,1.05]);for(let i=0;i<5;i++){const u=-.36+i*.18,y=h*.86+(i%2)*.03;b.orb(.075,C.sn,u,y,.02,.95,.9,3,[.75,.9,1],12);b.orb(.04,C.sn,u,y-.02,.23,.35,1.5,1.1,[.6,.75,.85],8);b.orb(.016,C.dk,u+.03,y+.045,-.15,1,1,1,1,6)}for(let i=0;i<8;i++)b.boxC(.08,.06,.08,C.wh,-.42+i*.12,h*.8,(i%2?1:-1)*.24,i,i*2,0,[.9,1,1.12],.02)}
  else if(k==='speck'){b.box(w-.08,h*.55,d-.08,C.wh,0,.04,0,0,[1,.97,.9]);for(let i=0;i<4;i++)b.sub(-.33+i*.22,h*.72,0,.12,q=>{q.box(.16,.2,.44,C.wh,0,0,0,0,[.75,.2,.17],.04);q.box(.165,.05,.445,C.wh,0,.07,0,0,[1,.86,.78],.02);q.box(.165,.04,.445,C.wh,0,.17,0,0,[1,.88,.8],.02)})}
  else if(k==='apfelkuchen'||k==='butterkuchen'){b.box(w-.08,h*.55,d-.08,C.wh,0,.04,0,0,[1,.96,.86]);for(const u of[-.24,.24]){b.box(.42,.13,.48,C.wd,u,h*.66,0,0,[1.15,.82,.45],.04);for(let i=0;i<9;i++)b.orb(.05,C.wh,u-.13+(i%3)*.13,h*.66+.14,-.15+Math.floor(i/3)*.15,1.2,.45,1,k==='apfelkuchen'?[1,.82,.42]:[1,.95,.8],8)}}
  else{boden(.4);for(const u of[-.24,.24]){b.orb(.24,C.wd,u,h*.75,0,1,1,1.05,[1.05,.88,.64],14);b.cylC(.07,.09,.1,C.wd,u,h*1.32,0,0,0,0,10,[.95,.8,.56]);b.cylC(.08,.08,.03,C.wd2,u,h*1.25,0,0,0,0,10)}}}

 /* ---------- FAHRZEUG (Fahrtrichtung +x) ---------- */
 const rohr=(b,p,q,r,c,t=1)=>b.g(new THREE.TubeGeometry(new THREE.LineCurve3(new THREE.Vector3(...p),new THREE.Vector3(...q)),1,r,8,false),c,0,0,0,0,0,0,1,1,1,t);
 const meshIn=(f,o)=>{const b=new K.Bd();f(b);const m=new THREE.Mesh(b.geo(),K.W.mats.base);m.castShadow=m.receiveShadow=true;m.raycast=()=>{};o.add(m);return m};
 // Trecker allein, in beliebiger Farbe (bl = Lack, fe = Felgen): Hubert fährt blau, bei Heinz steht ein alter roter
 function trecker(G,bl,R,fe=.95){const mesh=meshIn,lack=Array.isArray(bl)?C.sl:C.rd;
  mesh(B=>{for(const s of[-1,1]){B.g(new THREE.CylinderGeometry(.95,.95,.52,16,1,true,-.2,1.9),lack,-.55,.78,s*.82,PI/2,0,0,1,1,1,bl);B.boxC(1.2,.07,.54,lack,-.6,1.72,s*.82,0,0,0,bl,.03);B.cylC(.13,.13,.12,C.gl,1.55,1.2,s*.4,0,0,PI/2,14)}
   B.cylC(.42,.42,1.9,lack,.65,.98,0,0,0,PI/2,22,bl);B.cylC(.43,.43,.08,C.dk,1.6,.98,0,0,0,PI/2,22,.8);for(let i=0;i<5;i++)B.boxC(.05,.62-Math.abs(i-2)*.1,.05,C.sn,1.66,.98,-.24+i*.12,0,0,0);B.box(1.2,.5,.8,lack,-.35,.5,0,0,bl,.08);B.cylC(.24,.24,.04,C.dk,-.2,1.75,0,0,0,.6,18);rohr(B,[.1,1.3,0],[-.2,1.75,0],.03,C.dk);B.boxC(.5,.1,.55,C.wd2,-1,1.25,0,0,0,0,1,.05);B.boxC(.08,.42,.55,C.wd2,-1.26,1.48,0,0,0,.15,1,.04);B.cyl(.055,.055,.95,C.dk,.95,1.35,.12,10,.8);B.cylC(.09,.09,.22,C.dk,.95,2.35,.12,0,0,.4,10,.8);rohr(B,[-1.2,.6,0],[-1.45,.62,0],.06,C.sl)},G);
  const rad=(g,x,y,z,r,b,gr)=>{const o=new THREE.Group();o.position.set(x,y,z);mesh(B=>{B.cylC(r,r,b,C.dk,0,0,0,PI/2,0,0,28,.9);B.cylC(r*.64,r*.64,b+.02,Array.isArray(fe)?C.wh:C.rd,0,0,0,PI/2,0,0,22,fe);B.cylC(r*.18,r*.18,b+.06,C.st,0,0,0,PI/2,0,0,12);for(let i=0;i<4;i++){const a=i*PI/2+.4;B.cylC(r*.06,r*.06,b+.04,C.dk,Math.cos(a)*r*.42,Math.sin(a)*r*.42,0,PI/2,0,0,8)}if(gr)for(let k=0;k<14;k++){const a=k/14*TAU;B.boxC(.13,.1,b,C.dk,Math.cos(a)*(r+.01),Math.sin(a)*(r+.01),0,0,z<0?-.25:.25,a,.75)}},o);g.add(o);R.push([o,r])};
  for(const s of[-1,1]){rad(G,-.55,.78,s*.8,.78,.4,1);rad(G,1.35,.42,s*.64,.42,.24,1);}
  return rad}
 function teile(){const bl=[.62,.72,1],G=new THREE.Group(),A=new THREE.Group(),mesh=meshIn,R=[],rad=trecker(G,bl,R);for(const s of[-1,1])for(const u of[-1.35,1.35])rad(A,u,.42,s*.95,.42,.24);
  mesh(b=>{const t=[.62,.9,.68];b.box(4.4,.12,2.3,C.wd,0,.82,0,0,HELL,.02);for(let i=0;i<11;i++)b.box(.38,.02,2.28,C.wd,-2+i*.4,.94,0,0,HELL.map(v=>v*(.9+(i%3)*.05)));for(const s of[-1,1]){b.box(4.4,.2,.1,C.gn,0,.7,s*1.12,0,t,.02);for(const u of[-2.1,-.7,.7,2.1])b.box(.09,s<0?.12:.42,.09,C.gn,u,.9,s*1.12,0,t,.02);if(s>0)b.box(4.4,.13,.05,C.gn,0,1.16,s*1.15,0,t,.02);rohr(b,[2.1,.6,s*.6],[3.2,.62,0],.05,C.sl)}for(const u of[-1.35,1.35])b.box(.12,.12,1.9,C.sl,u,.38,0);b.cylC(.1,.1,.2,C.sl,3.25,.62,0,0,0,0,10);b.box(.05,.3,2.2,C.gn,-2.2,.94,0,0,t,.02);for(const s of[-1,1])b.cylC(.07,.07,.04,C.rd,-2.24,.78,s*.85,0,0,PI/2,10,1.2);
   for(let j=0;j<2;j++)b.box(4.05,.24*(2-j),.72,C.wd2,0,.95,.72-j*.72,0,[1.25,1.1,.95],.02);for(let i=0;i<9;i++){const p=platz(i);kiste(b,p[0],p[1],p[2],1.02,.42,.66,i)}},A);
  const W=[];for(let i=0;i<9;i++){const o=new THREE.Group(),p=platz(i);o.position.set(...p);A.add(o);W.push({o,k:null,s:0})}
  D.grp.add(G,A);const h=new THREE.Mesh(new THREE.BoxGeometry(4.6,2.2,2.6));h.material.visible=false;h.position.y=1.1;A.add(h);K.W.addPickable(h,'gross');const h2=new THREE.Mesh(new THREE.BoxGeometry(3.6,2.6,2));h2.material.visible=false;h2.position.y=1.3;G.add(h2);K.W.addPickable(h2,'gross');
  V={G,A,R,W,x0:null}}
 const platz=i=>{const r=Math.floor(i/3);return[1.35-(i%3)*1.35,.96+.24*(2-r),.72-r*.72]};   // Kiste 0 steht im Bild oben links

 /* ---------- HINNERK LÄDT AUF ----------
    Steht der Trecker, steigt Hubert ab, geht hinter den Anhänger und winkt. Volle Kisten stapeln sich neben ihm, und sobald man wieder auf den Hof schaut,
    wirft er sie eine nach der anderen auf den Anhänger. Sind alle neun oben, freut er sich. Bevor es losgeht, läuft er zurück und klettert auf den Sitz. */
 const PLATZ=[24.35,37.35],STAPEL=[25.75,37.5],VORN=39.1,HI={m:'neu',t:0,x:0,z:0,y:0,yaw:0,v:0,act:null,at:null,weg:[],gruss:0,nah:0},LAD={Q:[],F:null,imp:0,fest:0};
 const sitz=()=>{const r=V.G.rotation.y;return[V.G.position.x-1.02*Math.cos(r),V.G.position.z+1.02*Math.sin(r)]};
 function hiSetz(m){HI.m=m;HI.t=0;HI.act=null;HI.at=null;HI.v=0;HI.y=0}
 function hiGeh(dt,v){const z=HI.weg[0];if(!z){HI.v=0;return true}const dx=z[0]-HI.x,dz=z[1]-HI.z,l=Math.hypot(dx,dz),s=v*dt;if(l<=s){HI.x=z[0];HI.z=z[1];HI.weg.shift();return!HI.weg.length}HI.x+=dx/l*s;HI.z+=dz/l*s;HI.yaw=Math.atan2(dx,dz);HI.v=v;return false}
 const stapelOrt=i=>[STAPEL[0]+(i>=6?.12:i>=3?-.05:0)+(i>=3?1.12*Math.floor(i/3):0),.02+.43*(i%3),STAPEL[1]];
 function kisteNeu(i,k){const b=new K.Bd();kiste(b,0,0,0,1.02,.42,.66,i);inhalt(b,k);const m=new THREE.Mesh(b.geo(),K.W.mats.base);m.castShadow=m.receiveShadow=true;m.raycast=()=>{};D.grp.add(m);const p=stapelOrt(LAD.Q.length);m.position.set(...p);m.rotation.y=(i%3-1)*.09;m.scale.setScalar(.01);LAD.Q.push({i,k,m,t:0})}
 const kisteFort=q=>{D.grp.remove(q.m);q.m.geometry.dispose()};
 function ladenAus(){for(const q of LAD.Q)kisteFort(q);LAD.Q.length=0;if(LAD.F){kisteFort(LAD.F);LAD.F=null}}
 const oben=(i,c)=>c.ok&&!LAD.Q.some(q=>q.i===i)&&!(LAD.F&&LAD.F.i===i);
 const offenFenster=()=>document.body.classList.contains('win-open');
 const _v=new THREE.Vector3();
 function hinn(dt){const s=jetzt.s,parkt=s.st==='da'&&!jetzt.f;HI.t+=dt;
  if(jetzt.f){if(HI.m!=='sitz'){hiSetz('sitz');ladenAus()}return null}
  if(HI.m==='neu'){if(parkt){HI.x=PLATZ[0];HI.z=PLATZ[1];HI.yaw=0;hiSetz('steh')}else hiSetz('sitz')}
  const[sx,sz]=sitz(),AB=[sx-.1,VORN];
  if(!parkt&&HI.m!=='sitz'&&HI.m!=='heim'&&HI.m!=='rauf'){ladenAus();HI.weg=Math.abs(HI.x-PLATZ[0])<1.2&&HI.z<VORN-.6?[[HI.x,VORN],AB]:[AB];if(HI.m==='ab')hiSetz('sitz');else hiSetz('heim')}
  if(HI.m==='sitz'){if(parkt&&HI.t>1){HI.x=sx;HI.z=sz;hiSetz('ab')}else return null}
  if(HI.m==='ab'||HI.m==='rauf'){const r=HI.m==='rauf',u=cl(HI.t/.62,0,1),w=r?1-u:u;HI.x=mix(sx,AB[0],w);HI.z=mix(sz,AB[1],w);HI.y=mix(1.3,0,w*w)+Math.sin(w*PI)*.42;HI.yaw=r?PI:0;HI.act=null;if(u>=1){if(r){hiSetz('sitz');return null}CHARS.staub(HI.x,HI.z,.3,7,'erde',.08);laut('step');hiSetz('geh');HI.weg=[[PLATZ[0],VORN],[...PLATZ]]}}
  else if(HI.m==='geh'){if(hiGeh(dt,1.9)){hiSetz('steh');HI.gruss=2.4}}
  else if(HI.m==='heim'){if(hiGeh(dt,3.6)){hiSetz('rauf')}}
  else if(HI.m==='steh'){const p=CHARS.avatarPos(),d=p.area==='hof'?Math.hypot(p.x-HI.x,p.z-HI.z):99;HI.yaw=d<9?Math.atan2(p.x-HI.x,p.z-HI.z):.25*Math.sin(uhr*.13);if(d<6&&!HI.nah){HI.nah=1;HI.gruss=2.2}else if(d>10)HI.nah=0;
   HI.gruss-=dt;HI.act=HI.gruss>0?'reden':null;if(HI.gruss<-16-6*Math.sin(uhr))HI.gruss=1.8;
   if(LAD.Q.length&&!offenFenster()&&LAD.Q.every(q=>q.t>.35))hiSetz('lad');else if(LAD.fest&&!LAD.Q.length){LAD.fest=0;hiSetz('jubel');laut('stern')}}
  else if(HI.m==='lad'){// ein Durchgang: bücken und greifen, über den Kopf heben, werfen
   const T=cl(6/(LAD.Q.length+(LAD.F?1:0)+1),.5,1.05);if(!LAD.F){const q=LAD.Q.pop();if(!q){hiSetz('steh');HI.gruss=1.6;return HI}LAD.F=q;q.c=0;q.von=q.m.position.clone()}
   const q=LAD.F;q.c+=dt/T;const c=q.c,wurf=c>.4;HI.yaw=wurf?-PI/2:PI*.47;HI.act='tragen';HI.at=(c<.36?c/.36*.42:.42+Math.min(1,(c-.36)/.3)*.42)/.9;
   const hx=HI.x+.1,hy=2.02,hz=HI.z;if(c<.24);else if(c<.56){const u=sst(.24,.56,c);q.m.position.set(mix(q.von.x,hx,u),mix(q.von.y,hy,u)+Math.sin(u*PI)*.25,mix(q.von.z,hz,u));q.m.rotation.y=mix(0,V.A.rotation.y,u)}
   else{const u=cl((c-.56)/.44,0,1);_v.set(...platz(q.i));V.A.updateMatrixWorld();V.A.localToWorld(_v);q.m.position.set(mix(hx,_v.x,u),mix(hy,_v.y,u)+Math.sin(u*PI)*(.55+.12*Math.abs(hx-_v.x)),mix(hz,_v.z,u));q.m.rotation.set(0,V.A.rotation.y,Math.sin(u*PI)*.22);
    if(u>=1){kisteFort(q);LAD.F=null;LAD.imp=1;laut('klopf');CHARS.staub(_v.x,_v.z,.35,4,'saege',_v.y+.35)}}}
  else if(HI.m==='jubel'){HI.act='jubeln';HI.yaw=0;HI.y=Math.abs(Math.sin(HI.t*6.2))*.34*(1-sst(2,2.5,HI.t));if((HI.kon=(HI.kon||0)-dt)<0&&HI.t<1.8){HI.kon=.16;CHARS.staub(V.A.position.x+(Math.random()-.5)*3.6,V.A.position.z,.9,9,'bunt',2+Math.random()*.5)}if(HI.t>2.5){hiSetz('steh');HI.gruss=2}}
  for(const q of LAD.Q)if(q.t<1){q.t=Math.min(1,q.t+dt*3.2);const u=q.t;q.m.scale.setScalar(Math.max(.01,sst(0,.6,u)*(1+.18*Math.sin(u*PI))))}
  return HI}

 /* ---------- RAUCH AUS DEM AUSPUFF ---------- */
 const RN=20;let RA=null;const RL=[];
 function rauch(x,y,z,dx,dz,s=1){if(RL.length<RN)RL.push({x,y,z,vx:dx*.5+(Math.random()-.5)*.25,vz:dz*.5+(Math.random()-.5)*.25,t:0,d:1.1+Math.random()*.5,s:s*(.85+Math.random()*.35)})}
 const _m=new THREE.Matrix4(),_q=new THREE.Quaternion(),_s=new THREE.Vector3();
 function rauchLauf(dt){if(!RA){if(!RL.length)return;const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');for(let i=0;i<15;i++){const a=i*2.4,r=Math.sqrt(i/15)*30,x=64+Math.cos(a)*r,y=64+Math.sin(a)*r,q=g.createRadialGradient(x,y,0,x,y,30);q.addColorStop(0,'rgba(236,231,224,.11)');q.addColorStop(1,'rgba(236,231,224,0)');g.fillStyle=q;g.fillRect(0,0,128,128)}const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;RA=new THREE.InstancedMesh(new THREE.PlaneGeometry(3.2,3.2),new THREE.MeshLambertMaterial({map:t,emissive:'#4a4641',emissiveMap:t,transparent:true,depthWrite:false}),RN);/* weiche Wölkchen statt harter weißer Bälle (31.12.2026) */RA.frustumCulled=false;RA.raycast=()=>{};D.grp.add(RA)}
  let n=0;for(let i=RL.length-1;i>=0;i--){const p=RL[i];p.t+=dt;if(p.t>=p.d){RL.splice(i,1);continue}const u=p.t/p.d;p.x+=p.vx*dt;p.z+=p.vz*dt;p.y+=dt*(1.25-.55*u);const g=p.s*(.1+.3*Math.sqrt(u))*(1-sst(.7,1,u));RA.setMatrixAt(n++,_m.compose(_v.set(p.x,p.y,p.z),K.W.camera?_q.copy(K.W.camera.quaternion):_q,_s.set(g,g,g)))}RA.count=n;RA.visible=n>0;RA.instanceMatrix.needsUpdate=true}

 /* ---------- FAHRT ---------- */
 const spur=x=>x>36?40.8:x>27?mix(BZ,40.8,sst(27,36,x)):x>13.5?BZ:mix(42.6,BZ,sst(2,13.5,x));
 // Ort des Treckers aus dem Spielstand: kommt, steht, fährt ab, ist weg
 function lage(){const s=GAME.gross&&GAME.gross();if(!s||!s.st)return null;const n=Date.now();if(s.st==='da'){const u=(n-s.an)/1000/HER;return u<1?{x:HALT+65.5*Math.pow(1-u,1.6),f:1,s}:{x:HALT,f:0,s}}
  const u=((n-s.ab)/1000-VOR)/WEG;return u<=0?{x:HALT,f:0,s}:u<1?{x:HALT-104.5*Math.pow(u,1.7),f:1,s}:{x:null,s}}
 let jetzt={x:null,f:0};
 const faehrt=()=>!!jetzt.f,steht=()=>jetzt.x!=null&&!jetzt.f;
 // Wer auf der Straße unterwegs ist, weicht auf den Grünstreifen aus
 const spurZ=x=>jetzt.x!=null&&(jetzt.f||HI.m==='geh'||HI.m==='heim')&&Math.abs(x-jetzt.x-2)<13?45:0;
 function update(dt){if(!K||!GAME.gross)return;const da=(K.W.area||'hof')==='hof';const L=lage();jetzt=L||{x:null,f:0};if(!da){HI.m='neu';ladenAus();return}if(SCH)SCH.visible=GAME.ladeSt()==='ok';kran(dt);if(!V){if(!K.W.addPickable||!L)return;teile()}
  uhr+=dt;const x=jetzt.x;V.G.visible=V.A.visible=x!=null;rauchLauf(dt);if(x==null){CHARS.hinnerk(null,dt);HI.m='neu';ladenAus();V.x0=null;V.ok=null;return}
  const e=.05,z=spur(x),n=Math.hypot(e*2,spur(x-e)-spur(x+e)),dx=-e*2/n,dz=(spur(x-e)-spur(x+e))/n,hx=x-dx*1.2,hz=z-dz*1.2;let qx=x+4.7-hx,qz=spur(x+4.7)-hz;const q=Math.hypot(qx,qz);qx/=q;qz/=q;const start=jetzt.s.st==='weg'&&(Date.now()-jetzt.s.ab)/1000>VOR-1.1,rue=jetzt.f||start?.012*Math.sin(uhr*31)*(jetzt.f?1:1.7):0;
  // Bremsen und Anfahren: Der Trecker nickt, der Anhänger schiebt nach, dazu Hupe und Rauch
  if(V.f0===1&&!jetzt.f){V.ni=1;V.nt=0;sv+=.5;for(const q of[-1,1])CHARS.staub(x+.6,z+q*.9,.3,6,'erde',.1);laut('hupe')}else if(V.f0===0&&jetzt.f){V.ni=-1;V.nt=0;laut('hupe');sv-=.35;for(let i=0;i<5;i++)rauch(x-.95,2.5+i*.1,z,.3,0,1.5)}V.f0=jetzt.f;if(V.ni){V.nt+=dt;if(V.nt>1.6)V.ni=0}const nick=V.ni?V.ni*Math.exp(-3.2*V.nt)*Math.cos(V.nt*9.5):0;
  V.G.position.set(x,rue,z);V.G.rotation.y=Math.atan2(-dz,dx);V.G.rotation.z=-.045*nick;LAD.imp=Math.max(0,LAD.imp-dt*2.6);const fed=LAD.imp?Math.sin(LAD.imp*PI*2)*LAD.imp:0;V.A.position.set(hx+qx*3.25-.09*Math.max(0,nick),rue*.5+.035*fed,hz+qz*3.25);V.A.rotation.z=.02*nick+.012*fed;V.A.rotation.y=Math.atan2(qz,-qx);
  K.W.wirft(V.G);if(LAD.Q.length)K.W.shDirty=true;if(V.x0!=null){const w=Math.abs(x-V.x0);for(const[o,r]of V.R)o.rotation.z-=w/r}V.x0=x;
  // Was gerade voll geworden ist, steht erst neben Hubert und wird von ihm aufgeladen
  const KI=jetzt.s.kisten;if(V.nr!==jetzt.s.nr||!V.ok||jetzt.f||jetzt.s.st!=='da'){V.nr=jetzt.s.nr;V.ok=KI.map(c=>c.ok)}else KI.forEach((c,i)=>{if(c.ok&&!V.ok[i]){V.ok[i]=1;if(HI.m!=='neu')kisteNeu(i,c.k);if(KI.every(q=>q.ok))LAD.fest=1}});
  CHARS.hinnerk(V,dt,hinn(dt));if(HI.m!=='sitz'&&HI.m!=='ab')CHARS.ausWeg(HI.x,HI.z,.8);
  // Ladung: volle Kisten zeigen ihre Ware, frisch gelandete federn kurz
  KI.forEach((c,i)=>{const w=V.W[i],k=oben(i,c)?c.k:null;if(w.k!==k){for(const m of w.o.children.slice()){w.o.remove(m);m.geometry.dispose()}w.k=k;w.s=0;if(k){const b=new K.Bd();inhalt(b,k);const m=new THREE.Mesh(b.geo(),K.W.mats.base);m.castShadow=m.receiveShadow=true;m.raycast=()=>{};w.o.add(m)}}if(k&&w.s<1){w.s=Math.min(1,w.s+dt*2.6);const u=w.s,g=u<1?1+Math.sin(u*PI*2.2)*.28*(1-u):1;w.o.scale.set(1+(1-g)*.3,Math.max(.05,g*sst(0,.3,u)),1+(1-g)*.3)}});
  if(jetzt.f){if((tuck-=dt)<0&&K.W._dbg&&Math.hypot(K.W._dbg.CAM.cx-x,K.W._dbg.CAM.cz-z)<34){tuck=.2;laut('tuck');rauch(x+dx*.95,2.5,z+dz*.95,-dx,-dz)}CHARS.ausWeg(x,z,2.2);CHARS.ausWeg(V.A.position.x,V.A.position.z,2.4)}}
 const ort=()=>V&&V.A.visible?[V.A.position.x,2.75,V.A.position.z]:null;
 return{trecker,frei,bau,haus,update,ort,faehrt,steht,spurZ,_dbg:{get V(){return V},lage,HALT,HER,WEG,VOR,HI,LAD,get SEIL(){return SEIL}}}})();
