/* ===== PROBE: Geschichte „Nur übers Wochenende“, Level 2 bis 10 (24.12.2026) =====
   Es kommt immer nur einer auf einmal dazu. Wer noch nicht dran war, steht auch nicht auf dem Hof herum (ST.kennt: Figur -> Szene, in der man sich kennenlernt).
   Vorschlag für „Neuer Anfang (Probe)“. Ersetzt dort die alten Szenen von Kapitel 2 bis 5; ab Level 10 geht es weiter wie bisher.
   Zusätzlich zu den Schlüsseln in story.js:
   fertig:id = Szene gelesen und ihre Aufgabe geschafft · seit:{…} = so oft, gezählt ab dem Gespräch · statt = alte Szene, die sie ersetzt (für alte Spielstände)
   side mit task = Aufgabe nebenbei, verdrängt die Hauptaufgabe nicht · nimm = eins davon wird beim Gespräch aus der Scheune genommen */
const PROBE_STORY=ST=>{
 const say=who=>(text,mood)=>mood?{who,text,mood}:{who,text};
 const H=say('heinz'),A=say('aenne'),J=say('jupp'),M=say('marlies'),B=say('alfons'),D=say('du'),E=say('erzaehler'),Z=say('zimmerer'),G=say('gisela'),L=say('ludger'),O=say('opa'),W=say('oma'),Ot=say('opa_tel'),Wt=say('oma_tel');Object.assign(ST.who,{opa:'Opa',oma:'Oma',opa_tel:'Opa am Telefon',oma_tel:'Oma am Telefon'});
 const ab=ST.scenes.findIndex(s=>s.id==='k6_ruecktritt'),bleibt=new Set(['k1_scheune','e_trueffel']);
 const ZAHL=['null','eine','zwei','drei','vier','fünf','sechs','sieben','acht','neun','zehn','elf','zwölf'];
 const stumpf='hi:stumpf:12.8:9.0',alt=ST.scenes.filter((s,i)=>i>=ab||ST.anfangWeg.includes(s.id)||bleibt.has(s.id));
 const N=(id,when,lines,o)=>({id,chapter:+id[1]<4?2:+id[1]<7?3:5,once:true,nurWild:true,when,lines,...(o||{})}),T=(text,goal)=>({text,goal});
 const neu=[
  // ---------- Level 2: Leben auf den Hof ----------
  N('n2_zettel',{fertig:'k1_scheune'},[
    H('Da hängt ja schon wieder ein Zettel! Elf Jahre war an dem Brett bloß der Specht.','froh'),
    D('Ich wollte eigentlich nur nach dem Dach gucken.'),
    H('Hast du doch. Dat Dach is drauf. Aber dat Feld will auch wat.','lacht')],
   {statt:'k2_auftrag',task:T('Ernte noch einmal Weizen',{seit:{ernte:1}}),reward:{taler:10}}),
  N('n2_stumpf',{fertig:'n2_zettel'},[
    H('Getz brauchst du Platz für Viecher. Der Baumstumpf auf der Wiese muss weg.'),
    H('Hier, noch ’ne olle Axt. Einen Stumpf schafft se noch, dann hat se Feierabend. Wie ich.','lacht'),
    H('Und zwei neue leg ich dir dazu. So is dat mit Werkzeug: Jedes hält einmal, dann is et hin. Neue gibt’s bei jedem Level.')],
   {statt:'w_axt',klar:{weg:stumpf},task:T('Räum den Baumstumpf auf der Wiese weg',{weg:stumpf}),reward:{zeug:{axt:3}}}),
  N('n2_stall',{fertig:'n2_stumpf'},[
    H('Da passt getz ’n Hühnerhof hin! Den gibt’s im Shop. Steht noch Gestrüpp im Weg, leuchtet et rot. Dat räumst du gleich mit weg.','froh'),
    Z('Dat Aufbauen machen wir. Zwei Minuten. Benno sacht, anderthalb.'),
    D('Benno hat doch gar nichts gesagt.')],
   {klar:{bought:'huehner'},statt:'e_shop',task:T('Kaufe im Shop einen Hühnerhof und stell ihn auf',{bought:'huehner'})}),
  N('n2_huehner',{fertig:'n2_stall'},[
    H('’n leerer Stall legt keine Eier. Hol dir im Shop zwei Hühner dazu, braune oder weiße.','froh'),
    H('Legen tun se nur am Tag. Nachts wollen se ihre Ruhe. Da haben wir wat gemeinsam, die Hühner und ich.','lacht')],
   {klar:{tiere:'huehner'},statt:'e_huehner',task:T('Kaufe im Shop dein erstes Huhn',{tiere:'huehner'}),reward:{xp:3}}),
  N('n2_eimer',{after:'n2_huehner',count:{eier:1}},[
    H('Die ollen Steine neben dem Kotten, dat war der Brunnen. Da hat dein Opa jeden Morgen den ersten Eimer hochgeholt. Vor dem Kaffee.'),
    H('Fünf Steine und vier Holz, dann steht er wieder. Die kleinen Steine auf der Wiese hebst du einfach auf. Und beim Ernten kommen auch welche aus dem Acker, die wachsen hier praktisch mit.','lacht')],
   {side:true,klar:{repaired:'brunnen'},statt:'w_brunnen',task:T('Repariere den Brunnen',{repaired:'brunnen'})}),
  N('n2_platsch',{repaired:'brunnen'},[
    E('Die Kurbel quietscht, der Eimer sinkt. Ganz unten platscht es.'),
    H('Hörst du dat? So hat hier früher jeder Morgen angefangen.','froh'),
    D('Dann fängt er ab jetzt wieder so an.')],{ort:'brunnen',side:true,statt:'w_brunnen_da',reward:{taler:15}}),
  N('n2_baum',{bought:'apfel'},[
    H('Ein Apfelbaum! Den pflanzt man nur einmal, und dann wächst dat Obst von selbst nach.','froh'),
    D('Der trägt aber nicht gleich morgen, oder?'),
    H('Nee. Der braucht Zeit. Die hat man hier.','lacht')],{side:true,statt:'e_baeume'}),

  // ---------- Sonntagabend: Der Bus war da (Film in intro.js) oder hat umsonst gehupt ----------
  N('n2_buszettel',{bus:2},[
    E('Am Tor steckt ein Zettel, mit Bleistift geschrieben: „Sonntag, sechs Uhr. Dreimal gehupt, keiner kam. Hab mir schon gedacht, dass du bleibst. Dein Busfahrer“'),
    D('Schon sechs Uhr durch? Das hab ich gar nicht gemerkt.'),
    D('Opa? Ich bin noch auf dem Hof. Ich bleib noch ein bisschen, ja?'),
    Ot('Soso. Nur übers Wochenende.','froh'),
    Wt('Hab ich doch gesacht! Dat macht zehn Taler, mein Lieber.','lacht')],
   {side:true,je:()=>{const n=Math.floor((CORE.time().dayIndex-14)/7);return[n<2?E('Am Tor steckt ein Zettel, mit Bleistift geschrieben: „Sonntag, sechs Uhr. Dreimal gehupt, keiner kam. Hab mir schon gedacht, dass du bleibst. Dein Busfahrer“'):E('Am Tor stecken '+(n<13?ZAHL[n]:'lauter')+' Zettel vom Busfahrer. Auf jedem steht dasselbe: „Sonntag, sechs Uhr. Gehupt, keiner kam.“ Auf dem letzten steht noch: „Ich wink einfach.“'),
    n<2?D('Der Bus! Den hab ich vor lauter Arbeit vergessen.'):D('Ich wollte doch nur übers Wochenende bleiben.'),D('Opa? Ich bin noch auf dem Hof. Ich bleib noch ein bisschen, ja?'),Ot('Soso. Nur übers Wochenende.','froh'),Wt('Hab ich doch gesacht! Ich hab zehn Taler gewettet, dat du bleibst.','lacht'),Ot('Die zahl ich gern.')]}}),
  N('n2_geblieben',{bus:1,tag:1},[
    H('Der Bus is ohne dich gefahren. Dat weiß getz jeder, so laut wie der hupt.','lacht'),
    D('Ich bleib noch ein bisschen. Hier ist ja noch so viel zu tun.'),
    H('Dat hört auch nich auf. Dat is ja dat Schöne.','froh')],{side:true}),

  // ---------- Level 3: Das Rad am Bach (Reihenfolge von Bastian, 31.12.2026: Mühle früh, Angelsteg erst auf 11, Brücke erst auf 15) ----------
  N('n3_muehle',{level:3,tiere:'huehner'},[
    H('Hömma, hörst du dat? Nix. Früher hat man von hier die Mühle klappern gehört. Den ganzen Tag.','nachdenklich'),
    H('Dat Rad hängt schief im Bach, und die Mauern sind mehr Efeu als Stein. Aber der Mahlstein, der is noch gut. Der is ja auch aus Stein.','lacht'),
    Z('Dat Rad kriegen wir wieder dran. Benno is schon mal reingeklettert.'),
    Z('Et hat sich gedreht. Benno auch.','lacht')],
   {statt:'n3_bruecke',klar:{repaired:'wassermuehle'},ort:'wassermuehle',task:T('Repariere die Wassermühle am Bach',{repaired:'wassermuehle'})}),
  N('n3_haelt',{fertig:'n3_muehle'},[
    E('Vor der Mühle steht einer mit den Händen in den Taschen und hört dem Rad zu.'),
    J('Sie klappert. Dat ich dat noch erleb! Willi mein Name, Wirt von der „Linde“. Also, wenn se offen wär.','froh'),
    J('Dat Klappern hört man bis ins Dorf. Ich hab gedacht, ich träum. Dann hab ich gemerkt, ich hab ja gar nich geschlafen.','lacht'),
    J('Komm ma mit rüber nach Lindenbrook. Is nich mehr viel los, aber dat musst du gesehen haben.')],
   {ort:'wassermuehle',statt:'k2_dorf',klar:{first:'dorf'},task:T('Besuche das Dorf Lindenbrook',{first:'dorf'}),reward:{taler:20}}),
  N('n3_saege',{level:3,repaired:'wassermuehle',after:'n3_haelt'},[
    Z('Hier, ’ne Säge. Damit kriegst du alles klein, wat noch steht. Für Gestrüpp und Stümpfe nimmst du die Axt.'),
    Z('Benno sacht, du sollst zur Seite gehen, bevor der Baum fällt. Dat war wichtig, dat hat er sogar gezeigt.')],
   {side:true,statt:'n8_baeume',reward:{zeug:{saege:1}}}),
  N('n3_still',{fertig:'n3_haelt',wach:1},[
    E('Eine alte Linde, ein Brunnen, eine Kirche. In der Bäckerei sind die Läden zu, im Gasthaus ist es dunkel.'),
    J('Dat da is meine. Die „Linde“. Samstags hat man die früher bis zu eurem Hof gehört.','nachdenklich'),
    D('Und warum ist sie zu?'),
    J('Weil keiner mehr kam. Und wo keiner kommt, da geht keiner hin.'),
    J('Wenn du hier wat heile machen willst: Dat muss der Werner unterschreiben, unser Bürgermeister. Der unterschreibt alles, wenn et nix kostet.','lacht')],
   {statt:'n3_platz',reward:{taler:15}}),

  N('n3_schild',{level:3,after:'n3_still',tag:1},[
    H('Dat Schild an der Einfahrt, da steht noch „Opas Hof“ drauf. Also, wenn man weiß, dat et da steht.','lacht'),
    D('Eigentlich passt das ja nicht mehr so ganz.'),
    H('Dann bau dir ’n neues und schreib drauf, wat du willst. Nur nich „Heinz“, sonst krieg ich deine Rechnungen.','lacht')],
   {ort:'hofschild',side:true,klar:{repaired:'hofschild'},task:T('Bau das Hofschild neu und gib deinem Hof einen Namen',{repaired:'hofschild'})}),

  // ---------- Level 4: Der Duft ----------
  N('n4_weizen',{level:4,after:'n3_muehle'},[
    E('Am Feldrand steht eine Frau mit weißer Schürze und hat die Augen zu.'),
    A('Psst. Ich riech grad. Dat is Weizen. Richtiger Weizen.','froh'),
    A('Martina Hölscher, Bäckerin. Aus deinen drei Weizen hab ich Grütze gekocht. Grütze! Ich!'),
    A('Mein Ofen is vor sechs Jahren gerissen. Im Shop gibt’s ’n Backhaus. Stell et auf, dann bring ich dir dat Backen bei, Schätzken.')],
   {statt:'k3_start',schon:[{bought:'ofen'},3,A('Mein Ofen is vor sechs Jahren gerissen. Aber du hast ja schon ’n Backhaus! Dann bring ich dir dat Backen bei, Schätzken.')],task:T('Kaufe im Shop ein Backhaus und stell es auf',{bought:'ofen'})}),
  N('n4_hacke',{level:4,after:'n4_weizen',bought:'ofen'},[
    Z('So, dat Backhaus steht. Die Spitzhacke lass ich dir da. Damit gehen die dicken Steine auf deiner Wiese weg.'),
    Z('Neues Werkzeug gibt’s bei jedem Level. Manchmal liegt eins im Acker, und im Shop is auch welches. Hält alles einmal, sacht Benno. Also, er hat eine kaputt gemacht.','lacht')],
   {side:true,statt:'n5_ueber',reward:{zeug:{spitzhacke:1}}}),
  N('n4_klappe',{fertig:'n4_weizen'},[
    A('Dat Backhaus antippen und Brot aussuchen. Ein Sack Mehl rein, dann heißt et warten. Mehl machst du dir in deiner Mühle, aus Weizen.'),
    A('Und die Klappe bleibt zu! Wer alle zwei Minuten guckt, backt Knäckebrot.')],
   {ort:'ofen',statt:'e_backhaus',task:T('Backe dein erstes Brot',{first:'backen'})}),
  N('n4_mehl',{fertig:'n4_klappe'},[
    E('Der Duft zieht über den Hof, über die Wiese, bis an die Landstraße.'),
    A('Kruste gut. Krume gut. Schätzken, dat is ein Brot.','stolz'),
    A('Getz hab ich wat im Auge. Mehl wahrscheinlich.')],
   {ort:'ofen',statt:'k3_brot',task:T('Erfülle zwei Aufträge am Brett',{seit:{auftrag:2}}),reward:{taler:20,xp:5}}),

  // ---------- Level 5: Einer jault, einer mauert ----------
  N('n5_jaulen',{level:5,after:'n4_weizen'},[
    E('Heute Nacht hat es neben dem Kotten geraschelt. In der kaputten Hundehütte liegt ein Knochen. Frisch.'),
    H('Da is einer schneller weg, als du gucken kannst. Ich könnt dir nich ma sagen, wat dat für einer is.','lacht'),
    H('Mach die Hütte heile. Wer nachts aufpasst, der hat ’n dichtes Dach verdient. Dann kommt er vielleicht raus.')],
   {ort:'hundehuette',klar:{first:'hund'},statt:'e_hund',task:T('Repariere die Hundehütte und such dir einen Hund aus',{first:'hund'})}),
  N('n5_bleibt',{after:'n5_jaulen',first:'hund'},[
    H('Kiek an. Mich hat dat Tier nie rangelassen, und dir läuft et hinterher.','froh'),
    H('Nachts wird in der Hütte geschlafen. Und wenn du im Geisterholz Rehe gucken willst, bleibt der Hund zu Hause.'),
    D('Na, dann zeig mir mal dein Zuhause.','froh')],
   {ort:'hundehuette',statt:'e_hund_da'}),
  N('n5_streifen',{after:'n5_bleibt',tag:1,naechster:'n5_bleibt'},[
    E('Der Hund bleibt am Tor stehen. Das Gras davor ist kurz. Nur ein Streifen, genau einen Rasenmäher breit.'),
    D('Heinz? Hat hier jemand gemäht? Die ganzen elf Jahre?'),
    H('Wat? Weiß ich nix von.'),
    D('Aber nur vor unserem Tor.'),
    H('Der Mäher zieht halt nach links.','nachdenklich')],
   {side:true}),
  N('n5_mauern',{level:5,after:'n5_bleibt'},[
    H('Martina redet nur noch von deinem Backhaus. Da hab ich gedacht: Dann mauern wir ihren Ofen eben auch wieder auf.'),
    H('Der Werner hat schon unterschrieben. Ungelesen. Hauptsache, et kostet die Gemeinde nix.','lacht'),
    H('An der Bäckerei im Dorf steht, wat fehlt. Bring einfach, wat du grad hast.'),
    Z('Mauern können wir auch. Also ich. Benno kann den Mörtel angucken.','lacht')],
   {statt:'e_projekte',task:T('Bring alles zusammen, was Martinas Bäckerei braucht',{project:'baeckerei'}),klar:{project:'baeckerei'}}),
  N('n5_liesel',{tiere:'kuehe'},[
    H('Schwarzbunte! Die da vorne guckt genau wie meine Liesel.','froh'),
    H('Gemolken wird am Tag, ab sechs Uhr. Vorher tritt se. Frag nicht, woher ich dat weiß.','lacht')],{ort:'kuehe',side:true,statt:'e_kuehe'}),

  // ---------- Level 6: Vier Brötchen ----------
  N('n6_broetchen',{project:'baeckerei'},[
    E('Zum ersten Mal seit sechs Jahren brennt in der Bäckerei Licht. Es duftet bis zur Kirche.'),
    H('Ein Brötchen, Martina. Ach wat, gib mir vier. Ich hab sechs Jahre nachzuholen.','lacht'),
    A('Du musst warten, Heinz. Dat erste gehört dem Kind vom Kotten.','stolz')],
   {ort:'baeckerei',statt:'k3_baeckerei',task:T('Erfülle zwei Aufträge am Brett',{seit:{auftrag:2}}),reward:{taler:60,xp:15,items:{brot:1}}}),

  N('n4_verkehr',{level:6,fertig:'n4_mehl'},[
    H('Heute sind zwei Autos vorbeigekommen! Gut, dat zweite war dat erste, bloß zurück.','lacht'),
    H('Unten an der Straße liegt noch der alte Hofstand. Stell den auf, dann hält auch mal einer an.')],
   {statt:'k4_start',schon:[{repaired:'stand'},1,H('Und der alte Hofstand steht auch schon wieder. Kein Wunder, dat da einer anhält.','froh')],task:T('Repariere den Hofstand an der Straße',{repaired:'stand'})}),
  N('n4_preis',{fertig:'n4_verkehr'},[
    H('Stand antippen, Ware rein, Preis dran. Billig geht fix, teuer dauert.'),
    H('Du musst nicht danebenstehen. Dat macht die Leute nur nervös, sacht meine Frau immer, wenn ich danebensteh.')],
   {ort:'stand',statt:'e_hofstand',task:T('Verkaufe etwas am Hofstand',{first:'verkauf'})}),
  N('n4_radlerin',{fertig:'n4_preis'},[
    E('Eine Radfahrerin hält an, kauft und schaut sich um. „Schön habt ihr’s hier“, sagt sie.'),
    H('Hast du dat gehört? Sonst fragen die Leute nur, wo et hier wieder rausgeht.','froh')],
   {side:true,statt:'k4_verkauf',reward:{taler:15}}),
  N('n6_schule',{level:6,after:'n5_mauern'},[
    M('Guten Tag! Sabine Kemper, die Lehrerin. Meine zwölf Schulkinder wollen wissen, wer hier Licht hat.','froh'),
    M('Wir haben abgestimmt. Elf sind für ein Gespenst.'),
    D('Und das zwölfte?'),
    M('Für zwei Gespenster.','lacht'),
    M('Ein Hof, auf dem wieder etwas wächst, ist bei uns Unterrichtsstoff. Dürfen wir zugucken?')],
   {statt:'n2_zettel',side:true,task:T('Ernte viermal auf deinen Feldern, die Schulkinder zählen mit',{seit:{ernte:4}}),reward:{taler:30}}),
  N('n6_gezaehlt',{fertig:'n6_schule'},[
    M('Vier Ernten! Die Kinder haben mitgeschrieben. Das Gespenst ist jetzt mit elf zu eins abgewählt.','lacht')],
   {side:true,statt:'n2_zettel',reward:{taler:20}}),

  // ---------- Level 7: Kuchen fürs Schulamt ----------
  N('n7_schulamt',{level:7,project:'baeckerei',after:'n6_schule'},[
    M('Morgen kommt das Schulamt. Wird es bei mir auch nur ein Kind weniger, machen die zu.','ernst'),
    M('Ich habe gelesen, dass man mit Kuchen im Mund schlecht Nein sagen kann.'),
    D('Dann back ich besser einen großen.'),
    M('Milch brauchst du dafür auch. Zwei Kühe auf der Weide wären also nicht verkehrt.')],
   {statt:'k5_start',task:T('Back einen Butterkuchen für die Schule (Backhaus Stufe 2, Milch von der Kuh)',{seit:{kuchen:1}})}),
  N('n7_vorerst',{fertig:'n7_schulamt',naechster:'n7_schulamt'},[
    M('Der Herr vom Schulamt hat zwei Stücke gegessen und „vorerst“ gesagt.'),
    M('„Vorerst“ ist das schönste Wort, das ich von denen je gehört habe.','froh')],
   {side:true,statt:'k5_start',nimm:['butterkuchen','apfelkuchen'],reward:{taler:60,xp:12}}),

  // ---------- Level 8: Butter und der leere Stuhl ----------
  N('n8_butter',{level:8,fertig:'n7_schulamt'},[
    A('Frische Brötchen hab ich getz. Und wat kommt da drauf? Luft?','lacht'),
    A('Du hast doch Kühe. Dann stell dir ’ne Molkerei hin! Milch ins Fass und stampfen, bis et anders klingt. Dann is et Butter.'),
    A('Meine Mutter hat dabei gesungen. Ich nich. Bei mir wird die Milch davon sauer.')],
   {statt:'n6_glas',task:T('Stell eine Hofmolkerei auf und mach dein erstes Stück Butter',{seit:{r_butter:1}})}),
  N('n8_drauf',{fertig:'n8_butter'},[
    A('Dat is se. Genau so hat früher der Sonntag geschmeckt.','stolz'),
    H('Ich kann dat noch nich beurteilen. Gib ma noch ’n Brötchen.','lacht')],
   {side:true,statt:'n6_drauf',nimm:['butter'],reward:{taler:50,xp:12}}),
  N('n8_linde',{level:8,project:'baeckerei',after:'n8_butter'},[
    J('Martina hat wieder auf, bei dir klappert die Mühle. Wat hab ich da noch für ’ne Ausrede? Ich mach die „Linde“ wieder auf.','froh'),
    J('Neun Jahre is da kein Licht. Die Theke hab ich trotzdem jede Woche poliert. Die kann ja nix dafür.'),
    J('Wat fehlt, steht an der Tür. Lass dir Zeit. Wat neun Jahre zu war, läuft im Winter auch nich weg.'),
    J('Unterschrieben is schon. Und diesmal kommt die Fritteuse nach draußen.','lacht')],
   {statt:'k5_start',task:T('Bring alles zusammen, was die „Linde“ braucht',{project:'kneipe'}),klar:{project:'kneipe'}}),
  N('n8_angezapft',{project:'kneipe'},[
    E('In der „Linde“ geht eine Lampe an. Dann noch eine. Auf dem Dorfplatz bleiben die Leute stehen.'),
    J('Herrschaften, et is angezapft! Dat erste geht aufs Haus. Dat zweite auf Heinz.','lacht'),
    H('Dat hab ich gehört, Willi.')],
   {ort:'kneipe',statt:'k5_linde',task:T('Geh ins Dorf und tipp die „Linde“ an',{count:{linde:1}}),reward:{taler:100,xp:25}}),
  N('n8_stuhl',{fertig:'n8_angezapft'},[
    D('Es ist rappelvoll. Warum setzt sich denn da in der Ecke keiner hin?'),
    J('Dat is der Platz von deinem Opa.','nachdenklich'),
    H('Setz dich. Der kommt so schnell nich, der sitzt an der Nordsee und guckt aufs Wasser.')],{ort:'kneipe',statt:'k5_linde'}),
  N('n8_anruf',{fertig:'n8_stuhl',tag:1,naechster:'n8_stuhl'},[
    E('Am nächsten Tag klingelt das Telefon.'),
    Ot('Na? Der Heinz sacht, du hast auf meinem Stuhl gesessen.'),
    D('Ja, Opa. Der wackelt.'),
    Ot('Der hat immer gewackelt. Nich reparieren!','ernst'),
    Wt('Frag, ob dat Kind auch wat Warmes isst!'),
    Ot('Oma fragt, ob du wat Warmes isst.','lacht')],{side:true}),

  // ---------- Level 9: Der Rastplatz ----------
  N('n9_rast',{level:9,after:'n8_stuhl'},[
    H('Gestern is hier einer mit dem Rad durch. Der hat gefragt, wo man sich hinsetzen kann. Ich hab gesacht: Auf dat Rad.','lacht'),
    H('Da vorne war früher ’n Rastplatz. Mit Tisch und Bank. Da saßen se sonntags wie die Hühner auf der Stange, nur bunter.'),
    H('Mach den heile, dann halten se wieder an. Und wer sitzt, der kriegt Hunger.')],
   {ort:'rastplatz',klar:{repaired:'rastplatz'},task:T('Repariere den Rastplatz',{repaired:'rastplatz'})}),
  N('n9_hosen',{fertig:'n9_rast'},[
    H('Da sitzen se getz wieder. In den engen Hosen.','nachdenklich'),
    D('Willst du nicht auch mal mitfahren, Heinz?'),
    H('Ich hab ’n Trecker. Der hat auch ’n Sattel, und der is weicher.','lacht')],
   {side:true,reward:{taler:60}}),

  // ---------- Level 10: Zweiundfünfzig ----------
  N('n10_schild',{level:10,after:'n8_stuhl'},[
    E('Am Gartentor steht ein Mann im Anzug. Er hat ein Formular dabei und einen Schraubenzieher.'),
    B('Tenbrink, Bürgermeister. Ich hör, du bist seit zehn Wochen übers Wochenende hier.'),
    D('Es war viel zu tun.'),
    B('Dann unterschreib mal da.'),
    D('Was unterschreib ich denn?'),
    B('Dat du hier wohnst. Dann sind wir zweiundfünfzig.','stolz'),
    D('Und wenn ich wieder gehe?'),
    B('Dann muss ich dat Schild wieder abschrauben. Mach dat nich. Die eine Schraube klemmt.','lacht')],
   {statt:'k6_ruecktritt',reward:{taler:100},je:()=>{const n=Math.floor((CORE.time().dayIndex-20)/7),w=n<2?'eigentlich nur':n<13?'seit '+ZAHL[n]+' Wochen':n<17?'seit fast einem Jahr':'seit über einem Jahr';
    return[E('Am Gartentor steht ein Mann im Anzug. Er hat ein Formular dabei und einen Schraubenzieher.'),B('Tenbrink, Bürgermeister. Ich hör, du bist '+w+' übers Wochenende hier.'),D('Es war viel zu tun.'),B('Dann unterschreib mal da.'),D('Was unterschreib ich denn?'),B('Dat du hier wohnst. Dann sind wir zweiundfünfzig.','stolz'),D('Und wenn ich wieder gehe?'),B('Dann muss ich dat Schild wieder abschrauben. Mach dat nich. Die eine Schraube klemmt.','lacht')]}}),
  N('n10_wiese',{level:10,after:'n10_schild',tag:1,naechster:'n10_schild'},[
    E('Auf der Wiese steht ein Mann mit einem Maßband. Eine Frau mit einem roten Haushaltsbuch guckt ihm zu.'),
    L('Averbeck, Averbeck Bau! Ich mess nur. Hier passt ’n prima Parkplatz hin.','lacht'),
    D('Das ist meine Wiese.'),
    G('Siehste, Jürgen. Renate Vornholt, Landfrauen. Ich hab dat durchgerechnet. Zu teuer, zu grau und keiner will ihn.'),
    L('Ich lass mal meine Karte da.'),
    G('Und wenn du wat fürs Dorf tun willst: Dat Brett hängt voll. Dat kost nix.')],
   {task:T('Erfülle drei Aufträge am Brett',{seit:{auftrag:3}})}),
  N('n7_speck',{level:10,fertig:'n10_wiese'},[
    J('Die „Linde“ läuft getz. Die Leute sitzen, die Leute trinken, und dann gucken se mich an und fragen nach Bratkartoffeln.'),
    D('Und was sagst du dann?'),
    J('Dat ich keinen Speck hab. Bratkartoffeln ohne Speck, dat is nur Gemüse mit schlechter Laune.','lacht'),
    J('Stell dir ’n Schweinestall hin. Bentheimer, die mit den Flecken. Die fressen Kartoffeln, also pflanz gleich welche mit.')],
   {statt:'e_schweine',klar:{tiere:'schweine'},task:T('Kaufe einen Schweinestall und dein erstes Schwein',{tiere:'schweine'})}),

  // ---------- Level 11: Der Fischer ----------
  N('n11_steg',{level:11,after:'n8_stuhl'},[
    J('Da unten am Bach, dat war dem Dorf sein Angelsteg. Elf Jahre hab ich den nur von weitem angeguckt.'),
    D('Das ist doch Opas Steg.'),
    J('Dat hat dein Opa auch immer gesacht. Mach den heile, und die Hütte daneben gleich mit. Dann schick ich dir einen vorbei, der wat davon versteht.','lacht')],
   {ort:'angel',statt:'n3_haelt',klar:{repaired:'angel'},task:T('Repariere die Fischerhütte mit dem Angelsteg',{repaired:'angel'})}),
  N('n3_forellen',{repaired:'angel',after:'n11_steg'},[
    {who:'fischer',text:'Moin. Schön leise hier.'},
    D('Hallo! Hat Willi dich geschickt?'),
    {who:'fischer',text:'Der Willi redet mir zu laut für die Fische. Da bin ich lieber selbst gekommen. Ich hab den Fischladen im Dorf.'},
    {who:'fischer',text:'Da vorne steht ein Rotauge. Tipp den Steg an, ich sag dir, wann du ziehen musst.'}],
   {ort:'angel',statt:'e_angeln',task:T('Angle einmal am Steg',{first:'angeln'})}),
  N('n11_hose',{fertig:'n3_forellen'},[
    J('Für ’nen Anfänger war dat ordentlich. Dein Opa hat am ersten Tag nur sich selber geangelt. An der Hose.','lacht')],
   {side:true,statt:'n3_platz',reward:{taler:80}}),

  // ---------- Level 12: Opa und Oma zu Besuch (Taxi und Rundgang: besuch.js) ----------
  N('n12_anruf',{level:12,after:'n8_anruf',tag:1,naechster:'n8_anruf'},[
    E('Das Telefon klingelt. Im Hintergrund schreien Möwen.'),
    Ot('Sach ma, is dat Tor zu Hause noch schwer aufzukriegen? Nur mal so gefragt.'),
    D('Kommst du etwa vorbei, Opa?'),
    Ot('Ich? Nee. Wie kommste denn da drauf?'),
    Wt('Dat Taxi is da, komm getz!','lacht'),
    Ot('Bis gleich.')],{side:true}),
  N('n12_da',{after:'n12_anruf',besuch:'n12_da'},[
    O('Da is et ja. Unser Tor.','nachdenklich'),
    D('Opa! Oma! Ihr bleibt doch übers Wochenende?','froh'),
    O('Nur auf ’n Kaffee. Dat Taxi holt uns nachher wieder ab.'),
    W('Dat hat er damals auch gesacht. „Nur für einen Winter ans Meer.“ Dat is elf Jahre her.','lacht')],
   {side:true,task:T('Geh mit Opa und Oma über den Hof',{after:'n12_kotten'})}),
  N('n12_huehner',{after:'n12_da',besuch:'n12_huehner'},[
    O('Du hast die Hühner da hin, wo Oma se immer haben wollte.','nachdenklich'),
    W('Dreißig Jahre hab ich dat gesacht. Dreißig Jahre! Und du stellst se einfach da hin.','stolz'),
    D('Das war Zufall.'),
    W('Dat war Geschmack.','lacht')],
   {side:true,je:(S,L)=>{let n=0;for(const o of L)if(o.type==='huehner'&&S.obj[o.id])n+=S.obj[o.id].tiere||0;
    return[O('Du hast die Hühner da hin, wo Oma se immer haben wollte.','nachdenklich'),W('Dreißig Jahre hab ich dat gesacht. Dreißig Jahre! Und du stellst se einfach da hin.','stolz'),D('Das war Zufall.'),W('Dat war Geschmack.','lacht'),
     ...(n>=5?[O('Und so viele! Wir hatten drei. Eins davon war der Hahn.')]:[])]}}),
  N('n12_streifen',{after:'n12_da',besuch:'n12_streifen'},[
    E('Opa bleibt am Tor stehen. Er guckt auf den Grasstreifen, genau einen Rasenmäher breit.'),
    O('Heinz. Hast du hier elf Jahre lang gemäht?'),
    H('Der Mäher zieht nach links.','nachdenklich'),
    O('Dat hat der schon gemacht, als ich ihn dir verkauft hab.','lacht'),
    W('Danke, Heinz.','froh'),
    H('Da nich für.')],{side:true}),
  N('n12_kotten',{after:'n12_streifen',besuch:'n12_kotten'},[
    O('Dat Dach is drauf. Mehr wollt ich gar nich wissen.','lacht'),
    D('Warum bist du nie hergekommen, Opa?'),
    O('Ich hab gedacht: Wenn da kein Licht mehr brennt, will ich dat nich sehen.','nachdenklich'),
    W('Getz brennt ja wieder eins.','froh')],
   {side:true,je:(S,L)=>{const st=id=>{const o=L.find(o=>o.id===id||o.type===id);return o&&S.obj[o.id]&&(S.obj[o.id].stars||1)||0},h=st('haus');
    return[h>=5?O('Dat is mein letzter Umbau! Den hatt ich nur gezeichnet.','froh'):h>=3?O('Dat soll unser Kotten sein? Der is ja schöner als vorher. Sach dat nich dem Kalle.','froh'):O('Dat Dach is drauf. Mehr wollt ich gar nich wissen.','lacht'),
     S.hund&&S.hund.n?W('Und du bist also '+S.hund.n+'. Na, komm ma her, du kriegst bestimmt auch nix Warmes.','lacht'):st('ofen')>=3?W('Und dat Backhaus! So groß war dat bei mir nie. Ich sach da nix zu. Ich guck nur.','stolz'):W('Und gefegt is auch. Dat hab ich dem Opa nie beigebracht.','lacht'),
     D('Warum bist du nie hergekommen, Opa?'),O('Ich hab gedacht: Wenn da kein Licht mehr brennt, will ich dat nich sehen.','nachdenklich'),W('Getz brennt ja wieder eins.','froh')]}}),
  N('n12_tschuess',{after:'n12_kotten',besuch:'n12_tschuess'},[
    E('Am Tor hupt das Taxi.'),
    O('So. Dann müssen wir ma.'),
    D('Hier ist dein Schlüssel, Opa.'),
    O('Behalt ma. Der hat hier wat zu tun.','stolz'),
    W('Und hier is ’n Kuchen. Damit du wat Vernünftiges isst.','froh'),
    D('Kommt ihr wieder?'),
    W('Nur übers Wochenende.','lacht')],{side:true,reward:{taler:150,items:{apfelkuchen:1}}}),
  // ---------- Level 13: Oma fragt nach ----------
  N('n13_warm',{level:13,after:'n8_anruf',tag:1},[
    E('Das Telefon klingelt. Man hört Oma schon, bevor man den Hörer am Ohr hat.'),
    Wt('Und? Isst du auch wat Warmes?','ernst'),
    D('Ich hab ganz viel Kuchen, Oma.'),
    Wt('Kuchen is kein Mittagessen! Stell dir ’ne Küche auf ’n Hof, und dann gibt et Grünkohl. Mit Speck. Der wärmt bis in die Socken.'),
    Ot('Mach lieber, wat se sacht.','lacht')],
   {task:T('Stell eine Hofküche auf und koch Grünkohl mit Speck',{seit:{r_gruenkohlspeck:1}})}),
  N('n13_socken',{fertig:'n13_warm',naechster:'n13_warm',tag:1},[
    E('Das Telefon klingelt.'),
    Wt('Na, warme Socken?','froh'),
    D('Bis zu den Knien, Oma.','lacht'),
    Ot('Sach ma, is noch wat übrig? Nur mal so gefragt.','nachdenklich')],
   {side:true,reward:{taler:130}}),

  // ---------- Level 14: Reibekuchenfreitag ----------
  N('n9_pfanne',{level:14,after:'n8_stuhl',obst:'kartoffel'},[
    J('Freitag is Reibekuchen. Mit Apfelmus. Dat war hier Gesetz. Neun Jahre lang hat sich keiner dran gehalten.'),
    J('Meine Küche kann alles, nur keine Reibekuchen. Die Fritteuse und ich, wir reden grad nich miteinander.','lacht'),
    J('Aber du hast ja ’n Herd auf ’m Hof. Wenn du den noch ’n Stück ausbaust, passt da auch die große Pfanne drauf.')],
   {task:T('Brate Reibekuchen mit Apfelmus (Hofküche Stufe 2)',{seit:{r_pickert:1}})}),
  N('n9_freitag',{fertig:'n9_pfanne',naechster:'n9_pfanne'},[
    J('Zwölf Leute wollten welche, eine Portion war da. Die haben se mit der Gabel durch zwölf geteilt.','lacht'),
    M('Bei meinen Schulkindern heißt das Bruchrechnen.')],
   {side:true,nimm:['pickert'],reward:{taler:120,xp:16}}),

  // ---------- Level 15: Über den Bach ----------
  N('n15_bruecke',{level:15,after:'n10_schild'},[
    H('Hömma, hinter der alten Brücke liegt auch noch wat von eurem Land. Dat hab ich dir extra nich früher erzählt. Du hattest ja genug zu tun.','lacht'),
    D('Was ist denn da drüben?'),
    H('Wat Schönes. Aber erst muss die Brücke wieder tragen. Getz trägt se grad ma ’ne Ente.'),
    Z('Die kriegen wir hin. Benno hat schon nachgemessen, wie tief dat Wasser is.'),
    Z('Nicht mit Absicht.','lacht')],
   {ort:'bruecke',statt:'n3_bruecke',klar:{repaired:'bruecke'},task:T('Repariere die Brücke über den Bach',{repaired:'bruecke'})}),
  N('n15_drueben',{fertig:'n15_bruecke'},[
    E('Die Bretter knarren, aber sie halten. Drüben steht hohes Gras, und dahinter quakt es.'),
    H('Da hat deine Oma ihre Enten gehabt. Die sind damals nich mit an die Nordsee. Denen war et da zu windig.','lacht')],
   {ort:'bruecke',side:true,statt:'n3_bruecke',reward:{taler:120}}),
  N('n15_mais',{level:15,saat:'mais',after:'n6_schule'},[
    M('Freitag machen wir ein Feuer auf dem Schulhof. Zwölf Kinder, zwölf Stöcke, und nichts zum Draufstecken.'),
    D('Wie wär’s mit Mais?'),
    M('Zwölf Kolben, das wäre wunderbar. Und einen für mich. Also dreizehn.','lacht')],
   {statt:'n14_mus',task:T('Ernte dreizehn Maiskolben für das Feuer der Schule',{have:{mais:13}})}),
  N('n15_satt',{fertig:'n15_mais',naechster:'n15_mais'},[
    M('Alle sind satt geworden. Es gab drei verbrannte Finger, und die gehören alle mir.','lacht')],
   {side:true,statt:'n14_recht',nimm:{mais:13},reward:{taler:190,xp:25}}),
  N('n13_kirsche',{level:16,after:'n8_stuhl'},[
    M('Auf unserem Schulhof stand mal ein Kirschbaum. Den hat derselbe Sturm geholt, der auch das Dach von Heinz mitgenommen hat.'),
    M('Wenn du einen pflanzt, komme ich mit der ganzen Klasse zum Gucken. Wirklich nur zum Gucken.')],
   {statt:'n11_kirsche',je:(S,L)=>[M(L.some(o=>o.type==='kirsche')?'Du hast ja einen Kirschbaum! So einer stand auch mal auf unserem Schulhof. Den hat derselbe Sturm geholt, der auch das Dach von Heinz mitgenommen hat.':'Auf unserem Schulhof stand mal ein Kirschbaum. Den hat derselbe Sturm geholt, der auch das Dach von Heinz mitgenommen hat.'),M(L.some(o=>o.type==='kirsche')?'Ich komme morgen mit der ganzen Klasse zum Gucken. Wirklich nur zum Gucken.':'Wenn du einen pflanzt, komme ich mit der ganzen Klasse zum Gucken. Wirklich nur zum Gucken.')],task:T('Kaufe im Shop einen Kirschbaum und pflanz ihn ein',{bought:'kirsche'})}),
  N('n13_gucken',{fertig:'n13_kirsche',naechster:'n13_kirsche'},[
    M('Das mit dem Gucken war gelogen. Drei haben schon gefragt, wann die Kirschen reif sind.','lacht')],
   {side:true,statt:'n11_gucken',reward:{taler:60,xp:15}}),
  N('n16_fiete',{level:16,after:'n10_schild'},[
    Z('Der Benno hat heute Geburtstag. Er sacht, dat is nix Besonderes. Also, er sacht gar nix.'),
    Z('Wir machen wat oben auf’m Gerüst. Sach ma allen Bescheid. Aber leise, der Benno hört besser, als er redet.')],
   {task:T('Bring drei Aufträge weg und sag dabei allen wegen Bennos Geburtstag Bescheid',{seit:{auftrag:3}})}),
  N('n16_genickt',{fertig:'n16_fiete',naechster:'n16_fiete'},[
    Z('Alle waren da, sogar der Werner auf der Leiter. Und Benno hat genickt. Zweimal! Dat hat er zuletzt gemacht, als der Hammer erfunden wurde.','lacht')],
   {side:true,reward:{taler:150,xp:35}}),
  N('n17_angel',{level:17,after:'n10_schild'},[
    B('Im Rathaus is grad nix los. Da hab ich die Garage gefegt. Zweimal.'),
    B('Der Willi sacht, Angeln beruhigt. Ich steh da seit drei Tagen und bin immer noch ganz aufgeregt. Zeig ma, wie dat geht.')],
   {statt:'n17_garage',task:T('Zeig Werner, wie man angelt: wirf dreimal die Angel aus',{seit:{angeln:3}})}),
  N('n17_ruhe',{fertig:'n17_angel'},[
    B('Getz hab ich’t raus. Man muss gar nix fangen.','froh'),
    B('Dat hätt mir mal einer im Rathaus sagen sollen!','lacht')],
   {side:true,statt:'n17_beteiligung',reward:{taler:220,xp:50}}),
  N('n18_dach',{level:18},[
    H('Weißt du noch, wie dat in deinen Kotten reingeregnet hat? Da stand ’n Eimer, wo getz der Tisch steht.'),
    H('Dein Opa hatte immer Pläne für den letzten Umbau. Is er nie zu gekommen, dann kam die Nordsee. Mach du dat ma. Ich sach ihm Bescheid, wenn et fertig is.','nachdenklich')],
   {task:T('Bau den Kotten bis zur letzten Stufe aus',{stufe:{haus:5}})}),
  N('n18_steht',{fertig:'n18_dach'},[
    H('So hat er dat gezeichnet. Genau so. Die Zeichnung hängt bei mir im Flur, seit … ach, seit immer.','nachdenklich'),
    D('Und das sagst du mir jetzt?'),
    H('Wat denn, du warst doch am Bauen.','lacht'),
    E('Das Telefon klingelt.'),
    Ot('Der Heinz sacht, der Giebel is drauf. So wie ich ihn haben wollte?','nachdenklich'),
    D('Genau so, Opa.'),
    Ot('Dann muss ich mich ma kurz setzen.')],
   {side:true,reward:{taler:250,xp:60}}),
  N('n19_decke',{level:19,project:'kneipe'},[
    J('Einmal will ich ’ne Festtafel in der „Linde“. Mit Tischdecke. Mit ’ner weißen!'),
    J('Zwei Teller Grünkohl, zwei Portionen Reibekuchen, zwei Teller Kürbissuppe. Da wird sogar der Werner still.')],
   {task:T('Leg für die Festtafel zurück: 2 Grünkohl mit Speck, 2 Reibekuchen, 2 Kürbissuppe',{have:{gruenkohlspeck:2,pickert:2,kuerbissuppe:2}})}),
  N('n19_tische',{fertig:'n19_decke',naechster:'n19_decke'},[
    E('Am Abend standen in der „Linde“ alle Tische zusammen. Abgesprochen hatte das keiner.'),
    J('Schön war dat. Aber dat mit der weißen Decke mach ich nich nochmal.','lacht')],
   {side:true,nimm:{gruenkohlspeck:2,pickert:2,kuerbissuppe:2},reward:{taler:900,xp:70}}),
  N('n20_koffer',{level:20,after:'n12_tschuess',tag:1,naechster:'n12_tschuess'},[
    E('Das Telefon klingelt. Diesmal schreien keine Möwen.'),
    Wt('Ich wollt nur sagen: Die Koffer stehen noch im Flur, seit wir bei dir waren. Opa räumt se nich weg.'),
    D('Und was sagt er?'),
    Ot('Dat die da gut stehen.','lacht'),
    D('Das Bett ist bezogen, Opa.'),
    Ot('… Nur übers Wochenende.','nachdenklich')],{side:true})];
 // Was einfach passiert: einmal wird erzählt, was es mit Blitz und goldenem Zettel auf sich hat
 const knall=[H('Hömma, hat dat geknallt! Der Blitz is bei dir eingeschlagen. Da, guck, et qualmt noch.','ernst')],selten=H('Dat passiert ganz selten. Der Blitz sucht sich dat Höchste, dat draußen steht. Uns und den Häusern tut er nix, da kannst du ruhig schlafen.');
 neu.push(N('n0_blitzbaum',{blitz:'baum'},[...knall,D('Mein schöner Baum …'),selten,H('Obst trägt der keins mehr. Säg ihn um, ’n bisken Holz is noch gut. Und dann pflanzt du ’n neuen hin.')],{ort:'blitz',side:true}),
  N('n0_blitzstrauch',{blitz:'strauch'},[...knall,D('Mein Haselnussstrauch!'),selten,H('Nüsse trägt der keine mehr. Hack ihn ab, dann is wieder Platz für ’n neuen.')],{ort:'blitz',side:true}),
  N('n0_gold',{gold:1},[H('Oh, da hängt ja wat Goldenes am Brett! Dat gute Papier aus’m Rathaus. Dat gibt der Bürgermeister nur raus, wenn et fürs ganze Dorf is.','froh'),D('Und was springt dabei raus?'),H('Mehr Taler als sonst, und immer wat Wertvolles aus’m Rathauskeller. Dafür is et auch ’n bisken mehr Arbeit. Einfach kann jeder.','lacht')],{ort:'brett',side:true}));
 // Geschichten bringen keine Erfahrung mehr, nur Taler und Sachen. Level kommen vom Arbeiten auf dem Hof
 for(const s of neu)if(s.reward&&s.reward.xp){const r=s.reward={...s.reward};r.taler=(r.taler||0)+2*r.xp;delete r.xp}
 for(const s of neu)if(!s.side)s.warte=1;
 for(const s of neu)if(!s.when.blitz)s.when.wach=1;   // nachts schläft das Dorf
 // Die Wahl wartet, bis die Dorfgeschichte so weit ist. Sonst schickt sie einen ins Rathaus, wo man noch gar nicht antreten darf
 const k6=alt.find(s=>s.id==='k6_ruecktritt');k6.whenWild={level:99};k6.warte=1;   // Die Bürgermeisterwahl ruht (Wunsch vom 25.12.2026). Später wieder: {level:10,fertig:'n10_wiese'}
 
 const alt1=id=>alt.find(s=>s.id===id),ort=(id,o)=>{alt1(id).ort=o};ort('k6_gegner','rathaus');ort('k6_wahlabend','kneipe');ort('k6_sieg','kneipe');ort('e_rathaus','rathaus');
 // Die zwei kennt man schon von der Wiese
 alt1('k6_gegner').linesWild=[E('Drei Plakate hängen jetzt am Dorfplatz. Deins ist das in der Mitte. Das schiefe.'),G('Ich kandidier auch. Einer muss ja aufpassen, dat hier keiner dat Geld verjubelt.'),G('Nix für ungut. Ich find dich nett. Aber nett füllt keine Gemeindekasse.'),
  L('Jürgen für dich! Ich sach nur: Umgehungsstraße. Gewerbepark. Und ’n Parkplatz hätt ich auch noch.','lacht'),L('Du machst dat mit den Möhren ganz prima. Dat Große überlass mal einem, der ’n Bagger hat.'),D('Dann sehen wir uns am Wahlabend.')];
 // Nach dem Sieg keine Belehrung: Kosten und Fristen stehen im Rathaus
 alt1('e_rathaus').linesWild=[B('Hier, der Schlüssel zum Rathaus. Der klemmt, dat muss so. Links anheben, dann drehen.','lacht'),B('Ein Jahr haste, und zwei Versprechen. Wie lang noch, steht drinnen an der Wand.'),B('Ich hab mal eins nicht gehalten. Dat is zwölf Jahre her. Martina weiß et noch.','ernst')];
 // Verlorene Wahl: Die Aufgabe zeigt wieder den Weg ins Rathaus
 const fe=ST.election.scenes.fremd_ende;fe.taskWild=T('Stell dich im Rathaus noch einmal zur Wahl',{seit:{wahl:1}});
 // Schützenplatz: Aufgabe und Level passen zusammen, und jemand sagt, was vorher fertig sein muss
 const k7=alt.find(s=>s.id==='k7_plan');k7.side=true;k7.linesWild=k7.lines.map((l,i)=>i===3?B('Vorher brauchen wir ’ne heile Dorfstraße, Laternen und den Wochenmarkt. Sonst kommt da keiner an, und im Dunkeln findet keiner heim.'):l);
 k7.taskWild=T('Bau Dorfstraße, Laternen und Wochenmarkt, dann den Schützenplatz',{invest:'schuetzenplatz'});
 delete ST.invests.schuetzenplatz.scene.task;   // sonst sperrt „Erreiche Level 15“ die Geschichten auf Level 13 und 14
 // Vorhaben im Dorf: sinnvolles Ziel für die Taler zwischen Level 10 und 15
 const V=(id,lv,taler)=>Object.assign(ST.invests[id].suggest,{lv,taler});V('strasse_dorf',10,500);V('laternen',10,450);V('strasse_hof',11,900);V('bus',11,1000);V('markt',12,1400);V('spielplatz',12,1200);V('schuetzenplatz',12,2600);
 const k8=alt.find(s=>s.id==='k8_fest');k8.whenWild={unlocked:'schuetzenfest',tag:1,warm:1};
 k8.linesWild=k8.lines.map(l=>l.text.startsWith('Samstagmorgen.')?E(l.text.replace('Samstagmorgen.','Es ist so weit.')):l);
 // Der Abend nach dem Fest kommt wirklich erst am Abend
 const k9=alt1('k8_ausklang');k9.whenWild={after:'k8_fest',hour:19};k9.linesWild=[E('Auf der Bank vorm Kotten sitzt Heinz und hört der Musik zu.'),H('Dein Opa hat immer gesacht: Ein Fest is gut, wenn man et bis zum Hof hört.'),D('Und? Hört man es?'),H('Sei ma still.','nachdenklich'),H('Jau. Hört man.','lacht')];
 const sch=alt.find(s=>s.id==='k1_scheune');sch.taskWild=T('Erfülle zwei Aufträge am Brett',{seit:{auftrag:2}});
 ST.scenes.length=0;ST.scenes.push(...alt.slice(0,alt.findIndex(s=>s.id==='k6_ruecktritt')),...neu,...alt.slice(alt.findIndex(s=>s.id==='k6_ruecktritt')));
 // Dorfprojekte: nur was es auf dem Level schon gibt
 Object.assign(ST.projects.baeckerei.suggest,{lv:5,taler:150,items:{weizen:15,holz:8,ei:5},time:180});
 Object.assign(ST.projects.kneipe.suggest,{lv:8,taler:400,items:{holz:15,mais:10,milch:6,brot:3,butter:2},time:300});
 // Wer ab wann da ist: Vorher ist die Figur nirgends zu sehen und kommt auch nicht zu Besuch
 ST.kennt={jupp:'n3_haelt',aenne:'n4_weizen',marlies:'n6_schule',alfons:'n10_schild'};
 // Sätze, die in der Probe anders sind. Dass der Kotten von Opa kommt, erzählt seit dem 26.12.2026 auch das normale Spiel (story.js)
 const TAUSCH=[['Du hast aus einem kaputten Dach mehr gemacht als ich aus dreißig Haushaltsplänen.','Du hast aus einem kaputten Dach mehr gemacht als ich aus neunzehn Haushaltsplänen.'],
  ['Dat Beste in all den Jahren? Dat du hier aus’m Bus gestiegen bist.','Der beste Beschluss in neunzehn Jahren war die Zweiundfünfzig auf dem Schild.'],
  // Verlorene Wahl: zehn Tage Probezeit statt ein ganzes Jahr
  ['Kopf hoch. Dat Dorf kennt dich getz. In einem Jahr wird wieder gewählt – und Renate baut bis dahin garantiert nix.','Kopf hoch. Erst kommt die Probezeit, zehn Tage, dann wird noch mal abgestimmt. Steht so in der Satzung. Und Renate baut bis dahin garantiert nix.'],
  ['Kopf hoch. Nächstes Jahr wird wieder gewählt. Bis dahin haben alle genug vom Baulärm, wirst sehen.','Kopf hoch. Erst kommt die Probezeit, zehn Tage, dann wird noch mal abgestimmt. Bis dahin haben alle genug vom Baulärm, wirst sehen.'],
  ['Ein Jahr rum, et wird wieder gewählt. Na? Juckt et dich nicht in den Fingern?','Die Probezeit is rum, et wird noch mal gewählt. Na? Juckt et dich nicht in den Fingern?']];
 const T1=new Map(TAUSCH),geh=o=>{for(const k in o){const v=o[k];if(typeof v==='string'){if(T1.has(v))o[k]=T1.get(v);else if(/dreißig Jahre/i.test(v))o[k]=v.replace(/dreißig Jahre/g,'neunzehn Jahre').replace(/Dreißig Jahre/g,'Neunzehn Jahre')}else if(v&&typeof v==='object')geh(v)}};
 for(const o of[ST.scenes,ST.npcs,ST.npcPatch,ST.election])geh(o);
};
