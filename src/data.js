/* ===== DATA: Waren, Objekttypen, Rezepte, Level, Nachbarn, Aufträge, Tagesaufgaben (Spielsysteme) =====
   Reine Daten. Zeiten in Sekunden (Echtzeit), Preise in Talern. Ausbaustufen: Index 0 = ★1 … Index 4 = ★5.
   Hinweis Balancing: Was auf Level 1 freigeschaltet ist, dauert etwa 1–4 Minuten, Späteres immer etwas länger. */
const DATA=(()=>{
 // ---------- Waren (Symbol-Schlüssel = Waren-id) ----------
 // name = Anzeigename (Listenform), one/many = Singular/Plural, price = Spanne am Stand je Stück, xp = Erfahrung je Stück bei Aufträgen
 const items={
  weizen:{name:'Weizen',one:'Weizen',many:'Weizen',price:[2,4],xp:1,art:'der',src:'Feld'},
  moehre:{name:'Möhren',one:'Möhre',many:'Möhren',price:[3,5],xp:1,art:'die',src:'Feld'},
  kartoffel:{name:'Kartoffeln',one:'Kartoffel',many:'Kartoffeln',price:[3,6],xp:1,art:'die',src:'Feld'},
  gruenkohl:{name:'Grünkohl',one:'Grünkohl',many:'Grünkohl',price:[5,8],xp:2,art:'der',src:'Feld'},
  ei:{name:'Eier',one:'Ei',many:'Eier',price:[4,7],xp:1,art:'das',src:'Hühnerhof'},
  milch:{name:'Milch',one:'Milch',many:'Milch',price:[6,9],xp:2,art:'die',src:'Kuhweide'},
  apfel:{name:'Äpfel',one:'Apfel',many:'Äpfel',price:[4,7],xp:1,art:'der',src:'Apfelbaum'},
  haselnuss:{name:'Haselnüsse',one:'Haselnuss',many:'Haselnüsse',price:[5,8],xp:2,art:'die',src:'Haselnussstrauch'},
  pilze:{name:'Pilze',one:'Pilz',many:'Pilze',price:[6,10],xp:2,art:'der',src:'Geisterholz'},
  holz:{name:'Holz',one:'Holz',many:'Holz',price:[3,5],xp:1,art:'das',src:'Geisterholz'},
  stein:{name:'Steine',one:'Stein',many:'Steine',price:[2,4],xp:1,art:'der',src:'Feld'},
  brombeeren:{name:'Brombeeren',one:'Brombeere',many:'Brombeeren',price:[5,8],xp:2,art:'die',src:'Geisterholz'},
  fisch:{name:'Forellen',one:'Forelle',many:'Forellen',price:[10,15],xp:3,art:'die',src:'Bach'},
  brot:{name:'Brot',one:'Brot',many:'Brote',price:[14,20],xp:4,art:'das',src:'Backhaus'},
  apfelkuchen:{name:'Apfelkuchen',one:'Apfelkuchen',many:'Apfelkuchen',price:[42,56],xp:8,art:'der',src:'Backhaus'},
  speck:{name:'Speck',one:'Speck',many:'Speck',price:[12,18],xp:3,art:'der',src:'Schweinestall'},
  trueffel:{name:'Trüffel',one:'Trüffel',many:'Trüffel',price:[40,60],xp:8,art:'der',src:'Trüffelschweinehof'},
  kirschen:{name:'Kirschen',one:'Kirsche',many:'Kirschen',price:[5,8],xp:2,art:'die',src:'Kirschbaum'},
  butterkuchen:{name:'Butterkuchen',one:'Butterkuchen',many:'Butterkuchen',price:[42,54],xp:9,art:'der',src:'Backhaus'},
  bratkartoffeln:{name:'Bratkartoffeln',one:'Portion Bratkartoffeln',many:'Portionen Bratkartoffeln',price:[42,54],xp:7,art:'die',src:'Backhaus'}};
 const order=['weizen','moehre','kartoffel','gruenkohl','ei','milch','speck','trueffel','apfel','kirschen','haselnuss','pilze','holz','brombeeren','fisch','brot','apfelkuchen','butterkuchen','bratkartoffeln'];

 // ---------- Feldsorten ----------
 // seed = Taler für die Saat, lv = ab Level säbar, grow = Sekunden bis reif, yield = Ertrag bei ★1, stages = Zustandstexte für Stufe 0..2, ripe = Text bei Stufe 3
 const crops={
  weizen:{item:'weizen',title:'Weizenfeld',seed:0,lv:1,grow:60,yield:4,energy:1,xp:2,
   stages:['Frisch eingesät','Die ersten Halme sprießen','Der Weizen wird langsam golden'],ripe:'Der Weizen ist reif',color:0xe2b84a},
  moehre:{item:'moehre',title:'Möhrenfeld',seed:2,lv:1,grow:120,yield:3,energy:1,xp:3,
   stages:['Frisch eingesät','Das erste Grün spitzt heraus','Die Möhren werden dick und orange'],ripe:'Die Möhren sind reif',color:0xe8782a},
  kartoffel:{item:'kartoffel',title:'Kartoffelacker',seed:3,lv:2,grow:180,yield:3,energy:2,xp:4,
   stages:['Frisch gesetzt','Die Kartoffeln treiben aus','Unter der Erde wachsen die Knollen'],ripe:'Die Kartoffeln sind reif',color:0xc9a25a},
  gruenkohl:{item:'gruenkohl',title:'Grünkohlbeet',seed:5,lv:4,grow:300,yield:3,energy:2,xp:5,
   stages:['Frisch gepflanzt','Die Blätter kräuseln sich','Der Grünkohl wird kräftig'],ripe:'Der Grünkohl ist erntereif',color:0x3f7a3a}};

 // ---------- Ausbaustufen ----------
 // up[i] = Bedingungen für ★(i+2): lv = Level, n = Anzahl Ernten am Objekt, taler, items = Material, eff = Wirkung in Worten
 const upFeld=[{lv:2,n:3,taler:30,eff:'+1 Ertrag'},{lv:4,n:10,taler:90,eff:'15 % schneller'},{lv:7,n:25,taler:250,eff:'+1 Ertrag'},{lv:10,n:45,taler:500,eff:'+1 Ertrag, 15 % schneller'}];
 // Bäume, Sträucher, Pilzstellen und Holzstapel haben seit 23.12.2026 keine Stufen mehr. baumStufen = frühere Preise in Talern, nur noch für die Erstattung in alten Spielständen
 const baumStufen={apfel:[50,140,320,600],hasel:[50,140,320,600],kirsche:[50,140,320,600],beeren:[40,120,280,520],pilze:[40,120,280,520],holz:[40,120,280,520]};
 const ADD=[0,1,1,2,3],MUL=[1,1,.85,.85,.7];           // Ertrag-Zuschlag und Zeitfaktor je Stufe (nur noch Felder)

 // ---------- Objekttypen (Schlüssel = type aus LAYOUT bzw. Shop) ----------
 // kind: grow (wächst nach), tier (Tiere, nur tagsüber), ofen, angel, lager, info, weg, deko (kein Ertrag)
 // act = Aktionsschlüssel für GAME.enqueue(id, act): ernten, sammeln, angeln, backen:<rezept>, holen, oeffnen (öffnet ein Fenster), reisen
 const types={
  feld:{act:'ernten',kind:'grow',name:'Feld',sub:'Nach jeder Ernte ist das Feld leer – du entscheidest, was wächst',verb:'ernten',done:'geerntet',anim:'ernten',sec:2.2,add:ADD,mul:MUL,up:upFeld},
  apfel:{act:'ernten',kind:'grow',name:'Apfelbaum',item:'apfel',grow:480,yield:3,energy:2,xp:3,verb:'pflücken',done:'gepflückt',anim:'pfluecken',sec:2.4,add:[0],mul:[1],
   sub:'Ein alter Boskoop mit knorrigen Ästen',ripe:'Die Äpfel sind reif',grows:'Die Äpfel wachsen'},
  hasel:{act:'ernten',kind:'grow',name:'Haselnussstrauch',item:'haselnuss',grow:720,yield:3,energy:2,xp:4,verb:'pflücken',done:'gepflückt',anim:'pfluecken',sec:2.4,add:[0],mul:[1],
   sub:'Steht seit Ewigkeiten an der Wallhecke',ripe:'Die Haselnüsse sind reif',grows:'Die Haselnüsse reifen'},
  pilze:{act:'ernten',kind:'grow',name:'Pilzstelle',item:'pilze',grow:180,yield:2,energy:2,xp:3,verb:'sammeln',done:'gesammelt',anim:'buecken',sec:2,add:[0],mul:[1],
   sub:'Unter dem Laub riecht es nach Wald',ripe:'Frische Pilze unter dem Laub',grows:'Hier wachsen bald neue Pilze'},
  holz:{act:'ernten',kind:'grow',name:'Holzstapel',item:'holz',grow:240,yield:2,energy:3,xp:3,verb:'hacken',done:'gehackt',anim:'hacken',sec:2.8,add:[0],mul:[1],
   sub:'Bruchholz vom letzten Sturm',ripe:'Ein Stamm liegt bereit zum Hacken',grows:'Hier sammelt sich neues Bruchholz'},
  beeren:{act:'ernten',kind:'grow',name:'Brombeerhecke',item:'brombeeren',grow:300,yield:3,energy:2,xp:3,verb:'pflücken',done:'gepflückt',anim:'pfluecken',sec:2.2,add:[0],mul:[1],
   sub:'Vorsicht, die Ranken pieksen',ripe:'Die Brombeeren sind reif',grows:'Die Brombeeren reifen'},
  huehner:{act:'sammeln',kind:'tier',night:true,name:'Hühnerhof',job:'Eier sammeln',item:'ei',animal:'Hühner',one:'Huhn',cap:[2,3,4,5,6],every:120,perAnimal:2,energy:1,xp:2,verb:'Eier sammeln',done:'gesammelt',anim:'sammeln',sec:2,
   sub:'Braune und weiße Hühner mit rotem Kamm',
   up:[{lv:3,n:5,taler:60,eff:'Platz für 3 Hühner'},{lv:5,n:15,taler:160,eff:'Platz für 4 Hühner'},{lv:8,n:30,taler:380,eff:'Platz für 5 Hühner'},{lv:11,n:50,taler:700,eff:'Platz für 6 Hühner'}]},
  kuehe:{act:'sammeln',kind:'tier',night:false,name:'Kuhweide',job:'Kühe melken',item:'milch',animal:'Kühe',one:'Kuh',cap:[2,3,4,5,6],every:240,perAnimal:2,energy:2,xp:3,verb:'melken',done:'gemolken',anim:'melken',sec:2.6,
   sub:'Schwarzbunte Holsteiner mit rosa Maul',
   up:[{lv:4,n:5,taler:100,eff:'Platz für 3 Kühe'},{lv:6,n:15,taler:240,eff:'Platz für 4 Kühe'},{lv:9,n:30,taler:500,eff:'Platz für 5 Kühe'},{lv:12,n:50,taler:900,eff:'Platz für 6 Kühe'}]},
  schweine:{act:'sammeln',kind:'tier',night:false,name:'Schweinestall',job:'Speck holen',item:'speck',animal:'Bentheimer Schweine',one:'Bentheimer Schwein',cap:[2,3,4,5,6],every:300,perAnimal:2,energy:2,xp:4,verb:'holen',done:'abgeholt',anim:'sammeln',sec:2.4,
   sub:'Bentheimer Landschweine – rosa mit schwarzen Flecken, mit Suhle',
   up:[{lv:7,n:5,taler:180,eff:'Platz für 3 Schweine'},{lv:9,n:15,taler:380,eff:'Platz für 4 Schweine'},{lv:12,n:30,taler:700,eff:'Platz für 5 Schweine'},{lv:15,n:50,taler:1200,eff:'Platz für 6 Schweine'}]},
  trueffel:{act:'sammeln',kind:'tier',night:false,name:'Trüffelschweinehof',job:'Trüffel suchen',item:'trueffel',animal:'Trüffelschweine',one:'Trüffelschwein',cap:[1,2,3],every:420,perAnimal:2,chance:.6,energy:3,xp:8,verb:'suchen',done:'gesucht',anim:'buecken',sec:2.6,
   sub:'Braun und borstig – die Nase immer am Boden',
   up:[{lv:23,n:10,taler:2000,eff:'Platz für 2 Trüffelschweine, öfter fündig'},{lv:27,n:30,taler:4000,eff:'Platz für 3 Trüffelschweine, noch öfter fündig'}],chanceUp:[.6,.75,.9]},
  kirsche:{act:'ernten',kind:'grow',name:'Kirschbaum',item:'kirschen',grow:600,yield:4,energy:2,xp:4,verb:'pflücken',done:'gepflückt',anim:'pfluecken',sec:2.4,add:[0],mul:[1],
   sub:'Im Frühling blüht er schneeweiß',ripe:'Die Kirschen sind reif',grows:'Die Kirschen reifen'},
  bruecke:{kind:'info',name:'Brücke',sub:'Alte Holzbrücke über den Bach'},
  rathaus:{kind:'info',name:'Rathaus',sub:'Backstein, Uhrturm und viele Akten'},
  baeckerei:{kind:'info',name:'Bäckerei Hölscher',sub:'Martina wohnt über der Backstube',panel:'projekt'},
  kneipe:{kind:'info',name:'Gasthaus „Zur Linde“',sub:'Willis Dorfkneipe unter der alten Linde',panel:'projekt'},
  schule:{kind:'info',name:'Schule',sub:'Grundschule mit Lehrerwohnung – hier wohnt Sabine'},
  haus_alfons:{kind:'info',name:'Haus Tenbrink',sub:'Hier wohnt Werner – mit Tomaten am Haus'},
  schuetzenplatz:{kind:'info',name:'Schützenplatz',sub:'Hier stand früher das Festzelt'},
  angel:{act:'angeln',kind:'angel',name:'Angelsteg',item:'fisch',energy:2,xp:4,verb:'angeln',done:'geangelt',anim:'angeln',sec:1.6,double:[0,.1,.2,.3,.45],
   sub:'Im klaren Bach stehen Forellen',
   up:[{lv:3,n:3,taler:50,eff:'10 % Chance auf 2 Forellen'},{lv:6,n:10,taler:150,eff:'20 % Chance auf 2 Forellen'},{lv:9,n:25,taler:350,eff:'30 % Chance auf 2 Forellen'},{lv:12,n:40,taler:650,eff:'45 % Chance auf 2 Forellen'}]},
  ofen:{act:['backen:<rezept>','holen'],kind:'ofen',name:'Backhaus',verb:'backen',done:'gebacken',anim:'backen',sec:2.2,mul:[1,.9,.8,.7,.6],add:[0,0,0,1,1],
   sub:'Der alte Steinofen wird mit Holz geheizt',
   up:[{lv:5,n:3,taler:120,items:{holz:4},eff:'10 % schneller'},{lv:7,n:10,taler:260,items:{holz:8},eff:'20 % schneller'},{lv:9,n:20,taler:480,items:{holz:12},eff:'+1 Stück je Backgang'},{lv:12,n:35,taler:800,items:{holz:20},eff:'40 % schneller'}]},
  lager:{act:'oeffnen',kind:'lager',name:'Scheune',cap:[100,150,200,250,300,350,400,450,500,550],ruinCap:50,sub:'Hier lagern alle deine Waren',
   up:[{lv:2,taler:60,items:{holz:4},eff:'Platz für 150 Waren'},{lv:4,taler:180,items:{holz:10},eff:'Platz für 200 Waren'},{lv:7,taler:420,items:{holz:20},eff:'Platz für 250 Waren'},{lv:10,taler:850,items:{holz:35},eff:'Platz für 300 Waren'},{lv:13,taler:1300,items:{holz:45},eff:'Platz für 350 Waren'},{lv:16,taler:2000,items:{holz:55},eff:'Platz für 400 Waren'},{lv:19,taler:3000,items:{holz:65},eff:'Platz für 450 Waren'},{lv:22,taler:4500,items:{holz:80},eff:'Platz für 500 Waren'},{lv:25,taler:6500,items:{holz:99},eff:'Platz für 550 Waren'}]},
  brett:{act:'oeffnen',kind:'info',name:'Auftragsbrett',panel:'auftraege',sub:'Die Nachbarn hängen hier ihre Wünsche auf',auftraege:[2,3,4,5,6],   // Aufträge gleichzeitig je Stufe
   up:[{lv:2,taler:40,items:{holz:4},eff:'3 Aufträge gleichzeitig'},{lv:4,taler:120,items:{holz:8},eff:'4 Aufträge gleichzeitig'},{lv:8,taler:400,items:{holz:18},eff:'5 Aufträge gleichzeitig'},{lv:13,taler:1000,items:{holz:32},eff:'6 Aufträge gleichzeitig'}]},
  stand:{act:'oeffnen',kind:'info',name:'Hofstand',panel:'stand',sub:'An der Landstraße halten Reisende',slots:[5,6,7,8,9],
   up:[{lv:8,taler:200,items:{holz:8},eff:'6 Verkaufsplätze'},{lv:10,taler:450,items:{holz:14},eff:'7 Verkaufsplätze'},{lv:13,taler:900,items:{holz:22},eff:'8 Verkaufsplätze'},{lv:16,taler:1600,items:{holz:35},eff:'9 Verkaufsplätze'}]},
  haus:{kind:'info',name:'Kotten',sub:'Dein Zuhause in Lindenbrook',energie:[70,80,90,105,120],   // höchste Energie je Stufe
   up:[{lv:4,taler:150,items:{holz:8},eff:'Höchste Energie 80, andere Gebäude bis Stufe 3'},{lv:8,taler:400,items:{holz:16},eff:'Höchste Energie 90, andere Gebäude bis Stufe 4'},{lv:12,taler:900,items:{holz:28},eff:'Höchste Energie 105, andere Gebäude bis Stufe 5'},{lv:17,taler:2000,items:{holz:45},eff:'Höchste Energie 120'}]},
  ladestelle:{kind:'info',name:'Ladestelle',sub:'Unten an der Landstraße',panel:'gross'},
  hundehuette:{kind:'info',name:'Hundehütte',sub:'Neben dem Kotten'},
  brunnen:{kind:'info',name:'Brunnen',sub:'Neben dem Kotten'},
  beet:{kind:'info',name:'Altes Beet',sub:'Neben dem Auftragsbrett'},
  weg:{act:'reisen',kind:'weg',name:'Wegweiser',sub:'Pättken in die Nachbarschaft'},
  d_bank:{kind:'deko',name:'Gartenbank',sub:'Ein Plätzchen für eine Pause'},
  d_laterne:{kind:'deko',name:'Laterne',sub:'Leuchtet abends warm'},
  d_kuebel:{kind:'deko',name:'Blumenkübel',sub:'Bunte Blumen im Holzkübel'},
  d_zaun:{kind:'deko',name:'Zaunstück',sub:'Weißer Lattenzaun, 3 m'},
  d_vogelhaus:{kind:'deko',name:'Vogelhaus',sub:'Für Meisen und Spatzen'},
  d_karre:{kind:'deko',name:'Handkarren',sub:'Jede Jahreszeit anders beladen'},d_lavendel:{kind:'deko',name:'Lavendeltöpfe',sub:'Duftet nach Sommer'},d_sitz:{kind:'deko',name:'Hockerrunde',sub:'Für den Kaffee mit Nachbarn'},d_geraet:{kind:'deko',name:'Gerätezaun',sub:'Schaufel, Harke und Hacke griffbereit'},
  d_heu:{kind:'deko',name:'Heuballen',sub:'Riecht nach Sommer'}};
 // Grundfläche je Typ bei rot = 0: [w (x), d (z), h]; stand = Abstand des Arbeitsplatzes vor der Vorderkante (+z), null = kein Arbeitsplatz
 const foot={ofen:[4.6,4,5],feld:[4.4,4.4,1],huehner:[8.6,7.6,3],kuehe:[11.6,10.2,4.4],schweine:[9,8,3.4],trueffel:[9.4,8.2,3.2],apfel:[3.4,3.4,5],hasel:[2.6,2.6,3],kirsche:[3.4,3.4,5],
  d_bank:[2,1,1],d_laterne:[.6,.6,2.6],d_kuebel:[1,1,.9],d_zaun:[3,.4,1],d_vogelhaus:[.8,.8,2.2],d_heu:[1.6,1.2,1.2],d_karre:[2,1.4,1.2],d_lavendel:[1.4,1.2,1],d_sitz:[2.4,2,1],d_geraet:[2.2,.8,1.3]};
 const standOff={ofen:.9,feld:.8,huehner:.8,kuehe:.8,schweine:.8,trueffel:.8,apfel:.7,hasel:.7,kirsche:.7};

 // ---------- Ruinen (feste Objekte mit ruin:true) ----------
 // lv = ab Level, taler + items + energy = Kosten (bezahlt beim Arbeitsbeginn), time = Bauzeit in s, xp = Belohnung
 // Die Figur hämmert dabei: CHARS.avatarDo(repairAnim, repairSec)
 const repairAnim='bauen',repairSec=3.7;   // zwei Holznägel lang

 const repair={
  haus:{lv:1,taler:30,items:{},energy:3,time:30,xp:6,
   ruin:'Das Dach ist eingestürzt, die Fenster sind blind. Reparier den Kotten – dann hast du wieder ein Zuhause.',bau:'Heinz hilft beim Dachdecken',done:'Der Kotten ist wieder bewohnbar!'},
  lager:{lv:1,taler:20,items:{holz:4},energy:3,time:45,xp:8,
   ruin:'Die Scheune ist morsch – viel passt nicht hinein. Mit Holz aus dem Geisterholz lässt sie sich flicken.',bau:'Neue Bretter für die Scheune',done:'Die Scheune steht wieder – jetzt passt viel mehr hinein!'},
  brett:{lv:1,taler:10,items:{holz:2},energy:2,time:20,xp:5,
   ruin:'Das alte Auftragsbrett ist zusammengebrochen. Reparier es, dann hängen die Nachbarn wieder ihre Wünsche auf.',bau:'Neue Bretter für das Auftragsbrett',done:'Das Auftragsbrett steht wieder. Die ersten Zettel hängen schon!'},
  stand:{lv:7,taler:120,items:{holz:8},energy:3,time:90,xp:20,
   ruin:'Der alte Hofstand ist umgekippt. Repariert halten hier Reisende und kaufen deine Waren.',bau:'Der Hofstand wird gezimmert',done:'Der Hofstand ist fertig – Reisende können jetzt bei dir kaufen!'},
  // Hier hält Hubert mit der Großlieferung
  ladestelle:{lv:9,taler:350,items:{holz:12,stein:10},energy:4,time:300,xp:35,
   ruin:'Hier hat früher der Landhandel gehalten. Repariert kommt Hubert wieder mit seinem Trecker vorbei.',bau:'Die Ladestelle bekommt neue Balken und ein neues Dach',done:'Die Ladestelle steht wieder! Hubert ist schon unterwegs.'},
  hundehuette:{lv:5,taler:90,items:{holz:8},energy:3,time:90,xp:15,
   ruin:'Morsch und zugewuchert. Repariert zieht hier ein Hund ein.',bau:'Die Hundehütte wird gezimmert',done:'Die Hundehütte ist fertig!'},
  // Nur auf dem verlassenen Hof (Kosten und Level sind ein Vorschlag vom 23.12.2026). Brunnen: nur Steine und Holz
  beet:{lv:1,taler:5,items:{},energy:2,time:15,xp:4,
   ruin:'Der Rahmen ist zerbrochen, überall wächst Unkraut. Repariert wird daraus dein erstes Feld.',bau:'Der Rahmen wird neu gezimmert',done:'Dein erstes Feld ist fertig!'},
  brunnen:{lv:2,taler:0,items:{stein:5,holz:4},energy:3,time:45,xp:12,
   ruin:'Eingestürzt. Mit Steinen und Holz wird er wieder heil.',bau:'Hier wird gerade gemauert',done:'Der Brunnen ist wieder heil!'},
  angel:{lv:3,taler:50,items:{holz:4},energy:3,time:60,xp:10,
   ruin:'Die Bretter vom Angelsteg sind weggefault. Repariert kannst du hier Forellen angeln.',bau:'Neue Bohlen für den Steg',done:'Der Angelsteg hält wieder – Petri Heil!'},
  bruecke:{lv:3,taler:80,items:{holz:6},energy:4,time:90,xp:12,
   ruin:'Die Brücke über den Bach ist eingebrochen.',bau:'Die Brücke bekommt neue Balken',done:'Die Brücke trägt wieder – die Nachbarn freuen sich!'}};

 // ---------- Shop ----------
 // time = Bauzeit in s nach dem Platzieren, price = Grundpreis, step = Aufpreis je schon vorhandenem Stück derselben Sorte, max = [[ab Level, Höchstzahl], …], xp = beim Kauf
 const shop=[
  {cat:'tiere',name:'Ställe',items:[
   {key:'huehner',type:'huehner',time:120,name:'Hühnerhof',price:45,step:90,lv:2,max:[[2,1],[8,2]],xp:8,desc:'Leerer Stall für 2 Hühner. Die Hühner kaufst du einzeln dazu.'},
   {key:'kuehe',type:'kuehe',time:240,name:'Kuhweide',price:120,step:200,lv:4,max:[[4,1],[10,2]],xp:15,desc:'Leere Weide für 2 Kühe. Die Kühe kaufst du einzeln dazu.'},
   {key:'schweine',type:'schweine',time:360,name:'Schweinestall',price:200,step:300,lv:6,max:[[6,1],[12,2]],xp:20,desc:'Leerer Stall mit Suhle für 2 Schweine. Die Schweine kaufst du einzeln dazu.'},
   {key:'trueffel',type:'trueffel',time:480,name:'Trüffelschweinehof',price:2500,step:0,lv:20,max:[[20,1]],xp:60,desc:'Etwas ganz Besonderes. Platz für 1 Trüffelschwein, das du dazukaufst.'}]},
  {cat:'vieh',name:'Tiere',items:[
   {key:'t_huhn',type:'vieh',stall:'huehner',name:'Huhn',price:15,step:10,lv:2,max:[[2,99]],xp:2,desc:'Legt tagsüber Eier.'},
   {key:'t_kuh',type:'vieh',stall:'kuehe',name:'Kuh',price:50,step:30,lv:4,max:[[4,99]],xp:4,desc:'Gibt tagsüber Milch.'},
   {key:'t_schwein',type:'vieh',stall:'schweine',name:'Schwein',price:80,step:50,lv:6,max:[[6,99]],xp:5,desc:'Bentheimer Landschwein, liefert Speck.'},
   {key:'t_trueffel',type:'vieh',stall:'trueffel',name:'Trüffelschwein',price:1500,step:1000,lv:20,max:[[20,99]],xp:30,desc:'Findet seltene Trüffel. Selten und teuer.'}]},
  {cat:'felder',name:'Felder',items:[
   {key:'feld',type:'feld',name:'Feld',price:30,step:20,lv:1,time:20,max:[[1,3],[3,4],[5,5],[8,6],[12,8]],xp:2,desc:'Ein leeres Feld. Nach jeder Ernte säst du neu – Weizen, Mais, Möhren und später noch mehr.'}]},
  {cat:'baeume',name:'Bäume & Sträucher',items:[
   {key:'apfel',type:'apfel',time:60,name:'Apfelbaum',price:60,step:40,lv:3,max:[[3,1],[6,2],[10,3]],xp:4,desc:'Äpfel alle 8 Minuten.'},
   {key:'hasel',type:'hasel',time:60,name:'Haselnussstrauch',price:90,step:50,lv:5,max:[[5,1],[9,2]],xp:5,desc:'Haselnüsse alle 12 Minuten.'},
   {key:'kirsche',type:'kirsche',time:60,name:'Kirschbaum',price:120,step:60,lv:7,max:[[7,1],[11,2]],xp:6,desc:'Kirschen alle 10 Minuten.'}]},
  {cat:'gebaeude',name:'Gebäude',items:[
   {key:'ofen',type:'ofen',name:'Backhaus',price:300,step:0,lv:4,time:300,max:[[4,1]],xp:20,desc:'Ein Backhaus mit Steinofen. Hier backst du Brot und Kuchen.'}]},
  {cat:'deko',name:'Deko',items:[
   {key:'d_kuebel',type:'d_kuebel',time:0,name:'Blumenkübel',price:15,step:0,lv:1,max:[[1,10]],xp:0,desc:'Bunte Blumen im Holzkübel.'},
   {key:'d_zaun',type:'d_zaun',time:0,name:'Zaunstück',price:8,step:0,lv:1,max:[[1,30]],xp:0,desc:'Weißer Lattenzaun, 3 m lang.'},
   {key:'d_bank',type:'d_bank',time:0,name:'Gartenbank',price:30,step:0,lv:2,max:[[2,4]],xp:0,desc:'Ein Plätzchen für eine Pause.'},
   {key:'d_heu',type:'d_heu',time:0,name:'Heuballen',price:20,step:0,lv:2,max:[[2,6]],xp:0,desc:'Riecht nach Sommer.'},
   {key:'d_laterne',type:'d_laterne',time:0,name:'Laterne',price:45,step:0,lv:3,max:[[3,8]],xp:0,desc:'Leuchtet abends warm.'},
   {key:'d_vogelhaus',type:'d_vogelhaus',time:0,name:'Vogelhaus',price:35,step:0,lv:4,max:[[4,3]],xp:0,desc:'Für Meisen und Spatzen.'},
   {key:'d_lavendel',type:'d_lavendel',time:0,name:'Lavendeltöpfe',price:25,step:0,lv:2,max:[[2,6]],xp:0,desc:'Drei Tontöpfe mit Lavendel und Klee.'},
   {key:'d_geraet',type:'d_geraet',time:0,name:'Gerätezaun',price:40,step:0,lv:3,max:[[3,3]],xp:0,desc:'Schaufel, Harke und Hacke griffbereit.'},
   {key:'d_sitz',type:'d_sitz',time:0,name:'Hockerrunde',price:60,step:0,lv:5,max:[[5,3]],xp:0,desc:'Drei Hocker um eine Kiste, für den Kaffee mit Nachbarn.'},
   {key:'d_karre',type:'d_karre',time:0,name:'Handkarren',price:75,step:0,lv:6,max:[[6,2]],xp:0,desc:'Jede Jahreszeit anders beladen.'}]}];
 const placeGap=.4;
 // Bauzeit für Ausbaustufen in s (★2, ★3, ★4, ★5) – das Objekt bleibt währenddessen nutzbar
 const upTime=[30,90,240,600,900,1200,1500,1800,2400];                       // Mindestabstand zwischen Objekten in m
 // Symbol für Objektkarten (Waren-id oder eigener Schlüssel)
 const icons={feld:null,apfel:'apfel',hasel:'haselnuss',pilze:'pilze',holz:'holz',beeren:'brombeeren',huehner:'ei',kuehe:'milch',angel:'fisch',ofen:'brot',
  lager:'lager',brett:'auftrag',stand:'stand',haus:'haus',weg:'weg',schweine:'speck',trueffel:'trueffel',kirsche:'kirschen',bruecke:'weg',hundehuette:'i-pfote',ladestelle:'i-kiste',brunnen:'i-brunnen',beet:'weizen'};

 // ---------- Rezepte Backhaus ----------
 const recipes={
  brot:{item:'brot',name:'Brot',lv:4,in:{weizen:3},out:1,time:240,energy:1,xp:6,
   busy:'Das Brot ist im Ofen',ready:'Das Brot ist fertig – es duftet herrlich!'},
  apfelkuchen:{item:'apfelkuchen',name:'Apfelkuchen',lv:6,in:{apfel:2,weizen:2,ei:2},out:1,time:480,energy:2,xp:12,
   busy:'Der Apfelkuchen ist im Ofen',ready:'Der Apfelkuchen ist fertig – noch warm!'},
  butterkuchen:{item:'butterkuchen',name:'Butterkuchen',lv:5,project:'baeckerei',in:{weizen:2,milch:2,ei:1},out:1,time:360,energy:2,xp:12,
   busy:'Martinas Butterkuchen ist im Ofen',ready:'Der Butterkuchen ist fertig – nach Martinas Rezept!'},
  bratkartoffeln:{item:'bratkartoffeln',name:'Bratkartoffeln mit Speck',lv:8,project:'kneipe',in:{kartoffel:3,speck:1},out:1,time:300,energy:2,xp:10,
   busy:'Die Bratkartoffeln brutzeln',ready:'Die Bratkartoffeln sind fertig – Willi wär stolz!'}};

 // ---------- Level ----------
 // next[lv] = Erfahrung bis zum nächsten Level. Lv 2 nach ~4 Aktionen, Lv 3 nach ~5–8 min, danach spürbar langsamer.
 const next=[0,12,35,70,115,170,235,310,395,490,600];
 for(let l=11;l<=30;l++)next[l]=Math.round(600+(l-10)*120+(l-10)*(l-10)*6);
 const maxLv=30;
 const levelReward=lv=>({taler:15+lv*5,energie:15});
 const levelExtra={2:['Aufträge mit Holz, Pilzen und Brombeeren']};   // Shop, Reparaturen, Wald, Rezepte und Ausbaustufen kommen automatisch dazu
 // Ab welchem Level Waren in Aufträgen vorkommen; außerdem muss es eine fertige Quelle auf dem Hof geben (Feld, Stall, Baum, Steg, Backhaus)
 const orderMinLv={pilze:2,holz:2,brombeeren:2,fisch:3,trueffel:20};

 // ---------- Energie & Start ----------
 const energy={max:70,start:70};
 const start={coins:120,lv:1,inv:{weizen:3}};

 // ---------- Nachbarn ----------
 // plan: [Stunde ab, Ort (LAYOUT.spots), Tätigkeit, Text]; gilt bis zum nächsten Eintrag. 'weg' = nicht auf dem Hof (geht zum Ausgang home).
 const npcs=[
  {id:'heinz',name:'Heinz',full:'Heinz Brüning',role:'Nachbar',family:'Familie Brüning',home:'ost',
   about:'Hat den Hof nebenan und hilft dir beim Neuanfang.',likes:['kartoffel','speck','brot','holz'],thanks:{holz:2},
   plan:[[0,'ost','weg','Schläft'],[6,'hof','arbeiten','Schaut auf dem Hof nach dem Rechten'],[8,'feld','stehen','Begutachtet deine Felder'],
    [10,'brett','lesen','Liest das Auftragsbrett'],[11,'bank','sitzen','Macht Pause auf der Bank'],[13,'bach','stehen','Schaut am Bach den Forellen zu'],
    [15,'hof','arbeiten','Hilft auf dem Hof'],[17,'bank2','sitzen','Sitzt auf der Bank am Hofstand'],[19,'bildstock','stehen','Hält am Bildstock inne'],
    [20,'ost','weg','Isst zu Hause Abendbrot'],[22,'ost','weg','Schläft']],
   greet:['Moin, Nachbar!','Na, wie isses?','Moin moin! Schon fleißig?','Tach auch!'],
   lines:[
    ['Schön, dat auf dem Kotten wieder Licht brennt. Der stand ja lange leer.','Wenn du wat brauchst – ich bin nebenan. Musst nur rufen.',
     'Fang mal mit dem Weizen an. Der wächst fix, dat wird schon.','Die Hühner sind treue Seelen. Morgens legen se, abends wollen se ihre Ruhe.'],
    ['Weißt du, wat ich mag? Bratkartoffeln mit Speck. Da sach ich nie nein.','Im Geisterholz liegt genug Bruchholz. Damit kannst du die Scheune ausbauen.',
     'Früher hatten wir hier zwölf Kühe. Getz hab ich nur noch meine Katzen.','Am Bildstock hab ich schon als Junge gesessen und Kastanien sortiert.'],
    ['Aus dir is ’n richtiger Münsterländer geworden. Wat mutt, dat mutt!','Ohne dich wär et hier ganz schön still. Dat mein ich ernst.',
     'Meine Frau sacht immer: Heinz, du redest zu viel. Aber mit dir red ich gern.','Der Kotten sieht wieder aus wie früher. Nee – schöner!']],
   order:['Ich hab wat ans Brett gehängt. {items} könnt ich gut gebrauchen.'],
   gift:{liked:['Och, {item}! Da hast du genau ins Schwarze getroffen. Danke dir!','{item}! Woher weißt du dat? Dankeschön!'],ok:['Dat is aber lieb von dir. Dankeschön!','Für mich? Na, da sach ich nicht nein.']},
   notes:['Für Bratkartoffeln am Sonntag','Mein Ofen braucht Futter','Für die Enkel, die kommen zu Besuch','Fürs Frühstück mit den Nachbarn']},
  {id:'aenne',name:'Martina',full:'Martina Hölscher',role:'Bäckerin',family:'Familie Hölscher',home:'west',
   about:'Hat die Bäckerei im Dorf und ein großes Herz.',likes:['weizen','ei','kirschen','milch'],thanks:{weizen:3},
   plan:[[0,'west','weg','Schläft'],[4,'west','weg','Backt in der Backstube'],[8,'kunde','stehen','Schaut am Hofstand vorbei'],[9,'brett','lesen','Liest das Auftragsbrett'],
    [10,'bildstock','stehen','Bringt Tannengrün zum Bildstock'],[12,'west','weg','Verkauft in der Bäckerei'],[14,'bank','sitzen','Strickt auf der Bank'],
    [16,'feld','stehen','Schaut, ob der Weizen gut steht'],[17,'west','weg','Ist zu Hause'],[21,'west','weg','Schläft']],
   greet:['Moin, Schätzken!','Na, mein Kind, wie isses?','Hallo! Ich riech noch nach Hefeteig, oder?'],
   lines:[
    ['Ich bin die Martina, mir gehört die Bäckerei im Dorf. Frischer Weizen ist bei mir immer gern gesehen.','Eier vom Hof schmecken doch ganz anders als die aus’m Laden.',
     'Wenn du Fragen zum Backen hast, frag mich ruhig.','Um vier Uhr früh steh ich schon in der Backstube. Dafür bin ich mittags auch mal müde.'],
    ['Für Apfelkuchen nimm säuerliche Äpfel. Dann wird er schön saftig.','Mein Rosinenstuten ist bekannt bis nach Warendorf!',
     'Heinz kommt jeden Morgen auf ein Brötchen vorbei. Und auf ein Schwätzchen.','Ein Ofen ist wie ein Haustier. Den musst du kennen.'],
    ['Wenn du mal Zeit hast, zeig ich dir mein Rezept für Butterkuchen. Aber nicht weitersagen!','Du gehörst jetzt zu uns, dat steht fest.',
     'Ich hab dir ’ne Ecke im Schaufenster freigehalten. Für deine Äpfel.','Bei dir auf’m Hof fühl ich mich wie früher bei meiner Oma.']],
   order:['Für die Backstube bräuchte ich {items}. Hängt am Brett!'],
   gift:{liked:['{item}! Damit back ich dir wat Feines. Danke, Schätzken!','Och, wie lieb! {item} kann ich immer gebrauchen.'],ok:['Danke dir! Dat find ich aber nett.','Wie aufmerksam von dir. Dankeschön!']},
   notes:['Für die Backstube','Für den Sonntagsstuten','Für die Kaffeetafel im Pfarrheim','Für ein neues Rezept']},
  {id:'jupp',name:'Willi',full:'Willi Wewer',role:'Wirt',family:'Familie Wewer',home:'ost',
   about:'Führt die Dorfkneipe „Zur Linde“ und hat immer einen Spruch parat.',likes:['gruenkohl','pilze','fisch','trueffel'],thanks:{pilze:2},
   plan:[[0,'ost','weg','Macht die Kneipe zu'],[2,'ost','weg','Schläft aus'],[10,'bach','stehen','Steht am Bach und denkt ans Angeln'],[12,'kunde','stehen','Holt Ware am Hofstand'],
    [13,'brett','lesen','Liest das Auftragsbrett'],[14,'bank2','sitzen','Macht ein Nickerchen auf der Bank'],[16,'bildstock','stehen','Spaziert zum Bildstock'],
    [17,'ost','weg','Zapft in der Kneipe']],
   greet:['Moin! Auch ’n Pils?','Na, wie isses? Durst?','Tach! Die Kneipe macht erst abends auf, ich hab Zeit.'],
   lines:[
    ['Ich bin der Willi. Mir gehört die Dorfkneipe „Zur Linde“.','Grünkohl mit Mettwurst – dafür kommen die Leute von weit her.',
     'Wenn du Forellen fängst, sach Bescheid. Die brat ich in Butter.','Im Münsterland regnet et, oder die Glocken läuten. Und wenn beides, is Sonntag!'],
    ['Weißt du, warum Münsterländer nie hetzen? Weil et eh gleich regnet.','Beim Doppelkopf verlier ich immer gegen Heinz. Der schummelt, sach ich dir.',
     'Pilze aus’m Wald, Kartoffeln vom Hof – mehr braucht keine gute Küche.','Sabine hat mir mal Gedichte vorgelesen. Bin eingeschlafen. Sach ihr dat nicht.'],
    ['Bei mir is dat erste Getränk für dich umsonst. Na gut – dat erste Wasser.','Du bist für mich wie Familie. Laut und hungrig, aber Familie!',
     'Auf der Karte steht getz „Forelle aus Lindenbrook“. Dat is deine!','Wenn du mal heiratest, die Feier machen wir bei mir. Ehrensache.']],
   order:['Die Küche braucht {items}. Steht am Brett, sei so gut.'],
   gift:{liked:['{item}! Da wird heut Abend gekocht. Danke, Kumpel!','Hömma, {item}! Du kennst mich aber gut.'],ok:['Na, dat is ja nett. Danke!','Für mich? Da sach ich nicht nein.']},
   notes:['Für die Kneipenküche','Fürs Schützenfest-Essen','Für den Stammtisch am Freitag','Für das Mittagsgericht']},
  {id:'marlies',name:'Sabine',full:'Sabine Kemper',role:'Lehrerin',family:'Familie Kemper',home:'west',
   about:'Unterrichtet an der Grundschule und will alles ganz genau wissen.',likes:['brombeeren','haselnuss','apfelkuchen','kirschen'],thanks:{brombeeren:3},
   plan:[[0,'west','weg','Schläft'],[7,'west','weg','Unterrichtet in der Schule'],[12,'bank2','sitzen','Korrigiert Hefte auf der Bank'],[14,'bildstock','stehen','Liest am Bildstock'],
    [16,'brett','lesen','Liest das Auftragsbrett'],[17,'bach','stehen','Spaziert am Bach entlang'],[19,'kunde','stehen','Kauft am Hofstand ein'],
    [20,'west','weg','Bereitet den Unterricht vor'],[22,'west','weg','Schläft']],
   greet:['Hallo! Schön, dich zu sehen.','Guten Tag! Na, wie isses?','Moin! Ich hab grad Pause.'],
   lines:[
    ['Ich unterrichte drüben an der Grundschule. Die Kinder fragen schon, ob sie deine Hühner sehen dürfen.','Wusstest du, dass Wallhecken über hundert Jahre alt sein können?',
     'Brombeeren im Geisterholz – da hab ich als Kind immer genascht.','Der Bildstock am Weg ist älter als alle Häuser hier.'],
    ['Die Kopfweiden am Bach werden alle paar Jahre geschnitten. Sonst brechen sie auseinander.','In der Pause les ich gern auf der Bank. Hier ist es so ruhig.',
     'Haselnüsse sind gut fürs Gehirn, sag ich meinen Schülern immer.','Willi meint, er hätte zugehört. Er hat geschnarcht.'],
    ['Darf ich mit der Klasse mal einen Ausflug zu deinem Hof machen? Das wär so schön!','Du hast aus dem alten Kotten etwas ganz Besonderes gemacht.',
     'Die Kinder haben dich gemalt – mit Hühnern und allem. Es hängt im Klassenzimmer.','Weißt du was? Du bist meine liebste Nachbarschaft.']],
   order:['Ich hab einen Zettel ans Brett gehängt: {items}. Das wäre toll!'],
   gift:{liked:['Oh, {item}! Das ist ja genau mein Geschmack. Danke!','{item} – wie schön! Da freu ich mich wirklich.'],ok:['Das ist aber nett von dir. Danke!','Oh, ein Geschenk? Vielen Dank!']},
   notes:['Für das Schulfest','Für den Kuchenbasar','Für den Sachkundeunterricht','Für den Ausflug mit der Klasse']}];
 // Vertrauen (Punkte) bis zum nächsten Herz (0→1, 1→2 …): Gespräch +1 je Spieltag, Lieblingsgeschenk +3, sonst +1, Auftrag +1/+2
 // night (Tiere): true = nachts darf eingesammelt werden (Eier), false = erst ab 6 Uhr (Melken)
 const heartPts=[2,4,6,9,12];
 const moods=['Noch etwas zurückhaltend','Freundlich','Zufrieden','Gut gelaunt','Rundum glücklich','Dein bester Freund'];
 const talkAgain=['Wir haben doch vorhin schon geplaudert! Aber ich red immer gern.','Schon wieder da? Na, dat freut mich.'];
 const weatherLine={schnee:'Bei dem Schnee bleib ich am liebsten am Ofen. Aber die Tiere wollen ja versorgt sein.',
  regen:'Regen is gut für die Felder. Für mein Knie nich.',nebel:'Nebel wie Milchsuppe heute. Pass auf, dat du dich nicht verläufst.',
  sonne:'Herrlich, die Sonne! Da wird man direkt wieder jung.',wind:'Dat pustet heute! Halt bloß deine Mütze fest.',gewitter:'Dat grummelt schon. Bei Gewitter bleib ich lieber drin.',hagel:'Hagel is angesagt. Wenn et losgeht, stell dich lieber unter.',wolken:'Grau in grau – typisch Münsterland. Dat wird schon wieder.'};
 const heartUp='Ich glaub, wir werden richtig gute Freunde. Hier, dat is für dich!';

 // ---------- Aufträge ----------
 // Gewichte je Familie (Nachbar-id) und Mengen je Ware [min,max]
 const orderWants={heinz:{kartoffel:3,weizen:2,holz:2,milch:2,brot:2,moehre:1,fisch:1,speck:2,bratkartoffeln:2},
  aenne:{weizen:3,ei:3,milch:2,apfel:2,haselnuss:1,brombeeren:1,brot:1,kirschen:2,butterkuchen:2},
  jupp:{kartoffel:2,gruenkohl:3,pilze:2,fisch:2,brot:1,moehre:2,weizen:1,milch:1,speck:2,trueffel:1,bratkartoffeln:3},
  marlies:{apfel:2,moehre:2,brombeeren:2,haselnuss:2,apfelkuchen:2,ei:1,kirschen:2,weizen:1,butterkuchen:2}};
 const orderQty={weizen:[3,6],moehre:[2,5],kartoffel:[2,5],gruenkohl:[2,4],ei:[2,5],milch:[1,3],apfel:[2,5],haselnuss:[2,4],pilze:[2,4],holz:[2,5],
  brombeeren:[2,5],fisch:[1,2],brot:[1,2],apfelkuchen:[1,1],speck:[1,3],trueffel:[1,1],kirschen:[2,5],butterkuchen:[1,1],bratkartoffeln:[1,1]};
 const orderFirst=[{from:'heinz',items:{weizen:4}},{from:'marlies',items:{moehre:3}},{from:'aenne',items:{weizen:3}},{from:'jupp',items:{moehre:2,weizen:2}}];
 /* AUFTRÄGE (seit 24.12.2026 in allen Versionen): drei Größen, keine Ware hängt doppelt am Brett.
   Goldener Zettel: höchstens einer am Brett. Die Chance fängt bei „chance“ an und steigt mit jeder Lieferung um „plus“, nach „spaet“ Lieferungen kommt er sicher.
   Wer Zettel löscht, bekommt an der Stelle viel seltener einen („weg“) und verliert eine Lieferung vom Zähler.
   schatz = nur Sachen zum Bauen, keine Diamanten oder Waren (zeug = Werkzeug; ware = Holz und Steine, nur dort, wo es noch kein Werkzeug gibt; lv = ab Level, w = wie oft, n = wie viele). Werkzeug gibt es immer nur eins je Auftrag (Bastian, 25.12.2026) */
 const auftrag={klein:{waren:1,f:1},normal:{waren:2,f:1.1},gross:{waren:3,f:1.3},
  gold:{ab:4,chance:.05,plus:.04,spaet:8,weg:.25,f:1.7,schatz:[{zeug:'axt',n:1,lv:1,w:3},{zeug:'spitzhacke',n:1,lv:4,w:4},{zeug:'saege',n:1,lv:3,w:4},{zeug:'schaufel',n:1,lv:6,w:3},
   {ware:'holz',n:8,lv:1,w:2},{ware:'stein',n:6,lv:1,w:2}]},
  winter:{ab:6,back:1.9},   // Winteraufträge sind schwerer: ab diesem Level mindestens zwei Waren, und Gebackenes oder Gekochtes wird öfter verlangt (Bastian: „ganz wichtig“)
  backArten:(art,lv)=>art==='gross'?2:1,   // so viele verschiedene Speisen dürfen auf einen Zettel
  zeug:.12,                                                   // so oft legt der Nachbar auf einen normalen Zettel ein Werkzeug dazu
  menge:lv=>1+Math.min(1.5,.09*(lv-1)),                       // Mengen wachsen langsam mit, höchstens das 2,5-fache
  lohn:lv=>1+.03*Math.max(0,lv-15),                           // ab Level 16 wachsen die Mengen nicht mehr, dafür zahlen die Nachbarn je Level drei Hundertstel mehr (Regel: jedes Level bringt mehr)
  back:lv=>1+Math.floor(lv/9)};                               // so viele Backwaren je Zettel höchstens
 const orderPause={discard:[60,180,300,420,540,660]};      // Nach dem Liefern hängt sofort ein neuer Zettel; nach dem Ablehnen Sekunden je Platz von links nach rechts länger

 // ---------- Verkaufsstand ----------
 const stall={slots:6,maxQty:10,fast:[35,80],slow:[240,420]};   // Wartezeit in s bei billigstem/teuerstem Preis

 // ---------- Tagesaufgaben (4 Fähnchen, je Echtzeit-Tag neu) ----------
 // c = Zähler, goal(lv) = Ziel, lv = ab Level, need = Ware, für die es eine fertige Quelle geben muss (sonst wird die Aufgabe nicht gewählt)
 const daily=[
  [{c:'saat',icon:'weizen',text:'Säe {n}-mal auf deinen Feldern',goal:lv=>4+Math.floor(lv/2),lv:1},
   {c:'ernte',icon:'weizen',text:'Ernte {n}-mal auf den Feldern',goal:lv=>5+Math.floor(lv/2),lv:1},
   {c:'weizen',icon:'weizen',text:'Ernte {n} Weizen',goal:lv=>12+lv*2,lv:1,need:'weizen'},
   {c:'gruenkohl',icon:'gruenkohl',text:'Ernte {n} Grünkohl',goal:lv=>6+lv,lv:4,need:'gruenkohl'}],
  [{c:'moehre',icon:'moehre',text:'Ernte {n} Möhren',goal:lv=>6+lv,lv:1,need:'moehre'},
   {c:'eier',icon:'ei',text:'Sammle {n} Eier',goal:lv=>6+lv,lv:2,need:'ei'},
   {c:'obst',icon:'apfel',text:'Pflücke {n}-mal Obst',goal:lv=>2+Math.floor(lv/3),lv:3,need:'obst'},
   {c:'milch',icon:'milch',text:'Melke {n} Milch',goal:lv=>4+Math.floor(lv/2),lv:4,need:'milch'},
   {c:'speck',icon:'speck',text:'Hol {n} Speck',goal:lv=>3+Math.floor(lv/4),lv:6,need:'speck'},
   {c:'fisch',icon:'fisch',text:'Angle {n} Forellen',goal:lv=>2+Math.floor(lv/4),lv:3,need:'fisch'}],
  [{c:'auftrag',icon:'auftrag',text:'Erfülle {n} Aufträge',goal:lv=>2+Math.floor(lv/5),lv:1},
   {c:'reden',icon:'reden',text:'Sprich mit {n} Nachbarn',goal:()=>2,lv:1},
   {c:'schenken',icon:'geschenk',text:'Mach einem Nachbarn ein Geschenk',goal:()=>1,lv:2}],
  [{c:'wald',icon:'pilze',text:'Sammle {n}-mal im Geisterholz',goal:lv=>3+Math.floor(lv/4),lv:1},
   {c:'stand',icon:'stand',text:'Verkaufe {n}-mal am Hofstand',goal:lv=>2+Math.floor(lv/5),lv:7,need:'stand'},
   {c:'holz',icon:'holz',text:'Hacke {n}-mal Holz',goal:lv=>2+Math.floor(lv/4),lv:2},
   {c:'backen',icon:'brot',text:'Backe {n}-mal im Backhaus',goal:lv=>1+Math.floor(lv/6),lv:4,need:'brot'},
   {c:'dorf',icon:'weg',text:'Besuche das Dorf',goal:()=>1,lv:3}]];
 const dailyReward=lv=>({taler:12+lv*3,xp:4+lv});
 const dailyBonus=lv=>({taler:40+lv*5,energie:20});

 // ---------- Dorf, Angeln, Schlafen, Bürgermeister (Runde 5) ----------
 // Kosten/Level der Dorfprojekte und Investitionen kommen aus STORY.projects/invests[].suggest; investMul verlängert Investitionen (Minuten bis Stunden).
 const village={dorfLv:3,angelPause:180,sleep:{from:21,to:6},investMul:6,kasse:{base:20,per:15},mayor:{lv:10,hearts:2,npcs:3},
  projectAfter:{kneipe:'baeckerei'},
  // Wahl (12.8/12.9): Wahlkampf 2 Spieltage, Amtszeit ein Spieljahr (term 0 = CORE.YDAYS), knapp = Warnung so viele Tage vor Ende, Stimmen: je benannter Nachbar 4 (Familie) + 20 Haushalte ohne Namen
  election:{campaign:2,term:0,knapp:10,familyVotes:4,households:20,trustStart:50,kept:15,broken:25},
  // Dorfziele als Wahlversprechen (Zähler in der Amtszeit bzw. Herzen)
  goals:{g_auftraege:{name:'15 Aufträge fürs Dorf',desc:'Erfülle in der Amtszeit 15 Aufträge am Brett.',stat:'auftrag',n:15},
   g_markt:{name:'Hofstand für alle',desc:'Verkaufe in der Amtszeit 20-mal am Hofstand.',stat:'stand',n:20,lv:7},
   g_brot:{name:'Frisches Brot',desc:'Backe in der Amtszeit 10-mal im Backhaus.',stat:'backen',n:10},
   g_freunde:{name:'Gute Nachbarschaft',desc:'Bring alle Nachbarn auf mindestens 3 Herzen.',hearts:3},
   g_feld:{name:'Volle Felder',desc:'Ernte in der Amtszeit 40-mal auf den Feldern.',stat:'ernte',n:40}},
  // Beliebtheit der Vorhaben je Nachbar (0–3)
  popular:{markt:{aenne:3,alfons:1},spielplatz:{marlies:3,aenne:1},laternen:{jupp:3,marlies:1},schuetzenplatz:{jupp:3,alfons:3,heinz:1},
   strasse_dorf:{alfons:2,heinz:1},strasse_hof:{heinz:2,jupp:1},bus:{marlies:2,aenne:2},g_auftraege:{heinz:2},g_markt:{aenne:1,jupp:1},
   g_brot:{aenne:3},g_freunde:{marlies:2,heinz:1,alfons:1},g_feld:{heinz:3}},
  rivals:[{id:'gisela',name:'Renate Vornholt',role:'Landfrau und Sparfüchsin',base:2.4,effect:'Die Gemeindekasse bleibt zu – Renate spart.'},
   {id:'ludger',name:'Jürgen Averbeck',role:'Bauunternehmer mit großen Sprüchen',base:2.2,effect:'Jürgen baut erst mal sein eigenes Lager – Investitionen ruhen.'}],
  // Wirkung der Investitionen: trust = Vertrauen für alle, sell = Verkaufszeit-Faktor, slots = weitere Verkaufsplätze, price = Preisaufschlag, orders = Wartezeit-Faktor neuer Aufträge, pay = Lohn-Faktor
  investEffect:{strasse_dorf:{trust:1},strasse_hof:{sell:.7},laternen:{trust:1},markt:{slots:3,price:1.2},bus:{orders:.5,pay:1.1},spielplatz:{trust:2},schuetzenplatz:{}}};
 // Tagesplan-Korrekturen (Spielsysteme): Wechsel Hof ↔ Dorf höchstens zweimal am Tag; überschreibt die Pläne aus STORY.npcPatch
 const planFix={
  heinz:{before:[[0,'tuer_heinz','weg','Schläft'],[6,'hof','arbeiten','Schaut auf dem Hof nach dem Rechten'],[8,'feld','stehen','Begutachtet deine Felder'],
   [10,'brett','lesen','Liest das Auftragsbrett'],[11,'bank','sitzen','Macht Pause auf der Bank'],[13,'bach','stehen','Schaut am Bach den Forellen zu'],
   [15,'hof','arbeiten','Hilft auf dem Hof'],[17,'tuer_heinz','weg','Gießt seinen Garten'],[19,'bildstock','stehen','Hält am Bildstock inne'],
   [20,'tuer_heinz','weg','Isst zu Hause Abendbrot'],[22,'tuer_heinz','weg','Schläft']]},
  aenne:{before:[[0,'tuer_aenne','weg','Schläft'],[5,'tuer_aenne','weg','Ist aus Gewohnheit schon wach'],[8,'d_baeckerei','stehen','Steht vor ihrer geschlossenen Backstube'],
   [9,'d_brunnen','stehen','Holt Wasser für die Geranien'],[10,'bildstock','stehen','Bringt Tannengrün zum Bildstock'],[12,'brett','lesen','Liest das Auftragsbrett'],
   [13,'bank','sitzen','Strickt auf der Bank'],[15,'feld','stehen','Schaut, ob der Weizen gut steht'],[16,'d_kirche','stehen','Schmückt die Kirche mit Blumen'],
   [18,'tuer_aenne','weg','Ist zu Hause'],[21,'tuer_aenne','weg','Schläft']]},
  jupp:{before:[[0,'tuer_jupp','weg','Schläft'],[9,'d_kneipe','arbeiten','Fegt vor der dunklen „Linde“'],[10,'bach','stehen','Steht am Bach und denkt ans Angeln'],
   [12,'hof','stehen','Füttert auf dem Hof die Spatzen'],[13,'brett','lesen','Liest das Auftragsbrett'],[14,'bank2','sitzen','Macht ein Nickerchen auf der Bank'],
   [16,'bildstock','stehen','Spaziert zum Bildstock'],[17,'d_kneipe','stehen','Steht vor der „Linde“ und guckt die Fenster an'],[20,'tuer_jupp','weg','Sitzt allein in der dunklen Gaststube'],
   [23,'tuer_jupp','weg','Schläft']]},
  alfons:{before:[[0,'tuer_alfons','weg','Schläft'],[7,'d_kirche','stehen','Dreht seine Morgenrunde um die Kirche'],[8,'d_rathaus','stehen','Schließt das Rathaus auf'],
   [9,'d_rathaus','weg','Sitzt im Rathaus über den Akten'],[11,'d_platz','stehen','Schaut auf dem Dorfplatz nach dem Rechten'],[12,'tuer_alfons','weg','Isst zu Mittag'],
   [14,'d_brunnen','stehen','Füttert am Brunnen die Tauben'],[15,'brett','stehen','Schaut, wat aus dem Kotten geworden is'],[16,'bank','sitzen','Ruht sich auf der Bank vor dem Kotten aus'],
   [17,'d_rathaus','stehen','Schließt das Rathaus ab'],[18,'d_platz','stehen','Dreht seine Abendrunde'],[19,'tuer_alfons','weg','Ist zu Hause'],[22,'tuer_alfons','weg','Schläft']],
   after:[[0,'tuer_alfons','weg','Schläft'],[8,'d_kirche','stehen','Dreht seine Morgenrunde um die Kirche'],[9,'d_bank','sitzen','Liest Zeitung auf der Bank unter der Linde'],
   [11,'d_platz','stehen','Plaudert auf dem Dorfplatz'],[12,'tuer_alfons','weg','Isst zu Mittag'],[14,'d_brunnen','stehen','Füttert am Brunnen die Tauben'],
   [15,'brett','stehen','Schaut bei dir auf dem Hof vorbei'],[16,'bank','sitzen','Ruht sich auf der Bank vor dem Kotten aus'],[17,'tuer_alfons','weg','Gießt seine Tomaten'],
   [22,'tuer_alfons','weg','Schläft']]}};

 // ---------- Einstieg (Heinz gibt Tipps) ----------
 // Ersatz-Tipps, falls STORY keine Szenen hat (sonst zeigt GAME.tip() die laufende Story-Aufgabe)
 const tips=[
  {id:'saat',text:'Moin! Ich bin Heinz von nebenan. Tipp ein leeres Feld an und säe Weizen – die Saat ist umsonst.'},
  {id:'ernte',text:'Der Weizen ist reif! Tipp das Feld an und ernte ihn. Danach ist das Feld leer und du säst neu.'},
  {id:'kotten',text:'Der alte Kotten hat ein Loch im Dach. Tipp ihn an und reparier ihn – dann hast du wieder ein Zuhause.'},
  {id:'holz',text:'Für die Scheune brauchst du Holz. Oben am Wegweiser geht’s ins Geisterholz – da liegt genug Bruchholz.'},
  {id:'scheune',text:'Mit dem Holz kannst du die Scheune flicken. Dann passt auch viel mehr hinein.'},
  {id:'auftrag',text:'Am Auftragsbrett vorm Kotten hängen die Wünsche der Nachbarn. Liefer was ab – dat gibt Taler und Erfahrung.'},
  {id:'shop',text:'Im Laden gibt’s Ställe, Felder und Bäume – die stellst du selbst auf. Wie wär’s mit einem Hühnerhof und zwei Hühnern?'},
  {id:'reden',text:'Sprich ruhig mal mit den Nachbarn – tipp sie einfach an. Einmal am Tag freuen se sich besonders.'},
  {id:'stand',text:'Der Hofstand an der Straße ist umgekippt. Reparier ihn, dann kaufen Reisende deine Waren.'},
  {id:'ausbau',text:'Felder und Ställe kannst du ausbauen. Dann gibt’s mehr Ertrag. Schau mal auf die Sterne in der Karte.'}];
 const tipEnergy='Du bist ganz schön geschafft. Schlaf eine Nacht, dann ist deine Energie wieder voll. Ein neues Level gibt auch welche.';
 const tipFull='Deine Scheune ist fast voll! Liefer Aufträge, verkauf wat oder bau die Scheune mit Holz aus.';

 // Erfahrung fürs Aufräumen: kleine Sachen 1, große ein paar mehr
 // Was beim Wegräumen abfällt, was man beim Ernten findet und wie das Unkraut nachwächst (Vorschlag vom 23.12.2026)
 const raeumFund={kiesel:{stein:1},tot:{holz:1},baum:{holz:2},totgross:{holz:2},baumgross:{holz:4},stumpf:{holz:1},stamm:{holz:2},stammgross:{holz:4},zaun:{holz:1},schrott:{holz:2},schuppen:{holz:5},stein:{stein:1},fels:{stein:2},felsen:{stein:4}};
 const zeug={axt:{lv:2,name:'Axt',many:'Äxte'},spitzhacke:{lv:4,name:'Spitzhacke',many:'Spitzhacken'},saege:{lv:3,name:'Säge',many:'Sägen'},schaufel:{lv:6,name:'Schaufel',many:'Schaufeln'}};
 // zeugLevel = Werkzeuge je Levelaufstieg, zeugFund = Chance je Ernte, steinFund = Chance je Feldernte (spätestens jedes dritte Mal), krautFund = Chance beim Jäten; nach = Pause (Spielminuten), Höchstzahl
 const wild={zeugLevel:2,zeugFund:.06,steinFund:.35,krautFund:.06,nachStunden:8,nachMax:45,nachGross:2};
 const raeumXp={kiesel:1,unkraut:1,distel:1,pfuetze:1,busch1:1,zaun:1,schild:1,tor:1,leine:1,scheuche:1,pflug:2,busch:2,hecke:2,stumpf:2,stein:2,tot:2,fels:3,baum:3,stamm:3,schrott:3,totgross:4,stammgross:4,felsen:4,baumgross:5,schuppen:6,tuempel:5,see:8};
 return{auftrag,raeumXp,raeumFund,zeug,wild,baumStufen,village,planFix,items,order,crops,types,icons,foot,standOff,repair,repairAnim,repairSec,shop,placeGap,upTime,recipes,next,maxLv,levelReward,levelExtra,orderMinLv,energy,start,npcs,heartPts,moods,talkAgain,weatherLine,heartUp,
  orderWants,orderQty,orderFirst,orderPause,stall,daily,dailyReward,dailyBonus,tips,tipEnergy,tipFull}})();
