/* ===== CHARS: Figuren & Tiere (Rolle chars) =====
   Abschnitte: KONFIG · HILFEN · ATLAS & MATERIAL · BAUKASTEN · AUSSEHEN · MENSCHEN · HUND · TIERE · WEGSUCHE ·
               BEWEGUNG · POSEN · SPIELFIGUR · NACHBARN · REISENDE · TIERLEBEN · SCHATTEN & ZEICHEN · SCHNITTSTELLE
   Technik: Jeder Mensch und der Hund ist EIN SkinnedMesh (1 Draw Call; Knochen für Hüfte, Rumpf, Kopf, Lider,
   Arme, Beine und Requisiten – Requisiten werden über die Knochen-Skalierung ein-/ausgeblendet).
   Hühner und Kühe laufen über InstancedMesh-Teile (Körper, Kopf, Beine, Schwanz).
   Alle Figuren teilen EIN MeshLambertMaterial: Vertex-Farben (mit gebackener Umgebungsverdeckung) × Atlas 1024²
   (Gesichter, Karo, Strick, Kuhfell). Weiche Blob-Schatten (eine InstancedMesh), keine Schattenwürfe.
   In update() werden keine neuen Objekte erzeugt (alle Puffer sind vorab angelegt). */
const CHARS=(()=>{
/* ---------- KONFIG ---------- */
const CFG={
 scale:1.5,        // Größe von Menschen und Hund (Spielzeugmaß: Figur ≈ 2,7 m, etwa Haustürhöhe)
 henScale:1.4,cowScale:.94,pigScale:1.14,   // Tiere: so groß, dass 6 Stück in ihr Gehege passen, ohne sich zu drängeln
 headUp:.17,       // Kopf im Stehen/Gehen leicht zur (steilen) Kamera heben, damit das Gesicht lesbar bleibt
 benchY:.45,       // Sitzhöhe der Bänke (world.js bBench)
 avSpeed:3.7,      // Spielfigur m/s
 npcSpeed:1.9,     // Nachbarn m/s
 cell:.5,          // Raster der Wegsuche (m)
 costPath:1,costGrass:1.7,costLeute:4.5,costWall:.45,costTouch:2.2,   // Wegkosten: Pättken, Wiese für dich, Wiese für alle anderen (die bleiben auf den Wegen, Bastian, 26.12.2026), Zuschlag 2 Zellen / direkt neben Hindernissen
 waterY:-.1,bobDist:3.3,   // Wasserhöhe des Bachs (world.js) und Abstand der Pose vor der Figur (m)
 planEvery:2.5,    // Nachbar-Tagesplan alle x s neu abfragen
 blobs:120,zMax:48,ringY:2.3,ring:true,   // ring: 3D-Fortschrittsring über dem Kopf (CHARS.showRing(false), falls die UI selbst einen zeigt)
 det:1,         // Detailstufe der Rundungen (Segmente × det); kleiner = weniger Dreiecke
 roadRange:22      // Reisende kehren 22 m hinter dem Kartenrand um (außerhalb des Bildes)
};

/* ---------- HILFEN ---------- */
const PI=Math.PI,TAU=PI*2;
const _M=new THREE.Matrix4(),_M2=new THREE.Matrix4(),_MI=new THREE.Matrix4(),_Q=new THREE.Quaternion(),_E=new THREE.Euler(),
 _P=new THREE.Vector3(),_S=new THREE.Vector3(),_V=new THREE.Vector3(),_V2=new THREE.Vector3(),_V3=new THREE.Vector3(),_X=new THREE.Vector3(1,0,0),_Y=new THREE.Vector3(0,1,0),_C=new THREE.Color();
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,sst=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
const damp=(a,b,r,dt)=>a+(b-a)*(1-Math.exp(-r*dt));
const wrapA=a=>Math.atan2(Math.sin(a),Math.cos(a)),dampA=(a,b,r,dt)=>a+wrapA(b-a)*(1-Math.exp(-r*dt));
const rr=(a,b)=>a+(b-a)*Math.random();
let ready=false,clk=0,T=null,errOnce=false;

/* ---------- ATLAS & MATERIAL ----------
   Atlas 1024×1024, 4×4 Zellen à 256 px: Gesichter (planar auf die Kopf-Vorderseite projiziert), Muster, weiße Zelle. */
const AT={S:1024,N:5,C:204,U:204/1024};   // 5×5 Zellen à 204 px
const CELL={du:0,heinz:1,aenne:2,jupp:3,marlies:4,wanderer:5,frau:6,radler1:7,radler2:8,plaid:9,hide:10,white:11,knit:12,pig:13,alfons:14,kind:15,gisela:16,ludger:17,zimmerer:18,geselle:19,ich:20,hinnerk:21,opa:22,oma:23,fischer:24};
const cellUV=i=>[(i%AT.N)*AT.U,1-(Math.floor(i/AT.N)+1)*AT.U];
const WU=(11%AT.N+.5)*AT.U,WV=1-(Math.floor(11/AT.N)+.5)*AT.U;     // Mitte der weißen Zelle 11
const MAT={};
function drawFace(g,i,f){const C=AT.C,H=C/2,ox=(i%AT.N)*C,oy=Math.floor(i/AT.N)*C,X=x=>ox+H+x*H,Y=y=>oy+H-y*H;
 g.save();g.beginPath();g.rect(ox,oy,C,C);g.clip();g.fillStyle=f.skin;g.fillRect(ox,oy,C,C);
 const ex=f.ex||.31,ey=f.ey??-.04,er=f.er||.1,ch=f.cheek||'238,120,128',ca=f.ca||.62;
 for(const s of[-1,1]){const cx=X(s*(ex+.19)),cy=Y(ey-.25),r=.21*H,gr=g.createRadialGradient(cx,cy,0,cx,cy,r);
  gr.addColorStop(0,`rgba(${ch},${ca})`);gr.addColorStop(.5,`rgba(${ch},${ca*.55})`);gr.addColorStop(1,`rgba(${ch},0)`);g.fillStyle=gr;g.beginPath();g.ellipse(cx,cy,r,r*.8,0,0,TAU);g.fill()}
 if(f.freck){g.fillStyle='rgba(170,96,62,.5)';for(const s of[-1,1])for(const[x,y]of[[.06,.02],[.16,-.01],[.02,-.07],[.12,-.09],[.22,-.06]]){g.beginPath();g.arc(X(s*(ex+.05+x)),Y(ey-.17+y),.019*H,0,TAU);g.fill()}}
 if(f.old){g.strokeStyle='rgba(150,86,64,.38)';g.lineWidth=.018*H;g.lineCap='round';for(const s of[-1,1]){g.beginPath();g.arc(X(s*(ex+.14)),Y(ey),.07*H,s>0?-.5:PI-.6,s>0?.6:PI+.5);g.stroke()}}
 if(f.glass){g.fillStyle='rgba(255,255,255,.18)';for(const s of[-1,1]){g.beginPath();g.arc(X(s*ex),Y(ey),.2*H,0,TAU);g.fill()}}
 for(const s of[-1,1]){const cx=X(s*ex),cy=Y(ey),R=er*H;g.fillStyle='#231a18';g.beginPath();g.ellipse(cx,cy,R*.9,R,0,0,TAU);g.fill();
  g.fillStyle='#fff';g.beginPath();g.arc(cx+R*.3,cy-R*.36,R*.36,0,TAU);g.fill();g.globalAlpha=.85;g.beginPath();g.arc(cx-R*.34,cy+R*.42,R*.15,0,TAU);g.fill();g.globalAlpha=1;
  if(f.lash){g.strokeStyle='#231a18';g.lineWidth=.026*H;g.lineCap='round';g.beginPath();g.moveTo(cx+s*R*.7,cy-R*.6);g.lineTo(cx+s*R*1.22,cy-R*1.0);g.stroke()}}
 if(f.brow){g.strokeStyle=f.brow;g.lineCap='round';g.lineWidth=(f.bw||.045)*H;for(const s of[-1,1]){g.beginPath();g.moveTo(X(s*(ex-.11)),Y(ey+.22));g.quadraticCurveTo(X(s*ex),Y(ey+.285),X(s*(ex+.12)),Y(ey+.2));g.stroke()}}
 if(f.glass){g.strokeStyle=f.glass;g.lineWidth=.055*H;for(const s of[-1,1]){g.beginPath();g.arc(X(s*ex),Y(ey),.2*H,0,TAU);g.stroke();g.beginPath();g.moveTo(X(s*(ex+.2)),Y(ey+.03));g.lineTo(X(s*.97),Y(ey+.07));g.stroke()}
  g.beginPath();g.moveTo(X(-ex+.2),Y(ey+.04));g.quadraticCurveTo(X(0),Y(ey+.1),X(ex-.2),Y(ey+.04));g.stroke()}
 g.restore()}
function drawPattern(g,i,kind){const C=AT.C,ox=(i%AT.N)*C,oy=Math.floor(i/AT.N)*C;g.save();g.beginPath();g.rect(ox,oy,C,C);g.clip();
 if(kind==='plaid'){g.fillStyle='#b23a32';g.fillRect(ox,oy,C,C);const st=C/8;
  g.fillStyle='rgba(84,18,20,.42)';for(let k=0;k<8;k++){g.fillRect(ox+k*st,oy,st*.42,C);g.fillRect(ox,oy+k*st,C,st*.42)}
  g.fillStyle='rgba(255,236,222,.38)';for(let k=0;k<8;k++){g.fillRect(ox+k*st+st*.68,oy,st*.08,C);g.fillRect(ox,oy+k*st+st*.68,C,st*.08)}}
 else if(kind==='knit'){g.fillStyle='#d6a43a';g.fillRect(ox,oy,C,C);g.fillStyle='rgba(120,70,10,.16)';for(let k=0;k<C;k+=8)g.fillRect(ox+k,oy,3,C);
  g.fillStyle='rgba(255,240,200,.12)';for(let k=4;k<C;k+=8)g.fillRect(ox+k,oy,2,C)}
 else if(kind==='pig'){g.fillStyle='#f4b8b0';g.fillRect(ox,oy,C,C);g.fillStyle='#2b2422';const R=CORE.rng(31);   // Bentheimer: rosa mit schwarzen Platten
  for(const[fx,fy,fs]of[[.12,.5,.09],[.47,.42,.11],[.8,.57,.08],[.3,.66,.05],[.64,.3,.045]]){const bx=fx*C,by=fy*C,bs=fs*C;
   for(let k=0;k<5;k++){const px=bx+(R()-.5)*bs*1.4,py=by+(R()-.5)*bs,pr=bs*(.55+R()*.4);for(const w of[-C,0,C]){g.beginPath();g.ellipse(ox+px+w,oy+py,pr,pr*.85,R()*3,0,TAU);g.fill()}}}}
 else if(kind==='hide'){g.fillStyle='#f6f3ec';g.fillRect(ox,oy,C,C);g.fillStyle='#2a2624';const R=CORE.rng(77);
  for(const[fx,fy,fs]of[[.06,.44,.1],[.3,.6,.08],[.52,.4,.11],[.75,.58,.09],[.9,.36,.06],[.2,.32,.05],[.63,.7,.045]]){const bx=fx*C,by=fy*C,bs=fs*C;
   for(let k=0;k<6;k++){const px=bx+(R()-.5)*bs*1.6,py=by+(R()-.5)*bs*1.0,pr=bs*(.5+R()*.45);for(const w of[-C,0,C]){g.beginPath();g.ellipse(ox+px+w,oy+py,pr,pr*.85,R()*3,0,TAU);g.fill()}}}}
 g.restore()}
function mkMaterials(){
 const cv=document.createElement('canvas');cv.width=cv.height=AT.S;const g=cv.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,AT.S,AT.S);
 for(const k in LOOKS){const L=LOOKS[k];drawFace(g,L.cell,Object.assign({skin:L.skin},L.face))}
 drawPattern(g,CELL.plaid,'plaid');drawPattern(g,CELL.knit,'knit');drawPattern(g,CELL.hide,'hide');drawPattern(g,CELL.pig,'pig');
 MAT.g2=g;const t=MAT.atlas=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=Math.min(4,WORLD.renderer?WORLD.renderer.capabilities.getMaxAnisotropy():1);
 // Ein Material für alle Figuren: Lambert + leichter Randlicht-Saum (lesbar vor Schnee) + Tönung je Instanz nur wo aTint=1
 MAT.uRim={value:.18};MAT.uNight={value:0};
 const m=MAT.body=new THREE.MeshLambertMaterial({vertexColors:true,map:t});
 m.onBeforeCompile=sh=>{sh.uniforms.uRim=MAT.uRim;sh.uniforms.uNight=MAT.uNight;
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\n#ifdef USE_INSTANCING_COLOR\nattribute float aTint;\n#endif')
   .replace('#include <color_vertex>','#include <color_vertex>\n#ifdef USE_INSTANCING_COLOR\nvColor.xyz=color.xyz*mix(vec3(1.),instanceColor.xyz,aTint);\n#endif');
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform float uRim,uNight;')
   .replace('#include <opaque_fragment>',`float rimF=1.-clamp(dot(normalize(vNormal),normalize(vViewPosition)),0.,1.);
 vec3 rimC=mix(diffuseColor.rgb,vec3(.62,.72,1.)*(.35+.65*dot(diffuseColor.rgb,vec3(.33))),uNight*.55);
 outgoingLight+=rimC*uRim*rimF*rimF*(.6+.4*rimF)+diffuseColor.rgb*uNight*.16;
 #include <opaque_fragment>`)};
 m.customProgramCacheKey=()=>'chars-rim';
 MAT.hit=new THREE.MeshBasicMaterial({visible:false});
 // Blob-Schatten
 const b=document.createElement('canvas');b.width=b.height=64;const y=b.getContext('2d'),gr=y.createRadialGradient(32,32,0,32,32,31);
 gr.addColorStop(0,'#fff');gr.addColorStop(.4,'#cfcfcf');gr.addColorStop(.75,'#4a4a4a');gr.addColorStop(1,'#000');y.fillStyle=gr;y.fillRect(0,0,64,64);
 MAT.blobT=new THREE.CanvasTexture(b);
 MAT.blob=new THREE.MeshBasicMaterial({color:0x1f2a36,alphaMap:MAT.blobT,transparent:true,opacity:.4,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4});
 // „Z“ für schlafende Kühe
 const z=document.createElement('canvas');z.width=z.height=64;const zg=z.getContext('2d');zg.font='900 54px Nunito, "Arial Rounded MT Bold", Arial, sans-serif';zg.textAlign='center';zg.textBaseline='middle';
 zg.lineJoin='round';zg.lineWidth=9;zg.strokeStyle='#3a2234';zg.strokeText('Z',32,35);zg.fillStyle='#fff8ec';zg.fillText('Z',32,35);
 MAT.zT=new THREE.CanvasTexture(z);MAT.zT.colorSpace=THREE.SRGBColorSpace;
 MAT.z=new THREE.MeshBasicMaterial({map:MAT.zT,transparent:true,depthWrite:false,depthTest:false});
 // Fortschrittsring über dem Kopf (Uhr-Stil: Creme, dunkelroter Rand, grüner Fortschritt)
 const col=h=>new THREE.Color(h);
 MAT.ring=new THREE.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,toneMapped:false,
  uniforms:{uP:{value:0},uA:{value:1},uBg:{value:col('#fbf3e2')},uRimC:{value:col('#8c2b2b')},uFill:{value:col('#5fae3e')},uDot:{value:col('#3a2234')}},
  vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform float uP,uA;uniform vec3 uBg,uRimC,uFill,uDot;varying vec2 vUv;
  void main(){vec2 p=vUv*2.-1.;float r=length(p),aa=fwidth(r)*1.3;float a=fract(atan(p.x,p.y)/6.2831853+1.);
   vec3 c=mix(uBg,uRimC,smoothstep(.78-aa,.78,r));
   float w=(a<=uP?1.:0.)*(1.-smoothstep(.66-aa,.66,r))*smoothstep(.12,.12+aa,r);c=mix(c,uFill,w);
   float tick=(1.-smoothstep(.04,.04+aa,abs(p.x)))*step(.42,p.y)*step(p.y,.66);c=mix(c,uDot,tick*(1.-w));
   c=mix(c,uDot,1.-smoothstep(.11-aa,.11,r));
   gl_FragColor=vec4(c,uA*(1.-smoothstep(1.-aa,1.,r)));
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
  }`})}

/* ---------- BAUKASTEN ----------
   Teile werden in Bindungspose (Meter, Figur schaut nach +z) gebaut. Jede Ecke bekommt Farbe (× gebackene AO:
   unten und unterseits dunkler), UV (weiße Zelle, Gesicht oder Muster) und – bei Figuren – einen Knochen. */
const KEEP=new Set(['position','normal','uv']);
function xf(g,x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=1,sz=1){_M.compose(_P.set(x,y,z),_Q.setFromEuler(_E.set(rx,ry,rz)),_S.set(sx,sy,sz));return g.applyMatrix4(_M)}
const SEG=(n,m)=>Math.max(m,Math.round(n*CFG.det));
const SPH=(r,x,y,z,sx=1,sy=1,sz=1,ws=14,hs=10,rx=0,ry=0,rz=0)=>xf(new THREE.SphereGeometry(r,SEG(ws,6),SEG(hs,4)),x,y,z,rx,ry,rz,sx,sy,sz);
const CAP=(r,l,x,y,z,rx=0,ry=0,rz=0,rs=10,cs=3)=>xf(new THREE.CapsuleGeometry(r,l,Math.max(2,cs-1),SEG(rs,6)),x,y,z,rx,ry,rz);
// Kapsel mit Ringen auf ganzer Länge: Arme und Beine, die sich in der Mitte beugen
const GLIED=(r,l,x,y,z)=>{const P=[new THREE.Vector2(0,-l/2-r)];for(let i=1;i<=3;i++){const a=i/3*PI/2;P.push(new THREE.Vector2(r*Math.sin(a),-l/2-r*Math.cos(a)))}for(let i=1;i<=7;i++)P.push(new THREE.Vector2(r,-l/2+l*i/8));for(let i=0;i<=3;i++){const a=i/3*PI/2;P.push(new THREE.Vector2(Math.max(.0001,r*Math.cos(a)),l/2+r*Math.sin(a)))}return xf(new THREE.LatheGeometry(P,SEG(10,7)),x,y,z)};
const CYL=(rt,rb,h,x,y,z,rx=0,ry=0,rz=0,s=10)=>xf(new THREE.CylinderGeometry(rt,rb,h,SEG(s,5)),x,y,z,rx,ry,rz);
const TOR=(R,t,x,y,z,rx=0,ry=0,rz=0,arc=TAU,ts=18,rs=6,sx=1,sy=1,sz=1)=>xf(new THREE.TorusGeometry(R,t,Math.max(4,rs-1),SEG(ts,8),arc),x,y,z,rx,ry,rz,sx,sy,sz);
const BOX=(w,h,d,x,y,z,rx=0,ry=0,rz=0,r=0)=>xf(r>0?new RoundedBoxGeometry(w,h,d,1,r):new THREE.BoxGeometry(w,h,d),x,y,z,rx,ry,rz);
const CONE=(r,h,x,y,z,rx=0,ry=0,rz=0,s=8)=>xf(new THREE.ConeGeometry(r,h,s),x,y,z,rx,ry,rz);
const LATHE=(pts,s=20,zs=.86,ps=0,pl=TAU)=>xf(new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(p[0],p[1])),SEG(s,8),ps,pl),0,0,0,0,0,0,1,1,zs);
class PB{constructor(o={}){this.L=[];this.skin=o.skin!==false;this.tint=!!o.tint;this.lo=o.lo??0;this.hi=o.hi??.55}
 add(g,col,bone=0,o={}){
  if(!g.index){const n=g.attributes.position.count,a=new Uint32Array(n);for(let i=0;i<n;i++)a[i]=i;g.setIndex(new THREE.BufferAttribute(a,1))}
  for(const k of Object.keys(g.attributes))if(!KEEP.has(k))g.deleteAttribute(k);
  if(!g.attributes.normal)g.computeVertexNormals();
  const pos=g.attributes.position,nor=g.attributes.normal,uvA=g.attributes.uv,n=pos.count,uv=new Float32Array(n*2),c3=new Float32Array(n*3);
  _C.set(col);const k=o.k??1,ao=o.ao!==false,fc=o.face,cu=o.cell!==undefined?cellUV(o.cell):null,fu=fc?cellUV(fc.cell):null;
  for(let i=0;i<n;i++){const y=pos.getY(i),ny=nor.getY(i),a=ao?(.72+.28*sst(this.lo,this.hi,y))*(.85+.15*(ny*.5+.5)):1;
   if(o.cf)_C.set(o.cf(pos.getX(i),pos.getY(i),pos.getZ(i)));c3[i*3]=_C.r*a*k;c3[i*3+1]=_C.g*a*k;c3[i*3+2]=_C.b*a*k;
   if(fc){uv[i*2]=fu[0]+(.5+.5*clamp((pos.getX(i)-fc.x)/fc.rx,-1,1))*AT.U;uv[i*2+1]=fu[1]+(.5+.5*clamp((y-fc.y)/fc.ry,-1,1))*AT.U}
   else if(cu){const su=uvA?uvA.getX(i):.5,sv=uvA?uvA.getY(i):.5;uv[i*2]=cu[0]+(.015+.97*su)*AT.U;uv[i*2+1]=cu[1]+(.015+.97*sv)*AT.U}
   else{uv[i*2]=WU;uv[i*2+1]=WV}}
  g.setAttribute('uv',new THREE.BufferAttribute(uv,2));g.setAttribute('color',new THREE.BufferAttribute(c3,3));
  if(this.skin){const si=new Uint16Array(n*4),sw=new Float32Array(n*4);for(let i=0;i<n;i++){si[i*4]=bone;sw[i*4]=1}
   g.setAttribute('skinIndex',new THREE.BufferAttribute(si,4));g.setAttribute('skinWeight',new THREE.BufferAttribute(sw,4))}
  if(this.tint)g.setAttribute('aTint',new THREE.BufferAttribute(new Float32Array(n).fill(o.tint?1:0),1));
  this.L.push(g);return this}
 build(){const g=mergeGeometries(this.L,false);for(const x of this.L)x.dispose();this.L=[];g.computeBoundingSphere();return g}}
// Knochen aus Liste [name, eltern, x,y,z] (Positionen in Bindungspose, Netz-Raum)
function mkBones(defs){const B={},idx={},list=[];
 for(const[n,p,x,y,z]of defs){const b=new THREE.Bone();b.name=n;b.userData.w=[x,y,z];const pp=p?B[p]:null;
  if(pp){const w=pp.userData.w;b.position.set(x-w[0],y-w[1],z-w[2]);pp.add(b)}else b.position.set(x,y,z);
  b.userData.rest=b.position.clone();idx[n]=list.length;B[n]=b;list.push(b)}
 return{B,idx,list}}
function mkSkinned(geo,bones,rad=2.4,cy=1){const m=new THREE.SkinnedMesh(geo,MAT.body);m.add(bones.list[0]);m.updateMatrixWorld(true);
 m.bind(new THREE.Skeleton(bones.list));m.castShadow=false;m.receiveShadow=true;m.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,cy,0),rad);
 m.raycast=()=>{};return m}

/* ---------- AUSSEHEN (Figurenbuch) ---------- */
const SK='#f2c49e';
const LOOKS={
 du:{cell:0,skin:SK,hair:['short','#6b4126'],top:['jacket','#3d5a3a'],legs:'#3b5a8a',shoes:'#5a3a22',collar:'#8a6538',pockets:1,cuffs:1,
  face:{brow:'#6b4126',freck:1}},
 heinz:{cell:1,skin:'#efbd96',hat:['flatcap','#6e6a64'],hair:['sides','#dcd7cf'],top:['shirt','#ffffff','plaid'],sleeve:['#ffffff','plaid'],vest:'#4a6b3a',
  legs:'#6b4a2a',shoes:'#4a3020',mous:'#f3f0ea',face:{brow:'#f0ede7',bw:.085,old:1,ca:.72}},
 aenne:{cell:2,skin:SK,hair:['bun','#c8743a'],hat:['haube','#f7f4ee'],top:['bodice','#d98aa0'],skirt:['dress','#d98aa0'],apron:'#f7f4ee',
  legs:'#f1e2d2',shoes:'#7a3a36',face:{brow:'#b0642e',lash:1,ca:.75}},
 jupp:{cell:3,skin:'#f0c098',hair:['ring','#bdb7ae'],top:['belly','#3f6fa8'],rolled:1,apronD:'#3a3a3a',legs:'#4b4a50',shoes:'#2c2826',shX:.335,
  noseR:.1,noseC:'#ec9c86',face:{brow:'#8f897f',bw:.085,ca:.8,cheek:'232,98,96'}},
 marlies:{cell:4,skin:SK,hair:['bob','#4a2e1e'],top:['cardigan','#ffffff','knit'],sleeve:['#ffffff','knit'],skirt:['skirt','#7a7a80'],legs:'#5b5262',shoes:'#3a2a2a',
  blouse:'#f7f4ee',buttons:'#7a4a22',face:{brow:'#3a2416',lash:1,glass:'#2b2120'}},
 alfons:{cell:14,skin:'#efbd96',hair:['short','#ebe8e2'],top:['jacket','#7d8087'],legs:'#6e7178',shoes:'#2c2826',blouse:'#f7f4ee',tie:'#2e7d4a',cuffs:1,
  face:{brow:'#f2efe9',bw:.075,old:1,ca:.6}},
 gisela:{cell:16,skin:SK,hair:['bob','#b9b3a8'],top:['shirt','#8fb0cf'],vest:'#5a7a4a',legs:'#4a4a52',shoes:'#5a3a2a',face:{brow:'#9a948a',lash:1,old:1,ca:.7}},
 ludger:{cell:17,skin:'#eab890',hair:['short','#2e2622'],top:['belly','#c9a24a'],sleeve:['#2f3a4f'],vest:'#2f3a4f',legs:'#3a3f4a',shoes:'#2c2826',shX:.335,mous:'#2e2622',
  face:{brow:'#2e2622',bw:.085,ca:.75,cheek:'232,98,96'}},
 // Hubert vom Landhandel fährt die Großlieferung (gross.js)
 hinnerk:{cell:21,skin:'#eab890',hat:['flatcap','#3f6b4a'],hair:['sides','#b5672e'],top:['belly','#d8b25a'],rolled:1,apronD:'#3d5f8a',legs:'#3d5f8a',shoes:'#3a2a20',shX:.33,beard:'#b5672e',
  face:{brow:'#a85a26',bw:.08,ca:.8,cheek:'232,98,96'}},
 // Opa und Oma, zu Besuch in der Probe (besuch.js)
 opa:{cell:22,skin:'#efbd96',hat:['flatcap','#33465f'],hair:['sides','#f3f0ea'],top:['cardigan','#ffffff','knit'],sleeve:['#ffffff','knit'],blouse:'#f7f4ee',buttons:'#7a4a22',legs:'#5a5148',shoes:'#4a3020',mous:'#f3f0ea',beard:'#f3f0ea',
  face:{brow:'#f0ede7',bw:.085,old:1,ca:.75}},
 oma:{cell:23,skin:SK,hair:['bun','#e6e1d8'],top:['coatTop','#4f7fa8'],skirt:['coat','#4f7fa8'],legs:'#4a4450',shoes:'#3a2a2a',schal:'#e8c23a',basket:1,face:{brow:'#cfcac2',lash:1,old:1,ca:.7}},
 // Der Fischer: gelbe Öljacke, Südwester, grauer Bart, grüne Stiefel
 fischer:{cell:24,skin:'#e9b48c',hat:['schlapp','#e9b62c'],hair:['sides','#c9c4bb'],top:['coatTop','#e9b62c'],skirt:['coat','#e9b62c'],legs:'#3f4a3a',shoes:'#2f5f46',beard:'#c9c4bb',
  face:{brow:'#a8a298',bw:.08,old:1,ca:.75}},
 // Die beiden Zimmerleute aus dem Dorf in ihrer Kluft
 zimmerer:{cell:18,skin:'#eab890',hat:['schlapp','#3a3632'],hair:['sides','#8a4a24'],top:['shirt','#f4f0e6'],vest:'#2b2a2c',legs:'#2b2a2c',shoes:'#3a2a20',beard:'#8a4a24',backe:1,schal:'#c03a34',
  face:{brow:'#7a3e1c',bw:.07,ca:.75}},
 geselle:{cell:19,skin:SK,hat:['schlapp','#5a4632'],hair:['short','#3a2a1e'],top:['shirt','#f4f0e6'],rolled:1,vest:'#4a3a2c',legs:'#3a342e',shoes:'#3a2a20',schal:'#2f6a9a',
  face:{brow:'#33241a',ca:.7}},
 kind:{cell:15,skin:SK,hair:['short','#d9b35a'],top:['jacket','#d0483a'],legs:'#3b5a8a',shoes:'#5a3a22',face:{brow:'#b8923a',freck:1,ca:.75}},
 kind2:{cell:15,skin:SK,hat:['bobble','#3f8f7a'],hair:['bun','#b8743a'],top:['coatTop','#e6b13a'],skirt:['coat','#e6b13a'],legs:'#5a4a6a',shoes:'#4a3020',schal:'#d0483a',face:{brow:'#b8923a',freck:1,ca:.75}},
 kind3:{cell:15,skin:SK,hat:['bobble','#c8463a'],hair:['short','#5a3a22'],top:['jacket','#3e6fa0'],legs:'#4a4a44',shoes:'#3a2a20',schal:'#f0e6d0',face:{brow:'#b8923a',freck:1,ca:.75}},
 wanderer:{cell:5,skin:SK,hat:['schlapp','#7d7a4a'],hair:['sides','#7a4a2a'],top:['jacket','#3e6fa0'],legs:'#8a7a5a',shoes:'#5a3a22',beard:'#7a4a2a',pack:'#d9822b',
  cuffs:1,face:{brow:'#6a3e22'}},
 frau:{cell:6,skin:SK,hat:['scarf','#e6b84a'],top:['coatTop','#8fb8d8'],skirt:['coat','#8fb8d8'],legs:'#4a4450',shoes:'#5a3a2a',basket:1,face:{brow:'#7a4a2a',lash:1}},
 radler1:{cell:7,skin:SK,hat:['helmet','#3f8fd0'],hair:['sides','#3a2a1e'],top:['jacket','#e8c23a'],legs:'#3a3f4a',shoes:'#2c2826',bike:['#3e8a5a',0],face:{brow:'#3a2a1e'}},
 radler2:{cell:8,skin:'#efbd96',hair:['bun','#cfcac2'],top:['coatTop','#8a5a9a'],skirt:['coat','#8a5a9a'],legs:'#4a4450',shoes:'#3a2a2a',bike:['#c0453a',1],
  face:{brow:'#bdb8b0',lash:1,old:1}},
 radler3:{cell:7,skin:SK,hat:['helmet','#d0483a'],hair:['sides','#8a4a24'],top:['jacket','#2f7a8a'],legs:'#2f3440',shoes:'#e8e2d4',beard:'#8a4a24',bike:['#2f5f8a',0],face:{brow:'#6a3618',ca:.7}},
 radler4:{cell:16,skin:'#c98f62',hat:['helmet','#f2ead8'],hair:['bob','#2e211c'],top:['jacket','#d9663a'],legs:'#3b4a6a',shoes:'#5a3a22',bike:['#e6b13a',0],face:{brow:'#2a1c16',lash:1,ca:.7}},
 radler5:{cell:14,skin:'#efbd96',hat:['flatcap','#6a7a5a'],hair:['sides','#ebe8e2'],top:['cardigan','#8a9a6a','knit'],sleeve:['#8a9a6a','knit'],blouse:'#f7f4ee',legs:'#6a5a48',shoes:'#3a2a20',mou:'#ebe8e2',bike:['#2b2a30',0],face:{brow:'#d8d4cc',old:1}},
 radler6:{cell:16,skin:SK,hat:['helmet','#e88aa0'],hair:['bun','#c8803a'],top:['jacket','#6a9a4a'],legs:'#4a4a5a',shoes:'#c8463a',schal:'#f2c23e',bike:['#7fb8a8',1],face:{brow:'#9a5a28',lash:1,freck:1,ca:.75}}};
// Rumpf-Profile [Radius, Höhe] von unten nach oben (Drehkörper, vorne/hinten auf 86 % abgeflacht)
const PROF={
 jacket:[[0,.39],[.2,.392],[.245,.43],[.265,.53],[.272,.66],[.265,.78],[.24,.88],[.19,.955],[.11,.99],[0,1]],
 shirt:[[0,.4],[.21,.402],[.255,.45],[.282,.57],[.284,.68],[.27,.79],[.24,.885],[.19,.955],[.11,.99],[0,1]],
 belly:[[0,.38],[.22,.382],[.29,.43],[.335,.55],[.34,.66],[.315,.78],[.27,.88],[.2,.955],[.11,.99],[0,1]],
 bodice:[[0,.48],[.245,.482],[.252,.6],[.25,.72],[.24,.83],[.215,.91],[.17,.965],[.1,.995],[0,1]],
 dress:[[0,.2],[.3,.202],[.335,.235],[.315,.33],[.28,.45],[.258,.56],[0,.565]],
 cardigan:[[0,.47],[.215,.472],[.25,.52],[.258,.62],[.255,.74],[.235,.86],[.19,.945],[.11,.99],[0,1]],
 skirt:[[0,.26],[.28,.262],[.298,.29],[.272,.4],[.24,.5],[.218,.58],[0,.585]],
 coatTop:[[0,.5],[.255,.502],[.272,.6],[.27,.72],[.258,.82],[.235,.9],[.19,.955],[.11,.99],[0,1]],
 coat:[[0,.3],[.27,.302],[.295,.34],[.29,.45],[.275,.55],[0,.555]]};
const rAt=(pr,y)=>{for(let i=1;i<pr.length;i++){const a=pr[i-1],b=pr[i];if(y<=b[1]&&b[1]>a[1])return lerp(a[0],b[0],clamp((y-a[1])/(b[1]-a[1]),0,1))}return pr[pr.length-1][0]};
const surfZ=(pr,y,x)=>.86*Math.sqrt(Math.max(0,rAt(pr,y)**2-x*x));
const shell=(pr,y0,y1,d)=>pr.filter(p=>p[0]>0&&p[1]>=y0&&p[1]<=y1).map(p=>[p[0]+d,p[1]]);

/* ---------- MENSCHEN ----------
   Kopf ~45 % der Höhe (Figur ≈ 1,8 m). Gesicht: vordere Kopfhälfte mit planarer Atlas-Projektion, Lider als eigener Knochen (Blinzeln). */
const HIP=.46,SHY=.86,NECK=.97,HR=.4,HSX=1.04,HSY=.97,EYE_Y=-.04;
// Sammelkorb, der sich sichtbar füllt (vorerst nur im Testhof): je Ernte ein eigener Inhalt
const KORBART=['pilz','beere','apfel','kirsche','nuss','saat','traube','zapfen','tanne',...OBSTE.KORB.map(k=>'ob_'+k)];
function personBones(L,props){const shX=L.shX||.29,hy=NECK+HR*.93,hx=shX,hY=SHY-.37;
 const D=[['root',null,0,0,0],['hips','root',0,HIP,0],['torso','hips',0,HIP+.04,0],['head','torso',0,NECK,0],['lids','head',0,hy+EYE_Y*HR*HSY,0],
  ['armL','torso',shX,SHY,0],['armR','torso',-shX,SHY,0],['legL','hips',.1,HIP,0],['legR','hips',-.1,HIP,0]];
 for(const p of props){
  if(p==='basket')D.push(['basket','armL',hx,hY,0]);
  else if(p==='korb'){D.push(['korb','armL',hx,hY,0]);for(const k of KORBART)D.push(['in_'+k,'korb',hx,hY-.22,0])}
  else if(/^(axe|pick|saw|spade|mallet|flitsche)$/.test(p))D.push([p,'armR',-hx,hY,0]);
  else if(p==='bohle')D.push(['bohle','torso',-shX-.13,.56,.06]);
  else if(p==='rod'){D.push(['rod','armR',-hx,hY,0]);const t=ROD.tip(-hx,hY);D.push(['rodTip','rod',t.x,t.y,t.z])}
  else if(p==='bucket')D.push(['bucket','root',0,0,.62]);
  else if(p==='stool')D.push(['stool','root',0,0,0]);
  else if(p==='line')D.push(['line','root',0,0,0]);
  else if(p==='bobber'||p==='ripple')D.push([p,'root',0,CFG.waterY,3.2]);
  else if(p==='bike'){D.push(['bike','root',0,0,0],['wheelF','bike',0,.26,.5],['wheelB','bike',0,.26,-.5],['crank','bike',0,.28,0])}}
 return mkBones(D)}
// Frisuren für die eigene Figur. mh = trägt eine Kopfbedeckung, dann bleibt der Oberkopf frei
const FRISUR={
 stoppel(P,c,hy,hb,cap,R,mh){if(!mh)cap(PI*.47,-.4,1.025,c);P.add(SPH(R*.7,0,hy-.1*R,-.36*R,1.03,.86,.96,16,10),c,hb)},
 wuschel(P,c,hy,hb,cap,R,mh){const Z=CORE.rng(12);if(!mh){cap(PI*.47,-.4,1.07,c);for(let i=0;i<22;i++){const a=i*2.4,q=Math.sqrt((i+.5)/22)*.98,x=Math.sin(a)*q,z=Math.cos(a)*q-.14,y=Math.sqrt(Math.max(.06,1.1-q*q));P.add(SPH(R*(.27+.05*Z()),x*R*HSX,hy+y*R*.95,z*R,.72,1.25,.72,8,6,z*1.2+(Z()-.5)*.8,0,-x*1.2+(Z()-.5)*.8),c,hb,{k:i%3?1:.93})}for(const[x,y,r]of[[-.46,.5,.7],[-.16,.47,.25],[.16,.5,-.3],[.46,.47,-.75]])P.add(SPH(R*.25,x*R,hy+y*R,.82*R,.72,1.15,.5,10,7,-.3,0,r),c,hb)}
  for(const s of[-1,1])P.add(SPH(R*.18,s*R*.95*HSX,hy+.04*R,.02*R,.6,1.4,1,10,8),c,hb);P.add(SPH(R*.72,0,hy-.12*R,-.48*R,1.06,.84,.78,14,10),c,hb)},
 locken(P,c,hy,hb,cap,R,mh){if(!mh)cap(PI*.46,-.42,1.03,c);for(let i=0;i<54;i++){const y=1-(i+.5)/54*1.45,q=Math.sqrt(1-y*y),a=i*2.4,x=Math.sin(a)*q,z=Math.cos(a)*q;if(mh&&y>.18)continue;if(z>.2&&y<.5+.1*z||z>.05&&y<-.1)continue;P.add(SPH(R*(.19+.03*Math.sin(i*5)),x*R*1.04*HSX,hy+y*R*1.02,z*R*1.02,1,1,1,8,6),c,hb,{k:i%3?1:.92})}},
 afro(P,c,hy,hb,cap,R,mh){P.add(SPH(R*1.22,0,hy+(mh?-.04:.34)*R,-.3*R,1.1,mh?.62:1,1,22,14),c,hb);for(let i=0;i<30;i++){const y=1-(i+.5)/30*1.5,q=Math.sqrt(1-y*y),a=i*2.4,x=Math.sin(a)*q,z=Math.cos(a)*q;if(mh&&y>.1||z>.72)continue;P.add(SPH(R*.24,x*R*1.24,hy+(.34+y*1.1)*R,(z*1.1-.3)*R,1,1,1,8,6),c,hb,{k:i%2?1:.95})}},
 lang(P,c,hy,hb,cap,R,mh){if(!mh){cap(PI*.5,-.5,1.08,c);for(const s of[-1,1])P.add(SPH(R*.5,s*.36*R,hy+.6*R,.62*R,1,.34,.62,14,8,.25,0,-s*.42),c,hb)}
  P.add(SPH(R*.92,0,hy-.35*R,-.4*R,1.1,1.15,.62,18,12),c,hb);P.add(SPH(R*.8,0,hy-1.2*R,-.62*R,1.05,.85,.42,16,10),c,hb);for(const s of[-1,1])P.add(CAP(R*.23,R*.95,s*R*.94*HSX,hy-.5*R,.02*R,.06,0,s*.06,10,4),c,hb)},
 zopf(P,c,hy,hb,cap,R,mh){if(!mh){cap(PI*.5,-.34,1.06,c);P.add(SPH(R*.36,-.24*R,hy+.48*R,.82*R,1.35,.42,.5,12,8,-.5,0,.4),c,hb)}P.add(SPH(R*.7,0,hy-.06*R,-.44*R,1.05,.86,.8,14,10),c,hb);
  const u=mh?-.45:0;P.add(TOR(R*.16,R*.07,R*.62,hy+(.86+u)*R,-.62*R,.9,.7,0,TAU,12,6),'#c8362c',hb);for(const[x,y,z,r]of[[.8,.98,-.82,.29],[1.08,.78,-.98,.33],[1.22,.38,-1.0,.31],[1.24,-.04,-.95,.25],[1.2,-.38,-.88,.17],[1.15,-.6,-.82,.09]])P.add(SPH(R*r,x*R,hy+(y+u)*R,z*R,1,1.15,1,10,8),c,hb)},
 zoepfe(P,c,hy,hb,cap,R,mh){if(!mh){cap(PI*.5,-.42,1.07,c);for(const s of[-1,1])P.add(SPH(R*.5,s*.34*R,hy+.57*R,.64*R,1,.36,.62,14,8,.25,0,-s*.4),c,hb)}P.add(SPH(R*.7,0,hy-.1*R,-.44*R,1.05,.86,.8,14,10),c,hb);
  for(const s of[-1,1]){for(let i=0;i<5;i++)P.add(SPH(R*(.21-.016*i),s*(1.02+.05*i)*R,hy-(.22+.27*i)*R,(.02+.06*i)*R,1,.92,1,10,8),c,hb,{k:i%2?.92:1});P.add(TOR(R*.1,R*.05,s*1.24*R,hy-1.44*R,.3*R,PI/2,0,0,TAU,10,5),'#c8362c',hb);P.add(CONE(R*.13,R*.3,s*1.25*R,hy-1.6*R,.32*R,PI,0,0,8),c,hb)}}};
function hairParts(P,L,hy,hb){const R=HR,st=L.hair?L.hair[0]:'none',c=L.hair?L.hair[1]:'#000';
 const cap=(th,tilt,sc,col,yo=0,zo=0)=>P.add(xf(new THREE.SphereGeometry(R*sc,20,9,0,TAU,0,th),0,hy+yo*R,zo*R,tilt,0,0,HSX,1,1),col,hb);
 if(st==='short'){cap(PI*.47,-.36,1.07,c);
  for(const[x,y,z,rz,s]of[[-.36,.5,.8,.45,1.25],[.0,.56,.83,-.08,1.35],[.36,.49,.8,-.5,1.15]])P.add(SPH(R*.2*s,x*R*HSX,hy+y*R,z*R,1,.58,.62,14,10,-.35,0,rz),c,hb);
  for(const s of[-1,1])P.add(SPH(R*.16,s*R*.95*HSX,hy+.06*R,.08*R,.6,1.3,.9,10,8),c,hb);
  P.add(SPH(R*.7,0,hy-.12*R,-.5*R,1.05,.8,.75,14,10),c,hb);P.add(SPH(R*.14,0,hy+1.05*R,-.15*R,.8,1.3,.8,8,6,-.7,0,0),c,hb)}
 else if(st==='sides'){for(const s of[-1,1])P.add(SPH(R*.24,s*R*.9*HSX,hy+.02*R,-.2*R,.7,1.1,1.25,10,8),c,hb);const g=new THREE.SphereGeometry(R*1.05,24,10),q=g.attributes.position,n=g.attributes.normal;for(let i=0;i<q.count;i++){const u=(i%25)/24,v=Math.floor(i/25)/10,f=PI*(1.05+.9*u),t=PI*(.27+v*(.25+.125*Math.pow(Math.max(0,1-Math.pow(Math.abs(2*u-1),3)),.6))),x=-Math.cos(f)*Math.sin(t),y=Math.cos(t),z=Math.sin(f)*Math.sin(t);q.setXYZ(i,x*R*1.05,y*R*1.05,z*R*1.05);n.setXYZ(i,x,y,z)}P.add(xf(g,0,hy,0,0,0,0,HSX,HSY,1),c,hb)}   // Haarkranz von Ohr zu Ohr, vorher schauten hinten nur Splitter heraus
 else if(st==='bun'){cap(PI*.5,-.28,1.07,c);P.add(SPH(R*.34,-.2*R*HSX,hy+.36*R,.83*R,1.5,.42,.5,12,8,-.5,0,.35),c,hb);
  P.add(SPH(R*.68,0,hy-.1*R,-.48*R,1.05,.8,.75,14,10),c,hb);P.add(SPH(R*.3,0,hy+.12*R,-1.0*R,1,1,1,12,10),c,hb)}
 else if(st==='dutt'){cap(PI*.5,-.3,1.06,c);P.add(SPH(R*.36,.22*R,hy+.5*R,.8*R,1.35,.42,.5,12,8,-.5,0,-.4),c,hb);P.add(SPH(R*.68,0,hy-.1*R,-.48*R,1.05,.8,.75,14,10),c,hb);P.add(SPH(R*.4,0,hy+1.2*R,-.3*R,1,.88,1,14,10),c,hb);P.add(TOR(R*.24,R*.06,0,hy+.98*R,-.25*R,PI/2-.2,0,0,TAU,14,6),c,hb,{k:.8})}
 else if(st==='bob'){cap(PI*.5,-.55,1.08,c);P.add(SPH(R*.8,0,hy+.47*R,.6*R,1.0,.33,.52,16,10),c,hb);
  for(const s of[-1,1])P.add(SPH(R*.34,s*R*.86*HSX,hy-.18*R,-.05*R,.8,1.7,1.5,12,10),c,hb);P.add(SPH(R*.8,0,hy-.12*R,-.45*R,1.1,.85,.7,14,10),c,hb)}
 else if(st==='ring'){for(let k=0;k<=8;k++){const a=PI*.42+k*PI*1.16/8,yy=.02+.05*Math.cos(k*.8);P.add(SPH(R*(k%2?.2:.23),Math.sin(a)*R*.93*HSX,hy+yy*R,Math.cos(a)*R*.93,1,.78,1,10,8),c,hb)}}
 else if(FRISUR[st])FRISUR[st](P,c,hy,hb,cap,R,!!L.hat);
 // Mütze/Haube
 const h=L.hat;if(!h)return;const hc=h[1];
 if(h[0]==='flatcap'){P.add(SPH(R*1.02,0,hy+.62*R,.04*R,1.06,.42,1.1,22,10,.12),hc,hb);P.add(SPH(R*.58,0,hy+.5*R,.9*R,1.08,.13,.72,14,8,.28),hc,hb,{k:.85});
  P.add(SPH(R*.08,0,hy+1.06*R,.08*R,1,.6,1,8,6),hc,hb,{k:.8})}
 else if(h[0]==='schlapp'){const g=new THREE.LatheGeometry([[0,.98],[.5,.97],[.78,.86],[.9,.62],[.95,.42],[1.0,.36],[1.2,.3],[1.25,.27],[1.2,.235],[1.0,.27],[.9,.3]].reverse().map(p=>new THREE.Vector2(p[0]*R,p[1]*R)),26);g.rotateX(-.13);g.scale(HSX,1.12,1);g.translate(0,hy+.12*R,-.02*R);P.add(g,hc,hb);
  const b=new THREE.CylinderGeometry(.965*R,1.0*R,.13*R,26,1,true);b.translate(0,.47*R,0);b.rotateX(-.13);b.scale(HSX,1.12,1);b.translate(0,hy+.12*R,-.02*R);P.add(b,hc,hb,{k:.6})}
 else if(h[0]==='haube'){cap(PI*.42,-.42,1.12,hc);P.add(SPH(R*.92,0,hy+.86*R,-.2*R,1.08,.5,1.02,20,10,-.3),hc,hb);
  const th=PI*.42,rr=1.12*R*Math.sin(th),g=new THREE.TorusGeometry(rr,R*.075,5,24);g.rotateX(PI/2);g.translate(0,1.12*R*Math.cos(th),0);g.rotateX(-.42);g.scale(HSX,1,1);g.translate(0,hy,0);P.add(g,hc,hb,{k:.93})}
 else if(h[0]==='bobble'){cap(PI*.45,-.2,1.09,hc);const g=new THREE.TorusGeometry(R*1.07,R*.12,5,20);g.rotateX(PI/2);g.translate(0,.17*R,0);g.rotateX(-.2);g.scale(HSX,1,1);g.translate(0,hy,0);P.add(g,'#f1e7d8',hb);
  P.add(SPH(R*.23,0,hy+1.2*R,-.24*R,1,1,1,10,8),'#f6efe4',hb)}
 else if(h[0]==='helmet'){cap(PI*.42,-.25,1.13,hc);P.add(SPH(R*.5,0,hy+.6*R,.88*R,1.25,.16,.62,14,8,.3),hc,hb,{k:.8});
  }
 else if(h[0]==='scarf'){cap(PI*.5,-.75,1.09,hc);for(const s of[-1,1])P.add(SPH(R*.3,s*R*.88*HSX,hy-.32*R,-.05*R,.55,1.1,1,10,8),hc,hb);
  P.add(SPH(R*.16,0,hy-.88*R,.42*R,1,.8,.8,8,6),hc,hb,{k:.9})}}
function headParts(P,L,bi){const hy=NECK+HR*.93,hb=bi.head,fc={cell:L.cell,x:0,y:hy,rx:HR*HSX,ry:HR*HSY};
 P.add(xf(new THREE.SphereGeometry(HR,22,14,0,PI),0,hy,0,0,0,0,HSX,HSY,1),'#ffffff',hb,{face:fc});   // Gesichtshälfte
 P.add(xf(new THREE.SphereGeometry(HR,22,14,PI,PI),0,hy,0,0,0,0,HSX,HSY,1),L.skin,hb);              // Hinterkopf
 const f=L.face||{},ex=f.ex||.31,ey=EYE_Y,er=f.er||.1;
 for(const s of[-1,1]){const x=s*ex*HR*HSX,y=hy+ey*HR*HSY,z=Math.sqrt(Math.max(0,1-ex*ex-ey*ey))*HR;
  P.add(SPH(er*HR*1.4,x,y,z-.006,1,1,.33,10,8,0,s*Math.asin(ex)*.95,0),L.skin,bi.lids,{k:.94});              // Lid (normal auf 0 skaliert)
  {const q=er*HR*1.4;P.add(xf(new THREE.TorusGeometry(q*.86,q*.1,5,12,PI*.8),x,y+q*.35,z+q*.17,0,s*Math.asin(ex)*.95,PI+PI*.1),'#3a2418',bi.lids)}   // geschlossenes Lid: dunkler Bogen
  P.add(SPH(HR*.16,s*HR*HSX*.97,hy-.06*HR,-.02*HR,.55,1,.8,10,8),L.skin,hb,{k:.95})}                         // Ohren
 P.add(SPH(HR*(L.noseR||.075),0,hy-.17*HR,HR*.975,1,.85,.8,10,8),L.noseC||L.skin,hb,{k:.97});
 if(L.mous)for(const s of[-1,1])P.add(SPH(HR*.2,s*.13*HR*HSX,hy-.31*HR,.92*HR,1,.45,.52,10,8,0,0,-s*.3),L.mous,hb);
 if(L.beard){if(!L.backe)P.add(SPH(HR*.5,0,hy-.52*HR,.48*HR,1.1,.82,.86,14,10),L.beard,hb);for(const s of[-1,1])P.add(SPH(HR*.17,s*.12*HR,hy-.3*HR,.93*HR,1,.45,.5,8,6,0,0,-s*.25),L.beard,hb)}
 /* Vollbart aus einem Stück, von einem Ohr zum anderen. Alle Ränder tauchen ins Gesicht ein, von keiner Seite sieht man dahinter
    (Bastian, 29.12.2026: „Der Bart von Kalle ist aus manchen Blickwinkeln nicht an seinem Gesicht, da ist eine Lücke zwischen“) */
 if(L.backe){const g=new THREE.PlaneGeometry(1,1,40,14),q=g.attributes.position,st=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)},gr=PI/180;for(let i=0;i<q.count;i++){const u=q.getX(i)*2,w=.5-q.getY(i),a=Math.abs(u),v=.5-.5*Math.cos(PI*w),p=u*92*gr,o=lerp(119,84,Math.pow(a,2.4)),e=lerp(153,104,Math.pow(a,2)),t=lerp(o,e,v)*gr,s=Math.sin(PI*v),r=1+.16*Math.pow(s,.6)*(1-.62*a*a*a)-.08*(1-Math.min(1,s*3))-.1*st(.93,1,a);q.setXYZ(i,Math.sin(t)*Math.sin(p)*HR*HSX*r,hy+(Math.cos(t)*HSY*r-.07*s*st(.3,.8,v)*(1-a))*HR,Math.sin(t)*Math.cos(p)*HR*r)}g.computeVertexNormals();P.add(g,L.beard,hb)}
 hairParts(P,L,hy,hb)}
function basketParts(P,b,x,y,z,big=1,leer){const B=big;
 P.add(TOR(.13*B,.016,x,y-.13*B,z,0,PI/2,0,PI,14,6),'#a8743a',b);
 P.add(CYL(.17*B,.13*B,.17*B,x,y-.22*B,z,0,0,0,14),'#c08a4a',b);P.add(CYL(.155*B,.155*B,.012,x,y-(leer?.131:.14)*B,z,0,0,0,14),'#6e4a28',b,{ao:false});
 for(const yy of[-.19,-.25])P.add(TOR((.13+.04*(yy+.305)/.17)*B+.004,.012,x,y+yy*B,z,PI/2,0,0,TAU,18,5),'#a06a34',b);
 if(leer)return;
 P.add(SPH(.06*B,x+.05*B,y-.12*B,z+.03*B,1,1,1,8,6),'#d9483b',b);P.add(SPH(.055*B,x-.05*B,y-.12*B,z-.03*B,1,1,1,8,6),'#e8902e',b);P.add(SPH(.05*B,x,y-.11*B,z+.07*B,1,1,1,8,6),'#7ab24f',b)}
// Requisiten in Arbeitshaltung bauen und in die Bindungspose zurückdrehen: Q_bind = Hand + R⁻¹ · q
function workXf(g,ex,ey,ez,hx,hy){_MI.makeRotationFromEuler(_E.set(ex,ey,ez)).invert();g.applyMatrix4(_MI);g.translate(hx,hy,0);return g}
const ROD={eul:[-1.05,0,.25],len:2.05,tip(hx,hy){_V.set(0,Math.cos(1),Math.sin(1)).multiplyScalar(this.len);_MI.makeRotationFromEuler(_E.set(...this.eul)).invert();_V.applyMatrix4(_MI);return{x:_V.x+hx,y:_V.y+hy,z:_V.z}}};
const FLL=1.08;
function propParts(P,bi,shX){const hx=shX,hY=SHY-.37;
 if(bi.basket!==undefined)basketParts(P,bi.basket,hx,hY,0);
 if(bi.korb!==undefined){basketParts(P,bi.korb,hx,hY,0,1.2,1);const yo=hY-.158;
  const L={pilz:[.075,7,['#8a5230','#9c5f34','#d9a04a','#7d4a2c']],beere:[.034,24,['#2c1738','#3b1d49','#241230']],apfel:[.074,7,['#d5402f','#c93a2a','#de7a34']],kirsche:[.042,17,['#b3152a','#c81f35','#9c1024']],nuss:[.044,16,['#a8713f','#94602f','#b98350']],saat:[.017,60,['#e8c470','#d9ad55','#f0d68e']],traube:[.036,34,['#4a2478','#5c3192','#3a1a60']],zapfen:[.05,11,['#8a5230','#a3683c','#744326']],tanne:[.05,16,['#2c5a34','#3a7042','#234a2b']],ob_birne:[.076,7,['#e6c22e','#dcb62a','#e08a3c']],ob_zwetschge:[.052,14,['#3f3290','#51419f','#33287a']],ob_walnuss:[.055,13,['#b07a42','#9a6836','#c08a50']],ob_holunder:[.03,34,['#2a1636','#3b2150','#7a3350']],ob_johannis:[.032,34,['#d0141f','#b80f1a','#e8323a']],ob_stachel:[.05,15,['#b4cc50','#a3bd44','#b8485a']],ob_hagebutte:[.044,18,['#e0301a','#c92a18','#ea5a28']]};
  for(const k of KORBART){const[r,n,F]=L[k],b=bi['in_'+k];if(k==='saat')P.add(SPH(.17,hx,yo-.012,0,1,.16,1,14,6),'#d4a850',b);for(let i=0;i<n;i++){const oben=i>=n*.72,u=oben?.35:Math.sqrt((i+.5)/(n*.72)),q=(.165-r*.7)*u,a=i*2.4,X=hx+Math.cos(a)*q,Zz=Math.sin(a)*q,Y=yo+(oben?r*1.15:r*.25);
   if(k==='pilz'){P.add(SPH(r,X,Y+.02,Zz,1,.62,1,10,7),F[i%4],b);P.add(CYL(r*.32,r*.4,r*.9,X+Math.cos(a)*r*.2,Y-.012,Zz+Math.sin(a)*r*.2,.5*Math.sin(a),0,-.5*Math.cos(a),7),'#f0e2c8',b)}
   else if(k==='zapfen'){for(let j=0;j<5;j++)P.add(SPH(r*(1-.17*Math.abs(j-1.6)),X+Math.cos(a*1.7)*(j-2)*r*.62,Y+.01,Zz+Math.sin(a*1.7)*(j-2)*r*.62,1,.95,1,8,6),F[(i+j)%3],b)}
   else if(k==='tanne'){const w=a*1.3,L=.17;P.add(CYL(.008,.011,L*1.5,X,Y+.05,Zz,.95*Math.sin(w),0,-.95*Math.cos(w),4),'#7a5130',b);for(let j=0;j<4;j++)for(const s of[-1,1])P.add(CYL(.004,.024,.1,X+Math.cos(w)*(j-1)*.04+s*Math.sin(w)*.03,Y+.045+j*.03,Zz+Math.sin(w)*(j-1)*.04-s*Math.cos(w)*.03,.9*Math.sin(w)-s*.7*Math.cos(w),0,-.9*Math.cos(w)-s*.7*Math.sin(w),4),F[(i+j)%3],b)}
   else{P.add(SPH(r,X,Y,Zz,1,k==='nuss'?1.1:1,1,8,6),F[i%3],b);if(k==='apfel')P.add(CYL(.006,.008,.04,X,Y+r,Zz,.3,0,.2,4),'#5a3a22',b);if(k==='nuss')P.add(SPH(r*.9,X,Y-r*.35,Zz,1.05,.6,1.05,7,5),'#8fae52',b)}}}}
 // Mistgabel: drei Zinken. Wie sie gehalten wird, rechnet gabelHalten aus: im Stehen aufrecht auf dem Boden, beim Gehen über der Schulter
 if(bi.axe!==undefined){const b=bi.axe;P.add(CYL(.026,.03,.68,-hx,hY-.26,0),'#9a6a3a',b);P.add(BOX(.07,.16,.2,-hx,hY-.56,.08,0,0,0,.02),'#8d959c',b);P.add(BOX(.074,.16,.04,-hx,hY-.56,.19),'#dfe3e6',b)}
 if(bi.pick!==undefined){const b=bi.pick,y=hY-.62,R=.44;P.add(CYL(.026,.032,.76,-hx,hY-.28,0),'#9a6a3a',b);P.add(TOR(R,.034,-hx,y+R,0,0,PI/2,-PI/2-.62,1.24,14,6),'#7d868e',b);P.add(BOX(.085,.1,.12,-hx,y,0,0,0,0,.02),'#8d959c',b);for(const q of[1,-1])P.add(CYL(.004,.036,.13,-hx,y+R-R*Math.cos(.76),q*R*Math.sin(.76),q*(PI/2-.7),0,0,7),'#dfe3e6',b)}
 if(bi.saw!==undefined){const b=bi.saw,e=[-1,0,.2],W=(g,c)=>P.add(workXf(g,...e,-hx,hY),c,b);let g=new THREE.TorusGeometry(.4,.026,7,20,PI);g.rotateY(PI/2);g.scale(1,.72,1);g.translate(0,-.04,.38);W(g,'#d2453a');g=new THREE.BoxGeometry(.014,.07,.8);g.translate(0,-.05,.38);W(g,'#c9d0d6');for(let i=0;i<9;i++){g=new THREE.ConeGeometry(.034,.05,4);g.rotateX(PI);g.scale(.35,1,1);g.translate(0,-.105,.06+i*.08);W(g,'#eef1f3')}g=new THREE.CylinderGeometry(.034,.034,.2,8);g.translate(0,0,0);W(g,'#9a6a3a')}
 if(bi.spade!==undefined){const b=bi.spade,e=[-.95,0,.15],W=(g,t,c)=>{g.rotateX(-.62);g.translate(0,-t*.814,t*.581);P.add(workXf(g,...e,-hx,hY),c,b)};W(new THREE.CylinderGeometry(.024,.024,1.02,7),.18,'#b07a44');let g=new THREE.CylinderGeometry(.024,.024,.24,7);g.rotateZ(PI/2);W(g,-.34,'#8a5a32');W(new RoundedBoxGeometry(.25,.33,.03,2,.014),.84,'#7d868e');W(new THREE.BoxGeometry(.2,.05,.032),1.01,'#dfe3e6')}
 if(bi.mallet!==undefined){const b=bi.mallet,y=hY-.5;P.add(CYL(.026,.03,.66,-hx,hY-.24,0),'#b07a44',b);P.add(CYL(.108,.108,.34,-hx,y,0,PI/2,0,0,16),'#c68a4c',b);for(const q of[1,-1]){P.add(CYL(.112,.112,.03,-hx,y,q*.115,PI/2,0,0,16),'#7a4e2c',b);P.add(CYL(.094,.094,.012,-hx,y,q*.172,PI/2,0,0,16),'#e3b679',b,{ao:false})}}
 // Flitsche (Wasserschieber): hängt gerade an der Hand; updAvatar dreht sie so, dass die Gummilippe auf dem Boden liegt
 if(bi.flitsche!==undefined){const b=bi.flitsche,W=(g,t,c)=>{g.translate(-hx,hY-t,0);P.add(g,c,b)};W(new THREE.CylinderGeometry(.024,.024,1.22,8),.33,'#d9a860');W(new THREE.CylinderGeometry(.03,.03,.16,8),-.24,'#c8362c');W(new THREE.CylinderGeometry(.03,.042,.12,8),.95,'#7d868e');W(new RoundedBoxGeometry(.72,.07,.07,2,.016),FLL-.09,'#c3cbd2');W(new THREE.BoxGeometry(.76,.1,.03),FLL-.04,'#26282b')}
 if(bi.rod!==undefined){const b=bi.rod,e=ROD.eul;let g=new THREE.CylinderGeometry(.011,.022,ROD.len+.14,6);g.translate(0,(ROD.len+.14)/2-.14,0);g.rotateX(1);P.add(workXf(g,...e,-hx,hY),'#6b4a2a',b);
  g=new THREE.CylinderGeometry(.032,.032,.26,8);g.translate(0,.0,0);g.rotateX(1);P.add(workXf(g,...e,-hx,hY),'#c9a06a',b);
  g=new THREE.CylinderGeometry(.045,.045,.05,10);g.rotateZ(PI/2);g.translate(0,.1,.02);P.add(workXf(g,...e,-hx,hY),'#8d959c',b)}
 if(bi.bucket!==undefined){const b=bi.bucket;P.add(CYL(.17,.135,.28,0,.14,.62,0,0,0,14),'#b4bcc4',b);P.add(CYL(.155,.155,.01,0,.27,.62,0,0,0,14),'#fbfaf5',b,{ao:false});
  P.add(TOR(.17,.014,0,.28,.62,PI/2,0,0,TAU,18,5),'#8f979e',b);P.add(TOR(.16,.01,0,.28,.62,0,PI/2,0,PI,12,4),'#6f777e',b)}
 if(bi.stool!==undefined){const b=bi.stool;P.add(CYL(.17,.17,.05,0,.235,-.02,0,0,0,12),'#a8743a',b);
  for(let k=0;k<3;k++){const a=k*TAU/3;P.add(CYL(.022,.022,.24,Math.sin(a)*.1,.11,-.02+Math.cos(a)*.1,Math.cos(a)*.18,0,-Math.sin(a)*.18,6),'#8a5a32',b)}}
 if(bi.bohle!==undefined)for(const[y,z,c]of[[0,0,'#dcae72'],[.055,.07,'#c99658']])P.add(BOX(.15,.045,1.5,-hx-.13,.56+y,.06+z,0,.02,0,.008),c,bi.bohle);
 if(bi.line!==undefined)P.add(CYL(.0075,.0075,1,0,.5,0,0,0,0,4),'#f4f0e6',bi.line,{ao:false});
 if(bi.bobber!==undefined){const b=bi.bobber,y=CFG.waterY;P.add(xf(new THREE.SphereGeometry(.075,10,6,0,TAU,0,PI/2),0,y+.02,3.2),'#d63a2e',b,{ao:false});
  P.add(xf(new THREE.SphereGeometry(.075,10,6,0,TAU,PI/2,PI/2),0,y+.02,3.2),'#f6f3ec',b,{ao:false});P.add(CYL(.012,.012,.1,0,y+.13,3.2,0,0,0,5),'#f2c94c',b,{ao:false})}
 if(bi.ripple!==undefined)P.add(TOR(.2,.012,0,CFG.waterY+.005,3.2,PI/2,0,0,TAU,24,4),'#eaf6fa',bi.ripple,{ao:false})}
function bikeParts(P,bi,col,front){const F=col,b=bi.bike,R=.26;
 for(const[n,z]of[['wheelF',.5],['wheelB',-.5]]){const w=bi[n];P.add(TOR(R,.03,0,R,z,0,PI/2,0,TAU,22,6),'#2a2a2a',w);P.add(CYL(.035,.035,.08,0,R,z,0,0,PI/2,8),'#b4bcc4',w);
  for(let k=0;k<3;k++)P.add(BOX(.012,R*2-.04,.012,0,R,z,k*PI/3,0,0),'#c9ced3',w,{ao:false})}
 const tube=(a,c,r=.022,cl=F)=>{const d=new THREE.Vector3(c[0]-a[0],c[1]-a[1],c[2]-a[2]),L=d.length(),g=new THREE.CylinderGeometry(r,r,L,6);
  g.applyMatrix4(_M.makeRotationFromQuaternion(_Q.setFromUnitVectors(_Y,d.normalize())));g.translate((a[0]+c[0])/2,(a[1]+c[1])/2,(a[2]+c[2])/2);P.add(g,cl,b)};
 const crank=[0,.28,0],seat=[0,.62,-.17],head=[0,.72,.36];
 tube(crank,seat);tube(seat,head);tube(crank,head);tube(crank,[0,R,-.5]);tube(seat,[0,R,-.5]);tube(head,[0,R,.5]);tube(head,[0,.95,.32],.018,'#3a3a3a');
 P.add(BOX(.5,.03,.03,0,.96,.32,0,0,0,.012),'#3a3a3a',b);for(const s of[-1,1])P.add(CAP(.025,.08,s*.24,.96,.32,0,0,PI/2,6,2),'#2a2a2a',b);
 P.add(BOX(.12,.04,.22,0,.655,-.19,0,0,0,.018),'#2e2a28',b);
 if(front){P.add(BOX(.32,.2,.24,0,.92,.52,0,0,0,.03),'#c08a4a',b);P.add(SPH(.07,.06,1.04,.5,1,1,1,8,6),'#e8902e',b);P.add(SPH(.06,-.06,1.03,.55,1,1,1,8,6),'#7ab24f',b)}
 P.add(SPH(.045,0,.8,.39,1,1,1,8,6),'#fff3c4',b,{ao:false});
 const c=bi.crank;P.add(CYL(.05,.05,.06,0,.28,0,0,0,PI/2,10),'#8d959c',c);for(const s of[-1,1]){P.add(BOX(.02,.2,.03,s*.07,.28-s*.08,0,0,0,0),'#8d959c',c);P.add(BOX(.1,.025,.06,s*.11,.28-s*.17,0,0,0,0),'#2a2a2a',c)}}
function buildPerson(key,props=[]){const L=LOOKS[key],shX=L.shX||.29,bones=personBones(L,props),bi=bones.idx,P=new PB({lo:0,hi:.5});
 headParts(P,L,bi);
 const pr=PROF[L.top[0]],tc=L.top[1],tex=L.top[2]?{cell:CELL[L.top[2]]}:{};
 P.add(LATHE(pr,22),tc,bi.torso,tex);
 if(L.skirt)P.add(LATHE(PROF[L.skirt[0]],22),L.skirt[1],bi.hips);
 P.add(SPH(.215,0,.48,0,1,.62,.84,14,10),L.skirt?L.skirt[1]:L.legs,bi.hips);
 for(const s of[1,-1]){const b=s>0?bi.legL:bi.legR;P.add(GLIED(.085,.27,s*.1,.27,0),L.legs,b);
  P.add(SPH(.1,s*.1,.078,.04,1,.8,1.45,12,8),L.shoes,b);P.add(SPH(.1,s*.1,.035,.04,1.05,.32,1.5,12,6),L.shoes,b,{k:.55})}
 const sl=L.sleeve||[tc,L.top[2]];
 for(const s of[1,-1]){const b=s>0?bi.armL:bi.armR;
  if(L.rolled){P.add(CAP(.075,.08,s*shX,SHY-.09,0),sl[0],b);P.add(CAP(.066,.14,s*shX,SHY-.25,0),L.skin,b);P.add(CYL(.082,.082,.07,s*shX,SHY-.17,0),sl[0],b,{k:.85})}
  else{P.add(GLIED(.072,.2,s*shX,SHY-.15,0),sl[0],b,sl[1]?{cell:CELL[sl[1]]}:{});if(L.cuffs)P.add(CYL(.077,.08,.05,s*shX,SHY-.3,0),sl[0],b,{k:.78})}
  P.add(SPH(.078,s*shX,SHY-.37,0,1,1.05,1,12,10),L.skin,b)}
 // Kleidungsdetails
 if(L.collar)P.add(TOR(.17,.05,0,.965,0,PI/2,0,0,TAU,22,8,1,.86,1),L.collar,bi.torso);
 if(L.pockets)for(const s of[-1,1]){const y=.57,x=s*.13;P.add(BOX(.12,.1,.035,x,y,surfZ(pr,y,x)-.004,-.06,s*.42,0,.014),tc,bi.torso,{k:.78})}
 if((L.cuffs||L.pockets)&&!L.tie)for(const y of[.62,.74,.86])P.add(SPH(.018,0,y,surfZ(pr,y,0)+.002,1,1,.6,6,4),'#c9b48a',bi.torso);
 if(L.vest)P.add(LATHE(shell(pr,.44,.93,.018),22,.86,.5,TAU-1),L.vest,bi.torso);
 if(L.apron){P.add(LATHE(shell(PROF.dress,.23,.56,.016),16,.86,-1,2),L.apron,bi.hips);P.add(LATHE(shell(PROF.bodice,.58,.92,.014),12,.86,-.62,1.24),L.apron,bi.torso);
  P.add(TOR(rAt(PROF.bodice,.56)+.01,.022,0,.56,0,PI/2,0,0,TAU,24,6,1,.86,1),L.apron,bi.torso)}
 if(L.apronD){P.add(LATHE(shell(pr,.4,.9,.016),16,.86,-1.05,2.1),L.apronD,bi.torso);P.add(TOR(.16,.02,0,.955,.03,PI/2-.35,0,0,TAU,20,5,1,.86,1),L.apronD,bi.torso)}
 if(L.latz){P.add(LATHE(shell(pr,.4,.58,.02),22),L.latz,bi.torso);P.add(LATHE(shell(pr,.5,.82,.022),14,.86,-.78,1.56),L.latz,bi.torso);P.add(BOX(.15,.1,.02,0,.69,surfZ(pr,.69,0)+.03,-.04,0,0,.01),L.latz,bi.torso,{k:.82});
  for(const s of[-1,1]){P.add(BOX(.05,.17,.024,s*.13,.85,surfZ(pr,.85,.13)+.012,-.5,0,-s*.12,.008),L.latz,bi.torso,{k:.9});P.add(SPH(.022,s*.125,.785,surfZ(pr,.785,.125)+.026,1,1,.6,8,6),'#e2b84a',bi.torso);P.add(BOX(.05,.42,.024,s*.1,.74,-surfZ(pr,.74,.1)-.014,.06,0,s*.16,.008),L.latz,bi.torso,{k:.9})}}
 if(L.blouse)for(const s of[-1,1])P.add(SPH(.09,s*.075,.955,.15,1,.3,.75,10,8,.3,0,-s*.5),L.blouse,bi.torso);
 if(L.schal){P.add(TOR(.165,.048,0,.955,.01,PI/2-.12,0,0,TAU,20,7,1,.9,1),L.schal,bi.torso);P.add(SPH(.05,0,.92,surfZ(pr,.9,0)+.03,1,.9,.7,8,6),L.schal,bi.torso,{k:.9});for(const q of[-1,1])P.add(BOX(.06,.13,.022,q*.035,.85,surfZ(pr,.85,0)+.018,-.12,0,q*.25,.01),L.schal,bi.torso,{k:.92})}
 if(L.tie){P.add(BOX(.075,.3,.03,0,.74,surfZ(pr,.74,0)+.006,-.1,0,0,.012),L.tie,bi.torso);P.add(SPH(.048,0,.915,surfZ(pr,.915,0)+.012,1,.8,.6,8,6),L.tie,bi.torso,{k:.9})}
 if(L.buttons)for(const y of[.56,.65,.74,.83])P.add(SPH(.02,0,y,surfZ(pr,y,0)+.002,1,1,.7,6,4),L.buttons,bi.torso);
 if(L.pack){const z=-(surfZ(pr,.72,0)+.09);P.add(BOX(.36,.42,.2,0,.72,z,0,0,0,.07),L.pack,bi.torso);P.add(CYL(.075,.075,.38,0,.97,z+.02,0,0,PI/2,10),'#5a7a4a',bi.torso);
  for(const s of[-1,1])P.add(BOX(.045,.34,.02,s*.13,.76,surfZ(pr,.76,s*.13)+.002,-.12,0,0,.008),L.pack,bi.torso,{k:.75})}
 if(L.basket)basketParts(P,bi.armL,shX,SHY-.37,0,1.05);
 if(L.bike)bikeParts(P,bi,L.bike[0],L.bike[1]);
 propParts(P,bi,shX);
 return{geo:P.build(),bones}}

/* ---------- HUNDERASSEN (Auswahl, sobald die Hundehütte fertig ist) ---------- Form, Farben und Bewegung stehen in hunde.js */
const HUNDE=HUND.RASSEN;
// HUNDE IM AUSWAHLFENSTER: ein einziger kleiner Zeichner für alles. hundSchau zeigt den gewählten Hund lebendig, hundBild liefert die kleinen Bilder, hundBildEnde räumt auf
const HB={r:null,S:null,N:560};
function hbSzene(k,sex,grob){const s=new THREE.Scene(),d=HUND.baue(k,sex,grob?1.55:1),mt=HUND.material(),m=new THREE.SkinnedMesh(d.geo,mt),sk=new THREE.Skeleton(d.bones.list);m.add(d.bones.list[0]);m.updateMatrixWorld(true);m.bind(sk);m.frustumCulled=false;s.add(m);m.rotation.y=.78;
 s.add(new THREE.HemisphereLight(0xfff6e8,0xb79a7a,2.1));const l=new THREE.DirectionalLight(0xfff1da,2.6);l.position.set(-1.6,2.6,2.4);s.add(l);const l2=new THREE.DirectionalLight(0xcfe0ff,.9);l2.position.set(2,1,-1.5);s.add(l2);
 return{key:k+sex,s,m,d,rig:new HUND.Rig(d),c:new THREE.PerspectiveCamera(17,1,.1,30),t:0,akt:null,weg(){d.geo.dispose();mt.dispose();sk.dispose()}}}
// Kamera so stellen, dass der ganze Hund im Bild ist: rand = Anteil Luft, unten = Höhe der Pfoten im Bild (0..1)
function hbRahmen(S,rand,unten){const m=S.m,n=S.d.geo.attributes.position.count,v=new THREE.Vector3(),c=S.c,P=[];m.updateMatrixWorld(true);S.d.bones.list.forEach(b=>b.updateMatrixWorld(true));for(let i=0;i<n;i+=9){m.getVertexPosition(i,v);P.push(v.clone().applyMatrix4(m.matrixWorld))}
 let z=5,x=0,y=.4;for(let q=0;q<5;q++){c.position.set(x,y+z*.13,z);c.lookAt(x,y,0);c.updateMatrixWorld();c.updateProjectionMatrix();let a=9,b=-9,u=9,o=-9;for(const p of P){v.copy(p).project(c);a=Math.min(a,v.x);b=Math.max(b,v.x);u=Math.min(u,v.y);o=Math.max(o,v.y)}
  const h=z*Math.tan(c.fov*Math.PI/360),k=Math.max(b-a,o-u)/(2*(1-rand));x+=(a+b)/2*h;y+=(unten==null?(u+o)/2:u-(unten*2-1)*k)*h;z*=k}}
function hbMal(S,ziel,g){if(!HB.r){HB.r=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});HB.r.setPixelRatio(1);HB.r.setSize(HB.N,HB.N,false);HB.r.toneMapping=THREE.NoToneMapping}HB.r.setViewport(0,0,g,g);HB.r.render(S.s,S.c);const x=ziel.getContext('2d');x.clearRect(0,0,ziel.width,ziel.height);x.drawImage(HB.r.domElement,0,HB.N-g,g,g,0,0,ziel.width,ziel.height)}
function hundBild(k,sex){const S=hbSzene(k,sex,true),z=document.createElement('canvas');z.width=z.height=176;S.rig.bild({art:'steh',blick:-.5,hechel:.8,freude:.3});hbRahmen(S,.09);hbMal(S,z,352);S.weg();return z.toDataURL('image/png')}
// Ein Bild der lebendigen Vorschau malen. Wechselt die Rasse, wird der neue Hund gebaut
function hundSchau(ziel,k,sex,dt){let S=HB.S;if(!S||S.key!==k+sex){if(S)S.weg();S=HB.S=hbSzene(k,sex,false);S.rig.bild({art:'steh',blick:-.5,hechel:1,freude:.5});hbRahmen(S,.13,.1);dt=0}
 S.t+=dt;if(!S.akt&&S.t>4.2){S.t=0;S.n=((S.n==null?-1:S.n)+1)%4;S.akt=['kopfschief','pfote','kopfschief','strecken'][S.n];S.d2=AD[S.akt]||2.4;S.seite=S.n?-1:1}if(S.akt&&S.t>S.d2){S.akt=null;S.t=0}
 S.rig.schritt(Math.min(dt,.05),{art:'steh',blick:-.5,hechel:S.akt?0:1,freude:.55,akt:S.akt,u:S.akt?S.t:0,d:S.d2||1,seite:S.seite});hbMal(S,ziel,HB.N)}
function hundBildEnde(){if(HB.S){HB.S.weg();HB.S=null}if(HB.r){HB.r.dispose();HB.r.forceContextLoss();HB.r=null}}
/* ---------- EIGENE FIGUR (Entwurf, vorerst nur im Testhof) ----------
   Auswahl als kleine Zahlen: f Frisur, hf Haarfarbe, h Haut, k Kleidung, kf Farbe, b Hosenfarbe, m Mütze, mf Mützenfarbe, br Brille, s Sommersprossen, w Wimpern, ba Bart, g 0 männlich, 1 weiblich (etwas schmalere Taille, vollerer Mund) */
const ICH={
 frisur:[['short','Kurz'],['wuschel','Wuschelig'],['stoppel','Stoppeln'],['locken','Locken'],['afro','Afro'],['bob','Bob'],['lang','Lang'],['zopf','Zopf'],['zoepfe','Zöpfe'],['dutt','Dutt'],['sides','Haarkranz'],['none','Glatze'],
  ['scheitel','Seitenscheitel'],['tolle','Tolle'],['pilz','Pilzkopf'],['pixie','Pixie'],['iro','Irokese'],['nacken','Schulterlang'],['wellen','Wellen'],['llocken','Lange Locken'],['halb','Halb hoch'],['seitzopf','Seitenzopf'],['kranz','Flechtkranz'],['zweidutt','Zwei Dutts'],['rasta','Rastazöpfe']],
 haar:['#241a17','#4a2e1e','#6b4126','#9a5a2e','#c8743a','#d9b35a','#efdfb0','#b5afa6','#efece6','#a8324a','#3f6ea8','#7a4f9a','#e29ab4','#3f8f7a'],
 haut:['#f8dcc6','#f2c49e','#e2a97c','#c98a5e','#a56a43','#7d4b2e','#5a3522'],
 kleid:[['jacke','Hofjacke'],['latz','Latzhose'],['karo','Karohemd'],['strick','Strickpulli'],['kleid','Kleid'],['regen','Regenmantel'],
  ['tshirt','T-Shirt'],['ringel','Ringelshirt'],['hoodie','Kapuzenpulli'],['weste','Steppweste'],['norweger','Norweger'],['overall','Overall'],['schuerze','Schürze'],['kittel','Blauer Kittel'],['anzug','Sonntagsanzug'],['rock','Rock und Bluse'],['blumen','Blumenkleid'],['latzrock','Latzrock']],
 farbe:['#3d5a3a','#2f6a9a','#a8323a','#d9822b','#e2b53a','#7a4f9a','#d98aa0','#3f8f86','#8a5a36','#f2ece0','#5f666e','#22344f','#2b2a2d','#7a2436','#8fb8d8','#a3bf96'],
 hose:['#3b5a8a','#2f3a4f','#6a4a30','#4f6a3e','#8d8478','#3a3632','#e2d6be','#7a2f36','#1f2230','#c29a62'],
 hut:[['','Ohne'],['flatcap','Schiebermütze'],['schlapp','Strohhut'],['bobble','Bommelmütze'],['scarf','Kopftuch'],['cap','Schirmmütze'],['angler','Anglerhut'],['filz','Filzhut'],['ohr','Fellmütze'],['stirn','Stirnband'],['blumen','Blumenkranz']],
 bart:[['','Kein Bart'],['mous','Schnauzer'],['beard','Vollbart'],['drei','Dreitagebart'],['kinn','Kinnbart'],['backen','Backenbart'],['rausch','Rauschebart']],
 brille:[['','Ohne'],['rund','Rund'],['eckig','Eckig'],['sonne','Sonnenbrille'],['gold','Klein und golden']],
 schuh:[['','Passend'],['halb','Halbschuhe'],['turn','Turnschuhe'],['gummi','Gummistiefel'],['gelb','Gelbe Stiefel'],['reit','Reitstiefel'],['holz','Holzschuhe']],
 // so viele davon gibt es schon im normalen Spiel; der Rest steht erst in Probe und Testhof
 alt:{frisur:12,haar:12,kleid:6,farbe:11,hose:6,hut:5,bart:3}};
const ICH0={g:0,f:0,hf:2,h:1,k:0,kf:0,b:0,m:0,mf:2,br:0,s:1,w:0,ba:0,sc:0};
function ichLook(c,cell){{const A=ICH.alt,v=(k,n,e)=>(c[k]|0)>=n?e:c[k];c={...c,f:v('f',A.frisur,0),k:v('k',A.kleid,(c.k|0)>=15?4:0),m:v('m',A.hut,0),ba:v('ba',A.bart,0)}}const g=(L,i)=>L[clamp(i|0,0,L.length-1)],haar=(ichKit(),FIGUR.look(c).haar),haut=g(ICH.haut,c.h),fa=g(ICH.farbe,c.kf),ho=g(ICH.hose,c.b),kl=g(ICH.kleid,c.k)[0],hu=g(ICH.hut,c.m)[0],ba=g(ICH.bart,c.ba)[0],fr=g(ICH.frisur,c.f)[0],dunkel=c.h>3;
 const L={cell,skin:haut,hair:hu==='scarf'?null:[hu&&(fr==='short'||fr==='dutt')?'sides':fr,haar],legs:ho,shoes:'#5a3a22',
  face:{brow:haar,bw:.05,freck:c.s&&!dunkel?1:0,lash:c.w,glass:c.br?'#3a2a2a':null,ch:dunkel?'190,70,70':'238,120,128',ca:dunkel?.34:.6}};
 if(fr==='bob'&&hu)L.hair=['sides',haar];if(hu)L.hat=[hu,hu==='schlapp'?'#dcb765':g(ICH.farbe,c.mf)];if(ba==='mous')L.mous=haar;if(ba==='beard')L.beard=haar;
 if(kl==='jacke')Object.assign(L,{top:['jacket',fa],collar:'#8a6538',pockets:1,cuffs:1});
 else if(kl==='latz')Object.assign(L,{top:['shirt',fa],rolled:1,latz:ho});
 else if(kl==='karo')Object.assign(L,{top:['shirt',fa==='#f2ece0'?'#ffffff':'#ffffff','plaid'],sleeve:['#ffffff','plaid'],vest:fa});
 else if(kl==='strick')Object.assign(L,{top:['cardigan',fa],collar:fa,buttons:null,cuffs:1});
 else if(kl==='kleid')Object.assign(L,{top:['bodice',fa],skirt:['dress',fa],rolled:1,legs:'#f2e8dc',buttons:'#fff6e6',blouse:'#f7f4ee'});
 else Object.assign(L,{top:['coatTop',fa],skirt:['coat',fa],legs:ho,shoes:'#2f6a4a',collar:fa,buttons:'#fff6e6',cuffs:1});
 return L}
function ichGesicht(k){const L=LOOKS[k];drawFace(MAT.g2,L.cell,Object.assign({skin:L.skin},L.face));MAT.atlas.needsUpdate=true}
// Aussehen der Spielfigur ändern: neues Netz auf dieselben Knochen
// Das feine Modell der eigenen Figur steht in figur.js
function ichKit(){FIGUR.kit({ICH,MAT,personBones,propParts})}
function ichSetz(c){LOOKS.du=ichLook({...ICH0,...c},CELL.du);ichGesicht('du');const H=AV.H,alt=H.mesh.geometry;H.L=LOOKS.du;ichKit();{const F=FIGUR.baue({...ICH0,...c},H.propN,.62,'du');{const p=F.geo.attributes.position;let b=0;for(let i=0;i<p.count;i++)if(p.getY(i)>1.05&&p.getY(i)<1.5)b=Math.max(b,-p.getX(i));H.haarB=b}H.mesh.geometry=gelenke(F.geo,H.bones);H.mesh.material=F.mat}alt.dispose();delete PORT.du}
function ibSzene(c,fein,podest,wer='ich'){ichKit();const{geo,bones,mat}=FIGUR.baue({...ICH0,...c},[],fein,wer),s=new THREE.Scene(),m=new THREE.SkinnedMesh(geo,mat),sk=new THREE.Skeleton(bones.list),G=podest?FIGUR.sockel():null;m.add(bones.list[0]);m.updateMatrixWorld(true);m.bind(sk);m.frustumCulled=false;s.add(m);if(G)s.add(G);bones.B.lids.scale.setScalar(.001);
 FIGUR.licht(s);return{s,m,B:bones.B,c:new THREE.PerspectiveCamera(20,1,.1,30),weg(){geo.dispose();sk.dispose();if(G)G.weg()}}}
const IB={S:null,k:'',t:0,z:0,d:0};
// Kleines Bild für die Auswahl: kopf 1 = nur der Kopf, 2 = nur die Augen, sonst die ganze Figur
function ichBild(c,kopf){const S=ibSzene(c,.5,0,'bild'),z=document.createElement('canvas');z.width=z.height=192;S.m.rotation.y=kopf===2?.2:kopf===3?.7:.42;const y=[.9,1.36,1.34,.14][kopf|0],d=[5.7,3.55,1.75,1.9][kopf|0];S.c.position.set(0,y+[.25,.25,.06,.5][kopf|0],d);S.c.lookAt(0,y,0);FIGUR.male(S,z,384);S.weg();return z.toDataURL('image/png')}
// Lebendige Vorschau: atmet, schaut sich um, winkt nach jeder Änderung. dreh = vom Spieler gedreht, nah = 1 zeigt den Kopf groß
function ichSchau(ziel,c,dt,dreh=0,nah=0){const k=JSON.stringify(c);const jetzt=performance.now();   // Beim Ziehen am Altersregler nur so oft neu bauen, wie das Gerät es schafft; so lange bleibt die alte Figur stehen
 if(!IB.S||IB.k!==k&&jetzt-IB.z>IB.d*2){const neu=!IB.S;if(IB.S)IB.S.weg();const S=IB.S=ibSzene(c,1,1);IB.k=k;{const p=S.m.geometry.attributes.position,kb=S.m.geometry.attributes.skinIndex,ki=S.m.skeleton.bones.indexOf(S.B.head);S.oben=0;S.breit=0;S.lang=0;for(let i=0;i<p.count;i++){const y=p.getY(i);if(y<.92&&Math.abs(p.getX(i))>.27&&kb.getX(i)===ki)S.lang++;if(y>S.oben)S.oben=y;if(y>.8){const r=Math.hypot(p.getX(i),p.getZ(i));if(r>S.breit)S.breit=r}}}IB.z=performance.now();IB.d=IB.z-jetzt;if(neu)IB.t=0;else IB.t=Math.max(IB.t%6,2.6)}IB.t+=dt;const S=IB.S,B=S.B,t=IB.t,q=t%6,w=sst(3,3.35,q)*(1-sst(4.7,5.1,q));IB.nah=neuWert(IB.nah,nah,dt);
 S.m.rotation.y=.3+Math.sin(t*.7)*.2+dreh;B.torso.scale.y=1+.012*Math.sin(t*2.2);B.head.rotation.set(-.04,Math.sin(t*.9)*.12,Math.sin(t*.6)*.05-.1*w);B.armL.rotation.set(Math.sin(t*1.1)*.06,0,.14);if(S.lang>40)B.armR.rotation.set(-1.92*w,-.1*w,-.14-.66*w-.2*Math.sin(t*11)*w);else B.armR.rotation.set(-.2*w,0,-.14-2.02*w-.24*Math.sin(t*11)*w);const bl=(t+1)%3.7<.13;B.lids.scale.setScalar(bl?1:.001);
 // Ausschnitt nach der echten Figur: Mütze, Haare und der winkende Arm passen immer ganz hinein, egal welche Form das Fenster hat
 const n=IB.nah,a=ziel.width/ziel.height,o=S.oben+.09,u=lerp(-.16,a>1.4?.7:.4,n),hb=Math.max(S.breit*1.05,.84)+.03,h=Math.max((o-u)/2,hb/a),M=o-h,T=Math.tan(PI/18),d=h/T+lerp(.42,.5,n);IB.cm=neuWert(IB.cm,M,dt);IB.cd=neuWert(IB.cd,d,dt);S.c.aspect=a;S.c.updateProjectionMatrix();S.c.position.set(0,IB.cm+.05*IB.cd,IB.cd);S.c.lookAt(0,IB.cm,0);FIGUR.male(S,ziel,ziel.width,ziel.height)}
const neuWert=(a,b,dt)=>a==null||dt<.002?b:damp(a,b,7,dt);
function ichEnde(){if(IB.S){IB.S.weg();IB.S=null;IB.k='';IB.nah=null}FIGUR.ende();hundBildEnde()}
// Ohne fertige Hundehütte gibt es keinen Hund
function hundDa(an){DOG.weg=!an||!DOG.rig;if(!DOG.H)return;DOG.H.grp.visible=!DOG.weg;if(DOG.hit)DOG.hit.position.y=DOG.weg?-50:.42;if(DOG.weg){NA.m=null;DOG.akt=null}else if(DOG.state!=='back')DOG.state='back'}
// Hund auf den Hof holen oder austauschen. HFEIN: im Spiel etwas gröberes Netz als im Auswahlfenster (gut ein Drittel weniger Dreiecke, aus Spielentfernung kein Unterschied)
let HFEIN=1.42;
function setHund(k,sex){const H=DOG.H;if(!H||!HUNDE[k])return false;DOG.weg=false;const d=HUND.baue(k,sex,HFEIN),n=mkSkinned(d.geo,d.bones,1.4,.4),alt=H.mesh;n.material=MAT.hund||(MAT.hund=HUND.material(MAT.uRim,MAT.uNight));H.grp.add(n);if(alt){H.grp.remove(alt);alt.geometry.dispose();alt.skeleton.dispose()}H.mesh=n;
 DOG.rig=new HUND.Rig(d);DOG.akt=null;DOG.g=d.Q.g*1.12;DOG.tief=clamp(1.5-(d.M.zb*.6+DOG.rig.sz+DOG.rig.lf*.86)*CFG.scale*DOG.g,.45,1.05);H.grp.scale.setScalar(CFG.scale*DOG.g);H.grp.visible=true;if(NA.m){NA.m=null;DOG.state='back'}
 if(!DOG.hit){const h=DOG.hit=new THREE.Mesh(new THREE.CylinderGeometry(.42,.42,.85,10),MAT.hit);H.grp.add(h);try{WORLD.addPickable(h,'hund')}catch(e){}}DOG.hit.position.y=.42;return true}

/* ---------- TIERE (InstancedMesh-Teile; Figur schaut nach +z, Boden y = 0) ---------- */
function henGeos(){const W='#f6f1e6',RD='#d9382e';
 const b=new PB({skin:false,tint:true,lo:0,hi:.42});b.add(SPH(.2,0,.3,-.02,1,.92,1.22,14,10),W,0,{tint:1});b.add(SPH(.15,0,.3,.13,1,1,1,12,8),W,0,{tint:1});
 b.add(SPH(.09,0,.45,-.23,.8,1.5,.7,10,8,-.5),W,0,{tint:1,k:.95});b.add(SPH(.07,0,.39,-.28,.7,1.2,.6,8,6,-.8),W,0,{tint:1,k:.9});
 b.add(SPH(.1,0,.4,.1,1,1.2,1,10,8),W,0,{tint:1});
 const hd=new PB({skin:false,tint:true,lo:.3,hi:.6});hd.add(SPH(.105,0,.55,.19,1,1.05,1,12,10),W,0,{tint:1});
 for(const[y,z,r]of[[.655,.14,.04],[.675,.19,.05],[.655,.245,.04]])hd.add(SPH(r,0,y,z,.7,1,1,8,6),RD,0,{ao:false});hd.add(SPH(.035,0,.47,.27,.8,1.3,.8,8,6),RD);
 hd.add(CONE(.035,.09,0,.53,.31,PI/2,0,0,6),'#f0b43a',0,{ao:false});
 for(const s of[-1,1]){hd.add(SPH(.022,s*.085,.57,.25,1,1,1,8,6),'#1c1614',0,{ao:false});hd.add(SPH(.008,s*.088,.58,.266,1,1,1,4,4),'#ffffff',0,{ao:false})}
 const head=hd.build();head.translate(0,-.42,-.13);
 const l=new PB({skin:false,lo:0,hi:.2});l.add(CYL(.017,.017,.16,0,.09,0,0,0,0,5),'#e8a33a');for(const a of[-.5,0,.5])l.add(BOX(.018,.014,.09,Math.sin(a)*.04,.007,Math.cos(a)*.04,0,a,0),'#e8a33a');
 const leg=l.build();leg.translate(0,-.17,0);const w=new PB({skin:false,tint:true,lo:-.4,hi:.1});w.add(SPH(.12,0,-.075,-.05,.42,.88,1.25,10,8),W,0,{tint:1,k:.9});w.add(SPH(.07,0,-.13,-.13,.36,.8,1.1,8,6),W,0,{tint:1,k:.84});
 return{body:b.build(),head,leg,wing:w.build(),lid:lider(.085,.572-.42,.252-.13,.031,W,.8)}}
// Geschlossene Augen: zwei Lider mit Wimpernbogen, liegen über den Augen und sind sonst unsichtbar
function lider(x,y,z,r,col,sx=.7,sy=1,dy=0){const b=new PB({skin:false,tint:true,lo:-9,hi:-8});for(const s of[-1,1]){b.add(SPH(r,s*x,y,z,sx,sy,1,10,8),col,0,{tint:1});b.add(TOR(r*.8,r*.13,s*(x+r*sx*.72),y+r*.12,z+r*.28,0,s*(PI/2-.62),PI,PI,10,5,1,.6,1),'#2a1c18',0,{ao:false})}return b.build()}
// Körper aus Querschnitten: rings = [z, Mitte y, halbe Breite, halbe Höhe]. Ergibt eine durchgehende, weiche Form
function LOFT(rings,u=28,v=26,sq=2.25){const P=[],I=[],N=rings.length,cr=(a,b,c,d,t)=>.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t);
 for(let j=0;j<=v;j++){const f=j/v*(N-1),k=Math.min(N-2,f|0),t=f-k,q=n=>cr(rings[Math.max(0,k-1)][n],rings[k][n],rings[k+1][n],rings[Math.min(N-1,k+2)][n],t),z=q(0),y=q(1),rx=Math.max(.004,q(2)),ry=Math.max(.004,q(3));
  for(let i=0;i<=u;i++){const a=i/u*TAU,c=Math.sin(a),n=-Math.cos(a),e=2/sq;P.push(Math.sign(c)*Math.abs(c)**e*rx,y+Math.sign(n)*Math.abs(n)**e*ry,z)}}
 for(let j=0;j<v;j++)for(let i=0;i<u;i++){const a=j*(u+1)+i,b=a+u+1;I.push(a,a+1,b,a+1,b+1,b)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();
 const n=g.attributes.normal;for(let j=0;j<=v;j++){const a=j*(u+1),b=a+u,x=n.getX(a)+n.getX(b),y=n.getY(a)+n.getY(b),z=n.getZ(a)+n.getZ(b),l=Math.hypot(x,y,z)||1;n.setXYZ(a,x/l,y/l,z/l);n.setXYZ(b,x/l,y/l,z/l)}return g}
// KUH: runder Rumpf mit Bauch, beweglicher Hals mit Glocke, großer Kopf mit breitem rosa Maul. Zwei Fellmuster
function cowGeos(){const W='#fbf8f1',BK='#2f2a29',PK='#f4adb0',PD='#e58e95',HF='#4a3d38';
 // Flecken: weiche Ellipsen auf dem Rumpf [Seite (−1 links, 1 rechts, 0 Rücken), z, y, Breite, Höhe]
 const FL=[[[1,-.42,1.08,.3,.3],[1,.3,1.02,.25,.32],[-1,-.1,1.12,.36,.27],[-1,.52,1.05,.17,.24],[0,-.12,0,.23,.2],[0,.45,0,.2,.2],[-1,-.62,.98,.13,.2]],[[1,-.02,1.1,.42,.28],[1,.56,1.02,.15,.22],[-1,-.48,1.08,.26,.32],[-1,.3,1.04,.27,.27],[0,-.5,0,.24,.24],[0,.24,0,.2,.17],[1,-.6,.96,.12,.17]]];
 const _w=new THREE.Color(),_b=new THREE.Color(),mix=(a,b,t)=>'#'+_w.set(a).lerp(_b.set(b),t).getHexString(),fell=v=>(x,y,z)=>{let k=9;const w=.045*Math.sin(z*9+y*7+v*2)+.035*Math.sin(y*13-z*6);for(const[s,fz,fy,rz,ry]of FL[v]){if(s?x*s>.12:y>1.28){const d=s?Math.hypot((z-fz)/rz,(y-fy)/ry):Math.hypot((z-fz)/rz,x/ry);k=Math.min(k,d+w)}}const h=mix('#f6dcd6',W,sst(.58,.72,y));return k>1.12?h:mix(BK,h,sst(.88,1.12,k))};
 const body=v=>{const b=new PB({skin:false,lo:.25,hi:1.05});b.add(LOFT([[-.86,1.06,.004,.004],[-.845,1.05,.19,.21],[-.76,1.03,.33,.33],[-.58,1.0,.42,.41],[-.3,.965,.47,.455],[0,.945,.485,.475],[.3,.97,.455,.45],[.54,1.02,.38,.41],[.72,1.06,.28,.34],[.82,1.08,.16,.2],[.84,1.08,.004,.004]],52,54),W,0,{cf:fell(v)});
  b.add(SPH(.09,0,1.38,-.72,1.5,.6,1.2,10,7),W);   // Schwanzansatz
  b.add(SPH(.2,0,.57,-.36,1.05,.72,1.1,14,10),PK);for(const x of[-.075,.075])for(const z of[-.28,-.43])b.add(CYL(.032,.022,.1,x,.43,z,0,0,0,7),PD);
  for(const q of[-1,1]){b.add(SPH(.2,q*.27,.86,-.56,.72,1.25,.95,12,9),W,0,{cf:fell(v)});b.add(SPH(.17,q*.25,.86,.52,.72,1.2,.9,12,9),W,0,{cf:fell(v)})}return b.build()};
 // Hals: zeigt in Ruhe entlang +z, Drehpunkt in der Brust. Rotes Halsband mit Glocke
 const n=new PB({skin:false,lo:-1,hi:-.5});n.add(LOFT([[-.16,0,.02,.02],[-.14,0,.24,.27],[0,0,.27,.31],[.2,.01,.215,.25],[.42,.02,.175,.2],[.52,.02,.1,.12],[.53,.02,.02,.02]],24,16),W,0,{cf:(x,y,z)=>y>.05&&z<.3?BK:W});
 n.add(TOR(.232,.032,0,.0,.24,0,0,0,TAU,24,8,.94,1.1,1),'#c8322c');n.add(CYL(.055,.085,.13,0,-.335,.25,0,0,0,12),'#e9b93a');n.add(SPH(.026,0,-.41,.25,1,1,1,8,6),'#8a6418');n.add(TOR(.03,.011,0,-.265,.25,0,PI/2,0,TAU,10,5),'#b98a22');
 // Kopf: Ursprung am Genick, Nase nach +z
 const h=new PB({skin:false,lo:-1,hi:-.5}),kopf=(x,y,z)=>z>.36?W:Math.abs(x)>.055+Math.max(0,z-.08)*.3+Math.max(0,-y)*.12&&y>-.17?BK:W;
 h.add(LOFT([[-.17,.03,.02,.02],[-.15,.03,.15,.16],[-.04,.04,.225,.225],[.1,.035,.25,.24],[.24,.0,.225,.215],[.38,-.04,.185,.175],[.5,-.06,.16,.14],[.52,-.06,.02,.02]],40,40,2.4),W,0,{cf:kopf});
 h.add(LOFT([[.32,-.09,.02,.02],[.34,-.09,.17,.11],[.42,-.085,.225,.15],[.52,-.085,.235,.16],[.61,-.09,.2,.135],[.66,-.095,.11,.08],[.67,-.095,.02,.02]],28,18,2.5),PK);
 for(const q of[-1,1]){h.add(SPH(.034,q*.095,-.045,.638,1,.78,.55,10,7),'#a5565d',0,{ao:false});
  h.add(SPH(.066,q*.196,.075,.205,.55,1.05,1,14,10),'#ffffff',0,{ao:false});h.add(SPH(.05,q*.216,.07,.222,.5,1.05,.95,12,9),'#2a1a15',0,{ao:false});h.add(SPH(.017,q*.236,.097,.243,.6,1,1,8,6),'#ffffff',0,{ao:false});
  h.add(SPH(.135,q*.335,.075,-.02,1,.34,.62,14,9,0,q*.2,-q*.2),BK);h.add(SPH(.1,q*.345,.062,.012,1,.26,.55,12,8,0,q*.2,-q*.2),PK,0,{ao:false});
  h.add(CYL(.034,.048,.1,q*.135,.265,-.02,0,0,-q*.75,9),'#f3e6c8');h.add(CONE(.034,.12,q*.19,.35,-.015,.05,0,-q*.08,9),'#d9c49a')}
 for(const[x,y,z,a]of[[0,.275,.02,.075],[-.055,.255,.05,.058],[.055,.255,.05,.058],[0,.25,.1,.055]])h.add(SPH(a,x,y,z,1,.8,1.1,10,7),W);   // Stirnlocke
 h.add(TOR(.085,.009,0,-.115,.64,-.25,0,PI,PI,14,5,1,.55,1),'#a5565d',0,{ao:false});
 // Bein: kräftiger Oberschenkel, Knie, Huf mit zwei Klauen (Ursprung oben)
 const l=new PB({skin:false,lo:-.68,hi:-.1});l.add(SPH(.15,0,.07,0,.93,1.25,1,16,12),W);   // Keule: steckt im Stehen im Rumpf, verbindet im Liegen Bein und Bauch
 l.add(CYL(.135,.1,.3,0,-.1,0,0,0,0,14),W);l.add(CYL(.1,.078,.2,0,-.33,0,0,0,0,14),W);l.add(SPH(.088,0,-.36,.012,1,.9,1,12,8),W);l.add(CYL(.076,.084,.2,0,-.47,0,0,0,0,14),W);
 for(const q of[-1,1])l.add(SPH(.072,q*.042,-.585,.022,.72,.72,1.2,10,7),HF);
 const t=new PB({skin:false,lo:-.9,hi:0});t.add(CYL(.034,.022,.66,0,-.33,-.03,.05,0,0,8),W);t.add(SPH(.075,0,-.72,-.045,.95,1.7,.95,10,8),BK);t.add(CONE(.05,.14,0,-.86,-.045,PI,0,0,8),BK);
 return{bodyA:body(0),bodyB:body(1),neck:n.build(),head:h.build(),leg:l.build(),tail:t.build(),lid:lider(.2,.075,.207,.076,'#4a4140',.72,1.05)}}
// Schweine (Figur schaut nach +z): Körper je Rasse, Kopf/Beine/Schwanz geteilt und je Instanz getönt (rosa bzw. braun; Schlamm dunkelt alles ab)
function pigGeos(){const W='#ffffff';if(UFER.an())return schweinFein();
 const body=(col,o)=>{const b=new PB({skin:false,tint:true,lo:.1,hi:.8});b.add(xf(new THREE.CapsuleGeometry(.38,.3,4,14),0,.52,0,PI/2,o.ry||0,0,.98,1,1),col,0,Object.assign({tint:1},o));return b};
 const bodyB=body(W,{cell:CELL.pig,ry:.6});
 const bodyT=body('#8a5a3a',{});bodyT.add(SPH(.33,0,.42,.04,.9,.55,1.25,10,8),'#6e4228',0,{tint:1,k:.95});
 for(let k=0;k<6;k++){const z=-.3+k*.12;bodyT.add(CONE(.07,.22,(k%2?.03:-.03),.86-Math.abs(z-.05)*.12,z,-.6,0,(k%2?.18:-.18),5),'#4e3220',0,{tint:1})}   // Borstenkamm
 const h=new PB({skin:false,tint:true,lo:.3,hi:.8});h.add(SPH(.3,0,.6,.58,1,.95,1.02,14,10),W,0,{tint:1});
 h.add(CYL(.135,.15,.15,0,.54,.84,PI/2,0,0,12),'#e2d2d2',0,{tint:1});for(const s of[-1,1]){h.add(SPH(.032,s*.055,.545,.915,1,1,.5,6,4),'#5a3236',0,{ao:false});
  h.add(SPH(.036,s*.14,.68,.8,1,1.1,.8,8,6),'#1c1614',0,{ao:false});h.add(SPH(.013,s*.146,.696,.83,1,1,1,4,4),'#ffffff',0,{ao:false});
  h.add(SPH(.13,s*.2,.84,.5,.5,1,.75,8,6,.55,0,-s*.5),W,0,{tint:1,k:.93})}
 const head=h.build();head.translate(0,-.56,-.42);
 const l=new PB({skin:false,tint:true,lo:-.3,hi:0});l.add(CYL(.08,.075,.24,0,-.13,0,0,0,0,7),W,0,{tint:1});l.add(CYL(.081,.081,.06,0,-.25,0,0,0,0,7),'#4a3a34',0,{tint:0});
 const t=new PB({skin:false,tint:true,lo:0,hi:.2});const tg=new THREE.TorusGeometry(.06,.022,5,12,PI*1.7);tg.rotateY(PI/2);tg.translate(0,.055,-.05);t.add(tg,W,0,{tint:1});
 return{bodyB:bodyB.build(),bodyT:bodyT.build(),head,leg:l.build(),tail:t.build(),lid:lider(.142,.683-.56,.803-.42,.046,W,1,1.05)}}
// Schweine von ganz nah (Testhof und Probe, seit 31.12.2026): Schinken und Schultern, Ohren mit rosa Innenseite, Rüsselscheibe, gespaltene Klauen; das Trüffelschwein bekommt richtiges Fell mit hellem Bauch und dunklem Rücken
function schweinFein(){const W='#ffffff',C1=new THREE.Color(),C2=new THREE.Color(),mix=(a,b,t)=>C1.set(a).lerp(C2.set(b),clamp(t,0,1)),wo=(x,y,z)=>.5+.5*Math.sin(x*13+z*17+2*Math.sin(y*19+x*7));
 /* Rumpf mit gleichmäßig vielen Punkten auch in der Mitte, sonst werden Flecken eckig */const rumpf=(u,v)=>{const g=new THREE.SphereGeometry(1,u,v),P=g.attributes.position,N=g.attributes.normal,R=.38,H=.3,k=R*PI/2,L=2*k+H;for(let i=0;i<P.count;i++){const j=i/(u+1)|0,a=(i%(u+1))/u*TAU,s=j/v*L,w=s<k?s/R:s>k+H?(s-H)/R:PI/2,z=(s<k?H/2:s>k+H?-H/2:H/2-(s-k))+R*Math.cos(w),n=Math.sin(w);P.setXYZ(i,Math.cos(a)*n*R,Math.sin(a)*n*R,z);N.setXYZ(i,Math.cos(a)*n,Math.sin(a)*n,Math.cos(w))}return g};
 const body=(col,o)=>{const b=new PB({skin:false,tint:true,lo:.1,hi:.8});const g=rumpf(o.fl?64:34,o.fl?56:30);b.add(xf(g,0,.52,0,0,0,0,.98,1,1),col,0,Object.assign({tint:1},o));return b};
 /* schwarze Flecken mit weichem, leicht zerzaustem Rand, darunter grau durchscheinende Haut */
 const FL=[[.33,.66,.02,.2],[-.3,.74,-.2,.19],[.1,.9,-.38,.15],[-.34,.5,.2,.15],[.05,.88,.2,.13],[.3,.42,-.42,.13],[-.2,.36,-.05,.1],[.36,.46,.34,.09]],rosa=(x,y,z)=>{let d=9;for(const f of FL)d=Math.min(d,Math.hypot(x-f[0],y-f[1],z-f[2])-f[3]);d+=.018*Math.sin(x*41+z*23)+.014*Math.sin(y*53-z*37);return d<0?mix('#4a3c40','#241d1f',-d/.02):d<.03?mix('#4a3c40','#f6b9bd',d/.03):mix('#fbc6c8','#ee9fa6',(.5-y)*1.6+wo(x,y,z)*.1)};
 const bodyB=body(W,{fl:1,cf:rosa});for(const q of[-1,1])bodyB.add(SPH(.2,q*.215,.44,-.27,.8,1.12,1.02,36,28),W,0,{tint:1,cf:rosa});
 const fell=(x,y,z)=>{const h=y-.52,s=wo(x,y,z)*.12;return h>.02?mix('#80502f','#4a2c1b',(h-.02)/.3+s-.06):mix('#80502f','#b98258',-(h+.05)/.27+s-.08)};
 const bodyT=body('#8a5a3a',{cf:fell});for(const q of[-1,1]){bodyT.add(SPH(.2,q*.215,.45,-.27,.8,1.15,1.05,16,12),'#80502f',0,{tint:1,cf:fell});bodyT.add(SPH(.17,q*.225,.46,.25,.78,1.15,.98,14,10),'#80502f',0,{tint:1,cf:fell})}
 const hh=(x,y,z,ry,rz,l,c)=>bodyT.add(xf(new THREE.ConeGeometry(.017,l,3),x,y,z,-1.12,ry,rz),c,0,{tint:1,ao:false});
 for(let i=0;i<190;i++){const u=((i*.618)%1)*2-1,a=((i*.7548)%1)*TAU,c=Math.cos(a),q=.386;if(c<-.55)continue;const z=u*.4,r=q*Math.sqrt(1-Math.max(0,(Math.abs(z)-.16)/.4)**2),x=Math.sin(a)*r*.98,y=.52+c*r;hh(x,y,z,0,Math.sin(a)*-.5,.1+.05*((i*.37)%1),'#'+C1.copy(fell(x,y,z)).multiplyScalar(i%3?.82:1.2).getHexString())}
 for(let k=0;k<17;k++){const z=-.36+k*.045,y=.885-Math.max(0,Math.abs(z)-.14)**2*1.6;bodyT.add(CONE(.034,.16+.05*Math.sin(k*2.3),(k%3-1)*.022,y,z,-.75,0,(k%2?.2:-.2),5),k%2?'#3a2115':'#4e3020',0,{tint:1})}
 const h=new PB({skin:false,tint:true,lo:.3,hi:.8});h.add(SPH(.3,0,.6,.58,1,.95,1.02,24,18),W,0,{tint:1});
 for(const s of[-1,1])h.add(SPH(.13,s*.165,.52,.72,1,.92,.8,16,12),W,0,{tint:1,k:1.03});   // Backen
 h.add(CYL(.135,.165,.16,0,.54,.83,PI/2,0,0,20),'#eadada',0,{tint:1});h.add(TOR(.121,.024,0,.54,.912,0,0,0,TAU,22,8),'#f2dede',0,{tint:1});h.add(SPH(.12,0,.54,.905,1,1,.14,18,8),'#dcb9bb',0,{tint:1});
 for(const s of[-1,1]){h.add(SPH(.031,s*.052,.545,.921,.82,1.12,.32,10,8),'#5a3236',0,{ao:false});
  h.add(SPH(.036,s*.14,.68,.8,1,1.1,.8,12,9),'#1c1614',0,{ao:false});h.add(SPH(.013,s*.146,.696,.83,1,1,1,8,6),'#ffffff',0,{ao:false});h.add(SPH(.006,s*.128,.668,.833,1,1,1,6,4),'#ffffff',0,{ao:false});
  h.add(SPH(.05,s*.215,.58,.772,1,.75,.42,14,10),'#ffd9d6',0,{tint:1});
  h.add(SPH(.13,s*.2,.84,.5,.5,1,.75,16,12,.55,0,-s*.5),W,0,{tint:1,k:.95});h.add(SPH(.098,s*.202,.838,.526,.42,1,.72,14,10,.55,0,-s*.5),'#e59a9c',0,{tint:1})}
 h.add(TOR(.082,.0085,0,.452,.832,-.55,0,PI,PI,16,5,1,.5,1),'#8a4c4e',0,{ao:false});
 for(let i=0;i<9;i++)h.add(CONE(.014,.075,(i%3-1)*.045,.868-.012*(i/3|0),.52+(i/3|0)*.045,.75,0,-(i%3-1)*.35,4),W,0,{tint:1,k:.84});   // Stirnhaare
 const head=h.build();head.translate(0,-.56,-.42);
 const l=new PB({skin:false,tint:true,lo:-.3,hi:0});l.add(CYL(.088,.07,.22,0,-.11,0,0,0,0,14),W,0,{tint:1});l.add(SPH(.074,0,-.2,.004,1,.62,1,12,8),W,0,{tint:1});for(const q of[-1,1])l.add(SPH(.05,q*.031,-.245,.014,.72,.78,1.18,12,8),'#4a3a34',0,{tint:0});l.add(CYL(.066,.07,.03,0,-.266,.006,0,0,0,12),'#4a3a34',0,{tint:0});
 const t=new PB({skin:false,tint:true,lo:0,hi:.2});const tg=new THREE.TorusGeometry(.06,.02,8,22,PI*1.7);tg.rotateY(PI/2);tg.translate(0,.055,-.05);t.add(tg,W,0,{tint:1});t.add(SPH(.026,0,.0,-.012,1,1,1,8,6),W,0,{tint:1});
 return{bodyB:bodyB.build(),bodyT:bodyT.build(),head,leg:l.build(),tail:t.build(),lid:lider(.142,.683-.56,.803-.42,.046,W,1,1.05)}}
function inst(geo,cap){const m=new THREE.InstancedMesh(geo,MAT.body,cap);m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);m.count=0;m.visible=false;
 m.castShadow=false;m.receiveShadow=true;m.frustumCulled=false;m.raycast=()=>{};WORLD.scene.add(m);return m}
function setCount(m,n){m.count=n;m.visible=n>0;if(n>0)m.instanceMatrix.needsUpdate=true}

/* ---------- WEGSUCHE ----------
   A* auf 0,5-m-Raster je Gebiet aus WORLD.isBlocked (einmal aufgebaut). Zellen direkt neben Hindernissen sind teuer
   (Abstand halten, wo Platz ist), aber begehbar (schmale Durchgänge, Standplätze zwischen Feldern).
   Pättkes/Straße/Brücken sind günstiger. Danach Glätten per Sichtlinie, aber nur wenn die gerade Strecke nicht teurer ist. */
const GR={},DX=[1,-1,0,0,1,1,-1,-1],DZ=[0,0,1,-1,1,-1,1,-1];
const TMP=new Int32Array(4096),PX=new Float32Array(8192),PC=new Float32Array(4096),CUM=new Float32Array(4096);
function grid(area){return GR[area]||(GR[area]=buildGrid(area))}
function segDist(px,pz,ax,az,bx,bz){const dx=bx-ax,dz=bz-az,l=dx*dx+dz*dz,t=l?clamp(((px-ax)*dx+(pz-az)*dz)/l,0,1):0;return Math.hypot(px-ax-dx*t,pz-az-dz*t)}
const SEGS={};
function segsOf(area){if(SEGS[area])return SEGS[area];const segs=[];for(const p of LAYOUT.paths)if(p.area===area)for(let k=1;k<p.pts.length;k++)segs.push([p.pts[k-1][0],p.pts[k-1][1],p.pts[k][0],p.pts[k][1],p.w/2]);
 const rd=LAYOUT.road;if(rd&&rd.area===area)segs.push([rd.x0,rd.z,rd.x1,rd.z,rd.w/2]);
 for(const br of LAYOUT.bridges||[])if(br.area===area){const sx=Math.sin(br.rot||0)*br.len/2,sz=Math.cos(br.rot||0)*br.len/2;segs.push([br.x-sx,br.z-sz,br.x+sx,br.z+sz,br.w/2])}
 return SEGS[area]=segs}
// Raster (neu) aufbauen; mit vorhandenem G werden dessen Puffer wiederverwendet (keine neuen Objekte beim Neu-Einlesen)
function buildGrid(area,G0){const t0=performance.now();
 const b=(WORLD.bounds&&WORLD.bounds(area))||LAYOUT.areas[area].bounds,cs=CFG.cell,x0=b[0],z0=b[2],nx=Math.max(4,Math.round((b[1]-b[0])/cs)),nz=Math.max(4,Math.round((b[3]-b[2])/cs)),N=nx*nz;
 const re=G0&&G0.nx===nx&&G0.nz===nz,raw=re?G0.raw:new Uint8Array(N),blk=re?G0.blk:new Uint8Array(N),cost=re?G0.cost:new Float32Array(N),costN=re?G0.costN:new Float32Array(N),q=cs*.32;
 const isB=(x,z)=>{try{return area==='hof'&&LF.steht&&Math.hypot(x-LF.steht[0],z-LF.steht[1])<1.05||!!WORLD.isBlocked(area,x,z)}catch(e){return false}};
 for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const x=x0+(i+.5)*cs,z=z0+(j+.5)*cs;raw[j*nx+i]=(isB(x,z)||isB(x-q,z-q)||isB(x+q,z-q)||isB(x-q,z+q)||isB(x+q,z+q))?1:0}
 const segs=segsOf(area);
 for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const m=j*nx+i;let v=raw[m],near=0;
  if(!v)for(let dj=-2;dj<=2;dj++)for(let di=-2;di<=2;di++){const ii=i+di,jj=j+dj;if(ii<0||jj<0||ii>=nx||jj>=nz)continue;if(raw[jj*nx+ii])near=Math.max(near,Math.max(Math.abs(di),Math.abs(dj))<=1?2:1)}
  blk[m]=v;let onP=false;const x=x0+(i+.5)*cs,z=z0+(j+.5)*cs;for(const s of segs)if(segDist(x,z,s[0],s[1],s[2],s[3])<s[4]){onP=true;break}if(area==='hof'){if(onP&&WEGE.auf(x,z))onP=false;else if(!onP&&WEGE.liegt(x,z))onP=true}
  const eng=(near===2?CFG.costTouch:near?CFG.costWall:0)*(onP?.3:1);cost[m]=(onP?CFG.costPath:CFG.costGrass)+eng;costN[m]=(onP?CFG.costPath:CFG.costLeute)+eng}
 if(re){G0.ms=Math.round(performance.now()-t0);G0.n=(G0.n||1)+1;return G0}
 const G={area,x0,z0,nx,nz,cs,raw,blk,cost,costN,g:new Float32Array(N),par:new Int32Array(N),seen:new Uint32Array(N),done:new Uint32Array(N),gen:0,heap:new Int32Array(N*8),hk:new Float32Array(N*8),hn:0,n:1};
 G.ms=Math.round(performance.now()-t0);return G}
// Nach Kauf/Verschieben/Reparatur: Raster neu einlesen, laufende Wege neu planen, Figuren aus neu belegten Zellen sanft herausschieben
const GRT={};
function markGrid(area){if(area&&LAYOUT.areas[area])GRT[area]=.3}
function cellXZ(G,c){_V2.set(G.x0+(c%G.nx+.5)*G.cs,0,G.z0+(((c/G.nx)|0)+.5)*G.cs);return _V2}
function unstick(m,G,isAv){if(m.area!==G.area)return;
 if(m.moving&&!m.line){const ok=moverGo(m,m.gx,m.gz,m.gex);if(!ok&&isAv&&AV.res){const r=AV.res;AV.res=null;r(true)}return}
 if(m.moving||!inGrid(G,m.x,m.z)||!G.raw[cellAt(G,m.x,m.z)])return;if(isAv&&(AV.anim||TUN.innen(m)))return;
 const p=cellXZ(G,nearestFree(G,m.x,m.z));moverLine(m,p.x,p.z)}
function regrid(area){const G=GR[area];if(!G)return;buildGrid(area,G);
 unstick(AV.H.m,G,true);for(let i=0;i<NPCS.length;i++){const N=NPCS[i];if(N.mode!=='gone')unstick(N.H.m,G,false)}
 const d=DOG.H.m;if(d.area===area&&inGrid(G,d.x,d.z)&&G.raw[cellAt(G,d.x,d.z)]){const p=cellXZ(G,nearestFree(G,d.x,d.z));d.x=lerp(d.x,p.x,.5);d.z=lerp(d.z,p.z,.5);DOG.state='back'}}
function hpush(G,n,k){let i=G.hn;if(i>=G.heap.length)return;G.hn++;const h=G.heap,kk=G.hk;while(i>0){const p=(i-1)>>1;if(kk[p]<=k)break;h[i]=h[p];kk[i]=kk[p];i=p}h[i]=n;kk[i]=k}
function hpop(G){const h=G.heap,kk=G.hk,top=h[0],n=--G.hn;if(n>0){const ln=h[n],lk=kk[n];let i=0;
 for(;;){let c=2*i+1;if(c>=n)break;if(c+1<n&&kk[c+1]<kk[c])c++;if(kk[c]>=lk)break;h[i]=h[c];kk[i]=kk[c];i=c}h[i]=ln;kk[i]=lk}return top}
const hdist=(i,j,ti,tj,cs)=>{const dx=Math.abs(i-ti),dz=Math.abs(j-tj);return cs*(Math.max(dx,dz)+.4142*Math.min(dx,dz))*CFG.costPath};
function astar(G,s,t,cost){const nx=G.nx,nz=G.nz,blk=G.blk,g=G.g,par=G.par,seen=G.seen,done=G.done,cs=G.cs,gen=++G.gen,tx=t%nx,tz=(t/nx)|0;G.hn=0;
 g[s]=0;seen[s]=gen;par[s]=-1;hpush(G,s,hdist(s%nx,(s/nx)|0,tx,tz,cs));let best=s,bh=1e9;
 while(G.hn){const n=hpop(G);if(done[n]===gen)continue;done[n]=gen;if(n===t)return t;
  const ni=n%nx,nj=(n/nx)|0,hh=hdist(ni,nj,tx,tz,cs);if(hh<bh){bh=hh;best=n}
  for(let k=0;k<8;k++){const ii=ni+DX[k],jj=nj+DZ[k];if(ii<0||jj<0||ii>=nx||jj>=nz)continue;const m=jj*nx+ii;if(blk[m]||done[m]===gen)continue;
   if(k>=4&&(blk[nj*nx+ii]||blk[jj*nx+ni]))continue;
   const c=g[n]+(k>=4?1.4142:1)*cs*.5*(cost[n]+cost[m]);if(seen[m]!==gen||c<g[m]){seen[m]=gen;g[m]=c;par[m]=n;hpush(G,m,c+hdist(ii,jj,tx,tz,cs))}}}
 return best}
function cellAt(G,x,z){return clamp(Math.floor((z-G.z0)/G.cs),0,G.nz-1)*G.nx+clamp(Math.floor((x-G.x0)/G.cs),0,G.nx-1)}
function inGrid(G,x,z){return x>=G.x0&&z>=G.z0&&x<G.x0+G.nx*G.cs&&z<G.z0+G.nz*G.cs}
function nearestFree(G,x,z){const nx=G.nx,nz=G.nz,cs=G.cs,ci=clamp(Math.floor((x-G.x0)/cs),0,nx-1),cj=clamp(Math.floor((z-G.z0)/cs),0,nz-1);if(!G.blk[cj*nx+ci])return cj*nx+ci;
 for(let r=1;r<48;r++){let best=-1,bd=1e9;for(let dj=-r;dj<=r;dj++)for(let di=-r;di<=r;di++){if(Math.max(Math.abs(di),Math.abs(dj))!==r)continue;const ii=ci+di,jj=cj+dj;
   if(ii<0||jj<0||ii>=nx||jj>=nz)continue;const m=jj*nx+ii;if(G.blk[m])continue;const d=(G.x0+(ii+.5)*cs-x)**2+(G.z0+(jj+.5)*cs-z)**2;if(d<bd){bd=d;best=m}}if(best>=0)return best}
 return cj*nx+ci}
// Kosten der geraden Strecke (−1 = blockiert); raw=true prüft nur echte Hindernisse
function lineCost(G,ax,az,bx,bz,raw,cost=G.cost){const d=Math.hypot(bx-ax,bz-az),n=Math.max(1,Math.ceil(d/(G.cs*.3))),st=d/n,A=raw?G.raw:G.blk;let c=0;
 for(let k=0;k<=n;k++){const t=k/n,x=ax+(bx-ax)*t,z=az+(bz-az)*t;if(!inGrid(G,x,z))return -1;const m=cellAt(G,x,z);if(A[m])return -1;if(k)c+=cost[m]*st}return c}
/* Weg von (sx,sz) nach (gx,gz) in out schreiben (x,z-Paare). exact: Endpunkt auch in blockierter Zelle (Bank). Rückgabe: Punktanzahl. */
function findPath(area,sx,sz,gx,gz,exact,out,leute){const G=grid(area),nx=G.nx,cs=G.cs,cost=leute?G.costN:G.cost;
 const sIn=inGrid(G,sx,sz),sc=cellAt(G,sx,sz),sFree=sIn&&!G.blk[sc],s=sFree?sc:nearestFree(G,sx,sz);
 const tIn=inGrid(G,gx,gz),tc=cellAt(G,gx,gz),tFree=tIn&&!G.blk[tc],tRaw=tIn&&!G.raw[tc],t=tFree?tc:nearestFree(G,gx,gz);
 const e=astar(G,s,t,cost);let n=0;for(let c=e;c!==-1&&n<TMP.length;c=G.par[c])TMP[n++]=c;
 let k=0;PX[0]=sx;PX[1]=sz;PC[0]=sIn?cost[sc]:CFG.costGrass;k=1;
 for(let q=n-1;q>=0;q--){const c=TMP[q];if(q===n-1&&sFree&&c===sc)continue;if(k>=PC.length-2)break;PX[k*2]=G.x0+(c%nx+.5)*cs;PX[k*2+1]=G.z0+(((c/nx)|0)+.5)*cs;PC[k]=cost[c];k++}
 let tail=false;
 if(e===t){const lx=PX[(k-1)*2],lz=PX[(k-1)*2+1];
  if(tFree){if(k>1&&TMP[0]===tc){PX[(k-1)*2]=gx;PX[(k-1)*2+1]=gz}else{PX[k*2]=gx;PX[k*2+1]=gz;PC[k]=cost[tc];k++}}
  else if(exact||(tRaw&&lineCost(G,lx,lz,gx,gz,true)>=0))tail=true}
 // Glätten
 CUM[0]=0;for(let i=1;i<k;i++)CUM[i]=CUM[i-1]+Math.hypot(PX[i*2]-PX[i*2-2],PX[i*2+1]-PX[i*2-1])*.5*(PC[i]+PC[i-1]);
 let m=1,i=0;out[0]=PX[0];out[1]=PX[1];
 while(i<k-1){let j=i+1;while(j+1<k){const lc=lineCost(G,PX[i*2],PX[i*2+1],PX[(j+1)*2],PX[(j+1)*2+1],false,cost);if(lc<0||lc>CUM[j+1]-CUM[i]+.05)break;j++}
  if(m*2+1<out.length){out[m*2]=PX[j*2];out[m*2+1]=PX[j*2+1];m++}i=j}
 if(tail&&m*2+1<out.length){out[m*2]=gx;out[m*2+1]=gz;m++}
 return m}

/* ---------- BEWEGUNG ---------- */
function mkMover(area,x,z,vmax){return{area,x,z,yaw:0,tyaw:0,v:0,vmax,path:new Float32Array(1024),pn:0,pi:0,moving:false,dist:0}}
/* Kalle und Benno gehen in ihre Szene nur von vorn hinein und wieder heraus. Sonst führt der Weg durch die Mauer, die sie gerade bauen */
const TORP=new Float32Array(1024);
function torWeg(m,x,z,exact){if(typeof BAUSPIEL==='undefined'||!BAUSPIEL.tor||!BAUSPIEL.da()&&!BAUSPIEL.da(1))return 0;const G=grid(m.area),f=(a,b)=>inGrid(G,a,b)&&!G.blk[cellAt(G,a,b)],A=BAUSPIEL.tor(m.area,m.x,m.z,f),B=BAUSPIEL.tor(m.area,x,z,f);if(!A&&!B||A&&B&&Math.hypot(x-m.x,z-m.z)<1.2&&BAUSPIEL.vorn(m.area,m.x,m.z)===BAUSPIEL.vorn(m.area,x,z))return 0;
 const a=A||[m.x,m.z],b=B||[x,z],n=findPath(m.area,a[0],a[1],b[0],b[1],B?false:exact,TORP,m.leute);let k=0;const o=m.path;if(A){o[0]=m.x;o[1]=m.z;k=1}for(let i=0;i<n&&k<500;i++,k++){o[k*2]=TORP[i*2];o[k*2+1]=TORP[i*2+1]}if(B&&Math.hypot(o[k*2-2]-b[0],o[k*2-1]-b[1])<.6){o[k*2]=x;o[k*2+1]=z;k++}return k}
// Gerade Strecke, aber nicht quer durch ein Haus: Kommt nach einem versperrten Stück wieder freier Boden, geht es außen herum
function quer(m,x,z){const G=grid(m.area),d=Math.hypot(x-m.x,z-m.z),n=Math.ceil(d/.12);let zu=0,lang=0;for(let i=0;i<=n;i++){const a=m.x+(x-m.x)*i/n,b=m.z+(z-m.z)*i/n,w=inGrid(G,a,b)&&G.raw[cellAt(G,a,b)]&&!BAUSPIEL.sperrt(m.area,a,b)&&!WPLATZ.sperrt(m.area,a,b);if(w)zu+=.12;else{if(zu>.45&&i*.12>zu+.2)lang=1;zu=0}}return lang}
function moverSicher(m,x,z){if(quer(m,x,z)&&moverGo(m,x,z,true)){m.line=true;return}moverLine(m,x,z)}
function moverGo(m,x,z,exact){m.gx=x;m.gz=z;m.gex=!!exact;m.line=false;m.pn=m===(AV.H&&AV.H.m)&&TUN.weg(m,x,z)||torWeg(m,x,z,exact)||findPath(m.area,m.x,m.z,x,z,exact,m.path,m.leute);m.pi=1;m.moving=m.pn>1&&Math.hypot(m.path[m.pn*2-2]-m.x,m.path[m.pn*2-1]-m.z)>.03;return m.moving}
function moverLine(m,x,z){m.line=true;m.path[0]=m.x;m.path[1]=m.z;m.path[2]=x;m.path[3]=z;m.pn=2;m.pi=1;m.moving=true}
function moverStep(m,dt){if(!m.moving){m.v=damp(m.v,0,12,dt);return false}
 let tx=m.path[m.pi*2],tz=m.path[m.pi*2+1],dx=tx-m.x,dz=tz-m.z,d=Math.hypot(dx,dz);
 while(m.pi<m.pn-1&&d<.35){m.pi++;tx=m.path[m.pi*2];tz=m.path[m.pi*2+1];dx=tx-m.x;dz=tz-m.z;d=Math.hypot(dx,dz)}
 const last=m.pi>=m.pn-1,want=last?Math.min(m.vmax,.55+d*2.4):m.vmax;m.v=damp(m.v,want,m.v<want?5:12,dt);const s=m.v*dt;
 if(last&&d<=Math.max(s,.02)){m.dist+=d;m.x=tx;m.z=tz;m.moving=false;return true}
 if(d>1e-4){const k=Math.min(s,d)/d;m.x+=dx*k;m.z+=dz*k;m.tyaw=Math.atan2(dx,dz);m.dist+=Math.min(s,d)}return false}

// Ausweichen: Wer läuft und jemandem zu nahe kommt, tritt seitlich weg (nur in freie Zellen)
function sidestep(m,dt){if(!m.moving||m.v<.2)return;const fx=Math.sin(m.tyaw),fz=Math.cos(m.tyaw),G=GR[m.area];
 for(let i=-1;i<NPCS.length+2;i++){const o=i<0?AV.H.m:i>=NPCS.length?(ZL.L[i-NPCS.length]&&ZL.L[i-NPCS.length].da?ZL.L[i-NPCS.length].H.m:null):NPCS[i].mode==='gone'?null:NPCS[i].H.m;if(!o||o===m||o.area!==m.area)continue;
  const R=.95*CFG.scale*.85,dx=o.x-m.x,dz=o.z-m.z,d=Math.hypot(dx,dz);if(d>R||d<1e-3||dx*fx+dz*fz<-.15)continue;
  const side=(dx*fz-dz*fx)>0?-1:1,k=(R-d)*3.2*dt,nx=m.x+fz*side*k,nz=m.z-fx*side*k;
  if(darfHin(G,m,nx,nz)){m.x=nx;m.z=nz}}}
// Niemand wird in ein Haus geschoben: weder in belegte Stellen noch vom freien Boden dicht an eine Wand
const darfHin=(G,m,x,z)=>{if(!G||!inGrid(G,x,z))return true;const c=cellAt(G,x,z);return!G.raw[c]&&(!G.blk[c]||!inGrid(G,m.x,m.z)||!!G.blk[cellAt(G,m.x,m.z)])};
// Wer steht, tritt einen Schritt zur Seite, wenn die Spielfigur oder ein anderer Gast in ihm steckt
function abstand(m,dt){if(m.moving)return;const G=GR[m.area];for(let i=-1;i<GS.L.length+2;i++){const X=i>=GS.L.length?ZL.L[i-GS.L.length]:null,o=i<0?AV.H.m:X?(X.da?X.H.m:null):GS.L[i]&&GS.L[i].H.m;if(!o||o===m||o.area!==m.area)continue;
  let dx=m.x-o.x,dz=m.z-o.z,d=Math.hypot(dx,dz);const R=1.15*CFG.scale;if(d>=R)continue;if(d<.05){dx=1;dz=.3;d=1.05}
  // Kommt die Spielfigur gelaufen, tritt er zur Seite und lässt sie vorbei, statt vor ihr her geschoben zu werden
  if(o.moving&&o.v>.3){const fx=Math.sin(o.tyaw),fz=Math.cos(o.tyaw);if(dx*fx+dz*fz<-.2)continue;const s=dx*fz-dz*fx<0?-1:1,k=Math.min(R-d+.2,2.4*dt);for(const q of[s,-s]){const nx=m.x+fz*q*k,nz=m.z-fx*q*k;if(darfHin(G,m,nx,nz)){m.x=nx;m.z=nz;break}}continue}
  const k=Math.min(R-d,1.6*dt)/d,nx=m.x+dx*k,nz=m.z+dz*k;if(darfHin(G,m,nx,nz)){m.x=nx;m.z=nz}}}
// Zwei Nachbarn stehen nicht ineinander (Jarvis, 1.1.2027: Heinz und Willi auf dem Dorfplatz). Wer nur steht oder plaudert, macht Platz, wer sitzt oder arbeitet, bleibt
const FREIST={stehen:1,plaudern:1,reden:1,winken:1,schauen:1};
// Wo jemand hinwill, steht schon einer: nah dran reicht, sonst liefe man minutenlang auf der Stelle in ihn hinein (Jarvis, 1.1.2027: Heinz und Martina vor der Bäckerei)
function besetzt(N){const m=N.H.m;if(!m.moving||m.line||N.mode!=='walk'||N.then==='gone'||Math.hypot(m.x-N.tx,m.z-N.tz)>1.5*CFG.scale)return false;const R=.9*CFG.scale;for(const O of NPCS){if(O===N||O.mode==='gone'||!O.H.grp.visible)continue;const o=O.H.m;if(o.area===m.area&&!o.moving&&Math.hypot(o.x-N.tx,o.z-N.tz)<R&&Math.hypot(o.x-m.x,o.z-m.z)<1.5*CFG.scale)return true}return false}
function platzMachen(N,act,dt){const m=N.H.m;if(m.moving||act&&!FREIST[act])return;const G=GR[m.area],R=1.2*CFG.scale;for(const O of NPCS){if(O===N||O.mode==='gone'||!O.H.grp.visible)continue;const o=O.H.m;if(o.area!==m.area||o.moving)continue;
  let dx=m.x-o.x,dz=m.z-o.z,d=Math.hypot(dx,dz);if(d>=R)continue;const fest=O.tact&&!FREIST[O.tact]&&O.tact!=='gehen';if(!fest&&O.idx>N.idx)continue;
  if(d<.05){dx=Math.cos(N.idx*2.4);dz=Math.sin(N.idx*2.4);d=1}const k=Math.min(R-d+.02,1.2*dt)/d;
  for(const q of[0,.9,-.9,1.7,-1.7]){const c=Math.cos(q),s=Math.sin(q),nx=m.x+(dx*c-dz*s)*k,nz=m.z+(dx*s+dz*c)*k;if(darfHin(G,m,nx,nz)){m.x=nx;m.z=nz;break}}}}
/* ---------- POSEN ----------
   Kanäle: Grundhaltung (bt → base, weich nachgeführt) + Überlagerung (ov, direkt: Gehen, Arbeit, Blinzeln). */
const HY=0,HZ=1,HP=2,HRL=3,TP=4,TY=5,TR=6,NP=7,NY=8,NR=9,ALP=10,ALA=11,ARP=12,ARA=13,LLP=14,LRP=15,LLA=16,LRA=17,NC=18;
const PROPS={saeen:['basket'],fuettern:['basket'],ernten:['basket'],buecken:['basket'],sammeln:['basket'],pfluecken:['basket'],hacken:['axe'],melken:['bucket','stool'],
 angeln:['rod','line','bobber','ripple'],reden:[],schauen:[],zeichnen:[],
 // Hindernisse abbauen (verlassener Hof)
 faellen:['axe'],spalten:['axe'],picken:['pick'],saegen:['saw'],schaufeln:['spade'],jaeten:[],schneiden:[],zupfen:[],aufheben:[],tragen:[],wischen:['flitsche'],
 // Bauen mit dem Holzhammer (siehe avatarDo)
 nageln:['mallet'],klopfen:['mallet'],schleppen:['bohle'],heben:['bohle'],
 // Pilze sammeln, einer nach dem anderen
 pilzen:['basket'],
 // Auftritte im Gehege, am Ofen, am Teich … (tun.js)
 tun:[],szene:[],holz:[]};
// Takt beim Abbauen: Schläge je Sekunde und in welchem Moment des Schwungs getroffen wird
const TAKT={faellen:[1.15,.74],spalten:[1.15,.74],picken:[1.1,.74],saegen:[2.4,.5],schaufeln:[.9,.66],tragen:[.9,.55],wischen:[1.5,.5]};
// Zimmern: Dauer je Holznagel und Zeitpunkt der drei Schläge
const ZIM={T:1.85,s:[.42,.9,1.38]},zimHieb=i=>Math.floor(i/3)*ZIM.T+ZIM.s[i%3];
// Schwung eines Schlags: Zeit im Takt, Ausholen 0…1 (0 = Treffer), Nachfedern, Nagel
function schwung(t){const n=Math.floor(t/ZIM.T),c=t-n*ZIM.T;let k=.16,pr=0;for(let i=0;i<3;i++){const s=ZIM.s[i],q=i?1:n?.5:.42,a=i?.44:.3;if(c>s-a&&c<s){const u=(c-s+a)/a;k=Math.max(k,q*(u<.68?sst(0,.68,u):1-Math.pow((u-.68)/.32,2.2)))}if(c>s-.02&&c<s+.02)k=0;if(c>=s&&c<s+.2){const u=(c-s)/.2;k=Math.max(.16*u,(.1+.16*q)*Math.sin(u*PI));pr=Math.max(pr,q*Math.exp(-(c-s)*16))}else if(c>s-.12&&c<s)k=q*(1-Math.pow(Math.max(0,(c-s+a)/a-.68)/.32,2.2))}if(c>1.42)k=Math.max(k,.5*sst(1.42,1.54,c));else if(n&&c<.32)k=.5;return[c,k,pr,n]}   // zum nächsten Nagel oder Pfosten geht der Hammer oben mit
// So weit (m) schaut der Holznagel noch heraus: vor dem ersten, zweiten, dritten Schlag und danach
const NAGEL=[.24,.19,.13,.09],nagelRest=c=>{let i=0;for(const s of ZIM.s)if(c>=s+.015)i++;return i>=3?NAGEL[3]:NAGEL[Math.min(3,i+1)]};
const nagelSitz=c=>{let y=NAGEL[0];for(let i=0;i<3;i++)y=lerp(y,NAGEL[i+1],sst(ZIM.s[i]-.005,ZIM.s[i]+.03,c));return y};
// Herausziehen: Zeitpunkte in Sekunden. zug = die drei Rucke, los = es löst sich, sch = Erde abschütteln, wurf = loslassen
const ZUPF={zug:[[.38,1.0,.5],[1.02,1.66,.78],[1.68,2.32,1]],los:2.2,sch:[2.62,3.3],wurf:3.62,ende:4.05};
const zupfZug=t=>{let g=0;ZUPF.zug.forEach(([a,b,k],i)=>{const u=(t-a)/(b-a);if(u>0&&u<1)g=Math.max(g,k*(i===2?sst(0,.8,u):sst(0,.55,u)*(1-sst(.72,1,u))))});return g};
// Jäten: vier schnelle Büschel abwechselnd rechts und links über die Schulter (Beginn der Griffe, Dauer), dann ein großes mit beiden Händen und hoch damit.
// plumps: Das letzte sitzt so fest, dass die Figur auf den Po fällt und das Büschel auf ihrem Kopf landet
const JAET={griff:[.16,.5,.8,1.06],dau:.36,ab:.72,big:1.4,los:1.92,wurf:2.1,ende:2.55,p:{los:2.12,po:2.42,kopf:2.62,sch:[2.8,3.3],auf:3.3,ende:3.8}};
const jaetHand=(t,i)=>{const u=(t-JAET.griff[i])/JAET.dau;return u<=0||u>=1.35?[0,0]:[sst(0,.28,u)*(1-sst(.34,.5,u)),sst(.34,.72,u)*(1-sst(.86,1.35,u))]};   // [greifen, über die Schulter]
// Unkraut mit der großen Heckenschere: vier schnelle Schnitte von oben nach unten, einmal weit ausholen und der große Schnitt, dann noch zweimal zufrieden in die Luft schnippeln
const SCHERE={s:[.55,.93,1.29,1.63],gross:2.42,luft:[2.98,3.2],ende:3.6};
const schereAuf=t=>{const J=SCHERE;for(const c of J.s)if(t<c+.05)return .62*sst(c-.27,c-.08,t)*(1-sst(c-.05,c+.02,t));if(t<J.gross+.05)return sst(1.78,2.2,t)*(1-sst(J.gross-.05,J.gross+.02,t));for(const c of J.luft)if(t<c+.05)return .5*sst(c-.16,c-.07,t)*(1-sst(c-.04,c+.02,t));return 0};
const taktDauer=(a,n)=>(n-1+TAKT[a][1])/TAKT[a][0]+({wischen:.1,saegen:.1}[a]??.22);
/* GEHEN (Bastian, 26.12.2026: „die geh animation ist auch ein bisschen komisch und steif“): Alle Menschen haben Knie und Ellbogen.
   gelenke(Netz, Knochen) hängt sie an und verteilt die Haut weich. Beim Arbeiten bleiben sie gestreckt, dort greifen eigene Haltungen.
   gang(Lage im Schritt, Schrittlänge, Tempo 0 = schlendern … 1 = laufen) rechnet einen Schritt aus: Ferse auf, abrollen, Knie hoch, durchschwingen. Die Hüfte steht immer so hoch, dass der tiefere Schuh den Boden berührt */
const KNIE_Y=.275,ELL_Y=.675;
function gelenke(geo,bones){const{B,idx,list}=bones;for(const[n,p,x,y]of[['ellL','armL',B.armL.userData.w[0],ELL_Y],['ellR','armR',B.armR.userData.w[0],ELL_Y],['knieL','legL',.1,KNIE_Y],['knieR','legR',-.1,KNIE_Y]])if(!B[n]){const b=new THREE.Bone(),w=B[p].userData.w;b.name=n;b.userData.w=[x,y,0];b.position.set(x-w[0],y-w[1],0);b.userData.rest=b.position.clone();B[p].add(b);idx[n]=list.length;B[n]=b;list.push(b)}
 const P=geo.attributes.position,I=geo.attributes.skinIndex,W=geo.attributes.skinWeight,T=[['armL','ellL',.625,.725],['armR','ellR',.625,.725],['legL','knieL',.215,.335],['legR','knieR',.215,.335]].map(([a,b,u,o])=>[idx[a],idx[b],u,o]);
 for(let i=0;i<P.count;i++)for(const[a,b,u,o]of T)if(I.getX(i)===a&&W.getX(i)>.99){const w=1-sst(u,o,P.getY(i));if(w>0){I.setY(i,b);W.setX(i,1-w);W.setY(i,w)}}
 return geo}
const kurve=(T,u)=>{u-=Math.floor(u);const n=T.length;let i=0;while(i<n-1&&T[i+1][0]<=u)i++;const g=k=>{const q=Math.floor(k/n),e=T[k-q*n];return[e[0]+q,e[1]]},a=g(i-1),b=g(i),c=g(i+1),d=g(i+2),h=c[0]-b[0],t=(u-b[0])/h,m0=(c[1]-a[1])/(c[0]-a[0])*h,m1=(d[1]-b[1])/(d[0]-b[0])*h,t2=t*t,t3=t2*t;return(2*t3-3*t2+1)*b[1]+(t3-2*t2+t)*m0+(-2*t3+3*t2)*c[1]+(t3-t2)*m1};
// Hüfte (−1 hinten … 1 vorn) und Knie (0 gestreckt) über einen Schritt, erst geschlendert, dann gelaufen. 0 = Ferse setzt auf
const GH=[[[0,1],[.14,.62],[.3,.05],[.46,-.62],[.57,-.98],[.68,-.62],[.8,.45],[.92,1.03]],[[0,.92],[.1,.6],[.22,.02],[.34,-.6],[.44,-1],[.58,-.6],[.74,.55],[.88,1.1]]],
 GK=[[[0,.06],[.12,.24],[.3,.08],[.45,.16],[.58,.62],[.7,1.0],[.82,.72],[.93,.16]],[[0,.22],[.12,.5],[.24,.3],[.36,.2],[.46,.5],[.6,1.3],[.72,1.42],[.86,.75]]];
const _g={hL:0,hR:0,kL:0,kR:0,y:0,s:0};
function gang(ph,C,v){const L=.42,d=lerp(.57,.44,v),A=Math.asin(Math.min(.62,d*C/2/L))*lerp(.95,1,v),f=(T,u)=>lerp(kurve(T[0],u),kurve(T[1],u),v),u=ph/TAU-.25,g=_g;let tief=9;
 for(const[q,h,k]of[[u,'hL','kL'],[u+.5,'hR','kR']]){const a=g[h]=f(GH,q)*A,b=g[k]=Math.max(0,f(GK,q)),e=a-b;for(const o of[-.075,.135])tief=Math.min(tief,-.185*Math.cos(a)-(KNIE_Y-.02)*Math.cos(e)+o*Math.sin(e)-.02)}
 // Beim Laufen gibt es zwischen den Schritten einen kleinen Sprung
 const w=((u*2-(d-.5)*2)%1+1)%1;g.y=-tief-HIP+v*.034*Math.sin(PI*w);g.s=Math.sin(u*TAU+PI/2);return g}
function mkHuman(key,props=[]){const{geo,bones}=buildPerson(key,props),rad=props.includes('rod')?4.2:2.4;gelenke(geo,bones);
 const mesh=mkSkinned(geo,bones,rad,1),grp=new THREE.Group();grp.add(mesh);grp.scale.setScalar(CFG.scale);WORLD.scene.add(grp);
 for(const n of['head','torso'])bones.B[n].rotation.order='YXZ';
 const H={key,L:LOOKS[key],grp,mesh,bones,B:bones.B,gl:new Float32Array(8),base:new Float32Array(NC),bt:new Float32Array(NC),ov:new Float32Array(NC),
  m:mkMover('hof',0,0,CFG.npcSpeed),ph:Math.random()*6,walkW:0,workW:0,act:null,lastAct:null,actT:0,t0:Math.random()*20,
  blinkT:rr(1,4),blink:0,lookT:rr(1,3),lookY:0,lookP:0,lookYS:0,lookPS:0,cycle:1.0,amp:.62,walkRef:CFG.npcSpeed,s:CFG.scale,gy:0,props:{},propS:{},propOn:{},propN:[],fin:new Float32Array(NC),crank:0,wheel:0,lookAt:null,prevAct:null,actGap:0};
 for(const p of props)if(bones.B[p]&&p!=='bike'){H.props[p]=bones.B[p];H.propS[p]=0;H.propOn[p]=false;H.propN.push(p);bones.B[p].scale.setScalar(.001)}
 return H}
function setProps(H,list){for(let i=0;i<H.propN.length;i++){const p=H.propN[i];H.propOn[p]=!!list&&list.indexOf(p)>=0}}
function actPose(H,a,t,w,on){const bt=H.bt,ov=H.ov;
 switch(a){
  case'bauspiel':BAUSPIEL.pose(H,t,w,on,bt,ov);break;case'tun':TUN.pose(H,t,w,on,bt,ov);break;case'eis':TEICH.poseEis(H,t,w,on,bt,ov);break;case'rasten':RAST.pose(H,t,w,on,bt,ov);break;case'heben':TUN.hebPose(t,w,ov,H);break;case'aufheben':KIESEL.pose(H,t,w,on,bt,ov,{HY,TP,TY,TR,NP,NY,LLP,LRP,LLA,LRA});break;case'szene':ERNTE.pose(H,t,w,on,bt,ov);break;case'holz':HOLZ.pose(H,t,w,on,bt,ov);break;
  case'ernten':case'buecken':case'arbeiten':{const c=Math.sin(t*6.5),basket=a!=='arbeiten';
   if(on){bt[TP]=.7;bt[HY]=-.07;bt[HZ]=-.04;bt[NP]=-.2;bt[LLA]=.1;bt[LRA]=.1;bt[LLP]=.08;bt[LRP]=-.05;if(basket){bt[ALP]=.35;bt[ALA]=.12}}
   ov[ARP]+=(.8+.45*(.5+.5*c))*w;ov[ARA]-=.22*(.5-.5*c)*w;ov[TP]+=.05*c*w;ov[NY]+=.15*Math.sin(t*1.3)*w;if(!basket)ov[ALP]+=(.8+.45*(.5-.5*c))*w;break}
  case'pilzen':{const c=((t-.1)*2.03)%1,r=c<.3?sst(0,.3,c):c<.5?1:1-sst(.5,.82,c);   // greifen, drehen, in den Korb legen
   if(on){bt[TP]=.82;bt[HY]=-.13;bt[HZ]=-.06;bt[NP]=-.12;bt[LLP]=.42;bt[LRP]=-.34;bt[LLA]=.12;bt[LRA]=.1;bt[ALP]=.75;bt[ALA]=.2}
   ov[ARP]+=lerp(.55,1.42,r)*w;ov[ARA]+=lerp(-.55,.06,r)*w;ov[TP]+=.13*r*w;ov[TR]+=.07*Math.sin(t*3.1)*w;ov[NY]+=lerp(-.3,.16,r)*w;ov[NP]+=.1*r*w;break}
  case'hacken':{const fertig=H===AV.H&&AV.animDur>4&&t*1.15>=3.99,c=fertig?.9:(t*1.15)%1,k=fertig?.42*sst(.05,.5,t-3.47):c<.62?sst(0,.62,c):1-sst(.62,.76,c),hit=c>.72&&c<.84&&!fertig?1:0,armP=lerp(1.6,1.86,k);   // nach dem letzten Schlag zieht sie die Axt aus dem Klotz, dann erst kommt der Lohn
   if(on){bt[LLA]=.13;bt[LRA]=.13;bt[LLP]=.14;bt[LRP]=-.1;bt[HY]=-.03}
   {const sh=H.L.shX||.29;   // beide Hände am Stiel: Die Arme treffen sich vor dem Bauch, die Axt zeigt gerade nach vorn (Bastian: Hände müssen greifen)
    H.axtZ=Math.asin(clamp((sh-.025)/.37,0,.95));H.axtP=lerp(.27,.62,k)*w;H.axtS=.75*sst(.12,.8,k)*w;ov[ARP]+=armP*w;ov[ALP]+=armP*w;ov[ARA]-=(H.axtZ+.1)*w;ov[ALA]-=(Math.asin(clamp((sh+.012)/.37,0,.97))+.1)*w}ov[TP]+=lerp(.5,-.14,k)*w;ov[HZ]+=lerp(.07,-.03,k)*w;ov[NP]+=lerp(.05,-.2,k)*w;ov[HY]-=.035*hit*w;break}
  case'spalten':case'picken':{const c=(t*TAKT[a][0])%1,k=c<.58?sst(0,.58,c):1-sst(.6,.74,c),hit=c>.72&&c<.86?1:0,armP=lerp(.92,2.9,k);
   if(on){bt[LLA]=.15;bt[LRA]=.15;bt[LLP]=.2;bt[LRP]=-.14;bt[HY]=-.04}
   ov[ARP]+=armP*w;ov[ALP]+=armP*.84*w;ov[ALA]-=.34*w;ov[ARA]-=.24*w;ov[TP]+=lerp(.42,-.2,k)*w;ov[NP]+=lerp(-.05,-.2,k)*w;ov[HY]+=(.03*k-.05*hit)*w;break}
  case'faellen':{const c=(t*TAKT[a][0])%1,k=c<.56?sst(0,.56,c):1-sst(.6,.74,c),hit=c>.72&&c<.86?1:0;
   if(on){bt[LLA]=.17;bt[LRA]=.17;bt[LLP]=.1;bt[LRP]=-.12;bt[HY]=-.05;bt[TP]=.12}
   ov[TY]+=lerp(.28,-.95,k)*w;ov[NY]+=lerp(-.2,.7,k)*w;ov[ARP]+=lerp(1.18,1.5,k)*w;ov[ALP]+=lerp(1.05,1.32,k)*w;ov[ARA]+=lerp(-.35,.2,k)*w;ov[ALA]-=.5*w;ov[TR]+=lerp(0,-.08,k)*w;ov[HY]-=.02*hit*w;break}
  case'saegen':{const c=Math.sin(t*TAKT[a][0]*TAU);
   if(on){bt[LLP]=.42;bt[LRP]=-.3;bt[LLA]=.1;bt[LRA]=.1;bt[HY]=-.09;bt[TP]=.42;bt[NP]=-.12;bt[ARP]=.8;bt[ALP]=.95;bt[ALA]=-.3}
   ov[ARP]+=.3*c*w;ov[HZ]+=.035*c*w;ov[TP]+=.05*c*w;ov[TY]+=.12*c*w;ov[ALP]+=.05*c*w;break}
  case'schaufeln':{const c=(t*TAKT[a][0])%1,dig=sst(.08,.26,c)*(1-sst(.34,.5,c)),wurf=sst(.48,.66,c)*(1-sst(.74,.98,c));
   if(on){bt[LLP]=.24;bt[LRP]=-.2;bt[LLA]=.1;bt[LRA]=.1;bt[HY]=-.05;bt[TP]=.24;bt[ARP]=.85;bt[ALP]=1.0;bt[ALA]=-.42;bt[ARA]=-.12}
   ov[TP]+=(.3*dig-.2*wurf)*w;ov[ARP]+=(-.14*dig+.8*wurf)*w;ov[ALP]+=(-.1*dig+.75*wurf)*w;ov[HY]-=.05*dig*w;ov[TY]+=(.18*dig-.2*wurf)*w;ov[NP]-=.15*wurf*w;break}
  case'jaeten':{const J=JAET,P=H.plumps?J.p:null;let gR=0,gL=0,wR=0,wL=0;for(let i=0;i<4;i++){const[g,o]=jaetHand(t,i);if(i%2){gL=Math.max(gL,g);wL=Math.max(wL,o)}else{gR=Math.max(gR,g);wR=Math.max(wR,o)}}
   const L0=P?P.los:J.los,E0=P?P.ende:J.ende,b=sst(J.big,J.big+.16,t)*(1-sst(L0,L0+.12,t)),zi=b*Math.sin(t*44)*.03,zug=b*sst(J.big+.18,L0-.06,t),tief=sst(0,.18,t)*(1-sst(L0-.02,L0+.2,t)),
    hoch=P?0:sst(L0,J.wurf,t)*(1-sst(J.wurf+.2,E0,t)),po=P?sst(P.los,P.po,t)*(1-sst(P.auf,P.ende-.08,t)):0,auf=P?Math.sin(clamp((t-P.auf)/(P.ende-P.auf),0,1)*PI):0,kopf=P&&t>P.sch[0]&&t<P.sch[1]?Math.sin((t-P.sch[0])/(P.sch[1]-P.sch[0])*TAU*3):0,st=P?Math.exp(-Math.max(0,t-P.po)*9)*(t>P.po?1:0):0;
   if(on){bt[LLA]=.2;bt[LRA]=.2}
   ov[HY]+=(-.13*tief+.05*zug+.04*hoch+po*(.13-HIP)-.03*st)*w;ov[HZ]+=(-.1*zug-.34*po)*w;ov[TP]+=(.86*tief-.34*zug-.16*hoch+.04*(gR+gL)-.12*(wR+wL)-.16*po+.5*auf)*w;ov[TY]+=(.24*(gR-gL)-.42*(wR-wL))*w;ov[TR]+=.06*(gL-gR)*w;
   ov[LLP]+=(.55*tief+.2*zug+1.5*po+.25*st)*w;ov[LRP]+=(.3*tief-.1*zug+1.42*po+.25*st)*w;ov[LLA]+=.14*po*w;ov[LRA]+=.14*po*w;
   ov[ARP]+=(.75*tief*(1-b)+.62*gR+2.15*wR+1.38*b-.35*zug+2.75*hoch-.75*po+zi)*w;ov[ALP]+=(.75*tief*(1-b)+.62*gL+2.15*wL+1.38*b-.35*zug+2.75*hoch-.75*po-zi)*w;ov[ARA]+=(-.1*tief-.22*b+.22*hoch+.3*po+.62*wR)*w;ov[ALA]+=(-.1*tief-.22*b+.22*hoch+.3*po+.62*wL)*w;
   ov[NP]+=(-.3*tief-.35*hoch+.1*zug+.12*po)*w;ov[NY]+=(.3*(wL-wR)+.55*kopf)*w;ov[NR]+=.1*kopf*w;break}
  case'schneiden':{const J=SCHERE,o=schereAuf(t),da=sst(0,.24,t)*(1-sst(J.ende-.2,J.ende,t)),tiefe=clamp((t-.4)/1.3,0,1)*(1-sst(1.75,2.05,t)),hol=sst(1.78,2.2,t)*(1-sst(J.gross-.06,J.gross+.01,t)),zz=hol*Math.sin(t*46)*.02,schn=Math.exp(-Math.max(0,t-J.gross)*7)*(t>J.gross?1:0),hop=t>J.gross?Math.sin(clamp((t-J.gross)/.26,0,1)*PI):0,luft=sst(J.gross+.2,J.gross+.46,t)*(1-sst(J.ende-.28,J.ende-.05,t));
   if(on){bt[LLP]=.26;bt[LRP]=-.2;bt[LLA]=.14;bt[LRA]=.14}
   ov[TP]+=(.34+.2*tiefe-.26*hol+.3*schn-.44*luft)*da*w;ov[HY]+=(-.04-.07*tiefe+.05*hol-.07*schn+.07*hop+.02*luft)*da*w;ov[HZ]+=(-.07*hol+.08*schn)*w;
   const ap=.92+.1*tiefe+.32*hol-.12*schn+.62*luft;ov[ARP]+=(ap*da+zz)*w;ov[ALP]+=(ap*da-zz)*w;ov[ARA]+=(-.3+.5*o)*da*w;ov[ALA]+=(-.3+.5*o)*da*w;
   ov[NP]+=(.06-.22*luft-.1*hol)*w;ov[NR]+=.13*luft*Math.sin((t-J.luft[0])*14)*w;ov[LLP]+=(.1*tiefe-.2*hop)*w;ov[LRP]+=-.2*hop*w;break}
  // Gestrüpp und Disteln: mit beiden Händen packen, dreimal ziehen, beim dritten Mal kommt es mit Wurzelballen heraus; Erde abschütteln, zur Seite werfen
  case'zupfen':{const Z=ZUPF,g=zupfZug(t),los=sst(Z.los-.03,Z.los+.16,t),auf=sst(Z.los+.1,Z.los+.42,t),ru=Math.exp(-Math.max(0,t-Z.los)*5)*(t>Z.los?1:0),sch=t>Z.sch[0]&&t<Z.sch[1]?Math.sin((t-Z.sch[0])/(Z.sch[1]-Z.sch[0])*TAU*3):0,
    hol=sst(Z.wurf-.34,Z.wurf-.1,t)*(1-sst(Z.wurf-.1,Z.wurf+.06,t)),wu=sst(Z.wurf-.1,Z.wurf+.08,t)*(1-sst(Z.wurf+.25,Z.ende-.05,t)),ab=1-sst(Z.wurf+.22,Z.ende-.05,t),gr=sst(0,.3,t)*(1-los),z=t<Z.los?g:0,zi=.018*Math.sin(t*46)*g*(1-los),q=H.zupfSeite||1;
   if(on){bt[LLA]=.17;bt[LRA]=.17;bt[LLP]=.3;bt[LRP]=-.16}
   ov[TP]+=((.86-.5*z)*gr-.3*ru+(.1+.05*sch)*auf*ab-.1*hol+.16*wu)*w;ov[HY]+=((-.15+.07*z)*gr+.05*ru-.03*auf*ab)*w;ov[HZ]+=((-.02-.13*z)*gr-.2*ru)*w;
   const ap=(1.02+.2*z)*gr+(1.5+.26*sch+.22*hol)*auf*ab*(1-wu)+1.75*wu+.9*(1-gr)*(1-auf)*(t>.3?1:0);ov[ARP]+=(ap+zi)*w;ov[ALP]+=(ap-zi)*w;
   ov[ARA]-=.3*Math.max(gr,(1-wu)*ab*(t>.3?1:0))*w;ov[ALA]-=.3*Math.max(gr,(1-wu)*ab*(t>.3?1:0))*w;ov[TY]+=q*(-.5*hol+.75*wu)*w;ov[NP]+=(-.3*gr+.12*auf*ab)*w;ov[NY]+=q*.3*wu*w;ov[LLP]+=(.12*z-.35*ru)*w;ov[LRP]+=.3*ru*w;break}
  case'tragen':{const c=t*TAKT[a][0],b=sst(0,.3,c)*(1-sst(.42,.8,c)),h=sst(.42,.9,c);
   if(on){bt[LLA]=.14;bt[LRA]=.14}
   ov[TP]+=(.72*b-.12*h)*w;ov[HY]-=.13*b*w;ov[LLP]+=.3*b*w;ov[LRP]+=.3*b*w;ov[ARP]+=(.75*b+1.35*h)*w;ov[ALP]+=(.75*b+1.35*h)*w;ov[ARA]-=.12*w;ov[ALA]-=.12*w;break}
  case'wischen':{const c=Math.sin(t*TAKT[a][0]*TAU-PI/2),v=.5+.5*c;
   if(on){bt[LLP]=.2;bt[LRP]=-.18;bt[LLA]=.1;bt[LRA]=.1;bt[HY]=-.03;bt[TP]=.16;bt[ARP]=.7;bt[ALP]=.95;bt[ALA]=-.42;bt[ARA]=-.12;bt[NP]=.18}
   ov[ARP]+=.42*v*w;ov[ALP]+=.36*v*w;ov[TP]+=.13*v*w;ov[TY]+=.2*Math.sin(t*TAKT[a][0]*PI)*w;ov[HZ]+=.05*c*w;break}
  // Holznagel in die Wand: ein Tipp, zwei kräftige Schläge, dann einen Schritt zur Seite zum nächsten. Der Hammerkopf trifft genau den Nagel und nie die Wand dahinter
  case'nageln':{const[c,k,pr]=schwung(t),e=H.festNagel?NAGEL[3]:nagelRest(c);
   if(on){bt[LLP]=.24;bt[LRP]=-.22;bt[LLA]=.15;bt[LRA]=.15;bt[HY]=-.03}
   ov[ARP]+=lerp(1.9,2.7,k)*w;ov[ARA]+=lerp(.5,.9,k)*w;ov[TP]+=lerp(.3-(e-.065)/(.73*H.s),-.06,k)*w;ov[TY]+=lerp(.6,-.4,k)*w;
   ov[ALP]+=lerp(.55,.75,k)*w;ov[ALA]+=.12*w;ov[NY]+=lerp(-.45,.3,k)*w;ov[NP]-=.08*w;ov[HY]+=.02*k*w;H.hamK=lerp(-1.1,-1.4,k);break}
  // Bretter unter dem Arm tragen, aufheben und ablegen
  case'schleppen':case'heben':{const b=a==='heben'?Math.sin(clamp(t/.95,0,1)*PI):0;if(on){bt[ARP]=.05;bt[ARA]=.42;bt[TR]=.05}
   ov[TP]+=.62*b*w;ov[HY]-=.09*b*w;ov[LLP]+=.32*b*w;ov[LRP]+=.24*b*w;ov[ALP]+=.75*b*w;ov[ALA]-=.2*b*w;ov[NP]+=.15*b*w;break}
  // Pfahl neben Beeten, Gehegen und Bauplätzen in den Boden schlagen
  case'klopfen':{const[c,k,pr]=schwung(t),e=nagelRest(c)/H.s/.9;
   if(on){bt[LLP]=.3;bt[LRP]=-.26;bt[LLA]=.13;bt[LRA]=.13}
   ov[ARP]+=lerp(1.35+e,2.62,k)*w;ov[ARA]+=(lerp(-.02,.16,k)+.5*k*clamp(((H.haarB||0)-.5)/.15,0,1))*w;ov[ALP]+=lerp(.75,.95,k)*w;ov[ALA]+=.1*w;ov[TP]+=lerp(.3,-.06,k)*w;ov[TY]-=.2*k*w;ov[NP]+=.1*w;ov[NY]+=.16*k*w;ov[HY]+=.03*k*w;H.hamK=lerp(-.6,-.72,k);break}
  case'fuettern':{const c=(t*1.5)%1,k=c<.4?sst(0,.4,c):1-sst(.5,1,c);
   if(on){bt[ALP]=.45;bt[ALA]=.1;bt[TP]=.08;bt[NP]=.1}
   ov[ARP]+=lerp(.35,1.55,k)*w;ov[ARA]+=lerp(-.25,.35,k)*w;ov[TY]+=lerp(.12,-.12,k)*w;ov[TP]+=.04*k*w;break}
  case'saeen':{const c=(t*1.3)%1,k=c<.45?sst(0,.45,c):1-sst(.5,1,c),st=Math.sin(t*2.6);
   if(on){bt[ALP]=.45;bt[ALA]=.1;bt[TP]=.14;bt[NP]=.12}
   ov[ARP]+=lerp(.5,1.25,k)*w;ov[ARA]+=lerp(-.35,.6,k)*w;ov[TY]+=lerp(.25,-.25,k)*w;ov[LLP]+=.14*st*w;ov[LRP]-=.14*st*w;ov[HY]+=.015*Math.abs(st)*w;break}
  case'strecken':{const k=sst(0,.5,t)*(1-sst(1.7,2.3,t));
   ov[ARP]+=2.9*k*w;ov[ALP]+=2.9*k*w;ov[ARA]+=.45*k*w;ov[ALA]+=.45*k*w;ov[TP]-=.18*k*w;ov[NP]-=.25*k*w;ov[HY]+=.04*k*w;break}
  case'kippen':{const g=sst(0,.5,t)*(1-sst(1.1,1.6,t)),s=sst(1.5,2.5,t),k=sst(2.9,3.7,t);   // gähnen, hinsetzen, zur Seite sinken
   ov[ARP]+=(1.9*g+.5*s*(1-k)+.9*k)*w;ov[ALP]+=(1.9*g+.5*s*(1-k)+.5*k)*w;ov[ARA]+=(-.5*g+.1*k)*w;ov[ALA]+=(-.5*g+.1*k)*w;ov[TP]+=(-.14*g+.16*s*(1-k)+.1*k)*w;ov[NP]+=(-.28*g+.42*s*(1-k)+.12*k)*w;ov[NR]+=.14*s*(1-k)*Math.sin(t*2.4)*w;
   ov[HY]+=(-HIP*.74*s-.01*k)*w;ov[HRL]-=1.42*k*w;ov[LLP]+=(1.42*s-.55*k)*w;ov[LRP]+=(1.42*s-.3*k)*w;ov[LLA]+=.1*s*(1-k)*w;ov[LRA]+=.1*s*(1-k)*w;break}
  case'melken':{const c=Math.sin(t*10);
   if(on){bt[HY]=-.09;bt[LLP]=1.3;bt[LRP]=1.3;bt[LLA]=.28;bt[LRA]=.28;bt[TP]=.34;bt[NP]=.12;bt[ALP]=.95;bt[ARP]=.95;bt[ALA]=-.2;bt[ARA]=-.2}
   ov[ALP]+=.24*c*w;ov[ARP]-=.24*c*w;ov[TP]+=.02*c*w;break}
  case'angeln':{const u=t%3.4,tug=u<.12?u/.12:u<.5?1-(u-.12)/.38:0;
   if(on){bt[TP]=-.06;bt[ARP]=1.05;bt[ALP]=1.0;bt[ALA]=-.38;bt[ARA]=-.35;bt[NP]=.14;bt[LLP]=.12;bt[LRP]=-.08}
   ov[ARP]+=.3*tug*w;ov[ALP]+=.25*tug*w;ov[TP]-=.05*tug*w;break}
  case'sammeln':{const c=Math.sin(t*6);
   if(on){bt[TP]=.48;bt[HY]=-.05;bt[LLA]=.08;bt[LRA]=.08;bt[ALP]=.35;bt[ALA]=.12;bt[NP]=-.1}
   ov[ARP]+=(1.1+.35*c)*w;ov[ARA]-=(.1+.1*c)*w;ov[TP]+=.04*c*w;break}
  case'pfluecken':{const c=Math.sin(t*5.5);
   /* Neue Bäume und Sträucher (obst.js). Schütteln: rechte Hand am Stamm, der ganze Körper schiebt; danach sieht die Figur zu, wie alles in den Korb kommt. Sträucher: leicht vorgebeugt, die Hand zupft vor der Brust, bei Stacheln zuckt sie einmal zurück */
   {const O=FORST.obstWeise();if(O&&O[0]==='schuettel'){/* Abschlagen mit dem Stock, danach bücken und auflesen. Den Arm führt obst.js */const b=sst(2.95,3.4,O[1])*(1-sst((O[3]?O[3].sek:5.4)-.3,(O[3]?O[3].sek:5.4),O[1])),s=Math.sin(O[1]*9);if(on){bt[NP]=-.24*(1-b)+.1*b;bt[TP]=-.04*(1-b)+.62*b;bt[ALP]=.4;bt[ALA]=.16;bt[LLP]=.16;bt[LRP]=-.14;bt[HY]=-.09*b}ov[TP]+=.03*s*b*w;break}
    if(O&&OBSTE.STA[O[2]]){if(on){bt[NP]=-.3;bt[TP]=-.05;bt[ALP]=.4;bt[ALA]=.16;bt[LLP]=.1;bt[LRP]=-.1}ov[HY]+=.01*Math.sin(O[1]*5)*w;break}
    if(O&&O[2]==='holunder'){if(on){bt[NP]=-.12;bt[TP]=.08;bt[ALP]=.45;bt[ALA]=.14}ov[TY]+=.08*Math.sin(O[1]*3)*w;break}
    if(O&&O[0]==='brust'){const tief=O[2]==='hagebutte'?.6:1,u=(t%.95)/.95,g=sst(0,.32,u)*(1-sst(.55,.9,u)),k=sst(.6,.8,u)*(1-sst(.88,1,u)),au=O[2]==='johannis'?0:sst(1.5,1.6,O[1])*(1-sst(1.95,2.2,O[1]));if(on){bt[TP]=.2*tief;bt[NP]=.14*tief;bt[ALP]=.5;bt[ALA]=.12}ov[ARP]+=(.7+.5*g-.55*au)*w;ov[ARA]-=(.06+.34*k-.3*au-.12*Math.sin(O[1]*40)*au)*w;ov[TY]+=.14*k*w;ov[TP]+=(.06*g-.16*au)*w;ov[NP]+=(.05*g+.1*k)*w;break}}
   /* Weinstock: Die Trauben hängen vor der Brust. Die Hand greift nach vorn, zieht herunter und legt in den Korb */if(FORST.lese()){const u=(t%1.15)/1.15,g=sst(0,.32,u)*(1-sst(.55,.9,u)),z=sst(.34,.5,u)*(1-sst(.6,.8,u)),k=sst(.6,.8,u)*(1-sst(.88,1,u));if(on){bt[NP]=.1;bt[TP]=.07;bt[ALP]=.55;bt[ALA]=.1}ov[ARP]+=(.75+.75*g-.12*z)*w;ov[ARA]-=(.06+.34*k)*w;ov[TY]+=.16*k*w;ov[TP]+=.07*g*w;ov[NP]+=(.06*g+.14*k)*w;ov[NY]+=.12*k*w;break}
   if(on){bt[NP]=-.38;bt[ALP]=.35;bt[ALA]=.12;bt[HY]=.03}
   ov[ARP]+=(2.55+.3*c)*w;ov[ARA]+=.12*w;ov[HY]+=.028*Math.abs(c)*w;ov[TR]+=.04*Math.sin(t*2.75)*w;break}
  // Hagel und Gewitter: Schultern hoch, von einem Bein aufs andere, ab und zu ein Blick nach oben. Der rechte Arm hält den Schirm (schirm.js)
  case'schutz':{const s=Math.sin(t*1.1),o=sst(.55,.9,Math.sin(t*.7+1));if(on){bt[TP]=.03;bt[ALP]=.22;bt[ALA]=-.02;bt[LLA]=.05;bt[LRA]=.05}ov[HY]-=.01*(1+Math.sin(t*2.2))*w;ov[TR]+=.03*s*w;ov[LLP]+=.05*s*w;ov[LRP]-=.05*s*w;ov[ALP]+=.05*Math.sin(t*2.2)*w;ov[NP]-=.24*o*w;ov[NY]+=.2*s*(1-o)*w;break}
  case'reden':{if(on){bt[ALP]=.1;bt[ALA]=.15}
   ov[ARP]+=2.75*w;ov[ARA]+=(.25+.32*Math.sin(t*9))*w;ov[NR]+=.12*Math.sin(t*2.2)*w;ov[HY]+=.015*Math.abs(Math.sin(t*4))*w;ov[NP]+=.06*Math.sin(t*4.4)*w;break}
  case'plaudern':{const g=Math.max(0,Math.sin(t*.9));ov[ARP]+=(.35+.3*Math.sin(t*3.3))*g*w;ov[ARA]+=.12*g*w;ov[ALP]+=(.2+.2*Math.sin(t*2.7+1))*g*w;ov[NP]+=.07*Math.sin(t*4.1)*w;ov[NR]+=.06*Math.sin(t*1.7)*w;break}
  case'sitzen':{if(on){bt[HY]=CFG.benchY/H.s+.11-HIP;bt[HZ]=-.06;bt[LLP]=1.35;bt[LRP]=1.35;bt[LLA]=.05;bt[LRA]=.05;bt[ALP]=.55;bt[ARP]=.55;bt[ALA]=-.06;bt[ARA]=-.06;bt[TP]=-.04}
   ov[LLP]+=.12*Math.sin(t*1.7)*w;ov[LRP]+=.12*Math.sin(t*1.7+1.3)*w;break}
  // Freude: beide Arme hoch und winken (Hubert, wenn alle Kisten voll sind)
  case'jubeln':{const q=.5+.5*Math.sin(t*9);ov[ARP]+=2.8*w;ov[ALP]+=2.8*w;ov[ARA]+=(.2+.3*q)*w;ov[ALA]+=(.2+.3*q)*w;ov[NP]-=.12*w;ov[NR]+=.1*Math.sin(t*4.5)*w;break}
  case'lesen':{if(on){bt[ALP]=-.38;bt[ARP]=-.38;bt[ALA]=-.14;bt[ARA]=-.14;bt[NP]=-.14;bt[TP]=-.02}
   ov[NY]+=.25*Math.sin(t*.6)*w;ov[NR]+=.05*Math.sin(t*.9)*w;break}
  // Ins Hofbuch zeichnen: links liegt das Buch, rechts fliegt der Stift, der Blick wandert zwischen Tier und Seite (Buch und Stift: hofbuch.js)
  case'zeichnen':{const s=Math.sin(t*13),k=Math.sin(t*2.1),b=sst(-.25,.25,Math.sin(t*1.9-.6));if(on){bt[ALP]=1.02;bt[ALA]=-.3;bt[ARP]=1.12;bt[ARA]=-.3;bt[TP]=.05;bt[LLA]=.03;bt[LRA]=.03}
   ov[ARP]+=(.07*s*b+.05*k)*w;ov[ARA]+=(.07*Math.sin(t*9.4)*b+.05*k)*w;ov[NP]+=(.3*b-.04)*w;ov[NR]+=.07*Math.sin(t*1.1)*w;break}
  case'schauen':{if(on){bt[ALP]=-.3;bt[ARP]=-.3;bt[ALA]=-.12;bt[ARA]=-.12;bt[NP]=.22;bt[TP]=.1}
   ov[NY]+=.3*Math.sin(t*.8)*w;ov[NP]+=.05*Math.sin(t*5)*w;break}
  case'radeln':{const c=H.crank;if(on){bt[HY]=.26;bt[HZ]=-.17;bt[TP]=.3;bt[NP]=-.28;bt[ALP]=1.0;bt[ARP]=1.0;bt[ALA]=-.04;bt[ARA]=-.04;bt[LLA]=.05;bt[LRA]=.05}
   ov[LLP]+=(.45+.3*Math.sin(c))*w;ov[LRP]+=(.45+.3*Math.sin(c+PI))*w;ov[TR]+=.03*Math.sin(c)*w;break}}}
function poseHuman(H,dt){const bt=H.bt,ov=H.ov,b=H.base,B=H.B,m=H.m;bt.fill(0);ov.fill(0);const t=clk+H.t0;
 // Gehen
 const w=H.bike?0:clamp(m.v/H.walkRef,0,1.2);H.walkW=damp(H.walkW,w>.04?Math.min(1,w):0,9,dt);H.ph+=m.v*dt/(H.cycle*H.s)*TAU;
 const ww=H.walkW,gl=H.gl;gl.fill(0);
 // Kurve: in die Richtung lehnen, in die es geht
 {const d=wrapA(m.yaw-(H.yaw0??m.yaw))/Math.max(dt,.001);H.yaw0=m.yaw;H.lehn=damp(H.lehn||0,clamp(d*.035,-.12,.12)*ww,5,dt)}
 if(ww>.002){const v=sst(1.1,3.2,m.v/H.s*1.5),G=gang(H.ph,H.cycle,v),s=G.s,s2=Math.sin(H.ph*2+.6),frei=!H.propN.some(p=>H.propOn[p]||H.propS[p]>.05),a=lerp(.42,.6,v)*(H.amp/.62);
  ov[LLP]+=G.hL*ww;ov[LRP]+=G.hR*ww;gl[0]=G.kL*ww;gl[1]=G.kR*ww;ov[HY]+=G.y*ww;
  // Arme schwingen gegen die Beine, vorn beugt sich der Ellbogen mehr als hinten
  const as=Math.sin(H.ph-.18);ov[ALP]-=(as*a-.06-.12*v)*ww;ov[ARP]+=(as*a+.06+.12*v)*ww;ov[ALA]+=.05*ww;ov[ARA]+=.05*ww;
  if(frei){const e0=lerp(.28,.95,v),e1=lerp(.26,.3,v);gl[2]=(e0-e1*as)*ww;gl[3]=(e0+e1*as)*ww}
  // Hüfte und Schultern drehen gegeneinander, der Kopf bleibt ruhig, der ganze Körper federt
  gl[4]=-s*lerp(.1,.14,v)*ww;gl[5]=-Math.sin(H.ph+.5)*.045*ww;ov[TY]+=s*lerp(.2,.27,v)*ww;ov[NY]-=s*lerp(.1,.13,v)*ww;ov[TR]+=Math.sin(H.ph+.5)*.06*ww;ov[NR]-=Math.sin(H.ph+.3)*.03*ww;
  ov[TP]+=(lerp(.045,.13,v)+.022*s2)*ww;ov[NP]-=(lerp(.03,.09,v)+.028*Math.sin(H.ph*2-.2))*ww}
 ov[TR]-=H.lehn;gl[5]-=H.lehn*.4;
 // Tätigkeit
 if(H.act!==H.lastAct&&H.act){if(H.act!==H.prevAct||H.actGap>.4)H.actT=0;H.lastAct=H.act}
 H.actGap=H.act?0:(H.actGap||0)+dt;if(H.act)H.prevAct=H.act;
 H.workW=damp(H.workW,H.act?1:0,H.act?7:5,dt);H.actT+=dt;
 if(H.lastAct&&H.workW>.002)actPose(H,H.lastAct,H.actT,H.workW*(1-ww*.8),!!H.act);
 // Leerlauf: atmen, umsehen, blinzeln
 const idle=(1-ww)*(1-H.workW*.6);ov[TP]+=.015*Math.sin(t*1.9)*idle;ov[ALA]+=.025*Math.sin(t*1.9)*idle;ov[ARA]+=.025*Math.sin(t*1.9+.4)*idle;ov[HY]+=.006*Math.sin(t*1.9)*idle;
 H.lookT-=dt;if(H.lookT<=0){H.lookT=rr(1.6,4.5);const r=Math.random();H.lookY=H.lookAt!=null?H.lookAt:r<.4?0:rr(-.75,.75);H.lookP=rr(-.12,.14)}
 if(H.lookAt!=null)H.lookY=H.lookAt;H.lookYS=damp(H.lookYS,H.lookY,5,dt);H.lookPS=damp(H.lookPS,H.lookP,4,dt);
 const lk=H.act&&H.act!=='stehen'&&H.act!=='sitzen'?.25:1;ov[NY]+=H.lookYS*lk*(1-ww*.6);ov[NP]+=H.lookPS*lk*(1-ww);
 ov[NP]-=CFG.headUp*(1-H.workW*.75)*(H.bike?.5:1);
 H.blinkT-=dt;if(H.blinkT<=0){H.blink=.13;H.blinkT=Math.random()<.15?.3:rr(1.8,5)}H.blink-=dt;
 // weich nachführen + anwenden
 const k=1-Math.exp(-7*dt),f=H.fin;for(let i=0;i<NC;i++){b[i]+=(bt[i]-b[i])*k;f[i]=b[i]+ov[i]}const r=B.hips.userData.rest;
 B.hips.position.set(r.x,r.y+f[HY],r.z+f[HZ]);B.hips.rotation.set(f[HP],gl[4],f[HRL]+gl[5]);
 B.torso.rotation.set(f[TP],f[TY],f[TR]);B.head.rotation.set(f[NP],f[NY],f[NR]);
 B.armL.rotation.set(-f[ALP],0,f[ALA]+.1);B.armR.rotation.set(-f[ARP],0,-(f[ARA]+.1));if(B.axe){if(H.lastAct==='hacken')B.axe.quaternion.setFromEuler(_E.set(0,0,f[ARA]+.1)).multiply(_Q.setFromEuler(_E.set(-(H.axtP||0),0,-(H.axtS||0))));else B.axe.rotation.set(0,0,0)}   // hoch über die rechte Schulter, am Gesicht vorbei
 B.legL.rotation.set(-f[LLP],0,f[LLA]-gl[5]);B.legR.rotation.set(-f[LRP],0,-f[LRA]-gl[5]);
 B.knieL.rotation.x=gl[0];B.knieR.rotation.x=gl[1];B.ellL.rotation.set(-gl[2],0,0);B.ellR.rotation.set(-gl[3],0,0);
 if(B.mallet&&H.propS.mallet>.01)B.mallet.rotation.x=H.hamK||0;
 B.lids.scale.setScalar(H.blink>0?1:.001);
 for(let i=0;i<H.propN.length;i++){const p=H.propN[i],on=H.propOn[p],v=H.propS[p]=damp(H.propS[p],on?1:0,on?14:9,dt);H.props[p].scale.setScalar(v<.01?.001:v)}
 H.gy=gY(m.area,m.x,m.z)+(H.hoehe||0);H.grp.position.set(m.x,H.gy,m.z);H.grp.rotation.y=m.yaw}

/* ---------- SPIELFIGUR ---------- */
const AV={H:null,res:null,doRes:null,anim:null,animT:0,animDur:0,faceYaw:null,idleT:0,
 trail:new Float32Array(1024),tn:0,tlx:0,tlz:0};
function trailReset(){AV.tn=0;trailPush(AV.H.m.x,AV.H.m.z);DOG.ti=0}
function trailPush(x,z){const i=(AV.tn%512)*2;AV.trail[i]=x;AV.trail[i+1]=z;AV.tn++;AV.tlx=x;AV.tlz=z}
function place(area,x,z,yaw){const m=AV.H.m;m.area=area;m.x=x;m.z=z;m.moving=false;m.v=0;grid(area);
 const c=LAYOUT.areas[area].cam||[x,z];m.yaw=m.tyaw=yaw??Math.atan2(c[0]-x,c[1]-z);
 if(NA.heim){trailReset();return}const D=DOG.H.m,k=1.1*CFG.scale;D.area=area;D.x=x+Math.cos(m.yaw)*k;D.z=z-Math.sin(m.yaw)*k;D.yaw=m.yaw;D.moving=false;trailReset()}
function faceFor(m,anim){if(anim==='reden'){let best=null,bd=4*CFG.scale;for(const N of NPCS){if(N.mode==='gone'||N.H.m.area!==m.area)continue;const d=Math.hypot(N.H.m.x-m.x,N.H.m.z-m.z);if(d<bd){bd=d;best=N}}
  if(best){best.hold=Math.max(best.hold,(AV.animDur||2)+1.5);best.holdYaw=Math.atan2(m.x-best.H.m.x,m.z-best.H.m.z);best.talk=AV.animDur+1;return Math.atan2(best.H.m.x-m.x,best.H.m.z-m.z)}return null}
 let best=null,bd=1.3;const OL=objList();for(const o of OL){if(o.area!==m.area||!o.stand)continue;const d=Math.hypot(o.stand[0]-m.x,o.stand[1]-m.z);if(d<bd){bd=d;best=o}}
 if(!best){bd=6;for(const o of OL){if(o.area!==m.area||o.type==='weg')continue;const d=Math.hypot(o.x-m.x,o.z-m.z)-Math.max(o.w,o.d)/2;if(d<bd){bd=d;best=o}}}
 return best?Math.atan2(best.x-m.x,best.z-m.z):null}
const TELE_MIN=13,TELE_REST=3;   // ab dieser Weglänge (m) wird gesprungen; so viele Meter läuft die Figur danach noch
// Mit einem „Plopp“ an eine andere Stelle springen, Blick nach x/z; der Hund kommt mit
function plopp(jx,jz,x,z){const H=AV.H,m=H.m,yaw=Math.atan2(x-jx,z-jz),fx0=m.x,fz0=m.z;m.moving=false;m.x=jx;m.z=jz;m.v=0;m.yaw=m.tyaw=yaw;const D=DOG.H.m,k=1.1*CFG.scale;D.x=jx-Math.sin(yaw)*k;D.z=jz-Math.cos(yaw)*k;D.yaw=yaw;D.moving=false;trailReset();
 const t0=performance.now(),s0=H.s||CFG.scale,pop=()=>{const u=Math.min(1,Math.max(0,(performance.now()-t0-140)/300));if(SL.mode)return;H.grp.scale.setScalar(Math.max(.001,s0*(u+.22*Math.sin(u*Math.PI))));if(u<1)requestAnimationFrame(pop)};pop();
 try{CORE.emit('teleport',{from:[fx0,fz0],to:[jx,jz]})}catch(e){}}
// Ganz am Anfang (Bastian, 26.12.2026) springt die Figur noch nicht: Bis zum Ende der Einführung geht sie jeden Weg zu Fuß, weite etwas schneller
const zuFuss=()=>typeof GAME!=='undefined'&&!!GAME.zuFuss&&GAME.zuFuss();
// Eine zugewachsene Stelle: am Anfang so nah wie möglich hin und das letzte Stück durchs Gestrüpp, später mit einem „Plopp“
async function hinSprung(P,x,z){if(!zuFuss()){plopp(P.x,P.z,x,z);await new Promise(r=>setTimeout(r,460));return true}
 if(await avatarGo(null,P.x,P.z)===false)return false;const m=AV.H.m;AV.ein=[m.x,m.z];return durch(P.x,P.z)}
// und nach der Arbeit denselben Weg wieder hinaus
const raus=(x,z)=>{const e=AV.ein||[x,z];AV.ein=null;return durch(e[0],e[1])};
function durch(x,z){const m=AV.H.m;if(Math.hypot(m.x-x,m.z-z)<.3)return Promise.resolve(true);m.vmax=CFG.avSpeed*.6;return new Promise(res=>{if(AV.res){const r=AV.res;AV.res=null;r(false)}moverLine(m,x,z);AV.res=res})}
// Umsehen: seitlich vor das Ding stellen und es ansehen. So sieht man beides, die Figur von der Seite und das, wovon sie erzählt
function ansehen(o){const m=AV.H.m;if(!o){AV.guck=null;if(AV.H.lookAt===0)AV.H.lookAt=null;return Promise.resolve(false)}
 // Der Kotten: genau vor die Haustür, ein kleines Stück daneben, und geradeaus aufs Haus gucken (Bastian, 26.12.2026: „kurz rechts vom Haus und guckt dran vorbei“)
 const T=o.id==='haus'&&WORLD.tuerOrt();if(T)for(const[a,b]of[[.9,2.3],[-.9,2.3],[.9,2.9],[0,2.9]]){const x=T.x+a,z=T.z+b;if(!freiHier('hof',x,z)||!erreicht(m.x,m.z,x,z))continue;AV.guck={x:T.x,z:T.z,tief:-.16,echt:1};return avatarGo('hof',x,z)}
 const w=(o.w||2)/2,d=(o.d||2)/2,flach=o.type==='beet',L=[];for(const s of[-1,1])for(const[a,b]of flach?[[w+.7,-d*.25],[w+.7,0],[w+1.1,-d*.25],[w+1.1,0],[w+.8,d*.4],[w+1.2,d*.7],[w*.5,d+.9]]:o.type==='brunnen'?[[w+.8,0],[w+1.3,0],[w+.9,d*.6],[w+1.3,d],[w*.6,d+1.2]]:[[w*.62,d+1.7],[w*.85,d+1.5],[w*.62,d+2.4],[w+.9,d+1],[w*.4,d+2],[w+1.4,d+1.8]]){const x=o.x+s*a,z=o.z+b;if(freiHier('hof',x,z)&&erreicht(m.x,m.z,x,z))L.push([Math.hypot(x-m.x,z-m.z)*.05+L.length*.2-(L.length&&L[L.length-1][3]!==s?L.length*.2:0),x,z,s])}
 L.sort((p,q)=>p[0]-q[0]);const p=L[0]||[0,o.x+.4,o.z+d+1.5];AV.guck={x:o.x,z:flach?o.z:o.z+d*.6,tief:flach?.24:o.type==='brunnen'?.12:-.14};return avatarGo('hof',p[1],p[2])}
function guckHin(){const G=AV.guck,m=AV.H.m,H=AV.H;if(!G)return false;if(m.moving||AV.anim)return true;const c=WORLD.camAngles().yaw*PI/180,d=wrapA(Math.atan2(G.x-m.x,G.z-m.z)-c);const b=G.echt?d:clamp(d,-1.4,1.4);m.tyaw=c+b;H.lookAt=clamp(d-b,-.6,.6);H.lookP=G.tief;H.lookT=.5;return true}
const erreicht=(ax,az,x,z)=>{const n=findPath(AV.H.m.area,ax,az,x,z,false,WEGP);return Math.hypot(WEGP[n*2-2]-x,WEGP[n*2-1]-z)<.7},WEGP=new Float32Array(1024);
// Wo stellt sich die Figur zum Abbauen hin? Nächster freier Platz rund um das Hindernis, möglichst nicht dahinter. sprung = nur mit „Plopp“ zu erreichen
// steht (oder geht) dort gerade ein Nachbar hin?
const beimGast=(x,z)=>NPCS.some(N=>N.gast&&N.mode!=='gone'&&Math.min(Math.hypot(N.gast.x-x,N.gast.z-z),Math.hypot(N.H.m.x-x,N.H.m.z-z))<1.7);
function arbeitsPlatz(x,z,r,gern){const m=AV.H.m,G=grid(m.area);let not=null;for(const d of[r,r+.45,r+.95,r+1.6,r+2.4]){const L=[];for(let i=0;i<20;i++){const a=i/20*TAU,u=x+Math.sin(a)*d,v=z+Math.cos(a)*d;if(!inGrid(G,u,v)||G.blk[cellAt(G,u,v)])continue;L.push([Math.hypot(u-m.x,v-m.z)+(beimGast(u,v)?8:0)+(gern?gern(Math.sin(a),Math.cos(a)):Math.cos(a)<-.3?6:Math.cos(a)>.7?1.6:0),u,v])}L.sort((p,q)=>p[0]-q[0]);if(!L.length)continue;if(!not)not=L[0];
  for(let i=0;i<L.length;i+=Math.max(1,L.length>>2))if(erreicht(m.x,m.z,L[i][1],L[i][2]))return{x:L[i][1],z:L[i][2]}}
 return not&&{x:not[1],z:not[2],sprung:true}}
function avatarGo(area,x,z){if(!ready)return Promise.resolve(false);wake();const m=AV.H.m;
 if(area&&area!==m.area)return avatarTravel(area).then(()=>avatarGo(area,x,z));
 for(const N of NPCS){if(N.mode==='gone'||N.H.m.area!==m.area)continue;const nx=N.H.m.x,nz=N.H.m.z;const md=1.25*CFG.scale;if(Math.hypot(nx-x,nz-z)<md){let dx=x-nx,dz=z-nz;let d=Math.hypot(dx,dz);if(d<.05){dx=m.x-nx;dz=m.z-nz;d=Math.hypot(dx,dz)||1}x=nx+dx/d*md;z=nz+dz/d*md}}
 return new Promise(res=>{if(AV.res){const r=AV.res;AV.res=null;r(false)}
  if(AV.doRes){const r=AV.doRes;AV.doRes=null;AV.anim=null;r(false)}
  m.vmax=CFG.avSpeed;if(!moverGo(m,x,z,false)){res(true);return}
  // Weite Wege: Die Figur springt mit einem „Plopp“ bis kurz vors Ziel und läuft nur die letzten Schritte.
  {const P=m.path,n=m.pn;let L=0;for(let i=1;i<n;i++)L+=Math.hypot(P[i*2]-P[i*2-2],P[i*2+1]-P[i*2-1]);
   if(zuFuss()){m.vmax=CFG.avSpeed*clamp(1+(L-TELE_MIN)*.03,1,1.4);if(L>3&&m.area===WORLD.area)AV.mit=1}
   else if(L>TELE_MIN*CFG.scale&&!TUN.zuFuss(m)){let rest=TELE_REST*CFG.scale,jx=P[0],jz=P[1];for(let i=n-1;i>0;i--){const ax=P[i*2-2],az=P[i*2-1],bx=P[i*2],bz=P[i*2+1],d=Math.hypot(bx-ax,bz-az);if(d>=rest){const k=rest/(d||1);jx=bx+(ax-bx)*k;jz=bz+(az-bz)*k;break}rest-=d;jx=ax;jz=az}
    plopp(jx,jz,x,z);
    if(!moverGo(m,x,z,false)){res(true);return}}}
  AV.res=res})}
// Arbeitsnamen aus GAME/DATA, die auf vorhandene Bewegungen abgebildet werden
const ANIM_ALIAS={saen:'saeen',saat:'saeen',einsaeen:'saeen',aussaat:'saeen',reparieren:'bauen',reparatur:'bauen',bau:'bauen',hammer:'bauen',bauen:'bauen',futter:'fuettern',fuettern:'fuettern',trueffel:'buecken',suchen:'buecken',ernte:'ernten',pflanzen:'buecken'};
// Weiteres (nur beim Abbauen): yaw = Blickrichtung, hieb(i) = bei jedem Treffer
function avatarDo(anim,sek,mehr,ziel){if(!ready)return Promise.resolve(false);wake();const m=AV.H.m;
 return new Promise(res=>{if(AV.doRes){const r=AV.doRes;AV.doRes=null;r(false)}if(AV.res){const r=AV.res;AV.res=null;r(false)}
  m.moving=false;const al=ANIM_ALIAS[anim]||anim,hz=al==='bauen'?hammerStelle():null,a=hz?hz.art:al==='buecken'&&m.area==='wald'?'pilzen':PROPS[al]?al:'ernten';if(hz)mehr={hieb:hammerSchlag,yaw:hz.yaw};const same=AV.lastAnim===a&&AV.gap<.5;
  AV.anim=a;AV.lastAnim=a;AV.animT=0;AV.animDur=Math.max(.2,+sek||1.5);if(!same)AV.ringT=0;AV.doRes=res;AV.faceYaw=mehr&&mehr.yaw!=null?mehr.yaw:ziel?Math.atan2(ziel[0]-m.x,ziel[1]-m.z):faceFor(m,a);AV.mehr=mehr||null;if(mehr||a==='hacken'){AV.hz=0;AV.H.actT=0;AV.H.lastAct=a}{const kb=a==='saeen'?'saat':PROPS[a].includes('basket')&&FORST.korbArt();setProps(AV.H,kb?['korb']:PROPS[a]);if(kb)korbFuell(kb,kb==='saat'?1:0)}})}
// Sammelkorb: Inhalt wächst mit der Ernte (n = 0…1); korbOrt = Öffnung des Korbs in der Welt
function korbFuell(art,n){const B=AV.H.B;if(!B.korb)return;for(const k of KORBART)B['in_'+k].scale.setScalar(k===art&&n>.02?.62+.38*Math.min(1,n):.001)}
function korbOrt(){const b=AV.H.B.korb;return b&&AV.H.propS.korb>.05?_V.set(AV.H.L.shX||.29,SHY-.37-.12,0).sub(_Vk.set(AV.H.L.shX||.29,SHY-.37,0)).applyMatrix4(b.matrixWorld).toArray():null}
const _Vk=new THREE.Vector3();
// Mitte zwischen beiden Händen in der Welt und Zeit seit Arbeitsbeginn (fürs Herausziehen)
function haende(){const H=AV.H;H.grp.updateMatrixWorld(true);_V.set(0,-.4,0).applyMatrix4(H.B.armR.matrixWorld);_V2.set(0,-.4,0).applyMatrix4(H.B.armL.matrixWorld);const r=[_V.x,_V.y,_V.z],l=[_V2.x,_V2.y,_V2.z];_V2.add(_V).multiplyScalar(.5);_V.set(0,.62,0).applyMatrix4(H.B.head.matrixWorld);return{x:_V2.x,y:_V2.y,z:_V2.z,r,l,kopf:[_V.x,_V.y,_V.z],t:H.actT,yaw:H.m.yaw}}
/* HÄMMERN AM GEBÄUDE (am 23.12.2026 abgenommen): Die Figur sucht sich ein glattes, freies Stück Wand, stellt sich im richtigen Abstand davor
   und schlägt Holznägel hinein. Ohne passende Wand (Beet, Gehege, leerer Bauplatz) wird daneben ein Pfahl in den Boden geschlagen */
// Große Heckenschere: zwei Hälften, die sich im Drehpunkt kreuzen. Die Griffe folgen den Händen, die Klingen zeigen auf das Ziel; da = 0…1 beim Auspacken
const SCH={L:.62,k:.17,g:null,h:[],a:0,b:0};
function schere(ziel,da=1,hoch=0){if(!ziel){if(SCH.g)SCH.g.visible=false;return}
 if(!SCH.g){SCH.g=new THREE.Group();const mt=new THREE.MeshLambertMaterial({vertexColors:true});for(const q of[1,-1]){const P=new PB({skin:false}),L=SCH.L,w=Math.sin(SCH.k),y=q*.012;   // Blick nach +z; Griff hinten nach außen gebogen
   P.add(CYL(.026,.032,L-.2,q*w*(L+.12)/2,y,-(L+.12)/2*Math.cos(SCH.k),PI/2,0,0,8).applyMatrix4(new THREE.Matrix4()),'#8d959c');
   P.add(CYL(.046,.052,.32,q*w*L,y,-L*Math.cos(SCH.k)-.02,PI/2,-q*SCH.k,0,10),'#d2453a');P.add(SPH(.055,q*w*(L+.15),y,-(L+.15)*Math.cos(SCH.k)-.02,1,1,1,9,7),'#a83026');
   P.add(BOX(.09,.03,.3,q*.012,y,.06,0,0,0,.008),'#7d868e');
   const f=new THREE.Shape();f.moveTo(-.012,0);f.lineTo(.085,0);f.quadraticCurveTo(.105,.4,.012,.72);f.lineTo(-.012,.7);f.closePath();const g=new THREE.ExtrudeGeometry(f,{depth:.02,bevelEnabled:false,curveSegments:8});g.rotateX(PI/2);if(q<0){g.scale(-1,1,1);const n=g.index;if(n){for(let i=0;i<n.count;i+=3){const a=n.getX(i);n.setX(i,n.getX(i+2));n.setX(i+2,a)}}else{const p=g.attributes.position.array;for(let i=0;i<p.length;i+=9)for(let j=0;j<3;j++){const a=p[i+j];p[i+j]=p[i+6+j];p[i+6+j]=a}}g.computeVertexNormals()}g.translate(0,y+.008,.1);P.add(g,'#d5dce1',0,{ao:false});
   if(q>0){P.add(CYL(.036,.036,.07,0,0,0,0,0,0,12),'#5d656c');P.add(CYL(.02,.02,.084,0,0,0,0,0,0,10),'#e8c23a')}
   const m=new THREE.Mesh(P.build(),mt);m.castShadow=true;m.raycast=()=>{};SCH.h.push(m);SCH.g.add(m)}WORLD.scene.add(SCH.g)}
 const H=haende(),r=H.r,l=H.l,w=Math.hypot(r[0]-l[0],r[1]-l[1],r[2]-l[2])/2,S=1.3,a=Math.asin(clamp(w/(SCH.L*S),0,.95)),G=SCH.g;_V.set(ziel[0]-H.x,ziel[1]-H.y,ziel[2]-H.z).normalize();if(hoch){_V2.set(Math.sin(H.yaw)*.45,.9,Math.cos(H.yaw)*.45).normalize();_V.lerp(_V2,hoch).normalize()}
 const d=SCH.L*S*Math.cos(a);G.position.set(H.x+_V.x*d,H.y+_V.y*d,H.z+_V.z*d);_V.add(G.position);G.lookAt(_V);G.scale.setScalar(Math.max(.001,S*da));G.visible=true;SCH.a=Math.max(0,a-SCH.k);
 // links in Blickrichtung = +x
 SCH.h[0].rotation.y=-SCH.a;SCH.h[1].rotation.y=SCH.a}
const HM={nageln:1,klopfen:1},HMASS={nageln:[-.32,1.84,1.56],klopfen:[-.525,.78,1.44]};   // Treffpunkt in Metern: seitlich, hoch, nach vorn
let HST=null,HPL=null;
/* Altes Beet: Beide stecken den neuen Rahmen fest, Pflock an Pflock an der Kante entlang (Bastian, 27.12.2026: „Bauanimation“; vorher schlugen sie irgendwo daneben Pflöcke in die Wiese).
   Je Seite: erster Pflock neben der Beetmitte und Blickrichtung. Danach geht es immer ein Stück weiter, die fertigen bleiben stehen (HZ_M.fest) */
const BEET_S=[[-2.29,-.875,PI/2],[2.29,.8,-PI/2],[-1.8,2.29,PI]];let BP=null;
function beetPlatz(o,E){const G=grid(AV.H.m.area),T=HMASS.klopfen,m=E||AV.H.m;for(const[i,[u,v,y]]of BEET_S.entries()){if(E&&BP&&BP.seite===i)continue;const s=Math.sin(y),c=Math.cos(y),w=[o.x+u,o.z+v],x=w[0]-s*T[2]-c*T[0],z=w[1]-c*T[2]+s*T[0];let ok=1;for(let k=0;k<(E?3:4)&&ok;k++){const a=x-c*.55*k,b=z+s*.55*k;if(!inGrid(G,a,b)||G.raw[cellAt(G,a,b)]||E&&E.weg.some(p=>Math.hypot(p[0]-a,p[1]-b)<1.2))ok=0}
  if(ok&&(E||erreicht(m.x,m.z,x,z)))return{x,z,yaw:y,art:'klopfen',sb:.55,w,t:[c,-s],seite:i,beet:1}}return null}
const pflockSteht=(x,z)=>{const n=HZ_M.pfahl0||(HZ_M.pfahl0=(()=>{const mt=new THREE.MeshLambertMaterial({color:'#e2b67c'}),mk=new THREE.MeshLambertMaterial({color:'#a5713f'});return()=>{const n=new THREE.Group();n.add(new THREE.Mesh(new THREE.CylinderGeometry(.085,.075,1.1,9).translate(0,-.55,0),mt),new THREE.Mesh(new THREE.CylinderGeometry(.1,.1,.09,10).translate(0,-.1,0),mk));n.traverse(q=>{q.raycast=()=>{};if(q.isMesh)q.castShadow=true});return n}})()),L=HZ_M.fest||(HZ_M.fest=[]);if(L.some(q=>Math.hypot(q.position.x-x,q.position.z-z)<.1))return;const g=n();g.position.set(x,HMASS.klopfen[1]+NAGEL[3]+gY('hof',x,z),z);WORLD.scene.add(g);L.push(g)},pfloeckeWeg=()=>{for(const g of HZ_M.fest||[]){WORLD.scene.remove(g);g.traverse(q=>q.geometry&&q.geometry.dispose())}HZ_M.fest=[];BP=null};
// Hofschild: Es hat keine Wand zum Nageln. Am linken Ende werden Pflöcke eingeschlagen, von der Seite gesehen
function schildPlatz(o){const G=grid(AV.H.m.area),T=HMASS.klopfen,m=AV.H.m;for(const[u,v,y]of[[-2.45,.75,PI/2],[2.45,.2,-PI/2]]){const s=Math.sin(y),c=Math.cos(y),w=[o.x+u,o.z+v],x=w[0]-s*T[2]-c*T[0],z=w[1]-c*T[2]+s*T[0];if(inGrid(G,x,z)&&!G.raw[cellAt(G,x,z)]&&erreicht(m.x,m.z,x,z))return{x,z,yaw:y,art:'klopfen',sb:.55,w,t:[c,-s]}}return null}
function hammerPlatz(o,E){if(o.id==='hofschild'&&!E){const q=schildPlatz(o);if(q)return HPL={...q,id:o.id}}if(o.id==='beet'){if(!E)pfloeckeWeg();const q=beetPlatz(o,E);if(E)return q;if(q)return BP=HPL={...q,id:o.id}}const m=E||AV.H.m,G=grid(m.area),R=Math.max(o.w||2,o.d||2)/2+1.4,ST=.125,N=Math.ceil(R*2/ST),Y=[.4,.9,1.35,1.72,1.85,1.98,2.3,2.7,1.5,1.6,2.1,1.2],W4=[[0,1],[1,0],[-1,0],[0,-1]];
 const A=W4.map(()=>Y.map(()=>new Float32Array(N).fill(-99))),v=[new THREE.Vector3(),new THREE.Vector3(),new THREE.Vector3()];
 const GE=E&&E.wand?W4.map(()=>new Float32Array(N).fill(-99)):null,TL=WORLD.teile(o.id,!!E),TG=GE?WORLD.teile(o.id).length:1e9;for(let ti=0;ti<TL.length;ti++){const[g,M]=TL[ti],p=g.attributes.position,ix=g.index,n=(ix?ix.count:p.count)/3|0;
  for(let t=0;t<n;t++){for(let i=0;i<3;i++)v[i].fromBufferAttribute(p,ix?ix.getX(t*3+i):t*3+i).applyMatrix4(M);const lo=Math.min(v[0].y,v[1].y,v[2].y),hi=Math.max(v[0].y,v[1].y,v[2].y);if(hi<.4||lo>2.7)continue;
   for(let h=0;h<Y.length;h++){const y=Y[h];if(y<lo||y>hi)continue;const S=[];for(let i=0;i<3;i++){const a=v[i],b=v[(i+1)%3];if((a.y<=y)===(b.y<=y))continue;const k=(y-a.y)/(b.y-a.y);S.push(a.x+(b.x-a.x)*k-o.x,a.z+(b.z-a.z)*k-o.z)}if(S.length<4)continue;
    for(let q=0;q<4;q++){const[nx,nz]=W4[q];let u0=S[0]*nz-S[1]*nx,e0=S[0]*nx+S[1]*nz,u1=S[2]*nz-S[3]*nx,e1=S[2]*nx+S[3]*nz;if(u0>u1)[u0,e0,u1,e1]=[u1,e1,u0,e0];const D=ti>=TG?GE[q]:A[q][h];
     for(let i=Math.max(0,Math.floor((u0+R)/ST));i<=Math.min(N-1,Math.floor((u1+R)/ST));i++){const u=Math.max(u0,Math.min(u1,i*ST-R+ST/2)),e=u1-u0<1e-5?Math.max(e0,e1):e0+(e1-e0)*(u-u0)/(u1-u0);if(e>D[i])D[i]=e}}}}}
 const T=HMASS.nageln,frei=(x,z)=>inGrid(G,x,z)&&!G.raw[cellAt(G,x,z)]&&(!E||E.frei(x,z)),L=[];
 // erst streng (glatte Wand bis unten, kein Fenster), dann großzügiger (Fachwerk, ein Nagel, zuletzt ein einzelner Pfosten). Nie hinter dem Gebäude, dort sähe man die Figur nicht
 for(let gut=3;gut>=0&&(!L.length||E&&E.alle);gut--)for(let q=0;q<3;q++){const[nx,nz]=W4[q],D=A[q],zwei=gut>1,eng=[.16,.12,.07,.045][gut],k0=[0,-1,-3,-3][gut],k1=[0,2,7,7][gut];for(let i=10;i<N-10;i++){const e=D[4][i];if(e<.3)continue;let ok=1;
   for(let k=k0;k<=k1&&ok;k++)for(const h of zwei?[2,3,4,5,8,9,10,11]:gut?[3,4,5,8,9,10]:[3,4,5])if(Math.abs(D[h][i+k]-e)>eng){ok=0;break}if(!ok){continue}
   for(let k=-6;k<=(zwei?9:6)&&ok;k++){for(const h of[0,1,2])if(D[h][i+k]>e+.85)ok=0;for(const h of[6,7])if(D[h][i+k]>e+.3)ok=0}if(!ok){continue}
   /* echte Wand gesucht: davor steht kein Gerüst und keine Leiter */if(GE)for(let k=-4;k<=10&&ok;k++)if(GE[q][i+k]>e-.1)ok=0;if(!ok)continue;
   // u zeigt von außen gesehen nach links, für die Figur vor der Wand also nach rechts (dort ist der Hammer)
   const u=i*ST-R+ST/2,uf=u+T[0],P=(a,f)=>[o.x+nx*(e+f)+nz*a,o.z+nz*(e+f)-nx*a],[x,z]=P(uf,T[2]);
   if(!frei(x,z)||!frei(...P(uf-.25,T[2]))||!frei(...P(uf+(zwei?.8:.25),T[2]))){continue}
   L.push({s:(E&&E.alle?(3-gut)*.4:0)+(!E&&beimGast(x,z)?6:0)+Math.hypot(x-m.x,z-m.z)*.12+(E&&E.alle?[0,.5,.5]:[.5,0,0])[q]+Math.abs(e-Math.max(...D[4]))*.5,gut,x,z,yaw:Math.atan2(-nx,-nz),art:'nageln',sb:zwei?.55:0,w:[...P(u,0)],t:[-nz,nx]})}}
 L.sort((a,b)=>a.s-b.s);if(E&&E.alle)return L.filter(q=>!E.weg.some(p=>Math.hypot(p[0]-q.x,p[1]-q.z)<1.5));if(E)return L.find(q=>!E.weg.some(p=>Math.hypot(p[0]-q.x,p[1]-q.z)<1.9))||null;for(let i=0,n=0;i<L.length&&n<8;i+=Math.max(1,L.length>>3),n++)if(erreicht(m.x,m.z,L[i].x,L[i].z))return HPL={...L[i],id:o.id};
 const P=arbeitsPlatz(o.x,o.z,Math.max(o.w||2,o.d||2)/2+.9);if(!P)return HPL=null;return HPL={...pfahlBei(P.x,P.z,o),id:o.id,sprung:P.sprung}}
// Pfahl im Boden vor der Figur: seitlich drehen, bis vor ihr Platz ist
function pfahlBei(x,z,o){const G=grid(AV.H.m.area),T=HMASS.klopfen,b=o?Math.atan2(o.x-x,o.z-z):AV.H.m.yaw;let best=null,bs=1e9;for(let i=0;i<24;i++){const y=i/24*TAU,s=Math.sin(y),c=Math.cos(y),q=[x+s*T[2]+c*T[0],z+c*T[2]-s*T[0]];let zu=0;for(const r of[0,.3])for(const a of[0,2,4])if(!inGrid(G,q[0]+Math.sin(a)*r,q[1]+Math.cos(a)*r)||G.raw[cellAt(G,q[0]+Math.sin(a)*r,q[1]+Math.cos(a)*r)])zu++;
  for(const a of[0,2,4]){const u=q[0]-c*.55+Math.sin(a)*.25,v=q[1]+s*.55+Math.cos(a)*.25;if(!inGrid(G,u,v)||G.raw[cellAt(G,u,v)])zu+=.4}
  const w=zu*3+Math.abs(Math.atan2(Math.sin(y-b),Math.cos(y-b)))+(1-c)*.3;if(w<bs){bs=w;best={x,z,yaw:y,art:'klopfen',sb:.55,w:q,t:[c,-s]}}}return best}
// Zum Arbeitsbeginn: der gemerkte Platz, sonst (Figur steht woanders) ein Pfahl genau hier
let HLETZT=null;
function hammerStelle(){const m=AV.H.m;hammerWeg();if(BP&&!HPL){const k=.55*2*(BP.runde=(BP.runde||0)+1),q={...BP,x:BP.x-BP.t[0]*k,z:BP.z-BP.t[1]*k,w:[BP.w[0]-BP.t[0]*k,BP.w[1]-BP.t[1]*k]};if(Math.hypot(q.x-m.x,q.z-m.z)<1.3&&BP.runde<3)HPL=q;else BP.runde--}HST=HPL&&Math.hypot(HPL.x-m.x,HPL.z-m.z)<1.3?HPL:pfahlBei(m.x,m.z,null);HPL=null;HST={...HST,von:[m.x,m.z],n:0};HLETZT=HST;
 if(!HZ_M.g){const g=HZ_M.g=new THREE.Group(),mt=new THREE.MeshLambertMaterial({color:'#e2b67c'}),mk=new THREE.MeshLambertMaterial({color:'#a5713f'});HZ_M.nagel=[0,1,2].map(()=>{const n=new THREE.Group(),a=new THREE.Mesh(new THREE.CylinderGeometry(.045,.035,.32,9).rotateX(PI/2).translate(0,0,-.16),mt),b=new THREE.Mesh(new THREE.CylinderGeometry(.062,.056,.035,9).rotateX(PI/2).translate(0,0,-.0175),mk);n.add(a,b);g.add(n);return n});
  HZ_M.pfahl=[0,1,2].map(()=>{const n=new THREE.Group(),a=new THREE.Mesh(new THREE.CylinderGeometry(.085,.075,1.1,9).translate(0,-.55,0),mt),b=new THREE.Mesh(new THREE.CylinderGeometry(.1,.1,.09,10).translate(0,-.1,0),mk);n.add(a,b);g.add(n);return n});g.traverse(x=>{x.raycast=()=>{};if(x.isMesh)x.castShadow=true});WORLD.scene.add(g)}
 HZ_M.g.visible=true;for(const n of[...HZ_M.nagel,...HZ_M.pfahl])n.visible=false;return HST}
const HZ_M={g:null,nagel:[],pfahl:[]};
function hammerWeg(){if(HST&&HST.beet&&HST.zu)for(let i=0;i<HST.zu;i++)pflockSteht(HST.w[0]-HST.t[0]*HST.sb*i,HST.w[1]-HST.t[1]*HST.sb*i);HST=null;if(HZ_M.g)HZ_M.g.visible=false}
// Nagel oder Pfahl sinkt mit jedem Schlag; nach drei Schlägen einen Schritt zur Seite zum nächsten
function hammerLauf(H,dt){if(!HST)return;const m=H.m,t=H.actT,n=Math.floor(t/ZIM.T),c=t-n*ZIM.T,W=HST.art==='nageln',SB=HST.sb,off=n*SB+(n<1?sst(1.5,1.8,c)*SB:0),an=sst(0,.25,AV.animT),lz=n<2?off:SB;H.festNagel=!SB&&n>0;
 const zx=HST.x+HST.t[0]*-lz,zz=HST.z+HST.t[1]*-lz;m.x=lerp(HST.von[0],zx,an);m.z=lerp(HST.von[1],zz,an);if(SB&&n<1&&c>1.5&&c<1.8)m.v=1.1;
 const L=W?HZ_M.nagel:HZ_M.pfahl,gy=W?gY(m.area,HST.x,HST.z):0;for(let i=0;i<L.length;i++){const g=L[i];g.visible=i<=n&&i<2&&(SB||!i);if(!g.visible)continue;const r=i<n&&SB?NAGEL[3]:!SB&&n?NAGEL[3]:nagelSitz(c),px=HST.w[0]-HST.t[0]*SB*i,pz=HST.w[1]-HST.t[1]*SB*i,s=Math.sin(HST.yaw),k=Math.cos(HST.yaw),da=i===n&&i>0?sst(0,.2,c):1;
  if(W)g.position.set(px-s*r,HMASS.nageln[1]+gy,pz-k*r);else g.position.set(px,HMASS.klopfen[1]+gY(m.area,px,pz)+r,pz);g.rotation.y=W?HST.yaw+PI:0;g.scale.setScalar(Math.max(.001,da))}}
// Holzhammer trifft: Klopfen und ein paar Späne am Nagel
function hammerSchlag(i=1){if(!HST)return;if(i%3===2)HST.zu=Math.floor(i/3)+1;const n=Math.floor(i/3),leise=i%3===0,W=HST.art==='nageln',x=HST.w[0]-HST.t[0]*HST.sb*n,z=HST.w[1]-HST.t[1]*HST.sb*n;if(typeof LIFE!=='undefined')LIFE.play(leise?'tipp':'klopf');if(!leise)CHARS.staub(x-Math.sin(HST.yaw)*.12,z-Math.cos(HST.yaw)*.12,.12,5,'saege',W?HMASS.nageln[1]-.05:HMASS.klopfen[1])}
// Nach dem Hämmern ein paar Schritte zurück, damit das Gerüst nicht um die Figur herum entsteht; danach schaut sie auf den Bau
function hammerZurueck(){const m=AV.H.m,G=grid(m.area),b=m.yaw,s=Math.sin(b),c=Math.cos(b);for(const w of[0,.5,-.5,.9,-.9])for(const d of[2.3,1.8]){const a=b+PI+w,x=m.x+Math.sin(a)*d,z=m.z+Math.cos(a)*d;if(lineCost(G,m.x,m.z,x,z,true)<0)continue;
  return new Promise(res=>{if(AV.res){const r=AV.res;AV.res=null;r(false)}moverLine(m,x,z);AV.res=ok=>{if(ok)m.tyaw=b;res(ok)}})}return Promise.resolve(false)}
async function avatarTravel(to){if(!ready)return false;const m=AV.H.m;if(m.area===to)return true;
 const tr=LAYOUT.travel.find(t=>t.from===m.area&&t.to===to);if(tr)await avatarGo(m.area,tr.at[0],tr.at[1]);
 CORE.emit('travel',{to});await new Promise(r=>setTimeout(r,800));
 const ar=tr?tr.arrive:(LAYOUT.areas[to].spawn||LAYOUT.areas[to].cam);place(to,ar[0],ar[1]);
 try{WORLD.showArea&&WORLD.showArea(to,ar[0],ar[1])}catch(e){console.error(e)}return true}
// Schlafen ('sleep'): in den Kotten gehen, verschwinden, morgens herauskommen und sich strecken
/* Durch die Haustür (Bastian, 27.12.2026): hin zur Tür, sie schwingt auf, hinein ins Dunkle, Tür zu. Erst dann wird es Nacht. Morgens geht sie wieder auf.
   hinein(fertig) spielt das Hineingehen und ruft danach fertig. Ohne fertigen Kotten (oder während er ausgebaut wird) gleich fertig */
function hinein(fertig){const m=AV.H&&AV.H.m,T=ready&&!SL.mode&&m.area==='hof'&&WORLD.area==='hof'&&!WORLD.filmt()?WORLD.hausTuer(0):null;if(!T){fertig();return}
 m.moving=false;setProps(AV.H,null);Object.assign(SL,{mode:'rein',t:0,T,x0:m.x,z0:m.z,fertig,h0:AV.H.gy||0,to:0});const st=()=>{if(SL.fertig){const f=SL.fertig;SL.fertig=null;SL.mode='drin';SL.t=TUER.aus;AV.H.grp.visible=false;f()}};setTimeout(st,6000)}
const tuerGang=(H,A,B,u,dt)=>{const m=H.m,x=mix(A[0],B[0],u),z=mix(A[1],B[1],u),v=Math.hypot(x-m.x,z-m.z)/Math.max(dt,.001);m.x=x;m.z=z;m.v=Math.min(2,v)};
/* Bastian, 27.12.2026: „Ich finde die sieht immernoch komisch aus, die Figur wird so klein und steht dann halb in der tür“. Sie ist größer als die Tür,
   deshalb geht sie nicht mehr sichtbar hindurch: Tür auf, eine Stufe hoch, dabei wird es Nacht. Morgens steht sie schon draußen vor der offenen Tür, die Tür fällt zu, sie streckt sich */
/* Bastian, 28.12.2026: „Als ich nachts ins Haus gegangen bin wurde die Tür zwar geöffnet, war aber trotzdem noch kurz zu“. Die Figur stand genau davor und verdeckte alles, dann wurde es schon Nacht.
   Jetzt geht sie erst einen Schritt zur Seite, die Tür schwingt ganz auf, drinnen brennt Licht, und erst dann geht sie hinein */
const TUER={nacht:2.3,aus:.75},tq=(t,a,b)=>{const u=Math.min(1,Math.max(0,(t-a)/(b-a)));return u*u*(3-2*u)};
function tuerWeg(t,dt){const H=AV.H,m=H.m,T=SL.T,k=.62;WORLD.hausTuer(tq(t,.55,1.15));if(t>=.55&&SL.to<1){SL.to=1;LIFE.play('tuer')}const S=T.seite;if(t<.6)tuerGang(H,[SL.x0,SL.z0],S,tq(t,0,.6),dt);else if(t<2.0)tuerGang(H,S,T.vor,tq(t,1.45,2.0),dt);else tuerGang(H,T.vor,[mix(T.vor[0],T.drin[0],k),mix(T.vor[1],T.drin[1],k)],tq(t,2.0,2.8),dt);
 H.gy=SL.h0+.2*Math.min(1,Math.max(0,(Math.hypot(m.x-T.vor[0],m.z-T.vor[1])-.15)/.3));m.tyaw=t<.35&&Math.hypot(S[0]-SL.x0,S[1]-SL.z0)>.5?Math.atan2(S[0]-SL.x0,S[1]-SL.z0):t<1.75?Math.atan2(T.drin[0]-m.x,T.drin[1]-m.z):T.yaw+Math.PI}
function updTuer(dt){const H=AV.H,m=H.m,T=SL.T,t=SL.t;
 if(SL.mode==='rein'){tuerWeg(t,dt);if(t>TUER.nacht){SL.mode='drin';SL.t=0;const f=SL.fertig;SL.fertig=null;if(f)f()}}
 else if(SL.mode==='raus'){WORLD.hausTuer(1-tq(t,.55,1.15));if(t>=1.05&&SL.to<4){SL.to=4;LIFE.play('tuerzu')}H.grp.visible=true;H.gy=SL.h0;m.x=T.davor[0];m.z=T.davor[1];m.yaw=m.tyaw=T.yaw;m.v=0;if(t>1.3){WORLD.hausTuer(null);SL.mode='stretch';SL.t=0}}
 else if(SL.mode==='drin'){if(t<TUER.aus)tuerWeg(t+TUER.nacht,dt);else H.grp.visible=false;if(t>8){SL.mode='raus';SL.t=0;SL.to=2}}}   // falls keine Nacht kam: wieder heraus
const mix=(a,b,t)=>a+(b-a)*t;
const SL={mode:null,t:0,x0:0,z0:0,dx:0,dz:-1};
/* Um 2 Uhr nachts fallen der Figur die Augen zu (game.js, umkippen): gähnen, hinsetzen, zur Seite sinken, dann wird es dunkel. Morgens kommt sie am Kotten aus der Tür */
const KIPP=5.2;
function umkippen(fertig){if(!ready||SL.mode){fertig();return}const H=AV.H,m=H.m;avatarStop();m.moving=false;m.v=0;setProps(H,null);const c=WORLD.camera&&WORLD.camera.position;if(c)m.tyaw=Math.atan2(c.x-m.x,c.z-m.z)+.5;
 Object.assign(SL,{mode:'kipp',t:0,T:null,x0:m.x,z0:m.z,fertig,to:0});setTimeout(()=>{if(SL.mode==='kipp'&&SL.fertig){const f=SL.fertig;SL.fertig=null;f()}},KIPP*1000+2500)}
function kippHeim(){const H=AV.H,m=H.m,o=objById('haus'),s=LAYOUT.areas.hof.spawn;if(m.area!=='hof'||WORLD.area!=='hof'){place('hof',s[0],s[1]);try{WORLD.showArea('hof',s[0],s[1])}catch(e){console.error(e)}}
 const T=WORLD.hausTuer(0);if(T){SL.T=T;SL.x0=T.davor[0];SL.z0=T.davor[1];m.x=SL.x0;m.z=SL.z0;SL.h0=gY('hof',m.x,m.z);SL.mode='zz';SL.t=TUER.aus}else{const x=o?o.x:s[0],z=o?o.z+(o.d||4)/2+1.2:s[1];m.x=SL.x0=x;m.z=SL.z0=z;SL.T=null;SL.dx=0;SL.dz=-1;SL.mode='zz';SL.t=0}H.grp.visible=false}
function startSleep(){if(SL.mode==='kipp'){kippHeim();return}if(SL.mode==='drin'){SL.mode='zz';SL.t=0;return}if(!ready||SL.mode)return;SL.T=null;const H=AV.H,m=H.m,o=objById('haus');m.moving=false;let dx=0,dz=-1;
 if(o&&o.area===m.area){dx=o.x-m.x;dz=o.z-m.z;const d=Math.hypot(dx,dz)||1;dx/=d;dz/=d}SL.mode='in';SL.t=0;SL.x0=m.x;SL.z0=m.z;SL.dx=dx;SL.dz=dz;m.tyaw=Math.atan2(dx,dz);setProps(H,null)}
function wake(){if(!SL.mode)return;const H=AV.H;SL.mode=null;SL.fertig=null;WORLD.hausTuer(null);if(SL.T)H.gy=SL.h0;H.grp.visible=true;H.grp.scale.setScalar(H.s);H.m.x=SL.x0;H.m.z=SL.z0;H.m.v=0}
function updSleep(dt){const H=AV.H,m=H.m;SL.t+=dt;if(SL.mode==='rein'||SL.mode==='raus'||SL.mode==='drin'){updTuer(dt);return}
 if(SL.mode==='kipp'){if(SL.t>1.5)H.blink=.1;if(SL.t>3.9)zzz(m.x+Math.cos(m.yaw)*.75,H.gy+.62,m.z-Math.sin(m.yaw)*.75,2,.3);if(SL.t>KIPP&&SL.fertig){const f=SL.fertig;SL.fertig=null;f()}return}
 if(SL.mode==='in'||SL.mode==='out'){const k=Math.min(1,SL.t/.9),u=SL.mode==='in'?k:1-k;m.x=SL.x0+SL.dx*1.4*u;m.z=SL.z0+SL.dz*1.4*u;m.v=1.6;H.grp.scale.setScalar(H.s*(1-.3*u));
  if(k>=1){if(SL.mode==='in'){SL.mode='zz';H.grp.visible=false}else{SL.mode='stretch';m.v=0}SL.t=0}}
 else if(SL.mode==='zz'){if(SL.T){if(SL.t<TUER.aus)tuerWeg(SL.t+TUER.nacht,dt);else H.grp.visible=false;if(SL.t>2.6){SL.mode='raus';SL.t=0;SL.to=2}}else if(SL.t>2.6){SL.mode='out';SL.t=0;H.grp.visible=true;m.yaw=m.tyaw=Math.atan2(-SL.dx,-SL.dz)}}
 else if(SL.t>2.5)SL.mode=null}
function updAvatar(dt){const H=AV.H,m=H.m;
 if(SL.mode){updSleep(dt);m.yaw=dampA(m.yaw,m.tyaw,9,dt);H.act=SL.mode==='stretch'?'strecken':SL.mode==='kipp'?'kippen':null;if(SL.mode!=='zz'&&SL.mode!=='drin'||SL.T&&SL.t<TUER.aus){poseHuman(H,dt);blob(m.x,m.z,.95*H.s,.8*H.s,m.yaw,H.gy)}return}
 if(AV.mit){if(!m.moving||m.area!==WORLD.area||!WORLD.mitgehen(m.x+Math.sin(m.tyaw)*m.v*.3,m.z+Math.cos(m.tyaw)*m.v*.3,AV.mit===1))AV.mit=0;else AV.mit=2}
 if(moverStep(m,dt)&&AV.res){const r=AV.res;AV.res=null;r(true)}sidestep(m,dt);TUN.schritt(m,dt);
 if(HM[AV.anim])hammerLauf(H,dt);else if(HST)hammerWeg();
 if(AV.gang){const g=AV.gang;if(!AV.anim||m.moving)AV.gang=null;else{g.t+=dt;const u=Math.min(1,g.t/g.sek),v=u*u*(3-2*u)*.35+u*.65;m.x=g.von[0]+(g.nach[0]-g.von[0])*v;m.z=g.von[1]+(g.nach[1]-g.von[1])*v;AV.faceYaw=g.yaw}}
 if(AV.anim){AV.animT+=dt;AV.ringT=(AV.ringT||0)+dt;AV.gap=0;if(AV.faceYaw!=null)m.tyaw=AV.faceYaw;
  if(AV.mehr&&HM[AV.anim]){while(H.actT>=zimHieb(AV.hz)){const i=AV.hz++;AV.mehr.hieb&&AV.mehr.hieb(i)}}
  else if(AV.mehr&&TAKT[AV.anim]){const T=TAKT[AV.anim],M=AV.mehr,u=H.actT*T[0];while(u>AV.hz+T[1]){AV.hz++;M.hieb&&M.hieb(AV.hz)}}
  if(AV.animT>=AV.animDur){const r=AV.doRes;AV.doRes=null;AV.anim=null;r&&r(true)}}
 else{AV.gap=(AV.gap||0)+dt;if(AV.gap>.45||HM[AV.lastAnim])setProps(H,null)}
 H.act=AV.anim||(AV.gap<.45&&!HM[AV.lastAnim]&&AV.lastAnim!=='tun'&&AV.lastAnim!=='szene'&&AV.lastAnim!=='holz'?AV.lastAnim:GS.an&&GS.wer==='du'?'plaudern':HAGEL.an()&&!m.moving?'schutz':null);
 if(GS.an&&!AV.anim&&!m.moving){const zi=GS.wer==='zimmerer'?0:GS.wer==='geselle'?1:-1,N=zi>=0&&ZL.L[zi]&&ZL.L[zi].da?ZL.L[zi]:GS.L.find(q=>q.id===GS.wer)||GS.L[GS.L.length-1]||Object.values(FREMD)[0];if(N){m.tyaw=zugewandt(m,N.H.m.x,N.H.m.z);H.lookAt=0}else H.lookAt=null;GS.war=1}else if(GS.war){GS.war=0;H.lookAt=null}
 if(!m.moving&&!H.act){AV.idleT+=dt}else AV.idleT=0;
 m.yaw=dampA(m.yaw,m.tyaw,m.moving?11:7,dt);
 if(Math.hypot(m.x-AV.tlx,m.z-AV.tlz)>.3*CFG.scale&&!TUN.innen(m))trailPush(m.x,m.z);
 poseHuman(H,dt);TUN.nach(H,dt);if(AV.anim==='pfluecken')OBSTE.nach(H);ERNTE.nach(H,dt);HOLZ.nach(H,dt);KIESEL.nach(H);
 if(H.propS.flitsche>.01){const b=H.B.flitsche;H.grp.updateMatrixWorld(true);_V.setFromMatrixPosition(b.matrixWorld);const L=FLL*H.s,y=Math.max(.02,_V.y-H.gy-.02),f=Math.sqrt(Math.max(.04,L*L-y*y)),a=m.yaw+.24+.22*Math.sin(H.actT*TAKT.wischen[0]*PI);
  _V.set(Math.cos(a),0,-Math.sin(a));_V2.set(-Math.sin(a)*f,y,-Math.cos(a)*f).normalize();_M.makeBasis(_V,_V2,_V3.crossVectors(_V,_V2));b.parent.getWorldQuaternion(_Q).invert();b.quaternion.setFromRotationMatrix(_M).premultiply(_Q)}
 // Angel: Schnur von der Rutenspitze zur Pose
 if(H.propS.line>.01){const B=H.B;H.grp.updateMatrixWorld(true);_MI.copy(H.mesh.matrixWorld).invert();_V.setFromMatrixPosition(B.rodTip.matrixWorld).applyMatrix4(_MI);
  const sc=H.s,wy=(CFG.waterY-H.gy)/sc,bz=CFG.bobDist/sc,u=(AV.ringT||0)%3.4,bob=.02*Math.sin(clk*2.3)-(u>3.05?.07:0);B.bobber.position.set(0,wy+bob,bz);B.ripple.position.set(0,wy,bz);
  const rp=.6+.6*((clk*.8)%1);B.ripple.scale.set(rp*H.propS.ripple,H.propS.ripple,rp*H.propS.ripple);
  _V2.set(0,wy+bob+.1,bz).sub(_V);const L=_V2.length();B.line.position.copy(_V);B.line.quaternion.setFromUnitVectors(_Y,_V2.divideScalar(L||1));B.line.scale.set(H.propS.line,L,H.propS.line)}
 if(!WORLD.filmt())blob(m.x,m.z,.95*H.s,.8*H.s,m.yaw,H.gy)}   // im Film ist sie unsichtbar, ihr Schatten auch

/* ---------- HUND ---------- */
const DOG={H:null,weg:true,rig:null,hit:null,fern:0,dreh:0,trick:0,akt:null,at:0,ad:0,na:5,state:'idle',st:0,ti:0,sniffT:6,sx:0,sz:0,g:1};
// Herzen beim Streicheln, Erde beim Buddeln
const FXH={h:null,e:null,L:[]};
function fxKit(){if(!FXH.h){const mk=(f)=>{const c=document.createElement('canvas');c.width=c.height=64;f(c.getContext('2d'));const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const m=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false}),24);m.frustumCulled=false;m.renderOrder=34;m.raycast=()=>{};m.count=0;WORLD.scene.add(m);return m};
  FXH.h=mk(g=>{g.beginPath();g.moveTo(32,56);g.bezierCurveTo(-6,30,8,6,24,10);g.quadraticCurveTo(30,12,32,20);g.quadraticCurveTo(34,12,40,10);g.bezierCurveTo(56,6,70,30,32,56);g.fillStyle='#ee4a62';g.fill();g.lineWidth=4;g.strokeStyle='#fff';g.stroke()});
  FXH.e=mk(g=>{g.beginPath();g.ellipse(32,32,24,19,.4,0,TAU);g.fillStyle='#7a5230';g.fill();g.beginPath();g.ellipse(26,26,9,6,.4,0,TAU);g.fillStyle='#96693f';g.fill()})}
}
// Herzen an einer beliebigen Stelle (Überraschungen im Wald)
function herzen(x,y,z,n=7){fxKit();for(let i=0;i<n&&FXH.L.length<40;i++)FXH.L.push({h:1,x:x+rr(-.45,.45),y:y+rr(-.1,.1),z:z+rr(-.2,.2),vx:rr(-.2,.2),vy:rr(.55,.95),vz:0,t:-i*.13,d:1.6,s:rr(.24,.38)})}
function fxHund(art,n){fxKit();
 const m=DOG.H.m,g=CFG.scale*DOG.g,y=DOG.H.grp.position.y,fx=Math.sin(m.yaw),fz=Math.cos(m.yaw);for(let i=0;i<n&&FXH.L.length<40;i++)FXH.L.push(art==='h'?{h:1,x:m.x+fx*.35*g+rr(-.3,.3)*g,y:y+.72*g,z:m.z+fz*.35*g+rr(-.2,.2)*g,vx:rr(-.15,.15),vy:rr(.55,.95),vz:0,t:-i*.13,d:1.5,s:rr(.2,.32)*g}:{x:m.x+fx*.1*g,y:y+.08*g,z:m.z+fz*.1*g,vx:-fx*rr(1,2)+rr(-.5,.5),vy:rr(1.6,2.8),vz:-fz*rr(1,2)+rr(-.5,.5),t:0,d:.75,s:rr(.06,.13)*g})}
function fxLauf(dt){if(!FXH.h)return;let a=0,b=0;const L=FXH.L,q=WORLD.camera.quaternion;for(let i=L.length-1;i>=0;i--){const p=L[i];p.t+=dt;if(p.t<0)continue;if(p.t>p.d){L.splice(i,1);continue}const k=p.t/p.d;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;if(!p.h)p.vy-=7*dt;const s=p.s*(p.h?Math.min(1,k*6)*(1-sst(.7,1,k)):1-sst(.7,1,k));_M.compose(_P.set(p.x+(p.h?.08*Math.sin(p.t*5+i):0),p.y,p.z),q,_S.set(s,s,s));if(p.h){if(a<24)FXH.h.setMatrixAt(a++,_M)}else if(b<24)FXH.e.setMatrixAt(b++,_M)}
 for(const[m,n]of[[FXH.h,a],[FXH.e,b]]){m.count=n;m.visible=n>0;m.instanceMatrix.needsUpdate=true}}
// Nachts in die Hundehütte: hinlaufen, hineingehen, umdrehen, mit dem Kopf in der Tür schlafen. Morgens herauskommen, strecken, gähnen, begrüßen.
// In der Ruine und auf der Baustelle rollt er sich davor zusammen.
const NA={m:null,t:0,min:0,wach:0,heim:false,wo:''};
const bettPlatz=s=>{const[x,z,r]=WORLD.huetteOrt;return[x+Math.sin(r)*s,z+Math.cos(r)*s,r]};
function nachtHund(dt){const n=WORLD.huette?WORLD.huette():0,m=DOG.H.m,A=AV.H.m;NA.wach-=dt;
 if(!NA.m){if(!n||NA.wach>0||!NA.heim&&A.area!=='hof'||m.area!=='hof')return false;const h=CORE.time().h,ha=HAGEL.an()&&n===3;if(!ha&&h>=6&&h<21)return false;let q=ha;try{q=(GAME.queue||[]).some(j=>j.kind==='schlafen')}catch(e){}
  if(!q&&!NA.heim&&!((h>=22||h<5)&&AV.idleT>7&&!AV.anim))return false;NA.m='hin';NA.t=0;DOG.akt=null;const p=bettPlatz(2.35);moverGo(m,p[0],p[1],false)}
 if(!n){NA.m=null;DOG.state='back';return false}
 NA.t+=dt;const R=DOG.rig,g=CFG.scale*DOG.g,fertig=n===3,e={v:0,art:'steh',freude:.35};let s=null,y=0;
 if(NA.m==='hin'){m.vmax=NA.wo==='frei'?4.6:2.7;const x=m.x,z=m.z;moverStep(m,dt);e.v=Math.hypot(m.x-x,m.z-z)/dt/g;m.yaw=dampA(m.yaw,m.tyaw,8,dt);if(!m.moving||NA.t>16){NA.m=fertig?'rein':'drin';NA.t=0;NA.x=m.x;NA.z=m.z;if(!fertig){const p=bettPlatz(2.1);NA.x=p[0];NA.z=p[1]}}}
 if(NA.m==='rein'){const k=clamp(NA.t/1.5,0,1),a=bettPlatz(2.2),b=bettPlatz(.1),u=clamp(NA.t/.35,0,1);m.x=lerp(lerp(NA.x,a[0],u),b[0],k*k*(3-2*k));m.z=lerp(lerp(NA.z,a[1],u),b[1],k*k*(3-2*k));m.tyaw=a[2]+PI;m.yaw=dampA(m.yaw,m.tyaw,12,dt);e.v=k<1?1.1:0;s=lerp(2.2,.1,k);
  if(NA.t>1.5){e.dreh=4;m.yaw=m.tyaw=a[2]+PI*(1-sst(1.5,2.4,NA.t))}if(NA.t>2.5){NA.m='drin';NA.t=0}}
 else if(NA.m==='drin'){const k=fertig?sst(0,1.2,NA.t):sst(0,.6,NA.t),p=bettPlatz(fertig?lerp(.1,DOG.tief||.62,k):2.1);m.x=fertig?p[0]:lerp(m.x,p[0],k);m.z=fertig?p[1]:lerp(m.z,p[1],k);if(!fertig)m.tyaw=p[2]+.55;else m.tyaw=p[2];m.yaw=dampA(m.yaw,m.tyaw,fertig?20:4,dt);s=fertig?.5:null;e.v=k<.9&&fertig?.5:0;e.art=k<.9?'steh':fertig?(HAGEL.an()?'lieg':'schlaf'):'roll';m.v=0;
  const h=CORE.time().h;if(NA.t>2.5&&!NA.kurz&&!HAGEL.an()){const w=fertig?.62:.4;zzz(m.x+Math.sin(m.yaw)*w*g,DOG.H.grp.position.y+.42*g,m.z+Math.cos(m.yaw)*w*g,3,.2*g)}
  if(NA.t>(NA.min||2)&&!HAGEL.an()&&(h>=6&&h<21||NA.wecken)){NA.m='raus';NA.t=0;NA.wecken=false;NA.x=m.x;NA.z=m.z}}
 else if(NA.m==='raus'){const a=bettPlatz(2.5),d=fertig?1.7:.6,k=clamp((NA.t-.5)/d,0,1);if(fertig){m.x=lerp(NA.x,a[0],k);m.z=lerp(NA.z,a[1],k);s=lerp(DOG.tief||.62,2.5,k)}e.v=k>0&&k<1&&fertig?.9:0;m.tyaw=a[2];const u=NA.t-.5-d;if(u>0){const g1=4.2,g2=2;if(u<g1){e.akt='strecken';e.u=u;e.d=g1}else if(u<g1+g2){e.akt='gaehnen';e.u=u-g1;e.d=g2}else{NA.m=null;NA.min=0;DOG.state='back';DOG.fern=1;DOG.st=0;trailReset()}}}
 if(s!=null)y=fertig?.14*(1-sst(1.35,1.75,s)):0;DOG.v=e.v;R.schritt(dt,e);const G=DOG.H.grp,gy=gY(m.area,m.x,m.z);G.visible=m.area===(WORLD.area||'hof');G.position.set(m.x,gy+y,m.z);G.rotation.y=m.yaw;if(!(fertig&&s!=null&&s<1.4))blob(m.x,m.z,.5*g,.85*g,m.yaw,gy);return true}
// Der Spieler geht schlafen: Der Hund liegt dann auf jeden Fall schon im Bett
function hundBett(){if(!DOG.rig||DOG.weg||!WORLD.huette||!WORLD.huette()||AV.H.m.area!=='hof')return;const n=WORLD.huette(),m=DOG.H.m,p=bettPlatz(n===3?DOG.tief||.62:2.1);if(NA.m!=='drin'){m.area='hof';m.x=p[0];m.z=p[1];m.yaw=m.tyaw=p[2];m.moving=false;DOG.akt=null;NA.m='drin'}NA.t=2.5;NA.min=7;NA.wach=0}
// Antippen: streicheln, dann zeigt er etwas
const TRICKS=['freuen','pfote','waelzen','kopfschief','spielen','bellen'];
function hundStreicheln(){if(!DOG.rig||DOG.weg)return null;fxHund('h',NA.m==='drin'?3:6);if(NA.m)return NA.m==='drin'?'schlaeft':'geht';if(AV.H.m.moving||DOG.state==='follow')return'laeuft';const a=TRICKS[DOG.trick++%TRICKS.length];DOG.state=a==='pfote'?'sit':'idle';DOG.st=0;hundAkt(a);return a}
const AD={schuetteln:1.3,spielen:3.2,schwanz:2.8,strecken:4.2,gaehnen:2,bellen:1.6,waelzen:4.6,buddeln:3.4,kopfschief:2.2,kratzen:3,pfote:3,freuen:2.1};
function hundAkt(a){DOG.akt=a;DOG.at=0;DOG.ad=AD[a];DOG.seite=Math.random()<.5?-1:1}
function poseHund(dt,yaw0){const m=DOG.H.m,A=AV.H.m,R=DOG.rig,g=CFG.scale*DOG.g,st=DOG.state,ruhig=(st==='idle'||st==='sit'||st==='lie')&&m.v<.2;
 if(!ruhig)DOG.akt=null;else if(DOG.akt){DOG.at+=dt;if(DOG.at>DOG.ad){DOG.akt=null;DOG.na=rr(3.5,9);m.tyaw=m.yaw;DOG.st=Math.min(DOG.st,1.5)}}
 else if(DOG.fern>0&&st==='idle'){DOG.fern=0;hundAkt('freuen')}
 else if((DOG.na-=dt)<0){const L=st==='sit'?['kratzen','pfote','kopfschief','gaehnen','bellen','kratzen']:st==='lie'?['gaehnen','kopfschief']:['schuetteln','spielen','schwanz','strecken','gaehnen','bellen','waelzen','buddeln','kopfschief'];let a;do a=L[Math.random()*L.length|0];while(a===DOG.letzt&&L.length>2);DOG.letzt=a;hundAkt(a)}
 const a=DOG.akt,E=a?huell(DOG.at,DOG.ad,.35):0;if(a==='schwanz'){m.yaw+=6.2*E*dt*DOG.seite;m.tyaw=m.yaw}else if(a&&(a==='freuen'||a==='pfote'||a==='spielen'))m.tyaw=dampA(m.tyaw,Math.atan2(A.x-m.x,A.z-m.z),4,dt);
 if(a==='buddeln'&&E>.7&&Math.random()<dt*16)fxHund('e',1);
 const dy=wrapA(m.yaw-yaw0)/Math.max(dt,1e-3),e={v:m.v/g,dreh:dy,art:st==='sit'?'sitz':st==='lie'?'lieg':st==='sniff'?'schnupper':'steh',akt:a,u:DOG.at,d:DOG.ad,seite:DOG.seite,blick:st==='sniff'?0:wrapA(Math.atan2(A.x-m.x,A.z-m.z)-m.yaw),freude:A.moving||AV.anim?1:st==='lie'?.15:.55,hechel:st==='sit'&&Math.sin(clk*.23)>.2?.8:0};
 R.schritt(dt,e);const gy=gY(m.area,m.x,m.z);DOG.H.grp.visible=true;DOG.H.grp.position.set(m.x,gy,m.z);DOG.H.grp.rotation.y=m.yaw;blob(m.x,m.z,.5*g,.85*g,m.yaw,gy)}
/* An der Hundehütte einstellbar: mitkommen, zu Hause bleiben oder frei herumlaufen. Zu Hause: Er läuft zur Hütte, sitzt und liegt davor, schnuppert ab und zu in der Nähe herum und schaut der Figur nach.
   Nachts schläft er wie immer in der Hütte. Er kommt erst wieder mit, wenn man ihn dort abholt. */
const HE={t:0,ziel:null,w:0};
// wo: '' = kommt mit, 'heim' = bleibt an der Hütte, 'frei' = läuft auf dem Hof herum
function hundWo(wo,sofort){const m=DOG.H&&DOG.H.m;if(!m||(NA.wo||'')===(wo||''))return;const war=NA.heim;NA.wo=wo||'';NA.heim=!!wo;HE.ziel=null;HE.w=0;HE.t=0;HE.n=0;DOG.akt=null;
 if(wo){if(m.area!=='hof'||sofort){const p=bettPlatz(2.6);m.area='hof';m.x=p[0]+.5;m.z=p[1];m.yaw=m.tyaw=p[2]}m.moving=false;DOG.state='idle';DOG.st=0;if(war&&NA.m==='hin')NA.m=null}
 else{m.moving=false;if(NA.m){NA.wach=60;if(NA.m==='drin'){NA.wecken=true;NA.min=0}else if(NA.m!=='raus')NA.m=null}DOG.state='back';DOG.fern=1;DOG.st=0;trailReset()}}
/* Frei herumlaufen: Er sucht sich selbst aus, was er macht. Mal zu einem Stall, Beet oder Baum traben und dort schnuppern, mal über die Wiese flitzen,
   mal mitten auf dem Hof sitzen oder liegen. Kommt die Figur in die Nähe, läuft er ab und zu hin und begrüßt sie. */
function freiZiel(m){const G=grid('hof'),gut=(x,z)=>inGrid(G,x,z)&&!G.blk[cellAt(G,x,z)],O=objList().filter(o=>o.area==='hof'&&o.state!=='bau'&&o.type!=='weg'&&o.stand&&Math.hypot(o.x-m.x,o.z-m.z)>4&&Math.hypot(o.x-m.x,o.z-m.z)<34);
 for(let i=0;i<14;i++){let x,z;if(i<8&&O.length&&Math.random()<.6){const o=O[Math.random()*O.length|0];x=o.stand[0]+rr(-1.2,1.2);z=o.stand[1]+rr(.2,1.4)}else{x=clamp(m.x+rr(-13,13),-24,30);z=clamp(m.z+rr(-11,11),-14,34)}
  if(gut(x,z)&&Math.hypot(x-m.x,z-m.z)>2.5&&moverGo(m,x,z,false))return true}return false}
function freiHund(dt){const m=DOG.H.m,A=AV.H.m,yaw0=m.yaw,dA=A.area==='hof'?Math.hypot(A.x-m.x,A.z-m.z):99;HE.t-=dt;HE.w-=dt;
 // Begrüßen: höchstens alle 40 Sekunden, wenn die Figur in der Nähe steht oder vorbeiläuft
 if(dA<9&&dA>2&&HE.w<=0&&HE.ziel!=='gruss'&&!DOG.akt&&Math.random()<dt*.6){const w=Math.atan2(m.x-A.x,m.z-A.z);if(moverGo(m,A.x+Math.sin(w)*1.4,A.z+Math.cos(w)*1.4,false)){HE.ziel='gruss';HE.v=5;DOG.state='follow'}HE.w=40}
 if(HE.ziel){m.vmax=HE.v;if(moverStep(m,dt)||!m.moving){const h=HE.ziel;HE.ziel=null;DOG.st=0;if(h==='gruss'){DOG.state='idle';DOG.fern=1;HE.t=rr(5,8);HE.g=HE.t}else if(Math.random()<.62){DOG.state='sniff';HE.t=rr(2.5,5)}else{DOG.state='idle';HE.t=rr(4,16)}}}
 else{m.v=damp(m.v,0,9,dt);DOG.st+=dt;HE.g=(HE.g||0)-dt;if(HE.g>0&&dA<7)m.tyaw=Math.atan2(A.x-m.x,A.z-m.z);
  if(DOG.state==='idle'&&DOG.st>2.2&&HE.t>3&&!DOG.akt){DOG.state='sit';DOG.st=0}else if(DOG.state==='sit'&&DOG.st>5&&HE.t>4&&!DOG.akt){DOG.state='lie';DOG.st=0}
  if(HE.t<0&&!DOG.akt){if(freiZiel(m)){HE.ziel='streifen';const r=Math.random();HE.v=r<.5?1.5:r<.85?2.9:5.2;DOG.state='follow'}else HE.t=3}}
 m.yaw=dampA(m.yaw,m.tyaw,8,dt);if(m.area===(WORLD.area||'hof'))poseHund(dt,yaw0);else DOG.H.grp.visible=false}
function heimHund(dt){const m=DOG.H.m,A=AV.H.m,yaw0=m.yaw,p=bettPlatz(2.6),px=p[0]+.5,pz=p[1],weit=Math.hypot(m.x-px,m.z-pz);HE.t-=dt;
 if(HE.ziel){m.vmax=HE.ziel==='heim'?(weit>7?5.2:2.8):1.1;if(moverStep(m,dt)||!m.moving){const h=HE.ziel;HE.ziel=null;DOG.st=0;HE.t=h==='heim'?rr(16,30):rr(3,5);DOG.state=h==='heim'?'idle':'sniff';if(h==='heim')m.tyaw=p[2]}}
 else if(DOG.state==='sniff'){m.v=damp(m.v,0,9,dt);if(HE.t<0)DOG.state='back'}
 else if(weit>1.1||DOG.state==='back'){if(moverGo(m,px,pz,false)){HE.ziel='heim';DOG.state='follow'}else{m.x=px;m.z=pz;DOG.state='idle';DOG.st=0}}
 else{m.v=damp(m.v,0,9,dt);DOG.st+=dt;const nah=A.area==='hof'&&Math.hypot(A.x-m.x,A.z-m.z)<7;if(!DOG.akt)m.tyaw=dampA(m.tyaw,nah?Math.atan2(A.x-m.x,A.z-m.z):p[2],1.6,dt);
  if(nah&&!HE.nah&&HE.w<=0&&!DOG.akt){HE.w=25;DOG.state='idle';DOG.st=0;DOG.fern=1}HE.nah=nah;HE.w-=dt;
  if(DOG.state==='idle'&&DOG.st>3&&!DOG.akt){DOG.state='sit';DOG.st=0}else if(DOG.state==='sit'&&DOG.st>12&&!DOG.akt){DOG.state='lie';DOG.st=0}
  if(HE.t<0&&!DOG.akt){HE.t=rr(4,8);const a=p[2]+rr(-1.2,1.2),r=rr(1.6,3),G=grid('hof'),x=px+Math.sin(a)*r,z=pz+Math.cos(a)*r;if(inGrid(G,x,z)&&!G.blk[cellAt(G,x,z)]&&moverGo(m,x,z,false)){HE.ziel='schnuppern';DOG.state='follow'}}}
 m.yaw=dampA(m.yaw,m.tyaw,8,dt);if(m.area===(WORLD.area||'hof'))poseHund(dt,yaw0);else DOG.H.grp.visible=false}
/* Der Hund findet etwas: Er läuft ein Stück weg, schnuppert, buddelt und bellt. Dann ruft er da() auf (game.js legt den Fund fest) und bringt ihn zur Figur.
   Nur draußen am Tag und nicht, wenn er zu Hause bleiben soll. Gibt true zurück, wenn er losläuft. */
let SU=null;
function hundSucht(da){if(SU||!DOG.rig||DOG.weg||NA.m||NA.wo==='heim'||DOG.akt)return false;const m=DOG.H.m,A=AV.H.m;if(m.area!==(WORLD.area||'hof')||m.area!==A.area||!/^(hof|wald)$/.test(m.area)||A.moving&&NA.wo!=='frei'||GS.an)return false;const G=grid(m.area);
 for(let i=0;i<24;i++){const w=rr(0,TAU),r=rr(3.2,8.5),x=m.x+Math.sin(w)*r,z=m.z+Math.cos(w)*r;let frei=inGrid(G,x,z);for(let k=0;frei&&k<8;k++){const u=k*TAU/8,X=x+Math.sin(u)*.9,Z=z+Math.cos(u)*.9;frei=inGrid(G,X,Z)&&!G.blk[cellAt(G,X,Z)]}if(!frei||objList().some(o=>o.area===m.area&&(o.type==='weg'||o.type==='feld')&&Math.abs(o.x-x)<o.w/2+.5&&Math.abs(o.z-z)<o.d/2+.5))continue;
  if(moverGo(m,x,z,false)){SU={ph:'hin',t:0,x,z,da};DOG.akt=null;DOG.state='follow';return true}}return false}
// Beim Schneemann: läuft zum Start, schiebt mit der Nase eine Kugel w Meter weit und bellt stolz. cb(Anteil 0..1, Nase x, z), am Ende cb(2)
function hundRollt(x,z,dx,dz,w,cb){if(SU||!DOG.rig||DOG.weg||NA.m||NA.wo==='heim')return false;const m=DOG.H.m,A=AV.H.m;if(m.area!=='hof'||A.area!=='hof'||WORLD.area!=='hof'||GS.an)return false;if(!moverGo(m,x,z,false))return false;SU={ph:'rhin',t:0,x,z,dx,dz,w,cb,da(){}};DOG.akt=null;DOG.state='follow';return true}
function rollHund(dt,m,A){const n=()=>{const r=.5*DOG.g+.22;return[m.x+Math.sin(m.yaw)*r,m.z+Math.cos(m.yaw)*r]};
 if(SU.ph==='rhin'){m.vmax=4;if(moverStep(m,dt)||!m.moving){m.moving=false;m.v=0;DOG.st=0;SU.x=m.x;SU.z=m.z;SU.ph='rdreh';SU.t=0;DOG.state='idle'}}
 else if(SU.ph==='rdreh'){m.v=damp(m.v,0,9,dt);m.tyaw=Math.atan2(SU.dx,SU.dz);if(SU.t>.9){SU.ph='roll';SU.t=0;DOG.state='sniff';DOG.st=0}}
 else if(SU.ph==='roll'){m.tyaw=Math.atan2(SU.dx,SU.dz);const d=SU.w/.75,u=clamp(SU.t/d,0,1),e=u+.03*Math.sin(u*25)*(1-u);m.x=SU.x+SU.dx*SU.w*e;m.z=SU.z+SU.dz*SU.w*e;m.v=u<1?.75:0;const q=n();SU.cb(u,q[0],q[1]);if(u>=1){SU.ph='rstolz';SU.t=0;DOG.state='idle';DOG.st=0;hundAkt('bellen')}}
 else{m.v=damp(m.v,0,9,dt);m.tyaw=Math.atan2(A.x-m.x,A.z-m.z);if(SU.t>2.6){SU.cb(2);SU=null;DOG.state='back';HE.t=8;trailReset()}}}
function suchHund(dt){const m=DOG.H.m,A=AV.H.m,yaw0=m.yaw;SU.t+=dt;if(m.area!==A.area||SU.t>30){if(SU.cb)SU.cb(2);SU=null;DOG.state='back';trailReset();return}
 if(SU.cb)rollHund(dt,m,A);
 else if(SU.ph==='hin'||SU.ph==='bring'){m.vmax=SU.ph==='hin'?4.4:3.4;const an=moverStep(m,dt)||!m.moving||SU.ph==='bring'&&Math.hypot(A.x-m.x,A.z-m.z)<1.7;if(an){m.moving=false;m.v=0;DOG.st=0;if(SU.ph==='bring'){SU=null;DOG.state='sit';DOG.akt=null;HE.t=14;HE.g=14;trailReset()}else{SU.ph='schnupper';SU.t=0;DOG.state='sniff'}}}
 else{m.v=damp(m.v,0,9,dt);DOG.st+=dt;if(SU.ph==='schnupper'&&SU.t>1.7){SU.ph='buddel';SU.t=0;DOG.state='idle';hundAkt('buddeln')}
  else if(SU.ph==='buddel'){if(SU.t>1.2&&!SU.loch){SU.loch=1;if(m.area==='hof')WORLD.frischErde(m.x+Math.sin(m.yaw)*.3,m.z+Math.cos(m.yaw)*.3,.62)}if(SU.t>3.5){SU.ph='bell';SU.t=0;hundAkt('bellen');SU.da()}}
  else if(SU.ph==='bell'){m.tyaw=Math.atan2(A.x-m.x,A.z-m.z);if(SU.t>1.7){SU.t=0;const w=Math.atan2(m.x-A.x,m.z-A.z);DOG.akt=null;if(NA.wo!=='frei'&&Math.hypot(A.x-m.x,A.z-m.z)>2&&moverGo(m,A.x+Math.sin(w)*1.4,A.z+Math.cos(w)*1.4,false)){SU.ph='bring';DOG.state='follow'}else{SU=null;DOG.state='sit';DOG.st=0;HE.t=14;trailReset()}}}}
 m.yaw=dampA(m.yaw,m.tyaw,8,dt);poseHund(dt,yaw0)}
const hundOrt=()=>!DOG.H||DOG.weg||!DOG.rig||NA.m==='drin'?null:{area:DOG.H.m.area,x:DOG.H.m.x,y:DOG.H.grp.position.y+1.02*CFG.scale*DOG.g,z:DOG.H.m.z};
// Kalle und Benno bauen hier: Der Hund steht auf und setzt sich daneben, damit man die beiden sieht
function platzHund(dt){const m=DOG.H.m,A=AV.H.m;if(DOG.raus){const yaw0=m.yaw;m.vmax=2.6;DOG.state='follow';if(moverStep(m,dt)||!m.moving||(DOG.raus-=dt)<=0){DOG.raus=0;m.moving=false;m.v=0;DOG.state='sit';DOG.st=0;HE.ziel=null;HE.t=9}m.yaw=dampA(m.yaw,m.tyaw,8,dt);if(m.area===(WORLD.area||'hof'))poseHund(dt,yaw0);else DOG.H.grp.visible=false;return true}
 if(A.moving||m.moving||m.v>.3||typeof BAUSPIEL==='undefined'||!BAUSPIEL.imBild(m.area,m.x,m.z))return false;const G=grid(m.area);let b=null,bs=1e9;
 for(let i=0;i<48;i++){const w=i*.393,r=1.8+(i>>4)*1.3,x=m.x+Math.sin(w)*r,z=m.z+Math.cos(w)*r;if(!inGrid(G,x,z)||G.blk[cellAt(G,x,z)]||BAUSPIEL.imBild(m.area,x,z))continue;const s=r+Math.hypot(A.x-x,A.z-z)*.3;if(s<bs){bs=s;b=[x,z]}}
 if(!b||!moverGo(m,b[0],b[1],false))return false;DOG.akt=null;DOG.raus=6;return true}
function updDog(dt){fxLauf(dt);if(DOG.weg){DOG.H.grp.visible=false;return}if(nachtHund(dt))return;if(SU){suchHund(dt);return}if(platzHund(dt))return;if(NA.heim){if(NA.wo==='frei')freiHund(dt);else heimHund(dt);return}const m=DOG.H.m,A=TUN.hund(AV.H.m),yaw0=m.yaw;
 if(m.area!==A.area){m.area=A.area;m.x=A.x+1;m.z=A.z+.6;trailReset()}
 // Rest-Spur bis zur Spielfigur
 if(AV.tn-DOG.ti>500)DOG.ti=AV.tn-4;
 let rem=Math.hypot(A.x-AV.tlx,A.z-AV.tlz),px=m.x,pz=m.z;for(let i=DOG.ti;i<AV.tn;i++){const j=(i%512)*2;rem+=Math.hypot(AV.trail[j]-px,AV.trail[j+1]-pz);px=AV.trail[j];pz=AV.trail[j+1]}
 const dA=Math.hypot(A.x-m.x,A.z-m.z),S=CFG.scale;
 if(DOG.state==='sniff'){if(dA>3.2*S||A.moving)DOG.state='back';}
 if((DOG.state!=='sniff'&&DOG.state!=='back')&&(rem>2.2*S||dA>2.6*S))DOG.state='follow';if(rem>9*S)DOG.fern=1;
 let want=0,tx=m.x,tz=m.z;
 if(DOG.state==='follow'){
  while(DOG.ti<AV.tn){const j=(DOG.ti%512)*2;if(Math.hypot(AV.trail[j]-m.x,AV.trail[j+1]-m.z)>.25*S)break;DOG.ti++}
  if(DOG.ti<AV.tn){const j=(DOG.ti%512)*2;tx=AV.trail[j];tz=AV.trail[j+1]}else{tx=A.x;tz=A.z}
  want=rem>5*S?5.6:rem>2.4*S?Math.max(A.moving?A.v*1.05:2.8,2.8):rem>1.5*S?1.8:0;if(want===0||dA<1.3*S){DOG.state='idle';DOG.st=0;want=0}}
 else if(DOG.state==='sniff'){tx=DOG.sx;tz=DOG.sz;want=Math.hypot(tx-m.x,tz-m.z)>.15?.9:0}
 else if(DOG.state==='back'){tx=A.x;tz=A.z;want=dA>1.5*S?3.2:0;if(!want){DOG.state='idle';DOG.st=0}}
 // Steht etwas im Weg, läuft der Hund außen herum statt hindurch
 const HG=grid(m.area);if(want&&DOG.state!=='sniff'&&lineCost(HG,m.x,m.z,tx,tz,true)<0){DOG.umT=(DOG.umT||0)-dt;if(DOG.umT<=0||!DOG.umP){DOG.umT=.4;DOG.umP=DOG.umP||new Float32Array(1024);DOG.umN=findPath(m.area,m.x,m.z,tx,tz,false,DOG.umP);DOG.umI=1}while(DOG.umI<DOG.umN-1&&Math.hypot(DOG.umP[DOG.umI*2]-m.x,DOG.umP[DOG.umI*2+1]-m.z)<.25)DOG.umI++;if(DOG.umN>1){tx=DOG.umP[DOG.umI*2];tz=DOG.umP[DOG.umI*2+1]}}else DOG.umT=0;
 const dx=tx-m.x,dz=tz-m.z,d=Math.hypot(dx,dz);m.v=damp(m.v,d>.05?want:0,want>m.v?4:9,dt);
 if(d>.02){const s=Math.min(d,m.v*dt);m.x+=dx/d*s;m.z+=dz/d*s;if(m.v>.2)m.tyaw=Math.atan2(dx,dz)}
 if(DOG.state==='idle'||DOG.state==='sit'||DOG.state==='lie'){DOG.st+=dt;m.tyaw=dampA(m.tyaw,Math.atan2(A.x-m.x,A.z-m.z),1.2,dt);
  if(DOG.st>2.5&&DOG.state==='idle')DOG.state=AV.anim?'sit':Math.random()<.5?'sit':'idle',DOG.st=DOG.state==='idle'?1:0;
  if(DOG.state==='sit'&&DOG.st>14&&!AV.anim){DOG.state='lie';DOG.st=0}
  DOG.sniffT-=dt;if(DOG.sniffT<=0&&!AV.anim&&!A.moving){DOG.sniffT=rr(7,14);const a=rr(0,TAU),r=rr(1.2,2.4)*S;const G=grid(m.area),sx=A.x+Math.cos(a)*r,sz=A.z+Math.sin(a)*r;
   if(inGrid(G,sx,sz)&&lineCost(G,m.x,m.z,sx,sz,true)>=0){DOG.state='sniff';DOG.sx=sx;DOG.sz=sz;DOG.st=0}}}
 if(DOG.state==='sniff'){DOG.st+=dt;if(DOG.st>5)DOG.state='back'}
 m.yaw=dampA(m.yaw,m.tyaw,8,dt);
 poseHund(dt,yaw0)}

/* ---------- NACHBARN ---------- */
const NPCS=[],NPCID={};
function npcFace(p){const sp=p.spot,act=p.act;
 if(act==='arbeiten'||sp==='feld'){let best=null,bd=6;for(const o of objList()){if(o.area!==p.area||o.type==='weg')continue;const d=Math.hypot(o.x-p.x,o.z-p.z)-Math.max(o.w,o.d)/2;if(d<bd){bd=d;best=o}}
  if(best)return Math.atan2(best.x-p.x,best.z-p.z)}
 if(p.face!=null)return p.face;const s=LAYOUT.spots[sp];return s&&s.face!=null?s.face:null}
function npcSpread(N,face){const P=LAYOUT.spots[N.plan&&N.plan.spot],L=P&&P.plaetze;
 if(L){const q=L.find(q=>!NPCS.some(O=>O!==N&&O.mode!=='gone'&&O.mode!=='exit1'&&O.mode!=='exit2'&&O.tarea===N.tarea&&Math.hypot(O.tx-q[0],O.tz-q[1])<.8*CFG.scale))||L[0];N.tx=q[0];N.tz=q[1];N.faceYaw=q[2];return}
 let k=0;for(const O of NPCS){if(O===N||O.mode==='gone'||O.mode==='exit1'||O.mode==='exit2')continue;if(O.idx<N.idx&&O.tarea===N.tarea&&Math.hypot(O.tx-N.tx,O.tz-N.tz)<.8*CFG.scale)k++}
 if(!k)return;const side=(k%2?1:-1)*Math.ceil(k/2)*.8*CFG.scale,f=face||0;N.tx+=Math.cos(f)*side;N.tz-=Math.sin(f)*side}
// Tätigkeiten, bei denen die Figur nicht zu sehen ist (zu Hause): zur Haustür tuer_<id> gehen und im Haus verschwinden
const AWAY={weg:1,zuhause:1,schlafen:1,drinnen:1,daheim:1,haus:1};
const edgeX=s=>{const b=LAYOUT.areas.hof.bounds;return s<0?b[0]:b[1]};
function npcDoor(N){const d=LAYOUT.spots['tuer_'+N.id];return d&&LAYOUT.areas[d.area||'hof']?d:null}
function npcShow(N,v){N.H.grp.visible=v;N.hit.visible=v}
function npcVanish(N){N.mode='gone';npcShow(N,false);N.H.m.moving=false;N.hold=0}
function npcAppear(N){const m=N.H.m,d=N.haus||npcDoor(N);N.haus=null;npcShow(N,true);N.mode='walk';
 if(d){m.area=d.area||'hof';m.x=d.x;m.z=d.z;m.yaw=m.tyaw=d.face??0;if(d.raus&&m.area===WORLD.area&&imBild(d.x,d.z)){m.x=d.raus[0];m.z=d.raus[1];N.rein=d}}
 else{m.area='hof';m.x=N.homeX;m.z=LAYOUT.road.z-.8;m.yaw=m.tyaw=N.homeX<0?PI/2:-PI/2}}
// Zum Ziel gehen, auch in ein anderes Gebiet (sichtbar: über den Wegweiser; ungesehen: direkt), danach stehen ('idle') oder verschwinden ('gone')
function npcGoto(N,area,x,z,exact,then){const m=N.H.m;N.tx=x;N.tz=z;N.tarea=area;N.exact=exact;N.then=then;
 if(area!==m.area){const tr=LAYOUT.travel.find(t=>t.from===m.area&&t.to===area),seen=WORLD.area;
  if(tr&&m.area===seen){N.tr=tr;N.mode='sign';moverGo(m,tr.at[0],tr.at[1],false);if(!m.moving)npcArrive(N);return}
  if(tr&&area===seen){m.area=area;m.x=tr.arrive[0];m.z=tr.arrive[1]}
  else{m.area=area;m.x=x;m.z=z;m.moving=false;N.mode='walk';npcArrive(N);return}}
 if(N.rein){const d=N.rein;N.rein=null;N.mode='rein';moverLine(m,d.x,d.z);return}   // kommt draußen vom Feldweg, erst durch die Hecke
 N.mode='walk';moverGo(m,x,z,exact);if(!m.moving)npcArrive(N)}
function applyPlan(N,p,snap){const m=N.H.m;N.plan=p;const area=p.area||'hof';
 if(AWAY[p.act]||!LAYOUT.areas[area]){const zu=p.drin&&LAYOUT.spots[p.spot]||npcDoor(N);   // Testhof: von Haus zu Haus geht man sichtbar, zum Beispiel zum Doppelkopf
  if(p.drin!=null&&zu&&N.ort&&zu!==N.ort&&!snap&&!N.fl){N.ort=zu;if(N.mode==='gone')npcAppear(N);N.haus=zu;N.away=true;npcGoto(N,zu.area||'hof',zu.x,zu.z,true,'gone');return}
  if(N.mode==='gone'||N.away){if(p.drin!=null&&!N.ort){N.ort=zu;N.haus=zu}return}N.away=true;N.tact=null;N.px=1e9;if(p.drin!=null)N.ort=N.haus=zu;
  if(snap){npcVanish(N);return}
  const d=zu;N.haus=p.drin!=null?d:null;if(d){npcGoto(N,d.area||'hof',d.x,d.z,true,'gone');return}
  const sg=(typeof p.x==='number'?p.x:N.homeX)<0?-1:1;N.homeX=edgeX(sg)+sg*5;
  if(m.area!=='hof'){npcVanish(N);return}
  N.mode='exit1';moverGo(m,edgeX(sg)-sg*.5,LAYOUT.road.z-.8,false);if(!m.moving)moverLine(m,edgeX(sg)-sg*.5,LAYOUT.road.z-.8);return}
 const chg=N.away||Math.hypot(p.x-N.px,p.z-N.pz)>.3||area!==N.parea;N.away=false;N.tact=p.act;
 if(!chg&&N.mode!=='gone')return;N.px=p.x;N.pz=p.z;N.parea=area;
 if(N.mode==='gone'||N.mode==='exit2'){if(snap)npcShow(N,true);else npcAppear(N)}
 N.tx=p.x;N.tz=p.z;N.tarea=area;N.faceYaw=npcFace(p);npcSpread(N,N.faceYaw);const spt=LAYOUT.spots[p.spot];
 if(snap){m.area=area;m.x=N.tx;m.z=N.tz;m.moving=false;m.yaw=m.tyaw=N.faceYaw??0;N.mode='idle';return}
 npcGoto(N,area,N.tx,N.tz,!!(spt&&spt.bench),'idle')}
function npcArrive(N){const m=N.H.m;
 switch(N.mode){
  case'rein':npcGoto(N,N.tarea,N.tx,N.tz,N.exact,N.then);break;
  case'walk':if(N.then==='gone'){const d=N.haus||npcDoor(N);if(d&&d.raus&&m.area===WORLD.area&&Math.hypot(m.x-d.x,m.z-d.z)<2&&imBild(d.x,d.z)){N.mode='exit2';moverLine(m,d.raus[0],d.raus[1]);break}npcVanish(N)}else{N.mode='idle';if(N.faceYaw!=null)m.tyaw=N.faceYaw}break;
  case'exit1':moverLine(m,N.homeX,LAYOUT.road.z-.8);N.mode='exit2';break;
  case'exit2':npcVanish(N);break;
  case'sign':{const a=N.tr.arrive;m.area=N.tr.to;m.x=a[0];m.z=a[1];N.mode='walk';moverGo(m,N.tx,N.tz,N.exact);if(!m.moving)npcArrive(N);break}}}
/* ---------- GESPRÄCHE ----------
   Wer redet, kommt zur Spielfigur, beide bleiben stehen und schauen sich an. gespraech([ids]) beginnt, gespraech(null) endet, sagt(id) = wer gerade spricht.
   begleite(id,[x,z]) = die Figur wartet danach an dieser Stelle (Heinz in der Einführung), sonst geht sie wieder ihrem Tag nach. */
const GS={L:[],wer:null,an:false};
const trocken=(x,z)=>{try{return!WORLD.hindernisse().some(id=>{const h=WORLD.hindernis(id);return h&&Math.hypot(h.x-x,h.z-z)<Math.min(h.r||.8,1.55)+.35})}catch(e){return true}};   // das Hoftor hat einen großen Tippkreis, daneben ist trotzdem Platz
const freiHier=(a,x,z)=>{const G=grid(a);return inGrid(G,x,z)&&!G.blk[cellAt(G,x,z)]&&trocken(x,z)};
// Steht jemand gerade sichtbar im Bild? Wer zu sehen ist, geht zu Fuß, versetzt wird nur, wen niemand sieht
const _ib=new THREE.Vector3(),_ip={},imBild=(x,z,r=30)=>{const p=WORLD.project(_ib.set(x,1,z),_ip);if(p.hinten||p.x<=-r||p.x>=innerWidth+r||p.y>=innerHeight+r*2)return false;return p.y>-r||WORLD.project(_ib.set(x,0,z),_ip).y>-r};   // oben zählen die Füße, sonst schauen nur Beine ins Bild
const eile=N=>{if(BESUCH.istGast(N.id))return;const m=N.H.m;let L=0;for(let i=1;i<m.pn;i++)L+=Math.hypot(m.path[i*2]-m.path[i*2-2],m.path[i*2+1]-m.path[i*2-1]);m.vmax=clamp(L/3,3.3,L>20?5.4:4.7)};
function holeHer(N,x,z,weit){const m=N.H.m,A=AV.H.m;N.gast={x,z};N.hold=0;N.wave=0;N.away=false;
 if(N.mode==='gone'||m.area!==A.area||Math.hypot(m.x-x,m.z-z)>weit&&!imBild(m.x,m.z)){m.area=A.area;let q=null;const s=N.fern?1:Math.sign(x-A.x)||1;if(!N.fern&&A.area===WORLD.area)for(const r of[9,11,13,7.5])for(let i=0;i<9;i++){const w=(i%2?1:-1)*Math.ceil(i/2)*.4,u=x+s*Math.cos(w)*r,v=z+Math.sin(w)*r;if(!q&&!imBild(u,v)&&freiHier(A.area,u,v)&&lineCost(grid(A.area),u,v,x,z,true)>=0)q=[u,v]}const sicht=A.area===WORLD.area;if(N.fern&&sicht)for(const r of[12,10.5,9,14])for(const w of[0,.25,-.25,.5,-.5,.8,-.9,-1.2]){const u=x+Math.cos(w)*r,v=z+Math.sin(w)*r;if(!q&&!imBild(u,v)&&freiHier(A.area,u,v)&&lineCost(grid(A.area),u,v,x,z,true)>=0)q=[u,v]}if(!q&&sicht)q=vonAussen(m,A.area,x,z,N.fern?PI/2:Math.atan2(x-A.x,z-A.z),0);for(const r of N.fern?[12,10.5,9,7,5.5,4,2.5]:[9.5,8.5,7,5.5,4,2.5])for(const w of N.fern?[0,.25,-.25,.5,-.5,.8,-.9,-1.2]:[0,.5,-.5,1,-1]){const u=x+s*Math.cos(w)*r,v=z+Math.sin(w)*r;if(!q&&freiHier(A.area,u,v)&&lineCost(grid(A.area),u,v,x,z,true)>=0)q=[u,v]}q=q||[x,z];m.x=q[0];m.z=q[1];npcShow(N,false);N.erst=.7;N.ew=sicht?8:0}   // kommt erst ins Bild gelaufen, wenn die Kamera nah dran ist. Niemand taucht vor deinen Augen auf
 N.nah=BESUCH.istGast(N.id)?0:3;N.mode='idle';N.v0=N.v0||m.vmax;m.vmax=BESUCH.istGast(N.id)?2.1:3.3;moverGo(m,x,z,false);
 eile(N)}   // langer Umweg: im Laufschritt, damit niemand lange wartet
// Besuch: hinstellen, hingehen lassen, verschwinden (Ablauf: besuch.js). genau = ohne freien Platz zu suchen
function gast(id,x,z,von,genau){const N=NPCID[id];if(!N)return;const m=N.H.m,O=NPCID[id==='opa'?'oma':'opa'];let b=genau?[x,z]:null;for(const r of[0,.7,1.4,2.1,3])for(let w=0;w<(r?8:1);w++){const u=x+Math.cos(w*PI/4)*r,v=z+Math.sin(w*PI/4)*r;if(!b&&freiHier('hof',u,v)&&!(O&&O.gast&&Math.hypot(O.gast.x-u,O.gast.z-v)<1.2))b=[u,v]}b=b||[x,z];
 N.gast={x:b[0],z:b[1]};N.erst=0;N.bleibt=true;N.hold=0;N.away=false;if(von||N.mode==='gone'||m.area!=='hof'){const p=von||b;m.area='hof';m.x=p[0];m.z=p[1];m.v=0;npcShow(N,true)}N.mode='idle';N.v0=N.v0||m.vmax;m.vmax=1.9;moverGo(m,b[0],b[1],false)}
const gastHier=id=>{const N=NPCID[id];return N&&N.gast&&N.mode!=='gone'?[N.H.m.x,N.H.m.z]:null},gastDa=id=>{const N=NPCID[id];return!!(N&&N.gast&&!N.H.m.moving)},gastFort=id=>{const N=NPCID[id];if(!N)return;N.gast=null;N.bleibt=false;npcVanish(N)};
// In der Einführung warten Kalle und Benno nach dem Gespräch, bis es losgeht, statt zu verschwinden und am Gerüst wieder aufzutauchen
const zlWartet=()=>{const T=GAME.tut&&GAME.tut();return!!T&&(T.schritt==='scheune'||T.schritt==='brett'||T.schritt==='brunnen'||T.schritt==='ende'&&!T.tun)};   // am fertigen Brunnen bleiben sie, bis Kalle seinen Satz gesagt hat
function gespraech(ids,mitZ,gleich){if(!ids){GS.an=false;GS.wer=null;GS.ort=null;if(!zlWartet())for(const X of ZL.L)if(X.da&&X.mode==='gast'){X.mode='winken';X.t=0;X.H.m.moving=false}for(const N of GS.L.concat(GS.W||[]))if(!N.bleibt)gastWeg(N);GS.W=null;GS.L.length=0;return}
 if(ids.includes('heinz'))heinzFrei();const A=AV.H.m,Y=WORLD.camAngles().yaw*PI/180,rx=Math.cos(Y),rz=-Math.sin(Y),vx=Math.sin(Y),vz=Math.cos(Y);if(!GS.an){GS.ort=null;GS.ort=insFreie(A,ids.filter(i=>NPCID[i]).length+(mitZ?2:0))}GS.an=true;AV.idleT=0;if(A.moving&&!AV.res){A.moving=false;A.v=0}if(GS.ort&&!A.moving)moverGo(A,GS.ort[0],GS.ort[1],false);
 // steht Kalle schon da, soll ihn niemand verdecken
 const S0=freiStart(A),zu=(A.area==='hof'||A.area==='wald')&&!(GAME.tut&&GAME.tut())?kronen('hof'):()=>false,h0=mitZ&&ZL.L[0]&&ZL.L[0].da?ZL.L[0].H.m:null,hx=h0?(h0.x-A.x)*rx+(h0.z-A.z)*rz:null;
 const neu=ids.map(i=>NPCID[i]).filter(N=>N&&!GS.L.includes(N));for(const N of neu){
  let b=null,bs=1e9;for(const s of[1,-1])for(const r of neu.length>2?[1.9,2.2,1.6,2.6,3.1,3.6]:[1.9,2.2,1.6,2.6,1.35])for(const k of[0,.35,-.35,.7,1.05,-.7]){const x=S0[0]+(rx*Math.cos(k)*s+vx*Math.sin(k))*r,z=S0[1]+(rz*Math.cos(k)*s+vz*Math.sin(k))*r;
   if(!freiHier(A.area,x,z)||GS.L.some(O=>Math.hypot(O.gast.x-x,O.gast.z-z)<1.5)||lineCost(grid(A.area),S0[0],S0[1],x,z,true)<0)continue;const m=N.H.m,w=Math.abs(r-1.9)*2+Math.abs(k)*1.6+(r*Math.cos(k)<1.2?4:0)+(N.fern&&s<0?1.5:0)+(m.area===A.area&&N.mode!=='gone'&&Math.hypot(m.x-A.x,m.z-A.z)<12?Math.min(12,Math.hypot(m.x-x,m.z-z))*.4+(lineCost(grid(A.area),m.x,m.z,x,z,true)<0?3:0):0)+(hx!=null&&Math.abs((x-A.x)*rx+(z-A.z)*rz-hx)<1.3?6:0)+(GS.L.some(O=>Math.abs((x-O.gast.x)*rx+(z-O.gast.z)*rz)<1.15)?5:0)+(zu(x,z)?12:0);if(w<bs){bs=w;b=[x,z]}}
  if(!b)b=[S0[0]+rx*1.8,S0[1]+rz*1.8];GS.L.push(N);holeHer(N,b[0],b[1],9);if(gleich){const m=N.H.m;m.area=A.area;m.x=b[0];m.z=b[1];m.moving=false;m.v=0;N.erst=0;npcShow(N,true)}}if(mitZ)zlGast(gleich);else for(const X of ZL.L)if(X.da&&X.mode==='heim'){X.um=0;zlHeim(X)}
 // Wer nur zufällig davorsteht, macht der Kamera Platz: ein paar Schritte zur Seite nach hinten, bis das Gespräch vorbei ist
 if(!gleich&&!(GAME.tut&&GAME.tut())&&!GS.W)for(const N of NPCS){if(N.weg||N.gast||N.bleibt||N.mode==='gone'||GS.L.includes(N)||N.H.m.area!==A.area)continue;const dx=N.H.m.x-S0[0],dz=N.H.m.z-S0[1],q=dx*rx+dz*rz,t=dx*vx+dz*vz;if(t<.3||t>6||Math.abs(q)>3)continue;
  for(const u of[4,4.8,3.4,5.6]){const g=q<0?-1:1,x=S0[0]+rx*g*u-vx*1.2,z=S0[1]+rz*g*u-vz*1.2;if(freiHier(A.area,x,z)&&lineCost(grid(A.area),N.H.m.x,N.H.m.z,x,z,true)>=0){(GS.W||(GS.W=[])).push(N);holeHer(N,x,z,26);break}}}}
function gastWeg(N){if(!N.gast)return;if(N.erst>0){N.erst=0;npcShow(N,true)}N.gast=null;N.nv=0;N.bleibt=false;N.H.lookAt=null;if(N.v0){N.H.m.vmax=N.v0;N.v0=0}N.px=1e9;N.planT=0;N.mode='idle'}
/* Im Film spielen eigene Figuren: Der Heinz aus dem Spiel und die Leute am Gerüst sind so lange weg (vorher lief er doppelt durchs Bild) */
let FILMP=false;function filmPause(an){const N=NPCID.heinz;if(!!an===FILMP)return;FILMP=!!an;if(!N)return;if(an){for(const X of ZL.H||[]){X.da=0;X.mode='weg';X.H.grp.visible=false}if(ZL.nagel)ZL.nagel.visible=ZL.pfahl.visible=false;if(ZL.H&&ZL.L===ZL.H){ZL.L=ZL.K||[];ZL.id=null;ZL.zeit=0}gastFort('heinz');N.weg=true;N.H.grp.visible=N.hit.visible=false}else{N.weg=false;npcVanish(N);N.planT=0}}
function begleite(id,ort,gleich){const N=NPCID[id];if(!N)return;if(N.weg){N.bleibt=!!ort;return}if(!ort){N.bleibt=false;if(!GS.an)gastWeg(N);return}N.bleibt=true;if(GS.an&&GS.L.includes(N))return;let b=null;const[x0,z0,w,gern]=ort;
 /* Stehen Kalle und Benno noch da, bleibt Heinz, wo er ist: sonst stellte er sich am Brunnen mitten in Kalle (Jarvis, 28.12.2026) */if(!gleich&&N.mode!=='gone'&&N.H.m.area==='hof'&&Math.hypot(N.H.m.x-x0,N.H.m.z-z0)<9&&ZL.L.some(X=>X.da&&X.mode==='gast')){if(!N.H.m.moving)N.gast={x:N.H.m.x,z:N.H.m.z};return}for(const q of gern||[])if(!b&&freiHier('hof',q[0],q[1])&&Math.hypot(q[0]-AV.H.m.x,q[1]-AV.H.m.z)>1.5)b=q;for(const r of[0,.7,1.4])for(const s of[1,-1])for(const k of[0,.5,-.5,1,-1]){const x=x0+s*((w||0)/2+1.5+r),z=z0+k*1.6;if(!b&&freiHier('hof',x,z)&&Math.hypot(x-AV.H.m.x,z-AV.H.m.z)>1.5)b=[x,z]}if(b&&AV.H.m.area==='hof'){if(gleich&&Math.hypot(N.H.m.x-b[0],N.H.m.z-b[1])>4)gast(id,b[0],b[1],b,true);else holeHer(N,b[0],b[1],26)}}   // gleich = beim Laden steht er schon da
// Sind alle da? Dann beginnt das Gespräch
const allesDa=()=>!(GS.ort&&AV.H.m.moving)&&GS.L.every(N=>!N.H.m.moving||Math.hypot(N.H.m.x-N.gast.x,N.H.m.z-N.gast.z)<1.2)&&!ZL.L.some(X=>X.da&&X.mode==='gast'&&X.H.m.moving);
/* Einführung: Niemand steht wartend herum. Du redest sofort, die anderen schon im Gehen, sobald man sie sieht (Bastian, 29.12.2026: „steht er da 3 sekunden vor und macht nichts / bei vielen gebäuden so wo er hinläuft“) */
const _nv=new THREE.Vector3(),nahDa=w=>{if(w==='du')return!GS.L.some(N=>{const m=N.H.m;return m.moving&&Math.hypot(m.x-AV.H.m.x,m.z-AV.H.m.z)<4&&Math.hypot(m.gx-m.x,m.gz-m.z)>.4});/* läuft gerade jemand vor dir vorbei, wartest du den Moment */if(!w||!kopfOrt(w,_nv))return false;const H=NPCID[w]?NPCID[w].H:w==='zimmerer'&&ZL.L[0]?ZL.L[0].H:null;/* erst wenn er so gut wie da ist: Sonst verdeckt seine Sprechblase ihn und die anderen (Jarvis, 29.12.2026) */if(H&&H.m.moving&&Math.hypot(H.m.gx-H.m.x,H.m.gz-H.m.z)>1.1)return false;return Math.hypot(_nv.x-AV.H.m.x,_nv.z-AV.H.m.z)<6.2&&imBild(_nv.x,_nv.z,-40)};
// Fremde mit eigener Figur (Radlerin am Rastplatz): können auch mit Sprechblase reden
const FREMD={};
function kopfOrt(id,v){const H=id==='du'?AV.H:FREMD[id]?FREMD[id].H:NPCID[id]?NPCID[id].H:id==='zimmerer'&&ZL.L[0]&&ZL.L[0].da?ZL.L[0].H:id==='geselle'&&ZL.L[1]&&ZL.L[1].da?ZL.L[1].H:null;if(!H||!H.grp.visible||H.m.area!==AV.H.m.area)return null;return v.set(H.m.x,(H.gy||0)+1.74*H.s,H.m.z)}
// Blick zum anderen, dabei ein Stück zur Kamera gedreht, damit man beide Gesichter sieht
function zugewandt(m,x,z){const c=WORLD.camera.position,d=Math.atan2(x-m.x,z-m.z);return GS.an?d+clamp(wrapA(Math.atan2(c.x-m.x,c.z-m.z)-d),-.62,.62):d}
function gastSchritt(N,dt){const H=N.H,m=H.m,A=AV.H.m;if(N.erst>0){N.erst-=dt;if(N.erst>0)return;
  /* Die Kamera ist jetzt nah dran: Er kommt von der nächsten Stelle gleich neben dem Bild, statt einmal quer durch den Wald zu laufen (Bastian, 31.12.2026) */
  if(N.ew>0&&N.v0!=null&&m.area===WORLD.area&&!BESUCH.istGast(N.id)){const g=N.gast,wr=m.moving?rest(m):Math.hypot(m.x-g.x,m.z-g.z),q=amRand(m,m.area,g.x,g.z,N.fern?PI/2:Math.atan2(g.x-A.x,g.z-A.z)),weg=imBild(m.x,m.z)?1e9:wr;/* solange die Kamera noch heranfährt, wird es von Bild zu Bild kürzer: bis zu einer guten Sekunde warten */if(Math.min(q?q[2]:1e9,weg)>5.5&&(N.ew-=.5)>0){N.erst=.1;if(weg<1e9)moverGo(m,g.x,g.z,false);return}if(!(q&&q[2]<weg-1)&&weg<1e9)moverGo(m,g.x,g.z,false);if(q&&q[2]<weg-1){m.x=q[0];m.z=q[1];moverGo(m,g.x,g.z,false);eile(N);N.ew=0;npcShow(N,true);return}}
  // Die Kamera ist inzwischen weitergefahren und zeigt genau seinen Startplatz: neuen Platz außerhalb suchen, statt vor deinen Augen zu erscheinen
  if(N.ew>0&&m.area===WORLD.area&&imBild(m.x,m.z)){N.ew--;const q=vonAussen(m,m.area,N.gast.x,N.gast.z,N.fern?PI/2:Math.atan2(N.gast.x-A.x,N.gast.z-A.z),0);if(q){m.x=q[0];m.z=q[1];moverGo(m,N.gast.x,N.gast.z,false);eile(N);N.erst=.12}else N.erst=.3;return}
  npcShow(N,true)}
 /* War er schon unterwegs und noch weit weg: Sobald ihn die nahe Kamera nicht mehr zeigt, geht er von gleich neben dem Bild weiter */
 if(N.nah>0&&GS.an&&m.moving&&m.area===WORLD.area){const a=Math.floor(N.nah*6);N.nah-=dt;const g=N.gast,d=Math.hypot(m.x-g.x,m.z-g.z);if(a!==Math.floor(N.nah*6)&&d>5.5&&!imBild(m.x,m.z,40)){const q=amRand(m,m.area,g.x,g.z,N.fern?PI/2:Math.atan2(g.x-A.x,g.z-A.z));if(q&&q[2]<d-1.5){m.x=q[0];m.z=q[1]}moverGo(m,g.x,g.z,false);eile(N)}}
 H.act=null;H.lookAt=null;moverStep(m,dt);sidestep(m,dt);abstand(m,dt);
 // Blieb jemand unterwegs stehen (zum Beispiel nach dem Neuladen), geht er noch einmal los, statt vom Bildrand aus zu reden
 if(GS.an&&!m.moving&&!A.moving&&GS.L.includes(N)&&(N.nv||0)<5&&(N.nt=(N.nt||0)+dt)>.5){N.nt=0;if(Math.hypot(m.x-N.gast.x,m.z-N.gast.z)>1.2){N.nv=(N.nv||0)+1;moverGo(m,N.gast.x,N.gast.z,false)}else if(Math.hypot(m.x-A.x,m.z-A.z)>3.8){N.nv=(N.nv||0)+1;GS.L.splice(GS.L.indexOf(N),1);gespraech([N.id])}}
 if(!m.moving){m.tyaw=zugewandt(m,A.x,A.z);if(GS.an){H.lookAt=0;if(GS.wer===N.id)H.act='plaudern'}}
 m.yaw=dampA(m.yaw,m.tyaw,m.moving?10:7,dt);if(HAGEL.an()&&!m.moving&&!H.act)H.act='schutz';poseHuman(H,dt);blob(m.x,m.z,.95*H.s,.8*H.s,m.yaw,H.gy)}
function updNpc(N,dt,t){const H=N.H,m=H.m;if(N.weg){H.grp.visible=N.hit.visible=false;return}if(N.gast){gastSchritt(N,dt);return}
 // Gewitter: alle Nachbarn laufen nach Hause
 {const f=GEWITTER.flucht();if(f!==!!N.fl){N.fl=f;N.planT=f?Math.random()*.9:4+Math.random()*4;if(f){N.v1=N.v1||m.vmax;m.vmax=3.3;N.hold=0}else if(N.v1){m.vmax=N.v1;N.v1=0}}}
 N.planT-=dt;if(N.planT<=0){N.planT=CFG.planEvery+Math.random()*1.5;let p=null;try{p=GAME.npcPlan(N.id,t)}catch(e){}if(p)applyPlan(N,N.fl?{...p,act:'zuhause'}:p,false)}
 {const f=N.plan&&N.plan.tempo||1;if(!N.fl&&f!==(N.tf||1)){m.vmax*=f/(N.tf||1);N.tf=f}}   // eilig oder mit der Schubkarre
 if(N.mode==='gone')return;
 // Wer angesprochen werden soll (Auftrag in der Warteschlange oder offene Karte), bleibt stehen und schaut zur Spielfigur
 N.chk-=dt;if(N.chk<=0){N.chk=.25;let want=false;const q=GAME.queue;if(q)for(let i=0;i<q.length;i++)if(q[i].id===N.pid){want=true;break}
  if(!want)try{const u=UI.state;want=!!u&&u.card===N.pid}catch(e){}
  if(want&&N.hold<.8){const a=AV.H.m;N.hold=.8;N.camLook=false;if(a.area===m.area)N.holdYaw=Math.atan2(a.x-m.x,a.z-m.z);else N.holdYaw=m.yaw}}
 if(N.hold>0){N.hold-=dt;m.v=damp(m.v,0,10,dt);m.tyaw=N.holdYaw}
 // Am Wegweiser reicht es, nah dran zu sein: Steht dort schon jemand, liefe man sonst ewig um ihn herum
 else if(moverStep(m,dt)){N.nah=null;npcArrive(N)}else if(besetzt(N)){N.nah=[N.tx,N.tz];m.moving=false;npcArrive(N)}else if(N.mode==='sign'&&Math.hypot(m.x-N.tr.at[0],m.z-N.tr.at[1])<1.5)npcArrive(N);else sidestep(m,dt)
 m.yaw=dampA(m.yaw,m.tyaw,m.moving&&!(N.hold>0)?10:5,dt);
 // Tätigkeit
 let act=null;const idle=!m.moving||N.hold>0;
 if(idle&&N.mode==='idle'&&N.tact&&N.tact!=='gehen')act=N.nah&&N.nah[0]===N.tx&&N.nah[1]===N.tz&&!FREIST[N.tact]?'stehen':N.tact;
 if(N.wave>0){N.wave-=dt;act='reden'}else if(N.talk>0){N.talk-=dt;act='plaudern'}
 // Plaudern mit Nachbarn in der Nähe
 H.lookAt=null;if(idle&&(act==='stehen'||act===null)&&N.mode==='idle'){for(let i=0;i<NPCS.length;i++){const O=NPCS[i];if(O===N||O.mode!=='idle'||O.H.m.area!==m.area)continue;const dx=O.H.m.x-m.x,dz=O.H.m.z-m.z;
   if(dx*dx+dz*dz<6.5*CFG.scale*CFG.scale){m.tyaw=dampA(m.tyaw,Math.atan2(dx,dz),2,dt);act='plaudern';break}}}
 if(idle&&act!=='sitzen')abstand(m,dt);if(idle&&N.mode==='idle')platzMachen(N,act,dt);
 // Deko-Besuch: das Stück angucken und dabei reden. Kiste: am Stapel hochheben (tun.js), danach heimtragen
 if(idle&&N.mode==='idle'&&N.plan&&N.plan.schau&&!(N.hold>0)){const s=N.plan.schau;m.tyaw=Math.atan2(s[0]-m.x,s[1]-m.z);if(act==='gucken'){const g=GAME.sagt&&GAME.sagt();act=g&&g.id===N.id?'plaudern':null}}
 const hebt=act==='kiste'||act==='parken'||act==='laden'||act==='bueck'?act:'';if(hebt)act='heben';
 if(act==='stehen'||act==='gucken')act=null;
 if(N.hold>0&&N.camLook){const c=WORLD.camera.position;H.lookAt=clamp(wrapA(Math.atan2(c.x-m.x,c.z-m.z)-m.yaw),-.9,.9)}
 H.act=HAGEL.an()&&act!=='sitzen'&&!m.moving?'schutz':act;poseHuman(H,dt);if(TUN.nachbar(N.id,H,dt,hebt))N.planT=0;blob(m.x,m.z,.95*H.s,.8*H.s,m.yaw,H.gy)}

/* ---------- ZIMMERLEUTE ----------
   Solange an einem Gebäude gebaut wird, arbeiten zwei Zimmerleute aus dem Dorf am Gerüst (am 23.12.2026 abgenommen): einer schlägt Holznägel ein,
   der andere trägt Bretter vom Stapel ans Gerüst. Ist der Bau fertig, winken sie und gehen. */
const ZL={L:[],id:null,chk:0,nagel:null,pfahl:null};
function zlFrei(o,area){// belegte Stellen aus Gebäude und Gerüst, Raster 25 cm, alles zwischen Knie und Hut (Kopf reicht bis 2,6 m)
 const c=.25,R=Math.max(o.w||2,o.d||2)/2+4,N=Math.ceil(2*R/c),B=new Uint8Array(N*N),v=[new THREE.Vector3(),new THREE.Vector3(),new THREE.Vector3()],G=grid(area),set=(x,y,z)=>{if(y<.25||y>2.55)return;const i=Math.floor((x-o.x+R)/c),k=Math.floor((z-o.z+R)/c);if(i>=0&&k>=0&&i<N&&k<N)B[i+N*k]=1};
 for(const[g,M]of WORLD.teile(o.id,true)){const p=g.attributes.position,ix=g.index,n=(ix?ix.count:p.count)/3|0;for(let t=0;t<n;t++){for(let i=0;i<3;i++)v[i].fromBufferAttribute(p,ix?ix.getX(t*3+i):t*3+i).applyMatrix4(M);if(Math.max(v[0].y,v[1].y,v[2].y)<.25||Math.min(v[0].y,v[1].y,v[2].y)>2.55)continue;
  const m=Math.min(60,Math.max(1,Math.ceil(v[0].distanceTo(v[1])/.2))),q=Math.min(60,Math.max(1,Math.ceil(v[0].distanceTo(v[2])/.2)));for(let a=0;a<=m;a++)for(let b=0;b<=q;b++){const s=a/m,r=b/q;if(s+r>1.001)continue;set(v[0].x+(v[1].x-v[0].x)*s+(v[2].x-v[0].x)*r,v[0].y+(v[1].y-v[0].y)*s+(v[2].y-v[0].y)*r,v[0].z+(v[1].z-v[0].z)*s+(v[2].z-v[0].z)*r)}}}
 return(x,z,r=.5)=>{if(!inGrid(G,x,z)||G.raw[cellAt(G,x,z)])return false;const i=Math.floor((x-o.x+R)/c),k=Math.floor((z-o.z+R)/c),q=Math.ceil(r/c);for(let a=-q;a<=q;a++)for(let b=-q;b<=q;b++){if(a*a+b*b>q*q+.5)continue;const u=i+a,w=k+b;if(u>=0&&w>=0&&u<N&&w<N&&B[u+N*w])return false}return true}}
// Kotten und Beet flicken am ersten Tag Heinz und du selbst, die Zimmerleute kommen erst zur Scheune: Solange er nagelt, ist die Nachbarfigur weg und kommt an derselben Stelle wieder
const heinzBaut=o=>{const t=(o.id==='haus'||o.id==='beet')&&GAME.tut&&GAME.tut();return!!t};
function heinzFrei(){const X=ZL.H&&ZL.H[0],N=NPCID.heinz;if(!X||!N||!N.weg)return;X.da=0;X.mode='weg';X.H.grp.visible=false;N.weg=false;const m=N.H.m,q=X.H.m;m.area=q.area;m.x=q.x;m.z=q.z;m.yaw=m.tyaw=q.yaw;m.v=0;m.moving=false;N.gast={x:m.x,z:m.z};N.bleibt=true;N.mode='idle';npcShow(N,true);ZL.id=null;if(ZL.nagel)ZL.nagel.visible=ZL.pfahl.visible=false;ZL.L=ZL.K||[];ZL.zeit=0}
/* Kalle und Benno kommen über die Wege und gehen über die Wege (Bastian, 27.12.2026: „benno und kalle sollen dann aus dem bild laufen über die wege“).
   ZLWP = Punkte auf den Wegen am Hof, jeden Meter einer. HEIMW = die Einfahrt am Dorf-Wegweiser */
let ZLWP=null;const HEIMW=[-14,37.6],wegPunkte=()=>ZLWP||(ZLWP=LAYOUT.paths.filter(p=>p.area==='hof').flatMap(p=>p.pts.slice(1).flatMap((b,i)=>{const a=p.pts[i],n=Math.max(1,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])));return[...Array(n)].map((_,k)=>[lerp(a[0],b[0],k/n),lerp(a[1],b[1],k/n)])})));
function vomWeg(m,area,u,v,i){if(area!=='hof')return null;const x0=m.x,z0=m.z,L=wegPunkte().filter(p=>{const d=Math.hypot(p[0]-u,p[1]-v);return d>5&&d<34&&!imBild(p[0],p[1],70)&&freiHier(area,p[0],p[1])}).sort((a,b)=>Math.hypot(a[0]-u,a[1]-v)-Math.hypot(b[0]-u,b[1]-v));let p=null;
 for(const[x,z]of L.slice(i*2,i*2+14)){m.x=x;m.z=z;if(moverGo(m,u,v,false)&&Math.hypot(m.path[m.pn*2-2]-u,m.path[m.pn*2-1]-v)<2){p=[x,z,Math.atan2(m.path[2]-x,m.path[3]-z)];m.moving=false;break}m.moving=false}m.x=x0;m.z=z0;return p}
const zlHer=h=>{if(h){if(!ZL.H){const H=mkHuman('heinz',['mallet']);H.m.vmax=1.7;H.walkRef=1.7;H.grp.visible=false;ZL.H=[{H,da:0,mode:'weg',t:0}]}ZL.K=ZL.L;ZL.L=ZL.H;return}if(!ZL.L.length)for(const k of['zimmerer','geselle']){const H=mkHuman(k,k==='zimmerer'?['mallet']:['bohle','mallet']);H.m.vmax=1.7;H.walkRef=1.7;H.grp.visible=false;try{const q=new THREE.Mesh(new THREE.CylinderGeometry(.6,.6,2.1,10),MAT.hit);q.position.y=1.05;H.grp.add(q);WORLD.addPickable(q,'bau:'+(k==='zimmerer'?0:1))}catch(e){}ZL.L.push({H,da:0,mode:'weg',t:0})}};
// Wird gerade nicht gebaut, kommen Kalle und Benno zum Gespräch dazu und gehen danach wieder
// Steht die Figur auf dem Feld, zählt für die Wege der anderen der freie Platz daneben
// Steht jemand hier hinter einem Haus, Baum oder Kasten? Baumkronen ragen weiter als ihr Stamm
const deckung=area=>{const L=GAME.objects().filter(o=>o.area===area&&(o.h||0)>1).concat(WORLD.hindernisse().map(id=>WORLD.hindernis(id)).filter(h=>h&&(h.h||0)>1));return(x,z)=>L.some(q=>Math.abs(q.x-x)<(q.w||2)/2+((q.h||1)>=3&&!q.w?1.3:.7)&&q.z+(q.d||2)/2>z&&q.z-(q.d||2)/2-z<2+(q.h||1)*.5)};
// Dasselbe mit den großen Bäumen: Die Kamera schaut schräg von oben, eine Krone verdeckt darum auch, wer einige Schritte dahinter steht (Jarvis, 29.12.2026: an der Brücke sah man nur Blätter)
const kronen=area=>{const L=WORLD.baeume(area).map(p=>{const s=p.s||1,b=/busch|beere|immer/.test(p.k);return{x:p.x,z:p.z,r:(b?1.1:/fichte|kiefer/.test(p.k)?1.6:p.k==='weide'?3.6:2.2)*s,h:(b?1.2:p.k==='weide'?7:6)*s}});
 // Blick von Kopf und Bauch zur Kamera (33 Grad hoch, gut zehn Meter weg): Geht er durch die Krone? Vorher galt halb der Hof als verdeckt, dann blieb man einfach hinter dem Baum stehen (Jarvis, 29.12.2026)
 return(x,z)=>L.some(q=>{const m=q.h*.55,H=q.h*.47,R=q.r+.3;if(q.z+R<z||Math.abs(q.x-x)>R)return false;const X=((q.x-x)/R)**2;for(const y of[.8,1.7])for(let d=.4;d<10.4;d+=.4)if(X+((z+d-q.z)/R)**2+((y+.65*d-m)/H)**2<1)return true;return false})};
/* Wer verdeckt steht, geht für das Gespräch ein paar Schritte ins Freie (Jarvis, 27.12.2026: am Briefkasten sah man weder Kalle noch sich selbst). Nur im freien Spiel, die Einführung hat ihre festen Plätze */
function insFreie(A,wv=1){if(A.area!=='hof'&&A.area!=='wald'||AV.res||GAME.tut&&GAME.tut())return null;const v0=deckung(A.area),v1=kronen(A.area),v2=(x,z)=>[.7,1.2,1.7].some(d=>[-.3,.3].some(q=>WORLD.hochBei(A.area,x+q,z+d)>1)),v=(x,z)=>v0(x,z)||v1(x,z)||v2(x,z);const G=grid(A.area),gut=(x,z)=>freiHier(A.area,x,z)&&!v(x,z),
  hin=(x,z,r)=>{if(lineCost(G,A.x,A.z,x,z,true)>=0)return true;const m=hin.m||(hin.m=mkMover(A.area,A.x,A.z,1));m.x=A.x;m.z=A.z;let L=0;if(!moverGo(m,x,z,false)||Math.hypot(m.path[m.pn*2-2]-x,m.path[m.pn*2-1]-z)>1)return false;for(let i=1;i<m.pn;i++)L+=Math.hypot(m.path[i*2]-m.path[i*2-2],m.path[i*2+1]-m.path[i*2-1]);return L<r*1.7+3},   // auch um die Ecke, aber kein großer Umweg
  // Reden mehrere mit, muss für jeden Platz sein, sonst stehen sie ineinander (Jarvis, 29.12.2026: Martina, Heinz und Werner am Backhaus)
  passt=(x,z)=>{const L=gut(x-1.9,z),R=gut(x+1.9,z);return wv<2?L||R:L&&R&&(wv<3||gut(x-3.6,z)||gut(x+3.6,z))};if(!v(A.x,A.z)&&(wv<2||passt(A.x,A.z)))return null;for(let n=0;n<3;n++)for(const r of[1.5,2.2,3,4,5,6.5,8,9.5,11])for(let i=0;i<16;i++){const w=i%2?-(i+1)/2:i/2,x=A.x+Math.sin(w*.3927)*r,z=A.z+Math.cos(w*.3927)*r;if(!freiHier(A.area,x,z)||v(x,z)||n<2&&!(n?gut(x-1.9,z)||gut(x+1.9,z):passt(x,z)&&gut(x-1.9,z)&&gut(x+1.9,z))||!hin(x,z,r))continue;return[x,z]}return null}
const freiStart=A=>{if(GS.ort)return GS.ort;const G=grid(A.area);if(inGrid(G,A.x,A.z)&&!G.raw[cellAt(G,A.x,A.z)])return[A.x,A.z];const p=cellXZ(G,nearestFree(G,A.x,A.z));return[p.x,p.z]};
// Startplatz außerhalb des Bildes für jemanden, der nach u,v kommen soll. f = Richtung, aus der er am liebsten kommt, i = der wievielte
// Nächste freie Stelle knapp außerhalb des Bildes, von der ein gerader Weg nach (u,v) führt. f = am liebsten aus dieser Richtung
const rest=m=>{let L=0;for(let i=1;i<m.pn;i++)L+=Math.hypot(m.path[i*2]-m.path[i*2-2],m.path[i*2+1]-m.path[i*2-1]);return L};
function amRand(m,area,u,v,f){const G=grid(area),x0=m.x,z0=m.z;let b=null,bl=1e9;for(let r=2.5;r<15&&r<bl;r+=.7)for(let k=0;k<24;k++){const w=f+(k%2?1:-1)*Math.ceil(k/2)*.262,x=u+Math.sin(w)*r,z=v+Math.cos(w)*r;if(!freiHier(area,x,z)||imBild(x,z,40))continue;let l=r;if(lineCost(G,x,z,u,v,true)<0){m.x=x;m.z=z;const ok=moverGo(m,u,v,false)&&Math.hypot(m.path[m.pn*2-2]-u,m.path[m.pn*2-1]-v)<1;l=ok?rest(m):1e9;m.moving=false}if(l<bl){bl=l;b=[x,z,l]}}m.x=x0;m.z=z0;return b}
function vonAussen(m,area,u,v,f,i){const G=grid(area),x0=m.x,z0=m.z;let p=null;
 for(let r=5;r<21&&!p;r+=1.5)for(let k=0;k<14&&!p;k++){const w=f+(k%2?1:-1)*Math.ceil(k/2)*.45+i*.1,x=u+Math.sin(w)*r,z=v+Math.cos(w)*r;if(freiHier(area,x,z)&&!imBild(x,z,60)&&lineCost(G,x,z,u,v,true)>=0)p=[x,z,w+PI]}
 // kein gerader Weg frei: einmal ums Hindernis herum
 for(let r=6;r<26&&!p;r+=2)for(let k=0;k<16&&!p;k++){const w=k/16*TAU,x=u+Math.sin(w)*(r+i*1.6),z=v+Math.cos(w)*(r+i*1.6);if(!freiHier(area,x,z)||imBild(x,z,60))continue;m.x=x;m.z=z;if(moverGo(m,u,v,false)&&Math.hypot(m.path[m.pn*2-2]-u,m.path[m.pn*2-1]-v)<2)p=[x,z,Math.atan2(m.path[2]-x,m.path[3]-z)];m.moving=false}
 for(let r=28;r<52&&!p;r+=3)for(let k=0;k<20&&!p;k++){const w=k/20*TAU,x=u+Math.sin(w)*r,z=v+Math.cos(w)*r;if(!freiHier(area,x,z)||imBild(x,z,60))continue;m.x=x;m.z=z;if(moverGo(m,u,v,false)&&Math.hypot(m.path[m.pn*2-2]-u,m.path[m.pn*2-1]-v)<2)p=[x,z,Math.atan2(m.path[2]-x,m.path[3]-z)];m.moving=false}
 m.x=x0;m.z=z0;return p}
function zlGast(gleich){if(ZL.id&&!(WORLD.geruestDa?WORLD.geruestDa():[]).some(q=>q.id===ZL.id))zlEnde();if(ZL.id)return;zlHer();bennoFrei(ZL.L[1]);const A=AV.H.m,Y=WORLD.camAngles().yaw*PI/180,rx=Math.cos(Y),rz=-Math.sin(Y),vx=Math.sin(Y),vz=Math.cos(Y),nah=GS.L.map(N=>[N.gast.x,N.gast.z]),G=grid(A.area),verdeckt=deckung(A.area),quer=(m,x,z)=>{const u=x-m.x,w=z-m.z,l=u*u+w*w||1,k=clamp(((A.x-m.x)*u+(A.z-m.z)*w)/l,0,1);return Math.hypot(m.x+u*k-A.x,m.z+w*k-A.z)<1.1},sx=p=>(p[0]-S0[0])*rx+(p[1]-S0[1])*rz,S0=freiStart(A);if(LF.an)nah.push([LF.G.position.x,LF.G.position.z]);
 const s0=nah.length&&(nah[0][0]-S0[0])*rx+(nah[0][1]-S0[1])*rz>0?-1:1;
 ZL.L.forEach((X,i)=>{const da=X.da&&X.H.m.area===A.area&&X.H.grp.visible&&X.mode!=='flucht';if(da&&X.mode==='gast'&&Math.hypot(X.H.m.x-A.x,X.H.m.z-A.z)<4.6){nah.push([X.H.m.x,X.H.m.z]);return}let b=null,bs=1e9;for(const s of[s0,-s0])for(const r of[1.9,2.3,2.8,3.3,3.8,4.4,5])for(const k of[0,.25,.5,-.2,-.4,.9,-.6,-.8,-1.05,1.2]){const x=S0[0]+(rx*Math.cos(k)*s+vx*Math.sin(k))*r,z=S0[1]+(rz*Math.cos(k)*s+vz*Math.sin(k))*r;
   if(!freiHier(A.area,x,z)||nah.some(p=>Math.hypot(p[0]-x,p[1]-z)<1.35)||lineCost(G,S0[0],S0[1],x,z,true)<0)continue;// Benno steht seitlich weiter hinten, niemand verdeckt den anderen
   const q=[x,z],w=r+Math.abs(k-(i?-.4:0))*1.6+(s===s0?0:2)+(i&&k>.2?2:0)+(verdeckt(x,z)?9:0)+(da&&quer(X.H.m,x,z)?1.6:0)+(Math.abs(sx(q))<1?3:0)+(nah.some(p=>Math.abs(sx(p)-sx(q))<1.25&&!(LF.an&&p[0]===LF.G.position.x))?4.5:0);if(w<bs){bs=w;b=[x,z,s]}}
  // Zur Not irgendein freier Platz in der Nähe: Wer spricht, ist auch da
  if(!b)for(const r of[2.4,3,3.8,4.6,5.4])for(let i=0;i<16&&!b;i++){const w=i*PI/8,x=S0[0]+Math.cos(w)*r,z=S0[1]+Math.sin(w)*r;if(freiHier(A.area,x,z)&&!nah.some(p=>Math.hypot(p[0]-x,p[1]-z)<1.2)&&imBild(x,z,-60))b=[x,z,sx([x,z])<0?-1:1]}
  if(!b)return;nah.push(b);const H=X.H,m=H.m;if(da){X.rein=0;X.v0=0;X.mode='gast';X.t=0;setProps(H,null);H.act=null;m.vmax=Math.hypot(b[0]-m.x,b[1]-m.z)>5?2.8:1.9;X.um=0;X.zu=[b[0],b[1]];heimWeg(X,b[0],b[1],1);return}m.area=A.area;let q=gleich?[b[0],b[1]]:A.area===WORLD.area&&imBild(b[0],b[1],30)?vomWeg(m,A.area,b[0],b[1],i)||vonAussen(m,A.area,b[0],b[1],Math.atan2(b[0]-S0[0],b[1]-S0[1]),i):null;const weit=!!q&&!gleich;for(const r of[5,3.5,2])for(const w of[0,.5,-.5]){const x=b[0]+(rx*Math.cos(w)*b[2]+vx*Math.sin(w))*r,z=b[1]+(rz*Math.cos(w)*b[2]+vz*Math.sin(w))*r;if(!q&&freiHier(A.area,x,z)&&lineCost(G,x,z,b[0],b[1],true)>=0)q=[x,z]}q=q||b;
  m.area=A.area;m.x=q[0];m.z=q[1];m.v=0;m.moving=false;m.yaw=m.tyaw=q[2]!==undefined?q[2]:gleich?zugewandt(m,A.x,A.z):Math.atan2(b[0]-q[0],b[1]-q[1]);m.vmax=weit?clamp(Math.hypot(b[0]-q[0],b[1]-q[1])/3.2,2.2,4.2):1.7;X.rein=0;X.v0=0;X.da=1;X.mode='gast';X.t=0;setProps(H,null);H.act=null;H.actT=0;H.grp.visible=true;X.um=0;X.zu=[b[0],b[1]];heimWeg(X,b[0],b[1],1)})}
/* Aufräumen nach dem Essen (Film „abend“): glut 0…1, topf und sitze (Liste, welche Baumstümpfe noch stehen; 0 = keiner) */
function feuer({glut=1,topf=true,sitze=null,kohle=0}={}){LF.glut=glut;if(!LF.G)return;LF.kohle=kohle;LF.KO.visible=kohle>0;LF.K.visible=!!topf;if(LF.B)LF.B.rotation.y=sitze===0?1.12:0;if(LF.S)LF.S.children.forEach((q,i)=>q.visible=sitze===null||!!(sitze&&sitze[i]));for(const{q}of LF.f)q.visible=glut>.02;LF.gl.visible=glut>.02}
/* Lagerfeuer mit Suppenkessel für den ersten Abend auf dem Hof (Einführung) */
const LF={glut:1,G:null,t:0,f:[],an:false};
function lagerfeuer(an,fest,topf=true){LF.an=!!an;if(!an){if(LF.G)LF.G.visible=false;return}const A=AV.H.m,Y=WORLD.camAngles().yaw*PI/180;
 if(!LF.G){const G=LF.G=new THREE.Group(),M=(c,o)=>new THREE.MeshLambertMaterial({color:c,...o}),add=(g,m,x,y,z,rx,ry,rz)=>{const q=new THREE.Mesh(g,m);q.position.set(x,y,z);q.rotation.set(rx||0,ry||0,rz||0);q.castShadow=true;q.raycast=()=>{};G.add(q);return q},st=[M('#8b8680'),M('#a39c92'),M('#746f6a')],wd=[M('#6d4a2f'),M('#855c3a')],ei=M('#3b3a40'),ir=M('#57565f');
  for(let i=0;i<11;i++){const a=i/11*TAU,q=add(new THREE.IcosahedronGeometry(.15+.035*(i%3),1),st[i%3],Math.sin(a)*.62,.07,Math.cos(a)*.62,i,i*2,i*.7);q.scale.set(1.15,.78,.95)}
  add(new THREE.CylinderGeometry(.55,.58,.04,18),M('#3a2c26'),0,.02,0);
  for(let i=0;i<5;i++){const a=i/5*TAU;add(new THREE.CylinderGeometry(.06,.075,.8,9),wd[i%2],Math.sin(a)*.2,.2,Math.cos(a)*.2,Math.cos(a)*1.05,0,-Math.sin(a)*1.05)}
  /* Dreibein: höher und so gedreht, dass die Stangen weit am Topf vorbeigehen und keine vor ihm steht (Bastian, 28.12.2026: „Die Stöcker gehen durch den Topf“) */
  const nB=G.children.length;for(let i=0;i<3;i++){const a=i/3*TAU+3.18,L=2.62,k=.42;add(new THREE.CylinderGeometry(.035,.045,L,8),wd[1],Math.sin(a)*L*.5*Math.sin(k),L*.5*Math.cos(k),Math.cos(a)*L*.5*Math.sin(k),-Math.cos(a)*k,0,Math.sin(a)*k)}
  for(const y of[2.29,2.335,2.38])add(new THREE.TorusGeometry(.075+(2.38-y)*.35,.02,6,14),wd[0],0,y,0,PI/2);const kt=(a,b)=>{const n=Math.round((b-a)/.062);for(let i=0;i<n;i++){const q=add(new THREE.TorusGeometry(.026,.008,5,10),ir,0,a+(i+.5)*(b-a)/n,0,0,i%2*PI/2);q.scale.y=1.45}};kt(1.57,2.3);
  /* eigene Gruppe: Nach dem Aufräumen steht es etwas gedreht, damit beim Löschen keine Stange an die Hände kommt */LF.B=new THREE.Group();for(const q of G.children.slice(nB))LF.B.add(q);G.add(LF.B);const n0=G.children.length;const pr=[[0,0],[.2,.01],[.32,.1],[.36,.24],[.33,.38],[.31,.42],[.345,.45],[.31,.46],[.29,.42],[.3,.36]].map(p=>new THREE.Vector2(...p));add(new THREE.LatheGeometry(pr,22),M('#3b3a40',{side:THREE.DoubleSide}),0,.82,0);
  add(new THREE.CircleGeometry(.3,20).rotateX(-PI/2),M('#b5772e'),0,1.19,0);LF.E=FILM.eintopf(.27,1.194,22);G.add(LF.E);
  add(new THREE.TorusGeometry(.32,.014,6,20,PI),ir,0,1.26,0);LF.K=new THREE.Group();for(const q of G.children.slice(n0))LF.K.add(q);G.add(LF.K);
  const cv=document.createElement('canvas');cv.width=cv.height=64;const c=cv.getContext('2d'),g=c.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,190,90,.85)');g.addColorStop(.35,'rgba(255,140,50,.4)');g.addColorStop(1,'rgba(255,110,30,0)');c.fillStyle=g;c.fillRect(0,0,64,64);
  const gl=new THREE.Mesh(new THREE.PlaneGeometry(8,8).rotateX(-PI/2),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(cv),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4}));gl.position.y=.02;gl.raycast=()=>{};gl.renderOrder=2;G.add(gl);LF.gl=gl;
  const fl=[[0,0],[.13,.1],[.17,.24],[.12,.42],[.05,.6],[0,.72]].map(p=>new THREE.Vector2(...p)),fg=new THREE.LatheGeometry(fl,12);[['#ff7a1c',1,0,0],['#ff9a2a',.8,.14,.07],['#ff8a22',.75,-.13,.08],['#ffd75a',.6,.02,.1],['#ffb63a',.6,.04,-.13]].forEach(([co,k,x,z],i)=>{const q=new THREE.Mesh(fg,new THREE.MeshBasicMaterial({color:co,transparent:true,opacity:i===3?.95:.8,depthWrite:false,toneMapped:false}));q.position.set(x,.08,z);q.raycast=()=>{};q.renderOrder=3+i;G.add(q);LF.f.push({q,k,p:i*1.7})});
  WORLD.scene.add(G)}
 /* Glut zwischen den Scheiten, wenn die Flammen gelöscht sind: glimmt nach und wird dunkel */
 if(!LF.KO){const KO=LF.KO=new THREE.Group();LF.G.add(KO);KO.visible=false;for(let i=0;i<13;i++){const a=i*2.4,r=.07+.022*i,q=new THREE.Mesh(new THREE.IcosahedronGeometry(.035+.012*(i%3),1),new THREE.MeshBasicMaterial({color:'#ff7a2a'}));q.position.set(Math.sin(a)*r,.06+.1*(1-r/.36)+(i%2)*.03,Math.cos(a)*r);q.scale.y=.7;q.raycast=()=>{};KO.add(q)}}
 // Fester Platz (erster Abend): dazu vier Baumstümpfe zum Sitzen, die auch nach dem Film stehen bleiben
 if(fest&&!LF.S){const S=LF.S=new THREE.Group(),M=(c,o)=>new THREE.MeshLambertMaterial({color:c,...o}),ri=M('#7a5132'),ho=M('#d9ae77'),jr=M('#a97a48');fest[2].forEach((p,i)=>{const G=new THREE.Group();G.position.set(p[0]-fest[0],0,p[1]-fest[1]);G.rotation.y=i*1.3;const add=(g,m,x,y,z,rx=0,sx=1,sy=1,sz=1)=>{const q=new THREE.Mesh(g,m);q.position.set(x,y,z);q.rotation.x=rx;q.scale.set(sx,sy,sz);q.castShadow=q.receiveShadow=true;q.raycast=()=>{};G.add(q)};
   const g=new THREE.CylinderGeometry(.27,.32,.5,40,4),a=g.attributes.position;for(let k=0;k<a.count;k++){const x=a.getX(k),z=a.getZ(k),l=Math.hypot(x,z),w=Math.atan2(z,x);if(l>.1){const f=1+.03*Math.abs(Math.sin(w*9))+.1*Math.pow(Math.max(0,Math.sin(w*2.5+i)),6)*Math.max(0,.1-a.getY(k));a.setX(k,x*f);a.setZ(k,z*f)}}g.computeVertexNormals();add(g,ri,0,.25,0);add(new THREE.CylinderGeometry(.255,.262,.022,32),ho,0,.505,0);for(const r of[.08,.15,.21])add(new THREE.TorusGeometry(r,.005,5,30),jr,0,.517,0,PI/2);
   for(let k=0;k<4;k++){const w=k*1.6+i;add(new THREE.SphereGeometry(.09,12,8),ri,Math.sin(w)*.29,.045,Math.cos(w)*.29,0,.9,.65,.9)}S.add(G)});LF.G.add(S)}
 if(LF.S)LF.S.visible=!!fest;LF.K.visible=topf;let b=fest||null;for(const r of[2.1,2.6,3.1])for(const k of[0,.35,-.35,.7,-.7]){const x=A.x+Math.sin(Y+k)*r,z=A.z+Math.cos(Y+k)*r;if(!b&&freiHier(A.area,x,z)&&![[.8,0],[-.8,0],[0,.8],[0,-.8]].some(d=>!freiHier(A.area,x+d[0],z+d[1])))b=[x,z]}
 if(!b){LF.an=false;return}feuer({topf});LF.G.position.set(b[0],WORLD.hoehe?WORLD.hoehe(A.area,b[0],b[1]):0,b[1]);LF.G.visible=true}
// Freier Platz für den Abend: vor dem Kotten, mit Platz fürs Feuer davor
/* Einführung: Die kalte Feuerstelle mit dem Dreibein steht am Morgen noch da, bis Heinz sie abholt (Bastian, 29.12.2026: „Ist die Feuerstelle einfach über Nacht despawned?“). Man geht um sie herum */
function feuerstelle(ort,raeum){if(raeum){LF.raeum=!!LF.steht;return}const da=!!ort;LF.raeum=false;if(da===!!LF.steht)return;lagerfeuer(da,ort);LF.steht=da?ort:null;if(da)feuer({glut:0,topf:0,sitze:0});markGrid('hof')}
function feuerPlatz(){const h=LAYOUT.byId.haus,x0=h.x,z0=h.z+h.d/2+2.2,ok=(x,z)=>freiHier('hof',x,z)&&freiHier('hof',x+.7,z)&&freiHier('hof',x-.7,z);let b=null,bs=1e9;for(let x=x0-5;x<=x0+7;x+=.5)for(let z=z0-.6;z<=z0+4;z+=.4){if(!ok(x,z)||!ok(x-1.9,z)||!ok(x+1.9,z)||!ok(x,z+2.1)||!freiHier('hof',x,z+2.9))continue;const w=Math.abs(x-x0-1)+Math.abs(z-z0-1)*1.3;if(w<bs){bs=w;b=[x,z]}}return b}
function updFeuer(dt){if(!LF.an)return;/* Heinz räumt sie weg, während man Steine sammelt: verschwindet nur, wenn gerade niemand hinsieht */if(LF.raeum&&LF.steht&&!imBild(LF.steht[0],LF.steht[1],70)&&!imBild(LF.steht[0],LF.steht[1]-1.5,70))feuerstelle(null);if(!LF.an)return;LF.t+=dt;const t=LF.t,gu=LF.glut;LF.f.forEach(({q,k,p})=>{const w=Math.sin(t*7+p)*.12+Math.sin(t*12.7+p*2)*.07;q.scale.set(k*(1-w*.5)*gu,k*(1+w)*gu,k*(1-w*.5)*gu);q.rotation.set(Math.sin(t*4+p)*.08,t*.6+p,Math.sin(t*5.3+p)*.1)});if(LF.KO&&LF.KO.visible)LF.KO.children.forEach((q,i)=>{const k=clamp(LF.kohle*1.5-(i*.618%1)*.5,0,1)*(.8+.2*Math.sin(t*5+i));q.material.color.setRGB(.05+.95*k,.035+.27*k*k,.03+.03*k)});LF.gl.material.opacity=(.75+Math.sin(t*9)*.05+Math.sin(t*5.1)*.06)*gu}
// Kein Platz an der Wand: neben dem Gerüst einen Pfahl einschlagen
function pfahlPlatz(o,area,frei,weg,hb,vonHeinz){const A=AV.H.m;
  // Nicht mit dem Fuß im Baumstamm, und der Pfahl steht frei im Bild, nicht hinter Brettern (Jarvis, 29.12.2026: Benno am Hofstand). In der Einführung bleiben die abgenommenen Plätze
  const eng=!hb&&!(GAME.tut&&GAME.tut()),hoch=(x,z)=>WORLD.hochBei(area,x,z),luft=(x,z)=>!eng||[-.5,0,.5].every(a=>[-.5,0,.5].every(b=>!WORLD.isBlocked(area,x+a,z+b)&&hoch(x+a,z+b)<.45)),sicht=(u,v)=>!eng||[-.3,.3].every(a=>[0,.5,1,1.5].every(b=>hoch(u+a,v+b)<.45)),
  hint=(x,z)=>eng&&Math.abs(x-o.x)<o.w/2+.9&&z<o.z+o.d/2+.6&&z>o.z-o.d/2-5?5:0;   // hinter dem Haus und seinem Gerüst sieht man ihn nicht
  const T2=HMASS.klopfen,rw=o.w/2,rd=o.d/2;let bs=1e9,h=null;for(let i=0;i<40;i++)for(const r of eng?[.7,1.2,1.8,2.4,3,3.6]:[1.2,1.8,2.4,3,3.6]){const a=i/40*TAU,sx=Math.sin(a),sz=Math.cos(a),k=Math.min((rw+r)/Math.max(.01,Math.abs(sx)),(rd+r)/Math.max(.01,Math.abs(sz))),x=o.x+sx*k,z=o.z+sz*k;if(sz<-.75||!frei(x,z,.5)||!luft(x,z)||weg.some(p=>Math.hypot(p[0]-x,p[1]-z)<(hb?3.2:1.9)))continue;const vh=vonHeinz?Math.hypot(vonHeinz[0]-x,vonHeinz[1]-z)*.5:0;
   for(let j=0;j<8;j++){const y=j/8*TAU,s=Math.sin(y),c=Math.cos(y),u=x+s*T2[2]+c*T2[0],v=z+c*T2[2]-s*T2[0];if(!frei(u,v,.3)||!sicht(u,v)||weg.some(p=>Math.hypot(p[0]-u,p[1]-v)<1.1))continue;const w=r+Math.abs(Math.atan2(Math.sin(y-a-PI),Math.cos(y-a-PI)))*.4+(vonHeinz?vh+(A.area===area?Math.hypot(A.x-x,A.z-z)*.6:0):(1-sz)*1.5)+hint(x,z)+hint(u,v);if(w<bs){bs=w;h={x,z,yaw:y,art:'klopfen',w:[u,v],t:[c,-s]}}}}
  return h}
function zlStart(o){const area=o.area||'hof',A=AV.H.m,raum0=zlFrei(o,area),raum=o.id==='brunnen'?(x,z,r)=>raum0(x,z,r)&&BRUNNENBAU.frei(o,x,z,r):raum0,weg=[],strasse=z=>area==='hof'&&Math.abs(z-LAYOUT.road.z)<(LAYOUT.road.w||5)/2+.8,frei=(x,z,r)=>!strasse(z)&&!WORLD.pfuetzeBei(area,x,z,.25)&&raum(x,z,r);
 // Steht die Spielfigur noch im Gerüst, geht sie auf die nächste freie Stelle
 if(A.area===area&&!A.moving&&!AV.anim&&!(hsAn()&&GAME.wartetBau&&GAME.wartetBau(o.id))&&!raum(A.x,A.z,.6)){const y=Math.atan2(o.x-A.x,o.z-A.z),hin=()=>{A.tyaw=Math.atan2(o.x-A.x,o.z-A.z)};let ok=0,not=null;for(let r=.5;r<4.5&&!ok;r+=.5)for(let i=0;i<16&&!ok;i++){const a=y+PI+(i%2?1:-1)*Math.ceil(i/2)/8*PI,x=A.x+Math.sin(a)*r,z=A.z+Math.cos(a)*r;if(!frei(x,z,.65))continue;not=not||[x,z];if(lineCost(grid(area),A.x,A.z,x,z,true)>=0){ok=1;weg.push([x,z]);moverLine(A,x,z);if(!AV.res)AV.res=k=>{if(k)hin()}}}
  if(!ok&&not){plopp(not[0],not[1],o.x,o.z);hin()}}
 if(A.area===area)weg.push([A.x,A.z]);if(DOG.H&&DOG.H.m.area===area)weg.push([DOG.H.m.x,DOG.H.m.z]);
 const hb=heinzBaut(o)&&NPCID.heinz&&!NPCID.heinz.weg;zlHer(hb);
 // Auch wer zu Besuch danebensteht (Heinz), geht aus dem Gerüst heraus auf die nächste freie Stelle
 if(!hb)for(const N of NPCS){const m=N.H.m;if(!N.gast||N.mode==='gone'||m.area!==area||raum(N.gast.x,N.gast.z,.6))continue;let b=null;for(let r=.5;r<5&&!b;r+=.5)for(let i=0;i<16&&!b;i++){const a=i/16*TAU,x=N.gast.x+Math.sin(a)*r,z=N.gast.z+Math.cos(a)*r;if(frei(x,z,.65)&&Math.hypot(x-A.x,z-A.z)>1.3&&lineCost(grid(area),m.x,m.z,x,z,true)>=0)b=[x,z]}if(b){N.gast={...N.gast,x:b[0],z:b[1]};moverLine(m,b[0],b[1])}}
 const da0=hb?[]:ZL.L.map(X=>X.da&&!X.eigen&&X.H.grp.visible&&X.H.m.area===area&&(X.mode==='gast'||X.mode==='winken'&&!X.rein||X.mode==='heim')?[X.H.m.x,X.H.m.z,X.H.m.yaw]:null);if(!hb)for(const N of NPCS)if(N.gast&&N.mode!=='gone'&&N.H.m.area===area)weg.push([N.gast.x,N.gast.z],[N.H.m.x,N.H.m.z]);let vonHeinz=null;if(hb){const N=NPCID.heinz,q=N.H.m;if(N.mode!=='gone'&&N.H.grp.visible&&q.area===area)vonHeinz=[q.x,q.z,q.yaw];N.weg=true;N.gast=null;npcShow(N,false)}
 const Z=ZL.L[0],T=ZL.L[1]&&!ZL.L[1].eigen?ZL.L[1]:{};ZL.id=o.id;   // Benno arbeitet vielleicht gerade allein an der zweiten Baustelle
 const steh0=weg.slice();
 // Träger: gerader freier Weg vor dem Gerüst, sonst daneben
 let W=null;for(const[nx,nz]of[[0,1],[1,0],[-1,0]]){const e0=(nx?o.w:o.d)/2,hb=(nx?o.d:o.w)/2+2;for(let f=e0+.6;f<e0+4.6;f+=.3){let st=null;const zu=u=>{if(st!==null&&u-st>2.6){const L=Math.min(7.5,u-st),q=L-Math.abs(f-e0-1.6)*.7-(nz?0:3.5);if(!W||q>W.q)W={q,a:[st+(u-st-L)/2,f],b:[st+(u-st+L)/2,f],n:[nx,nz]}}st=null};
   for(let u=-hb;u<=hb;u+=.25){const x=o.x+nx*f+nz*u,z=o.z+nz*f-nx*u;if(frei(x,z,.62)&&!weg.some(p=>Math.hypot(p[0]-x,p[1]-z)<1.5)&&!(A.area===area&&Math.abs(x-A.x)<1.4&&z>A.z&&z<A.z+3.2)){if(st===null)st=u}else zu(u-.25)}zu(hb)}}
 const pt=p=>[o.x+W.n[0]*p[1]+W.n[1]*p[0],o.z+W.n[1]*p[1]-W.n[0]*p[0]];
 T.P=W?[pt(W.b),pt(W.a)]:null;T.yaw=W?[Math.atan2(-W.n[0],-W.n[1]),Math.atan2(-W.n[0],-W.n[1])]:[0,0];
 // Liegt an der Baustelle ein Holzstapel, holt er die Bretter dort und bringt sie ans Gerüst
 {const steht=weg.slice(),vor=(x,z)=>steht.some(p=>Math.hypot(p[0]-x,p[1]-z)<1.15)||A.area===area&&Math.abs(x-A.x)<1.1&&z>A.z&&z<A.z+2.6,geht=(x,z,r)=>frei(x,z,r)&&!vor(x,z);let best=null;
  const ziele=[];for(const[nx,nz]of[[0,1],[1,0],[-1,0],[0,-1]]){const e0=(nx?o.w:o.d)/2,hb=(nx?o.d:o.w)/2;for(let u=-hb;u<=hb+.01;u+=.35)for(let f=Math.max(.2,e0-.6);f<e0+2.4;f+=.2){const x=o.x+nx*f+nz*u,z=o.z+nz*f-nx*u;if(geht(x,z,.5)){ziele.push([x,z,Math.atan2(-nx,-nz),f-e0+(nz<0?3:0)]);break}}}
  for(const q of WORLD.lagerBei(o.id))for(const[ex,ez]of[[0,1],[1,0],[-1,0],[0,-1]])for(const a of[.55,.75,.95])for(const k of[0,-.3,.3]){const x=q.x+ex*(q.w/2+a)+ez*k*q.w,z=q.z+ez*(q.d/2+a)+ex*k*q.d;if(!geht(x,z,.38))continue;
   for(const g of ziele){const L=Math.hypot(g[0]-x,g[1]-z);if(L<1.7||L>8)continue;const w=Math.abs(L-3.6)*.5+a+g[3]*.6+(ez<0?1.5:0);if(best&&w>=best.w)continue;let ok=1;for(let i=1,n=Math.ceil(L/.25);i<n&&ok;i++)if(!geht(lerp(x,g[0],i/n),lerp(z,g[1],i/n),.42))ok=0;if(ok)best={w,P:[[x,z],[g[0],g[1]]],yaw:[Math.atan2(-ex,-ez),g[2]]}}}
  if(best){T.P=best.P;T.yaw=best.yaw}}
 // Zimmerer: Wand oder Gerüstpfosten, nicht auf dem Weg des anderen
 if(T.P)for(let i=0;i<=6;i++)weg.push([lerp(T.P[0][0],T.P[1][0],i/6),lerp(T.P[0][1],T.P[1][1],i/6)]);
 let h=hammerPlatz(o,{area,x:o.x,z:o.z+o.d/2,frei:(x,z)=>frei(x,z,.45),weg});
 if(!h)h=pfahlPlatz(o,area,frei,weg,hb,vonHeinz);
 Z.P=h||null;
 // Zweite Stelle: Nach einem Bauabschnitt sieht er sich das Werk an und macht woanders weiter
 Z.Q=null;Z.ab=0;Z.wz=0;Z.um=0;if(h&&!h.beet&&!hb&&h.art==='nageln'){const q=hammerPlatz(o,{area,x:o.x,z:o.z+o.d/2,frei:(x,z)=>frei(x,z,.45)&&Math.hypot(x-h.x,z-h.z)>1.9,weg:weg.concat([[h.w[0],h.w[1]]])});if(q&&q.art==='nageln')Z.Q=q}
 // Am Brunnen hat jeder seinen festen Platz: Kalle mauert, Benno steht an der Winde (brunnenbau.js)
 Z.br=T.br=0;if(o.id==='brunnen'&&!hb){const q=BRUNNENBAU.plaetze(o);h=Z.P={...q.mauer,art:'klopfen',w:[q.mauer.x,q.mauer.z],t:[1,0]};Z.Q=null;Z.br='mauer';T.P=[[q.haspel.x,q.haspel.z],[q.haspel.x,q.haspel.z]];T.yaw=[0,0];T.br='haspel'}
 /* Im Testhof bringen sie ihren eigenen Werkplatz mit (werkplatz.js) */{const wv=area==='hof'?(x,z)=>WEGE.auf(x,z)||WORLD.wegBei(area,x,z)?1:0:null,bs=!hb&&!Z.br&&BAUSPIEL.an(o)&&BAUSPIEL.suche(o,frei,steh0,wv,deckung(area)),q=!bs&&!hb&&!Z.br&&WPLATZ.an(o)&&WPLATZ.suche(o,frei,steh0,wv,deckung(area));const hs=!hb&&!Z.br&&hsAn()?hsStellen(o,area,frei,steh0,!!bs):[];HSG[0]=null;if(hs.length){/* erst an die Wand, die Szene kommt später dazu */WPLATZ.aus();BAUSPIEL.aus(0);HSG[0]={id:o.id,q:bs||null,ph:'haus',t:hs.some(q=>Math.cos(q.yaw)<-.7)?0:14};hsNeu(Z,hs,0,0);h=Z.P;Z.Q=null;if(ZL.L[1]&&!ZL.L[1].eigen){const i=hs.length>1?1:-1;if(i>0){hsNeu(T,hs,i,1);T.P=[[hs[i].x,hs[i].z],[hs[i].x,hs[i].z]];T.yaw=[hs[i].yaw,hs[i].yaw]}else{T.br=0;/* Benno trägt nur Bretter, wo er nicht durch Kalle hindurchmuss */if(T.P){const[a,b]=T.P,q=hs[0],dx=b[0]-a[0],dz=b[1]-a[1],k=clamp(((q.x-a[0])*dx+(q.z-a[1])*dz)/(dx*dx+dz*dz||1),0,1);if(!q.oben&&Math.hypot(a[0]+dx*k-q.x,a[1]+dz*k-q.z)<1.35)T.P=null}}}}else if(bs){/* eigene Szene je Gebäude (bauspiel.js) */WPLATZ.aus();BAUSPIEL.start(o,bs,0);const k=BAUSPIEL.platz(bs,'ba'),b=BAUSPIEL.platz(bs,'bb');h=Z.P={...k,art:'klopfen',w:[bs.x,bs.z],t:[0,1]};Z.Q=null;Z.br='ba';if(ZL.L[1]&&!ZL.L[1].eigen){T.P=[[b.x,b.z],[b.x,b.z]];T.yaw=[b.yaw,b.yaw];T.br='bb'}}else if(q){const k=WPLATZ.platz(q,'wk'),b=WPLATZ.platz(q,'ws');h=Z.P={...k,art:'klopfen',w:[q.x,q.z],t:[0,1]};Z.Q=null;Z.br='wk';if(ZL.L[1]&&!ZL.L[1].eigen){T.P=[[b.x,b.z],[b.x,b.z]];T.yaw=[b.yaw,b.yaw];T.br='ws'}WPLATZ.start(o,q,0,T.br==='ws')}else WPLATZ.aus();if(!bs||hs.length)BAUSPIEL.aus(0)}
 for(const X of ZL.L){if(X.eigen)continue;X.da=0;X.mode='weg';if(!X.P)continue;const m=X.H.m;m.area=area;m.moving=false;m.v=0;if(X===Z){m.x=h.x;m.z=h.z;m.yaw=m.tyaw=h.yaw;Z.t=0}else{m.x=T.P[0][0];m.z=T.P[0][1];m.yaw=m.tyaw=T.yaw[0];T.schritt=0}X.da=1;X.mode='arbeit';X.t=X===Z?-.15:-.35;X.H.grp.visible=true;setProps(X.H,X===Z||X.br==='hs'?['mallet']:null);X.H.act=null;X.H.actT=0}
 // Heinz steht schon da: Er geht von dort zur Wand, statt plötzlich davor zu stehen
 if(vonHeinz&&Z.da){const m=Z.H.m;m.x=vonHeinz[0];m.z=vonHeinz[1];m.yaw=m.tyaw=vonHeinz[2];Z.da=2;Z.mode='kommt';Z.t=0;m.vmax=2.8;moverGo(m,h.x,h.z,false)}
 // Kalle und Benno ebenso, wenn sie vom Gespräch her noch dastehen
 da0.forEach((p,i)=>{const X=ZL.L[i];if(!X||!X.da)return;const m=X.H.m,u=m.x,v=m.z;
  // Sonst kommen sie von außerhalb des Bildes angelaufen, statt vor deiner Nase aufzutauchen
  // Nach dem Gewitter kommen sie wieder aus der Kottentür
  const raus=X.drin&&area==='hof';X.drin=0;if(raus&&!p){const z=(LAYOUT.byId.haus||{}).stand||[0,0];p=[z[0]+(i?-.5:.5),z[1],Math.atan2(u-z[0],v-z[1])]}
  if(!p&&(WORLD.area||'hof')===area&&imBild(u,v,30))p=vomWeg(m,area,u,v,i)||vonAussen(m,area,u,v,Math.atan2(u-o.x,v-o.z),i);
  if(X.br==='hs'&&X.HS&&X.HS.L[X.HS.i].oben){X.mode='arbeit';X.t=0;X.da=1;return}   // oben auf dem Gerüst: taucht im Baustaub auf
  if(!p)return;X.rein=0;X.v0=0;m.x=p[0];m.z=p[1];m.yaw=m.tyaw=p[2];X.da=raus?1:2;X.mode='kommt';X.t=raus?-.3*i:0;X.rest=0;X.hin=[u,v];setProps(X.H,null);m.vmax=clamp(Math.hypot(u-p[0],v-p[1])/3.6,2.4,3.8);moverGo(m,u,v,false)});
 if(T.br==='hs'&&T.HS)T.P=T.HS.L[T.HS.i];
 if(hb&&o.id==='beet')ZL.du={t:0};   // das Beet baut die Figur mit
 if(!ZL.nagel)Object.assign(ZL,nagelNeu());
 ZL.nagel.visible=ZL.pfahl.visible=false}
const nagelNeu=()=>{const mt=new THREE.MeshLambertMaterial({color:'#e2b67c'}),q={nagel:new THREE.Mesh(new THREE.CylinderGeometry(.055,.04,.36,9).rotateX(PI/2).translate(0,0,-.18),mt),pfahl:new THREE.Mesh(new THREE.CylinderGeometry(.09,.08,1.1,9).translate(0,-.55,0),mt)};for(const k of[q.nagel,q.pfahl]){k.raycast=()=>{};k.castShadow=true;k.visible=false;WORLD.scene.add(k)}return q};
/* ZWEI BAUSTELLEN (Bastian, 27.12.2026: ab Level 10 zwei, „Benno ist dann quasi ausgelernt“): Dann schlägt Benno an der zweiten Baustelle allein die Nägel ein.
   X.eigen = seine Baustelle {id,nagel,pfahl,zeit}, X.tp = sein Weg mit den Brettern bei Kalle, dahin kommt er zurück, wenn Kalle noch baut */
function bennoAllein(X,o){const area=o.area||'hof',A=AV.H.m,raum=zlFrei(o,area),weg=[],frei=(x,z,r)=>!(area==='hof'&&Math.abs(z-LAYOUT.road.z)<(LAYOUT.road.w||5)/2+.8)&&!WORLD.pfuetzeBei(area,x,z,.25)&&raum(x,z,r),E={area,x:o.x,z:o.z+o.d/2,frei:(x,z)=>frei(x,z,.45),weg},m=X.H.m;
 for(const H of[AV.H,DOG.H,...NPCS.filter(N=>N.mode!=='gone').map(N=>N.H)])if(H&&H.m.area===area)weg.push([H.m.x,H.m.z]);
 if(!X.br||X.br!=='haspel'){WPLATZ.allein();BAUSPIEL.allein()}let bq=o.id==='brunnen'?BRUNNENBAU.plaetze(o).mauer:null,sq=!bq&&BAUSPIEL.an(o)&&BAUSPIEL.suche(o,frei,weg,area==='hof'?(x,z)=>WEGE.auf(x,z)||WORLD.wegBei(area,x,z)?1:0:null,deckung(area)),wq=!sq&&!bq&&WPLATZ.an(o)&&WPLATZ.suche(o,frei,weg,area==='hof'?(x,z)=>WEGE.auf(x,z)||WORLD.wegBei(area,x,z)?1:0:null,deckung(area)),h=sq?{...BAUSPIEL.platz(sq,'ba'),art:'klopfen',w:[sq.x,sq.z],t:[0,1]}:wq?{...WPLATZ.platz(wq,'wk'),art:'klopfen',w:[wq.x,wq.z],t:[0,1]}:bq?{...bq,art:'klopfen',w:[bq.x,bq.z],t:[1,0]}:hammerPlatz(o,E)||pfahlPlatz(o,area,frei,weg,false,null);if(!h)return;const hz=!bq&&hsAn()?hsStellen(o,area,frei,weg,!!sq):[],tp=X.da&&X.P?{id:ZL.id,P:X.P,yaw:X.yaw,br:X.br,HS:X.HS}:null;
 if(!X.ng)X.ng=nagelNeu();hsWeg(X);HSG[1]=null;if(hz.length){X.tp=tp;hsNeu(X,hz,0,1);h=X.P;X.eigen={id:o.id,zeit:0,...X.ng};X.Q=null;X.ab=X.wz=X.um=0;X.lu=undefined;HSG[1]={id:o.id,q:sq||null,ph:'haus',t:0}}else{X.HS=null;X.tp=X.da&&X.P?{id:ZL.id,P:X.P,yaw:X.yaw,br:X.br}:null;X.br=sq?'ba':wq?'wk':bq?'mauer':0;if(sq)BAUSPIEL.start(o,sq,1);if(wq)WPLATZ.start(o,wq,1);X.eigen={id:o.id,zeit:0,...X.ng};X.P=h;X.Q=null;X.ab=X.wz=X.um=0;X.lu=undefined}
 if(X.br!=='hs'&&h.art==='nageln'){const q=hammerPlatz(o,{...E,frei:(x,z)=>frei(x,z,.45)&&Math.hypot(x-h.x,z-h.z)>1.9,weg:weg.concat([[h.w[0],h.w[1]]])});if(q&&q.art==='nageln')X.Q=q}
 let p=X.da&&m.area===area?[m.x,m.z,m.yaw]:null;m.area=area;if(!p&&(WORLD.area||'hof')===area&&imBild(h.x,h.z,30))p=vomWeg(m,area,h.x,h.z,1)||vonAussen(m,area,h.x,h.z,Math.atan2(h.x-o.x,h.z-o.z),1);
 X.H.act=null;X.H.actT=0;X.H.grp.visible=true;X.rein=0;X.v0=0;
 if(!p){m.x=h.x;m.z=h.z;m.yaw=m.tyaw=h.yaw;m.moving=false;m.v=0;X.da=1;X.mode='arbeit';X.t=-.15;setProps(X.H,['mallet']);return}
 m.x=p[0];m.z=p[1];m.yaw=p[2];X.da=2;X.mode='kommt';X.t=0;X.rest=0;setProps(X.H,null);m.vmax=clamp(Math.hypot(h.x-p[0],h.z-p[1])/7,2.4,4);moverGo(m,h.x,h.z,false)}
/* AM HAUS HÄMMERN (Bastian, 31.12.2026: „sie sollten auch direkt am Gebäude arbeiten … einfaches Hammern würde ja reichen, sie sollten aber nicht beide gleichzeitig synchron die gleichen Bewegungen machen“, wie die Bauarbeiter bei anderen Aufbauspielen):
   Jeder hat seine eigene Stelle an der Wand, schlägt seine Nägel in seinem eigenen Takt ein, sieht sich das Werk an und geht zur nächsten freien Stelle.
   Dazwischen spielen beide einmal ihre Szene neben dem Haus (bauspiel.js), danach geht es an der Wand weiter. X.HS = {L: Stellen, i: welche, n: Nägel hier, sp: Tempo, seit}, HSG[nr] = Ablauf je Baustelle */
let HSM=null;const HSG=[null,null],hsAn=()=>!!(GAME.admin||GAME.probe)&&!(GAME.tut&&GAME.tut());
function obenPlatz(o,L){const A=[],T2=HMASS.klopfen,dr=Math.atan2(-T2[0],T2[2]);for(const b of WORLD.bretter(o.id))for(const[p,r]of L.length%2?[[b.b,b.a],[b.a,b.b]]:[[b.a,b.b],[b.b,b.a]]){/* nie zu zweit auf einem Fleck (Jarvis, 31.12.2026) */if(L.some(q=>Math.hypot(q.x-p[0],q.z-p[1])<1.5))continue;const y=Math.atan2(r[0]-p[0],r[1]-p[1])+dr,s=Math.sin(y),c=Math.cos(y);A.push({x:p[0],z:p[1],yaw:y,art:'klopfen',oben:b.y,w:[p[0]+s*T2[2]+c*T2[0],p[1]+c*T2[2]-s*T2[0]],t:[c,-s]})}return A}
function hsStellen(o,area,frei,weg,szene){const G=grid(area),luft=q=>{/* mit beiden Füßen im Freien: nicht im Blumenkübel oder in der Laterne nebenan */for(let i=0;i<10;i++){const a=i/10*TAU,x=q.x+Math.sin(a)*.42,z=q.z+Math.cos(a)*.42;if(!inGrid(G,x,z)||WORLD.isBlocked(area,x,z))return false}return true};let L=[];const nimm=q=>{if(q&&luft(q)&&!L.some(p=>Math.hypot(p.x-q.x,p.z-q.z)<1.7))L.push(q)};
 const A=hammerPlatz(o,{area,x:o.x,z:o.z+o.d/2,frei:(x,z)=>frei(x,z,.45),weg,alle:1,wand:1})||[];for(const q of A){if(L.length>5)break;nimm(q)}
 /* zu wenig freie Wand: auch an Pfosten vom Gerüst, aber nie weit vor dem Haus */if(L.length<3){const LT=WORLD.leitern(o.id),f0=o.z+(o.d||2)/2,B=hammerPlatz(o,{area,x:o.x,z:f0,frei:(x,z)=>frei(x,z,.45),weg,alle:1})||[];for(const q of B){if(L.length>3)break;if(q.w[1]-f0<1.7&&Math.abs(q.w[0]-o.x)-(o.w||2)/2<1.2&&!LT.some(l=>Math.hypot(l[0]-q.w[0],l[1]-q.w[1])<.95))nimm(q)}}
 // Unten steht alles voll: oben auf dem Gerüst ist immer Platz. Dort schlagen sie einen Pfosten fürs Geländer ein
 if(L.length<2){for(const q of obenPlatz(o,L)){if(L.length>1)break;if(!L.some(p=>Math.hypot(p.x-q.x,p.z-q.z)<1.5))L.push(q)}for(let i=0;i<2&&L.length<2;i++)nimm(pfahlPlatz(o,area,frei,weg.concat(L.map(q=>[q.x,q.z])),false,null));return L}
 // Nur Stellen, die man von der ersten aus auch zu Fuß erreicht
 if(L.length>1){const m=mkMover(area,L[0].x,L[0].z,1);L=L.filter((q,i)=>{if(!i)return true;m.x=L[0].x;m.z=L[0].z;m.moving=false;return moverGo(m,q.x,q.z,false)&&Math.hypot(m.path[m.pn*2-2]-q.x,m.path[m.pn*2-1]-q.z)<.7})}
 /* Vorn ist alles zugestellt und es gibt keine Szene: Einer arbeitet sichtbar vorn auf dem Gerüst, der andere an der Seite */
 if(!szene&&!L.some(q=>Math.cos(q.yaw)<-.7)){const b=obenPlatz(o,L).filter(q=>q.z>o.z+(o.d||2)/2-.6)[0];if(b)L.splice(1,0,b)}return L}
const hsBesetzt=(X,q)=>ZL.L.some(Y=>Y!==X&&Y.da&&Y.HS&&Y.P&&Y.P.x!==undefined&&Math.hypot(Y.P.x-q.x,Y.P.z-q.z)<1.7)||BAUSPIEL.sperrt(X.H.m.area,q.x,q.z)||[AV.H,DOG.H,...NPCS.filter(N=>N.mode!=='gone').map(N=>N.H)].some(H=>H&&H.m.area===X.H.m.area&&!H.m.moving&&Math.hypot(H.m.x-q.x,H.m.z-q.z)<1);
function hsNeu(X,L,i,nr){X.br='hs';X.HS={L,i,n:nr?2:3,sp:nr?1.24:.96,nr};X.P=L[i];X.hin=[L[i].x,L[i].z];if(!X.ng)X.ng=nagelNeu()}
function hsWeg(X){if(X.ng)X.ng.nagel.visible=X.ng.pfahl.visible=false}
function hsGeh(X,q){const m=X.H.m;hsWeg(X);X.P=q;X.hin=[q.x,q.z];X.H.act=null;X.H.lookAt=null;X.mode='kommt';X.t=0;X.rest=0;X.da=2;m.vmax=2.1;setProps(X.H,['mallet']);moverGo(m,q.x,q.z,false)}
function hsWeiter(X){const h=X.HS,m=X.H.m,G=HSG[X.eigen?1:0];h.zahl=(h.zahl||0)+1;
 if(G&&G.ph==='hin'&&!X.P.oben){const r=X.eigen||X===ZL.L[0]?'ba':'bb',p=BAUSPIEL.platz(G.q,r);X.br=r;hsGeh(X,{...p,art:'klopfen',w:[G.q.x,G.q.z],t:[0,1]});setProps(X.H,null);return}
 const n=h.L.length;let k=-1;if(!X.P.oben)for(let j=1;j<n;j++){const i=(h.i+j)%n,q=h.L[i];if(q.oben||hsBesetzt(X,q))continue;/* nur kurze Wege, nicht ums halbe Dorf */const t=HSM||(HSM=mkMover(m.area,0,0,1));t.area=m.area;t.x=m.x;t.z=m.z;t.moving=false;if(!moverGo(t,q.x,q.z,false))continue;let w=0,px=m.x,pz=m.z;const O=ZL.L.find(Y=>Y!==X&&Y.da&&Y.H.m.area===m.area&&!(Y.P&&Y.P.oben));for(let a=0;a<t.pn;a++){if(O)for(let f=.1;f<=1;f+=.1)if(Math.hypot(lerp(px,t.path[a*2],f)-O.H.m.x,lerp(pz,t.path[a*2+1],f)-O.H.m.z)<1)w+=20;/* der andere steht im Weg */w+=Math.hypot(t.path[a*2]-px,t.path[a*2+1]-pz);px=t.path[a*2];pz=t.path[a*2+1]}if(w<11){k=i;break}}h.n=X===ZL.L[0]?2+(h.zahl*7%3>0?1:0):1+h.zahl%3;if(k<0){X.t=0;return}h.i=k;hsGeh(X,h.L[k])}
function hsTakt(X,dt){const H=X.H,m=H.m,h=X.HS,P=X.P,B=X.ng,u=X.t*h.sp,T=ZIM.T*h.n,ruh=u>=T||u<0,n=Math.max(0,Math.floor(u/ZIM.T)),c=u-n*ZIM.T,W=P.art==='nageln',ny=HMASS[P.art][1]+(P.oben||0),q=W?B.nagel:B.pfahl;
 if(P.oben){m.x=P.x;m.z=P.z}H.hoehe=P.oben||0;m.moving=false;m.tyaw=P.yaw;m.v=damp(m.v,0,12,dt);H.festNagel=false;H.act=ruh?null:P.art;if(!ruh&&H.lastAct===P.art)H.prevAct=P.art;if(!ruh)H.actT=u-dt;q.visible=!ruh&&u>.08;
 if(q.visible){const r=nagelSitz(c),s=Math.sin(P.yaw),k=Math.cos(P.yaw);if(W){q.position.set(P.w[0]-s*r,ny,P.w[1]-k*r);q.rotation.y=P.yaw+PI}else q.position.set(P.w[0],ny+r,P.w[1]);q.scale.setScalar(Math.max(.001,sst(0,.15,c)))}
 H.lookAt=ruh?.5*Math.sin((u-T)*2.6+(h.nr?1.5:0)):null;
 if(!ruh&&h.lu!==undefined)for(let i=1;i<3;i++){const z=ZIM.s[i];if(h.lc<z&&c>=z&&h.ln===n){CHARS.staub(P.w[0]-Math.sin(P.yaw)*.12,P.w[1]-Math.cos(P.yaw)*.12,.1,3,'saege',ny-.05);if((X.eigen||ZL).zeit<40&&zlNah(m)&&typeof LIFE!=='undefined')LIFE.play('tipp')}}h.lu=u;h.lc=c;h.ln=n;
 if(u>T+(h.nr?2.3:1.5)*h.sp){h.lu=undefined;hsWeiter(X)}}
// Wer an die Szene geht, wartet dort, bis der andere auch da ist
const hsWartet=X=>{const G=HSG[X.eigen?1:0];return!!G&&(X.br==='ba'||X.br==='bb')&&G.ph==='hin'};
function hsAblauf(dt){for(const nr of[0,1]){const G=HSG[nr];if(!G)continue;const X1=ZL.L[1],L=nr?(X1&&X1.eigen&&X1.eigen.id===G.id?[X1]:[]):ZL.id===G.id?ZL.L.filter(X=>X.da&&!X.eigen):[];if(!L.length){HSG[nr]=null;continue}if(GAME.wartetBau&&GAME.wartetBau(G.id))continue;if(!L.every(X=>X.mode==='arbeit'||X.mode==='kommt'))continue;
  G.t+=dt;const S=BAUSPIEL._s(nr);
  if(G.ph==='haus'){if(G.q&&G.t>22&&!L.some(X=>X.P&&X.P.oben)){const o=GAME.objects().find(q=>q.id===G.id),r=GAME.bauRest(G.id);if(!o||!r||r.rest<26){G.t=12;continue}if(!S||S.id!==G.id)BAUSPIEL.start(o,G.q,nr);G.ph='hin';G.t=0}}
  else if(G.ph==='hin'){if(L.every(X=>(X.br==='ba'||X.br==='bb')&&X.mode==='arbeit')||G.t>25&&L.some(X=>X.br==='ba')){for(const X of L)if(X.br==='hs'){X.br='bb';hsWeg(X);X.mode='arbeit'}G.ph='szene';G.t=0;G.r=S?S.runde:0}}
  else if(!S||S.runde>G.r&&S.t<1&&(S.sz!=='am'||G.t>30)){G.ph='haus';G.t=0;if(S)BAUSPIEL.pausiert(nr);for(const X of L){X.br='hs';X.H.sp=null;X.H.hoehe=0;X.H.act=null;const n=X.HS.L.length;let k=X.HS.i;for(let j=0;j<n;j++){const i=(X.HS.i+j+(X===ZL.L[0]?1:2))%n;if(!hsBesetzt(X,X.HS.L[i])){k=i;break}}X.HS.i=k;hsGeh(X,X.HS.L[k])}}}}
/* Bis die beiden da sind, hämmert deine Figur weiter (Bastian, 31.12.2026: „wenn die eigene Figur mit hammern fertig ist passiert ja gar nichts mehr direkt“). Jede andere Aufgabe und jeder Fingertipp geht vor */
const DW={id:null,t:0,an:0};
// Das Gerüst steht jetzt dort, wo deine Figur gehämmert hat: ein paar Schritte heraus, neben niemanden
function duRaus(id){const o=GAME.objects().find(q=>q.id===id),A=AV.H.m;if(!o||A.moving||(o.area||'hof')!==A.area)return;const raum=zlFrei(o,A.area),G=grid(A.area),y=Math.atan2(o.x-A.x,o.z-A.z),andre=ZL.L.filter(X=>X.da).flatMap(X=>[[X.H.m.x,X.H.m.z]].concat(X.HS?X.HS.L.map(q=>[q.x,q.z]):[]));
 if(raum(A.x,A.z,.7)&&!andre.some(p=>Math.hypot(p[0]-A.x,p[1]-A.z)<1.5))return;
 for(let r=1;r<6;r+=.5)for(let i=0;i<16;i++){const a=y+PI+(i%2?1:-1)*Math.ceil(i/2)/8*PI,x=A.x+Math.sin(a)*r,z=A.z+Math.cos(a)*r;if(!inGrid(G,x,z)||WORLD.isBlocked(A.area,x,z)||!raum(x,z,.75)||BAUSPIEL.sperrt(A.area,x,z)||andre.some(p=>Math.hypot(p[0]-x,p[1]-z)<2)||lineCost(G,A.x,A.z,x,z,true)<0)continue;moverLine(A,x,z);if(!AV.res)AV.res=k=>{if(k)A.tyaw=Math.atan2(o.x-A.x,o.z-A.z)};return}}
function duWarte(dt){if(!hsAn())return;const m=AV.H.m;let id=null;for(const o of GAME.objects())if(GAME.wartetBau&&GAME.wartetBau(o.id)&&(o.area||'hof')===m.area&&Math.hypot(Math.max(0,Math.abs(o.x-m.x)-o.w/2),Math.max(0,Math.abs(o.z-m.z)-o.d/2))<5){id=o.id;break}
 if(!id){if(DW.id){if(DW.raus===undefined){DW.raus=.45;if(DW.an&&AV.doRes&&HST)avatarStop()}DW.raus-=dt;if(DW.raus>0)return;DW.raus=undefined;if(!AV.anim&&!(GAME.queue||[]).length)duRaus(DW.id)}DW.id=null;DW.an=0;DW.aus=0;return}
 if(DW.id!==id)Object.assign(DW,{id,t:0,an:0,aus:0,P:null});if(DW.aus||GS.an||(GAME.queue||[]).length)return;
 if(AV.anim)return;if(m.moving||AV.res){if(DW.P&&DW.geht&&m.moving&&Math.hypot(m.path[m.pn*2-2]-DW.P.x,m.path[m.pn*2-1]-DW.P.z)>.8)DW.aus=1;return}DW.t+=dt;if(DW.t<.12)return;DW.t=0;
 if(!DW.P){const o=GAME.objects().find(q=>q.id===id),nah=HLETZT&&Math.hypot(HLETZT.x-m.x,HLETZT.z-m.z)<1.3,P=nah&&HLETZT.art==='nageln'?HLETZT:nah&&o?{...pfahlBei(m.x,m.z,o),x:m.x,z:m.z}:o&&hammerPlatz(o);HPL=null;if(!P||P.sprung||Math.hypot(P.x-m.x,P.z-m.z)>7){DW.aus=1;return}DW.P={...P,id}}
 if(Math.hypot(DW.P.x-m.x,DW.P.z-m.z)>.4){if(DW.geht>2){DW.aus=1;return}DW.geht=(DW.geht||0)+1;m.vmax=m.vmax||2;moverGo(m,DW.P.x,DW.P.z,false);AV.res=()=>{};return}
 DW.an=1;HPL={...DW.P};avatarDo('bauen',ZIM.T*2-.05)}
function bennoFrei(X){if(!X)return;hsWeg(X);if(!X.eigen)return;X.HS=null;X.eigen.nagel.visible=X.eigen.pfahl.visible=false;X.eigen=null;X.Q=null;X.P=null;X.br=0;X.lu=undefined}
// Seine Baustelle ist fertig: zurück zu Kalle, wenn der noch baut, sonst winken und nach Hause
function bennoFertig(X){const T=X.tp,zu=T&&ZL.id&&T.id===ZL.id&&X.da&&X.mode!=='flucht',m=X.H.m;bennoFrei(X);if(!X.da||X.mode==='flucht')return;setProps(X.H,null);X.H.act=null;X.t=0;m.moving=false;
 if(zu){X.P=T.P;X.yaw=T.yaw;X.br=T.br||0;X.HS=T.HS||null;if(X.br==='bb'&&HSG[0]&&X.HS&&HSG[0].ph==='haus'){X.br='hs';X.P=X.HS.L[X.HS.i]}X.hin=X.P.x!==undefined?[X.P.x,X.P.z]:T.P[0].slice();X.schritt=0;X.st=0;X.rest=0;X.mode='kommt';m.vmax=clamp(Math.hypot(X.hin[0]-m.x,X.hin[1]-m.z)/7,2.4,4);moverGo(m,X.hin[0],X.hin[1],false)}
 else{m.vmax=1.7;X.mode='winken';const c=WORLD.camera.position;m.tyaw=Math.atan2(c.x-m.x,c.z-m.z)}}
function zlEnde(){HSG[0]=null;for(const X of ZL.L)if(!X.eigen)hsWeg(X);if(ZL.H&&ZL.L===ZL.H){heinzFrei();return}for(const X of ZL.L)if(X.da&&!X.eigen&&(X.mode==='arbeit'||X.mode==='kommt')){if(X.mode==='kommt'){X.rest=0;X.H.m.vmax=1.7}X.mode='winken';X.t=0;X.H.m.moving=false;setProps(X.H,null);const c=WORLD.camera.position;X.H.m.tyaw=Math.atan2(c.x-X.H.m.x,c.z-X.H.m.z)}ZL.id=null;if(ZL.nagel)ZL.nagel.visible=ZL.pfahl.visible=false}
// Bei Gewitter rennen beide zum Kotten und stellen sich unter; danach geht der Bau weiter
/* Wer nach Hause geht, läuft um ein Gespräch herum, nicht mitten hindurch und nicht vor der Kamera vorbei (Jarvis, 28.12.2026: Benno verdeckte Heinz). Führt der kurze Weg hindurch, geht es über einen Punkt daneben */
function redePlatz(){const T=GAME.tut&&GAME.tut();if(!GS.an&&!(T&&!T.tun))return null;const A=AV.H.m,L=[[A.x,A.z]];if(A.moving&&A.pn>1)L.push([A.path[A.pn*2-2],A.path[A.pn*2-1]]);for(const N of GS.L)if(N.gast)L.push([N.gast.x,N.gast.z]);const Y=WORLD.camAngles().yaw*PI/180;return{L,vx:Math.sin(Y),vz:Math.cos(Y)}}
function wegStoert(m,R){let s=0,l=0;for(let i=1;i<m.pn;i++){const ax=m.path[i*2-2],az=m.path[i*2-1],bx=m.path[i*2],bz=m.path[i*2+1],d=Math.hypot(bx-ax,bz-az),n=Math.ceil(d/.35);l+=d;for(let k=1;k<=n;k++){const x=lerp(ax,bx,k/n),z=lerp(az,bz,k/n);for(const p of R.L){const dx=x-p[0],dz=z-p[1],q=dx*R.vz-dz*R.vx,t=dx*R.vx+dz*R.vz;if(Math.hypot(dx,dz)<(R.her?1.05:1.5))s+=3;else if(!R.her&&t>0&&t<4&&Math.abs(q)<1.3)s+=1}}}return[s,l]}
function heimWeg(X,x,z,her){const m=X.H.m,R=X.um?null:redePlatz();if(R&&her)R.her=1;/* wer dazukommt, darf kurz vor den anderen vorbei, nur nicht durch sie hindurch */moverGo(m,x,z,false);if(!R||!m.moving)return;const LG=her?1:.25;let b=null,[s0,l0]=wegStoert(m,R),bs=s0*2+l0*LG;if(!s0)return;const x0=m.x,z0=m.z;
 for(const r of her?[1.6,2.6,3.6,5]:[2.2,3.6,5.2,7]){for(let i=0;i<12;i++){const w=i*PI/6,u=x0+Math.sin(w)*r,v=z0+Math.cos(w)*r;if(!freiHier(m.area,u,v)||R.L.some(p=>Math.hypot(p[0]-u,p[1]-v)<1.7))continue;m.x=x0;m.z=z0;if(!moverGo(m,u,v,false)||Math.hypot(m.path[m.pn*2-2]-u,m.path[m.pn*2-1]-v)>.6)continue;const[s1,l1]=wegStoert(m,R);m.x=u;m.z=v;moverGo(m,x,z,false);if(!m.moving)continue;const[s2,l2]=wegStoert(m,R),k=(s1+s2)*2+(l1+l2)*LG;if(k<bs){bs=k;b=[u,v]}}if(b&&bs<(l0+8)*LG)break}
 m.x=x0;m.z=z0;moverGo(m,b?b[0]:x,b?b[1]:z,false);if(b)X.um=1}
function zlHeim(X){const m=X.H.m;if(m.area==='hof'){const i=X===ZL.L[0]?0:1;m.vmax=2.15+i*.1;heimWeg(X,HEIMW[0]+i*.9,HEIMW[1]+i*.5);if(m.moving){X.v0=X.v0||1.7;X.mode='heim';X.t=0;setProps(X.H,null);return true}}const A=AV.H.m,Y=WORLD.camAngles().yaw*PI/180,s=((m.x-A.x)*Math.cos(Y)-(m.z-A.z)*Math.sin(Y))<0?-1:1,n=GAME.tut&&GAME.tut()&&A.area===m.area&&Math.hypot(m.x-A.x,m.z-A.z)<9?Math.atan2(s*Math.cos(Y)-.3*Math.sin(Y),-s*Math.sin(Y)-.3*Math.cos(Y)):X===ZL.L[0]?0:.35;for(const[i0,i1]of[[0,5],[5,12]])for(const r of[7,9,12,16,21,27,34])for(let i=i0;i<i1;i++){const w=n+(i%2?1:-1)*Math.ceil(i/2)*.52,x=m.x+Math.cos(w)*r,z=m.z+Math.sin(w)*r;if(!freiHier(m.area,x,z)||imBild(x,z,120))continue;X.v0=X.v0||m.vmax;m.vmax=r>16?3:2.3;moverGo(m,x,z,false);if(!m.moving)continue;X.mode='heim';X.t=0;setProps(X.H,null);return true}return false}
function zlFlucht(){if(ZL.H&&ZL.L===ZL.H)return;const h=LAYOUT.byId.haus,z=h&&h.stand||[0,0];bennoFrei(ZL.L[1]);HSG[0]=HSG[1]=null;for(const X of ZL.L)if(X.da){hsWeg(X);const m=X.H.m;X.da=2;X.mode='flucht';X.t=0;setProps(X.H,null);X.H.act=null;X.v0=X.v0||m.vmax;X.rein=1;X.drin=1;m.vmax=3.4;moverGo(m,z[0]+(X===ZL.L[0]?.5:-.5),z[1],false)}ZL.id=null;if(ZL.nagel)ZL.nagel.visible=ZL.pfahl.visible=false}
// Die Figur hämmert beim Beet mit, solange Heinz daran baut. Jede andere Aufgabe geht vor
function duMit(dt){const D=ZL.du;if(!D)return;const m=AV.H.m;if(!ZL.id||GS.an||(GAME.queue||[]).length){if(D.an&&AV.doRes&&HST)avatarStop();D.an=0;if(!ZL.id)ZL.du=null;return}
 if(AV.anim||AV.res||m.moving){D.t=0;return}D.t+=dt;if(D.t<.3)return;D.t=0;D.an=1;avatarDo('bauen',ZIM.T*2-.05)}
// Kommt jemand, um hier zu bauen? Dann wartet der Bau auf ihn (game.js bauWarte)
function bautGleich(o){const a=o.area||'hof';return!FILMP&&a==='hof'&&AV.H.m.area===a&&(WORLD.area||'hof')===a&&!document.hidden&&!GEWITTER.flucht()&&!heinzBaut(o)&&WORLD.wartbar(o)&&!(ZL.id&&ZL.L[1]&&ZL.L[1].eigen)}
const BLOS={};
function bauWarten(dt,BN){for(const o of GAME.objects()){const id=o.id;if(!GAME.wartetBau||!GAME.wartetBau(id)){if(BLOS[id])delete BLOS[id];continue}const w=BLOS[id]=(BLOS[id]||0)+dt,L=ZL.id===id?ZL.L.filter(X=>X.da&&!X.eigen):BN&&BN.eigen&&BN.eigen.id===id?[BN]:null;
 if(!(L&&L.length?L.every(X=>X.mode==='arbeit'&&X.da>1):w>4.5&&!GS.an)&&w<17)continue;if(!(typeof LIFE!=='undefined'&&LIFE.staubVor&&LIFE.staubVor(o,()=>GAME.bauLos(id))))GAME.bauLos(id)}}
/* Kalle und Benno laufen nebeneinander oder hintereinander, nie ineinander und nie durch jemanden hindurch (Jarvis, 28.12.2026).
   Wer hinter dem anderen läuft, macht kürzere Schritte, wer jemandem zu nahe kommt, geht einen Bogen */
function zlSchritt(X,dt){const m=X.H.m;let k=1;if(m.moving&&!m.line){const fx=Math.sin(m.tyaw),fz=Math.cos(m.tyaw),G=GR[m.area],L=[AV.H.m];for(const N of GS.L)if(N.gast||N.mode!=='gone')L.push(N.H.m);for(const Y of ZL.L)if(Y.da&&Y!==X)L.push(Y.H.m);
  for(const o of L){if(!o||o===m||o.area!==m.area)continue;const dx=o.x-m.x,dz=o.z-m.z,d=Math.hypot(dx,dz),R=1.12*CFG.scale;if(d>2.6)continue;const vor=dx*fx+dz*fz,erster=ZL.L[0]&&m===ZL.L[0].H.m,Kollege=!erster&&ZL.L[0]&&o===ZL.L[0].H.m;
   if(o.moving&&(Kollege||vor>.35)&&Math.cos(o.tyaw-m.tyaw)>.3&&!(erster&&vor<.35)&&vor>-.55){if(d<R*1.35)k=Math.min(k,d<R?.3:.7)}
   const z=m.gx!==undefined&&Math.hypot(m.gx-m.x,m.gz-m.z)<.5;/* Liegt der nächste Wegpunkt dicht an jemandem, der da steht, geht es gleich zum übernächsten */if(!o.moving&&m.pi<m.pn-1&&Math.hypot(m.path[m.pi*2]-o.x,m.path[m.pi*2+1]-o.z)<R&&lineCost(G,m.x,m.z,m.path[m.pi*2+2],m.path[m.pi*2+3],true)>=0){m.pi++;break}const quer=Math.abs(dx*fz-dz*fx),lt=d<R?R-d:!o.moving&&vor>0&&quer<R?R-quer:0;if(lt<=0||z||vor<-.25)continue;const s=(d<.05?1:dx*fz-dz*fx>0?-1:1),q=Math.min(lt,2*dt);for(const w of[s,-s]){const nx=m.x+fz*w*q,nz=m.z-fx*w*q;if(darfHin(G,m,nx,nz)){m.x=nx;m.z=nz;break}}}}
 return moverStep(m,dt*k)}
const BMT={moverGo,moverLine:moverSicher,moverStep,damp,setProps,ZIM,nah:false};
function updZimmer(dt){updFeuer(dt);if(!FILMP){hsAblauf(dt);duWarte(dt)}if((HZ_M.fest||[]).length&&!GAME.objects().some(o=>o.id==='beet'))pfloeckeWeg();if(FILMP){ZL.du=null;return}duMit(dt);if(WPLATZ.da()&&WPLATZ.da()!==ZL.id){if(!ZL.id&&ZL.L.some(X=>X.da&&X.mode==='flucht'))WPLATZ.ruhe();else WPLATZ.aus()}if(BAUSPIEL.da()&&BAUSPIEL.da()!==ZL.id){if(!ZL.id&&ZL.L.some(X=>X.da&&X.mode==='flucht'))BAUSPIEL.ruhe();else BAUSPIEL.aus()}if(BAUSPIEL.da(1)&&!(ZL.L[1]&&ZL.L[1].eigen&&ZL.L[1].eigen.id===BAUSPIEL.da(1)))BAUSPIEL.aus(1);if(WPLATZ.da(1)&&!(ZL.L[1]&&ZL.L[1].eigen&&ZL.L[1].eigen.id===WPLATZ.da(1)))WPLATZ.aus(1);if(BRUNNENBAU.da()&&(GAME.view('brunnen')||{}).state!=='bau')BRUNNENBAU.aus();ZL.chk-=dt;ZL.zeit=ZL.id?(ZL.zeit||0)+dt:0;const BN=ZL.L!==ZL.H?ZL.L[1]:null;if(BN&&BN.eigen)BN.eigen.zeit+=dt;
 if(ZL.chk<=0){ZL.chk=.25;if((!GS.an||(GAME.tut&&GAME.tut()||{}).schritt==='bleiben')&&!zlWartet())for(const X of ZL.L)if(X.da&&X.mode==='gast'&&ZL.L!==ZL.H){X.mode='winken';X.t=0;X.H.m.moving=false}   // ausgeredet: winken und gehen
  // Die Baustelle wurde verschoben: alles fallen lassen und am neuen Platz weitermachen
  if(ZL.zog&&!GS.an&&ZL.L!==ZL.H){const z=ZL.zog;ZL.zog=null;if(BN&&BN.eigen&&BN.eigen.id===z){BAUSPIEL.aus(1);WPLATZ.aus(1);bennoFertig(BN)}if(ZL.id===z){WPLATZ.aus();BAUSPIEL.aus();HSG[0]=null;if(ZL.nagel)ZL.nagel.visible=ZL.pfahl.visible=false;ZL.id=null;for(const X of ZL.L)if(X.da&&!X.eigen){hsWeg(X);setProps(X.H,null);X.H.act=null;X.H.hoehe=0;X.H.sp=null;X.mode='gast';X.t=0;X.H.m.moving=false}}}
  if(ZL.id&&!GS.an&&(WPLATZ.da()&&WPLATZ.verbaut()||BAUSPIEL.da()&&BAUSPIEL.verbaut())){WPLATZ.aus();BAUSPIEL.aus();ZL.id=null;for(const X of ZL.L)if(X.da&&!X.eigen){X.mode='gast';X.t=0;X.H.m.moving=false}}
  const L=WORLD.geruestDa?WORLD.geruestDa():[],area=AV.H.m.area,be=BN&&BN.eigen?BN.eigen.id:null,o=L.find(q=>q.id===ZL.id)||L.find(q=>q.id!==be&&(q.area||'hof')===area&&!(GS.an&&heinzBaut(q)));if(be&&!GEWITTER.flucht()&&!L.some(q=>q.id===be))bennoFertig(BN);if(GEWITTER.flucht()){if(ZL.L.some(X=>X.da&&X.mode!=='flucht'&&X.mode!=='winken'))zlFlucht()}else if(ZL.id&&(!o||o.id!==ZL.id))zlEnde();else if(o&&!ZL.id&&!GS.an&&!ZL.L.some(X=>X.da&&!X.eigen&&X.mode!=='gast'&&X.mode!=='heim'))try{zlStart(o)}catch(e){console.error(e)}
  else if(BN&&ZL.id&&!BN.eigen&&!GS.an&&(!BN.da||BN.mode==='arbeit')&&ZL.zeit>.5){const q=L.find(q=>q.id!==ZL.id&&(q.area||'hof')===area);if(q&&!(BN.da&&BN.mode==='arbeit'&&(WPLATZ.mitten(dt)||BAUSPIEL.mitten(dt))))try{bennoAllein(BN,q)}catch(e){console.error(e)}}}
 bauWarten(dt,BN);
 for(const X of ZL.L){if(!X.da)continue;const H=X.H,m=H.m,Z=X===ZL.L[0]||!!X.eigen,B=X.eigen||ZL;let mitBr=0;X.t+=dt;const auf=X.mode==='winken'&&X.rein?1-sst(1.7,2.05,X.t):(X.mode==='arbeit'||X.mode==='kommt')&&X.da<2?sst(0,.32,X.t):1;if(X.t>.4&&(X.mode==='arbeit'||X.mode==='kommt'))X.da=2;
  H.act=null;
  if(X.mode==='flucht'){H.act=null;H.lookAt=null;if(moverStep(m,dt)||!m.moving||X.t>7){X.mode='winken';X.t=1.62;m.moving=false;m.vmax=X.v0||1.7;X.v0=0}}
  else if(X.mode==='gast'){H.act=null;H.lookAt=null;if(zlSchritt(X,dt)||!m.moving){if(X.um===1&&X.zu){/* um die Redenden herum statt hindurch (Jarvis, 28.12.2026: Benno lief am Brunnen durch die Spielfigur) */X.um=2;m.moving=false;moverGo(m,X.zu[0],X.zu[1],false);continue}m.tyaw=zugewandt(m,AV.H.m.x,AV.H.m.z);H.lookAt=0;if(GS.wer===(X===ZL.L[0]?'zimmerer':'geselle'))H.act='plaudern'}}
  else if(X.mode==='kommt'){H.lookAt=null;const an=zlSchritt(X,dt)||!m.moving,px=Z?X.P.x:X.hin[0],pz=Z?X.P.z:X.hin[1];if(X.br==='bb'&&!X.eigen&&X.t>.8&&Math.hypot(m.x-px,m.z-pz)<2.4&&BAUSPIEL.da()&&BAUSPIEL.vorn(m.area,m.x,m.z)){/* fast da: den Rest macht die Szene, damit er nicht auf der Stelle läuft, wenn Kalle dort noch steht */X.rest=0;m.moving=false;m.vmax=1.7;X.mode='arbeit';X.t=-.15}else if(an&&!X.rest&&Math.hypot(m.x-px,m.z-pz)>.08){X.rest=1;moverSicher(m,px,pz)}else if(an||X.t>(X.eigen||X.tp?30:14)){X.rest=0;m.moving=false;m.vmax=1.7;m.x=px;m.z=pz;X.mode='arbeit';X.t=-.15;if(X.br==='ba'||X.br==='bb')setProps(H,null);else if(Z||X.br==='hs')setProps(H,['mallet']);else{X.schritt=0;X.st=0}}}
  else if(X.mode==='winken'){if(X.t>.25&&X.t<1.6)H.act='reden';m.v=damp(m.v,0,12,dt);if(X.t>(X.rein?2.05:1.75)){X.um=0;if(X.rein||!zlHeim(X)){X.rein=0;X.da=0;H.grp.visible=false;continue}}}
  // nach dem Winken zu Fuß nach Hause, weg sind sie erst außerhalb des Bildes
  else if(X.mode==='heim'){H.act=null;H.lookAt=null;const an=zlSchritt(X,dt)||!m.moving;if(!imBild(m.x,m.z,110)){X.da=0;X.nm=0;X.um=0;m.moving=false;m.vmax=X.v0||1.7;X.v0=0;H.grp.visible=false;continue}if(an&&X.um===1){X.um=2;if(zlHeim(X))continue}if((an||X.t>40)&&(X.nm=(X.nm||0)+1)<2&&zlHeim(X))continue;if(an||X.t>40){m.vmax=X.v0||1.7;X.v0=0;X.nm=0;X.rein=1;X.mode='winken';X.t=1.68}}
  else if(X===ZL.L[0]&&GS.an&&GS.wer==='zimmerer'){// redet gerade: Hammer ruhen lassen und zur Spielfigur schauen
   X.t=0;X.lu=undefined;B.nagel.visible=B.pfahl.visible=false;H.act='plaudern';H.lookAt=0;m.tyaw=zugewandt(m,AV.H.m.x,AV.H.m.z);m.v=damp(m.v,0,12,dt)}
  // Der andere fehlt noch: warten und sich die Baustelle ansehen
  else if(X.mode==='arbeit'&&GAME.wartetBau&&GAME.wartetBau(B.id)){X.t=Math.min(X.t,.45);X.lu=undefined;H.act=null;setProps(H,null);const o=GAME.objects().find(q=>q.id===B.id);if(o)m.tyaw=Math.atan2(o.x-m.x,o.z-m.z);H.lookAt=.2*Math.sin(clk*1.3);m.v=damp(m.v,0,12,dt);if(X.br==='hs'&&X.P&&X.P.oben){H.grp.visible=false;X.wt=1;continue}if(X.wt!==1){X.wt=1}}
  else if(X.br==='hs'&&X.mode==='arbeit'){if(X.wt){X.wt=0;X.t=0;H.grp.visible=true;setProps(H,['mallet'])}hsTakt(X,dt)}
  else if(hsWartet(X)&&X.mode==='arbeit'){H.act=null;H.lookAt=.25*Math.sin(clk*1.5);m.v=damp(m.v,0,12,dt);m.tyaw=X.P.yaw}
  else if((X.br==='ba'||X.br==='bb')&&X.mode==='arbeit'){X.wt=0;BMT.nah=zlNah(m);BAUSPIEL.takt(X,X.br,dt,BMT);mitBr=3}
  else if((X.br==='wk'||X.br==='ws')&&X.mode==='arbeit'){X.wt=0;BMT.nah=zlNah(m);WPLATZ.takt(X,X.br,dt,BMT);mitBr=2}
  else if(X.br&&X.mode==='arbeit'){if(X.wt){X.wt=0;if(Z)setProps(H,['mallet'])}const o=GAME.objects().find(q=>q.id==='brunnen'),v=GAME.view('brunnen')||{};if(!BRUNNENBAU.da()&&o&&v.state==='bau')BRUNNENBAU.start(o,GAME.bauZeit?GAME.bauZeit('brunnen'):30,v.progress||0);BMT.nah=zlNah(m);BRUNNENBAU.takt(X,X.br,dt,BMT);mitBr=1}
  else if(Z){// drei Nägel, dann kurz verschnaufen und das Werk ansehen
   if(X.Q){const v=GAME.view(B.id)||{},ab=Math.floor((v.progress??v.upProgress??0)*3);if(!X.um&&B.zeit-X.wz>5&&(ab>X.ab||B.zeit-X.wz>45)&&X.t>ZIM.T&&(X.t%(ZIM.T*3+1.6))%ZIM.T>1.6){X.um=1;X.t=ZIM.T*3+.01;X.lu=undefined;X.ab=ab}if(X.um&&X.t>ZIM.T*3+1.5){X.um=0;X.wz=B.zeit;const P=X.P;X.P=X.Q;X.Q=P;B.nagel.visible=B.pfahl.visible=false;H.act=null;H.lookAt=null;X.mode='kommt';X.t=0;X.rest=0;m.vmax=2.1;moverGo(m,X.P.x,X.P.z,false);m.yaw=dampA(m.yaw,m.tyaw,7,dt);poseHuman(H,dt);H.grp.scale.setScalar(H.s);blob(m.x,m.z,.95*H.s,.8*H.s,m.yaw,H.gy);continue}}
   const T=ZIM.T*3+1.6,SB=X.P.beet?X.P.sb:0,u=SB?Math.min(Math.max(0,X.t),T-.05):Math.max(0,X.t)%T,ruh=u>ZIM.T*3;H.act=ruh?null:X.P.art;H.festNagel=false;const n=Math.floor(u/ZIM.T),c=u-n*ZIM.T,W=X.P.art==='nageln',ny=HMASS[X.P.art][1],q=W?B.nagel:B.pfahl;if(!ruh&&H.act&&H.lastAct===X.P.art)H.prevAct=X.P.art;
   if(!ruh)H.actT=u-dt;q.visible=!ruh&&X.t>.1;if(q.visible){const r=nagelSitz(c),s=Math.sin(X.P.yaw),k=Math.cos(X.P.yaw);if(W){q.position.set(X.P.w[0]-s*r,ny,X.P.w[1]-k*r);q.rotation.y=X.P.yaw+PI}else q.position.set(X.P.w[0]-X.P.t[0]*SB*n,ny+r,X.P.w[1]-X.P.t[1]*SB*n);q.scale.setScalar(Math.max(.001,sst(0,.15,c)))}
   if(SB){const k=(Math.min(n,2)+(n<2?sst(1.5,1.8,c):0))*SB;m.x=X.P.x-X.P.t[0]*k;m.z=X.P.z-X.P.t[1]*k;for(let i=0;i<Math.min(3,n);i++)pflockSteht(X.P.w[0]-X.P.t[0]*SB*i,X.P.w[1]-X.P.t[1]*SB*i)}
   H.lookAt=ruh?.45*Math.sin((u-ZIM.T*3)*3):null;m.tyaw=X.P.yaw;m.v=damp(m.v,0,12,dt);
   if(!ruh&&X.lu!==undefined)for(let i=1;i<3;i++){const h=ZIM.s[i];if(X.lc<h&&c>=h&&X.ln===n){CHARS.staub(X.P.w[0]-X.P.t[0]*SB*n-Math.sin(X.P.yaw)*.12,X.P.w[1]-X.P.t[1]*SB*n-Math.cos(X.P.yaw)*.12,.1,3,'saege',ny-.05);if(B.zeit<25&&zlNah(m)&&typeof LIFE!=='undefined')LIFE.play('tipp')}}X.lu=u;X.lc=c;X.ln=n}
  else{// 0 aufheben, 1 hintragen, 2 ablegen, 3 zurück
   const st=X.schritt;if(st===0||st===2){X.st=(X.st||0)+dt;m.tyaw=X.yaw[st===0?0:1];H.act='heben';const auf1=X.st>.45;setProps(H,(st===0)===auf1?['bohle']:null);m.v=damp(m.v,0,12,dt);if(X.st>1.05){X.st=0;X.schritt=st+1;const z=X.P[st===0?1:0];moverSicher(m,z[0],z[1])}}
   else{if(st===1)H.act='schleppen';const A=AV.H.m,D=DOG.H.m,vx=Math.sin(m.tyaw),vz=Math.cos(m.tyaw),im=q=>{const dx=q.x-m.x,dz=q.z-m.z;return q.area===m.area&&dx*vx+dz*vz>0&&Math.hypot(dx,dz)<1.35&&Math.abs(dx*vz-dz*vx)<.7};
    if(im(A)||im(D))m.v=damp(m.v,0,14,dt);else if(moverStep(m,dt)){X.schritt=(st+1)%4;X.st=0}}}
  m.yaw=dampA(m.yaw,m.tyaw,7,dt);poseHuman(H,dt);H.grp.scale.setScalar(Math.max(.001,H.s*auf*(1+.12*Math.sin(auf*PI))));if(mitBr!==3&&H.hoehe&&!(X.br==='hs'&&X.P&&X.P.oben&&X.mode==='arbeit')){H.hoehe=0;H.sp=null}if(mitBr)(mitBr===3?BAUSPIEL:mitBr===2?WPLATZ:BRUNNENBAU).nach(X,X.br,dt);blob(m.x,m.z,.95*H.s*auf,.8*H.s*auf,m.yaw,H.gy)}
 if(BRUNNENBAU.da())BRUNNENBAU.zeig();WPLATZ.zeig();BAUSPIEL.zeig()}
// Klopfen hört man nur, wenn man hinschaut, und nur am Anfang (im normalen Spiel dauert ein Bau Stunden)
function zlNah(m){try{const c=WORLD.camera.position;return Math.hypot(c.x-m.x,c.y,c.z-m.z)<34}catch(e){return false}}

/* ---------- GROSSLIEFERUNG: Hubert auf dem Trecker, alle anderen gehen aus dem Weg (Fahrzeug: gross.js) ---------- */
let HIN=null;
// P = null: sitzt auf dem Trecker. Sonst steht oder läuft er: {x,z,y,yaw,act,at,v} (Ablauf: gross.js)
function hinnerk(V,dt,P){if(!V){if(HIN)HIN.grp.visible=false;return}if(!HIN){HIN=mkHuman('hinnerk',[]);HIN.m.area='hof'}const H=HIN,m=H.m,G=V.G,s=Math.sin(G.rotation.y),c=Math.cos(G.rotation.y),da=(WORLD.area||'hof')==='hof';H.grp.visible=da;if(!da)return;if(P){m.x=P.x;m.z=P.z;m.tyaw=P.yaw;m.yaw=dampA(m.yaw,m.tyaw,9,dt);m.v=P.v||0;H.act=P.act||null;if(P.at!=null&&H.act){H.lastAct=H.prevAct=H.act;H.actT=P.at-dt}H.lookAt=P.act||P.v?0:null;poseHuman(H,dt);H.grp.position.y=H.gy+(P.y||0);blob(m.x,m.z,.95*H.s,.8*H.s,m.yaw,H.gy);return}
 m.x=G.position.x-1.02*c;m.z=G.position.z+1.02*s;m.yaw=m.tyaw=G.rotation.y+PI/2;m.v=0;H.act='sitzen';
 H.lookAt=GROSS.faehrt()?0:null;poseHuman(H,dt);H.grp.position.y=1.3-CFG.benchY+G.position.y}
function ausWeg(x,z,r){for(const H of[AV.H,DOG.H,...NPCS.map(N=>N.H)]){if(!H||!H.m||H.m.area!=='hof')continue;const m=H.m,dx=m.x-x,dz=m.z-z,d=Math.hypot(dx,dz);if(d<r&&d>.01){const k=(r-d)*.35;m.x+=dx/d*k;m.z+=dz/d*k}}}

/* ---------- REISENDE (Landstraße) ---------- */
const TRV=[];let pendingKunde=0;
function laneZ(T){const z=LAYOUT.road.z,g=GROSS.spurZ(T.H.m.x,0);if(g)return g;return T.bike?(T.dir>0?z-.85:z+.85):(T.dir>0?z-1.75:z+1.75)}
function updTrav(T,dt,t){const H=T.H,m=H.m;
 if(T.mode==='road'){const fl=GEWITTER.flucht();m.v=damp(m.v,fl?Math.max(T.v*1.9,3):T.v,3,dt);m.x+=T.dir*m.v*dt;m.z=damp(m.z,laneZ(T),2,dt);m.tyaw=T.dir>0?PI/2:-PI/2;
  const RR=Math.max(-LAYOUT.areas.hof.bounds[0],LAYOUT.areas.hof.bounds[1])+CFG.roadRange;if(Math.abs(m.x)>RR){T.dir=-Math.sign(m.x);m.x=Math.sign(m.x)*RR;m.z=laneZ(T);m.yaw=m.tyaw=T.dir>0?PI/2:-PI/2;T.off=T.night&&t.isNight||fl||!!T.gast;H.grp.visible=!T.off}
  // Wer gerade am Rastplatz sitzt, fährt nicht gleichzeitig auf der Straße
  if(T.bike&&typeof RAST!=='undefined'){const g=RAST.zuGast(T.k);if(g&&!T.off&&!T.gast&&Math.abs(m.x)>30)T.off=true,H.grp.visible=false;T.gast=g}
  if(!T.bike&&!T.off){const st=LAYOUT.byId.stand,dx=(st?st.x:5)-m.x;H.lookAt=Math.abs(dx)<7&&dx*T.dir>-2?clamp(wrapA(Math.atan2(dx,(st?st.z:22.5)-m.z)-m.yaw),-1,1):null}}
 else if(T.mode==='kunde'){if(moverStep(m,dt)){T.mode='look';T.t=3.6;m.tyaw=PI}H.lookAt=null}
 else if(T.mode==='look'){T.t-=dt;m.v=0;if(T.t<=0){T.mode='back';moverLine(m,m.x+T.dir*1.4,laneZ(T))}}
 else if(T.mode==='back'){if(moverStep(m,dt)){T.mode='road';m.v=.5}}
 m.yaw=dampA(m.yaw,m.tyaw,6,dt);
 if(T.bike){H.crank+=m.v*dt*2.2;H.B.crank.rotation.x=-H.crank;H.wheel+=m.v*dt/.26;H.B.wheelF.rotation.x=H.B.wheelB.rotation.x=H.wheel;H.act='radeln';H.m.v=m.v}
 else H.act=T.mode==='look'?(T.t<.6?'reden':'schauen'):null;
 if(T.off)return;poseHuman(H,dt);blob(m.x,m.z,(T.bike?.7:.95)*H.s,(T.bike?1.7:.8)*H.s,m.yaw,H.gy)}
function kundeKommt(){const KX=(LAYOUT.spots.kunde||{x:5}).x;let best=null,bd=1e9;for(const T of TRV){if(T.bike||T.mode!=='road'||T.off)continue;const d=Math.abs(T.H.m.x-KX)+(T.dir*(KX-T.H.m.x)<0?60:0);if(d<bd){bd=d;best=T}}
 if(!best){pendingKunde=Math.min(3,pendingKunde+1);return}
 const m=best.H.m;if(bd>34){m.x=KX-best.dir*26;m.z=laneZ(best)}const sp=LAYOUT.spots.kunde||{x:5,z:LAYOUT.road.z-2.4};
 let kx=sp.x;for(const N of NPCS)if(N.mode!=='gone'&&N.H.m.area==='hof'&&Math.hypot(N.H.m.x-kx,N.H.m.z-sp.z)<.9*CFG.scale)kx+=(best.dir>0?-1:1)*CFG.scale;
 best.mode='kunde';moverLine(best.H.m,kx,sp.z+.05)}

/* ---------- DORFLEBEN ----------
   Sparsam: bis zu 3 namenlose Dorfbewohner (Frau, Wanderer, Kind) schlendern zwischen den Dorf-Spots d_*, je einer pro wiederbelebtem
   Ort (Dorfprojekt) bzw. als Bürgermeister. Nur gerechnet und gezeichnet, wenn das Dorf zu sehen ist; nachts sind sie zu Hause. */
const VIL=[],VSP=[];let vilN=0;
function initVillage(){if(!LAYOUT.areas.dorf)return;for(const k in LAYOUT.spots){const sp=LAYOUT.spots[k];if(k.indexOf('d_')===0&&sp.area==='dorf')VSP.push(sp)}if(VSP.length<2)return;
 [['frau',1,1.2],['kind',.72,2.5],['wanderer',1,1.35]].forEach(([k,sc,v],i)=>{const H=mkHuman(k);H.s=CFG.scale*sc;H.grp.scale.setScalar(H.s);H.walkRef=v;H.cycle=.9;H.grp.visible=false;
  const sp=VSP[i%VSP.length],m=H.m;m.area='dorf';m.x=sp.x+rr(-1,1);m.z=sp.z+rr(-1,1);m.vmax=v;VIL.push({H,wait:rr(1,5),play:k==='kind'})})}
function pollVillage(){let n=0;try{if(GAME.project){for(const id of['baeckerei','kneipe']){const p=GAME.project(id);if(p&&p.done)n++}}if(GAME.mayor){const y=GAME.mayor();if(y&&y.is)n++}}catch(e){}vilN=Math.min(VIL.length,n)}
function updVillage(dt,t,area){const fl=GEWITTER.flucht(),on=area==='dorf'&&!(t&&t.isNight);
 for(let i=0;i<VIL.length;i++){const V=VIL[i],H=V.H,m=H.m,vis=on&&i<vilN&&!V.drin;if(fl!==!!V.fl){V.fl=fl;V.drin=false;m.vmax=fl?3.2:V.play?2.5:1.25;if(fl&&vis){const sp=VSP[i%VSP.length];moverGo(m,sp.x,sp.z,false);V.ft=5}}if(V.fl&&vis&&(!m.moving||(V.ft-=dt)<0))V.drin=true;if(H.grp.visible!==vis)H.grp.visible=vis;if(!vis)continue;
  if(moverStep(m,dt))V.wait=V.play?rr(.5,2.5):rr(4,11);
  if(!m.moving){V.wait-=dt;if(V.wait<=0){const sp=VSP[(Math.random()*VSP.length)|0];moverGo(m,sp.x+rr(-1.6,1.6),sp.z+rr(-1.6,1.6),false);if(!m.moving)V.wait=2}}
  m.yaw=dampA(m.yaw,m.tyaw,8,dt);H.act=null;poseHuman(H,dt);blob(m.x,m.z,.95*H.s,.8*H.s,m.yaw,H.gy)}}

/* ---------- TIERLEBEN ----------
   Ställe sind Instanzen aus GAME.objects() (Rückfall LAYOUT.objects) – mehrere Hühnerhöfe, Kuhweiden und Schweineställe sind möglich.
   Jede Tierart teilt ihre InstancedMeshes über alle Ställe. Lauffläche, Stall/Unterstand, Schlafplätze und Suhle kommen aus
   WORLD.penInfo(id), sonst aus dem Grundriss (Stall an der Rückseite). Wird ein Stall verschoben, ziehen seine Tiere mit. */
const KIND={huehner:'hen',kuehe:'cow',schweine:'pigB',schwein:'pigB',bentheimer:'pigB',trueffel:'pigT',trueffelschwein:'pigT'};
const HEN={},COW={},PIG={},PENS=[],PENID={},RUIN={},CN={a:0,b:0},PN={b:0,t:0};let animT=0,zN=0,penDirty=true,penT=0;
const ACAP={hen:64,cow:24,pig:48};
const HT=[[1,1,1],[.78,.46,.25],[1,1,1],[.95,.72,.42],[.62,.38,.24]];
const MUD=new THREE.Color(.46,.34,.24),PINK=new THREE.Color('#f4b8b0'),BROWN=new THREE.Color('#8a5a3a'),_C2=new THREE.Color(),_MN=new THREE.Matrix4(),_Q2=new THREE.Quaternion(),_Zax=new THREE.Vector3(0,0,1);
function objList(){try{if(typeof GAME.objects==='function'){const L=GAME.objects();if(Array.isArray(L)&&L.length)return L}}catch(e){}return LAYOUT.objects}
function objById(id){const L=objList();for(let i=0;i<L.length;i++)if(L[i].id===id)return L[i];return null}
const rotA=o=>{const r=o.rot||0;return Number.isInteger(r)&&r>=0&&r<=3?r*PI/2:r};
const PC_PIG={m:.6,ex:()=>.1,need:()=>.95*CFG.pigScale,sp:()=>1.05*CFG.pigScale,dist:()=>.75*CFG.pigScale,back:1.6,max:8};
const PCFG={hen:{m:.75,ex:()=>(CFG.henScale-1)*.35,need:()=>.5*CFG.henScale,sp:()=>.5*CFG.henScale,dist:()=>.45*CFG.henScale,back:2.2,max:12},
 cow:{m:1.15,ex:()=>.12,need:()=>1.02*CFG.cowScale,sp:()=>1.5*CFG.cowScale,dist:()=>1.0*CFG.cowScale,back:2.9,max:6},pigB:PC_PIG,pigT:PC_PIG};
// Lauffläche eines Stalls (penInfo oder Grundriss), um 'extra' verkleinert; Schlafplätze bei Bedarf auseinandergezogen; Suhle für Bentheimer
function penOf(o,kind){const c=PCFG[kind];let info=null;try{info=WORLD.penInfo&&WORLD.penInfo(o.id)}catch(e){}
 const a=rotA(o),fx=Math.sin(a),fz=Math.cos(a),hw=o.w/2,hd=o.d/2;let x0=o.x-hw+c.m,x1=o.x+hw-c.m,z0=o.z-hd+c.m,z1=o.z+hd-c.m;
 if(!info){if(fz>.5)z0+=c.back;else if(fz<-.5)z1-=c.back;else if(fx>.5)x0+=c.back;else x1-=c.back}
 const P=Object.assign({x0,x1,z0,z1,sleep:null,house:null,shelter:null,mud:null},info||{}),ex=c.ex();
 P.x0+=ex;P.x1-=ex;P.z0+=ex;P.z1-=ex;if(P.x1<P.x0)P.x0=P.x1=(P.x0+P.x1)/2;if(P.z1<P.z0)P.z0=P.z1=(P.z0+P.z1)/2;
 P.fx=fx;P.fz=fz;P.ox=o.x;P.oz=o.z;P.ow=o.w;P.od=o.d;P.yaw=a;
 if(P.sleep&&P.sleep.length>1){const L=P.sleep;let cx=0,cz=0,md=1e9;for(const q of L){cx+=q[0];cz+=q[1]}cx/=L.length;cz/=L.length;
  for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++)md=Math.min(md,Math.hypot(L[i][0]-L[j][0],L[i][1]-L[j][1]));
  const k=Math.max(1,c.need()/md);P.sleep=L.map(q=>[cx+(q[0]-cx)*k,cz+(q[1]-cz)*k])}
 const mi=info&&(info.mud||info.suhle||info.wallow);
 if(mi)P.mud={x:mi.x,z:mi.z,r:mi.r||Math.min(mi.w||2,mi.d||2)/2};
 else if(kind==='pigB'){const cx=(P.x0+P.x1)/2,cz=(P.z0+P.z1)/2,px=fz,pz=-fx,ep=Math.abs(px)*(P.x1-P.x0)+Math.abs(pz)*(P.z1-P.z0),ef=Math.abs(fx)*(P.x1-P.x0)+Math.abs(fz)*(P.z1-P.z0);
  P.mud={x:cx+px*ep*.25+fx*ef*.15,z:cz+pz*ep*.25+fz*ef*.15,r:.9*CFG.pigScale}}
 return P}
// Schlafplatz i von n: Hühner auf den penInfo-Plätzen; sonst eine Reihe vor Stall/Unterstand (sichtbar aus der Kamera) bzw. an der Rückkante
function sleepSpot(P,i,n,kind){const c=PCFG[kind],box=P.shelter||P.house;
 if(kind==='hen'&&P.sleep&&P.sleep[i]){const q=P.sleep[i];_V.set(q[0],0,q[1]);return _V}
 if(kind!=='cow'&&!box&&P.sleep&&P.sleep[i]){const q=P.sleep[i];_V.set(q[0],0,q[1]);return _V}
 const fx=P.fx,fz=P.fz,px=fz,pz=-fx,sp=c.sp(),dist=c.dist();let bx,bz;
 if(box){const half=Math.abs(fx)*box.w/2+Math.abs(fz)*box.d/2;bx=box.x+fx*(half+dist);bz=box.z+fz*(half+dist)}
 else{const cx=(P.x0+P.x1)/2,cz=(P.z0+P.z1)/2,half=Math.abs(fx)*(P.x1-P.x0)/2+Math.abs(fz)*(P.z1-P.z0)/2;bx=cx-fx*(half-dist*.6);bz=cz-fz*(half-dist*.6)}
 const ext=Math.max(.5,Math.abs(px)*(P.x1-P.x0)+Math.abs(pz)*(P.z1-P.z0)),per=Math.max(1,Math.floor(ext/sp)+1),row=Math.floor(i/per),col=i%per,m=Math.min(n-row*per,per);
 const g=m>1?Math.min(sp,ext/(m-1)):0,off=(col-(m-1)/2)*g;
 _V.set(clamp(bx+px*off+fx*row*sp*1.15,P.ox-P.ow/2+.4,P.ox+P.ow/2-.4),0,clamp(bz+pz*off+fz*row*sp*1.15,P.oz-P.od/2+.4,P.oz+P.od/2-.4));return _V}
/* PLATZ IM GEHEGE: Jedes Tier ist eine Kapsel (Länge L, Radius R) statt eines Punktes.
   ziel(): freies Ziel mit Abstand zu allen Tieren, ihren Zielen und festen Hindernissen, dazu ein freier Weg dorthin.
   voraus(): Läuft jemand oder etwas im Weg, bleibt das Tier stehen; nach kurzer Zeit sucht es ein neues Ziel.
   platz(): siehe FESTE KÖRPER. */
const KAP={cow:{L:.72,R:.5},pigB:{L:.34,R:.42},pigT:{L:.34,R:.42},hen:{L:.05,R:.2}},kapS=k=>k==='cow'?CFG.cowScale:k==='hen'?CFG.henScale:CFG.pigScale;
const segD=(px,pz,ax,az,bx,bz)=>{const dx=bx-ax,dz=bz-az,l=dx*dx+dz*dz,t=l>1e-9?clamp(((px-ax)*dx+(pz-az)*dz)/l,0,1):0;return Math.hypot(px-ax-dx*t,pz-az-dz*t)};
const kapD=(x,z,b,L)=>{const s=Math.sin(b.yaw)*L,c=Math.cos(b.yaw)*L;return segD(x,z,b.x-s,b.z-c,b.x+s,b.z+c)};
const liegt=a=>a.lie>.25||a.sit>.25||a.side>.25;
function ziel(P,a,n){const pen=P.info,K=KAP[P.kind],S=kapS(P.kind),L=K.L*S,R=K.R*S,A=P.A;let bs=-1e9,bx=a.x,bz=a.z;
 for(let t=0;t<18;t++){const x=rr(pen.x0,pen.x1),z=rr(pen.z0,pen.z1),wd=Math.hypot(x-a.x,z-a.z);if(wd<L+R)continue;let m=4;
  for(let i=0;i<n;i++){const b=A[i];if(b===a)continue;m=Math.min(m,kapD(x,z,b,L)-R*.6,Math.hypot(x-b.tx,z-b.tz)-L);if(b.walk<.3){const q=Math.min(segD(b.x,b.z,a.x,a.z,x,z),segD(b.x+Math.sin(b.yaw)*L,b.z+Math.cos(b.yaw)*L,a.x,a.z,x,z),segD(b.x-Math.sin(b.yaw)*L,b.z-Math.cos(b.yaw)*L,a.x,a.z,x,z));if(q<R*2)m-=1.6}}
  if(pen.hin)for(const h of pen.hin){m=Math.min(m,Math.hypot(x-h[0],z-h[1])-h[2]);if(segD(h[0],h[1],a.x,a.z,x,z)<h[2]+R*.7)m-=1.2}
  const s=Math.min(m,2.4*S)-wd*.04;if(s>bs){bs=s;bx=x;bz=z}}
 if(bs<R*1.5)return false;a.tx=bx;a.tz=bz;a.blk=0;a.gt=0;return true}
function voraus(P,a,n,ux,uz){const K=KAP[P.kind],S=kapS(P.kind),L=K.L*S,R=K.R*S,fx=a.x+ux*(L+R*.8),fz=a.z+uz*(L+R*.8),A=P.A,me=A.indexOf(a);
 for(let i=0;i<n;i++){const b=A[i];if(b===a)continue;if(kapD(fx,fz,b,L)<R*1.5&&(b.x-a.x)*ux+(b.z-a.z)*uz>0)return b.walk>.3&&i>me?0:1}
 return 0}
/* FESTE KÖRPER: Kein Tier steckt je in einem anderen. Jeder Körper ist eine Strecke vom Hinterteil (h) bis zur Nase (v) mit Dicke R, auf der Seite liegend S.
   loese() schiebt Körper auseinander, bis sich keine zwei mehr überschneiden, und hält sie aus Trögen und Zaun heraus. Liegende Tiere weichen kaum, stehende ganz.
   platz() macht das in jedem Bild, höchstens in Schrittgeschwindigkeit, damit niemand springt (frisch gekaufte oder versetzte Tiere sofort). */
const KO={cow:{h:-.45,v:1.04,R:.51,S:.58},pigB:{h:-.14,v:.5,R:.4,S:.53},pigT:{h:-.14,v:.5,R:.4,S:.53},hen:{h:-.12,v:.17,R:.24,S:.26}},NV=[0,0];
function nah(ax,az,bx,bz,cx,cz,dx,dz){   // kleinster Abstand zweier Strecken; NV = Richtung von der ersten zur zweiten
 const ux=bx-ax,uz=bz-az,wx=dx-cx,wz=dz-cz,q=ux*wz-uz*wx,ex=cx-ax,ez=cz-az;if(Math.abs(q)>1e-6){const t=(ex*wz-ez*wx)/q,k=(ex*uz-ez*ux)/q;if(t>=0&&t<=1&&k>=0&&k<=1){NV[0]=NV[1]=0;return 0}}
 let m=1e9;const p=(px,pz,x0,z0,x1,z1,v)=>{const lx=x1-x0,lz=z1-z0,l=lx*lx+lz*lz,t=l>1e-9?clamp(((px-x0)*lx+(pz-z0)*lz)/l,0,1):0,vx=(x0+lx*t-px)*v,vz=(z0+lz*t-pz)*v,d=Math.hypot(vx,vz);if(d<m){m=d;NV[0]=vx;NV[1]=vz}};
 p(ax,az,cx,cz,dx,dz,1);p(bx,bz,cx,cz,dx,dz,1);p(cx,cz,ax,az,bx,bz,-1);p(dx,dz,ax,az,bx,bz,-1);return m}
const fest=a=>a.halt?a.halt.da?1:a.halt.frei||a.halt.fr===2?2:0:0;   // 1 = hält still (wird nicht geschoben), 2 = kommt gerade durchs Tor
function loese(A,n,kind,pen,runden,luft=1.03,B=pen){const K=KO[kind],S=kapS(kind),h=K.h*S,v=K.v*S,L=KAP[kind].L*S;let rest=0;
 for(let r=0;r<runden;r++){rest=0;for(let i=0;i<n;i++){const a=A[i],as=Math.sin(a.yaw),ac=Math.cos(a.yaw),Ra=lerp(K.R,K.S,clamp(a.side||0,0,1))*S,la=liegt(a),fa=fest(a);if(fa===2)continue;
   for(let j=i+1;j<n;j++){const b=A[j],fb=fest(b);if(fb===2||fa&&fb)continue;const Rb=lerp(K.R,K.S,clamp(b.side||0,0,1))*S,w=(Ra+Rb)*luft;if(Math.abs(a.x-b.x)+Math.abs(a.z-b.z)>(w+2*v)*1.5)continue;const bs=Math.sin(b.yaw),bc=Math.cos(b.yaw);
    let d=nah(a.x+as*h,a.z+ac*h,a.x+as*v,a.z+ac*v,b.x+bs*h,b.z+bc*h,b.x+bs*v,b.z+bc*v);if(d>=w)continue;let mx=NV[0],mz=NV[1];if(d<.03){mx=b.x-a.x+(i-j)*.013;mz=b.z-a.z+.011;const q=Math.hypot(mx,mz);mx/=q;mz/=q;d=0}else{mx/=d;mz/=d}
    const o=w-d,lb=liegt(b),ka=fa?0:fb?1:la===lb?.5:la?.06:.94;rest=Math.max(rest,o);a.x-=mx*o*ka;a.z-=mz*o*ka;b.x+=mx*o*(1-ka);b.z+=mz*o*(1-ka)}
   if(fa)continue;const G=pen.gast;if(G&&!la)for(let u=0;u<3;u++){const l=h+(v-h)*u/2,dx=a.x+as*l-G[0],dz=a.z+ac*l-G[1],d=Math.hypot(dx,dz)||.01,o=G[2]+Ra*.8-d;if(o>0){a.x+=dx/d*o;a.z+=dz/d*o}}
   if(pen.hin&&(!la||a.platz)&&!(a.halt&&a.halt.fr))for(const q of pen.hin)for(let u=0;u<3;u++){const l=h+(v-h)*u/2,dx=a.x+as*l-q[0],dz=a.z+ac*l-q[1],d=Math.hypot(dx,dz)||.01,o=q[2]+Ra*.8-d;if(o>0){a.x+=dx/d*o;a.z+=dz/d*o}}
   const hx=Math.abs(as)*L*.8,hz=Math.abs(ac)*L*.8,x0=B.x0+hx,x1=B.x1-hx,z0=B.z0+hz,z1=B.z1-hz;a.x=x0<x1?clamp(a.x,x0,x1):(x0+x1)/2;a.z=z0<z1?clamp(a.z,z0,z1):(z0+z1)/2}
  if(rest<.004)break}
 return rest}
function platz(P,n,dt){const A=P.A,S=kapS(P.kind),B=P.asleep&&P.bettB||P.info;if(P.neu||P.nl!==n||P.li!==P.info){P.neu=false;P.nl=n;P.li=P.info;loese(A,n,P.kind,P.info,80,1.03,B);for(let i=0;i<n;i++)A[i].lx=undefined;return}
 for(let i=0;i<n;i++){A[i].px=A[i].x;A[i].pz=A[i].z}loese(A,n,P.kind,P.info,8,1.03,B);
 for(let i=0;i<n;i++){const a=A[i],dx=a.x-a.px,dz=a.z-a.pz,d=Math.hypot(dx,dz),m=dt*S*(liegt(a)?.3:a.halt&&a.halt.fr?3.2:P.info.gast?2:1.5);if(d>m){a.x=a.px+dx/d*m;a.z=a.pz+dz/d*m}}}
// Schlafplätze für die Nacht: so weit auseinandergezogen, dass alle nebeneinander passen; jedes Tier bekommt den nächsten freien
function betten(P,n){if(P.bn===n&&P.bi===P.info)return;P.bn=n;P.bi=P.info;const I=P.info,L=[],B={x0:I.x0,x1:I.x1,z0:I.z0,z1:I.z1};
 for(let i=0;i<n;i++){const q=sleepSpot(I,i,n,P.kind);L.push({x:q.x,z:q.z,yaw:I.yaw,side:1,lie:1,platz:1});B.x0=Math.min(B.x0,q.x-.05);B.x1=Math.max(B.x1,q.x+.05);B.z0=Math.min(B.z0,q.z-.05);B.z1=Math.max(B.z1,q.z+.05)}
 P.bettB=B;loese(L,n,P.kind,I,300,P.kind==='cow'?1.2:1.1,B);const frei=L.slice(),wer=P.A.slice(0,n);
 while(wer.length){let bd=1e9,bi=0,bj=0;wer.forEach((a,i)=>frei.forEach((q,j)=>{const d=Math.hypot(a.x-q.x,a.z-q.z);if(d<bd){bd=d;bi=i;bj=j}}));wer[bi].bett=frei[bj];wer[bi].bt=0;wer.splice(bi,1);frei.splice(bj,1)}}
// Gehen mit Rücksicht: liefert true, solange das Tier wirklich läuft; bei Stau stehen bleiben und nach kurzer Zeit umplanen
function gehe(P,a,n,v,turn,dt){const dx=a.tx-a.x,dz=a.tz-a.z,d=Math.hypot(dx,dz);a.gt=(a.gt||0)+dt;if(d<.12*kapS(P.kind)+.03||a.gt>14)return 0;const ux=dx/d,uz=dz/d;
 if(voraus(P,a,n,ux,uz)){a.blk=(a.blk||0)+dt;if(a.blk>.7){a.blk=0;if(!ziel(P,a,n))return 0}return 2}
 a.blk=Math.max(0,(a.blk||0)-dt);const w=Math.atan2(ux,uz);let da=w-a.yaw;da=Math.atan2(Math.sin(da),Math.cos(da));const k=Math.max(0,1-Math.abs(da)/1.5),s=Math.min(d,v*dt*(P.kind==='hen'?1:k));a.x+=ux*s;a.z+=uz*s;a.yaw=dampA(a.yaw,w,turn,dt);return 1}
function frei(P){const pen=P.info;let bx=0,bz=0,bs=-1;for(let t=0;t<24;t++){const x=rr(pen.x0+.5,pen.x1-.5),z=rr(pen.z0+.4,pen.z1-.4);let m=9;for(const b of P.A)m=Math.min(m,Math.hypot(b.x-x,b.z-z));if(pen.hin)for(const h of pen.hin)m=Math.min(m,Math.hypot(h[0]-x,h[1]-z)-h[2]);if(m>bs){bs=m;bx=x;bz=z}}return[bx,bz]}
function newAnimal(P,i){const[x,z]=frei(P);
 return{x,z,yaw:rr(0,TAU),tx:x,tz:z,wait:rr(0,3),ph:rr(0,6),ph0:rr(0,6),walk:0,peck:0,pk:0,pkOn:false,look:0,lt:0,lk:0,sit:0,lie:0,q:Math.random()*3|0,akt:null,at:0,ad:0,
  v:P.kind==='hen'?rr(.7,1.1):i%2,sc:P.kind==='hen'?rr(.88,1):rr(.92,1),tint:(i*3+P.A.length)%5,mode:'idle',modeT:rr(.5,3),root:0,side:0,mud:0,rs:Math.random()<.5?-1:1,toMud:false}}
// Ställe mit der Objektliste abgleichen (Kauf, Verschieben, Entfernen)
function syncPens(){const L=objList(),seen={};
 for(let i=0;i<L.length;i++){const o=L[i],kind=KIND[o.type];if(!kind)continue;seen[o.id]=1;let P=PENID[o.id];
  if(!P){P={id:o.id,kind,o,area:o.area,key:'',info:null,wi:undefined,A:[],n:0,np:0,asleep:false};PENID[o.id]=P;PENS.push(P)}
  P.o=o;const key=o.area+'|'+o.x+'|'+o.z+'|'+o.w+'|'+o.d+'|'+(o.rot||0);
  if(key!==P.key){const old=P.info;P.info=penOf(o,kind);P.area=o.area;
   if(old&&P.key){const dx=P.info.ox-old.ox,dz=P.info.oz-old.oz,same=Math.abs(P.info.fx-old.fx)<.01&&Math.abs(P.info.fz-old.fz)<.01;
    for(const a of P.A){if(same){a.x+=dx;a.z+=dz;a.tx+=dx;a.tz+=dz}else{a.x=a.tx=rr(P.info.x0,P.info.x1);a.z=a.tz=rr(P.info.z0,P.info.z1);P.neu=true}}}
   P.key=key}}
 for(let i=PENS.length-1;i>=0;i--)if(!seen[PENS[i].id]){delete PENID[PENS[i].id];PENS.splice(i,1)}
 for(const o of L)if(o.ruin&&!RUIN[o.id])RUIN[o.id]={area:o.area,st:o.state}}
// Einmal je Sekunde: Anzahl/Schlaf je Stall aus GAME.view; penInfo-Änderungen der Welt übernehmen
function pollPens(){const lv=(GAME.S&&GAME.S.lv)||1;let re=false;
 for(let k=0;k<PENS.length;k++){const P=PENS[k],o=P.o;let v=null;try{v=GAME.view(P.id)}catch(e){}
  const ok=!!v&&!v.locked&&(!v.state||v.state==='ok')&&(o.lv||1)<=lv;P.n=ok?Math.min(PCFG[P.kind].max,v.count|0):0;P.asleep=!!(v&&v.asleep);
  P.np=0;   // nur gekaufte Tiere, keine Ferkel dazu
  while(P.A.length<P.n+P.np){P.A.push(newAnimal(P,P.A.length));if(!(P.da&&TUN.einzug(P,P.A[P.A.length-1])))P.neu=true}if(ok)P.da=true;
  let wi=null;try{wi=WORLD.penInfo?WORLD.penInfo(P.id):null}catch(e){}if(wi!==P.wi){if(P.wi!==undefined){P.key='';re=true}P.wi=wi}}
 if(re)syncPens()}
/* ---------- BEWEGUNGEN ----------
   Jedes Tier hat eine Pose aus Zahlen: a.p gleitet weich zum Ziel ZI, OV kommt als schnelles Zittern oder Wippen obendrauf.
   Zwischen den Wegen spielt es Bewegungen ab: a.akt = Name, a.at = Zeit darin, a.ad = Dauer. Liste mit [Häufigkeit, Dauer von, bis].
   Neue Bewegung: hier eintragen, in der Pose-Funktion der Tierart beschreiben, im Testhof erscheint der Knopf von selbst. */
const BEW={
 hen:{picken:[5,2.6,5],scharren:[3,2.6,3.6],gucken:[2.5,1.6,3.4],putzen:[1.6,3,4.6],flattern:[1,1.7,2.2],staubbad:[.8,5.5,8],schuetteln:[.9,1,1.2]},
 cow:{grasen:[6,8,15],kauen:[2.6,4,8],umsehen:[1.6,3,5],fliegen:[1.4,3,4.5],lecken:[1.1,4,5.5],muhen:[.8,2.8,3.2],liegen:[1,16,28],hopsen:[.3,2.4,2.4]},
 pigB:{wuehlen:[3.4,4,8],schnuppern:[2,2.4,4],liegen:[1.1,8,15],sitzen:[1,3.5,6],kratzen:[1.1,3,4],hopsen:[.7,1.9,1.9],schuetteln:[.7,1.1,1.3],suhlen:[0,11.4,11.4]},
 pigT:{wuehlen:[6,5,9],schnuppern:[3,2.4,4],liegen:[.9,8,15],sitzen:[.7,3.5,6],kratzen:[.9,3,4],hopsen:[.5,1.9,1.9],schuetteln:[.6,1.1,1.3],suhlen:[0,11.4,11.4]}};
const ZI=new Float32Array(24),OV=new Float32Array(24),PF=new Float32Array(24);
const huell=(t,d,a=.35,b=a)=>Math.min(sst(0,a,t),1-sst(d-b,d,t)),bruch=x=>x-Math.floor(x);
function starte(a,kind,name){const B=BEW[kind];if(!B[name])return;a.akt=name;a.at=0;a.ad=rr(B[name][1],B[name][2]);a.dir=Math.random()<.5?-1:1;a.tk=0;a.zufall=Math.random()*9}
function waehle(P,a){const B=BEW[P.kind];let s=0;for(const k in B)if(k!==a.vor)s+=B[k][0];let r=Math.random()*s;for(const k in B){if(k===a.vor)continue;r-=B[k][0];if(r<=0&&B[k][0]){a.vor=k;return starte(a,P.kind,k)}}}
// Tagesablauf: ein paar Bewegungen, dann ein neuer Platz. Liefert true, solange das Tier läuft
function lebe(P,a,n,dt,v,turn){
 {const q=TUN.tier(P,a,n,dt,v,turn);if(q!==null)return q}   // Besuch im Gehege, Einzug durchs Tor
 if(a.akt){a.at+=dt;if(a.at>=a.ad){const w=a.akt;a.akt=null;a.q--;a.wait=rr(.1,.6);if(P.kind==='pigT'&&w==='wuehlen'&&Math.random()<.3)starte(a,P.kind,'hopsen')}return false}
 if(a.wait>0){a.wait-=dt;return false}
 if(a.q>0){waehle(P,a);return false}
 if(!a.unter){const m=P.info.mud;a.toMud=!!m&&Math.random()<.3&&!P.A.some((b,i)=>i<n&&b!==a&&(b.akt==='suhlen'||b.toMud));a.gt=0;
  if(a.toMud){const w=rr(0,TAU),r=m.r*.25;a.tx=m.x+Math.cos(w)*r;a.tz=m.z+Math.sin(w)*r}else if(!ziel(P,a,n)){a.q=1;return false}
  a.unter=true;a.eilig=P.kind==='hen'&&Math.random()<.18}
 const g=gehe(P,a,n,v*(a.eilig?2.1:1),turn,dt);
 if(!g){a.unter=false;a.q=1+(Math.random()*2.4|0);a.wait=.15;if(a.toMud&&Math.hypot(a.tx-a.x,a.tz-a.z)<.6)starte(a,P.kind,'suhlen');a.toMud=false}
 return g===1}
function nacht(P,n){if(P.asleep)betten(P,n);else if(P.bn){P.bn=0;for(const a of P.A){a.bett=null;a.imBett=false;a.bt=0}}}
// Zum Schlafplatz gehen und dabei um die anderen herumlaufen; true, sobald das Tier dort ist. Kommt es nicht durch, legt es sich dort hin, wo es steht
function insBett(P,a,n,v,turn,dt,liegt0){a.akt=null;a.unter=a.toMud=false;a.q=1;const sp=a.bett||a,dx=sp.x-a.x,dz=sp.z-a.z,d=Math.hypot(dx,dz);
 if(!liegt0&&!a.imBett){a.bt=(a.bt||0)+dt;if(d<.07||a.bt>5&&d<.3||a.bt>16)a.imBett=true;
  else{let ux=dx/d,uz=dz/d;const K=KO[P.kind],S=kapS(P.kind),w=(K.R+K.S)*S*1.5;for(let i=0;i<n;i++){const b=P.A[i];if(b===a)continue;const ex=b.x-a.x,ez=b.z-a.z,q=Math.hypot(ex,ez),vo=(ex*dx+ez*dz)/d;if(q>w+K.v*S||vo<=0||vo>d+.2)continue;const se=ex*uz-ez*ux>0?-1:1,k=1.3*(1-q/(w+K.v*S))+.25;const ox=ux;ux+=uz*se*k;uz-=ox*se*k}
   const l=Math.hypot(ux,uz)||1,s=Math.min(d,v*dt);a.x+=ux/l*s;a.z+=uz/l*s;a.yaw=dampA(a.yaw,Math.atan2(ux,uz),turn,dt);return false}}
 a.yaw=dampA(a.yaw,P.info.yaw,1.5,dt);return true}
// Schrittzähler aus der wirklich gelaufenen Strecke (cy = Meter je Schrittfolge): die Füße rutschen nicht
function schreite(a,dt,cy,ein){const d=a.lx===undefined?0:Math.hypot(a.x-a.lx,a.z-a.lz);a.lx=a.x;a.lz=a.z;const v=dt>0?d/dt:0;a.ph+=Math.min(d,.2)/cy;a.walk=damp(a.walk,ein||v>.12?clamp(v/.35,0,1):0,8,dt)}
let SW=0,LI=0;   // Beinschwung und Anheben für Phase u (0..1), st = Anteil am Boden
function schritt(u,A,st){u=bruch(u);if(u<st){SW=A*(1-2*u/st);LI=0}else{const k=(u-st)/(1-st);SW=-A*Math.cos(k*PI);LI=Math.sin(k*PI)}}
function gleite(a,rate,dt){const p=a.p||(a.p=new Float32Array(24)),k=1-Math.exp(-rate*dt);for(let i=0;i<24;i++){p[i]+=(ZI[i]-p[i])*k;PF[i]=p[i]+OV[i]}}
const zwinker=(a,dt)=>{a.bz=(a.bz===undefined?rr(1,4):a.bz)-dt;if(a.bz<0)a.bz=rr(1.8,5.5);return a.bz<.13};
// Teil an Körpermatrix _M2 hängen
const teil=(m,i,x,y,z,rx,ry,rz,sx=1,sy=1,sz=1)=>{_M.compose(_P.set(x,y,z),_Q.setFromEuler(_E.set(rx,ry,rz,'YXZ')),_S.set(sx,sy,sz));_M.premultiply(_M2);m.setMatrixAt(i,_M)};
// Körper um den Punkt (0, py) neigen (rx = Nase runter, rz = Seite) und in die Welt stellen
function rumpf(a,sc,py,dy,rx,rz,sx=1,sy=1,sz=1,ry=0){_M2.compose(_P.set(a.x,(py+dy)*sc,a.z),_Q.setFromEuler(_E.set(rx,a.yaw+ry,rz,'YXZ')),_S.set(sc*sx,sc*sy,sc*sz));_M.makeTranslation(0,-py,0);_M2.multiply(_M)}

/* Krümel: Matschspritzer, Erde, Staub, Federn. Ein gemeinsamer Vorrat kleiner Kugeln */
const KR={m:null,L:[],i:0,N:110};
function kruemel(x,y,z,vx,vy,vz,s,col,life,art=0){const k=KR.L[KR.i=(KR.i+1)%KR.N];k.x=x;k.y=y;k.z=z;k.vx=vx;k.vy=vy;k.vz=vz;k.s=s;k.t=0;k.d=life;k.a=art;k.c=col}
const F_MATSCH=new THREE.Color('#4b2f1f'),F_ERDE=new THREE.Color('#7a5638'),F_STAUB=new THREE.Color('#c9ab7e'),F_GRAS=new THREE.Color('#5f9a3c'),F_FEDER=new THREE.Color('#fbf6ea'),F_WASSER=new THREE.Color('#8fd0ec');
const F3=c=>new THREE.Color(c),F_BLATT={h:[F3('#e0a02c'),F3('#c9671f'),F3('#d9c33a')]},F_ART={wasser:[F_WASSER],holz:[F3('#c98f55'),F3('#8a5a32'),F3('#e6c08c')],saege:[F3('#e6c08c'),F3('#cf9f62'),F3('#dcb077')],mehl:[F3('#f4f1e8'),F3('#ddd9ce'),F3('#c9c5ba')],stein:[F3('#9aa0a6'),F3('#c3c7c9'),F3('#767d84')],laub:[F_GRAS,F3('#3f7a2c'),F3('#86b84e')],erde:[F_ERDE,F_MATSCH,F3('#93694a')],bunt:[F3('#e8463c'),F3('#ffd23f'),F3('#4fae4a'),F3('#4b9be0'),F3('#fff6e0')],reif:[F3('#ffe27a'),F3('#fff6cf'),F3('#ffc94a')],alles:[F_ERDE,F_STAUB,F_GRAS]};
function updKruemel(dt){let n=0;for(const k of KR.L){if(k.t>=k.d)continue;k.t+=dt;const u=k.t/k.d;if(k.a===1){k.vx*=1-2*dt;k.vz*=1-2*dt;k.vy*=1-2*dt}else if(k.a===2){k.vy=damp(k.vy,-.35,4,dt);k.vx=damp(k.vx,Math.sin(k.t*5+k.s*90)*.3,4,dt)}else k.vy-=7*dt;
  k.x+=k.vx*dt;k.y+=k.vy*dt;k.z+=k.vz*dt;if(k.y<.02){k.y=.02;k.vx=k.vz=0;k.vy=0}const s=k.s*(k.a===1?(.5+1.1*u)*(1-sst(.45,1,u)):1-sst(.75,1,u)),f=k.a===2,sp=k.a===3;   // 3 = flacher Holzspan, der sich im Flug überschlägt
  _M.compose(_P.set(k.x,k.y,k.z),_Q.setFromEuler(_E.set(sp?k.t*(9+k.s*60):f?k.t*3:0,sp?k.s*200:k.t*2,sp?k.t*7:f?.6:0)),_S.set(s*(sp?1.9:f?1.6:1),s*(sp?.24:f?.18:.85),s*(sp?.75:1)));KR.m.setMatrixAt(n,_M);KR.m.setColorAt(n++,k.c)}
 setCount(KR.m,n);if(n)KR.m.instanceColor.needsUpdate=true}
// Spritzer rundum, bei vorn!==null nur in diese Richtung
function spritz(a,sc,n,col,s,v,y,vorn=null,r=.3,art=0){for(let i=0;i<n;i++){const w=vorn===null?rr(0,TAU):a.yaw+vorn+rr(-.5,.5),q=v*rr(.5,1.1);kruemel(a.x+Math.sin(w)*r*sc,y*sc,a.z+Math.cos(w)*r*sc,Math.sin(w)*q,rr(.7,1.5)*v*(art===1?.35:1),Math.cos(w)*q,s*rr(.6,1.2)*sc,col,rr(.5,.95)*(art?1.5:1),art)}}

/* HUHN: 0 Neigung, 1 Rollen, 2 Höhe, 3/4 Flügel links/rechts, 5 Kopf runter, 6 Kopf drehen, 7 Kopf schief, 8 Kopf vor, 9 Hals hoch, 10 Hocken, 11/12 Beine, 13 Aufplustern */
function poseHuhn(P,h,i,dt,asleep){ZI.fill(0);OV.fill(0);const t=h.at,e=h.akt?huell(t,h.ad):0,sc=h.sc*CFG.henScale;let zu=zwinker(h,dt),rate=11;
 if(h.walk>.05){const w=h.walk,k=bruch(h.ph*2);OV[8]=.05*w*(k<.65?1-2*k/.65:-1+2*(k-.65)/.35);OV[1]=.07*Math.sin(h.ph*TAU)*w;OV[2]=.022*Math.abs(Math.sin(h.ph*TAU))*w;OV[3]=OV[4]=h.eilig?w*(.55+.25*Math.sin(clk*22)):0;ZI[0]=h.eilig?.22*w:0;ZI[9]=h.eilig?.05:.015;
  for(let l=0;l<2;l++){schritt(h.ph+l*.5,.62,.6);OV[11+l]=SW*w}}
 if(asleep==='da'){ZI[10]=1;ZI[13]=.1+.02*Math.sin(clk*1.5+h.ph0);ZI[5]=.3;ZI[6]=.5*h.rs;ZI[9]=-.07;zu=h.p&&h.p[10]>.6;rate=3}
 else switch(h.akt){
  case'picken':{const z=t*2.3+h.zufall,ser=bruch(z/5)<.72,k=bruch(z),down=ser?sst(.1,.3,k)*(1-sst(.42,.62,k)):0;ZI[0]=(ser?.5:.05)*e;ZI[5]=(ser?.45:-.1)*e;OV[0]=.36*down*e;OV[5]=.42*down*e;ZI[6]=ser?0:.6*h.dir*Math.sin(z);if(down>.95&&h.tk!==Math.floor(z)){h.tk=Math.floor(z);spritz(h,sc,2,F_ERDE,.016,.5,.03,0,.42)}break}
  case'scharren':{const z=t/.36,j=Math.floor(z),k=bruch(z),phase=bruch(t/1.75),an=phase<.62?1:0,l=Math.floor(t/1.75)%2;ZI[0]=(an?.22:.6)*e;ZI[5]=(an?.25:.55)*e;if(an){OV[11+l]=(k<.35?lerp(0,.75,k/.35):lerp(.75,-.95,sst(.35,.6,k))*(1-sst(.75,1,k)))*e;OV[2]=.03*Math.sin(k*PI)*e;OV[1]=(l?.1:-.1)*e;if(k>.45&&h.tk!==j){h.tk=j;spritz(h,sc,5,F_ERDE,.026,1.3,.05,PI,.12)}}else{OV[0]=.25*Math.max(0,Math.sin(t*17))*e;OV[5]=.3*Math.max(0,Math.sin(t*17))*e}break}
  case'gucken':{h.lt-=dt;if(h.lt<=0){h.lt=rr(.3,.9);h.lk=rr(-1.1,1.1);h.ls=rr(-.4,.4)}ZI[6]=h.lk*e;ZI[7]=(h.ls||0)*e;ZI[9]=.045*e;ZI[0]=-.08*e;rate=16;break}
  case'putzen':{const s=h.dir,k=Math.sin(t*16)*(bruch(t*.7)<.7?1:0);ZI[6]=2.2*s*e;ZI[5]=.55*e;ZI[7]=.25*s*e;ZI[s>0?3:4]=.5*e;ZI[13]=.05*e;OV[5]=.13*k*e;OV[6]=.1*k*e;zu=zu||e>.8&&bruch(t*.35)<.5;break}
  case'flattern':{const f=huell(t,h.ad,.25,.45);ZI[0]=-.42*e;ZI[9]=.06*e;OV[3]=OV[4]=(.95+.85*Math.sin(t*30))*f;OV[2]=.13*Math.abs(Math.sin(t*5.2))*f;ZI[5]=.2*e;for(const l of[11,12])OV[l]=-.35*f*Math.abs(Math.sin(t*5.2));if(t>.4&&!h.tk){h.tk=1;spritz(h,sc,4,F_FEDER,.05,.7,.35,null,.2,2);spritz(h,sc,5,F_STAUB,.06,.8,.05,null,.25,1)}break}
  case'staubbad':{const f=huell(t,h.ad,.7,1.2),b=bruch(t*.45)<.62?1:.15;ZI[10]=f;ZI[13]=.12*f;ZI[1]=.28*h.dir*f;OV[1]=.2*Math.sin(t*9)*f*b;OV[3]=(.35+.35*Math.sin(t*21))*f*b;OV[4]=(.35+.35*Math.sin(t*21+1.5))*f*b;ZI[6]=.8*h.dir*f;ZI[7]=.4*h.dir*f;OV[11]=.35*Math.sin(t*14)*f*b;zu=zu||f>.8;if(b===1&&f>.5&&t-h.tk>.16){h.tk=t;spritz(h,sc,2,F_STAUB,.075,.75,.08,null,.25,1)}break}
  case'schuetteln':{ZI[13]=.14*e;OV[1]=.22*Math.sin(t*36)*e;OV[6]=.3*Math.sin(t*36+.8)*e;OV[3]=OV[4]=.3*e;if(t>.35&&!h.tk){h.tk=1;spritz(h,sc,3,F_STAUB,.05,.7,.3,null,.2,1);spritz(h,sc,1,F_FEDER,.045,.5,.35,null,.2,2)}break}}
 {const b=kopfZu(h,dt);if(b&&!h.akt)ZI[6]=lerp(ZI[6],clamp(h.bv,-1.3,1.3),b)}
 gleite(h,rate,dt);h.sit=PF[10];const B=HEN,p=PF,pf=1+p[13],hk=h.sit;
 rumpf(h,sc,.2,p[2]-.135*hk,p[0],p[1],pf,1+p[13]*.6,1+p[13]*.5);B.body.setMatrixAt(i,_M2);
 const c=HT[h.tint];_C.setRGB(c[0],c[1],c[2]);B.body.setColorAt(i,_C);B.head.setColorAt(i,_C);B.lid.setColorAt(i,_C);
 for(let s=0;s<2;s++){const q=s?-1:1,f=Math.max(0,p[3+s]);teil(B.wing,i*2+s,q*.165,.385,.02,-.25*Math.min(1,f),0,q*f,1,1+.38*Math.min(1.2,f),1+.1*f);B.wing.setColorAt(i*2+s,_C)}
 for(let l=0;l<2;l++)teil(B.leg,i*2+l,l?-.06:.06,.17,0,-p[11+l]-p[0]*.9,0,0,1,Math.max(.05,1-hk*.9),1);
 teil(B.head,i,0,.42+p[9],.13+p[8],p[5],p[6],p[7],1/pf,1,1);B.lid.setMatrixAt(i,zu?_M:M_NULL);
 blob(h.x,h.z,.42*sc,.5*sc,h.yaw)}
function updHenPen(P,dt,base){const n=Math.min(P.n,ACAP.hen-base),A=P.A;if(n<=0)return base;nacht(P,n);platz(P,n,dt);
 for(let i=0;i<n;i++){const h=A[i];let da=null,ein=false;if(P.asleep)da=insBett(P,h,n,1.1,8,dt,h.sit>.4)?'da':null;else if(h.sit>.35&&!h.akt)h.wait=Math.max(h.wait,.1);
  if(!P.asleep)ein=lebe(P,h,n,dt,h.v,10);schreite(h,dt,.56,ein);poseHuhn(P,h,base+i,dt,da)}return base+n}
function zzz(hx,hy,hz,i,s0){if(zN>=CFG.zMax-3||typeof JAHR!=='undefined'&&JAHR.laeuft)return;/* im Film der Jahreszeiten ist niemand auf dem Hof: kein Schnarchen aus der leeren Hütte (Bastian, 28.12.2026) */for(let q=0;q<3;q++){const k=(clk*.32+q/3+i*.17)%1,s=s0*(k<.15?k/.15:k>.8?(1-k)/.2:1)*(.7+.5*k);
 _M.compose(_P.set(hx+.25*s0*3*Math.sin(k*5+i)+k*s0,hy+k*1.2*s0*3,hz),WORLD.camera.quaternion,_S.set(s,s,s));Z.setMatrixAt(zN++,_M)}}

/* KUH: 0 Höhe, 1 Neigung, 2 Rollen, 3 Hals (− hoch, + runter), 4 Hals drehen, 5 Kopf (absolut), 6 Kopf drehen, 7 Kopf schief, 8–11 Beine, 12 vorn liegen, 13 hinten liegen, 14 Schwanz seitlich, 15 Schwanz heben, 16 Bauch */
function poseKuh(P,c,i,dt,asleep){ZI.fill(0);OV.fill(0);const t=c.at,e=c.akt?huell(t,c.ad,.8):0,cs=c.sc*CFG.cowScale;let zu=zwinker(c,dt),kau=0,rate=4.5;
 ZI[3]=-.62;ZI[5]=.16;OV[14]=.22*Math.sin(clk*1.9+c.ph0);OV[16]=.012*Math.sin(clk*1.7+c.ph0);
 if(c.walk>.03){const w=c.walk;for(let l=0;l<4;l++){schritt(c.ph+[.25,.75,0,.5][l],.4,.64);OV[8+l]=SW*w;OV[18+l]=LI*w}OV[1]=.018*Math.sin(c.ph*2*TAU)*w;OV[2]=.03*Math.sin(c.ph*TAU)*w;OV[0]=.018*Math.sin(c.ph*2*TAU+1)*w;OV[3]=.075*Math.sin(c.ph*2*TAU+.7)*w;OV[5]=.05*Math.sin(c.ph*2*TAU+.2)*w}
 if(asleep==='da'){ZI[12]=1;ZI[13]=c.p&&c.p[12]>.6?1:0;ZI[3]=.28;ZI[4]=.75*c.rs;ZI[5]=.62;ZI[6]=.45*c.rs;zu=c.p&&c.p[13]>.7;rate=1.9;OV[16]=.025*Math.sin(clk*1.2+c.ph0)}
 else switch(c.akt){
  case'grasen':{const k=bruch(t/1.5),zug=sst(.7,.8,k)*(1-sst(.82,1,k)),hoch=bruch((t+c.zufall)/7)>.8?1:0;if(hoch){ZI[3]=lerp(-.62,.25,e);ZI[5]=.35;kau=e}else{ZI[3]=lerp(-.62,.82,e);ZI[5]=lerp(.16,1.0,e);ZI[4]=.3*Math.sin(t*.62+c.zufall)*e;OV[5]=(-.16*zug+.03*Math.sin(t*11))*e;OV[7]=.12*zug*c.dir*e;if(zug>.9&&e>.9&&c.tk!==Math.floor(t/1.5)){c.tk=Math.floor(t/1.5);spritz(c,cs,2,F_GRAS,.02,.6,.12,0,1.45)}}
   c.lauf=e>.9&&!hoch&&bruch((t+c.zufall)/5)<.22?.3:0;break}
  case'fressen':FUTTER.fressen(ZI,OV,t,e,c,'cow');break;
  case'kauen':ZI[4]=.25*Math.sin(t*.5+c.zufall)*e;kau=e;break;
  case'umsehen':ZI[4]=.75*Math.sin(t*1.25+c.zufall)*e;ZI[6]=.5*Math.sin(t*1.25+c.zufall+.3)*e;ZI[3]=-.75;break;
  case'fliegen':{const b=bruch(t*.55)<.4?1:0;OV[14]=1.05*Math.sin(t*5.4)*e;ZI[15]=.45*e;OV[7]=.24*Math.sin(t*17)*b*e;OV[6]=.18*Math.sin(t*17+1)*b*e;ZI[3]=-.7;const k=bruch(t*.8),l=c.dir>0?2:3;OV[8+l]=.35*Math.max(0,Math.sin(k*PI*2))*e;OV[18+l]=1.3*Math.max(0,Math.sin(k*PI*2))*e;break}
  case'lecken':ZI[3]=-.12*e-.62*(1-e);ZI[4]=.88*c.dir*e;ZI[6]=1.3*c.dir*e;ZI[5]=.42*e+.16;OV[5]=.13*Math.sin(t*6)*e;OV[6]=.09*Math.sin(t*6+1)*e;zu=zu||e>.9;break;
  case'muhen':{const m=sst(.5,.95,t)*(1-sst(2,2.5,t));ZI[3]=lerp(-.62,-.38,m);ZI[5]=lerp(.16,-.5,m);OV[5]=.022*Math.sin(t*38)*m;OV[16]=.05*m;ZI[15]=.35*m;zu=zu||m>.7;rate=6;break}
  case'liegen':{const f=sst(.1,1.1,t)*(1-sst(c.ad-1.1,c.ad-.1,t)),h=sst(.8,1.9,t)*(1-sst(c.ad-2.1,c.ad-1.1,t));ZI[12]=f;ZI[13]=h;const r=f*h;ZI[3]=lerp(-.62,-.42,r)+.35*(f-r);ZI[4]=.35*Math.sin(t*.3+c.zufall)*r;kau=r;zu=zu||r>.9&&bruch(t*.12)<.55;rate=9;break}
  case'hopsen':{const k=bruch(t/.8),u=clamp((k-.2)/.62,0,1),l=Math.sin(u*PI),d=1-sst(0,.2,Math.min(Math.abs(k-.1),Math.abs(k-.92))*2),f=huell(t,c.ad,.25);OV[0]=(.3*l-.07*d)*f;OV[1]=-.13*Math.cos(u*PI)*l*1.6*f;OV[2]=.05*Math.sin(t*3.9)*l*f;OV[8]=.5*l*f;OV[9]=.34*l*f;OV[18]=3.2*l*f+.8*d*f;OV[19]=2.6*l*f+.8*d*f;const h=sst(.3,.65,u)*(1-sst(.72,1,u));OV[10]=-.5*h*f;OV[11]=-.38*h*f;OV[20]=OV[21]=(1.6*l*(1-h)+.8*d)*f;OV[16]+=.035*d*f;ZI[15]=.95*f;OV[14]+=.35*Math.sin(t*7)*f;OV[7]=.07*Math.sin(t*7.8)*f;OV[3]=-.1*l*f;ZI[3]=-.68;break}}
 {const b=kopfZu(c,dt);if(b&&c.akt!=='liegen'){ZI[4]=lerp(ZI[4],clamp(c.bv*.55,-.8,.8),b);ZI[6]=lerp(ZI[6],clamp(c.bv*.45,-.75,.75),b);if(!c.akt)ZI[3]=lerp(ZI[3],-.7,b)}if(c.wedel){OV[14]+=c.wedel*Math.sin(clk*3.3+c.ph0);ZI[15]=.18*c.wedel;ZI[2]+=c.neig||0}}
 if(c.akt!=='grasen')c.lauf=0;if(kau){const k=t*6.2;OV[7]+=.05*Math.sin(k)*kau;OV[6]+=.045*Math.cos(k)*kau;OV[5]+=.022*Math.sin(k*2)*kau}
 gleite(c,rate,dt);const p=PF,B=COW,f=clamp(p[12],0,1),h=clamp(p[13],0,1);c.lie=Math.max(f,h);
 rumpf(c,cs,.8,p[0]-.215*(f+h),p[1]+.4*(f-h),p[2]+.07*f*h*c.rs,1+p[16],1+p[16],1);
 if(c.v){if(CN.b<ACAP.cow)B.bodyB.setMatrixAt(CN.b++,_M2)}else if(CN.a<ACAP.cow)B.bodyA.setMatrixAt(CN.a++,_M2);
 for(let l=0;l<4;l++){const v=l<2,k=v?f:h,s=l%2?-1:1;teil(B.leg,i*4+l,s*(.25+(v?-.06:.05)*k),.64-(v?.01:.02)*k,(v?.52:-.56)+(v?-.2:.2)*k,-(p[8+l]*(1-k)+1.36*k),s*(v?-.12:.16)*k,0,1-.12*k,(1-.13*p[18+l])*(1-(v?.2:.3)*k),1-.12*k)}
 teil(B.tail,i,0,1.36,-.82,.12+p[15]+.75*h,0,p[14]*(1-.5*h));
 _M.makeRotationFromEuler(_E.set(p[3],p[4],0,'YXZ'));_M.setPosition(0,1.12,.6);_M.premultiply(_M2);B.neck.setMatrixAt(i,_M);
 _MN.makeRotationFromEuler(_E.set(p[5]-p[3],p[6],p[7],'YXZ'));_MN.setPosition(0,.05,.45);_MN.premultiply(_M);B.head.setMatrixAt(i,_MN);B.lid.setMatrixAt(i,zu?_MN:M_NULL);
 if(asleep&&h>.8)zzz(c.x+Math.sin(c.yaw+.5*c.rs)*1.25*cs,1.1*cs,c.z+Math.cos(c.yaw+.5*c.rs)*1.25*cs,i,.34*cs);
 blob(c.x,c.z,1.05*cs,1.9*cs,c.yaw)}
function kopfZu(a,dt){if(a.blick==null&&!a.bw)return 0;a.bw=damp(a.bw||0,a.blick==null?0:1,5,dt);if(a.blick!=null)a.bv=a.blick;if(a.bw<.01)a.bw=0;return a.bw}   // Blick zur Figur (tun.js)
function updCowPen(P,dt,base){const n=Math.min(P.n,ACAP.cow-base),A=P.A;if(n<=0)return base;nacht(P,n);platz(P,n,dt);
 for(let i=0;i<n;i++){const c=A[i];let da=null,ein=false;if(P.asleep)da=insBett(P,c,n,.75,4,dt,c.lie>.25)?'da':null;
  else if(c.lie>.15&&!c.akt){c.wait=.2}else{ein=lebe(P,c,n,dt,.62,2.2);if(c.lauf&&!voraus(P,c,n,Math.sin(c.yaw),Math.cos(c.yaw))){c.x+=Math.sin(c.yaw)*c.lauf*dt;c.z+=Math.cos(c.yaw)*c.lauf*dt}}
  schreite(c,dt,.72,ein);poseKuh(P,c,base+i,dt,da)}return base+n}

/* SCHWEIN: 0 Höhe, 1 Neigung, 2 Rollen, 3 Kopf runter, 4 Kopf drehen, 5 Kopf schief, 6–9 Beine, 10 vorn liegen, 11 hinten liegen, 12 Bauch, 13 seitlich, 18–21 Beine heben
   Suhlen: hinknien, auf die Seite, auf den Rücken und strampeln, weiter auf die andere Seite, aufstehen und schütteln */
function poseSchwein(P,g,i,dt,asleep){ZI.fill(0);OV.fill(0);const t=g.at,e=g.akt?huell(t,g.ad,.4):0,sc=g.sc*CFG.pigScale,truf=P.kind==='pigT',B=PIG;let zu=zwinker(g,dt),rate=8,roll=0,wedel=g.walk>.3?9:3.5,wa=.35;
 OV[12]=.012*Math.sin(clk*2.1+g.ph0);
 if(g.walk>.03){const w=g.walk;for(let l=0;l<4;l++){schritt(g.ph+(l===0||l===3?0:.5),.55,.56);OV[6+l]=SW*w;OV[18+l]=LI*w}OV[0]=.03*Math.abs(Math.sin(g.ph*TAU))*w;OV[2]=.05*Math.sin(g.ph*TAU)*w;OV[3]=.06*Math.sin(g.ph*2*TAU)*w;OV[1]=.02*Math.sin(g.ph*2*TAU+1)*w}
 let matsch=false;
 if(asleep==='da'){ZI[2]=1.38*g.rs;ZI[0]=-.17;ZI[12]=.02;ZI[6]=ZI[7]=.35;ZI[8]=ZI[9]=-.15;ZI[3]=.12;OV[12]=.03*Math.sin(clk*1.5+g.ph0);OV[3]=.03*Math.sin(clk*1.5+g.ph0);zu=Math.abs(g.p?g.p[2]:0)>.8;rate=2.2;wa=.08}
 else switch(g.akt){
  case'wuehlen':{const k=bruch(t/2.1),wurf=sst(.78,.86,k)*(1-sst(.9,1,k));ZI[1]=.14*e;ZI[3]=.8*e;OV[3]=(.07*Math.sin(t*13)-.75*wurf)*e;ZI[4]=.38*Math.sin(t*1.7+g.zufall)*e;OV[4]=.07*Math.sin(t*13+1)*e;OV[0]=.012*Math.sin(t*13)*e;OV[6]=.12*Math.sin(t*3)*e;OV[7]=-.12*Math.sin(t*3)*e;wedel=8;const q=Math.floor(t/.3);if(e>.8&&wurf<.1&&g.tk!==q){g.tk=q;spritz(g,sc,2,F_ERDE,.028,.7,.06,0,.95)}if(wurf>.9&&g.tw!==Math.floor(t/2.1)){g.tw=Math.floor(t/2.1);spritz(g,sc,6,F_ERDE,.036,1.3,.35,0,.95)}break}
  case'fressen':FUTTER.fressen(ZI,OV,t,e,g,'pig');wedel=11;wa=.5;break;
  case'schnuppern':ZI[3]=-.32*e;ZI[4]=.6*Math.sin(t*1.5+g.zufall)*e;OV[3]=.045*Math.sin(t*22)*(bruch(t*1.2)<.6?1:0)*e;ZI[1]=-.05*e;break;
  case'liegen':{const v=sst(.05,.7,t)*(1-sst(g.ad-.6,g.ad,t)),h=sst(.45,1.2,t)*(1-sst(g.ad-1,g.ad-.4,t));ZI[10]=v;ZI[11]=h;ZI[3]=.22*h;ZI[4]=.3*g.dir*h;OV[12]=.022*Math.sin(t*1.8)*h;zu=zu||h>.9&&bruch(t*.1+g.zufall)<.7;rate=11;wa=.2;break}
  case'sitzen':case'kratzen':{const f=huell(t,g.ad,.6),s=g.dir;ZI[1]=-.5*f;ZI[0]=-.09*f;ZI[6]=ZI[7]=-.5*f;ZI[11]=.85*f;ZI[3]=.3*f;ZI[4]=.45*Math.sin(t*.9+g.zufall)*f;rate=9;
   if(g.akt==='kratzen'){const l=s>0?8:9,b=bruch(t*.6)<.75?f:f*.3;ZI[2]=.2*s*f;ZI[4]=-.35*s*f;ZI[5]=.38*s*f;g.kr=l;OV[l]=(1.0+.34*Math.sin(t*27))*b;OV[2]=.03*Math.sin(t*27)*b;OV[5]+=.04*Math.sin(t*27)*b;zu=zu||f>.8}break}
  case'hopsen':{const k=bruch(t/.6),l=Math.sin(k*PI),f=huell(t,g.ad,.15);OV[0]=.26*l*f;OV[1]=.2*Math.cos(k*PI)*-1*f;OV[6]=OV[7]=.7*l*f;OV[8]=OV[9]=-.7*l*f;OV[12]=(l<.15?.07:-.02)*f;ZI[3]=-.2*f;g.yaw+=g.dir*3.3*l*f*dt;wedel=16;wa=.6;zu=zu||l>.4;if(k<.12&&g.tk!==Math.floor(t/.6)){g.tk=Math.floor(t/.6);spritz(g,sc,4,F_STAUB,.07,.7,.05,null,.3,1)}break}
  case'schuetteln':OV[2]=.2*Math.sin(t*34)*e;OV[5]=.35*Math.sin(t*34+.9)*e;wedel=20;wa=.7;zu=zu||e>.5;if(g.mud>.2&&t-g.tk>.09&&e>.4){g.tk=t;spritz(g,sc,2,F_MATSCH,.035,1.7,.6)}break;
  case'suhlen':{matsch=true;const l=sst(0,.9,t)*(1-sst(9.1,10,t)),s=g.dir,ob=sst(3.9,4.8,t)*(1-sst(7.2,8.1,t)),sh=sst(10,10.2,t)*(1-sst(11,11.4,t));
   ZI[10]=ZI[11]=sst(0,.8,t)*(1-sst(1,1.7,t))+sst(8.3,8.9,t)*(1-sst(9.1,9.9,t));ZI[0]=-.2*sst(.9,1.8,t)*(1-sst(8.3,9,t));
   roll=s*(1.42*sst(1,2,t)+(PI-1.42)*sst(3.7,4.7,t)+(PI-1.42)*sst(7.1,8,t)+1.42*sst(8.2,9,t));
   const reib=sst(1.9,2.3,t)*(1-sst(8,8.3,t));OV[2]=reib*(ob*.38*Math.sin(t*4.6)+(1-ob)*.17*Math.sin(t*6));OV[13]=reib*.09*Math.sin(t*(ob>.5?4.6:6)+1);
   for(let q=0;q<4;q++)OV[6+q]=ob*(.6*Math.sin(t*8.5+[0,PI,PI*.6,PI*1.6][q]))+(1-ob)*reib*.3*Math.sin(t*5+q*1.7);
   ZI[3]=.25*l-.45*ob;OV[4]=.28*Math.sin(t*4.6+.8)*reib;OV[5]=.12*Math.sin(t*4.6)*reib;zu=zu||reib>.6;wedel=13;wa=.6;OV[2]+=.22*Math.sin(t*34)*sh;OV[5]+=.35*Math.sin(t*34+.9)*sh;
   if((reib>.5&&t-g.tk>.17)||(sh>.4&&t-g.tk>.08)){g.tk=t;spritz(g,sc,sh>.4?3:2,F_MATSCH,.045,sh>.4?1.8:1.25,sh>.4?.6:.12,null,.45)}rate=9;break}}
 {const b=kopfZu(g,dt);if(b&&(!g.akt||g.akt==='sitzen')){ZI[4]=lerp(ZI[4],clamp(g.bv,-.95,.95),b);ZI[3]=lerp(ZI[3],-.22,b);wedel=lerp(wedel,8,b)}}
 g.mud=matsch?Math.min(1,g.mud+dt*.2):Math.max(0,g.mud-dt*(asleep?.01:.012));
 gleite(g,rate,dt);const p=PF,v=clamp(p[10],0,1),h=clamp(p[11],0,1);g.side=matsch&&t>.3&&t<9.8?1:Math.max(v*h,Math.min(1,Math.abs(p[2])/1.2));
 const nied=.065*(v+(g.akt==='sitzen'||g.akt==='kratzen'?0:h)),sl=p[13]*sc,gx=g.x,gz=g.z;if(sl){g.x+=Math.cos(g.yaw)*sl;g.z-=Math.sin(g.yaw)*sl}
 rumpf(g,sc,.52,p[0]-nied,p[1]+.18*(v-(g.akt==='sitzen'||g.akt==='kratzen'?v:h)),p[2]+roll,1+p[12],1+p[12],1-p[12]*.6);g.x=gx;g.z=gz;
 const mf=g.mud*.85;_C.setRGB(1,1,1).lerp(MUD,mf);if(truf){if(PN.t<ACAP.pig){B.bodyT.setColorAt(PN.t,_C);B.bodyT.setMatrixAt(PN.t++,_M2)}}else if(PN.b<ACAP.pig){B.bodyB.setColorAt(PN.b,_C);B.bodyB.setMatrixAt(PN.b++,_M2)}
 _C2.copy(truf?BROWN:PINK).multiply(_C);
 for(let l=0;l<4;l++){const vo=l<2,k=vo?v:h,s=l%2?-1:1;teil(B.leg,i*4+l,s*(.19+.07*k),.28+.02*k,(vo?.26:-.26)+(vo?.02:.04)*k,-(p[6+l]+1.38*k),0,s*.12*k,1,(1-.22*p[18+l])*(1-.1*k),1);B.leg.setColorAt(i*4+l,_C2)}
 teil(B.tail,i,0,.6,-.56,.2,0,wa*Math.sin(clk*wedel+g.ph0));B.tail.setColorAt(i,_C2);
 teil(B.head,i,0,.56-.03*Math.max(0,p[3]),.42,p[3],p[4],p[5]);B.head.setColorAt(i,_C2);B.lid.setMatrixAt(i,zu?_M:M_NULL);B.lid.setColorAt(i,_C2);
 if(asleep==='da'&&g.side>.8)zzz(g.x+Math.sin(g.yaw)*.6*sc,.75*sc,g.z+Math.cos(g.yaw)*.6*sc,i,.3*sc);
 blob(g.x,g.z,.75*sc,1.25*sc,g.yaw)}
function updPigPen(P,dt,base){const n=Math.min(P.n,ACAP.pig-base),A=P.A;if(n<=0)return base;nacht(P,n);platz(P,n,dt);
 for(let i=0;i<n;i++){const g=A[i];let da=null,ein=false;if(P.asleep)da=insBett(P,g,n,.6,5,dt,g.side>.3)?'da':null;
  else if(g.side>.2&&!g.akt)g.wait=.2;else ein=lebe(P,g,n,dt,.6,4);
  schreite(g,dt,.58,ein);poseSchwein(P,g,base+i,dt,da)}return base+n}
// Testhof: alle Tiere einer Art (hen, cow, pig) machen sofort diese Bewegung; ein Schwein geht zum Suhlen gleich in den Matsch
function vorfuehren(art,name){let n=0;for(const P of PENS){if(P.area!==WORLD.area||!P.kind.startsWith(art)||P.asleep)continue;const m=P.info.mud;for(let i=0;i<P.n;i++){const a=P.A[i];if(name==='suhlen'){if(!m||i)continue;a.x=a.tx=m.x;a.z=a.tz=m.z}a.unter=a.toMud=false;a.q=1;a.lx=undefined;starte(a,P.kind,name);n++}}return n}
const M_NULL=new THREE.Matrix4().makeScale(0,0,0);
function updAnimals(dt,area){let hi=0,ci=0,pi=0;CN.a=CN.b=0;PN.b=PN.t=0;
 for(let k=0;k<PENS.length;k++){const P=PENS[k];if(P.area!==area||!P.n||!P.info||P.hidden)continue;
  if(P.kind==='hen')hi=updHenPen(P,dt,hi);else if(P.kind==='cow')ci=updCowPen(P,dt,ci);else pi=updPigPen(P,dt,pi)}
 setCount(HEN.body,hi);setCount(HEN.head,hi);setCount(HEN.leg,hi*2);setCount(HEN.wing,hi*2);setCount(HEN.lid,hi);if(hi){HEN.wing.instanceColor.needsUpdate=HEN.lid.instanceColor.needsUpdate=true;HEN.body.instanceColor.needsUpdate=true;HEN.head.instanceColor.needsUpdate=true}
 setCount(COW.bodyA,CN.a);setCount(COW.bodyB,CN.b);setCount(COW.head,ci);setCount(COW.neck,ci);setCount(COW.leg,ci*4);setCount(COW.tail,ci);setCount(COW.lid,ci);
 setCount(PIG.bodyB,PN.b);setCount(PIG.bodyT,PN.t);setCount(PIG.head,pi);setCount(PIG.leg,pi*4);setCount(PIG.tail,pi);setCount(PIG.lid,pi);
 if(pi)for(const k of PIGK)PIG[k].instanceColor.needsUpdate=true;updKruemel(dt)}
const PIGK=['bodyB','bodyT','head','leg','tail','lid'];
function initAnimals(){const hg=henGeos(),cg=cowGeos(),pg=pigGeos();
 HEN.body=inst(hg.body,ACAP.hen);HEN.head=inst(hg.head,ACAP.hen);HEN.leg=inst(hg.leg,ACAP.hen*2);HEN.wing=inst(hg.wing,ACAP.hen*2);HEN.lid=inst(hg.lid,ACAP.hen);
 COW.bodyA=inst(cg.bodyA,ACAP.cow);COW.bodyB=inst(cg.bodyB,ACAP.cow);COW.head=inst(cg.head,ACAP.cow);COW.neck=inst(cg.neck,ACAP.cow);COW.leg=inst(cg.leg,ACAP.cow*4);COW.tail=inst(cg.tail,ACAP.cow);COW.lid=inst(cg.lid,ACAP.cow);
 PIG.bodyB=inst(pg.bodyB,ACAP.pig);PIG.bodyT=inst(pg.bodyT,ACAP.pig);PIG.head=inst(pg.head,ACAP.pig);PIG.leg=inst(pg.leg,ACAP.pig*4);PIG.tail=inst(pg.tail,ACAP.pig);PIG.lid=inst(pg.lid,ACAP.pig);
 {const k=new PB({skin:false,tint:true,lo:-9,hi:-8});k.add(SPH(1,0,0,0,1,1,1,16,12),'#ffffff',0,{tint:1});KR.m=inst(k.build(),KR.N);KR.m.receiveShadow=false;for(let i=0;i<KR.N;i++)KR.L.push({t:1,d:0})}
 _C.setRGB(1,1,1);for(const m of[KR.m,HEN.lid,HEN.wing,PIG.lid,HEN.body,HEN.head,PIG.bodyB,PIG.bodyT,PIG.head,PIG.leg,PIG.tail])for(let i=0;i<m.instanceMatrix.count;i++)m.setColorAt(i,_C);
 syncPens();pollPens()}
/* ---------- SCHATTEN & ZEICHEN ---------- */
let BL=null,Z=null,RING=null,nb=0;
function gY(area,x,z){try{return WORLD.groundY?WORLD.groundY(area,x,z)||0:0}catch(e){return 0}}
let FLB=false;   // im Film sind die Nachbarn weg, also auch ihre Schatten
function blob(x,z,sx,sz,yaw,y=0){if(FLB)return;if(nb>=CFG.blobs)return;_M.compose(_P.set(x,y+.05,z),_Q.setFromAxisAngle(_Y,yaw),_S.set(sx,1,sz));BL.setMatrixAt(nb++,_M)}
function initMarks(){const pg=new THREE.PlaneGeometry(1,1);pg.rotateX(-PI/2);
 BL=new THREE.InstancedMesh(pg,MAT.blob,CFG.blobs);BL.frustumCulled=false;BL.renderOrder=1;BL.raycast=()=>{};BL.instanceMatrix.setUsage(THREE.DynamicDrawUsage);WORLD.scene.add(BL);
 Z=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1),MAT.z,CFG.zMax);Z.frustumCulled=false;Z.renderOrder=35;Z.raycast=()=>{};Z.count=0;Z.visible=false;WORLD.scene.add(Z);
 RING=new THREE.Mesh(new THREE.PlaneGeometry(.62,.62),MAT.ring);RING.renderOrder=40;RING.frustumCulled=false;RING.visible=false;RING.raycast=()=>{};WORLD.scene.add(RING)}
function updRing(dt){const H=AV.H,m=H.m,on=CFG.ring&&!!AV.anim&&AV.anim!=='reden'&&AV.anim!=='angeln'&&AV.anim!=='schauen'&&AV.anim!=='zeichnen'&&!TUN.liefer&&!TUN.anTuer&&!(ZL.du&&ZL.du.an);AV.ringA=damp(AV.ringA||0,on?1:0,on?12:8,dt);
 if(AV.ringA<.02){RING.visible=false;return}RING.visible=true;const s=.6+.4*AV.ringA;
 RING.position.set(m.x,H.gy+CFG.ringY*H.s+.04*Math.sin(clk*3),m.z);const rs=s*Math.min(1.35,H.s);RING.scale.set(rs,rs,rs);RING.quaternion.copy(WORLD.camera.quaternion);
 MAT.ring.uniforms.uP.value=on?clamp(AV.animT/AV.animDur,0,1):1;MAT.ring.uniforms.uA.value=AV.ringA}

/* ---------- SCHNITTSTELLE ---------- */
function init(){try{
 mkMaterials();initMarks();
 // Spielfigur + Hund
 AV.H=mkHuman('du',['basket','axe','rod','bucket','stool','line','bobber','ripple','pick','saw','spade','mallet','flitsche','korb']);AV.H.m.vmax=CFG.avSpeed;AV.H.walkRef=CFG.avSpeed;AV.H.cycle=1.25;AV.H.amp=.7;
 const dg=new THREE.Group();dg.scale.setScalar(CFG.scale);dg.visible=false;WORLD.scene.add(dg);DOG.H={grp:dg,mesh:null,m:mkMover('hof',0,0,5)};   // der Hund kommt mit der Hundehütte (setHund)
 const sp=LAYOUT.areas.hof.spawn;place('hof',sp[0],sp[1],0);
 // Nachbarn
 const list=(DATA.npcs||[]).map(n=>n.id).filter(id=>LOOKS[id]&&!LOOKS[id].bike);for(const id of['alfons','gisela','ludger',...(GAME.probe?['opa','oma']:[]),...(GAME.probe||GAME.admin?['fischer']:[])])if(list.indexOf(id)<0)list.push(id);
 list.forEach((id,idx)=>{const H=mkHuman(id,[]),n=(DATA.npcs||[]).find(x=>x.id===id)||{};const home=LAYOUT.spots[n.home]||{x:idx%2?-40:40};
  const zyl=(r,h)=>{const q=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,10),MAT.hit);q.position.y=h/2;H.grp.add(q);return q},hit=zyl(.75,2.1);try{WORLD.addPickable(hit,'npc:'+id,zyl(1,2.6))}catch(e){}   // im engen Zylinder zählt der echte Körper (world.js koerper); der weite zählt nur, wenn dort sonst nichts zu treffen ist
  const N={id,pid:'npc:'+id,idx,H,hit,chk:0,away:false,then:'idle',tarea:'hof',exact:false,camLook:false,mode:'gone',tx:0,tz:0,px:1e9,pz:1e9,parea:'',tact:null,faceYaw:null,planT:rr(.5,2),hold:0,holdYaw:0,wave:0,talk:0,homeX:edgeX(home.x<0?-1:1)+(home.x<0?-5:5),plan:null};
  H.grp.visible=false;hit.visible=false;H.m.leute=true;NPCS.push(N);NPCID[id]=N;
  let p=null;try{p=GAME.npcPlan(id,CORE.time())}catch(e){}if(p)applyPlan(N,p,true)});
 // Reisende
 [['wanderer',0,1,-18,1.25],['frau',0,-1,24,1.1],['radler1',1,1,-46,4.3],['radler2',1,-1,40,3.4]].forEach(([k,bike,dir,x,v],i)=>{
  const H=mkHuman(k,bike?['bike']:[]);H.bike=!!bike;H.walkRef=1.3;H.cycle=.85;const T={H,k,bike:!!bike,dir,v,mode:'road',t:0,off:false,night:i===1||i===3};
  H.m.x=x;H.m.z=laneZ(T);H.m.yaw=H.m.tyaw=dir>0?PI/2:-PI/2;H.m.vmax=1.4;TRV.push(T)});
 initAnimals();initVillage();pollVillage();
 CORE.on('ground',e=>{if(!ready||!e)return;try{if(typeof UI.busy==='function'&&UI.busy())return;const u=UI.state;if(u&&(u.card||u.win||u.dialog||u.fishing||u.popup||u.edit||u.place||u.ghost||u.scene))return}catch(err){}const q=GAME.queue;if((q&&q.length)||AV.anim||AV.doRes||AV.res)return;const m=AV.H.m;if(e.area&&e.area!==m.area)return;moverGo(m,e.x,e.z,false)});
 CORE.on('pick',e=>{const id=e&&e.id;if(!id||id.indexOf('npc:')!==0)return;const N=NPCID[id.slice(4)];if(!N||N.mode==='gone')return;
  const c=WORLD.camera.position,m=N.H.m;N.hold=Math.max(N.hold,3.5);N.holdYaw=Math.atan2(c.x-m.x,c.z-m.z);N.wave=1.6;N.camLook=true});
 CORE.on('dialog',d=>{const N=d&&NPCID[d.portrait];if(!N||N.mode==='gone')return;const a=AV.H.m,m=N.H.m;N.hold=Math.max(N.hold,7);N.holdYaw=Math.atan2(a.x-m.x,a.z-m.z);N.talk=6;N.camLook=false});
 CORE.on('stall:sold',()=>kundeKommt());CORE.on('sleep',()=>{startSleep();hundBett()});
 // Runde 4: Objekte gekauft/verschoben/entfernt → Ställe abgleichen, Raster neu einlesen; Ruinen-Zustand (Brücke!) → Raster neu
 CORE.on('objs',e=>{penDirty=true;penT=.15;let any=false;const ids=[].concat(e&&e.added||[],e&&e.moved||[]);
  for(const id of ids){const o=objById(id);if(o){markGrid(o.area);any=true}}if(!any||(e&&e.removed&&e.removed.length))markGrid('hof');for(const id of[].concat(e&&e.moved||[]))if(ZL.id===id||ZL.L[1]&&ZL.L[1].eigen&&ZL.L[1].eigen.id===id)ZL.zog=id});
 CORE.on('gehweg',e=>markGrid(e&&e.area));
 CORE.on('obj',e=>{const id=e&&e.id;if(id&&PENID[id]){penDirty=true;penT=.02}const R=id&&RUIN[id];if(!R)return;let st;try{const v=GAME.view(id);st=v&&v.state}catch(err){}if(st!==R.st){R.st=st;markGrid(R.area)}});
 ready=true;if(pendingPlace){placeApi(...pendingPlace);pendingPlace=null}setTimeout(()=>{try{grid('wald')}catch(e){}},2500);
 }catch(e){console.error('CHARS.init',e)}}
function update(dt,t){if(!ready)return;try{clk+=dt;T=t;nb=0;zN=0;
 const area=WORLD.area||'hof';
 updAvatar(dt);updDog(dt);updZimmer(dt);{const fi=WORLD.filmt();for(let i=0;i<NPCS.length;i++){const N=NPCS[i],g=N.H.grp;if(N.fi){N.fi=0;g.visible=g.visible||N.fv}FLB=fi;updNpc(N,dt,t);FLB=false;if(fi){N.fi=1;N.fv=g.visible;g.visible=false}}for(let i=0;i<TRV.length;i++){const X=TRV[i];if(fi){X.fi=1;X.H.grp.visible=false;continue}if(X.fi){X.fi=0;X.H.grp.visible=!X.off}/* Reden zwei an der Straße, wartet er außerhalb vom Bild, statt groß vorn durchzufahren */if(GS.an&&!X.off&&X.mode==='road'&&AV.H.m.area==='hof'){const a=AV.H.m,q=(a.x-X.H.m.x)*X.dir;if(Math.abs(a.z-X.H.m.z)<9&&q>10&&q<15)continue}updTrav(X,dt,t)}}   // im Film ist die Straße frei, und kein Nachbar läuft vor die Kamera
 if(pendingKunde>0&&Math.random()<dt){pendingKunde--;kundeKommt()}
 if(penDirty){penT-=dt;if(penT<=0){penDirty=false;syncPens();pollPens()}}
 animT-=dt;if(animT<=0){animT=1;pollPens();pollVillage()}
 updVillage(dt,t,area);
 for(const a in GRT)if(GRT[a]>0){GRT[a]-=dt;if(GRT[a]<=0){regrid(a)}}
 updAnimals(dt,area);TUN.update(dt,area);LIEBE.update(dt,area);SCHNEEMANN.update(dt,area);SCHILD.update(dt);ERNTE.update(dt);HOLZ.update();HOFBUCH.update();FISCHER.update(dt);HEINZHOF.fern(dt);
 Z.count=zN;Z.visible=zN>0;if(zN)Z.instanceMatrix.needsUpdate=true;
 BL.count=nb;BL.visible=nb>0;BL.instanceMatrix.needsUpdate=true;
 const li=t&&t.light!=null?t.light:1,night=1-sst(.12,.62,li);MAT.blob.opacity=.2+.22*li;MAT.uNight.value=night;MAT.uRim.value=.16+.24*night;
 updRing(dt)}catch(e){if(!errOnce){errOnce=true;console.error('CHARS.update',e)}}}
function dispose(){ready=false;const geos=new Set(),mats=new Set();
 const all=[AV.H&&AV.H.grp,DOG.H&&DOG.H.grp,BL,Z,RING,...NPCS.map(N=>N.H.grp),...ZL.L.map(Z=>Z.H.grp),ZL.nagel,ZL.pfahl,...ZL.L.flatMap(X=>X.ng?[X.ng.nagel,X.ng.pfahl]:[]),...TRV.map(T=>T.H.grp),...VIL.map(V=>V.H.grp),...Object.values(HEN),...Object.values(COW),...Object.values(PIG),KR.m];
 for(const o of all){if(!o)continue;o.traverse(x=>{if(x.geometry)geos.add(x.geometry);if(x.material)mats.add(x.material);if(x.skeleton)x.skeleton.dispose()});if(o.parent)o.parent.remove(o)}
 for(const g of geos)g.dispose();for(const m of mats)m.dispose();for(const t of[MAT.atlas,MAT.blobT,MAT.zT])t&&t.dispose();
 for(const k in GR)delete GR[k];NPCS.length=0;TRV.length=0;ZL.L.length=0;ZL.id=ZL.nagel=ZL.pfahl=null}
// Porträt einer Figur (Brustbild der echten 3D-Figur) als PNG-Data-URL für die UI; wird je Figur einmal gerendert und gemerkt.
const PORT={};
function portrait(id,size=256){if(PORT[id])return PORT[id];const N=NPCID[id],H=id==='du'?AV.H:N&&N.H;if(!H||!ready)return null;
 const r=WORLD.renderer,R=size*2,mesh=H.mesh,B=H.B,prevRT=r.getRenderTarget(),pc=new THREE.Color(),pa=r.getClearAlpha(),pn=MAT.uNight.value,pr=MAT.uRim.value;r.getClearColor(pc);
 const sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(24,1,.1,20),rt=new THREE.WebGLRenderTarget(R,R);rt.texture.colorSpace=THREE.SRGBColorSpace;
 const sun=new THREE.DirectionalLight(0xfff2e0,1.7);sun.position.set(1.2,2.2,3);sc.add(new THREE.HemisphereLight(0xffffff,0xd9c9b9,1.55),sun);cam.position.set(0,1.3,3.5);cam.lookAt(0,1.26,0);
 try{sc.add(mesh);B.hips.position.copy(B.hips.userData.rest);for(const k of['hips','torso','head','armL','armR','legL','legR','knieL','knieR','ellL','ellR'])B[k].rotation.set(0,0,0);B.armL.rotation.z=.1;B.armR.rotation.z=-.1;B.lids.scale.setScalar(.001);
  for(const k in H.props)H.props[k].scale.setScalar(.001);MAT.uNight.value=0;MAT.uRim.value=.18;
  r.setRenderTarget(rt);r.setClearColor(0x000000,0);r.clear();r.render(sc,cam);const buf=new Uint8Array(R*R*4);r.readRenderTargetPixels(rt,0,0,R,R,buf);
  const c1=document.createElement('canvas');c1.width=c1.height=R;const g1=c1.getContext('2d'),im=g1.createImageData(R,R);for(let y=0;y<R;y++)im.data.set(buf.subarray((R-1-y)*R*4,(R-y)*R*4),y*R*4);g1.putImageData(im,0,0);
  const c2=document.createElement('canvas');c2.width=c2.height=size;const g2=c2.getContext('2d');g2.imageSmoothingQuality='high';g2.drawImage(c1,0,0,size,size);PORT[id]=c2.toDataURL('image/png')}
 catch(e){console.error('CHARS.portrait',e)}
 finally{H.grp.add(mesh);r.setRenderTarget(prevRT);r.setClearColor(pc,pa);MAT.uNight.value=pn;MAT.uRim.value=pr;rt.dispose();sun.dispose()}
 return PORT[id]||null}
// Bearbeiten-Modus: Tiere eines angehobenen Stalls ausblenden (UI ruft hideAnimals(id,true/false))
function hideAnimals(id,h){const P=PENID[id];if(P)P.hidden=!!h}
function avatarPos(){if(!AV.H)return{area:'hof',x:0,z:0};const m=AV.H.m;const y=AV.H.gy+TOP()+.3;return{area:m.area,x:m.x,z:m.z,y,top:y}}
const TOP=()=>1.86*CFG.scale;   // Kopfoberkante über Boden (m)
function npcPos(id){const N=NPCID[id];if(!N||N.mode==='gone')return null;const m=N.H.m;const y=N.H.gy+TOP()+.3;return{area:m.area,x:m.x,z:m.z,y,top:y}}
// Für GAME (Gebiet wiederherstellen): Figur + Bello sofort setzen, Wege/Arbeit abbrechen, Blick nach Süden
let pendingPlace=null;
function placeApi(area,x,z){if(!LAYOUT.areas[area])return false;if(!ready){pendingPlace=[area,x,z];return true}wake();avatarStop();setProps(AV.H,null);AV.lastAnim=null;place(area,x,z,0);return true}
function avatarStop(){const m=AV.H&&AV.H.m;if(!m)return;m.moving=false;if(AV.res){const r=AV.res;AV.res=null;r(false)}if(AV.doRes){const r=AV.doRes;AV.doRes=null;AV.anim=null;r(false)}}
// Nur für Tests/Debug: letzte Wegpunkte, Raster-Infos
function debug(){const m=AV.H.m,pts=[];for(let i=0;i<m.pn;i++)pts.push([+m.path[i*2].toFixed(2),+m.path[i*2+1].toFixed(2)]);
 return{path:pts,grids:Object.fromEntries(Object.entries(GR).map(([k,g])=>[k,{nx:g.nx,nz:g.nz,ms:g.ms,blocked:g.blk.reduce((a,b)=>a+b,0)}])),
  npcs:NPCS.map(N=>({id:N.id,mode:N.mode,act:N.H.act,x:+N.H.m.x.toFixed(1),z:+N.H.m.z.toFixed(1)})),dog:DOG.state,
  pens:PENS.map(P=>({id:P.id,kind:P.kind,n:P.n,piglets:P.np,asleep:P.asleep,area:[+P.info.x0.toFixed(1),+P.info.x1.toFixed(1),+P.info.z0.toFixed(1),+P.info.z1.toFixed(1)],
   A:P.A.slice(0,P.n+P.np).map(a=>[+a.x.toFixed(1),+a.z.toFixed(1),a.mode||'',+(a.lie||a.sit||a.side||0).toFixed(2),+(a.mud||0).toFixed(2)])}))}}
const _TP=new Float32Array(1024);function testPath(area,sx,sz,gx,gz,exact,leute){const n=findPath(area,sx,sz,gx,gz,!!exact,_TP,leute),r=[];for(let i=0;i<n;i++)r.push([+_TP[i*2].toFixed(2),+_TP[i*2+1].toFixed(2)]);return r}
function blockedAt(area,x,z){const G=grid(area);if(!inGrid(G,x,z))return null;const c=cellAt(G,x,z);return{raw:G.raw[c],blk:G.blk[c],cost:G.cost[c]}}
// Steht gerade jemand auf der Fläche, auf die etwas gebaut oder geschoben werden soll? Wer länger im Weg steht, geht von allein zur Seite
const WG={k:'',t:0};
function stehtDa(x,z,w,d){if(!AV.H||WORLD.area!=='hof')return null;const drin=m=>m.area==='hof'&&Math.abs(m.x-x)<w/2+.38&&Math.abs(m.z-z)<d/2+.38;let wer=null;const T=performance.now(),k=x+'|'+z+'|'+w;if(WG.k!==k){WG.k=k;WG.t=T}const los=T-WG.t>450;
 const zur=(m,geh)=>{if(!los||m.moving)return;const G=grid('hof');let b=null,bd=1e9;for(let i=0;i<40;i++){const s=i/40*4,e=s%1*2-1,q=s|0,u=w/2+.85,v=d/2+.85,px=x+(q===0?u:q===1?-u:e*u),pz=z+(q===2?v:q===3?-v:e*v),c=Math.hypot(px-m.x,pz-m.z);if(c<bd&&inGrid(G,px,pz)&&!G.blk[cellAt(G,px,pz)]){bd=c;b=[px,pz]}}if(b)geh(b)};
 {const m=AV.H.m;if(drin(m)&&!SL.mode){wer='du';if(!AV.anim&&!AV.res&&!AV.doRes)zur(m,p=>moverGo(m,p[0],p[1],false))}}
 if(!DOG.weg&&DOG.H&&DOG.H.grp.visible&&drin(DOG.H.m)){wer='hund';const m=DOG.H.m;if(los&&!NA.m){const b=[];zur(m,p=>b.push(p));if(b[0]){m.moving=false;DOG.state='sniff';DOG.st=0;DOG.sx=b[0][0];DOG.sz=b[0][1];if(NA.heim){HE.ziel=null;if(moverGo(m,b[0][0],b[0][1],false)){HE.ziel='schnuppern';HE.v=2.6;DOG.state='follow'}}}}}
 for(const N of NPCS){const m=N.H.m;if(N.mode==='gone'||!drin(m))continue;wer=N.id;if(N.mode==='idle'&&!N.gast)zur(m,p=>npcGoto(N,'hof',p[0],p[1],false,'idle'))}
 for(const X of ZL.L)if(X.da&&X.H.grp.visible&&drin(X.H.m))wer='zimmerer';
 return wer}
return{umkippen,bautGleich,hsAn,_zim:()=>[ZL,GS],markGrid,brodelt:t=>LF.E&&LF.E.brodelt(t),bleib:id=>{const N=NPCID[id];if(N&&!N.weg)N.bleibt=true},zlDa:()=>ZL.L.filter(X=>X.da).map(X=>({mode:X.mode,x:X.H.m.x,z:X.H.m.z})),hieb:()=>AV.anim==='hacken'&&AV.H.lastAct==='hacken'?AV.H.actT:null,zlInfo:()=>ZL.L.map(X=>X.P&&{da:X.da,mode:X.mode,schritt:X.schritt,Q:X.Q,x:+X.H.m.x.toFixed(1),z:+X.H.m.z.toFixed(1),P:X.P}),filmPause,hinein,tuerlauf:()=>SL.mode,ansehen,guckt:()=>AV.guck,zuFuss,hinSprung,raus,zugewandt,hundRollt,herzen,hinnerk,ausWeg,stehtDa,halt:avatarStop,gang,_tun:{mkHuman,poseHuman,cowGeos,pigGeos,henGeos,POSE:{HY,HZ,TP,TY,TR,NP,NY,NR,ALP,ALA,ARP,ARA,LLP,LLA,LRP,LRA},MAT,AV,DOG,PENS,KO,kapS,nah,segD,starte,kruemel,findPath,moverGo,trailReset,wohnt:()=>!!SL.mode,CFG,HIP},ICH,ICH0,filmFigur:(c,wer)=>{ichKit();return FIGUR.film({...ICH0,...c},wer)},ichSetz,ichBild,ichSchau,ichEnde,_licht:s=>FIGUR.licht(s),_male:(S,z,g)=>FIGUR.male(S,z,g),_ichTri:c=>{ichKit();const F=FIGUR.baue({...ICH0,...c},[],.62,'ich'),n=F.geo.index.count/3;F.geo.dispose();return n},beschaeftigt:()=>!!(AV.anim||AV.res),gespraech,lagerfeuer,feuer,feuerstelle,feuerDa:()=>LF.steht,nahDa,stumpf:i=>LF.S&&LF.S.children[i]&&LF.S.children[i].children,feuerPlatz,sagt:id=>{GS.wer=id},/* Selbstgespräch: erst das Ding ansehen, dann halb zur Kamera drehen */zurKamera:n=>{const m=AV.H.m;if(guckHin())return;if(!n&&!m.moving&&!AV.anim)m.tyaw=WORLD.camAngles().yaw*PI/180+.5},begleite,fern:(id,j)=>{const N=NPCID[id];if(N)N.fern=j},gast,gastHier,gastDa,gastFort,allesDa,kopfOrt,spricht:id=>!!NPCID[id]||!!FREMD[id],fremd:(id,H)=>{if(H)FREMD[id]={H};else delete FREMD[id]},werSpricht:()=>GS.an?GS.wer:null,menschen:()=>[AV.H,...NPCS.map(N=>N.H)],gruppen:()=>[AV.H,DOG.H,...NPCS.map(N=>N.H),...ZL.L.map(X=>X.H)].filter(Boolean).map(H=>H.grp),haende,hundWo,hundIst:()=>NA.wo,JAET,SCHERE,schere,plumps:an=>{AV.H.plumps=an},ZUPF,zupfZug,zupfSeite:q=>{AV.H.zupfSeite=q},hammerPlatz,hammerZurueck,_fein:v=>{HFEIN=v},_zl:()=>ZL.L.map(X=>[X.da,X.mode,X.schritt,+X.H.m.x.toFixed(1),+X.H.m.z.toFixed(1),X.H.act,X.P&&X.P.gut]),_hb:{hbSzene,hbRahmen,hbMal},_grid:grid,_weg:(a,x,z,u,v)=>{const o=new Float32Array(1024),n=findPath(a,x,z,u,v,false,o);return Array.from(o.slice(0,n*2))},_raw:(a,x,z)=>{const G=grid(a);return inGrid(G,x,z)?G.raw[cellAt(G,x,z)]:-1},/* Staub und Krümel beim Aufräumen, Tropfen am Brunnen */staub(x,z,r,n,art,y0){if(art==='blatt'){/* einzelne Blättchen beim Pflücken, in der Farbe der Jahreszeit; im Winter rieselt etwas Schnee */const j=CORE.seasonOf(CORE.time()),F=j==='herbst'?F_BLATT.h:j==='winter'?F_ART.mehl:F_ART.laub;for(let i=0;i<n;i++)kruemel(x+rr(-r,r),(y0||1)+rr(-.05,.15),z+rr(-r,r),rr(-.4,.4),rr(.1,.5),rr(-.4,.4),j==='winter'?rr(.018,.03):rr(.03,.048),F[i%F.length],rr(.9,1.5),2);return}const F=F_ART[art==='krume'?'erde':art]||F_ART.alles,W=art==='wasser';/* Mehl: viele feine Flöckchen, die schweben */if(art==='mehl'){for(let i=0;i<n*3;i++){const w=rr(0,TAU),q=rr(.15,.8);kruemel(x+Math.sin(w)*r*rr(.1,1.1),(y0!=null?y0:.3)+rr(-.12,.16),z+Math.cos(w)*r*rr(.1,1.1),Math.sin(w)*q,rr(.1,.7),Math.cos(w)*q,rr(.022,.05),F[i%F.length],rr(.7,1.3),1)}return}for(let i=0;i<n;i++){const w=rr(0,TAU),q=rr(.4,1.5);kruemel(x+Math.sin(w)*r*rr(.1,.8),y0!=null?y0+rr(-.15,.15):W?.75:rr(.05,.5),z+Math.cos(w)*r*rr(.1,.8),Math.sin(w)*q,rr(1,2.6),Math.cos(w)*q,rr(.05,.13)*(art==='saege'?.55:art==='krume'?.38:1),F[i%F.length],rr(.5,.95),art==='laub'&&i%2?2:art==='saege'||art==='holz'?3:0)}},/* Körner oder Krümel im Bogen zu einem Ziel, T = Flugzeit */wurf(x,y,z,tx,ty,tz,T,s,col){kruemel(x,y,z,(tx-x)/T,(ty-y+3.5*T*T)/T,(tz-z)/T,s,col,T*1.12,0)},/* beim Arbeiten am Beet entlanggehen */feldGang(von,nach,sek,yaw){AV.gang={von,nach,sek,yaw,t:0}},gangStop(){AV.gang=null},taktDauer,hammerSchlag,arbeitsPlatz,erreicht,plopp,ort:()=>[AV.H.m.x,AV.H.m.z,AV.H.m.area],haltung:()=>AV.H.m,blick:()=>AV.faceYaw,korbFuell,korbOrt,hundDa,HUNDE,setHund,hundStreicheln,hundSucht,hundOrt,_hund:p=>{if(p){DOG.H.m.x=p[0];DOG.H.m.z=p[1];DOG.H.m.moving=false}return[DOG.state,DOG.raus,DOG.H.m.x,DOG.H.m.z]},hundAkt,get hundNacht(){return NA.m},hundBild,hundSchau,hundBildEnde,BEW,vorfuehren,_starte:starte,_pose:dt=>{clk+=dt;nb=zN=0;updAnimals(dt,WORLD.area);Z.count=zN;Z.visible=zN>0;Z.instanceMatrix.needsUpdate=true;BL.count=nb;BL.instanceMatrix.needsUpdate=true},_pens:()=>PENS,_geos:()=>({HEN,COW,PIG}),_M4:THREE.Matrix4,_tiere:dt=>updAnimals(dt,WORLD.area),init,update,dispose,hideAnimals,portrait,get sleeping(){return !!SL.mode},showRing:on=>{CFG.ring=!!on},get scale(){return CFG.scale},get topY(){return TOP()},avatarGo,avatarTravel,avatarDo,avatarPos,npcPos,avatarStop,place:placeApi,debug,blockedAt,testPath,
 get avatar(){return AV.H},get villagers(){return VIL},get pens(){return PENS},get dog(){return DOG.H},get npcs(){return NPCS},get travellers(){return TRV}}})();
