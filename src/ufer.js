/* ===== LANDSCHAFT VON GANZ NAH (Testhof und Probe, seit 31.12.2026) =====
   Bastian, 31.12.2026: „mache die grafik sonst einfach noch weiter schöner und detaillierter, so dass man auch ran zoomen kann, soll ein cozy spiel sein“
   Bach und Teiche: Ufer aus Kies, flaches klares Wasser über dem Grund, runde Steine mit Moos und Blumen, die wirklich am Wasser wachsen, für jede Jahreszeit andere.
   Boden und Wasser malen denselben Kies (kies() in GLSL), darum sieht man nicht, wo das eine aufhört und das andere anfängt.
   world.js ruft AN() beim Start, bau() beim Bauen des Hofs */
const UFER=(()=>{
 const cl=(v,a,b)=>v<a?a:v>b?b:v,sst=(a,b,t)=>{t=cl((t-a)/(b-a),0,1);return t*t*(3-2*t)};
 // Kies: jeder Stein eine Zelle mit eigener Farbe und eigener Wölbung. Ergebnis: Farbe, in .a der Platz im Stein (1 Mitte, 0 Fuge). kn = Kennzahl des Steins
 const KIES=`float kA;vec4 kies(vec2 q,out float kn){vec2 c=floor(q),f=fract(q);float a=9.,b=9.;vec2 id=c;
 for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 o=vec2(float(i),float(j)),z=c+o;float h=h21(z+3.7),k=h21(z+19.1);vec2 d=o+.5+(vec2(h,k)-.5)*.62-f;float w=h*6.28;d=vec2(d.x*cos(w)+d.y*sin(w),(d.y*cos(w)-d.x*sin(w))*(1.1+.5*k));float l=length(d)-.16*fract(h*11.+k);if(l<a){b=a;a=l;id=z;}else if(l<b)b=l;}
 kA=a;kn=h21(id+7.3);float t=fract(kn*17.3),m=smoothstep(.0,.2,b-a);vec3 s=kn<.5?mix(vec3(.17,.155,.14),vec3(.40,.375,.33),t):kn<.82?mix(vec3(.25,.18,.115),vec3(.46,.36,.24),t):mix(vec3(.13,.15,.17),vec3(.56,.55,.52),t*t);
 return vec4(s*(1.18-.75*a),m);}
`;
 /* Boden: ub = Meter bis zur Wasserkante. Erst feuchte Erde, dann immer dichterer Kies, einzelne Steine liegen bis ins Gras */
 const BODEN=`
if(uNeu>.5&&vUf>.01){float ub=3.-vUf;float br=ub+(n3-.5)*.55+(n1-.5)*.5;float er=1.-smoothstep(.28,1.05,br);float hk;col=mix(col,vec3(.105,.075,.045)*(.75+.5*n3),er*.9*(1.-pth));
 if(gn>.01){vec4 ks=kies(q*5.2,hk);float da=step(fract(hk*7.7),1.-smoothstep(.0,.95,br))*smoothstep(.1,.62,ks.a);col=mix(col,ks.rgb*(.62+.38*ks.a)*(.86+.28*vn2(q*31.)),da*gn);}
 else{col=mix(col,vec3(.24,.21,.17),er*.6);}
 float mo=smoothstep(.5,.75,vn2(q*1.3+4.))*(1.-smoothstep(.2,.95,br))*smoothstep(-.1,.3,br);col=mix(col,vec3(.13,.2,.035)*(.7+.6*n3),mo*.55*(1.-uSnow));
 col*=mix(.52,1.,smoothstep(-.02,.22,ub+(n3-.5)*.08));}`;
 /* Häuser: Balken als dunkles Eichenholz statt Schwarz, Dachpfannen und Ziegel nicht mehr einer wie der andere, auf alten Pfannen etwas Flechte. pi = Farbe der Palette, d = Helligkeit, near = nah genug */
 // Grundton, gilt auf jede Entfernung
 const TON=`if(uNeu>.5){int p0=int(floor(vMapUv.x*4.))+4*int(floor((1.-vMapUv.y)*4.));if(p0==1)diffuseColor.rgb=diffuseColor.rgb*1.75+vec3(.0065,.0025,.0005);else if(p0==3)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(dot(diffuseColor.rgb,vec3(.45,.45,.1)))*vec3(1.75,.74,.52),.42);}`;
 const HAUS=`if(uNeu>.5){
 if(pi==3&&kz>1999.){vec2 q=vG.xy/vec2(.25,.6);float h=h21(vec2(floor(q.x),sd+3.1)),l=vn2(vSnP.xz*1.1+vSnP.y*.7);vec3 c0=diffuseColor.rgb;
  c0*=h<.16?vec3(.66,.62,.66):h<.30?vec3(1.06,1.42,1.25):h<.40?vec3(.82,.95,1.1):vec3(1.);c0=mix(c0,vec3(.20,.19,.12),smoothstep(.62,.82,l*.7+vn2(g*5.)*.3)*.38);diffuseColor.rgb=mix(diffuseColor.rgb,c0,near);}
 else if(pi==2&&gross>.5){vec2 q=vec2(g.x/.36,g.y/.125);q.x+=.5*mod(floor(q.y),2.);float h=h21(floor(q)+9.3);vec3 c0=diffuseColor.rgb;c0*=h<.17?vec3(.62,.56,.68):h<.34?vec3(1.08,1.36,1.2):h<.42?vec3(.86,1.02,1.12):vec3(1.);vec2 pw=fwidth(vG.xy);diffuseColor.rgb=mix(diffuseColor.rgb,c0,near*(1.-smoothstep(.05,.12,max(pw.x*.35,pw.y))));}}
`;
 /* Wege: festgetretene helle und feuchte dunkle Stellen, feiner Splitt, am Rand mehr und größere Steinchen, dazwischen wächst Gras herein */
 const SAND=`
if(uNeu>.5&&pth>.01&&gn>.01){float w1=vn2(q*.5+9.),w2=vn2(qr*1.25+2.),w3=vn2(qr*3.6+6.),hk;float rd=1.-smoothstep(.44,.98,pe);
 sand*=mix(1.,.84+.3*smoothstep(.2,.8,w1*.55+w2*.45),gn);sand=mix(sand,sand*vec3(.70,.63,.54),gn*smoothstep(.56,.80,w2*.5+w3*.3+w1*.2)*.6);sand=mix(sand,sand*vec3(.80,.74,.66),rd*.55*gn);
 vec4 k1=kies(q*5.6,hk);float r1=.10+.20*fract(hk*31.7),d1=step(fract(hk*5.3),.05+.5*rd*smoothstep(.3,.62,w3)),m1=d1*(1.-smoothstep(r1-.05,r1,kA));sand*=1.-.42*gn*d1*(1.-smoothstep(r1-.02,r1+.11,kA));sand=mix(sand,mix(k1.rgb,vec3(.36,.29,.2),.35)*vec3(1.75,1.62,1.45)*(1.12-.9*kA),gn*m1);
 vec4 k2=kies(qr*13.,hk);float r2=.12+.18*fract(hk*27.1),d2=step(fract(hk*3.9),.07+.2*w2+.3*rd);sand*=1.-.25*gf*d2*(1.-smoothstep(r2,r2+.12,kA));sand=mix(sand,k2.rgb*vec3(1.9,1.72,1.45),gf*.9*d2*(1.-smoothstep(r2-.07,r2,kA)));}`;
 /* Wasser: t = Meter vom Ufer. Vorn sieht man den Grund, zur Mitte wird es tief und grünblau. Lichtnetze im Flachen, dünner Schaum, der immer wieder aufreißt */
 const WASSER=`
if(uNeu>.5){float t=max(0.,(1.-e)*2.34),tt=t+(n2-.5)*.22,kn;vec2 bz=vXZ+(vec2(vn2(vXZ*2.6+uTime*.35),vn2(vXZ*2.6-uTime*.3+9.))-.5)*.13;vec4 ks=kies(bz*4.1,kn);
 vec3 gr=ks.rgb*(.5+.5*ks.a)*vec3(.62,.86,.78);float al=vn2(vXZ*1.1+3.);gr=mix(gr,vec3(.07,.14,.06),smoothstep(.55,.8,al)*.55);
 vec3 tief=mix(vec3(.030,.205,.215),vec3(.012,.115,.150),smoothstep(.7,2.1,tt));tief+=(n1-.5)*vec3(.015,.05,.05);
 c=mix(gr,tief,smoothstep(.12,1.35,tt)*.93);
 float l1=vn2(vXZ*2.1+vec2(uTime*.32,uTime*.21)),l2=vn2(vXZ*2.4+vec2(-uTime*.27,uTime*.3)+7.),net=pow(max(0.,1.-abs(l1-l2)*3.4),7.);c+=vec3(.55,.75,.6)*net*(.30-.23*smoothstep(.2,1.6,tt))*.75;
 float sl=vn2(vec2(u*3.4+vn2(vec2(u*.8,f*.35))*2.,f*.55))*.65+vn2(vec2(u*8.+3.,f*1.1))*.35;c+=vec3(.42,.66,.72)*smoothstep(.62,.86,sl)*.20*(still>.5?.35:1.)*smoothstep(.2,.7,t);
 float ks2=vn2(vec2(vW.y*.9,u>0.?3.:9.)+vec2(uTime*.12,0.)),sr=.07+.2*ks2+.09*(vn2(vXZ*3.1)-.5)+.03*sin(uTime*1.3+vW.y*2.);float ri=1.-smoothstep(.0,.06,abs(t-sr));c=mix(c,uFoam,ri*smoothstep(.45,.75,vn2(vXZ*2.7+uTime*.16))*.42);
 c=mix(c,c*.62,1.-smoothstep(.0,.13,t));
 float rf2=smoothstep(.8,1.14,rk*.62+n1*.34+n2*.36);c=mix(c,uFoam,rf2*.5);}
else{`;
 const G=[];   // Uferpflanzen, einmal ausgelost: [x,z,winkel,kennzahl,abstand vom wasser]
 let AN=false;
 const an=()=>AN;
 function start(GU){AN=typeof GAME!=='undefined'&&!!(GAME.admin||GAME.probe);GU.neu.value=AN?1:0}
 /* Tageslicht: Schatten nicht mehr fast schwarz, sondern weich und leicht violettblau, die Sonne dafür ein wenig wärmer. Nachts bleibt alles, wie es war */
 function licht(S,H,night,gold,E,COL){if(!AN)return;const t=(1-night)*(.35+.65*E.sunK)*(1-.6*E.snow);H.intensity+=.78*t;S.intensity*=1-.07*t;H.color.lerp(COL.skyDusk,.22*t*(1-gold))}
 /* ---------- BÄUME ----------
    Laub: Auf jeder Blattkarte saßen zehn einfarbige Riesenblätter. Jetzt sind es viele kleine mit Mittelader, hellem Rand und Schatten am Stiel. Die Farbe bleibt im Mittel gleich, damit Jahreszeiten und Bäume weiter stimmen */
 let lt=null;function laub(alt){if(!AN)return alt;if(lt)return lt;const N=512,c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d');let s=7;const z=()=>{s=(s*16807)%2147483647;return s/2147483647};
  g.fillStyle='rgba(74,104,2,0.004)';g.fillRect(0,0,N,N);const B=[];for(let i=0;i<64;i++){const a=i*2.39996,r=Math.sqrt((i+.5)/64)*N*.415;B.push([N/2+Math.cos(a)*r+(z()-.5)*22,N/2+Math.sin(a)*r+(z()-.5)*22,a+(z()-.5)*1.7,(.82+z()*.42)*44,z()])}B.sort((a,b)=>Math.hypot(b[0]-N/2,b[1]-N/2)-Math.hypot(a[0]-N/2,a[1]-N/2)+(a[4]-b[4])*60);
  for(const[x,y,a,l,q]of B){const k=.74+q*.5,C=(f,m=1)=>`rgb(${Math.round(Math.min(255,88*k*f*m))},${Math.round(Math.min(255,122*k*f))},${Math.round(6*k*f)})`;g.save();g.translate(x,y);g.rotate(a);const w=l*.33,P=()=>{g.beginPath();g.moveTo(-l*.5,0);g.bezierCurveTo(-l*.26,-w*1.25,l*.2,-w*1.15,l*.55,0);g.bezierCurveTo(l*.2,w*1.15,-l*.26,w*1.25,-l*.5,0)};
   const G=g.createLinearGradient(-l*.5,0,l*.55,0);G.addColorStop(0,C(.6));G.addColorStop(.45,C(1));G.addColorStop(1,C(1.22,1.05));P();g.fillStyle=G;g.fill();g.lineWidth=2.2;g.strokeStyle=C(.55);g.stroke();
   g.save();P();g.clip();g.fillStyle=C(1.2,1.04);g.globalAlpha=.5;g.beginPath();g.moveTo(-l*.5,0);g.lineTo(l*.55,0);g.lineTo(l*.2,-w*1.4);g.lineTo(-l*.3,-w*1.4);g.fill();g.globalAlpha=.75;g.strokeStyle=C(1.45,1.1);g.lineWidth=1.8;g.beginPath();g.moveTo(-l*.45,0);g.lineTo(l*.45,0);g.stroke();g.globalAlpha=.4;g.lineWidth=1.1;for(let i=-1;i<3;i++)for(const v of[-1,1]){g.beginPath();g.moveTo(i*l*.14-l*.06,0);g.lineTo(i*l*.14+l*.09,v*w*.8);g.stroke()}g.restore();g.restore()}
  lt=new THREE.CanvasTexture(c);lt.colorSpace=THREE.SRGBColorSpace;lt.flipY=alt?alt.flipY:false;lt.anisotropy=4;return lt}
 // Rinde: unten Moos und Schatten am Boden, nach oben sauber
 const RINDE='float mz=sin(vWP.x*3.1+vWP.y*2.3)*sin(vWP.z*3.7-vWP.y*1.9);diffuseColor.rgb*=mix(.62,1.,smoothstep(-.05,.55,vWP.y));float mk=smoothstep(.95,.05,vWP.y+mz*.35)*smoothstep(-.2,.5,normalize(vWN).z*.5+mz*.7+.25);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.10,.165,.03)*(.8+.4*mz),mk*.75);';
 // Abstand jedes Bodenpunkts zum Wasser, gemerkt als 3 minus Meter (0 = weit weg)
 function rand(g,a,brookQ,BR){if(!AN)return;const p=g.attributes.position,n=p.count,b=new Float32Array(n),T=LAYOUT.ponds.filter(q=>q.area===a);
  for(let i=0;i<n;i++){const x=p.getX(i),z=p.getZ(i);let d=9;if(a==='hof'&&x>-36&&x<-15)d=brookQ(x,z)-(BR.w/2+.55);for(const q of T)d=Math.min(d,Math.hypot(x-q.x,z-q.z)-q.r-.62);b[i]=Math.max(0,3-d)}
  g.setAttribute('aUf',new THREE.BufferAttribute(b,1))}
 /* Runder Feldstein statt Splitter: Kugel, von weichen Ebenen abgeflacht, unten schwer und dunkel, oben ein Moospolster mit weichem Rand.
    Verbraucht genauso viele Zufallszahlen wie die alte Form, damit sonst nichts auf dem Hof verrutscht */
 function fels(r,sd,moos,K){const{seed,rnd,nz,palUV,C}=K;seed(sd*31+7);const E=[];for(let k=0;k<9;k++){const a=rnd()*6.283,y=k===0?1:rnd()*1.3-.35,q=Math.sqrt(Math.max(0,1-Math.min(1,y*y)));E.push([Math.cos(a)*q,Math.min(1,y),Math.sin(a)*q,.62+rnd()*.24])}
  const sx=1+rnd()*.45,sz=.85+rnd()*.3,sy=.72+rnd()*.2;let g=new THREE.IcosahedronGeometry(1,r>.3?4:r>.16?3:2);g.deleteAttribute('normal');g.deleteAttribute('uv');g=mergeVertices(g);const p=g.attributes.position;
  for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);for(const e of E){const d=x*e[0]+y*e[1]+z*e[2],f0=d-e[3]-.04;if(f0>-.16){/* weiche Kante */const f=f0>.16?f0:(f0+.16)*(f0+.16)/.64;x-=e[0]*f;y-=e[1]*f;z-=e[2]*f}}const n=1+(nz(x*2.6+sd,y*2.6,z*2.6)*.05);p.setXYZ(i,x*r*sx*n,y*r*sy*n,z*r*sz*n)}
  g.computeVertexNormals();const n=g.attributes.normal,N=p.count,uv=new Float32Array(N*2),col=new Float32Array(N*3),[u,v]=palUV(C.sn),wm=.94+rnd()*.12,warm=sd%3===0?[1.12,1.02,.86]:sd%3===1?[.98,.99,1]:[1.05,1,.93];
  for(let i=0;i<N;i++){const ny=n.getY(i),y=p.getY(i)/r,X=p.getX(i)*3/r,Z=p.getZ(i)*3/r,b=(.66+.34*(ny*.5+.5))*(.62+.38*sst(-.6,.25,y))*(.93+.14*(nz(X*1.7,y*4,Z*1.7)*.5+.5));uv[i*2]=u;uv[i*2+1]=v;
   const mo=moos?sst(.02,.42,ny-.35+nz(X*.8,sd,Z*.8)*.75):0,h=.8+.4*(nz(X*3,sd+3,Z*3)*.5+.5);col[i*3]=b*wm*((1-mo)*warm[0]*.92+mo*.40*h);col[i*3+1]=b*((1-mo)*warm[1]*.9+mo*.62*h);col[i*3+2]=b*wm*((1-mo)*warm[2]*.88+mo*.16*h)}
  g.setAttribute('uv',new THREE.BufferAttribute(uv,2));g.setAttribute('color',new THREE.BufferAttribute(col,3));for(let i=0;i<20;i++)rnd();const o=g.toNonIndexed();g.dispose();return o}

 /* ---------- PFLANZEN AM WASSER ----------
    Nur, was dort wirklich wächst: Frühling Sumpfdotterblume und junges Schilf, Sommer Schwertlilie, Vergissmeinnicht, Blutweiderich und Rohrkolben, Herbst goldenes Schilf mit braunen Kolben, Winter trockene Halme mit Schnee.
    Alle Halme und Stiele neigen sich vom Land zum Wasser. K = Werkzeug aus world.js */
 const V=(x,y,z)=>new THREE.Vector3(x,y,z),HO=V(0,1,0);
 function halm(b,K,x,y,z,h,w,nx,nz_,t,k=1){/* ein Blatt, das sich nach außen biegt, aus drei Stücken */const L=[],s=[0,.42,.75,1],P=s.map(q=>[x+nx*q*q*h*.55,y+h*q*(1-.22*q*q),z+nz_*q*q*h*.55]),qx=-nz_||.001,qz=nx,l=Math.hypot(qx,qz)||1,pos=[],nor=[];
  for(let i=0;i<3;i++){const a=P[i],c=P[i+1],wa=w*(1-s[i]*s[i]*.9)*.5,wc=i===2?.002:w*(1-s[i+1]*s[i+1]*.9)*.5,A=[a[0]-qx/l*wa,a[1],a[2]-qz/l*wa],B=[a[0]+qx/l*wa,a[1],a[2]+qz/l*wa],D=[c[0]+qx/l*wc,c[1],c[2]+qz/l*wc],E=[c[0]-qx/l*wc,c[1],c[2]-qz/l*wc];for(const p of[A,B,D,A,D,E,A,D,B,A,E,D]){pos.push(...p);nor.push(nx*.3,.9,nz_*.3)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));b.g(g,K.C.wh,0,0,0,0,0,0,1,1,1,[t[0]*k,t[1]*k,t[2]*k])}
 const blatt=(b,K,x,y,z,dx,dy,dz,l,w,t)=>halm(b,K,x,y,z,l,w,dx,dz,t);
 const GR={fruehling:[.16,.36,.055],sommer:[.10,.27,.05],herbst:[.46,.27,.06],winter:[.42,.31,.16]};
 const ART={
  // Schwertlilie: Blattfächer, gelbe Blüten mit drei hängenden Blättern
  iris(b,K,p,S){const g=GR[S],n=S==='winter'?5:9;for(let i=0;i<n;i++){const a=p.a+i*2.4,k=.75+(i*37%10)/22;halm(b,K,p.x+Math.cos(a)*.07,p.y,p.z+Math.sin(a)*.07,(S==='winter'?.4:.78)*k,.06,Math.cos(a)*.45+p.nx*.25,Math.sin(a)*.45+p.nz*.25,g,k)}
   if(S==='sommer')for(let i=0;i<3;i++){const a=p.a+i*2.1,x=p.x+Math.cos(a)*.1+p.nx*.06,z=p.z+Math.sin(a)*.1+p.nz*.06,h=p.y+.6+i*.09;b.twig(.009,.012,h-p.y,K.C.wh,x,(h+p.y)/2,z,0,0,0,4,g);for(let k=0;k<3;k++){const w=k*2.094+a,c=Math.cos(w),s=Math.sin(w);b.orb(.05,K.C.wh,x+c*.052,h+.0,z+s*.052,.6+Math.abs(c)*.6,.34,.6+Math.abs(s)*.6,[.95,.62,.03],7);b.orb(.026,K.C.wh,x+c*.018,h+.055,z+s*.018,.8,1.9,.8,[1,.75,.1],6)}b.orb(.016,K.C.wh,x,h+.03,z,1,1,1,[.5,.2,.02],5)}},
  // Rohrkolben und Schilf
  rohr(b,K,p,S){const g=GR[S],n=S==='winter'?5:9;for(let i=0;i<n;i++){const a=p.a+i*2.4,r=.05+.05*(i%4),k=.8+(i*53%10)/25;halm(b,K,p.x+Math.cos(a)*r,p.y,p.z+Math.sin(a)*r,(S==='winter'?.8:1.1)*k,.05,Math.cos(a)*.32+p.nx*.2,Math.sin(a)*.32+p.nz*.2,g,k)}
   for(let i=0;i<(S==='fruehling'?1:3);i++){const a=p.a+i*2.2+.7,x=p.x+Math.cos(a)*.1,z=p.z+Math.sin(a)*.1,h=.95+.12*i,ne=.06*Math.cos(a);b.twig(.009,.012,h,K.C.wh,x,p.y+h/2,z,ne,0,ne,5,g.map(v=>v*1.2));b.cylC(.034,.034,.17,K.C.wh,x-ne*h*.5,p.y+h-.04,z+ne*h*.5,ne,0,ne,8,[.13,.05,.018]);b.twig(.004,.007,.12,K.C.wh,x-ne*h*.6,p.y+h+.09,z+ne*h*.6,ne,0,ne,4,[.5,.38,.14]);if(S==='winter')b.orb(.036,K.C.wh,x-ne*h*.55,p.y+h+.05,z+ne*h*.55,1,.5,1,[1.1,1.15,1.25],6)}},
  // Sumpfdotterblume: runde Blätter, dicke gelbe Blüten
  dotter(b,K,p,S){const g=S==='fruehling'?[.10,.30,.04]:GR[S];for(let i=0;i<9;i++){const a=p.a+i*2.4,r=.07+.13*Math.sqrt(i/9);b.orb(.075,K.C.wh,p.x+Math.cos(a)*r,p.y+.06+.03*(i%3),p.z+Math.sin(a)*r,1,.2,1,g.map(v=>v*(.8+.12*(i%4))),8)}
   if(S==='fruehling')for(let i=0;i<6;i++){const a=p.a+i*2.4+.8,r=.05+.11*Math.sqrt(i/6),x=p.x+Math.cos(a)*r,z=p.z+Math.sin(a)*r,h=p.y+.15+.03*(i%3);for(let k=0;k<5;k++){const w=k*1.2566+a;b.orb(.026,K.C.wh,x+Math.cos(w)*.027,h,z+Math.sin(w)*.027,1,.5,1,[1,.62,.01],6)}b.orb(.017,K.C.wh,x,h+.01,z,1,.8,1,[.85,.42,.01],6)}},
  // Vergissmeinnicht: Polster mit vielen kleinen blauen Blüten
  blau(b,K,p,S){const g=GR[S];for(let i=0;i<11;i++){const a=p.a+i*2.4,k=.7+(i*31%10)/20;halm(b,K,p.x+Math.cos(a)*.05,p.y,p.z+Math.sin(a)*.05,.2*k,.045,Math.cos(a)*1.1,Math.sin(a)*1.1,g,k)}
   if(S==='sommer'||S==='fruehling')for(let i=0;i<14;i++){const a=p.a+i*2.4,r=.19*Math.sqrt((i+.5)/14),x=p.x+Math.cos(a)*r,z=p.z+Math.sin(a)*r,h=p.y+.17+.05*Math.cos(r*7)+.012*(i%3);b.orb(.019,K.C.wh,x,h,z,1,.5,1,i%5?[.12,.36,.95]:[.62,.42,.9],6);b.orb(.007,K.C.wh,x,h+.009,z,1,.7,1,[1,.75,.1],4)}},
  // Blutweiderich: hohe Kerzen in Rosa
  kerze(b,K,p,S){const g=GR[S];for(let i=0;i<5;i++){const a=p.a+i*2.4,r=.04+.09*(i/5),x=p.x+Math.cos(a)*r,z=p.z+Math.sin(a)*r,h=(S==='fruehling'?.35:.62)+.13*(i%3),kx=Math.cos(a)*.1,kz=Math.sin(a)*.1;b.twig(.007,.011,h,K.C.wh,x+kx*h*.5,p.y+h/2,z+kz*h*.5,kz,0,-kx,4,g);for(let k=0;k<4;k++){const w=a+k*1.8;halm(b,K,x+kx*h*k*.15,p.y+h*(.1+k*.13),z+kz*h*k*.15,.17,.03,Math.cos(w)*1.2,Math.sin(w)*1.2,g,1.1)}
    if(S==='sommer')for(let k=0;k<7;k++){const q=.52+k*.075,w=k*2.4;b.orb(.03-.0026*k,K.C.wh,x+kx*h*q+Math.cos(w)*.014,p.y+h*q+.02,z+kz*h*q+Math.sin(w)*.014,1,1.1,1,k%3?[.66,.10,.44]:[.82,.2,.58],6)}else if(S==='herbst'||S==='winter')b.cylC(.01,.018,h*.4,K.C.wh,x+kx*h*.8,p.y+h*.82,z+kz*h*.8,kz,0,-kx,5,[.22,.1,.06])}}};
 /* Wurzelanlauf: Die Stämme standen da wie abgesägt. Fünf bis sieben Wurzeln laufen in die Wiese aus, dazwischen Moos */
 function wurzeln(K){if(!AN)return;const{A,C}=K,RI=[.30,.165,.108];for(const a of['hof','wald']){const D=A[a],b=LAYOUT.areas[a].bounds;for(const[k,sc]of[['eiche',.82],['birke',.8],['weide',.68]])for(const p of D.trees[k]||[]){if(p.x<b[0]-14||p.x>b[1]+14||p.z<b[2]-14||p.z>b[3]+14)continue;
   const h=Math.abs(Math.sin(p.x*12.9898+p.z*78.233)*43758.5453)%1,s=sc*p.s*(.9+h*.25),n=5+Math.floor(h*3),y0=p.y||0;for(let i=0;i<n;i++){const w=i/n*6.283+h*9+.35*Math.sin(i*2.7+h*20),l=(.5+.34*Math.abs(Math.sin(i*5.1+h*30)))*s,r=.13*s*(.8+.4*Math.abs(Math.sin(i*3.3+h*11))),c=Math.cos(w),q=Math.sin(w),pos=[],nor=[],R=[];
    for(let u=0;u<=4;u++){const f=u/4,rr=r*(1-f*.85),d=(.26*s)+l*f,hh=.34*s*Math.pow(1-f,2.2)+.015-.05*f,bi=.12*l*Math.sin(f*3+i)*f,row=[];for(let v=0;v<=5;v++){const e=v/5*Math.PI,ox=Math.cos(e)*rr;row.push([p.x+c*d-q*(ox+bi),y0+hh*Math.sin(e)*(.75+.25*Math.sin(e))+(v===0||v===5?-.05:0),p.z+q*d+c*(ox+bi),-q*Math.cos(e),Math.sin(e),c*Math.cos(e)])}R.push(row)}
    const T=x=>{pos.push(x[0],x[1],x[2]);nor.push(x[3],x[4],x[5])};for(let u=0;u<4;u++)for(let v=0;v<5;v++){const A_=R[u][v],B_=R[u][v+1],C_=R[u+1][v],D_=R[u+1][v+1];for(const x of[A_,B_,C_,B_,D_,C_])T(x)}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));const m=i%3===0?.6:0;D.base.g(g,C.wh,0,0,0,0,0,0,1,1,1,RI.map((x,j)=>(x*(1-m)+[.12,.2,.035][j]*m)*(1.25+.2*(i%2))))}}}}
 const WAHL={rohr:'rohr',iris:'iris',dotter:'dotter',blau:'blau',kerze:'kerze'};
 function bau(K,H){if(!AN)return;const{A,rnd}=K,D=A.hof,{brookQ,BR}=H,s0=K.seedN;K.seed(3112);G.length=0;
  // Gruppen auf beiden Seiten. Frei bleiben Brücke, Steg, Fischerhütte, Mühle mit Wehr und die Landstraße
  const zu=(x,z,s)=>Math.abs(z-LAYOUT.road.z)<4.6||Math.abs(z-2.8)<2.9||s>0&&z>7&&z<29||s<0&&z>19&&z<24.5;let art=0;
  for(let i=6;i<BR.N-6;i++){const z=BR.z[i];if(z<-34||z>40)continue;for(const s of[-1,1]){if(rnd()>.27||zu(BR.x[i],z,s))continue;const tx=BR.x[i+1]-BR.x[i-1],tz=BR.z[i+1]-BR.z[i-1],l=Math.hypot(tx,tz),nx=-tz/l,nz=tx/l,A_=['rohr','iris','dotter','kerze','blau','iris','rohr','blau'][(art++*5)%8],n=A_==='rohr'?4:3;
    for(let k=0;k<n;k++){const u=(k-(n-1)/2)*(.3+rnd()*.14),ab=A_==='rohr'?.32+rnd()*.12:A_==='iris'?.52+rnd()*.2:.72+rnd()*.3,d=s*(BR.w/2+ab);const x=BR.x[i]+nx*d+tx/l*u,zz=z+nz*d+tz/l*u;if(D.stones.some(q=>Math.hypot(q.x-x,q.z-zz)<.34*q.s+.1))continue;
     const t=BR.w/2+.8,y=ab>.8?0:-.62*(1-sst(BR.w/2-.2,t,BR.w/2+ab));G.push({x,z:zz,y:Math.max(-.34,y),nx:-s*nx,nz:-s*nz,a:rnd()*6.28,art:A_})}}}
  K.seedN=s0;
  K.jahr(D,b=>{const S=K.SEA;for(const p of G){if(S==='winter'&&(p.art==='dotter'||p.art==='blau'))continue;const n=b.list.length;ART[WAHL[p.art]](b,K,p,S);for(let i=n;i<b.list.length;i++)b.list[i].userData.halm=null}})}
 return{wurzeln,TON,HAUS,laub,RINDE,licht,KIES,BODEN,SAND,WASSER,an,start,rand,fels,bau,G}})();
