/* ===== ANGELN: Fische, Köder, Fischerhütte, Fischbuch (Testhof und Probe, seit 26.12.2026) =====
   Ablauf: Steg antippen, Köder wählen, auswerfen. Die Pose zuckt, taucht ab: antippen. Dann einholen: gedrückt halten, und loslassen, wenn der Fisch zieht. Zum Schluss wird gewogen.
   Alle zwölf Fische beißen am einen Steg am Bach. Jede Stufe des Stegs macht das Wasser tiefer und die Angel stärker, dann kommen neue Fische dazu.
   Die Fischerhütte (fischerhuette) gehört zum Angelsteg: feste Stelle daneben, wird mit ihm repariert und ausgebaut (gleich(), Stufe je Steg-Stufe in MIT). Steg antippen = angeln, Hütte antippen = Köder und Fischbuch.
   Köder macht man in der Hütte. Sie liegen in der Köderdose, nicht in der Scheune.
   Stand: S.fi={dose:{k_wurm:n}, an:'k_wurm'|'', buch:{fisch:{n,g,m:[Bronze,Silber,Gold,Pracht]}}, pech, rute, brunnen, wurf}. Fang bis zum Verbuchen: P.
   game.js: daten, spiel, actions/check/einsatz/book/card/view/marker, wiegen(). ui.js: spielAn(), karte(), fenster(). world.js: haus(), brunnen(). tun.js: back/rein/dreh/pose/nach/update. */
