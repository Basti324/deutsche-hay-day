/* ===== ZAHLEN UND PROBE =====
   MAIS, AUSBAU und ZAHLEN gelten in allen Versionen (ZAHLEN von Bastian am 25.12.2026 übernommen). PROBE gilt nur im „Neuen Anfang (Probe)“:
   zehn Gerichte, fünf Fische, Herz-Sätze und Nachwahl warten dort noch auf sein Urteil.
   Geprüft mit einer Simulation, die mit der echten Spiellogik von Level 1 bis 30 spielt. */
/* Mais (Idee von Bastian): seit 25.12.2026 die zweite Feldfrucht, ab Level 3. Danach alle zwei Level eine weitere: Möhren 5, Kartoffeln 7, Grünkohl 9.
   Preise und Wachstumszeiten sind mitgewandert: Was später kommt, wächst länger und bringt mehr */
const MAIS=(D,lv=3)=>{if(D.crops.mais)return;D.items.mais={name:'Mais',one:'Maiskolben',many:'Mais',price:[3,5],xp:1,art:'der',src:'Feld'};D.order.splice(1,0,'mais');
 D.crops.mais={item:'mais',title:'Maisfeld',seed:2,lv,grow:120,yield:3,energy:1,xp:3,stages:['Frisch eingesät','Der Mais schießt in die Höhe','Die Kolben setzen an'],ripe:'Der Mais ist reif',color:0xf0bd35};D.orderQty.mais=[2,5];
 for(const[k,n]of[['heinz',2],['jupp',2],['marlies',1]])D.orderWants[k].mais=n;
 const alt={...D.crops};for(const k in D.crops)delete D.crops[k];for(const k of Object.keys(alt).sort((a,b)=>alt[a].lv-alt[b].lv))D.crops[k]=alt[k]};
/* ---------- AUSBAU: was jede Stufe kostet (gilt in allen Versionen; „erst benutzen“ ist seit 26.12.2026 weg, dafür gibt es Sterne, siehe game.js) ----------
   [Level, Taler, Holz, Steine, Bauzeit in Minuten]. Jedes Gebäude kostet anders, je nachdem woraus es gebaut ist,
   und schon Stufe 2 braucht Holz und Steine. */
const AUSBAU=D=>{const T={
  feld:    [[3,30,3,2,1],[6,130,5,3,4],[10,420,8,6,15],[15,1200,12,12,45]],                      // Bretterrahmen, wenig Material
  huehner: [[4,80,6,2,2],[7,260,11,4,8],[11,850,18,8,30],[15,2400,28,12,90]],                    // Holzstall
  kuehe:   [[6,190,9,4,5],[9,560,15,8,15],[13,1800,24,14,60],[17,4600,36,22,150]],                // großer Holzstall auf Steinsockel
  schweine:[[8,260,6,7,8],[11,800,10,14,30],[15,2300,16,24,90],[19,6000,24,38,240]],              // gemauert, darum mehr Steine
  trueffel:[[23,6000,26,24,360],[27,12000,38,40,600]],
  angel:   [[5,70,7,2,3],[8,230,13,3,10],[12,780,21,5,40],[16,2300,32,8,120]],                    // Steg, fast nur Holz
  ofen:    [[6,210,3,8,5],[9,620,6,15,15],[12,1750,11,25,45],[16,4900,18,40,120]],                // Ofen aus Stein
  futtermuehle:[[4,110,5,4,3],[6,320,10,5,10],[13,1500,20,12,45],[17,4500,30,20,120]],            // unten Klinker, oben Holz. Jede Stufe bringt eine Futtersorte, rechtzeitig vor dem Tier
  brett:   [[2,30,4,1,1],[6,150,8,2,5],[10,620,14,4,20],[14,2300,24,7,60]],
  stand:   [[6,150,6,3,5],[9,480,11,5,15],[12,1600,18,9,45],[16,4400,28,16,120]],
  lager:   [[3,60,5,2,1],[5,160,9,3,4],[8,430,15,6,12],[11,1050,23,10,30],[14,2300,32,14,60],[17,4600,44,20,150],[20,7600,56,28,240],[23,12500,72,38,360],[26,19000,92,50,600]],
  haus:    [[5,220,6,6,4],[9,780,11,12,20],[13,2700,18,22,90],[18,8200,28,36,240]]};
 for(const k in T){const U=(D.types[k]||{}).up;if(U)D.types[k].up=T[k].slice(0,Math.max(U.length,1)).map(([lv,taler,holz,stein,m],i)=>({...(U[i]||U[U.length-1]),lv,taler,items:{holz,stein},zeit:m*60,n:0}))}
 D.ausbauNeu=true};
