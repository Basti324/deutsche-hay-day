/* ===== PROBE: neue Zahlen für „Neuer Anfang (Probe)“ (Nacht auf den 24.12.2026) =====
   Alles hier ist ein Vorschlag und gilt nur in der Probe. Nach der Abnahme wandern die Werte in data.js und diese Datei verschwindet.
   Geprüft mit einer Simulation, die mit der echten Spiellogik von Level 1 bis 30 spielt. */
/* Mais (Idee von Bastian): in der Probe ab Level 14, im Testhof sofort zum Anschauen. Level, Preis und Wachstumszeit sind ein Vorschlag */
const MAIS=(D,lv=14)=>{if(D.crops.mais)return;D.items.mais={name:'Mais',one:'Maiskolben',many:'Mais',price:[9,13],xp:2,art:'der',src:'Feld'};D.order.splice(4,0,'mais');
 D.crops.mais={item:'mais',title:'Maisfeld',seed:8,lv,grow:480,yield:3,energy:2,xp:7,stages:['Frisch eingesät','Der Mais schießt in die Höhe','Die Kolben setzen an'],ripe:'Der Mais ist reif',color:0xf0bd35};D.orderQty.mais=[2,3];
 for(const[k,n]of[['heinz',2],['jupp',2],['marlies',1]])D.orderWants[k].mais=n};
/* ---------- AUSBAU: erst benutzen, dann bauen (24.12.2026, von Bastian zum Ausprobieren in den Testhof gewünscht) ----------
   [Level, Taler, Holz, Steine, Bauzeit in Minuten, wie oft vorher benutzt (insgesamt)]. Jedes Gebäude kostet anders, je nachdem woraus es gebaut ist,
   und schon Stufe 2 braucht Holz und Steine. Kotten und Scheune muss man nicht benutzen: Die baut man, weil Platz oder Energie fehlt. */
const AUSBAU=D=>{const T={
  feld:    [[3,30,3,2,1,8],[6,130,5,3,4,20],[10,420,8,6,15,45],[15,1200,12,12,45,80]],                      // Bretterrahmen, wenig Material
  huehner: [[4,80,6,2,2,6],[7,260,11,4,8,16],[11,850,18,8,30,35],[15,2400,28,12,90,60]],                    // Holzstall
  kuehe:   [[6,190,9,4,5,6],[9,560,15,8,15,16],[13,1800,24,14,60,35],[17,4600,36,22,150,60]],                // großer Holzstall auf Steinsockel
  schweine:[[8,260,6,7,8,5],[11,800,10,14,30,12],[15,2300,16,24,90,25],[19,6000,24,38,240,45]],              // gemauert, darum mehr Steine
  trueffel:[[23,6000,26,24,360,10],[27,12000,38,40,600,30]],
  angel:   [[5,70,7,2,3,5],[8,230,13,3,10,15],[12,780,21,5,40,35],[16,2300,32,8,120,60]],                    // Steg, fast nur Holz
  ofen:    [[6,210,3,8,5,5],[9,620,6,15,15,14],[12,1750,11,25,45,30],[16,4900,18,40,120,55]],                // Ofen aus Stein
  futtermuehle:[[4,110,5,4,3,8],[6,320,10,5,10,18],[13,1500,20,12,45,40],[17,4500,30,20,120,70]],            // unten Klinker, oben Holz. Jede Stufe bringt eine Futtersorte, rechtzeitig vor dem Tier
  brett:   [[2,30,4,1,1,5],[6,150,8,2,5,20],[10,620,14,4,20,50],[14,2300,24,7,60,100]],
  stand:   [[6,150,6,3,5,10],[9,480,11,5,15,30],[12,1600,18,9,45,70],[16,4400,28,16,120,140]],
  lager:   [[3,60,5,2,1],[5,160,9,3,4],[8,430,15,6,12],[11,1050,23,10,30],[14,2300,32,14,60],[17,4600,44,20,150],[20,7600,56,28,240],[23,12500,72,38,360],[26,19000,92,50,600]],
  haus:    [[5,220,6,6,4],[9,780,11,12,20],[13,2700,18,22,90],[18,8200,28,36,240]]};
 for(const k in T){const U=(D.types[k]||{}).up;if(U)D.types[k].up=T[k].slice(0,Math.max(U.length,1)).map(([lv,taler,holz,stein,m,n],i)=>({...(U[i]||U[U.length-1]),lv,taler,items:{holz,stein},zeit:m*60,n:n||0}))}
 D.ausbauNeu=true};
