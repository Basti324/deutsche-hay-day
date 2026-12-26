/* ===== WASSERMÜHLE (Testhof und Probe, seit 26.12.2026) =====
   Steht als Ruine am Bach unterhalb vom Angelsteg (feste Stelle). Repariert mahlt sie Mehl, ab Stufe 2 Schrot für Pumpernickel, ab Stufe 3 presst sie Nussöl.
   Echte Mühlen im flachen Münsterland haben kein Wasser von oben: Ein Wehr staut den Bach, ein Hebel zieht das Brett hoch, und das Wasser schießt unten durch das Rad.
   Sobald sie läuft, backt das Backhaus mit Mehl statt mit Körnern (rezepte()). Stand je Mühle wie beim Backhaus: S.obj.wassermuehle.rec / end. S.wm = {h: Heinz war mit dem Hebel da}
   Ablauf: spiel() bekommt die Spielregeln von game.js, back/rein/pose/nach ist der Auftritt der Figur (Sack hochziehen, Hebel umlegen), update() dreht Rad und Wehr */
const MUEHLE=(()=>{
 const PI=Math.PI,TAU=PI*2,cl=(v,a,b)=>v<a?a:v>b?b:v,mix=(a,b,t)=>a+(b-a)*t,sst=(a,b,t)=>{t=cl((t-a)/(b-a),0,1);return t*t*(3-2*t)},rr=(a,b)=>a+Math.random()*(b-a),berg=(a,b,c,d,t)=>sst(a,b,t)*(1-sst(c,d,t));
 const laut=(n,v)=>{if(typeof LIFE!=='undefined')try{LIFE.play(n,v)}catch(e){}};let c=null,AN=false;
 const ID='wassermuehle',OX=-20.8,OZ=17,FZ=2.3,HOCH=[2.8,4.9,6.2,6.2],P_=(x,z)=>[OX+x,OZ+z];
 function an_(mode){AN=mode!=='normal';if(!AN||LAYOUT.byId[ID])return;const o={id:ID,type:ID,area:'hof',x:OX,z:OZ,w:5.4,d:4.8,h:HOCH[1],stand:P_(-.2,FZ+2),name:'Wassermühle',ruin:true};LAYOUT.objects.push(o);LAYOUT.byId[ID]=o;LAYOUT.frei.push({area:'hof',x0:OX-3,x1:OX+4.7,z0:OZ-3.4,z1:OZ+4.6,why:'Hier steht die Wassermühle.'})}

 /* ---------- WAREN, REZEPTE, GEBÄUDE ---------- */
 const O_='stroke="#4b2a1c" stroke-width="2.200" stroke-linejoin="round" stroke-linecap="round"',ohr='<path d="M20 30V18M20 21c-3 0-4-2-4-4 3 0 4 1 4 4zM20 21c3 0 4-2 4-4-3 0-4 1-4 4zM20 25c-3 0-4-2-4-4 3 0 4 1 4 4zM20 25c3 0 4-2 4-4-3 0-4 1-4 4z" fill="#e0a83a" stroke="#a8742a" stroke-width="1"/>';
 const sackS=(f,b,z)=>`<path d="M13 11c-4 5-7 11-7 17 0 6 5 8 14 8s14-2 14-8c0-6-3-12-7-17z" fill="${f}" ${O_}/><path d="M12 4c2 2 3 3 4 6h8c1-3 2-4 4-6-3 1-5 1-8 0-3 1-5 1-8 0z" fill="${f}" ${O_}/><path d="M13 11h14" stroke="${b}" stroke-width="3.600" stroke-linecap="round"/>${z}`;
 const SYM={mehl:sackS('#fbf3e2','#4f8fc4',ohr),schrot:sackS('#dcb88a','#a8512e','<g fill="#8a5a2e"><circle cx="15" cy="24" r="1.700"/><circle cx="20" cy="21" r="1.700"/><circle cx="25" cy="25" r="1.700"/><circle cx="18" cy="29" r="1.700"/><circle cx="23" cy="30" r="1.700"/></g>'),
  nussoel:`<path d="M17 4h6v6l5 6c2 2 3 5 3 8v8c0 3-2 4-5 4H14c-3 0-5-1-5-4v-8c0-3 1-6 3-8l5-6z" fill="#e8a93a" ${O_}/><path d="M9 24c0-1 0-2 .4-3h21.200c.4 1 .4 2 .4 3v3H9z" fill="#fff3d6" stroke="#4b2a1c" stroke-width="1.600"/><path d="M16 3h8v4h-8z" fill="#a8713f" ${O_}/><circle cx="20" cy="24" r="2.400" fill="#8a5a32"/><path d="M14 14l2-3" stroke="#fff6dc" stroke-width="2" stroke-linecap="round"/>`,
  pumpernickel:`<path d="M6 16l6-6h23l-5 6z" fill="#7a4a2a" ${O_}/><path d="M30 16l5-6v14l-5 7z" fill="#4e2c18" ${O_}/><path d="M6 16h24v15H6z" fill="#5f3820" ${O_}/><g fill="#a8744a"><circle cx="11" cy="21" r="1.300"/><circle cx="16" cy="25" r="1.300"/><circle cx="21" cy="20" r="1.300"/><circle cx="25" cy="26" r="1.300"/><circle cx="12" cy="28" r="1.200"/><circle cx="20" cy="29" r="1.200"/></g>`,
  [ID]:`<path d="M17 17l10-9 10 9v18H17z" fill="#d9853f" ${O_}/><path d="M14 18L27 6l12 12" fill="none" stroke="#4b2a1c" stroke-width="6"/><path d="M14 18L27 6l12 12" fill="none" stroke="#9c4a2c" stroke-width="3"/><path d="M24 25h7v10h-7z" fill="#4f7a45" stroke="#4b2a1c" stroke-width="1.800"/><circle cx="12" cy="26" r="9.500" fill="none" stroke="#4b2a1c" stroke-width="5"/><circle cx="12" cy="26" r="9.500" fill="none" stroke="#d99a4e" stroke-width="2.200"/><path d="M12 16.500v19M2.500 26h19M5.300 19.300l13.400 13.400M18.700 19.300L5.300 32.700" stroke="#4b2a1c" stroke-width="2"/><path d="M1 37c3-3 5 2 8-1s5 2 8-1 5 2 8 0" fill="none" stroke="#3f9ac0" stroke-width="3.200" stroke-linecap="round"/>`};
 const SORTEN_={mehl:{item:'mehl',name:'Mehl',st:1,in:[{weizen:9},{weizen:12},{weizen:18}],out:[3,5,8],time:90,xp:4,busy:'Der Weizen wird zu Mehl gemahlen',ready:'Das Mehl ist fertig!',korn:'wKorn'},
  schrot:{item:'schrot',name:'Schrot',st:2,in:[null,{weizen:10},{weizen:14}],out:[0,5,7],time:120,xp:6,busy:'Die Körner werden grob gebrochen',ready:'Das Schrot ist fertig!',korn:'wKorn'},
  nussoel:{item:'nussoel',name:'Nussöl',st:3,in:[null,null,{haselnuss:9}],out:[0,0,3],time:200,xp:12,busy:'Aus den Haselnüssen tropft das Öl',ready:'Das Nussöl ist fertig!',korn:'wNuss'}};
 const ALT={};let DD=null;
 function daten(D){if(D.types[ID])return;DD=D;const W=(k,name,one,many,price,xp,art,src)=>{D.items[k]={name,one,many,price,xp,art,src};D.order.push(k)};
  W('mehl','Mehl','Sack Mehl','Säcke Mehl',[9,13],2,'das','Wassermühle');W('schrot','Schrot','Sack Schrot','Säcke Schrot',[7,10],2,'das','Wassermühle');W('nussoel','Nussöl','Flasche Nussöl','Flaschen Nussöl',[28,38],5,'das','Wassermühle');W('pumpernickel','Pumpernickel','Pumpernickel','Pumpernickel',[36,48],9,'der','Backhaus');
  D.recipes.pumpernickel={item:'pumpernickel',name:'Pumpernickel',lv:13,in:{schrot:3},out:1,time:900,energy:2,xp:18,busy:'Der Pumpernickel zieht bei kleiner Hitze',ready:'Der Pumpernickel ist fertig, schwarz und süß!'};
  D.types[ID]={act:['wmahlen:<sorte>','wsaecke'],kind:'muehle',name:'Wassermühle',verb:'mahlen',done:'gemahlen',anim:'tun',sec:6.4,mul:[1,.85,.7],add:[0,0,0],ripe:'Mahlgut fertig',sub:'Der Bach dreht das Rad, das Rad dreht die Steine.',
   up:[{lv:13,n:0,taler:1400,items:{holz:26,stein:18},eff:'Neu: Schrot für Pumpernickel, 5 Säcke Mehl, schneller',zeit:1800},{lv:18,n:0,taler:3800,items:{holz:34,stein:30},eff:'Neu: Nussöl aus Haselnüssen, 8 Säcke Mehl, am schnellsten',zeit:5400}]};
  D.repair[ID]={lv:6,taler:350,items:{holz:15,stein:8},energy:4,time:420,xp:40,ruin:'Alte Mauern am Bach und ein Rad, das schief im Wasser hängt. Das muss mal eine Mühle gewesen sein.',bau:'Die Wassermühle bekommt neue Mauern, ein Dach und ein Rad',done:'Die Wassermühle ist fertig! Der Bach dreht das Rad ganz von allein.'};
  D.icons[ID]='s-'+ID;D.standOff[ID]=.6;
  const B={aenne:{mehl:1.6,nussoel:.8},heinz:{pumpernickel:1.3,mehl:.4},jupp:{pumpernickel:1.1,nussoel:1.1},alfons:{pumpernickel:1.2},marlies:{mehl:.7,pumpernickel:.6}};for(const n in B)if(D.orderWants[n])Object.assign(D.orderWants[n],B[n]);Object.assign(D.orderQty,{mehl:[1,3],nussoel:[1,2],pumpernickel:[1,2]});
  try{document.getElementById('ui-sprite').insertAdjacentHTML('beforeend',Object.keys(SYM).map(k=>`<symbol id="i-${k}" viewBox="0 0 40 40">${SYM[k]}</symbol><symbol id="s-${k}" viewBox="0 0 40 40">${SYM[k]}</symbol>`).join(''))}catch(e){}}
 const spiel=x=>{c=x},an=()=>AN&&typeof GAME!=='undefined'&&!!GAME.S,obj=()=>GAME.objects().find(o=>o.id===ID),laeuft=()=>{const o=an()&&obj();return!!(o&&o.state==='ok')},stufe=()=>Math.max(1,Math.min(3,(GAME.S.obj[ID]||{}).stars||1));
 // Backen mit Mehl: drei Weizen werden ein Mehl. Der Teig ist damit schneller fertig
 const MIT={brot:{mehl:1},apfelkuchen:{apfel:2,mehl:1,ei:2},butterkuchen:{mehl:1,milch:2,ei:1},stuten:{mehl:1,milch:2,haselnuss:2},struwen:{mehl:1,entenei:2,milch:1}};
 function rezepte(){if(!DD)return;const ja=laeuft()&&!(GAME.S.obj[ID]||{}).up;if(DD._mit===ja)return;DD._mit=ja;for(const k in MIT){const r=DD.recipes[k];if(!r)continue;if(!ALT[k])ALT[k]=[r.in,r.time];r.in=ja?MIT[k]:ALT[k][0];r.time=ja?Math.round(ALT[k][1]*.85/10)*10:ALT[k][1]}try{c.neu()}catch(e){}}

 /* ---------- SPIELREGELN ---------- */
 const zutat=r=>r.in[Math.max(stufe(),r.st)-1],ertrag=r=>r.out[Math.max(stufe(),r.st)-1],kannSorte=k=>laeuft()&&stufe()>=SORTEN_[k].st;
 const quelle=k=>!!SORTEN_[k]&&kannSorte(k);
 function actions(o,s){if(o.type!==ID)return null;const r=SORTEN_[s.rec];if(r)return[{key:'wsaecke',label:r.item==='nussoel'?'Flaschen abholen':'Säcke abholen',job:r.name+' abholen',kind:'wsaecke',anim:'tun',sec:3,energy:0,item:r.item,n:ertrag(r),icon:r.item,rec:s.rec}];
  return Object.keys(SORTEN_).filter(k=>stufe()>=SORTEN_[k].st).map(k=>{const q=SORTEN_[k];return{key:'wmahlen:'+k,label:q.name+(k==='nussoel'?' pressen':' mahlen'),job:q.name+(k==='nussoel'?' pressen':' mahlen'),kind:'wmahlen',anim:'tun',sec:6.4,energy:1,item:q.item,n:0,icon:k,rec:k,items:zutat(q),out:ertrag(q)}})}
 function check(j,o,s,t){const N=(msg,why)=>({ok:false,msg,why});if(j.kind==='wmahlen'){const r=SORTEN_[j.rec];if(s.up)return N('An der Mühle wird gerade gebaut. Danach mahlt sie wieder.','Wird ausgebaut');if(s.rec)return N('In der Mühle ist schon etwas.','Mühle belegt');if(stufe()<r.st)return N(`${r.name} geht ab Stufe ${r.st}.`,'Ab Stufe '+r.st);const m=c.missing(zutat(r));if(m)return N(`Dir fehlt ${c.list(m)}.`,`Es fehlt ${c.list(m)}`)}
  if(j.kind==='wsaecke'&&c.ovenState(o,t)!=='fertig')return N('Es ist noch nichts fertig.','Noch nicht fertig');return null}
 const einsatz=j=>j.kind==='wmahlen'?{...zutat(SORTEN_[j.rec])}:null;
 function book(j,o,s,t){if(j.kind==='wmahlen'){const r=SORTEN_[j.rec];s.rec=j.rec;s.end=t+r.time*1000*c.mul(o);c.float(o.id,'Das Rad dreht sich',r.item);c.count('wmahlen',1);return true}
  if(j.kind==='wsaecke'){const r=SORTEN_[s.rec];if(!r)return true;const n=Math.min(ertrag(r),c.free());s.rec=null;s.end=0;s.n++;if(n>0){c.give({[r.item]:n});c.float(o.id,'+'+n,r.item)}c.addXp(r.xp+c.meiXp(o,r.xp),o.id);c.meiNeu(o);return true}return false}
 function marker(o,s,t){if(o.type!==ID)return undefined;const st=c.ovenState(o,t);if(st==='fertig')return{icon:'hand',text:null,ready:true,item:SORTEN_[s.rec].item};if(s.up)return undefined;return st==='backt'?{icon:'uhr',text:c.fmt(c.ofenRest(o,t)/1000),ready:false,item:SORTEN_[s.rec].item}:null}
 function ansicht(o,v,s,t){if(o.type!==ID||o.state!=='ok')return;o.h=HOCH[s.stars||1];const st=c.ovenState(o,t),r=SORTEN_[s.rec];v.busy=st==='backt';v.ready=st==='fertig';v.recipe=s.rec||null;v.out=r?ertrag(r):0;v.progress=r?Math.floor(cl(1-c.ofenRest(o,t)/(r.time*1000*c.mul(o)),0,1)*40)/40:0}
 function card(k,o,s,t){if(o.type!==ID||o.state!=='ok')return;const st=c.ovenState(o,t),A=Object.keys(SORTEN_),L=stufe();k.sub=DATA.types[ID].sub;for(const a of k.actions||[]){const m=/^wmahlen:(.+)/.exec(a.key);if(m)a.icon=m[1];else if(s.rec)a.icon=s.rec}
  if(st==='frei')k.status='Zieh den Sack hoch und leg den Hebel um, dann läuft das Wasser unter dem Rad durch.';else{const r=SORTEN_[s.rec],tot=r.time*1000*c.mul(o),l=c.ofenRest(o,t);if(st==='fertig')k.status=r.ready+(r.item==='nussoel'?' Die Flaschen stehen vor der Tür.':' Die Säcke stehen vor der Tür.');else{k.status=r.busy+', noch '+c.fmt(l/1000);k.left=Math.ceil(l/1000);k.progress=1-l/tot}}
  k.vorrat=A.filter(q=>L>=SORTEN_[q].st||c.have(q)).map(q=>[q,c.have(q)]);k.gesperrt=A.filter(q=>L<SORTEN_[q].st).map(q=>[q,SORTEN_[q].name,'Ab Stufe '+SORTEN_[q].st]);if(s.up)k.status='Wird gerade ausgebaut. So lange steht das Rad still.'}
 // Heinz bringt den Hebel: Er hat ihn vor elf Jahren gefunden
 const hebelText=()=>c.dialog({who:'heinz',name:'Heinz',lines:['Hömma, die Mühle steht ja wieder!','Dann brauchste den hier. Dat is der Hebel vom Wehr.','Zieh dran, dann drückt dat Wasser gegen dat Rad. Mehr is dat nich.','Ab getz backst du mit richtigem Mehl. Für ein Brot reicht ein Sack, den Weizen bringst du vorher hierhin.','Den Hebel hab ich vor elf Jahren im Bach gefunden. Der hat mein Gartentor zugehalten. Wat nehm ich denn getz?']});
 function takt(){if(!an())return;rezepte();const S=GAME.S,w=S.wm||(S.wm={});if(!w.h&&laeuft()&&!GAME.admin&&!S.tut&&!GAME.queue.length&&!GAME.warten&&WORLD.area==='hof'&&CORE.time().h>=6.5&&CORE.time().h<21.5){w.h=1;c.dirty();setTimeout(hebelText,1500)}}

 /* ---------- BAUEN (Vorderseite +z, das Rad steht links im Bach) ---------- */
 const C={wh:0,dk:1,br:2,rf:3,sl:4,wd:5,wd2:6,gn:7,gr:8,lf:9,st:10,so:11,sn:12,gl:13,sk:14,rd:15},HELL=[1.2,1.05,.82],HOLZ=[1.04,.88,.66],DUNK=[.92,.86,.82],CREME=[1,.96,.86],DACHROT=[1,.94,.9];
 const RAD=[null,[1.3,.7,.72,-3.24],[1.5,.78,.92,-3.28],[1.78,.82,1.12,-3.3]],HX=-.66,HK=[0,2.62,2.28,2.28],BK=[0,3.34,3.4,3.4],LZ=FZ+.85,WZ=-2.75,HB=[-1.42,FZ+.8],PL=[-1.03,FZ+1.45],OUT=[[1.45,FZ+1],[1.95,FZ+1.12],[2.45,FZ+.95],[1.68,FZ+1.55],[2.2,FZ+1.62],[1.2,FZ+1.5]],ABH=[1.75,FZ+2.35];
 function fach(B,h,w,hh,y,z,felder=4,streben=[0]){const{C}=h;B.boxC(w,hh,.1,C.wh,0,y+hh/2,z-.07,0,0,0,CREME);const q=w/felder;
  for(const yy of[y+.08,y+hh*.52,y+hh-.08])B.boxC(w+.04,.15,.13,C.dk,0,yy,z-.02,0,0,0,DUNK,.02);for(let i=0;i<=felder;i++)B.boxC(.15,hh,.14,C.dk,-w/2+i*q,y+hh/2,z-.02,0,0,0,DUNK,.02);
  for(const f of streben){const x=-w/2+(f+.5)*q,s=f<felder/2?1:-1,L=Math.hypot(q-.14,hh*.44);B.boxC(L,.11,.11,C.dk,x,y+hh*.29,z-.02,0,0,s*Math.atan2(hh*.44,q-.14),DUNK,.015)}}
 const stein=(B,h,x,y,z,r=.5,d=.18,rx=0)=>{const{C}=h;B.cylC(r,r,d,C.sn,x,y,z,rx,0,0,24,[.95,.93,.88]);B.cylC(r*.2,r*.2,d+.01,C.dk,x,y,z,rx,0,0,12,.6);};
 const tuer=(B,h,x,y,z,w=1,hh=2)=>{const{C,planks}=h;B.box(w+.2,hh+.14,.12,C.wd,x,y,z,0,HELL,.03);planks(B,w,hh,.1,C.gn,x,y+.02,z+.05,4,[1.05,1.12,1.05]);B.orb(.05,C.dk,x-w*.34,y+hh*.5,z+.13,1,1,1,1.4,8);for(const q of[.22,.72])B.box(w*.7,.08,.03,C.dk,x+w*.1,y+hh*q,z+.1,0,.9,.01);B.box(w+.3,.12,.4,C.sn,x,y-.1,z+.24,0,.92,.04)};
 function rad(B,r=1.75,b=.8,alt=0){// Achse entlang x; alt = verwittert, mit Lücken
  const HOLZ=alt?[.5,.6,.85]:[1.04,.88,.66],HELL=alt?[.56,.68,.95]:[1.2,1.05,.82],nR=alt?1:0;for(const s of[-1,1]){B.g(new THREE.TorusGeometry(r-.12,.085,8,44),C.wd,s*b/2,0,0,0,PI/2,0,1,1,1,HOLZ);B.g(new THREE.TorusGeometry(r-.42,.055,8,40),C.wd,s*b/2,0,0,0,PI/2,0,1,1,1,HOLZ);
   for(let i=0;i<8;i++){if(nR&&(i===3||s>0&&i===6))continue;const a=i/8*TAU;B.boxC(.1,r-.12,.13,C.wd2,s*b/2,Math.cos(a)*(r-.12)/2,Math.sin(a)*(r-.12)/2,a,0,0,1.08,.02)}}
  for(let i=0;i<16;i++){if(nR&&[2,3,7,8,9,13].includes(i))continue;const a=(i+.5)/16*TAU,c=Math.cos(a),q=Math.sin(a);B.boxC(b+.12,.44,.055,C.wd,0,c*(r-.2),q*(r-.2),a+.28,0,0,HELL.map(v=>v*(i%2?1:.9)),.01)}
  B.cylC(.16,.16,b+1.1,C.wd2,.25,0,0,0,0,PI/2,14,1.1);for(const s of[-1,1])B.cylC(.24,.24,.12,C.dk,s*(b/2+.06),0,0,0,0,PI/2,16,1.2)}
 // Ladeluke mit Winde: offene Klappen, Balken mit Rolle
 function luke(B,L){const y=HK[L],hh=.62,z=FZ+(L===1?.05:.06);B.boxC(.78,hh+.16,.1,C.wd,HX,y+hh/2,z,0,0,0,HELL,.02);B.boxC(.6,hh,.1,C.dk,HX,y+hh/2,z+.02,0,0,0,[.4,.36,.34]);for(const s of[-1,1])B.sub(HX+s*.36,y+hh/2,z+.05,s*2.0,b=>{b.boxC(.3,hh,.04,C.gn,-s*.15,0,0,0,0,0,[1.05,1.12,1.05],.01);for(const q of[-.18,.18])b.boxC(.24,.04,.05,C.dk,-s*.15,q,0,0,0,0,1,.005)});B.boxC(.86,.07,.26,C.wd2,HX,y-.07,z+.1,0,0,0,1.05,.015);
  B.boxC(.15,.16,1.35,C.wd2,HX-.0,BK[L],FZ+.42,0,0,0,1.05,.02);for(const s of[-1,1])B.boxC(.07,.5,.07,C.wd2,HX,BK[L]-.22,FZ+.2,.8,0,0,1,.01);B.cylC(.1,.1,.07,C.dk,HX,BK[L]-.13,LZ,PI/2*0,0,PI/2,16,1.2)}
 // Wehr: Bohlen quer durch den Bach, vor dem Rad ein Rahmen, in dem das Brett hoch und runter läuft
 function wehr(B,L,W,alt){const[r,b,y,x]=RAD[L],br=b/2+.22,t=alt?[.6,.62,.66]:HOLZ;for(const s of[-1,1]){B.boxC(.16,2.7,.18,C.wd2,x+s*br,.45,WZ,0,0,0,alt?t:1,.02);if(s<0)B.boxC(.12,1.5,.12,C.wd2,x+s*br-.5,.1,WZ,0,0,-.66,1,.015)}B.boxC(br*2+.5,.17,.2,C.wd2,x,1.72,WZ,0,0,0,1.05,.02);B.boxC(br*2+.2,.1,.12,C.wd2,x,-.2,WZ,0,0,0,.9,.015);
  for(let i=0;i<4;i++)B.boxC(1.55,.17,.09,C.wd,x-br-.82,-.42+i*.16,WZ+.02*(i%2),0,0,.01*(i%3-1),t.map(v=>v*(.82+.06*(i%3))),.015);for(const q of[-.55,.1,.7])B.cylC(.06,.07,1.15,C.wd2,x-br-.85+q,.0,WZ-.1,0,0,0,8,.95);
  for(let i=0;i<9;i++)B.orb(.2+.07*((i*5)%3),C.sn,x-br-1.75+(i*.67)%1.6,-.34+.05*(i%2),WZ+.28+.16*(i%3),1.15,.7,1,[.9-.05*(i%3),.9-.04*(i%4),.9],8);
  // Kette vom Hebel über zwei Rollen an der Wand entlang zum Brett
  if(!alt){const k=(p,q)=>rohr(B,p,q,.017,C.dk,1.5,6);k([HB[0],.42,HB[1]],[-2.66,.42,FZ+.2]);k([-2.66,.42,FZ+.2],[-2.66,1.94,WZ+.1]);k([-2.66,1.94,WZ+.1],[x,1.94,WZ]);for(const p of[[-2.66,.42,FZ+.2],[-2.66,1.94,WZ+.1],[x,1.94,WZ]])B.cylC(.075,.075,.06,C.dk,p[0],p[1],p[2],0,0,PI/2,14,1.3);B.boxC(.1,.36,.1,C.wd2,x,1.88,WZ,0,0,0,1,.01);B.boxC(.1,2.0,.1,C.wd2,-2.66,.95,WZ+.1,0,0,0,1,.01);
   B.box(.34,.34,.3,C.sn,HB[0],0,HB[1],0,.95,.04);for(const s of[-1,1])B.boxC(.05,.34,.16,C.dk,HB[0]+s*.09,.42,HB[1],0,0,0,1.2,.01)}
  if(W)for(let i=0;i<9;i++){const l=.12+.1*((i*5)%4)/3;B.cone(.028,-l,C.wh,x-br-.1+i*(br*2+.2)/8,1.63,WZ+.06,6,[.82,.94,1.12])}}
 const rohr=(b,p,q,r,col,t=1,n=8)=>{const d=[q[0]-p[0],q[1]-p[1],q[2]-p[2]],l=Math.hypot(...d),e=new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(...d).normalize()));b.cylC(r,r,l,col,(p[0]+q[0])/2,(p[1]+q[1])/2,(p[2]+q[2])/2,e.x,e.y,e.z,n,t)};
 function haus(X,R,L,h){const B=X.B,{gableZ,win,planks,lantern,kranz,klinker,efeu,flowers,SEA,xR,xAO,xDirt,xPool}=h,w=5,d=4.6,fz=FZ,H=3.5,W=SEA==='winter';X.h=HOCH[R?0:L];
  xR(X,0,-.1,5.1,4.5);xR(X,-3.3,-.2,1.4,5.2);xAO(X,0,.1,5.4,4.9,.6);xDirt(X,-.2,fz+1,5.4,2.4,.7);
  for(let i=0;i<9;i++)for(let j=0;j<3;j++)B.orb(.34,C.sn,-w/2-.12,-.35+j*.33,-fz+.3+i*.52+(j%2)*.24,.7,.62,.95,[.95-.05*((i*3+j)%4),.92-.05*((i+j)%3),.88],9);
  if(R){// Ruine (0) und Baustelle (.5): gestufte Mauerreste, eine Ecke Fachwerk steht noch, Dachbalken im Haus, das Rad hängt schief
   const MO=[.62,.78,.42],zieg=(x,z,l,ry,hh)=>B.sub(x,0,z,ry,b=>{const n=Math.round(l/.5),dx=l/n;for(let i=0;i<n;i++){const H0=hh(i/(n-1)),X=-l/2+(i+.5)*dx;b.box(dx+.01,H0,.36,C.br,X,0,0,0,[.6,.5,.46],0);for(const q of[0,1])b.sub(X,0,0,q*PI,e=>klinker(e,dx-.02,H0-.06,0,.02,.185,i*3+q+7,.55));b.box(dx-.06,.05,.42,C.lf,X,H0-.01,0,0,MO.map(v=>v*(.85+.1*(i%3))),.02);for(let q=0;q<2;q++)b.boxC(.2,.1,.17,C.br,X-.12+q*.24,H0+.05+.02*q,.07-.14*q,.05*q,.3*(i+q),.04*(i%3-1),[.95,.86,.8],.02)}});
   zieg(0,-fz+.2,w,0,u=>1.1+Math.max(0,2.1-Math.abs(u-.2)*5.2)+.12*Math.sin(u*19));zieg(-w/2+.2,0,d-.5,PI/2,u=>.75+u*1.55+.1*Math.sin(u*23));zieg(w/2-.2,-.5,d-1.4,PI/2,u=>.45+u*u*1.1+.09*Math.sin(u*17));
   zieg(-1.72,fz-.2,1.55,0,u=>1.15-u*.75);zieg(1.55,fz-.2,1.9,0,u=>.35+u*.35);
   for(const x of[-.86,.52])B.box(.18,x<0?2.15:1.7,.2,C.wd2,x,.0,fz-.12,x<0?.05:0,[.8,.74,.7],.03);B.boxC(1.75,.17,.2,C.wd2,-.2,2.02,fz-.12,0,0,-.26,[.78,.72,.68],.03);
   B.sub(-.75,0,fz+.55,.35,b=>{b.boxC(1,.09,1.9,C.gn,.1,.16,.2,.09,0,.05,[1.3,1.25,1.1],.02);for(const z of[-.35,.8])b.boxC(.95,.05,.12,C.dk,.1,.23,z,.09,0,.05,.9,.01)});
   for(const[x,y,z,l,rz,ry]of[[-.9,1.5,-.6,4.1,.62,.35],[.7,1.05,-.2,3.7,-.5,.85],[1.1,.85,.6,2.9,.22,-.6],[-.4,.5,.9,2.7,.1,1.3]])B.boxC(l,.2,.19,C.wd2,x,y,z,0,ry,rz,[.72,.68,.66],.03);
   for(let i=0;i<17;i++)B.boxC(.4,.07,.32,C.rf,-1.5+(i*.73)%3.1,.12+.04*(i%4),-1.3+(i*.47)%2.5,.2*Math.sin(i),i*1.7,.25*Math.cos(i*2),[.8,.72,.68],.02);
   for(let i=0;i<9;i++)B.orb(.13+.05*(i%3),C.sn,-2.1+(i*.83)%4.6,.08,fz+.45+.45*((i*7)%4)/3,1.1,.75,1,i%3?[.85,.5,.4]:.9,7);
   B.sub(-w/2-.75,.62,0,0,b=>{const a=new B.constructor(false);rad(a,1.7,.8,1);const g=a.geo();g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(.3,.1,.17)));b.list.push(g)});
   for(let i=0;i<7;i++){const a=2.4+i*.32;B.blob(.13,C.lf,-w/2-.75,.62+Math.cos(a)*1.55,Math.sin(a)*1.55,1.3,.6,1,h.LAUB(),.2,i,1)}
   for(let i=0;i<34;i++){const u=i/34,y=.1+u*2.6;B.blob(.13-.05*u,C.lf,-1.45+.42*Math.sin(i*1.9)*(1-u*.5),y,-fz+.44,1.2,1,.5,h.LAUB(),.2,i,1);if(i<16)B.blob(.11,C.lf,-2.15+.3*Math.sin(i*2.3),.1+i*.07,fz+.04,1.2,1,.5,h.LAUB(),.2,i+9,1)}
   for(let i=0;i<8;i++){const a=i/8*TAU;B.cylC(.018,.018,.34,C.wd,-1.5+Math.sin(a)*.17,3.02,-fz+.2+Math.cos(a)*.17,PI/2,0,a+.8,5,HELL)}
   h.tufts(B,-w/2,w/2,fz+.35,fz+1.3,20,3,.35,.8);h.tufts(B,-1.6,1.7,-1.3,1.2,16,5,.4,.9);h.bush(B,w/2+.75,-fz+.4,.6,C.lf,h.LAUB(),4);h.bush(B,1.2,-1.2,.45,C.lf,h.LAUB(),7);B.sub(1.9,0,-.4,0,b=>{b.twig(.06,.1,2.2,C.wd2,0,0,0,.05,0,.12,7);b.sub(-.25,1.75,0,0,e=>{h.bush(e,0,0,.62,C.lf,h.LAUB(),3);h.bush(e,.25,.15,.42,C.lf,h.LAUB(),5)})});
   stein(B,h,1.75,.5,fz+.55,.55,.2,PI/2-.25);return}
  if(L===1){// Erste Stufe: frisch repariert, niedrig, Bretterwand auf den alten Mauern, kleines Rad
   const H1=2.55;B.box(w+.24,.34,d+.24,C.sn,0,0,0,0,.86,.05);B.box(w,1.25,d,C.br,0,.3,0,0,[.92,.86,.82]);B.box(w+.1,.12,d+.1,C.sn,0,1.5,0,0,.98,.03);B.box(w-.1,H1-1.55,d-.1,C.wd,0,1.58,0,0,HOLZ);
   for(let k=0;k<4;k++){const ww=k%2?d:w,z=k%2?w/2:fz;B.sub(0,0,0,k*PI/2,b=>{klinker(b,ww-.1,1.14,0,.34,z+.004,60+k,.4);const n=Math.round(ww/.42);for(let i=0;i<n;i++)b.boxC(ww/n-.03,H1-1.6,.07,C.wd,-ww/2+(i+.5)*ww/n,1.6+(H1-1.6)/2,z-.01,0,0,0,HOLZ.map(v=>v*(i%3?1.02:.9)),.01)})}
   gableZ(B,0,H1,0,w,d,2.1,C.wd,HOLZ,C.wd,[.72,.6,.5],.45,{barge:C.wd2});for(let i=0;i<11;i++)B.boxC(.05,Math.max(.2,2-Math.abs(i-5)*.38),.05,C.wd2,-2+i*.4,H1+Math.max(.1,1-Math.abs(i-5)*.19),fz+.03,0,0,0,1,.01);
   tuer(B,h,.55,.3,fz+.02,1.05,1.95);win(B,-1.3,1.3,fz+.02,.7,.6,{});
   for(const s of[-1,1])B.boxC(.05,.62,.05,C.wd2,-.05+s*.34,H1+.95,fz+.05,0,0,0,1,.01);win(B,.62,H1+.42,fz+.06,.46,.46,{});
   lantern(B,1.4,1.95,fz+.12);stein(B,h,2.05,.5,fz+.42,.5,.17,PI/2-.2)}else{
  B.box(w+.24,.34,d+.24,C.sn,0,0,0,0,.86,.05);B.box(w,1.35,d,C.br,0,.3,0,0,[.98,.92,.88]);B.box(w+.1,.12,d+.1,C.sn,0,1.62,0,0,.98,.03);B.box(w-.1,H-1.7,d-.1,C.wh,0,1.7,0,0,CREME);
  for(let k=0;k<4;k++){const ww=k%2?d:w,z=k%2?w/2:fz;B.sub(0,0,0,k*PI/2,b=>{klinker(b,ww-.1,1.26,0,.34,z+.004,60+k,.4);fach(b,h,ww,H-1.7,1.72,z+.02,k%2?4:5,k%2?[0,3]:[0,4])})}
  gableZ(B,0,H,0,w,d,2.5,C.wh,CREME,C.rf,DACHROT,.5,{barge:C.wd,wulst:.5});
  for(const s of[1])B.sub(0,0,0,0,b=>{for(const y of[H+.08,H+1.0])b.boxC(y>H+.5?w*.6:w,.15,.12,C.dk,0,y,s*(fz+.03),0,0,0,DUNK,.02);for(const x of[-1.1,0,1.1])b.boxC(.14,x?1.35:2.2,.12,C.dk,x,H+(x?.7:1.05),s*(fz+.03),0,0,0,DUNK,.02);win(b,0,H+.62,fz+.04,.55,.6,{})});
  tuer(B,h,.55,.3,fz+.02,1.05,2.1);kranz(B,.55,1.75,fz+.2,.17);win(B,-1.35,1.12,fz+.02,.6,.6,{box:1});win(B,1.75,1.15,fz+.02,.55,.55,{});win(B,1.85,2.6,fz+.02,.6,.7,{box:1});
  B.sub(0,0,0,PI/2,b=>{win(b,.9,2.6,w/2+.03,.8,.8,{shut:1});win(b,-1,2.6,w/2+.03,.8,.8,{shut:1})});
  // Steg, Säcke, Mühlstein am Haus
  h.pflaster(B,-2.35,2.7,fz+.1,fz+2,4);stein(B,h,2.05,.5,fz+.42,.5,.17,PI/2-.2);
  lantern(B,1.4,2.05,fz+.12);if(L>2){efeu(B,w/2-.3,.3,2.6,fz+.14,2);if(!W)flowers(B,.95,1.5,fz+.3,fz+.6,4,3);
   // Anbau rechts: Ölpresse unter Schleppdach
   B.box(1.9,.2,3,C.sn,w/2+.95,0,-.5,0,.88,.04);for(const z of[-1.9,.9])B.box(.16,2.1,.16,C.wd2,w/2+1.75,.2,z,0,1.05,.03);B.boxC(2.35,.12,3.5,C.rf,w/2+.95,2.62,-.5,0,0,-.27,[.86,.8,.78],.03);for(let i=0;i<5;i++)B.boxC(.46,.09,3.5,C.rf,w/2+.05+i*.45,2.93-i*.125,-.5,0,0,-.3,DACHROT.map(v=>v*(i%2?1:.93)),.03);
   const px=w/2+.95,pz=.1;for(const s of[-1,1])B.box(.17,1.5,.2,C.wd,px+s*.5,.2,pz,0,HOLZ,.03);B.boxC(1.35,.2,.24,C.wd,px,1.72,pz,0,0,0,HELL,.03);B.cylC(.075,.075,.85,C.sn,px,1.35,pz,0,0,0,10,[1.1,1.1,1.15]);B.cyl(.3,.27,.42,C.wd,px,.42,pz,16,HOLZ);B.box(1.2,.22,.6,C.wd2,px,.2,pz,0,1,.03);B.cylC(.025,.025,1.1,C.wd,px,1.92,pz,0,.5,PI/2,8,HELL);B.cyl(.09,.11,.26,C.st,px+.45,.42,pz+.5,12,[1.05,.72,.2]);B.cyl(.09,.11,.26,C.st,px+.7,.2,pz+.75,12,[1.05,.72,.2])}}
  luke(B,L);wehr(B,L,W);{const q=RAD[L];B.boxC(.12,1.6,.28,C.wd2,q[3]-q[1]/2-.32,q[2]-.7,-.1,0,0,0,1,.03);B.boxC(.3,.12,.36,C.dk,q[3]-q[1]/2-.32,q[2]+.14,-.1,0,0,0,1.1,.02)}
  X.fx.lamps.push({x:1.4,y:2,z:fz+.3});X.fx.pools.push({x:.8,z:fz+1.3,r:3,k:.8});xR(X,2.05,fz+.42,1,.4);if(L>2)xR(X,3.45,-.5,2.2,3.4);
  if(W)for(let i=0;i<12;i++){const s=i%2?1:-1,l=.14+.1*((i*7)%5)/4;B.cone(.03,-l,C.wh,s*(w/2+.42),(L===1?2.12:3.0),-fz+.2+i*.38,6,[.82,.94,1.12])}}

 /* ---------- BEWEGLICHE TEILE: Rad, Brett im Wehr, Wasser, Seil, Säcke ---------- */
 let KF=null,MF=null,req=false,uhr=0,tt=0;const kit=()=>KF||(KF=typeof TUN==='undefined'?{}:TUN._k()),AW={dr:0,v:0,b:0,h:0,F:null,t:0,o:null,st:null,tr:0};
 const TEILE=['wRad1','wRad2','wRad3','wBrett1','wBrett2','wBrett3','wHebel','wSeil','wHaken','wKorn','wNuss','wMehl','wSchrot','wOel'];
 function requisiten(){if(req)return;req=true;const RB=kit().RB,LV=(L,b,p,t)=>b.g(new THREE.LatheGeometry(L.map(q=>new THREE.Vector2(q[0],q[1])),18),p,0,0,0,0,0,0,1,1,1,t);
  for(const L of[1,2,3]){RB['wRad'+L]=b=>rad(b,RAD[L][0],RAD[L][1]);RB['wBrett'+L]=b=>{const q=RAD[L][1]+.34;for(let i=0;i<4;i++)b.boxC(q,.215,.07,C.wd,0,.11+i*.22,.01*(i%2),0,0,0,HOLZ.map(v=>v*(.9+.06*(i%3))),.012);for(const s of[-1,1])b.boxC(.08,.9,.05,C.wd2,s*(q/2-.12),.45,.06,0,0,0,1,.01);b.boxC(.06,1.15,.06,C.dk,0,1.25,0,0,0,0,1.2,.01)}}
  RB.wHebel=b=>{b.cyl(.035,.045,1.12,C.wd2,0,0,0,12,[1.25,1,.76]);b.cyl(.05,.05,.24,C.wd,0,.98,0,14,[1.15,.62,.4]);b.cylC(.035,.035,.26,C.dk,0,.03,0,0,0,PI/2,10,1.3)};
  RB.wSeil=b=>{b.cylC(.017,.017,1,C.st,0,.5,0,0,0,0,7,[1.05,.86,.58])};RB.wHaken=b=>{b.g(new THREE.TorusGeometry(.06,.016,6,16,PI*1.5),C.dk,0,-.09,0,0,0,PI*.75,1,1,1,1.4);b.cylC(.02,.02,.07,C.dk,0,0,0,0,0,0,8,1.4)};
  const S_=(t,bd)=>b=>{LV([[0,0],[.17,.005],[.225,.05],[.24,.16],[.225,.3],[.17,.42],[.075,.49],[.062,.52],[.1,.585],[.085,.6],[0,.565]],b,C.wh,t);b.g(new THREE.TorusGeometry(.072,.022,6,16),C.wh,0,.508,0,PI/2,0,0,1,1,1,bd)};
  const halm=(b,t)=>{b.cylC(.007,.007,.2,C.st,0,.2,.236,-.06,0,0,5,t);for(let i=0;i<4;i++)for(const s of[-1,1])b.orb(.024,C.st,s*.026,.2+i*.045,.232-.004*i,.7,1.3,.5,t,7);b.orb(.024,C.st,0,.39,.2,.7,1.4,.5,t,7)};
  RB.wKorn=b=>{S_([.95,.72,.46],[.72,.3,.2])(b);halm(b,[1.2,.9,.35])};RB.wNuss=b=>{S_([.95,.72,.46],[.35,.55,.3])(b);for(let i=0;i<3;i++)b.orb(.045,C.wd2,-.06+i*.06,.22+.05*(i%2),.225,1,1.1,.5,[1.3,.85,.5],9)};
  RB.wMehl=b=>{S_([1.05,1,.9],[.3,.55,.85])(b);halm(b,[1.15,.82,.3])};RB.wSchrot=b=>{S_([.98,.8,.56],[.75,.32,.2])(b);for(let i=0;i<9;i++)b.orb(.017,C.wd2,Math.cos(i*2.4)*.02*Math.sqrt(i)*1.4,.23+Math.sin(i*2.4)*.03*Math.sqrt(i),.232,1,1,.5,[1.05,.7,.42],6)};
  // Steinkrug, grau mit blauem Muster, wie im Münsterland üblich
  RB.wOel=b=>{LV([[0,0],[.13,0],[.15,.03],[.165,.16],[.15,.28],[.09,.37],[.055,.42],[.055,.47],[.07,.49],[0,.49]],b,C.sn,[1.08,1.1,1.14]);b.g(new THREE.TorusGeometry(.065,.016,7,18,PI*1.1),C.sn,.09,.36,0,0,0,-PI*.6,1,1,1,[1.05,1.07,1.12]);b.cylC(.045,.04,.07,C.wd,0,.515,0,0,0,0,12,[1.1,.8,.5]);for(const y of[.075,.27])b.g(new THREE.TorusGeometry(y<.2?.158:.15,.008,5,26),C.wh,0,y,0,PI/2,0,0,1,1,1,[.24,.38,.72]);for(let i=0;i<5;i++){const a=i/5*TAU;b.orb(.022,C.wh,Math.sin(a)*.035,.175+Math.cos(a)*.035,.158,1,1,.5,[.24,.38,.72],7)}b.orb(.016,C.wh,0,.175,.166,1,1,.5,[.95,.8,.4],7)}}
 // Wasser: laufende Streifen unter dem Rad und ein kleiner Schwall hinter dem Brett
 let WA=null;function wasser(){if(WA)return WA;const k=document.createElement('canvas');k.width=64;k.height=128;const g=k.getContext('2d');g.fillStyle='rgba(120,196,220,.5)';g.fillRect(0,0,64,128);for(let i=0;i<70;i++){const x=(i*37)%64,y=(i*53)%128,l=14+(i*13)%34;g.fillStyle=i%3?'rgba(255,255,255,.75)':'rgba(214,240,248,.8)';for(const q of[0,-128]){g.beginPath();g.ellipse(x,y+q,1.2+(i%4)*.55,l/2,0,0,TAU);g.fill()}}
  const t=new THREE.CanvasTexture(k);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;t.repeat.set(1,1.6);const N=14,pos=[],uv=[],ix=[];for(let i=0;i<=N;i++){const u=i/N,z=mix(WZ+.05,3.1,u),y=mix(.16,-.075,sst(0,.32,u))+.02*Math.sin(u*9),b=mix(.46,.78,u);for(const s of[-1,1]){pos.push(s*b,y,z);uv.push(s>0?1:0,1-u)}if(i<N){const a=i*2;ix.push(a,a+2,a+1,a+1,a+2,a+3)}}
  const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));G.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));G.setIndex(ix);G.computeVertexNormals();const m=new THREE.Mesh(G,new THREE.MeshLambertMaterial({map:t,transparent:true,depthWrite:false,opacity:0}));m.position.set(OX+RAD[1][3],0,OZ);m.renderOrder=3;m.raycast=()=>{};m.name='muehlenwasser';WORLD.scene.add(m);return WA={m,t}}
 const aus=()=>{const K=kit();for(const n of TEILE)K.weg_(n,0,12);if(WA)WA.m.visible=false};
 function welt(dt){const K=kit();if(!K.K||!K.RB)return;AW.tr-=dt;if(AW.tr<=0){AW.tr=.3;const o=obj();AW.o=o&&o.state==='ok'?o:null;AW.view=AW.o?GAME.view(ID)||{}:null}const v=AW.view,o=AW.o;if(!o||WORLD.area!=='hof'||v.upgrading){if(AW.da){AW.da=0;aus()}AW.v=0;return}requisiten();AW.da=1;
  const L=v.stars||1,ar=MF&&MF.phase==='arbeit'?MF:null,busy=v.busy,St=(n,i,x,y,z,ry=0,rx=0,rz=0,s=1)=>{const m=K.stell(n,i,OX+x,y,OZ+z,ry,rx,rz,s);m.castShadow=true;return m},[r,b,y,x]=RAD[L],auf=ar&&ar.k==='mahlen'?ar.heb||0:busy?1:0;
  for(const q of[1,2,3])if(q!==L){K.weg_('wRad'+q,0,1);K.weg_('wBrett'+q,0,1)}
  AW.b+=(auf-AW.b)*(1-Math.exp(-dt*3.2));AW.v+=((AW.b>.4?1:0)-AW.v)*(1-Math.exp(-dt*(AW.b>.4?.8:.5)));AW.dr+=dt*(.05+AW.v*1.5)*(1.4/r);St('wRad'+L,0,x,y,-.1,0,-AW.dr);St('wBrett'+L,0,x,mix(-.32,.32,AW.b)+.004*Math.sin(uhr*17)*AW.v,WZ);
  AW.h+=(auf-AW.h)*(1-Math.exp(-dt*(ar?30:5)));St('wHebel',0,HB[0],.42,HB[1],0,mix(-.5,.55,AW.h));
  const w=wasser();w.m.visible=AW.b>.03;w.m.position.x=OX+x;w.m.scale.x=b/.78;w.m.material.opacity=.92*AW.b;w.t.offset.y=(w.t.offset.y+dt*(.5+1.3*AW.b))%1;
  if(AW.b>.35){K.K.wach(90);if(Math.random()<dt*16*AW.b){const s=rr(-.5,.5)*b,F=K.farbe(Math.random()<.5?0xffffff:0xbfe6f2);K.I.kruemel(OX+x+s,rr(-.05,.1),OZ+rr(.7,1.5),rr(-.3,.3),rr(.5,1.3),rr(.3,.9),rr(.025,.055),F,.55,0)}
   if(Math.random()<dt*7*AW.v){const a=rr(-.9,.9);K.I.kruemel(OX+x+rr(-.5,.5)*b,y+Math.cos(a)*r*.96,OZ-.1+Math.sin(a)*r*.96,0,.1,0,rr(.02,.035),K.farbe(0xd4f1f8),.7,0)}
   if(Math.random()<dt*2.2*AW.v)K.I.kruemel(OX+x+rr(-.4,.4),.02,OZ+rr(.9,1.5),rr(-.1,.1),rr(.12,.3),.3,rr(.1,.18),K.farbe(0xf4fbff),1.1,1);if(busy&&Math.random()<dt*1.8)K.I.kruemel(OX+HX+rr(-.2,.2),HK[L]+.4,OZ+FZ+.15,rr(-.1,.1),rr(.1,.25),rr(.2,.4),rr(.06,.12),K.farbe(0xfaf0d8),1.5,1);
   if((AW.t-=dt)<=0){AW.t=1.9;const A=K.I.AV.H&&K.I.AV.H.m;if(A){const e=Math.hypot(A.x-OX,A.z-OZ);if(e<13)laut('knirsch',.16*(1-e/13))}}}
  // Seil und Haken, wenn gerade niemand zieht: Das lose Ende hängt über dem Balken
  if(!(ar&&ar.k==='mahlen')){K.weg_('wKorn',0,1);K.weg_('wNuss',0,1);const u=BK[L]-1.05+.02*Math.sin(uhr*.9);seil(St,0,HX,LZ,u,BK[L]-.1,.03*Math.sin(uhr*1.1));St('wHaken',0,HX,u-.02,LZ,0,.05*Math.sin(uhr*1.1));seil(St,1,HX-.27,LZ+.06,.75,BK[L]-.1,.02*Math.sin(uhr*.8+1))}
  // fertige Säcke vor der Tür
  const n=Math.min(6,v.out||0),zu=busy?Math.min(n,Math.floor(v.progress*(n+.2))):v.ready?n:0,W=v.recipe==='nussoel'?'wOel':v.recipe==='schrot'?'wSchrot':'wMehl';for(const q of['wMehl','wSchrot','wOel'])for(let i=0;i<6;i++){if(ar&&ar.k==='saecke')break;if(q===W&&i<zu){if(!(AW.zu>i)&&busy)laut('plop',.4);St(q,i,OUT[i][0],.01,OUT[i][1],.3*Math.sin(i*2.1),0,0,1)}else K.weg_(q,i,i+1)}AW.zu=zu}
 const seil=(St,i,x,z,y0,y1,rz=0)=>{const m=St('wSeil',i,x,y0,z,0,0,rz);m.scale.set(1,Math.max(.02,y1-y0),1);return m};

 /* ---------- AUFTRITT DER SPIELFIGUR: Sack hochziehen, Hebel umlegen; Säcke abholen ---------- */
 const back=(o,j)=>{const K=kit();if(!K.K||!K.I.AV.H||o.area!==WORLD.area)return null;requisiten();const k=j.kind==='wsaecke'?'saecke':'mahlen',q=k==='mahlen'?PL:ABH,p=P_(q[0],q[1]),v=GAME.view(ID)||{};MF={o,j,k,phase:'hin',t:0,x:p[0],z:p[1],L:v.stars||1,n:Math.min(6,v.out||0),W:j.rec==='nussoel'?'wOel':j.rec==='schrot'?'wSchrot':'wMehl',korn:(SORTEN_[j.rec]||{}).korn||'wKorn',heb:0};return p},hatJ=j=>!!(MF&&MF.j===j);
 function rein(j){const M=MF,m=kit().I.AV.H.m;if(!M||M.j!==j)return true;if(Math.hypot(m.x-M.x,m.z-M.z)>.8){MF=null;return true}M.sek=j.sec=M.k==='mahlen'?6.4:1.6+.34*M.n;j.anim='tun';M.phase='arbeit';return true}
 const dreh=()=>MF&&MF.phase==='arbeit'?{yaw:PI+(MF.k==='mahlen'?.35*berg(5.3,5.7,6.1,6.4,MF.t):0)}:null;
 function ende(){const M=MF;MF=null;if(M&&M.k==='mahlen'&&M.heb>.5){AW.h=1}kit().weg_('wKorn',0,1);kit().weg_('wNuss',0,1);AW.tr=0;kit().K.wach(200)}
 const Z0=.45,ZJ=.78,ZN=4,ZE=Z0+ZJ*ZN,zug=t=>{const u=cl((t-Z0)/ZJ,0,ZN),i=Math.min(ZN-1,Math.floor(u));return[i,u-i]};
 function pose(H,t,w,ov){const M=MF;if(!M||M.phase!=='arbeit')return false;const P=CHARS._tun.POSE;if(M.k==='mahlen'){const[i,u]=zug(t),a=berg(.1,.4,ZE-.1,ZE+.3,t),s=t>Z0&&t<ZE?Math.sin(cl(u/.8,0,1)*PI):0,l=berg(ZE+.3,ZE+.65,5.3,5.6,t),g=sst(4.35,4.95,t);ov[P.TP]+=(-.1+.26*s)*a*w;ov[P.HY]-=.07*s*a*w;ov[P.NP]-=(.34-.12*s)*a*w;ov[P.TY]+=(i%2?.1:-.1)*s*a*w;ov[P.TP]+=(.12+.2*g)*l*w;ov[P.TY]+=(.18+.12*g)*l*w;ov[P.NP]+=.1*l*w;ov[P.LLP]+=.2*l*w;ov[P.LRP]-=.2*l*w;const z=berg(5.35,5.7,6.05,6.35,t);ov[P.NY]+=.75*z*w;ov[P.TY]+=.25*z*w}
  else{const a=berg(0,.35,M.sek-.45,M.sek-.05,t);ov[P.TP]+=.4*a*w;ov[P.HY]-=.05*a*w;ov[P.NP]-=.05*a*w}return true}
 function nach(H){const M=MF;if(!M)return false;H.grp.updateMatrixWorld(true);const K=kit();if(M.phase!=='arbeit'||K.I.AV.anim!=='tun')return true;const t=M.t=Math.min(H.actT,M.sek),L=M.L,St=(n,i,x,y,z,ry=0,rx=0,rz=0,s=1)=>{const m=K.stell(n,i,OX+x,y,OZ+z,ry,rx,rz,s);m.castShadow=true;return m},Gr=(sd,x,y,z,w)=>{const p=P_(x,z);K.greif(H,sd,p[0],y,p[1],w)};
  if(M.k==='mahlen'){const[i,u]=zug(t),he=cl((i+sst(.08,.8,u))/ZN,0,1),top=HK[L]+.06,rs=sst(ZE+.02,ZE+.42,t),y=mix(.02,top,t<Z0?0:he)+.06*Math.sin(rs*PI),z=mix(LZ,FZ-.35,rs),sw=.05*Math.sin(t*4.4)*(1-rs)*he,gr=.98*sst(0,.3,t)*(1-sst(ZE+.38,ZE+.5,t));
   if(gr>.02)St(M.korn,0,HX+sw,y,z,.4*Math.sin(t*1.3),0,sw*.6,gr);else K.weg_(M.korn,0,1);const u0=rs<1?y+.56:mix(top+.4,BK[L]-1.05,sst(ZE+.4,ZE+1,t));seil(St,0,HX+sw*.5,mix(z,LZ,.6),u0,BK[L]-.1,-sw*.3);St('wHaken',0,HX+sw*.8,u0-.02,z>FZ?z:LZ);
   // Hand über Hand: eine zieht nach unten, die andere greift oben nach
   const sx=HX-.27,sz=LZ+.06;seil(St,1,sx,sz,.12,BK[L]-.1);const a=sst(.08,.38,t)*(1-sst(ZE+.12,ZE+.35,t)),un=1.0,ob=1.78,zi=mix(ob,un,sst(.08,.8,u)),na=mix(un,ob,sst(.1,.75,u))+.0,dz=.09*Math.sin(cl(u/.75,0,1)*PI);if(a>.01&&t<5){Gr(i%2?-1:1,sx+.02,t<Z0?ob:zi,sz+.03,a);Gr(i%2?1:-1,sx-.02,t<Z0?un+.2:na,sz+.03+dz,a)}
   if(t>Z0&&t<ZE&&M.kl!==i&&u>.15){M.kl=i;laut('knirsch',.5)}if(rs>.8&&!M.pl){M.pl=1;laut('plop',.8);const p=P_(HX,FZ+.2);K.wolke(p[0],HK[L]+.35,p[1],6,K.farbe(0xf4e6c4),.07,.5,1,.9)}
   // Hebel: beide Hände, einmal kräftig ziehen
   const l=berg(ZE+.35,ZE+.7,5.35,5.6,t);M.heb=sst(4.4,4.95,t);const w=mix(-.5,.55,M.heb),hx=HB[0],hy=.42+Math.cos(w)*1.02,hz=HB[1]+Math.sin(w)*1.02;if(l>.01){Gr(-1,hx-.04,hy,hz+.03,l);Gr(1,hx+.05,hy-.1,hz+.02,l*(1-.0))}if(M.heb>.5&&!M.hk){M.hk=1;laut('klopf',.9)}if(M.heb>.8&&!M.pk){M.pk=1;laut('platsch',.7);const x=RAD[L][3];for(let q=0;q<26;q++)K.I.kruemel(OX+x+rr(-.45,.45),.05,OZ+WZ+rr(.1,.6),rr(-.7,.7),rr(1,2.4),rr(.4,1.6),rr(.03,.06),K.farbe(q%2?0xffffff:0xbfe6f2),.8,0)}}
  else{const je=.34,t0=.4;for(let i=0;i<M.n;i++){const q=OUT[i],v=cl((t-t0-i*je)/.42,0,1);if(v>=1){K.weg_(M.W,i,i+1);if(!(M.wg>i)){M.wg=i+1;laut('plop');const p=P_(q[0],q[1]);K.wolke(p[0],1.1,p[1],5,K.F.gold,.05,.7,1,.7)}continue}St(M.W,i,q[0],.01+1.1*v*v+.22*Math.sin(v*PI),q[1],.3*Math.sin(i*2.1)+v*2,0,0,1-.75*sst(.55,1,v))}
   const i=cl(Math.floor((t-t0)/je),0,M.n-1),u=cl((t-t0-i*je)/je,0,1),q=OUT[i],a=berg(.05,.35,M.sek-.5,M.sek-.15,t),x=mix(ABH[0],q[0],.6);Gr(1,x+.17,.5+.45*u,Math.max(q[1]+.1,ABH[1]-.62),a);Gr(-1,x-.17,.5+.45*u,Math.max(q[1]+.1,ABH[1]-.62),a)}
  return true}
 function tu(){const K=kit();if(!K.K||!K.I.AV.H||!MF)return;const q=GAME.queue,da=q&&q.includes(MF.j)&&!MF.j.cancel;if(!da||MF.phase==='arbeit'&&K.I.AV.anim!=='tun'&&(MF.t>.3||MF.j.booked)||K.I.wohnt()||WORLD.area!=='hof')ende();else K.K.wach(80)}
 function update(dt){if(!an())return;uhr+=dt;tt-=dt;if(tt<=0){tt=.5;takt()}tu();welt(Math.min(dt,.1))}
 const test={hebel(){hebelText();return'Heinz kommt mit dem Hebel'},korn(){c.give({weizen:60,haselnuss:30});return'Weizen und Haselnüsse sind da'},fertig(){const s=GAME.S.obj[ID];if(!s||!s.rec)return'In der Mühle ist gerade nichts';s.end=1;c.neu();return'Fertig gemahlen'}};
 // Feste Umgebung: Hier wächst nichts Großes
 function bau(k){if(!AN)return;k.blockR(k.A.hof,OX,OZ,5,4.4);k.A.hof.extraPaths.push({pts:[[OX-1,OZ+FZ+1.5],[OX+2.6,OZ+FZ+1.7]],w:1.8,amt:.6})}
 return{start:an_,daten,spiel,an,laeuft,actions,check,einsatz,book,card,marker,ansicht,quelle,rezepte,haus,bau,HOCH,back,hat:hatJ,rein,dreh,pose,nach,update,takt,test,SORTEN:SORTEN_,_dbg:{AW,get MF(){return MF}}}})();
