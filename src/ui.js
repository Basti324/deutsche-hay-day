/* ===== UI: Oberfläche (Rolle Oberfläche) =====
   Abschnitte: HILFEN · SYMBOLE & PORTRÄTS · LADEBILDSCHIRM · HUD · HINWEISE ÜBER OBJEKTEN · SCHWEBENDE ZAHLEN · OBJEKTKARTE ·
   FENSTER (Auftragsbrett, Verkaufsstand, Lager, Nachbarn, Karte, Tagesaufgaben, Menü, Geschenk-Auswahl, Shop) · BAUEN (Bearbeiten-Modus, Platzieren) ·
   GESPRÄCH · ANGELN · LEVEL-UP & GESCHENK · MELDUNGEN · WOLKEN · SCHLEIFE
   Liest Daten nur über die Schnittstellen von GAME, WORLD, CHARS, CORE, DATA, LAYOUT. In update() werden keine DOM-Knoten erzeugt. */
const UI=(()=>{
 const U={ready:false,qMax:6,dbg:false,t250:0,t500:0,t1000:0,toastN:0,tipsOn:true,tipPause:0,tipMini:false,tipT:0};
 const $=id=>document.getElementById(id);
 const body=()=>document.body;

 /* ---------- HILFEN ---------- */
 const has=(o,f)=>!!o&&typeof o[f]==='function';
 function call(o,f,...a){if(!has(o,f))return undefined;try{return o[f](...a)}catch(e){console.error('UI →',f,e);return undefined}}
 // Bauten, die es bisher nur im Testhof gibt: Brunnen, kaputtes Beet
 const TB={brunnen:['Brunnen','i-brunnen'],beet:['Altes Beet','feld']},TBF={brunnen:'brunnen',beet:'beet'};
 const G=(f,...a)=>GAME.admin&&TB[a[0]]?(f==='card'?tbCard(a[0]):f==='view'?{state:'ok'}:null):call(GAME,f,...a);
 const W=(f,...a)=>call(WORLD,f,...a);
 const pick=(...a)=>{for(const v of a)if(v!==undefined&&v!==null&&v!==''&&!(typeof v==='number'&&isNaN(v)))return v;return undefined};
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const fmtN=n=>{n=Math.round(+n||0);return Math.abs(n)>=10000?n.toLocaleString('de-DE'):String(n)};
 const clamp=(v,a,b)=>v<a?a:v>b?b:v;
 const now=()=>performance.now();
 const fmtR=s=>CORE.rest(s);
 const fmtT=s=>call(CORE,'fmt',s)||(Math.ceil(s/60)+' min');
 const store={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
 const isNpc=id=>typeof id==='string'&&id.startsWith('npc:');
 // Ergebnis einer GAME-Aktion: Meldung nur zeigen, wenn GAME nicht selbst schon eine geschickt hat
 function act(fn){const n=U.toastN;const r=fn();if(r&&r.ok===false&&U.toastN===n&&r.msg)toast(r.msg);return r||{}}
 // {k:n} | [{item,need}] | [[k,n]] → [[k,n]]
 function toList(x){if(!x)return[];
  if(Array.isArray(x))return x.map(e=>Array.isArray(e)?[e[0],+e[1]||1]:typeof e==='string'?[e,1]:[pick(e.item,e.k,e.key,e.id),+pick(e.need,e.n,e.qty,e.count,1)]).filter(e=>e[0]);
  return Object.keys(x).filter(k=>+x[k]>0).map(k=>[k,+x[k]])}
 const invMap=()=>G('inv')||(GAME.S&&GAME.S.inv)||{};
 const itemKeys=()=>{const L=(DATA.order&&DATA.order.slice())||Object.keys(DATA.items||{}),W=DATA.weg,I=W&&GAME.S&&GAME.S.inv;if(I)for(const k in W)if(I[k]>0&&!L.includes(k))L.push(k);return L};   // DATA.weg: gibt es nicht mehr, liegt aber vielleicht noch in der Scheune
 function itemName(k,n){const it=DATA.items&&DATA.items[k];if(it){if(n===1&&it.one)return it.one;return it.name||k}
  const S={taler:'Taler',energie:'Energie',xp:'Erfahrung',herz:'Herz'};return S[k]||(k?k[0].toUpperCase()+k.slice(1):'')}
 const NPCN=id=>{const n=(G('npcs')||[]).find(x=>x.id===id)||(DATA.npcs||[]).find(x=>x.id===id);return n};
 function hud(){const h=G('hud');if(h)return{en:+h.energy||0,enMax:+h.energyMax||70,coins:+h.coins||0,lv:+h.lv||1,xp:+h.xp||0,need:+h.xpNeed||1,used:+pick(h.used,0),max:+pick(h.max,100)};
  const s=GAME.S||{},c=G('cap')||{used:0,max:100};return{en:+pick(s.energy,0),enMax:70,coins:+pick(s.coins,0),lv:+pick(s.lv,1),xp:+pick(s.xp,0),need:+pick(G('xpNeed',s.lv),10),used:c.used,max:c.max}}
 // Objekte: Runde 4 liefert GAME.objects() (feste + platzierte, stabile JS-Objekte); sonst LAYOUT.objects
 const OB={map:null};
 function objList(){if(has(GAME,'objects')){const l=G('objects');if(Array.isArray(l))return l}return LAYOUT.objects}
 function objMap(){if(!OB.map){OB.map={};for(const o of objList())if(o&&o.id)OB.map[o.id]=o}return OB.map}
 const OBJ=id=>objMap()[id]||LAYOUT.byId[id]||(TB[id]?{id,type:id,area:'hof',state:'ok',...WORLD.bauOrt(id)}:null);
 function objState(id){const v=G('view',id);return(v&&v.state)||(OBJ(id)||{}).state||'ok'}
 const titleOf=id=>G('title',id)||(OBJ(id)||{}).name||id;
 function avatarArea(){const p=call(typeof CHARS!=='undefined'?CHARS:null,'avatarPos');return(p&&p.area)||WORLD.area||'hof'}

 /* ---------- SYMBOLE & PORTRÄTS ---------- */
 const SYM=new Set();
 let symScan=false;
 const symOk=id=>{if(!symScan){symScan=true;document.querySelectorAll('#ui-sprite symbol').forEach(s=>SYM.add(s.id))}return SYM.has(id)||/^.-(versuch|hausrezept)$/.test(id)&&!!$(id)};
 const ALIAS={eier:'ei',moehren:'moehre',karotte:'moehre',kartoffeln:'kartoffel',aepfel:'apfel',pilz:'pilze',beeren:'brombeeren',brombeere:'brombeeren',forelle:'fisch',
  kohl:'gruenkohl',nuss:'haselnuss',haselnuesse:'haselnuss',kuchen:'apfelkuchen',xp:'stern',sterne:'stern',coins:'taler',muenzen:'taler',geld:'taler',energy:'energie',
  hearts:'herz',herzen:'herz',trust:'herz',vertrauen:'herz'};
 const TYPE={mond:'mond',saat:'saat',feld:'weizen',huehner:'ei',kuehe:'milch',hasel:'haselnuss',zwetschge:'zwetschgen',johannis:'johannisbeeren',stachel:'stachelbeeren',hagebutte:'hagebutten',beeren:'brombeeren',backhaus:'ofen',reisen:'weg',wegweiser:'weg',brett:'auftrag',auftraege:'auftrag',
  orders:'auftrag',stall:'stand',verkaufen:'stand',npc:'nachbarn',nachbar:'herz',ernten:'hand',ernte:'weizen',lock:'schloss',zeit:'uhr',schlaf:'zzz',sprechen:'reden',
  schenken:'geschenk',tiere:'ei',sammeln:'pilze',wald:'pilze',backen:'ofen',angeln:'angel',melken:'milch',ausbau:'stern',level:'stern',speicher:'lager',kotten:'haus',
  futtermuehle:'mehl',ruine:'hammer',bau:'hammer',reparieren:'hammer',bauen:'hammer',scheune:'lager',move:'verschieben',schweine:'speck',kirsche:'kirschen',steg:'angel',baeckerei:'brot',kneipe:'krug',schule:'buch',schuetzenplatz:'fest',haus_alfons:'haus'};
 const PFA={anne:'aenne','änne':'aenne',spieler:'du',player:'du',ich:'du',avatar:'du',buergermeister:'alfons','bürgermeister':'alfons'};
 const pfId=id=>{id=String(id||'').toLowerCase().replace(/^npc:/,'');id=PFA[id]||id;return PF[id]?id:'gast'};
 function symFor(k){if(!k)return'i-kiste';k=String(k);if(isNpc(k))return'pf-'+pfId(k);if(/^(i|s|sf|w)-/.test(k)&&symOk(k))return k;
  const a=ALIAS[k]||k;if(symOk('i-'+a))return'i-'+a;if(symOk('w-'+a))return'w-'+a;
  const t=TYPE[a];if(t&&symOk('i-'+t))return'i-'+t;if(PF[a])return'pf-'+a;return'i-kiste'}
 const ic=(id,c='')=>`<svg class="ic ${c}" aria-hidden="true"><use href="#${id}"/></svg>`;
 function ptImg(id,c=''){if(typeof CHARS!=='undefined'){const u=call(CHARS,'portrait',String(id).replace(/^npc:/,''),160);if(typeof u==='string'&&u.startsWith('data:'))return`<img class="pt ${c}" src="${u}" alt="">`}return pt(id,c)}
 const pt=(id,c='')=>`<svg class="pt ${c}" viewBox="12 10 176 176" aria-hidden="true"><use href="#pf-${pfId(id)}" width="200" height="230"/></svg>`;
 function icon(k,c=''){const s=symFor(k);return s.startsWith('pf-')?pt(s.slice(3),'ic '+c):ic(s,c)}
 const itemIc=(k,c)=>icon(k,c);
 // Porträts im Figurenstil (Figurenbuch): großer runder Kopf, Punktaugen mit Glanz, rosa Wangen, kein Mund, Nase nur angedeutet
 const O='#4b2a1c',TORSO='M24 232C24 196 52 168 100 168s76 28 76 64z';
 const grad=(id,sk,sd)=>`<defs><radialGradient id="hg-${id}" cx="44%" cy="36%" r="70%"><stop offset="55%" stop-color="${sk}"/><stop offset="100%" stop-color="${sd}"/></radialGradient></defs>`;
 const head=(id,sk,sd,ears=true)=>(ears?`<circle cx="37" cy="106" r="12" fill="${sk}" stroke="${O}" stroke-width="3"/><circle cx="163" cy="106" r="12" fill="${sk}" stroke="${O}" stroke-width="3"/><path d="M33 107q4-5 8 0M167 107q-4-5-8 0" stroke="${sd}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`:'')+
  `<circle cx="100" cy="98" r="64" fill="url(#hg-${id})" stroke="${O}" stroke-width="3"/>`;
 const brows=(c,w=5,y=84,o=false)=>(o?`<path d="M64 ${y+1}q13-9 26 0M110 ${y+1}q13-9 26 0" stroke="#b5ada0" stroke-width="${w+3}" fill="none" stroke-linecap="round"/>`:'')+
  `<path d="M64 ${y+1}q13-9 26 0M110 ${y+1}q13-9 26 0" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`;
 const face=(sd,o={},ey=104)=>`<circle cx="78" cy="${ey}" r="7.2" fill="#2a1a14"/><circle cx="122" cy="${ey}" r="7.2" fill="#2a1a14"/><circle cx="80.6" cy="${ey-2.6}" r="2.5" fill="#fff"/><circle cx="124.6" cy="${ey-2.6}" r="2.5" fill="#fff"/>`+
  (o.lash?`<path d="M71 102.5q-3.6-.2-6.4-2.4M129 102.5q3.6-.2 6.4-2.4" stroke="#2a1a14" stroke-width="2.4" fill="none" stroke-linecap="round"/>`:'')+
  `<ellipse cx="60" cy="${ey+19}" rx="12" ry="7.5" fill="#f2868a" opacity=".5"/><ellipse cx="140" cy="${ey+19}" rx="12" ry="7.5" fill="#f2868a" opacity=".5"/>`+
  (o.freck?`<g fill="#b8704e" opacity=".55"><circle cx="54" cy="121" r="1.7"/><circle cx="60" cy="126" r="1.7"/><circle cx="65" cy="120" r="1.7"/><circle cx="135" cy="120" r="1.7"/><circle cx="140" cy="126" r="1.7"/><circle cx="146" cy="121" r="1.7"/></g>`:'')+
  `<circle cx="100" cy="${ey+12}" r="5.4" fill="${o.nose||sd}"/><circle cx="98.4" cy="${ey+10.4}" r="1.7" fill="#fff" opacity=".55"/>`+
  (o.brow?brows(o.brow,o.bw||5,o.by||84):'');
 const PF={
  du(){const sk='#f2c49e',sd='#d99c78';return grad('du',sk,sd)+
   `<path d="${TORSO}" fill="#3d5a3a" stroke="${O}" stroke-width="3"/><path d="M100 190v42" stroke="#2b402a" stroke-width="3"/><path d="M44 214h30M126 214h30" stroke="#2b402a" stroke-width="3" stroke-linecap="round"/>`+
   `<path d="M64 172c12 13 60 13 72 0l8 12c-18 17-70 17-88 0z" fill="#7a5230" stroke="${O}" stroke-width="3" stroke-linejoin="round"/>`+head('du',sk,sd)+face(sd,{brow:'#6b4126',freck:true})+
   `<path d="M37 96C33 52 62 32 100 32s68 22 63 64c-3-11-9-20-17-25-16 5-36 2-50-7-8 10-28 15-46 15-6 5-10 11-13 17z" fill="#6b4126" stroke="${O}" stroke-width="3" stroke-linejoin="round"/>`+
   `<path d="M96 34c3-12 15-17 24-13-8 2-13 7-15 14z" fill="#6b4126" stroke="${O}" stroke-width="3" stroke-linejoin="round"/><path d="M68 48c10-6 24-8 36-6" stroke="#8a5a36" stroke-width="4" fill="none" stroke-linecap="round"/>`},
  heinz(){const sk='#efbd98',sd='#d39472';return grad('heinz',sk,sd)+
   `<path d="${TORSO}" fill="url(#pt-karo)" stroke="${O}" stroke-width="3"/>`+
   `<path d="M24 232c0-30 18-54 46-62l22 62z" fill="#4a6b3a" stroke="${O}" stroke-width="3" stroke-linejoin="round"/><path d="M176 232c0-30-18-54-46-62l-22 62z" fill="#4a6b3a" stroke="${O}" stroke-width="3" stroke-linejoin="round"/>`+
   `<g fill="#e8d9a8" stroke="${O}" stroke-width="1.6"><circle cx="82" cy="204" r="3.2"/><circle cx="86" cy="220" r="3.2"/></g>`+
   `<path d="M80 168l20 18 20-18-6-5-14 11-14-11z" fill="#b23a32" stroke="${O}" stroke-width="2.6" stroke-linejoin="round"/>`+head('heinz',sk,sd)+
   `<path d="M38 102c-3-12 2-24 10-30l8 30c-6 0-12 1-18 0zM162 102c3-12-2-24-10-30l-8 30c6 0 12 1 18 0z" fill="#dcd8d0" stroke="${O}" stroke-width="2.4" stroke-linejoin="round"/>`+face(sd,{nose:'#e2a07e'})+
   `<path d="M100 121c-6-8-23-9-31 1 8 8 23 7 31-.5 8 7.5 23 8.5 31 .5-8-10-25-9-31-1z" fill="#f4f1ea" stroke="${O}" stroke-width="2.6" stroke-linejoin="round"/>`+
   `<path d="M34 82C30 42 62 24 102 24s72 20 64 56c-16-8-38-12-66-12S50 72 34 82z" fill="#6e6a64" stroke="${O}" stroke-width="3" stroke-linejoin="round"/><path d="M100 26c-4 14-4 28 0 42" stroke="#57534e" stroke-width="2.4" fill="none"/>`+
   `<path d="M40 80c22-15 98-15 120 0-8 14-112 14-120 0z" fill="#5c5852" stroke="${O}" stroke-width="3" stroke-linejoin="round"/><circle cx="101" cy="25" r="4" fill="#5c5852" stroke="${O}" stroke-width="2"/>`+brows('#f6f3ec',7,93,true)},
  aenne(){const sk='#f4c7a2',sd='#d9a07e';return grad('aenne',sk,sd)+
   `<circle cx="150" cy="56" r="17" fill="#c8743a" stroke="${O}" stroke-width="3"/><path d="${TORSO}" fill="#d98aa0" stroke="${O}" stroke-width="3"/>`+
   `<path d="M70 232v-46c0-8 6-12 12-12h36c6 0 12 4 12 12v46z" fill="#fbf8f2" stroke="${O}" stroke-width="3" stroke-linejoin="round"/><path d="M74 178l-12-8M126 178l12-8" stroke="#fbf8f2" stroke-width="6" stroke-linecap="round"/><path d="M84 206h32" stroke="#e8dccb" stroke-width="3" stroke-linecap="round"/>`+
   `<path d="M84 168c6 8 26 8 32 0" stroke="#fbf8f2" stroke-width="7" fill="none" stroke-linecap="round"/>`+head('aenne',sk,sd)+
   `<path d="M37 100C33 58 62 36 100 36s67 22 63 64c-6-14-16-26-30-30-10 8-22 10-33 4-11 6-23 4-33-4-14 4-24 16-30 30z" fill="#c8743a" stroke="${O}" stroke-width="3" stroke-linejoin="round"/><path d="M100 40c-2 10-2 18 0 30" stroke="#a85a26" stroke-width="2.6" fill="none"/>`+face(sd,{brow:'#c8743a',lash:true,by:80})+
   `<path d="M60 52c-6-24 14-42 40-42s46 18 40 42c-12 4-26 6-40 6s-28-2-40-6z" fill="#fbf8f2" stroke="${O}" stroke-width="3" stroke-linejoin="round"/><path d="M62 50c12 5 64 5 76 0" stroke="#e6dccb" stroke-width="3" fill="none"/><path d="M76 24c6-4 14-6 20-5" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>`},
  jupp(){const sk='#f0c29b',sd='#d49a74';return grad('jupp',sk,sd)+
   `<path d="M14 232c0-40 34-68 86-68s86 28 86 68z" fill="#3f6fa8" stroke="${O}" stroke-width="3"/>`+
   `<path d="M84 166l16 20 16-20" fill="${sk}" stroke="${O}" stroke-width="2.6" stroke-linejoin="round"/><path d="M80 166l-6 14 26 6zM120 166l6 14-26 6z" fill="#5a86bd" stroke="${O}" stroke-width="2.6" stroke-linejoin="round"/>`+
   `<path d="M58 232l4-38c0-6 76-6 76 0l4 38z" fill="#3a3a3a" stroke="${O}" stroke-width="3" stroke-linejoin="round"/><path d="M66 196l-10-26M134 196l10-26" stroke="#3a3a3a" stroke-width="7" stroke-linecap="round"/>`+
   `<path d="M126 168c16-4 34 4 44 18l-12 12c-8-10-20-16-34-18z" fill="#f2efe6" stroke="${O}" stroke-width="2.6" stroke-linejoin="round"/><path d="M134 172l-6 10M146 174l-8 12" stroke="#d8402f" stroke-width="3"/>`+head('jupp',sk,sd)+
   `<path d="M38 118c-7-14-5-32 4-44 4 12 10 22 18 30-6 7-14 11-22 14zM162 118c7-14 5-32-4-44-4 12-10 22-18 30 6 7 14 11 22 14z" fill="#b5b0a8" stroke="${O}" stroke-width="2.6" stroke-linejoin="round"/>`+
   `<ellipse cx="80" cy="56" rx="18" ry="9" fill="#fff" opacity=".42" transform="rotate(-24 80 56)"/>`+face(sd,{brow:'#8c867e',bw:6,nose:'#ec9a86'})},
  marlies(){const sk='#f2c4a0',sd='#d79c7a';return grad('marlies',sk,sd)+
   `<path d="M34 104C30 56 62 28 100 28s70 28 66 76c0 34-6 56-16 70H50c-10-14-16-36-16-70z" fill="#4a2e1e" stroke="${O}" stroke-width="3" stroke-linejoin="round"/>`+
   `<path d="${TORSO}" fill="#d6a43a" stroke="${O}" stroke-width="3"/><path d="M82 170l18 30 18-30z" fill="#fbf8f2" stroke="${O}" stroke-width="2.6" stroke-linejoin="round"/>`+
   `<path d="M82 170c-7 6-7 14 2 18l16-6zM118 170c7 6 7 14-2 18l-16-6z" fill="#fbf8f2" stroke="${O}" stroke-width="2.4" stroke-linejoin="round"/>`+
   `<path d="M100 200v32" stroke="#b5852a" stroke-width="3"/><g fill="#8a5a1a"><circle cx="106" cy="210" r="3"/><circle cx="106" cy="224" r="3"/></g><path d="M48 196c6 4 10 12 10 36M152 196c-6 4-10 12-10 36" stroke="#b5852a" stroke-width="3" fill="none"/>`+
   head('marlies',sk,sd,false)+face(sd,{lash:true})+
   `<path d="M38 94C38 52 64 32 100 32s62 20 62 62L150 76 136 84 124 72 112 82 100 72 88 82 76 72 64 84 50 76z" fill="#4a2e1e" stroke="${O}" stroke-width="3" stroke-linejoin="round"/>`+
   `<g fill="rgba(255,255,255,.18)" stroke="#3b2a20" stroke-width="4"><circle cx="78" cy="104" r="15"/><circle cx="122" cy="104" r="15"/></g><path d="M93 101q7-5 14 0M63 100l-24-4M137 100l24-4" stroke="#3b2a20" stroke-width="4" fill="none" stroke-linecap="round"/>`+brows('#3b2418',5,86)},
  alfons(){const sk='#f0c09c',sd='#d49674';return grad('alfons',sk,sd)+
   `<path d="${TORSO}" fill="#7a7a82" stroke="${O}" stroke-width="3"/><path d="M78 168l22 40 22-40z" fill="#fbf8f2" stroke="${O}" stroke-width="2.6" stroke-linejoin="round"/>`+
   `<path d="M96 176h8l3 6-4 30h-6l-4-30z" fill="#3f7a4a" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/>`+
   `<path d="M78 168l14 36-22-16zM122 168l-14 36 22-16z" fill="#8e8e96" stroke="${O}" stroke-width="2.4" stroke-linejoin="round"/>`+
   `<path d="M58 182c10 26 74 26 84 0" stroke="#e8b830" stroke-width="5" fill="none" stroke-dasharray="7 4" stroke-linecap="round"/><circle cx="100" cy="214" r="9" fill="#f2c94a" stroke="${O}" stroke-width="2.4"/><path d="M96 214h8M100 210v8" stroke="#b07812" stroke-width="2"/>`+
   head('alfons',sk,sd)+
   `<path d="M38 112c-6-18-2-38 10-48 2 14 6 26 14 34-8 6-16 10-24 14zM162 112c6-18 2-38-10-48-2 14-6 26-14 34 8 6 16 10 24 14z" fill="#d8d4cc" stroke="${O}" stroke-width="2.6" stroke-linejoin="round"/>`+
   `<path d="M58 52c10-14 30-20 46-18 18 2 32 10 38 22-14-6-30-8-46-6-14 2-28 2-38 2z" fill="#d8d4cc" stroke="${O}" stroke-width="2.4" stroke-linejoin="round"/>`+
   face(sd,{nose:'#e59c80'})+brows('#efece6',7,85,true)+
   `<path d="M84 124c5 3 11 3 16 0 5 3 11 3 16 0" stroke="#efece6" stroke-width="4" fill="none" stroke-linecap="round"/>`},
  gisela(){const sk='#f2c4a0',sd='#d79c7a';return grad('gisela',sk,sd)+
   `<path d="${TORSO}" fill="#5a7a4a" stroke="${O}" stroke-width="3"/><path d="M80 170l20 22 20-22" fill="#f3ead8" stroke="${O}" stroke-width="2.6" stroke-linejoin="round"/><g fill="#e8d9b8" stroke="${O}" stroke-width="1.6"><circle cx="100" cy="204" r="3"/><circle cx="100" cy="220" r="3"/></g>`+
   head('gisela',sk,sd)+face(sd,{lash:true})+
   `<g fill="#cdbfa8" stroke="${O}" stroke-width="2.4"><circle cx="52" cy="70" r="15"/><circle cx="74" cy="52" r="16"/><circle cx="100" cy="46" r="17"/><circle cx="126" cy="52" r="16"/><circle cx="148" cy="70" r="15"/><circle cx="40" cy="94" r="12"/><circle cx="160" cy="94" r="12"/></g>`+
   `<g fill="rgba(255,255,255,.2)" stroke="#8a5a32" stroke-width="3.4"><rect x="64" y="92" width="28" height="22" rx="8"/><rect x="108" y="92" width="28" height="22" rx="8"/></g><path d="M92 102h16" stroke="#8a5a32" stroke-width="3"/>`+brows('#8c8478',4,84)},
  ludger(){const sk='#eebc94',sd='#d09070';return grad('ludger',sk,sd)+
   `<path d="${TORSO}" fill="#2f4f7a" stroke="${O}" stroke-width="3"/><path d="M82 168l18 26 18-26" fill="#fbf8f2" stroke="${O}" stroke-width="2.6" stroke-linejoin="round"/><path d="M97 180h6l3 28-6 8-6-8z" fill="#b5452f" stroke="${O}" stroke-width="2"/>`+
   head('ludger',sk,sd)+face(sd,{brow:'#3a2a20',bw:7,by:83})+
   `<path d="M100 120c-8-6-24-6-30 4 10 6 24 4 30-1 6 5 20 7 30 1-6-10-22-10-30-4z" fill="#3a2a20" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/>`+
   `<path d="M34 86C30 48 60 28 98 28s72 18 68 58c-14-12-34-20-54-20-12 0-20 4-30 10-14-2-32 2-48 10z" fill="#3a2a20" stroke="${O}" stroke-width="3" stroke-linejoin="round"/>`},
  gast(){const sk='#f2c49e',sd='#d99c78';return grad('gast',sk,sd)+
   `<path d="${TORSO}" fill="#3f6fa8" stroke="${O}" stroke-width="3"/><path d="M64 176c20 10 52 10 72 0l2 14c-24 12-52 12-76 0z" fill="#4f8a5a" stroke="${O}" stroke-width="3"/>`+head('gast',sk,sd)+face(sd)+
   `<path d="M36 88C34 48 64 26 100 26s66 22 64 62c-20-8-42-12-64-12s-44 4-64 12z" fill="#c0392b" stroke="${O}" stroke-width="3" stroke-linejoin="round"/><path d="M34 84c20-10 112-10 132 0l-2 12c-20-8-108-8-128 0z" fill="#e8d9b8" stroke="${O}" stroke-width="3" stroke-linejoin="round"/><circle cx="100" cy="22" r="10" fill="#e8d9b8" stroke="${O}" stroke-width="3"/>`}};
 // Shop-Symbole: s-<typ> aus dem Sprite, Felder als Beet mit der Sorte darüber (sf-<sorte>)
 const CROPS=['weizen','moehre','kartoffel','gruenkohl','mais','zwiebel','erdbeere','kuerbis','porree'];
 function shopSym(k,type,crop){k=String(k||'');if(k.startsWith('w_'))return symFor(k.slice(2));if(k.startsWith('feld')||type==='feld'){const c=crop||k.slice(5);return c&&symOk('sf-'+c)?'sf-'+c:'s-feldbeet'}
  const b=k.replace(/^d_/,'');if(symOk('s-'+b))return's-'+b;if(type&&symOk('s-'+String(type).replace(/^d_/,'')))return's-'+String(type).replace(/^d_/,'');return symFor(type||k)}
 function injectPortraits(){const sp=$('ui-sprite');if(!sp||$('pf-du'))return;
  const cr=Object.keys((typeof DATA!=='undefined'&&DATA.crops)||{}).concat(CROPS).filter((c,i,a)=>a.indexOf(c)===i);
  sp.insertAdjacentHTML('beforeend',cr.map(c=>`<symbol id="sf-${c}" viewBox="0 0 40 40"><use href="#s-feldbeet" width="40" height="40"/><use href="#i-${c}" x="9" y="-1" width="22" height="22"/></symbol>`).join(''));for(const c of cr)SYM.add('sf-'+c);
  sp.insertAdjacentHTML('beforeend',Object.keys(PF).map(k=>`<symbol id="pf-${k}" viewBox="0 0 200 230">${PF[k]()}</symbol>`).join(''));
  for(const k in PF)SYM.add('pf-'+k)}

 /* ---------- LADEBILDSCHIRM ---------- */
 const TIPS=['Felder wachsen nach der Ernte von selbst wieder nach.','Nachts schlafen Hühner und Kühe – morgens geht’s weiter.',
  'Ein Pättken ist im Münsterland ein schmaler Sandweg.','Tippe auf ein Objekt und leg die Arbeit in die Warteschlange.',
  'Nach einer Nacht im Bett ist deine Energie wieder voll.','Deine Nachbarn freuen sich über Geschenke – vor allem über ihre Lieblingswaren.',
  'Am Hofstand an der Landstraße halten Reisende und kaufen ein.','Im Geisterholz gibt es Pilze, Holz und Brombeeren.'];
 // Startauswahl auf dem Ladebild: liefert 'normal' oder 'admin'
 function wahl(){return new Promise(r=>{const w=$('ld-wahl'),l=$('loading');if(!w){r('normal');return}window.__hofWahl=true;
  const n=GAME.peek&&GAME.peek('normal'),pr=GAME.peek&&GAME.peek('probe'),a=GAME.peek&&GAME.peek('admin');if(n)$('lw-n').textContent='Weiterspielen: Level '+n.lv+', '+fmtN(n.coins)+' Taler';if(pr)$('lw-p').textContent='Weiterspielen: Level '+pr.lv+', '+fmtN(pr.coins)+' Taler';if(a&&a.placed)$('lw-a').textContent='Level 30, '+(a.placed===1?'1 Objekt steht':a.placed+' Objekte stehen')+' schon da';
  if(window.__V){const q=document.createElement('small');q.className='ld-v';q.textContent='Version '+window.__V[0];l.appendChild(q)}w.hidden=false;l.classList.add('wahl');w.addEventListener('click',e=>{const b=e.target.closest('[data-m]');if(!b||w.hidden)return;w.hidden=true;l.classList.remove('wahl');window.__hofWahl=false;r(b.dataset.m)})})}
 // Testhof: kleine Tafel links, das Spiel bleibt dabei sichtbar und bedienbar
 const AZ=[['fruehling','Frühling'],['sommer','Sommer'],['herbst','Herbst'],['winter','Winter']],AH=[[7,'Morgen'],[13,'Mittag'],[19.5,'Abend'],[23,'Nacht']],AW=[['','Zufall'],['sonne','Sonne'],['wolken','Wolken'],['regen','Regen'],['schnee','Schnee'],['nebel','Nebel'],['wind','Wind'],['hagel','Hagel'],['gewitter','Gewitter']];let admAsk=0,AN=-1;
 /* Testhof-Tafel, aufgeräumt am 28.12.2026 (Bastian: „es sind so viele und soviele die man nicht mehr braucht“): fünf Seiten statt einer langen Liste. Abgenommenes ist raus (Tiere bewegen, kleine Details, Brunnen) */
 const ADT=[['zeit','i-uhr','Zeit'],['hof','i-haus','Hof'],['leute','i-nachbarn','Leute'],['sammeln','i-buch','Funde'],['filme','i-warte','Filme']];
 function admRender(){const t=CORE.time(),row=(n,k,L,cur,c='')=>`<h4>${n}</h4><div class="ad-r ${c}">${L.map(([v,l])=>`<button type="button" class="btn-c${cur===v?' on':''}" data-ad="${k}" data-v="${v}">${l}</button>`).join('')}</div>`,
   kn=(n,L)=>`<h4>${n}</h4><div class="ad-r">${L.map(([k,l,br,an])=>`<button type="button" class="btn-c${an?' on':''}"${br?' style="grid-column:1/-1"':''} data-ad="${k}">${l}</button>`).join('')}</div>`,wild=WORLD.wild();let S=store.get('hof2-testseite','zeit');if(!ADT.some(q=>q[0]===S))S='zeit';
  const SEITE={
   zeit:()=>row('Jahreszeit','season',AZ,t.season)+row('Tageszeit','hour',AH)+kn('Uhr und Ernte',[['hold','Uhr anhalten',0,GAME.halt],['reif','Alles reif']])+row('Wetter','wetter',AW,CORE.wetter||'')+row('Blitz einschlagen lassen','blitz',[['wiese','Wiese'],['baum','Obstbaum'],['strauch','Strauch']],'','f3'),
   hof:()=>row('Verlassener Hof','wild',[['1','Wie am Anfang'],['0','Aufgeräumt']],wild?'1':'0')+(wild?row('Level zum Testen','testlv',[['1','1'],['3','3'],['6','6'],['8','8'],['30','30']],String(TLV()),'f5')+row('Werkzeuge','testzeug',[['20','Je 20'],['0','Keine']],store.get('hof2-testzeugs',null)?'':String(ZGL()))+kn('Gerümpel',[['hinstellen','Alles wieder hinstellen',1]]):row('So wächst der Hof zu','nach',[['0','Aufgeräumt'],['1','1 Tag'],['3','3 Tage'],['7','1 Woche'],['14','2 Wochen'],['30','1 Monat']],String(AN)))+kn('Futter',[['futter','Auffüllen'],['hunger','Tiere hungrig']])+row('Hausrezept','rz',[['kueche','In die Küche'],['voll','Acht Versuche'],['bekannt','Bekannter'],['leer','Heft leeren']])+row('Wassermühle','wm',[['korn','Weizen, Nüsse'],['fertig','Fertig mahlen']])+kn('Spielstand',[['leer',admAsk?'Wirklich leeren?':'Hof leeren'],['wahl','Zur Auswahl']]),
   leute:()=>kn('Du und dein Hund',[['ich','Figur gestalten',1],['hund','Hund aussuchen'],['buddeln','Hund findet was']])+row('Heinz guckt','hz',[['kontrolle','Kontrollgang'],['glocke','Glocke läuten']])+`<h4>Besuch</h4><div class="ad-r"><button type="button" class="btn-c" data-ad="gross">Hubert</button><button type="button" class="btn-c" data-ad="ra" data-v="radler">Radfahrer</button><button type="button" class="btn-c" data-ad="rz" data-v="martina">Martina</button><button type="button" class="btn-c" data-ad="fi" data-v="zeig">Fischer</button></div>`,
   sammeln:()=>row('Angeln','fi',[['ruine','Von der Ruine an'],['dose','Köder füllen'],['lern','Erster Fang'],['pracht','Nur Prachtstücke'],['alle','Fiete: alle zwölf'],['buch','Fischbuch voll'],['leer','Fischbuch leeren']])+row('Hofbuch','hofbuch',[['fund','Etwas finden'],['pracht','Prachtstück'],['leer','Leeren']],'','f3')+row('Postkarten','ra',[['karte','Eine'],['alle','Alle'],['leer','Keine']],'','f3')+row('Überraschungen im Wald','wunder',[['ring','Pilzkreis'],['kitz','Rehkitz'],['kiste','Kiste'],['herz','Herz im Baum']],(GAME.wunder()||{}).art||'')+row('Tiere im Wald','vertrau',[['0','Scheu'],['1','Zutraulich']],FORST.vertrauen()<.2?'0':FORST.vertrauen()>.8?'1':''),
   filme:()=>row('Gespräch und Anleitung','zeig',[['jule','Jule und der Schneemann'],['meer','Karte vom Meer'],['kaese','Käse pressen']],'','f1')+row('Jahreszeit wechselt','jw',[['fruehling','Frühling'],['sommer','Sommer'],['herbst','Herbst'],['winter','Winter']])+`<div class="ad-r" style="margin-top:7px"><button type="button" class="btn-c" style="grid-column:1/-1" data-ad="jw" data-v="tafel">Tafel am letzten Tag</button></div>`+row('Wassermühle','wm',[['hebel','Brett am Wehr']],'','f1')+row('Einführung','intro',[['t','Erster Tag'],['h','Heinz kommt'],['s','Sonntagabend']])};
  const I=$('adm-in'),y=I.dataset.s===S?I.scrollTop:0;I.dataset.s=S;
  I.innerHTML='<div class="ad-h"><b>Testhof</b><button type="button" class="ad-x" data-ad="zu" aria-label="Tafel schließen">'+ic('i-kreuz')+'</button></div><div class="ad-t">'+ADT.map(([k,i,n])=>`<button type="button" data-ad="seite" data-v="${k}" class="${S===k?'an':''}" aria-pressed="${S===k}">${ic(i)}<small>${n}</small></button>`).join('')+'</div><div class="ad-s">'+SEITE[S]()+'</div>';I.scrollTop=y}
 /* Eigene Figur: ein neues Spiel fragt am Anfang danach, bis dahin wartet die Geschichte. Später geht es über das Menü */
 function ichStart(){if(GAME.admin&&!G('ich')){const g=store.get('hof2-testich',null);if(g&&g.c)GAME.ich(g);try{localStorage.removeItem('hof2-testich')}catch(e){}}const g=G('ich');if(g&&(GAME.admin||GAME.probe))WORLD.hofName(g.hof);if(g&&g.c)try{CHARS.ichSetz(g.c)}catch(e){console.warn('Figur',e)}
  // Ein neues Spiel fragt nach der Figur und zeigt dann das Intro. Wer mittendrin neu lädt, sieht es noch einmal, nach dem dritten Mal geht es ohne weiter
  const S=GAME.S,neu=S&&!GAME.admin&&!INTRO.laeuft,frag=neu&&!g&&S.ichFrage;if(neu&&S.film<3){GAME.warten=true;S.film+=frag?0:1;INTRO.an({figur:frag?1:0,fertig:()=>GAME.filmDa()})}else if(frag){GAME.warten=true;openWin('ich')}
}
 function admInit(){if(!GAME.admin)return;body().classList.add('admin');const b=$('btn-adm'),p=$('adm');b.hidden=false;
  b.addEventListener('click',()=>{rmZu();const o=p.hidden;p.hidden=!o;b.setAttribute('aria-expanded',o);admAsk=0;if(o)admRender()});
  p.addEventListener('click',e=>{const q=e.target.closest('[data-ad]');if(!q)return;const k=q.dataset.ad,v=q.dataset.v,A=GAME.adminDo;
   if(k==='zu'){b.click();return}
   if(k==='seite'){store.set('hof2-testseite',v);admAsk=0;admRender();return}
   if(k==='futter'){A.futter();toast('Von jedem Futter sind wieder 99 Säcke da','huehnerfutter');return}
   if(k==='hunger'){const n=A.hunger();toast(n?'Jetzt haben alle Tiere Hunger':'Noch steht kein Stall mit Tieren auf dem Hof','huehnerfutter');return}
   if(k==='fi'&&FISCHER.test[v]){FISCHER.test[v]();if(v==='ruine'){b.click();closeCard();toast('Steg und Hütte sind wieder verfallen. Tipp sie an und reparier sie.','i-fisch');return}toast('Fiete kommt zum Steg.','i-fisch');return}if(k==='fi'){const r=FISCHEREI.test[v]();toast(v==='dose'?'Die Köderdose ist voll':v==='pracht'?(r?'Ab jetzt ist jeder Fang ein Prachtstück. Nochmal tippen schaltet es aus.':'Jetzt entscheidet wieder das Glück'):v==='buch'?'Alle zwölf Fische sind im Buch, mit goldener Angel und Brunnen':'Das Fischbuch ist wieder leer','i-fischbuch');return}
   if(k==='rz'){const t=REZEPT.test[v]();b.click();if(v==='martina')return;if(v==='kueche'){KUECHE.auf();return}toast(t,'i-rezeptheft');if(v==='voll')openWin('rezeptheft',{});return}
   if(k==='zeig'){if(ED.on)editSet(false);b.click();closeCard();if(v==='kaese'){toast(HOFK.zeigKaese(),'kaese');return}const t=v==='jule'?SCHNEEMANN.test.jule():RAST.test.meer();toast(t,v==='jule'?'i-nachbarn':'i-postkarte');return}
   if(k==='jw'){if(v==='tafel'){JAHR.tafel(CORE.seasonOf(CORE.time().dayIndex+30));return}b.click();closeCard();JAHR.an(v);return}
   if(k==='wm'){if(v==='hebel'){b.click();closeCard()}toast(MUEHLE.test[v](),'i-mehl');return}
   if(k==='hz'){const t=HEINZ.test[v]();if(innerWidth<900||v==='glocke')b.click();if(t)toast(t,'i-pfote');return}
   if(k==='ra'){toast(RAST.test[v](),'i-postkarte');return}
   if(k==='hund'){b.click();openWin('hund');return}
   if(k==='buddeln'){toast(A.hundFund()?'Gleich buddelt dein Hund etwas aus. Dafür muss es Tag sein.':'Dein Hund hat schon etwas für dich. Tipp auf die Sprechblase.','i-pfote');if(innerWidth<700)b.click();return}
   if(k==='ich'){b.click();openWin('ich');return}
   if(k==='intro'){if(v==='t'){GAME.save&&GAME.save();location.href=location.pathname+'?start=einfuehrung';return}b.click();closeCard();if(ED.on)editSet(false);if(DL){toast('Lass das Gespräch erst zu Ende gehen, dann klappt es.');return}INTRO.an({buch:v==='s'?'sonntag':'heinz'});return}
   if(k==='blitz'){if(WORLD.area!=='hof'){toast('Geh dafür zurück auf den Hof.');return}const o=v!=='wiese'?A.obstbaum(v):null;if(v!=='wiese'&&!o){toast(v==='strauch'?'Für einen Strauch ist gerade kein Platz.':'Für einen Obstbaum ist gerade kein Platz.');return}const c=o||WORLD.mitte();if(o)WORLD.focus(o.x+(innerWidth<700?0:-2),o.z);if(innerWidth<700)b.click();setTimeout(()=>{const p=GEWITTER.einschlag(o?'baum':'wiese',c,{w:9,t:6},o?[o.x,o.z]:null);if(!p)toast('Hier stehen Personen oder Gebäude im Weg, da schlägt kein Blitz ein.')},o?1100:200);return}
   if(k==='nach'){rmZu();AN=+v;const n=A.nachSim(AN);WORLD.ueberblick();if(innerWidth<700)b.click();else admRender();toast(AN?`Nach ${AN===1?'1 Tag':AN+' Tagen'} ohne Spielen: ${n} neue Büschel${CORE.time().season==='winter'?'. Im Winter wächst nichts dazu.':''}`:'Frisch aufgeräumt: alles Nachgewachsene ist weg');return}
   if(k==='gross'){if(GAME.ladeSt()!=='ok'){if(WORLD.area!=='hof'){toast('Die Ladestelle steht auf dem Hof, unten an der Landstraße.');return}toast('Erst muss die Ladestelle stehen. Tipp sie an und reparier sie.','i-hammer');if(innerWidth<700)b.click();WORLD.focus(21,35);return}GAME.grossDa();if(WORLD.area!=='hof'){toast('Hubert hält gleich unten an der Landstraße.');return}if(innerWidth<700)b.click();WORLD.focus(21,38);return}
   if(k==='wunder'){if(WORLD.area!=='wald'){toast('Geh dafür erst in den Wald.');return}const p=WUNDER.zeig(v);if(innerWidth<700)b.click();else admRender();if(p)WORLD.focus(p[0],p[1]);return}
   if(k==='hofbuch'){HOFBUCH.test(v);if(v==='leer')toast('Das Hofbuch ist wieder leer.','i-buch');return}
   if(k==='vertrau'){if(!+v&&GAME.wunder())GAME.wunder().kitz=0;FORST.vertrauen(+v);admRender();return}
   if(k==='testlv'||k==='testzeug'){rmZu();store.set('hof2-'+k,+v);if(k==='testzeug')store.set('hof2-testzeugs',null);admRender();return}
   if(k==='wild'||k==='hinstellen'){const an=k==='hinstellen'||v==='1',o=WORLD.bauOrt('beet');if(k==='hinstellen'){store.set('hof2-testweg',[]);store.set('hof2-testbeet',1);A.beet(false,o.x,o.z);store.set('hof2-testbrunnen',1);A.ruinen()}else if(an!==WORLD.wild())for(const q of['hof2-testbrunnen']){store.set(q+(an?'-n':'-w'),store.get(q,an?3:1));store.set(q,store.get(q+(an?'-w':'-n'),an?1:3))}store.set('hof2-testwild',an);q.textContent='Lädt neu …';GAME.save();setTimeout(()=>{location.href=location.pathname+'?start=admin'},60);return}
   if(k==='leer'&&!admAsk){admAsk=1;admRender();return}
   if(k==='wahl'){GAME.save();location.href=location.pathname;return}
   if(k==='hour')A.hour(+v);else if(k==='hold'){A.hold(!GAME.halt);$('btn-adm').querySelector('b').textContent=GAME.halt?'Uhr steht':'Testhof'}else{if(k==='leer'&&ED.on)editSet(false);A[k](v)}
   admAsk=0;setTimeout(admRender,60)})}
 function boot(){injectPortraits();U.ldP=6;setLd(U.ldP);let ti=Math.floor(Math.random()*TIPS.length);const tt=$('ld-tiptext');if(tt)tt.textContent=TIPS[ti];
  U.ldT=setInterval(()=>{U.ldP+=(93-U.ldP)*.05;setLd(U.ldP)},140);
  U.ldTip=setInterval(()=>{ti=(ti+1)%TIPS.length;if(tt)tt.textContent=TIPS[ti]},4200)}
 function setLd(p){const f=$('ld-fill');if(f)f.style.width=p.toFixed(1)+'%';const t=$('ld-txt');if(t)t.textContent='Der Hof wird geladen … '+Math.round(p)+' %'}
 /* Neue Fassung online? Wird geprüft, wenn man zur Seite zurückkommt, und sonst alle halbe Stunde. Dann erscheint ein kleiner Hinweis, neu geladen wird erst auf Tippen. window.__V setzt build.py nur in der Online-Fassung */
 let nvT=0;async function neuPruefen(){if(!window.__V||document.hidden||$('neuv')||Date.now()-nvT<60000)return;nvT=Date.now();try{const a=(await(await fetch('version.txt?t='+nvT,{cache:'no-store'})).text()).trim().split(' ');if(!/^[0-9a-f]{6,16}$/.test(a[1]||'')||a[1]===window.__V[1])return;
   if(typeof INTRO!=='undefined'&&(INTRO.laeuft||KUECHE.laeuft)){nvT=0;setTimeout(neuPruefen,60000);return}const b=document.createElement('div');b.id='neuv';b.innerHTML='<span>Es gibt eine neue Version vom Spiel.</span><button type="button" class="btn-g">Neu laden</button><button type="button" class="nv-x" aria-label="Später">'+ic('i-kreuz')+'</button>';document.body.appendChild(b);
   b.querySelector('.btn-g').onclick=()=>{try{GAME.save&&GAME.save()}catch(e){}const W=self!==top?top:self;if(W===top&&self!==top)top.location.reload();else location.replace('./'+location.search.replace(/([?&])(v|quer)=[^&]*/g,'$1').replace(/&{2,}/g,'&').replace(/[?&]+$/,''))};b.querySelector('.nv-x').onclick=()=>b.remove()}catch(e){}}
 document.addEventListener('visibilitychange',neuPruefen);setInterval(neuPruefen,1800000);
 function hideLoading(){clearInterval(U.ldT);clearInterval(U.ldTip);setLd(100);const l=$('loading');if(!l)return;
  setTimeout(()=>{l.classList.add('out');setTimeout(()=>l.remove(),650)},280)}
 function fatal(text){clearInterval(U.ldT);clearInterval(U.ldTip);const e=$('ld-err'),t=$('ld-errtext');
  if(e&&t){t.textContent=text||'Da ist leider etwas schiefgegangen.';e.hidden=false}else{const l=$('loading');if(l)l.textContent=text}}

 /* ---------- HUD ---------- */
 const H={};
 function setTxt(id,v){if(H[id]===v)return;H[id]=v;const e=$(id);if(e)e.textContent=v}
 function setW(id,p){const v=(clamp(p,0,1)*100).toFixed(1)+'%';if(H[id+'%']===v)return;H[id+'%']=v;const e=$(id);if(e)e.style.width=v}
 function setCls(el,c,on){if(el&&el.classList.contains(c)!==!!on)el.classList.toggle(c,!!on)}
 function hudTick(){const d=hud();if(MZ.war==null&&G('hud'))MZ.war=d.coins;
  setTxt('en-txt',fmtN(d.en)+' / '+fmtN(d.enMax));setW('en-fill',d.en/Math.max(1,d.enMax));setCls($('en-fill')&&$('en-fill').parentNode,'over',d.en>d.enMax);
  setTxt('coin-txt',fmtN(Math.max(0,d.coins-Math.round(MZ.offen))));setTxt('gem-txt',fmtN(G('gems')||0));{const q=XF.zeig||d;setTxt('lv-txt',q.lv);{const e=$('xp-txt').nextElementSibling;if(e)e.hidden=voll(q.lv)}setTxt('xp-txt',voll(q.lv)?'Höchstes Level':fmtN(Math.floor(q.xp))+' / '+fmtN(q.need));setW('xp-fill',voll(q.lv)?1:q.xp/Math.max(1,q.need))}
  {const u=Math.max(0,d.used-Math.round(WF.offen));setTxt('cap-txt',WF.karre?fmtN(Math.max(0,((GAME.inv&&GAME.inv())||{}).holz-Math.round(WF.offen))||0)+' Holz':fmtN(u)+'/'+fmtN(d.max));setW('cap-fill',u/Math.max(1,d.max))}
  const cb=$('cap-fill')&&$('cap-fill').parentNode;setCls(cb,'full',d.used>=d.max);setCls(cb,'warn',d.used<d.max&&d.used>=d.max*.85);
  const t=CORE.time(),w=CORE.weather(t.dayIndex,t.h);setTxt('clk-time',t.label);leisteTick(t,w);{const wt=G('wochentag',t)||'';setTxt('clk-date',wt?wt.slice(0,2)+', '+t.dateLabel.replace(/(\p{L}{3})\p{L}{2,}$/u,'$1.'):t.dateLabel)};
  const wi=wetIc(w,t);if(H.wx!==wi){H.wx=wi;const u=$('wx-ic')&&$('wx-ic').firstElementChild;if(u)u.setAttribute('href','#'+(symOk(wi)?wi:'w-wolken'))}}
 const wetIc=(w,t)=>t&&t.isNight&&(w==='sonne'||w==='wolken')?'w-mond':'w-'+w;
 // Tagesaufgaben-Fähnchen
 function renderFlags(){const d=(G('daily')||[]).slice(0,4);const key=JSON.stringify(d.map(x=>[x.icon,x.done,x.claimed]));if(key===H.flags)return;H.flags=key;
  const el=$('flags');el.hidden=!d.length;
  el.innerHTML=d.map((x,i)=>{const done=!!x.done,claim=done&&x.claimed===false;
   return`<button type="button" class="flag ${x.claimed?'claimed':''}" data-i="${i}" aria-label="Tagesaufgabe: ${esc(x.label)}${claim?' – Belohnung abholen':done?' – erledigt':''}"><span class="fo"></span><span class="fi">${icon(x.icon||'flagge')}</span>${claim?'<b class="fnew">!</b>':done?`<span class="fchk">${ic('i-haken')}</span>`:''}</button>`}).join('')}
 // Warteschlange
 const RING='<svg class="ring" viewBox="0 0 52 52"><circle class="rb" cx="26" cy="26" r="23"/><circle class="rf" cx="26" cy="26" r="23" stroke-dasharray="144.5" stroke-dashoffset="144.5"/></svg>';
 function objIcon(id){if(isNpc(id))return id;if(TB[id])return TB[id][1];const o=OBJ(id);if(!o)return'kiste';if(o.type==='feld')return o.crop||'weizen';return WINTERW.symbol(o.type)||(DATA.icons&&DATA.icons[o.type])||shopSym(o.key,o.type,o.crop)}
 function jobIcon(j){if(isNpc(j.id)&&j.action!=='schenken')return j.id;if(j.action==='schenken'&&j.item)return j.item;const k=j.icon;return k&&k!=='feld'?k:objIcon(j.id)}
 function renderQueue(){const q0=GAME.queue||[],box=$('queue');if(!box)return;
  // Bastian, 27.12.2026: „Die Warteschlange wird ausserdem nicht angezeigt“: Unkraut, Steine und Holz (RW) stehen jetzt mit in der Reihe
  const q=qlAn()?qlWas().map(j=>j.hi?{uid:j.hi,label:j.name,state:j.st,ics:j.ic}:q0.find(k=>k.uid===j.uid)).filter(Boolean):q0,n=Math.min(q.length,U.qMax);
  box.innerHTML=q.slice(0,n).map((j,i)=>{const st=i===0?(j.ics?(j.state==='work'?'walk':'wait'):j.state==='work'?'work':j.state==='walk'?'walk':'wait'):'wait';
   return`<button type="button" class="qi ${st}" role="listitem" data-uid="${esc(j.uid)}" aria-label="${esc(j.label||'Aufgabe')} ${qlAn()?' – antippen für die Liste':' – antippen zum Abbrechen'}">${i===0&&st!=='wait'?RING:''}${j.ics?ic(/^i-/.test(j.ics)?j.ics:'i-'+j.ics):icon(jobIcon(j))}${qlAn()?'':`<span class="qx">${ic('i-kreuz')}</span>`}</button>`}).join('')+
   (q.length>n?`<span class="qmore">+${q.length-n}</span>`:'');
  U.qRf=box.querySelector('.qi.work .rf');H.qp=-1;qlBau()}
 /* WARTESCHLANGE ALS LISTE (Wunsch vom 26.12.2026, Testhof und Probe): Ein Tipp auf die Reihe öffnet eine kleine Liste neben dem Hof. Alles steht mit Namen da,
    jede Aufgabe lässt sich streichen oder eins nach vorn holen. Auch das Aufräumen (RW) steht mit drin, es kommt nach den anderen Aufgaben dran */
 const qlAn=()=>!!(GAME.admin||GAME.probe),hiName=id=>{const h=WORLD.hindernis(id);return h?h.name+': '+h.tun:'Aufräumen'},hiIc=id=>{const h=WORLD.hindernis(id);return h&&h.zeug?h.zeug:h&&h.gross?'i-schere':'i-hand'};
 function qlWas(){const q=GAME.queue||[],L=q.map((j,i)=>({uid:j.uid,name:j.label||'Aufgabe',ic:jobIcon(j),st:i===0?j.state:'wait',weg:/^weg:/.test(String(j.id))}));if(RW.id)L.unshift({hi:RW.id,name:hiName(RW.id),ic:hiIc(RW.id),st:'work'});for(const id of RW.L)L.push({hi:id,name:hiName(id),ic:hiIc(id),st:'wait'});return L}
 function qlZu(){const e=$('qliste');if(e)e.remove();$('queue').classList.remove('auf')}
 function qlBau(auf){let e=$('qliste');if(!e&&!auf)return;const L=qlWas();if(!L.length||WN){qlZu();return}if(!e){e=document.createElement('div');e.id='qliste';e.className='paper';e.setAttribute('role','dialog');e.setAttribute('aria-label','Das steht an');document.body.appendChild(e);$('queue').classList.add('auf');e.addEventListener('click',qlTipp)}
  const erst=L.findIndex(x=>x.uid&&x.st!=='work'&&x.st!=='walk');
  e.innerHTML=`<div class="ql-k"><b>Das steht an</b><span>${L.length} von 5</span><button type="button" class="xbtn" data-ql="zu" aria-label="Liste schließen">${ic('i-kreuz')}</button></div><ol>${L.map((x,i)=>{const w=x.st==='work',g=x.st==='walk',v=x.uid&&!w&&!g&&!x.weg&&i>0&&L[i-1].uid&&!L[i-1].weg&&i>erst&&L[i-1].st==='wait';
   return`<li class="${w?'work':g?'walk':''}"><span class="ql-i">${icon(x.ic)}</span><span class="ql-n"><b>${esc(x.name)}</b><small>${w?'Läuft gerade':g?'Schon unterwegs':i===0?'Gleich':'Danach'}</small></span>${v?`<button type="button" class="ql-v" data-ql="vor" data-u="${x.uid}" aria-label="${esc(x.name)} eins nach vorn">${ic('i-runter')}</button>`:''}${w?'':`<button type="button" class="ql-x" data-ql="weg" data-u="${x.uid||''}" data-h="${esc(x.hi||'')}">${ic('i-kreuz')}<span>Streichen</span></button>`}</li>`}).join('')}</ol>${L.filter(x=>x.st!=='work').length>1?`<button type="button" class="btn-c ql-a" data-ql="alle">Alles streichen</button>`:''}`}
 addEventListener('pointerdown',e=>{if($('qliste')&&!e.target.closest('#qliste,#queue'))qlZu()},true);
 const rwWeg=id=>{const i=RW.L.indexOf(id);if(i<0)return;RW.L.splice(i,1);GAME.raeumN=RW.L.length+(RW.id?1:0)};
 function qlTipp(ev){const b=ev.target.closest('[data-ql]');if(!b)return;ev.stopPropagation();const k=b.dataset.ql,u=+b.dataset.u;
  if(k==='zu')qlZu();else if(k==='vor'){const r=G('vor',u);if(r&&r.msg)toast(r.msg)}
  else if(k==='weg'){if(b.dataset.h){rwWeg(b.dataset.h);renderQueue()}else act(()=>G('cancel',u))}
  else if(k==='alle'){RW.L.length=0;GAME.raeumN=RW.id?1:0;for(const j of(GAME.queue||[]).slice().reverse())if(j.state!=='work')G('cancel',j.uid);renderQueue();toast('Alles gestrichen.')}}
 function queueProg(){if(!U.qRf)return;const j=(GAME.queue||[])[0];if(!j||j.state!=='work')return;
  const a=U.job&&U.job.uid===j.uid?U.job:null;const dur=+pick(j.sec,j.dur,2);const p=a?clamp((now()-a.t0)/1000/dur,0,1):0;
  const v=Math.round(144.5*(1-p));if(v!==H.qp){H.qp=v;U.qRf.setAttribute('stroke-dashoffset',v)}}
 function fitQueue(){const q=$('queue');if(!q)return;const side=CD&&innerWidth>=700;q.classList.toggle('side',!!side);
  if(side){const n=clamp(Math.floor((innerHeight-20)/51),1,6);if(n!==U.qMax){U.qMax=n;renderQueue()}return}
  const top=q.getBoundingClientRect().top;let bottom=innerHeight-112;const tp=$('tip');
  if(tp&&!tp.hidden){const r=tp.getBoundingClientRect();if(r.right>q.getBoundingClientRect().left-4)bottom=Math.min(bottom,r.top-8)}
  if(CD&&!$('card').hidden)bottom=Math.min(bottom,$('card').getBoundingClientRect().top-8);
  const n=clamp(Math.floor((bottom-top+7)/51),1,6);if(n!==U.qMax){U.qMax=n;renderQueue()}}
 function badges(){const os=G('orders')||[],st=(G('stall')||{}).slots||[];
  setBadge('auftraege',os.filter(o=>o&&!o.wait&&o.can).length);setBadge('stand',st.filter(x=>x&&x.sold).length)}
 function setBadge(k,n){if(H['b'+k]===n)return;H['b'+k]=n;const b=document.querySelector(`#dock [data-dock="${k}"] .badge`);if(!b)return;b.hidden=!n;b.textContent=n}
 // Hinweisblase von Heinz
 // Kompakt über dem Dock; klappt nach 9 s zu einem kleinen Heinz-Knopf zusammen (antippen = auf/zu). × pausiert die Tipps
 // 3 Minuten (GAME.tipPause(3)), im Menü lassen sie sich ganz abschalten (GAME.tipsOff). Ohne diese Funktionen pausiert die UI selbst.
 // Figurentexte immer als Dialog: ein neuer Hinweis öffnet einmal das Gesprächsfenster; danach bleibt ein kleiner Heinz-Knopf mit „!“,
 // der den Hinweis erneut als Dialog zeigt. Abschalten im Menü (GAME.tipsOff). Mit Geschichte (GAME.story) übernehmen Szenen/Aufgaben.
 function tipTick(){const el=$('tip');let t=U.tipsOn&&Date.now()>=U.tipPause?G('tip'):null;if(t&&t.task&&!$('story').hidden)t=null;const txt=t&&t.text;
  if(!txt){if(!el.hidden){el.hidden=true;fitQueue()}H.tip=null;return}
  if(H.tip!==txt){H.tip=txt;U.tipId=t.id;U.tipWho=t.who||'heinz';$('tip-txt').textContent=txt;$('tip-use').setAttribute('href','#pf-'+pfId(U.tipWho));tipMini(true);if(el.hidden){el.hidden=false;fitQueue()}U.tipNew=true}
  // Hat gerade jemand geredet, kommt Heinz erst ein paar Sekunden später dazu (vorher lief er Kalle vor die Füße)
  if(DL)U.dlEnde=performance.now();
  if(U.tipNew&&!DL&&!WN&&!CD&&!FS&&!POP.on&&!ED.on&&performance.now()-(U.dlEnde||(U.dlEnde=performance.now()))>9000){U.tipNew=false;const seen=U.tipSeen||(U.tipSeen=new Set());if(!seen.has(txt)){seen.add(txt);tipSay()}}}
 function tipSay(){if(!H.tip)return;onDialog({who:U.tipWho,name:whoName(U.tipWho),lines:H.tip.split(/(?<=[.!?…])\s+(?=\S)/).reduce((a,x)=>{const l=a[a.length-1];if(l&&(l+' '+x).length<=140)a[a.length-1]=l+' '+x;else a.push(x);return a},[]),tip:true})}
 function tipMini(on){U.tipMini=true;$('tip').classList.add('mini');setTimeout(zoneRefresh,40);const b=$('tip-open');if(b)b.setAttribute('aria-label','Hinweis von '+whoName(U.tipWho||'heinz')+' anhören')}
 function tipClose(){if(has(GAME,'tipPause'))G('tipPause',3);else U.tipPause=Date.now()+180000;H.tip=null;$('tip').hidden=true;fitQueue();toast('Heinz meldet sich später wieder.')}
 function tipsSet(on){U.tipsOn=on;if(has(GAME,'tipsOff'))G('tipsOff',!on);else store.set('hof2-tipps',on);U.tipPause=0;H.tip=null;tipTick()}
 function statsTick(){const s=W('stats');if(!s)return;
  if(U.dbg){const d=$('dbg'),t=`${Math.round(s.fps||0)} FPS · ${s.calls} Draw Calls\n${(+s.tris||0).toLocaleString('de-DE')} Dreiecke · ${QN[s.lvl]||s.lvl||''} · PR ${(+s.pr||1).toFixed(2).replace('.',',')}`;if(d.textContent!==t)d.textContent=t}
  if(WN&&WN.kind==='menu'){const set=(id,v)=>{const e=$(id);if(e&&e.textContent!==String(v))e.textContent=v};
   set('st-fps',Math.round(s.fps||0));set('st-calls',s.calls);set('st-tris',fmtK(s.tris));set('st-lvl',QN[s.lvl]||s.lvl||'–');set('st-pr',(+s.pr||1).toFixed(2))}}
 const fmtK=n=>n>=1000?(n/1000).toFixed(n>=100000?0:1).replace('.',',')+' Tsd.':String(n|0);

 // Geschichte: kleines Fähnchen „Kapitel 2 – Der Hof lebt: Repariere die Brücke“ (GAME.story()), antippen = Kapitel-Übersicht
 function storyData(){const d=G('story');if(!d)return null;const ch=chapterOf(d.chapter)||{},t=d.task,task=typeof t==='string'?{text:t}:(t||{});
  let pr=task.progress!=null?task.progress:(d.progress&&d.progress.need!=null?d.progress:null);if(pr&&typeof pr==='object')pr=+pr.need>0?+pr.have/+pr.need:null;else pr=pr==null?null:+pr;
  return{ch,task,pr:pr==null?null:clamp(pr,0,1),raw:d}}
 function storyTick(force){const el=$('story');if(!el)return;const d=storyData();if(!d||!d.task.text){if(!el.hidden){el.hidden=true;zoneRefresh();fitQueue()}return}
  const k=JSON.stringify([d.task.text,d.task.done,d.pr]);if(k===H.story&&!force)return;H.story=k;
  const pg=d.task.progress;$('st-chap').textContent=(d.task.tipp?'Tipp':'Aufgabe')+(pg&&pg.need>1&&!pg.item?` ${Math.min(pg.have,pg.need)}/${pg.need}`:'');$('st-task').textContent=d.task.text;
  const f=$('st-fill');f.parentNode.hidden=d.pr==null;if(d.pr!=null)f.style.width=(d.pr*100).toFixed(0)+'%';el.classList.toggle('done',!!d.task.done);
  if(el.hidden){el.hidden=false;setTimeout(()=>{zoneRefresh();fitQueue()},30)}}
 // Schlafen: Mond-Knopf ab 21 Uhr (bis 5:59), wenn GAME.canSleep es erlaubt; 'sleep' → Abblende „Gute Nacht“ / „Guten Morgen“
 function sleepTick(){const b=$('btn-sleep');if(!b)return;const t=CORE.time(),night=t.hour>=21||t.hour<6,c=night&&has(GAME,'canSleep')?G('canSleep'):null,show=!!(c&&(c.ok||c.show));
  if(b.hidden===show){b.hidden=!show;setTimeout(zoneRefresh,30)}b.classList.toggle('off',!!(c&&!c.ok))}
 function sleepGo(){const c=G('canSleep');if(c&&!c.ok){toast(c.why||'Schlafen geht gerade nicht.','w-mond');return}const r=act(()=>G('sleep'));if(r.ok!==false&&!r.msg&&r.ok)toast('Ab ins Bett …','w-mond')}
 function onSleep(d){const el=$('night'),t=$('nt-txt');closeCard();closeWin();if(GAME.neu&&!G('tut'))CHARS.lagerfeuer(false);if(ED.on)editSet(false);t.textContent='Gute Nacht!';t.previousElementSibling.firstElementChild.setAttribute('href','#w-mond');
  el.className='go';clearTimeout(U.ntT);clearTimeout(U.ntT2);U.ntT=setTimeout(()=>{if(JAHR.faellig()){el.className='';clearTimeout(U.ntT2);hudTick();return}t.textContent='Guten Morgen!';t.previousElementSibling.firstElementChild.setAttribute('href','#w-sonne');el.className='go day'},1500);
  U.ntT2=setTimeout(()=>{el.className='';hudTick()},3000);const kh=OBJ('haus');if(kh&&WORLD.area===kh.area)setTimeout(()=>{if(U.bett&&!DL&&!GE.an)WORLD.nah(null);U.bett=0;if(!DL)WORLD.focus(kh.x,kh.z+4)},1300)}

 /* ---------- HINWEISE ÜBER OBJEKTEN ---------- */
 const MK={},MKL=[];let MV=null;
 function mkGet(id){let m=MK[id];if(m)return m;const el=document.createElement('div');el.className='mk';el.style.display='none';
  el.innerHTML='<div class="mk-in"><div class="mk-c"><svg class="ic" aria-hidden="true"><use href="#i-hand"/></svg><b class="mk-n" hidden></b><svg class="mk-pk" aria-hidden="true"><use href="#i-postkarte"/></svg></div><span class="mk-t" hidden></span><div class="mk-b" hidden><svg class="ic" aria-hidden="true"><use href="#i-uhr"/></svg><b></b><i><u></u></i></div><div class="mk-h" hidden><i><u></u><b></b></i><svg class="ic" aria-hidden="true"><use href="#i-hand"/></svg></div></div>';
  $('marks').appendChild(el);m={id,el,use:el.querySelector('use'),t:el.querySelector('.mk-t'),n:el.querySelector('.mk-n'),c:el.querySelector('.mk-c'),b:el.querySelector('.mk-b'),bt:el.querySelector('.mk-b b'),bu:el.querySelector('.mk-b u'),hb:el.querySelector('.mk-h'),hu:el.querySelector('.mk-h u'),ht:el.querySelector('.mk-h b'),hi:el.querySelector('.mk-h use'),hz:null,bz:null,zahl:1,L:[],key:'',vis:false,d:null,cls:''};
  // Tipp = click auf das Symbol; beginnt dort ein Ziehen, verschiebt WORLD die Karte (WORLD hört dafür auf pointerdown in #marks)
  el.firstElementChild.addEventListener('click',e=>{e.stopPropagation();if(now()-MT.up<400&&(MT.drag||MT.up-MT.t>650))return;markerTap(m)});MK[id]=m;MKL.push(m);return m}
 // Tipp-Regel wie in world.js: Ein click auf ein Symbol zählt nur, wenn der Finger sich höchstens 8 px bewegt hat und kürzer als
 // 650 ms unten war. Sonst war es ein Ziehen der Karte (das Symbol wandert mit und läge beim Loslassen wieder unter dem Finger).
 const MT={x:0,y:0,t:0,up:-1e9,drag:false,id:null};
 function markTrack(){const box=$('marks');
  box.addEventListener('pointerdown',e=>{if(e.isPrimary===false)return;MT.x=e.clientX;MT.y=e.clientY;MT.t=now();MT.drag=false;MT.id=e.pointerId},true);
  addEventListener('pointermove',e=>{if(MT.id===null||e.pointerId!==MT.id||MT.drag)return;if(Math.hypot(e.clientX-MT.x,e.clientY-MT.y)>8)MT.drag=true},true);
  addEventListener('pointerup',e=>{if(e.pointerId!==MT.id)return;if(Math.hypot(e.clientX-MT.x,e.clientY-MT.y)>8)MT.drag=true;MT.up=now();MT.id=null},true);
  addEventListener('pointercancel',()=>{MT.drag=true;MT.up=now();MT.id=null},true)}
 function mkIds(){const a=objList().map(o=>o.id);for(const n of DATA.npcs||[])a.push('npc:'+n.id);if(GAME.hundFund)a.push('hund');if(GAME.grossFuell)a.push('gross');if(RAST.an())for(let i=0;i<6;i++)a.push('rast:'+i);return a}
 /* SYMBOLE A (am 24.12.2026 von Bastian abgenommen): Sprechblase mit der Ware, nur wenn etwas fertig ist.
    Keine Erinnerung an leere Felder, hungrige Tiere, Baustellen oder Ruinen. Rücken gleiche Symbole beim Herauszoomen übereinander, bleibt eins mit Anzahl. */
 const SYMJA=/^(harke|hand|taler|auftrag|reden|pfote|warte|kiste)$/;
 const symZeigt=d=>d.icon==='warte'||d.ready&&SYMJA.test(d.icon);
 /* AUSBAU-SCHILD (Wunsch vom 24.12.2026): Uhr, Restzeit und Balken über dem Gebäude, solange dort gebaut, repariert oder ausgebaut wird. Nie für Waren. Ist dort auch etwas fertig, steht die Sprechblase darüber. */
 const BAUZ={icon:'bauzeit',text:null,ready:false};
 function bauSchild(m,z){if(!z){if(m.bz!==null){m.bz=null;m.b.hidden=true;m.c.hidden=false}return}m.c.hidden=m.d===BAUZ;const t=fmtR(Math.max(1,z.rest));if(m.bz!==t){m.bz=t;m.b.hidden=false;m.bt.textContent=t}m.bu.style.transform='scaleX('+z.teil.toFixed(3)+')'}
 /* HERSTELLUNGSLEISTE (Bastian, 27.12.2026: „eine kleine Leiste über dem Gebäude, klar anders als die Bauleiste“): dunkle Leiste mit der Ware. Seit (97) steht die Restzeit klein darin („so dass es nicht nervt“): nur Stunden oder Minuten, nie laufende Sekunden */
 const grobT=s=>s<60?'gleich':s<3600?Math.ceil(s/60)+' Min':s<36e3&&s%3600>=1800?(Math.floor(s/1800)/2+'').replace('.',',')+' Std':Math.round(s/3600)+' Std';
 const HERZ={icon:'herstellung',text:null,ready:false};
 function herSchild(m,z){const da=m.d===HERZ&&!!z;if(!da){if(m.hz!==null){m.hz=null;m.hb.hidden=true}return}m.c.hidden=true;if(m.hz!==z.item){m.hz=z.item;m.hb.hidden=false;m.hi.setAttribute('href','#'+symFor(z.item))}const t=grobT(z.rest);if(m.hr!==t){m.hr=t;m.ht.textContent=t}m.hu.style.transform='scaleX('+(.2+.8*z.teil).toFixed(3)+')'}   // das linke Fünftel liegt unter dem Warenbild
 const EDMK={icon:'move',text:null,ready:false},SEEN=new Set();
 function markerData(){if(!U.ids)U.ids=mkIds();SEEN.clear();
  for(const id of U.ids){SEEN.add(id);let d;if(ED.on){const o=isNpc(id)?null:OBJ(id);d=o&&o.movable?EDMK:null}else d=G('tut')&&(isNpc(id)||(OBJ(id)||{}).type!=='feld')?null:G('marker',id);if(d&&d!==EDMK&&!symZeigt(d))d=null;
   const bz=ED.on||isNpc(id)?null:G('bauRest',id);if(bz&&!d)d=BAUZ;const hz=ED.on||d||isNpc(id)?null:G('herRest',id);if(hz)d=HERZ;
   let m=MK[id];if(!d){if(m)m.d=null;continue}if(!m)m=mkGet(id);m.d=d;m.c.hidden=d===BAUZ;bauSchild(m,bz);herSchild(m,hz);
   const sym=markSym(d),key=sym+'|'+(d.text||'')+'|'+(d.ready?1:0)+(d.karte?'k':'');if(key===m.key)continue;m.key=key;
   m.use.setAttribute('href','#'+sym);m.t.hidden=!d.text;if(d.text)m.t.textContent=d.text;
   const cls='mk'+(d.ready?' rdy':'')+(d.icon==='lock'?' lock':'')+(d.icon==='zzz'?' zzz':'')+(d.karte?' kart':'')+(d.icon==='move'?' mv':'');if(cls!==m.cls){m.cls=cls;m.el.className=cls}}
  for(const m of MKL)if(!SEEN.has(m.id))m.d=null}
 function markSym(d){const i=d.icon;if(i==='hand'&&d.item)return symFor(d.item);if(d.bau)return'i-uhr';if((i==='uhr'||i==='ofen'||i==='warte')&&d.item&&i!=='warte')return symFor(d.item);
  if(i==='hand'||i==='lock'||i==='zzz'||i==='warte'||i==='move')return{hand:'i-hand',lock:'i-schloss',zzz:'i-zzz',warte:'i-warte',move:'i-verschieben'}[i];return symFor(i||'hand')}
 // Größe folgt dem Zoom, Schlösser verschwinden beim Herauszoomen, Überlappungen werden nach Wichtigkeit aufgelöst
 // (bereit > Zeit/Warten > Schlaf > Schloss), nichts unter Dock und HUD. Keine neuen Objekte je Bild (außer transform-Text).
 const PO={x:0,y:0,on:false},PO2={x:0,y:0,on:false},ZM={rc:null,pl:null,nd:null,c:null,d:null,s:1,ppm:16},ZONES=[],ACC=[];
 function prio(d){return d.ready?3:d.icon==='lock'?0:d.icon==='zzz'?1:2}
 function zoneRefresh(){ZONES.length=0;const add=el=>{if(!el||el.hidden)return;const r=el.getBoundingClientRect();if(r.width>2&&r.height>2&&getComputedStyle(el).opacity>.05)ZONES.push(r)};
  add($('hudL'));add($('tip'));add($('editbar'));add($('btn-edit'));add($('btn-sleep'));for(const e of document.querySelectorAll('#hudR>.hrow,#hudR>.t-cap,#queue .qi'))add(e);if(!body().classList.contains('card-open'))add($('dock'))}
 function zoomScale(){const Z=ZM;if(!Z.rc){Z.rc=new THREE.Raycaster();Z.pl=new THREE.Plane(new THREE.Vector3(0,1,0),0);Z.nd=new THREE.Vector2();Z.c=new THREE.Vector3();Z.d=new THREE.Vector3()}
  Z.nd.set(0,0);Z.rc.setFromCamera(Z.nd,WORLD.camera);if(!Z.rc.ray.intersectPlane(Z.pl,Z.c))return Z.s;
  const a=WORLD.project(Z.c,PO);const ax=a.x,ay=a.y;Z.d.copy(Z.c);Z.d.x+=4;const b=WORLD.project(Z.d,PO2);Z.ppm=Math.hypot(b.x-ax,b.y-ay)/4;
  Z.s=clamp(Z.ppm/15,.64,1);return Z.s}
 function posMarkers(){if(!MV)MV=new THREE.Vector3();const area=WORLD.area,sc=zoomScale(),hideLock=ZM.ppm<14,H0=innerHeight,off=!!ED.P;let na=0;
  for(const m of MKL){m.cand=false;if(off||!m.d||(hideLock&&m.d.icon==='lock'))continue;let a=null;
   if(isNpc(m.id)){const p=typeof CHARS!=='undefined'&&CHARS.npcPos?CHARS.npcPos(m.id.slice(4)):null;
    if(p&&(!p.area||p.area===area)){a=WORLD.anchor?WORLD.anchor(m.id):null;
     if(!a){const x=Array.isArray(p)?p[0]:p.x,z=Array.isArray(p)?p[1]:p.z;if(typeof x==='number'){MV.set(x,typeof p.top==='number'?p.top:2.9*(+(CHARS.scale||1)),z);a=MV}}}}
   else if(m.id.startsWith('rast:')){const p=RAST.ortP(+m.id.slice(5));if(p&&area==='hof'){MV.set(p[0],p[1],p[2]);a=MV}}
   else if(m.id==='gross'){const p=GROSS.ort();if(p&&area==='hof'){MV.set(p[0],p[1],p[2]);a=MV}}
   else if(m.id==='hund'){const p=CHARS.hundOrt();if(p&&p.area===area){MV.set(p.x,p.y,p.z);a=MV}}
   else{const o=OBJ(m.id);if(o&&o.area===area){a=WORLD.anchor(m.id);if(!a&&typeof o.x==='number'){MV.set(o.x,Math.min(+o.h||2,5)+.7,o.z);a=MV}if(a&&(m.d===BAUZ||m.d===HERZ)){const h=WORLD.oben(m.id);if(h)a=MV.set(a.x,h+.25,a.z)}}}
   if(!a)continue;const p=WORLD.project(a,PO);if(!p||!p.on||p.y<24||p.y>H0+30)continue;
   const w=(m.bz?86:m.d===HERZ?74:40)*sc,h=(m.d===BAUZ?36:m.d===HERZ?26:m.bz?84:m.d.text?62:44)*sc,x0=p.x-w/2,y0=p.y-h;let hit=false;
   for(const z of ZONES)if(x0<z.right&&x0+w>z.left&&y0<z.bottom&&p.y>z.top+6){hit=true;break}if(hit)continue;
   m.cand=true;m.px=p.x;m.py=p.y;m.w=w;m.h=h;m.pr=prio(m.d)}
  for(let pr=3;pr>=0;pr--)for(const m of MKL){if(!m.cand||m.pr!==pr)continue;let hit=false,hitM=null;
   for(let i=0;i<na;i++){const o=ACC[i];if(Math.abs(o.px-m.px)<(o.w+m.w)*.45&&m.py-m.h<o.py-4&&o.py-o.h<m.py-4){hit=true;hitM=o;break}}
   if(hit){m.cand=false;if(hitM&&hitM.key===m.key&&m.d!==BAUZ&&m.d!==HERZ&&!isNpc(m.id))hitM.L.push(m.id);continue}m.L.length=0;ACC[na++]=m}
  for(const m of MKL){const show=m.cand;
   if(show){const x=Math.round(m.px*2)/2,y=Math.round(m.py*2)/2;if(x!==m.lx||y!==m.ly||sc!==m.ls){m.lx=x;m.ly=y;m.ls=sc;m.el.style.transform='translate3d('+x+'px,'+y+'px,0) scale('+sc.toFixed(3)+')'}}
   const zz=show?m.L.length+1:1;if(zz!==m.zahl){m.zahl=zz;m.n.hidden=zz<2;m.n.textContent=zz}
   if(show!==m.vis){m.vis=show;m.el.style.display=show?'':'none'}}}
 function markerTap(m){const d=m.d||{};if(ED.on){if(!ED.P&&!isNpc(m.id))startMove(m.id);return}
  if(d.ready&&(d.icon==='hand'||d.icon==='fisch'||d.icon==='reden')){const c=G('card',m.id),a=c&&(c.actions||[]).find(x=>x.enabled!==false&&!x.panel&&!x.choose);
   if(a){act(()=>G('enqueue',m.id,a.key));for(const id of m.L.slice(0,4)){const k=G('card',id),b=k&&(k.actions||[]).find(x=>x.key===a.key&&x.enabled!==false);if(b)G('enqueue',id,b.key,{silent:true})}return}}
  CORE.emit('pick',{id:m.id})}

 /* ---------- SCHWEBENDE ZAHLEN ---------- */
 const FL=[];let flI=0;
 function buildFloats(){const box=$('floats');for(let i=0;i<14;i++){const el=document.createElement('div');el.className='fl';el.innerHTML='<div class="fl-in"></div>';box.appendChild(el);
  FL.push({el,inn:el.firstElementChild,v:new THREE.Vector3(),t:-1e9,on:false,sx:null})}}
 /* WAREN FLIEGEN IN DIE SCHEUNE (Wunsch vom 24.12.2026): Was man einsammelt, springt heraus und fliegt wie die XP-Sterne zum Scheunen-Schild.
    Das Schild zählt erst hoch, wenn die Ware ankommt; dabei hüpft es. WF.offen = was noch unterwegs ist */
 const WF={offen:0,L:[],raf:0,combo:0,ct:0,v:null};
 /* Große Waren mit Namen, die sich kaum drehen, mit Leuchtspur wie bei den Sternen und Aufblitzen an der Scheune */
 const warenName=(k,n)=>{if(k==='stein'&&n===1)return'Stein';const z=(DATA.zeug||{})[k];return z?n>1?z.many:z.name:itemName(k)};
 function warenFunke(x,y){const e=document.createElement('s');e.style.left=(x+(Math.random()-.5)*16).toFixed(0)+'px';e.style.top=(y+(Math.random()-.5)*16).toFixed(0)+'px';$('warenflug').appendChild(e);setTimeout(()=>e.remove(),520)}
 function warenBlitz(Z){const f=document.createElement('u');f.style.left=Z[0]+'px';f.style.top=Z[1]+'px';$('warenflug').appendChild(f);setTimeout(()=>f.remove(),420)}
 function warenFlug(d){const m=/^\+(\d+)/.exec(d.text||''),k=d.icon;if(!m||!(DATA.items[k]||(DATA.zeug||{})[k]))return false;
  const Z=scheuneZiel();if(!Z)return false;let x=innerWidth/2,y=innerHeight*.45;if(typeof d.x==='number'){const p=WORLD.project((WF.v||(WF.v=new THREE.Vector3())).set(d.x,(d.y||1.5)-.2,d.z),PO);if(p){x=clamp(p.x,30,innerWidth-30);y=clamp(p.y,60,innerHeight-60)}}
  x=clamp(x,120,innerWidth-120);y=clamp(y,120,innerHeight-80);
  const box=flugBox();
  const n=+m[1],s=Math.max(1,Math.min(6,n)),t=now(),z=document.createElement('b');z.className='wfz';z.textContent='+'+n+' '+warenName(k,n);z.style.left=x+'px';z.style.top=(y+44)+'px';box.appendChild(z);setTimeout(()=>z.remove(),1700);
  for(let i=0;i<s;i++){const e=document.createElement('i');e.innerHTML=ic(symFor(k));box.appendChild(e);const a=-Math.PI/2+(i-(s-1)/2)*(s>4?.55:.72)+(Math.random()-.5)*.25,r=s===1?46:74+(i%2)*26;
   WF.L.push({e,x,y,bx:x+Math.cos(a)*r,by:y+Math.sin(a)*r*.8,t:t+i*45,flug:.95+i*.12,dau:.8,g:n/s,ph:i*1.3,fu:0})}
  WF.offen+=n;if(!WF.raf)WF.raf=requestAnimationFrame(warenLauf);return true}
 // Taler fliegen genauso, aber oben in die Taler-Anzeige. Quelle ist immer der Kontostand selbst: Kommt irgendwo etwas dazu, sieht man es
 const MZ={ort:null,ot:0,war:null,offen:0,t:0};
 const talerZiel=()=>{const q=document.querySelector('.t-coin .ic'),r=q&&q.getBoundingClientRect();return r&&r.width?[r.left+r.width/2,r.top+r.height/2]:null};
 function talerMehr(){const c=hud().coins,w=MZ.war;MZ.war=c;if(w==null||c<=w){if(c<w)MZ.offen=Math.min(MZ.offen,c);return}MZ.neu=(MZ.neu||0)+c-w;MZ.offen+=c-w;clearTimeout(MZ.t);MZ.t=setTimeout(talerFlug,0)}
 function talerFlug(){const n=MZ.neu||0;MZ.neu=0;if(!n)return;const Z=talerZiel(),d=MZ.ort&&now()-MZ.ot<400?MZ.ort:null;MZ.ort=null;if(!Z||matchMedia('(prefers-reduced-motion:reduce)').matches){MZ.offen=Math.max(0,MZ.offen-n);hudTick();return}
  let x=innerWidth/2,y=innerHeight*.5,p=null;if(WN&&U.tx!=null&&!d){x=U.tx;y=U.ty}else{const a=d&&typeof d.x==='number'?[d.x,(d.y||1.5)-.2,d.z]:null,o=!a&&typeof CHARS!=='undefined'&&CHARS.ort?CHARS.ort():null;if(a||o)p=WORLD.project((WF.v||(WF.v=new THREE.Vector3())).set(...(a||[o[0],1.5,o[1]])),PO);if(p){x=p.x;y=p.y}}
  x=clamp(x,120,innerWidth-120);y=clamp(y,130,innerHeight-80);const box=flugBox(),s=Math.max(1,Math.min(8,Math.ceil(n/2))),t=now(),z=document.createElement('b');z.className='wfz wft';z.textContent='+'+fmtN(n)+' Taler';z.style.left=x+'px';z.style.top=(y+44)+'px';box.appendChild(z);setTimeout(()=>z.remove(),1700);
  for(let i=0;i<s;i++){const e=document.createElement('i');e.className='mz';e.innerHTML=ic('i-taler');box.appendChild(e);const a=-Math.PI/2+(i-(s-1)/2)*(s>4?.5:.66)+(Math.random()-.5)*.25,r=s===1?46:66+(i%2)*26;
   WF.L.push({e,x,y,bx:x+Math.cos(a)*r,by:y+Math.sin(a)*r*.8,t:t+i*45,flug:.95+i*.1,dau:.8,g:n/s,ph:i*1.3,fu:0,mz:1})}
  if(!WF.raf)WF.raf=requestAnimationFrame(warenLauf)}
 function talerDa(g){MZ.offen=Math.max(0,MZ.offen-g);if(MZ.offen<.01)MZ.offen=0;const n=now();WF.combo=n-WF.ct<450?WF.combo+1:0;WF.ct=n;if(typeof LIFE!=='undefined')LIFE.play('muenze',WF.combo);const e=document.querySelector('.t-coin');if(e){e.classList.remove('hupf');void e.offsetWidth;e.classList.add('hupf')}hudTick()}
 const flugBox=()=>{let b=$('warenflug');if(!b){b=document.createElement('div');b.id='warenflug';document.body.appendChild(b)}return b};
 function scheuneZiel(){const q=document.querySelector('#btn-cap .ic'),r=q&&q.getBoundingClientRect();return r&&r.width?[r.left+r.width/2,r.top+r.height/2]:null}
 function warenLauf(){const t=now(),ZS=scheuneZiel()||[innerWidth-60,90],ZT=talerZiel()||[innerWidth/2,30];WF.L=WF.L.filter(s=>{const Z=s.mz?ZT:ZS,u=(t-s.t)/1000;if(u<0){s.e.style.opacity=0;return true}let x,y,k;
   if(u<s.flug){const v=Math.min(1,u/.3),w=1-Math.pow(1-v,3),f=Math.max(0,u-.3);x=s.x+(s.bx-s.x)*w;y=s.y+(s.by-s.y)*w-Math.abs(Math.sin(f*8))*5*Math.exp(-f*3);k=.3+.85*w+.22*Math.sin(v*Math.PI)}
   else{const v=Math.min(1,(u-s.flug)/s.dau),w=v*v*(3-2*v)*.5+v*v*v*.5,cx=s.bx+(Z[0]-s.bx)*.35,cy=Math.min(s.by,Z[1])-30;x=(1-w)*(1-w)*s.bx+2*w*(1-w)*cx+w*w*Z[0];y=(1-w)*(1-w)*s.by+2*w*(1-w)*cy+w*w*Z[1];k=1.15-.6*w*w;if(t-s.fu>55&&v<.92){s.fu=t;warenFunke(x,y)}if(v>=1){s.e.remove();warenBlitz(Z);if(s.mz)talerDa(s.g);else warenDa(s.g);return false}}
   s.e.style.opacity=1;s.e.style.transform=`translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) rotate(${(Math.sin(u*5+s.ph)*9).toFixed(1)}deg) scale(${k.toFixed(3)})`;return true});if(WF.L.length)WF.raf=requestAnimationFrame(warenLauf);else{WF.raf=0;WF.offen=0;hudTick()}}
 function warenDa(g){WF.offen=Math.max(0,WF.offen-g);const n=now();WF.combo=n-WF.ct<450?WF.combo+1:0;WF.ct=n;if(typeof LIFE!=='undefined')LIFE.play('tipp');const e=$('btn-cap');e.classList.remove('hupf');void e.offsetWidth;e.classList.add('hupf');hudTick()}
 // Ein neuer Stern springt über dem Gebäude auf, dazu ein Satz, was er bringt
 function sternFeier(d){const o=OBJ(d.id);LIFE.play('stern');toast(`${d.title}: Stern in ${d.name}!`,'i-mst');if(!o||o.area!==WORLD.area||WN)return;const p=WORLD.project(new THREE.Vector3(o.x,Math.min(o.h||2,5)*.75,o.z)),e=document.createElement('div');if(p.x<0||p.x>innerWidth||p.y<0||p.y>innerHeight)return;e.className='sfei m'+d.st;e.style.transform=`translate(${p.x.toFixed(0)}px,${p.y.toFixed(0)}px)`;let h=ic('i-mst');for(let i=0;i<12;i++){const a=i*.5236,r=70+20*(i%3);h+=`<u style="--x:${(Math.cos(a)*r).toFixed(0)}px;--y:${(Math.sin(a)*r).toFixed(0)}px"></u>`}e.innerHTML=h;document.body.appendChild(e);setTimeout(()=>e.remove(),2400)}
 function onFloat(d){if(!d||!FL.length)return;if(warenFlug(d))return;if(d.icon==='taler'&&/^\+\d/.test(d.text||'')){MZ.ort=d;MZ.ot=now();return}   // die Taler fliegen, sobald sie gezählt sind: talerMehr
 const f=FL[flI++%FL.length];
  f.inn.innerHTML=(d.icon?icon(d.icon):'')+`<span>${esc(d.text??'')}</span>`;
  if(typeof d.x==='number'&&typeof d.z==='number'){f.v.set(d.x,+pick(d.y,1.5),d.z);f.sx=null}else f.sx=[pick(d.sx,innerWidth/2),pick(d.sy,innerHeight*.45)];
  f.t=now();f.on=true;f.el.classList.remove('go');void f.el.offsetWidth;f.el.classList.add('go');floatPos(f)}
 function floatPos(f){let x,y;if(f.sx){x=f.sx[0];y=f.sx[1]}else{const p=WORLD.project(f.v,PO);if(!p)return;x=p.x;y=p.y}f.el.style.transform=`translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`}
 /* ---------- ERFAHRUNG FLIEGT IN DIE LEISTE ----------
    Sterne springen aus dem Ding heraus, ziehen im Bogen zur Level-Leiste und füllen sie Stück für Stück. Bis der letzte da ist, zeigt die Leiste den alten Stand. */
 const XF={offen:0,zeig:null,L:[],warte:[],raf:0,combo:0,ct:0};
 function xpFlug(d){if(!d||!(d.n>0))return;const h=hud();if(!XF.offen||!XF.zeig)XF.zeig={lv:h.lv,xp:h.xp,need:h.need};
  let x=innerWidth/2,y=innerHeight*.45;if(WN&&U.tx!=null){x=U.tx;y=U.ty}else if(typeof d.x==='number'){const p=WORLD.project((XF.v||(XF.v=new THREE.Vector3())).set(d.x,(d.y||1.5)+.3,d.z),PO);if(p){x=clamp(p.x,30,innerWidth-30);y=clamp(p.y,60,innerHeight-60)}}
  let box=$('xpflug');if(!box){box=document.createElement('div');box.id='xpflug';document.body.appendChild(box)}
  const k=Math.max(1,Math.min(10,Math.round(d.n))),t=now(),ruhig=matchMedia('(prefers-reduced-motion:reduce)').matches;
  const z=document.createElement('b');z.className='xpz';z.innerHTML='+'+fmtN(d.n)+'<em>XP</em>';z.style.left=x+'px';z.style.top=(y-34)+'px';if(!(DL&&DL.ge)){box.appendChild(z);setTimeout(()=>z.remove(),1500)}
  for(let i=0;i<k;i++){const e=document.createElement('i');e.innerHTML=ic('i-stern');box.appendChild(e);const a=-Math.PI/2+(i-(k-1)/2)*(k>6?.62:.8)+(Math.random()-.5)*.3,r=(k===1?26:34+20*Math.random())*(d.n>9?1.25:1);
   XF.L.push({e,x,y,bx:x+Math.cos(a)*r,by:y+Math.sin(a)*r*.85,t:t+i*(ruhig?0:26),flug:.36+i*.075,dau:.62+Math.random()*.1,dreh:(i%2?1:-1)*(200+Math.random()*160),g:d.n/k,s:(d.n>=10?1.12:1)*(.9+Math.random()*.25)})}
  XF.offen+=d.n;if(!XF.raf)XF.raf=requestAnimationFrame(xpLauf)}
 function xpZiel(){const q=document.querySelector('.t-lv .ic');const r=q&&q.getBoundingClientRect();return r&&r.width?[r.left+r.width/2,r.top+r.height/2]:[80,60]}
 function xpLauf(){const t=now(),Z=xpZiel();XF.L=XF.L.filter(s=>{const u=(t-s.t)/1000;if(u<0){s.e.style.opacity=0;return true}let x,y,k,op=1;
   if(u<s.flug){const v=u/.34,w=v>=1?1:1-Math.pow(1-v,3);x=s.x+(s.bx-s.x)*w;y=s.y+(s.by-s.y)*w+(v>1?Math.sin((u-.34)*9)*2:0);k=v<1?.2+1.0*w+.25*Math.sin(Math.min(1,v)*Math.PI):1.2}
   else{const v=Math.min(1,(u-s.flug)/s.dau),w=v*v*(3-2*v)*.55+v*v*v*.45,cx=(s.bx+Z[0])/2+(s.by-Z[1])*.22,cy=Math.min(s.by,Z[1]+40)+(s.by-Z[1])*.12;x=(1-w)*(1-w)*s.bx+2*w*(1-w)*cx+w*w*Z[0];y=(1-w)*(1-w)*s.by+2*w*(1-w)*cy+w*w*Z[1];k=1.2-.45*w;if(v>=1){s.e.remove();xpDa(s.g,Z);return false}}
   s.e.style.opacity=op;s.e.style.transform=`translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) rotate(${(s.dreh*Math.min(1,u*.9)).toFixed(0)}deg) scale(${(k*s.s).toFixed(3)})`;return true});
  XF.raf=XF.L.length?requestAnimationFrame(xpLauf):0}
 // Zähler an der Leiste: zählt mit jedem Stern hoch, bis alles angekommen ist, und bleibt dann noch kurz stehen
 function xpZahl(g){const q=document.querySelector('.t-lv'),r=q&&q.getBoundingClientRect();if(!r||!r.width)return;let e=$('xpzahl');if(!e){e=document.createElement('b');e.id='xpzahl';document.body.appendChild(e)}
  XF.sum=(XF.zAn?XF.sum:0)+g;XF.zAn=1;e.innerHTML=ic('i-stern')+'+'+fmtN(Math.max(1,Math.round(XF.sum)))+' XP';const b=(document.querySelector('.t-lv .hx-b')||q).getBoundingClientRect();e.style.left=(b.right+9)+'px';e.style.top=(b.top+b.height/2)+'px';e.className='an';void e.offsetWidth;e.className='an hupf';clearTimeout(XF.zt);XF.zt=setTimeout(()=>{e.className='';XF.zAn=0},XF.offen>.01?4000:1700)}
 function xpDa(g,Z){const h=hud(),q=XF.zeig;XF.offen-=g;if(q){q.xp+=g;if(q.xp>=q.need-.001){q.xp-=q.need;if(q.lv<h.lv)q.lv++;q.need=h.need}}
  const n=now();XF.combo=n-XF.ct<450?XF.combo+1:0;XF.ct=n;if(typeof LIFE!=='undefined')LIFE.play('xp',XF.combo);xpZahl(g);const e=document.querySelector('.t-lv');if(e){e.classList.remove('hupf');void e.offsetWidth;e.classList.add('hupf')}
  const f=document.createElement('u');f.style.left=Z[0]+'px';f.style.top=Z[1]+'px';$('xpflug').appendChild(f);setTimeout(()=>f.remove(),420);
  if(XF.offen<.01){XF.offen=0;XF.zeig=null;const L=XF.warte.splice(0);if(L.length)setTimeout(()=>L.forEach(q=>q()),260)}hudTick()}
 // Feier zum neuen Level erst, wenn die Leiste voll ist
 const nachXp=f=>XF.offen>0?XF.warte.push(f):f();
 function floatsTick(n){for(const f of FL)if(f.on){if(n-f.t>1600)f.on=false;else floatPos(f)}}

 /* ---------- OBJEKTKARTE ---------- */
 let CD=null;
 const PANELS={orders:'orders',brett:'orders',auftraege:'orders',stall:'stall',stand:'stall',lager:'lager',speicher:'lager',shop:'shop',rathaus:'rathaus',invest:'rathaus',wahl:'rathaus',geschichte:'story',story:'story'};
 function onPick(e){const id=e&&e.id;if(!id||DL||FS||POP.on)return;
  if(id==='hund'){if(ED.on)return;const f=G('hundFund');if(f&&!f.ok)toast(f.msg);CHARS.hundStreicheln();return}   // nur Herzen und ein Kunststück, keine Meldung (Wunsch vom 23.12.2026)

  if(isNpc(id)&&BESUCH.istGast(id.slice(4))){if(!ED.on)BESUCH.tipp(id.slice(4));return}
  if(id==='gross'){if(!ED.on)openWin('gross');return}if(id.startsWith('rast:')){if(!ED.on)openCard('rastplatz');return}
  if(id==='glocke'){if(!ED.on)HEINZ.tipp();return}if(id.startsWith('bau:')){if(!ED.on)BAUSPIEL.da()||BAUSPIEL.da(1)?BAUSPIEL.tipp(+id.slice(4)):WPLATZ.tipp(+id.slice(4));return}
  if(id.startsWith('wu:')){if(!ED.on)WUNDER.tipp(id);return}
  if(id==='sm:haufen'){if(!ED.on)SCHNEEMANN.tipp(id);return}
  if(id.startsWith('wt:')){if(!ED.on)FORST.tipp(id);return}   // Waldtier reagiert, keine Meldung
  if(id.startsWith('hi:')){if(ED.on)return;const h=WORLD.hindernis(id);if(h&&!GAME.tutDarf(/^(unkraut|distel|busch1)$/.test(h.art)?'kraut':h.art==='kiesel'?'kiesel':'hi')){tutNein();return}rmAuf(id);return}rmZu();
  if(TB[id]&&ED.on){toast('Das bleibt hier stehen.');return}
  if(id==='brunnen'&&WORLD.brunnen()===3)WORLD.brunnenTipp();   // der Eimer geht hinunter und kommt voll wieder hoch, dazu öffnet sich die Karte
  if(ED.on){if(!ED.P&&!isNpc(id))startMove(id);return}
  const o=OBJ(id),ty=o&&o.type,ok=objState(id)==='ok';if(G('tut')&&GAME.tutGuck(id))return;if(G('tut')&&!(ty&&GAME.tutDarf(ty,ty==='weg'?'reisen':null,id))){tutNein();return}
  if(ty==='hundehuette'&&ok&&!GAME.admin&&!G('hund')){openWin('hund');return}   // Hundewahl weggeklickt? Ein Tipp auf die Hütte holt sie zurück
  if(ty==='d_mein'){SCHNEEMANN.tipp(id);return}
  if(ty==='brett'&&ok){openWin('orders');return}if(ty==='ladestelle'&&ok&&G('gross')){openWin('gross');return}if(ty==='stand'&&ok){openWin('stall');return}if(ty==='lager'&&ok){openWin('lager');return}
  if((id==='baeckerei'||id==='kneipe')&&has(GAME,'project')){const pj=G('project',id);if(pj&&!pj.done&&pj.state!=='done'){openWin('project',{id});return}}
  if(id==='rathaus'&&has(GAME,'mayor')&&(G('mayor')||{}).is){openWin('rathaus');return}
  openCard(id)}
 /* ---------- PFEIL UND EINFÜHRUNG ----------
    Ein Pfeil hüpft über dem, was Heinz meint (GAME.pfeil), oder zeigt auf den Knopf, der dafür gedrückt werden muss. Liegt das Ziel außerhalb des Bildes, zeigt er vom Rand aus dorthin. */
 const PFL={el:null,z:null,t:0,v:null,L:[]};
 function tutNein(){toast(G('tutHilfe'));const z=PFL.el;if(z){z.classList.remove('nein');void z.offsetWidth;z.classList.add('nein')}}
 const pfSicht=h=>{const p=WORLD.project((PFL.w||(PFL.w=new THREE.Vector3())).set(h.x,1,h.z),PO);return p.on&&p.x>innerWidth*.12&&p.x<innerWidth*.9&&p.y>95&&p.y<innerHeight-60};
 function pfeilWahl(){const q=DL||POP.on||FS||ED.on||body().classList.contains('reise')?null:G('pfeil');PFL.z=null;if(!q||!q.ziel)return;const z=q.ziel;
  if(WN){const b=WN.kind==='orders'?document.querySelector((G('tut')||{}).schritt==='ausbau'?'#wins [data-up="brett"]:not(.off)':'#wins [data-a="deliver"]:not(.off)'):null;if(b){if(PFL.roll!==b){PFL.roll=b;b.scrollIntoView({block:'nearest'})}PFL.z={dom:b}}else if(WN.kind!=='orders'&&G('tut')){const x=document.querySelector('#wins .xbtn');if(x)PFL.z={dom:x}}return}
  if(CD){if(CD.id===z){const b=document.querySelector('#card-in .cd-acts .btn-g:not(.off),#card-in .seeds .sd:not(.off)');if(b)PFL.z={dom:b}}else if(G('tut')){const b=document.querySelector('#card-in .cd-x');if(b)PFL.z={dom:b}}return}   // falsche Karte offen: Pfeil zeigt auf das Kreuz
  if(z.startsWith('dock:')){PFL.z={dom:document.querySelector(`#dock [data-dock="${z.slice(5)}"]`)};return}
  if(z==='kraut'||z==='kiesel'){const kr=id=>{const h=WORLD.hindernis(id);return h&&(z==='kiesel'?h.art==='kiesel':/^(unkraut|distel|busch1)$/.test(h.art))},T=G('tut'),gew=(RW.id?1:0)+RW.L.length;if(RM.el||T&&T.kraut-gew<=0)return;   // Bastian, 27.12.2026: „Der Pfeil sollte verschwinden wenn man es ausgewählt hat“, aber auch: „Es gibt gar keine Pfeile mehr beim Büschel rusreißen“. Er springt sofort zum nächsten, bis genug ausgewählt sind
   const hw=RW.L[RW.L.length-1]||RW.id,hq=hw&&WORLD.hindernis(hw),a=hq?[hq.x,hq.z]:CHARS.ort()||[0,0],frei=id=>RW.id!==id&&!RW.L.includes(id),nah=h=>Math.hypot(h.x-a[0],h.z-a[1])<7.5;let b=null,bd=1e9;   // gemessen wird von dort, wo die Figur gleich steht: Die Kamera kommt ja mit
   // Der Pfeil bleibt bei seinem Büschel. Er nimmt eins, das man sieht: nah bei der Figur, nicht hinter einem Baum, nicht links oben unter der Aufgabentafel und nicht das hohe Unkraut, das die Schere braucht
   if(PFL.kr&&frei(PFL.kr)&&kr(PFL.kr)&&(nah(WORLD.hindernis(PFL.kr))||pfSicht(WORLD.hindernis(PFL.kr)))){b=WORLD.hindernis(PFL.kr);b._id=PFL.kr}else{const V=GAME.objects().filter(o=>o.area==='hof'&&(o.h||0)>2).concat(WORLD.hindernisse().map(id=>WORLD.hindernis(id)).filter(h=>h&&(h.h||0)>2.2));
    for(const id of WORLD.hindernisse()){if(!kr(id)||!frei(id))continue;const h=WORLD.hindernis(id),d=Math.hypot(h.x-a[0],h.z-a[1])+(nah(h)||pfSicht(h)?0:30)+(h.gross?60:0)+(h.x<a[0]-2.5&&h.z<a[1]+.5?z==='kiesel'?22:9:0)+(V.some(q=>Math.abs(q.x-h.x)<(q.w||2)/2+1.3&&q.z>h.z-.5&&q.z-h.z<(q.d||2)/2+4.5)?40:0);if(d<bd){bd=d;b=h;b._id=id}}PFL.kr=b&&b._id}if(b)PFL.z={id:b._id,x:b.x,y:Math.min(b.h||1,2)+.5,z:b.z,area:'hof'};return}
  if(z.startsWith('hi:')){if(RM.id===z||RW.id===z||RW.L.includes(z))return;const h=WORLD.hindernis(z);if(h)PFL.z={id:z,x:h.x,y:Math.min(h.h||1,2.5)+.5,z:h.z,area:'hof'};return}
  const o=OBJ(z);if(o)PFL.z={id:o.id,nah:(o.d||2)<2.2?Math.max(.9,(o.d||1)/2+.5):0,x:o.x,y:o.state==='ok'&&o.type==='feld'?1.4:o.state==='ruine'&&o.type==='brunnen'?1.7:Math.min(o.h||2,6)+.6,z:o.z,area:o.area}}
 // Einführung: Die Kamera zeigt jedes neue Ziel einmal, mit der Figur im Bild
 function schwenk(){const T=G('tut'),Z=PFL.z;if(!T||!T.tun||!Z||Z.dom||Z.area!==WORLD.area||GAME.queue.length||CHARS.beschaeftigt())return;const k=T.schritt+Z.area+Math.round(Z.x)+'|'+Math.round(Z.z);if(PFL.sk===k)return;PFL.sk=k;if(/^(kraut|steine)$/.test(T.schritt)&&pfSicht(Z)&&!PFL.zu)return;geWeit();const a=CHARS.ort();if(!a){WORLD.focus(Z.x,Z.z+2);return}if(T.schritt==='umsehen'&&Z.id==='haus'&&a[1]>18&&WORLD.ganzerHof(a[0],a[1]))return;
  // Weit weg (der Wegweiser zum Wald): nicht über den ganzen Wald hinauszoomen, sondern in Ruhe den Weg entlang hinfahren (Bastian, 26.12.2026: „Das Rauszoomen auf den Wald sah auch noch komisch aus“)
  if(Math.hypot(Z.x-a[0],Z.z-a[1])>24)WORLD.hinfahren(Z.x,Z.z);else WORLD.uebersicht(a[0],a[1],Z.x,Z.z,Z.y)}
 // Wer in der Einführung auf den Pfeil selbst oder knapp daneben tippt, trifft trotzdem das, worauf er zeigt
 addEventListener('pointerup',e=>{PFL.tx=e.clientX;PFL.ty=e.clientY;PFL.unten=false},true);addEventListener('pointerdown',()=>{PFL.unten=true},true);addEventListener('pointercancel',()=>{PFL.unten=false},true);
 function pfeilTipp(){const Z=PFL.z,e=PFL.el;if(!Z||!e||e.hidden||PFL.tx==null||!G('tut'))return false;const m=/translate3d\(([\d.-]+)px, ?([\d.-]+)px.*rotate\(([\d.-]+)/.exec(e.style.transform);if(!m)return false;const dx=PFL.tx-m[1],dy=PFL.ty-m[2],r=Math.abs(+m[3]);if(r!==0&&r!==180&&r!==90)return false;const h=r===90?dx:r?-dy:dy;if(Math.abs(r===90?dy:dx)>42||h<-72||h>46)return false;
  if(Z.dom){if(!Z.dom.isConnected)return false;PFL.tx=null;Z.dom.click();return true}if(!Z.id)return false;PFL.tx=null;onPick({id:Z.id});return true}
 addEventListener('click',e=>{if(PFL.zu&&PFL.z&&!PFL.z.dom&&e.isTrusted&&e.target.closest&&!e.target.closest('canvas,#marks,#dlg')&&pfeilTipp()){e.stopPropagation();e.preventDefault();return}if(PFL.z&&PFL.z.dom&&e.isTrusted&&e.target.closest&&!e.target.closest('button,[data-a],canvas,#dlg'))pfeilTipp()},true);
 function pfeilTick(n){if(!GAME.neu)return;if(n-PFL.t>200){PFL.t=n;const T=G('tut'),B=body().classList;B.toggle('tut',!!T);B.toggle('tut-schlafen',!!T&&T.tun&&T.schritt==='schlafen');B.toggle('tut-ausbau',!!T&&T.tun&&T.schritt==='ausbau');{const kl=!!GAME.wild&&objState('lager')!=='ok',ka=kl&&!!T&&/^(wald|holz|heim|scheune)$/.test(T.schritt);B.toggle('kein-lager',kl&&!ka);if(ka!==!!WF.karre){WF.karre=ka;const c=$('btn-cap');B.toggle('karre',ka);c.querySelector('use').setAttribute('href',ka?'#i-karre':'#i-lager');c.title=ka?'Karre':'Lager';H['cap-txt']=null;hudTick();if(!kl||ka){c.classList.remove('hupf');void c.offsetWidth;c.classList.add('hupf')}}}pfeilWahl();T?schwenk():WORLD.heran()}let e=PFL.el;const Z=PFL.z;if(!Z||Z.area&&Z.area!==WORLD.area||Z.dom&&!Z.dom.isConnected){if(e)e.hidden=true;return}
  if(!e){e=PFL.el=document.createElement('div');e.id='pfeil';e.setAttribute('aria-hidden','true');e.innerHTML='<i><svg viewBox="0 0 60 70"><path d="M20 5h20a4 4 0 0 1 4 4v22h9c4 0 6 4 3 7L33 64a4 4 0 0 1-6 0L4 38c-3-3-1-7 3-7h9V9a4 4 0 0 1 4-4z" fill="#e8402c" stroke="#fff6e2" stroke-width="5" stroke-linejoin="round"/><path d="M22 11h9v26" fill="none" stroke="#ff8d6e" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" opacity=".8"/></svg></i>';document.body.appendChild(e);e.addEventListener('click',()=>{const Z=PFL.z;if(!Z||Z.dom||!e.classList.contains('rand'))return;if(Math.hypot(Z.x-WORLD.mitte().x,Z.z-WORLD.mitte().z)>24)WORLD.hinfahren(Z.x,Z.z);else WORLD.focus(Z.x,Z.z+1)})}
  let x,y,r=0,rand=false;if(Z.dom){if(PFL.sd!==Z.dom){PFL.sd=Z.dom;PFL.ss=n}if(PFL.ss&&n-PFL.ss>350){PFL.ss=0;let q=Z.dom.parentElement;while(q&&q!==document.body&&!(q.scrollHeight>q.clientHeight+4&&/auto|scroll/.test(getComputedStyle(q).overflowY)))q=q.parentElement;if(q&&q!==document.body){const u=Z.dom.getBoundingClientRect().bottom+12-q.getBoundingClientRect().bottom;if(u>0)q.scrollTop+=u}}   // der gezeigte Knopf ist immer ganz zu sehen
   const b=Z.dom.getBoundingClientRect(),kb=Z.dom.closest('#card,#wins');x=b.left+b.width/2;y=b.top-4-(Z.auf||0);if(b.width>150&&b.left>64&&kb){x=b.left-6;y=b.top+b.height/2;r=-90}   // breiter Knopf: der Pfeil steht links daneben und verdeckt keinen Text
   else if(y<74){if(b.left>62&&b.width<90){x=b.left-4;y=b.top+b.height/2;r=-90}else{y=b.bottom+4;r=180}}}   // runder Knopf weit oben: von der Seite, sonst verdeckt der Pfeil die Schrift darunter
  else{const v=PFL.v||(PFL.v=new THREE.Vector3()),p=WORLD.project(v.set(Z.x,Z.y,Z.z),PO);x=p.x;y=p.y;const m=54,W=innerWidth,H=innerHeight;const q=!p.hinten&&y<90&&x>m&&x<W-m?WORLD.project(v.set(Z.x,0,Z.z+(Z.nah||2.6)),PO):null;if(q&&!q.hinten&&q.y>40&&q.y<H-120&&q.x>m&&q.x<W-m){x=q.x;y=q.y+4;r=180;for(const w of['du','heinz','zimmerer','geselle']){const f=CHARS.kopfOrt(w,v)&&WORLD.project(v,PO);if(f&&!f.hinten&&f.y<y+60&&f.y>y-110){const s=innerHeight*.13+26;if(Math.abs(f.x-x)<s)x=f.x+(x<=f.x?-s:s)}}}   // oben zu wenig Platz: der Pfeil steht darunter und zeigt hinauf
   else if(p.hinten||x<m||x>W-m||y<90||y>H-70){rand=true;const cx=W/2,cy=H/2,um=p.hinten?-1:1,dx=(x-cx)*um,dy=p.hinten?Math.max(H,Math.abs(y-cy)):y-cy,k=Math.min((W/2-m)/Math.max(1,Math.abs(dx)),(H/2-96)/Math.max(1,Math.abs(dy)));x=cx+dx*k;y=cy+dy*k;r=Math.atan2(dy,dx)*180/Math.PI-90}}
  // Liegt das Ziel unter einer Anzeige am Rand, fährt die Kamera noch einmal hin. Ein Tipp auf die Pfeilspitze gilt trotzdem dem Ziel (siehe unten bei click)
  if(Z.dom||rand||!G('tut')){PFL.zu=false;PFL.zs=0}else if(n-(PFL.vt||0)>200||PFL.vz!==Z.id){PFL.vt=n;PFL.vz=Z.id;const q=document.elementFromPoint(x,y+(r===180?-6:6));PFL.zu=!!q&&q.tagName!=='CANVAS'&&!q.closest('#marks,#pfeil');if(!PFL.zu||PFL.unten)PFL.zs=0;else if(!PFL.zs)PFL.zs=n;else if(n-PFL.zs>700&&n-(PFL.zn||-1e9)>2500){PFL.zn=n;PFL.zs=0;PFL.sk=null}}
  // Solange die Kamera noch nicht dort ist, liegt der Pfeil nicht auf Kraft und Uhr
  if(PFL.zu){if(!PFL.za)PFL.za=n}else PFL.za=0;e.hidden=!!PFL.za&&n-PFL.za<3000;e.classList.toggle('rand',rand);e.style.transform=`translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) rotate(${r.toFixed(0)}deg)`}
 // Material von Heinz fliegt sichtbar ein; Heinz wartet neben dem, worum es gerade geht
 function onTut(d){if(!d)return;if(d.gib)for(const[k,n]of Object.entries(d.gib))if(k!=='taler')toast('+'+n+' '+(k==='taler'?'Taler':itemName(k)),k==='taler'?'i-taler':k);
  if(d.fertig==='ernte'||d.fertig==='auftrag'){/* Während Garben und Taler noch fliegen, kommt Heinz schon dazu */const a=CHARS.ort();if(a)CHARS.begleite('heinz',[a[0],a[1],.6])}
  if(d.fertig)closeCard();   // Schritt geschafft: alte Karte weg, sonst verdeckt sie das nächste Ziel
  if(d.ende){CHARS.begleite('heinz',null);CHARS.feuerstelle(null)}}
 /* Kalle und Benno beim Bauen: Die Kamera zeigt sie und das Haus zusammen, statt dass man die 20 Sekunden auf ein Dach schaut (Bastian, 29.12.2026: „Bei kurzen bauten wie bei dem Wiederaufbau der Scheune sieht man das nicht“). Nur einmal beim Losgehen, danach darf man frei schieben */
 function bauSchau(){const t=G('tut'),q=t&&t.tun&&!DL&&WORLD.area==='hof'&&WPLATZ._s(0),o=q&&q.an&&OBJ(q.id),an=!!(o&&/^(scheune|brett)$/.test(t.schritt)&&(G('view',o.id)||{}).state==='bau');if(an===!!U.bschau)return;U.bschau=an;if(!an){if(!DL&&!GE.nz&&!G('tut'))WORLD.nah(null);return}
  const x=(q.x+q.zi.x)/2,z=(q.z-1+q.zi.z)/2,k=.46,R=q.zi.vorn&&q.zi.R;WORLD.nah(R?{x:R.x+(q.x-R.x)*.12-.6,z:R.z-(innerHeight<560?3.6:2.4),d:16,el:33}:{x:x+(o.x-x)*k,z:z+(o.z-z)*k*.4-(innerHeight<560?.6:0),d:17,el:36})}
 function tutBild(){const t=G('tut'),k=t&&t.tun?t.schritt:'';if(t&&/^(schlafen|morgen|steine)$/.test(t.schritt)&&INTRO.stelle){const w=t.schritt==='steine'&&k?2:1;if(U.fst!==w){if(w===1||!U.fst)INTRO.stelle();if(w===2)CHARS.feuerstelle(0,1);U.fst=w}}if(U.tutK===k)return;const neu=U.tutK===undefined&&!!t&&['dach','beet','saat','kraut','scheune','ernte','brett','auftrag','saat2','steine','brunnen'].includes(t.schritt);U.tutK=k;   // neu = gerade erst geladen, da steht Heinz schon bei dir
  if(neu&&(!t.tun||k==='kraut')){const a=CHARS.ort();if(a)CHARS.begleite('heinz',[a[0],a[1],1],true)}const q=k&&(k==='wald'||k==='holz'?{ort:'lager'}:k==='steine'?{ort:'brunnen'}:G('pfeil')),solo=k&&(STORY.anfang.schritte.find(z=>z.id===k)||{});if(solo&&solo.allein)CHARS.begleite('heinz',null);if(q&&q.ort&&k==='umsehen')return;if(q&&q.ort){const o=OBJ(q.ort);if(o&&o.area==='hof'){if(!solo.allein)CHARS.begleite('heinz',[o.x,o.z+(o.d||2)/2+(k==='dach'?2.6:.4),Math.min(o.w||2,k==='dach'?5:4),k==='beet'?[[o.x+3.8,o.z+.6],[o.x+3.8,o.z-.6],[o.x+2.4,o.z+3.5]]:q.ort==='brunnen'?[[o.x+3.2,o.z-.8],[o.x+3.3,o.z-1.8]]:k==='scheune'||k==='wald'||k==='holz'?[[o.x-4.4,o.z+6.4],[o.x-5.2,o.z+6]]:null],neu)}}}
 function openCard(id){let c=G('card',id);if(!c&&isNpc(id))c=npcFallback(id);if(!c)return;if(WN)closeWin();if(id==='kneipe'&&c.project&&c.project.done)G('gesehen','linde');
  CD={id,key:'',upOpen:false};const el=$('card');el.hidden=false;body().classList.add('card-open');W('highlight',id);renderCard(c);$('card-in').scrollTop=0;toastPlace();
  requestAnimationFrame(()=>setTimeout(()=>{fitQueue();zoneRefresh();reveal(id)},60));INFOKARTE.erste(id)}
 // Kamera beim Antippen: Sie bleibt stehen, solange man das Angetippte zum größten Teil sieht. Nur wenn die Karte (oder der Bildrand) es
 // verdeckt, rutscht das Bild genau so weit, bis es wieder frei liegt, auch bei gedrehtem Blick. Winkel und Entfernung ändern sich nie.
 const RV={rc:null,pl:null,nd:null,c:null,v:null};
 function insetWant(){const w=innerWidth,h=innerHeight;if(w>=700)return[Math.round(Math.min(60,h*.08)),80];return[Math.round($('hudL').getBoundingClientRect().bottom+4),Math.round($('dock').offsetHeight+16)]}
 function insetApply(){if(CD&&U.ins||!has(WORLD,'setInset'))return;const n=insetWant();if(U.ins&&n[0]===U.ins[0]&&n[1]===U.ins[1])return;U.ins=n;WORLD.setInset(n[0],n[1])}
 function groundAt(sx,sy,out){const w=innerWidth,h=innerHeight;RV.nd.set(sx/w*2-1,-sy/h*2+1);RV.rc.setFromCamera(RV.nd,WORLD.camera);return RV.rc.ray.intersectPlane(RV.pl,out)}
 // Rechteck auf dem Bildschirm, in dem das Ding zu sehen ist
 function revealMeasure(id){const o=isNpc(id)?null:OBJ(id);let x,z,w=1,d=1,h=3.2;
  if(o){if(o.area!==WORLD.area)return null;x=o.x;z=o.z;w=o.w||2;d=o.d||2;h=Math.min(o.h||2,6)}
  else if(isNpc(id)){const p=typeof CHARS!=='undefined'&&CHARS.npcPos?CHARS.npcPos(id.slice(4)):null;if(!p||(p.area&&p.area!==WORLD.area))return null;x=Array.isArray(p)?p[0]:p.x;z=Array.isArray(p)?p[1]:p.z}
  else return null;
  if(!RV.v){RV.v=new THREE.Vector3();RV.rc=new THREE.Raycaster();RV.pl=new THREE.Plane(new THREE.Vector3(0,1,0),0);RV.nd=new THREE.Vector2();RV.c=new THREE.Vector3();RV.e=new THREE.Vector3()}
  const m={x0:1e9,x1:-1e9,y0:1e9,y1:-1e9};for(const y of[0,h])for(const a of[-.5,.5])for(const b of[-.5,.5]){const q=WORLD.project(RV.v.set(x+a*w,y,z+b*d));m.x0=Math.min(m.x0,q.x);m.x1=Math.max(m.x1,q.x);m.y0=Math.min(m.y0,q.y);m.y1=Math.max(m.y1,q.y)}
  return isFinite(m.x0+m.x1+m.y0+m.y1)?m:null}
 function reveal(id,nochmal){if(!CD||CD.id!==id||!has(WORLD,'focus')||!has(WORLD,'ziel'))return;const m=revealMeasure(id);if(!m)return;
  const w=innerWidth,h=innerHeight,wide=w>=700,c=$('card'),hl=$('hudL').getBoundingClientRect();
  const l=8,r=wide?w-c.offsetWidth-24-($('queue').classList.contains('side')?56:0):w-8,t=hl.bottom+8,b=wide?h-12:h-c.offsetHeight-8;if(b-t<60||r-l<60)return;
  // Anteil, der frei zu sehen ist (bei Dingen, die größer als die freie Fläche sind, zählt die freie Fläche)
  const frei=(a0,a1,f0,f1)=>Math.max(0,Math.min(a1,f1)-Math.max(a0,f0))/Math.max(1,Math.min(a1-a0,f1-f0));
  // kleinster Weg, bis das mittlere Stück (zwei Drittel) in die freie Fläche passt; schon gut zu sehen: gar nicht
  const weg=(a0,a1,f0,f1,gut)=>{if(frei(a0,a1,f0,f1)>=gut)return 0;const c=(a0+a1)/2,k=Math.min((a1-a0)*.33,(f1-f0)/2);return c-k<f0?f0-c+k:c+k>f1?f1-c-k:0};
  // Im Querformat deckt die Leiste nur die linke obere Ecke zu: Daneben ist der ganze Bildschirm frei
  const dx=weg(m.x0,m.x1,l,r,.6),dy=weg(m.y0,m.y1,wide?(m.x0+m.x1)/2+dx>hl.right-10?8:Math.min(t,h*.28):t,b,.55);if(Math.abs(dx)+Math.abs(dy)<6)return;
  // genau um das Stück Boden, das unter dem Ding liegt: vorn und hinten im Bild ist derselbe Weg verschieden lang
  const px=Math.max(0,Math.min(w,(m.x0+m.x1)/2)),py=Math.max(0,Math.min(h,m.y0*.3+m.y1*.7)),A=groundAt(px,py,RV.c),B=groundAt(px+dx,py+dy,RV.e);if(!A||!B)return;const z=WORLD.mitte(),nx=z.x+A.x-B.x,nz=z.z+A.z-B.z;WORLD.focus(nx,nz);
  if(!nochmal){const q=WORLD.ziel();setTimeout(()=>{const p=WORLD.ziel();if(Math.hypot(p.x-q.x,p.z-q.z)<.1)reveal(id,1)},900)}}   // war die Kamera gerade noch unterwegs, einmal nachsehen
 function npcFallback(id){const n=NPCN(id.slice(4));if(!n)return null;
  return{id,title:n.name,icon:id,portrait:n.id,sub:n.role||'',status:n.status||n.doing||'',hearts:n.hearts,likes:n.likes,
   actions:GAME.admin||GAME.wild?[]:[{key:'sprechen',label:'Sprechen',enabled:true},{key:'schenken',label:'Schenken',enabled:true,choose:'item'}]}}
 function closeCard(){if(!CD)return;CD=null;$('card').hidden=true;$('card-in').innerHTML='';toastPlace();body().classList.remove('card-open');W('highlight',null);insetApply();setTimeout(()=>{fitQueue();zoneRefresh()},30)}
 function cardRefresh(){if(!CD)return;later(cardDo)}
 function cardDo(){if(!CD)return;const c=G('card',CD.id);if(c)renderCard(c)}
 function actIcon(a){if(a.icon)return a.icon;const k=String(a.key||'');
  if(k.startsWith('backen:'))return k.slice(7)==='kuchen'?'apfelkuchen':(a.get&&Object.keys(a.get)[0])||'brot';
  if(k.startsWith('saeen'))return k.length>6?k.slice(6):'i-saat';
  return{reisen:'weg',sprechen:'reden',schenken:'geschenk',angeln:'angel',holen:'hand',oeffnen:'auftrag',reparieren:'hammer',bauen:'hammer',schlafen:'w-mond',projekt:'i-hammer',investieren:'i-rathaus'}[k]||'hand'}
 function chipsNeed(need){if(!need)return'';const h=hud(),inv=invMap();let s='';const co=+pick(need.coins,need.taler,0);
  if(co>0)s+=`<span class="chip ${h.coins<co?'miss':''}" title="Taler">${ic('i-taler')}${fmtN(co)}</span>`;
  if(+need.energy>0)s+=`<span class="chip ${h.en<need.energy?'miss':''}">${ic('i-energie')}${fmtN(h.en)}/${need.energy}</span>`;
  for(const[k,n]of toList(need.items)){const v=inv[k]||0;s+=`<span class="chip ${v<n?'miss':''}" title="${esc(itemName(k))}">${itemIc(k)}${fmtN(v)}/${n}</span>`}return s}
 const chipsGet=get=>toList(get).map(([k,n])=>`<span class="chip" title="${esc(itemName(k))}">${itemIc(k)}${n}</span>`).join('');
 const reqRow=r=>`<${r.ort&&!r.done?`button type="button" data-ort="${esc(r.ort)}"`:'div'} class="req ${r.done?'ok':'no'}">${r.done?`<svg class="ic" style="color:#2e6a22" aria-hidden="true"><use href="#i-haken"/></svg>`:'<span class="dot"></span>'}<span>${esc(r.label)}</span>${r.ort&&!r.done?`<em>Zeig mir</em></button>`:'</div>'}`;
 // Ruinen: Reparatur-Kasten (Kosten, Bauzeit, Bedingungen); im Bau: Fortschritt
 function cardState(c){return(c&&c.state)||(isNpc(CD.id)?'ok':objState(CD.id))}
 function repHtml(c){const R=c.repair||{},need=Object.assign({},c.need||{},R.need||{});if(R.cost!=null&&need.coins==null&&need.taler==null)need.coins=+R.cost||0;
  if(R.items&&!Object.keys(need.items||{}).length)need.items=R.items;if(R.energy!=null&&!need.energy)need.energy=R.energy;
  const t=+pick(R.time,R.sec,c.time,c.buildTime,0),nd=chipsNeed(need);
  // Kosten stehen schon als Chips da → in der Liste nur übrige Bedingungen (z. B. Level)
  const dup=[/Taler/,/Energie/].concat(Object.keys(need.items||{}).map(k=>new RegExp(itemName(k).replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),'i'))),reqs=(R.reqs||c.reqs||[]).filter(r=>!nd||!dup.some(x=>x.test(r.label||'')));
  return`<div class="cd-rep"><h4>${ic('i-hammer')}<span>Reparatur</span>${t?`<small>${ic('i-uhr')}Bauzeit ${fmtT(t)}</small>`:''}</h4>${nd?`<div class="chips">${nd}</div>`:''}${reqs.map(reqRow).join('')}</div>`}
 function bauProg(c){const v=G('view',CD.id)||{};return clamp(+pick(c.progress,v.progress,0),0,1)}
 const bauLeft=c=>c.her?fmtR(c.left):c.left!=null?'Fertig in '+fmtR(c.left):'Wird gebaut …';
 // Es wird gerade etwas gebacken oder gemahlen: Ware im Kreis, Balken, große Restzeit
 const herHtml=c=>`<div class="cd-her"><span class="hr-i">${itemIc(c.her.item)}${c.her.n>1?`<b>${c.her.n}</b>`:''}</span><div><span class="hr-n">${esc(c.her.name)}</span><span class="bar"><i id="cd-prog" style="width:${(bauProg(c)*100).toFixed(1)}%"></i></span></div><span class="hr-z"><small>noch</small><b id="cd-left">${esc(bauLeft(c))}</b></span></div>`;
 function bauHtml(c){return`<div class="cd-bau">${ic('i-hammer')}<span class="bar"><i id="cd-prog" style="width:${(bauProg(c)*100).toFixed(1)}%"></i></span><small id="cd-left">${esc(bauLeft(c))}</small></div>`}
 // Sterne fürs Benutzen: drei Sterne, Balken bis zum nächsten und was er bringt
 const meiHtml=m=>{if(!m)return'';const w=a=>`<span>${ic('i-uhr')}${a[0]} % kürzer</span><span>${ic('i-stern')}${a[1]} % mehr</span><span>${ic('i-taler')}${a[2]} % mehr</span>`;return`<div class="cd-mei"><span class="me-st" role="img" aria-label="${m.st} von 3 Sternen">${[1,2,3].map(i=>`<i class="m${i}${i<=m.st?' an':''}">${ic('i-mst')}</i>`).join('')}</span><div><b>${m.naechster?`Noch ${m.ab-m.n}-mal ${esc(m.tun)} bis ${m.naechster}`:'Gold: Besser geht es nicht'}</b>${m.naechster?`<span class="bar b${m.st+1}"><i style="width:${(100*(m.n-m.von)/(m.ab-m.von)).toFixed(1)}%"></i></span>`:''}<small>${w(m.dann||m.jetzt)}</small></div></div>`};
 function upHtml(u,id,fold){if(!u)return'';
  if(u.state==='bau'||u.building||u.busy){const p=clamp(+pick(u.progress,0),0,1);return`<div class="cd-bau">${ic('i-stern')}<span class="bar"><i style="width:${(p*100).toFixed(1)}%"></i></span><small>${esc((u.label||'Ausbau')+' · ')}${u.left!=null?'noch '+fmtR(u.left):'läuft'}</small></div>`}const cost=typeof u.cost==='object'?+pick(u.cost.taler,u.cost.coins,0):+u.cost||0;
  const lab=esc(u.label||('Ausbauen auf Stufe '+u.toStars)),stars=(u.toStars||2)>5?'':`<span class="upst">${'★'.repeat(Math.max(0,(u.toStars||2)-1))}<b>★</b></span>`;
  if(fold==='zu')return u.can?`<div class="cd-uprow"><button type="button" class="cd-upbtn can" data-a="uptoggle" aria-expanded="false">${ic('i-stern')}<span>${u.toStars?'Stufe '+u.toStars:lab}</span>${ic('i-runter','chev')}</button>`+
    `<button type="button" class="btn-g" data-up="${esc(id)}">Ausbauen${cost?` <span class="sub">${ic('i-taler')}${fmtN(cost)}</span>`:''}</button></div>`
   :`<button type="button" class="cd-upbtn" data-a="uptoggle" aria-expanded="false">${ic('i-stern')}<span>${lab}</span>${cost?`<span class="pchip">${ic('i-taler')}${fmtN(cost)}</span>`:''}${ic('i-runter','chev')}</button>`;
  return`<div class="cd-up">${fold==='auf'?`<button type="button" class="cd-uphd" data-a="uptoggle" aria-expanded="true">${ic('i-stern')}<span>${lab}</span>${ic('i-runter','chev up')}</button>`:`<h4>${ic('i-stern')}${lab}</h4>`}${u.effect?`<div class="req ok">${ic('i-haken')}<span>Danach: ${esc(u.effect)}</span></div>`:''}${u.pause?`<div class="req">${ic('i-uhr')}<span>${esc(u.pause)}</span></div>`:''}`+
   (u.reqs||[]).map(reqRow).join('')+(u.kosten?`<div class="up-ko"><span>Kostet</span><div class="chips">${chipsNeed({items:u.items,coins:cost})}</div><small>${ic('i-uhr')}${fmtT(GAME.admin?12:u.time)}</small></div>`:'')+
   `<button type="button" class="btn-g ${u.can?'':'off'}" data-up="${esc(id)}">${ic('i-stern')}Ausbauen${cost&&!u.kosten?` <span class="sub">${ic('i-taler')}${fmtN(cost)}</span>`:''}</button>${!u.can&&u.why?`<p class="why" style="text-align:center;margin-top:4px;color:#a3262b;font-size:13px">${esc(u.why)}</p>`:''}</div>`}
 const stufe=(st,ms)=>ms>0?`<span class="rbadge stf">Stufe ${st} von ${ms}</span>`:'';
 // Tiere im Stall: belegte Plätze und Kauf direkt an der Karte
 function vieHtml(c){const t=c.tiere;if(!t)return'';let p='';for(let i=0;i<t.max;i++)p+=`<i class="${i<t.n?'on':''}">${i<t.n?ic(shopSym(t.key)):''}</i>`;
  return`<div class="cd-vieh"><div class="vh-t"><b>${esc(t.label)}</b><span>${t.n} von ${t.max} Plätzen belegt</span></div><div class="vh-p">${p}</div>`+
   (t.n<t.max?`<button type="button" class="btn-g${t.can?'':' off'}" data-vieh="${esc(t.key)}">${ic(shopSym(t.key))}<span>${esc(t.name)} kaufen</span><span class="sub">${ic('i-taler')}${fmtN(t.price)}</span></button>`:'')+(t.why?`<p class="why">${esc(t.why)}</p>`:'')+'</div>'}
 // nur im Testhof: Stufe rauf und runter, Tier wegnehmen, Gebäude entfernen
 function admHtml(id){if(!GAME.admin)return'';const c=G('card',id),ru=!!GAME.adminDo.ruinBar(id);if(c&&c.state==='ruine'&&ru)return`<div class="cd-adm"><small>Nur im Testhof</small><div class="ad-r"><button type="button" class="btn-c" data-tst="rauf" data-id="${esc(id)}">Sofort reparieren</button></div></div>`;if(!c||c.state!=='ok')return'';const b=[];if(c.maxStars>0)b.push(`<button type="button" class="btn-c${c.stars>1||ru?'':' off'}" data-tst="runter" data-id="${esc(id)}">${c.stars<=1&&ru?'Zur Ruine':'Stufe runter'}</button><button type="button" class="btn-c${c.stars<c.maxStars?'':' off'}" data-tst="rauf" data-id="${esc(id)}">Stufe rauf</button>`);else if(ru)b.push(`<button type="button" class="btn-c" data-tst="runter" data-id="${esc(id)}">Zur Ruine</button>`);
  if(c.tiere)b.push(`<button type="button" class="btn-c${c.tiere.n?'':' off'}" data-tst="tier" data-id="${esc(id)}">Tier wegnehmen</button>`);if(c.meister)b.push(`<button type="button" class="btn-c" data-tst="stern" data-id="${esc(id)}">${c.meister.st<3?'Nächster Stern':'Sterne weg'}</button>`);if(G('canRemove',id))b.push(`<button type="button" class="btn-c rot" data-tst="weg" data-id="${esc(id)}">Entfernen</button>`);
  return b.length?`<div class="cd-adm"><small>Nur im Testhof</small><div class="ad-r">${b.join('')}</div></div>`:''}
 function admAct(d){const A=GAME.adminDo,id=d.id;if(d.tst==='weg'){const r=act(()=>G('remove',id));if(r.ok!==false)closeCard();return}
  const r=d.tst==='tier'?A.tierWeg(id):d.tst==='stern'?A.stern(id):A.stufe(id,d.tst==='rauf'?1:-1);if(r&&r.stars)toast(r.ruine?'Ruine':'Stufe '+r.stars,'i-stern');if(CD){CD.key='';cardDo()}if(WN)renderWin(false)}
 // Viele Zutaten oder ein langer Name: Die Zutaten bekommen eine eigene Zeile
 const viel=a=>{const n=a.need?toList(a.need.items).length:0;return n>3||n>2&&(a.label||'').length>18};
 function renderCard(c){CD.c=c;const key=JSON.stringify(Object.assign({},c,{status:0,left:0,progress:0,energy:0,doing:0,next:0,cooldown:0}))+'|'+!!((G('view',CD.id)||{}).cooldown>0)+'|'+hud().en+'|'+JSON.stringify(invMap())+(HOFBUCH.an()?HOFBUCH.zahl()[0]+'n'+HOFBUCH.neu():'');
  if(key===CD.key){const s=$('cd-status');if(s&&s.textContent!==(c.status||''))s.textContent=c.status||'';
   const cl=$('cd-cool'),cv=G('view',CD.id);if(cl&&cv){const r=+cv.cooldown||0;cl.style.width=(clamp(1-r/+pick(cv.cooldownMax,180),0,1)*100).toFixed(1)+'%';const t2='Wieder in '+fmtR(r);if($('cd-cleft').textContent!==t2)$('cd-cleft').textContent=t2}
   const pg=$('cd-prog');if(pg){pg.style.width=(bauProg(c)*100).toFixed(1)+'%';const l=$('cd-left'),t=bauLeft(c);if(l&&l.textContent!==t)l.textContent=t}return}CD.key=key;const rs=cardState(c);
  const npc=isNpc(CD.id),el=$('card');el.classList.toggle('npc',npc);
  const ms=+pick(c.maxStars,0),st=+pick(c.stars,0);let stars='';if(ms>0){stars='<span class="stars" aria-label="Stufe '+st+' von '+ms+'">';for(let i=0;i<ms;i++)stars+=ic(i<st?'i-stern':'i-stern0');stars+='</span>';stars=stufe(st,ms)}
  if(c.meister&&c.meister.st)stars+=`<span class="me-kl" aria-hidden="true">${[1,2,3].slice(0,c.meister.st).map(i=>`<i class="m${i} an">${ic('i-mst')}</i>`).join('')}</span>`;
  const title=npc&&String(c.title).includes(':')?((NPCN(CD.id.slice(4))||{}).name||c.title):c.title;
  let h=`<button type="button" class="xbtn cd-x" data-a="close" aria-label="Karte schließen">${ic('i-kreuz')}</button>${INFOKARTE.hat(CD.id)?`<button type="button" class="cd-frage" data-a="infok" aria-label="Wie geht das?">?</button>`:''}`+
   `<div class="cd-head"><div class="cd-ic ${rs==='ruine'?'ruin':''}">${npc?pt(c.portrait||CD.id):icon(c.icon||objIcon(CD.id))}</div><div class="cd-t"><h3 id="cd-title">${esc(title)}${rs==='ruine'?'<span class="rbadge">Ruine</span>':rs==='bau'?'<span class="rbadge bau">Im Bau</span>':stars}</h3>`+
   `${c.sub?`<p class="cd-st mute" style="font-size:12.5px">${esc(c.sub)}</p>`:''}<p class="cd-st" id="cd-status">${esc(c.status||'')}</p>${c.wetter?`<p class="cd-we">${ic(c.wetter.icon)}${esc(c.wetter.text)}</p>`:''}</div></div>`;
  if(npc){const hs=+pick(c.hearts,0),mh=+pick(c.maxHearts,5);let hh='';for(let i=0;i<mh;i++)hh+=ic(i<hs?'i-herz':'i-herz0');
   const V=c.vertrauen||{},pn=+pick(V.need,c.ptsNeed,0),pp=+pick(V.pts,c.pts,0);
   h+=`<div class="cd-rows"><div class="cd-row"><span>Freundschaft</span><div class="frd"><div class="hearts">${hh}</div>`+
    (pn>0?`<span class="trust" title="Vertrauen bis zum nächsten Herz"><small>Vertrauen</small><span class="bar"><i style="width:${(clamp(pp/pn,0,1)*100).toFixed(0)}%"></i></span><b>${pp}/${pn}</b></span>`:'')+`</div></div>`+
    (c.mood?`<div class="cd-row"><span>Stimmung</span><b style="font-size:13.5px;text-align:right">${esc(c.mood)}</b></div>`:'')+
    ((c.likes||[]).length?`<div class="cd-row"><span>Mag gern</span><div class="likes">${c.likes.map(k=>itemIc(k)).join('')}</div></div>`:'')+'</div>'}
  else if(rs==='ruine')h+=repHtml(c);
  else if(rs==='bau')h+=bauHtml(c);
  else if(c.her)h+=herHtml(c);
  else{const nd=chipsNeed(c.need),gt=chipsGet(c.get);
   if((nd||gt)&&!(c.tiere&&!c.tiere.n))h+=`<div class="cd-ng">${nd?`<div><span>Du brauchst</span><div class="chips">${nd}</div></div>`:''}${gt?`<div><span>Du bekommst</span><div class="chips">${gt}</div></div>`:''}</div>`}
  if(rs==='ok')h+=vieHtml(c);const mei=rs==='ok'?meiHtml(c.meister):'';
  if(c.trog){const g=c.trog;let p='';for(let i=0;i<g.max;i++)p+=`<i class="${i<g.voll?'on':''}">${itemIc(g.k)}</i>`;h+=`<div class="cd-ng cd-trog"><div><span>${g.wort}: ${g.voll} von ${g.max} Säcken</span><div class="trog">${p}<em>${itemIc(g.k)} 1 Sack gibt ${itemIc(g.item)} ${g.je}</em></div></div></div>`}
  if(c.fisteg||c.fibuch)h+=c.fisteg?FISCHEREI.karte(c):'';
  if(c.wahl)h+=`<p class="sd-h">${esc(c.wahl.titel)}</p><div class="wahl3" role="group">${c.wahl.L.map(([k,l,i])=>`<button type="button" class="btn-c${c.wahl.an===k?' on':''}" aria-pressed="${c.wahl.an===k}" data-wahl="${k}">${ic(i)}<span>${esc(l)}</span></button>`).join('')}</div>`;
  const cv=npc?null:G('view',CD.id),cool=cv&&+cv.cooldown>0?+cv.cooldown:0;
  if(cool)h+=`<div class="cd-bau cool">${ic('i-uhr')}<span class="bar"><i id="cd-cool" style="width:${(clamp(1-cool/+pick(cv.cooldownMax,180),0,1)*100).toFixed(1)}%"></i></span><small id="cd-cleft">Wieder in ${fmtR(cool)}</small></div>`;
  const all=c.actions||[],seeds=all.map((a,i)=>[a,i]).filter(([a])=>/^saeen:/.test(a.key)),acts0=seeds.length>1?all.map((a,i)=>[a,i]).filter(([a])=>!/^saeen:/.test(a.key)):all.map((a,i)=>[a,i]);
  if(seeds.length>1)h+=`<p class="sd-h">${ic('i-saat')}Was möchtest du säen?</p><div class="seeds">`+seeds.map(([a,i])=>{const k=a.key.slice(6),off=a.enabled===false,pr=+pick(a.need&&a.need.taler,a.need&&a.need.coins,a.price,0);
   return`<button type="button" class="sd${off?' off':''}" data-ai="${i}" aria-label="${esc(itemName(k))} säen${off&&a.why?' – '+esc(a.why):''}">${itemIc(k)}<b>${esc(itemName(k))}</b><small>${off?esc(a.why||'gesperrt'):pr?ic('i-taler')+pr:'gratis'}</small>${wannZeig(a.wann)}</button>`}).join('')+'</div>';
  const acts=acts0.map(x=>x[0]),multi=npc||acts.filter(a=>a.need&&(toList(a.need.items).length||a.get)).length>1;
  h+=`<div class="cd-acts${npc&&acts.length===2?' two':''}">`+acts0.map(([a,i])=>{const off=a.enabled===false;const sub=multi?chipsNeedMini(a.need)+(a.get?chipsGetMini(a.get):''):'';
   return`<button type="button" class="btn-g ${off?'off':''}${viel(a)?' viel':''}" data-ai="${i}">${icon(actIcon(a))}<span>${esc(arbeitet()&&a.need&&!off&&!npc&&acts.filter(x=>x.need).length<2?'Zur Warteschlange':a.label)}</span>${a.gem?`<span class="gem">${ic('i-diamant')}${a.gem}</span>`:''}${sub&&viel(a)?'<i class="umb"></i>'+sub:sub}</button>${off&&a.why?`<p class="why">${esc(a.why)}</p>`:''}`}).join('')+'</div>';
  // Erst die Knöpfe, dann Vorrat und Schlösser: Auf dem Handy muss man sofort sehen, was man tun kann
  if(c.vorrat)h+=`<div class="cd-ng"><div><span>${c.vorratN||'Dein Vorrat'}</span><div class="chips">${c.vorrat.map(([k,n])=>`<span class="chip">${itemIc(k)}${fmtN(n)}</span>`).join('')}</div></div>${c.fibuch?FISCHEREI.buchKnopf():''}</div>`;
  if(c.gesperrt&&c.gesperrt.length)h+=`<div class="cd-ng"><div><span>Kommt später dazu</span><div class="chips">${c.gesperrt.map(([k,n,w])=>`<span class="chip" style="opacity:.72">${ic('i-schloss')}${itemIc(k)}${esc(n)}<small style="font-weight:800">${esc(w)}</small></span>`).join('')}</div></div></div>`;
  if(CD.id==='haus'&&rs==='ok'&&HOFBUCH.an())h+=c.kueche?`<div class="hk-2">${HOFBUCH.knopf()}${KUECHE.knopf()}</div>`:HOFBUCH.knopf();if(c.rast)h+=RAST.karte(c);if(c.rezept)h+=REZEPT.karte(c);if(c.kueche&&!HOFBUCH.an())h+=KUECHE.knopf();
  h+=mei;if(c.upgrade)h+=upHtml(c.upgrade,CD.id,CD.upOpen?'auf':'zu');else if(c.maxed)h+=`<p class="cd-st mute" style="text-align:center;margin-top:10px">Voll ausgebaut – mehr geht nicht!</p>`;
  if(!npc&&c.movable)h+=`<button type="button" class="btn-c cd-mv" data-a="verschieben">${ic('i-verschieben')}<span>Verschieben</span></button>`;
  if(!npc)h+=admHtml(CD.id);
  $('card-in').innerHTML=h;RAHMEN.um(el,npc||rs==='ruine'?null:rahmenVon(CD.id))}
 // Wann eine Feldfrucht wächst: vier Punkte für Frühling, Sommer, Herbst, Winter (nur wenn sie nicht das ganze Jahr wächst)
 const wannZeig=w=>w?`<span class="sd-w" role="img" aria-label="${esc(SORTEN.wort(w))}" title="${esc(SORTEN.wort(w))}">${SORTEN.JZ.map(j=>`<i class="${j}${w.includes(j)?' an':''}"></i>`).join('')}</span>`:'';
 // Welcher Rahmen gehört zu Karte oder Fenster? (rahmen.js, nur im Testhof)
 const rahmenVon=id=>{if(id==='fischerhuette')return'angel';if(RAHMEN.hat(id))return id;const o=OBJ(id);return o&&RAHMEN.hat(o.type)?o.type:null},WRAHMEN={stall:'stand',hund:'hundehuette'};
 // Hat die Figur gerade zu tun? Dann kommt Neues in die Warteschlange, sonst steht die Tätigkeit auf dem Knopf
 const arbeitet=()=>!!(GAME.queue&&GAME.queue.length||RW.id);
 const chipsNeedMini=need=>need?toList(need.items).map(([k,n])=>`<span class="sub">${itemIc(k)}${n}</span>`).join(''):'';
 const chipsGetMini=get=>toList(get).map(([k,n])=>/^(herz|vertrauen)$/.test(k)?`<span class="sub">+${n} Vertrauen</span>`:`<span class="sub">→ ${itemIc(k)}${n}</span>`).join('');
 function cardClick(e){const b=e.target.closest('button');if(!b||!CD)return;
  if(b.dataset.a==='close'){closeCard();return}
  if(b.dataset.a==='buch'){openWin('buch');return}if(b.dataset.a==='infok'){ACT.infok();return}
  if(b.dataset.a==='fischbuch'||b.dataset.a==='rastkarten'){openWin(b.dataset.a);return}if(b.dataset.a==='rezeptheft'){openWin('rezeptheft',{});return}if(b.dataset.a==='kueche'){closeCard();KUECHE.auf();return}
  if(b.dataset.koe!=null){if(FISCHEREI.waehl(b.dataset.koe)){CD.key='';cardRefresh()}return}
  if(b.dataset.a==='verschieben'){moveFromCard(CD.id);return}
  if(b.dataset.wahl!=null){hundWahl(b.dataset.wahl);CD.key='';cardRefresh();return}
  if(b.dataset.tst){if(!b.classList.contains('off'))admAct(b.dataset);return}
  if(b.dataset.vieh){const r=G('buyTier',b.dataset.vieh,CD.id)||{};if(r.ok===false)toast(r.msg||'Das geht gerade nicht.');CD.key='';cardRefresh();return}
  if(b.dataset.a==='uptoggle'){CD.upOpen=!CD.upOpen;CD.key='';cardDo();setTimeout(()=>{if(!CD)return;fitQueue();reveal(CD.id)},40);return}
  if(b.dataset.ort){const z=b.dataset.ort,o=OBJ(z);closeCard();if(o){if(WORLD.area===o.area){WORLD.focus(o.x,o.z+3);setTimeout(()=>{if(!CD&&!DL)openCard(z)},650)}else toast('Der Kotten steht auf dem Hof.')}return}
  if(b.dataset.up!==undefined){const u=CD.c&&CD.c.upgrade;if(u&&!u.can){toast(u.why||(u.reqs||[]).filter(r=>!r.done).map(r=>r.label).join(', ')||'Noch nicht möglich.');return}
   const n=U.toastN,r=act(()=>G('upgrade',b.dataset.up));if(r.ok){bauZeigen(b.dataset.up);return}cardRefresh();return}
  if(b.dataset.ai!==undefined){const a=(CD.c.actions||[])[+b.dataset.ai];if(a)doAction(CD.id,a)}}
 // Nach dem Ausbauen alle Menüs zu und das Gebäude ins Bild holen
 function bauZeigen(id){if(CD)closeCard();if(WN)closeWin();const o=(G('objects')||[]).find(q=>q.id===id);if(o&&has(WORLD,'focus'))setTimeout(()=>W('focus',o.x,o.z),60)}
 // Diamanten sind kostbar: erst fragen, dann ausgeben (Probe)
 function gemFrage(id,a){U.gemAsk={id,t:performance.now()};const b=document.querySelector('#card-in .cd-acts .gem'),k=b&&b.closest('button');if(!k)return;k.classList.add('frage');const s=k.querySelector('span:not(.gem)');if(s)s.textContent='Wirklich ausgeben?';clearTimeout(U.gemT);U.gemT=setTimeout(()=>{if(k.isConnected){k.classList.remove('frage');if(s)s.textContent=a.label}},4000)}
 function doAction(id,a){
  if(a.gem&&a.enabled!==false&&GAME.wild&&!GAME.admin&&!(U.gemAsk&&U.gemAsk.id===id&&performance.now()-U.gemAsk.t<4000&&performance.now()-U.gemAsk.t>250)){if(U.gemAsk&&U.gemAsk.id===id&&performance.now()-U.gemAsk.t<=250)return;gemFrage(id,a);return}U.gemAsk=null;
  if(TB[id]&&GAME.admin){tbDo(id,a.key);return}
  if(id==='hofschild'&&(a.enabled!==false||a.key==='umgestalten')){openWin('schild');return}   // erst aussuchen, dann bauen
  if(a.key==='schlafen'&&has(GAME,'sleep')){closeCard();sleepGo();return}
  if(a.choose==='crop'||a.key==='saeen'){openWin('seeds',{id});return}
  if(a.panel==='muehle'){const m=GAME.objects().find(q=>q.type==='futtermuehle'&&q.state==='ok');if(m){call(WORLD,'focus',m.x,m.z);setTimeout(()=>openCard(m.id),350)}else{closeCard();openWin('shop',{cat:'gebaeude'})}return}
  if(a.panel==='projekt'||a.panel==='project'){openWin('project',{id:a.project||id});return}
  if(a.panel==='rathaus'||a.panel==='invest'){openWin('rathaus');return}
  if(a.enabled===false){   // gesperrt: GAME prüft selbst und meldet den Grund (oder nimmt es doch an, falls sich der Zustand geändert hat)
   if(a.panel||a.choose||/^schenk/.test(a.key)){toast(a.why||'Das geht gerade nicht.');return}
   const r=act(()=>G('enqueue',id,a.key));if(r.ok)closeCard();return}
  if(a.panel){const p=PANELS[a.panel]||a.panel;if(WINS[p]){openWin(p);return}}
  if(a.choose==='item'||/^schenk/.test(a.key)){openWin('gift',{id,key:a.key,likes:a.likes});return}
  const r=act(()=>G('enqueue',id,a.key));if(r.ok!==false){if(r.panel){openWin(PANELS[r.panel]||r.panel);return}closeCard()}}

 /* ---------- FENSTER ---------- */
 let WN=null;const WINS={},ACT={};
 // Öffnet der Spieler selbst ein Fenster (Dock, Menü …), während Level-up/Geschenk angezeigt wird, wird dieses zurückgestellt
 // und nach dem Schließen des Fensters wieder gezeigt (der Hintergrund des Level-up-Fensters blockiert Dock und HUD nicht).
 function popHold(){if(!POP.on||!POP.cur)return;POP.q.unshift(POP.cur);POP.cur=null;POP.on=false;const el=$('pop');el.hidden=true;el.innerHTML=''}
 function openWin(kind,arg,stand){if(!WINS[kind])return;rmZu();closeCard();popHold();if(ED.P)placeCancel(true);WN={kind,arg,st:stand||{}};renderWin(true);$('wins').hidden=false;rahmenWin();body().classList.add('win-open');INFOKARTE.fensterAuf(kind)}
 function closeWin(){if(!WN)return;const k=WN.kind;if(k==='buch')HOFBUCH.gesehen(WN.st);WN=null;$('wins').hidden=true;body().classList.remove('win-open');clearTimeout(U.discT);CORE.emit('ui:close',{kind:k});if(POP.q.length)setTimeout(tryPop,250)}
 function renderWin(fresh){if(!WN)return;const o=WINS[WN.kind](WN.arg,WN.st);if(!o){closeWin();return}
  const win=$('wins').firstElementChild,old=win.querySelector('.wb'),sc=old&&!fresh?old.scrollTop:0,sc2=win.querySelector('.sell-list');const sl=sc2&&!fresh?sc2.scrollTop:0;
  win.className='win paper '+(o.cls||'');
  win.innerHTML=`<header class="wh">${o.back?`<button type="button" class="rnd" data-a="back" aria-label="Zurück">${ic('i-zurueck')}</button>`:''}${o.icon?`<span class="wic">${o.icon}</span>`:''}`+
   `<h2 id="w-title">${o.title}${o.sub?`<small>${o.sub}</small>`:''}</h2>${o.extra||''}${WN&&INFOKARTE.fuers(WN.kind)?`<button type="button" class="cd-frage wi-frage" data-a="infok" aria-label="Wie geht das?">?</button>`:''}${o.fest?'':`<button type="button" class="xbtn" data-a="close" aria-label="Schließen">${ic('i-kreuz')}</button>`}</header><div class="wb">${o.extra?`<div class="wcm">${o.extra}</div>`:''}${o.body}</div>${o.foot?`<div class="wf">${o.foot}</div>`:''}`;
  const nb=win.querySelector('.wb');if(nb&&sc)nb.scrollTop=sc;const nl=win.querySelector('.sell-list');if(nl&&sl)nl.scrollTop=sl;rahmenWin()}
 // Beim Öffnen ist das Fenster beim ersten Zeichnen noch unsichtbar und hat keine Breite, deshalb ruft openWin das danach noch einmal auf
 const rahmenWin=()=>{if(WN)RAHMEN.um($('wins').firstElementChild,WRAHMEN[WN.kind]||WN.kind)};
 const refreshWin=(...kinds)=>{if(WN&&(!kinds.length||kinds.includes(WN.kind)))later(winRender)};
 const winRender=()=>renderWin(false);
 // Neu zeichnen erst, wenn kein Finger mehr auf einem Fenster/der Karte liegt (sonst gehen Taps verloren)
 function later(f){if(U.down){(U.pend||(U.pend=new Set())).add(f);return}f()}
 function flush(){U.down=false;if(!U.pend||!U.pend.size)return;setTimeout(()=>{if(U.down)return;const a=[...U.pend];U.pend.clear();a.forEach(f=>f())},90)}
 const coinChip=()=>`<div class="pchip wc">${ic('i-taler')}<span class="wcoins"><small>Deine Taler</small>${fmtN(hud().coins)}</span></div>`;
 ACT.close=()=>{if(!ihPflicht())closeWin()};
 // --- Auftragsbrett ---
 function normOrder(o,i){if(!o)return{wait:true,id:'w'+i};const inv=invMap();
  if(o.wait&&!o.items)return{wait:true,id:o.id,text:o.text,in:o.in,slot:o.slot,gem:o.gem};
  const items=toList(o.items),who=pick(o.from,o.npc);
  return{id:pick(o.id,i),items,who,gold:o.gold,gems:o.gems,zeug:o.zeug,zeugN:o.zeugN,whoName:pick(o.who&&typeof o.who==='string'?o.who:null,who&&(NPCN(who)||{}).name,''),family:o.family,note:o.note,
   mehr:o.mehr||0,stern:o.stern||0,coins:+pick(o.coins,o.reward&&o.reward.taler,0),xp:+pick(o.xp,o.reward&&o.reward.xp,0),hearts:+pick(o.vertrauen,o.hearts,o.trust,0),
   left:pick(o.left,o.until?Math.max(0,(o.until-CORE.now())/1000):undefined),can:pick(o.can,items.length&&items.every(([k,n])=>(inv[k]||0)>=n))}}
 WINS.orders=(a,st)=>{if(objState('brett')!=='ok'){const bau=objState('brett')==='bau';
   return{title:'Auftragsbrett',icon:ic('i-auftrag'),cls:'mid',body:ruinNote('brett',bau?'Das Auftragsbrett wird gerade gebaut.':'Das Auftragsbrett ist noch eine Ruine.',
    bau?'Sobald es fertig ist, hängen die Nachbarn hier ihre Wünsche auf.':'Reparier es, dann hängen die Nachbarn hier ihre Wünsche auf.',bau?'Baufortschritt ansehen':'Zur Ruine')}}
  const bc=G('card','brett')||{};const os=(G('orders')||[]).map(normOrder),inv=invMap(),nb=G('npcs')||[];
  const cards=os.map(o=>{if(o.wait)return`<div class="ord wait">${ic('i-uhr')}<b${o.in>0?` data-until="${CORE.now()+o.in*1000}" data-pre="Ein neuer Auftrag in " data-end="Gleich kommt ein neuer Auftrag"`:''}>${esc(o.in>0?'Ein neuer Auftrag in '+fmtR(o.in):(o.text||'Gleich kommt ein neuer Auftrag'))}</b>${o.gem&&o.in>1?`<button type="button" class="ord-gem${st.gem===o.slot?' conf':''}" data-a="ordgem" data-slot="${o.slot}" ${G('gems')>=o.gem?'':'data-arm="1"'}>${st.gem===o.slot?'Wirklich ausgeben?':'Sofort'} <span>${ic('i-diamant')}${o.gem}</span></button>`:''}</div>`;
   const conf=st.confirm===String(o.id);
   return`<div class="ord ${o.can?'can':''}${o.gold?' gold':''}"><span class="pinn"></span>${o.gold?'<b class="goldt">Goldener Zettel</b>':''}${o.who?`<div class="who">${pt(o.who)}${esc(o.whoName)}</div>`:''}`+
    `<div class="goods">${o.items.map(([k,n])=>{const v=inv[k]||0,ok=v>=n;return`<div class="gd ${ok?'':'miss'}" title="${esc(itemName(k))}">${itemIc(k)}${ok?`<span class="gok">${ic('i-haken')}</span>`:''}<b>${fmtN(Math.min(v,n))}/${n}</b></div>`}).join('')}</div>`+
    (o.left!=null?`<div class="tleft">${ic('i-uhr')}${fmtR(o.left)}</div>`:'')+
    `<div class="rew">${o.coins?`<span>${ic('i-taler')}${fmtN(o.coins)}${o.mehr?`<em class="schn" title="Bei Schnee zahlen die Nachbarn für warmes Essen mehr">${ic('w-schnee')}+${o.mehr}</em>`:''}${o.stern?`<em class="mst" title="Mehr Taler, weil deine Gebäude Sterne haben">+${o.stern}</em>`:''}</span>`:''}${o.xp?`<span>${ic('i-stern')}${o.xp}</span>`:''}${o.gems?`<span title="Diamant">${ic('i-diamant')}${o.gems}</span>`:''}${o.zeug?`<span title="${esc((DATA.zeug[o.zeug]||{}).name||itemName(o.zeug))} dazu">${ic(symFor(o.zeug))}+${o.zeugN||1}</span>`:''}</div>`+
    `<div class="oact"><button type="button" class="rnd${conf?' conf':''}" data-a="discard" data-id="${esc(o.id)}" aria-label="Auftrag ablehnen">${conf?'<b>Abnehmen?</b>':ic('i-muell')}</button>`+
    `<button type="button" class="btn-g ${o.can?'':'off'}" data-a="deliver" data-id="${esc(o.id)}" aria-label="Auftrag liefern">${ic('i-haken')}<span class="lf">Liefern</span></button></div></div>`});
  const list=cards.length?cards.join(''):`<div class="ord wait" style="grid-column:1/-1;min-height:120px">${ic('i-uhr')}<b>Gerade hängen keine Aufträge am Brett.</b></div>`;
  const nbr=nb.length?`<p class="sec">Von den Nachbarn</p><div class="nbrs">${nb.map(n=>{const o=os.find(x=>x.who===n.id&&!x.wait);
    return`<div class="nb">${pt(n.id)}<div><b>${esc(n.name)}${o?` <span style="font-size:12px;color:${o.can?'#2e6a22':'#b3262b'}">${o.items.map(([k,c])=>`${fmtN(Math.min(inv[k]||0,c))}/${c}`).join(' · ')}</span>`:''}</b><small>${esc(n.status||n.doing||'')}</small></div></div>`}).join('')}</div>`:'';
  const ready=os.filter(o=>!o.wait&&o.can).length;
  return{title:'Auftragsbrett'+(bc.maxStars?` (Stufe ${bc.stars} von ${bc.maxStars})`:''),sub:ready?(ready===1?'Ein Auftrag kann geliefert werden!':ready+' Aufträge können geliefert werden!'):'Die Nachbarn hängen hier ihre Wünsche auf',icon:ic('i-auftrag'),extra:coinChip(),
   body:`<div class="board b${os.length}">${list}</div>`+meiHtml(bc.meister)+(bc.upgrade?`<div style="margin-top:12px">${upHtml(bc.upgrade,'brett')}</div>`:'')+admHtml('brett')+nbr}};
 // Karten der neuen Bauten (vorerst nur im Testhof). Im richtigen Spiel steht hier nur der kleine Text; alles mit „(Test)“ gibt es nur im Testhof
 function tbCard(id){const n=WORLD[TBF[id]]();if(!GAME.admin||!n)return null;let s;
  if(id==='brunnen')s=n===1?'Eingestürzt. Mit Steinen und Holz wird er wieder heil.':n===2?'Hier wird gerade gemauert.':'Klares, kaltes Wasser. Schon Opa hat hier jeden Morgen den ersten Eimer hochgeholt.';
  else s=n===1?'Der Rahmen ist zerbrochen, überall wächst Unkraut. Repariert wird daraus dein erstes Feld.':'Hier wird gerade repariert.';
  return{id,state:'ok',title:TB[id][0],status:s,actions:(n<3?[{key:'tb:'+(n+1),label:n===1?'Reparieren (Test)':'Fertig bauen (Test)',icon:'i-hammer'}]:[]).concat(id==='brunnen'&&n===3?[{key:'tb:eimer',label:'Eimer hochholen',icon:'i-hand'}]:[])}}
 function hundWahl(wo){const d=G('hund');if(!d||(d.wo||'')===wo)return;GAME.hund({wo});CHARS.hundWo(wo);
  toast(wo==='heim'?d.n+' bleibt zu Hause.':wo==='frei'?d.n+' läuft jetzt frei auf dem Hof herum.':d.n+' kommt wieder mit!','i-pfote')}
 function tbDo(id,k){if(k==='tb:eimer'){WORLD.brunnenTipp();return}tbBau(id,+k.slice(3))}
 // Reparieren: erst hämmert die Figur, dann steht die Baustelle. „Fertig bauen“: steht in einer Sternenwolke da
 async function tbBau(id,n){closeCard();const o=WORLD.bauOrt(id);if(n===2){if(await hammern('hof',{...o,id})||WORLD[TBF[id]]()===1)tbSetz(id,2);return}
  if(WORLD[TBF[id]]()===2){tbSetz(id,3);CORE.emit('ausbau',{id,fertig:true,ort:o});GAME.adminDo.xp(10,[o.x,1.6,o.z]);}}
 // hingehen und mit dem Holzhammer arbeiten: für Brunnen und Beet, die es bisher nur im Testhof gibt
 async function hammern(area,o){if(!GAME.admin||RW.id||(GAME.queue&&GAME.queue.length)||CHARS.ort()[2]!==area)return false;const P=CHARS.hammerPlatz(o);if(!P)return false;
  if(P.sprung){CHARS.plopp(P.x,P.z,o.x,o.z);await warte(460)}else await CHARS.avatarGo(area,P.x,P.z);const d=CHARS.ort();if(d[2]!==area||Math.hypot(d[0]-P.x,d[1]-P.z)>1.2)return false;
  const ok=await CHARS.avatarDo('bauen',3.7);if(ok)await CHARS.hammerZurueck();return ok}
 function tbSetz(id,n){store.set('hof2-test'+TBF[id],n);const o=WORLD.bauOrt(id);if(id==='beet'){WORLD.beet(n===3?0:n);GAME.adminDo.beet(n===3,o.x,o.z)}else WORLD[TBF[id]](n);if(typeof LIFE!=='undefined')LIFE.play('build');if(!$('adm').hidden)admRender()}
 // ---- Hindernisse auf dem verlassenen Hof antippen: Blase mit Name und Werkzeug (nur Testhof) ----
 const ZG={axt:'Axt',spitzhacke:'Spitzhacke',saege:'Säge',schaufel:'Schaufel'},RM={id:null,el:null,v:null},ZGL=()=>store.get('hof2-testzeug',20),TLV=()=>GAME.admin?+store.get('hof2-testlv',30)||30:hud().lv;
 const zgN=z=>{if(!GAME.admin)return G('zeugN',z)||0;const s=store.get('hof2-testzeugs',null);return s&&s[z]!=null?s[z]:ZGL()};
 function rmAuf(id){const h=WORLD.hindernis(id);if(!h||RW.L.includes(id)||RW.id===id)return;if(WN)closeWin();closeCard();rmZu();W('highlight',id);const zu=TLV()<h.lv,voll=G('raeumPlatz',h)===false,n=voll?0:h.zeug?zgN(h.zeug):1,e=RM.el=document.createElement('div');RM.id=id;RM.v=new THREE.Vector3(h.x,Math.min(h.h,2.4)+.35,h.z);
  e.className='raeum'+(zu||!n?' fehlt':'');e.innerHTML=`<b>${esc(h.name)}</b><button type="button" class="rd" aria-label="${esc(h.name)}: ${h.tun}">${ic(h.zeug?'i-'+h.zeug:h.gross?'i-schere':'i-hand')}${zu?`<i>${ic('i-schloss')}</i>`:h.zeug?`<i>${zgN(h.zeug)}</i>`:''}</button><div class="gw">${zu?'Ab Level '+h.lv:voll?'Die Scheune ist voll':n?h.tun:'Es fehlt 1 '+ZG[h.zeug]}</div>`;
  e.querySelector('button').addEventListener('click',()=>{if(zu||!n){e.classList.remove('nein');void e.offsetWidth;e.classList.add('nein');return}rmWeg(id)});document.body.appendChild(e);rmPos()}
 function rmZu(){if(!RM.el)return;RM.el.remove();RM.el=null;RM.id=null;if(!CD)W('highlight',null)}
 function rmPos(){if(!RM.el)return;const p=WORLD.area==='hof'&&!ED.on?WORLD.project(RM.v,PO):null;if(!p){rmZu();return}const e=RM.el,w=e.offsetWidth/2+8,h=e.offsetHeight;if(p.x<-60||p.x>innerWidth+60||p.y<-40||p.y>innerHeight+90){rmZu();return}const X=clamp(p.x,w,innerWidth-w);let o=h+8;
  // Unter den Anzeigen oben bleiben, sonst liegt das runde Zeichen auf Talern, Diamanten oder der Aufgabe
  if(p.y<h+170)for(const q of document.querySelectorAll('#hudL,#hudR>.hrow')){const b=q.getBoundingClientRect();if(b.width&&X+w-8>b.left&&X-w+8<b.right&&p.y-h<b.bottom+4)o=Math.max(o,b.bottom+h+4)}
  e.style.transform=`translate3d(${X.toFixed(1)}px,${clamp(p.y,o,innerHeight-8).toFixed(1)}px,0) translate(-50%,-100%)`}
 // Abbauen: Die Figur geht hin, arbeitet mit dem passenden Werkzeug, das Hindernis wackelt bei jedem Treffer und verschwindet dann passend (fällt um, zerbricht, wird herausgezogen …). Mehrere Teile kommen der Reihe nach dran.
 // Art: [Bewegung, Treffer, Geräusch, Krümel, Ende, Abstand der Figur]
 const RA={unkraut:['jaeten',0,'rupf','laub','jaet',.95],distel:['zupfen',0,'rupf','laub','zupf',.85],busch1:['zupfen',0,'rupf','laub','zupf',1.05],busch:['spalten',3,'axt','laub','klein',1.5],hecke:['spalten',3,'axt','laub','klein',1.5],stumpf:['spalten',3,'axt','holz','klein',1.35],tot:['saegen',6,'saege','saege','fall',1.25],baum:['saegen',6,'saege','saege','fall',1.25],totgross:['saegen',8,'saege','saege','fall',1.3],baumgross:['saegen',8,'saege','saege','fall',1.3],stamm:['spalten',3,'axt','holz','bruch',1.4],stammgross:['spalten',5,'axt','holz','bruch',1.5],
  stein:['picken',2,'pick','stein','klein',1.2],fels:['picken',3,'pick','stein','klein',1.45],felsen:['picken',4,'pick','stein','klein',1.8],zaun:['spalten',3,'axt','holz','bruch',1.3],schuppen:['saegen',9,'saege','saege','bruch',2.5],schrott:['spalten',3,'axt','holz','bruch',1.6],tuempel:['schaufeln',4,'schaufel','erde','platt',2.2],see:['schaufeln',6,'schaufel','erde','platt',0],tor:['tragen',1,'heben','holz','heben',1.2],schild:['tragen',1,'heben','holz','heben',1.1],leine:['tragen',1,'heben','holz','heben',1.1],pflug:['tragen',1,'heben','erde','heben',1.2],scheuche:['tragen',1,'heben','laub','heben',1.1],pfuetze:['wischen',5,'wisch','wasser','weg',1.15],kiesel:['aufheben',0,'tipp','erde','kies',.62]};
 const RW={id:null,L:[],nr:0},laut=n=>{if(typeof LIFE!=='undefined')LIFE.play(n)},warte=ms=>new Promise(r=>setTimeout(r,ms));
 // eine kurze Bewegung laufen lassen: fn(0..1) je Bild
 const lauf=(sek,fn)=>new Promise(res=>{const t0=performance.now(),q=()=>{const u=Math.min(1,(performance.now()-t0)/sek/1000);fn(u);u<1?requestAnimationFrame(q):res()};requestAnimationFrame(q)});
 function rmWeg(id){rmZu();if(!WORLD.hindernis(id)||RW.L.includes(id)||RW.id===id)return;if(RW.L.length+(RW.id?1:0)+(GAME.queue||[]).length>=5){toast('Deine Warteschlange ist voll – höchstens 5 Aufgaben auf einmal.');return}RW.L.push(id);GAME.raeumN=RW.L.length+(RW.id?1:0);renderQueue();if(!RW.id&&!RW.wart)rmLos()}
 async function rmLos(){while(RW.L.length){if(DL&&DL.ge){RW.wart=true;while(DL&&DL.ge)await warte(200);RW.wart=false;if(!RW.L.length)break}const id=RW.id=RW.L.shift();GAME.raeumN=RW.L.length+1;renderQueue();while(GAME.queue&&GAME.queue.length)await warte(150);GAME.raeumt=true;let ok=false;try{ok=await rmEins(id)}catch(e){console.error(e)}finally{GAME.raeumt=false}WORLD.hindForm(id,null);RW.id=null;if(!ok)RW.L.length=0;GAME.raeumN=RW.L.length;renderQueue()}}
 // Gestrüpp und Disteln: Die Figur packt zu und zieht. Das Gestrüpp folgt den Händen: Es dehnt sich, löst sich mit Wurzelballen, wird ausgeschüttelt und fliegt zur Seite.
 async function zupfen(id,h,yaw,ux,uz){const Z=CHARS.ZUPF,y0=h.y,klein=h.art==='distel',gy=klein?.4:.36,wr=klein?.34:.62,M=new THREE.Matrix4(),R=new THREE.Quaternion(),A=new THREE.Vector3(uz,0,-ux),E=new THREE.Vector3(1,1,1),P=new THREE.Vector3(),V=new THREE.Vector3(),H0=new THREE.Vector3(),hier=new THREE.Vector3(h.x,y0,h.z);
  // geworfen wird zu der Seite, auf der weniger herumsteht
  const L=WORLD.hindernisse().map(i=>WORLD.hindernis(i)),voll=q=>L.filter(o=>o.id!==id&&Math.hypot(o.x-h.x-q*uz*1.7,o.z-h.z+q*ux*1.7)<1.5).length-q*(-ux)*.4,q=voll(1)<=voll(-1)?1:-1;CHARS.zupfSeite(q);
  let fertig=false,ok=false,zug=0,los=false,sch=0,fl=null,da=null,ende=false;const tun=CHARS.avatarDo('zupfen',Z.ende,{yaw}).then(r=>{fertig=true;ok=r});await warte(20);
  await new Promise(res=>{const bild=()=>{if(fertig&&(!ok||ende||!fl)){res();return}requestAnimationFrame(bild);const H=CHARS.haende(),t=fertig?Z.ende+1:H.t,g=CHARS.zupfZug(t);
   if(zug<3&&t>Z.zug[zug][0]+.12){zug++;laut('rupf');CHARS.staub(h.x,h.z,h.r*.6,5,'laub',.45);CHARS.staub(h.x,h.z,.25,3,'erde',.08)}
   if(t<Z.zug[0][0]){H0.set(H.x,H.y,H.z);return}
   if(t<Z.los){// festgewachsen: unten fest, oben geht es mit den Händen mit
    const dx=Math.max(-.5,Math.min(.5,(H.x-H0.x)/gy))*.8,dz=Math.max(-.5,Math.min(.5,(H.z-H0.z)/gy))*.8,s=1-.07*g,sy=1+.2*g,hub=zug>2?.07*g:0;M.set(s,dx,0,h.x,0,sy,0,y0+hub,0,dz,s,h.z,0,0,0,1);WORLD.hindForm(id,{frei:M,wurzel:hub>.02?wr:0});return}
   if(!los){los=true;laut('pop');CHARS.staub(h.x,h.z,.4,14,'erde',.12);WORLD.frischErde(h.x,h.z,klein?.5:.85)}
   const u=Math.min(1,(t-Z.los)/.2);
   if(!fl){const w=-.5*u+(t>Z.sch[0]&&t<Z.sch[1]?.22*Math.sin((t-Z.sch[0])*28):0);R.setFromAxisAngle(A,w);V.set(0,gy,0).applyQuaternion(R);P.set(H.x+ux*.26,H.y+.04,H.z+uz*.26).sub(V);if(u<1){da=da||hier.clone();P.lerpVectors(da,P,u*u*(3-2*u))}
    if(sch<3&&t>Z.sch[0]+.08+sch*.22){sch++;CHARS.staub(P.x,P.z,.22,6,'erde',P.y-y0);laut('tipp')}
    if(t>=Z.wurf){fl={t0:performance.now(),p:P.clone(),r:R.clone()};laut('heben')}M.compose(P,R,E);WORLD.hindForm(id,{frei:M,wurzel:wr});return}
   if(ende)return;const f=(performance.now()-fl.t0)/1000,x=fl.p.x+(q*uz*2.6+ux*.5)*f,z=fl.p.z+(-q*ux*2.6+uz*.5)*f,y=fl.p.y+2.3*f-6.2*f*f;
   if(y<=y0+.05&&f>.1){ende=true;laut('pop');CHARS.staub(x,z,.45,18,'laub',.25);CHARS.staub(x,z,.3,6,'erde',.1);M.makeScale(.001,.001,.001).setPosition(x,y0,z);WORLD.hindForm(id,{frei:M});return}
   const dreh=new THREE.Quaternion().setFromAxisAngle(V.set(ux,0,uz),-q*f*3.4);M.compose(P.set(x,y,z),dreh.multiply(fl.r),E);WORLD.hindForm(id,{frei:M,wurzel:wr})};bild()});await tun;return ok}
 // Jäten: Büschel für Büschel über die Schulter, das letzte fliegt hoch. Jedes fünfte Mal sitzt es so fest, dass die Figur auf den Po plumpst
 async function jaeten(id,h,yaw,ux,uz){const J=CHARS.JAET,pl=(jaeten.n=(jaeten.n||0)+1)%5===3,E=pl?J.p.ende:J.ende,los=pl?J.p.los:J.los,wurf=pl?los+.04:J.wurf,y0=h.y,M=new THREE.Matrix4(),R=new THREE.Quaternion(),Q=new THREE.Quaternion(),X=new THREE.Vector3(uz,0,-ux),P=new THREE.Vector3(),S=new THREE.Vector3(),B=[],KL=[1,.84,.68,.52,.36];CHARS.plumps(pl);
  let fertig=false,ok=false,t0=0,k=1,kz=1,raus=false,wackel=0,vor=performance.now();const tun=CHARS.avatarDo('jaeten',E,{yaw}).then(r=>{fertig=true;ok=r});await warte(20);
  const {zeig,flug}=bflug(X,y0,true);
  await new Promise(res=>{const bild=()=>{const n=performance.now(),dt=Math.min(.05,(n-vor)/1000);vor=n;if(fertig&&(!ok||B.every(b=>!b||b.weg))){for(let i=0;i<6;i++)WORLD.bueschel(i,null);res();return}requestAnimationFrame(bild);const H=CHARS.haende(),t=fertig?E+1:H.t;
   // die vier schnellen Büschel: greifen, rausrupfen, über die Schulter
   for(let i=0;i<4;i++){const u=(t-J.griff[i])/J.dau,a=i%2?H.l:H.r,w=i%2?1:-1;if(u>.36&&!B[i]&&t0<=i){t0=i+1;B[i]={s:.95+.1*(i%2),q:new THREE.Quaternion().setFromAxisAngle(X,-.3)};laut('rupf');kz=KL[i+1];wackel=1;CHARS.staub(a[0],a[2],.25,5,'laub',a[1]-y0);CHARS.staub(a[0],a[2],.2,4,'erde',Math.max(.05,a[1]-y0-.1))}
    const b=B[i];if(!b)continue;if(!b.v){const uu=Math.min(1,(u-.36)/.36);b.q.setFromAxisAngle(X,-.3-1.5*uu);b.p=[a[0],a[1]-.02,a[2]];zeig(i,...b.p,b.s,b.q);if(u>=J.ab)b.v=[-ux*2.1+w*uz*.75,2.5,-uz*2.1-w*ux*.75]}else flug(i,b,dt)}
   // das große Büschel mit beiden Händen
   if(t>los&&!raus){raus=true;kz=0;laut('pop');CHARS.staub(h.x,h.z,h.r*.6,14,'laub',.35);CHARS.staub(h.x,h.z,.35,10,'erde',.1);B[4]={s:1.7,q:new THREE.Quaternion()}}
   const b=B[4];if(b){if(!b.v){b.p=[H.x,H.y,H.z];zeig(4,...b.p,b.s,b.q.setFromAxisAngle(X,-.25));if(t>=wurf){b.v=pl?[-ux*1.35,3.1,-uz*1.35]:[-ux*1.7+uz*1.1,3.7,-uz*1.7-ux*1.1];laut('heben')}}
    else if(pl&&!b.auf){// landet auf dem Kopf, wird abgeschüttelt
     if(!b.kopf&&t<J.p.kopf){const u=Math.min(1,(t-wurf)/(J.p.kopf-wurf)),K=H.kopf;b.p0=b.p0||b.p.slice();const x=b.p0[0]+(K[0]-b.p0[0])*u,z=b.p0[2]+(K[2]-b.p0[2])*u,y=b.p0[1]+(K[1]-b.p0[1])*u+2.6*u*(1-u);zeig(4,x,y,z,b.s*(1-.25*u),b.q.setFromAxisAngle(X,-.25-u*6.03))}
     else if(t<J.p.sch[1]){if(!b.kopf){b.kopf=1;laut('tipp');CHARS.staub(H.kopf[0],H.kopf[2],.3,7,'laub',H.kopf[1]-y0);CHARS.staub(H.kopf[0],H.kopf[2],.2,5,'erde',H.kopf[1]-y0)}const w=t>J.p.sch[0]?Math.sin((t-J.p.sch[0])*36)*.3:0;b.p=H.kopf.slice();zeig(4,...b.p,b.s*.75,b.q.setFromAxisAngle(S.set(ux,0,uz),w))}
     else{b.auf=1;b.s*=.75;b.v=[uz*1.5-ux*.4,1.6,-ux*1.5-uz*.4];b.p=H.kopf.slice()}}
    else flug(4,b,dt)}
   if(pl&&t>J.p.po&&!jaeten.po){jaeten.po=1;const o=CHARS.ort();CHARS.staub(o[0]-ux*.35,o[1]-uz*.35,.6,14,'erde',.08);laut('pop')}if(t<J.p.los)jaeten.po=0;
   k+=(kz-k)*Math.min(1,dt*16);wackel*=Math.exp(-dt*7);const zt=t>J.big&&!raus?.07*Math.sin(t*40)*Math.min(1,(t-J.big)*3):0;WORLD.hindForm(id,{s:Math.max(.02,k),sy:1+(zt?.12:0),kipp:zt+.1*wackel*Math.sin(n/28),ax:uz,az:-ux})};
   bild()});await tun;return ok}
 // Fliegende Büschel: zeig setzt eins hin, flug lässt es im Bogen fallen, kurz liegen und verschwinden
 function bflug(X,y0,erde){const M=new THREE.Matrix4(),P=new THREE.Vector3(),S=new THREE.Vector3(),Q=new THREE.Quaternion();const zeig=(i,x,y,z,s,q)=>{M.compose(P.set(x,y,z),q,S.setScalar(s));WORLD.bueschel(i,M,!erde)};
  return{zeig,flug(i,b,dt){if(b.weg)return;if(b.liegt!=null){b.liegt+=dt;const s=b.s*Math.max(0,1-Math.max(0,b.liegt-.35)/.3);if(s<=0){b.weg=true;WORLD.bueschel(i,null);return}zeig(i,...b.p,s,b.q);return}
    b.v[1]-=8.5*dt;for(let a=0;a<3;a++)b.p[a]+=b.v[a]*dt;b.q.premultiply(Q.setFromAxisAngle(X,-dt*(b.dr||7)));if(b.v[1]<0&&b.p[1]<y0+.12){b.p[1]=y0+.12;b.liegt=0;CHARS.staub(b.p[0],b.p[2],.25,b.s>1.5?12:6,'laub',.12);if(erde)CHARS.staub(b.p[0],b.p[2],.2,4,'erde',.06)}zeig(i,...b.p,b.s,b.q)}}}
 // Mit der großen Heckenschere: Schnitt für Schnitt kürzer, beim großen Schnitt fällt der Rest um
 async function schneiden(id,h,yaw,ux,uz){const J=CHARS.SCHERE,y0=h.y,X=new THREE.Vector3(uz,0,-ux),B=[],HO=[.86,.66,.47,.3],{zeig,flug}=bflug(X,y0),hh=Math.max(.5,Math.min(1.1,h.h||.8));let fertig=false,ok=false,nr=0,k=1,kz=1,luft=0,vor=performance.now();const tun=CHARS.avatarDo('schneiden',J.ende,{yaw}).then(r=>{fertig=true;ok=r});await warte(20);
  await new Promise(res=>{const bild=()=>{const n=performance.now(),dt=Math.min(.05,(n-vor)/1000);vor=n;if(fertig&&(!ok||B.every(b=>!b||b.weg))){for(let i=0;i<6;i++)WORLD.bueschel(i,null);CHARS.schere(null);res();return}requestAnimationFrame(bild);const t=fertig?J.ende+1:CHARS.haende().t,sm=(a,b)=>{const u=Math.max(0,Math.min(1,(t-a)/(b-a)));return u*u*(3-2*u)};
   if(fertig)CHARS.schere(null);else CHARS.schere([h.x,y0+hh*(nr<4?[.95,.72,.52,.34][nr]:.12),h.z],sm(.02,.2)*(1-sm(J.ende-.2,J.ende-.03)),sm(J.gross+.16,J.gross+.42)*(1-sm(J.ende-.2,J.ende)));
   if(nr<4&&t>=J.s[nr]){const s=nr%2?1:-1;kz=HO[nr];laut('schnipp');CHARS.staub(h.x,h.z,h.r*.6,9,'laub',hh*k);B[nr]={s:.8+.1*(nr%2),q:new THREE.Quaternion(),p:[h.x,y0+hh*k*.8,h.z],v:[s*uz*1.25+ux*.5,2.7,-s*ux*1.25+uz*.5],dr:s*9};nr++}
   else if(nr===4&&t>=J.gross){nr=5;kz=0;laut('schnapp');CHARS.staub(h.x,h.z,h.r*.7,20,'laub',.3);CHARS.staub(h.x,h.z,.35,6,'erde',.06);B[4]={s:1.7,q:new THREE.Quaternion(),p:[h.x,y0+.18,h.z],v:[ux*1.1,2.9,uz*1.1],dr:-4}}
   if(luft<2&&t>=J.luft[luft]){luft++;laut('schnipp')}
   B.forEach((b,i)=>b&&flug(i,b,dt));k+=(kz-k)*Math.min(1,dt*26);const zt=nr===4&&t>2?.05*Math.sin(t*38):0;WORLD.hindForm(id,{s:kz?.9+.1*k:Math.max(.02,k*3),sy:Math.max(.05,kz?k/(.9+.1*k):1),kipp:zt,ax:uz,az:-ux})};bild()});await tun;return ok}
 async function rmEins(id){const h=WORLD.hindernis(id);if(!h)return true;if(h.zeug&&zgN(h.zeug)<1)return false;if(G('raeumPlatz',h)===false){toast('Die Scheune ist voll. Dafür ist gerade kein Platz.','i-lager');return false}const[anim,n,ton,art,ende,ab]=RA[h.art],holz=HOLZ.kann(h),[r,gern]=holz?HOLZ.platz(h):[h.art==='see'?h.r+1.1:ab];
  // hingehen; was ringsum zugewachsen ist, erreicht die Figur mit einem „Plopp“
  const von=CHARS.ort(),P=CHARS.arbeitsPlatz(h.x,h.z,r,gern);if(P){if(P.sprung)await CHARS.hinSprung(P,h.x,h.z);else await CHARS.avatarGo('hof',P.x,P.z)}const da=CHARS.ort();if(da[2]!=='hof'||!P||Math.hypot(da[0]-P.x,da[1]-P.z)>1.2)return false;
  const dx=h.x-da[0],dz=h.z-da[1],d=Math.hypot(dx,dz)||1,ux=dx/d,uz=dz/d,yaw=Math.atan2(dx,dz),rand=Math.max(0,d-Math.min(h.r*.7,1.1)),hx=da[0]+ux*rand,hz=da[1]+uz*rand,klein=ende==='klein'||ende==='platt',hoch=/faellen|saegen/.test(anim)?.9:.35;let g=1,ruck=0,ganz=false;
  const ok=ende==='kies'?await KIESEL.los(id,h,yaw,laut):ende==='zupf'?await zupfen(id,h,yaw,ux,uz):ende==='jaet'?await(h.gross?schneiden:jaeten)(id,h,yaw,ux,uz):await(f=>holz?HOLZ.hind(h,f).then(q=>{ganz=q.ganz;return q.ok}):CHARS.avatarDo(anim,CHARS.taktDauer(anim,n),{yaw,hieb:f}))(i=>{if(!holz)laut(ton);const x=art==='wasser'?h.x:hx,z=art==='wasser'?h.z:hz;CHARS.staub(x,z,art==='wasser'?h.r*.8:.35,art==='wasser'?7:art==='saege'?4:7,art,art==='wasser'?.1:hoch);
   if(anim==='schaufeln'){CHARS.staub(h.x-ux*h.r*.4,h.z-uz*h.r*.4,h.r*.6,8,'erde',.7);if(h.art==='see')WORLD.seeFuell(id,i/n)}
   const g0=g;g=ende==='weg'?1-i/n:klein?1-.62*i/n:1;const nr=++RW.nr,st=ende==='weg'||anim==='schaufeln'?0:anim==='saegen'?.012:.05;lauf(.3,u=>{if(RW.nr!==nr||RW.id!==id)return;const w=st*Math.sin(u*22)*(1-u),k=g0+(g-g0)*Math.min(1,u*2.5);WORLD.hindForm(id,ende==='platt'?{sy:k}:{s:Math.max(.02,k),kipp:w,ax:uz,az:-ux})})});
  if(!ok)return false;if(h.art==='see')WORLD.seeFuell(id,1);
  if(h.zeug&&GAME.admin){const s=store.get('hof2-testzeugs',null)||{};s[h.zeug]=zgN(h.zeug)-1;store.set('hof2-testzeugs',s)}
  RW.nr++;const F=f=>WORLD.hindForm(id,f),fest=()=>{WORLD.hindWeg(id);GAME.geraeumt(h);if(h.art==='kiesel')WORLD.frischErde(h.x,h.z,.34);else if(!/pfuetze|unkraut|distel|busch1/.test(h.art))WORLD.frischErde(h.x,h.z,Math.min(h.art==='see'?h.r+1:2.4,Math.max(.8,h.r*(ende==='fall'?.75:1))))};
  if(ganz){/* gefallen, zerlegt und eingesammelt: holz.js */}
  else if(ende==='fall'){// kippt von der Figur weg, erst langsam, dann schnell
   laut('bruch');await lauf(1.15,u=>F({kipp:1.5*Math.pow(u,2.6),ax:uz,az:-ux}));laut('fall');const L=h.art.startsWith('tot')?2.4:h.art==='baumgross'?4.4:3;for(let i=1;i<4;i++)CHARS.staub(h.x+ux*L*i/3,h.z+uz*L*i/3,1,7,h.art.startsWith('tot')?'holz':'laub',.4);await lauf(.22,u=>F({kipp:1.5+.05*Math.sin(u*9)*(1-u),ax:uz,az:-ux}));await lauf(.45,u=>F({kipp:1.5,ax:uz,az:-ux,s:Math.max(.02,1-u*u)}))}
  else if(ende==='bruch'){laut('bruch');CHARS.staub(h.x,h.z,h.r*.8,16,'holz',.6);await lauf(.42,u=>F({s:1-.35*u,sy:Math.max(.04,1-u*.96),kipp:.12*u,ax:uz,az:-ux}))}
  else if(ende==='heben'){await lauf(.4,u=>F({dx:-ux*d*.55*u,dz:-uz*d*.55*u,dy:1.5*u,s:Math.max(.02,1-u*.97)}))}
  else if(klein){CHARS.staub(h.x,h.z,h.r*.8,14,art==='saege'?'holz':art,.35);if(ende==='klein'){laut(art==='stein'?'bruch':'pop');await lauf(.2,u=>F({s:Math.max(.02,g*(1-u))}))}}
  fest();const jetzt=CHARS.ort();if(P.sprung&&!RW.L.length&&von[2]==='hof'&&!CHARS.erreicht(jetzt[0],jetzt[1],von[0],von[1])){if(!CHARS.zuFuss())CHARS.plopp(von[0],von[1],h.x,h.z);else await CHARS.raus(von[0],von[1])}return true}
 // ---- Hund aussuchen: einmal, sobald die Hundehütte fertig ist (Rasse, Geschlecht, Name) ----
 const HD={labrador:['Labrador','Verfressen, treu, liebt Wasser'],golden:['Golden Retriever','Sanft und fröhlich, trägt dir gern alles hinterher'],dackel:['Dackel','Klein, mutig und ziemlich stur'],muensterlaender:['Münsterländer','Von hier! Liebt lange Runden durchs Feld'],schaeferhund:['Schäferhund','Klug und wachsam, lernt schnell'],hovawart:['Hovawart','Der alte Hofwächter, ruhig und gemütlich'],spitz:['Spitz','Flauschig und meldet jeden Besuch'],rottweiler:['Rottweiler','Stark wie ein Bär, verschmust wie eine Katze']};
 const HDN={m:['Bruno','Bobby','Balu','Emil','Oskar','Anton','Rudi','Max'],w:['Emma','Frieda','Lotte','Bella','Paula','Mina','Greta','Luna']},HDB={};
 const hdBild=k=>HDB[k]||(HDB[k]=CHARS.hundBild(k,'m'));
 // kleine Bilder nacheinander zeichnen, damit das Fenster sofort aufgeht
 function hdFuell(){clearTimeout(U.hdT);U.hdT=setTimeout(()=>{if(!WN||WN.kind!=='hund')return;const i=$('wins').querySelector('img[data-hb]');if(!i)return;const k=i.dataset.hb;i.removeAttribute('data-hb');i.src=hdBild(k);hdFuell()},30)}
 // der gewählte Hund lebt in der Vorschau
 function hdSchau(){cancelAnimationFrame(U.hdR);let t=0;const lauf=n=>{const c=$('hd-live');if(!c||!WN||WN.kind!=='hund')return;U.hdR=requestAnimationFrame(lauf);if(n-t<30)return;const dt=t?(n-t)/1000:0;t=n;try{CHARS.hundSchau(c,WN.st.k,WN.st.s,dt)}catch(e){cancelAnimationFrame(U.hdR);console.warn('Vorschau',e)}};U.hdR=requestAnimationFrame(lauf)}
 CORE.on('ui:close',e=>{if(e&&e.kind==='hund'){clearTimeout(U.hdT);cancelAnimationFrame(U.hdR);CHARS.hundBildEnde()}});
 // Einen Hund gibt es erst, wenn die Hütte fertig ist und einer ausgesucht wurde
// Gleicht einmal je Sekunde ab, ob und welcher Hund da ist
 const hdSetz=()=>{const d=G('hund'),da=!!(d&&CHARS.HUNDE[d.k]&&WORLD.huette()===3),k=da?d.k+d.s:'';if(hdSetz.da===k)return;hdSetz.da=k;if(da)CHARS.setHund(d.k,d.s);CHARS.hundDa(da);CHARS.hundWo(da?d.wo||'':'',true)};
 // Die Hütte ist fertig und noch leer: Das Auswahlfenster geht von selbst auf, sobald nichts anderes offen ist. Weggeklickt bleibt der Knopf in der Karte
 function hdTakt(){hdSetz();if(U.hdGefragt||WORLD.huette()!==3||G('hund')||WN||CD||ED.on||POP.q.length||/\b(dlg|fish|card)-open\b/.test(body().className)||WORLD.area!=='hof')return;if((U.hdW=(U.hdW||0)+1)<3)return;U.hdGefragt=1;openWin('hund')}
 WINS.hund=(a,st)=>{if(!st.k){const d=G('hund')||{};st.k=HD[d.k]?d.k:'labrador';st.s=d.s==='w'?'w':'m';st.n=d.n||HDN[st.s][0]}hdFuell();hdSchau();const h=HD[st.k];
  return{title:'Wer zieht in die Hundehütte?',sub:'Such dir deinen Hofhund aus',icon:ic('i-pfote'),cls:'',body:`<div class="hdw"><div class="hd-b"><canvas id="hd-live" width="560" height="560"></canvas><div class="hd-n">${esc(h[0])}<small>${esc(h[1])}</small></div></div><div><div class="hd-g">`+
   Object.keys(HD).map(k=>`<button type="button" class="hd-k ${k===st.k?'on':''}" data-a="hdk" data-id="${k}"><img ${HDB[k]?`src="${HDB[k]}"`:`data-hb="${k}" src="data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw=="`} alt="">${esc(HD[k][0]).replace('Golden Retriever','Golden<br>Retriever').replace('Münsterländer','Münster&shy;länder')}</button>`).join('')+
   `</div><div class="hd-s"><button type="button" class="m ${st.s==='m'?'on':''}" data-a="hds" data-id="m">${ic('i-mann')}Männlich</button><button type="button" class="w ${st.s==='w'?'on':''}" data-a="hds" data-id="w">${ic('i-frau')}Weiblich</button></div>`+
   `<div class="hd-e"><input id="hdn" maxlength="14" value="${esc(st.n)}" aria-label="Name des Hundes" autocomplete="off" spellcheck="false"><button type="button" data-a="hdw" aria-label="Anderer Vorschlag">${ic('i-wuerfel')}</button></div></div></div>`,
   foot:`<button type="button" class="btn-g wide" data-a="hdok">${esc((st.n||'').trim()||'Dein Hund')} zieht ein!</button>`}};
 const hdN=()=>{const i=$('hdn');if(i)WN.st.n=i.value};
 ACT.hdk=d=>{hdN();WN.st.k=d.id;renderWin(false)};ACT.hds=d=>{hdN();const st=WN.st,alt=HDN[st.s].includes(st.n.trim());st.s=d.id;if(alt||!st.n.trim())st.n=HDN[st.s][0];renderWin(false)};
 ACT.hdw=()=>{const st=WN.st,L=HDN[st.s];st.n=L[(L.indexOf(st.n)+1)%L.length];renderWin(false)};ACT.hdok=()=>{hdN();const st=WN.st,n=st.n.trim()||'Dein Hund';GAME.hund({k:st.k,s:st.s,n});closeWin();hdSetz();if(WORLD.huette()===3&&!G('tut')){GAME.S.hund.erkl=1;const er=st.s==='w'?['eine feine Nase','sie','ihr']:['eine feine Nase','er','ihm'];setTimeout(()=>onDialog({who:'heinz',name:whoName('heinz'),lines:[`Na, ${n}! Willkommen auf dem Hof. Guck dir die Nase an, die taugt was.`,`Unterwegs bleibt ${n} schon mal stehen und buddelt. Hängt danach eine Sprechblase über ${er[2]}, tipp drauf. Dann legt ${er[1]} dir den Fund hin.`,`Mal ist es Holz, mal ein Stein oder ein paar Taler. Soll ${n} lieber zu Hause bleiben, stell das an der Hundehütte ein. Dann gibt es aber auch keine Funde.`]}),2600);return}toast(WORLD.huette()===3?n+' ist jetzt dein Hofhund!':n+' zieht ein, sobald die Hundehütte fertig ist.','i-pfote')};

 /* ---------- FIGUR GESTALTEN (am 24.12.2026 abgenommen: am Anfang jedes neuen Spiels, danach über das Menü) ---------- */
 const IT=[['haar','Haare'],['gesicht','Gesicht'],['kleid','Kleidung'],['hut','Mütze']],IBC={};let ibN=0;
 const ihNamen=['Kiebitzhof','Apfelhof','Hof Morgentau','Lindenhof','Hof Löwenzahn','Eulenhof','Hof am Bach'];
 // Kleine Bilder einzeln nachladen, damit das Fenster sofort da ist
 // Bis das neue Bild fertig ist, bleibt das alte stehen; was man gerade sieht, kommt zuerst dran, die große Vorschau immer vor den kleinen
 const IBL={};function ihFuell(warte){clearTimeout(U.ihT);U.ihT=setTimeout(()=>{if(!WN||WN.kind!=='ich')return;const L=[...$('wins').querySelectorAll('img[data-ib]')],i=L.find(e=>{const r=e.getBoundingClientRect();return r.bottom>0&&r.top<innerHeight&&r.right>0&&r.left<innerWidth})||L[0];if(!i)return;const k=i.dataset.ib;i.removeAttribute('data-ib');if(!IBC[k]){if(++ibN>160){for(const q in IBC)delete IBC[q];ibN=0}const[kopf,c]=k.split('~');IBC[k]=CHARS.ichBild(Object.fromEntries(c.split(',').map(x=>x.split(':')).map(([a,b])=>[a,+b])),+kopf)}i.src=IBL[i.dataset.ort]=IBC[k];ihFuell(24)},warte||110)}
 function ihSchau(){cancelAnimationFrame(U.ihR);let t=0;const lauf=n=>{const c=$('ih-live');if(!c||!WN||WN.kind!=='ich')return;U.ihR=requestAnimationFrame(lauf);if(n-t<30)return;const P=c.parentNode,q=Math.min(2,devicePixelRatio||1),cw=Math.min(960,Math.round(P.clientWidth*q)),ch=Math.min(960,Math.round(P.clientHeight*q));if(cw>9&&ch>9&&(c.width!==cw||c.height!==ch)){c.width=cw;c.height=ch}const dt=t?Math.min(.1,(n-t)/1000):0;t=n;if(!U.ihZ)U.ihG=(U.ihG||0)*Math.exp(-.6*dt);try{CHARS.ichSchau(c,WN.st.c,dt,U.ihG||0,WN.st.t==='kleid'?0:1)}catch(e){cancelAnimationFrame(U.ihR);console.warn('Vorschau',e)}};U.ihR=requestAnimationFrame(lauf)}
 // Figur mit dem Finger drehen; danach dreht sie sich langsam zurück
 document.addEventListener('pointerdown',e=>{if(e.target.id!=='ih-live')return;U.ihG=(U.ihG||0)%(Math.PI*2);U.ihZ=[e.pointerId,e.clientX,U.ihG];e.preventDefault()});document.addEventListener('pointermove',e=>{const z=U.ihZ;if(z&&z[0]===e.pointerId)U.ihG=z[2]+(e.clientX-z[1])*.014});for(const k of['pointerup','pointercancel'])document.addEventListener(k,()=>{U.ihZ=null});
 CORE.on('ui:close',e=>{if(e&&e.kind==='ich'){if(GAME.warten){if(!INTRO.laeuft)GAME.warten=false;if(!G('ich'))GAME.ich({c:{...CHARS.ICH0},n:'',hof:''})}clearTimeout(U.ihT);cancelAnimationFrame(U.ihR);CHARS.ichEnde()}});
 WINS.ich=(a,st)=>{const I=CHARS.ICH;if(!st.c){const g=G('ich')||{};st.c={...CHARS.ICH0,...(g.c||{})};st.n=g.n||'';st.hof=g.hof||'';st.t='haar'}ihFuell();ihSchau();const c=st.c,vor=$('ih-live');if(vor)queueMicrotask(()=>{const n=$('ih-live');if(n&&n!==vor)n.replaceWith(vor)});   // dieselbe Leinwand bleibt stehen, darum ist die Vorschau nie leer
 
  const bild=(f,L,kopf)=>`<div class="ih-g">${L.map(([k,n],i)=>{if(kopf===2)i=k;const q={...c,[f]:i};if(kopf&&kopf<3&&f!=='m'){q.m=0}const key=(kopf|0)+'~'+Object.entries(q).map(x=>x.join(':')).join(',');return`<button type="button" class="hd-k ${c[f]===i?'on':''}" data-a="ihs" data-f="${f}" data-v="${i}"><img data-ort="ib${f+i}" ${IBC[key]?`src="${IBL['ib'+f+i]=IBC[key]}"`:`data-ib="${key}" src="${IBL['ib'+f+i]||'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw=='}"`} alt="">${n}</button>`}).join('')}</div>`;
  const farb=(f,L,n)=>`<h4 class="ih-h">${n}</h4><div class="ih-f">${L.map((h,i)=>`<button type="button" class="${c[f]===i?'on':''}" data-a="ihs" data-f="${f}" data-v="${i}" style="--c:${h}" aria-label="${n} ${i+1}"></button>`).join('')}</div>`;
  const an=(f,n)=>`<button type="button" class="ih-an ${c[f]?'on':''}" data-a="ihs" data-f="${f}" data-v="${c[f]?0:1}">${n}</button>`;
  const WIMN=[[0,'Ohne'],[2,'Kurz'],[1,'Normal'],[3,'Lang'],[4,'Geschwungen']];
  const feld=(id,n,v,max,ph)=>{const f=st.fehlt&&!v.trim();return`<label class="${f?'fehlt':''}"><span>${n}${f?' fehlt noch':''}</span><input id="${id}" maxlength="${max}" value="${esc(v)}" placeholder="${ph}" required aria-required="true" aria-invalid="${!!f}" autocomplete="off" spellcheck="false"></label>`};
  const T={haar:()=>'<h4 class="ih-h">Frisur</h4>'+bild('f',I.frisur,1)+farb('hf',I.haar,'Haarfarbe'),gesicht:()=>farb('h',I.haut,'Hautfarbe')+`<h4 class="ih-h">Dazu</h4><div class="ih-x">${an('s','Sommersprossen')}</div>`+'<h4 class="ih-h">Brille</h4>'+bild('br',I.brille,1).replace('ih-g','ih-g drei')+'<h4 class="ih-h">Wimpern</h4>'+bild('w',WIMN,2).replace('ih-g','ih-g drei')+(c.g?'':'<h4 class="ih-h">Bart</h4>'+bild('ba',I.bart,1).replace('ih-g','ih-g drei')),
   kleid:()=>'<h4 class="ih-h">Anziehen</h4>'+bild('k',I.kleid,0).replace('ih-g','ih-g drei')+farb('kf',I.farbe,'Farbe')+farb('b',I.hose,'Hose')+'<h4 class="ih-h">Schuhe</h4>'+bild('sc',I.schuh,3).replace('ih-g','ih-g drei'),hut:()=>'<h4 class="ih-h">Auf dem Kopf</h4>'+bild('m',I.hut,1).replace('ih-g','ih-g drei')+(c.m?farb('mf',I.farbe,'Farbe'):'')};
  return{fest:ihNeu(),title:'Wer zieht auf den Hof?',sub:'Gestalte deine Figur und gib dem Hof einen Namen',icon:ic('i-nachbarn'),cls:'',body:`<div class="hdw ihw"><div class="ih-li"><div class="hd-b"><canvas id="ih-live" width="880" height="880"></canvas><button type="button" class="ih-w" data-a="ihw" aria-label="Zufällig würfeln">${ic('i-wuerfel')}</button><div class="hd-n">${esc(st.n.trim()||'Du')}<small>${esc(st.hof.trim()||'Dein Hof')}</small></div></div><div class="ih-al"><input type="range" id="ih-al" min="18" max="60" step="1" value="${c.al||25}" style="--p:${((c.al||25)-18)/.42}%" aria-label="Alter"><b>${c.al||25} Jahre</b></div></div>`+
   `<div><div class="ih-e">${feld('ihn','Dein Name',st.n,14,'Wie heißt du?')}${GAME.admin||GAME.probe?((G('ich')||{}).hof||'').trim()&&!ihNeu()?`<p class="ih-hf">${ic('s-schildb')}<span>Den Namen vom Hof änderst du vorn am Hofschild.</span></p>`:feld('ihh','Name vom Hof',st.hof,15,'Wie heißt er?'):feld('ihh','Name vom Hof',st.hof,15,'Wie heißt er?')}</div>`+
   `<div class="hd-s ih-s">${[['m','mann','Männlich'],['w','frau','Weiblich']].map(([q,i,n],v)=>`<button type="button" class="${q} ${(c.g|0)===v?'on':''}" data-a="ihg" data-v="${v}">${ic('i-'+i)}${n}</button>`).join('')}</div>`+
   `<div class="ih-t" role="tablist">${IT.map(([k,n])=>`<button type="button" role="tab" aria-selected="${st.t===k}" class="${st.t===k?'on':''}" data-a="iht" data-id="${k}">${n}</button>`).join('')}</div><div class="ih-l">${T[st.t]()}</div></div></div>`,
   foot:`<button type="button" class="btn-g wide" data-a="ihok">So sehe ich aus!</button>`}};
 /* Männlich oder weiblich: Wer noch nichts geändert hat, bekommt gleich eine passende Frisur dazu; alles lässt sich danach frei mischen */
 const IHG=[{f:0,w:0,k:0,kf:0},{f:6,w:1,k:1,kf:2}];
 ACT.ihg=d=>{const st=ihL(),c=st.c,v=+d.v,A=IHG[c.g|0],B=IHG[v];if((c.g|0)===v)return;if(Object.keys(A).every(k=>c[k]===A[k]))Object.assign(c,B);else{c.w=B.w;if(v&&c.f<3)c.f=B.f;else if(!v&&c.f>4)c.f=B.f;if(!v&&(c.k===4||c.k>14))c.k=0}if(v)c.ba=0;c.g=v;renderWin(false)};
 // Das Holzschild unter der Figur schreibt beim Tippen mit
 document.addEventListener('input',e=>{const h=e.target.id==='ihh';if(!h&&e.target.id!=='ihn')return;const t=document.querySelector('.ihw .hd-n');if(t)(h?t.lastChild:t.firstChild).textContent=e.target.value.trim()||(h?'Dein Hof':'Du');if(WN&&WN.st.fehlt)ihMark()});
 // Alter: Die Figur verändert sich schon beim Ziehen, die kleinen Bilder erst beim Loslassen
 document.addEventListener('input',e=>{if(e.target.id!=='ih-al'||!WN||WN.kind!=='ich')return;const v=+e.target.value;e.target.style.setProperty('--p',(v-18)/.42+'%');e.target.nextElementSibling.textContent=v+' Jahre';WN.st.c.al=v});document.addEventListener('change',e=>{if(e.target.id==='ih-al'&&WN&&WN.kind==='ich'){ihL();renderWin(false)}});
 const ihL=()=>{const st=WN.st,n=$('ihn'),h=$('ihh');if(n)st.n=n.value;if(h)st.hof=h.value;return st};
 ACT.iht=d=>{ihL().t=d.id;renderWin(false)};ACT.ihs=d=>{ihL().c[d.f]=+d.v;renderWin(false)};
 ACT.ihw=()=>{const st=ihL(),I=CHARS.ICH,r=n=>Math.floor(Math.random()*n),g=r(2),L={farbe:I.farbe.length,hose:I.hose.length,hut:I.hut.length};st.c={g,f:Math.random()<.6?(g?[14,15,17,18,19,20,21,22,23,24]:[12,13,14,15,16,17,24])[r(g?10:7)]:g?[1,3,4,5,6,7,8,9][r(8)]:r(6),hf:r(9),h:r(I.haut.length),k:Math.random()<.65?6+r(g?12:9):g?r(6):[0,1,2,3,5][r(5)],kf:r(L.farbe),b:r(L.hose),m:Math.random()<.35?1+r(L.hut-1):0,mf:r(L.farbe),sc:Math.random()<.35?1+r(6):0,al:18+r(43),br:Math.random()<.25?1+r(4):0,s:+(Math.random()<.4),w:g?r(5):0,ba:!g&&Math.random()<.3?1+r(6):0};if(!st.hof.trim())st.hof=ihNamen[r(ihNamen.length)];renderWin(false)};
 /* Beide Namen sind Pflicht (Bastian, 26.12.2026). Ganz am Anfang kommt man ohne sie auch über Hintergrund oder Escape nicht weiter, das Kreuz fehlt dann. Später im Menü bleibt beim Schließen alles, wie es war */
 const ihNeu=()=>!!(GAME.warten||INTRO.laeuft),ihLeer=()=>['ihn','ihh'].map($).filter(e=>e&&!e.value.trim());
 function ihMark(){for(const[k,n]of[['ihn','Dein Name'],['ihh','Name vom Hof']]){const e=$(k);if(!e)continue;const f=!e.value.trim(),l=e.parentNode;l.classList.toggle('fehlt',f);l.firstChild.textContent=n+(f?' fehlt noch':'');e.setAttribute('aria-invalid',f)}}
 function ihRuf(){const L=ihLeer();if(!L.length)return false;ihL().fehlt=1;ihMark();for(const e of L){const l=e.parentNode;l.classList.remove('ruckt');void l.offsetWidth;l.classList.add('ruckt')}L[0].focus();return true}
 const ihPflicht=()=>{if(!WN||WN.kind!=='ich'||!ihNeu())return false;ihRuf();return true};
 ACT.ihok=()=>{if(ihRuf())return;const st=ihL();GAME.ich({c:st.c,n:st.n.trim(),hof:st.hof.trim()});CHARS.ichSetz(st.c);closeWin();toast(st.n.trim()?`Willkommen${st.hof.trim()?' auf „'+st.hof.trim()+'“':''}, ${st.n.trim()}!`:'Deine Figur ist fertig!')};
 ACT.deliver=d=>{const r=act(()=>G('deliver',d.id));
  // Beim Abliefern redet niemand dazwischen (Wunsch vom 22.12.2026), nur die kurze Meldung
  if(r.ok){const p=[];if(r.coins)p.push('+'+r.coins+' Taler');if(r.xp)p.push('+'+r.xp+' ★');const v=pick(r.vertrauen,r.hearts);if(v)p.push('+'+v+' Vertrauen');toast('Geliefert! '+p.join(', '),'i-haken')}refreshWin('orders')};
 ACT.discard=d=>{const st=WN.st;if(st.confirm!==d.id){st.confirm=d.id;clearTimeout(U.discT);U.discT=setTimeout(()=>{if(WN&&WN.st===st){st.confirm=null;refreshWin('orders')}},2600);refreshWin('orders');return}
  st.confirm=null;const r=act(()=>G('discard',d.id));if(r&&r.ok)toast('Auftrag abgelehnt. Ein neuer kommt in '+fmtT(r.sek)+'.');refreshWin('orders')};
 ACT.ordgem=d=>{const st=WN.st,s=+d.slot;if(d.arm){toast('Dafür hast du zu wenig Diamanten.','i-diamant');return}
  if(st.gem!==s){st.gem=s;clearTimeout(U.ogT);U.ogT=setTimeout(()=>{if(WN&&WN.st===st){st.gem=null;refreshWin('orders')}},3500);refreshWin('orders');return}
  st.gem=null;const r=act(()=>G('auftragSofort',s));if(r&&r.ok)toast('Da hängt schon der nächste Zettel!','i-diamant');refreshWin('orders')};
 // --- Verkaufsstand ---
 const AWN=`<div class="awn"><svg viewBox="0 0 240 30" preserveAspectRatio="none" aria-hidden="true">${Array.from({length:12},(_,i)=>`<path d="M${i*20} 0h20v18a10 10 0 0 1-20 0z" fill="${i%2?'#fbf3e3':'#b9322f'}" stroke="#6f1519" stroke-width="1.2"/>`).join('')}</svg></div>`;
 function stallData(){const s=G('stall')||{},arr=s.slots||[],n=Math.max(+pick(s.max,6),arr.length);const out=[];
  for(let i=0;i<n;i++){const x=arr[i];if(!x||!x.item)out.push({free:true,locked:x&&x.locked,lv:x&&x.lv,i});
   else out.push({i:pick(x.slot,i),item:x.item,qty:+pick(x.qty,1),price:+pick(x.price,0),total:+pick(x.total,(x.price||0)*(x.qty||1)),sold:!!x.sold,left:x.left})}
  return{slots:out,maxQty:+pick(s.maxQty,10)}}
 function ruinNote(id,t1,t2,btn){return`<div class="ruin-note">${ic('i-hammer')}<div><b>${esc(t1)}</b><p>${esc(t2)}</p></div></div>`+
  (btn===false?'':`<button type="button" class="btn-g wide" data-a="goruin" data-id="${esc(id)}">${ic('i-hammer')}${esc(btn||'Zur Reparatur')}</button>`)}
 ACT.infok=()=>{const k=WN?INFOKARTE.fuers(WN.kind):CD&&INFOKARTE.hat(CD.id);if(k)INFOKARTE.zeig(k)};
 ACT.goruin=d=>{closeWin();const o=OBJ(d.id);if(o&&o.area&&o.area!==WORLD.area){toast(`${titleOf(d.id)} steht auf dem ${(LAYOUT.areas[o.area]||{}).name||o.area}.`);return}openCard(d.id)};
 WINS.stall=(a,st)=>{if(objState('stand')!=='ok'){const bau=objState('stand')==='bau';
   return{title:'Dein Hofstand',icon:ic('i-stand'),cls:'mid',body:ruinNote('stand',bau?'Der Hofstand wird gerade gebaut.':'Der Hofstand an der Straße ist noch eine Ruine.',
    bau?'Sobald er fertig ist, halten hier Reisende und kaufen deine Waren.':'Reparier ihn, dann halten hier Reisende und kaufen deine Waren.',bau?'Baufortschritt ansehen':'Zur Ruine')}}
  if(st.slot!=null)return sellView(st);const{slots}=stallData();
  const h=slots.map(x=>{if(x.locked)return`<div class="slot lockd">${ic('i-schloss')}<b>Ab Level ${x.lv||'?'}</b></div>`;
   if(x.free)return`<button type="button" class="slot free" data-a="slot" data-i="${x.i}"><span class="plus">+</span>Verkaufen</button>`;
   if(x.sold)return`<button type="button" class="slot full" data-a="collect" data-i="${x.i}" aria-label="Verkauft – Taler einsammeln">${itemIc(x.item)}<span class="qty">${x.qty}×</span><span class="sold">VERKAUFT!<small>${ic('i-taler')} ${fmtN(x.total)} einsammeln</small></span></button>`;
   return`<button type="button" class="slot full" data-a="take" data-i="${x.i}" aria-label="${esc(itemName(x.item))} liegt aus">${itemIc(x.item)}<span class="qty">${x.qty}× ${esc(itemName(x.item,x.qty))}</span><span class="pchip">${ic('i-taler')}${fmtN(x.total)}</span><small class="mute" style="font-size:11.5px">${x.left?'Wartet auf Käufer':'Liegt aus'}</small></button>`}).join('');
  const sold=slots.filter(x=>x.sold).length;
  const sc=G('card','stand')||{};
  return{title:'Dein Hofstand'+(sc.maxStars?` (Stufe ${sc.stars} von ${sc.maxStars})`:''),sub:sold?'Tippe auf „Verkauft!“, um die Taler einzusammeln':'Reisende auf der Landstraße kaufen hier ein',icon:ic('i-stand'),extra:coinChip(),
   body:AWN+`<div class="slots">${h}</div>`+meiHtml(sc.meister)+(sc.upgrade?`<div style="margin-top:12px">${upHtml(sc.upgrade,'stand')}</div>`:'')+admHtml('stand')}};
 function sellView(st){const inv=invMap(),keys=itemKeys().filter(k=>inv[k]>0);for(const k in inv)if(inv[k]>0&&!keys.includes(k))keys.push(k);
  const base={title:'Was willst du verkaufen?',back:true,cls:'sell-win mid',icon:null};
  if(!keys.length)return{...base,body:`<div class="empty">Deine Scheune ist leer.<br>Ernte erst etwas, dann kannst du es hier verkaufen.</div>`};
  if(!st.item||!inv[st.item])st.item=keys[0];
  const[pmin,pmax]=priceRange(st.item),qmax=Math.max(1,Math.min(inv[st.item],stallData().maxQty));
  if(st.qty==null||st.lastItem!==st.item){st.qty=qmax;st.price=Math.round((pmin+pmax)/2);st.lastItem=st.item}
  st.qty=clamp(st.qty,1,qmax);st.price=clamp(st.price,pmin,pmax);
  const pc=(v,a,b)=>b>a?((v-a)/(b-a)*100).toFixed(1)+'%':'100%';
  return{...base,cls:base.cls+' sell2',body:`<div class="sell"><div class="sell-list">${keys.map(k=>`<button type="button" class="sl-it ${k===st.item?'on':''}" data-a="pick" data-k="${esc(k)}">${itemIc(k)}<span>${esc(itemName(k))}</span><b>×${fmtN(inv[k])}</b></button>`).join('')}</div>`+
   `<div class="sell-r"><div class="sel-h"><b>${esc(itemName(st.item))}</b><small>${pmin} bis ${pmax} Taler pro Stück</small></div>`+
   `<div class="stp"><span>Wie viele</span><button type="button" class="rnd" data-a="q" data-d="-1" aria-label="Weniger">−</button><b data-v="qty">${st.qty}×</b><button type="button" class="rnd" data-a="q" data-d="1" aria-label="Mehr">+</button><i class="ic"></i></div>`+
   `<input type="range" min="1" max="${qmax}" step="1" value="${st.qty}" data-r="qty" aria-label="Menge" style="--p:${pc(st.qty,1,qmax)}">`+
   `<div class="stp"><span>Preis je Stück</span><button type="button" class="rnd" data-a="p" data-d="-1" aria-label="Billiger">−</button><b data-v="price">${st.price}</b><button type="button" class="rnd" data-a="p" data-d="1" aria-label="Teurer">+</button>${ic('i-taler','coin')}</div>`+
   `<input type="range" min="${pmin}" max="${pmax}" step="1" value="${st.price}" data-r="price" aria-label="Preis je Stück" style="--p:${pc(st.price,pmin,pmax)}">`+
   `<div class="sum"><span data-v="sum">${fmtN(st.qty*st.price)}</span> ${ic('i-taler')} Taler insgesamt</div>`+
   `<p class="mute hint">Je günstiger, desto schneller kauft jemand.</p></div></div>`,
   foot:`<button type="button" class="btn-g wide" data-a="put">${ic('i-stand')}Auf den Stand</button>`}}
 function priceRange(k){const r=G('priceRange',k);if(Array.isArray(r)&&r.length>1)return[+r[0],Math.max(+r[0],+r[1])];const p=DATA.items&&DATA.items[k]&&DATA.items[k].price;return p?[p[0],p[1]]:[1,10]}
 function sellUpd(){const st=WN&&WN.st,win=$('wins').firstElementChild;if(!st||!win)return;const[pmin,pmax]=priceRange(st.item);
  const qr=win.querySelector('[data-r="qty"]'),pr=win.querySelector('[data-r="price"]');const qmax=qr?+qr.max:1;
  const set=(s,v)=>{const e=win.querySelector(`[data-v="${s}"]`);if(e)e.textContent=v};set('qty',st.qty+'×');set('price',st.price);set('sum',fmtN(st.qty*st.price));
  if(qr){qr.value=st.qty;qr.style.setProperty('--p',qmax>1?((st.qty-1)/(qmax-1)*100)+'%':'100%')}
  if(pr){pr.value=st.price;pr.style.setProperty('--p',pmax>pmin?((st.price-pmin)/(pmax-pmin)*100)+'%':'100%')}}
 ACT.slot=d=>{WN.st={slot:+d.i};renderWin(true)};
 ACT.back=()=>{if(WN.kind==='stall'){WN.st={};renderWin(true)}else closeWin()};
 ACT.pick=d=>{WN.st.item=d.k;renderWin(false)};
 ACT.q=d=>{const st=WN.st,qr=$('wins').querySelector('[data-r="qty"]');st.qty=clamp(st.qty+(+d.d),1,qr?+qr.max:1);sellUpd()};
 ACT.p=d=>{const st=WN.st,[a,b]=priceRange(st.item);st.price=clamp(st.price+(+d.d),a,b);sellUpd()};
 ACT.put=()=>{const st=WN.st;const r=act(()=>G('stallPut',st.slot,st.item,st.qty,st.price));
  if(r.ok!==false){toast(r.msg||`${st.qty}× ${itemName(st.item)} liegt jetzt auf dem Stand`,st.item);WN.st={};renderWin(true)}};
 ACT.collect=d=>{act(()=>G('stallCollect',+d.i));refreshWin('stall')};
 ACT.take=d=>{const st=WN.st;if(st.take!==d.i){st.take=d.i;toast('Nochmal tippen, um die Ware zurück ins Lager zu nehmen.');clearTimeout(U.takeT);U.takeT=setTimeout(()=>{st.take=null},2600);return}
  st.take=null;act(()=>G('stallCollect',+d.i));refreshWin('stall')};
 // --- Lager ---
 WINS.lager=()=>{const inv=invMap(),h=hud(),keys=itemKeys().filter(k=>inv[k]>0);for(const k in inv)if(inv[k]>0&&!keys.includes(k))keys.push(k);
  const p=h.used/Math.max(1,h.max),cls=h.used>=h.max?'full':p>=.85?'warn':'';const c=G('card','lager');
  const rn=objState('lager')!=='ok'?`<div class="ruin-note sm">${ic('i-hammer')}<div><b>Die Scheune ist noch kaputt.</b><p>Bis zur Reparatur passt nur wenig hinein.</p></div><button type="button" class="btn-c" data-a="goruin" data-id="lager">Ansehen</button></div>`:'';
  const bau=G('zeugAlle')?keys.filter(k=>/^(holz|stein)$/.test(k)):[],ware=keys.filter(k=>!bau.includes(k));
  return{title:'Scheune'+(c&&c.maxStars?` (Stufe ${c.stars} von ${c.maxStars})`:''),sub:'Hier lagern alle deine Waren',icon:ic('i-lager'),extra:coinChip(),
   body:rn+`<div class="capline">${ic('i-lager')}<span class="bar ${cls}"><i style="width:${(clamp(p,0,1)*100).toFixed(1)}%"></i></span><b>${fmtN(h.used)}/${fmtN(h.max)}</b></div>`+
    (ware.length?lagerGrid(ware.map(k=>[k,inv[k],itemName(k)]))
     :`<div class="empty">${bau.some(k=>inv[k]>0)?'Hier liegt noch keine Ernte.':'Deine Scheune ist noch leer.'}<br>Ernte Felder, sammle Eier – alles landet hier.</div>`)+
    zeugHtml(bau.map(k=>[k,inv[k],itemName(k)]))+(c&&c.upgrade?`<div style="margin-top:12px">${upHtml(c.upgrade,'lager')}</div>`:'')+admHtml('lager')}};
 // Holz, Steine und jedes Werkzeug (hält einmal) haben in der Scheune ein eigenes Fach und belegen Platz
 const lagerGrid=L=>`<div class="grid">${L.map(([k,n,name])=>`<div class="cell">${itemIc(k)}<b>${fmtN(n)}</b><small>${esc(name)}</small></div>`).join('')}</div>`;
 const zeugHtml=bau=>{const Z=GAME.admin?Object.keys(DATA.zeug).map(z=>[z,zgN(z)]).filter(q=>q[1]>0):G('zeugAlle')||[],L=bau.concat(Z.map(([z,n])=>[z,n,n===1?DATA.zeug[z].name:DATA.zeug[z].many]));return L.length?`<h4 class="zg-h">Holz, Steine und Werkzeug</h4>${lagerGrid(L)}`:''};
 // --- Nachbarn ---
 WINS.nachbarn=()=>{const ns=(G('npcs')||(DATA.npcs||[]).map(n=>({...n,hearts:0}))).filter(n=>!n.fremd);
  return{title:'Nachbarn',sub:'Wer gerade was macht – tippe, um hinzugehen',icon:ic('i-herz'),cls:'',
   body:(G('visitor')?`<button type="button" class="np vis-row" data-a="vopen">${pt(G('visitor').from)}<div class="np-b"><h3>${esc(G('visitor').who)} ist zu Besuch<small>möchte etwas kaufen</small></h3></div></button>`:'')+`<div class="npcs">${ns.map(n=>{const hs=+pick(n.hearts,0);let hh='';for(let i=0;i<5;i++)hh+=ic(i<hs?'i-herz':'i-herz0');
    return`<button type="button" class="np" data-a="npc" data-id="${esc(n.id)}">${pt(n.id)}<div class="np-b"><h3>${esc(n.name)}<small>${esc(n.role||'')}</small></h3><div class="hearts" aria-label="${hs} von 5 Herzen">${hh}</div>`+
     (n.mood?`<div class="np-l">${ic('i-herz')}<span>${esc(n.mood)}</span></div>`:'')+`<div class="np-l">${ic('i-pin')}<span>${esc(n.status||n.doing||'')}</span></div>`+
     ((n.likes||[]).length?`<div class="likes">Mag gern ${n.likes.map(k=>itemIc(k)).join('')}</div>`:'')+`</div></button>`}).join('')}</div>`}};
 /* Heinz besuchen (heinzbesuch.js): in der Liste auf Heinz, dann „Besuchen“ */
 WINS.heinz=()=>{HEINZB.hole();const n=(G('npcs')||[]).find(x=>x.id==='heinz')||{};return{title:'Heinz',sub:esc(n.role||'Nachbar'),icon:ic('i-herz'),cls:'mid',body:`<div class="vis"><div class="vis-p">${pt('heinz')}</div><div class="vis-t"><p>${esc(n.status||n.doing||'')}</p><small>Auf seinem Hof steht schon vieles, was du später auch bauen kannst.</small></div></div><div class="vis-b"><button type="button" class="btn-g" data-a="hbesuch">Besuchen</button>${n.here===false?'':'<button type="button" class="btn-c" data-a="npc" data-id="heinz" data-direkt="1">Mit ihm reden</button>'}</div>`}};
 ACT.hbesuch=()=>{closeWin();if(avatarArea()!=='hof'||WORLD.area!=='hof'){toast('Geh erst zurück auf deinen Hof. Von da ist es nicht weit.');return}if(!HEINZB.hin())toast('Das geht gerade nicht.')};
 WINS.hofladen=()=>{const W=HEINZB.ware(),c=GAME.S.coins;return{title:'Heinz’ Hofladen',sub:'Jeden Tag liegt hier etwas anderes',icon:ic('i-taler'),cls:'mid',body:`<div class="hl-k">${ic('i-taler')}<b>${fmtN(c)}</b></div><div class="hl">${W.map((w,i)=>`<div class="hl-w${w.weg?' weg':''}">${w.z?icon(w.z):itemIc(w.k)}<b>${w.n} × ${esc(w.z?w.name:itemName(w.k,w.n))}</b><button type="button" class="btn-g ${w.weg||c<w.p?'off':''}" data-a="hlkauf" data-i="${i}" ${w.weg?'disabled':''}>${w.weg?'Gekauft':ic('i-taler')+w.p}</button></div>`).join('')}</div><p class="hl-t">Morgen früh räumt Heinz neue Sachen ein.</p>`}};
 ACT.hlkauf=d=>{const q=HEINZB.ware()[+d.i]||{},r=G('heinzKauf',+d.i)||{};toast(r.msg||'Das geht gerade nicht.',r.ok?(q.k?'i-'+q.k:undefined):undefined);if(r.ok)hudTick();refreshWin('hofladen')};
 ACT.npc=d=>{if(d.id==='heinz'&&!d.direkt&&HEINZB.an()){openWin('heinz');return}const n=(G('npcs')||[]).find(x=>x.id===d.id);closeWin();
  if(n&&n.here===false){toast(`${n.name} ist gerade nicht auf dem Hof.`);return}
  const p=call(typeof CHARS!=='undefined'?CHARS:null,'npcPos',d.id);const x=p&&(Array.isArray(p)?p[0]:p.x),z=p&&(Array.isArray(p)?p[1]:p.z);
  if(typeof x==='number'&&(!p.area||p.area===WORLD.area))W('focus',x,z);openCard('npc:'+d.id)};
 // --- Karte (Gebiete) ---
 const ILL={hof:`<svg class="ill" viewBox="0 0 160 96" aria-hidden="true"><rect width="160" height="96" fill="#a6c96c"/><path d="M70 96c4-28-4-46 10-64S90 2 92 0h10c-2 10-6 20-12 32s-4 36-8 64z" fill="#e7d3a0"/><path d="M0 78c18-6 30 6 50 0" stroke="#6fb6d9" stroke-width="7" fill="none"/><g transform="translate(18 12)"><path d="M2 18h40v20H2z" fill="#b5452f"/><path d="M-2 20L22 2l24 18z" fill="#5a4640"/><path d="M17 38v-9a5 5 0 0 1 10 0v9z" fill="#3f7a4a"/></g><g fill="#8a5a32"><rect x="98" y="48" width="24" height="17" rx="2"/><rect x="126" y="48" width="24" height="17" rx="2"/><rect x="98" y="70" width="24" height="17" rx="2"/></g><g stroke="#e2b84a" stroke-width="3" stroke-linecap="round"><path d="M102 53h16M102 58h16M130 53h16M130 58h16"/></g><g stroke="#5aa040" stroke-width="3" stroke-linecap="round"><path d="M102 75h16M102 80h16"/></g><circle cx="140" cy="22" r="11" fill="#6e9a48"/><circle cx="66" cy="72" r="7" fill="#fbf8f0"/><circle cx="58" cy="80" r="6" fill="#c8955a"/></svg>`,
  wald:`<svg class="ill" viewBox="0 0 160 96" aria-hidden="true"><rect width="160" height="96" fill="#86a95e"/><path d="M76 96c4-20-6-38 4-58S86 8 84 0h10c2 12 2 24-6 40s0 36-4 56z" fill="#d9c08a"/><g fill="#3f6b3a" stroke="#2c4a28" stroke-width="1.2">${[[16,30],[36,18],[24,62],[50,48],[112,24],[134,40],[120,70],[146,78],[8,86],[58,84]].map(([x,y])=>`<path d="M${x} ${y-22}l12 26h-24z"/>`).join('')}</g><g><rect x="96" y="58" width="3" height="5" fill="#f3e6cc"/><path d="M92 59a5.5 4.5 0 0 1 11 0z" fill="#b8682f"/><rect x="104" y="62" width="3" height="4" fill="#f3e6cc"/><path d="M101 63a4.5 3.5 0 0 1 9 0z" fill="#b8682f"/></g><g fill="#7a4b2a"><rect x="30" y="74" width="20" height="6" rx="3"/></g><circle cx="62" cy="30" r="4" fill="#3d2150"/><circle cx="66" cy="32" r="4" fill="#3d2150"/></svg>`};
 const AREA_TXT={hof:'Felder, Tiere, Backhaus und dein Stand an der Landstraße.',wald:'Pilze, Holz und Brombeeren – und Ruhe unter den Kiefern.',dorf:'Lindenbrook: Dorfplatz mit Linde, Bäckerei, „Zur Linde“, Schule und Rathaus.'};
 ILL.dorf=`<svg class="ill" viewBox="0 0 160 96" aria-hidden="true"><rect width="160" height="96" fill="#a6c96c"/><path d="M0 70h160v12H0z" fill="#cdbb9a"/><circle cx="80" cy="76" r="16" fill="#d9c8a6"/><circle cx="80" cy="64" r="14" fill="#5f8f3f"/><rect x="78" y="66" width="4" height="12" fill="#7a4b2a"/><g><path d="M10 60V40l12-10 12 10v20z" fill="#b5452f"/><path d="M8 41l14-12 14 12" fill="none" stroke="#5a4640" stroke-width="4"/><path d="M118 62V36h28v26z" fill="#f3ead8"/><path d="M118 36l14-12 14 12z" fill="#5a4640"/><path d="M126 36V16h12v20z" fill="#b8ad9c"/><path d="M124 17l8-10 8 10z" fill="#5a4640"/><path d="M42 62V44h26v18z" fill="#b5452f"/><path d="M40 45l15-10 15 10" fill="none" stroke="#3e302b" stroke-width="4"/><path d="M92 62V46h22v16z" fill="#e8dcc4"/><path d="M90 47l13-9 13 9" fill="none" stroke="#5a4640" stroke-width="4"/></g><g fill="#ffe7a0"><rect x="16" y="46" width="5" height="5"/><rect x="48" y="50" width="5" height="5"/><rect x="97" y="51" width="5" height="5"/></g></svg>`;
 WINS.karte=()=>{const cur=avatarArea();const ar=Object.keys(LAYOUT.areas);
  return{title:'Karte',sub:'Wohin soll es gehen?',icon:ic('i-karte'),cls:'mid',
   body:`<div class="areas">${ar.map(k=>{const here=k===cur,A=LAYOUT.areas[k];
    return`<div class="area ${here?'here':''}">${here?'<span class="herep">Du bist hier</span>':''}${ILL[k]||ILL.hof}<b>${esc(A.name||k)}</b><small>${esc(AREA_TXT[k]||'')}</small>`+
     (here?`<button type="button" class="btn-c" data-a="close" style="width:100%">Hierbleiben</button>`:k==='dorf'&&!GAME.admin&&GAME.S&&GAME.S.lv<DATA.village.dorfLv?`<button type="button" class="btn-c" disabled style="width:100%;opacity:.75">Ab Level ${DATA.village.dorfLv}</button>`:`<button type="button" class="btn-g" data-a="travel" data-to="${esc(k)}">${ic('i-weg')}Hingehen</button>`)+'</div>'}).join('')}</div>`}};
 ACT.travel=d=>{const cur=avatarArea(),T=LAYOUT.travel||[];let legs=[T.find(t=>t.from===cur&&t.to===d.to)];
  if(!legs[0]){const a=T.find(t=>t.from===cur&&t.to==='hof'),b=T.find(t=>t.from==='hof'&&t.to===d.to);legs=a&&b?[a,b]:[]}
  if(!legs.length){toast('Dahin führt von hier kein Weg.');return}
  let r={};for(const t of legs){r=act(()=>G('enqueue',t.id,'reisen'));if(r.ok===false)break}
  if(r.ok!==false){closeWin();toast(d.to==='wald'?'Auf geht’s ins Geisterholz!':d.to==='dorf'?'Auf nach Lindenbrook!':'Auf geht’s zurück zum Hof!','i-weg')}};
 // --- Tagesaufgaben ---
 /* ---------- OBEN LINKS: LEVEL, ENERGIE, UHR ----------
    Medaille mit zwei Leisten, darunter die Uhr als kleiner Himmel. Jede öffnet ihr eigenes Fenster. */
 const voll=lv=>!GAME.admin&&lv>=DATA.maxLv;
 // Level-Medaille: st = 'an' (rot, erreicht) oder 'zu' (grau); band = mit Schriftband „LEVEL“
 let mdNr=0;function medaille(n,st='an',band=true,id=''){const P=st==='zu'?['#cdbfb4','#9d8c84','#746267','#574650']:['#f0665a','#b52c2f','#7d161c','#5a0f14'],g=st==='zu'?['#f1e9da','#cbbda3','#96876f']:['#fff0ae','#f0b63c','#a8650f'],k='md'+(++mdNr);let p='';
  for(let i=0;i<20;i++){const a=i*Math.PI/10;p+=`<circle cx="${(40+33.2*Math.cos(a)).toFixed(1)}" cy="${(40+33.2*Math.sin(a)).toFixed(1)}" r="1.5"/>`}
  return`<svg class="md" viewBox="0 0 80 ${band?86:82}" aria-hidden="true"><defs><linearGradient id="${k}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${g[0]}"/><stop offset=".45" stop-color="${g[1]}"/><stop offset="1" stop-color="${g[2]}"/></linearGradient><radialGradient id="${k}r" cx=".5" cy=".3" r=".75"><stop offset="0" stop-color="${P[0]}"/><stop offset=".6" stop-color="${P[1]}"/><stop offset="1" stop-color="${P[2]}"/></radialGradient></defs>`+
   `<circle cx="40" cy="42.5" r="38" fill="#22121d" opacity=".35"/><circle cx="40" cy="40" r="37.5" fill="url(#${k}g)" stroke="#3a1a16" stroke-width="2.4"/><g fill="#fff" opacity=".55">${p}</g><circle cx="40" cy="40" r="28.8" fill="${P[3]}"/><circle cx="40" cy="40.8" r="26.8" fill="url(#${k}r)"/><path d="M15.5 36a25 25 0 0 1 49 0c-7-7.5-15-10.5-24.5-10.500S22.5 28.5 15.5 36z" fill="#fff" opacity=".2"/>`+
   `<text ${id?`id="${id}" `:''}x="40" y="${band?48.5:51.5}" text-anchor="middle" font-size="${band?31:33}" font-weight="900" fill="#fff" stroke="${P[3]}" stroke-width="5" stroke-linejoin="round" paint-order="stroke" letter-spacing="-.5">${n}</text>`+
   (band?`<path d="M9 60l-5 6 4 7h12V60zM71 60l5 6-4 7H60V60z" fill="#c9892a" stroke="#3a1a16" stroke-width="2" stroke-linejoin="round"/><path d="M13 57.5c17 5.5 37 5.5 54 0v15.500c-17 5.5-37 5.5-54 0z" fill="#fff1cd" stroke="#3a1a16" stroke-width="2.2" stroke-linejoin="round"/><text x="40" y="73.2" text-anchor="middle" font-size="11.5" font-weight="900" fill="#7d2a1c" letter-spacing=".8">LEVEL</text>`:'')+'</svg>'}
 function leisteInit(){$('hx-m').innerHTML=medaille('1','an',true,'lv-txt');$('hb-lv').addEventListener('click',()=>openWin('level'));$('hb-en').addEventListener('click',()=>openWin('energie'));$('hb-uh').addEventListener('click',()=>openWin('uhr'))}
 // Himmel und Wiese je nach Tageszeit, Wetter und Jahreszeit (Uhr und Fenster)
 const himmel=(t,w)=>t.isNight?['#141f45','#33487f']:/regen|schnee|hagel|nebel|gewitter/.test(w)?['#7f95a8','#c9d4da']:t.h<8&&t.light<1?['#7fa3d8','#ffd0a0']:t.h>16&&t.light<1?['#6d7fc0','#ffa873']:['#4fb0ea','#c9ecf7'];
 const wiese=t=>t.isNight?{winter:['#6f86b5','#8ba0c8']}[t.season]||['#24406b','#1a3156']:{winter:['#dce8f2','#f6fafd'],fruehling:['#8fd05f','#66b040'],sommer:['#7fbf56','#5da23f'],herbst:['#d0a146','#a9772f']}[t.season];
 const JF={winter:'#9fc6e6',fruehling:'#8fce5a',sommer:'#f7c331',herbst:'#e0853a'},SEAS=['winter','fruehling','sommer','herbst'];
 function leisteTick(t,w){const h=himmel(t,w),q=wiese(t),k=h.join()+q.join();if(H.hi!==k){H.hi=k;const u=$('hb-uh');u.style.background=`linear-gradient(${h[0]},${h[1]})`;u.classList.toggle('nacht',!!t.isNight);$('uh-l1').style.fill=q[0];$('uh-l2').style.fill=q[1]}
  if(!WN)return;if(WN.kind==='energie'){const e=G('energyInfo');if(e&&H.ewn!==e.cur+'/'+e.max+(G('canSleep')||{}).ok){const neu=H.ewn!==undefined;H.ewn=e.cur+'/'+e.max+(G('canSleep')||{}).ok;if(neu)refreshWin('energie')}}
  else if(WN.kind==='uhr'){setTxt('uw-t',t.label);const m=t.dayIndex+wetIc(w,t);if(H.uwm!==m){H.uwm=m;refreshWin('uhr')}else{const s=$('uw-s');if(s){const[x,y]=bogen(t);s.setAttribute('transform',`translate(${x} ${y}) scale(${uwK()} 1)`)}}}}

 // --- Level: oben die Leiste, darunter der Levelweg zum Schieben, darunter, was das angetippte Level bringt ---
 const ARTT={neu:['Neu','n'],rep:['Zum Reparieren','r'],laden:['Neu im Shop','n'],mehr:['','m'],rezept:['Neues Rezept','n'],saat:['Neue Saat','n'],extra:['Neu','n']};
 function lvNeu(lv){return(G('levelNeu',lv)||[]).map(x=>{if(x.art==='neu'&&lv===1)return null;
   const i=x.art==='extra'?'i-auftrag':x.art==='rezept'||x.art==='saat'?symFor(x.item):x.art==='laden'||x.art==='mehr'?shopSym(x.key,x.typ):x.typ==='feld'?'s-feldbeet':symOk('s-'+x.typ)?'s-'+x.typ:symFor((DATA.icons||{})[x.typ]||x.typ);
   let n=x.name,tag=ARTT[x.art]||['',''];if(x.art==='mehr')tag=['Jetzt bis zu '+x.n,'m'];if(x.art==='neu'&&/^Im Geisterholz: /.test(n)){n=n.slice(16);tag=['Im Geisterholz','n']}return{...x,name:n,i,tag}}).filter(Boolean)}
 // Meilensteine als eigene große Kachel
 const LVBILD={3:['Das Dorf','i-rathaus'],5:['Bäckerei im Dorf','i-brot'],8:['Gasthaus im Dorf','i-bratkartoffeln'],10:['Bürgermeisterwahl','i-wahl'],12:['Große Pläne im Rathaus','i-rathaus'],15:['Schützenfest','i-fest']};
 function lvKacheln(n){const L=lvNeu(n),m=LVBILD[n],K=L.filter(x=>x.art!=='stufe').map(x=>({n:x.name,i:x.i,t:x.tag}));if(m)K.unshift({n:m[0],i:symOk(m[1])?m[1]:'i-stern',t:[n===15?'Nur als Bürgermeister':'Meilenstein','g']});return{K,st:L.filter(x=>x.art==='stufe')}}
 const LX=i=>70+(i-1)*98,LY=i=>104+Math.sin(i*1.15)*17;
 function lvWeg(lv,sel){const M=DATA.maxLv,W=LX(M)+70,P=[];for(let i=1;i<=M;i++)P.push([LX(i),LY(i)]);
  const weg=a=>a.reduce((s,[x,y],i)=>i?s+`C${a[i-1][0]+49} ${a[i-1][1].toFixed(1)} ${x-49} ${y.toFixed(1)} ${x} ${y.toFixed(1)}`:`M${x} ${y.toFixed(1)}`,'');
  const alle=[[-30,P[0][1]],...P,[W+30,P[M-1][1]]],da=[[-30,P[0][1]],...P.slice(0,lv)];let deko='';
  for(let i=0;i<M;i++){const x=LX(i+1)+49,h=LY(i+1)>104?-1:1;deko+=i%3===0?`<g transform="translate(${x} ${h>0?168:74}) scale(.9)"><path d="M-3 0h6v-10h-6z" fill="#8a5a34"/><circle cy="-19" r="12" fill="#4f9a3a"/><circle cx="-7" cy="-13" r="8" fill="#5dab44"/><circle cx="7" cy="-14" r="8" fill="#468c33"/></g>`:i%3===1?`<g transform="translate(${x} ${h>0?166:72})" fill="#fff"><circle r="2.4"/><circle cx="9" cy="4" r="2" fill="#ffe27a"/><circle cx="-10" cy="3" r="2" fill="#ffb3c4"/><circle cx="17" cy="-2" r="1.8"/></g>`:`<g transform="translate(${x} ${h>0?168:74})"><ellipse rx="12" ry="7" fill="#58a53f"/><ellipse cx="9" cy="2" rx="8" ry="5" fill="#4b9636"/></g>`}
  return`<div class="lp-r"><button type="button" class="lp-p l" data-a="lvschub" data-d="-1" aria-label="Zurück">${ic('i-zurueck')}</button><div class="lp" id="lw"><div class="lp-i" style="width:${W}px"><svg viewBox="0 0 ${W} 178" width="${W}" height="178" aria-hidden="true"><defs><linearGradient id="lwg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fd4f2"/><stop offset="1" stop-color="#dff4ee"/></linearGradient></defs><rect width="${W}" height="178" fill="url(#lwg)"/><path d="M0 62${Array.from({length:Math.ceil(W/160)},(_,i)=>`q40 -${20+i%3*8} 80 0t80 0`).join('')}V178H0z" fill="#a9d88a"/><path d="M0 78${Array.from({length:Math.ceil(W/220)},(_,i)=>`q55 -${12+i%2*8} 110 0t110 0`).join('')}V178H0z" fill="#86c564"/>${deko}`+
   `<path d="${weg(alle)}" fill="none" stroke="#b98f56" stroke-width="25" stroke-linecap="round"/><path d="${weg(alle)}" fill="none" stroke="#e3c692" stroke-width="20" stroke-linecap="round"/><path d="${weg(da)}" fill="none" stroke="#ffe08a" stroke-width="20" stroke-linecap="round"/><path d="${weg(alle)}" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="2.5" stroke-dasharray="1 9" stroke-linecap="round"/></svg>`+
   P.map(([x,y],k)=>{const n=k+1,q=lvKacheln(n),b=q.K[0];return`<button type="button" class="lp-n${n===lv?' ich':n<lv?' da':' zu'}${n===sel?' an':''}" data-a="lvsel" data-n="${n}" style="left:${x}px;top:${y.toFixed(1)}px" aria-label="Level ${n}">${b?`<span class="lp-b">${ic(b.i)}</span>`:''}${medaille(n,n<=lv?'an':'zu',false)}${n<lv?`<span class="lp-h">${ic('i-haken')}</span>`:n===lv?'<span class="lp-d">Du</span>':''}</button>`}).join('')+
   `</div></div><button type="button" class="lp-p r" data-a="lvschub" data-d="1" aria-label="Weiter">${ic('i-zurueck')}</button></div>`}
 function lvInfo(n,lv,fehlt){const{K,st}=lvKacheln(n),r=DATA.levelReward(n);
  return`<div class="lv-c"><div class="lv-t"><h3>Level ${n}</h3><span class="lv-s ${n<lv?'da':n===lv?'ich':'zu'}">${n<lv?ic('i-haken')+'Geschafft':n===lv?'Hier bist du':n===lv+1?`Noch ${fmtN(fehlt)} XP`:`Noch ${n-lv} Level`}</span></div>`+
   (K.length?`<div class="lv-g">${K.map(x=>`<div class="${x.t[1]}"><span class="lv-bi">${ic(x.i)}</span><b>${esc(x.n)}</b>${x.t[0]?`<small>${esc(x.t[0])}</small>`:''}</div>`).join('')}</div>`:'<div class="lv-leer">Für dieses Level denken wir uns noch etwas aus.</div>')+
   (st.length?`<div class="lv-u"><span>Neue Ausbaustufen</span>${st.map(x=>`<i title="${esc(x.titel)}, Stufe ${x.n}">${ic(x.i)}<b>${x.n}</b></i>`).join('')}</div>`:'')+
   (n>1?`<div class="lv-r"><span>Belohnung</span><b>${ic('i-taler')}${r.taler}</b><b>${ic('i-blitz')}${r.energie}</b><b>${ic('i-diamant')}2</b></div>`:'')+'</div>'}
 function lvStand(){const h=hud();return{lv:h.lv,xp:Math.floor(h.xp),need:h.need}}
 WINS.level=(a,st)=>{const{lv,xp,need}=lvStand(),ende=lv>=DATA.maxLv;if(!st.n)st.n=Math.min(lv+1,DATA.maxLv);if(st.sicht!==lv){st.sicht=lv;st.neu=1}setTimeout(lvSchau,0);
  return{title:'Dein Level',icon:ic('i-stern'),cls:'mid lvw',
   body:`<div class="lv-k">${medaille(lv)}<div>${ende?'<p>Du hast das höchste Level erreicht!</p>':`<p>Noch <b>${fmtN(need-xp)} XP</b> bis Level ${lv+1}</p>`}<span class="gb xp"><i style="width:${ende?100:(clamp(xp/need,0,1)*100).toFixed(1)}%"></i><b>${ende?'Geschafft':`${fmtN(xp)} / ${fmtN(need)}`}</b></span></div></div>`+
    lvWeg(lv,st.n)+`<div id="lv-info">${lvInfo(st.n,lv,need-xp)}</div>`}};
 // Beim Öffnen steht das eigene Level in der Mitte; am PC kann man den Weg mit der Maus ziehen
 function lvSchau(){const b=$('lw');if(!b||!WN||WN.kind!=='level')return;const st=WN.st;if(st.neu){st.neu=0;st.sx=LX(Math.min(st.sicht+.5,DATA.maxLv))-b.clientWidth/2}b.scrollLeft=st.sx||0;b.onscroll=()=>{if(WN)WN.st.sx=b.scrollLeft};
  b.onpointerdown=e=>{if(e.pointerType!=='mouse')return;const x0=e.clientX,s0=b.scrollLeft;let z=0;const mv=q=>{const d=q.clientX-x0;if(Math.abs(d)>5)z=1;if(z)b.scrollLeft=s0-d},up=()=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',up);if(z){U.lwZug=1;setTimeout(()=>{U.lwZug=0},60)}};addEventListener('pointermove',mv);addEventListener('pointerup',up)};
  b.onwheel=e=>{if(Math.abs(e.deltaY)>Math.abs(e.deltaX)){b.scrollLeft+=e.deltaY;e.preventDefault()}}}
 ACT.lvsel=d=>{if(U.lwZug)return;const st=WN.st,{lv,xp,need}=lvStand();st.n=+d.n;for(const e of document.querySelectorAll('.lp-n'))e.classList.toggle('an',+e.dataset.n===st.n);$('lv-info').innerHTML=lvInfo(st.n,lv,need-xp)};
 ACT.lvschub=d=>{const b=$('lw');if(b)b.scrollBy({left:d.d*b.clientWidth*.7,behavior:'smooth'})};

 // --- Energie: großer Balken, darunter vier Wege als Bildkarten und wie viel hineinpasst ---
 const EB={schlaf:'<svg viewBox="0 0 160 76" preserveAspectRatio="xMidYMid slice"><rect width="160" height="76" fill="#1d2b5c"/><circle cx="118" cy="24" r="22" fill="#fff" opacity=".1"/><path d="M122 10a14 14 0 1 0 9 19.500A12 12 0 0 1 122 10z" fill="#ffe9a0"/><g fill="#fff"><circle cx="24" cy="14" r="1.5"/><circle cx="52" cy="24" r="1.1"/><circle cx="78" cy="10" r="1.5"/><circle cx="148" cy="46" r="1.2"/><circle cx="14" cy="38" r="1"/></g><path d="M0 60c30-10 60-8 90-3s50 2 70-3v22H0z" fill="#2c4a5e"/><path d="M34 62V44l19-14 19 14v18z" fill="#5b3a34"/><path d="M29 47l24-19 24 19-4 4-20-15-20 15z" fill="#8f3330"/><path d="M47 62V50h12v12z" fill="#ffd36b"/><text x="80" y="38" font-size="15" font-weight="900" fill="#fff">z</text><text x="90" y="29" font-size="11" font-weight="900" fill="#fff" opacity=".8">z</text></svg>',
  gem:'<svg viewBox="0 0 160 76" preserveAspectRatio="xMidYMid slice"><rect width="160" height="76" fill="#bfe6f7"/><g stroke="#fff" stroke-width="9" opacity=".5"><path d="M80 40L10-20M80 40L50-30M80 40L110-30M80 40L150-20M80 40L-20 30M80 40L180 30M80 40L-10 90M80 40L170 90"/></g><use href="#i-diamant" x="54" y="11" width="52" height="52"/><use href="#i-diamant" x="33" y="37" width="28" height="28"/><use href="#i-diamant" x="100" y="36" width="29" height="29"/></svg>',
  werb:'<svg viewBox="0 0 160 76" preserveAspectRatio="xMidYMid slice"><rect width="160" height="76" fill="#e3d3ef"/><ellipse cx="80" cy="69" rx="50" ry="5" fill="#000" opacity=".12"/><path d="M68 9l12 11L95 7" fill="none" stroke="#4b2a1c" stroke-width="3" stroke-linecap="round"/><rect x="44" y="18" width="72" height="47" rx="9" fill="#b7793f" stroke="#4b2a1c" stroke-width="2.5"/><rect x="51" y="24" width="46" height="35" rx="7" fill="#fdf6e4" stroke="#4b2a1c" stroke-width="2"/><path d="M68 32.500v18l15-9z" fill="#c23b32" stroke="#4b2a1c" stroke-width="2" stroke-linejoin="round"/><circle cx="106.5" cy="32" r="3.6" fill="#ffe08a" stroke="#4b2a1c" stroke-width="1.6"/><circle cx="106.5" cy="43" r="3.6" fill="#ffe08a" stroke="#4b2a1c" stroke-width="1.6"/><path d="M103 53h7" stroke="#4b2a1c" stroke-width="2.2" stroke-linecap="round"/></svg>'};
 WINS.energie=()=>{const e=G('energyInfo')||{cur:0,max:70},g=G('gemInfo')||{have:0,energy:5},vo=e.cur>=e.max,c=G('canSleep')||{},E=DATA.types.haus.energie,s=((GAME.S||{}).obj||{}).haus||{},stufe=objState('haus')==='ok'?s.stars||1:0,lv=hud().lv;
  const k=(b,t,s,f,x='')=>`<div class="ew-c ${x}"><span class="ew-b">${b}</span><b>${t}</b><small>${s}</small>${f}</div>`;
  return{title:'Energie',icon:ic('i-energie'),cls:'mid',
   body:`<div class="lv-k en">${ic('i-blitz','ew-z')}<div><p>${vo?'Alles aufgeladen!':`Dir fehlen <b>${fmtN(e.max-e.cur)}</b>`}</p><span class="gb en"><i style="width:${(clamp(e.cur/Math.max(1,e.max),0,1)*100).toFixed(1)}%"></i><b>${fmtN(e.cur)} / ${fmtN(e.max)}</b></span></div></div>`+
    `<div class="ew-g">`+
    k(EB.schlaf,'Schlafen','Am Morgen ist sie voll',c.ok?'<button type="button" class="btn-g" data-a="enschlaf">Schlafen</button>':`<span class="ew-n">${/erst ab/.test(c.why||'')?`Ab ${DATA.village.sleep.from} Uhr`:'Erst fertig arbeiten'}</span>`)+
    k(EB.gem,'Diamanten','Sofort voll',vo?'<span class="ew-n">Schon voll</span>':`<button type="button" class="btn-g ${g.have<g.energy?'off':''}" data-a="gemen">${ic('i-diamant')}${g.energy}</button>`)+
    k(`<span class="ew-m">${medaille(Math.min(lv+1,DATA.maxLv))}</span>`,'Nächstes Level',`+${DATA.levelReward(1).energie} Energie`,'<button type="button" class="btn-c" data-a="enlevel">Ansehen</button>')+
    k(EB.werb,'Werbung','Ein Video ansehen','<span class="ew-n">Kommt später</span>','sp')+'</div>'+
    `<div class="ew-h"><div class="ew-ht">${ic('i-haus')}<span><b>Mehr Platz für Energie</b><small>Bau deinen Kotten aus.</small></span></div><div class="ew-s">${E.map((n,i)=>`<span class="${i+1<stufe?'da':i+1===stufe?'an':''}"><small>Stufe ${i+1}</small><b>${n}</b></span>`).join('')}</div></div>`}};
 ACT.enschlaf=()=>{closeWin();sleepGo()};ACT.enlevel=()=>openWin('level');

 // --- Uhr, Jahreszeit und Wetter ---
 const SZ={winter:[7.5,17.5],fruehling:[6.25,19.75],sommer:[5.25,21.5],herbst:[6.75,18.75]},uhrz=h=>`${Math.floor(h)}:${String(Math.round(h%1*60)).padStart(2,'0')}`;
 // Sonne bzw. Mond auf ihrem Bogen
 function bogen(t){const[a,b]=SZ[t.season],tag=t.h>=a&&t.h<=b,q=tag?(t.h-a)/(b-a):((t.h-b+24)%24)/(24-b+a);return[(150+q*300).toFixed(1),(140-Math.sin(q*Math.PI)*108).toFixed(1),tag]}
 const uwK=()=>innerWidth<521?(480/(innerWidth-52)).toFixed(3):1;
 function uwBild(t,w){const[x,y,tag]=bogen(t),h=himmel(t,w),q=wiese(t),[a,b]=SZ[t.season],N=t.isNight,grau=/regen|schnee|hagel|nebel|gewitter/.test(w),wol=grau||w==='wolken'||w==='wind',win=t.season==='winter';let s='';
  if(N)for(let k=0;k<34;k++)s+=`<circle cx="${8+k*97%470}" cy="${6+k*37%96}" r="${k%3?.9:1.7}" fill="#fff" opacity=".85"/>`;
  const wk=(x,y,z)=>`<g transform="translate(${x} ${y}) scale(${z})" fill="${N?'#5b6786':grau?'#e6ebee':'#fff'}" opacity="${grau?1:.93}"><ellipse rx="34" ry="11" cy="6"/><circle r="14" cx="-9"/><circle r="17" cx="9" cy="-4"/><circle r="9" cx="25" cy="2"/></g>`,baum=(x,y,z)=>`<g transform="translate(${x} ${y}) scale(${z})"><path d="M-3 2h6v-14h-6z" fill="${N?'#1f2338':'#7d5130'}"/>${win&&!N?'<path d="M0-12l-10-14M0-14l9-16M0-10l0-22" stroke="#7d5130" stroke-width="3" stroke-linecap="round"/>':`<circle cy="-24" r="15" fill="${N?'#1c3350':t.season==='herbst'?'#d9762e':t.season==='fruehling'?'#ffc4d6':'#4f9a3a'}"/><circle cx="-9" cy="-17" r="10" fill="${N?'#203a59':t.season==='herbst'?'#e69a3c':t.season==='fruehling'?'#ffd9e4':'#5dab44'}"/><circle cx="10" cy="-18" r="10" fill="${N?'#182c47':t.season==='herbst'?'#c4611f':t.season==='fruehling'?'#ffb2c9':'#458b33'}"/>`}</g>`;
  return`<svg viewBox="0 0 480 190" preserveAspectRatio="${innerWidth<521?'none':'xMaxYMid slice'}" aria-hidden="true"><defs><linearGradient id="uw-g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${h[0]}"/><stop offset="1" stop-color="${h[1]}"/></linearGradient></defs><rect width="480" height="190" fill="url(#uw-g)"/>${s}<path d="M150 140C190-4 410-4 450 140" fill="none"/><path d="${Array.from({length:25},(_,i)=>`${i?'L':'M'}${150+i*12.5} ${(140-Math.sin(i/24*Math.PI)*108).toFixed(1)}`).join('')}" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="2.5" stroke-dasharray="1 8" stroke-linecap="round"/>`+
   `<g id="uw-s" transform="translate(${x} ${y}) scale(${uwK()} 1)"${grau?' opacity=".45"':''}>${tag?'<circle r="25" fill="#fff3b8" opacity=".5"/><circle r="16" fill="#ffd23f" stroke="#fff6cf" stroke-width="2.5"/>':'<circle r="22" fill="#fff" opacity=".16"/><path d="M5-14a15 15 0 1 0 9 21A12.5 12.5 0 0 1 5-14z" fill="#fbe7a1"/>'}</g>`+
   (w==='gewitter'?'<path d="M262 66l-20 34h15l-10 30 34-42h-17l12-22z" fill="#ffd84a" stroke="#fff6cf" stroke-width="3" stroke-linejoin="round"/>':'')+(wol?wk(205,46,1.15)+wk(330,30,1.35)+wk(432,58,1)+(grau?wk(262,70,1.1)+wk(385,78,1.2):''):'')+(/regen|hagel|schnee|gewitter/.test(w)?Array.from({length:44},(_,k)=>{const x=150+k*53%330,y=70+k*29%84;return w==='regen'||w==='gewitter'?`<path d="M${x} ${y}l-4 11" stroke="#e4f3fc" stroke-width="2.2" stroke-linecap="round"/>`:w==='hagel'?(k%2?'':`<path d="M${x-7} ${y-17}l7 17" stroke="#e8f4fb" stroke-width="3" stroke-linecap="round" opacity=".45"/><path d="M${x-4.5} ${y-2}l3-3.6 4.6.4 2 4-2.6 3.8-5 .2z" fill="#f2faff" stroke="#7fa3bd" stroke-width="1.2" stroke-linejoin="round"/>`):`<circle cx="${x}" cy="${y}" r="${w==='hagel'?3:2.4}" fill="#fff"/>`}).join(''):'')+
   `<path d="M0 146c60-20 130-16 200-6s170 8 280-10v60H0z" fill="${q[0]}"/>${baum(388,148,.95)}${baum(446,144,.75)}<g transform="translate(330 150)"><path d="M-24 6v-24L0-37l24 19V6z" fill="${N?'#3a2c3c':'#b9773f'}"/><path d="M-31-13L0-42l31 29-6 5L0-31-25-8z" fill="${win?'#f4f8fc':N?'#4c2430':'#b23a32'}"/><path d="M-6 6V-9H6V6z" fill="${N?'#2a1b26':'#6d3d1f'}"/><path d="M-18-13h8v8h-8zM10-13h8v8h-8z" fill="${N?'#ffd36b':'#fdf0cf'}"/></g><path d="M0 164c90-16 190-10 280-4s140 0 200-8v38H0z" fill="${q[1]}"/>`+
   (w==='nebel'?'<g fill="#eef2f4" opacity=".72"><ellipse cx="110" cy="140" rx="170" ry="14"/><ellipse cx="350" cy="128" rx="180" ry="13"/><ellipse cx="240" cy="162" rx="260" ry="13"/></g>':'')+`<g font-size="12" font-weight="900" fill="#fff" stroke="#2b1a28" stroke-opacity=".55" stroke-width="3" paint-order="stroke" text-anchor="middle"><text transform="translate(150 160) scale(${uwK()} 1)">${uhrz(tag?a:b)}</text><text transform="translate(450 160) scale(${uwK()} 1)">${uhrz(tag?b:a)}</text></g></svg>`}
 /* GROSSLIEFERUNG: neun Kisten, jede zahlt sofort */
 WINS.buch=(a,st)=>HOFBUCH.fenster(a,st);
 // Kleines Hinweisfenster: Bild, ein Satz, ein Knopf. {titel,sym,bild,text,klein,knopf,tun}
 WINS.hinweis=a=>({title:a.titel,icon:`<svg class="ic"><use href="#${a.sym}"/></svg>`,cls:'hinweis',body:`<div class="hw"><div class="hw-b">${a.bild||''}</div><div class="hw-t"><p>${a.text}</p>${a.klein?`<small>${a.klein}</small>`:''}<div class="hw-k">${a.tun?`<button type="button" class="btn-g" data-a="hwtun">${a.knopf}</button>`:''}<button type="button" class="${a.tun?'btn-c':'btn-g'}" data-a="hwzu">${a.zu||(a.tun?'Später':a.knopf||'Alles klar')}</button></div></div></div>`});
 ACT.hwzu=()=>closeWin();ACT.hwtun=()=>{const f=WN.arg.tun;closeWin();f()};const hinweis=a=>openWin('hinweis',a);
 WINS.rezeptheft=(a,st)=>REZEPT.fenster(a,st);ACT.kueche=()=>{closeWin();KUECHE.auf()};ACT.rz=d=>{const w=WN,r=REZEPT.klick(d,WN.st,WN.arg||{},(WN.arg||{}).o);if(r==='zu')closeWin();else if(r==='heft')openWin('rezeptheft',{});else if(r==='neu'&&WN===w){const g=$('wins').querySelector('.rz-z'),y=g?g.scrollTop:0,l=$('wins').querySelector('.rz-l'),y2=l?l.scrollTop:0;renderWin(false);const g2=$('wins').querySelector('.rz-z');if(g2)g2.scrollTop=y;const l2=$('wins').querySelector('.rz-l');if(l2)l2.scrollTop=y2}};CORE.on('dialog:end',d=>{if(d&&d.ende&&WINS[d.ende])setTimeout(()=>{if(!WN&&!DL)openWin(d.ende,{})},250)});
 WINS.rastkarten=(a,st)=>RAST.fenster(a,st);ACT.rakarte=d=>{WN.st.k=+d.k;WN.st.r=0;renderWin(false)};ACT.razur=()=>{WN.st.k=null;renderWin(false)};ACT.radreh=()=>{const e=$('wins').querySelector('.ra-b');if(e)e.classList.toggle('um')};
 WINS.fischbuch=(a,st)=>FISCHEREI.fenster(a,st);ACT.fbwahl=d=>{WN.st.k=d.k;renderWin(false)};ACT.fbbrunnen=()=>{const p=G('findSpot','d_fischbrunnen')||null,id=p&&G('smStell',p.x,p.z,'d_fischbrunnen');if(!id){toast('Dafür ist gerade kein Platz auf dem Hof. Der Brunnen braucht fünf mal fünf Schritte.');return}closeWin();toast('Der goldene Wels steht! Mit „Verschieben“ bekommt er seinen Platz.','i-fischbrunnen');WORLD.focus(p.x,p.z)};
 ACT.hbinfo=d=>{WN.st.info=d.k;if(typeof LIFE!=='undefined')LIFE.play('tipp');renderWin(false)};ACT.hbfoto=d=>{WN.st.foto=d.k;WN.st.info=null;if(typeof LIFE!=='undefined')LIFE.play('tipp');renderWin(false)};ACT.hbzu=()=>{WN.st.info=WN.st.foto=null;renderWin(false)};ACT.hbnix=()=>{};ACT.hbfisch=d=>openWin('fischbuch',{k:d.k});ACT.hbholen=d=>{const r=HOFBUCH.holen(d.k);if(!r){renderWin(false);return}closeWin();toast(r.name+' steht auf dem Hof! Mit „Verschieben“ bekommt es seinen Platz.','i-geschenk');call(WORLD,'focus',r.x,r.z)};
 ACT.hbseite=d=>{WN.st.info=WN.st.foto=null;const alt=HOFBUCH.merken(),von=WN.st.i;HOFBUCH.gesehen(WN.st);WN.st.i=+d.i;WN.st.note=0;if(typeof LIFE!=='undefined'&&von!==WN.st.i)LIFE.play('blatt');renderWin(true);HOFBUCH.wenden(alt,von,WN.st.i)};
 WINS.schild=(a,st)=>SCHILD.fenster(st,ic,esc,chipsNeed);ACT.shk=d=>{WN.st.k=d.k;renderWin(false)};ACT.shok=()=>{if(SCHILD.los(WN.st,toast))closeWin();else renderWin(false)};
 WINS.gross=(a,st)=>{const g=G('gross');if(!g)return null;st.s=g.st;const inv=invMap(),voll=g.kisten.filter(c=>c.ok).length,alle=voll===9,zug=g.zug,kopf={title:'Großlieferung',icon:ic('i-kiste'),cls:'mid'};
  if(g.st!=='da'){const s=Math.max(0,(g.zeit-Date.now())/1000);return{...kopf,body:`<div class="gl-weg">${ic('i-uhr')}<b>Hubert ist gerade unterwegs.</b><span>${s>0?`Er hält wieder hier in <b data-until="${CORE.now()+s*1000}" data-pre="" data-end="einem Moment">${fmtR(s)}</b>.`:'Gleich ist er wieder da.'}</span><p>Hubert kauft für den Landhandel ein. Er bringt neun leere Kisten mit und wartet zwölf Stunden. Jede volle Kiste bezahlt er sofort. Machst du alle neun voll, ist er schon nach einer Stunde wieder da, sonst dauert es vier.</p></div>`}}
  const rest=Math.max(0,(g.bis-Date.now())/1000);
  return{...kopf,sub:alle?'Alle Kisten sind voll!':`Hubert wartet noch <span data-until="${CORE.now()+rest*1000}" data-pre="" data-end="einen Moment">${fmtR(rest)}</span>`,
   body:`<div class="gl-z${alle?' ok':''}"><span class="gl-b"><i style="width:${voll/9*100}%"></i><em>${voll} von 9 Kisten</em></span><div><b>${alle?'Die Zugabe gehört dir!':'Zugabe für alle neun'}</b><span>${ic('i-taler')}${fmtN(zug.t)} ${ic('i-diamant')}${zug.gems} ${ic('i-holz')}${zug.holz} ${ic('i-stein')}${zug.stein}</span><small>${ic('i-uhr')}${alle?'Er kommt schon in einer Stunde wieder':'und er kommt schon nach 1 statt 4 Stunden wieder'}</small></div></div>
    <div class="gl-k">${g.kisten.map((c,i)=>{const v=inv[c.k]||0,ok=v>=c.n;return c.ok?`<div class="gl-c ok"><i>${itemIc(c.k)}</i><b class="gl-h">${ic('i-haken')}</b><small>Voll</small></div>`:
     `<button type="button" class="gl-c${ok?' da':''}" data-a="glf" data-i="${i}" ${ok?'':'data-arm="1"'} aria-label="${esc(itemName(c.k))}: ${c.n} einladen"><i>${itemIc(c.k)}</i><b>${fmtN(Math.min(v,c.n))}/${c.n}</b><small>${ic('i-taler')}${fmtN(c.t)} ${ic('i-stern')}${c.x}</small></button>`}).join('')}</div>`,
   foot:alle?'':`<button type="button" class="btn-c gl-los${st.los?' conf':''}" data-a="gll">${st.los?'Wirklich losfahren lassen?':'Hubert losfahren lassen'}</button>`}};
 ACT.glf=d=>{const i=+d.i,r=G('grossFuell',i)||{};if(!r.ok){if(r.msg)toast(r.msg);return}hudTick();WN.st.los=0;renderWin(false);if(r.voll){toast('Alle neun Kisten sind voll! Hubert lädt noch auf und ist in einer Stunde wieder da.','i-kiste');setTimeout(()=>{if(WN&&WN.kind==='gross')closeWin()},1600)}};
 ACT.gll=()=>{if(!WN.st.los){WN.st.los=1;renderWin(false);return}G('grossLos');closeWin()};
 WINS.uhr=()=>{const t=CORE.time(),w=CORE.weather(t.dayIndex,t.h),N=CORE.WEATHER_NAME,mon=(t.month+1)%12,i=Math.floor(mon/3),noch=(3-mon%3)*10-t.day,pos=((mon*10+t.day-.5)/120*100).toFixed(1),nx=CORE.SEASON_NAME[SEAS[(i+1)%4]];delete H['uw-t'];
  const tage=[0,1,2,3].map(d=>{const q=CORE.tagWetter(t.dayIndex+d),v=CORE.wetter||(q.gew?'gewitter':q.w),nb=!CORE.wetter&&q.neb,hg=!CORE.wetter&&(q.hag||q.gew);return`<div class="${v}"><b>${['Heute','Morgen','Übermorgen','In 3 Tagen'][d]}</b>${ic(wetIc(v))}<small>${esc(N[v])}</small>${hg?`<em>gegen ${Math.round(hg[0])} Uhr</em>`:''}${nb?`<em>${q.neb[0]<12?'früh':'abends'} Nebel</em>`:''}</div>`}).join('');
  return{title:'Uhr und Wetter',icon:ic('i-uhr'),cls:'mid',
   body:`<div class="uw">${uwBild(t,w)}<div class="uw-t"><b id="uw-t">${t.label}</b><span>${esc((G('wochentag',t)?G('wochentag',t)+', ':'')+t.dateLabel)}</span><small>Jahr ${t.year}</small></div></div>`+
    `<h4 class="lv-h">So wird das Wetter</h4><div class="uw-d">${tage}</div>`+
    (W=>W?`<h4 class="lv-h">Das Wetter hilft mit</h4><div class="uw-h">${W.L.map(x=>`<div class="${x.k===W.jetzt?'an':''}">${ic(x.icon)}<span><b>${esc(x.titel)}${x.k===W.jetzt?'<em>jetzt</em>':''}</b>${esc(x.text)}</span></div>`).join('')}</div>`:'')(G('wetterListe'))+
    `<h4 class="lv-h">${esc(CORE.SEASON_NAME[t.season])}<small>${noch<1?`morgen beginnt der ${nx}`:`noch ${noch} ${noch===1?'Tag':'Tage'} bis zum ${nx}`}</small></h4>`+
    `<div class="uw-j">${SEAS.map((s,k)=>`<span class="${s}${k===i?' an':''}">${esc(CORE.SEASON_NAME[s])}</span>`).join('')}<i style="left:${pos}%"></i></div>`}};
 WINS.daily=()=>{const d=G('daily')||[];
  return{title:'Tagesaufgaben',sub:'Jeden Tag gibt es vier neue Aufgaben',icon:ic('i-flagge'),cls:'mid',
   body:d.length?`<div class="dl">${d.map((x,i)=>{const g=+pick(x.goal,0),p=+pick(x.prog,x.have,0),claim=x.done&&x.claimed===false;const rw=toList(x.reward);
    return`<div class="dli ${x.claimed?'claimed':''}">${icon(x.icon||'flagge')}<div><b>${esc(x.label)}</b>`+
     (g>1&&!x.done?`<span class="bar"><i style="width:${(clamp(p/g,0,1)*100).toFixed(0)}%"></i></span>`:'')+
     `<small>${g>1?`${fmtN(Math.min(p,g))}/${g} · `:''}${rw.map(([k,n])=>`${ic(symFor(k))}${n}`).join(' ')}</small></div>`+
     (claim?`<button type="button" class="btn-g" data-a="claim" data-i="${i}">Abholen</button>`:x.done?`<span class="done" aria-label="Erledigt">${ic('i-haken')}</span>`:'')+'</div>'}).join('')}</div>`
    :`<div class="empty">Heute gibt es keine Tagesaufgaben.</div>`}};
 // --- Diamanten ---
 WINS.gems=()=>{const g=G('gemInfo')||{have:0,energy:5,perMin:1},h=hud(),full=h.en>=h.enMax;
  return{title:'Diamanten',sub:'Du hast '+fmtN(g.have),icon:ic('i-diamant'),cls:'mid',
   body:`<div class="dl"><div class="dli">${ic('i-energie')}<div><b>Energie auffüllen</b><small>Sofort wieder volle Energie</small></div><button type="button" class="btn-g ${full||g.have<g.energy?'off':''}" data-a="gemen"><span class="gem">${ic('i-diamant')}${g.energy}</span></button></div>`+
    `<div class="dli">${ic('i-uhr')}<div><b>Wartezeiten überspringen</b><small>Tipp ein Feld, einen Stall oder eine Baustelle an und wähl „Sofort fertig“. ${DATA.gemZeit?'Je länger es noch dauert, desto günstiger wird jede Minute.':`Jede angefangene Minute kostet ${g.perMin} Diamant.`}</small></div></div>`+
    `<div class="dli">${ic('i-stern')}<div><b>So bekommst du Diamanten</b><small>2 für jeden Levelaufstieg, 1 wenn alle Tagesaufgaben erledigt sind, 1 wenn Huberts Anhänger ganz voll ist.</small></div></div></div>`}};
 // --- Besuch auf dem Hof: Ein Nachbar möchte etwas kaufen ---
 WINS.visitor=()=>{const v=G('visitor');if(!v)return{title:'Besuch',sub:'',icon:ic('i-herz'),cls:'mid',body:'<div class="empty">Der Besuch ist schon wieder gegangen.</div>'};
  return{title:'Besuch auf dem Hof',sub:esc(v.who)+' möchte etwas kaufen',icon:ic('i-herz'),cls:'mid',
   body:`<div class="vis"><div class="vis-p">${pt(v.from)}</div><div class="vis-t"><p>„Moin! Hast du ${v.n} ${esc(itemName(v.item,v.n))} für mich? Ich geb dir ${v.coins} Taler dafür.“</p>`+
    `<div class="vis-r">${itemIc(v.item)}<b>${v.n} × ${esc(itemName(v.item,v.n))}</b><span>${ic('i-taler')}${v.coins}</span></div><small>Du hast ${v.have}. ${esc(v.who)} bleibt noch ${Math.max(1,Math.ceil(v.left/60))} Min.</small></div></div>`+
    `<div class="vis-b"><button type="button" class="btn-g ${v.can?'':'off'}" data-a="vsell">Verkaufen</button><button type="button" class="btn-x" data-a="vno">Nein danke</button></div>`}};
 ACT.vsell=()=>{const r=G('visitSell')||{};toast(r.msg||'Das geht gerade nicht.',r.ok?'i-taler':undefined);if(r.ok){hudTick();closeWin()}};
 ACT.vno=()=>{const r=G('visitNo')||{};if(r.msg)toast(r.msg);closeWin()};
 ACT.vopen=()=>{openWin('visitor')};
 ACT.gemen=()=>{const r=G('gemEnergy')||{};toast(r.msg||'Das geht gerade nicht.',r.ok?'i-energie':undefined);hudTick();refreshWin('gems')};
 // --- Willkommen zurück ---
 WINS.welcome=a=>{a=a||{};const R=a.rows||[],here=avatarArea();
  return{title:'Willkommen zurück!',sub:'Du warst '+((a.away||0)>=86400?(d=>d===1?'einen Tag':d+' Tage')(Math.round(a.away/86400)):fmtT(Math.floor((a.away||0)/60)*60))+' weg',icon:ic('i-herz'),cls:'mid',
   body:`<div class="dl">`+(a.jahr?`<div class="dli">${ic({fruehling:'i-saat',sommer:'w-sonne',herbst:'w-wind',winter:'w-schnee'}[a.jz]||'w-sonne')}<div><b>${esc(a.jahr)}</b></div></div>`:'')+(R.length?R.map(r=>`<div class="dli">${icon(r.icon)}<div><b>${r.n>1?r.n+' × ':''}${esc(r.name)}</b><small>${esc(r.status||'Bereit')}</small></div>`+
     (r.area===here?`<button type="button" class="btn-g" data-a="wshow" data-id="${esc(r.id)}">Zeigen</button>`:'')+'</div>').join(''):'<div class="empty">Auf dem Hof ist alles ruhig geblieben.</div>')+
    (a.more?`<div class="dli"><div><small>… und ${a.more} weitere</small></div></div>`:'')+
    (a.sold>0?`<div class="dli">${icon('stand')}<div><b>Hofstand</b><small>${a.sold===1?'Ein Verkauf':a.sold+' Verkäufe'} – Taler abholen</small></div></div>`:'')+
    (a.energy>0?`<div class="dli">${ic('i-energie')}<div><b>+${a.energy} Energie</b></div></div>`:'')+'</div>'}};
 ACT.wshow=d=>{closeWin();const o=(G('objects')||[]).find(x=>x.id===d.id);if(o){call(WORLD,'focus',o.x,o.z);setTimeout(()=>openCard(d.id),350)}};
 ACT.claim=d=>{const r=act(()=>G('claimDaily',+d.i));if(r.ok)toast('Belohnung abgeholt!','i-taler');refreshWin('daily');H.flags=null;renderFlags()};
 // --- Menü ---
 const QN={auto:'Auto',niedrig:'Niedrig',mittel:'Mittel',hoch:'Hoch'};
 WINS.menu=()=>{const s=W('stats')||{},q=s.pick||store.get('hof2-quali','auto');
  const I0=G('ich')||{};return{title:'Menü',icon:ic('i-zahnrad'),cls:'mid',
   body:`<div class="mn-sec"><h4>Deine Figur</h4>${I0.n||I0.hof?`<p style="margin-bottom:8px">${esc([I0.n,I0.hof].filter(Boolean).join(', '))}</p>`:''}<button type="button" class="btn-c" data-a="ichauf">Figur und Namen ändern</button></div>`+
    `<div class="mn-sec"><h4>Grafikqualität</h4><div class="seg" role="group" aria-label="Grafikqualität">${Object.keys(QN).map(k=>`<button type="button" class="btn-c ${q===k?'on':''}" data-a="quali" data-q="${k}">${QN[k]}</button>`).join('')}</div>`+
    `<div class="stats"><div><b id="st-fps">${Math.round(s.fps||0)}</b>Bilder/s</div><div><b id="st-calls">${s.calls||0}</b>Bildteile</div><div><b id="st-tris">${fmtK(s.tris||0)}</b>Dreiecke</div><div><b id="st-lvl">${QN[s.lvl]||s.lvl||'–'}</b>Stufe jetzt</div><div><b id="st-pr">${(+s.pr||1).toFixed(2)}</b>Pixel-Ratio</div></div>`+
    `<button type="button" class="tgl ${U.dbg?'on':''}" data-a="dbg"><span>Leistungsanzeige im Bild</span><i></i></button>`+
    `<p style="margin-top:6px">Ruckelt es? Stell auf „Niedrig“. Bei „Auto“ passt sich die Qualität selbst an.</p></div>`+
    `<div class="mn-sec"><h4>Leben und Ton</h4><button type="button" class="tgl ${typeof LIFE!=='undefined'&&LIFE.sound()?'on':''}" data-a="snd"><span>Geräusche</span><i></i></button><button type="button" class="tgl ${typeof LIFE!=='undefined'&&LIFE.enabled()?'on':''}" data-a="life"><span>Schmetterlinge, Vögel, Wolkenschatten</span><i></i></button></div>`+
    `<div class="mn-sec"><h4>Kamera</h4><button type="button" class="tgl ${W('camFree')!==false?'on':''}" data-a="camfree"><span>Winkel selbst verstellen</span><i></i></button><p style="margin-top:6px">Aus: fester Blickwinkel, zwei Finger zoomen nur noch.</p><button type="button" class="btn-c" data-a="camheim" style="margin-top:8px">Blick zurücksetzen</button></div>`+
    `<div class="mn-sec"><h4>Hinweise</h4><button type="button" class="tgl ${U.tipsOn?'on':''}" data-a="tips"><span>Tipps von Heinz</span><i></i></button></div>`+
    `<div class="mn-sec"><h4>So geht’s</h4><p>Ziehen: Karte verschieben. Zwei Finger oder Mausrad: zoomen. Zwei Finger drehen oder hoch- und runterschieben: Blickwinkel ändern.</p><p>Am PC: Strg und Mausrad dreht den Blick, mit Umschalt dazu kippt er. Oder mit der rechten Maustaste ziehen.</p><p>Tippen: Feld, Tier oder Gebäude auswählen und die Arbeit in die Warteschlange legen. Antippen eines Symbols in der Warteschlange bricht die Aufgabe ab.</p></div>`+
    `<div class="mn-sec"><h4>Spielstand</h4><p>Dein Hof wird automatisch gespeichert – <span id="st-sync">${esc(GAME.sync||'auf diesem Gerät')}</span>.</p>`+hofWahl()+`</div>`}};
 /* Spielstand: von vorn beginnen, vorher wird nachgefragt */
 function hofWahl(){if(GAME.admin||!GAME.wild)return'';const P=t=>`<p style="margin-top:8px">${t}</p>`,B=(k,t,st='')=>`<button type="button" class="btn-g" style="margin-top:8px;${st}" data-a="${k}"><span>${t}</span></button>`,ROT='filter:hue-rotate(-105deg)',Z=(...b)=>`<div style="display:flex;gap:10px;flex-wrap:wrap">${b.join('')}</div>`;
  if(U.neuJa)return P(`<b>Wirklich neu beginnen?</b> Dieser Hof ist dann weg. ${GAME.probe?'Das normale Spiel und der Testhof bleiben, wie sie sind.':''}`)+Z(B('pneunein','Nein, behalten'),B('pneuja','Ja, neu beginnen',ROT));
  return Z(B('pneu',GAME.probe?'Probe von vorn beginnen':'Von vorn beginnen'))}
 ACT.pneu=()=>{U.neuJa=true;renderWin(false)};ACT.pneunein=()=>{U.neuJa=false;renderWin(false)};ACT.pneuja=()=>{if(!GAME.wild||GAME.admin||!U.neuJa)return;U.neuJa=false;GAME.reset()};
 ACT.ichauf=()=>openWin('ich');
 ACT.quali=d=>{W('setQuality',d.q);const s=W('stats');if(!s||s.pick===undefined)store.set('hof2-quali',d.q);renderWin(false)};
 ACT.snd=()=>{if(typeof LIFE!=='undefined'){LIFE.sound(!LIFE.sound());if(LIFE.sound())LIFE.play('plop')}renderWin(false)};
 ACT.life=()=>{if(typeof LIFE!=='undefined')LIFE.enabled(!LIFE.enabled());renderWin(false)};
 ACT.camheim=()=>{closeWin();call(WORLD,'camHeim')};
 ACT.camfree=()=>{W('camFree',W('camFree')===false);renderWin(false)};
 ACT.dbg=()=>{dbgSet(!U.dbg);renderWin(false)};
 ACT.tips=()=>{tipsSet(!U.tipsOn);renderWin(false)};
 function dbgSet(on){U.dbg=on;store.set('hof2-dbg',on);$('dbg').hidden=!on;body().classList.toggle('dbg-on',on);statsTick()}
 // --- Shop (Runde 4): Kategorien, Preis, Level-Sperre, Anzahl/Max → „Kaufen“ startet das Platzieren ---
 const CATN={gebaeude:'Gebäude',tiere:'Ställe',vieh:'Tiere',felder:'Felder',baeume:'Bäume & Sträucher',deko:'Deko',zeug:'Werkzeug und Holz',wege:'Wege'},CATS={zeug:'Werkzeug',gebaeude:'Gebäude',tiere:'Ställe',vieh:'Tiere',felder:'Felder',baeume:'Bäume',deko:'Deko',wege:'Wege'},
  CATI={zeug:'i-axt',gebaeude:'i-ofen',tiere:'s-huehner',vieh:'s-t_kuh',felder:'s-feldbeet',baeume:'s-apfel',deko:'s-laterne',wege:'i-weg'};
 function shopData(){const r=G('shop');const L=Array.isArray(r)?r.filter(c=>c&&Array.isArray(c.items)):[];if(WEGE.an()&&L.length)L.push({cat:'wege',name:'Wege',items:WEGE.waren()});return L}
 function shopItem(k){for(const c of shopData())for(const it of c.items)if(it.key===k)return it;return null}
 function shopState(it,h){const lv=+it.lv||1,lock=lv>h.lv,max=it.max==null?null:+it.max,own=+it.owned||0,full=!lock&&((max!=null&&own>=max)||it.locked===true),price=+it.price||0,
   poor=it.afford===false||price>h.coins;
  const why=lock?(it.why||'Ab Level '+lv):full?(it.why||'Höchstzahl erreicht'):poor?'Dir fehlen '+fmtN(Math.max(1,price-h.coins))+' Taler':(it.why||null);
  return{lock,full,poor,price,own,max,lv,why,can:!lock&&!full&&!poor&&it.can!==false}}
 function shopCard(it,h){const s=shopState(it,h),sym=shopSym(it.key,it.type,it.crop);
  return`<div class="si${s.lock?' lock':''}${s.can?'':' off'}"><div class="si-ic">${it.bild?`<i class="si-weg" style="background-image:url(${it.bild})"></i>`:ic(sym)}${s.lock?`<span class="si-lv">${ic('i-schloss')}Lv ${s.lv}</span>`:''}${it.seaName?`<span class="si-jz ${esc(it.sea)}">${esc(it.seaName)}</span>`:''}</div>`+
   `<b class="si-n">${esc(it.name||it.key)}</b>${it.desc?`<small class="si-d">${esc(it.desc)}</small>`:''}`+
   `<span class="si-meta">${it.zeug?`<span class="si-own">Du hast ${it.habe}</span>${it.max>it.owned?`<span class="si-own">Heute noch ${it.max-it.owned}${it.echt?(it.max-it.owned===1?' Werkzeug':' Werkzeuge'):''}</span>`:''}`:s.max!=null?`<span class="si-own">${s.own}/${s.max}</span>`:''}${+it.time>0?`<span class="si-own" title="Bauzeit">${ic('i-uhr')}${fmtT(+it.time)}</span>`:''}</span>`+
   `<button type="button" class="btn-g si-b${s.can?'':' off'}" data-a="shopbuy" data-k="${esc(it.key)}" aria-label="${esc((it.name||it.key)+(s.can?' kaufen für '+s.price+' Taler':' – '+(s.why||'nicht verfügbar')))}">${s.lock?ic('i-schloss')+'<span>Lv '+s.lv+'</span>':s.full?`<span>${it.zeug?'Morgen wieder':it.vieh?(s.max?'Kein Platz':'Kein Stall'):it.seaName&&s.own<s.max?'Im '+esc(it.seaName):'Alle da'}</span>`:ic('i-taler')+'<span>'+fmtN(s.price)+'</span>'}</button>`+
   (!s.can&&s.why&&!s.lock&&!(it.zeug&&s.full)?`<small class="si-why">${esc(s.why)}</small>`:'')+`</div>`}
 WINS.shop=(a,st)=>{const cats=shopData(),h=hud(),base={title:'Shop',sub:'Kaufen und selbst auf dem Hof aufstellen',icon:ic('i-shop'),extra:coinChip(),cls:'shop-win'};
  if(!cats.length)return{...base,body:`<div class="empty">Der Shop wird gerade eingeräumt …<br>Schau gleich nochmal vorbei.</div>`};
  if(!st.cat||!cats.some(c=>c.cat===st.cat))st.cat=(a&&a.cat)||cats[0].cat;const C=cats.find(c=>c.cat===st.cat);
  const tabs=`<div class="tabs" role="tablist">${cats.map(c=>{const n=(c.items||[]).filter(it=>shopState(it,h).can).length,ci=CATI[c.cat];
    return`<button type="button" role="tab" aria-selected="${c.cat===st.cat}" class="tab${c.cat===st.cat?' on':''}" data-a="cat" data-c="${esc(c.cat)}">${ic(ci&&symOk(ci)?ci:'i-shop')}<span>${esc(CATS[c.cat]||c.name||c.cat)}</span>${n?`<b class="tb-n">${n}</b>`:''}</button>`}).join('')}</div>`;
  return{...base,body:tabs+`<h3 class="shop-h">${esc(C.name||CATN[C.cat]||'')}</h3><div class="shop-grid">${(C.items||[]).map(it=>shopCard(it,h)).join('')||'<div class="empty">Hier gibt es noch nichts.</div>'}</div>`}};
 ACT.cat=d=>{WN.st.cat=d.c;renderWin(true)};
 ACT.shopbuy=d=>{const it=shopItem(d.k);if(!it)return;const s=shopState(it,hud());if(!s.can){toast(s.why||'Das geht gerade nicht.');return}if(it.weg){closeWin();WEGE.beginn(it.weg);return}if(it.vieh||it.zeug){const r=G(it.zeug?'buyZeug':'buyTier',it.key)||{};if(r.ok===false)toast(r.msg||'Das geht gerade nicht.');renderWin(false);return}startBuy(it)};
 // --- Geschichte: Kapitel-Übersicht ---
 WINS.story=()=>{const d=storyData()||{ch:{},task:{}},lv=+((G('hud')||{}).level||(G('hud')||{}).lv||1);
  return{title:'Aufgaben',sub:'Mit jedem Level kommt Neues dazu',icon:ic('i-buch'),cls:'mid',
   body:(d.task.text?`<div class="st-cur"><small>Jetzt dran</small><b>${esc(d.task.text)}</b>${d.pr!=null?`<span class="bar"><i style="width:${(d.pr*100).toFixed(0)}%"></i></span>`:''}${d.task.spaeter?'<button type="button" class="btn s ghost st-spaeter" data-a="spaeter">Später</button>':''}</div>`:'')+(d.raw&&d.raw.neben?`<div class="st-cur neben"><small>Nebenbei</small><b>${esc(d.raw.neben.text)}</b></div>`:'')+
    `<ol class="chaps">${(DATA.plan||[]).map(([n,t])=>{const st=lv>=n?'done':'next';return`<li class="${st}"><span class="cn">${st==='done'?ic('i-haken'):n}</span><div><b>Level ${n}</b><small>${esc(t)}</small></div></li>`}).join('')}</ol>`}};
 ACT.spaeter=()=>{act(()=>G('spaeter'));closeWin()};
 // --- Säen (wenn GAME nur eine Aktion mit Sortenwahl liefert) ---
 WINS.seeds=a=>{const id=a&&a.id,c=G('card',id)||{},acts=(c.actions||[]).filter(x=>/^saeen:/.test(x.key));
  const list=acts.length?acts.map(x=>({k:x.key.slice(6),key:x.key,off:x.enabled===false,why:x.why,pr:+pick(x.need&&x.need.taler,x.price,0)})):
   Object.keys(DATA.crops||{}).map(k=>({k,key:'saeen:'+k,off:false,pr:0}));
  return{title:'Was möchtest du säen?',sub:esc(c.title||titleOf(id)),icon:ic('i-saat'),cls:'mid',
   body:`<div class="seeds big">${list.map(x=>`<button type="button" class="sd${x.off?' off':''}" data-a="sow" data-k="${esc(x.key)}">${itemIc(x.k)}<b>${esc(itemName(x.k))}</b><small>${x.off?esc(x.why||'gesperrt'):x.pr?ic('i-taler')+x.pr:'gratis'}</small></button>`).join('')}</div>`}};
 ACT.sow=(d,b)=>{if(b.classList.contains('off')){toast(b.querySelector('small').textContent);return}const id=WN.arg.id,r=act(()=>G('enqueue',id,d.k));if(r.ok!==false)closeWin()};
 // --- Dorfprojekt (Bäckerei, Kneipe): Waren + Taler abliefern ---
 const PJI={baeckerei:'brot',kneipe:'i-krug'};
 WINS.project=a=>{const id=a&&a.id,p=G('project',id);if(!p)return{title:titleOf(id),icon:ic('i-hammer'),cls:'mid',body:'<div class="empty">Hier gibt es gerade nichts zu tun.</div>'};
  const inv=invMap(),need=p.need||p.cost||{},giv=p.given||{},st=p.state==='done'||p.done?'fertig':p.state||'offen';
  const its=Array.isArray(p.items)?p.items.map(x=>({k:x.item,n:+x.need,g:+x.given||0,h:x.have!=null?+x.have:(inv[x.item]||0)})):toList(need.items).map(([k,n])=>({k,n,g:+((giv.items||giv)[k])||0,h:inv[k]||0}));
  const tl=p.taler&&typeof p.taler==='object'?p.taler:{need:+pick(need.taler,need.coins,0),given:+pick(giv.taler,0)},coins=+tl.need||0;
  let body=`<div class="pj-h">${icon(p.icon||PJI[id]||'i-hammer')}<p>${esc(p.desc||'')}</p></div>`;
  if(st==='fertig')body+=`<div class="ruin-note">${ic('i-haken')}<div><b>Geschafft!</b><p>${esc(p.doneText||p.effect||'Das Dorf freut sich.')}</p></div></div>`;
  else if(st==='bau')body+=`<div class="cd-bau">${ic('i-hammer')}<span class="bar"><i style="width:${(clamp(+p.progress||0,0,1)*100).toFixed(0)}%"></i></span><small>${p.left!=null?'Fertig in '+fmtR(p.left):'Wird gebaut …'}</small></div>`;
  else if(st==='gesperrt')body+=ruinNote(id,p.why||'Noch nicht so weit.',p.text||'Das kommt später in der Geschichte.',false);
  else{body+=`<p class="sec">Dafür braucht das Dorf</p><div class="grid">${its.map(({k,n,g,h})=>{const ok=g>=n;
     return`<div class="cell${ok?' like':''}">${itemIc(k)}<b>${fmtN(g)}/${n}</b><small>${esc(itemName(k))}${!ok?`<br>im Lager: ${fmtN(h)}`:''}</small></div>`}).join('')}`+
    (coins?`<div class="cell">${ic('i-taler')}<b>${fmtN(+tl.given||0)}/${fmtN(coins)}</b><small>Taler</small></div>`:'')+`</div>`+(p.time?`<p class="mute" style="text-align:center;margin-top:8px;font-size:12.5px">Danach Bauzeit ${fmtT(p.time)}</p>`:'')+
    (p.reqs||[]).map(reqRow).join('')+(p.why&&p.can===false?`<p class="why" style="color:#a3262b;text-align:center;margin-top:8px">${esc(p.why)}</p>`:'')}
  return{title:esc(p.name||titleOf(id)),sub:esc(p.sub||'Dorfprojekt'),icon:icon(p.icon||PJI[id]||'i-hammer'),cls:'mid',body,
   foot:st==='fertig'||st==='bau'||st==='gesperrt'?null:`<button type="button" class="btn-g wide${p.can===false?' off':''}" data-a="pjgive" data-id="${esc(id)}">${ic('i-haken')}Abliefern</button>`}};
 ACT.pjgive=d=>{const n=U.toastN,r=act(()=>G('projectGive',d.id));if(r.ok&&U.toastN===n)toast(r.msg||'Abgeliefert – danke!','i-haken');renderWin(false)};
 // --- Rathaus: Investitionen (als Bürgermeister) ---
 const INVI=[[/strasse|weg/,'i-weg'],[/later/,'s-laterne'],[/markt/,'i-stand'],[/bus/,'i-bus'],[/spiel/,'i-herz'],[/schuetz|fest/,'i-flagge']];
 const invIc=id=>(INVI.find(([r])=>r.test(id))||[0,'i-rathaus'])[1];
 // --- Bürgermeister-Wahl (12.8): Kandidatur → 2 von 6 Vorhaben → Wahlkampf mit Umfrage → Wahlabend → Amtszeit ---
 const PHN={keine:'Noch keine Wahl',offen:'Neuwahl ausgerufen',wahlkampf:'Wahlkampf',wahl:'Wahlabend',amt:'Deine Amtszeit',fremd:'Andere Amtszeit'};
 // Amtszeit = ein Spieljahr: Restzeit in Monaten/Tagen (CORE.MDAYS), Fortschritt über die Jahreszeiten
 const MD=()=>+(CORE.MDAYS&&!Array.isArray(CORE.MDAYS)?CORE.MDAYS:Array.isArray(CORE.MDAYS)?CORE.MDAYS[0]:10)||10,YD=()=>+CORE.YDAYS||MD()*12;
 function monthsTxt(d){const m=Math.floor(d/MD()),r=d%MD(),a=[];if(m)a.push(m+(m===1?' Monat':' Monate'));if(r||!m)a.push(r+(r===1?' Tag':' Tage'));return a.join(' und ')}
 function termBar(left){if(isNaN(left))return'';const Y=YD(),p=clamp(1-left/Y,0,1),t=CORE.time(),SN=CORE.SEASON_NAME||{},seq=['fruehling','sommer','herbst','winter'],i0=Math.max(0,seq.indexOf(t.season)-Math.floor(p*4));
  return`<div class="term"><span class="bar"><i style="width:${(p*100).toFixed(1)}%"></i></span><div class="term-s">${[0,1,2,3].map(k=>`<span>${esc(SN[seq[(i0+k)%4]]||seq[(i0+k)%4])}</span>`).join('')}</div></div>`}
 function elect(){return has(GAME,'election')?G('election'):null}
 const rivalName=r=>r&&(r.name||whoName(r.id))||'';
 const rivCard=r=>`<div class="riv">${ptImg(r.id)}<div><b>${esc(rivalName(r))}</b><small>${esc(r.role||r.desc||'')}${(r.programNames||[]).length?' · Programm: '+esc(r.programNames.join(', ')):''}</small></div></div>`;
 function pollRows(e){const P=e.poll||{},keys=Object.keys(P).filter(k=>k!=='total');if(!keys.length)return'';const tot=keys.reduce((a,k)=>a+(+P[k]||0),0)||1;
  return`<div class="poll">${keys.sort((a,b)=>(a==='du'?-1:b==='du'?1:0)).map(k=>{const r=(e.rivals||[]).find(x=>x.id===k),v=+P[k]||0,pc=Math.round(v/tot*100);
   return`<div class="pr${k==='du'?' me':''}">${ptImg(k==='du'?'du':k)}<span class="pn">${esc(k==='du'?'Du':(rivalName(r)||whoName(k)).split(' ')[0])}</span><span class="bar"><i style="width:${pc}%"></i></span><b>${pc} %</b></div>`}).join('')}</div>`}
 function promHtml(e){const O2=e.options||[],P=(e.promises||[]).length?e.promises:(e.picked||[]).map(id=>({id}));return P.length?`<div class="proms">${P.map(x=>{const o=O2.find(y=>y.id===x.id)||(G('invest',x.id))||{};
   return`<div class="prom${x.done?' ok':''}">${x.done?ic('i-haken'):icon(invIc(x.id))}<span>${esc(x.name||o.name||x.id)}</span>${x.done?'':x.progress!=null?`<span class="bar"><i style="width:${(clamp(+x.progress,0,1)*100).toFixed(0)}%"></i></span>`:''}</div>`}).join('')}</div>`:''}
 function electionBody(e,st){const ph=e.phase,days=e.days!=null?+e.days:null;
  if(ph==='offen'&&(!(e.options||[]).length||e.running===false))return`<div class="pj-h">${ptImg('alfons')}<p>${esc(e.text||'Werner legt sein Amt nieder. Lindenbrook wählt neu – willst du dich aufstellen lassen?')}</p></div>`+
   (e.rivals||[]).map(rivCard).join('')+`<button type="button" class="btn-g wide" data-a="elrun">${ic('i-kette')}Kandidieren</button>`;
  if((ph==='offen'||ph==='wahlkampf')&&(e.picked||[]).length<2&&(e.options||[]).length){const sel=st.pick||(st.pick=(e.picked||[]).slice());if(e.running===false&&ph==='offen'&&!(e.picked||[]).length&&!e.options.length)return null;
   return`<p class="sec">Wähle 2 Vorhaben für dein Wahlprogramm</p><div class="opts">${e.options.map(o=>{const on=sel.includes(o.id),fans=o.fans||o.likes||[];
    return`<button type="button" class="opt${on?' on':''}" data-a="elsel" data-id="${esc(o.id)}" aria-pressed="${on}">${icon(o.icon||invIc(o.id))}<b>${esc(o.name)}</b><small>${esc(o.desc||'')}</small>`+
     `<span class="fans">${(Array.isArray(fans)?fans:Object.keys(fans)).slice(0,4).map(f=>pt(f,'ic')).join('')}${(()=>{const df=o.difficulty!=null?o.difficulty:o.diff;if(df==null)return'';const L=['leicht','mittel','schwer'],t=typeof df==='number'?L[Math.min(2,df)]:String(df);return`<em class="diff d${L.indexOf(t)}">${esc(t)}</em>`})()}</span>${on?`<i class="opt-ok">${ic('i-haken')}</i>`:''}</button>`}).join('')}</div>`+
    `<button type="button" class="btn-g wide${sel.length===2?'':' off'}" data-a="elpick">${ic('i-haken')}Wahlprogramm festlegen (${sel.length}/2)</button>`}
  if(ph==='wahlkampf'||ph==='wahl')return`<div class="el-days">${ic('i-uhr')}${days!=null?(days>0?`Noch ${days} ${days===1?'Tag':'Tage'} bis zur Wahl`:'Heute ist Wahltag!'):'Wahlkampf läuft'}</div><p class="sec">Umfrage</p>${pollRows(e)}<p class="sec">Dein Programm</p>${promHtml(e)}`+
   `<p class="mute hint" style="text-align:center;margin:6px 0">Reden, Geschenke und erfüllte Aufträge bringen Stimmen.</p>`+(e.rivals||[]).map(rivCard).join('')+(e.canVote||days===0||ph==='wahl'?`<button type="button" class="btn-g wide" data-a="elvote">${ic('i-flagge')}Zum Wahlabend</button>`:'');
  if(ph==='amt')return`<div class="el-days">${ic('i-kette')}Deine Amtszeit${e.termLeft!=null?' – noch '+monthsTxt(+e.termLeft):''}</div>${termBar(+e.termLeft)}<p class="sec">Deine Versprechen</p>${promHtml(e)}`;
  if(ph==='fremd'){const f=e.fremd||{},r=(e.rivals||[]).find(x=>x.id===f.id)||f;return`<div class="pj-h">${ptImg(r.id||'gast')}<p>${esc(rivalName(r)||'Jemand anderes')} sitzt gerade im Rathaus${days?` – Neuwahl in ${days} ${days===1?'Tag':'Tagen'}`:''}.${typeof f.effect==='string'&&f.effect?' '+esc(f.effect):f.effect&&f.effect.text?' '+esc(f.effect.text):''}</p></div>`}
  return null}
 ACT.elrun=()=>{const n=U.toastN,r=act(()=>G('electionRun'));if(r.ok&&U.toastN===n&&r.msg)toast(r.msg);WN.st={};renderWin(false)};
 ACT.elsel=d=>{const st=WN.st,a=st.pick||(st.pick=[]),i=a.indexOf(d.id);if(i>=0)a.splice(i,1);else{if(a.length>=2)a.shift();a.push(d.id)}renderWin(false)};
 ACT.elpick=()=>{const a=WN.st.pick||[];if(a.length!==2){toast('Wähle genau 2 Vorhaben aus.');return}const r=act(()=>G('electionPick',a.slice()));if(r.ok!==false){WN.st={};toast(r.msg||'Dein Wahlprogramm steht – jetzt Stimmen sammeln!','i-flagge');renderWin(false)}};
 ACT.elvote=()=>{const r=act(()=>G('electionVote'));if(r.ok===false)return;closeWin();const e=r.result||(r.votes?r:null);if(!e)return;/* erst das Gespräch in der „Linde“, dann wird gezählt (Jarvis, 1.1.2027) */if(!r.szene||!GAME.sceneDone){evening(e);return}U.abend={id:r.szene,e};const wart=n=>{if(!U.abend)return;if(DL||DQ.length){setTimeout(()=>wart(n),500);return}if(n>0){setTimeout(()=>wart(n-1),500);return}const q=U.abend;U.abend=null;evening(q.e)};setTimeout(()=>wart(5),500)};
 // Wahlabend: Balken wachsen, dann Ergebnis
 function evening(res){if(!res)return;const V=res.votes||res.poll||{},keys=Object.keys(V).filter(k=>k!=='total'),sig=JSON.stringify(V)+res.day;if(U.eveSig===sig)return;U.eveSig=sig;if(!keys.length)return;const tot=keys.reduce((a,k)=>a+(+V[k]||0),0)||1,e=elect()||{},top=keys.filter(k=>k!=='du').reduce((a,k)=>!a||+V[k]>+V[a]?k:a,null);let win=res.winner||keys.reduce((a,k)=>+V[k]>+V[a]?k:a,keys[0]);if(res.won===false&&win==='du')win=top;if(res.won===true)win='du';
  U.eve={V,tot,keys,win,e};popup('wahlabend',{})}
 function eveningHtml(){const{V,tot,keys,win,e}=U.eve,max=Math.max(...keys.map(k=>+V[k]||0))||1;
  return`<div class="pop-t">Wahlabend in Lindenbrook</div><div class="pop-card paper eve">${keys.map(k=>{const r=(e.rivals||[]).find(x=>x.id===k);
   return`<div class="pr${k==='du'?' me':''}${k===win?' win':''}">${ptImg(k==='du'?'du':k)}<span class="pn">${esc(k==='du'?'Du':(rivalName(r)||whoName(k)).split(' ')[0])}</span><span class="bar"><i data-w="${(+V[k]/max*100).toFixed(1)}" style="width:0%"></i></span><b data-v="${+V[k]||0}">0</b></div>`}).join('')}
   <p class="eve-res" hidden>${win==='du'?'Du hast die Wahl gewonnen! Lindenbrook wird ab jetzt von dir regiert.':esc(rivalName((e.rivals||[]).find(x=>x.id===win))||'Jemand anderes')+' hat diesmal gewonnen. Bei der nächsten Wahl klappt es!'}</p></div><button type="button" class="btn-g eve-ok" data-a="ok">${win==='du'?'Ins Rathaus':'Weiter'}</button>`}
 function eveningRun(el){const bars=[...el.querySelectorAll('.eve .bar i')],nums=[...el.querySelectorAll('.eve b[data-v]')];let t0=null;
  const step=ts=>{if(!el.isConnected)return;t0=t0||ts;const k=clamp((ts-t0)/2600,0,1),e=1-Math.pow(1-k,3);bars.forEach(b=>b.style.width=(+b.dataset.w*e).toFixed(1)+'%');nums.forEach(n=>n.textContent=Math.round(+n.dataset.v*e));
   if(k<1)requestAnimationFrame(step);else{const r=el.querySelector('.eve-res'),q=el.querySelector('.eve');if(r)r.hidden=false;if(q)q.classList.add('done');const b=el.querySelector('.eve-ok');if(b)b.classList.add('da')}};requestAnimationFrame(step)}
 WINS.rathaus=()=>{const m=G('mayor')||{},L=G('invests')||[],e=elect();
  if(e&&e.phase&&e.phase!=='keine'&&e.phase!=='amt'){const b=electionBody(e,WN.st);if(b)return{title:'Rathaus',sub:PHN[e.phase]||'Wahl',icon:ic('i-kette'),cls:'mid',body:b}}
  WN.st.amt=e&&e.phase==='amt'?electionBody(e,WN.st):'';
  if(!m.is)return{title:'Rathaus',sub:'Gemeinde Lindenbrook',icon:ic('i-rathaus'),cls:'mid',
   body:`<div class="pj-h">${ptImg('alfons')}<p>${esc((e&&e.why)||m.why||'Noch ist Werner Tenbrink Bürgermeister. Bring erst wieder Leben ins Dorf – dann reden wir weiter.')}</p></div>`+(m.reqs||[]).map(reqRow).join('')};
  const h=hud(),inv=invMap();
  return{title:'Rathaus',sub:'Investitionen für Lindenbrook',icon:ic('i-kette'),extra:coinChip(),
   body:(WN.st.amt||'')+`<p class="sec">Investitionen</p><div class="invs">${L.map(x=>{const c=x.cost||{},co=+pick(c.taler,c.coins,0),st=x.state==='done'?'fertig':x.state||'offen',lock=st==='gesperrt'||(x.locked&&st!=='fertig');
    const chips=(co?`<span class="chip ${h.coins<co?'miss':''}">${ic('i-taler')}${fmtN(co)}</span>`:'')+toList(c.items).map(([k,n])=>`<span class="chip ${(inv[k]||0)<n?'miss':''}">${itemIc(k)}${fmtN(inv[k]||0)}/${n}</span>`).join('');
    return`<div class="inv ${st}"><div class="inv-ic">${icon(invIc(x.id))}</div><div class="inv-b"><b>${esc(x.name)}</b><small>${esc(x.desc||'')}</small>${x.effect?`<small class="eff">${ic('i-stern')}${esc(x.effect)}</small>`:''}`+
     ((st==='fertig'||st==='done'||x.done)?`<span class="inv-ok">${ic('i-haken')}Fertig</span>`:st==='bau'?`<span class="bar"><i style="width:${(clamp(+x.progress||0,0,1)*100).toFixed(0)}%"></i></span><small>${x.left!=null?'Fertig in '+fmtR(x.left):'Wird gebaut …'}</small>`:
      `<div class="chips">${chips}${x.time?`<span class="chip">${ic('i-uhr')}${fmtT(x.time)}</span>`:''}</div>`+(lock?`<small class="why">${esc(x.why||(x.lv?'Ab Level '+x.lv:'Noch gesperrt'))}</small>`:`<button type="button" class="btn-g${x.can===false?' off':''}" data-a="invest" data-id="${esc(x.id)}">${ic('i-hammer')}Investieren</button>`))+`</div></div>`}).join('')||'<div class="empty">Gerade gibt es nichts zu bauen.</div>'}</div>`}};
 ACT.invest=d=>{const n=U.toastN,r=act(()=>G('investStart',d.id));if(r.ok&&U.toastN===n)toast(r.msg||'Die Arbeiten beginnen!','i-hammer');renderWin(false)};
 // --- Geschenk-Auswahl ---
 WINS.gift=a=>{const id=a&&a.id||'',nid=id.slice(4),n=NPCN(nid)||{name:nid},inv=invMap(),likes=a.likes||n.likes||[];
  const keys=itemKeys().filter(k=>inv[k]>0);for(const k in inv)if(inv[k]>0&&!keys.includes(k))keys.push(k);keys.sort((x,y)=>(likes.includes(y)?1:0)-(likes.includes(x)?1:0));
  return{title:`Geschenk für ${esc(n.name)}`,icon:pt(nid,'ic'),cls:'mid',
   body:`<p class="gift-h">Was möchtest du ${esc(n.name)} schenken? Lieblingswaren sind mit ${ic('i-herz','inl')} markiert und bringen mehr Vertrauen.</p>`+
    (keys.length?`<div class="grid">${keys.map(k=>`<button type="button" class="cell ${likes.includes(k)?'like':''}" data-a="give" data-k="${esc(k)}">${likes.includes(k)?ic('i-herz','lk'):''}${itemIc(k)}<b>${fmtN(inv[k])}</b><small>${esc(itemName(k))}</small></button>`).join('')}</div>`
     :`<div class="empty">Deine Scheune ist leer – du hast gerade nichts zum Verschenken.</div>`)}};
 ACT.give=d=>{const a=WN.arg||{};const r=act(()=>G('enqueue',a.id,a.key||'schenken',{item:d.k}));if(r.ok!==false)closeWin()};
 function winClick(e){const wins=$('wins');if(e.target===wins){ACT.close();return}const b=e.target.closest('[data-a]');if(!b||!WN)return;const f=ACT[b.dataset.a];if(f)f(b.dataset,b)}
 function winUp(e){const t=e.target.closest('[data-tst]');if(t&&WN){e.stopPropagation();if(!t.classList.contains('off'))admAct(t.dataset);return}const b=e.target.closest('[data-up]');if(!b||!WN)return;e.stopPropagation();const id=b.dataset.up;const c=G('card',id),u=c&&c.upgrade;
  if(u&&!u.can){toast(u.why||'Noch nicht möglich.');return}const r=act(()=>G('upgrade',id));if(r.ok){bauZeigen(id);return}renderWin(false)}
 function winInput(e){const r=e.target.dataset&&e.target.dataset.r;if(!r||!WN)return;WN.st[r]=+e.target.value;sellUpd()}

 /* ---------- BAUEN: Bearbeiten-Modus und Platzieren (Runde 4) ----------
    Bearbeiten (Hammer): verschiebbare Objekte zeigen ein Verschiebe-Symbol; Tippen hebt sie an (WORLD.hideObject + WORLD.setGhost).
    Platzier-Leiste über der Vorschau: ✓ GAME.buy/GAME.move, ↻ drehen (90°), × abbrechen. Ziehen auf der Vorschau → WORLD sendet 'ghost:move',
    Tippen auf freien Boden setzt die Vorschau dorthin (1-m-Raster). Gültigkeit aus GAME.canPlace (Ersatz: Baufläche + WORLD.isBlocked). */
 const ED={on:false,P:null,fromShop:false,pbKey:'',pbX:-1,pbY:-1};
 const snapC=v=>Math.round(v);   // 1-m-Raster wie GAME.findSpot (Mittelpunkt auf ganzen Metern)
 const BV={rc:null,pl:null,nd:null,o:null,v:null};
 function groundPt(sx,sy){if(!BV.rc){BV.rc=new THREE.Raycaster();BV.pl=new THREE.Plane(new THREE.Vector3(0,1,0),0);BV.nd=new THREE.Vector2();BV.o=new THREE.Vector3();BV.v=new THREE.Vector3()}
  BV.nd.set(sx/innerWidth*2-1,-sy/innerHeight*2+1);BV.rc.setFromCamera(BV.nd,WORLD.camera);return BV.rc.ray.intersectPlane(BV.pl,BV.o)?{x:BV.o.x,z:BV.o.z}:null}
 function editSet(on){on=!!on;if(on===ED.on)return;
  if(on){if((WORLD.area||'hof')!=='hof'){toast('Bauen geht nur auf dem Hof.','i-hammer');return}closeCard();if(WN)closeWin()}
  else{if(ED.P)placeCancel(true);ED.fromShop=false}
  ED.on=on;body().classList.toggle('edit-mode',on);W('setEdit',on);$('editbar').hidden=!on;$('eb-wege').hidden=!WEGE.an();toastPlace();for(const m of MKL)m.key='';markerData();ebHint();setTimeout(()=>{zoneRefresh();fitQueue()},30)}
 function ebHint(){const P=ED.P,t=$('eb-title'),h=$('eb-hint');if(!t)return;
  t.textContent=P?(P.mode==='buy'?'Neu: '+P.name:P.name+' verschieben'):'Bearbeiten';
  h.textContent=P?'Zieh die Vorschau oder tipp auf eine freie Stelle.':'Tippe ein Objekt an, um es zu verschieben oder zu drehen.'}
 function fpOf(P,rot){const f=G('footprint',P.ref,rot);if(f&&f.w>0&&f.d>0)return f;const odd=(rot-P.rot0b+4)%2===1;return odd?{w:P.d0,d:P.w0}:{w:P.w0,d:P.d0}}
 function inZone(x0,x1,z0,z1){const Z=LAYOUT.buildZone||[];if(!Z.length)return true;const pts=[[x0,z0],[x1,z0],[x0,z1],[x1,z1],[(x0+x1)/2,(z0+z1)/2]];
  return pts.every(([x,z])=>Z.some(q=>(!q.area||q.area==='hof')&&x>=q.x0-.01&&x<=q.x1+.01&&z>=q.z0-.01&&z<=q.z1+.01))}
 function localCanPlace(P){const x0=P.x-P.w/2,x1=P.x+P.w/2,z0=P.z-P.d/2,z1=P.z+P.d/2;if(!inZone(x0,x1,z0,z1))return{ok:false,why:'Hier darf nicht gebaut werden.'};
  for(const o of objList()){if(o.id===P.id||o.area!=='hof'||typeof o.x!=='number')continue;const hw=(+o.w||1)/2+.4,hd=(+o.d||1)/2+.4;
   if(x0<o.x+hw&&x1>o.x-hw&&z0<o.z+hd&&z1>o.z-hd)return{ok:false,why:'Da steht schon '+(o.name||'etwas')+'.'}}
  if(has(WORLD,'buildable')){for(let x=x0+.25;x<x1;x+=.5)for(let z=z0+.25;z<z1;z+=.5)if(!WORLD.buildable('hof',x,z))return{ok:false,why:'Hier ist kein Platz zum Bauen.'}}
  return{ok:true}}
 function placeCheck(){const P=ED.P;if(!P)return;let r=has(GAME,'canPlace')?G('canPlace',P.ref,P.x,P.z,P.rot):localCanPlace(P);r=r||{ok:false};
  if(r.ok&&typeof CHARS!=='undefined'&&has(CHARS,'stehtDa')){const w=CHARS.stehtDa(P.x,P.z,P.w,P.d);if(w)r={ok:false,why:w==='du'?'Da stehst du gerade selbst. Du gehst gleich zur Seite.':w==='hund'?(((GAME.hund&&G('hund'))||{}).name||'Dein Hund')+' ist im Weg und geht gleich zur Seite.':(w==='zimmerer'?'Da arbeiten gerade die Zimmerleute.':whoName(w)+' steht gerade da und macht gleich Platz.'),wer:1}}P.wer=!!r.wer;
  P.valid=!!r.ok;P.im=!r.ok&&r.im||null;W('zeigImWeg',P.im);P.why=r.ok?null:(r.why||r.msg||'Hier ist kein Platz.');W('setGhost',{key:P.key,id:P.id||null,type:P.type,crop:P.crop,w:P.w,d:P.d,rot:P.rot,x:P.x,z:P.z,valid:P.valid});pbRender()}
 function startSpot(P){const hb=$('hudL').getBoundingClientRect().bottom,g=groundPt(innerWidth/2,(hb+innerHeight-110)/2)||{x:0,z:0},bx=snapC(g.x,P.w),bz=snapC(g.z,P.d);
  if(has(GAME,'findSpot')){const f=G('findSpot',P.ref,bx,bz,P.rot);if(f&&typeof f.x==='number'){P.x=f.x;P.z=f.z;if(f.rot!=null&&+f.rot!==P.rot){P.rot=+f.rot;const q=fpOf(P,P.rot);P.w=q.w;P.d=q.d}return}}
  for(let r=0;r<=7;r++)for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++){if(Math.max(Math.abs(i),Math.abs(j))!==r)continue;P.x=bx+i*2;P.z=bz+j*2;
   const q=has(GAME,'canPlace')?G('canPlace',P.ref,P.x,P.z,P.rot):localCanPlace(P);if(q&&q.ok)return}
  P.x=bx;P.z=bz}
 function startBuy(it){if(!it)return;if((WORLD.area||'hof')!=='hof'){toast('Bauen geht nur auf dem Hof. Geh erst zurück.','i-hammer');return}
  const was=ED.on;closeWin();editSet(true);if(!ED.on)return;if(!was)ED.fromShop=true;
  const P={mode:'buy',ref:it.key,key:it.key,type:it.type,crop:it.crop,name:it.name||it.key,price:+it.price||0,time:+it.time||0,rot:0,rot0b:0,w0:+it.w||2,d0:+it.d||2};
  const f=fpOf(P,0);P.w=f.w;P.d=f.d;startSpot(P);ED.P=P;placeBegin()}
 // Aus der Karte heraus verschieben: Bauen-Modus nur für dieses eine Stück, danach geht es normal weiter
 function moveFromCard(id){const was=ED.on;closeCard();editSet(true);if(!ED.on)return;if(!was)ED.fromShop=true;startMove(id);if(!ED.P&&!was)editSet(false)}
 function startMove(id){const o=OBJ(id);if(!o)return;
  if(!o.movable){toast(o.ruin||o.state==='ruine'?'Ruinen bleiben, wo sie sind – reparier sie lieber!':'Das steht fest und lässt sich nicht verschieben.');return}
  if(ED.P)placeCancel(true);
  const r=+o.rot||0,P={mode:'move',ref:id,id,key:o.key,type:o.type,crop:o.crop,name:titleOf(id),rot:r,rot0b:r,w0:+o.w||2,d0:+o.d||2,w:+o.w||2,d:+o.d||2,x:o.x,z:o.z,x0:o.x,z0:o.z};
  ED.P=P;hideOrig(id,true);W('highlight',null);placeBegin()}
 // Original ausblenden: WORLD.hideObject und (für Ställe) CHARS.hideAnimals, damit die Tiere nicht in der Luft hängen
 function hideOrig(id,on){W('hideObject',id,on);if(typeof CHARS!=='undefined')call(CHARS,'hideAnimals',id,on)}
 function placeBegin(){const P=ED.P;body().classList.add('placing');$('placebar').hidden=false;ED.pbKey='';ED.pbX=ED.pbY=-1;placeCheck();ebHint();
  placeShow()}
 // Vorschau samt Leiste ins Bild holen, falls sie (teilweise) außerhalb liegt. project() kann ein Ausgabe-Objekt wiederverwenden → Werte sofort lesen.
 function placeShow(){const P=ED.P;if(!P)return;if(!BV.v)groundPt(0,0);const hb=$('hudL').getBoundingClientRect().bottom;
  let q=WORLD.project(BV.v.set(P.x-P.w/2,0,P.z),PO);const ax=q.x,aon=q.on;q=WORLD.project(BV.v.set(P.x+P.w/2,0,P.z),PO);const bx=q.x,bon=q.on;q=WORLD.project(BV.v.set(P.x,0,P.z-P.d/2),PO);const cy=q.y;
  if(!aon||!bon||ax<8||bx>innerWidth-8||cy<hb+120||cy>innerHeight-170)W('focus',P.x,P.z)}
 function placeMoveTo(x,z){const P=ED.P;if(!P||typeof x!=='number'||typeof z!=='number')return;if(x===P.x&&z===P.z)return;P.x=x;P.z=z;placeCheck()}
 function placeRotate(){const P=ED.P;if(!P)return;P.rot=(P.rot+1)%4;const f=fpOf(P,P.rot);P.w=f.w;P.d=f.d;P.x=snapC(P.x,P.w);P.z=snapC(P.z,P.d);
  // passt es gedreht nicht mehr genau hierhin, rückt es höchstens 2 m zur Seite
  if(P.valid&&has(GAME,'canPlace')&&!G('canPlace',P.ref,P.x,P.z,P.rot).ok){let b=null,bd=9;for(let dx=-2;dx<=2;dx++)for(let dz=-2;dz<=2;dz++){const e=dx*dx+dz*dz;if(e&&e<bd&&G('canPlace',P.ref,P.x+dx,P.z+dz,P.rot).ok){b=[dx,dz];bd=e}}if(b){P.x+=b[0];P.z+=b[1]}}
  placeCheck()}
 function placeOk(){const P=ED.P;if(!P)return;if(!P.valid){const w=$('pb-why');if(w&&!w.hidden&&w.animate)/* steht schon rot in der Leiste: nur kurz wackeln, nicht noch einmal darüber schreiben */w.animate([0,-6,6,-4,4,0].map(x=>({transform:`translateX(${x}px)`})),{duration:320});else toast(P.why||'Hier ist kein Platz.');return}
  const n=U.toastN;
  if(P.mode==='buy'){if(!has(GAME,'buy')){toast('Kaufen geht gerade noch nicht.');return}const r=act(()=>G('buy',P.key,P.x,P.z,P.rot));if(r.ok===false)return;
   if(U.toastN===n)toast(r.msg||P.name+' steht jetzt auf deinem Hof!',shopSym(P.key,P.type,P.crop));const back=ED.fromShop;placeEnd();if(back)editSet(false);return}
  if(!has(GAME,'move')){toast('Verschieben geht gerade noch nicht.');return}const r=act(()=>G('move',P.id,P.x,P.z,P.rot));if(r.ok===false)return;
  hideOrig(P.id,false);const back=ED.fromShop;placeEnd();if(back)editSet(false)}
 function placeCancel(silent){const P=ED.P;if(!P)return;if(P.mode==='move')hideOrig(P.id,false);const back=ED.fromShop&&!silent;placeEnd();if(back)editSet(false)}
 function placeEnd(){ED.P=null;W('setGhost',null);W('zeigImWeg',null);$('placebar').hidden=true;body().classList.remove('placing');ebHint();for(const m of MKL)m.key='';markerData()}
 function pbRender(){const P=ED.P;if(!P)return;const bd=P.im&&G('imBedarf',P.im),k=[P.mode,P.name,P.price,P.valid,P.why,bd&&JSON.stringify(bd),hud().coins>=P.price].join('|');if(k===ED.pbKey)return;ED.pbKey=k;freiKnopf(bd);ED.delAsk=0;$('pb-why').classList.remove('ask');
  const del=document.querySelector('#placebar .pb-del');if(del)del.hidden=!(P.mode==='move'&&G('canRemove',P.id));
  $('pb-info').innerHTML=ic(shopSym(P.key,P.type,P.crop))+`<b>${esc(P.name)}</b>`+(P.mode==='buy'?`<span class="pchip">${ic('i-taler')}${fmtN(P.price)}</span>`+(P.time?`<span class="pchip">${ic('i-uhr')}${fmtT(P.time)}</span>`:''):'');
  const w=$('pb-why');w.hidden=P.valid;w.textContent=P.valid?'':P.why;
  const ok=document.querySelector('#placebar .pb-ok');ok.classList.toggle('off',!P.valid);ok.setAttribute('aria-label',P.mode==='buy'?'Kaufen und hier aufstellen':'Hier abstellen');
  ED.pbX=ED.pbY=-1}
 // Liegt nur Gerümpel im Weg, räumt ein Knopf alles der Reihe nach weg. Danach steht die Vorschau wieder an derselben Stelle
 function freiKnopf(b){const e=$('pb-frei');e.hidden=!b;if(!b)return;e.classList.toggle('off',!b.ok);
  e.innerHTML=(b.hand?`<i>${ic('i-hand')}${b.hand}</i>`:'')+Object.keys(b.z).map(z=>`<i${b.fehlt[z]?' class="zu"':''}>${ic('i-'+z)}${b.fehlt[z]?zgN(z)+'/':''}${b.z[z]}</i>`).join('')+`<span>${b.lv?'Ab Level '+b.lv:'Freiräumen'}</span>`}
 function freiRaeumen(){const P=ED.P;if(!P||!P.im)return;const b=G('imBedarf',P.im);if(b.lv){toast('Das geht erst ab Level '+b.lv+'. Such dir eine andere Stelle.');return}
  const f=Object.keys(b.fehlt);if(f.length){toast('Dir fehl'+(b.fehlt[f[0]]>1||f.length>1?'en':'t')+' noch: '+f.map(z=>b.fehlt[z]+' '+(b.fehlt[z]>1?DATA.zeug[z].many:DATA.zeug[z].name)).join(', ')+'. Werkzeug gibt es im Laden.','i-'+f[0]);return}
  const a=CHARS.ort();ED.frei={L:P.im.slice().sort((p,q)=>{const d=i=>{const h=WORLD.hindernis(i);return Math.hypot(h.x-a[0],h.z-a[1])};return d(p)-d(q)}),mode:P.mode,key:P.key,id:P.id,x:P.x,z:P.z,rot:P.rot,name:P.name};placeCancel();freiTakt()}
 // Legt immer nur so viel in die Warteschlange, wie Platz ist (höchstens 5)
 function freiTakt(){const F=ED.frei;if(!F)return;clearTimeout(ED.freiT);ED.freiT=setTimeout(freiTakt,350);
  if(F.L.length){if(RW.L.length+(RW.id?1:0)+(GAME.queue||[]).length<5){const id=F.L.shift(),h=WORLD.hindernis(id);if(h&&(!h.zeug||zgN(h.zeug)>0)){rmWeg(id);(F.war=F.war||[]).push(id)}}return}
  if(RW.id||RW.L.length)return;if((F.war||[]).some(id=>WORLD.hindernis(id))){ED.frei=null;clearTimeout(ED.freiT);return}   // abgebrochen
  if(WN||CD||DL||DQ.length||FS||POP.on||POP.q.length||ED.on||(GAME.queue||[]).length||(WORLD.area||'hof')!=='hof')return;ED.frei=null;clearTimeout(ED.freiT);
  if(F.mode==='buy'){const it=shopItem(F.key);if(!it||!shopState(it,hud()).can)return;startBuy(it)}else startMove(F.id);const P=ED.P;if(!P)return;P.rot=F.rot;const f=fpOf(P,P.rot);P.w=f.w;P.d=f.d;P.x=F.x;P.z=F.z;placeCheck();placeShow();toast('Der Platz ist frei!','i-haken')}
 // Leiste über der Vorschau; passt sie dort nicht hin (HUD), darunter; passt auch das nicht (Querformat), seitlich daneben
 function pbPos(){const P=ED.P,el=$('placebar');if(!P||!BV.v)return;const inn=el.firstElementChild,H=inn.offsetHeight||100,Wd=(inn.offsetWidth||200)/2,hb=$('hudL').getBoundingClientRect().bottom+6;
  // Handy quer: Leiste fest am unteren Rand, damit das Gebäude beim Drehen und Schieben frei zu sehen ist
  if(innerHeight<=500){const x=Math.round(innerWidth/2),y=innerHeight-8;if(ED.pbM!=='side'){ED.pbM='side';inn.classList.remove('up');inn.classList.add('side')}if(x!==ED.pbX||y!==ED.pbY){ED.pbX=x;ED.pbY=y;el.style.transform='translate3d('+x+'px,'+y+'px,0)'}return}
  const eb=$('editbar'),lim=innerHeight-(eb&&!eb.hidden?eb.offsetHeight+18:20);
  let q=WORLD.project(BV.v.set(P.x,.2,P.z-P.d/2),PO);const ny=q.y;q=WORLD.project(BV.v.set(P.x,.2,P.z+P.d/2),PO);const sy=q.y;
  q=WORLD.project(BV.v.set(P.x,0,P.z),PO);const cx=q.x,cy=q.y;let x=cx,y,mode='';
  if(ny-14-H>=hb)y=ny-14;else if(sy+14+H<=lim){y=sy+14+H;mode='up'}
  else{q=WORLD.project(BV.v.set(P.x+P.w/2,0,P.z),PO);const ex=q.x;q=WORLD.project(BV.v.set(P.x-P.w/2,0,P.z),PO);const wx=q.x;mode='side';
   x=ex+14+2*Wd<=innerWidth-6?ex+14+Wd:wx-14-2*Wd>=6?wx-14-Wd:cx;y=cy+H/2}
  y=Math.round(Math.min(Math.max(y,hb+H),lim));const xx=Math.round(clamp(x,Wd+6,innerWidth-Wd-6));
  if(mode!==ED.pbM){ED.pbM=mode;inn.classList.toggle('up',mode==='up');inn.classList.toggle('side',mode==='side')}
  if(xx!==ED.pbX||y!==ED.pbY){ED.pbX=xx;ED.pbY=y;el.style.transform='translate3d('+xx+'px,'+y+'px,0)'}}
 function pbClick(e){const b=e.target.closest('[data-pb]');if(!b)return;e.stopPropagation();const k=b.dataset.pb;if(k==='ok')placeOk();else if(k==='frei')freiRaeumen();else if(k==='r')placeRotate();else if(k==='del')placeRemove();else placeCancel()}
 // Abbauen (nur beim Verschieben, wenn GAME.remove da ist): zweimal tippen
 function placeRemove(){const P=ED.P;if(!P||P.mode!=='move'||!has(GAME,'remove'))return;
  if(!ED.delAsk||now()-ED.delAsk>3000){ED.delAsk=now();const w=$('pb-why');w.hidden=false;w.textContent='Nochmal tippen: '+P.name+' abbauen (halber Preis zurück)';w.classList.add('ask');return}
  ED.delAsk=0;const n=U.toastN,id=P.id,r=act(()=>G('remove',id));if(r.ok===false)return;if(U.toastN===n)toast((r.msg||P.name+' abgebaut')+(r.coins?' (+'+r.coins+' Taler)':''),'i-taler');
  hideOrig(id,false);const back=ED.fromShop;placeEnd();if(back)editSet(false)}

 /* ---------- GESPRÄCH & SZENEN ----------
    Jede Äußerung einer Figur läuft hier durch: 'dialog' {name, portrait, lines:[text]} (ein Sprecher) und 'scene' {id, chapter?, lines:[{who,name,text,mood}]}
    (mehrere Sprecher, Erzähler ohne Porträt, Kapitel-Titel vorweg). Großes Porträt, Namensschild, Sprechblase, Tippen = weiter. Szenen → GAME.sceneDone(id). */
 const DQ=[];let DL=null;
 const WHO={du:'Du',erzaehler:'',heinz:'Heinz',aenne:'Martina',jupp:'Willi',marlies:'Sabine',alfons:'Werner',zimmerer:'Kalle',geselle:'Benno',fischer:'Fiete'};
 const ichName=()=>{const i=GAME.ich&&GAME.ich();return i&&i.n||'Du'};   // wie im Film: Im Gespräch steht der Name der eigenen Figur
 function whoName(w){const n=NPCN(w);return(n&&n.name)||(typeof STORY!=='undefined'&&STORY.npcs&&STORY.npcs[w]&&STORY.npcs[w].name)||WHO[w]||(w?w[0].toUpperCase()+w.slice(1):'')}
 function chapterOf(c){if(c==null)return null;const L=(typeof STORY!=='undefined'&&STORY.chapters)||[];if(typeof c==='object'){let n=c.index||c.n;if(!n){const i=L.findIndex(x=>x.id===c.id);if(i>=0)n=i+1}return Object.assign({},c,{n})}const i=L.findIndex(x=>x.id===c||x.n===c);return i>=0?Object.assign({n:i+1},L[i]):{id:c,title:String(c)}}
 // Einträge vereinheitlichen: {who, name, text} | {gift} | {chapter}
 function normLines(d){const out=[],ch=d.chapter!=null&&d.showChapter!==false?chapterOf(d.chapter):null;if(ch&&d.scene)out.push({chapter:ch});
  const w0=d.who||d.portrait||(d.name&&String(d.name).toLowerCase())||'heinz';
  for(const L of(d.lines||[d.text]))if(L!=null){if(typeof L==='object'){if(L.gift){out.push(L);continue}const w=L.who||w0;out.push({who:w,name:w==='du'?ichName():L.name||(w===w0&&d.name)||whoName(w),text:String(L.text||''),mood:L.mood,tu:L.tu})}
   else if(String(L))out.push({who:w0,name:d.name||whoName(w0),text:String(L)})}
  return out}
 function onDialog(d){if(!d||!(d.lines||d.text))return;U.dlgN=(U.dlgN||0)+1;DQ.push(d);if(!DL&&!POP.on){if(ruhig(d))nextDialog();else dlgWarten()}}
 // Geschichten platzen nicht mehr in offene Fenster, ins Bauen oder mitten ins Tippen (Probe). Erst feiert das Level, dann wird geredet
 // ruhe = etwas meldet sich von selbst (Hubert kommt, Tiere haben Hunger): nie über einem offenen Fenster
 const ruhig=d=>d&&d.ruhe?!(WN||CD||FS||RM.el||ED.on||ED.frei||POP.on):!d||!d.scene||!GAME.wild||GAME.admin||G('tut')||!(WN||CD||FS||RM.el||ED.on||ED.frei||POP.on||POP.q.length||XF.offen>0||performance.now()-(U.tippT||0)<1400||performance.now()-(U.dlgEnde||-1e9)<9000);
 function dlgWarten(){clearTimeout(U.dlgT);U.dlgT=setTimeout(()=>{if(DL||POP.on||!DQ.length){if(DQ.length)dlgWarten();return}if(ruhig(DQ[0]))nextDialog();else dlgWarten()},350)}
 function onScene(sc){if(!sc||!sc.lines||!sc.lines.length)return;onDialog(Object.assign({},sc,{scene:sc.id||true}))}
 /* Neues Gesprächsbild (Probe und Testhof, seit 23.12.2026): Die Kamera geht nah heran, beide Figuren stehen sich gegenüber, der Text steht als Sprechblase über dem Kopf.
    Erzähltext läuft unten als schmaler Streifen. Wer keine Figur im Spiel hat, bekommt das alte Feld. */
 const GE={v:null,raf:0,t0:0,da:false,x:0,y:0};
 const geOk=L=>!!(GAME.neu&&CHARS.gespraech&&L.every(l=>l.gift||l.chapter||l.who==='erzaehler'||l.who==='du'||l.who==='zimmerer'||l.who==='geselle'||/_tel$/.test(l.who)||CHARS.spricht(l.who)));
 function geAn(L){if(WN)closeWin();rmZu();const ids=[...new Set(L.map(l=>l.who).filter(w=>w&&CHARS.spricht(w)))];if(!DL.ge){geWeit();return}clearTimeout(GE.nz);GE.nz=0;GE.fr=null;GE.mh=null;GE.hub=0;GE.id=DL.d.id;/* Umsehen: Beim Hingehen war das Ding schon groß im Bild, der Satz kommt sofort beim Ankommen (Bastian, 29.12.2026: „steht er da 3 sekunden vor und macht nichts“) */GE.hin=/^tut:guck:/.test(DL.d.id||'');GE.ids=ids;GE.los=false;GE.t0=performance.now();GE.da=false;GE.abend=DL.d.id==='tut:abend';GE.bl=0;GE.ot=0;GE.ort=GAME.wild&&DL.d.ort?GAME.objects().find(o=>o.id===DL.d.ort)||GAME.objects().find(o=>o.type===DL.d.ort&&o.state==='ok')||null:null;if(GE.abend){const p=CHARS.feuerPlatz();if(p)CHARS.avatarGo('hof',p[0],p[1])}if(DL.d.id==='tut:schlafen')CHARS.begleite('heinz',null);if(DL.d.id==='tut:brunnen'){const p=CHARS.feuerDa();if(p){CHARS.staub(p[0],p[1],1,22,'saege',.3);CHARS.feuerstelle(null)}}if(DL.d.hin&&GAME.tut())geHin(OBJ(DL.d.hin));else if(/^tut:(wald|steine)$/.test(DL.d.id))geWeg();else if(GAME.tut()&&!GE.abend&&!DL.d.ort&&!GE.nz&&DL.d.id!=='tut:heinz')geRaus();$('dlg').classList.add('wart');cancelAnimationFrame(GE.raf);GE.raf=requestAnimationFrame(geLauf)}
 // Worüber geredet wird, das soll man sehen: Die Figur geht erst hin (Scheune), dann beginnt das Gespräch
 function geHin(o){const a=CHARS.ort();if(!o||!a||WORLD.area!=='hof')return;
  // Am Brunnen steht man auf dem Weg vor dem Kotten, der Brunnen gleich daneben im Bild (Bastian, 27.12.2026: „Wieso stehen wir mitten auf der Wiese und nicht auf dem weg vor dem Brunnen“)
  if(o.id==='brunnen'){for(const[x,z]of[[5.1,-.9],[5.6,-.4],[5.1,-1.7],[6.2,-1.2]]){const X=o.x+x,Z=o.z+z;if(Math.hypot(a[0]-X,a[1]-Z)<.9)return;if(WORLD.wegBei('hof',X,Z)&&!WORLD.isBlocked('hof',X,Z)){CHARS.avatarGo('hof',X,Z);return}}}
  if(Math.hypot(a[0]-o.x,a[1]-o.z)<(o.d||3)/2+(o.id==='brunnen'?3:5.5))return;for(const[x,z]of[[1,3.2],[0,3.6],[-1.5,3.4],[2,4],[0,4.6]]){const X=o.x+x,Z=o.z+(o.d||3)/2+z;if(!WORLD.isBlocked('hof',X,Z)){CHARS.avatarGo('hof',X,Z);return}}}
 // Steht die Figur hinter einer Baumkrone oder einem Haus, geht sie erst ein paar Schritte ins Freie: Beim Reden will man die Gesichter sehen
 const hinterWas=(x,z,V)=>V.some(q=>Math.abs(q.x-x)<(q.w||2)/2+1.4&&q.z+(q.d||2)/2>z&&q.z-(q.d||2)/2-z<4.8);
 function geRaus(){const a=CHARS.ort();if(!a||WORLD.area!=='hof')return;const V=GAME.objects().filter(o=>o.area==='hof'&&(o.h||0)>2).concat(WORLD.hindernisse().map(id=>WORLD.hindernis(id)).filter(h=>h&&(h.h||0)>2.2));if(!hinterWas(a[0],a[1],V))return;
  for(let r=1.5;r<9;r+=.75)for(let i=0;i<12;i++){const w=i*Math.PI/6+.3,x=a[0]+Math.sin(w)*r,z=a[1]+Math.cos(w)*r;if(!WORLD.isBlocked('hof',x,z)&&!WORLD.isBlocked('hof',x+1.9,z)&&!hinterWas(x,z,V)&&!hinterWas(x+1.9,z,V)){CHARS.avatarGo('hof',x,z);return}}}
 // Geredet wird auf dem Weg, nicht zwischen Büschen und Pflug im hohen Gras (Bastian, 27.12.2026: „Wieso stehen wir mitten auf der Wiese“; Jarvis fand noch zwei Stellen)
 function geWeg(){const a=CHARS.ort();if(!a||WORLD.area!=='hof')return;const V=GAME.objects().filter(o=>o.area==='hof'&&(o.h||0)>2).concat(WORLD.hindernisse().map(id=>WORLD.hindernis(id)).filter(h=>h&&(h.h||0)>2.2)),gut=(x,z)=>WORLD.wegBei('hof',x,z)&&!WORLD.isBlocked('hof',x,z)&&!hinterWas(x,z,V)&&[-1.9,1.9].some(q=>WORLD.wegBei('hof',x+q,z)&&!WORLD.isBlocked('hof',x+q,z));if(gut(a[0],a[1]))return;
  for(let r=1;r<11;r+=.7)for(let i=0;i<16;i++){const w=i*Math.PI/8,x=a[0]+Math.sin(w)*r,z=a[1]+Math.cos(w)*r;if(gut(x,z)){CHARS.avatarGo('hof',x,z);return}}geRaus()}
 function blende(an){let e=$('blende');if(!e){e=document.createElement('div');e.id='blende';body().appendChild(e);void e.offsetWidth}e.classList.toggle('an',an)}
 function geAus(){cancelAnimationFrame(GE.raf);GE.raf=0;const mehr=/^tut:(ende|bleiben)$/.test(GE.id||'');if(mehr)CHARS.bleib('heinz');CHARS.gespraech(null);   // am Brunnen redet Heinz gleich weiter: Er bleibt stehen, die Kamera auch
  CHARS.ansehen(null);GE.fr=null;clearTimeout(GE.nz);GE.nz=0;if(G('tut'))GE.nz=setTimeout(geWeit,mehr?1800:900);else WORLD.nah(null);$('dlg').classList.remove('ge','wart')}
 // Folgt in der Einführung gleich das nächste Gespräch, bleibt die Kamera nah dran (Bastian, 26.12.2026: „kurz raus und dann wieder rein das sieht komisch aus“)
 function geWeit(){if(!GE.nz)return;clearTimeout(GE.nz);GE.nz=0;WORLD.nah(null)}
 /* Unter die längste Blase passt noch der ganze Kopf: Vor dem Gespräch wird jeder Satz einmal unsichtbar gesetzt, danach rückt die Kamera so weit nach hinten, dass das Gesicht des Sprechers frei bleibt (Jarvis, 29.12.2026) */
 function blHoch(){const b=$('dl-box'),M={};if(!b||!DL)return M;const c=b.cloneNode(true);c.removeAttribute('id');c.querySelectorAll('[id]').forEach(e=>e.removeAttribute('id'));c.style.cssText='visibility:hidden;transform:none;animation:none';const t=c.querySelector('.dl-txt');b.parentNode.appendChild(c);
  for(const L of DL.lines)if(L.who&&L.who!=='erzaehler'&&L.text){t.textContent=L.text;M[L.who]=Math.max(M[L.who]||0,c.offsetHeight)}c.remove();return M}
 function blPlatz(tx,tz,d,el,zv){if(!GE.mh)GE.mh=blHoch();const v=GE.v2||(GE.v2=new THREE.Vector3()),c=WORLD.camera,r=c.getWorldDirection(GE.v3||(GE.v3=new THREE.Vector3())),y=Math.atan2(-r.x,-r.z),s=Math.sin(el*Math.PI/180),k=Math.cos(el*Math.PI/180),f=innerHeight/2/Math.tan(c.fov*Math.PI/360),gut=(w,h,u)=>{const X=v.x-tx,Z=v.z-tz+u,q=X*Math.sin(y)+Z*Math.cos(y);return innerHeight/2-f*(v.y*k-q*s)/(d-v.y*s-q*k)>=h+46+(/^(zimmerer|geselle)$/.test(w)?innerHeight*.045:0)};  // Kalle und Benno tragen einen hohen Hut
  let u=GE.hub||0;for(const w in GE.mh){if(!CHARS.kopfOrt(w,v)||Math.hypot(v.x-tx,v.z-tz)>9)continue;while(u<2.9&&!gut(w,GE.mh[w],u))u+=.1}return GE.hub=Math.min(u,Math.max(0,tz-zv+5.7))}
 function geLauf(){if(!DL||!DL.ge)return;GE.raf=requestAnimationFrame(geLauf);const L=DL.lines[DL.i]||{},v=GE.v||(GE.v=new THREE.Vector3()),A=CHARS.kopfOrt('du',v);let n=1,x=v.x,z=v.z;if(!A)return;const ax=x,az=z;
  // erst die laufende Arbeit zu Ende machen lassen, dann kommt der Nachbar dazu
  if(!GE.los){if((RW.id||GAME.queue.length||CHARS.beschaeftigt())&&performance.now()-GE.t0<25000){if(CHARS.guckt())WORLD.nah({x:ax,z:az-(innerHeight<560?1.4:.6),d:16,el:35});return}
   // Abends blendet das Bild kurz ab: Danach brennt das Feuer und alle stehen drumherum
   if(GE.abend){if(!GE.bl){GE.bl=performance.now();blende(true);return}if(performance.now()-GE.bl<520)return;setTimeout(()=>blende(false),750)}
   GE.los=performance.now();GE.t0=performance.now();if(GE.abend)CHARS.lagerfeuer(true);CHARS.fern('heinz',DL.d.id==='tut:heinz');CHARS.gespraech(GE.ids,DL.lines.some(l=>l.who==='zimmerer')&&!DL.d.spaet,GE.abend||!!DL.d.gleich)}
  if(!G('tut')&&DL.lines.some(l=>l.who==='geselle')){const X=[ax],Z=[az];for(const id of['zimmerer','geselle'])if(CHARS.kopfOrt(id,v)&&Math.hypot(v.x-ax,v.z-az)<10){X.push(v.x);Z.push(v.z)}const x0=Math.min(...X),x1=Math.max(...X),z0=Math.min(...Z),z1=Math.max(...Z);x=(x0+x1)/2;z=(z0+z1)/2;n=1+Math.max(3,Math.hypot(x1-x0,z1-z0))/14}   // Kalle und Benno erzählen: beide im Bild
  else if(!G('tut')&&(GE.da||performance.now()-GE.t0>6000)/* solange er noch kommt, bleibt die Kamera bei dir: Sie fuhr ihm sonst bis zum Waldeingang entgegen (Bastian, 31.12.2026) */&&L.who&&L.who!=='du'&&CHARS.spricht(L.who)&&CHARS.kopfOrt(L.who,v)&&Math.hypot(v.x-ax,v.z-az)>=5){const e=Math.hypot(v.x-ax,v.z-az);if(e<12){x=(v.x+ax)/2;z=(v.z+az)/2;n=1+e/14}else{x=v.x;z=v.z}}   // Wer spricht, ist im Bild, auch wenn er etwas weiter weg steht (Jarvis, 29.12.2026)
  else if(L.who==='zimmerer'&&CHARS.kopfOrt('zimmerer',v)){const e=Math.hypot(v.x-ax,v.z-az);if(e<10){x=(v.x+ax)/2;z=(v.z+az)/2;n=1+e/14}else{x=v.x;z=v.z}}else{for(const id of new Set(DL.lines.map(l=>l.who)))if(id&&CHARS.spricht(id)&&CHARS.kopfOrt(id,v)&&Math.hypot(v.x-ax,v.z-az)<5){x+=v.x;z+=v.z;n++}x/=n;z/=n}
  // In der Einführung sucht sich die Kamera ein Bild, in dem alle Platz haben, und bleibt dabei, egal wer gerade spricht
  if(G('tut')&&GE.ids.length+DL.lines.some(l=>l.who==='zimmerer')>0&&!GE.abend){const P=[[ax,az]];for(const id of new Set(DL.lines.map(l=>l.who)))if(id&&(CHARS.spricht(id)||id==='zimmerer')&&CHARS.kopfOrt(id,v)&&Math.hypot(v.x-ax,v.z-az)<(GE.da&&id==='zimmerer'?10:5))P.push([v.x,v.z]);const X=P.map(p=>p[0]),Z=P.map(p=>p[1]),x0=Math.min(...X),x1=Math.max(...X),z0=Math.min(...Z),z1=Math.max(...Z),e=Math.hypot(x1-x0,z1-z0);let f=GE.fr;if(!f||!GE.da||P.length>f.n||Math.hypot((x0+x1)/2-f.x,(z0+z1)/2-f.z)>1.2)f=GE.fr={x:(x0+x1)/2,z:(z0+z1)/2,z1,n:P.length,e};x=f.x;z=f.z;n=f.e>5?1+f.e/14:Math.min(f.n,3)}
  {const g=CHARS.guckt();if(g){x=(ax+g.x)/2;z=(az+g.z)/2+.4;n=1+Math.min(4,Math.hypot(ax-g.x,az-g.z))/11}}   // Umsehen: Figur und Ding zusammen im Bild
  if(DL.nahTuer){const T=WORLD.tuerOrt();if(T){const u=innerHeight<560;WORLD.nah({x:(ax+T.x)/2+.1,z:T.z-(u?1.5:1)+Math.max(0,az-T.z-1.6)*.5,d:(u?9.4:10)+Math.min(4,Math.hypot(ax-T.x,az-T.z-1)*.6),el:22,yaw:-38})}}
  else if(GE.ort){if(!GE.ot)GE.ot=performance.now();const eim=DL.d.id==='tut:ende';const o=GE.ort,nr=DL.i===0&&DL.lines[0].who==='erzaehler';if(o.area!==WORLD.area)GE.ort=null;else if(nr||DL.i===0&&!GE.hin&&performance.now()-GE.ot<2100){WORLD.nah({x:o.x,z:o.z+1,d:G('tut')?13+Math.max(o.w||3,o.d||3)*.8:22+Math.max(o.w||3,o.d||3),el:36});if(nr&&performance.now()-GE.ot>900&&!GE.da&&(!eim||performance.now()-GE.ot>2600||CHARS.allesDa()&&performance.now()-GE.ot>1400)){/* Brunnen: erst sind alle da und der Staub ist weg, dann sinkt der Eimer, und genau dazu kommt der Satz (Jarvis, 28.12.2026) */if(eim)WORLD.brunnenTipp();GE.da=true;$('dlg').classList.remove('wart');showLine();const bx=$('dl-box');if(bx){bx.style.transform='';bx.classList.add('ohne')}}return}else GE.ort=null}
  if(!DL.nahTuer){const tz=Math.max(z-(innerHeight<560?3.1:1)+(GE.abend?1.3:0),GE.fr&&!GE.abend?GE.fr.z1-3.5:-1e9)/* wer vorn steht, ist ganz im Bild */,d=GE.abend?(innerWidth<innerHeight?25:18):n>2?16:n>1&&n<2?14+(n-1)*11:14;WORLD.nah({x,z:tz-blPlatz(x,tz,d,33,GE.fr?GE.fr.z1:az),d,el:33})}
  if(!GE.da){const s=performance.now()-GE.t0,naht=L.who&&L.who!=='du'&&CHARS.spricht(L.who)&&CHARS.kopfOrt(L.who,v)&&Math.hypot(v.x-ax,v.z-az)>3||!G('tut')&&!CHARS.allesDa()&&DL.lines.some(l=>/^(zimmerer|geselle)$/.test(l.who));   // Wer zuerst spricht, soll auch im Bild stehen
   if(s>(DL.d.gleich?700:GE.hin?60:G('tut')?200:500)&&(CHARS.allesDa()||G('tut')&&!GE.abend&&CHARS.nahDa(L.who)||s>(G('tut')?12000:naht?9000:3500))){GE.da=true;$('dlg').classList.remove('wart');showLine()}else return}
  if(!GE.ids.length)CHARS.zurKamera(DL.i===0&&!!DL.d.ort&&performance.now()-GE.los<1400);
  const b=$('dl-box'),w=L.who&&L.who!=='erzaehler'?L.who:null,p=w&&CHARS.kopfOrt(w,v)&&WORLD.project(v,PO);if(!b)return;
  if(!p){b.style.transform='';b.style.setProperty('--sp','50%');b.classList.add('ohne');return}b.classList.remove('ohne');
  const bw=b.offsetWidth,bh=b.offsetHeight,Y=clamp(p.y-bh-30,16,innerHeight-bh-20);let X=clamp(p.x-bw/2,10,innerWidth-bw-10);const px=p.x;
  // Die Blase rückt zur Seite, wenn sie sonst jemandem das Gesicht verdeckt
  {const hw=innerHeight*.1;for(const id of new Set(['du',...DL.lines.map(l=>l.who)])){if(!id||id===w||id==='erzaehler'||!CHARS.kopfOrt(id,v))continue;const q=WORLD.project(v,PO);if(!q||q.hinten||q.y+hw*1.7<Y||q.y+hw*.3>Y+bh||q.x+hw<X||q.x-hw>X+bw)continue;const l=q.x-hw-bw-4,r=q.x+hw+4;if(q.x>px&&l>=10&&px-l<=bw-26)X=l;else if(q.x<=px&&r+bw<=innerWidth-10&&px-r>=26)X=r}
   if(GE.bi===DL.i&&GE.bw===bw&&GE.bx!=null&&Math.abs(X-GE.bx)<innerWidth*.6)X=GE.bx+(X-GE.bx)*.2;GE.bi=DL.i;GE.bw=bw;GE.bx=X}
  b.style.transform=`translate3d(${X.toFixed(1)}px,${Y.toFixed(1)}px,0)`;b.style.setProperty('--sp',clamp(px-X,26,bw-26).toFixed(1)+'px')}
 function nextDialog(){clearInterval(U.typeT);if(DL){U.dlgEnde=performance.now();if(DQ.length&&!ruhig(DQ[0])){const el=$('dlg');if(DL.ge)geAus();DL=null;el.hidden=true;body().classList.remove('dlg-open');setTimeout(tryPop,120);dlgWarten();return}}const d=DQ.shift(),el=$('dlg');if(!d){if(DL&&DL.ge)geAus();DL=null;el.hidden=true;body().classList.remove('dlg-open');setTimeout(tryPop,120);return}
  closeCard();if(ED.P)placeCancel(true);const lines=normLines(d);if(!lines.length){nextDialog();return}
  if(DL&&DL.ge)geAus();DL={d,lines,i:0,typing:false,pid:null,ge:geOk(lines)};body().classList.add('dlg-open');el.classList.toggle('ge',DL.ge);
  el.innerHTML=`<svg class="dl-pt" id="dl-pt" viewBox="0 0 200 230" aria-hidden="true"><use href="#pf-heinz" width="200" height="230"/></svg><img class="dl-pt dl-img" id="dl-img" alt="" hidden>`+
   `<div class="dl-box paper" id="dl-box" role="dialog" aria-live="polite"><span class="dl-name" id="dl-name"></span><span class="dl-hearts pchip" id="dl-hearts" hidden></span>`+
   `<p class="dl-txt" id="dl-txt"></p><span class="dl-hint">Tippen zum Weiterlesen</span><svg class="ic dl-more" id="dl-more" aria-hidden="true"><use href="#i-runter"/></svg></div>`;
  el.hidden=false;if(DL.ge)geAn(lines);else showLine()}
 function speaker(L){if(DL.ge){CHARS.sagt(L.who)}const el=$('dlg'),nar=L.who==='erzaehler'||L.chapter,pid=nar?null:pfId(L.who);el.classList.toggle('nar',!!nar);
  if(pid&&pid!==DL.pid){const pt=$('dl-pt'),im=$('dl-img');let url=null;if(typeof CHARS!=='undefined'&&pid!=='gast'){const u=call(CHARS,'portrait',pid,256);if(typeof u==='string'&&u.startsWith('data:'))url=u}
   pt.firstElementChild.setAttribute('href','#pf-'+pid);pt.hidden=!!url;im.hidden=!url;if(url&&im.src!==url)im.src=url;const cur=url?im:pt;cur.classList.remove('swap');void cur.getBoundingClientRect();cur.classList.add('swap')}DL.pid=pid;
  const nm=$('dl-name');nm.hidden=!!nar||!L.name;nm.textContent=L.name||'';
  const n=pid&&NPCN(pid),hc=$('dl-hearts'),hs=n&&n.hearts!=null?n.hearts:(DL.d.hearts!=null&&L.who===(DL.d.who||DL.d.portrait)?DL.d.hearts:null);hc.hidden=hs==null||!hs&&!!G('tut');if(hs!=null)hc.innerHTML=ic('i-herz')+hs}
 function showLine(){const t=$('dl-txt'),L=DL.lines[DL.i];clearInterval(U.typeT);const more=$('dl-more');
  if(L.chapter){speaker(L);const c=L.chapter;DL.typing=false;t.innerHTML=`<span class="dl-chap"><small>Kapitel ${esc(c.n||'')}</small><b>${esc(c.title||'')}</b>${c.intro?`<em>${esc(c.intro)}</em>`:''}</span>`;more.classList.remove('hide');return}
  if(L.gift){const g=L.gift,rw=toList(g.rewards||g.items).map(([k,v])=>`<span class="chip">${itemIc(k)}+${fmtN(v)}</span>`).join('');DL.typing=false;
   if(g.from&&pfId(g.from)!==DL.pid)speaker({who:g.from,name:whoName(g.from)});
   t.innerHTML=`<span class="dl-gift"><span class="dl-gic">${ic('i-geschenk')}</span><span class="dl-gt"><b>${esc(g.title||'Ein Geschenk für dich!')}</b>${g.text?`<small>${esc(g.text)}</small>`:''}${rw?`<span class="rw">${rw}</span>`:''}</span></span>`;
   more.classList.remove('hide');const hc=$('dl-hearts'),n=NPCN(DL.pid);if(n&&n.hearts!=null){hc.hidden=!n.hearts&&!!G('tut');hc.innerHTML=ic('i-herz')+n.hearts}return}
  // Heinz hat Kalle und Benno gerade erst gerufen: Sie kommen angelaufen, dann reden sie
  if(DL.ge&&DL.d.spaet&&!DL.gerufen&&L.who==='zimmerer'){DL.gerufen=1;DL.typing=true;t.textContent='';$('dlg').classList.add('wart');GE.da=false;GE.t0=performance.now();CHARS.gespraech(GE.ids,true);return}
  /* Wer schnell weitertippt, ist manchmal schneller als der Nächste, der erst dazukommt: Geredet wird erst, wenn er da ist (Jarvis, 29.12.2026) */if(DL.ge&&G('tut')&&GE.da&&!GE.abend&&DL.gwi!==DL.i&&L.who&&!/^(du|erzaehler)$/.test(L.who)&&CHARS.kopfOrt(L.who,GE.v)&&!CHARS.nahDa(L.who)&&!CHARS.allesDa()){DL.gwi=DL.i;DL.typing=true;t.textContent='';$('dlg').classList.add('wart');GE.da=false;GE.t0=performance.now();return}
  if(L.tu==='tuer'&&TUN.haustuer){tuSzene(L,t,more);return}
  /* Während Heinz ruft, laufen die beiden schon los: Danach steht niemand herum und wartet */if(DL.ge&&DL.d.spaet&&!DL.ruf&&(DL.lines[DL.i+1]||{}).who==='zimmerer'){DL.ruf=1;CHARS.gespraech(GE.ids,true)}
  speaker(L);const s=L.text;let k=0;DL.typing=true;t.textContent='';more.classList.add('hide');
  U.typeT=setInterval(()=>{k+=2;if(DL&&DL.ge){t.innerHTML=esc(s.slice(0,k))+`<i class="nochn">${esc(s.slice(k))}</i>`}else t.textContent=s.slice(0,k);if(k>=s.length){clearInterval(U.typeT);DL.typing=false;more.classList.remove('hide')}},22)}
 // Eine Zeile, zu der die Figur etwas tut: erster Satz mittendrin, zweiter am Ende. Weitertippen geht erst, wenn alles passiert ist
 function tuSzene(L,t,more){const D=DL,s=L.text,c=s.indexOf('. ')+1,bis=n=>{clearInterval(U.typeT);let k=n===1?0:c;const e=n===1?c:s.length;$('dlg').classList.remove('wart');U.typeT=setInterval(()=>{k=Math.min(e,k+2);t.innerHTML=esc(s.slice(0,k))+`<i class="nochn">${esc(s.slice(k,e))}</i>`;if(k>=e)clearInterval(U.typeT)},22)};
  D.tu=1;D.nahTuer=1;D.typing=true;L.tu=null;t.textContent='';more.classList.add('hide');$('dlg').classList.add('wart');TUN.haustuer(n=>{if(DL!==D)return;if(n===1)speaker(L);bis(n)}).then(()=>{if(DL!==D)return;D.tu=0;setTimeout(()=>{if(DL!==D)return;D.typing=false;more.classList.remove('hide')},350)})}
 function dlgTap(){if(!DL||DL.tu)return;if(DL.ge&&!GE.da)return;if(DL.d.id==='tut:ende'&&!DL.i&&!DL.typing&&!CHARS.allesDa()&&performance.now()-GE.ot<5000)return;   // erst sind alle am Brunnen, sonst läuft Kalle durchs Bild
 if(DL.typing){clearInterval(U.typeT);$('dl-txt').textContent=DL.lines[DL.i].text;DL.typing=false;$('dl-more').classList.remove('hide');return}
  DL.i++;if(DL.i<DL.lines.length)showLine();else{const d=DL.d;if(U.abend&&d.scene===U.abend.id){const q=U.abend;U.abend=null;evening(q.e)}nextDialog();if(d.scene&&d.scene!==true)G('sceneDone',d.scene);storyTick(true);CORE.emit('dialog:end',{name:d.name,ende:d.ende||null,portrait:d.portrait,scene:d.scene||null})}}

 /* ---------- ANGELN ---------- */
 let FS=null;
 const FISHSVG=`<svg viewBox="0 0 200 200" aria-hidden="true"><defs><radialGradient id="fs-g" cx=".45" cy=".38" r=".75"><stop offset="0" stop-color="#63c6d2"/><stop offset="1" stop-color="#1c7690"/></radialGradient></defs>
  <rect width="200" height="200" fill="url(#fs-g)"/>
  <g class="wave" stroke="#c4f0f4" stroke-width="2.4" fill="none" opacity=".5" stroke-linecap="round"><path d="M-10 40q15-7 30 0t30 0 30 0 30 0 30 0 30 0 30 0 30 0"/><path d="M-30 150q15-7 30 0t30 0 30 0 30 0 30 0 30 0 30 0 30 0"/></g>
  <g class="wave2" stroke="#c4f0f4" stroke-width="2" fill="none" opacity=".35" stroke-linecap="round"><path d="M-20 85q15-6 30 0t30 0 30 0 30 0 30 0 30 0 30 0 30 0"/><path d="M-20 180q15-6 30 0t30 0 30 0 30 0 30 0 30 0 30 0 30 0"/></g>
  <path class="fsh" d="M30 150c10-8 26-8 36 0-10 8-26 8-36 0zM28 150l-10-7v14z" fill="#0b4a5c" opacity=".35" style="transition:transform 2.6s ease-in-out"/>
  <g stroke="#2f5a26" stroke-width="2"><ellipse cx="38" cy="58" rx="20" ry="14" fill="#6aa84f"/><ellipse cx="166" cy="140" rx="17" ry="12" fill="#7cb85c"/></g><path d="M38 58l20-6v11zM166 140l-17 5v-10z" fill="#2a8aa3"/>
  <ellipse class="rip rip1" cx="100" cy="112" rx="24" ry="8" fill="none" stroke="#e8fbff" stroke-width="2.4"/><ellipse class="rip" cx="100" cy="112" rx="34" ry="11" fill="none" stroke="#e8fbff" stroke-width="2" style="animation-delay:.3s"/>
  <g class="bob"><path d="M100 -80V92" stroke="#f3f0e6" stroke-width="1.4"/><ellipse cx="100" cy="112" rx="16" ry="5" fill="#0d5466" opacity=".35"/>
  <path d="M85 106a15 15 0 0 1 30 0z" fill="#d8402f" stroke="#4b2a1c" stroke-width="2.4"/><path d="M85 106a15 9 0 0 0 30 0z" fill="#fbf3e3" stroke="#4b2a1c" stroke-width="2.4" opacity=".8"/>
  <rect x="97.5" y="82" width="5" height="11" rx="2" fill="#ffd23f" stroke="#4b2a1c" stroke-width="2"/><path d="M90 100q4-5 9-5" stroke="#fff" stroke-width="2.4" opacity=".6" fill="none" stroke-linecap="round"/></g></svg>`;
 function fishStart(){if(FS)return;closeCard();closeWin();const el=$('fish');
  // Testhof und Probe: neues Angeln mit Köder, Einholen und Waage (fischerei.js)
  if(FISCHEREI.an()){body().classList.add('fish-open');FS={phase:'neu',tm:[]};FISCHEREI.spielAn(el,r=>{if(r===true){G('fishResult',true);return}el.hidden=true;el.innerHTML='';el.className='';FS=null;body().classList.remove('fish-open');if(r!=='fertig')G('fishResult',false);setTimeout(tryPop,150)});return}
  el.innerHTML=`<div class="fs-wrap"><div class="fs-msg" id="fs-msg">Auswerfen …</div><div class="fs-ring"><div class="fs-water">${FISHSVG}</div></div><div class="fs-hint">Tippe, wenn die Pose abtaucht!</div>`+
   `<button type="button" class="xbtn fs-x" id="fs-x" aria-label="Angeln abbrechen">${ic('i-kreuz')}</button></div>`;
  el.hidden=false;el.className='cast';body().classList.add('fish-open');FS={phase:'cast',tm:[]};const T=(f,ms)=>FS.tm.push(setTimeout(f,ms));
  const wait=1700+Math.random()*3000,sh=el.querySelector('.fsh');if(sh)sh.style.transform='translate(-60px,20px)';
  T(()=>{if(!FS)return;FS.phase='wait';el.className='';fsMsg('Abwarten …');if(sh){sh.style.transform='translate(40px,-34px)'}},600);
  for(let k=0,n=1+Math.floor(Math.random()*3);k<n;k++){const at=900+Math.random()*(wait-1100);T(()=>{if(FS&&FS.phase==='wait'){el.className='nib';T(()=>{if(FS&&FS.phase==='wait')el.className=''},380)}},at)}
  T(()=>{if(!FS||FS.phase!=='wait')return;FS.phase='bite';el.className='bite';fsMsg('Jetzt!',true)},wait);
  T(()=>{if(FS&&FS.phase==='bite')fishEnd(false,'Zu spät – der Fisch ist weg.')},wait+950)}
 function fsMsg(t,good){const m=$('fs-msg');if(m){m.textContent=t;m.classList.toggle('good',!!good)}}
 function fishTap(e){if(!FS||FS.phase==='neu')return;if(e.target.closest('#fs-x')){e.stopPropagation();fishEnd(false,'Angeln abgebrochen.');return}
  if(FS.phase==='wait')fishEnd(false,'Zu früh – nichts am Haken.');else if(FS.phase==='bite')fishEnd(true,'Petri Heil! Ein Fisch am Haken!')}
 function fishEnd(ok,text){if(!FS||FS.phase==='end')return;FS.tm.forEach(clearTimeout);FS.phase='end';fsMsg(text,ok);const el=$('fish');el.className=ok?'':'';
  const h=el.querySelector('.fs-hint');if(h)h.hidden=true;
  setTimeout(()=>{el.hidden=true;el.innerHTML='';FS=null;body().classList.remove('fish-open');G('fishResult',ok);setTimeout(tryPop,150)},ok?1100:1500)}

 /* ---------- LEVEL-UP & GESCHENK ---------- */
 const POP={q:[],on:false};
 // Level-up und Geschenk warten, bis ein Gespräch oder das Angeln vorbei ist (kurz verzögert, damit ein im selben Ablauf
 // gesendetes Gespräch zuerst kommt). Gespräche, die während eines solchen Fensters kommen, folgen danach.
 // Ein Geschenk, das zu einem laufenden Gespräch gehört (neues Herz), wird als letzte Seite in den Gesprächskasten gelegt
 // statt als eigenes Fenster danach – so bleibt nach dem Gespräch nichts im Weg.
 function popup(kind,d){POP.q.push([kind,d||{}]);clearTimeout(U.popT);if(DL)giftToDialog();U.popT=setTimeout(tryPop,90)}
 function giftToDialog(){for(let i=0;i<POP.q.length;i++){const[k,d]=POP.q[i];if(k!=='gift')continue;POP.q.splice(i--,1);DL.lines.push({gift:d})}
  if(!DL.typing){const m=$('dl-more');if(m)m.classList.remove('hide')}}
 function tryPop(){if(DL&&POP.q.length){giftToDialog();return}if(POP.on||DL||FS||!POP.q.length)return;nextPop()}
 function nextPop(){const n=POP.q.shift(),el=$('pop');POP.cur=n||null;if(!n){POP.on=false;el.hidden=true;el.innerHTML='';for(const q of(U.toastW||[]).splice(0))setTimeout(()=>toast(...q),250);if(DQ.length&&!DL){if(ruhig(DQ[0]))nextDialog();else dlgWarten()}return}POP.on=true;closeCard();const[kind,d]=n;
  const rw=toList(d.rewards||d.items).map(([k,v])=>`<span class="chip">${itemIc(k)}+${fmtN(v)}</span>`).join('');
  let h=`<div class="rays"></div><div class="confetti"></div><div class="pop-in pop-${kind}">`;
  if(kind==='wahlabend'){h+=eveningHtml();if(U.eve.win==='du')POP.after='rathaus'}
  else if(kind==='mayor'){h+=`<div class="pop-big">${ic('i-kette')}</div><div class="pop-t">${esc(d.title||'Bürgermeister von Lindenbrook!')}</div><div class="pop-s">${esc(d.text||'Im Rathaus kannst du jetzt ins Dorf investieren.')}</div><button type="button" class="btn-g" data-a="ok">Ins Rathaus</button>`;POP.after='rathaus'}
  else if(kind==='levelup'){const un=(d.unlocks||[]).map(String);
   h+=`<div class="pop-big">${ic('i-stern')}<b>${esc(d.lv)}</b></div><div class="pop-t">Level ${esc(d.lv)}!</div><div class="pop-s">Klasse, dein Hof wächst!</div>`+
    ((un.length||rw)?`<div class="pop-card paper">${un.length?`<h4>Neu freigeschaltet</h4><ul>${un.slice(0,6).map(u=>`<li>${ic('i-haken')}<span>${esc(u)}</span></li>`).join('')}</ul>`:''}${rw?`<h4>Belohnung</h4><div class="rw">${rw}</div>`:''}</div>`:'')+
    `<button type="button" class="btn-g" data-a="ok">Weiter</button>`}
  else{h+=`<div class="pop-big">${ic('i-geschenk')}</div><div class="pop-t">${esc(d.title||'Du hast ein Geschenk bekommen!')}</div>${d.text?`<div class="pop-s">${esc(d.text)}</div>`:''}`+
    (rw?`<div class="pop-card paper"><h4>Darin war</h4><div class="rw">${rw}</div></div>`:'')+`<button type="button" class="btn-g" data-a="ok">Danke schön!</button>`}
  el.innerHTML=h+'</div>';el.hidden=false;if(kind==='wahlabend'){eveningRun(el);if(U.eve.win==='du')setTimeout(()=>confetti(el.querySelector('.confetti')),2700)}else confetti(el.querySelector('.confetti'))}
 function confetti(box){if(!box)return;const C=['#f2b632','#d8402f','#5aa040','#3f6fa8','#fbf3e3','#e2546e'];let s='';
  for(let i=0;i<34;i++)s+=`<i style="left:${(Math.random()*100).toFixed(1)}%;background:${C[i%C.length]};animation-duration:${(2.2+Math.random()*2).toFixed(2)}s;animation-delay:${(Math.random()*.8).toFixed(2)}s;transform:rotate(${Math.random()*360|0}deg)"></i>`;box.innerHTML=s}

 /* ---------- MELDUNGEN ---------- */
 function toast(text,icn){if(!text)return;U.toastN++;const box=$('toasts');if(!box)return;if(POP.on){/* solange ein Fenster mit Belohnung offen ist, warten Meldungen, sonst liegen sie auf dem Knopf */const L=U.toastW||(U.toastW=[]);if(!L.some(q=>q[0]===text))L.push([text,icn]);return}{const l=box.lastElementChild;if(l&&!l.classList.contains('out')&&l.textContent===String(text)){l.classList.remove('noch');void l.offsetWidth;l.classList.add('noch');return}}toastPlace();while(box.children.length>=3)box.firstElementChild.remove();
  const el=document.createElement('div');el.className='toast';el.innerHTML=(icn?icon(icn):'')+`<span>${esc(text)}</span>`;box.appendChild(el);
  const life=clamp(1800+String(text).length*35,2400,5200);setTimeout(()=>{el.classList.add('out');setTimeout(()=>el.remove(),320)},life)}

 function toastPlace(){const box=$('toasts'),c=$('card'),eb=$('editbar');if(CD&&!c.hidden&&!WN&&innerWidth<700){box.style.top='auto';box.style.bottom=(c.offsetHeight+10)+'px'}
  else if(document.body.classList.contains('wegbau')){box.style.top='calc(var(--st) + 62px)';box.style.bottom='auto'}else if(ED.on&&!WN&&eb&&!eb.hidden){box.style.top='auto';box.style.bottom=(eb.offsetHeight+18)+'px'}else{box.style.top='';box.style.bottom=''}}

 /* ---------- WOLKEN-ÜBERBLENDUNG ---------- */
 function buildClouds(){const el=$('clouds');const C=[['l','-18%','-14%','6vmax'],['l','-30%','28%','-4vmax'],['l','-22%','66%','8vmax'],['r','40%','-6%','-6vmax'],['r','46%','40%','4vmax'],['r','36%','78%','-8vmax'],['l','10%','12%','10vmax'],['r','14%','56%','-10vmax']];
  el.innerHTML='<div class="veil"></div>'+C.map(([d,x,y,tx])=>`<div class="cl ${d}" style="left:${x};top:${y};--tx:${tx}"></div>`).join('')+'<div class="cl-t"></div>'}
 // Dieselben Wolken für den Besuch bei Heinz
 function wolken(bild,text){const el=$('clouds');closeCard();el.querySelector('.cl-t').innerHTML=icon(bild)+esc(text);el.classList.remove('go');void el.offsetWidth;el.classList.add('go');clearTimeout(U.clT);U.clT=setTimeout(()=>el.classList.remove('go'),1750)}
 function travel(d){const el=$('clouds'),to=d&&d.to;closeCard();closeWin();const A=LAYOUT.areas[to]||{};
  el.querySelector('.cl-t').innerHTML=icon(to==='wald'?'pilze':to==='dorf'?'i-rathaus':'haus')+esc(to==='wald'?'Ab ins Geisterholz':to==='hof'?'Zurück zum Hof':to==='dorf'?'Auf nach Lindenbrook':(A.name||''));
  el.classList.remove('go');void el.offsetWidth;el.classList.add('go');clearTimeout(U.clT);const weg=()=>{if(el.classList.contains('halt')||el.getAnimations&&el.getAnimations({subtree:true}).some(a=>a.playState!=='finished'))U.clT=setTimeout(weg,120);else el.classList.remove('go')};U.clT=setTimeout(weg,1700)}

 /* ---------- START & SCHLEIFE ---------- */
 function init(){injectPortraits();hideLoading();buildFloats();buildClouds();markTrack();
  dbgSet(!!store.get('hof2-dbg',false));U.tipsOn=has(GAME,'tipsOff')?!G('tipsOff'):store.get('hof2-tipps',true)!==false;
  {const s=W('stats'),q=store.get('hof2-quali',null);if((!s||s.pick===undefined)&&q&&q!=='auto')W('setQuality',q)}
  // HUD-Bedienung
  $('btn-menu').addEventListener('click',()=>openWin('menu'));if($('btn-gem'))$('btn-gem').addEventListener('click',()=>openWin('gems'));$('btn-cap').addEventListener('click',()=>WF.karre?toast('Heinz’ Karre: Hier liegt dein Holz, bis die Scheune wieder dicht ist.','i-karre'):openWin('lager'));
  leisteInit();admInit();ichStart();hdSetz();$('btn-edit').addEventListener('click',()=>editSet(!ED.on));$('placebar').addEventListener('click',pbClick);
  $('editbar').addEventListener('click',e=>{const b=e.target.closest('[data-eb]');if(!b)return;if(b.dataset.eb==='shop')openWin('shop');else if(b.dataset.eb==='wege')WEGE.beginn();else editSet(false)});
  $('flags').addEventListener('click',e=>{if(e.target.closest('.flag'))openWin('daily')});
  $('queue').addEventListener('click',e=>{const b=e.target.closest('.qi');if(!b)return;if(qlAn()){if($('qliste'))qlZu();else qlBau(true);return}const j=(GAME.queue||[]).find(x=>String(x.uid)===b.dataset.uid);
   if(j){const r=act(()=>G('cancel',j.uid));if(r.ok!==false)toast('Aus der Warteschlange genommen.')}});
  $('dock').addEventListener('click',e=>{const b=e.target.closest('[data-dock]');if(!b)return;const k=b.dataset.dock;openWin({nachbarn:'nachbarn',karte:'karte',auftraege:'orders',stand:'stall',lager:'lager',shop:'shop'}[k])});
  $('tip-x').addEventListener('click',tipClose);$('tip-open').addEventListener('click',tipSay);
  $('card').addEventListener('click',cardClick);
  for(const el of[$('card'),$('wins')])el.addEventListener('pointerdown',()=>{U.down=true});
  addEventListener('pointerup',flush);addEventListener('pointercancel',flush);
  const wins=$('wins');wins.addEventListener('click',e=>{if(e.target.closest('[data-up],[data-tst]')){winUp(e);return}winClick(e)});wins.addEventListener('input',winInput);
  $('dlg').addEventListener('click',dlgTap);$('fish').addEventListener('pointerdown',fishTap);
  $('pop').addEventListener('click',e=>{if(e.target.closest('[data-a="ok"]')||e.target===$('pop')&&POP.cur&&POP.cur[0]!=='wahlabend'){const a=POP.after;POP.after=null;nextPop();if(a&&!POP.on)openWin(a)}});
  $('story').addEventListener('click',()=>openWin('story'));$('btn-sleep').addEventListener('click',sleepGo);
  addEventListener('keydown',e=>{if(e.key!=='Escape')return;if(POP.on)nextPop();else if(DL)dlgTap();else if(WN)ACT.close();else if(CD)closeCard();else if(ED.P)placeCancel();else if(ED.on)editSet(false)});
  addEventListener('resize',()=>{clearTimeout(U.rsT);U.rsT=setTimeout(()=>{fitQueue();zoneRefresh();insetApply();if(WN&&WN.kind==='buch')renderWin(false);rahmenWin();if(CD){CD.key='';cardRefresh()}},150)});
  // Ereignisse
  const on=(e,f)=>CORE.on(e,f);
  on('pick',e=>{if(!pfeilTipp())onPick(e)});on('ground',e=>{if(pfeilTipp())return;rmZu();if(ED.on){const P=ED.P;if(P&&e&&typeof e.x==='number'&&(!e.area||e.area==='hof'))placeMoveTo(snapC(e.x,P.w),snapC(e.z,P.d));return}closeCard()});
  on('ghost:move',e=>{if(ED.P&&e)placeMoveTo(+e.x,+e.z)});
  on('objs',e=>{OB.map=null;U.ids=null;const rm=(e&&e.removed)||[];if(CD&&rm.includes(CD.id))closeCard();if(ED.P&&ED.P.id&&rm.includes(ED.P.id))placeEnd();markerData();refreshWin('shop','lager')});on('obj',d=>{if(CD&&d&&d.id===CD.id)cardRefresh()});
  on('queue',()=>{renderQueue();zoneRefresh();if(CD)cardRefresh()});on('job:start',d=>{const j=d&&d.job;if(j)U.job={uid:j.uid,t0:now()};renderQueue();const o=j&&j.anim==='bauen'&&G('tut')&&j.id!=='haus'&&j.id!=='beet'&&OBJ(j.id),a=o&&CHARS.ort();if(a&&o.area===WORLD.area)WORLD.uebersicht(a[0],a[1],o.x,o.z,3)});
  // Am Brunnen sieht man Kalle und Benno in der Einführung aus der Nähe arbeiten (Bastian, 28.12.2026)
  on('baulos',d=>{const o=d&&d.id==='brunnen'&&G('tut')&&!DL&&!WN&&OBJ('brunnen');if(o&&o.area===WORLD.area)WORLD.schauHin(o.x-.9,o.z-1.3,innerHeight<560?14:16,46)});
  on('job:done',()=>{U.job=null});
  on('inv',()=>{refreshWin('orders','lager','stall','gift');if(CD)cardRefresh()});on('coins',()=>{talerMehr();hudTick();refreshWin('orders','stall','lager','shop');if(ED.P){ED.pbKey='';pbRender()}});
  on('energy',()=>hudTick());on('xp',()=>hudTick());on('orders',()=>{refreshWin('orders');badges()});on('npcs',()=>refreshWin('nachbarn','orders'));
  on('daily',()=>{H.flags=null;renderFlags();refreshWin('daily')});on('stall:sold',()=>{badges();refreshWin('stall')});
  on('float',onFloat);on('stern',d=>{sternFeier(d);if(CD)cardRefresh()});on('visitor',d=>{if(d){toast(d.who+' ist zu Besuch und möchte etwas kaufen.','i-herz');setTimeout(()=>{if(!WN&&!HEINZB.da)openWin('visitor')},700)}else if(WN&&WN.kind==='visitor')closeWin();refreshWin('nachbarn')});on('gems',()=>{hudTick();refreshWin('gems');if(CD)cardRefresh()});on('welcome',d=>{U.dlEnde=performance.now();/* erst das Fenster, Heinz redet danach */if(d&&((d.rows||[]).length||d.energy>0||d.sold>0||d.jahr))setTimeout(function auf(n){if(DL&&(n|0)<60)return void setTimeout(()=>auf((n|0)+1),500);if(!WN)openWin('welcome',d);else toast(d.text)},900);else toast(d&&d.text)});on('toast',d=>toast(d&&(d.text||d),d&&d.icon));on('dialog',onDialog);on('fish:start',fishStart);
  on('xpflug',xpFlug);addEventListener('pointerup',e=>{U.tx=e.clientX;U.ty=e.clientY;U.tippT=performance.now()},{capture:true,passive:true});on('levelup',d=>{nachXp(()=>popup('levelup',d));refreshWin('shop')});on('gift',d=>{if(d&&d.from&&!DL){onDialog({who:d.from,name:whoName(d.from),lines:[{gift:d}]});return}popup('gift',d)});
  on('tut',onTut);on('story',tutBild);tutBild();on('scene',onScene);on('story',()=>storyTick(true));on('sleep',onSleep);on('bett',()=>{closeCard();closeWin();const h=OBJ('haus');if(h&&WORLD.area===h.area&&!DL){WORLD.focus(h.x,h.z+4.5);WORLD.nah({x:h.x+.3,z:h.z+(innerHeight<560?3.6:4.2),d:13.5,el:27});U.bett=1}});on('mayor',d=>{if(d&&d.is===false)return;setTimeout(()=>{if(!U.abend&&(!U.eve||U.eve.win!=='du'))popup('mayor',d||{})},60)});on('election',d=>{refreshWin('rathaus');if(d&&(d.result||d.votes))setTimeout(()=>{if(!U.abend)evening(d.result||d)},0)});on('town',()=>refreshWin('rathaus'));on('project',()=>refreshWin('project'));on('projects',()=>refreshWin('project'));on('travel',d=>{editSet(false);travel(d)});
  on('panel',d=>{if(!d)return;if(d.name==='projekt'||d.name==='project'){openWin('project',{id:d.id});return}if(d.name==='saeen'||d.name==='seeds'){openWin('seeds',{id:d.id});return}const p=PANELS[d.name];if(p)openWin(p)});on('sync',d=>{const e=$('st-sync');if(e&&d&&d.text)e.textContent=d.text});
  on('state',()=>{if(!WN||WN.kind!=='ich')ichStart();OB.map=null;U.ids=null;H.flags=null;renderFlags();renderQueue();hudTick();if(has(GAME,'tipsOff'))U.tipsOn=!G('tipsOff')});on('tip',()=>tipTick());
  U.ready=true;hudTick();renderFlags();renderQueue();storyTick();sleepTick();tipTick();badges();markerData();setTimeout(()=>{fitQueue();zoneRefresh();insetApply()},400)}
 // Nachbar denkt laut: kleine Sprechblase über dem Kopf, nichts zum Antippen
 const SG={el:null,t:null,v:null};
 function sagtTick(){const s=ED.on||DL?null:G('sagt'),e=SG.el;if(!s){if(SG.t){SG.t=null;e.classList.remove('da')}return}
  if(!e){SG.el=document.createElement('div');SG.el.className='sagt';$('marks').appendChild(SG.el);SG.v=new THREE.Vector3();return}
  const p=CHARS.kopfOrt(s.id,SG.v)&&WORLD.project(SG.v,PO),ja=!!(p&&p.on);if(!ja){if(SG.t){SG.t=null;e.classList.remove('da')}return}
  if(SG.t!==s.text){SG.t=s.text;e.textContent=s.text;e.classList.add('da')}
  const w=e.offsetWidth/2+8;let lo=w,hi=innerWidth-w;const oben=p.y-14-e.offsetHeight,n=performance.now();
  if(n-(SG.m||0)>400){SG.m=n;const l=$('hudL').getBoundingClientRect(),r=$('hudR').getBoundingClientRect();SG.h=[l.right,l.bottom,r.left,r.bottom]}   // nicht unter die Anzeigen oben rutschen
  if(oben<SG.h[1]&&p.x>SG.h[0]-60)lo=Math.max(lo,SG.h[0]+w);if(oben<SG.h[3]&&p.x<SG.h[2]+60)hi=Math.min(hi,SG.h[2]-w);if(lo>hi)lo=hi=(lo+hi)/2;
  const x=clamp(p.x,lo,hi),pf=clamp(p.x-x,24-w,w-24);e.style.setProperty('--pf',pf+'px');e.style.transform='translate3d('+x.toFixed(1)+'px,'+Math.max(p.y-10,e.offsetHeight+8).toFixed(1)+'px,0) translate(-50%,-100%)'}
 /* Zweiter Morgen: Während du erntest, kommt Heinz schon über den Hof, statt dass du danach allein dastehst (Jarvis, 29.12.2026) */
 function heinzKommt(){const t=G('tut'),an=!!t&&t.schritt==='morgen'&&!!t.tun&&!DL&&CHARS.beschaeftigt();if(!an){if(!t||t.schritt!=='morgen')U.hzk=0;return}if(U.hzk)return;U.hzk=1;const o=OBJ('lager');if(o)CHARS.begleite('heinz',[o.x+.6,o.z+9.5,1])/* dort stellst du dich gleich zum Reden hin */}
 // Unkraut: Beim letzten Büschel macht Heinz sich schon auf den Weg zu dir, gleich redet er mit (Jarvis, 29.12.2026)
 function heinzKraut(){const t=G('tut');if(!t||t.schritt!=='kraut'){U.hzu=0;return}if(U.hzu||!t.tun||DL||!t.kraut||!CHARS.beschaeftigt()||GAME.S.wild.weg.length<2)return;U.hzu=1;const a=CHARS.ort();if(a)CHARS.begleite('heinz',[a[0],a[1],1.6])}
 function update(){if(!U.ready)return;const n=now();bauSchau();heinzKommt();heinzKraut();pfeilTick(performance.now());
  posMarkers();sagtTick();rmPos();floatsTick(n);queueProg();if(ED.P){pbPos();if(n-(ED.wT||0)>300&&(ED.P.valid||ED.P.wer)){ED.wT=n;placeCheck()}}
  if(n-U.t250>250){U.t250=n;hudTick();markerData()}
  if(n-U.t500>500){U.t500=n;statsTick();if(CD)cardRefresh()}
  if(n-U.t1000>1000){U.t1000=n;storyTick();sleepTick();if(has(GAME,'objects')&&!ED.P)OB.map=null;renderFlags();tipTick();badges();liveTimers();zoneRefresh();hdTakt()}}
 function liveTimers(){HOFBUCH.takt();if(!WN)return;if(WN.kind==='gross'){const g=G('gross');if(g&&WN.st.s!==g.st)renderWin(false)}for(const e of $('wins').querySelectorAll('[data-until]')){const s=(+e.dataset.until-CORE.now())/1000,t=s>0?e.dataset.pre+fmtR(s):e.dataset.end;if(e.textContent!==t)e.textContent=t}}
 // Nichts offen, nichts in der Hand: Dann darf ein Film anfangen
 const filmFrei=()=>!HEINZB.da&&!WN&&!CD&&!DL&&!FS&&!POP.on&&!ED.on&&!ED.P;
 return{wolken,filmFrei,bildVon:ptImg,_rmWeg:rmWeg,bauen:editSet,icon,boot,wahl,init,update,fatal,toast,hinweis,open:openWin,close:closeWin,card:openCard,closeCard,get state(){return{win:WN&&WN.kind,card:CD&&CD.id,dialog:!!DL,fishing:!!FS,popup:POP.on,edit:ED.on,placing:ED.P?(ED.P.id||ED.P.key):null}},
  busy:()=>!!(WN||CD||DL||FS||POP.on||ED.on),edit:editSet,buy:k=>{const it=shopItem(k);if(it)startBuy(it)},move:startMove,placeOk,placeCancel,placeRotate}})();
