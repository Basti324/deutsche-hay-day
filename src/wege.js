/* ===== WEGE SELBST LEGEN (Testhof und Probe, seit 27.12.2026) =====
   Wege liegen als Felder von 1 × 1 m auf dem Hof. Zwei Arten zu legen (Bastian, 26.12.2026: „darum Bau Version A und B ein“):
   A Malen: mit dem Finger über den Boden ziehen (Breite 1 bis 3). B Stück: Gerade, Kurve, Abzweig, Kreuzung, Platz oder Einzelstück hinschieben, drehen, hinlegen.
   Bezahlt wird erst mit „Fertig“. Drüberlegen tauscht das Material. Aufnehmen bringt die Hälfte zurück, wie bei der Deko, die alten Hofwege bringen nichts. Liegt der eigene Belag auf einem alten Hofweg, kommt der darunter wieder zum Vorschein.
   Stand: S.wege = {"x,z":Art}, 0 = alter Hofweg aufgenommen. Art 1 (Sand) wird in die Bodenmaske gemalt und sieht aus wie die alten Hofwege, 2 bis 7 sind eigene Netze (netz()).
   Vor Kotten, Scheune, Hundehütte und Brunnen bleibt immer ein Weg liegen, dort lässt sich nur das Material tauschen (fest()).
   Gebäude dürfen auf einem Weg stehen (Bastian, 28.12.2026: Vorschlag A). Der Weg hört am Haus auf und ist wieder da, sobald man das Gebäude woanders hinstellt (ZU). */
