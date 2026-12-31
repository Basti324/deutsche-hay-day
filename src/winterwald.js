/* ===== WINTERWALD: Tannenzapfen und Tannengrün aus dem Geisterholz (A129, vorerst nur im Testhof) =====
   Bastian: „Tannengrün und Zapfen sollten als Items im Winter aus dem Wald reichen“ und „Würde ich gerne in game sehen“.
   Im Winter machen Pilze und Brombeeren Pause. An den Pilzstellen liegen dann Fichtenzapfen, vor der Brombeerhecke Zweige, die der Schnee abgebrochen hat.
   daten() hängt an die beiden Sammelstellen eine Winterfassung (types.pilze.winter, types.beeren.winter), game.js nimmt sie im Winter von allein (TY) */
const WINTERW=(()=>{
 const PI=Math.PI,TAU=PI*2,GA=2.39996,mix=(a,b,t)=>a+(b-a)*t,cl=(v,a,b)=>v<a?a:v>b?b:v,sst=(a,b,t)=>{t=cl((t-a)/(b-a),0,1);return t*t*(3-2*t)},zf=(i,k=1)=>{const v=Math.sin(i*12.9898+k*78.233)*43758.5453;return v-Math.floor(v)};
 const SYM={
  zapfen:`<g stroke="#4b2a1c" stroke-width="1.700" stroke-linejoin="round" stroke-linecap="round"><path d="M22 7c1-3 4-4 7-4" fill="none" stroke="#5a7a3a" stroke-width="3"/><path d="M21 6c7 2 11 10 9 18-2 8-8 13-13 13S8 31 9 23C10 14 14 6 21 6z" fill="#a8683a"/><path d="M15 12q4 4 8-1 3 5 7 3M11 18q5 5 9-1 4 6 10 3M9.500 24q5 5 9-1 4 6 10.500 3M11 30q5 4 8-1 3 5 7 2" fill="none" stroke="#6b3c1e" stroke-width="2"/><path d="M14 12q3 2 5 0M11 19q3 2 5 0M22 19q3 2 5 0M20 26q3 2 5 0M12 26q3 2 4 0" fill="none" stroke="#dba468" stroke-width="1.600"/></g>`,
  tannengruen:`<g stroke-linecap="round" fill="none"><path d="M6 35C14 28 24 18 34 5" stroke="#4b2a1c" stroke-width="4"/><path d="M6 35C14 28 24 18 34 5" stroke="#8a5a32" stroke-width="2"/><g stroke="#24452c" stroke-width="4.200"><path d="M12 30l-7-5M17 25l-9-7M22 20l-9-8M26.500 14.500l-7-8M31 9l-4-6M13 29l8 5M18 24l11 6M23 19l12 5M27.500 13.500l9 3M31.500 8l6 .5"/></g><g stroke="#4f8a4c" stroke-width="2.300"><path d="M12 30l-7-5M17 25l-9-7M22 20l-9-8M26.500 14.500l-7-8M31 9l-4-6M13 29l8 5M18 24l11 6M23 19l12 5M27.500 13.500l9 3M31.500 8l6 .5"/></g></g>`};
 function daten(D){if(D.items.zapfen)return;
  Object.assign(D.items,{zapfen:{name:'Tannenzapfen',one:'Tannenzapfen',many:'Tannenzapfen',price:[7,11],xp:3,art:'der',src:'Geisterholz'},tannengruen:{name:'Tannengrün',one:'Tannenzweig',many:'Tannenzweige',price:[9,13],xp:3,art:'der',src:'Geisterholz'}});
  Object.assign(D.types.pilze,{winter:{...D.types.pilze,w:1,name:'Zapfenstelle',item:'zapfen',done:'gesammelt',sub:'Pilze gibt es erst im Frühling wieder',ripe:'Unter den Fichten liegen Tannenzapfen im Schnee',grows:'Bald fallen neue Tannenzapfen'}});
  Object.assign(D.types.beeren,{winter:{...D.types.beeren,w:1,name:'Abgebrochene Zweige',item:'tannengruen',verb:'sammeln',done:'gesammelt',anim:'buecken',sub:'Brombeeren gibt es erst im Frühling wieder',ripe:'Der Schnee hat Tannenzweige abgebrochen',grows:'Der nächste Schnee bricht neue Zweige ab'}});
  D.order.splice(D.order.indexOf('brombeeren')+1,0,'tannengruen','zapfen');Object.assign(D.orderQty,{tannengruen:[2,4],zapfen:[2,5]});Object.assign(D.orderMinLv,{tannengruen:3,zapfen:3});
  const W={aenne:{tannengruen:3,zapfen:1},heinz:{zapfen:2,tannengruen:1},marlies:{tannengruen:2,zapfen:2},jupp:{tannengruen:2},alfons:{zapfen:1}};for(const n in W)if(D.orderWants[n])Object.assign(D.orderWants[n],W[n]);
  try{const s=document.getElementById('ui-sprite');if(s&&!document.getElementById('i-zapfen'))s.insertAdjacentHTML('beforeend',Object.keys(SYM).map(k=>`<symbol id="i-${k}" viewBox="0 0 40 40">${SYM[k]}</symbol>`).join(''))}catch(e){}}
 // Ist gerade Winter und gibt es die Winterfassung?
 const an=()=>typeof DATA!=='undefined'&&!!DATA.items.zapfen&&CORE.time().season==='winter',symbol=t=>an()&&DATA.types[t]&&DATA.types[t].winter?DATA.types[t].winter.item:null;

 /* ---------- FORMEN ---------- */
 let K=null;const PL={};
 // Fichtenzapfen, liegt entlang +x: Spindel, darüber Schuppen in Spiralen wie Dachziegel, jede mit heller Spitze
 function zapfen(b,C,l=.3,r=.064){const n=78,H=[.80,.49,.25],D=[.33,.17,.085],R=u=>r*(.42+.62*Math.pow(Math.sin(PI*Math.pow(mix(.1,.97,u),.8)),.75));b.g(new THREE.LatheGeometry([...Array(10)].map((_,i)=>new THREE.Vector2(R(i/9)*.74,(i/9-.5)*l)),10).rotateZ(-PI/2),C.wh,0,0,0,0,0,0,1,1,1,D.map(v=>v*.8));
  const P=[],F=[];for(let i=0;i<n;i++){const u=(i+.5)/n,a=i*GA,q=R(u),x=(u-.5)*l*.97,c=Math.cos(a),s=Math.sin(a),w=r*.52*(.72+.5*Math.sin(PI*u)),L=l*.115,h=.012+.01*zf(i),pt=(dx,q2,t)=>{const y=c*q2-s*t,z=s*q2+c*t;return[x+dx,y,z]},A=pt(-L*.5,q*.72,-w*.62),B=pt(-L*.5,q*.72,w*.62),E=pt(L*.45,q*1.02+h*.5,w*.86),G=pt(L*.45,q*1.02+h*.5,-w*.86),T=pt(L*.95,q*1.04+h,0),t=.84+.3*zf(i,3);
   const f=(p,k)=>{P.push(...p);F.push(mix(D[0],H[0],k)*t,mix(D[1],H[1],k)*t,mix(D[2],H[2],k)*t)};f(A,0);f(B,0);f(E,.55);f(A,0);f(E,.55);f(G,.55);f(G,.55);f(E,.55);f(T,1);/* Unterkante, damit man nie hindurchsieht */f(G,.2);f(T,.5);f(E,.2);f(A,0);f(E,.2);f(B,0);f(A,0);f(G,.2);f(E,.2)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.computeVertexNormals();b.g(g,C.wh,0,0,0,0,0,0,1,1,1,1);const k=b.list[b.list.length-1].attributes.color.array;for(let i=0;i<F.length;i++)k[i]*=F[i];b.cylC(.009,.012,.05,C.wd2,-l*.53,0,0,0,0,PI/2,5,[1,.7,.5])}
 // Fichtenzweig, liegt entlang +x, der dicke Bruch bei −x: Seitentriebe nach beiden Seiten, rundherum dichte kurze Nadeln
 function zweig(b,C,sd=1,l=1.15){const N=[[],[]],V=(x,y,z)=>new THREE.Vector3(x,y,z),biege=u=>.1*Math.sin(PI*u)*(sd%2?1:-1),nadeln=(p0,p1,n,g0)=>{const d=p1.clone().sub(p0).normalize(),s=new THREE.Vector3().crossVectors(d,V(0,1,0)).normalize();for(let i=0;i<n;i++){const u=(i+.5)/n,p=p0.clone().lerp(p1,u);for(const q of[-1,1]){const o=s.clone().multiplyScalar(q).addScaledVector(d,.75).addScaledVector(V(0,1,0),.28*((i%3)-1)+.12).normalize();N[(i+(q>0?1:0))%2].push([p,o,V(0,1,0),g0*(1-.35*u),.021,.8+.4*zf(i,sd+q)+.25*u])}
    if(i%2===0)N[0].push([p,d.clone().addScaledVector(V(0,1,0),.8).normalize(),s,g0*.8,.016,1.05])}N[1].push([p1.clone().addScaledVector(d,-.02),d,V(0,1,0),g0,.02,1.35])};
  K.ast(b,[[-l*.5,.035,0],[-l*.15,.06,biege(.35)],[l*.2,.055,biege(.7)],[l*.5,.03,biege(1)]],.026,.007,C.wd2,[1.15,.82,.62],6);b.cylC(.027,.024,.012,C.wh,-l*.5,.035,0,0,0,PI/2+.2,8,[.98,.76,.44]);
  const m=8;for(let i=0;i<m;i++)for(const q of[-1,1]){const u=.2+.72*i/(m-1),x=-l*.5+l*u,z=biege(u*.95),L=(.42-.3*u)*(.9+.2*zf(i,sd+q)),a=q*(.86-.2*u),p0=V(x,.05,z),p1=V(x+Math.cos(a)*L,.05+.05*Math.sin(i*2+q)+.02,z+Math.sin(a)*L);K.ast(b,[[p0.x,p0.y,p0.z],[(p0.x+p1.x)/2,.075,(p0.z+p1.z)/2],[p1.x,p1.y,p1.z]],.01,.004,C.wd2,[1.2,.86,.6],4);nadeln(p0,p1,Math.round(5+L*26),.1)}
  nadeln(V(-l*.3,.055,biege(.2)),V(l*.5,.03,biege(1)),26,.095);K.blaetter(b,N[0],C.wh,[.075,.24,.095],.5);K.blaetter(b,N[1],C.wh,[.12,.33,.13],.5);
  // ein paar Schneehäubchen liegen noch darauf
  for(let i=0;i<5;i++){const x=-l*.3+l*.155*i;for(let k=0;k<3;k++)b.orb(.05+.02*zf(i*3+k,sd),C.wh,x+(k-1)*.05,.064,biege((x+l*.5)/l)+(zf(i,sd+4)-.5)*.2+(zf(k,i)-.5)*.05,1.25,.2,.9,[1.02,1.03,1.07],8)}}

 /* ---------- SAMMELSTELLEN ---------- */
 // Fester Teil an der Pilzstelle: Auf dem Stumpf hat ein Eichhörnchen gefressen, daneben Nadeln und kleine Zweigspitzen im Schnee
 function stumpfDeko(kit,b,x,z,nr){K=kit;const C=K.C;for(let i=0;i<16;i++){const a=i*GA+nr,q=.05+.17*Math.sqrt(zf(i,nr));b.orb(.016,C.wh,x+.02+Math.cos(a)*q,.312,z-.12+Math.sin(a)*q,1.4,.4,1,i%2?[.78,.46,.22]:[.6,.33,.15],5)}
  b.sub(x+.05,.325,z-.13,nr*1.3,q=>{q.cylC(.012,.019,.2,C.wh,0,.012,0,0,0,PI/2,7,[.62,.36,.18]);for(let i=0;i<7;i++)q.orb(.022,C.wh,-.115+.004*i,.014+.022*Math.sin(i*GA),.022*Math.cos(i*GA),1.2,.6,1,[.7,.4,.19],5)});
  const L=[];for(let i=0;i<34;i++){const a=i*GA,q=.5+.75*Math.sqrt(zf(i,nr+3)),w=zf(i,9)*TAU;L.push([new THREE.Vector3(x+Math.cos(a)*q,.03,z+Math.sin(a)*q),new THREE.Vector3(Math.cos(w),.08,Math.sin(w)).normalize(),new THREE.Vector3(0,1,0),.075,.011,.8+.4*zf(i)])}K.blaetter(b,L,C.wh,[.16,.24,.10],.6)}
 function netze(kit,mk,M){K=kit;const C=K.C;mk('wZapf',b=>zapfen(b,C),32,M.base);for(let i=0;i<3;i++)mk('wZweig'+i,b=>zweig(b,C,i+1,[1.2,1.05,1.3][i]),8,M.base)}
 // Wo sie liegen: Zapfen rund um den Stumpf, Zweige vor der Hecke auf der Seite, an der man steht
 const ZP=6,ZW=5;
 const plaetze=o=>PL[o.id]||(PL[o.id]=o.type==='pilze'?[...Array(ZP)].map((_,i)=>{const nr=+o.id.slice(4)||1,a=i*TAU/ZP+nr+.3*Math.sin(i*5),q=.56+.26*(i%2)+.08*Math.sin(i*3+nr);return[o.x+Math.cos(a)*q*1.1,.062,o.z+Math.sin(a)*q*.95,a*2.3+i,(zf(i,nr)-.5)*.5,.95+.3*zf(i,nr+2)]}):
  [...Array(ZW)].map((_,i)=>{const s=o.stand&&o.stand[0]<o.x?-1:1,p=[[1.3,.02,1.2,.5],[.35,.03,1.5,-.35],[1.75,.03,.35,1.5],[.8,.12,1.35,2.4],[-.65,.03,1.55,2.9]][i];return[o.x+s*p[0],p[1],o.z+p[2],s>0?p[3]:PI-p[3],(zf(i,o.x)-.5)*.12,1.0+.16*zf(i,3)]}));
 /* Zeichnet Zapfen oder Zweige. Neue fallen von oben in den Schnee (T[i] = wann dieser fiel). L = [Auftrag, Zeit] beim Sammeln */
 function zeig(o,v,L,hilf){const{flug,erst,laut,staub,stell,fuell,wach}=hilf,Z=o.type==='pilze',P=plaetze(o),n=P.length,a=v.ready?1:cl(v.amount??0,0,1),jetzt=performance.now(),T=o.wT||(o.wT=[]),art=Z?'zapfen':'tanne';let da=0;if(v.locked)return true;
  P.forEach((p,i)=>{let[x,y,z,ry,rz,s]=p,rx=0,g=1;const k=Z?'wZapf':'wZweig'+i%3;
   if(L){const[A,t]=L,rang=(i*5+2)%n,ts=(.13+.82*rang/n)*A.sek+.1,u=t-ts;T[i]=0;if(u>0){erst(A,i,()=>{laut(Z?'pop':'rupf');staub(x,z,.16,3,'mehl',.16)});const f=flug(x,y+.05,z,u,.52,Z?.55:.45);if(!f){da++;return}x=f[0];y=f[1];z=f[2];g=Z?f[3]:mix(1,.3,sst(.1,.95,u/.52));rz+=u*(Z?2.6:.9);ry+=u*2}else if(u>-.24)rz+=Math.sin(u*62)*(Z?.16:.05)*(1+u/.24)}
   else{if(a<(i+.6)/(n+.6)){T[i]=null;return}if(T[i]===undefined)T[i]=0;if(T[i]===null){T[i]=jetzt+zf(i)*200;wach(900+zf(i)*200)}
    // fällt, hüpft einmal kurz und bleibt liegen
    if(T[i]){const u=(jetzt-T[i])/1000;if(u<0)return;const fa=.42,h=Z?3.4:2.6;if(u<fa){y+=h*(1-(u/fa)**2);rz+=(1-u/fa)*(Z?4:.9);rx=(1-u/fa)*(Z?2:.5)}else if(u<fa+.22){y+=(Z?.12:.05)*Math.sin((u-fa)/.22*PI);if(!o.wS||o.wS<T[i]){o.wS=T[i];staub(x,z,Z?.16:.42,Z?3:7,'mehl',.14)}}else T[i]=0}}
   stell(k,x,y,z,rx,ry,rz,s*g,s*g,s*g)});
  if(L)fuell(art,da/n);return true}
 return{daten,an,symbol,zapfen:(k,...a)=>{K=K||k;zapfen(...a)},zweig:(k,...a)=>{K=K||k;zweig(...a)},stumpfDeko,netze,zeig,SYM}})();