/* SANFTER START (Probe, Bastian am 27.12.2026: „Was man ab Level 2 freischaltet ist übringens alles zuviel das ist völlig unveerhältnismäßig für den Start“).
   Level 2 bringt nur noch Hühnerhof, Huhn und den ersten Ausbau. Der Brunnen gehört zur Einführung (Level 1), der Rest rückt auf Level 3 bis 6. Wird als Letztes angewandt, weil manches erst andere Dateien eintragen */
const SANFT=D=>{const it={};for(const c of D.shop)for(const i of c.items)it[i.key]=i;const L=(k,o)=>it[k]&&Object.assign(it[k],o);
 D.koerner=1;D.repair.brunnen.lv=1;D.next[1]=28;L('feld',{max:[[1,2],[4,3],[6,4],[9,5],[14,6]]});L('w_axt',{lv:3,max:[[3,3]]});L('futtermuehle',{lv:4,max:[[4,(it.futtermuehle&&it.futtermuehle.max||[[2,1]])[0][1]]]});
 if(D.types.futtermuehle&&D.types.futtermuehle.up){const u=D.types.futtermuehle.up;if(u[0].lv<5)u[0].lv=5}
 L('d_bank',{lv:3});L('d_heu',{lv:5});L('d_lavendel',{lv:6});D.levelExtra={3:['Im Shop: Werkzeug, höchstens drei am Tag']};
 const p=D.plan&&D.plan.find(q=>q[0]===2);if(p)p[1]='Hühnerhof, die ersten Hühner und die Axt von Heinz'};