const WEGE=(()=>{
 const ART=[null,{k:'sand',name:'Sandweg',text:'Wie deine alten Hofwege.',preis:1,lv:1},{k:'mulch',name:'Rindenmulch',text:'Weich, mit Rundhölzern am Rand.',preis:2,lv:3},{k:'platten',name:'Trittplatten',text:'Dazwischen wächst Gras.',preis:3,lv:5},{k:'kies',name:'Kiesweg',text:'Knirscht so schön, mit Steinkante.',preis:4,lv:7},{k:'holz',name:'Holzbohlen',text:'Schön am Wasser.',preis:5,lv:9},{k:'klinker',name:'Klinkerweg',text:'Fischgrät, wie im Münsterland.',preis:6,lv:12},{k:'feld',name:'Feldsteine',text:'Runde Findlinge vom Acker.',preis:8,lv:16}];
 const N=168,H=84,key=(x,z)=>x+','+z,ganz=k=>k.split(',').map(Number),bild=k=>'models/wege/'+ART[k].k+'.jpg';
 let S=null,AN=false,adm=false,F={},C={},AS=new Set();   // AS = fester Belag, der von selbst bis ans Haus läuft: auch dort wächst kein Gras durch   // C = was liegt (Spielstand), F = Zugriff aufs Spiel
 const alt=(()=>{const m=new Map();return(x,z)=>{const k=key(x,z);let v=m.get(k);if(v==null){v=0;const px=x+.5,pz=z+.5;for(const p of LAYOUT.paths)if(p.area==='hof')for(let i=1;i<p.pts.length&&!v;i++){const[ax,az]=p.pts[i-1],[bx,bz]=p.pts[i],dx=bx-ax,dz=bz-az,l=dx*dx+dz*dz,t=l?Math.max(0,Math.min(1,((px-ax)*dx+(pz-az)*dz)/l)):0;if(Math.hypot(px-ax-dx*t,pz-az-dz*t)<p.w/2+.15)v=1}m.set(k,v)}return v}})();
 /* Vor jedem Haus bleibt vor der Tür ein Weg liegen: Dort lässt sich nur das Material tauschen. Früher galt das nur vor dem Kotten, und das goldene Viereck dort war unverständlich (Bastian, 28.12.2026: „muss es größer sein und Scheune, Hundehütte und Brunnen einschließen“). FT = alle festen Felder, neu berechnet, sobald das Legen beginnt */
 const TUER={haus:1,lager:1,hundehuette:1,brunnen:1};let FT=new Set(),ZU=new Set();
 /* ZU = Felder unter Bäumen, Sträuchern, Feldern und Gehegen: Dort sieht man den Weg nicht. Unter richtigen Häusern (WAND) ist er auch weg, läuft aber noch bis unter die Wand (Bastian, 28.12.2026: „der Weg unter dem Gebäude sollte weg da es sonst zu Bugs kommen kann“), ZW = diese Felder. Deko steht auf dem Weg */
 let ZW=new Set();
 /* Wo die Wände wirklich stehen (Mitte = 0, je Stufe gemessen): links, rechts, hinten, vorn. Das Raster eines Hauses ist größer als das Haus, davor stehen Tische, Körbe und Fässer. Ein Weg läuft auch zwischen ihnen hindurch bis an die Wand
    (Bastian, 31.12.2026: „Du solltest auch nochmal über die genauen Raster der Gebäude schauen“) */
 const KERN={haus:[[-3.4,3.4,-1.8,4.2],[-4.2,4.2,-2.8,4.4],[-5.2,5.2,-4.2,4.4]],lager:[[-3,3,-1,4.2],[-3,3,-1,4.2],[-3.6,3.6,-2,4.4],[-4.2,4.2,-2.8,4.4],[-4.6,5,-4.2,4.4]],ofen:[[-2,2,-1.8,1.8]],futtermuehle:[[-1.2,1.4,-2.3,.2]],hundehuette:[[-1,1,-1.2,1]],wassermuehle:[[-2.8,2.6,-2.8,2.6]],
  hofkueche:[[-3.2,.4,-2.8,1.6],[-3.2,2.2,-2.8,1.6]],molkerei:[[-1.6,1.6,-2.2,1.2],[-2,2,-2.8,1.6]],korbhaus:[[-2.8,.4,-2,1.2],[-3.4,.6,-2.4,1.6],[-4,4.2,-2,0]],kelterei:[[-2.7,-.1,-2,1],[-3.3,2,-2.3,-.5],[-3.3,3,-2.4,.2]],fischerhuette:[[-2.6,.5,-2.1,.7]]};
 const PFLASTER={futtermuehle:[-2,2,.2,2.2]};   // eigenes Pflaster vor dem Haus: da läuft kein Weg darüber
 const kern=(o,T=KERN)=>{if(T===PFLASTER&&T[o.type]&&o.rot)return null;const L=T===PFLASTER?T[o.type]&&[T[o.type]]:T[o.type];if(!L)return null;const s=S&&S.obj&&S.obj[o.id],k=L[Math.min(L.length,Math.max(1,s&&s.stars||1))-1],r=((Math.round((o.rot||0)/1.5708)%4)+4)%4;let[a,b,c,d]=k;for(let i=0;i<r;i++)[a,b,c,d]=[c,d,-b,-a];return[o.x+a,o.x+b,o.z+c,o.z+d]};
 function zuNeu(){const Z=new Set();ZW=new Set();if(AN)for(const o of GAME.objects())if(o.area==='hof'&&KERN[o.type]&&typeof o.x==='number'){/* nur unter dem Haus selbst */const[x0,x1,z0,z1]=kern(o);for(let x=f(x0);x<x1;x++)for(let z=f(z0);z<z1;z++)if(x+.5>x0+.2&&x+.5<x1-.2&&z+.5>z0+.2&&z+.5<z1-.2&&(alt(x,z)||(C[key(x,z)]||0)>0)){Z.add(key(x,z));ZW.add(key(x,z))}}else if(o.area==='hof'&&(o.movable||WAND[o.type])&&String(o.key||'').slice(0,2)!=='d_'&&typeof o.x==='number'){const hs=WAND[o.type],i=hs?-.75:.1,a=(o.w||1)/2+i,b=(o.d||1)/2+i;for(let x=Math.floor(o.x-a);x<o.x+a;x++)for(let z=Math.floor(o.z-b);z<o.z+b;z++)if(Math.abs(x+.5-o.x)<a&&Math.abs(z+.5-o.z)<b&&(alt(x,z)||(C[key(x,z)]||0)>0)){Z.add(key(x,z));if(hs)ZW.add(key(x,z))}}
  const L=[...Z].filter(k=>!ZU.has(k)).concat([...ZU].filter(k=>!Z.has(k)));ZU=Z;return L}
 function festNeu(){FT=new Set();if(!AN)return;const O=GAME.objects().filter(o=>o.area==='hof'&&TUER[o.id]&&typeof o.x==='number'),B=WORLD.bauOrt&&WORLD.bauOrt('brunnen');if(B&&!O.some(o=>o.id==='brunnen'))O.push({id:'brunnen',x:B.x,z:B.z,w:B.w,d:B.d});
  for(const o of O){const st=o.stand||[o.x,o.z+(o.d||1)/2+1],w=o.id==='haus'||o.id==='lager'?4:o.id==='brunnen'?0:2;if(!w){/* rund um den Brunnen */for(let x=Math.floor(o.x-2.5);x<=o.x+2;x++)for(let z=Math.floor(o.z-2.5);z<=o.z+2;z++)if(alt(x,z)||(C[key(x,z)]||0)>0)FT.add(key(x,z));continue}
   const x0=Math.round(st[0]-w/2),z0=Math.floor(o.z+(o.d||1)/2-.2),L=(x,z)=>alt(x,z)||(C[key(x,z)]||0)>0;/* drei Reihen ab da, wo der Weg vor der Tür wirklich beginnt */let n=0;for(let z=z0;z<z0+7&&n<3;z++){let da=0;for(let x=x0;x<x0+w;x++)if(L(x,z)){FT.add(key(x,z));da=1}n+=da}}}
 const fest=(x,z)=>FT.has(key(x,z));
 const roh=(x,z)=>{const k=key(x,z);if(ZU.has(k))return alt(x,z)?0:undefined;if(M.on&&M.plan.get(k)>0)return M.plan.get(k);return C[k]};/* was weg soll, bleibt bis „Fertig“ liegen und ist rot */
 const da=(x,z)=>{const v=roh(x,z);return v==null?alt(x,z):v};
 // Fragen aus der Welt (Meter statt Felder)
 const f=Math.floor,hart=(x,z)=>AN&&((roh(f(x),f(z))||0)>1||AS.has(key(f(x),f(z)))),liegt=(x,z)=>AN&&(C[key(f(x),f(z))]||0)>0&&!ZU.has(key(f(x),f(z))),auf=(x,z)=>AN&&(C[key(f(x),f(z))]===0||ZU.has(key(f(x),f(z)))),festBei=(x,z)=>AN&&fest(f(x),f(z)),weg=(x,z)=>AN?(C[key(f(x),f(z))]??alt(f(x),f(z)))>0:!!alt(f(x),f(z));

 /* ---------- ANSCHLUSS (Bastian, 27.12.2026: „Übergang zu Hundehütte und Kotten unschön“) ----------
    Liegt ein Weg direkt vor einem Haus, läuft er von selbst bis unter die Hauswand weiter, statt vorher mit einem Grasstreifen aufzuhören. Kostet nichts und steht nicht im Stand */
 const WAND={lager:1.9,haus:1.9,scheune:.9,stand:.5,ofen:.6,futtermuehle:.6,hundehuette:.7,brunnen:1.3,wassermuehle:.6,hofkueche:.7,molkerei:.7,korbhaus:.7,kelterei:.7,brett:.5,fischerhuette:.6};   // Zahl: so weit vor der Wand (Stufe, Bank, Eimer) wird mit aufgefüllt, wo man selbst nichts legen kann
 function anschluss(art){const H=[],R=new Map();for(const o of GAME.objects())if(o.area==='hof'&&WAND[o.type]&&typeof o.x==='number')H.push([o.x,o.z,(o.w||1)/2+.36,(o.d||1)/2+.36,WAND[o.type]-.36]);if(!H.length)return R;
  const L=new Map();for(const k of Object.keys(C)){const v=roh(...ganz(k));if(v>0)L.set(k,v)}if(M.on)for(const[k,v]of M.plan)if(v>0)L.set(k,v);
  for(const[k,v]of L){const[x,z]=ganz(k);for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){if(!a&&!b)continue;const q=key(x+a,z+b),e=!!(a&&b);if(L.has(q)||e&&R.has(q))continue;const px=x+a+.5,pz=z+b+.5;if(H.some(h=>{const ab=(X,Z)=>Math.max(Math.abs(X-h[0])-h[2],Math.abs(Z-h[1])-h[3]),m=ab(px,pz);/* nur auf das Haus zu oder unter der Wand, sonst wurde der Weg am Haus breiter */return(m<0||m<h[4]&&grund(x+a,z+b))&&(m<-.86||!e&&m<ab(x+.5,z+.5)-.3)}))R.set(q,v)}}
  // Durch den Platz vor dem Haus bis an die Wand: gerade weiter, an der Hausecke bis auf Höhe der Wand
  for(const o of GAME.objects()){const K=o.area==='hof'&&typeof o.x==='number'&&kern(o);if(!K)continue;const[x0,x1,z0,z1]=K,a=(o.w||1)/2+.36,b=(o.d||1)/2+.36,m=(WAND[o.type]||.6)+1,nah=[],Y=kern(o,PFLASTER);for(let x=f(o.x-a-m);x<o.x+a+m;x++)for(let z=f(o.z-b-m);z<o.z+b+m;z++){const v=L.get(key(x,z))||R.get(key(x,z));if(v>0)nah.push([x,z,v])}
   for(const[x,z,v]of nah){const px=x+.5,pz=z+.5;for(const[dx,dz]of[[0,pz>z1?-1:pz<z0?1:0],[px>x1?-1:px<x0?1:0,0]]){if(!dx&&!dz||(dz?Math.abs(px-o.x)>a:Math.abs(pz-o.z)>b))continue;for(let i=1;i<9;i++){const u=x+dx*i,w=z+dz*i,q=key(u,w),X=u+.5,Z=w+.5;if(L.has(q)||WORLD.nass(X,Z)||!grund(u,w)||Y&&X>Y[0]&&X<Y[1]&&Z>Y[2]&&Z<Y[3])break;if(!R.has(q))R.set(q,v);if(dz<0?Z<=z1:dz>0?Z>=z0:dx<0?X<=x1:X>=x0)break}}}}
  // Rest neben einem Pfosten oder einer Hausecke: Liegt an drei Seiten schon ein Weg, wird das eine Feld mit gefüllt. Sonst blieb unter dem Schwarzen Brett eine kleine Grasinsel (Jarvis, 28.12.2026)
  const um=q=>L.get(q)||R.get(q);for(let n=0;n<2;n++)for(const[k]of[...L,...R]){const[x,z]=ganz(k);for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const u=x+a,w=z+b,q=key(u,w);if(um(q)||!H.some(h=>Math.max(Math.abs(u+.5-h[0])-h[2],Math.abs(w+.5-h[1])-h[3])<h[4]+.6))continue;const N4=[um(key(u+1,w)),um(key(u-1,w)),um(key(u,w+1)),um(key(u,w-1))].filter(Boolean);if(N4.length>3||N4.length>2&&grund(u,w))R.set(q,N4[0])}}
  return R}

 /* ---------- BODENMASKE: Sand dazu, Aufgenommenes weg ---------- */
 // Stößt fester Belag an einen Sandweg, bleibt der Sand darunter liegen: kein Grasstreifen dazwischen. Nur Trittplatten (3) haben überall Gras zwischen den Steinen, auch am Rand zum Sand
 const sandNeben=(x,z)=>{for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)if((a||b)&&da(x+a,z+b)===1)return true;return false};
 function male(g,X,Z,s){if(!AN)return;const L=new Set([...Object.keys(C),...ZU]);if(M.on)for(const k of M.plan.keys())L.add(k);if(!L.size)return;const S1=[],W1=[],U1=[];for(const k of L){const[x,z]=ganz(k),v=roh(x,z);if(v===1)S1.push([x,z]);else if(v===0&&alt(x,z)||v>1&&alt(x,z)&&(v===3||!sandNeben(x,z)))W1.push([x,z,v===3&&sandNeben(x,z)||ZW.has(k)]);if(v>1&&v!==3&&v!==7&&sandNeben(x,z))U1.push([x,z])}for(const[k,v]of anschluss())if(v===1)S1.push(ganz(k));
  // Der alte Hofweg ist etwas breiter als seine Felder: Neben festem Belag bliebe sonst ein Grasstreifen mit Sandflecken dahinter liegen (Bastian, 28.12.2026). Direkt neben offenem Sand bleibt alles, wie es ist
  const R1=new Map();for(const[x,z,eng]of W1)if(!eng)for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)if((a||b)&&!da(x+a,z+b)&&![[1,0],[-1,0],[0,1],[0,-1]].some(q=>da(x+a+q[0],z+b+q[1])===1))R1.set(key(x+a,z+b),[x+a,z+b]);W1.push(...R1.values());
  const feld=(x,z,e)=>{const r=(.18+e)*s;g.beginPath();g.roundRect?g.roundRect(X(x+.1-e),Z(z+.1-e),(.8+2*e)*s,(.8+2*e)*s,r):g.rect(X(x+.1-e),Z(z+.1-e),(.8+2*e)*s,(.8+2*e)*s);g.fill()};
  g.globalCompositeOperation='source-over';for(const[x,z,eng]of W1)for(let i=0;i<4;i++){g.fillStyle='rgba(0,0,0,'+(i===3?1:.45)+')';feld(x,z,eng?.17-i*.04:.42-i*.1)}
  // Der alte Hofweg läuft schräg durch die Felder und füllt sie am Rand nur halb. Liegt daneben ein eigener Weg, wird dieses Feld ganz mit Sand gefüllt, sonst bleibt ein Grasstreifen (Bastian, 31.12.2026)
  const N1=new Map(),nb=(x,z)=>{for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const u=x+a,w=z+b;if(roh(u,w)===undefined&&alt(u,w))N1.set(key(u,w),[u,w])}};for(const k of L){const q=ganz(k);if(roh(...q)>0)nb(...q)}for(const k of anschluss().keys())nb(...ganz(k));S1.push(...N1.values());
  g.globalCompositeOperation='lighter';g.fillStyle='rgba(255,0,0,.25)';for(const[x,z]of S1)for(let i=0;i<4;i++)feld(x,z,.34-i*.1);
  // Selbst gelegter Sand läuft unter festen Belag durch, sonst blieb zwischen beiden ein Grasstreifen (Bastian, 28.12.2026: „verschiedene Wegtypen verknüpfen sich nicht miteinander“)
  for(const[x,z]of U1)for(let i=0;i<4;i++)feld(x,z,.04-i*.05)}

 /* ---------- NETZE: je Material eins, Muster entstehen im Shader ---------- */
 let TX=null,TD=null;const NE={};
 const tex=()=>{if(!TX){TD=new Uint8Array(N*N*4);TX=new THREE.DataTexture(TD,N,N,THREE.RGBAFormat);TX.magFilter=TX.minFilter=THREE.NearestFilter;TX.colorSpace=THREE.NoColorSpace}return TX};
 const KOPF=`varying vec3 vWp;uniform sampler2D uW;uniform float uSnowW,uWetW;uniform vec2 uLaub;vec3 gN;
float H1(vec2 p){p=mod(p,317.);return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
vec2 H2(vec2 p){return vec2(H1(p+3.1),H1(p+71.7));}
float NN(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(H1(i),H1(i+vec2(1,0)),f.x),mix(H1(i+vec2(0,1)),H1(i+vec2(1,1)),f.x),f.y);}
float FB(vec2 p){return NN(p)*.5+NN(p*2.1+7.)*.3+NN(p*4.3+3.)*.2;}
vec2 KU(vec2 c){return floor(texelFetch(uW,ivec2(c)+${H},0).rg*255.+.5);}
vec3 gE;float gT,gD;
// Abstand zum Rand (innen negativ) aus den vier nächsten Feldern: Kanten gerade, Ecken Viertelkreise. gE = Richtung nach außen, gT = Lauflänge am Rand, gD = Laufrichtung des Weges. Rückgabe .y: gehört die Stelle zu diesem Material?
vec2 WD(vec2 q){vec2 p=q-.5,i=floor(p),f=fract(p),s=f*f*(3.-2.*f),ds=6.*f*(1.-f);vec2 A=KU(i),B=KU(i+vec2(1,0)),C=KU(i+vec2(0,1)),D=KU(i+vec2(1,1));vec4 w=vec4((1.-s.x)*(1.-s.y),s.x*(1.-s.y),(1.-s.x)*s.y,s.x*s.y),k=vec4(A.x,B.x,C.x,D.x),a=step(1.5,k)*(KK==3.?vec4(1.):step(.5,abs(k-3.))),o=1.-min(vec4(1.),abs(k-KK));
 float Fa=dot(w,a),Fo=dot(w,o);vec2 g=vec2(ds.x*mix(a.y-a.x,a.w-a.z,s.y),ds.y*mix(a.z-a.x,a.w-a.y,s.x));float d=-sin(asin(clamp(2.*Fa-1.,-1.,1.))/3.);gE=vec3(-g/max(length(g),1e-4),length(g));
 float ek=min(abs(g.x),abs(g.y))/max(max(abs(g.x),abs(g.y)),1e-4);gT=ek<.001?(abs(g.x)>abs(g.y)?q.y:q.x):atan(abs(g.y),abs(g.x))*.4775+dot(i,vec2(7.,3.));
 vec2 c=floor(q);gD=KU(c).y;return vec2(d,Fo>0.&&Fo>=Fa-Fo-.0001?1.:0.);}
void kante(float e,vec2 dir,float b,float st){gN.xz+=dir*st*(1.-smoothstep(0.,b,e));}
vec4 VO(vec2 p,float j){vec2 n=floor(p),f=fract(p),mg,mr;float md=8.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),o=.5+(H2(n+g)-.5)*j,r=g+o-f;float d=dot(r,r);if(d<md){md=d;mr=r;mg=g;}}
 md=8.;for(int y=-2;y<=2;y++)for(int x=-2;x<=2;x++){vec2 g=mg+vec2(x,y),o=.5+(H2(n+g)-.5)*j,r=g+o-f;if(dot(mr-r,mr-r)>1e-5)md=min(md,dot(.5*(mr+r),normalize(r-mr)));}return vec4(md,p+mr,H1(n+mg+19.));}
vec3 S(float r,float g,float b){return pow(vec3(r,g,b)/255.,vec3(2.2));}
float AA;
// Halme vom Rand legen sich über die Kante, daneben ein weicher Schatten: so liegt der Belag im Gras und nicht darauf. x = Deckkraft, y = Belag (1) oder Schatten (0)
vec2 rand(float d,float w){float hz=NN(vec2(gT*30.,3.7)),h2=NN(vec2(gT*71.,8.3)),l=w*(.18+.82*hz*hz)*(.55+.75*h2),x=d+l,i=smoothstep(AA,-AA,x);return vec2(mix(.42*(1.-smoothstep(0.,.075,x)),1.,i),i);}
float eck(vec2 p,vec2 h,float r){vec2 k=abs(p)-h+r;return length(max(k,0.))+min(max(k.x,k.y),0.)-r;}
vec3 sandf(vec2 q){return mix(S(196.,170.,128.),S(172.,146.,106.),NN(q*19.))*(.9+.16*step(.8,H1(floor(q*85.))));}
vec4 ziegel(vec2 l,vec2 sz,float id,vec2 ax){vec2 p=l-sz*.5;float e=eck(p,sz*.5-.0075,.02)+(NN(l*12.+id*40.)-.5)*.007;vec2 k=abs(p)-sz*.5,dl=k.x>k.y?vec2(sign(p.x),0.):vec2(0.,sign(p.y));dl=vec2(dl.x*ax.x-dl.y*ax.y,dl.x*ax.y+dl.y*ax.x);kante(-e,dl,.03,.32);gN.xz+=(vec2(id,fract(id*7.3))-.5)*.10;
 vec3 c=id<.34?S(166.,98.,80.):id<.62?S(176.,110.,88.):id<.82?S(152.,88.,74.):id<.94?S(186.,126.,102.):S(134.,84.,76.);c*=.88+.2*NN(l*22.+id*31.)+.06*step(.86,H1(floor(l*90.+id*9.)));c*=1.-.2*(1.-smoothstep(0.,.022,-e));return vec4(c,smoothstep(AA*.7,-AA*.7,e));}
`;
 const MUSTER={
 6:`const float bw=.24;if(d>-bw){float bl=.25,id=floor(gT/bl);vec2 l=vec2(gT-id*bl,d+bw);vec4 z=ziegel(l,vec2(bl,bw),H1(vec2(id,3.)),vec2(1.,0.));gN.xz*=.5;col=mix(fuge,z.rgb*.9,z.a);}
 else{float bs=.235;vec2 r=mat2(.7071,.7071,-.7071,.7071)*q/bs,i=floor(r);float m=mod(i.x-i.y,4.);vec2 o,sz;if(m<1.5){o=vec2(i.x-m,i.y);sz=vec2(2.,1.);}else{o=vec2(i.x,i.y-(m<2.5?1.:0.));sz=vec2(1.,2.);}vec4 z=ziegel((r-o)*bs,sz*bs,H1(o+(m<1.5?0.:41.)),vec2(.7071,-.7071));col=mix(fuge,z.rgb,z.a);}
 col*=.9+.2*n1;`,
 7:`const float sc=.37;vec4 v=VO(q/sc,.7);vec2 wc=WD(v.yz*sc);/* Liegt daneben ein anderer Belag, füllt feiner Kies die Naht statt Gras */float na=step(wc.y,.5);if(wc.x>-.05)discard;vec2 zr=q-v.yz*sc;float e=-log(exp(-15.*max(v.x*sc-.012,-.05))+exp(-15.*(.255-length(zr))))/15.+.02+(NN(q*7.)-.5)*.014;vec2 dl=normalize(zr+1e-4);float id=v.w,a=smoothstep(-AA,AA,e);a*=1.-na;e=mix(e,-.1,na);gN.xz+=dl*(.62*(1.-smoothstep(0.,.13,e))+.12)*a;
 vec3 c=id<.35?S(172.,168.,160.):id<.6?S(190.,182.,166.):id<.76?S(182.,160.,144.):id<.9?S(150.,150.,152.):S(200.,188.,160.);c*=.86+.2*NN(q*17.+id*50.)+.1*step(.88,H1(floor(q*70.)));c=mix(c,S(120.,132.,82.),.35*moos*(1.-smoothstep(.0,.09,e)));
 vec4 k2=VO(q/.075+9.,.9);vec3 bo=mix(sandf(q)*.86,mix(S(160.,150.,134.),S(196.,184.,160.),k2.w),smoothstep(.10,.2,k2.x)*step(.45,k2.w));bo=mix(bo,S(96.,122.,56.)*(.75+.4*NN(q*21.)),moos*.8);bo*=.62+.38*smoothstep(0.,.05,-e);col=mix(bo,c*mix(.82,1.,smoothstep(0.,.05,e)),a);al=max(a,smoothstep(.0,-.2,d+(NN(q*6.)-.5)*.16));`,
 4:`if(d>-.19){float bl=.5,id=floor(gT/bl),h=H1(vec2(id,8.));vec2 p=vec2(gT-(id+.5)*bl,d+.095);float e=eck(p,vec2(bl*.5-.009,.086),.03)+(NN(q*13.)-.5)*.012;kante(-e,abs(p.x)-bl*.5>abs(p.y)-.095?vec2(sign(p.x)*.7,.0):vec2(0.,sign(p.y)*.7),.045,.5);vec3 c=mix(S(164.,160.,152.),S(190.,184.,170.),h)*(.88+.2*NN(q*24.));c*=1.-.2*(1.-smoothstep(0.,.03,-e));col=mix(fuge*.8,c,smoothstep(AA*.7,-AA*.7,e));}
 else{vec4 v=VO(q/.105,.85),v2=VO(q/.055+5.,.9);float e=v.x*.105;vec2 dl=normalize(q-v.yz*.105+1e-4);gN.xz+=dl*.42*(1.-smoothstep(0.,.045,e));float id=v.w;vec3 c=id<.45?S(208.,200.,184.):id<.7?S(190.,182.,168.):id<.88?S(222.,212.,190.):S(172.,164.,154.);vec3 c2=mix(S(176.,164.,146.),S(204.,194.,174.),v2.w)*(.74+.34*smoothstep(0.,.15,v2.x));col=mix(c2,c*(.86+.18*smoothstep(0.,.03,e)),step(.3,H1(vec2(id*91.,4.)))*smoothstep(-.002,.010+AA*.5,e));col*=.92+.14*n1;col*=1.-.14*(1.-smoothstep(0.,.3,-d-.19));}`,
 3:`vec2 ce=floor(q),m0=ce+.5+(H2(ce)-.5)*.14;float id=H1(ce+19.);vec2 zr=q-m0;float an=atan(zr.y,zr.x)+id*6.28,ra=.415+.022*cos(an*3.+id*9.)+.018*cos(an*5.+id*31.)-.016*cos(an*2.);vec2 az=abs(mat2(cos(id*.7-.35),sin(id*.7-.35),-sin(id*.7-.35),cos(id*.7-.35))*zr);float r4=pow(pow(az.x,4.)+pow(az.y*1.05,4.),.25);if(KU(ce).x!=KK)discard;float e=ra-r4+(NN(q*4.)-.5)*.03,hz=NN(vec2(an*9.,id*30.));e-=.05*hz*hz*hz;if(e<-.10)discard;vec2 dl=normalize(zr+1e-4);float a=smoothstep(-AA,AA,e);gN.xz+=dl*.7*(1.-smoothstep(0.,.075,e))*a;
 vec3 c=id<.4?S(196.,188.,170.):id<.7?S(180.,176.,166.):S(206.,190.,162.);float ri=abs(NN(q*vec2(1.6,2.3)+id*30.)-.5);c*=.88+.18*NN(q*15.)+.07*NN(q*44.);c*=1.-.12*(1.-smoothstep(.004,.02+AA,ri))*step(.55,H1(vec2(id*77.,2.)));c=mix(c,S(112.,130.,66.),moos*.5*(1.-smoothstep(.02,.18,e)));c*=mix(.84,1.,smoothstep(0.,.045,e));col=mix(S(40.,56.,24.),c,a);al=mix(smoothstep(-.10,0.,e)*.5,1.,a);`,
 2:`float R=.11,sp=.25,id=floor(gT/sp);vec2 l=vec2(gT-(id+.5)*sp,d+R);float h=H1(vec2(id,5.)),rr=length(l)+(h-.5)*.012;{col=S(96.,74.,56.)*(.82+.4*NN(q*14.));for(int k=0;k<4;k++){float an=float(k)*.83+.3;mat2 M=mat2(cos(an),sin(an),-sin(an),cos(an));vec2 p=M*q*vec2(6.2,15.)+float(k)*13.;vec2 i=floor(p);p.x+=H1(vec2(i.y,float(k)))*1.;i=floor(p);vec2 f=fract(p);float h2=H1(i+float(k)*7.);if(h2>.42){vec2 b=(f-.5)/vec2(6.2,15.);float e=-eck(b,vec2(.5/6.2,.5/15.)*(.8+.2*H1(i+3.)),.016);float a=smoothstep(-AA*.5,.004+AA*.5,e);vec3 c=h2<.6?S(134.,102.,78.):h2<.78?S(116.,88.,68.):h2<.92?S(152.,120.,92.):S(172.,142.,110.);c*=.86+.28*NN(vec2(p.x*2.,p.y*7.));col=mix(col*(1.-.28*smoothstep(-.006,.004,e)),c,a);gN.xz=mix(gN.xz,(vec2(h2,H1(i+5.))-.5)*.42,a);}}col*=.9+.2*n1;col*=1.-.25*(1.-smoothstep(0.,.25,-d-2.*R));}
 if(d>-2.*R-.01){float a=smoothstep(R-.006+AA,R-.006-AA,rr);vec3 c=mix(S(206.,176.,134.),S(186.,154.,114.),h);c*=.9+.12*smoothstep(-.2,.6,sin(rr*150.+h*6.));c=mix(c,S(110.,78.,54.),smoothstep(R*.76,R*.84,rr));vec2 dl=l/max(rr,.001);gN.xz=mix(gN.xz,vec2(0.),a);col=mix(col*(1.-.4*(1.-smoothstep(R,R+.04,rr))),c,a);}`,
 5:`vec2 u=gD>.5?q.yx:q;float bl=.3333,id=floor(u.x/bl),h=H1(vec2(id,2.)),lx=u.x-id*bl,s=u.y+h*2.6,st=floor(s/2.6),h3=H1(vec2(id,st+7.)),ls=s-st*2.6;float quer=gD>.5?abs(gE.x):abs(gE.y),e=min(min(lx,bl-lx)-.007,min(ls,2.6-ls)-.006);h=fract(h+h3);vec3 c=h<.35?S(178.,148.,114.):h<.65?S(164.,134.,102.):h<.85?S(190.,160.,126.):S(152.,126.,100.);
 float mas=NN(vec2(s*1.3+h*20.,lx*38.+3.*NN(vec2(s*2.,h*9.))));c*=.84+.24*mas;float ast=length((vec2(fract(s*.37+h)-.5,lx-bl*.5)-vec2(0.,.04))*vec2(2.7,1.7));c*=1.-.32*(1.-smoothstep(.02,.045,ast))*step(.45,h);c*=1.-.16*(1.-smoothstep(0.,.03,e));
 gN.xz+=(gD>.5?vec2(0.,1.):vec2(1.,0.))*(lx<bl*.5?-1.:1.)*.3*(1.-smoothstep(0.,.03,min(lx,bl-lx)));float na=min(abs(d+.16),min(abs(ls-.1),abs(2.5-ls))),n2=min(abs(lx-bl*.25),abs(lx-bl*.75));if(quer>.7||min(ls,2.6-ls)<.2)c=mix(c,S(88.,78.,70.),1.-smoothstep(.011,.011+AA,length(vec2(na,n2))));col=mix(S(92.,70.,50.),c,smoothstep(-AA*.8,AA*.8,e));`};
 const RAND={6:.10,4:.09,2:.06,5:.04};
 function stoff(a){const G=WORLD._dbg.GU,m=new THREE.MeshLambertMaterial({color:0xffffff,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3});
  m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,{uW:{value:tex()},uSnowW:G.snow,uWetW:G.wet,uLaub:G.wiese});sh.vertexShader='varying vec3 vWp;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvWp=(modelMatrix*vec4(position,1.)).xyz;');
   sh.fragmentShader='#define KK '+a+'.\n'+KOPF+sh.fragmentShader.replace('#include <map_fragment>',`
vec2 q=vWp.xz;AA=clamp(max(fwidth(q.x),fwidth(q.y)),.0015,.09);gN=vec3(0.,1.,0.);vec2 w=WD(q);if(w.y<.5)discard;float d=w.x,al=1.;vec3 col=vec3(1.),gE0=gE;float n1=FB(q*.6),moos=smoothstep(.5,.72,FB(q*.45+9.)+.22*smoothstep(-.6,0.,d));
vec3 fuge=mix(sandf(q),S(100.,122.,60.),moos*.7)*(.80+.2*NN(q*23.));
${MUSTER[a]}
${RAND[a]?`{vec2 ra=rand(d,${RAND[a].toFixed(2)});if(ra.x<.01)discard;al*=ra.x;col=mix(S(34.,50.,20.),col,ra.y);gN=mix(vec3(0.,1.,0.),gN,ra.y);}`:''}
if(uLaub.y>.01)for(int i=0;i<2;i++){vec2 b=(i==0?q:mat2(.8,-.6,.6,.8)*q)*(i==0?2.3:3.1)+float(i)*21.,c=floor(b);float h=H1(c+5.),k=H1(c+31.);if(h>1.-uLaub.y*(.1+.3*smoothstep(-.5,0.,d))){vec2 fr=(fract(b)-.5-(vec2(k,fract(k*17.))-.5)*.7)/(i==0?2.3:3.1);float wi=k*6.28;fr=mat2(cos(wi),-sin(wi),sin(wi),cos(wi))*fr;float e=length(fr*vec2(1.,1.9+2.5*abs(fr.x)/.09));vec3 lc=k<.35?S(222.,140.,60.):k<.7?S(238.,190.,80.):S(188.,100.,70.);col*=1.-.3*(1.-smoothstep(.09,.14,e));col=mix(col,lc*(1.-.3*(1.-smoothstep(.003,.007,abs(fr.y)))),1.-smoothstep(.075,.09,e));}}
col*=1.-uWetW*.2;
if(uSnowW>0.){float hell=dot(col,vec3(.33)),sf=smoothstep(.52,.86,FB(q*.8+4.)*.62+.36*smoothstep(-.3,.0,d)+.16*NN(q*5.))*uSnowW,ko=.5+.5*NN(q*26.);col=mix(col,vec3(.72,.84,1.05),sf*(.45+.4*ko)*al);gN.xz*=1.-sf*.5;}
diffuseColor=vec4(col,al);`).replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nnormal=normalize((viewMatrix*vec4(normalize(gN),0.)).xyz);')};
  m.customProgramCacheKey=()=>'wege'+a;return m}
 function netz(){const L={};if(AN){const K=new Set(Object.keys(C));if(M.on)for(const k of M.plan.keys())K.add(k);if(!K.size&&!TX)return;tex();TD.fill(0);const V=new Map();for(const k of K){const[x,z]=ganz(k),v=roh(x,z);if(v>1)V.set(k,[x,z,v])}AS=new Set();for(const[k,v]of anschluss())if(v>1&&!V.has(k)){V.set(k,[...ganz(k),v]);AS.add(k)}
   const lauf=(x,z,v,dx,dz)=>{let n=0;for(let i=1;i<9;i++){const q=V.get(key(x+dx*i,z+dz*i));if(!q||q[2]!==v)break;n++}return n};
   for(const[x,z,v]of V.values()){const i=((z+H)*N+x+H)*4;TD[i]=v;if(v===5)TD[i+1]=lauf(x,z,v,1,0)+lauf(x,z,v,-1,0)>=lauf(x,z,v,0,1)+lauf(x,z,v,0,-1)?0:1;const s=L[v]||(L[v]=new Set());for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)s.add(key(x+a,z+b))}TX.needsUpdate=true}
  for(let a=2;a<8;a++){const s=L[a];let m=NE[a];if(!s){if(m)m.visible=false;continue}if(!m){m=NE[a]=new THREE.Mesh(new THREE.BufferGeometry(),stoff(a));m.receiveShadow=true;m.renderOrder=-9;m.name='weg-'+a;m.raycast=()=>{};WORLD._dbg.A.hof.grp.add(m)}
   const P=[],I=[],No=[];for(const k of s){const[x,z]=ganz(k),o=P.length/3;P.push(x,.03,z,x+1,.03,z,x,.03,z+1,x+1,.03,z+1);No.push(0,1,0,0,1,0,0,1,0,0,1,0);I.push(o,o+2,o+1,o+1,o+2,o+3)}
   m.geometry.dispose();const g=m.geometry=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(No,3));g.setIndex(I);g.computeBoundingSphere();m.visible=true}}

 /* ---------- LEGEN ---------- */
 const M={on:false,karte:false,plan:new Map(),art:6,breit:2,art0:6,stueck:false,zug:[],akt:null,last:null,G:null};
 const STUECK={gerade:['Gerade',[[0,0],[1,0],[0,1],[1,1],[0,2],[1,2],[0,3],[1,3]]],kurve:['Kurve',[[0,0],[1,0],[0,1],[1,1],[1,2],[2,1],[2,2],[3,1],[3,2]]],abzweig:['Abzweig',[[0,0],[1,0],[0,1],[1,1],[2,1],[0,2],[1,2],[2,2],[3,1],[3,2],[0,3],[1,3]]],kreuzung:['Kreuzung',[[1,0],[2,0],[0,1],[1,1],[2,1],[3,1],[0,2],[1,2],[2,2],[3,2],[1,3],[2,3]]],platz:['Platz',[0,1,2,3].flatMap(x=>[0,1,2,3].map(z=>[x,z]))],einzel:['Einzeln',[[0,0]]]};
 const stk=()=>M.stueck&&!M.weg,preis=k=>ART[k].preis,zurueck=v=>v>0?preis(v)/2:0;
 function rechnung(){let k=0,r=0,neu=0,weg=0;for(const[q,v]of M.plan){const a=C[q];if(a>0)r+=zurueck(a);if(v>0){k+=preis(v);neu++}else weg++}return{taler:k-Math.floor(r),neu,weg}}
 const grund=(x,z)=>{const px=x+.5,pz=z+.5;
  if(Math.abs(px)>58||Math.abs(pz)>47)return'Hier endet dein Hof.';if(Math.abs(pz-LAYOUT.road.z)<LAYOUT.road.w/2+.6)return'Das ist die Straße.';
  for(const o of GAME.objects())if(o.area==='hof'&&o.type!=='weg'&&Math.abs(px-o.x)<(o.w||1)/2+.35&&Math.abs(pz-o.z)<(o.d||1)/2+.35)return'Da steht schon etwas.';
  if(WORLD.nass(px,pz))return'Da ist Wasser.';let n=0;for(const[a,b]of[[0,0],[-.3,-.3],[.3,-.3],[-.3,.3],[.3,.3]])if(WORLD.isBlocked('hof',px+a,pz+b))n++;return n>1&&!alt(x,z)?'Da steht etwas im Weg.':null};
 function setz(x,z,v){const k=key(x,z),vor=M.plan.has(k)?M.plan.get(k):undefined,w=C[k]??(alt(x,z)?-1:null);   // w: was im Spielstand liegt, -1 = alter Hofweg
  if(v===0){if(fest(x,z)&&(alt(x,z)||w>0)){hinweis('Vor der Tür bleibt ein Weg liegen. Du kannst nur das Material tauschen.');return}if(M.akt.some(q=>q[0]===k))return;
   // Schicht für Schicht: erst das eben Gelegte, dann der eigene Belag (darunter kommt der alte Hofweg wieder zum Vorschein, -1), dann der Hofweg selbst
   if(!w||vor>0){if(vor===undefined)return;M.plan.delete(k)}else M.plan.set(k,w>1&&alt(x,z)&&vor!==-1?-1:0)}
  else{const g=grund(x,z);if(g){hinweis(g);return}if(w===v||w===-1&&v===1){if(vor===undefined)return;M.plan.delete(k)}else M.plan.set(k,v)}
  if((M.plan.has(k)?M.plan.get(k):undefined)!==vor)M.akt.push([k,vor])}
 const pinsel=(p,fn)=>{const b=M.breit,o=b===2?Math.round:Math.floor,x0=o(p.x)-(b===2?1:b===3?1:0),z0=o(p.z)-(b===2?1:b===3?1:0);for(let i=0;i<b;i++)for(let j=0;j<b;j++)fn(x0+i,z0+j)};
 function strich(p){const a=M.last||p,l=Math.hypot(p.x-a.x,p.z-a.z),n=Math.max(1,Math.ceil(l/.4));for(let i=M.last?1:n;i<=n;i++)pinsel({x:a.x+(p.x-a.x)*i/n,z:a.z+(p.z-a.z)*i/n},(x,z)=>setz(x,z,M.weg?0:M.art));M.last=p;zeige()}
 function boden(L){let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const k of L){const[x,z]=ganz(k);x0=Math.min(x0,x);x1=Math.max(x1,x+1);z0=Math.min(z0,z);z1=Math.max(z1,z+1)}if(x1>x0)WORLD.wegNeu([(x0+x1)/2,(z0+z1)/2,Math.max(x1-x0,z1-z0)/2+1.2])}
 function fertigStrich(){const L=M.akt;M.akt=null;M.last=null;if(L&&L.length){M.zug.push(L);boden(L.map(q=>q[0]))}netz();zeige()}
 function zurueckStrich(){const L=M.zug.pop();if(!L)return;for(let i=L.length-1;i>=0;i--){const[k,v]=L[i];v===undefined?M.plan.delete(k):M.plan.set(k,v)}boden(L.map(q=>q[0]));netz();zeige()}
 // Vorschau: grün = kommt hin, rot = wird aufgenommen, weiß = Stück am Finger
 let VS=null;function vorschau(){if(!VS){VS=new THREE.Mesh(new THREE.BufferGeometry(),new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-8,polygonOffsetUnits:-8}));VS.renderOrder=4;VS.frustumCulled=false;VS.raycast=()=>{};WORLD._dbg.A.hof.grp.add(VS)}
  VS.visible=M.on;if(!M.on)return;const P=[],K=[],I=[],q=(x,z,c)=>{const o=P.length/3;P.push(x,.06,z,x+1,.06,z,x,.06,z+1,x+1,.06,z+1);for(let i=0;i<4;i++)K.push(...c);I.push(o,o+2,o+1,o+1,o+2,o+3)};
  // eine durchgezogene Kante um alles, was zusammengehört
  const kant=(x0,z0,x1,z1,c)=>{const o=P.length/3;P.push(x0,.065,z0,x1,.065,z0,x0,.065,z1,x1,.065,z1);for(let i=0;i<4;i++)K.push(...c);I.push(o,o+2,o+1,o+1,o+2,o+3)},rahmen=(x,z,da,c)=>{const e=.13;if(!da(key(x-1,z)))kant(x,z,x+e,z+1,c);if(!da(key(x+1,z)))kant(x+1-e,z,x+1,z+1,c);if(!da(key(x,z-1)))kant(x,z,x+1,z+e,c);if(!da(key(x,z+1)))kant(x,z+1-e,x+1,z+1,c)};
  for(const[k,v]of M.plan){const[x,z]=ganz(k);if(v>0){q(x,z,[0,.68,.07,.38]);rahmen(x,z,k2=>(M.plan.get(k2)||0)>0,[0,.32,.03,1])}else{q(x,z,[.85,0,.01,.5]);rahmen(x,z,k2=>M.plan.has(k2)&&!(M.plan.get(k2)>0),[.5,0,0,1])}}
  if(stk()&&M.G&&!M.karte)for(const[x,z]of felder()){const g=grund(x,z);q(x,z,g?[.7,.03,.02,.5]:[.8,.8,.8,.38])}
  VS.geometry.dispose();const g=VS.geometry=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(K,4));g.setIndex(I)}
 // Raster beim Legen: ganz zart über dem Hof. Die festen Stücke vor den Türen sind golden umrandet
 let RS=null,RF=null;function raster(){if(!M.on){if(RS)RS.visible=false;if(RF){RF.geometry.dispose();WORLD._dbg.A.hof.grp.remove(RF);RF=null}return}
  const bau=(fn,off)=>{const P=[],K=[],I=[];fn((x0,z0,x1,z1,c)=>{const o=P.length/3;P.push(x0,.05,z0,x1,.05,z0,x0,.05,z1,x1,.05,z1);for(let i=0;i<4;i++)K.push(...c);I.push(o,o+2,o+1,o+1,o+2,o+3)});const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(K,4));g.setIndex(I);const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-off,polygonOffsetUnits:-off}));m.renderOrder=3;m.frustumCulled=false;m.raycast=()=>{};WORLD._dbg.A.hof.grp.add(m);return m};
  if(!RS)RS=bau(b=>{const w=.016,zart=[.95,.97,.85,.2];for(let x=-58;x<=40;x++)b(x-w,-47,x+w,47,zart);for(let z=-47;z<=47;z++)b(-58,z-w,40,z+w,zart)},7);RS.visible=true;
  RF=bau(b=>{const e=.16,c=[1,.36,0,1],n=[1,.55,.03,.38];for(const k of FT){const[x,z]=ganz(k);b(x,z,x+1,z+1,n);if(!FT.has(key(x-1,z)))b(x-e/2,z-e/2,x+e/2,z+1+e/2,c);if(!FT.has(key(x+1,z)))b(x+1-e/2,z-e/2,x+1+e/2,z+1+e/2,c);if(!FT.has(key(x,z-1)))b(x-e/2,z-e/2,x+1+e/2,z+e/2,c);if(!FT.has(key(x,z+1)))b(x-e/2,z+1-e/2,x+1+e/2,z+1+e/2,c)}},7.5)}
 // Stück am Finger: M.G = {art, x, z, dreh}
 function felder(){const G=M.G,L=STUECK[G.art][1],w=Math.max(...L.map(c=>c[0]))+1,d=Math.max(...L.map(c=>c[1]))+1;let R=L.map(([x,z])=>[x-w/2+.5,z-d/2+.5]);for(let i=0;i<G.dreh;i++)R=R.map(([x,z])=>[-z,x]);const x0=Math.min(...R.map(c=>c[0])),z0=Math.min(...R.map(c=>c[1])),W=G.dreh%2?d:w,D=G.dreh%2?w:d,ox=Math.round(G.x-W/2),oz=Math.round(G.z-D/2);return R.map(([x,z])=>[Math.round(x-x0)+ox,Math.round(z-z0)+oz])}
 function hinlegen(){const L=felder(),n=M.zug.length;M.akt=[];for(const[x,z]of L)setz(x,z,M.art);fertigStrich();if(M.zug.length===n){if(!M.sagt)hinweis('Hier liegt schon '+ART[M.art].name+'.');return}
  // Das nächste Stück liegt schon in Verlängerung bereit
  const l=M.G.art==='einzel'?1:4,r=M.G.dreh%4;if(M.G.art==='gerade'||M.G.art==='einzel'){const s=M.rueck?-1:1;if(r%2)M.G.x-=l*s;else M.G.z-=l*s}zeige()}
 function finger(art,p){if(!M.on)return false;if(M.karte&&art!=='halt')return false;
  if(art==='an'){if(!p)return false;M.sagt=0;if(stk()){const L=felder();if(!L.some(([x,z])=>Math.hypot(x+.5-p.x,z+.5-p.z)<1.1))return false;M.zieh=[M.G.x-p.x,M.G.z-p.z];return true}M.akt=[];M.last=null;strich(p);return true}
  if(art==='zug'){if(!p)return true;if(stk()){if(M.zieh){M.G.x=p.x+M.zieh[0];M.G.z=p.z+M.zieh[1];vorschau()}}else if(M.akt)strich(p);return true}
  if(art==='ab'){if(stk()){M.zieh=null}else if(M.akt)fertigStrich();return true}
  if(art==='halt'){if(stk())M.zieh=null;else if(M.akt){const L=M.akt;M.akt=null;M.last=null;for(let i=L.length-1;i>=0;i--){const[k,v]=L[i];v===undefined?M.plan.delete(k):M.plan.set(k,v)}netz();zeige()}return true}
  if(art==='tipp'){if(stk()&&p){M.G.x=p.x;M.G.z=p.z;zeige()}return true}return true}

 /* ---------- LEISTE ---------- */
 let E=null,ht=0;const ic=n=>'<svg class="ic"><use href="#'+n+'"/></svg>';
 function hinweis(t){M.sagt=1;if(!E)return;const h=E.querySelector('.wg-h');h.textContent=t;h.classList.add('da');clearTimeout(ht);ht=setTimeout(()=>h.classList.remove('da'),2600)}
 const MODI=[['karte','i-verschieben','Karte'],['legen','i-hammer','Legen'],['weg','i-muell','Entfernen']],modus=()=>M.karte?'karte':M.weg?'weg':'legen';
 const symb=k=>{const L=STUECK[k][1],w=Math.max(...L.map(c=>c[0]))+1,d=Math.max(...L.map(c=>c[1]))+1,s=22/Math.max(w,d,3);return`<svg viewBox="0 0 24 24" class="wg-s">${L.map(([x,z])=>`<rect x="${(12-w*s/2+x*s).toFixed(1)}" y="${(12-d*s/2+z*s).toFixed(1)}" width="${(s+.3).toFixed(1)}" height="${(s+.3).toFixed(1)}"/>`).join('')}</svg>`};
 const frei=k=>adm||S&&S.lv>=ART[k].lv;
 function leiste(){if(!E){E=document.createElement('div');E.id='wegleiste';document.body.append(E);E.addEventListener('click',e=>{const b=e.target.closest('[data-w]');if(b)klick(b.dataset.w,b.dataset.v)})}
  const r=rechnung(),t=S.coins,m=modus(),st=stk()&&!M.karte,arm=r.taler>t,mein=m==='karte'?'Karte verschieben':m==='weg'?'Wege entfernen':ART[M.art].name;
  const txt=M.plan.size?stand(r):m==='karte'?'Zieh die Karte, wohin du willst':m==='weg'?'Tipp auf einen Weg. Golden umrandet bleibt liegen':M.stueck?'':'Zieh über den Boden. Golden umrandet liegt schon fest';
  const breite=`<button type="button" class="wg-b" data-w="breit" aria-label="Breite ${M.breit}"><i style="height:${M.breit*5+1}px"></i><small>${M.breit} m</small></button>`;
  E.className=m;E.innerHTML=`<div class="wg-h${E.querySelector('.wg-h.da')?' da':''}">${E.querySelector('.wg-h')?E.querySelector('.wg-h').textContent:''}</div>
<div class="wg-o"><div class="wg-mo" role="group" aria-label="Was willst du tun?">${MODI.map(q=>`<button type="button" data-w="${q[0]}" class="${m===q[0]?'an':''}">${ic(q[1])}${q[2]}</button>`).join('')}</div>
${st?`<div class="wg-st">${Object.keys(STUECK).map(k=>`<button type="button" data-w="form" data-v="${k}" class="${M.G.art===k?'an':''}" aria-label="${STUECK[k][0]}">${symb(k)}</button>`).join('')}<button type="button" class="wg-dr" data-w="dreh" aria-label="Drehen">${ic('i-drehen')}</button><button type="button" class="wg-hin" data-w="hin">${ic('i-haken')}Hinlegen</button></div>`:''}
${st&&!M.plan.size?'':`<div class="wg-i">${st?'':`<b>${mein}</b><small>${txt}</small>`}${M.plan.size?`<span class="wg-t${arm?' arm':''}">${ic('i-taler')}${r.taler<0?'+'+-r.taler:r.taler}</span>`:m==='legen'?`<span class="wg-t">${ic('i-taler')}${ART[M.art].preis} je Stück</span>`:''}</div>`}</div>
<div class="wg-l"><button type="button" class="wg-x" data-w="ab" aria-label="Abbrechen">${ic('i-kreuz')}</button>
${m==='legen'?`<div class="wg-a">${ART.map((a,k)=>k?`<button type="button" data-w="art" data-v="${k}" class="wg-k${M.art===k?' an':''}${frei(k)?'':' zu'}" style="background-image:url(${bild(k)})" aria-label="${a.name}">${frei(k)?'':`<i>Lv ${a.lv}</i>`}</button>`:'').join('')}</div>
<div class="wg-m"><button type="button" data-w="malen" class="${st?'':'an'}">Malen</button><button type="button" data-w="stueck" class="${st?'an':''}">Stück</button></div>${st?'':breite}`:m==='weg'?breite:''}
<button type="button" class="wg-z${M.zug.length?'':' off'}" data-w="zurueck" aria-label="Einen Schritt zurück">${ic('i-zurueck')}</button>
<button type="button" class="btn-g wg-f${arm?' off':''}" data-w="fertig">${ic('i-haken')}Fertig</button></div>`}
 const stand=r=>[r.neu?r.neu+(r.neu===1?' Stück':' Stücke'):'',r.weg?r.weg+(r.weg===1?' kommt weg':' kommen weg'):''].filter(Boolean).join(', ');
 function zeige(){if(!M.akt)leiste();else if(E){const r=rechnung(),s=E.querySelector('.wg-i small');if(s)s.textContent=stand(r)}
  vorschau();if(M.akt)netz()}
 function klick(w,v){if(!M.on)return;if(w==='art'){v=+v;if(!frei(v)){hinweis(ART[v].name+' gibt es ab Level '+ART[v].lv+'.');return}M.art=v;M.weg=false}
  else if(w==='karte')M.karte=true;else if(w==='legen'){M.karte=M.weg=false}else if(w==='weg'){M.weg=true;M.karte=false}else if(w==='malen'){M.stueck=false;M.weg=false}else if(w==='stueck'){M.weg=false;M.stueck=true;stueckDa()}
  else if(w==='form'){M.G.art=v}else if(w==='dreh')M.G.dreh=(M.G.dreh+1)%4;else if(w==='hin'){M.sagt=0;hinlegen();return}
  else if(w==='breit')M.breit=M.breit%3+1;else if(w==='zurueck'){zurueckStrich();return}else if(w==='ab'){ende(false);return}else if(w==='fertig'){ende(true);return}zeige()}
 function stueckDa(){const m=WORLD.mitte();M.G={art:M.G?M.G.art:'gerade',x:Math.round(m.x),z:Math.round(m.z),dreh:M.G?M.G.dreh:0}}
 function beginn(k){if(!AN||M.on)return;if((WORLD.area||'hof')!=='hof'){F.toast('Wege legen geht nur auf dem Hof.');return}M.on=true;M.plan=new Map();M.zug=[];M.akt=null;M.weg=M.karte=false;M.art=k&&frei(k)?k:frei(M.art)?M.art:1;M.G=null;if(M.stueck)stueckDa();festNeu();document.body.classList.add('wegbau');UI.bauen(true);WORLD.malen(finger,120);raster();zeige()}
 function ende(ja){if(!M.on)return;if(M.akt)fertigStrich();const r=rechnung(),L=[...M.plan.keys()];
  if(ja&&r.taler>S.coins){hinweis('Dafür fehlen dir '+(r.taler-S.coins)+' Taler.');return}
  if(ja&&L.length){for(const[k,v]of M.plan){const[x,z]=ganz(k);if(v===-1||v===0&&!alt(x,z)||v===1&&alt(x,z))delete C[k];else C[k]=v}S.coins-=r.taler;F.taler();S.wege=C;F.dirty()}
  M.on=false;M.plan=new Map();M.zug=[];document.body.classList.remove('wegbau');if(E){E.remove();E=null}WORLD.malen(null);UI.bauen(false);vorschau();raster();
  if(L.length){boden(L);netz();WORLD.wegNeu(null);if(ja&&r.neu>=8)lob()}}
 // Wer gerade auf dem Hof ist, freut sich über den neuen Weg (höchstens einmal am Tag, jeder auf seine Art)
 const LOB={heinz:['Dat is wat anderes als durch den Matsch, Junge.','Kerl, da rollt die Schubkarre ja wie von selbst.'],marlies:['Endlich komme ich mit sauberen Schuhen zu dir.'],aenne:['So kriege ich den Kuchen heile über den Hof.'],jupp:['Da stolper ich abends wenigstens nicht mehr.'],alfons:['Sehr ordentlich. Fast wie im Rathaus.']};
 function lob(){const t=CORE.time().dayIndex;if(S.wegLob===t)return;const L=Object.keys(LOB).filter(k=>{const p=typeof CHARS!=='undefined'&&CHARS.npcPos&&CHARS.npcPos(k);return p&&p.area==='hof'});if(!L.length)return;const k=L[f(Math.random()*L.length)],s=LOB[k];setTimeout(()=>{if(F.sagt(k,s[f(Math.random()*s.length)]))S.wegLob=t},1600)}

 // Ein Gebäude ist dazugekommen, umgezogen oder weg: Der Weg darunter verschwindet oder kommt wieder
 let S0=0,KS='';const kernS=()=>Object.keys(C).length?GAME.objects().filter(o=>o.area==='hof'&&KERN[o.type]&&typeof o.x==='number').map(o=>kern(o).join()).join('|'):'';
 function umbau(){if(!AN||M.on||!S)return;const L=zuNeu(),k=kernS();festNeu();if(k!==KS){KS=k;L.push(...Object.keys(C))}if(!L.length)return;boden(L);netz();WORLD.wegNeu(null)}
 function spiel(o){F=o}
 function start(s,admin,an){/* vor = was bis eben lag: „Hof leeren“ im Testhof muss auch das wegräumen */const vor=S?[...Object.keys(C),...ZU]:[];S=s;adm=admin;AN=an;C=S.wege||{};if(M.on)ende(false);ZU=new Set();FT=new Set();zuNeu();festNeu();if(!S0){S0=1;CORE.on('objs',()=>setTimeout(umbau,0));CORE.on('ausbau',()=>setTimeout(umbau,0))}KS=kernS();const L=[...Object.keys(C),...ZU,...vor];if(AN&&L.length){boden(L);netz();WORLD.wegNeu(null)}}
 const waren=()=>ART.map((a,k)=>k?{key:'w_'+a.k,weg:k,bild:bild(k),name:a.name,desc:a.text,price:a.preis,lv:a.lv,locked:!frei(k),why:frei(k)?null:'Ab Level '+a.lv,max:null,owned:0,afford:S.coins>=a.preis,w:1,d:1,h:1,time:0,xp:0}:null).filter(Boolean);
 return{an:()=>AN,start,spiel,waren,beginn,ende,male,hart,liegt,auf,weg,fest:festBei,get laeuft(){return M.on},_dbg:{M,ART,klick,finger,grund,felder,netz,get C(){return C}}}})();
