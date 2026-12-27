/* ===== SCHNEEMANN SELBST BAUEN (Testhof und Probe, seit 26.12.2026) =====
   Im Winter liegt auf dem Hof ein Haufen Pappschnee. Antippen, dann mit dem Finger drei Kugeln durch den frischen Schnee rollen, stapeln und anziehen.
   Fertig wird er ein ganz normales Deko-Stück (d_mein), lässt sich also umstellen. Einer pro Winter. Im Frühling schmilzt er sichtbar, Hut, Schal und Möhre bleiben liegen und werden aufgehoben.
   Stand: S.sm={w:Winter, ph:'haufen'|'bau'|'fertig'|'pfuetze'|'weg', x,z, r:[unten,mitte,kopf], hut,schal,knopf,mund,nase, id, tag, gast:[]}, S.smBuch=[alle früheren]. */
const SCHNEEMANN=(()=>{
 const PI=Math.PI,TAU=PI*2,cl=(x,a,b)=>x<a?a:x>b?b:x,mix=(a,b,t)=>a+(b-a)*t,sst=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)};
 const WEISS=[.92,.97,1.08],ORA=[1.25,.55,.18],MIN=[.4,.29,.2],MAX=[.66,.52,.38];
 const HUT=[['zylinder','Zylinder'],['eimer','Eimer'],['bommel','Bommelmütze'],['stroh','Strohhut'],['topf','Kochtopf'],['ohren','Ohrenwärmer']];
 const SCHAL=[['rot','Rot',[.95,.16,.14],'#d5302a'],['senf','Senfgelb',[1.2,.85,.25],'#e2ab35'],['tanne','Tannengrün',[.22,.5,.3],'#2f7a4a'],['blau','Blau',[.25,.45,.85],'#3a6fc4'],['ringel','Geringelt',[.95,.16,.14],'repeating-linear-gradient(90deg,#d5302a 0 7px,#fff 7px 14px)'],['ohne','Ohne',null,'#fff']];
 const KNOPF=[['kohle','Kohle'],['aepfel','Äpfel'],['nuss','Haselnüsse'],['ohne','Ohne']],MUND=[['froh','Fröhlich'],['frech','Frech'],['muede','Verschlafen'],['oh','Staunt']];
 const an=()=>typeof GAME!=='undefined'&&!!(GAME.admin||GAME.probe)&&!!GAME.S,st=()=>an()?GAME.S.sm||(GAME.S.sm={ph:null}):null;
 const hoehe=r=>Math.round((2*(r[0]+r[1]+r[2])*.92+.24)*71);   // in Zentimetern, so groß wie neben der Figur
 const mitte=r=>{const a=r[0]*.88,b=a+r[0]*.8+r[1]*.72;return[a,b,b+r[1]*.78+r[2]*.75]};
 /* ---------- MODELL ---------- */
 function schal(b,TH,C,y,r,s,vorn){if(!s||!s[2])return;if(s[0]==='ringel'){for(let i=0;i<18;i++){const a=i/18*TAU;b.boxC(r*.42,.12,.11,C.wh,Math.sin(a)*r,y,Math.cos(a)*r,0,a,0,i%2?[1.05,1,.95]:s[2],.03)}}else b.g(new TH.TorusGeometry(r,.068,9,28),C.wh,0,y,0,PI/2,0,0,1,1,1,s[2]);
  for(let i=0;i<4;i++)b.boxC(.14,.115,.05,C.wh,r*.62+.01*i,y-.09-i*.11,vorn+.015*i,-.14,0,.07,s[0]==='ringel'&&i%2?[1.05,1,.95]:s[2],.016);for(let i=0;i<4;i++)b.boxC(.02,.07,.02,C.wh,r*.62+.0+i*.034,y-.52,vorn+.06,0,0,0,s[2])}
 function hut(b,TH,C,h,y,r,sc){const band=sc&&sc[2]||[.95,.16,.14];
  if(h==='zylinder'){b.cyl(r*1.18,r*1.18,.035,C.dk,0,y+r*.72,0,22,.9);b.cyl(r*.8,r*.84,r*1.2,C.dk,0,y+r*.74,0,22,.9);b.cyl(r*.86,r*.87,.075,C.wh,0,y+r*.78,0,22,band)}
  else if(h==='eimer'){b.sub(.02,y+r*.62,0,0,q=>{q.cyl(r*.98,r*.7,r*1.1,C.wh,0,0,0,20,[.62,.72,.8]);q.g(new TH.TorusGeometry(r*.97,.018,6,24),C.wh,0,.02,0,PI/2,0,0,1,1,1,[.5,.6,.68]);q.g(new TH.TorusGeometry(r*.85,.013,5,18,PI),C.dk,0,r*.95,0,.35,0,.1,1,1,1,1.5)})}
  else if(h==='bommel'){b.orb(r*1.04,C.wh,0,y+r*.38,0,1.02,.8,1.02,[.55,.2,.5],20);b.g(new TH.TorusGeometry(r*.99,.058,8,26),C.wh,0,y+r*.42,0,PI/2,0,0,1,1,1,[1.1,.85,.9]);for(let i=0;i<14;i++){const a=i/14*TAU;b.boxC(.028,r*.6,.02,C.wh,Math.sin(a)*r*.86,y+r*.78,Math.cos(a)*r*.86,-.62*Math.cos(a),a*0,.62*Math.sin(a),[.8,.34,.72],.008)}b.blob(.1,C.wh,0,y+r*1.28,0,1,1,1,[1.1,.85,.9],.12,3,2)}
  else if(h==='stroh'){b.cyl(r*1.62,r*1.7,.035,C.st,0,y+r*.62,0,26,[1.1,.95,.6]);b.orb(r*.86,C.st,0,y+r*.68,0,1,.85,1,[1.08,.92,.56],18);b.cyl(r*.89,r*.92,.08,C.wh,0,y+r*.68,0,22,band);for(const a of[.5,1,1.5]){b.orb(.045,C.wh,Math.sin(a)*r*.95,y+r*.84,Math.cos(a)*r*.95,1,1,1,[1.2,.85,.2],10)}}
  else if(h==='topf'){b.sub(0,y+r*.6,0,.3,q=>{q.cyl(r*.98,r*.96,r*.85,C.rd,0,0,0,22,1);q.cyl(r*1.02,r*1.02,.04,C.wh,0,0,0,22,[1,.98,.93]);for(const s of[-1,1])q.boxC(.1,.035,.13,C.dk,s*(r+.05),r*.4,0,0,0,0,1,.012);for(let i=0;i<5;i++){const a=i*1.26;q.orb(.035,C.wh,Math.sin(a)*r*.97,r*.42,Math.cos(a)*r*.97,1,1,1,[1,.98,.93],8)}})}
  else{b.g(new TH.TorusGeometry(r*1.04,.028,7,24,PI),C.dk,0,y,0,0,0,0,1,1,1,1);for(const s of[-1,1]){b.orb(.12,C.wh,s*r*1.02,y,0,.6,1,1,[1.15,.62,.8],14);b.orb(.09,C.wh,s*(r*1.02+.05),y,0,.5,1,1,[1.25,.85,.95],12)}}}
 // o = {r,hut,schal,knopf,mund,nase}; teile: wie viele Kugeln schon liegen, dazu 'an' = angezogen
 function mann(b,TH,C,o,n=3,ziel){const r=o.r,m=mitte(r);for(let i=0;i<n;i++)b.blob(r[i],C.wh,0,m[i],0,1,i?.95:.92,1,WEISS,.035,i+1,3);
  for(let i=0;i<9;i++){const a=i*.7+.2;b.blob(.05+.025*(i%3),C.wh,Math.sin(a)*r[0]*.92,.03,Math.cos(a)*r[0]*.92,1.5,.7,1.2,WEISS,.2,i,1)}if(n<3||!ziel)return;
  const k=r[2],y=m[2],br=r[1],sc=SCHAL.find(s=>s[0]===o.schal);
  for(const s of[-1,1]){const x=s*k*.36,z=k*.9,yy=y+k*.2;if(o.mund==='muede'){b.boxC(.085,.018,.02,C.dk,x,yy,z+.005,0,s*.35,s*-.12,.5,.006);b.boxC(.02,.03,.015,C.dk,x+s*.035,yy-.015,z-.005,0,0,s*.5,.5,.004)}else{b.orb(o.mund==='oh'?.042:.036,C.dk,x,yy,z,1,1.1,.6,.5,12);b.orb(.012,C.wh,x+.012,yy+.014,z+.022,1,1,.5,1.1,6)}
   if(o.mund==='frech')b.boxC(.095,.022,.02,C.dk,x,yy+.075,z-.02,-.2,0,s*(s>0?-.35:.1),.5,.006)}
  if(o.nase==='zapfen'){for(let i=0;i<6;i++)b.orb(.05-.005*i,C.wd,0,y+.01,k*.95+i*.035,1,1,.7,[.8,.55,.36],9)}else{b.cone(.047,.3,C.rd,0,y,k*.93,11,ORA,PI/2);for(let i=0;i<3;i++)b.boxC(.03,.006,.006,C.dk,.0,y+.032-.007*i,k*.98+i*.06,0,0,0,[1.6,.5,.2],.002)}
  const Mu=o.mund;for(let i=0;i<5;i++){const a=(i-2)*.34;if(Mu==='oh')break;const h=Mu==='muede'?.008:Mu==='frech'?.028*(i-2)*.5+.018*Math.cos(a):-.0+.05*(1-Math.cos(a*1.3))*2;b.orb(.018,C.dk,Math.sin(a)*k*.62,y-k*.42+h,Math.cos(a)*k*.86,1,1,.6,.5,8)}if(Mu==='oh')b.g(new TH.TorusGeometry(.036,.015,6,14),C.dk,0,y-k*.45,k*.87,0,0,0,1,1.2,1,.5);
  for(const s of[-1,1])b.orb(.05,C.wh,s*k*.62,y-k*.12,k*.74,1,.8,.35,[1.2,.78,.8],10);
  if(o.knopf!=='ohne')for(let i=0;i<3;i++){const h=m[1]+br*(.42-i*.4),z=Math.sqrt(Math.max(.01,br*br-(h-m[1])**2/.9))*.99;if(o.knopf==='nuss')b.orb(.042,C.wd,0,h,z,1,1.1,.7,[1,.68,.4],12);else if(o.knopf==='aepfel'){b.orb(.052,C.rd,0,h,z+.01,1,.95,.8,1,12);b.boxC(.01,.035,.01,C.wd2,.005,h+.055,z+.01,0,0,.3)}else b.orb(.037,C.dk,0,h,z,1,1,.6,.5,10)}
  // Arme aus Ästen, der rechte winkt
  for(const s of[-1,1]){const w=s>0?.95:1.35,L=.5+br*.35,x0=s*br*.86,y0=m[1]+br*.2;b.twig(.024,.013,L,C.wd2,x0+s*Math.sin(w)*L*.5,y0+Math.cos(w)*L*.5,0,0,0,-s*w,7);const X=x0+s*Math.sin(w)*L*.94,Y=y0+Math.cos(w)*L*.94;for(const q of[-.55,0,.55])b.twig(.012,.006,.18,C.wd2,X+s*Math.sin(w-q)*.07,Y+Math.cos(w-q)*.07,q*.05,q*.4,0,-s*(w-q),5)}
  schal(b,TH,C,(m[1]+br*.8+m[2]-k*.72)/2,k*.88,sc,k*.9);hut(b,TH,C,o.hut,y,k,sc)}
 // Was im Frühling liegen bleibt
 function rest(b,TH,C,o){const sc=SCHAL.find(s=>s[0]===o.schal),r=o.r[2];b.orb(.95,C.wh,0,.01,0,1.15,.02,.8,[.55,.75,.95],26);b.blob(o.r[0]*.55,C.wh,-.12,.08,-.06,1.2,.55,1,WEISS,.12,4,3);b.sub(.5,-r*.62,.28,.5,q=>hut(q,TH,C,o.hut==='ohren'?'ohren':o.hut,0,r,sc));
  if(o.nase!=='zapfen')b.cone(.05,.3,C.rd,-.55,.05,.42,9,ORA,PI/2,1.2);if(sc&&sc[2])for(let i=0;i<7;i++)b.boxC(.13,.035,.13,C.wh,-.3+i*.115,.035+.012*(i%2),.62+Math.sin(i*.9)*.05,0,.2*Math.cos(i*.9),0,sc[0]==='ringel'&&i%2?[1.05,1,.95]:sc[2],.012);
  for(const s of[-1,1])b.twig(.02,.012,.6,C.wd2,-.75,.04,-.25+s*.12,PI/2,s*.5,.2,6);for(let i=0;i<9;i++){const x=1.1+(i*.618)%1*.5,z=-.75+(i*.381)%1*1.3;b.cylC(.01,.012,.2,C.gn,x,.1,z,0,0,0,5,1);b.orb(.045,C.wh,x,.21,z,1,1.3,1,i%2?[1,.98,.93]:[.75,.55,1.05],9)}}
 // Haufen Pappschnee mit Schaufel: hier geht es los
 function haufen(b,TH,C){b.blob(.62,C.wh,0,.12,0,1.25,.62,1,WEISS,.09,5,3);b.blob(.36,C.wh,.55,.08,.25,1.2,.7,1,WEISS,.1,2,3);b.blob(.3,C.wh,-.55,.06,.28,1.2,.7,1,WEISS,.1,7,3);b.blob(.19,C.wh,.12,.16,.68,1,1,1,WEISS,.05,1,3);b.blob(.13,C.wh,-.22,.1,.8,1,1,1,WEISS,.05,2,3);
  b.sub(-.2,.32,-.1,.5,q=>{q.cylC(.026,.026,1.15,C.wd,0,.62,-.08,-.14,0,0,9,[1.15,1,.78]);q.boxC(.24,.04,.04,C.wd,0,1.2,-.16,0,0,0,[1.15,1,.78],.015);q.boxC(.34,.34,.03,C.rd,0,.04,0,-.14,0,0,1,.012)})}
 /* ---------- DATEN ---------- */
 function daten(D){if(D.types.d_mein)return;D.types.d_mein={kind:'deko',name:'Dein Schneemann',sub:'Selbst gebaut. Im Frühling schmilzt er.'};D.foot.d_mein=[2,2,2.4]}
 const objBau=(B,h)=>{const s=st();if(!s||!s.r||X.sm)return;if(s.ph==='pfuetze')rest(B,h.THREE,h.C,s);else mann(B,h.THREE,h.C,s,3,1)};
 const objSig=()=>{const s=st();return s&&s.r?[!!X.sm,s.ph,s.hut,s.schal,s.knopf,s.mund,s.nase,s.r].join():''};
 /* ---------- ABLAUF ---------- */
 const X={m:null,key:'',t:0,A:[]};let k=null,K=null,I=null,C=null,TH=null,B=null,uhr=0,SM=null;
 const laut=(n,v)=>{if(typeof LIFE!=='undefined')LIFE.play(n,v)};
 const mesh=f=>{const b=new K.Bd(false);f(b,TH,C);const m=new TH.Mesh(b.geo(),K.W.mats.base);m.castShadow=m.receiveShadow=true;m.raycast=()=>{};WORLD.scene.add(m);return m},weg=m=>{if(m){WORLD.scene.remove(m);m.geometry.dispose()}};
 const frei=(x,z)=>GAME.canPlace('d_mein',x,z,0).ok;
 function platz(){const p=GAME.objects().find(o=>o.id==='haus')||{x:0,z:0};for(let r=5;r<34;r++)for(let i=0;i<28;i++){const a=i/28*TAU+PI/2,x=Math.round(p.x+3+Math.cos(a)*r),z=Math.round(p.z+7+Math.sin(a)*r*.8);if(frei(x,z)&&frei(x-2,z)&&frei(x+2,z)&&frei(x,z+2))return[x,z]}for(let r=2;r<44;r++)for(let i=0;i<28;i++){const a=i/28*TAU,x=Math.round(p.x+Math.cos(a)*r),z=Math.round(p.z+6+Math.sin(a)*r);if(frei(x,z))return[x,z]}return null}
 // Ein Winter = laufende Nummer, damit es jedes Jahr genau einen gibt
 const winter=t=>Math.floor((t.dayIndex+10)/120);
 function takt(){const s=st();if(!s)return;const t=CORE.time(),w=t.season==='winter',nr=winter(t),S=GAME.S,TU=S.tut;
  if(w&&s.w!==nr&&!TU&&S.lv>=3&&WORLD.schneeDa()>.9){if(s.r&&s.id)einpacken(s);const p=platz();if(!p){return}const alt=S.sm;S.sm={w:nr,ph:'haufen',x:p[0],z:p[1],hut:alt.hut,schal:alt.schal,knopf:alt.knopf,mund:alt.mund};GAME.buchNeu();return}
  if(w&&s.ph==='haufen'&&!frei(s.x,s.z)){const p=platz();if(p){s.x=p[0];s.z=p[1]}}
  if(!w&&(s.ph==='haufen'||s.ph==='bau')){s.ph='weg';if(B)ende();GAME.buchNeu()}
  if(!w&&s.ph==='fertig'&&s.id){s.ph='schmilzt';s.t0=0;GAME.buchNeu()}
  // Willi erklärt es einmal, mitten am Tag und nur, wenn sonst nichts los ist
  if(w&&s.ph==='haufen'&&!S.smWilli&&t.h>9&&t.h<17&&WORLD.area==='hof'&&!B&&!(GAME.queue||[]).length&&!UI.busy()&&!document.body.matches('.win-open,.dlg-open,.fish-open,.edit-mode,.nacht-an')&&S.story.seen.n3_haelt&&uhr>8){S.smWilli=1;GAME.buchNeu();CORE.emit('scene',{id:'sm_willi',lines:WILLI,side:true,task:null})}}
 const J=(text,mood)=>({who:'jupp',name:'Willi',text,mood:mood||null}),DU=(text,mood)=>({who:'du',name:'Du',text,mood:mood||null});
 const WILLI=[J('Guck ma, wat hier liegt. Pappschnee! Der gute, der zusammenhält.','froh'),DU('Und was macht man damit?'),J('Wat man damit macht? Drei Kugeln. Unten die dicke, dann die mittlere, oben der Kopf. Mit Bäuchen kenn ich mich aus.'),J('Fang da vorn am Haufen an und roll die Kugel durch frischen Schnee. Wo du schon warst, wird se nich dicker.'),DU('Und wenn er schief wird?'),J('Dann passt er hierher. Und sach ihm nich, dat er im Frühling schmilzt. Da is er empfindlich.','froh')];
 function einpacken(s){const S=GAME.S,L=S.smBuch||(S.smBuch=[]);if(!L.some(q=>q.w===s.w))L.push({w:s.w,r:s.r,hut:s.hut,schal:s.schal,knopf:s.knopf,mund:s.mund,nase:s.nase,hd:s.hd||0,cm:hoehe(s.r),tag:s.tag,bis:s.bis||null,gast:s.gast||[]});if(s.id&&GAME.smRaus)GAME.smRaus(s.id);s.id=null}
 /* ---------- TIPP ---------- */
 function tipp(id){if(B||!an())return;const s=st();if(id==='sm:haufen'){if((GAME.queue||[]).length){UI.toast('Erst das hier zu Ende bringen, dann bauen wir.');return}start();return}
  if(s.ph==='pfuetze'){CHARS.avatarDo('buecken',1.1);setTimeout(()=>{laut('plop');s.bis=CORE.time().dayIndex;einpacken(s);s.ph='weg';UI.toast('Hut und Schal liegen bis zum nächsten Winter in der Scheune.');GAME.buchNeu()},900);return}
  karte(s)}
 const datum=d=>{const t=CORE.time?CORE.time():null;return d==null?'':(GAME.datum?GAME.datum(d):'')};
 function karte(s){zu();const e=X.k=document.createElement('div');e.id='smkarte';e.innerHTML=`<div class="smk-b">${bild(s,120)}</div><div class="smk-t"><b>Dein Schneemann</b><p>${(hoehe(s.r)/100).toFixed(2).replace('.',',')} m groß${s.tag!=null?', gebaut am '+datum(s.tag):''}.</p><p>${s.gast&&s.gast.length?s.gast.map(g=>`<i>${g.name}:</i> „${g.text}“`).join('<br>'):'Mal sehen, was die Nachbarn sagen.'}</p><button type="button" class="btn-g" data-sm="um">Umziehen</button></div><button type="button" class="xbtn" data-sm="zu" aria-label="Schließen"><svg class="ic" viewBox="0 0 40 40"><use href="#i-kreuz"/></svg></button>`;
  document.body.appendChild(e);e.addEventListener('click',ev=>{const b=ev.target.closest('[data-sm]');if(!b)return;zu();if(b.dataset.sm==='um')start(1)});setTimeout(()=>addEventListener('pointerdown',zuDraussen,true),50)}
 const zuDraussen=e=>{if(X.k&&!X.k.contains(e.target))zu()};function zu(){if(X.k){X.k.remove();X.k=null}removeEventListener('pointerdown',zuDraussen,true)}
 // Kleine Zeichnung für Karte und Hofbuch
 function bild(o,h=90){const f=.62,r=o.r.map(v=>v*46),y0=112,a=y0-r[0]*.92,b=a-r[0]*.8-r[1]*.72,c=b-r[1]*.78-r[2]*.75,F='stroke="#4b2a1c" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"',sc=SCHAL.find(s=>s[0]===o.schal)||SCHAL[0],sf=sc[0]==='ringel'?'#d5302a':sc[3],k=r[2],x=50,
   H={zylinder:`<path d="M${x-k*1.2} ${c-k*.72}h${k*2.4}M${x-k*.8} ${c-k*.75}v-${k*1.15}h${k*1.6}v${k*1.15}z" fill="#3a3340" ${F}/><path d="M${x-k*.8} ${c-k*1}h${k*1.6}" stroke="${sf}" stroke-width="4"/>`,eimer:`<path d="M${x-k*.72} ${c-k*1.75}h${k*1.44}l${k*.25} ${k*1.15}h-${k*1.94}z" fill="#a9bcc8" ${F}/>`,bommel:`<path d="M${x-k} ${c-k*.4}q0-${k*1.1} ${k}-${k*1.1}t${k} ${k*1.1}z" fill="#9a4a90" ${F}/><circle cx="${x}" cy="${c-k*1.6}" r="${k*.3}" fill="#f5dbe4" ${F}/>`,stroh:`<path d="M${x-k*.85} ${c-k*.65}q0-${k} ${k*.85}-${k}t${k*.85} ${k}z" fill="#ecca75" ${F}/><path d="M${x-k*1.6} ${c-k*.6}h${k*3.2}" stroke="#4b2a1c" stroke-width="6" stroke-linecap="round"/><path d="M${x-k*1.6} ${c-k*.6}h${k*3.2}" stroke="#e2b95a" stroke-width="3" stroke-linecap="round"/>`,topf:`<path d="M${x-k} ${c-k*1.45}h${k*2}v${k*.85}h-${k*2}z" fill="#d5302a" ${F}/><path d="M${x-k*1.35} ${c-k*1.05}h${k*.3}M${x+k*1.05} ${c-k*1.05}h${k*.3}" ${F}/>`,ohren:`<path d="M${x-k} ${c}a${k} ${k} 0 01${k*2} 0" fill="none" ${F}/><circle cx="${x-k}" cy="${c}" r="${k*.35}" fill="#f0a0be" ${F}/><circle cx="${x+k}" cy="${c}" r="${k*.35}" fill="#f0a0be" ${F}/>`}[o.hut]||'';
  const A=s=>`<path d="M${x+s*r[1]*.85} ${b-r[1]*.2}l${s*17} -${s>0?16:6}l${s*4} -6m${-s*4} 6l${s*7} -1" fill="none" ${F}/>`,kn=o.knopf==='ohne'?'':[-.42,-.02,.38].map(q=>`<circle cx="${x}" cy="${b+q*r[1]}" r="${o.knopf==='aepfel'?2.8:2.1}" fill="${{kohle:'#2a2320',aepfel:'#d5302a',nuss:'#b5763c'}[o.knopf]||'#2a2320'}"/>`).join('');
  const M={froh:`<path d="M${x-k*.4} ${c+k*.38}q${k*.4} ${k*.35} ${k*.8} 0" fill="none" ${F}/>`,frech:`<path d="M${x-k*.35} ${c+k*.5}q${k*.45} ${k*.1} ${k*.75}-${k*.2}" fill="none" ${F}/>`,muede:`<path d="M${x-k*.3} ${c+k*.48}h${k*.6}" ${F}/>`,oh:`<circle cx="${x}" cy="${c+k*.5}" r="${k*.15}" fill="#4b2a1c"/>`}[o.mund]||'';
  const au=o.mund==='muede'?`<path d="M${x-k*.52} ${c-k*.18}h${k*.32}M${x+k*.2} ${c-k*.18}h${k*.32}" ${F}/>`:`<circle cx="${x-k*.36}" cy="${c-k*.2}" r="1.9" fill="#2a2320"/><circle cx="${x+k*.36}" cy="${c-k*.2}" r="1.9" fill="#2a2320"/>`;
  return`<svg class="smb" viewBox="0 -24 100 140" height="${h}" aria-hidden="true"><ellipse cx="50" cy="112" rx="38" ry="4" fill="#cfe0ee"/>${A(-1)}${A(1)}<circle cx="50" cy="${a}" r="${r[0]}" fill="#fff" ${F}/><circle cx="50" cy="${b}" r="${r[1]}" fill="#fff" ${F}/><circle cx="50" cy="${c}" r="${k}" fill="#fff" ${F}/>${kn}${sc[2]?`<path d="M${x-k*.85} ${c+k*.72}q${k*.85} ${k*.45} ${k*1.7} 0l1 6q-${k*.9} ${k*.5}-${k*1.8} 0z" fill="${sf}" ${F}/><path d="M${x+k*.35} ${c+k*1.1}l3 16h6l-1-17z" fill="${sf}" ${F}/>`:''}${au}${M}<path d="M${x} ${c}l${o.nase==='zapfen'?9:14} 3-${o.nase==='zapfen'?9:14} 3z" fill="${o.nase==='zapfen'?'#8a5a34':'#f08a2c'}" ${F}/>${H}</svg>`}
 /* ---------- BAUEN ----------
    B = {n: welche Kugel, r, x,z, ziel, spur, kr: Raster mit schon gerolltem Schnee, an: Anziehen, hoch: Kugel wird gerade gehoben} */
 function kit(){k=TUN._k();K=k.K;I=k.I;C=K.C;TH=THREE}
 function start(um){kit();const s=st();zu();UI.close&&UI.close();if(!um){s.ph='bau';s.r=s.r&&s.r.length?s.r:[]}
  B={n:um?3:s.r.length,x:s.x,z:s.z,r:0,v:0,gier:0,spur:[],sp:null,kr:new Set(),an:!!um,um:!!um,hoch:null,hat:{},t:0,mx:0,mz:1,q:new TH.Quaternion(),ziel:null};document.body.classList.add('sm-an');WORLD.follow&&WORLD.follow(false);
  if(um){const o=GAME.objects().find(q=>q.id===s.id);B.x=o.x;B.z=o.z}
  ['hut','schal','knopf','mund'].forEach((n,i)=>{if(!s[n])s[n]=[HUT,SCHAL,KNOPF,MUND][i][0][0]});s.nase=s.nase||((GAME.S.inv.moehre||0)>0?'moehre':'zapfen');
  const e=B.e=document.createElement('div');e.id='smbau';document.body.appendChild(e);e.addEventListener('pointerdown',runter);e.addEventListener('pointermove',zieh);for(const n of['pointerup','pointercancel'])e.addEventListener(n,()=>{if(B)B.ziel=null});e.addEventListener('click',klick);
  const H=I.AV.H.m;H.moving=false;if(!B.an)neueKugel();else turm();zeichne();nahe()}
 function nahe(){WORLD.focus(B.x,B.z+(B.an?.4:.6));const CA=WORLD._dbg&&WORLD._dbg.CAM;if(CA){B.d0=B.d0||CA.td;CA.td=Math.min(B.d0,B.an?9.5:15)}}
 function neueKugel(){const s=st(),i=B.n;B.r=[.17,.14,.12][i];B.v=.0;const a=i*2.1+.4;if(i){for(let q=0;q<12;q++){const w=a+q*.52,x=s.x+Math.cos(w)*1.7,z=s.z+Math.sin(w)*1.5;B.x=x;B.z=z;if(frei(x,z))break}}else{B.x=s.x;B.z=s.z+.7}weg(B.m);B.m=mesh((b)=>{b.blob(1,C.wh,0,0,0,1,1,1,WEISS,.045,i+1,3);for(let q=0;q<26;q++){const w=q*2.4,y=1-(q+.5)/13,p=Math.sqrt(1-y*y);b.blob(.09+.05*(q%3),C.wh,Math.cos(w)*p*.97,y*.97,Math.sin(w)*p*.97,1,1,1,WEISS,.2,q,1)}});B.m.scale.setScalar(B.r);turm()}
 function turm(){const s=st();weg(B.tm);B.tm=null;if(B.an){return}if(B.n>0){const r=[s.r[0],s.r[1]||.3,s.r[2]||.2];B.tm=mesh(b=>mann(b,TH,C,{...s,r},B.n));B.tm.position.set(s.x,0,s.z)}}
 function spurMesh(){if(!B.sp){const g=new TH.CircleGeometry(1,18).rotateX(-PI/2);B.sp=new TH.InstancedMesh(g,new TH.MeshLambertMaterial({color:'#b4cbe6',polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),900);B.sp.receiveShadow=true;B.sp.count=0;B.sp.frustumCulled=false;B.sp.raycast=()=>{};WORLD.scene.add(B.sp);
   const b=new K.Bd(false);b.blob(1,C.wh,0,0,0,1.2,.7,1,WEISS,.2,3,1);B.sk=new TH.InstancedMesh(b.geo(),K.W.mats.base,900);B.sk.count=0;B.sk.frustumCulled=false;B.sk.raycast=()=>{};B.sk.castShadow=true;WORLD.scene.add(B.sk);B.i=0}
  const M=new TH.Matrix4(),i=B.i%900,w=B.r*.78,l=Math.hypot(B.mx,B.mz)||1,q=(i%2?1:-1)*(w+.03),Q=new TH.Quaternion().setFromAxisAngle(new TH.Vector3(0,1,0),i*1.7);
  M.compose(new TH.Vector3(B.x,.021+(i%7)*.0006,B.z),Q,new TH.Vector3(w*(.96+.1*((i*7)%5)/5),1,w));B.sp.setMatrixAt(i,M);const g=.026+.012*((i*5)%4);M.compose(new TH.Vector3(B.x-B.mz/l*q+((i*3)%5-2)*.02,.02,B.z+B.mx/l*q),Q,new TH.Vector3(g*1.4,g,g*1.2));B.sk.setMatrixAt(i,M);B.i++;B.sp.count=B.sk.count=Math.min(900,B.i);B.sp.instanceMatrix.needsUpdate=B.sk.instanceMatrix.needsUpdate=true}
 let rc=null,nd,pl,tv;
 function ort(e){if(!rc){rc=new THREE.Raycaster();nd=new THREE.Vector2();pl=new THREE.Plane(new THREE.Vector3(0,1,0),0);tv=new THREE.Vector3()}const P=WORLD.zeiger?WORLD.zeiger(e):null,cv=WORLD.renderer.domElement,r=cv.getBoundingClientRect();if(P)nd.set(P[0],P[1]);else nd.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);rc.setFromCamera(nd,WORLD.camera);return rc.ray.intersectPlane(pl,tv)?[tv.x,tv.z]:null}
 function runter(e){if(!B||B.an||B.hoch||e.target.closest('button'))return;e.preventDefault();try{B.e.setPointerCapture(e.pointerId)}catch(x){}B.ziel=ort(e);B.pe=e}
 function zieh(e){if(!B||!B.ziel)return;B.ziel=ort(e);B.pe=e}
 const reif=()=>B.r>=MIN[B.n];
 function klick(e){const b=e.target.closest('[data-sm]');if(!b||!B)return;const s=st(),a=b.dataset.sm;laut('plop');
  if(a==='zu'){if(B.um||!B.an){UI.toast(B.um?'So bleibt er.':s.r.length?'Der Schneemann wartet auf dich.':'Der Schnee läuft nicht weg. Noch nicht.');if(!B.um)s.ph='haufen';ende();GAME.buchNeu()}else fertig();return}
  if(a==='hier'&&reif()&&B.n===0){if(!frei(B.x,B.z)){UI.toast('Hier ist zu wenig Platz. Roll ihn ein Stück weiter.');return}s.x=B.x;s.z=B.z;s.r=[+B.r.toFixed(3)];B.n=1;laut('pop');neueKugel();zeichne();GAME.buchNeu();return}
  if(a==='rauf'&&reif()&&B.n>0)heben();
  if(b.dataset.w){s[a]=b.dataset.w;modell();zeichne()}
  if(a==='tab'){B.tab=+b.dataset.i;zeichne()}
  if(a==='fertig')fertig()}
 function heben(){const s=st();if(B.r>s.r[B.n-1]*.97){B.weg=1.1;B.r*=.86;UI.toast(B.n===1?'Zu dick für oben. Sie kullert wieder runter.':'Der Kopf ist dicker als der Bauch. Er kullert runter.');laut('platsch');const d=Math.hypot(B.x-s.x,B.z-s.z)||1;B.mx=(B.x-s.x)/d;B.mz=(B.z-s.z)/d;return}
  B.ziel=null;B.hoch={t:0,x:B.x,z:B.z};zeichne()}
 function modell(){const s=st();weg(B.fm);if(B.um){B.fm=null;GAME.smNeu();return}B.fm=mesh(b=>mann(b,TH,C,s,3,1));B.fm.position.set(s.x,0,s.z);B.fm.rotation.y=.12}
 function fertig(){const s=st();if(!B.um){if(s.nase==='moehre'){if((GAME.S.inv.moehre||0)>0)GAME.S.inv.moehre--;else s.nase='zapfen'}s.tag=CORE.time().dayIndex;s.gast=[];s.ph='fertig';s.id=GAME.smStell(s.x,s.z);if(!s.id){s.ph='bau';return}laut('stern');CHARS.herzen(s.x,1.6,s.z+.4);const m=hoehe(s.r);UI.toast('Fertig! '+(m/100).toFixed(2).replace('.',',')+' m ist er groß.','i-haken');SM_T=uhr+70}ende();GAME.buchNeu();HT=5;HN=0}
 let SM_T=0;
 function ende(){if(!B)return;for(const m of[B.m,B.tm,B.fm])weg(m);for(const m of[B.sp,B.sk])if(m){WORLD.scene.remove(m);m.dispose&&m.dispose()}if(B.e)B.e.remove();const CA=WORLD._dbg&&WORLD._dbg.CAM;if(CA&&B.d0)CA.td=B.d0;document.body.classList.remove('sm-an');B=null;const h=I.AV.H.m;h.v=0;h.moving=false}
 /* ---------- ANZEIGE ---------- */
 const NAME=['Der Bauch','Die Brust','Der Kopf'];
 function zeichne(){const s=st(),e=B.e,ic=n=>`<svg class="ic" viewBox="0 0 40 40"><use href="#${n}"/></svg>`;const kopf=`<div class="sm-o"><b>${B.an?(B.um?'Umziehen':'Anziehen'):NAME[B.n]}</b><span>${[0,1,2].map(i=>`<i class="${i<B.n||B.an?'ok':i===B.n?'an':''}"></i>`).join('')}</span></div><button type="button" class="xbtn sm-x" data-sm="zu" aria-label="Schließen">${ic('i-kreuz')}</button>`;
  if(!B.an){e.innerHTML=kopf+`<div class="sm-u"><p>${B.hoch?'Hau ruck!':B.n?'Roll sie dick genug und dann zum Schneemann.':'Zieh die Kugel mit dem Finger durch frischen Schnee.'}</p><div class="sm-r"><span class="bar"><i style="width:0"></i><em style="left:${(MIN[B.n]-.1)/(MAX[B.n]-.1)*100}%"></em></span>${B.n?`<button type="button" class="btn-g" data-sm="rauf" disabled>Draufsetzen</button>`:`<button type="button" class="btn-g" data-sm="hier" disabled>Hier soll er stehen</button>`}</div></div>`;return}
  const T=[['hut','Hut',HUT],['schal','Schal',SCHAL],['mund','Gesicht',MUND],['knopf','Knöpfe',KNOPF]],i=B.tab||0,[n,,L]=T[i];
  e.innerHTML=kopf+`<div class="sm-a"><nav>${T.map((t,j)=>`<button type="button" data-sm="tab" data-i="${j}" class="${j===i?'an':''}">${t[1]}</button>`).join('')}</nav><div class="sm-w">${L.map(w=>`<button type="button" data-sm="${n}" data-w="${w[0]}" class="${s[n]===w[0]?'an':''}">${n==='schal'?`<i style="background:${w[3]}"></i>`:bild({...s,[n]:w[0],r:n==='knopf'?[.4,.5,.3]:[.3,.3,.52]},n==='hut'?62:58)}<b>${w[1]}</b></button>`).join('')}</div><button type="button" class="btn-g sm-f" data-sm="${B.um?'zu':'fertig'}">Fertig</button></div>`}
 /* ---------- DER HUND MACHT MIT ----------
    Einmal je Winter, kurz nach dem Anziehen: Er schiebt mit der Nase eine kleine Kugel neben den Schneemann. Sie bleibt dort bis zum Frühling liegen (s.hk = [x, z, Größe]). */
 let HT=0,HN=0;
 function hundDran(){const s=st();if(!s||s.hd||s.ph!=='fertig'||!s.id||!CHARS.hundRollt)return;const o=GAME.objects().find(q=>q.id===s.id);if(!o)return;const f=(x,z)=>{const g=CHARS._raw('hof',x,z);return g===0||g===false};
  for(let i=0;i<16;i++){const a=.5+i*2.4,dx=Math.sin(a),dz=Math.cos(a),n=[-dz,dx],q=1.25*(i%2?1:-1);let ok=true;for(let r=-1.6;r<=1.9&&ok;r+=.35)ok=f(o.x+n[0]*q+dx*r,o.z+n[1]*q+dz*r);if(!ok)continue;
   if(CHARS.hundRollt(o.x+n[0]*q-dx*1.6,o.z+n[1]*q-dz*1.6,dx,dz,2.2,(u,x,z)=>{if(u===2){if(X.hk&&!s.hd&&X.hkr>.15){s.hd=1;s.hk=[+X.hk.position.x.toFixed(2),+X.hk.position.z.toFixed(2),+X.hkr.toFixed(2)];GAME.buchNeu()}return}const r=.06+.15*u;kugel(x,z,r);if(X.hz!=null)X.hk.rotateOnWorldAxis(new TH.Vector3(dz,0,-dx),Math.max(0,(u-X.hz)*2.2/r));X.hz=u;K.wach(60);if(Math.random()<.12)laut('knirsch')}))return}}
 function kugel(x,z,r){if(!X.hk)X.hk=mesh(b=>{b.blob(1,C.wh,0,0,0,1,1,1,WEISS,.06,4,3);for(let q=0;q<14;q++){const w=q*2.4,y=1-(q+.5)/7,p=Math.sqrt(1-y*y);b.blob(.13+.06*(q%3),C.wh,Math.cos(w)*p*.95,y*.95,Math.sin(w)*p*.95,1,1,1,WEISS,.2,q,1)}});X.hkr=r;X.hk.position.set(x,r*.9,z);X.hk.scale.setScalar(r)}
 function hundKugel(s,area){const da=area==='hof'&&s.hk&&(s.ph==='fertig'||s.ph==='schmilzt');if(da&&!X.hk)kugel(...s.hk);else if(!da&&X.hk&&(s.hk||area!=='hof')){weg(X.hk);X.hk=null;X.hz=null}if(s.ph==='pfuetze'||s.ph==='weg')s.hk=null}
 /* ---------- JEDES BILD ---------- */
 function haltung(H,p,hy,H1,H2){const q=H.B;q.torso.rotation.x+=p;H.grp.updateMatrixWorld(true);k.greif(H,1,H1[0],H1[1],H1[2],1);k.greif(H,-1,H2[0],H2[1],H2[2],1)}
 function bauUpdate(dt){const s=st(),H=I.AV.H,m=H.m;B.t+=dt;if(!B.an){
   if(B.hoch){const h=B.hoch,M=mitte([s.r[0],B.n===1?B.r:s.r[1],B.n===2?B.r:.2]),y1=M[B.n];h.t+=dt/1.5;const u=sst(.12,.62,h.t),v=sst(.5,.95,h.t);B.m.position.set(mix(h.x,s.x,v),mix(B.r*.92,y1+.18*Math.sin(v*PI),u),mix(h.z,s.z,v));const w=Math.atan2(s.x-h.x,s.z-h.z),D=B.r+.42;m.x=mix(h.x,s.x,v*.35)-Math.sin(w)*D;m.z=mix(h.z,s.z,v*.35)-Math.cos(w)*D;m.yaw=m.tyaw=w;const P=B.m.position,c=Math.cos(w),n=Math.sin(w);haltung(H,.5*(1-u)-.06*u,0,[P.x+c*B.r*.8-n*B.r*.35,P.y-B.r*.15,P.z-n*B.r*.8-c*B.r*.35],[P.x-c*B.r*.8-n*B.r*.35,P.y-B.r*.15,P.z+n*B.r*.8-c*B.r*.35]);
    if(h.t>=1){s.r[B.n]=+B.r.toFixed(3);B.n++;B.hoch=null;laut('pop');k.wolke(s.x,y1-B.r,s.z,10,new TH.Color('#fff'),.05,.9,1,.5);if(B.n>2){weg(B.m);B.m=null;weg(B.tm);B.tm=null;B.an=true;modell();nahe();m.x=s.x-1.25;m.z=s.z+.75;m.yaw=m.tyaw=Math.atan2(1.25,-.4)}else neueKugel();zeichne();GAME.buchNeu()}return}
   let vx=0,vz=0,sp=0;if(B.weg>0){B.weg-=dt;sp=2.4*B.weg;vx=B.mx;vz=B.mz}else if(B.ziel&&B.pe){const T=ort(B.pe)||B.ziel,dx=T[0]-B.x,dz=T[1]-B.z,d=Math.hypot(dx,dz);if(d>.12){vx=dx/d;vz=dz/d;sp=Math.min(2.7-B.r*1.6,d*3)}}
   B.v+=(sp-B.v)*Math.min(1,dt*8);if(B.v>.05&&(vx||vz)){const g=Math.min(1,dt*7);B.mx=mix(B.mx,vx,g);B.mz=mix(B.mz,vz,g);const l=Math.hypot(B.mx,B.mz)||1;B.mx/=l;B.mz/=l}
   if(B.v>.05){let ds=B.v*dt,nx=B.x+B.mx*ds,nz=B.z+B.mz*ds;const go=(x,z)=>kann(x,z,s);if(!go(nx,nz)){if(go(nx,B.z))nz=B.z;else if(go(B.x,nz))nx=B.x;else{nx=B.x;nz=B.z;B.v=0}}ds=Math.hypot(nx-B.x,nz-B.z);
    if(ds>1e-5){const ax=new TH.Vector3(nz-B.z,0,-(nx-B.x)).normalize();B.q.premultiply(new TH.Quaternion().setFromAxisAngle(ax,ds/B.r));B.x=nx;B.z=nz;B.gier+=ds;const f=(Math.round(nx/.42))+'|'+Math.round(nz/.42),neu=!B.kr.has(f);if(neu)B.neu=.45;B.neu=(B.neu||0)-ds;const war=reif();if(B.neu>0)B.r=Math.min(MAX[B.n],B.r+ds*.034*(1.25-B.r/MAX[B.n]*.6));if(B.gier>.09){B.gier=0;spurMesh()}if(Math.random()<dt*9)B.kr.add(f);(B.rest||(B.rest=[])).push(f);if(B.rest.length>26)B.kr.add(B.rest.shift());if(!war&&reif())laut('pop');B.ge=(B.ge||0)+ds;if(B.ge>.55){B.ge=0;laut('knirsch')}}}
   B.m.position.set(B.x,B.r*.92,B.z);B.m.scale.setScalar(B.r);B.m.quaternion.copy(B.q);const w=Math.atan2(B.mx,B.mz),D=B.r+.38,tx=B.x-B.mx*D,tz=B.z-B.mz*D;m.x=tx;m.z=tz;m.yaw=m.tyaw=w;m.v=B.v;const c=Math.cos(w),n=Math.sin(w),hw=Math.min(.24,B.r*.55),y=B.r*1.35,bz=-B.r*.72,ph=Math.sin(B.t*7)*.05*Math.min(1,B.v);
   haltung(H,cl(.95-B.r*1.15,.2,.8),0,[B.x+c*hw+n*bz,y+ph,B.z-n*hw+c*bz],[B.x-c*hw+n*bz,y-ph,B.z+n*hw+c*bz]);if(B.v>.2){const F=H.B,a=Math.sin(B.t*8)*.42*Math.min(1,B.v/1.5);if(F.legL){F.legL.rotation.x=-a;F.legR.rotation.x=a}}
   const CA=WORLD._dbg&&WORLD._dbg.CAM;if(CA){const g=Math.min(1,dt*2.4);CA.tx+=(B.x-CA.tx)*g;CA.tz+=(B.z+.8-CA.tz)*g;CA.td+=((B.r>.3?13.5:12)-CA.td)*g}
   const i=B.e.querySelector('.bar i'),b=B.e.querySelector('.sm-r button');if(i)i.style.width=cl((B.r-.1)/(MAX[B.n]-.1)*100,0,100).toFixed(1)+'%';if(b){const nah=B.n?Math.hypot(B.x-s.x,B.z-s.z)<s.r[0]+B.r+.85:1;b.disabled=!reif()||!nah;b.classList.toggle('da',!b.disabled)}K.wach(60)}
  else{m.v=0;m.moving=false;K.wach(60)}}
 function kann(x,z,s){if(WORLD.area!=='hof')return false;if(B.n&&Math.hypot(x-s.x,z-s.z)<s.r[0]+B.r+.02&&Math.hypot(x-s.x,z-s.z)<Math.hypot(B.x-s.x,B.z-s.z))return false;const g=CHARS._raw('hof',x,z);return g===0||g===false}
 // Haufen auf dem Hof, Schmelzen im Frühling
 function update(dt,area){if(!an())return;uhr+=dt;if(!K){if(!TUN._k)return;kit()}if(B){bauUpdate(dt);return}X.t-=dt;if(X.t<0){X.t=1.2;try{takt();if(HT>0&&(HT-=1.2)<=0){hundDran();if(!st().hd&&HN++<8)HT=14}}catch(e){console.warn('Schneemann',e)}}const s=st();hundKugel(s,area);
  const da=s.ph==='haufen'&&area==='hof',key=da?s.x+'|'+s.z+'|'+s.r?.length:'';if(X.key!==key){X.key=key;weg(X.m);X.m=null;if(da){X.m=mesh(b=>s.r&&s.r.length?mann(b,TH,C,{...s,r:[s.r[0],s.r[1]||.3,s.r[2]||.2]},s.r.length):haufen(b,TH,C));X.m.position.set(s.x,0,s.z);if(!X.h){X.h=new TH.Mesh(new TH.BoxGeometry(2,1.6,1.8));X.h.material.visible=false;WORLD.scene.add(X.h);WORLD.addPickable(X.h,'sm:haufen')}X.h.position.set(s.x,.7,s.z)}else if(X.h)X.h.position.y=-60;K.wach(60)}
  if(s.ph==='schmilzt'&&area==='hof'&&s.id){const o=GAME.objects().find(q=>q.id===s.id);if(!o){s.ph='weg';return}const c=WORLD.camera.position,nah=Math.hypot(CHARS.avatarPos().x-o.x,CHARS.avatarPos().z-o.z)<16;if(!X.sm){if(!nah&&!s.eilt)return;X.sm={t:0,a:mesh(b=>mann(b,TH,C,s,3,1)),p:mesh(b=>b.orb(.95,C.wh,0,.012,0,1.15,.02,.8,[.55,.75,.95],26)),o};for(const m of[X.sm.a,X.sm.p]){m.position.set(o.x,0,o.z);m.rotation.y=-(o.rot||0)*PI/2}GAME.smNeu()}
   const S=X.sm;S.t+=dt/7;const u=sst(0,1,S.t);S.a.scale.set(1+.34*u,Math.max(.06,1-.9*u),1+.34*u);S.a.rotation.z=.1*Math.sin(u*PI)*u;S.p.scale.setScalar(Math.max(.02,u));if(Math.random()<dt*9&&u<.95)tropfen(o,u);if(Math.random()<dt*1.6)laut('tropf');K.wach(60);
   if(S.t>=1){weg(S.a);weg(S.p);X.sm=null;s.ph='pfuetze';GAME.smNeu();laut('plop');UI.toast('Dein Schneemann ist geschmolzen. Hut und Schal kannst du aufheben.');GAME.buchNeu()}}
  else if(X.sm){weg(X.sm.a);weg(X.sm.p);X.sm=null;GAME.smNeu()}
  if(X.A.length)schmelzen(dt)}
 // Der gekaufte Schneemann: Der Schnee sackt zusammen, darunter kommt der Strohmann zum Vorschein
 function schmelzA(o){if(!an()||WORLD.area!=='hof')return;kit();const R=-(o.rot||0)*PI/2,a=mesh(b=>{b.blob(.52,C.wh,0,.44,0,1,.92,1,WEISS,.04,1,3);b.blob(.37,C.wh,0,1.08,0,1,.95,1,WEISS,.04,2,3);b.blob(.29,C.wh,0,1.55,0,1,1,1,WEISS,.04,3,3)});a.position.set(o.x,0,o.z);a.rotation.y=R;X.A.push({a,t:0,o})}
 const tropfen=(o,u)=>{const a=Math.random()*TAU,h=Math.random();k.wolke(o.x+Math.sin(a)*(.5-.15*h),.35+1.3*h*(1-u),o.z+Math.cos(a)*(.5-.15*h),1,NASS||(NASS=new TH.Color('#a9d6f2')),.03,.22,0,.55)};let NASS=null;
 function schmelzen(dt){for(const q of X.A){q.t+=dt/8;const u=sst(0,1,q.t);q.a.scale.set(1+.42*u,Math.max(.04,1-.95*u),1+.42*u);if(Math.random()<dt*9&&u<.95)tropfen(q.o,u);if(Math.random()<dt)laut('tropf')}K.wach(60);X.A=X.A.filter(q=>q.t<1||(weg(q.a),false))}
 /* ---------- NACHBARN ----------
    Jeder sagt höchstens einmal je Winter etwas dazu, höchstens zwei Leute am Tag gucken. Der Satz passt zu dem, was man gebaut hat. */
 const SPR={
  jupp:s=>s.r[0]>.58?'Der hat ja fast so’n Bauch wie ich.':s.hut==='topf'?'Is dat mein Kochtopf? Nee, meiner hat Beulen.':'Endlich einer, der ruhiger is als ich.',
  marlies:s=>`${hoehe(s.r)} Zentimeter. Ich habe nachgemessen.`,
  heinz:s=>s.hut==='eimer'?'Den Eimer such ich seit Oktober.':s.mund==='frech'?'Der guckt, als wüsst er wat über mich.':'Der steht grader als ich morgens um sechs.',
  aenne:s=>s.knopf==='aepfel'?'Schöne Äpfel. Fürn Kuchen sind se getz wohl vergeben.':s.schal==='ohne'?'Kein Schal? Ich strick ihm einen. Der holt sich ja den Tod.':'So viel Puderzucker hätt ich gern in der Backstube.',
  alfons:s=>s.hut==='zylinder'?'Ein Mann mit Zylinder. Mit dem kann man reden.':'Wenn der sich zur Wahl stellt, wird et eng.'};
 // game.js fragt: Wer könnte jetzt gucken? → [Name, Satz, Objekt]
 function gast(da){const s=st();if(!s||s.ph!=='fertig'||!s.id||uhr<SM_T)return null;const t=CORE.time().dayIndex;if((s.gast||[]).filter(g=>g.tag===t).length>=2)return null;const L=da.filter(id=>SPR[id]&&!s.gast.some(g=>g.id===id));if(!L.length)return null;const id=L[Math.floor(Math.random()*L.length)];SM_T=uhr+240;return[id,SPR[id](s),s.id,()=>{s.gast.push({id,name:(NPCN(id)||id),text:SPR[id](s),tag:t});GAME.buchNeu()}]}
 const NPCN=id=>{const n=DATA.npcs.find?DATA.npcs.find(q=>q.id===id):DATA.npcs[id];return n&&n.name};
 // Für das Hofbuch: alle bisherigen und der jetzige
 const buch=()=>{const S=GAME.S,s=st(),L=(S.smBuch||[]).slice();if(s&&s.r&&s.r.length===3&&s.id&&!L.some(q=>q.w===s.w))L.push({...s,cm:hoehe(s.r)});return L.map(q=>({...q,hutName:(HUT.find(h=>h[0]===q.hut)||[])[1]}))};
 return{sicht:v=>{if(X.m)X.m.visible=v},daten,schmelzA,objBau,objSig,update,tipp,gast,buch,bild,an,aktiv:()=>!!B,_dbg:{hundDran,get B(){return B},st,start,takt,X,platz},_neu(){const s=st();if(B)ende();if(s.id)GAME.smRaus(s.id);GAME.S.sm={ph:null};GAME.S.smWilli=0;takt();return st()}}})();
