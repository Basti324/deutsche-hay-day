/* ===== HEINZ GUCKT NACH DEM RECHTEN (Testhof und Probe, seit 26.12.2026) =====
   Opa hat ihn heimlich angerufen: „Guck mal, ob dat Kind klarkommt.“ Darum ist Heinz morgens ab und zu „grad zufällig in der Gegend“, bleibt vor dem Neuesten stehen und sagt etwas dazu, das nebenbei auch erklärt, wie es geht.
   Am Tor hängt seine alte Glocke: Läuten holt Rat, wenn er Zeit hat. Er läuft dann wirklich her (komm in game.js). Seine Katze bleibt auf seinem Hof, und Opa ruft sonntags nicht mehr an (Bastian, 26.12.2026).
   S.hz = {s: was er schon kennt {id:Sterne}, tag: letzter Besuch, n: Besuche, gl: Glocke hängt, lt: hat schon einmal geläutet, z: welche Sätze schon dran waren} */
const HEINZ=(()=>{const PI=Math.PI,mo=(id,a)=>Math.floor(Math.random()*a.length);
 let modus='',P=null,L=[],G=null,dr=0,uhr=0,laeut=0,nr=0,zwang=0;
 const start=m=>{modus=m},an=()=>(GAME.admin||GAME.probe)&&!!P&&!!P.S(),st=()=>{const S=P.S();return S.hz||(S.hz={s:null,tag:-9,n:0,gl:GAME.admin?1:0,z:{}})};
 const spiel=p=>{P=p};
 // reihum, damit nichts zweimal hintereinander kommt
 const einer=(k,a)=>{const z=st().z,i=(z[k]||0)%a.length;z[k]=i+1;return a[i]};

 /* ---------- WAS ER SAGT ---------- */
 const NEU={
  feld:['Noch ’n Feld! Leg dir Sachen drauf, die lange wachsen, wenn du schlafen gehst.','Dat Feld is schön gerade. Meins war immer ’n bisken krumm.','Je mehr Felder, desto weniger Leerlauf. Hat dein Opa auch immer gesacht. Und dann saß er auf der Bank.'],
  huehner:['Hühner! Denk dran: Leer legen die nix. Futter kommt aus der Futtermühle, Korn rein, Sack raus.'],
  futtermuehle:['Ah, ’ne Futtermühle. Da kommt rein, wat auf dem Feld steht, und für jedes Tier wat anderes raus.'],
  kuehe:['Kühe! Die wollen Futter und Gesellschaft. Milch gibt et trotzdem nur mit Futter.'],
  schweine:['Schweine! Pass auf den Zaun auf. Mein Vater hat mal drei Tage gesucht.'],
  trueffel:['Trüffelschweine. Bei uns im Dorf. Dat glaubt mir beim Doppelkopf keiner.'],
  ofen:['Dat Backhaus raucht wieder! Teig rein, warten, rausholen. Und lass Willi nich allein davor stehen.'],
  hofkueche:['’Ne Hofküche! Wenn dat nach Speck riecht, bin ich zufällig am Zaun.','Kochen draußen am Feuer. Dein Opa hat da immer die Pfanne gehalten und Oma dat Kommando.'],
  korbhaus:['Kiek, dat Haus is selber ’n Korb! Pass auf, dat dich keiner wegträgt.','Körbe flechten. Hab ich ma versucht. Wurde ’n Teller.'],
  kelterei:['Dat is ja ’n Fass, da kann ich drin wohnen! Sach dat bloß nich meiner Frau.','Mit de Füße inne Trauben? Aber vorher waschen, ne!'],
  weinstock:['Weintrauben im Münsterland! Dein Opa hat immer gesacht, dat wird nix. Ich glaub, er hat sich geirrt.'],
  molkerei:['’Ne Molkerei! Butter stampfen macht warm. Käse macht dick. Ich nehm beides.'],
  fischerhuette:['’Ne Fischerhütte! Ohne Köder beißt am Bach nix. Würmer mögen Barsche, Mais mögen die Karpfen.'],
  angel:['Der Steg hält wieder. Wenn der Schwimmer wegtaucht, antippen. Nich gucken, antippen.'],
  stand:['’N Hofstand! Leg da rein, wat im Lager rumliegt. Dat verkauft sich, während du wat anderes machst.'],
  lager:['Die Scheune is dicht. Wenn se voll is, bleibt draußen liegen, wat du erntest. Also nich horten.'],
  brunnen:['Der Brunnen läuft! Elf Jahre stand da nur ’n Frosch drin.'],
  hundehuette:['’Ne Hundehütte. Sach dem Hund, meine Katze beißt zuerst.'],
  ladestelle:['Die Ladestelle steht! Da hält der Hubert. Neun Kisten, und voll zahlt er noch wat obendrauf.'],
  hofschild:['Kiek an, ’n neues Schild! Dein Opa hat an seinem drei Tage gemalt. Dat O war trotzdem schief.'],
  rastplatz:['’N Rastplatz für Radfahrer! Leg wat zu essen hin, dann halten se auch an.'],
  wassermuehle:['Dat Rad dreht sich! Mit eigenem Mehl geht dat Backen schneller. Den Hebel … ja. Der hat gepasst, ne?'],
  ententeich:['Enten! Die fressen Schnecken, die brauchen kein Futter von dir. Nur Eier musst du suchen.'],
  apfel:['’N Apfelbaum. Der trägt jedes Jahr wieder, du musst nur pflücken, bevor et die Vögel tun.'],
  kirsche:['’N Kirschbaum! Im Mai is dat hier alles weiß, da wird sogar der Werner still.'],
  hasel:['Haselnüsse. Da musst du schneller sein als dat Eichhörnchen. Viel Glück.'],
  deko:['Is dat neu? Sieht ja aus wie im Katalog. Meine Frau darf dat nich sehen.','Hübsch. Bringt nix ein. Aber hübsch.','Nich schlecht. Steht nur zwei Zentimeter schief. Sacht dein Opa auch gleich.','Schön haste dat. Da kann man ja fast mit ’m Kaffee stehen bleiben.'],
  sonst:['Is dat neu? Steht wie ’ne Eins.','Ach kiek. Dat war letzte Woche noch nich da.']};
 const MEHR={feld:['Den Boden haste gut gemacht. Da kommt getz mehr raus.'],hofkueche:['Mehr Feuer inner Hofküche! Da reicht et ja langsam für ’ne Hochzeit.'],korbhaus:['Dat Korbhaus is gewachsen. Wer hat denn da so fleißig geflochten?'],kelterei:['Noch mehr Fass! Ich bring schon ma ’n Glas mit.'],molkerei:['Die Molkerei is gewachsen. Dat sieht ja aus wie im Kurpark.'],ofen:['Größer is dat Backhaus! Da passt getz mehr auf einmal rein.'],stand:['Mehr Platz am Hofstand. Dann mach ihn auch voll.'],lager:['Die Scheune is ja gewachsen. Da passt mein ganzer Hausrat rein. Bring ich aber nich.'],brett:['Noch ’n Zettel mehr am Brett. Such dir raus, wat passt, den Rest kannste abnehmen.'],haus:['Dat Haus kriegt ja langsam Gesicht. Und du mehr Schlaf, dat sieht man.'],huehner:['Mehr Platz für die Hühner. Die gucken schon wie Leute mit Garten.'],kuehe:['Der Kuhstall is schöner als meine Küche. Sach dat nich meiner Frau.'],schweine:['Die Schweine wohnen getz besser wie der Werner.'],wassermuehle:['Noch ’n Mahlgang! Frag mich nich, wo der Hebel dafür is.'],
  sonst:['Haste dat ausgebaut? Dat war doch gestern noch kleiner.','Stück für Stück. So hat dein Opa dat auch gemacht. Nur langsamer.']};
 const NIX=['Nix Neues. Dat is auch ma schön.','Ich guck nur. Lass dich nich stören.','Alles wie gestern. Gut so.','Ich such … meine Brille. Ja. Die auf meiner Nase.','Wollt nur sehen, ob die Sonne bei dir auch scheint. Tut se.'];
 const WINTER=['Alles zugeschneit. Da kannste nix falsch machen.','Friert’s dir im Kotten? Nein? Ich frag für ’n Freund. An der Nordsee.'];
 const RUFEN=['Ich komm ja schon! Wo brennt’s?','Dat hört man bis in meine Badewanne!','Ja, ja, ich hör dich! Die Glocke geht noch.','Ich war eh grad am Zaun. Zufällig.'];
 const DA=['So. Da bin ich. Wat gibt et?','Da bin ich. Wo brennt’s?','So, getz lass mich ma gucken.','Bin ja schon da. Dat Knie wollt erst nich.'];
 // So fragt die eigene Figur, reihum und immer in dieselbe Richtung: Was ist als Nächstes dran?
 const FRAG=['Was mach ich als Nächstes?','Ich steh hier so rum. Womit würdest du anfangen?','Was würdest du heute zuerst machen?','Hast du einen Tipp für mich?','Hab ich irgendwas vergessen?','Wo lohnt es sich gerade am meisten?','Was hätte Opa jetzt gemacht?','Ich seh vor lauter Hof den Hof nicht mehr. Was ist dran?'];
 const NEIN=['Getz nich! Ich hab die Suppe auf ’m Herd!','Später! Die Katze sitzt auf mir, da steh ich nich auf!','Geht nich! Meine Frau hat grad gewischt!','Nachher! Ich hab beide Hände voll Kleister!','Eine Stunde noch! Et läuft Fußball!'];
 const GENUCH=['Ich hab dat gehört! Dat ganze Dorf hat dat gehört!','Dein Opa hat dat Ding damals abgeschraubt, und getz weiß ich wieder, warum.'];

 /* ---------- WAS ER EMPFIEHLT ----------  Von oben nach unten: das Dringendste zuerst. Liefert [Satz, Ort] */
 function rat(){const O=P.objs(),t=CORE.now(),hof=O.filter(o=>(o.area||'hof')==='hof'&&o.state==='ok'),reif=hof.filter(o=>o.type==='feld'&&o.crop&&P.prog(o,t)>=1),leer=hof.filter(o=>o.type==='feld'&&!o.crop&&!P.welk(o)),welk=hof.find(o=>o.type==='feld'&&P.welk(o)),S=P.S();
  const hu=hof.find(o=>P.hunger(o)),lief=S.orders.find(r=>r&&r.from&&!P.missing(r.items)),ru=O.filter(o=>o.state==='ruine'&&P.kann(o))[0],tk=S.story.task;
  if(P.free()<4)return['Deine Scheune is voll bis unters Dach. Liefer wat aus oder leg et auf den Hofstand, sonst bleibt die Ernte draußen.',O.find(o=>o.type==='lager')];
  if(welk)return['Da is dir wat verwelkt. Mach dat Feld frei, dann kannste neu säen.',welk];
  if(reif.length)return[reif.length>1?'Da stehen '+zahl(reif.length)+' Felder, die sind reif. Erst ernten, dann reden.':P.name(reif[0].crop)+' is reif. Ernten, bevor et welk wird!',reif[0]];
  if(lief)return['Du hast alles für den Zettel von '+P.wer(lief.from)+' im Lager. Ab ans Brett, dat gibt Taler!',O.find(o=>o.type==='brett')];
  if(hu)return['Deine Tiere haben Hunger. Hol Futter aus der Futtermühle, sonst gibt et nix zu holen.',hu];
  if(leer.length)return[(leer.length>1?zahl(leer.length,1)+' Felder liegen':'Ein Feld liegt')+' leer. Säen kostet fast nix, und wachsen tut et von allein.',leer[0]];
  if(ru)return[P.name(ru)+', dat könntest du getz reparieren. Holz und Taler haste zusammen.',ru];
  if(tk&&!tk.done&&tk.text)return['Du wolltest doch noch wat. Wart … „'+tk.text+'“. Dat war et.',null];
  if(S.energy<12)return['Du siehst müde aus. Ab neun kannste schlafen, oder du backst dir wat Ordentliches.',O.find(o=>o.id==='haus')];
  const au=P.ausbau();if(au)return[P.name(au)+' könntest du ausbauen. Dat lohnt sich immer.',au];
  return[einer('ruhe',['Nix. Läuft doch. Setz dich hin und guck den Hühnern zu.','Weißte wat? Mach ma Pause. Dat is auch Arbeit.','Geh angeln. Da störste keinen. Und mich auch nich.']),null]}
 const zahl=(n,g)=>{const w=['null','ein','zwei','drei','vier','fünf','sechs','sieben','acht','neun','zehn','elf','zwölf'][n]||String(n);return g?w[0].toUpperCase()+w.slice(1):w};

 /* ---------- WAS IST NEU SEIT GESTERN ---------- */
 const guck=o=>(o.area||'hof')==='hof'&&o.state==='ok'&&!/^(weg|hof_heinz)/.test(o.id)&&o.type!=='holz'&&o.type!=='pilze',merk=()=>{const s={};for(const o of P.objs())if(guck(o))s[o.id]=o.stars||1;st().s=s};
 const GROSSE={feld:1,deko:0};
 function neues(){const s=st().s;if(!s)return[];const R=[];for(const o of P.objs()){if(!guck(o))continue;const a=s[o.id],n=o.stars||1,d=/^d_/.test(o.key||o.type);if(a===undefined)R.push([o,0,d?1:o.type==='feld'?2:4]);else if(n>a)R.push([o,1,o.type==='feld'?2:3])}
  // jede Sorte nur einmal, das Wichtigste zuerst
  const k={};return R.sort((a,b)=>b[2]-a[2]).filter(q=>{const t=q[2]===1?'deko':q[0].type;return k[t]?0:k[t]=1})}
 const satz=([o,auf,w])=>{if(auf)return MEHR[o.type]?einer('m_'+o.type,MEHR[o.type]):einer('m',MEHR.sonst);return w===1?einer('deko',NEU.deko):NEU[o.type]?einer('n_'+o.type,NEU[o.type]):einer('sonst',NEU.sonst)};

 /* ---------- TAKT ----------  einmal je Spielschritt, aufgerufen aus game.js */
 const ruhig=()=>!!P.ruhig(),sag=(a,b)=>({who:a,text:b});
 const abst=lv=>lv<6?1:lv<12?3:6;   // so viele Tage liegen mindestens zwischen zwei Besuchen
 function takt(t){if(!an())return;const S=P.S(),h=st();if(S.tut)return;const T=CORE.time(t),tag=T.dayIndex;if(!h.s)merk();
  if(GAME.probe&&!h.gl){if((S.lv>2||S.lv===2&&P.xp()>.55)&&T.h>7&&T.h<12&&ruhig()&&P.frei())glocke();return}
  if(L.length&&P.frei()){const q=L.shift();if(P.objs().includes(q[1]))P.hin(q[0],q[1],q[2]||'Is grad zufällig in der Gegend')}
  if(S.lv<3&&GAME.probe||tag%7===0||h.tag===tag||L.length||T.h<7||T.h>=9.2||!ruhig()||!P.frei())return;
  const w=CORE.weather(tag);if(['regen','gewitter','hagel'].includes(w))return;   // bei dem Wetter bleibt er mit seinem Knie zu Hause
  const N=neues().filter(q=>S.lv<12||q[2]>=3),d=tag-h.tag;if(!(N.length?d>=abst(S.lv):d>=(S.lv<6?3:S.lv<12?7:12)))return;
  kontrolle(N,tag)}
 function kontrolle(N,tag){const h=st();h.tag=tag;h.n++;
  if(h.n===1&&N.length&&!GAME.admin){const o=N[0][0],was=satz(N[0]);merk();P.dirty();P.komm(()=>P.dialog({ort:o.id,lines:[sag('heinz','Moin! Ich war grad zufällig in der Gegend.'),sag('du','Du wohnst nebenan.'),{...sag('heinz','Sach ich doch. Zufällig. '+was),mood:'froh'}]}),'Is grad zufällig in der Gegend');return}
  const O=P.objs(),R=N.slice(0,2).map(q=>[satz(q),q[0]]);
  if(!R.length){const r=rat(),win=CORE.time().season==='winter';if(r[1]&&(r[1].area||'hof')==='hof'&&r[1].state==='ok'&&Math.random()<.6)R.push(r);else{const o=O.filter(q=>guck(q)&&q.type!=='feld')[0]||O.find(guck);if(o)R.push([win&&Math.random()<.5?einer('winter',WINTER):einer('nix',NIX),o])}}
  merk();L=R;P.dirty()}

 /* ---------- GLOCKE ---------- */
 const GX=-1.9,GZ=31.2;
 function glocke(){P.komm(()=>{const h=st();h.gl=1;h.tag=CORE.time().dayIndex;merk();P.dirty();
  P.dialog({lines:[sag('heinz','So. Ich muss getz ma nach Hause, die Katzen haben Hunger. Und meine Frau glaubt langsam, ich wohn hier.'),sag('du','Und wenn ich eine Frage hab?'),sag('heinz','Dann läute. Ich hab die alte Glocke wieder ans Tor geschraubt. Die hört man bis zu mir, und wenn ich Zeit hab, komm ich rüber.'),sag('erzaehler','Unten am Hoftor hängt jetzt Heinz’ Glocke. Tipp sie an, wenn du nicht weiterweißt.')]})},'Hängt die Glocke ans Tor')}
 function haeng(){const h=st();h.gl=1;h.tag=CORE.time().dayIndex;merk();P.dirty()}   // am Ende der Einführung erzählt Heinz selbst davon (story.js)
 /* Für den Film „glocke“ (intro.js): w = Ausschlag der Glocke, k = Ausschlag des Seils, x y z = Glocke noch in Heinz’ Händen. Liefert, wo man das Seil und die Glocke anfasst */
 const kloeppel=(w,k)=>w+Math.max(-.29,Math.min(.29,k-w));let FI=null;function film(q){/* Hält jemand das Seil fest, gibt die Glocke nach, nicht die Hand */if(q&&q.halt)q.w=kloeppel(q.k,q.w);FI=q;if(!q)return null;if(!st().gl)haeng();const c=Math.cos(.12),s=Math.sin(.12),wo=(x,y,z)=>[GX+x*c+z*s,y,GZ-x*s+z*c],k=kloeppel(q.w||0,q.k||0),X=q.x||0,Y=GY+(q.y||0),Z=q.z||0;return{seil:wo(X,Y-.98*Math.cos(k),Z-.98*Math.sin(k)),d:[s*Math.sin(k),Math.cos(k),c*Math.sin(k)],glocke:wo(X,Y-.3,Z),li:[c,0,-s]}}
 function tipp(){if(!an()||!st().gl)return;const S=P.S(),t=CORE.now();if(t<laeut+1500)return;dr=1;uhr=0;LIFE.play('hofglocke');
  if(S.tut)return;if(t>wL2+60000){wL2=t;nr=0}laeut=t;nr++;const h=st(),nein=zwang?'':keineZeit(CORE.time(t)),genuch=nr>3;zwang=0;h.lt=1;P.dirty();
  setTimeout(()=>{if(!P||!an())return;const w=P.tut_();if(w){P.toast(genuch?'Heinz ruft: „'+einer('genug',GENUCH)+'“':w==='kiste'?'Heinz holt gerade seine Kiste ab.':'Heinz ist schon unterwegs.','i-reden');return}
   if(nein){P.toast(nein,'i-reden');return}P.toast('Heinz ruft: „'+einer('ruf',RUFEN)+'“','i-reden');
   P.komm(()=>{const r=rat();P.dialog({lines:genuch?[sag('heinz',einer('genug',GENUCH))]:[sag('heinz',einer('da',DA)),sag('du',einer('frag',FRAG)),{...sag('heinz',r[0]),mood:'froh'}],ort:!genuch&&r[1]?r[1].id:undefined})},'Kommt, weil du geläutet hast',rat()[0])},900)}
 // Hat er Zeit? Nachts, im Dorf und bei Unwetter nicht, und auch sonst hat er alle paar Stunden gerade etwas vor. Beim ersten Läuten kommt er immer
 function keineZeit(T){const h=st();if(P.nah())return'';/* steht sichtbar in der Nähe */if(T.h<6.5||T.h>=21)return'Bei Heinz ist alles dunkel. Er schläft schon.';if(P.wo()!=='hof')return'Keine Antwort. Heinz ist gerade im Dorf.';if(/gewitter|hagel/.test(CORE.weather(T.dayIndex,T.h)))return'Bei dem Wetter geht Heinz nicht vor die Tür.';
  return h.lt&&(T.dayIndex*5+Math.floor(T.h/2)*3)%4===1?'Heinz ruft: „'+einer('nein',NEIN)+'“':''}
 let wL2=0;

 /* ---------- GLOCKE AM TOR: BILD ----------  zwei Eichenpfosten mit kleinem Dach, darunter Heinz’ Messingglocke mit Seil */
 // DH: Das Dach sitzt höher als jede Mütze und jeder Lockenkopf (Jarvis, 27.12.2026), die Glocke hängt darunter an zwei Eisen. GY = Drehpunkt der Glocke
 let K=null;const RING=[],DH=.8,GY=2.06;
 function bau(k){K=k;if(!(GAME.admin||GAME.probe))return;const D=K.A.hof;K.blockR(D,GX,GZ,1.3,.7)}
 function mesh(f){const b=new K.Bd(false);f(b,K.C);const m=new THREE.Mesh(b.geo(),K.W.mats.base);m.castShadow=m.receiveShadow=true;m.raycast=()=>{};return m}
 function bild(){const w=K.SEA==='winter';if(G&&G.sea===K.SEA)return;if(G){K.W.scene.remove(G.g);for(const q of G.m)q.geometry.dispose()}
  const g=new THREE.Group(),EI=[.98,.84,.68];g.position.set(GX,0,GZ);g.rotation.y=.12;
  const fest=mesh((b,C)=>{for(const s of[-1,1]){b.box(.16,1.95+DH,.16,C.wd2,s*.5,0,0,s*.03,EI,.025);b.cyl(.15,.19,.13,C.sn,s*.5,0,0,10,.9);b.boxC(.1,.42,.09,C.wd2,s*.36,1.72+DH,0,0,0,s*.72,[.9,.76,.6],.015)}
    b.boxC(1.38,.13,.14,C.wd2,0,1.94+DH,0,0,0,0,[1.02,.86,.68],.025);
    for(const s of[-1,1])for(let i=0;i<5;i++)for(let r=0;r<2;r++)b.boxC(.3,.045,.24,C.rf,-.58+i*.29+(r?.03:0),2.24+DH-r*.12,s*(.1+r*.17),s*.62,0,(i%2-.5)*.03,[.98+.06*(i%3-1),.92,.88],.012);for(const s of[-1,1])b.cyl(.013,.013,1.94+DH-GY,C.dk,s*.07,GY-.02,0,6,.9);b.boxC(1.5,.06,.13,C.rf,0,2.32+DH,0,0,0,0,[.86,.8,.78],.02);
    if(w)for(const s of[-1,1])b.blob(.3,C.wh,s*.34,2.34+DH,0,1.9,.24,.8,[1.04,1.07,1.12],.05,3+s,2);
    b.orb(.2,C.sn,-.78,.08,.12,1.2,.75,1,.86,10);b.orb(.13,C.sn,.76,.06,.18,1.2,.75,1,.98,10);if(!w){K.tufts(b,-.75,.75,-.25,.1,10,7,.08,.16);K.flowers(b,-.85,-.5,.12,.4,5,4);K.flowers(b,.55,.9,-.1,.3,4,9)}else for(const s of[-1,1])b.blob(.24,C.wh,s*.5,.05,.05,1.6,.4,1.3,[1.02,1.06,1.12],.05,6+s,2)});
  // Drehpunkt der Glocke am Balken; der Schwengel mit dem Seil hängt daran
  const gl=mesh((b,C)=>{const M=[1.42,1.05,.42];b.boxC(.2,.07,.1,C.wd2,0,-.03,0,0,0,0,[.8,.62,.46],.015);b.g(new THREE.LatheGeometry([[.0,-.07],[.05,-.08],[.09,-.12],[.115,-.2],[.13,-.3],[.17,-.38],[.215,-.43],[.205,-.445],[.16,-.4],[.115,-.3],[.09,-.18],[0,-.12]].map(p=>new THREE.Vector2(p[0],p[1])),26),C.st,0,0,0,0,0,0,1,1,1,M);b.g(new THREE.TorusGeometry(.137,.011,7,26),C.st,0,-.31,0,PI/2,0,0,1,1,1,[1.5,1.15,.5])});gl.position.y=GY;
  /* Bastian, 28.12.2026: „das innenteil von der glocke guckt durch die Glocke“. Der Stab war oben breiter unterwegs als die Glocke. Jetzt schaut nur noch unten die Kugel heraus, und kloeppel() lässt sie höchstens bis an den Rand schlagen */
  const kl=mesh((b,C)=>{b.cyl(.012,.012,.13,C.dk,0,-.44,0,6,.7);b.orb(.045,C.dk,0,-.46,0,1,1.1,1,.8,10);b.cyl(.011,.011,.52,C.wd2,0,-1.0,0,6,[1.35,1.12,.78]);b.orb(.035,C.wd2,0,-1.02,0,1,1.3,1,[1.3,1.05,.72],8)});kl.position.y=GY;
  g.add(fest,gl,kl);const h=new THREE.Mesh(new THREE.BoxGeometry(2,2.7+DH,1.5));h.material.visible=false;h.position.y=1.3+DH/2;g.add(h);K.W.scene.add(g);K.W.addPickable(h,'glocke');G={g,gl,kl,h,m:[fest,gl,kl],sea:K.SEA}}
 function update(dt,area){if(!K||!an()||!K.W.addPickable)return;const da=area==='hof'&&!!st().gl;if(!da){if(G)G.g.visible=false;if(G)G.h.position.y=-60;return}bild();G.g.visible=true;G.h.position.y=1.3+DH/2;
  if(FI){const q=FI;G.gl.rotation.x=q.w||0;G.kl.rotation.x=kloeppel(q.w||0,q.k||0);for(const m of[G.gl,G.kl])m.position.set(q.x||0,GY+(q.y||0),q.z||0);return}G.gl.position.set(0,GY,0);G.kl.position.set(0,GY,0);
  if(dr>.004){uhr+=dt;dr*=Math.exp(-.95*dt);const s=Math.sin(uhr*6.4);G.gl.rotation.x=.62*dr*s;G.kl.rotation.x=kloeppel(.62*dr*s,.62*dr*s+.4*dr*Math.sin(uhr*6.4+1.3));if(TUN._k)try{TUN._k().K.wach(60)}catch(e){}}else if(G.gl.rotation.x){dr=0;G.gl.rotation.x=G.kl.rotation.x=0}}
 const test={kontrolle(){L=[];const N=neues();kontrolle(N.length?N:P.objs().filter(o=>guck(o)&&o.type!=='feld').sort(()=>Math.random()-.5).slice(0,2).map(o=>[o,0,/^d_/.test(o.key||o.type)?1:4]),CORE.time().dayIndex);return'Heinz ist grad zufällig in der Gegend. Er kommt gleich um die Ecke.'},glocke(){st().gl=1;zwang=1;laeut=0;try{WORLD.focus(GX,GZ)}catch(e){}tipp();return''}};
 return{start,spiel,an,takt,tipp,haeng,film,bau,update,rat,test,ort:[GX,GZ],_dbg:{dach:()=>G&&G.g.visible?G.m[0]:null,hin:(a,b,c)=>P.hin(a,b,c),st,neues,satz,kontrolle,glocke,keineZeit,merk,get L(){return L},NEU,MEHR}}})();
