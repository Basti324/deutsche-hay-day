/* FUTTER: Futtermühle und Füttern (seit 24.12.2026 in allen Versionen).
   Ablauf im Gehege: hungrig → füttern → Runde läuft → einsammeln → hungrig. Eine Portion je Tier und Runde. Ohne Futter passiert einfach nichts.
   Spielstand je Gehege (S.obj[id]): satt = so viele Stücke gibt diese Runde noch, fg = wann zuletzt gefressen wurde. Je Mühle: rec, end wie beim Backhaus.
   game.js:  daten() Waren, Rezepte, Gebäude; spiel() bekommt die Spielregeln gereicht; tick/view/marker/actions/check/einsatz/book/card.
   world.js: haus() Futtermühle in fünf Stufen, trog() Tröge in den Gehegen, zeig() was gerade im Trog liegt.
   tun.js:   back/rein/pose/nach Auftritt an der Mühle, ART f_… Auftritt im Gehege, update() Tiere am Trog und laufende Räder.
   chars.js: fressen() Kopfbewegung beim Fressen. */
const FUTTER=(()=>{
 const PI=Math.PI,TAU=PI*2,cl=(v,a,b)=>v<a?a:v>b?b:v,mix=(a,b,t)=>a+(b-a)*t,sst=(a,b,t)=>{t=cl((t-a)/(b-a),0,1);return t*t*(3-2*t)},rr=(a,b)=>a+Math.random()*(b-a),
  berg=(a,b,c,d,t)=>sst(a,b,t)*(1-sst(c,d,t)),wi=d=>Math.atan2(Math.sin(d),Math.cos(d));
 const laut=(n,v)=>{if(typeof LIFE!=='undefined')LIFE.play(n,v)};
 const HY=0,HZ=1,TP=4,TY=5,TR=6,NP=7,NY=8,NR=9,LLP=14,LRP=15,LLA=16,LRA=17;
 const C={wh:0,dk:1,br:2,rf:3,sl:4,wd:5,wd2:6,gn:7,gr:8,lf:9,st:10,so:11,sn:12,gl:13,sk:14,rd:15};
 const SORTE={huehner:'huehnerfutter',kuehe:'kuhfutter',schweine:'schweinefutter',trueffel:'trueffelfutter'},NR_={weizen:0,huehnerfutter:0,kuhfutter:1,schweinefutter:2,trueffelfutter:3};
 const BAND=[[1.35,.92,.2],[.42,.62,.95],[1.1,.52,.56],[.62,.42,.86]],KORN=[0xe9b93f,0xa9b04e,0xc58a4c,0x8f5a30];

 /* ---------- WAREN, REZEPTE, GEBÄUDE ---------- */
 /* in = Zutaten, out = Säcke je Mahlgang, beides je Stufe der Mühle (1 bis 5; null = diese Stufe kann es noch nicht). Eine Portion = ein Sack je Tier und Runde.
    Gerechnet mit den mittleren Preisen: Futter kostet 13 bis 24 % von dem, was das Tier in der Runde bringt (Ei 11, Milch 15, Speck 30, Trüffel 60 bis 90 Taler).
    Geschmack: Hühner mögen Körner, Kühe eigentlich Gras und Rüben, Schweine gekochte Kartoffeln mit Schrot, Trüffelschweine Eicheln und Kastanien (bei uns Haselnüsse und Äpfel). */
 function daten(D){if(D.futter)return;const W=(k,name,p)=>{D.items[k]={name,one:'Sack '+name,many:'Säcke '+name,price:p,xp:1,art:'der',src:'Futtermühle'};D.order.push(k)};
  W('huehnerfutter','Hühnerfutter',[2,3]);W('kuhfutter','Kuhfutter',[3,5]);W('schweinefutter','Schweinefutter',[5,7]);W('trueffelfutter','Trüffelfutter',[10,14]);
  const F=(k,st,time,xp,zu,out,busy)=>{const name=D.items[k].name,L=[];for(let i=0;i<5;i++)L.push(i<st-1?null:Object.fromEntries(Object.entries(zu).map(([z,n])=>[z,n[i-st+1]])));return[k,{item:k,name,st,lv:1,in:L,out:Array(st-1).fill(0).concat(out),time,xp,busy,ready:`Das ${name} ist fertig!`}]};
  D.futter=Object.fromEntries([
   F('huehnerfutter',1,60,2,{weizen:[4,5,6,7,8]},[6,8,10,12,16],'Der Weizen wird geschrotet'),
   F('kuhfutter',2,90,3,{moehre:[4,5,6,7],weizen:[4,5,5,6]},[8,10,12,16],'Möhren und Weizen werden gemischt'),
   F('schweinefutter',3,120,4,{kartoffel:[8,10,12],weizen:[6,6,8]},[10,12,16],'Gekochte Kartoffeln und Weizen werden gestampft'),
   F('trueffelfutter',4,150,6,{haselnuss:[6,8],apfel:[5,6]},[6,8],'Haselnüsse und Äpfel werden grob gehackt')]);
  D.types.futtermuehle={act:['mahlen:<sorte>','saecke'],kind:'muehle',name:'Futtermühle',verb:'mahlen',done:'gemahlen',anim:'backen',sec:2.2,mul:[1,1,.85,.75,.6],add:[0,0,0,0,0],ripe:'Futter fertig',
   sub:'Hier wird aus deiner Ernte Futter für die Tiere',
   up:[{lv:4,n:2,taler:110,items:{holz:5,stein:2},eff:'Neu: Kuhfutter, 8 Säcke je Mahlgang',zeit:180},{lv:6,n:6,taler:320,items:{holz:9,stein:4},eff:'Neu: Schweinefutter, 10 Säcke, der Wind mahlt mit',zeit:600},{lv:13,n:16,taler:1500,items:{holz:18,stein:12},eff:'Neu: Trüffelfutter, 12 Säcke, schneller',zeit:2700},{lv:17,n:32,taler:4500,items:{holz:28,stein:20},eff:'16 Säcke je Mahlgang, am schnellsten',zeit:7200}]};
  D.foot.futtermuehle=[5,4.4,HOEHE[1]];D.standOff.futtermuehle=.9;D.icons.futtermuehle='s-futtermuehle';
  const G=D.shop.find(c=>c.items.some(i=>i.key==='ofen'));if(G)G.items.push({key:'futtermuehle',type:'futtermuehle',name:'Futtermühle',price:45,step:0,lv:2,time:60,max:[[2,1]],xp:8,desc:'Macht aus deiner Ernte Futter für die Tiere. Mit jeder Stufe kommt eine Sorte dazu, und aus dem kleinen Mahlwerk wird eine Windmühle.'})}

 /* ---------- SPIELREGELN (c = was game.js herreicht) ---------- */
 let c=null;const spiel=x=>{c=x};
 /* Sanfter Start (Probe, 27.12.2026): Die Futtermühle kommt erst mit Level 4. Solange keine steht, picken die Hühner Weizen, ein Bund je Huhn und Runde (DATA.koerner, gesetzt in probe.js) */
 const futterart=o=>o.type==='huehner'&&DATA.koerner&&c.have('huehnerfutter')<1&&!c.muehle()?'weizen':SORTE[o.type];
 const S=()=>c.S(),tierDa=o=>!!SORTE[o.type]&&c.TY(o).kind==='tier',stufe=o=>Math.max(1,Math.min(5,S().obj[o.id].stars||1)),ertrag=(o,r)=>r.out[Math.max(stufe(o),r.st)-1],zutat=(o,r)=>r.in[Math.max(stufe(o),r.st)-1];
 // Alter Spielstand ohne Futter: Was gerade läuft, läuft zu Ende
 function satt(o,s){if(s.satt==null){s.satt=c.tierN(o)?Math.max(0,c.tierMax(o)-(s.ready|0)):0;s.sn=c.tierN(o)}return s.satt}
 const hunger=(o,s)=>tierDa(o)&&o.state==='ok'&&!c.locked(o)&&!s.up&&c.tierN(o)>0&&satt(o,s)<=0&&s.ready<1;
 // Neu gekaufte Tiere kommen satt an: Ihre erste Runde läuft ohne Futter, damit man am Anfang nicht feststeckt
 function tick(o,s,t,n,mx,ev,ch){satt(o,s);if(s.sn==null)s.sn=n;if(n>s.sn){if(s.satt<=0){s.acc=0;s.last=t}s.satt=Math.min(mx,s.satt+(n-s.sn)*c.TY(o).perAnimal)}s.sn=n;if(s.ready>=mx){s.ready=mx;s.satt=0}if(s.satt<=0){s.satt=0;s.acc=0;s.last=t;return}
  s.acc+=c.dayMs(s.last,t);s.last=t;while(s.acc>=ev&&s.satt>0){const m=Math.min(n,s.satt);s.satt-=m;if(!ch||Math.random()<ch)s.ready=Math.min(mx,s.ready+m);s.acc-=ev}
  if(s.satt<=0||s.ready>=mx){s.satt=0;s.acc=0;if(s.ready<1)s.ready=1}}   // jede Runde bringt wenigstens ein Stück, auch beim Trüffelsuchen
 /* EIN TROG FÜR ALLE: Im Trog ist Platz für einen Sack je Tier. Jeder Sack gibt immer gleich viel (perAnimal), egal wie viele Tiere davon fressen.
    Nachfüllen geht jederzeit, solange Platz ist: liegt schon Futter drin oder wartet noch Fertiges, passt entsprechend weniger hinein. Eine laufende Runde fängt dabei nicht von vorn an. */
 const per=o=>c.TY(o).perAnimal,platz=(o,s)=>Math.max(0,Math.floor((c.tierMax(o)-Math.max(0,s.ready|0)-Math.max(0,satt(o,s)))/per(o)+1e-9));
 const offen=(o,s)=>tierDa(o)&&o.state==='ok'&&!c.locked(o)&&!s.up&&c.tierN(o)>0&&platz(o,s)>0;
 const saeckeT=(n,k)=>k==='weizen'?n+' Weizen':n===1?'1 Sack':n+' Säcke';
 // zweiter Knopf neben „Speck holen“ und Co.
 function dazu(o,s){if(!offen(o,s))return[];const k=futterart(o),p=platz(o,s),h=c.have(k),m=h>0?Math.min(p,h):p;return[{key:'fuettern',label:saeckeT(m,k)+' nachfüllen',job:c.TY(o).animal+' füttern',kind:'fuettern',anim:'saeen',sec:2,energy:0,n:0,icon:k,items:{[k]:m}}]}
 function view(o,v,s,t){if(tierDa(o)){v.hungrig=hunger(o,s);v.trog=c.tierN(o)?Math.min(1,Math.ceil(Math.max(0,satt(o,s))/per(o))/c.tierN(o)):0;return}
  if(o.type!=='futtermuehle')return;o.h=HOEHE[s.stars||1];/* danach richten sich Symbol und Antippen */const st=o.state==='ok'?c.ovenState(o,t):'frei';v.busy=st==='backt';v.ready=st==='fertig';v.recipe=s.rec||null;v.locked=c.locked(o);v.lv=o.lv||1;
  const r=DATA.futter[s.rec];v.out=r?ertrag(o,r):0;v.progress=r?Math.floor(cl(1-c.ofenRest(o,t)/(r.time*1000*c.mul(o)),0,1)*40)/40:0}
 function marker(o,s,t){if(o.type==='futtermuehle'){const st=c.ovenState(o,t);if(st==='fertig')return{icon:'hand',text:null,ready:true,item:s.rec};if(s.up)return undefined;return st==='backt'?{icon:'uhr',text:CORE.rest(c.ofenRest(o,t)/1000),ready:false,item:s.rec}:null}
  if(tierDa(o)&&hunger(o,s)&&c.isDay(t)){const k=futterart(o);return{icon:k,text:null,ready:c.have(k)>0,item:k}}return undefined}
 // Gibt es eine Mühle, die diese Sorte schon mahlen kann?
 const kann=k=>GAME.objects().some(q=>q.type==='futtermuehle'&&S().obj[q.id]&&stufe(q)>=DATA.futter[k].st);
 function actions(o,s){if(o.type==='futtermuehle'){const r=DATA.futter[s.rec];if(r)return[{key:'saecke',label:'Säcke abholen',job:r.name+' abholen',kind:'saecke',anim:'sammeln',sec:1.6,energy:0,item:r.item,n:ertrag(o,r),icon:r.item,rec:s.rec}];
   return Object.keys(DATA.futter).map(k=>{const q=DATA.futter[k];return{key:'mahlen:'+k,label:q.name,job:q.name+' mahlen',kind:'mahlen',anim:'backen',sec:2.2,energy:1,item:q.item,n:0,icon:k,rec:k,items:zutat(o,q),out:ertrag(o,q)}})}
  if(!tierDa(o)||!hunger(o,s))return null;const k=futterart(o),n=c.tierN(o),h=c.have(k),m=h>0?Math.min(n,h):n,L=[{key:'fuettern',label:saeckeT(m,k)+' füttern',job:c.TY(o).animal+' füttern',kind:'fuettern',anim:'saeen',sec:2,energy:0,n:0,icon:k,items:{[k]:m}}];
  if(h<n&&k!=='weizen')L.push({key:'zurmuehle',label:c.muehle()?kann(k)?'Zur Futtermühle':'Futtermühle ausbauen':'Futtermühle bauen',panel:'muehle'});return L}
 function check(j,o,s,t){if(j.kind==='fuettern'){const k=futterart(o);if(!offen(o,s))return{ok:false,msg:'Der Trog ist noch voll.',why:'Trog ist voll'};if(!c.isDay(t))return{ok:false,msg:`Die ${c.TY(o).animal} schlafen. Füttern kannst du ab 6 Uhr.`,why:'Schlafen, ab 6 Uhr'};if(c.have(k)<1)return{ok:false,msg:k==='weizen'?'Du hast keinen Weizen mehr. Der wächst auf deinem Feld.':`Du hast kein ${DATA.items[k].name} mehr. In der Futtermühle machst du neues.`,why:'Kein Futter da'}}
  if(j.kind==='mahlen'){const r=DATA.futter[j.rec];if(s.up)return{ok:false,msg:'Die Futtermühle wird gerade ausgebaut. Danach mahlt sie wieder.',why:'Wird ausgebaut'};if(s.rec)return{ok:false,msg:'In der Mühle ist schon etwas.',why:'Mühle belegt'};if(stufe(o)<r.st)return{ok:false,msg:`${r.name} kannst du mahlen, sobald die Futtermühle Stufe ${r.st} hat.`,why:'Ab Stufe '+r.st};const m=c.missing(zutat(o,r));if(m)return{ok:false,msg:'Noch nötig: '+c.list(m)+'.',why:'Noch nötig: '+c.list(m)}}
  if(j.kind==='saecke'&&c.ovenState(o,t)!=='fertig')return{ok:false,msg:'Es ist noch nichts fertig.',why:'Noch nicht fertig'};return null}
 // Was die Aufgabe kostet. Geht das Spiel mittendrin zu, legt game.js es beim Laden zurück (S.vor)
 function einsatz(j,o){if(j.kind==='mahlen')return{...zutat(o,DATA.futter[j.rec])};if(j.kind==='fuettern'){const k=futterart(o);j.fn=Math.max(1,Math.min(platz(o,S().obj[o.id]),c.have(k)));return{[k]:j.fn}}return null}
 function book(j,o,s,t){if(j.kind==='fuettern'){const T=c.TY(o);const rest=Math.max(0,satt(o,s));s.satt=rest+Math.max(1,j.fn||c.tierN(o))*T.perAnimal;if(!rest){s.acc=0;s.last=t}s.fg=t;c.count('fuettern',1);c.float(o.id,'Mahlzeit!',futterart(o));if(!rest)c.addXp(1,o.id);if(!FR[o.id])frissLos(o.id,1.2);return true}
  if(j.kind==='mahlen'){const r=DATA.futter[j.rec];s.rec=j.rec;s.end=t+(s.dau=r.time*1000*c.mul(o));c.float(o.id,'In der Mühle',r.item);return true}
  if(j.kind==='saecke'){const r=DATA.futter[s.rec];if(!r)return true;const n=Math.min(ertrag(o,r),c.free());s.rec=null;s.end=0;s.n++;c.count('mahlen',1);if(n>0){c.give({[r.item]:n});c.float(o.id,'+'+n,r.item)}c.addXp(r.xp+c.meiXp(o,r.xp),o.id);c.meiNeu(o);return true}return false}
 const HT={huehner:'Die Hühner haben Hunger und warten auf ihre Körner.',kuehe:'Die Kühe haben Hunger. Der Trog ist leer.',schweine:'Die Bentheimer haben Hunger und stupsen gegen den Trog.',trueffel:'Mit leerem Bauch sucht hier niemand Trüffel. Die Schweine haben Hunger.'},
  FT={huehner:'Die Hühner picken gerade.',kuehe:'Die Kühe fressen gerade.',schweine:'Die Bentheimer schmatzen gerade.',trueffel:'Die Schweine fressen sich satt. Trüffel finden sie danach selbst.'};
 // Gesperrte Sorten stehen nicht als Knopf in der Karte, sondern oben bei „Kommt mit dem Ausbau“
 function card(k,o,s,t){if(o.type==='futtermuehle'&&k.actions)k.actions=k.actions.filter(a=>{const m=/^mahlen:(.+)/.exec(a.key);return!m||stufe(o)>=DATA.futter[m[1]].st});
  for(const a of k.actions||[]){const m=/^mahlen:(.+)/.exec(a.key);if(m)a.icon=m[1];else if(a.key==='fuettern')a.icon=futterart(o);else if(a.key==='saecke'&&s.rec)a.icon=s.rec;else if(a.key==='zurmuehle')a.icon='s-futtermuehle'}
  if(o.type==='futtermuehle'){k.sub=c.TY(o).sub;if(c.locked(o))return;const st=c.ovenState(o,t);if(st==='frei'){k.status='Die Mühle steht bereit. Welches Futter brauchst du?';const A=(k.actions||[]).filter(a=>/^mahlen:/.test(a.key));if(A.length===1){k.status='Die Mühle steht bereit.';k.need=A[0].need;k.get=A[0].get;A[0].label+=' mahlen'}else k.need=k.get=null}
    else{const r=DATA.futter[s.rec],tot=r.time*1000*c.mul(o),l=c.ofenRest(o,t);if(st==='fertig')k.status=r.ready+' Die Säcke stehen vor der Mühle.';else{k.status=r.busy+', noch '+CORE.rest(l/1000);k.left=Math.ceil(l/1000);k.progress=1-l/tot}}
    {const st=stufe(o),A=Object.keys(DATA.futter);k.vorrat=A.filter(q=>st>=DATA.futter[q].st||c.have(q)).map(q=>[q,c.have(q)]);k.gesperrt=A.filter(q=>st<DATA.futter[q].st).map(q=>[q,DATA.futter[q].name,'Ab Stufe '+DATA.futter[q].st])}if(s.up)k.status='Wird gerade ausgebaut. '+(s.rec?st==='fertig'?'Die fertigen Säcke kannst du noch abholen.':'So lange steht das Mahlwerk still.':'So lange steht die Mühle still.');return}
  if(!tierDa(o)||c.locked(o)||!c.tierN(o)||s.up)return;const n=c.tierN(o),q=futterart(o),h=c.have(q);
  {const l=Math.max(0,satt(o,s));k.trog={k:q,voll:Math.min(n,Math.ceil(l/per(o))),max:n,item:c.TY(o).item,je:per(o),wort:o.type==='huehner'?'Im Futterkasten':'Im Trog'}}
  if(hunger(o,s)){k.hungrig=true;k.left=k.progress=null;if(!c.isDay(t)){k.status='Die Tiere schlafen. Morgens ab 6 Uhr haben sie Hunger.';return}k.status=HT[o.type]+(h>=n?'':h?` Du hast erst ${saeckeT(h,q)}. Mehr kannst du jederzeit nachfüllen.`:` Es fehlt ${DATA.items[q].name}.`);k.get={[c.TY(o).item]:Math.min(n,h||n)*per(o)};return}
  if(satt(o,s)<=0){k.left=k.progress=null;if(s.ready<c.tierMax(o))k.status=k.status.replace(/!$/,'')+(/[.!…]$/.test(k.status)&&!/…$/.test(k.status)?'':'.')+' Der Trog ist leer.'}
  else if(s.ready<1&&c.isDay(t)&&t-(s.fg||0)<12000)k.status=FT[o.type]}
 // Testhof: Vorrat auffüllen, alle Tiere hungrig machen
 function auffuellen(n=99){for(const k in DATA.futter){const h=c.have(k);if(h<n)c.give({[k]:n-h})}for(const k of['weizen','moehre','kartoffel','haselnuss','apfel']){const h=c.have(k);if(h<n)c.give({[k]:n-h})}}
 function hungrig(){let n=0;for(const o of GAME.objects()){const s=S().obj[o.id];if(tierDa(o)&&s&&c.tierN(o)){s.ready=0;s.acc=0;s.satt=0;frissEnde(o.id);n++}}return n}

 /* ---------- FUTTERMÜHLE (Vorderseite +z). Links vorn das Mahlwerk, rechts vorn stehen die Säcke, hinten das Haus ---------- */
 const MW=[-1.12,.78],SACK=[-1.12,1.72],RK=[-.5,.9,.78],REIHE=[[1.05,1.0],[1.55,.82],[2.02,1.05],[1.28,1.46],[1.8,1.5],[.72,1.5],[1.03,1.93],[1.55,1.95],[2.08,1.94]],SICHT=n=>Math.min(n,10),STEH=[.08,.84],STEH2=[-.36,1.74];
 // Sack: Bauch aus einer gedrehten Kurve, oben zugebunden mit farbigem Band. auf = offen, dann sieht man das Korn
 function sackForm(b,nr,auf,sc=1){const P=(L,p,t,x=0,y=0,z=0)=>b.g(new THREE.LatheGeometry(L.map(q=>new THREE.Vector2(q[0]*sc,q[1]*sc)),18),p,x,y,z,0,0,0,1,1,.86,t),t=[1,.88,.66];
  if(!auf){P([[0,0],[.17,.005],[.225,.05],[.24,.16],[.225,.3],[.17,.42],[.075,.49],[.062,.52],[.1,.585],[.085,.6],[0,.565]],C.wh,t);b.g(new THREE.TorusGeometry(.072*sc,.022*sc,6,16),C.wh,0,.508*sc,0,PI/2,0,0,1,1,1,BAND[nr]);for(const q of[-1,1])b.orb(.045*sc,C.wh,q*.05*sc,.5*sc,.075*sc,1.3,.75,.6,BAND[nr],8)}
  else{P([[0,0],[.17,.005],[.225,.05],[.24,.16],[.23,.3],[.215,.42],[.235,.455],[.222,.47],[.2,.44]],C.wh,t);b.g(new THREE.SphereGeometry(.2*sc,14,8,0,TAU,0,PI/2),C.wh,0,.4*sc,0,0,0,0,1,.42,.86,KT[nr]);for(let i=0;i<9;i++)b.orb(.022*sc,C.wh,Math.cos(i*2.4)*.05*Math.sqrt(i)*sc,(.482-.006*i)*sc,Math.sin(i*2.4)*.043*Math.sqrt(i)*sc,1.2,.8,1,KT[nr].map(v=>v*(i%2?1.18:.86)),6)}
  // Zeichen auf dem Bauch: Farbfleck im Ton des Bandes
  b.g(new THREE.SphereGeometry(.095*sc,14,10),C.wh,0,.24*sc,.152*sc,0,0,0,1,1,.5,BAND[nr])}
 const KT=[[1.15,.84,.3],[.82,.84,.38],[.9,.6,.32],[.6,.38,.2]];
 // Mahlwerk: gemauerter oder hölzerner Fuß, runder Bottich mit den Steinen, Trichter, Auslauf nach vorn
 function mahlwerk(B,L){const[x,z]=MW,ho=[1.06,.88,.62];
  if(L===1){for(const u of[-1,1])for(const v of[-1,1])B.boxC(.12,.54,.12,C.wd2,x+u*.36,.26,z+v*.33,v*.08,0,-u*.08,1.05,.02);B.box(.98,.09,.9,C.wd,x,.5,z,0,ho,.03);B.box(.86,.06,.78,C.wd2,x,.16,z,0,1,.02)}
  else{B.cyl(.53,.55,.52,C.sn,x,0,z,18,[1.06,.98,.88]);for(let j=0;j<4;j++)for(let i=0;i<13;i++){const a=(i+(j%2)*.5)/13*TAU,R=.555-j*.005,k=.82+zuf()*.34;B.boxC(TAU*R/13-.024,.106,.07,C.wh,x+Math.sin(a)*R,.065+j*.128,z+Math.cos(a)*R,0,a,0,ZIEGEL(k,zuf()),.012)}for(let r=0;r<2;r++)for(let i=0;i<11;i++){const a=(i+(r%2)*.5)/11*TAU;B.boxC(.27,.18,.03,C.br,x+Math.sin(a)*.565,.14+r*.23,z+Math.cos(a)*.565,0,a,0,(i*7+r*3)%4?[1.02,.93,.87]:[.84,.76,.72],.01)}B.cyl(.62,.62,.08,C.sn,x,.51,z,20,[.98,.94,.86])}
  B.sub(0,-.18,0,0,B=>{// Bottich aus Dauben mit zwei Reifen, oben die Steine
  B.cyl(.44,.46,.38,C.wd,x,.77,z,20,ho);for(let i=0;i<16;i++){const a=i/16*TAU;B.boxC(.165,.38,.025,C.wd,x+Math.sin(a)*.452,.96,z+Math.cos(a)*.452,0,a,0,ho.map(v=>v*(i%3?1.03:.88)),.008)}for(const y of[.84,1.08])B.g(new THREE.TorusGeometry(.468,.018,6,28),C.dk,x,y,z,PI/2,0,0,1,1,1,1.3);
  B.cyl(.4,.41,.09,C.sn,x,1.15,z,20,[.92,.9,.86]);B.cyl(.13,.13,.05,C.dk,x,1.235,z,12,.7);
  // Trichter auf vier Beinen
  const h=1.32;B.g(new THREE.CylinderGeometry(.42,.12,.32,4,1,true),C.wd,x,h+.16,z,0,PI/4,0,1,1,1,ho.map(v=>v*1.06));{const g=new THREE.CylinderGeometry(.395,.1,.31,4,1,true);g.scale(-1,1,1);B.g(g,C.wd2,x,h+.165,z,0,PI/4,0,1,1,1,[.9,.76,.58])}
  for(const[u,v,w]of[[0,1,0],[0,-1,0],[1,0,1],[-1,0,1]])B.boxC(w?.05:.64,.06,w?.64:.05,C.wd2,x+u*.3,h+.32,z+v*.3,0,0,0,1.15,.015);for(const u of[-1,1])for(const v of[-1,1])B.boxC(.045,.4,.045,C.wd2,x+u*.27,1.33,z+v*.27,v*.12,0,-u*.12,1,.01);B.cyl(.07,.06,.12,C.wd2,x,1.24,z,10,.95);
  // Auslauf nach vorn
  B.boxC(.24,.04,.62,C.wd,x,.75,z+.72,.42,0,0,ho,.01);for(const q of[-1,1])B.boxC(.035,.13,.62,C.wd2,x+q*.12,.8,z+.72,.42,0,0,1.05,.01)});
  for(const q of[-1,1])B.boxC(.05,.46,.05,C.wd2,x+q*.16,.23,z+.8,0,0,0,1,.01);
  B.cylC(.03,.03,.34,C.dk,RK[0]-.05,RK[1],z,0,0,PI/2,8,1.2);B.boxC(.1,.24,.22,C.wd2,RK[0]-.13,RK[1]-.05,z,0,0,0,1,.02)}
 /* Der Turm ist achteckig. M0 = Mitte, AU = halbe Breite unten, Seite 0 zeigt nach vorn, dann rechts herum in 45-Grad-Schritten.
    Je Stufe: yt = Oberkante Turm, at = halbe Breite dort, kb/kh/kl = halbe Breite, Höhe und halbe Länge der Haube, hub = Höhe der Nabe, zn = Nabe vor der Mitte, r = Länge der Flügel */
 const M0={x:.1,z:-1.1},AU=1.1,YB=2.9,YU=3,W8=Math.PI/8,CO=Math.cos(W8),TA=Math.tan(W8),NEIG=8*PI/180;
 const TURM={3:{yt:4.2,at:.86,kb:.9,kh:.98,kl:.86,hub:4.7,zn:1.36,r:1.66},4:{yt:4.75,at:.8,kb:.88,kh:1.04,kl:.9,hub:5.27,zn:1.42,r:2.02},5:{yt:5.62,at:.72,kb:.86,kh:1.1,kl:.94,hub:6.17,zn:1.48,r:2.3}},HOEHE=[0,3.4,4,6.1,7,8.2];
 const breit=(T,y)=>mix(1.03,T.at,(y-YU)/(T.yt-YU));   // halbe Breite des Turms in dieser Höhe
 const RY=()=>2.36,RZ=.2,ROSE=T=>({x:M0.x,y:T.hub+1.12,z:M0.z-T.kl-.5,w:1.0});
 const HELL=[1.2,1.05,.82],HOLZ=[1.04,.88,.66],DUNK=[.9,.85,.82];
 // Achteck mit flachen Seiten, Maße von Seite zu Seite
 const okt=(ao,au,h,offen)=>{const g=new THREE.CylinderGeometry(ao/CO,au/CO,h,8,1,!!offen).rotateY(W8).toNonIndexed();g.computeVertexNormals();return g};
 const seite=(B,k,fn)=>B.sub(M0.x,0,M0.z,k*PI/4,fn),ort=(k,a,q=0)=>{const w=k*PI/4;return[M0.x+Math.sin(w)*a+Math.cos(w)*q,M0.z+Math.cos(w)*a-Math.sin(w)*q]};
 // Teil frei gedreht einsetzen
 const frei3=(B,fn,x,y,z,rx=0,ry=0,rz=0)=>{const b=new B.constructor(false);fn(b);const g=b.geo();g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz,'YXZ')),new THREE.Vector3(1,1,1)));B.list.push(g)};
 // Schindel: Brettchen mit runder Unterkante, 1 breit und 1 hoch, Oberkante bei 0
 let SF=null;const schForm=()=>{if(SF)return SF;const s=new THREE.Shape();s.moveTo(-.48,0);s.lineTo(-.48,-.72);s.quadraticCurveTo(-.46,-1,0,-1);s.quadraticCurveTo(.46,-1,.48,-.72);s.lineTo(.48,0);const a=new THREE.ExtrudeGeometry(s,{depth:1,bevelEnabled:false,curveSegments:2}),g=a.index?a.toNonIndexed():a,N=g.attributes.normal,K=[];
  // Rückseite und Oberkante liegen immer verdeckt: weglassen, das halbiert die Dreiecke
  for(let i=0;i<N.count;i+=3)if(N.getZ(i)>-.5&&N.getY(i)<.9)K.push(i,i+1,i+2);const h=new THREE.BufferGeometry();for(const k in g.attributes){const q=g.attributes[k],w=q.itemSize,f=new Float32Array(K.length*w);K.forEach((v,j)=>{for(let c=0;c<w;c++)f[j*w+c]=q.array[v*w+c]});h.setAttribute(k,new THREE.BufferAttribute(f,w))}return SF=h};
 let sz=1;const zuf=()=>{sz=(sz*16807)%2147483647;return sz/2147483647};
 const DACH=[.8,.66,.62],DACH2=[.68,.6,.62];
 // Schindelfläche rund um das Achteck von (a0,y0) nach (a1,y1); s = Reihenabstand. ohne = Felder, die frei bleiben [Seite, von, bis]
 function schindeln(B,a0,y0,a1,y1,t=DACH,s=.2,sd=7){sz=sd;const l=Math.hypot(a0-a1,y1-y0),be=Math.atan2(a0-a1,y1-y0),n=Math.max(2,Math.round(l/s)),st=l/n,sb=Math.sin(be),cb=Math.cos(be);
  for(let k=0;k<8;k++)seite(B,k,b=>{for(let j=0;j<n;j++){const u=(j+1)*st,a=a0-u*sb,y=y0+u*cb,hw=(a0-(u-st*.5)*sb)*TA,m=Math.max(1,Math.round(hw*2/.23)),w=hw*2/m,off=j%2;
    for(let i=0;i<m+off;i++){const halb=off&&(i===0||i===m),x=-hw+(off?i*w+(i===0?w*.25:i===m?-w*.25:0):(i+.5)*w),q=.8+zuf()*.36,d=.006*(zuf()-.5);b.g(schForm().clone(),C.wd2,x,y+d,a-.012,-be-.085,0,0,halb?w*.5:w,st*1.5,.03,[t[0]*q,t[1]*q*(.96+zuf()*.08),t[2]*q])}}})}
 // helle Leisten auf den acht Kanten, in Stücken wie aufgenagelt
 function kanten(B,a0,y0,a1,y1,b=.15,t=HELL){const r0=a0/CO+.02,r1=a1/CO+.02,l=Math.hypot(r0-r1,y1-y0),be=Math.atan2(r0-r1,y1-y0),n=Math.max(1,Math.round(l/.62));for(let k=0;k<8;k++)B.sub(M0.x,0,M0.z,(k+.5)*PI/4,q=>{for(let i=0;i<n;i++){const u=(i+.5)/n;q.boxC(b,l/n+.05,.055,C.wd,0,mix(y0,y1,u),mix(r0,r1,u)+.012,-be-.035,0,0,t.map(v=>v*(i%2?1.02:.95)),.012)}})}
 // Zeltdach mit Schindeln (Stufe 1 und 2)
 function zelt(B,a,y,yo,winter){B.g(okt(.03,a-.05,yo-y-.06),C.wd2,M0.x,(yo+y)/2-.05,M0.z,0,0,0,1,1,1,.62);schindeln(B,a,y,.07,yo,DACH,.21);kanten(B,a+.01,y-.02,.05,yo,.11);B.g(okt(a+.02,a+.02,.07),C.wd,M0.x,y-.05,M0.z,0,0,0,1,1,1,HELL);
  if(winter){const be=Math.atan2(a,yo-y);for(let k=0;k<8;k++)seite(B,k,b=>{for(let i=0;i<3;i++){const u=.2+i*.27,aa=a*(1-u);b.boxC(aa*TA*2*.94,.36,.05,C.wh,0,mix(y,yo,u),aa+.055,-be,0,0,[1.02,1.03,1.06],.025)}});B.orb(.17,C.wh,M0.x,yo+.02,M0.z,1,.7,1,[1.02,1.03,1.06],10)}}
 // Blumenkasten, je Jahreszeit bepflanzt
 function kasten(b,w,x,y,z,h){const{flor,LAUB,SEA}=h;b.box(w,.17,.2,C.wd2,x,y,z,0,1.05,.03);b.box(w-.06,.03,.15,C.so,x,y+.155,z,0,1);const n=Math.round(w/.15);for(let i=0;i<n;i++){const ox=x-w/2+.09+i*(w-.18)/(n-1),f=flor(i);if(SEA==='winter'){b.cone(.085,.2,C.lf,ox,y+.15,z,7,[.42,.68,.5]);if(i%2)b.orb(.034,f[0],ox+.03,y+.24,z+.06,1,1,1,f[1],6)}else{b.orb(.09,C.lf,ox,y+.2,z+.01,1,.8,1,LAUB(),7);b.orb(.06,f[0],ox+.02,y+.29+(i%2)*.03,z+.04,1,.9,1,f[1],7);b.orb(.045,f[0],ox-.045,y+.22,z+.1,1,.9,1,f[1],6)}}}
 // kleines Fenster in der schrägen Turmwand (k = Seite, y = Mitte)
 function luke(B,T,k,y,w=.34,hh=.44){const a=breit(T,y)+.03,be=Math.atan2(1.03-T.at,T.yt-YU);seite(B,k,b=>{const p=(x,yy,z)=>[x,y+yy*Math.cos(be)+z*Math.sin(be),a-yy*Math.sin(be)+z*Math.cos(be)],q=(ww,h2,d,c,x,yy,z,t,r=0)=>{const m=p(x,yy,z);b.boxC(ww,h2,d,c,m[0],m[1],m[2],-be,0,0,t,r)};
   q(w+.16,hh+.14,.09,C.wd,0,0,.03,HELL,.02);q(w,hh,.09,C.gl,0,0,.045,[1,.96,.86]);q(.035,hh,.11,C.wd,0,0,.045,HELL);q(w,.035,.11,C.wd,0,.02,.045,HELL);q(w+.26,.06,.2,C.wd,0,-hh/2-.09,.07,HOLZ,.015);
   for(const s of[-1,1]){const m=p(s*(w*.27+.05),hh/2+.13,.1);b.boxC(w*.78,.045,.26,C.wd2,m[0],m[1],m[2],-be+.1,0,-s*.55,[.95,.85,.8],.01)}})}
 // Haube: runder Rücken aus Schindeln, Giebel aus Brettern, vorn kommt die Welle heraus
 function haube(B,T,L,h){const{SEA}=h,{kb,kh,kl,yt}=T,x=M0.x,z=M0.z,pr=(f,k=1)=>[Math.cos(f)*kb*k,Math.pow(Math.sin(f),.86)*kh*k],form=k=>{const s=new THREE.Shape();s.moveTo(kb*k,0);for(let i=1;i<=18;i++){const p=pr(i/18*PI,k);s.lineTo(p[0],p[1])}s.closePath();return s};
  B.g(okt(T.at+.07,T.at+.02,.16),C.wd,x,yt-.05,z,0,0,0,1,1,1,HOLZ);B.boxC(kb*2+.14,.1,kl*2+.16,C.wd,x,yt+.07,z,0,0,0,HELL,.03);
  B.g(new THREE.ExtrudeGeometry(form(.97),{depth:kl*2-.1,bevelEnabled:false}),C.wd2,x,yt+.1,z-kl+.05,0,0,0,1,1,1,.6);
  // Giebel: Bretter mit dunklen Fugen
  for(const q of[1,-1]){B.g(new THREE.ExtrudeGeometry(form(.95),{depth:.05,bevelEnabled:false}),C.wd,x,yt+.1,q>0?z+kl-.06:z-kl+.01,0,0,0,1,1,1,HOLZ);for(let i=-3;i<=3;i++){const u=i*kb*.25,hh=Math.pow(Math.sqrt(Math.max(0,1-(u/(kb*.95))**2)),.86)*kh*.95;B.boxC(.018,hh-.03,.012,C.dk,x+u,yt+.1+hh/2,z+q*(kl-.004),0,0,0,.9)}
   // Bogenleiste am Rand
   for(let i=0;i<14;i++){const a=pr(i/14*PI,1.03),e=pr((i+1)/14*PI,1.03),l=Math.hypot(e[0]-a[0],e[1]-a[1]);B.boxC(l+.03,.12,.07,C.wd,x+(a[0]+e[0])/2,yt+.1+(a[1]+e[1])/2,z+q*(kl+.02),0,0,Math.atan2(e[1]-a[1],e[0]-a[0]),HELL,.015)}}
  // Schindelreihen über den Bogen, von der Traufe zum First
  sz=11;const P=[];for(let i=0;i<=60;i++){const p=pr(i/60*PI/2);P.push([p[0],p[1],i?P[i-1][2]+Math.hypot(p[0]-P[i-1][0],p[1]-P[i-1][1]):0])}const l=P[60][2],n=Math.round(l/.2),st=l/n,an=u=>{let i=1;while(i<60&&P[i][2]<u)i++;const a=P[i-1],b=P[i],t=cl((u-a[2])/(b[2]-a[2]||1),0,1);return[mix(a[0],b[0],t),mix(a[1],b[1],t),Math.atan2(b[1]-a[1],b[0]-a[0])]};
  const m=Math.round((kl*2-.06)/.23),w=(kl*2-.06)/m;for(const q of[1,-1])for(let j=0;j<n;j++){const o=an(Math.min(l,(j+1)*st)),mi=an((j+.5)*st),tan=mi[2]-PI/2,off=j%2;for(let i=0;i<m+off;i++){const halb=off&&(i===0||i===m),zz=-kl+.03+(off?i*w+(i===0?w*.25:i===m?-w*.25:0):(i+.5)*w),k=.8+zuf()*.36,g=schForm().clone();g.scale(halb?w*.5:w,st*1.5,.032);g.rotateX(-.09);g.rotateY(PI/2*q);B.g(g,C.wd2,x+q*(o[0]+.008),yt+.1+o[1]+.012,z+zz,0,0,q*tan,1,1,1,[DACH[0]*k,DACH[1]*k*(.96+zuf()*.08),DACH[2]*k])}}
  {const yf=yt+.1+kh;for(let i=0,c=Math.round(kl*2/.3);i<c;i++){const d=kl*2/c;B.boxC(.24,.05,d+.05,C.wd2,x,yf+.05,z-kl+(i+.5)*d,-.05,0,0,DACH.map(v=>v*(i%2?1.1:.92)),.02)}
   if(L>=5){B.cylC(.02,.02,.3,C.dk,x,yf+.2,z+kl-.1,0,0,0,8,1);B.orb(.075,C.st,x,yf+.36,z+kl-.1,1,1,1,[1.35,.95,.3],12)}}
  if(SEA==='winter'){const sn=[1.02,1.03,1.06];for(let i=0;i<12;i++){const f=.17*PI+i/12*.66*PI,e=f+.66*PI/12,a=pr(f,1.075),b=pr(e,1.075),ll=Math.hypot(b[0]-a[0],b[1]-a[1]),rd=(i===0||i===11)?.12:0;B.boxC(ll+.05,.1,kl*2-.02-rd-(i%3)*.05,C.wh,x+(a[0]+b[0])/2,yt+.11+(a[1]+b[1])/2,z,0,0,Math.atan2(b[1]-a[1],b[0]-a[0]),sn,.04)}for(const q of[-1,1])for(let i=0;i<4;i++){const p=pr(q>0?.16*PI:.84*PI,1.07);B.orb(.13,C.wh,x+p[0],yt+.12+p[1],z-kl+.24+i*(kl*2-.48)/3,.7,1,1.6,sn,9)}}
  // Welle nach vorn, leicht nach oben geneigt; sitzt in einem Lager
  {const y0=T.hub,zn=z+T.zn,l=T.zn-kl+.34;B.cylC(.085,.085,l,C.dk,x,y0-Math.sin(NEIG)*(l/2+.02),zn-Math.cos(NEIG)*(l/2+.02),PI/2-NEIG,0,0,14,1.3);const yl=y0-Math.tan(NEIG)*(T.zn-kl);B.boxC(.4,.34,.12,C.wd2,x,yl,z+kl+.03,0,0,0,1.05,.03);B.cylC(.13,.13,.05,C.dk,x,yl,z+kl+.1,PI/2,0,0,16,1.5)}
  if(L<5)// Steert: langer Balken, mit dem man die Haube in den Wind dreht
   {const y0=yt+.3,z0=z-kl+.05,y1=YB+.5,z1=z-AU-.42;for(const q of[-1,1])frei3(B,b=>{const l=Math.hypot(y0-y1,z0-z1);b.boxC(.09,l,.09,C.wd,0,0,0,0,0,0,HOLZ,.02)},x+q*.24,(y0+y1)/2,(z0+z1)/2,Math.atan2(z0-z1,y0-y1),0,q*-.1);B.boxC(.9,.09,.1,C.wd,x,y1+.08,z1+.02,0,0,0,HELL,.02)}
  else{// Windrose: zwei Streben tragen sie hinter der Haube
   const R=ROSE(T),y0=yt+.45,z0=z-kl+.02;for(const q of[-1,1]){const xa=x+q*.42,xe=R.x+q*.1,l=Math.hypot(xa-xe,R.y-y0,R.z-z0),d=new THREE.Vector3(xe-xa,R.y-y0,R.z-z0).normalize(),e=new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d),'YXZ');frei3(B,b=>b.boxC(.08,l+.1,.08,C.wd,0,0,0,0,0,0,HELL,.02),(xa+xe)/2,(y0+R.y)/2,(z0+R.z)/2,e.x,e.y,e.z)}B.boxC(.62,.07,.07,C.wd,x,mix(y0,R.y,.45),mix(z0,R.z,.45),0,0,0,HOLZ,.015)}}
 // Mauerwerk Stein für Stein im Läuferverband: jede zweite Reihe um einen halben Stein versetzt, die Reihen laufen um die Ecken des Achtecks herum
 const ZIEGEL=(k,r)=>r>.86?[.3*k,.1*k,.085*k]:[.5*k,.125*k*(.85+r*.4),.08*k*(.85+r*.4)];
 function mauer(B,w,h,y0,a,start){const n=4,m=7,p=w/n,q=h/m,f=.026;for(let j=0;j<m;j++){const v=(j+start)%2;for(let i=0;i<n+v;i++){const l=v&&(i===0||i===n)?p/2:p,x=v?(i===0?-w/2+p/4:i===n?w/2-p/4:-w/2+i*p):-w/2+(i+.5)*p,k=.82+zuf()*.34,r=zuf();
   B.box(l-(i&&i<n+v-1?f:f*.5),q-f,.07,C.wh,x,y0+j*q+f/2,a-.03,0,ZIEGEL(k,r),.012)}}}
 // Untergeschoss: Klinkersockel, darüber Fachwerk, Tür vorn rechts
 function sockel(B,X,L,h){const{win,planks,kranz,lantern,TI,SEA}=h,w=AU*2*TA,x=M0.x,z=M0.z;
  B.g(okt(AU+.1,AU+.14,.2),C.sn,x,.06,z,0,0,0,1,1,1,.84);B.g(okt(AU-.035,AU-.035,1),C.sn,x,.6,z,0,0,0,1,1,1,[1.06,.98,.88]);sz=9;B.g(okt(AU+.05,AU+.06,.09),C.sn,x,1.12,z,0,0,0,1,1,1,.96);B.g(okt(AU-.04,AU-.04,1.72),C.wh,x,2.02,z,0,0,0,1,1,1,TI.cream);
  for(let k=0;k<8;k++){if(k!==1)seite(B,k,b=>mauer(b,w,.92,.16,AU,k%2));
   B.sub(x,0,z,(k+.5)*PI/4,b=>b.boxC(.15,1.74,.15,C.dk,0,2.02,AU/CO-.05,0,0,0,DUNK,.02));
   seite(B,k,b=>{const q=(y,l=w+.02,hh=.13)=>b.boxC(l,hh,.12,C.dk,0,y,AU-.02,0,0,0,DUNK,.02);q(2.8);if(k!==1)q(1.23);if(k===3||k===5){q(2.02);for(const s of[-1,1])b.boxC(.1,.86,.1,C.dk,s*.2,1.62,AU-.02,0,0,s*.52,DUNK,.02)}if(k===7&&L<4||k===6){q(2.3);b.boxC(.1,1.1,.1,C.dk,k===6?0:.0,1.75,AU-.02,0,0,.68,DUNK,.02)}})}
  // Tür
  seite(B,1,b=>{const a=AU;b.box(.86,2.06,.14,C.wd,0,.14,a+.01,0,HELL,.03);planks(b,.66,1.86,.1,C.gn,0,.18,a+.05,4,[1.05,1.12,1.05]);b.boxC(.27,.27,.06,C.gl,0,1.64,a+.11,0,0,PI/4,TI.cream);b.orb(.045,C.dk,-.23,1.05,a+.14,1,1,1,1.4,8);for(const y of[.5,1.3])b.box(.5,.07,.03,C.dk,.06,y,a+.1,0,.9,.01);b.box(.98,.13,.42,C.sn,0,0,a+.26,0,.92,.04);kranz(b,0,1.16,a+.12,.15)});
  // Fenster
  // vorn flach, dort steht die Figur dicht davor
  seite(B,0,b=>{const a=AU-.0;b.box(.62,.74,.07,C.wh,0,1.64,a,0,1,.02);b.box(.46,.56,.07,C.gl,0,1.73,a+.012,0,TI.blue);b.box(.05,.56,.085,C.wh,0,1.73,a+.012);for(const y of[1.9,2.08])b.box(.46,.045,.085,C.wh,0,y,a+.012)});seite(B,2,b=>win(b,0,1.95,AU-.02,.46,.56,{box:L>=4}));seite(B,4,b=>win(b,0,1.95,AU-.02,.42,.5,{}));
  // Kleines Vordach über der Tür, darunter die Laterne
  seite(B,1,b=>{for(let i=0;i<4;i++)b.g(schForm().clone(),C.wd2,-.36+i*.24,2.5,AU+.02,-1.0,0,0,.25,.44,.03,DACH.map(v=>v*(i%2?1.12:.94)));for(let i=0;i<5;i++)b.g(schForm().clone(),C.wd2,-.48+i*.24,2.68,AU-.02,-1.0,0,0,i%4?.25:.13,.36,.035,DACH.map(v=>v*(i%2?.9:1.08)));for(const s of[-1,1])b.boxC(.06,.5,.06,C.wd2,s*.42,2.26,AU+.16,.75,0,0,1,.015)});
  const P=ort(1,AU+.16,.56);B.box(.06,.06,.2,C.dk,P[0],2.12,P[1]-.02,0,.8);lantern(B,P[0],1.62,P[1]);X.fx.lamps.push({x:P[0],y:1.8,z:P[1]+.12})}
 function haus(X,R,L,h){const B=X.B,{planks,lantern,tufts,pflaster,kram,SEA,xR,xAO,xDirt,xPool,kuerbis,tanne,efeu}=h,x=M0.x,z=M0.z,T=TURM[L],WI=SEA==='winter';
  pflaster(B,-2.2,2.3,L>1?-.1:-.2,2.1,L+3);
  if(L===1){// 1: gemauerter Ring aus Feldsteinen, darüber ein Schindeldach auf Pfosten. Der erste Flügel lehnt schon daneben
   B.g(okt(AU+.02,AU+.06,.1),C.sn,x,.02,z,0,0,0,1,1,1,.8);sz=5;for(const k of[2,3,4,5,6]){seite(B,k,b=>{for(let j=0;j<3;j++)for(let i=0;i<4+(j%2);i++){const q=.78+zuf()*.34;b.orb(.15,C.sn,-.4+(i-(j%2)*.5)*.265,.14+j*.19,AU-.02,1.02,.72,.78,[q,q*.96,q*.89],8)}b.boxC(.96,.07,.3,C.wd,0,.66,AU-.02,0,0,0,HOLZ,.02)})}
   for(let i=0;i<7;i++)B.boxC(.27,.05,(AU-.06-Math.max(0,Math.abs(i-3)*.29-.45))*2,C.wd,x+(i-3)*.285,.09,z,0,0,0,[1,.86,.68].map(v=>v*(i%2?1.04:.93)),.01);
   for(let k=0;k<8;k++)B.sub(x,0,z,(k+.5)*PI/4,b=>{b.box(.15,2.4,.15,C.wd2,0,0,AU/CO-.08,0,1.05,.03);b.box(.25,.14,.25,C.sn,0,0,AU/CO-.08,0,.9,.04);b.boxC(.08,.5,.08,C.wd2,0,2.12,AU/CO-.24,-.7,0,0,1.05,.015)});
   for(let k=0;k<8;k++)seite(B,k,b=>{b.boxC(AU*2*TA+.08,.15,.14,C.wd2,0,2.34,AU-.05,0,0,0,1.02,.02);if(k===3||k===5||k===4)for(const s of[-1,1])b.boxC(.08,.55,.08,C.wd2,s*.27,2.1,AU-.05,0,0,s*.75,1.05,.015)});
   zelt(B,1.24,2.42,3.5,WI);B.cyl(.045,.055,.34,C.wd2,x,3.4,z,8,1.05);B.orb(.075,C.wd,x,3.78,z,1,1,1,HELL,10);
   for(const[u,v,n,r]of[[.45,-1.25,1,.2],[-.02,-1.5,0,-.3],[.12,-.82,2,.5]])B.sub(u,.1,v,r,b=>sackForm(b,n,0,1.05));
   // das gehört zur nächsten Baustufe: ein fertiger Flügel lehnt am Dach, Balken liegen bereit
   frei3(B,b=>arm(b,2.15,3),1.93,.02,-.38,-.4,1.17,.0);for(let i=0;i<4;i++)B.boxC(.15,.15,1.7,C.wd,1.62+(i%3)*.19+(i>2?.1:0),.08+(i>2?.15:0),-1.62,0,.06*(i-1),0,HELL.map(v=>v*(i%2?1:.92)),.02);
   lantern(B,ort(1.5,AU/CO+.12)[0],1.5,ort(1.5,AU/CO+.12)[1]);{const p=ort(1.5,AU/CO+.12);X.fx.lamps.push({x:p[0],y:1.7,z:p[1]+.1})}}
  else{sockel(B,X,L,h);
   if(L===2){// 2: Untergeschoss fertig, Notdach. Flügelkreuz und Mühlstein warten
    B.g(okt(1.14,1.1,.08),C.wd,x,2.9,z,0,0,0,1,1,1,HOLZ);zelt(B,1.25,2.98,3.95,WI);B.cyl(.07,.07,.42,C.dk,x,3.85,z,10,1.3);B.cyl(.13,.13,.06,C.dk,x,4.2,z,14,1.4);
    for(const[a,q,n,d]of[[AU+.8,.3,-.3,.05],[AU+1.02,-.22,-.36,-.06]]){const p=ort(3,a,q);frei3(B,b=>arm(b,2.15,3),p[0],.02,p[1],n,PI*.75+d,0)}
    frei3(B,b=>{b.cylC(.42,.42,.16,C.sn,0,.42,0,PI/2,0,0,24,[.95,.93,.88]);b.cylC(.1,.1,.17,C.dk,0,.42,0,PI/2,0,0,12,.6);for(let i=0;i<8;i++)b.boxC(.02,.26,.01,C.dk,Math.sin(i*PI/4)*.25,.42+Math.cos(i*PI/4)*.25,.083,0,0,-i*PI/4,1.4)},-1.42,.0,-.62,-.2,-PI/2+.62,0)}
   else{const w8=2*TA,bal=L>=5,ab=bal?1.5:1.24;
    // Umlauf: Gesims, auf Stufe 5 ein Balkon mit Geländer
    B.g(okt(ab,ab-.03,.1),C.wd,x,YB+.05,z,0,0,0,1,1,1,HOLZ);if(!bal){B.g(okt(ab-.02,ab-.1,.07),C.wd,x,YB-.03,z,0,0,0,1,1,1,HELL);for(let k=0;k<8;k++)seite(B,k,b=>{b.boxC(ab*w8+.05,.07,.09,C.wd,0,YB+.1,ab,0,0,0,HELL,.015)})}
    else{for(let k=0;k<8;k++){seite(B,k,b=>{for(let i=0;i<3;i++){const a=1.13+i*.155;b.boxC(a*w8+.03,.03,.14,C.wd,0,YB+.115,a,0,0,0,HELL.map(v=>v*(.86+((i*5+k*3)%4)*.05)),.008)}b.boxC(ab*w8+.05,.15,.06,C.wd,0,YB+.04,ab+.02,0,0,0,HELL,.015);
       b.boxC(ab*w8+.02,.055,.1,C.wd,0,YB+.72,ab-.05,0,0,0,HELL,.02);b.boxC(ab*w8,.045,.05,C.wd,0,YB+.22,ab-.05,0,0,0,HELL,.01);for(let i=0;i<7;i++)b.boxC(.1,.44,.03,C.wd,(i-3)*.163,YB+.46,ab-.05,0,0,0,HOLZ.map(v=>v*(i%2?1.06:.96)),.008)});
      B.sub(x,0,z,(k+.5)*PI/4,b=>{b.box(.12,.76,.12,C.wd2,0,YB+.08,ab/CO-.07,0,1.05,.02);b.orb(.075,C.wd,0,YB+.89,ab/CO-.07,1,1,1,HELL,9);b.boxC(.09,.62,.09,C.wd2,0,YB-.2,AU/CO+.19,.86,0,0,1.05,.015)})}
     for(const k of[0,1,2,6,7])seite(B,k,b=>kasten(b,.82,0,YB+.38,ab+.1,h));if(WI)for(let k=0;k<8;k++)seite(B,k,b=>{b.boxC(ab*w8-.1,.06,.13,C.wh,0,YB+.77,ab-.05,0,0,0,[1.02,1.03,1.06],.03);b.boxC(1.2*w8,.07,.3,C.wh,0,YB+.15,1.24,0,0,0,[1.02,1.03,1.06],.03)})}
    if(WI&&!bal)for(let k=0;k<8;k++)seite(B,k,b=>b.boxC(ab*w8-.06,.07,.16,C.wh,0,YB+.16,ab-.06,0,0,0,[1.02,1.03,1.06],.03));
    // Turm
    B.g(okt(T.at-.04,.99,T.yt-YU),C.wd2,x,(YU+T.yt)/2,z,0,0,0,1,1,1,.6);schindeln(B,1.03,YU-.02,T.at,T.yt,DACH2,.2,L);kanten(B,1.04,YU,T.at+.01,T.yt-.02);
    if(L===3)luke(B,T,0,3.58);if(L===4){luke(B,T,0,3.62);luke(B,T,7,4.12);luke(B,T,1,4.12)}if(L>=5){for(const k of[7,1]){luke(B,T,k,4.72)}
     seite(B,0,b=>{const y=YB+.1;b.box(.62,1.16,.1,C.wd,0,y,1.0,0,HELL,.02);planks(b,.48,1.04,.08,C.gn,0,y+.02,1.03,3,[1.05,1.12,1.05]);b.boxC(.2,.2,.05,C.gl,0,y+.76,1.08,0,0,PI/4,[1,.96,.86])});
     // Mühlenzeichen über der Balkontür: goldene Ähre
     seite(B,0,b=>{const y=4.52,a=breit(T,y)+.07;b.cylC(.24,.24,.06,C.wd,0,y,a,PI/2-.1,0,0,20,HELL);b.cylC(.195,.195,.07,C.wh,0,y,a+.01,PI/2-.1,0,0,20,[1,.96,.86]);b.boxC(.025,.28,.02,C.st,0,y-.03,a+.06,-.1,0,0,[1.35,.95,.3],.005);for(let i=0;i<4;i++)for(const q of[-1,1])b.orb(.034,C.st,q*.042,y-.03+i*.05,a+.062-i*.005,.8,1.3,.6,[1.35,.95,.3],7)})}
    haube(B,T,L,h);
    // Sackaufzug an der rechten Seite, das Seil mit dem Sack bewegt sich und kommt aus zeigMuehle()
    if(L>=4){const y=L===4?3.3:YB+.1,a=breit(T,y+.4);seite(B,2,b=>{b.box(.6,.98,.1,C.wd,0,y,a+.01,0,HELL,.02);b.box(.46,.86,.1,C.dk,0,y+.05,a+.03,0,.5);b.sub(-.06,y+.05,a-.02,.2,q=>sackForm(q,1,0,.9));b.box(.12,.14,AUFZ.x-M0.x-.5,C.wd2,0,AUFZ.y(L)+.13,.5+(AUFZ.x-M0.x-.5)/2+.1,0,1.05,.02);b.cylC(.1,.1,.07,C.wd,0,AUFZ.y(L)+.05,AUFZ.x-M0.x,0,0,PI/2,14,HELL);b.boxC(.08,.08,.7,C.wd2,0,AUFZ.y(L)-.12,1.0,-.7,0,0,1,.02)})}
    // Rutsche vom Umlauf in den Trichter
    if(L>=4){const p=ort(7,AU+.02,-.12),q=[MW[0]-.1,MW[1]-.24],y0=2.44,y1=1.55,dx=q[0]-p[0],dz=q[1]-p[1],l=Math.hypot(dx,dz),n=Math.hypot(l,y0-y1),a=Math.atan2(y0-y1,l);B.sub(p[0],0,p[1],Math.atan2(dx,dz),b=>{b.boxC(.34,.04,n+.08,C.wd,0,(y0+y1)/2,l/2,a,0,0,HOLZ,.01);for(const s of[-1,1])b.boxC(.035,.17,n+.08,C.wd2,s*.17,(y0+y1)/2+.06,l/2,a,0,0,1.08,.01)});seite(B,7,b=>{b.box(.54,.5,.1,C.wd2,-.12,2.3,AU+.02,0,1.05,.02);b.box(.4,.34,.12,C.dk,-.12,2.36,AU+.025,0,.4)})}
    // Welle an der Wand, von dort läuft der Riemen zum Mahlwerk
    B.cylC(.035,.035,.52,C.dk,RK[0]+.02,RY(),RZ,0,0,PI/2,8,1.25);B.box(.09,.12,.42,C.wd2,RK[0]+.24,RY()+.02,RZ-.15,0,1.05,.02);B.box(.09,.12,.72,C.wd2,RK[0]-.2,RY()+.02,RZ-.3,0,1.05,.02);
    // Hebel am Mahlwerk, Halterung
    B.box(.1,.62,.1,C.wd2,-.42,0,1.28,0,1.05,.02)}}
  if(L>1){for(let i=0;i<4;i++)B.box(1.75,.045,.17,C.wd,1.42,.075,.78+i*.24,0,i%2?1.05:.95,.01);
   B.box(.11,1.62,.11,C.wd2,2.28,0,.62,0,1.05,.02);B.boxC(.07,.07,.42,C.wd2,2.28,1.55,.78,0,0,0,1,.01);lantern(B,2.28,1.08,.93);X.fx.lamps.push({x:2.28,y:1.25,z:1})}
  if(L>=5&&!WI)for(const[w,n]of[[1.52,3],[6.5,5]])B.sub(x,0,z,w*PI/4,b=>efeu(b,0,.2,2.5,AU/CO+.06,n,true));
  X.h=HOEHE[L];xR(X,x,z,2.3,2.2);xAO(X,x,z,2.7,2.6,.7);if(L>1)xR(X,2.28,.62,.2,.2);xAO(X,1.4,1.2,2.2,1.3,.3);
  mahlwerk(B,L);X.fx.blk.push({t:1,x:MW[0],z:MW[1],r:.62,c:1});xAO(X,MW[0],MW[1],1.5,1.5,.5);xAO(X,1.5,1.2,1.7,1,.25);
  // Schwungrad mit Kurbel, Riemenscheibe, Flügel und Windrose bewegen sich, siehe zeigMuehle()
  if(SEA==='herbst'){kuerbis(B,-2.05,1.5,.22);kuerbis(B,-2.2,1.12,.15);sz=3;for(let i=0;i<34;i++){const w=zuf()*TAU,r=1.35+zuf()*1.1,o=L>=3&&i%3===0,k=zuf()*8|0;const p=o?ort(k,(L>=5?1.3:1.15),(zuf()-.5)*.8):[x+Math.sin(w)*r,z+Math.cos(w)*r*1.3];if(!o&&(Math.abs(p[0])>2.4||p[1]<-2.15))continue;B.boxC(.1,.008,.075,i%3?C.st:C.rd,p[0],o?YB+(L>=5?.14:.15):.055,p[1],(zuf()-.5)*.5,w*3,(zuf()-.5)*.5,[[1.05,.62,.25],[.95,.5,.3],[1.1,.8,.3]][i%3],.003)}}
  else if(WI){tanne(B,-2.08,1.35,1.05)}else kram(X,'lavendel',-2.02,0,1.35,.5,SEA==='sommer'?.95:.75);
  if(L>=3)kram(X,'korb',.42,0,.28,.6,.8);tufts(B,-2.4,-1.6,-1.9,.1,4,31);tufts(B,2.2,2.45,-1.4,.3,3,32);
  xDirt(X,-.2,1.5,4,2,.5);xPool(X,-.9,1.4,2,.45);xPool(X,1.3,1.6,2.1,.5)}
 const AUFZ={x:2.02,y:L=>L===4?4.42:4.32};   // Rolle des Sackaufzugs: Ort und Höhe
 /* Ein Flügel, nach oben gerichtet, Drehpunkt bei 0. st 3 = nur Gitter, 4 = mit Tuch, 5 = mit Tuch und bunten Brettern */
 function arm(b,r,st){const u=r*.24,wr=.3+r*.075,wl=.13,n=Math.round((r-u)/.17);b.boxC(.085,r-.04,.075,C.wd2,0,r/2,0,0,0,0,[1.12,.98,.86],.015);b.sub(0,0,0,.2,q=>{for(let i=0;i<=n;i++){const y=mix(u,r-.03,i/n);q.boxC(wr+wl,.034,.03,C.wd,(wr-wl)/2,y,.03,0,0,0,HELL.map(v=>v*(i%2?1.02:.94)))}
   for(const x of[wr-.015,wr*.52])q.boxC(.035,r-u+.02,.028,C.wd,x,(r+u)/2,.052,0,0,0,HELL);
   if(st<5)q.boxC(.035,r-u+.02,.028,C.wd,-wl+.015,(r+u)/2,.052,0,0,0,HELL);else for(let i=0;i<3;i++){const l=(r-u)/3;q.boxC(wl+.05,l-.02,.03,i%2?C.wh:C.rf,-wl*.62,u+(i+.5)*l,.06,0,0,0,i%2?[1.04,.98,.86]:[1,1,1],.01)}
   if(st>=4){// Segeltuch, leicht gewölbt
    const a=u+.05,l=(r-u)*(st>4?.52:.42),w=wr-.05,g=new THREE.PlaneGeometry(w,l,4,6),p=g.attributes.position;for(let i=0;i<p.count;i++){const X=p.getX(i)/w,Y=p.getY(i)/l;p.setZ(i,.05*Math.cos(X*PI)*(1-Math.pow(Math.abs(Y*2),3)))}g.computeVertexNormals();const g2=g.clone(),x2=g2.index.array;for(let i=0;i<x2.length;i+=3){const t=x2[i];x2[i]=x2[i+1];x2[i+1]=t}g2.computeVertexNormals();for(const f of[g,g2])q.g(f,C.wh,wr/2+.01,a+l/2,.075,0,0,0,1,1,1,[1.06,1,.88]);q.boxC(w+.04,.035,.035,C.wd2,wr/2+.01,a+l,.075,0,0,0,1.1)}})}
 const fluegel=(r,st)=>b=>{for(let i=0;i<4;i++)frei3(b,q=>arm(q,r,st),0,0,0,0,0,-i*PI/2);b.cylC(.15,.17,.2,C.dk,0,0,.02,PI/2,0,0,18,1.35);b.cylC(.1,.13,.08,C.dk,0,0,.15,PI/2,0,0,16,1.6);if(st>4)b.orb(.085,C.st,0,0,.19,1,1,.8,[1.35,.95,.3],12)};

 /* ---------- GERÜST (world.js reicht seine Holzteile herein): ein Laufgerüst rechts, links und hinten, vorn bleibt der Platz am Mahlwerk frei.
    Dazu steht schon das helle Balkenwerk der nächsten Stufe. Jeder Schritt (yield) ist ein Bild Arbeit ---------- */
 function*geruest(B,Z,g){const{stamm,bund,leiter,balken,baustoff,holzVorrat,ziegelKuebel,pflock,wimpelSeil,richtkranz}=g,x=M0.x,z=M0.z,T=TURM[Z],E=(k,a,y)=>{const p=ort(k+.5,a/CO);return[p[0],y,p[1]]};
  const ring=(a,y,q=.06,L=[0,1,2,3,4,5,6,7])=>{for(const k of L)balken(B,E(k-1,a,y),E(k,a,y),q,k)},stiele=(a0,y0,a1,y1,q=.065)=>{for(let k=0;k<8;k++)balken(B,E(k,a0,y0),E(k,a1,y1),q,k)},kreuz=(a0,y0,a1,y1,L)=>{for(const k of L)balken(B,E(k-1,a0,y0),E(k,a1,y1),.042,k+1)};
  // Rippen der neuen Haube, etwas größer als alles, was darunter noch steht
  const rippen=T=>{const kb=T.kb+.05,kh=T.kh+.05,y=T.yt+.1,zl=[-1,-.33,.33,1].map(q=>z+q*T.kl),p=(f,zz)=>[x+Math.cos(f)*kb,y+Math.pow(Math.max(0,Math.sin(f)),.86)*kh,zz];for(const[i,zz]of zl.entries()){for(let k=0;k<7;k++)balken(B,p(k/7*PI,zz),p((k+1)/7*PI,zz),.05,i+k);balken(B,p(0,zz),p(PI,zz),.05,i)}for(const f of[0,.25,.5,.75,1])balken(B,p(f*PI,zl[0]),p(f*PI,zl[3]),.05,f*4|0)};
  if(Z===1){stiele(AU-.05,-.05,AU-.05,2.34);ring(AU-.05,2.34);ring(AU-.05,.66,.05,[2,3,4,5,6]);for(let k=0;k<8;k++)balken(B,E(k,1.2,2.42),[x,3.45,z],.05,k);ring(.62,2.94,.04)}
  else if(Z===2){// neue Wände zwischen den Pfosten, die ersten Klinkerreihen liegen schon
   ring(AU+.1,1.1,.05);ring(AU+.1,2.0,.045,[2,3,4,5,6]);ring(AU+.1,2.86,.06);stiele(AU+.1,-.05,AU+.1,2.86);kreuz(AU+.1,1.14,AU+.1,2.82,[3,5,6]);for(let k=0;k<8;k++)balken(B,E(k,1.2,3.0),[x,4.0,z],.05,k);
   for(const k of[2,3,4,5,6,7])seite(B,k,b=>{for(let j=0;j<(k%2?3:4);j++)for(let i=0;i<3;i++){if(j===3&&i===2)continue;const q=.84+((i*5+j*3+k)%4)*.09;b.boxC(.285,.13,.1,C.br,(i-1)*.3+(j%2?.05:-.05),.13+j*.145,AU+.1,0,0,0,[.98*q,.92*q,.88*q],.012)}})}
  else if(Z===3){stiele(1.06,2.92,T.at+.03,T.yt);ring(1.03,3.05);ring(.95,3.62,.05);ring(T.at+.04,T.yt+.04);kreuz(1.04,3.1,.95,3.6,[0,2,4,6]);kreuz(.95,3.66,T.at+.04,T.yt,[1,3,5,7]);rippen(T)}
  else{// der Turm wächst: Vier Stiele stehen neben der alten Haube, darauf liegt der Rahmen der neuen
   const V=TURM[Z-1],hx=V.kb+.14,hz=V.kl+.12,y=T.yt+.06,Q=[[-hx,hz],[hx,hz],[hx,-hz],[-hx,-hz]];for(const[i,q]of Q.entries()){const n=Q[(i+1)%4],P=(u,yy)=>[x+u[0],yy,z+u[1]];balken(B,P(q,YB+.12),P(q,y),.065,i);balken(B,P(q,y),P(n,y),.065,i);balken(B,P(q,mix(YB,y,.52)),P(n,mix(YB,y,.52)),.045,i+1);if(i)balken(B,P(q,YB+.2),P(n,mix(YB,y,.5)),.04,i+1)}for(const q of[-.34,.34])balken(B,[x-hx,y,z+q],[x+hx,y,z+q],.05,1);rippen(T);
   if(Z===5){ring(1.5,YB+.02,.06);for(let k=0;k<8;k++){balken(B,E(k,1.18,YB+.02),E(k,1.5,YB+.02),.05,k);balken(B,E(k,AU+.06,2.25),E(k,1.44,YB-.02),.045,k+1);balken(B,E(k,1.46,YB),E(k,1.46,YB+.76),.045,k)}ring(1.46,YB+.74,.04)}}
  yield;
  // Laufgerüst: Stangen vom Boden bis über das oberste Brett
  const hoch={1:[1.45],2:[1.7],3:[1.95,3.75],4:[2.0,4.2],5:[2.0,4.75]}[Z],yo=hoch[hoch.length-1],bs=hoch.length>1,xi=1.66,xa=2.16,zv=-.12,zh=-2.1;
  const bretter=(s,a,b,y,u0,u1)=>{const n=Math.round((a-b)/.17);for(let k=0;k<Math.abs(n);k++){const X=x+s*(Math.min(a,b)+(k+.5)*Math.abs(a-b)/Math.abs(n)),l=u1-u0+.1-(k%3)*.05;B.boxC(.15,.055,l,C.wd,X,y,(u0+u1)/2+(k%2)*.03,0,((k*7)%3-1)*.006,0,[1.22-.05*(k%3),1.2-.05*(k%3),1.2],.012)}};
  for(const s of[1,-1]){const X=q=>x+s*q;for(const zz of[zv,zh]){for(const q of[xi,xa])stamm(B,X(q),-.05,zz,X(q)+s*.01,yo+(q===xa?1.02:.12),zz,.07,q*3|0);for(const q of[xi,xa])B.blob(.14,C.sn,X(q)+.03,.03,zz+.03,1.2,.55,1.1,.85,.2,q*3|0)}
   hoch.forEach((y,i)=>{const o=i>0,u0=zh-.06,u1=o?-.62:zv+.06,in_=o?1.2:xi;bretter(s,xa,in_,y,u0,u1);for(const zz of[zv,zh]){stamm(B,X(in_-.12),y-.09,zz===zv&&o?-.7:zz,X(xa+.18),y-.09,zz===zv&&o?-.7:zz,.045,1);for(const q of[xi,xa])bund(B,X(q),y-.09,zz,.1)}
     stamm(B,X(xi),y-.09-.05,zh-.12,X(xi),y-.14,zv+.12,.04,2);stamm(B,X(xa),y-.14,zh-.12,X(xa),y-.14,zv+.12,.04,0);for(const h of[.42,.82]){stamm(B,X(xa),y+h,zh-.14,X(xa),y+h,zv+.14,h>.5?.042:.026,h>.5?0:2)}for(const zz of[zv,zh])bund(B,X(xa),y+.82,zz,.09)});
   stamm(B,X(xa+.05),.12,zv-.05,X(xa+.05),hoch[0]-.14,zh+.05,.04,1);if(bs)stamm(B,X(xa+.05),hoch[0]+.9,zh+.05,X(xa+.05),yo-.2,zv-.05,.04,2)}
  yield;
  // hinten verbindet ein drittes Stück beide Seiten
  {const y=yo,zz=zh-.42;for(const X of[x-xi,x+xi]){stamm(B,X,-.05,zz,X,y+1.0,zz,.065,1);bund(B,X,y-.09,zz,.1);bund(B,X,y+.82,zz,.09);stamm(B,X,y-.09,zz-.14,X,y-.09,zh+.14,.045,2)}for(let k=0;k<3;k++)B.boxC(xi*2+.3-k*.05,.055,.14,C.wd,x+(k-1)*.03,y,zz+.09+k*.155,0,(k-1)*.004,0,[1.22-.05*k,1.2-.05*k,1.2],.012);for(const h of[.42,.82])stamm(B,x-xi-.14,y+h,zz,x+xi+.14,y+h,zz,h>.5?.042:.026,1)}
  // Leitern: rechts vom Boden auf das erste Brett, links weiter nach oben
  leiter(B,x+(xi+xa)/2,0,.72,hoch[0],zv+.12,.19);if(bs)leiter(B,x-(xi+xa)/2+.0,hoch[0]+.03,zv-.02,yo,-.6,.17);
  // Seilzug vorn links oben mit Eimer
  {const X=x-xi-.02,y=yo+(bs?.9:1.0),l=bs?2.1:.95;stamm(B,X,yo+.0,zv,X,y+.12,zv,.06,1);stamm(B,X,y,zv-.3,X,y+.06,zv+.55,.045,2);B.g(new THREE.TorusGeometry(.09,.028,6,12),C.dk,X,y-.1,zv+.45,0,PI/2,0,1,1,1,.9);const h=y-.15-l;stamm(B,X,h+.36,zv+.45,X,y-.14,zv+.45,.012,0);B.cyl(.14,.11,.22,C.wd,X,h,zv+.45,10,[1.05,.9,.75]);B.cyl(.145,.14,.025,C.dk,X,h+.15,zv+.45,10,.8);for(const s of[-1,1])stamm(B,X+s*.12,h+.2,zv+.45,X,h+.38,zv+.45,.01,0)}
  baustoff(B,2.35,.62,1,Z>2);(Z===1||Z===3||Z===4?holzVorrat:ziegelKuebel)(B,-2.2,.35,-1);if(Z>=3){pflock(B,-2.4,2.3);pflock(B,2.5,2.3);wimpelSeil(B,-2.4,2.3,2.5,2.3)}
  if(Z===5)richtkranz(B,x,T.yt+T.kh+.1,z,1.2)}

 /* ---------- TRÖGE (Rahmen wie die Gehege: Tor bei +x) ---------- */
 const LAENGE={kuehe:1.08,schweine:1.02,trueffel:1.02};
 function platzT(typ,hw,hd,n){if(typ==='kuehe')return{x:-.55,z:hd-.66,n,seiten:1};if(typ==='schweine')return{x:1.25,z:1.95,n:Math.min(4,n),seiten:n>4?2:1};if(typ==='trueffel')return{x:1.75,z:hd-.62,n,seiten:1};return null}
 function trog(Y,typ,W,D,L){const T=platzT(typ,W/2,D/2,DATA.types[typ].cap[L-1]||1);if(!T)return;const l=T.n*LAENGE[typ]+.16,kuh=typ==='kuehe',h=kuh?.42:.3,b0=kuh?.5:.44,t=[1.06,.9,.68],B=Y.B;
  B.sub(T.x,0,T.z,0,b=>{const m=Math.max(2,Math.round(l/1.3)+1);for(let i=0;i<m;i++){const x=-l/2+.12+i*(l-.24)/(m-1);b.box(.1,h*.75,b0+.1,C.wd2,x,0,0,0,1,.02);for(const q of[-1,1])b.boxC(.09,h+.08,.08,C.wd2,x,(h+.08)/2,q*(b0/2+.045),0,0,0,1.06,.015)}
   b.box(l-.04,.05,b0-.08,C.wd2,0,h-.24,0,0,[.86,.74,.58],.01);for(const q of[-1,1]){b.boxC(l,.27,.055,C.wd,0,h-.1,q*(b0/2-.01),q*.16,0,0,t,.015);b.boxC(.055,.27,b0,C.wd,q*(l/2-.03),h-.1,0,0,0,0,t.map(v=>v*.9),.015);b.boxC(l+.04,.035,.085,C.wd2,0,h+.04,q*(b0/2+.012),0,0,0,1.18,.01)}});
  const H=Y.fx.pen.hin,k=Math.max(2,Math.ceil(l/.55));for(let i=0;i<k;i++)H.push([T.x-l/2+.2+i*(l-.4)/(k-1),T.z,.3]);Y.fx.ao.push({x:T.x,z:T.z,w:l+.3,d:b0+.4,a:.5,k:.4,t:0});}
 // Trog eines Geheges in der Welt: Mitte, Achse, Plätze für die Tiere (mit Blick zum Trog)
 function trogW(P,R){const o=P.o||P,typ=o.type,hw=R.hw,hd=R.hd,v=GAME.view(o.id)||{},T=platzT(typ,hw,hd,DATA.types[typ].cap[(v.stars||1)-1]||1);if(!T)return null;const g=LAENGE[typ],L=[],l=T.n*g+.16,ab=typ==='kuehe'?1.3:.99,q=[];
  for(let i=0;i<T.n;i++){const x=T.x+(i-(T.n-1)/2)*g;q.push(R.welt(R.sp*x,T.z));for(let s=0;s<T.seiten;s++){if(s&&i%(T.n-1))continue;const z=T.z+(s?1:-1)*ab,p=R.welt(R.sp*x,z);L.push({x:p[0],z:p[1],yaw:R.yaw+(s?PI:0),s,i})}}
  return{T,l,plaetze:L,stuecke:q,yaw:R.yaw,typ,hoch:typ==='kuehe'?.24:.14,welt:(x,z)=>R.welt(R.sp*x,z)}}

 /* ---------- FRESSEN: was gerade gefüttert wird. Nur fürs Auge, der Spielstand weiß davon nichts ---------- */
 let uhr=0;const FR={},HU={};let KF=null;const kit=()=>KF||(KF=typeof TUN==='undefined'?{}:TUN._k());
 const penVon=id=>{const L=kit().I.PENS;for(let i=0;i<L.length;i++)if(L[i].id===id)return L[i];return null};
 // Tiere an den Trog (oder zu den Körnern) rufen. ab = in so vielen Sekunden geht es los
 function frissLos(id,ab=0,mitte){const K=kit(),P=K.K&&penVon(id),R=P&&P.info&&TUN.rahmen(P);frissEnde(id);if(!R||P.asleep||P.hidden||!P.n||P.area!==WORLD.area)return null;const o=P.o,hen=o.type==='huehner',F=FR[id]={id,P,info:P.info,t0:uhr+ab,dauer:hen?7.5:o.type==='kuehe'?13:11,hen,nr:NR_[SORTE[o.type]],L:[],korn:[],n:P.n},da=HU[id]&&!hen?HU[id].L.filter(q=>q.h.da).map(q=>({a:q.a,i:q.i,s:q.s})):null;hungerWeg(P);
  if(hen){F.m=mitte||koernerPlatz(P);const w0=Math.random()*TAU,n=P.n,r=n>4?.95:.84,frei=[];for(let i=0;i<n;i++){const w=w0+i/n*TAU;frei.push({x:F.m[0]+Math.sin(w)*r,z:F.m[1]+Math.cos(w)*r,yaw:w+PI})}verteile(P,frei,F);if(!mitte)for(let i=0;i<30;i++)koernchen(F,uhr+ab*.5+rr(0,.5))}
  else{F.W=trogW(P,R);verteile(P,F.W.plaetze.slice(),F,da)}K.K.wach(12000);return F}
 /* Plätze verteilen. Wer schon am Trog steht, bleibt. Die anderen gehen erst hinter ihren Platz und dann gerade hinein, in ihrer Reihenfolge, damit sich keine Wege kreuzen */
 function verteile(P,frei,F,da){const A=P.A.slice(0,P.n),v=P.kind==='hen'?2.5:P.kind==='cow'?1.5:1.8,neu=(a,q,weg)=>{const h={v,t:0,fr:1,yaw:q.yaw,pf:[...weg,[q.x,q.z]]};[h.x,h.z]=h.pf[0];h.ger=h.pf.length===1&&!!F.W;F.L.push({a,h,s:q.s,ab:F.L.length*.12})};
  // Vorn am Schweinetrog sind nur die beiden Enden Plätze, dort ist Raum zum Drehen
  if(!F.W){while(A.length&&frei.length){let b=1e9,bi=0,bj=0;A.forEach((a,i)=>frei.forEach((q,j)=>{const d=Math.hypot(a.x-q.x,a.z-q.z);if(d<b){b=d;bi=i;bj=j}}));neu(A[bi],frei[bj],[]);A.splice(bi,1);frei.splice(bj,1)}return}
  const W=F.W,T=W.T,J=P.info,R=TUN.rahmen(P),ort=a=>{const h=R.hier(a.x,a.z);return[h[0]*R.sp,h[1]]},tief=P.kind==='cow'?2.15:1.3,rand=p=>[cl(p[0],J.x0+.45,J.x1-.45),cl(p[1],J.z0+.4,J.z1-.4)];
  for(const d of da||[]){const q=frei.find(z=>z.i===d.i&&z.s===d.s),k=A.indexOf(d.a);if(q&&k>=0){A.splice(k,1);frei.splice(frei.indexOf(q),1);neu(d.a,q,[])}}
  // hinten: so viele wie passen, möglichst mittig; der Rest geht nach vorn, von links herum und der Hinterste zuerst
  const hi=frei.filter(q=>!q.s),vo=frei.filter(q=>q.s).sort((a,b)=>b.i-a.i),mi=(T.n-1)/2,L=A.map(a=>({a,o:ort(a)})),nv=Math.max(0,L.length-hi.length);L.sort((a,b)=>b.o[1]-a.o[1]);const V=L.splice(0,nv);
  while(hi.length>L.length)hi.splice(hi.reduce((m,q,i)=>Math.abs(q.i-mi)>Math.abs(hi[m].i-mi)?i:m,0),1);hi.sort((a,b)=>a.i-b.i);L.sort((a,b)=>a.o[0]-b.o[0]);
  L.forEach((l,k)=>{const q=hi[k],x=T.x+(q.i-mi)*LAENGE[W.typ],z=T.z-(W.typ==='kuehe'?1.3:.99),w=[];if(l.o[1]>T.z-.3){const e=l.o[0]<T.x?-1:1;w.push(rand(W.welt(T.x+e*(W.l/2+.6),T.z)),rand(W.welt(T.x+e*(W.l/2+.4),z-tief*.7)))}if(!(Math.abs(l.o[0]-x)<.22&&l.o[1]<z+.2))w.push(rand(W.welt(x,z-tief)));neu(l.a,q,w)});
  const weit=o=>o[1]>T.z+.5?-9+Math.abs(o[0]-T.x+W.l/2):Math.hypot(o[0]-T.x+W.l/2+.8,o[1]-T.z);V.sort((a,b)=>weit(a.o)-weit(b.o)).forEach((l,k)=>{const q=vo[k],z=T.z+.99,w=[];if(l.o[1]<T.z+.5){if(l.o[1]<T.z-.2&&l.o[0]>T.x-W.l/2-.3)w.push(rand(W.welt(T.x-W.l/2-.75,T.z-1.3)));w.push(rand(W.welt(T.x-W.l/2-.85,T.z+.4)),rand(W.welt(T.x-W.l/2-.3,z+.05)))}neu(l.a,q,w);if(k)F.L[F.L.length-1].ab+=1.1})}
 const quert=(F,a,q)=>{const p=F.W.plaetze.find(z=>z===q)||q,m=F.W.stuecke[p.i]||F.W.stuecke[0],nx=q.x-m[0],nz=q.z-m[1];return(a.x-m[0])*nx+(a.z-m[1])*nz<0?1:0};
 /* Die letzten Schritte zum Trog: erst zum Trog drehen und seitlich aufrücken, dann vor. Alle stehen gleich gerichtet nebeneinander, so kommt keiner dem anderen in die Quere */
 function ruecken(P,a,h,dt){h.t+=dt;a.akt=null;const s=Math.sin(h.yaw),c=Math.cos(h.yaw),dx=h.x-a.x,dz=h.z-a.z,df=dx*s+dz*c,dl=dx*c-dz*s,da=wi(h.yaw-a.yaw),l=Math.abs(dl),k=Math.max(.2,1-Math.abs(da)/1.5);
  if(l<.05&&Math.abs(df)<.06&&Math.abs(da)<.08){h.seit=0;h.fertig=1;h.nah=1;return false}
  a.yaw+=cl(da*(1-Math.exp(-4*dt)),-2.6*dt,2.6*dt)*(h.eng?.6:1);const tief=P.kind==='cow'?.9:.6,zf=l<.32?df:df-tief,V=Math.min(.95,h.v),vl=cl(dl*3,-V,V)*k,vf=cl(zf*3,-.6,h.v*.8)*k;a.x+=(c*vl+s*vf)*dt;a.z+=(-s*vl+c*vf)*dt;return Math.hypot(vl,vf)>.12}
 const P0=F=>F.P,V0=F=>F.hen?2.5:F.P.kind==='cow'?1.6:1.9;
 function frissEnde(id){const F=FR[id];if(!F)return;delete FR[id];for(const q of F.L)frei(q.a,q.h);if(KF&&KF.K)KF.K.wach(200)}
 function frei(a,h){if(a.halt!==h)return;a.halt=null;a.akt=null;a.eilig=false;a.unter=a.toMud=false;a.q=1+(Math.random()*2|0);a.wait=rr(.2,1.4);a.blick=null}
 const fuell=F=>{if(!F)return 0;const t=uhr-F.t0;return t<0?0:1-sst(.6,F.dauer-.4,t)};
 // Platz für die Körner: freie Stelle im Hühnerhof, zur Kamera hin, nicht im Staubbad
 function koernerPlatz(P){const J=P.info,K=kit(),k=K.kam(),R=TUN.rahmen(P),sb=((GAME.view(P.id)||{}).stars||1)>=3?R.welt(R.sp*(R.hw-1.5),-.1):null;let b=null,bs=-1e9;for(let i=0;i<90;i++){const x=rr(J.x0+.85,J.x1-.85),z=rr(J.z0+.85,J.z1-.85);let m=2;for(const h of J.hin||[])m=Math.min(m,Math.hypot(x-h[0],z-h[1])-h[2]);if(sb)m=Math.min(m,Math.hypot(x-sb[0],z-sb[1])-.9);const s=m*1.6-K.verdeckt(P,x,z,k)*.6+(k[0]*(x-J.ox)+k[1]*(z-J.oz))*.12;if(s>bs){bs=s;b=[x,z]}}return b||[(J.x0+J.x1)/2,(J.z0+J.z1)/2]}
 function koernchen(F,ab,x,z){if(x==null){const a=Math.random()*TAU,r=Math.sqrt(Math.random())*.72;x=F.m[0]+Math.sin(a)*r;z=F.m[1]+Math.cos(a)*r}F.korn.push({x,z,r:Math.random()*6,ab,bis:F.t0+rr(1.4,F.dauer-.3)});if(F.korn.length>90)F.korn.shift()}
 /* Hungrige Tiere: Ein Teil steht am Trog und schaut zur Figur, wenn sie in der Nähe ist. Alle paar Sekunden wechseln sie sich ab */
 function hungerWeg(P){const H=HU[P.id];if(!H)return;delete HU[P.id];for(const q of H.L)frei(q.a,q.h)}
 function hungerLauf(P,dt){const v=GAME.view(P.id),K=kit(),R=P.info&&TUN.rahmen(P),sz=TUN.szene;if(!v||!v.hungrig||P.asleep||P.hidden||!R||P.area!==WORLD.area||FR[P.id]||sz&&sz.P===P&&sz.phase!=='hin'){hungerWeg(P);return}
  let H=HU[P.id];if(H&&(H.info!==P.info||H.n!==P.n)){hungerWeg(P);H=null}if(!H)H=HU[P.id]={info:P.info,n:P.n,L:[],t:0};H.t-=dt;const m=K.I.AV.H.m,nah=m.area===P.area&&Math.hypot(m.x-P.info.ox,m.z-P.info.oz)<11;
  for(let i=0;i<P.n;i++)if(P.A[i].halt&&P.A[i].halt.frei)H.t=Math.max(H.t,1.5);   // erst wenn alle durchs Tor sind
  if(H.t<=0){H.t=rr(7,12);let soll=Math.max(1,Math.ceil(P.n*.67));let W=null;const S=P.kind==='hen'?henWarte(P,R):(W=trogW(P,R)).plaetze.filter(q=>!q.s).map(q=>({...q,x:q.x-Math.sin(q.yaw)*.12,z:q.z-Math.cos(q.yaw)*.12}));soll=Math.min(soll,S.length);
   // einer darf gehen, ein anderer kommt
   if(H.L.length>=soll&&H.L.length<P.n&&Math.random()<.7){const q=H.L.shift();frei(q.a,q.h);H.raus=q.a}
   for(let i=0;i<P.n&&H.L.length<soll;i++){const a=P.A[(i+(uhr*7|0))%P.n];if(!a||a.halt||a===H.raus&&P.n>1||a.side>.2||a.lie>.2||a.akt==='suhlen')continue;let b=null,bd=1e9;for(const q of S){if(H.L.some(r=>Math.hypot(r.zx-q.x,r.zz-q.z)<.35))continue;if(W&&Math.abs(wi(Math.atan2(q.x-a.x,q.z-a.z)-q.yaw))>.6&&H.L.some(r=>Math.hypot(r.zx-q.x,r.zz-q.z)<1.3))continue;const d=Math.hypot(a.x-q.x,a.z-q.z)+(W&&quert({W},a,q)?6:0);if(d<bd){bd=d;b=q}}if(!b||bd>9)continue;
    const h={x:b.x,z:b.z,yaw:b.yaw,v:P.kind==='hen'?1:.9,t:0,fr:1,akt:'schauen'};a.halt=h;a.akt=null;a.toMud=a.unter=false;H.L.push({a,h,zx:b.x,zz:b.z,i:b.i,s:b.s,l:rr(1,4)})}}
  // Unterwegs: Steht jemand davor, wartet das Tier kurz und lässt es dann sein. Es drängelt sich nicht durch
  H.L=H.L.filter(q=>{const h=q.h,a=q.a;if(h.da)return true;if(a.halt!==h)return false;if(P.kind!=='hen'&&!h.fertig&&!h.seit){const s=Math.sin(h.yaw),c=Math.cos(h.yaw),dx=h.x-a.x,dz=h.z-a.z,df=dx*s+dz*c;if(Math.abs(dx*c-dz*s)<.8&&df>-.3&&df<2.6)h.seit=1}if(h.seit)h.eng=!!davor(P,a,0,1,true);const zu=davor(P,a,h.x-a.x,h.z-a.z);h.v=zu?0:P.kind==='hen'?1:.9;q.st=zu?(q.st||0)+dt:0;q.zeit=(q.zeit||0)+dt;if(q.st>1.1||q.zeit>11){frei(a,h);return false}return true});
  for(const q of H.L){q.h.guck=nah?[m.x,m.z]:null;if(!q.h.da)continue;q.l-=dt;if(q.l<0){if(q.h.akt==='schauen'){q.h.akt=P.kind==='cow'?(Math.random()<.45?'muhen':'fressen'):P.kind==='hen'?(Math.random()<.6?'gucken':'scharren'):(Math.random()<.6?'schnuppern':'fressen');q.l=P.kind==='cow'?2.9:2.2}else{q.h.akt='schauen';q.a.akt=null;q.l=rr(2.5,6)}}}}
 // Steht in Laufrichtung (dx,dz) ein anderes Tier im Weg?
 function davor(P,a,dx,dz,rund){const I=kit().I,Q=I.KO[P.kind],S=I.kapS(P.kind),h=Q.h*S,v=Q.v*S,w=2*Q.R*S+.07,l=Math.hypot(dx,dz)||1,s=Math.sin(a.yaw),c=Math.cos(a.yaw);for(let i=0;i<P.n;i++){const b=P.A[i];if(b===a)continue;const bs=Math.sin(b.yaw),bc=Math.cos(b.yaw);if(Math.abs(a.x-b.x)+Math.abs(a.z-b.z)>5)continue;
   if(I.nah(a.x+s*h,a.z+c*h,a.x+s*v,a.z+c*v,b.x+bs*h,b.z+bc*h,b.x+bs*v,b.z+bc*v)<(rund?w-.07:w)&&(rund||((b.x+bs*(h+v)/2-a.x)*dx+(b.z+bc*(h+v)/2-a.z)*dz)/l>0))return b}return null}
 // Hühner warten vor ihrem Futterkasten vorn am Tor
 function henWarte(P,R){const L=[];for(let i=0;i<6;i++){const x=R.hw-2.3+(i%3)*.68,z=R.hd-1.5-(i/3|0)*.72,p=R.welt(R.sp*x,z);L.push({x:p[0],z:p[1],yaw:R.yaw+(i%3-1)*-.2*R.sp})}return L}

 /* ---------- AUFTRITT IM GEHEGE ---------- */
 let requis=false;
 function requisiten(){if(requis)return;requis=true;const K=kit(),RB=K.RB;
  RB.fEimer=b=>{const t=[1.12,.9,.62];b.cyl(.22,.17,.3,C.wd,0,0,0,18,t);for(let i=0;i<14;i++){const a=i/14*TAU;b.boxC(.092,.29,.02,C.wd,Math.sin(a)*.198,.15,Math.cos(a)*.198,-.165*Math.cos(a),a,.165*Math.sin(a)*0,t.map(v=>v*(i%3?1.02:.86)),.005)}for(const[y,r]of[[.07,.19],[.24,.216]])b.g(new THREE.TorusGeometry(r,.013,6,24),C.dk,0,y,0,PI/2,0,0,1,1,1,1.4);b.g(new THREE.TorusGeometry(.215,.011,6,20,PI),C.dk,0,.29,0,0,0,0,1,1.05,1,1.5);b.cylC(.02,.02,.12,C.wd,0,.515,0,0,0,PI/2,8,1.1)};
  for(let n=0;n<4;n++){RB['fHeap'+n]=b=>{b.cyl(.195,.195,.02,C.wh,0,0,0,18,KT[n]);b.g(new THREE.SphereGeometry(.18,14,7,0,TAU,0,PI/2),C.wh,0,.01,0,0,0,0,1,.4,1,KT[n]);for(let i=0;i<14;i++)b.orb(.02,C.wh,Math.cos(i*2.4)*.042*Math.sqrt(i),.085-.005*i,Math.sin(i*2.4)*.042*Math.sqrt(i),1.2,.8,1,KT[n].map(v=>v*(i%2?1.2:.82)),6)};RB['fSack'+n]=b=>sackForm(b,n,0);RB['fOffen'+n]=b=>sackForm(b,n,1)}
  // Was in Kornsack und Trichter liegt: Weizen, Möhren, Kartoffeln oder Haselnüsse und Äpfel
  const zeug=(b,nr,R,y)=>{for(let i=0;i<16;i++){const a=i*2.4,q=R*Math.sqrt(i/16),X=Math.cos(a)*q,Z=Math.sin(a)*q,Y=y-.05*(i/16);if(nr===0||i%3===2)b.orb(.024,C.st,X,Y,Z,1.3,.8,1,i%2?[1.3,1.05,.55]:[1.1,.85,.4],6);
    else if(nr===1)b.g(new THREE.ConeGeometry(.032,.15,8),C.wh,X,Y+.015,Z,PI/2,a*1.7,0,1,1,1,[1.12,.5,.13]);else if(nr===2)b.orb(.046,C.wh,X,Y+.01,Z,1.25,.85,1,i%2?[.92,.74,.46]:[.84,.65,.38],8);
    else if(i%3)b.orb(.034,C.wd,X,Y+.012,Z,1,1.05,1,[.95,.72,.55],8);else b.orb(.062,C.rd,X,Y+.02,Z,1,.92,1,i%2?1:[.9,1.6,.7],9)}};
  for(let n=0;n<4;n++)RB['fKorn'+n]=b=>{b.g(new THREE.LatheGeometry([[0,0],[.15,.01],[.2,.07],[.21,.2],[.19,.38],[.2,.5],[.225,.52],[.2,.53],[.17,.46]].map(q=>new THREE.Vector2(...q)),16),C.wh,0,0,0,0,0,0,1,1,.8,[.92,.76,.52]);b.cyl(.16,.16,.03,C.st,0,.43,0,14,n===3?[.7,.45,.25]:[1.15,.92,.42]);zeug(b,n,.13,.475)};
  // Schwungrad mit Kurbel (dreht sich um x), Riemenscheibe, Windrad (dreht sich um z), Hebel, Seil mit Sack
  RB.fRad1=b=>{b.g(new THREE.TorusGeometry(.33,.035,8,28),C.dk,0,0,0,0,PI/2,0,1,1,1,1.5);for(let i=0;i<4;i++)b.boxC(.03,.64,.05,C.dk,0,0,0,i*PI/4,0,0,1.4,.01);b.cylC(.07,.07,.12,C.dk,0,0,0,0,0,PI/2,12,1.3);b.cylC(.03,.03,.2,C.wd,.1,.24,0,0,0,PI/2,10,[1.25,.98,.66])};
  RB.fRad2=b=>{b.g(new THREE.TorusGeometry(.42,.05,8,32),C.dk,0,0,0,0,PI/2,0,1,1,1,[1.5,.62,.5]);for(let i=0;i<6;i++)b.boxC(.035,.42,.05,C.dk,0,Math.cos(i*PI/3)*.2,Math.sin(i*PI/3)*.2,i*PI/3,0,0,[1.4,.6,.5],.01);b.cylC(.08,.08,.14,C.dk,0,0,0,0,0,PI/2,12,1.3);b.cylC(.03,.03,.22,C.wd,.12,.27,0,0,0,PI/2,10,[1.25,.98,.66])};
  RB.fScheibe=b=>{b.cylC(.25,.25,.1,C.wd,0,0,0,0,0,PI/2,22,[1.1,.92,.68]);for(const q of[-1,1])b.g(new THREE.TorusGeometry(.25,.018,6,24),C.wd2,q*.055,0,0,0,PI/2,0,1,1,1,1.1);for(let i=0;i<5;i++)b.cylC(.045,.045,.112,C.dk,0,Math.cos(i*TAU/5)*.14,Math.sin(i*TAU/5)*.14,0,0,PI/2,10,.6);b.cylC(.05,.05,.16,C.dk,0,0,0,0,0,PI/2,10,1.2)};
  RB.fMarke=b=>b.box(.092,.055,.016,C.dk,0,-.0275,0,0,[2.1,1.45,.95],.004);
  for(const k of[3,4,5])RB['fFlug'+k]=fluegel(TURM[k].r,k);
  RB.fRose=b=>{b.cylC(.055,.055,.12,C.dk,0,0,0,PI/2,0,0,12,1.4);for(let i=0;i<6;i++)frei3(b,q=>{q.boxC(.04,.26,.035,C.wd2,0,.15,0,0,0,0,1.05);q.g(new THREE.BoxGeometry(.22,.38,.022).rotateY(.45),i%2?C.rf:C.wh,0,.38,0,0,0,0,1,1,1,i%2?1.05:[1.04,.97,.84])},0,0,0,0,0,i*PI/3)};
  for(let n=0;n<4;n++)RB['fFuell'+n]=b=>{const t=n===3?[.7,.45,.25]:[1.15,.92,.42];b.boxC(.5,.02,.5,C.st,0,0,0,0,0,0,t,.01);b.g(new THREE.SphereGeometry(.2,12,6,0,TAU,0,PI/2),C.st,0,.0,0,0,0,0,1.1,.35,1.1,t);zeug(b,n,.21,.075)};
  RB.fHebel=b=>{b.boxC(.055,.66,.055,C.wd2,0,.33,0,0,0,0,1.15,.015);b.orb(.065,C.rd,0,.69,0,1,1,1,1.05,12);b.cylC(.05,.05,.14,C.dk,0,0,0,0,0,PI/2,10,1.2)};
  RB.fSeil=b=>{b.cylC(.014,.014,1.65,C.st,0,-.82,0,0,0,0,6,[1,.86,.6]);b.sub(0,-2.1,0,0,q=>sackForm(q,2,0,.9))};
  K.GH.fEimer=.515;if(CHARS.BEW)for(const k of['cow','pigB','pigT'])CHARS.BEW[k].fressen=[0,6,6]}
 const hebe=(K,H,S,g)=>{const q=S.q||1;K.haengen(H,'fEimer',q,g);eimerVoll(K,S,g)};
 function eimerVoll(K,S,g=1){const m=K.rq('fEimer'),n='fHeap'+S.nr,v=S.rest==null?1:S.rest;if(v<.03||!m.visible){K.weg_(n);return}const h=K.rq(n),p=new THREE.Vector3(0,.1+.13*v,0).applyMatrix4(m.matrixWorld);h.visible=true;h.position.copy(p);h.quaternion.copy(m.quaternion);h.scale.setScalar(m.scale.x*(.84+.12*v))}
 function artHuhn(K){return{
  plan(S){S.nr=0;S.rest=1;const P=S.P,J=P.info,R=TUN.rahmen(P),k=K.kam();let b=null,bs=1e9;for(let i=0;i<14;i++){const m=koernerPlatz(P);for(let j=0;j<16;j++){const a=j/16*TAU,x=m[0]+Math.sin(a)*1.95,z=m[1]+Math.cos(a)*1.95,quer=Math.abs(Math.sin(a)*k[0]+Math.cos(a)*k[1]);if(K.gesperrt(P,x,z,true,null,.38))continue;const wx=R.tor[0]-x,wz=R.tor[1]-z,u=cl(((m[0]-x)*wx+(m[1]-z)*wz)/(wx*wx+wz*wz||1),0,1),ab=Math.hypot(x+wx*u-m[0],z+wz*u-m[1]),w=quer*1.8+Math.max(0,1.85-ab)*3+Math.hypot(x-R.tor[0],z-R.tor[1])*.16+K.verdeckt(P,x,z,k)*.3;if(w<bs){bs=w;b={m,x,z,yaw:a+PI}}}}if(!b)return null;S.m=b.m;return{x:b.x,z:b.z,yaw:b.yaw}},
  sek:()=>4.9,
  pose(S,t,w,ov){const u=S.wu||0,g=S.gr||0;ov[TP]+=(.2*g-.04+.14*u)*w;ov[TY]+=S.q*(.28*g-.5*u)*w*-1;ov[NP]+=.12*w;ov[TR]+=.03*S.q*g*w;ov[LLP]+=.12*u*w;ov[LRP]-=.1*u*w;ov[HY]-=.02*g*w},
  nach(S,H,t,dt){const y=H.m.yaw,q=S.q,sn=Math.sin(y),cs=Math.cos(y),P=(r,f)=>[H.m.x-cs*r+sn*f,H.m.z+sn*r+cs*f];if(!S.F){S.F=frissLos(S.o.id,.75,S.m)||{};if(S.F.t0)S.F.dauer=9.6}
   // Eimer am linken Arm, die andere Hand greift hinein und wirft im Bogen
   const e=P(-q*.36,.36);{const m=K.rq('fEimer');m.visible=true;m.position.set(e[0],.72,e[1]);m.rotation.set(0,y,0);m.scale.setScalar(1);m.updateMatrixWorld();S.rest=1-.85*cl(t/4.4,0,1);eimerVoll(K,S);const h=P(-q*.36,.36);K.greif(H,-q,h[0],1.24,h[1],1)}
   const je=1.08,z=t-.25,i=Math.floor(z/je),u=z/je-i;if(z<0||i>3){S.wu=S.gr=0;const r=P(q*.4,.2);K.greif(H,q,r[0],.85,r[1],.6);return}
   const g=berg(0,.22,.3,.46,u),w=sst(.38,.62,u)*(1-sst(.78,1,u));S.gr=g;S.wu=w;const a=P(-q*.32,.4),b=P(q*.55,.12),k=P(q*.12,.78),s1=sst(.3,.46,u),s2=sst(.46,.64,u),s3=sst(.78,1,u),x=mix(mix(mix(a[0],b[0],s1),k[0],s2),a[0],s3),yy=mix(mix(mix(1.06,.98,s1),1.42,s2),1.06,s3),zz=mix(mix(mix(a[1],b[1],s1),k[1],s2),a[1],s3);K.greif(H,q,x,yy,zz,1);
   if(u>.57&&S.wn!==i){S.wn=i;laut('rupf');const o=K.hand(H,q),dr=(i-1.5)*.38;for(let n=0;n<15;n++){const r=Math.sqrt(Math.random())*.5,w2=Math.random()*TAU,tx=S.m[0]+Math.sin(w2)*r-cs*dr,tz=S.m[1]+Math.cos(w2)*r+sn*dr,T=rr(.46,.62);CHARS.wurf(o.x,o.y,o.z,tx,.03,tz,T,.032,new THREE.Color(n%3?0xeab93c:0xffd877));if(S.F.korn&&n<11)koernchen(S.F,uhr+T,tx,tz)}}},
  trage:(H,S,g=1)=>hebe(K,H,S,g)}}
 function artTrog(K,typ){return{
  plan(S){S.nr=NR_[SORTE[typ]];S.rest=1;const P=S.P,R=TUN.rahmen(P),W=trogW(P,R);if(!W)return null;S.W=W;const T=W.T,k=K.kam();let b=null,bs=1e9;for(const q of[1,-1])for(const dz of[0,-.25,.25,-.5]){const x=T.x+q*(W.l/2+.56),p=W.welt(x,T.z+dz);if(K.gesperrt(P,p[0],p[1],false,null,.1))continue;const e=W.welt(T.x+q*(W.l/2-.3),T.z),w=(q<0?1.5:0)+Math.abs(dz)+K.verdeckt(P,p[0],p[1],k)*.3;if(w<bs){bs=w;b={x:p[0],z:p[1],yaw:Math.atan2(e[0]-p[0],e[1]-p[1]),q}}}
   if(!b)return null;S.sei=b.q;S.platz=[b.x,b.z,typ==='kuehe'?1.7:1.35];return b},
  sek:()=>4.2,
  pose(S,t,w,ov){const k=berg(.2,.8,2.9,3.4,t),r=berg(1,1.2,2.6,2.8,t),h=berg(3.2,3.5,3.8,4.1,t);ov[TP]+=(.36*k-.05*h)*w;ov[HY]-=.05*k*w;ov[LLP]+=.24*k*w;ov[LRP]-=.2*k*w;ov[LLA]+=.07*w;ov[LRA]+=.07*w;ov[TR]+=.03*Math.sin(t*15)*r*w;ov[NP]+=(.12*k-.12*h)*w;ov[NY]+=.35*h*w},
  nach(S,H,t,dt){const y=H.m.yaw,sn=Math.sin(y),cs=Math.cos(y),P=(r,f)=>[H.m.x-cs*r+sn*f,H.m.z+sn*r+cs*f],q=S.q,m=K.rq('fEimer'),an=sst(0,.45,t)*(1-sst(3.5,4,t)),ki=berg(.75,1.15,2.75,3.15,t),r=berg(1.05,1.2,2.6,2.75,t);
   // Eimer vor den Bauch nehmen, über den Trog halten, kippen und schütteln
   const s=P(q*.7,.06),v=P(0,mix(.5,.7,ki)),hy=.86+.12*ki,x=mix(s[0],v[0],an),z=mix(s[1],v[1],an),yy=mix(.36,hy,an)+.02*Math.sin(t*17)*r;m.visible=true;m.position.set(x,yy,z);m.rotation.set(1.95*ki+.1*Math.sin(t*17)*r,y,0);m.scale.setScalar(1);m.updateMatrixWorld();S.rest=1-sst(1,2.5,t);eimerVoll(K,S);
   for(const u of[1,-1]){const p=new THREE.Vector3(-u*.215,.2,.02).applyMatrix4(m.matrixWorld);if(an<.98&&u!==q){K.greif(H,u,p.x,p.y,p.z,an)}else if(an<.98){K.greif(H,u,mix(s[0],p.x,an),mix(.88,p.y,an),mix(s[1],p.z,an),1)}else K.greif(H,u,p.x,p.y,p.z,1)}
   if(!S.F&&t>1.15){S.F=frissLos(S.o.id,1.5)||{};if(S.F.L)S.F.gies=uhr}
   if(r>.4){const o=new THREE.Vector3(0,.3,.17).applyMatrix4(m.matrixWorld);for(let i=0;i<3;i++)K.I.kruemel(o.x+rr(-.09,.09),o.y,o.z+rr(-.05,.05),sn*rr(.1,.9),rr(-.4,.2),cs*rr(.1,.9),rr(.02,.042),K.farbe(KORN[S.nr]),rr(.4,.6),0);if(Math.random()<dt*9)K.I.kruemel(o.x,.5,o.z,sn*.5,.35,cs*.5,.1,K.F.stroh,.9,1);if(S.kl!==Math.floor(t/.24)){S.kl=Math.floor(t/.24);laut('tipp')}}},
  trage:(H,S,g=1)=>hebe(K,H,S,g)}}
 let AR=null;
 function art(o,j){if(!j||j.kind!=='fuettern')return null;const K=kit();if(!K.K)return null;requisiten();if(!AR)AR={huehner:artHuhn(K),kuehe:artTrog(K,'kuehe'),schweine:artTrog(K,'schweine'),trueffel:artTrog(K,'trueffel')};return AR[o.type]||null}
 // Kopfbewegung am Trog: tief hinein, malmen, zwischendurch kauend hochschauen
 function fressen(Z,O,t,e,a,kind){const z=a.zufall||0,k=(t+z*.7)%4.2,hoch=k>3.4?sst(3.4,3.6,k)*(1-sst(3.95,4.2,k)):0;if(kind==='cow'){Z[3]=mix(-.62,mix(.44,.02,hoch),e);Z[5]=mix(.16,mix(.86,.34,hoch),e);Z[4]=.13*Math.sin(t*.9+z)*e*(1-hoch);O[5]+=(.07*Math.sin(t*8.5)-.1*Math.max(0,Math.sin(t*2.1)))*e*(1-hoch);O[7]+=.05*Math.sin(t*7)*e;O[6]+=.05*Math.cos(t*7)*e;return}
  Z[1]=.07*e;Z[3]=mix(0,mix(.62,.02,hoch),e);O[3]+=(.09*Math.sin(t*15)+.1*Math.max(0,Math.sin(t*3.1)))*e*(1-hoch);Z[4]=.2*Math.sin(t*1.5+z)*e*(1-hoch);O[4]+=.05*Math.sin(t*15+1)*e;O[0]+=.008*Math.sin(t*15)*e}

 /* ---------- WAS IM TROG LIEGT (world.js ruft zeig bei jedem Abgleich) ---------- */
 let gebaut=false;
 function welt(k){gebaut=true;const mk=(n,f,cap)=>{const b=new k.Bd(false);f(b);const d=k.dyn(n,b.geo(),k.W.mats.base,cap,'hof',true);d.m.castShadow=false};
  mk('futterM',b=>{b.boxC(.98,.08,.26,C.wh,0,.0,0,0,0,0,[.86,.84,.8],.03);for(let i=0;i<16;i++)b.orb(.075,C.wh,-.43+(i%8)*.123,.045+(i%3)*.012,(i>7?1:-1)*.055+((i*5)%3-1)*.02,1.15,.62,1,[1.08,.92,1][i%3],7);for(let i=0;i<14;i++)b.orb(.026,C.wh,-.44+i*.067,.105,((i*7)%5-2)*.035,1.2,.8,1,i%2?1.22:.8,5)},24);
  // Trüffelschweine: Haselnüsse und Apfelstücke, in eigenen Farben
  mk('futterT',b=>{b.boxC(.98,.08,.26,C.wd2,0,.0,0,0,0,0,[.85,.75,.68],.03);for(let i=0;i<17;i++){const x=-.44+(i%9)*.11,z=(i>8?1:-1)*.055+((i*5)%3-1)*.022,y=.055+(i%3)*.01;if(i%4===1){b.orb(.06,C.rd,x,y+.01,z,1,.85,.8,i%8===1?1:[.95,1.5,.7],9);b.orb(.048,C.wh,x,y+.018,z+.022,1,.85,.7,[1.1,1.02,.72],8)}else b.orb(.043,C.wd,x,y,z,1,1.05,1,i%2?[1,.76,.58]:[.78,.58,.44],8)}for(let i=0;i<8;i++)b.orb(.022,C.st,-.42+i*.12,.1,((i*7)%5-2)*.035,1.3,.8,1,[1.15,.9,.45],5)},24);
  mk('futterK',b=>{for(let i=0;i<3;i++)b.orb(.026,C.wh,Math.cos(i*2.1)*.035,.014,Math.sin(i*2.1)*.035,1.35,.7,1,i%2?1.1:.95,6)},120)}
 function zeig(o,v,R,stell){if(!gebaut)return;const F=FR[o.id],l=F?Math.min(F.gies!=null?sst(0,1.3,uhr-F.gies):uhr>F.t0?1:0,uhr<F.t0+.6?1:fuell(F)):0;
  if(o.type==='huehner'){// Futterkasten: voll, solange die Hühner satt sind
   const p=R.welt(R.sp*(R.hw-1.4),R.hd-.75);if(!v.hungrig){const f=v.trog==null?1:.3+.7*v.trog;stell('futterM',p[0],.155-.05*(1-f),p[1],0,R.yaw,0,1.3,.55*f,.9,KORN[0])};if(F)for(const k of F.korn)if(uhr>k.ab&&uhr<k.bis)stell('futterK',k.x,.012,k.z,0,k.r,0,1,1,1,KORN[0]);return}
  const bleibt=v.trog||0,TW=F&&F.W||(bleibt>0?trogW(o,R):null);if(!TW)return;
  if(!F||l<bleibt&&uhr>=F.t0+.6){TW.stuecke.forEach(p=>{const k=.25+.75*bleibt,nr=NR_[SORTE[o.type]];stell(nr===3?'futterT':'futterM',p[0],TW.hoch-.05+.11*k,p[1],0,R.yaw,0,1,.5+1.15*k,1.05,nr===3?0xffffff:KORN[nr])});return}
  if(l<=.02||!F.W)return;const n=F.W.stuecke.length;F.W.stuecke.forEach((p,i)=>{const nah=F.gies!=null?cl((sst(0,1.3,uhr-F.gies)*n*1.15-(R.sp*0+(n-1-i))),0,1):1,k=uhr<F.t0+.6?nah:l;if(k>.03)stell(F.nr===3?'futterT':'futterM',p[0],F.W.hoch-.05+.11*k,p[1],0,R.yaw,0,1,.5+1.15*k,1.05,F.nr===3?0xffffff:KORN[F.nr])})}

 /* ---------- MÜHLE: was sich bewegt, und der Auftritt der Figur ---------- */
 const MB={o:null,v:null,t:0,d:0,dr:0,wd:0,fahrt:0,win:0};let MF=null,MT=null;   // MF Auftritt an der Mühle, MT Sack, den die Figur danach noch trägt
 const rahmenM=o=>{const a=(o.rot|0)*PI/2,k=Math.cos(a),s=Math.sin(a);return{a,P:(x,z)=>[o.x+x*k+z*s,o.z-x*s+z*k]}};
 const setz=(K,n,i,R,x,y,z,ry=0,rx=0,rz=0,s=1)=>{const p=R.P(x,z),m=K.stell(n,i,p[0],y,p[1],R.a+ry,rx,rz,s);m.ofen=1;return m};
 // alles ausblenden, was nicht gerade zum Auftritt gehört (sz = Zeitpunkt, zu dem der Auftritt es zuletzt gestellt hat)
 const leeren=K=>{for(const k in K.RQ){const m=K.RQ[k];if(m&&m.futter&&!(uhr-m.sz<.2))m.visible=false}};
 // Zwischen dem Ende der Bewegung und dem Verbuchen bleibt alles, wie die Figur es hinterlassen hat (siehe halt in hofkueche.js). Sonst lagen nach dem Abholen kurz alle Säcke wieder da (Jarvis, 28.12.2026)
 const haltM=v=>{const h=MB.hl;if(!h)return null;if(uhr>h.bis||(h.k==='mahlen'?v.busy||v.ready:!v.ready)){MB.hl=null;return null}return h.k};
 function zeigMuehle(dt){const K=kit();if(!K.K)return;if((MB.t-=dt)<=0){MB.t=.35;const o=GAME.objects().find(q=>q.type==='futtermuehle');MB.o=o&&(!o.state||o.state==='ok')?o:null;MB.v=MB.o?GAME.view(o.id)||{}:null}
  const o=MB.o,v=MB.v,U=typeof UI!=='undefined'&&UI.state,da=o&&WORLD.area==='hof'&&!v.upgrading&&!(U&&(U.placing||U.edit));leeren(K);if(!da){MB.fahrt=0;return}requisiten();
  const L=v.stars||1,R=rahmenM(o),ar=MF&&MF.phase==='arbeit'&&MF.o.id===o.id?MF:null,busy=v.busy,set=(...q)=>{const m=setz(K,...q);m.futter=1;return m},hl=ar?null:haltM(v),ma=ar&&ar.art==='mahlen'||hl==='mahlen',nr=ma?(ar||MB.hl).nr:NR_[v.recipe]||0;
  // Antrieb: fährt weich an und läuft weich aus
  const soll=ar&&ar.art==='mahlen'?(L<3?ar.kur||0:ar.heb||0)*1:busy||hl==='mahlen'?1:0;MB.fahrt+=(soll-MB.fahrt)*(1-Math.exp(-dt*(soll?2.2:1.1)));if(ar&&ar.art==='mahlen'&&L<3){if(ar.kw!=null)MB.dr=ar.kw}else MB.dr+=dt*MB.fahrt*(L<3?2.6:4.6);MB.wd+=dt*(L<3?0:.2+MB.fahrt*1.15);
  if(L<3)set('fRad'+L,0,R,RK[0]+.02,RK[1],RK[2],0,MB.dr);
  else{const y1=RK[1],y0=RY(),z0=RZ,z1=RK[2],x=RK[0]+.02;set('fScheibe',0,R,x,y1,z1,0,MB.dr);set('fScheibe',1,R,x,y0,z0,0,MB.dr);
   // Riemen: 26 Glieder laufen im Kreis um beide Scheiben
   const l=Math.hypot(y0-y1,z0-z1),w=Math.atan2(z0-z1,y0-y1),r=.262,um=2*l+TAU*r,N=30;for(let i=0;i<N;i++){let s=((i/N*um+MB.dr*r)%um+um)%um,yy,zz,rx;const cy=Math.cos(w),sy=Math.sin(w);   // entlang: (cy,sy) in (y,z); quer: (-sy,cy)
     if(s<l){yy=y1+cy*s-sy*r;zz=z1+sy*s+cy*r;rx=w}else if(s<l+PI*r){const a=(s-l)/r;yy=y0-sy*r*Math.cos(a)+cy*r*Math.sin(a);zz=z0+cy*r*Math.cos(a)+sy*r*Math.sin(a);rx=w-a}else if(s<2*l+PI*r){const q=s-l-PI*r;yy=y0-cy*q+sy*r;zz=z0-sy*q-cy*r;rx=w+PI}else{const a=(s-2*l-PI*r)/r;yy=y1+sy*r*Math.cos(a)-cy*r*Math.sin(a);zz=z1-cy*r*Math.cos(a)-sy*r*Math.sin(a);rx=w+PI-a}
     const m=set('fMarke',i,R,x,yy,zz,0,rx);m.scale.set(1,um/N/.055*1.04,1)}
   {const T=TURM[L],m=set('fFlug'+L,0,R,M0.x,T.hub,M0.z+T.zn,0,-NEIG,-MB.wd);m.castShadow=true;if(L>=5){const r=ROSE(T),q=set('fRose',0,R,r.x,r.y,r.z,r.w,0,-MB.wd*3.1);q.castShadow=true}}
   const he=ar&&ar.heb!=null&&ar.art==='mahlen'?ar.heb:busy||hl==='mahlen'?1:0;set('fHebel',0,R,-.42,.6,1.28,0,mix(-.42,.42,he),0)
   if(L>=4){const sw=.05*Math.sin(uhr*1.1)+.03*Math.sin(uhr*1.9);set('fSeil',0,R,AUFZ.x,AUFZ.y(L),M0.z,sw*2,0,sw*.6)}}
  // Korn im Trichter: steigt beim Einschütten, sinkt beim Mahlen
  {const f=ar&&ar.art==='mahlen'?sst(1.15,1.8,ar.t):hl==='mahlen'?1:busy?1-.9*v.progress:0;if(f>.05)set('fFuell'+nr,0,R,MW[0],1.2+.17*f,MW[1],0,0,0,.42+.53*f)}
  // Säcke: fertige stehen rechts, der letzte füllt sich unter dem Auslauf
  const n=SICHT(v.out||0);let zu=busy?Math.min(n-1,Math.floor(v.progress*n)):v.ready?n-1:0,fu=busy?cl(v.progress*n-zu,0,1):v.ready?1:0;if(ar&&ar.art==='saecke'||hl==='saecke')return;
  // Beim Mahlen stellt sich der leere Sack schon unter den Auslauf, sobald das Mahlwerk läuft
  if(ma&&!busy&&!v.ready){const g=ar?sst(2.5,2.9,ar.t):1;if(g>.02)set('fOffen'+nr,0,R,SACK[0],.01,SACK[1],.2).scale.set(.82*g,.4*g,.82*g)}
  else if(n){for(let i=0;i<zu;i++){const p=REIHE[i%9];set('fSack'+nr,i,R,p[0],L>2?.035:.01,p[1],i*1.7)}
   const m=set(fu>.55?'fOffen'+nr:'fOffen'+nr,0,R,SACK[0],.01,SACK[1],.2);m.scale.set(.82+.12*fu,.4+.5*fu,.82+.12*fu)}
  if(MB.fahrt>.35&&(MB.d-=dt)<=0){MB.d=.1;const F=K.F,p=R.P(MW[0]+rr(-.1,.1),MW[1]+.98);K.I.kruemel(p[0],.54,p[1],rr(-.1,.1),rr(-.5,-.1),rr(-.05,.15),rr(.018,.03),K.farbe(KORN[nr]),.4,0);if(Math.random()<.4){const q=R.P(MW[0]+rr(-.35,.35),MW[1]+rr(-.2,.4));K.I.kruemel(q[0],rr(.95,1.15),q[1],rr(-.2,.2),rr(.15,.4),rr(0,.25),rr(.04,.09),MEHL,rr(.8,1.3),1)}}}
 const MEHL=new THREE.Color('#e9d8b0');
 // Losgehen: Platz neben dem Mahlwerk (zum Mahlen) oder vor dem Auslauf (zum Abholen)
 function back(o,j){const K=kit();if(!K.K||!K.I.AV.H||o.area!==WORLD.area)return null;requisiten();const v=GAME.view(o.id)||{},R=rahmenM(o),hol=j.kind==='saecke',p=R.P(...(hol?STEH2:STEH));MT=null;MF={o,j,R,L:v.stars||1,art:j.kind,nr:NR_[j.rec]||0,n:SICHT(v.out||3),phase:'hin',t:0,g:0,x:p[0],z:p[1]};return p}
 const hat=j=>!!(MF&&MF.j===j);
 function rein(j){const F=MF,K=kit(),m=K.I.AV.H.m;if(!F||F.j!==j)return true;if(Math.hypot(m.x-F.x,m.z-F.z)>.5){MF=null;return true}F.y0=F.R.a-PI/2+(F.art==='saecke'?-.06:.05);F.sek=j.sec=F.art==='saecke'?3.7:F.L<3?5.4:5;j.anim='tun';F.phase='arbeit';F.q=1;return true}
 const dreh=()=>MF&&MF.phase==='arbeit'?{yaw:MF.y0}:null;
 function ende(){const F=MF;if(!F)return;MF=null;if(F.phase==='arbeit'&&F.t>.3&&!F.j.cancel)MB.hl={k:F.art,nr:F.nr,bis:uhr+2.5};for(const n of['fKorn'+F.nr,'fOffen0','fOffen1','fOffen2','fOffen3'])kit().weg_(n);if(F.art==='saecke'&&F.trag)MT={F,g:1};MB.t=0;kit().K.wach(200)}
 function pose(H,t,w,ov){const F=MF;if(!F||F.phase!=='arbeit')return false;
  if(F.art==='mahlen'){const b=berg(0,.28,.42,.75,t),k=berg(.7,1.1,1.85,2.2,t);K_knie(ov,.85*b,w);/* in die Knie, damit der Kopf nicht an den Trichter kommt */ov[TP]+=(.2*b+.12*k)*w;ov[NP]+=(.1*b-.12*k)*w;ov[HY]+=.03*k*w;ov[LLP]+=.22*k*w;ov[LRP]-=.18*k*w;ov[LLA]+=.07*w;ov[LRA]+=.07*w;
   if(F.L<3){const a=berg(2.4,2.6,5,5.3,t),s=Math.sin(F.kw||0),c0=Math.cos(F.kw||0);ov[TP]+=(.2+.13*s)*a*w;ov[HY]-=(.03-.03*c0)*a*w;ov[TY]-=.14*a*w;ov[LLP]+=.22*a*w;ov[LRP]-=.2*a*w}
   else{const a=berg(2.35,2.65,3.1,3.4,t),z=berg(3.3,3.65,4.6,4.9,t);ov[TP]+=(.26*a-.14*z)*w;ov[TY]+=.35*a*w;ov[NP]-=.5*z*w;ov[NY]-=.35*z*w}}
  else{const b=berg(.1,.4,1.15,1.55,t),h=berg(1.55,1.9,9,10,t);K_knie(ov,.55*b,w);ov[TP]+=(.52*b-.1*h)*w;ov[NP]-=.08*b*w;ov[TR]+=.04*Math.sin(t*11)*berg(.4,.55,.95,1.1,t)*w}return true}
 const K_knie=(ov,k,w)=>{ov[HY]-=.2*k*w;ov[LLP]+=.7*k*w;ov[LRP]-=.55*k*w;ov[LLA]+=.08*k*w;ov[LRA]+=.08*k*w};
 // liefert true, wenn die Figur gerade zur Mühle gehört
 function nach(H,dt){const K=kit();if(MT&&!MF){MT.g-=dt*1.1;const g=Math.min(1,MT.g*1.7);if(g<=.03){K.weg_('fSack'+MT.F.nr,20,21);MT=null}else{H.grp.updateMatrixWorld(true);arme(K,H,MT.F,1,g)}return false}
  const F=MF;if(!F)return false;H.grp.updateMatrixWorld(true);if(F.phase!=='arbeit'||K.I.AV.anim!=='tun'){if(F.phase==='arbeit'&&F.trag)arme(K,H,F,1);return true}const t=F.t=Math.min(H.actT,F.sek),R=F.R;(F.art==='mahlen'?mahlen:saecke)(K,F,H,t,dt,R);return true}
 function mahlen(K,F,H,t,dt,R){const y=H.m.yaw,sn=Math.sin(y),cs=Math.cos(y),P=(r,f)=>[H.m.x-cs*r+sn*f,H.m.z+sn*r+cs*f];
  // Kornsack vom Boden heben, über den Trichter halten, auskippen
  const g=sst(0,.12,t)*(1-sst(2.15,2.35,t)),he=sst(.3,.95,t)*(1-sst(1.85,2.2,t)),ki=berg(.95,1.25,1.75,1.95,t),u=P(.16,.46),o=P(0,.5),x=mix(u[0],o[0],he),z=mix(u[1],o[1],he),yy=mix(.02,1.32,he)+.36*ki+.012*Math.sin(t*24)*ki;
  if(g>.02){const m=K.stell('fKorn'+F.nr,0,x,yy,z,y,1.75*ki,0,g);m.updateMatrixWorld();for(const q of[1,-1]){const p=new THREE.Vector3(-q*.2,.2,-.02).applyMatrix4(m.matrixWorld);K.greif(H,q,p.x,p.y,p.z,sst(.05,.25,t)*(1-sst(2.1,2.3,t)))}
   if(ki>.75){const e=new THREE.Vector3(0,.5,0).applyMatrix4(m.matrixWorld),q=R.P(...MW);for(let i=0;i<3;i++){const T=.24;K.I.kruemel(e.x+rr(-.07,.07),e.y,e.z+rr(-.07,.07),(q[0]-e.x)/T*rr(.7,1),rr(-.3,.2),(q[1]-e.z)/T*rr(.7,1),rr(.02,.036),K.farbe(i%2?KORN[F.nr]:F.nr===2?0xe8d08a:F.nr===1?0xe8822f:F.nr===3?0xb5814a:0xd9a03a),T+.05,0)}if(Math.random()<dt*10)K.I.kruemel(q[0],1.55,q[1],rr(-.3,.3),rr(.2,.5),rr(-.2,.3),rr(.04,.08),MEHL,.9,1);if(F.kl!==Math.floor(t/.16)){F.kl=Math.floor(t/.16);laut('tipp')}}}
  if(F.L<3){// Kurbel drehen: Die Hand bleibt am Griff
   const a=berg(2.35,2.62,5.05,5.3,t),l=cl(t-2.55,0,2.65),w=l<.6?l*l*3:1.08+(l-.6)*5.4;F.kur=a;F.kw=(F.k0==null?(F.k0=MB.dr%TAU):F.k0)+w;const r=F.L===1?.24:.27,p=R.P(RK[0]+(F.L===1?.17:.2),RK[2]+Math.sin(F.kw)*r);K.greif(H,1,p[0],RK[1]+Math.cos(F.kw)*r,p[1],a);const s=P(-.3,.34);K.greif(H,-1,s[0],1.0,s[1],a*.75);
   const n=Math.floor(F.kw/PI);if(a>.8&&F.kn!==n){F.kn=n;laut('klopf',.5)}}
  else{const a=berg(2.35,2.6,3.15,3.4,t);F.heb=sst(2.62,3.05,t);const w=mix(-.42,.42,F.heb),p=R.P(-.42,1.28+Math.sin(w)*.66);K.greif(H,-1,p[0],.6+Math.cos(w)*.66,p[1],a);if(F.heb>.5&&!F.hk){F.hk=1;laut('klopf')}
   const z=berg(3.45,3.75,4.6,4.9,t);if(z>.01){const s=P(.42,.05),s2=P(-.42,.05);K.greif(H,1,s[0],.86,s[1],z*.9);K.greif(H,-1,s2[0],.86,s2[1],z*.9)}}}
 // Sack vor der Brust in beiden Armen
 function arme(K,H,F,w,g=1){const y=H.m.yaw,sn=Math.sin(y),cs=Math.cos(y),f=.47,x=H.m.x+sn*f,z=H.m.z+cs*f,h=.74+.015*Math.sin(H.ph*2)*(H.walkW||0);const m=K.stell('fSack'+F.nr,20,x,h,z,y,.0,.08,g);m.updateMatrixWorld();for(const q of[1,-1]){const p=new THREE.Vector3(-q*.2,.14,.06).applyMatrix4(m.matrixWorld);K.greif(H,q,p.x,p.y,p.z,w)}}
 function saecke(K,F,H,t,dt,R){const s=R.P(...SACK),ry=R.a+.2,zu=t>1.02;
  // zubinden: Beide Hände ziehen das Band fest, dann ist der Sack zu
  if(t<1.5){const m=K.stell(zu?'fSack'+F.nr:'fOffen'+F.nr,zu?20:0,s[0],.01,s[1],ry+.05*Math.sin(t*22)*berg(.45,.6,.95,1.1,t),0,0,1);m.sz=uhr;if(!zu){const e=berg(.7,1.02,1.1,1.2,t);m.scale.set(1-.12*e,1+.1*e,1-.12*e)}else{K.weg_('fOffen'+F.nr,0,1);if(!F.zu){F.zu=1;laut('rupf');K.wolke(s[0],.55,s[1],5,MEHL,.07,.5,1,.8)}}
   const z=.07+.05*Math.abs(Math.sin(t*11)),y=H.m.yaw,cs=Math.cos(y),sn=Math.sin(y),a=berg(.15,.42,1.1,1.45,t),l=sst(1.1,1.45,t);for(const q of[1,-1]){const hx=s[0]-cs*q*mix(z,.23,l)-sn*.03,hz=s[1]+sn*q*mix(z,.23,l)-cs*.03;K.greif(H,q,hx,mix(.55,.18,l),hz,Math.max(a,l))}}
  else{const e=sst(1.5,1.98,t),y=H.m.yaw,x=H.m.x+Math.sin(y)*.47,z=H.m.z+Math.cos(y)*.47,m=K.stell('fSack'+F.nr,20,mix(s[0],x,e),mix(.01,.74,e)+.1*Math.sin(e*PI),mix(s[1],z,e),mix(ry,y,e),0,.08*e,1);m.updateMatrixWorld();for(const q of[1,-1]){const p=new THREE.Vector3(-q*.2,.14,.06).applyMatrix4(m.matrixWorld);K.greif(H,q,p.x,p.y,p.z,1)}F.trag=t>1.6}
  // die übrigen Säcke hüpfen einer nach dem anderen weg, in die Scheune
  const n=F.n-1,je=Math.min(.34,1.5/Math.max(1,n));for(let i=0;i<n;i++){const p=REIHE[i%9],w=R.P(p[0],p[1]),u=(t-1.95-i*je)/.42;if(u>=1){K.weg_('fSack'+F.nr,i,i+1);if(!(F.wg>i)){F.wg=i+1;laut('plop');K.wolke(w[0],1.1,w[1],6,K.F.gold,.05,.8,1,.7)}continue}const v=cl(u,0,1),d=-.12*berg(0,.25,.25,.5,v),m=K.stell('fSack'+F.nr,i,w[0],.01+1.1*v*v+.25*Math.sin(v*PI),w[1],R.a+i*1.7+v*2,0,0,1-.75*sst(.55,1,v));m.scale.y*=1+d;m.futter=1;m.sz=uhr}}

 /* ---------- JEDES BILD (aus TUN.update) ---------- */
 function update(dt){const K=kit();if(!K.K||!K.I.AV.H)return;uhr+=dt;requisiten();
  if(MF){const q=GAME.queue,da=q&&q.includes(MF.j)&&!MF.j.cancel;if(!da||MF.phase==='arbeit'&&K.I.AV.anim!=='tun'&&(MF.t>.3||MF.j.booked)||K.I.wohnt()||WORLD.area!=='hof')ende();else K.K.wach(80)}
  for(const id in FR){const F=FR[id],t=uhr-F.t0;K.K.wach(120);if(F.info!==F.P.info||F.P.asleep||F.P.hidden||F.P.area!==WORLD.area||t>F.dauer){const hen=F.hen,gut=t>F.dauer;const P=F.P,L=F.L.slice();frissEnde(id);if(gut&&L.length){const a=L[L.length>>1].a;TUN.herz(a.x,P.kind==='cow'?1.9:P.kind==='hen'?.9:1.2,a.z,3);if(P.kind!=='cow'&&!P.asleep)K.I.starte(a,P.kind,hen?'flattern':'hopsen')}continue}
   for(let i=0;i<F.L.length;i++){const q=F.L[i],a=q.a,h=q.h;if(t>-.25+q.ab&&!q.los){q.los=1;if(!a.halt||a.halt===h){a.halt=h;a.akt=null;a.unter=a.toMud=false;a.eilig=F.hen;h.t=0}}
     if(!q.los)continue;if(h.pf.length>1&&Math.hypot(a.x-h.x,a.z-h.z)<(h.pf.length>2?.55:.22)){h.pf.shift();[h.x,h.z]=h.pf[0];h.nah=0;h.da=false;h.ger=h.pf.length===1}if(F.W&&!q.s&&!h.da&&!h.seit&&!h.fertig){const z=h.pf[h.pf.length-1],s=Math.sin(h.yaw),c=Math.cos(h.yaw),dx=z[0]-a.x,dz=z[1]-a.z,df=dx*s+dz*c;if(Math.abs(dx*c-dz*s)<(P0(F).kind==='cow'?1.7:1.2)&&df>-.4&&df<3.6){h.seit=1;h.fr=1;h.x=z[0];h.z=z[1];h.pf=[z];h.ger=false}}
     if(h.seit){h.eng=!!davor(P0(F),a,0,1,true);h.v=V0(F)}else if(!h.da){h.eng=!!davor(P0(F),a,0,1,true);// Vortritt, damit sich niemand durch einen anderen schiebt: Wer gerade zum Trog hineingeht, geht zuerst; sonst zählt die Reihenfolge. Wer lange wartet, geht langsam weiter
      const b=davor(P0(F),a,h.x-a.x,h.z-a.z),k=b?F.L.findIndex(z=>z.a===b):-1,B=k<0?null:F.L[k].h,V=V0(F),nah=Math.hypot(h.x-a.x,h.z-a.z)<.5;
      const vor=b&&!nah&&(h.ger?!B||!B.da:!B||B.da||B.ger&&B.v>0||!B.ger&&k<i);q.st=vor?(q.st||0)+dt:Math.max(0,(q.st||0)-dt);h.v=vor?q.st>1.6?V*.3:0:b&&!h.ger?V*.45:V;
      if(h.ger&&F.W)h.fr=!vor&&(nah||Math.abs(wi(Math.atan2(h.x-a.x,h.z-a.z)-a.yaw))<.32)?2:1}if(h.da){a.eilig=false;h.akt=F.hen?'picken':'fressen';if(F.hen){/* pickt mal hier, mal dort */if((q.w=(q.w==null?rr(1.2,2.4):q.w)-dt)<0){q.w=rr(1.4,2.6);h.yaw+=rr(-.35,.35);h.yaw+=wi(Math.atan2(F.m[0]-h.x,F.m[1]-h.z)-h.yaw)*.6}}}}
   if(!F.hen&&t>1.4&&Math.random()<dt*7&&F.W){const q=F.L[Math.random()*F.L.length|0];if(q&&q.h.da){const m=F.W.stuecke.reduce((b,p)=>Math.hypot(p[0]-q.a.x,p[1]-q.a.z)<Math.hypot(b[0]-q.a.x,b[1]-q.a.z)?p:b);K.I.kruemel(m[0]+rr(-.15,.15),F.W.hoch+.18,m[1]+rr(-.1,.1),rr(-.5,.5),rr(.5,1.1),rr(-.5,.5),rr(.016,.03),K.farbe(KORN[F.nr]),.5,0)}}}
  for(const P of K.I.PENS)if(SORTE[P.o.type])hungerLauf(P,dt);
  zeigMuehle(dt)}
 return{dazu,daten,spiel,SORTE,satt,hunger,tick,view,marker,actions,check,einsatz,book,card,auffuellen,hungrig,haus,geruest,trog,welt,zeig,ruecken,art,back,hat,rein,dreh,pose,nach,fressen,update,sackForm,_:{FR,HU,MB,get MF(){return MF}}}})();