/* ---------- ZAHLEN: Preise, Bauzeiten, Erfahrung, Werkzeug, alternde Obstbäume ---------- */
const ZAHLEN=D=>{
 const min=60,std=3600;
 // Weniger Felder, dafür bringt jede Stufe deutlich mehr (Weizen je Ernte: 4, 6, 7, 8, 10)
 D.types.feld.add=[0,2,3,4,6];['+2 Ertrag','+1 Ertrag, 15 % schneller','+1 Ertrag','+2 Ertrag, 30 % schneller'].forEach((e,i)=>{D.types.feld.up[i]={...D.types.feld.up[i],eff:e}});
  // Erfahrung fürs Bauen richtet sich nach dem Preis: großer Ausbau, große Belohnung
 D.upXp=taler=>Math.round(1.3*Math.sqrt(taler));


 // ---------- Reparaturen ----------
 Object.assign(D.repair.stand,{lv:4,taler:80,items:{holz:6},time:90,xp:15});
 Object.assign(D.repair.bruecke,{lv:3,taler:60,items:{holz:6},time:90,xp:12});
 Object.assign(D.repair.angel,{lv:3,taler:40,items:{holz:4},time:60,xp:10});
 Object.assign(D.repair.brunnen,{lv:2,taler:0,items:{stein:5,holz:4},time:60,xp:12});
 Object.assign(D.repair.hundehuette,{lv:5,taler:120,items:{holz:8},time:120,xp:18});

 // ---------- Laden: Preis, Aufpreis je Stück (wachs = Faktor), Höchstzahlen ----------
 const it={};for(const c of D.shop)for(const i of c.items)it[i.key]=i;
 const L=(k,o)=>Object.assign(it[k],o);
 L('huehner',{lv:2,price:60,step:440,max:[[2,1],[10,2]],xp:10,time:90});
 L('kuehe',{lv:5,price:250,step:1150,max:[[5,1],[13,2]],xp:22,time:4*min});
 L('schweine',{lv:7,price:450,step:1750,max:[[7,1],[15,2]],xp:30,time:8*min});
 L('trueffel',{lv:20,price:5000,max:[[20,1]],xp:120,time:4*std});
 L('t_huhn',{price:15,step:12});L('t_kuh',{lv:5,price:70,step:45});L('t_schwein',{lv:7,price:120,step:75});L('t_trueffel',{price:2500,step:1500,xp:50});
 L('feld',{price:35,step:0,wachs:1.42,max:[[1,2],[2,3],[5,4],[9,5],[14,6]],xp:3,desc:'Ein leeres Feld. Nach jeder Ernte säst du neu. Ein ausgebautes Feld bringt viel mehr als ein zweites.'});
 L('apfel',{lv:4,price:80,step:70,max:[[4,1],[8,2],[12,3],[16,4]],xp:6});
 L('hasel',{lv:9,price:180,step:140,max:[[9,1],[13,2],[17,3]],xp:9});
 L('kirsche',{lv:11,price:300,step:220,max:[[11,1],[14,2],[18,3]],xp:12});
 L('ofen',{lv:4,price:220,step:1400,max:[[4,1],[12,2]],xp:20,time:3*min});
 L('d_bank',{lv:2});L('d_heu',{lv:3});L('d_lavendel',{lv:4});L('d_laterne',{lv:5});L('d_vogelhaus',{lv:6});L('d_geraet',{lv:8});L('d_sitz',{lv:10});L('d_karre',{lv:14});
 // Werkzeug ist teuer und knapp: höchstens drei Stück am echten Tag, alle Sorten zusammen (D.wild.zeugTag).
 // Holz und Steine gibt es im Shop nicht. Sie kommen vom Fällen, aus dem Wald und vom Acker, später aus der Mine und dem Fachgeschäft im Dorf
 D.shop.push({cat:'zeug',name:'Werkzeug',items:[
  {key:'w_axt',zeug:'axt',name:'Axt',price:60,lv:2,max:[[2,3]],desc:'Für Gestrüpp, Baumstümpfe und umgefallene Stämme. Hält einmal.'},
  {key:'w_spitzhacke',zeug:'spitzhacke',name:'Spitzhacke',price:110,lv:4,max:[[4,3]],desc:'Zerschlägt Steine und Felsen. Du bekommst Steine zum Bauen.'},
  {key:'w_saege',zeug:'saege',name:'Säge',price:110,lv:3,max:[[3,3]],desc:'Für alle Bäume, die noch stehen, und für den alten Schuppen. Hält einmal.'},
  {key:'w_schaufel',zeug:'schaufel',name:'Schaufel',price:240,lv:6,max:[[6,3]],desc:'Schüttet Tümpel und zugewachsene Seen zu.'}]});

 // ---------- Felder, Wald, Werkzeugfunde ----------
 Object.assign(D.crops.moehre,{lv:5,seed:3,grow:180,xp:4});Object.assign(D.crops.kartoffel,{lv:7,seed:4,grow:240,xp:5});Object.assign(D.crops.gruenkohl,{lv:9,seed:6,grow:360,xp:6});
 D.items.moehre.price=[3,6];D.items.kartoffel.price=[4,7];D.items.gruenkohl.price=[7,10];
 {const T=D.daily.flat();for(const[k,lv]of[['moehre',5],['gruenkohl',9]])T.find(q=>q.c===k).lv=lv;D.daily[1].splice(1,0,{c:'mais',icon:'mais',text:'Ernte {n} Mais',goal:lv=>6+lv,lv:3,need:'mais'})}
 D.types.holz.yield=3;D.types.holz.energy=2;D.types.holz.mehr=[2,3,5,8,11,14,17,20];   // ab diesen Leveln je 1 Holz mehr. Seit es im Shop kein Holz mehr gibt, muss der Wald reichen
 // Neues Level: eine neue Werkzeugsorte bringt gleich zwei davon, sonst gibt es eins, jedes fünfte Level drei. Funde beim Ernten: etwa jede zwanzigste Ernte, spätestens die achtzehnte
 Object.assign(D.wild,{zeugLevel:(lv,neu)=>neu?2:lv%5===0?3:1,zeugFund:.05,zeugPech:18,zeugVoll:6,zeugTag:3});


 // ---------- Level: Belohnung und Erfahrung ----------
 D.alt={ernten:12,grau:8};   // selbst gekaufte Obstbäume und Sträucher: nach 12 Ernten ist Schluss, ab der 8. sieht man das Alter
 D.next.splice(0,D.next.length,0,12,50,105,170,240,315,400,490,585,690);   // Level 2 bis 7 dauern etwas länger, damit die Geschichte Schritt hält
 D.levelReward=lv=>({taler:20+lv*10,energie:15});
 D.levelExtra={2:['Im Shop: Werkzeug, höchstens drei am Tag']};
 D.plan=[[1,'Kotten, Beet, Scheune und Auftragsbrett'],[2,'Hühnerhof, das Dorf und dein erstes Werkzeug'],[3,'Mais, die Brücke, der Angelsteg und die Säge'],[4,'Backhaus, Futtermühle, Hofstand, Apfelbaum und die Spitzhacke'],[5,'Möhren, Kuhweide, Hund, Butterkuchen und Martinas Bäckerei'],[6,'Apfelkuchen und die Schaufel'],[7,'Kartoffeln und Schweinestall'],[8,'Das Gasthaus „Zur Linde“'],[9,'Grünkohl, Haselnuss und die Ladestelle'],[10,'Zweiter Hühnerhof'],[11,'Kirschbaum'],[12,'Zweites Backhaus'],[13,'Zweite Kuhweide'],[14,'Das sechste Feld'],[15,'Zweiter Schweinestall'],[16,'Kürbis'],[20,'Trüffelschweine'],[23,'Ausbau für die Trüffelschweine'],[26,'Letzte Stufe der Scheune']];

 // ---------- Aufträge (Größen und goldener Zettel: data.js) ----------
 D.orderMinLv={pilze:3,brombeeren:2,holz:8,fisch:3,trueffel:20};
 D.orderFirst=[{from:'aenne',items:{weizen:4}},{from:'heinz',items:{brombeeren:3}},{from:'aenne',items:{weizen:3,brombeeren:2}}];

 // ---------- Diamanten: Überspringen wird je Minute billiger, je länger es dauert ----------
 D.gemZeit=s=>s<=30?1:Math.max(1,Math.round(Math.pow(s/60,.75)));
};
// Welches Gebäck ab welcher Backhaus-Stufe geht (Testhof und Probe, Bastian 29.12.2026: auf Stufe 1 darf nicht alles frei sein)
const BACKSTUFEN=D=>{const S={brot:1,butterkuchen:2,apfelkuchen:3};for(const k in S)D.recipes[k].st=S[k]};
const PROBE=D=>{
 const min=60,std=3600;
['Neu: Butterkuchen, 10 % schneller','Neu: Apfelkuchen, 20 % schneller','Neu: Nuss-Stuten, +1 Stück je Backgang','40 % schneller'].forEach((e,i)=>{D.types.ofen.up[i].eff=e});
 // ---------- Neue Rezepte aus Waren, die es schon gibt ----------
 const W=(k,name,one,many,art,price,xp)=>{D.items[k]={name,one,many,price,xp,art,src:'Backhaus'};D.order.push(k)};
 W('marmelade','Brombeermarmelade','Glas Brombeermarmelade','Gläser Brombeermarmelade','das',[24,34],6);
 W('pickert','Reibekuchen','Portion Reibekuchen','Portionen Reibekuchen','die',[24,34],6);
 W('raeucherfisch','Räucherforellen','Räucherforelle','Räucherforellen','die',[38,52],9);
 W('stuten','Nuss-Stuten','Nuss-Stuten','Nuss-Stuten','der',[44,58],10);
 W('fruehstueck','Bauernfrühstück','Bauernfrühstück','Portionen Bauernfrühstück','das',[52,68],12);
 W('rotegruetze','Rote Grütze','Schale Rote Grütze','Schalen Rote Grütze','die',[48,64],11);
 W('apfelmus','Apfelmus','Glas Apfelmus','Gläser Apfelmus','das',[34,46],8);
 W('brotzeit','Westfälische Brotzeit','Brotzeit','Brotzeiten','die',[74,96],16);
 W('kaffeetafel','Kaffeetafel','Kaffeetafel','Kaffeetafeln','die',[125,160],26);D.order.pop();   // gestrichen (Bastian, 28.12.2026): nur noch für alte Spielstände, die noch eine im Vorrat haben
 W('festtafel','Festtafel','Festtafel','Festtafeln','die',[190,240],38);
 // ---------- Fünf Fische: was beißt, hängt von Jahreszeit und Uhrzeit ab ----------
 const F=(k,name,one,art,price,xp)=>{D.items[k]={name,one,many:name,price,xp,art,src:'Bach'};D.order.push(k)};
 F('barsch','Barsche','Barsch','der',[16,22],4);F('karpfen','Karpfen','Karpfen','der',[20,28],5);F('aal','Aale','Aal','der',[28,38],6);F('hecht','Hechte','Hecht','der',[40,54],9);
 // w = wie oft im Vergleich, von/bis = Uhrzeit (über Mitternacht möglich), jahr = Jahreszeiten, wann = Satz für die Karte
 D.fische=[{k:'fisch',w:10,xp:4,lv:1},
  {k:'barsch',w:7,xp:6,lv:4,von:9,bis:19,jahr:['fruehling','sommer']},
  {k:'karpfen',w:6,xp:7,lv:6,von:6,bis:20,jahr:['herbst','winter']},
  {k:'aal',w:9,xp:9,lv:8,von:20,bis:5},
  {k:'hecht',w:3,xp:14,lv:10,von:5,bis:10}];
 // Neues Herz: Jeder sagt etwas Eigenes (Herz 1 bis 5)
 D.herzSatz={
  heinz:['Da. Nich drüber reden. Einfach nehmen.','Meine Frau sacht, ich red nur noch von dir. Hier, damit dat Gerede wat gebracht hat.','Wenn wat is: Ich wohn gleich nebenan. Wenn nix is, auch.','Dein Opa hätte jetzt genickt. Mehr nicht. Aber dat war bei ihm viel.','Setz dich. Musst nix sagen. Dat is ja dat Schöne.'],
  aenne:['Hier, Schätzken. Und iss dabei wat, du bis ja nur Haut und Knochen.','Ich hab ’n bisken zu viel gemacht. Absichtlich.','Für dich leg ich immer wat zur Seite. Sach dat nicht dem Heinz.','Du gehörst getz dazu, Schätzken. Kündigen is nich.','Wenn ich ’n Kind gehabt hätte, dat wär auch so spät aufgestanden.'],
  jupp:['Geht aufs Haus. Also auf meins. Dat andere hat zu.','Du hörst dir meine Witze an. Dat muss belohnt werden.','Dein Hocker steht bei mir immer am Fenster. Der wackelt, aber er is deiner.','Dir würd ich sogar anschreiben lassen. Dat war dat letzte Mal neunzehnhundertachtundachtzig.','So. Und getz erzähl ich dir mal ’ne wahre Geschichte. Is ausnahmsweise kein Witz.'],
  marlies:['Für dich. Fleiß wird bei mir benotet: sehr gut.','Die Kinder haben dir ein Bild gemalt. Der große Punkt ist der Hof. Der kleine Punkt bist du.','Ich habe dich im Klassenbuch eingetragen. Unter „unentbehrlich“.','Ich sage das selten, und nie vor der Klasse: Ich bin stolz auf dich.','Du darfst mich ab heute Sabine nennen. Ja, das tust du längst. Jetzt ist es amtlich.'],
  alfons:['Im Namen der Gemeinde. Die Gemeinde bin grad nur ich.','Dafür gibt et kein Formular. Darum kriegst du et einfach so.','Ich hab dich lobend erwähnt. Im Protokoll. Dat liest keiner, aber et steht drin.','Wenn alle so wären wie du, hätt ich nix mehr zu tun. Dat wär schön.','Neunzehn Jahre Amt, und dat hier is der erste Stempel, der mir Spaß macht.']};
 D.nachwahl=10;    // Wahl verloren: nach 10 Spieltagen (4 echte Stunden) wird noch einmal gewählt, nicht erst nach einem Spieljahr
 D.stiefel=.04;   // ab und zu hängt ein alter Gummistiefel am Haken
 const R=(k,name,lv,zu,zeit,energy,xp,busy,ready)=>{D.recipes[k]={item:k,name,lv,in:zu,out:1,time:zeit,energy,xp,busy,ready}};
 // Gebäck hängt an der Stufe des Backhauses (st). Alles aus Pfanne, Topf und Rauch hängt nur am Level und zieht später in die Sommerküche um
 D.recipes.butterkuchen.lv=6;D.recipes.apfelkuchen.lv=9;BACKSTUFEN(D);
 R('marmelade','Brombeermarmelade',6,{brombeeren:4},5*min,1,9,'Die Marmelade köchelt','Die Marmelade ist fertig – im ganzen Hof riecht es nach Sommer!');
 R('pickert','Reibekuchen',9,{kartoffel:4,ei:1},5*min,1,10,'Die Reibekuchen brutzeln','Die Reibekuchen sind goldbraun!');
 R('raeucherfisch','Räucherforelle',10,{fisch:2,holz:1},10*min,1,14,'Die Forellen hängen im Rauch','Die Räucherforelle ist fertig!');
 R('stuten','Nuss-Stuten',11,{weizen:4,milch:2,haselnuss:2},12*min,2,16,'Der Stuten geht auf','Der Nuss-Stuten ist fertig!');
 R('fruehstueck','Bauernfrühstück',12,{brot:1,ei:3,speck:1},8*min,2,18,'Das Bauernfrühstück brutzelt','Das Bauernfrühstück ist fertig!');
 R('rotegruetze','Rote Grütze',13,{kirschen:3,brombeeren:3},15*min,2,18,'Die Rote Grütze kocht ein','Die Rote Grütze ist fertig!');
 R('apfelmus','Apfelmus',14,{apfel:5},12*min,1,13,'Die Äpfel köcheln','Das Apfelmus ist fertig!');
 R('brotzeit','Westfälische Brotzeit',15,{brot:2,speck:2},10*min,2,24,'Die Brotzeit wird hergerichtet','Die Brotzeit ist fertig!');
 R('festtafel','Festtafel',19,{bratkartoffeln:1,raeucherfisch:1,rotegruetze:1},40*min,3,55,'Die Festtafel wird angerichtet','Die Festtafel ist fertig!');

 Object.assign(D.recipes.stuten,{lv:12,st:4});

 // ---------- Level: Belohnung und Erfahrung ----------
 D.levelExtra={2:['Im Shop: Werkzeug, höchstens drei am Tag']};

 D.plan=[[1,'Kotten, Beet, Scheune und Auftragsbrett'],[2,'Hühnerhof und dein erstes Werkzeug'],[3,'Mais, das Dorf, die Brücke, der Angelsteg, das Hofschild und die Säge'],[4,'Backhaus, Futtermühle, Hofstand, Apfelbaum und die Spitzhacke'],[5,'Möhren, Kuhweide, Hofmolkerei, Hund, Martinas Bäckerei, große Bäume und der alte Schuppen'],[6,'Marmelade, Butterkuchen (Backhaus Stufe 2), die Wassermühle und die Schaufel'],[7,'Kartoffeln und Schweinestall'],[8,'Das Gasthaus „Zur Linde“ und die Hofküche'],[9,'Grünkohl, Apfelkuchen (Backhaus Stufe 3), Haselnuss, Reibekuchen, Ladestelle'],[10,'Räucherforelle, Rastplatz, zweiter Hühnerhof'],[11,'Kirschbaum, Ententeich und die ersten Enten'],[12,'Nuss-Stuten (Backhaus Stufe 4), Korbhaus, Schützenplatz, zweites Backhaus, Bauernfrühstück'],[13,'Rote Grütze, Weinstock und zweite Kuhweide'],[14,'Apfelmus, Kelterei und das sechste Feld'],[15,'Westfälische Brotzeit, zweiter Schweinestall, Schützenfest'],[19,'Festtafel'],[20,'Trüffelschweine'],[23,'Ausbau für die Trüffelschweine'],[26,'Letzte Stufe der Scheune']];

 // ---------- Aufträge (Größen und goldener Zettel: data.js) ----------
 D.orderWants={heinz:{kartoffel:3,weizen:2,holz:1,milch:2,brot:2,moehre:1,fisch:1,speck:2,mais:2,pickert:2,raeucherfisch:1,fruehstueck:3,brotzeit:3},
  aenne:{weizen:3,ei:3,milch:2,apfel:2,haselnuss:1,brombeeren:1,kirschen:2,marmelade:2,stuten:1,apfelmus:2},
  jupp:{kartoffel:2,gruenkohl:3,pilze:2,fisch:2,brot:1,moehre:2,weizen:1,speck:2,trueffel:1,mais:1,bratkartoffeln:3,raeucherfisch:3,pickert:2,festtafel:3},
  marlies:{apfel:2,moehre:2,brombeeren:2,haselnuss:2,apfelkuchen:3,ei:1,kirschen:2,weizen:1,marmelade:2,rotegruetze:3,butterkuchen:2,stuten:2},
  alfons:{apfel:2,kartoffel:2,brot:2,fisch:1,ei:1,kirschen:1,apfelkuchen:1,gruenkohl:1}};
 Object.assign(D.orderQty,{butterkuchen:[1,1],bratkartoffeln:[1,1]});for(const k of['marmelade','pickert','raeucherfisch','stuten','fruehstueck','rotegruetze','apfelmus','brotzeit','festtafel'])D.orderQty[k]=[1,1];

 MAIS(D);

};
/* ---------- REIHE: Bastians Reihenfolge vom 31.12.2026 (Testhof und Probe) ----------
   Ein Gebäude je Level: Futtermühle und Hühnerhof 2, Wassermühle 3, Backhaus 4, Hundehütte 5, Hofstand 6, Kuhweide 7, Hofmolkerei 8, Rastplatz 9, Schweinestall 10, Fischerhütte 11,
   Küche im Kotten 12, Hofküche 13, Ladestelle 14, Brücke 15, Ententeich 16, Korbhaus 17, Kelterei 18, Trüffelschweinehof 20. Was es nur im Testhof und in der Probe gibt, trägt sein Level selbst
   (hofkueche.js, werkhaus.js, muehle.js, teich.js, rast.js, rezept.js). Hier steht, was auch das normale Spiel kennt und dort anders bleibt. Wird als Letztes angewandt */
