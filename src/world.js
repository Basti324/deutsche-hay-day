/* ===== WORLD: Welt & Licht =====
   Abschnitte: GRUNDLAGEN · PALETTE & MATERIAL · BAUKASTEN · GELÄNDE & WASSER · GEBÄUDE & DEKO · PFLANZEN & WALD ·
   ZUSTAND → 3D · LICHT, ZEIT & WETTER · KAMERA & STEUERUNG · TIPPEN · BLOCKIERT · QUALITÄT · SCHLEIFE
   Koordinaten: y oben, −z Norden, +z Süden (zur Kamera), Meter. Alles Wiederholte läuft über InstancedMesh,
   statische Teile je Gebiet über mergeGeometries. In update()/render() werden keine neuen Objekte erzeugt. */
const WORLD=(()=>{
 const W={area:'hof',uTime:{value:0},mats:{},scene:null,camera:null,renderer:null};

 /* ---------- GRUNDLAGEN ---------- */
 let seedN=7;const rnd=()=>{seedN=(seedN*16807)%2147483647;return(seedN-1)/2147483646};
 const seed=s=>{seedN=(Math.abs(Math.floor(s*997))%2147483646)+1};
 const cl=(v,a,b)=>v<a?a:v>b?b:v,sst=(a,b,x)=>{const t=cl((x-a)/(b-a),0,1);return t*t*(3-2*t)},lerp=(a,b,t)=>a+(b-a)*t;
 const nz=(x,y,z)=>Math.sin(x*1.7+y*3.1+z*2.3)*Math.sin(x*2.9-z*1.3+y*.7);
 const _M=new THREE.Matrix4(),_M2=new THREE.Matrix4(),_P=new THREE.Vector3(),_Q=new THREE.Quaternion(),_E=new THREE.Euler(),
  _S=new THREE.Vector3(),_Y=new THREE.Vector3(0,1,0),_V=new THREE.Vector3(),_V2=new THREE.Vector3(),_V3=new THREE.Vector3(),_C=new THREE.Color(),_C2=new THREE.Color();
 const AREAS=['hof','wald','dorf'];
 const MOBILE=typeof matchMedia!=='undefined'&&matchMedia('(pointer:coarse)').matches;

 /* ---------- PALETTE & MATERIAL ----------
    16 Farben in einer 128×128-Textur (4×4 Felder, Mipmaps). Feinabstufung (Tönung) und gebackene Umgebungsverdeckung
    stecken in den Vertex-Farben. Schnee, Wind und leuchtende Fenster kommen per onBeforeCompile in die Lambert-Shader. */
 const PAL=[0xf3ede2,0x2e2622,0xb4553c,0xa8452e,0x5d6170,0xc48a4c,0x6e4528,0x2f6b45,0x88b85e,0x4d8c3f,0xe8c45e,0x7f5434,0xaab0b5,0x6fa8c8,0xf2c49e,0xd9493a];
 const C={wh:0,dk:1,br:2,rf:3,sl:4,wd:5,wd2:6,gn:7,gr:8,lf:9,st:10,so:11,sn:12,gl:13,sk:14,rd:15};
 const TI={old:[.86,.82,.8],sand:[.88,.79,.6],olive:[1.05,.95,.62],orange:[1.03,1.55,.62],pink:[1,.82,.84],purple:[1.25,.62,1.2],
  blue:[.62,.66,.75],cream:[1,.96,.86],dark:[.55,.55,.55],lanz:[.62,.72,1.0],moss:[.8,.95,.7]};
 const palUV=i=>[((i%4)+.5)/4,1-(Math.floor(i/4)+.5)/4];
 // gemeinsame Uniforms (Schnee, Fenster-Leuchten, Jahreszeit-Farben des Bodens)
 const GU={fein:{value:1},wiese:{value:new THREE.Vector2(1,0)},snow:{value:0},snowCol:{value:new THREE.Color(.88,.98,1.24)},win:{value:0},
  g1:{value:new THREE.Color()},g2:{value:new THREE.Color()},p1:{value:new THREE.Color()},p2:{value:new THREE.Color()},
  d1:{value:new THREE.Color()},bank:{value:new THREE.Color()},roadC:{value:new THREE.Color(0x6c6a6e)},s1:{value:new THREE.Color(0xeef3f9)},
  autC:{value:[new THREE.Color(),new THREE.Color(),new THREE.Color(),new THREE.Color()]},s2:{value:new THREE.Color(0xc9d6e8)},mud:{value:new THREE.Color(0x8c7a70)},wet:{value:0},cl:{value:[new THREE.Vector4(0,0,1,1),new THREE.Vector4(0,0,1,1),new THREE.Vector4(0,0,1,1)]},clA:{value:0}};
 function cloudShade(L,a){GU.clA.value=L?a:0;if(L)L.forEach((u,i)=>GU.cl.value[i].set(u.x,u.z,u.s/2,u.s*.35))}
 const NOISE=`float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1.,0.)),f.x),mix(h21(i+vec2(0.,1.)),h21(i+vec2(1.,1.)),f.x),f.y);}
`;
 const V_HEAD='uniform float uTime;uniform float uAmp;\nvarying vec3 vSnN;varying vec3 vSnP;\n';
 const V_WIND=`#include <begin_vertex>
{vec3 wq=(modelMatrix*vec4(0.,0.,0.,1.)).xyz;
#ifdef USE_INSTANCING
 wq+=instanceMatrix[3].xyz;
#endif
 float ph=wq.x*.37+wq.z*.29+position.x*.15+position.z*.12,hh=max(position.y,0.);
 transformed.x+=(sin(uTime*1.7+ph)*.65+sin(uTime*3.1+ph*1.9)*.35)*hh*hh*uAmp;
 transformed.z+=sin(uTime*1.3+ph*1.3)*.5*hh*hh*uAmp;}`;
 const V_N=`#include <defaultnormal_vertex>
{vec3 wn=objectNormal;
#ifdef USE_INSTANCING
 wn=mat3(instanceMatrix)*wn;
#endif
 vSnN=normalize(mat3(modelMatrix)*wn);}`;
 const V_P=`#include <project_vertex>
{vec4 sp=vec4(transformed,1.);
#ifdef USE_INSTANCING
 sp=instanceMatrix*sp;
#endif
 vSnP=(modelMatrix*sp).xyz;}`;
 const F_HEAD='uniform float uFein;uniform float uSnow;uniform float uSnowK;uniform float uWin;uniform vec3 uSnowCol;\nvarying vec3 vSnN;varying vec3 vSnP;\n'+NOISE;
 const F_SNOW=`#include <color_fragment>
float isGlass=0.;
#ifdef USE_MAP
 isGlass=step(abs(vMapUv.x-.375),.07)*step(abs(vMapUv.y-.125),.07);
#endif
{float n=vn2(vSnP.xz*1.4)*.6+vn2(vSnP.xz*4.7+3.)*.4;
 float k=smoothstep(.40,.66,vSnN.y+(n-.5)*.55)*uSnow*uSnowK*(1.-isGlass);
#ifdef USE_COLOR
 float ao=clamp(dot(vColor.rgb,vec3(.3333)),.5,1.);
#else
 float ao=1.;
#endif
 diffuseColor.rgb=mix(diffuseColor.rgb,uSnowCol*(.7+.3*ao),k);}`;
 const F_GLOW=`#include <emissivemap_fragment>
totalEmissiveRadiance+=isGlass*(1.-step(.95,vSnN.y))*uWin*vec3(1.,.48,.11)*.95;`;
 /* Oberflächen: feine Maserung, Ziegel, Putz, Stein, Stroh je Palettenfarbe, in Metern gerechnet und darum in jeder Nähe scharf.
    aG = (längs, quer, Kennzahl) in Millimetern je Bauteil; Kennzahl ab 1000 = große Fläche. Blendet mit der Entfernung aus, damit nichts flimmert. */
 const F_DET=`#include <color_fragment>
float dH=0.;
#ifdef USE_MAP
{float px=max(length(fwidth(vG.xy)),1e-4);float near=1.-smoothstep(.02,.085,px),fine=1.-smoothstep(.004,.022,px);
 if(near>.01){int pi=int(floor(vMapUv.x*4.))+4*int(floor((1.-vMapUv.y)*4.));float sd=mod(vG.z,1000.),gross=step(1000.,vG.z),ho=.007;vec2 g=vG.xy+sd*.37;float d=0.;
  if(pi==5||pi==6||pi==1){float w=vn2(vec2(g.x*.9,g.y*7.))*.5;float a=vn2(vec2(g.x*2.2,g.y*34.+w*5.)),b=vn2(vec2(g.x*5.,g.y*95.+w*9.));float rg=abs(fract(g.y*9.+w*2.6)-.5)*2.;
   d=(a-.5)*.42+(rg-.5)*.2*smoothstep(.2,.8,a)+fine*(b-.5)*.34;vec2 kc=floor(vec2(g.x*1.1,g.y*4.));float kh=h21(kc+sd);if(kh>.8){vec2 kp=(fract(vec2(g.x*1.1,g.y*4.))-.5)*vec2(1.7,.5);float kd=length(kp-vec2(kh-.9,0.));d-=.5*smoothstep(.13,.03,kd)-.18*smoothstep(.2,.14,kd)*smoothstep(.1,.14,kd);}
   if(pi==1)d*=.8;}
  else if(pi==7||pi==15){float a=vn2(vec2(g.x*2.,g.y*42.)),b=vn2(g*9.);d=(a-.5)*.2+(b-.5)*.1-fine*.3*smoothstep(.74,.86,vn2(vec2(g.x*7.,g.y*30.+9.)))*smoothstep(.5,.8,vn2(g*2.3));}
  else if(pi==0){float a=vn2(g*3.1),b=vn2(g*17.),c=vn2(vec2(g.x*26.,g.y*70.));d=(a-.5)*.1+(b-.5)*.09+fine*(c-.5)*.12;}
  else if(pi==2){if(gross>.5){vec2 q=vec2(g.x/.36,g.y/.125);q.x+=.5*mod(floor(q.y),2.);vec2 f=fract(q),id=floor(q);float m=min(min(f.x,1.-f.x)*2.9,min(f.y,1.-f.y));float br=(h21(id)-.5)*.34+(vn2(g*22.)-.5)*.2*fine;float jo=1.-smoothstep(.05,.12,m);d=mix(br,.42,jo*near);dH=(br*.012-jo*.013)*near;ho=0.;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(dot(diffuseColor.rgb,vec3(.4,.4,.2)))*vec3(1.25,1.12,.98),jo*near*.8);}
   else d=(vn2(g*14.)-.5)*.26+fine*(vn2(g*48.)-.5)*.26;}
  else if(pi==3&&vG.z>1999.){vec2 q=vG.xy/vec2(.25,.6);float id=floor(q.x),u=fract(q.x),a=vn2(g*vec2(5.,2.)),c=vn2(g*42.);float rund=sin(u*3.1416),fu=1.-smoothstep(.0,.07,min(u,1.-u));
   d=(h21(vec2(id,sd))-.5)*.3+(a-.5)*.16+fine*(c-.5)*.16+(rund-.6)*.16-fu*.42;dH=(rund*.03+(c-.5)*.003*fine)*near;ho=0.;}
  else if(pi==3){float a=vn2(g*2.3),b=vn2(vec2(g.x*5.,g.y*11.)),c=vn2(g*42.);d=(a-.5)*.24+(b-.5)*.16+fine*(c-.5)*.22;}
  else if(pi==12||pi==4){float a=vn2(g*3.7),b=vn2(g*13.),c=vn2(g*47.);d=(a-.5)*.24+(b-.5)*.2+fine*(c-.5)*.26-.22*fine*smoothstep(.06,.0,abs(vn2(g*4.3+5.)-.5));}
  else if(pi==10){float a=vn2(vec2(g.x*3.,g.y*46.)),b=vn2(vec2(g.x*7.,g.y*120.)),c=vn2(g*2.7);d=(a-.5)*.5+fine*(b-.5)*.46+(c-.5)*.16;}
  else if((pi==8||pi==9)&&uFein<.5)d=(vn2(g*9.)-.5)*.4;
  else if(pi==8||pi==9){float bl=0.;for(int i=0;i<2;i++){vec3 p=vSnP*(i==0?8.5:11.)+float(i)*vec3(3.7,1.3,5.1),c=floor(p);float h=h21(c.xy+c.z*17.3),k=h21(c.yz+c.x*9.1+4.);vec3 f=fract(p)-.5-(vec3(h,k,fract(h*7.+k))-.5)*.4;float an=h*6.28;f.xy=mat2(cos(an),-sin(an),sin(an),cos(an))*f.xy;
    float r=length(f*vec3(1.75,1.,1.2));float bt=(1.-smoothstep(.34,.46,r))*(.75+.5*k);bt*=1.-.3*(1.-smoothstep(.0,.06,abs(f.x)));bl=max(bl,bt);}
   d=(bl-.55)*.62+fine*(vn2(g*31.)-.5)*.16;dH=bl*.02*near;ho=0.;}
  else if(pi==11){float a=vn2(g*7.),b=vn2(g*37.);d=(a-.5)*.3+fine*(b-.5)*.34;}
  else if(pi==13){float s=g.x*.8+g.y*.6;d=.34*smoothstep(.3,.34,fract(s*1.3))*(1.-smoothstep(.52,.56,fract(s*1.3)))+.2*smoothstep(.6,.62,fract(s*1.3))*(1.-smoothstep(.66,.68,fract(s*1.3)));ho=0.;}
  dH+=d*ho*near;diffuseColor.rgb*=1.+d*near;}}
#endif
`;
 // Relief: Die Höhe dH aus F_DET kippt die Normale, dadurch fangen Fugen, Pfannen, Maserung und Blätter echtes Licht
 const F_REL=`#include <normal_fragment_begin>
if(uFein>.5){vec3 px=dFdx(-vViewPosition),py=dFdy(-vViewPosition),r1=cross(py,normal),r2=cross(normal,px);float dt=dot(px,r1);vec3 gr=sign(dt)*(dFdx(dH)*r1+dFdy(dH)*r2);float mx=abs(dt)*1.1,gl=length(gr);if(gl>mx)gr*=mx/gl;vec3 rn=abs(dt)*normal-gr;if(dot(rn,rn)>1e-20)normal=normalize(rn);}`;
 /* mkMat: MeshLambertMaterial mit Palette. o.wind = Wind-Amplitude, o.snow = Schneefaktor (0 = kein Schnee) */
 function mkMat(key,o={}){
  const m=new THREE.MeshLambertMaterial({map:o.noMap?null:W.mats.pal,vertexColors:!o.noVC,color:o.color??0xffffff,
   transparent:!!o.transparent,side:o.side??THREE.FrontSide});
  const U={uSnowK:{value:o.snow??1},uAmp:{value:o.wind||0}};m.userData.U=U;
  if(o.aut){U.uAut={value:0};U.uAutC=GU.autC}
  m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,U,{uTime:W.uTime,uFein:GU.fein,uSnow:GU.snow,uSnowCol:GU.snowCol,uWin:o.noGlow?{value:0}:GU.win});
   let v=V_HEAD+sh.vertexShader;if(o.wind)v=v.replace('#include <begin_vertex>',V_WIND);
   if(o.aut){v='attribute float aRnd;varying float vRnd;\n'+v.replace('#include <begin_vertex>','#include <begin_vertex>\nvRnd=aRnd;')}
   sh.vertexShader=v.replace('#include <defaultnormal_vertex>',V_N).replace('#include <project_vertex>',V_P);
   let f=(F_HEAD+sh.fragmentShader).replace('#include <color_fragment>',F_SNOW).replace('#include <emissivemap_fragment>',F_GLOW);
   if(o.det){sh.vertexShader='attribute vec3 aG;varying vec3 vG;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvG=vec3(aG.xy*.001,aG.z);');f='varying vec3 vG;\n'+f.replace('float isGlass=0.;',F_DET.replace('#include <color_fragment>','')+'float isGlass=0.;').replace('#include <normal_fragment_begin>',F_REL)}
   if(o.two)f=f.replace('#include <normal_fragment_begin>','float faceDirection=1.0;vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;');
   if(o.aut)f='uniform float uAut;uniform vec3 uAutC[4];varying float vRnd;\n'+f.replace('float isGlass=0.;','diffuseColor.rgb*=mix(vec3(.9+.2*vRnd),uAutC[int(min(3.,floor(vRnd*4.)))],uAut);\nfloat isGlass=0.;');
   sh.fragmentShader=f};
  m.customProgramCacheKey=()=>'hofw-'+key+(o.wind?'-w':'');return m}

 function makeMaterials(){
  const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');
  PAL.forEach((h,i)=>{x.fillStyle='#'+h.toString(16).padStart(6,'0');x.fillRect((i%4)*32,Math.floor(i/4)*32,32,32)});
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.magFilter=THREE.NearestFilter;t.minFilter=THREE.NearestMipmapNearestFilter;
  const M=W.mats;M.pal=t;
  M.world=mkMat('world',{det:1});                                   // Gebäude, Zäune, Deko (mit Schnee)
  M.tree=mkMat('tree',{wind:.0032});                        // Bäume, Hecken
  M.crown=mkMat('crown',{wind:.0042,aut:1});                      // Laubkronen (Jahreszeit-Farbe über material.color / instanceColor)
  M.crownOrch=mkMat('crown',{wind:.0042,aut:1});                  // Obstbäume/Hasel (eigene Farbe, gleiches Programm)
  M.plant=mkMat('plant',{wind:.05,snow:.55});               // Feldfrüchte, Stauden
  M.grass=mkMat('grass',{wind:.22,snow:.3,side:THREE.DoubleSide,two:1});               // Grasbüschel, Schilf
  M.base=mkMat('base',{snow:0});                            // für Figuren/Tiere: Palette ohne Schnee
  M.plain=new THREE.MeshLambertMaterial({vertexColors:true}); // Vertex-Farben ohne Palette
  // weiche runde Textur für Blob-Schatten, Lichtflecken, Rauch
  const b=document.createElement('canvas');b.width=b.height=64;const y=b.getContext('2d'),g=y.createRadialGradient(32,32,1,32,32,31);
  y.fillStyle='#000';y.fillRect(0,0,64,64);g.addColorStop(0,'#fff');g.addColorStop(.4,'#a0a0a0');g.addColorStop(1,'#000');y.fillStyle=g;y.fillRect(0,0,64,64);
  M.blobTex=new THREE.CanvasTexture(b);
  M.blob=new THREE.MeshBasicMaterial({color:0x1c2414,alphaMap:M.blobTex,transparent:true,opacity:.4,depthWrite:false});
  M.ao=new THREE.MeshBasicMaterial({color:0x10160c,alphaMap:M.blobTex,transparent:true,opacity:.3,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2});
  M.glow=new THREE.MeshBasicMaterial({color:0xffb45a,alphaMap:M.blobTex,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false});
  const pc=document.createElement('canvas');pc.width=pc.height=64;const px=pc.getContext('2d'),pg=px.createRadialGradient(32,32,1,32,32,31);px.fillStyle='#000';px.fillRect(0,0,64,64);
  pg.addColorStop(0,'#fff');pg.addColorStop(.5,'#f0f0f0');pg.addColorStop(.8,'#707070');pg.addColorStop(1,'#000');px.fillStyle=pg;px.fillRect(0,0,64,64);M.puffTex=new THREE.CanvasTexture(pc);
  M.puff=new THREE.MeshLambertMaterial({color:0xbcc3ce,alphaMap:M.puffTex,transparent:true,opacity:.9,depthWrite:false,emissive:0x30343c});
  M.sign=new THREE.MeshLambertMaterial({map:signAtlas()});
  M.water=waterMat();M.ring=ringMat();M.weather=weatherMat()}

 /* Wasser: eigener Shader ohne Spiegelung – Strömung (Schlieren entlang der Fließrichtung), heller Uferrand, Gischt an Stromschnellen.
    Attribute: aW = (Uferabstand 0..1, Fließkoordinate m, Querkoordinate m, Stromschnelle 0..1), aS = Fließgeschwindigkeit */
 function waterMat(){return new THREE.ShaderMaterial({fog:true,
  uniforms:THREE.UniformsUtils.merge([THREE.UniformsLib.fog,{uTime:{value:0},uDeep:{value:new THREE.Color(0x16525f)},uShallow:{value:new THREE.Color(0x3b8f98)},
   uFoam:{value:new THREE.Color(0xeef7f8)},uLight:{value:new THREE.Color(1,1,1)},uIce:{value:0}}]),
  vertexShader:`#include <fog_pars_vertex>
attribute vec4 aW;attribute float aS;varying vec4 vW;varying float vS;varying vec2 vXZ;
void main(){vW=aW;vS=aS;vXZ=position.xz;vec4 mvPosition=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mvPosition;
#include <fog_vertex>
}`,
  fragmentShader:`#include <common>
#include <fog_pars_fragment>
uniform float uTime;uniform float uIce;uniform vec3 uDeep,uShallow,uFoam,uLight;varying vec4 vW;varying float vS;varying vec2 vXZ;
${NOISE}
void main(){float e=vW.x,f=vW.y-uTime*vS*1.25,u=vW.z;
 float n1=vn2(vec2(u*1.1,f*.55)),n2=vn2(vec2(u*2.7+7.,f*1.6)),n3=vn2(vXZ*1.5+vec2(uTime*.25,-uTime*.2));
 vec3 c=mix(uDeep,uShallow,smoothstep(.15,1.,e));
 c+=smoothstep(.5,.85,n1*.6+n2*.4)*.11*(1.-e*.6);
 c-=smoothstep(.55,.9,n2)*.035;
 c+=smoothstep(.4,.7,n3*vn2(vXZ*2.2-uTime*.3))*.05;
 float still=step(vS,.01),ef=smoothstep(mix(.8,.9,still),1.,e+(n2-.5)*.2);c=mix(c,uFoam,ef*mix(.8,.45,still));
 float rf=vW.w*smoothstep(.3,.7,n1*.45+n2*.55+vW.w*.2);c=mix(c,uFoam,rf*.92);
 c+=smoothstep(.9,1.,vn2(vXZ*7.+vec2(uTime*.9,-uTime*.6)))*.22;
 if(uIce>0.){float m1=vn2(vXZ*.9),m2=vn2(vXZ*3.1+5.),ed=smoothstep(mix(.42,.12,still),mix(.5,.2,still),e+(m1-.5)*.35+(m2-.5)*.12);
  vec3 ic=mix(vec3(.52,.72,.84),vec3(.80,.90,1.),smoothstep(.35,.75,m1*.6+m2*.4));ic=mix(ic,vec3(.95,.98,1.05),smoothstep(.62,.8,vn2(vXZ*1.7+9.)));
  float cr=abs(vn2(vXZ*1.3+20.)-.5);ic=mix(ic,vec3(.93,.97,1.),(1.-smoothstep(.0,.018,cr))*.6);c=mix(c,ic,ed*uIce);}
 gl_FragColor=vec4(c*uLight,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
#include <fog_fragment>
}`})}
 /* Auswahlring: gelber, weicher, leicht pulsierender Ring am Boden (Quad mit Ring im Fragment-Shader) */
 function ringMat(){return new THREE.ShaderMaterial({transparent:true,depthWrite:false,toneMapped:false,
  uniforms:{uCol:{value:new THREE.Color(0xffe04a)},uW:{value:.08},uOp:{value:1}},
  vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform vec3 uCol;uniform float uW,uOp;varying vec2 vUv;
void main(){float d=length(vUv*2.-1.);float a=smoothstep(1.,.965,d)*smoothstep(1.-uW-.035,1.-uW,d);
 float g=smoothstep(1.-uW-.3,1.-uW,d)*step(d,1.-uW)*.22;gl_FragColor=vec4(uCol,(a+g)*uOp);}`})}
 /* Wetter: ein Partikelsystem (Points), Bewegung komplett im Vertex-Shader, wickelt um die Kamera */
 function weatherMat(){return new THREE.ShaderMaterial({transparent:true,depthWrite:false,fog:true,
  uniforms:THREE.UniformsUtils.merge([THREE.UniformsLib.fog,{uTime:{value:0},uCenter:{value:new THREE.Vector3()},uBox:{value:new THREE.Vector3(70,34,70)},
   uMode:{value:0},uSize:{value:.16},uScale:{value:800},uAmt:{value:0},uCol:{value:new THREE.Color(0xffffff)}}]),
  vertexShader:`#include <fog_pars_vertex>
attribute float aR;uniform float uTime,uMode,uSize,uScale,uAmt;uniform vec3 uCenter,uBox;varying float vA;
void main(){vec3 p=position;float sp=mix(1.1+aR*.7,15.+aR*4.,uMode);vec3 w;
 w.y=mod(p.y*uBox.y-uTime*sp,uBox.y)-1.;
 w.x=p.x*uBox.x+sin(uTime*.8+aR*20.)*(1.-uMode)*.7+uTime*mix(.45,1.6,uMode);
 w.z=p.z*uBox.z+cos(uTime*.6+aR*13.)*(1.-uMode)*.6;
 vec3 lo=uCenter-uBox*.5;w.x=lo.x+mod(w.x-lo.x,uBox.x);w.z=lo.z+mod(w.z-lo.z,uBox.z);
 vec4 mvPosition=viewMatrix*vec4(w,1.);gl_Position=projectionMatrix*mvPosition;
 vA=step(aR,uAmt);gl_PointSize=vA*min(uSize*uScale/max(1.,-mvPosition.z)*mix(1.,2.6,uMode),uScale*.012);
#include <fog_vertex>
}`,
  fragmentShader:`#include <common>
#include <fog_pars_fragment>
uniform vec3 uCol;uniform float uMode;varying float vA;
void main(){vec2 c=gl_PointCoord-.5;float a=uMode<.5?smoothstep(.5,.15,length(c)):smoothstep(.07,.0,abs(c.x))*smoothstep(.5,.25,abs(c.y))*.55;
 if(a<.01)discard;gl_FragColor=vec4(uCol,a*vA*.95);
#include <fog_fragment>
}`})}
 /* Boden: Lambert + Maske (R = Pättken/Sand, G = Erde/Ufer, B = Umgebungsverdeckung), Straße analytisch,
    Gras-Variation per Rauschen, Winter: Schnee, Wege matschig-braun, Böschungen über die Normale */
 /* Rasen-Muster: Tausende gemalte Halme, hinten dunkel, vorn hell, alle nach Norden (oben im Bild) gefächert. Rot = Helligkeit, Grün = warme Spitzen. Kachelt nahtlos */
 let GRT=null;function grasTex(){if(GRT)return GRT;const N=1024,c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d');g.fillStyle='rgb(92,0,0)';g.fillRect(0,0,N,N);seed(77);
  const halm=(x,y,l,w,a,b,k,t)=>{const sx=Math.sin(a),cy=Math.cos(a),mx=x+sx*l*.5,my=y-cy*l*.55,tx=x+sx*l+b*l*.35,ty=y-cy*l;for(const ox of x<60?[0,N]:x>N-60?[0,-N]:[0])for(const oy of y<70?[0,N]:y>N-10?[0,-N]:[0]){
    g.fillStyle=`rgb(${k*.72|0},0,0)`;g.beginPath();g.moveTo(x-w+ox,y+oy);g.quadraticCurveTo(mx-w+ox,my+oy,tx+ox,ty+oy);g.quadraticCurveTo(mx+w+ox,my+oy,x+w+ox,y+oy);g.fill();
    g.fillStyle=`rgb(${Math.min(255,k*1.12)|0},${t|0},0)`;g.beginPath();g.moveTo((x+mx)/2-w*.2+ox,(y+my)/2+oy);g.quadraticCurveTo(mx-w*.7+ox,my+oy,tx+ox,ty+oy);g.quadraticCurveTo(mx+w*.7+ox,my+oy,(x+mx)/2+w*.6+ox,(y+my)/2+oy);g.fill()}};
  // Büschel von hinten nach vorn: jedes ein kleiner Fächer
  for(let lage=0;lage<3;lage++){const L=[];for(let i=0;i<1150;i++)L.push([rnd()*N,rnd()*N]);L.sort((p,q)=>p[1]-q[1]);
   for(const[x,y]of L){const n=4+(rnd()*4|0),k0=(96+lage*22)*(.86+rnd()*.3),l0=26+rnd()*20;for(let i=0;i<n;i++){const u=n>1?i/(n-1)*2-1:0;halm(x+u*7,y+rnd()*5,l0*(1-.3*u*u)*(.8+rnd()*.35),2.1+rnd()*1.5,u*.6+(rnd()-.5)*.25,u*.8,k0*(.88+rnd()*.26),rnd()<.3?90+rnd()*110:rnd()*30)}}}
  const t=GRT=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;t.colorSpace=THREE.NoColorSpace;return t}
 /* ---------- UMLAND ----------
    Hinter dem Waldrand liegt die Parklandschaft: Felder mit Wallhecken, Waldstücke, sanfte Höhen, ein Kirchdorf, Höfe und eine Mühle.
    zelle() teilt das Land in unregelmäßige Felder; Karte (Farben je Jahreszeit), Bäume und Höhen rechnen alle damit. */
 const kante=(a,x,z)=>{const b=LAYOUT.areas[a].bounds;return Math.max(Math.abs(x-(b[0]+b[1])/2)-(b[1]-b[0])/2,Math.abs(z-(b[2]+b[3])/2)-(b[3]-b[2])/2)};
 function hoehe(a,x,z){const e=kante(a,x,z);if(e<85)return 0;const n=.5+.5*nz(x*.009+3,1.7,z*.009),m=.5+.5*nz(x*.021,5.2,z*.021);return sst(85,270,e)*(7+30*n+8*m)}
 const h01=(i,j,k)=>{const v=Math.sin(i*127.1+j*311.7+k*74.7)*43758.5453;return v-Math.floor(v)};
 const ZL={k:0,h:0,e:0,hk:0};
 function zelle(a,x,z){const wx=x+5*nz(x*.02,2.2,z*.02),wz=z+5*nz(x*.02+9,4.1,z*.02),u=wx*.94+wz*.34,v=-wx*.34+wz*.94,H=52,j=Math.floor(v/H),W0=54+h01(j,3,1)*34,uu=u+h01(j,7,2)*90,i=Math.floor(uu/W0),fu=uu-i*W0,fv=v-j*H,t=h01(i,j,a.length),wa=a==='wald'?.62:.2;
  ZL.h=h01(i,j,5);ZL.e=Math.min(fu,W0-fu,fv,H-fv);ZL.hk=fu<4||W0-fu<4?h01(i+(fu<4?0:1),j,8):h01(Math.floor(uu/W0),j+(fv<4?0:1),9);
  ZL.k=t<wa?5:t<wa+.3*(1-wa)?0:t<wa+.52*(1-wa)?1:t<wa+.68*(1-wa)?2:t<wa+.83*(1-wa)?3:4;return ZL}
 const FLUR={fruehling:['#72b04c','#7dbb52','#96744e','#8d6b48','#e6cf42','#4f8040'],sommer:['#6ba646','#dcb75c','#528f3c','#639a45','#a7b257','#41733a'],herbst:['#a2a052','#c9aa66','#a98b4c','#7f5d42','#8ba354','#806b3c'],winter:['#8f9a6c','#a59a70','#8a7355','#7a5f48','#8c9a68','#5f6a4a']};
 function karteTex(a){const N=300,id=new Uint8Array(N*N),hh=new Uint8Array(N*N),[cx,cz]=areaC(a);for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=cx+(i+.5)/N*920-460,z=cz+(j+.5)/N*920-460,o=zelle(a,x,z);id[j*N+i]=o.k;hh[j*N+i]=o.h*255}
  const d=new Uint8Array(N*N*4),t=new THREE.DataTexture(d,N,N);t.colorSpace=THREE.SRGBColorSpace;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;
  t.jahr=s=>{const F=FLUR[s].map(h=>[1,3,5].map(q=>parseInt(h.slice(q,q+2),16)));for(let i=0;i<N*N;i++){const c=F[id[i]],k=.9+hh[i]/255*.2;d[i*4]=Math.min(255,c[0]*k);d[i*4+1]=Math.min(255,c[1]*k);d[i*4+2]=Math.min(255,c[2]*k);d[i*4+3]=id[i]===0||id[i]===5?0:hh[i]&1?128:255}t.needsUpdate=true};return t}
 const giebel=(B,w,h,d,p,x,y,z,ry,t)=>{const f=new THREE.Shape();f.moveTo(-w/2,0);f.lineTo(w/2,0);f.lineTo(0,h);f.closePath();const g=new THREE.ExtrudeGeometry(f,{depth:d,bevelEnabled:false});g.translate(0,0,-d/2);B.g(g,p,x,y,z,0,ry,0,1,1,1,t)};
 function fernhaus(B,x,y,z,w,d,ry,rot){B.sub(x,y-1.5,z,ry,b=>{b.box(w,5,d,C.br,0,0,0,0,[1,.92,.88]);giebel(b,w+.9,w*.62,d+.9,C.rf,0,4.9,0,0,rot?1:[.8,.72,.72]);for(const q of[-1,1])for(let i=-1;i<2;i++)b.box(.12,1.1,.9,C.wh,q*(w/2+.02),2.9,i*d*.3);b.box(w*.34,2.6,.12,C.gn,0,1.5,d/2+.03);b.box(.8,2.4,.8,C.br,w*.18,5+w*.32,-d*.2)})}
 // Orte relativ zur Gebietsmitte: k = Kirchdorf, h = Einzelhof, m = Mühle
 const FERNORT={hof:[['k',-128,-138],['m',118,-124],['h',22,-152],['h',196,-58],['h',-186,-26]],wald:[['m',-120,-118],['h',128,-104]],dorf:[['m',112,-116],['h',-60,-140],['h',-158,-40],['h',168,-30]]};
 function umland(a){const D=A[a],[cx,cz]=areaC(a),b=LAYOUT.areas[a].bounds,hw=(b[1]-b[0])/2,hd=(b[3]-b[2])/2,O=FERNORT[a]||[],rz=LAYOUT.road.area===a?LAYOUT.road.z:1e9,B=new Bd(false);seed(a.length*91+7);
  // Bäume des Umlands: nur Ort, Größe und Art. MODELS zeichnet dafür Bilder der echten Waldbäume (fernbilder). Waldstücke dicht, Feldgrenzen als Wallhecke mit Überhältern
  const F=D.fernB=[],frei=(x,z)=>{const e=kante(a,x,z);if(e<31||e>212)return false;if(z-cz>hd+18&&Math.abs(x-cx)<hw+70)return false;if(Math.abs(z-rz)<7||a==='hof'&&Math.abs(x-brookX(z))<5)return false;for(const o of O)if(Math.hypot(x-cx-o[1],z-cz-o[2])<(o[0]==='k'?34:15))return false;
   for(const f of(LAYOUT.scenery||{}).felder||[])if(x>f.x0-2&&x<f.x1+2&&z>f.z0-2&&z<f.z1+2)return false;return true};
  for(let gz=cz+hd+90;gz>cz-hd-212;gz-=2)for(let gx=cx-hw-212;gx<cx+hw+212;gx+=2){const x=gx+rnd()*1.6,z=gz+rnd()*1.6,t=rnd(),u=rnd(),v=rnd();if(!frei(x,z))continue;const c=zelle(a,x,z),y=hoehe(a,x,z);
   if(c.k===5){if(t<.2)F.push({x,z,y,s:.95+u*.5,k:v<(c.h<.5?.72:.25)?['fichte','fichte1','fichte2','kiefer'][v*40%4|0]:v*37%1<.6?'eiche':'birke'});else if(t<.3&&c.e<3)F.push({x,z,y,s:.8+u*.5,k:'busch'})}
   else if(c.e<1.7&&c.hk>.2){F.push({x,z,y:y-.15,s:.85+u*.65,k:'busch'});if(t<.13)F.push({x,z,y,s:.8+v*.55,k:u<.6?'eiche':'birke'})}}
  for(const[k,dx,dz]of O){const x=cx+dx,z=cz+dz,y=hoehe(a,x,z);
   if(k==='h'){fernhaus(B,x,y,z,9,14,.4+dx,true);fernhaus(B,x+13,hoehe(a,x+13,z+5),z+5,7,9,1.7+dx,false)}
   else if(k==='k'){B.sub(x,y-1,z,.5,q=>{q.box(6,19,6,C.sn,0,0,-8,0,[1.1,1.02,.9]);q.box(6.5,.5,6.5,C.sn,0,19,-8,0,.9);q.g(new THREE.ConeGeometry(4.5,15,4),C.sl,0,27,-8,0,Math.PI/4,0,1,1,1,[.75,1.05,.95]);q.orb(.35,C.st,0,34.8,-8,1,1,1,1.3);for(const s of[-1,1]){q.box(.1,2.4,1.3,C.dk,s*3.02,14,-8);q.box(1.3,2.4,.1,C.dk,0,14,-8+s*3.02);for(let i=0;i<4;i++)q.box(.12,3.6,1.1,C.dk,s*4.53,2.4,-2.5+i*3.6)}
      q.box(9,8,16,C.sn,0,0,3,0,[1.1,1.02,.9]);giebel(q,10,6.5,16.6,C.rf,0,7.9,3,0,.95)});
     for(let i=0;i<9;i++){const w=i/9*6.283+.4,R=17+(i%3)*6,hx=x+Math.cos(w)*R,hz=z+Math.sin(w)*R;fernhaus(B,hx,hoehe(a,hx,hz),hz,6.5+i%3,8+i%4,w*1.7,i%4!==1)}}
   else{B.g(new THREE.CylinderGeometry(2.5,3.9,12,10),C.wh,x,y+5,z,0,0,0,1,1,1,[1,.97,.9]);B.g(new THREE.CylinderGeometry(4.6,4.6,.5,10),C.wd2,x,y+4,z);B.g(new THREE.SphereGeometry(2.7,10,6),C.wd2,x,y+11,z,0,0,0,1,1.05,1,.8);B.box(1.2,2.3,.2,C.gn,x,y+4.3,z+3.2);
     const f=new Bd(false);for(let i=0;i<4;i++){const w=i*Math.PI/2,c=Math.cos(w),n=Math.sin(w);f.boxC(9,.22,.22,C.wd2,c*4.5,n*4.5,0,0,0,w,.9);f.boxC(7,1.5,.06,C.wh,c*5.2-n*.8,n*5.2+c*.8,.05,0,0,w,[1,.96,.88])}
     const m=new THREE.Mesh(f.geo(),W.mats.world);m.position.set(x,y+11.6,z+3.3);m.name='fluegel-'+a;D.grp.add(m);(D.fluegel||(D.fluegel=[])).push(m)}}
  finishMesh(D,B,W.mats.world,false,'fernort-'+a)}
 function groundMat(mask,road,a){const m=new THREE.MeshLambertMaterial({map:mask});const U={uRoad:{value:new THREE.Vector4(road?road.z:0,road?road.w/2:0,road?1:0,a==='wald'?1:0)}};
  m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,U,{uTime:W.uTime,uAmp:{value:0},uSnowK:{value:1},uFein:GU.fein,uSnow:GU.snow,uSnowCol:GU.snowCol,uWin:GU.win,uGras:{value:grasTex()},uKarte:{value:A[a].karte||(A[a].karte=karteTex(a))},uGeb:{value:new THREE.Vector4(...areaC(a),(LAYOUT.areas[a].bounds[1]-LAYOUT.areas[a].bounds[0])/2,(LAYOUT.areas[a].bounds[3]-LAYOUT.areas[a].bounds[2])/2)},
    uG1:GU.g1,uG2:GU.g2,uP1:GU.p1,uP2:GU.p2,uD1:GU.d1,uBank:GU.bank,uRoadC:GU.roadC,uS1:GU.s1,uS2:GU.s2,uMud:GU.mud,uWiese:GU.wiese,uWet:GU.wet,uCl:GU.cl,uClA:GU.clA});
   sh.vertexShader=(V_HEAD+sh.vertexShader).replace('#include <defaultnormal_vertex>',V_N).replace('#include <project_vertex>',V_P);
   sh.fragmentShader=(F_HEAD+'uniform vec3 uG1,uG2,uP1,uP2,uD1,uBank,uRoadC,uS1,uS2,uMud;uniform vec4 uRoad,uCl[3];uniform float uWet,uClA;uniform vec2 uWiese;uniform vec4 uGeb;uniform sampler2D uGras,uKarte;\n'+sh.fragmentShader).replace('#include <map_fragment>',`
vec2 mr2=min(vMapUv,1.-vMapUv);vec4 mk=texture2D(map,vMapUv)*smoothstep(0.,.03,min(mr2.x,mr2.y));vec2 q=vSnP.xz,qr=mat2(.8,-.6,.6,.8)*q;
float n1=vn2(q*.045),n2=vn2(qr*.17+7.),n3=vn2(qr*1.7+3.)*.65+vn2(mat2(.6,.8,-.8,.6)*q*3.1)*.35;
float gpx=max(length(fwidth(q)),1e-4),gn=1.-smoothstep(.03,.15,gpx),gf=1.-smoothstep(.012,.05,gpx);
// Rasen: gemalte Halme (GRASTEX) in zwei Größen, fein für nah, große Büschel für weit; die zweite Größe versteckt die Wiederholung der ersten
vec2 ed=abs(q-uGeb.xy)-uGeb.zw;float ex=max(ed.x,ed.y),fern=smoothstep(27.,33.,ex+(n3-.5)*5.);
vec3 gh=texture2D(uGras,q/3.7).rgb,gm=texture2D(uGras,q/13.+vec2(.13,.29)).rgb;float hb=gh.r;
vec3 gc=mix(uG1,uG2,smoothstep(.15,.85,n1*.7+n2*.3));vec4 ka=texture2D(uKarte,(q-uGeb.xy)/920.+.5);float zeile=0.;
if(fern>0.){vec2 fr=mat2(.94,.34,-.34,.94)*q;float fw=1.-smoothstep(.25,1.1,gpx);zeile=(ka.a<.25?0.:sin((ka.a<.75?fr.x:fr.y)*3.1))*fw;gc=mix(gc,ka.rgb*(1.+.16*zeile)*(.93+.14*n2),fern);}
gc*=1.+(hb-.5)*1.05+(gm.r-.5)*.8*(1.-.5*fern);gc=mix(gc,gc*vec3(1.2,1.07,.66),gh.g*.42*(1.-fern));
// Waldboden (uRoad.w): Moospolster und braune Nadelstreu statt Rasen, im Herbst Laub
if(uRoad.w>.5){float nd=smoothstep(.44,.68,n2*.5+n3*.32+vn2(q*.62+11.)*.3);vec3 mo=mix(vec3(.075,.17,.03),vec3(.12,.24,.045),n1),na=mix(vec3(.17,.105,.05),vec3(.36,.17,.05),uWiese.y)*(.8+.45*n3);na*=1.+gn*((vn2(q*vec2(9.,31.))-.5)*.5+(vn2(qr*vec2(33.,8.))-.5)*.5);vec3 wb=mix(mo*(.62+.8*hb),na,nd*.85);gc=mix(gc,wb,.82*(1.-fern));}
// Wiese: Gänseblümchen und Löwenzahn in Gruppen (Frühling, Sommer), buntes Laub (Herbst); weiche helle und dunkle Flecken bis in die Ferne
float gw=1.-smoothstep(.018,.045,gpx);if(gw>.01&&fern<.5&&uWiese.x+uWiese.y>.01)for(int i=0;i<2;i++){vec2 b=(i==0?q:qr)*(i==0?2.3:3.1)+float(i)*21.,c=floor(b);float h=h21(c+5.),k=h21(c+31.);vec2 f=(fract(b)-.5-(vec2(k,fract(k*17.))-.5)*.7)/(i==0?2.3:3.1);float grp=smoothstep(.48,.72,vn2(q*.21+float(i)*13.));
 if(h<uWiese.x*(1.-.85*uRoad.w)*(.04+.32*grp)){float an=atan(f.y,f.x),rd=length(f),gelb=step(.62,k),R=mix(.052*(.8+.2*abs(cos(an*4.))),.042,gelb);gc*=1.-.35*gw*(1.-smoothstep(R,R*1.9,length(f-vec2(.012,.02))));
  vec3 bc=mix(mix(vec3(.95,.72,.08),vec3(.93,.92,.88),smoothstep(.014,.02,rd)),vec3(.98,.74,.04)*(.85+.3*smoothstep(.0,.03,rd)),gelb);gc=mix(gc,bc,gw*(1.-smoothstep(R*.85,R,rd)));}
 else if(h>1.-uWiese.y*(.12+.4*grp)){float w=k*6.28;f=mat2(cos(w),-sin(w),sin(w),cos(w))*f;float e=length(f*vec2(1.,1.9+2.5*abs(f.x)/.09)),mr=1.-.3*(1.-smoothstep(.003,.007,abs(f.y)));vec3 lc=k<.35?vec3(.72,.26,.05):k<.7?vec3(.85,.52,.08):vec3(.5,.13,.06);gc*=1.-.3*gw*(1.-smoothstep(.09,.14,e));gc=mix(gc,lc*mr,gw*(1.-smoothstep(.075,.09,e)));}}
float pe=mk.r+(n3-.5)*.16-gn*(hb-.35)*.2,pth=mix(smoothstep(.15,.6,pe),smoothstep(.31,.41,pe),gn);
gc*=1.-gn*.3*smoothstep(.12,.34,pe);
vec3 sand=mix(uP1,uP2,n2*.7+n3*.3);
if(gn>.01){float sk=vn2(q*19.);sand*=1.+gn*((sk-.5)*.16+gf*(vn2(q*52.)-.5)*.2);vec2 pc=floor(q*4.2),pf=fract(q*4.2)-.5;float ph=h21(pc+77.);vec2 po=(pf-(vec2(h21(pc+1.),h21(pc+5.))-.5)*.6)*vec2(1.,1.25);float pr=length(po)/(.05+.09*fract(ph*7.));
 sand=mix(sand,sand*mix(vec3(.72,.7,.7),vec3(1.2,1.2,1.22),fract(ph*13.))*(1.08-.3*pr),gn*step(.72,ph)*(1.-smoothstep(.8,1.,pr)));}
float dirt=clamp(mk.g+(n3-.5)*.25,0.,1.);
float road=uRoad.z*(1.-smoothstep(uRoad.y-.2,uRoad.y+.1,abs(q.y-uRoad.x)+(n3-.5)*.12));
vec3 col=mix(gc,uD1*(.82+.32*n2)*(1.+gn*((vn2(q*13.)-.5)*.34+gf*(vn2(q*41.)-.5)*.3)),dirt*.9);
col=mix(col,sand,pth);
vec3 asp=uRoadC*(.9+.14*n3);if(gn>.01&&road>.01){float k1=h21(floor(q*34.)),k2=vn2(q*27.),ri=abs(vn2(q*vec2(.7,1.1)+3.)-.5)+abs(vn2(q*5.)-.5)*.05;float sp=abs(abs(q.y-uRoad.x)-uRoad.y*.5);
 asp*=1.+gn*((k2-.5)*.3+gf*(k1-.5)*.34*step(.45,k1)-.1*(1.-smoothstep(.2,.7,sp))-.34*gf*(1.-smoothstep(.004,.016,ri))*smoothstep(.5,.7,n1));}
col=mix(col,asp,road);
float slope=(1.-smoothstep(.8,.96,vSnN.y))*(1.-smoothstep(28.,60.,ex));
col=mix(col,uBank*(.8+.35*n3),slope);
vec3 snowC=mix(vec3(.86,.98,1.26),vec3(.60,.78,1.16),smoothstep(.35,.85,n1*.75+n3*.25)*.55);
vec3 mud=mix(vec3(.50,.47,.47),vec3(.70,.74,.84),smoothstep(.2,.65,n3*.6+n2*.4+gn*(vn2(q*9.)-.5)*.5));if(gn>.01)mud*=1.+gn*((vn2(q*21.)-.5)*.2+gf*(vn2(q*55.)-.5)*.2);
col=mix(col,mud,uSnow*pth*.92);
float cov=uSnow*(1.-pth*.9)*(1.-road*.9)*(1.-slope*.92)*(1.-dirt*.35)*(1.-.2*mk.b);
snowC*=1.-.07*zeile*fern;snowC*=1.+(vn2(q*vec2(.8,2.1)+n2*2.)-.5)*.1+gn*((vn2(q*8.)-.5)*.07+gf*step(.985,h21(floor(q*42.)))*.5);
col=mix(col,snowC,clamp(cov,0.,1.));
col*=1.-uWet*.16*(1.-cov);
col*=1.-mk.b*.5;
if(uClA>0.)for(int i=0;i<3;i++){float cd=length((q-uCl[i].xy)/uCl[i].zw)+(n1-.5)*.7+(n2-.5)*.2;col*=1.-uClA*smoothstep(1.,.25,cd);}
diffuseColor.rgb*=col;`)};
  m.customProgramCacheKey=()=>'hofw-ground';return m}

 /* ---------- BAUKASTEN ----------
    Bd sammelt Teile (Paletten-UV + Vertex-Farbe = Tönung × gebackene AO: unten und an Unterseiten dunkler) und fasst sie
    mit mergeGeometries zusammen. sub() baut ein Teil in eigenen Koordinaten und setzt es gedreht/verschoben ein. */
 const KEEP=['position','normal','uv','color','aG'];
 // Lage auf dem Bauteil (mm): längs = längste Achse des Teils, quer = die andere Achse der Fläche; Mauerwerk liegt immer waagerecht
 let agN=0;
 function oberfl(g,p,sx,sy,sz){const P=g.attributes.position,n=P.count,a=new Int16Array(n*3),q=P.array;let lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];const S=[Math.abs(sx),Math.abs(sy),Math.abs(sz)];
  for(let i=0;i<n;i++)for(let k=0;k<3;k++){const v=q[i*3+k]*S[k];if(v<lo[k])lo[k]=v;if(v>hi[k])hi[k]=v}
  const D=[hi[0]-lo[0],hi[1]-lo[1],hi[2]-lo[2]],L=D[1]>=D[0]&&D[1]>=D[2]?1:D[0]>=D[2]?0:2,M=(D[0]*D[1]>1.2||D[2]*D[1]>1.2)&&Math.max(...D)>1.3,SD=[...D].sort((a,b)=>a-b),dach=p===C.rf&&SD[0]<.25&&SD[1]>.28&&SD[2]>1.1,sd=(agN=(agN*7+13)%997)+(dach?2000:M?1000:0),mauer=p===C.br||p===C.sn;
  for(let i=0;i+2<n;i+=3){const b=i*3,ux=(q[b+3]-q[b])*S[0],uy=(q[b+4]-q[b+1])*S[1],uz=(q[b+5]-q[b+2])*S[2],vx=(q[b+6]-q[b])*S[0],vy=(q[b+7]-q[b+1])*S[1],vz=(q[b+8]-q[b+2])*S[2];
   const nx=Math.abs(uy*vz-uz*vy),ny=Math.abs(uz*vx-ux*vz),nz=Math.abs(ux*vy-uy*vx),F=nx>=ny&&nx>=nz?0:ny>=nz?1:2;
   let A=L,Q;if(F===L)A=F===0?2:0;if(mauer&&F!==1)A=F===0?2:0;Q=3-F-A;
   for(let j=0;j<3;j++){const o=(i+j)*3;a[o]=Math.max(-32000,Math.min(32000,q[o+A]*S[A]*1000));a[o+1]=Math.max(-32000,Math.min(32000,q[o+Q]*S[Q]*1000));a[o+2]=sd}}
  g.setAttribute('aG',new THREE.BufferAttribute(a,3));return g}
 const mitAG=g=>{if(!g.attributes.aG)g.setAttribute('aG',new THREE.BufferAttribute(new Int16Array(g.attributes.position.count*3),3));return g};
 // Feinere Rundungen fürs Heranzoomen: Runde Teile bekommen mehr Segmente, je größer, desto mehr. Vier- und Fünfecke (Absicht, z. B. Pfähle, Spitzen) bleiben kantig.
 const FINE=(s,r)=>s<6?s:Math.min(28,Math.round(s*(r>=.3?1.9:r>=.1?1.6:1.3)));
 class Bd{constructor(ao=true,yo=0){this.list=[];this.ao=ao;this.yo=yo}
  g(geo,p,x,y,z,rx=0,ry=0,rz=0,sx=1,sy=1,sz=1,t=1){let gg=geo.index?geo.toNonIndexed():geo;if(gg!==geo)geo.dispose();oberfl(gg,p,sx,sy,sz);
   _M.compose(_P.set(x,y,z),_Q.setFromEuler(_E.set(rx,ry,rz)),_S.set(sx,sy,sz));gg.applyMatrix4(_M);
   for(const k of Object.keys(gg.attributes))if(!KEEP.includes(k))gg.deleteAttribute(k);
   const pos=gg.attributes.position,nor=gg.attributes.normal,n=pos.count,uv=new Float32Array(n*2),col=new Float32Array(n*3),[u,v]=palUV(p),tr=Array.isArray(t)?t:[t,t,t];
   for(let i=0;i<n;i++){uv[i*2]=u;uv[i*2+1]=v;const yy=pos.getY(i)+this.yo;
    const a=this.ao?(.56+.44*sst(-.05,1.4,yy))*(.8+.2*(nor.getY(i)*.5+.5)):1;col[i*3]=tr[0]*a;col[i*3+1]=tr[1]*a;col[i*3+2]=tr[2]*a}
   gg.setAttribute('uv',new THREE.BufferAttribute(uv,2));gg.setAttribute('color',new THREE.BufferAttribute(col,3));this.list.push(gg);return this}
  box(w,h,d,p,x,y,z,ry=0,t=1,r=0){return this.boxC(w,h,d,p,x,y+h/2,z,0,ry,0,t,r)}
  boxC(w,h,d,p,x,y,z,rx=0,ry=0,rz=0,t=1,r=0){{const e=((this.zi=((this.zi||0)+7)%23)+1)*.0006;w+=e;h+=e;d+=e}let rr=Math.min(r,w/2-.002,h/2-.002,d/2-.002);
   // sp = sparsam (Dorf, Wald): Kleinteile ohne runde Kanten, das sieht man aus der Entfernung nicht, spart aber neun Zehntel der Dreiecke
   if(this.sp&&Math.min(w,h,d)<.3)rr=0;
   return this.g(rr>=.025?new RoundedBoxGeometry(w,h,d,rr>=.05&&!this.sp?2:1,rr):new THREE.BoxGeometry(w,h,d),p,x,y,z,rx,ry,rz,1,1,1,t)}
  cyl(rt,rb,h,p,x,y,z,s=10,t=1){s=this.sp?s:FINE(s,Math.max(rt,rb));return this.g(new THREE.CylinderGeometry(rt,rb,h,s),p,x,y+h/2,z,0,0,0,1,1,1,t)}
  cylC(rt,rb,h,p,x,y,z,rx=0,ry=0,rz=0,s=10,t=1){s=this.sp?s:FINE(s,Math.max(rt,rb));return this.g(new THREE.CylinderGeometry(rt,rb,h,s),p,x,y,z,rx,ry,rz,1,1,1,t)}
  twig(rt,rb,h,p,x,y,z,rx=0,ry=0,rz=0,s=5,t=1){return this.g(new THREE.CylinderGeometry(rt,rb,h,s,1,true),p,x,y,z,rx,ry,rz,1,1,1,t)}
  cone(r,h,p,x,y,z,s=6,t=1,rx=0,rz=0){s=this.sp?s:FINE(s,r);return this.g(new THREE.ConeGeometry(r,h,s),p,x,y+h/2,z,rx,0,rz,1,1,1,t)}
  orb(r,p,x,y,z,sx=1,sy=1,sz=1,t=1,ws=8){ws=this.sp?Math.min(ws,r<.12?6:10):FINE(ws,r);return this.g(new THREE.SphereGeometry(r,ws,Math.max(4,ws*.7|0)),p,x,y,z,0,0,0,sx,sy,sz,t)}
  blob(r,p,x,y,z,sx=1,sy=1,sz=1,t=1,amp=.15,sd=0,det=1){let g=new THREE.IcosahedronGeometry(r,det);g.deleteAttribute('normal');g.deleteAttribute('uv');g=mergeVertices(g);const a=g.attributes.position;
   for(let i=0;i<a.count;i++){_V.fromBufferAttribute(a,i);const k=1+amp*nz(_V.x*2.2/r+sd*3.1,_V.y*2.2/r+sd*1.7,_V.z*2.2/r+sd*2.3);a.setXYZ(i,_V.x*k,_V.y*k,_V.z*k)}
   g.computeVertexNormals();return this.g(g,p,x,y,z,0,0,0,sx,sy,sz,t)}
  sub(x,y,z,ry,fn){const b=new Bd(this.ao,this.yo+y);b.sp=this.sp;fn(b);if(!b.list.length)return this;const g=mergeGeometries(b.list.map(mitAG));b.list.forEach(q=>q.dispose());
   _M.compose(_P.set(x,y,z),_Q.setFromAxisAngle(_Y,ry),_S.set(1,1,1));g.applyMatrix4(_M);this.list.push(g);return this}
  put(geo,x,z,ry=0,y=0){_M.compose(_P.set(x,y,z),_Q.setFromAxisAngle(_Y,ry),_S.set(1,1,1));geo.applyMatrix4(_M);this.list.push(geo);return this}
  geo(){if(!this.list.length)return null;const g=mergeGeometries(this.list.map(mitAG));this.list.forEach(x=>x.dispose());this.list=[];return g}}

 /* Bauteile (lokal: Vorderseite zeigt nach +z) */
 // Satteldach, First entlang z (Giebel vorn/hinten). rise = Höhe, ov = Überstand. Ziegelreihen als leicht gekippte Bretter.
 function gableZ(B,cx,by,cz,w,d,rise,wall,wt,roof,rt,ov=.45,o={}){const half=w/2,ang=Math.atan2(rise,half);
  if(wall!==null){const sh=new THREE.Shape([new THREE.Vector2(-half,0),new THREE.Vector2(half,0),new THREE.Vector2(0,rise)]);
   for(const zz of[cz+d/2-.18,cz-d/2])B.g(new THREE.ExtrudeGeometry(sh,{depth:.18,bevelEnabled:false}),wall,cx,by,zz,0,0,0,1,1,1,wt)}
  const L=Math.hypot(half,rise)+ov,dd=d+ov*2,rr=Array.isArray(rt)?rt:[rt,rt,rt],k3=k=>rr.map(v=>v*k);
  for(const s of[-1,1]){const rot=s<0?ang:-ang,dx=s*Math.cos(ang),dy=-Math.sin(ang),nx=s*Math.sin(ang),ny=Math.cos(ang);
   B.boxC(L,.18,dd,roof,cx+dx*L/2,by+rise+.06+dy*L/2,cz,0,0,rot,k3(.72));const n=Math.max(3,Math.round(L/(o.step||.5))),st=L/n;
   for(let i=0;i<n;i++){const q=(i+.5)*st;let k=i%2?.94:1.04;if(o.old)k*=.88+.2*rnd();B.boxC(st*1.18,.1,dd,roof,cx+dx*q+nx*.13,by+rise+.06+dy*q+ny*.13,cz,0,0,rot+s*.07,k3(k),.035)}
   if(o.barge)for(const zz of[cz+dd/2+.02,cz-dd/2-.02])B.boxC(L,.3,.07,o.barge,cx+dx*L/2+nx*.12,by+rise+dy*L/2+ny*.12,zz,0,0,rot,1)}
  if(o.wulst&&SEA!=='winter')wulst(B,cx,by,cz,w,d,rise,ov,k3(1.06),o.wulst,roof);
  // Winter: geschlossene Schneedecke mit weichem Rand, unten schauen die Ziegel heraus
  if(o.wulst&&SEA==='winter'){const sn=[1.02,1.03,1.06];for(const s of[-1,1]){const rot=s<0?ang:-ang,dx=s*Math.cos(ang),dy=-Math.sin(ang),nx=s*Math.sin(ang),ny=Math.cos(ang),n=Math.max(2,Math.round(dd/1.1)),br=dd/n;for(let i=0;i<n;i++){const ll=L*(.9+.05*((i*7)%3-1)),z=cz-dd/2+(i+.5)*br;B.boxC(ll,.13,br+.05,C.wh,cx+dx*ll/2+nx*.2,by+rise+.06+dy*ll/2+ny*.2,z,0,0,rot,sn,.06);B.blob(.15,C.wh,cx+dx*ll+nx*.19,by+rise+.06+dy*ll+ny*.19,z,1,.7,br/.3,sn,.1,i+3,1)}}
   B.boxC(.6,.16,dd+.02,C.wh,cx,by+rise+.47,cz,0,0,0,sn,.07)}
  {const fk=o.fk||1;B.boxC(.46*fk,.3*fk,dd+.04,roof,cx,by+rise+.13+.15*fk,cz,0,0,0,k3(.82),.1);if(o.wulst){const n=Math.round(dd/.5);for(let i=0;i<=n;i++)B.boxC(.5*fk,.33*fk,.05,roof,cx,by+rise+.135+.15*fk,cz-dd/2+i*dd/n,0,0,0,k3(.95),.02)}}return ang}
 // Sprossenfenster (weiß, 6 Scheiben), optional grüne Klappläden; Mitte bei (x,y), Front bei z, Normale +z
 function win(B,x,y,z,w=1,h=1.1,o={}){B.box(w+.22,h+.22,.12,C.wh,x,y-h/2-.11,z);B.box(w,h,.1,C.gl,x,y-h/2,z+.04,0,TI.blue);
  B.box(.07,h,.16,C.wh,x,y-h/2,z+.04);for(const f of[-1/6,1/6])B.box(w,.06,.16,C.wh,x,y+f*h-.03,z+.04);
  B.boxC(w+.42,.1,.3,C.wh,x,y-h/2-.12,z+.12,0,0,0,1,.03);
  if(o.shut)for(const s of[-1,1]){B.box(w*.5,h+.1,.07,C.gn,x+s*(w*.75+.12),y-h/2-.05,z+.03,0,o.shutT||1,.02);B.box(w*.4,.06,.09,C.gn,x+s*(w*.75+.12),y-.1,z+.05,0,.75)}
  if(o.box){B.box(w+.1,.24,.3,C.wd2,x,y-h/2-.48,z+.22,0,1,.04);
   for(let k=0;k<5;k++){const ox=-w/2+.12+k*(w-.24)/4;const f=flor(k);if(SEA==='winter'){B.cone(.13,.24,C.lf,x+ox,y-h/2-.28,z+.24,6,[.42,.68,.5]);B.orb(.05,f[0],x+ox+.03,y-h/2-.16,z+.36,1,1,1,f[1],6)}else{B.orb(.12,C.lf,x+ox,y-h/2-.2,z+.26,1,.8,1,LAUB(),6);B.orb(.08,f[0],x+ox+.04,y-h/2-.08,z+.34,1,1,1,f[1],6)}}}}
 // Brett mit Bohlen (Planken) – für Zäune, Stege, Tore
 function planks(B,w,h,d,p,x,y,z,n,t=1,vert=true){for(let i=0;i<n;i++){const k=(i%3?1:.9)*(i%2?1.04:.98);
  if(vert)B.box(w/n-.02,h,d,p,x-w/2+(i+.5)*w/n,y,z,0,Array.isArray(t)?t.map(v=>v*k):t*k,.015);else B.box(w,h/n-.02,d,p,x,y+i*h/n,z,0,Array.isArray(t)?t.map(v=>v*k):t*k,.015)}}
 // Laterne (Wandlaterne oder auf Pfahl); Glas leuchtet nachts (Palette „Glas“)
 function lantern(B,x,y,z,post=false){if(post){B.cyl(.07,.09,y,C.dk,x,0,z,8);B.cyl(.14,.16,.12,C.dk,x,0,z,8)}
  B.box(.28,.06,.28,C.dk,x,y,z);B.box(.22,.34,.22,C.gl,x,y+.06,z,0,TI.cream);for(const[a,b]of[[-1,-1],[1,-1],[-1,1],[1,1]])B.box(.035,.36,.035,C.dk,x+a*.115,y+.05,z+b*.115);
  B.cone(.22,.18,C.dk,x,y+.4,z,4,1);B.orb(.04,C.dk,x,y+.62,z)}
 // weicher Busch aus Blobs
 function bush(B,x,z,s=1,p=C.lf,t=1,sd=0){B.blob(.75*s,p,x,.5*s,z,1.15,.85,1.1,t,.2,sd);B.blob(.5*s,p,x+.45*s,.45*s,z+.25*s,1,.8,1,Array.isArray(t)?t.map(v=>v*1.08):t*1.08,.2,sd+1)}
 // ===== JAHRESZEITEN: SEA ist die Jahreszeit, für die gerade gebaut wird. Sie steckt im geoKey, beim Wechsel wird jedes Objekt neu gebaut =====
 let SEA='sommer';
 // Blütenfarben: Frühling Tulpen und Krokusse, Sommer Geranien, Herbst Heide und Astern, Winter Tannengrün mit roten Beeren
 const FLOR={fruehling:[[C.st,1],[C.rd,TI.pink],[C.wh,1],[C.wh,[.6,.42,.95]],[C.st,[1.1,.9,.35]]],sommer:[[C.rd,1],[C.wh,1],[C.rd,TI.pink],[C.st,1],[C.rd,1]],
  herbst:[[C.wh,[.6,.42,.95]],[C.rd,TI.orange],[C.wh,[.6,.42,.95]],[C.rd,[.75,.5,.5]],[C.st,[1.1,.75,.3]]],winter:[[C.rd,1],[C.rd,1],[C.wh,1],[C.rd,1],[C.rd,1]]};
 const flor=i=>FLOR[SEA][((i%5)+5)%5],LAUB=()=>SEA==='herbst'?[1.25,.95,.6]:SEA==='winter'?[.5,.68,.6]:SEA==='fruehling'?[1.12,1.15,.85]:1.05;
 const EFEUP=i=>SEA==='herbst'?(i%3===1?C.st:C.rd):C.lf;
 const EFEU=i=>SEA==='herbst'?(i%3===1?[1.05,.6,.25]:i%2?[.8,.42,.35]:[.95,.6,.4]):SEA==='winter'?(i%2?[.5,.68,.6]:[.6,.75,.62]):i%2?[.72,.95,.7]:[.85,1.05,.8];
 const KUE=[1.12,.52,.12],KUE2=[1,.44,.1];
 function kuerbis(B,x,z,r=.24,y=0){B.orb(r,C.st,x,y+r*.78,z,1.12,.82,1.12,KUE,9);for(let i=0;i<5;i++){const a=i*1.256;B.orb(r*.55,C.st,x+Math.cos(a)*r*.55,y+r*.78,z+Math.sin(a)*r*.55,1.05,1.32,1.05,i%2?KUE:KUE2,7)}B.cylC(r*.12,r*.17,r*.5,C.wd2,x,y+r*1.72,z,.2,0,.15,5,[.8,1,.6])}
 // Kranz an Wand oder Tor
 function kranz(B,x,y,z,r=.32){const h=SEA==='herbst';B.g(new THREE.TorusGeometry(r,r*.28,6,16),h?C.st:C.lf,x,y,z,0,0,0,1,1,1,h?[1.05,.62,.25]:SEA==='winter'?[.42,.68,.5]:[.8,1,.72]);
  for(let i=0;i<7;i++){const f=flor(i);B.orb(r*.17,f[0],x+Math.cos(i*.9+.4)*r,y+Math.sin(i*.9+.4)*r,z+r*.24,1,1,1,f[1],6)}for(const q of[-1,1])B.boxC(r*.55,r*.3,.04,C.rd,x+q*r*.3,y-r,z+r*.28,0,0,q*.35,1,.02);B.orb(r*.15,C.rd,x,y-r,z+r*.33,1,1,1,.85,6)}
 // Scheunentor: kleine Ecke je Jahreszeit
 function torEcke(B,x,z,sd=0){if(SEA==='winter')tanne(B,x,z,1.35);else if(SEA==='herbst'){kuerbis(B,x,z,.27);kuerbis(B,x+.32,z+.38,.17);kuerbis(B,x-.36,z+.3,.2)}else kuebel(B,x,z,sd)}
 // kleiner geschmückter Tannenbaum im Kübel
 function tanne(B,x,z,h=1.9){B.cyl(.3,.24,.38,C.rd,x,0,z,10,[.8,.55,.45]);B.cyl(.07,.08,.3,C.wd2,x,.34,z,6,1);
  for(let k=0;k<4;k++){const r=(.62-k*.13)*h/1.9,y=.5+k*.34*h/1.9;B.cone(r,.62*h/1.9,C.lf,x,y,z,11,k%2?[.42,.68,.5]:[.36,.6,.45]);const n=6-k;for(let i=0;i<n;i++){const a=i/n*6.283+k*.7;B.orb(.055,[C.rd,C.st,C.gl][(i+k)%3],x+Math.cos(a)*r*.86,y+.07,z+Math.sin(a)*r*.86,1,1,1,(i+k)%3===2?TI.cream:[1.1,1,.8],6)}}
  B.orb(.09,C.st,x,.5+1.86*h/1.9,z,1,1.2,.6,[1.2,1.05,.4],6)}
 // Ecke neben der Tür, je Jahreszeit anders: Tulpentopf, Sommerblumen mit Gießkanne, Kürbisse mit Strohballen, Tannenbaum
 function saisonEcke(B,x,z,sd=0){
  if(SEA==='winter')return tanne(B,x,z,1.9);
  if(SEA==='herbst'){B.box(.85,.44,.5,C.st,x+.02,0,z-.12,.12,[1.05,.95,.6],.06);kuerbis(B,x-.05,z-.12,.22,.44);kuerbis(B,x+.42,z+.36,.27);kuerbis(B,x-.36,z+.38,.19);return}
  if(SEA==='fruehling'){B.box(1.05,.34,.42,C.wd,x,0,z,0,[1.1,.95,.8],.04);for(let i=0;i<9;i++){const a=x-.42+(i%5)*.21+(i>4?.1:0),b=z+(i>4?.1:-.08),f=flor(i+sd),h=.3+(i%3)*.05;B.cylC(.014,.018,h,C.lf,a,.34+h/2,b,0,0,0,4,[1,1.15,.8]);B.boxC(.05,.2,.02,C.lf,a+.05,.44,b,0,0,-.3,[1,1.15,.8]);B.orb(.065,f[0],a,.36+h,b,.9,1.35,.9,f[1],6)}return}
  B.cyl(.4,.32,.46,C.rd,x-.15,0,z,10,[.85,.6,.48]);for(let i=0;i<7;i++){const a=i*.9,r=i?.24:0,f=flor(i+sd);B.blob(.17,C.lf,x-.15+Math.cos(a)*r,.58,z+Math.sin(a)*r,1,.8,1,1.05,.2,i,0);B.orb(.09,f[0],x-.15+Math.cos(a)*r+.03,.72,z+Math.sin(a)*r,1,.8,1,f[1],6)}
  B.cyl(.13,.15,.26,C.gn,x+.45,0,z+.12,10,[1.1,1.3,1.1]);B.cylC(.022,.028,.3,C.gn,x+.62,.24,z+.12,0,0,-.9,5,[1.1,1.3,1.1])}
 // feste Beete und Kübel der Karte: werden für jede Jahreszeit einmal gebaut und umgeschaltet
 const jahr=(D,fn)=>(D.jahrL||(D.jahrL=[])).push(fn);
 // Blumen (kleine Kugeln auf Stielen)
 function flowers(B,x0,x1,z0,z1,n,sd=2){if(SEA==='winter')return;seed(sd);const F=SEA==='sommer'?[[C.rd,1],[C.st,1],[C.wh,1],[C.wh,[.6,.42,.95]],[C.rd,TI.pink]]:FLOR[SEA];
  for(let i=0;i<n;i++){const x=x0+rnd()*(x1-x0),z=z0+rnd()*(z1-z0),f=F[i%5];B.twig(.018,.018,.3,C.lf,x,.15,z,0,0,0,3);B.g(new THREE.SphereGeometry(.075,4,3),f[0],x,.32,z,0,0,0,1,.7,1,f[1])}}
 // ===== WILDNIS: Grashalme, Blumenarten, Farn, Felsen =====
 // Büschel aus gebogenen Halmen, unten dunkel, zur Spitze hell. both = beide Seiten (für Materialien ohne Rückseite), ripe = Rispen an den Spitzen
 function grasGeo(n,h,sp,sd,both,ripe){seed(sd*7+3);const pos=[],nor=[],col=[],[u,v]=palUV(C.gr);const put=(x,y,z,c)=>{pos.push(x,y,z);nor.push(0,1,0);col.push(c[0],c[1],c[2])};
  for(let i=0;i<n;i++){const a=i/n*6.283+rnd()*.9,r0=Math.sqrt(rnd())*sp,bx=Math.cos(a)*r0,bz=Math.sin(a)*r0,l=h*(.6+rnd()*.55),be=(.18+rnd()*.38)*l*(r0/sp*.7+.5),w=.017+rnd()*.012+h*.018,dx=Math.cos(a),dz=Math.sin(a),px=-dz*w,pz=dx*w,k=.86+rnd()*.28,
    B0=[.42*k,.5*k,.34*k],B1=[.62*k,.74*k,.42*k],B2=[.92*k,1.02*k,.46*k],mx=bx+dx*be*.35,mz=bz+dz*be*.35,my=l*.58,tx=bx+dx*be,tz=bz+dz*be,ty=l*(1-.12*be/l);
   const tri=(p,q,o)=>{put(...p);put(...q);put(...o);if(both){put(...p);put(...o);put(...q)}};
   const L0=[bx-px,-.02,bz-pz,B0],R0=[bx+px,-.02,bz+pz,B0],L1=[mx-px*.8,my,mz-pz*.8,B1],R1=[mx+px*.8,my,mz+pz*.8,B1],T=[tx,ty,tz,B2];tri(L0,R0,L1);tri(L1,R0,R1);tri(L1,R1,T);
   if(ripe&&i%2===0){const e=[1.75*k,1.35*k,.8*k];for(let q=0;q<3;q++){const f=.8+q*.12,x=bx+dx*be*f,z=bz+dz*be*f,y=ty*(.9+q*.08);tri([x-px*1.3,y,z-pz*1.3,e],[x+px*1.3,y,z+pz*1.3,e],[x+dx*.02,y+.09,z+dz*.02,e])}}}
  const g=new THREE.BufferGeometry(),N=pos.length/3,uv=new Float32Array(N*2);for(let i=0;i<N;i++){uv[i*2]=u;uv[i*2+1]=v}g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setAttribute('uv',new THREE.BufferAttribute(uv,2));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));return g}
 function tinted(g,t){const c=g.attributes.color;for(let i=0;i<c.count;i++)c.setXYZ(i,c.getX(i)*t[0],c.getY(i)*t[1],c.getZ(i)*t[2]);return g}
 const GRAST=()=>SEA==='herbst'?[2.1,1.02,.5]:SEA==='winter'?[2.6,1.5,1.3]:SEA==='fruehling'?[1.15,1.15,.85]:[1,1,.9];
 // Blütenkopf: n Blätter, l lang, w breit, up = wie stark sie sich aufstellen (0 flach, 1 Kelch)
 function kopf(n,l,w,up){const pos=[],nor=[];for(let i=0;i<n;i++){const a=i/n*6.283,c=Math.cos(a),q=Math.sin(a),P=(r,s,y)=>[c*r-q*s,y,q*r+c*s],o=P(l*.12,0,0),L=P(l*.62,-w,l*up*.55),R=P(l*.62,w,l*up*.55),T=P(l*(1-up*.25),0,l*up);
   for(const t of[[o,R,L],[L,R,T],[o,L,R],[L,T,R]])for(const p of t){pos.push(...p);nor.push(c*.25,.95,q*.25)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));return g}
 // Arten: [Höhe, Blätter, Länge, Breite, Aufstellung, Farbe, Mitte, Stück je Tuff]
 const ART={narzisse:[.4,6,.1,.036,.25,[1.15,.86,.03],[1.1,.4,.02],7],krokus:[.16,6,.11,.034,1.1,[.34,.12,.85],[1.1,.5,.03],9],gaense:[.16,9,.075,.017,.12,[1.05,1.03,1.02],[1.1,.7,.02],10],anemone:[.2,6,.085,.032,.3,[1.05,1,1.08],[.95,1,.4],9],
  mohn:[.46,4,.12,.085,.5,[1.05,.045,.015],[.02,.02,.02],6],margerite:[.44,10,.1,.02,.08,[1.08,1.06,1],[1.1,.62,.02],7],kornblume:[.42,8,.08,.024,.45,[.05,.13,.95],[.12,.03,.4],7],butter:[.3,5,.07,.04,.6,[1.15,.85,.015],[1,.7,.02],10],
  aster:[.32,10,.08,.017,.18,[.4,.2,.88],[1.1,.65,.03],9],zeitlose:[.16,6,.12,.032,.95,[.78,.2,.78],[1.1,.5,.05],7],christ:[.15,5,.1,.052,.35,[1.06,1.05,.98],[.85,1,.3],6]};
 const ARTEN={fruehling:['narzisse','krokus','anemone','gaense'],sommer:['mohn','margerite','kornblume','butter'],herbst:['aster','zeitlose','heide'],winter:['christ']};
 function tuff(art,sd){const B=new Bd(false),gt=GRAST();
  if(art==='farn'){seed(sd+1);const t=SEA==='herbst'?[4.4,.75,.5]:SEA==='winter'?[3,.6,1]:SEA==='fruehling'?[.85,1.15,.6]:[.6,.95,.55],n=SEA==='winter'?5:9,fl=SEA==='winter'?.35:1;
   for(let i=0;i<n;i++){const a=i/n*6.283+rnd()*.3,l=.62+rnd()*.25,c=Math.cos(a),q=Math.sin(a),pos=[],nor=[];for(let k=0;k<7;k++){const f=(k+.6)/7,r=f*l,y=(Math.sin(f*2.2)*.42)*fl+.03,w=(1-f)*.17+.03,d=l/7;for(const s of[-1,1]){const P=(rr,ss,yy)=>[c*rr-q*ss,yy,q*rr+c*ss],o=P(r-d*.45,0,y),m=P(r+d*.35,0,y+.012),t2=P(r+d*.55,s*w,y-.03);for(const p of s>0?[o,m,t2,o,t2,m]:[o,t2,m,o,m,t2]){pos.push(...p);nor.push(0,1,0)}}}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));B.g(g,C.wh,0,0,0,0,0,0,1,1,1,[t[0]*.1*(1+(i%3)*.2),t[1]*.23*(1+(i%3)*.2),t[2]*.05])}return B.geo()}
  if(art==='heide'){seed(sd+2);for(let i=0;i<11;i++){const a=rnd()*6.28,r=Math.sqrt(rnd())*.38,h=.16+rnd()*.14,x=Math.cos(a)*r,z=Math.sin(a)*r,le=(rnd()-.5)*.4;B.twig(.01,.014,h,C.wh,x,h*.5,z,le,0,le,3,[.22,.36,.14]);for(let k=0;k<3;k++)B.g(new THREE.OctahedronGeometry(.034-k*.006,0),C.wh,x-le*h*(.2+k*.3)*.5,h*(.55+k*.24),z+le*h*(.2+k*.3)*.5,0,k,0,1,1.5,1,[.62+rnd()*.12,.14,.55])}return B.geo()}
  const[h,n,l,w,up,t,m,c]=ART[art];seed(sd*3+art.length);for(let i=0;i<c;i++){const a=i*2.4+rnd(),r=Math.sqrt((i+.4)/c)*.46,x=Math.cos(a)*r,z=Math.sin(a)*r,hh=h*(.75+rnd()*.45),tl=(rnd()-.5)*.5,tr=(rnd()-.5)*.5+.12,k=.88+rnd()*.2,s=.9+rnd()*.3;
   B.twig(.012,.017,hh,C.wh,x,hh*.5,z,0,0,0,4,SEA==='winter'?[.2,.3,.1]:[.12,.34,.05]);B.g(kopf(n,l*s,w*s,up),C.wh,x,hh,z,tr,a,tl,1,1,1,t.map(v=>v*k));if(up<.9)B.g(new THREE.OctahedronGeometry(l*.24*s,0),C.wh,x,hh+l*up*.2+.012,z,tr,a,tl,1,.6,1,m)}
  const g=grasGeo(9,Math.max(.14,h*.62),.42,sd+5,true);B.list.push(tinted(g,gt));return B.geo()}
 // Fels: Kugel, von zufälligen Ebenen abgeschlagen. Oben heller, unten dunkler, mit etwas Moos
 function felsGeo(r,sd,moos){seed(sd*31+7);let g=new THREE.IcosahedronGeometry(1,1);if(g.index)g=g.toNonIndexed();const p=g.attributes.position,E=[];for(let k=0;k<9;k++){const a=rnd()*6.283,y=k===0?1:rnd()*1.3-.35,q=Math.sqrt(Math.max(0,1-Math.min(1,y*y)));E.push([Math.cos(a)*q,Math.min(1,y),Math.sin(a)*q,.62+rnd()*.24])}
  const sx=1+rnd()*.45,sz=.85+rnd()*.3,sy=.72+rnd()*.2;for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);for(const e of E){const d=x*e[0]+y*e[1]+z*e[2];if(d>e[3]){const f=d-e[3];x-=e[0]*f;y-=e[1]*f;z-=e[2]*f}}p.setXYZ(i,x*r*sx,y*r*sy,z*r*sz)}
  g.computeVertexNormals();const n=g.attributes.normal,N=p.count,uv=new Float32Array(N*2),col=new Float32Array(N*3),[u,v]=palUV(C.sn);const wm=.94+rnd()*.12;
  for(let t=0;t<N;t+=3){const ny=n.getY(t),my=(p.getY(t)+p.getY(t+1)+p.getY(t+2))/3/r,b=(.72+.34*(ny*.5+.5))*(.95+rnd()*.1),mo=moos&&ny>.25&&nz(p.getX(t)*3/r,sd,p.getZ(t)*3/r)>.05;
   for(let i=t;i<t+3;i++){const d=b*(.72+.28*sst(-.6,.3,p.getY(i)/r));uv[i*2]=u;uv[i*2+1]=v;if(mo){col[i*3]=d*.62;col[i*3+1]=d*.86;col[i*3+2]=d*.4}else{col[i*3]=d*wm*1.05;col[i*3+1]=d*1.02;col[i*3+2]=d*(1.96-wm)}}}
  g.setAttribute('uv',new THREE.BufferAttribute(uv,2));g.setAttribute('color',new THREE.BufferAttribute(col,3));return g}
 function steinGeo(v,gruppe){const L=[felsGeo(.36,v+1,true)];L[0].translate(0,.1,0);if(gruppe){const a=felsGeo(.2,v+11,false),b=felsGeo(.13,v+21,true);a.translate(.46,.05,.18);b.translate(-.34,.03,.36);L.push(a,b)}const g=mergeGeometries(L.map(mitAG));L.forEach(q=>q.dispose());return g}
 // kleine Grasbüschel in einen Builder (für Ränder an Gebäuden)
 function tufts(B,x0,x1,z0,z1,n,sd=1,hmin=.3,hmax=.7){seed(sd);const P=[];for(let i=0;i<n;i++)P.push([x0+rnd()*(x1-x0),z0+rnd()*(z1-z0),(hmin+rnd()*(hmax-hmin))*.8,rnd()]);const t=GRAST();
  P.forEach(([x,z,h,q],i)=>{const g=tinted(grasGeo(6,h,.09,sd*3+i,true),t.map(v=>v*(.92+q*.16)));g.translate(x,0,z);B.list.push(g)})}
 // Text-Atlas für Schilder (Wegweiser, Hofladen, Backhaus) – eine Textur, ein Material
 const SIGNS=['Wald','Zum Hof','Hofladen','Backhaus','Tafel','Hövelkamp','Bäckerei','Zur Linde','Rathaus','Schule','Geschlossen','Zum Dorf'];
 function signAtlas(){const c=document.createElement('canvas');c.width=1024;c.height=512;const g=c.getContext('2d');
  SIGNS.forEach((s,i)=>{const x=(i%4)*256,y=Math.floor(i/4)*128;
   if(s==='Tafel'){g.fillStyle='#8a5a32';g.fillRect(x,y,256,128);g.fillStyle='#2f3a34';g.fillRect(x+12,y+10,232,108);g.fillStyle='#f2efe6';g.textAlign='center';g.textBaseline='middle';
    g.font='700 30px Nunito, "Comic Sans MS", Arial, sans-serif';g.fillText('Heute frisch:',x+128,y+40);g.font='800 34px Nunito, Arial, sans-serif';g.fillStyle='#f5d36a';g.fillText('vom Hof!',x+128,y+84);return}
   const shop=i>=6&&i<=9,closed=s==='Geschlossen';g.fillStyle=closed?'#d8c9a8':shop?'#2f4a3a':'#efe2c4';g.fillRect(x,y,256,128);if(!shop){g.fillStyle='rgba(120,80,40,.18)';for(let k=0;k<5;k++)g.fillRect(x,y+14+k*24,256,3)}
   g.strokeStyle=shop?'#d9b45a':'#5a3a22';g.lineWidth=10;g.strokeRect(x+5,y+5,246,118);
   g.fillStyle=shop?'#f3e3b0':closed?'#8a2a22':'#3a2416';g.font='800 '+(s.length>9?42:s.length>7?50:60)+'px Nunito, "Arial Rounded MT Bold", Arial, sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(s,x+128,y+68)});
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t}
 const signUV=i=>[(i%4)*.25,1-(Math.floor(i/4)+1)*.25];
 // Schildfläche (Quad) mit UV in den Atlas, Normale +z, Mitte (x,y,z), Drehung ry
 function signQuad(list,i,w,h,x,y,z,ry,rx=0,ly=0,lz=0){const g=new THREE.PlaneGeometry(w,h),uv=g.attributes.uv,[u0,v0]=signUV(i);if(ly||lz)g.translate(0,ly,lz);
  for(let k=0;k<uv.count;k++)uv.setXY(k,u0+uv.getX(k)*.25,v0+uv.getY(k)*.25);g.applyMatrix4(_M.compose(_P.set(x,y,z),_Q.setFromEuler(new THREE.Euler(rx,ry,0,'YXZ')),_S.set(1,1,1)));list.push(g)}

 /* ---------- GELÄNDE & WASSER ----------
    Boden je Gebiet als Gitter mit feinen Spalten/Zeilen nur dort, wo Bachbett oder Teichmulde eingesenkt sind.
    Farben kommen aus einer 1024er-Maskentextur (Wege mit weichen Rändern, Erde, AO) + Rauschen im Shader. */
 const A={};          // Daten je Gebiet
 const MASKS={hof:168,wald:128,dorf:128},MS=a=>MASKS[a]||128;   // Kantenlänge der Bodenmaske je Gebiet in m
 const BR={N:0};      // Bach (abgetastet)
 function areaC(a){const b=LAYOUT.areas[a].bounds;return[(b[0]+b[1])/2,(b[2]+b[3])/2]}
 function setupBrook(){const b=LAYOUT.brook,P=b.pts,pts=[[P[0][0]-2,-186],[P[0][0]+1.2,-112],...P,[P[P.length-1][0]-1.2,112]];
  const cv=new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(p[0],0,p[1])),false,'centripetal');const L=cv.getLength(),N=Math.ceil(L/.5),sp=cv.getSpacedPoints(N);
  BR.N=N;BR.x=new Float32Array(N+1);BR.z=new Float32Array(N+1);BR.f=new Float32Array(N+1);BR.w=b.w;
  for(let i=0;i<=N;i++){BR.x[i]=sp[i].x;BR.z[i]=sp[i].z;BR.f[i]=i*L/N}
  // Stromschnellen (Gischt): Fließkoordinaten bei z ≈ −15 und z ≈ 18
  BR.rap=[-15,18].map(zz=>{let i=0;while(i<N&&BR.z[i]<zz)i++;return BR.f[i]})}
 const BQ={d:0,f:0,u:0,x:0,z:0};
 function brookQ(x,z){let lo=0,hi=BR.N;while(hi-lo>1){const m=(lo+hi)>>1;if(BR.z[m]<z)lo=m;else hi=m}
  let best=1e9;for(let i=Math.max(0,lo-16);i<Math.min(BR.N,lo+16);i++){const ax=BR.x[i],az=BR.z[i],bx=BR.x[i+1]-ax,bz=BR.z[i+1]-az,l2=bx*bx+bz*bz;
   const t=cl(((x-ax)*bx+(z-az)*bz)/l2,0,1),px=ax+bx*t,pz=az+bz*t,d=Math.hypot(x-px,z-pz);
   if(d<best){best=d;BQ.f=BR.f[i]+t*(BR.f[i+1]-BR.f[i]);BQ.u=Math.sign(bx*(z-az)-bz*(x-ax))*d;BQ.x=px;BQ.z=pz}}
  BQ.d=best;return best}
 function brookX(z){brookQ(-25,z);return BQ.x}
 function depth(area,x,z){if(area==='hof'){if(x>-8&&WILD3){let dp=0;for(const p of LAYOUT.ponds)if(p.area==='hof')dp=Math.max(dp,.7*(1-sst(p.r-.5,p.r+1,Math.hypot(x-p.x,z-p.z))));return dp}if(x<-50||x>-8)return 0;const d=brookQ(x,z),k=1-sst(BR.w/2-.2,BR.w/2+.8,d);
   let dp=.62*k*sst(2.7,4.5,Math.abs(z-LAYOUT.road.z));for(const p of LAYOUT.ponds)if(p.area==='hof'){const q=Math.hypot(x-p.x,z-p.z);dp=Math.max(dp,.7*(1-sst(p.r-.5,p.r+1,q)))}return dp}
  let dep=0;for(const p of LAYOUT.ponds)if(p.area===area){const d=Math.hypot(x-p.x,z-p.z);dep=Math.max(dep,.7*(1-sst(p.r-.5,p.r+1,d)))}return dep}
 function axis(a,b,fine,fs,mid,mr,ms,cs){const out=[a];let x=a;
  while(x<b-1e-6){let s=Math.abs(x-mid)<mr?ms:cs;for(const[f0,f1]of fine){if(x>=f0-1e-6&&x<f1-1e-6)s=fs;else if(f0>x&&f0<x+s)s=f0-x}x=Math.min(b,x+s);out.push(x)}return out}
 const WILD3=typeof location!=='undefined'&&/[?&]wildnis=3/.test(location.search),SEEN=[[21.5,20.5,3],[33.5,10,4.6],[-15,13,2.3],[13.4,29,2],[46,25,4],[2.6,8.6,1.5]];
 if(WILD3)for(const[x,z,r]of SEEN)LAYOUT.ponds.push({area:'hof',x,z,r});
 function buildGround(a){const[cx,cz]=areaC(a),D=A[a];let xs,zs;
  if(a==='hof'){xs=axis(cx-460,cx+460,WILD3?[[-48,56]]:[[-48,-35],[-34,-18]],.5,cx,70,3,14);zs=axis(cz-440,cz+440,WILD3?[[-30,36]]:[[-150,70]],WILD3?.6:1.6,cz,60,3,14)}
  else{const p=LAYOUT.ponds.find(p=>p.area===a)||{x:cx,z:cz,r:0};xs=axis(cx-460,cx+460,[[p.x-p.r-3,p.x+p.r+3]],.5,cx,50,3,14);zs=axis(cz-440,cz+440,[[p.z-p.r-3,p.z+p.r+3]],.5,cz,50,3,14)}
  const nx=xs.length,nzz=zs.length,pos=new Float32Array(nx*nzz*3),uv=new Float32Array(nx*nzz*2),M=MS(a),x0=cx-M/2,z0=cz-M/2;
  for(let j=0;j<nzz;j++)for(let i=0;i<nx;i++){const k=j*nx+i,x=xs[i],z=zs[j];pos[k*3]=x;pos[k*3+1]=hoehe(a,x,z)-depth(a,x,z);pos[k*3+2]=z;uv[k*2]=(x-x0)/M;uv[k*2+1]=1-(z-z0)/M}
  const idx=[];for(let j=0;j<nzz-1;j++)for(let i=0;i<nx-1;i++){const q=j*nx+i;idx.push(q,q+nx,q+1,q+1,q+nx,q+nx+1)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('uv',new THREE.BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
  const mask=drawMask(a,x0,z0);D.mask=mask;D.karte=karteTex(a);D.karte.jahr('sommer');const road=LAYOUT.road.area===a?LAYOUT.road:null;
  const m=new THREE.Mesh(g,groundMat(mask,road,a));m.receiveShadow=true;m.name='boden-'+a;D.grp.add(m);D.ground=m;
  // Erdwälle der Hecken: sanfte Hügel mit unruhigem Rand, gleiches Material wie der Boden
  if(D.walls){const P=[],U=[],I=[],K=17;for(const[ax,az,bx,bz,l]of D.walls){const n=Math.max(3,Math.round(l/.7)),dx=(bx-ax)/l,dz=(bz-az)/l,o=P.length/3;
    for(let i=0;i<=n;i++){const t=i/n,sx=ax+(bx-ax)*t,sz=az+(bz-az)*t,en=sst(0,1.5,Math.min(t,1-t)*l+.15);for(let k=0;k<K;k++){const u=k/(K-1)*2-1,no=nz(sx*.45+u*.9,2.2,sz*.45-u*.7),w=(2.35+nz(sx*.3,u>0?5:9,sz*.3)*.7)*(.55+.45*en),cu=Math.cos(u*Math.PI/2),h=(.42+no*.16*cu)*en*cu*cu,x=sx-dz*u*w,z=sz+dx*u*w;P.push(x,h-(k===0||k===K-1?.006:0),z);U.push((x-x0)/M,1-(z-z0)/M)}}
    for(let i=0;i<n;i++)for(let k=0;k<K-1;k++){const q=o+i*K+k;I.push(q,q+1,q+K,q+1,q+K+1,q+K)}}
   const w=new THREE.BufferGeometry();w.setAttribute('position',new THREE.Float32BufferAttribute(P,3));w.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));w.setIndex(I);w.computeVertexNormals();if(w.attributes.normal.getY(Math.floor(K/2))<0){for(let i=0;i<I.length;i+=3){const t=I[i];I[i]=I[i+1];I[i+1]=t}w.setIndex(I);w.computeVertexNormals()}
   {const N=w.attributes.normal;for(let i=0;i<N.count;i++){const e=Math.min(i%K,K-1-i%K),f=e===0?0:e===1?.35:e===2?.75:1;if(f<1){const x=N.getX(i)*f,z=N.getZ(i)*f,y=N.getY(i)*f+1-f,q=Math.hypot(x,y,z);N.setXYZ(i,x/q,y/q,z/q)}}}
   const wm=new THREE.Mesh(w,m.material);wm.receiveShadow=true;wm.name='wall-'+a;D.grp.add(wm)}}

 /* Maske zeichnen: additiv in getrennte Kanäle, weiche Ränder durch mehrere Striche abnehmender Breite */
 function drawMask(a,x0,z0){const MASK=MS(a),S=1024/MASK,c=document.createElement('canvas');c.width=c.height=1024;const g=c.getContext('2d');
  g.fillStyle='#000';g.fillRect(0,0,1024,1024);g.globalCompositeOperation='lighter';g.lineJoin='round';g.lineCap='round';
  const X=x=>(x-x0)*S,Z=z=>(z-z0)*S,col=(ch,al)=>ch==='r'?`rgba(255,0,0,${al})`:ch==='g'?`rgba(0,255,0,${al})`:`rgba(0,0,255,${al})`;
  const line=(pts,w,ch,soft=1,amt=1)=>{const n=6;for(let k=0;k<n;k++){g.strokeStyle=col(ch,amt/n);g.lineWidth=Math.max(1,(w+soft*2*(1-k/(n-1))-soft*.6)*S);
   g.beginPath();pts.forEach((p,i)=>i?g.lineTo(X(p[0]),Z(p[1])):g.moveTo(X(p[0]),Z(p[1])));g.stroke()}};
  const rect=(x,z,w,d,ch,soft=1,amt=1)=>{const n=5;for(let k=0;k<n;k++){const e=soft*(1-k/(n-1));g.fillStyle=col(ch,amt/n);
   const r=Math.min(w,d)*.25*S+e*S;g.beginPath();g.roundRect?g.roundRect(X(x-w/2-e),Z(z-d/2-e),(w+2*e)*S,(d+2*e)*S,r):g.rect(X(x-w/2-e),Z(z-d/2-e),(w+2*e)*S,(d+2*e)*S);g.fill()}};
  const circ=(x,z,r,ch,amt=1)=>{const gr=g.createRadialGradient(X(x),Z(z),0,X(x),Z(z),r*S);gr.addColorStop(0,col(ch,amt));gr.addColorStop(.55,col(ch,amt*.55));gr.addColorStop(1,col(ch,0));g.fillStyle=gr;g.fillRect(X(x-r),Z(z-r),2*r*S,2*r*S)};
  const D=A[a];
  // Wege (Pättkes) mit leicht unruhigem Rand
  for(const p of LAYOUT.paths)if(p.area===a){if(p.kind==='hofplatz'){line(p.pts,p.w+2.2,'g',1.6,.55);line(p.pts,p.w,'r',.9,.9)}else line(p.pts,p.w-.5,'r',.7,1);
   seed(p.pts.length*13+p.w*7);for(let i=0;i<p.pts.length-1;i++){const[ax,az]=p.pts[i],[bx,bz]=p.pts[i+1],L=Math.hypot(bx-ax,bz-az);
    for(let s=0;s<L;s+=1.1){const t=s/L,nx=-(bz-az)/L,nzz=(bx-ax)/L,sd=(rnd()<.5?-1:1)*(p.w/2-.1+rnd()*.3);circ(ax+(bx-ax)*t+nx*sd,az+(bz-az)*t+nzz*sd,.35+rnd()*.45,'r',.35)}}}
  for(const p of D.extraPaths)line(p.pts,p.w,'r',.7,p.amt||1);
  for(const r of D.dirt)rect(r.x,r.z,r.w,r.d,'g',r.soft??1,r.amt??.8);
  for(const r of D.dirtC)circ(r.x,r.z,r.r,'g',r.amt??.7);
  // Bachufer: nasse Erde
  if(a==='hof'){const pts=[];for(let i=0;i<=BR.N;i+=4)pts.push([BR.x[i],BR.z[i]]);line(pts,BR.w+1.8,'g',1.2,.8)}
  for(const p of LAYOUT.ponds)if(p.area===a)circ(p.x,p.z,p.r+2.6,'g',.9);
  // AO unter Gebäuden und Bäumen
  for(const r of D.aoR)rect(r.x,r.z,r.w,r.d,'b',r.soft??.9,r.amt??.7);
  for(const t of D.aoC)if(Math.abs(t.x-x0-MASK/2)<MASK/2&&Math.abs(t.z-z0-MASK/2)<MASK/2)circ(t.x,t.z,t.r,'b',t.amt??.55);
  // Grundbild behalten; die Spuren der Objekte (Erde, AO) kommen bei jeder Änderung neu darüber (composeMask)
  const out=document.createElement('canvas');out.width=out.height=1024;const og=out.getContext('2d');og.drawImage(c,0,0);
  D.maskBase=c;D.maskCv=out;D.maskX0=x0;D.maskZ0=z0;
  const t=new THREE.CanvasTexture(out);t.colorSpace=THREE.NoColorSpace;t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;t.anisotropy=4;return t}
 function composeMask(a){const D=A[a];if(!D||!D.maskCv)return;const S=1024/MS(a),g=D.maskCv.getContext('2d'),x0=D.maskX0,z0=D.maskZ0;
  g.globalCompositeOperation='copy';g.drawImage(D.maskBase,0,0);g.globalCompositeOperation='lighter';
  const X=x=>(x-x0)*S,Z=z=>(z-z0)*S,col=(ch,al)=>ch==='g'?`rgba(0,255,0,${al})`:`rgba(0,0,255,${al})`;
  const rect=(x,z,w,d,ch,soft=1,amt=1)=>{const n=5;for(let k=0;k<n;k++){const e=soft*(1-k/(n-1));g.fillStyle=col(ch,amt/n);
   const r=Math.min(w,d)*.25*S+e*S;g.beginPath();g.roundRect?g.roundRect(X(x-w/2-e),Z(z-d/2-e),(w+2*e)*S,(d+2*e)*S,r):g.rect(X(x-w/2-e),Z(z-d/2-e),(w+2*e)*S,(d+2*e)*S);g.fill()}};
  const circ=(x,z,r,ch,amt=1)=>{const gr=g.createRadialGradient(X(x),Z(z),0,X(x),Z(z),r*S);gr.addColorStop(0,col(ch,amt));gr.addColorStop(.55,col(ch,amt*.55));gr.addColorStop(1,col(ch,0));g.fillStyle=gr;g.fillRect(X(x-r),Z(z-r),2*r*S,2*r*S)};
  for(const id in REC){const R=REC[id];if(R.area!==a||!R.fx)continue;for(const r of R.fx.dirt)r.c?circ(r.x,r.z,r.r,'g',r.amt):rect(r.x,r.z,r.w,r.d,'g',r.soft??1,r.amt??.6);
   for(const r of R.fx.ao)r.c?circ(r.x,r.z,r.r,'b',r.amt):rect(r.x,r.z,r.w,r.d,'b',r.soft??.9,r.amt??.6)}
  g.globalCompositeOperation='source-over';D.mask.needsUpdate=true}

 /* Wasser-Geometrie: Band entlang des Bachs bzw. Scheibe für den Teich */
 function buildBrook(){const D=A.hof,hw=BR.w/2+.75,shore=BR.w/2+.54,N=BR.N,cols=7,pos=[],aw=[],as=[],idx=[];
  for(let i=0;i<=N;i+=2){const x=BR.x[i],z=BR.z[i],i2=Math.min(N,i+1),i1=Math.max(0,i-1),tx=BR.x[i2]-BR.x[i1],tz=BR.z[i2]-BR.z[i1],tl=Math.hypot(tx,tz),nx=-tz/tl,nzz=tx/tl;
   let rap=0;for(const fr of BR.rap)rap=Math.max(rap,Math.exp(-Math.pow((BR.f[i]-fr)/1.1,2)));
   for(let k=0;k<cols;k++){const u=(k/(cols-1)*2-1)*hw;pos.push(x+nx*u,-.1-rap*.04,z+nzz*u);aw.push(Math.abs(u)/shore,BR.f[i],u,rap);as.push(1+rap*.8)}}
  const NR=Math.floor(N/2);for(let i=0;i<NR;i++)for(let k=0;k<cols-1;k++){const q=i*cols+k;idx.push(q,q+1,q+cols,q+1,q+cols+1,q+cols)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('aW',new THREE.Float32BufferAttribute(aw,4));
  g.setAttribute('aS',new THREE.Float32BufferAttribute(as,1));g.setIndex(idx);const m=new THREE.Mesh(g,W.mats.water);m.name='bach';D.grp.add(m);
  // Steine an Ufer und Stromschnellen, Kopfweiden
  seed(41);for(let i=0;i<N;i+=3){const z=BR.z[i];if(Math.abs(z)>60||Math.abs(z-LAYOUT.road.z)<4)continue;
   if(rnd()<.55){const s=rnd()<.5?-1:1;brookQ(BR.x[i],z);D.stones.push({x:BR.x[i]+s*(BR.w/2+.35+rnd()*.5),y:-.1,z:z+rnd()*.4,s:.6+rnd()*.9,snow:1})}}
  for(const fr of BR.rap){let i=0;while(i<N&&BR.f[i]<fr)i++;for(let k=-3;k<=3;k++){const u=(k/3)*(BR.w/2+.3);if(Math.abs(k)===0)continue;
   D.stones.push({x:BR.x[i]+u,y:-.14,z:BR.z[i]+(rnd()-.5)*.8,s:.8+rnd()*.7,snow:1})}D.mist.push({x:BR.x[i],y:-.05,z:BR.z[i]+.6})}}
 function buildPond(p){const D=A[p.area],R=p.r+.85,shore=p.r+.6,g=new THREE.CircleGeometry(R,40);g.rotateX(-Math.PI/2);
  const pa=g.attributes.position,aw=new Float32Array(pa.count*4),as=new Float32Array(pa.count);
  for(let i=0;i<pa.count;i++){const x=pa.getX(i),z=pa.getZ(i);aw[i*4]=Math.hypot(x,z)/shore;aw[i*4+1]=z;aw[i*4+2]=x;as[i]=0}
  g.setAttribute('aW',new THREE.BufferAttribute(aw,4));g.setAttribute('aS',new THREE.BufferAttribute(as,1));g.deleteAttribute('uv');
  const m=new THREE.Mesh(g,W.mats.water);m.position.set(p.x,-.12,p.z);m.name='teich';D.grp.add(m);
  seed(p.x);for(let i=0;i<16;i++){const a=i/16*6.283+rnd()*.3,r=p.r+.35+rnd()*.5;D.stones.push({x:p.x+Math.cos(a)*r,y:-.12,z:p.z+Math.sin(a)*r,s:.5+rnd()*.9,snow:1})}
  // Schilf und Seerosen
  const B=D.plant;for(let i=0;i<5;i++){const a=.6+i*.32,r=p.r-.1;for(let k=0;k<7;k++){const x=p.x+Math.cos(a)*r+(rnd()-.5)*.9,z=p.z+Math.sin(a)*r+(rnd()-.5)*.9;
   B.cylC(.025,.035,1.3+rnd()*.6,C.gr,x,.25,z,(rnd()-.5)*.25,0,(rnd()-.5)*.25,4,TI.olive);if(k%3===0)B.cylC(.06,.06,.3,C.wd2,x,.95+rnd()*.3,z,0,0,0,6,.9)}}
  for(let i=0;i<5;i++){const a=3.6+i*.5,r=p.r*.55+rnd();B.cylC(.42,.42,.03,C.lf,p.x+Math.cos(a)*r,-.1,p.z+Math.sin(a)*r,0,0,0,9,1.1);if(i%2)B.orb(.1,C.wh,p.x+Math.cos(a)*r+.1,-.03,p.z+Math.sin(a)*r,1,.6,1,TI.pink,6)}}

 /* ---------- GEBÄUDE (Zustände Ruine / Bau / fertig) ----------
    Alle Objekte werden lokal gebaut (Ursprung = Objektmitte, Vorderseite +z) in einen Bau-Kontext X:
    X.B Welt-Material, X.T Gehölz, X.K Obstkronen, X.P Stauden, X.signs Schilder und X.fx Nebenwirkungen in lokalen Koordinaten
    (Lampen, Lichtflecken, Rauch, Sperrflächen, Boden-Erde/AO, Obst, Gehege-Infos …). Das Objektsystem setzt sie an Ort und Drehung. */
 const LOC=(o,lx,lz)=>{const c=Math.cos(o.rot||0),s=Math.sin(o.rot||0);return[o.x+lx*c+lz*s,o.z-lx*s+lz*c]};
 function blockR(D,x,z,w,d,m=0){D.blk.push({t:0,x0:x-w/2-m,x1:x+w/2+m,z0:z-d/2-m,z1:z+d/2+m})}
 function blockC(D,x,z,r){D.blk.push({t:1,x,z,r})}
 function pool(D,x,z,r,k=1,y=.06){D.pools.push({x,y,z,r,k})}
 function newX(){return{B:new Bd(),T:null,K:null,P:null,signs:[],h:0,
  fx:{lamps:[],pools:[],smoke:[],blk:[],ao:[],dirt:[],slots:null,loaves:null,eggs:null,ember:null,steg:null,fruit:null,pen:null}}}
 const XT=X=>X.T||(X.T=new Bd()),XK=X=>X.K||(X.K=new Bd()),XP=X=>X.P||(X.P=new Bd());
 // handgemalte Gegenstände (MODELS, docs/models/farm): Name, Ort, Drehung, Größe, Neigung [vor/zurück, seitlich]
 const kram=(X,n,x,y,z,ry=0,s=1,nei)=>(X.fx.kram||(X.fx.kram=[])).push({n,x,y,z,ry,s,nei});
 const xR=(X,x,z,w,d,m=0)=>X.fx.blk.push({t:0,x,z,w:w+2*m,d:d+2*m}),xC=(X,x,z,r)=>X.fx.blk.push({t:1,x,z,r});
 const xPool=(X,x,z,r,k=1)=>X.fx.pools.push({x,z,r,k}),xAO=(X,x,z,w,d,amt=.7,soft=.9)=>X.fx.ao.push({x,z,w,d,amt,soft}),xDirt=(X,x,z,w,d,amt=.6,soft=1)=>X.fx.dirt.push({x,z,w,d,amt,soft});
 const OLD=[.8,.72,.68],ROOF_OLD=[.74,.66,.62];
 // Ruinen-Helfer: Dachlöcher/Moos, Wandlöcher, umgestürzte Bretter, Schutt, Brennnesseln
 // Dachloch (dunkel, unregelmäßig, mit Sparren) bzw. Moosfleck (p=C.lf) auf einer Dachseite
 function roofPatchZ(B,cx,by,cz,w,rise,side,u,dz,pw,pd,p,t){const half=w/2,ang=Math.atan2(rise,half),nx=side*Math.sin(ang),ny=Math.cos(ang),rz=side<0?ang:-ang,hole=p===C.dk;
  const at=(du,ddz,lift)=>{const uu=u+du/(Math.hypot(half,rise));return[cx+side*half*(1-uu)+nx*lift,by+rise*uu+.06+ny*lift,cz+dz+ddz]};
  const parts=hole?[[0,0,1,1,0],[.25*pw,.3*pd,.55,.6,.4],[-.3*pw,-.25*pd,.5,.55,-.5]]:[[0,0,1,1,.2],[.3*pw,-.25*pd,.6,.6,-.6],[-.25*pw,.3*pd,.55,.5,.9]];
  for(const[du,ddz,sw,sd,r]of parts){const[x,y,z]=at(du,ddz,hole?.24:.235);B.boxC(pw*sw,.05,pd*sd,p,x,y,z,0,r*.3,rz,hole?[.42,.34,.3]:t,.02)}
  if(hole)for(const k of[-.3,.3]){const[x,y,z]=at(0,k*pd,.27);B.boxC(pw*1.15,.09,.09,C.wd2,x,y,z,0,0,rz,[.8,.7,.62])}}
 function boards(B,x0,x1,z0,z1,n,sd,p=C.wd2,t=[.85,.78,.72]){seed(sd);for(let i=0;i<n;i++){const L=1.2+rnd()*1.4;B.boxC(L,.06,.22,p,x0+rnd()*(x1-x0),.05+i*.035,z0+rnd()*(z1-z0),0,rnd()*3.14,(rnd()-.5)*.15,t,.015)}}
 function rubble(B,x0,x1,z0,z1,n,sd,p=C.br,t=OLD){seed(sd);for(let i=0;i<n;i++){B.boxC(.36+rnd()*.2,.16,.2,p,x0+rnd()*(x1-x0),.08,z0+rnd()*(z1-z0),rnd()*.4,rnd()*3,rnd()*.4,t)}}
 function nettles(B,x0,x1,z0,z1,n,sd){seed(sd);for(let i=0;i<n;i++)B.blob(.32+rnd()*.25,C.lf,x0+rnd()*(x1-x0),.18,z0+rnd()*(z1-z0),1.1,.75,1,[.72,.86,.62],.3,i+sd,0);tufts(B,x0,x1,z0,z1,n*2,sd+1,.35,.9)}
 function winRuin(B,x,y,z,w=1,h=1.1){B.box(w+.22,h+.22,.12,C.wh,x,y-h/2-.11,z,0,[.72,.7,.64]);B.box(w,h,.1,C.dk,x,y-h/2,z+.04,0,.55);
  B.boxC(w+.35,.16,.06,C.wd2,x,y-h*.2,z+.14,0,0,.35,[.9,.8,.7],.02);B.boxC(w+.35,.16,.06,C.wd2,x,y-h*.6,z+.15,0,0,-.3,[.85,.78,.7],.02)}
 /* GERÜST AUS HOLZ: Rundhölzer mit Seil verbunden, Laufbretter, Leitern. Kleine Gebäude eine Etage, große zwei. Vorn bleibt die Mitte frei */
 const RH=[[1.12,1.2,1.35],[1,1.06,1.16],[1.18,1.25,1.4]],SEIL=[1.12,1.02,.74];
 const stamm=(B,x0,y0,z0,x1,y1,z1,r=.075,i=0)=>{const dx=x1-x0,dy=y1-y0,dz=z1-z0,L=Math.hypot(dx,dy,dz),g=new THREE.CylinderGeometry(r*.9,r,L,8),m=new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(dx/L,dy/L,dz/L)));g.applyMatrix4(m);B.g(g,C.wd,(x0+x1)/2,(y0+y1)/2,(z0+z1)/2,0,0,0,1,1,1,RH[((i%3)+3)%3])};
 const bund=(B,x,y,z,r=.115)=>{for(const k of[-.045,0,.045])B.cylC(r,r,.035,C.so,x,y+k,z,0,0,0,8,SEIL)};
 function leiter(B,x,y0,z0,y1,z1,b=.24){const n=Math.max(3,Math.round((y1-y0)/.34));for(const q of[-b,b])stamm(B,x+q,y0,z0,x+q,y1+.55,z1-(z0-z1)*.55/(y1-y0),.045,1);for(let i=1;i<=n;i++){const t=i/(n+.4);stamm(B,x-b-.06,y0+(y1-y0)*t,z0+(z1-z0)*t+.02,x+b+.06,y0+(y1-y0)*t,z0+(z1-z0)*t+.02,.03,i)}}
 function wimpelSeil(B,x0,z0,x1,z1,y=.72,n0=0){const L=Math.hypot(x1-x0,z1-z0),n=Math.max(3,Math.round(L/.42)),ry=-Math.atan2(z1-z0,x1-x0),D=[[C.rd,1],[C.wh,[1,.97,.88]],[C.gn,1.1]];let P=null;for(let i=0;i<=n;i++){const t=i/n,q=[x0+(x1-x0)*t,y-.16*Math.sin(Math.PI*t),z0+(z1-z0)*t];if(P)stamm(B,...P,...q,.014,0);P=q;if(i&&i<n){const f=D[(i+n0)%3];B.g(new THREE.ConeGeometry(.12,.24,3),f[0],q[0],q[1]-.13,q[2],Math.PI,ry,0,1,1,.12,f[1])}}}
 const pflock=(B,x,z,h=.85)=>{B.cylC(.05,.065,h,C.wd,x,h/2,z,0,0,(x>0?-1:1)*.04,7,RH[1]);bund(B,x,h-.14,z,.075)};
 function baustoff(B,x,z,s=1,k=1){// Bretterstapel mit Säge auf dem Bock, Ziegel, Mörtelkübel
  for(let i=0;i<5;i++)B.box(1.7,.08,.24,C.wd,x+s*1.35+(i%2)*.06,i*.085,z-.05,.05*(i%3-1),[1.15-.05*(i%2),1,.82],.01);B.box(1.7,.08,.24,C.wd,x+s*1.4,0,z-.32,.04,[1.05,.95,.78],.01);
  if(k){for(const q of[-.32,.32])for(const a of[-1,1])B.boxC(.07,.78,.07,C.wd2,x+s*1.35+q,.34,z+.85+a*.14,a*-.42,0,0,1.15,.01);stamm(B,x+s*1.35-.75,.7,z+.85,x+s*1.35+.7,.7,z+.85,.085,2);B.boxC(.5,.13,.015,C.sl,x+s*1.35+.12,.84,z+.85,0,Math.PI/2-.2,.12,1.2);B.boxC(.05,.17,.13,C.wd2,x+s*1.35+.07,.9,z+1.1,.1,0,0,1.1,.02)}}
 function ziegelKuebel(B,x,z,s=-1){for(let i=0;i<8;i++)B.boxC(.4,.18,.19,C.br,x+s*.5+(i%3)*.42*s,.09+(i/3|0)*.19,z,0,(i%2)*.06,0,1-.06*(i%3),.02);
  B.cyl(.32,.27,.42,C.wd,x+s*.7,0,z+.62,11,[1.05,.9,.75]);for(const y of[.1,.32])B.cyl(.325,.31,.04,C.dk,x+s*.7,y,z+.62,11,.8);B.cyl(.28,.28,.03,C.so,x+s*.7,.37,z+.62,11,[1.1,1.05,.95]);B.cylC(.025,.025,.95,C.wd,x+s*.62,.72,z+.62,.22,0,.3*s,6,[1.1,.95,.75])}
 /* MASSGERÜST: Das Gebäude wird in kleine Würfel (12 cm) zerlegt. Laufbretter, Pfosten und Leitern kommen nur dorthin, wo wirklich Luft ist */
 function vermessen(gs,F,c=.12){const X=F.x1-F.x0,Z=F.z1-F.z0,nx=Math.ceil(X/c),nz=Math.ceil(Z/c),ny=Math.ceil(12/c),A8=new Uint8Array(nx*ny*nz),T=new Float32Array(nx*nz),set=(x,y,z)=>{const i=Math.floor((x-F.x0)/c),k=Math.floor((z-F.z0)/c),j=Math.floor(y/c);if(i<0||k<0||j<0||i>=nx||k>=nz||j>=ny)return;A8[i+nx*(k+nz*j)]=1;if(y>T[i+nx*k])T[i+nx*k]=y};
  for(const g of gs){const p=g.attributes.position,ix=g.index,n=(ix?ix.count:p.count)/3|0,q=i=>ix?ix.getX(i):i;for(let t=0;t<n;t++){const a=q(t*3),b=q(t*3+1),d=q(t*3+2),ax=p.getX(a),ay=p.getY(a),az=p.getZ(a),ux=p.getX(b)-ax,uy=p.getY(b)-ay,uz=p.getZ(b)-az,vx=p.getX(d)-ax,vy=p.getY(d)-ay,vz=p.getZ(d)-az,m=Math.max(1,Math.ceil(Math.hypot(ux,uy,uz)/c*1.3)),o=Math.max(1,Math.ceil(Math.hypot(vx,vy,vz)/c*1.3));
    for(let e=0;e<=m;e++)for(let f=0;f<=o;f++){const s=e/m,r=f/o;if(s+r>1.0001)continue;set(ax+ux*s+vx*r,ay+uy*s+vy*r,az+uz*s+vz*r)}}}
  const V={A8,T,c,nx,ny,nz,F,plus(W){for(let i=0;i<A8.length;i++)A8[i]|=W.A8[i];for(let i=0;i<T.length;i++)if(W.T[i]>T[i])T[i]=W.T[i];return V},zahl(x0,x1,y0,y1,z0,z1){let n=0;const I=v=>Math.floor((v-F.x0)/c),K=v=>Math.floor((v-F.z0)/c);for(let j=Math.max(0,Math.floor(y0/c));j<=Math.min(ny-1,Math.floor(y1/c));j++)for(let k=Math.max(0,K(z0));k<=Math.min(nz-1,K(z1));k++)for(let i=Math.max(0,I(x0));i<=Math.min(nx-1,I(x1));i++)n+=A8[i+nx*(k+nz*j)];return n},
   top(x,z){const i=Math.floor((x-F.x0)/c),k=Math.floor((z-F.z0)/c);return i<0||k<0||i>=nx||k>=nz?0:T[i+nx*k]},
   mass(y0,y1){let a=99,b=-99,d=99,e=-99,h=0;for(let j=Math.floor(y0/c);j<Math.min(ny,y1/c);j++)for(let k=0;k<nz;k++)for(let i=0;i<nx;i++)if(A8[i+nx*(k+nz*j)]){a=Math.min(a,i);b=Math.max(b,i);d=Math.min(d,k);e=Math.max(e,k);h=j}return{x0:F.x0+a*c,x1:F.x0+(b+1)*c,z0:F.z0+d*c,z1:F.z0+(e+1)*c,h:(h+1)*c}}};return V}
 const frei=(V,x0,x1,y0,y1,z0,z1)=>V.zahl(Math.min(x0,x1),Math.max(x0,x1),y0,y1,Math.min(z0,z1),Math.max(z0,z1))===0;
 function massGeruest(B,V,o={}){seed(41);const E=V.mass(1.15,12),H=E.h,gross=H>4.9&&E.x1-E.x0>6,b=.52,mitte=[(E.x0+E.x1)/2,(E.z0+E.z1)/2];let leiterDa=false;
  // Seite: u läuft an der Wand entlang, a zeigt nach außen
  const S={vorn:{P:(u,a)=>[u,E.z1+a],u0:E.x0,u1:E.x1,qx:1,s:1},hinten:{P:(u,a)=>[u,E.z0-a],u0:E.x0,u1:E.x1,qx:1,s:-1},links:{P:(u,a)=>[E.x0-a,u],u0:E.z0,u1:E.z1,qx:0,s:-1},rechts:{P:(u,a)=>[E.x1+a,u],u0:E.z0,u1:E.z1,qx:0,s:1}};
  const kasten=(q,u0,u1,a0,a1,y0,y1)=>{const p=q.P(u0,a0),r=q.P(u1,a1);return frei(V,p[0],r[0],y0,y1,p[1],r[1])};
  // bester Platz für ein Laufbrett in der Nähe der Wunschhöhe: lang, frei und dicht an der Wand
  const suche=(q,ziel,um)=>{let best=null;for(const a of[.1,.3,.56,.74])for(let y=ziel-um;y<=ziel+um+.01;y+=.12){let st=null;const zu=(e)=>{if(st!==null&&e-st>=1.25){const L=e-st,w=L-Math.abs(y-ziel)*1.1-a*2.6;if(!best||w>best.w)best={w,u0:st+.06,u1:e-.06,a,y}}st=null};
     for(let u=q.u0-.1;u<q.u1+.1;u+=.12){if(kasten(q,u,u+.12,a-b,a,y-.2,y+.12)&&kasten(q,u,u+.12,a-.12,a,y+.1,y+.9)){if(st===null)st=u}else zu(u)}zu(q.u1+.1)}return best};
  const brett=(q,d)=>{const A=d.a-.02,L=d.u1-d.u0,m=(d.u0+d.u1)/2;for(const k of[0,1,2]){const c=q.P(m+(k-1)*.03,A-.1-k*.165),l=L+.1-k*.05;B.boxC(q.qx?l:.155,.055,q.qx?.155:l,C.wd,c[0],d.y,c[1],0,(rnd()-.5)*.01,0,[1.22-.05*k,1.2-.05*k,1.2],.012)}};
  const pfosten=(q,u,a,y)=>{const f=v=>kasten(q,v-.1,v+.1,a-.08,a+.12,.45,y);let v=u;if(!f(u))for(const k of[.2,-.2,.4,-.4,.6,-.6])if(f(u+k)){v=u+k;break}const p=q.P(v,a+.03),i=Math.round(v*3)+9;stamm(B,p[0],-.05,p[1],p[0],y,p[1],.075,i);B.blob(.15,C.sn,p[0]+.03,.03,p[1]+.03,1.2,.55,1.1,.85,.2,i);return v};
  const seite=(q,ebenen)=>{const D=ebenen.map(e=>{let d=suche(q,e[0],e[1]);if(d&&kasten(q,d.u0,d.u1,d.a-b-.55,d.a-b,d.y-.2,d.y+.8))d=null;   // steht zu weit weg vom Gebäude
    // vorn nur ein Stück: unten links, oben rechts, damit man das Gebäude sieht
    if(d&&q===S.vorn){const L=d.u1-d.u0,w=Math.max(1.5,L*.4);if(L>2.2){if(e===ebenen[0])d.u1=d.u0+w;else d.u0=d.u1-w}}return d}).filter(Boolean);if(!D.length)return;const A=Math.max(...D.map(d=>d.a)),us=[];
   for(const d of D){d.a=A===d.a?A:(kasten(q,d.u0,d.u1,A-b,A,d.y-.2,d.y+.12)?A:d.a);brett(q,d);const n=Math.max(1,Math.round((d.u1-d.u0)/2.7));for(let i=0;i<=n;i++)us.push([d.u0+.06+(d.u1-d.u0-.12)*i/n,d])}
   us.sort((x,y)=>x[0]-y[0]);const P=[];for(const[u,d]of us){const l=P[P.length-1];if(l&&u-l.u<.75){l.y=Math.max(l.y,d.y);l.a=Math.max(l.a,d.a);l.d.push(d)}else P.push({u,y:d.y,a:d.a,d:[d]})}
   for(const p of P){p.v=pfosten(q,p.u,p.a,p.y+1.02);const m=q.P(p.v,p.a+.03);for(const d of D)if(p.v>d.u0-.3&&p.v<d.u1+.3&&p.y>=d.y-.01){bund(B,m[0],d.y-.09,m[1],.1);bund(B,m[0],d.y+.8,m[1],.09);let in_=p.a-b-.1;const e=q.P(p.v,in_),f=q.P(p.v,p.a+.2);stamm(B,e[0],d.y-.09,e[1],f[0],d.y-.09,f[1],.045,1)}}
   for(const d of D){for(const[h,r]of[[-.09,.05],[.8,.042]]){const x=q.P(d.u0-.14,d.a+.1),y=q.P(d.u1+.14,d.a+.1);stamm(B,x[0],d.y+h,x[1],y[0],d.y+h,y[1],r,h>0?0:2)}
    const x=q.P(d.u0,d.a+.1),y=q.P(d.u1,d.a+.1);stamm(B,x[0],d.y+.42,x[1],y[0],d.y+.4,y[1],.018,0)}
   // Schräge im ersten Feld
   const d=D[0],w=Math.min(d.u1,d.u0+2.6);if(q!==S.vorn){const x=q.P(d.u0+.1,d.a+.13),y=q.P(w,d.a+.13);stamm(B,x[0],.12,x[1],y[0],d.y-.12,y[1],.04,1)}
   return D};
  const eb=gross?[[2.15,.5],[Math.min(4.3,H*.58),.7]]:[[Math.max(1.2,Math.min(2.2,H*.58)),.45]];
  const V1=seite(S.vorn,eb),R1=seite(S.rechts,eb),L1=seite(S.links,eb);if(gross)seite(S.hinten,eb);
  // Leitern vorn: dort, wo vor der Wand nichts steht
  if(V1){const lt=(d,y0,ends)=>{for(const u of ends){const a0=y0?d.a-.12:d.a+.72,a1=y0?d.a-.3:d.a+.12;if(y0||kasten(S.vorn,u-.32,u+.32,d.a,d.a+.85,.4,d.y+.4)){const p=S.vorn.P(u,a0),q=S.vorn.P(u,a1);leiter(B,p[0],y0,p[1],d.y+(y0?0:.02),q[1],y0?.17:.21);return true}}};const d=V1[0];lt(d,0,[d.u0+.5,d.u1-.5,d.u0+1.1,d.u1-1.1,mitte[0]]);
   // Seilzug am rechten Ende
   const e=V1[V1.length-1],u=e.u1-.06,p=S.vorn.P(u,e.a+.03),y=e.y+1.05;stamm(B,p[0],y-.12,p[1]-.25,p[0],y,p[1]+.62,.045,2);B.g(new THREE.TorusGeometry(.09,.028,6,12),C.dk,p[0],y-.16,p[1]+.5,0,Math.PI/2,0,1,1,1,.9);const h=e.y*.45;stamm(B,p[0],h+.36,p[1]+.5,p[0],y-.2,p[1]+.5,.012,0);B.cyl(.14,.11,.22,C.wd,p[0],h,p[1]+.5,10,[1.05,.9,.75]);B.cyl(.145,.14,.025,C.dk,p[0],h+.15,p[1]+.5,10,.8);for(const s of[-1,1])stamm(B,p[0]+s*.12,h+.2,p[1]+.5,p[0],h+.38,p[1]+.5,.01,0)}
  // Dachleiter liegt genau auf der Schräge
  if(H>2.6&&o.dach!==0){const tz=(x,z)=>V.top(x,z);let L=null;const pr=(f,lo,hi,ac)=>{for(const w of ac){let pk=lo,py=0;for(let u=lo;u<=hi;u+=.12){const t=f(u,w);if(t>py+.02){py=t;pk=u}}const e=hi-.22,ey=f(e,w),m=(pk+e)/2+.12,my=f(m,w),glatt=[-.3,.3].every(k=>Math.abs(f(m,w+k)-my)<.2)&&[.25,.5,.75].every(k=>{const u=e+(pk+.35-e)*k;return Math.abs(f(u,w)-(ey+(py-.2-ey)*k))<.3});if(py-ey>.7&&hi-pk>.8&&glatt)return{pk,py,e,ey,w}}};
   const dz=E.z1-E.z0,dx=E.x1-E.x0;L=pr((u,w)=>tz(w,u),E.z0,E.z1,[.72,.28,.6,.4].map(k=>E.x0+dx*k));const quer=!!L;if(!L)L=pr(tz,E.x0,E.x1,[.68,.5,.35].map(k=>E.z0+dz*k));
   if(L){const n=Math.hypot(L.e-L.pk,L.py-L.ey),nu=(L.py-L.ey)/n*.16,ny=(L.e-L.pk)/n*.16,a=[L.e+nu,L.ey+ny],q=[L.pk+.35+nu,L.py-.35*(L.py-L.ey)/(L.e-L.pk)+ny],pt=(t,s)=>{const u=a[0]+(q[0]-a[0])*t,y=a[1]+(q[1]-a[1])*t;return quer?[L.w+s,y,u]:[u,y,L.w+s]};for(const s of[-.22,.22])stamm(B,...pt(0,s),...pt(1,s),.042,1);const m=Math.round(n/.36);for(let i=1;i<m;i++)stamm(B,...pt(i/m,-.27),...pt(i/m,.27),.028,i)}}
  if(o.lager!==0)baustelle(B,V,E,gross,o)}
 /* ROHBAU: Vergleicht die jetzige mit der nächsten Stufe. Wo etwas Neues hinkommt, steht schon das frische Balkenwerk in der späteren Form */
 const balken=(B,a,b,q=.075,i=0)=>{const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],L=Math.hypot(dx,dy,dz);if(L<.05)return;const g=new THREE.BoxGeometry(q*2,L+q,q*2),m=new THREE.Matrix4(),y=new THREE.Vector3(dx/L,dy/L,dz/L),x=Math.abs(y.y)>.95?new THREE.Vector3(1,0,0):new THREE.Vector3(0,1,0).cross(y).normalize(),z=x.clone().cross(y).normalize();x.crossVectors(y,z).normalize();m.makeBasis(x,y,z);g.applyMatrix4(m);B.g(g,C.wd,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,0,0,0,1,1,1,[[1.34,1.3,1.3],[1.26,1.2,1.16],[1.4,1.36,1.38]][((i%3)+3)%3])};
 function rohbau(B,V0,V1){const{nx,nz,c,F}=V1,neu=new Uint8Array(nx*nz),seen=new Uint8Array(nx*nz),X=i=>F.x0+(i+.5)*c,Z=k=>F.z0+(k+.5)*c,G=[];
  for(let k=0;k<nz;k++)for(let i=0;i<nx;i++){const t=V1.T[i+nx*k];if(t>1.5&&t-V0.T[i+nx*k]>.55)neu[i+nx*k]=1}
  // schmale Ränder weg (Dachüberstände, Rinnen), dann zusammenhängende Stücke suchen
  const kern=(i,k)=>{for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const x=i+a,z=k+b;if(x<0||z<0||x>=nx||z>=nz||!neu[x+nx*z])return 0}return 1},K=new Uint8Array(nx*nz);for(let k=0;k<nz;k++)for(let i=0;i<nx;i++)K[i+nx*k]=kern(i,k);
  for(let k=0;k<nz;k++)for(let i=0;i<nx;i++){if(!K[i+nx*k]||seen[i+nx*k])continue;const st=[[i,k]],q={i0:i,i1:i,k0:k,k1:k,n:0,M:new Set()};seen[i+nx*k]=1;while(st.length){const[a,b]=st.pop();q.n++;q.M.add(a+nx*b);q.i0=Math.min(q.i0,a);q.i1=Math.max(q.i1,a);q.k0=Math.min(q.k0,b);q.k1=Math.max(q.k1,b);for(const[u,v]of[[1,0],[-1,0],[0,1],[0,-1]]){const x=a+u,z=b+v;if(x>=0&&z>=0&&x<nx&&z<nz&&K[x+nx*z]&&!seen[x+nx*z]){seen[x+nx*z]=1;st.push([x,z])}}}if(q.n*c*c>.9&&(q.i1-q.i0)*c>.7&&(q.k1-q.k0)*c>.5)G.push(q)}
  let pf=0;const hoch=[],E1=V1.mass(1.15,12),klein=E1.x1-E1.x0<5,dick=klein?.048:.07,eps=klein?.2:.34;
  // Gauben, Türmchen und kleine Giebel: ein sauberer kleiner Dachstuhl mit vier Pfosten, Rähm und Sparren statt gemessener Linien
  const klKasten=(q,boden)=>{const w=(q.i1-q.i0)*c,d=(q.k1-q.k0)*c;if(Math.min(w,d)>3.2||Math.max(w,d)>4.2)return false;const t=(i,k)=>V1.T[Math.max(0,Math.min(nx-1,i))+nx*Math.max(0,Math.min(nz-1,k))];let top=0,ti=0,tk=0;for(const m of q.M)if(V1.T[m]>top){top=V1.T[m];ti=m%nx;tk=m/nx|0}
   const x0=X(q.i0),x1=X(q.i1),z0=Z(q.k0),z1=Z(q.k1),mi=(q.i0+q.i1)>>1,mk=(q.k0+q.k1)>>1;let sx=0,sz=0;for(let i=q.i0;i<=q.i1;i++)sx+=top-t(i,tk);for(let k=q.k0;k<=q.k1;k++)sz+=top-t(ti,k);sx/=q.i1-q.i0+1;sz/=q.k1-q.k0+1;
   const spitz=sx>.18&&sz>.18&&Math.max(sx,sz)<2.2*Math.min(sx,sz),laengsZ=sx>=sz,rand=[];for(const m of q.M){const i=m%nx,k=m/nx|0;if(laengsZ?(i-q.i0<2||q.i1-i<2):(k-q.k0<2||q.k1-k<2))rand.push(V1.T[m])}rand.sort((a,b)=>a-b);
   const ho=top-.1,tr=Math.min(ho-.12,rand[rand.length>>1]-.1),e=dick*.9;let n=0;const P=[[x0,z0],[x1,z0],[x1,z1],[x0,z1]];if(!klein)for(const p of P){const sx=Math.sign((x0+x1)/2-p[0]),sz=Math.sign((z0+z1)/2-p[1]);if(V0.top(p[0],p[1])<1.2)for(let e=.12;e<.9;e+=.12)if(V0.top(p[0],p[1]+sz*e)>1.2){p[1]+=sz*(e+.12);break}else if(V0.top(p[0]+sx*e,p[1])>1.2){p[0]+=sx*(e+.12);break}}
   for(const[x,z]of P){const u=Math.max(V0.top(x,z),boden?boden(x,z)-.1:0);if(tr-u>.12)balken(B,[x,Math.max(-.05,u-.12),z],[x,tr,z],e,n++)}for(let i=0;i<4;i++)balken(B,[P[i][0],tr,P[i][1]],[P[(i+1)%4][0],tr,P[(i+1)%4][1]],e,i);
   if(ho-tr>.22){const xm=(x0+x1)/2,zm=(z0+z1)/2;if(spitz)for(const[x,z]of P)balken(B,[x,tr,z],[xm,ho,zm],e*.85,n++);else{const L=laengsZ?d:w,m=Math.max(1,Math.round(L/.85));for(let i=0;i<=m;i++){const f=i/m;if(laengsZ){const z=z0+d*f;balken(B,[x0,tr,z],[xm,ho,z],e*.85,i);balken(B,[x1,tr,z],[xm,ho,z],e*.85,i+1)}else{const x=x0+w*f;balken(B,[x,tr,z0],[x,ho,zm],e*.85,i);balken(B,[x,tr,z1],[x,ho,zm],e*.85,i+1)}}if(laengsZ)balken(B,[xm,ho,z0],[xm,ho,z1],e,1);else balken(B,[x0,ho,zm],[x1,ho,zm],e,1)}}
   if(!hoch[0]||ho>hoch[1])hoch.splice(0,3,(x0+x1)/2,ho,(z0+z1)/2);return true};
 // Großes Satteldach: aus dem mittleren Querschnitt des neuen Dachs entsteht ein richtiger Dachstuhl. Rähm auf der Wand, durchgehende Sparren, Kehlbalken, First; Gauben stehen als eigener kleiner Rahmen darauf
  // das ganze neue Dach, auch wo es nur knapp über dem alten liegt
  const ganz=q=>{const g={i0:q.i0,i1:q.i1,k0:q.k0,k1:q.k1,n:0,M:new Set(q.M)},st=[...q.M];while(st.length){const a=st.pop(),i=a%nx,k=a/nx|0;g.n++;g.i0=Math.min(g.i0,i);g.i1=Math.max(g.i1,i);g.k0=Math.min(g.k0,k);g.k1=Math.max(g.k1,k);if(i<1||k<1||i>nx-2||k>nz-2)continue;for(const b of[a+1,a-1,a+nx,a-nx])if(!g.M.has(b)&&V1.T[b]>1.6&&Math.abs(V1.T[b]-V1.T[a])<.3){g.M.add(b);st.push(b)}}return g};
  const kl=[];const dachstuhl=q=>{if(q.n*c*c<(klein?2.5:6))return false;let best=null;for(const lz of[false,true]){// lz: First läuft entlang z
     const u0=lz?q.i0:q.k0,u1=lz?q.i1:q.k1,v0=lz?q.k0:q.i0,v1=lz?q.k1:q.i1,pr=[];let gut=0,n=0;for(let u=u0;u<=u1;u++){const L=[];for(let v=v0;v<=v1;v++){const m=lz?u+nx*v:v+nx*u;if(q.M.has(m))L.push(V1.T[m])}if(L.length<(v1-v0)*.5)continue;L.sort((a,b)=>a-b);const h=L[L.length>>1];pr.push([u,h]);for(const t of L){n++;if(Math.abs(t-h)<.3)gut++}}
     if(pr.length>8&&(!best||gut/n>best.g))best={g:gut/n,lz,pr,v0,v1}}
   if(!best||best.g<.62)return false;const{lz,pr,v0,v1}=best,U=u=>lz?X(u):Z(u),Vv=v=>lz?Z(v):X(v),pt=(u,y,v)=>lz?[u,y,v]:[v,y,u];const top=Math.max(...pr.map(p=>p[1])),fi=pr.filter(p=>p[1]>top-.14),um=(U(fi[0][0])+U(fi[fi.length-1][0]))/2,A=[U(pr[0][0]),pr[0][1]-.12],E=[U(pr[pr.length-1][0]),pr[pr.length-1][1]-.12],yf=top-.16;if(yf-A[1]<.8||yf-E[1]<.8||um-A[0]<.7||E[0]-um<.7)return false;
   const va=Vv(v0)+.1,ve=Vv(v1)-.1,L=ve-va,n=Math.max(2,Math.round(L/(klein?.8:1.3))),VS=Array.from({length:n+1},(_,i)=>va+L*i/n),prof=u=>{const a=Math.max(0,Math.min(pr.length-1,Math.round((u-U(pr[0][0]))/c)));return pr[a][1]},alt=(u,v)=>{const p=pt(u,0,v);return V0.top(p[0],p[2])};
   // Knick im Dach (flacher Auslauf) mitnehmen, sonst eine gerade Schräge je Seite
   const seite=(R)=>{const m=[um,yf],l=pr.filter(p=>R[0]<um?U(p[0])<um-.3:U(p[0])>um+.3).map(p=>[U(p[0]),p[1]-.12]);let w=0,k=null;for(const p of l){const t=(p[0]-R[0])/(m[0]-R[0]),d=Math.abs(p[1]-(R[1]+(m[1]-R[1])*t));if(d>w){w=d;k=p}}return w>.36&&Math.abs(k[0]-R[0])>.5&&Math.abs(k[0]-m[0])>.5?[R,k,m]:[R,m]};
   // Gauben: was deutlich über der Dachfläche liegt
   const ga=[],D=new Set(),sd=new Set();for(const m of q.M){const i=m%nx,k=m/nx|0,u=lz?U(i):U(k);if(V1.T[m]-prof(u)>.28&&V1.T[m]-V0.T[m]>.3&&Math.abs(u-um)>.25)D.add(m)}
   for(const m of D){if(sd.has(m))continue;const st=[m],g={i0:nx,i1:0,k0:nz,k1:0,n:0,M:new Set()};sd.add(m);while(st.length){const a=st.pop(),i=a%nx,k=a/nx|0;g.n++;g.M.add(a);g.i0=Math.min(g.i0,i);g.i1=Math.max(g.i1,i);g.k0=Math.min(g.k0,k);g.k1=Math.max(g.k1,k);for(const b of[a+1,a-1,a+nx,a-nx])if(D.has(b)&&!sd.has(b)){sd.add(b);st.push(b)}}if(g.n*c*c>.7&&(g.i1-g.i0)*c>.6&&(g.k1-g.k0)*c>.6)ga.push({q:g,u0:lz?X(g.i0):Z(g.k0),u1:lz?X(g.i1):Z(g.k1),v0:lz?Z(g.k0):X(g.i0),v1:lz?Z(g.k1):X(g.i1)})}
   // überlappende Teile gehören zur selben Gaube: nur das größte bleibt
   ga.sort((a,b)=>b.q.n-a.q.n);for(let i=ga.length-1;i>0;i--)if(ga.slice(0,i).some(g=>ga[i].v0<g.v1+.9&&ga[i].v1>g.v0-.9&&ga[i].u0<g.u1+.6&&ga[i].u1>g.u0-.6)){const e=ga[i],g=ga.find(g=>g!==e&&e.v0<g.v1+.9&&e.v1>g.v0-.9);g.u0=Math.min(g.u0,e.u0);g.u1=Math.max(g.u1,e.u1);g.v0=Math.min(g.v0,e.v0);g.v1=Math.max(g.v1,e.v1);for(const k of['i0','k0'])g.q[k]=Math.min(g.q[k],e.q[k]);for(const k of['i1','k1'])g.q[k]=Math.max(g.q[k],e.q[k]);for(const m of e.q.M)g.q.M.add(m);ga.splice(i,1)}
   let nr=0;const strich=(a,b,w,min=.34)=>{let lu=0;for(let f=0;f<6;f++){const g=(f+.5)/6;lu+=a[1]+(b[1]-a[1])*g-V0.top(a[0]+(b[0]-a[0])*g,a[2]+(b[2]-a[2])*g)}if(lu/6>min){balken(B,a,b,w,nr++);return 1}return 0};
   for(const R of[A,E]){const S=seite(R),dir=Math.sign(um-R[0]),wand=R[0]+dir*(klein?.22:.5),hoehe=u=>{for(let i=1;i<S.length;i++)if((u-S[i-1][0])*dir>=-.001&&(S[i][0]-u)*dir>=-.001)return S[i-1][1]+(S[i][1]-S[i-1][1])*(u-S[i-1][0])/(S[i][0]-S[i-1][0]);return S[0][1]};
     for(const v of VS){const g=ga.find(g=>v>g.v0+.05&&v<g.v1-.05&&(g.u0+g.u1)/2*dir<um*dir);for(let i=1;i<S.length;i++){let a=S[i-1],b=S[i];if(g){const ob=dir>0?g.u1:g.u0;if((b[0]-ob)*dir<.35)continue;if((ob-a[0])*dir>0)a=[ob,hoehe(ob)]}strich(pt(a[0],a[1],v),pt(b[0],b[1],v),dick,.16)}}
     // Rähm, darunter Stiele bis auf die alte Wand oder den Boden
     const yr=hoehe(wand)-dick*2,luecke=ga.filter(g=>(g.u0+g.u1)/2*dir<um*dir&&(dir>0?g.u0:-g.u1)<(dir>0?wand+.3:-wand+.3)).sort((a,b)=>a.v0-b.v0);let v=va;for(const g of[...luecke,null]){const e=g?g.v0:ve;if(e-v>.3)strich(pt(wand,yr,v),pt(wand,yr,e),dick*1.1,.12);if(g)v=g.v1}
     const m=Math.max(1,Math.round(L/(klein?1.5:2.6)));for(let i=0;i<=m;i++){const v=va+L*i/m,p=pt(wand,yr,v);if(luecke.some(g=>v>g.v0+.1&&v<g.v1-.1))continue;const u=V0.top(p[0],p[2]);if(yr-u>.3)balken(B,[p[0],Math.max(-.05,u-.08),p[2]],p,dick*1.1,nr++)}
     // Mittelpfette
     if(Math.abs(um-R[0])>3){const um2=(wand+um)/2,y=hoehe(um2)-dick*2;let v=va;for(const g of[...ga.filter(g=>um2>g.u0-.1&&um2<g.u1+.1).sort((a,b)=>a.v0-b.v0),null]){const e=g?g.v0:ve;if(e-v>.3)strich(pt(um2,y,v),pt(um2,y,e),dick*.9);if(g)v=g.v1}}
     R.h=hoehe}
   strich(pt(um,yf,va),pt(um,yf,ve),dick*1.15);
   // Kehlbalken verbinden je zwei Sparren, an den Giebeln steht ein Firststiel
   const yk=yf-(yf-Math.max(A[1],E[1]))*.42,such=R=>{let l=R[0],h=um;for(let i=0;i<14;i++){const m=(l+h)/2;R.h(m)<yk?l=m:h=m}return l},ka=such(A),ke=such(E);VS.forEach((v,i)=>{strich(pt(ka,yk,v),pt(ke,yk,v),dick*.8,.2);if(i===0||i===n){const u=alt(um,v),un=u<.4?yk:u-.08;if(yf-un>.4)balken(B,pt(um,un,v),pt(um,yf,v),dick,nr++)}});
   if(!hoch[0]||yf>hoch[1])hoch.splice(0,3,...pt(um,yf,(va+ve)/2));for(const g of ga)if(!kl.some(e=>e.i0<g.q.i1+3&&e.i1>g.q.i0-3&&e.k0<g.q.k1+3&&e.k1>g.q.k0-3))klKasten(g.q,(x,z)=>prof(lz?x:z));return true};
  // kleine Stücke zuerst, damit das große Dach sie ausspart und nicht doppelt zeichnet
  G.sort((a,b)=>a.n-b.n);for(const q of G){if(klKasten(q)){kl.push(q);continue}if(q.n*c*c>(klein?2.5:6)&&dachstuhl(ganz(q))||dachstuhl(q))continue;const lin=(quer)=>{const a0=quer?q.k0:q.i0,a1=quer?q.k1:q.i1,L=(a1-a0)*c,n=Math.max(1,Math.round(L/1.5));
     for(let m=0;m<=n;m++){const a=Math.round(a0+(a1-a0)*m/n),P=[];const b0=quer?q.i0:q.k0,b1=quer?q.i1:q.k1;let lauf=[];
      const fertig=()=>{if(lauf.length*c>.5){// auf wenige gerade Balken vereinfachen
        const R=[];const dp=(u,v)=>{let w=0,mm=-1;for(let e=u+1;e<v;e++){const t=(e-u)/(v-u),d=Math.abs(lauf[e][1]-(lauf[u][1]+(lauf[v][1]-lauf[u][1])*t));if(d>w){w=d;mm=e}}if(w>eps&&v-u>3){dp(u,mm);dp(mm,v)}else R.push([lauf[u],lauf[v]])};dp(0,lauf.length-1);R.forEach(([u,v],e)=>{const hz=Math.hypot(u[0]-v[0],u[2]-v[2]);let luft=0,auf=0;for(let f=0;f<5;f++){const g=(f+.5)/5,o=V0.top(u[0]+(v[0]-u[0])*g,u[2]+(v[2]-u[2])*g);if(o>1.2)auf++;luft+=u[1]+(v[1]-u[1])*g-o}if(hz>(auf>2?.9:.2)&&luft/5>(auf>2?.68:.42)&&Math.abs(u[1]-v[1])<hz*1.9)balken(B,u,v,dick,m+e)});
        for(const e of[lauf[0],lauf[lauf.length-1]])P.push(e);if(lauf.length*c>3.2&&V0.top(lauf[lauf.length>>1][0],lauf[lauf.length>>1][2])>.4)P.push(lauf[lauf.length>>1])}lauf=[]};
      for(let b=b0;b<=b1;b++){const x=quer?b:a,z=quer?a:b;if(q.M.has(x+nx*z)){const y=V1.T[x+nx*z]-.12;lauf.push([X(x),y,Z(z)]);if(!hoch[0]||y>hoch[1])hoch.splice(0,3,X(x),y,Z(z))}else fertig()}fertig();
      if(quer)for(const p of P){// Pfosten bis zum Boden oder bis auf das, was schon steht
        const u=V0.top(p[0],p[2]);if(p[1]-u<(u>.4?1.1:.5)||pf>26)continue;balken(B,[p[0],Math.max(-.05,u-.05),p[2]],p,dick*1.1,pf++);if(p[1]-u>1.6&&m<n&&m%2===0){const w=Math.min(1.1,(a1-a0)*c/n*.8),yy=p[1]-.15;const x2=p[0],z2=p[2]+w;if(q.M.has(Math.round((x2-F.x0)/c-.5)+nx*Math.round((z2-F.z0)/c-.5)))balken(B,[p[0],yy-w,p[2]],[x2,yy,z2],.05,pf)}}}};lin(true);lin(false)}
  return{n:G.length,hoch:hoch.length?hoch:null}}
 // Richtkranz: grüner Kranz mit bunten Bändern auf einer Stange, weht über der höchsten Ausbaustufe
 function richtkranz(B,x,y,z,s=1){y+=.45*s;stamm(B,x,y-.4-.45*s,z,x,y+1.25*s,z,.045,1);const yy=y+.82*s;B.g(new THREE.TorusGeometry(.36*s,.1*s,7,16),C.lf,x,yy,z,Math.PI/2,0,0,1,1,1,[.72,.95,.7]);for(let i=0;i<8;i++){const a=i*Math.PI/4;B.orb(.06*s,[C.rd,C.st,C.wh][i%3],x+Math.cos(a)*.38*s,yy+.07*s,z+Math.sin(a)*.38*s,1,1,1,1.1,6);if(i%2===0)stamm(B,x+Math.cos(a)*.36*s,yy,z+Math.sin(a)*.36*s,x,y+1.2*s,z,.014,0);
   B.boxC(.075*s,.62*s,.015,[C.rd,C.wh,C.gn,C.st][i%4],x+Math.cos(a)*.38*s,yy-.38*s,z+Math.sin(a)*.38*s,.12*Math.sin(a),-a,.1*Math.cos(a),1.08,.005)}B.orb(.07*s,C.st,x,y+1.3*s,z,1,1,1,[1.15,.92,.38],8)}
 function holzVorrat(B,x,z,s=-1){// Rundhölzer mit Keil und Nageleimer
  for(let i=0;i<6;i++){const e=i<3?0:i<5?1:2,u=(i<3?i:i<5?i-2.5:1)*.25;B.cylC(.12,.12,1.3,C.wd,x+s*.75,.12+e*.21,z-.2+u,0,0,Math.PI/2,9,RH[i%3]);for(const q of[-1,1])B.cylC(.095,.095,.02,C.wd,x+s*.75+q*.65,.12+e*.21,z-.2+u,0,0,Math.PI/2,9,[1.42,1.38,1.4])}
  B.cyl(.17,.13,.26,C.sl,x+s*.35,0,z+.78,10,[.9,.95,1]);for(let i=0;i<4;i++)B.cylC(.012,.012,.2,C.dk,x+s*.35+(i-1.5)*.05,.3,z+.78+(i%2)*.06,.3*(i%2?1:-1),0,.2*(i-1.5),4,1.4)}
 /* GEHEGE: Beim Ausbau ändert sich oft mehr als das Haus. Hier wird das ganze Gehege verglichen: Wo etwas Neues hinkommt, entsteht eine kleine eigene Baustelle; wird der Zaun erneuert, sieht man auch das */
 const ZAUNNEU={huehner:[2,5],kuehe:[2,3,5],schweine:[2,5],trueffel:[3]};
 function kleinbau(B,x0,x1,z0,z1,h,fr,nr=0){const g=.16;x0-=g;x1+=g;z0-=g;z1+=g;for(const[a,b]of[[0,1],[1,0]]){const m=a?(z0+z1)/2:(x0+x1)/2,d=a?z1-z0:x1-x0;if(d<.95){if(a){z0=m-.475;z1=m+.475}else{x0=m-.475;x1=m+.475}}}
  const E=[[x0,z1],[x1,z1],[x1,z0],[x0,z0]],hoch=h>.9,ho=Math.min(h+.12,2.9),mx=(x0+x1)/2,mz=(z0+z1)/2;
  if(hoch){for(const[x,z]of E){stamm(B,x,-.1,z,x,ho+.18,z,.05,nr);bund(B,x,ho,z,.078);B.orb(.1,C.sl,x,.03,z,1,.6,1,1,7)}
   for(let i=0;i<4;i++){const a=E[i],b=E[(i+1)%4];stamm(B,a[0],ho,a[1],b[0],ho,b[1],.042,i);if(h>1.7&&i!==0)stamm(B,a[0],ho*.52,a[1],b[0],ho*.52,b[1],.034,i+1)}
   stamm(B,x0,.15,z0,x0,ho-.1,z1,.032,2);const lz=z1+.42;leiter(B,x0+.3,0,lz,Math.max(.8,ho-.25),z1+.05,.16);
   if(h>1.7)for(const k of[0,1])B.boxC(x1-x0+.2,.045,.15,C.wd,mx,ho+.05,z0+.1+k*.17,0,.01*k,0,[1.24,1.2,1.2],.01)}
  else{for(const[x,z]of E){stamm(B,x,-.06,z,x,.52,z,.042,nr);B.cylC(.046,.046,.07,C.rd,x,.5,z,0,0,0,7,1)}for(let i=0;i<4;i++){const a=E[i],b=E[(i+1)%4];stamm(B,a[0],.42,a[1],b[0],.42,b[1],.013,0)}
   B.blob(.3,C.so,mx,.03,mz,(x1-x0)*1.15,.18,(z1-z0)*1.15,[.86,.74,.62],.14,5,1);
   // Spaten steckt in der Erde
   stamm(B,mx+.12,.1,mz,mx+.26,.95,mz-.06,.026,1);B.boxC(.2,.26,.03,C.sl,mx+.1,.08,mz,0,0,-.16,[.8,.85,.92],.01);stamm(B,mx+.17,.95,mz-.06,mx+.35,.93,mz-.06,.022,1)}
  // Bretter liegen bereit, wenn davor Platz ist
  if(fr(mx,z1+.75))for(let i=0;i<3;i++)B.boxC(.95,.05,.13,C.wd,mx+.25-(i>1?.06:0),.05+(i>1?.055:0),z1+.62+(i%2)*.16,0,.06*(i-1),0,[1.24-.05*i,1.2-.05*i,1.18],.01)}
 function zaunbau(B,w,d,ziel){const hw=w/2,hd=d/2,S=[[-hw,hd,hw,hd,0,1],[hw,hd,hw,-hd,1,0],[-hw,-hd,-hw,hd,-1,0]];
  S.forEach(([ax,az,bx,bz,nx,nz],q)=>{const L=Math.hypot(bx-ax,bz-az),n=Math.max(2,Math.round(L/(q?2.7:2.3)));for(let i=0;i<=n;i++){const t=(i+(q?.5:.0))/n;if(t>1)continue;const x=ax+(bx-ax)*t,z=az+(bz-az)*t;
     // frischer Pfosten vor dem alten Zaun, nach außen abgestützt
     stamm(B,x+nx*.13,-.08,z+nz*.13,x+nx*.13,1.32,z+nz*.13,.062,i);stamm(B,x+nx*.62,.02,z+nz*.62,x+nx*.15,.92,z+nz*.15,.036,i+1);bund(B,x+nx*.13,.9,z+nz*.13,.09)}
    // einzelne neue Querlatten sind schon dran
    for(let i=0;i<n;i++){const t0=(i+(q?.5:0))/n,t1=t0+1/n;if(t1>1.01||(i+q)%3===2)continue;for(const y of(i+q)%3?[1.02]:[.6,1.02]){const x0=ax+(bx-ax)*t0+nx*.2,z0=az+(bz-az)*t0+nz*.2,x1=ax+(bx-ax)*t1+nx*.2,z1=az+(bz-az)*t1+nz*.2;balken(B,[x0,y,z0],[x1,y,z1],.04,i+q)}}});
  // Vorrat und Sägebock vor dem Zaun
  B.boxC(1.5,.09,.42,C.wd,-hw*.42,.05,hd+.95,0,.05,0,[1.24,1.2,1.2],.012);for(let i=0;i<4;i++)B.boxC(1.4,.07,.11,C.wd,-hw*.42+.02*i,.13,hd+.8+i*.12,0,.05,0,[[1.3,1.26,1.24],[1.18,1.12,1.08]][i%2],.012)}
 function gehegeBau(B,R,N,o,F,ziel){const[w,d]=dims0(o),f={x0:-w/2-.5,x1:w/2+.5,z0:-d/2-.5,z1:d/2+.5},gs=e=>['B','S'].map(k=>e.G[k]).filter(Boolean),a=vermessen(gs(R.e),f,.2),b=vermessen(gs(N),f,.2),{nx,ny,nz,c}=a,D=new Map(),jm=Math.min(ny-1,30),hs={x0:F.x0+.35,x1:F.x1-.35,z0:F.z0,z1:F.z1-.2};
  for(let k=1;k<nz-1;k++)for(let i=1;i<nx-1;i++){const x=f.x0+(i+.5)*c,z=f.z0+(k+.5)*c;if(x>hs.x0&&x<hs.x1&&z>hs.z0&&z<hs.z1)continue;let n=0,h=0;for(let j=0;j<jm;j++)if(b.A8[i+nx*(k+nz*j)]){let t=0;for(let e=-1;e<2&&!t;e++)for(let g=-1;g<2&&!t;g++)for(let l=j?-1:0;l<2&&!t;l++)t=a.A8[i+e+nx*(k+g+nz*(j+l))];if(!t){n++;h=(j+1)*c}}if(n)D.set(i+nx*k,h)}
  const seen=new Set(),hin=[],neu=[],fr=(x,z)=>Math.abs(x)<w/2-.5&&z<d/2-.6&&a.zahl(x-.4,x+.5,.2,1.2,z-.2,z+.2)===0;let nr=0;
  for(const m of D.keys()){if(seen.has(m))continue;const st=[m],q=[nx,0,nz,0,0,0];seen.add(m);while(st.length){const e=st.pop(),i=e%nx,k=e/nx|0;q[0]=Math.min(q[0],i);q[1]=Math.max(q[1],i);q[2]=Math.min(q[2],k);q[3]=Math.max(q[3],k);q[4]++;q[5]=Math.max(q[5],D.get(e));for(let u=-1;u<2;u++)for(let v=-1;v<2;v++){const g=e+u+nx*v;if(D.has(g)&&!seen.has(g)){seen.add(g);st.push(g)}}}
   const x0=f.x0+q[0]*c,x1=f.x0+(q[1]+1)*c,z0=f.z0+q[2]*c,z1=f.z0+(q[3]+1)*c,A=q[4]*c*c;if(A<.3||q[5]<=.45&&A<.6||x1-x0>4.5||z1-z0>4)continue;
   const g=.3,X0=Math.max(-w/2+g,x0),X1=Math.min(w/2-g,x1),Z0=Math.max(-d/2+g,z0),Z1=Math.min(d/2-g,z1);if(X1-X0<.2||Z1-Z0<.2)continue;neu.push({X0,X1,Z0,Z1,h:q[5],g:A*(q[5]>.9?3:1)})}
  // nur die größten Neuerungen, sonst wird es zu voll
  neu.sort((a,b)=>b.g-a.g);let fl=0;for(const e of neu.slice(0,4)){if(e.h<=.9&&++fl>2)continue;kleinbau(B,e.X0,e.X1,e.Z0,e.Z1,e.h,fr,nr++);hin.push([(e.X0+e.X1)/2,(e.Z0+e.Z1)/2,Math.max(e.X1-e.X0,e.Z1-e.Z0)/2+.3])}
  if((ZAUNNEU[o.type]||[]).includes(ziel))zaunbau(B,w,d,ziel);
  // Tiere laufen um die kleinen Baustellen herum
  R.hinBau=hin}
 // Material und Wimpelseil: steht nur, wo Platz ist
 function baustelle(B,V,E,gross,o={}){const z=E.z1+.55,plz=(x,w,d)=>frei(V,x-w/2,x+w/2,.3,1.3,z-d/2,z+d/2);if(plz(E.x1+1.3,1.9,.8))baustoff(B,E.x1+.1,E.z1+.35,1,gross);if(plz(E.x0-.9,1.4,.8))(o.holz?holzVorrat:ziegelKuebel)(B,E.x0-.2,E.z1+.2,-1);if((o.ziel||3)<3)return;
  const zz=E.z1+1.25,x0=E.x0-.3,x1=E.x1+.3;pflock(B,x0,zz);pflock(B,x1,zz);if(x1-x0>5.5){const m=(x0+x1)/2;pflock(B,m,zz);wimpelSeil(B,x0,zz,m,zz);wimpelSeil(B,m,zz,x1,zz,.72,1)}else wimpelSeil(B,x0,zz,x1,zz)}
 // B: Baustelle ohne Gerüst, nur Leitern an Wand und Dachkante
 // Neue Weide: abgesteckt mit Pflöcken und Wimpeln, Zaunpfähle und Hammer liegen bereit
 function absteckung(B,w,d){const hw=w/2+.12,hd=d/2+.12,K=[[-hw,hd],[hw,hd],[hw,-hd],[-hw,-hd]];K.forEach((a,i)=>{const b=K[(i+1)%4],L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(L/2.6));for(let k=0;k<n;k++){const p=t=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],u=p(k/n),v=p((k+1)/n);pflock(B,u[0],u[1],1);wimpelSeil(B,u[0],u[1],v[0],v[1],.86,k+i)}});
  B.sub(hw-1.3,0,hd-.8,.25,b=>{for(let i=0;i<7;i++){const r=i<4?0:1;stamm(b,-.85,.09+r*.16,(i%4-1.5)*.19+r*.1,.85,.09+r*.16,(i%4-1.5)*.19+r*.1,.09,i)}});
  B.cylC(.03,.03,1,C.wd,-hw+.8,.5,hd-.5,.1,0,.2,6,[1.1,.95,.75]);B.boxC(.38,.2,.2,C.sl,-hw+.7,1,hd-.45,.1,0,.2,.9,.03)}
 // Kleines wie Bänke, Zäune, Deko: vier Rundhölzer mit Seil
 function rahmen(B,w,d,h){const hw=w/2+.2,hd=d/2+.2;[[-hw,hd],[hw,hd],[hw,-hd],[-hw,-hd]].forEach(([x,z],i,K)=>{stamm(B,x,-.05,z,x,h+.22,z,.065,i);bund(B,x,h,z,.09);const n=K[(i+1)%4];stamm(B,x,h,z,n[0],h,n[1],.045,i+1)});stamm(B,-hw,.1,-hd-.06,hw,h-.05,-hd-.06,.04,1);if(h>1.6){for(const k of[-1,0,1])B.boxC(2*hw+.2,.05,.17,C.wd,0,h*.5+.08,hd-.25+k*.18,0,0,0,[1.16,1.02,.84],.01);stamm(B,-hw-.1,h*.5,hd,hw+.1,h*.5,hd,.045,2);leiter(B,-hw+.35,0,hd+.5,h*.5+.05,hd+.06,.17)}wimpelSeil(B,-hw,hd+.09,hw,hd+.09,.6)}
 // Am Bach: Stützpfähle beidseits, Floß mit Werkzeug. L entlang x, Mitte cx, halbe Breite b
 function bauWasser(B,x0,x1,b,fl){for(const x of[x0+.35,x1-.35]){for(const q of[-1,1]){stamm(B,x,-1.1,q*(b+.28),x,1.15,q*(b+.24),.09,q+1);bund(B,x,.02,q*(b+.26));bund(B,x,.95,q*(b+.25))}stamm(B,x,.95,-b-.5,x,.95,b+.5,.06,1)}for(const q of[-1,1]){stamm(B,x0,.02,q*(b+.38),x1,.02,q*(b+.38),.06,2);stamm(B,x0+.35,-.4,q*(b+.36),x1-.35,.9,q*(b+.36),.045,0)}
  B.sub(fl[0],fl[1],fl[2],.18,c=>{for(let i=0;i<7;i++)stamm(c,-.95-(i%2)*.08,0,(i-3)*.2,.95+(i%3)*.05,0,(i-3)*.2,.1,i);for(const q of[-.6,.6]){stamm(c,q,.11,-.72,q,.11,.72,.045,1)}for(let i=0;i<3;i++)c.box(1.2,.06,.2,C.wd,.1,.14+i*.065,.25,.06*i,[1.15,1.02,.84]);c.cyl(.17,.13,.25,C.wd,-.55,.12,-.25,10,[1.05,.9,.75]);c.cylC(.022,.022,.7,C.wd,.3,.2,-.3,0,.5,Math.PI/2,6,[1.1,.95,.75]);c.boxC(.12,.12,.26,C.sl,.6,.22,-.46,0,.5,0,.9,.02)})}

 // KOTTEN: Fachwerk, roter Klinker, dunkle Balken, weiße Sprossenfenster, grünes rundes Deelentor, Ziegeldach, Pferdeköpfe
 function bHaus(X,R,L=3){if(R)return hausRuine(X);if(L<3)return hausKlein(X,L);const B=X.B,w=10,d=8,H=3.6,fz=d/2,bm=C.dk,bt=R?[.75,.72,.7]:[.9,.85,.82],wt=R?OLD:[1.06,.99,.92];
  B.box(w+.3,.36,d+.3,C.sn,0,0,0,0,.72,.06);B.box(w,H,d,C.br,0,.3,0,0,wt,.03);gableZ(B,0,H+.3,0,w,d,4.1,C.br,R?OLD:.97,C.rf,R?ROOF_OLD:L===1?[.86,.8,.76]:1,.62,{barge:R?null:L===1?C.wd2:C.wh,old:R||L===1});
  const post=(x,y0,y1)=>B.box(.24,y1-y0,.14,bm,x,y0,fz+.02,0,bt),rail=(x0,x1,y)=>B.box(x1-x0,.2,.14,bm,(x0+x1)/2,y,fz+.02,0,bt);
  const brace=(xa,ya,xb,yb)=>{const L=Math.hypot(xb-xa,yb-ya);B.boxC(L,.18,.13,bm,(xa+xb)/2,(ya+yb)/2,fz+.02,0,0,Math.atan2(yb-ya,xb-xa),bt)};
  for(const x of[-4.88,-2.35,2.35,4.88])post(x,.36,H+.3);rail(-5,-1.9,.36);rail(1.9,5,.36);rail(-5,5,H+.12);rail(-5,-2.35,2.55);rail(2.35,5,2.55);
  brace(-4.88,2.6,-3.7,H+.15);brace(4.88,2.6,3.7,H+.15);
  const gy=H+.3;rail(-2.7,2.7,gy+1.6);for(const x of[-2.3,2.3])post(x,gy,gy+1.6);post(0,gy+1.6,gy+3.7);brace(-2.3,gy+.1,-3.55,gy+.72);brace(2.3,gy+.1,3.55,gy+.72);brace(0,gy+1.7,-1.25,gy+3.05);brace(0,gy+1.7,1.25,gy+3.05);
  const door=(wd,ht,rx,ry)=>{const s=new THREE.Shape();s.moveTo(-wd/2,0);s.lineTo(wd/2,0);s.lineTo(wd/2,ht);s.absellipse(0,ht,rx,ry,0,Math.PI,false);s.lineTo(-wd/2,0);return s};
  B.g(new THREE.ExtrudeGeometry(door(3.7,2.35,1.85,1.05),{depth:.16,bevelEnabled:false,curveSegments:14}),C.wh,0,.34,fz-.06,0,0,0,1,1,1,R?[.75,.72,.66]:1);
  B.g(new THREE.ExtrudeGeometry(door(3.2,2.3,1.6,.85),{depth:.16,bevelEnabled:false,curveSegments:14}),C.gn,0,.34,fz+.02,0,0,0,1,1,1,R?[.7,.68,.6]:1);
  for(let i=0;i<8;i++){const x=-1.4+i*.4;B.box(.04,2.3,.04,C.gn,x,.36,fz+.19,0,.7)}B.box(.08,3.1,.06,C.gn,0,.34,fz+.2,0,.6);
  if(!R){for(const s of[-1,1]){B.boxC(1.55,.16,.06,C.wh,s*.8,1.35,fz+.22,0,0,s*.75,.95);B.box(1.5,.14,.06,C.wh,s*.8,.6,fz+.22,0,.95);B.box(1.5,.14,.06,C.wh,s*.8,2.1,fz+.22,0,.95)}
   B.orb(.06,C.dk,.28,1.3,fz+.25);B.box(3.9,.3,.2,C.wd,0,3.5,fz+.06,0,1.05,.03);for(let i=0;i<6;i++)B.box(.3,.06,.22,C.wd2,-1.25+i*.5,3.6,fz+.07,0,.9)}
  else{B.boxC(3.4,.28,.08,C.wd2,0,1.7,fz+.26,0,0,.16,[.9,.8,.7],.02);B.boxC(3.4,.28,.08,C.wd2,0,.95,fz+.27,0,0,-.12,[.85,.78,.7],.02);B.box(.9,.9,.06,C.dk,.9,.36,fz+.21,0,.5);
   B.boxC(3.9,.3,.2,C.wd,.25,3.35,fz+.1,0,0,-.08,[.8,.72,.65],.03)}
  B.box(3.9,.16,.8,C.sn,0,0,fz+.35,0,.8,.04);
  if(!R){for(const x of[-3.62,3.62])win(B,x,2.1,fz+.03,1.1,1.25,{shut:L>=2,box:L>=2});for(const x of[-1.35,1.35])win(B,x,gy+1.3,fz+.03,.72,.85,{box:L>=3})}
  else{for(const x of[-3.62,3.62])winRuin(B,x,2.1,fz+.03,1.1,1.25);for(const x of[-1.35,1.35])winRuin(B,x,gy+1.3,fz+.03,.72,.85);
   B.boxC(.55,1.3,.06,C.gn,-4.55,1.45,fz+.12,0,.25,.35,[.65,.6,.55],.02);B.box(1.3,.9,.08,C.dk,-1.6,1.1,fz+.03,0,.45);B.box(.8,.6,.08,C.dk,2.9,.6,fz+.03,0,.45)}
  B.cylC(.22,.22,.12,C.dk,0,gy+2.6,fz+.04,Math.PI/2,0,0,12,1);
  for(let z=-3.9;z<=3.91;z+=2.6)B.box(.14,H,.24,bm,w/2+.02,.3,z,0,bt);B.box(.14,.2,d,bm,w/2+.02,H+.12,0,0,bt);B.box(.14,.2,d,bm,w/2+.02,2.55,0,0,bt);
  for(const z of[-1.3,1.3])B.sub(w/2+.03,0,z,Math.PI/2,b=>R?winRuin(b,0,2.1,0,1,1.15):win(b,0,2.1,0,1,1.15,{shut:L>=2}));
  const ang=Math.atan2(4.1,w/2),Y=H+.3+4.1+.3,ta=Math.tan(ang);if(!R){B.box(.16,.62,.16,C.wh,0,Y-.2,fz+.6,0,TI.cream,.04);B.orb(.13,C.wh,0,Y+.5,fz+.6,1,1,1,TI.cream,8)}else for(const s of[1]){B.boxC(1.05,.2,.08,C.wh,-s*.42,Y+.42*ta+.05,fz+.66,0,0,-s*ang,1);B.boxC(.42,.2,.08,C.wh,-s*.98,Y+.95*ta+.18,fz+.66,0,0,s*.35,1);B.g(new THREE.ConeGeometry(.07,.2,4),C.wh,-s*.86,Y+.95*ta+.38,fz+.66,0,0,s*.3,1,1,.6,1)}
  const kz=L>=5?-2.9:-1,ky=L===1?8.1:8.8;if(!R){B.box(.8,ky-5.5,.8,C.br,1.9,5.5,kz,0,.92,.03);B.box(1,.18,1,L>=2?C.dk:C.br,1.9,ky,kz,0,.8);B.box(.5,.25,.5,C.dk,1.9,ky+.18,kz,0,.6);
   lantern(B,2.15,2.45,fz+.32);B.box(.12,.12,.4,C.dk,2.15,2.98,fz+.18);
   if(L>=2)for(const x of[-2.2,2.2]){B.cyl(.28,.22,.5,C.rd,x,0,fz+.75,10,[.8,.55,.45]);B.blob(.38,C.lf,x,.78,fz+.75,1,.85,1,SEA==='herbst'?[1.7,.8,.45]:LAUB(),.18,x)}
   B.cylC(.03,.03,1.4,C.wd,4.4,.7,fz+.25,0,0,.25,5);B.cone(.16,.4,C.st,4.57,0,fz+.25,6,.85);
   B.cyl(.32,.28,.45,C.wd,-5.05,0,fz+1.55,10,.9);for(let i=0;i<4;i++)B.cylC(.07,.07,.5,C.wd2,-5.15+i*.08,.55,fz+1.55,0,0,Math.PI/2+.2*i,6);
   if(L>=3)cozyHaus(B,fz,H,gy);if(L>=4)hausAnbau(X,w,fz,H,bt,L);if(L>=5)hausGross(X,w,fz,H,gy,bt);
   tufts(B,-5.2,5.2,fz+.4,fz+1.2,12,7);tufts(B,w/2+.2,w/2+.8,-4,4,6,8)}
  else{B.box(.8,1.8,.8,C.br,1.9,5.5,-1,0,OLD,.03);rubble(B,1.2,2.8,-2.2,.2,5,3);B.boxC(.5,.2,.25,C.br,1.5,6.2,-.2,.3,0,.6,OLD);
   roofPatchZ(B,0,H+.3,0,w,4.1,1,.42,-1.8,1.7,2,C.dk,.55);roofPatchZ(B,0,H+.3,0,w,4.1,1,.7,2.2,1.1,1.3,C.dk,.5);roofPatchZ(B,0,H+.3,0,w,4.1,1,.25,1.2,1.5,1.7,C.lf,[.75,.9,.62]);
   roofPatchZ(B,0,H+.3,0,w,4.1,-1,.5,-2.6,1.4,1.3,C.lf,[.72,.88,.6]);roofPatchZ(B,0,H+.3,0,w,4.1,-1,.62,1.5,1.3,1.6,C.dk,.5);
   boards(B,-4,4,fz+.6,fz+2.2,7,11);rubble(B,-5,-2.5,fz+.5,fz+1.8,9,12);nettles(B,-5.4,5.4,fz+.3,fz+1.4,7,13);nettles(B,w/2+.1,w/2+1,-4,4,4,14);
   B.cylC(.55,.55,.08,C.wd2,3.6,.5,fz+1.3,Math.PI/2,0,1.2,12,[.8,.72,.66]);B.cylC(.42,.42,.1,C.dk,3.6,.5,fz+1.3,Math.PI/2,0,1.2,10,.5)}
  X.h=9.3;xR(X,0,0,w+.4,d+.4);if(!R){xR(X,-3.55,fz+.6,2.1,.8);xR(X,3.25,fz+.95,1.1,.8)}xAO(X,0,0,w+.6,d+.6,.75);xDirt(X,0,fz+1.2,4.5,2.2,R?.75:.55);
  if(!R){X.fx.smoke.push({x:1.9,y:ky+.4,z:kz,k:1});X.fx.lamps.push({x:2.15,y:2.6,z:fz+.45});xPool(X,2.15,fz+1.85,3.2,1.1);for(const x of[-3.62,3.62])xPool(X,x,fz+1.6,2.1,.7)}}

 // STUFE 4: Kammeranbau links aus Fachwerk, je zwei Gauben auf den Dachseiten (Stufe 5: dort das große Zwerchhaus)
 function hausAnbau(X,w,fz,H,bt,L){const B=X.B,bm=C.dk,ww=3,dd=5,cx=-w/2-ww/2,cz=-1.5,f=dd/2,cr=TI.cream;
  B.sub(cx,0,cz,0,b=>{b.box(ww+.2,.34,dd+.24,C.sn,-.05,0,0,0,.74,.06);b.box(ww,1.1,dd,C.br,0,.3,0,0,[.98,.93,.9],.03);klinker(b,ww-.1,1,0,.36,f+.005,31,.36);b.box(ww-.04,1.55,dd-.04,C.wh,0,1.4,0,0,cr,.02);
   const FR=(c,W,n)=>{for(const y of[1.36,2.86])c.box(W+.04,.17,.1,bm,0,y,.02,0,bt);for(let i=0;i<=n;i++)c.box(.17,1.5,.1,bm,-W/2+.06+i*(W-.12)/n,1.4,.02,0,bt)};b.sub(0,0,f,0,c=>{FR(c,ww,3);win(c,0,2.18,.02,.72,.85,{box:true});for(const q of[-1,1])c.boxC(1.5,.12,.08,bm,q*1.02,2.15,.03,0,0,q*1.12,bt)});b.sub(-ww/2,0,0,-Math.PI/2,c=>{FR(c,dd,5);for(const u of[-1.05,1.05])win(c,u,2.18,.02,.7,.85,{box:true});for(const u of[-2,2])c.boxC(1.5,.12,.08,bm,u,2.15,.03,0,0,u>0?1.05:-1.05,bt)});
   // Schleppdach
   const an=.36,LL=3.75;b.boxC(LL,.16,dd+.7,C.rf,-.22,3.62,0,0,0,an,[.72,.7,.7],.03);const n=9;for(let i=0;i<n;i++){const q=-LL/2+(i+.5)*LL/n;b.boxC(LL/n*1.2,.1,dd+.7,C.rf,-.22+Math.cos(an)*q-.05,3.62+Math.sin(an)*q+.12,0,0,0,an+.07,i%2?.94:1.04,.035)}for(const q of[-1,1])b.boxC(LL,.26,.07,C.wh,-.22,3.68,q*(dd/2+.37),0,0,an,1);
   b.sub(0,2.9,f-.09,0,c=>{const s=new THREE.Shape([new THREE.Vector2(-ww/2,0),new THREE.Vector2(ww/2,0),new THREE.Vector2(ww/2,1.12)]);c.g(new THREE.ExtrudeGeometry(s,{depth:.08,bevelEnabled:false}),C.wh,0,0,0,0,0,0,1,1,1,cr)});
   kuebel(b,-.95,f+.55,4);efeu(b,-ww/2+.1,.3,2.2,f+.14,9,1);tufts(b,-1.4,1.2,f+.3,f+.8,5,71)});
  xR(X,cx,cz,ww+.2,dd+.2);xAO(X,cx,cz,ww+.5,dd+.5,.7);
  if(L===4)for(const q of[-1,1])for(const z of[-2.1,1.5])B.sub(q*2.75,H+1.55,z,q*Math.PI/2,b=>{b.box(1.45,1.3,1.7,C.wh,0,0,0,0,cr,.02);for(const u of[-1,1])b.box(.13,1.3,.09,bm,u*.66,0,.86,0,bt);b.box(1.45,.12,.09,bm,0,1.2,.86,0,bt);win(b,0,.68,.83,.72,.75,{box:true});gableZ(b,0,1.3,-.05,1.5,1.8,.7,C.wh,cr,C.rf,1,.24,{step:.3,barge:C.wh})})}
 // STUFE 5: Zwerchhaus quer durchs Dach, Torbogen aus Sandstein, zweiter Schornstein, Vorgarten mit weißem Zaun
 function hausGross(X,w,fz,H,gy,bt){const B=X.B,bm=C.dk,cr=TI.cream,z0=-.3,W=4.4,D=w+.5,y0=H+.3;
  B.box(D,1.75,W,C.wh,0,y0,z0,0,cr,.02);B.sub(0,y0+1.75,z0,Math.PI/2,b=>gableZ(b,0,0,0,W,D,1.7,C.wh,cr,C.rf,[.76,.86,.86],.42,{barge:C.wh}));for(const u of[-1,1])for(const q of[-1,1]){for(const x of[5.15,4.45,3.75])B.box(.16,1.75,.1,bm,q*x,y0,z0+u*(W/2+.02),0,bt);B.box(2.4,.16,.1,bm,q*4.05,y0+1.58,z0+u*(W/2+.03),0,bt)}
  for(const q of[-1,1])B.sub(q*(D/2),y0,z0,q*Math.PI/2,b=>{for(const y of[-.05,1.6])b.box(W+.06,.2,.12,bm,0,y,.03,0,bt);for(const x of[-2.1,-.75,.75,2.1])b.box(.18,1.7,.12,bm,x,0,.03,0,bt);for(const u of[-1,1]){b.boxC(1.6,.14,.1,bm,u*1.42,.85,.04,0,0,u*1.05,bt);b.boxC(1.15,.13,.1,bm,u*.55,2.45,.04,0,0,u*.95,bt)}b.box(.16,1.5,.12,bm,0,1.75,.03,0,bt);b.box(2.2,.15,.12,bm,0,2.45,.03,0,bt);win(b,-.33,.98,.03,.5,.85,{});win(b,.33,.98,.03,.5,.85,{});b.box(1.4,.24,.3,C.wd2,0,.18,.25,0,1,.04);for(let i=0;i<7;i++){const fl=flor(i);b.orb(.12,C.lf,-.55+i*.18,.46,.27,1,.8,1,LAUB(),6);b.orb(.08,fl[0],-.53+i*.18,.57,.33,1,1,1,fl[1],6)}});
  // zweiter Schornstein
  B.box(.75,3,.75,C.br,-1.9,5.9,-2.9,0,.92,.03);B.box(.95,.18,.95,C.dk,-1.9,8.8,-2.9,0,.8);B.box(.46,.25,.46,C.dk,-1.9,8.98,-2.9,0,.6);
  // Sandsteinbogen ums Deelentor (Bogen folgt dem weißen Rahmen)
  for(let i=0;i<15;i++){const u=Math.PI*(i+.5)/15,ca=Math.cos(u),sa=Math.sin(u);B.boxC(.36,.3,.13,C.sn,ca*1.98,2.69+sa*1.16,fz+.12,0,0,Math.atan2(sa*1.98,ca*1.16)-Math.PI/2,i===7?[1.15,1.06,.92]:[1.02+(i%2)*.06,.96,.85],.03)}for(const q of[-1,1])for(let y=0;y<6;y++)B.box(y%2?.28:.38,.37,.13,C.sn,q*1.98,.34+y*.385,fz+.06,0,[1.02+(y%2)*.06,.96,.85],.03);
  for(let i=0;i<3;i++)B.box(4.3-i*.35,.09,1.1-i*.3,C.sn,0,i*.06,fz+.6-i*.1,0,.88+i*.04,.03);
  // Vorgarten rechts und links: Lattenzaun mit Beet
  for(const q of[-1,1]){const xa=2.5,xb=5,z=fz+2,n=9;for(let i=0;i<=n;i++){const x=q*(xa+(xb-xa)*i/n);B.box(.11,.62,.05,C.wh,x,.08,z,0,cr,.01);B.cone(.075,.12,C.wh,x,.7,z,4,cr)}for(const y of[.24,.5])B.box(xb-xa+.1,.06,.05,C.wh,q*(xa+xb)/2,y,z-.05,0,cr);for(let i=0;i<=4;i++){const zz=fz+.55+i*.34;B.box(.05,.62,.11,C.wh,q*xb,.08,zz,0,cr,.01);B.cone(.075,.12,C.wh,q*xb,.7,zz,4,cr)}for(const y of[.24,.5])B.box(.05,.06,1.6,C.wh,q*(xb-.05),y,fz+1.25,0,cr);
   B.box(2.2,.12,.55,C.so,q*3.75,0,z-.42,0,.95,.05);for(let i=0;i<8;i++){const fl=flor(i),x=q*(2.8+i*.27),k=.14+(i%3)*.03;B.orb(k,C.lf,x,.2,z-.42+(i%2)*.12,1,.9,1,LAUB(),7);if(SEA!=='winter'){B.orb(.085,fl[0],x,.38+(i%3)*.05,z-.4+(i%2)*.12,1,1,1,fl[1],7)}}xR(X,q*3.75,fz+1.75,2.6,.7)}}

 // RUINEN: dieselben kleinen Holzhütten wie auf Stufe 1, nur verfallen. Graues Holz, Lücken in den Wänden, eingesacktes Dach mit offenen Sparren
 const MORSCH=[[.6,.92,1.9],[.5,.76,1.5],[.7,1.02,2],[.66,.84,1.3],[.56,.88,1.75]],mgrau=(k=1)=>MORSCH[Math.floor(rnd()*5)].map(v=>v*k*(.9+rnd()*.2));
 // Bretterwand mit Lücken und abgebrochenen Brettern. auf = Öffnungen [x0,x1,y0,y1], bruch = Stellen, an denen Bretter kurz abgebrochen sind [x0,x1,Höhe]
 function morschWand(B,w,h,sd,auf=[],bruch=[],lueck=.1){seed(sd);const n=Math.round(w/.4),st=w/n;for(let i=0;i<n;i++){const x=-w/2+(i+.5)*st,q=rnd(),t=mgrau(),schief=(rnd()-.5)*.05;let H=h-(rnd()<.3?rnd()*.3:0);for(const c of bruch)if(x>c[0]&&x<c[1])H=c[2]*(.65+rnd()*.7);if(q<lueck)continue;
   const o=auf.find(a=>x>a[0]-st*.3&&x<a[1]+st*.3);if(!o){B.boxC(st-.035,H,.08,C.wd,x,H/2,0,(rnd()-.5)*.03,0,schief,t,.015);continue}if(o[2]>.1)B.boxC(st-.035,o[2],.08,C.wd,x,o[2]/2,0,0,0,schief,t,.015);if(H>o[3]+.06)B.boxC(st-.035,H-o[3],.08,C.wd,x,(H+o[3])/2,0,0,0,schief,t,.015)}}
 // Eingesacktes Bretterdach, First entlang z. weg(Seite,u,v): Brett fehlt (u: 0 First bis 1 Traufe, v: 0 hinten bis 1 vorn)
 function morschDach(B,by,w,d,rise,ov,sack,sd,weg){seed(sd);const half=w/2+ov*.8,dd=d+ov*2,f=rise*(half/(w/2)),sg=v=>sack*Math.sin(Math.PI*cl(v,0,1)),P=(s,u,v)=>[s*u*half,by+rise-u*f-sg(v)*(1-u*.75),-dd/2+v*dd];
  const leg=(s,u0,u1,v,br,dick,p,t,hoch,ver=0)=>{const a=P(s,u0,v),b=P(s,u1,v),L=Math.hypot(b[0]-a[0],b[1]-a[1]),rz=Math.atan2(b[1]-a[1],b[0]-a[0]),nx=-Math.sin(rz)*(s<0?-1:1),ny=Math.abs(Math.cos(rz)),nei=(P(s,(u0+u1)/2,v+.02)[1]-P(s,(u0+u1)/2,v-.02)[1])/(dd*.04);
   B.boxC(L,dick,br,p,(a[0]+b[0])/2+(s<0?-Math.abs(nx):Math.abs(nx))*hoch,(a[1]+b[1])/2+ny*hoch,(a[2]+b[2])/2,-nei,0,rz+ver,t,.015)};
  const m=6;for(let k=0;k<=m;k++)for(const s of[-1,1])leg(s,0,.97,.04+.92*k/m,.13,.15,C.wd2,[.95,.9,.86],0);
  for(let k=0;k<5;k++){const a=P(1,0,k/5),b=P(1,0,(k+1)/5),L=Math.hypot(b[1]-a[1],b[2]-a[2]);B.boxC(.2,.22,L+.05,C.wd2,0,(a[1]+b[1])/2+.05,(a[2]+b[2])/2,-Math.atan2(b[1]-a[1],b[2]-a[2]),0,0,[.9,.85,.8],.03)}
  const R=8,Z=7;for(const s of[-1,1])for(let i=0;i<R;i++)for(let k=0;k<Z;k++){const u=(i+.5)/R,v=(k+.5)/Z,q=rnd(),t=mgrau(.82),ver=(rnd()-.5)*.1;if(weg(s,u,v)||q<.05)continue;leg(s,i/R-.012,(i+1)/R+.03,v+(rnd()-.5)*.02,dd/Z+.02,.07,C.wd,t.map(x=>x*.78),.13+(i%2)*.012,ver)}
  return P}
 const MOOS=()=>SEA==='herbst'?[.9,.85,.45]:TI.moss;
 // Junger Baum, der durch das Dach wächst
 function wildling(B,x,y0,z,h){B.cylC(.05,.09,h,C.wd2,x,y0+h/2,z,.04,0,-.06,7,[1,.95,.9]);for(let i=0;i<5;i++){const a=i*2.4,y=y0+h*(.62+i*.08);B.cylC(.02,.03,.7,C.wd2,x+Math.cos(a)*.26,y+.18,z+Math.sin(a)*.26,Math.sin(a)*.8,0,-Math.cos(a)*.8,5,.95);if(SEA!=='winter')B.blob(.36-i*.03,C.lf,x+Math.cos(a)*.42,y+.42,z+Math.sin(a)*.42,1,.85,1,SEA==='herbst'?[1.7,.9,.4]:LAUB(),.2,i+3,1)}if(SEA!=='winter')B.blob(.4,C.lf,x+.03,y0+h+.12,z,1,.9,1,SEA==='herbst'?[1.6,.8,.4]:LAUB(),.2,9,1)}
 function hausRuine(X){const B=X.B,w=6.6,d=5.6,h=2.45,rise=2.5,fz=d/2,zc=4-fz,H=h+.25;
  B.sub(0,0,zc,0,b=>{b.box(w+.25,.28,d+.25,C.sn,0,0,0,0,.62,.05);b.box(w-.2,.03,d-.2,C.so,0,.28,0,0,.7);feldsteine(b,w,0,fz+.12,6);
   for(const q of[-1,1])for(const z of[-1,1])b.boxC(.2,h,.2,C.wd2,q*(w/2-.03),.25+h/2,z*(fz-.05),0,0,q*z*.02,[.95,.9,.86],.03);
   b.boxC(w+.1,.17,.15,C.wd2,0,h+.12,fz+.03,0,0,-.035,[.95,.9,.86],.03);b.boxC(w,.17,.15,C.wd2,0,h+.12,-fz,0,0,0,.9,.03);for(const q of[-1,1])b.boxC(.15,.17,d,C.wd2,q*(w/2),h+.12,0,q*.03,0,0,.9,.03);
   b.sub(0,.25,fz+.01,0,c=>morschWand(c,w-.12,h,41,[[-.62,.62,0,1.95],[-2.5,-1.6,.98,1.85],[1.6,2.5,.98,1.85]],[[2.55,3.3,1.1]],.07));b.sub(0,.25,-fz,0,c=>morschWand(c,w-.12,h,42,[],[],.06));
   b.sub(w/2,.25,0,Math.PI/2,c=>morschWand(c,d-.12,h,43,[[-1.6,-.8,.98,1.85]],[[.5,1.6,.8]],.1));b.sub(-w/2,.25,0,Math.PI/2,c=>morschWand(c,d-.12,h,44,[[-1.6,-.8,.98,1.85],[.8,1.6,.98,1.85]],[],.1));
   // Giebel: links fehlen Bretter
   seed(45);for(const z of[fz+.03,-fz])for(let i=0,n=16;i<n;i++){const x=-w/2+(i+.5)*w/n,hh=rise*(1-Math.abs(x)/(w/2))-.1,q=rnd();if(hh<.15||z>0&&(i===4||i===5||i===10)||q<.05)continue;const k=z>0&&(i===3||i===6)?.55:1;b.boxC(w/n-.035,hh*k,.07,C.wd,x,H+hh*k/2,z,0,0,(rnd()-.5)*.05,mgrau(),.015)}
   const P=morschDach(b,H,w+.1,d+.1,rise,.4,.5,46,(s,u,v)=>s>0?(u>.18&&u<.8&&v>.36&&v<.74)||(u>.85&&v>.7):(u<.62&&v>.55&&v<.88)||(u>.5&&v<.32)||(u>.85&&v>.4&&v<.6));
   // Tür hängt schief an einer Angel
   for(const q of[-1,1])b.boxC(.14,2.1,.13,C.wd2,q*.68,1.28,fz+.06,0,0,q*.03,[1,.95,.9],.02);b.boxC(1.6,.15,.13,C.wd2,0,2.32,fz+.06,0,0,.05,[1,.95,.9],.02);
   b.sub(-.56,.2,fz+.1,-.75,c=>{seed(47);for(let i=0;i<5;i++){const hh=i===4?1.15:1.85-rnd()*.12;c.boxC(.22,hh,.07,C.wd,.12+i*.235,hh/2+.06,0,0,0,.07,mgrau(.8),.015)}for(const y of[.5,1.45])c.boxC(1.1,.13,.05,C.wd2,.56,y,.06,0,0,.07,[1,.95,.9],.015)});
   b.box(1.9,.14,.75,C.sn,0,0,fz+.42,.05,.7,.04);
   // Fenster: leere Rahmen, eins vernagelt
   const fr=(c,x,y,ww,hh,z,nagel)=>{for(const q of[-1,1])c.boxC(.09,hh+.18,.12,C.wh,x+q*(ww/2+.04),y,z,0,0,.03*q,[.72,.7,.62],.015);c.boxC(ww+.2,.09,.12,C.wh,x,y+hh/2+.05,z,0,0,-.03,[.72,.7,.62],.015);c.boxC(ww+.3,.08,.18,C.wh,x,y-hh/2-.05,z+.02,0,0,.05,[.68,.66,.6],.015);c.boxC(.05,hh*.9,.05,C.wh,x+.02,y,z,0,0,.12,[.7,.68,.6]);if(nagel)for(const q of[-1,1])c.boxC(ww+.55,.17,.05,C.wd,x,y+q*.2,z+.09,0,0,q*.16+.05,mgrau(1.1),.015)};
   seed(48);fr(b,-2.05,1.67,.82,.85,fz+.07,true);fr(b,2.05,1.67,.82,.85,fz+.07,false);b.sub(w/2+.05,0,0,Math.PI/2,c=>fr(c,-1.2,1.67,.8,.85,.03,true));b.sub(-w/2-.05,0,0,-Math.PI/2,c=>{fr(c,1.2,1.67,.8,.85,.03,false);fr(c,-1.2,1.67,.8,.85,.03,true)});
   // Schornstein: oben abgebrochen, Steine liegen herum
   b.boxC(.7,1.1,.7,C.sn,1.4,H+rise*.72,-.95,.03,.1,-.07,[.78,.74,.7],.06);seed(49);for(let i=0;i<5;i++)b.orb(.12+rnd()*.05,C.sn,1.4+(rnd()-.5)*.55,H+rise*.72+.55,-.95+(rnd()-.5)*.6,1.1,.7,1,[.8,.76,.7],7);rubble(b,w/2+.2,w/2+1.1,-1.6,.6,8,50);
   // Moos, Efeu, junger Baum im Loch
   for(const[s,u,v]of[[1,.12,.3],[1,.86,.45],[1,.3,.85],[-1,.3,.35],[-1,.78,.72],[-1,.15,.95],[1,.55,.15]]){const q=P(s,u,v);b.blob(.3,C.lf,q[0]+s*.12,q[1]+.17,q[2],1.3,.35,1.5,MOOS(),.3,u*20+v*9,1)}
   efeu(b,-w/2+.2,.2,2.9,fz+.18,2);efeu(b,-w/2+.55,.2,1.5,fz+.2,5);b.sub(w/2,0,0,Math.PI/2,c=>{efeu(c,-2.3,.2,2.6,.14,3);efeu(c,2.2,.2,1.7,.14,6)});wildling(b,1.7,.3,.4,4.1);
   boards(b,-3.2,3.2,fz+.7,fz+1.7,6,51);nettles(b,-w/2-.2,-1.1,fz+.3,fz+.9,6,52);nettles(b,1.2,w/2+.3,fz+.3,fz+.9,6,53);nettles(b,w/2+.2,w/2+.9,-2.4,2.6,6,54);nettles(b,-w/2-.8,-w/2-.2,-2.4,2.6,5,55);
   tufts(b,-w/2-.2,w/2+.2,fz+.3,fz+1.1,16,7,.45,.95);tufts(b,w/2+.2,w/2+.9,-2.6,2.6,8,8,.45,.9);tufts(b,-w/2-.9,-w/2-.2,-2.6,2.6,8,9,.45,.9);tufts(b,-2.4,2.4,-1.6,1.6,6,10,.4,.8)});
  X.h=H+rise+.9;xR(X,0,zc,w+.4,d+.4);xAO(X,0,zc,w+.6,d+.6,.72);xDirt(X,0,5.2,3.6,2.2,.75)}
 function barnRuine(X){const B=X.B,w=5.6,d=4.8,h=2.3,rise=1.7,fz=d/2,zc=4-fz,H=h+.25,dx=-.5,dw=1.5,dh=1.9;
  B.sub(0,0,zc,0,b=>{b.box(w+.25,.28,d+.25,C.sn,0,0,0,0,.62,.05);b.box(w-.2,.03,d-.2,C.so,0,.28,0,0,.7);
   for(const q of[-1,1])for(const z of[-1,1])b.boxC(.2,h,.2,C.wd2,q*(w/2-.03),.25+h/2,z*(fz-.05),0,0,q>0?.05:-.01,[.95,.9,.86],.03);
   for(const z of[-1,1])b.boxC(w+.1,.17,.15,C.wd2,0,h+.12,z*fz,0,0,z>0?-.05:0,[.95,.9,.86],.03);for(const q of[-1,1])b.boxC(.15,.17,d,C.wd2,q*w/2,h+.12,0,0,0,0,.9,.03);
   b.sub(0,.25,fz+.01,0,c=>morschWand(c,w-.12,h,61,[[dx-dw/2,dx+dw/2,0,dh],[1.3,2.05,.95,1.7]],[[-2.8,-2.1,1.2]],.08));b.sub(0,.25,-fz,0,c=>morschWand(c,w-.12,h,62,[],[],.06));
   b.sub(w/2,.25,0,Math.PI/2,c=>morschWand(c,d-.12,h,63,[],[[-.6,.7,.9]],.1));b.sub(-w/2,.25,0,Math.PI/2,c=>morschWand(c,d-.12,h,64,[],[],.12));
   seed(65);for(const q of[-1,1])b.sub(q*w/2,H,0,Math.PI/2,c=>{for(let i=0,n=12;i<n;i++){const x=-d/2+(i+.5)*d/n,hh=rise*(1-Math.abs(x)/(d/2))-.1;if(hh<.12||rnd()<.12)continue;c.boxC(d/n-.035,hh,.07,C.wd,x,hh/2,0,0,0,(rnd()-.5)*.05,mgrau(),.015)}});
   // First quer: Seite -1 zeigt nach vorn, v=0 liegt links
   let P;b.sub(0,H,0,Math.PI/2,c=>{P=morschDach(c,0,d+.2,w+.2,rise,.32,.55,66,(s,u,v)=>s<0?(u<.72&&v>.5&&v<.86)||(u>.6&&v<.2):(u>.2&&u<.7&&v>.3&&v<.6));
    for(const[s,u,v]of[[-1,.25,.3],[-1,.8,.62],[-1,.55,.12],[-1,.15,.93],[1,.3,.75],[1,.7,.4]]){const q=P(s,u,v);c.blob(.28,C.lf,q[0]+s*.1,q[1]+.16,q[2],1.2,.35,1.6,MOOS(),.3,u*20+v*9,1)}});
   // Tor: ein Flügel lehnt daneben, Rahmen steht schief
   for(const q of[-1,1])b.boxC(.15,dh+.2,.13,C.wd2,dx+q*(dw/2+.06),.25+dh/2,fz+.06,0,0,q>0?.05:.01,[1,.95,.9],.02);b.boxC(dw+.5,.16,.13,C.wd2,dx,.3+dh,fz+.06,0,0,-.07,[1,.95,.9],.02);
   b.sub(dx+1.55,.02,fz+.42,-.12,c=>{seed(67);const k=(hh,x,y,rz,t,z=0,bb=.23)=>c.boxC(bb,hh,.07,t[0]>.95?C.wd2:C.wd,x,y,z,-.24,0,rz,t,.015);for(let i=0;i<5;i++)k(1.75-rnd()*.15-(i===1?.6:0),-.48+i*.24,.86-(i===1?.3:0),.16,mgrau(.8));k(1.3,0,.45,Math.PI/2+.16,[1,.95,.9],.17,.13);k(1.3,-.13,1.3,Math.PI/2+.16,[1,.95,.9],-.03,.13)});
   b.box(dw+.5,.12,.7,C.sn,dx,0,fz+.4,.04,.7,.04);
   // Fenster leer, Leiter umgefallen, altes Heu, kaputtes Rad
   for(const q of[-1,1])b.boxC(.08,.9,.1,C.wh,1.67+q*.41,1.58,fz+.06,0,0,.05,[.72,.7,.62],.015);b.boxC(.95,.08,.1,C.wh,1.67,2,fz+.06,0,0,.05,[.72,.7,.62],.015);b.boxC(1,.08,.14,C.wh,1.67,1.16,fz+.07,0,0,-.04,[.7,.68,.6],.015);
   b.sub(-w/2-.1,0,fz+.95,.35,c=>{for(const q of[-.2,.2])c.boxC(2.4,.07,.07,C.wd2,.2,.09,q,0,0,0,[1.05,1,.95],.02);for(let i=0;i<5;i++)if(i!==2)c.boxC(.05,.05,.46,C.wd2,-.75+i*.46,.1,0,0,0,0,[1.05,1,.95])});
   b.blob(.55,C.st,w/2-.6,.2,fz+.7,1.4,.55,1,[.72,.66,.5],.25,3);b.blob(.4,C.st,.2,.4,-.4,1.8,.5,1.3,[.7,.64,.48],.25,4);
   b.g(new THREE.TorusGeometry(.42,.06,7,18),C.wd2,-w/2+.35,.47,fz+.22,-.22,0,0,1,1,1,[1.05,1,.95]);for(let i=0;i<4;i++)if(i!==1)b.boxC(.8,.06,.05,C.wd2,-w/2+.35,.47,fz+.22,-.22,0,i*Math.PI/4,[1.05,1,.95]);
   efeu(b,w/2-.15,.2,2.7,fz+.16,2);efeu(b,w/2-.5,.2,1.3,fz+.18,4);b.sub(-w/2,0,0,-Math.PI/2,c=>{efeu(c,-1.6,.2,2.4,.12,3);efeu(c,.9,.2,1.5,.12,6)});wildling(b,1,.3,-.2,3.3);
   boards(b,-2.6,2.8,fz+.8,fz+1.6,6,71);rubble(b,w/2+.2,w/2+1,-1,1,6,72);nettles(b,-w/2-.8,-w/2-.2,-2,2,5,73);nettles(b,w/2+.2,w/2+.8,-2,2,5,74);nettles(b,.6,w/2+.2,fz+.3,fz+.8,4,75);
   tufts(b,-w/2-.2,w/2+.2,fz+.3,fz+1.1,14,21,.45,.95);tufts(b,-w/2-.9,-w/2-.2,-2.3,2.3,8,22,.45,.9);tufts(b,w/2+.2,w/2+.9,-2.3,2.3,8,23,.45,.9)});
  X.h=H+rise+.8;xR(X,0,zc,w+.4,d+.4);xAO(X,0,zc,w+.6,d+.6,.72);xDirt(X,-.5,5.1,3,2,.75)}
 // STUFE 1 und 2, passend zur Scheune: 1 schlichte Holzkate mit Bretterdach · 2 rotes Holzhaus auf Klinkersockel mit Ziegeldach. Vorderwand immer bei z = +4
 function hausKlein(X,L){const B=X.B,g=L===2,w=g?8:6.6,d=g?6.8:5.6,h=g?3:2.45,rise=g?3.2:2.5,fz=d/2,zc=4-fz,wt=g?[1.12,.6,.5]:[.95,.82,.66],cr=TI.cream,y0=g?1.35:.25,ph=g?h-1.1:h,H=h+.25;
  B.sub(0,0,zc,0,b=>{b.box(w+.25,.28,d+.25,C.sn,0,0,0,0,.74,.05);
   if(g){b.box(w,1.12,d,C.br,0,.25,0,0,[.95,.9,.86],.03);klinker(b,w-.1,1,0,.32,fz+.005,51,.4);for(const q of[-1,1])b.sub(q*(w/2+.005),0,0,q*Math.PI/2,c=>klinker(c,d-.1,1,0,.32,0,52+q,.34));b.box(w-.04,h-1.1,d-.04,C.wd,0,1.35,0,0,wt,.03);b.box(w+.12,.13,d+.12,C.dk,0,1.3,0,0,[.9,.85,.82])}else{b.box(w,h,d,C.wd,0,.25,0,0,wt,.03);feldsteine(b,w,0,fz+.12,6)}
   planks(b,w-.12,ph,.06,C.wd,0,y0,fz+.005,Math.round(w/.42),wt);for(const q of[-1,1])b.sub(q*(w/2+.005),0,0,Math.PI/2,c=>planks(c,d-.12,ph,.06,C.wd,0,y0,0,Math.round(d/.42),wt));
   gableZ(b,0,H,0,w+.1,d+.1,rise,C.wd,wt,g?C.rf:C.wd2,g?[.95,.9,.88]:[.78,.64,.5],g?.52:.4,{barge:g?C.wh:C.wd2,wulst:g?.44:0,step:g?.38:.3});
   // Giebel mit senkrechten Brettern
   {const n=Math.round(w/.42);for(let i=0;i<n;i++){const x=-w/2+(i+.5)*w/n,hh=rise*(1-Math.abs(x)/(w/2))-.12;if(hh>.15)b.box(w/n-.03,hh,.05,C.wd,x,H,fz+.06,0,wt.map(v=>v*(i%3?1:.9)*(i%2?1.04:.98)),.015)}}
   b.box(w+.14,.17,.13,g?C.wh:C.wd2,0,h+.12,fz+.04,0,g?cr:.9,.03);for(const q of[-1,1])b.box(.2,h,.2,g?C.wh:C.wd2,q*(w/2-.03),.25,fz-.03,0,g?cr:.9,.03);
   // Tür
   const dw=g?1.5:1.2,dh=g?2.15:1.95;b.box(dw+.28,dh+.16,.1,g?C.wh:C.wd2,0,.22,fz+.05,0,g?cr:.78,.02);planks(b,dw,dh,.08,g?C.gn:C.wd2,0,.25,fz+.1,g?6:5,g?[1.02,1.1,1.04]:[1.15,.95,.76]);for(const y of[.62,dh-.35])band(b,-dw*.18,y,fz+.17,dw*.6);b.orb(.055,C.dk,dw/2-.18,1.2,fz+.19,1,1,1,1.2,8);if(g){b.boxC(.44,.44,.05,C.gl,0,1.75,fz+.16,0,0,Math.PI/4,TI.cream);kranz(b,0,1.15,fz+.2,.22)}else b.g(new THREE.TorusGeometry(.13,.032,7,16,Math.PI*1.45),C.sn,0,dh+.5,fz+.12,0,0,-2.35,1,1,1,.85);
   b.box(dw+.7,.14,.75,C.sn,0,0,fz+.42,0,.84,.04);
   // Fenster vorn, im Giebel und an den Seiten
   for(const q of[-1,1]){win(b,q*(g?2.6:2.05),g?2.15:1.65,fz+.05,g?1:.8,g?1.05:.85,{shut:g,box:g});b.sub(q*(w/2+.03),0,0,q*Math.PI/2,c=>{for(const u of g?[-1.5,1.5]:[-1.2,1.2])win(c,u,g?2.2:1.65,.03,.8,.85,{shut:g})})}win(b,0,H+(g?1.15:.85),fz+.1,g?.85:.62,g?.85:.6,{box:g});
   // Schornstein: erst Feldstein, dann Klinker
   const kx=g?1.6:1.4,ky=H+rise*(1-kx/(w/2));b.box(.7,g?1.9:1.45,.7,g?C.br:C.sn,kx,ky-.35,-.7,0,g?.92:[.86,.82,.76],.05);b.box(.84,.15,.84,g?C.dk:C.sn,kx,ky+(g?1.55:1.1),-.7,0,g?.8:.75,.03);b.box(.36,.12,.36,C.dk,kx,ky+(g?1.7:1.25),-.7,0,.5);X.fx.smoke.push({x:kx,y:ky+(g?2:1.6),z:zc-.7,k:.9});
   if(!g){for(let i=0;i<5;i++){const q=i%2?1:-1,u=.3+(i%3)*.2;b.blob(.22+(i%2)*.07,C.lf,q*w/2*(1-u),H+rise*u+.22,-1.9+i*.85,1.1,.4,1.3,SEA==='herbst'?[.9,.85,.45]:TI.moss,.3,i+2,1)}
    b.boxC(1.5,.06,1.3,C.wd,-1.7,H+rise*(1-1.7/(w/2))+.24,.9,0,0,Math.atan2(rise,w/2),[1.2,1.02,.76],.02);b.cylC(.03,.03,1.4,C.wd,w/2-.3,.7,fz+.25,0,0,.2,5);b.cone(.16,.4,C.st,w/2-.13,0,fz+.25,6,.85)}
   else{kuebel(b,-1.35,fz+.7,3);kuebel(b,1.35,fz+.7,5);efeu(b,-w/2+.12,.3,2.4,fz+.16,2,1)}
   lantern(b,g?1.12:.98,g?1.85:1.6,fz+.32);b.box(.1,.1,.36,C.dk,g?1.12:.98,(g?1.85:1.6)+.52,fz+.18);X.fx.lamps.push({x:g?1.12:.98,y:g?2:1.75,z:4.45});
   tufts(b,-w/2,w/2,fz+.35,fz+1,9,7);tufts(b,w/2+.2,w/2+.7,-2.5,2.5,5,8)});
  xPool(X,1,5.6,2.8,.9);X.h=H+rise+.9;xR(X,0,zc,w+.4,d+.4);xAO(X,0,zc,w+.6,d+.6,.72);xDirt(X,0,5.2,3.6,2.2,.55)}

 // GEMÜTLICHES RUND UMS HAUS: Hausbank mit Decke, Kissen und Katze, Kletterrose am Torbogen, Lichterkette, Türkranz, Fußmatte, Trittsteine, Wetterhahn, Efeu
 function cozyHaus(B,fz,H,gy){const bx=-3.55,bz=fz+.62,WARM=[1.05,.72,.6];
  B.box(1.9,.1,.5,C.wd,bx,.42,bz,0,1.12,.03);B.boxC(1.9,.42,.08,C.wd,bx,.88,bz-.25,-.1,0,0,1.06,.03);
  for(const s of[-.82,.82]){B.box(.1,.42,.44,C.wd2,bx+s,0,bz,0,1,.02);B.box(.09,.66,.09,C.wd2,bx+s,.42,bz-.25,0,1,.02)}
  B.box(.78,.07,.56,C.rd,bx-.5,.5,bz,0,WARM,.03);B.boxC(.78,.34,.06,C.rd,bx-.5,.38,bz+.29,.1,0,0,WARM,.02);for(let i=0;i<3;i++)B.box(.78,.075,.06,C.wh,bx-.5,.5,bz-.18+i*.18,0,[1,.95,.85]);
  B.boxC(.44,.38,.18,C.st,bx+.62,.74,bz-.13,-.28,0,.12,[1.05,.95,.8],.08);
  // Katze (im Winter schläft sie drinnen): liegt zusammengerollt auf der Bank und schläft (Kopf auf den Pfoten, Schwanz um den Körper gelegt)
  if(SEA!=='winter'){const cx=bx+.02,cz=bz+.02,y0=.47,T=[1.12,.7,.36],D2=[1,.56,.27],W1=[1.05,1,.95];
   B.orb(.2,C.st,cx,y0+.13,cz,1.35,.72,1.05,T,10);B.orb(.15,C.st,cx-.14,y0+.15,cz-.02,1,.8,1,T,8);
   for(let i=0;i<3;i++)B.boxC(.035,.03,.3,C.st,cx-.16+i*.13,y0+.275-(i===1?0:.012),cz-.02,0,0,0,D2,.015);
   B.orb(.125,C.st,cx+.24,y0+.12,cz+.1,1.05,.88,1,T,10);B.orb(.06,C.wh,cx+.3,y0+.09,cz+.19,1.15,.75,.8,W1,8);B.orb(.018,C.rd,cx+.31,y0+.105,cz+.24,1,1,1,TI.pink,6);
   for(const s of[-1,1]){B.cone(.05,.1,C.st,cx+.24+s*.075,y0+.2,cz+.08,4,T,0,-s*.25);B.cone(.028,.06,C.rd,cx+.24+s*.075,y0+.205,cz+.1,4,TI.pink,0,-s*.25);B.boxC(.05,.012,.012,C.dk,cx+.25+s*.055,y0+.135,cz+.215,0,-s*.3,s*.25,.5)}
   B.orb(.05,C.wh,cx+.12,y0+.045,cz+.2,1.5,.7,1,W1,6);B.orb(.05,C.wh,cx+.2,y0+.04,cz+.24,1.4,.7,1,W1,6);
   B.g(new THREE.TorusGeometry(.2,.04,6,12,Math.PI*1.05),C.st,cx-.02,y0+.05,cz+.04,Math.PI/2,0,-2.6,1.25,1,1,T);B.orb(.045,C.wh,cx+.2,y0+.05,cz+.3,1,1,1,W1,6)}
  // Kletterrose: wächst links am Torbogen hoch und halb über den Bogen
  {const P=[];for(let i=0;i<6;i++)P.push([-2.08+Math.sin(i*1.7)*.06,.5+i*.44]);for(let i=0;i<=7;i++){const a=Math.PI-i*.2;P.push([Math.cos(a)*2.1,2.72+Math.sin(a)*1.22])}
   P.forEach(([x,y],i)=>{B.blob(.2+(i%3)*.04,C.lf,x,y,fz+.2,1.15,.9,.7,SEA==='sommer'?(i%2?[.8,1,.75]:1.05):LAUB(),.22,i+3,0);if(SEA==='fruehling'?i%3===0:SEA==='sommer'?i%2===0||i>8:i%2===0)B.orb(SEA==='sommer'?.075:SEA==='fruehling'?.055:.042,C.rd,x+(i%3-1)*.1,y+.08,fz+.34,1,1,1,SEA==='herbst'?TI.orange:SEA==='winter'?1:i%3?TI.pink:1,6)});
   B.cylC(.035,.05,2.9,C.wd2,-2.08,1.75,fz+.12,0,0,.02,5,.8)}
  // Lichterkette in zwei Bögen unter dem oberen Balken (Glas leuchtet nachts)
  for(const[x0,x1]of[[-4.85,-2.0],[2.0,4.85]]){let px=x0,py=H+.02;for(let i=1;i<=8;i++){const u=i/8,x=x0+(x1-x0)*u,y=H+.02-Math.sin(u*Math.PI)*.34,L=Math.hypot(x-px,y-py);
    B.boxC(L,.02,.02,C.dk,(x+px)/2,(y+py)/2,fz+.22,0,0,Math.atan2(y-py,x-px),.7);if(i<8)B.orb(.07,C.gl,x,y-.07,fz+.22,1,1.15,1,TI.cream,6);px=x;py=y}}
  // Türkranz mit Schleife, Fußmatte, Trittsteine
  B.g(new THREE.TorusGeometry(.27,.075,6,14),C.lf,.82,1.95,fz+.23,0,0,0,1,1,1,SEA==='herbst'?[2.2,.85,.4]:SEA==='winter'?[.42,.68,.5]:[.8,1,.72]);B.orb(.07,C.rd,.82,1.7,fz+.27,1.5,.8,1,1,6);for(let i=0;i<5;i++){const f=flor(i);B.orb(.045,f[0],.82+Math.cos(i*1.26+.4)*.27,1.95+Math.sin(i*1.26+.4)*.27,fz+.3,1,1,1,f[1],5)}
  saisonEcke(B,3.25,fz+.95,1);
  B.box(1.5,.04,.56,C.rd,0,.17,fz+.44,0,[.78,.5,.4],.01);
  [[.1,1.5,.42],[-.35,2.35,.36],[.3,3.15,.4],[-.15,3.95,.34]].forEach(([x,z,r],i)=>B.cyl(r,r+.04,.07,C.sn,x,0,fz+z,7,i%2?[.98,.95,.9]:[.9,.88,.86]));
  // Wetterhahn auf dem First
  {const y=gy+4.1+.25,z=1.4;B.cyl(.03,.03,1,C.dk,0,y,z,5,.7);B.boxC(.9,.035,.035,C.dk,0,y+.55,z,0,Math.PI/2,0,.7);B.cone(.07,.18,C.dk,0,y+.47,z+.5,4,.7);
   B.boxC(.05,.3,.34,C.st,0,y+.86,z,0,0,0,[1.1,.85,.4],.03);B.boxC(.05,.2,.16,C.st,0,y+1.02,z+.16,0,0,0,[1.1,.85,.4],.03);B.boxC(.05,.22,.18,C.rd,0,y+.9,z-.24,.5,0,0,1,.02);B.orb(.05,C.rd,0,y+1.15,z+.18,.6,1,1,1,5)}
  // Efeu an der rechten Hausecke
  for(let i=0;i<7;i++)B.blob(.26-(i*.02),EFEUP(i),4.95+Math.sin(i*2.1)*.12,.5+i*.5,fz+.12+Math.cos(i*1.3)*.05,1,.95,.6,EFEU(i),.24,i+11,0)}

 // SCHEUNE / SPEICHER: unten Klinker, oben Fachwerk mit hellem Gefach, Aufzugsgaube mit Kranbalken, großes Holztor
 /* SCHEUNE IN STUFEN (wie bei Hay Day): 1 Bretterschuppen · 2 kleine rote Scheune · 3 Scheune auf Klinkersockel · 4 Fachwerkscheune mit Aufzugsgaube · 5 dazu Dachreiter, Anbau mit Heu, Blumen
    Die Vorderwand steht bei allen Stufen an derselben Stelle (z = +4), damit Tür und Standplatz der Figur passen. */
 // Feinheiten der Scheune, Stufe 1 bis 3: Feldsteine, Beschläge, Astlöcher, Fenster, Regenrinne, Werkzeug, Vorräte
 function barnFein(b,X,st,zc,w,d,h,fz,dx,dw,dh,rise){const K=(n,x,y,z,ry,s,nei)=>kram(X,n,x,y,zc+z,ry,s,nei);
  if(st<3)feldsteine(b,w,0,fz+.12,st);seed(st*31);for(let i=0;i<16;i++){const x=(rnd()-.5)*(w-.5),y=(st===3?1.6:.5)+rnd()*(h-(st===3?1.6:.6));if(Math.abs(x-dx)<dw/2+.2&&y<dh+.4)continue;b.orb(.035+rnd()*.02,C.wd2,x,y,fz+.045,1,.75,.3,.7,7)}
  // Beschläge am Tor
  if(st===1)for(const y of[.62,1.72])band(b,dx-dw*.2,y,fz+.145,dw*.62);else for(const q of[-1,1]){for(const y of[.58,dh*.72])band(b,dx+q*(dw/2-dw*.16),y,fz+.2,dw*.3,-q);b.cylC(.022,.022,.26,C.dk,dx+q*.13,1.15,fz+.2,0,0,0,7,.7)}
  // Hufeisen und Eulenloch
  b.g(new THREE.TorusGeometry(.13,.032,7,16,Math.PI*1.45),C.sn,dx,dh+.62,fz+.13,0,0,-2.35,1,1,1,.85);
  if(st===1){win(b,w/2-1.15,1.75,fz+.03,.5,.5,{});b.boxC(.08,.55,.05,C.wd2,w/2-1.52,1.75,fz+.12,0,0,.08,.85,.01);
   for(let i=0;i<5;i++)b.blob(.24+(i%2)*.08,C.lf,-w/2+.8+i*w*.2,h+.25+rise*(.25+(i%3)*.2)+.22,fz*(.72-(i%3)*.26),1.3,.35,1.2,SEA==='herbst'?[.9,.85,.45]:TI.moss,.3,i+2,1);
   for(let r=0;r<3;r++)for(let i=0;i<4-r;i++)b.cylC(.12,.125,.8,C.wd,w/2+.5,.13+r*.21,-1.2+i*.25+r*.12,Math.PI/2,Math.PI/2,0,8,[[1.05,.95,.8],[.95,.84,.7]][(r+i)%2]);K('harke',w/2-.3,.02,fz+.3,.1,1.05,[-.14,.03]);K('korb',-w/2+.45,0,fz+1.05,.6,1)}
  if(st>=2){rinne(b,w+.5,0,h+.2,fz+.52,1);b.cyl(.38,.34,.85,C.wd2,w/2-.35,0,fz+.5,12,1.1);for(const y of[.18,.62])b.cyl(.395,.395,.06,C.dk,w/2-.35,y,fz+.5,12,.8);b.cyl(.35,.35,.02,C.sn,w/2-.35,.8,fz+.5,12,[.5,.65,.8]);
   K('schaufel',dx-dw/2-.45,.02,fz+.26,0,1.1,[-.14,.05]);K('kiste',dx-dw/2-1.15,0,fz+.75,.2,.95);for(let i=0;i<6;i++)b.orb(.115,C.rd,dx-dw/2-1.42+(i%3)*.2,.48+(i>2?.08:0),fz+.7+(i%2)*.12,1,.95,1,i%3?1:[1.05,.85,.4],8)}
  if(st===2){for(const q of[-1,1])b.sub(q*(w/2+.03),0,.3,q*Math.PI/2,c=>win(c,0,1.8,.03,.75,.75,{box:true}));b.sub(0,0,0,0,c=>{c.box(1.05,.95,.1,C.wh,w/2-1.15,h-.95,fz+.02,0,TI.cream,.02)});kanne(b,w/2-1.5,fz+.6);kanne(b,w/2-2,fz+.72,.95);
   b.box(.62,.14,.18,C.wd2,w/2-1.15,1.28,fz+.2,0,1,.02);for(let i=0;i<4;i++){const f=flor(i);b.orb(.09,C.lf,w/2-1.36+i*.14,1.46,fz+.2,1,.8,1,LAUB(),7);b.orb(.06,f[0],w/2-1.35+i*.14,1.54,fz+.25,1,1,1,f[1],7)}lantern(b,dx+dw/2+.38,1.95,fz+.3);b.box(.1,.1,.34,C.dk,dx+dw/2+.38,2.46,fz+.16);X.fx.lamps.push({x:dx+dw/2+.38,y:2.1,z:zc+fz+.4})}
  if(st===3){for(const q of[-1,1])b.sub(q*(w/2+.03),0,.2,q*Math.PI/2,c=>{win(c,-1.3,2.3,.03,.8,.85,{box:true});win(c,1.3,2.3,.03,.8,.85,{box:true})});efeu(b,-w/2+.12,.3,3,fz+.16,1,1);
   // Gaube mit Heuluke
   const gy=h+.45;b.box(1.5,1.25,1.3,C.wd,dx,gy,fz-.35,0,[1.12,.6,.5],.02);planks(b,1.45,1.2,.05,C.wd,dx,gy,fz+.31,6,[1.12,.6,.5]);b.box(.95,.95,.08,C.wh,dx,gy+.12,fz+.34,0,TI.cream,.02);b.box(.75,.75,.08,C.dk,dx,gy+.2,fz+.37,0,.45);b.blob(.26,C.st,dx,gy+.3,fz+.38,1.25,.6,.5,[1.08,.98,.62],.25,4);gableZ(b,dx,gy+1.25,fz-.35,1.55,1.35,.62,C.wd,[1.12,.6,.5],C.rf,[.9,.86,.84],.24,{step:.28,barge:C.wh,wulst:.34});
   b.box(.13,.13,1,C.wd2,dx,gy+1.35,fz+.55,0,1,.02);b.cylC(.014,.014,1.7,C.st,dx,gy+.55,fz+.95,0,0,0,5,[.8,.7,.5]);b.box(.42,.36,.36,C.wd,dx,gy-.65,fz+.95,.3,1,.03);kanne(b,w/2-2.5,fz+.55)}}
 // STUFE 2: der Schuppen ist hergerichtet: grün gestrichenes Tor, neue helle Dachbretter, Unterstand für Holz und Heu an der Seite
 function barnZwei(b,w,d,h,fz,dx,dw,dh){const ax=w/2+.95;planks(b,dw-.04,dh-.04,.05,C.gn,dx,.29,fz+.12,5,[1,1.06,.98]);for(const y of[.5,1.72])b.box(dw-.12,.13,.05,C.wh,dx,y,fz+.17,0,TI.cream,.02);b.boxC(Math.hypot(dw,1.1)*.8,.12,.05,C.wh,dx,1.18,fz+.17,0,0,.72,TI.cream,.02);
  for(const x of[-1.9,-.55,1.5])b.sub(0,h+.25,0,Math.PI/2,c=>{for(const s of[1])c.boxC(1.7,.05,.42,C.wd,-s*1.5,.96,-x,0,0,s*Math.atan2(1.7,2.5),[1.2,1.02,.76],.015)});
  for(const z of[-1.75,1.55])b.box(.15,1.85,.15,C.wd2,ax+.75,0,z,0,1,.03);b.box(.13,.13,3.6,C.wd2,ax+.75,1.8,-.1,0,1,.02);b.boxC(2.05,.1,3.9,C.wd2,ax,2.12,-.1,0,0,-.24,[.86,.74,.6],.03);for(let i=0;i<9;i++)b.boxC(2.08,.05,.38,C.wd,ax,2.19,-1.85+i*.44,0,0,-.24,i%2?[1.05,.9,.7]:[1.14,.98,.76],.015);
  for(let r=0;r<4;r++)for(let i=0;i<6-r;i++)b.cylC(.13,.135,1.1,C.wd,ax-.05,.14+r*.23,-1.5+i*.27+r*.135,Math.PI/2,Math.PI/2,0,8,[[1.05,.95,.8],[.95,.84,.7]][(r+i)%2]);b.box(1.05,.6,.7,C.st,ax-.05,0,.85,.06,[1.08,.98,.62],.1);b.box(.95,.55,.64,C.st,ax-.02,.6,.85,-.05,[1.1,1,.66],.1);
  lantern(b,dx+dw/2+.36,1.85,fz+.3);b.box(.1,.1,.34,C.dk,dx+dw/2+.36,2.36,fz+.16)}
 function barnSmall(X,st,g=st){const B=X.B,P=[null,{w:5.6,d:4.8,h:2.3,rise:1.7},{w:6.8,d:5.8,h:2.7,rise:2.3},{w:8,d:6.8,h:3.1,rise:2.8}][st],w=P.w,d=P.d,h=P.h,zc=4-d/2,fz=d/2,
   wallT=st===1?[.95,.82,.66]:[1.12,.6,.5],roofT=st===1?[.78,.64,.5]:[.9,.86,.84],y0=st===3?1.45:.25,ph=st===3?h-1.2:h,dw=[0,1.5,2.4,2.9][st],dh=[0,1.9,2.2,2.5][st],dx=st===1?-.5:-.8;
  B.sub(0,0,zc,0,b=>{b.box(w+.25,.28,d+.25,C.sn,0,0,0,0,.74,.05);
   if(st===3){b.box(w,1.2,d,C.br,0,.25,0,0,[.95,.9,.86],.03);klinker(b,w-.1,1.1,0,.3,fz+.005,2,.42);for(const q of[-1,1])b.sub(q*(w/2+.005),0,0,q*Math.PI/2,c=>klinker(c,d-.1,1.1,0,.3,0,4+q,.36));b.box(w-.04,h-1.2,d-.04,C.wd,0,1.45,0,0,wallT,.03);b.box(w+.12,.14,d+.12,C.dk,0,1.4,0,0,[.9,.85,.82])}else b.box(w,h,d,C.wd,0,.25,0,0,wallT,.03);
   planks(b,w-.12,ph,.06,C.wd,0,y0,fz+.005,Math.round(w/.42),wallT);for(const q of[-1,1])b.sub(q*(w/2+.005),0,0,Math.PI/2,c=>planks(c,d-.12,ph,.06,C.wd,0,y0,0,Math.round(d/.42),wallT));
   if(st>=2){for(const q of[-1,1])b.box(.2,h,.2,C.wh,q*(w/2-.03),.25,fz-.03,0,TI.cream,.03);b.box(w+.1,.16,.14,C.wh,0,h+.1,fz+.02,0,TI.cream,.03)}
   b.sub(0,h+.25,0,Math.PI/2,c=>gableZ(c,0,0,0,d+.2,w+.2,P.rise,C.wd,wallT,st===1?C.wd2:C.rf,roofT,st===1?.32:.48,{barge:st>=2?C.wh:null,wulst:st>=2?.44:0,step:st===1?.26:.36}));
   barnFein(b,X,st,zc,w,d,h,fz,dx,dw,dh,P.rise);
   // Tor
   b.box(dw+.26,dh+.14,.1,st===1?C.wd2:C.wh,dx,.25,fz+.02,0,st===1?.78:TI.cream,.02);planks(b,dw,dh,.1,C.wd2,dx,.27,fz+.075,Math.max(4,Math.round(dw/.3)),st===1?[1.05,.9,.74]:[1.25,.95,.75]);
   if(st===1){b.boxC(Math.hypot(dw,dh)*.86,.12,.05,C.wd2,dx,.27+dh/2,fz+.15,0,0,Math.atan2(dh,dw),.78,.02);b.box(.1,.1,.08,C.dk,dx+dw/2-.2,1.2,fz+.16,0,.6)}
   else{b.box(.08,dh,.12,C.dk,dx,.27,fz+.1,0,.8);for(const q of[-1,1]){const cx=dx+q*dw/4;b.boxC(Math.hypot(dw/2,dh*.5)*.9,.13,.05,C.wh,cx,.3+dh*.33,fz+.16,0,0,q*Math.atan2(dh*.5,dw/2),TI.cream,.02);
     b.box(dw/2-.14,.13,.05,C.wh,cx,.27+dh*.66,fz+.16,0,TI.cream,.02);b.box(dw/2-.14,.13,.05,C.wh,cx,.33,fz+.16,0,TI.cream,.02)}}
   b.box(dw+.5,.12,.7,C.sn,dx,0,fz+.4,0,.8,.04);
   // Fenster, Laterne, Drumherum je Stufe
   if(st===2)win(b,w/2-1.15,1.95,fz+.03,.7,.75,{});
   if(st===3){win(b,w/2-1.3,2.2,fz+.03,.9,.95,{box:true});win(b,-w/2+.95,2.3,fz+.03,.6,.7,{});lantern(b,dx+dw/2+.5,2.3,fz+.32);b.box(.12,.12,.4,C.dk,dx+dw/2+.5,2.82,fz+.18)}
   if(st===1){b.blob(.62,C.st,w/2-.9,.32,fz+.75,1.35,.7,1,[1.08,.98,.62],.2,3);b.blob(.4,C.st,w/2-1.7,.22,fz+.9,1.2,.6,1,[1,.92,.58],.2,4);
    for(const q of[-.22,.22])b.boxC(.07,2.9,.07,C.wd2,-w/2+.55+q,1.42,fz+.42,-.26,0,0,.9,.02);for(let i=0;i<6;i++)b.box(.5,.05,.06,C.wd2,-w/2+.55,.35+i*.44,fz+.72-i*.115,0,.95)}
   if(st>=2){b.box(1,.62,.7,C.st,w/2-.9,0,fz+.8,.15,[1.08,.98,.62],.1);for(const yy of[.2,.44])b.box(1.03,.03,.72,C.wd2,w/2-.9,yy,fz+.8,.15,.8)}
   if(st===3){b.box(.95,.6,.68,C.st,w/2-1.95,0,fz+.85,-.2,[1.04,.95,.6],.1);b.box(.9,.58,.66,C.st,w/2-1.4,.62,fz+.82,.05,[1.1,1,.64],.1);kuebel(b,dx-dw/2-.75,fz+.7,7)}
   if(st===1)kranz(b,w/2-1.15,1.6,fz+.12,.26);else kranz(b,dx,dh*.6,fz+.24,.28);torEcke(b,dx+dw/2+.5,fz+1.05,st);
   if(g===2)barnZwei(b,w,d,h,fz,dx,dw,dh);
   tufts(b,-w/2,w/2,fz+.35,fz+1.1,8,21+st)});
  if(g===2)xR(X,w/2+.95,zc-.2,1.8,3.8);
  if(st===3){X.fx.lamps.push({x:dx+dw/2+.5,y:2.45,z:zc+fz+.45});xPool(X,dx+dw/2+.5,zc+fz+1.7,2.8,.9)}
  X.h=h+P.rise+.7;xR(X,0,zc,w+.4,d+.4);xAO(X,0,zc,w+.6,d+.6,.72);xDirt(X,dx,5.4,3.6,2.4,.5)}
 // Zusätze der höchsten Stufe: Dachreiter mit Wetterfahne, offener Anbau mit Heuballen, Blumenkübel, zweite Laterne
 function barnTop(X,w,d,fz,ry,cr,g){const B=X.B,ax=w/2+1.55,az=-1.4;
  if(g>=7){
  B.box(1.35,1.2,1.35,C.wh,0,ry-.35,0,0,cr,.04);for(const q of[-1,1])for(const u of[-1,1])B.box(.14,1.2,.14,C.dk,q*.64,ry-.35,u*.64,0,[.9,.85,.82],.02);for(const y of[-.3,.76])B.box(1.44,.12,1.44,C.dk,0,ry+y,0,0,[.9,.85,.82],.02);for(const q of[-1,1])for(let i=0;i<4;i++)B.boxC(.06,.06,.8,C.dk,q*.69,ry-.02+i*.19,0,0,0,-q*.5,.6);
  B.cylC(.42,.42,.07,C.dk,0,ry+.28,.69,Math.PI/2,0,0,24,.8);B.cylC(.37,.37,.09,C.wh,0,ry+.28,.69,Math.PI/2,0,0,24,[1,.97,.88]);for(let i=0;i<12;i++){const a=i*Math.PI/6;B.boxC(i%3?.025:.045,.07,.02,C.dk,Math.sin(a)*.29,ry+.28+Math.cos(a)*.29,.745,0,0,-a,.6)}B.boxC(.035,.2,.02,C.dk,.05,ry+.36,.75,0,0,-.6,.6);B.boxC(.028,.27,.02,C.dk,-.09,ry+.36,.75,0,0,.75,.6);
  B.g(new THREE.ConeGeometry(1.2,1,4),C.rf,0,ry+1.38,0,0,Math.PI/4,0,1,1,1,[.9,.86,.84]);for(let i=0;i<4;i++){const a=i*Math.PI/2;for(let k=0;k<3;k++)B.box(1.55-k*.45,.05,1.55-k*.45,C.rf,0,ry+.95+k*.27,0,0,[1,.95,.93],.02)}B.cyl(.03,.03,.9,C.dk,0,ry+1.5,0,5,.7);B.boxC(.8,.04,.04,C.dk,0,ry+2.05,0,0,.5,0,.7);B.cone(.07,.2,C.dk,.38,ry+1.95,-.2,4,.7,0,-Math.PI/2);
  B.blob(.19,C.st,0,ry+2.62,0,1.3,1,.45,[1.35,.95,.25],.15,2,2);B.boxC(.05,.36,.3,C.st,-.25,ry+2.76,0,.4,Math.PI/2,0,[1.35,.95,.25],.02);B.orb(.09,C.st,.21,ry+2.8,0,1,1,.6,[1.35,.95,.25],9);B.boxC(.07,.12,.035,C.rd,.22,ry+2.92,0,0,0,0,1);
  }if(g<9){
  for(const z of[az-1.9,az+1.9])B.box(.2,2.25,.2,C.dk,ax+1.3,0,z,0,[.9,.85,.82],.03);B.box(.16,.16,4.2,C.dk,ax+1.3,2.2,az,0,[.9,.85,.82]);
  B.boxC(3.3,.14,4.5,C.rf,ax-.02,2.62,az,0,0,-.2,[.9,.86,.84],.04);for(let i=0;i<=10;i++)B.cylC(.05,.05,3.25,C.rf,ax-.01,2.71,az-2.15+i*.43,0,0,Math.PI/2-.2,6,[1,.95,.93]);for(let i=0;i<4;i++)B.boxC(3.3,.06,.1,C.dk,ax-.02,2.52,az-1.9+i*1.27,0,0,-.2,.8);
  B.cylC(.56,.56,1,C.st,ax-.35,.56,az-.9,Math.PI/2,0,0,14,[1.08,.98,.62]);B.cylC(.56,.56,1,C.st,ax-.3,.56,az+.35,Math.PI/2,0,0,14,[1.04,.95,.6]);B.cylC(.52,.52,1,C.st,ax-.3,1.5,az-.3,Math.PI/2,0,0,14,[1.1,1,.64]);
  B.box(.9,.6,.66,C.st,ax+.55,0,az+1.1,.2,[1.06,.96,.6],.1);xR(X,ax,az,3.2,4.4)}
  if(g<8)return;
  kuebel(B,-3.3,fz+.75,5);kuebel(B,1.45,fz+.75,6);lantern(B,-2.95,2.45,fz+.32);B.box(.12,.12,.4,C.dk,-2.95,2.98,fz+.18);
  X.fx.lamps.push({x:-2.95,y:2.6,z:fz+.45})}
 // STUFE 9: Seitenflügel aus Klinker und Fachwerk mit eigenem Tor und Giebel (statt des offenen Anbaus)
 function barnFluegel(X,w,fz,cr,bt){const B=X.B,bm=C.dk,ww=4.1,dd=5.8,cx=w/2+ww/2-.05,cz=-1.1,f=dd/2,h1=2.35,h2=1.45,H=.3+h1+h2,gx=.78;
  B.sub(cx,0,cz,0,b=>{b.box(ww+.2,.34,dd+.2,C.sn,0,0,0,0,.74,.06);b.box(ww,h1,dd,C.br,0,.3,0,0,[.95,.9,.86],.03);klinker(b,ww-.1,h1-.1,0,.36,f+.005,12,.38);b.sub(ww/2+.005,0,0,Math.PI/2,c=>klinker(c,dd-.1,h1-.1,0,.36,0,13,.32));b.box(ww+.16,h2,dd+.16,C.wh,0,.3+h1,0,0,cr,.02);
   for(const y of[.25+h1,H-.1])b.box(ww+.24,.2,dd+.24,bm,0,y,0,0,bt);for(let i=0;i<5;i++)b.box(.18,h2,.1,bm,-ww/2+.05+i*(ww-.1)/4,.3+h1,f+.1,0,bt);for(const q of[-1,1])b.boxC(1.5,.14,.09,bm,q*1.5,.3+h1+h2/2,f+.11,0,0,q*.95,bt);
   b.sub(ww/2+.1,0,0,Math.PI/2,c=>{for(let i=0;i<6;i++)c.box(.18,h2,.1,bm,-dd/2+.1+i*(dd-.2)/5,.3+h1,0,0,bt);for(const u of[-1.7,1.7])win(c,u,1.7,-.07,.8,.85,{shut:1});for(const u of[-2.3,0,2.3])c.boxC(1.45,.14,.09,bm,u,.3+h1+h2/2,.01,0,0,u>0?.92:-.92,bt)});
   for(const u of[-.5,.5])win(b,u,.3+h1+h2/2+.05,f+.1,.55,.7,{});
   gableZ(b,0,H+.1,0,ww+.16,dd+.16,2.05,C.wh,cr,C.rf,[.9,.86,.84],.45,{barge:C.wh,wulst:.42,step:.36});const G=(x,y,wd,ht,rz=0)=>b.boxC(wd,ht,.09,bm,x,H+.1+y,f+.12,0,0,rz,bt);G(0,.95,.16,1.75);G(0,.72,2.6,.15);for(const q of[-1,1]){G(q*.95,.36,.14,.72);G(q*.52,1.12,1.05,.12,q*.95)}
   // Rundbogentor
   const s=new THREE.Shape(),a=.85,hb=1.05;s.moveTo(-a,0);s.lineTo(a,0);s.lineTo(a,hb);s.absarc(0,hb,a,0,Math.PI,false);s.lineTo(-a,0);b.g(new THREE.ExtrudeGeometry(s,{depth:.12,bevelEnabled:false,curveSegments:18}),C.sn,gx,.28,f+.02,0,0,0,1.24,1.13,1,[1.05,.98,.87]);b.g(new THREE.ExtrudeGeometry(s,{depth:.08,bevelEnabled:false,curveSegments:18}),C.gn,gx,.3,f+.12,0,0,0,1,1,1,[.95,1,.95]);
   for(let i=0;i<6;i++){const x=-.7+i*.28,hh=hb+Math.sqrt(Math.max(0,a*a-x*x))-.12;b.box(.25,hh,.05,C.gn,gx+x,.32,f+.19,0,i%2?[1.02,1.1,1.02]:[1.1,1.18,1.1],.015)}for(const y of[.6,1.35])b.box(1.55,.13,.05,C.wh,gx,y,f+.235,0,TI.cream,.02);b.boxC(1.6,.12,.05,C.wh,gx,1.02,f+.235,0,0,.4,TI.cream,.02);b.box(2.2,.12,.6,C.sn,gx,0,f+.35,0,.86,.04);
   b.cylC(.56,.56,.95,C.st,ww/2+.75,.56,-1.4,Math.PI/2,0,0,14,[1.08,.98,.62]);b.cylC(.56,.56,.95,C.st,ww/2+.78,.56,-.2,Math.PI/2,0,0,14,[1.04,.95,.6]);efeu(b,ww/2-.05,.3,2.8,f+.18,5,1);kuebel(b,gx+1.35,f+.7,3);tufts(b,-1,ww/2,f+.3,f+.9,5,61)});
  xR(X,cx,cz,ww+.3,dd+.3);xAO(X,cx,cz,ww+.6,dd+.6,.7);xDirt(X,cx+gx,cz+f+1.1,2.6,2,.5)}
 // STUFE 10: runder Speicherturm im Winkel zwischen Scheune und Flügel, Kegeldach mit Wimpel, Wappen
 function barnTurm(X,w,fz,cr,bt){const B=X.B,bm=C.dk,x=w/2+.8,z=fz-.95,r=1.22,h1=3.5,h2=3.9,N=10,y2=.3+h1;
  B.cyl(r+.16,r+.2,.36,C.sn,x,0,z,18,.76);B.cyl(r,r,h1,C.br,x,.3,z,18,[.95,.9,.86]);for(let j=0;j<18;j++)for(let i=0;i<14;i++){const k=((i*7+j*13)%11)/11;if(k>.36)continue;const a=(i+(j%2)*.5)/14*6.283;B.boxC(.5,.15,.03,C.br,x+Math.sin(a)*(r+.0),.42+j*.185,z+Math.cos(a)*(r+.0),0,a,0,[.8+k*.9,.72+k*.8,.7+k*.7],.01)}
  B.cyl(r+.1,r+.1,h2,C.wh,x,y2,z,18,cr);for(const y of[y2-.1,y2+h2*.5,y2+h2-.12])B.cyl(r+.17,r+.17,.2,bm,x,y,z,18,bt);for(let i=0;i<N;i++){const a=(i+.5)/N*6.283,px=x+Math.sin(a)*(r+.12),pz=z+Math.cos(a)*(r+.12);B.boxC(.17,h2,.1,bm,px,y2+h2/2,pz,0,a,0,bt)}
  for(let i=0;i<N;i++){const a=i/N*6.283,q=i%2?1:-1;B.boxC(1.05,.13,.09,bm,x+Math.sin(a)*(r+.06),y2+h2*.25,z+Math.cos(a)*(r+.06),0,a,q*1.02,bt)}
  for(const a of[0,.6283*2,-.6283*2])B.sub(x+Math.sin(a)*(r+.1),0,z+Math.cos(a)*(r+.1),a,b=>win(b,0,y2+h2*.75,-.02,.5,.8,{box:a===0}));B.sub(x,0,z+r,0,b=>{win(b,0,2.15,.0,.55,.8,{});
   // Wappen: Schild mit Hufeisen und Ähre
   const s=new THREE.Shape();s.moveTo(-.36,.42);s.lineTo(.36,.42);s.lineTo(.36,0);s.quadraticCurveTo(.34,-.36,0,-.52);s.quadraticCurveTo(-.34,-.36,-.36,0);s.lineTo(-.36,.42);b.g(new THREE.ExtrudeGeometry(s,{depth:.08,bevelEnabled:false,curveSegments:10}),C.wh,0,y2+.95,.1,0,0,0,1.18,1.16,1,TI.cream);b.g(new THREE.ExtrudeGeometry(s,{depth:.08,bevelEnabled:false,curveSegments:10}),C.gn,0,y2+.95,.14,0,0,0,1,1,1,[.9,1,.9]);b.g(new THREE.TorusGeometry(.17,.042,7,16,Math.PI*1.4),C.st,0,y2+.95,.24,0,0,-2.2+Math.PI*2/3,1,1,1,[1.3,.95,.3])});
  // Kegeldach aus Ziegelreihen
  const yd=y2+h2,R0=r+.46,hd=3,n=12,wi=SEA==='winter';B.cone(R0-.05,hd,C.rf,x,yd-.05,z,20,[.72,.68,.66]);for(let i=0;i<n;i++){const u=i/n,v=(i+1.25)/n,ra=R0*(1-u),rb=R0*Math.max(.03,1-v),y=yd+hd*u;B.g(new THREE.CylinderGeometry(rb,ra,hd*(v-u)*.92,24,1),wi&&i>0?C.wh:C.rf,x,y+hd*(v-u)*.46,z,0,0,0,1,1,1,wi&&i>0?[1.02,1.03,1.06]:i%2?[.74,.68,.66]:[.86,.8,.78]);if(!wi)for(let k=0,m=Math.round(20*(1-u)+4);k<m;k++){const a=(k+(i%2)*.5)/m*6.283,rm=(ra*.72+rb*.28)+.035,t=[.92,1.08,.82,1][(k*3+i)%4];B.boxC(6.283*rm/m*.86,hd/n*1.02,.05,C.rf,x+Math.sin(a)*rm,y+hd/n*.42,z+Math.cos(a)*rm,0,a,0,[t,t*.94,t*.92],.01)}}
  B.orb(.14,C.st,x,yd+hd+.05,z,1,1,1,[1.35,.95,.25],9);B.cyl(.03,.03,1.1,C.dk,x,yd+hd,z,6,.7);B.boxC(.75,.34,.03,C.rd,x+.4,yd+hd+.88,z,0,.25,.06,1,.01);B.boxC(.75,.11,.035,C.wh,x+.4,yd+hd+.88,z,0,.25,.06,1,.005);
  efeu(B,x-.7,.3,2.4,z+r-.12,7,1);feldsteine(B,2,x,z+r+.12,5);xC(X,x,z,r+.25);X.h=12}
 // Feinheiten der großen Fachwerkscheune (Stufe 4 und 5)
 function barnGross(X,st,w,d,h1,h2,fz,bt,cr){const B=X.B,bm=C.dk,H=h1+h2+.3;
  klinker(B,w-.1,h1-.15,0,.38,fz+.005,3,.4);for(const q of[-1,1])B.sub(q*(w/2+.005),0,0,q*Math.PI/2,b=>klinker(b,d-.1,h1-.15,0,.38,0,6+q,.32));B.sub(0,0,-fz-.005,Math.PI,b=>klinker(b,w-.1,h1-.15,0,.38,0,9,.2));
  // Fachwerk auch an den Seiten und hinten, Balkenköpfe unter dem Obergeschoss, Holznägel
  for(const q of[-1,1])B.sub(q*(w/2+.17),0,0,q*Math.PI/2,b=>{for(let z=-3.9;z<=3.91;z+=1.3)b.box(.2,h2,.12,bm,z,h1+.3,0,0,bt);for(let i=0;i<6;i++){if(i===1||i===4)continue;b.boxC(1.5,.16,.1,bm,-3.25+i*1.3,h1+.3+h2/2,.01,0,0,(i%2?1:-1)*1,bt)}for(const x of[-1.95,1.95])win(b,x,h1+1.95,.03,.8,.9,{box:true});win(b,-1.8,2,-.13,.9,.9,{shut:1});win(b,1.8,2,-.13,.9,.9,{shut:1})});
  for(const q of[-1,1])B.sub(q*(w/2+.15),h1+h2+.3,0,q*Math.PI/2,b=>{const R=x=>3.1*(1-Math.abs(x)/4.15);for(const x of[-2.7,-1.35,1.35,2.7])b.box(.18,R(x)-.05,.12,bm,x,.05,0,0,bt);b.box(3.6,.18,.12,bm,0,1.62,0,0,bt);b.box(.18,R(0)-1.75,.12,bm,0,1.7,0,0,bt);for(const u of[-1,1]){b.boxC(1.55,.15,.1,bm,u*2.02,.72,0,0,0,u*-.75,bt);b.boxC(1.5,.15,.1,bm,u*.62,2.05,0,0,0,u*.95,bt)}win(b,0,.85,.03,1,.95,{shut:1,box:true})});
  B.sub(0,0,-fz-.17,Math.PI,b=>{for(let x=-4.6;x<=4.61;x+=1.15)b.box(.2,h2,.12,bm,x,h1+.3,0,0,bt);for(let i=0;i<8;i++)b.boxC(1.45,.16,.1,bm,-4.02+i*1.15,h1+.3+h2/2,.01,0,0,(i%2?1:-1)*.95,bt)});
  for(let x=-4.3;x<=4.31;x+=.86)B.box(.16,.16,.3,bm,x,h1+.12,fz+.12,0,bt,.02);for(let x=-4.6;x<=4.61;x+=1.15)for(const y of[h1+.5,H-.2])B.orb(.028,C.wd,x,y,fz+.235,1,1,.6,1.1,6);
  feldsteine(B,2.6,-3.2,fz+.18,2);feldsteine(B,3.8,2.7,fz+.18,3);rinne(B,w+1.2,0,H+.02,fz+.72,1);
  B.sub(-w/2+.15,0,0,0,b=>efeu(b,0,.3,4.6,fz+.24,1,1));if(st>=5){B.sub(w/2-.1,0,0,0,b=>efeu(b,0,.3,3.4,fz+.24,4,1))}
  const K=(n,x,y,z,ry,s,nei)=>kram(X,n,x,y,z,ry,s,nei);K('harke',1.75,.02,fz+.34,.1,1.15,[-.13,.04]);K('schaufel',1.35,.02,fz+.34,0,1.15,[-.13,-.04]);K('schemel',4.35,0,fz+1.35,.5,.8);kanne(B,-3.55,fz+.8);kanne(B,-4.05,fz+.62,.95);
  if(st<5)return;
  // STUFE 5: Rundbogentor aus Sandstein wie am Kotten, Inschrift, Laternen, zwei Gauben, Uhr im Giebeltürmchen
  const s=new THREE.Shape(),a=1.55,hb=1.35;s.moveTo(-a,0);s.lineTo(a,0);s.lineTo(a,hb);s.absarc(0,hb,a,0,Math.PI,false);s.lineTo(-a,0);
  B.g(new THREE.ExtrudeGeometry(s,{depth:.14,bevelEnabled:false,curveSegments:22}),C.wh,-1,.3,fz+.02,0,0,0,1.16,1.09,1,TI.cream);for(let i=0;i<13;i++){const u=Math.PI*(i+.5)/13;B.boxC(.34,.4,.1,C.sn,-1+Math.cos(u)*1.72,.3+hb+Math.sin(u)*1.72,fz+.16,0,0,u-Math.PI/2,i===6?[1.12,1.04,.9]:[1+(i%2)*.06,.95,.84],.03)}for(const q of[-1,1])for(let y=0;y<4;y++)B.box(y%2?.3:.42,.34,.1,C.sn,-1+q*1.72,.3+y*.35,fz+.11,0,[1+(y%2)*.06,.95,.84],.03);
  B.g(new THREE.ExtrudeGeometry(s,{depth:.1,bevelEnabled:false,curveSegments:22}),C.gn,-1,.33,fz+.12,0,0,0,.97,.97,1,[.95,1,.95]);for(let i=0;i<10;i++){const x=-1.35+i*.3,hh=hb+Math.sqrt(Math.max(0,a*a-x*x))-.18;B.box(.27,hh,.05,C.gn,-1+x,.36,fz+.2,0,i%2?[1.02,1.1,1.02]:[1.1,1.18,1.1],.015)}B.box(.07,2.7,.1,C.dk,-1,.36,fz+.22,0,.7);
  for(const q of[-1,1]){for(const y of[.62,1.62])B.box(1.3,.15,.05,C.wh,-1+q*.76,y,fz+.25,0,TI.cream,.02);B.boxC(1.45,.14,.05,C.wh,-1+q*.76,1.2,fz+.25,0,0,q*.66,TI.cream,.02);for(const y of[.69,1.69])band(B,-1+q*1.12,y-.03,fz+.285,.62,-q);B.cylC(.03,.03,.34,C.dk,-1+q*.14,1.25,fz+.3,0,0,0,8,.7);lantern(B,-1+q*2.25,2.15,fz+.42);B.box(.12,.12,.45,C.dk,-1+q*2.25,2.66,fz+.22)}
  kranz(B,-1,2.12,fz+.3,.3);X.fx.lamps.push({x:1.25,y:2.3,z:fz+.55});
  for(let i=0;i<3;i++)B.box(3.9-i*.35,.09,1-i*.28,C.sn,-1,i*.09,fz+.55-i*.1,0,.86+i*.04,.03);
  // seitliche Gauben
  for(const q of[-1,1]){const x=q*2.85,gy=H+.15;B.box(1.15,1,1.2,C.wh,x,gy,fz-.45,0,cr,.02);for(const u of[-1,1])B.box(.1,1,.08,bm,x+u*.53,gy,fz+.13,0,bt);B.box(1.15,.1,.08,bm,x,gy+.93,fz+.13,0,bt);win(B,x,gy+.5,fz+.14,.6,.62,{box:false});gableZ(B,x,gy+1,fz-.45,1.2,1.25,.55,C.wh,cr,C.rf,[.9,.86,.84],.2,{step:.26,barge:C.dk,wulst:.32})}
  // Lichterkette unter der Traufe
  for(let i=0;i<22;i++){const u=i/21;B.orb(.055,C.gl,-w/2+.2+u*(w-.4),H-.28-.16*Math.sin(u*Math.PI*4)**2,fz+.3,1,1.2,1,[1.3,1.1,.6],8)}}
 function bLager(X,R,g=5){if(R)return barnRuine(X);if(g<=4)return barnSmall(X,[0,1,1,2,3][g],g);const st=g>=8?5:4,B=X.B,w=9,d=8,h1=2.9,h2=2.4,fz=d/2,bm=C.dk,bt=R?[.75,.72,.7]:[.9,.85,.82],cr=R?[.85,.8,.7]:TI.cream;
  B.box(w+.3,.34,d+.3,C.sn,0,0,0,0,.72,.06);B.box(w,h1,d,C.br,0,.3,0,0,R?OLD:[.95,.9,.86],.03);B.box(w+.3,h2,d+.3,C.wh,0,h1+.3,0,0,cr,.02);if(!R)barnGross(X,st,w,d,h1,h2,fz,bt,cr);
  B.box(w+.4,.22,d+.4,bm,0,h1+.25,0,0,bt);B.box(w+.4,.22,d+.4,bm,0,h1+h2+.2,0,0,bt);
  for(let x=-4.6;x<=4.61;x+=1.15)B.box(.2,h2,.12,bm,x,h1+.3,fz+.17,0,bt);
  for(let i=0;i<8;i++){const x=-4.6+i*1.15+.575;if(Math.abs(x)<1)continue;const s=i%2?1:-1;B.boxC(1.45,.16,.1,bm,x,h1+.3+h2/2,fz+.18,0,0,s*.95,bt)}
  B.sub(0,h1+h2+.3,0,Math.PI/2,b=>{gableZ(b,0,0,0,d+.3,w+.3,3.1,C.wh,cr,C.rf,R?ROOF_OLD:[.9,.86,.84],.55,{barge:R?null:C.wh,old:R,wulst:R?0:.46,step:R?.5:.4});
   if(R){roofPatchZ(b,0,0,0,d+.3,3.1,1,.45,-1.5,1.8,2.2,C.dk,.5);roofPatchZ(b,0,0,0,d+.3,3.1,1,.7,2,1.2,1.4,C.lf,[.72,.88,.6]);roofPatchZ(b,0,0,0,d+.3,3.1,-1,.5,.8,1.6,1.9,C.dk,.5)}});
  if(!R&&st<5)for(const q of[-1,1])for(const y of[.62,2.12])band(B,-1+q*1.1,y+.12,fz+.21,.75,-q);
  if(!R){if(st<5){B.box(3.3,2.7,.12,C.wd2,-1,.3,fz+.03,0,1.05);planks(B,3,2.5,.1,C.wd2,-1,.36,fz+.1,10,[1.25,.95,.75]);B.box(.08,2.5,.13,C.dk,-1,.36,fz+.13,0,.8);
   for(const s of[-1,1]){B.boxC(1.75,.14,.06,C.wd,-1+s*.75,1.6,fz+.17,0,0,s*.9,1.1);B.box(1.4,.14,.06,C.wd,-1+s*.75,.75,fz+.17,0,1.1);B.box(1.4,.14,.06,C.wd,-1+s*.75,2.45,fz+.17,0,1.1)}
   kranz(B,-1,1.95,fz+.24,.34)}if(st<5)torEcke(B,1.35,fz+.85,4);
   win(B,2.9,2,fz+.03,.9,.9,{shut:1,box:true});for(const x of[-3.4,3.4])win(B,x,h1+1.95,fz+.2,.8,.9,{box:true});
   B.box(1.8,1.7,1.5,C.wh,0,h1+h2+.3,fz-.2,0,cr,.02);B.box(1.2,1.25,.1,C.wd2,0,h1+h2+.38,fz+.56,0,1.15);gableZ(B,0,h1+h2+2,fz-.2,1.9,1.6,.75,C.wh,cr,C.rf,[.9,.86,.84],.25,{step:.28,barge:C.dk,wulst:.36});for(const q of[-1,1]){B.box(.12,1.7,.08,bm,q*.84,h1+h2+.3,fz+.57,0,bt);B.boxC(.1,.85,.07,bm,q*.68,h1+h2+1.6,fz+.58,0,0,q*.6,bt)}B.box(1.8,.12,.08,bm,0,h1+h2+1.88,fz+.57,0,bt);planks(B,1.14,1.15,.05,C.wd2,0,h1+h2+.43,fz+.6,5,[1.3,1,.8]);for(const y of[.62,1.3])band(B,-.2,h1+h2+y,fz+.65,.7);
   B.box(.22,.22,1.6,C.wd2,0,h1+h2+2.05,fz+.5,0,1);B.cylC(.02,.02,2.6,C.st,0,h1+h2+.85,fz+1.2,0,0,0,4,[.8,.7,.5]);B.boxC(.18,.25,.05,C.dk,0,h1+h2-.45,fz+1.2);
   for(let i=0;i<3;i++)B.blob(.34,C.wh,2.4+i*.55,.3,fz+.75,1,1.2,.9,[.95,.88,.7],.12,i);B.box(.8,.6,.7,C.wd,3.6,0,fz+.9,.2,1,.04);B.box(.7,.5,.6,C.wd,3.5,.6,fz+.9,-.2,.9,.04);
   if(g<10){B.cyl(.42,.38,1,C.wd2,w/2+.55,0,2.4,12,1.1);for(const y of[.25,.75])B.cyl(.44,.44,.06,C.dk,w/2+.55,y,2.4,12,.8);B.cyl(.4,.4,.02,C.sn,w/2+.55,.98,2.4,12,[.5,.65,.8])}
   tufts(B,-4.6,4.6,fz+.35,fz+1.1,10,21);tufts(B,-w/2-.8,-w/2-.2,-3,3,5,22)}
  else{B.box(3.3,2.7,.12,C.dk,-1,.3,fz+.03,0,.45);planks(B,1.5,2.5,.1,C.wd2,-1.75,.36,fz+.1,5,[1,.82,.68]);
   B.sub(.4,0,fz+1.6,.25,b=>{for(let i=0;i<5;i++)b.boxC(.28,.08,2.5,C.wd2,-.6+i*.3,.05,0,0,0,0,[.95,.8,.66],.015)});
   for(const[x,y,ww,hh]of[[-3.4,h1+.9,.7,.8],[2.6,h1+.6,.6,1],[3.8,h1+1.2,.5,.6],[-2,h1+1.5,.5,.5]])B.box(ww,hh,.08,C.dk,x,y,fz+.19,0,.5);
   winRuin(B,2.9,2,fz+.03,.9,.9);B.box(.2,1.6,.2,C.wd2,0,h1+h2+.3,fz+.3,0,.9);B.boxC(.2,.2,1.8,C.wd2,0,h1+h2+1.3,fz+.9,.5,0,0,.9);
   for(let i=0;i<4;i++)B.blob(.45,C.st,2.6+i*.5,.2,fz+.9,1.3,.6,1,[.62,.58,.42],.25,i);boards(B,-4.4,4.4,fz+.5,fz+2.4,6,23);nettles(B,-4.8,4.8,fz+.3,fz+1.3,7,24);nettles(B,-w/2-.9,-w/2-.1,-3.5,3.5,4,25)}
  if(!R&&g>=6)barnTop(X,w,d,fz,h1+h2+.3+3.1,cr,g);if(!R&&g>=9)barnFluegel(X,w,fz,cr,bt);if(!R&&g>=10)barnTurm(X,w,fz,cr,bt);X.h=R||g<7?9:11;xR(X,0,0,w+.4,d+.4);if(!R)xC(X,w/2+.55,2.4,.5);xAO(X,0,0,w+.6,d+.6,.75);xDirt(X,-1,fz+1.5,4,2.6,R?.7:.5);if(!R)xPool(X,-1,fz+1.6,2.6,.55)}

 // Pflaster aus runden Feldsteinen (Fläche x0..x1, z0..z1), im Winter liegt nur am Rand Schnee darauf
 function pflaster(B,x0,x1,z0,z1,sd=1){seed(sd*11+5);const st=.27,nz=Math.max(1,Math.round((z1-z0)/st)),nx=Math.round((x1-x0)/st);for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const rand=(i===0||i===nx-1)&&rnd()<.4;if(rand)continue;const k=.8+rnd()*.32;B.orb(.15,C.sn,x0+(i+.5+(j%2)*.4)*(x1-x0)/nx+(rnd()-.5)*.05,.005,z0+(j+.5)*(z1-z0)/nz+(rnd()-.5)*.05,.92+rnd()*.2,.26,.9+rnd()*.15,[k,k*.96,k*.88],8)}}
 // Preisschildchen aus Schiefer
 const preis=(B,x,y,z)=>{B.boxC(.24,.16,.02,C.wd2,x,y,z,-.18,0,0,1.15,.008);B.boxC(.2,.12,.022,C.dk,x,y,z+.004,-.18,0,0,1.2,.005);for(let i=0;i<2;i++)B.boxC(.12-i*.04,.015,.01,C.wh,x,y+.025-i*.045,z+.018-i*.008,-.18,0,0,.95)};
 // Zwiebelzopf und Kräuterbund zum Aufhängen
 const zopf=(B,x,y,z)=>{B.cylC(.012,.012,.6,C.st,x,y-.28,z,0,0,0,5,[.9,.75,.5]);for(let i=0;i<8;i++)B.orb(.06,C.wd,x+(i%2?.045:-.045),y-.14-i*.055,z+.03+(i%3)*.012,1,1.08,1,[[1.25,.85,.5],[1.15,.7,.42],[1.3,1.12,.95]][i%3],8);B.boxC(.09,.07,.05,C.rd,x,y-.06,z+.03,0,0,0,1,.02)};
 const kraeuter=(B,x,y,z,t=[.85,1.05,.75])=>{for(let i=0;i<7;i++)B.boxC(.022,.36,.022,C.lf,x+(i-3)*.02,y-.24,z,(i%3-1)*.14,0,(i-3)*.09,t,.008);B.boxC(.07,.05,.07,C.st,x,y-.09,z,0,0,0,[1,.85,.55],.02);if(SEA==='sommer'||SEA==='fruehling')for(let i=0;i<5;i++)B.orb(.03,C.wh,x+(i-2)*.05,y-.42+(i%2)*.04,z+.02,1,1.3,1,[.6,.42,.95],6)};
 // Brot: runder Laib mit Schnitten, langes Brot
 const laib=(B,x,y,z,k=1,lang)=>{B.orb(.15*k,C.wd,x,y+.07*k,z,lang?1.75:1.05,.7,1,[1.05,.72,.42],12);for(let i=-1;i<2;i++)B.boxC(.022*k,.02,.17*k,C.wh,x+i*(lang?.11:.06)*k,y+.17*k-Math.abs(i)*.012,z,0,.5,0,[1,.86,.62],.008)};
 // BACKHAUS: Klinker, Ziegeldach, Ofenkuppel hinten, Ofenmaul vorn mit Glut
 // STUFE 5: Anbau mit Brotregal unter eigenem Dach, Gaube mit Fenster, Lichterkette
 function ofenAnbau(X,w,fz){const B=X.B,DK=[.9,.85,.82],x=-w/2-.78,zf=fz-.35,T=[[1.05,.72,.42],[1.12,.8,.5],[.98,.66,.38]];
  B.box(1.6,.2,2.6,C.sn,x,-.02,zf-1.25,0,.8,.04);B.box(1.5,.85,.12,C.br,x,.15,zf-1.35,0,[.98,.92,.88],.02);B.box(1.5,1.3,.1,C.wh,x,1,zf-1.35,0,TI.cream,.02);B.sub(-w/2-1.52,0,zf-.68,-Math.PI/2,b=>{b.box(1.4,.85,.14,C.br,0,.15,0,0,[.98,.92,.88],.02);b.box(1.4,1.15,.1,C.wh,0,1,0,0,TI.cream,.02);for(const u of[-.65,0,.65])b.box(.13,1.15,.1,C.dk,u,1,.04,0,DK,.02);b.box(1.44,.13,.1,C.dk,0,.95,.04,0,DK,.02);for(const u of[-1,1])b.boxC(.95,.1,.09,C.dk,u*.33,1.56,.04,0,0,u*1.05,DK,.02)});
  for(const q of[-1,1])B.box(.15,2.05,.15,C.dk,x+q*.7,.12,zf+.02,0,DK,.02);B.box(1.6,.15,.15,C.dk,x,2.08,zf+.02,0,DK,.02);
  B.boxC(1.95,.12,2.1,C.rf,x-.08,2.46,zf-.6,0,0,.3,[.74,.68,.66],.03);for(let i=0;i<5;i++)B.boxC(.48,.08,2.1,C.rf,x+.72-i*.4,2.76-i*.124,zf-.6,0,0,.37,i%2?[.98,.92,.9]:[1.06,1,.97],.03);
  // Regal: drei Böden voller Brot, unten Holz
  planks(B,1.3,1.75,.05,C.wd,x,.2,zf-.62,6,[1.02,.88,.7]);for(const q of[-1,1])B.box(.07,1.8,.5,C.wd2,x+q*.6,.18,zf-.4,0,1.05,.02);for(let k=0;k<3;k++){const y=.72+k*.42;B.box(1.25,.05,.5,C.wd,x,y,zf-.38,0,1.12,.015);for(let i=0;i<4-(k===1?1:0);i++)laib(B,x-.44+i*(k===1?.43:.29),y+.05,zf-.32,k===1?.95:.9,k===1)}
  for(let r=0;r<2;r++)for(let i=0;i<5-r;i++)B.cylC(.1,.105,.5,C.wd2,x-.44+i*.22+r*.11,.28+r*.18,zf-.38,Math.PI/2,0,0,8,[1.05,.95,.8]);
  // goldene Brezel als Wetterfahne auf dem First
  B.cyl(.03,.03,.75,C.dk,0,4.5,1.2,6,.7);B.sub(0,5.45,1.2,.5,b=>{for(const q of[-1,1])b.g(new THREE.TorusGeometry(.13,.045,7,14),C.st,q*.135,.03,0,0,0,0,1,1.05,1,[1.35,.95,.3]);b.g(new THREE.TorusGeometry(.235,.045,7,16,Math.PI),C.st,0,0,0,0,0,Math.PI,1,.85,1,[1.35,.95,.3])});
  for(let i=0;i<13;i++){const u=i/12;B.orb(.05,C.gl,-1.95+u*2.06,1.84-.13*Math.sin(u*Math.PI*2)**2,fz+1.12,1,1.2,1,[1.3,1.1,.6],8)}
  lantern(B,x-.7,1.5,zf+.28);xR(X,x,zf-.6,1.7,2)}
 function bOfen(X,R,L=4){const B=X.B,w=3.8,d=3.2,H=2.4,fach=L>=3;
  if(R){B.box(w+.3,.3,d+.3,C.sn,0,0,0,0,.72,.05);B.box(w,H*.8,d,C.br,0,.25,0,0,OLD,.03);
   B.boxC(2.6,.14,d+.5,C.rf,-.85,H*.8+.95,0,0,0,.62,ROOF_OLD,.03);B.boxC(1.5,.12,1.4,C.rf,1.6,.2,.9,.3,.4,-.5,ROOF_OLD,.03);B.boxC(.9,.08,1.1,C.dk,-.8,H*.8+1.05,-.4,0,0,.62,.5)}
  else{
   // BACKHAUS: Klinkersockel, Fachwerk mit hellen Gefachen, Ziegeldach mit Schornstein, Vordach über dem Ofenmund
   const DK=[.9,.85,.82],fz=d/2,bk=(x,y,ww,h,z=fz+.03,rz=0)=>B.boxC(ww,h,.1,C.dk,x,y,z,0,0,rz,DK,.02),bs=(z,y,L,h,s,rx=0)=>B.boxC(.1,h,L,C.dk,s*(w/2+.02),y,z,rx,0,0,DK,.02);
   B.box(w+.3,.22,d+.3,C.sn,0,-.02,0,0,.78,.05);B.box(w,1.05,d,C.br,0,.18,0,0,[.98,.92,.88],.03);if(fach)B.box(w-.06,1.45,d-.06,C.wh,0,1.2,0,0,TI.cream,.02);else{B.box(w-.02,1.5,d-.02,C.br,0,1.18,0,0,[.98,.92,.88],.03);klinker(B,w-.1,2.3,0,.3,fz+.004,21,.36);for(const q of[-1,1])B.sub(q*(w/2+.004),0,0,q*Math.PI/2,b=>klinker(b,d-.1,2.3,0,.3,0,22+q,.32));B.box(w+.06,.14,d+.06,C.wd2,0,2.5,0,0,1,.02)}
   if(fach){for(const y of[1.26,2.56]){bk(0,y,w+.06,.16);B.boxC(w+.06,.16,.1,C.dk,0,y,-fz-.03,0,0,0,DK,.02);for(const s of[-1,1])bs(0,y,d+.06,.16,s)}
   for(const x of[-1.83,-.02,1.83])bk(x,1.9,.15,1.25);for(const x of[-1.83,-.6,.6,1.83])B.boxC(.15,1.25,.1,C.dk,x,1.9,-fz-.03,0,0,0,DK,.02);for(const s of[-1,1]){for(const z of[-1.5,-.5,.5,1.5])bs(z,1.9,.15,1.25,s);bs(-1,1.9,.12,1.35,s,.68);bs(1,1.9,.12,1.35,s,-.68)}}
   B.sub(0,2.62,0,0,b=>{gableZ(b,0,0,0,w+.06,d+.06,1.62,fach?C.wh:C.br,fach?TI.cream:[.98,.92,.88],C.rf,L===1?[.86,.8,.76]:[.98,.92,.9],.42,{barge:L===1?C.wd2:C.wh});if(fach)for(const z of[1,-1]){const zz=z*(fz+.06);b.boxC(.14,1.4,.09,C.dk,0,.7,zz,0,0,0,DK,.02);b.boxC(2.1,.13,.09,C.dk,0,.68,zz,0,0,0,DK,.02);for(const q of[-1,1]){b.boxC(.12,.85,.09,C.dk,q*.95,.32,zz,0,0,0,DK,.02);b.boxC(.11,.95,.08,C.dk,q*.5,.32,zz,0,0,q*.86,DK,.02)}}});
   // Brezel-Schild im Giebel
   if(L>=2)B.cylC(.36,.36,.08,C.wd2,0,3.32,fz+.16,Math.PI/2,0,0,20,1);if(L>=2)B.cylC(.31,.31,.1,C.wh,0,3.32,fz+.16,Math.PI/2,0,0,20,TI.cream);if(L>=2)for(const q of[-1,1])B.g(new THREE.TorusGeometry(.095,.034,7,14),C.wd,q*.1,3.35,fz+.235,0,0,0,1,1.05,1,[1.15,.78,.42]);if(L>=2)B.g(new THREE.TorusGeometry(.17,.034,7,14,Math.PI),C.wd,0,3.32,fz+.235,0,0,Math.PI,1,.8,1,[1.15,.78,.42]);
   // gemauerter Kuppelofen hinten, Schornstein
   B.orb(1.2,C.br,0,.75,-fz-.05,1.05,.95,.75,[.98,.9,.86],14);B.box(2.3,.75,.85,C.sn,0,0,-fz-.35,0,[.9,.86,.8],.05);
   const kh=L===1?1.15:L>=5?2.6:2.2;B.box(.7,kh,.7,C.br,.85,2.7,-.55,0,[.95,.88,.84],.03);if(L>=2)B.box(.86,.16,.86,C.sn,.85,2.66+kh,-.55,0,.9,.03);B.box(.34,.12,.34,C.dk,.85,2.66+kh+(L>=2?.12:.0),-.55,0,.4);if(L>=5){for(const q of[-1,1])for(const u of[-1,1])B.box(.1,.34,.1,C.br,.85+q*.3,2.8+kh,-.55+u*.3,0,.9);B.boxC(.92,.09,.92,C.rf,.85,3.2+kh,-.55,0,0,0,1,.03)}
   // Ofenmund links: Rundbogen aus Sandstein, Glut, eiserne Klappe, Ofenbank
   const ox=-.92,s=new THREE.Shape();s.moveTo(-.5,0);s.lineTo(.5,0);s.lineTo(.5,.3);s.absarc(0,.3,.5,0,Math.PI,false);s.lineTo(-.5,0);
   B.box(1.55,1.62,.3,C.br,ox,.2,fz+.1,0,[1,.93,.88],.03);B.g(new THREE.ExtrudeGeometry(s,{depth:.1,bevelEnabled:false,curveSegments:14}),C.sn,ox,.82,fz+.22,0,0,0,1.24,1.2,1,[1,.95,.86]);B.g(new THREE.ExtrudeGeometry(s,{depth:.06,bevelEnabled:false,curveSegments:14}),C.dk,ox,.88,fz+.29,0,0,0,1,1,1,.32);
   for(let i=0;i<5;i++)B.orb(.09,C.gl,ox-.28+i*.14,.93,fz+.34,1,.7,.5,[1.3,.55,.16],6);B.boxC(.62,.78,.05,C.dk,ox+.78,1.26,fz+.55,0,-1.05,0,.75);B.box(1.8,.15,.85,C.sn,ox,.68,fz+.45,0,[.98,.94,.86],.04);for(const q of[-1,1])B.box(.22,.68,.62,C.br,ox+q*.66,0,fz+.42,0,.95,.03);
   for(let i=0;i<6;i++)B.cylC(.085,.09,.5,C.wd2,ox-.34+i*.135,.12+(i%2)*.15,fz+.36,Math.PI/2,.1,0,7,[1.05,.95,.8]);
   // Vordach auf Pfosten
   if(L>=3){for(const q of[-1,1]){B.box(.14,1.9,.14,C.wd2,ox+q*.98,0,fz+1.02,0,1.05,.03);B.boxC(.1,.6,.1,C.wd2,ox+q*.98,1.72,fz+.81,.75,0,0,1.05,.02)}B.box(2.2,.14,.14,C.wd2,ox,1.86,fz+1.02,0,1.05,.03);
   for(let i=0;i<4;i++){const u=i*.37;B.boxC(2.45,.09,.44,C.rf,ox,2.56-u*.42,fz+.12+u*.86,.42,0,0,i%2?.98:1.06,.035)}}
   // Tür rechts, Fenster, Laterne
   const tp=L===1?C.wd2:C.gn;B.box(1.12,1.98,.12,L===1?C.wd2:C.wh,1.02,.16,fz+.02,0,L===1?.8:TI.cream,.03);B.box(.92,1.84,.1,tp,1.02,.18,fz+.07,0,[.95,1,.95],.02);planks(B,.88,1.74,.05,tp,1.02,.22,fz+.12,5,L===1?[1.2,.98,.78]:[1.05,1.12,1.05]);B.boxC(.42,.42,.06,C.gl,1.02,1.62,fz+.14,0,0,Math.PI/4,TI.cream);B.box(.04,.5,.08,C.wh,1.02,1.37,fz+.15,0,1);B.box(.5,.04,.08,C.wh,1.02,1.6,fz+.15,0,1);B.orb(.05,C.dk,.72,1.02,fz+.18,1,1,1,1.2,8);B.box(1.3,.14,.55,C.sn,1.02,-.01,fz+.34,0,.9,.04);
   if(L>=2){lantern(B,1.78,1.55,fz+.3);B.box(.08,.08,.34,C.dk,1.78,2.06,fz+.18);X.fx.lamps.push({x:1.78,y:1.7,z:fz+.4})}for(const q of[-1,1])if(L<5||q>0)B.sub(q*(w/2+.02),0,0,q*Math.PI/2,b=>win(b,0,1.96,.02,.72,.72,{box:L>=4}));if(L>=5)ofenAnbau(X,w,fz);B.sub(0,0,-fz,Math.PI,b=>win(b,1.25,1.95,.02,.6,.62,{}));
   // Holzstapel links, Brotschieber, Mehlsäcke, Tisch mit Broten
   if(L<5)for(let r=0;r<(L===1?2:4);r++)for(let i=0;i<5-r;i++)B.cylC(.125,.13,.95,C.wd,-w/2-.62,.13+r*.22,-1.25+i*.26+r*.13,Math.PI/2,Math.PI/2,0,8,[[1.05,.95,.8],[.95,.84,.7]][(r+i)%2]);if(L<5)for(const z of[-1.42,-.05])B.box(.1,L===1?.55:1.05,.1,C.wd2,-w/2-.62,0,z,0,1);
   B.cylC(.025,.025,2.1,C.wd,ox-1.06,1.05,fz+.34,-.12,0,.05,6,1.1);B.boxC(.34,.42,.03,C.wd,ox-1.12,2.14,fz+.21,-.12,0,.05,1.15,.02);
   if(L>=2)for(let i=0;i<2;i++){B.blob(.3,C.wh,1.85+i*.42,.3,fz+.5+i*.12,.8,1.05,.7,[1,.95,.82],.12,i+3,2);B.orb(.1,C.wh,1.85+i*.42,.66,fz+.5+i*.12,1,.7,1,[.98,.9,.75],7)}
   // Tischchen mit frischem Brot, Kräuterbunde unter dem Vordach, Pflaster vor Ofen und Tür
   if(L>=4)B.sub(-w/2-.55-(L>=5?.15:0),0,fz+.12+(L>=5?.5:0),.1,b=>{for(const q of[-1,1])for(const u of[-1,1])b.box(.07,.68,.07,C.wd2,q*.36,0,u*.2,0,1.05,.02);b.box(.92,.06,.58,C.wd,0,.68,0,0,1.1,.02);b.box(.5,.02,.62,C.wh,0,.735,0,0,TI.cream,.008);for(const u of[-1,1])b.box(.5,.16,.015,C.wh,0,.59,u*.31,0,TI.cream,.005);for(const u of[-1,1])b.box(.5,.03,.018,C.rd,0,.62,u*.313,0,1,.005);laib(b,-.2,.75,.1,1);laib(b,.14,.75,.12,.9,1);laib(b,.12,.75,-.12,1,1);laib(b,-.2,.75,-.14,.85);laib(b,-.03,.9,0,.9)});
   if(L>=3){for(const[q,t]of[[-.6,0],[0,1],[.6,0]])t?zopf(B,ox+q,1.86,fz+1.02):kraeuter(B,ox+q,1.9,fz+1.02);pflaster(B,-2,1.75,fz+.62,fz+1.75,6)}
   if(L<3);else if(SEA==='winter')tanne(B,.2,fz+.62,1.15);else if(SEA==='herbst'){kuerbis(B,.22,fz+.5,.24);kuerbis(B,.46,fz+.86,.16)}else kram(X,'topf',.2,0,fz+.55,0,1);if(L>=3&&(SEA==='fruehling'||SEA==='sommer'))kram(X,'lavendel',.2,.23,fz+.55,.7,SEA==='sommer'?1.05:.8);
   if(L>=2)kranz(B,1.02,1.12,fz+.2,.19);if(L<5)kram(X,'kiste',-w/2-.55,0,.95,1.5,.9);if(SEA==='herbst'&&L<5)kram(X,'kuerbisk',-w/2-.55,.28,.95,.4,.8);kram(X,'schemel',-2.2,0,fz+.75,.3,.75);
   tufts(B,2,2.3,-1.3,1.2,4,31);tufts(B,-2.1,-1.95,.2,1.4,2,33)}
  if(R){B.orb(1.25,C.sn,0,.6,-1.55,1.05,.7,1,[.82,.78,.7],10);B.box(2.4,.65,1.2,C.sn,0,0,-1.55,0,[.9,.84,.74],.05);const s=new THREE.Shape();s.moveTo(-.55,0);s.lineTo(.55,0);s.lineTo(.55,.45);s.absarc(0,.45,.55,0,Math.PI,false);s.lineTo(-.55,0);
   B.g(new THREE.ExtrudeGeometry(s,{depth:.1,bevelEnabled:false,curveSegments:10}),C.sn,0,.75,d/2+.01,0,0,0,1.25,1.2,1,[.85,.8,.75]);B.g(new THREE.ExtrudeGeometry(s,{depth:.08,bevelEnabled:false,curveSegments:10}),C.dk,0,.82,d/2+.05,0,0,0,1,1,1,.4);B.box(1.7,.16,.5,C.sn,0,.62,d/2+.2,0,.85,.03);
   B.boxC(.75,.95,.05,C.dk,.6,.2,d/2+.7,-1.4,.3,0,.6);B.box(.8,.7,.1,C.dk,-1.3,1,d/2+.01,0,.45);B.box(.6,.5,.1,C.dk,-.6,.5,-d/2-.02,0,.4);
   rubble(B,-2.5,2.5,d/2+.3,d/2+1.8,12,32);boards(B,-2.5,2.2,-d/2-.4,d/2+1.6,4,33);nettles(B,-2.6,2.6,d/2+.2,d/2+1.2,5,34)}
  X.h=5;xR(X,0,0,w+.4,d+.6);if(!R){xR(X,-.92,d/2+.5,2.2,1.2);xR(X,-w/2-.55,d/2+.12,1,.7)}xAO(X,0,0,w+.8,d+.8,.7);xDirt(X,0,d/2+1.4,3.4,2,.55);
  if(!R){X.fx.smoke.push({x:.85,y:L===1?4.1:L>=5?6.1:5.2,z:-.55,k:.8,busy:1});X.fx.ember={x:-.92,y:.98,z:d/2+.45};xPool(X,-.92,d/2+.8,2.2,.6);xPool(X,1.5,d/2+1,2.2,.6);X.fx.loaves=[[-1.48,d/2+.68],[-1.08,d/2+.7],[-.68,d/2+.68]]}}
 // HOFSTAND mit gestreifter Markise, Schild „Hofladen“; Waren auf 6 Plätzen (Instanzen)
 function bStand(X,R,L=3){const B=X.B,w=4.2;
  // Stufe 1: Tisch mit Tuch und Handschild. 2: Holzstand mit heller Plane. 3: rot-weiße Markise. 4: Rückwandregal, Laternen, Lichterkette. 5: kleiner Hofladen aus Fachwerk mit Ziegeldach
  if(!R){const kiste=(x,z,ry,fill)=>{kram(X,'kiste',x,.02,z,ry,.95);if(fill===0)for(let i=0;i<7;i++)B.orb(.115,C.rd,x-.31+(i%4)*.19,.47+(i>3?.08:0),z-.05+(i%2)*.14,1,.95,1,i%3?1:[1.05,.85,.4],8);
     else if(fill===1){if(SEA==='herbst')for(let i=0;i<3;i++)kram(X,i%2?'kuerbis':'kuerbisk',x-.26+i*.27,.34,z,i*1.9,.5);else for(let i=0;i<5;i++)kram(X,'moehre',x-.26+i*.13,.42+(i%2)*.05,z,1.5+(i%3)*.12,.9)}
     else for(let i=0;i<6;i++)B.blob(.14,C.lf,x-.29+(i%3)*.27,.47+(i>2?.07:0),z-.08+(i%2)*.16,1,.85,1,[[.62,.85,.8],[.7,.95,.75]][i%2],.3,i+2,1)};
   const tafel=x=>{B.sub(x,0,.75,-.3,b=>{b.boxC(.8,1,.06,C.wd,0,.62,0,-.22,0,0,1.1,.02);b.boxC(.05,1.2,.05,C.wd2,0,.55,-.3,.3,0,0,1)});signQuad(X.signs,4,.7,.86,x,.62,.75,-.3,-.22,0,.045)};
   X.fx.slots=[];
   if(L===1){const t=3.3;for(const q of[-1,1])for(const z of[-.35,.35]){B.boxC(.1,.98,.1,C.wd2,q*(t/2-.22),.47,z,0,0,q*.1,1.05,.02)}B.box(t,.08,1,C.wd,0,.92,0,0,1.08,.02);B.box(t+.12,.035,1.12,C.wh,0,1,0,0,TI.cream,.01);
    for(let i=0;i<14;i++)B.box((t+.12)/14-.004,.3,.02,i%2?C.wh:C.gn,-(t+.12)/2+(i+.5)*(t+.12)/14,.72,.57,0,i%2?TI.cream:[1.15,1.35,1.15]);
    for(let i=0;i<5;i++)X.fx.slots.push([-1.3+i*.65,1.05,.12]);kiste(-.7,.95,.08,1);kram(X,'korb',.35,0,.95,.4,1);tafel(t/2+.6);kram(X,'hocker',-.2,0,-.95,.4,1);
    B.cyl(.045,.055,2.75,C.wd2,-t/2-.15,0,-.3,8,1);B.sub(-t/2-.15,2.35,-.3,.12,b=>{b.box(.95,.42,.05,C.wd,.42,0,0,0,1.1,.02)});signQuad(X.signs,2,.86,.3,-t/2+.27,2.56,-.315,.12)}
   else{
    B.box(w,1,1.2,C.wd,0,0,0,0,1.05,.04);planks(B,w-.1,.9,.06,C.wd2,0,.04,.62,14,[1.15,1,.85]);B.box(w+.2,.1,1.4,C.wd2,0,1,0,0,1.15,.03);B.box(w-.2,.18,.32,C.wd2,0,1.0,.52,0,1.2,.02);B.boxC(w-.2,.05,.36,C.wd,0,1.19,.52,0,0,0,1.15);
    B.box(w+.5,.12,1.7,C.wd,0,0,.1,0,[.85,.78,.7],.02);for(let i=0;i<9;i++)B.box((w+.5)/9-.02,.02,1.7,C.wd,-(w+.5)/2+(i+.5)*(w+.5)/9,.12,.1,0,[.95,.86,.76]);
    for(let i=0;i<6;i++)X.fx.slots.push([-1.75+i*.7,1.22,.5]);if(L>=3){for(let i=0;i<[2,4,6][L-3];i++)X.fx.slots.push([-1.75+i*.7+(L===3?1.4:L===4?.7:0),1.62,-.28]);B.box(w-.1,.07,.42,C.wd,0,1.54,-.28,0,1.12,.02);for(const q of[-1,0,1])B.box(.07,.5,.36,C.wd2,q*(w/2-.15),1.05,-.28,0,1.05,.02)}
    if(L<5)for(const sx of[-1,1])for(const sz of[-.55,.55])B.box(.14,2.65,.14,C.wd2,sx*(w/2+.02),0,sz,0,1.1);
    if(L===2){for(let i=0;i<9;i++){const x=-w/2-.1+(i+.5)*(w+.2)/9;B.boxC((w+.2)/9,.05,1.5,C.wh,x,2.62+(i%2)*.015,-.1,-.24,0,0,TI.cream,.02);B.boxC((w+.2)/9-.02,.22,.03,C.wh,x,2.32-(i%2)*.03,.64,0,0,0,[.98,.92,.8],.01)}for(const q of[-1,1])B.boxC(.09,.7,.09,C.wd2,q*(w/2-.26),2.34,.55,0,0,-q*.75,1.05,.02);B.sub(0,2.75,.45,0,b=>{b.box(1.75,.5,.06,C.wd,0,0,0,0,1.08,.02)});signQuad(X.signs,2,1.6,.44,0,3,.49,0)}
    if(L===3||L===4){for(let i=0;i<7;i++){const x=-w/2-.1+(i+.5)*(w+.2)/7,cc=i%2?C.wh:C.rd;B.boxC((w+.2)/7,.08,1.25,cc,x,2.62,-.2,-.3,0,0,1,.02);B.cylC(.2,.2,(w+.2)/7-.02,cc,x,2.4,.42,0,0,Math.PI/2,14,1)}
     B.box(w+.3,.5,.08,C.wd2,0,2.72,-.62,0,1.1,.02);B.box(2.1,.72,.08,C.wd2,0,2.7,-.66,0,1.15,.02);signQuad(X.signs,2,1.9,.6,0,3.06,-.56,0)}
    if(L===4){planks(B,w-.05,1.6,.05,C.wd,0,1.05,-.56,15,[1.02,.9,.74]);for(const q of[-1,1])efeu(B,q*(w/2+.06),.2,2.5,.66,q+3,1)}
    if(L===5){const DK=[.9,.85,.82],hh=2.62;for(const q of[-1,1]){B.box(.16,hh-.1,1.42,C.wh,q*(w/2+.02),.12,-.02,0,TI.cream,.02);B.box(.2,.62,1.46,C.br,q*(w/2+.02),.1,-.02,0,[.95,.9,.86],.02);B.sub(q*(w/2+.125),0,-.02,q*Math.PI/2,b=>klinker(b,1.4,.55,0,.14,0,5+q,.5));for(const y of[.8,1.7,hh-.1])B.box(.2,.12,1.46,C.dk,q*(w/2+.025),y,-.02,0,DK,.02);for(const z of[-.68,0,.64])B.box(.2,hh-.7,.13,C.dk,q*(w/2+.025),.75,z,0,DK,.02);B.boxC(.19,1.05,.1,C.dk,q*(w/2+.03),2.12,-.34,q*.7,0,0,DK,.02);B.box(.2,hh,.2,C.dk,q*(w/2+.02),.05,.68,0,DK,.03);B.boxC(.1,.75,.12,C.dk,q*(w/2-.32),hh-.35,.7,0,0,-q*.78,DK,.02)}
     B.box(w,hh-.2,.1,C.wh,0,.15,-.68,0,TI.cream,.02);planks(B,w-.15,1.35,.05,C.wd,0,1.1,-.6,15,[1.02,.9,.74]);B.box(w+.36,.22,.22,C.dk,0,hh-.12,.7,0,DK,.03);
     B.sub(0,hh+.08,0,Math.PI/2,b=>gableZ(b,0,0,0,1.75,w+.3,1.05,C.wh,TI.cream,C.rf,[.98,.92,.9],.34,{step:.32,barge:C.wh,wulst:.4}));for(const q of[-1,1])B.boxC(.05,.9,.1,C.dk,q*(w/2+.34),hh+.5,0,0,0,0,DK,.01);
     for(let i=0;i<14;i++){const u=i%2?C.wh:C.rd;B.boxC((w+.1)/14,.05,.62,u,-(w+.1)/2+(i+.5)*(w+.1)/14,hh-.32,1.02,.42,0,0,1,.01);B.cylC(.09,.09,(w+.1)/14-.01,u,-(w+.1)/2+(i+.5)*(w+.1)/14,hh-.46,1.3,0,0,Math.PI/2,9,1)}
     B.sub(0,hh+.12,1.02,0,b=>{b.box(2.15,.66,.09,C.wd2,0,0,0,0,1.1,.03);for(const q of[-1,1])b.box(.07,.45,.5,C.wd2,q*.85,0,-.25,0,1,.02)});signQuad(X.signs,2,1.95,.54,0,hh+.45,1.075,0);
     B.cyl(.03,.03,.5,C.dk,1.5,hh+1.35,0,6,.7);B.blob(.13,C.st,1.5,hh+1.95,0,1.3,1,.45,[1.3,.92,.25],.15,2,2);for(const q of[-1,1])efeu(B,q*(w/2+.1),.25,2.2,.84,q+3,1)}
    if(L===3||L===4)for(const q of[-1,1])B.blob(.24,C.lf,q*(w/2+.05),2.72,.5,1,1.3,.7,LAUB(),.25,q+4,1);
    if(L<5||SEA!=='winter')for(let i=0;i<11;i++){const u=i/10,x=-w/2+u*w,y=(L===5?2.1:2.28)-.2*Math.sin(u*Math.PI),g=new THREE.Shape();g.moveTo(-.11,0);g.lineTo(.11,0);g.lineTo(0,-.24);if(L>=3)B.g(new THREE.ExtrudeGeometry(g,{depth:.02,bevelEnabled:false}),[C.rd,C.wh,C.gn][i%3],x,y,L===5?.76:.62,0,0,0,1,1,1,[1,TI.cream,[1.1,1.25,1.1]][i%3])}
    if(L>=4)for(let i=0;i<13;i++){const u=i/12;B.orb(.05,C.gl,-w/2+u*w,(L===5?2.2:2.36)-.14*Math.sin(u*Math.PI*2)**2,L===5?.82:.7,1,1.2,1,[1.3,1.1,.6],8)}
    lantern(B,2.25+(L===5?.12:0),1.95,L===5?.98:.45);B.box(.05,.4,.05,C.dk,2.25+(L===5?.12:0),2.35,L===5?.98:.45);if(L>=4){lantern(B,-2.25-(L===5?.12:0),1.95,L===5?.98:.45);B.box(.05,.4,.05,C.dk,-2.25-(L===5?.12:0),2.35,L===5?.98:.45);X.fx.lamps.push({x:-2.25,y:2,z:.6})}
    const z1=L===5?1.12:.98;kiste(-1.35,z1,.06,0);kiste(L>=3?-.4:1.2,z1,-.05,L>=3?1:2);kram(X,'korb',.45,.02,z1,.4,1);if(L>=3)kiste(1.35,z1,.1,2);
    for(const x of L>=3?[-1.35,-.4,1.35]:[-1.35,1.2])preis(B,x,.5,z1+.36);if(L>=3)for(const q of[-1,1])(q<0?zopf:kraeuter)(B,q*(w/2-.22),L===5?2.36:2.3,L===5?.86:.66);if(L>=4)pflaster(B,-w/2-.2,w/2+.4,L===5?.8:.7,L===5?1.75:1.6,L);tafel(w/2+.75);B.box(.7,.45,.5,C.wd,-w/2-.65,0,.6,.2,1,.03);B.box(.6,.4,.5,C.wd,-w/2-.6,.45,.6,-.1,.92,.03);for(let i=0;i<5;i++)B.orb(.12,C.rd,-w/2-.8+i*.1,.9,.6+(i%2)*.1,1,1,1,1,8);
    if(L>=3){if(SEA==='winter'){tanne(B,-w/2-.65,-.35,1.7);kram(X,'karre',w/2+2.1,0,.35,-.35,1)}else{kram(X,'karre',w/2+2.1,0,.35,-.35,1);if(SEA==='herbst'){kram(X,'kuerbis',w/2+2.05,.36,.4,.5,.95);kram(X,'kuerbisk',w/2+2.15,.36,-.05,2,.8)}else{kram(X,'topf',w/2+2,.36,.5,0,.95);kram(X,'lavendel',w/2+2,.56,.5,.8,1.05);kram(X,'topf',w/2+2.15,.36,.02,1,.8);kram(X,'klee',w/2+2.15,.52,.02,2,1)}}xC(X,w/2+2.1,.35,.8)}
    kram(X,'hocker',-w/2-.66,0,-.25,.4,1)}
   tufts(B,-w/2-.5,w/2+.5,-1,-.8,5,41);X.fx.lamps.push({x:2.25,y:2,z:.45});xPool(X,2.25,1.35,2.4,.7);if(L>=4)xPool(X,-2,1.4,2.6,.7)}
  else{B.box(w,.8,1.2,C.wd,0,0,0,0,[.8,.72,.66],.04);for(let i=0;i<9;i++)if(i%3!==1)B.box(w/9-.03,.75-(i%2)*.25,.06,C.wd2,-w/2+(i+.5)*w/9,.04,.62,0,[.95,.82,.7]);
   B.boxC(w*.6,.08,1.3,C.wd2,-.7,.84,0,0,0,.08,[.85,.75,.68],.02);for(const sz of[-.55,.55])B.box(.14,2.65,.14,C.wd2,-w/2-.02,0,sz,0,[.9,.8,.72]);
   B.boxC(.14,2.4,.14,C.wd2,w/2+.15,1.1,-.55,0,0,-.35,[.9,.8,.72]);B.boxC(.14,1.2,.14,C.wd2,w/2,.55,.55,0,0,.2,[.9,.8,.72]);
   for(let i=0;i<3;i++){const x=-w/2+.4+i*(w+.2)/7,cc=i%2?C.wh:C.rd;B.boxC((w+.2)/7,.06,1.1,cc,x,2.35-i*.25,-.1,-.7-i*.25,0,.1*i,[.78,.72,.7],.02)}
   B.box(w*.5,.08,.6,C.wd2,-1,2.62,-.4,0,[.85,.78,.7]);B.boxC(2.1,.7,.08,C.wd2,1.2,.4,1.4,-1.3,.4,0,[.85,.78,.7],.02);
   boards(B,-2.6,2.6,.8,2,4,42);nettles(B,-w/2-.6,w/2+.6,-1,1.4,6,43);B.box(.7,.25,.5,C.wd,-w/2-.6,0,.6,.5,[.8,.7,.6],.03)}
  X.h=L>=5?4.4:3;xR(X,0,0,w+.4,1.4);xC(X,-w/2-.6,.6,.5);xAO(X,0,0,w+.6,1.8,.55);xDirt(X,0,.4,6,3.4,.45)}
 /* ---------- VERSCHIEBBARE OBJEKTE (lokal, Größe w×d unverdreht) ---------- */
 // FELD: Hochbeet mit Holzrahmen, Furchen und Sortenschild (Pflanzen kommen als Instanzen dazu)
 const CROP_MARK={weizen:[C.st,[1.05,.9,.5]],moehre:[C.rd,TI.orange],kartoffel:[C.wd,[1.15,1,.85]],gruenkohl:[C.lf,[.6,.85,.8]]};
 function bFeld(X,w,d,crop){const B=X.B,hw=w/2,hd=d/2,k=w/4.4;for(const z of[-hd+.07,hd-.07])B.box(w,.36,.14,C.wd2,0,0,z,0,1.05,.03);for(const x of[-hw+.07,hw-.07])B.box(.14,.36,d-.28,C.wd2,x,0,0,0,1.05,.03);
  for(const[a,b]of[[-1,-1],[1,-1],[-1,1],[1,1]])B.box(.2,.46,.2,C.wd2,a*(hw-.07),0,b*(hd-.07),0,.95,.04);
  B.box(w-.26,.26,d-.26,C.so,0,0,0,0,.92,.04);for(let i=0;i<5;i++)B.boxC(.46*k,.13,d-.5,C.so,(-1.6+i*.8)*k,.28,0,0,0,0,i%2?1.02:.96,.06);
  B.box(.07,.8,.07,C.wd2,hw-.35,0,hd+.12,0,1);B.boxC(.5,.36,.04,C.wd,hw-.35,.78,hd+.14,-.25,0,0,1.1,.02);
  X.h=1;xR(X,0,0,w,d);xDirt(X,0,0,w+.8,d+.8,.5,.7);xAO(X,0,0,w+.3,d+.3,.35,.5)}
 // Zaun (lokal, zusammengefasst): Pfosten, Riegel/Bretter, optional Staketen
 function fenceL(B,x0,z0,x1,z1,o={}){const L=Math.hypot(x1-x0,z1-z0);if(L<.05)return;const n=Math.max(1,Math.round(L/(o.step||1.6))),ang=Math.atan2(-(z1-z0),x1-x0),h=o.h||1.05,mx=(x0+x1)/2,mz=(z0+z1)/2;
  for(let i=0;i<=n;i++){const t=i/n,x=x0+(x1-x0)*t,z=z0+(z1-z0)*t;B.box(.15,h,.15,C.wd2,x,0,z,ang,o.pt||1.1);if(!o.flat)B.g(new THREE.SphereGeometry(.09,6,3),C.wd2,x,h,z,0,0,0,1,.55,1,o.pt||1.1)}
  for(const y of(o.rails||[h*.78,h*.4]))B.boxC(L,o.rh||.11,.06,o.rc??C.wd,mx,y,mz,0,ang,0,o.rt||.95,.02);
  if(o.pick){const m=Math.round(L/.24);for(let i=0;i<m;i++){const t=(i+.5)/m,x=x0+(x1-x0)*t,z=z0+(z1-z0)*t;B.box(.08,.82,.035,o.pc??C.wd,x,0,z,ang,o.ptint||[1.15,1.05,.9]);B.g(new THREE.ConeGeometry(.057,.14,4,1,true),o.pc??C.wd,x,.89,z,0,ang+Math.PI/4,0,1,1,.45,o.ptint||[1.15,1.05,.9])}}}
 // Rechteck-Zaun mit Toröffnung auf +x bei z=gz (Entwurfsrahmen)
 function penFence(B,W,D,gz,o){const hw=W/2,hd=D/2,g0=gz-.85,g1=gz+.85;fenceL(B,-hw,-hd,hw,-hd,o);fenceL(B,-hw,hd,hw,hd,o);fenceL(B,-hw,-hd,-hw,hd,o);fenceL(B,hw,-hd,hw,g0,o);fenceL(B,hw,g1,hw,hd,o);
  // Tor geschlossen, mit Riegel am Pfosten
  B.sub(hw,0,g0+.05,0,b=>{b.boxC(.05,.06,.34,C.dk,.07,.75,1.58,0,0,0,1.2,.01);b.box(.08,(o.h||1.05)-.1,1.6,C.wd,0,.08,.8,0,1.1,.02);for(const y of[.3,.75])b.boxC(.05,.09,1.6,C.wd2,.05,y,.8,0,0,0,1.15);b.boxC(.05,.09,1.75,C.wd2,.05,.53,.8,.5,0,0,1.15)})}
 // Gehege im Entwurfsrahmen (Tor auf +x) bauen und in die Objektlage drehen: g 0:+x 1:−z 2:−x 3:+z
 // Der Stall schaut immer nach vorn (Süden, zur Kamera). Das Tor sitzt rechts (g=0) oder gespiegelt links (g=2)
 function spiegeln(g){g.scale(-1,1,1);const n=g.attributes.position.count;for(const k in g.attributes){const A=g.attributes[k],m=A.itemSize,a=A.array;for(let i=0;i<n;i+=3)for(let q=0;q<m;q++){const t=a[(i+1)*m+q];a[(i+1)*m+q]=a[(i+2)*m+q];a[(i+2)*m+q]=t}}return g}
 function penBuild(X,w,d,g,gz,fn,L=1){const mir=g===2,odd=false,W=w,D=d,P=(x,z)=>[mir?-x:x,z];
  const Y=newX();fn(Y,W,D,gz,L);for(const[k,src]of[['B',Y.B],['T',Y.T],['K',Y.K],['P',Y.P]]){if(!src||!src.list.length)continue;const geo=src.geo();if(mir)spiegeln(geo);(k==='B'?X.B:k==='T'?XT(X):k==='K'?XK(X):XP(X)).list.push(geo)}
  const RR=r=>{const[x,z]=P(r.x,r.z);return r.t===1||r.c?{...r,x,z}:{...r,x,z,w:odd?r.d:r.w,d:odd?r.w:r.d}},F=Y.fx,Z=X.fx;
  for(const r of F.blk)Z.blk.push(RR(r));for(const r of F.ao)Z.ao.push(RR(r));for(const r of F.dirt)Z.dirt.push(RR(r));
  for(const p of F.pools){const[x,z]=P(p.x,p.z);Z.pools.push({...p,x,z})}for(const p of F.lamps){const[x,z]=P(p.x,p.z);Z.lamps.push({...p,x,z})}
  if(F.eggs)Z.eggs=F.eggs.map(e=>{const[x,z]=P(e[0],e[2]);return[x,e[1],z]});
  if(F.pen){const q=F.pen,c1=P(q.x0,q.z0),c2=P(q.x1,q.z1),H=RR({x:q.house.x,z:q.house.z,w:q.house.w,d:q.house.d});
   Z.pen={x0:Math.min(c1[0],c2[0]),x1:Math.max(c1[0],c2[0]),z0:Math.min(c1[1],c2[1]),z1:Math.max(c1[1],c2[1]),sleep:q.sleep.map(p=>P(p[0],p[1])),house:{x:H.x,z:H.z,w:H.w,d:H.d}};
   if(q.hin)Z.pen.hin=q.hin.map(h=>[...P(h[0],h[1]),h[2]]);if(q.mud){const[mx,mz]=P(q.mud.x,q.mud.z);Z.pen.mud={x:mx,z:mz,r:q.mud.r}}}
  if(F.kram)Z.kram=F.kram.map(k=>{const[x,z]=P(k.x,k.z);return{...k,x,z,ry:mir?-k.ry:k.ry,nei:k.nei&&mir?[k.nei[0],-k.nei[1]]:k.nei}});
  X.h=Y.h}
 // Kleinteile für gemütliche Ställe: Sonnenblume, Milchkanne, Namensschild auf Pfahl
 function sonnenblume(B,x,z,h=1.5,ry=0){
  if(SEA==='fruehling'){B.cylC(.02,.03,h*.3,C.lf,x,h*.15,z,0,0,0,5,[1,1.15,.8]);for(const q of[1,-1])B.orb(.11,C.lf,x+q*.1,h*.3,z,1.3,.35,.8,[1.05,1.2,.8],5);return}
  if(SEA==='winter'){B.cylC(.025,.035,h*.8,C.wd2,x,h*.4,z,0,0,.12,5,[1.2,1,.8]);B.orb(.12,C.wd2,x-.1,h*.78,z+.05,1,.7,1,[.8,.62,.5],7);return}
  if(SEA==='herbst'){B.cylC(.03,.04,h,C.lf,x,h/2,z,0,0,.05,5,[1.4,1,.6]);B.sub(x,h-.04,z,ry,b=>{for(let i=0;i<9;i++){const a=i*.7;b.boxC(.15,.06,.03,C.st,Math.cos(a)*.18,Math.sin(a)*.18-.03,.1,.5,0,a,[.95,.68,.28],.02)}b.cylC(.15,.15,.08,C.wd2,0,-.03,.1,Math.PI/2+.5,0,0,10,[.6,.45,.35])});return}
  B.cylC(.03,.04,h,C.lf,x,h/2,z,0,0,.05,5,[.8,1,.7]);for(const[y,q]of[[h*.4,1],[h*.62,-1]])B.orb(.13,C.lf,x+q*.13,y,z,1.3,.35,.8,[.85,1.05,.75],5);
  B.sub(x,h,z,ry,b=>{for(let i=0;i<10;i++){const a=i*.628;b.boxC(.2,.07,.03,C.st,Math.cos(a)*.2,Math.sin(a)*.2+.02,.03,0,0,a,[1.15,.98,.3],.02)}b.cylC(.14,.14,.07,C.wd2,0,.02,.04,Math.PI/2,0,0,10,[.8,.6,.45])})}
 function kanne(B,x,z,t=1){B.cyl(.2,.2,.5,C.sn,x,0,z,12,[1.15*t,1.15*t,1.2*t]);B.cyl(.12,.19,.15,C.sn,x,.5,z,12,[1.1*t,1.1*t,1.15*t]);B.cyl(.14,.14,.07,C.sn,x,.65,z,12,t);B.boxC(.03,.2,.24,C.dk,x+.2,.45,z,0,0,0,.6,.01)}
 function schild(B,x,z,ry,col=C.wh,t=TI.cream){B.cyl(.05,.06,1.1,C.wd2,x,0,z,6,1);B.sub(x,1.05,z,ry,b=>{b.box(.8,.4,.06,col,0,0,0,0,t,.03);b.box(.86,.06,.08,C.wd2,0,.4,0,0,1);for(let i=0;i<3;i++)b.box(.5-i*.12,.035,.02,C.dk,0,.1+i*.09,.04,0,.6)})}
 // WEIDE: Gänseblümchen, Löwenzahn, Kleenester, Halme, Kuhfladen, Maulwurfshügel; je Jahreszeit anders
 function weideDeko(B,x0,x1,z0,z1,n,sd=1){seed(sd*13+3);const P=()=>[x0+rnd()*(x1-x0),z0+rnd()*(z1-z0)];
  if(SEA==='winter'){for(let i=0;i<n*.5;i++){const[x,z]=P();for(let k=0;k<3;k++)B.boxC(.018,.2+rnd()*.12,.018,C.st,x+k*.05,.1,z,(rnd()-.5)*.5,0,(rnd()-.5)*.5,[.9,.8,.6])}return}
  if(SEA==='herbst')for(let i=0;i<n*1.2;i++){const[x,z]=P();B.boxC(.15,.012,.1,C.st,x,.025,z,0,rnd()*3,0,[[1.15,.62,.25],[1.15,.85,.3],[.95,.42,.22]][i%3])}
  const bl=SEA==='herbst'?.3:SEA==='fruehling'?1.3:1;
  for(let i=0;i<n*bl;i++){const[x,z]=P(),h=.09+rnd()*.07,k=2+(rnd()*3|0);for(let j=0;j<k;j++){const u=x+(rnd()-.5)*.34,v=z+(rnd()-.5)*.34;B.cylC(.008,.01,h,C.lf,u,h/2,v,0,0,0,5,[1,1.15,.7]);if(i%3){B.orb(.052,C.wh,u,h,v,1,.35,1,[1,.98,.95],9);B.orb(.022,C.st,u,h+.014,v,1,.6,1,[1.25,.95,.25],6)}else B.orb(.05,C.st,u,h,v,1,.62,1,[1.3,.98,.2],8)}}
  for(let i=0;i<n*.45;i++){const[x,z]=P();for(let j=0;j<7;j++){const a=j*2.4,q=.05+j*.03,u=x+Math.cos(a)*q,v=z+Math.sin(a)*q;for(let e=0;e<3;e++)B.orb(.034,C.lf,u+Math.cos(e*2.1)*.03,.05,v+Math.sin(e*2.1)*.03,1,.28,1,[.8,1.08,.72],6);if(j%3===0&&SEA!=='herbst')B.orb(.032,C.wh,u+.02,.1,v,1,1.1,1,i%2?[1,.72,.86]:[1,.96,.92],7)}}}
 // Kopfweide: dicker, knorriger Stamm mit rundem Schopf aus Ruten, wie sie im Münsterland an den Weiden stehen
 function kopfweide(B,x,z,sd=0){seed(sd*17+5);const w=SEA==='winter',t=[1.02,.9,.76];B.cyl(.21,.34,1.5,C.wd2,x,0,z,9,t);B.blob(.36,C.wd2,x,1.55,z,1.15,.8,1.05,t,.28,sd+3,1);for(let i=0;i<4;i++){const a=i*1.6+.5;B.blob(.16,C.wd2,x+Math.cos(a)*.27,.06,z+Math.sin(a)*.27,1.3,.6,1.3,t,.2,i,1)}
  for(let i=0;i<(w?26:12);i++){const a=i*2.4,k=.25+(i%5)*.17,l=1+rnd()*.45;B.cylC(.012,.028,l,C.wd2,x+Math.cos(a)*Math.sin(k)*(.25+l/2),1.6+Math.cos(k)*l/2,z+Math.sin(a)*Math.sin(k)*(.25+l/2),Math.sin(a)*k,0,-Math.cos(a)*k,5,w?[1.25,.95,.6]:t)}
  if(w){B.blob(.3,C.wh,x,1.78,z,1.1,.4,1,[1,1,1.03],.15,2,1);return}
  const LC=C.lf,lt=SEA==='herbst'?[[4.6,1.5,.5],[4.2,1.15,.4]]:SEA==='fruehling'?[[1.2,1.3,.75],[1.1,1.22,.72]]:[[1.02,1.12,.78],[.88,1.02,.72]];
  for(let i=0;i<15;i++){const a=i*2.4,q=i/14,e=1.35-q*1.25;B.blob(.36+rnd()*.08,LC,x+Math.cos(a)*Math.sin(e)*.72,2.02+Math.cos(e)*.72,z+Math.sin(a)*Math.sin(e)*.72,1,.95,1,lt[i%2],.34,i+sd,1)}
  for(let i=0;i<26;i++){const a=i*2.4,q=.88+rnd()*.2,l=.4+rnd()*.35;B.boxC(.07,l,.02,LC,x+Math.cos(a)*q,1.95-l*.35+rnd()*.35,z+Math.sin(a)*q,Math.sin(a)*-.25,-a,Math.cos(a)*.25,lt[i%2],.01)}}
 // Schild mit Kuhkopf, vorn am Zaun
 function kuhschild(B,x,y,z){for(const q of[-.86,.86])B.box(.13,y+.62,.13,C.wd2,x+q,0,z,0,1.05,.02);const b=new Bd(true,y);{b.boxC(1.3,.62,.06,C.wd,0,.1,0,0,0,-.02,[1.12,.96,.76],.03);b.boxC(1.38,.07,.09,C.wd2,0,.42,0,0,0,-.02,1.05,.02);b.boxC(1.38,.07,.09,C.wd2,0,-.21,0,0,0,-.02,1.05,.02);
  const f=.06;b.orb(.19,C.wh,0,.13,f,.92,1.05,.4,1,12);b.orb(.12,C.dk,-.1,.21,f+.035,.8,1,.4,.6,9);b.orb(.13,C.rd,0,.01,f+.05,1.15,.68,.5,[1.35,1.9,1.9],10);for(const q of[-1,1]){b.orb(.02,C.dk,q*.05,.02,f+.115,1,1,.5,.5,6);b.orb(.027,C.dk,q*.075,.17,f+.08,1,1.2,.5,.3,7);b.orb(.075,q<0?C.dk:C.wh,q*.22,.21,f,1.25,.6,.4,q<0?.6:1,8);b.cone(.03,.1,C.st,q*.1,.3,f,6,[1.05,.95,.75])}
  for(const q of[-1,1]){b.orb(.065,C.lf,q*.48,.08,f-.01,1,1,.5,LAUB(),7);for(let i=0;i<5;i++)b.orb(.038,flor(q>0?1:3)[0],q*.48+Math.cos(i*1.256)*.065,.12+Math.sin(i*1.256)*.065,f+.02,1,1,.6,flor(q>0?1:3)[1],6);b.orb(.035,C.st,q*.48,.12,f+.04,1,1,.6,[1.25,.95,.25],6)}}const g=b.geo();g.scale(1.45,1.45,1.3);g.translate(x,y,z);B.list.push(g)}
 // Blühsaum entlang einer Linie: Büschel mit Margeriten, Mohn, Kornblumen; Herbst Astern und trockenes Gras, Winter verschneite Halme
 function saum(B,x0,z0,x1,z1,n,sd=1){seed(sd*31+7);const S=SEA,w=S==='winter',G=GRAST();
  for(let i=0;i<n;i++){const t=(i+.15+rnd()*.7)/n,x=x0+(x1-x0)*t+(rnd()-.5)*.12,z=z0+(z1-z0)*t+(rnd()-.5)*.12,h=.42+rnd()*.3,g=tinted(grasGeo(7,h,.13,sd*5+i,true),G.map(v=>v*(.9+rnd()*.2)));g.translate(x,0,z);B.list.push(g);
   if(w){if(i%2)B.blob(.16,C.wh,x,.03,z,1.4,.5,1,[1,1,1.03],.15,i,1);continue}if(S==='herbst'&&i%2)continue;
   const a=(i+sd)%4,col=S==='fruehling'?[[C.st,[1.3,1.05,.3]],[C.wh,[1,.98,.95]],[C.rd,TI.pink],[C.st,[1.3,1.05,.3]]][a]:S==='herbst'?[C.wh,a%2?[.6,.42,.95]:[.85,.5,.9]]:[[C.wh,[1,.98,.95]],[C.rd,[1.25,.7,.6]],[C.gl||C.wh,[.5,.65,1.5]],[C.wh,[1,.98,.95]]][a];
   for(let j=0;j<4;j++){const u=x+(rnd()-.5)*.42,v=z+(rnd()-.5)*.22,q=.34+rnd()*.3;B.cylC(.011,.015,q,C.lf,u,q/2,v,0,0,0,4,[.95,1.12,.7]);for(let k=0;k<5;k++)B.orb(.045,col[0],u+Math.cos(k*1.256)*.052,q,v+Math.sin(k*1.256)*.052,1,.5,1,col[1],5);B.orb(.034,a===1&&S==='sommer'?C.dk:C.st,u,q+.022,v,1,.8,1,a===1&&S==='sommer'?.5:[1.25,.95,.25],5)}}}
 const fladen=(B,x,z,s=1)=>{B.blob(.17*s,C.so,x,.01,z,1.2,.22,1,[.62,.5,.36],.1,3,2);B.blob(.115*s,C.so,x+.01,.04,z,1.15,.25,1,[.7,.57,.4],.1,5,2);B.blob(.06*s,C.so,x,.065,z,1.1,.3,1,[.78,.63,.45],.1,7,1)};
 const maulwurf=(B,x,z)=>{B.blob(.27,C.so,x,.0,z,1.05,.58,1,[1.45,1.15,.9],.1,4,3);for(let i=0;i<14;i++){const a=i*2.4,q=.2+(i*.37%1)*.2,s=.025+(i*.61%1)*.035;B.orb(s,C.so,x+Math.cos(a)*q,q<.27?.09:s*.4,z+Math.sin(a)*q,1.1,.8,1,i%2?[1.5,1.2,.95]:[1.15,.9,.7],7)}};
 // Aufgewühlte Erde: runder, lockerer Haufen neben einer flachen Kuhle, ringsum Krümel und zwei Trüffeln, die herausschauen
 function erdhaufen(B,x,z,r,sd=1){const e=[1.5,1.18,.92],d=[1.12,.88,.7],rn=k=>Math.abs(Math.sin(sd*12.9+k*78.2)*4375.5)%1;
  B.orb(r*.62,C.so,x-r*.5,.005,z+r*.14,1.15,.07,.85,[.8,.62,.5],20);
  B.blob(r*.62,C.so,x+r*.3,0,z-r*.08,1.1,.5,.9,e,.1,sd,3);B.blob(r*.4,C.so,x-r*.12,0,z-r*.42,1.15,.5,.9,d,.12,sd+4,3);B.blob(r*.34,C.so,x+r*.72,0,z+r*.26,1.1,.5,1,d,.12,sd+7,3);
  for(let i=0;i<22;i++){const a=i*2.4+rn(i),q=r*(.62+rn(i+30)*.65),s=.03+rn(i+60)*.045;B.orb(s,C.so,x+Math.cos(a)*q*1.15,s*.35,z+Math.sin(a)*q*.85,1.1,.75,1,i%3?e:d,7)}
  for(let i=0;i<9;i++){const a=i*.7,s=.04+rn(i+90)*.035;B.orb(s,C.so,x+r*.3+Math.cos(a)*r*.36,r*.2+rn(i)*.03,z-r*.08+Math.sin(a)*r*.28,1.1,.8,1,i%2?e:d,7)}
  B.blob(.095,C.dk,x-r*.42,.05,z+r*.16,1.05,.9,1,[1.5,1.15,.95],.22,sd+2,2);B.blob(.07,C.dk,x-r*.66,.035,z+r*.02,1,.9,1.05,[1.7,1.3,1.05],.22,sd+5,2)}
 // Tränke aus Holzbohlen mit Eisenbändern und Schwengelpumpe
 function traenke(B,x,z,ry,pumpe){B.sub(x,0,z,ry,b=>{for(const q of[-1,1])b.box(.12,.2,.62,C.wd2,q*.6,0,0,0,.95,.02);for(const q of[-1,1])b.box(1.7,.42,.07,C.wd,0,.17,q*.27,0,[1,.86,.68],.02);for(const q of[-1,1])b.box(.07,.42,.54,C.wd,q*.82,.17,0,0,[.92,.8,.62],.02);b.box(1.6,.05,.5,C.wd2,0,.17,0,0,.8);b.box(1.58,.03,.48,C.sn,0,.5,0,0,SEA==='winter'?[1.05,1.2,1.35]:[.42,.72,.92]);for(const q of[-.5,.5])for(const u of[-1,1])b.box(.06,.45,.02,C.dk,q,.155,u*.315,0,.7);
   if(pumpe){b.cyl(.085,.1,1.05,C.gn,1.06,0,0,12,[.8,.95,.85]);b.cyl(.12,.12,.06,C.gn,1.06,1.03,0,12,[.9,1.05,.95]);b.orb(.085,C.gn,1.06,1.13,0,1,1,1,[.9,1.05,.95],10);b.cylC(.035,.04,.34,C.gn,.9,.83,0,0,0,Math.PI/2,8,[.8,.95,.85]);b.cylC(.035,.035,.13,C.gn,.74,.77,0,0,0,0,8,[.8,.95,.85]);b.boxC(.6,.045,.045,C.dk,1.3,1.16,0,0,0,-.42,.8,.01);b.orb(.045,C.rd,1.57,1.04,0,1,1,1,1,8);b.cyl(.2,.22,.06,C.sn,1.06,0,0,12,.8)}})}
 // Heuraufe: V-förmiges Gestell voller Heu
 function heuraufe(B,x,z,ry){B.sub(x,0,z,ry,b=>{for(const q of[-1,1])for(const u of[-1,1])b.boxC(.08,1.2,.08,C.wd2,q*.72,.6,u*.2,u*.26,0,0,1.05,.02);for(const u of[-1,1]){b.box(1.6,.07,.07,C.wd2,0,1.08,u*.36,0,1.1,.02);for(let i=0;i<8;i++)b.boxC(.035,.8,.035,C.wd,-.66+i*.19,.75,u*.23,u*.36,0,0,[1.1,.95,.72])}b.box(1.6,.07,.07,C.wd2,0,.36,0,0,1,.02);
   seed(77);for(let i=0;i<7;i++)b.blob(.24,C.st,-.54+i*.18,.86+(i%2)*.1,0,1.1,1,.95,[1.05,.98,.6],.25,i+2,2);for(let i=0;i<34;i++)b.boxC(.012,.3+rnd()*.18,.012,C.st,-.68+rnd()*1.36,.95+rnd()*.25,(rnd()-.5)*.6,(rnd()-.5)*1.7,0,(rnd()-.5)*1.7,[1.15,1.05,.62])})}
 // kleines Schild mit Pfosten aus Rundholz am Tor ersetzt nicht das Namensschild
 const sack=(B,x,z,ry=0,k=1)=>B.sub(x,0,z,ry,b=>{b.blob(.27*k,C.wh,0,.24*k,0,.95,1.05,.8,[.9,.78,.58],.08,3,2);b.blob(.12*k,C.wh,0,.52*k,0,1.25,.6,.9,[.86,.74,.54],.18,5,1);b.g(new THREE.TorusGeometry(.085*k,.02*k,6,12),C.rd,0,.47*k,0,Math.PI/2,0,0,1,1,1,.9)});
 // HÜHNERHOF: Staketenzaun, Hühnerstall auf Stelzen mit Rampe, Futtertrog, Stroh
 function dHuehner(Y,W,D,gz,L=3){const Bo=Y.B,hw=W/2,hd=D/2;penFence(Bo,W,D,gz,L===1?{rails:[.75,.42],h:.95,step:1.7,rh:.09}:{pick:1,h:1,...(L>=5?{pc:C.wh,ptint:TI.cream}:{})});
  // Stufe 1: kleiner Bretterstall. 2: mit weißen Kanten. 3: Blumenkasten und Sonnenblumen. 4: größer. 5: mit Türmchen, zweitem Nestanbau und goldenem Hahn
  const kk=[.8,.9,1,1.12,1.2][L-1],cx=-hw+1.45*kk+.25,cz=-hd+.35+.78*kk;let B=Bo;skal(Bo,cx,cz,kk,b=>{B=b;for(const[a,b]of[[-1,-1],[1,-1],[-1,1],[1,1]])B.box(.14,.6,.14,C.wd2,cx+a*1,0,cz+b*.65);
  B.box(2.3,1.3,1.5,C.wd,cx,.55,cz,0,[1.2,1.05,.9],.04);planks(B,2.3,1.2,.05,C.wd,cx,.6,cz+.77,8,[1.15,1,.85]);B.sub(cx,1.85,cz,Math.PI/2,b=>gableZ(b,0,0,0,1.5,2.3,.75,C.wd,[1.2,1.05,.9],L===1?C.wd2:C.rf,L===1?[.95,.82,.68]:1,.25,{step:.3,wulst:L>=2?.34:0}));
  B.box(.55,.7,.06,C.dk,cx+.5,.62,cz+.79,0,.5);B.boxC(.5,.06,1.3,C.wd,cx+.5,.38,cz+1.35,.48,0,0,1.05);for(let i=0;i<4;i++)B.box(.5,.03,.04,C.wd2,cx+.5,.12+i*.15,cz+.9+i*.27,0,1);
  // Feldsteine unter den Stelzen, Streben, Fenster mit Läden, Nestkasten mit Deckel und Scharnieren, Riegel, Astlöcher, Seitenbretter
  for(const[a,b]of[[-1,-1],[1,-1],[-1,1],[1,1]])B.orb(.17,C.sn,cx+a,.05,cz+b*.65,1.1,.6,1.1,[.92,.9,.86],9);for(const q of[-1,1])B.boxC(1.1,.07,.05,C.wd2,cx+q*.55,.32,cz-.68,0,0,q*.42,1);
  for(const q of[-1,1])B.sub(cx+q*1.16,0,cz,q*Math.PI/2,b=>planks(b,1.46,1.2,.04,C.wd,0,.6,0,5,[1.12,.98,.82]));B.sub(cx,0,cz-.76,Math.PI,b=>{planks(b,2.26,1.2,.04,C.wd,0,.6,0,8,[1.12,.98,.82]);win(b,0,1.25,.02,.5,.4,{})});B.box(2.36,.1,1.56,C.wd2,cx,.52,cz,0,.95,.02);
  win(B,cx-.55,1.32,cz+.79,.46,.42,{shut:L>=3?1:0});for(const q of[-1,1]){B.box(.07,.8,.05,L===1?C.wd2:C.wh,cx+.5+q*.31,.6,cz+.83,0,L===1?1:TI.cream,.01)}B.box(.69,.08,.05,L===1?C.wd2:C.wh,cx+.5,1.36,cz+.83,0,L===1?1:TI.cream,.01);
  B.sub(cx+.98,.62,cz+.86,-.5,b=>{b.box(.5,.74,.04,C.gn,.2,0,0,0,L===1?[1.5,1.05,.7]:[1.05,1.15,1.05],.01);for(const y of[.14,.54])b.box(.4,.05,.02,C.dk,.18,y,.03,0,.7)});
  const nest=q=>{const nx=cx+q*1.47;B.box(.62,.5,.9,C.wd,nx,.72,cz+.05,0,[1.08,.94,.78],.02);B.boxC(.78,.06,1.02,L===1?C.wd2:C.rf,nx+q*.05,1.3,cz+.05,0,0,-q*.28,L===1?1:[.95,.9,.88],.02);for(const z of[-.22,.32])B.box(.02,.09,.14,C.dk,nx+q*.32,1.05,cz+z,0,.7);B.box(.03,.3,.72,C.wd2,nx+q*.31,.78,cz+.05,0,1,.01);B.orb(.03,C.st,nx+q*.34,.94,cz+.05,1,1,1,[1.2,.9,.3],8);for(const z of[-.3,.4])B.boxC(.05,.6,.06,C.wd2,nx+q*.1,.45,cz+z,0,0,q*.5,1)};nest(-1);
  if(L>=5){B.box(.6,.55,.6,C.wh,cx,2.42,cz,0,TI.cream,.03);for(const q of[-1,1]){B.box(.28,.3,.05,C.dk,cx,2.55,cz+q*.3,0,.5);B.box(.05,.3,.28,C.dk,cx+q*.3,2.55,cz,0,.5)}B.g(new THREE.ConeGeometry(.56,.5,4),C.rf,cx,3.2,cz,0,Math.PI/4,0,1,1,1,[.95,.9,.88]);B.cyl(.02,.02,.4,C.dk,cx,3.4,cz,6,.7);B.blob(.12,C.st,cx,3.86,cz,1.25,1,.45,[1.3,.92,.25],.15,2,2);B.boxC(.05,.22,.2,C.st,cx-.16,3.95,cz,.4,Math.PI/2,0,[1.3,.92,.25],.02);B.orb(.055,C.st,cx+.13,3.98,cz,1,1,.6,[1.3,.92,.25],8);nest(1)}
  B=Bo});
  // Futtertrog mit Dächlein, Wasserglocke, Sitzstange, Körnerstreu, Federn
  B.sub(hw-1.4,0,hd-.75,0,b=>{for(const q of[-1,1])b.box(.06,.5,.36,C.wd2,q*.68,0,0,0,1,.01);b.box(1.36,.05,.3,C.wd,0,.08,0,0,1.05);for(const q of[-1,1])b.boxC(1.36,.16,.035,C.wd,0,.16,q*.16,q*.35,0,0,[1.1,.95,.78],.01);b.box(1.3,.05,.26,C.st,0,.13,0,0,[1.1,.92,.5]);for(let i=0;i<9;i++)b.boxC(.012,.26,.012,C.dk,-.6+i*.15,.33,.13,-.4,0,0,.8);if(L>=2)for(const q of[-1,1])b.boxC(1.5,.035,.3,C.rf,0,.52,q*.12,q*.5,0,0,[.95,.9,.88],.01)});
  B.cyl(.27,.3,.09,C.rd,-hw+.8,0,hd-.8,18,[1,.9,.9]);B.cyl(.235,.235,.02,C.sn,-hw+.8,.085,hd-.8,18,[.45,.72,.92]);B.cyl(.15,.18,.34,C.wh,-hw+.8,.08,hd-.8,16,[.92,.95,.98]);B.orb(.15,C.rd,-hw+.8,.42,hd-.8,1,.5,1,1,12);B.g(new THREE.TorusGeometry(.07,.014,6,12,Math.PI),C.dk,-hw+.8,.48,hd-.8);
  for(const q of[-1,1])B.cyl(.045,.055,.62,C.wd2,q*.55-.7,0,hd-1.35,8,1);B.cylC(.04,.04,1.3,C.wd,-.7,.62,hd-1.35,0,0,Math.PI/2,8,[1.15,1,.8]);
  seed(17);for(let i=0;i<46;i++)B.orb(.02,C.st,hw-1.4+(rnd()-.5)*2.4,.015,hd-1.5+(rnd()-.5)*1.5,1,.6,1,[1.2,.98,.45],5);for(let i=0;i<9;i++)B.boxC(.12,.008,.035,C.wh,-hw+1+rnd()*(W-2),.02,.2+rnd()*(hd-.9),0,rnd()*3,.05,i%3?1:[.85,.6,.4]);
  weideDeko(B,-hw+.25,hw-.25,hd-.45,hd-.15,9,41);weideDeko(B,hw-.5,hw-.2,-hd+1.8,hd-1.6,5,42);tufts(B,-hw+.2,hw-.2,hd-.35,hd-.1,12,43,.25,.5);tufts(B,-hw+.1,-hw+.35,-hd+2.6,hd-1.4,7,44,.25,.5);
  // ab Stufe 2 Eierkorb, ab 3 Staubbad mit Muschelrand und Heuballen, ab 4 Hühnerschaukel und Laterne, ab 5 Kletterrose, Futtersilo und Lichterkette
  if(L>=2){kram(Y,'korb',cx-1.55*kk,0,cz+1.2*kk,.5,.72)}
  if(L>=3){const bx=hw-1.5,bz=-.1;B.cyl(.62,.66,.05,C.so,bx,0,bz,20,[1.35,1.1,.85]);for(let i=0;i<13;i++){const a=i*.4833;B.orb(.12,C.sn,bx+Math.cos(a)*.66,.05,bz+Math.sin(a)*.66,1.1,.75,1,[[.95,.93,.9],[.82,.8,.78],[1,.95,.86]][i%3],8)}B.blob(.3,C.so,bx+.1,.03,bz,1.3,.18,1,[1.5,1.22,.95],.25,3,2);B.box(.85,.42,.5,C.st,-hw+.75,0,.75,.1,[1.05,.95,.6],.07);for(const q of[-.22,.22])B.sub(-hw+.75,0,.75,.1,b=>b.box(.03,.435,.515,C.rd,q,0,0,0,.9))}
  if(L>=4){const sx=hw-2.9,sz=-hd+1.35;for(const q of[-1,1])for(const u of[-1,1])B.boxC(.07,1.75,.07,C.wd2,sx+q*.62,.82,sz+u*.2,-u*.24,0,0,1.05,.02);B.cylC(.045,.045,1.5,C.wd2,sx,1.62,sz,0,0,Math.PI/2,8,1.1);for(const q of[-1,1])B.cylC(.012,.012,1.1,C.st,sx+q*.32,1.08,sz,0,0,0,5,[.85,.75,.55]);B.cylC(.04,.04,.84,C.wd,sx,.52,sz,0,0,Math.PI/2,8,[1.15,1,.8]);lantern(B,cx+1.02*kk,1.25*kk,cz+1.02*kk);B.box(.05,.05,.3,C.dk,cx+1.02*kk,1.25*kk+.48,cz+.9*kk);Y.fx.lamps.push({x:cx+1.02*kk,y:1.6,z:cz+1.2*kk});xPool(Y,cx+.8,cz+2.2*kk,2.3,.7)}
  if(L>=5){efeu(B,cx-1.02*kk,.7,1.7,cz+.9*kk,2,1);const fx=hw-.62,fz=hd-2.6;for(const q of[-1,1])for(const u of[-1,1])B.boxC(.05,.8,.05,C.wd2,fx+q*.2,.4,fz+u*.2,-u*.1,0,q*.1,1,.01);B.cyl(.3,.1,.32,C.sn,fx,.55,fz,16,[.95,.98,1]);B.cyl(.3,.3,.7,C.sn,fx,.87,fz,16,[1,1.02,1.05]);for(const y of[.95,1.2,1.45])B.cyl(.31,.31,.03,C.sn,fx,y,fz,16,.75);B.cone(.36,.26,C.rf,fx,1.57,fz,16,[.95,.9,.88]);for(let i=0;i<15;i++){const u=i/14;B.orb(.04,C.gl,cx-1.1*kk+u*2.2*kk,1.98*kk-.12*Math.sin(u*Math.PI*3)**2,cz+.98*kk,1,1.2,1,[1.3,1.1,.6],7)}}
  for(let i=0;i<6;i++)B.blob(.35,C.st,cx-.6+(i%3)*.5,.02,cz+1.5+(i>>1)*.15,1.2,.2,1,[.95,.85,.55],.2,i);
  skal(Bo,cx,cz,kk,b=>{B=b;if(L>=2){for(const q of[-1,1])B.box(.1,1.32,.1,C.wh,cx+q*1.14,.55,cz+.76,0,TI.cream,.02);B.box(2.4,.1,.1,C.wh,cx,1.8,cz+.76,0,TI.cream,.02)}if(L>=3){
  B.box(.6,.14,.16,C.wd2,cx-.55,.92,cz+.86,0,1,.02);for(let i=0;i<4;i++){const f=flor(i);B.orb(.07,C.lf,cx-.76+i*.14,1.08,cz+.87,1,.8,1,LAUB(),5);B.orb(.05,f[0],cx-.76+i*.14,1.17,cz+.9,1,1,1,f[1],5)}
  for(const q of[-1,1])B.orb(.06,C.rd,cx+.5+q*.045,1.08,cz+.83,1,1,.5,TI.pink,6);B.boxC(.1,.1,.03,C.rd,cx+.5,1.03,cz+.83,0,0,Math.PI/4,TI.pink)}B=Bo});
  if(L>=3){  sonnenblume(B,hw-.55,-hd+.6,1.7,-.5);sonnenblume(B,hw-1.05,-hd+.5,1.35,-.2);sonnenblume(B,hw-.45,-hd+1.15,1.5,-.9);if(L>=4){sonnenblume(B,hw-1.5,-hd+.45,1.6,.2);sonnenblume(B,hw-1.95,-hd+.55,1.25,.4)}}schild(B,hw-.4,hd-.2,-.3);
  const gx=cx+1.45*kk;if(L>=2){B.cyl(.14,.16,.26,C.gn,gx,0,cz+1.1,10,[1.1,1.3,1.1]);B.cylC(.025,.03,.3,C.gn,gx+.17,.24,cz+1.1,0,0,-.9,5,[1.1,1.3,1.1]);B.g(new THREE.TorusGeometry(.1,.018,5,10,Math.PI),C.gn,gx,.26,cz+1.1,0,0,0,1,1,1,[1.1,1.3,1.1])}
  Y.h=L>=5?4.8:2.4*kk+.3;xR(Y,0,0,W+.3,D+.3);xDirt(Y,0,0,W-.4,D-.4,.85,.6);xAO(Y,cx,cz,2.8,2,.6);
  Y.fx.pen={house:{x:cx,z:cz,w:2.6*kk,d:1.9*kk},hin:[[cx+.5*kk,cz+1.05*kk,.27],[cx+.5*kk,cz+1.45*kk,.27],[cx+.5*kk,cz+1.85*kk,.24],[hw-1.7,hd-.8,.3],[hw-.9,hd-.8,.3],[-hw+.8,hd-.8,.34],[hw-.8,gz-.55,.45],[-.15,hd-1.35,.1],[-1.25,hd-1.35,.1]].concat(L>=3?[[-hw+.75,.75,.45]]:[],L>=5?[[hw-.62,hd-2.6,.35]]:[]),x0:-hw+.45,x1:hw-.45,z0:cz+1.15*kk+.15,z1:hd-.45,sleep:[0,1,2,3,4,5,6,7].map(i=>[cx-.8+(i%4)*.5,cz+1.75*kk+.1+(i>>2)*.5])};
  Y.fx.eggs=[];for(let i=0;i<6;i++)Y.fx.eggs.push([cx-1.65*kk+(i%3)*.18,0,cz+(i>>1)*.1+.5*kk])}
 // Teile unter einem Dach: bekommen keinen Schnee (Flächen nach oben werden für den Schnee-Shader leicht gekippt)
 // Bauteil samt allen Teilen um den Punkt (cx,cz) vergrößern oder verkleinern
 function skal(B,cx,cz,k,fn){const b=new Bd(B.ao,B.yo);fn(b);for(const g of b.list){if(k!==1){g.translate(-cx,0,-cz);g.scale(k,k,k);g.translate(cx,0,cz)}B.list.push(g)}}
 // DETAILS: Klinkerwand (einzelne Steine stehen vor, leicht verschieden getönt) auf einer Wand nach +z; Ziegelwülste auf einem gableZ-Dach; Regenrinne; Türbänder
 function klinker(B,w,h,x,y,z,sd=1,dichte=.34,t=[.98,.92,.88]){seed(sd*17+5);const bw=.44,bh=.17,nx=Math.max(2,Math.round(w/bw)),ny=Math.max(2,Math.round(h/bh)),p=w/nx,q=h/ny;const fl=(w1,h1,c,X,Y,Z,tt)=>B.g(new THREE.PlaneGeometry(w1,h1),c,X,Y+h1/2,Z,0,0,0,1,1,1,tt);for(let j=0;j<ny;j++){if(B.sp)fl(w,.018,C.sn,x,y+j*q,z+.007,[1.02,.92,.84]);else B.box(w,.014,.012,C.sn,x,y+j*q,z,0,[1.02,.92,.84]);for(let i=0;i<nx;i++){if(rnd()>dichte)continue;const off=(j%2)*p/2,px=x-w/2+(i+.5)*p+off-p/4;if(px+p/2>x+w/2||px-p/2<x-w/2)continue;const k=.8+rnd()*.42,tt=[t[0]*k,t[1]*k*(.94+rnd()*.1),t[2]*k];if(B.sp)fl(p-.03,q-.03,C.br,px,y+j*q+.017,z+.016,tt);else B.box(p-.03,q-.03,.035,C.br,px,y+j*q+.017,z,0,tt)}}}
 function wulst(B,cx,by,cz,w,d,rise,ov,t,sch=.46,p=C.rf){const half=w/2,a=Math.atan2(rise,half),L=Math.hypot(half,rise)+ov-.12,dd=d+ov*2,n=Math.max(3,Math.round(dd/sch));for(const s of[-1,1]){const dx=s*Math.cos(a),dy=-Math.sin(a),nx=s*Math.sin(a),ny=Math.cos(a),rz=Math.atan2(-dx,dy);for(let i=0;i<=n;i++){const k=i%3?1:.92;B.cylC(.052,.052,L,p,cx+dx*L/2+nx*.185,by+rise+.06+dy*L/2+ny*.185,cz-dd/2+.06+i*(dd-.12)/n,0,0,rz,6,t.map(v=>v*k))}}}
 function rinne(B,w,x,y,z,fall){B.cylC(.085,.085,w,C.sn,x,y,z,0,0,Math.PI/2,8,[.8,.72,.62]);if(fall){B.cylC(.055,.055,y-.25,C.sn,x+w/2-.15,(y-.25)/2+.2,z-.02,0,0,0,8,[.8,.72,.62]);for(const k of[.35,.7])B.box(.16,.05,.14,C.dk,x+w/2-.15,y*k,z-.04,0,.7)}}
 function band(B,x,y,z,w,s=1){B.box(w,.075,.03,C.dk,x,y,z,0,.62,.01);B.orb(.055,C.dk,x+s*w/2,y+.037,z+.005,1,1,.5,.62,8);for(let i=0;i<3;i++)B.orb(.02,C.sn,x-w/2+.1+i*w*.3,y+.037,z+.022,1,1,.6,.9,5)}
 function feldsteine(B,w,x,z,sd=1,n=0){seed(sd*7+2);n=n||Math.round(w/.42);for(let i=0;i<n;i++){const k=.82+rnd()*.3;B.orb(.2+rnd()*.05,C.sn,x-w/2+(i+.5)*w/n,.12+rnd()*.05,z,1.1,.78,.5,[k*1.02,k*.98,k*.9],8)}}
 function efeu(B,x,y0,h,z,sd=0,rosen){for(let i=0;i<Math.round(h/.27);i++){B.blob(.24-i*.012,EFEUP(i),x+Math.sin(i*1.9+sd)*.12,y0+i*.27,z,1,.95,.5,EFEU(i),.26,i+sd*7,1);if(rosen&&i%2&&SEA!=='winter'&&SEA!=='herbst')B.orb(.065,C.rd,x+Math.cos(i*2.3)*.16,y0+i*.27+.05,z+.13,1,1,.8,i%4===1?TI.pink:1,7)}}
 // UNTERSTAND: offener Bretterstall mit Pultdach (Stufe 1 der Ställe)
 function unterstand(B,cx,cz,w,d,h){const t=[1.02,.88,.7],vh=h+.35,hh=h-.1,ang=Math.atan2(vh-hh,d);
  for(const q of[-1,0,1])for(const[z,y]of[[cz+d/2-.1,vh],[cz-d/2+.1,hh]]){if(!q&&z>cz)continue;B.cylC(.09,.105,y,C.wd2,cx+q*(w/2-.1),y/2,z,(q||.5)*.012,0,q*.02,8,[1.02,.92,.8])}
  planks(B,w-.1,hh-.15,.07,C.wd,cx,.08,cz-d/2,Math.round(w/.3),t);for(const q of[-1,1])B.sub(cx+q*(w/2-.06),0,cz,Math.PI/2,b=>planks(b,d-.15,hh*.72,.07,C.wd,0,.08,0,Math.round(d/.3),t));
  B.boxC(w+.1,.13,.13,C.wd2,cx,vh-.03,cz+d/2-.08,0,0,.008,1.05,.02);for(const q of[-1,1])B.boxC(.1,.75,.1,C.wd2,cx+q*(w/2-.38),vh-.33,cz+d/2-.08,0,0,-q*.75,1.05,.02);
  const n=Math.round((w+.6)/.34);for(let i=0;i<n;i++)B.boxC((w+.6)/n-.02,.06,d+.75,C.wd2,cx-(w+.6)/2+(i+.5)*(w+.6)/n,(vh+hh)/2+.08+(i%3)*.012,cz+.05,-ang,0,0,[[1.05,.9,.74],[.92,.8,.66],[1.12,.96,.78]][i%3],.015);
  for(const[u,v]of[[-.25,.3],[.3,-.2]])B.boxC(w+.5,.05,.12,C.wd2,cx,(vh+hh)/2+.15+v*Math.sin(ang)*d,cz+v*d,-ang,0,0,[.85,.75,.62],.01);
  for(let i=0;i<4;i++)B.blob(.2+(i%2)*.07,C.lf,cx+(-.35+i*.24)*w,(vh+hh)/2+.15-(.2-i*.11)*Math.sin(ang)*d*1,cz-(.2-i*.11)*d*1,1.4,.28,1.1,SEA==='herbst'?[.9,.85,.45]:TI.moss,.3,i+3,1)}
 function drin(B,fn){const b=new Bd(B.ao,B.yo);fn(b);for(const g of b.list){const n=g.attributes.normal;for(let i=0;i<n.count;i++)if(n.getY(i)>.2)n.setXYZ(i,n.getX(i)*.3,.18,.93);B.list.push(g)}}
 // KUHWEIDE: Holzzaun, offener Unterstand (Pultdach) zum Liegen, Heuraufe, Tränke, Salzleckstein, Rundballen
 function dKuehe(Y,W,D,gz,L=3){const B=Y.B,hw=W/2,hd=D/2,ZA=L>=5?{rails:[1,.62,.24],h:1.25,step:1.85,rc:C.wh,rt:TI.cream}:L>=3?{rails:[.95,.5],h:1.2,step:1.8}:{rails:L===1?[.8,.42]:[.95,.5],h:L===1?1.05:1.15,step:2.2,rh:.09,rt:[.9,.8,.68]};penFence(B,W,D,gz,ZA);
  const sx0=-hw+.3,sx1=Math.min(hw-2.2,sx0+[4.7,5.3,6.3,7.4,7.1][L-1]),sz0=-hd+.25,sz1=-hd+3.75,cxs=(sx0+sx1)/2,ws=sx1-sx0,ds=sz1-sz0;
  // KUHSTALL: Giebel zur Weide. Klinkersockel, dunkelrote Bretter, weiße Kanten, breites Tor mit zwei aufgeschobenen Torflügeln, Heuluke mit Kranbalken
  // Stufe 1: offener Unterstand. 2: Holzstall. 3: roter Stall mit Klinkersockel. 4: größer, mit Lüftungstürmchen und Blumen. 5: dazu Silo, weißer Zaun, goldener Wetterhahn
  if(L===1)unterstand(B,cxs,(sz0+sz1)/2+.05,ws,ds-.15,2.35);else{const WP=L===2?C.wd:C.rd,SP=L===2?C.sn:C.br,ST=L===2?[.86,.84,.8]:[.95,.9,.86],DP=L===2?C.wd2:C.gn,RT=L===2?[.98,.84,.66]:[.62,.85,.66],czs=(sz0+sz1)/2,hh=L===2?2.75:3,bs=1.05,ow=Math.min(3.9,ws-1.9),oh=2.62,fl=(ws-ow)/2,ri=2.35;
   B.box(ws+.2,.18,ds+.2,C.sn,cxs,-.02,czs,0,.78,.04);
   // Rückwand und Seiten: Klinker unten, Bretter oben
   B.box(ws,bs,.22,SP,cxs,.12,sz0,0,ST,.02);B.box(ws,hh-bs,.16,WP,cxs,bs+.1,sz0,0,RT,.02);planks(B,ws-.1,hh-bs-.05,.05,WP,cxs,bs+.12,sz0-.1,Math.round(ws/.4),RT);planks(B,ws-.1,hh-bs-.05,.05,WP,cxs,bs+.12,sz0+.1,Math.round(ws/.4),RT.map(v=>v*.8));
   for(const q of[-1,1]){const px=cxs+q*ws/2;B.box(.22,bs,ds,SP,px,.12,czs,0,ST,.02);B.box(.16,hh-bs,ds,WP,px,bs+.1,czs,0,RT,.02);B.sub(px+q*.1,0,czs,Math.PI/2,b=>planks(b,ds-.1,hh-bs-.05,.05,WP,0,bs+.12,0,Math.round(ds/.4),RT));
    B.box(.3,.12,ds+.12,C.wh,px,bs+.06,czs,0,TI.cream,.03);B.sub(px+q*.12,0,czs,q*Math.PI/2,b=>win(b,0,2.05,.02,.95,.85,{box:true}));
    // Vorderwand links und rechts vom Tor
    const fx=cxs+q*(ow/2+fl/2);B.box(fl,bs,.22,SP,fx,.12,sz1,0,ST,.02);B.box(fl,hh-bs,.16,WP,fx,bs+.1,sz1,0,RT,.02);planks(B,fl-.06,hh-bs-.05,.05,WP,fx,bs+.12,sz1+.1,Math.max(2,Math.round(fl/.36)),RT);
    B.box(.24,hh+.05,.26,C.wh,cxs+q*(ws/2-.02),.1,sz1+.02,0,TI.cream,.04);B.box(.2,oh+.1,.24,C.wh,cxs+q*(ow/2+.04),.1,sz1+.04,0,TI.cream,.04);
    // Torflügel, zur Seite geschoben
    const tx=cxs+q*(ow/2+.5),tw=Math.min(1.35,fl+.35);B.box(tw,oh-.12,.1,DP,tx,.16,sz1+.24,0,[.95,1,.95],.03);planks(B,tw-.12,oh-.24,.05,DP,tx,.22,sz1+.28,5,[1.05,1.12,1.05]);for(const y of[.3,1.35,oh-.16])B.box(tw,.13,.05,C.wh,tx,y-.04,sz1+.32,0,TI.cream,.02);
    for(const y of[.86,1.92])B.boxC(Math.hypot(tw,.95)*.94,.11,.045,C.wh,tx,y,sz1+.32,0,0,q*Math.atan2(.95,tw)*(y>1?-1:1),TI.cream,.02)}
   // Schiene, Sturz, Traufbalken
   B.box(ws+.3,.1,.1,C.dk,cxs,oh+.12,sz1+.3,0,.75,.02);B.box(ow+.4,.3,.24,C.wh,cxs,oh+.06,sz1+.03,0,TI.cream,.04);B.box(ws+.34,.22,.3,C.wh,cxs,hh,sz1+.02,0,TI.cream,.05);B.box(ws+.3,.2,.24,C.wh,cxs,hh,sz0,0,TI.cream,.04);
   B.sub(cxs,hh+.16,czs,0,b=>gableZ(b,0,0,0,ws+.12,ds+.3,ri,WP,RT,L===2?C.wd2:C.rf,L===2?[.95,.82,.68]:[.9,.86,.84],.5,{barge:C.wh,wulst:L>=3?.46:0,step:L===2?.3:.42}));
   if(L>=3){klinker(B,fl-.05,bs-.05,cxs-(ow/2+fl/2),.14,sz1+.115,2,.45);klinker(B,fl-.05,bs-.05,cxs+(ow/2+fl/2),.14,sz1+.115,3,.45);for(const q of[-1,1])B.sub(cxs+q*(ws/2+.115),0,czs,q*Math.PI/2,b=>klinker(b,ds-.1,bs-.05,0,.14,0,5+q,.4));rinne(B,ds+.6,cxs,hh+.04,czs) } else feldsteine(B,ws,cxs,sz1+.14,3);
   if(L>=4){const ty=hh+.16+ri;B.box(.95,.75,.95,C.wh,cxs,ty-.05,czs,0,TI.cream,.04);for(const q of[-1,1]){for(let i=0;i<3;i++){B.boxC(.62,.05,.06,C.dk,cxs,ty+.2+i*.15,czs+q*.49,q*.5,0,0,.6);B.boxC(.06,.05,.62,C.dk,cxs+q*.49,ty+.2+i*.15,czs,0,0,-q*.5,.6)}}B.g(new THREE.ConeGeometry(.86,.72,4),C.rf,cxs,ty+1.05,czs,0,Math.PI/4,0,1,1,1,[.95,.9,.88]);
    B.cyl(.025,.025,.75,C.dk,cxs,ty+1.35,czs,6,.7);B.boxC(.62,.035,.035,C.dk,cxs,ty+1.75,czs,0,.4,0,.7);if(L>=5){B.blob(.15,C.st,cxs,ty+2.12,czs,1.3,1,.45,[1.3,.92,.25],.15,2,2);B.boxC(.05,.3,.26,C.st,cxs-.2,ty+2.22,czs,.5,Math.PI/2,0,[1.3,.92,.25],.02);B.orb(.07,C.st,cxs+.17,ty+2.27,czs,1,1,.6,[1.3,.92,.25],8);B.boxC(.05,.09,.03,C.rd,cxs+.18,ty+2.36,czs,0,0,0,1)}
    for(const q of[-1,1]){const fx=cxs+q*(ow/2+fl/2+.25);B.box(.95,.26,.32,C.wd2,fx,1.12,sz1+.42,0,1.05,.03);for(let i=0;i<5;i++){const f=flor(i);B.orb(.12,C.lf,fx-.36+i*.18,1.42,sz1+.44,1,.85,1,LAUB(),7);B.orb(.085,f[0],fx-.33+i*.18,1.52,sz1+.52,1,1,1,f[1],7)}}efeu(B,cxs-ws/2+.05,.25,2.6,sz1+.2,2)}
   if(L>=5){const ax=sx1+1.12,az=sz0+1.15;B.cyl(.98,1,.35,C.sn,ax,0,az,20,[.86,.84,.8]);B.cyl(.92,.92,4.3,C.wh,ax,.3,az,22,[.94,.9,.82]);for(let i=0;i<6;i++)B.cyl(.945,.945,.07,C.sn,ax,.75+i*.7,az,22,[.72,.7,.68]);B.g(new THREE.SphereGeometry(.96,22,9,0,6.283,0,1.571),C.rf,ax,4.6,az,0,0,0,1,.72,1,[.9,.84,.82]);B.orb(.1,C.st,ax,5.35,az,1,1.3,1,[1.3,.92,.25],10);for(const q of[-.17,.17])B.cylC(.025,.025,4.1,C.dk,ax+q,2.35,az+1.02,0,0,0,6,.7);for(let i=0;i<13;i++)B.boxC(.34,.035,.035,C.dk,ax,.45+i*.32,az+1.02,0,0,0,.7);Y.siloX=ax;Y.siloZ=az}
   // Rückseite: zwei Fenster, Giebelluke, weiße Kanten (der Stall lässt sich drehen)
   B.sub(cxs,0,sz0-.1,Math.PI,b=>{for(const q of[-1,1])win(b,q*ws*.24,2.05,.02,.95,.8,{});for(const q of[-1,1])b.box(.24,hh+.05,.2,C.wh,q*(ws/2-.02),.1,.02,0,TI.cream,.04);b.box(.95,.85,.1,C.wh,0,hh+.42,.12,0,TI.cream,.03);b.box(.75,.66,.08,DP,0,hh+.51,.17,0,[.95,1,.95],.02);b.boxC(.95,.09,.05,C.wh,0,hh+.84,.23,0,0,.72,TI.cream,.02)});
   }if(L>=2){const czs=(sz0+sz1)/2;kram(Y,'schemel',sx1+.95,0,sz1-1.75,.4,.8);kram(Y,'schaufel',sx1+.22,.02,czs-.7,Math.PI/2,1.05,[-.16,0]);
   }if(L>=3){const hh=3,ri=2.35;
   // Heuluke mit Kranbalken, Kuhkopf-Schild, Kranz
   const gy=hh+.2,gz=sz1+.2;B.box(1.25,1.2,.1,C.wh,cxs,gy+.12,gz,0,TI.cream,.03);B.box(1.02,1,.08,C.dk,cxs,gy+.2,gz+.03,0,.45);B.boxC(.56,1,.06,C.gn,cxs-.78,gy+.7,gz+.22,0,-.75,0,[1.05,1.12,1.05],.02);B.blob(.34,C.st,cxs+.08,gy+.32,gz+.04,1.25,.6,.5,[1.08,.98,.62],.25,4);
   B.box(.16,.16,1.3,C.wd2,cxs,gy+1.42,gz+.2,0,1,.03);B.cylC(.015,.015,.6,C.st,cxs,gy+1.1,gz+.72,0,0,0,4,[.8,.7,.5]);B.g(new THREE.TorusGeometry(.07,.018,5,8,Math.PI*1.4),C.dk,cxs,gy+.75,gz+.72,0,0,-2.4,1,1,1,.7);
   }if(L>=2){
   if(L>=3&&L<5)torEcke(B,sx1+.95,sz1-.2,3);
   // halbhohes Gatter innen, Stroh, Balken
   B.box(ws-.5,.12,.12,C.wd2,cxs,1.05,sz0+1.35,0,1);for(let i=0;i<4;i++)B.box(.12,1.1,.12,C.wd2,cxs-ws/2+.5+i*(ws-1)/3,.05,sz0+1.35,0,1)}
  drin(B,B=>{B.box(ws-.3,.05,ds-.1,C.st,cxs,.16,(sz0+sz1)/2+.05,0,[.95,.85,.55]);seed(W*7+D);for(let i=0;i<14;i++)B.blob(.34,C.st,cxs-ws/2+.5+rnd()*(ws-1),.2,sz0+.5+rnd()*(ds-.9),1.4,.2,1,i%2?[1,.9,.58]:[.88,.78,.5],.2,i);
   B.box(ws-1.2,.75,.6,C.wd2,cxs,.18,sz0+.55,0,1.05,.03);for(let i=0;i<5;i++)B.blob(.36,C.st,cxs-ws/2+1.1+i*(ws-2.2)/4,.98,sz0+.55,1.5,.6,.75,[1,.9,.55],.25,i+3)});
  traenke(B,hw-.8,hd-1.75,Math.PI/2,L>=3);B.cyl(.05,.06,.75,C.wd2,-hw+.45,0,-hd+4.35,8,1);B.box(.3,.26,.3,C.wh,-hw+.45,.72,-hd+4.35,.2,TI.pink,.05);if(L>=4)heuraufe(B,hw-1.35,-hd+3.75,.05);if(L<5)kopfweide(B,hw-.95,-hd+.95,L);
  weideDeko(B,-hw+.4,hw-.4,sz1+.7,hd-.35,34,L+3);weideDeko(B,sx1+.4,hw-.4,-hd+.5,sz1,8,L+23);fladen(B,-hw+3.4,hd-1.2);fladen(B,1.7,sz1+1.7,.85);fladen(B,hw-3.1,hd-.95,.75);maulwurf(B,.3,hd-.75);
  for(const[x,z,w,d]of[[hw-1.7,hd-1.75,1.5,2],[-hw+1.4,hd-1.2,2,1.8],[hw-.9,gz,1.6,1.8]])xDirt(Y,x,z,w,d,.5,1);
  B.sub(-hw+1.2,.6,hd-1.1,.3,b=>{b.cylC(.6,.6,1,C.st,0,0,0,Math.PI/2,0,0,20,[1.02,.9,.6]);for(const q of[-1,1])for(let k=0;k<5;k++)b.g(new THREE.TorusGeometry(.1+k*.11,.03,6,20),C.st,0,0,q*.5,0,0,0,1,1,1,k%2?[.86,.74,.46]:[1.1,.98,.66]);for(const q of[-.3,0,.3])b.g(new THREE.TorusGeometry(.605,.014,5,24),C.wh,0,0,q,0,0,0,1,1,1,[.95,.9,.75])});seed(31);for(let i=0;i<16;i++)B.boxC(.3,.014,.02,C.st,-hw+1.2+(rnd()-.5)*1.9,.02,hd-1.1+(rnd()-.5)*1.6,0,rnd()*3,0,[1.1,.98,.6]);
  if(L>=2&&L<5){kanne(B,sx1+.5,sz1-1.5);kanne(B,sx1+1,sz1-1.3,.95);kanne(B,sx1+.7,sz1-1,1.02)}lantern(B,cxs,2.02,sz1+.5);B.box(.1,.1,.4,C.dk,cxs,2.54,sz1+.32);Y.fx.lamps.push({x:cxs,y:2.2,z:sz1+.6});xPool(Y,cxs,sz1+1.3,3,.9);
  kuhschild(B,-.55,.98,hd+.1);
  // Blühsaum außen am Zaun, dichte Grasbüschel an den Pfosten, ausgetretener Pfad vom Stall zu Tränke und Tor
  saum(B,-hw+.2,hd+.2,hw-.2,hd+.2,15,L);saum(B,-hw-.2,-hd+4.2,-hw-.2,hd,8,L+7);saum(B,hw+.2,-hd+.4,hw+.2,gz-1.2,6,L+13);saum(B,sx1+.3,-hd-.12,hw,-hd-.12,4,L+19);
  for(let i=0;i<5;i++){const t=(i+.6)/5,e=t*t*(3-2*t);xDirt(Y,cxs+.6+(hw-1.9-cxs-.6)*t,sz1+1.1+(hd-1.8-sz1-1.1)*e,1.7,1.3,.34,1)}
  seed(57);for(let i=0;i<9;i++){const a=i*.7+rnd()*.4;B.orb(.1+rnd()*.07,C.sn,hw-.8+Math.cos(a)*(.62+rnd()*.1),.03,hd-1.75+Math.sin(a)*(1.12+rnd()*.12),1.2,.55,1,[.95,.92,.86],7)}
  tufts(B,-hw+.3,hw-.3,hd-.5,hd-.1,14,62,.35,.7);tufts(B,-hw+.15,-hw+.45,-hd+4,hd-.6,9,63,.35,.7);tufts(B,hw-.4,hw-.1,-hd+.4,hd-3.4,8,64,.3,.6);tufts(B,-hw+1,hw-1,sz1+1,hd-.7,12,65,.18,.32);
  Y.h=L===1?3:L>=4?7:5.6;xR(Y,0,0,W+.3,D+.3);xAO(Y,cxs,(sz0+sz1)/2,ws+.6,ds+.6,.6);xDirt(Y,cxs,sz1+.6,ws,1.6,.45);
  const sl=[];for(let i=0;i<3;i++)sl.push([cxs-1.25+i*1.25,sz1-.9]);for(let i=0;i<3;i++)sl.push([cxs-1.6+i*1.6,sz1+1.1]);
  Y.fx.pen={house:{x:cxs,z:(sz0+sz1)/2+.5,w:Math.min(3.9,ws-1.9),d:ds-1},x0:-hw+.7,x1:hw-.7,z0:sz1+.55,z1:hd-.7,sleep:sl,hin:[[-hw+1.2,hd-1.1,.62],[hw-.8,hd-1.75,.6],[hw-.4,gz-1.6,.3]].concat(L>=4?[[hw-1.35,-hd+3.75,.6]]:[]).concat(L<5?[[hw-.95,-hd+.95,.45]]:[]).concat(Y.siloX?[[Y.siloX,Y.siloZ,1]]:[])}}
 // SCHWEINESTALL (Bentheimer Landschwein): Bretterzaun, Klinker-Stall mit Ziegeldach, Suhle, Trog, Stroh
 function stallhaus(B,cx,cz,w,d,h,rise,holz){const fz=cz+d/2,t=holz?[1,.86,.68]:[.98,.92,.88],dw=Math.min(.95,w*.36),dx=cx+w*.16;
  B.box(w+.16,.16,d+.16,C.sn,cx,0,cz,0,.8,.04);if(holz){feldsteine(B,w,cx,fz+.03,4);B.box(w-.06,h,d-.06,C.wd,cx,.12,cz,0,t,.03);planks(B,w-.04,h-.05,.05,C.wd,cx,.14,fz-.01,Math.round(w/.3),t);for(const q of[-1,1])B.sub(cx+q*(w/2-.01),0,cz,Math.PI/2,b=>planks(b,d-.04,h-.05,.05,C.wd,0,.14,0,Math.round(d/.3),t));B.sub(cx,0,cz-d/2+.01,Math.PI,b=>planks(b,w-.04,h-.05,.05,C.wd,0,.14,0,Math.round(w/.3),t))}
  else{B.box(w,h,d,C.br,cx,.12,cz,0,t,.03);klinker(B,w-.08,h-.1,cx,.16,fz,7,.42);for(const q of[-1,1])B.sub(cx+q*w/2,0,cz,q*Math.PI/2,b=>klinker(b,d-.08,h-.1,0,.16,0,9+q,.38));B.sub(cx,0,cz-d/2,Math.PI,b=>klinker(b,w-.08,h-.1,0,.16,0,12,.3))}
  B.sub(cx,h+.1,cz,0,b=>gableZ(b,0,0,0,w+.04,d+.04,rise,holz?C.wd:C.br,t,holz?C.wd2:C.rf,holz?[.95,.82,.68]:[.95,.9,.88],.32,{step:holz?.28:.36,barge:holz?C.wd2:C.wh,wulst:holz?0:.4}));
  if(holz)for(let i=0;i<4;i++){const a=Math.atan2(rise,w/2),u=.35+i*.28;B.blob(.17,C.lf,cx+Math.cos(a)*u,h+.1+rise-Math.sin(a)*u+.26,cz-.7+i*.5,1.3,.35,1.1,SEA==='herbst'?[.9,.85,.45]:TI.moss,.3,i+4,1)}
  const p=new THREE.Shape();p.moveTo(-dw/2,0);p.lineTo(dw/2,0);p.lineTo(dw/2,.55);p.absarc(0,.55,dw/2,0,Math.PI,false);p.lineTo(-dw/2,0);B.g(new THREE.ExtrudeGeometry(p,{depth:.05,bevelEnabled:false,curveSegments:12}),C.dk,dx,.14,fz+.02,0,0,0,1,1,1,.3);
  for(const q of[-1,1])B.box(.12,.66,.13,holz?C.wd2:C.sn,dx+q*(dw/2+.05),.1,fz+.06,0,holz?1.05:[1,.95,.86],.03);B.g(new THREE.TorusGeometry(dw/2+.05,.07,7,14,Math.PI),holz?C.wd2:C.sn,dx,.7,fz+.07,0,0,0,1,1,1,holz?1.05:[1,.95,.86]);
  if(w>2.3){win(B,cx-w*.29,.98,fz+.02,.46,.44,{});if(!holz){B.box(.62,.14,.2,C.wd2,cx-w*.29,.5,fz+.16,0,1,.02);for(let i=0;i<4;i++){const f=flor(i+1);B.orb(.08,C.lf,cx-w*.29-.21+i*.14,.68,fz+.17,1,.8,1,LAUB(),7);B.orb(.055,f[0],cx-w*.29-.2+i*.14,.76,fz+.2,1,1,1,f[1],7)}}}
  if(!holz)kranz(B,cx,h+.1+rise*.4,fz+.12,Math.min(.2,w*.07));else B.g(new THREE.TorusGeometry(.12,.028,6,14,Math.PI*1.45),C.sn,cx,h+.1+rise*.42,fz+.08,0,0,-2.35,1,1,1,.8)}
 function dSchweine(Y,W,D,gz,L=4){const B=Y.B,hw=W/2,hd=D/2;penFence(B,W,D,gz,L===1?{rails:[.7,.38],rh:.14,h:.85,step:1.8,rt:[.95,.84,.7]}:{rails:[.78,.48,.18],rh:.2,h:.95,step:1.5,rt:[1.05,.92,.78],...(L>=5?{rc:C.wh,rt:TI.cream}:{})});
  const cx=-hw+[1.6,1.7,1.75,1.85,1.85][L-1],cz=-hd+1.35,sw=[2.5,2.8,3.1,3.3,3.3][L-1],sd=2.3,fz=cz+sd/2,bk=(x,y,w,h,z=fz+.03,rz=0)=>B.boxC(w,h,.09,C.dk,x,y,z,0,0,rz,[.9,.85,.82],.02);
  // Stufe 1: Unterstand. 2: Bretterhütte. 3: Klinkerstall. 4: Fachwerk wie der Kotten. 5: dazu Anbau, weißer Zaun, Wetterschwein
  if(L===1)unterstand(B,cx,cz,sw,sd-.1,1.35);
  if(L===2||L===3)stallhaus(B,cx,cz,sw,sd,L===2?1.5:1.7,1.15,L===2);
  if(L>=4){
  // Fachwerk auf Klinkersockel, wie der Kotten
  B.box(sw+.16,.14,sd+.16,C.sn,cx,0,cz,0,.78,.04);B.box(sw,.62,sd,C.br,cx,.06,cz,0,[.95,.9,.86],.03);klinker(B,sw-.1,.52,cx,.1,fz+.005,3,.5);for(const q of[-1,1])B.sub(cx+q*(sw/2+.005),0,cz,q*Math.PI/2,b=>klinker(b,sd-.1,.52,0,.1,0,5+q,.45));B.box(sw-.06,1.12,sd-.06,C.wh,cx,.66,cz,0,TI.cream,.02);
  for(const y of[.72,1.74]){bk(cx,y,sw+.06,.13);B.boxC(sw+.06,.13,.09,C.dk,cx,y,cz-sd/2-.03,0,0,0,[.9,.85,.82],.02);for(const q of[-1,1])B.boxC(.09,.13,sd+.06,C.dk,cx+q*(sw/2+.02),y,cz,0,0,0,[.9,.85,.82],.02)}
  for(const x of[-sw/2+.05,-.35,1.2,sw/2-.05])bk(cx+x,1.22,.13,1.1);bk(cx-1.22,1.22,.1,1.05,fz+.025,-.5);for(const q of[-1,1])for(const z of[-1.1,0,1.1])B.boxC(.09,1.1,.13,C.dk,cx+q*(sw/2+.02),1.22,cz+z,0,0,0,[.9,.85,.82],.02);for(const q of[-1,1])B.boxC(.08,1.15,.1,C.dk,cx+q*(sw/2+.015),1.22,cz+q*.55,-q*.7,0,0,[.9,.85,.82],.02);
  B.sub(cx,1.8,cz,0,b=>{gableZ(b,0,0,0,sw+.06,sd+.06,1.25,C.wh,TI.cream,C.rf,[.95,.9,.88],.32,{step:.36,barge:C.dk,wulst:.4});b.boxC(.12,1.02,.08,C.dk,0,.5,sd/2+.05,0,0,0,[.9,.85,.82],.02);for(const q of[-1,1])b.boxC(.1,.85,.07,C.dk,q*.4,.38,sd/2+.05,0,0,q*.75,[.9,.85,.82],.02)});
  kranz(B,cx,2.28,fz+.16,.19);
  const s=new THREE.Shape();s.moveTo(-.45,0);s.lineTo(.45,0);s.lineTo(.45,.6);s.absarc(0,.6,.45,0,Math.PI,false);s.lineTo(-.45,0);
  B.g(new THREE.ExtrudeGeometry(s,{depth:.06,bevelEnabled:false,curveSegments:8}),C.dk,cx+.42,.06,fz-.01,0,0,0,1.05,1.05,1,.32);for(const q of[-1,1])B.box(.12,.72,.12,C.wd2,cx+.42+q*.54,.04,fz+.05,0,1.05,.03);B.g(new THREE.TorusGeometry(.53,.065,6,12,Math.PI),C.wd2,cx+.42,.72,fz+.05,0,0,0,1,1,1,1.05);
  B.box(.56,.52,.07,C.wh,cx-.85,.98,fz+.02,0,1,.02);B.box(.44,.4,.08,C.gl,cx-.85,1.04,fz+.025,0,TI.cream);B.box(.04,.4,.1,C.wh,cx-.85,1.04,fz+.03,0,1);B.box(.44,.04,.1,C.wh,cx-.85,1.22,fz+.03,0,1);
  }
  if(L>=5){const ax=hw-1.35,az=-hd+1.1,aw=1.9,ad=1.75;stallhaus(B,ax,az,aw,ad,1.25,.85,false);const ty=1.8+1.25;B.cyl(.022,.022,.55,C.dk,cx,ty+.2,cz,6,.7);B.boxC(.5,.03,.03,C.dk,cx,ty+.55,cz,0,.4,0,.7);B.blob(.15,C.st,cx,ty+.85,cz,1.35,.95,.5,[1.3,.92,.25],.08,2,2);B.orb(.08,C.st,cx+.19,ty+.9,cz,1.1,1,.7,[1.3,.92,.25],8);B.orb(.03,C.st,cx+.28,ty+.89,cz,1,1,1,[1.15,.8,.2],6);for(const u of[-.09,.09])B.boxC(.04,.14,.05,C.st,cx+u,ty+.7,cz,0,0,0,[1.3,.92,.25],.01);Y.anb=[ax,az]}
  for(let i=0;i<7;i++)B.blob(.35,C.st,cx+.2+(i%4)*.35-.5,.02,cz+sd/2+.35+(i>>2)*.3,1.2,.2,1,[.95,.85,.55],.2,i);
  // Suhle
  const mx=-hw+2.35,mz=hd-1.85;B.orb(1.35,C.so,mx,.0,mz,1.3,.05,1,[.62,.5,.42],14);B.orb(1.05,C.so,mx+.1,.03,mz,1.25,.04,.95,[.46,.36,.3],12);B.orb(.45,C.so,mx-.4,.06,mz-.2,1.4,.03,1,[.4,.31,.26],10);
  seed(5);for(let i=0;i<8;i++){const a=i*.8,r=1.45+rnd()*.4;B.orb(.12+rnd()*.1,C.so,mx+Math.cos(a)*r*1.25,.03,mz+Math.sin(a)*r,1,.3,1,[.6,.48,.4],6)}
  // Trog und Heu
  const tz=L>=5?-hd+2.55:-hd+.9;B.box(1.6,.32,.5,C.wd,hw-1.25,0,tz,0,[1.05,.9,.75],.04);B.box(1.4,.06,.34,C.so,hw-1.25,.3,tz,0,[.8,.65,.45]);B.cylC(.5,.5,.9,C.st,hw-1,.5,hd-1,Math.PI/2,.5,0,12,[1.02,.9,.6]);
  if(L>=4){B.box(.66,.14,.18,C.wd2,cx-.85,.8,fz+.14,0,1,.02);for(let i=0;i<4;i++){const f=flor(i+1);B.orb(.07,C.lf,cx-1.06+i*.14,.98,fz+.15,1,.8,1,LAUB(),5);B.orb(.05,f[0],cx-1.06+i*.14,1.05,fz+.18,1,1,1,f[1],5)}
  for(let i=0;i<5;i++)B.blob(.22-i*.02,EFEUP(i),cx+sw/2-.05+Math.sin(i*2)*.08,.3+i*.36,cz+sd/2+.06,1,.95,.55,EFEU(i),.24,i+31,0);}
  if(L>=2){const lx=cx+sw/2-.35;lantern(B,lx,1.45,cz+sd/2+.3);B.box(.1,.1,.34,C.dk,lx,1.95,cz+sd/2+.16);Y.fx.lamps.push({x:lx,y:1.6,z:cz+sd/2+.4})}xPool(Y,cx+1.15,cz+sd/2+1.3,2.2,.7);
  schild(B,hw-.35,hd-.2,-.4);if(L<5)kram(Y,'kanne',hw-2.35,0,-hd+.9,.5,.9);kram(Y,'harke',cx+sw/2+.14,.02,cz-.1,Math.PI/2,1,[-.16,0]);
  if(L>=5);else if(SEA==='herbst'){kuerbis(B,hw-.7,-hd+1.75,.26);kuerbis(B,hw-1.2,-hd+1.95,.19)}else if(SEA==='winter'){B.box(.8,.44,.5,C.st,hw-.8,0,-hd+1.85,.2,[1.05,.95,.6],.06)}else for(let i=0;i<3;i++){B.orb(.15,C.lf,hw-.65-i*.3,.12,-hd+1.75+(i%2)*.2,1.1,.85,1.1,SEA==='sommer'?[.9,1.15,.7]:[1.2,1.25,.85],7)}
  tufts(B,-hw+.4,hw-.4,-hd+.4,hd-.4,12,71,.3,.6);
  Y.h=3.3;xR(Y,0,0,W+.3,D+.3);xDirt(Y,0,0,W-.3,D-.3,.95,.5);xAO(Y,cx,cz,sw+.5,sd+.5,.6);
  Y.fx.pen={mud:{x:mx,z:mz,r:1.5},house:{x:cx,z:cz,w:sw+.2,d:sd+.2},x0:-hw+.5,x1:hw-.5,z0:cz+sd/2+.35,z1:hd-.5,sleep:[[cx-.9,cz+sd/2+.55],[cx-.1,cz+sd/2+.6],[cx+.7,cz+sd/2+.55],[cx-.5,cz+sd/2+1.2],[cx+.3,cz+sd/2+1.25],[cx+1.1,cz+sd/2+1.2]],hin:[[hw-1.75,tz,.35],[hw-.8,tz,.35],[hw-1,hd-1,.55],[hw-.8,gz-.55,.45]].concat(Y.anb?[[Y.anb[0],Y.anb[1],1.2]]:[])}}
 // TRÜFFELSCHWEIN-GEHEGE: Flechtzaun, Waldboden mit Laub, großer Baumstumpf mit Wurzeln, Unterschlupf
 function dTrueffel(Y,W,D,gz,L=1){const Bo=Y.B,LV=L;let B=Bo;const hw=W/2,hd=D/2,wv=[1.1,.92,.68];
  // Flechtzaun
  const wattle=(x0,z0,x1,z1)=>{const L=Math.hypot(x1-x0,z1-z0);if(L<.05)return;const n=Math.max(1,Math.round(L/1.1)),ang=Math.atan2(-(z1-z0),x1-x0),mx=(x0+x1)/2,mz=(z0+z1)/2,nx=Math.sin(ang)*.035,nz=Math.cos(ang)*.035;
   for(let i=0;i<=n;i++){const t=i/n;B.cyl(.06,.075,1.02,C.wd2,x0+(x1-x0)*t,0,z0+(z1-z0)*t,7,1);B.orb(.075,C.wd2,x0+(x1-x0)*t,1.02,z0+(z1-z0)*t,1,.6,1,1.1,7)}for(let k=0;k<6;k++)B.boxC(L,.1,.055,C.wd,mx+(k%2?nx:-nx),.17+k*.13,mz+(k%2?nz:-nz),0,ang,0,k%2?wv:wv.map(v=>v*.88),.025)};
  const g0=gz-.85,g1=gz+.85;wattle(-hw,-hd,hw,-hd);wattle(-hw,hd,hw,hd);wattle(-hw,-hd,-hw,hd);wattle(hw,-hd,hw,g0);wattle(hw,g1,hw,hd);
  B.sub(hw,0,g0,-3.02,b=>{for(let k=0;k<5;k++)b.boxC(.05,.1,1.55,C.wd,0,.2+k*.15,.8,0,0,0,k%2?wv:wv.map(v=>v*.88),.02);b.box(.08,.9,.08,C.wd2,0,0,1.55,0,1)});
  // REETDACH-HÜTTE: Feldsteinsockel, Fachwerk, dickes Strohdach mit Moos, rundes Schlupfloch, goldene Trüffel im Giebel
  // Stufe 1: kleine Hütte. 2: größer, mit Schatzkiste. 3: große Hütte mit Dachgaube, goldenen Zaunkugeln und goldenem Wetterschwein
  const kk=[.88,1,1.16][L-1],cx=-hw+1.7*kk+.35,cz=-hd+1.25*kk+.2,sw=2.9,sd=2.1,fz=cz+sd/2,DK=[.9,.85,.82],bk=(x,y,w,h,z=fz+.03,rz=0)=>B.boxC(w,h,.09,C.dk,x,y,z,0,0,rz,DK,.02);
  skal(Bo,cx,cz,kk,b0=>{B=b0;
  B.box(sw+.1,.42,sd+.1,C.sn,cx,0,cz,0,[.86,.84,.8],.08);for(let i=0;i<9;i++)B.orb(.2,C.sn,cx-sw/2+.15+i*(sw-.3)/8,.2+(i%2)*.05,fz+.02,1.05,.8,.45,[[.95,.93,.9],[.78,.77,.76],[.88,.84,.76]][i%3],7);
  B.box(sw-.06,1.02,sd-.06,C.wh,cx,.4,cz,0,TI.cream,.02);
  for(const y of[.48,1.36]){bk(cx,y,sw+.04,.13);B.boxC(sw+.04,.13,.09,C.dk,cx,y,cz-sd/2-.03,0,0,0,DK,.02);for(const q of[-1,1])B.boxC(.09,.13,sd+.04,C.dk,cx+q*(sw/2),y,cz,0,0,0,DK,.02)}
  for(const x of[-1.4,-.62,.62,1.4]){bk(cx+x,.92,.13,.95);B.boxC(.13,.95,.09,C.dk,cx+x,.92,cz-sd/2-.03,0,0,0,DK,.02)}for(const q of[-1,1])for(const z of[-1,0,1])B.boxC(.09,.95,.13,C.dk,cx+q*sw/2,.92,cz+z,0,0,0,DK,.02);for(const q of[-1,1])bk(cx+q*1.01,.92,.1,1.05,fz+.025,q*.6);
  // Schlupfloch mit Holzrahmen
  B.cylC(.5,.5,.1,C.dk,cx,.6,fz+.02,Math.PI/2,0,0,20,.3);B.g(new THREE.TorusGeometry(.53,.075,8,22),C.wd2,cx,.6,fz+.06,0,0,0,1,1,1,1.1);
  // Reetdach: eine dicke, weich gerundete Schale mit Halmen, Heidefirst und Moos
  B.sub(cx,1.42,cz,0,b=>{const g=new THREE.Shape();g.moveTo(-sw/2,0);g.lineTo(sw/2,0);g.lineTo(0,1.2);for(const zz of[sd/2-.15,-sd/2])b.g(new THREE.ExtrudeGeometry(g,{depth:.15,bevelEnabled:false}),C.wh,0,0,zz,0,0,0,1,1,1,TI.cream);b.boxC(.12,1,.08,C.dk,0,.5,sd/2+.05,0,0,0,DK,.02);
   const t=new THREE.Shape();t.moveTo(-1.98,-.3);t.quadraticCurveTo(-.95,.62,-.3,1.5);t.quadraticCurveTo(0,1.82,.3,1.5);t.quadraticCurveTo(.95,.62,1.98,-.3);t.quadraticCurveTo(1.9,-.52,1.68,-.46);t.lineTo(0,1.14);t.lineTo(-1.68,-.46);t.quadraticCurveTo(-1.9,-.52,-1.98,-.3);
   b.g(new THREE.ExtrudeGeometry(t,{depth:sd+.8,bevelEnabled:true,bevelThickness:.09,bevelSize:.05,bevelSegments:3,curveSegments:10}),C.wh,0,0,-sd/2-.4,0,0,0,1,1,1,[.6,.46,.27]);
   // Halme folgen der Dachform (Kurve wie oben), leicht versetzt in drei Tönen
   const at=u=>{const a=1-u;return[a*a*.3+2*a*u*.95+u*u*1.98,a*a*1.5+2*a*u*.62-u*u*.3]};for(const q of[-1,1])for(let k=0;k<130;k++){const u=.04+(k*.5698%1)*.86,z=((k*.7549+.1)%1-.5)*(sd+.86),p=at(u),n=at(u+.1),dx=n[0]-p[0],dy=n[1]-p[1],l=Math.hypot(dx,dy);b.boxC(l*1.5,.03,.035+(k%3)*.012,C.wh,q*(p[0]+dx/2-dy/l*.055),p[1]+dy/2+dx/l*.055,z,0,0,q*Math.atan2(dy,dx),[[.82,.65,.4],[.4,.3,.17],[.7,.54,.32]][k%3],.008)}
   for(const q of[-1,1])for(let k=0;k<6;k++){const p=at([.35,.8,.55,.9,.25,.7][k]);b.blob(.13+(k%3)*.045,C.lf,q*(p[0]+.03),p[1]+.05,([.1,.6,.92,.22,.7,.4][(k+(q>0?0:3))%6]-.5)*(sd+.5),1.3,.3,1.2,SEA==='herbst'?[.9,.85,.45]:TI.moss,.3,k+q*3+5,1)}
   b.cylC(.2,.2,sd+.95,C.wd2,0,1.62,0,Math.PI/2,0,0,12,[1.05,.95,.8]);for(let k=0;k<5;k++){const z=-sd/2-.2+k*(sd+.4)/4;b.boxC(.72,.05,.05,C.wd,-.12,1.62,z,0,0,.7,[1.2,1.05,.8],.01);b.boxC(.72,.05,.05,C.wd,.12,1.62,z,0,0,-.7,[1.2,1.05,.8],.01)}});
  // Schild: goldene Trüffel
  B.cylC(.27,.27,.07,C.wd2,cx,1.98,fz+.12,Math.PI/2,0,0,18,1);B.cylC(.22,.22,.09,C.wh,cx,1.98,fz+.12,Math.PI/2,0,0,18,TI.cream);B.blob(.13,C.st,cx,1.98,fz+.19,1.1,.95,.5,[1.15,.82,.25],.35,3,1);
  lantern(B,cx+1.05,1.02,fz+.26);B.box(.08,.08,.3,C.dk,cx+1.05,1.5,fz+.14);if(L>=2){lantern(B,cx-1.05,1.02,fz+.26);B.box(.08,.08,.3,C.dk,cx-1.05,1.5,fz+.14)}
  if(L>=3){const ty=1.42+1.62;B.cyl(.024,.024,.6,C.dk,cx,ty+.1,cz,6,.7);B.boxC(.55,.03,.03,C.dk,cx,ty+.5,cz,0,.4,0,.7);B.blob(.17,C.st,cx,ty+.86,cz,1.35,.95,.5,[1.35,.95,.25],.08,2,2);B.orb(.09,C.st,cx+.22,ty+.9,cz,1.1,1,.7,[1.35,.95,.25],9);B.orb(.035,C.st,cx+.32,ty+.89,cz,1,1,1,[1.15,.8,.2],6);for(const u of[-.1,.1])B.boxC(.045,.16,.05,C.st,cx+u,ty+.68,cz,0,0,0,[1.35,.95,.25],.01)}
  B=Bo});const f2=cz+1.05*kk;
  if(L>=3)for(const[x,z]of[[-hw,-hd],[hw,-hd],[-hw,hd],[hw,hd],[hw,g0],[hw,g1],[-hw+W/3,hd],[-hw+W*2/3,hd]])B.orb(.11,C.st,x,1.14,z,1,1,1,[1.35,.95,.25],10);
  if(L>=2){const kx=-hw+.75,kz=hd-.75;B.box(.72,.34,.46,C.wd2,kx,0,kz,.3,1.1,.03);B.cylC(.23,.23,.72,C.wd2,kx,.34,kz,0,.3,Math.PI/2,12,1.15);for(const u of[-.24,0,.24])B.sub(kx,0,kz,.3,b=>{b.box(.06,.36,.49,C.st,u,0,0,0,[1.3,.92,.25],.01)});B.box(.12,.14,.05,C.st,kx+.07,.26,kz+.25,.3,[1.35,.95,.25],.01)}
  // Gestaltung je Stufe: 1 schlichte Hütte. 2: Torbogen, Trockengestell mit Trüffelkörben, Trog mit Eicheln, Hexenring. 3: Suhle mit Steinrand, Trüffelstand, Blumen, Lichter
  for(const q of[-1,1])if(L>=2){const z=gz+q*.85;B.cyl(.075,.09,2.05,C.wd2,hw,0,z,9,1);B.orb(.1,C.wd2,hw,.02,z,1.3,.6,1.3,.9,8)}
  if(L>=2){for(let i=0;i<9;i++){const u=i/8,a=Math.PI*u;B.boxC(.1,.12,.32,C.wd2,hw,2.02+Math.sin(a)*.42,gz-.85+u*1.7,-Math.cos(a)*.62,0,0,1.05,.03)}B.sub(hw+.08,2.02,gz,Math.PI/2,b=>{b.cylC(.03,.03,.3,C.dk,0,.27,0,0,0,0,5,.7);b.cylC(.27,.27,.06,C.wd,0,0,0,Math.PI/2,0,0,18,[1.1,.95,.75]);b.blob(.15,C.st,0,0,.05,1.15,.95,.5,L>=3?[1.4,1,.25]:[.7,.52,.35],.3,3,2)});for(const q of[-1,1])efeu(B,hw,.15,L>=3?2.1:1.4,gz+q*.85+.02,q+3,L>=3)
   const tx=-hw+.62,tz=.55;for(const u of[-1,1])for(const q of[-1,1])B.boxC(.06,1.35,.06,C.wd2,tx+q*.24,.67,tz+u*.62,0,0,-q*.12,1,.01);for(const y of[.42,.86,1.24]){B.box(.62-y*.14,.05,1.4,C.wd,tx,y,tz,0,[1.08,.94,.74],.01);for(let i=0;i<6;i++)B.blob(.085+(i%2)*.02,C.dk,tx+((i%2)-.5)*.18,y+.12,tz-.52+i*.21,1,.85,1,[1.6,1.2,.95],.35,i+y*9|0,1)}for(const q of[-1,1])B.boxC(.42,.04,1.6,C.wd2,tx+q*.16,1.52,tz,0,0,-q*.5,[1.05,.9,.72],.01);
   B.sub(1.9,0,hd-.55,0,b=>{for(const q of[-1,1])b.cylC(.17,.17,.08,C.wd2,q*.55,.17,0,0,0,Math.PI/2,10,1);b.cylC(.19,.19,1.1,C.wd2,0,.2,0,0,0,Math.PI/2,12,[1,.9,.8]);b.box(1,.06,.24,C.dk,0,.33,0,0,.5);for(let i=0;i<14;i++){b.orb(.045,C.st,-.44+i*.068,.41,(i%3-1)*.06,1.35,1,1,[.95,.62,.25],7);b.orb(.03,C.wd2,-.48+i*.068,.42,(i%3-1)*.06,.8,1.1,1.1,1,6)}});
   if(SEA!=='winter')for(let i=0;i<11;i++){const a=i*.571,x=-.9+Math.cos(a)*.72,z=hd-1.05+Math.sin(a)*.5,h=.08+(i%3)*.035;B.cyl(.022,.03,h,C.wh,x,0,z,7,TI.cream);B.g(new THREE.SphereGeometry(.065+(i%2)*.02,10,5,0,6.283,0,1.5),i%4?C.wd:C.rd,x,h-.01,z,0,0,0,1,.75,1,i%4?[1.25,1,.72]:1)}}
  if(L>=3){const mx=.9,mz=1.55;B.cyl(.92,.95,.03,C.so,mx,0,mz,24,[.62,.5,.42]);B.cyl(.8,.8,.012,SEA==='winter'?C.sn:C.so,mx,.03,mz,24,SEA==='winter'?[1.05,1.2,1.35]:[.95,.76,.6]);for(let i=0;i<(SEA==='winter'?0:3);i++)B.g(new THREE.TorusGeometry(.16+i*.17,.018,6,22),C.so,mx-.12,.045,mz+.05,Math.PI/2,0,0,1,1,1,[1.25,1.02,.82]);for(let i=0;i<17;i++){const a=i*.3696;B.orb(.15,C.sn,mx+Math.cos(a)*.98,.05,mz+Math.sin(a)*.98,1.15,.7,1,[[.95,.93,.88],[.8,.79,.76],[1,.96,.86]][i%3],9)}
   B.sub(-1.35,0,hd-.62,0,b=>{for(const q of[-1,1])for(const u of[-1,1])b.box(.07,u<0?1.75:1.55,.07,C.wd2,q*.62,0,u*.24,0,1,.01);b.box(1.36,.07,.56,C.wd,0,.62,0,0,[1.1,.96,.76],.01);for(let i=0;i<8;i++)b.boxC(.175,.04,.8,i%2?C.wh:C.gn,-.62+i*.177,1.7,0,.25,0,0,i%2?TI.cream:[1.1,1.25,1.1],.01);for(let k=0;k<3;k++){b.cyl(.15,.11,.13,C.wd,-.42+k*.42,.69,0,12,[1.15,.95,.65]);for(let i=0;i<4;i++)b.blob(.07,C.dk,-.42+k*.42+(i%2-.5)*.11,.86,((i>>1)-.5)*.11,1,.9,1,k===1?[3.4,2.4,.8]:[1.6,1.2,.95],.35,i+k*3,1)}});
   if(SEA!=='winter')for(const[x,z]of[[-hw+.4,-.55],[hw-.4,hd-.95],[-hw+.45,hd-1.7]]){for(let i=0;i<5;i++){const f=flor(i);B.orb(.13,C.lf,x+(i%2-.5)*.22,.1,z+(i-2)*.13,1,.8,1,LAUB(),8);B.orb(.07,f[0],x+(i%2-.5)*.24,.22,z+(i-2)*.13,1,1,1,f[1],8)}}
   for(let i=0;i<30;i++){const u=i/29;B.orb(.04,C.gl,-hw+u*W,1.12-.2*Math.sin(u*Math.PI*7)**2,hd+.06,1,1.2,1,[1.3,1.1,.6],7)}}
  // kleine alte Eiche: Stumpf mit frischem Austrieb und Spechthöhle, darunter liegen die Trüffeln
  const sx=hw-1.65,sz=-hd+1.55;B.cyl(.46,.66,1.5,C.wd2,sx,0,sz,12,[.95,.85,.78]);B.cylC(.42,.42,.05,C.wd,sx,1.5,sz,.08,0,.06,14,[1.15,1,.75]);B.cylC(.27,.27,.06,C.wd,sx,1.505,sz,.08,0,.06,14,[1,.85,.65]);B.cylC(.17,.17,.06,C.dk,sx-.05,1.02,sz+.5,Math.PI/2-.12,0,0,14,.35);
  for(let i=0;i<7;i++){const a=i*.9+.3;B.cylC(.07,.17,.95,C.wd2,sx+Math.cos(a)*.78,.12,sz+Math.sin(a)*.78,Math.sin(a)*1.25,0,-Math.cos(a)*1.25,7,[.9,.8,.72])}
  B.cylC(.09,.14,.7,C.wd2,sx+.5,1.2,sz+.1,0,0,-.9,7,[.95,.85,.78]);if(SEA!=='winter'){const K=XK(Y),L=SEA==='herbst'?[[1.15,.62,.25],[1.05,.45,.2]]:SEA==='fruehling'?[[1.1,1.2,.75],[1,1.12,.7]]:[[.85,1,.7],[.95,1.08,.75]];for(let i=0;i<6;i++)K.blob(.34-i*.025,SEA==='herbst'?C.st:C.lf,sx+.62+Math.cos(i*1.9)*.32,1.52+(i%3)*.17,sz+.12+Math.sin(i*1.9)*.3,1.1,.85,1.1,L[i%2],.24,i+7,2);if(LV>=2)for(let i=0;i<(LV>=3?26:13);i++){const a=i*2.4,q=.35+Math.sqrt(i)*(LV>=3?.23:.2);K.blob((LV>=3?.52:.42)-i*.006,SEA==='herbst'?C.st:C.lf,sx-.1+Math.cos(a)*q,(LV>=3?3.25:2.7)+Math.sin(i*1.7)*.28+(1-q/1.6)*.55,sz+Math.sin(a)*q,1.1,.82,1.1,L[i%2],.24,i+17,2)}}
  if(LV>=2){const hh=LV>=3?1.5:1.05;B.cylC(.2,.4,hh,C.wd2,sx-.04,1.5+hh/2,sz,0,0,.04,12,[.95,.85,.78]);for(let i=0;i<5;i++){const a=i*1.257+.4;B.cylC(.05,.11,.95,C.wd2,sx-.06+Math.cos(a)*.36,1.45+hh,sz+Math.sin(a)*.36,Math.sin(a)*.9,0,-Math.cos(a)*.9,7,[.92,.82,.74])}if(LV>=3){lantern(B,sx-.85,1.75,sz+.45);B.boxC(1.1,.07,.07,C.wd2,sx-.45,2.32,sz+.25,0,.5,.12,1,.02);Y.fx.lamps.push({x:sx-.85,y:1.9,z:sz+.5});xPool(Y,sx-.7,sz+1.4,2.2,.7)}}
  for(let i=0;i<3;i++)B.blob(.2,C.lf,sx-.35+i*.1,.45+i*.3,sz+.42-i*.12,1,.7,.5,TI.moss,.3,i+2,1);
  // Pilze: Pfifferlinge am Stumpf, ein Fliegenpilz (außer im Winter)
  if(SEA!=='winter'){for(let i=0;i<5;i++){const a=2+i*.32,x=sx+Math.cos(a)*(1.05+(i%2)*.16),z=sz+Math.sin(a)*(1.05+(i%2)*.16),h=.1+(i%3)*.04;B.cyl(.026,.036,h,C.wh,x,0,z,7,TI.cream);B.g(new THREE.SphereGeometry(.08+(i%3)*.015,10,5,0,6.283,0,1.5),C.st,x,h-.01,z,0,0,0,1,.8,1,[1.15,.75,.25])}
   B.cyl(.04,.055,.2,C.wh,sx-1.1,0,sz+.35,8,1);B.g(new THREE.SphereGeometry(.15,12,6,0,6.283,0,1.5),C.rd,sx-1.1,.17,sz+.35,0,0,0,1,.85,1,1);for(let i=0;i<5;i++){const a=i*1.256;B.orb(.022,C.wh,sx-1.1+Math.cos(a)*.085,.265,sz+.35+Math.sin(a)*.085,1,.6,1,1,5)}B.orb(.022,C.wh,sx-1.1,.3,sz+.35,1,.6,1,1,5)}
  // aufgewühlte Erde mit Trüffeln, Laubstreu je Jahreszeit
  seed(9);for(const[x,z,r]of LV>=3?[[-1.5,.9,.5],[2.9,2.6,.45]]:[[.3,.9,.62],[1.5,1.5,.5],[-1.6,1.7,.55]]){erdhaufen(B,x,z,r,r*40|0);xDirt(Y,x,z,r*3.4,r*2.8,.55,1)}
  const lt=SEA==='herbst'?[70,C.st,[[1.15,.68,.32],[1.1,.85,.3],[.95,.45,.25]]]:SEA==='winter'?[0,C.st,[1]]:SEA==='fruehling'?[14,C.st,[[.9,.7,.45],[.8,.6,.4],[.9,.75,.5]]]:[10,C.lf,[[.8,.95,.6],[.9,1,.6],[.7,.85,.55]]];for(let i=0;i<lt[0];i++)B.boxC(.17,.014,.11,lt[1],-hw+.4+rnd()*(W-.8),.03,-.7+rnd()*(hd+.3),0,rnd()*3,0,lt[2][i%3]);
  for(let i=0;i<6;i++)B.blob(.34,C.st,cx-.9+(i%4)*.55,.02,f2+.35+(i>>2)*.3,1.2,.2,1,[.95,.85,.55],.2,i);
  if(SEA==='herbst')kuerbis(B,cx+1.75*kk,f2-.1,.24);else if(SEA==='winter')tanne(B,cx+1.85*kk,f2-.15,1.15);
  if(SEA!=='winter'){kram(Y,'kiste',cx+1.75*kk,0,f2+.5,.5,.62);for(let i=0;i<5;i++)B.blob(.085,C.dk,cx+1.75*kk-.13+(i%3)*.12,.3+(i>2?.05:0),f2+.44+(i%2)*.12,1,.9,1,[1.5,1.15,.95],.4,i+2,1)}kram(Y,'harke',cx+sw/2*kk+.12,.02,cz+.35,Math.PI/2,.9,[-.18,0]);kram(Y,'topf',cx-1.35*kk,0,f2+.22,0,.85);if(SEA!=='winter')kram(Y,'lavendel',cx-1.35*kk,.2,f2+.22,1.1,SEA==='fruehling'?.75:.95);
  Y.fx.lamps.push({x:cx+1.05*kk,y:1.2*kk,z:cz+1.4*kk});xPool(Y,cx+(L>1?0:1),f2+1,L>1?2.8:2.2,.7);
  schild(B,hw-.35,hd-.2,-.4);if(LV<3)tufts(B,-hw+.4,hw-.4,-hd+.4,hd-.4,16,71,.3,.6);else{tufts(B,2.2,hw-.4,-.2,hd-.4,8,71,.3,.6);tufts(B,-hw+1.2,-.4,0,hd-1.4,5,72,.3,.55)}
  weideDeko(B,-hw+.3,hw-.3,hd-.4,hd-.12,8,51);weideDeko(B,hw-.45,hw-.2,-hd+2.6,hd-.8,6,52);
  Y.h=L>=3?5:L>=2?4.2:3;xR(Y,0,0,W+.3,D+.3);xDirt(Y,0,.6,W-.4,D-1.4,.9,.5);xAO(Y,cx,cz,sw+.5,sd+.5,.6);xAO(Y,sx,sz,1.8,1.8,.5);
  const z0=f2+.4;Y.fx.pen={hin:[[sx,sz,.95],[hw-.8,gz-.55,.45]].concat(L>=2?[[-hw+.75,hd-.75,.42],[-hw+.62,.55,.65],[1.9,hd-.55,.5]]:[],L>=3?[[-1.35,hd-.62,.6]]:[]),house:{x:cx,z:cz,w:(sw+.2)*kk,d:(sd+.2)*kk},x0:-hw+.5,x1:hw-.5,z0,z1:hd-.5,sleep:[[cx-.8,z0+.15],[cx+.1,z0+.2],[cx+.9,z0+.15],[cx-.3,z0+.95]]}}
 function penGate(o,w0,d0){if(!o.stand)return[0,0];const A=angOf(o),dx=o.stand[0]-o.x,dz=o.stand[1]-o.z,c=Math.cos(A),s=Math.sin(A),lx=dx*c-dz*s,lz=dx*s+dz*c;
  const g=lx>=0?0:2,gz=lz,D=d0;return[g,Math.round(cl(gz,-D/2+1.2,D/2-1.2)*2)/2]}
 // OBSTBÄUME: Stamm + Äste (Gehölz), Krone (Obstkronen-Material), Früchte als Instanzen
 // OBSTBÄUME AUS MODELL-DATEIEN (Stylized Nature MegaKit, CC0): Stamm und Krone lädt MODELS, hier stehen nur Erdscheibe und die Stellen, an denen die Früchte hängen. Mit ?modelle=0 gelten die selbst gebauten Bäume
 const OBST_ON=!/[?&]modelle=0/.test(location.search),OBST={apfel:[{"f":"CommonTree_1","s":0.62,"pts":[[-0.79,2.74,-0.48],[0.69,2.19,0.71],[0.91,3.51,-0.25],[-0.74,2.08,0.75],[0.36,2.1,-0.61],[-0.56,3.34,0.58],[0.48,3.15,0.62],[0.05,3.29,-0.49],[-0.16,2.67,1.06],[-0.42,2.05,-0.64],[-0.08,2.7,-0.92],[-0.09,2.82,0.13],[-1.0,3.03,0.12],[-0.74,2.48,0.11],[0.67,1.85,-0.11],[-0.18,2.0,0.76],[0.59,3.09,-0.06]],"c":[-0.03,3.0,0.06],"h":4.35},{"f":"CommonTree_2","s":0.6,"pts":[[0.47,2.51,0.79],[-0.97,2.8,-0.33],[0.5,3.59,-0.62],[0.78,2.22,-0.66],[0.31,3.8,0.54],[-0.58,2.2,0.96],[-0.23,2.31,-0.67],[-0.54,2.97,0.53],[0.86,3.0,-0.04],[-0.66,2.16,0.12],[-0.16,3.43,-0.04],[0.12,3.07,0.61],[0.12,3.0,-0.43],[-0.36,2.94,-0.55],[0.61,3.52,0.15],[0.3,2.62,0.17],[0.6,2.19,-0.15]],"c":[-0.07,3.19,0.17],"h":4.44}],hasel:[{"f":"Busch","s":1.6,"y":0.55,"pts":[[0.31,1.59,0.74],[1.08,1.96,-0.83],[0.04,0.78,-0.74],[1.35,1.63,0.28],[-0.6,1.57,1.2],[-0.69,1.47,-0.49],[-0.21,0.97,0.75],[-0.19,1.39,-1.18],[0.69,1.29,-0.69],[0.17,1.89,-0.78],[0.58,2.14,0.72],[-0.07,1.32,1.18],[-1.25,2.15,-0.01],[0.15,1.36,-0.7],[0.6,1.96,-0.23],[0.1,2.25,0.31]],"c":[0.03,0.64,-0.02],"h":2.9}],kirsche:[{"f":"CommonTree_5","s":0.64,"pts":[[0.61,2.52,0.52],[-0.21,3.54,-0.99],[-0.52,1.88,-0.6],[-0.7,3.02,0.16],[-0.26,2.09,0.62],[-0.2,2.62,-0.64],[0.37,3.24,-0.35],[-0.11,3.17,0.61],[-0.53,2.72,0.82],[-0.77,2.08,-0.05],[-0.56,3.18,-0.63],[0.76,2.95,0.11],[-0.66,2.19,0.38],[0.73,2.47,0.07],[-0.17,3.14,-0.81],[0.58,2.93,0.54],[-0.8,3.27,-0.01],[-0.77,2.03,-0.38]],"c":[-0.02,2.93,-0.06],"h":4.33}]};
 const obstVar=(type,sd)=>OBST_ON&&OBST[type]?OBST[type][sd%OBST[type].length]:null;
 function bObst(X,type,sd,kind,ground){const m=obstVar(type,sd),T=XT(X);T.blob(.42,C.so,0,.01,0,1.25,.14,1.25,[.8,.68,.58],.1,sd+2,1);seed(sd*7+3);if(SEA==='herbst')for(let i=0;i<26;i++){const a=rnd()*6.28,r=.5+rnd()*1.7;T.boxC(.17,.015,.11,C.st,Math.cos(a)*r,.03,Math.sin(a)*r,0,rnd()*3,0,[[1.15,.68,.32],[1.1,.85,.3],[.95,.45,.25]][i%3])}
  else if(SEA==='fruehling')for(let i=0;i<18;i++){const a=rnd()*6.28,r=.5+rnd()*1.5;T.boxC(.08,.012,.06,C.wh,Math.cos(a)*r,.03,Math.sin(a)*r,0,rnd()*3,0,i%2?TI.pink:1)}
  X.fx.fruit={kind,pts:m.pts,ground};X.h=m.h;xC(X,0,0,.5);X.fx.ao.push({c:1,x:0,z:0,r:2.1,amt:.5})}
 // ASTBAUM: Stamm teilt sich in Hauptäste, diese in Zweige. An den Zweigenden sitzen einzelne Laubbüschel, dazwischen bleibt Astwerk sichtbar
 const _AY=new THREE.Vector3(0,1,0),_AD=new THREE.Vector3(),_AQ=new THREE.Quaternion();
 function limb(T,a,b,r0,r1,t,seg){_AD.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]);const l=_AD.length(),g=new THREE.CylinderGeometry(r1,r0,l*1.04,seg,1,false);_AQ.setFromUnitVectors(_AY,_AD.normalize());g.applyQuaternion(_AQ);g.translate((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2);T.g(g,C.wd2,0,0,0,0,0,0,1,1,1,t)}
 function astBaum(T,sd,o){seed(sd*13+3);const cl=[];
  const grow=(p,d,l,r,lv)=>{const bend=lv?.0:.12,m=[p[0]+d[0]*l*.5,p[1]+d[1]*l*.5-bend,p[2]+d[2]*l*.5],e=[p[0]+d[0]*l,p[1]+d[1]*l+bend,p[2]+d[2]*l];
   if(lv===0){limb(T,p,m,r,r*.84,o.bk,8);limb(T,m,e,r*.84,r*.68,o.bk,8)}else limb(T,p,e,r,r*.66,o.bk,lv===1?6:5);
   if(lv>=2){cl.push([o.cr*(.82+rnd()*.34),e[0]+d[0]*.18,e[1]+.12,e[2]+d[2]*.18]);return}
   const n=2+(lv===0&&rnd()<.5?1:0),az0=Math.atan2(d[2],d[0]);for(let i=0;i<n;i++){const az=az0+(i-(n-1)/2)*o.sp+(rnd()-.5)*.4,up=Math.min(.94,Math.max(.12,d[1]+(rnd()-.45)*.5-(lv?.12:0))),h=Math.sqrt(1-up*up);grow(e,[Math.cos(az)*h,up,Math.sin(az)*h],l*(.62+rnd()*.14),r*.6,lv+1)}
   cl.push([o.cr*(.8+rnd()*.25),e[0],e[1]+.28,e[2]])};
  for(let i=0;i<o.n;i++){const az=i*6.283/o.n+sd*.9+(rnd()-.5)*.5,up=o.up+(rnd()-.5)*.16,h=Math.sqrt(1-up*up);grow([Math.cos(az)*.06,o.h0,Math.sin(az)*.06],[Math.cos(az)*h,up,Math.sin(az)*h],o.l*(.9+rnd()*.2),o.r,0)}
  grow([0,o.h0,0],[.08,.99,.05],o.l*.75,o.r*.9,1);return cl}
 // Laubbüschel: unten und innen dunkler, oben heller, jedes etwas anders getönt
 function laub(K,cl,sd,tints,sy=.8){let y0=1e9,y1=-1e9;for(const c of cl){y0=Math.min(y0,c[2]);y1=Math.max(y1,c[2])}
  cl.forEach(([r,x,y,z],i)=>{const k=.74+(y-y0)/(y1-y0+.01)*.36,t=tints[i%tints.length];K.blob(r,C.lf,x,y,z,1.08,sy,1.08,t.map(v=>v*k),.17,i*3+sd,2)})}
 function haengen(cl,n){const pts=[];for(let i=0;i<n;i++){const[r,cx,cy,cz]=cl[(i*5+1)%cl.length],a=i*2.4+rnd()*.6,b=-.7+rnd()*1.05;pts.push([cx+Math.cos(a)*r*Math.cos(b)*1.02,cy+Math.sin(b)*r*.8,cz+Math.sin(a)*r*Math.cos(b)*1.02])}return pts}
 // APFELBAUM: kurzer knorriger Stamm, breit ausladende Äste, lockere Krone, Äpfel hängen unter dem Laub
 function bApfel(X,sd,own){if(!own&&obstVar('apfel',sd))return bObst(X,'apfel',sd,'apfel',[[.8,.08,1.1],[-.6,.08,1.3],[1.3,.08,.2]]);const T=XT(X),K=XK(X),bk=[.98,.9,.84];seed(sd*3+1);T.cyl(.25,.44,.4,C.wd2,0,0,0,10,bk);T.cylC(.21,.26,.62,C.wd2,.03,.68,0,0,0,-.07,10,bk);T.cylC(.2,.215,.5,C.wd2,.02,1.2,.01,.04,0,.08,10,bk);for(let i=0;i<4;i++)T.boxC(.5,.16,.2,C.wd2,Math.cos(i*1.6+.4)*.36,.08,Math.sin(i*1.6+.4)*.36,0,-(i*1.6+.4),-.3,bk,.07);
  T.orb(.2,C.wd2,.2,.85,.12,1,.8,.8,bk,6);
  const cl=astBaum(T,sd,{n:4,h0:1.38,up:.66,l:.86,r:.13,sp:.9,cr:.5,bk});laub(K,cl,sd,[[.84,1,.74],[.92,1.08,.78],[.78,.95,.7],[.88,1.02,.72]]);
  X.fx.fruit={kind:'apfel',pts:haengen(cl,24),ground:[[.8,.08,1.1],[-.6,.08,1.3],[1.3,.08,.2]]};X.h=4.4;xC(X,0,0,.55);X.fx.ao.push({c:1,x:0,z:0,r:2.1,amt:.5})}
 const BUSCH_PTS=[[0.191,0.652,0.462],[0.677,0.883,-0.517],[0.026,0.141,-0.465],[0.843,0.672,0.173],[-0.376,0.636,0.753],[-0.431,0.573,-0.309],[-0.129,0.262,0.468],[-0.117,0.525,-0.74],[0.43,0.465,-0.432],[0.106,0.839,-0.49],[0.362,0.996,0.449],[-0.043,0.484,0.735],[-0.782,0.998,-0.007],[0.091,0.506,-0.439],[0.373,0.881,-0.145],[0.062,1.062,0.194],[-0.491,0.845,0.52],[-0.003,1.102,-0.436],[0.224,0.429,0.66],[0.62,0.758,0.233],[-0.172,0.294,-0.512],[0.406,0.592,0.344],[0.196,0.18,0.443]];
 function bHasel(X,sd){const T=XT(X),mo=obstVar('hasel',sd);if(mo){seed(sd+7);for(let i=0;i<9;i++){const a=i*.7+rnd()*.3,t=.18+rnd()*.22,l=1+rnd()*.35;T.cylC(.035,.06,l,C.wd2,Math.cos(a)*(.12+l*t*.5),l*.46,Math.sin(a)*(.12+l*t*.5),Math.sin(a)*t,0,-Math.cos(a)*t,5,[.95,.85,.75])}
   if(SEA==='herbst')for(let i=0;i<20;i++){const a=rnd()*6.28,r=.5+rnd()*1.2;T.boxC(.16,.015,.11,C.st,Math.cos(a)*r,.03,Math.sin(a)*r,0,rnd()*3,0,[[1.15,.85,.35],[1.1,.7,.3]][i%2])}
   X.fx.fruit={kind:'nuss',pts:mo.pts,ground:[]};X.h=2.9;xC(X,0,0,1.1);X.fx.ao.push({c:1,x:0,z:0,r:1.8,amt:.5});return}
  const K=XK(X);seed(sd+7);for(let i=0;i<9;i++){const a=i*.7+rnd()*.3,t=.25+rnd()*.25,l=1.8+rnd()*.8;T.cylC(.035,.06,l,C.wd2,Math.cos(a)*(.15+l*t*.5),l*.48,Math.sin(a)*(.15+l*t*.5),Math.sin(a)*t,0,-Math.cos(a)*t,5,[.95,.85,.75])}
  const cr=[[.95,0,1.7,0],[.75,.7,1.35,.35],[.75,-.65,1.4,-.2],[.7,.1,2.3,-.1],[.6,-.3,1.2,.7],[.65,.5,1.9,-.55]];if(SEA!=='winter')cr.forEach(([r,x,y,z],i)=>K.blob(r,SEA==='herbst'?C.st:C.lf,x,y,z,1,.9,1,SEA==='herbst'?[[.62,.62,.5],[.55,.5,.45],[.66,.58,.4]][i%3]:[1.05,.95,1.1][i%3],.2,i+3));
  const pts=[];for(let i=0;i<10;i++){const[r,cx,cy,cz]=cr[i%cr.length],a=i*2.1+.5,b=-.2+rnd()*.6;pts.push([cx+Math.cos(a)*r*Math.cos(b)*.97,cy+Math.sin(b)*r*.85,cz+Math.sin(a)*r*Math.cos(b)*.97])}
  X.fx.fruit={kind:'nuss',pts,ground:[]};if(SEA==='winter'){for(let i=0;i<22;i++){const a=i*2.4,l=.5+rnd()*.5,y=1+rnd()*1,r=.3+rnd()*.5;T.cylC(.012,.022,l,C.wd2,Math.cos(a)*r,y+l*.4,Math.sin(a)*r,Math.sin(a)*.6,0,-Math.cos(a)*.6,4,[1.05,.9,.8])}}X.h=3;xC(X,0,0,1.1);X.fx.ao.push({c:1,x:0,z:0,r:1.8,amt:.5})}
 // KIRSCHBAUM: rotbraune Ringelborke, runde Krone; Kirschen paarweise, im Frühling Blüten
 function bKirsche(X,sd,own){if(!own&&obstVar('kirsche',sd))return bObst(X,'kirsche',sd,'kirsche',[[.7,.06,1],[-.5,.06,1.2]]);const T=XT(X),K=XK(X),bk=[1.15,.72,.68];seed(sd*5+2);T.cyl(.19,.27,1.9,C.wd2,0,0,0,8,bk);for(let i=0;i<5;i++)T.cyl(.2+i*.0,.205,.04,C.dk,0,.3+i*.32,0,8,.6);
  T.cyl(.25,.42,.35,C.wd2,0,0,0,10,[1.1,.7,.66]);const cr=astBaum(T,sd+4,{n:4,h0:1.85,up:.8,l:.85,r:.105,sp:.8,cr:.47,bk});laub(K,cr,sd+20,[[.74,.94,.72],[.82,1,.76],[.7,.9,.68]],.85);
  const pts=haengen(cr,18);
  X.fx.fruit={kind:'kirsche',pts,ground:[[.7,.06,1],[-.5,.06,1.2]]};X.h=5;xC(X,0,0,.5);X.fx.ao.push({c:1,x:0,z:0,r:2.1,amt:.5})}
 // DEKO zum Kaufen
 function bDekoX(X,key,w,d){const B=X.B;
  if(key==='d_bank'){B.box(1.7,.09,.46,C.wd,0,.36,.05,0,1.1,.02);B.boxC(1.7,.36,.07,C.wd,0,.72,-.2,-.12,0,0,1.05,.02);for(const s of[-.7,.7]){B.box(.1,.36,.4,C.wd2,s,0,.05,0,1);B.box(.08,.5,.08,C.wd2,s,.4,-.19,0,1)}
   tufts(B,-.9,.9,-.4,.4,4,81);X.h=1;xR(X,0,0,1.8,.6);xAO(X,0,0,2,.9,.4)}
  else if(key==='d_laterne'){lantern(B,0,2.6,0,true);B.box(.45,.12,.45,C.sn,0,0,0,0,.8,.03);X.h=3;X.fx.lamps.push({x:0,y:2.8,z:0});xPool(X,0,.2,3.4,1);xC(X,0,0,.3);xAO(X,0,0,.8,.8,.35)}
  else if(key==='d_kuebel'){B.cyl(.44,.36,.52,C.wd,0,0,0,12,[1.05,.9,.75]);for(const y of[.1,.4])B.cyl(.45-y*.12,.45-y*.12,.05,C.dk,0,y,0,12,.7);B.cyl(.4,.4,.04,C.so,0,.48,0,12,.8);
   seed(3);const F=FLOR[SEA];if(SEA==='winter'){B.cone(.38,1,C.lf,0,.48,0,10,[.4,.66,.48]);for(let i=0;i<6;i++)B.orb(.055,C.rd,Math.cos(i*1.05)*.28,.62+(i%2)*.18,Math.sin(i*1.05)*.28,1,1,1,1,5)}else for(let i=0;i<7;i++){const a=i*.9,r=i?.25:0;B.blob(.17,C.lf,Math.cos(a)*r,.62,Math.sin(a)*r,1,.8,1,LAUB(),.2,i,0);B.orb(.09,F[i%5][0],Math.cos(a)*r+.04,.74,Math.sin(a)*r,1,.8,1,F[i%5][1],6)}
   X.h=1;xC(X,0,0,.5);xAO(X,0,0,1.1,1.1,.4)}
  else if(key==='d_zaun'){const L=Math.max(w,d)-.2,ax=w>=d;B.sub(0,0,0,ax?0:Math.PI/2,b=>{fenceL(b,-L/2,0,L/2,0,{pick:1,h:.95,step:1.4,pc:C.wh,ptint:1,pt:[1,1,1],rc:C.wh,rt:.95})});X.h=1;xR(X,0,0,w,d);xAO(X,0,0,w+.2,d+.2,.25)}
  else if(key==='d_vogelhaus'){B.cyl(.06,.07,1.6,C.wd2,0,0,0,6,1);B.box(.5,.5,.45,C.wd,0,1.6,0,0,[1.1,.85,.65],.03);B.sub(0,2.1,0,0,b=>gableZ(b,0,0,0,.55,.5,.25,C.wd,[1.1,.85,.65],C.rf,1,.08,{step:.2}));
   B.cylC(.08,.08,.03,C.dk,0,1.92,.23,Math.PI/2,0,0,10,.5);B.cylC(.015,.015,.15,C.wd2,0,1.78,.3,Math.PI/2,0,0,4,1);B.orb(.07,C.rd,.12,2.5,.05,1.2,.9,.9,[.8,.55,.4],6);B.orb(.045,C.rd,.19,2.55,.05,1,1,1,[.8,.55,.4],5);
   tufts(B,-.3,.3,-.3,.3,2,82);X.h=2.6;xC(X,0,0,.3);xAO(X,0,0,.7,.7,.35)}
  else if(key==='d_heu'){B.cylC(.62,.62,1.05,C.st,-.5,.62,0,0,0,Math.PI/2,14,[1.02,.9,.6]);B.cylC(.5,.5,1.07,C.st,-.5,.62,0,0,0,Math.PI/2,14,[.88,.76,.5]);
   B.box(.9,.5,.55,C.st,.62,0,.05,.15,[1,.88,.56],.06);B.box(.9,.5,.55,C.st,.55,.5,.0,-.12,[1.05,.92,.6],.06);for(const y of[.15,.35])B.box(.92,.03,.57,C.wd2,.62,y,.05,.15,.8);
   seed(7);for(let i=0;i<8;i++)B.boxC(.4,.02,.05,C.st,-1+rnd()*2,.02,-.6+rnd()*1.2,0,rnd()*3,0,[1,.9,.55]);X.h=1.4;xR(X,0,0,w,d);xAO(X,0,0,w+.2,d+.2,.4)}
  else if(key==='d_karre'){kram(X,'karre',0,0,0,Math.PI/2,1);if(SEA==='herbst'){kram(X,'kuerbis',-.2,.36,0,.5,.95);kram(X,'kuerbisk',.25,.36,.05,2,.85)}else if(SEA==='winter'){for(let i=0;i<5;i++)B.cylC(.09,.09,.8,C.wd2,-.05,.46+(i>2?.15:0),-.2+(i%3)*.19,0,0,Math.PI/2,7,[1.05,.95,.8])}else{for(let i=0;i<2;i++){kram(X,'topf',-.25+i*.5,.36,0,i,.85);kram(X,i?'klee':'lavendel',-.25+i*.5,.54,0,i*2,1)}}X.h=1.2;xR(X,0,0,w,d);xAO(X,0,0,w,d,.4)}
  else if(key==='d_lavendel'){for(const[x,z,k]of[[-.32,0,1],[.32,.05,.85],[0,.36,.7]]){kram(X,'topf',x,0,z,x*3,k);if(SEA==='winter')B.cone(.17*k,.5*k,C.lf,x,.3*k,z,9,[.4,.66,.48]);else kram(X,k===.85?'klee':'lavendel',x,.22*k,z,x*5+1,k*1.1)}X.h=1;xC(X,0,.1,.55);xAO(X,0,.1,1.3,1.1,.4)}
  else if(key==='d_sitz'){kram(X,'kiste',0,0,0,.1,1);B.box(1.05,.06,.8,C.wd2,0,.52,0,.1,1.15,.02);kram(X,'hocker',-.85,0,.1,0,1);kram(X,'hocker',.85,0,.15,1,1);kram(X,'schemel',.1,0,.8,.2,.8);if(SEA==='winter'){B.cyl(.07,.06,.13,C.rd,-.2,.58,.05,9,1);B.cyl(.07,.06,.13,C.gn,.2,.58,-.05,9,1.2)}else kram(X,'topf',0,.58,0,0,.5);if(SEA==='fruehling'||SEA==='sommer')kram(X,'klee',0,.68,0,0,.8);if(SEA==='herbst')kram(X,'kuerbisk',.05,.62,0,0,.5);X.h=1;xR(X,0,.1,w,d-.2);xAO(X,0,.1,w,d,.4)}
  else if(key==='d_geraet'){for(const x of[-.75,.75])B.box(.11,1.15,.11,C.wd2,x,0,0,0,1,.03);for(const y of[.45,.95])B.box(1.75,.1,.07,C.wd,0,y,0,0,1.05,.02);kram(X,'schaufel',-.5,.02,.2,.05,1,[-.13,.05]);kram(X,'harke',0,.02,.22,0,1,[-.13,-.04]);kram(X,'hacke',.48,.02,.2,-.1,1,[-.1,.03]);kram(X,'kanne',.95,0,.3,-.6,.9);X.h=1.3;xR(X,0,.1,w,.5);xAO(X,0,.1,w,.7,.4)}
  else{B.box(Math.min(w,1),.6,Math.min(d,1),C.wd,0,0,0,0,1,.05);X.h=1;xR(X,0,0,w,d)}}
 // BRÜCKE (Holzsteg mit Geländer, Länge entlang x) – Ruine: Lücken, abgesackte Bohlen, kaputtes Geländer
 function bBruecke(X,R,L,w){const B=X.B,n=14;B.sub(0,0,0,Math.PI/2,b=>{seed(17);
   for(let i=0;i<n;i++){const z=-L/2+(i+.5)*L/n,y=.1+.22*Math.cos(z/L*Math.PI),tl=Math.atan2(-.22*Math.PI/L*Math.sin(z/L*Math.PI),1);
    if(R){if(i%3===1||i===6||i===7)continue;if(i%4===0){b.boxC(w*.7,.1,L/n-.03,C.wd,(rnd()-.5)*.6,y-.35,z,tl+.5,rnd()*.4,.3,[.75,.68,.6],.015);continue}}
    b.boxC(w,.1,L/n-.03,C.wd,0,y,z,tl,0,0,R?[.8,.72,.64]:(i%2?1.04:.95),.015)}
   for(const s of[-1,1]){for(let i=0;i<=4;i++){const z=-L/2+.2+i*(L-.4)/4,y=.1+.22*Math.cos(z/L*Math.PI);if(R&&s>0&&i%2)continue;b.box(.13,R?.45+(i%2)*.3:1,.13,C.wd2,s*(w/2-.05),y-.05,z,0,R?[.8,.72,.64]:1,.03)}
    if(!R){b.boxC(.1,.1,L-.2,C.wd,s*(w/2-.05),1.0,0,0,0,0,1.1,.03);b.boxC(.08,.08,L-.2,C.wd,s*(w/2-.05),.55,0,0,0,0,1,.02)}
    else if(s<0)b.boxC(.1,.1,L*.45,C.wd,s*(w/2-.05),.45,-L*.2,.3,0,0,[.8,.72,.64],.03);
    for(const e of[-1,1])b.box(.7,.4,.5,C.sn,s*(w/2+.1),-.1,e*(L/2-.2),0,.8,.1);b.box(.2,1,L-1.2,C.wd2,s*(w/2-.2),-.95,0,0,R?[.7,.66,.6]:.8,.02)}
   if(R){b.boxC(.25,.08,1.6,C.wd,.7,-.15,.9,.4,.3,0,[.75,.68,.6]);nettles(b,-w/2-.5,w/2+.5,L/2-.2,L/2+.8,3,91)}});
  X.h=1.2;if(!R){X.fx.steg={x0:-L/2,x1:L/2,z0:-w/2+.25,z1:w/2-.25,y:.25,arc:L,ax:'x'};X.fx.lamps.push({x:L/2+.5,y:1.6,z:w/2+.3,pole:1});xPool(X,L/2+.5,w/2+.3,2.2,.55);lantern(B,L/2+.5,1.4,w/2+.3,true)}}
 // ANGELSTELLE am Bach (zeigt nach Westen). Ruine: schiefe Pfähle. 1 einfacher Steg · 2 Geländer, Eimer, Kiste · 3 Bank und Laterne auf dem Steg · 4 Ruderboot und Netz · 5 kleines Angelhäuschen am Ufer. Der Steg bleibt immer gleich kurz
 function bSteg(X,R,L0=1){const B=X.B,x0=1.2,x1=-1.7,L=x0-x1,cx=(x0+x1)/2,nb=9;seed(23);
  for(let i=0;i<nb;i++){const x=x1+(i+.5)*L/nb;if(R&&(i%2===0||i===5))continue;B.boxC(L/nb-.04,.09,R?1.1:1.5,C.wd,x,.1,R?(rnd()-.5)*.3:0,0,R?(rnd()-.5)*.3:0,R?(rnd()-.5)*.15:0,R?[.78,.7,.62]:(i%2?1.05:.95)*(L0===1?.92:1),.015)}
  for(const z of[-.68,.68])B.box(L,.12,.12,C.wd2,cx,-.06,z,0,R?[.75,.7,.64]:1);for(const x of[x1+.15,cx-.5,x0-.15])for(const z of[-.7,.7])B.boxC(.16,1.1,.16,C.wd2,x,-.4,z,R?(rnd()-.5)*.25:0,0,R?(rnd()-.5)*.25:0,.95,.03);
  if(R){B.box(.12,.5,.12,C.wd2,x1+.12,.1,-.72,0,.8);B.boxC(.1,.08,1.2,C.wd2,x1+.6,-.1,.3,.3,.6,0,.8);X.h=.6;return}
  X.fx.steg={x0:x1,x1:x0,z0:-.75,z1:.75,y:.15};
  const eimer=(x,z)=>{B.cyl(.22,.18,.35,C.sl,x,.15,z,10,[.9,.95,1]);B.cyl(.2,.2,.02,C.sn,x,.48,z,10,[.5,.65,.8]);B.g(new THREE.TorusGeometry(.2,.012,5,12,Math.PI),C.dk,x,.5,z,0,.4,0,1,1,1,.8)},rute=(x,z,ry=0)=>{B.sub(x,0,z,ry,b=>{b.cylC(.03,.02,2.4,C.wd2,0,.9,0,0,0,1.1,5,1.1);b.cylC(.007,.007,1.6,C.wh,-1.25,.65,0,0,0,.05,3,1)})};
  if(L0===1){eimer(x1+1.3,.45);X.h=.6;return}
  const ph=(x,z,y=.75)=>B.box(.11,y,.11,C.wd2,x,.1,z,0,1,.02);
  for(const z of[-.7,.7])ph(x1+.1,z);B.box(.08,.08,1.5,C.wd,x1+.1,.82,0,0,1.05,.02);for(const x of[-.55,.55])ph(x,-.7);B.box(2.2,.08,.08,C.wd,-.55,.8,-.7,0,1.05,.02);
  eimer(x1+.55,.45);rute(x1+.75,-.3);B.box(.42,.28,.3,C.wd,x1+2.3,.15,.45,.3,1.05,.03);if(L0===2){X.h=1;return}
  // 3: Bank und Laterne
  const bx=-.35;B.box(.95,.07,.36,C.wd,bx,.48,-.42,0,1.12,.03);B.boxC(.95,.3,.06,C.wd,bx,.8,-.6,-.08,0,0,1.08,.03);for(const u of[-.38,.38])B.box(.08,.36,.32,C.wd2,bx+u,.12,-.42,0,1,.02);B.box(.36,.06,.34,C.rd,bx-.2,.55,-.42,0,[1.05,.72,.6],.03);
  B.box(.11,1.75,.11,C.wd2,.95,.05,-.74,0,1,.03);B.boxC(.4,.07,.07,C.wd2,.8,1.76,-.74,0,0,0,1);B.sub(.66,1.22,-.74,0,b=>lantern(b,0,0,0));X.fx.lamps.push({x:.66,y:1.45,z:-.6});xPool(X,.7,0,2.2,.7);if(L0===3){X.h=1.9;return}
  // 4: Ruderboot (klein, am Steg vertäut) und Netz zum Trocknen
  B.sub(-1,-.1,1.75,.1,b=>{const u=(a,l)=>{const c=new THREE.Shape();c.moveTo(0,l);c.bezierCurveTo(a*1.15,l*.55,a*1.1,-l*.35,a*.72,-l);c.lineTo(-a*.72,-l);c.bezierCurveTo(-a*1.1,-l*.35,-a*1.15,l*.55,0,l);return c},ring=(a,l,w,h,y,p,c)=>{const o=u(a,l);o.holes.push(u(a-w,l-w*1.6));b.g(new THREE.ExtrudeGeometry(o,{depth:h,bevelEnabled:false,curveSegments:10}),p,0,y,0,-Math.PI/2,0,0,1,1,1,c)};
   b.g(new THREE.ExtrudeGeometry(u(.36,.9),{depth:.07,bevelEnabled:false,curveSegments:10}),C.wd2,0,.02,0,-Math.PI/2,0,0,1,1,1,.85);ring(.4,.96,.07,.13,.03,C.gn,[.95,1.05,.98]);ring(.44,1.02,.08,.12,.15,C.wh,TI.cream);ring(.47,1.06,.1,.045,.27,C.wd,1.1);for(const z of[-.5,.08])b.box(.74,.05,.2,C.wd,0,.2,z,0,1.12,.02);
   for(const o of[-1,1]){b.cylC(.02,.02,1.35,C.wd,o*.2,.32,.1,Math.PI/2,o*.06,0,6,1.15);b.boxC(.13,.025,.3,C.wd,o*.24,.32,.78,0,o*.06,0,1.12,.01)}});B.cylC(.015,.015,.5,C.st,-.95,.16,.72,1.1,0,0,5,[.8,.7,.5]);
  {const nx=2.05,nz=1.35;for(const o of[-1,1])B.box(.08,1.25,.08,C.wd2,nx+o*.62,0,nz,0,1,.02);B.box(1.36,.07,.07,C.wd2,nx,1.2,nz,0,1,.02);for(let i=0;i<8;i++){const c=Math.abs(i-3.5);B.box(.014,.62+c*.05,.014,C.st,nx-.52+i*.149,.52-c*.05,nz,0,[.95,.9,.78])}for(let i=0;i<4;i++)B.box(1.1,.014,.014,C.st,nx,.58+i*.17,nz,0,[.95,.9,.78]);for(let i=0;i<4;i++)B.orb(.05,C.rd,nx-.45+i*.3,1.17,nz+.03,1,1,1,1,6)}
  if(L0===4){xR(X,2.05,1.35,1.4,.3);X.h=1.9;return}
  // 5: Angelhäuschen, gerade so groß wie ein Gartenhäuschen
  const hx=3.1,hz=2.75,w=1.75,d=1.5,h=1.6,f=d/2,wt=[.8,.95,1.02];
  B.sub(hx,0,hz,-.12,b=>{b.box(w+.16,.16,d+.16,C.sn,0,-.02,0,0,.78,.04);b.box(w,h,d,C.wd,0,.12,0,0,wt,.02);planks(b,w-.06,h,.045,C.wd,0,.12,f,6,wt);for(const o of[-1,1]){b.sub(o*w/2,0,0,o*Math.PI/2,c=>{planks(c,d-.06,h,.045,C.wd,0,.12,0,5,wt);win(c,0,1.12,.02,.42,.42,{})});b.box(.12,h,.12,C.wh,o*(w/2-.02),.12,f-.02,0,TI.cream,.02)}
   gableZ(b,0,h+.12,0,w+.04,d+.04,.78,C.wd,wt,C.rf,[.98,.92,.9],.22,{barge:C.wh,step:.22,wulst:.26});
   b.box(.74,1.36,.08,C.wh,-.32,.1,f+.03,0,TI.cream,.02);planks(b,.6,1.26,.05,C.gn,-.32,.13,f+.08,4,[1.02,1.1,1.04]);b.orb(.035,C.dk,-.12,.75,f+.13,1,1,1,1.2,7);win(b,.42,1.08,f+.03,.4,.42,{box:true});
   b.sub(0,h+.38,f+.27,0,c=>{const T=[1,1.12,1.2];c.orb(.14,C.sl,0,0,0,1.65,.72,.35,T,12);c.g(new THREE.ConeGeometry(.1,.14,4),C.sl,.27,0,0,0,0,Math.PI/2,1,1,.35,T);c.orb(.022,C.dk,-.14,.03,.045,1,1,1,.5,6)});
   b.box(.9,.08,.4,C.sn,-.32,-.01,f+.26,0,.88,.03);b.cyl(.2,.17,.42,C.wd2,w/2+.05,0,f+.22,10,1.1);b.cyl(.21,.21,.04,C.dk,w/2+.05,.26,f+.22,10,.8);for(let i=0;i<3;i++)b.orb(.07,C.sl,w/2-.01+i*.05,.44,f+.17+i*.05,1.7,.6,.7,[1,1.12,1.2],7);
   for(let i=0;i<2;i++)b.cylC(.018,.014,1.7,C.wd,-w/2-.1-i*.08,.85,f-.1-i*.18,-.1,0,.06+i*.03,5,1.1);tufts(b,-w/2,w/2,-f-.4,-f-.1,4,81)});
  xR(X,hx,hz,w+.3,d+.3);xAO(X,hx,hz,w+.4,d+.4,.6);xDirt(X,hx-.3,hz+f+.4,1.5,1,.5);X.h=2.7}
 function angelReeds(o,D){const P=D.plant;seed(77);for(let i=0;i<14;i++){const x=o.x+.4+rnd()*1.2,z=o.z+(rnd()<.5?-1:1)*(1+rnd()*.9);P.cylC(.022,.03,1.1+rnd()*.7,C.gr,x,.4,z,(rnd()-.5)*.3,0,(rnd()-.5)*.3,4,TI.olive);if(i%4===0)P.cylC(.05,.05,.26,C.wd2,x,1.1+rnd()*.3,z,0,0,0,6,.9)}}
 function bridgePaths(D){for(const br of LAYOUT.bridges)if(br.area===D.name){const L=br.len;D.extraPaths.push({pts:[[br.x+L/2-.3,br.z],[br.x+L/2+1.5,br.z]],w:2.2},{pts:[[br.x-L/2+.3,br.z],[br.x-L/2-2,br.z+.3],[br.x-L/2-7,br.z+1.5]],w:2,amt:.8})}}
 // Bau-Material für Brücke/Steg im Bau
 function bauKit(B,x,z){for(let i=0;i<5;i++)B.box(1.9,.08,.26,C.wd,x,i*.09,z,.08*i,[1.2,1.05,.85]);for(const s of[-1,1]){B.boxC(.08,.7,.08,C.wd2,x+1.6+s*.35,.3,z+.3,0,0,s*.3,1);B.boxC(.08,.7,.08,C.wd2,x+1.6+s*.35,.3,z-.3,0,0,s*.3,1)}B.box(1,.1,.12,C.wd2,x+1.6,.6,z,Math.PI/2,1)}


 /* ---------- FESTE OBJEKTE OHNE ZUSTAND (Wald, Wegweiser, Brett, Deko aus LAYOUT) ---------- */
 // AUFTRAGSBRETT mit Zetteln
 /* AUFTRAGSBRETT IN STUFEN: Ruine · 1 Bretter an zwei Pfählen (2 Zettel) · 2 Brett mit Holzdach (3) · 3 Ziegeldach und Briefkasten (4) · 4 Klinkersockel mit Blumen (5) · 5 Auftragslaube mit Glocke (6) */
 const GOLDZ=typeof location!=='undefined'&&/[?&]goldzettel/.test(location.search);
 function zettel(b,x,y,z,i,k=1){const w=.5*k,h=.62*k,rz=((i*37)%7-3)*.022,t=GOLDZ&&i===1?[1.05,.7,.2]:[[1,.97,.86],[1,.99,.95],[.98,.92,.76]][i%3];
  b.boxC(w,h,.025,C.wh,x,y,z,-.03,0,rz,t);const D=[[C.rd,1],[C.st,[1.05,.6,.2]],[C.gn,1.15],[C.st,1.1],[C.rd,TI.pink],[C.gl,TI.blue]][i%6];
  b.orb(.085*k,D[0],x-.0*w,y+.1*k,z+.02,1,1,.35,D[1],9);for(let q=0;q<3;q++)b.boxC(w*(q===2?.4:.68),.028*k,.012,C.wd2,x-(q===2?.07:0),y-(.07+q*.075)*k,z+.017,0,0,rz,.9);b.orb(.045,i%2?C.st:C.rd,x,y+h*.42,z+.035,1,1,1,1,7)}
 function schneeDach(b,by,w,d,rise,ov){if(SEA!=='winter')return;const a=Math.atan2(rise,w/2),L=Math.hypot(w/2,rise)+ov-.1;for(const q of[-1,1])b.boxC(L,.13,d+ov*2-.08,C.wh,q*Math.cos(a)*L/2+q*Math.sin(a)*.2,by+rise+.06-Math.sin(a)*L/2+Math.cos(a)*.2,0,0,0,-q*a,[1.02,1.03,1.06],.06);b.boxC(.5,.14,d+ov*2-.06,C.wh,0,by+rise+.36,0,0,0,0,[1.02,1.03,1.06],.06)}
 function brettRuine(X){const B=X.B;seed(71);
  // linker Pfosten steht schief, rechter ist abgebrochen
  B.boxC(.2,2.3,.2,C.wd2,-1.2,1.12,0,.03,.1,.09,[.95,.9,.86],.04);B.boxC(.2,1.05,.2,C.wd2,1.2,.5,0,-.04,-.1,-.1,[.95,.9,.86],.04);B.cone(.09,.3,C.wd2,1.29,.98,0,5,[1.15,1.05,.95],0,-.12);B.cone(.06,.2,C.wd2,1.2,.98,.05,5,[1.15,1.05,.95],0,.1);
  // Bretter: zwei hängen noch, eins ist gerissen, zwei liegen im Gras
  B.boxC(2.5,.3,.06,C.wd,-.02,.86,.12,0,0,-.05,mgrau(),.02);B.boxC(2.1,.3,.06,C.wd,-.3,1.3,.13,.05,0,-.3,mgrau(),.02);B.boxC(.8,.28,.06,C.wd,-.95,1.86,.13,0,0,.1,mgrau(),.02);
  B.boxC(1.7,.07,.3,C.wd,.75,.08,.85,.04,.5,0,mgrau(),.02);B.boxC(1.3,.07,.28,C.wd,-.35,.06,1,0,-.35,.03,mgrau(),.02);
  // halbes Dach sitzt schief auf dem linken Pfosten, die andere Hälfte ist heruntergerutscht und lehnt am Stumpf
  const dach=(b,L,rz,sd)=>{seed(sd);for(let i=0;i<4;i++)b.boxC(L-rnd()*.3,.08,.26,C.wd,rnd()*.08,.05,-.42+i*.28,0,(rnd()-.5)*.06,0,mgrau(.85),.02);for(const x of[-L*.3,L*.3])b.boxC(.12,.1,1.15,C.wd2,x,-.04,0,0,0,0,[.95,.9,.86],.02);b.blob(.24,C.lf,-L*.2,.1,.15,1.5,.35,1.2,MOOS(),.3,sd,1);b.blob(.15,C.lf,L*.25,.1,-.25,1.3,.35,1.2,MOOS(),.3,sd+1,1);if(SEA==='winter')b.boxC(L*.92,.1,1.05,C.wh,0,.14,0,0,0,0,[1.02,1.03,1.06],.05)};
  const lehn=(x,y,z,rz,ry,L,sd)=>{const c=new Bd(true,y);dach(c,L,rz,sd);const g=c.geo();g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(0,ry,rz,'YXZ')));B.put(g,x,z,0,y)};
  B.boxC(1.5,.13,.13,C.wd2,-.95,2.2,0,0,.05,.42,[.95,.9,.86],.02);lehn(-1.12,2.3,.02,.42,.05,1.6,72);lehn(1.12,.62,-.42,-.78,-.25,1.5,75);
  // ein vergilbter Zettel
  B.boxC(.42,.5,.02,C.wh,-.55,1.22,.18,.12,.12,-.34,[.9,.78,.55]);B.boxC(.22,.03,.012,C.wd2,-.55,1.27,.2,.12,.12,-.34,.9);B.boxC(.34,.02,.4,C.wh,.3,.06,1.35,.04,.7,.04,[.88,.76,.55]);
  if(SEA==='winter')B.boxC(2.2,.07,.12,C.wh,-.02,1.04,.12,0,0,-.05,[1.02,1.03,1.06],.03);
  wildling(B,1.75,0,-.5,1.5);bush(B,-1.6,.2,.45,C.lf,LAUB(),3);bush(B,.3,-.5,.4,C.lf,LAUB(),5);B.blob(.2,C.sn,1.45,.1,.35,1.2,.8,1,.8,.2,2);B.blob(.14,C.sn,-1.2,.07,.5,1.2,.8,1,.8,.2,5);
  tufts(B,-1.8,1.8,-.55,.75,20,14,.4,.95)}
 // Zettel in Reihen: n je Stufe, mittig verteilt
 function zettelReihen(b,n,w,y1,y2,z){const o=n===2?[[-.5,0],[.5,0]]:n===3?[[-1,0],[0,0],[1,0]]:n===4?[[-1,1],[0,1],[1,1],[-.5,-1]]:n===5?[[-1,1],[0,1],[1,1],[-.5,-1],[.5,-1]]:[[-1,1],[0,1],[1,1],[-1,-1],[0,-1],[1,-1]];
  o.forEach(([u,v],i)=>zettel(b,u*w,v?((y1+y2)/2+v*(y1-y2)/2):(y1+y2)/2+(i%2?-.05:.05),z,i,n>4?.92:1.02))}
 function bBrett(X,L){const B=X.B;if(L===0){brettRuine(X);X.fx.blk.push({x:0,z:0,w:2.6,d:.7});X.fx.dirt.push({x:0,z:.2,w:3,d:1.4,amt:.4});return}
  const n=L+1;seed(80+L);
  if(L===1){for(const q of[-1,1]){B.cylC(.1,.13,2.15,C.wd2,q*1.05,1.05,0,0,0,q*-.02,9,[1.15,1.02,.9]);B.cylC(.105,.105,.03,C.wd,q*1.03,2.13,0,0,0,0,9,[1.2,1.05,.85]);B.blob(.2,C.sn,q*1.2,.06,.14,1.1,.6,1,.85,.2,q+4)}
   for(let i=0;i<3;i++)B.boxC(2.5-(i===1?.14:0),.38,.07,C.wd,(i-1)*.04,.95+i*.4,.13,0,0,(i-1)*.012,[1.12-i*.05,.98-i*.04,.8],.02);for(const q of[-1,1])for(let i=0;i<3;i++)B.orb(.03,C.dk,q*1.04,.95+i*.4,.18,1,1,.6,1,6);
   zettelReihen(B,n,1.05,1.36,1.36,.19);tufts(B,-1.5,1.5,-.3,.4,8,14);if(SEA==='winter')B.boxC(2.5,.09,.16,C.wh,0,1.96,.12,0,0,.01,[1.02,1.03,1.06],.04)}
  else if(L===2){for(const q of[-1,1]){B.box(.19,2.35,.19,C.wd2,q*1.25,0,0,0,1.15,.04);B.boxC(.1,.6,.1,C.wd2,q*1.05,2.1,0,0,0,q*.75,1.1,.02)}
   B.box(2.55,1.2,.1,C.wd,0,.85,.02,0,[1.08,.95,.76],.02);for(let i=1;i<4;i++)B.boxC(2.5,.02,.02,C.wd2,0,.85+i*.3,.075,0,0,0,.9);for(const y of[.85,2.03])B.boxC(2.6,.13,.17,C.wd2,0,y,.05,0,0,0,1.1,.03);
   gableZ(B,0,2.3,0,2.9,.7,.62,null,1,C.wd,[1,.82,.66],.16,{step:.34,fk:.55});schneeDach(B,2.3,2.9,.7,.62,.16);
   zettelReihen(B,n,.8,1.44,1.44,.11);B.sub(-1.75,0,.25,0,b=>{b.cyl(.2,.15,.3,C.br,0,0,0,10,[1.1,.85,.75]);b.blob(.24,C.lf,0,.42,0,1,.8,1,LAUB(),.2,1);for(let i=0;i<5;i++){const f=flor(i);b.orb(.07,f[0],Math.cos(i*1.26)*.16,.55+(i%2)*.05,Math.sin(i*1.26)*.16,1,1,1,f[1],7)}});tufts(B,-1.6,1.6,-.4,.35,8,14)}
  else{const W=[0,0,0,2.95,3.1,3.25][L],hb=[0,0,0,1.5,1.5,1.5][L],y0=[0,0,0,.72,.86,.86][L],ph=y0+hb+.25,tief=L===5?.7:0,px=W/2;
   if(L===3)for(const q of[-1,1]){B.box(.42,.5,.42,C.br,q*px,0,0,0,1,.02);klinker(B,.42,.48,q*px,.01,.22,q+5);B.box(.5,.08,.5,C.sn,q*px,.5,0,0,.95,.02)}
   else{B.box(W+.4,.46,L===5?.95:.5,C.br,0,0,0,0,1,.02);klinker(B,W+.4,.44,0,.01,L===5?.48:.26,L+6);B.box(W+.52,.08,L===5?1.08:.64,C.sn,0,.46,0,0,.97,.02)}
   const g=L>=4?C.gn:C.wd2,gt=L>=4?1.05:1.1;
   for(const q of[-1,1]){const zz=L===5?[.28,-.28]:[0];for(const z of zz){B.box(.2,ph-.5,.2,L===5?C.wh:C.wd2,q*px,.5,z,0,L===5?1:1.12,.04);B.boxC(.1,.72,.1,L===5?C.wh:C.wd2,q*(px-.24),ph-.28,z,0,0,q*.78,L===5?1:1.05,.02)}}
   B.box(W-.12,hb,.12,C.wd2,0,y0,0,0,.95,.02);B.box(W-.3,hb-.16,.06,C.wd,0,y0+.08,.05,0,[1.1,.97,.78],.01);
   for(const y of[y0+.04,y0+hb-.04])B.boxC(W-.05,.14,.2,g,0,y,.05,0,0,0,gt,.03);for(const q of L===5?[-1,1]:[-1,1])B.boxC(.13,hb,.2,g,q*(W/2-.14),y0+hb/2,.05,0,0,0,gt,.03);
   zettelReihen(B,n,[0,0,0,.82,.88,.94][L],y0+hb*.735,y0+hb*(L===4?.32:.3),.1);
   if(L===3){// freier Platz unten rechts: kleine Schiefertafel
    B.boxC(.56,.48,.04,C.dk,.52,y0+hb*.285,.1,0,0,.03,.8,.01);for(let i=0;i<3;i++)B.boxC(.34-i*.08,.03,.01,C.wh,.5,y0+hb*.285+.11-i*.11,.125,0,0,.03,1)}
   const rw=W+.3,rise=[0,0,0,.78,.82,.86][L],rd=[0,0,0,.6,.7,.95][L];gableZ(B,0,ph,0,rw,rd,rise,L>=4?C.wh:C.wd,L>=4?[1,.98,.92]:[1.05,.9,.7],C.rf,1,.16,{step:.36,wulst:.42,fk:.62,barge:L>=4?C.gn:C.wh});
   if(L>=4){for(const x of[-.55,0,.55])B.boxC(.09,rise*(1-Math.abs(x)/(rw/2))-.12,.05,C.wd2,x*1.3,ph+(rise*(1-Math.abs(x*1.3)/(rw/2)))/2-.02,rd/2+.02,0,0,0,.8);B.boxC(rw-.15,.12,.07,C.wd2,0,ph+.05,rd/2+.02,0,0,0,.8)}
   // goldener Brief im Giebel
   if(L===5){B.boxC(.5,.34,.07,C.st,0,ph+.36,rd/2+.06,0,0,0,[1.15,.95,.42],.03);for(const q of[-1,1])B.boxC(.31,.03,.03,C.wd2,q*.12,ph+.4,rd/2+.105,0,0,q*.6,.9)}
   // Briefkasten bzw. Blumenkasten
   const kasten=(x,z)=>B.sub(x,0,z,0,b=>{b.box(.1,.95,.1,C.wd2,0,0,0,0,1.1,.02);b.box(.42,.36,.3,L>=4?C.st:C.gn,0,.95,0,0,L>=4?[1.12,.9,.3]:1.05,.05);b.box(.48,.07,.36,L>=4?C.st:C.gn,0,1.31,0,0,L>=4?[1,.78,.24]:.9,.03);b.boxC(.24,.035,.02,C.dk,0,1.2,.155,0,0,0,.7);b.boxC(.13,.1,.02,C.wh,0,1.07,.155)});
   kasten(-(px+[0,0,0,.62,.68,.72][L]),.28);
   if(L>=4){const z=L===5?.38:.2;for(const q of L===5?[-1,1]:[0]){const bw=L===5?1.05:2.2,x=q*.88;B.box(bw,.2,.24,C.gn,x,.54,z,0,1,.03);for(let i=0,m=Math.round(bw/.24);i<m;i++){const f=flor(i),xx=x-bw/2+.13+i*(bw-.26)/(m-1);B.orb(.12,C.lf,xx,.75,z,1,.75,1,SEA==='winter'?[.42,.68,.5]:LAUB(),7);B.orb(.07,f[0],xx+.02,.82+(i%2)*.04,z+.07,1,1,1,f[1],7)}}}
   // Laternen: 3 rechts, ab 4 beidseitig
   const LA=L===3?[1]:[-1,1];for(const q of LA){const x=q*(px+.3),y=ph-.75,z=L===5?.36:0;B.boxC(.34,.05,.05,C.dk,q*(px+.17),y+.68,z,0,0,0,1);lantern(B,x,y,z);X.fx.lamps.push({x,y:y+.2,z:z+.3})}
   xPool(X,0,1.2,3,.8);
   if(L===5){// Glockentürmchen auf dem First
    const y=ph+rise+.2,k=.68;B.box(.62*k,.14,.62*k,C.wd2,0,y,0,0,1,.02);for(const a of[-1,1])for(const c of[-1,1])B.box(.06,.52*k,.06,C.wh,a*.22*k,y+.12,c*.22*k);B.cone(.52*k,.42*k,C.rf,0,y+.66*k,0,4,1);B.cylC(.07*k,.17*k,.24*k,C.st,0,y+.44*k,0,0,0,0,12,[1.15,.92,.38]);B.orb(.06*k,C.st,0,y+1.12*k,0,1,1,1,[1.15,.92,.38],8);if(SEA==='winter')B.cone(.4*k,.3*k,C.wh,0,y+.84*k,0,4,[1.02,1.03,1.06])
    B.sub(px+.62,0,.3,0,b=>kuebel(b,0,0,3));if(SEA==='winter'||SEA==='herbst')for(const q of[-1,1])kranz(B,q*px,ph-1.15,.5,.2)}
   if(L===4){B.sub(px+.75,0,.25,0,b=>{b.cyl(.26,.2,.36,C.br,0,0,0,11,[1.1,.85,.75]);b.blob(.3,C.lf,0,.52,0,1,.85,1,SEA==='winter'?[.42,.68,.5]:LAUB(),.2,1);for(let i=0;i<6;i++){const f=flor(i);b.orb(.075,f[0],Math.cos(i*1.05)*.2,.66+(i%2)*.06,Math.sin(i*1.05)*.2,1,1,1,f[1],7)}})}
   if(SEA==='herbst'){kuerbis(B,-px*.55,.75+(L===5?.2:0),.2);if(L>3)kuerbis(B,-px*.55+.42,.8+(L===5?.15:0),.14)}
   tufts(B,-px-.4,px+.4,-.5-(L===5?.3:0),-.3-(L===5?.3:0),7,14)}
  const bw=[0,2.6,2.8,3.4,3.7,3.9][L],bd=L===5?1.1:.8;X.fx.blk.push({x:0,z:0,w:bw,d:bd});X.fx.ao.push({x:0,z:0,w:bw,d:bd+.2,amt:.5})}

 // WEGWEISER: Pfahl + Pfeilbrett mit Schrift aus dem Atlas
 function bWeg(o,D){const B=new Bd(),i=o.to==='wald'?0:o.to==='dorf'?5:1,ry=o.to==='wald'?-.38:.5;B.cyl(.1,.12,2.7,C.wd2,0,0,0,7,1.05);B.cone(.15,.22,C.wd2,0,2.7,0,7,.9);
  B.sub(0,2.05,0,ry,b=>{b.box(1.7,.5,.08,C.wd,-.75,0,0,0,1.1,.02);b.boxC(.36,.36,.08,C.wd,-1.6,.25,0,0,0,Math.PI/4,1.1,.02)});
  B.box(.5,.16,.5,C.sn,0,0,0,0,.8,.05);tufts(B,-.6,.6,-.5,.6,4,o.x|0);
  D.base.put(B.geo(),o.x,o.z,0);const c=Math.cos(ry),s=Math.sin(ry),lx=-.75,lz=.05;signQuad(D.signs,i,1.45,.44,o.x+lx*c+lz*s,2.3,o.z-lx*s+lz*c,ry);blockC(D,o.x,o.z,.35)}
 // WALD-OBJEKTE: Pilzstelle (Moos + Laub), Holzstamm (Instanz je Zustand), Brombeerstrauch
 // Rundholz mit Rinde, hellen Schnittflächen und Jahresringen; birke = weiße Rinde mit dunklen Strichen
 function rundholz(B,x,y,z,L,r,birke,ry=0,sd=1){B.sub(x,y,z,ry,b=>{b.cylC(r*.96,r,L,birke?C.wh:C.wd2,0,0,0,0,0,Math.PI/2,12,birke?[1.02,1,.95]:[1.12,.98,.86]);
  for(const s of[-1,1]){b.cylC(r*.86,r*.86,.03,C.wd,s*L/2,0,0,0,0,Math.PI/2,12,[1.22,1.1,.84]);b.cylC(r*.55,r*.55,.035,C.wd,s*L/2,0,0,0,0,Math.PI/2,10,[1.02,.86,.6]);b.cylC(r*.46,r*.46,.04,C.wd,s*L/2,0,0,0,0,Math.PI/2,10,[1.26,1.14,.88]);b.cylC(r*.12,r*.12,.045,C.wd2,s*L/2,0,0,0,0,Math.PI/2,6,1)}
  for(let i=0;i<Math.round(L*2.4);i++){const a=i*2.4+sd,u=((i*.618+sd*.3)%1-.5)*L*.9;b.boxC(birke?.06:.34,.025,birke?r*.7:.05,birke?C.dk:C.wd2,u,Math.cos(a)*r*.98,Math.sin(a)*r*.98,a,0,0,birke?.7:[.72,.62,.55],.01)}})}
 // Hackklotz mit Axt
 function hackklotz(B,x,z,k=1){B.cyl(.4*k,.46*k,.55*k,C.wd2,x,0,z,12,[1.05,.92,.82]);B.cyl(.38*k,.38*k,.03,C.wd,x,.55*k,z,12,[1.22,1.1,.84]);B.cyl(.22*k,.22*k,.035,C.wd,x,.55*k,z,10,[1.04,.88,.62]);B.cyl(.19*k,.19*k,.04,C.wd,x,.55*k,z,10,[1.22,1.1,.84]);
  B.cylC(.032,.04,.95*k,C.wd,x+.3*k,1*k,z+.05,0,0,-.75,7,[1.15,.95,.7]);B.boxC(.34*k,.2*k,.07,C.sn,x+.02,.72*k,z+.05,0,0,-.75,[1,1.03,1.12],.02);B.boxC(.1*k,.24*k,.075,C.rd,x+.08*k,.75*k,z+.05,0,0,-.75,1,.02)}
 // Baumstumpf mit Wurzeln, Jahresringen und Moos
 function stumpf(B,x,z,r=.5,h=.5,sd=1,moos=1){B.cyl(r*.92,r*1.08,h,C.wd2,x,0,z,12,[1.05,.92,.82]);for(let i=0;i<6;i++){const a=i*1.05+sd;B.boxC(r*.9,r*.34,r*.36,C.wd2,x+Math.cos(a)*r*1.05,r*.1,z+Math.sin(a)*r*1.05,0,-a,-.35,[1,.88,.78],r*.12)}
  B.cyl(r*.86,r*.86,.03,C.wd,x,h,z,12,[1.18,1.05,.8]);B.cyl(r*.6,r*.6,.035,C.wd,x,h,z,12,[1,.85,.6]);B.cyl(r*.52,r*.52,.04,C.wd,x,h,z,12,[1.18,1.05,.8]);B.cyl(r*.26,r*.26,.045,C.wd,x,h,z,10,[1,.85,.6]);B.cyl(r*.19,r*.19,.05,C.wd,x,h,z,10,[1.18,1.05,.8]);
  if(moos){B.blob(r*.5,C.lf,x-r*.5,h*.95,z+r*.35,1.2,.35,1,TI.moss,.2,sd,1);B.blob(r*.55,C.lf,x+r*.75,h*.3,z+r*.5,1,.8,.6,TI.moss,.2,sd+3,1)}}
 // Einzelner Pilz: dicker Stiel, Lamellen, gewölbter Hut
 function pilzE(B,x,z,k=1,art=0,y=0){const c=[[C.wd,[.6,.5,.42]],[C.st,[1.05,.88,.42]],[C.rd,[1.05,.95,.9]]][art];B.cyl(.09*k,.14*k,.3*k,C.wh,x,y,z,9,art===1?[1.1,.85,.4]:[1,.95,.84]);
  if(art===1){B.g(new THREE.CylinderGeometry(.24*k,.08*k,.2*k,11,1),c[0],x,y+.34*k,z,0,0,0,1,1,1,c[1]);B.orb(.17*k,c[0],x,y+.42*k,z,1,.2,1,[.95,.68,.24],9);return}
  B.cyl(.27*k,.2*k,.05*k,C.wh,x,y+.28*k,z,12,[1,.92,.74]);B.orb(.31*k,c[0],x,y+.34*k,z,1,.62,1,c[1],12);B.orb(.13*k,c[0],x-.09*k,y+.47*k,z+.07*k,1,.4,1,c[1].map(v=>v*1.18),8);if(art===2)for(let i=0;i<7;i++){const a=i*.9;B.orb(.035*k,C.wh,x+Math.cos(a)*(i?.2:0)*k,y+(i?.45:.53)*k,z+Math.sin(a)*(i?.2:0)*k,1,.6,1,1,6)}}
 function farnBusch(B,x,z,k=1,sd=1){if(SEA==='winter')return;const t=SEA==='herbst'?[1.5,.85,.35]:SEA==='fruehling'?[1.15,1.25,.8]:[1,1.2,.75];for(let i=0;i<8;i++){const a=i*.785+sd,c=Math.cos(a),n=Math.sin(a),l=t.map(v=>v*(.85+(i%3)*.14));for(let q=0;q<5;q++){const u=.1+q*.17;B.boxC(.2*k,.03,(.3-q*.05)*k,C.lf,x+c*u*k,(.16+Math.sin(.45+q*.55)*.42)*k,z+n*u*k,0,-a,1.05-q*.5,l,.02)}}}
 function bPilze(o,D){const x=o.x,z=o.z;jahr(D,B=>{seed(o.x*5+o.z);B.blob(1,C.lf,x,-.42,z,1.35,.6,1.15,SEA==='herbst'?[1.05,.8,.42]:TI.moss,.18,o.x,2);
   stumpf(B,x-.85,z-.6,.42,.62,o.z,1);for(let i=0;i<4;i++)B.orb(.15-.02*i,C.wd,x-.85+Math.cos(.4+i*.5)*.44,.2+i*.13,z-.6+Math.sin(.4+i*.5)*.44,1,.3,1,[1.25,1,.62],9);
   for(let i=0;i<12;i++){const a=rnd()*6.28,q=.7+rnd()*.7;B.boxC(.24,.02,.14,SEA==='herbst'?C.rd:C.st,x+Math.cos(a)*q,.05,z+Math.sin(a)*q,0,rnd()*3,.1,[1.1,.7,.35])}
   for(const[u,v]of[[1.1,.65],[.7,1.05]]){B.orb(.09,C.wd2,x+u,.07,z+v,1,1.35,1,[1.1,.9,.7],8)}});
  (D.farn||(D.farn=[])).push({x:x-1.35,z:z+.2,s:1.35,ry:1},{x:x+1.2,z:z-.75,s:1.2,ry:3},{x:x-.2,z:z-1.25,s:1.1,ry:5});D.mush.push({id:o.id,x,z});D.dirtC.push({x,z,r:2.6,amt:.7});blockC(D,x,z,1)}
 function bHolz(o,D){D.logs.push({id:o.id,x:o.x,z:o.z,ry:o.rot||0});blockR(D,o.x,o.z,o.w+.4,o.d+.8);D.dirtC.push({x:o.x,z:o.z,r:3.4,amt:.75});D.aoR.push({x:o.x,z:o.z,w:o.w,d:o.d+.5,amt:.5});
  (D.farn||(D.farn=[])).push({x:o.x-2.5,z:o.z-.6,s:1.3,ry:2},{x:o.x+2.5,z:o.z-.7,s:1.15,ry:4});jahr(D,B=>{for(let i=0;i<9;i++)B.boxC(.16,.035,.1,C.wd,o.x+.7+(i%4)*.3,.03,o.z+.55+(i%3)*.22,0,i*1.3,.1,[1.2,1.05,.78],.01)})}
 function beerenkorb(B,x,z){B.cyl(.3,.23,.34,C.wd,x,0,z,14,[1.2,1,.7]);for(const y of[.1,.22])B.cyl(.29-(.22-y)*.2,.28-(.22-y)*.2,.035,C.wd2,x,y,z,14,[1.1,.9,.7]);B.g(new THREE.TorusGeometry(.29,.035,6,18),C.wd,x,.34,z,Math.PI/2,0,0,1,1,1,[1.1,.9,.6]);B.g(new THREE.TorusGeometry(.28,.028,6,14,Math.PI),C.wd,x,.34,z,0,.5,0,1,1.25,1,[1.1,.9,.6]);for(let i=0;i<13;i++){const a=i*2.4,q=.2*Math.sqrt(i/13);B.orb(.075,C.rd,x+Math.cos(a)*q,.36+(.2-q)*.25,z+Math.sin(a)*q,1,1,1,[.42,.3,.75],7)}}
 function bBeeren(o,D){const T=new Bd();seed(o.x+o.z*3);for(let i=0;i<14;i++){const a=i*.45+rnd()*.3,l=1+rnd()*.8;T.cylC(.03,.04,l,C.wd2,o.x+Math.cos(a)*.6,.5,o.z+Math.sin(a)*.4,Math.sin(a)*.9,0,-Math.cos(a)*.9,4,[1.1,.7,.7])}
  if(OBST_ON){const L=[[-.8,.1,.95,.4],[.75,-.15,1.05,2.1],[.05,.35,.8,4.2]],pts=[];(D.packBeere||(D.packBeere=[]));for(const[x,z,s,ry]of L){D.packBeere.push({x:o.x+x,z:o.z+z,s,ry,k:'beere',fix:1});const c=Math.cos(ry),n=Math.sin(ry),q=1.05*s;BUSCH_PTS.forEach((p,i)=>{if((i+Math.round(ry))%3===0)return;const wx=p[0]*q*c+p[2]*q*n,wz=-p[0]*q*n+p[2]*q*c;for(const[bx,bz,bs]of L)if((bx!==x||bz!==z)&&Math.hypot(x+wx-bx,z+wz-bz)<bs*.8)return;pts.push([o.x+x+wx,p[1]*q,o.z+z+wz])})}
   blockR(D,o.x,o.z,o.w,o.d);D.fruit[o.id]={kind:'beere',pts,ground:[]};D.aoC.push({x:o.x,z:o.z,r:2,amt:.45});D.dirtC.push({x:o.x,z:o.z,r:2.6,amt:.5});beerenkorb(D.base,o.x+1.75,o.z+.95);return}
  const cr=[[.8,0,.6,0],[.65,.85,.5,.2],[.65,-.85,.5,-.1],[.55,.3,.95,-.3],[.5,-.4,.9,.35]];cr.forEach(([r,x,y,z],i)=>T.blob(r,C.lf,o.x+x,y,o.z+z,1.1,.82,1,i%2?[.74,.88,.7]:[.84,.98,.76],.1,i+o.x,2));
  D.soft.list.push(T.geo());blockR(D,o.x,o.z,o.w,o.d);const pts=[];for(let i=0;i<14;i++){const[r,x,y,z]=cr[i%cr.length],a=i*2.3,b=-.1+rnd()*.6;pts.push([o.x+x+Math.cos(a)*r*1.1*Math.cos(b),y+Math.sin(b)*r*.8,o.z+z+Math.sin(a)*r*Math.cos(b)])}
  D.fruit[o.id]={kind:'beere',pts,ground:[]};D.aoC.push({x:o.x,z:o.z,r:2,amt:.45})}
 // DEKO
 function bDeco(d,D){const B=new Bd();let bw=1,bd=1;
  if(d.type==='bulldog'){const bl=TI.lanz;for(const s of[-1,1]){B.cylC(.78,.78,.42,C.dk,-.55,.78,s*.78,Math.PI/2,0,0,16,.9);B.cylC(.5,.5,.44,C.rd,-.55,.78,s*.78,Math.PI/2,0,0,12,.9);
    for(let k=0;k<8;k++){const a=k/8*6.283;B.boxC(.16,.12,.46,C.dk,-.55+Math.cos(a)*.78,.78+Math.sin(a)*.78,s*.78,0,0,a,.75)}
    B.cylC(.4,.4,.26,C.dk,1.35,.4,s*.62,Math.PI/2,0,0,12,.9);B.cylC(.25,.25,.28,C.rd,1.35,.4,s*.62,Math.PI/2,0,0,10,.9);
    B.boxC(1.3,.1,.55,C.sl,-.55,1.62,s*.78,0,0,0,bl,.04)}
   B.cylC(.42,.42,1.9,C.sl,.55,.95,0,0,0,Math.PI/2,14,bl);B.orb(.46,C.sl,1.55,.95,0,.55,1,1,bl,12);B.box(.5,.8,.9,C.sl,-.4,.5,0,0,bl,.08);
   B.box(.3,.35,.36,C.dk,-.75,1.05,0,0,.8,.06);B.cylC(.25,.25,.05,C.dk,-.95,1.65,0,0,0,.7,10);B.boxC(.5,.06,.5,C.dk,-1.1,1.38,0,0,0,0,.6,.06);
   B.cyl(.07,.07,.9,C.dk,.9,1.3,0,6,.6);B.cylC(.14,.14,.36,C.sn,1.95,.95,0,0,0,Math.PI/2,10,.9);B.box(.8,.06,.4,C.wd,-1.35,.35,0,0,.9);bw=3.6;bd=2.1}
  else if(d.type==='bildstock'){B.box(.8,.3,.8,C.sn,0,0,0,0,.8,.05);B.box(.55,1.7,.5,C.sn,0,.3,0,0,[1.02,1,.95],.04);B.box(.36,.5,.1,C.dk,0,1.25,.23,0,.5);
   B.orb(.1,C.wh,0,1.42,.24,1,1.4,.6,TI.cream,6);gableZ(B,0,2,0,.85,.75,.35,null,1,C.rf,1,.1,{step:.3});B.box(.06,.5,.06,C.dk,0,2.4,0,0,1);B.box(.3,.06,.06,C.dk,0,2.7,0,0,1);
   B.cyl(.16,.13,.25,C.rd,-.2,0,.55,8,[.8,.55,.45]);B.orb(.18,C.lf,-.2,.32,.55,1,.7,1,1,6);B.orb(.07,C.rd,-.17,.42,.62);B.orb(.07,C.rd,-.27,.4,.5);
   B.box(.12,.2,.12,C.gl,.2,.3,.45,0,[1.3,.4,.3]);pool(D,d.x,d.z+.9,1.4,.6);bw=.9;bd=.9}
  else if(d.type==='pumpe'){B.box(1.3,.45,.7,C.sn,.45,0,.15,0,.85,.06);B.box(1.1,.06,.5,C.sn,.45,.4,.15,0,[.5,.65,.8]);B.cyl(.13,.16,1.25,C.gn,-.15,0,-.1,10,.75);
   B.cyl(.17,.13,.12,C.gn,-.15,1.25,-.1,10,.7);B.orb(.09,C.gn,-.15,1.42,-.1,1,1,1,.7);B.cylC(.06,.05,.42,C.gn,.0,.85,.15,Math.PI/2.6,0,0,6,.75);
   B.boxC(1.1,.07,.07,C.gn,-.55,1.48,-.1,0,0,-.42,.7);B.orb(.07,C.gn,-1.05,1.26,-.1,1,1,1,.7);bw=1.5;bd=.9}
  else if(d.type==='holzstapel'){for(let r=0;r<4;r++)for(let i=0;i<8-(r>2?1:0);i++)B.cylC(.16,.16,.95,C.wd,-1.1+i*.31+(r%2)*.15,.16+r*.29,0,Math.PI/2,0,0,7,[1.1-(i%3)*.06,.95,.78]);
   for(const s of[-1,1])B.box(.12,1.4,.12,C.wd2,s*1.3,0,0,0,1);B.boxC(2.9,.08,1.3,C.wd2,0,1.42,-.05,-.12,0,0,.9,.02);bw=2.8;bd=1.2}
  else if(d.type==='milchkannen'){B.box(1.8,.12,.8,C.wd,0,.75,0,0,1.05,.02);for(const x of[-.8,.8])for(const z of[-.3,.3])B.box(.12,.76,.12,C.wd2,x,0,z);
   for(let i=0;i<3;i++){const x=-.55+i*.55;B.cyl(.22,.22,.55,C.sn,x,.87,0,12,[1.15,1.15,1.2]);B.cyl(.13,.2,.16,C.sn,x,1.42,0,12,[1.1,1.1,1.15]);B.cyl(.15,.15,.08,C.sn,x,1.58,0,12,1);B.cylC(.012,.012,.25,C.dk,x,1.7,0,0,0,Math.PI/2,4,1)}
   B.cyl(.22,.22,.55,C.sn,1.25,0,.25,12,[1.1,1.1,1.15]);B.cyl(.13,.2,.16,C.sn,1.25,.55,.25,12,1);bw=2.2;bd=1}
  D.base.put(B.geo(),d.x,d.z,d.rot||0);if(d.type==='bulldog'){blockC(D,d.x,d.z,1.5)}else{const c=Math.abs(Math.cos(d.rot||0));blockR(D,d.x,d.z,c>.7?bw:bd,c>.7?bd:bw)}
  D.aoC.push({x:d.x,z:d.z,r:Math.max(bw,bd)*.75,amt:.45})}

 // BANK an Treffpunkten (Sitz am Punkt, Lehne dahinter)
 function bBench(sp,D){const B=new Bd();B.box(1.7,.09,.46,C.wd,0,.36,0,0,1.1,.02);
  B.boxC(1.7,.36,.07,C.wd,0,.72,-.25,-.12,0,0,1.05,.02);for(const s of[-.7,.7]){B.box(.1,.36,.4,C.wd2,s,0,0,0,1);B.box(.08,.5,.08,C.wd2,s,.4,-.24,0,1)}
  D.base.put(B.geo(),sp.x,sp.z-.05,sp.face||0);blockR(D,sp.x,sp.z-.1,1.8,.6)}
 // Laterne auf Pfahl, Briefkasten, Büsche (feste Deko außerhalb der Bauflächen); im Wald Hochsitz + Laterne
 // WALDLEBEN: Schutzhütte mit Feuerstelle, Findlinge, umgestürzter Baum, Ameisenhaufen, Holzpolter, Hexenring
 function waldLeben(D){D.base.sp=1;waldLeben1(D);D.base.sp=0}
 function waldLeben1(D){const W0=LAYOUT.W,B=D.base,h={x:W0-17,z:9,ry:.75};
  // Schutzhütte aus Rundholz, vorne offen, Moos auf dem Dach
  const hut=b=>{b.box(4.4,.16,3.2,C.wd,0,.06,0,0,[.95,.85,.72],.03);for(const[x,z]of[[-2.05,-1.4],[2.05,-1.4],[-2.05,1.4],[2.05,1.4]])b.cyl(.13,.15,2.35,C.wd2,x,.1,z,9,[1.1,.95,.82]);
   for(let i=0;i<7;i++){b.cylC(.15,.15,4.3,C.wd2,0,.36+i*.29,-1.42,0,0,Math.PI/2,9,[1.12+(i%2)*.1,.98,.84]);for(const s of[-1,1])if(i<4||s<0)b.cylC(.15,.15,2.9,C.wd2,s*2.05,.36+i*.29,0,Math.PI/2,0,0,9,[1.08+(i%2)*.1,.95,.82])}
   b.sub(0,2.42,0,Math.PI/2,q=>gableZ(q,0,0,0,3.3,4.5,1.25,C.wd,[.95,.82,.66],C.wd2,[.95,.84,.7],.45,{barge:C.wd2,step:.34}));for(let i=0;i<9;i++)b.blob(.5+(i%3)*.14,C.lf,-1.9+(i%5)*.95,3.42-(i%2)*.55,(i%2?1:.35)*(i%3-1||1)*.95,1.3,.22,.8,TI.moss,.2,i,1);b.box(3.4,.1,.5,C.wd,0,.62,-1.05,0,[1.15,1,.75],.03);for(const x of[-1.4,0,1.4])b.box(.12,.5,.4,C.wd2,x,.14,-1.05);
   b.cylC(.13,.13,3.2,C.wd2,-1.1,2.35,0,Math.PI/2,0,0,8,1);b.box(.9,.6,.05,C.wd,-1.1,1.55,-1.24,0,1.2,.02);b.box(.75,.45,.03,C.wh,-1.1,1.62,-1.2,0,[1,.97,.86],.01);b.boxC(.5,.05,.02,C.gn,-1.15,1.85,-1.175,0,0,.5,1);b.boxC(.4,.04,.02,C.rd,-1.05,1.78,-1.17,0,0,-.4,1)};
  B.sub(h.x,0,h.z,h.ry,hut);D.kahl=[[h.x,h.z,4.6,4.6],[h.x+2.7,h.z+2.8,1.8,1.8],[W0-14,17.5,2,2]];blockC(D,h.x,h.z,3.4);blockC(D,h.x+4.2,h.z+4.4,2.6);D.aoR.push({x:h.x,z:h.z,w:4.4,d:4.4,amt:.6});D.dirtC.push({x:h.x+2.2,z:h.z+2.4,r:4.6,amt:.8});
  const fx=h.x+2.7,fz=h.z+2.8;for(let i=0;i<9;i++){const a=i*.698;B.g(new THREE.DodecahedronGeometry(.2,0),C.sn,fx+Math.cos(a)*.68,.1,fz+Math.sin(a)*.68,i,i*2,0,1.1,.8,1,[.95,.93,.92])}for(let i=0;i<4;i++)B.cylC(.07,.07,.95,C.wd2,fx,.2,fz,.95,i*1.57,0,7,i%2?.7:1);
  for(const[a,L]of[[-.5,1.9],[1.4,1.7]])rundholz(B,fx+Math.cos(a)*1.75,.26,fz+Math.sin(a)*1.75,L,.26,0,-a+Math.PI/2,a);blockC(D,fx,fz,2.1);
  // Findlinge mit Moos
  for(const[x,z,k]of[[W0+17,-6,1.5],[W0+15.2,-4.4,.8],[W0+18.6,-4.2,.95],[W0-20,-14,1.2],[W0-18.4,-15.2,.7]]){B.blob(k,C.sn,x,k*.42,z,1.15,.8,1,[.98,.96,.95],.16,x|0,1);B.blob(k*.72,C.lf,x-.1*k,k*1.02,z-.1*k,1.15,.3,1,TI.moss,.2,z|0,1);blockC(D,x,z,k*1.15);D.aoC.push({x,z,r:k*1.7,amt:.6})}
  // umgestürzter Baum mit Wurzelteller
  B.sub(W0+16,0,9,.55,b=>{b.cylC(.42,.62,6.2,C.wd2,0,.6,0,0,0,Math.PI/2+.04,12,[1.05,.92,.8]);b.cylC(1.35,1.2,.5,C.so,3.1,.95,0,0,0,Math.PI/2,12,[1.05,.95,.9]);for(let i=0;i<11;i++){const a=i*.571;b.boxC(.2,1.1+(i%3)*.3,.17,C.wd2,3.3,.95+Math.cos(a)*1.25,Math.sin(a)*1.25,a,0,(i%2?.25:-.2),[1,.86,.74],.05)}for(let i=0;i<4;i++)b.boxC(.14,1.3-(i%2)*.3,.14,C.wd2,-2.4+i*.9,1.3,(i%2-.5)*.7,(i%2?.7:-.7),0,.35,[1,.88,.76],.04);
   for(let i=0;i<5;i++)b.blob(.42,C.lf,-2.5+i*1.05,1.05,(i%2-.5)*.2,1.5,.35,1,TI.moss,.2,i,1);for(let i=0;i<5;i++)b.orb(.2-.02*i,C.wd,-1.7+i*.35,.62+(i%2)*.16,.5,1,.28,1,[1.3,1.05,.65],9)});blockC(D,W0+14,10.2,1.4);blockC(D,W0+14.5,12.6,1.6);blockC(D,W0+17.5,11,1.6);blockC(D,W0+16,9,1.4);blockC(D,W0+18.2,7.6,1.8);D.dirtC.push({x:W0+18.4,z:7.6,r:2.8,amt:.9});
  // Ameisenhaufen
  B.blob(1.05,C.so,W0-14,.1,17.5,1.1,1.05,1.05,[1.35,1.1,.85],.1,5,2);for(let i=0;i<40;i++){const a=i*2.4,q=1.05*Math.sqrt(i/40);B.boxC(.2,.02,.025,C.wd2,W0-14+Math.cos(a)*q,1.18-q*q*.95,17.5+Math.sin(a)*q,0,i*1.7,-.4*q,[1.3,1.05,.7])}blockC(D,W0-14,17.5,1.2);D.dirtC.push({x:W0-14,z:17.5,r:2.4,amt:.8});
  // Holzpolter am Weg: gestapelte Stämme mit gesprühter Nummer
  B.sub(W0+7.2,0,-31,1.35,b=>{let n=0;for(let y=0;y<4;y++)for(let i=0;i<6-y;i++)rundholz(b,(n%3-1)*.08,.34+y*.55,(i-(5-y)/2)*.66,4.4,.32,(n*7)%5===0,0,n++);for(const s of[-1,1])b.boxC(.15,1.5,.15,C.wd2,1.2,.7,s*2.15,s*.1,0,0,1,.03);b.boxC(.03,.12,.4,C.rd,2.27,.92,.1,0,0,0,1)});blockC(D,W0+7.2,-31,2.8);D.dirtC.push({x:W0+7.2,z:-31,r:4,amt:.7});D.aoR.push({x:W0+7.2,z:-31,w:4.6,d:4.6,amt:.5});
  // Hexenring aus Fliegenpilzen, Stümpfe, Farn
  jahr(D,b=>{if(SEA!=='winter')for(let i=0;i<9;i++){const a=i*.698;pilzE(b,W0+14.5+Math.cos(a)*1.25,-13.5+Math.sin(a)*1.25,.75+(i%3)*.22,2)}for(const[x,z,k]of[[-13,-3,.55],[12.5,14,.5],[-5,-18,.45],[5,29,.42]]){stumpf(b,W0+x,z,k,k*1.1,x,1)}});for(const[x,z]of[[16.6,-7.6],[14.2,-5.8],[-20.8,-12.6],[14.8,11.3],[-15.4,18.4],[-19.8,7],[-12,-3.4],[13.5,13.6],[-4,-18.4],[6,28.6]])(D.farn||(D.farn=[])).push({x:W0+x,z,s:1.4,ry:x});blockC(D,W0+14.5,-13.5,1.6);for(const[x,z]of[[-13,-3],[12.5,14],[-5,-18],[5,29]])blockC(D,W0+x,z,1)}
 // HINDERNISSE zum Freiräumen (Entwurf): Baumstumpf, toter Baum, Fels, Gestrüpp, Stamm, Zaun, Schuppen, Tümpel, Schrott. k = Größe 1..3
 const HIND={
  stumpf(B,k){stumpf(B,0,0,[.4,.65,1][k-1],[.45,.65,.85][k-1],k,1);if(k>1)farnBusch(B,-.9*k*.6,.5,.9,k);if(k>2){pilzE(B,.95,.75,.9,0);pilzE(B,1.25,.5,.6,0)}},
  baum(B,k){const h=[1.7,2.8,4][k-1],r=[.16,.27,.42][k-1];B.cylC(r*.6,r*1.25,h,C.wd2,0,h/2,0,.04,0,.07,10,[.98,.94,.9]);for(let i=0;i<5+k*2;i++){const a=i*2.1,y=h*(.42+(i%5)*.12),L=h*(.42-(i%5)*.045);B.boxC(r*.42,L,r*.42,C.wd2,Math.cos(a)*L*.34,y+L*.3,Math.sin(a)*L*.34,Math.sin(a)*.85,0,-Math.cos(a)*.85,[.95,.9,.86],r*.1);if(k>1)B.boxC(r*.22,L*.5,r*.22,C.wd2,Math.cos(a)*L*.78,y+L*.62,Math.sin(a)*L*.78,Math.sin(a+.6)*.6,0,-Math.cos(a+.6)*.6,[.95,.9,.86],r*.05)}for(let i=0;i<5;i++){const a=i*1.257;B.boxC(r*2,r*.6,r*.6,C.wd2,Math.cos(a)*r*1.5,r*.15,Math.sin(a)*r*1.5,0,-a,-.35,[.95,.9,.86],r*.2)}B.orb(r*.55,C.dk,0,h*.45,r*.95,1,1.4,.4,.6,9);if(k>1){B.blob(r*1.2,C.lf,r*.4,h*.2,r*.8,1,.7,.6,TI.moss,.2,k,1)}},
  fels(B,k){const r=[.42,.8,1.35][k-1];B.blob(r,C.sn,0,r*.5,0,1.15,.85,1,[1,.98,.96],.18,k,1);if(k>1){B.blob(r*.5,C.sn,r*1.05,r*.22,r*.45,1.1,.8,1,[.92,.9,.9],.18,k+4,1);B.blob(r*.32,C.sn,-r*.95,r*.14,r*.62,1,.8,1,[1.06,1.03,1],.18,k+7,1)}B.blob(r*.6,C.lf,-r*.12,r*1.2,-r*.05,1.15,.26,1,TI.moss,.06,k+9,1);if(k>2)farnBusch(B,-1.5,-.4,1.1,3)},
  gestruepp(B,k){const n=[4,8,14][k-1],R=[.45,.95,1.55][k-1],w=SEA==='winter';for(let i=0;i<n;i++){const a=i*2.4,q=R*Math.sqrt(i/n),x=Math.cos(a)*q,z=Math.sin(a)*q;if(!w)B.blob(.42+(i%3)*.1,C.lf,x,.38+(i%4)*.09,z,1.1,.9,1,SEA==='herbst'?(i%2?[1.5,.7,.35]:[1.2,.9,.4]):[.72+(i%3)*.12,.9+(i%2)*.1,.62],.32,i,1)}for(let i=0;i<n+5;i++){const a=i*1.9;B.boxC(.05,1.25+(i%3)*.3,.05,C.wd2,Math.cos(a)*R*.7,.6,Math.sin(a)*R*.7,Math.sin(a)*.75,0,-Math.cos(a)*.75,[1.15,.8,.72],.015)}if(!w&&SEA!=='fruehling')for(let i=0;i<n*2;i++){const a=i*2.1,q=R*(.4+(i%4)*.2);B.orb(.07,C.rd,Math.cos(a)*q,.78+(i%3)*.1,Math.sin(a)*q+.1,1,1,1,i%3?[.4,.3,.7]:1,7)}},
  stamm(B,k){const L=[1.7,3,4.4][k-1],r=[.22,.34,.48][k-1];rundholz(B,0,r,0,L,r,k===2,.2,k);for(let i=0;i<k+1;i++)B.boxC(.09*k,.8,.09*k,C.wd2,-L*.3+i*L*.28,r*2.1,(i%2-.5)*r,(i%2?.6:-.6),0,.3,1,.03);B.blob(r*.9,C.lf,-L*.15,r*1.85,0,1.9,.35,.9,TI.moss,.2,k,1)},
  zaun(B,k){const n=[2,4,6][k-1];for(let i=0;i<=n;i++){const x=(i-n/2)*1.05;B.boxC(.13,1.05,.13,C.wd2,x,.45,0,(i%3-1)*.16,0,(i%2?.2:-.12),[1,.92,.85],.03);if(i<n){B.boxC(1.1,.13,.05,C.wd,x+.52,i%2?.62:.45,.08,0,0,i%2?.12:-.42,[.82,.76,.7],.02);if(i%3!==1)B.boxC(1.05,.13,.05,C.wd,x+.52,i%2?.28:.12,.1,i%2?0:.6,0,i%2?-.08:.1,[.78,.73,.68],.02)}}for(let i=0;i<n;i++)if(SEA!=='winter')B.blob(.26,C.lf,(i-n/2+.4)*1.05,.12,.15,1.2,.8,.8,LAUB(),.3,i,1)},
  schuppen(B){for(const[x,z,h]of[[-1.7,-1.2,2.3],[1.7,-1.2,1.9],[-1.7,1.2,2.2],[1.7,1.2,1.3]])B.boxC(.17,h,.17,C.wd2,x,h/2,z,.03,0,x>0?-.12:.05,[1,.92,.85],.03);for(let i=0;i<9;i++)if(i!==3&&i!==6)B.boxC(.36,1.9-(i%3)*.35,.06,C.wd,-1.6+i*.4,.95-(i%3)*.17,-1.22,0,0,(i%4-1.5)*.05,[.8+(i%3)*.08,.74+(i%3)*.06,.68],.02);for(let i=0;i<5;i++)if(i!==2)B.boxC(.06,1.8-(i%2)*.5,.4,C.wd,-1.74,.9-(i%2)*.25,-.95+i*.46,(i%3-1)*.05,0,0,[.85,.78,.7],.02);
   B.boxC(2.3,.08,2.9,C.wd2,-.85,2.15,0,0,0,.3,[.95,.84,.72],.03);B.boxC(1.9,.08,2.7,C.wd2,1.15,1.2,.15,.06,.12,-1,[.9,.8,.7],.03);for(let i=0;i<5;i++)B.boxC(2.35,.05,.09,C.wd,-.86,2.22,-1.2+i*.6,0,0,.3,[.8,.74,.66],.01);for(let i=0;i<5;i++)B.boxC(1.5,.06,.24,C.wd,.4+(i%3)*.5,.06+i*.05,1.4+(i%2)*.4,0,i*.9,.05,[.85,.78,.7],.02);
   if(SEA!=='winter')for(let i=0;i<9;i++)B.blob(.34,EFEUP(i),-1.8+(i%4)*.25,.4+i*.24,1.05-(i%3)*.5,1,.9,.8,EFEU(i),.3,i,1);nettles(B,-1.8,1.9,1.5,2.1,6,9)},
  tuempel(B,k){const R=[.8,1.3,2][k-1];B.cyl(R*1.12,R*1.2,.05,C.so,0,0,0,18,[.95,.88,.8]);B.cyl(R*.95,R*.95,.03,C.gl,0,.045,0,18,SEA==='winter'?[1.3,1.35,1.4]:[.5,.72,.6]);for(let i=0;i<8+k*4;i++){const a=i*2.4;B.cylC(.02,.03,.9+(i%3)*.25,C.lf,Math.cos(a)*R,.45,Math.sin(a)*R,(i%3-1)*.12,0,(i%2-.5)*.2,4,SEA==='winter'?[1.6,1.1,.7]:LAUB());if(i%3===0)B.cylC(.05,.05,.26,C.wd2,Math.cos(a)*R+.02,.98+(i%2)*.15,Math.sin(a)*R,0,0,0,7,1)}if(SEA!=='winter')for(let i=0;i<k+1;i++){B.cyl(.2,.2,.02,C.lf,Math.cos(i*2)*R*.45,.08,Math.sin(i*2)*R*.45,10,[.9,1.2,.75]);if(!i)B.orb(.09,C.wh,Math.cos(0)*R*.45,.14,0,1,.7,1,TI.pink,8)}for(let i=0;i<5;i++)B.g(new THREE.DodecahedronGeometry(.2,0),C.sn,Math.cos(i*1.3+.4)*R*1.12,.08,Math.sin(i*1.3+.4)*R*1.12,i,i,0,1.2,.7,1,1)},
  schrott(B){for(const s of[-1,1]){const a=s<0?0:1.25;B.sub(s*.9,.5,s*.2,.4,b=>{b.g(new THREE.TorusGeometry(.48,.06,7,18),C.wd2,0,0,0,a,0,0,1,1,1,[1.05,.9,.8]);for(let i=0;i<4;i++)b.boxC(.9,.06,.06,C.wd,0,0,0,a,0,i*.785,[.9,.82,.74],.01)})}B.boxC(2.1,.1,.9,C.wd,0,.42,-.3,.2,0,.18,[.82,.76,.7],.02);for(let i=0;i<4;i++)B.boxC(2,.09,.2,C.wd,.1,.5+(i%2)*.03,-.62+i*.24,.2,0,.18,[.78+(i%2)*.1,.72+(i%2)*.08,.66],.02);B.cylC(.34,.3,.7,C.sn,1.35,.32,.75,Math.PI/2-.1,.5,0,12,[.95,.72,.58]);B.cylC(.28,.25,.6,C.dk,1.37,.33,.8,Math.PI/2-.1,.5,0,12,.8);if(SEA!=='winter')for(let i=0;i<4;i++)B.blob(.28,C.lf,-1+i*.65,.14,.5-(i%2)*1.2,1.1,.8,1,LAUB(),.3,i,1)}};
 const WILD=typeof location!=='undefined'&&/[?&]wildnis/.test(location.search);
 function wildnis(D){const P=[['stumpf',-16,1,2],['stumpf',-10.5,20,3],['stumpf',22,6,1],['stumpf',33,14,2],['baum',-17,9,3],['baum',24,-2,2],['baum',36,3,3],['baum',14,23,2],['baum',-9,31,1],['fels',-12,7,3],['fels',20.5,17,2],['fels',29,8,1],['fels',38,24,3],['fels',5,25,2],['gestruepp',-14,14.5,3],['gestruepp',2,18.5,2],['gestruepp',25,11.5,3],['gestruepp',31,-1.5,2],['gestruepp',11,29,3],['gestruepp',-17.5,25,2],['gestruepp',18.7,1,1],['stamm',-9.5,12.5,2],['stamm',26,19,3],['stamm',36,17,1],['zaun',-13,-1.2,3],['zaun',22,25,3],['zaun',34,30,2],['schuppen',30,24,1],['tuempel',38,10,3],['tuempel',4.5,31,2],['schrott',21,-5,1],['schrott',-15,29.5,1]];
  jahr(D,b=>P.forEach(([a,x,z,k],i)=>b.sub(x,0,z,i*1.3%1.2-.6,q=>HIND[a](q,k))));for(const[a,x,z,k]of P)D.dirtC.push({x,z,r:1.4+k*.7,amt:.6})}
 // ===== VERLASSENER HOF beim Ankommen (Entwurf, nur mit ?verfall=0..4): 4 = Ankunft, wird Schritt für Schritt aufgeräumt, 0 = fertig =====
 const VERF=typeof location!=='undefined'&&/[?&]verfall=(\d)/.test(location.search)?+RegExp.$1:-1;
 function kraehe(B,x,y,z,ry,flug){B.sub(x,y,z,ry,b=>{b.orb(.13,C.dk,0,.16,0,.85,.85,1.45,.5,9);b.orb(.085,C.dk,0,.29,.15,1,1,1.05,.5,8);b.cone(.03,.13,C.dk,0,.28,.28,5,.9,Math.PI/2);b.boxC(.1,.03,.26,C.dk,0,.17,-.25,-.2,0,0,.45,.01);for(const s of[-1,1]){b.orb(.02,C.wh,s*.06,.32,.2,1,1,1,1,6);b.cylC(.01,.01,.12,C.dk,s*.05,.04,.02,0,0,0,4,.8);if(flug)b.boxC(.42,.02,.18,C.dk,s*.28,.24,0,0,0,s*.45,.45,.01)}})}
 function hohesGras(b,x,z,R,n,sd){seed(sd*37+3);const w=SEA==='winter',h=SEA==='herbst';for(let i=0;i<n;i++){const a=rnd()*6.28,q=R*Math.sqrt(rnd()),X=x+Math.cos(a)*q,Z=z+Math.sin(a)*q,H=(w?.35:.62)+rnd()*.5,l=(rnd()-.5)*.55,t=w?[.8,.68,.62]:h?(i%3?[.9,.72,.42]:[.72,.62,.34]):i%3?[1.15,1.15,.55]:[1.6,1.3,.6],gp=w||h?C.st:C.lf;b.cone(.045,H,gp,X,H/2,Z,4,t,l,(rnd()-.5)*.55);if(!w&&i%6===0)b.orb(.05,C.st,X+Math.sin(l)*.05,H+.02,Z,.8,1.9,.8,[.95,.85,.55],5)}}
 function distel(b,x,z,k=1){const w=SEA==='winter',t=w?[.62,.5,.42]:[.75,.95,.7],dp=w?C.st:C.lf;b.cylC(.025*k,.035*k,1.1*k,dp,x,.55*k,z,0,0,.05,5,t);for(let i=0;i<5;i++){const a=i*2.2;b.boxC(.36*k,.03,.1*k,dp,x+Math.cos(a)*.17*k,(.2+i*.15)*k,z+Math.sin(a)*.17*k,0,-a,.5,t,.01)}for(let i=0;i<3;i++){const a=i*2.1,X=x+Math.cos(a)*.14*k*(i?1:0),Z=z+Math.sin(a)*.14*k*(i?1:0),Y=(1.12-i*.12)*k;b.orb(.07*k,dp,X,Y,Z,1,1.1,1,t,7);if(!w)b.orb(.065*k,C.rd,X,Y+.07*k,Z,1,.8,1,[.75,.45,1.1],7)}}
 function pfuetze(b,x,z,r,sd){const e=SEA==='winter',c=e?C.wh:C.gl,ct=e?[.86,.95,1.05]:[.5,.6,.62];for(let i=0;i<5;i++){const a=sd*1.7+i*1.26,q=i?r*.62:0,R=(i?.5+.13*((i*7+sd)%3):.78)*r;b.g(new THREE.CylinderGeometry(R,R,.02,16),c,x+Math.cos(a)*q*1.3,.012+i*.0015,z+Math.sin(a)*q*.8,0,0,0,1.25,1,.85,ct)}}
 const VERFALL=[
  // Stufe 4: verschwindet am ersten Tag (Tor, Schild, umgestürzter Baum auf dem Weg)
  [4,b=>{for(const[s,k]of[[-1,.16],[1,-.05]]){b.sub(-5+s*2.3,0,30.5,0,q=>{q.boxC(.28,2,.28,C.wd2,0,.95,0,0,0,k*s,[1,.9,.8],.04)})}b.sub(-7.1,0,30.5,1.0,q=>{for(let i=0;i<5;i++)if(i!==3)q.boxC(.14,1.15-(i%2)*.15,.06,C.wd,.35+i*.42,.68-i*.05,0,0,0,-.13+(i%3-1)*.06,[.85,.78,.7],.02);for(const y of[.4,.95])q.boxC(2.1,.12,.07,C.wd2,1.1,y-.1,-.05,0,0,-.14,[.95,.86,.76],.02)});b.sub(-3.3,0,31.6,0,q=>{for(let i=0;i<5;i++)q.boxC(.14,.05,1.2,C.wd,i*.38,.07+i*.02,0,.05,.1*(i%3-1),0,[.85,.78,.7],.02);q.boxC(1.9,.06,.13,C.wd2,.8,.14,.3,0,.12,.04,[.95,.86,.76],.02)});kraehe(b,-7.35,1.95,30.5,.9)}],
  [4,b=>{b.sub(-9.6,0,28.4,.18,q=>{q.boxC(.15,2.3,.15,C.wd2,0,1.1,0,0,0,.09,[1,.9,.8],.03);q.boxC(2.1,1.15,.09,C.wd,-.05,1.75,.1,0,0,-.13,[1.1,.98,.82],.03);for(const y of[2.2,1.3])q.boxC(2,.07,.05,C.wd2,-.05,y,.16,0,0,-.13,.9,.01);/* Haus mit Münze als Zeichen: ein Taler */q.boxC(.52,.38,.04,C.wh,-.5,1.75,.17,0,0,-.13,[1,.95,.85],.01);q.boxC(.42,.09,.05,C.rd,-.6,2.03,.17,0,0,.5,.9,.01);q.boxC(.42,.09,.05,C.rd,-.32,1.99,.17,0,0,-.75,.9,.01);q.cylC(.27,.27,.05,C.st,.45,1.68,.18,Math.PI/2,0,0,18,[1.15,.95,.4]);q.boxC(.07,.27,.03,C.wd2,.45,1.68,.22,0,0,-.13,1,.01)});kraehe(b,-9.2,2.42,28.35,-.4)}],
  [4,b=>{b.sub(-5.4,0,20.4,.42,q=>{q.cylC(.24,.36,6.2,C.wd2,0,.42,0,0,0,Math.PI/2+.03,11,[.98,.92,.86]);q.cylC(.8,.7,.35,C.so,3.2,.6,0,0,0,Math.PI/2,10,[1,.92,.86]);for(let i=0;i<8;i++){const a=i*.785;q.boxC(.12,.75,.1,C.wd2,3.35,.6+Math.cos(a)*.75,Math.sin(a)*.75,a,0,(i%2?.25:-.2),[1,.88,.78],.03)}for(let i=0;i<7;i++){const s=i%2?1:-1;q.boxC(.11,1.5-i*.1,.11,C.wd2,-.6-i*.38,.6,s*.55,s*.95,0,.3,[1,.9,.8],.03);if(SEA!=='winter')q.blob(.45,C.lf,-.8-i*.4,.62,s*.98,1.15,.75,1,SEA==='herbst'?[1.5,.75,.35]:[1.15,.95,.55],.35,i,1)}})}],
  [4,b=>{for(const x of[0,6,12])b.sub(0,.3,0,0,q=>{hohesGras(q,x,2.5,1.9,46,x+4);for(let i=0;i<5;i++)distel(q,x-1.4+i*.7,2.5+Math.sin(i*2.6+x)*1.4,.6+(i%3)*.15);if(SEA!=='winter')for(let i=0;i<6;i++)q.blob(.3,C.lf,x+Math.cos(i*2.4)*1.4,.1,2.5+Math.sin(i*2.4)*1.4,1.2,.6,1,LAUB(),.3,i,1)})}],
  // Stufe 3: Unkraut auf dem Hofplatz und den Wegen, Pfützen, zerrissene Wäscheleine, leere Hundehütte
  [3,b=>{for(const[x,z,r,n]of[[-5.8,34,1.2,26],[-4,26.5,1.3,28],[-6,15.5,1.2,24],[-4.2,9,1.3,26],[-5.8,3,1.2,22],[-9.5,-8.2,1.8,34],[-1.5,-9,1.6,30],[4.5,-8.2,1.9,36],[11,-8.4,1.8,34],[8,14,1.4,24],[14,14.4,1.3,22],[-13,2.8,1.4,24],[2,-20,1.2,22],[17,4,1.3,22]])hohesGras(b,x,z,r,n,x*3+z);for(const[x,z]of[[-10.6,-7.4],[2.2,-7.4],[7.4,-9.4],[13,-7.2],[-6.4,12],[-3.8,28.6],[10.6,13.2],[-16,3.6]])distel(b,x,z,.85+Math.abs(x%1)*.4);pfuetze(b,-5,-4.6,.85,1);pfuetze(b,7.8,-7.2,1.05,2);pfuetze(b,-4.7,17.6,.8,3);pfuetze(b,-5.4,24.4,.65,4)}],
  [3,b=>{for(const s of[-1,1])b.boxC(.13,2.2,.13,C.wd2,-14.6+s*1.9,1.05,-3.4,0,0,s*.13,[1,.9,.8],.03);b.boxC(1.95,.025,.025,C.wh,-15.65,1.86,-3.4,0,0,-.13,.9);b.boxC(1.95,.025,.025,C.wh,-13.72,1.74,-3.4,0,0,.05,.9);b.boxC(.85,.95,.03,C.wh,-14.9,1.32,-3.4,0,0,.07,[.82,.8,.74],.01);b.boxC(.35,.5,.03,C.wh,-14.45,.75,-3.38,0,0,.35,[.78,.76,.7],.01);b.sub(4.8,0,-11.4,-.35,q=>{q.box(1.25,.75,1.1,C.wd,0,0,0,0,[.8,.72,.64],.03);q.boxC(.5,.55,.05,C.dk,0,.32,.56,0,0,0,.45);for(const s of[-1,1])q.boxC(.95,.07,1.35,C.wd2,s*.36,.98+(s>0?-.08:0),0,0,0,-s*.62-(s>0?.12:0),[.9,.8,.7],.02);q.cylC(.2,.16,.1,C.sn,.95,.05,.75,.5,0,.2,12,.9);for(let i=0;i<7;i++)q.g(new THREE.TorusGeometry(.045,.014,5,8),C.dk,-.5-i*.08,.03,.75+i*.05,Math.PI/2,i%2,0,1,1,1,.9)})}],
  // Stufe 2: morscher Leiterwagen, Pflug im Acker, Brunnen ohne Seil, umgefallene Vogelscheuche, tote Bäume
  [2,b=>{b.sub(14.8,0,-3.6,-.5,q=>{HIND.schrott(q,1)});b.sub(6,0,5.8,.4,q=>{q.boxC(2.1,.12,.12,C.wd2,0,.55,0,0,0,.14,[1,.9,.8],.03);for(const s of[-1,1])q.boxC(1.1,.09,.09,C.wd2,-1.3,.75,s*.24,0,s*.12,-.35,[1,.9,.8],.02);q.boxC(.75,.5,.07,C.dk,.35,.25,.08,.2,.25,.2,[1.3,.8,.55],.02);q.cone(.12,.55,C.dk,.85,.14,.05,6,[1.3,.8,.55],0,-1.3);q.g(new THREE.TorusGeometry(.32,.045,6,14),C.dk,1.05,.33,.05,0,.1,0,1,1,1,[1.25,.85,.6]);hohesGras(q,0,0,.9,18,5)});
   b.sub(12.2,0,1.6,.3,q=>{q.boxC(.1,2,.1,C.wd2,0,.75,0,0,0,.7,[1,.9,.8],.02);q.boxC(1.5,.08,.08,C.wd2,-.45,1.15,0,0,0,.7,[1,.9,.8],.02);q.boxC(.7,.75,.22,C.rd,-.4,1.05,0,0,0,.7,[.7,.72,.8],.06);q.orb(.24,C.st,-.85,1.5,0,1,1.05,1,[.95,.82,.55],10);q.cone(.34,.35,C.dk,-1.02,1.68,0,10,[1.1,.85,.65],0,.75);for(const s of[-1,1])for(let i=0;i<4;i++)q.boxC(.3,.025,.025,C.st,-.45+s*.62+i*.02,1.15+s*.52+(i-1.5)*.05,.04,0,0,.7+(i-1.5)*.2,[1,.85,.45],.005)});kraehe(b,12.2,1.62,1.62,-.8);kraehe(b,10.4,.02,3.6,2);kraehe(b,9.2,.02,2.2,.4)}],
  [2,b=>{b.sub(-11.4,0,6.4,.3,q=>{for(let i=0;i<14;i++){const a=i*.449;if(i!==4&&i!==5)q.boxC(.42,.7-(i%3)*.13,.3,C.sn,Math.cos(a)*.85,.33-(i%3)*.05,Math.sin(a)*.85,0,-a+Math.PI/2,0,[.86,.88,.82],.05)}q.cyl(.72,.72,.04,C.dk,0,.12,0,14,.4);q.boxC(.12,2,.12,C.wd2,-.95,.95,0,0,0,-.05,[1,.9,.8],.02);q.boxC(.12,1.1,.12,C.wd2,.95,.5,0,0,0,.16,[1,.9,.8],.02);q.boxC(1.7,.1,.1,C.wd2,-.2,1.62,0,0,0,-.42,[1,.9,.8],.02);q.cylC(.2,.15,.3,C.wd,1.4,.15,.5,Math.PI/2-.15,.6,0,10,[.9,.82,.72]);for(let i=0;i<3;i++)q.boxC(.3,.2,.24,C.sn,.6+i*.3,.1,1.05+(i%2)*.25,0,i,0,.85,.04);if(SEA!=='winter')for(let i=0;i<8;i++)q.blob(.25,EFEUP(i),-.85+(i%3)*.14,.2+i*.2,.12,1,1,.8,EFEU(i),.3,i,1)});for(const[x,z,k,r]of[[-14.5,7.5,3,.6],[19.6,-3,2,1.9],[-12.6,20.5,2,3]])b.sub(x,0,z,r,q=>HIND.baum(q,k));kraehe(b,-14.6,3.9,7.6,.9);kraehe(b,-13.6,2.7,7.3,2.4)}],
  // Stufe 1: Gestrüpp, umgefallene Zäune, Schrott und der alte Schuppen am Rand
  [1,b=>{for(const[a,x,z,k,r]of[['zaun',-1.6,24,3,1.57],['zaun',-8.6,24.5,3,1.5],['zaun',-8.4,11,2,1.6],['gestruepp',2.6,20,3,0],['gestruepp',-15.4,-8.5,2,0],['gestruepp',21,2.6,3,0],['gestruepp',-9.6,17.5,2,1],['gestruepp',-1.4,33.6,2,0],['gestruepp',16.2,19,3,2],['schuppen',22,-9.4,1,-.3],['schrott',-12.8,13,1,.7],['fels',9.6,20.4,2,0],['fels',-2.2,11,1,0],['stumpf',12.8,9,3,0],['stamm',7,24.6,2,.5],['tuempel',18,25,3,0],['stumpf',-14.6,32,2,1]])b.sub(x,0,z,r,q=>HIND[a](q,k));for(const[x,z]of[[0,9],[5,10],[10,18],[-10.5,28],[18.5,9.5],[1.5,29],[-16,17]])hohesGras(b,x,z,1.7,34,x+z*2);for(const[x,z]of[[3.2,16.6],[-8.4,5.4],[14.6,8],[-1.4,18.6]])distel(b,x,z,1.1)}]];
 function verfall(D){jahr(D,b=>{b.sp=1;for(const[t,fn]of VERFALL)if(VERF>=t)fn(b)});const P=[[-5,20,3,3],[-5,8,3,3],[4,-7,4,3],[-10,-7,3,3],[12,-7,3,3],[-5,30,3,4],[-11.4,6.4,2.2,2],[14.8,-3.6,2,2],[-14.5,7.5,2.4,2],[2.6,20,2.6,1],[21,2.6,2.6,1],[22,-9.4,3,1],[18,25,3,1],[-12.8,13,2,1]];for(const[x,z,r,t]of P)if(VERF>=t)D.dirtC.push({x,z,r,amt:.55})}
 // VOLLE WILDNIS (?wildnis=3): viele echte Bäume, Felsen, Seen. Am Haus locker, nach außen immer dichter
 function vollWild(D){seed(4711);const P=[],T=D.trees,R0={stumpf:1.1,baum:1.5,fels:1.4,gestruepp:1.5,stamm:1.9,tuempel:1.6,zaun:2,schuppen:3,schrott:2,echt:1.9};
  const frei=(x,z,r)=>free('hof',x,z,.35+r*.45,true)&&P.every(p=>Math.hypot(p.x-x,p.z-z)>(p.r+r)*.82);
  for(const[a,x,z,k]of[['schuppen',40.5,-1.5,1],['schrott',24.5,3.4,1],['zaun',26.4,15.2,3]])if(frei(x,z,1.6))P.push({a,x,z,k,r:R0[a]});
  const C0=[];for(let x=-21;x<57;x+=1.7)for(let z=-27;z<36;z+=1.7)C0.push([x+rnd()*1.5,z+rnd()*1.5,rnd()]);C0.sort((p,q)=>p[2]-q[2]);
  for(const[x,z]of C0){const d=Math.hypot((x-2)*.92,z+7),n=d<9?0:d<14?.3:d<20?.7:1;if(rnd()>n)continue;const w=rnd(),nah=d<20,fern=d>27;let a,k=1;
   if(w<(nah?.2:fern?.52:.4))a='echt';else if(w<(nah?.42:fern?.68:.58)){a='fels';k=nah?1+(rnd()*2|0):1+(rnd()*3|0)}else if(w<.76){a='gestruepp';k=nah?1:1+(rnd()*3|0)}else if(w<.87){a='stumpf';k=1+(rnd()*3|0)}else if(w<.94){a='baum';k=fern?1+(rnd()*3|0):1+(rnd()*2|0)}else{a='stamm';k=1+(rnd()*(nah?1:3)|0)}
   const r=R0[a]*(a==='echt'?1:.55+k*.22);if(!frei(x,z,r))continue;P.push({a,x,z,k,r});
   if(a==='echt'){const q=rnd(),art=q<.3?'eiche':q<.55?'birke':q<.85?'fichte':'kiefer';T[art].push({x,z,s:(art==='fichte'?.62:.6)+rnd()*.28,ry:rnd()*6.3});D.aoC.push({x,z,r:1.7,amt:.45})}}
  jahr(D,b=>{b.sp=1;P.forEach((p,i)=>p.a!=='echt'&&b.sub(p.x,0,p.z,i*1.7%6.28,q=>HIND[p.a](q,p.k)));P.forEach((p,i)=>{if(i%4===0)hohesGras(b,p.x+1.1,p.z+.7,.8,12,i)})});
  for(const p of P)D.dirtC.push({x:p.x,z:p.z,r:p.r+.5,amt:.4});if(typeof window!=='undefined')window.__wild=P.reduce((o,p)=>(o[p.a]=(o[p.a]||0)+1,o),{seen:SEEN.length,P:P.map(p=>[p.a,p.x,p.z,p.k])})}
 // Mustertafel für Bilder: alle Hindernisse nach Größe in Reihen
 function mustertafel(D){let z=0;for(const a in HIND){const n=/schuppen|schrott/.test(a)?1:3;for(let k=1;k<=n;k++){const x=-6+(k-1)*5.5+(n===1?(a==='schrott'?5.5:0):0),zz=z;jahr(D,b=>b.sub(LAYOUT.W*0+x+10,0,zz-2+3,0,q=>HIND[a](q,k)))}if(a!=='schuppen')z+=5}}
 // ===== KONZEPTE (Entwurf, nur mit ?konzept in der Adresse zu sehen): Mühle in Stufen und sieben neue Gebäude =====
 function fluegelK(B,x,y,z,R,rot,o={}){B.cylC(.2,.26,.9,C.wd2,x,y,z-.2,Math.PI/2,0,0,10,.95);B.orb(.3,C.wd2,x,y,z+.28,1,1,.7,[1.1,.95,.8],12);for(let i=0;i<(o.n||4);i++){const a=rot+i*Math.PI/2,c=Math.cos(a),s=Math.sin(a),P=(u,v)=>[x+c*u-s*v,y+s*u+c*v];
   const[mx,my]=P(R/2,0);B.boxC(R,.17,.14,C.wd2,mx,my,z,0,0,a,[1.1,.95,.8],.03);const L=R*.74,n=Math.round(R*2.2);{const[ax,ay]=P(R*.6,.82);B.boxC(L,.07,.07,C.wd,ax,ay,z+.05,0,0,a,1.1,.01)}
   for(let k=0;k<=n;k++){const u=R*.23+k*L/n,[bx,by]=P(u,.4);B.boxC(.05,.86,.06,C.wd,bx,by,z+.05,0,0,a,1.1,.01)}if(!o.kahl){const[tx,ty]=P(R*.6,.42);B.boxC(L*.98,.72,.03,C.wh,tx,ty,z+.09,0,0,a,[1.04,.98,.86],.01)}}}
 function saecke(B,x,z,n=3){for(let i=0;i<n;i++)sack(B,x+(i%2)*.55,z+i*.2,i*.6,.85)}
 const KONZ={
  muehle0(X){const B=X.B;B.cyl(2.3,2.6,1.7,C.br,0,0,0,8,[.7,.78,.78]);for(let i=0;i<8;i++){const a=i*.785+.39;if(i%3!==1)B.boxC(1.5,.7+(i%3)*.8,.42,C.br,Math.cos(a)*2.08,1.9+(i%3)*.35,Math.sin(a)*2.08,0,-a+Math.PI/2,(i%2-.5)*.1,[.72,.8,.8],.04)}B.boxC(1.1,1.5,.2,C.dk,0,.75,2.42,0,0,0,.6);for(let i=0;i<3;i++)B.boxC(1.5,.2,.07,C.wd,0,.5+i*.45,2.56,0,0,.25-i*.22,[.85,.78,.7],.02);
   fluegelK(B,2.9,.95,1.9,2.9,.35,{n:2,kahl:1});boards(B,-3.4,3.4,2.4,4,9,41);nettles(B,-3,3,2.5,3.3,9,43);if(SEA!=='winter')for(let i=0;i<14;i++)B.blob(.4,EFEUP(i),-2.1+(i%4)*.22,.5+i*.17,1.2-(i%3)*.5,.9,1,.8,EFEU(i),.3,i,1);for(let i=0;i<7;i++)B.boxC(.4,.24,.26,C.br,-3+i*.9,.12,2.9+(i%3)*.4,0,i,0,[.75,.8,.8],.02);B.cylC(.75,.75,.3,C.sn,-2.6,.32,3.3,1.25,0,.2,18,.95);B.cylC(.14,.14,.32,C.dk,-2.6,.33,3.31,1.25,0,.2,8,.5)},
  muehle1(X){const B=X.B;for(const r of[0,Math.PI/2])B.sub(0,0,0,r+.78,b=>{b.box(4.2,.3,.34,C.wd2,0,.35,0,0,[1.1,.95,.8],.03);for(const s of[-1,1]){b.boxC(2.3,.24,.24,C.wd2,s*1.05,1.35,0,0,0,-s*.85,[1.1,.95,.8],.03);b.box(.7,.4,.7,C.sn,s*1.9,0,0,0,.95,.04)}});B.cyl(.36,.4,2.4,C.wd2,0,.4,0,10,[1.05,.9,.75]);
   B.box(3,3.5,3.6,C.wd,0,2.3,0,0,[1,.84,.64],.03);B.sub(0,0,1.8,0,b=>planks(b,2.95,3.45,.07,C.wd,0,2.32,.02,9,[1.08,.92,.72]));for(const s of[-1,1])B.sub(s*1.5,0,0,s*Math.PI/2,b=>{planks(b,3.55,3.45,.07,C.wd,0,2.32,.02,11,[1.05,.9,.7]);fen(b,0,4.2,.08,.7,.8,{})});gableZ(B,0,5.8,0,3,3.6,1.6,C.wd,[1,.84,.64],C.wd2,[.95,.85,.72],.35,{barge:C.wd2,step:.32});
   fluegelK(B,0,5.35,2.4,3.6,.5);B.sub(0,0,-1.8,Math.PI,b=>{b.boxC(.2,.2,4.2,C.wd2,0,1.4,1.8,.55,0,0,1);for(let i=0;i<8;i++)b.box(1,.07,.3,C.wd,0,.25+i*.27,2.9-i*.36,0,1.05,.02);b.box(1.1,1.9,.08,C.wd2,0,2.5,.02,0,[1.2,.9,.7],.02)});B.box(.95,.9,.08,C.wd2,0,2.6,1.9,0,.9,.02);saecke(B,1.9,2.3,3);B.cylC(.6,.6,.24,C.sn,-2.1,.58,2.2,Math.PI/2-.25,.4,0,18,1);X.fx.dirt.push({x:0,z:1,w:6,d:6,amt:.7,soft:1.4})},
  muehle2(X){const B=X.B;B.cyl(2.75,2.9,2.2,C.br,0,0,0,8,[.78,.88,.9]);B.cyl(2.88,2.88,.2,C.sn,0,2.2,0,8,[1.08,1,.87]);B.cyl(1.75,2.65,4.6,C.wd,0,2.4,0,8,[1,.84,.64]);for(let i=0;i<8;i++){const a=i*.785+.3927;B.cylC(.09,.1,4.75,C.wh,Math.sin(a)*2.22,4.7,Math.cos(a)*2.22,-Math.cos(a)*.195,0,Math.sin(a)*.195,6,1)}for(let q=0;q<11;q++)B.cyl(2.66-q*.082,2.7-q*.082,.05,C.wd2,0,2.45+q*.42,0,8,[1,.86,.7]);
   B.cyl(1.95,1.95,.2,C.wd2,0,7,0,16,1);B.orb(1.9,C.wd2,0,7.2,0,1,.95,1.08,[1,.9,.78],14);haustuer(B,0,2.55,C.gn,[.8,1.1,.82]);for(const s of[-1,1])B.sub(Math.sin(s*.785)*2.66,0,Math.cos(s*.785)*2.66,s*.785,b=>fen(b,0,1.35,.06,.75,.9,{bogen:1}));fen(B,0,4.5,2.35,.65,.8,{});fluegelK(B,0,7.4,2.75,4.6,.62);
   B.boxC(.16,.16,6.4,C.wd2,0,4,-3.6,.95,0,0,1);saecke(B,2.3,3.3,4);B.box(1.5,.7,1,C.wd,-2.7,0,3.2,.3,1.05,.03);B.blob(.6,C.st,-2.7,.72,3.2,1.1,.4,.75,[1.1,.95,.55],.15,3,1);kuebel(B,1.35,3.25,2);B.cylC(.7,.7,.26,C.sn,-3.1,.68,1.7,Math.PI/2-.25,-.9,0,18,1);X.fx.dirt.push({x:0,z:2.6,w:7,d:5,amt:.6,soft:1.4})},
  muehle3(X){const B=X.B,T=[.78,.88,.9];B.cyl(3.1,3.5,5,C.br,0,0,0,16,T);for(let q=0;q<16;q++)B.cyl(3.5-q*.025,3.505-q*.025,.025,C.sn,0,.3+q*.3,0,16,[.95,.88,.8]);B.cyl(3.65,3.75,.45,C.sn,0,0,0,16,.85);
   // Galerie rundum
   B.cyl(4.7,4.7,.16,C.wd,0,4.95,0,20,[1.05,.9,.72]);for(let i=0;i<20;i++){const a=i*.314;B.cylC(.06,.07,.95,C.wh,Math.sin(a)*4.55,5.55,Math.cos(a)*4.55,0,0,0,6,1);if(i%2)B.boxC(.12,1.9,.12,C.wd2,Math.sin(a)*3.95,4.2,Math.cos(a)*3.95,Math.cos(a)*.85,0,-Math.sin(a)*.85,1,.02);const b=a+.157;B.boxC(1.46,.09,.08,C.wh,Math.sin(b)*4.5,6,Math.cos(b)*4.5,0,b,0,1,.02);B.boxC(1.46,.06,.05,C.wh,Math.sin(b)*4.5,5.55,Math.cos(b)*4.5,0,b,0,1,.02)}
   B.cyl(2,2.95,5,C.sl,0,5.1,0,8,[.95,.98,1.05]);for(let q=0;q<13;q++)B.cyl(2.94-q*.073,2.99-q*.073,.07,C.sl,0,5.15+q*.38,0,8,q%2?[.8,.85,.95]:[1.1,1.12,1.2]);for(let i=0;i<8;i++){const a=i*.785+.3927;B.cylC(.08,.1,5.1,C.wh,Math.sin(a)*2.5,7.6,Math.cos(a)*2.5,-Math.cos(a)*.188,0,Math.sin(a)*.188,6,1)}
   B.cyl(2.2,2.2,.24,C.wh,0,10.1,0,16,1);B.orb(2.12,C.rf,0,10.35,0,1,.95,1.1,[.76,.86,.86],16);for(let i=0;i<6;i++)B.boxC(.05,.4,.02,C.wh,-.6+i*.24,10.75,2.24,0,0,0,1);
   // Windrose hinten
   for(let i=0;i<6;i++)B.boxC(.22,1.9,.05,i%2?C.wh:C.rd,0,11.6,-2.9,0,Math.PI/2,i*.524,1,.01);B.cylC(.08,.08,2,C.wd2,0,11.2,-2.2,Math.PI/2-.4,0,0,7,1);
   fluegelK(B,0,10.45,2.85,5.4,.62);// Tor mit Bogen
   B.box(2,2.7,.2,C.wh,0,.1,3.36,0,1,.02);for(let i=0;i<9;i++){const u=Math.PI*(i+.5)/9;B.boxC(.38,.32,.24,C.sn,Math.cos(u)*1.15,2.6+Math.sin(u)*.62,3.42,0,0,Math.atan2(Math.sin(u)*1.15,Math.cos(u)*.62)-Math.PI/2,i===4?[1.16,1.08,.94]:[1.04,.97,.85],.03)}for(const s of[-1,1]){planks(B,.9,2.45,.08,C.gn,s*.46,.15,3.48,4,[.8,1.08,.82]);B.boxC(.1,2.2,.05,C.wh,s*.46,1.35,3.55,0,0,s*.36,1,.02)}
   for(const s of[-1,1]){B.sub(Math.sin(s*.62)*3.38,0,Math.cos(s*.62)*3.38,s*.62,b=>{fen(b,0,1.9,.02,.8,1,{bogen:1});kasten(b,0,1.02,.22,.95);fen(b,0,4,.0,.65,.7,{})});B.sub(Math.sin(s*1.45)*3.38,0,Math.cos(s*1.45)*3.38,s*1.45,b=>fen(b,0,1.9,.02,.8,1,{bogen:1}))}for(const s of[-1,1])fen(B,s*.0,6.3+(s+1)*1.1,2.72-(s+1)*.22,.65,.8,{});
   shopSign(X,8,0,-9,0);X.signs.length=0;lantern(B,-1.55,2.4,3.75);X.fx.lamps.push({x:-1.55,y:2.5,z:3.9});xPool(X,-1,4.6,2.8,.9);
   // Kornwagen, Säcke, Mühlstein, Blumen
   B.sub(4.7,0,3.4,-.35,q=>{q.box(2.5,.12,1.4,C.wd,0,.75,0,0,1.05,.02);for(const s of[-1,1]){q.boxC(2.5,.45,.06,C.wd,0,1,s*.7,s*.2,0,0,.98,.02);for(const u of[-.75,.75]){q.cylC(.42,.42,.1,C.wd2,u,.42,s*.82,Math.PI/2,0,0,14,1);q.cylC(.09,.09,.16,C.dk,u,.42,s*.84,Math.PI/2,0,0,8,.8)}}for(let i=0;i<5;i++)sackL(q,-.8+(i%3)*.75,1.05+(i>2?.35:0),(i%2-.5)*.4,i)});saecke(B,-2.4,4.1,4);B.cylC(.85,.85,.3,C.sn,-4.1,.83,2.6,Math.PI/2-.25,-.7,0,20,1);B.cylC(.16,.16,.33,C.dk,-4.08,.84,2.63,Math.PI/2-.25,-.7,0,8,.5);kuebel(B,1.7,4.1,2);efeu(B,2.6,.3,3.6,2.5,3,1);X.fx.dirt.push({x:0,z:3.4,w:10,d:5,amt:.6,soft:1.6})},
  molkerei(X){const B=X.B,fz=3;townHouse(X,{w:7.5,d:6,H:3.3,rise:3,wall:'white',wt:[1,.98,.94],open:true,doorX:-1.9,doorP:C.wh,doorT:[.2,.4,.68],nW:3,boxes:1,shut:0,ecke:0,roofP:C.sl});B.box(7.56,.75,6.06,C.wh,0,.28,0,0,[.3,.5,.78],.02);for(let i=0;i<18;i++)B.box(.02,.75,6.1,C.wh,-3.6+i*.42,.28,0,0,[.85,.92,1]);
   // Käseregal unter dem Vordach
   for(const x of[.3,3.4])B.box(.12,2.4,.12,C.wd2,x,0,fz+1.5);B.boxC(3.6,.1,1.9,C.wd2,1.85,2.6,fz+.8,.2,0,0,[1,.88,.74],.02);for(const y of[.45,1.15,1.8]){B.box(3,.08,.55,C.wd,1.85,y,fz+.55,0,1.1,.02);for(let i=0;i<5;i++){B.cyl(.24,.24,.18,C.st,.75+i*.55,y+.08,fz+.55,14,[1.05,.88+(i%2)*.08,.5-(i%3)*.08]);if((i+y*3|0)%3===0)B.cyl(.245,.245,.06,C.rd,.75+i*.55,y+.14,fz+.55,14,.95)}}
   for(let i=0;i<5;i++)kanne(B,-3.6+(i%3)*.48,fz+1.1+(i>2?.5:0),1);B.cyl(.4,.34,.9,C.wd,-.55,0,fz+1.1,12,[1.15,.98,.75]);B.cyl(.41,.41,.06,C.dk,-.55,.2,fz+1.1,12,.8);B.cyl(.4,.39,.06,C.dk,-.55,.68,fz+1.1,12,.8);B.cyl(.04,.04,1.1,C.wd,-.55,.8,fz+1.1,7,1.2);
   ausleger(B,-3.3,3.1,fz,b=>{b.cylC(.3,.3,.14,C.st,0,0,0,Math.PI/2,0,0,16,[1.1,.92,.45]);b.boxC(.34,.3,.16,C.wh,.14,.1,0,0,0,.78,[1,.96,.82],.01);for(const[u,v]of[[-.1,-.08],[.04,-.16],[-.14,.1]])b.cylC(.04,.04,.15,C.st,u,v,0,Math.PI/2,0,0,7,[.8,.6,.25])})},
  raeucher(X){const B=X.B,fz=2.3;townHouse(X,{w:4.8,d:4.6,H:3.4,rise:3.3,wall:'brick',open:true,doorX:-.9,doorP:C.wd2,doorT:[1.1,.8,.62],nW:2,boxes:0,ecke:0,chim:false,luke:0,gWin:0,seite:1,sides:[0]});B.box(1.5,8.2,1.5,C.br,2.4,0,-.6,0,[.74,.84,.86],.04);for(let i=0;i<24;i++)B.box(1.52,.02,1.52,C.sn,2.4,.3+i*.33,-.6,0,[1,.92,.84]);B.box(1.8,.24,1.8,C.br,2.4,8.1,-.6,0,.75,.04);for(const[u,v]of[[-.6,-.6],[.6,-.6],[-.6,.6],[.6,.6]])B.box(.2,.5,.2,C.br,2.4+u,8.3,-.6+v,0,.9);B.box(1.9,.14,1.9,C.sl,2.4,8.8,-.6,0,.95,.03);X.fx.smoke.push({x:2.4,y:9.3,z:-.6,k:1.3});
   // Stange mit Schinken, Würsten und Räucherfisch
   for(const x of[-2.4,2.6])B.box(.13,2.7,.13,C.wd2,x,0,fz+1.5);B.boxC(5.3,.1,2,C.wd2,.1,2.95,fz+.85,.2,0,0,[1,.88,.74],.02);B.cylC(.05,.05,5.1,C.wd,.1,2.45,fz+1.35,0,0,Math.PI/2,7,1.1);for(let i=0;i<9;i++){const x=.35+i*.27-(i>5?0:0);B.cylC(.01,.01,.22,C.wh,x,2.34,fz+1.35);if(i%3===0){B.orb(.17,C.wd,x,2.02,fz+1.35,.85,1.5,.7,[.85,.5,.4],10);B.cylC(.04,.04,.2,C.wh,x,1.72,fz+1.35)}else if(i%3===1)for(const q of[-.05,.05])B.cylC(.045,.045,.5,C.rd,x+q,1.98,fz+1.35,0,0,q,8,[.42,.42,.4]);else{B.orb(.1,C.st,x,2,fz+1.35,.8,2.3,.45,[.95,.72,.35],9);B.cone(.1,.16,C.st,x,1.68,fz+1.35,4,[.9,.65,.3])}}
   for(let i=0;i<15;i++)B.cylC(.13,.13,.7,C.wd,-3.1,.14+Math.floor(i/5)*.24,-1+(i%5)*.27+(i>4&&i<10?.13:0),0,0,Math.PI/2,9,RH[i%3]);hackklotz(B,-2.9,fz+.9,.85)},
  einmach(X){const B=X.B,fz=3;townHouse(X,{w:7.5,d:6,H:3.3,rise:3.1,wall:'white',wt:[1,.94,.82],fach:true,open:true,doorX:2.1,doorP:C.rd,doorT:[.9,.85,.85],nW:3,boxes:0,shut:0,ecke:0,seite:0});
   // Verkaufsfenster mit Marmeladengläsern
   B.box(3.6,.1,.75,C.wd,-1.5,1.3,fz+.45,0,1.12,.02);for(const x of[-3.1,.1])B.boxC(.09,.75,.09,C.wd2,x,1,fz+.4,.7,0,0);const mt=[[1,.3,.3],[1.05,.6,.2],[.5,.25,.65],[1.1,.85,.25],[.75,.1,.2]];for(let i=0;i<11;i++){const x=-3.1+i*.32,z=fz+.35+(i%2)*.2;B.cyl(.11,.11,.2,C.wh,x,1.4,z,10,mt[i%5]);B.cyl(.125,.12,.06,i%2?C.rd:C.gn,x,1.6,z,10,1);if(i%3===0){B.cyl(.11,.11,.2,C.wh,x+.1,1.66,z,10,mt[(i+2)%5]);B.cyl(.125,.12,.06,C.rd,x+.1,1.86,z,10,1)}}
   for(let i=0;i<8;i++)B.boxC(.46,.05,1.05,i%2?C.wh:C.gn,-3.1+i*.458,2.72,fz+.55,.36,0,0,i%2?1:[.9,1.1,.85],.01);
   // Kupferkessel über dem Feuer, Obstkisten
   for(let i=0;i<3;i++){const a=i*2.09;B.boxC(.07,2.1,.07,C.wd2,-3.4+Math.cos(a)*.42,.95,fz+2.3+Math.sin(a)*.42,Math.sin(a)*-.42,0,Math.cos(a)*.42,1)}B.cyl(.48,.3,.5,C.st,-3.4,.5,fz+2.3,14,[1.1,.6,.32]);B.cyl(.42,.42,.04,C.rd,-3.4,.97,fz+2.3,14,[.8,.4,.5]);for(let i=0;i<4;i++)B.cylC(.06,.06,.6,C.wd2,-3.4,.12,fz+2.3,Math.PI/2-.2,i*.785,0,7,.8);B.cone(.16,.42,C.st,-3.4,.12,fz+2.3,7,[1.4,.7,.2]);
   for(const[x,z,p,t]of[[-1.2,1.7,C.rd,1],[-.25,1.8,C.st,[1,.95,.4]],[-.75,2.45,C.rd,[.5,.3,.75]]]){B.box(.8,.36,.6,C.wd,x,0,fz+z-.4,0,[1.15,1,.75],.02);for(let i=0;i<8;i++)B.orb(.12,p,x-.27+(i%4)*.18,.4,fz+z-.52+(i>3?.22:0),1,1,1,t,8)}kuebel(B,3.4,fz+.8,2)},
  gewaechs(X){const B=X.B,w=5.4,d=7,H=2.2,R=1.9;for(const s of[-1,1]){B.box(.3,.7,d,C.br,s*w/2,0,0,0,[.78,.88,.9],.03);B.box(.4,.1,d+.1,C.sn,s*w/2,.7,0,0,1,.02)}for(const s of[-1,1])for(const q of[-1,1]){B.box(w/2-.6,.7,.3,C.br,q*(w/4+.3),0,s*d/2,0,[.78,.88,.9],.03);B.box(w/2-.6,.1,.4,C.sn,q*(w/4+.3),.7,s*d/2,0,1,.02)}
   const a=Math.atan2(R,w/2),L=Math.hypot(R,w/2);for(let i=0;i<=7;i++){const z=-d/2+i*d/7;for(const s of[-1,1]){B.box(.09,H-.7,.09,C.wh,s*w/2,.75,z);B.boxC(L,.09,.09,C.wh,s*w/4,H+R/2,z,0,0,-s*a)}}for(const s of[-1,1])for(let k=0;k<3;k++){const u=k/3;B.boxC(.07,.07,d,C.wh,s*w/2*(1-u),H+R*u,0);if(k<2)B.boxC(.06,.06,d,C.wh,s*w/2,1.2+k*.5,0)}B.boxC(.16,.14,d+.3,C.wh,0,H+R+.05,0);for(let i=0;i<13;i++)B.orb(.07,C.wh,0,H+R+.18,-d/2+i*d/12,1,1.3,1,1,6);
   for(const s of[-1,1])for(let k=0;k<7;k+=1)if((k+s)%3){B.boxC(L*.3,.02,d/7-.2,C.gl,s*w/4*(k%2?1.35:.6),H+R/2*(k%2?.65:1.4)+.02,-d/2+(k+.5)*d/7,0,0,-s*a,[1.25,1.3,1.3],.01)}
   for(const q of[-1,1]){for(let k=0;k<3;k++)B.box(.07,H+[0,.45,.9][k]-.75,.07,C.wh,q*(w/2-.7*(k+.0)-.05),.75,d/2)}B.box(.09,2.3,.09,C.wh,-.55,0,d/2);B.box(.09,2.3,.09,C.wh,.55,0,d/2);B.box(1.2,.09,.09,C.wh,0,2.25,d/2);B.sub(.55,0,d/2,-1.1,b=>{b.box(.08,2.15,.07,C.gn,.05,.05,0,0,[.8,1.1,.8]);b.box(.08,2.15,.07,C.gn,1,.05,0,0,[.8,1.1,.8]);for(const y of[.05,1,2.1])b.box(1,.09,.07,C.gn,.52,y,0,0,[.8,1.1,.8])});
   // Beete innen: Tomaten, Gurken, Salat
   for(const s of[-1,1]){B.box(1.6,.32,d-.8,C.so,s*1.6,0,0,0,[.95,.88,.82],.04);B.box(1.7,.24,d-.7,C.wd,s*1.6,0,0,0,1.05,.03);for(let i=0;i<9;i++){const z=-d/2+.8+i*.68;B.cylC(.02,.02,1.5,C.wd,s*1.95,1,z,0,0,0,5,1.2);for(let k=0;k<3;k++)B.blob(.26-k*.04,C.lf,s*1.95,.6+k*.42,z,1,1,1,[.95,1.15,.72],.28,i+k,1);for(let k=0;k<4;k++)B.orb(.085,s>0?C.rd:C.st,s*1.75+Math.cos(k*2)*.1,.55+k*.3,z+Math.sin(k*2)*.17,1,s>0?1:1.7,1,s>0?1:[.7,1.1,.4],7);if(i%2)B.blob(.24,C.lf,s*1.15,.42,z,1,.6,1,[1.15,1.35,.75],.25,i,1);else B.blob(.22,C.gr,s*1.15,.42,z,1,.6,1,[1.25,1.3,.8],.25,i,1)}}
   B.box(1,.03,d+1.4,C.sn,0,0,.6,0,[1.1,1.05,.95]);B.cyl(.22,.2,.36,C.gn,1.5,0,d/2+.8,12,[.8,1.1,.82]);B.cylC(.035,.05,.5,C.gn,1.82,.3,d/2+.8,0,0,-.9,7,[.8,1.1,.82]);for(let i=0;i<4;i++){B.cyl(.17,.12,.24,C.rf,-1.4-(i%2)*.4,0,d/2+.7+(i>1?.4:0),10,1);B.blob(.15,C.lf,-1.4-(i%2)*.4,.34,d/2+.7+(i>1?.4:0),1,1,1,[.9,1.15,.7],.25,i,1)}X.fx.blk.push({t:0,x:0,z:0,w,d});X.h=4.5},
  imkerei(X){const B=X.B;// Bienenhaus mit bunten Fluglöchern
   B.box(5,.3,2.2,C.sn,0,0,-.4,0,.85,.03);B.box(4.8,2.5,2,C.wd,0,.3,-.4,0,[1,.82,.6],.02);const F=[[C.st,1],[C.wh,[.35,.55,.85]],[C.gn,[.85,1.1,.8]],[C.rd,1],[C.wh,1]];for(let r=0;r<3;r++)for(let i=0;i<6;i++){const f=F[(i+r*2)%5],x=-1.95+i*.78,y=.5+r*.72;B.box(.68,.6,.14,f[0],x,y,.6,0,f[1],.03);B.box(.34,.07,.16,C.dk,x,y+.12,.63,0,.45);B.box(.44,.04,.18,C.wd,x,y+.06,.7,0,1.15)}
   B.sub(0,2.8,-.3,Math.PI/2,q=>gableZ(q,0,0,0,2.5,5.2,1.3,C.wd,[1,.84,.62],C.rf,[.76,.86,.86],.5,{barge:C.wh,wulst:.45,step:.4}));
   // Strohkörbe auf der Bank
   B.box(3.4,.1,.7,C.wd,4.7,.55,.2,0,1.05,.02);for(const x of[3.3,6.1])B.box(.12,.55,.6,C.wd2,x,0,.2);for(let i=0;i<3;i++){const x=3.7+i*1;for(let k=0;k<6;k++){const r=[.42,.44,.42,.36,.26,.13][k];B.g(new THREE.TorusGeometry(r,.075,6,16),C.st,x,.72+k*.125,.2,Math.PI/2,0,0,1,1,1,[1.05-(k%2)*.1,.88-(k%2)*.1,.5])}B.orb(.37,C.st,x,.95,.2,1,1,1,[.95,.78,.42],12);B.orb(.09,C.dk,x,.82,.62,1,.8,.4,.4,8)}
   for(let i=0;i<34;i++){const a=i*2.4,q=.4+1.9*Math.sqrt(i/34),x=3.6+Math.cos(a)*q*1.5,z=2.6+Math.sin(a)*q*.65,f=flor(i);if(SEA==='winter')continue;B.cylC(.015,.015,.4,C.lf,x,.2,z,0,0,0,4,LAUB());B.orb(.1,f[0],x,.42+(i%3)*.05,z,1,.7,1,f[1],7);B.orb(.045,C.st,x,.49+(i%3)*.05,z,1,1,1,1,6)}
   // Honigtisch, Schleuder und Bienen
   B.box(1.7,.08,.8,C.wd,-3.6,.75,1.2,0,1.12,.02);for(const s of[-.7,.7])B.box(.09,.75,.6,C.wd2,-3.6+s,0,1.2);for(let i=0;i<7;i++){const x=-4.2+(i%4)*.38,z=1.05+(i>3?.3:0);B.cyl(.13,.13,.24,C.st,x,.83,z,10,[1.25,.8,.2]);B.cyl(.14,.14,.05,C.wh,x,1.07,z,10,1)}B.cyl(.42,.42,1,C.sn,-2.1,.15,1.4,14,[1.2,1.22,1.25]);B.boxC(.7,.05,.05,C.dk,-2.1,1.2,1.4,0,.5,0,.8);
   if(SEA!=='winter')for(let i=0;i<11;i++){const x=-2+i*.78,y=1.6+Math.sin(i*2.1)*.7,z=1.7+Math.cos(i*1.7)*.8;B.orb(.075,C.st,x,y,z,1.5,1,1,[1.2,.95,.25],8);B.orb(.05,C.dk,x+.03,y,z,.5,1.55,1.55,.6,7);for(const s of[-1,1])B.orb(.06,C.wh,x-.01,y+.09,z+s*.05,.8,.25,1.2,1.05,6)}X.fx.blk.push({t:0,x:0,z:0,w:5,d:2.4});X.h=4.6},
  webstube(X){const B=X.B,fz=3;townHouse(X,{w:7.5,d:6,H:3.3,rise:3.2,wall:'white',wt:[1,.97,.92],fach:true,open:true,doorX:0,doorP:C.wh,doorT:[.2,.4,.68],lp:C.wh,lt:[.2,.4,.68],nW:2,boxes:1,shut:1,ecke:0});const W5=[[C.rd,1],[C.wh,[.3,.52,.85]],[C.st,1],[C.gn,[.85,1.15,.8]],[C.wh,[1,.92,.8]],[C.rd,[1,.55,.6]]];
   for(const x of[3.9,8])B.cyl(.06,.07,2.1,C.wd2,x,0,1.2,7,1);B.box(4.1,.025,.025,C.wh,5.95,2,1.2);for(let i=0;i<7;i++){const f=W5[i%6];for(const q of[-.09,.09])B.cylC(.075,.095,.95,f[0],4.3+i*.56+q,1.5,1.2,0,0,q*.6,8,f[1]);B.orb(.13,f[0],4.3+i*.56,1.02,1.2,1.2,.9,.8,f[1],8);B.cyl(.05,.05,.08,C.wh,4.3+i*.56,1.85,1.2,6,1)}
   // Spinnrad und Wollkorb
   B.sub(-2.6,0,fz+1.5,.4,b=>{b.g(new THREE.TorusGeometry(.5,.05,7,20),C.wd,0,.85,0,0,0,0,1,1,1,[1.1,.85,.6]);for(let i=0;i<4;i++)b.boxC(.95,.035,.035,C.wd,0,.85,0,0,0,i*.785,[1.15,.9,.65]);b.boxC(1.5,.09,.3,C.wd2,.35,.42,0,0,0,.12,1.05,.02);for(const[u,v]of[[-.25,.12],[-.25,-.12],[.95,0]])b.cylC(.035,.04,.5,C.wd2,u,.22,v,0,0,0,6,1);b.cylC(.03,.03,.9,C.wd2,.95,.95,0,0,0,0,6,1);b.orb(.14,C.wh,.95,1.45,0,.9,1.6,.9,[1,.95,.85],8)});B.cyl(.42,.32,.42,C.wd,-1.35,0,fz+1.7,14,[1.15,.98,.7]);for(let i=0;i<7;i++){const a=i*2.4,q=i?.23:0,f=W5[i%6];B.orb(.16,f[0],-1.35+Math.cos(a)*q,.5,fz+1.7+Math.sin(a)*q,1,1,1,f[1],9)}
   // Webstück im Rahmen neben der Tür
   B.sub(2.75,0,fz+1.25,-.35,b=>{for(const s of[-1,1])b.box(.1,1.9,.1,C.wd2,s*.7,0,0);for(const y of[.35,1.8])b.box(1.5,.09,.1,C.wd,0,y,0,0,1.1);for(let i=0;i<9;i++){const f=W5[[0,4,1,4,2,4,3,4,5][i]];b.box(1.2,.15,.04,f[0],0,.45+i*.148,.02,0,f[1],.01)}});ausleger(B,-3.2,3.1,fz,b=>{b.orb(.27,C.rd,0,0,0,1,1,.8,1,12);for(let i=0;i<4;i++)b.g(new THREE.TorusGeometry(.26,.02,5,16),C.wh,0,0,0,i*.5,i*.7,0,1,1,.85,[1,.85,.85]);b.boxC(.03,.62,.03,C.wd,.12,.12,.1,0,0,.5,1.2)})},
  schmiede(X){const B=X.B,w=7.4,d=5.6,H=3.1;// offene Werkstatt links, Klinkerteil rechts
   B.box(w+.4,.25,d+.4,C.sn,0,-.05,0,0,.75,.04);B.box(3,H,d,C.br,2.2,.2,0,0,[.76,.87,.89],.03);B.sub(0,0,d/2,0,b=>{b.sub(2.2,0,0,0,q=>wandfein(q,3,H,.02,5));fen(b,2.2,1.9,.05,.95,1.1,{bogen:1})});B.sub(3.7,0,0,Math.PI/2,b=>{wandfein(b,d,H,.02,7);for(const z of[-1.3,1.3])fen(b,z,1.9,.05,.9,1.1,{bogen:1})});B.box(4.4,H,.25,C.br,-1.5,.2,-d/2+.12,0,[.76,.87,.89],.02);B.sub(-1.5,0,-d/2+.25,0,b=>klinker(b,4.2,H-.2,0,.3,.02,4,.12));
   for(const[x,z]of[[-3.55,d/2-.15],[-1.4,d/2-.15],[-3.55,-d/2+.2],[-3.55,0]])B.box(.24,H,.24,C.wd2,x,.2,z,0,[1.1,.92,.76],.03);B.box(4.6,.24,.24,C.wd2,-1.4,H+.02,d/2-.15,0,[1.1,.92,.76],.03);for(const x of[-3.1,-1.85,-.95])B.boxC(.14,.95,.14,C.wd2,x,H-.3,d/2-.15,0,0,x<-2.5||x>-1.2&&x<-.5?-.75:.75,[1.1,.92,.76],.02);
   B.sub(0,H+.2,0,Math.PI/2,q=>gableZ(q,0,0,0,d,w,2.5,C.wd,[1,.84,.62],C.sl,[.85,.9,1],.45,{barge:C.wd2,wulst:.45,step:.42}));
   // Esse mit Glut, Rauchfang, Schornstein
   B.box(1.7,.95,1.4,C.br,-1.6,.2,-1.6,0,[.72,.82,.84],.03);B.box(1.3,.1,1,C.dk,-1.6,1.13,-1.55,0,.5);for(let i=0;i<9;i++)B.orb(.13,C.st,-1.95+(i%5)*.18,1.24,-1.7+(i>4?.25:0),1,.8,1,i%2?[1.5,.55,.12]:[1.6,.85,.2],7);B.cyl(.35,1.05,1.3,C.br,-1.6,1.9,-1.7,4,[.72,.82,.84]);B.box(.95,4.4,.95,C.br,-1.6,3.1,-1.7,0,[.74,.85,.87],.03);for(let i=0;i<13;i++)B.box(.97,.02,.97,C.sn,-1.6,3.3+i*.32,-1.7,0,[1,.92,.84]);B.box(1.2,.18,1.2,C.sn,-1.6,7.45,-1.7,0,.9,.03);X.fx.smoke.push({x:-1.6,y:7.9,z:-1.7,k:1});X.fx.lamps.push({x:-1.6,y:1.8,z:-.9});xPool(X,-1.8,d/2+.9,3,1);
   // Amboss, Hufeisen, Werkzeug
   B.cyl(.34,.38,.6,C.wd2,-2.2,.2,.9,12,[1.05,.92,.8]);B.box(.42,.16,.3,C.dk,-2.2,.8,.9,0,1.1,.03);B.box(.24,.16,.2,C.dk,-2.2,.94,.9,0,1.1,.02);B.box(.72,.2,.3,C.dk,-2.2,1.08,.9,0,1.35,.03);B.cone(.12,.42,C.dk,-1.84,1.18,.9,8,1.35,0,-1.57);B.boxC(.05,.05,.6,C.wd,-2.1,1.35,.95,.15,.6,0,1.2);B.boxC(.14,.14,.26,C.sn,-2.28,1.36,.7,.15,.6,0,1.05,.02);for(let i=0;i<4;i++)B.g(new THREE.TorusGeometry(.15,.035,6,12,4.4),C.sn,1.2+i*.65,3.05,d/2+.08,0,0,2.5,1,1.1,1,[.8,.82,.9]);
   for(let i=0;i<4;i++)B.boxC(.05,1.1,.05,C.wd,-3.2+i*.3,1.6,-d/2+.36,0,0,0,1.1);for(let i=0;i<4;i++)B.boxC(.24,.16,.08,C.sn,-3.2+i*.3,2.15,-d/2+.36,0,0,0,.95,.02);B.cyl(.42,.38,.75,C.wd,-3.4,.0,d/2+.6,12,[1.05,.9,.72]);B.cyl(.36,.36,.03,C.gl,-3.4,.7,d/2+.6,12,[.8,1,1.05]);B.g(new THREE.TorusGeometry(.55,.07,7,20),C.wd2,3.2,.58,d/2+.5,-.2,0,0,1,1,1,1.05);for(let i=0;i<4;i++)B.boxC(1.05,.06,.06,C.wd,3.2,.58,d/2+.5,-.2,0,i*.785,1);ausleger(B,3.3,3,d/2,b=>{b.g(new THREE.TorusGeometry(.24,.06,7,16,4.4),C.sn,0,0,0,0,0,2.5,1,1.1,1,[.85,.88,.95])});X.h=6}};
 function sackL(B,x,y,z,i){B.blob(.36,C.wh,x,y+.14,z,1.15,.55,.8,[.98,.9,.74],.1,i,1)}
 // ---- Konzeptfiguren und Szenen (nur mit ?konzept=…; Entwürfe, noch nicht im Spiel) ----
 // Tiere schauen nach +z; g = Größe
 function auge(b,x,y,z,r=.055){b.orb(r,C.dk,x,y,z,1,1.15,.7,.35,10);b.orb(r*.36,C.wh,x+r*.3,y+r*.45,z+r*.62,1,1,.6,1.25,6)}
 function vierbein(B,x,z,ry,g,o){B.sub(x,0,z,ry,b=>{const G=g,c=o.c,ct=o.t,h=o.bein*G,r=o.r*G,L=o.L*G,yb=h+r*.8;
  for(const sx of[-1,1])for(const sz of[-1,1]){b.cyl(o.bd*G,o.bd*.86*G,h+r*.4,o.bc??c,sx*r*.58,0,sz*(L*.5-r*.35),9,o.bt||ct);b.cyl(o.bd*1.06*G,o.bd*1.14*G,.1*G,o.hc??C.dk,sx*r*.58,0,sz*(L*.5-r*.35),9,o.ht||.55)}
  if(o.wolle){seed(o.sd||3);for(let i=0;i<30;i++){const a=i*2.4,v=-1+2*(i+.5)/30,q=Math.sqrt(1-v*v);b.blob(r*.46,c,Math.cos(a)*q*r*.78,yb+Math.sin(a)*q*r*.72+r*.1,v*L*.5,1,1,1,ct.map(k=>k*(.94+(i%4)*.03)),.16,i,1)}b.orb(r*.92,c,0,yb+r*.08,0,1,.95,L/(2*r)*.98,ct,14)}
  else{b.orb(r,c,0,yb,0,1,.98,L/(2*r)*1.12,ct,16);if(o.bauch)b.orb(r*.9,o.bauch[0],0,yb-r*.2,0,.96,.86,L/(2*r)*1.06,o.bauch[1],14)}
  const hz=L*.5+(o.hv||.12)*G,hy=yb+(o.hh||.5)*G,hr=o.hr*G;b.cylC(hr*(o.hals||.62),r*.66,Math.hypot(hy-yb,hz-L*.34)+hr*.3,o.wolle?c:c,0,(hy+yb)/2,(hz+L*.32)/2,Math.atan2(hz-L*.34,hy-yb),0,0,12,ct);
  const f=o.f||[c,ct];b.orb(hr,f[0],0,hy,hz,.95,1,1,f[1],14);const m=o.m||f;b.orb(hr*.66,m[0],0,hy-hr*.32,hz+hr*(o.sn||.72),.95,.8,1.05,m[1],12);for(const s of[-1,1]){b.orb(hr*.09,C.dk,s*hr*.24,hy-hr*.2,hz+hr*((o.sn||.72)+.62),1,1,.6,.5,6);auge(b,s*hr*.5,hy+hr*.2,hz+hr*.8,hr*.2);b.orb(hr*.17,C.rd,s*hr*.68,hy-hr*.18,hz+hr*.62,1,.7,.5,[1.15,.62,.6],8);
   const e=o.ohr||[.5,.26];b.sub(s*hr*.86,hy+hr*(e[2]??.35),hz-hr*.1,0,q=>q.g(new THREE.SphereGeometry(hr*e[0],10,8),f[0],s*hr*.26,0,0,0,0,s*(e[3]??-.35),1,e[1]*2,.45,f[1]))}
  if(o.schopf){for(let i=0;i<7;i++){const a=i*2.4,q=i?hr*.42:0;b.blob(hr*.42,o.schopf[0],Math.cos(a)*q,hy+hr*.86,hz-hr*.12+Math.sin(a)*q,1,.85,1,o.schopf[1],.15,i,1)}}
  if(o.horn)for(const s of[-1,1])for(let i=0;i<4;i++)b.cylC(hr*(.13-i*.024),hr*(.16-i*.024),hr*.34,C.sn,s*hr*(.34+i*.05),hy+hr*(.98+i*.22),hz-hr*(.1+i*i*.07),-.3-i*.22,0,-s*.12,7,[.86,.74,.56]);
  if(o.bart)b.cone(hr*.24,hr*.62,o.bart[0],0,hy-hr*1.28,hz+hr*.72,7,o.bart[1],Math.PI);
  if(o.maehne)for(let i=0;i<7;i++){const k=i/6;b.blob(hr*.36,o.maehne[0],(i%2-.5)*hr*.2,hy+hr*.95-(hy-yb-r*.5)*k,hz-hr*.45-(hz-L*.3)*k*.75,.8,1.05,1,o.maehne[1],.2,i,1)}
  if(o.schweif)for(let i=0;i<5;i++)b.orb(r*(.2+(i%3)*.05),o.schweif[0],0,yb+r*.5-i*r*.27,-L*.56-r*(.1+.05*i),.9,1.3,.8,o.schweif[1],8);else b.orb(r*.24,o.wolle?c:c,0,yb+r*.4,-L*.56,.8,1.2,1,ct,8);
  if(o.extra)o.extra(b,{G,yb,r,L,hz,hy,hr})})}
 const SCHAF={c:C.wh,t:[1.02,.98,.9],bein:.34,r:.44,L:1.15,bd:.075,bc:C.dk,bt:.85,hr:.26,hh:.34,hv:.06,wolle:1,f:[C.dk,[1,.92,.9]],m:[C.dk,[1.15,1.05,1]],ohr:[.52,.24,.1,-.2],schopf:[C.wh,[1.02,.98,.9]]},
  ZIEGE={c:C.wh,t:[1,.95,.86],bein:.46,r:.34,L:1.0,bd:.07,hr:.23,hh:.5,hv:.1,ohr:[.55,.22,.15,-.15],horn:1,bart:[C.wh,[.9,.84,.74]],m:[C.wh,[1,.86,.78]]},
  PFERD={c:C.wd,t:[.92,.62,.4],bein:.95,r:.62,L:2.0,bd:.15,hr:.36,hh:1.05,hv:.32,sn:.85,hals:.8,ohr:[.4,.24,.85,1.1],maehne:[C.st,[1.12,.95,.62]],schweif:[C.st,[1.12,.95,.62]],schopf:[C.st,[1.12,.95,.62]],m:[C.wh,[1,.9,.82]],
   extra:(b,q)=>{for(const sx of[-1,1])for(const sz of[-1,1])b.cone(.27*q.G,.42*q.G,C.wh,sx*q.r*.58,.02,sz*(q.L*.5-q.r*.35),10,[1.02,.97,.88])}},
  ALPAKA={c:C.wh,t:[1.02,.92,.76],bein:.52,r:.46,L:1.1,bd:.1,hr:.27,hh:.98,hv:.1,hals:.86,wolle:1,ohr:[.42,.24,.85,1.15],schopf:[C.wh,[1.04,.95,.8]],m:[C.wh,[1.05,1,.93]]};
 function ente(B,x,z,ry,g,o={}){B.sub(x,o.y||0,z,ry,b=>{const k=o.art||'erpel',F={erpel:[[C.wh,[.8,.78,.76]],[C.gn,[.75,1.15,.8]],[C.wd2,[1.05,.75,.6]]],ente:[[C.wd,[.92,.7,.5]],[C.wd,[.86,.64,.46]],[C.wd,[.95,.74,.54]]],kueken:[[C.st,[1.12,1,.42]],[C.st,[1.15,1.03,.46]],[C.st,[1.12,1,.42]]],gans:[[C.wh,1],[C.wh,1.03],[C.wh,1]]}[k],G=g,H=k==='gans'?.62:.34;
  b.orb(.34*G,F[0][0],0,.36*G,0,.86,.78,1.25,F[0][1],14);b.orb(.25*G,F[2][0],0,.38*G,.24*G,.95,.95,.8,F[2][1],12);b.cone(.16*G,.34*G,F[0][0],0,.42*G,-.5*G,8,F[0][1],-1.1);for(const s of[-1,1]){b.orb(.25*G,F[0][0],s*.25*G,.42*G,-.04*G,.35,.66,1.15,(Array.isArray(F[0][1])?F[0][1]:[1,1,1]).map(v=>v*.88),10);if(!o.schwimmt){b.cyl(.025*G,.025*G,.16*G,C.st,s*.11*G,0,.02*G,6,[1.2,.72,.25]);b.box(.13*G,.025*G,.18*G,C.st,s*.11*G,0,.07*G,0,[1.2,.72,.25],.01)}}
  b.cylC(.1*G,.14*G,H*G,k==='erpel'?F[1][0]:F[0][0],0,(.45+H*.5)*G,.3*G,.12,0,0,10,k==='erpel'?F[1][1]:F[0][1]);if(k==='erpel')b.cylC(.135*G,.14*G,.045*G,C.wh,0,.53*G,.3*G,.12,0,0,12,1.05);b.orb(.19*G,F[1][0],0,(.5+H)*G,.35*G,1,1,1,F[1][1],14);b.orb(.12*G,C.st,0,(.45+H)*G,.55*G,1,.42,1.15,k==='gans'||k==='kueken'?[1.25,.7,.22]:[1.12,.9,.3],10);for(const s of[-1,1])auge(b,s*.1*G,(.55+H)*G,.5*G,.036*G)})}
 function teichK(B,x,z,w,d){B.cyl(1,1,.05,C.so,0,-10,0,4,1);B.g(new THREE.CylinderGeometry(1.08,1.08,.1,28),C.so,x,.03,z,0,0,0,w,1,d,[1,.9,.8]);B.g(new THREE.CylinderGeometry(1,1,.1,28),SEA==='winter'?C.wh:C.wh,x,.055,z,0,0,0,w,1,d,SEA==='winter'?[.72,.86,.98]:[.16,.42,.62]);for(let i=0;i<17;i++){const a=i*.37;B.blob(.2+(i%4)*.05,C.sn,x+Math.cos(a)*w*1.07,.06,z+Math.sin(a)*d*1.07,1.1,.6,1,[.92,.9,.86],.2,i,1)}
  if(SEA!=='winter')for(let i=0;i<9;i++)B.g(new THREE.CylinderGeometry(.2,.2,.03,10),C.lf,x-w*.5+(i%3)*.33,.12,z-d*.35+(i/3|0)*.3,0,i,0,1,1,1,[.8,1.1,.7]);for(let i=0;i<14;i++){const a=2.3+i*.13,rx=x+Math.cos(a)*w*.96,rz=z-Math.abs(Math.sin(a))*d*.96;B.cylC(.018,.025,1.1+(i%3)*.22,SEA==='winter'||SEA==='herbst'?C.st:C.gn,rx,.6,rz,(i%3-1)*.06,0,(i%4-1.5)*.06,5,SEA==='winter'||SEA==='herbst'?[.9,.75,.5]:[.8,1.1,.7]);if(i%2)B.cylC(.05,.05,.24,C.wd2,rx,1.15+(i%3)*.2,rz,0,0,0,7,1)}}
 function huettchen(B,x,z,ry,w,d,h,o={}){B.sub(x,0,z,ry,b=>{b.box(w+.16,.14,d+.16,C.sn,0,0,0,0,.9,.03);b.box(w,h,d,o.p??C.wd,0,.14,0,0,o.t||[1,.82,.6],.03);b.sub(0,0,d/2,0,q=>planks(q,w-.04,h-.04,.05,o.p??C.wd,0,.16,.01,Math.max(4,w/.32|0),o.t||[1.06,.9,.68]));gableZ(b,0,h+.14,0,w,d,o.rise||w*.45,o.p??C.wd,o.t||[1,.82,.6],o.rf??C.rf,o.rt||[.76,.86,.86],.28,{step:.3,barge:C.wh});if(o.fn)o.fn(b,d/2)})}
 const loch=(b,z,r,y=0)=>{b.cylC(r,r,.09,C.wh,0,.14+y+r*1.15,z+.02,Math.PI/2,0,0,18,1);b.box(r*2,r*1.15+y*.02,.09,C.wh,0,.14+y,z+.02,0,1);b.cylC(r*.8,r*.8,.1,C.dk,0,.14+y+r*1.15,z+.03,Math.PI/2,0,0,18,.35);b.box(r*1.6,r*1.15,.1,C.dk,0,.15+y,z+.03,0,.35)};
 function beetK(B,x,z,w,d,fn){B.box(w,.2,d,C.so,x,0,z,0,[1,.9,.84],.05);B.box(w+.12,.24,.1,C.wd,x,0,z+d/2,0,.95,.02);B.box(w+.12,.24,.1,C.wd,x,0,z-d/2,0,.95,.02);for(const s of[-1,1])B.box(.1,.24,d,C.wd,x+s*w/2,0,z,0,.95,.02);B.sub(x,.2,z,0,b=>fn(b,w,d))}
 const blattK=(b,x,y,z,l,ry,nei,t)=>b.sub(x,y,z,ry,q=>q.g(new THREE.SphereGeometry(l,7,5),C.lf,0,l*.5,l*.7,-nei,0,0,.24,.07,1,t));
 const FELD={mais(b,w,d){for(let i=0;i<4;i++)for(let j=0;j<3;j++){const x=-w/2+.42+i*(w-.84)/3,z=-d/2+.45+j*(d-.9)/2;b.cyl(.035,.05,1.75,C.gn,x,0,z,7,[1,1.2,.7]);for(let q=0;q<6;q++)blattK(b,x,.3+q*.22,z,.5,q*2.4+i,.5,[.95+q*.02,1.2,.7]);for(const s of[0,2.6])b.sub(x,.95+s*.08,z,s+i,q=>{q.g(new THREE.SphereGeometry(.1,10,8),C.st,0,0,.12,.25,0,0,1,2.1,1,[1.15,.98,.3]);q.g(new THREE.SphereGeometry(.11,8,6),C.lf,0,-.1,.1,.25,0,0,1.05,1.2,1,[1,1.25,.75])});for(let q=0;q<4;q++)b.cylC(.012,.016,.34,C.st,x+(q-1.5)*.05,1.88,z,0,0,-(q-1.5)*.3,4,[1.1,.9,.5])}},
  kuerbis(b,w,d){for(let i=0;i<5;i++){const x=-w/2+.55+(i%3)*(w-1.1)/2+(i>2?.35:0),z=i>2?.45:-.45,r=.34+(i%3)*.06;for(let q=0;q<9;q++){const a=q*.698;b.orb(r*.55,C.st,x+Math.cos(a)*r*.52,r*.72,z+Math.sin(a)*r*.52,1,1.35,1,[1.22,.62+(q%2)*.05,.16],9)}b.cylC(.05,.07,.2,C.gn,x+.02,r*1.5,z,.2,0,.2,7,[.9,1,.6]);for(let q=0;q<4;q++)b.orb(.24,C.lf,x+Math.cos(q*1.6+i)*(r+.2),.16,z+Math.sin(q*1.6+i)*(r+.16),1.1,.18,1,[.8,1.05,.62],8)}for(let i=0;i<9;i++)b.cylC(.02,.02,.7,C.gn,-w/2+.3+i*.3,.05,(i%2-.5)*.25,0,.4,Math.PI/2,5,[.8,1.05,.6])},
  erdbeere(b,w,d){for(let i=0;i<4;i++)for(let j=0;j<3;j++){const x=-w/2+.42+i*(w-.84)/3,z=-d/2+.42+j*(d-.84)/2;for(let q=0;q<7;q++)b.orb(.17,C.lf,x+Math.cos(q*.9)*.2,.16+(q%2)*.07,z+Math.sin(q*.9)*.2,1,.45,1,[.8,1.15,.68],7);for(let q=0;q<4;q++){const a=q*1.57+i;b.sub(x+Math.cos(a)*.31,.13,z+Math.sin(a)*.31,0,k=>{k.g(new THREE.SphereGeometry(.09,10,8),C.rd,0,0,0,0,0,0,1,1.25,1,[1.3,.85,.8]);k.orb(.06,C.lf,0,.1,0,1.2,.4,1.2,[.9,1.3,.7],6)})}b.orb(.045,C.wh,x,.33,z,1.3,.5,1.3,1.1,6);b.orb(.02,C.st,x,.36,z,1,1,1,1.2,5)}},
  spargel(b,w,d){for(let j=0;j<3;j++){const z=-d/2+.45+j*(d-.9)/2;b.g(new THREE.CylinderGeometry(.3,.3,w-.3,12),C.so,0,.02,z,0,0,Math.PI/2,1,1,1,[1.08,.95,.85]);for(let i=0;i<8;i++){const x=-w/2+.4+i*(w-.8)/7,h=.16+((i*3+j)%4)*.07;b.cyl(.05,.055,h+.14,C.wh,x,.2,z,8,[1,.97,.82]);b.g(new THREE.SphereGeometry(.052,8,6),C.wh,x,.34+h,z,0,0,0,1,1.7,1,[.92,.86,.84])}}},
  tomate(b,w,d){for(let i=0;i<4;i++)for(let j=0;j<2;j++){const x=-w/2+.45+i*(w-.9)/3,z=(j-.5)*d*.48;b.cyl(.025,.025,1.45,C.wd,x+.06,0,z-.05,6,1.1);for(let q=0;q<8;q++)b.blob(.21,C.lf,x+Math.cos(q*2.4)*.16,.22+q*.15,z+Math.sin(q*2.4)*.16,1,.75,1,[.78,1.08,.66],.25,q+i,1);for(let q=0;q<7;q++)b.orb(.095,C.rd,x+Math.cos(q*2.4+1)*.29,.28+q*.14,z+Math.sin(q*2.4+1)*.29,1,.9,1,q>4?[1.05,1.1,.5]:[1.35,.85,.75],9)}},
  sonnenblume(b,w,d){for(let i=0;i<5;i++)for(let j=0;j<2;j++){const x=-w/2+.4+i*(w-.8)/4,z=(j-.5)*d*.5,h=1.2+((i+j)%3)*.22;b.cyl(.035,.045,h,C.gn,x,0,z,7,[.9,1.15,.65]);for(let q=0;q<4;q++)blattK(b,x,.25+q*.24,z,.36,q*2.2+i,.35,[.85,1.1,.65]);b.sub(x,h,z+.06,0,k=>{for(let q=0;q<12;q++){const a=q*.5236;k.g(new THREE.SphereGeometry(.12,7,5),C.st,Math.cos(a)*.24,Math.sin(a)*.24,.02,0,0,a,1.25,.55,.28,[1.2,.98,.22])}k.cylC(.17,.17,.08,C.wd2,0,0,.05,Math.PI/2,0,0,14,.9)})}}};
 const lichterK=(B,p,q,n,hang=.5)=>{for(let i=0;i<n;i++){const k=(i+.5)/n,y=p[1]+(q[1]-p[1])*k-Math.sin(k*Math.PI)*hang;B.orb(.075,C.gl,p[0]+(q[0]-p[0])*k,y,p[2]+(q[2]-p[2])*k,1,1.15,1,TI.cream,7);if(i){const k0=(i-.5)/n,y0=p[1]+(q[1]-p[1])*k0-Math.sin(k0*Math.PI)*hang,dx=(q[0]-p[0])/n,dy=y-y0,dz=(q[2]-p[2])/n,l=Math.hypot(dx,dy,dz);B.g(new THREE.CylinderGeometry(.012,.012,l,4),C.dk,p[0]+(q[0]-p[0])*(k+k0)/2,(y+y0)/2+.06,p[2]+(q[2]-p[2])*(k+k0)/2,0,Math.atan2(-dz,dx),0,1,1,1,.6);const G=B.list[B.list.length-1];G.dispose();B.list.pop();B.sub(p[0]+(q[0]-p[0])*(k+k0)/2,(y+y0)/2+.06,p[2]+(q[2]-p[2])*(k+k0)/2,Math.atan2(-dz,dx),b=>b.cylC(.012,.012,l,C.dk,0,0,0,0,0,Math.PI/2-Math.atan2(-dy,Math.hypot(dx,dz)),4,.6))}}};
 function budeK(B,x,z,ry,col,ct,ware){B.sub(x,0,z,ry,b=>{b.box(3,.9,.5,C.wd,0,0,.9,0,[1.02,.84,.6],.03);b.sub(0,0,1.16,0,q=>planks(q,2.95,.86,.04,C.wd,0,.02,0,9,[1.1,.94,.7]));b.box(3.2,.1,.75,C.wd,0,.9,.95,0,1.15,.03);for(const sx of[-1,1])for(const sz of[-1.05,1.05])b.box(.13,sz>0?2.35:2.75,.13,C.wd2,sx*1.48,0,sz,0,1.05,.02);b.box(3,1.9,.08,C.wd,0,.2,-1.08,0,[.92,.76,.55],.02);
   for(let i=0;i<8;i++){const p=i%2?[C.wh,1]:[col,ct];b.boxC(.42,.06,2.75,p[0],-1.47+i*.42,2.66,.05,.17,0,0,p[1],.01);b.sub(-1.47+i*.42,2.3,1.42,0,q=>{q.box(.42,.16,.05,p[0],0,.02,0,0,p[1]);q.cylC(.21,.21,.05,p[0],0,.03,0,Math.PI/2,0,0,14,p[1])})}ware(b)})}
 Object.assign(KONZ,{
  ententeich(X){const B=X.B;teichK(B,.4,1,3.1,1.75);ente(B,-.6,1.1,.9,.95,{art:'erpel',schwimmt:1,y:-.02});ente(B,.9,1.6,.4,.9,{art:'ente',schwimmt:1,y:-.02});for(let i=0;i<3;i++)ente(B,1.6+i*.42,1.35-i*.12,.5,.45,{art:'kueken',schwimmt:1,y:.02});ente(B,-3.3,2.5,.5,1.25,{art:'gans'});ente(B,-4.2,1.7,.2,1.2,{art:'gans'});
   huettchen(B,3,-2.2,-.25,1.9,1.6,1.15,{t:[1,.84,.62],fn:(b,z)=>{loch(b,z,.34,.28);b.boxC(.62,.07,1.3,C.wd,0,.22,z+.58,.36,0,0,1.1,.02);for(let i=0;i<5;i++)b.boxC(.6,.04,.05,C.wd2,0,.42-i*.085,z+.16+i*.22,.36,0,0,1)}});huettchen(B,-3.6,-1.8,.25,2.2,1.7,1.35,{p:C.wh,t:[.95,.93,.86],rf:C.gn,rt:[.85,1.05,.85],fn:(b,z)=>loch(b,z,.42)})},
  schafe(X){const B=X.B;penFence(B,10,7.6,1,{rails:[.78,.48,.18],rh:.2,h:.95,step:1.5,rt:[1,.88,.72]});huettchen(B,-2.3,-2.1,0,4,2.4,1.7,{rise:1.5,rf:C.st,rt:[.92,.74,.48],fn:(b,z)=>{b.box(1.7,1.5,.1,C.dk,0,.14,z+.04,0,.4);for(const s of[-1,1])b.box(.14,1.6,.14,C.wh,s*.9,.14,z+.06,0,1,.02);b.box(1.95,.14,.14,C.wh,0,1.65,z+.06,0,1,.02);b.box(1.5,.2,.9,C.st,0,.14,z+.3,0,[1,.85,.45],.06)}});vierbein(B,-.7,1,.35,1.15,SCHAF);vierbein(B,1.9,.2,-.5,1.2,SCHAF);vierbein(B,.75,1.9,.15,.68,SCHAF);vierbein(B,3,2,-.3,1.1,{...SCHAF,t:[.62,.5,.42],c:C.wh,schopf:[C.wh,[.62,.5,.42]]});for(let i=0;i<3;i++)B.cyl(.34,.26,.4,C.wd,2.4+i*.8,0,-2.5,12,[1.1,.95,.7]);for(let i=0;i<9;i++)B.blob(.24,C.wh,2.3+(i%3)*.8+(i%2)*.12,.48+(i>5?.12:0),-2.5+(i%2)*.1,1,.8,1,[1,.96,.88],.2,i,1)},
  ziegen(X){const B=X.B;penFence(B,10,7.6,1,{rails:[.78,.48,.18],rh:.2,h:.95,step:1.5,rt:[1,.88,.72]});for(const[x,z,r,h]of[[-1.9,-.9,1.5,1],[-.6,-.3,1,.55],[-2.9,.3,.9,.6]])B.blob(r,C.sn,x,h*.3,z,1.15,h/r*.8,1,[.95,.92,.88],.16,r*3,2);for(const[x,h]of[[2,.6],[3,1.05],[3.9,.45]])B.cyl(.5,.52,h,C.wd2,x,0,-1.7,12,[1.05,.9,.74]),B.cyl(.48,.48,.04,C.wd,x,h,-1.7,14,[1.2,1.05,.76]);B.boxC(1.5,.09,.42,C.wd,2.5,.86,-1.7,0,0,.42,1.1,.02);B.sub(-1.9,1.12,-.9,0,b=>vierbein(b,0,0,.4,1.1,ZIEGE));vierbein(B,1.2,1.3,-.4,1.1,{...ZIEGE,c:C.wd,t:[.95,.68,.46],m:[C.wh,[1,.92,.84]],bart:[C.wd2,1]});vierbein(B,2.7,2.1,-.7,.65,{...ZIEGE,horn:0,bart:0});B.sub(3,1.07,-1.7,0,b=>vierbein(b,0,0,-.3,.62,{...ZIEGE,horn:0,bart:0,c:C.dk,t:[1.1,1,.95]}))},
  pferd(X){const B=X.B;vierbein(B,-1.2,.6,1.05,1.05,PFERD);B.sub(-1.2,0,.6,1.05,b=>{b.g(new THREE.TorusGeometry(.52,.11,8,22),C.wd2,0,2.02,1.12,-.55,0,0,1,1.2,1,[.8,.6,.5]);for(const s of[-1,1]){b.boxC(.07,.09,4.6,C.wd,s*.78,1.28,-1.2,0,0,0,1.05,.02);b.boxC(.04,.07,2.1,C.dk,s*.68,1.62,.1,0,0,0,.7)}
    b.sub(0,0,-3.9,0,q=>{q.box(1.9,.16,2.8,C.wd,0,.95,0,0,1.08,.03);for(const s of[-1,1]){q.box(.1,.55,2.8,C.wd,s*.92,1.1,0,0,[1.05,.85,.6],.02);for(const z of[-.8,.85]){q.g(new THREE.TorusGeometry(.5,.07,8,22),C.dk,s*1.12,.55,z,0,Math.PI/2,0,1,1,1,.8);for(let i=0;i<4;i++)q.boxC(.05,.95,.06,C.wd,s*1.12,.55,z,i*.785,0,0,1.1);q.cylC(.1,.1,.16,C.dk,s*1.14,.55,z,0,0,Math.PI/2,10,.8)}}q.box(1.9,.55,.1,C.wd,0,1.1,1.38,0,[1.05,.85,.6],.02);q.box(1.9,.55,.1,C.wd,0,1.1,-1.38,0,[1.05,.85,.6],.02);for(let i=0;i<6;i++){const x=(i%2-.5)*.85,z=-.9+(i/2|0)*.88;q.box(.76,.42,.76,C.wd,x,1.12,z,0,[1.2,1,.7],.03);for(let k=0;k<6;k++)q.orb(.14,[C.rd,C.st,C.gn][i%3],x+(k%3-1)*.2,1.6,z+(k/3|0)*.26-.13,1,1,1,[[1.2,.8,.75],[1.2,.62,.18],[.8,1.2,.7]][i%3],8)}})})},
  alpaka(X){const B=X.B;penFence(B,8.6,7,1,{rails:[.78,.48,.18],rh:.2,h:.95,step:1.5,rt:[1,.88,.72]});vierbein(B,-1.4,.2,.4,1.15,ALPAKA);vierbein(B,1.2,-.6,-.35,1.15,{...ALPAKA,t:[.78,.56,.4],schopf:[C.wh,[.8,.58,.42]],m:[C.wh,[.95,.8,.66]]});vierbein(B,.3,1.7,.1,.72,{...ALPAKA,t:[.98,.8,.58],schopf:[C.wh,[1,.82,.6]]});for(const s of[-1.4,1.2])0},
  // HUNDEHÜTTE: 1 = verfallen (steht von Anfang an da), 2 = wird repariert, 3 = fertig, hier zieht der Hund ein
  huette1(X){const B=X.B,G=[.6,.64,.66];B.sub(0,0,0,0,b=>{b.box(2.1,.12,2.2,C.sn,0,0,0,0,[.8,.82,.76],.04);
    for(const s of[-1,1]){b.boxC(.07,1.15,2.0,C.wd,s*.95,.68,0,0,0,s*-.05,G,.02);for(let i=0;i<4;i++)b.boxC(.09,.03,2.02,C.wd2,s*.97,.3+i*.28,0,0,0,0,[.6,.54,.48],.005)}b.boxC(1.9,1.1,.07,C.wd,0,.68,-1,0,0,0,G,.02);
    /* Vorderwand mit Loch und fehlenden Brettern */for(const[x,h,k]of[[-.82,1.2,0],[-.6,.85,.06],[.62,1.25,0],[.84,1.0,-.05]])b.boxC(.2,h,.07,C.wd,x,.12+h/2,1,0,0,k,[.8,.72,.62],.02);b.boxC(.22,.05,.9,C.wd,.25,.17,1.55,0,.7,.03,[.8,.72,.62],.02);b.boxC(.2,.05,1.05,C.wd,-.75,.16,1.6,0,-.3,-.02,[.76,.68,.58],.02);b.boxC(1.7,.9,.03,C.dk,0,.62,-.9,0,0,0,.32);
    /* Giebel offen, Dach eingesackt */for(const s of[-1,1])for(let i=0;i<4;i++)b.boxC(1.25,.08,.09,C.wd2,s*.5,1.62-(s>0&&i>1?.22:0),-.95+i*.63,0,0,-s*(.72+(s>0&&i>1?.22:0)),[.8,.7,.6],.02);b.boxC(.09,.09,2.2,C.wd2,0,2.02,0,.09,0,0,[.8,.7,.6],.02);
    for(const[s,z,o,w]of[[-1,-.8,0,.5],[-1,-.28,.02,.5],[-1,.75,.05,.46],[1,-.8,.0,.5],[1,.2,-.3,.48]])b.boxC(1.4,.06,w,C.wd,s*.56,1.66+o,z,.03*s,0,-s*(.72+(o<-.1?.25:0)),z>0?[.68,.6,.52]:G,.02);
    b.blob(.32,C.lf,-.75,1.62,-.5,1.5,.5,1.2,[.75,.9,.5],.3,2,1);b.blob(.26,C.lf,.8,1.35,-.75,1.3,.5,1.1,[.75,.9,.5],.3,5,1);
    /* Kette, Napf, Schild */for(let i=0;i<9;i++)b.g(new THREE.TorusGeometry(.055,.016,5,9),C.dk,.75+i*.1,.03,1.25+Math.sin(i*.8)*.14,Math.PI/2,i%2,0,1,1,1,[1.3,.9,.65]);b.cylC(.27,.2,.13,C.sn,-1.45,.1,1.35,.55,0,.25,14,[.95,.93,.9]);b.boxC(.72,.24,.05,C.wd,-.25,1.28,1.08,0,0,-.5,[.95,.85,.7],.02)});
   hohesGras(B,-1.3,-.2,.7,16,3);hohesGras(B,1.4,.2,.6,14,7);hohesGras(B,.1,1.9,.7,10,9);distel(B,1.55,-.7,.9);distel(B,-1.7,.7,.75)},
  huette2(X){const B=X.B,N=[1.35,1.12,.82];B.box(2.1,.14,2.2,C.sn,0,0,0,0,.95,.03);for(const s of[-1,1])B.boxC(.07,1.15,2.0,C.wd,s*.95,.72,0,0,0,0,N,.02);B.boxC(1.9,1.15,.07,C.wd,0,.72,-1,0,0,0,N,.02);for(const x of[-.82,-.6,.6,.82])B.boxC(.2,1.15,.07,C.wd,x,.72,1,0,0,0,x<-.7?[.8,.72,.62]:N,.02);B.boxC(1.9,.14,.08,C.wd,0,1.24,1.0,0,0,0,N,.02);
   for(let i=0;i<4;i++)for(const s of[-1,1])B.boxC(1.35,.09,.09,C.wd2,s*.5,1.72,-.95+i*.63,0,0,-s*.75,N,.02);B.boxC(.1,.1,2.2,C.wd2,0,2.16,0,0,0,0,N,.02);for(let i=0;i<4;i++)B.boxC(.3,.045,2.3,C.wd,-1.0+i*.21,1.36+i*.2,0,0,0,.75,[1.2,.98,.72],.01);
   /* kleines Gerüst: vier Rundhölzer mit Seil, ein Laufbrett, Leiter */for(const z of[-1.15,1.15]){B.cylC(.06,.07,2.35,C.wd2,1.62,1.17,z,0,0,0,8,[1.15,.98,.8]);B.cylC(.06,.07,2.35,C.wd2,2.35,1.17,z,0,0,0,8,[1.15,.98,.8]);B.cylC(.045,.045,.95,C.wd2,1.98,1.05,z,0,0,Math.PI/2,7,[1.15,.98,.8]);for(const x of[1.62,2.35])B.g(new THREE.TorusGeometry(.085,.022,5,10),C.st,x,1.05,z,Math.PI/2,0,0,1,1,1.6,[.95,.82,.55])}for(let i=0;i<3;i++)B.boxC(.22,.05,2.7,C.wd,1.74+i*.24,1.13,0,0,.01*(i-1),0,[1.2,1,.76],.012);
   for(const s of[-.17,.17])B.boxC(.05,1.55,.05,C.wd,2.62,.72,.35+s,0,0,.3,[1.2,1,.76],.01);for(let i=0;i<5;i++)B.boxC(.04,.04,.38,C.wd2,2.82-i*.075,.2+i*.25,.35,0,0,.3,1,.01);
   /* Sägebock, Bretter, Farbtopf */B.sub(-2.1,0,.7,.5,b=>{for(const z of[-.42,.42])for(const s of[-1,1])b.boxC(.07,.85,.07,C.wd2,s*.18,.36,z,0,0,s*.5,1.1,.01);b.boxC(.12,.1,1.1,C.wd2,0,.62,0,0,0,0,1.1,.02);b.boxC(1.5,.05,.24,C.wd,.1,.71,.15,0,.12,0,N,.01)});for(let i=0;i<4;i++)B.boxC(.24,.06,1.5,C.wd,-2.2+(i%2)*.27,.05+(i>>1)*.07,-.95,0,i*.05,0,N,.01);B.cyl(.16,.14,.24,C.rd,1.15,0,1.65,12,1.05);B.cyl(.14,.14,.02,C.rd,1.15,.24,1.65,12,[1.3,.9,.9]);B.boxC(.04,.4,.05,C.wd,1.23,.38,1.62,.2,0,-.45,1.2,.01)},
  huette3(X){const B=X.B,R=[1.12,.96,.92];B.box(2.2,.14,2.3,C.sn,0,0,0,0,.95,.03);B.box(1.9,1.15,2,C.wd,0,.14,0,0,[1.02,.8,.56],.03);B.sub(0,0,1,0,q=>planks(q,1.88,1.12,.05,C.wd,0,.16,.01,6,[1.08,.88,.64]));gableZ(B,0,1.29,0,1.9,2,.98,C.wd,[1.04,.82,.58],C.rf,R,.3,{step:.26,barge:C.wh});for(const s of[-1,1])B.box(.1,1.15,.1,C.wh,s*.93,.14,1.02,0,[1,.97,.9],.02);
   /* Eingang mit rundem Bogen */B.cylC(.44,.44,.07,C.wh,0,.72,1.05,Math.PI/2,0,0,26,[1,.97,.9]);B.boxC(.88,.6,.07,C.wh,0,.44,1.05,0,0,0,[1,.97,.9],.01);B.cylC(.35,.35,.05,C.dk,0,.72,1.075,Math.PI/2,0,0,24,.4);B.boxC(.7,.58,.05,C.dk,0,.44,1.075,0,0,0,.4,.01);B.boxC(1,.09,.5,C.rd,0,.17,1.2,0,0,0,[1.05,.85,.82],.04);
   /* Pfote im Giebel, Namensschild */B.cylC(.25,.25,.05,C.wh,0,1.72,1.06,Math.PI/2,0,0,20,[1,.97,.9]);B.orb(.1,C.wd2,0,1.67,1.09,1.2,.95,.35,[.9,.62,.42],10);for(const[x,y]of[[-.13,.1],[-.05,.16],[.05,.16],[.13,.1]])B.orb(.042,C.wd2,x,1.69+y*.85,1.09,.9,1.15,.5,[.9,.62,.42],7);
   for(const x of[-.3,.3])B.cylC(.012,.012,.14,C.dk,x,1.29,1.16,0,0,0,5,.8);B.boxC(.86,.2,.06,C.wd,0,1.14+.02,1.17,0,0,0,[1.3,1.08,.78],.02);
   /* Napf, Knochen, Laterne, Blumen */B.cyl(.3,.24,.17,C.rd,-1.45,0,1.35,18,1.05);B.cyl(.25,.25,.02,C.wd2,-1.45,.16,1.35,14,[.95,.72,.5]);B.cyl(.27,.22,.15,C.wh,-1.5,0,.62,18,[.75,.9,1.15]);B.cyl(.22,.22,.02,C.gl,-1.5,.145,.62,14,1);B.sub(1.3,.07,1.65,.5,b=>{b.cylC(.045,.045,.36,C.wh,0,0,0,0,0,Math.PI/2,8,[1,.97,.88]);for(const s of[-1,1])for(const u of[-1,1])b.orb(.07,C.wh,s*.2,0,u*.055,1,1,1,[1,.97,.88],8)});B.orb(.14,C.rd,.95,.14,2.0,1,1,1,1.05,12);
   B.box(.34,.3,1.1,C.wd,1.22,0,-.1,0,[1.15,.92,.66],.03);const w=SEA==='winter';for(let i=0;i<6;i++)B.orb(.13,w?C.lf:i%2?C.rd:C.wh,1.22+(i%2?.05:-.05),.4+(i%3)*.05,-.52+i*.17,1,.95,1,w?[.6,.85,.55]:i%2?[1.1,.75,.85]:[1,.97,.9],8);for(let i=0;i<5;i++)B.orb(.15,C.lf,1.22,.33,-.48+i*.2,1,.7,1,[.75,1,.6],7)},
  haustiere(X){const B=X.B;// Hundehütte, Katzenhaus, Kaninchenstall
   huettchen(B,-3.9,-.2,.2,1.7,1.9,1.05,{t:[1.02,.8,.56],rise:.85,fn:(b,z)=>{loch(b,z,.4);b.box(.9,.24,.05,C.wh,0,1.22,z+.06,0,[1,.95,.84],.02);for(let i=0;i<4;i++)b.box(.1,.03,.02,C.dk,-.27+i*.18,1.33,z+.09,0,.6)}});B.cyl(.3,.24,.16,C.rd,-2.5,0,1.5,14,1.05);B.cyl(.24,.24,.02,C.wd2,-2.5,.15,1.5,12,.8);B.sub(-4.7,0,1.7,.5,b=>vierbein(b,0,0,0,.66,{c:C.wd,t:[.9,.6,.38],bein:.16,r:.3,L:1.35,bd:.08,hc:C.wd,ht:[.98,.72,.5],hr:.3,hh:.36,hv:.12,ohr:[.62,.36,-.05,-1.25],m:[C.wd,[1.08,.82,.56]]}));
   B.box(1.5,.12,1.1,C.wd,0,0,-.2,0,1,.03);for(const[x,h]of[[-.45,1.1],[.45,1.75]]){B.cyl(.13,.13,h,C.st,x,.12,-.2,10,[.98,.84,.6]);for(let i=0;i<h/.09;i++)B.cyl(.145,.145,.035,C.st,x,.14+i*.09,-.2,10,[1.05,.9,.62])}B.cyl(.42,.42,.09,C.rd,-.45,1.2,-.2,16,[1,.75,.7]);B.box(.95,.75,.85,C.rd,.45,1.8,-.2,0,[1,.75,.7],.06);B.cylC(.25,.25,.06,C.dk,.45,2.2,.23,Math.PI/2,0,0,18,.35);B.box(1.05,.08,.95,C.wh,.45,2.55,-.2,0,1,.03);const kat=(x,y,z,ry,g,t,m)=>B.sub(x,y,z,ry,b=>{b.orb(.3*g,C.wh,0,.28*g,0,.9,1,1.05,t,12);b.orb(.2*g,C.wh,0,.27*g,.16*g,.8,1,.7,m,10);b.orb(.26*g,C.wh,0,.68*g,.1*g,1.05,.92,.95,t,14);b.orb(.12*g,C.wh,0,.6*g,.32*g,1.1,.72,.7,m,8);b.orb(.03*g,C.rd,0,.65*g,.41*g,1.2,.8,.7,[1.1,.7,.7],6);for(const s of[-1,1]){b.cone(.1*g,.2*g,C.wh,s*.16*g,.84*g,.08*g,4,t);auge(b,s*.11*g,.73*g,.31*g,.05*g);b.cyl(.075*g,.09*g,.2*g,C.wh,s*.13*g,0,.2*g,8,m)}for(let i=0;i<5;i++)b.orb(.07*g,C.wh,.26*g+.05*g*i,.1*g+i*i*.032*g,-.2*g,1,1,1,i>3?m:t,7)});kat(-.45,1.29,-.15,.2,.95,[1.08,.62,.3],[1.05,.98,.88]);kat(1.55,0,.9,-.4,1.05,[.36,.35,.38],[1,.97,.92]);
   B.sub(4.1,0,-.2,-.2,b=>{for(const sx of[-1,1])for(const sz of[-.4,.4])b.box(.12,.7,.12,C.wd2,sx*1.1,0,sz,0,1,.02);b.box(2.5,1,1,C.wd,0,.62,0,0,[1.05,.86,.62],.03);b.box(1.35,.78,.06,C.dk,-.42,.73,.5,0,.55);for(let i=0;i<8;i++)b.box(.025,.78,.03,C.wh,-1.02+i*.17,.73,.55);for(let i=0;i<4;i++)b.box(1.35,.025,.03,C.wh,-.42,.8+i*.2,.55);b.box(.62,.76,.07,C.wd,.72,.74,.5,0,1.2,.02);b.box(.08,.16,.1,C.dk,.5,1.05,.54);b.boxC(2.8,.1,1.5,C.gn,0,1.74,.05,.14,0,0,[.9,1.1,.9],.03)});const has=(x,z,ry,g,t)=>B.sub(x,0,z,ry,b=>{b.orb(.28*g,C.wh,0,.27*g,0,.92,.95,1.2,t,12);b.orb(.2*g,C.wh,0,.5*g,.26*g,1,.95,1,t,12);b.orb(.09*g,C.wh,0,.44*g,.43*g,1.1,.8,.7,[1,.97,.92],8);b.orb(.025*g,C.rd,0,.48*g,.5*g,1.2,.8,.7,[1.1,.7,.7],6);b.orb(.12*g,C.wh,0,.3*g,-.34*g,1,1,1,1.05,8);for(const s of[-1,1]){b.g(new THREE.SphereGeometry(.09*g,8,8),C.wh,s*.1*g,.82*g,.2*g,-.15,0,-s*.18,.75,2.6,.5,t);b.g(new THREE.SphereGeometry(.05*g,7,7),C.rd,s*.1*g,.82*g,.235*g,-.15,0,-s*.18,.75,3.2,.4,[1.1,.72,.7]);auge(b,s*.11*g,.55*g,.43*g,.042*g);b.orb(.09*g,C.wh,s*.14*g,.06*g,.2*g,.9,.6,1.4,t,7)}});has(3.3,1.6,.2,1.05,[.95,.82,.66]);has(4.7,1.4,-.3,1,[1,.98,.95])},
  wildgaeste(X){const B=X.B;// Storchennest und Igelhaus
   B.cyl(.13,.18,5.2,C.wd2,-2.4,0,-1,10,[1.05,.92,.78]);for(let i=0;i<4;i++)B.boxC(.1,.1,1.4,C.wd2,-2.4,4.95,-1,0,i*.785,0,1);B.cyl(1.05,.8,.4,C.wd2,-2.4,5.05,-1,14,[.95,.8,.6]);seed(4);for(let i=0;i<46;i++){const a=i*.42;B.cylC(.025,.03,1.1,i%2?C.wd2:C.wd,-2.4+Math.cos(a)*.92,5.12+(i%5)*.09,-1+Math.sin(a)*.92,(rnd()-.5)*.35,-a+(rnd()-.5)*.9,Math.PI/2+(rnd()-.5)*.35,5,[1,.86,.66])}
   if(SEA==='fruehling'||SEA==='sommer'){const st=(x,y,z,ry,g,kl)=>B.sub(x,y,z,ry,b=>{for(const s of[-1,1])b.cyl(.025*g,.025*g,.62*g,C.rd,s*.1*g,0,0,6,[1.3,.95,.8]);b.orb(.3*g,C.wh,0,.85*g,-.05*g,.85,.85,1.4,1.02,14);for(const s of[-1,1])b.orb(.24*g,C.dk,s*.2*g,.85*g,-.26*g,.35,.62,1.35,.7,10);b.cylC(.07*g,.12*g,.55*g,C.wh,0,1.2*g,.28*g,.25,0,0,10,1.02);b.orb(.15*g,C.wh,0,1.5*g,.36*g,1,1,1.05,1.04,12);b.cylC(.012*g,.055*g,.62*g,C.rd,0,1.45*g,.74*g,Math.PI/2+.12,0,0,8,kl?[.7,.6,.6]:[1.35,.9,.75]);for(const s of[-1,1])auge(b,s*.09*g,1.54*g,.46*g,.03*g)});st(-2.6,5.4,-1.1,.45,1.15);st(-2,5.1,-.6,.2,.6,1)}
   B.sub(2.2,0,0,-.2,b=>{b.blob(1.25,C.lf,0,.25,-.2,1.25,.72,1,[.7,.92,.6],.12,3,2);loch(b,1.05,.36,-.1);b.box(.9,.24,.06,C.wd,0,1.02,1.1,0,1.15,.02);for(let i=0;i<16;i++)b.orb(.14,C.lf,-1.5+(i%8)*.42,.05,1.2+(i%3)*.2,1.2,.25,.9,i%2?[1.45,.75,.3]:[1.3,.95,.4],7)});const ig=(x,z,ry,g)=>B.sub(x,0,z,ry,b=>{b.orb(.34*g,C.wd2,0,.3*g,-.06*g,1,.9,1.15,[.95,.8,.7],12);for(let i=0;i<60;i++){const v=i/60,a=i*2.4,y=v,q=Math.sqrt(1-y*y);b.sub(0,0,0,0,k=>k.g(new THREE.ConeGeometry(.035*g,.19*g,4),C.wd2,Math.cos(a)*q*.36*g,.3*g+y*.33*g,-.1*g+Math.sin(a)*q*.4*g,Math.sin(a)*q*1.3,0,-Math.cos(a)*q*1.3,1,1,1,i%3?[.8,.62,.5]:[1.25,1.05,.8]))}b.orb(.2*g,C.wd,0,.25*g,.3*g,.95,.85,1.05,[1.18,.98,.74],12);b.orb(.055*g,C.dk,0,.24*g,.53*g,1,.9,1,.45,8);for(const s of[-1,1]){auge(b,s*.09*g,.32*g,.45*g,.038*g);b.orb(.055*g,C.wd,s*.15*g,.4*g,.27*g,1,1,.5,[1.1,.85,.6],7);b.orb(.07*g,C.wd,s*.15*g,.04*g,.22*g,1,.6,1.3,[1.1,.85,.6],7)}});ig(.4,1.9,.3,1.35);ig(1.4,2.5,-.3,.85);ig(3.9,1.9,-.6,1.2)},
  beete(X){const B=X.B,n=['spargel','erdbeere','mais','tomate','kuerbis','sonnenblume'];n.forEach((k,i)=>beetK(B,-3.9+(i%3)*3.9,-2.1+(i/3|0)*3.9,3.1,2.5,(b,w,d)=>FELD[k](b,w,d)))},
  wege(X){const B=X.B,w=1.7,L=6.5;const br=[['sand'],['kies'],['platten'],['pflaster'],['klinker'],['holz']];br.forEach(([k],i)=>B.sub(-6+i*2.4,0,0,0,b=>{seed(i*7+3);
   if(k==='sand'){for(let q=0;q<9;q++)b.g(new THREE.CylinderGeometry(1,1,.05,18),C.sn,(q%2-.5)*.1,.015+q*.0012,-L/2+.6+q*.66,0,q,0,w/2*.96,1,.72,[1.12,.92,.62])}
   else if(k==='kies'){b.box(w,.05,L,C.sn,0,0,0,0,[.95,.9,.82],.02);for(let q=0;q<230;q++)b.blob(.07+rnd()*.05,C.sn,(rnd()-.5)*(w-.15),.06,(rnd()-.5)*(L-.15),1,.6,1,[.8+rnd()*.35,.78+rnd()*.3,.74+rnd()*.26],.2,q,0);for(const s of[-1,1])b.box(.09,.12,L,C.wd2,s*w/2,0,0,0,1,.02)}
   else if(k==='platten'){for(let q=0;q<7;q++)b.g(new THREE.CylinderGeometry(1,1.04,.1,9),C.sn,(q%2-.5)*.42,.04,-L/2+.5+q*.92,0,q*1.3,0,.52+(q%3)*.05,1,.4,[1,.96,.88])}
   else if(k==='pflaster'){b.box(w,.05,L,C.so,0,0,0,0,[1.1,1,.9]);const n=6,m=21;for(let r=0;r<m;r++)for(let q=0;q<n;q++){const f=.8+rnd()*.32;b.boxC(w/n-.035,.1,L/m-.035,C.sn,-w/2+(q+.5)*w/n,.06,-L/2+(r+.5)*L/m,0,(rnd()-.5)*.1,0,[f,f*.97,f*.92],.03)}}
   else if(k==='klinker'){b.box(w,.05,L,C.so,0,0,0,0,.9);for(let r=0;r<27;r++)for(let q=0;q<4;q++){const o=r%2?.5:0,x=-w/2+(q+.5+o*.98)*w/4;if(x>w/2-.08)continue;const f=.8+rnd()*.35;b.box(w/4-.03,.09,L/27-.03,C.br,x,.02,-L/2+(r+.5)*L/27,0,[f*.95,f*.95,f*.92],.02)}for(const s of[-1,1])b.box(.12,.13,L,C.sn,s*(w/2+.05),0,0,0,.95,.02)}
   else{for(const s of[-1,1])b.box(.14,.14,L,C.wd2,s*w*.36,0,0,0,.9);for(let r=0;r<20;r++)b.boxC(w,.08,L/20-.05,C.wd,0,.18,-L/2+(r+.5)*L/20,0,(rnd()-.5)*.03,0,[.95+rnd()*.2,.82+rnd()*.14,.6+rnd()*.1],.02)}}))},
  maifest(X){const B=X.B;B.cyl(.12,.2,8,C.wh,0,0,0,12,1);for(let i=0;i<26;i++){const a=i*.62;B.boxC(.2,.09,.06,C.rd,Math.sin(a)*.17,.3+i*.29,Math.cos(a)*.17,0,a,.5,1.05)}for(const[y,r]of[[6.2,1.3],[7.2,.85]]){B.g(new THREE.TorusGeometry(r,.13,8,30),C.lf,0,y,0,Math.PI/2,0,0,1,1,1,[.8,1.1,.7]);for(let i=0;i<12;i++){const a=i*.5236,f=[[C.rd,1.1],[C.wh,1.05],[C.st,1.1],[C.wh,[.45,.55,1]]][i%4];B.orb(.12,f[0],Math.cos(a)*r,y+.12,Math.sin(a)*r,1,1,1,f[1],8);if(i%2)B.box(.13,1.5,.02,f[0],Math.cos(a)*r,y-1.6,Math.sin(a)*r,-a+Math.PI/2,f[1])}for(let i=0;i<4;i++)B.cylC(.02,.02,r*2,C.dk,0,y,0,0,i*.785,Math.PI/2,4,.7)}for(let i=0;i<5;i++)B.blob(.35,C.lf,Math.cos(i*1.26)*.12,8.1+(i%2)*.2,Math.sin(i*1.26)*.12,1,1,1,[.85,1.15,.7],.25,i,1);
   B.cyl(1.2,1.3,.35,C.sn,0,0,0,16,.95);B.box(7.5,.16,3.6,C.wd,0,0,3.4,0,1.08,.03);for(let i=0;i<16;i++)B.box(.03,.02,3.6,C.wd2,-3.6+i*.48,.155,3.4,0,.9);biertisch(B,-5,1.6,C.rd,1,.3);biertisch(B,5,1.6,C.gn,1,.8);for(const s of[-1,1]){B.cyl(.07,.09,3.2,C.wd2,s*4,0,5.3,8,1);lichterK(B,[0,5.9,0],[s*4,3.2,5.3],14,.8)}lichterK(B,[-4,3.2,5.3],[4,3.2,5.3],18,.7)},
  weihnachtsmarkt(X){const B=X.B;for(let i=0;i<6;i++)B.cone(1.75-i*.27,1.35,C.lf,0,.7+i*.72,-1.6,12,[.5,.74,.58]);B.cyl(.22,.28,.8,C.wd2,0,0,-1.6,10,1);for(let i=0;i<44;i++){const k=i/44,a=i*2.4,r=(1.62-k*1.42),y=1+k*4.1;B.orb(i%3?.075:.13,i%3?C.gl:i%2?C.rd:C.st,Math.cos(a)*r,y,-1.6+Math.sin(a)*r,1,1,1,i%3?TI.cream:1.15,8)}B.sub(0,5.75,-1.6,0,b=>{for(let i=0;i<5;i++)b.boxC(.12,.5,.08,C.gl,Math.sin(i*1.2566)*.14,Math.cos(i*1.2566)*.14,0,0,0,-i*1.2566,TI.cream)});
   budeK(B,-3.9,.4,.35,C.rd,1,b=>{for(let i=0;i<7;i++){b.cyl(.09,.075,.18,C.rd,-1.2+i*.4,1,1,10,1.1);b.g(new THREE.TorusGeometry(.055,.016,5,10),C.rd,-1.09+i*.4,1.1,1,0,0,0,1,1,1,1.1)}for(let i=0;i<5;i++){b.sub(-1.1+i*.55,2.05,1.1,0,q=>{q.g(new THREE.SphereGeometry(.15,10,8),C.wd,0,0,0,0,0,0,1,1,.35,[.98,.66,.4]);q.orb(.03,C.wh,0,.02,.06,1,1,.5,1.1,5)})}});budeK(B,3.9,.4,-.35,C.gn,1,b=>{for(let i=0;i<8;i++){b.orb(.13,i%2?C.st:C.rd,-1.2+i*.34,1.13,1,1,1,1,i%2?1.1:1.05,10);b.cyl(.04,.04,.05,C.st,-1.2+i*.34,1.24,1,6,1.2)}for(let i=0;i<4;i++)b.g(new THREE.TorusGeometry(.17,.055,7,16),C.lf,-1+i*.66,2,1.1,0,0,0,1,1,1,[.6,.9,.65])});lichterK(B,[-3.9,2.9,1.6],[0,4.3,-1.1],15,.6);lichterK(B,[0,4.3,-1.1],[3.9,2.9,1.6],15,.6);
   B.cyl(.55,.45,.35,C.dk,0,.35,2,12,.7);for(let i=0;i<3;i++)B.cylC(.04,.04,.5,C.dk,Math.cos(i*2.1)*.36,.2,2+Math.sin(i*2.1)*.36,0,0,0,6,.7);for(let i=0;i<6;i++)B.cone(.13,.5,C.gl,Math.cos(i*1.05)*.2,.62,2+Math.sin(i*1.05)*.2,6,[1.1,.62,.25])},
  erntefest(X){const B=X.B;// Erntekrone, Festwagen-Tisch, Strohballen
   for(const s of[-1,1])B.box(.2,3.6,.2,C.wd2,s*1.6,0,-.5,0,1.05,.03);B.box(3.7,.22,.22,C.wd2,0,3.6,-.5,0,1.05,.03);B.sub(0,1.95,-.5,0,b=>{b.g(new THREE.TorusGeometry(.8,.16,8,26),C.st,0,0,0,Math.PI/2,0,0,1,1,1,[1.05,.85,.42]);for(let i=0;i<4;i++)b.g(new THREE.TorusGeometry(.8,.11,8,18,Math.PI),C.st,0,0,0,0,i*.785,0,1,1.35,1,[1.1,.9,.46]);for(let i=0;i<10;i++){const a=i*.628;b.orb(.11,[C.rd,C.wh,C.st][i%3],Math.cos(a)*.86,.06,Math.sin(a)*.86,1,1,1,[1.1,[.45,.55,1],[1.25,.62,.18]][i%3],8);b.box(.09,.7,.02,[C.rd,C.st][i%2],Math.cos(a)*.8,-.85,Math.sin(a)*.8,-a+1.57,1.05)}b.cylC(.03,.03,.7,C.dk,0,1.35,0,0,0,0,5,.7)});
   B.box(5.2,.12,1.2,C.wd,0,.85,2,0,1.15,.03);for(const s of[-1,1])B.box(.14,.85,1,C.wd2,s*2.2,0,2,0,1,.02);B.box(1.1,.02,1.35,C.rd,0,.97,2,0,1);const W=[[C.st,[1.22,.62,.16],.3],[C.wd,[1.15,.8,.48],.2],[C.rd,[1.25,.8,.72],.14],[C.gn,[.85,1.15,.75],.22]];for(let i=0;i<14;i++){const q=W[i%4];B.orb(q[2],q[0],-2.3+i*.35,1+q[2]*.8,2+(i%3-1)*.3,1.05,.88,1,q[1],11)}for(const[x,z,y]of[[-3.7,-.6,0],[-4.7,.6,0],[-4.1,0,1],[3.8,-.6,0],[4.7,.5,0]]){B.cylC(.62,.62,1.05,C.st,x,.62+y*1.05,z,Math.PI/2,.3,0,18,[1.02,.84,.42]);B.cylC(.45,.45,1.07,C.st,x,.62+y*1.05,z,Math.PI/2,.3,0,14,[1.15,.96,.52])}},
  hochzeit(X){const B=X.B;// Rosenbogen, Stuhlreihen, Teppich
   for(const s of[-1,1])for(const z of[-1.6,-1])B.box(.1,2.5,.1,C.wh,s*1.15,0,z,0,1,.02);for(const z of[-1.6,-1])B.g(new THREE.TorusGeometry(1.15,.06,7,20,Math.PI),C.wh,0,2.5,z,0,0,0,1,1,1,1);seed(5);for(let i=0;i<70;i++){const a=-.9+i/69*(Math.PI+1.8),up=a>0&&a<Math.PI,x=up?Math.cos(a)*1.16:(a<=0?1.16:-1.16),y=up?2.5+Math.sin(a)*1.16:2.5-(a<=0?-a:a-Math.PI)*2.4,z=-1.3+(rnd()-.5)*.6;if(i%2)B.blob(.2,C.lf,x,y,z,1,1,1,[.8,1.1,.72],.25,i,1);else B.orb(.13,i%3?C.rd:C.wh,x,y,z+.12,1,.9,1,i%3?[1.3,.62,.66]:1.06,9)}
   B.box(1.3,.03,6.4,C.wh,0,0,2,0,[1,.92,.9]);for(let i=0;i<30;i++)B.orb(.07,C.rd,(rnd()-.5)*1.1,.045,-.8+rnd()*5.6,1.2,.15,1,[1.35,.72,.74],6);for(const s of[-1,1])for(let r=0;r<3;r++)for(let c=0;c<2;c++)B.sub(s*(1.5+c*.95),0,1+r*1.35,Math.PI,b=>{b.box(.56,.06,.5,C.wh,0,.48,0,0,1,.02);for(const u of[-1,1])for(const v of[-1,1])b.box(.06,v<0?1.15:.48,.06,C.wh,u*.24,0,v*.21);for(let k=0;k<2;k++)b.box(.5,.1,.05,C.wh,0,.72+k*.24,-.21,0,1,.01);if(!c)b.orb(.12,C.rd,-s*-.3,.92,-.24,1,1,.7,[1.3,.65,.68],8)});for(const s of[-1,1]){B.cyl(.3,.24,.5,C.wh,s*2,0,-1.3,14,1);for(let i=0;i<7;i++)B.orb(.17,i%2?C.rd:C.wh,s*2+Math.cos(i*2.4)*.2,.62+(i%3)*.1,-1.3+Math.sin(i*2.4)*.2,1,1,1,i%2?[1.3,.62,.66]:1.05,9);B.cyl(.07,.09,3,C.wd2,s*4,0,5,8,1);B.cyl(.07,.09,3,C.wd2,s*4,0,-2,8,1);lichterK(B,[s*4,3,-2],[s*4,3,5],18,.6)}lichterK(B,[-4,3,5],[4,3,5],20,.7)},
  wochenmarkt(X){const B=X.B;budeK(B,-4,0,.2,C.rd,1,b=>{for(let i=0;i<4;i++){b.box(.68,.16,.6,C.wd,-1.1+i*.74,1,.95,0,1.2,.02);for(let k=0;k<8;k++)b.orb(.11,[C.rd,C.st,C.gn,C.wd][i],-1.32+i*.74+(k%4)*.15,1.2,.82+(k/4|0)*.22,1,1,1,[[1.25,.8,.72],[1.25,.62,.18],[.85,1.2,.75],[1.1,.8,.5]][i],8)}});budeK(B,0,-.7,0,C.st,1,b=>{for(let i=0;i<3;i++){b.cylC(.3,.3,.18,C.st,-1+i*.95,1.1,.95,0,0,0,18,[1.15,.98,.5]);if(i<2)b.cylC(.22,.22,.16,C.st,-1+i*.95,1.27,.95,0,0,0,16,[1.18,1.02,.6])}for(let i=0;i<5;i++)b.cyl(.09,.09,.24,C.wh,-.3+i*.24,1,1.15,9,1.02)});budeK(B,4,0,-.2,C.gn,1,b=>{for(let i=0;i<9;i++){b.cyl(.09,.08,.2,C.gn,-1.25+i*.31,1,.95,9,[.8,1.05,.8]);const f=flor(i);b.orb(.16,f[0],-1.25+i*.31,1.33,.95,1,1,1,f[1],9)}});for(let i=0;i<3;i++)B.box(.7,.4,.5,C.wd,-2+i*2,0,1.8,i*.4,1.1,.03)},
  sammlung(X){const B=X.B;// Kisten-Truhe unterm Kotten: Fund der Geschichte
   B.box(2.1,.95,1.2,C.wd2,0,0,0,0,[1.05,.85,.65],.04);B.sub(0,.95,-.6,0,b=>{b.boxC(2.1,.16,1.25,C.wd2,0,.6,-.12,-1.2,0,0,[1.1,.9,.7],.04)});for(const x of[-.85,0,.85]){B.box(.14,.98,1.24,C.dk,x,0,0,0,.9,.02)}B.box(.3,.34,.08,C.st,0,.55,.62,0,[1.1,.9,.4],.03);B.box(1.9,.06,1,C.st,0,.93,0,0,[.8,.66,.4]);B.boxC(.75,.09,.55,C.rd,-.45,1.06,.05,0,.25,.04,[.8,.6,.55],.02);B.boxC(.68,.07,.5,C.wh,-.45,1.07,.06,0,.25,.04,[1,.92,.76]);for(let i=0;i<5;i++)B.boxC(.42,.02,.3,C.wh,.4+(i%2)*.14,1.02+i*.025,-.1+(i%3)*.1,0,i*.5,0,[1,.93,.78]);B.cylC(.16,.16,.05,C.st,.62,1.1,.32,Math.PI/2-.4,0,0,16,[1.15,.95,.4]);B.boxC(.5,.38,.05,C.wd,.1,1.2,-.28,-.35,.2,0,1.15,.02);B.boxC(.4,.28,.06,C.wh,.1,1.2,-.27,-.35,.2,0,[.92,.82,.66]);B.cylC(.03,.03,.5,C.dk,-1.5,.08,.9,0,.5,Math.PI/2,7,.9);B.g(new THREE.TorusGeometry(.12,.035,6,14),C.dk,-1.75,.08,1.03,Math.PI/2,0,0,1,1,1,.9)}
 });
 // ---- Stufen 1 und 2 der neuen Gebäude (Entwurf); die ausgearbeiteten Häuser oben sind Stufe 3 ----
 const HOLZ1=[1.02,.84,.6],HOLZD=[1.05,.9,.72];
 // Vordach auf zwei Pfosten: Breite w, Tiefe d, hintere Höhe h, z = Wandebene
 function vordachK(b,x,z,w,d,h,p=C.wd2,t=[1,.88,.74]){for(const s of[-1,1])b.box(.13,h-.35,.13,C.wd2,x+s*(w/2-.12),0,z+d-.12,0,1.05,.02);b.boxC(w+.3,.09,d+.25,p,x,h,z+d/2,.17,0,0,t,.02);for(let i=0;i<Math.round(w/.5);i++)b.boxC(.05,.05,d+.25,C.wd2,x-w/2+.25+i*.5,h+.06,z+d/2,.17,0,0,.9)}
 const tuerK=(b,x,z,h=1.75,p=C.wd2,t=[1.12,.88,.7])=>{b.box(1.02,h+.12,.08,C.wh,x,.14,z,0,[.95,.92,.86],.02);b.box(.86,h,.1,p,x,.14,z+.02,0,t,.02);for(const y of[.5,h-.25])b.box(.78,.09,.04,C.dk,x,y,z+.09,0,.8);b.orb(.04,C.dk,x+.32,h*.55,z+.11,1,1,1,.9,7);b.box(1.2,.12,.5,C.sn,x,0,z+.3,0,.95,.03)};
 const rohrK=(B,X,x,y,z,h)=>{B.cyl(.13,.13,h,C.dk,x,y,z,10,.75);B.cone(.26,.18,C.dk,x,y+h+.05,z,10,.7);X.fx.smoke.push({x,y:y+h+.4,z,k:.7})};
 const glasK=(b,x,y,z,t,k=1)=>{b.cyl(.11*k,.11*k,.2*k,C.wh,x,y,z,10,t);b.cyl(.125*k,.12*k,.06*k,C.rd,x,y+.2*k,z,10,1)},MARM=[[1,.3,.3],[1.05,.6,.2],[.5,.25,.65],[1.1,.85,.25],[.75,.1,.2]];
 const raufe=(b,x,z,n)=>{for(let i=0;i<n;i++)b.cylC(.12,.12,.65,C.wd,x+(i%5)*.25+(i>4?.12:0),.13+(i/5|0)*.22,z,Math.PI/2,0,0,9,RH[i%3])};
 Object.assign(KONZ,{
  molkerei1(X){const B=X.B;huettchen(B,0,-.4,0,3.4,2.8,2,{t:HOLZ1,rf:C.wd2,rt:[.95,.85,.72],rise:1.4,fn:(b,z)=>{tuerK(b,-.75,z);fen(b,.8,1.75,z+.04,.8,.8,{})}});for(let i=0;i<3;i++)kanne(B,.45+i*.48,1.7,1);B.cyl(.36,.3,.8,C.wd,-2.3,0,1.2,12,[1.15,.98,.75]);for(const y of[.18,.6])B.cyl(.37,.36,.05,C.dk,-2.3,y,1.2,12,.8);B.cyl(.035,.035,1,C.wd,-2.3,.7,1.2,7,1.2);B.box(1.4,.08,.5,C.wd,2.6,.6,.6,0,1.1,.02);for(const s of[-.55,.55])B.box(.09,.6,.4,C.wd2,2.6+s,0,.6);for(let i=0;i<3;i++)B.cyl(.17,.17,.14,C.st,2.15+i*.42,.68,.6,12,[1.05,.92,.5])},
  molkerei2(X){const B=X.B,fz=2.4;townHouse(X,{w:5.6,d:4.8,H:2.7,rise:2.3,wall:'white',wt:[1,.98,.94],open:true,doorX:-1.3,doorP:C.wh,doorT:[.2,.4,.68],nW:2,boxes:0,shut:0,ecke:0,roofP:C.wd2,roofT:[.95,.85,.72],gWin:0,seite:0});vordachK(B,1.3,fz,2.7,1.5,2.5);for(const y of[.5,1.2]){B.box(2.2,.08,.5,C.wd,1.3,y,fz+.45,0,1.1,.02);for(let i=0;i<4;i++)B.cyl(.21,.21,.16,C.st,.55+i*.5,y+.08,fz+.45,14,[1.05,.88+(i%2)*.08,.5])}for(let i=0;i<4;i++)kanne(B,-2.7+(i%2)*.48,fz+.8+(i>1?.5:0),1);B.cyl(.38,.32,.85,C.wd,-.35,0,fz+1.1,12,[1.15,.98,.75]);for(const y of[.2,.64])B.cyl(.39,.38,.05,C.dk,-.35,y,fz+1.1,12,.8);B.cyl(.04,.04,1.05,C.wd,-.35,.75,fz+1.1,7,1.2)},
  raeucher1(X){const B=X.B;huettchen(B,0,-.3,0,1.9,1.9,2.1,{t:[.86,.66,.48],rf:C.wd2,rt:[.8,.68,.58],rise:1.1,fn:(b,z)=>tuerK(b,0,z,1.6)});rohrK(B,X,.35,2.7,-.5,1);for(const x of[1.6,3.6])B.box(.11,1.9,.11,C.wd2,x,0,.6);B.cylC(.045,.045,2.3,C.wd,2.6,1.85,.6,0,0,Math.PI/2,7,1.1);for(let i=0;i<5;i++){B.cylC(.01,.01,.2,C.wh,1.9+i*.35,1.74,.6);B.orb(.09,C.st,1.9+i*.35,1.46,.6,.8,2.2,.45,[.95,.72,.35],9);B.cone(.09,.14,C.st,1.9+i*.35,1.17,.6,4,[.9,.65,.3])}raufe(B,-2.6,.2,8);hackklotz(B,-2.2,1.5,.8)},
  raeucher2(X){const B=X.B,fz=1.7;townHouse(X,{w:3.8,d:3.4,H:2.6,rise:2.3,wall:'brick',open:true,doorX:-.55,doorP:C.wd2,doorT:[1.1,.8,.62],nW:2,boxes:0,ecke:0,chim:false,luke:0,gWin:0,seite:0,roofP:C.wd2,roofT:[.85,.74,.62]});B.box(1,5.4,1,C.br,1.9,0,-.5,0,[.74,.84,.86],.04);for(let i=0;i<15;i++)B.box(1.02,.02,1.02,C.sn,1.9,.3+i*.33,-.5,0,[1,.92,.84]);B.box(1.25,.18,1.25,C.br,1.9,5.35,-.5,0,.75,.03);X.fx.smoke.push({x:1.9,y:5.9,z:-.5,k:1});for(const x of[-1.7,2.3])B.box(.12,2.1,.12,C.wd2,x,0,fz+1.2);B.boxC(4.3,.09,1.6,C.wd2,.3,2.35,fz+.7,.2,0,0,[1,.88,.74],.02);B.cylC(.045,.045,4,C.wd,.3,1.95,fz+1.1,0,0,Math.PI/2,7,1.1);for(let i=0;i<6;i++){const x=.45+i*.3;B.cylC(.01,.01,.2,C.wh,x,1.85,fz+1.1);if(i%2){B.orb(.15,C.wd,x,1.56,fz+1.1,.85,1.5,.7,[.85,.5,.4],10)}else{B.orb(.09,C.st,x,1.55,fz+1.1,.8,2.2,.45,[.95,.72,.35],9);B.cone(.09,.14,C.st,x,1.25,fz+1.1,4,[.9,.65,.3])}}raufe(B,-3.3,.3,10);hackklotz(B,-2.7,fz+.8,.85)},
  einmach1(X){const B=X.B;for(const[x,z]of[[-1.6,-1],[1.6,-1],[-1.6,1.1],[1.6,1.1]])B.box(.15,2.3,.15,C.wd2,x,0,z,0,1.05,.02);B.sub(0,2.3,0,Math.PI/2,b=>gableZ(b,0,0,0,2.5,3.6,.95,C.wd,HOLZ1,C.wd2,[.95,.85,.72],.3,{step:.3,barge:C.wd2}));B.box(1.4,.85,.9,C.br,-.7,0,-.5,0,[.78,.88,.9],.03);B.box(1.5,.08,1,C.dk,-.7,.85,-.5,0,.6,.02);B.cyl(.36,.3,.42,C.st,-.7,.93,-.45,14,[1.1,.6,.32]);B.cyl(.31,.31,.03,C.rd,-.7,1.33,-.45,14,[.8,.4,.5]);B.box(.4,.3,.05,C.gl,-.7,.25,-.03,0,[1.2,.6,.3]);rohrK(B,X,-1.15,.9,-.8,2.7);B.box(1.5,.08,.7,C.wd,.8,.85,-.6,0,1.12,.02);for(const s of[-.6,.6])B.box(.1,.85,.6,C.wd2,.8+s,0,-.6);for(let i=0;i<5;i++)glasK(B,.25+i*.28,.93,-.6+(i%2)*.18,MARM[i]);for(const[x,p,t]of[[-2.3,C.rd,1],[2.4,C.rd,[.5,.3,.75]]]){B.box(.75,.34,.55,C.wd,x,0,1.2,0,[1.15,1,.75],.02);for(let i=0;i<6;i++)B.orb(.115,p,x-.22+(i%3)*.22,.38,1.08+(i>2?.22:0),1,1,1,t,8)}},
  einmach2(X){const B=X.B,fz=2.3;townHouse(X,{w:5.4,d:4.6,H:2.7,rise:2.3,wall:'white',wt:[1,.94,.82],fach:true,open:true,doorX:1.5,doorP:C.rd,doorT:[.9,.85,.85],nW:2,boxes:0,shut:0,ecke:0,seite:0,gWin:0,roofP:C.wd2,roofT:[.95,.85,.72]});B.box(2.5,.1,.65,C.wd,-1.15,1.25,fz+.4,0,1.12,.02);for(const x of[-2.2,-.1])B.boxC(.08,.65,.08,C.wd2,x,1,fz+.35,.7,0,0);for(let i=0;i<8;i++)glasK(B,-2.2+i*.3,1.35,fz+.3+(i%2)*.2,MARM[i%5]);for(let i=0;i<3;i++){const a=i*2.09;B.boxC(.06,1.8,.06,C.wd2,-3.3+Math.cos(a)*.36,.82,fz+1.4+Math.sin(a)*.36,Math.sin(a)*-.42,0,Math.cos(a)*.42,1)}B.cyl(.4,.26,.42,C.st,-3.3,.45,fz+1.4,14,[1.1,.6,.32]);B.cyl(.35,.35,.03,C.rd,-3.3,.85,fz+1.4,14,[.8,.4,.5]);B.cone(.14,.38,C.st,-3.3,.1,fz+1.4,7,[1.4,.7,.2]);B.box(.75,.34,.55,C.wd,-.6,0,fz+1.2,0,[1.15,1,.75],.02);for(let i=0;i<6;i++)B.orb(.115,C.rd,-.82+(i%3)*.22,.38,fz+1.08+(i>2?.22:0),1,1,1,1,8)},
  gewaechs1(X){const B=X.B;// Frühbeete und kleiner Folientunnel
   for(const x of[-2.3,-.6])B.sub(x,0,.6,0,b=>{b.box(1.5,.35,1.7,C.wd,0,0,0,0,HOLZ1,.03);b.box(1.3,.06,1.5,C.so,0,.32,0,0,[1,.9,.84]);for(let i=0;i<6;i++)b.blob(.18,C.lf,-.4+(i%3)*.4,.44,-.38+(i/3|0)*.7,1,.7,1,[1.1,1.35,.75],.25,i,1);b.boxC(1.5,.05,1.7,C.wh,0,.95,-.5,-.75,0,0,1,.01);b.boxC(1.3,.06,1.5,C.gl,0,.96,-.49,-.75,0,0,[1.1,1.15,1.15]);b.cylC(.02,.02,.9,C.wd2,.6,.65,.25,-.5,0,0,5,1)});
   B.sub(2,0,.3,0,b=>{b.box(2.1,.14,3,C.wd,0,0,0,0,HOLZ1,.02);b.box(1.8,.12,2.8,C.so,0,.06,0,0,[1,.9,.84]);for(let i=0;i<5;i++)b.g(new THREE.TorusGeometry(.95,.035,6,16,Math.PI),C.wh,0,.14,-1.4+i*.7,0,0,0,1,1.15,1,1);b.boxC(.05,.05,2.85,C.wh,0,1.22,0);for(const s of[-1,1])b.boxC(.05,.05,2.85,C.wh,s*.7,.88,0);for(let i=0;i<8;i++){b.blob(.22,C.lf,(i%2-.5)*.9,.36,-1.1+(i/2|0)*.72,1,.9,1,[.9,1.15,.7],.25,i,1);for(let k=0;k<2;k++)b.orb(.07,C.rd,(i%2-.5)*.9+.1-k*.2,.42,-.95+(i/2|0)*.72,1,1,1,1.1,7)}});B.cyl(.22,.2,.36,C.gn,.4,0,2,12,[.8,1.1,.82]);B.cylC(.035,.05,.5,C.gn,.72,.3,2,0,0,-.9,7,[.8,1.1,.82])},
  gewaechs2(X){const B=X.B,w=3.8,d=4.4,H=1.9,R=1.2,a=Math.atan2(R,w/2),L=Math.hypot(R,w/2);for(const s of[-1,1]){B.box(.22,.5,d,C.wd,s*w/2,0,0,0,HOLZ1,.03);B.box(w/2-.5,.5,.22,C.wd,s*(w/4+.25),0,d/2,0,HOLZ1,.03);B.box(w/2,.5,.22,C.wd,s*w/4,0,-d/2,0,HOLZ1,.03)}for(let i=0;i<=5;i++){const z=-d/2+i*d/5;for(const s of[-1,1]){B.box(.08,H-.5,.08,C.wh,s*w/2,.5,z);B.boxC(L,.08,.08,C.wh,s*w/4,H+R/2,z,0,0,-s*a)}}for(const s of[-1,1]){B.boxC(.06,.06,d,C.wh,s*w/2,H,0);B.boxC(.06,.06,d,C.wh,s*w/4,H+R/2,0);B.boxC(.05,.05,d,C.wh,s*w/2,1.2,0);for(let k=0;k<5;k++)if((k+s)%2)B.boxC(L*.42,.02,d/5-.18,C.gl,s*w/4*(k%2?1.35:.6),H+R/2*(k%2?.65:1.4)+.02,-d/2+(k+.5)*d/5,0,0,-s*a,[1.25,1.3,1.3],.01);B.box(1.1,.26,d-.7,C.so,s*1.15,0,0,0,[.95,.88,.82],.04);for(let i=0;i<5;i++){B.blob(.27,C.lf,s*1.2,.55,-d/2+.8+i*.7,1,1.2,1,[.95,1.15,.72],.28,i,1);for(let k=0;k<3;k++)B.orb(.075,s>0?C.rd:C.st,s*1.0,.45+k*.2,-d/2+.8+i*.7+(k-1)*.12,1,1,1,1,7)}}B.boxC(.12,.1,d+.2,C.wh,0,H+R+.04,0);for(const x of[-.48,.48])B.box(.08,2,.08,C.wh,x,0,d/2);B.box(1.04,.08,.08,C.wh,0,1.95,d/2);B.box(.85,.03,d+1,C.sn,0,0,.5,0,[1.1,1.05,.95]);for(let i=0;i<3;i++){B.cyl(.16,.12,.22,C.rf,1.2+i*.4,0,d/2+.6,10,1);B.blob(.14,C.lf,1.2+i*.4,.32,d/2+.6,1,1,1,[.9,1.15,.7],.25,i,1)}X.fx.blk.push({t:0,x:0,z:0,w,d})},
  imkerei1(X){const B=X.B;B.box(3.6,.1,.75,C.wd,0,.55,0,0,1.05,.02);for(const x of[-1.5,0,1.5])B.box(.12,.55,.6,C.wd2,x,0,0);for(let i=0;i<3;i++)B.sub(-1.15+i*1.15,.65,0,0,b=>{for(let k=0;k<6;k++)b.cyl(.4-k*k*.013,.42-k*k*.011,.13,C.st,0,k*.12,0,14,[1.02+(k%2)*.08,.84+(k%2)*.06,.45]);b.orb(.12,C.st,0,.74,0,1,.8,1,[1,.8,.42],8);b.cylC(.07,.07,.06,C.dk,0,.18,.4,Math.PI/2,0,0,10,.4)});B.boxC(4.2,.09,1.3,C.wd2,0,2,-.1,.14,0,0,[1,.88,.74],.02);for(const s of[-1,1])for(const z of[-.55,.45])B.box(.1,1.95,.1,C.wd2,s*1.95,0,z);for(let i=0;i<22;i++){const f=flor(i);if(SEA==='winter')break;const x=-2.6+(i%11)*.52,z=1.2+(i%3)*.4;B.cylC(.014,.018,.4,C.gn,x,.2,z,0,0,0,4,1);B.orb(.085,f[0],x,.42,z,1,.7,1,f[1],7)}},
  imkerei2(X){const B=X.B,F=[[C.st,1],[C.wh,[.35,.55,.85]],[C.gn,[.85,1.1,.8]],[C.rd,1]];for(let i=0;i<4;i++)B.sub(-2.4+i*1.5,0,-.2,(i%2-.5)*.1,b=>{for(const u of[-.35,.35])b.box(.1,.3,.7,C.wd2,u,0,0);for(let k=0;k<3;k++)b.box(.95,.42,.85,F[(i+k)%4][0],0,.3+k*.43,0,0,F[(i+k)%4][1],.03);b.box(1.1,.1,1,C.wh,0,1.6,0,0,[.9,.92,.96],.03);b.box(.4,.05,.08,C.dk,0,.4,.42,0,.4);b.box(.6,.04,.25,C.wd,0,.34,.52,0,1.1)});B.box(1.3,.08,.65,C.wd,3.7,.72,.4,0,1.12,.02);for(const s of[-.5,.5])B.box(.09,.72,.5,C.wd2,3.7+s,0,.4);for(let i=0;i<4;i++)glasK(B,3.25+i*.3,.8,.4,[1.15,.75,.2]);if(SEA!=='winter')for(let i=0;i<34;i++){const f=flor(i),x=-3.2+(i%17)*.4,z=1.4+(i%4)*.38;B.cylC(.014,.018,.4,C.gn,x,.2,z,0,0,0,4,1);B.orb(.085,f[0],x,.42,z,1,.7,1,f[1],7)}},
  webstube1(X){const B=X.B,W5=[[C.rd,1],[C.wh,[.3,.52,.85]],[C.st,1],[C.gn,[.85,1.15,.8]]];B.sub(0,0,-.4,0,b=>{for(const[x,z]of[[-1.7,-1],[1.7,-1],[-1.7,1],[1.7,1]])b.box(.15,2.4,.15,C.wd2,x,0,z,0,1.05,.02);b.box(3.4,2.2,.1,C.wd,0,.1,-1,0,HOLZ1,.02);b.boxC(4,.12,2.7,C.st,0,2.5,0,.16,0,0,[.92,.74,.48],.03);for(const s of[-1,1])b.box(.12,1.7,.12,C.wd2,s*.75,0,0);for(const y of[.3,1.6])b.box(1.75,.12,.12,C.wd2,0,y,0);for(let i=0;i<8;i++){const f=W5[i%4];b.box(1.3,.115,.06,f[0],0,.42+i*.115,.02,0,f[1])}for(let i=0;i<11;i++)b.box(.012,1.25,.02,C.wh,-.6+i*.12,.38,.05)});B.cyl(.4,.3,.4,C.wd,2.3,0,.9,14,[1.15,.98,.7]);for(let i=0;i<6;i++){const f=W5[i%4],a=i*2.4,q=i?.2:0;B.orb(.15,f[0],2.3+Math.cos(a)*q,.47,.9+Math.sin(a)*q,1,1,1,f[1],9)}hackklotz(B,-.2,1.2,.7)},
  webstube2(X){const B=X.B,fz=2.3,W5=[[C.rd,1],[C.wh,[.3,.52,.85]],[C.st,1],[C.gn,[.85,1.15,.8]]];townHouse(X,{w:5.4,d:4.6,H:2.7,rise:2.4,wall:'white',wt:[1,.97,.92],fach:true,open:true,doorX:0,doorP:C.wh,doorT:[.2,.4,.68],nW:2,boxes:0,ecke:0,seite:0,gWin:0,roofP:C.st,roofT:[.92,.74,.48]});for(const x of[2.9,5.5])B.cyl(.055,.065,1.9,C.wd2,x,0,1,7,1);B.box(2.6,.025,.025,C.wh,4.2,1.8,1);for(let i=0;i<4;i++){const f=W5[i];for(const q of[-.08,.08])B.cylC(.07,.09,.85,f[0],3.3+i*.58+q,1.35,1,0,0,q*.6,8,f[1]);B.orb(.12,f[0],3.3+i*.58,1.8,1,1.2,.9,.8,f[1],8)}B.cyl(.4,.3,.4,C.wd,-1.7,0,fz+1.1,14,[1.15,.98,.7]);for(let i=0;i<6;i++){const f=W5[i%4],a=i*2.4,q=i?.2:0;B.orb(.15,f[0],-1.7+Math.cos(a)*q,.47,fz+1.1+Math.sin(a)*q,1,1,1,f[1],9)}},
  schmiede1(X){const B=X.B;for(const[x,z,h]of[[-1.9,-1.1,2.2],[1.9,-1.1,2.2],[-1.9,1.2,2.6],[1.9,1.2,2.6]])B.box(.17,h,.17,C.wd2,x,0,z,0,1.05,.02);B.boxC(4.5,.12,3.1,C.wd2,0,2.55,0,-.17,0,0,[.95,.85,.72],.03);for(let i=0;i<9;i++)B.boxC(.05,.06,3.1,C.wd2,-2+i*.5,2.63,0,-.17,0,0,.85);B.box(3.8,1.9,.1,C.wd,0,.1,-1.1,0,[.9,.72,.52],.02);B.box(1.3,.8,1,C.sn,-.9,0,-.5,0,[.8,.78,.76],.04);B.box(1,.08,.7,C.dk,-.9,.8,-.5,0,.5);for(let i=0;i<7;i++)B.orb(.1,C.gl,-1.2+(i%4)*.2,.88,-.6+(i%2)*.2,1,.7,1,[1.3,.55,.2],7);rohrK(B,X,-.9,.9,-.85,2.5);B.cyl(.3,.34,.55,C.wd2,.8,0,.5,12,HOLZD);B.box(.4,.15,.28,C.dk,.8,.72,.5,0,1.1,.03);B.box(.22,.17,.18,C.dk,.8,.55,.5,0,1);B.cone(.12,.34,C.dk,1.05,.72,.5,8,1.1,0,-Math.PI/2);B.boxC(.06,.5,.06,C.wd,.75,.95,.62,0,0,1.2,1.1);B.box(.2,.14,.14,C.dk,.52,.86,.62,0,.9,.02);B.cyl(.32,.28,.6,C.wd,2.5,0,.9,12,[1.1,.92,.7]);B.cyl(.28,.28,.03,C.wh,2.5,.58,.9,12,[.3,.5,.62])},
  schmiede2(X){const B=X.B,w=5.6,d=4.4,H=2.6;B.box(w+.3,.2,d+.3,C.sn,0,-.05,0,0,.75,.04);B.box(1.9,H,d,C.br,1.8,.15,0,0,[.76,.87,.89],.03);B.sub(1.8,0,d/2,0,b=>{klinker(b,1.9,H-.2,0,.25,.02,21,.3);fen(b,0,1.9,.04,.85,.95,{})});B.box(w,H,.14,C.wd,0,.15,-d/2,0,[.9,.72,.52],.02);for(const[x,z]of[[-2.7,d/2-.15],[-.9,d/2-.15],[-2.7,0]])B.box(.2,H,.2,C.wd2,x,.15,z,0,[1.1,.92,.78],.03);B.sub(0,H+.15,0,Math.PI/2,q=>gableZ(q,0,0,0,d,w,1.9,C.wd,HOLZ1,C.wd2,[.9,.8,.7],.4,{barge:C.wd2,step:.4}));B.box(1.4,.85,1.1,C.br,-1.5,.15,-1.3,0,[.72,.82,.84],.03);B.box(1.1,.09,.8,C.dk,-1.5,1,-1.3,0,.5);for(let i=0;i<8;i++)B.orb(.11,C.gl,-1.85+(i%4)*.23,1.1,-1.45+(i%2)*.25,1,.7,1,[1.3,.55,.2],7);B.box(.8,4.4,.8,C.br,-1.5,1.9,-1.6,0,[.74,.84,.86],.03);X.fx.smoke.push({x:-1.5,y:6.7,z:-1.6,k:1});B.cyl(.32,.36,.58,C.wd2,-1.5,.15,.9,12,HOLZD);B.box(.42,.16,.3,C.dk,-1.5,.88,.9,0,1.1,.03);B.box(.24,.16,.2,C.dk,-1.5,.72,.9,0,1);B.cone(.13,.36,C.dk,-1.24,.88,.9,8,1.1,0,-Math.PI/2);B.cyl(.34,.3,.65,C.wd,-3.4,0,1.6,12,[1.1,.92,.7]);B.cyl(.3,.3,.03,C.wh,-3.4,.63,1.6,12,[.3,.5,.62]);B.g(new THREE.TorusGeometry(.5,.07,8,20),C.wd2,3.2,.52,d/2-.2,0,.9,0,1,1,1,1);for(let i=0;i<4;i++)B.boxC(.92,.05,.05,C.wd,3.2,.52,d/2-.2,0,.9,i*.785,1.1)}
 });
 // ---- Orte und Gebäude für Level 27 bis 50 (Entwurf) ----
 const ROT8=[C.rd,1],BLAU8=[C.wh,[.3,.52,.85]],GELB8=[C.st,1],WEISS8=[C.wh,1],GRUEN8=[C.gn,[.85,1.15,.8]];
 // Wasserfläche mit Ufer; im Winter Eis
 function seeK(B,x,z,rx,rz,sd=1){const e=SEA==='winter';B.g(new THREE.CylinderGeometry(1.06,1.1,.08,30),C.so,x,.0,z,0,0,0,rx,1,rz,[1.25,1.1,.85]);B.g(new THREE.CylinderGeometry(1,1,.05,30),C.gl,x,.035,z,0,0,0,rx,1,rz,e?[1.35,1.45,1.35]:[.72,.98,1.08]);seed(sd*19);for(let i=0;i<Math.round((rx+rz)*2.2);i++){const a=rnd()*6.28,X=x+Math.cos(a)*rx*1.02,Z=z+Math.sin(a)*rz*1.02;if(Math.sin(a)>.72)continue;if(i%4===0)B.g(new THREE.DodecahedronGeometry(.22+rnd()*.16,0),C.sn,X,.08,Z,i,i,0,1.2,.75,1,1);else for(let k=0;k<3;k++){const h=.75+rnd()*.6;B.cylC(.018,.03,h,e?C.st:C.lf,X+(k-1)*.12,h/2,Z+(k%2)*.1,(rnd()-.5)*.2,0,(rnd()-.5)*.2,4,e?[.75,.65,.5]:LAUB());if(k===1&&i%2)B.cylC(.05,.05,.24,C.wd2,X,h+.02,Z,0,0,0,7,1)}}}
 const seeroseK=(B,x,z,k=1)=>{if(SEA==='winter')return;for(let i=0;i<4;i++)B.cyl(.24*k,.24*k,.02,C.lf,x+Math.cos(i*1.6)*.36*k,.07+i*.003,z+Math.sin(i*1.6)*.3*k,12,[.85,1.15,.7]);if(SEA==='sommer'){B.orb(.12*k,C.wh,x,.15,z,1,.7,1,TI.pink,8);B.orb(.05*k,C.st,x,.2,z,1,1,1,1,6)}};
 // Ruderboot
 function bootK(B,x,y,z,ry,c=ROT8,k=1){B.sub(x,y,z,ry,b=>{for(const s of[-1,1])for(let i=0;i<5;i++){const u=-1+i*.5,q=Math.cos(u*1.15);b.boxC(.56*k,.3*k,.07,i===2?c[0]:c[0],u*1.02*k,.22*k,s*.5*q*k,s*-.18,s*u*.55,0,c[1],.02);b.boxC(.58*k,.05,.1,C.wd,u*1.02*k,.39*k,s*.53*q*k,0,s*u*.55,0,1.1,.01)}b.boxC(2.2*k,.06,.62*k,C.wd,0,.08*k,0,0,0,0,[1.05,.88,.7],.03);for(const u of[-.55,.35])b.boxC(.24*k,.05,.86*k,C.wd,u*k,.32*k,0,0,0,0,1.12,.01);for(const s of[-1,1])b.boxC(.05,.05,1.5*k,C.wd,-.1*k,.45*k,s*.75*k,.12*s,.35*s,0,1.15,.01)})}
 // Güterwagen und Dampflok, Schmalspur
 const radK=(b,x,y,z,r,p=C.rd,t=.9)=>{b.cylC(r,r,.09,C.dk,x,y,z,Math.PI/2,0,0,18,.6);b.cylC(r*.8,r*.8,.11,p,x,y,z,Math.PI/2,0,0,16,t);b.cylC(r*.2,r*.2,.16,C.dk,x,y,z,Math.PI/2,0,0,8,.9)};
 function lokK(B,x,z,ry,X){B.sub(x,.18,z,ry,b=>{b.box(3.5,.16,1.25,C.dk,0,.52,0,0,.7,.02);for(const s of[-1,1])for(const u of[-1.05,-.15,.75])radK(b,u,.38,s*.62,.38);for(const s of[-1,1])b.boxC(1.95,.07,.05,C.sn,-.15,.38,s*.72,0,0,.05,1,.01);b.cylC(.52,.52,2,C.gn,.55,1.25,0,0,0,Math.PI/2,18,[.7,1,.75]);for(const u of[-.2,.5,1.2])b.cylC(.535,.535,.06,C.st,u,1.25,0,0,0,Math.PI/2,18,[1.1,.92,.4]);b.cylC(.5,.5,.06,C.dk,1.57,1.25,0,0,0,Math.PI/2,18,.7);b.cylC(.1,.1,.1,C.st,1.62,1.25,0,0,0,Math.PI/2,10,[1.1,.92,.4]);b.cyl(.15,.12,.62,C.dk,1.15,1.68,0,12,.7);b.cyl(.23,.16,.2,C.dk,1.15,2.28,0,12,.65);b.orb(.22,C.st,.35,1.76,0,1,1,1,[1.1,.92,.4],12);b.box(1.25,1.65,1.3,C.gn,-1.05,.6,0,0,[.7,1,.75],.05);b.box(1.6,.1,1.6,C.dk,-1.05,2.25,0,0,.75,.05);for(const s of[-1,1]){b.box(.55,.55,.06,C.gl,-1.05,1.45,s*.65,0,1.1,.01)}b.box(.04,.45,.8,C.gl,-.41,1.5,0,0,1.1,.01);b.orb(.13,C.gl,1.72,1.62,0,.6,1,1,[1.4,1.2,.7],10);b.boxC(.3,.3,1.1,C.rd,1.85,.42,0,0,0,.35,.95,.03)});if(X){const c=Math.cos(ry),s=Math.sin(ry);X.fx.smoke.push({x:x+1.15*c,y:2.9,z:z-1.15*s,k:1.1})}}
 function waggonK(B,x,z,ry,last=0){B.sub(x,.18,z,ry,b=>{b.box(2.6,.14,1.25,C.dk,0,.5,0,0,.7,.02);for(const s of[-1,1])for(const u of[-.8,.8])radK(b,u,.32,s*.6,.3,C.dk,.9);if(last===2){b.box(2.5,1.35,1.3,C.rd,0,.64,0,0,[.85,.8,.8],.04);b.boxC(2.8,.1,1.6,C.dk,0,2.05,0,0,0,0,.8,.05);for(const s of[-1,1])for(const u of[-.8,0,.8]){b.box(.55,.6,.05,C.wh,u,1.1,s*.65,0,1,.01);b.box(.45,.5,.07,C.gl,u,1.15,s*.65,0,1.1,.01)}}else{for(const s of[-1,1])b.box(2.5,.5,.07,C.wd,0,.64,s*.6,0,HOLZ1,.02);for(const s of[-1,1])b.box(.07,.5,1.2,C.wd,s*1.22,.64,0,0,HOLZ1,.02);if(last)for(let i=0;i<8;i++)b.cylC(.17,.17,2.2,C.wd2,0,.8+(i>3?.3:0)+(i>6?.28:0),(i%4-1.5)*.32+(i>3?.16:0),0,0,Math.PI/2,9,RH[i%3]);else for(let i=0;i<6;i++){b.cyl(.2,.2,.45,C.sn,-.9+(i%3)*.85,.66,(i>2?.28:-.28),12,[1.15,1.15,1.2])}}})}
 function gleisK(B,x0,x1,z){B.box(x1-x0,.1,2,C.sn,(x0+x1)/2,0,z,0,[.92,.88,.82],.04);for(let x=x0+.25;x<x1;x+=.62)B.box(.24,.09,1.7,C.wd2,x,.08,z,0,[.95,.85,.78],.02);for(const s of[-.5,.5])B.box(x1-x0,.1,.08,C.sn,(x0+x1)/2,.17,z+s,0,[.85,.75,.7],.01)}
 Object.assign(KONZ,{
  saegewerk(X){const B=X.B;for(const x of[-3.4,0,3.4])for(const z of[-1.6,1.8])B.box(.24,2.9,.24,C.wd2,x,0,z,0,1.05,.03);B.sub(0,2.9,.1,Math.PI/2,b=>gableZ(b,0,0,0,3.9,7.4,1.5,C.wd,HOLZ1,C.wd2,[.95,.85,.72],.45,{barge:C.wd2,step:.4}));B.box(7,1.1,.1,C.wd,0,.1,-1.6,0,[.9,.74,.54],.02);// Gatter, Sägeblatt, Stamm auf dem Schlitten
   B.box(5.6,.18,1,C.wd2,-.3,.45,.2,0,1.05,.03);for(const x of[-2.7,-.3,2.1])for(const s of[-1,1])B.box(.14,.5,.14,C.wd2,x,0,.2+s*.4);B.cylC(.95,.95,.05,C.sn,.7,.75,.25,Math.PI/2,0,0,26,[1.15,1.18,1.22]);for(let i=0;i<22;i++){const a=i*.2856;B.boxC(.1,.1,.05,C.sn,.7+Math.cos(a)*.95,.75+Math.sin(a)*.95,.25,0,0,a+.5,[1.1,1.12,1.18],.005)}B.cylC(.1,.1,.2,C.dk,.7,.75,.25,Math.PI/2,0,0,10,.8);rundholz(B,-1.6,.98,-.1,3.4,.36,0,0,3);B.box(2.3,.12,.5,C.wd,2.2,.64,-.1,0,HOLZD,.01);
   // Bretterstapel, Stammholz, Späne, Wasserrad
   for(let k=0;k<7;k++)for(let i=0;i<4;i++)B.box(3,.08,.28,C.wd,4.6,.12+k*.13,2.7+i*.31,k%2?.02:-.02,[1.15-(i%2)*.08,1-(k%3)*.04,.75],.01);for(const x of[3.5,5.7])B.box(.14,.12,1.4,C.wd2,x,0,3.15);for(let i=0;i<9;i++){const r=i<4?0:i<7?1:2;rundholz(B,-3.6,.36+r*.6,2.6+(r?r*.36:0)+(i-[0,4,7][r])*.7,3.2,.34,i%4===1,0,i)}B.blob(.7,C.st,1.1,.06,1.5,1.3,.45,1,[1.05,.86,.6],.12,3,1);
   B.sub(-4.3,1.35,-.6,0,b=>{b.g(new THREE.TorusGeometry(1.5,.09,7,26),C.wd2,-.25,0,0,0,Math.PI/2,0,1,1,1,1);b.g(new THREE.TorusGeometry(1.5,.09,7,26),C.wd2,.25,0,0,0,Math.PI/2,0,1,1,1,1);for(let i=0;i<14;i++){const a=i*.4488;b.boxC(.6,.42,.06,C.wd,0,Math.cos(a)*1.52,Math.sin(a)*1.52,-a,0,0,HOLZ1,.01);if(i%2)b.boxC(.08,1.5,.08,C.wd2,0,Math.cos(a)*.75,Math.sin(a)*.75,a,0,0,1,.01)}b.cylC(.13,.13,1.2,C.wd2,.3,0,0,0,0,Math.PI/2,10,.9)});B.box(1,.05,5,SEA==='winter'?C.wh:C.gl,-4.3,.01,-.6,0,SEA==='winter'?[.86,.95,1.05]:[.72,.98,1.08],.02)},
  ziegelei(X){const B=X.B;B.cyl(2.1,2.35,2.1,C.br,-1.6,0,-.4,22,[.76,.87,.89]);B.g(new THREE.SphereGeometry(2.1,22,9,0,6.283,0,1.571),C.br,-1.6,2.1,-.4,0,0,0,1,.62,1,[.76,.87,.89]);for(const y of[.5,1.3,2.05])B.g(new THREE.TorusGeometry(2.24-y*.06,.06,6,30),C.dk,-1.6,y,-.4,Math.PI/2,0,0,1,1,1,.8);B.cyl(.4,.6,2.6,C.br,-1.6,3.2,-.4,12,[.74,.84,.86]);B.cyl(.48,.48,.16,C.br,-1.6,5.7,-.4,12,.7);X.fx.smoke.push({x:-1.6,y:6.3,z:-.4,k:1.2});B.box(1.2,1.3,.4,C.br,-1.6,0,1.75,0,.66,.05);B.box(.85,.95,.1,C.gl,-1.6,.12,1.95,0,[1.35,.6,.25],.02);for(let i=0;i<5;i++)B.boxC(.2,.32,.46,C.br,-1.6+(i-2)*.25,1.36+(.12-Math.abs(i-2)*.08),1.76,0,0,-(i-2)*.22,.92,.02);
   // Trockenregal mit Ziegeln unter Dach
   for(const x of[1.5,3.4,5.3])for(const z of[-1.1,.7])B.box(.14,2.1,.14,C.wd2,x,0,z);B.boxC(4.4,.1,2.5,C.wd2,3.4,2.25,-.15,.14,0,0,[1,.88,.74],.02);for(const y of[.35,1,1.6]){B.box(4,.07,1.5,C.wd,3.4,y,-.2,0,1.1,.01);for(let i=0;i<22;i++)if((i*7+y*10|0)%9)B.box(.3,.15,.5,C.br,1.62+(i%11)*.355,y+.07,-.52+(i>10?.62:0),0,[.8+(i%3)*.08,.9,.88],.02)}
   for(let k=0;k<5;k++)for(let i=0;i<5-(k>3?2:0);i++)B.box(.32,.17,.55,C.br,2+i*.36+(k%2)*.05,k*.18,2.4,(i%3-1)*.03,[.82+(i+k)%3*.07,.9,.88],.02);B.blob(.95,C.so,-4.6,.15,1.4,1.2,.75,1,[1.7,1.15,.8],.1,3,2);B.sub(-3.6,0,2.6,.5,b=>{b.boxC(1,.4,.65,C.wd,0,.5,0,0,0,.05,HOLZ1,.03);b.orb(.36,C.so,0,.68,0,1.2,.55,.8,[1.7,1.15,.8],10);b.cylC(.24,.24,.1,C.wd2,-.75,.24,0,Math.PI/2,0,0,14,1);for(const s of[-1,1])b.boxC(1.1,.06,.06,C.wd2,.85,.52,s*.28,0,0,.1,1,.01)})},
  hofcafe(X){const B=X.B,fz=3;townHouse(X,{w:7.5,d:6,H:3.3,rise:3.1,wall:'brick',fach:true,open:true,doorX:0,doorP:C.gn,doorT:[.85,1.1,.8],nW:3,boxes:1,ecke:0,seite:1});for(let i=0;i<14;i++)B.boxC(.48,.05,1.5,i%2?C.wh:C.rd,-3.15+i*.485,2.78,fz+.8,.3,0,0,i%2?1:[1,.9,.9],.01);
   B.box(8.4,.08,3.8,C.wd,0,.02,fz+3,0,[1.02,.86,.66],.02);for(let i=0;i<16;i++)B.box(.02,.02,3.8,C.wd2,-4+i*.53,.1,fz+3,0,.9);const tisch=(x,z,p,t,sd)=>{B.cyl(.62,.62,.06,C.wh,x,.82,z,18,1);B.cyl(.07,.07,.75,C.dk,x,.1,z,8,.9);B.cyl(.3,.34,.05,C.dk,x,.1,z,12,.9);for(let i=0;i<3;i++){const a=i*2.1+sd;B.sub(x+Math.cos(a)*1,.1,z+Math.sin(a)*1,-a+Math.PI/2,b=>{b.box(.46,.06,.46,C.wd,0,.44,0,0,1.12,.02);for(const u of[-.18,.18])for(const v of[-.18,.18])b.box(.05,.44,.05,C.wd2,u,0,v);b.boxC(.46,.4,.05,C.wd,0,.78,-.22,-.12,0,0,1.12,.02)})}B.cyl(.17,.17,.12,C.wd,x,.88,z,12,[1.1,.75,.45]);B.orb(.1,C.rd,x,1.03,z,1,.6,1,1,8);for(let i=0;i<2;i++){B.cyl(.08,.06,.1,C.wh,x+.35-i*.7,.88,z+.15,10,1)}
    B.cyl(.045,.045,2.4,C.wd,x,.88,z,7,1.1);for(let i=0;i<8;i++){const a=i*.785,f=i%2?[p,t]:WEISS8;B.g(new THREE.ConeGeometry(1.25,.5,3,1,false,a,.786),f[0],x,3.25,z,0,0,0,1,1,1,f[1])}};tisch(-2.6,fz+3.2,C.rd,1,.4);tisch(2.7,fz+3,C.gn,[.85,1.1,.8],1.4);tisch(.1,fz+4.4,C.st,1,2.4);
   B.sub(-4.9,0,fz+1.6,.35,b=>{for(const s of[-1,1])b.boxC(.75,1.15,.05,C.wd,0,.55,s*.2,s*-.3,0,0,.95,.02);b.boxC(.6,.85,.03,C.dk,0,.6,.25,-.3,0,0,.55,.01);for(let i=0;i<4;i++)b.boxC(.38-(i%2)*.1,.035,.03,C.wh,-.04,.82-i*.14,.34-i*.04,-.3,0,0,1,.005);b.cylC(.1,.1,.03,C.st,.12,.32,.19,Math.PI/2-.3,0,0,10,1)});kuebel(B,-4.1,fz+4.8,2);kuebel(B,4.1,fz+4.8,4);B.sub(0,0,fz+4.9,0,b=>lichterK?lichterK(b,[-4.1,2.9,0],[4.1,2.9,0],14,.45):0)},
  mosterei(X){const B=X.B,fz=2.4;townHouse(X,{w:6.2,d:4.8,H:3,rise:2.7,wall:'white',wt:[1,.95,.84],fach:true,open:true,doorX:1.7,doorP:C.gn,doorT:[.85,1.1,.8],nW:2,boxes:0,ecke:0,seite:0});B.sub(-1.5,0,fz+1.5,0,b=>{b.cyl(.95,.95,.16,C.wd,0,.35,0,20,1.05);for(let i=0;i<4;i++)b.box(.16,.36,.16,C.wd2,Math.cos(i*1.57+.78)*.7,0,Math.sin(i*1.57+.78)*.7);for(let i=0;i<20;i++){const a=i*.314;b.boxC(.17,.8,.05,C.wd,Math.cos(a)*.66,.95,Math.sin(a)*.66,0,-a+Math.PI/2,0,i%2?1.15:1,.01)}for(const y of[.66,1.2])b.g(new THREE.TorusGeometry(.69,.035,6,24),C.dk,0,y,0,Math.PI/2,0,0,1,1,1,.9);b.cyl(.58,.58,.12,C.wd2,0,1.3,0,18,1.1);b.cyl(.07,.07,1.1,C.dk,0,1.35,0,8,.9);b.boxC(2,.09,.09,C.wd2,0,2.4,0,0,.5,0,1.1,.02);b.box(1.9,.18,.18,C.wd2,0,1.95,0,0,1.05,.02);for(const s of[-1,1])b.box(.14,2,.14,C.wd2,s*.95,0,0);b.boxC(.12,.05,.5,C.wd,0,.42,1.1,.2,0,0,1,.01);b.cyl(.24,.2,.34,C.wd,0,0,1.5,12,1.1);b.cyl(.2,.2,.03,C.st,0,.31,1.5,12,[1,.65,.2])});
   for(let i=0;i<5;i++){const u=i<3?i:i-2.5;B.sub(3.9,.42+(i>2?.72:0),-.9+u*.88,0,b=>{b.cylC(.4,.4,1.05,C.wd,0,0,0,0,0,Math.PI/2,16,[1.05,.85,.62]);for(const q of[-.38,0,.38])b.cylC(.42,.42,.06,C.dk,q,0,0,0,0,Math.PI/2,16,.9);b.cylC(.05,.05,.14,C.wd2,.57,-.1,0,0,0,Math.PI/2,7,1.2)})}for(const[x,z,c]of[[.6,2,ROT8],[1.5,2.5,GELB8],[-3.3,1.4,[C.rd,[.85,1,.5]]]]){B.box(.9,.42,.65,C.wd,x,0,fz+z-.3,.15,[1.15,1,.75],.02);for(let i=0;i<11;i++)B.orb(.13,c[0],x-.3+(i%4)*.2,.45+(i>7?.14:0),fz+z-.48+((i/4|0)%2)*.24,1,1,1,c[1],8)}for(let i=0;i<8;i++){B.cyl(.09,.1,.3,C.gl,3.2+(i%4)*.24,.55,fz+1.2+(i>3?.26:0),9,i%2?[1.35,1,.35]:[1.2,.45,.4]);B.cyl(.04,.06,.12,C.wh,3.2+(i%4)*.24,.84,fz+1.2+(i>3?.26:0),8,1)}B.box(1.2,.55,.7,C.wd,3.55,0,fz+1.33,0,HOLZ1,.03)},
  heuhotel(X){const B=X.B,w=7,d=6,fz=d/2;B.box(w+.3,.2,d+.3,C.sn,0,-.05,0,0,.85,.04);B.box(w,2.7,d,C.wd,0,.15,0,0,HOLZ1,.03);B.sub(0,0,fz,0,b=>planks(b,w-.1,2.65,.07,C.wd,0,1.5,.02,18,[1.08,.92,.72]));gableZ(B,0,2.85,0,w,d,3.1,C.wd,HOLZ1,C.rf,1,.5,{barge:C.wh,step:.4});
   // offenes Heutor, Giebelfenster, Leiter, Balkon
   B.box(2.5,2.3,.1,C.dk,0,.15,fz+.03,0,.45,.02);for(const s of[-1,1])B.sub(s*1.3,.15,fz+.12,s*-.5,b=>{b.box(1.2,2.3,.08,C.rd,s*.6,0,0,0,[.9,.85,.85],.02);b.boxC(1.45,.1,.04,C.wh,s*.6,1.15,.06,0,0,s*.95,1,.01);for(const y of[.1,2.15])b.box(1.15,.1,.04,C.wh,s*.6,y,.06,0,1,.01)});for(let i=0;i<7;i++)B.blob(.5,C.st,-1+(i%4)*.62,.35+(i>3?.4:0),fz-.05-(i>3?.2:0),1.1,.8,.8,[1.08,.95,.55],.15,i,1);for(const x of[-2.65,2.65])fen(B,x,2.05,fz+.06,.9,1,{});B.box(3.6,.1,1.2,C.wd,0,3,fz+.6,0,1.08,.02);for(let i=0;i<10;i++)B.box(.06,.75,.06,C.wh,-1.75+i*.39,3.1,fz+1.15);B.box(3.6,.08,.09,C.wh,0,3.8,fz+1.15);for(const s of[-1,1]){B.box(.06,.08,1.15,C.wh,s*1.77,3.8,fz+.6);B.boxC(.1,1.2,.1,C.wd2,s*1.6,2.5,fz+.55,.75,0,0,1)}B.box(1,1.75,.08,C.gn,0,3.1,fz+.06,0,[.85,1.1,.8],.02);fen(B,0,5.35,fz+.05,.6,.6,{});
   for(let i=0;i<6;i++){const p=[ROT8,BLAU8,GELB8][i%3];B.boxC(.55,.05,.8,p[0],-1.4+i*.56,3.9,fz+1.1,1.2,0,0,p[1],.03)}
   // Koffer, Fahrräder, Wolldecke auf Heuballen
   B.box(.75,.5,.28,C.wd2,2.3,0,fz+1.4,.3,[1.4,.9,.6],.05);B.box(.5,.38,.22,C.gn,2.9,0,fz+1.7,-.3,1,.05);for(const u of[-.2,.2])B.box(.04,.5,.3,C.st,2.3+u,0,fz+1.4,.3,[.8,.6,.35]);for(const x of[-2.9,-2.4])B.sub(x,0,fz+1.6,1.1+x*.1,b=>{for(const s of[-.5,.5])b.g(new THREE.TorusGeometry(.33,.03,6,18),C.dk,s,.35,0,0,0,0,1,1,1,.7);const f=x<-2.6?ROT8:BLAU8;b.boxC(.6,.05,.05,f[0],-.1,.62,0,0,0,.35,f[1],.01);b.boxC(.55,.05,.05,f[0],.2,.55,0,0,0,-.95,f[1],.01);b.boxC(.5,.05,.05,f[0],-.28,.5,0,0,0,.95,f[1],.01);b.orb(.1,C.wd2,-.3,.85,0,1.4,.6,.8,.9,8);b.boxC(.05,.05,.5,C.dk,.42,.9,0,0,0,0,1,.01)});B.cylC(.55,.55,1.1,C.st,4.4,.55,fz+.2,0,.3,Math.PI/2,18,[1.05,.9,.5]);lantern(B,1.9,2.4,fz+.3);X.fx.blk.push({t:0,x:0,z:0,w,d})},
  badesee(X){const B=X.B;seeK(B,-.5,-.6,6.2,3.6,5);seeroseK(B,-4.2,-1.6,1.2);seeroseK(B,-3.1,-2.6,.9);seeroseK(B,2.2,-2.9,1);// Sandstrand, Steg, Bootshaus
   B.g(new THREE.CylinderGeometry(1,1.05,.09,24),C.st,-2.4,.04,3.2,0,0,0,3,1,1.1,[1.02,.95,.8]);for(let i=0;i<9;i++)B.box(.95,.08,.34,C.wd,1.4,.34,2.8-i*.42,(i%3-1)*.03,[1.1-(i%2)*.1,.95,.75],.01);for(const z of[2.8,1.2,-.5])for(const s of[-1,1])B.box(.14,.85,.14,C.wd2,1.4+s*.45,0,z,0,1,.02);bootK(B,2.8,.06,.2,1.35,ROT8);bootK(B,-.8,.06,-1.5,.35,BLAU8,.95);
   B.sub(5.4,0,-.4,-.35,b=>{for(const s of[-1,1])for(const z of[-1.3,1.3])b.box(.2,1.1,.2,C.wd2,s*1.25,0,z);b.box(2.9,.12,3,C.wd,0,.55,0,0,1.02,.02);b.box(2.6,1.9,2.4,C.wd,0,.65,-.15,0,[.95,.55,.45],.03);for(const s of[-1,1])b.box(.1,1.95,.1,C.wh,s*1.3,.65,1.05);b.sub(0,0,1.06,0,q=>{q.box(1.5,1.55,.06,C.dk,0,.65,0,0,.45,.01);q.box(1.65,.1,.1,C.wh,0,2.2,0)});gableZ(b,0,2.55,-.15,2.6,2.4,1.3,C.wd,[.95,.55,.45],C.wd2,[.9,.8,.7],.35,{barge:C.wh,step:.35});b.g(new THREE.TorusGeometry(.26,.08,8,18),C.rd,0,3.05,1.12,0,0,0,1,1,1,1);for(let i=0;i<4;i++)b.boxC(.17,.1,.18,C.wh,Math.cos(i*1.57+.78)*.26,3.05+Math.sin(i*1.57+.78)*.26,1.12,0,0,i*1.57+.78,1,.01)});
   if(SEA!=='winter')for(const[x,z,c,r]of[[-3.6,3.3,ROT8,.2],[-1.6,3.5,BLAU8,-.3]]){B.boxC(.75,.03,1.5,c[0],x,.12,z,0,r,0,c[1],.01);for(let i=0;i<3;i++)B.boxC(.76,.035,.16,C.wh,x+Math.sin(r)*(i-1)*.45,.122,z+Math.cos(r)*(i-1)*.45,0,r,0,1,.005)}B.cyl(.04,.04,2.1,C.wd,-2.6,.05,3.9,7,1.1);for(let i=0;i<8;i++){const f=i%2?GELB8:WEISS8;B.g(new THREE.ConeGeometry(1.1,.45,3,1,false,i*.785,.786),f[0],-2.6,2.2,3.9,.12,0,0,1,1,1,f[1])}for(let i=0;i<5;i++)ente(B,-2.2+i*.65+(i?.4:0),.3-(i%2)*.3,.6,i?.45:1,{art:i?'kueken':'ente',schwimmt:1,y:.05})},
  tannenwald(X){const B=X.B;let i=0;for(let r=0;r<3;r++)for(let c=0;c<5;c++,i++){const k=[.55,.95,1.35][r]*(1+(c%3-1)*.07),x=-4.4+c*2.15+(r%2)*.5,z=2.6-r*2.5;B.cyl(.08*k,.11*k,.35*k,C.wd2,x,0,z,7,1);for(let q=0;q<4;q++)B.cone((.95-q*.2)*k,(.85-q*.08)*k,C.lf,x,(.5+q*.5)*k,z,10,[.62+q*.05,.95+q*.05,.72],0,0)}B.sub(5.4,0,1.6,-.3,b=>{for(const s of[-1,1])b.box(.13,2,.13,C.wd2,s*1.1,0,0);b.boxC(2.6,.08,1.5,C.wd2,0,2.05,.1,.2,0,0,1,.02);b.box(2.1,.8,.5,C.wd,0,0,.15,0,HOLZ1,.03);for(let q=0;q<3;q++){b.cyl(.13,.13,.26,C.rd,-.6+q*.6,.8,.15,10,q%2?1:[1,1,.6]);b.orb(.05,C.gl,-.6+q*.6,1.12,.15,1,1.5,1,[1.5,1,.4],7)}b.cylC(.34,.34,.5,C.dk,1.7,.6,.1,Math.PI/2,0,0,14,.8);for(const s of[-1,1])b.box(.08,.65,.08,C.wd2,1.7+s*.25,0,.1)});for(let q=0;q<3;q++)B.sub(4.2+q*.5,.3,4-q*.45,.5,b=>{for(let u=0;u<4;u++)b.g(new THREE.ConeGeometry(.42-u*.07,.6,9),C.lf,-.7+u*.42,0,0,0,0,-Math.PI/2,1,1,1,[.65,1,.75]);for(let u=0;u<5;u++)b.g(new THREE.TorusGeometry(.36-u*.05,.015,4,12),C.wh,-.7+u*.33,0,0,0,Math.PI/2,0,1,1,1,1)});B.sub(-5.8,0,3.4,.6,b=>{b.boxC(1.7,.07,.6,C.wd,0,.35,0,0,0,0,1.1,.01);for(const s of[-1,1]){b.boxC(2,.07,.07,C.rd,.05,.06,s*.26,0,0,0,1,.01);b.cylC(.035,.035,.35,C.rd,.95,.2,s*.26,0,0,-.5,6,1);for(const u of[-.6,.4])b.box(.06,.28,.06,C.wd2,u,.08,s*.26)}})},
  moor(X){const B=X.B;for(const[x,z,rx,rz]of[[-2.6,-1.2,2.8,1.5],[2.6,.6,2.6,1.4],[-.2,-3.4,2,1]]){B.g(new THREE.CylinderGeometry(1.08,1.12,.07,22),C.so,x,.0,z,0,0,0,rx,1,rz,[.75,.62,.52]);B.g(new THREE.CylinderGeometry(1,1,.05,22),SEA==='winter'?C.gl:C.dk,x,.03,z,0,0,0,rx,1,rz,SEA==='winter'?[1.1,1.2,1.2]:[.75,.75,.8])}
   // Bohlenweg im Zickzack
   const P=[[-6,2.6],[-2.6,1.4],[.2,-1.2],[4.6,-1.7],[6.4,-3.4]];for(let i=0;i<P.length-1;i++){const[a,b]=[P[i],P[i+1]],L=Math.hypot(b[0]-a[0],b[1]-a[1]),r=Math.atan2(b[1]-a[1],b[0]-a[0]),n=Math.round(L/.36);for(let k=0;k<n;k++){const t=(k+.5)/n;B.box(.3,.09,1.1,C.wd,a[0]+(b[0]-a[0])*t,.26,a[1]+(b[1]-a[1])*t,-r,[1-(k%3)*.07,.86,.7],.01)}for(const t of[.1,.6])B.box(.13,1.1,.13,C.wd2,a[0]+(b[0]-a[0])*t-Math.sin(r)*.6,0,a[1]+(b[1]-a[1])*t+Math.cos(r)*-.6,0,1,.02)}
   // Birken, Wollgras, Heidelbeeren, Torfstapel und Kahn
   for(const[x,z,h]of[[-5.2,-3,3.4],[4.8,-4,3.9],[5.9,2.6,3],[-.8,3.9,2.6]]){B.cylC(.09,.14,h,C.wh,x,h/2,z,0,0,.05,9,1);for(let i=0;i<7;i++)B.boxC(.1,.05,.03,C.dk,x-.02+(i%2)*.05,.4+i*h*.12,z+.1,0,0,.1,.7,.005);for(let i=0;i<4;i++)B.boxC(.05,.8,.05,C.wd2,x+(i%2-.5)*.4,h*.7+i*.18,z,0,0,(i%2?-.8:.8),.9,.01);if(SEA!=='winter')for(let i=0;i<7;i++)B.blob(.45,SEA==='herbst'?C.st:C.lf,x+Math.cos(i*2.4)*.5,h*.8+i*.17,z+Math.sin(i*2.4)*.5,1,.85,1,SEA==='herbst'?[1,.78,.4]:[1.35,1.45,.7],.3,i,1)}
   seed(77);for(let i=0;i<46;i++){const x=-6+rnd()*12,z=-4+rnd()*8.6;if([[-2.6,-1.2,2.8,1.5],[2.6,.6,2.6,1.4],[-.2,-3.4,2,1]].some(p=>((x-p[0])/p[2])**2+((z-p[1])/p[3])**2<1.15))continue;if(i%3){B.cylC(.012,.018,.6,C.lf,x,.3,z,(rnd()-.5)*.2,0,(rnd()-.5)*.2,4,LAUB());if(SEA!=='winter')B.orb(.085,C.wh,x,.63,z,1,1.15,1,1,7)}else{B.blob(.34,C.lf,x,.2,z,1.2,.75,1,SEA==='herbst'?[1.6,.55,.3]:SEA==='winter'?[.8,.6,.45]:[.75,.95,.6],.25,i,1);if(SEA==='sommer'||SEA==='herbst')for(let k=0;k<5;k++)B.orb(.05,C.wh,x+Math.cos(k*1.3)*.28,.34,z+Math.sin(k*1.3)*.28,1,1,1,[.25,.32,.7],6)}}
   for(let r=0;r<4;r++)for(let i=0;i<4-r;i++)B.box(.42,.2,.26,C.so,-4.4+i*.46+r*.23,r*.21,3.6,0,[.55,.45,.38],.02);bootK(B,2.6,.03,.6,.2,[C.wd2,[.9,.8,.7]],1.05);for(let i=0;i<5;i++)B.box(.36,.17,.24,C.so,2.1+i*.26,.2+(i%2)*.1,.6,i,[.55,.45,.38],.02)},
  bahnhof(X){const B=X.B;gleisK(B,-8.2,8.2,4.6);B.box(9.4,.42,2.1,C.sn,0,0,2.4,0,[1,.96,.9],.04);B.box(9.4,.05,.16,C.wh,0,.42,3.3,0,1);X.B=new Bd(B.ao,B.yo);X.B.sp=B.sp;B.sub(-.4,.3,-1.4,0,b=>{const Y={...X,B:b,fx:X.fx};townHouse(Y,{w:6.4,d:4.6,H:3.1,rise:2.5,wall:'brick',open:true,doorX:0,doorP:C.gn,doorT:[.85,1.1,.8],nW:3,boxes:1,ecke:0,seite:0})});X.B=B;
   for(const x of[-3.6,-1.2,1.2,3.6]){B.cyl(.09,.11,2.7,C.gn,x,.42,2.9,9,[.8,1.05,.8]);for(const s of[-1,1])B.boxC(.55,.07,.07,C.gn,x+s*.24,2.9,2.9,0,0,s*.8,[.8,1.05,.8],.01)}B.boxC(8.8,.1,2.3,C.sl,0,3.3,2.15,-.12,0,0,1,.02);for(let i=0;i<22;i++)B.box(.3,.2,.05,i%2?C.wh:C.gn,-4.2+i*.4,3.05,3.3,0,i%2?1:[.8,1.05,.8],.01);
   // Bahnhofsuhr, Bank, Koffer, Milchkannen, Signal
   B.cylC(.36,.36,.14,C.dk,1.2,2.62,3.05,Math.PI/2,0,0,18,.7);B.cylC(.31,.31,.16,C.wh,1.2,2.62,3.05,Math.PI/2,0,0,18,1);B.boxC(.04,.22,.03,C.dk,1.2,2.7,3.14,0,0,0,.5,.005);B.boxC(.04,.17,.03,C.dk,1.27,2.6,3.14,0,0,1.3,.5,.005);B.sub(-2.4,.42,2.5,0,b=>{b.box(1.6,.07,.45,C.wd,0,.42,0,0,1.1,.02);b.boxC(1.6,.45,.06,C.wd,0,.78,-.2,-.15,0,0,1.1,.02);for(const s of[-.65,.65])b.box(.08,.42,.4,C.dk,s,0,0)});B.box(.6,.42,.25,C.wd2,-3.7,.42,2.6,.3,[1.4,.9,.6],.04);for(let i=0;i<3;i++){B.sub(0,.42,0,0,b=>kanne(b,2.4+i*.45,2.5,1))}
   B.cyl(.07,.09,4,C.wh,5.8,0,3,8,1);B.boxC(1.3,.26,.07,C.rd,6.3,3.7,3,0,0,.5,1,.02);B.boxC(.2,.27,.08,C.wh,6.72,3.92,3,0,0,.5,1,.01);lokK(B,3.4,4.6,0,X);waggonK(B,.1,4.6,0,0);waggonK(B,-2.8,4.6,0,1);waggonK(B,-5.7,4.6,0,2)},
  wasserschloss(X){const B=X.B;seeK(B,0,-.6,8.6,6,9);B.box(10.6,.7,6.6,C.sn,0,-.15,-1,0,[.92,.9,.86],.08);// Haupthaus mit Treppengiebeln, zwei Türme, Brücke, Torhaus
   const W8=[.76,.87,.89];B.box(6.6,4.2,4.2,C.br,0,.5,-1.6,0,W8,.03);B.sub(0,0,.5,0,b=>{klinker(b,6.4,4,0,.6,.02,31,.25);for(const x of[-2.3,-.9,.9,2.3]){fen(b,x,4.25,.05,.75,1,{});if(Math.abs(x)>1)fen(b,x,2.3,.05,.75,1.05,{})}b.box(1.5,2.2,.12,C.sn,0,.55,.02,0,[1.05,1,.94],.04);b.box(1.15,1.95,.14,C.gn,0,.55,.05,0,[.8,1.05,.78],.02);b.box(6.7,.16,.12,C.sn,0,2.75,0,0,1,.02)});B.sub(0,4.7,-1.6,Math.PI/2,b=>gableZ(b,0,0,0,4.2,6.6,2.6,C.br,W8,C.rf,1,.25,{step:.4}));for(const s of[-1,1])B.sub(s*3.3,0,-1.6,s*Math.PI/2,b=>treppengiebel(b,4.4,4.6,.05,2.9,5,.45));
   for(const s of[-1,1]){const x=s*4.35;B.cyl(1.25,1.35,5.6,C.br,x,.4,.4,18,W8);for(const y of[2.4,4.3])B.g(new THREE.TorusGeometry(1.3,.07,6,24),C.sn,x,y,.4,Math.PI/2,0,0,1,1,1,1);B.cyl(1.38,1.3,.3,C.sn,x,5.9,.4,18,1);B.cone(1.6,2.7,C.sl,x,6.18,.4,18,1);B.orb(.13,C.st,x,8.98,.4,1,1,1,[1.15,.95,.4],9);B.cylC(.025,.025,.7,C.dk,x,9.3,.4,0,0,0,5,1);B.boxC(.55,.3,.03,s>0?C.rd:C.wh,x+.28,9.45,.4,0,0,0,s>0?1:[.3,.52,.85],.01);for(const y of[3.6,5.4])B.sub(x,0,.4,0,b=>fen(b,0,y,1.3,.5,.85,{}))}
   B.box(1.9,.18,5.4,C.wd,0,.5,4.2,0,1.05,.02);for(let i=0;i<14;i++)B.box(1.9,.02,.03,C.wd2,0,.68,1.7+i*.38);for(const s of[-1,1]){for(let i=0;i<6;i++)B.box(.13,1,.13,C.wd2,s*.95,.55,1.8+i*1);B.box(.09,.09,5.2,C.wd2,s*.95,1.42,4.2);for(const z of[3,5])B.box(.2,.8,.2,C.wd2,s*.75,-.2,z)}for(const s of[-1,1]){B.box(.85,2.3,.85,C.br,s*1.6,0,6.9,0,W8,.03);B.box(1,.16,1,C.sn,s*1.6,2.3,6.9);B.orb(.3,C.sn,s*1.6,2.75,6.9,1,1,1,1,12)}seeroseK(B,-5.6,2.4,1.2);seeroseK(B,5.2,2.8,1);ente(B,-3.6,3.1,.8,1,{art:'gans',schwimmt:1,y:.05});ente(B,-2.8,3.6,1.1,.95,{art:'gans',schwimmt:1,y:.05})},
  kirmes(X){const B=X.B,F=[ROT8,BLAU8,GELB8,GRUEN8,WEISS8];// Riesenrad
   B.sub(-3.6,0,-1.6,0,b=>{for(const s of[-1,1]){for(const u of[-1,1])b.boxC(.18,5.3,.18,C.wh,u*1.15,2.45,s*.75,0,0,u*.44,1,.03);b.g(new THREE.TorusGeometry(3.3,.07,7,40),C.rd,0,4.7,s*.45,0,0,0,1,1,1,1);b.g(new THREE.TorusGeometry(2.1,.045,6,32),C.st,0,4.7,s*.45,0,0,0,1,1,1,1)}b.cylC(.22,.22,1.7,C.st,0,4.7,0,Math.PI/2,0,0,14,1.1);for(let i=0;i<10;i++){const a=i*.6283+.2,x=Math.cos(a)*3.3,y=4.7+Math.sin(a)*3.3;for(const s of[-1,1])b.boxC(3.3,.05,.05,C.wh,x/2,4.7+(y-4.7)/2,s*.45,0,0,a,1,.01);b.cylC(.04,.04,1,C.dk,x,y,0,Math.PI/2,0,0,6,1);const f=F[i%5];b.box(.85,.42,.7,f[0],x,y-.85,0,0,f[1],.08);b.cyl(.06,.52,.2,f[0],x,y-.1,0,10,f[1]);for(const s of[-1,1])b.box(.03,.4,.03,C.wh,x+s*.36,y-.45,0);b.orb(.09,C.gl,x,y+.05,.5,1,1,1,[1.5,1.2,.6],7)}b.box(3.4,.2,2.6,C.wd,0,0,0,0,1.05,.02)});
   // Kettenkarussell
   B.sub(3.8,0,-.6,0,b=>{b.cyl(1.7,1.8,.22,C.wd,0,0,0,22,1.08);b.cyl(.36,.46,3.4,C.rd,0,.2,0,14,1);for(let i=0;i<8;i++){const a=i*.785;b.boxC(.12,3,.04,i%2?C.st:C.wh,Math.cos(a)*.42,1.8,Math.sin(a)*.42,0,-a+Math.PI/2,0,1,.01)}for(let i=0;i<14;i++){const f=i%2?ROT8:GELB8;b.g(new THREE.ConeGeometry(2.3,.75,3,1,false,i*.4488,.449),f[0],0,4,0,0,0,0,1,1,1,f[1])}b.cyl(2.32,2.32,.22,C.wh,0,3.5,0,24,1);for(let i=0;i<14;i++){const a=i*.4488;b.orb(.08,C.gl,Math.cos(a)*2.34,3.6,Math.sin(a)*2.34,1,1,1,[1.5,1.2,.6],7)}b.orb(.2,C.st,0,4.5,0,1,1,1,1,10);for(let i=0;i<9;i++){const a=i*.698,r0=2.05,r1=2.75,f=F[i%5];for(const q of[-.05,.05])b.g(new THREE.CylinderGeometry(.014,.014,1.95,4),C.dk,Math.cos(a+q)*(r0+r1)/2,2.6,Math.sin(a+q)*(r0+r1)/2,Math.sin(a)*-.37,0,Math.cos(a)*.37,1,1,1,1);b.sub(Math.cos(a)*r1,1.45,Math.sin(a)*r1,-a+Math.PI/2,q=>{q.box(.42,.06,.36,f[0],0,0,0,0,f[1],.02);q.box(.42,.36,.05,f[0],0,.05,.16,0,f[1],.02)})}});
   budeK(B,-.3,3.6,0,C.rd,1,b=>{for(let i=0;i<6;i++){b.g(new THREE.SphereGeometry(.13,8,6),C.rd,-1.2+i*.48,1.12,1,0,0,0,1,1.1,1,i%2?1:[1.1,.8,.5]);b.cylC(.02,.02,.3,C.wd,-1.2+i*.48,.98,1,0,0,0,4,1.2)}});budeK(B,-5.4,3.8,.35,C.wh,[.3,.52,.85],b=>{for(let i=0;i<4;i++)b.g(new THREE.TorusGeometry(.14,.05,6,12),C.wd,-1+i*.65,1.12,1.02,-.3,0,0,1,1,1,[1.3,.95,.6])});for(let i=0;i<7;i++){const f=F[i%4],x=2.4+Math.cos(i*2.4)*.35,z=3.6+Math.sin(i*2.4)*.3,y=2.3+(i%3)*.35;B.orb(.24,f[0],x,y,z,1,1.2,1,f[1],12);B.g(new THREE.CylinderGeometry(.008,.008,y-.9,4),C.wh,(x+2.4)/2,.9+(y-.9)/2,(z+3.6)/2,(z-3.6)/(y-.9)*.9,0,-(x-2.4)/(y-.9)*.9,1,1,1,.9)}B.cyl(.1,.13,.95,C.wd2,2.4,0,3.6,9,1)},
  heimatstube(X){const B=X.B,fz=2.8;townHouse(X,{w:7.2,d:5.6,H:3.1,rise:3.3,wall:'white',wt:[1,.96,.88],fach:true,open:true,doorX:0,doorP:C.rd,doorT:[.85,.8,.8],nW:3,boxes:1,ecke:0,roofP:C.st,roofT:[.92,.74,.48],seite:1});// Ausstellung davor: Glockenstuhl, Mühlstein, Pflug, Schaukasten
   B.sub(-3.4,0,fz+2,.3,b=>{for(const s of[-1,1]){b.boxC(.14,2.2,.14,C.wd2,s*.7,1.05,0,0,0,s*.12,1,.02)}b.box(1.5,.15,.18,C.wd2,0,2.05,0,0,1.05,.02);b.cyl(.2,.42,.62,C.st,0,1.25,0,14,[1.05,.75,.3]);b.cyl(.45,.45,.07,C.st,0,1.2,0,14,[1.05,.75,.3]);b.orb(.09,C.dk,0,1.15,0,1,1,1,.8,8)});B.sub(3.2,0,fz+1.7,-.25,b=>{for(const u of[-.75,.75])for(const v of[-.3,.3])b.box(.08,.75,.08,C.wd2,u,0,v);b.box(1.7,.12,.8,C.wd,0,.72,0,0,1.05,.02);b.box(1.6,.05,.7,C.rd,0,.84,0,0,[.7,.6,.65],.01);b.cylC(.12,.12,.04,C.st,-.5,.91,.05,.2,0,0,12,[1.15,.95,.4]);b.box(.3,.08,.22,C.wd2,0,.88,.05,.3,[1.3,.9,.6],.02);b.g(new THREE.TorusGeometry(.11,.025,6,12),C.dk,.45,.9,.05,Math.PI/2,0,0,1,1,1,1);b.box(1.66,.4,.76,C.gl,0,.86,0,0,[1.1,1.15,1.15],.02)});B.cylC(.75,.75,.22,C.sn,-1.5,.62,fz+1.3,1.3,0,0,20,1);B.cylC(.14,.14,.24,C.dk,-1.5,.62,fz+1.32,1.3,0,0,8,.5);kuebel(B,1.4,fz+.8,3)},
  wildpferde(X){const B=X.B;B.sub(0,0,0,0,b=>{for(let i=0;i<10;i++){const a=-2.7+i*.6;if(a>1.2&&a<2)continue}});const DU={...PFERD,c:C.wd,t:[.95,.78,.6]},GR={...PFERD,c:C.sn,t:[1,.97,.92]};vierbein(B,-2.6,-.4,.5,.95,DU);vierbein(B,.4,-1.6,-.4,.92,GR);vierbein(B,2.6,.4,2.5,.95,DU);vierbein(B,.9,1.5,1.2,.55,DU);vierbein(B,-1.3,2,2.2,.52,{...DU,t:[1.1,.85,.62]});for(const[x,z,k]of[[-5.4,-2.6,1.2],[5.2,-2.8,1.1]])kopfweide(B,x,z,k*3);seeK(B,4.4,2.6,1.7,1,3);weideDeko(B,-5,5,-2.5,3.4,12,7);B.sub(-5.4,0,2.6,.4,b=>heuraufe(b,0,0,0))}
 });
 // ---- Fahrzeuge und Deko-Sets (Entwurf) ----
 const holzradK=(b,x,y,z,r,c=ROT8)=>{b.g(new THREE.TorusGeometry(r,.055,7,22),C.dk,x,y,z,0,0,0,1,1,1,.8);for(let i=0;i<5;i++)b.boxC(r*1.9,.06,.05,c[0],x,y,z,0,0,i*.628,c[1],.01);b.cylC(.09,.09,.16,C.wd2,x,y,z,Math.PI/2,0,0,9,1)};
 function pferdK(B,x,z,ry,c=C.wd,t=[.72,.52,.4]){vierbein(B,x,z,ry,.95,{...PFERD,c,t})}
 Object.assign(KONZ,{
  kutsche(X){const B=X.B;for(const s of[-1,1]){holzradK(B,-1.5,.62,s*.78,.6);holzradK(B,.75,.48,s*.78,.46)}B.box(3,.12,1.1,C.wd2,-.4,.62,0,0,1.05,.03);B.box(1.5,.7,1.35,C.gn,-1.15,.75,0,0,[.75,1,.75],.08);B.box(1.3,.16,1.15,C.rd,-1.05,1.05,0,0,[.8,.7,.75],.05);B.boxC(.16,.75,1.2,C.rd,-1.8,1.45,0,0,0,.15,[.8,.7,.75],.06);B.boxC(.65,.12,1.1,C.wd,.55,1.2,0,0,0,0,1.05,.03);B.boxC(.1,.5,1.1,C.wd,.25,1.45,0,0,0,.12,1.05,.03);for(let i=0;i<5;i++)B.boxC(1.3-i*.02,.05,.32,C.dk,-1.75+i*.1,1.75+i*.17,0,0,0,.9-i*.28,.7,.02);for(const s of[-1,1]){B.boxC(2.6,.06,.06,C.wd2,2.4,.78,s*.5,0,0,.04,1,.02);B.cylC(.09,.07,.24,C.dk,.3,1.35,s*.72,0,0,0,8,.8);B.orb(.08,C.gl,.3,1.37,s*.72,1,1.2,1,[1.5,1.2,.6],7)}pferdK(B,2.9,0,Math.PI/2);for(let i=0;i<6;i++){const f=flor(i);B.orb(.1,SEA==='winter'?C.lf:f[0],-1.9+i*.3,1.52-(i%2)*.05,.72,1,1,1,SEA==='winter'?1:f[1],7)}},
  lieferwagen(X){const B=X.B;for(const s of[-1,1])for(const x of[-1.25,1.25]){B.cylC(.42,.42,.24,C.dk,x,.42,s*.72,Math.PI/2,0,0,18,.6);B.cylC(.22,.22,.27,C.wh,x,.42,s*.72,Math.PI/2,0,0,14,1)}B.box(4,.2,1.4,C.dk,0,.4,0,0,.7,.04);B.box(1.35,.62,1.35,C.wh,1.35,.55,0,0,[.4,.62,.68],.16);B.box(1.2,.8,1.4,C.wh,.55,.6,0,0,[.4,.62,.68],.1);B.box(1,.72,1.3,C.wh,.42,1.35,0,0,[.4,.62,.68],.14);B.box(.07,.45,1,C.gl,.92,1.45,0,0,1.1,.02);for(const s of[-1,1]){B.box(.6,.42,.05,C.gl,.42,1.48,s*.65,0,1.1,.02);B.orb(.15,C.gl,2.02,.85,s*.42,.5,1,1,[1.35,1.2,.8],10)}B.box(.08,.3,.7,C.sn,2.02,.62,0,0,1.1,.02);B.box(2,.1,1.45,C.wd,-1.1,.62,0,0,HOLZ1,.02);for(const s of[-1,1])for(const y of[.75,1])B.box(2,.16,.06,C.wd,-1.1,y,s*.7,0,HOLZ1,.02);B.box(.06,.45,1.4,C.wd,-2.08,.72,0,0,HOLZ1,.02);for(let i=0;i<3;i++)kanne({cyl:(a,b,h,p,x,y,z,s,t)=>B.cyl(a,b,h,p,x,y+.7,z,s,t),cylC:(a,b,h,p,x,y,z,rx,ry,rz,s,t)=>B.cylC(a,b,h,p,x,y+.7,z,rx,ry,rz,s,t),g:(g,p,x,y,z,...r)=>B.g(g,p,x,y+.7,z,...r),box:(w,h,d,p,x,y,z,...r)=>B.box(w,h,d,p,x,y+.7,z,...r),boxC:(w,h,d,p,x,y,z,...r)=>B.boxC(w,h,d,p,x,y+.7,z,...r),orb:(r,p,x,y,z,...q)=>B.orb(r,p,x,y+.7,z,...q)},-1.75+i*.45,.3,1);for(const[x,p,t]of[[-1.65,C.rd,1],[-.85,C.st,1]]){B.box(.65,.3,.5,C.wd,x,.72,-.33,0,[1.15,1,.75],.02);for(let i=0;i<6;i++)B.orb(.11,p,x-.2+(i%3)*.2,1.05,-.43+(i>2?.2:0),1,1,1,t,7)}},
  erntewagen(X){const B=X.B;for(const s of[-1,1])for(const x of[-1.3,1.3])holzradK(B,x,.52,s*.8,.5,[C.wd,1]);B.box(3.6,.14,1.35,C.wd2,0,.72,0,0,1.05,.03);for(const s of[-1,1])for(let i=0;i<8;i++)B.boxC(.07,.95,.07,C.wd,-1.65+i*.47,1.25,s*.82,s*.22,0,0,HOLZ1,.01);for(const s of[-1,1])B.boxC(3.6,.09,.09,C.wd2,0,1.65,s*.93,0,0,0,1,.02);for(let i=0;i<16;i++)B.blob(.5,C.st,-1.3+(i%5)*.65,1.05+Math.floor(i/5)*.36,(i%3-1)*.35,1.15,.8,.95,[1.05-(i%3)*.05,.93,.52],.16,i,1);B.boxC(1.6,.08,.08,C.wd2,2.5,.6,0,0,0,-.12,1,.02);for(const[a,x]of[[.5,-.4],[-.4,.4]])B.boxC(.05,1.9,.05,C.wd,x,2.5,.2,0,0,a,1.1,.01);},
  boote(X){const B=X.B;seeK(B,0,0,4.6,2.4,4);bootK(B,-1.8,.06,-.2,.25,ROT8,1.05);bootK(B,1.6,.06,-.7,-.3,GELB8,1.05);bootK(B,.6,.06,1,.1,[C.gn,[.85,1.1,.8]],1.05);seeroseK(B,-3.2,-1,1)},
  // Deko: Garten
  deko_garten(X){const B=X.B;// Brunnen, Rosenbogen mit Bank, Vogeltränke, Pavillon
   B.sub(-6,0,0,0,b=>{for(let i=0;i<14;i++){const a=i*.449;b.boxC(.42,.8,.3,C.sn,Math.cos(a)*.85,.4,Math.sin(a)*.85,0,-a+Math.PI/2,0,[1,.98,.94],.05)}b.cyl(.74,.74,.05,C.gl,0,.5,0,18,[.75,1,1.1]);for(const s of[-1,1])b.box(.14,2.1,.14,C.wd2,s*.95,0,0,0,1.05,.02);b.cylC(.11,.11,1.8,C.wd,0,1.55,0,0,0,Math.PI/2,10,1.05);b.cylC(.015,.015,.6,C.wh,0,1.25,0);b.cyl(.2,.16,.26,C.wd,0,.72,0,12,1.1);b.sub(0,2.1,0,Math.PI/2,q=>gableZ(q,0,0,0,1.5,2.1,.75,C.wd,HOLZ1,C.rf,1,.2,{barge:C.wh,step:.3}))});
   B.sub(-2.5,0,0,0,b=>{for(const s of[-1,1])for(const z of[-.35,.35])b.box(.09,2.3,.09,C.wh,s*.95,0,z);b.g(new THREE.TorusGeometry(.95,.05,6,20,Math.PI),C.wh,0,2.25,-.35,0,0,0,1,1,1,1);b.g(new THREE.TorusGeometry(.95,.05,6,20,Math.PI),C.wh,0,2.25,.35,0,0,0,1,1,1,1);for(let i=0;i<26;i++){const u=i/25,a=Math.PI*(1-u),st=u<.3?[-.95,u/.3*2.25]:u>.7?[.95,(1-u)/.3*2.25]:[Math.cos(Math.PI*(1-(u-.3)/.4))*.95,2.25+Math.sin(Math.PI*(u-.3)/.4)*.95];if(SEA!=='winter')b.blob(.24,C.lf,st[0],st[1]+.05,(i%3-1)*.25,1,1,1,LAUB(),.25,i,1);if(SEA==='fruehling'||SEA==='sommer')b.orb(.1,i%2?C.rd:C.wh,st[0]+(i%2-.5)*.2,st[1]+.12,.42,1,1,.8,i%2?1:TI.pink,8)}b.box(1.4,.08,.45,C.wd,0,.45,-.1,0,1.12,.02);b.boxC(1.4,.45,.07,C.wd,0,.85,-.32,-.12,0,0,1.12,.02);for(const s of[-1,1])b.box(.08,.45,.4,C.wd2,s*.6,0,-.1)});
   B.sub(.6,0,.4,0,b=>{b.cyl(.36,.44,.14,C.sn,0,0,0,16,1);b.cyl(.14,.2,.75,C.sn,0,.12,0,12,1.03);b.cyl(.55,.22,.2,C.sn,0,.85,0,18,1);b.cyl(.46,.46,.03,C.gl,0,1.03,0,18,[.85,1.1,1.15]);for(const[x,z,r]of[[.45,.1,-1.6],[-.2,.42,3]])b.sub(x,1.05,z,r,q=>{q.orb(.1,C.rd,0,.1,0,.85,.9,1.3,[.9,.55,.4],8);q.orb(.065,C.wd,0,.2,.1,1,1,1,1,7);q.cone(.02,.06,C.st,0,.2,.18,5,1,Math.PI/2);q.boxC(.05,.02,.16,C.wd,0,.13,-.16,.4,0,0,1,.005)})});
   B.sub(4.6,0,0,0,b=>{b.cyl(1.9,1.95,.16,C.wd,0,0,0,6,1.05);for(let i=0;i<6;i++){const a=i*1.0472,x=Math.cos(a)*1.65,z=Math.sin(a)*1.65;b.box(.12,2.3,.12,C.wh,x,.15,z);const n=(i+1)%6*1.0472,x2=Math.cos(n)*1.65,z2=Math.sin(n)*1.65;if(i!==1)for(const y of[.45,.95])b.boxC(1.55,.07,.06,C.wh,(x+x2)/2,y,(z+z2)/2,0,-Math.atan2(z2-z,x2-x),0,1,.01)}b.g(new THREE.ConeGeometry(2.25,1.1,6),C.rf,0,3,0,0,Math.PI/6,0,1,1,1,1);b.orb(.12,C.st,0,3.6,0,1,1.3,1,1,8);b.cyl(.5,.5,.05,C.wd,0,.85,0,14,1.12);b.cyl(.06,.09,.7,C.wd2,0,.15,0,8,1);lichterK(b,[-1.4,2.4,.85],[1.4,2.4,.85],8,.2)})},
  // Deko: Jahreszeiten
  deko_jahr(X){const B=X.B;// Schneemann oder Vogelscheuche, Kürbisse, Osterstrauch, Laternenbaum
   B.sub(-5,0,0,.1,b=>{if(SEA==='winter'){b.orb(.75,C.wh,0,.62,0,1,.95,1,1,16);b.orb(.52,C.wh,0,1.55,0,1,.95,1,1,14);b.orb(.36,C.wh,0,2.2,0,1,1,1,1,14);b.cone(.06,.32,C.rd,0,2.2,.42,8,[1,.7,.3],Math.PI/2);for(const s of[-1,1])b.orb(.045,C.dk,s*.12,2.3,.32,1,1,1,.4,7);for(let i=0;i<3;i++)b.orb(.05,C.dk,0,1.35+i*.2,.5-Math.abs(i-1)*.02,1,1,1,.4,7);b.cyl(.42,.42,.05,C.dk,0,2.48,0,16,.6);b.cyl(.27,.29,.45,C.dk,0,2.5,0,14,.6);b.cyl(.3,.3,.09,C.rd,0,2.54,0,14,1);b.g(new THREE.TorusGeometry(.35,.1,7,16),C.rd,0,1.95,0,Math.PI/2,0,0,1,1,1,1);b.boxC(.16,.55,.09,C.rd,.22,1.65,.42,-.2,0,.1,1,.03);for(const s of[-1,1])b.cylC(.03,.045,1,C.wd2,s*.85,1.7,0,0,0,s*-1,6,1)}else{b.boxC(.1,2.2,.1,C.wd2,0,1.1,0,0,0,0,1,.02);b.boxC(1.8,.09,.09,C.wd2,0,1.6,0,0,0,0,1,.02);b.boxC(.75,.8,.3,C.rd,0,1.35,0,0,0,0,1,.08);for(const s of[-1,1]){b.boxC(.6,.26,.24,C.rd,s*.6,1.6,0,0,0,0,1,.06);for(let i=0;i<4;i++)b.boxC(.28,.025,.025,C.st,s*1,1.6+(i-1.5)*.05,0,0,0,(i-1.5)*.2*s,1,.005)}b.boxC(.24,.22,.04,C.gn,.15,1.2,.16,0,0,.1,1,.01);b.orb(.32,C.st,0,2.15,0,1,1.05,1,[1,.9,.65],12);for(const s of[-1,1])b.orb(.04,C.dk,s*.11,2.2,.3,1,1,1,.4,6);b.cone(.04,.14,C.rd,0,2.12,.34,6,[1,.65,.3],Math.PI/2);b.cyl(.55,.55,.05,C.st,0,2.35,0,16,[.95,.8,.4]);b.cone(.36,.5,C.st,0,2.38,0,14,[.95,.8,.4]);kraehe(b,1,1.66,0,.6)}});
   if(SEA==='herbst'||SEA==='sommer')B.sub(-1.6,0,.2,0,b=>{for(const[x,z,r,y]of[[-.6,0,.42,0],[.4,-.2,.5,0],[.1,.55,.3,0],[1,.4,.24,0],[.35,-.15,.26,.72]])kuerbis(b,x,z,r,y);b.box(1.5,.5,.8,C.st,-.1,0,-.85,.1,[1,.9,.5],.06)});else B.sub(-1.6,0,.2,0,b=>{b.cyl(.38,.3,.55,C.rf,0,0,0,14,1);for(let i=0;i<9;i++){const a=i*.698;b.boxC(.04,1.5,.04,C.wd2,Math.cos(a)*.35,1.15,Math.sin(a)*.35,Math.sin(a)*.5,0,-Math.cos(a)*.5,1,.01);const f=SEA==='winter'?[C.st,1.1]:[ROT8,GELB8,BLAU8,GRUEN8][i%4];b.orb(.13,f[0],Math.cos(a)*(.5+(i%2)*.18),1.15+(i%3)*.25,Math.sin(a)*(.5+(i%2)*.18),1,SEA==='winter'?1:1.3,1,f[1],9);if(SEA==='fruehling')for(let k=0;k<3;k++)b.orb(.06,C.wh,Math.cos(a)*(.4+k*.12),1.3+k*.25,Math.sin(a)*(.4+k*.12),1,1,1,TI.pink,6)}});
   B.sub(1.9,0,0,0,b=>{b.cylC(.12,.17,2.6,C.wd2,0,1.3,0,0,0,0,9,1);for(let i=0;i<6;i++){const a=i*1.047;b.boxC(1.3,.07,.07,C.wd2,Math.cos(a)*.6,2.3+(i%2)*.3,Math.sin(a)*.6,0,-a,.25,1,.02);const f=[ROT8,GELB8,BLAU8][i%3];b.cylC(.008,.008,.35,C.dk,Math.cos(a)*1.15,2.15+(i%2)*.3,Math.sin(a)*1.15);b.orb(.2,f[0],Math.cos(a)*1.15,1.85+(i%2)*.3,Math.sin(a)*1.15,1,1.1,1,f[1],12);b.orb(.09,C.gl,Math.cos(a)*1.15,1.85+(i%2)*.3,Math.sin(a)*1.15+.16,1,1,.5,[1.5,1.1,.5],7)}});
   B.sub(5.2,0,.2,-.2,b=>{b.cyl(.85,.95,.2,C.sn,0,0,0,16,.9);for(let i=0;i<7;i++){const a=i*.9;b.cylC(.07,.07,.8,C.wd2,Math.cos(a)*.22,.4,Math.sin(a)*.22,Math.sin(a)*.6,0,-Math.cos(a)*.6,7,1)}for(let i=0;i<4;i++)b.cone(.2-i*.02,.6,i%2?C.st:C.rd,(i%2-.5)*.2,.6+(i%3)*.12,(i>1?.12:-.1),7,[1.3,.85,.35]);X.fx.smoke.push({x:5.2,y:1.4,z:.2,k:.5});for(const a of[.4,1.6,2.7,4.4])rundholz(b,Math.cos(a)*1.7,.24,Math.sin(a)*1.7,1.2,.24,0,-a+Math.PI/2,2)})},
  // Deko: für die Familie
  deko_spiel(X){const B=X.B;// Schaukel, Baumhaus, Briefkasten mit Hof-Tier, Windrad, Hängematte
   B.sub(-5.6,0,0,0,b=>{for(const s of[-1,1])for(const z of[-1,1])b.boxC(.13,2.9,.13,C.wd2,s*1.5,1.35,z*.55,z*-.38,0,0,1.05,.03);b.cylC(.09,.09,3.4,C.wd,0,2.68,0,0,0,Math.PI/2,9,1.05);for(const[x,r]of[[-.7,.18],[.7,-.12]]){for(const q of[-.24,.24])b.cylC(.016,.016,1.95,C.wh,x+q,1.7,r*.8,r*-.8);b.boxC(.6,.07,.28,C.wd,x,.72,r*1.7,r*-.8,0,0,x<0?1:1.1,.02)}});
   B.sub(-.6,0,-.3,0,b=>{b.cylC(.38,.55,3.4,C.wd2,0,1.7,0,0,0,0,11,[1,.92,.84]);b.box(2.9,.14,2.6,C.wd,0,2.2,0,0,HOLZ1,.02);b.box(1.8,1.3,1.6,C.wd,-.1,2.34,-.25,0,[1.05,.86,.62],.03);b.box(.6,1,.08,C.dk,-.35,2.34,.57,0,.5,.01);fen(b,.42,3.2,.58,.42,.45,{});gableZ(b,-.1,3.64,-.25,1.8,1.6,.8,C.wd,HOLZ1,C.gn,[.85,1.1,.8],.3,{barge:C.wh,step:.3});for(let i=0;i<8;i++){b.box(.06,.6,.06,C.wd2,-1.35+i*.39,2.34,1.25);}b.box(2.9,.07,.08,C.wd2,0,2.94,1.25);for(const s of[-1,1])b.boxC(.07,2.6,.07,C.wd2,.95+s*.22,1.1,1.65,.28,0,0,1,.01);for(let i=0;i<6;i++)b.box(.5,.06,.08,C.wd,.95,.25+i*.36,2-i*.11,0,1.1,.01);if(SEA!=='winter')for(let i=0;i<9;i++){const a=i*.7;b.blob(.85,C.lf,Math.cos(a)*1.4,4.1+(i%3)*.45,-.9+Math.sin(a)*1,1.1,.8,1,LAUB(),.25,i,1)}});
   B.sub(2.6,0,.6,-.2,b=>{b.box(.11,1.1,.11,C.wd2,0,0,0,0,1,.02);b.box(.65,.36,.4,C.rd,0,1.1,0,0,1,.06);b.cylC(.2,.2,.65,C.rd,0,1.46,0,0,0,Math.PI/2,14,1);b.boxC(.05,.28,.16,C.st,.36,1.55,.1,0,0,0,1,.01);b.box(.3,.03,.02,C.dk,0,1.32,.21,0,.5);b.box(.28,.2,.03,C.wh,.06,1.32,.2,.1,1,.01)});B.sub(4.4,0,0,0,b=>{b.cyl(.07,.1,2.8,C.wh,0,0,0,9,1);for(let i=0;i<8;i++){const a=i*.785,f=i%2?ROT8:GELB8;b.boxC(.75,.26,.03,f[0],Math.cos(a)*.45,2.8+Math.sin(a)*.45,.12,.35,0,a,f[1],.01)}b.cylC(.1,.1,.1,C.dk,0,2.8,.14,Math.PI/2,0,0,10,.8);b.boxC(.9,.05,.05,C.wd2,0,2.8,-.35,0,Math.PI/2,0,1,.01);b.boxC(.04,.4,.4,C.wh,0,2.8,-.8,0,0,0,[.35,.55,.85],.01)});
   B.sub(7.2,0,0,0,b=>{for(const s of[-1,1])b.boxC(.17,2.1,.17,C.wd2,s*1.5,1,0,0,0,s*-.14,1.05,.03);for(let i=0;i<13;i++){const u=-1+i/6,f=[ROT8,WEISS8,GELB8][i%3];b.boxC(.2,.04,.85,f[0],u*1.05,.75+u*u*.55,0,0,0,u*.85,f[1],.01)}for(const s of[-1,1])for(const z of[-.3,0,.3])b.boxC(.5,.02,.02,C.wh,s*1.28,1.5,z*.6,0,s*z*1.4,s*.75,1);b.orb(.18,C.wh,-.85,1.22,0,1.3,.6,1.6,[1,.85,.85],9)})}
 });
 function konzeptHof(D){const L=((location.search.match(/konzept=([\w,]+)/)||[])[1]||'muehle1,muehle2,muehle3').split(',').filter(k=>KONZ[k]);D.kahl=D.kahl||[];
  L.forEach((k,i)=>{const ab=+((location.search.match(/abst=([\d.]+)/)||[])[1]||12),x=27+(i-(L.length-1)/2)*ab,z=8;jahr(D,b=>{const X=newX();X.B.sp=1;KONZ[k](X);const g=X.B.geo();if(/[?&]geruest/.test(location.search)&&(X.B.list||1)){const n=k.replace(/\d$/,''),st=+(/\d$/.exec(k)||[0])[0],nx=st===1?n+'2':st===2?(KONZ[n]?n:n+'3'):null,F={x0:-9.5,x1:9.5,z0:-7.5,z1:7.5},gb=new Bd();gb.sp=1;
     try{if(nx&&KONZ[nx]){const Y=newX();Y.B.sp=1;KONZ[nx](Y);const V=vermessen([g],F),V1=vermessen([Y.B.geo()],F),roh=rohbau(gb,V,V1);V.plus(V1);massGeruest(gb,V,{dach:1,lager:1,ziel:st+1,holz:/molk|raeuch|einm|web|schmiede|muehle/.test(n)?2:99});if(st===2){const E=V.mass(1.15,12);let bx=null;for(let u=E.x0+.4;u<E.x1-.4;u+=.12)for(let w=E.z0+.4;w<E.z1-.4;w+=.12){const h=V.top(u,w)-Math.abs(u-(E.x0+E.x1)/2)*.02-Math.abs(w-E.z1)*.45;if(!bx||h>bx[1])bx=[u,h,w]}if(bx)richtkranz(gb,bx[0],V.top(bx[0],bx[2]),bx[2],1)}}
      else if(!nx){const V=vermessen([g],F);rohbau(gb,vermessen([],F),V);massGeruest(gb,V,{dach:0,lager:1,ziel:1,holz:99})}const q=gb.geo();q.translate(x,0,z);b.list.push(q)}catch(e){console.warn('Geruest',k,e.message)}}
    g.translate(x,0,z);b.list.push(g)});D.kahl.push([x,z,7,7]);D.aoR.push({x,z,w:7,d:6,amt:.45});D.dirtC.push({x,z:z+3.5,r:4.5,amt:.6})})}
 function bExtras(D,a){if(a==='dorf'){const d0=LAYOUT.D;blockR(D,d0+10,16,9.4,4.2);blockR(D,d0-11,15.6,10,5.4);D.kahl=[[d0+10,16,9.4,4.2],[d0-11,15.6,10,5.2]]}if(a==='hof'){blockR(D,49.5,-6,19,13);blockR(D,43.8,-.2,4.8,4.2);D.kahl=[[43.8,-.2,4.6,4],[52,-7,14,8]]}if(a==='hof'&&/[?&]konzept/.test(location.search))konzeptHof(D);if(a==='hof'&&VERF>0)verfall(D);if(a==='hof'&&WILD)(WILD3?vollWild:/wildnis=2/.test(location.search)?mustertafel:wildnis)(D);const B=new Bd();if(a==='hof'){lantern(B,12.8,2.6,-11.2,true);D.lamps.push({x:12.8,y:2.8,z:-11.2,pole:1});pool(D,12.8,-10.6,3.4,1);blockC(D,12.8,-11.2,.3);
   B.cyl(.06,.06,1.1,C.wd2,-7.6,0,38.4,6);B.box(.42,.36,.55,C.gn,-7.6,1.05,38.4,0,.85,.06);B.box(.06,.25,.05,C.rd,-7.36,1.2,38.2);blockC(D,-7.6,38.4,.3);
   B.blob(.5,C.lf,-12.1,.35,-13.2,1.2,.9,1,1.05,.2,4);B.blob(.4,C.lf,-12,.3,-14.6,1.1,.8,1,.95,.2,5);jahr(D,b=>flowers(b,-12.9,-11.4,-12.3,-11.1,8,5));blockC(D,-12.1,-13.2,.8);blockC(D,-12,-14.6,.6)}
  else if(a==='wald'){waldLeben(D);B.sub(LAYOUT.W+14,0,30,-.5,b=>{for(const[x,z]of[[-.7,-.7],[.7,-.7],[-.7,.7],[.7,.7]])b.boxC(.14,4.3,.14,C.wd2,x*.8,2.1,z*.8,z*.08,0,-x*.08,1);b.box(1.6,.12,1.6,C.wd2,0,3.2,0,0,1);
    b.box(1.5,.7,.08,C.wd,0,3.3,.72,0,1);b.box(.08,.7,1.5,C.wd,.72,3.3,0,0,1);b.box(.08,.7,1.5,C.wd,-.72,3.3,0,0,1);gableZ(b,0,4.3,0,1.7,1.7,.6,null,1,C.wd2,1,.15,{step:.35});
    for(let i=0;i<9;i++)b.box(.9,.06,.08,C.wd,.95,.25+i*.38,1.2-i*.15,0,1);for(const s of[-1,1])b.boxC(.08,3.7,.08,C.wd2,.95+s*.45,1.8,.6,.4,0,0,1)});blockC(D,LAYOUT.W+14,30,1.4);
   lantern(B,LAYOUT.W+3.2,2.2,32.4,true);D.lamps.push({x:LAYOUT.W+3.2,y:2.4,z:32.4,pole:1});pool(D,LAYOUT.W+3.2,32.4,3,.9);blockC(D,LAYOUT.W+3.2,32.4,.3)}
  D.base.list.push(...B.list);B.list=[]}

 /* ---------- DORF HÖVELKAMP, HEINZ’ HOF, LANDSCHAFT, INVESTITIONEN ---------- */
 function winShut(B,x,y,z,w=1,h=1.1,p=C.gn,t=[.75,.78,.7]){B.box(w+.22,h+.22,.12,C.wh,x,y-h/2-.11,z,0,[.82,.8,.74]);for(const s of[-1,1]){B.box(w/2-.02,h,.08,p,x+s*w/4,y-h/2,z+.08,0,t,.02);B.box(w/2-.1,.06,.1,p,x+s*w/4,y-.12,z+.12,0,t.map(v=>v*.8))}}
 // Allgemeines Dorfhaus: Klinker oder weißer Putz, optional Fachwerk, 1–2 Fensterreihen, Satteldach, Schornstein
 // ===== DORFHÄUSER: Klinker oder Fachwerk mit Sandsteinecken, Ziegeldach, Fenstern auf allen Seiten =====
 // Bau (bleibt gleich) und Schmuck je Jahreszeit sind getrennt: o.teil 'bau' | 'schmuck' | nichts = beides
 // Sprossenfenster ohne Blumenkasten, mit Sandsteinbogen und Läden
 function fen(B,x,y,z,w=.95,h=1.15,o={}){const zu=o.zu;B.box(w+.2,h+.2,.12,C.wh,x,y-h/2-.1,z,0,zu?[.84,.82,.76]:1,.02);
  if(zu){for(const s of[-1,1]){B.box(w/2-.02,h,.08,o.lp??C.gn,x+s*w/4,y-h/2,z+.07,0,[.72,.76,.68],.02);for(let i=0;i<5;i++)B.box(w/2-.12,.04,.03,o.lp??C.gn,x+s*w/4,y-h/2+.12+i*h/5,z+.12,0,[.56,.6,.54])}}
  else{B.box(w,h,.1,C.gl,x,y-h/2,z+.035,0,TI.blue);B.box(.06,h,.15,C.wh,x,y-h/2,z+.04);for(const f of[-1/6,1/6])B.box(w,.05,.15,C.wh,x,y+f*h-.03,z+.04);
   B.boxC(w*.36,h*.34,.02,C.wh,x-w*.29,y+h*.31,z+.092,0,0,0,[1,.95,.9],.01);B.boxC(w*.36,h*.34,.02,C.wh,x+w*.29,y+h*.31,z+.092,0,0,0,[1,.95,.9],.01)}
  if(o.bogen){const n=5;for(let i=0;i<n;i++){const u=(i-(n-1)/2)/(n-1);B.boxC(w*.29,.24,.13,o.bogen===2?C.br:C.sn,x+u*w*1.18,y+h/2+.24-Math.abs(u)*.13,z+.02,0,0,-u*.5,i===2?[1.14,1.05,.92]:o.bogen===2?[.8,.7,.68]:[1.02,.95,.84],.03)}}
  B.boxC(w+.4,.1,.28,C.sn,x,y-h/2-.13,z+.1,0,0,0,[1.08,1.02,.9],.03);
  if(o.laden&&!zu)for(const s of[-1,1]){const lx=x+s*(w*.75+.14);B.box(w*.48,h+.12,.07,o.lp??C.gn,lx,y-h/2-.06,z+.03,0,o.lt||1,.02);for(let i=0;i<6;i++)B.box(w*.34,.035,.03,o.lp??C.gn,lx,y-h/2+.06+i*h/6,z+.075,0,[.72,.76,.72])}}
 // Blumenkasten passend zur Jahreszeit
 function kasten(B,x,y,z,w=1.05){B.box(w,.22,.28,C.wd2,x,y,z,0,[1.05,.9,.8],.04);const n=Math.round(w/.2);for(let k=0;k<n;k++){const ox=x-w/2+.12+k*(w-.24)/(n-1),f=flor(k);
   if(SEA==='winter'){B.cone(.12,.25,C.lf,ox,y+.18,z,7,k%2?[.42,.68,.5]:[.36,.6,.45]);if(k%2)B.orb(.045,C.rd,ox+.04,y+.3,z+.1,1,1,1,1,6);continue}
   B.orb(.12,C.lf,ox,y+.25,z+.02,1,.8,1,LAUB(),7);B.orb(.075,f[0],ox+.03,y+.37,z+.05,1,1,1,f[1],7);B.orb(.055,f[0],ox-.06,y+.3,z+.12,1,1,1,f[1],6);if(k%2)B.orb(.08,C.lf,ox,y+.06,z+.17,.9,1.5,.6,LAUB(),6)}}
 // Klinkerwand von vorn: einzelne dunklere und hellere Steine, Sandsteinecken
 function wandfein(B,w,h,z,sd,eck=1,dichte=.13){klinker(B,w-.5,h,0,0,z,sd,dichte);if(eck)for(const s of[-1,1])for(let y=0,i=0;y<h-.2;y+=.42,i++)B.box(i%2?.34:.52,.38,.07,C.sn,s*(w/2-(i%2?.17:.26)+.02),y+.02,z,0,[1.04+(i%3)*.04,.97+(i%3)*.03,.86],.03)}
 // Fachwerk einer Wand: Ständer, Riegel, Streben
 function fachwand(B,w,h,z,n,o={}){const bm=C.dk,bt=[.85,.78,.72],st=w/n;for(const y of o.y||[0,h*.5,h-.1])B.box(w+.06,.2,.12,bm,0,y,z,0,bt,.02);for(let i=0;i<=n;i++)B.box(.2,h,.13,bm,-w/2+i*st,0,z,0,bt,.02);
  for(const s of[-1,1]){const x=s*(w/2-st/2),hh=h*.5;B.boxC(Math.hypot(st,hh)-.1,.15,.11,bm,x,h*.25,z,0,0,s*Math.atan2(hh,st),bt,.02)}}
 function giebelfach(B,w,rise,z){const bm=C.dk,bt=[.85,.78,.72];B.box(w*.62,.17,.12,bm,0,rise*.34,z,0,bt,.02);B.box(.18,rise*.92,.12,bm,0,0,z,0,bt,.02);for(const s of[-1,1]){B.box(.15,rise*.38,.12,bm,s*w*.25,0,z,0,bt,.02);B.boxC(rise*.62,.14,.11,bm,s*w*.12,rise*.5,z,0,0,s*.95,bt,.02)}}
 // Haustür mit Rahmen, Oberlicht, Kassetten und Stufen
 function haustuer(B,x,z,p=C.gn,t=1,o={}){const h=2.15,w=o.w||1.15,D=Array.isArray(t)?t:[t,t,t],k=q=>D.map(v=>v*q);B.box(w+.36,h+.62,.12,C.wh,x,.26,z-.01,0,1,.02);B.box(w,h,.1,p,x,.28,z+.05,0,t,.02);B.box(w,.36,.08,C.gl,x,h+.36,z+.05,0,TI.cream);for(const s of[-1,0,1])B.box(.04,.36,.1,C.wh,x+s*w*.28,h+.36,z+.06);
  for(const s of[-1,1]){B.box(w*.36,.74,.05,p,x+s*w*.23,.44,z+.1,0,k(.78),.02);B.box(w*.36,.7,.05,p,x+s*w*.23,1.42,z+.1,0,k(1.16),.02)}B.orb(.055,C.st,x+w*.38,1.28,z+.14,1,1,1,[1.2,1,.5],8);
  B.boxC(w+.62,.16,.3,C.sn,x,h+.98,z+.08,0,0,0,[1.08,1.02,.9],.04);B.box(w+.95,.14,.95,C.sn,x,0,z+.42,0,.86,.03);B.box(w+.5,.14,.6,C.sn,x,.13,z+.28,0,.94,.03)}
 // Schornstein mit Kragen und Kappe
 function esse(B,x,y,z,h=1.7){B.box(.72,h,.72,C.br,x,y,z,0,.92,.03);for(let j=0;j<Math.floor(h/.3);j++)B.box(.74,.02,.74,C.sn,x,y+.18+j*.3,z,0,[1,.92,.84]);B.box(.9,.16,.9,C.br,x,y+h-.1,z,0,.72,.03);B.box(1,.1,1,C.sn,x,y+h+.06,z,0,.9,.03);B.cyl(.2,.22,.3,C.rf,x,y+h+.14,z,10,.8)}
 function townHouse(X,o){X.B.sp=1;const B=X.B,w=o.w,d=o.d,H=o.H||3.4,rise=o.rise||3,fz=d/2,open=o.open!==false,br=o.wall!=='white',wp=br?C.br:C.wh,wt=br?(o.wt||[1,.95,.92]).map((v,i)=>v*[.8,.98,1.02][i]):(o.wt||[1,.97,.9]),dx=o.doorX||0,nW=o.nW||2,Y0=.25,OV=.5;
  const roof=o.roofP??C.rf,rt=o.roofT||(roof===C.rf?[.76,.86,.86]:[.85,.9,1]),xs=[];for(let i=0;i<nW;i++)xs.push(-w/2+(i+.5)*w/nW);const vorn=xs.filter(x=>Math.abs(x-dx)>1.25),hin=xs.filter(x=>Math.abs(x+dx)>1.25),lo={laden:!!o.shut&&w/nW>2.05,lp:o.lp,lt:o.lt,bogen:br?1:0,zu:!open},side=o.sides||[-d/4,d/4];
  const flach=(ry,off,fn,y=0)=>B.sub(Math.sin(ry)*off,y,Math.cos(ry)*off,ry,fn);
  if(o.teil!=='schmuck'){
   B.box(w+.34,.42,d+.34,C.sn,0,-.12,0,0,.78,.06);B.box(w,H,d,wp,0,Y0,0,0,wt,.03);gableZ(B,0,H+Y0,0,w,d,rise,wp,wt,roof,rt,OV,{barge:C.wh,wulst:roof===C.wd2?0:.5,step:.42});
   for(const[ry,off,ww,sd]of[[0,fz,w,3],[Math.PI,fz,w,5],[Math.PI/2,w/2,d,7],[-Math.PI/2,w/2,d,9]])flach(ry,off,b=>{if(o.fach)fachwand(b,ww,H,.03,Math.max(3,Math.round(ww/1.6)));else if(br)wandfein(b,ww,H,.02,sd+w*3|0);
     else for(const s of[-1,1])for(let y=0,i=0;y<H-.2;y+=.5,i++)b.box(i%2?.3:.46,.44,.06,C.sn,s*(ww/2-(i%2?.15:.23)),y+.02,.02,0,[1.06,1,.88],.03)},Y0);
   for(const s of[1,-1])flach(s>0?0:Math.PI,fz,b=>{if(o.fach){giebelfach(b,w-.4,rise-.3,.03)}else if(br){b.box(w,.12,.1,C.sn,0,-.06,.02,0,[1.06,1,.88],.02);klinker(b,w*.5,rise*.42,0,.1,.02,11,.16)}
     if(o.gWin!==0)for(const q of[-1,1])fen(b,q*.62,rise*.36,.05,.58,.74,{zu:!open});if(o.luke!==0){b.cylC(.2,.2,.08,C.wh,0,rise*.72,.05,Math.PI/2,0,0,14,1);b.cylC(.14,.14,.1,C.gl,0,rise*.72,.06,Math.PI/2,0,0,12,TI.blue)}},H+Y0);
   // Dachrinnen mit Fallrohr
   for(const s of[-1,1])B.sub(s*(w/2+Math.cos(Math.atan2(rise,w/2))*OV+.06),0,0,s*Math.PI/2,b=>rinne(b,d+OV*1.6,0,H+Y0-Math.sin(Math.atan2(rise,w/2))*OV+.1,0,0));
   for(const s of[-1,1])B.cylC(.06,.06,H-.1,C.sn,s*(w/2+.1),H/2+.2,fz-.2,0,0,0,8,[.8,.72,.62]);
   haustuer(B,dx,fz,o.doorP??C.gn,open?(o.doorT||1):[.72,.68,.62]);
   for(const x of vorn)fen(B,x,1.98,fz+.04,.92,1.15,lo);if(o.floors>1)for(const x of xs)fen(B,x,H-.42,fz+.04,.82,.98,{...lo,laden:false});
   flach(Math.PI,fz,b=>{for(const x of hin)fen(b,x,1.98,.04,.92,1.15,lo);if(hin.length<xs.length)haustuer(b,-dx,0,o.doorP??C.gn,open?(o.doorT||.92):[.72,.68,.62],{w:1});if(o.floors>1)for(const x of xs)fen(b,x,H-.42,.04,.82,.98,{...lo,laden:false})});
   for(const s of[-1,1])if(o.seite!==s)flach(s*Math.PI/2,w/2,b=>{for(const z of side)fen(b,z,1.98,.04,.88,1.1,{...lo,laden:o.shut&&d>6});if(o.floors>1)for(const z of side)fen(b,z,H-.42,.04,.8,.95,{...lo,laden:false})});
   if(o.chim!==false){const cy=H+rise*.5,cz=o.chimZ??-d/5,cx=o.chimX??w/4;esse(B,cx,cy,cz,rise*.5+.75);if(open)X.fx.smoke.push({x:cx,y:cy+rise*.5+1.3,z:cz,k:.7})}
   if(open&&o.lamp!==false){lantern(B,dx+1.02,2.35,fz+.3);B.box(.1,.1,.35,C.dk,dx+1.02,2.89,fz+.16);X.fx.lamps.push({x:dx+1.02,y:2.5,z:fz+.4});xPool(X,dx+.6,fz+1.6,2.8,.9)}
   X.h=H+rise+.3;xR(X,0,0,w+.4,d+.4);xAO(X,0,0,w+.7,d+.7,.7)}
  if(o.teil!=='bau'){
   if(open){if(o.boxes){for(const x of vorn)kasten(B,x,1.02,fz+.26,1.05);flach(Math.PI,fz,b=>{for(const x of hin)kasten(b,x,1.02,.26,1.05)});for(const s of[-1,1])if(o.seite!==s)flach(s*Math.PI/2,w/2,b=>{for(const z of side)kasten(b,z,1.04,.25,1)})}
    if(o.boxes&&o.floors>1){for(const x of xs)kasten(B,x,H-1.18,fz+.25,.95)}
    kranz(B,dx,1.98,fz+.2,.25);if(o.ecke!==0){saisonEcke(B,dx-1.35,fz+.75,w|0);kuebel(B,dx+1.5,fz+.72,(w*3)|0)}
    if(o.efeu!==0)efeu(B,(dx>0?-1:1)*(w/2-.3),.3,H*.8,fz+.1,w|0,1);
    if(SEA==='winter'){// Lichterkette am Giebel
     const n=15,a=Math.atan2(rise,w/2);for(const f of[1,-1])for(let i=0;i<n;i++){const u=(i+.5)/n*2-1,x=u*(w/2+.35),y=H+Y0+rise-Math.abs(u)*(rise+.35)-.18;B.orb(.07,i%2?C.st:C.gl,x,y+(i%2)*.04,f*(fz+OV+.06),1,1.2,1,i%2?[1.25,1.1,.5]:TI.cream,6)}}}
   if(o.teil==='schmuck')schneeDach(B,H+Y0,w,d,rise,OV)}}

 // Hängeschild an Eisenarm
 function ausleger(B,x,y,z,fn){B.boxC(.05,.05,.95,C.dk,x,y,z+.45,0,0,0,.7);B.boxC(.04,.5,.04,C.dk,x,y-.2,z+.12,-.7,0,0,.7);B.cylC(.012,.012,.2,C.dk,x,y-.12,z+.35,0,0,0,4,.7);B.cylC(.012,.012,.2,C.dk,x,y-.12,z+.75,0,0,0,4,.7);B.sub(x,y-.55,z+.55,Math.PI/2,fn)}
 // Runder Tisch mit Sonnenschirm und Stühlen (im Winter ohne Schirm, mit Feuerkorb)
 function biertisch(B,x,z,col,t=1,sd=0){B.cyl(.55,.55,.06,C.wd,x,.72,z,14,1.12);B.cyl(.06,.1,.72,C.wd2,x,0,z,8,1);for(let i=0;i<4;i++){const a=i*1.571+.6+sd,cx=x+Math.cos(a)*1,cz=z+Math.sin(a)*1;B.sub(cx,0,cz,-a-Math.PI/2,b=>{b.box(.42,.05,.4,C.wd,0,.42,0,0,1.02,.02);b.box(.42,.5,.05,C.wd,0,.47,-.19,0,.95,.02);for(const u of[-.17,.17])for(const v of[-.16,.16])b.box(.05,.42,.05,C.wd2,u,0,v)})}
  if(SEA==='winter')return;for(const[u,v]of[[.18,.1],[-.2,.12],[.02,-.24]]){B.cyl(.06,.05,.2,C.st,x+u,.78,z+v,9,[1.15,.95,.4]);B.cyl(.062,.062,.05,C.wh,x+u,.97,z+v,9,1)}
  B.cylC(.025,.025,2.4,C.wd2,x,1.5,z,0,0,0,6,1);for(let i=0;i<8;i++){const g=new THREE.CylinderGeometry(.03,1.35,.52,2,1,true,i*Math.PI/4,Math.PI/4+.002),g2=g.clone();for(let k=0,ix=g2.index.array;k<ix.length;k+=3){const u=ix[k];ix[k]=ix[k+1];ix[k+1]=u}g2.computeVertexNormals();for(const e of[g,g2])B.g(e,i%2?C.wh:col,x,2.48,z,0,0,0,1,1,1,i%2?1:t)}B.orb(.07,C.st,x,2.74,z,1,1,1,1,8)}
 // BÄCKEREI: Fachwerk über zwei Etagen, Schaufenster, Markise, Brezelschild, Mehlsäcke
 function bBaeckerei(X,open){const fz=3.5,B=X.B,T=(q)=>townHouse(X,{w:9,d:7,H:5.2,floors:2,rise:3.3,wall:'white',wt:[1,.95,.86],fach:true,open,doorX:-2.6,doorP:C.wd,doorT:[1.1,.95,.8],nW:3,boxes:1,shut:0,teil:q,ecke:0,chimX:2.4,chimZ:-1.4});
  T();
  // Schaufenster überdeckt die beiden rechten Fenster unten
  B.box(4.7,2.15,.16,C.wd2,1.65,.3,fz+.05,0,open?[1.15,.75,.55]:[.75,.68,.6],.04);
  if(open){B.box(4.3,1.35,.1,C.gl,1.65,.85,fz+.1,0,TI.cream);for(const u of[-.72,.72])B.box(.08,1.35,.14,C.wd2,1.65+u,.85,fz+.1,0,[1.15,.75,.55]);B.box(4.5,.09,.5,C.wd,1.65,.8,fz+.3,0,1.05,.02);
   for(let i=0;i<9;i++)laib(B,-.2+i*.46,.89,fz+.34,.9+(i%3)*.12,i%2);for(const[x,z]of[[-.1,0],[.9,.02],[2.2,0],[3.4,.02]])B.g(new THREE.TorusGeometry(.13,.045,6,12),C.wd,x,1.42,fz+.2+z,0,0,.4,1,.85,1,[1.05,.72,.4]);
   for(let i=0;i<10;i++)B.boxC(.48,.05,1.15,i%2?C.wh:C.rd,-.5+i*.478,2.62,fz+.6,.36,0,0,i%2?1:[1,.95,.95],.01);for(let i=0;i<10;i++)B.cylC(.24,.24,.05,i%2?C.wh:C.rd,-.5+i*.478,2.42,fz+1.13,Math.PI/2,0,0,12,i%2?.97:.92);
   shopSign(X,6,1.65,3.42,fz+.1,2.9,.62);
   ausleger(B,-4.05,3.5,fz,b=>{b.g(new THREE.TorusGeometry(.24,.06,7,16),C.wd,0,0,0,0,0,0,1,.9,1,[1.15,.72,.3]);b.boxC(.4,.08,.08,C.wd,.05,-.02,0,0,0,.7,[1.15,.72,.3],.03);b.boxC(.4,.08,.08,C.wd,-.05,-.02,0,0,0,-.7,[1.15,.72,.3],.03)});
   // Mehlsäcke und Korb mit Broten vor dem Haus
   sack(B,4.15,fz+.7,.3,.9);sack(B,4.0,fz+1.15,-.4,.75);B.cyl(.34,.27,.42,C.wd,-.95,0,fz+1.05,12,[1.15,1,.75]);for(let i=0;i<4;i++)B.cylC(.055,.055,.7,C.wd,-.95+(i-1.5)*.11,.55,fz+1.05+(i%2)*.1,.25*(i%2?1:-1),0,.18*(i-1.5),8,[1.12,.85,.5]);kuebel(B,.05,fz+1.1,4)}
  else{for(let i=0;i<9;i++)B.box(.46,1.5,.07,C.wd2,-.2+i*.462,.8,fz+.14,0,[.78+(i%3)*.08,.7+(i%3)*.06,.62],.02);B.boxC(3.4,.18,.07,C.wd,1.65,1.5,fz+.2,0,0,.16,[.8,.72,.62],.02);signQuad(X.signs,10,2.3,.62,1.65,1.95,fz+.24,0);nettles(B,-4.4,4.4,fz+.7,fz+1.3,5,62)}}
 // GASTHAUS „ZUR LINDE“: Vorn der Eingang zur Straße, hinten (zur Kamera) der Biergarten mit Schirmen
 function bKneipe(X,open){const w=10,fz=4,B=X.B;townHouse(X,{w,d:8,H:3.9,rise:3.7,wall:'brick',wt:[.94,.86,.84],open,doorX:0,doorP:C.wd2,doorT:[1.15,.8,.6],nW:4,boxes:1,shut:1,lp:C.gn,lt:[.7,1,.75],ecke:0,chimX:-2.6});
  if(open){shopSign(X,7,0,3.72,fz+.1,2.8,.62);lantern(B,-1.05,2.35,fz+.3);X.fx.lamps.push({x:-1.05,y:2.5,z:fz+.4});
   ausleger(B,-4.4,3.3,fz,b=>{b.cylC(.3,.3,.07,C.wd,0,0,0,Math.PI/2,0,0,16,[1.1,.85,.6]);b.orb(.17,C.lf,0,.04,.04,1,1.1,.3,1.1,8);b.orb(.17,C.lf,0,.04,-.04,1,1.1,.3,1.1,8);b.box(.05,.16,.1,C.wd2,0,-.24,0)});
   B.sub(0,0,-fz,Math.PI,b=>{// Biergarten: Holzdeck, Tische, Theke, Lichterketten
    b.box(8.8,.1,3.4,C.wd,0,0,2,0,[1.05,.92,.75],.02);for(let i=0;i<15;i++)b.box(.03,.012,3.4,C.dk,-4.2+i*.6,.1,2,0,.7);
    biertisch(b,-3,2.1,C.gn,[.8,1.1,.8],0);biertisch(b,.1,2.35,C.rd,[1,.95,.95],.5);
    b.box(1.9,.95,.6,C.wd2,3.2,.1,1.2,0,[1.15,.8,.6],.04);b.box(2.1,.08,.8,C.wd,3.2,1.05,1.2,0,1.15,.03);b.cylC(.3,.3,.5,C.wd,3.75,1.42,1.2,Math.PI/2,0,0,14,[1.1,.85,.6]);for(const q of[-.17,.17])b.cylC(.31,.31,.04,C.dk,3.75,1.42,1.2+q,Math.PI/2,0,0,14,.8);for(let i=0;i<4;i++){b.cyl(.06,.05,.2,C.st,2.6+i*.18,1.13,1.25,9,[1.15,.95,.4]);b.cyl(.062,.062,.05,C.wh,2.6+i*.18,1.32,1.25,9,1)}
    for(let i=0;i<3;i++)b.cylC(.34,.34,.72,C.wd,-4.55+(i===2?.0:0),.34+(i===2?.66:0),1+(i%2)*.76+(i===2?.38:0),0,0,Math.PI/2,14,[1.05,.88,.68]);
    for(const x of[-4.3,0,4.3]){b.cyl(.05,.06,2.9,C.wd2,x,0,3.65,7,1);b.orb(.09,C.st,x,2.95,3.65,1,1,1,1,7)}
    for(const[a,e]of[[-4.3,0],[0,4.3]])for(let i=1;i<10;i++){const u=i/10,x=a+(e-a)*u,y=2.85-Math.sin(u*Math.PI)*.42;b.boxC(.46,.015,.015,C.dk,x,y+.07,3.65,0,0,-Math.cos(u*Math.PI)*.28,.6);b.orb(.065,C.gl,x,y,3.65,1,1.25,1,TI.cream,7)}
    for(let i=0;i<9;i++){if(i===4)continue;const x=-4.2+i*1.05;b.box(.95,.42,.42,C.wd2,x,0,3.72,0,[1.05,.85,.7],.03);for(let k=0;k<3;k++){const f=flor(i+k);if(SEA==='winter')b.cone(.15,.36,C.lf,x-.28+k*.28,.4,3.72,7,[.4,.66,.48]);else{b.orb(.17,C.lf,x-.28+k*.28,.5,3.72,1,.85,1,LAUB(),7);b.orb(.075,f[0],x-.26+k*.28,.64,3.76,1,1,1,f[1],6)}}}
    if(SEA==='winter'){b.cyl(.32,.22,.45,C.dk,.1,.12,1.1,10,.8);for(let i=0;i<4;i++)b.boxC(.09,.5,.09,C.wd2,.1+Math.cos(i*1.57)*.09,.55,1.1+Math.sin(i*1.57)*.09,Math.sin(i*1.57)*.4,0,-Math.cos(i*1.57)*.4,1);b.orb(.16,C.st,.1,.62,1.1,1,1.4,1,[1.4,.75,.2],8)}});
   xR(X,0,-fz-2,9.2,3.9)}
  else{signQuad(X.signs,10,2.3,.62,0,3.3,fz+.16,0);B.cylC(.35,.35,.7,C.wd,w/2+.9,.35,fz-.3,0,.4,Math.PI/2,12,[.8,.72,.6]);nettles(B,-5,5,fz+.4,fz+1.3,5,64);
   B.sub(0,0,-fz,Math.PI,b=>{// verlassener Biergarten: umgekippte Stühle, zugewachsen
    nettles(b,-4.5,4.5,.6,2.6,9,66);b.cyl(.55,.55,.06,C.wd,-2.4,.4,1.8,12,[.8,.74,.68]);b.cyl(.06,.1,.4,C.wd2,-2.4,0,1.8,8,.85);b.boxC(.42,.05,.4,C.wd,-1.2,.2,2,1.3,.4,0,[.8,.74,.68],.02);b.cylC(.34,.34,.72,C.wd,3.6,.34,1.2,0,.5,Math.PI/2,12,[.75,.7,.62]);boards(b,-.5,2.6,1.2,2.4,5,67)})}}
 // Treppengiebel aus Sandstein: Stufen mit Abdeckplatten und Kugeln
 function treppengiebel(B,w,y0,z,rise,n,dicke=.5){const st=rise/n;for(let i=0;i<n;i++){const ww=w*(1-i/n)-.1;B.box(ww,st+.02,dicke,C.sn,0,y0+i*st,z,0,[1.16,1.1,.96],.03);const nx=w*(1-(i+1)/n)-.1;for(const s of[-1,1]){const pw=(ww-(i<n-1?nx:0))/2+.12;if(i<n-1){B.box(pw+.12,.14,dicke+.18,C.sn,s*(ww/2-pw/2+.06),y0+(i+1)*st,z,0,[1.02,.95,.82],.03);B.orb(.13,C.sn,s*(ww/2-.18),y0+(i+1)*st+.24,z,1,1.1,1,[1.1,1.03,.88],10)}}}
  B.box(w/n+.14,.16,dicke+.2,C.sn,0,y0+rise,z,0,[1.02,.95,.82],.03)}
 function bRathaus(X){const w=11,fz=4,B=X.B,H=5.6;townHouse(X,{w,d:8,H,floors:2,rise:3.8,wall:'white',wt:[1,.97,.9],open:true,doorX:0,doorP:C.wd2,doorT:[1.1,.8,.62],nW:4,roofP:C.sl,roofT:[.85,.9,1],gWin:0,luke:0,chim:false,boxes:0,ecke:0,efeu:0,lamp:false});
  treppengiebel(B,w+.3,H+.25,fz+.02,4.5,5);treppengiebel(B,w+.3,H+.25,-fz-.02,4.5,5);
  for(const x of[-3.6,-1.2,1.2,3.6]){}  // schlanke Bänder
  for(const y of[2.95,H+.1])B.box(w+.3,.16,.22,C.sn,0,y,fz+.08,0,[1.1,1.03,.88],.03);
  // Uhr, Wappen und Rundfenster im Giebel
  B.cylC(.72,.72,.14,C.sn,0,H+2.1,fz+.32,Math.PI/2,0,0,24,[1.05,.98,.84]);B.cylC(.58,.58,.16,C.wh,0,H+2.1,fz+.33,Math.PI/2,0,0,24,1);for(let i=0;i<12;i++)B.boxC(.035,.1,.02,C.dk,Math.sin(i*.5236)*.48,H+2.1+Math.cos(i*.5236)*.48,fz+.43,0,0,-i*.5236,.6);B.boxC(.05,.42,.03,C.dk,.06,H+2.27,fz+.44,0,0,-.3,.6);B.boxC(.06,.3,.03,C.dk,-.1,H+2.18,fz+.44,0,0,.9,.6);
  for(const s of[-1,1])fen(B,s*2.3,H+1.15,fz+.3,.62,.85,{bogen:1});B.cylC(.24,.24,.1,C.gl,0,H+3.55,fz+.3,Math.PI/2,0,0,14,TI.blue);
  // Laube mit drei Bögen vor der Tür, darauf ein Balkon mit Blumen
  for(const x of[-2.2,-.8,.8,2.2]){B.box(.34,2.5,.34,C.sn,x,.15,fz+1.35,0,[1.12,1.05,.9],.04);B.box(.46,.16,.46,C.sn,x,2.3,fz+1.35,0,[1.02,.95,.82],.03)}
  for(const x of[-1.5,0,1.5])for(let i=0;i<7;i++){const u=Math.PI*(i+.5)/7,r=x?.55:.66;B.boxC(.27,.24,.3,C.sn,x+Math.cos(u)*r,2.42+Math.sin(u)*.42,fz+1.35,0,0,u-Math.PI/2,i===3?[1.2,1.12,.95]:[1.08,1,.86],.03)}
  B.box(5,.2,1.75,C.sn,0,2.86,fz+.8,0,[1.08,1.01,.87],.03);for(let i=0;i<=16;i++)B.cyl(.05,.06,.5,C.sn,-2.4+i*.3,3.06,fz+1.58,7,[1.12,1.05,.92]);for(const s of[-1,1])for(let i=0;i<4;i++)B.cyl(.05,.06,.5,C.sn,s*2.4,3.06,fz+.35+i*.32,7,[1.12,1.05,.92]);B.box(5.05,.1,.16,C.sn,0,3.56,fz+1.58,0,[1.05,.98,.85],.03);for(const s of[-1,1])B.box(.16,.1,1.35,C.sn,s*2.42,3.56,fz+.95,0,[1.05,.98,.85],.03);
  for(const x of[-1.6,0,1.6])kasten(B,x,3.3,fz+1.8,1.3);haustuer(B,0,fz+.02,C.wd2,[1.1,.8,.62],{w:1.5});
  B.box(5.4,.14,2.1,C.sn,0,0,fz+1,0,.85,.03);B.box(4.8,.14,1.5,C.sn,0,.0,fz+2.05,0,.8,.03);
  shopSign(X,8,0,4.25,fz+.14,2.3,.55);lantern(B,-1.1,2.35,fz+.35);X.fx.lamps.push({x:-1.1,y:2.45,z:fz+.5},{x:1.1,y:2.45,z:fz+.5});lantern(B,1.1,2.35,fz+.35);xPool(X,0,fz+2.2,3.4,1);
  for(const x of[-4.35,4.35])kasten(B,x,1.02,fz+.26,1.1);for(const s of[-1,1])kuebel(B,s*3.1,fz+1.7,s+4);
  // Dachreiter mit Glocke
  B.box(1.1,1.2,1.1,C.wh,0,H+3.7,-1.2,0,[1,.97,.9],.03);for(const s of[-1,1])for(const u of[-1,1])B.box(.12,1,.12,C.wh,s*.42,H+4.9,-1.2+u*.42,0,1);B.orb(.24,C.st,0,H+5.35,-1.2,1,1.1,1,[1.1,.85,.35],10);B.cone(.95,1.5,C.gn,0,H+5.85,-1.2,8,[.62,1.05,.88]);B.orb(.1,C.st,0,H+7.4,-1.2,1,1,1,[1.25,1.05,.4],8);
  // Fahnen links und rechts
  for(const s of[-1,1]){B.cyl(.05,.07,6.4,C.wh,s*(w/2+1.1),0,fz+.9,8,.95);B.orb(.1,C.st,s*(w/2+1.1),6.45,fz+.9,1,1,1,[1.2,1,.4],8);for(let i=0;i<5;i++){const p=s>0?[C.gn,C.wh][i>1&&i<4?1:0]:[C.rd,C.wh][i%2];B.boxC(.26,.95-.02*i,.03,p,s*(w/2+1.1)+.17+i*.25,5.8-i*.03,fz+.9+Math.sin(i*1.3)*.07,0,Math.cos(i*1.3)*.35,0,p===C.gn?[.8,1.1,.8]:1)}xC(X,s*(w/2+1.1),fz+.9,.3)}
  if(SEA==='winter'){tanne(B,-4,fz+1.7,2.6);tanne(B,4,fz+1.7,2.6)}xR(X,0,fz+1.2,5.2,1.6);X.h=H+5}
 // SCHULE: Glockentürmchen, hinten der Schulhof mit Schaukel, Hüpfkästchen und Sandkiste
 function bSchule(X){const w=10,fz=3.5,B=X.B;townHouse(X,{w,d:7,H:4,rise:3.3,wall:'brick',wt:[1.05,.94,.9],open:true,doorX:0,doorP:C.gn,nW:5,boxes:0,ecke:0,chimX:-2.8,chimZ:1});
  B.box(1.1,1.5,1.1,C.wh,0,6.9,-.2,0,1,.03);for(const s of[-1,1])for(const u of[-1,1])B.box(.13,.95,.13,C.wh,s*.42,8.4,-.2+u*.42);B.box(1.2,.1,1.2,C.wh,0,8.35,-.2,0,.95,.02);B.orb(.26,C.st,0,8.85,-.2,1,1.1,1,[1.15,.9,.4],10);B.cone(.95,1.3,C.sl,0,9.35,-.2,4,[.85,.9,1]);B.orb(.09,C.st,0,10.7,-.2,1,1,1,[1.2,1,.4],8);
  shopSign(X,9,0,3.62,fz+.1,2.2,.55);for(const x of[-2.05,2.05,-4.1,4.1])if(Math.abs(x)>2)B.box(.1,.1,.02,C.st,x,.6,fz+.1);
  // gemalte Sonne und Hände an den Fenstern
  for(const[x,c]of[[-2,C.st],[2,C.rd],[4,C.gn],[-4,C.st]]){B.orb(.13,c,x,1.75,fz+.18,1,1,.2,1.1,10);B.orb(.09,c===C.st?C.rd:C.st,x+.2,2.1,fz+.18,1,1,.2,1,8)}
  B.sub(0,0,-fz,Math.PI,b=>{const S='winter';b.box(9.6,.05,5,C.sn,0,0,2.7,0,[1.24,1.14,1],.01);
   // Hüpfkästchen
   const K=[[0,0],[0,1],[-.5,2],[.5,2],[0,3],[-.5,4],[.5,4],[0,5]];K.forEach(([x,y],i)=>{const cx=-3.4+x*.62,cz=4.5-y*.62;b.box(.58,.012,.58,[C.wh,C.st,C.rd,C.wh][i%4],cx,.05,cz,0,i%4===3?[.3,.55,.9]:1.05);b.box(.48,.014,.48,C.sn,cx,.051,cz,0,[1.26,1.16,1.02])});
   // Schaukel
   for(const s of[-1,1])for(const u of[-1,1])b.boxC(.13,2.6,.13,C.wd,.6+s*1.4,1.25,2.9+u*.42,u*-.32,0,0,[1.1,.95,.75],.03);b.boxC(3.1,.15,.15,C.wd,.6,2.47,2.9,0,0,0,[1.1,.95,.75],.03);for(const[x,a,c]of[[.05,.22,C.rd],[1.15,-.12,C.gn]]){for(const q of[-.24,.24])b.boxC(.025,1.9,.025,C.so,x+q,1.52,2.9+Math.sin(a)*.95,a*-1,0,0,1.2);b.boxC(.6,.06,.26,c,x,.6,2.9+Math.sin(a)*1.9,-a,0,0,1,.02)}
   // Sandkiste mit Förmchen
   for(const[x,z,ww,dd]of[[3.5,1.7,1.9,.16],[3.5,3.5,1.9,.16],[2.6,2.6,.16,1.9],[4.4,2.6,.16,1.9]])b.box(ww,.26,dd,C.wd,x,0,z,0,[1.1,.95,.75],.03);if(SEA==='winter'){// Schneemann
     b.orb(.42,C.wh,3.5,.42,2.6,1,.92,1,1.03,12);b.orb(.3,C.wh,3.5,1.02,2.6,1,.95,1,1.03,12);b.orb(.21,C.wh,3.5,1.48,2.6,1,1,1,1.03,12);b.cone(.04,.24,C.rd,3.5,1.36,2.85,7,TI.orange,1.57);for(const q of[-.07,.07])b.orb(.025,C.dk,3.5+q,1.54,2.79,1,1,1,.4,6);b.cyl(.2,.2,.03,C.dk,3.5,1.64,2.6,12,.6);b.cyl(.13,.14,.24,C.dk,3.5,1.66,2.6,12,.6);b.g(new THREE.TorusGeometry(.2,.05,6,14),C.rd,3.5,1.27,2.6,Math.PI/2,0,0,1,1,1,1);for(const q of[-1,1])b.boxC(.6,.04,.04,C.wd2,3.5+q*.52,1.12,2.6,0,0,q*.5,1)}
   else{b.box(1.75,.16,1.75,C.st,3.5,0,2.6,0,[1.05,.92,.62],.03);b.cone(.24,.26,C.st,3.2,.15,2.3,9,[1.02,.9,.6]);b.cyl(.12,.09,.18,C.rd,3.8,.16,2.9,10,1);b.boxC(.3,.03,.1,C.gn,3.4,.2,3,0,.5,.2,1,.01)}
   // Zaun und Blumenbeet außen, Buntstifte als Pfosten
   for(let i=0;i<=12;i++){if(i>4&&i<8)continue;const x=-4.7+i*.783,c=[C.rd,C.st,C.gn,C.wh][i%4];b.cyl(.085,.085,.82,c,x,0,5.25,8,c===C.wh?[.25,.48,.85]:1);b.cone(.085,.16,C.wd,x,.82,5.25,8,1.2);b.cone(.035,.06,c,x,.93,5.25,6,c===C.wh?[.25,.48,.85]:1)}for(const s of[-1,1])for(const y of[.25,.55])b.box(3.1,.07,.06,C.wd,s*3.15,y,5.25,0,1.1,.02);
   for(let i=0;i<4;i++)b.g(new THREE.TorusGeometry(.32,.03,5,14),C.sn,-1.7+i*.5,.3,.85,0,Math.PI/2,0,1,1,1,.8)});
  fahrrad(B,-1.45,-fz-.95,Math.PI/2,[.5,.8,1.4]);
  xR(X,.6,-fz-2.9,3.2,.8);xR(X,-3.5,-fz-2.6,2,2);xR(X,-3.15,-fz-5.25,3.3,.3);xR(X,3.15,-fz-5.25,3.3,.3)}
 // HAUS TENBRINK (Alfons): Fachwerk mit Tomaten, Bohnenstangen und Bank
 function bAlfons(X){const B=X.B,fz=3.5;townHouse(X,{w:8,d:7,H:3.4,rise:3.4,wall:'white',wt:[1,.95,.85],fach:true,open:true,doorX:0,doorP:C.rd,doorT:[.95,.85,.85],nW:2,boxes:1,shut:1,lp:C.gn});
  for(const s of[-1,1]){B.box(2.5,.16,.8,C.so,s*2.55,0,fz+1.6,0,[.95,.9,.85],.05);for(let i=0;i<5;i++){const x=s*2.55-1+i*.5;if(SEA==='winter'){B.blob(.17,C.lf,x,.22,fz+1.6,1,.6,1,[.55,.75,.62],.2,i,0);continue}B.cylC(.022,.022,1.25,C.wd,x,.72,fz+1.6,0,0,0,5,1.15);for(let k=0;k<3;k++)B.blob(.2-k*.03,C.lf,x+(k%2?.05:-.05),.38+k*.3,fz+1.6,1,.9,1,LAUB(),.25,i+k*3,0);if(SEA!=='fruehling')for(let k=0;k<4;k++)B.orb(.075,C.rd,x+Math.cos(k*2+i)*.17,.36+k*.21,fz+1.68+Math.sin(k*2)*.08,1,.92,1,SEA==='herbst'&&k%2?TI.orange:1,8)}}
  for(const s of[-1,1])B.box(2.7,.08,.06,C.wd,s*2.55,.12,fz+2.02,0,1.1,.02)}
 // HEINZ’ HOF: großes Bauernhaus mit Deelentor, Stallflügel, Silo, Brunnen, Bauerngarten und Trecker-Unterstand
 function bHofHeinz(X){X.B.sp=1;const B=X.B,Y=newX(),w=9,d=8.4,fz=d/2,H=3.6,rise=4.1,ox=-2.2,oz=-.6;
  townHouse(Y,{w,d,H,rise,wall:'brick',wt:[.98,.9,.86],open:true,doorX:0,doorP:C.gn,nW:4,boxes:1,shut:1,lp:C.gn,ecke:0,efeu:1,chimX:-2.5,chimZ:-1.5});const b=Y.B;
  // Deelentor im Sandsteinbogen, weiß gerahmt
  b.box(2.5,2.75,.2,C.wh,0,.26,fz+.02,0,1,.02);for(let i=0;i<11;i++){const u=Math.PI*(i+.5)/11;b.boxC(.38,.32,.18,C.sn,Math.cos(u)*1.42,2.6+Math.sin(u)*.75,fz+.08,0,0,Math.atan2(Math.sin(u)*1.42,Math.cos(u)*.75)-Math.PI/2,i===5?[1.16,1.08,.94]:[1.04,.97,.85],.03)}for(const q of[-1,1])for(let y=0;y<6;y++)b.box(y%2?.3:.42,.4,.16,C.sn,q*1.44,.28+y*.4,fz+.06,0,[1.03+(y%2)*.06,.97,.86],.03);
  for(const q of[-1,1]){planks(b,1.12,2.5,.08,C.gn,q*.57,.3,fz+.14,5,[.8,1.08,.82]);b.boxC(.12,2.3,.05,C.wh,q*.57,1.5,fz+.2,0,0,q*.42,1,.02);b.box(1.1,.12,.05,C.wh,q*.57,.42,fz+.2,0,1,.02);b.box(1.1,.12,.05,C.wh,q*.57,2.5,fz+.2,0,1,.02)}
  // Pferdeköpfe am First
  for(const s of[-1,1])b.boxC(.14,1.15,.1,C.wh,s*.26,H+rise+.75,fz+.56,0,0,-s*.55,1,.03);for(const s of[-1,1])b.boxC(.34,.17,.1,C.wh,s*.62,H+rise+1.2,fz+.56,0,0,-s*.35,1,.04);
  const g=b.geo();g.translate(ox,0,oz);B.list.push(g);for(const k of['smoke','lamps','pools'])for(const p of Y.fx[k])X.fx[k].push({...p,x:p.x+ox,z:p.z+oz});
  // Stallflügel rechts, Bretter über Klinkersockel
  const sx=5.1,sz=-1;B.box(5.2,.9,6.2,C.br,sx,.1,sz,0,[.95,.88,.84],.03);B.box(5.1,2.1,6.1,C.wd,sx,1,sz,0,[1,.84,.66],.02);B.sub(sx,0,sz+3.1,0,q=>{planks(q,5,2.05,.07,C.wd,0,1.02,0,16,[1.05,.88,.7]);q.box(2.1,2.45,.12,C.wh,-.4,.15,.02,0,1,.02);for(const u of[-1,1]){planks(q,.92,2.25,.08,C.rd,-.4+u*.48,.2,.08,4,[.9,.8,.78]);q.boxC(.1,2.1,.05,C.wh,-.4+u*.48,1.3,.15,0,0,u*.4,1,.02)}fen(q,1.75,1.75,.06,.8,.8,{});fen(q,-2,1.75,.06,.6,.8,{})});
  B.sub(sx,3.1,sz,Math.PI/2,q=>gableZ(q,0,0,0,6.2,5.3,2,C.wd,[1,.84,.66],C.rf,[.76,.86,.86],.4,{barge:C.wh,wulst:.5,step:.42}));B.sub(sx+2.6,0,sz,Math.PI/2,q=>{for(const z of[-1.6,0,1.6])fen(q,z,1.8,.04,.8,.75,{});});
  B.sub(sx-.5,3.1,sz+3.2,0,q=>{q.box(1.2,1.1,.6,C.wd,0,.1,-.4,0,[1,.84,.66],.02);gableZ(q,0,1.15,-.5,1.3,1,.6,C.wd,[1,.84,.66],C.rf,[.76,.86,.86],.2,{barge:C.wh,step:.3});q.box(.8,.8,.08,C.dk,0,.25,-.08,0,.5);q.blob(.3,C.st,0,.35,-.02,1.2,.7,.5,[1.05,.95,.6],.25,3,1)});
  // Silo mit Kuppel
  {const x=7.5,z=-4.9;B.cyl(1.05,1.05,6,C.sn,x,0,z,18,[1.15,1.12,1.08]);for(let i=0;i<7;i++)B.cyl(1.08,1.08,.08,C.sn,x,.7+i*.85,z,18,.82);B.orb(1.06,C.rd,x,6,z,1,.8,1,[.95,.9,.9],16);B.orb(.12,C.st,x,6.95,z,1,1,1,1,8);for(const q of[-.17,.17])B.box(.04,5.8,.04,C.dk,x+q,.2,z+1.12);for(let i=0;i<14;i++)B.box(.36,.035,.035,C.dk,x,.5+i*.4,z+1.12);xC(X,x,z,1.2)}
  // Bauerngarten vorn links: vier Beete um einen Rosenbogen, Lattenzaun
  {const cx=-6.2,cz=fz+2.6;for(const[u,v]of[[-1,-.8],[1,-.8],[-1,.8],[1,.8]]){B.box(1.6,.16,1.2,C.so,cx+u,0,cz+v,0,[.95,.9,.85],.06);for(let i=0;i<6;i++){const x=cx+u-.55+(i%3)*.55,z=cz+v+(i>2?.28:-.28),f=flor(i+u+3);if(SEA==='winter')B.blob(.2,C.lf,x,.24,z,1,.55,1,[.5,.68,.6],.2,i,0);else if(u*v>0){B.blob(.24,C.lf,x,.3,z,1,.75,1,i%2?[.72,.95,.78]:[.9,1.08,.8],.28,i,1)}else{B.orb(.18,C.lf,x,.28,z,1,1,1,LAUB(),7);for(let k=0;k<3;k++)B.orb(.075,f[0],x+Math.cos(k*2.1)*.12,.46+(k%2)*.06,z+Math.sin(k*2.1)*.12,1,1,1,f[1],6)}}}
   for(let i=0;i<=12;i++){const x=cx-2.1+i*.35;if(Math.abs(x-cx)<.5)continue;B.box(.13,.72,.05,C.wh,x,0,cz+1.75,0,1,.01);B.cone(.09,.12,C.wh,x,.72,cz+1.75,4)}for(const s of[-1,1]){for(const y of[.2,.52])B.box(1.6,.07,.05,C.wh,cx+s*1.32,y,cz+1.72,0,.96);for(let i=0;i<=9;i++){const z=cz-1.5+i*.36;B.box(.05,.72,.13,C.wh,cx+s*2.12,0,z,0,1,.01);B.cone(.09,.12,C.wh,cx+s*2.12,.72,z,4)}for(const y of[.2,.52])B.box(.05,.07,3.3,C.wh,cx+s*2.1,y,cz+.1,0,.96)}
   for(const s of[-1,1])B.box(.09,2,.09,C.wh,cx+s*.55,0,cz+1.75);for(let i=0;i<11;i++){const u=Math.PI*i/10;B.blob(.19,EFEUP(i),cx+Math.cos(u)*.58,1.75+Math.sin(u)*.55,cz+1.75,1,1,.9,EFEU(i),.25,i,1);if(i%2&&SEA!=='winter'&&SEA!=='herbst')B.orb(.08,C.rd,cx+Math.cos(u)*.66,1.78+Math.sin(u)*.62,cz+1.92,1,1,1,TI.pink,7)}
   xR(X,cx,cz+.1,4.5,3.8)}
  // Brunnenpumpe, Milchkannen, Heukarre, Bank mit Katze
  B.sub(1.4,0,fz+1.6,.25,q=>{q.box(2.5,.12,1.4,C.wd,0,.75,0,0,1.05,.02);for(const s of[-1,1]){q.boxC(2.5,.4,.06,C.wd,0,1,s*.7,s*.2,0,0,.98,.02);for(const u of[-.75,.75]){q.cylC(.42,.42,.1,C.wd2,u,.42,s*.82,Math.PI/2,0,0,14,1);q.cylC(.09,.09,.16,C.dk,u,.42,s*.84,Math.PI/2,0,0,8,.8)}}q.boxC(1.6,.07,.07,C.wd,-1.9,.6,.3,0,0,.18,1);q.boxC(1.6,.07,.07,C.wd,-1.9,.6,-.3,0,0,.18,1);if(SEA==='winter'){for(let i=0;i<9;i++)q.cylC(.13,.13,1.2,C.wd,-.8+(i%5)*.36+(i>4?.18:0),1+(i>4?.24:0),0,Math.PI/2,0,0,9,RH[i%3])}else if(SEA==='herbst'){for(let i=0;i<7;i++)kuerbis(q,-.85+(i%4)*.55,(i>3?.3:-.25),.24+(i%3)*.04,.85)}else q.blob(.85,C.st,0,1.25,0,1.35,.65,.75,[1,.9,.55],.25,4,1)});
  kanne(B,6.9,2.8);kanne(B,7.35,3.05,.92);B.box(1.6,.08,.42,C.wd,-4.6,.42,fz+.15,0,1.05,.02);for(const s of[-.65,.65])B.box(.1,.42,.38,C.wd2,-4.6+s,0,fz+.15);
  B.orb(.17,C.dk,-4.3,.68,fz+.15,1.35,.9,.9,.75,10);B.orb(.12,C.dk,-4.05,.84,fz+.2,1,1,1,.75,10);for(const q of[-.05,.05])B.cone(.04,.08,C.dk,-4.05+q,.93,fz+.2,4,.7);  // Heinz’ Kater
  hofbaum(B,8.2,fz+1.2);
  X.h=9;X.fx.blk.length=0;xR(X,ox,oz,w+.4,d+.4);xR(X,sx,sz,5.5,6.5);xR(X,1.4,fz+1.6,3.4,2);xC(X,8.2,fz+1.2,.6);xAO(X,ox,oz,w+.7,d+.7,.7);xAO(X,sx,sz,5.6,6.6,.6);xDirt(X,1.5,fz+1.6,11,3.4,.55)}
 // kleiner Hofbaum aus Kugeln, je Jahreszeit
 function hofbaum(B,x,z,h=1){B.cylC(.16*h,.26*h,2.2*h,C.wd2,x,1.1*h,z,0,0,.04,9,[1,.9,.8]);for(let i=0;i<4;i++){const a=i*1.6;B.boxC(.13*h,1.2*h,.13*h,C.wd2,x+Math.cos(a)*.35*h,2.5*h,z+Math.sin(a)*.35*h,Math.sin(a)*.6,0,-Math.cos(a)*.6,[1,.9,.8],.04)}
  if(SEA==='winter'){for(let i=0;i<9;i++){const a=i*.7;B.boxC(.05*h,.9*h,.05*h,C.wd2,x+Math.cos(a)*.85*h,3.2*h+(i%3)*.2,z+Math.sin(a)*.85*h,Math.sin(a)*.8,0,-Math.cos(a)*.8,.95)}return}
  const p=SEA==='herbst'?C.st:C.lf,t=SEA==='herbst'?[1.1,.72,.3]:SEA==='fruehling'?[1.15,1.2,.85]:[.85,1.08,.75];for(let i=0;i<8;i++){const a=i*.9,r=i?.75*h:0;B.blob((.95-.06*(i%3))*h,p,x+Math.cos(a)*r,(3.1+(i%3)*.42)*h,z+Math.sin(a)*r,1,.85,1,t.map(v=>v*(.9+(i%3)*.09)),.18,i,2)}
  if(SEA!=='herbst')for(let i=0;i<14;i++){const a=i*2.4,b=-.3+(i%5)*.25;B.orb(.09*h,SEA==='fruehling'?C.wh:C.rd,x+Math.cos(a)*1.55*h*Math.cos(b),(3.4+Math.sin(b)*1.1)*h,z+Math.sin(a)*1.55*h*Math.cos(b),1,1,1,SEA==='fruehling'?[1,.9,.92]:1,7)}}
 // SCHÜTZENPLATZ: Festhalle mit Fahnen und Vogelstange
 function bSchuetzen(X){X.B.sp=1;const B=X.B,d=11;B.box(7,2.7,3.8,C.wd,-4.5,.1,-d/2+2,0,[1,.85,.7],.02);planks(B,6.9,2.6,.07,C.wd,-4.5,.12,-d/2+3.92,22,[1.05,.9,.72]);B.sub(-4.5,2.75,-d/2+2,Math.PI/2,b=>gableZ(b,0,0,0,3.9,7,1.5,C.wd,[1,.85,.7],C.rf,[.76,.86,.86],.45,{barge:C.wh,wulst:.5,step:.42}));
  B.box(2.6,2.3,.12,C.wh,-4.5,.1,-d/2+3.95,0,1,.02);for(const q of[-1,1]){planks(B,1.15,2.1,.08,C.gn,-4.5+q*.6,.15,-d/2+4.02,5,[.8,1.1,.82]);B.boxC(.1,1.95,.05,C.wh,-4.5+q*.6,1.2,-d/2+4.09,0,0,q*.5,1,.02)}for(const x of[-7,-2])fen(B,x,1.75,-d/2+3.97,.9,.9,{laden:1});
  for(let i=0;i<14;i++){const x=-7.8+i*.5;B.g(new THREE.ConeGeometry(.13,.3,3),[C.gn,C.wh][i%2],x,2.62-Math.sin(i/13*Math.PI)*.12,-d/2+4.35,Math.PI,0,0,1,1,.2,i%2?1:[.8,1.1,.8])}B.box(6.7,.02,.02,C.dk,-4.5,2.72,-d/2+4.35);
  // Vogelstange mit Holzvogel, Podest
  B.cyl(1,1.15,.4,C.sn,4,0,-1,14,.88);B.cyl(.11,.19,9,C.wd2,4,.3,-1,10,1.08);for(let i=0;i<4;i++)B.boxC(.09,2,.09,C.wd2,4+Math.cos(i*1.57+.78)*.6,1.1,-1+Math.sin(i*1.57+.78)*.6,Math.sin(i*1.57+.78)*.5,0,-Math.cos(i*1.57+.78)*.5,1,.02);
  B.sub(4,9.4,-1,.4,b=>{b.orb(.32,C.wd,0,0,0,1.5,.95,.85,[1.15,.85,.55],12);b.orb(.17,C.wd,.45,.28,0,1,1,1,[1.15,.85,.55],10);b.cone(.06,.16,C.st,.6,.24,0,6,1.1,0,-1.57);for(const s of[-1,1])b.boxC(.55,.07,.6,C.rd,-.02,.12,s*.5,s*-.35,0,.12,[.95,.9,.9],.03);b.boxC(.5,.07,.34,C.gn,-.6,.06,0,0,0,-.25,[.8,1.1,.8],.03);b.cyl(.09,.11,.1,C.st,.45,.42,0,8,[1.25,1.05,.4])});
  // zwei Festbänke und ein Scheibenstand
  for(const[x,z]of[[-5.4,1.6],[-2.6,1.9]]){B.box(2.2,.08,.7,C.wd,x,.74,z,0,1.1,.02);for(const s of[-1,1]){B.box(2.2,.07,.28,C.wd,x,.44,z+s*.72,0,1.05,.02);B.box(.08,.74,.6,C.wd2,x+s*.8,0,z);for(const u of[-1,1])B.box(.07,.44,.2,C.wd2,x+u*.8,0,z+s*.72)}}
  B.sub(7.3,0,-3.6,-.5,b=>{for(const s of[-1,1])b.boxC(.09,2.1,.09,C.wd2,s*.5,1,-.1,.12,0,s*.12,1);b.cylC(.72,.72,.12,C.wd,0,1.45,.06,Math.PI/2-.12,0,0,20,1.12);for(const[r,c,k]of[[.62,C.wh,.07],[.46,C.rd,.075],[.3,C.wh,.08],[.14,C.rd,.085]])b.cylC(r,r,.12,c,0,1.45,.06+k*.35,Math.PI/2-.12,0,0,18,1)});
  tufts(B,-8,8,-3.4,4,8,77);X.h=4;X.fx.blk.length=0;xR(X,-4.5,-d/2+2,7.4,4.2);xC(X,4,-1,1.2);xR(X,-4,1.75,5.4,2.2);xDirt(X,0,0,16,9,.25,1.5)}
 // KIRCHE ST. ANNA: Klinker mit Sandstein, Strebepfeiler, bunte Spitzbogenfenster, grüner Kupferhelm mit Wetterhahn
 function spitz(B,x,y,z,w,h,tint,rahmen=.16){const f=(ww,hh)=>{const s=new THREE.Shape(),a=ww/2;s.moveTo(-a,0);s.lineTo(a,0);s.lineTo(a,hh-ww);s.quadraticCurveTo(a,hh-ww*.35,0,hh);s.quadraticCurveTo(-a,hh-ww*.35,-a,hh-ww);s.closePath();return s};
  B.g(new THREE.ExtrudeGeometry(f(w+rahmen*2,h+rahmen*1.6),{depth:.1,bevelEnabled:false,curveSegments:8}),C.sn,x,y-rahmen,z,0,0,0,1,1,1,[1.1,1.03,.9]);B.g(new THREE.ExtrudeGeometry(f(w,h),{depth:.05,bevelEnabled:false,curveSegments:8}),tint===0?C.dk:C.gl,x,y,z+.09,0,0,0,1,1,1,tint||.6);
  if(tint){B.box(.05,h*.86,.05,C.dk,x,y,z+.14,0,.7);for(let k=1;k<4;k++)B.box(w,.04,.05,C.dk,x,y+k*h*.2,z+.14,0,.7);const G=[[C.rd,1],[C.st,1.05],[C.gn,1.1],[C.gl,[.7,.9,1.5]]];for(let k=0;k<6;k++){const g=G[(k*3+(x*2|0)+400)%4];B.box(w*.34,h*.13,.03,g[0],x+(k%2?.25:-.25)*w,y+.08+(k>>1)*h*.2,z+.135,0,g[1],.01)}}}
 function kircheBau(B){B.sp=1;const w=9,L=16,bt=[.76,.86,.86],Hs=5.6;B.box(w+.5,.5,L+.5,C.sn,0,-.1,0,0,.8,.05);B.box(w,Hs,L,C.br,0,.3,0,0,bt,.03);gableZ(B,0,Hs+.3,0,w,L,5.2,C.br,bt,C.sl,[.85,.9,1],.45,{barge:C.sn,wulst:.62,step:.46});
  for(const s of[-1,1])B.sub(s*w/2,0,0,s*Math.PI/2,b=>{klinker(b,L-.6,Hs,0,.3,.02,21+s,.12);b.box(L+.2,.2,.14,C.sn,0,Hs+.1,.04,0,[1.08,1,.87],.03);for(let i=0;i<5;i++){const x=-L/2+.35+i*(L-.7)/4;b.box(.62,3.6,.8,C.br,x,.2,.38,0,.92,.03);b.boxC(.72,.16,1.05,C.sn,x,3.95,.38,.55,0,0,[1.08,1,.87],.03);if(i<4)spitz(b,x+(L-.7)/8,1.5,.03,1.25,3.3,[.8,.92,1.25])}});
  const tz=L/2+1.7,T=4.4;B.box(T+.4,.6,T+.4,C.sn,0,-.1,tz,0,.82,.05);B.box(T,12.4,T,C.br,0,.2,tz,0,bt,.03);for(const y of[4.6,8.6,12.4])B.box(T+.3,.24,T+.3,C.sn,0,y,tz,0,[1.08,1,.87],.04);
  for(const ry of[0,Math.PI/2,Math.PI,-Math.PI/2])B.sub(Math.sin(ry)*T/2,0,tz+Math.cos(ry)*T/2,ry,b=>{klinker(b,T-.8,12,0,.3,.02,31+ry*3|0,.12);for(const s of[-1,1])for(let y=0,i=0;y<12;y+=.44,i++)b.box(i%2?.32:.5,.4,.07,C.sn,s*(T/2-(i%2?.16:.25)+.02),.3+y,.02,0,[1.04+(i%3)*.04,.98+(i%3)*.03,.86],.03);
   for(const s of[-1,1]){spitz(b,s*.8,9.2,.03,.85,2.4,0,.12);for(let k=0;k<6;k++)b.boxC(.8,.06,.14,C.wd2,s*.8,9.4+k*.26,.16,.5,0,0,.85)}
   if(ry!==Math.PI){b.cylC(.86,.86,.12,C.sn,0,7.4,.08,Math.PI/2,0,0,24,[1.1,1.03,.9]);b.cylC(.7,.7,.14,C.wh,0,7.4,.09,Math.PI/2,0,0,24,1);for(let i=0;i<12;i++)b.boxC(.04,.13,.02,C.dk,Math.sin(i*.5236)*.58,7.4+Math.cos(i*.5236)*.58,.175,0,0,-i*.5236,.6);b.boxC(.05,.5,.03,C.dk,.14,7.6,.19,0,0,-.6,.6);b.boxC(.06,.34,.03,C.dk,-.1,7.5,.19,0,0,.7,.6)}});
  spitz(B,0,5.1,tz+T/2+.03,.9,1.4,[.9,.8,1.2]);
  // Portal
  {const z=tz+T/2;spitz(B,0,.2,z+.02,2.1,3.5,0,.4);spitz(B,0,.2,z+.14,1.8,3.2,0,.18);for(const s of[-1,1]){planks(B,.8,2.1,.08,C.wd2,s*.42,.25,z+.3,4,[1.15,.85,.65]);for(const y of[.7,1.8])B.box(.66,.07,.03,C.dk,s*.42,y,z+.36,0,.6)}for(let i=0;i<3;i++)B.box(3.4-i*.4,.13,1.3-i*.35,C.sn,0,i*.11-.02,z+.65-i*.1,0,.86+i*.05,.03);for(const s of[-1,1]){lantern(B,s*1.75,2.5,z+.35)}}
  // Kupferhelm mit vier Ecktürmchen
  B.cone(3.25,7.6,C.gn,0,12.6,tz,8,[.62,1.1,.92]);for(let i=0;i<8;i++){const a=i*Math.PI/4;B.cylC(.05,.05,8.1,C.gn,Math.cos(a)*1.55,16.4,tz+Math.sin(a)*1.55,Math.sin(a)*-.41,0,Math.cos(a)*.41,5,[.5,.92,.78])}for(const s of[-1,1])for(const u of[-1,1]){B.box(.6,.7,.6,C.sn,s*1.85,12.6,tz+u*1.85,0,[1.08,1,.87],.03);B.cone(.48,1.5,C.gn,s*1.85,13.3,tz+u*1.85,4,[.62,1.1,.92]);B.orb(.09,C.st,s*1.85,14.85,tz+u*1.85,1,1,1,[1.25,1.05,.4],8)}
  B.orb(.2,C.st,0,20.25,tz,1,1,1,[1.25,1.05,.4],10);B.cyl(.045,.045,1.5,C.st,0,20.3,tz,6,[1.2,1,.4]);B.box(.7,.08,.08,C.st,0,21.1,tz,0,[1.2,1,.4]);B.sub(0,21.8,tz,.5,b=>{b.orb(.2,C.st,0,.1,0,1.4,.9,.4,[1.3,1.05,.4],10);b.orb(.11,C.st,.24,.3,0,1,1,.6,[1.3,1.05,.4],8);b.boxC(.1,.4,.06,C.st,-.3,.26,0,0,0,.5,[1.3,1.05,.4],.02);b.box(.1,.08,.03,C.rd,.24,.4,0)});
  esse(B,-3,Hs+2.2,-L/2+2.2,2.4)}
 function bKirche(d,D){const B=new Bd(),w=9,L=16,tz=L/2+1.7;kircheBau(B);D.base.put(B.geo(),d.x,d.z,d.rot||0);
  jahr(D,b=>{const q=new Bd();schneeDach(q,5.9,w,L,5.2,.45);const z=tz+2.2;for(const s of[-1,1]){kuebel(q,s*2.2,z+.9,s+2);efeu(q,s*1.95,.3,3.4,z+.12,s,1)}kranz(q,0,2.9,z+.34,.3);if(SEA==='winter')for(const s of[-1,1])tanne(q,s*3.6,z+.6,2.8);b.put(q.geo(),d.x,d.z,d.rot||0)});
  blockR(D,d.x,d.z,w+1.8,L+.6);blockR(D,d.x,d.z+tz,5,5);D.aoR.push({x:d.x,z:d.z+1,w:w+1,d:L+5,amt:.75})}
 // vier verschiedene Wohnhäuser, dazu Schmuck je Jahreszeit und etwas Leben im Garten
 const DHAUS=[{w:8.5,d:7,wall:'brick',nW:3,doorX:0,lp:C.gn,doorP:C.gn},{w:7.5,d:7,wall:'white',wt:[1,.95,.84],fach:true,nW:2,doorX:0,doorP:C.wd,doorT:[1.1,.95,.8],lp:C.rd,lt:[.8,.75,.75]},{w:8.5,d:7,wall:'brick',wt:[.9,.84,.84],nW:3,doorX:0,roofP:C.sl,doorP:C.rd,lp:C.gn},{w:7.5,d:7,wall:'white',wt:[1,.97,.9],fach:true,nW:2,doorX:0,roofP:C.sl,doorP:C.wh,doorT:[.2,.4,.68],lp:C.wh,lt:[.2,.4,.68]}];
 function bDorfhaus(d,D){const X=newX(),v=d.v|0,P={H:3.4,rise:3.3,open:true,boxes:1,shut:1,...DHAUS[v%4]},wo=g=>{g.applyMatrix4(_M.compose(_P.set(d.x,0,d.z),_Q.setFromAxisAngle(_Y,d.rot||0),_S.set(1,1,1)));return g};
  townHouse(X,{...P,teil:'bau'});
  X.B.sub(0,0,-P.d/2,Math.PI,b=>{// hinterm Haus: Bank, Holzstapel, Regentonne, Wäscheleine
   if(v===0){b.box(1.7,.08,.42,C.wd,-2.6,.42,.6,0,1.05,.02);for(const s of[-.65,.65])b.box(.1,.42,.38,C.wd2,-2.6+s,0,.6);b.cyl(.4,.36,.95,C.wd,3.8,0,.55,12,[1.05,.9,.72]);for(const y of[.18,.7])b.cyl(.41,.4,.06,C.dk,3.8,y,.55,12,.7)}
   else if(v===1){for(let i=0;i<14;i++)b.cylC(.13,.13,.7,C.wd,-2.9+(i%5)*.27+(i>4?.13:0)*(i<10?1:0),.14+Math.floor(i/5)*.24,.55,Math.PI/2,0,0,9,RH[i%3]);b.cyl(.4,.36,.95,C.wd,3.3,0,.55,12,[1.05,.9,.72])}
   else if(v===2){for(const s of[-1,1]){b.cyl(.05,.06,1.9,C.wd2,-1.9+s*1.9,0,2.2,7,1.05)}b.box(3.8,.02,.02,C.wh,-1.9,1.8,2.2);if(SEA!=='winter')for(let i=0;i<5;i++)b.boxC(.5,.62+(i%2)*.16,.03,[C.wh,C.wh,C.rd,C.wh,C.st][i],-3.3+i*.7,1.48-(i%2)*.08,2.2,.06*(i%2?1:-1),0,0,i===1?[.35,.58,.9]:1,.01)}
   else{b.box(2.4,.3,.9,C.wd,-2.2,0,1.2,0,1.05,.03);b.box(2.2,.1,.7,C.so,-2.2,.26,1.2,0,.9);for(let i=0;i<5;i++)b.blob(.17,C.lf,-3+i*.42,.42,1.2,1,.8,1,i%2?[.72,.95,.78]:1,.25,i,1)}});
  D.base.list.push(wo(X.B.geo()));jahr(D,b=>{const Y=newX();townHouse(Y,{...P,teil:'schmuck'});b.list.push(wo(Y.B.geo()))});
  const c=Math.cos(d.rot||0),s=Math.sin(d.rot||0),P2=(lx,lz)=>[d.x+lx*c+lz*s,d.z-lx*s+lz*c];blockR(D,d.x,d.z,9,7.6);D.aoR.push({x:d.x,z:d.z,w:9.4,d:8,amt:.7});
  for(const p of X.fx.lamps){const[x,z]=P2(p.x,p.z);D.lamps.push({x,y:p.y,z})}for(const p of X.fx.pools){const[x,z]=P2(p.x,p.z);pool(D,x,z,p.r,p.k)}for(const p of X.fx.smoke){const[x,z]=P2(p.x,p.z);D.smoke.push({x,y:p.y,z,k:p.k,on:true})}}
 function shopSign(X,i,x,y,z,w=2.4,h=.7){X.B.box(w+.2,h+.15,.08,C.wd2,x,y-h/2-.07,z,0,1.1,.02);signQuad(X.signs,i,w,h,x,y,z+.05,0)}
 function flowerPots(B,x0,x1,z,n,sd){for(let i=0;i<n;i++){const x=x0+(x1-x0)*(n>1?i/(n-1):.5);B.cyl(.24,.19,.4,C.rd,x,0,z,8,[.8,.55,.45]);B.blob(.3,C.lf,x,.6,z,1,.85,1,LAUB(),.2,i+sd,0);const f=flor(i+sd);B.orb(.09,f[0],x+.08,.78,z+.12,1,1,1,f[1],5)}}
 // BÄCKEREI HÖLSCHER: offen = Schaufenster mit Broten, Brezel, Markise, Blumen; zu = Läden zu, „Geschlossen“
 // GASTHAUS „ZUR LINDE“: offen = Licht, Laternen, Biergarten; zu = Läden zu, umgekipptes Fass
 function bLinde(d,D){D.trees.eiche.push({x:d.x,z:d.z,s:1.9,ry:1});const B=new Bd();for(let i=0;i<8;i++){const a=i/8*6.283;B.boxC(1.1,.08,.4,C.wd,d.x+Math.cos(a)*1.4,.46,d.z+Math.sin(a)*1.4,0,-a+Math.PI/2,0,1.05,.02);B.box(.08,.46,.08,C.wd2,d.x+Math.cos(a)*1.4,0,d.z+Math.sin(a)*1.4)}
  D.base.list.push(...B.list);B.list=[];blockC(D,d.x,d.z,1.8);D.aoC.push({x:d.x,z:d.z,r:4.5,amt:.55})}
 function bBrunnen(d,D){const B=new Bd();B.cyl(1.6,1.7,.7,C.sn,0,0,0,16,.85);B.cyl(1.35,1.35,.05,C.sn,0,.62,0,16,[.45,.62,.8]);B.cyl(.25,.3,1.6,C.sn,0,.6,0,10,.9);B.cyl(.6,.5,.2,C.sn,0,2.1,0,12,.85);
  B.orb(.25,C.st,0,2.45,0,1,1,1,[1.1,.95,.6],8);D.base.put(B.geo(),d.x,d.z,0);blockC(D,d.x,d.z,1.9)}
 function bMuehle(d,D){const B=new Bd();B.cyl(2.4,3.2,7,C.br,0,0,0,12,[.95,.85,.8]);B.cyl(2.5,2.5,.3,C.wd2,0,7,0,12,1);B.orb(2.5,C.rf,0,7.2,0,1,.9,1.15,[.85,.8,.8],12);
  B.sub(0,8,2.6,0,b=>{b.cylC(.3,.3,.4,C.dk,0,0,0,Math.PI/2,0,0,8);for(let k=0;k<4;k++){const a=k*Math.PI/2+.3,ca=Math.cos(a),sa=Math.sin(a);b.boxC(.22,7,.15,C.wd2,-sa*3.5,ca*3.5,.2,0,0,a);b.boxC(1.3,5,.06,C.wh,-sa*4+ca*.8,ca*4+sa*.8,.28,0,0,a,.95)}});
  B.box(1.2,2,.1,C.wd2,0,0,3.1,0,1);D.base.put(B.geo(),d.x,d.z,0)}
 const DECO2={kirche:bKirche,linde:bLinde,brunnen:bBrunnen,dorfhaus:bDorfhaus,windmuehle:bMuehle};
 function feldflur(a){const D=A[a],B=D.base;seed(13);for(const f0 of(LAYOUT.scenery||{}).felder||[]){const f={...f0,x0:f0.x0+(f0.rand||0)};   // rand: Acker beginnt erst hinter der Hecke
  const w=f.x1-f.x0,dz=f.z1-f.z0,cx=(f.x0+f.x1)/2,cz=(f.z0+f.z1)/2,tt=[[C.so,.95],[C.st,[1.05,1,.7]],[C.lf,[.95,1.05,.8]],[C.gr,[1,1.08,.75]]][Math.floor(rnd()*4)];
  B.box(w,.06,dz,tt[0],cx,0,cz,0,tt[1]);const n=Math.floor(w/1.6);for(let i=0;i<n;i++)B.box(.7,.12,dz-1,tt[0],f.x0+.8+i*1.6,0,cz,0,Array.isArray(tt[1])?tt[1].map(v=>v*.86):tt[1]*.86)}}
 // Laternenplätze im Dorf: vor der Investition stehen dort alte, dunkle Masten
 const DORF_LAMPS=Dx=>[[Dx+2.6,30],[Dx-2.6,19],[Dx+6.2,-5.2],[Dx-6.2,5.2],[Dx-17,-2.4],[Dx-32,2.4],[Dx+17,2.4],[Dx+32,-2.4],[Dx-2.6,-13],[Dx+2.6,-19.5],[Dx+2.6,42]];
 function kuebel(B,x,z,sd=0){B.cyl(.44,.36,.52,C.wd,x,0,z,10,[1.05,.9,.75]);B.cyl(.43,.43,.05,C.dk,x,.28,z,10,.7);const F=FLOR[SEA];sd=Math.abs(sd|0);if(SEA==='winter'){B.cone(.36,.95,C.lf,x,.48,z,10,[.4,.66,.48]);for(let i=0;i<5;i++)B.orb(.05,C.rd,x+Math.cos(i*1.26)*.27,.62+(i%2)*.16,z+Math.sin(i*1.26)*.27,1,1,1,1,5);return}
  for(let i=0;i<6;i++){const a=i*1.05+sd,r=i?.24:0;B.blob(.17,C.lf,x+Math.cos(a)*r,.62,z+Math.sin(a)*r,1,.8,1,LAUB(),.2,i+sd,0);B.orb(.09,F[(i+sd)%5][0],x+Math.cos(a)*r+.04,.75,z+Math.sin(a)*r,1,.8,1,F[(i+sd)%5][1],5)}}
 function fahrrad(B,x,z,ry,tint){B.sub(x,0,z,ry,b=>{for(const wx of[-.52,.52]){b.cylC(.34,.34,.035,C.dk,wx,.34,0,Math.PI/2,0,0,12,.55);b.cylC(.27,.27,.04,C.sn,wx,.34,0,Math.PI/2,0,0,10,1.05)}
   b.boxC(.72,.05,.05,C.rd,-.1,.6,0,0,0,.5,tint);b.boxC(.66,.05,.05,C.rd,.05,.78,0,0,0,0,tint);b.boxC(.5,.05,.05,C.rd,-.36,.56,0,0,0,-.9,tint);b.boxC(.62,.05,.05,C.rd,.46,.62,0,0,0,-1.15,tint);
   b.box(.05,.14,.05,C.dk,-.25,.78,0,0,.6);b.box(.26,.06,.14,C.dk,-.27,.9,0,0,.5);b.box(.05,.2,.05,C.sn,.36,.86,0,0,1);b.box(.06,.05,.5,C.dk,.36,1.04,0,0,.6);b.box(.3,.04,.2,C.wd,-.56,.72,0,0,1)})}
 function gartenzaun(D,B,x0,x1,z0,zf,gate){const o={h:.75,step:1.1,rails:[.55,.25],rc:C.wh,rt:1,pt:[1.5,1.5,1.5],flat:1},seg=(ax,az,bx,bz)=>{fenceL(B,ax,az,bx,bz,o);blockR(D,(ax+bx)/2,(az+bz)/2,Math.abs(bx-ax)+.3,Math.abs(bz-az)+.3)};
  const gx=(x0+x1)/2;seg(x0,zf,gx-gate/2,zf);seg(gx+gate/2,zf,x1,zf);seg(x0,z0,x0,zf);seg(x1,z0,x1,zf)}
 function dorfFlur(){const D=A.dorf,Dx=LAYOUT.D,B=D.base,cob=[1.32,1.2,1];
  // Dorfplatz: immer gepflastert (Feldstein-Pflaster mit Ringen und Radialfugen)
  B.cyl(6.9,6.9,.035,C.sn,Dx,0,0,32,[1,.86,.7]);B.cyl(6.7,6.7,.04,C.sn,Dx,0,0,32,cob);
  for(let r=1.3,k=0;r<6.6;r+=1.05,k++){B.cyl(r,r,.046-k*.0008,C.sn,Dx,0,0,32,[1,.86,.7]);B.cyl(r-.07,r-.07,.0464-k*.0008,C.sn,Dx,0,0,32,k%2?[1.36,1.24,1.02]:[1.24,1.1,.92])}
  B.cyl(1.24,1.24,.0472,C.sn,Dx,0,0,16,[1,.86,.7]);B.cyl(1.1,1.1,.048,C.br,Dx,0,0,16,[1.15,1.05,1]);for(let i=0;i<16;i++){const a=i/16*6.283;B.boxC(5.3,.006,.06,C.sn,Dx+Math.cos(a)*3.95,.047,Math.sin(a)*3.95,0,-a,0,[1,.86,.7])}
  // Hecken zwischen den Häusern
  for(const[x,z]of[[Dx-17.5,-9],[Dx-17.2,-11.5],[Dx-17.4,9],[Dx-17.6,11.4],[Dx+17.8,-9.5],[Dx+18,-12],[Dx+17.6,8.6],[Dx+17.9,11],[Dx-30.5,-9],[Dx-30.5,9],[Dx+30.5,-9],[Dx+30.5,9],[Dx-44,-6],[Dx+43,6],[Dx-7,-22],[Dx+7,-23]]){D.hedge.push({x,z,s:.85,ry:x});blockC(D,x,z,.9)}
  // Vorgärten mit weißem Lattenzaun und Blumen
  for(const[x,w,n]of[[Dx-24,8,1],[Dx+24,7.5,1],[Dx-24,8.5,-1],[Dx+24,8.5,-1]]){const zh=n>0?-6.9:5.9,zf=n>0?-3.4:3.4;gartenzaun(D,B,x-w/2,x+w/2,zh,zf,1.7);
   jahr(D,b=>{flowers(b,x-w/2+.4,x-1.2,Math.min(zh,zf)+.5,Math.max(zh,zf)-.5,9,300+x);flowers(b,x+1.2,x+w/2-.4,Math.min(zh,zf)+.5,Math.max(zh,zf)-.5,9,310+x)});
   D.hedge.push({x:x+w/2-1,z:(zh+zf)/2,s:.6,ry:x});D.hedge.push({x:x-w/2+1.1,z:zh+(zf-zh)*.3,s:.5,ry:x+2})}
  jahr(D,b=>{flowers(b,Dx-5.4,Dx-2.4,-8.6,-7.4,8,201);flowers(b,Dx+2.4,Dx+4.8,-8.6,-7.4,7,202);flowers(b,Dx-5.5,Dx-2.4,7.2,8.6,8,203);flowers(b,Dx+2.4,Dx+5.5,7.2,8.6,8,204);});
  for(const sx of[-1,1])for(const z of[8.6,10.2,11.8,13.4,17.5,19.2,20.9]){if(sx>0&&z>14&&z<17)continue;D.hedge.push({x:Dx+sx*3.7,z,s:.62,ry:z});blockC(D,Dx+sx*3.7,z,.7)}
  // Kübel, Bänke, Fahrräder am Platz
  const KB=[[Dx-6.4,-2.6],[Dx-6.4,2.6],[Dx+6.4,-2.6],[Dx+6.4,2.6],[Dx-2.7,-6.3],[Dx+2.7,-6.3],[Dx-2.7,6.3],[Dx+2.7,6.3],[Dx-15.4,5.3],[Dx+14.8,-6.3]];
  KB.forEach(([x,z],i)=>{jahr(D,b=>kuebel(b,x,z,i));blockC(D,x,z,.55)});
  for(const sp of[{x:Dx+4.7,z:-4.3,face:0},{x:Dx-4.9,z:4.6,face:Math.PI},{x:Dx+13.6,z:5.3,face:Math.PI},{x:Dx-6.6,z:-6.3,face:0}])bBench(sp,D);
  for(const[x,z,ry,t]of[[Dx-14.2,-6.6,.25,[.55,.75,1.3]],[Dx+5.4,5.3,1.9,1],[Dx-7.7,5.5,1.4,[.6,1.2,.7]],[Dx-8.5,5.6,1.5,[1.2,1.1,.5]],[Dx+15.9,-6.3,.2,[.5,.6,.7]]]){fahrrad(B,x,z,ry,t);blockC(D,x,z,.45)}
  // Litfaßsäule, Briefkasten, Kundenstopper, Wegweiser-Pfahl
  {const x=Dx+5.2,z=-1.2;B.cyl(.52,.56,2.2,C.wh,x,0,z,12,TI.cream);B.cyl(.6,.6,.12,C.gn,x,2.2,z,12,.8);B.cone(.58,.45,C.gn,x,2.32,z,12,.8);B.cyl(.6,.62,.14,C.sn,x,0,z,12,.8);
   for(let i=0;i<7;i++){const a=i*.9+.3;B.boxC(.34,.46,.02,[C.rd,C.st,C.gl,C.wh,C.gn][i%5],x+Math.sin(a)*.54,.75+(i%3)*.5,z+Math.cos(a)*.54,0,a,0,i%2?1:[1.1,1,.8])}blockC(D,x,z,.75)}
  {const x=Dx+4.6,z=-6.6;B.box(.1,1.1,.1,C.dk,x,0,z,0,.6);B.box(.5,.6,.36,C.st,x,1,z,0,[1.15,1.05,.3],.05);B.box(.3,.04,.02,C.dk,x,1.42,z+.19,0,.5);blockC(D,x,z,.4)}
  for(const[x,z,c]of[[Dx-6.9,-4.4,C.gn],[Dx+8.4,5.2,C.dk]]){for(const s of[-1,1])B.boxC(.62,.95,.04,c,x,.46,z+s*.17,s*.18,0,0,1,.02);B.boxC(.5,.6,.02,C.wh,x,.52,z+.2,-.18,0,0,TI.cream);blockC(D,x,z,.45)}
  // alte Laternenmasten (ohne Licht, bis die Investition kommt)
  for(const[x,z]of DORF_LAMPS(Dx)){B.cyl(.07,.09,2.8,C.dk,x,0,z,8);B.cyl(.14,.16,.12,C.dk,x,0,z,8);B.box(.2,.3,.2,C.dk,x,2.84,z,0,.75);B.cone(.19,.15,C.dk,x,3.16,z,4,1);blockC(D,x,z,.3)}
  // Ortsschild am Südrand
  B.cyl(.06,.06,2,C.dk,Dx-4.5,0,41.5,5);B.cyl(.06,.06,2,C.dk,Dx-2.3,0,41.5,5);B.box(2.6,.7,.06,C.st,Dx-3.4,1.5,41.54,0,[1.1,1,.4],.03);signQuad(D.signs,5,2.3,.58,Dx-3.4,1.85,41.6,0);blockR(D,Dx-3.4,41.5,2.6,.4)}
 const INV={};
 function pave(B,pts,w,tint,p=C.br){for(let i=0;i<pts.length-1;i++){const[ax,az]=pts[i],[bx,bz]=pts[i+1],L=Math.hypot(bx-ax,bz-az);if(L<.05)continue;const ang=Math.atan2(-(bz-az),bx-ax),mx=(ax+bx)/2,mz=(az+bz)/2;
  B.boxC(L,.05,w,p,mx,.025,mz,0,ang,0,tint,.01);for(const s of[-1,1])B.boxC(L,.09,.22,C.sn,mx-Math.sin(ang)*s*(w/2+.06),.04,mz-Math.cos(ang)*s*(w/2+.06),0,ang,0,.78,.02);
  const n=Math.floor(L/.6);for(let k=0;k<n;k++){const t=(k+.5)/n;B.boxC(.05,.012,w*.96,p,ax+(bx-ax)*t,.055,az+(bz-az)*t,0,ang,0,tint.map(v=>v*.78))}}}
 function buildInvest(){const Dx=LAYOUT.D,M=W.mats;const mk=(id,a,fn)=>{const B=new Bd(),x={lamps:[],pools:[]};fn(B,x);const g=B.geo();if(!g)return;const m=new THREE.Mesh(g,M.world);m.castShadow=true;m.receiveShadow=true;m.visible=false;m.name='invest-'+id;A[a].grp.add(m);INV[id]={m,a,on:false,...x}};
  mk('strasse_dorf','dorf',B=>{for(const p of LAYOUT.paths)if(p.area==='dorf'&&p.street)pave(B,p.pts,p.w,[1.12,1.02,.98]);});
  mk('strasse_hof','hof',B=>{pave(B,[[-5,40],[-5,-6.6]],3,[1.12,1.02,.98]);pave(B,[[-12,-8.5],[15,-8.5]],4,[1.05,.95,.9])});
  mk('laternen','dorf',(B,x)=>{for(const[px,pz]of DORF_LAMPS(Dx)){lantern(B,px,2.8,pz,false);x.lamps.push({x:px,y:3,z:pz,pole:1});x.pools.push({x:px,y:.06,z:pz,r:3.2,k:.9})}});
  mk('markt','dorf',B=>{for(const[i,cc]of[[0,C.rd],[1,C.gn],[2,C.st]]){const x=LAYOUT.invest.markt.x+i*4.6,z=LAYOUT.invest.markt.z;B.box(3,.85,1.2,C.wd,x,0,z,0,1.05,.04);for(const s of[-1,1])B.box(.1,2.4,.1,C.wd2,x+s*1.45,0,z-.5,0,1);
    for(let k=0;k<5;k++)B.boxC(.62,.06,1.8,k%2?C.wh:cc,x-1.25+k*.62,2.35,z,-.25,0,0,1,.02);for(let k=0;k<6;k++)B.orb(.16,[C.rd,C.st,C.lf,C.wd][(k+i)%4],x-1.1+k*.44,.98,z+.2,1,.8,1,1,6)}});
  mk('bus','dorf',B=>{const x=Dx+6.5,z=40;B.box(3.2,.12,1.4,C.sn,x,0,z,0,.85);for(const s of[-1,1])B.box(.08,2.3,.08,C.dk,x+s*1.5,0,z-.6,0,.6);B.box(3.1,2,.05,C.sn,x,.15,z-.66,0,[.6,.72,.85]);B.boxC(3.4,.1,1.6,C.gn,x,2.35,z-.1,.1,0,0,.8,.02);
   B.box(1.6,.08,.4,C.wd,x,.45,z-.35,0,1.05);B.cyl(.05,.05,2.6,C.dk,x+2.4,0,z+.2,5,.6);B.cylC(.35,.35,.05,C.st,x+2.4,2.6,z+.2,Math.PI/2,0,0,12,[1.1,1,.3]);B.cylC(.25,.25,.06,C.gn,x+2.4,2.6,z+.22,Math.PI/2,0,0,12,.8)});
  mk('spielplatz','dorf',B=>{const x=Dx+32,z=31;B.box(3,.25,3,C.wd,x-3,0,z,0,1.05,.03);B.box(2.6,.06,2.6,C.st,x-3,.22,z,0,[1.15,1.05,.75]);for(const s of[-1,1])B.boxC(.12,2.5,.12,C.rd,x+2+s*1.2,1.2,z-1,0,0,s*.25,1);B.box(2.8,.12,.12,C.rd,x+2,2.45,z-1,0,1);
   for(const s of[-1,1]){B.box(.02,1.7,.02,C.dk,x+2+s*.5,.75,z-1,0,.6);B.box(.5,.06,.25,C.wd,x+2+s*.5,.72,z-1,0,1)}B.box(.9,1.6,.9,C.gn,x+3,0,z+2.2,0,1,.04);B.boxC(.8,.06,2.6,C.st,x+3,.8,z+3.6,-.55,0,0,[1.1,.9,.4],.02);
   B.boxC(2.6,.1,.3,C.st,x-.5,.4,z+3,0,0,.15,[1.1,.9,.4]);B.box(.3,.4,.3,C.wd2,x-.5,0,z+3,0,1)});
  mk('schuetzenplatz','dorf',B=>{const x=Dx-30,z=31;const pole=[[x-9,z-5.5],[x+9,z-5.5],[x+9,z+5.5],[x-9,z+5.5]];for(const[px,pz]of pole){B.cyl(.07,.08,4,C.wh,px,0,pz,6,1);B.box(.8,.5,.02,C.gn,px+.4,3.4,pz,0,1)}
   for(let i=0;i<4;i++){const[ax,az]=pole[i],[bx,bz]=pole[(i+1)%4],L=Math.hypot(bx-ax,bz-az),n=Math.round(L/.8);for(let k=1;k<n;k++){const t=k/n,y=3.7-Math.sin(t*Math.PI)*.8;B.g(new THREE.ConeGeometry(.16,.32,3),k%2?C.gn:C.wh,ax+(bx-ax)*t,y,az+(bz-az)*t,Math.PI,0,0,1,1,.3,1)}}
   B.box(5,.05,3.4,C.wh,x+2,2.6,z+2.5,0,1);for(const[dx,dz]of[[-2.4,-1.6],[2.4,-1.6],[-2.4,1.6],[2.4,1.6]])B.box(.08,2.6,.08,C.wd2,x+2+dx,0,z+2.5+dz,0,1);B.cone(3,1,C.wh,x+2,2.65,z+2.5,4,[1,.98,.95]);
   for(let i=0;i<3;i++){B.box(2,.08,.7,C.wd,x-5+i*2.4,.75,z+3,0,1.05);for(const s of[-1,1])B.box(2,.06,.28,C.wd,x-5+i*2.4,.45,z+3+s*.6,0,1)}});
  checkInvest()}
 function checkInvest(){let ch=false;for(const id in INV){let v=null;try{v=GAME.invest&&GAME.invest(id)}catch(e){}const on=!!(v&&(v.done||v.state==='fertig'||v.state==='done'));const I=INV[id];if(I.on!==on){I.on=on;I.m.visible=on;ch=true}}
  if(ch){rebuildLights();W.shDirty=true}}
 const projOpen=id=>{try{const p=GAME.project&&GAME.project(id);return!!(p&&(p.done||p.state==='fertig'||p.state==='done'))}catch(e){return false}};
 // Weißes Baugerüst für kleine Baustellen (Wunsch von Bastian): Eckpfosten, zwei umlaufende Holme, Kreuzstreben vorn/hinten
 function whiteFrame(B,w,d,h){const p=C.wh,t=[.97,.97,.95],hw=w/2+.25,hd=d/2+.25;
  for(const[x,z]of[[-hw,-hd],[hw,-hd],[hw,hd],[-hw,hd]]){B.box(.14,h+.25,.14,p,x,0,z,0,t);B.box(.3,.05,.3,C.sl,x,0,z,0,.8)}
  for(const y of[h*.5,h]){for(const z of[hd,-hd])B.box(2*hw+.2,.09,.09,p,0,y,z,0,t);for(const x of[hw,-hw])B.box(.09,.09,2*hd+.2,p,x,y,0,0,t)}
  if(h>1.6)B.box(2*hw+.1,.07,.5,C.wd,0,h*.5+.09,hd-.3,0,[1.25,1.1,.85]);                       // Laufbohle
  if(w>1.2){const L=Math.hypot(2*hw,h*.5),an=Math.atan2(h*.5,2*hw);for(const[z,sg]of[[hd+.06,1],[-hd-.06,-1]])B.boxC(L,.06,.06,p,0,h*.25,z,0,0,an*sg,t)}
  if(d>1.2){const L=Math.hypot(2*hd,h*.5),an=Math.atan2(h*.5,2*hd);for(const[x,sg]of[[hw+.06,1],[-hw-.06,-1]])B.boxC(.06,.06,L,p,x,h*.25,0,an*sg,0,0,t)}
  for(let i=0;i<6;i++)B.box((2*hw)/6,.12,.03,i%2?C.wh:C.rd,-hw+(i+.5)*(2*hw)/6,.45,hd+.08,0,1);     // Absperrband vorn
  B.box(.05,.6,.05,p,hw,h+.25,hd,0,t);B.box(.36,.22,.03,C.rd,hw+.2,h+.6,hd,0,1);                     // Wimpel
  B.orb(.45,C.so,hw+.6,.05,hd+.5,1.2,.5,1,[.95,.8,.7],8);B.cylC(.025,.025,1.1,C.wd,hw+1,.42,hd+.5,0,0,.7,5,1);for(let i=0;i<3;i++)B.box(1.2,.07,.22,C.wd,-hw-.2,i*.08,hd+.7,.1*i,[1.2,1.05,.85])}
 // Absteckung für Baustellen kleiner Objekte (Pflöcke mit Schnur, Werkzeug, Erdhaufen)
 function stakeOut(B,w,d){const hw=w/2+.15,hd=d/2+.15;for(const[x,z]of[[-hw,-hd],[hw,-hd],[hw,hd],[-hw,hd]]){B.box(.08,.6,.08,C.wd,x,0,z,0,1.15);B.box(.1,.08,.1,C.rd,x,.55,z,0,1)}
  for(const[a,b]of[[[-hw,-hd],[hw,-hd]],[[hw,-hd],[hw,hd]],[[hw,hd],[-hw,hd]],[[-hw,hd],[-hw,-hd]]]){const L=Math.hypot(b[0]-a[0],b[1]-a[1]);B.boxC(L,.015,.015,C.wh,(a[0]+b[0])/2,.5,(a[1]+b[1])/2,0,Math.atan2(-(b[1]-a[1]),b[0]-a[0]),0,1)}
  B.orb(.5,C.so,hw-.6,.05,hd+.7,1.2,.5,1,[.95,.8,.7],8);B.cylC(.025,.025,1.2,C.wd,hw-.1,.45,hd+.7,0,0,.7,5,1);B.box(.25,.04,.3,C.sl,hw+.32,.02,hd+.7,0,1)}

 /* ---------- OBJEKTSYSTEM ----------
    Objekte kommen aus GAME.objects() (feste aus LAYOUT + platzierte). Je Objekt ein „Datensatz“ (REC) mit eigener Gruppe;
    die Geometrie wird je Art/Zustand/Größe zwischengespeichert und von gleichen Objekten geteilt (GEO, Referenzzähler).
    Wald-Objekte, Brett und Wegweiser sind unveränderlich und stecken in den Kacheln. */
 const STATIC_T={weg:1,pilze:1,holz:1,beeren:1},PEN={huehner:dHuehner,kuehe:dKuehe,schweine:dSchweine,trueffel:dTrueffel};
 const DEF_FP={feld:[4.4,4.4],huehner:[8.6,7.6],kuehe:[11.6,10.2],schweine:[9,8],trueffel:[9.4,8.2],apfel:[3.4,3.4],hasel:[2.6,2.6],kirsche:[3.4,3.4],
  ofen:[4.6,4],d_bank:[1.8,.8],d_laterne:[.8,.8],d_kuebel:[1,1],d_zaun:[3,.5],d_vogelhaus:[.8,.8],d_heu:[2.4,1.4],d_karre:[2,1.4],d_lavendel:[1.4,1.2],d_sitz:[2.4,2],d_geraet:[2.2,.8]};
 const PLANT={apfel:1,kirsche:1,hasel:1},NOCLIP={bruecke:1,angel:1},SCAF={brett:[3,1,3],haus:[10.4,8.4,8.6],lager:[9.4,8.4,8.4],ofen:[4.2,3.6,4.3],stand:[4.6,1.6,2.9]};
 // Gerüst passend zur Stufe: Breite, Tiefe, Höhe, Mitte in z (die kleinen Hütten stehen vorn an der Grundstückskante)
 const SCAFST={haus:[[7,6,4.6,1.2],[8.4,7.2,5.6,.6]],lager:[[6,5.2,3.6,1.6],[6,5.2,3.6,1.6],[7.2,6.2,4.4,1.1],[8.4,7.2,5.2,.6]]};
 const scafOf=o=>{const a=SCAFST[o.type];return a&&a[starsOf(o)-1]||SCAF[o.type]};
 const REC={},OBJ_BY={},GEO={};let FALLBACK=null;
 let LISTC=null,LISTS=null;
 function objList(){try{if(typeof GAME!=='undefined'&&GAME.objects){const l=GAME.objects();if(l){if(l===LISTS&&LISTC&&LISTC.length===l.length+LISTC.extra)return LISTC;const ids=new Set(l.map(o=>o.id)),ex=LAYOUT.objects.filter(o=>!ids.has(o.id)).map(o=>({...o,state:o.ruin?'ruine':'ok'}));
   if(!ex.length)return l;LISTS=l;LISTC=l.concat(ex);LISTC.extra=ex.length;return LISTC}}}catch(e){}
  if(!FALLBACK){FALLBACK=LAYOUT.objects.map(o=>({...o,state:o.ruin?'ruine':'ok'}));(LAYOUT.start||[]).forEach((s,i)=>{const[type,crop]=s.key.split(':'),fp=DEF_FP[type]||[2,2];
   FALLBACK.push({id:'s'+i,key:s.key,type,crop,area:'hof',x:s.x,z:s.z,rot:s.rot||0,w:fp[0],d:fp[1],h:1,stand:[s.x,s.z+3],lv:1,movable:true,ruin:false,state:'ok'})})}
  return FALLBACK}
 const objById=id=>OBJ_BY[id]||LAYOUT.byId[id]||null;
 const isFixed=o=>!!LAYOUT.byId[o.id];
 function angOf(o){if(!isFixed(o))return((o.rot|0)%4)*Math.PI/2;if(o.type==='ofen'&&o.stand)return Math.atan2(o.stand[0]-o.x,o.stand[1]-o.z);return LAYOUT.byId[o.id].rot||0}   // im Lageplan Bogenmaß, im Spielstand Vierteldrehungen
 function dims0(o){if(isFixed(o))return[o.w,o.d];const fp=DEF_FP[o.key]||DEF_FP[o.type]||[2,2],odd=((o.rot|0)%2)===1,w=o.w||(odd?fp[1]:fp[0]),d=o.d||(odd?fp[0]:fp[1]);return odd?[d,w]:[w,d]}
 const hashId=s=>{let h=0;for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))|0;return Math.abs(h)};
 const typeKey=o=>o.key||(o.type+(o.crop?':'+o.crop:''));
 function geoState(o){const st=o.state||'ok';return st==='ruine'?'ruine':st==='bau'&&NOCLIP[o.type]?'ruine':'ok'}
 let STPLUS=0;   // 1 = so tun, als wäre die nächste Stufe schon fertig (Gerüst misst beide Stufen)
 function starsOf(o){try{const v=GAME.view(o.id);return((v&&v.stars)||1)+STPLUS}catch(e){return 1+STPLUS}}
 const geoKey=o=>geoKey0(o)+'|'+SEA;
 const STUFIG={brett:1,lager:1,stand:1,haus:1,angel:1};
 function geoKey0(o){const gs=geoState(o);if(isFixed(o))return o.id+'|'+gs+(STUFIG[o.type]&&gs!=='ruine'?'|s'+starsOf(o):'')+(o.type==='baeckerei'||o.type==='kneipe'?(projOpen(o.type)?'|auf':'|zu'):'');const[w0,d0]=dims0(o),k=typeKey(o);
  if(PEN[o.type]){const[g,gz]=penGate(o,w0,d0);return k+'|'+w0+'x'+d0+'|'+g+'|'+gz+'|s'+starsOf(o)}
  if(o.type==='apfel'||o.type==='hasel'||o.type==='kirsche')return k+'|v'+(hashId(o.id)%3);return k+'|'+w0+'x'+d0+(o.type==='ofen'?'|s'+starsOf(o):'')}
 function buildX(o){const X=newX(),R=geoState(o)==='ruine',[w0,d0]=dims0(o),k=o.key||'';
  switch(o.type){case'brett':bBrett(X,R?0:Math.min(5,starsOf(o)));break;case'haus':bHaus(X,R,starsOf(o));break;case'lager':bLager(X,R,starsOf(o));break;case'ofen':bOfen(X,R,starsOf(o));break;case'stand':bStand(X,R,starsOf(o));break;
   case'bruecke':{const br=LAYOUT.bridges[0]||{len:6,w:2.4};bBruecke(X,R,br.len,br.w);break}case'angel':bSteg(X,R,starsOf(o));break;
   case'feld':bFeld(X,w0,d0,o.crop||k.split(':')[1]);break;
   case'huehner':case'kuehe':case'schweine':case'trueffel':{const[g,gz]=penGate(o,w0,d0);penBuild(X,w0,d0,g,gz,PEN[o.type],starsOf(o));break}
   case'hof_heinz':bHofHeinz(X);break;case'rathaus':bRathaus(X);break;case'baeckerei':bBaeckerei(X,projOpen('baeckerei'));break;case'kneipe':bKneipe(X,projOpen('kneipe'));break;
   case'schule':bSchule(X);break;case'haus_alfons':bAlfons(X);break;case'schuetzenplatz':bSchuetzen(X);break;
   case'apfel':bApfel(X,hashId(o.id)%3);break;case'hasel':bHasel(X,hashId(o.id)%3);break;case'kirsche':bKirsche(X,hashId(o.id)%3);break;
   default:bDekoX(X,k.startsWith('d_')?k:o.type,w0,d0)}
  return X}
 function acquire(o){const key=geoKey(o);let e=GEO[key];
  if(!e){const X=buildX(o),G={B:X.B.geo(),T:X.T&&X.T.geo(),K:X.K&&X.K.geo(),P:X.P&&X.P.geo(),S:X.signs.length?mergeGeometries(X.signs):null};X.signs.forEach(g=>g.dispose());
   for(const g of Object.values(G))if(g)g.computeBoundingSphere();e=GEO[key]={key,ref:0,X,G}}e.ref++;return e}
 function release(e){if(e&&--e.ref<=0){for(const g of Object.values(e.G))if(g)g.dispose();delete GEO[e.key]}}
 // lokale Nebenwirkungen → Welt (Drehungen in 90°-Schritten; Rechtecke bleiben achsparallel)
 function fxWorld(F,x,z,a,on){const c=Math.cos(a),s=Math.sin(a),odd=Math.abs(s)>.5,P=(lx,lz)=>[x+lx*c+lz*s,z-lx*s+lz*c];
  const RR=r=>{const[px,pz]=P(r.x,r.z);return r.t===1||r.c?{...r,x:px,z:pz}:{...r,x:px,z:pz,w:odd?r.d:r.w,d:odd?r.w:r.d}};
  const o={blk:F.blk.map(r=>{const q=RR(r);return q.t===1?q:{t:0,x0:q.x-q.w/2,x1:q.x+q.w/2,z0:q.z-q.d/2,z1:q.z+q.d/2}}),ao:F.ao.map(RR),dirt:F.dirt.map(RR),
   lamps:on?F.lamps.map(p=>{const[px,pz]=P(p.x,p.z);return{...p,x:px,z:pz}}):[],pools:on?F.pools.map(p=>{const[px,pz]=P(p.x,p.z);return{...p,x:px,z:pz,y:.06}}):[],
   smoke:on?F.smoke.map(p=>{const[px,pz]=P(p.x,p.z);return{...p,x:px,z:pz,on:!p.busy}}):[],ember:null,slots:null,loaves:null,eggs:null,fruit:null,pen:null,steg:null};
  if(on&&F.kram)o.kram=F.kram.map(k=>{const[px,pz]=P(k.x,k.z);return{...k,x:px,z:pz,ry:k.ry+a}});
  if(on&&F.ember){const[px,pz]=P(F.ember.x,F.ember.z);o.ember={x:px,y:F.ember.y,z:pz}}
  if(on&&F.slots)o.slots=F.slots.map(p=>{const[px,pz]=P(p[0],p[2]);return[px,p[1],pz]});
  if(on&&F.loaves)o.loaves=F.loaves.map(p=>P(p[0],p[1]));
  if(F.eggs)o.eggs=F.eggs.map(p=>{const[px,pz]=P(p[0],p[2]);return[px,p[1],pz]});
  if(F.fruit){const tr=p=>{const[px,pz]=P(p[0],p[2]);return[px,p[1],pz]};o.fruit={kind:F.fruit.kind,pts:F.fruit.pts.map(tr),ground:F.fruit.ground.map(tr)}}
  if(F.pen){const q=F.pen,c1=P(q.x0,q.z0),c2=P(q.x1,q.z1),H=RR({x:q.house.x,z:q.house.z,w:q.house.w,d:q.house.d});
   o.pen={x0:Math.min(c1[0],c2[0]),x1:Math.max(c1[0],c2[0]),z0:Math.min(c1[1],c2[1]),z1:Math.max(c1[1],c2[1]),sleep:q.sleep.map(p=>P(p[0],p[1])),house:{x:H.x,z:H.z,w:H.w,d:H.d}};
   if(q.hin)o.pen.hin=q.hin.map(h=>[...P(h[0],h[1]),h[2]]);if(q.mud){const[mx,mz]=P(q.mud.x,q.mud.z);o.pen.mud={x:mx,z:mz,r:q.mud.r}}}
  if(on&&F.steg){const q=F.steg,c1=P(q.x0,q.z0),c2=P(q.x1,q.z1);o.steg={x0:Math.min(c1[0],c2[0]),x1:Math.max(c1[0],c2[0]),z0:Math.min(c1[1],c2[1]),z1:Math.max(c1[1],c2[1]),y:q.y,arc:q.arc,ax:q.ax?(odd?'z':'x'):null}}
  return o}
 function mkClipMat(){const m=mkMat('world',{noGlow:1,det:1});m.clippingPlanes=[new THREE.Plane(new THREE.Vector3(0,-1,0),0)];m.clipShadows=true;return m}
 // Fertige Objekte werden je Kachel (30 m) und Material zu wenigen Meshes zusammengefasst (rebuildBatches);
 // eigene Meshes hat ein Objekt nur im Bau (Schnittebene + Gerüst).
 const VOLL={haus:5,lager:10,ofen:5,stand:5,brett:5,huehner:5,kuehe:5,schweine:5,trueffel:3},STEIN={haus:3,lager:5,ofen:1,brett:3};
 // Als Schritte gebaut (yield): Beim Ausbau wird je Bild nur ein Schritt gerechnet, damit das Spiel nicht hakt
 function*geruestSchritte(B,R,o){const up=imAusbau(o),da=R.e.X.fx.pen&&R.e.X.fx.pen.house,gs=e=>['B','S','P'].map(k=>e.G[k]).filter(Boolean);let N=null,S=starsOf(o);
  if(up&&S<(VOLL[o.type]||0)){STPLUS=1;try{N=acquire(o)}finally{STPLUS=0}}try{if(N)yield;
  const H=[da,N&&N.X.fx.pen&&N.X.fx.pen.house].filter(Boolean),F=H.length?{x0:Math.min(...H.map(h=>h.x-h.w/2))-1.4,x1:Math.max(...H.map(h=>h.x+h.w/2))+1.4,z0:Math.min(...H.map(h=>h.z-h.d/2))-1.2,z1:Math.max(...H.map(h=>h.z+h.d/2))+1.5}:{x0:-9.5,x1:9.5,z0:-7.5,z1:7.5};
  const V=vermessen(gs(R.e),F),ziel=up?S+1:1;let roh=null;if(N){yield;const V1=vermessen(gs(N),F);yield;roh=rohbau(B,V,V1);V.plus(V1);yield}
  // Neubau: das ganze Balkenwerk steht schon, das Haus wächst darin hoch
  if(!up)rohbau(B,vermessen([],F),V);
  massGeruest(B,V,{dach:up?1:0,lager:da?0:1,ziel,holz:ziel<(STEIN[o.type]||99)});
  if(up&&da&&N){yield;gehegeBau(B,R,N,o,F,ziel)}
  if(up&&ziel>=VOLL[o.type]){// letzte Stufe: Richtfest
   const E=V.mass(1.15,12);let b=null;for(let x=E.x0+.4;x<E.x1-.4;x+=.12)for(let z=E.z0+.4;z<E.z1-.4;z+=.12){const t=V.top(x,z)-Math.abs(x-(E.x0+E.x1)/2)*.02-Math.abs(z-E.z1)*.45;if(!b||t>b[1])b=[x,t,z]}const h=roh&&roh.hoch;if(h)b=[h[0],h[1],h[2]];if(b)richtkranz(B,b[0],h?h[1]+.1:V.top(b[0],b[2]),b[2],da||o.type==='brett'||o.type==='stand'?.7:1.35)}
  }finally{release(N)}}
 function geruestFuer(B,R,o){const g=geruestSchritte(B,R,o);while(!g.next().done);}
 const bauSteg=(B,o)=>{const br=o.type==='bruecke';if(br){bauWasser(B,-2.6,2.6,1.2,[.2,.02,2.7]);baustoff(B,2.6,2.6,1,1)}else{bauWasser(B,-1.7,1.2,.75,[-.75,.02,2.15]);baustoff(B,.9,1.5,1,1)}};
 const imAusbau=o=>{if((o.state||'ok')!=='ok')return false;try{const v=GAME.view(o.id);return!!(v&&v.upgrading)}catch(e){return false}};
 function hinDazu(R,o){if(R.hinBau&&R.fx.pen&&R.fx.pen.hin){const t=angOf(o),c=Math.cos(t),n=Math.sin(t);R.fx.pen={...R.fx.pen,hin:R.fx.pen.hin.concat(R.hinBau.map(q=>[o.x+q[0]*c+q[1]*n,o.z-q[0]*n+q[1]*c,q[2]]))}}}
 // je Bild ein Schritt für höchstens eine Baustelle
 function gwSchritt(){for(const id in REC){const R=REC[id];if(!R.gw)continue;if(!R.gw.g.next().done)return;R.scaf=R.gw.B.geo();R.gw=null;hinDazu(R,R.o);markTile(R);rebuildBatches();dynDirty=true;W.shDirty=true;W.objVer=(W.objVer|0)+1;return}}
 function updRec(R,o){const M=W.mats,st=o.state||'ok',key=geoKey(o);R.o=o;
  if(R.area!==o.area){A[R.area].grp.remove(R.grp);A[o.area].grp.add(R.grp);R.area=o.area}
  if(!R.e||R.e.key!==key){release(R.e);R.e=acquire(o)}
  const bau=st==='bau',up=!bau&&imAusbau(o);
  if(bau&&!R.scaf){const B=new Bd(),sc=scafOf(o);if(PLANT[o.type]){B.blob(.42,C.so,0,.02,0,1.3,.28,1.3,[.82,.7,.6],.12,3,1);B.cyl(.028,.032,.95,C.wd,.2,0,.06,5,[1.1,1,.85]);B.boxC(.05,.03,.2,C.wh,.1,.62,.03,0,.3,0,[1,.95,.8],.01)}else if(sc)geruestFuer(B,R,o);else if(NOCLIP[o.type])bauSteg(B,o);else{const[w0,d0]=dims0(o),ph=R.e.X.fx.pen&&R.e.X.fx.pen.house;if(ph){absteckung(B,w0,d0);geruestFuer(B,R,o)}else rahmen(B,w0,d0,Math.max(1.1,Math.min(3.2,(o.h||1)*.8+.6)))}
   R.scaf=B.geo()}  // Gerüst/Absteckung: keine eigene Mesh, wird mit der Kachel zusammengefasst
  if(up&&!R.scaf&&!R.gw){const B=new Bd(),X=R.e.X;if(X.fx.pen&&X.fx.pen.house||scafOf(o))R.gw={B,g:geruestSchritte(B,R,o)};else{if(NOCLIP[o.type])bauSteg(B,o);else{const[w0,d0]=dims0(o);rahmen(B,w0,d0,Math.max(1.1,X.h*.8))}R.scaf=B.geo()}}
  if(!bau&&!up){if(R.gw){R.gw.g.return();R.gw=null}if(R.scaf){R.scaf.dispose();R.scaf=null}R.hinBau=null}
  if(R.mB){for(const m of R.mB)R.grp.remove(m);R.mB=null}
  if(R.bG){R.bG.dispose();R.bG=null}
  if(bau&&!NOCLIP[o.type]){if(!R.clip){R.clip=mkClipMat();R.prog=0;R.clip.clippingPlanes[0].constant=.15}
   // alle Teile des Rohbaus zu EINER Geometrie (ein Draw Call je Baustelle)
   const gs=[];for(const k of['B','T','K','P']){const g=R.e.G[k];if(g)gs.push(g)}let mg=null;
   if(gs.length>1){const nm=Object.keys(gs[0].attributes);const ok=gs.every(g=>{const n=Object.keys(g.attributes);return n.length===nm.length&&nm.every(a=>g.attributes[a])&&!!g.index===!!gs[0].index});
    if(ok)try{mg=mergeGeometries(gs.map(mitAG))}catch(e){mg=null}}
   R.mB=[];if(mg){R.bG=mg;const m=new THREE.Mesh(mg,R.clip);m.castShadow=true;m.receiveShadow=true;R.grp.add(m);R.mB.push(m)}
   else for(const g of gs){const m=new THREE.Mesh(g,R.clip);m.castShadow=true;m.receiveShadow=true;R.grp.add(m);R.mB.push(m)}}
  else if(R.clip){R.clip.dispose();R.clip=null}
  R.st=st;R.grp.position.set(o.x,0,o.z);R.grp.rotation.y=angOf(o);R.grp.updateMatrixWorld(true);R.grp.visible=!R.hidden;
  R.fx=fxWorld(R.e.X.fx,o.x,o.z,angOf(o),st==='ok');if(up)hinDazu(R,o);markTile(R)}
 const BATCH={},dirtyT=new Set();
 function markTile(R){if(R.tileKey)dirtyT.add(R.tileKey);R.tileKey=R.area+'|'+tileOf(R.area,R.o.x,R.o.z);dirtyT.add(R.tileKey)}
 function rebuildBatches(){const MAT={B:W.mats.world,T:W.mats.tree,K:W.mats.crownOrch,P:W.mats.plant,S:W.mats.sign};
  for(const tk of dirtyT){const a=tk.split('|')[0],old=BATCH[tk];if(old)for(const m of old){A[a].grp.remove(m);m.geometry.dispose()}
   const parts={B:[],T:[],K:[],P:[],S:[]};
   for(const id in REC){const R=REC[id];if(R.tileKey!==tk||R.hidden||!R.e)continue;if(R.scaf)parts.B.push(R.scaf.clone().applyMatrix4(R.grp.matrixWorld));for(const k in parts){const g=R.e.G[k];if(!g||(R.mB&&k!=='S'))continue;parts[k].push(g.clone().applyMatrix4(R.grp.matrixWorld))}}
   const out=[];for(const k in parts){if(!parts[k].length)continue;const g=mergeGeometries(k==="S"?parts[k]:parts[k].map(mitAG));parts[k].forEach(q=>q.dispose());g.computeBoundingSphere();
    const m=new THREE.Mesh(g,MAT[k]);m.castShadow=k!=='P'&&k!=='S';m.receiveShadow=true;m.name='objekte-'+tk+'-'+k;A[a].grp.add(m);out.push(m)}
   BATCH[tk]=out}dirtyT.clear()}
 function makeRec(o){const R={id:o.id,o,area:o.area,grp:new THREE.Group(),tileKey:null,e:null,mB:null,bG:null,st:null,hidden:false,clip:null,scaf:null,prog:0,progT:0,fx:null,sig:''};
  R.grp.name='obj-'+o.id;A[o.area].grp.add(R.grp);REC[o.id]=R;return R}
 function removeRec(R){A[R.area].grp.remove(R.grp);if(R.tileKey)dirtyT.add(R.tileKey);release(R.e);if(R.gw)R.gw.g.return();if(R.scaf)R.scaf.dispose();if(R.bG)R.bG.dispose();if(R.clip)R.clip.dispose();delete REC[R.id];delete ANCH[R.id]}
 let objCheckT=0;
 function syncObjects(force){const list=objList(),seen=new Set();let changed=!!force;
  for(const o of list){seen.add(o.id);OBJ_BY[o.id]=o;if(STATIC_T[o.type]&&isFixed(o))continue;if(!A[o.area])continue;
   let R=REC[o.id];if(!R)R=makeRec(o);const sig=geoKey(o)+(imAusbau(o)?'|up':'')+'|'+(o.state||'ok')+'|'+o.x+'|'+o.z+'|'+(o.rot||0)+'|'+o.area;
   if(R.sig!==sig){updRec(R,o);R.sig=sig;changed=true}else R.o=o}
  for(const id in REC)if(!seen.has(id)){removeRec(REC[id]);changed=true}
  for(const id in OBJ_BY)if(!seen.has(id)){delete OBJ_BY[id];delete ANCH[id]}
  if(dirtyT.size)rebuildBatches();
  if(changed){rebuildHits();stampBlocked();for(const a of AREAS)composeMask(a);rebuildLights();for(const a of AREAS)if(A[a].tuftPts)buildTufts(a);dynDirty=true;W.shDirty=true;W.objVer=(W.objVer|0)+1}
  return changed}
 // Baufortschritt (Schnittebene) gleitend nachführen
 function stepBau(dt,read){for(const id in REC){const R=REC[id];if(R.st!=='bau')continue;
   if(read){let v=null;try{v=GAME.view(id)}catch(e){}R.progT=cl(v&&v.progress!=null?v.progress:R.progT,0,1)}
   const old=R.prog;R.prog+=(R.progT-R.prog)*Math.min(1,Math.max(dt,.05)*2);if(R.clip&&PLANT[R.o.type]){R.clip.clippingPlanes[0].constant=99;const q=R.prog*R.prog*(3-2*R.prog),sc=.13+.87*q;if(R.mB)for(const m of R.mB)m.scale.setScalar(sc)}else if(R.clip)R.clip.clippingPlanes[0].constant=.15+(R.e.X.h+.4)*R.prog;if(Math.abs(R.prog-old)>.004)W.shDirty=true}}

 /* ---------- PLATZIEREN: Vorschau („Geist“), Raster im Bearbeiten-Modus, Baubarkeit ---------- */
 const GH={g:null,grp:null,e:null,key:'',plate:null,x:0,z:0,w:1,d:1,drag:null,valid:true,sx:0,sy:0,area:'hof'};
 function plateMat(){return new THREE.ShaderMaterial({transparent:true,depthWrite:false,toneMapped:false,uniforms:{uCol:{value:new THREE.Color(0x5bd66a)},uOp:{value:1},uS:{value:new THREE.Vector2(1,1)}},
  vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform vec3 uCol;uniform float uOp;uniform vec2 uS;varying vec2 vUv;void main(){vec2 d=min(vUv,1.-vUv)*uS;float e=min(d.x,d.y);
  float a=.24+.7*(1.-smoothstep(.06,.16,e));gl_FragColor=vec4(uCol,a*uOp);}`})}
 function setGhost(g){if(!g){GH.g=null;GH.drag=null;if(GH.grp){GH.grp.visible=false;GH.plate.visible=false}return}
  if(!GH.grp){GH.grp=new THREE.Group();W.scene.add(GH.grp);GH.mat=new THREE.MeshLambertMaterial({map:W.mats.pal,vertexColors:true,transparent:true,opacity:.62,depthWrite:true});
   GH.plate=new THREE.Mesh(new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),plateMat());GH.plate.renderOrder=8;GH.plate.frustumCulled=false;W.scene.add(GH.plate)}
  const b=g.id?objById(g.id):null,o={id:g.id||'ghost',key:g.key||(b&&b.key),type:g.type||(b&&b.type),crop:g.crop||(b&&b.crop),x:g.x,z:g.z,rot:g.rot|0,w:g.w,d:g.d,movable:true,state:'ok',
   stand:null};{const fd=(DEF_FP[o.type]||[2,2])[1]/2+.8,q=o.rot%4;if(PEN[o.type])o.stand=[g.x+[0,fd,0,-fd][q],g.z+[fd,0,-fd,0][q]]}
  if(!o.type&&o.key){const p=o.key.split(':');o.type=p[0].startsWith('d_')?'deko':p[0];o.crop=o.crop||p[1]}
  if(!o.w||!o.d){const fp=DEF_FP[o.key]||DEF_FP[o.type]||[2,2],odd=o.rot%2===1;o.w=odd?fp[1]:fp[0];o.d=odd?fp[0]:fp[1]}
  const key=geoKey(o);if(key!==GH.key){for(const m of GH.grp.children.slice())GH.grp.remove(m);release(GH.e);GH.e=acquire(o);GH.key=key;
   for(const k of['B','T','K','P']){const geo=GH.e.G[k];if(!geo)continue;const m=new THREE.Mesh(geo,GH.mat);m.renderOrder=9;GH.grp.add(m)}}
  GH.g=g;GH.x=o.x;GH.z=o.z;GH.w=o.w;GH.d=o.d;GH.valid=g.valid!==false;GH.area=g.area||(b&&b.area)||'hof';GH.grp.position.set(o.x,.02,o.z);GH.grp.rotation.y=angOf(o);GH.grp.visible=GH.area===W.area;
  GH.plate.position.set(o.x,.07,o.z);GH.plate.scale.set(o.w,1,o.d);GH.plate.material.uniforms.uS.value.set(o.w,o.d);GH.plate.material.uniforms.uCol.value.set(GH.valid?0x5bd66a:0xe5483c);GH.plate.visible=GH.grp.visible}
 function ghostHit(x,y){if(!GH.g||!GH.grp||!GH.grp.visible)return null;const cv=W.renderer.domElement,r=cv.getBoundingClientRect();ndc.set((x-r.left)/r.width*2-1,-(y-r.top)/r.height*2+1);rc.setFromCamera(ndc,W.camera);
  if(rc.ray.intersectPlane(gpl,tv)&&Math.abs(tv.x-GH.x)<=GH.w/2+.6&&Math.abs(tv.z-GH.z)<=GH.d/2+.6)return{ox:GH.x-tv.x,oz:GH.z-tv.z};
  for(const m of GH.grp.children){const h=rc.intersectObject(m,false)[0];if(h&&rc.ray.intersectPlane(gpl,tv))return{ox:GH.x-tv.x,oz:GH.z-tv.z}}return null}
 function ghostMove(x,y){const cv=W.renderer.domElement,r=cv.getBoundingClientRect();GH.sx=x-r.left;GH.sy=y-r.top;ndc.set(GH.sx/r.width*2-1,-GH.sy/r.height*2+1);rc.setFromCamera(ndc,W.camera);
  if(!rc.ray.intersectPlane(gpl,tv))return;const b=LAYOUT.areas[W.area].bounds,nx=cl(Math.round(tv.x+GH.drag.ox),b[0]+1,b[1]-1),nz=cl(Math.round(tv.z+GH.drag.oz),b[2]+1,b[3]-1);
  if(nx!==GH.x||nz!==GH.z){GH.x=nx;GH.z=nz;GH.grp.position.set(nx,.02,nz);GH.plate.position.set(nx,.07,nz);CORE.emit('ghost:move',{x:nx,z:nz})}CORE.emit('input')}
 // Am Bildrand mitschieben, während die Vorschau gezogen wird
 function ghostEdgePan(dt){if(!GH.drag)return;const cv=W.renderer.domElement,w=cv.clientWidth,h=cv.clientHeight,m=Math.min(70,w*.12);let vx=0,vz=0;
  if(GH.sx<m)vx=-1;else if(GH.sx>w-m)vx=1;if(GH.sy<m+60)vz=-1;else if(GH.sy>h-m-60)vz=1;if(!vx&&!vz)return;const k=CAM.cd*.35*dt;CAM.tx+=vx*k;CAM.tz+=vz*k}
 const EDIT={on:false,mesh:null};
 function setEdit(on){EDIT.on=!!on;if(!EDIT.mesh){const gs=[];for(const z of LAYOUT.buildZone||[]){if(z.area!=='hof')continue;const g=new THREE.PlaneGeometry(z.x1-z.x0,z.z1-z.z0).rotateX(-Math.PI/2);g.translate((z.x0+z.x1)/2,.04,(z.z0+z.z1)/2);gs.push(g)}
   if(!gs.length)return;EDIT.mesh=new THREE.Mesh(mergeGeometries(gs.map(mitAG)),new THREE.ShaderMaterial({transparent:true,depthWrite:false,toneMapped:false,uniforms:{uOp:{value:1}},
    vertexShader:'varying vec3 vW;void main(){vec4 p=modelMatrix*vec4(position,1.);vW=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
    fragmentShader:`uniform float uOp;varying vec3 vW;void main(){vec2 g=abs(fract(vW.xz)-.5);float l=smoothstep(.44,.49,max(g.x,g.y));
    vec2 g5=abs(fract(vW.xz*.2)-.5);float l5=smoothstep(.485,.497,max(g5.x,g5.y));gl_FragColor=vec4(vec3(1.,.98,.9),(.05+.16*l+.14*l5)*uOp);}`}));
   gs.forEach(g=>g.dispose());EDIT.mesh.renderOrder=2;EDIT.mesh.frustumCulled=false;EDIT.mesh.raycast=()=>{};A.hof.grp.add(EDIT.mesh)}
  EDIT.mesh.visible=EDIT.on}
 function hideObject(id,b){const R=REC[id];if(!R||R.hidden===!!b)return;R.hidden=!!b;R.grp.visible=!R.hidden;if(R.tileKey){dirtyT.add(R.tileKey);rebuildBatches()}rebuildLights();dynDirty=true;W.shDirty=true}
 // Baubarkeit: festes Raster (25 cm) – Bauflächen minus Wasser, Straße, Pättkes/Hofplatz, feste Objekte samt Stand-Punkten, Bäume/Hecken, Deko
 const NB={};
 const inZone=(a,x,z,m=0)=>(LAYOUT.buildZone||[]).some(q=>q.area===a&&x>=q.x0-m&&x<=q.x1+m&&z>=q.z0-m&&z<=q.z1+m);
 function buildBuildable(){const a='hof',D=A[a],b=LAYOUT.areas[a].bounds,nx=Math.round((b[1]-b[0])/RS),nzz=Math.round((b[3]-b[2])/RS),g=new Uint8Array(nx*nzz).fill(1);
  const Z=(LAYOUT.buildZone||[]).filter(q=>q.area===a),zx0=Math.min(...Z.map(q=>q.x0))-2,zx1=Math.max(...Z.map(q=>q.x1))+2,zz0=Math.min(...Z.map(q=>q.z0))-2,zz1=Math.max(...Z.map(q=>q.z1))+2;
  const blk=D.blk.filter(q=>q.t===0?(q.x1>zx0&&q.x0<zx1&&q.z1>zz0&&q.z0<zz1):(q.x+q.r>zx0&&q.x-q.r<zx1&&q.z+q.r>zz0&&q.z-q.r<zz1));
  for(let j=0;j<nzz;j++)for(let i=0;i<nx;i++){const x=b[0]+(i+.5)*RS,z=b[2]+(j+.5)*RS;if(!inZone(a,x,z))continue;
   if(pathDist(a,x,z)<.1)continue;if(Math.abs(z-LAYOUT.road.z)<LAYOUT.road.w/2+.4)continue;if(brookQ(x,z)<BR.w/2+1.1)continue;
   let bad=false;for(const o of LAYOUT.objects)if(o.area===a){if(Math.abs(x-o.x)<o.w/2+.4&&Math.abs(z-o.z)<o.d/2+.4){bad=true;break}if(o.stand&&Math.hypot(x-o.stand[0],z-o.stand[1])<1.1){bad=true;break}}
   if(!bad)for(const q of blk)if(q.t===0?(x>q.x0&&x<q.x1&&z>q.z0&&z<q.z1):Math.hypot(x-q.x,z-q.z)<q.r){bad=true;break}
   if(!bad)for(const s of Object.values(LAYOUT.spots))if(s.area===a&&Math.hypot(x-s.x,z-s.z)<.9){bad=true;break}
   if(!bad)g[j*nx+i]=0}
  NB[a]={g,nx,nz:nzz,b}}
 function buildable(area,x,z){const R=NB[area];if(!R)return false;const i=Math.floor((x-R.b[0])/RS),j=Math.floor((z-R.b[2])/RS);if(i<0||j<0||i>=R.nx||j>=R.nz)return false;return R.g[j*R.nx+i]===0}

 /* ---------- PFLANZEN & WALD ----------
    Baumarten als Instanzen: Fichte (Sterne aus hängenden Zweigetagen, nah + fern), Kiefer, Eiche, Birke, Kopfweide.
    Laubkronen sind eigene Instanzen mit Kronen-Material (Herbstfarben über instanceColor, im Winter kahl). */
 function starTier(B,y,R,h,pts,inner,droop,t,sd){const g=new THREE.BufferGeometry(),pos=[0,y+h,0],idx=[];seed(sd);
  for(let i=0;i<pts*2;i++){const a=i/(pts*2)*6.283+(rnd()-.5)*.12,o=i%2===0,r=o?R*(.9+rnd()*.2):R*inner;pos.push(Math.cos(a)*r,o?y-droop*(.8+rnd()*.4):y+h*.18,Math.sin(a)*r)}
  for(let i=0;i<pts*2;i++){const a=1+i,b=1+(i+1)%(pts*2);idx.push(0,b,a)}
  g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();B.g(g,C.lf,0,0,0,0,0,0,1,1,1,t)}
 function geoFichte(far){const B=new Bd(),t=[.5,.74,.66];B.cyl(.1,.2,1.3,C.wd2,0,0,0,6,.9);
  const T=far?[[.9,2.2,2.3],[2.7,1.5,2.1],[4.3,.8,1.9]]:[[.85,2.15,1.5],[1.95,1.8,1.45],[2.95,1.45,1.4],[3.85,1.1,1.3],[4.7,.72,1.35]];
  T.forEach(([y,R,h],i)=>starTier(B,y,R,h,far?6:9,.5,.42,t.map(v=>v*(1+i*.05)),i*7+(far?3:1)));return B.geo()}
 function geoKiefer(){const B=new Bd();B.cyl(.11,.19,4.6,C.wd,0,0,0,6,[1.05,.72,.55]);B.twig(.05,.07,1.2,C.wd,.35,3.9,0,0,0,-.9,4,[1.05,.72,.55]);B.twig(.05,.07,1,C.wd,-.3,4.2,.1,0,0,.9,4,[1.05,.72,.55]);
  const t=[.55,.8,.62];B.blob(1.15,C.lf,.1,5.1,0,1.3,.55,1.2,t,.22,1);B.blob(.85,C.lf,.75,4.55,.2,1.2,.5,1.1,t.map(v=>v*.92),.22,2,0);B.blob(.8,C.lf,-.6,4.9,-.2,1.2,.5,1.1,t.map(v=>v*1.06),.22,3,0);return B.geo()}
 function geoEicheStamm(){const B=new Bd();B.cyl(.22,.36,2.4,C.wd2,0,0,0,6,.95);
  for(const[a,l,t,y]of[[.3,1.6,.75,2.1],[2.2,1.5,.8,2.2],[4.1,1.4,.7,2.0],[5.4,1.2,.55,2.6]]){B.twig(.07,.15,l,C.wd2,Math.cos(a)*l*.3,y+l*.35,Math.sin(a)*l*.3,Math.sin(a)*t,0,-Math.cos(a)*t,5,.95);
   B.twig(.03,.05,.9,C.wd2,Math.cos(a)*l*.62,y+l*.78,Math.sin(a)*l*.62,Math.sin(a+.6)*t*1.3,0,-Math.cos(a+.6)*t*1.3,4,.95)}return B.geo()}
 function geoEicheKrone(){const B=new Bd();[[1.55,0,3.5,0],[1.15,1,3.2,.45],[1.1,-.95,3.25,-.35],[1,.2,4.35,.1],[.95,-.35,3.1,.95]].forEach(([r,x,y,z],i)=>B.blob(r,C.lf,x,y,z,1,.86,1,[.88,1,1.1][i%3],.17,i,i<2?1:0));return B.geo()}
 function geoEicheKroneW(){const B=new Bd();for(const[a,l,y]of[[.3,1.6,2.1],[2.2,1.5,2.2],[4.1,1.4,2.0],[5.4,1.2,2.6]]){for(let k=0;k<2;k++){const r=l*(.5+k*.3),aa=a+(k?.4:-.3);B.twig(.015,.03,.9,C.wd2,Math.cos(aa)*r,y+l*(.55+k*.25)+.3,Math.sin(aa)*r,Math.sin(aa)*.9,0,-Math.cos(aa)*.9,3,.95)}B.blob(.42,C.lf,Math.cos(a)*l*.7,y+l*.85+.4,Math.sin(a)*l*.7,1.5,.42,1.5,1,.3,a,0)}B.blob(.5,C.lf,0,3.85,0,1.5,.45,1.5,1,.3,7,0);return B.geo()}
 function geoBirkeKroneW(){const B=new Bd();for(let k=0;k<4;k++){const a=k*1.57+.4,r=.35+(k%2)*.2,y=3.2+k*.25;B.twig(.012,.025,1,C.wd2,Math.cos(a)*r,y+.4,Math.sin(a)*r,Math.sin(a)*.5,0,-Math.cos(a)*.5,3,.8);B.blob(.26,C.lf,Math.cos(a)*r*1.5,y+.75,Math.sin(a)*r*1.5,1.4,.45,1.4,1,.3,k,0)}B.blob(.32,C.lf,0,4.55,0,1,.8,1,1,.3,9,0);return B.geo()}
 function geoBirkeStamm(){const B=new Bd();B.cyl(.11,.16,4.2,C.wh,0,0,0,6,[1,.98,.94]);for(const y of[.6,1.5,2.5,3.4])B.boxC(.26,.06,.05,C.dk,0,y,.11,0,(y*3.1)%1.4-.7,0,.9);
  for(const[a,y]of[[.5,2.6],[2.6,3.1],[4.4,3.4],[1.5,3.8]])B.twig(.025,.045,1.3,C.wd2,Math.cos(a)*.35,y+.4,Math.sin(a)*.35,Math.sin(a)*.6,0,-Math.cos(a)*.6,4,[.8,.75,.75]);return B.geo()}
 function geoBirkeKrone(){const B=new Bd(),t=[1.15,1.15,.8];B.blob(1.05,C.lf,0,4.3,0,.85,1.35,.85,t,.2,2);B.blob(.7,C.lf,.45,3.5,.2,1,1.1,1,t.map(v=>v*.95),.2,3);B.blob(.6,C.lf,-.42,3.7,-.2,1,1.1,1,t.map(v=>v*1.05),.2,5,0);return B.geo()}
 function geoWeideStamm(){const B=new Bd();B.cyl(.32,.42,1.9,C.wd2,0,0,0,8,[.85,.82,.78]);B.blob(.48,C.wd2,0,1.95,0,1.1,.65,1.1,[.85,.82,.78],.25,4,0);seed(5);
  for(let i=0;i<14;i++){const a=i*.45+rnd()*.3,t=.15+rnd()*.35,l=1.4+rnd()*1.1;B.twig(.02,.035,l,C.wd,Math.cos(a)*(.25+Math.sin(t)*l*.5),2.05+l*.47,Math.sin(a)*(.25+Math.sin(t)*l*.5),Math.sin(a)*t,0,-Math.cos(a)*t,4,[1.1,.75,.45])}return B.geo()}
 function geoWeideKrone(){const B=new Bd(),t=[1.05,1.1,.9];B.blob(1.15,C.lf,0,3.1,0,1.15,.85,1.15,t,.25,7);B.blob(.75,C.lf,.6,2.75,.3,1,.8,1,t,.25,8);return B.geo()}
 function geoHecke(){const B=new Bd();B.blob(.85,C.lf,0,.55,0,1.25,.85,1.05,[.78,.95,.82],.22,3);B.blob(.55,C.lf,.55,.7,.2,1,.9,1,[.86,1.02,.86],.22,4,0);return B.geo()}
 function geoTuft0(){const B=new Bd();for(let k=0;k<4;k++){const a=k*1.6;B.g(new THREE.ConeGeometry(.05,.45+k*.07,3,1,true),C.gr,Math.cos(a)*.07,.22+k*.035,Math.sin(a)*.07,Math.sin(a)*.35,0,-Math.cos(a)*.35,1,1,1,k%2?TI.olive:1)}return B.geo()}
 function geoTuft(){return grasGeo(9,.34,.2,4)}
 function geoTuftH(){return grasGeo(13,.8,.2,9,false,true)}
 function geoStone(){const B=new Bd(false);B.g(new THREE.DodecahedronGeometry(.32,0),C.sn,0,.08,0,0,0,0,1,.55,.85,[.95,.97,1]);return B.geo()}
 function geoFlowers(){const B=new Bd();flowers(B,-.5,.5,-.5,.5,6,9);return B.geo()}

 /* Platzierung: Pfad-/Objekt-/Wasserabstand prüfen */
 function segDist(x,z,ax,az,bx,bz){const dx=bx-ax,dz=bz-az,l2=dx*dx+dz*dz||1,t=cl(((x-ax)*dx+(z-az)*dz)/l2,0,1);return Math.hypot(x-ax-dx*t,z-az-dz*t)}
 function pathDist(a,x,z){let d=1e9;for(const p of LAYOUT.paths)if(p.area===a)for(let i=0;i<p.pts.length-1;i++)d=Math.min(d,segDist(x,z,p.pts[i][0],p.pts[i][1],p.pts[i+1][0],p.pts[i+1][1])-p.w/2);
  for(const p of A[a].extraPaths)for(let i=0;i<p.pts.length-1;i++)d=Math.min(d,segDist(x,z,p.pts[i][0],p.pts[i][1],p.pts[i+1][0],p.pts[i+1][1])-p.w/2);return d}
 function free(a,x,z,m,zoneOK){const D=A[a];if(pathDist(a,x,z)<m)return false;if(!zoneOK&&inZone(a,x,z,.8))return false;
  for(const o of LAYOUT.objects)if(o.area===a){const e=o.w*o.d>40?2.6:.6;if(Math.abs(x-o.x)<o.w/2+m+e&&Math.abs(z-o.z)<o.d/2+m+e)return false;if(Math.hypot(x-o.stand[0],z-o.stand[1])<1.3+m)return false}
  for(const b of D.blk)if(b.t===0?(x>b.x0-m&&x<b.x1+m&&z>b.z0-m&&z<b.z1+m):Math.hypot(x-b.x,z-b.z)<b.r+m)return false;
  for(const s of Object.values(LAYOUT.spots))if(s.area===a&&Math.hypot(x-s.x,z-s.z)<1.4+m)return false;
  for(const t of LAYOUT.travel)if(t.from===a&&Math.hypot(x-t.arrive[0],z-t.arrive[1])<1.5+m)return false;
  if(a==='hof'){if(brookQ(x,z)<BR.w/2+.9+m)return false;if(Math.abs(z-LAYOUT.road.z)<LAYOUT.road.w/2+.8+m)return false}
  for(const p of LAYOUT.ponds)if(p.area===a&&Math.hypot(x-p.x,z-p.z)<p.r+1.2+m)return false;
  for(const s of D.stegs)if(x>s.x0-1-m&&x<s.x1+1+m&&z>s.z0-1-m&&z<s.z1+1+m)return false;return true}
 // Poisson-artige Streuung mit Raster-Hash für den Mindestabstand
 function scatter(a,n,box,minD,accept){const out=[],cell=minD,H=new Map(),key=(i,j)=>i*7919+j;
  for(let k=0;k<n;k++){const x=box[0]+rnd()*(box[1]-box[0]),z=box[2]+rnd()*(box[3]-box[2]),r=accept(x,z);if(!r)continue;
   const i=Math.floor(x/cell),j=Math.floor(z/cell);let ok=true;
   for(let di=-1;di<=1&&ok;di++)for(let dj=-1;dj<=1&&ok;dj++){const L=H.get(key(i+di,j+dj));if(L)for(const q of L)if(Math.hypot(q.x-x,q.z-z)<minD*(q.r||1)){ok=false;break}}
   if(!ok)continue;const p={x,z,r:typeof r==='number'?r:1,v:r};out.push(p);const kk=key(i,j);(H.get(kk)||H.set(kk,[]).get(kk)).push(p)}return out}
 function pickKind(mix){let r=rnd(),acc=0;for(const[k,p]of mix){acc+=p;if(r<acc)return k}return mix[0][0]}
 // Sicht frei halten: kein Baum dicht am Weg, an antippbaren Dingen oder südlich davor (dort steht die Kamera und die Krone würde sie verdecken)
 function sichtFrei(a,x,z){if(pathDist(a,x,z)<2.3)return false;for(const o of LAYOUT.objects){if(o.area!==a)continue;const dx=Math.abs(x-o.x)-o.w/2,dz=z-o.z,weg=o.type==='weg';if(Math.hypot(Math.max(0,dx),Math.max(0,Math.abs(dz)-o.d/2))<(weg?4.5:2.6))return false;if(dx<(weg?4:2.2)&&dz>0&&dz-o.d/2<(weg?15:9))return false}return true}
 function plantForest(a){const D=A[a],[cx,cz]=areaC(a),b=LAYOUT.areas[a].bounds,hw=(b[1]-b[0])/2,hd=(b[3]-b[2])/2;seed(a==='hof'?101:a==='dorf'?303:202);
  const farX=hw+12,farZ=hd+12,T=D.trees,add=(k,x,z,s)=>{const far=Math.abs(x-cx)>farX||Math.abs(z-cz)>farZ;if(!sichtFrei(a,x,z)){rnd();return}if(far)k='fichteF';T[k].push({x,z,s,ry:rnd()*6.28});
   if(Math.abs(x-cx)<hw+20&&Math.abs(z-cz)<hd+20)D.aoC.push({x,z,r:1.3*s,amt:.4});if(a==='wald'&&Math.abs(x-cx)<hw+14&&Math.abs(z-cz)<hd+14)D.dirtC.push({x,z,r:3.6*s,amt:.14});if(k!=='fichteF')blockC(D,x,z,.45*s)};
  const dense=[['fichte',.5],['kiefer',.2],['birke',.14],['eiche',.16]],light=[['eiche',.55],['birke',.45]],wald=[['eiche',.26],['birke',.3],['fichte',.32],['kiefer',.12]];
  const sc=LAYOUT.scenery||{},inFeld=(x,z)=>(sc.felder||[]).some(f=>x>f.x0-2&&x<f.x1+2&&z>f.z0-2&&z<f.z1+2),inWiese=(x,z)=>(sc.wiesen||[]).some(w=>w.area===a&&Math.hypot(x-w.x,z-w.z)<w.r+1);
  const ob=sc.obstwiese,inObst=(x,z)=>ob&&ob.area===a&&x>ob.x0-2&&x<ob.x1+2&&z>ob.z0-2&&z<ob.z1+2;
  const pts=scatter(a,a==='hof'?16000:9000,[cx-hw-34,cx+hw+34,cz-hd-30,cz+hd+30],2.9,(x,z)=>{const inB=x>b[0]+1&&x<b[1]-1&&z>b[2]+1&&z<b[3]-1;let p=0,mix=dense;
   if(a==='hof'){const bx=brookX(z);
    if(!inB){if(z<b[2])p=.95;else if(x<b[0])p=.9;else if(x>b[1])p=.35,mix=light;else p=.3,mix=light;if(inFeld(x,z))p=0;if(Math.abs(z-LAYOUT.road.z)<6)p=0}
    else if(x<bx-3.4)p=z<-36?.7:.14,mix=z<-36?dense:light;else if(z<-38)p=.55;else if(x>44&&!inObst(x,z))p=.12,mix=light;
    if(inWiese(x,z)||inObst(x,z))p=0}
   else if(a==='dorf'){if(!inB){p=inFeld(x,z)?0:.55;mix=Math.abs(z-cz)>hd+14?dense:light}else p=(Math.abs(x-cx)>hw-6||Math.abs(z-cz)>hd-5)?.3:0,mix=light}
   else{if(inB){p=z>28?.06:.42;mix=wald}else p=.97}
   if(Math.abs(x-cx)>farX||Math.abs(z-cz)>farZ)p*=.36;
   if(rnd()>p||!free(a,x,z,.9))return 0;return{mix}});
  for(const q of pts){const k=pickKind(q.v.mix||dense),s=k==='fichte'?.85+rnd()*.6:k==='kiefer'?.9+rnd()*.35:.85+rnd()*.4;add(k,q.x,q.z,s)}
  if(a==='hof'){for(const[k,x,z,s]of[['eiche',-15,-26,1.25],['birke',-12,-28,1],['eiche',25,-27,1.3],['birke',44,-20,1.05],['birke',41,-24,.95],['eiche',-30.5,-30,1.3],
    ['birke',-33,20,1],['eiche',-48,10,1.3],['birke',-52,-2,1.05],['eiche',-36,32,1.2],['birke',30,38,1],['eiche',-20.5,16.5,1.05]])if(free(a,x,z,.3))add(k,x,z,s);
   for(const[z,side]of[[-17,1],[-3,1],[16,1],[21.5,1],[-25,-1],[-9,-1],[12,-1],[19,-1],[-33,1],[-44,-1],[28,1],[30,-1],[-40,1]]){const bx=brookX(z),x=bx+side*(BR.w/2+1.6);if(sichtFrei(a,x,z)&&(free(a,x,z,-.3,true)||Math.abs(z)>30)){T.weide.push({x,z,s:.9+rnd()*.25,ry:rnd()*6});blockC(D,x,z,.5);D.aoC.push({x,z,r:1.4,amt:.45})}}
   // Allee entlang der Landstraße (Eichen), Kopfweiden um den Teich
   const al=sc.allee;if(al)for(const zz of al.z)for(let x=al.x0;x<=al.x1;x+=al.step){const xx=x+(rnd()-.5)*1.5;if(Math.abs(xx-5)<5||Math.abs(xx+5)<3||Math.abs(xx+15)<3||Math.abs(xx-brookX(LAYOUT.road.z))<5||Math.abs(xx+9)<2.5||Math.abs(xx+7.4)<2||!sichtFrei(a,xx,zz))continue;
    T.eiche.push({x:xx,z:zz,s:1.05+rnd()*.25,ry:rnd()*6});blockC(D,xx,zz,.55)}
   for(const p of LAYOUT.ponds)if(p.area===a)for(let i=0;i<4;i++){const an=i*1.7+.4,x=p.x+Math.cos(an)*(p.r+2),z=p.z+Math.sin(an)*(p.r+2);if(!sichtFrei(a,x,z))continue;T.weide.push({x,z,s:1+rnd()*.2,ry:rnd()*6});blockC(D,x,z,.5)}}}
 // Bäume und Büsche auseinanderrücken: kein Baum in einer Hecke oder in einem anderen Baum, kein Busch am Stamm oder in einem anderen Busch
 function entzerren(a){const D=A[a],T=D.trees,weg=p=>{const i=D.blk.findIndex(b=>b.t===1&&b.x===p.x&&b.z===p.z);if(i>=0)D.blk.splice(i,1);const j=D.aoC.findIndex(b=>b.x===p.x&&b.z===p.z);if(j>=0)D.aoC.splice(j,1)},ok=[];
  const wand=p=>(D.walls||[]).some(([ax,az,bx,bz,l])=>{const t=cl(((p.x-ax)*(bx-ax)+(p.z-az)*(bz-az))/(l*l),0,1);return Math.hypot(p.x-ax-(bx-ax)*t,p.z-az-(bz-az)*t)<2.7});
  for(const k of['eiche','birke','weide','kiefer','fichte'])for(const p of T[k])if(p.hecke)ok.push(p);
  for(const k of['weide','eiche','birke','kiefer','fichte'])T[k]=T[k].filter(p=>{if(p.hecke)return true;if(wand(p)||ok.some(q=>Math.hypot(q.x-p.x,q.z-p.z)<1.35*(p.s+q.s))){weg(p);return false}ok.push(p);return true});
  const B=[];D.hedge=D.hedge.filter(p=>{if(ok.some(q=>Math.hypot(q.x-p.x,q.z-p.z)<.55+.9*p.s)||!p.hecke&&(B.some(q=>Math.hypot(q.x-p.x,q.z-p.z)<.8*(p.s+q.s))||wand(p))){if(!p.hecke)weg(p);return false}B.push(p);return true})}
 // Streuobstwiese (Obstbäume in lockeren Reihen) und Blumenwiesen
 function obstwiese(a){const D=A[a],ob=(LAYOUT.scenery||{}).obstwiese;if(!ob||ob.area!==a)return;
  const h=(x,z,k)=>{const v=Math.sin(x*12.9898+z*78.233+k*37.719)*43758.5453;return v-Math.floor(v)};let n=0;
  for(let x=ob.x0+2,ix=0;x<=ob.x1-1;x+=6.5,ix++)for(let z=ob.z0+2,iz=0;z<=ob.z1-1;z+=6.5,iz++){const px=x+(h(x,z,1)-.5)*1.8+(iz%2)*1.2,pz=z+(h(x,z,2)-.5)*1.8;if(!free(a,px,pz,.5,true))continue;
   const X=newX(),kir=(n++%3)===1;if(kir)bKirsche(X,(ix*3+iz)%5,true);else bApfel(X,(ix*5+iz)%5,true);const sc=.78+h(x,z,3)*.3,ry=h(x,z,4)*6.28;
   const put=(src,dst)=>{const g=src.geo();g.applyMatrix4(_M.compose(_P.set(px,0,pz),_Q.setFromAxisAngle(_Y,ry),_S.set(sc,sc,sc)));dst.list.push(g)};
   put(X.T,D.soft);put(X.K,D.crownB);X.B.list.forEach(g=>g.dispose());if(X.P)X.P.list.forEach(g=>g.dispose());blockC(D,px,pz,.55);D.aoC.push({x:px,z:pz,r:2,amt:.45});
   for(let k=0;k<5;k++){const an=h(x,z,10+k)*6.28,r=1.6+h(x,z,20+k)*2.2;D.flowerPts.push({x:px+Math.cos(an)*r,z:pz+Math.sin(an)*r})}}
  // Bienenkästen am Rand der Obstwiese
  const bx=ob.x1-1.6,bz=ob.z1-3;for(let i=0;i<3;i++){const z=bz-i*1.5;if(!free(a,bx,z,.4,true))continue;
   D.base.box(.95,.7,.75,i===1?C.st:C.wh,bx,.35,z,0,i===1?TI.cream:[1,.97,.9],.04);D.base.box(1.1,.12,.9,C.rd,bx,1.05,z,0,[.9,.8,.75],.03);
   D.base.box(.3,.07,.12,C.dk,bx-.48,.5,z,0,.6);for(const q of[[-.35,-.28],[.35,-.28],[-.35,.28],[.35,.28]])D.base.box(.08,.35,.08,C.wd2,bx+q[0],0,z+q[1]);blockC(D,bx,z,.6)}
 }
 function blumenwiesen(a){const D=A[a],L=((LAYOUT.scenery||{}).wiesen||[]).filter(w=>w.area===a);seed(55);
  for(const w of L)for(let i=0;i<Math.round(w.r*w.r*.9);i++){const an=rnd()*6.28,r=Math.sqrt(rnd())*w.r;D.flowerPts.push({x:w.x+Math.cos(an)*r,z:w.z+Math.sin(an)*r})}}
 // Wallhecken: Erdwall (zusammengefasst) + Buschinstanzen + Überhälter
 function wallhecke(a,x0,z0,x1,z1,gap){const D=A[a],L=Math.hypot(x1-x0,z1-z0),n=Math.round(L/1.25),ang=Math.atan2(-(z1-z0),x1-x0);
  const segs=[];let s0=0;for(const g of gap||[]){segs.push([s0,g[0]]);s0=g[1]}segs.push([s0,1]);
  for(const[t0,t1]of segs){if(t1-t0<.02)continue;const ax=x0+(x1-x0)*t0,az=z0+(z1-z0)*t0,bx=x0+(x1-x0)*t1,bz=z0+(z1-z0)*t1,l=Math.hypot(bx-ax,bz-az);
   (D.walls||(D.walls=[])).push([ax,az,bx,bz,l]);
   // Büsche in gleichmäßigem Abstand; etwa alle 14 m steht statt eines Busches ein Baum, mit freiem Platz links und rechts
   const h=(i,k)=>{const v=Math.sin(ax*7.1+az*3.3+i*12.99+k*78.23)*43758.5453;return v-Math.floor(v)},m=Math.max(1,Math.round(l/1.65)),dx=(bx-ax)/l,dz=(bz-az)/l;let nb=5+(h(0,9)*5|0);
   for(let i=0;i<=m;i++){const u=i/m*l,q=(h(i,1)-.5)*.3;if(i===nb&&i<m-1){D.trees.eiche.push({x:ax+dx*u,z:az+dz*u,y:.3,s:1+h(i,2)*.25,ry:h(i,3)*6,hecke:1});nb+=7+(h(i,4)*5|0);continue}
    D.hedge.push({x:ax+dx*u-dz*q,z:az+dz*u+dx*q,y:.3,s:.92+h(i,5)*.26,ry:h(i,6)*6,hecke:1})}
   for(let i=0;i<=Math.round(l/1.5);i++){for(let k=0;k<4;k++)rnd();if(rnd()<.12){rnd();rnd()}}   // hält die Zufallsfolge für alles Weitere unverändert
   const nx=Math.sin(ang),nzz=Math.cos(ang);for(let k=0;k<=Math.ceil(l/1);k++){const t=k/Math.ceil(l/1);D.blk.push({t:1,x:ax+(bx-ax)*t,z:az+(bz-az)*t,r:1.45})}
   D.aoR.push({x:(ax+bx)/2,z:(az+bz)/2,w:Math.abs(bx-ax)+2.6,d:Math.abs(bz-az)+2.6,amt:.35,soft:1})}}
 // Grasbüschel, Blumen, Steine streuen
 function scatterSmall(a){const D=A[a],b=LAYOUT.areas[a].bounds;seed(a==='hof'?303:404);
  D.tuftPts=scatter(a,34000,[b[0]-10,b[1]+10,b[2]-10,b[3]+10],.34,(x,z)=>{{const q=nz(x*.17+3,1.3,z*.17)*.6+nz(x*.5,4.1,z*.5)*.4;const pd=pathDist(a,x,z);if(pd<-.12)return 0;if(rnd()>.05+.8*sst(.05,.45,q)+(pd<.45?.75:0))return 0}
   for(const o of LAYOUT.objects)if(o.area===a&&Math.abs(x-o.x)<o.w/2+.1&&Math.abs(z-o.z)<o.d/2+.1&&o.type!=='kuehe')return 0;
   if(a==='hof'&&(brookQ(x,z)<BR.w/2+.45||Math.abs(z-LAYOUT.road.z)<LAYOUT.road.w/2+.2))return 0;for(const p of LAYOUT.ponds)if(p.area===a&&Math.hypot(x-p.x,z-p.z)<p.r+.6)return 0;
   for(const s of D.stegs)if(x>s.x0&&x<s.x1&&z>s.z0&&z<s.z1)return 0;for(const s of D.kahl||[])if(Math.abs(x-s[0])<s[2]/2&&Math.abs(z-s[1])<s[3]/2)return 0;return 1});
  for(const p of D.tuftPts){p.s=.65+rnd()*.75;p.ry=rnd()*6.28;p.q=rnd()}
  D.flowerPts=scatter(a,3000,[b[0]-6,b[1]+6,b[2]-6,b[3]+6],2.2,(x,z)=>free(a,x,z,.2)?1:0).slice(0,a==='hof'?110:60);
  const more=scatter(a,600,[b[0]-8,b[1]+8,b[2]-8,b[3]+8],3.5,(x,z)=>free(a,x,z,.3)?1:0).slice(0,a==='hof'?40:70);for(const p of more)D.stones.push({x:p.x,y:0,z:p.z,s:.5+rnd()*1.1,snow:1})}

 /* ---------- ZUSTAND → 3D ----------
    Feldfrüchte je Sorte und Stufe, Obst, Eier, Brote, Pilze, Holz, Waren am Stand: InstancedMeshes, die neu befüllt werden,
    sobald sich der Zustand eines Objekts ändert (Ereignis 'obj' + Prüfung etwa jede Sekunde). */
 const CROPS=['weizen','moehre','kartoffel','gruenkohl'],CROP_M={};
 // Modelle aus MESHES (Quaternius): Stufe 0 jung, 1 halb, 2 reif. Maßstab je Sorte, damit die reife Pflanze gut aufs Feld passt
 const CROP_SC={weizen:.0108,moehre:.0085,gruenkohl:.0115},CROP_DY={weizen:0,moehre:.02,gruenkohl:.05};
 function meshGeos(name,st=0){const M0=typeof MESHES!=='undefined'&&MESHES[name]&&MESHES[name][st];if(!M0)return null;return M0.map(([pal,tint,b64])=>{const bin=atob(b64),n=bin.length/2,pos=new Float32Array(n);
   for(let i=0;i<n;i++){let v=bin.charCodeAt(i*2)|bin.charCodeAt(i*2+1)<<8;if(v>32767)v-=65536;pos[i]=v}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.computeVertexNormals();return[pal,tint,g]})}
 // Baum oder Strauch aus MESHES: Holz in Bd „T“, Laub in Bd „K“ (wiegt sich im Wind). Liefert die Fruchtstellen passend gedreht und skaliert
 function meshTree(T,K,name,sc,ry,ox=0,oz=0,leafT=1,barkT=1){const P=meshGeos(name);if(!P)return null;const k=sc/10,mul=(t,m)=>Array.isArray(m)?t.map((v,i)=>v*m[i]):t.map(v=>v*m);
  for(const[pal,tint,g]of P){const wood=pal!=='lf';(wood?T:K).g(g,C[pal],ox,0,oz,0,ry,0,k,k,k,mul(tint,wood?barkT:leafT))}
  const c=Math.cos(ry),sn=Math.sin(ry);return((typeof MESH_PTS!=='undefined'&&MESH_PTS[name])||[]).map(([x,y,z])=>[ox+(x*c+z*sn)*sc,y*sc,oz+(-x*sn+z*c)*sc])}
 function meshCrop(k,st){const P=meshGeos(k,st);if(!P)return null;const B=new Bd(),sc=CROP_SC[k]/10;
  for(const[pal,tint,g]of P){
   // Weizen: ein Halm allein wirkt dünn, darum steht an jeder Stelle ein Büschel aus fünf leicht gedrehten, etwas kräftigeren Halmen
   if(k==='weizen')for(let j=0;j<5;j++){const a=j*1.257+.4,r=j?.13:0,v=.86+((j*7)%5)*.07;B.g(g.clone(),C[pal],Math.cos(a)*r,0,Math.sin(a)*r,(j%2?.07:-.06),a*1.7,(j%3-1)*.06,sc*1.5,sc*v,sc*1.5,Array.isArray(tint)?tint.map(x=>x*(.94+j*.03)):tint)}
   else B.g(g,C[pal],0,CROP_DY[k]||0,0,0,0,0,sc,sc,sc,tint)}
  return B.geo()}
 function geoCrop(k,ripe){const B=new Bd();
  if(k==='weizen'){if(!ripe){B.blob(.27,C.lf,0,.22,0,1.05,.9,.95,[1.1,1.15,.8],.25,2,0)}if(!ripe)for(let s=0;s<6;s++){const a=s*1.05;B.g(new THREE.ConeGeometry(.03,.7,3,1,true),C.lf,Math.cos(a)*.05,.35,Math.sin(a)*.05,Math.sin(a)*.28,0,-Math.cos(a)*.28,1,1,1,[1.1,1.15,.78])}
   else{B.blob(.3,C.st,0,.42,0,1.05,1.15,.95,[1,.86,.52],.25,3,0);for(let s=0;s<5;s++){const a=s*1.26+.3,tl=(s-2)*.09;B.twig(.016,.02,.95,C.st,Math.cos(a)*.09,.47,Math.sin(a)*.09,tl,0,-tl,3,[1,.9,.66]);B.g(new THREE.SphereGeometry(.06,5,3),C.st,Math.cos(a)*.09-tl*.5,1.02,Math.sin(a)*.09,0,0,0,1,2.5,1,[1.08,.86,.48])}
    B.g(new THREE.ConeGeometry(.03,.5,3,1,true),C.st,.06,.25,0,0,0,-.4,1,1,1,[.9,.85,.55])}}
  else if(k==='moehre'){B.blob(ripe?.24:.18,C.lf,0,ripe?.22:.16,0,1.1,.8,1,1.15,.3,4,0);for(let q=0;q<(ripe?8:6);q++){const a=q*.9;B.g(new THREE.ConeGeometry(.045,ripe?.62:.45,3,1,true),C.lf,Math.cos(a)*.04,ripe?.32:.24,Math.sin(a)*.04,Math.sin(a)*.5,0,-Math.cos(a)*.5,1,1,1,q%2?1.1:1.25)}
   if(ripe){B.cyl(.1,.12,.16,C.rd,0,-.04,0,8,TI.orange);B.orb(.1,C.rd,0,.1,0,1,.5,1,TI.orange,7)}}
  else if(k==='kartoffel'){   // Kartoffel: Erdhügel, buschiges Kraut aus einzelnen Blättern; reif mit weißen Blüten und Knollen, die aus dem Hügel schauen
   B.orb(.34,C.so,0,.02,0,1.25,.4,1.25,.98,5);const n=ripe?8:6,R0=ripe?.21:.15,H0=ripe?.3:.2;
   for(let q=0;q<n;q++){const a=q*2.4,r=R0*(.55+(q%3)*.28),y=H0*(.75+(q%4)*.16),tl=.5+(q%3)*.12,t=q%2?[.78,1,.7]:[.9,1.08,.78];
    B.twig(.018,.024,y+.08,C.lf,Math.cos(a)*r*.5,(y+.08)/2+.06,Math.sin(a)*r*.5,Math.sin(a)*.35,0,-Math.cos(a)*.35,4,[.7,.9,.6]);
    B.orb(.12,C.lf,Math.cos(a)*r,y+.12,Math.sin(a)*r,1.25,.42,.95,t,5);B.orb(.085,C.lf,Math.cos(a+.5)*r*1.5,y+.06,Math.sin(a+.5)*r*1.5,1.2,.4,.9,t.map(v=>v*.94),5)}
   B.blob(ripe?.2:.14,C.lf,0,H0+.1,0,1.1,.75,1.1,[.86,1.05,.74],.2,2,0);
   if(ripe){for(let q=0;q<4;q++){const a=q*1.7+.4,r=.17;B.orb(.05,C.wh,Math.cos(a)*r,.5+(q%2)*.05,Math.sin(a)*r,1,.55,1,1,5);B.orb(.022,C.st,Math.cos(a)*r,.525+(q%2)*.05,Math.sin(a)*r,1,1,1,[1.1,.95,.4],4)}
    for(let q=0;q<3;q++){const a=q*2.2+1;B.orb(.085,C.wd,Math.cos(a)*.33,.09,Math.sin(a)*.33,1.25,.8,1,[1.28,1.1,.8],5)}}}
  else{const s=ripe?1:.6,t=[.55,.82,.82];B.cyl(.05,.07,.35*s,C.lf,0,0,0,5,[.7,.9,.7]);for(let q=0;q<(ripe?7:5);q++){const a=q*.9;B.blob(.2*s,C.lf,Math.cos(a)*.17*s,(.32+(q%3)*.1)*s,Math.sin(a)*.17*s,1,.85,1,q%2?t:t.map(v=>v*1.12),.35,q,0)}
   B.blob(.18*s,C.lf,0,.62*s,0,1,.9,1,t.map(v=>v*1.2),.35,9,0)}
  return B.geo()}
 const CROP_L={};function cropLayout(k){if(CROP_L[k])return CROP_L[k];const a=[];seed(k.length*13+1);
  const rows=[-1.6,-.8,0,.8,1.6],nz_=k==='weizen'?8:k==='moehre'?5:4;for(const x of rows)for(let j=0;j<nz_;j++)a.push([x+(rnd()-.5)*.1,-1.6+j*3.2/(nz_-1)+(rnd()-.5)*.1,rnd()*6.28,.9+rnd()*.2]);return CROP_L[k]=a}
 function geoWeeds(){const B=new Bd();tufts(B,-.6,.6,-.6,.6,5,3,.4,.9);B.blob(.3,C.lf,.2,.15,-.2,1.2,.7,1,[.85,1,.7],.25,2,0);B.g(new THREE.DodecahedronGeometry(.18,0),C.sn,-.35,.1,.3,0,0,0,1,.6,1,1);flowers(B,-.5,.5,-.5,.5,2,4);return B.geo()}
 function geoApple(){const B=new Bd(false);B.orb(.12,C.wh,0,0,0,1,.92,1,1,7);B.cyl(.012,.012,.07,C.dk,0,.1,0,3,1);return B.geo()}
 function geoNut(){const B=new Bd(false);for(let i=0;i<3;i++){const a=i*2.1;B.orb(.06,C.wh,Math.cos(a)*.05,0,Math.sin(a)*.05,1,1.2,1,1,5)}B.orb(.06,C.wh,0,.07,0,1.4,.4,1.4,.8,5);return B.geo()}
 function geoBerry(){const B=new Bd(false);for(let i=0;i<5;i++){const a=i*1.3;B.orb(.055,C.wh,Math.cos(a)*.06,(i%2)*.05,Math.sin(a)*.06,1,1,1,1,5)}return B.geo()}
 function geoEgg(){const B=new Bd();B.orb(.09,C.wh,0,.11,0,1,1.3,1,[1,.95,.85],7);return B.geo()}
 function geoLoaf(){const B=new Bd();B.orb(.22,C.wd,0,.1,0,1.25,.62,.9,[1.05,.95,.75],9);for(let i=0;i<3;i++)B.boxC(.04,.03,.22,C.st,-.12+i*.12,.22,0,0,.3,0,[1,.9,.7]);return B.geo()}
 function geoMush(){const B=new Bd();B.sp=1;for(const[x,z,k,a]of[[0,.1,1.25,0],[.48,.28,.85,0],[-.42,.38,.7,0],[.2,.62,.55,0],[.62,-.2,.75,1],[.86,.04,.55,1],[.5,-.48,.5,1],[-.2,-.35,.6,0]])pilzE(B,x,z,k,a,.12);return B.geo()}
 function geoLogR(){const B=new Bd();B.sp=1;for(const x of[-1.5,.4])B.box(.16,.14,1.5,C.wd2,x,0,0,0,.95,.03);rundholz(B,-.55,.47,-.36,2.9,.33,0,0,1);rundholz(B,-.5,.46,.36,2.75,.32,1,0,2);rundholz(B,-.6,1.02,.01,2.8,.31,0,0,3);B.blob(.26,C.lf,-1.1,1.28,.02,1.7,.35,1,TI.moss,.2,4,1);
  for(const x of[-1.5,.4])for(const s of[-1,1])B.boxC(.1,1,.1,C.wd2,x,.5,s*.76,s*.12,0,0,[1.1,.95,.8],.02);hackklotz(B,1.6,.1);return B.geo()}
 function geoLogS(){const B=new Bd();B.sp=1;for(const x of[-1.5,.4])B.box(.16,.14,1.5,C.wd2,x,0,0,0,.95,.03);for(const x of[-1.5,.4])for(const s of[-1,1])B.boxC(.1,1,.1,C.wd2,x,.5,s*.76,s*.12,0,0,[1.1,.95,.8],.02);hackklotz(B,1.6,.1);
  for(let i=0;i<5;i++)B.g(new THREE.CylinderGeometry(.2,.2,.62,3),C.wd,-.95+i*.36,.24,(i%2-.5)*.24,Math.PI/2,0,i*2,1,1,1,[1.2,1.02,.74]);return B.geo()}
 function geoCrate(){const B=new Bd();B.box(.6,.22,.42,C.wd,0,0,0,0,1.05,.02);return B.geo()}
 function geoHeap(){const B=new Bd(false);for(let i=0;i<7;i++){const a=i*.9;B.orb(.09,C.wh,Math.cos(a)*.15*(i%2+.4),.26+(i>4?.08:0),Math.sin(a)*.1,1,.9,1,1,6)}return B.geo()}
 const ITEM_COL={weizen:0xe2b84a,moehre:0xf07a24,kartoffel:0xc9a064,gruenkohl:0x3d7a45,ei:0xf6efe0,milch:0xf4f4f0,apfel:0xd8402c,haselnuss:0x8a5a32,pilze:0xe0c49a,
  holz:0x8a5a36,brombeeren:0x4a2448,fisch:0x9fb4c4,brot:0xb87838,apfelkuchen:0xd99a4a,speck:0xe39a8c,trueffel:0x4a3a30,kirschen:0xb0101e};
 const DYN={};
 function geoCherry(){const B=new Bd(false);for(const s of[-1,1]){B.orb(.075,C.wh,s*.05,0,0,1,1,1,1,6);B.twig(.008,.008,.14,C.lf,s*.025,.07,0,0,0,-s*.35,3,.7)}return B.geo()}
 function geoBlossom(){const B=new Bd(false);for(let i=0;i<4;i++){const a=i*1.57;B.orb(.11,C.wh,Math.cos(a)*.09,(i%2)*.04,Math.sin(a)*.09,1,.7,1,1,5)}return B.geo()}
 function dyn(kind,geo,mat,cap,area,col=false){const m=new THREE.InstancedMesh(geo,mat,cap);m.count=0;m.visible=false;m.frustumCulled=false;m.receiveShadow=true;m.name='dyn-'+kind;
  if(col){m.setColorAt(0,_C.set(0xffffff))}A[area].grp.add(m);DYN[kind]={m,n:0,cap,area,col};return DYN[kind]}
 // Kapazität bei Bedarf verdoppeln (mehr gekaufte Felder/Bäume); die Geometrie bleibt
 function dGrow(kind){const d=DYN[kind],o=d.m,cap=d.cap*2,m=new THREE.InstancedMesh(o.geometry,o.material,cap);m.instanceMatrix.array.set(o.instanceMatrix.array);
  if(d.col){m.setColorAt(0,_C.set(0xffffff));m.instanceColor.array.set(o.instanceColor.array)}m.castShadow=o.castShadow;m.receiveShadow=true;m.frustumCulled=false;m.name=o.name;
  A[d.area].grp.remove(o);o.dispose();A[d.area].grp.add(m);d.m=m;d.cap=cap}
 function dPush(kind,x,y,z,ry,s,sy,hex){const d=DYN[kind];if(!d)return;if(d.n>=d.cap)dGrow(kind);_M.compose(_P.set(x,y,z),_Q.setFromAxisAngle(_Y,ry),_S.set(s,sy??s,s));d.m.setMatrixAt(d.n,_M);
  if(hex!==undefined&&d.m.instanceColor)d.m.setColorAt(d.n,typeof hex==='number'?_C.set(hex):hex);d.n++}
 function buildDyn(){const M=W.mats;
  for(const k of CROPS){const L=cropLayout(k).length*4,m=[0,1,2].map(i=>meshCrop(k,i));CROP_M[k]=!!m[2];dyn(k+'a',m[0]||geoCrop(k,false),M.plant,L,'hof');dyn(k+'0',m[1]||geoCrop(k,false),M.plant,L,'hof');dyn(k+'1',m[2]||geoCrop(k,true),M.plant,L,'hof')}
  dyn('weeds',geoWeeds(),M.grass,60,'hof');dyn('apfel',geoApple(),M.base,220,'hof',true);dyn('nuss',geoNut(),M.base,32,'hof',true);dyn('beere',geoBerry(),M.base,40,'wald',true);
  dyn('kirsche',geoCherry(),M.base,40,'hof',true);dyn('bluete',geoBlossom(),M.base,64,'hof',true);
  dyn('ei',geoEgg(),M.base,8,'hof');dyn('brot',geoLoaf(),M.base,4,'hof');dyn('pilz',geoMush(),M.world,8,'wald').m.castShadow=true;
  dyn('logR',geoLogR(),M.world,6,'wald').m.castShadow=true;dyn('logS',geoLogS(),M.world,6,'wald').m.castShadow=true;dyn('kiste',geoCrate(),M.base,12,'hof');dyn('ware',geoHeap(),M.base,12,'hof',true)}
 function view(id){try{return GAME.view(id)}catch(e){return null}}
 let dynSig=NaN;const ST={busy:false,ovenReady:false};
 function sigOf(o,v){const R=REC[o.id];let h=Math.round(o.x*7+o.z*13)+(o.rot|0)*5+(R&&R.hidden?3:0)+(o.state==='ok'?0:o.state==='bau'?37:41);if(!v)return h;
  h+=(v.locked?7:0)+(v.stage|0)*11+(v.ripe?13:0)+(v.ready===true?17:(v.ready|0)*19)+Math.round((v.fruit??v.amount??0)*20)*23+(v.busy?29:0)+(v.count|0)*31;
  if(v.slots)for(const s of v.slots)if(s&&s.item){for(let i=0;i<s.item.length;i++)h=(h*31+s.item.charCodeAt(i))|0;h=(h*31+(s.qty|0)+(s.sold?99:0))|0}return h}
 function checkDyn(force){let h=(W.objVer|0)*977+(ENV.season||'').length;for(const o of objList())h=(h*31+sigOf(o,view(o.id)))|0;if(!force&&h===dynSig)return;dynSig=h;syncDyn()}
 const _apC=new THREE.Color(),_apG=new THREE.Color(0x8fb34a),_apR=new THREE.Color(0xd8402c),_nG=new THREE.Color(0x9cb85a),_nB=new THREE.Color(0x8a5a32),_bR=new THREE.Color(0xb8344a),_bB=new THREE.Color(0x3a1e3c),
  _kG=new THREE.Color(0xc8d65a),_kR=new THREE.Color(0xb0101e),_blW=new THREE.Color(0xfff2f4),_blP=new THREE.Color(0xf7c6d4);
 function syncDyn(){for(const k in DYN)DYN[k].n=0;ST.busy=false;ST.ovenReady=false;const spring=ENV.season==='fruehling';
  for(const o of objList()){const v=view(o.id)||{},D=A[o.area],R=REC[o.id];if(!D||R&&R.hidden)continue;if(R&&R.st==='bau'&&o.type!=='bruecke'&&o.type!=='angel')continue;const fx=R&&R.fx;
   if(o.type==='feld'){if(!R)continue;const a=angOf(o),c=Math.cos(a),sn=Math.sin(a),[w0,d0]=dims0(o),kx=w0/4.4,kz=d0/4.4;
    if(v.locked){seed(hashId(o.id));for(let i=0;i<7;i++){const lx=(rnd()-.5)*(w0-1),lz=(rnd()-.5)*(d0-1);dPush('weeds',o.x+lx*c+lz*sn,.3,o.z-lx*sn+lz*c,rnd()*6,.8+rnd()*.5)}continue}
    const st=v.stage|0,k=v.crop||o.crop||(o.key||'').split(':')[1];if(!st||!CROPS.includes(k))continue;const ripe=st>=3,sc=ripe?1:st===2?.75:.42;
    for(const[dx,dz,ry,s]of cropLayout(k)){const lx=dx*kx,lz=dz*kz;dPush(k+(ripe?'1':CROP_M[k]?(st===1?'a':'0'):'0'),o.x+lx*c+lz*sn,.36,o.z-lx*sn+lz*c,ry+a,(CROP_M[k]?1:sc)*s)}}
   else if(o.type==='apfel'||o.type==='hasel'||o.type==='kirsche'||o.type==='beeren'){const F=(fx&&fx.fruit)||D.fruit[o.id];if(!F||v.locked&&o.type!=='beeren')continue;
    const f=o.type==='beeren'?(v.ready?1:cl(v.amount??0,0,1)):cl(v.fruit??(v.ripe?1:0),0,1);
    if(spring&&!OBST_ON&&(o.type==='apfel'||o.type==='kirsche')&&f<.5)F.pts.forEach((p,i)=>dPush('bluete',p[0],p[1]+.05,p[2],i*1.3,.8+(i%3)*.15,undefined,i%3?_blW:_blP));
    if(f<.15)continue;const kind=F.kind==='apfel'?'apfel':F.kind==='nuss'?'nuss':F.kind==='kirsche'?'kirsche':'beere',n=Math.round(F.pts.length*(.5+.5*f));
    const kahl=!OBST_ON&&SEA==='winter'&&o.type==='beeren';for(let i=0;i<n;i++){let p=F.pts[i];if(kahl)p=[o.x+(p[0]-o.x)*.55,p[1]*.8,o.z+(p[2]-o.z)*.55];if(kind==='apfel')_apC.lerpColors(_apG,_apR,f*f);else if(kind==='nuss')_apC.lerpColors(_nG,_nB,f*f);else if(kind==='kirsche')_apC.lerpColors(_kG,_kR,f*f);else _apC.lerpColors(_bR,_bB,f*f);
     dPush(kind,p[0],p[1],p[2],i,(kind==='apfel'?.5+.5*f:.7+.3*f),undefined,_apC)}
    if(f>=1)for(const p of F.ground)dPush(kind,p[0],p[1],p[2],0,.9,undefined,kind==='kirsche'?_kR:_apR)}
   else if(o.type==='huehner'){if(!fx||!fx.eggs)continue;const n=Math.min(6,(v.ready|0));for(let i=0;i<n&&i<fx.eggs.length;i++)dPush('ei',fx.eggs[i][0],fx.eggs[i][1],fx.eggs[i][2],i,1)}
   else if(o.type==='ofen'){ST.busy=!!v.busy&&o.state!=='ruine'&&o.state!=='bau';ST.ovenReady=!!v.ready;for(const s of D.smokeL||[])if(s.id===o.id&&s.busy)s.on=ST.busy;
    if(v.ready&&fx&&fx.loaves)fx.loaves.forEach((p,i)=>dPush('brot',p[0],.83,p[1],i*.4,1))}
   else if(o.type==='stand'){const sl=(v.slots||[]);if(fx&&fx.slots)for(let i=0;i<fx.slots.length&&i<sl.length;i++){const s=sl[i];if(!s||!s.item)continue;const p=fx.slots[i];
     dPush('kiste',p[0],p[1],p[2],angOf(o),1);dPush('ware',p[0],p[1],p[2],0,s.sold?.55:1,s.sold?.5:1,s.sold?0xf2c94c:(ITEM_COL[s.item]||0xcccccc))}}
   else if(o.type==='pilze'){if(v.locked)continue;const a=v.ready?1:cl(v.amount??0,0,1);if(a>.35)dPush('pilz',o.x,0,o.z,o.x,.5+.5*a)}
   else if(o.type==='holz'){const L=D.logs.find(l=>l.id===o.id);if(!L)continue;if(v.ready&&!v.locked)dPush('logR',o.x,0,o.z,L.ry,1);else dPush('logS',o.x,0,o.z,L.ry,1)}}
  for(const k in DYN){const d=DYN[k];d.m.count=d.n;d.m.visible=d.n>0;d.m.instanceMatrix.needsUpdate=true;if(d.m.instanceColor)d.m.instanceColor.needsUpdate=true;if(d.n){d.m.computeBoundingSphere();d.m.frustumCulled=true}}W.shDirty=true}

 /* ---------- WELT ZUSAMMENSETZEN ---------- */
 function newArea(a){const g=new THREE.Group();g.name='gebiet-'+a;W.scene.add(g);
  A[a]={name:a,grp:g,base:new Bd(),soft:new Bd(),plant:new Bd(),crownB:new Bd(),posts:[],pickets:[],stones:[],hedge:[],trees:{fichte:[],fichteF:[],kiefer:[],eiche:[],birke:[],weide:[]},
   blk:[],aoR:[],aoC:[],dirt:[],dirtC:[],extraPaths:[],pools:[],lamps:[],smoke:[],mist:[],signs:[],stegs:[],fruit:{},mush:[],logs:[],pen:{},trunkAO:[],inst:{}}}
 /* Kacheln (30 m) je Gebiet: zusammengefasste Teile und Instanzen werden je Kachel getrennt, damit Frustum Culling greift */
 const TS=30;function tileOf(a,x,z){const[cx,cz]=areaC(a);return cl(Math.floor((x-cx+105)/TS),0,6)*7+cl(Math.floor((z-cz+105)/TS),0,6)}
 function inst(D,name,geo,mat,list,cast){const out=[];D.inst[name]=out;if(!list.length){geo.dispose();return out}const by=new Map();
  for(const p of list){const k=tileOf(D.name,p.x,p.z);(by.get(k)||by.set(k,[]).get(k)).push(p)}
  for(const[k,L]of by){const m=new THREE.InstancedMesh(geo,mat,L.length);
   L.forEach((p,i)=>{const s=p.s||1;_M.compose(_P.set(p.x,p.y||0,p.z),_Q.setFromAxisAngle(_Y,p.ry||0),_S.set(s,s*(p.sy||1),s));m.setMatrixAt(i,_M)});
   m.castShadow=!!cast;m.receiveShadow=true;m.name=name+'-'+k;m.computeBoundingSphere();D.grp.add(m);out.push(m)}return out}
 function finishMesh(D,B,mat,cast,name){const by=new Map(),out=[];for(const g of B.list){g.computeBoundingBox();g.boundingBox.getCenter(_V);const k=tileOf(D.name,_V.x,_V.z);(by.get(k)||by.set(k,[]).get(k)).push(g)}
  for(const[k,L]of by){const g=mergeGeometries(L.map(mitAG));L.forEach(q=>q.dispose());const m=new THREE.Mesh(g,mat);m.castShadow=cast;m.receiveShadow=true;m.name=name+'-'+k;D.grp.add(m);out.push(m)}B.list=[];return out}
 function geoPost(){const B=new Bd();B.box(.15,1,.15,C.wd2,0,0,0,0,1.1,.03);B.orb(.09,C.wd2,0,1,0,1,.55,1,1.1,6);return B.geo()}
 function geoPicket(){const B=new Bd();B.box(.08,.82,.035,C.wd,0,0,0,0,[1.15,1.05,.9]);B.g(new THREE.ConeGeometry(.057,.14,4,1,true),C.wd,0,.89,0,0,Math.PI/4,0,1,1,.45,[1.15,1.05,.9]);return B.geo()}
 const TREE_GEO={};
 function buildWorld(){setupBrook();for(const a of AREAS)newArea(a);
  // feste Objekte ohne Zustand gleich in die Kacheln; alles mit Zustand oder Ort aus GAME kommt später über das Objektsystem
  for(const o of LAYOUT.objects){const D=A[o.area];switch(o.type){case'weg':bWeg(o,D);break;case'pilze':bPilze(o,D);break;
   case'holz':bHolz(o,D);break;case'beeren':bBeeren(o,D);break;case'angel':angelReeds(o,D);break}}
  bridgePaths(A.hof);
  for(const d of LAYOUT.deco)if(A[d.area])(DECO2[d.type]||bDeco)(d,A[d.area]);
  for(const s of Object.values(LAYOUT.spots))if(s.bench&&A[s.area])bBench(s,A[s.area]);for(const a of AREAS)bExtras(A[a],a);
  seed(55);wallhecke('hof',-21,-28.6,44,-28.6,[[.316,.392]]);wallhecke('hof',59,-46,59,34);wallhecke('hof',-58,-46,-58,34);wallhecke('hof',-20,-46.5,59,-46.5,[[.26,.32]]);
  A.hof.extraPaths.push({pts:[[-5,40],[-5,45],[-7,70]],w:2.6,amt:.85});feldflur('hof');dorfFlur();A.dorf.extraPaths.push({pts:[[LAYOUT.D,46],[LAYOUT.D,70]],w:3,amt:.8});
  {const R=LAYOUT.road,B=A.hof.base;for(let x=R.x0;x<R.x1;x+=4)B.box(1.9,.02,.13,C.wh,x,.004,R.z,0,1);for(const s of[-1,1])for(let x=R.x0;x<R.x1;x+=15)B.box(15,.02,.1,C.wh,x+7.5,.004,R.z+s*(R.w/2-.3),0,.95);
   const bx=brookX(R.z);for(const s of[-1,1]){B.box(5.4,.55,.38,C.br,bx,0,R.z+s*(R.w/2+.35),0,[.9,.85,.82],.06);B.box(5.6,.12,.5,C.sn,bx,.55,R.z+s*(R.w/2+.35),0,.85,.04);
    B.box(1.6,.5,.1,C.dk,bx,-.75,R.z+s*(R.w/2+.58),0,.4);blockR(A.hof,bx,R.z+s*(R.w/2+.35),5.6,.6)}
   seed(91);for(const[x,z,k]of[[24,-24,'f'],[30.5,-21,'f'],[-8.5,-24.5,'f'],[26.5,-3.5,'f'],[30.5,5,'f'],[28,16.5,'f'],[-0.6,-21.5,'b'],[17.8,-21,'b'],[-13,-20.5,'b'],[20,-14,'b'],[-21,-14,'b'],[25.5,9.5,'b'],[-20,22.5,'b'],[14.5,23.5,'b'],[30.5,-9,'f'],[-18.5,-26,'f']])
    if(free('hof',x,z,.2)){if(k==='f'){A.hof.trees.fichte.push({x,z,s:.42+rnd()*.25,ry:rnd()*6});blockC(A.hof,x,z,.4);A.hof.aoC.push({x,z,r:1.2,amt:.4})}else{A.hof.hedge.push({x,z,s:.7+rnd()*.3,ry:rnd()*6});blockC(A.hof,x,z,.9)}}}
  for(const p of LAYOUT.ponds)buildPond(p);buildBrook();
  for(const a of AREAS){plantForest(a);entzerren(a);scatterSmall(a)}obstwiese('hof');blumenwiesen('hof');
  // Geometrien der Instanzen (einmal, für beide Gebiete geteilt)
  const G=TREE_GEO;G.fichte=geoFichte(false);G.kiefer=geoKiefer();G.eicheS=geoEicheStamm();G.eicheK=geoEicheKrone();G.birkeS=geoBirkeStamm();G.birkeK=geoBirkeKrone();
  G.eicheKW=geoEicheKroneW();G.birkeKW=geoBirkeKroneW();G.weideS=geoWeideStamm();G.weideK=geoWeideKrone();G.hecke=geoHecke();G.tuft=geoTuft();G.stone=geoStone();G.fels=[0,1,2,3,4].map(v=>steinGeo(v,false));G.felsG=[0,1,2,3,4].map(v=>steinGeo(v,true));G.tuftH=geoTuftH();G.flowers=geoFlowers();G.post=geoPost();G.picket=geoPicket();
  const M=W.mats;
  for(const a of AREAS){const D=A[a],T=D.trees;
   // Bäume, Hecken, Pfosten, Latten, Steine, Blumen werden je Kachel mit den statischen Teilen zusammengefasst (wenige Draw Calls, Culling je Kachel)
   const put=(B,geo,p,sy=1)=>{const g=geo.clone(),sc=p.s||1;g.applyMatrix4(_M.compose(_P.set(p.x,p.y||0,p.z),_Q.setFromAxisAngle(_Y,p.ry||0),_S.set(sc,sc*sy,sc)));B.list.push(g);return g};
   const putR=(B,geo,p,sy)=>{const g=put(B,geo,p,sy),n=g.attributes.position.count,r=new Float32Array(n);r.fill(p.rv??(p.rv=rnd()));g.setAttribute('aRnd',new THREE.BufferAttribute(r,1))};
   const crS=new Bd(),crW=new Bd();seed(a.length*31);
   // Waldbäume in Hofnähe kommen als Modelle aus dem Stylized Nature MegaKit (MODELS baut sie), weiter draußen bleiben die leichten eigenen
   const bb=LAYOUT.areas[a].bounds,PKM=34,pk=(p,k)=>{if(!OBST_ON||p.x<bb[0]-PKM||p.x>bb[1]+PKM||p.z<bb[2]-PKM||p.z>bb[3]+PKM)return false;D.packTrees.push({x:p.x,z:p.z,y:p.y||0,s:p.s||1,ry:p.ry||0,k});return true};D.packTrees=(D.packBeere||[]).slice();
   for(const p of T.fichte)if(!pk(p,'fichte'))put(D.soft,G.fichte,p);for(const p of T.kiefer)if(!pk(p,'kiefer'))put(D.soft,G.kiefer,p);
   for(const p of T.eiche){if(pk(p,'eiche'))continue;put(D.soft,G.eicheS,p);putR(crS,G.eicheK,p);putR(crW,G.eicheKW,p)}
   for(const p of T.birke){if(pk(p,'birke'))continue;put(D.soft,G.birkeS,p);putR(crS,G.birkeK,p);putR(crW,G.birkeKW,p)}
   for(const p of T.weide){if(pk(p,'weide'))continue;put(D.soft,G.weideS,p);putR(crS,G.weideK,p)}
   for(const p of D.hedge)if(!pk(p,'busch'))put(D.soft,G.hecke,p);
   for(const p of D.posts)put(D.base,G.post,{x:p.x,z:p.z,ry:p.ry,s:1},p.h);for(const p of D.pickets)put(D.base,G.picket,p);D.stones.forEach((p,i)=>put(D.base,(p.y<0?G.fels:G.felsG)[i%5],{x:p.x,y:p.y,z:p.z,s:p.s*(p.y<0?.95:1.05),ry:i*2.4}));
   D.flowS={};{const wo=[];if(a==='wald'||a==='hof')for(const k of['fichte','kiefer','eiche'])T[k].forEach((p,i)=>{const h=Math.abs(Math.sin(p.x*9.7+p.z*4.1)*811.3)%1;if(h<(a==='wald'?.42:p.z<-30?.35:.05)){const x=p.x+Math.cos(h*40)*1.5,z=p.z+Math.sin(h*40)*1.5;if(pathDist(a,x,z)>.7&&free(a,x,z,.2))wo.push({x,z,s:.95+h*.7,ry:h*50})}});
    for(const p of D.farn||[])wo.push(p);const b0=LAYOUT.areas[a].bounds,inn=p=>p.x>b0[0]-26&&p.x<b0[1]+26&&p.z>b0[2]-26&&p.z<b0[3]+26;
    for(const q of['fruehling','sommer','herbst','winter']){SEA=q;const fw=new Bd(),TG={},tg=(art,v)=>TG[art+v]||(TG[art+v]=tuff(art,v));for(const p of wo)if(inn(p))put(fw,tg('farn',1),p);
     for(const p of D.flowerPts){const h=Math.abs(Math.sin(Math.round(p.x/6)*12.9+Math.round(p.z/6)*78.2)*4375.5)%1,h2=Math.abs(Math.sin(p.x*3.3+p.z*7.7)*951.1)%1;if(q==='winter'&&h2>.3||q==='herbst'&&h2>.65)continue;const L=ARTEN[q],art=L[Math.floor((h2<.18?h2*5.5:h)*L.length)%L.length];put(fw,tg(art,1+Math.floor(h2*97)%2),{x:p.x,z:p.z,ry:h2*40,s:.95+h2*.5})}
     D.flowS[q]=finishMesh(D,fw,M.plant,false,'blumen-'+q+'-'+a);for(const k in TG)TG[k].dispose()}SEA='sommer'}
   umland(a);for(const p of T.fichteF)D.fernB.push({x:p.x,z:p.z,y:0,s:p.s*.95,k:rnd()<.5?'fichte':'fichte1'});D.fernB.sort((p,q)=>q.z-p.z);
   finishMesh(D,D.base,M.world,true,'bauten-'+a);finishMesh(D,D.soft,M.tree,true,'gehoelz-'+a);finishMesh(D,D.plant,M.plant,false,'stauden-'+a);
   D.crownMesh=finishMesh(D,D.crownB,M.crownOrch,true,'obstkronen-'+a);D.crS=finishMesh(D,crS,M.crown,true,'kronen-'+a);D.crWm=finishMesh(D,crW,M.crown,true,'winterkronen-'+a);
   D.jahrM={};if(D.jahrL){for(const q of['fruehling','sommer','herbst','winter']){SEA=q;const jb=new Bd();jb.sp=a!=='hof'||WILD||VERF>0?1:0;for(const fn of D.jahrL)fn(jb);D.jahrM[q]=finishMesh(D,jb,M.world,true,'jahr-'+q+'-'+a)||[]}SEA='sommer'}
   if(D.signs.length){const sm=new THREE.Mesh(mergeGeometries(D.signs),M.sign);D.signs.forEach(g=>g.dispose());sm.name='schilder-'+a;D.grp.add(sm)}
   buildTufts(a);buildGround(a);
   }
  for(const k in TREE_GEO)if(!k.startsWith('tuft'))[].concat(TREE_GEO[k]).forEach(g=>g.dispose())}
 // Grasbüschel: Anzahl je Qualitätsstufe (bei Wechsel neu befüllt, Geometrie bleibt)
 function buildTufts(a){const D=A[a],n=Math.min(D.tuftPts.length,QS[Q.lvl].grass)*(SEA==='winter'?.4:1);
  if(!D.tufts){D.tufts=[];const by=new Map(),gA=TREE_GEO.tuft.clone(),gB=TREE_GEO.tuftH.clone();D.tuftPts.forEach((p,i)=>{p.i=i;const k=tileOf(a,p.x,p.z)+(p.q>.93?'|h':'');(by.get(k)||by.set(k,[]).get(k)).push(p)});
   for(const[k,L]of by){const m=new THREE.InstancedMesh(k.endsWith('|h')?gB:gA,W.mats.grass,L.length);m.name='gras-'+a+'-'+k;m.userData.pts=L;D.grp.add(m);D.tufts.push(m)}}
  const rs=[];for(const id in REC){const R=REC[id];if(R.area===a&&!isFixed(R.o))rs.push(R.o)}
  for(const m of D.tufts){let c=0;for(const p of m.userData.pts){if(p.i>=n)continue;let hit=false;for(const o of rs)if(Math.abs(p.x-o.x)<o.w/2+.15&&Math.abs(p.z-o.z)<o.d/2+.15){hit=true;break}if(hit)continue;m.setMatrixAt(c++,_M.compose(_P.set(p.x,0,p.z),_Q.setFromAxisAngle(_Y,p.ry),_S.set(p.s,p.s*(.8+p.q*.5),p.s)))}
   m.count=c;m.visible=c>0&&W.grassOn!==false;m.instanceMatrix.needsUpdate=true;m.computeBoundingSphere()}}

 /* ---------- LICHT, ZEIT & WETTER ----------
    Ein HemisphereLight + ein DirectionalLight (Sonne, nachts Mond, wirft als einziges Schatten), höchstens 2 PointLights
    für Laternen. Fenster/Laternen leuchten über das Glas der Palette, weiche Lichtflecken am Boden sind additive Quads. */
 const LT={};const ENV={season:null,snow:0,snowT:0,wet:0,wetT:0,fogK:1,sunK:1,precip:0,precipT:0,mode:0,night:0,wx:null,day:-1};
 const SEASON={fruehling:{g1:0x5aa63c,g2:0x82c44e,tuft:[1.12,1.14,.85],crown:[1.15,1.22,.85],fl:true},sommer:{g1:0x55993a,g2:0x7cb848,tuft:[1,1,1],crown:[1,1,1],fl:true},
  herbst:{g1:0x8c9a4c,g2:0xb2a457,tuft:[2.1,1.02,.5],crown:null,fl:false},winter:{g1:0x8a9a6a,g2:0x9ba77a,tuft:[2.6,1.5,1.3],crown:'w',fl:false}};
 const LEAF=new THREE.Color(PAL[9]),tint=h=>{const c=new THREE.Color(h);c.r/=LEAF.r;c.g/=LEAF.g;c.b/=LEAF.b;return c};
 const AUT=[0xe08a2c,0xe3b53a,0xc8502e,0xb08a3a,0xd9a43c,0x9fae48].map(tint),WINT=tint(0x8a7c70),SPRG=tint(0x7cc25a);
 const COL={fogDay:new THREE.Color(0x9fd0f2),fogWin:new THREE.Color(0xbccbdb),fogGrey:new THREE.Color(0xb4bfc6),fogRain:new THREE.Color(0xa3adb4),fogDusk:new THREE.Color(0xffb880),fogNight:new THREE.Color(0x1b2347),
  skyDay:new THREE.Color(0xa9c8ff),skyDusk:new THREE.Color(0x9a9fe0),skyNight:new THREE.Color(0x6577bd),gGreen:new THREE.Color(0x7f9a5c),gSnow:new THREE.Color(0x8e9cb6),gNight:new THREE.Color(0x27346a),
  sunDay:new THREE.Color(0xffe6bf),sunGold:new THREE.Color(0xff9a48),moon:new THREE.Color(0xa6b8ff),wNight:new THREE.Color(.28,.34,.6),fog:new THREE.Color(),tmp:new THREE.Color()};
 const sunDir=new THREE.Vector3(0,1,0),moonDir=new THREE.Vector3(-.35,.8,.45).normalize();
 // Himmelskuppel: Verlauf Zenit → Horizont, Sonnen-/Mondscheibe mit Hof, ziehende Wolken, Sterne. Folgt der Kamera, schreibt keine Tiefe.
 const SKY={top:new THREE.Color(),tDay:new THREE.Color(0x1f6fe0),tDusk:new THREE.Color(0x3b4f9a),tNight:new THREE.Color(0x050a1c),tGrey:new THREE.Color(0x8a99a8)};
 function setupSky(){const m=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,depthTest:false,fog:false,
   uniforms:{uTop:{value:new THREE.Color()},uHor:{value:new THREE.Color()},uSun:{value:new THREE.Vector3(0,1,0)},uSunC:{value:new THREE.Color()},uNight:{value:0},uCloud:{value:.4},uT:W.uTime},
   vertexShader:'varying vec3 vD;void main(){vD=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:`varying vec3 vD;uniform vec3 uTop,uHor,uSun,uSunC;uniform float uNight,uCloud,uT;
    float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
    float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
    void main(){vec3 d=normalize(vD);float h=clamp(d.y,0.,1.);vec3 c=mix(uHor,uTop,pow(h,.5));
     float sd=max(dot(d,normalize(uSun)),0.);c+=uSunC*(pow(sd,900.)*6.+pow(sd,40.)*.45+pow(sd,5.)*.16);
     vec2 q=d.xz/(d.y+.22)*1.6+vec2(uT*.006,uT*.002);float n=vn(q)*.6+vn(q*2.3+3.)*.3+vn(q*5.1)*.1;float cl=smoothstep(1.-uCloud*.75,1.05-uCloud*.35,n)*smoothstep(.0,.16,d.y);
     vec3 cc=mix(uHor*1.05+uSunC*.25,vec3(1.),.55*(1.-uNight))+uSunC*pow(sd,6.)*.5;c=mix(c,cc,cl*.85);
     vec3 g=floor(d*170.);float st=step(.9972,h2(g.xy+g.z*7.))*uNight*smoothstep(.02,.3,d.y)*(1.-cl);c+=vec3(st)*(.6+.4*sin(uT*2.+g.x));
     gl_FragColor=vec4(c,1.);
     #include <tonemapping_fragment>
     #include <colorspace_fragment>
    }`});
  LT.sky=new THREE.Mesh(new THREE.SphereGeometry(900,32,16),m);LT.sky.renderOrder=-100;LT.sky.frustumCulled=false;W.scene.add(LT.sky)}
 function setupLights(){const sc=W.scene;setupSky();LT.hemi=new THREE.HemisphereLight(0xdde9f6,0x7f9a5c,1.3);sc.add(LT.hemi);
  const s=LT.sun=new THREE.DirectionalLight(0xfff0da,2.3);s.castShadow=true;s.shadow.bias=-.0004;s.shadow.normalBias=.045;s.shadow.camera.near=1;s.shadow.camera.far=420;sc.add(s,s.target);
  LT.pts=[0,1].map(()=>{const p=new THREE.PointLight(0xffb060,0,13,1.6);p.visible=false;sc.add(p);return p});
  // Glut im Backhaus (Billboard, additiv)
  LT.emberMat=W.mats.glow.clone();LT.emberMat.color.set(0xff6a20);LT.ember=new THREE.Mesh(new THREE.PlaneGeometry(1.5,1.5),LT.emberMat);LT.ember.renderOrder=4;LT.ember.frustumCulled=false;A.hof.grp.add(LT.ember);
  LT.ember.visible=false;
  // Rauch + Gischt: eine Instanz-Wolke
  const pg=new THREE.PlaneGeometry(1,1);LT.puff=new THREE.InstancedMesh(pg,W.mats.puff,96);LT.puff.count=0;LT.puff.frustumCulled=false;LT.puff.renderOrder=5;sc.add(LT.puff);
  // Wetter-Partikel
  const N=3200,g=new THREE.BufferGeometry(),p=new Float32Array(N*3),r=new Float32Array(N);seed(9);for(let i=0;i<N;i++){p[i*3]=rnd();p[i*3+1]=rnd();p[i*3+2]=rnd();r[i]=rnd()}
  g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('aR',new THREE.BufferAttribute(r,1));LT.rain=new THREE.Points(g,W.mats.weather);LT.rain.frustumCulled=false;LT.rain.renderOrder=6;sc.add(LT.rain)}
 function applySeason(s,instant){const S=SEASON[s]||SEASON.sommer;ENV.season=s;ENV.snowT=s==='winter'?1:0;if(instant)ENV.snow=ENV.snowT;
  GU.g1.value.set(S.g1);GU.g2.value.set(S.g2);GU.p1.value.set(0xdcc28e);GU.p2.value.set(0xc6a26a);GU.d1.value.set(0x8a6a48);GU.bank.value.set(0x6a5642);GU.wiese.value.set(s==='fruehling'?1:s==='sommer'?.75:s==='herbst'?.12:0,s==='herbst'?1:0);
  W.mats.grass.color.setRGB(...S.tuft);W.mats.crown.color.setRGB(1,1,1);
  const win=s==='winter';for(const a of AREAS){const D=A[a];if(D.karte)D.karte.jahr(SEASON[s]?s:'sommer');for(const q in D.jahrM||{})for(const m of D.jahrM[q])m.visible=q===s;for(const m of D.crS||[])m.visible=!win;for(const m of D.crWm||[])m.visible=win;for(const m of D.crownMesh||[])m.visible=!win;for(const q in D.flowS||{})for(const m of D.flowS[q])m.visible=q===s&&W.grassOn!==false}
  const cu=W.mats.crown.userData.U;cu.uAut.value=s==='herbst'?1:0;AUT.slice(0,4).forEach((c,i)=>GU.autC.value[i].copy(c));
  W.mats.crown.color.copy(s==='winter'?WINT:s==='fruehling'?SPRG:_C.setRGB(1,1,1));
  W.mats.crownOrch.color.setRGB(...(s==='winter'?[.75,.85,.8]:s==='herbst'?[1.6,1.02,.55]:S.crown));W.shDirty=true;W.mats.water.uniforms.uIce.value=win?1:0;
  if(SEA!==s){SEA=s;try{syncObjects(true)}catch(e){console.warn('Jahreszeit',e)}}}
 function weatherParams(wx){ENV.wx=wx;ENV.precipT=wx==='schnee'||wx==='regen'?1:0;ENV.mode=wx==='regen'?1:0;ENV.wetT=wx==='regen'?1:0;
  if(wx==='hagel'){ENV.precipT=1;ENV.mode=1;ENV.wetT=1}
  ENV.sunKT=wx==='sonne'?1:wx==='wolken'?.5:wx==='nebel'?.4:wx==='schnee'?.55:wx==='wind'?.75:wx==='hagel'?.32:.42;ENV.fogKT=wx==='nebel'?.5:wx==='regen'||wx==='schnee'||wx==='hagel'?.8:1;
  ENV.windT=wx==='wind'?3.4:wx==='hagel'?2.2:wx==='regen'?1.5:1}
 function applyTime(t,dt){const k=Math.min(1,dt*1.5);
  const jump=ENV.day>=0&&Math.abs(t.dayIndex-ENV.day)>1;if(jump)dt=0;if(t.season!==ENV.season)applySeason(t.season,ENV.season===null||jump);if(t.dayIndex!==ENV.day||ENV.wf!==CORE.wetter){ENV.day=t.dayIndex;ENV.wf=CORE.wetter;let wx='wolken';try{wx=CORE.weather(t.dayIndex)}catch(e){}weatherParams(wx)}
  if(dt===0){ENV.sunK=ENV.sunKT;ENV.fogK=ENV.fogKT;ENV.precip=ENV.precipT;ENV.wet=ENV.wetT;ENV.snow=ENV.snowT}
  if(ENV.wx==='schnee'&&ENV.season!=='winter')ENV.mode=0;
  ENV.snow+=(ENV.snowT-ENV.snow)*k;ENV.sunK+=(ENV.sunKT-ENV.sunK)*k;ENV.fogK+=(ENV.fogKT-ENV.fogK)*k;ENV.precip+=(ENV.precipT-ENV.precip)*k;ENV.wet+=(ENV.wetT-ENV.wet)*k*.5;
  GU.snow.value=ENV.snow;GU.wet.value=ENV.wet;
  // Windstärke: alle wiegenden Materialien (Bäume, Kronen, Felder, Gras) schwanken an windigen Tagen stärker, in Böen
  {ENV.wind=(ENV.wind||1)+((ENV.windT||1)-(ENV.wind||1))*k;const gust=ENV.wind>1.2?1+.35*Math.sin(W.uTime.value*.7)*Math.sin(W.uTime.value*.23+1):1;
   for(const n in W.mats){const m=W.mats[n],U=m&&m.userData&&m.userData.U;if(U&&U.uAmp){if(U.amp0===undefined)U.amp0=U.uAmp.value;U.uAmp.value=U.amp0*ENV.wind*gust}}}
  const light=t.light,el=t.sunEl,night=1-sst(.12,.62,light),gold=(1-sst(.04,.3,Math.max(el,0)))*sst(.02,.45,light);ENV.night=night;
  // Sonne (sichtbare Höhe etwas angehoben, damit Schatten nicht endlos werden) / Mond
  const elV=Math.min(.74,Math.max(.3,.24+Math.max(el,0)*.95)),az=cl(t.sunAz,.12,Math.PI-.12);_V.set(Math.cos(az)*Math.cos(elV),Math.sin(elV),Math.sin(az)*Math.cos(elV));
  sunDir.copy(_V).lerp(moonDir,sst(.35,.9,night)).normalize();
  const S=LT.sun;S.color.copy(COL.sunDay).lerp(COL.sunGold,gold).lerp(COL.moon,night);S.intensity=lerp(lerp(3.25,2.85,gold)*(.25+.75*ENV.sunK),.7,night);
  const H=LT.hemi;H.color.copy(COL.skyDay).lerp(COL.skyDusk,gold*.7).lerp(COL.skyNight,night);H.groundColor.copy(COL.gGreen).lerp(COL.gSnow,ENV.snow).lerp(COL.gNight,night);
  H.intensity=lerp(1.0+(1-ENV.sunK)*.7+ENV.snow*.45,1.25,night);
  // Nebel/Hintergrund
  const fc=COL.fog.copy(ENV.snow>.5?COL.fogWin:COL.fogDay);if(ENV.wx==='wolken'||ENV.wx==='nebel'||ENV.wx==='schnee')fc.lerp(COL.fogGrey,ENV.wx==='nebel'?.35:.25);if(ENV.wx==='regen'||ENV.wx==='hagel')fc.lerp(COL.fogRain,ENV.wx==='hagel'?.85:.7);
  fc.lerp(COL.fogDusk,gold*.6).lerp(COL.fogNight,night);W.scene.fog.color.copy(fc);W.scene.background.copy(fc);
  if(LT.sky){const u=LT.sky.material.uniforms,grey=1-ENV.sunK;SKY.top.copy(SKY.tDay).lerp(SKY.tDusk,gold*.75).lerp(SKY.tGrey,grey*.8).lerp(SKY.tNight,night);u.uTop.value.copy(SKY.top);u.uHor.value.copy(fc);
   u.uSun.value.copy(sunDir);u.uSunC.value.copy(S.color).multiplyScalar(lerp(1,.55,night)*(.25+.75*ENV.sunK));u.uNight.value=night;u.uCloud.value=ENV.wx==='sonne'?.42:ENV.wx==='wolken'?.8:1;LT.sky.position.copy(W.camera.position)}
  ENV.gold=gold;
  // Fenster, Lichtflecken, Laternen
  GU.win.value=night*1.3;W.mats.glow.opacity=night*.75;const pon=Q.lvl!=='niedrig'&&night>(LT.pts[0].visible?.03:.08);for(const p of LT.pts){if(p.visible!==pon)p.visible=pon;p.intensity=night*5.5}
  W.renderer.toneMappingExposure=lerp(lerp(.93,1.06,gold),1.12,night);
  // Wasser und Wetter
  const wl=W.mats.water.uniforms.uLight.value;wl.setRGB(1,1,1).multiplyScalar(.82+.18*ENV.sunK).lerp(COL.sunGold,gold*.25).lerp(COL.wNight,night);
  const wm=W.mats.weather.uniforms;wm.uMode.value=ENV.mode;wm.uAmt.value=ENV.precip*QS[Q.lvl].wx;wm.uCol.value.setRGB(1,1,1).lerp(COL.wNight,night*.55);if(ENV.mode)wm.uCol.value.multiplyScalar(.8);
  LT.rain.visible=ENV.precip>.02;
  // Glut
  const fl=.8+.2*Math.sin(W.uTime.value*7.3)*Math.sin(W.uTime.value*3.1+1);LT.emberMat.opacity=(ST.busy?.95:ST.ovenReady?.45:.22)*fl*(.65+.35*night)}
 // Rauch aus Schornsteinen + Gischt an Stromschnellen (Billboards, keine neuen Objekte)
 function stepPuffs(){const m=LT.puff,D=A[W.area],q=W.camera.quaternion,tt=W.uTime.value;let n=0;
  for(const s of D.smokeL||[]){if(!s.on)continue;for(let i=0;i<11&&n<m.instanceMatrix.count;i++){const t=(tt*.14+i/11)%1,sc=(.7+t*1.6)*(t<.08?t/.08:t>.75?(1-t)/.25:1)*(s.k||1);
    m.setMatrixAt(n++,_M.compose(_P.set(s.x+t*2.6+Math.sin(tt*.6+i*1.7)*.3,s.y+t*2.6+Math.sin(t*3)*.3,s.z-t*.5),q,_S.set(sc,sc,sc)))}}
  for(const s of D.mist)for(let i=0;i<5&&n<m.instanceMatrix.count;i++){const t=(tt*.55+i/5)%1,sc=(.4+t*.9)*(t<.2?t/.2:(1-t)/.8)*.9;
   m.setMatrixAt(n++,_M.compose(_P.set(s.x+Math.sin(i*2.1)*.7,s.y+t*.55,s.z+Math.cos(i*1.7)*.4),q,_S.set(sc*1.3,sc,sc)))}
  m.count=n;m.instanceMatrix.needsUpdate=true;if(LT.ember.visible)LT.ember.quaternion.copy(q)}

 // Lampen, Lichtflecken, Rauch und Glut aus festen Teilen + Objekten (nach jeder Objektänderung)
 function rebuildLights(){for(const a of AREAS){const D=A[a],pools=D.pools.slice(),lamps=D.lamps.slice(),smoke=[];let ember=null;
   for(const id in INV){const I=INV[id];if(I.on&&I.a===a){pools.push(...I.pools);lamps.push(...I.lamps)}}
   for(const id in REC){const R=REC[id];if(R.area!==a||!R.fx||R.hidden)continue;pools.push(...R.fx.pools);lamps.push(...R.fx.lamps);for(const s of R.fx.smoke)smoke.push({...s,id});if(R.fx.ember)ember=R.fx.ember}
   D.lampsAll=lamps;D.smokeL=smoke;D.emberP=ember;let pm=D.poolMesh;
   if(!pm||pm.instanceMatrix.count<pools.length){if(pm){D.grp.remove(pm);pm.dispose()}const pg=D.poolGeo||(D.poolGeo=new THREE.PlaneGeometry(2,2).rotateX(-Math.PI/2));
    pm=new THREE.InstancedMesh(pg,W.mats.glow,Math.max(8,pools.length+8));pm.renderOrder=3;pm.name='lichtflecken-'+a;D.grp.add(pm);D.poolMesh=pm}
   pools.forEach((p,i)=>{pm.setMatrixAt(i,_M.compose(_P.set(p.x,p.y??.06,p.z),_Q.identity(),_S.set(p.r,1,p.r)));pm.setColorAt(i,_C.setScalar(p.k))});
   pm.count=pools.length;pm.visible=pools.length>0;pm.instanceMatrix.needsUpdate=true;if(pm.instanceColor)pm.instanceColor.needsUpdate=true;pm.computeBoundingSphere()}
  const E=A.hof.emberP;if(LT.ember){LT.ember.visible=!!E;if(E)LT.ember.position.set(E.x,E.y,E.z)}placePointLights()}
 // die zwei echten PointLights an die Laternen, die der Bildmitte am nächsten sind
 function placePointLights(){const L=(A[W.area]&&A[W.area].lampsAll)||[];if(!L.length||!LT.pts)return;let b0=null,b1=null,d0=1e9,d1=1e9;
  for(const l of L){const d=(l.x-CAM.cx)**2+(l.z-CAM.cz)**2;if(d<d0){d1=d0;b1=b0;d0=d;b0=l}else if(d<d1){d1=d;b1=l}}
  if(b0)LT.pts[0].position.set(b0.x,b0.y+.5,b0.z);const q=b1||b0;if(q)LT.pts[1].position.set(q.x,q.y+.5,q.z)}

 /* ---------- KAMERA & STEUERUNG ----------
    Perspektive, FOV 35°, Neigung 58°, kein Drehen. Ziehen = Verschieben mit Nachgleiten, Mausrad/Pinch = Zoomen,
    beides gedämpft und an die Grenzen des Gebiets gebunden. */
 const FOV=35,EL0=48*Math.PI/180,ELMIN=13*Math.PI/180,ELMAX=74*Math.PI/180,YAWMAX=70*Math.PI/180;   // Winkel selbst verstellbar: Neigung 30–74°, Drehung ±70°
 const ANG={el:EL0,tel:EL0,yaw:0,tyaw:0,pel:0,pyaw:0,free:true};try{ANG.free=localStorage.getItem('hof2-kamfrei')!=='0'}catch(e){}
 const CAM={tx:0,tz:0,cx:0,cz:0,td:80,cd:80,vx:0,vz:0,drag:false,min:30,max:140,def:80};
 const rc=new THREE.Raycaster(),ndc=new THREE.Vector2(),gpl=new THREE.Plane(new THREE.Vector3(0,1,0),0),tv=new THREE.Vector3();
 function camLimits(){const cv=W.renderer.domElement,asp=(cv.clientWidth||innerWidth)/(cv.clientHeight||innerHeight),k=2*Math.tan(FOV/2*Math.PI/180)*asp;
  // Figuren (Spielzeugmaßstab ×1,5 ≈ 2,7 m) sollen bei Standardzoom ≥ 34 px (Handy hoch) bzw. ≥ 6 % der Bildhöhe (quer) sein
  const old=CAM.def;CAM.min=Math.max(14,(asp<1?6:11)/k);CAM.max=Math.min(130,(asp<1?40:72)/k);CAM.def=cl((asp<1?19:46)/k,CAM.min,CAM.max);
  if(old!==CAM.def){const r=CAM.td/old;CAM.td=CAM.cd=cl(CAM.def*(isFinite(r)?r:1),CAM.min,CAM.max)}}
 function clampT(){const b=LAYOUT.areas[W.area].bounds,m=3;CAM.tx=cl(CAM.tx,b[0]+m,b[1]-m);CAM.tz=cl(CAM.tz,b[2]+m,b[3]-m);CAM.td=cl(CAM.td,CAM.min,CAM.max)}
 /* Bildschirm-Versatz: Der Zielpunkt liegt in der Mitte der freien Fläche zwischen HUD (oben) und Dock/Karte (unten). setInset(top,bottom) in CSS-px. */
 const INS={top:0,bottom:0,cur:0,want:0,set:false};
 function setInset(top,bottom){INS.top=top||0;INS.bottom=bottom||0;INS.set=true;INS.want=(INS.top-INS.bottom)/2}
 function defaultInset(){if(INS.set)return;const cv=W.renderer.domElement,w=cv.clientWidth||innerWidth,h=cv.clientHeight||innerHeight;
  if(w<h){INS.top=Math.min(170,h*.2);INS.bottom=96}else{INS.top=Math.min(60,h*.08);INS.bottom=80}INS.want=(INS.top-INS.bottom)/2}
 function applyOffset(){const c=W.camera,cv=W.renderer.domElement,w=cv.clientWidth||innerWidth,h=cv.clientHeight||innerHeight;
  if(Math.abs(INS.cur)<.5&&Math.abs(INS.want)<.5){if(c.view&&c.view.enabled)c.clearViewOffset();return}c.setViewOffset(w,h,0,-INS.cur,w,h)}
 function placeCam(){const c=W.camera;CAM.px=CAM.cx;CAM.pz=CAM.cz;CAM.pd=CAM.cd;ANG.pel=ANG.el;ANG.pyaw=ANG.yaw;const ce=Math.cos(ANG.el);c.position.set(CAM.cx+CAM.cd*ce*Math.sin(ANG.yaw),CAM.cd*Math.sin(ANG.el),CAM.cz+CAM.cd*ce*Math.cos(ANG.yaw));c.lookAt(CAM.cx,0,CAM.cz);c.updateMatrixWorld();{const nn=Math.max(1,Math.min(30,CAM.cd*.15));if(Math.abs(c.near-nn)>nn*.1){c.near=nn;c.updateProjectionMatrix()}}   // nahe Schnittebene wandert mit: genauere Tiefe, weniger Flackern
  
  const f=W.scene.fog,fk=Math.max(1,Math.pow(Math.sin(EL0)/Math.max(.24,Math.sin(ANG.el)),1.25));f.near=CAM.cd*1.08*ENV.fogK*fk;f.far=CAM.cd*(1.75+.5*ENV.fogK)*fk*1.15;   // flacher Blick: Dunst rückt weiter wegfitShadow();
  const u=W.mats.weather.uniforms;u.uCenter.value.set(CAM.cx,0,CAM.cz-6);u.uScale.value=W.renderer.domElement.height/(2*Math.tan(FOV/2*Math.PI/180))}
 function camStep(dt){ghostEdgePan(dt);if(Math.abs(INS.want-INS.cur)>.5){INS.cur+=(INS.want-INS.cur)*(1-Math.exp(-dt*6));if(Math.abs(INS.want-INS.cur)<.6)INS.cur=INS.want;applyOffset();placeCam();CAM.moving=true}
  if(!CAM.drag&&Math.abs(CAM.vx)+Math.abs(CAM.vz)>.05){CAM.tx+=CAM.vx*dt;CAM.tz+=CAM.vz*dt;const f=Math.exp(-dt*4.2);CAM.vx*=f;CAM.vz*=f;CORE.emit('input')}
  else if(!CAM.drag){CAM.vx=CAM.vz=0}clampT();const k=1-Math.exp(-dt*(CAM.drag?22:8)),dx=CAM.tx-CAM.cx,dz=CAM.tz-CAM.cz,dd=CAM.td-CAM.cd;
  ANG.tel=cl(ANG.tel,ELMIN,ELMAX);ANG.tyaw=cl(ANG.tyaw,-YAWMAX,YAWMAX);const de=ANG.tel-ANG.el,dy=ANG.tyaw-ANG.yaw;
  if(Math.abs(de)+Math.abs(dy)>.0005){const ka=1-Math.exp(-dt*14);ANG.el+=de*ka;ANG.yaw+=dy*ka}else{ANG.el=ANG.tel;ANG.yaw=ANG.tyaw}
  if(Math.abs(dx)+Math.abs(dz)+Math.abs(dd)<.002){if(CAM.cx!==CAM.px||CAM.cz!==CAM.pz||CAM.cd!==CAM.pd||ANG.el!==ANG.pel||ANG.yaw!==ANG.pyaw){placeCam();return true}CAM.moving=false;return false}CAM.cx+=dx*k;CAM.cz+=dz*k;CAM.cd+=dd*k;placeCam();CAM.moving=true;return true}
 function panBy(px,py){const ch=W.renderer.domElement.clientHeight||innerHeight,upp=2*CAM.cd*Math.tan(FOV/2*Math.PI/180)/ch,a=-px*upp,b=py*upp/Math.sin(ANG.el),cy=Math.cos(ANG.yaw),sy=Math.sin(ANG.yaw),dx=a*cy-b*sy,dz=-a*sy-b*cy;CAM.tx+=dx;CAM.tz+=dz;return[dx,dz]}
 function setupControls(cv){const pts=new Map();let st=null,pinch=null,moved=0,last=null,onMark=false;
  // Startet auch, wenn der Finger auf einem Hinweis-Symbol der Oberfläche (#marks) landet: Ziehen verschiebt dann trotzdem die Karte,
  // ein reiner Tipp bleibt beim Symbol (die Oberfläche bekommt ihren click wie gewohnt).
  const down=(e,mark)=>{if(pts.has(e.pointerId))return;if(!mark){try{cv.setPointerCapture(e.pointerId)}catch(_){}}pts.set(e.pointerId,{x:e.clientX,y:e.clientY});
   // Ziehen, das auf der Vorschau beginnt, verschiebt die Vorschau (1-m-Raster) statt der Kamera
   if(pts.size===1&&!mark&&GH.g){const h=ghostHit(e.clientX,e.clientY);if(h){GH.drag=h;GH.pid=e.pointerId;st=null;CAM.vx=CAM.vz=0;CAM.drag=false;return}}
   if(GH.drag)return;
   if(pts.size===1){onMark=mark;st={x:e.clientX,y:e.clientY,t:performance.now()};last={t:performance.now()};moved=0;CAM.vx=CAM.vz=0;CAM.drag=true}
   else if(pts.size===2){const[a,b]=[...pts.values()];pinch={d:Math.hypot(a.x-b.x,a.y-b.y)||1,td:CAM.td,a:Math.atan2(b.y-a.y,b.x-a.x),yaw:ANG.tyaw,my:(a.y+b.y)/2,el:ANG.tel};moved=99}};
  cv.addEventListener('pointerdown',e=>down(e,false));
  document.addEventListener('pointerdown',e=>{const t=e.target;if(t&&t!==cv&&t.closest&&t.closest('#marks'))down(e,true)},true);
  addEventListener('pointermove',e=>{const p0=pts.get(e.pointerId);if(!p0)return;const px=e.clientX-p0.x,py=e.clientY-p0.y;p0.x=e.clientX;p0.y=e.clientY;
   if(GH.drag){if(e.pointerId===GH.pid)ghostMove(e.clientX,e.clientY);return}
   if(pts.size>=2&&pinch){const[a,b]=[...pts.values()];CAM.td=cl(pinch.td*pinch.d/Math.max(1,Math.hypot(a.x-b.x,a.y-b.y)),CAM.min,CAM.max);
    if(ANG.free){let da=Math.atan2(b.y-a.y,b.x-a.x)-pinch.a;da=Math.atan2(Math.sin(da),Math.cos(da));const dz=v=>Math.sign(v)*Math.max(0,Math.abs(v)-1);   // kleine Totzone, damit Zoomen nicht versehentlich dreht/neigt
     ANG.tyaw=cl(pinch.yaw+dz(da/.1)*.1,-YAWMAX,YAWMAX);ANG.tel=cl(pinch.el+dz(((a.y+b.y)/2-pinch.my)/22)*22*.006,ELMIN,ELMAX)}CORE.emit('input');return}
   if(pts.size===1&&st&&ANG.free&&(e.buttons===2||e.shiftKey)){moved=99;ANG.tyaw=cl(ANG.tyaw-px*.006,-YAWMAX,YAWMAX);ANG.tel=cl(ANG.tel+py*.005,ELMIN,ELMAX);CORE.emit('input');return}
   if(pts.size===1&&st){moved=Math.max(moved,Math.hypot(e.clientX-st.x,e.clientY-st.y));if(moved<7)return;const[dx,dz]=panBy(px,py),n=performance.now(),dt=Math.max(8,n-last.t)/1000;
    CAM.vx=CAM.vx*.55+dx/dt*.45;CAM.vz=CAM.vz*.55+dz/dt*.45;last.t=n;CORE.emit('input')}});
  const end=e=>{if(!pts.has(e.pointerId))return;pts.delete(e.pointerId);
   if(GH.drag){if(e.pointerId===GH.pid){GH.drag=null;CORE.emit('input')}if(pts.size===0){st=null;pinch=null}return}
   if(pts.size===0){CAM.drag=false;if(st&&!onMark&&e.type==='pointerup'&&moved<8&&performance.now()-st.t<650){CAM.vx=CAM.vz=0;tap(e.clientX,e.clientY)}if(!last||performance.now()-last.t>90||e.type!=='pointerup'){CAM.vx=CAM.vz=0}st=null;pinch=null;onMark=false}
   else if(pts.size===1){st={x:0,y:0,t:0};last={t:performance.now()};pinch=null;moved=99}};
  addEventListener('pointerup',end);addEventListener('pointercancel',end);addEventListener('blur',()=>{pts.clear();CAM.drag=false;st=null;pinch=null;GH.drag=null});
  cv.addEventListener('contextmenu',e=>e.preventDefault());// Strg + Mausrad dreht den Blick, Strg + Umschalt + Mausrad kippt ihn. Aufziehen am Touchpad meldet der Browser auch als „Strg“, deshalb zählt nur die echte Taste
  let strg=false;addEventListener('keydown',e=>{if(e.key==='Control'||e.key==='Meta')strg=true});addEventListener('keyup',e=>{if(e.key==='Control'||e.key==='Meta')strg=false});addEventListener('blur',()=>{strg=false});
  cv.addEventListener('wheel',e=>{e.preventDefault();if(strg&&(e.ctrlKey||e.metaKey)){if(ANG.free){const v=cl((e.deltaY||e.deltaX)*(e.deltaMode===1?33:1),-150,150);if(e.shiftKey)ANG.tel=cl(ANG.tel+v*.0009,ELMIN,ELMAX);else ANG.tyaw=cl(ANG.tyaw+v*.0014,-YAWMAX,YAWMAX)}CORE.emit('input');return}CAM.td=cl(CAM.td*Math.exp(e.deltaY*.0011),CAM.min,CAM.max);CORE.emit('input')},{passive:false})}
 /* Schattenkamera eng um die sichtbare Bodenfläche, an Texel gerastet (gegen Flimmern) */
 const LR=new THREE.Vector3(),LU=new THREE.Vector3(),_corn=[0,1,2,3].map(()=>new THREE.Vector3()),_ndc=[[-1,-1],[1,-1],[1,1],[-1,1]],_sd=new THREE.Vector3();
 const SH={cu:0,cv:0,hu:0,hv:0,nu:0,want:false,last:0};
 function fitShadow(force){const S=LT.sun;if(!S||!W.renderer.shadowMap.enabled)return;_sd.copy(sunDir);_V.copy(_sd).negate();LR.crossVectors(_V,_Y).normalize();LU.crossVectors(LR,_V).normalize();
  for(let i=0;i<4;i++){ndc.set(_ndc[i][0],_ndc[i][1]*(i<2?1.06:1));rc.setFromCamera(ndc,W.camera);if(!rc.ray.intersectPlane(gpl,_corn[i]))_corn[i].set(CAM.cx,0,CAM.cz-CAM.cd*1.5)}
  _V.set(0,0,0);for(const p of _corn)_V.add(p);_V.multiplyScalar(.25);let hu=0,hv=0;const cu=_V.dot(LR),cv=_V.dot(LU);
  for(const p of _corn){hu=Math.max(hu,Math.abs(p.dot(LR)-cu));hv=Math.max(hv,Math.abs(p.dot(LU)-cv),Math.abs(p.dot(LU)+10*LU.y-cv))}hu+=3;hv+=3;
  // innerhalb des Randes und Zoom-Änderung < 10 % → Schattenkarte bleibt gültig
  if(!force&&SH.hu>0&&Math.abs(cu-SH.cu)+hu<=SH.hu&&Math.abs(cv-SH.cv)+hv<=SH.hv&&hu>SH.nu*.9&&hu<SH.nu*1.1)return;
  SH.want=true;SH.ncu=cu;SH.ncv=cv;SH.nhu=hu;SH.nhv=hv;if(force)applyShadow()}
 function applyShadow(){const S=LT.sun;SH.want=false;SH.last=performance.now();const hu0=SH.nhu,
   // wandert nur die Sonne, bleibt die Größe der Karte gleich, solange alles hineinpasst: sonst springt die Schärfe
   bleib=SH.sonne&&SH.hu>=SH.nhu*1.04&&SH.hv>=SH.nhv*1.04&&SH.hu<SH.nhu*1.6&&SH.hv<SH.nhv*1.6,hu=bleib?SH.hu:Math.ceil(SH.nhu*1.28/4)*4,hv=bleib?SH.hv:Math.ceil(SH.nhv*1.28/4)*4,sz=S.shadow.mapSize.x,tx=hu*2/sz,ty=hv*2/sz,
   su=Math.round(SH.ncu/tx)*tx,sv=Math.round(SH.ncv/ty)*ty;SH.cu=su;SH.cv=sv;SH.hu=hu;SH.hv=hv;SH.nu=hu0;
  _V2.copy(LR).multiplyScalar(su).addScaledVector(LU,sv);_V.set(CAM.cx,0,CAM.cz);_V2.addScaledVector(_sd,_V.dot(_sd)-_V2.dot(_sd));
  S.target.position.copy(_V2);S.position.copy(_V2).addScaledVector(_sd,180);S.target.updateMatrixWorld();S.updateMatrixWorld();
  const c=S.shadow.camera;c.left=-hu;c.right=hu;c.top=hv;c.bottom=-hv;c.updateProjectionMatrix();W.shDirty=true}
 // Die Schatten wandern in winzigen Schritten mit der Sonne (rund 10-mal pro Sekunde, das sieht fließend aus). Schafft das Gerät seine Bilder nicht, seltener.
 // Beim Verschieben der Karte seltener. Große Sprünge (Schlafen, Testhof) sofort
 function sonneWandert(){const w=lastSun.angleTo(sunDir);if(w<1e-4)return;const seit=performance.now()-SH.last,q=Q.fps/(Q.idle?30:60),takt=CAM.moving?320:(Q.lvl==='hoch'?130:95)*(q>.8?1:q>.5?2:4);
  if(w<.03&&seit<takt)return;lastSun.copy(sunDir);SH.sonne=w<.03;fitShadow(true);SH.sonne=false}
 // höchstens alle 220 ms während der Bewegung, sofort am Ende der Bewegung
 function stepShadow(){if(SH.want&&(!CAM.moving||performance.now()-SH.last>320))applyShadow()}

 /* ---------- TIPPEN ----------
    Unsichtbare Trefferkästen je Objekt (nicht in der Szene) + addPickable (Figuren). 'pick' {id} oder 'ground' {area,x,z}. */
 const HITS=[],PICK=[],ANCH={},HL={id:null,t:0,obj:null,sx:1,sz:1};
 // Trefferkästen + Anker aus der aktuellen Objektliste (bei jeder Objektänderung neu)
 function anchorY(o){return o.type==='haus'||o.type==='lager'?(o.state==='ruine'?o.h-1.2:o.h+.2):PEN[o.type]?3:o.type==='feld'?1.5:(o.h||1)+.5}
 // Auftragsbrett: Klickfläche, Ring und Symbol richten sich nach der echten Größe der Stufe (mit Dach, Briefkasten und Blumenkübel)
 function brettMass(o){const R=REC[o.id],g=R&&R.e&&R.e.key===geoKey(o)&&R.e.G.B;if(!g)return null;if(!g.boundingBox)g.computeBoundingBox();const b=g.boundingBox;
  if(!g.userData.lagen){// Schichten von 45 cm: Jede Schicht ist nur so breit wie das Brett in dieser Höhe, das Dach läuft also schmal zu
   const n=Math.max(1,Math.ceil(b.max.y/.45)),L=Array.from({length:n},()=>[9,-9,9,-9]),p=g.attributes.position,ix=g.index,m=ix?ix.count:p.count,q=i=>ix?ix.getX(i):i;
   for(let t=0;t<m;t+=3)for(let e=0;e<3;e++){const u=q(t+e),v=q(t+(e+1)%3);for(let k=0;k<=8;k++){const f=k/8,y=p.getY(u)+(p.getY(v)-p.getY(u))*f,l=L[Math.min(n-1,Math.max(0,Math.floor(y/.45)))],x=p.getX(u)+(p.getX(v)-p.getX(u))*f,z=p.getZ(u)+(p.getZ(v)-p.getZ(u))*f;l[0]=Math.min(l[0],x);l[1]=Math.max(l[1],x);l[2]=Math.min(l[2],z);l[3]=Math.max(l[3],z)}}g.userData.lagen=L}
  return{x:o.x+(b.min.x+b.max.x)/2,z:o.z+(b.min.z+b.max.z)/2,w:b.max.x-b.min.x,d:b.max.z-b.min.z,h:b.max.y,lagen:g.userData.lagen}}
 function rebuildHits(){for(const m of HITS)m.geometry.dispose();HITS.length=0;
  for(const o of objList()){if(!A[o.area])continue;let w=Math.max(o.w,1.6),d=Math.max(o.d,1.6),h=Math.max(o.h||1,1.2);if(o.type==='feld')h=1.3;if(o.type==='weg'){w=d=1.9;h=3}
   if(o.type==='angel'){w=3.2;d=1.8;h=1.2}const R=REC[o.id],pen=R&&R.fx&&R.fx.pen;if(pen)h=1.1;if(o.type==='haus'||o.type==='lager')h=o.state==='ruine'?Math.min(h,6):h;
   const mk=(w,h,d,x,z,y0=0)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d));m.position.set(x,y0+h/2,z);m.userData={id:o.id,area:o.area,hitbox:true};m.updateMatrixWorld();HITS.push(m)};
   const bm=o.type==='brett'&&brettMass(o);if(bm)bm.lagen.forEach((l,i)=>{if(l[1]>l[0])mk(l[1]-l[0]+.3,.6,l[3]-l[2]+.3,o.x+(l[0]+l[1])/2,o.z+(l[2]+l[3])/2,i*.45)});else mk(w,h,d,o.type==='angel'?o.x-.3:o.x,o.z);if(pen&&pen.house){const H=pen.house;mk(H.w+(o.type==='kuehe'?2:.2),o.type==='kuehe'?4.4:2.4,H.d+(o.type==='kuehe'?1:.2),H.x,H.z)}
   const a=ANCH[o.id]||(ANCH[o.id]=new THREE.Vector3());a.set(o.x,bm?bm.h+.35:anchorY(o),o.z)}}
 // sichtbar, wenn alle Eltern sichtbar sind (der Trefferkörper selbst darf unsichtbar sein)
 function visibleChain(o){if(!o)return false;for(let g=o.parent;g;g=g.parent)if(!g.visible)return false;return true}
 function tap(x,y){const cv=W.renderer.domElement,r=cv.getBoundingClientRect();ndc.set((x-r.left)/r.width*2-1,-(y-r.top)/r.height*2+1);rc.setFromCamera(ndc,W.camera);
  let best=null,bd=1e9;
  // Figuren (Nachbarn) haben immer Vorrang, sobald der Strahl ihren Zylinder trifft
  for(const p of PICK){if(!visibleChain(p.obj))continue;const h=rc.intersectObject(p.obj,true)[0];if(h&&h.distance<bd){bd=h.distance;best=p.id}}
  if(!best)for(const m of HITS){if(m.userData.area!==W.area||REC[m.userData.id]&&REC[m.userData.id].hidden)continue;const h=rc.intersectObject(m,false)[0];if(h&&h.distance<bd){bd=h.distance;best=m.userData.id}}
  if(best){CORE.emit('pick',{id:best});return}
  if(rc.ray.intersectPlane(gpl,tv))CORE.emit('ground',{area:W.area,x:tv.x,z:tv.z})}
 function highlight(id){HL.id=id||null;HL.obj=null;HL.t=0;const r=W.ring;if(!id){r.visible=false;return}
  const o=objById(id);if(o){const R=o.type==='weg'?1.2:o.type==='pilze'?1.1:Math.max(o.w,o.d)*(o.type==='feld'?.74:.62)+.35;HL.sx=R;HL.sz=R*(o.type==='feld'?1:Math.min(1,(o.d+1)/(o.w+1))*.25+.75);r.position.set(o.x,o.type==='angel'?.25:.07,o.z);const bm=o.type==='brett'&&brettMass(o);if(bm){HL.sx=bm.w/2+.45;HL.sz=bm.d/2+.75;r.position.set(bm.x,.07,bm.z)}r.visible=o.area===W.area;return}
  const p=PICK.find(q=>q.id===id);if(p){HL.obj=p.obj;HL.sx=HL.sz=.95;r.visible=true}else r.visible=false}
 function addPickable(obj,id){obj.userData.id=id;const i=PICK.findIndex(p=>p.obj===obj);if(i>=0)PICK.splice(i,1);PICK.push({obj,id});if(!ANCH[id])ANCH[id]=new THREE.Vector3()}
 function updAnchors(){const ch=typeof CHARS!=='undefined'?CHARS:null,top=(ch&&ch.topY)||2.5;for(const p of PICK){const a=ANCH[p.id];if(!a)continue;
   let q=null;if(ch&&ch.npcPos&&p.id.startsWith('npc:'))try{q=ch.npcPos(p.id.slice(4))}catch(e){}
   if(q&&q.top!=null){a.set(q.x,q.top+.3,q.z);continue}let g=p.obj;while(g.parent&&g.parent!==W.scene&&g.parent.type!=='Scene')g=g.parent;g.getWorldPosition(a);a.y=(q&&q.y!=null?q.y:a.y+top)+.3}
  if(HL.obj){HL.obj.getWorldPosition(tv);W.ring.position.set(tv.x,.07,tv.z);W.ring.visible=visibleChain(HL.obj)}
  if(W.ring.visible){const ph=Math.sin(W.uTime.value*5),s=1+.035*ph;W.mats.ring.uniforms.uOp.value=.8+.2*ph;W.ring.scale.set(HL.sx*s,1,HL.sz*s)}}
 function project(v,out){tv.copy(v).project(W.camera);const cv=W.renderer.domElement,w=cv.clientWidth||innerWidth,h=cv.clientHeight||innerHeight;
  const r=out||{};r.x=(tv.x+1)/2*w;r.y=(1-tv.y)/2*h;r.on=tv.z<1&&tv.z>-1&&Math.abs(tv.x)<1.1&&Math.abs(tv.y)<1.1;return r}

 /* ---------- BLOCKIERT ----------
    Raster (25 cm) je Gebiet: Gebäude, Zaunflächen, Felder, Wasser (außer Brücke/Steg), Baumstämme, Deko, Hecken; außerhalb = blockiert. */
 const RA={},RS=.25;
 function buildBlocked(){for(const a of AREAS){const D=A[a],b=LAYOUT.areas[a].bounds,nx=Math.round((b[1]-b[0])/RS),nzz=Math.round((b[3]-b[2])/RS),g=new Uint8Array(nx*nzz);
  const fill=(x0,x1,z0,z1,f)=>{const i0=Math.max(0,Math.floor((x0-b[0])/RS)),i1=Math.min(nx-1,Math.floor((x1-b[0])/RS)),j0=Math.max(0,Math.floor((z0-b[2])/RS)),j1=Math.min(nzz-1,Math.floor((z1-b[2])/RS));
   for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const x=b[0]+(i+.5)*RS,z=b[2]+(j+.5)*RS;if(f(x,z))g[j*nx+i]=1}};
  for(const q of D.blk){if(q.t===0)fill(q.x0,q.x1,q.z0,q.z1,()=>true);else fill(q.x-q.r,q.x+q.r,q.z-q.r,q.z+q.r,(x,z)=>Math.hypot(x-q.x,z-q.z)<q.r)}
  if(a==='hof')fill(-34,-17,b[2],b[3],(x,z)=>brookQ(x,z)<BR.w/2+.6&&Math.abs(z-LAYOUT.road.z)>LAYOUT.road.w/2);
  for(const p of LAYOUT.ponds)if(p.area===a)fill(p.x-p.r-1.5,p.x+p.r+1.5,p.z-p.r-1.5,p.z+p.r+1.5,(x,z)=>Math.hypot(x-p.x,z-p.z)<p.r+.7);
  RA[a]={g0:g,g:new Uint8Array(g),nx,nz:nzz,b}}stampBlocked()}
 // Objekte (Ruinen, Ställe, Felder, Bäume, Deko) und begehbare Stege (nur fertige Brücke/Steg) auf das feste Raster legen
 function stampBlocked(){for(const a of AREAS){const R=RA[a];if(!R)continue;const{g,nx,nz,b}=R;g.set(R.g0);STEGS[a].length=0;
  const span=(x0,x1,z0,z1,f,v)=>{const i0=Math.max(0,Math.floor((x0-b[0])/RS)),i1=Math.min(nx-1,Math.floor((x1-b[0])/RS)),j0=Math.max(0,Math.floor((z0-b[2])/RS)),j1=Math.min(nz-1,Math.floor((z1-b[2])/RS));
   for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){if(f&&!f(b[0]+(i+.5)*RS,b[2]+(j+.5)*RS))continue;g[j*nx+i]=v}};
  for(const id in REC){const Q=REC[id];if(Q.area!==a||!Q.fx)continue;if(Q.fx.steg){const s=Q.fx.steg;STEGS[a].push(s);span(s.x0,s.x1,s.z0,s.z1,null,0)}}
  for(const id in REC){const Q=REC[id];if(Q.area!==a||!Q.fx)continue;for(const q of Q.fx.blk){if(q.t===0)span(q.x0,q.x1,q.z0,q.z1,null,1);else span(q.x-q.r,q.x+q.r,q.z-q.r,q.z+q.r,(x,z)=>Math.hypot(x-q.x,z-q.z)<q.r,1)}}}}
 function isBlocked(area,x,z){const R=RA[area];if(!R)return false;const i=Math.floor((x-R.b[0])/RS),j=Math.floor((z-R.b[2])/RS);if(i<0||j<0||i>=R.nx||j>=R.nz)return true;return R.g[j*R.nx+i]===1}
 const STEGS={hof:[],wald:[],dorf:[]};
 function groundY(area,x,z){const L=STEGS[area];if(!L)return 0;for(const s of L)if(x>=s.x0&&x<=s.x1&&z>=s.z0&&z<=s.z1){if(s.arc){const c=s.x1-s.x0>s.z1-s.z0,u=c?(x-(s.x0+s.x1)/2):(z-(s.z0+s.z1)/2);return .16+.22*Math.cos(u/s.arc*Math.PI)}return s.y}return 0}

 /* ---------- QUALITÄT ----------
    pr = höchste Pixel-Ratio · sh = Schattenkarte (0 = aus, Handy höchstens 2048) · grass = Grasbüschel je Gebiet ·
    wx = Anteil Wetterpartikel · post = Bloom + Vignette. „auto“ senkt bei dauerhaft < 45 FPS erst die Pixel-Ratio, dann die Stufe (siehe LEITER). */
 const QS={niedrig:{pr:1,sh:0,grass:2000,wx:.45,post:false},mittel:{pr:2.5,sh:2048,grass:4200,wx:.75,post:false},hoch:{pr:3,sh:3072,grass:8000,wx:1,post:true}};
 const Q={pick:'auto',lvl:MOBILE?'mittel':'hoch',pr:1,fps:60,frames:0,t0:0,low:0,grace:0,idle:false};
 function shadowSize(){const s=QS[Q.lvl].sh;return MOBILE?Math.min(s,2048):s}
 function setQuality(name){if(!QS[name]&&name!=='auto')return;Q.pick=name;try{localStorage.setItem('hof2-grafik',name)}catch(e){}Q.lvl=name==='auto'?(MOBILE?'mittel':'hoch'):name;Q.low=Q.gut=0;Q.vor=null;Q.fest=false;Q.basis=Q.deckel=null;try{localStorage.removeItem('hof2-stufe3')}catch(e){}applyQuality()}
 function applyQuality(){const q=QS[Q.lvl],r=W.renderer;GU.fein.value=Q.lvl==='niedrig'?0:1;Q.pr=Math.min(devicePixelRatio||1,q.pr);
  // Tablets haben sehr viele Bildpunkte: „auto“ beginnt dort mit höchstens rund 2,4 Millionen
  if(Q.pick==='auto'&&MOBILE){const cv=r.domElement,fl=(cv.clientWidth||innerWidth)*(cv.clientHeight||innerHeight);Q.pr=Math.min(Q.pr,Math.max(1.2,Math.sqrt(2.4e6/fl)))}r.setPixelRatio(Q.pr);
  const sz=shadowSize(),on=sz>0;if(r.shadowMap.enabled!==on){r.shadowMap.enabled=on;W.scene.traverse(o=>{if(o.material)(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>m.needsUpdate=true)})}
  LT.sun.castShadow=on;if(on&&LT.sun.shadow.mapSize.x!==sz){LT.sun.shadow.mapSize.set(sz,sz);if(LT.sun.shadow.map){LT.sun.shadow.map.dispose();LT.sun.shadow.map=null}}
  if(!on){PS.shCalls=PS.shTris=0}for(const a of AREAS)buildTufts(a);setPost(q.post);resize();W.shDirty=true;Q.grace=performance.now()+6000}
 // Leiter für „auto“: erst weniger Bildpunkte, dann weniger Aufwand. Der gefundene Platz wird gemerkt, damit das Spiel beim nächsten Start gleich flüssig beginnt
 const LEITER=[['hoch',3],['hoch',2],['mittel',2.5],['mittel',2],['mittel',1.7],['mittel',1.4],['niedrig',1.4],['niedrig',1.2],['niedrig',1]],LKEY='hof2-stufe3';
 const stufeJetzt=()=>{const d=devicePixelRatio||1;let k=0;LEITER.forEach(([l,p],i)=>{if(l===Q.lvl&&Math.min(d,p)>=Q.pr-.01)k=i});return k};
 function stufeAuf(i){const[l,p]=LEITER[i],pr=Math.min(devicePixelRatio||1,p);if(Q.lvl!==l){Q.lvl=l;applyQuality()}Q.pr=pr;W.renderer.setPixelRatio(pr);resize();Q.low=0;Q.grace=performance.now()+2500}
 function tiefer(n){const d=devicePixelRatio||1,k=stufeJetzt();let i=k;while(n>0&&i<LEITER.length-1){i++;if(LEITER[i][0]!==Q.lvl||Math.min(d,LEITER[i][1])<Q.pr-.01||i>k+1)n--}return i}
 function perf(now){Q.frames++;if(!Q.t0)Q.t0=now;if(now-Q.t0<1000)return;Q.fps=Q.frames*1000/(now-Q.t0);Q.frames=0;Q.t0=now;
  if(Q.pick!=='auto'||document.hidden||now<Q.grace||Q.idle&&Q.fps>25)return;
  // Nur wenn das Gerät selbst auf etwa 30 Bilder begrenzt (Stromsparmodus) und Absenken nichts bringt: zurück auf scharf und so lassen
  if(Q.vor){const v=Q.vor;Q.vor=null;if(v.fps>26&&v.fps<33&&Q.fps<v.fps*1.12){Q.fest=true;stufeAuf(v.k);return}}
  if(Q.basis==null)Q.basis=stufeJetzt();
  // Läuft es 20 Sekunden lang flüssig, eine Stufe schöner versuchen, aber keine, an der es heute schon einmal geruckelt hat
  if(Q.fps>55){if(++Q.gut>=20){Q.gut=0;const k=stufeJetzt();if(k-1>=Q.basis&&(Q.deckel==null||k-1>Q.deckel)){Q.low=0;stufeAuf(k-1);try{localStorage.setItem(LKEY,k-1)}catch(e){}return}}}else Q.gut=0;
  if(Q.fest&&Q.fps>25)return;if(Q.fps<45)Q.low++;else Q.low=0;
  if(Q.low>=(Q.fps<25?2:4)){const k=stufeJetzt(),i=tiefer(Q.fps<34?2:1);Q.low=0;if(i===k)return;Q.vor={k,fps:Q.fps};Q.deckel=k;stufeAuf(i);try{localStorage.setItem(LKEY,i)}catch(e){}}}
 /* ---------- NACHBEARBEITUNG (nur „hoch“): dezentes Bloom + leichte Vignette, kein SSAO (AO steckt in Vertex-Farben + Bodenmaske) */
 const POST={comp:null,loading:false,bloom:null};
 const VIGN={uniforms:{tDiffuse:{value:null},uStr:{value:.3}},vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'uniform sampler2D tDiffuse;uniform float uStr;varying vec2 vUv;void main(){vec4 c=texture2D(tDiffuse,vUv);if(any(isnan(c))||any(isinf(c)))c=vec4(0.,0.,0.,1.);vec2 d=vUv-.5;c.rgb*=1.-uStr*smoothstep(.15,.8,dot(d,d)*2.);gl_FragColor=c;}'};
 async function setPost(on){if(!on){if(POST.comp){POST.comp.passes.forEach(p=>p.dispose&&p.dispose());POST.comp.renderTarget1.dispose();POST.comp.renderTarget2.dispose();POST.comp=null}return}
  if(POST.comp||POST.loading)return;POST.loading=true;
  try{const[a,b,c,d,e]=await Promise.all(['EffectComposer','RenderPass','UnrealBloomPass','ShaderPass','OutputPass'].map(n=>import(`three/addons/postprocessing/${n}.js`)));
   if(QS[Q.lvl].post&&!POST.comp){const rt=new THREE.WebGLRenderTarget(1,1,{type:THREE.HalfFloatType,samples:4});const cp=new a.EffectComposer(W.renderer,rt);
    cp.addPass(new b.RenderPass(W.scene,W.camera));POST.bloom=new c.UnrealBloomPass(new THREE.Vector2(256,256),.22,.35,.86);{// Sicherheitsnetz: Ein kaputter Bildpunkt (keine Zahl) darf nicht ins Leuchten, sonst wird daraus ein großes dunkles Rechteck
     const m=POST.bloom.materialHighPassFilter;m.fragmentShader=m.fragmentShader.replace('float v = luminance','if(any(isnan(texel))||any(isinf(texel)))texel=vec4(0.,0.,0.,1.);\nfloat v = luminance');m.needsUpdate=true}cp.addPass(POST.bloom);cp.addPass(new d.ShaderPass(VIGN));cp.addPass(new e.OutputPass());POST.comp=cp;resize()}}
  catch(err){console.warn('Nachbearbeitung nicht verfügbar',err)}POST.loading=false}
 function resize(){const r=W.renderer,cv=r.domElement,w=cv.clientWidth||innerWidth,h=cv.clientHeight||innerHeight;r.setSize(w,h,false);W.camera.aspect=w/h;W.camera.updateProjectionMatrix();
  if(POST.comp){POST.comp.setPixelRatio(Q.pr);POST.comp.setSize(w,h);if(POST.bloom)POST.bloom.resolution.set(w/2,h/2)}defaultInset();INS.cur=INS.want;applyOffset();camLimits();clampT();placeCam();fitShadow(true)}

 /* ---------- SCHLEIFE ---------- */
 let grasT=0,dynT=0,dynDirty=true,objDirty=false,lastSun=new THREE.Vector3();
 function update(dt,t,idle){Q.idle=!!idle;t=t||CORE.time();W.uTime.value+=dt;W.mats.water.uniforms.uTime.value=W.uTime.value;W.mats.weather.uniforms.uTime.value=W.uTime.value;
  camStep(dt);applyTime(t,dt);sonneWandert();stepShadow();
  const nowMs=performance.now(),rd=nowMs-objCheckT>1000;if(rd)checkInvest();if(rd||objDirty){objCheckT=nowMs;objDirty=false;syncObjects(false)}else gwSchritt();stepBau(dt,rd);
  if(dynDirty||nowMs-dynT>1000){dynT=nowMs;dynDirty=false;checkDyn(false)}if(rd&&ENV.night>.05)placePointLights();
  // Büschel und Blumen nur dort zeichnen, wo man sie erkennt
  const gv=CAM.cd<CAM.def*1.5;if(gv!==W.grassOn||nowMs-grasT>180){W.grassOn=gv;grasT=nowMs;const weit=Q.lvl==='niedrig'?62:Q.lvl==='mittel'?84:135,nah=m=>{if(!m.boundingSphere&&m.geometry.boundingSphere===null)m.geometry.computeBoundingSphere();const b=m.boundingSphere||m.geometry.boundingSphere;return _V.copy(b.center).distanceTo(W.camera.position)-b.radius<weit},D=A[W.area];
   for(const m of D.tufts||[])m.visible=gv&&m.count>0&&nah(m);for(const q in D.flowS||{})for(const m of D.flowS[q])m.visible=gv&&q===ENV.season&&nah(m)}
  for(const m of A[W.area].fluegel||[])m.rotation.z-=dt*.45*(ENV.windT||1);stepPuffs();updAnchors()}
 const PS={calls:0,tris:0,shCalls:0,shTris:0,shAt:0};
 function render(){const r=W.renderer;r.info.reset();const sh=W.shDirty&&r.shadowMap.enabled;if(sh)r.shadowMap.needsUpdate=true;W.shDirty=false;PS.c0=-1;
  if(POST.comp&&QS[Q.lvl].post)POST.comp.render();else r.render(W.scene,W.camera);const i=r.info.render;
  if(PS.c0>=0){PS.shCalls=PS.c1-PS.c0;PS.shTris=PS.t1-PS.t0;PS.shAt=performance.now();PS.calls=i.calls-PS.shCalls;PS.tris=i.triangles-PS.shTris}else{PS.calls=i.calls;PS.tris=i.triangles}perf(performance.now())}
 function showArea(a,x,z){if(!A[a])return;W.area=a;for(const k of AREAS)A[k].grp.visible=k===a;const c=LAYOUT.areas[a].cam;
  CAM.tx=CAM.cx=x??c[0];CAM.tz=CAM.cz=z??c[1];CAM.vx=CAM.vz=0;clampT();CAM.cx=CAM.tx;CAM.cz=CAM.tz;CAM.cd=CAM.td;
  if(HL.id&&objById(HL.id))highlight(HL.id);if(GH.g)setGhost(GH.g);if(EDIT.mesh)EDIT.mesh.visible=EDIT.on&&a==='hof';placeCam();placePointLights();fitShadow(true)}
 function focus(x,z){CAM.tx=x;CAM.tz=z;CAM.vx=CAM.vz=0;clampT()}
 function init(cv){const r=W.renderer=new THREE.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});
  r.outputColorSpace=THREE.SRGBColorSpace;r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=1.02;
  r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFSoftShadowMap;r.shadowMap.autoUpdate=false;r.info.autoReset=false;
  {const sm=r.shadowMap,orig=sm.render.bind(sm);sm.render=(l,sc,cam)=>{const run=sm.enabled&&(sm.autoUpdate||sm.needsUpdate);if(run){PS.c0=r.info.render.calls;PS.t0=r.info.render.triangles}orig(l,sc,cam);if(run){PS.c1=r.info.render.calls;PS.t1=r.info.render.triangles}}}
  const sc=W.scene=new THREE.Scene();sc.background=new THREE.Color(0xcfe0e6);sc.fog=new THREE.Fog(0xcfe0e6,80,200);W.camera=new THREE.PerspectiveCamera(FOV,1,1,1100);
  try{const p=localStorage.getItem('hof2-grafik');if(p&&(QS[p]||p==='auto')){Q.pick=p;if(p!=='auto')Q.lvl=p}}catch(e){}
  r.localClippingEnabled=true;const t0=performance.now();makeMaterials();buildWorld();setupLights();buildDyn();buildBlocked();buildBuildable();syncObjects(true);buildInvest();
  W.ring=new THREE.Mesh(new THREE.PlaneGeometry(2,2).rotateX(-Math.PI/2),W.mats.ring);W.ring.visible=false;W.ring.renderOrder=8;W.ring.frustumCulled=false;sc.add(W.ring);
  const t=CORE.time();applyTime(t,0);lastSun.copy(sunDir);applyQuality();if(Q.pick==='auto')try{Q.basis=stufeJetzt();const i=parseInt(localStorage.getItem(LKEY),10);if(i>=0&&i<LEITER.length&&i>stufeJetzt())stufeAuf(i)}catch(e){}const s=LAYOUT.areas.hof.cam,port=innerWidth<innerHeight;
  // Startbild: auf dem Handy hochkant den Kotten ganz zeigen (unter dem HUD), sonst der Kamerapunkt aus LAYOUT
  showArea('hof',port?-4.2:s[0],port?-6.5:s[1]);
  checkDyn(true);setupControls(cv);addEventListener('resize',resize);CORE.on('obj',()=>{dynDirty=true;objDirty=true});CORE.on('town',()=>checkInvest());CORE.on('project',()=>{objDirty=true});CORE.on('objs',()=>{objDirty=true;dynDirty=true;syncObjects(false)});
  W.ready=true;W.initMs=Math.round(performance.now()-t0)}
 // stats(): calls/tris = Bild-Durchlauf (das, was man sieht); shadowCalls/shadowTris = letzter Schattenkarten-Durchlauf (nur bei Bedarf, nicht jedes Bild)
 function stats(){return{fps:Math.round(Q.fps),calls:PS.calls,tris:PS.tris,shadowCalls:PS.shCalls,shadowTris:PS.shTris,lvl:Q.lvl,pick:Q.pick,pr:Q.pr,
  shadow:W.renderer&&W.renderer.shadowMap.enabled?shadowSize():0}}
 function dispose(){W.scene.traverse(o=>{if(o.geometry)o.geometry.dispose()});for(const k in W.mats){const m=W.mats[k];if(m&&m.dispose)m.dispose()}for(const a of AREAS)A[a].mask&&A[a].mask.dispose();setPost(false);W.renderer.dispose()}
 // Kamerawinkel setzen (Grad) – ohne Angaben zurück auf Standard
 function camAngle(yaw,el){ANG.tyaw=cl((yaw||0)*Math.PI/180,-YAWMAX,YAWMAX);ANG.tel=el==null?EL0:cl(el*Math.PI/180,ELMIN,ELMAX);CORE.emit('input')}
 function camFree(on){if(on===undefined)return ANG.free;ANG.free=!!on;try{localStorage.setItem('hof2-kamfrei',on?'1':'0')}catch(e){}if(!on)camAngle();return ANG.free}
 return Object.assign(W,{camFree,camAngle,camAngles:()=>({yaw:ANG.yaw*180/Math.PI,el:ANG.el*180/Math.PI}),atmo:()=>({wind:ENV.wind||1,night:ENV.night||0,gold:ENV.gold||0,sunK:ENV.sunK,wx:ENV.wx,lvl:Q.lvl,sun:[sunDir.x,sunDir.y,sunDir.z]}),init,update,render,isBlocked,groundY,bounds:a=>LAYOUT.areas[a].bounds,showArea,focus,project,anchor:id=>ANCH[id]||null,highlight,addPickable,setInset,buildable,setGhost,hideObject,setEdit,ghost:()=>GH.g?{x:GH.x,z:GH.z,drag:!!GH.drag}:null,
  cloudShade,kram(){const L=[];for(const id in REC){const R=REC[id];if(R.fx&&R.fx.kram&&!R.hidden)for(const k of R.fx.kram)L.push({...k,area:R.area})}return L},setQuality,stats,penInfo:id=>{const R=REC[id];return R&&R.fx&&R.fx.pen||null},dispose,
  kit:{Bd,C,TI,PAL,palUV},_dbg:{GU,angOf,treeOf:o=>obstVar(o.type,hashId(o.id)%3),A,CAM,Q,ENV,LT,RA,DYN,HITS,POST,PS,REC,GEO,NB,GH,checkDyn,syncObjects}})})();
