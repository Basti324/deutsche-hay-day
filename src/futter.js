/* FUTTER: Futtermühle und Füttern. Vorerst NUR im Testhof (GAME.admin), darum fragt jeder Einhängepunkt FUTTER.an().
   Ablauf im Gehege: hungrig → füttern → Runde läuft → einsammeln → hungrig. Eine Portion je Tier und Runde. Ohne Futter passiert einfach nichts.
   Spielstand je Gehege (S.obj[id]): satt = so viele Stücke gibt diese Runde noch, fg = wann zuletzt gefressen wurde. Je Mühle: rec, end wie beim Backhaus.
   game.js:  daten() Waren, Rezepte, Gebäude; spiel() bekommt die Spielregeln gereicht; tick/view/marker/actions/check/einsatz/book/card.
   world.js: haus() Futtermühle in fünf Stufen, trog() Tröge in den Gehegen, zeig() was gerade im Trog liegt.
   tun.js:   back/rein/pose/nach Auftritt an der Mühle, ART f_… Auftritt im Gehege, update() Tiere am Trog und laufende Räder.
   chars.js: fressen() Kopfbewegung beim Fressen. */
const FUTTER=(()=>{
 const PI=Math.PI,TAU=PI*2,cl=(v,a,b)=>v<a?a:v>b?b:v,mix=(a,b,t)=>a+(b-a)*t,sst=(a,b,t)=>{t=cl((t-a)/(b-a),0,1);return t*t*(3-2*t)},rr=(a,b)=>a+Math.random()*(b-a),
  berg=(a,b,c,d,t)=>sst(a,b,t)*(1-sst(c,d,t)),wi=d=>Math.atan2(Math.sin(d),Math.cos(d));
 const an=()=>typeof GAME!=='undefined'&&!!GAME.admin,laut=(n,v)=>{if(typeof LIFE!=='undefined')LIFE.play(n,v)};
 const HY=0,HZ=1,TP=4,TY=5,TR=6,NP=7,NY=8,NR=9,LLP=14,LRP=15,LLA=16,LRA=17;
 const C={wh:0,dk:1,br:2,rf:3,sl:4,wd:5,wd2:6,gn:7,gr:8,lf:9,st:10,so:11,sn:12,gl:13,sk:14,rd:15};
 const SORTE={huehner:'huehnerfutter',kuehe:'kuhfutter',schweine:'schweinefutter',trueffel:'schweinefutter'},NR_={huehnerfutter:0,kuhfutter:1,schweinefutter:2};
 const BAND=[[1.35,.92,.2],[.42,.62,.95],[1.1,.52,.56]],KORN=[0xe9b93f,0xa9b04e,0xc58a4c];

 /* ---------- WAREN, REZEPTE, GEBÄUDE ---------- */
 function daten(D){if(D.futter)return;
  D.items.huehnerfutter={name:'Hühnerfutter',one:'Sack Hühnerfutter',many:'Säcke Hühnerfutter',price:[2,3],xp:1,art:'der',src:'Futtermühle'};
  D.items.kuhfutter={name:'Kuhfutter',one:'Sack Kuhfutter',many:'Säcke Kuhfutter',price:[3,4],xp:1,art:'der',src:'Futtermühle'};
  D.items.schweinefutter={name:'Schweinefutter',one:'Sack Schweinefutter',many:'Säcke Schweinefutter',price:[3,5],xp:1,art:'der',src:'Futtermühle'};
  D.order.push('huehnerfutter','kuhfutter','schweinefutter');
  D.futter={huehnerfutter:{item:'huehnerfutter',name:'Hühnerfutter',lv:3,in:{weizen:2},out:3,time:45,xp:2,busy:'Der Weizen wird geschrotet',ready:'Das Hühnerfutter ist fertig!'},
   kuhfutter:{item:'kuhfutter',name:'Kuhfutter',lv:4,in:{weizen:2,moehre:1},out:3,time:75,xp:3,busy:'Weizen und Möhren werden gemischt',ready:'Das Kuhfutter ist fertig!'},
   schweinefutter:{item:'schweinefutter',name:'Schweinefutter',lv:6,in:{kartoffel:2,weizen:1},out:3,time:90,xp:3,busy:'Kartoffeln und Weizen werden gestampft',ready:'Das Schweinefutter ist fertig!'}};
  D.types.futtermuehle={act:['mahlen:<sorte>','saecke'],kind:'muehle',name:'Futtermühle',verb:'mahlen',done:'gemahlen',anim:'backen',sec:2.2,mul:[1,1,.75,.75,.6],add:[0,1,1,2,3],ripe:'Futter fertig',
   sub:'Hier wird aus deiner Ernte Futter für die Tiere',
   up:[{lv:5,n:5,taler:140,items:{holz:5,stein:3},eff:'4 Säcke je Mahlgang',zeit:300},{lv:8,n:15,taler:420,items:{holz:10,stein:8},eff:'Windrad: ein Viertel schneller',zeit:1200},{lv:11,n:35,taler:1100,items:{holz:18,stein:14},eff:'5 Säcke je Mahlgang',zeit:3600},{lv:15,n:70,taler:2800,items:{holz:28,stein:22},eff:'6 Säcke je Mahlgang und noch schneller',zeit:7200}]};
  D.foot.futtermuehle=[5,4.4,5];D.standOff.futtermuehle=.9;D.icons.futtermuehle='s-futtermuehle';
  const G=D.shop.find(c=>c.items.some(i=>i.key==='ofen'));if(G)G.items.push({key:'futtermuehle',type:'futtermuehle',name:'Futtermühle',price:120,step:0,lv:3,time:120,max:[[3,1]],xp:12,desc:'Aus Weizen, Möhren und Kartoffeln wird Futter. Satte Tiere geben Eier, Milch und Speck.'})}

 /* ---------- SPIELREGELN (c = was game.js herreicht) ---------- */
 let c=null;const spiel=x=>{c=x};
 const S=()=>c.S(),tierDa=o=>!!SORTE[o.type]&&c.TY(o).kind==='tier',ausb=o=>c.TY(o).add[S().obj[o.id].stars-1]||0,ertrag=(o,r)=>r.out+ausb(o);
 // Alter Spielstand ohne Futter: Was gerade läuft, läuft zu Ende
 function satt(o,s){if(s.satt==null)s.satt=c.tierN(o)?Math.max(0,c.tierMax(o)-(s.ready|0)):0;return s.satt}
 const hunger=(o,s)=>tierDa(o)&&o.state==='ok'&&!c.locked(o)&&!s.up&&c.tierN(o)>0&&satt(o,s)<=0&&s.ready<1;
 function tick(o,s,t,n,mx,ev,ch){satt(o,s);if(s.ready>=mx){s.ready=mx;s.satt=0}if(s.satt<=0){s.satt=0;s.acc=0;s.last=t;return}
  s.acc+=c.dayMs(s.last,t);s.last=t;while(s.acc>=ev&&s.satt>0){const m=Math.min(n,s.satt);s.satt-=m;if(!ch||Math.random()<ch)s.ready=Math.min(mx,s.ready+m);s.acc-=ev}
  if(s.satt<=0||s.ready>=mx){s.satt=0;s.acc=0;if(s.ready<1)s.ready=1}}   // jede Runde bringt wenigstens ein Stück, auch beim Trüffelsuchen
 function view(o,v,s,t){if(tierDa(o)){v.hungrig=hunger(o,s);return}
  if(o.type!=='futtermuehle')return;const st=o.state==='ok'?c.ovenState(o,t):'frei';v.busy=st==='backt';v.ready=st==='fertig';v.recipe=s.rec||null;v.locked=c.locked(o);v.lv=o.lv||1;
  const r=DATA.futter[s.rec];v.out=r?ertrag(o,r):0;v.progress=r?Math.floor(cl(1-c.ofenRest(o,t)/(r.time*1000*c.TY(o).mul[s.stars-1]),0,1)*40)/40:0}
 function marker(o,s,t){if(o.type==='futtermuehle'){const st=c.ovenState(o,t);if(st==='fertig')return{icon:'hand',text:null,ready:true,item:s.rec};if(s.up)return undefined;return st==='backt'?{icon:'uhr',text:c.fmt(c.ofenRest(o,t)/1000),ready:false,item:s.rec}:null}
  if(tierDa(o)&&hunger(o,s)&&c.isDay(t)){const k=SORTE[o.type];return{icon:k,text:null,ready:c.have(k)>0,item:k}}return undefined}
 function actions(o,s){if(o.type==='futtermuehle'){const r=DATA.futter[s.rec];if(r)return[{key:'saecke',label:'Säcke abholen',job:r.name+' abholen',kind:'saecke',anim:'sammeln',sec:1.6,energy:0,item:r.item,n:ertrag(o,r),icon:r.item,rec:s.rec}];
   return Object.keys(DATA.futter).map(k=>{const q=DATA.futter[k];return{key:'mahlen:'+k,label:q.name+' mahlen',job:q.name+' mahlen',kind:'mahlen',anim:'backen',sec:2.2,energy:1,item:q.item,n:0,icon:k,rec:k,items:q.in,out:ertrag(o,q)}})}
  if(!tierDa(o)||!hunger(o,s))return null;const k=SORTE[o.type],n=c.tierN(o),h=c.have(k),m=h>0?Math.min(n,h):n,L=[{key:'fuettern',label:m<n?`${m} von ${n} füttern`:'Füttern',job:c.TY(o).animal+' füttern',kind:'fuettern',anim:'saeen',sec:2,energy:0,n:0,icon:k,items:{[k]:m}}];
  if(h<n)L.push({key:'zurmuehle',label:c.muehle()?'Zur Futtermühle':'Futtermühle bauen',panel:'muehle'});return L}
 function check(j,o,s,t){if(j.kind==='fuettern'){const k=SORTE[o.type];if(!hunger(o,s))return{ok:false,msg:'Die Tiere sind noch satt.',why:'Noch satt'};if(!c.isDay(t))return{ok:false,msg:`Die ${c.TY(o).animal} schlafen. Füttern kannst du ab 6 Uhr.`,why:'Schlafen, ab 6 Uhr'};if(c.have(k)<1)return{ok:false,msg:`Du hast kein ${DATA.items[k].name} mehr. In der Futtermühle machst du neues.`,why:'Kein Futter da'}}
  if(j.kind==='mahlen'){const r=DATA.futter[j.rec];if(s.up)return{ok:false,msg:'Die Futtermühle wird gerade ausgebaut. Danach mahlt sie wieder.',why:'Wird ausgebaut'};if(s.rec)return{ok:false,msg:'In der Mühle ist schon etwas.',why:'Mühle belegt'};if(S().lv<r.lv)return{ok:false,msg:`${r.name} kannst du ab Level ${r.lv} mahlen.`,why:'Ab Level '+r.lv};const m=c.missing(r.in);if(m)return{ok:false,msg:'Dir fehlen noch '+c.list(m)+'.',why:'Es fehlt '+c.list(m)}}
  if(j.kind==='saecke'&&c.ovenState(o,t)!=='fertig')return{ok:false,msg:'Es ist noch nichts fertig.',why:'Noch nicht fertig'};return null}
 // Was die Aufgabe kostet. Geht das Spiel mittendrin zu, legt game.js es beim Laden zurück (S.vor)
 function einsatz(j,o){if(j.kind==='mahlen')return{...DATA.futter[j.rec].in};if(j.kind==='fuettern'){const k=SORTE[o.type];j.fn=Math.max(1,Math.min(c.tierN(o),c.have(k)));return{[k]:j.fn}}return null}
 function book(j,o,s,t){if(j.kind==='fuettern'){const T=c.TY(o);s.satt=Math.max(1,j.fn||c.tierN(o))*T.perAnimal;s.acc=0;s.last=t;s.fg=t;c.count('fuettern',1);c.float(o.id,'Mahlzeit!',SORTE[o.type]);c.addXp(1,o.id);if(!FR[o.id])frissLos(o.id,1.2);return true}
  if(j.kind==='mahlen'){const r=DATA.futter[j.rec];s.rec=j.rec;s.end=t+r.time*1000*c.TY(o).mul[s.stars-1];c.float(o.id,'In der Mühle',r.item);return true}
  if(j.kind==='saecke'){const r=DATA.futter[s.rec];if(!r)return true;const n=Math.min(ertrag(o,r),c.free());s.rec=null;s.end=0;s.n++;c.count('mahlen',1);if(n>0){c.give({[r.item]:n});c.float(o.id,'+'+n,r.item)}c.addXp(r.xp,o.id);return true}return false}
 const HT={huehner:'Die Hühner haben Hunger und warten auf ihre Körner.',kuehe:'Die Kühe haben Hunger. Der Trog ist leer.',schweine:'Die Bentheimer haben Hunger und stupsen gegen den Trog.',trueffel:'Mit leerem Bauch sucht hier niemand Trüffel. Die Schweine haben Hunger.'},
  FT={huehner:'Die Hühner picken gerade.',kuehe:'Die Kühe fressen gerade.',schweine:'Die Bentheimer schmatzen gerade.',trueffel:'Die Schweine fressen sich satt. Trüffel finden sie danach selbst.'};
 function card(k,o,s,t){for(const a of k.actions||[]){const m=/^mahlen:(.+)/.exec(a.key);if(m)a.icon=m[1];else if(a.key==='fuettern')a.icon=SORTE[o.type];else if(a.key==='saecke'&&s.rec)a.icon=s.rec;else if(a.key==='zurmuehle')a.icon='s-futtermuehle'}
  if(o.type==='futtermuehle'){k.sub=c.TY(o).sub;if(c.locked(o))return;const st=c.ovenState(o,t);if(st==='frei'){k.status='Die Mühle steht bereit. Welches Futter brauchst du?';k.need=k.get=null}
    else{const r=DATA.futter[s.rec],tot=r.time*1000*c.TY(o).mul[s.stars-1],l=c.ofenRest(o,t);if(st==='fertig')k.status=r.ready+' Die Säcke stehen vor der Mühle.';else{k.status=r.busy+', noch '+c.fmt(l/1000);k.left=Math.ceil(l/1000);k.progress=1-l/tot}}
    k.vorrat=Object.keys(DATA.futter).map(q=>[q,c.have(q)]);if(s.up)k.status='Wird gerade ausgebaut. '+(s.rec?st==='fertig'?'Die fertigen Säcke kannst du noch abholen.':'So lange steht das Mahlwerk still.':'So lange steht die Mühle still.');return}
  if(!tierDa(o)||c.locked(o)||!c.tierN(o)||s.up)return;const n=c.tierN(o),q=SORTE[o.type],h=c.have(q);
  if(hunger(o,s)){k.hungrig=true;k.left=k.progress=null;if(!c.isDay(t)){k.status='Die Tiere schlafen. Morgens ab 6 Uhr haben sie Hunger.';return}k.status=HT[o.type]+(h>=n?'':h?` Dein Futter reicht für ${h} von ${n}.`:` Es fehlt ${n===1?'ein Sack':n+' Säcke'} ${DATA.items[q].name}.`);k.get={[c.TY(o).item]:Math.min(n,h||n)*c.TY(o).perAnimal};return}
  if(satt(o,s)<=0){k.left=k.progress=null;if(s.ready<c.tierMax(o))k.status=k.status.replace(/!$/,'')+(/[.!]$/.test(k.status)?'':'.')+' Danach haben die Tiere wieder Hunger.'}
  else if(s.ready<1&&c.isDay(t)&&t-(s.fg||0)<12000)k.status=FT[o.type]}
 // Testhof: Vorrat auffüllen, alle Tiere hungrig machen
 function auffuellen(n=99){for(const k in DATA.futter){const h=c.have(k);if(h<n)c.give({[k]:n-h})}for(const k of['weizen','moehre','kartoffel']){const h=c.have(k);if(h<n)c.give({[k]:n-h})}}
 function hungrig(){let n=0;for(const o of GAME.objects()){const s=S().obj[o.id];if(tierDa(o)&&s&&c.tierN(o)){s.ready=0;s.acc=0;s.satt=0;frissEnde(o.id);n++}}return n}

 /* ---------- FUTTERMÜHLE (Vorderseite +z). Links vorn das Mahlwerk, rechts vorn stehen die Säcke, hinten das Haus ---------- */
 const MW=[-1.12,.78],SACK=[-1.12,1.72],RK=[-.5,.9,.78],REIHE=[[1.05,1.0],[1.55,.82],[2.02,1.05],[1.28,1.46],[1.8,1.5],[.72,1.5]],STEH=[.08,.84],STEH2=[-.36,1.74];
 // Sack: Bauch aus einer gedrehten Kurve, oben zugebunden mit farbigem Band. auf = offen, dann sieht man das Korn
 function sackForm(b,nr,auf,sc=1){const P=(L,p,t,x=0,y=0,z=0)=>b.g(new THREE.LatheGeometry(L.map(q=>new THREE.Vector2(q[0]*sc,q[1]*sc)),18),p,x,y,z,0,0,0,1,1,.86,t),t=[1,.88,.66];
  if(!auf){P([[0,0],[.17,.005],[.225,.05],[.24,.16],[.225,.3],[.17,.42],[.075,.49],[.062,.52],[.1,.585],[.085,.6],[0,.565]],C.wh,t);b.g(new THREE.TorusGeometry(.072*sc,.022*sc,6,16),C.wh,0,.508*sc,0,PI/2,0,0,1,1,1,BAND[nr]);for(const q of[-1,1])b.orb(.045*sc,C.wh,q*.05*sc,.5*sc,.075*sc,1.3,.75,.6,BAND[nr],8)}
  else{P([[0,0],[.17,.005],[.225,.05],[.24,.16],[.23,.3],[.215,.42],[.235,.455],[.222,.47],[.2,.44]],C.wh,t);b.g(new THREE.SphereGeometry(.2*sc,14,8,0,TAU,0,PI/2),C.wh,0,.4*sc,0,0,0,0,1,.42,.86,KT[nr]);for(let i=0;i<9;i++)b.orb(.022*sc,C.wh,Math.cos(i*2.4)*.05*Math.sqrt(i)*sc,(.482-.006*i)*sc,Math.sin(i*2.4)*.043*Math.sqrt(i)*sc,1.2,.8,1,KT[nr].map(v=>v*(i%2?1.18:.86)),6)}
  // Zeichen auf dem Bauch: Farbfleck im Ton des Bandes
  b.g(new THREE.SphereGeometry(.095*sc,14,10),C.wh,0,.24*sc,.152*sc,0,0,0,1,1,.5,BAND[nr])}
 const KT=[[1.15,.84,.3],[.82,.84,.38],[.9,.6,.32]];
 // Mahlwerk: gemauerter oder hölzerner Fuß, runder Bottich mit den Steinen, Trichter, Auslauf nach vorn
 function mahlwerk(B,L){const[x,z]=MW,ho=[1.06,.88,.62];
  if(L===1){for(const u of[-1,1])for(const v of[-1,1])B.boxC(.12,.54,.12,C.wd2,x+u*.36,.26,z+v*.33,v*.08,0,-u*.08,1.05,.02);B.box(.98,.09,.9,C.wd,x,.5,z,0,ho,.03);B.box(.86,.06,.78,C.wd2,x,.16,z,0,1,.02)}
  else{B.cyl(.54,.58,.52,C.br,x,0,z,18,[1.02,.94,.88]);for(let r=0;r<2;r++)for(let i=0;i<11;i++){const a=(i+(r%2)*.5)/11*TAU;B.boxC(.27,.18,.03,C.br,x+Math.sin(a)*.565,.14+r*.23,z+Math.cos(a)*.565,0,a,0,(i*7+r*3)%4?[1.02,.93,.87]:[.84,.76,.72],.01)}B.cyl(.62,.62,.08,C.sn,x,.51,z,20,[.98,.94,.86])}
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
 function haus(X,R,L,h){const B=X.B,{gableZ,win,planks,lantern,kranz,tufts,pflaster,klinker,kram,TI,SEA,xR,xAO,xDirt,xPool,kuerbis,tanne,efeu}=h,DK=[.9,.85,.82],HO=[1.04,.88,.66],fach=L>=3,bz=-1.02;
  const quer=(y,z,w,d,rise,wall,wt,roof,rt,ov,o)=>B.sub(0,y,z,PI/2,b=>gableZ(b,0,0,0,d,w,rise,wall,wt,roof,rt,ov,o));
  pflaster(B,-2.2,2.3,fach?.2:-1.6,2.1,L+3);
  if(!fach){// 1: offener Unterstand mit Schindeldach. 2: Klinkersockel, Bretterwand hinten und an den Seiten, Ziegeldach
   const w=4.2,zv=.42,zh=-1.75,hp=L===1?2.42:2.5;
   for(const x of[-1.98,L===1?.35:.35,1.98])for(const z of[zh,zv]){if(z===zv&&x===.35&&L===1)continue;if(z===zv&&x===.35)continue;B.box(.17,hp,.17,C.wd2,x,0,z,0,1.05,.03);B.box(.3,.16,.3,C.sn,x,0,z,0,.9,.04)}
   for(const z of[zh,zv])B.box(w+.1,.17,.17,C.wd2,0,hp-.1,z,0,1,.03);for(const x of[-1.98,1.98]){B.box(.15,.15,zv-zh,C.wd2,x,hp-.09,(zv+zh)/2,0,1,.02);for(const q of[-1,1])B.boxC(.1,.68,.1,C.wd2,x,hp-.36,q>0?zv-.24:zh+.24,q*.78,0,0,1.05,.02)}for(const q of[-1,1])B.boxC(.68,.1,.1,C.wd2,q*1.74,hp-.36,zv,0,0,q*-.78,1.05,.02);
   if(L===1){for(let i=0;i<4;i++)B.box(w-.1,.24,.05,C.wd,0,.12+i*.34,zh+.02,0,i%2?HO:HO.map(v=>v*.9),.015);quer(hp+.05,(zv+zh)/2,w+.05,zv-zh+.1,.82,null,1,C.wd2,[1.02,.86,.64],.3,{step:.3,fk:.6})}
   else{const u=[1,.93,.88];B.box(w,.95,.2,C.br,0,0,zh,0,u,.02);B.box(w+.06,.1,.28,C.sn,0,.93,zh,0,.94,.03);klinker(B,w-.1,.85,0,.05,zh+.105,31,.4);for(const q of[-1,1]){B.box(.2,.95,zv-zh-.1,C.br,q*2,0,(zv+zh)/2-.05,0,u,.02);B.box(.28,.1,zv-zh,C.sn,q*2,.93,(zv+zh)/2-.05,0,.94,.03);B.sub(q*2.105,0,(zv+zh)/2-.05,q*PI/2,b=>klinker(b,zv-zh-.2,.85,0,.05,0,33+q,.36))}
    planks(B,w-.1,hp-1.1,.07,C.wd,0,1.02,zh,14,HO);for(const q of[-1,1])B.sub(q*2,0,(zv+zh)/2,q*PI/2,b=>planks(b,zv-zh-.16,.62,.07,C.wd,0,hp-.72,0,7,HO));quer(hp+.05,(zv+zh)/2,w+.05,zv-zh+.1,.98,C.wd,HO,C.rf,[.98,.92,.9],.34,{barge:C.wd2,fk:.8});
    // Regal mit Eimern an der Rückwand
    B.box(1.7,.06,.34,C.wd,.95,1.28,zh+.24,0,1.12,.015);for(let i=0;i<3;i++){B.cyl(.13,.1,.2,i===1?C.sn:C.wd,.42+i*.5,1.34,zh+.25,14,i===1?[.86,.93,1]:HO);B.orb(.11,C.wh,.42+i*.5,1.53,zh+.25,1,.35,1,KT[i],9)}}
   // Kornsäcke hinten, Schaufel, Laterne
   for(const[x,z,n,r]of[[.55,-1.1,1,.2],[1.1,-1.2,0,-.3],[.85,-.7,2,.5]])B.sub(x,.0,z,r,b=>sackForm(b,n,0,1.12));if(L>1)B.sub(1.62,0,-.95,.2,b=>sackForm(b,0,1,1.12));
   B.sub(-1.05,0,-1.35,0,b=>{b.box(1.1,.5,.62,C.wd,0,0,0,0,HO,.03);for(let i=0;i<13;i++)b.orb(.17,C.st,-.42+(i%5)*.21,.5,-.16+((i*7)%3)*.16,1,.5,1,[1.12,.9,.42],8)});
   lantern(B,1.98,hp-.66,zv+.24);B.box(.07,.07,.3,C.dk,1.98,hp-.14,zv+.16);X.fx.lamps.push({x:1.98,y:hp-.5,z:zv+.3});if(L>1)kranz(B,0,hp-.02,zv+.13,.17);
   X.h=L===1?3.4:3.7;xR(X,0,bz+.25,4.3,1.55);xAO(X,0,bz+.35,4.6,2.6,.55)}
  else{// 3 bis 5: Fachwerkhaus mit Klinkersockel, Giebel nach vorn, oben der Lagerboden
   const w=3.7,d=2.15,H=L>=4?3.05:2.45,fz=bz+d/2,ri=1.62,bk=(x,y,ww,hh,z=fz+.03,rz=0)=>B.boxC(ww,hh,.1,C.dk,x,y,z,0,0,rz,DK,.02),bs=(z,y,l,hh,s,rx=0)=>B.boxC(.1,hh,l,C.dk,s*(w/2+.02),y,z,rx,0,0,DK,.02);
   B.box(w+.26,.2,d+.26,C.sn,0,-.02,bz,0,.8,.05);B.box(w,.95,d,C.br,0,.14,bz,0,[.98,.92,.88],.03);klinker(B,w-.1,.85,0,.2,fz+.004,41,.36);for(const q of[-1,1])B.sub(q*(w/2+.004),0,bz,q*PI/2,b=>klinker(b,d-.1,.85,0,.2,0,43+q,.34));B.box(w-.06,H-1,d-.06,C.wh,0,1.05,bz,0,TI.cream,.02);
   const ys=L>=4?[1.14,2.3,H+.06]:[1.14,H+.06];for(const y of ys){bk(0,y,w+.06,.15);B.boxC(w+.06,.15,.1,C.dk,0,y,bz-d/2-.03,0,0,0,DK,.02);for(const q of[-1,1])bs(bz,y,d+.06,.15,q)}
   for(const x of[-1.78,-.02,1.78]){bk(x,(1.14+H)/2,.14,H-1.1);B.boxC(.14,H-1.1,.1,C.dk,x,(1.14+H)/2,bz-d/2-.03,0,0,0,DK,.02)}for(const q of[-1,1])for(const z of[-1,0,1])bs(bz+z*(d/2-.08),(1.14+H)/2,.14,H-1.1,q);for(const q of[-1,1])for(const z of[-1,1])bs(bz+z*.52,1.74,.11,1.2,q,z*.62);
   B.sub(0,H+.12,bz,0,b=>{gableZ(b,0,0,0,w+.06,d+.06,ri,C.wh,TI.cream,C.rf,[.98,.92,.9],.4,{barge:C.wh,fk:.9});for(const q of[1,-1]){const zz=q*(d/2+.06);b.boxC(2.1,.12,.09,C.dk,0,.66,zz,0,0,0,DK,.02);if(q<0||L===3)b.boxC(.13,1.4,.09,C.dk,0,.7,zz,0,0,0,DK,.02);for(const u of[-1,1]){b.boxC(.12,.8,.09,C.dk,u*.95,.3,zz,0,0,0,DK,.02);b.boxC(.11,.9,.08,C.dk,u*1.32,.28,zz,0,0,u*.8,DK,.02)}}});
   // Tür rechts, Fenster
   const tx=.92;B.box(1.06,1.9,.12,C.wh,tx,.14,fz+.02,0,TI.cream,.03);planks(B,.86,1.72,.1,C.gn,tx,.2,fz+.06,5,[1.05,1.12,1.05]);B.boxC(.38,.38,.06,C.gl,tx,1.5,fz+.13,0,0,PI/4,TI.cream);B.orb(.045,C.dk,tx-.3,1.0,fz+.16,1,1,1,1.2,8);B.box(1.2,.12,.4,C.sn,tx,0,fz+.24,0,.92,.04);
   for(const q of[-1,1])B.sub(q*(w/2+.02),0,bz,q*PI/2,b=>win(b,0,1.78,.02,.6,.66,{box:L>=5}));B.sub(0,0,bz-d/2,PI,b=>win(b,.9,1.8,.02,.6,.62,{}));if(L>=4)win(B,1.22,2.5,fz+.02,.46,.46,{});else win(B,-1.05,1.85,fz+.02,.46,.46,{});
   // Lagerboden: Luke im Giebel, Balken mit Rolle. Das Seil mit dem Sack bewegt sich und kommt aus zeigMuehle()
   if(L>=4){const y=H+.2;B.box(.92,1.02,.1,C.wh,0,y,fz+.05,0,TI.cream,.02);B.box(.76,.88,.1,C.dk,0,y+.07,fz+.07,0,.5);for(const q of[-1,1])B.boxC(.4,.88,.05,C.gn,q*.62,y+.51,fz+.2,0,-q*.6,0,[1.05,1.12,1.05],.01);for(const[x,n]of[[-.2,1],[.18,0]])B.sub(x,y+.07,fz-.02,.2,b=>sackForm(b,n,0,.95));
    B.box(.14,.16,1.25,C.wd2,0,H+1.36,fz+.42,0,1.05,.02);B.boxC(.1,.1,.6,C.wd2,0,H+1.14,fz+.3,-.75,0,0,1,.02);B.cylC(.12,.12,.07,C.wd,0,H+1.27,fz+.9,0,0,PI/2,14,1.15);
    // Rutsche vom Lagerboden in den Trichter
    const x=MW[0],y0=2.5,y1=1.54,z0=fz+.02,z1=MW[1]-.12,l=Math.hypot(y0-y1,z1-z0),a=Math.atan2(y0-y1,z1-z0);B.boxC(.36,.04,l+.1,C.wd,x,(y0+y1)/2,(z0+z1)/2,a,0,0,HO,.01);for(const q of[-1,1])B.boxC(.035,.17,l+.1,C.wd2,x+q*.18,(y0+y1)/2+.06,(z0+z1)/2,a,0,0,1.08,.01);B.box(.5,.44,.1,C.wd2,x,2.42,fz+.04,0,1.05,.02);B.box(.36,.3,.12,C.dk,x,2.48,fz+.045,0,.4)}
   // Welle an der Wand, von dort läuft der Riemen zum Mahlwerk
   {const y=RY(L);B.cylC(.035,.035,1.15,C.dk,RK[0]+.42,y,.3,0,0,PI/2,8,1.25);for(const x of[RK[0]+.12,RK[0]+.86]){B.box(.1,.12,.32,C.wd2,x,y-.12,fz+.16,0,1.05,.02)}B.boxC(.1,.1,.3,C.wd2,RK[0]+.12,y-.02,.3,0,0,0,1,.02)}
   // Hebel am Mahlwerk, Halterung
   B.box(.1,.62,.1,C.wd2,-.42,0,1.28,0,1.05,.02);
   // Mast fürs Windrad auf dem First, mit Fahne nach hinten
   {const y=H+ri+.2,m=MAST(L);B.cyl(.07,.1,m-y+.25,C.wd2,0,y-.25,bz+.35,9,1.05);for(const q of[-1,1])B.boxC(.06,.7,.06,C.wd2,q*.2,y+.16,bz+.35,0,0,q*.55,1,.01);B.cylC(.05,.05,.7,C.dk,0,m,bz+.35,PI/2,0,0,8,1.2);B.boxC(.05,.05,.6,C.wd2,0,m,bz-.25,0,0,0,1,.01);B.boxC(.04,.5,.5,L>=5?C.rf:C.wd,0,m+.04,bz-.68,0,0,0,L>=5?1:HO,.02)}
   // Kleines Vordach über der Tür, davor ein Lattenrost für die Säcke
   for(let i=0;i<2;i++)B.boxC(1.75,.08,.46,C.rf,1.05,2.25-i*.24,fz+.2+i*.36,.55,0,0,i?1.05:.97,.03);for(const x of[.3,1.72]){B.boxC(.09,.09,.72,C.wd2,x,2.02,fz+.38,.55,0,0,1.05,.02);B.boxC(.08,.08,.62,C.wd2,x,1.7,fz+.27,-.85,0,0,1,.02)}
   for(let i=0;i<4;i++)B.box(1.75,.035,.17,C.wd,1.42,.0,.78+i*.24,0,i%2?1.05:.95,.01);
   B.box(.11,1.62,.11,C.wd2,2.28,0,.62,0,1.05,.02);B.boxC(.07,.07,.42,C.wd2,2.28,1.55,.78,0,0,0,1,.01);lantern(B,2.28,1.08,.93);X.fx.lamps.push({x:2.28,y:1.25,z:1});lantern(B,.16,1.3,fz+.24);B.box(.08,.08,.3,C.dk,.16,1.8,fz+.14,0,.8);X.fx.lamps.push({x:.16,y:1.45,z:fz+.34});kranz(B,tx,1.02,fz+.16,.16);
   // Anbau: Kornspeicher aus Brettern links, nur auf der letzten Stufe; dazu Blumen und goldene Ähre
   if(L>=5){B.sub(-2.18,0,bz-.05,0,b=>{b.box(.6,.16,1.7,C.sn,0,0,0,0,.86,.04);for(const z of[-.6,0,.6])b.cyl(.27,.27,1.5,C.wd,0,.16,z,16,HO);for(const z of[-.6,0,.6]){for(const y of[.5,1.25])b.g(new THREE.TorusGeometry(.275,.018,6,20),C.dk,0,y,z,PI/2,0,0,1,1,1,1.3);b.cone(.34,.36,C.rf,0,1.64,z,16,[1,.94,.92]);b.orb(.05,C.st,0,2.02,z,1,1,1,[1.35,.95,.3],8)}});
    B.sub(.46,2.6,fz+.08,0,b=>{b.cylC(.25,.25,.05,C.wd2,0,.12,0,PI/2,0,0,20,1.1);b.cylC(.21,.21,.07,C.wh,0,.12,0,PI/2,0,0,20,TI.cream);b.boxC(.025,.3,.02,C.st,0,.08,.05,0,0,0,[1.35,.95,.3],.005);for(let i=0;i<4;i++)for(const q of[-1,1])b.orb(.035,C.st,q*.04,.08+i*.05,.055,.8,1.3,.6,[1.35,.95,.3],7)});
    if(SEA==='fruehling'||SEA==='sommer')efeu(B,1.72,.2,2.2,fz+.08,3,true)}
   X.h=MAST(L)+.9;xR(X,0,bz,w+.3,d+.2);xAO(X,0,bz,w+.7,d+.7,.7);if(L>=5)xR(X,-2.18,bz-.05,.7,1.8);xR(X,2.28,.62,.2,.2);xAO(X,1.4,1.2,2.2,1.3,.3)}
  mahlwerk(B,L);X.fx.blk.push({t:1,x:MW[0],z:MW[1],r:.62,c:1});xAO(X,MW[0],MW[1],1.5,1.5,.5);xAO(X,1.5,1.2,1.7,1,.25);
  // Schwungrad mit Kurbel und Riemenscheibe bewegen sich, siehe zeigMuehle()
  if(SEA==='herbst'){kuerbis(B,-2.05,1.5,.22);kuerbis(B,-2.2,1.12,.15)}else if(SEA==='winter'){if(L>1)tanne(B,-2.08,1.35,1.05)}else if(L>1)kram(X,'lavendel',-2.02,0,1.35,.5,SEA==='sommer'?.95:.75);
  if(L>=2)kram(X,'korb',L>=3?-.55:.2,0,L>=3?.3:-.4,.6,.85);tufts(B,-2.4,-2.1,-1.6,.6,3,31);tufts(B,2.2,2.45,-1.4,.6,3,32);
  xDirt(X,-.2,1.5,4,2,.5);xPool(X,-.9,1.4,2,.45);xPool(X,1.3,1.6,2.1,.5)}
 const RY=L=>L>=4?2.62:2.36,MAST=L=>L>=4?6.35:5.45;   // Höhe der Welle, Höhe der Windradnabe

 /* ---------- TRÖGE (Rahmen wie die Gehege: Tor bei +x) ---------- */
 const LAENGE={kuehe:1.08,schweine:1.02,trueffel:1.02};
 function platzT(typ,hw,hd,n){if(typ==='kuehe')return{x:-.55,z:hd-.66,n,seiten:1};if(typ==='schweine')return{x:1.25,z:1.95,n:Math.min(4,n),seiten:n>4?2:1};if(typ==='trueffel')return{x:1.75,z:hd-.62,n,seiten:1};return null}
 function trog(Y,typ,W,D,L){if(!an())return;const T=platzT(typ,W/2,D/2,DATA.types[typ].cap[L-1]||1);if(!T)return;const l=T.n*LAENGE[typ]+.16,kuh=typ==='kuehe',h=kuh?.42:.3,b0=kuh?.5:.44,t=[1.06,.9,.68],B=Y.B;
  B.sub(T.x,0,T.z,0,b=>{const m=Math.max(2,Math.round(l/1.3)+1);for(let i=0;i<m;i++){const x=-l/2+.12+i*(l-.24)/(m-1);b.box(.1,h*.75,b0+.1,C.wd2,x,0,0,0,1,.02);for(const q of[-1,1])b.boxC(.09,h+.08,.08,C.wd2,x,(h+.08)/2,q*(b0/2+.045),0,0,0,1.06,.015)}
   b.box(l-.04,.05,b0-.08,C.wd2,0,h-.24,0,0,[.86,.74,.58],.01);for(const q of[-1,1]){b.boxC(l,.27,.055,C.wd,0,h-.1,q*(b0/2-.01),q*.16,0,0,t,.015);b.boxC(.055,.27,b0,C.wd,q*(l/2-.03),h-.1,0,0,0,0,t.map(v=>v*.9),.015);b.boxC(l+.04,.035,.085,C.wd2,0,h+.04,q*(b0/2+.012),0,0,0,1.18,.01)}});
  const H=Y.fx.pen.hin,k=Math.max(2,Math.ceil(l/.55));for(let i=0;i<k;i++)H.push([T.x-l/2+.2+i*(l-.4)/(k-1),T.z,.3]);Y.fx.ao.push({x:T.x,z:T.z,w:l+.3,d:b0+.4,a:.5,k:.4,t:0});}
 // Trog eines Geheges in der Welt: Mitte, Achse, Plätze für die Tiere (mit Blick zum Trog)
 function trogW(P,R){const o=P.o||P,typ=o.type,hw=R.hw,hd=R.hd,v=GAME.view(o.id)||{},T=platzT(typ,hw,hd,DATA.types[typ].cap[(v.stars||1)-1]||1);if(!T)return null;const g=LAENGE[typ],L=[],l=T.n*g+.16,ab=typ==='kuehe'?1.3:.99,q=[];
  for(let i=0;i<T.n;i++){const x=T.x+(i-(T.n-1)/2)*g;q.push(R.welt(R.sp*x,T.z));for(let s=0;s<T.seiten;s++){if(s&&i%(T.n-1))continue;const z=T.z+(s?1:-1)*ab,p=R.welt(R.sp*x,z);L.push({x:p[0],z:p[1],yaw:R.yaw+(s?PI:0),s,i})}}
  return{T,l,plaetze:L,stuecke:q,yaw:R.yaw,typ,hoch:typ==='kuehe'?.24:.14,welt:(x,z)=>R.welt(R.sp*x,z)}}

 /* ---------- FRESSEN: was gerade gefüttert wird. Nur fürs Auge, der Spielstand weiß davon nichts ---------- */
 let uhr=0;const FR={},HU={};let KF=null;const kit=()=>KF||(KF=TUN._k());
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
  for(let n=0;n<3;n++){RB['fHeap'+n]=b=>{b.cyl(.195,.195,.02,C.wh,0,0,0,18,KT[n]);b.g(new THREE.SphereGeometry(.18,14,7,0,TAU,0,PI/2),C.wh,0,.01,0,0,0,0,1,.4,1,KT[n]);for(let i=0;i<14;i++)b.orb(.02,C.wh,Math.cos(i*2.4)*.042*Math.sqrt(i),.085-.005*i,Math.sin(i*2.4)*.042*Math.sqrt(i),1.2,.8,1,KT[n].map(v=>v*(i%2?1.2:.82)),6)};RB['fSack'+n]=b=>sackForm(b,n,0);RB['fOffen'+n]=b=>sackForm(b,n,1)}
  RB.fKorn=b=>{b.g(new THREE.LatheGeometry([[0,0],[.15,.01],[.2,.07],[.21,.2],[.19,.38],[.2,.5],[.225,.52],[.2,.53],[.17,.46]].map(q=>new THREE.Vector2(...q)),16),C.wh,0,0,0,0,0,0,1,1,.8,[.92,.76,.52]);b.cyl(.16,.16,.03,C.st,0,.43,0,14,[1.15,.92,.42]);for(let i=0;i<8;i++)b.orb(.024,C.st,Math.cos(i*2.4)*.05*Math.sqrt(i),.465,Math.sin(i*2.4)*.04*Math.sqrt(i),1.3,.8,1,[1.25,1,.5],6)};
  // Schwungrad mit Kurbel (dreht sich um x), Riemenscheibe, Windrad (dreht sich um z), Hebel, Seil mit Sack
  RB.fRad1=b=>{b.g(new THREE.TorusGeometry(.33,.035,8,28),C.dk,0,0,0,0,PI/2,0,1,1,1,1.5);for(let i=0;i<4;i++)b.boxC(.03,.64,.05,C.dk,0,0,0,i*PI/4,0,0,1.4,.01);b.cylC(.07,.07,.12,C.dk,0,0,0,0,0,PI/2,12,1.3);b.cylC(.03,.03,.2,C.wd,.1,.24,0,0,0,PI/2,10,[1.25,.98,.66])};
  RB.fRad2=b=>{b.g(new THREE.TorusGeometry(.42,.05,8,32),C.dk,0,0,0,0,PI/2,0,1,1,1,[1.5,.62,.5]);for(let i=0;i<6;i++)b.boxC(.035,.42,.05,C.dk,0,Math.cos(i*PI/3)*.2,Math.sin(i*PI/3)*.2,i*PI/3,0,0,[1.4,.6,.5],.01);b.cylC(.08,.08,.14,C.dk,0,0,0,0,0,PI/2,12,1.3);b.cylC(.03,.03,.22,C.wd,.12,.27,0,0,0,PI/2,10,[1.25,.98,.66])};
  RB.fScheibe=b=>{b.cylC(.25,.25,.1,C.wd,0,0,0,0,0,PI/2,22,[1.1,.92,.68]);for(const q of[-1,1])b.g(new THREE.TorusGeometry(.25,.018,6,24),C.wd2,q*.055,0,0,0,PI/2,0,1,1,1,1.1);for(let i=0;i<5;i++)b.cylC(.045,.045,.112,C.dk,0,Math.cos(i*TAU/5)*.14,Math.sin(i*TAU/5)*.14,0,0,PI/2,10,.6);b.cylC(.05,.05,.16,C.dk,0,0,0,0,0,PI/2,10,1.2)};
  RB.fMarke=b=>b.box(.092,.055,.016,C.dk,0,-.0275,0,0,[2.1,1.45,.95],.004);
  const rad=(r,n,rot)=>b=>{b.cylC(.12,.12,.14,C.dk,0,0,.02,PI/2,0,0,14,1.3);b.orb(.075,C.st,0,0,.1,1,1,.8,[1.35,.95,.3],10);for(let i=0;i<n;i++){const a=i/n*TAU,s=Math.sin(a),k=Math.cos(a);b.boxC(.045,r*.48,.04,C.wd2,s*r*.26,k*r*.26,0,0,0,-a,1.05,.01);b.g(new THREE.BoxGeometry(r*.34,r*.56,.028).rotateY(.5),rot&&i%2?C.rf:C.wh,s*r*.72,k*r*.72,.0,0,0,-a,1,1,1,rot&&i%2?[1.05,.95,.92]:[1.04,.95,.8])}b.g(new THREE.TorusGeometry(r*.46,.018,6,32),C.wd2,0,0,-.02,0,0,0,1,1,1,1.1)};
  RB.fWind3=rad(.92,8,0);RB.fWind4=rad(1.05,8,1);RB.fWind5=rad(1.22,10,1);
  RB.fFuell=b=>{b.boxC(.5,.02,.5,C.st,0,0,0,0,0,0,[1.15,.92,.42],.01);b.g(new THREE.SphereGeometry(.2,12,6,0,TAU,0,PI/2),C.st,0,.0,0,0,0,0,1.1,.35,1.1,[1.2,.96,.45]);for(let i=0;i<12;i++)b.orb(.02,C.st,Math.cos(i*2.4)*.06*Math.sqrt(i),.06-.005*i,Math.sin(i*2.4)*.06*Math.sqrt(i),1.3,.8,1,[1.3,1.05,.55],5)};
  RB.fHebel=b=>{b.boxC(.055,.66,.055,C.wd2,0,.33,0,0,0,0,1.15,.015);b.orb(.065,C.rd,0,.69,0,1,1,1,1.05,12);b.cylC(.05,.05,.14,C.dk,0,0,0,0,0,PI/2,10,1.2)};
  RB.fSeil=b=>{b.cylC(.014,.014,1.05,C.st,0,-.52,0,0,0,0,6,[1,.86,.6]);b.sub(0,-1.5,0,0,q=>sackForm(q,2,0,.9))};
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
 function art(o,j){if(!an()||!j||j.kind!=='fuettern')return null;const K=kit();if(!K.K)return null;requisiten();if(!AR)AR={huehner:artHuhn(K),kuehe:artTrog(K,'kuehe'),schweine:artTrog(K,'schweine'),trueffel:artTrog(K,'trueffel')};return AR[o.type]||null}
 // Kopfbewegung am Trog: tief hinein, malmen, zwischendurch kauend hochschauen
 function fressen(Z,O,t,e,a,kind){const z=a.zufall||0,k=(t+z*.7)%4.2,hoch=k>3.4?sst(3.4,3.6,k)*(1-sst(3.95,4.2,k)):0;if(kind==='cow'){Z[3]=mix(-.62,mix(.44,.02,hoch),e);Z[5]=mix(.16,mix(.86,.34,hoch),e);Z[4]=.13*Math.sin(t*.9+z)*e*(1-hoch);O[5]+=(.07*Math.sin(t*8.5)-.1*Math.max(0,Math.sin(t*2.1)))*e*(1-hoch);O[7]+=.05*Math.sin(t*7)*e;O[6]+=.05*Math.cos(t*7)*e;return}
  Z[1]=.07*e;Z[3]=mix(0,mix(.62,.02,hoch),e);O[3]+=(.09*Math.sin(t*15)+.1*Math.max(0,Math.sin(t*3.1)))*e*(1-hoch);Z[4]=.2*Math.sin(t*1.5+z)*e*(1-hoch);O[4]+=.05*Math.sin(t*15+1)*e;O[0]+=.008*Math.sin(t*15)*e}

 /* ---------- WAS IM TROG LIEGT (world.js ruft zeig bei jedem Abgleich) ---------- */
 let gebaut=false;
 function welt(k){if(!an())return;gebaut=true;const mk=(n,f,cap)=>{const b=new k.Bd(false);f(b);const d=k.dyn(n,b.geo(),k.W.mats.base,cap,'hof',true);d.m.castShadow=false};
  mk('futterM',b=>{b.boxC(.98,.08,.26,C.wh,0,.0,0,0,0,0,[.86,.84,.8],.03);for(let i=0;i<16;i++)b.orb(.075,C.wh,-.43+(i%8)*.123,.045+(i%3)*.012,(i>7?1:-1)*.055+((i*5)%3-1)*.02,1.15,.62,1,[1.08,.92,1][i%3],7);for(let i=0;i<14;i++)b.orb(.026,C.wh,-.44+i*.067,.105,((i*7)%5-2)*.035,1.2,.8,1,i%2?1.22:.8,5)},24);
  mk('futterK',b=>{for(let i=0;i<3;i++)b.orb(.026,C.wh,Math.cos(i*2.1)*.035,.014,Math.sin(i*2.1)*.035,1.35,.7,1,i%2?1.1:.95,6)},120)}
 function zeig(o,v,R,stell){if(!gebaut)return;const F=FR[o.id],l=F?Math.min(F.gies!=null?sst(0,1.3,uhr-F.gies):uhr>F.t0?1:0,uhr<F.t0+.6?1:fuell(F)):0;
  if(o.type==='huehner'){// Futterkasten: voll, solange die Hühner satt sind
   const p=R.welt(R.sp*(R.hw-1.4),R.hd-.75);if(!v.hungrig)stell('futterM',p[0],.155,p[1],0,R.yaw,0,1.3,.55,.9,KORN[0]);if(F)for(const k of F.korn)if(uhr>k.ab&&uhr<k.bis)stell('futterK',k.x,.012,k.z,0,k.r,0,1,1,1,KORN[0]);return}
  if(l<=.02||!F||!F.W)return;const n=F.W.stuecke.length;F.W.stuecke.forEach((p,i)=>{const nah=F.gies!=null?cl((sst(0,1.3,uhr-F.gies)*n*1.15-(R.sp*0+(n-1-i))),0,1):1,k=uhr<F.t0+.6?nah:l;if(k>.03)stell('futterM',p[0],F.W.hoch-.05+.11*k,p[1],0,R.yaw,0,1,.5+1.15*k,1.05,KORN[F.nr])})}

 /* ---------- MÜHLE: was sich bewegt, und der Auftritt der Figur ---------- */
 const MB={o:null,v:null,t:0,d:0,dr:0,wd:0,fahrt:0,win:0};let MF=null,MT=null;   // MF Auftritt an der Mühle, MT Sack, den die Figur danach noch trägt
 const rahmenM=o=>{const a=(o.rot|0)*PI/2,k=Math.cos(a),s=Math.sin(a);return{a,P:(x,z)=>[o.x+x*k+z*s,o.z-x*s+z*k]}};
 const setz=(K,n,i,R,x,y,z,ry=0,rx=0,rz=0,s=1)=>{const p=R.P(x,z),m=K.stell(n,i,p[0],y,p[1],R.a+ry,rx,rz,s);m.ofen=1;return m};
 // alles ausblenden, was nicht gerade zum Auftritt gehört (sz = Zeitpunkt, zu dem der Auftritt es zuletzt gestellt hat)
 const leeren=K=>{for(const k in K.RQ){const m=K.RQ[k];if(m&&m.futter&&!(uhr-m.sz<.2))m.visible=false}};
 function zeigMuehle(dt){const K=kit();if(!K.K)return;if((MB.t-=dt)<=0){MB.t=.35;const o=GAME.objects().find(q=>q.type==='futtermuehle');MB.o=o&&(!o.state||o.state==='ok')?o:null;MB.v=MB.o?GAME.view(o.id)||{}:null}
  const o=MB.o,v=MB.v,U=typeof UI!=='undefined'&&UI.state,da=o&&WORLD.area==='hof'&&!v.upgrading&&!(U&&(U.placing||U.edit));leeren(K);if(!da){MB.fahrt=0;return}requisiten();
  const L=v.stars||1,R=rahmenM(o),ar=MF&&MF.phase==='arbeit'&&MF.o.id===o.id?MF:null,busy=v.busy,set=(...q)=>{const m=setz(K,...q);m.futter=1;return m},nr=NR_[v.recipe]||0;
  // Antrieb: fährt weich an und läuft weich aus
  const soll=ar&&ar.art==='mahlen'?(L<3?ar.kur||0:ar.heb||0)*1:busy?1:0;MB.fahrt+=(soll-MB.fahrt)*(1-Math.exp(-dt*(soll?2.2:1.1)));if(ar&&ar.art==='mahlen'&&L<3){if(ar.kw!=null)MB.dr=ar.kw}else MB.dr+=dt*MB.fahrt*(L<3?2.6:4.6);MB.wd+=dt*(L<3?0:.25+MB.fahrt*(1.7+.2*L));
  if(L<3)set('fRad'+L,0,R,RK[0]+.02,RK[1],RK[2],0,MB.dr);
  else{const y1=RK[1],y0=RY(L),z0=.3,z1=RK[2],x=RK[0]+.02;set('fScheibe',0,R,x,y1,z1,0,MB.dr);set('fScheibe',1,R,x,y0,z0,0,MB.dr);
   // Riemen: 26 Glieder laufen im Kreis um beide Scheiben
   const l=Math.hypot(y0-y1,z0-z1),w=Math.atan2(z0-z1,y0-y1),r=.262,um=2*l+TAU*r,N=30;for(let i=0;i<N;i++){let s=((i/N*um+MB.dr*r)%um+um)%um,yy,zz,rx;const cy=Math.cos(w),sy=Math.sin(w);   // entlang: (cy,sy) in (y,z); quer: (-sy,cy)
     if(s<l){yy=y1+cy*s-sy*r;zz=z1+sy*s+cy*r;rx=w}else if(s<l+PI*r){const a=(s-l)/r;yy=y0-sy*r*Math.cos(a)+cy*r*Math.sin(a);zz=z0+cy*r*Math.cos(a)+sy*r*Math.sin(a);rx=w-a}else if(s<2*l+PI*r){const q=s-l-PI*r;yy=y0-cy*q+sy*r;zz=z0-sy*q-cy*r;rx=w+PI}else{const a=(s-2*l-PI*r)/r;yy=y1+sy*r*Math.cos(a)-cy*r*Math.sin(a);zz=z1-cy*r*Math.cos(a)-sy*r*Math.sin(a);rx=w+PI-a}
     const m=set('fMarke',i,R,x,yy,zz,0,rx);m.scale.set(1,um/N/.055*1.04,1)}
   set('fWind'+L,0,R,0,MAST(L),-.32,0,0,-MB.wd);const he=ar&&ar.heb!=null&&ar.art==='mahlen'?ar.heb:busy?1:0;set('fHebel',0,R,-.42,.6,1.28,0,mix(-.42,.42,he),0)
   if(L>=4){const sw=.05*Math.sin(uhr*1.1)+.03*Math.sin(uhr*1.9);set('fSeil',0,R,0,4.26,.96,sw*2,0,sw)}}
  // Korn im Trichter: steigt beim Einschütten, sinkt beim Mahlen
  {const f=ar&&ar.art==='mahlen'?sst(1.15,1.8,ar.t):busy?1-.9*v.progress:0;if(f>.05)set('fFuell',0,R,MW[0],1.2+.17*f,MW[1],0,0,0,.42+.53*f)}
  // Säcke: fertige stehen rechts, der letzte füllt sich unter dem Auslauf
  const n=v.out||0;let zu=busy?Math.min(n-1,Math.floor(v.progress*n)):v.ready?n-1:0,fu=busy?cl(v.progress*n-zu,0,1):v.ready?1:0;if(ar&&ar.art==='saecke')return;if(n){for(let i=0;i<zu;i++){const p=REIHE[i%6];set('fSack'+nr,i,R,p[0],L>2?.035:.01,p[1],i*1.7)}
   const m=set(fu>.55?'fOffen'+nr:'fOffen'+nr,0,R,SACK[0],.01,SACK[1],.2);m.scale.set(.82+.12*fu,.4+.5*fu,.82+.12*fu)}
  if(MB.fahrt>.35&&(MB.d-=dt)<=0){MB.d=.1;const F=K.F,p=R.P(MW[0]+rr(-.1,.1),MW[1]+.98);K.I.kruemel(p[0],.54,p[1],rr(-.1,.1),rr(-.5,-.1),rr(-.05,.15),rr(.018,.03),K.farbe(KORN[nr]),.4,0);if(Math.random()<.4){const q=R.P(MW[0]+rr(-.35,.35),MW[1]+rr(-.2,.4));K.I.kruemel(q[0],rr(.95,1.15),q[1],rr(-.2,.2),rr(.15,.4),rr(0,.25),rr(.04,.09),MEHL,rr(.8,1.3),1)}}}
 const MEHL=new THREE.Color('#e9d8b0');
 // Losgehen: Platz neben dem Mahlwerk (zum Mahlen) oder vor dem Auslauf (zum Abholen)
 function back(o,j){if(!an())return null;const K=kit();if(!K.K||!K.I.AV.H||o.area!==WORLD.area)return null;requisiten();const v=GAME.view(o.id)||{},R=rahmenM(o),hol=j.kind==='saecke',p=R.P(...(hol?STEH2:STEH));MT=null;MF={o,j,R,L:v.stars||1,art:j.kind,nr:NR_[j.rec]||0,n:v.out||3,phase:'hin',t:0,g:0,x:p[0],z:p[1]};return p}
 const hat=j=>!!(MF&&MF.j===j);
 function rein(j){const F=MF,K=kit(),m=K.I.AV.H.m;if(!F||F.j!==j)return true;if(Math.hypot(m.x-F.x,m.z-F.z)>.5){MF=null;return true}F.y0=F.R.a-PI/2+(F.art==='saecke'?-.06:.05);F.sek=j.sec=F.art==='saecke'?3.7:F.L<3?5.4:5;j.anim='tun';F.phase='arbeit';F.q=1;return true}
 const dreh=()=>MF&&MF.phase==='arbeit'?{yaw:MF.y0}:null;
 function ende(){const F=MF;if(!F)return;MF=null;for(const n of['fKorn','fOffen0','fOffen1','fOffen2'])kit().weg_(n);if(F.art==='saecke'&&F.trag)MT={F,g:1};MB.t=0;kit().K.wach(200)}
 function pose(H,t,w,ov){const F=MF;if(!F||F.phase!=='arbeit')return false;
  if(F.art==='mahlen'){const b=berg(0,.28,.42,.75,t),k=berg(.7,1.1,1.85,2.2,t);ov[TP]+=(.62*b+.12*k)*w;ov[HY]+=(-.1*b+.03*k)*w;ov[NP]+=(-.12*k)*w;ov[LLP]+=(.16*b+.22*k)*w;ov[LRP]-=(.14*b+.18*k)*w;ov[LLA]+=.07*w;ov[LRA]+=.07*w;
   if(F.L<3){const a=berg(2.4,2.6,5,5.3,t),s=Math.sin(F.kw||0),c0=Math.cos(F.kw||0);ov[TP]+=(.2+.13*s)*a*w;ov[HY]-=(.03-.03*c0)*a*w;ov[TY]-=.14*a*w;ov[LLP]+=.22*a*w;ov[LRP]-=.2*a*w}
   else{const a=berg(2.35,2.65,3.1,3.4,t),z=berg(3.3,3.65,4.6,4.9,t);ov[TP]+=(.26*a-.14*z)*w;ov[TY]+=.35*a*w;ov[NP]-=.5*z*w;ov[NY]-=.35*z*w}}
  else{const b=berg(.1,.4,1.15,1.55,t),h=berg(1.55,1.9,9,10,t);K_knie(ov,.55*b,w);ov[TP]+=(.52*b-.1*h)*w;ov[NP]-=.08*b*w;ov[TR]+=.04*Math.sin(t*11)*berg(.4,.55,.95,1.1,t)*w}return true}
 const K_knie=(ov,k,w)=>{ov[HY]-=.2*k*w;ov[LLP]+=.7*k*w;ov[LRP]-=.55*k*w;ov[LLA]+=.08*k*w;ov[LRA]+=.08*k*w};
 // liefert true, wenn die Figur gerade zur Mühle gehört
 function nach(H,dt){const K=kit();if(MT&&!MF){MT.g-=dt*1.1;const g=Math.min(1,MT.g*1.7);if(g<=.03){K.weg_('fSack'+MT.F.nr,20,21);MT=null}else{H.grp.updateMatrixWorld(true);arme(K,H,MT.F,1,g)}return false}
  const F=MF;if(!F)return false;H.grp.updateMatrixWorld(true);if(F.phase!=='arbeit'||K.I.AV.anim!=='tun')return true;const t=F.t=Math.min(H.actT,F.sek),R=F.R;(F.art==='mahlen'?mahlen:saecke)(K,F,H,t,dt,R);return true}
 function mahlen(K,F,H,t,dt,R){const y=H.m.yaw,sn=Math.sin(y),cs=Math.cos(y),P=(r,f)=>[H.m.x-cs*r+sn*f,H.m.z+sn*r+cs*f];
  // Kornsack vom Boden heben, über den Trichter halten, auskippen
  const g=sst(0,.12,t)*(1-sst(2.15,2.35,t)),he=sst(.3,.95,t)*(1-sst(1.85,2.2,t)),ki=berg(.95,1.25,1.75,1.95,t),u=P(.16,.46),o=P(0,.5),x=mix(u[0],o[0],he),z=mix(u[1],o[1],he),yy=mix(.02,1.32,he)+.36*ki+.012*Math.sin(t*24)*ki;
  if(g>.02){const m=K.stell('fKorn',0,x,yy,z,y,1.75*ki,0,g);m.updateMatrixWorld();for(const q of[1,-1]){const p=new THREE.Vector3(-q*.2,.2,-.02).applyMatrix4(m.matrixWorld);K.greif(H,q,p.x,p.y,p.z,sst(.05,.25,t)*(1-sst(2.1,2.3,t)))}
   if(ki>.75){const e=new THREE.Vector3(0,.5,0).applyMatrix4(m.matrixWorld),q=R.P(...MW);for(let i=0;i<3;i++){const T=.24;K.I.kruemel(e.x+rr(-.07,.07),e.y,e.z+rr(-.07,.07),(q[0]-e.x)/T*rr(.7,1),rr(-.3,.2),(q[1]-e.z)/T*rr(.7,1),rr(.02,.036),K.farbe(i%2?0xeabf4d:0xd9a03a),T+.05,0)}if(Math.random()<dt*10)K.I.kruemel(q[0],1.55,q[1],rr(-.3,.3),rr(.2,.5),rr(-.2,.3),rr(.04,.08),MEHL,.9,1);if(F.kl!==Math.floor(t/.16)){F.kl=Math.floor(t/.16);laut('tipp')}}}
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
  const n=F.n-1,je=Math.min(.34,1.5/Math.max(1,n));for(let i=0;i<n;i++){const p=REIHE[i%6],w=R.P(p[0],p[1]),u=(t-1.95-i*je)/.42;if(u>=1){K.weg_('fSack'+F.nr,i,i+1);if(!(F.wg>i)){F.wg=i+1;laut('plop');K.wolke(w[0],1.1,w[1],6,K.F.gold,.05,.8,1,.7)}continue}const v=cl(u,0,1),d=-.12*berg(0,.25,.25,.5,v),m=K.stell('fSack'+F.nr,i,w[0],.01+1.1*v*v+.25*Math.sin(v*PI),w[1],R.a+i*1.7+v*2,0,0,1-.75*sst(.55,1,v));m.scale.y*=1+d;m.futter=1;m.sz=uhr}}

 /* ---------- JEDES BILD (aus TUN.update) ---------- */
 function update(dt){if(!an())return;const K=kit();if(!K.K||!K.I.AV.H)return;uhr+=dt;requisiten();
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
 return{an,daten,spiel,SORTE,satt,hunger,tick,view,marker,actions,check,einsatz,book,card,auffuellen,hungrig,haus,trog,welt,zeig,ruecken,art,back,hat,rein,dreh,pose,nach,fressen,update,sackForm,_:{FR,HU,MB,get MF(){return MF}}}})();