const REIHE=D=>{const it={};for(const c of D.shop)for(const i of c.items)it[i.key]=i;const L=(k,o)=>it[k]&&Object.assign(it[k],o),up=(k,A)=>{const U=(D.types[k]||{}).up;if(U)A.forEach((lv,i)=>{if(U[i])U[i].lv=lv})};
 // Felder: Mais, Möhren, Grünkohl, Kartoffeln, Zwiebeln, Kürbis, Erdbeeren. Kartoffeln kommen zusammen mit den Schweinen, die brauchen sie im Futter
 for(const[k,lv]of[['mais',3],['moehre',5],['gruenkohl',9],['kartoffel',10],['zwiebel',13],['kuerbis',16],['erdbeere',18],['porree',20]])if(D.crops[k])D.crops[k].lv=lv;
 Object.assign(D.crops.gruenkohl,{grow:300,xp:5});Object.assign(D.crops.kartoffel,{grow:330,xp:6});D.items.gruenkohl.price=[6,9];D.items.kartoffel.price=[7,10];
 {const a={...D.crops};for(const k in D.crops)delete D.crops[k];for(const k of Object.keys(a).sort((x,y)=>a[x].lv-a[y].lv))D.crops[k]=a[k]}
 L('futtermuehle',{lv:2,max:[[2,1]]});L('kuehe',{lv:7,max:[[7,1],[13,2]]});L('t_kuh',{lv:7});L('schweine',{lv:10,max:[[10,1],[15,2]]});L('t_schwein',{lv:10});
 L('apfel',{lv:6,max:[[6,1],[9,2],[12,3],[16,4]]});L('hasel',{lv:14,max:[[14,1],[16,2],[18,3]]});L('kirsche',{lv:16,max:[[16,1],[18,2],[20,3]]});
 Object.assign(D.repair.stand,{lv:6});Object.assign(D.repair.angel,{lv:11,taler:320,items:{holz:14,stein:4},time:300,xp:34});Object.assign(D.repair.bruecke,{lv:15,taler:900,items:{holz:28,stein:12},time:900,xp:60});if(D.repair.ladestelle)D.repair.ladestelle.lv=14;
 up('kuehe',[8,11,14,18]);up('schweine',[11,14,17,21]);up('angel',[12,14,16,19]);up('stand',[7,9,12,16]);up('ofen',[7,9,15,18]);up('futtermuehle',[7,10,20,22]);
 if(D.types.ofen.up[2])D.types.ofen.up[2].eff='Neu: Nuss-Stuten, ab Level 17 auch Struwen, +1 Stück je Backgang';
 for(const[k,lv,st]of[['brot',4,1],['butterkuchen',7,2],['apfelkuchen',9,3],['stuten',15,4]])if(D.recipes[k])Object.assign(D.recipes[k],{lv,st});
 // Nicht ausgewählt, also erst mal nicht im Spiel. Was in alten Spielständen noch im Ofen oder in der Scheune liegt, bleibt
 const WEG=['marmelade','raeucherfisch','rotegruetze','apfelmus','brotzeit','kaffeetafel','festtafel','pumpernickel','griesskuchen','bratforelle','schrot'];
 D.weg=Object.fromEntries(WEG.map(k=>[k,1]));
 for(const k of[...WEG,'pickert','fruehstueck'])if(D.recipes[k])D.recipes[k].hk=1;
 for(const k of WEG){for(const n in D.orderWants)delete D.orderWants[n][k];delete D.orderQty[k];const i=D.order.indexOf(k);if(i>=0)D.order.splice(i,1)}
 {const T=D.daily.flat();for(const[k,lv]of[['milch',7],['obst',6],['speck',10],['fisch',11],['gruenkohl',9],['backen',4],['stand',6]]){const q=T.find(x=>x.c===k);if(q)q.lv=lv}}
 Object.assign(D.orderMinLv,{fisch:11});
 D.levelExtra={3:['Im Shop: Werkzeug, höchstens drei am Tag'],12:['Die Küche im Kotten: dein eigenes Rezept']};
 D.plan=[[1,'Kotten, Beet, Scheune und Auftragsbrett'],[2,'Futtermühle, Hühnerhof und die ersten Hühner'],[3,'Mais, die Wassermühle, das Dorf, das Hofschild und die Säge'],[4,'Backhaus mit Brot und die Spitzhacke'],[5,'Möhren, die Hundehütte, Martinas Bäckerei, große Bäume und der alte Schuppen'],[6,'Hofstand, Apfelbaum und die Schaufel'],[7,'Kuhweide und Butterkuchen (Backhaus Stufe 2)'],[8,'Hofmolkerei mit Butter und das Gasthaus „Zur Linde“'],[9,'Rastplatz, Grünkohl und Apfelkuchen (Backhaus Stufe 3)'],[10,'Schweinestall, Kartoffeln, Sahne (Hofmolkerei Stufe 2) und zweiter Hühnerhof'],[11,'Fischerhütte mit Angelsteg'],[12,'Die Küche im Kotten, Opa und Oma zu Besuch, zweites Backhaus'],[13,'Hofküche mit Grünkohl und Pilzpfanne, Zwiebeln und zweite Kuhweide'],[14,'Ladestelle, Haselnussstrauch, Reibekuchen (Hofküche Stufe 2), Käse (Hofmolkerei Stufe 3) und das sechste Feld'],[15,'Die Brücke, Bratkartoffeln, Nuss-Stuten (Backhaus Stufe 4) und zweiter Schweinestall'],[16,'Ententeich mit den ersten Enten, Kirschbaum, Kürbis und Quark'],[17,'Korbhaus, Struwen und Kürbissuppe (Hofküche Stufe 3)'],[18,'Kelterei, Weinstock und Erdbeeren'],[19,'Bauernfrühstück und Kartoffelkorb'],[20,'Trüffelschweine und Rosinen (Kelterei Stufe 2)'],[22,'Hundekorb (Korbhaus Stufe 3)'],[23,'Wein (Kelterei Stufe 3) und Ausbau für die Trüffelschweine'],[26,'Letzte Stufe der Scheune']]};