const PROBE=D=>{
 const min=60,std=3600,up=(k,L)=>{D.types[k].up=L.map((u,i)=>({eff:(D.types[k].up[i]||{}).eff,...u}))};
 // ---------- Ausbau: [Level, Taler, Holz, Steine, Bauzeit, wie oft vorher benutzt] ----------
 const S=(k,L)=>up(k,L.map(([lv,taler,holz,stein,zeit,n])=>({lv,taler,items:{holz,...(stein?{stein}:{})},zeit,...(n?{n}:{})})));
 // Weniger Felder, dafür bringt jede Stufe deutlich mehr (Weizen je Ernte: 4, 6, 7, 8, 10)
 D.types.feld.add=[0,2,3,4,6];['+2 Ertrag','+1 Ertrag, 15 % schneller','+1 Ertrag','+2 Ertrag, 30 % schneller'].forEach((e,i)=>{D.types.feld.up[i]={...D.types.feld.up[i],eff:e}});
 S('feld',    [[3,40,2,0,1*min,3],[6,140,5,0,4*min,10],[10,450,9,3,15*min,25],[15,1300,14,8,45*min,45]]);
 S('huehner', [[4,90,4,0,2*min,5],[7,280,8,0,8*min,15],[11,900,14,6,30*min,30],[15,2600,22,12,1.5*std,50]]);
 S('kuehe',   [[6,180,6,0,5*min,5],[9,520,11,4,15*min,15],[13,1700,18,10,1*std,30],[17,4500,28,18,2.5*std,50]]);
 S('schweine',[[8,280,8,0,8*min,5],[11,850,14,8,30*min,15],[15,2500,22,14,1.5*std,30],[19,6500,34,24,4*std,50]]);
 S('trueffel',[[23,6000,30,20,6*std,10],[27,12000,42,36,10*std,30]]);
 S('angel',   [[5,90,4,0,3*min,3],[8,280,8,0,10*min,10],[12,900,13,0,40*min,25],[16,2600,20,0,2*std,40]]);
 S('ofen',    [[6,200,5,2,5*min,3],[9,600,9,6,15*min,10],[12,1700,16,12,45*min,20],[16,4800,26,20,2*std,35]]);
 ['Neu: Butterkuchen, 10 % schneller','Neu: Apfelkuchen, 20 % schneller','Neu: Nuss-Stuten, +1 Stück je Backgang','Neu: Kaffeetafel, 40 % schneller'].forEach((e,i)=>{D.types.ofen.up[i].eff=e});
 S('lager',   [[3,60,4,0,45],[5,160,6,0,4*min],[8,450,10,4,12*min],[11,1100,16,8,30*min],[14,2400,22,12,1*std],[17,4800,30,18,2.5*std],[20,8000,38,26,4*std],[23,13000,48,34,6*std],[26,20000,60,44,10*std]]);
 S('brett',   [[2,40,4,0,45],[6,180,6,0,5*min],[10,750,11,4,20*min],[14,2800,20,10,1*std]]);
 S('stand',   [[6,160,5,0,5*min],[9,520,9,0,15*min],[12,1700,15,8,45*min],[16,4800,24,16,2*std]]);
 S('haus',    [[5,220,6,0,4*min],[9,800,12,6,20*min],[13,2800,20,14,1.5*std],[18,8500,34,28,4*std]]);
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
  {key:'w_spitzhacke',zeug:'spitzhacke',name:'Spitzhacke',price:110,lv:5,max:[[5,3]],desc:'Zerschlägt Steine und Felsen. Du bekommst Steine zum Bauen.'},
  {key:'w_saege',zeug:'saege',name:'Säge',price:110,lv:4,max:[[4,3]],desc:'Für alle Bäume, die noch stehen, und für den alten Schuppen. Hält einmal.'},
  {key:'w_schaufel',zeug:'schaufel',name:'Schaufel',price:240,lv:9,max:[[9,3]],desc:'Schüttet Tümpel und zugewachsene Seen zu.'}]});

 // ---------- Felder, Wald, Werkzeugfunde ----------
 Object.assign(D.crops.moehre,{lv:3});Object.assign(D.crops.kartoffel,{lv:5});Object.assign(D.crops.gruenkohl,{lv:7});
 D.types.holz.yield=3;D.types.holz.energy=2;D.types.holz.mehr=[2,3,5,8,11,14,17,20];   // ab diesen Leveln je 1 Holz mehr. Seit es im Shop kein Holz mehr gibt, muss der Wald reichen
 // Neues Level: eine neue Werkzeugsorte bringt gleich zwei davon, sonst gibt es eins, jedes fünfte Level drei. Funde beim Ernten: etwa jede zwanzigste Ernte, spätestens die achtzehnte
 Object.assign(D.wild,{zeugLevel:(lv,neu)=>neu?2:lv%5===0?3:1,zeugFund:.05,zeugPech:18,zeugVoll:6,zeugTag:3});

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
 W('kaffeetafel','Kaffeetafel','Kaffeetafel','Kaffeetafeln','die',[125,160],26);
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
  marlies:['Für dich. Fleiß wird bei mir benotet: sehr gut.','Die Kinder haben dir ein Bild gemalt. Der große Punkt ist der Hof. Der kleine Punkt bist du.','Ich habe dich im Klassenbuch eingetragen. Unter „unentbehrlich“.','Ich sage das selten, und nie vor der Klasse: Ich bin stolz auf dich.','Du darfst mich ab heute Marlies nennen. Ja, das tust du längst. Jetzt ist es amtlich.'],
  alfons:['Im Namen der Gemeinde. Die Gemeinde bin grad nur ich.','Dafür gibt et kein Formular. Darum kriegst du et einfach so.','Ich hab dich lobend erwähnt. Im Protokoll. Dat liest keiner, aber et steht drin.','Wenn alle so wären wie du, hätt ich nix mehr zu tun. Dat wär schön.','Dreißig Jahre Amt, und dat hier is der erste Stempel, der mir Spaß macht.']};
 D.nachwahl=10;    // Wahl verloren: nach 10 Spieltagen (4 echte Stunden) wird noch einmal gewählt, nicht erst nach einem Spieljahr
 D.stiefel=.04;   // ab und zu hängt ein alter Gummistiefel am Haken
 const R=(k,name,lv,zu,zeit,energy,xp,busy,ready)=>{D.recipes[k]={item:k,name,lv,in:zu,out:1,time:zeit,energy,xp,busy,ready}};
 // Gebäck hängt an der Stufe des Backhauses (st). Alles aus Pfanne, Topf und Rauch hängt nur am Level und zieht später in die Sommerküche um
 Object.assign(D.recipes.brot,{st:1});Object.assign(D.recipes.butterkuchen,{lv:6,st:2});Object.assign(D.recipes.apfelkuchen,{lv:9,st:3});
 R('marmelade','Brombeermarmelade',6,{brombeeren:4},5*min,1,9,'Die Marmelade köchelt','Die Marmelade ist fertig – im ganzen Hof riecht es nach Sommer!');
 R('pickert','Reibekuchen',9,{kartoffel:4,ei:1},5*min,1,10,'Die Reibekuchen brutzeln','Die Reibekuchen sind goldbraun!');
 R('raeucherfisch','Räucherforelle',10,{fisch:2,holz:1},10*min,1,14,'Die Forellen hängen im Rauch','Die Räucherforelle ist fertig!');
 R('stuten','Nuss-Stuten',11,{weizen:4,milch:2,haselnuss:2},12*min,2,16,'Der Stuten geht auf','Der Nuss-Stuten ist fertig!');
 R('fruehstueck','Bauernfrühstück',12,{brot:1,ei:3,speck:1},8*min,2,18,'Das Bauernfrühstück brutzelt','Das Bauernfrühstück ist fertig!');
 R('rotegruetze','Rote Grütze',13,{kirschen:3,brombeeren:3},15*min,2,18,'Die Rote Grütze kocht ein','Die Rote Grütze ist fertig!');
 R('apfelmus','Apfelmus',14,{apfel:5},12*min,1,13,'Die Äpfel köcheln','Das Apfelmus ist fertig!');
 R('brotzeit','Westfälische Brotzeit',15,{brot:2,speck:2},10*min,2,24,'Die Brotzeit wird hergerichtet','Die Brotzeit ist fertig!');
 R('kaffeetafel','Kaffeetafel',17,{butterkuchen:1,apfelkuchen:1,milch:2},25*min,3,38,'Die Kaffeetafel wird gedeckt','Die Kaffeetafel ist fertig!');
 R('festtafel','Festtafel',19,{bratkartoffeln:1,raeucherfisch:1,rotegruetze:1},40*min,3,55,'Die Festtafel wird angerichtet','Die Festtafel ist fertig!');

 Object.assign(D.recipes.stuten,{lv:12,st:4});Object.assign(D.recipes.kaffeetafel,{lv:16,st:5});

 // ---------- Level: Belohnung und Erfahrung ----------
 D.alt={ernten:12,grau:8};   // selbst gekaufte Obstbäume und Sträucher: nach 12 Ernten ist Schluss, ab der 8. sieht man das Alter
 D.next.splice(0,D.next.length,0,12,50,105,170,240,315,400,490,585,690);   // Level 2 bis 7 dauern etwas länger, damit die Geschichte Schritt hält
 D.levelReward=lv=>({taler:20+lv*10,energie:15});
 D.levelExtra={2:['Im Shop: Werkzeug, höchstens drei am Tag'],4:['Im Bach: Barsche (Frühling und Sommer, tagsüber)'],6:['Im Bach: Karpfen (Herbst und Winter)'],8:['Im Bach: Aale (abends und nachts)'],10:['Bürgermeisterwahl im Dorf','Im Bach: Hechte (nur frühmorgens)']};

 D.plan=[[1,'Kotten, Beet, Scheune und Auftragsbrett'],[2,'Hühnerhof und dein erstes Werkzeug'],[3,'Möhren, das Dorf, die Brücke und der Angelsteg'],[4,'Backhaus, Hofstand, Apfelbaum und die Säge für kleine Bäume'],[5,'Kartoffeln, Kuhweide, Hund und Ännes Bäckerei'],[6,'Marmelade und Butterkuchen (Backhaus Stufe 2)'],[7,'Grünkohl und Schweinestall'],[8,'Große Bäume, der alte Schuppen und das Gasthaus „Zur Linde“'],[9,'Apfelkuchen (Backhaus Stufe 3), Haselnuss, Reibekuchen und Schaufel'],[10,'Bürgermeisterwahl, Räucherforelle, zweiter Hühnerhof'],[11,'Kirschbaum'],[12,'Nuss-Stuten (Backhaus Stufe 4), Schützenplatz, zweites Backhaus, Bauernfrühstück'],[13,'Rote Grütze und zweite Kuhweide'],[14,'Mais, Apfelmus und das sechste Feld'],[15,'Westfälische Brotzeit, zweiter Schweinestall, Schützenfest'],[16,'Kaffeetafel (Backhaus Stufe 5)'],[19,'Festtafel'],[20,'Trüffelschweine'],[23,'Ausbau für die Trüffelschweine'],[26,'Letzte Stufe der Scheune']];

 // ---------- Aufträge ----------
 D.auftrag={klein:{waren:1,f:1},normal:{waren:2,f:1.1},gross:{waren:3,f:1.3},
  // Goldener Zettel: höchstens einer am Brett, spätestens jeder neunte. Mehr Arbeit als sonst, dafür besserer Lohn, ein Diamant und immer etwas Wertvolles.
  // schatz = was dabei sein kann (lv = ab Level, w = wie oft, n = wie viele). Später kommen hier Erze, Nägel, Saatgut und Seltenes dazu
  gold:{ab:6,chance:.1,spaet:9,f:1.7,gems:1,schatz:[{zeug:'axt',n:3,lv:1,w:3},{zeug:'spitzhacke',n:2,lv:5,w:4},{zeug:'saege',n:2,lv:4,w:4},{zeug:'schaufel',n:1,lv:9,w:3},{zeug:'schaufel',n:2,lv:12,w:2}]},
  backArten:(art,lv)=>art==='gross'?(lv<12?2:3):art==='normal'&&lv>=9?2:1,   // so viele verschiedene Speisen dürfen auf einen Zettel
  zeug:.12,                                                   // so oft legt der Nachbar auf einen normalen Zettel ein Werkzeug dazu
  menge:lv=>1+Math.min(1.5,.09*(lv-1)),                       // Mengen wachsen langsam mit, höchstens das 2,5-fache
  back:lv=>1+Math.floor(lv/9)};                               // so viele Backwaren je Zettel höchstens
 D.orderMinLv={pilze:3,brombeeren:2,holz:8,fisch:3,trueffel:20};
 D.orderWants={heinz:{kartoffel:3,weizen:2,holz:1,milch:2,brot:2,moehre:1,fisch:1,speck:2,mais:2,pickert:2,raeucherfisch:1,fruehstueck:3,brotzeit:3},
  aenne:{weizen:3,ei:3,milch:2,apfel:2,haselnuss:1,brombeeren:1,kirschen:2,marmelade:2,stuten:1,apfelmus:2,kaffeetafel:2},
  jupp:{kartoffel:2,gruenkohl:3,pilze:2,fisch:2,brot:1,moehre:2,weizen:1,speck:2,trueffel:1,mais:1,bratkartoffeln:3,raeucherfisch:3,pickert:2,festtafel:3},
  marlies:{apfel:2,moehre:2,brombeeren:2,haselnuss:2,apfelkuchen:3,ei:1,kirschen:2,weizen:1,marmelade:2,rotegruetze:3,butterkuchen:2,stuten:2,kaffeetafel:1}};
 Object.assign(D.orderQty,{butterkuchen:[1,1],bratkartoffeln:[1,1]});for(const k of['marmelade','pickert','raeucherfisch','stuten','fruehstueck','rotegruetze','apfelmus','brotzeit','kaffeetafel','festtafel'])D.orderQty[k]=[1,1];
 D.orderFirst=[{from:'aenne',items:{weizen:4}},{from:'marlies',items:{brombeeren:3}},{from:'jupp',items:{weizen:3,brombeeren:2}}];

 MAIS(D);

 // ---------- Diamanten: Überspringen wird je Minute billiger, je länger es dauert ----------
 D.gemZeit=s=>s<=30?1:Math.max(1,Math.round(Math.pow(s/60,.75)));
};
