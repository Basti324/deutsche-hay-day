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
 /* Straße: zwei blank gefahrene Spuren, ein geflicktes Stück, Risse, in denen Gras wächst, und ein Streifen Schotter statt der scharfen Kante zur Wiese */
 const STRASSE=`
if(uNeu>.5&&uRoad.z>.5){float rs=abs(q.y-uRoad.x),ra=rs-uRoad.y;if(ra<1.3){float sp2=abs(rs-uRoad.y*.5),ln=vn2(vec2(q.x*.35,q.y*3.)),hk;asp*=1.+.22*(1.-smoothstep(.12,.42,abs(sp2-.62)))*(.7+.6*ln);asp*=1.-.16*(1.-smoothstep(.0,.3,sp2))*ln;
 vec2 pz=vec2(mod(q.x+6.,23.)-11.5,q.y-uRoad.x-.9*sign(sin(floor((q.x+6.)/23.)*2.3+.4)));vec2 pd=abs(pz)-vec2(1.35,.62)+(n3-.5)*.12;float pf=max(pd.x,pd.y);asp=mix(asp,asp*.66,1.-smoothstep(-.02,.03,pf));asp=mix(asp,asp*.55,gn*(1.-smoothstep(.01,.04,abs(pf))));
 float rand=smoothstep(-.75,-.05,ra);asp=mix(asp,vec3(.36,.30,.21),rand*smoothstep(.35,.75,vn2(q*1.9+5.))*.55);
 float bk=smoothstep(.95,.15,ra+(n3-.5)*.75+(vn2(q*.6)-.5)*.5)*step(-.3,ra);vec3 sch=mix(vec3(.27,.235,.18),vec3(.40,.35,.27),n3);if(gn>.01){vec4 k3=kies(q*8.5,hk);sch=mix(sch,k3.rgb*1.25,gn*k3.a*step(.25,fract(hk*9.1)));}
 sch*=1.-.3*(1.-smoothstep(.0,.14,ra));col=mix(col,sch,bk*(1.-pth)*.92);}}
`;
 /* Wiese: warme und kühle Stellen, trockene Halme, Klee in Flecken (von nah drei Blättchen mit hellem Winkel, dazwischen weiße Köpfchen) */
 const WIESE=`
if(uNeu>.5&&fern<.99){float a1=vn2(q*.085+31.),a2=vn2(qr*.23+17.),a3=vn2(q*.37+53.);float na=1.-fern;gc=mix(gc,gc*vec3(1.17,.985,.74),na*smoothstep(.42,.8,a1*.6+a2*.4)*.8);gc=mix(gc,gc*vec3(.76,.90,1.12),na*smoothstep(.55,.85,a2*.55+(1.-a1)*.45)*.7);
 gc=mix(gc,vec3(dot(gc,vec3(.35,.6,.05)))*vec3(1.22,1.02,.48),na*smoothstep(.66,.86,a3*.75+n3*.25)*.35);
 float kf=smoothstep(.60,.74,vn2(q*.29+71.)*.72+n3*.28)*na*(1.-uSnow);if(kf>.01){gc=mix(gc,vec3(.075,.20,.035)*(.75+.5*hb),kf*.42);
  if(gn>.01)for(int i=0;i<2;i++){vec2 b=(i==0?q:qr)*(i==0?6.2:7.4)+float(i)*13.,c0=floor(b);float h=h21(c0+61.),k=h21(c0+83.);vec2 f=fract(b)-.5-(vec2(k,fract(h*19.))-.5)*.4;float R=length(f),w=atan(f.y,f.x)+k*6.28,w3=mod(w,2.0944)-1.0472,bl=.30*(.72+.28*cos(w3*2.4))*(1.-.18*exp(-w3*w3*60.));bl*=smoothstep(1.03,.86,abs(w3));float ja=step(h,.86)*(1.-smoothstep(bl-.035,bl+.01,R));gc*=1.-.3*gn*kf*(1.-smoothstep(bl,bl+.12,R));
   vec3 kc=mix(vec3(.07,.235,.03),vec3(.13,.34,.05),k)*(.72+1.1*R);kc=mix(kc,vec3(.36,.52,.2),smoothstep(.05,.0,abs(R-.17-.03*cos(w3*3.)))*.45);gc=mix(gc,kc,gn*kf*ja);
   if(h>.9){float rb=length(f)/.17;vec3 wc=mix(vec3(.80,.62,.60),vec3(.92,.90,.84),smoothstep(.0,.8,1.-rb+.4*sin(w*9.)*rb));gc=mix(gc,wc*(1.05-.25*rb),gn*kf*uWiese.x*(1.-smoothstep(.85,1.,rb)));}}}}
`;
 // Gräser mit Rispe: kleine Ährchen abwechselnd links und rechts am dünnen Halm, die Spitze nickt
 function aehre(tri,bx,bz,dx,dz,be,ty,k,i){const px=-dz,pz=dx,lang=i%4===0,n=lang?9:7,c0=[2.05*k,1.02*k,1.75*k],c1=[2.55*k,1.2*k,1.9*k],c2=[1.6*k,.86*k,1.1*k];for(let j=0;j<n;j++){const u=j/(n-1),f=.86+u*.3,x=bx+dx*be*f,z=bz+dz*be*f,y=ty*(.93+u*.24-u*u*.05),s=j%2?1:-1,l=(lang?.052:.075)*(1.1-.45*u),b=.011,o=j===n-1?0:s*(lang?.45:.85),ax=px*o*l+dx*l*.25,az=pz*o*l+dz*l*.25,ay=l*(lang?.95:.75),mx=x+ax*.45,my=y+ay*.45,mz=z+az*.45;
   for(const[qx,qz]of[[px,pz],[dx,dz]])tri([x,y,z,c2],[mx+qx*b,my,mz+qz*b,c0],[x+ax,y+ay,z+az,c1]),tri([x,y,z,c2],[x+ax,y+ay,z+az,c1],[mx-qx*b,my,mz-qz*b,c0])}}
 /* Häuser: Balken als dunkles Eichenholz statt Schwarz, Dachpfannen und Ziegel nicht mehr einer wie der andere, auf alten Pfannen etwas Flechte. pi = Farbe der Palette, d = Helligkeit, near = nah genug */
 // Grundton, gilt auf jede Entfernung
 const TON=`if(uNeu>.5){int p0=int(floor(vMapUv.x*4.))+4*int(floor((1.-vMapUv.y)*4.));if(p0==1)diffuseColor.rgb=diffuseColor.rgb*1.75+vec3(.0065,.0025,.0005);else if(p0==3)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(dot(diffuseColor.rgb,vec3(.45,.45,.1)))*vec3(1.75,.74,.52),.42);}`;
 const HAUS=`if(uNeu>.5){
 if(pi==3&&kz>1999.){vec2 q=vG.xy/vec2(.25,.6);float h=h21(vec2(floor(q.x),sd+3.1)),l=vn2(vSnP.xz*1.1+vSnP.y*.7);vec3 c0=diffuseColor.rgb;
  c0*=h<.16?vec3(.66,.62,.66):h<.30?vec3(1.06,1.42,1.25):h<.40?vec3(.82,.95,1.1):vec3(1.);c0=mix(c0,vec3(.20,.19,.12),smoothstep(.62,.82,l*.7+vn2(g*5.)*.3)*.38);diffuseColor.rgb=mix(diffuseColor.rgb,c0,near);}
 else if(pi==4&&kz>1999.){vec2 q=vG.xy/vec2(.24,.34);q.x+=.5*mod(floor(q.y),2.);vec2 f=fract(q);float h=h21(floor(q)+sd),fu=min(min(f.x,1.-f.x)*.7,f.y);vec3 c0=mix(diffuseColor.rgb,vec3(dot(diffuseColor.rgb,vec3(.3,.5,.2)))*vec3(1.02,1.05,1.12),.5)*(1.25+.55*(h-.5));c0*=h<.12?vec3(1.12,1.02,.84):vec3(1.);c0*=mix(.45,1.,smoothstep(.0,.07,fu))*(.88+.2*f.y);c0=mix(c0,vec3(.13,.15,.08),smoothstep(.66,.84,vn2(vSnP.xz*1.3+3.)*.7+vn2(g*5.)*.3)*.5);diffuseColor.rgb=mix(diffuseColor.rgb,c0,near);}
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
 function licht(S,H,night,gold,E,COL){if(!AN)return;const t=(1-night)*(.35+.65*E.sunK)*(1-.6*E.snow);H.intensity+=.78*t;S.intensity*=1-.07*t;H.color.lerp(COL.skyDusk,.22*t*(1-gold));
  // Mondnacht: alles bleibt blau und dunkel, aber man erkennt Wiese, Zaun und Baum auch ohne Lampe
  if(night>0){const m=night*(1-.85*E.snow);H.intensity+=.88*m;S.intensity+=.65*m;H.color.lerp(MOND,.45*night);H.groundColor.lerp(MONDB,.6*night)}}
 const MOND=new THREE.Color(0x8ea6f0),MONDB=new THREE.Color(0x3b4f8c);
 // Lampen, Fenster und Lichtflecken gehen schon in der Dämmerung an, nicht erst im Dunkeln
 const lampe=(night,el,h)=>AN&&h>12?Math.max(night,.9*(1-sst(.05,.24,Math.max(el,0)))):night;
 /* ---------- BÄUME ----------
    Laub: Auf jeder Blattkarte saßen zehn einfarbige Riesenblätter. Jetzt sind es viele kleine mit Mittelader, hellem Rand und Schatten am Stiel. Die Farbe bleibt im Mittel gleich, damit Jahreszeiten und Bäume weiter stimmen */
 let lt=null;function laub(alt){if(!AN)return alt;if(lt)return lt;const N=512,c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d');let s=7;const z=()=>{s=(s*16807)%2147483647;return s/2147483647};
  g.fillStyle='rgba(74,104,2,0.004)';g.fillRect(0,0,N,N);const B=[];for(let i=0;i<64;i++){const a=i*2.39996,r=Math.sqrt((i+.5)/64)*N*.415;B.push([N/2+Math.cos(a)*r+(z()-.5)*22,N/2+Math.sin(a)*r+(z()-.5)*22,a+(z()-.5)*1.7,(.82+z()*.42)*44,z()])}B.sort((a,b)=>Math.hypot(b[0]-N/2,b[1]-N/2)-Math.hypot(a[0]-N/2,a[1]-N/2)+(a[4]-b[4])*60);
  for(const[x,y,a,l,q]of B){const k=.74+q*.5,C=(f,m=1)=>`rgb(${Math.round(Math.min(255,88*k*f*m))},${Math.round(Math.min(255,122*k*f))},${Math.round(6*k*f)})`;g.save();g.translate(x,y);g.rotate(a);const w=l*.33,P=()=>{g.beginPath();g.moveTo(-l*.5,0);g.bezierCurveTo(-l*.26,-w*1.25,l*.2,-w*1.15,l*.55,0);g.bezierCurveTo(l*.2,w*1.15,-l*.26,w*1.25,-l*.5,0)};
   const G=g.createLinearGradient(-l*.5,0,l*.55,0);G.addColorStop(0,C(.6));G.addColorStop(.45,C(1));G.addColorStop(1,C(1.22,1.05));P();g.fillStyle=G;g.fill();g.lineWidth=2.2;g.strokeStyle=C(.55);g.stroke();
   g.save();P();g.clip();g.fillStyle=C(1.2,1.04);g.globalAlpha=.5;g.beginPath();g.moveTo(-l*.5,0);g.lineTo(l*.55,0);g.lineTo(l*.2,-w*1.4);g.lineTo(-l*.3,-w*1.4);g.fill();g.globalAlpha=.75;g.strokeStyle=C(1.45,1.1);g.lineWidth=1.8;g.beginPath();g.moveTo(-l*.45,0);g.lineTo(l*.45,0);g.stroke();g.globalAlpha=.4;g.lineWidth=1.1;for(let i=-1;i<3;i++)for(const v of[-1,1]){g.beginPath();g.moveTo(i*l*.14-l*.06,0);g.lineTo(i*l*.14+l*.09,v*w*.8);g.stroke()}g.restore();g.restore()}
  lt=new THREE.CanvasTexture(c);lt.colorSpace=THREE.SRGBColorSpace;lt.flipY=alt?alt.flipY:false;lt.anisotropy=4;return lt}
 // Fichtenzweig: Haupttrieb, Seitentriebe und einzelne Nadeln statt einer glatten Blattfläche. Umriss und Farbe im Mittel wie vorher
 let nt=null;function nadel(alt){if(!AN)return alt;if(nt)return nt;const N=1024,c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d');let s=11;const z=()=>{s=(s*16807)%2147483647;return s/2147483647};g.fillStyle='rgba(48,92,20,0.004)';g.fillRect(0,0,N,N);g.lineCap='round';
  const X0=.492*N,ub=.945*N,uo=.045*N,W=y=>{const v=y/N;return(v<.56?.035+.235*Math.pow(v/.56,.92):.27-.18*Math.pow((v-.56)/.39,1.15))*N};
  const zweig=(x0,y0,x1,y1,l0,l1,hell)=>{const dx=x1-x0,dy=y1-y0,L=Math.hypot(dx,dy),a=Math.atan2(dy,dx),n=Math.round(L/3.4);g.strokeStyle='rgb(40,78,18)';g.lineWidth=l0*.8;g.beginPath();g.moveTo(x0,y0);g.lineTo(x0+dx*.86,y0+dy*.86);g.stroke();
   for(let r=0;r<2;r++)for(let i=0;i<n;i++)for(const q of[-1,1]){const u=(i+z()*.8)/n,l=(l0+(l1-l0)*u)*(.75+z()*.45),w=a+q*(.62+z()*.35-u*.25),x=x0+dx*u,y=y0+dy*u,k=(r?1:.6)*(.82+z()*.42)*(hell||1)*(.72+.85*u*u);g.strokeStyle=`rgb(${Math.round(82*k)},${Math.round(150*k)},${Math.round(38*k)})`;g.lineWidth=2.1+z()*1.2;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(w)*l,y+Math.sin(w)*l);g.stroke()}
   g.strokeStyle='rgb(92,62,32)';g.lineWidth=2.6;g.beginPath();g.moveTo(x0,y0);g.lineTo(x0+dx*.9,y0+dy*.9);g.stroke()};
  const T=[];for(let i=0;i<15;i++){const y=ub-(ub-uo)*(.02+i/15*.92);for(const q of[-1,1])T.push([y+(z()-.5)*16+(q>0?24:0),q,i])}
  for(const[y,q,i]of T){const w=W(y)*(.86+z()*.26),x1=X0+q*w,y1=Math.max(uo,y-w*(.62+.1*z())),k=.86+.24*z();for(let j=1;j<4&&w>110;j++){const u=.22+j*.2,x=X0+(x1-X0)*u,yy=y+(y1-y)*u,l=w*(.30-.05*j);for(const p of[-1,1]){const b=Math.atan2(y1-y,x1-X0)+p*.72;zweig(x,yy,x+Math.cos(b)*l,yy+Math.sin(b)*l,17,11,k*.92)}}zweig(X0,y,x1,y1,24,13,k)}
  zweig(X0,ub,X0,uo,26,15,.74);g.strokeStyle='rgb(78,52,26)';g.lineWidth=8;g.beginPath();g.moveTo(X0,ub);g.lineTo(X0,N*.12);g.stroke();
  nt=new THREE.CanvasTexture(c);nt.colorSpace=THREE.SRGBColorSpace;nt.flipY=alt?alt.flipY:false;nt.anisotropy=4;return nt}
 // Rinde: unten Moos und Schatten am Boden, nach oben sauber
 const RINDE='float mz=sin(vWP.x*3.1+vWP.y*2.3)*sin(vWP.z*3.7-vWP.y*1.9);diffuseColor.rgb*=mix(.62,1.,smoothstep(-.05,.55,vWP.y));float mk=smoothstep(.95,.05,vWP.y+mz*.35)*smoothstep(-.2,.5,normalize(vWN).z*.5+mz*.7+.25);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.10,.165,.03)*(.8+.4*mz),mk*.75);';
 // Abstand jedes Bodenpunkts zum Wasser, gemerkt als 3 minus Meter (0 = weit weg)
 function rand(g,a,brookQ,BR){if(!AN)return;const p=g.attributes.position,n=p.count,b=new Float32Array(n),T=LAYOUT.ponds.filter(q=>q.area===a);
  for(let i=0;i<n;i++){const x=p.getX(i),z=p.getZ(i);let d=9;if(a==='hof'&&x>-36&&x<-15)d=brookQ(x,z)-(BR.w/2+.55);for(const q of T)d=Math.min(d,LAYOUT.pd(q,x,z)-q.r-(q.rx?.35:.62));b[i]=Math.max(0,3-d)}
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
 /* ---------- KLEINKRAM AM HOF ----------
    Statt der achteckigen Fässer und glatten Klötze aus dem Paket: Fass mit Dauben, Regentonne, Lattenkisten, Holzeimer, Holzstapel und Schubkarre, für jede Jahreszeit anders gefüllt.
    Stellen und Größe wie bisher (MODELS.DECO sperrt dieselben Wege) */
 const TAU=Math.PI*2,SNW=[1.02,1.03,1.07];
 function fass(b,K,x,z,r,h,o={}){const{C}=K;b.sub(x,0,z,o.ry||0,c=>{const n=15,m=6,R=u=>r*(1-.17*u*u);for(let i=0;i<n;i++){const a=i/n*TAU,t=.86+.09*((i*7)%4);for(let j=0;j<m;j++){const u0=j/m*2-1,u1=(j+1)/m*2-1,ra=(R(u0)+R(u1))/2,g=new THREE.BoxGeometry(TAU*ra/n*.985,h/m*1.02,.05);g.rotateX(Math.atan2(R(u1)-R(u0),h/m));g.translate(0,h*(j+.5)/m,ra-.025);g.rotateY(a);c.g(g,C.wd,0,0,0,0,0,0,1,1,1,[.80*t,.62*t,.46*t])}}
   c.cyl(r*.76,r*.8,h*.84,C.wd2,0,.02,0,20,[.55,.45,.4]);for(const u of[-.86,-.42,.42,.86]){const q=R(u)+.008;c.g(new THREE.TorusGeometry(q,.018,6,30),C.dk,0,h*(u+1)/2,0,Math.PI/2,0,0,1,1,1.7,[1.9,1.85,1.85]);c.boxC(.05,.05,.02,C.dk,Math.sin(.6)*(q+.014),h*(u+1)/2,Math.cos(.6)*(q+.014),0,.6,0,[2.4,2.3,2.3])}
   if(o.wasser){const W=K.SEA==='winter';c.cyl(r*.79,r*.79,.02,W?C.wh:C.gl,0,h*.9,0,24,W?[.72,.86,1]:[.38,.62,.72]);if(W)for(let i=0;i<5;i++)c.orb(.1+.03*(i%3),C.wh,Math.cos(i*2.4)*r*.62,h*.93,Math.sin(i*2.4)*r*.62,1.3,.42,1.1,SNW,8);else for(let i=0;i<3;i++)c.orb(.07,C.lf,Math.cos(i*2.2)*r*.4,h*.92+.012,Math.sin(i*2.2)*r*.4,1,.12,.55,K.SEA==='herbst'?[[4.4,1.1,.3],[3.4,1.5,.3],[4,.6,.3]][i]:[.9,1.15,.7],8);
     // Schöpfkelle hängt am Rand
     c.cylC(.014,.014,.6,C.wd,r*.82,h*.93,.12,.12,0,-.5,7,[1.2,.95,.62]);c.orb(.075,C.wd,r*.70,h*.62,.16,1,.7,1,[.95,.7,.45],10)}
   else{c.cyl(r*.80,r*.80,.03,C.wd,0,h*.955,0,24,[.98,.78,.56]);for(let i=-3;i<=3;i++){const w=2*Math.sqrt(Math.max(.01,(r*.79)**2-(i*r*.225)**2));c.boxC(r*.215,.03,w,C.wd,i*r*.225,h*.985,0,0,0,0,[.98,.76,.54].map(v=>v*(.88+.07*((i+4)%3))))}c.boxC(r*1.45,.04,.1,C.wd2,0,h*1.01,0,0,.3,0,[1.1,.95,.8],.01);c.cylC(.035,.03,.07,C.wd,r*.3,h*1.01,r*.42,0,0,0,9,[1.25,1.05,.75]);
     if(K.SEA==='winter')K.schnee(c,0,h*1.0,0,r*.72)}})}
 function kiste(b,K,x,z,ry,w,h,d,f,t=[1.02,.8,.55]){const{C}=K;b.sub(x,0,z,ry,c=>{const n=Math.max(3,Math.round(h/.17)),s=h/n;c.box(w-.06,.03,d-.06,C.wd,0,.03,0,0,t.map(v=>v*.6));for(const q of[-1,1]){for(let i=0;i<n;i++){const k=.86+.07*((i*5+(q>0?2:0))%4);c.boxC(w,s*.82,.03,C.wd,.006*((i*3)%5-2),.03+s*(i+.5),q*(d/2),0,0,.006*((i*7)%3-1),t.map(v=>v*k),.006);c.boxC(.03,s*.82,d-.03,C.wd,q*(w/2-.015),.03+s*(i+.5),0,0,0,0,t.map(v=>v*k*.96),.006)}
     for(const e of[-1,1]){c.boxC(.06,h+.04,.05,C.wd,q*(w/2-.05),h/2+.01,e*(d/2-.045),0,0,0,t.map(v=>v*.82),.006);for(let i=0;i<n;i++)c.orb(.011,C.dk,q*(w/2-.05),.03+s*(i+.5),e*(d/2+.017),1,1,.5,2.2,5)}}
   if(f)f(c)})}
 function apfel(c,C,x,y,z,r,t,i){c.orb(r,C.rd,x,y,z,1,.92,1,t,11);c.cylC(.006,.009,r*.6,C.wd2,x+.004,y+r*.98,z,.2*Math.sin(i),0,.2*Math.cos(i),5,.8);if(i%3===0)c.orb(r*.42,C.lf,x+r*.4,y+r*1.05,z,1.3,.16,.6,1.1,7)}
 function sack(b,K,x,y,z,ry,s,offen){const{C}=K;b.sub(x,y,z,ry,c=>{const t=[.62,.60,.92];c.blob(.34*s,C.st,0,.30*s,0,1,1,.86,t,.07,4,3);c.blob(.30*s,C.st,.02,.14*s,.01,1.16,.5,1.02,t.map(v=>v*.95),.08,7,3);c.cylC(.10*s,.17*s,.12*s,C.st,0,.62*s,0,0,0,.05,12,t);c.g(new THREE.TorusGeometry(.105*s,.018*s,6,16),C.wd,0,.665*s,0,Math.PI/2,0,0,1,1,1,[.9,.62,.36]);for(let i=0;i<9;i++){const a=i/9*TAU;c.boxC(.075*s,.12*s,.02*s,C.st,Math.cos(a)*.115*s,.735*s,Math.sin(a)*.115*s,Math.sin(a)*.35,-a+Math.PI/2,0,t.map(v=>v*(1+.1*(i%2))),.008)}
    c.boxC(.2*s,.16*s,.012,C.wh,0,.33*s,.297*s,-.06,0,.04,[.86,.8,.68],.005);c.boxC(.012*s,.1*s,.014,C.gn,0,.33*s,.305*s,-.06,0,.04,1.4);for(const q of[-1,1])for(let i=0;i<3;i++)c.orb(.018*s,C.st,q*.022*s,(.34+i*.025)*s,.305*s,.7,1.2,.4,[.9,.62,.2],6)})}
 function holz(b,K,x,y,z,ry,l,r,i){const{C}=K;b.sub(x,y,z,ry,c=>{const t=[[.92,.78,.66],[.80,.68,.58],[1.05,.86,.7]][i%3];c.cylC(r,r*1.04,l,C.wd2,0,0,0,0,0,Math.PI/2,12,t);for(const q of[-1,1]){c.cylC(r*.9,r*.9,.012,C.wd,q*(l/2+.003),0,0,0,0,Math.PI/2,14,[1.35,1.12,.78]);for(const k of[.66,.4,.16])c.g(new THREE.TorusGeometry(r*k,.006,4,16),C.wd,q*(l/2+.011),0,0,0,Math.PI/2,0,1,1,1,[.86,.62,.4])}if(i%2)c.cylC(r*.24,r*.3,r*.5,C.wd2,l*.18,r*.85,r*.35,.5,0,0,7,t)})}
 function karre(b,K,x,z,ry){const{C}=K;b.sub(x,0,z,ry,b=>{const h=[.95,.76,.54];b.box(.8,.05,.94,C.wd,0,.36,0,0,h,.01);for(const q of[-1,1]){for(let i=0;i<2;i++)b.boxC(.045,.145,1.0,C.wd,q*(.43+i*.028),.45+i*.15,0,0,0,-q*.18,h.map(v=>v*(1-.1*i)),.01);b.boxC(.06,.06,1.75,C.wd2,q*.33,.335,-.28,.08,0,0,[1.25,1.0,.75],.02);b.cylC(.036,.036,.2,C.dk,q*.33,.405,-1.12,Math.PI/2-.08,0,0,10,[1.6,1.4,1.3]);b.boxC(.05,.34,.05,C.wd2,q*.33,.17,-.42,0,0,-q*.12,[1.1,.9,.7],.01)}b.boxC(.86,.3,.05,C.wd,0,.52,.49,.22,0,0,h,.01);b.boxC(.82,.2,.05,C.wd,0,.47,-.48,-.15,0,0,h.map(v=>v*.92),.01);
   b.g(new THREE.TorusGeometry(.2,.045,9,24),C.dk,0,.25,.72,0,Math.PI/2,0,1,1,1,[1.3,1.25,1.2]);b.cylC(.05,.05,.12,C.sn,0,.25,.72,0,0,Math.PI/2,10,[.8,.87,.93]);for(let i=0;i<4;i++)b.boxC(.03,.36,.03,C.wd,0,.25,.72,i*Math.PI/4,0,0,[1,.8,.55]);
   const S=K.SEA;if(S==='winter'){for(let i=0;i<7;i++)holz(b,K,0,.45+.13*(i>3?1:0),-.27+.18*(i>3?i-3.6:i),0,.72,.075,i);K.schnee(b,0,.62,0,.3)}
   else if(S==='herbst'){for(let i=0;i<26;i++){const a=i*2.4,q=.38*Math.sqrt(i/26);b.orb(.085,C.lf,Math.cos(a)*q*.85,.50+.2*(1-(q/.4)**2)+.01*(i%3),Math.sin(a)*q,1.2,.2,.75,[[4.4,1.1,.3],[3.6,1.6,.35],[4.2,.6,.3],[2.6,1.2,.35]][i%4],7)}}
   else{b.blob(.36,C.so,0,.45,0,1,.42,1.18,[.62,.5,.4],.14,5,3);for(let i=0;i<9;i++)b.orb(.035,C.so,Math.cos(i*2.4)*.05*i*.7,.585-.012*i,Math.sin(i*2.4)*.05*i*.8,1.2,.8,1,[.8,.62,.46],6);b.cylC(.018,.02,.9,C.wd,.12,.86,-.12,-.35,0,-.2,8,[1.25,1,.68]);b.boxC(.2,.05,.03,C.wd,.20,1.28,-.27,-.35,0,-.2,[1.1,.85,.55],.01);b.boxC(.2,.24,.025,C.sn,.05,.50,.02,-.35,0,-.2,[.62,.66,.7],.01)}})}
 function eimer(b,K,x,z,r,f){const{C}=K;b.sub(x,0,z,.5,c=>{const n=13,h=r*1.7;for(let i=0;i<n;i++){const a=i/n*TAU,g=new THREE.BoxGeometry(TAU*r/n*.95,h,.035);g.rotateX(.13);g.translate(0,h/2,r*.9);g.rotateY(a);c.g(g,C.wd,0,0,0,0,0,0,1,1,1,[.98,.77,.55].map(v=>v*(.86+.07*((i*5)%4))))}c.cyl(r*.86,r*.76,h*.8,C.wd2,0,.02,0,18,[.5,.42,.36]);for(const y of[.2,.78])c.g(new THREE.TorusGeometry(r*(.80+.23*y),.014,6,28),C.dk,0,h*y,0,Math.PI/2,0,0,1,1,1.6,[1.9,1.85,1.85]);
   const W=K.SEA==='winter';c.cyl(r*.88,r*.88,.02,W?C.wh:C.gl,0,h*.84,0,22,W?[.74,.88,1]:[.42,.68,.78]);if(W)c.orb(r*.4,C.wh,r*.35,h*.87,0,1.2,.4,1,SNW,9);for(const q of[-1,1])c.boxC(.05,.13,.04,C.wd,q*r*.99,h+.04,0,0,0,0,[.9,.7,.48],.01);c.g(new THREE.TorusGeometry(r*.98,.014,6,22,Math.PI),C.dk,0,h*.98,0,.95,0,0,1,1,1,[2,1.9,1.9])})}
 function kram(K){if(!AN||typeof GAME==='undefined'||GAME.wild||!GAME.admin)return;const k=Object.create(K,Object.getOwnPropertyDescriptors({get SEA(){return K.SEA},schnee(c,x,y,z,r){const n=7;c.blob(r,K.C.wh,x,y,z,1,.26,1,SNW,.12,3,3);for(let i=0;i<n;i++)c.orb(r*.34,K.C.wh,x+Math.cos(i/n*TAU)*r*.72,y+.01,z+Math.sin(i/n*TAU)*r*.72,1.2,.4,1.1,SNW,8)}}));
  K.jahr(K.A.hof,b=>{const S=K.SEA,C=K.C,W=S==='winter';
   fass(b,k,-17,-10.7,.46,1.08,{wasser:1,ry:.4});fass(b,k,-16.25,-11.95,.42,.98,{ry:1.2});
   kiste(b,k,-15.7,-8.2,.5,.98,.52,.72,c=>{for(let i=0;i<24;i++){const a=i*2.4,q=Math.sqrt(i/24),x=Math.cos(a)*q*.36,z=Math.sin(a)*q*.24,y=.5+.1*(1-q*q);
     if(S==='sommer'){c.blob(.085,C.gr,x,y,z,1,.8,1,[.75,.95,.55],.2,i,1);if(i%2)c.cylC(.03,.012,.2,C.rd,x*1.05,y+.03,z*1.05,1.3,a,0,8,[1.05,1.7,.5])}else if(S==='herbst')apfel(c,C,x,y,z,.088,i%4===1?[1.05,1.9,.6]:[.95+.1*(i%2),.7,.7],i);else if(S==='fruehling'){if(i<12){const X=(i%4-1.5)*.21,Z=(Math.floor(i/4)-1)*.2;c.cyl(.075,.055,.13,C.br,X,.42,Z,10,[1.2,.95,.8]);for(let j=0;j<5;j++){const w=j*1.257+i;c.orb(.055,C.lf,X+Math.cos(w)*.045,.59+.02*(j%2),Z+Math.sin(w)*.045,1,.35,.6,[1.1,1.35,.7],7)}}}
     else if(i<14){c.cylC(.016,.03,.34,C.lf,x*1.1,y+.06,z*1.1,.9*Math.sin(a),0,.9*Math.cos(a),6,[.42,.62,.5]);if(i%3===0)c.orb(.05,C.wd,x,y+.1,z,.8,1.3,.8,[.72,.5,.34],8)}}if(S!=='fruehling')c.box(.86,.38,.6,C.so,0,.04,0,0,[.6,.5,.4]);else c.box(.86,.36,.6,C.so,0,.04,0,0,[.7,.55,.42])});
   eimer(b,k,-12.2,-5.2,.27);
   kiste(b,k,24.35,-11.5,.3,1.25,.72,.95,c=>{c.box(1.1,.62,.8,C.wd2,0,.04,0,0,[.45,.4,.36]);for(let i=0;i<5;i++)c.boxC(.225,.035,.97,C.wd,(i-2)*.24,.755,0,0,0,0,[1.05,.83,.58].map(v=>v*(.88+.07*((i*3)%4))),.006);c.boxC(1.2,.035,.09,C.wd,0,.79,.3,0,0,0,[.85,.66,.44],.006);c.boxC(1.2,.035,.09,C.wd,0,.79,-.3,0,0,0,[.85,.66,.44],.006);if(W)k.schnee(c,.1,.82,0,.4)});
   sack(b,k,24.1,W?.8:.79,-11.6,.5,.85);if(!W)sack(b,k,24.72,.79,-11.35,-.5,.72);
   kiste(b,k,25.72,-10.72,-.4,.82,.5,.64,c=>{c.box(.7,.34,.52,C.so,0,.04,0,0,[.55,.46,.36]);for(let i=0;i<26;i++){const a=i*2.4,q=Math.sqrt(i/26);c.blob(.072+.012*(i%3),C.wd,Math.cos(a)*q*.3,.42+.13*(1-q*q),Math.sin(a)*q*.21,1.25,.85,1,[[1.05,.88,.62],[.95,.76,.5],[1.12,.95,.7]][i%3],.12,i,2)}if(W)k.schnee(c,.05,.55,0,.24)});
   // Holzstapel zwischen zwei Pflöcken
   b.sub(24.6,0,-9.2,.2,c=>{const R=[5,4,3];let y=.13;R.forEach((n,j)=>{for(let i=0;i<n;i++)holz(c,k,.03*Math.sin(i*5+j*3),y,(i-(n-1)/2)*.235,0,1.9+.12*Math.sin(i*7+j),.112+.008*((i+j)%2),i+j);y+=.2});for(const q of[-1,1])c.boxC(.09,.14,1.5,C.wd2,q*.65,.04,0,0,0,0,.9,.01);for(const q of[-1,1])for(const e of[-1,1])c.cylC(.035,.045,.72,C.wd2,q*.65,.33,e*.68,e*.08,0,0,8,1.05);if(W)for(const q of[-.5,0,.5])k.schnee(c,q,.67,0,.3)});
   karre(b,k,-1.5,-7.2,2.4)})}
 /* ---------- FELDER, STALL, REBEN ---------- */
 const H1=i=>{const v=Math.sin(i*127.1+11.7)*43758.5453;return v-Math.floor(v)};
 // Acker: Furchen aus krümeliger Erde statt glatter Balken. Die Dämme liegen genau dort, wo die Pflanzen stehen (alle .8 m), gleich hoch wie bisher
 function acker(B,C,w,d,k,t,h){const nx=48,nz=22,pos=[],col=[],P=[],F=(x,z,i,j)=>{const u=(x/k+1.6)/.8,r=u-Math.round(u),am=Math.abs(x/k)<2.02?1:0,ho=am*Math.cos(Math.max(-1,Math.min(1,r*2))*Math.PI/2)**.8*.165,rau=.035*Math.sin(x*9.1+z*3.7)*Math.sin(z*8.3-x*2.1)+.038*(H1(i*31+j*7)-.5);const rd=Math.max(0,1-Math.min(w/2-Math.abs(x),d/2-Math.abs(z))/.07);return h-.05+(ho+rau)*(1-rd*.8)};
  for(let j=0;j<=nz;j++){const row=[];for(let i=0;i<=nx;i++){const x=-w/2+w*i/nx,z=-d/2+d*j/nz+(j&&j<nz?(H1(i*3+j*91)-.5)*.08:0);row.push([x,F(x,z,i,j),z])}P.push(row)}
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const a=P[j][i],b=P[j][i+1],c=P[j+1][i],e=P[j+1][i+1];for(const v of(i+j)%2?[a,c,b,b,c,e]:[a,c,e,a,e,b])pos.push(...v)}
  const g=mergeVertices((()=>{const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));return q})(),1e-4);g.computeVertexNormals();const n0=B.list.length;B.g(g,C.so,0,0,0,0,0,0,1,1,1,t);
  const G=B.list[n0],p=G.attributes.position,q=G.attributes.color;for(let i=0;i<p.count;i++){const m=.72+.62*sst(h-.06,h+.12,p.getY(i))+.12*(H1(Math.round(p.getX(i)*40)*13+Math.round(p.getZ(i)*40))-.5);q.setXYZ(i,q.getX(i)*m*1.04,q.getY(i)*m,q.getZ(i)*m*.95)}
  for(let i=0;i<58;i++){const x=(H1(i+3)-.5)*(w-.3),z=(H1(i*7+1)-.5)*(d-.3),s=.026+.034*H1(i*5+2);B.blob(s,C.so,x,F(x,z,i,i)+s*.25,z,1.25,.8,1,t*(.85+.5*H1(i*11)),.25,i,0)}
  for(let i=0;i<13;i++){const x=(H1(i*17+5)-.5)*(w-.4),z=(H1(i*29+3)-.5)*(d-.4),s=.022+.02*H1(i);B.orb(s,C.sn,x,F(x,z,i,i)+s*.2,z,1.2,.7,1,[.85,.78,.68],6)}}
 // Weizen: neun dünne Halme je Stelle, breiter verteilt, mit echten Ähren, die sich neigen. Höhe wie die alte Form, damit Wachsen und Ernten gleich bleiben
 function weizen(K,st,alt){const{Bd,C}=K;let H=1;if(alt){alt.computeBoundingBox();H=alt.boundingBox.max.y;alt.dispose()}const b=new Bd(false),reif=st===2,n=reif?10:9,Y=new THREE.Vector3(0,1,0);
  for(let i=0;i<n;i++){const a=i*2.4+.4,r=.27*Math.sqrt((i+.3)/n),x=Math.cos(a)*r*1.05,z=Math.sin(a)*r*.82,h=H*(.74+.2*H1(i*3+st)),nei=.10+.12*H1(i*7),w=a+1.2*H1(i),dx=Math.cos(w),dz=Math.sin(w),k=.86+.26*H1(i*13),stT=reif?[.94*k,.72*k,.42*k]:[1.0*k,1.12*k,.62*k],p=reif?C.st:C.lf;
   const P0=[x,0,z],P1=[x+dx*nei*h*.25,h*.55,z+dz*nei*h*.25],P2=[x+dx*nei*h,h*.92,z+dz*nei*h];for(const[A,D,ra,rb]of[[P0,P1,.012,.010],[P1,P2,.010,.007]]){const v=new THREE.Vector3(D[0]-A[0],D[1]-A[1],D[2]-A[2]),l=v.length(),g=new THREE.CylinderGeometry(rb,ra,l,3,1,true);g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(Y,v.normalize()));b.g(g,p,(A[0]+D[0])/2,(A[1]+D[1])/2,(A[2]+D[2])/2,0,0,0,1,1,1,A===P0?stT.map(v=>v*.62):stT)}
   for(let j=0;j<(reif?1:3);j++){const q=.2+.24*j+.06*i%3*.05,ww=w+j*2.2;halm(b,{C},x+dx*nei*h*q*.4,h*q,z+dz*nei*h*q*.4,h*(reif?.3:.46),.03,Math.cos(ww)*1.1,Math.sin(ww)*1.1,reif?[.62,.42,.13]:[.115*k,.30*k,.05])}
   if(st>0){/* Ähre: fünf bis sechs Kränze aus Körnern, darüber Grannen */const m=reif?6:4,L=reif?.24:.15,e=reif?.55:.12;for(let j=0;j<m;j++){const q=j/m,ex=e*q*q*.5,X=P2[0]+dx*(nei*.5*q*L+ex*L),Yy=P2[1]+L*(q-ex*.35),Z=P2[2]+dz*(nei*.5*q*L+ex*L),R=.032*(1-.45*Math.abs(q-.35)*1.6);b.g(new THREE.CylinderGeometry(R*1.12,R*.35,L/m*1.25,5,1),reif?C.st:C.lf,X,Yy,Z,dz*e*q,a+j*.63,-dx*e*q,1,1,1,(reif?[1.08,.80,.40]:[1.2,1.22,.62]).map(v=>v*k*(.92+.14*(j%2))))}
    const X=P2[0]+dx*(nei+e)*L*.5,Yy=P2[1]+L*(1-e*.18),Z=P2[2]+dz*(nei+e)*L*.5;for(let j=0;j<3;j++){const c=j*2.1+a;b.g(new THREE.ConeGeometry(.0045,.15,3,1,true),reif?C.st:C.lf,X+Math.cos(c)*.02,Yy+.05,Z+Math.sin(c)*.02,Math.sin(c)*.25+dz*e,0,-Math.cos(c)*.25-dx*e,1,1,1,reif?[1.1,.86,.5]:[1.2,1.25,.7])}}}
  return b.geo()}
 // Loses Stroh: flacher Haufen, darüber einzelne Halme kreuz und quer
 /* Eine offene Blüte mit einzelnen Blütenblättern und Mitte. n = Richtung, in die sie schaut */
 function bluete(B,C,x,y,z,r,f,sd=0,n=[0,.55,.84]){const m=new THREE.Matrix4(),N=new THREE.Vector3(...n).normalize(),U=new THREE.Vector3(H1(sd)-.5,.2,H1(sd+3)-.5).cross(N).normalize(),V=new THREE.Vector3().crossVectors(N,U),k=5+(sd%2),T=Array.isArray(f[1])?f[1]:[f[1],f[1],f[1]];
  for(let i=0;i<k;i++){const a=i/k*6.283+sd,e=new THREE.Vector3().addScaledVector(U,Math.cos(a)).addScaledVector(V,Math.sin(a)).addScaledVector(N,.28).normalize(),q=new THREE.Vector3().crossVectors(N,e).normalize(),o=new THREE.Vector3().crossVectors(e,q),E=new THREE.Euler().setFromRotationMatrix(m.makeBasis(e,o,q)),h=.86+.2*H1(i*3+sd);
   B.g(new THREE.SphereGeometry(r*.5,6,4),f[0],x+e.x*r*.52,y+e.y*r*.52,z+e.z*r*.52,E.x,E.y,E.z,1.02,.24,.74,T.map(v=>v*h))}
  B.orb(r*.27,C.st,x+N.x*r*.16,y+N.y*r*.16,z+N.z*r*.16,1,1,1,[1.05,.78,.25],6)}
 /* Kissen aus Blättern mit mehreren Blüten in verschiedene Richtungen (Blumenkasten, Kübel) */
 function blumen(B,C,x,y,z,r,f,t,sd,n=3){B.blob(r,C.lf,x,y,z,1,.8,1,t,.2,sd);for(let i=0;i<n;i++){const a=.5+i*6.283/n+H1(sd+i)*1.1,w=i?.5+.35*H1(sd*3+i):.1,d=[Math.cos(a)*w,.8,Math.sin(a)*w+.25],l=Math.hypot(...d);bluete(B,C,x+d[0]/l*r*.98,y+d[1]/l*r*.92,z+d[2]/l*r*.98,r*(.44+.12*H1(sd+i*7)),f,sd+i,d)}}
 /* Milchkanne: Henkel, Wulst und Deckel mit Griff */
 function kanne(B,C,x,z,t){const g=[1.12*t,1.13*t,1.2*t];B.cyl(.2,.195,.46,C.sn,x,0,z,16,g);B.cyl(.206,.206,.035,C.sn,x,.03,z,16,g.map(v=>v*.86));B.cyl(.206,.206,.03,C.sn,x,.42,z,16,g.map(v=>v*1.1));B.cyl(.115,.2,.14,C.sn,x,.46,z,16,g);B.cyl(.112,.112,.09,C.sn,x,.59,z,14,g.map(v=>v*.92));B.cyl(.14,.135,.05,C.sn,x,.67,z,16,g.map(v=>v*1.12));B.cyl(.09,.13,.025,C.sn,x,.72,z,14,g);B.cylC(.014,.014,.13,C.sn,x,.775,z,0,.4,Math.PI/2,6,g.map(v=>v*.8));for(const q of[-1,1])B.cylC(.012,.012,.04,C.sn,x+q*.05*Math.cos(.4),.757,z-q*.05*Math.sin(.4),0,0,0,6,g.map(v=>v*.8));
  for(const q of[-1,1])B.g(new THREE.TorusGeometry(.075,.015,6,12,Math.PI),C.sn,x+q*.155,.535,z,0,0,-q*(Math.PI/2+.45),1,1,1,g.map(v=>v*.78))}
 /* Einzelne Halme, die aus einem eckigen Ballen herausstehen */
 function halmrand(B,C,x,y,z,w,h,d,ry,n,sd){const c=Math.cos(ry),s=Math.sin(ry);for(let i=0;i<n;i++){const f=i%3,u=H1(i*3+sd)-.5,v=H1(i*5+sd)-.5,q=f===0?[u*w,h*.99,v*d]:f===1?[u*w,(v+.5)*h,d/2]:[(i%2?1:-1)*w/2,(v+.5)*h,u*d],l=.08+.12*H1(i*7+sd);B.boxC(l,.008,.01,C.st,x+q[0]*c+q[2]*s,y+q[1],z-q[0]*s+q[2]*c,(H1(i)-.5)*1.4,H1(i*11+sd)*6.28,(H1(i*13+sd)-.5)*1.1,[[1.05,.84,.5],[.88,.68,.38],[1.15,.96,.62]][i%3])}}
 /* Eckiger Strohballen: Lagen aus gepresstem Stroh, zwei Bindfäden, die leicht einschneiden, und abstehende Halme */
 function quader(B,C,x,y,z,w,h,d,ry,sd=0){B.sub(x,y,z,ry,b=>{const n=5;for(let i=0;i<n;i++){const k=.92+.12*H1(i*3+sd),e=.02*(H1(i+sd)-.5);b.boxC(w-.02+e,h/n+.012,d-.02-e,C.st,0,(i+.5)*h/n,0,0,0,0,[.92*k,.72*k,.42*k],i===0||i===n-1?.045:.02)}
   for(const q of[-.24,.24]){for(const y of[.004,h-.004])b.boxC(.022,.014,d+.012,C.wd,q*w,y,0,0,0,0,[1.25,1.05,.75]);for(const o of[-1,1])b.boxC(.022,h,.014,C.wd,q*w,h/2,o*(d/2+.004),0,0,0,[1.25,1.05,.75])}
   halmrand(b,C,0,0,0,w,h,d,0,Math.round(110*w*d+22),sd)})}
 /* Fußmatte aus Kokosfaser mit dunklem Rand und Fransen */
 function matte(B,C,x,y,z,w,d,t){B.boxC(w,.03,d,C.wd,x,y+.015,z,0,0,0,[.72,.5,.34],.008);B.boxC(w-.14,.036,d-.14,C.st,x,y+.018,z,0,0,0,[.78,.56,.32],.008);for(const q of[-1,1])B.boxC(w*.62,.04,.028,C.rd,x,y+.02,z+q*d*.24,0,0,0,t||[.8,.5,.42],.006);
  const n=Math.round(d/.045);for(const q of[-1,1])for(let i=0;i<n;i++)B.boxC(.05,.01,.016,C.st,x+q*(w/2+.02),y+.012,z-d/2+(i+.5)*d/n,0,(H1(i+q)-.5)*.5,q*-.15,[.86,.66,.4])}
 /* Apfel mit Stiel und Blatt */
 function apfel(B,C,x,y,z,r,t,sd){B.orb(r,C.rd,x,y,z,1.02,.92,1.02,t,12);B.cylC(r*.07,r*.09,r*.55,C.wd2,x,y+r*1.02,z,.25*(H1(sd)-.5),0,.5*(H1(sd+2)-.5),5,.8);if(sd%2===0)B.g(new THREE.SphereGeometry(r*.34,6,4),C.lf,x+r*.32,y+r*1.08,z,.2,H1(sd)*6,.3,1.1,.18,.55,[.9,1.1,.7])}
 /* Heuhaufen: dunkler Kern, darüber einzelne Halme, die der Rundung folgen und am Rand herunterhängen. Gleiche Angaben wie blob() */
 function heu(B,C,r,x,y,z,sx,sy,sz,t,sd){const N=Math.round(46+r*90),k=t||[1,.9,.58];B.blob(r*.93,C.st,x,y,z,sx,sy,sz,k.map(v=>v*.72),.22,sd,3);
  for(let i=0;i<N;i++){const u=(i+.5)/N,w=i*2.4+sd,p=Math.acos(1-u*1.12),R=1+.05*H1(i*3+sd),nx=Math.sin(p)*Math.cos(w),ny=Math.cos(p),nz=Math.sin(p)*Math.sin(w),l=(.16+.2*H1(i*5+sd))*Math.min(1.25,.6+r),q=H1(i*7+sd)*6.28,f=[[1.02,.82,.5],[.88,.68,.4],[1.12,.94,.62],[.96,.84,.46]][i%4];
   /* Richtung in der Fläche: Gemisch aus Falllinie und quer */const a=Math.cos(q)*.75,b=Math.sin(q),X=[Math.cos(p)*Math.cos(w)*a-Math.sin(w)*b,-Math.sin(p)*a,Math.cos(p)*Math.sin(w)*a+Math.cos(w)*b],m=new THREE.Matrix4(),e=new THREE.Vector3(...X).normalize(),n=new THREE.Vector3(nx,ny,nz),v=new THREE.Vector3().crossVectors(n,e).normalize();n.crossVectors(e,v);const E=new THREE.Euler().setFromRotationMatrix(m.makeBasis(e,n,v));
   B.boxC(l,.012,.017,C.st,x+nx*r*sx*R,y+ny*r*sy*R,z+nz*r*sz*R,E.x,E.y,E.z,f)}}
 function stroh(B,C,x,z,rx,rz,n,sd){B.blob(1,C.st,x,.0,z,rx*.86,.13,rz*.86,[.70,.54,.30],.16,sd,3);for(let i=0;i<n;i++){const a=i*2.4+sd,r=Math.sqrt((i+.5)/n)*(1+.14*H1(i)),y=.14*(1-r*r*.8)+.012,l=.2+.2*H1(i*3+sd),w=H1(i*7+sd)*6.28;B.boxC(l,.011,.015,C.st,x+Math.cos(a)*r*rx,Math.max(.018,y),z+Math.sin(a)*r*rz,.1*(H1(i)-.5),w,.34*(H1(i*5)-.5),[[1.02,.80,.46],[.86,.66,.36],[1.12,.92,.58]][i%3])}}
 /* Der alte Bulldog: Reifen mit Stollen, Schwungrad, Glühkopf, Auspuff mit Deckel, Federsitz, Lenkrad, geschwungene Kotflügel */
 function bulldog(B,K){const{C,SEA,ast}=K,P2=Math.PI/2,bl=[.42,.60,.98],bd=[.32,.47,.80],rt=[.92,.74,.70],gu=[.62,.60,.62];
  const rad=(x,y,z,R,t,n,s)=>{const D=R-t;B.g(new THREE.TorusGeometry(D,t,12,34),C.dk,x,y,z,0,0,0,1,1,1.12,gu);B.cylC(D-t*.55,D-t*.55,t*1.1,C.rd,x,y,z,P2,0,0,26,rt.map(v=>v*.8));B.g(new THREE.TorusGeometry(D-t*.72,t*.17,7,30),C.rd,x,y,z+s*t*.7,0,0,0,1,1,1,rt);B.cylC(D*.34,D*.42,t*.9,C.rd,x,y,z+s*t*.5,s*P2,0,0,18,rt);B.cylC(D*.16,D*.2,t*.5,C.st,x,y,z+s*t*1.05,s*P2,0,0,14,[1.1,.8,.32]);
   for(let i=0;i<6;i++){const a=i*TAU/6;B.orb(R*.035,C.dk,x+Math.cos(a)*D*.27,y+Math.sin(a)*D*.27,z+s*t*.98,1,1,.6,1.6,6)}
   for(let i=0;i<n;i++)for(const q of[-1,1]){const a=(i+(q>0?.5:0))/n*TAU;B.boxC(t*.42,t*.34,t*1.25,C.dk,x+Math.cos(a)*(R-.01),y+Math.sin(a)*(R-.01),z+q*t*.52,0,q*.42,a-P2,gu.map(v=>v*.85),.015)}};
  for(const s of[-1,1]){rad(-.55,.8,s*.78,.8,.19,16,s);rad(1.35,.42,s*.62,.42,.1,14,s);
   // Kotflügel: ein Bogen über dem Hinterrad mit umgelegter Kante
   for(let i=0;i<9;i++){const a=.35+i/8*2.25,r=.93;B.boxC(.30,.045,.5,C.sl,-.55+Math.cos(a)*r,.8+Math.sin(a)*r,s*.8,0,0,a+P2,bl,.015);B.boxC(.30,.09,.035,C.sl,-.55+Math.cos(a)*(r-.03),.8+Math.sin(a)*(r-.03),s*1.05,0,0,a+P2,bd,.012)}
   B.boxC(.5,.05,.4,C.dk,.1,.52,s*.55,0,0,0,1.2,.015);B.boxC(.05,.3,.05,C.dk,.1,.66,s*.4,0,0,0,1.2,.01)}
  B.cylC(.07,.07,1.5,C.dk,-.55,.8,0,P2,0,0,12,1.3);B.cylC(.055,.055,1.2,C.dk,1.35,.42,0,P2,0,0,12,1.3);B.boxC(.16,.3,.22,C.sl,1.35,.58,0,0,0,0,bd,.04);
  // Rumpf: Getriebe, Motorblock, Haube mit Nietenbändern, vorn der Glühkopf
  B.boxC(1.0,.62,.62,C.sl,-.45,.92,0,0,0,0,bd,.09);B.boxC(1.55,.34,.52,C.sl,.72,.72,0,0,0,0,bd,.07);B.cylC(.40,.40,1.5,C.sl,.72,1.06,0,0,0,P2,30,bl);B.orb(.4,C.sl,1.46,1.06,0,.42,1,1,bl,24);
  for(const x of[.08,.72,1.32]){B.g(new THREE.TorusGeometry(.405,.024,7,34),C.sl,x,1.06,0,0,P2,0,1,1,1,bd);for(let i=0;i<9;i++){const a=.1+i*.37;B.orb(.018,C.sn,x,1.06+Math.sin(a)*.428,Math.cos(a)*.428,1,1,1,[.9,.95,1.05],6)}}
  B.cylC(.20,.24,.2,C.dk,1.66,1.06,0,0,0,-P2,20,1.5);B.orb(.19,C.dk,1.77,1.06,0,.7,1,1,1.7,18);B.cylC(.05,.05,.14,C.st,1.93,1.06,0,0,0,P2,12,[1.1,.8,.32]);
  for(let i=0;i<6;i++)for(const s of[-1,1])B.boxC(.05,.26,.02,C.dk,.3+i*.11,.98,s*.402,s*.18,0,0,.9,.006);
  B.boxC(.34,.13,.02,C.st,1.0,1.12,.405,-.14,0,0,[1.15,.86,.36],.01);B.boxC(.27,.03,.012,C.dk,1.0,1.12,.42,-.14,0,0,1,.004);
  // Schwungrad mit Speichen, daneben die Riemenscheibe
  B.g(new THREE.TorusGeometry(.33,.055,9,32),C.dk,.25,.95,.55,0,0,0,1,1,1.5,1.35);for(let i=0;i<6;i++){const a=i*TAU/6;B.cylC(.024,.032,.3,C.dk,.25+Math.cos(a)*.16,.95+Math.sin(a)*.16,.55,0,0,a-P2,7,1.35)}B.cylC(.075,.075,.2,C.sn,.25,.95,.55,P2,0,0,14,[.8,.84,.9]);B.cylC(.2,.2,.16,C.sn,.25,.95,-.52,P2,0,0,24,[.62,.66,.72]);
  // Auspuff mit Deckel, zwei Scheinwerfer
  B.cylC(.055,.065,.95,C.dk,1.0,1.85,.0,0,0,0,14,1.3);B.cylC(.10,.10,.34,C.dk,1.0,1.75,0,0,0,0,18,1.55);for(const y of[1.58,1.92])B.cylC(.108,.108,.025,C.dk,1.0,y,0,0,0,0,18,2.2);B.cylC(.085,.085,.018,C.dk,1.04,2.36,0,0,0,.5,14,1.8);
  for(const s of[-1,1]){B.boxC(.05,.22,.05,C.dk,1.3,1.42,s*.27,s*.3,0,0,1.2,.01);B.cylC(.115,.07,.15,C.sl,1.36,1.55,s*.31,0,0,-P2,20,bl);B.cylC(.098,.098,.02,C.wh,1.44,1.55,s*.31,0,0,-P2,20,[1,.98,.86]);B.g(new THREE.TorusGeometry(.105,.016,7,22),C.sn,1.44,1.55,s*.31,0,P2,0,1,1,1,[1.15,1.18,1.25])}
  // Fahrerplatz: Lenkrad, Federsitz mit Kissen, Hebel, Trittblech, Anhängerkupplung
  ast(B,[[-.02,1.2,0],[-.22,1.55,0],[-.32,1.72,0]],.032,.026,C.dk,1.4,8);B.sub(0,0,0,0,b=>{b.g(new THREE.TorusGeometry(.24,.026,8,28),C.dk,-.33,1.74,0,P2,-.52,0,1,1,1,1.15);for(let i=0;i<3;i++)b.boxC(.42,.018,.03,C.dk,-.33,1.735,0,0,i*TAU/6,-.52,1.5,.006)});
  ast(B,[[-.75,1.16,0],[-1.0,1.24,0],[-1.02,1.40,0],[-.9,1.48,0]],.035,.03,C.dk,1.5,8);B.orb(.25,C.dk,-.88,1.52,0,1,.24,1.05,1.7,18);B.boxC(.1,.2,.42,C.dk,-1.1,1.6,0,0,0,.25,1.6,.05);B.orb(.21,C.rd,-.87,1.585,0,1,.24,1.05,[.75,.62,.60],16);
  for(const[z,x,t]of[[.2,-.2,C.rd],[-.2,-.28,C.dk],[.3,-.4,C.dk]]){ast(B,[[x,1.18,z],[x-.03,1.35,z],[x-.1,1.5,z*1.1]],.015,.013,C.dk,1.4,6);B.orb(.036,t,x-.1,1.52,z*1.1,1,1,1,1,10)}
  B.boxC(.26,.07,.16,C.dk,-1.12,.72,0,0,0,0,1.4,.015);B.g(new THREE.TorusGeometry(.07,.022,7,16),C.dk,-1.28,.72,0,P2,0,0,1,1,1,1.6);
  if(SEA==='winter'){for(const s of[-1,1])B.blob(.3,C.wh,-.55,1.76,s*.8,1.2,.22,.85,SNW,.1,3,3);B.blob(.3,C.wh,.8,1.46,0,1.9,.24,.9,SNW,.1,5,3)}
  else{K.tufts(B,-1.3,-.2,.75,1.0,7,23,.16,.36);K.tufts(B,1.0,1.7,.6,.8,5,24,.14,.3)}}
 // Brennholz unter Dach: gespaltene und runde Scheite mit Rinde, Jahresringen, Hackklotz mit Axt
 function holzstapel(B,K){const{C,SEA}=K,P2=Math.PI/2;
  for(let r=0;r<7;r++)for(let i=0;i<14;i++){const h=H1(i*7+r*31),h2=H1(i*3+r*17),x=-1.17+i*.18+(r%2)*.05,y=.16+r*.165,k=h<.55,R_=.078+.024*h2,L=.86+.12*H1(i+r*5),zz=.03*(h2-.5);B.sub(x,y,zz,0,b=>{const n=k?3:10,a=h*6;b.cylC(R_*(k?1.18:1),R_*(k?1.18:1),L,C.wd2,0,0,0,P2,a,0,n,[.60,.50,.44]);const q=.80+.32*h2;for(const s of[-1,1]){b.cylC(R_*(k?1.08:.9),R_*(k?1.08:.9),.012,C.wd,0,0,s*(L/2+.003),P2,a,0,n,[1.18*q,.95*q,.64*q]);if(!k)b.cylC(R_*.42,R_*.42,.014,C.wd,0,0,s*(L/2+.005),P2,a,0,8,[.92*q,.68*q,.42*q])}})}
  for(const s of[-1,1])for(const z of[-.42,.42])B.boxC(.11,z>0?1.62:1.42,.11,C.wd,s*1.36,z>0?.81:.71,z,0,s*.03,0,[.70,.58,.48],.02);for(const z of[-.34,.34])B.boxC(2.7,.08,.1,C.wd,0,.05,z,0,0,0,[.62,.50,.42],.015);
  for(const s of[-1,1])B.boxC(.07,.07,1.0,C.wd,s*1.36,1.5,0,-.2,0,0,[.70,.58,.48],.012);for(let i=0;i<9;i++)B.boxC(.33,.045,1.32,C.wd,-1.36+i*.34,1.575+.01*(i%2),0,-.2,0,.012*((i%3)-1),[.78,.66,.55].map(v=>v*(.88+.08*((i*2)%3))),.012);for(const z of[-.35,.35])B.boxC(3.0,.04,.07,C.wd,0,1.62-z*-.2,z,-.2,0,0,[.62,.50,.42],.01);
  if(SEA==='winter')for(let i=0;i<5;i++)B.boxC(.62,.07,1.3,C.wh,-1.24+i*.62,1.64+.006*(i%2),0,-.2,0,0,SNW,.03);
  B.sub(1.05,0,1.05,.4,b=>{b.cylC(.27,.31,.44,C.wd2,0,.22,0,0,0,0,14,[.66,.54,.46]);b.cylC(.255,.255,.012,C.wd,0,.445,0,0,0,0,14,[1.12,.9,.62]);for(const r of[.19,.11])b.g(new THREE.TorusGeometry(r,.007,5,20),C.wd,0,.452,0,P2,0,0,1,1,1,[.72,.52,.34]);b.cylC(.02,.024,.62,C.wd,.2,.72,0,0,0,-.62,8,[1.1,.86,.58]);b.boxC(.2,.13,.035,C.sn,-.0,.50,0,0,0,-.62,[.86,.9,.96],.01)});
  for(let i=0;i<14;i++)B.boxC(.05+.07*H1(i),.014,.03,C.wd,.45+1.1*H1(i*3),.015,.75+.75*H1(i*5),0,H1(i*7)*6,0,[1.15,.95,.66],.004)}
 // Farn: gebogene Wedel mit einzelnen Fiedern statt großer Dreiecke, in der Mitte junge Triebe
 function farn(B,K,sd){const{C,SEA}=K,t=SEA==='herbst'?[.42,.19,.03]:SEA==='winter'?[.27,.15,.05]:SEA==='fruehling'?[.10,.30,.04]:[.065,.225,.03],W=SEA==='winter',n=W?6:9,P=[],N=[],Q=[];
  for(let i=0;i<n;i++){const a=i/n*TAU+.5*H1(i+sd*9),l=.74+.28*H1(i*3+sd),c=Math.cos(a),s=Math.sin(a),h=W?.12:.40+.14*H1(i*5+sd),f=.78+.42*H1(i*7+sd),M=17,at=u=>[c*u*l,(W?.05:.03)+Math.sin(u*2.35)*h,s*u*l],put=(p,k)=>{P.push(...p);N.push(c*.25,1,s*.25);Q.push(t[0]*f*k,t[1]*f*k,t[2]*f*k)};
   for(let k=1;k<=M;k++){const u=k/M,o=at(u-.03),e=at(Math.min(1.03,u+.03)),w=.19*Math.pow(Math.sin(Math.PI*Math.min(1,.16+u*.84)),.8)*(1.08-u*.42)+.012,d=l/M;for(const q of[-1,1]){const m=[o[0]+c*d*.50-s*q*w*.45,o[1]+.014,o[2]+s*d*.50+c*q*w*.45],m2=[o[0]-c*d*.14-s*q*w*.5,o[1]+.004,o[2]-s*d*.14+c*q*w*.5],T=[o[0]+c*d*.55-s*q*w,o[1]-.05,o[2]+s*d*.55+c*q*w];const A=[[o,m,m2],[m,T,m2]];for(const[x,y,z]of A){const F=q>0?[x,z,y]:[x,y,z];put(F[0],.72);put(F[1],F[1]===T?1.28:1);put(F[2],F[2]===T?1.28:1)}}
    if(k<M){const b=at(u+.05);put([o[0]-s*.008,o[1]+.006,o[2]+c*.008],.55);put([b[0],b[1]+.006,b[2]],.6);put([o[0]+s*.008,o[1]+.006,o[2]-c*.008],.55)}}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));B.g(g,C.wh,0,0,0,0,0,0,1,1,1,[1,1,1]);const ca=B.list[B.list.length-1].attributes.color.array;for(let i=0;i<Q.length&&i<ca.length;i++)ca[i]*=Q[i]}
 // Strohdach vom Korbhaus: einzelne Halme über der glatten Haube und eine ausgefranste Kante
 function strohhut(c,K,RR,H,hh){const C=K.C,W=K.SEA==='winter',F=[[1.0,.82,.42],[.90,.72,.35],[1.08,.89,.47],[.95,.77,.38]],P2=Math.PI/2;
  for(let i=0;i<92;i++)for(let k=0;k<2;k++){const a=(i+k*.5)/92*TAU,l=.26+.14*H1(i*3+k);c.sub(0,0,0,a,e=>e.cylC(.030,.036,l,C.st,0,H-.02-k*.05,RR-.07,P2+1.0,0,.1*(H1(i+k*50)-.5),5,F[(i*3+k)%4]))}
  if(!W)for(let i=0;i<460;i++){const a=i*2.39996,u=.04+.78*H1(i*5),f=v=>RR*Math.cos(v*P2*.93),y=v=>H+.05+hh*Math.sin(v*P2),v=u+.13,dr=f(v)-f(u),dy=y(v)-y(u),l=Math.hypot(dr,dy)*(1+.5*H1(i));c.sub(0,0,0,a,e=>e.boxC(.020,l*1.25,.018,C.st,0,(y(u)+y(v))/2+.055,(f(u)+f(v))/2+.035,Math.atan2(dr,dy),0,.12*(H1(i*7)-.5),F[i%4],.006))}}
 /* Schnee von nah: weiche Verwehungen mit Licht- und Schattenseite, feine Windrippen, dazu Fährten. Hasen und Rehe laufen je in lockeren Bögen, die Spur hört nirgends plötzlich auf */
 const SCHNEE=`if(uNeu>.5&&uSnow>.01){vec2 w0=vec2(q.x*.8+q.y*.6,q.y*.8-q.x*.6);float d0=vn2(w0*vec2(.22,.55)+7.),d1=vn2(w0*vec2(.22,.55)+vec2(7.03,7.16)),e0=vn2(w0*vec2(1.1,3.6)),e1=vn2(w0*vec2(1.1,3.6)+vec2(.04,.3));snowC*=1.+clamp((d0-d1)*1.5,-.16,.10)+gn*clamp((e0-e1)*.22,-.05,.05)*smoothstep(.35,.7,d0);
if(gn>.01){float sp=0.;
{vec2 t=vec2(q.x*.88+q.y*.47,q.y*.88-q.x*.47);float r=floor(t.y/15.);t.y-=(r+.5)*15.+2.6*sin(t.x*.19+r*2.3)+.7*sin(t.x*.47+r);t.x+=r*.37;float c=floor(t.x/.95);t.x=(t.x/.95-c)*.95;t.y+=.10*(h21(vec2(c,r))-.5);t.y+=0.;
sp=max(sp,smoothstep(1.,.62,length((t-vec2(.62,.075))/vec2(.105,.042))));sp=max(sp,smoothstep(1.,.62,length((t-vec2(.60,-.075))/vec2(.105,.042))));sp=max(sp,smoothstep(1.,.6,length((t-vec2(.36,.02))/vec2(.055,.036))));sp=max(sp,smoothstep(1.,.6,length((t-vec2(.20,-.02))/vec2(.055,.036))));}
{vec2 t=vec2(q.y*.93-q.x*.37,q.x*.93+q.y*.37);float r=floor(t.y/24.);t.y-=(r+.5)*24.+3.2*sin(t.x*.15+r*1.7);float c=floor(t.x/.48);t.x=(t.x/.48-c)*.48-.24;t.y+=(mod(c,2.)-.5)*.17;float g2=abs(t.y)-.026;sp=max(sp,smoothstep(1.,.55,length(vec2(t.x/(.075),g2/.021))));}
snowC=mix(snowC,vec3(.36,.52,.92),sp*.55*gn);}}
`;
 const streu=(B,C,x0,x1,z0,z1,y,n)=>{for(let i=0;i<n;i++){const x=x0+(x1-x0)*H1(i*3+1),z=z0+(z1-z0)*H1(i*7+2);B.boxC(.2+.22*H1(i),.011,.016,C.st,x,y+.05*H1(i*11),z,.16*(H1(i*5)-.5),H1(i*13)*6.28,.3*(H1(i*17)-.5),[[1.05,.82,.46],[.84,.64,.34],[1.15,.95,.6]][i%3])}};
 // Kopfweide im Winter: knorriger Kopf, daraus dünne, gebogene Ruten mit Schnee in den Gabeln statt gerader Stangen
 function kopfweide(B,K,x,z,sd){const{C,ast}=K,t=[.86,.76,.68];B.sub(x,0,z,sd,b=>{ast(b,[[0,-.05,0],[.03,.5,.02],[-.02,1,0],[.02,1.5,.01]],.33,.23,C.wd2,t,11);for(let i=0;i<6;i++){const a=i*1.05,c=Math.cos(a),s=Math.sin(a);ast(b,[[c*.2,.34,s*.2],[c*.33,.10,s*.33],[c*(.52+.12*(i%2)),-.02,s*(.52+.12*(i%2))]],.11,.03,C.wd2,t,7);b.blob(.13+.03*(i%3),C.wd2,c*.25,1.55+.07*(i%3),s*.25,1.1,1,1.1,t.map(v=>v*(.9+.06*i%.2)),.3,i+sd,2)}b.blob(.3,C.wd2,0,1.58,0,1.1,.75,1.05,t,.25,sd+3,3);
   for(let i=0;i<34;i++){const a=i*2.4,k=.10+.85*Math.sqrt((i+.5)/34),l=.85+.55*H1(i+sd),c=Math.cos(a),s=Math.sin(a),h=l*Math.cos(k*.8),o=l*Math.sin(k)*.8,w=.10*(H1(i*3)-.5);ast(b,[[c*.16*k,1.62,s*.16*k],[c*(.2+o*.35)+w,1.68+h*.45,s*(.2+o*.35)-w],[c*(.2+o*.78),1.68+h*.86,s*(.2+o*.78)],[c*(.2+o*1.12)-w,1.68+h*(1.06-.22*k),s*(.2+o*1.12)+w]],.017,.003,C.wd,[[.66,.36,.17],[.74,.46,.20],[.55,.30,.17]][i%3],4);if(i%4===0)b.orb(.035,C.wh,c*(.2+o*.5),1.72+h*.6,s*(.2+o*.5),1.4,.6,1.4,SNW,6)}
   for(let i=0;i<7;i++)b.blob(.13,C.wh,Math.cos(i*.9)*.19*(i?1:0),1.76+.02*(i%2),Math.sin(i*.9)*.19*(i?1:0),1.2,.5,1.2,SNW,.15,i,2)})}
 // Trittstein: unregelmäßige Platte mit gebrochener Kante, am Rand Moos und ein paar Grashalme
 function tritt(B,K,x,z,r,i){const{C,SEA}=K,N=22,P=[],R=a=>r*(1+.09*Math.sin(a*2+i*2)+.06*Math.sin(a*3+i)+.035*Math.sin(a*5+i*3)),t=[[1.04,1,.93],[.92,.92,.93],[1,.94,.85],[.88,.9,.88]][i%4],y=[-.03,.045,.075,.078],q=[1.03,1.0,.93,0],V3=(k,a)=>[Math.cos(a)*R(a)*q[k]*1.08,y[k]+(k===3?0:.006*Math.sin(a*3+i)),Math.sin(a)*R(a)*q[k]*.92];
  for(let k=0;k<3;k++)for(let j=0;j<N;j++){const a=j/N*TAU,c=(j+1)/N*TAU,A=V3(k,a),B_=V3(k,c),D=V3(k+1,a),E=V3(k+1,c);P.push(...A,...D,...B_);if(k<2)P.push(...B_,...D,...E)}let g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g=mergeVertices(g,1e-4);g.computeVertexNormals();B.g(g,C.sn,x,0,z,0,i*1.7,0,1,1,1,t);
  if(SEA!=='winter')for(let j=0;j<11;j++){const a=j*2.4+i,s=R(a-0)*1.0;if(j%3)B.blob(.045,C.lf,x+Math.cos(a)*s*1.05,.012,z+Math.sin(a)*s*.95,1.5,.45,1.2,[.82,.95,.5],.2,j,1);else for(let u=0;u<3;u++)halm(B,K,x+Math.cos(a)*s*1.06+.03*u,0,z+Math.sin(a)*s*.98,.13+.04*u,.018,Math.cos(a+u-1),Math.sin(a+u-1),SEA==='herbst'?[.42,.34,.08]:[.12,.33,.05])}}
 // Reetkante: Traufe und Giebel zeigen die Enden der Halmbündel, ungleich lang und ein wenig ausgefranst
 function reetrand(b,C,H,at,D){const F=[[.74,.58,.34],[.55,.42,.24],[.86,.69,.42],[.64,.52,.32]];for(const q of[-1,1]){const p=at(.90),e=at(1),dx=e[0]-p[0],dy=e[1]-p[1],l=Math.hypot(dx,dy),w=Math.atan2(dy,dx),n=Math.round(D/.085);for(let i=0;i<=n;i++){const z=-D/2+D*i/n,L=l*(1.1+.35*H1(i+(q>0?50:0)));for(let k=0;k<2;k++)b.cylC(.036,.044,L,C.wh,q*(p[0]+dx/l*L*.5+dy/l*k*.075),H+p[1]+dy/l*L*.5-k*.085+.02,z+.02*k,0,0,q*(w+Math.PI/2)+(q>0?0:0),6,F[(i*3+k)%4])}}
  for(const s of[-1,1])for(const q of[-1,1])for(let i=0;i<30;i++){const u=.03+i/30*.93,p=at(u),n=at(u+.02),dx=n[0]-p[0],dy=n[1]-p[1],l=Math.hypot(dx,dy)||1;for(let k=0;k<3;k++)b.cylC(.042,.036,.26+.10*H1(i*3+k),C.wh,q*(p[0]+dy/l*k*.085),H+p[1]-dx/l*k*.085+.015,s*(D/2+.05+.03*H1(i+k*7)),Math.PI/2,0,0,6,F[(i+k*2)%4].map(v=>v*(1-.12*k)))}}
 // Wirsing im Gartenbeet: Blattschalen um einen hellen Kopf
 function kohl(b,K,x,z,r,i){const W=K.SEA==='winter';for(let k=0;k<13;k++){const a=k*2.4+i,q=k/13,e=.35+.75*q;b.g(new THREE.SphereGeometry(r*.55,12,5,0,6.2832,0,1.9),K.C.lf,x+Math.cos(a)*r*(1.0-.75*q),.10+r*(.12+.62*q),z+Math.sin(a)*r*(1.0-.75*q),0,0,0,1,.22+.4*q,1,[(.72+.5*q)*(i%2?1:.8),.95+.32*q,(.72+.2*q)*(i%2?.85:1.05)])}b.orb(r*.45,K.C.lf,x,.10+r*.62,z,1,.85,1,[1.35,1.35,.85],8);if(W)b.orb(r*.6,K.C.wh,x,.12+r*.9,z,1.2,.4,1.2,SNW,9)}
 /* Heinz’ Hof von nah: Scheune mit angelehntem Tor, Gartenbeet, Leiterwagen mit Heu, Bank, Regentonne, Brennholz und Kletterrose. f = halbe Tiefe des Hofs */
 function heinz(B,K,f){const{C,SEA,ast,kanne,tufts,polster}=K,k=Object.create(K,Object.getOwnPropertyDescriptors({get SEA(){return K.SEA},schnee(c,x,y,z,r){c.blob(r,C.wh,x,y,z,1,.26,1,SNW,.12,3,3)}})),W=SEA==='winter',ho=[.86,.70,.52],du=[.70,.58,.48];
  // Scheunentor: innen dunkel mit Heu, ein Flügel steht offen
  B.box(1.9,2.15,.06,C.dk,4.6,.28,2.47,0,.35);for(let i=0;i<16;i++)B.boxC(.5,.012,.016,C.st,4.2+.8*H1(i),.34+.5*H1(i*3)*(i%2),2.54,.2,H1(i*5)*3,.6*(H1(i*7)-.5),[1,.78,.42]);
  for(const q of[-1,1])B.boxC(.14,2.3,.14,C.wd,4.6+q*1.0,1.42,2.52,0,0,0,ho,.02);B.boxC(2.3,.16,.16,C.wd,4.6,2.6,2.53,0,0,0,ho,.02);
  const tor=(x,z,ry)=>B.sub(x,.3,z,ry,b=>{for(let i=0;i<4;i++)b.boxC(.225,2.1,.05,C.rd,-.345+i*.23,1.06,0,0,0,0,[.62,.62,.62].map(v=>v*(.92+.07*((i*3)%3))),.01);for(const y of[.25,1.85])b.boxC(.92,.13,.05,C.wh,0,y,.045,0,0,0,[.95,.92,.85],.01);b.boxC(1.75,.12,.045,C.wh,0,1.05,.045,0,0,1.05,[.95,.92,.85],.01);b.boxC(.05,.05,.12,C.dk,.36,1.05,.07,0,0,0,1.6)});
  tor(4.14,2.56,0);tor(5.62,2.98,-1.15);
  // Beet: Bretterrahmen, krümelige Erde, Wirsing, Ringelblumen
  for(const q of[-1,1]){B.boxC(3.5,.28,.09,C.wd,-4.5,.13,f+1.6+q*1.1,0,0,0,ho,.015);B.boxC(.09,.28,2.3,C.wd,-4.5+q*1.72,.13,f+1.6,0,0,0,ho,.015);for(const e of[-1,1])B.boxC(.13,.4,.13,C.wd,-4.5+q*1.72,.18,f+1.6+e*1.1,0,0,0,du,.02)}
  B.sub(-4.5,.0,f+1.6,Math.PI/2,b=>acker(b,C,2.1,3.34,1,.95,.20));for(let i=0;i<12;i++)B.sub(0,.12,0,0,b=>kohl(b,k,-5.85+(i%6)*.54,f+1.6+(i>5?.42:-.42),.24+.03*(i%3),i));
  if(!W)for(let i=0;i<9;i++){const x=-6.0+i*.375,z=f+1.62+.06*Math.sin(i*4);polster(B,x,.26,z,.10,9,[.95,1.1,.7],i,{l:.1});for(let j=0;j<4;j++)B.orb(.042,C.st,x+.08*Math.cos(j*1.6+i),.37+.02*(j%2),z+.08*Math.sin(j*1.6+i),1,.55,1,j%2?[1.12,.72,.2]:[1.15,.5,.12],9)}
  // Leiterwagen: Speichenräder, schräge Leitern, Heu mit losen Halmen, Deichsel, Gabel
  B.sub(5,0,f+1.8,.2,b=>{for(const x of[-.82,.82]){b.cylC(.04,.04,1.55,C.wd,x,.42,0,Math.PI/2,0,0,9,du);for(const s of[-1,1]){b.g(new THREE.TorusGeometry(.38,.045,8,26),C.wd,x,.42,s*.76,0,0,0,1,1,1,ho);b.g(new THREE.TorusGeometry(.415,.016,5,26),C.dk,x,.42,s*.76,0,0,0,1,1,2.2,2);for(let i=0;i<8;i++)b.boxC(.035,.36,.035,C.wd,x+Math.sin(i*TAU/8)*.19,.42+Math.cos(i*TAU/8)*.19,s*.76,0,0,-i*TAU/8,ho,.006);b.cylC(.08,.08,.14,C.wd,x,.42,s*.78,Math.PI/2,0,0,12,du)}}
   for(let i=0;i<5;i++)b.boxC(2.6,.06,.2,C.wd,0,.80,(i-2)*.215,0,0,0,ho.map(v=>v*(.9+.07*((i*2)%3))),.01);for(const s of[-1,1]){for(const y of[.98,1.38])b.boxC(2.7,.06,.06,C.wd,0,y,s*(.5+.32*(y-.8)),0,0,0,ho,.012);for(let i=0;i<8;i++)b.boxC(.045,.72,.045,C.wd,-1.2+i*.343,1.12,s*.605,s*.31,0,0,du,.01)}
   ast(b,[[-1.2,.62,0],[-1.9,.5,0],[-2.5,.10,.05]],.045,.035,C.wd,ho,7);
   b.blob(.78,C.st,.0,1.18,0,1.45,.62,.78,[.66,.55,.26],.13,4,3);b.blob(.45,C.st,-.45,1.5,.02,1.3,.55,.95,[.70,.58,.28],.15,6,3);for(let i=0;i<170;i++){const a=i*2.4,q=Math.sqrt((i+.5)/170),x=Math.cos(a)*q*1.18,z=Math.sin(a)*q*.62,y=1.18+.5*Math.sqrt(Math.max(0,1-q*q))+.10*Math.max(0,1-Math.abs(x+.45));b.boxC(.24+.2*H1(i),.011,.014,C.st,x,y,z,z*1.1+.5*(H1(i*3)-.5),H1(i*7)*6.28,-x*.5+.5*(H1(i*5)-.5),[[.95,.80,.36],[.74,.64,.28],[1.05,.90,.48],[.62,.62,.28]][i%4])}
   b.cylC(.02,.024,1.5,C.wd,.62,1.9,.12,.25,0,-.35,8,[1.1,.88,.6]);if(W)k.schnee(b,-.3,1.72,0,.6)});stroh(B,C,4.4,f+3.0,.5,.3,30,9);
  // Vor dem Haus: Bank mit Kissen, Milchkannen, Holzschuhe, Tonne, Brennholz
  B.sub(-.55,0,3.98,0,b=>{for(const q of[-1,1]){b.boxC(.09,.42,.4,C.wd,q*.62,.21,0,0,0,0,du,.015);b.boxC(.07,.5,.07,C.wd,q*.62,.66,-.2,-.12,0,0,du,.015)}for(let i=0;i<3;i++)b.boxC(1.5,.045,.13,C.wd,0,.44,-.13+i*.145,0,0,0,ho.map(v=>v*(.92+.08*(i%2))),.012);for(let i=0;i<2;i++)b.boxC(1.5,.12,.04,C.wd,0,.68+i*.17,-.22-.02*i,-.12,0,0,ho,.012);b.boxC(.36,.3,.12,C.wh,-.45,.62,-.12,-.25,0,.05,[.34,.42,.62],.05);b.boxC(.5,.03,.36,C.rd,.35,.475,.02,0,.05,0,[.85,.7,.66],.01);if(W)k.schnee(b,.1,.5,.05,.3)});
  for(const q of[0,1])B.sub(-1.62+q*.17,.03,4.12,.12-q*.2,b=>{b.orb(.09,C.wd,0,.05,.06,.75,.6,1.25,[1.25,1,.55],10);b.orb(.07,C.wd,0,.06,-.07,.8,.75,1.1,[1.25,1,.55],10);b.orb(.045,C.dk,0,.105,-.06,.9,.3,1.3,1,8)});
  kanne(B,2.35,3.95);kanne(B,2.72,4.12,.94);fass(B,k,3.12,3.55,.38,.92,{wasser:1,ry:.6});
  B.sub(-6.0,0,-.4,0,b=>{for(let r=0;r<6;r++)for(let i=0;i<15;i++){const s=H1(i*3+r*17);b.cylC(.085+.018*s,.09+.018*s,.42+.05*s,C.wd2,0,.10+r*.165,-1.35+i*.185+(r%2)*.09,0,0,Math.PI/2,r%2&&i%3===0?3:9,[.62,.52,.46]);b.cylC(.078+.018*s,.078+.018*s,.01,C.wd,-.225-.025*s,.10+r*.165,-1.35+i*.185+(r%2)*.09,0,0,Math.PI/2,9,[1.18,.92,.6].map(v=>v*(.84+.25*s)))}b.boxC(.7,.05,3.1,C.wd,-.05,1.13,0,0,0,.14,du,.01);if(W)b.boxC(.72,.09,3.1,C.wh,-.05,1.19,0,0,0,.14,SNW,.04)});
  // Kletterrose rechts von der Tür, am Spalier
  for(let i=0;i<4;i++)B.boxC(.035,2.5,.03,C.wd,.22-.0+i*.0+(-1.95+i*.16)*0+(i-1.5)*.17,1.5,3.6,0,0,0,[.95,.9,.8],.006);for(let i=0;i<6;i++)B.boxC(.62,.03,.03,C.wd,.22,.55+i*.42,3.63,0,0,0,[.95,.9,.8],.006);
  ast(B,[[.2,0,3.72],[.05,.6,3.66],[.32,1.2,3.67],[.1,1.9,3.66],[.28,2.7,3.66]],.035,.014,C.wd,[.5,.38,.28],6);if(!W)for(let i=0;i<9;i++){const x=.2+.2*Math.sin(i*2.1),y=.55+i*.27;polster(B,x,y,3.7,.21,13,SEA==='herbst'?[[1.5,.95,.4],[1.9,.8,.35]][i%2]:[[.8,1.02,.62],[1,1.18,.68]][i%2],i,{sz:.55,l:.15,w:.5});if(SEA!=='herbst')for(let j=0;j<3;j++){const a=j*2.1+i;for(let u=0;u<5;u++)B.orb(.028,C.rd,x+Math.cos(a)*.13+Math.cos(u*1.257)*.024,y+Math.sin(a)*.12+Math.sin(u*1.257)*.024,3.85,1,1,.7,i%2?[1,.55,.6]:[1.02,1.9,1.5],7);B.orb(.018,C.st,x+Math.cos(a)*.13,y+Math.sin(a)*.12,3.875,1,1,.6,1.1,6)}}
  tufts(B,.5,2.6,3.75,4.1,9,31,.2,.42);tufts(B,-5.6,-3.6,3.75,3.95,5,32,.18,.32)}
 // Rundballen: gewickelte Lagen, Schnur, an den Seiten die Spirale, unten loses Stroh
 function ballen(B,C,x,z,r,l,ry){B.sub(x,r-.02,z,ry,b=>{for(let i=0;i<9;i++)b.cylC(r*(1-.012*(i%2)),r*(1-.012*(i%2)),l/9+.004,C.st,0,0,(i-4)*l/9,Math.PI/2,0,0,18,[.86,.67,.38].map(v=>v*(.94+.05*((i*4)%3))));for(const q of[-.3,0,.3])b.g(new THREE.TorusGeometry(r+.004,.009,5,30),C.wd,0,0,q*l,0,0,0,1,1,1,[.62,.42,.22]);
   for(const s of[-1,1]){for(let i=0;i<5;i++)b.g(new THREE.TorusGeometry(r*(.12+.19*i),.022,5,24),C.st,.01*(i%2),0,s*l/2,0,0,0,1,1,1,[.98,.77,.44].map(v=>v*(i%2?.84:1)));for(let i=0;i<20;i++){const a=i*2.4,q=r*Math.sqrt((i+.5)/20)*.95;b.boxC(.17,.009,.012,C.st,Math.cos(a)*q,Math.sin(a)*q,s*(l/2+.02),0,s*.12*(H1(i)-.5),a+1.57+.5*(H1(i*3)-.5),[1.1,.9,.55])}}
   for(let i=0;i<46;i++){const a=H1(i*3+1)*6.28,q=(H1(i*9)-.5)*l*.92;b.g(new THREE.BoxGeometry(.18,.008,.012),C.st,Math.cos(a)*(r+.004),Math.sin(a)*(r+.004),q,0,.5*(H1(i)-.5),a+1.57,1,1,1,[1.1,.88,.52].map(v=>v*(.8+.3*H1(i*5))))}});stroh(B,C,x,z,r*1.2,r*1.05,34,7)}
 // Suhle: zerwühlter Matsch mit weichem Rand, nassen Lachen und Klauenspuren
 function suhle(B,K,mx,mz){const{C}=K,W=K.SEA==='winter',LA=[[-.4,-.05,.6,.15],[.78,.25,.42,-.2],[-1.05,.5,.24,.2],[.45,-.62,.26,.3]],n=56,m=13,rad=a=>1.62*(1+.10*Math.sin(a*2+1)+.07*Math.sin(a*3+2.2)+.035*Math.sin(a*7)),hoch=(x,z,f)=>{const wu=.5*Math.sin(x*3.9+z*2.3)*Math.sin(z*4.4-x*1.7)+.32*Math.sin(x*9.1-z*6.3)*Math.sin(z*8.7+x*3.1);return Math.max(.013,.004+.075*Math.sin(Math.min(1,(1-f)*3.6)*Math.PI*.5)*(f>.62?1:.55+.45*sst(.3,.62,f))+wu*.045*sst(1,.72,f)-LA.reduce((q,[X,Z,R])=>Math.max(q,.10*(1-sst(.75,1.25,Math.hypot((x-X)/1.2,(z-Z)/.85)/R))),0))},pos=[],T=[];
  for(let j=0;j<=m;j++){const f=j/m,row=[];for(let i=0;i<n;i++){const a=i/n*TAU,r=rad(a)*f,x=Math.cos(a)*r*1.2,z=Math.sin(a)*r*.93;row.push([mx+x,hoch(x,z,f),mz+z,f])}T.push(row)}
  const co=[];for(let j=0;j<m;j++)for(let i=0;i<n;i++){const q=(i+1)%n;for(const v of[T[j][i],T[j][q],T[j+1][i],T[j][q],T[j+1][q],T[j+1][i]])pos.push(v[0],v[1],v[2])}
  let g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g=mergeVertices(g,1e-4);g.computeVertexNormals();const n0=B.list.length;B.g(g,C.so,0,0,0,0,0,0,1,1,1,1);const G=B.list[n0],p=G.attributes.position,c=G.attributes.color;for(let i=0;i<p.count;i++){const x=p.getX(i)-mx,z=p.getZ(i)-mz,f=Math.hypot(x/1.2,z/.93)/rad(Math.atan2(z/.93,x/1.2)),h=sst(.0,.1,p.getY(i)),k=(.62+.5*h)*(1-.0*f),e=sst(.8,1,f);c.setXYZ(i,k*(.80+.42*e),k*(.70+.46*e),k*(.62+.42*e))}
  for(const[x,z,r,a]of LA){const P=[],N=26;for(let i=0;i<N;i++){const f=q=>{const w=q/N*TAU,R=r*(1+.17*Math.sin(w*2+a*5)+.1*Math.sin(w*3+a));return[mx+x+Math.cos(w+a)*R*1.25,.03,mz+z+Math.sin(w+a)*R*.8]};P.push(mx+x,.03,mz+z,...f(i+1),...f(i))}const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(P,3));q.computeVertexNormals();B.g(q,C.wh,0,0,0,0,0,0,1,1,1,W?[.62,.74,.86]:[.125,.083,.06]);
   if(!W)for(let i=0;i<3;i++){const w=a+i*1.9,R=r*.62;B.g(new THREE.TorusGeometry(R*(.55+.2*i),.006,3,14,1.1),C.wh,mx+x+.04*i,.034,mz+z,Math.PI/2,0,w,1.25,.8,.5,[.34,.29,.26])}}
  // Klauenspuren führen hinein und hinaus
  for(const[x0,z0,x1,z1,N]of[[1.0,-1.35,.3,-.3,6],[2.05,.2,.9,.05,6],[-.4,-1.5,-.8,-.5,5]])for(let i=0;i<N;i++){const u=i/(N-1),x=x0+(x1-x0)*u,z=z0+(z1-z0)*u,w=Math.atan2(x1-x0,z1-z0),s=i%2?1:-1,cx=x+Math.cos(w)*s*.075,cz=z-Math.sin(w)*s*.075,f=Math.hypot(cx/1.2,cz/.93)/rad(Math.atan2(cz/.93,cx/1.2)),y=f<1?hoch(cx,cz,f)+.006:.012;for(const q of[-1,1])B.g(new THREE.SphereGeometry(.032,8,5),C.so,mx+cx+Math.cos(w)*q*.024,y,mz+cz-Math.sin(w)*q*.024,0,w+q*.12,0,.62,.16,1.35,[.36,.29,.25])}
  for(let i=0;i<26;i++){const a=i*2.4,r=rad(a)*(1.0+.2*H1(i)),s=.028+.05*H1(i*3);B.blob(s,C.so,mx+Math.cos(a)*r*1.2,s*.3,mz+Math.sin(a)*r*.93,1.2,.7,1,.9+.35*H1(i*7),.22,i,1)}}
 // Weinblatt: fünf Lappen, in der Mitte gefaltet
 const WB=[[0,-.08],[.24,-.24],[.40,-.02],[.30,.10],[.52,.34],[.26,.36],[.20,.52],[0,.86],[-.20,.52],[-.26,.36],[-.52,.34],[-.30,.10],[-.40,-.02],[-.24,-.24]];
 function weinblatt(b,C,x,y,z,s,ya,ne,ro,t,p=C.wh){const P=[],M=[0,.1,.05],Q=WB.map(([a,c],i)=>[a,c,-.10*Math.abs(a)-.13*c*c+(i%2?.02:0)]);for(let i=0;i<Q.length;i++){const A=Q[i],B=Q[(i+1)%Q.length];P.push(...M,...B,...A,...M,...A,...B)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));const N=[];for(let i=0;i<P.length;i+=3)N.push(P[i]*.7,.45+P[i+1]*.3,.85);g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));const n0=b.list.length;b.g(g,p,x,y,z,ne,ya,ro,s,-s,s,t);
  // Adern: die Mitte jedes Lappens heller, der Rand dunkler
  const c=b.list[n0].attributes.color;for(let i=0;i<c.count;i++){const k=i%3===0?1.25:Math.floor(i/6)%2?.84:1;c.setXYZ(i,c.getX(i)*k,c.getY(i)*k,c.getZ(i)*k)}}
 /* Weinstock: drei alte Reben an einem Drahtgerüst, die Triebe laufen den Draht entlang. Die Trauben hängt world.js an dieselben Stellen wie bisher (HT) */
 function wein(X,h,HT){const b=X.B,{C,SEA,tufts,ast}=h,W=SEA==='winter',EI=[.60,.53,.48],RB=[.50,.42,.37];
  for(const x of[-2.02,-.72,.72,2.02]){b.cylC(.05,.062,1.86,C.wd,x,.9,-.03,0,0,x<-1?.05:x>1?-.05:0,10,EI);b.cylC(.03,.05,.05,C.wd,x+(x<-1?-.046:x>1?.046:0),1.85,-.03,0,0,0,10,[.85,.8,.72]);if(W)b.orb(.06,C.wh,x+(x<-1?-.046:x>1?.046:0),1.88,-.03,1,.6,1,SNW,8)}
  for(const s of[-1,1])b.cylC(.03,.036,1.1,C.wd,s*1.78,.5,-.03,0,0,s*.62,8,EI);for(const y of[.98,1.36,1.68]){b.cylC(.007,.007,4.1,C.sn,0,y,-.03,0,0,Math.PI/2,6,[.72,.72,.74]);for(const x of[-2.02,-.72,.72,2.02])b.g(new THREE.TorusGeometry(.066,.007,4,12),C.sn,x,y,-.03,Math.PI/2,0,0,1,1,1,.7)}
  for(const[x,s]of[[-1.45,0],[0,3],[1.45,7]]){ast(b,[[x-.09,-.03,.05],[x+.06,.2,.0],[x-.07,.45,.05],[x+.05,.7,-.02],[x-.01,.98,.0]],.095,.055,C.wd,RB,8);b.blob(.085,C.wd,x+.05,.2,.02,1,.8,1,RB,.2,s,2);b.blob(.075,C.wd,x-.05,.5,.05,1,.9,.9,RB.map(v=>v*.92),.2,s+1,2);b.blob(.09,C.wd,x,.96,0,1.3,.7,1,RB,.2,s+2,2);
   for(const q of[-1,1])ast(b,[[x,.95,0],[x+q*.22,1.03,.01],[x+q*.46,.98,-.02],[x+q*.68,1.01,-.02]],.05,.022,C.wd,RB,7);for(let i=0;i<8;i++){const u=x-.62+i*.177,sw=.08*Math.sin(i*2.7+s);ast(b,[[u,.99,-.02],[u+sw,1.22,.03+.03*Math.sin(i)],[u+sw*.5,1.48,-.03],[u+sw*1.6,1.70+.09*H1(i+s),.02]],.012,.005,C.wd,W?[.75,.6,.45]:[.62,.58,.32],4)}
   b.blob(.3,C.so,x,.0,.05,1.25,.16,1,[1.05,.88,.72],.16,s,2);tufts(b,x-.42,x+.42,.12,.34,4,3+s,.12,.24);h.xC(X,x,0,.3)}
  if(!W){const FA=SEA==='herbst'?[[.62,.13,.03],[.72,.34,.03],[.42,.045,.04],[.60,.22,.03],[.34,.28,.04]]:SEA==='fruehling'?[[.22,.42,.05],[.28,.48,.08],[.18,.36,.05]]:[[.13,.32,.04],[.17,.40,.05],[.095,.26,.04],[.23,.45,.07]],n=SEA==='fruehling'?150:250;for(let i=0;i<n;i++){const u=(i*.61803)%1,v=H1(i*3+2),x=-2.05+4.1*u,y=1.13+.66*v+.05*Math.sin(x*4),tief=(H1(i*11)-.5),z=.0+tief*.36*(1-.35*Math.abs(v-.4)),vorn=z>0?0:Math.PI;weinblatt(b,C,x,y,z,(SEA==='fruehling'?.17:.25)*(.75+.5*H1(i*5)),vorn+(H1(i*7)-.5)*1.3,(vorn?-1:1)*-(.25+.5*H1(i*13)),(H1(i*17)-.5)*1.1,FA[i%FA.length].map(c=>c*(.78+.42*v)))}
   // Ranken
   for(let i=0;i<9;i++){const x=-1.9+i*.47;b.g(new THREE.TorusGeometry(.04,.005,4,14,5),C.lf,x,1.78+.05*Math.sin(i*2),.06,0,.5*i,i,1,1,1,[1.3,1.35,.7])}}
  else for(let i=0;i<7;i++)b.orb(.05,C.wh,-1.7+i*.56,1.045,-.01,2.2,.5,.8,SNW,7);
  if(SEA==='herbst')for(let i=0;i<14;i++)b.g(new THREE.CircleGeometry(.075,6),C.wh,-1.9+3.8*H1(i*3),.025+.004*(i%4),.2+.6*H1(i*7),-Math.PI/2+.12*Math.sin(i),0,i,1,.8,1,[[.62,.13,.03],[.72,.34,.03],[.42,.045,.04]][i%3]);
  X.h=2;h.xAO(X,0,0,4.2,1.1,.4);X.fx.fruit={kind:'traube',pts:HT,ground:[]}}
 const WAHL={rohr:'rohr',iris:'iris',dotter:'dotter',blau:'blau',kerze:'kerze'};
 function bau(K,H){if(!AN)return;const{A,rnd}=K,D=A.hof,{brookQ,BR}=H,s0=K.seedN;K.seed(3112);G.length=0;
  // Gruppen auf beiden Seiten. Frei bleiben Brücke, Steg, Fischerhütte, Mühle mit Wehr und die Landstraße
  const zu=(x,z,s)=>Math.abs(z-LAYOUT.road.z)<4.6||Math.abs(z-2.8)<2.9||s>0&&z>7&&z<29||s<0&&z>19&&z<24.5;let art=0;
  for(let i=6;i<BR.N-6;i++){const z=BR.z[i];if(z<-34||z>40)continue;for(const s of[-1,1]){if(rnd()>.27||zu(BR.x[i],z,s))continue;const tx=BR.x[i+1]-BR.x[i-1],tz=BR.z[i+1]-BR.z[i-1],l=Math.hypot(tx,tz),nx=-tz/l,nz=tx/l,A_=['rohr','iris','dotter','kerze','blau','iris','rohr','blau'][(art++*5)%8],n=A_==='rohr'?4:3;
    for(let k=0;k<n;k++){const u=(k-(n-1)/2)*(.3+rnd()*.14),ab=A_==='rohr'?.32+rnd()*.12:A_==='iris'?.52+rnd()*.2:.72+rnd()*.3,d=s*(BR.w/2+BR.e[i]+ab);const x=BR.x[i]+nx*d+tx/l*u,zz=z+nz*d+tz/l*u;if(D.stones.some(q=>Math.hypot(q.x-x,q.z-zz)<.34*q.s+.1))continue;
     const t=BR.w/2+.8,y=ab>.8?0:-.62*(1-sst(BR.w/2-.2,t,BR.w/2+ab));G.push({x,z:zz,y:Math.max(-.34,y),nx:-s*nx,nz:-s*nz,a:rnd()*6.28,art:A_})}}}
  K.seedN=s0;
  K.jahr(D,b=>{const S=K.SEA;for(const p of G){if(S==='winter'&&(p.art==='dotter'||p.art==='blau'))continue;const n=b.list.length;ART[WAHL[p.art]](b,K,p,S);for(let i=n;i<b.list.length;i++)b.list[i].userData.halm=null}})}
 return{nadel,bulldog,holzstapel,farn,strohhut,SCHNEE,streu,kopfweide,tritt,reetrand,heinz,lampe,acker,wein,weizen,stroh,heu,bluete,blumen,kanne,halmrand,apfel,quader,matte,suhle,ballen,STRASSE,kram,aehre,WIESE,wurzeln,TON,HAUS,laub,RINDE,licht,KIES,BODEN,SAND,WASSER,an,start,rand,fels,bau,G}})();
