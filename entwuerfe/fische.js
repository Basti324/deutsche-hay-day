/* ENTWURF, nicht im Spiel: Fischarten und Zeichnungen für Angeln und Fischbuch (25.12.2026).
   ort: bach | teich | wald. von/bis = Uhrzeit (über Mitternacht möglich), jahr = Jahreszeiten (leer = immer), g = Gewicht in Gramm [kleinster, üblich, größter],
   w = wie oft im Vergleich, lv = ab Level, preis/xp wie in src/probe.js. k: fisch, barsch, karpfen, aal und hecht gibt es im Spiel schon. */
const FISCHE=(()=>{
 const L=[
 {k:'fisch',name:'Bachforelle',ort:'bach',lv:3,w:10,preis:[10,15],xp:4,g:[180,350,1900],wann:'Immer. Sie steht gern hinter der Brücke.',alt:1},
 {k:'rotauge',name:'Rotauge',ort:'bach',lv:3,w:9,preis:[8,12],xp:4,g:[60,160,900],wann:'Immer, am liebsten mittags.'},
 {k:'barsch',name:'Barsch',ort:'bach',lv:4,w:7,preis:[16,22],xp:6,g:[90,260,1700],von:9,bis:19,jahr:['fruehling','sommer'],wann:'Frühling und Sommer, 9 bis 19 Uhr.',alt:1},
 {k:'aal',name:'Aal',ort:'bach',lv:8,w:9,preis:[28,38],xp:9,g:[250,600,2600],von:20,bis:5,wann:'Nur nachts, ab 20 Uhr.',alt:1},
 {k:'quappe',name:'Quappe',ort:'bach',lv:9,w:5,preis:[34,46],xp:11,g:[300,700,2400],von:17,bis:8,jahr:['winter'],wann:'Nur im Winter, wenn es dunkel ist.'},
 {k:'hecht',name:'Hecht',ort:'bach',lv:10,w:3,preis:[40,54],xp:14,g:[900,2600,11000],von:5,bis:10,wann:'Früh am Morgen, bis 10 Uhr.',alt:1},
 {k:'rotfeder',name:'Rotfeder',ort:'teich',lv:12,w:10,preis:[12,18],xp:5,g:[80,190,1100],jahr:['fruehling','sommer','herbst'],wann:'Vom Frühling bis zum Herbst.'},
 {k:'karpfen',name:'Karpfen',ort:'bach',lv:6,w:6,preis:[20,28],xp:7,g:[900,2800,14000],von:6,bis:20,jahr:['herbst','winter'],wann:'Herbst und Winter, tagsüber.',alt:1},
 {k:'schleie',name:'Schleie',ort:'teich',lv:13,w:6,preis:[30,42],xp:9,g:[300,800,3200],von:4,bis:10,jahr:['sommer'],wann:'Im Sommer, ganz früh.'},
 {k:'zander',name:'Zander',ort:'teich',lv:15,w:4,preis:[46,62],xp:14,g:[700,1900,8500],von:18,bis:24,wann:'In der Dämmerung, ab 18 Uhr.'},
 {k:'stichling',name:'Stichling',ort:'wald',lv:8,w:10,preis:[6,9],xp:4,g:[2,4,9],wann:'Immer. Der kleinste im ganzen Buch.'},
 {k:'wels',name:'Der alte Wels',ort:'teich',lv:18,w:1,preis:[150,190],xp:45,g:[18000,26000,48000],von:22,bis:4,jahr:['sommer'],wann:'Willi sagt, er hat ihn einmal gesehen. In einer warmen Sommernacht.',legende:1}];
 const O='stroke="#4b2a1c" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"';
 // t = Rücken, m = Seite, b = Bauch, f = Flossen; h = halbe Höhe, l = Länge, dor = Rückenflossen, sch = Schwanz
 const A={
 fisch:{h:7.6,l:42,t:'#8a7a4a',m:'#c9a868',b:'#f4e6c0',f:'#d99a55',dor:[[24,8,7]],fett:1,punkte:['#d8432f','#4a3a24']},
 rotauge:{h:8.6,l:38,t:'#5f7f8c',m:'#b9ced3',b:'#f3f6f2',f:'#e0573b',dor:[[27,9,8]],auge:'#e0452c',gabel:1,schuppen:'#93b0b8'},
 barsch:{h:9.6,l:38,t:'#5f7a34',m:'#a9b84e',b:'#f3eec4',f:'#e8623a',dor:[[21,13,9,1],[35,7,6]],baender:'#3f5426',gabel:1},
 aal:{aal:1,t:'#5b5a34',b:'#e0d59a'},
 quappe:{h:6.6,l:46,t:'#6d5534',m:'#a68452',b:'#efdcae',f:'#8f6f42',dor:[[22,5,4],[29,19,5]],bart:1,rund:1,flecken:'#4d3a22'},
 hecht:{h:6.4,l:50,t:'#4d6b38',m:'#8ba54c',b:'#efeec8',f:'#cf7a3c',dor:[[40,8,8]],schnauze:1,gabel:1,tupfen:'#dfe59a'},
 rotfeder:{h:10.4,l:37,t:'#7d7a3a',m:'#e2c564',b:'#fbf0c4',f:'#d8322a',dor:[[31,8,8]],auge:'#e8912c',gabel:1,schuppen:'#bf9f43'},
 karpfen:{h:11.4,l:41,t:'#80612f',m:'#c8993f',b:'#f6dfa0',f:'#a5662f',dor:[[22,18,7]],bart:2,gabel:1,schuppen:'#96702c'},
 schleie:{h:9.8,l:39,t:'#4a5e2c',m:'#8c9a3c',b:'#e9d98c',f:'#5d6a34',dor:[[27,9,8]],auge:'#e0452c',bart:1,rund:1,glanz:1},
 zander:{h:7,l:47,t:'#5f6f58',m:'#a8b592',b:'#f4f3e0',f:'#c9bd86',dor:[[20,13,8,1],[35,11,6]],baender:'#59694f',gabel:1,auge:'#f0e6a0'},
 stichling:{h:6.4,l:32,t:'#4c7a80',m:'#8fbcb6',b:'#e9704f',f:'#a9cfc6',dor:[[31,6,5]],stachel:3,rund:1},
 wels:{h:9.4,l:50,t:'#3d3f3a',m:'#6d6c5c',b:'#d9cda8',f:'#4d4c44',dor:[[20,4,5]],bart:3,after:1,rund:1,flecken:'#2d2f2a',krone:1}};
 // Schattenriss oder Bild, 64 x 40, Kopf links
 function bild(k,o={}){const a=A[k],sil=o.schatten;let s='';const F=c=>sil?'#7d6a55':c,ST=sil?'':O;
  if(a.aal){const p='M7 21C9 14 17 12 23 16S34 28 41 26 52 14 59 12';s=`<path d="${p}" fill="none" stroke="${sil?'#7d6a55':'#4b2a1c'}" stroke-width="10" stroke-linecap="round"/>`;if(!sil)s+=`<path d="${p}" fill="none" stroke="${a.b}" stroke-width="7" stroke-linecap="round"/><path d="M7 19.6C9 13 17 10.6 23.4 14.6S34.4 26.4 41 24.4 52 12.6 59 10.8" fill="none" stroke="${a.t}" stroke-width="4.4" stroke-linecap="round"/><circle cx="8.6" cy="18.6" r="1.7" fill="#241510"/><circle cx="9.2" cy="18" r=".6" fill="#fff"/><path d="M4.4 22.2c1.6 1 3 1 4.6.2" stroke="#4b2a1c" stroke-width="1.2" fill="none" stroke-linecap="round"/><path d="M15.6 15.4c-1.6 1-2.2 3-1 4.6" stroke="#4b2a1c" stroke-width="1.1" fill="none"/>`;return huelle(s)}
  const x0=32-a.l/2-3,x1=x0+a.l,c=21,h=a.h,nz=a.schnauze?.55:.8,X=u=>x0+a.l*u;
  const leib=`M${x0} ${c+.6}C${X(.06)} ${c-h*nz} ${X(.24)} ${c-h} ${X(.42)} ${c-h}S${X(.86)} ${c-h*.42} ${x1} ${c-h*.24}V${c+h*.26}C${X(.84)} ${c+h*.5} ${X(.62)} ${c+h*.95} ${X(.4)} ${c+h*.95}S${X(.06)} ${c+h*nz*.9} ${x0} ${c+.6}Z`;
  // Schwanz
  const q=h*(a.rund?.72:.98)+1.5;s+=a.rund?`<path d="M${x1-2} ${c-h*.22}C${x1+4} ${c-q} ${x1+9} ${c-q*.8} ${x1+8.6} ${c}S${x1+4} ${c+q} ${x1-2} ${c+h*.24}Z" fill="${F(a.f)}" ${ST}/>`:`<path d="M${x1-2} ${c-h*.22}L${x1+9} ${c-q}Q${x1+4.6} ${c} ${x1+9} ${c+q}L${x1-2} ${c+h*.24}Z" fill="${F(a.f)}" ${ST}/>`;
  // Rückenflossen: Anfang, Länge, Höhe, stachelig
  const oben=x=>{const u=(x-x0)/a.l;return u<.42?c-h*(1-Math.pow((.42-u)/.42,2.2)*.7):c-h*(1-Math.pow((u-.42)/.58,1.5)*.76)};
  for(const[v,w,hh,st]of a.dor){const xa=x0+(v-11)*a.l/40+a.l*.06,xb=xa+w,ya=oben(xa)+1.4,yb=oben(xb)+1.4;let d=`M${xa} ${ya}`;if(st){const n=5;for(let i=0;i<n;i++){const u=(i+.4)/n,z=(i+1)/n;d+=`L${xa+w*u} ${oben(xa+w*u)-hh*(1-u*.45)}L${xa+w*z} ${oben(xa+w*z)-hh*(.52-z*.3)}`}}else d+=`Q${xa+w*.2} ${ya-hh*1.15} ${xa+w*.5} ${Math.min(ya,yb)-hh*.75}T${xb+1.5} ${yb-hh*.35}`;s+=`<path d="${d}L${xb} ${yb}Z" fill="${F(a.f)}" ${ST}/>`}
  if(a.stachel)for(let i=0;i<a.stachel;i++){const x=X(.36+i*.11);s+=`<path d="M${x-1.4} ${oben(x)+1}L${x+1.4} ${oben(x)-5.4}L${x+1.8} ${oben(x)+1}Z" fill="${F(a.f)}" ${ST}/>`}
  if(a.fett)s+=`<path d="M${X(.8)} ${oben(X(.8))+1}q1.6-4 4-3.4q-.4 2.4-1.8 4Z" fill="${F(a.f)}" ${ST}/>`;
  // Bauch- und Afterflosse
  s+=`<path d="M${X(.44)} ${c+h*.8}Q${X(.46)} ${c+h+4.6} ${X(.56)} ${c+h+4.2}Q${X(.56)} ${c+h*.9} ${X(.52)} ${c+h*.74}Z" fill="${F(a.f)}" ${ST}/>`;s+=a.after?`<path d="M${X(.56)} ${c+h*.76}Q${X(.62)} ${c+h+4} ${X(.96)} ${c+h*.7+1}L${X(.96)} ${c+h*.2}Z" fill="${F(a.f)}" ${ST}/>`:`<path d="M${X(.68)} ${c+h*.66}Q${X(.7)} ${c+h+3} ${X(.79)} ${c+h+2.2}Q${X(.79)} ${c+h*.6} ${X(.77)} ${c+h*.5}Z" fill="${F(a.f)}" ${ST}/>`;
  if(a.bart)for(let i=0;i<Math.min(a.bart,2);i++)s+=`<path d="M${x0+2+i*2.4} ${c+2.4+i}q${a.bart>2?'-5 2 -6.5 8':'-1.4 2.6 .6 4.8'}" stroke="${sil?'#7d6a55':a.bart>2?'#3d3f3a':'#4b2a1c'}" stroke-width="${a.bart>2?1.7:1.4}" fill="none" stroke-linecap="round"/>`;if(a.bart>2)s+=`<path d="M${x0+2.4} ${c-1.6}q-3-8.5 3.6-14" stroke="${sil?'#7d6a55':'#3d3f3a'}" stroke-width="1.8" fill="none" stroke-linecap="round"/>`;
  s+=`<path d="${leib}" fill="${F(a.m)}" ${ST}/>`;if(sil)return huelle(s);
  const id='f'+k+(o.id||'');s=`<defs><clipPath id="${id}"><path d="${leib}"/></clipPath></defs>`+s+`<g clip-path="url(#${id})"><path d="M${x0-2} ${c-h-3}H${x1+3}V${c-h*.1}C${X(.8)} ${c-h*.34} ${X(.4)} ${c-h*.5} ${X(.2)} ${c-h*.36}S${x0} ${c-1} ${x0-2} ${c-1}Z" fill="${a.t}"/><path d="M${x0-2} ${c+2.4}C${X(.2)} ${c+h*.36} ${X(.6)} ${c+h*.42} ${x1+2} ${c+h*.1}V${c+h+4}H${x0-2}Z" fill="${a.b}"/>`;
  if(a.schuppen)for(let r=0;r<4;r++)for(let i=0;i<8;i++){const x=X(.34)+i*3.1+(r%2)*1.5,y=c-h*.55+r*h*.36;if(x<X(.93))s+=`<path d="M${x} ${y-1.7}q2 1.7 0 3.4" stroke="${a.schuppen}" stroke-width="1" fill="none" stroke-linecap="round"/>`}
  if(a.baender)for(let i=0;i<5;i++){const x=X(.3+i*.135);s+=`<path d="M${x} ${c-h-1}q2.2 ${h*.8} .4 ${h*1.45}" stroke="${a.baender}" stroke-width="2.6" fill="none" opacity=".75" stroke-linecap="round"/>`}
  const pk=(n,f)=>{for(let i=0;i<n;i++)s+=f(X(.28+((i*.618)%1)*.62),c-h*.62+((i*.37)%1)*h*1.05,i)};
  if(a.punkte)pk(13,(x,y,i)=>`<circle cx="${x}" cy="${y}" r="${i%3?.95:1.25}" fill="${a.punkte[i%3?1:0]}"/>`);if(a.tupfen)pk(17,(x,y)=>`<ellipse cx="${x}" cy="${y}" rx="1.7" ry=".95" fill="${a.tupfen}"/>`);if(a.flecken)pk(12,(x,y,i)=>`<ellipse cx="${x}" cy="${y}" rx="${1.6+i%3*.6}" ry="1.2" fill="${a.flecken}" opacity=".7"/>`);
  if(a.glanz)s+=`<path d="M${X(.3)} ${c-h*.3}C${X(.5)} ${c-h*.5} ${X(.7)} ${c-h*.35} ${X(.9)} ${c-h*.1}" stroke="#d3cf6a" stroke-width="1.6" fill="none" stroke-linecap="round"/>`;
  s+=`<path d="M${X(.3)} ${c-h*.62}C${X(.5)} ${c-h*.8} ${X(.66)} ${c-h*.62} ${X(.8)} ${c-h*.4}" stroke="#fff" stroke-width="1.3" opacity=".45" fill="none" stroke-linecap="round"/></g>`;
  // Kiemen, Brustflosse, Auge, Maul, Umriss
  s+=`<path d="M${X(.25)} ${c-h*.52}q3 ${h*.52} -.4 ${h*1.08}" stroke="#4b2a1c" stroke-width="1.3" fill="none" stroke-linecap="round"/><path d="M${X(.31)} ${c+h*.2}q5.6-.6 7 2.6q-3 2.6-6.6 .4Z" fill="${a.f}" ${O} stroke-width="1.2"/>`;
  const ex=X(a.schnauze?.2:.14),ey=c-h*.18;s+=`<circle cx="${ex}" cy="${ey}" r="2.5" fill="${a.auge||'#f4e8c8'}" stroke="#4b2a1c" stroke-width="1"/><circle cx="${ex-.1}" cy="${ey}" r="1.35" fill="#241510"/><circle cx="${ex+.4}" cy="${ey-.5}" r=".5" fill="#fff"/><path d="M${x0+.4} ${c+1}q${a.schnauze?5.5:3} ${1.2} ${a.schnauze?7:4} .2" stroke="#4b2a1c" stroke-width="1.2" fill="none" stroke-linecap="round"/><path d="${leib}" fill="none" ${O}/>`;
  if(a.krone)s+=`<path d="M${X(.12)} ${c-h*.8}l-1-5.4 3 2.2 2-3.4 2 3.4 3-2.2-1 5.4Z" fill="#f2c33c" ${O} stroke-width="1.2"/>`;
  return huelle(s)}
 const huelle=s=>`<svg viewBox="-1 0 66 40" aria-hidden="true">${s}</svg>`;
 return{L,bild}})();
if(typeof module!=='undefined')module.exports=FISCHE;