const FISCHEREI=(()=>{
 const PI=Math.PI,TAU=PI*2,cl=(v,a,b)=>v<a?a:v>b?b:v,mix=(a,b,t)=>a+(b-a)*t,sst=(a,b,t)=>{t=cl((t-a)/(b-a),0,1);return t*t*(3-2*t)},rr=(a,b)=>a+Math.random()*(b-a),berg=(a,b,c,d,t)=>sst(a,b,t)*(1-sst(c,d,t));
 const laut=(n,v)=>{if(typeof LIFE!=='undefined')LIFE.play(n,v)};
 const F=['fruehling','sommer','herbst'],
 /* st = ab dieser Steg-Stufe, w = wie oft im Vergleich, g = Gewicht in Gramm [kleinster, üblich, größter], von/bis Uhrzeit, jahr = Jahreszeiten (leer = immer),
    mag = Köder, die er mag, tipp = was Willi sagt, solange er noch fehlt */
 L=[
 {k:'fisch',name:'Bachforelle',st:1,w:10,preis:[10,15],xp:4,g:[180,350,1900],mag:['k_wurm'],wann:'Das ganze Jahr, den ganzen Tag.',tipp:'Die steht gern hinter der Brücke und guckt gegen die Strömung.'},
 {k:'rotauge',name:'Rotauge',mz:'Rotaugen',art:'das',st:1,w:9,preis:[8,12],xp:4,g:[60,160,900],mag:['k_teig','k_mais'],wann:'Das ganze Jahr, den ganzen Tag.',tipp:'Rote Augen. Wie ich am Sonntagmorgen.'},
 {k:'stichling',name:'Stichling',mz:'Stichlinge',st:1,w:7,preis:[6,9],xp:4,g:[1.8,4,9.5],jahr:['fruehling','sommer'],mag:['k_teig'],wann:'Frühling und Sommer.',tipp:'So klein, den siehste erst mit Brille.'},
 {k:'barsch',name:'Barsch',mz:'Barsche',st:2,w:7,preis:[16,22],xp:6,g:[90,260,1700],von:9,bis:19,jahr:['sommer','herbst','winter'],mag:['k_wurm','k_happen'],wann:'Sommer bis Winter, 9 bis 19 Uhr.',tipp:'Trägt Streifen. Frech wie Oskar und beißt nur bei Tag.'},
 {k:'rotfeder',name:'Rotfeder',mz:'Rotfedern',art:'die',st:2,w:7,preis:[12,18],xp:5,g:[80,190,1100],jahr:F,mag:['k_teig'],wann:'Frühling bis Herbst.',tipp:'Goldene Schuppen und knallrote Flossen. Wenn dat Wasser warm is, is die da.'},
 {k:'schleie',name:'Schleie',mz:'Schleien',art:'die',st:2,w:5,preis:[30,42],xp:9,g:[300,800,3200],von:4,bis:10,jahr:['sommer'],mag:['k_wurm','k_mais'],wann:'Im Sommer, 4 bis 10 Uhr.',tipp:'Die is Frühaufsteher. Ich nich. Darum kenn ich die nur vom Hörensagen.'},
 {k:'karpfen',name:'Karpfen',mz:'Karpfen',st:3,w:6,preis:[20,28],xp:7,g:[900,2600,8800],von:6,bis:20,jahr:['sommer','herbst'],mag:['k_mais','k_teig'],wann:'Sommer und Herbst, 6 bis 20 Uhr.',tipp:'Rund und gemütlich. Der frisst Mais, da kannste nebenbei ’n Bier trinken.'},
 {k:'aal',name:'Aal',mz:'Aale',st:3,w:6,preis:[28,38],xp:9,g:[250,600,2600],von:20,bis:5,jahr:F,mag:['k_wurm','k_happen'],wann:'Frühling bis Herbst, 20 bis 5 Uhr.',tipp:'Kommt erst raus, wenn es dunkel is. Wie meine Stammgäste.'},
 {k:'hecht',name:'Hecht',mz:'Hechte',st:3,w:3,preis:[40,54],xp:14,g:[900,2400,8200],von:5,bis:10,jahr:['herbst','winter'],mag:['k_happen'],wann:'Herbst und Winter, 5 bis 10 Uhr.',tipp:'Dat is der Räuber hier. Mit Teig brauchste dem nich kommen.'},
 {k:'quappe',name:'Quappe',mz:'Quappen',art:'die',st:4,w:5,preis:[34,46],xp:11,g:[300,700,2400],von:17,bis:8,jahr:['winter'],mag:['k_happen','k_wurm'],wann:'Nur im Winter, 17 bis 8 Uhr.',tipp:'Die einzige, die im Winter richtig wach wird. Verrückt, oder?'},
 {k:'zander',name:'Zander',mz:'Zander',st:4,w:3,preis:[46,62],xp:14,g:[700,1900,7400],von:18,bis:24,jahr:['fruehling','herbst'],mag:['k_happen'],wann:'Frühling und Herbst, 18 bis 24 Uhr.',tipp:'Glasaugen. Der sieht dich eher als du den.'},
 {k:'wels',name:'Der alte Wels',one:'Alter Wels',mz:'Alte Welse',st:5,w:1.6,preis:[150,190],xp:45,g:[4500,7500,14000],von:22,bis:4,jahr:['sommer'],mag:['k_happen'],legende:1,wann:'Im Sommer, 22 bis 4 Uhr.',tipp:'Ich hab den einmal gesehen. Glaubt mir keiner. Warme Sommernacht, und der Bach hat aufgehört zu plätschern.'}],
 AR=Object.fromEntries(L.map(f=>[f.k,f])),JZ=[['fruehling','Frühling'],['sommer','Sommer'],['herbst','Herbst'],['winter','Winter']];
 // Angel je Steg-Stufe: Name und wie viele Kilo sie hält
 const RUTE=[['Haselrute',2.5],['Bambusrute',4],['Feste Rute',9.5],['Lange Rute',9.5],['Welsrute',16]];
 /* Köder: aus = was hineinkommt, n = wie viele herauskommen, st = ab Stufe der Fischerhütte */
 const KO=[
  {k:'k_wurm',name:'Regenwürmer',einer:'Regenwurm',aus:{moehre:2},n:4,st:1,tun:'Würmer sammeln',satz:'Zwei Möhren in die Wurmkiste, und die Würmer kommen von allein nach oben.',mag:'Forelle, Barsch, Aal, Schleie, Quappe'},
  {k:'k_teig',name:'Teigkugeln',einer:'Teigkugel',aus:{brot:1},n:5,st:1,tun:'Teigkugeln rollen',satz:'Aus einem Brot, mit etwas Bachwasser geknetet.',mag:'Rotauge, Stichling, Rotfeder, Karpfen'},
  {k:'k_mais',name:'Maiskörner',einer:'Maiskorn',aus:{mais:1},n:5,st:2,tun:'Mais abrubbeln',satz:'Mit Mais angelt man wirklich. Friedfische mögen ihn süß und weich.',mag:'Karpfen, Schleie, Rotauge'},
  {k:'k_happen',name:'Fischhappen',einer:'Fischhappen',aus:{rotauge:1},oder:{stichling:2},n:3,st:2,tun:'Fischhappen schneiden',satz:'Aus einem Rotauge oder zwei Stichlingen. Damit lockt man die Räuber.',mag:'Hecht, Zander, Wels, Aal, Quappe, Barsch'}],KM=Object.fromEntries(KO.map(q=>[q.k,q]));
 const DOSE=[12,20,30],MED=['Bronze','Silber','Gold','Prachtstück'],GEMS=[1,2,5,10],MEHR=[0,.25,.5,1],CH=[.6,.29,.09,.02],
  /* Je öfter man einen Fisch fängt, desto eher ist ein schwerer dabei: je Fang derselben Art ein halber Punkt mehr für Prachtstück (höchstens 10 von 100) und einer mehr für Gold (höchstens 20). Seltene starten höher */
  chMed=(f,n)=>{const s=f.w<=3,p=Math.min(s?.15:.1,CH[3]+(s?.03:0)+.005*n*(s?2:1)),g=Math.min(.2,CH[2]+(s?.04:0)+.01*n);return[1-p-g-CH[1],CH[1],g,p]};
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

 const SYM={
  k_wurm:'<path d="M7 27c4-9 8 5 12-3s6-11 9-6 1 9 6 7" fill="none" stroke="#4b2a1c" stroke-width="8" stroke-linecap="round"/><path d="M7 27c4-9 8 5 12-3s6-11 9-6 1 9 6 7" fill="none" stroke="#d9866f" stroke-width="5" stroke-linecap="round"/><path d="M17.500 24.500l3 1.500M22 17l3 2" stroke="#f3b8a4" stroke-width="3"/>',
  k_teig:'<g fill="#f0d29a" stroke="#4b2a1c" stroke-width="1.8"><circle cx="13" cy="25" r="7.500"/><circle cx="27" cy="26" r="7"/><circle cx="20" cy="14" r="7"/></g><path d="M16 12q2-3 5-2.500M9 23q1-3 4-3.500M24 23.500q1.500-2.500 4-2.500" stroke="#fff6df" stroke-width="1.800" fill="none" stroke-linecap="round"/>',
  k_mais:'<g fill="#f7c431" stroke="#4b2a1c" stroke-width="1.8" stroke-linejoin="round"><path d="M12 31c-6-1-7-7-4-12 1-2 4-2 6 0 4 4 4 12-2 12z"/><path d="M28 32c-6 0-7-7-3-12 2-2 4-2 6 1 3 5 2 11-3 11z"/><path d="M20 20c-6-1-7-7-4-12 2-3 5-3 7 0 3 5 3 12-3 12z"/></g><path d="M17 11q1-2.500 3-2.500M9 22q.5-2 2-2.500M25 23q1-2 2.500-2" stroke="#fff3b0" stroke-width="1.800" fill="none" stroke-linecap="round"/>',
  k_happen:'<path d="M6 24l12-11 8 8-12 11z" fill="#f3b9a2" stroke="#4b2a1c" stroke-width="1.800" stroke-linejoin="round"/><path d="M18 13l5-4 8 8-5 4z" fill="#b9ced3" stroke="#4b2a1c" stroke-width="1.800" stroke-linejoin="round"/><path d="M11 22l5 5M15 18l5 5" stroke="#d98b72" stroke-width="1.800" stroke-linecap="round"/><circle cx="33" cy="30" r="3" fill="#b9ced3" stroke="#4b2a1c" stroke-width="1.500"/>',
  dose:'<path d="M6 15v15q14 7 28 0V15" fill="#4f8fa8" stroke="#4b2a1c" stroke-width="1.800"/><ellipse cx="20" cy="15" rx="14" ry="5" fill="#8a5a3a" stroke="#4b2a1c" stroke-width="1.800"/><path d="M12 15c2-4 4 2 6-1s4-2 5 1 4 0 5-1" stroke="#e3907a" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M6 22q14 7 28 0" stroke="#f3e6c8" stroke-width="2.500" fill="none"/>',
  fischbuch:'<path d="M5 8h13q2 0 2 2v24q0-2-3-2H5zM35 8H22q-2 0-2 2v24q0-2 3-2h12z" fill="#fbf3e3" stroke="#4b2a1c" stroke-width="1.800" stroke-linejoin="round"/><path d="M9 21q5-5 9 0-4 5-9 0zM9 21l-2-2.500v5z" fill="#4f8fa8" stroke="#4b2a1c" stroke-width="1.200" stroke-linejoin="round"/><path d="M24 14h8M24 19h8M24 24h5" stroke="#c9a868" stroke-width="2" stroke-linecap="round"/>',
  fischerhuette:'<path d="M7 18h26v17H7z" fill="#6fa8bf" stroke="#4b2a1c" stroke-width="1.800"/><path d="M12 18v17M17 18v17M28 18v17" stroke="#4f8299" stroke-width="1"/><path d="M3 19L20 5l17 14-3 3L20 11 6 22z" fill="#b5503a" stroke="#4b2a1c" stroke-width="1.800" stroke-linejoin="round"/><path d="M18 24h7v11h-7z" fill="#e8d5ae" stroke="#4b2a1c" stroke-width="1.500"/><path d="M15 15.500q5-3.500 9 0-4 3.500-9 0zM15 15.500l-2-2v4z" fill="#f2c33c" stroke="#4b2a1c" stroke-width="1.200" stroke-linejoin="round"/>',
  fischbrunnen:'<path d="M5 28q15 8 30 0l-2 6q-13 5-26 0z" fill="#b9b2a4" stroke="#4b2a1c" stroke-width="1.800"/><ellipse cx="20" cy="27" rx="15" ry="4.500" fill="#6cc3d6" stroke="#4b2a1c" stroke-width="1.800"/><path d="M14 26q-3-12 7-16 5 0 5 5-1 6-6 11z" fill="#f2c33c" stroke="#4b2a1c" stroke-width="1.800" stroke-linejoin="round"/><path d="M21 10l-3-5 6 2z" fill="#f2c33c" stroke="#4b2a1c" stroke-width="1.500" stroke-linejoin="round"/><path d="M27 12q6-4 7 5M10 25q-5-8-1-13" stroke="#8fd8e6" stroke-width="2" fill="none" stroke-linecap="round"/>'};
 /* ---------- WAREN UND GEBÄUDE ---------- */
 let c=null;const HOEHE=[0,3.5,3.9,4.3];
 function daten(D){if(D.types.fischerhuette)return;
  for(const f of L){if(!D.items[f.k]){D.items[f.k]={name:f.mz||f.name,one:f.one||f.name,many:f.mz||f.name,price:f.preis,xp:Math.round(f.xp*.6),art:f.art||'der',src:'Bach'};D.order.push(f.k)}}
  D.fische=L.map(f=>({k:f.k,w:f.w,xp:f.xp,lv:1,von:f.von,bis:f.bis,jahr:f.jahr}));D.stiefel=D.stiefel||.05;
  const T=D.types.angel;T.sub='Im klaren Bach stehen Fische. Welche beißen, hängt von Jahreszeit und Uhrzeit ab.';T.double=[0,0,0,0,0];
  T.up.forEach((u,i)=>{const n=L.filter(f=>f.st===i+2).map(f=>f.name),l=n.pop();u.eff=`${RUTE[i+1][0]}. Neu: ${n.length?n.join(', ')+' und '+l:l}`});
  D.types.fischerhuette={act:['koedern:<sorte>'],kind:'koeder',name:'Fischerhütte',verb:'Köder machen',done:'Köder gemacht',anim:'backen',sec:4,
   sub:'Hier machst du Köder, und hier liegt dein Fischbuch.',
   up:[{lv:99,n:0,taler:0,items:{},eff:'',zeit:60},{lv:99,n:0,taler:0,items:{},eff:'',zeit:60}]};Object.assign(D.repair.angel,{ruin:'Vom Steg sind die Bretter weggefault, und von der Fischerhütte daneben stehen noch zwei Wände. Beides gehört zusammen.',bau:'Steg und Fischerhütte bekommen neues Holz',done:'Steg und Fischerhütte sind fertig. Petri Heil!'});D.repair.fischerhuette={...D.repair.angel};
  T.up[1].eff+='. In der Hütte: Maiskörner und Fischhappen, 20 Köder in der Dose';T.up[2].eff+='. In der Hütte: 30 Köder in der Dose, und jedes Mal wird es einer mehr';
  D.foot.fischerhuette=[5.6,4.4,HOEHE[1]];D.standOff.fischerhuette=.9;D.icons.fischerhuette='s-fischerhuette';
  D.types.d_fischbrunnen={kind:'deko',name:'Brunnen „Der goldene Wels“',sub:'Alle zwölf Fische als Prachtstück gefangen. Das hat vor dir noch niemand geschafft.'};D.foot.d_fischbrunnen=[5,5,3.6];
  Object.assign(D.items.fisch,{name:'Bachforelle',one:'Bachforelle',many:'Bachforellen'});
  // Fische stehen nur auf dem Zettel, wenn man sie schon kennt und sie gerade beißen (srcOk). Seltene werden selten bestellt
  const W={heinz:{fisch:1,karpfen:1.5,rotauge:1,schleie:.6},aenne:{fisch:1,zander:.5,rotfeder:.8,barsch:.8},jupp:{barsch:1.6,aal:1.5,hecht:.7,rotauge:1.2,quappe:.8,wels:.15},alfons:{karpfen:1.2,hecht:.6,zander:.5,quappe:.6},marlies:{stichling:1.2,barsch:1,rotfeder:1,schleie:.6}};
  for(const n in W)if(D.orderWants[n])Object.assign(D.orderWants[n],W[n]);for(const f of L)if(f.k!=='fisch')D.orderQty[f.k]=f.w>=7?[1,2]:[1,1];
  try{const S=document.getElementById('ui-sprite');S.insertAdjacentHTML('beforeend',Object.keys(SYM).map(k=>`<symbol id="i-${k}" viewBox="0 0 40 40">${SYM[k]}</symbol><symbol id="s-${k}" viewBox="0 0 40 40">${SYM[k]}</symbol>`).join('')+
   L.filter(f=>!document.getElementById('i-'+f.k)).map(f=>`<symbol id="i-${f.k}" viewBox="-1 0 66 40">${bild(f.k,{id:'s'}).replace(/^<svg[^>]*>|<\/svg>$/g,'')}</symbol>`).join(''))}catch(e){}}
 const spiel=x=>{c=x};
 /* Feste Stelle neben dem Steg. gleich() hält Zustand und Stufe der Hütte auf dem Stand vom Steg (game.js ruft es bei jedem Takt) */
 const ID='fischerhuette',OX=-17.9,OZ=8.3,MIT=[1,1,2,3,3];
 function an_(mode){if(mode==='normal'||LAYOUT.byId[ID])return;const o={id:ID,type:ID,area:'hof',x:OX,z:OZ,w:5.6,d:4.4,h:HOEHE[1],stand:[OX,OZ+3.1],name:'Fischerhütte',ruin:true};LAYOUT.objects.push(o);LAYOUT.byId[ID]=o;
  LAYOUT.frei=LAYOUT.frei.filter(f=>!/Angelhäuschen/.test(f.why));LAYOUT.frei.push({area:'hof',x0:OX-3.6,x1:OX+3.1,z0:OZ-2.4,z1:OZ+4.4,why:'Hier steht die Fischerhütte.'})}
 function gleich(S){const a=S.obj.angel,h=S.obj[ID];if(!a||!h)return false;const st=MIT[(a.stars||1)-1],up=a.up&&MIT[a.up-1]!==st?MIT[a.up-1]:0,neu=h.st!==a.st||h.stars!==st||h.up!==up;h.st=a.st;h.stars=st;h.up=up;h.bs=a.bs;h.be=a.be;h.ub=a.ub;h.ue=a.ue;return neu}
 const an=()=>typeof GAME!=='undefined'&&!!(GAME.admin||GAME.probe)&&!!GAME.S;
 const st=()=>{const S=GAME.S;return S.fi||(S.fi={dose:{},an:'',buch:{},pech:0,wurf:0})};
 const huette=()=>GAME.objects().find(o=>o.type==='fischerhuette'&&(o.state||'ok')==='ok'),stufe=o=>Math.max(1,Math.min(3,o&&c.S().obj[o.id].stars||1));
 const platz=()=>{const h=huette();return h?DOSE[stufe(h)-1]:DOSE[0]},drin=()=>{const d=st().dose;let n=0;for(const k in d)n+=d[k];return n},hat=k=>st().dose[k]||0;
 const steg=()=>{const S=c.S().obj.angel;return Math.max(1,Math.min(5,S&&S.stars||1))};
 const zeitOk=(f,t)=>(!f.jahr||f.jahr.includes(t.season))&&(f.von==null||(f.von<f.bis?t.h>=f.von&&t.h<f.bis:t.h>=f.von||t.h<f.bis));
 const jetzt=()=>{const t=CORE.time();return L.filter(f=>f.st<=steg()&&zeitOk(f,t))};
 const kennt=k=>!!(st().buch[k]&&st().buch[k].n>0)||k==='fisch'&&(GAME.S.stats.fisch||0)>0;
 const grenzen=f=>{const[a,u,g]=f.g;return[a,u*1.2,u+.38*(g-u),u+.72*(g-u),g]},medaille=(f,g)=>{const G=grenzen(f);return g>=G[3]?3:g>=G[2]?2:g>=G[1]?1:0};
 const kg=g=>g<20?String(Math.round(g*10)/10).replace('.',',')+' g':g<1000?Math.round(g)+' g':(Math.round(g/10)/100).toFixed(2).replace('.',',')+' kg';
 /* ZIEHEN: Wer den Köder mag, beißt dreimal so oft. Wer noch im Buch fehlt, wird nach jedem Wurf ohne Neues ein bisschen wahrscheinlicher, höchstens anderthalbmal so oft.
    Seltene bleiben selten: Der alte Wels kommt höchstens bei 10 von 100 Würfen, mit w bis 3 höchstens bei 20 von 100. */
 let testMed=null,testK=null;
 function chancen(k){const s=st(),J=jetzt(),W=J.map(f=>f.w*(k&&f.mag.includes(k)?3:1)*(kennt(f.k)?1:1+Math.min(.5,.05*(s.pech||0)))),deckel=f=>f.legende?.1:f.w<=3?.2:1;let sum=W.reduce((a,b)=>a+b,0),P=W.map(w=>w/sum);
  if(J.length>1)for(let r=0;r<3;r++){let zu=0,frei=0;P.forEach((p,i)=>{const d=deckel(J[i]);if(p>d){zu+=p-d;P[i]=d}else if(p<d)frei+=p});if(zu<1e-6||!frei)break;P=P.map((p,i)=>p<deckel(J[i])?p+zu*p/frei:p)}
  return J.map((f,i)=>({f,p:P[i]}))}
 function ziehen(k){if(!testK&&Math.random()<(DATA.stiefel||0)*.6&&GAME.S.stats.f_fisch>2)return{stiefel:1,g:900,m:0};
  const C=chancen(k);let r=Math.random(),f=C.length?C[C.length-1].f:AR.fisch;for(const q of C)if((r-=q.p)<0){f=q.f;break}if(testK)f=AR[testK];
  const CM=chMed(f,(st().buch[f.k]||{n:0}).n);let q=Math.random(),m=0;for(let i=3;i>0;i--)if((q-=CM[i])<0){m=i;break}if(testMed!=null)m=testMed;
  const G=grenzen(f),a=m?0:.35*Math.random(),u=m?Math.pow(Math.random(),m===3?1.8:1.3):cl(a+Math.random()*.65,0,.999);return{f,g:mix(G[m],G[m+1],u*.995),m}}
 /* Einen Wurf anfangen: Der Köder ist weg, sobald die Schnur im Wasser liegt */
 // Der allererste Fang: ein Rotauge, der Fischer hilft (fischer.js). Es darf entwischen, dann geht es sofort noch einmal los
 const lern=()=>!!(an()&&GAME.S&&!(GAME.S.stats.fisch>0)&&!st().lern);
 let P=null;const wurf=()=>{const s=st();if(lern()){s.wurf=(s.wurf||0)+1;return P={f:AR.rotauge,g:140+Math.random()*50,m:0,koe:'',neu:!kennt('rotauge'),alt:0}}const k=s.an&&hat(s.an)?s.an:'';if(k){s.dose[k]--;if(s.dose[k]<1)delete s.dose[k]}s.wurf=(s.wurf||0)+1;P=ziehen(k);P.koe=k;P.neu=P.f&&!kennt(P.f.k);P.alt=P.f&&st().buch[P.f.k]?st().buch[P.f.k].g:0;c.dirty();return P};
 /* Beim Wiegen verbuchen (game.js, case angeln). Den Aufschlag für eine Medaille gibt es sofort in Talern, in der Scheune liegt dann ein ganz normaler Fisch */
 function wiegen(o){const p=P||wurf();P=null;const S=GAME.S,s=st();if(p.stiefel){c.count('stiefel',1);c.toast(S.stats.stiefel%2?'Ein alter Gummistiefel! Linker Fuß, Größe 43.':'Noch ein Gummistiefel. Wieder der linke!');return{xp:2}}
  const f=p.f,b=s.buch[f.k]||(s.buch[f.k]={n:0,g:0,m:[0,0,0,0]}),erst=!b.m[p.m],neu=!b.n;b.n++;b.m[p.m]++;b.g=Math.max(b.g,p.g);s.pech=neu?0:(s.pech||0)+1;c.count('f_'+f.k,1);if(!s.lern)s.lern=s.moin?1:2;if(p.m===3&&erst&&s.zeig)s.zeig.push(f.k);
  const pr=(f.preis[0]+f.preis[1])/2,t=Math.round(pr*MEHR[p.m]);if(t){c.taler(t)}if(erst)c.gems(GEMS[p.m]);const E={item:f.k,xp:f.xp+(p.m===3?6:p.m*1),taler:t,gems:erst?GEMS[p.m]:0,neu};
  // Alle zwölf in Gold: die goldene Angel. Den Brunnen für zwölf Prachtstücke bringt der Fischer (fischer.js)
  if(!s.rute&&L.every(q=>{const z=s.buch[q.k];return z&&(z.m[2]||z.m[3])})){s.rute=1;E.dialog={who:'jupp',name:'Willi',lines:['Alle zwölf in Gold. Alle. Zwölf.','Ich hab da wat für dich. Lag dreißig Jahre im Schrank, weil keiner gut genug war. Ich auch nich.','Die goldene Angel. Damit zieht dich so schnell keiner mehr in den Bach.']}}
  c.dirty();return E}
 // Für die Zettel am Brett zählt die Jahreszeit, nicht die Uhrzeit: Ein Auftrag hat Zeit, bis der Fisch wieder beißt
 const saison=k=>{const f=AR[k];return!!f&&!f.legende&&kennt(k)&&steg()>=f.st&&(!f.jahr||f.jahr.includes(CORE.time().season))};
 const seltenAuf=k=>AR[k]&&AR[k].w<=3;

 /* ---------- FISCHERHÜTTE: SPIELREGELN ---------- */
 const zutat=q=>q.oder&&Object.keys(q.oder).every(k=>c.have(k)>=q.oder[k])&&!Object.keys(q.aus).every(k=>c.have(k)>=q.aus[k])?q.oder:q.aus,menge=(o,q)=>q.n+(stufe(o)>=3?1:0);
 function actions(o){if(o.type!=='fischerhuette')return null;return KO.map(q=>({key:'koedern:'+q.k,label:q.tun,job:q.tun,kind:'koedern',anim:'backen',sec:4.6,energy:1,item:null,n:0,icon:q.k,rec:q.k,items:zutat(q),out:0}))}
 function check(j,o,s){if(j.kind!=='koedern')return null;const q=KM[j.rec];if(s.up)return{ok:false,msg:'Die Fischerhütte wird gerade ausgebaut. Danach geht es weiter.',why:'Wird ausgebaut'};if(stufe(o)<q.st)return{ok:false,msg:`${q.name} gibt es, sobald der Angelsteg auf Stufe ${q.st+1} ist.`,why:'Ab Steg-Stufe '+(q.st+1)};
  if(drin()+menge(o,q)>platz())return{ok:false,msg:'Die Köderdose ist voll. Geh erst ein bisschen angeln.',why:'Köderdose ist voll'};const m=c.missing(zutat(q));if(m)return{ok:false,msg:`Dir fehlen ${c.list(m)}.`,why:`Es fehlen ${c.list(m)}`};return null}
 const einsatz=j=>j.kind==='koedern'?{...zutat(KM[j.rec])}:null;
 function book(j,o,s){if(j.kind!=='koedern')return false;const q=KM[j.rec],f=st(),n=Math.min(menge(o,q),platz()-drin());if(n>0)f.dose[q.k]=hat(q.k)+n;s.n=(s.n||0)+1;if(!f.an)f.an=q.k;c.count('koeder',1);c.float(o.id,'+'+n,q.k);c.addXp(1+c.meiXp(o,1),o.id);c.meiNeu(o);
  if(!f.willi){f.willi=1;c.dialog({who:'jupp',name:'Willi',lines:['Ah, Köder! Endlich mal einer, der mitdenkt.','Ohne Köder is wie Kneipe ohne Schild. Da kommt nur rein, wer sich verlaufen hat.','Jeder Fisch mag wat anderes. Hast du einen gefangen, steht dat im Fischbuch. Leg los.']})}c.dirty();return true}
 function card(k,o){if(o.type==='fischerhuette'){k.sub=DATA.types.fischerhuette.sub;if(o.state&&o.state!=='ok'||c.locked(o))return;const S=stufe(o),n=drin();k.need=k.get=null;
   k.status=S.up?'Wird gerade ausgebaut.':n?`In der Köderdose liegen ${n} von ${platz()} Ködern.`:'Die Köderdose ist leer. Was möchtest du machen?';k.actions=(k.actions||[]).filter(a=>{const m=/^koedern:(.+)/.exec(a.key);if(m){a.icon=m[1];if(a.need)a.get=null;a.get={[m[1]]:menge(o,KM[m[1]])}}return!m||KM[m[1]].st<=S});
   k.vorrat=KO.filter(q=>q.st<=S||hat(q.k)).map(q=>[q.k,hat(q.k)]);k.vorratN='In deiner Köderdose';k.gesperrt=KO.filter(q=>q.st>S).map(q=>[q.k,q.name,'Ab Steg-Stufe '+(q.st+1)]);k.fibuch=1}
  else if(o.type==='angel'&&(!o.state||o.state==='ok')&&!c.locked(o)){k.need=k.get=null;const N=Object.keys(st().buch).length,J=jetzt();k.fisteg={koe:st().an,b:J.map(f=>f.k+(kennt(f.k)?1:0)).join(),d:JSON.stringify(st().dose),N};k.sub=`${RUTE[steg()-1][0]}, hält ${String(RUTE[steg()-1][1]).replace('.',',')} Kilo`;
   if(st().rute)k.sub='Die goldene Angel. Fische ziehen damit ein Viertel weniger.';if(!/verscheucht|ausgebaut/.test(k.status||''))k.status=J.length?`Gerade ${J.length===1?'beißt eine Art':'beißen '+J.length+' Arten'}. Womit möchtest du angeln?`:'Gerade beißt nichts.'}}
 // Zusatz in der Karte vom Steg: wer gerade beißt und welcher Köder dran ist (ui.js, renderCard)
 const ic=(k,kl='')=>`<svg class="ic ${kl}" aria-hidden="true"><use href="#i-${k}"/></svg>`;
 function karte(k){let h='';if(k.fisteg){const s=st(),J=jetzt(),da=!!huette();
   h+=`<div class="fi-j">${J.map(f=>`<span class="${kennt(f.k)?'':'zu'}" title="${kennt(f.k)?f.name:'Noch nicht gefangen'}">${bild(f.k,{schatten:kennt(f.k)?0:1,id:'j'})}</span>`).join('')}</div>`+
    `<div class="fi-kd" role="group" aria-label="Köder"><button type="button" class="btn-c${s.an&&hat(s.an)?'':' on'}" data-koe=""><i class="fi-o"></i><small>ohne</small></button>${KO.map(q=>`<button type="button" class="btn-c${s.an===q.k&&hat(q.k)?' on':''}${hat(q.k)?'':' off'}" data-koe="${q.k}" aria-label="${q.name}">${ic(q.k)}<small>${hat(q.k)}</small></button>`).join('')}</div>`;
   const w=KM[s.an];h+=`<p class="fi-m">${w&&hat(w.k)?`Mögen gern: ${w.mag}`:da?drin()?'Mit dem richtigen Köder beißen die Fische viel öfter.':'Köder machst du nebenan in der Hütte, da liegt auch dein Fischbuch.':'Köder machst du in der Fischerhütte neben dem Steg.'}</p>`}
  return h}
 const buchKnopf=()=>`<button type="button" class="btn-c fi-b" data-a="fischbuch">${ic('fischbuch')}<span>Fischbuch</span><small>${L.filter(f=>kennt(f.k)).length} von ${L.length}</small></button>`;
 function waehl(k){const s=st();if(k&&!hat(k)){c.toast(huette()?`Du hast keine ${KM[k].name} mehr. In der Fischerhütte machst du neue.`:'Köder machst du in der Fischerhütte neben dem Steg.');return false}s.an=k;laut('tipp');c.dirty();return true}

 /* ---------- MEDAILLEN ---------- */
 const MEF=[['#e0a06a','#c07a42','#8a4f26','#f3cfa8'],['#eef4f7','#c3d0d8','#7d8b94','#ffffff'],['#ffe27a','#f2b632','#b07812','#fff6cf'],['#fff0a8','#ffc83a','#c8362c','#ffffff']];
 function med(m,o={}){const F=MEF[m],id='m'+m+(o.id||'a');if(m===3){let s='';for(let i=0;i<16;i++){const a=i/16*TAU,b=(i+.5)/16*TAU,R=i%2?27.5:30;s+=`${i?'L':'M'}${(32+Math.sin(a)*R).toFixed(1)} ${(32-Math.cos(a)*R).toFixed(1)}L${(32+Math.sin(b)*23).toFixed(1)} ${(32-Math.cos(b)*23).toFixed(1)}`}
   return`<span class="fi-med m3${o.gross?' gr':''}"><i class="str"></i><svg viewBox="0 0 64 76" aria-hidden="true"><defs><radialGradient id="${id}" cx=".38" cy=".3" r=".8"><stop offset="0" stop-color="#fffbe0"/><stop offset=".45" stop-color="#ffd54a"/><stop offset="1" stop-color="#e08a12"/></radialGradient></defs><path d="M20 48l-7 26 10-5 6 7 5-22zM44 48l7 26-10-5-6 7-5-22z" fill="#c8362c" stroke="#4b2a1c" stroke-width="2" stroke-linejoin="round"/><path d="${s}Z" fill="url(#${id})" stroke="#4b2a1c" stroke-width="2" stroke-linejoin="round"/><circle cx="32" cy="32" r="18" fill="#c8362c" stroke="#7a1a16" stroke-width="1.500"/><circle cx="32" cy="32" r="15" fill="none" stroke="#ffd86b" stroke-width="1.600" stroke-dasharray="2 2.200"/><path d="M19 33q9-10 19-1 3-3 7-4-2 4-2 5 0 2 2 6-4-1-7-4-10 8-19-2z" fill="#ffe27a" stroke="#7a3a10" stroke-width="1.600" stroke-linejoin="round"/><circle cx="25" cy="31.500" r="1.300" fill="#7a1a16"/><path d="M23 20l3 3 3.500-5 3 5 3.500-5 3 5 3-3-1.500 6h-16z" fill="#ffe27a" stroke="#7a3a10" stroke-width="1.300" stroke-linejoin="round"/></svg><i class="gl g1"></i><i class="gl g2"></i><i class="gl g3"></i><i class="gl g4"></i></span>`}
  return`<span class="fi-med m${m}${o.gross?' gr':''}"><svg viewBox="0 0 64 76" aria-hidden="true"><defs><radialGradient id="${id}" cx=".36" cy=".3" r=".85"><stop offset="0" stop-color="${F[3]}"/><stop offset=".4" stop-color="${F[0]}"/><stop offset="1" stop-color="${F[1]}"/></radialGradient></defs><path d="M22 46l-5 26 8-5 5 7 4-20zM42 46l5 26-8-5-5 7-4-20z" fill="#4f8fa8" stroke="#4b2a1c" stroke-width="2" stroke-linejoin="round"/><circle cx="32" cy="31" r="23" fill="url(#${id})" stroke="#4b2a1c" stroke-width="2"/><circle cx="32" cy="31" r="18" fill="none" stroke="${F[2]}" stroke-width="1.600"/><path d="M19 32q9-10 19-1 3-3 7-4-2 4-2 5 0 2 2 6-4-1-7-4-10 8-19-2z" fill="${F[2]}" opacity=".85"/><circle cx="25" cy="30.500" r="1.300" fill="${F[3]}"/></svg></span>`}
 const beste=k=>{const b=st().buch[k];return b?b.m[3]?3:b.m[2]?2:b.m[1]?1:b.m[0]?0:-1:-1};

 /* ---------- FISCHBUCH ---------- */
 function fenster(a,s){const B=st().buch,n=L.filter(f=>kennt(f.k)).length,go=L.filter(f=>beste(f.k)>=2).length,pr=L.filter(f=>beste(f.k)===3).length;if(!s.k)s.k=a&&a.k||(L.find(f=>kennt(f.k))||L[0]).k;const f=AR[s.k],b=B[f.k]||{n:kennt(f.k)?GAME.S.stats.fisch|0:0,g:0,m:[0,0,0,0]},da=kennt(f.k),t=CORE.time(),beisst=f.st<=steg()&&zeitOk(f,t),G=grenzen(f);
  const gitter=L.map(q=>{const k=kennt(q.k),m=beste(q.k);return`<button type="button" class="fb-f${q.k===s.k?' an':''}${k?'':' zu'}${m===3?' pra':''}" data-a="fbwahl" data-k="${q.k}" aria-label="${k?q.name:'Noch nicht gefangen'}">${bild(q.k,{schatten:k?0:1,id:'g'})}<b>${k?q.name:'???'}</b>${m>=0?med(m,{id:'g'+q.k}):''}</button>`}).join('');
  const jz=JZ.map(([k,w])=>`<i class="${k}${!f.jahr||f.jahr.includes(k)?' an':''}" title="${w}">${w}</i>`).join('');
  const d=`<div class="fb-t${beste(f.k)===3?' pra':''}">${bild(f.k,{schatten:da?0:1,id:'t'})}</div><h3>${da?f.name:'???'}<small>${beisst?'Beißt gerade':f.st>steg()?`Ab Steg-Stufe ${f.st}`:da?'Beißt gerade nicht':''}</small></h3>`+
   (da?`<div class="fb-m">${[0,1,2,3].map(m=>`<span class="${b.m[m]?'':'leer'}">${med(m,{id:'d'})}<small>${MED[m]}<em>${m?'ab ':''}${kg(m?G[m]:G[0])}</em></small></span>`).join('')}</div><dl><dt>Gefangen</dt><dd>${b.n}-mal${b.g?`, der größte ${kg(b.g)}`:''}</dd><dt>Beißt</dt><dd>${f.wann}</dd><dt>Mag</dt><dd class="fb-ko">${f.mag.map(k=>`${ic(k)}${KM[k].name}`).join(' ')}</dd></dl>`
    :`<p class="fb-w"><b>Willi:</b> „${f.tipp}“</p>`)+`<div class="fb-j">${da||f.st<=steg()?jz:''}</div>`;
  const z=st(),ziel=z.rute&&pr<L.length||go===L.length?['fischbrunnen',z.brunnen?'Der goldene Wels':'Alle als Prachtstück: etwas ganz Besonderes',pr]:['angel','Alle in Gold: die goldene Angel',go];
  const fuss=z.brunnen&&!GAME.objects().some(o=>o.type==='d_fischbrunnen')?`<button type="button" class="btn-g fb-br" data-a="fbbrunnen">${ic('fischbrunnen')}<span>Brunnen aufstellen</span></button>`:`<div class="fb-z">${ic(ziel[0])}<span>${ziel[1]}<i class="bar"><u style="width:${ziel[2]/L.length*100}%"></u></i></span><b>${ziel[2]} von ${L.length}</b></div>`;
  return{title:'Fischbuch',icon:ic('fischbuch'),cls:'fischbuch',body:`<div class="fb"><section><div class="fb-g">${gitter}</div>${fuss}</section><section class="fb-d">${d}</section></div>`}}
 /* ---------- WERFEN, WARTEN, ANSCHLAGEN, EINHOLEN: Blick unter Wasser ----------
    Bild 640 x 300, Wasser ab y = 74. Die Schnur kommt von oben links, die Pose schwimmt bei PO, der Haken hängt darunter. */
 let SP=null;const PO=[250,74],HA=[250,186],RT=[44,-6];
 const farben=()=>{const t=CORE.time(),h=t.h,n=h>=21||h<5.5,d=!n&&(h<7||h>=19);return n?{o:'#1d2c55',u:'#31487a',w1:'#1f5a78',w2:'#0c2c46',g:'#173a3c',li:.12}:d?{o:'#f2a565',u:'#ffd9a0',w1:'#4a9aa8',w2:'#1c5670',g:'#3d5a40',li:.22}:t.season==='winter'?{o:'#cfe2ee',u:'#f2f8fb',w1:'#7fb9c9',w2:'#33708a',g:'#5a6f62',li:.26}:t.season==='herbst'?{o:'#a9d0e2',u:'#f7e6c4',w1:'#5faeac',w2:'#23626e',g:'#6a5a36',li:.3}:{o:'#8fd0ee',u:'#e2f6fb',w1:'#5cc3cf',w2:'#1d6f88',g:'#4d7a3f',li:.34}};
 function bildUnten(){const Z=farben(),t=CORE.time().season;let gr='',st='',bl='';for(let i=0;i<22;i++){const x=8+i*30+(i*37)%17,h=26+(i*53)%46;gr+=`<path class="kr" style="animation-delay:-${(i*.37).toFixed(2)}s" d="M${x} 300q-${6+i%5} -${h*.5} ${i%2?4:-3} -${h}q${8+i%4} ${h*.5} 5 ${h}z" fill="${i%3?Z.g:'#2f6b4a'}"/>`}
  for(let i=0;i<17;i++){const x=(i*83)%640,r=9+(i*29)%17;st+=`<ellipse cx="${x}" cy="${298-(i%3)*3}" rx="${r*1.5}" ry="${r}" fill="${['#8d9a95','#6f7f7d','#a7ada3'][i%3]}" stroke="#33504f" stroke-width="1.500"/><ellipse cx="${x-r*.4}" cy="${292-(i%3)*3-r*.3}" rx="${r*.55}" ry="${r*.22}" fill="#fff" opacity=".22"/>`}
  for(let i=0;i<9;i++)bl+=`<circle class="bl" cx="${60+i*66}" cy="290" r="${2+i%3}" style="animation-delay:-${(i*.83).toFixed(2)}s;animation-duration:${4+i%4}s" fill="none" stroke="#e6fbff" stroke-width="1.200" opacity=".55"/>`;
  const blatt=t==='winter'?'<path d="M0 74h160q14 3 24 0l10 9q-90 7-194 4zM470 74h170v13q-90 2-160-4z" fill="#e9f7fb" stroke="#a9d3df" stroke-width="1.500"/>':t==='herbst'?'<path d="M120 73q10-9 20 0-10 6-20 0zM402 74q10-9 20 0-10 6-20 0z" fill="#d9792c" stroke="#4b2a1c" stroke-width="1.300"/><path d="M500 73q8-8 17 0-9 6-17 0z" fill="#e0b13a" stroke="#4b2a1c" stroke-width="1.300"/>':`<path d="M94 75a28 7 0 1 1 56 0 28 7 0 1 1-56 0zM430 76a34 8 0 1 1 68 0 34 8 0 1 1-68 0z" fill="#5f9f45" stroke="#2f5a26" stroke-width="1.800"/>${t==='sommer'?'<path d="M458 70l-9-9 9 3 3-9 4 9 9-3-8 9z" fill="#fbe3ee" stroke="#4b2a1c" stroke-width="1.300" stroke-linejoin="round"/><circle cx="462" cy="65" r="2.500" fill="#f2c33c"/>':''}`;
  return`<svg id="fnS" viewBox="0 0 640 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="fnO" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${Z.o}"/><stop offset="1" stop-color="${Z.u}"/></linearGradient><linearGradient id="fnW" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${Z.w1}"/><stop offset="1" stop-color="${Z.w2}"/></linearGradient></defs>
   <rect y="-40" width="640" height="124" fill="url(#fnO)"/><g fill="#fff" opacity="${Z.li*.9}"><ellipse cx="420" cy="22" rx="46" ry="11"/><ellipse cx="455" cy="15" rx="30" ry="11"/><ellipse cx="150" cy="34" rx="38" ry="8"/></g>
   <rect y="74" width="640" height="280" fill="url(#fnW)"/><g fill="#fff" opacity="${Z.li*.55}"><path class="str1" d="M150 74h40l-70 230h-90z"/><path class="str2" d="M330 74h54l-30 230h-96z"/><path class="str1" d="M520 74h34l30 230h-80z"/></g>
   ${gr}${st}<g id="fnF">${[0,1,2].map(i=>`<g class="fnH" opacity=".2"></g>`).join('')}</g>${bl}
   <path id="fnL" fill="none" stroke="#fbf6e6" stroke-width="1.700" stroke-linecap="round"/><g id="fnK"></g><g id="fnZ"></g>
   <path class="fnw" d="M-40 75q20-6 40 0t40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0" fill="none" stroke="#eafcff" stroke-width="3" opacity=".8" stroke-linecap="round"/>${blatt}
   <g id="fnP"><ellipse id="fnR" cx="0" cy="1" rx="10" ry="3" fill="none" stroke="#f3feff" stroke-width="2" opacity="0"/><g id="fnQ"><path d="M-9 0a9 9 0 0 1 18 0z" fill="#d8402f" stroke="#4b2a1c" stroke-width="1.800"/><path d="M-9 0q9 12 18 0z" fill="#fbf3e3" stroke="#4b2a1c" stroke-width="1.800"/><path d="M0-9v-13" stroke="#4b2a1c" stroke-width="4" stroke-linecap="round"/><path d="M0-10v-11" stroke="#ffd23f" stroke-width="2" stroke-linecap="round"/><path d="M-5-3q2-3 5-3" stroke="#fff" stroke-width="1.500" fill="none" opacity=".7" stroke-linecap="round"/></g></g><g id="fnT"></g></svg>`}
 const inner=k=>bild(k,{schatten:1,id:'h'}).replace(/^<svg[^>]*>|<\/svg>$/g,''),sz=(p)=>p.stiefel?.9:.55+1.15*Math.pow(cl(Math.log10(p.g/3)/Math.log10(14000/3),0,1),1.35);
 const STIEFEL='<path d="M20 4h16v18q0 5 6 7 8 3 8 9H20z" fill="#c0553c" stroke="#4b2a1c" stroke-width="1.800" stroke-linejoin="round"/><path d="M20 10h16M19 38h32" stroke="#4b2a1c" stroke-width="1.800"/>';
 const HAKEN=k=>`<path d="M0 -10v13a6 6 0 0 1-11 2" fill="none" stroke="#e6eef2" stroke-width="2" stroke-linecap="round"/>${k?`<svg x="-14" y="-8" width="20" height="20" viewBox="0 0 40 40">${SYM[k]}</svg>`:''}`;
 // zu(gefangen) ruft die Oberfläche zurück, sobald alles vorbei ist
 function spielAn(el,zu){spielAus();const p=wurf(),gold=!!st().rute,t=RUTE[steg()-1][1]*1000;const s=SP={el,zu,p,ph:'wurf',t:0,ges:0,nah:0,zug:0,halt:false,zieht:0,zt:rr(1.1,2),los:0,fx:720,fy:200,H:[],lt:performance.now(),dicht:0,bl:.25+.75*Math.sqrt(cl(p.g/t,0,1)),kr:lern()?.7:gold?.75:1,klein:p.g<45,lern:lern(),beiss:p.koe&&p.f&&p.f.mag.includes(p.koe)?rr(1.5,3):rr(2,4.6),nib:0};
  el.innerHTML=`<div class="fn${s.lern?' fn-lern':''}"><div class="fn-r">${bildUnten()}<div class="fn-zg" id="fnG" hidden><span>Schnur</span><i><b id="fnGb"></b></i></div><div class="fn-ein" id="fnE" hidden><i><b id="fnEb"></b></i></div></div><div class="fs-msg" id="fs-msg">Auswerfen …</div><div class="fn-hint" id="fnHint"${s.lern?' hidden':''}></div>${s.lern?`<div class="fn-coach"><img src="${CHARS.portrait('fischer',160)}" alt=""><p><b>Der Fischer</b><span id="fnC">${nochmal?'Gleich noch einmal.':'Schön weit raus. Und leise.'}</span></p></div>`:''}<button type="button" class="xbtn fn-x" id="fn-x" aria-label="Angeln abbrechen"><svg class="ic" aria-hidden="true"><use href="#i-kreuz"/></svg></button></div>`;
  el.hidden=false;el.className='neu';const J=jetzt().filter(f=>f!==p.f);el.querySelectorAll('.fnH').forEach((g,i)=>{const f=J[(i*7+st().wurf)%Math.max(1,J.length)]||AR.fisch;g.innerHTML=inner(f.k);s.H.push({g,x:rr(0,640),y:130+i*48,v:(i%2?1:-1)*rr(16,30),s:.5+.25*i})});
  $q('fnZ').innerHTML=p.stiefel?STIEFEL:inner(p.f.k);$q('fnK').innerHTML=HAKEN(p.koe);
  el.onpointerdown=e=>{if(!SP)return;if(e.target.closest('#fn-x')){ende(null,'Angeln abgebrochen.');return}if(e.target.closest('.fn-ok'))return;tipp()};el.onpointerup=el.onpointercancel=el.onpointerleave=()=>{if(SP)SP.halt=false};
  if(!spielAn.tasten){spielAn.tasten=1;addEventListener('keydown',e=>{if(SP&&(e.code==='Space'||e.code==='Enter')){e.preventDefault();if(!e.repeat){if(SP.ph==='karte')karteZu();else tipp()}}});addEventListener('keyup',e=>{if(SP&&e.code==='Space')SP.halt=false})}
  s.raf=requestAnimationFrame(takt);return p}
 const $q=id=>document.getElementById(id),sag=(t,gut)=>{const m=$q('fs-msg');if(m){m.hidden=!t;m.textContent=t;m.classList.toggle('good',!!gut)}},rat=t=>{if(SP&&SP.lern)return;const h=$q('fnHint');if(h&&h.textContent!==t){h.textContent=t;h.hidden=!t}},/* der Fischer neben dem Wasser, nur beim ersten Fang */rede=t=>{const e=$q('fnC');if(e&&e.textContent!==t)e.textContent=t};
 const TROST=['Macht nichts. Der ist mir auch schon entwischt.','Den kriegen wir noch.','Kein Problem. Wir haben den ganzen Tag Zeit.','Der kommt wieder. Der ist neugierig.'];let nochmal=0;
 function spielAus(){if(!SP)return;cancelAnimationFrame(SP.raf);const el=SP.el;el.onpointerdown=el.onpointerup=el.onpointercancel=el.onpointerleave=null;SP=null}
 function tipp(){const s=SP;if(s.ph==='warten'){if(s.nibT>0)ende(false,'Zu früh! Er hat nur mal geknabbert.');else ende(false,'Zu früh, noch hängt keiner dran.')}else if(s.ph==='biss'){s.halt=true;laut('plop');if(s.klein||s.p.stiefel){s.ph='hoch';s.t=0;sag('Dran!',true);rat('')}else{s.ph='drill';s.t=0;sag('Er hängt! Hol ihn ein.',true);$q('fnG').hidden=$q('fnE').hidden=false;rat('Gedrückt halten. Zieht der Fisch, kurz loslassen.')}}else if(s.ph==='drill')s.halt=true}
 function ende(ok,text){const s=SP;if(!s||s.ph==='aus'||s.ph==='karte')return;if(ok){nochmal=0;zeigFang();return}s.ph='aus';s.t=0;s.ok=ok;sag(text);rat('');$q('fnG').hidden=$q('fnE').hidden=true;P=null;const wieder=s.lern&&ok===false;if(wieder)rede(TROST[nochmal++%TROST.length]);else nochmal=0;setTimeout(()=>{if(SP===s){spielAus();if(wieder)spielAn(s.el,s.zu);else s.zu(ok)}},wieder?2300:1400)}
 // Jedes Bild
 function takt(t){const s=SP;if(!s)return;s.raf=requestAnimationFrame(takt);const dt=Math.min(.05,(t-s.lt)/1000);s.lt=t;schritt(s,dt)}
 function schritt(s,dt){s.t+=dt;s.ges+=dt;const p=s.p,q=sz(p);let px=PO[0],py=PO[1],hx=HA[0],hy=HA[1],zu=0,ring=0;
  for(const h of s.H){h.x+=h.v*dt;if(h.x<-90)h.x=700;if(h.x>720)h.x=-80;h.g.setAttribute('transform',`translate(${h.x.toFixed(1)} ${(h.y+4*Math.sin(s.ges*.9+h.y)).toFixed(1)}) scale(${h.v>0?-h.s:h.s} ${h.s})`)}
  if(s.ph==='wurf'){const u=cl(s.t/.85,0,1);px=mix(RT[0],PO[0],u);py=mix(RT[1]+20,PO[1],u*u)-70*Math.sin(u*PI)*(1-u*.3);hx=px;hy=py+14;if(u>=1&&!s.pl){s.pl=1;laut('plop');spritz(PO[0],74,9)}if(s.t>.85){const v=sst(.85,1.5,s.t);hx=PO[0];hy=mix(88,HA[1],v);py=PO[1]}if(s.t>1.5){s.ph='warten';s.t=0;sag('Abwarten …');rat('Tippe, wenn die Pose abtaucht.');rede('Siehst du die Pose? Warte, bis sie ganz abtaucht.')}}
  if(s.ph==='warten'){// anschwimmen, knabbern, Pause, dann richtig zubeißen
   const w=s.beiss,z=[.42,.62,.8],a=z.map(k=>k*w);let nah=sst(0,a[0],s.t),kn=0;s.nibT=0;a.forEach((k,i)=>{if(i<(s.anz||(s.anz=s.lern?1:1+(Math.random()*3|0)))){const e=berg(k,k+.07,k+.16,k+.3,s.t);if(e>.05){kn=Math.max(kn,e);s.nibT=1}if(s.t>k&&!(s.nib>i)){s.nib=i+1;laut('tropf');ring=1;s.rg=0}}});
   const ab=(1-kn)*16+2;s.fx=mix(720,HA[0]+4+ab,nah);s.fy=mix(214,HA[1]+2,nah)+5*Math.sin(s.ges*2.2)*(1-kn);py+=kn*7*Math.abs(Math.sin(s.t*22));hy+=kn*4;if(s.lern&&s.nib)rede(s.nibT?'Er knabbert nur. Noch nicht.':'Gleich. Ruhig bleiben.');if(s.t>=w){s.ph='biss';s.t=0;sag('Jetzt!',true);rat('');laut('plop');s.el.classList.add('biss');spritz(PO[0],74,12)}}
  if(s.ph==='biss'){const e=sst(0,.16,s.t);py+=e*34+3*Math.sin(s.t*30);hy+=e*30;hx+=e*16;s.fx=hx+4;s.fy=hy+2;zu=1;if(s.lern)rede('Jetzt! Tippen!');if(s.t>(s.lern?1.9:1.15))ende(false,'Zu spät, der Fisch ist weg.')}
  if(s.ph==='drill'){// ruhig oder zieht im Wechsel, große Fische öfter und länger
   s.zt-=dt;if(s.zt<=0){s.zieht=s.zieht?0:1;s.zt=s.zieht?rr(.6,.75+.7*s.bl):rr(1,2.3-.8*s.bl);if(s.zieht){laut('plop');spritz(mix(HA[0],96,s.nah),82,7)}}
   const m=Math.max(.55,1-s.t/40);if(s.halt){s.nah+=dt/(1.5+7.5*s.bl)*(s.zieht?.45:1);s.zug+=dt*(s.zieht?.75+.75*s.bl:.12+.16*s.bl)*s.kr*m}else{s.zug-=dt*1.15;if(s.zieht)s.nah=Math.max(0,s.nah-dt*.05*s.bl)}
   s.zug=cl(s.zug,0,1.08);s.dicht=s.zug>=1?s.dicht+dt:0;const wk=s.zieht?1:.25,x=mix(HA[0]+20,104,s.nah)+Math.sin(s.ges*(s.zieht?7:2.3))*26*wk*(1-s.nah*.6),y=mix(HA[1]+18,92,s.nah)+Math.sin(s.ges*(s.zieht?9:3.1)+1)*15*wk*(1-s.nah*.6);s.dx=x-s.fx;s.fx+=(x-s.fx)*Math.min(1,dt*9);s.fy+=(y-s.fy)*Math.min(1,dt*9);hx=s.fx;hy=s.fy;px=mix(PO[0],70,s.nah);py=mix(108,64,s.nah);zu=1;
   const G=$q('fnGb'),E=$q('fnEb');if(G){G.style.height=(s.zug*100).toFixed(1)+'%';G.className=s.zug>.8?'rot':s.zug>.55?'gelb':'';$q('fnG').classList.toggle('alarm',s.zug>.8)}if(E)E.style.width=(s.nah*100).toFixed(1)+'%';
   if(s.lern)rede(s.zieht?'Er zieht. Loslassen, sonst reißt die Schnur.':'Gedrückt halten. Dann kommt er näher.');sag(s.zieht?'Er zieht! Loslassen!':s.halt?'Weiter einholen …':'Jetzt halten!',!s.zieht);
   if(s.dicht>.22){laut('rupf');ende(false,'Die Schnur ist gerissen!')}else if(s.nah>=1){s.ph='hoch';s.t=0;s.hx=s.fx;s.hy=s.fy;$q('fnG').hidden=$q('fnE').hidden=true;rat('');rede('Da ist er!')}}
  if(s.ph==='hoch'){const u=cl(s.t/.7,0,1),x0=s.hx==null?s.fx:s.hx,y0=s.hy==null?s.fy:s.hy;if(s.hx==null){s.hx=s.fx;s.hy=s.fy}hx=mix(x0,150,u);hy=mix(y0,20,sst(0,1,u))-24*Math.sin(u*PI);s.fx=hx;s.fy=hy;px=mix(150,90,u);py=mix(80,20,u);zu=1;if(hy<78&&!s.sp){s.sp=1;laut('plop');spritz(hx,74,16)}if(u>=1)ende(true)}
  if(s.ph==='karte')return;if(s.ph==='aus'){const u=s.t;s.fx+=dt*(s.ok===null?0:240);s.fy+=dt*20;py-=sst(0,.5,u)*0;hy=mix(HA[1],96,sst(.3,1.1,u))}
  // Zeichnen
  const Z=$q('fnZ');if(!Z)return;const dreh=s.ph==='drill'&&s.zieht||s.ph==='aus'?-1:1,wi=s.ph==='hoch'?-62*sst(0,.5,s.t):s.ph==='drill'?(dreh<0?14:-12)+8*Math.sin(s.ges*8):5*Math.sin(s.ges*3),fl=1+.05*Math.sin(s.ges*(s.zieht?26:9));
  Z.setAttribute('transform',`translate(${s.fx.toFixed(1)} ${s.fy.toFixed(1)}) rotate(${wi.toFixed(1)}) scale(${(dreh*q*fl).toFixed(3)} ${q.toFixed(3)}) translate(-8 -21)`);Z.setAttribute('opacity',s.ph==='hoch'?.95:s.ph==='aus'?Math.max(0,.6-s.t*.6):.62);
  $q('fnK').setAttribute('transform',`translate(${hx.toFixed(1)} ${hy.toFixed(1)})`);$q('fnK').setAttribute('opacity',zu||s.ph==='aus'?0:1);
  $q('fnQ').setAttribute('transform',`translate(0 ${s.ph==='warten'?(1.6*Math.sin(s.ges*2.4)).toFixed(2):0})`);$q('fnP').setAttribute('transform',`translate(${px.toFixed(1)} ${py.toFixed(1)}) rotate(${(s.ph==='wurf'?-40*(1-s.t):s.ph==='drill'?-28:3*Math.sin(s.ges*1.7)).toFixed(1)})`);
  if(s.rg!=null){s.rg+=dt;const R=$q('fnR'),u=s.rg/.7;R.setAttribute('rx',10+34*u);R.setAttribute('ry',3+7*u);R.setAttribute('opacity',Math.max(0,.9-u))}
  const st0=s.zug||0,bg=s.ph==='drill'?mix(26,-2,cl(st0*1.4,0,1)):18;$q('fnL').setAttribute('d',`M${RT[0]} ${RT[1]}Q${(RT[0]+px)/2} ${((RT[1]+py)/2+bg).toFixed(1)} ${px.toFixed(1)} ${(py-20).toFixed(1)}M${px.toFixed(1)} ${(py+5).toFixed(1)}L${hx.toFixed(1)} ${(hy-9).toFixed(1)}`)}
 function spritz(x,y,n){const T=$q('fnT');if(!T)return;let h='';for(let i=0;i<n;i++){const a=-PI/2+rr(-1.1,1.1),v=rr(18,52);h+=`<circle class="fnt" cx="${x}" cy="${y}" r="${rr(1.6,4).toFixed(1)}" fill="#eafcff" style="--x:${(Math.cos(a)*v).toFixed(0)}px;--y:${(Math.sin(a)*v).toFixed(0)}px"/>`}const g=document.createElementNS('http://www.w3.org/2000/svg','g');g.innerHTML=h;T.append(g);setTimeout(()=>g.remove(),700);SP.rg=0}
 /* Auf der Waage: Der Fisch wird gleich verbucht, die Karte bleibt stehen, bis man weiter tippt */
 function zeigFang(){const s=SP,p=s.p;s.ph='karte';rat('');sag('');$q('fnZ').setAttribute('display','none');$q('fn-x').hidden=true;{const c=s.el.querySelector('.fn-coach');if(c)c.remove()}const nm=p.stiefel?'Ein Gummistiefel':p.f.name,b=p.f&&st().buch[p.f.k],erst=p.f&&!(b&&b.m[p.m]),rek=p.f&&!p.neu&&p.g>p.alt,pr=p.f?Math.round((p.f.preis[0]+p.f.preis[1])/2*MEHR[p.m]):0;s.zu(true);
  const D=document.createElement('div');D.className='fn-fang'+(p.m===3?' pra':'');D.innerHTML=`${p.m>=2?'<i class="fn-str"></i>':''}<div class="fn-ka"><div class="fn-fi">${p.stiefel?`<svg viewBox="10 0 46 42">${STIEFEL}</svg>`:bild(p.f.k,{id:'k'})}</div><h3>${p.neu?'<em>Neu!</em>':''}${nm}</h3>${p.stiefel?'<p>Niemand weiß, wem er gehört. Wieder.</p>':`<div class="fn-wg"><b id="fnKg">0 g</b>${rek?'<small>Dein größter!</small>':''}</div><div class="fn-md">${med(p.m,{gross:1,id:'k'})}<b>${MED[p.m]}</b></div>`}<div class="fn-gab">${p.stiefel?'':`<span>${ic(p.f.k)}+1</span>`}${pr?`<span>${ic('taler')}+${pr}</span>`:''}${erst?`<span class="g">${ic('diamant')}+${GEMS[p.m]}</span>`:''}</div><button type="button" class="btn-g fn-ok"><span>${p.m===3?'Was für ein Fang!':'Weiter'}</span></button></div>`;
  s.el.querySelector('.fn').append(D);D.querySelector('.fn-ok').onclick=e=>{e.stopPropagation();karteZu()};laut(p.m>=2?'level':p.neu?'coin':'plop');if(p.f){const t0=performance.now(),lauf=()=>{const u=cl((performance.now()-t0)/800,0,1),z=$q('fnKg');if(!z)return;z.textContent=kg(p.g*(1-Math.pow(1-u,3)));if(u<1)requestAnimationFrame(lauf)};lauf()}}
 function karteZu(){const s=SP;if(!s||s.ph!=='karte'||s.t<.35)return;spielAus();s.zu('fertig')}
 /* ---------- FISCHERHÜTTE: Vorderseite +z. Links hinten das Haus, rechts vorn der Tisch, die Figur steht hinter dem Tisch und guckt nach vorn ---------- */
 const C={wh:0,dk:1,br:2,rf:3,sl:4,wd:5,wd2:6,gn:7,gr:8,lf:9,st:10,so:11,sn:12,gl:13,sk:14,rd:15};
 const TI=[1.6,1.15],TH=.62,DO=[2.18,1.1],STEHP=[1.6,.42],HX=-1.05,HZ=-.7;
 const HELL=[1.2,1.05,.82],HOLZ=[1.02,.86,.66],CREME=[1,.96,.86],BLAU=[.4,.64,.76],GRAU=[.86,.8,.76],LEHM=[1.02,.95,.82];
 const wand=(B,w,d,H,t,t2=.93,P=C.wd)=>{for(let k=0;k<4;k++){const L=k%2?d:w,o=k%2?w/2:d/2,n=Math.round(L/.3);B.sub(0,0,0,k*PI/2,b=>{for(let i=0;i<n;i++)b.boxC(L/n-.012,H,.09,P,-L/2+(i+.5)*L/n,H/2,o-.045,0,0,0,t.map(v=>v*(i%3?1:t2)*(i%2?1.03:.98)),.012)})}};
 const fisch3=(b,s,t,t2=t)=>{b.blob(.2*s,C.wd,0,0,0,1.75,.85,.45,t,.02,1,3);b.g(new THREE.ConeGeometry(.17*s,.24*s,4),C.wd,.4*s,0,0,0,0,PI/2,1,1,.35,t2);b.g(new THREE.ConeGeometry(.1*s,.16*s,4),C.wd,0,.19*s,0,0,0,.35,1,1,.3,t2);b.orb(.03*s,C.dk,-.21*s,.04*s,.075*s)};
 // Räucherfische an einer Stange, Netz am Rahmen, Reuse, Ruder
 const netz=(b,w,h)=>{for(let i=0;i<=8;i++)b.box(.014,h-.12*Math.abs(Math.sin(i*.8)),.014,C.st,-w/2+i*w/8,.12*Math.abs(Math.sin(i*.8)),0,0,[.95,.9,.78]);for(let i=0;i<5;i++)b.box(w,.014,.014,C.st,0,.16+i*h/5.2,0,0,[.95,.9,.78]);for(let i=0;i<5;i++)b.orb(.055,C.rd,-w/2+.1+i*(w-.2)/4,h+.02,.03,1,1,1,1,8)};
 const reuse=(b)=>{for(let i=0;i<4;i++)b.g(new THREE.TorusGeometry(.2+.03*Math.sin(i*1.4),.016,6,18),C.wd2,-.34+i*.22,.23,0,0,PI/2,0,1,1,1,1.1);for(let i=0;i<9;i++){const a=i/9*TAU;b.cylC(.008,.008,.7,C.st,0,.23+Math.cos(a)*.21,Math.sin(a)*.21,0,0,PI/2,4,[.8,.7,.5])}};
 function tisch(B,L){const[x,z]=TI,t=L===1?HOLZ:HELL;for(const u of[-1,1])for(const v of[-1,1])B.box(.1,TH-.05,.1,C.wd2,x+u*.68,0,z+v*.22,0,1,.02);for(let i=0;i<4;i++)B.boxC(1.62,.06,.155,C.wd,x,TH-.03,z-.24+i*.16,0,0,0,t.map(k=>k*(i%2?1.05:.94)),.012);B.box(1.36,.05,.06,C.wd2,x,.2,z+.2,0,1,.01);
  // Schneidbrett und Köderdose
  B.boxC(.5,.035,.34,C.wd,x-.02,TH+.017,z,0,0,0,[1.3,1.12,.85],.012);dose(B,DO[0],TH,DO[1])}
 const dose=(B,x,y,z)=>{B.cyl(.155,.14,.2,C.wh,x,y,z,18,[.32,.56,.7]);B.cyl(.158,.158,.028,C.wh,x,y+.06,z,18,CREME);B.g(new THREE.TorusGeometry(.155,.014,6,22),C.wh,x,y+.2,z,PI/2,0,0,1,1,1,[.25,.45,.58]);B.cyl(.14,.14,.012,C.so,x,y+.165,z,16,.9)};
 const KISTE=b=>{b.box(.62,.26,.4,C.wd,0,0,0,0,[.98,.8,.6],.015);b.box(.54,.03,.32,C.so,0,.24,0,0,.95,.01);for(let i=0;i<7;i++)b.blob(.05,C.so,-.21+i*.07,.265,((i*5)%3-1)*.07,1.2,.6,1,i%2?1.1:.8,.15,i,1)};
 // Solange der Steg kaputt ist: Von der Hütte stehen noch Sockel, Rückwand und zwei Pfosten, das Dach liegt daneben
 function ruine(X,h){const B=X.B,{tufts,SEA,xR,xAO,xDirt}=h,w=2.7,d=2.3,ALT=[.74,.68,.62],MO=[.62,.74,.42];X.h=1.7;
  for(let i=0;i<9;i++)if(i!==3)B.orb(.2,C.sn,HX-w/2+.1+i*(w-.2)/8,.08,HZ+d/2+.02+.05*Math.sin(i*3),1.05,.8,.8,.8+.12*Math.sin(i*4),10);B.box(w-.05,.2,d-.05,C.sn,HX,0,HZ,0,.68,.05);
  for(const[x,z,H,k]of[[-w/2,-d/2,1.75,.03],[w/2,-d/2,1.45,-.06],[-w/2,d/2,1.05,.1],[w/2,d/2,.55,-.08]])B.boxC(.16,H,.16,C.wd2,HX+x,.18+H/2,HZ+z,k*.6,0,k,.86,.02);
  for(let i=0;i<8;i++){const H=[1.6,1.55,0,1.1,1.42,.7,1.3,.5][i];if(H)B.boxC(.29,H,.07,C.wd,HX-w/2+.24+i*.32,.2+H/2,HZ-d/2+.03,0,0,.02*Math.sin(i*5),ALT.map(v=>v*(i%2?1:.92)),.012)}
  for(let i=0;i<5;i++){const H=[1.25,.9,.62,0,.4][i];if(H)B.boxC(.07,H,.32,C.wd,HX-w/2+.02,.2+H/2,HZ-d/2+.32+i*.38,.02*Math.sin(i*7),0,0,ALT.map(v=>v*(i%2?.94:1)),.012)}
  B.boxC(w+.1,.12,.12,C.wd2,HX,1.83,HZ-d/2+.02,0,0,-.1,.82,.02);
  // Dach liegt schräg auf dem Sockel, daneben die Tür und das Fischschild
  B.sub(HX+.35,.62,HZ+.12,.12,b=>b.sub(0,0,0,0,q=>{for(let i=0;i<6;i++)if(i!==4)q.boxC(.36,.05,1.9-.18*(i%3),C.wd,-1+i*.39,.12-.02*i,.03*(i%2),.42,.03*Math.sin(i*4),.03,ALT.map(v=>v*(i%2?.9:1.02)),.012);for(const z of[-.45,.4])q.boxC(2.3,.08,.1,C.wd2,-.05,-.02-z*.42,z,.42,0,.03,.8,.015)}));
  B.sub(1.05,.06,.75,.5,b=>{for(let i=0;i<4;i++)b.boxC(.2,.05,1.35,C.wd,-.32+i*.21,.03,.03*(i%2),0,0,0,ALT.map(v=>v*(i%2?1.02:.93)),.01);for(const z of[-.42,.42])b.boxC(.8,.04,.12,C.wd2,0,.075,z,0,.04,0,.85,.01)});
  B.sub(-.15,.2,1.15,-.35,b=>{b.boxC(.74,.4,.05,C.wh,0,.09,0,-1.05,0,.12,[.9,.8,.64],.03);b.sub(0,.14,.05,0,q=>q.sub(0,0,0,0,z=>fisch3(z,.62,[.7,.55,.42])))});
  B.sub(1.9,0,-.7,.3,b=>{b.cylC(.27,.24,.62,C.wd,0,.25,0,0,0,1.5,18,[.8,.7,.58]);for(const q of[-.17,.17])b.g(new THREE.TorusGeometry(.268,.02,6,24),C.dk,q,.26,0,0,PI/2,0,1,1,1,1)});
  for(let i=0;i<5;i++)B.orb(.13,C.lf,HX-w/2+.3+i*.55,.24,HZ+.3*Math.sin(i*3),1.5,.35,1.1,SEA==='winter'?1:MO,9);
  tufts(B,HX-w/2-.35,HX+w/2+.3,HZ+d/2+.12,HZ+d/2+.5,12,6,.3,.55);tufts(B,HX-w/2-.4,HX-w/2-.12,-1.7,.4,9,6,.3,.55);tufts(B,1.3,2.5,-1.3,-.1,8,9,.25,.5);xR(X,HX,HZ,w+.2,d+.2);xAO(X,HX,HZ,w+.5,d+.5,.5);xDirt(X,HX+1.2,HZ+d/2+.8,1.7,.7,.6)}
 function haus(X,R,L,h){const B=X.B,{gableZ,win,planks,lantern,tufts,klinker,SEA,xR,xAO,xDirt,xPool,flor,pflaster}=h,w=L===1?2.7:3.1,d=L===1?2.3:2.5,H=L===1?1.75:L===2?1.95:2.05,y=.26,t=L===1?HOLZ:BLAU;X.h=HOEHE[L];
  if(R){ruine(X,h);return}
  // Sockel aus Feldsteinen und Vorplatz aus Bohlen
  for(let i=0;i<9;i++)B.orb(.2,C.sn,HX-w/2+.1+i*(w-.2)/8,.1,HZ+d/2+.02,1.05,.8,.8,.85+.12*Math.sin(i*4),10);B.box(w-.05,y,d-.05,C.sn,HX,0,HZ,0,.8,.05);
  for(let i=0;i<8;i++)B.boxC(w+.1,.07,.17,C.wd,HX,.1,HZ+d/2+.3+i*.175,.0,0,0,(L===1?GRAU:HELL).map(v=>v*(i%2?1:.93)),.012);
  B.sub(HX,y,HZ,0,b=>{wand(b,w,d,H,t,.93,L===1?C.wd:C.wh);if(L>1)for(const a of[-1,1])for(const e of[-1,1])b.box(.17,H+.02,.17,C.wh,a*(w/2-.03),0,e*(d/2-.03),0,CREME,.02);else for(const a of[-1,1])for(const e of[-1,1])b.box(.16,H+.02,.16,C.wd2,a*(w/2-.03),0,e*(d/2-.03),0,1,.02);
   gableZ(b,0,H,0,w,d,L===1?1.05:1.35,L===1?C.wd:C.wh,t,L===1?C.wd2:C.rf,L===1?[.95,.88,.8]:[1,.94,.9],.36,L===1?{barge:C.wd2,wulst:0}:{barge:C.wh,wulst:.4});
   b.box(1,1.62,.1,C.wh,-.55,0,d/2,0,L===1?HELL:CREME,.02);planks(b,.82,1.52,.09,L===3?C.rd:C.wd,-.55,.03,d/2+.05,4,L===3?[.85,.62,.5]:HELL);b.orb(.04,C.dk,-.27,.78,d/2+.12);
   win(b,.68,1.2,d/2+.01,.58,.6,L>1?{box:1}:{});if(L>1){b.sub(0,0,0,PI/2,q=>win(q,.1,1.25,w/2,.6,.62,{shut:1}))}
   // Holzfisch über der Tür
   b.sub(-.55,H+(L===1?.1:.32),d/2+(L===1?.12:.08),0,q=>{q.boxC(.74,.4,.05,C.wh,0,0,-.03,0,0,0,L===1?HELL:CREME,.04);fisch3(q,.75,L===3?[1.5,1.05,.35]:[1,.55,.4])});
   if(L>1){for(let i=0;i<12;i++){const a=i/12*TAU;b.g(new THREE.SphereGeometry(.058,10,8),C.wh,1.25+Math.cos(a)*.16,1.42+Math.sin(a)*.16,d/2+.07,0,0,0,1,1,.8,i%3?[1,1,1]:[1.1,.3,.25])}lantern(b,-1.24,1.3,d/2+.14)}});
  if(L>1){X.fx.lamps.push({x:HX-1.24,y:y+1.3,z:HZ+d/2+.3});xPool(X,HX-1.1,HZ+d/2+.7,2.3,.75)}
  // Netz an der linken Wand, Ruder daneben, Reuse vor der Tür
  B.sub(HX+w/2+.12,.5,HZ-.15,PI/2,b=>netz(b,1.35,L===1?1:1.15));for(const q of[0,1])B.sub(HX-w/2-.1,0,HZ+.55-q*.26,0,b=>{b.cylC(.026,.026,1.7,C.wd,.02,.9,0,0,0,.08,7,HELL);b.boxC(.03,.46,.15,C.wd,-.05,1.8,0,0,0,.08,q?[1.1,.45,.35]:HELL,.02)});
  B.sub(HX+.85,.14,HZ+d/2+.72,.35,b=>reuse(b));
  tisch(B,L);
  // Wurmkiste mit Deckel und Fass
  B.sub(2.35,0,-.35,-.25,b=>{b.box(.66,.4,.5,C.wd2,0,0,0,0,1.02,.02);b.box(.56,.03,.4,C.so,0,.385,0,0,.95);b.boxC(.7,.04,.54,C.wd,0,.62,-.34,1.05,0,0,HOLZ,.01);b.boxC(.34,.13,.02,C.wh,0,.22,.255,0,0,0,CREME,.01);b.g(new THREE.TorusGeometry(.045,.014,6,12,PI*1.3),C.wh,-.04,.22,.27,0,0,0,1,1,1,[1.05,.5,.42]);b.g(new THREE.TorusGeometry(.045,.014,6,12,PI*1.3),C.wh,.05,.235,.27,0,0,PI,1,1,1,[1.05,.5,.42])});
  const FX=L===1?1.25:2.36,FZ=L===1?-.85:-1.45;B.cyl(.27,.24,.62,C.wd,FX,0,FZ,18,HOLZ);for(const q of[.12,.46])B.g(new THREE.TorusGeometry(.268,.02,6,24),C.dk,FX,q,FZ,PI/2,0,0,1,1,1,1.3);B.cyl(.235,.235,.02,SEA==='winter'?C.wh:C.gl,FX,.58,FZ,18,SEA==='winter'?[.85,.95,1.05]:[.6,.95,1.1]);for(let i=0;i<3;i++)B.cylC(.016,.012,1.9,C.wd2,FX-.06+i*.06,1.1,FZ-.04+i*.03,.06*i,0,.05-.06*i,5,1.15);
  if(L>1){// Bank mit Köderglas und Räucherstange
   B.sub(1.15,0,-1.35,.0,b=>{for(const s of[-1,1])b.box(.09,1.4,.09,C.wd2,s*.55,0,0,0,1.05,.02);b.boxC(1.3,.06,.06,C.wd,0,1.36,0,0,0,0,HELL,.02);if(L===2)for(let i=0;i<4;i++)b.sub(-.38+i*.25,1.02,0,0,q=>{q.sub(0,0,0,0,z=>{z.blob(.08,C.st,0,.1,0,.75,2.1,.5,[1.05,.72,.35],.02,i,2);z.g(new THREE.ConeGeometry(.075,.12,4),C.st,0,-.11,0,0,0,0,1,1,.4,[.95,.6,.3]);z.cylC(.008,.008,.2,C.dk,0,.32,0,0,0,0,4)})})})}
  if(L===3){// Räucherofen aus Klinker, mit Glut und Schornstein
   B.sub(1.2,0,-1.55,0,b=>{b.box(.98,.85,.8,C.br,0,0,0,0,[.98,.92,.88],.03);klinker(b,.92,.8,0,.02,.41,12,.5);b.box(1.08,.08,.9,C.sn,0,.85,0,0,.95,.02);b.box(.76,1.15,.64,C.wd,0,.93,-.02,0,[.8,.66,.55],.03);planks(b,.56,.92,.05,C.wd,0,1.03,.31,4,HOLZ);b.orb(.035,C.dk,.2,1.5,.37);b.cyl(.09,.11,.62,C.dk,.14,2.06,-.1,12,1.2);b.cone(.19,.15,C.dk,.14,2.72,-.1,12);b.boxC(.4,.32,.06,C.dk,0,.34,.42,0,0,0,.7,.03);b.boxC(.28,.1,.04,C.st,0,.25,.45,0,0,0,[1.5,.6,.18],.02)});X.fx.smoke.push({x:1.34,y:2.95,z:-1.65,k:.55});
   for(let i=0;i<5;i++)B.cylC(.07,.07,.5,C.wd,.42,.08+(i>2?.13:0),-1.75+(i%3)*.15+(i>2?.07:0),0,0,PI/2,9,i%2?1.1:.95)}
  if(SEA!=='winter')tufts(B,HX-w/2-.4,HX-w/2-.12,-1.7,.4,9,6,.25,.5);tufts(B,1.9,2.6,-1.7,-1.4,4,9,.2,.4);flor(B,HX-w/2+.1,HX-.1,HZ+d/2+1.72,HZ+d/2+1.9,9,4);
  xR(X,HX,HZ,w+.2,d+.2);xR(X,TI[0],TI[1]+.05,1.6,.55);xR(X,2.3,-.35,.75,.6);xR(X,FX,FZ,.6,.6);if(L>1)xR(X,1.2,-1.5,1.3,.7);xAO(X,HX,HZ,w+.5,d+.5,.6);xAO(X,TI[0],TI[1],1.8,.8,.35);xAO(X,2.3,-.8,1,1.6,.35);xDirt(X,1.55,.35,1.5,.7,.6);xDirt(X,HX,HZ+d/2+1.9,1.5,.6,.5)}

 /* ---------- BRUNNEN „DER GOLDENE WELS“ ---------- */
 const GO=[2.1,1.45,.35],GO2=[2.5,1.85,.6],BR_=11;
 function brunnen(B,h){const{SEA}=h,GW=[1.42,.84,.1],GW2=[1.7,1.06,.2],EIS=SEA==='winter';B.cyl(2.35,2.45,.16,C.sn,0,0,0,36,[1.02,.99,.94]);B.cyl(2.02,2.1,.46,C.sn,0,.14,0,36,[.94,.92,.9]);for(let i=0;i<26;i++){const a=i/26*TAU;B.boxC(.46,.13,.3,C.sn,Math.sin(a)*2.0,.64,Math.cos(a)*2.0,0,a,0,i%2?1.08:.98,.04)}
  B.cyl(1.84,1.84,.03,EIS?C.wh:C.gl,0,.606,0,36,EIS?[.84,.95,1.05]:[.55,1.05,1.25]);for(let i=0;i<14;i++)B.orb(.16+.05*(i%3),C.sn,Math.sin(i*1.9)*.55,.52+.12*(i%4),Math.cos(i*1.9)*.5,1.2,.9,1.1,.9+.1*(i%3),10);
  // Welle aus Stein, darauf springt der Wels
  for(let i=0;i<12;i++){const a=i/12*TAU;B.orb(.15,C.gl,Math.sin(a)*.5,1.1+.08*Math.sin(i*2),Math.cos(a)*.42,1.2,.7,1.1,EIS?[1.5,1.7,1.8]:[.75,1.35,1.5],10)}
  B.sub(0,1.55,0,-.35,b=>{// Leib: ein glatter Schlauch entlang des Sprungbogens, vorn dick, zum Schwanz hin schmal und flach
   const bg=u=>{const a=-1.05+PI/2+u*2.5,k=1-.1*u;return new THREE.Vector3(Math.cos(a)*.95*k,Math.sin(a)*.92*k+.2,0)},dk=u=>u<.18?mix(.27,.36,Math.sin(u/.18*PI/2)):mix(.36,.075,Math.pow((u-.18)/.82,1.15)),NU=34,NV=18,V=[],I=[],UV=[];
   for(let i=0;i<=NU;i++){const u=i/NU,p=bg(u),q=bg(Math.min(1,u+.01)).sub(bg(Math.max(0,u-.01))).normalize(),nx=-q.y,ny=q.x,r=dk(u);for(let k=0;k<=NV;k++){const a=k/NV*TAU,c=Math.cos(a)*r,d=Math.sin(a)*r*(.86-.35*u);V.push(p.x+nx*c,p.y+ny*c,d);UV.push(u*3,k/NV)}}
   for(let i=0;i<NU;i++)for(let k=0;k<NV;k++){const a=i*(NV+1)+k,b2=a+NV+1;I.push(a,a+1,b2,a+1,b2+1,b2)}const lg=new THREE.BufferGeometry();lg.setAttribute('position',new THREE.Float32BufferAttribute(V,3));lg.setAttribute('uv',new THREE.Float32BufferAttribute(UV,2));lg.setIndex(I);lg.computeVertexNormals();b.g(lg,C.wh,0,0,0,0,0,0,1,1,1,GW);
   for(let i=0;i<5;i++){const p=bg(.32+i*.12),q=bg(.33+i*.12).sub(bg(.31+i*.12)),an=Math.atan2(q.y,q.x);b.g(new THREE.ConeGeometry(.14-.012*i,.2-.02*i,4),C.wh,p.x+Math.cos(an-PI/2)*(dk(.32+i*.12)+.03),p.y+Math.sin(an-PI/2)*(dk(.32+i*.12)+.03),0,0,0,an+PI,1,1,.25,GW2)}
   // Kopf, Maul, Barteln, Augen, Flossen
   const a=-1.05+PI/2,hx=Math.cos(a)*.95,hy=Math.sin(a)*.92+.2;b.orb(.3,C.wh,hx+.14,hy-.1,0,1.25,.72,1.05,GO2,16);b.g(new THREE.TorusGeometry(.17,.03,8,20,PI),C.wd,hx+.36,hy-.16,0,PI/2,0,-PI/2,1,1,1,[1.2,.55,.25]);
   for(const s of[-1,1]){b.orb(.05,C.wh,hx+.2,hy+.09,s*.2,1,1,.8,1,10);b.orb(.028,C.dk,hx+.23,hy+.1,s*.235);b.cylC(.016,.03,.62,C.wh,hx+.46,hy+.02,s*.3,s*.55,0,-1.0,7,GW2);b.cylC(.012,.02,.34,C.wh,hx+.38,hy-.32,s*.13,0,0,.35,6,GW);b.g(new THREE.ConeGeometry(.17,.42,5),C.wh,hx-.32,hy-.02,s*.4,s*1.2,0,.6,1,1,.3,GW2)}
   const e=-1.05+2.5+PI/2,ex=Math.cos(e)*.86,ey=Math.sin(e)*.92+.2;b.g(new THREE.ConeGeometry(.34,.5,5),C.wh,ex-.02,ey-.22,0,0,0,.25,1,1,.28,GW2);b.g(new THREE.ConeGeometry(.17,.36,4),C.wh,-.02,1.3,0,0,0,.25,1,1,.3,GW2)});
  // Elf kleine goldene Fische am Rand spucken Wasser zur Mitte
  for(let i=0;i<BR_;i++){const a=i/BR_*TAU+.14;B.sub(Math.sin(a)*2.0,.88,Math.cos(a)*2.0,a-PI/2,b=>{b.cyl(.09,.13,.2,C.sn,0,-.2,0,10,1);b.sub(0,.05,0,PI,q=>q.sub(0,0,0,0,z=>{z.blob(.13,C.wh,0,.02,0,1.6,.95,.6,GW2,.01,i,2);z.g(new THREE.ConeGeometry(.12,.18,4),C.wh,.25,.06,0,0,0,PI/2+.3,1,1,.35,GW);z.orb(.02,C.dk,-.13,.06,.06);z.orb(.02,C.dk,-.13,.06,-.06)}))})}
  B.boxC(1.1,.3,.05,C.wd,0,.36,2.13,-.1,0,0,[1.25,.95,.4],.03)}
 // Wasserstrahlen: Tropfen fliegen im Bogen vom Rand zur Mitte (InstancedMesh, nur solange der Brunnen zu sehen ist)
 let STR=null,strT=0,BO=null;const _m=new THREE.Matrix4(),_p=new THREE.Vector3(),_r=new THREE.Quaternion(),_s=new THREE.Vector3(),TR=7;
 function strahlen(dt){strT-=dt;if(strT<=0){strT=.6;BO=GAME.objects().find(o=>o.type==='d_fischbrunnen')||null}const da=BO&&WORLD.area==='hof'&&CORE.time().season!=='winter';if(!da){if(STR)STR.visible=false;return}
  if(!STR){STR=new THREE.InstancedMesh(new THREE.SphereGeometry(.05,7,5),new THREE.MeshLambertMaterial({color:0xd8f6ff,emissive:0x3a7f94,transparent:true,opacity:.82}),BR_*TR);STR.frustumCulled=false;STR.raycast=()=>{};WORLD.scene.add(STR)}STR.visible=true;const a0=(BO.rot|0)*PI/2;let n=0;
  for(let i=0;i<BR_;i++){const a=i/BR_*TAU+.14+a0;for(let k=0;k<TR;k++){const u=((uhr*.75+k/TR+i*.13)%1),r=1.8-1.25*u,y=.95+2.6*u*(1-u)-.4*u;_p.set(BO.x+Math.sin(a)*r,y,BO.z+Math.cos(a)*r);const s=(.8+.5*Math.sin(k*2+i))*(1-.25*u);_s.set(s,s*1.25,s);STR.setMatrixAt(n++,_m.compose(_p,_r,_s))}}STR.instanceMatrix.needsUpdate=true}

 /* ---------- KÖDER MACHEN: der Auftritt am Tisch ---------- */
 let uhr=0,KF=null,requis=false,MF=null;const kit=()=>KF||(KF=typeof TUN==='undefined'?{}:TUN._k()),rahmen=o=>{const a=(o.rot|0)*PI/2,k=Math.cos(a),s=Math.sin(a);return{a,P:(x,z)=>[o.x+x*k+z*s,o.z-x*s+z*k]}};
 function requisiten(){if(requis)return;requis=true;const RB=kit().RB,TG=[1.18,.98,.68];
  RB.kTeig=b=>{b.blob(.13,C.wh,0,0,0,1.15,.8,1,TG,.05,3,3)};RB.kKugel=b=>b.blob(.042,C.wh,0,0,0,1,.95,1,TG,.04,1,2);
  RB.kKolben=b=>{b.g(new THREE.LatheGeometry([[0,-.19],[.045,-.18],[.07,-.08],[.07,.05],[.045,.16],[0,.19]].map(q=>new THREE.Vector2(...q)),14),C.wh,0,0,0,0,0,0,1,1,1,[1.3,.88,.18]);for(let r=0;r<8;r++)for(let i=0;i<9;i++){const a=(i+(r%2)*.5)/9*TAU,y=-.14+r*.037,q=.068-.0+(-.02*Math.pow(Math.abs(y)/.19,2));b.orb(.019,C.wh,Math.sin(a)*q,y,Math.cos(a)*q,1,.9,1,(i+r)%3?[1.4,1,.24]:[1.22,.8,.16],6)}for(let i=0;i<5;i++)b.g(new THREE.ConeGeometry(.035,.2,5),C.lf,Math.sin(i*1.26)*.05,-.2,Math.cos(i*1.26)*.05,PI-.35*Math.cos(i*1.26),0,.35*Math.sin(i*1.26),1,1,.4,[1.1,1.25,.8])};
  RB.kKorn=b=>b.orb(.03,C.wh,0,0,0,1,1.15,.75,[1.4,1,.24],9);RB.kSchale=b=>b.g(new THREE.LatheGeometry([[0,0],[.1,.005],[.165,.09],[.175,.1],[.16,.1],[.095,.025],[0,.02]].map(q=>new THREE.Vector2(...q)),20),C.wh,0,0,0,0,0,0,1,1,1,[1.05,.75,.55]);
  RB.kMesser=b=>{b.boxC(.012,.055,.2,C.sl,0,0,.1,0,0,0,[1.5,1.55,1.6],.004);b.cylC(.019,.017,.13,C.wd2,0,.008,-.065,PI/2,0,0,8,[1.3,.8,.6])};
  for(let i=0;i<4;i++)RB['kFisch'+i]=b=>{const t=[.62,.74,.8],n=4-i;for(let k=0;k<n;k++)b.orb([.062,.066,.056,.036][3-k-(4-n)+0]||.05,C.wh,.03+k*.075,0,0,1.05,.62,.75,k%2?t:t.map(v=>v*.94),10);b.orb(.055,C.wh,-.05,0,0,1.1,.75,.8,[.52,.64,.7],10);b.g(new THREE.ConeGeometry(.055,.09,4),C.rd,.03+n*.075,0,0,0,0,PI/2,1,1,.4,[1,.6,.4]);b.orb(.012,C.dk,-.08,.035,.02)};
  RB.kStueck=b=>{b.cylC(.045,.045,.055,C.wh,0,0,0,0,0,PI/2,12,[1.15,.78,.68]);b.g(new THREE.TorusGeometry(.044,.009,5,14),C.wh,0,0,0,0,PI/2,0,1,1,1,[.6,.72,.78])};
  RB.kWurm=b=>{let q=null;for(let i=0;i<11;i++){const u=i/10,x=-.1+u*.2,y=.022*Math.sin(u*9),z=.03*Math.sin(u*7+1);b.orb(.017+(i===4||i===5?.004:0)-.006*Math.abs(u-.5),C.wh,x,y,z,1.2,1,1,i===4||i===5?[1.15,.68,.58]:[1.02,.5,.42],8)}};
  RB.kKiste=KISTE;RB.kMoehre=b=>{b.g(new THREE.ConeGeometry(.045,.24,10),C.wh,0,0,0,PI,0,0,1,1,1,[1.15,.5,.13]);for(let i=0;i<4;i++)b.boxC(.012,.13,.012,C.lf,Math.sin(i*1.6)*.02,.17,Math.cos(i*1.6)*.02,.2*Math.cos(i*1.6),0,-.2*Math.sin(i*1.6),1.2,.003)}}
 const back=(o,j)=>{const K=kit();if(!K.K||!K.I.AV.H||o.area!==WORLD.area)return null;requisiten();const R=rahmen(o),p=R.P(...STEHP);MF={o,j,R,k:j.rec,n:menge(o,KM[j.rec]),phase:'hin',t:0,x:p[0],z:p[1],w:0};return p},hatJ=j=>!!(MF&&MF.j===j);
 function rein(j){const M=MF,m=kit().I.AV.H.m;if(!M||M.j!==j)return true;if(Math.hypot(m.x-M.x,m.z-M.z)>.6){MF=null;return true}M.y0=M.R.a;M.sek=j.sec=5.6;j.anim='tun';M.phase='arbeit';return true}
 const dreh=()=>MF&&MF.phase==='arbeit'?{yaw:MF.y0}:null;
 const TEILE=['kTeig','kKugel','kKolben','kKorn','kSchale','kMesser','kFisch0','kFisch1','kFisch2','kFisch3','kStueck','kWurm','kKiste','kMoehre'];
 function ende2(){if(!MF)return;MF=null;const K=kit();for(const n of TEILE)K.weg_(n);K.K.wach(200)}
 function pose(H,t,w,ov){const M=MF;if(!M||M.phase!=='arbeit')return false;const a=berg(0,.35,5.1,5.5,t);ov[4]+=(.17+.03*Math.sin(t*(M.k==='k_teig'?6:3)))*a*w;ov[7]+=.2*a*w;ov[3+3]+=.02*Math.sin(t*2)*a*w;if(M.k==='k_teig'&&t<2.5){ov[0]-=.035*(.5+.5*Math.sin(t*7))*a*w}return true}
 // Ein Köder springt im Bogen in die Dose
 function flug(K,M,n,i,t,t0,x,y,z,dreh=0){const u=(t-t0)/.42;if(u<=0||u>=1){if(u>=1&&!(M.w>i)){M.w=i+1;laut('plop')}K.weg_(n,20+i,21+i);return u>=1}const p=M.R.P(mix(x,DO[0],u),mix(z,DO[1],u));K.stell(n,20+i,p[0],mix(y,TH+.2,u)+.34*Math.sin(u*PI),p[1],M.R.a+dreh+u*4,u*5,0,1);return false}
 function nach(H,dt){const M=MF;if(!M)return false;H.grp.updateMatrixWorld(true);const K=kit();if(M.phase!=='arbeit'||K.I.AV.anim!=='tun')return true;const t=M.t=Math.min(H.actT,M.sek),R=M.R,A=(n,i,x,y,z,ry=0,rx=0,rz=0,s=1)=>{const p=R.P(x,z);return K.stell(n,i,p[0],y,p[1],R.a+ry,rx,rz,s)},G=(q,x,y,z,w)=>{const p=R.P(x,z);K.greif(H,q,p[0],y,p[1],w)},[x,z]=TI,y=TH+.035,e=sst(5.1,5.45,t),an_=sst(.05,.35,t)*(1-e),je=2.1/M.n,t1=2.75;
  // rechte Hand der Figur liegt bei kleinerem x (sie guckt nach +z), also greif(…,1,…) mit x - …
  if(M.k==='k_teig'){const kn=berg(.3,.6,2.2,2.6,t),s=Math.sin(t*7),r=cl((t-t1)/(je*M.n),0,1),g=sst(0,.3,t)*(1-.92*r);if(g>.05){const m=A('kTeig',0,x,y+.085*g,z,t*.6*kn+s*.2*kn,0,0,g);m.scale.set(g*(1+.16*s*kn),g*(1-.24*s*kn),g*(1+.1*s*kn))}else K.weg_('kTeig');
   if(t<t1-.1){G(1,x-.14-.02*s,y+.15-.045*s*kn,z-.05+.04*Math.cos(t*7)*kn,an_);G(-1,x+.14+.02*s,y+.15-.045*s*kn,z-.05-.04*Math.cos(t*7)*kn,an_);if(Math.random()<dt*9*kn){const p=R.P(x+rr(-.2,.2),z+rr(-.12,.15));K.I.kruemel(p[0],y+.05,p[1],rr(-.2,.2),rr(.2,.5),rr(-.1,.2),rr(.02,.05),K.farbe(0xf6ead0),.7,1)}if(kn>.6&&M.kl!==Math.floor(t/.9)){M.kl=Math.floor(t/.9);laut('tipp')}}
   for(let i=0;i<M.n;i++){const t0=t1+i*je;if(t>t0-.02&&t<t0+je*.5){const v=(t-t0)/(je*.5),q=Math.sin(v*TAU*1.5)*.03;A('kKugel',i,x+.12,y+.055,z+.02+q,t*9,t*7);G(1,x+.04,y+.1,z-.02+q,an_);G(-1,x+.2,y+.07,z-.02-q,an_)}else{K.weg_('kKugel',i,i+1);if(t>=t0+je*.5)flug(K,M,'kKugel',i,t,t0+je*.5,x+.12,y+.06,z+.02)}}}
  else if(M.k==='k_mais'){const r=berg(.4,.7,3.0,3.3,t),s=Math.sin(t*11),fo=sst(0,.35,t);A('kSchale',0,x,TH+.03,z+.04);const cb=(1-sst(3.1,3.4,t))*fo;if(cb>.04)A('kKolben',0,x+.02+.02*s*r,y+.26,z-.02,PI/2,0,1.35,cb);else K.weg_('kKolben');
   const vo=Math.min(9,Math.floor(cl((t-.7)/2.3,0,1)*10));for(let i=0;i<9;i++)if(i<vo)A('kKorn',i,x+Math.sin(i*2.4)*.075*Math.sqrt(i/9+.1),TH+.07+.012*(i%3),z+.04+Math.cos(i*2.4)*.075*Math.sqrt(i/9+.1),i,i*2);else K.weg_('kKorn',i,i+1);
   if(t<3.2){G(-1,x+.17,y+.26,z-.03,an_);G(1,x-.06+.075*s*r,y+.32,z-.01,an_);if(r>.5&&Math.random()<dt*22){const p=R.P(x+rr(-.08,.08),z+.02);K.I.kruemel(p[0],y+.22,p[1],rr(-.12,.12),rr(-.1,.25),rr(-.05,.12),rr(.02,.03),K.farbe(0xf5c02e),.35,0)}if(r>.6&&M.kl!==Math.floor(t/.28)){M.kl=Math.floor(t/.28);laut('tipp')}}
   else{const u=sst(3.2,3.6,t);G(1,x-.17,TH+.12,z+.02,an_*u);G(-1,x+.17,TH+.12,z+.02,an_*u)}for(let i=0;i<M.n;i++)flug(K,M,'kKorn',i,t,3.5+i*.25,x,TH+.1,z+.04)}
  else if(M.k==='k_happen'){const S=[.75,1.35,1.95],n=S.filter(q=>t>q+.12).length,f=Math.min(3,n),fo=sst(0,.3,t);K.weg_('kFisch0');K.weg_('kFisch1');K.weg_('kFisch2');K.weg_('kFisch3');if(t<4.9)A('kFisch'+f,0,x+.12,y+.045,z+.02,PI,0,0,fo*(1-sst(4.6,4.9,t)));
   let hk=0;for(const q of S)hk=Math.max(hk,berg(q-.22,q-.05,q+.06,q+.2,t));const up=t<2.4?1:1-sst(2.4,2.7,t),mx=x+.1-.075*(4-f)+.02,my=y+.2-.15*hk+.02*Math.sin(t*4);if(up>.03){A('kMesser',0,mx,my,z-.02,0,-.45*hk+.25,0,1);G(1,mx-.01,my+.03,z-.1,an_*up)}else{K.weg_('kMesser')}G(-1,x+.17,y+.1,z-.02,an_*(1-sst(4.4,4.8,t))*.9);
   S.forEach((q,i)=>{if(t>q&&M.kl!==i&&!(M.kl>i)){M.kl=i;laut('klopf')}});for(let i=0;i<M.n;i++){const da=t>S[i%3]+.12,t0=2.8+i*(M.n>3?.42:.55);if(da&&t<t0)A('kStueck',i,x-.2-(i%2)*.09+.06,y+.03,z+.1-.07*i,i*.7,0,0,1);else K.weg_('kStueck',i,i+1);flug(K,M,'kStueck',i,t,t0,x-.15,y+.04,z+.05)}}
  else{const fo=sst(0,.3,t)*(1-sst(5.1,5.4,t));if(fo>.03)A('kKiste',0,x-.02,TH,z+.02,0,0,0,fo);else K.weg_('kKiste');
   for(let i=0;i<2;i++){const t0=.35+i*.4,v=cl((t-t0)/.4,0,1),v2=1-sst(1.35,1.7,t);if(t>.1&&v2>.03)A('kMoehre',i,x-.12+i*.2,mix(y+.55,TH+.33,v*v),z-.02,i,PI*0+.1,.25-i*.4,v2);else K.weg_('kMoehre',i,i+1)}
   for(let i=0;i<M.n;i++){const t0=1.75+i*(3/M.n),gr=.32,u=cl((t-t0)/gr,0,1),v=cl((t-t0-gr)/gr,0,1),s=i%2?-1:1;if(t>=t0&&t<t0+2*gr){const hy=v?TH+.24+.3*v:TH+.42-.2*Math.sin(u*PI/2),hx=x-.02+s*-.1;G(s,hx,hy,z-.03,an_);G(-s,x-.02+s*.24,TH+.26,z-.02,an_*.8);if(u>.5&&Math.random()<dt*24){const p=R.P(hx+rr(-.06,.06),z);K.I.kruemel(p[0],TH+.3,p[1],rr(-.5,.5),rr(.5,1.1),rr(-.2,.4),rr(.018,.03),K.farbe(0x5a3a26),.5,0)}if(v)A('kWurm',i,hx,hy-.05,z,t*3,.6*Math.sin(t*22),.5*Math.sin(t*17));if(u>.6&&M.kl!==i){M.kl=i;laut('rupf')}}else{K.weg_('kWurm',i,i+1);if(t>=t0+2*gr)flug(K,M,'kWurm',i,t,t0+2*gr,x-.02-s*.1,TH+.5,z)}}
   if(t<1.7){G(1,x-.14,mix(y+.6,TH+.45,sst(.35,.75,t)),z-.04,an_*(1-sst(1.4,1.7,t)));G(-1,x+.1,mix(y+.6,TH+.45,sst(.75,1.15,t)),z-.04,an_*(1-sst(1.4,1.7,t)))}}
  return true}
 function update(dt){if(!an())return;uhr+=dt;strahlen(dt);rute();const K=kit();if(!K.K||!K.I.AV.H||!MF)return;const q=GAME.queue,da=q&&q.includes(MF.j)&&!MF.j.cancel;if(!da||MF.phase==='arbeit'&&K.I.AV.anim!=='tun'&&(MF.t>.3||MF.j.booked)||K.I.wohnt()||WORLD.area!=='hof')ende2();else K.K.wach(80)}
 // Goldene Angel: eine goldene Hülle um die Rute in der Hand
 let RU=null;function rute(){const H=kit().I&&kit().I.AV.H;if(!H||!H.B.rod)return;const soll=!!st().rute;if(soll&&(!RU||RU.parent!==H.B.rod)){if(RU&&RU.parent)RU.parent.remove(RU);const g=new THREE.CylinderGeometry(.014,.03,2.06,8);g.translate(0,1.03,0);const v=new THREE.Vector3(0,Math.cos(1),Math.sin(1)).applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(-1.05,0,.25)).invert());g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),v));RU=new THREE.Mesh(g,new THREE.MeshLambertMaterial({color:0xffcf3a,emissive:0x8a5a00}));RU.raycast=()=>{};H.B.rod.add(RU)}if(RU)RU.visible=soll}

 /* ---------- TESTHOF ---------- */
 const test={dose(){const s=st();for(const q of KO)s.dose[q.k]=Math.max(3,Math.floor(platz()/4));s.an=s.an||'k_wurm'},pracht(){testMed=testMed===3?null:3;return testMed===3},buch(){const s=st();for(const f of L){const G=grenzen(f);s.buch[f.k]={n:9,g:G[3]*1.03,m:[4,3,1,1]}}s.rute=1;s.brunnen=1},leer(){GAME.S.fi={dose:{},an:'',buch:{},pech:0,wurf:0};testMed=null;testK=null},fisch(k){testK=k||null},med(m){testMed=m}};
 return{lern,saison,daten,spiel,an_,gleich,an,bild,L,KO,jetzt,chancen,ziehen,wiegen,wurf,kennt,seltenAuf,actions,check,einsatz,book,card,karte,buchKnopf,waehl,fenster,med,kg,grenzen,spielAn,spielAus,get laeuft(){return!!SP},haus,brunnen,HOEHE,back,hat:hatJ,rein,dreh,pose,nach,update,test,steg,platz,drin,_dbg:{get SP(){return SP},schritt,karteZu,tipp,get MF(){return MF}}}})();
