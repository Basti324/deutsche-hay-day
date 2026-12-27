/* ===== STORY: Geschichte, Szenen, Erklärungen (Autor) =====
   Reine Daten, keine Aufrufe anderer Module. Format nach TEAM_SPEC 12.2.
   Szene: {id, chapter, when:{…}, once:true, lines:[{who,text,mood?}], task?:{text,goal:{…}}, reward?:{taler?,xp?,energie?,items?}, side?:true, event?}
   when  = alle Schlüssel müssen erfüllt sein (UND): start, level (≥ n), repaired, bought, unlocked, project, mayor, hour (≥ n), first, after.
   goal  = dieselben Schlüssel wie when, zusätzlich invest:id (Investition fertig) und invests:n (Anzahl fertiger Investitionen).
   unlocked-Schlüssel dieser Datei: ausbau, wahl, kandidatur, wahlkampf, wahlabend, schuetzenfest (Bedeutung siehe REPORT_story.md).
   who   = zusätzlich 'gisela' und 'ludger' (Gegenkandidaten, siehe rivals).
   side  = Erklär-Szene am Rand: hat keine Aufgabe und ersetzt die laufende Aufgabe nicht.
   mood  = froh | lacht | ernst | traurig | nachdenklich | stolz | verlegen (nur ein Wunsch an das Porträt, darf ignoriert werden). */
const STORY=(()=>{
 const say=who=>(text,mood)=>mood?{who,text,mood}:{who,text};
 const H=say('heinz'),A=say('aenne'),J=say('jupp'),M=say('marlies'),B=say('alfons'),D=say('du'),E=say('erzaehler'),G=say('gisela'),L=say('ludger');

 // ---------- Sprecher ----------
 const who={heinz:'Heinz',aenne:'Martina',jupp:'Willi',marlies:'Sabine',alfons:'Werner',du:'Du',erzaehler:'',gisela:'Renate',ludger:'Jürgen',geselle:'Benno'};

 // ---------- Kapitel ----------
 const chapters=[
  {id:1,title:'Ankommen',intro:'Opas alter Hof – und ein Dorf, das schon lange auf jemanden wartet.'},
  {id:2,title:'Der Hof lebt',intro:'Die ersten Hühner gackern, am Brett hängen Zettel. Auf dem alten Hof tut sich wat.'},
  {id:3,title:'Brot für Hövelkamp',intro:'Seit sechs Jahren ist Martinas Backstube kalt. Dabei fehlt dem Dorf nichts so sehr wie frisches Brot.'},
  {id:4,title:'Der Hofstand',intro:'An der Landstraße kommen wieder Leute vorbei. Zeit, ihnen etwas anzubieten.'},
  {id:5,title:'Licht in der „Linde“',intro:'Ein Dorf ohne Kneipe ist wie ein Stammtisch ohne Tisch. Willi hat einen Plan – und kein Geld.'},
  {id:6,title:'Die Wahl',intro:'Werner Tenbrink legt die Amtskette ab. Wer sie als Nächstes trägt, entscheidet das Dorf – und drei wollen sie haben.'},
  {id:7,title:'Hövelkamp blüht auf',intro:'Der Schlüssel zum Rathaus liegt jetzt bei dir. Ein Jahr Amtszeit, zwei Versprechen – und ein Dorf, das mitzählt.'},
  {id:8,title:'Schützenfest',intro:'Neun Jahre hing die Vogelstange leer. Dieses Jahr wird in Hövelkamp wieder gefeiert.'}];

 // ---------- Szenen ----------
 const scenes=[
  // ===== Kapitel 1 – Ankommen (Level 1) =====
  {id:'k1_ankunft',chapter:1,when:{start:true},once:true,lines:[
    // Seit 26.12.2026 läuft vorher das Intro (intro.js): Der Hof kommt von Opa, der Schlüssel auch. Der Bürgermeister hat nichts mehr zu verkaufen
    E('Das Tor ist kaputt. Dahinter steht das Gras bis zu den Knien. Elf Jahre war hier keiner mehr.'),
    B('Nanu, steht da einer am Tor? Tenbrink, Bürgermeister. Ach wat – ich bin der Werner. Hier duzt sich alles.','froh'),
    D('Der Hof hat meinem Opa gehört. Jetzt hat er ihn mir vererbt, er wollte nicht so lange warten.'),
    B('Deinem Opa? Dann kommt ja doch noch einer! Im Dorf is der Laden zu, und in der Kneipe brennt kein Licht. Wir könnten wieder ’n bissken Leben brauchen.'),
    D('Ein ganzes Dorf wecken? Ich fang mal mit dem Dach an.'),
    B('Jau, so reden hier die Richtigen. Und nich wundern, wenn wat klemmt. Dat is in Hövelkamp mit allem so.','lacht')]},
  // nurWild = nur auf dem verlassenen Hof. whenWild, linesWild und taskWild ersetzen dort when, lines und task.
  // In der Probe läuft vorher die Einführung (STORY.anfang); die Szenen in STORY.anfangWeg entfallen deshalb. Im normalen Spiel fängt auch der verlassene Hof mit Werner und Heinz an.
  {id:'e_saeen',chapter:1,when:{after:'k1_ankunft'},linesWild:[
    H('Moin! Heinz Brüning, der Hof nebenan. Ich bin in Rente, also hab ich Zeit, dir im Weg zu stehen.','froh'),
    H('Siehste den Acker? Ich auch nich. Unterm Unkraut is noch dat alte Beet. Tipp et an und dann auf „Reparieren“.'),
    H('Dat Unkraut drumherum ziehst du mit der Hand raus. Dafür braucht keiner Werkzeug, bloß ’n Rücken.','lacht')],
   taskWild:{text:'Repariere das alte Beet',goal:{repaired:'beet'}},once:true,lines:[
    H('Moin! Heinz Brüning, der Hof nebenan. Ich bin in Rente, also hab ich Zeit, dir im Weg zu stehen.','froh'),
    H('Erstmal brauchst du wat auf dem Acker. Tipp ein leeres Feld an und such dir ’ne Sorte aus.'),
    H('Weizen-Saat kost nix, davon hab ich Säcke voll. Für die anderen Sorten zahlst du ein paar Taler.')],
   task:{text:'Säe Weizen auf einem deiner Felder',goal:{first:'saat'}}},
  {id:'w_saeen',nurWild:true,chapter:1,when:{after:'e_saeen',repaired:'beet'},once:true,lines:[
    H('Kiek an, dat is ja wieder ’n Beet! Tipp et an und such dir ’ne Sorte aus.','froh'),
    H('Weizen-Saat kost nix, davon hab ich Säcke voll. Für die anderen Sorten zahlst du später ein paar Taler.')],
   task:{text:'Säe Weizen auf deinem Beet',goal:{first:'saat'}}},
  {id:'e_wachsen',chapter:1,when:{first:'saat'},once:true,lines:[
    H('Na bitte, drin isser. Weizen braucht ungefähr ’ne Minute, dann steht er goldgelb.'),
    H('Angucken macht ihn nicht schneller. Hab ich vierzig Jahre lang probiert.','lacht')],
   task:{text:'Ernte den reifen Weizen',goal:{first:'ernte'}}},
  {id:'e_ernten',chapter:1,when:{first:'ernte'},once:true,lines:[
    H('Sauber! Deine erste Ernte in Hövelkamp. Die landet gleich in der Scheune.','froh'),
    H('Aber guck: Dat Feld is getz leer. Von allein wächst da nix nach – nach jeder Ernte musst du neu einsäen.'),
    H('Dafür darfst du jedes Mal neu wählen, wat drauf soll. Wat mutt, dat mutt.')],
   reward:{xp:2}},
  {id:'e_reparieren',chapter:1,when:{after:'e_ernten'},once:true,lines:[
    H('So, und getz zu deinem Dach. Tipp den Kotten an und dann auf „Reparieren“.'),
    H('Dat kost ein paar Taler und Kraft, und ’n Moment dauert et auch. Beim Decken helf ich dir.'),
    H('So geht dat mit allem, wat hier kaputt rumsteht. Und dat is einiges.','lacht')],
   task:{text:'Repariere den Kotten',goal:{repaired:'haus'}}},
  {id:'k1_kotten',chapter:1,when:{repaired:'haus'},once:true,lines:[
    E('Das Dach ist dicht, im Fenster brennt Licht. Zum ersten Mal seit Jahren.'),
    H('Kiek an. Da wohnt wieder einer. Meine Frau hat schon gefragt, ob du Eintopf magst.','froh'),
    D('Ich mag alles, wofür ich nicht selbst kochen muss.')],
   reward:{taler:10}},
  {id:'e_wald',chapter:1,when:{after:'k1_kotten'},once:true,lines:[
    H('Die Scheune is als Nächstes dran. Dafür brauchst du Holz, und dat liegt im Geisterholz.'),
    H('Oben am Wegweiser geht dat Pättken rein. Tipp ihn an, dann läufst du rüber.'),
    H('Bruchholz, Pilze, Brombeeren – im Geisterholz wächst alles von selbst nach. Du musst bloß öfter mal gucken gehen.')],
   task:{text:'Sammle Holz im Geisterholz und repariere die Scheune',goal:{repaired:'lager'}}},
  {id:'k1_scheune',chapter:1,when:{repaired:'lager',after:'k1_kotten'},once:true,lines:[
    H('Die Scheune steht! Getz passt richtig wat rein. Vorher war dat ja eher ’n Regal mit Dach.','froh'),
    B('Ich komm grad vorbei und trau meinen Augen nicht. Licht im Kotten, Bretter an der Scheune!'),
    B('Mach weiter so. Im Dorf reden se schon über dich. Bislang nur Gutes, dat is hier selten.','lacht'),
    H('Eins noch: Vorm Kotten liegt dat alte Auftragsbrett im Dreck. Zwei Stück Holz und ’n paar Taler, dann steht et wieder.')],
   task:{text:'Repariere das Auftragsbrett vor dem Kotten',goal:{repaired:'brett'}},reward:{taler:15,energie:5}},
  {id:'w_brunnen',nurWild:true,chapter:1,side:true,when:{after:'e_dorf'},once:true,lines:[
    H('Siehst du die ollen Steine links neben dem Kotten? Dat war mal der Brunnen.'),
    H('Da is hier jeden Morgen der erste Eimer hochgekommen. Vor dem Kaffee, bei jedem Wetter.'),
    H('Für die Mauer brauchst du Steine und Holz. Steine kommen beim Ernten aus dem Acker, die wachsen hier praktisch mit.','lacht')]},
  {id:'w_brunnen_da',nurWild:true,chapter:1,side:true,when:{repaired:'brunnen'},once:true,lines:[
    E('Die Kurbel quietscht, der Eimer sinkt. Dann, ganz unten, ein Platschen.'),
    H('Hörst du dat? So hat hier früher jeder Morgen angefangen.','froh'),
    D('Dann hol ich mal den ersten Eimer hoch.')],reward:{taler:15}},
  {id:'w_axt',nurWild:true,chapter:1,when:{after:'k2_auftrag'},once:true,lines:[
    H('Getz brauchst du Platz für Viecher. Auf der Wiese steht ’n Baumstumpf im Weg.'),
    H('Hier, noch ’ne olle Axt. Die hält genau einen Stumpf, dann is se hin. Neue gibt’s bei jedem Level, und im Shop is auch welche.')],
   task:{text:'Räum den Baumstumpf auf der Wiese weg',goal:{weg:'hi:stumpf:12.8:9.0'}},reward:{zeug:{axt:1}}},
  {id:'w_saege',nurWild:true,chapter:2,side:true,when:{level:3,after:'k2_bruecke'},once:true,lines:[
    H('Hier, ’ne Säge. Damit kriegst du alles klein, wat noch steht. Für Gestrüpp und Stümpfe nimmst du weiter die Axt.'),
    H('Und wenn der Baum knackt, geh zur Seite. Frag nich, woher ich dat weiß.','lacht')],reward:{zeug:{saege:1}}},
  {id:'w_hacke',nurWild:true,chapter:3,side:true,when:{level:4,after:'k3_start',bought:'ofen'},once:true,lines:[
    H('Auf deiner Wiese liegen noch dicke Steine. Hier, die Spitzhacke hab ich im Schuppen gefunden.'),
    H('Einmal feste drauf, dann hast du Platz und wat zum Mauern. Danach is se hin, aber et gibt ja neue.')],reward:{zeug:{spitzhacke:1}}},
  {id:'e_schlafen',chapter:1,side:true,when:{repaired:'haus',hour:21},once:true,lines:[
    H('Neun Uhr durch! Um die Zeit lieg ich sonst längst in der Kiste.'),
    H('Ab getz kannst du dich im Kotten hinlegen. Tipp den Kotten an oder den Mond da oben.'),
    H('Um sechs bist du wieder wach und frisch. Und der Acker wächst über Nacht ganz normal weiter.')]},
  {id:'e_morgen',chapter:1,side:true,when:{first:'schlafen'},once:true,lines:[
    E('Sechs Uhr. Über den Feldern hängt Nebel, irgendwo kräht ein Hahn.'),
    H('Moin! Na, ausgeschlafen? Dann is die Kraft ja wieder voll. Auf geht’s!','froh')]},

  // ===== Kapitel 2 – Der Hof lebt (Level 2–3) =====
  {id:'e_brett',chapter:2,when:{repaired:'brett',after:'k1_scheune'},once:true,lines:[
    H('Dat Brett vorm Kotten steht wieder! Da hängen die Nachbarn ihre Wünsche dran.','froh'),
    H('Bring ihnen, wat draufsteht. Dafür gibt’s Taler und Erfahrung – und se mögen dich jedes Mal ’n bissken mehr.'),
    H('Passt dir ein Zettel nicht, nimm ihn runter. Dann hängt bald ein neuer da.'),
    H('Und wenn du dat Brett ausbaust, passen mehr Zettel dran. Sechs sind dat Höchste.')],
   task:{text:'Erfülle einen Auftrag am Auftragsbrett',goal:{first:'auftrag'}}},
  {id:'k2_auftrag',chapter:2,when:{first:'auftrag'},once:true,lines:[
    M('Hallo! Du lieferst wirklich? In der Schule hat sich das in zehn Minuten rumgesprochen.','froh'),
    M('In Hövelkamp gibt es zwölf Schulkinder und keinen Laden. Ein Hof, der etwas hergibt, ist da eine Sensation.'),
    D('Zehn Minuten? Das ging ja schnell.'),
    M('Das war langsam. Früher hätte Martina es über die Brottheke erledigt.','lacht')],
   reward:{taler:10}},
  {id:'e_shop',chapter:2,when:{after:'k2_auftrag'},whenWild:{after:'w_axt',weg:'hi:stumpf:12.8:9.0'},linesWild:[
    H('Sauber, da passt getz ’n Hühnerhof hin! Den gibt’s im Shop.','froh'),
    H('Schieb ihn hin, wo et grün leuchtet. Drehen geht auch. Bauen dauert zwei Minuten.')],once:true,lines:[
    H('Getz wird et Zeit für Viecher. Im Shop gibt’s Ställe, Felder und Bäume – die stellst du selber auf.'),
    H('Nach dem Kaufen schiebst du dat Ding hin, wo et grün leuchtet. Drehen geht auch.'),
    H('Dann wird erstmal gebaut. Dat dauert – ein Feld kurz, ein Stall länger. Die Uhr drüber zeigt dir, wann et fertig is.'),
    H('Aufbauen dauert ’n bisschen – beim Hühnerhof zwei Minuten. Die Hühner kaufst du danach einzeln dazu.'),
    H('Und wenn et dir später nicht mehr gefällt: Mit dem Hammer verrückst du alles. Dat geht sofort, ohne Bauzeit.'),
    H('Ich hab meinen Misthaufen dreimal umgesetzt. Meine Frau wollt et so.','lacht')],
   task:{text:'Kaufe im Shop einen Hühnerhof und stell ihn auf',goal:{bought:'huehner'}}},
  {id:'e_huehner',chapter:2,when:{bought:'huehner'},once:true,lines:[
    H('So ’n leerer Stall is nix. Wenn er fertig is, holst du dir im Shop zwei Hühner. Braune oder weiße, wie et kommt.','froh'),
    H('Hühner legen nur tagsüber. Nachts hocken se im Stall und wollen ihre Ruhe.'),
    H('Wenn Eier im Nest liegen, tippst du den Hof an und sammelst ein. Lass se nicht zu lange liegen, mehr passt nicht rein.')],
   task:{text:'Kaufe im Shop dein erstes Huhn',goal:{tiere:'huehner'}},reward:{xp:3}},
  {id:'e_dorf',chapter:2,when:{after:'e_huehner',tiere:'huehner'},once:true,lines:[
    H('Sach mal, warste eigentlich schon im Dorf? Am Wegweiser an der Landstraße geht et nach Hövelkamp.'),
    H('Da wohnen se alle: Martina, Willi, Sabine, der Werner. Jeder hat sein Haus, abends findest du se da.'),
    H('Viel los is nicht. Aber dat sollst du ja ändern.')],
   task:{text:'Besuche das Dorf Hövelkamp',goal:{first:'dorf'}}},
  {id:'k2_dorf',chapter:2,when:{first:'dorf'},once:true,lines:[
    E('Der Dorfplatz: eine alte Linde, ein Brunnen, die Kirche. An der Bäckerei sind die Läden zu, das Gasthaus ist dunkel.'),
    A('Da bist du ja endlich mal im Dorf! Dat da war meine Bäckerei. Getz back ich nur noch für mich.','traurig'),
    J('Und dat da is meine „Linde“. Wirt ohne Wirtschaft, dat bin ich. Dat Bier is alle, der Humor noch nicht.','lacht'),
    B('Früher war hier samstags kein Durchkommen. Du siehst, et gibt wat zu tun. Aber eins nach dem andern.')],
   task:{text:'Kümmere dich um Hof und Aufträge, bis du Level 3 erreichst',goal:{level:3}},reward:{taler:15}},
  {id:'e_ausbau',chapter:2,side:true,when:{unlocked:'ausbau'},whenWild:{unlocked:'ausbau',after:'k2_dorf'},once:true,lines:[
    H('Siehst du die Sterne auf der Karte? Felder, Ställe und die Scheune kannst du ausbauen.'),
    H('Dafür musst du oft genug geerntet haben, dat richtige Level haben und Taler hinlegen.'),
    H('Der Ausbau braucht auch seine Bauzeit, und so lange macht dat Gebäude Pause: keine Eier, keine Milch, kein Brot. Felder wachsen weiter.'),
    H('Danach gibt’s mehr Ertrag oder et geht schneller. Fünf Sterne sind dat höchste der Gefühle.')]},
  {id:'k2_bruecke',chapter:2,when:{level:3},once:true,lines:[
    H('Hömma, die Brücke überm Bach. Seit die eingebrochen is, laufen alle den langen Weg außen rum.'),
    H('Mit Holz und ein paar Talern kriegst du die wieder hin. Dat wär wat fürs ganze Dorf.')],
   task:{text:'Repariere die Brücke über den Bach',goal:{repaired:'bruecke'}}},
  {id:'e_bruecke',chapter:2,when:{repaired:'bruecke'},once:true,lines:[
    M('Sie trägt! Ich bin extra dreimal hin und her gegangen. Rein wissenschaftlich natürlich.','froh'),
    M('Jetzt kannst du auch ans andere Ufer. Und wir Nachbarn sind viel schneller bei dir.'),
    H('Dat vergisst dir hier keiner. Die mögen dich getz alle ein Stücksken mehr.')],
   task:{text:'Repariere den Angelsteg am Bach',goal:{repaired:'angel'}},reward:{taler:20}},
  {id:'e_angeln',chapter:2,when:{repaired:'angel'},once:true,lines:[
    J('Ein Steg! Endlich wieder ein Grund, stundenlang nix zu tun und dabei wichtig auszusehen.','froh'),
    J('Pass auf: Angel raus, Pose angucken. Erst wenn se abtaucht, tippst du. Zu früh is genauso schlecht wie zu spät.'),
    J('Im Bach stehen Forellen. Die brat ich dir in Butter, wenn ich je wieder ’ne Küche hab.')],
   task:{text:'Angle am Steg',goal:{first:'angeln'}}},
  {id:'e_angelpause',chapter:2,when:{first:'angeln'},once:true,lines:[
    J('Siehste, und getz sind se verscheucht. Nach jedem Wurf is drei Minuten Ruhe am Steg, Fang oder nicht.'),
    J('Die Karte zeigt dir, wann et wieder geht. Solang machst du wat anderes. Oder nix, dat kann ich dir beibringen.','lacht')],
   task:{text:'Erreiche Level 4',goal:{level:4}}},
  {id:'e_baeume',chapter:2,side:true,when:{bought:'apfel'},once:true,lines:[
    M('Ein Apfelbaum! Das Schöne an Bäumen und Sträuchern: Die musst du nur einmal pflanzen.'),
    M('Anders als auf dem Acker wächst das Obst von selbst nach. Du brauchst bloß zu pflücken.'),
    M('Nur ewig hält so ein Baum nicht. Trägt er eines Tages nichts mehr, wird er gefällt, und du pflanzt einen neuen.'),
    H('Und Schatten gibt er auch. Für Leute, die arbeiten, is dat allerdings nix.','lacht')]},

  // ===== Kapitel 3 – Brot für Hövelkamp (Level 4–6) =====
  {id:'k3_start',chapter:3,when:{level:4},once:true,lines:[
    A('Schätzken, ich hab deinen Weizen gesehen. So schöner Weizen, und keiner backt wat draus!','traurig'),
    A('Mein Ofen im Dorf is vor sechs Jahren gerissen. Seitdem is die Backstube zu.'),
    H('Im Shop gibt’s getz unter „Gebäude“ ein Backhaus. Dat kannst du hinstellen, wo du willst.'),
    A('Ein Backhaus? Dann zeig ich dir, wie dat geht. Ich hab ja sonst nix zu tun.','froh')],
   task:{text:'Kaufe im Shop ein Backhaus',goal:{bought:'ofen'}}},
  {id:'e_backhaus',chapter:3,when:{bought:'ofen'},once:true,lines:[
    A('Och, is der schön! Ein richtiger Steinofen.','froh'),
    A('Tipp dat Backhaus an und such dir ein Rezept aus. Für Brot brauchst du nur Weizen.'),
    A('Dann heißt et warten. Wenn et duftet, holst du dat Brot raus – vorher kannst du nix Neues einschieben.'),
    A('Ein Ofen is wie ein Haustier. Den musst du kennen.')],
   task:{text:'Backe dein erstes Brot',goal:{first:'backen'}}},
  {id:'e_kuehe',chapter:3,side:true,when:{bought:'kuehe'},once:true,lines:[
    H('Schwarzbunte! Da geht mir dat Herz auf. Zwölf Stück hatten wir früher.','froh'),
    H('Melken kannst du tagsüber, ab sechs Uhr morgens. Nachts schlafen die Damen, da läuft nix.'),
    H('Milch is gutes Geld. Und die Martina wird se dir aus den Händen reißen.')]},
  {id:'k3_brot',chapter:3,when:{first:'backen'},once:true,lines:[
    A('Darf ich? … Kruste gut. Krume gut. Schätzken, dat is ein Brot!','froh'),
    A('Sechs Jahre hab ich dat nicht mehr gerochen. Getz hab ich wat im Auge. Mehl wahrscheinlich.','verlegen'),
    H('Wenn die Martina wieder backen könnt … ich würd jeden Morgen um sechs vor der Tür stehen.')],
   task:{text:'Erreiche Level 5',goal:{level:5}},reward:{taler:20,xp:5}},
  {id:'e_projekte',chapter:3,when:{level:5},once:true,lines:[
    B('Ich hab mit Martina geredet. Die Gemeindekasse is leer, aber wenn alle anpacken, kriegen wir den Ofen neu gemauert.'),
    B('Dat nennen wir ein Dorfprojekt. Geh zur Bäckerei im Dorf, da steht, wat gebraucht wird.'),
    B('Du lieferst Waren und Taler ab, so viel du grad hast. Wenn alles da is, wird gebaut. Dat dauert ’n Weilchen.'),
    A('Und wenn die Backstube wieder aufmacht, kriegst du dat erste Brötchen. Und alle meine Rezepte.','froh')],
   task:{text:'Dorfprojekt: Bring Martinas Bäckerei wieder zum Laufen',goal:{project:'baeckerei'}}},
  {id:'k3_baeckerei',chapter:3,when:{project:'baeckerei'},once:true,lines:[
    E('Vier Uhr früh. Zum ersten Mal seit sechs Jahren brennt Licht in der Bäckerei Hölscher. Es duftet bis zur Kirche.'),
    A('Auf! Wir haben auf! Dat Schild hab ich dreimal poliert.','stolz'),
    H('Ein Brötchen, Martina. Ach wat, gib mir vier. Ich hab sechs Jahre nachzuholen.','froh'),
    B('Der erste Ort is zurück. Siehst du dat, Hövelkamp? Et geht doch!'),
    A('Für dich gibt’s ab getz neue Rezepte, Schätzken. Und ich häng dir öfter mal wat ans Brett.')],
   task:{text:'Erreiche Level 7',goal:{level:7}},reward:{taler:60,xp:15,energie:10}},

  // ===== Kapitel 4 – Der Hofstand (Level 7) =====
  {id:'k4_start',chapter:4,when:{level:7},once:true,lines:[
    H('Is dir dat aufgefallen? Seit auf dem Kotten wieder wat los is, fahren Leute über die Landstraße.'),
    H('Unten an der Straße liegt noch der alte Hofstand. Umgekippt, aber dat Holz is gut.'),
    H('Stell den wieder auf. Dann halten die Reisenden an und kaufen bei dir ein.')],
   task:{text:'Repariere den Hofstand an der Landstraße',goal:{repaired:'stand'}}},
  {id:'e_hofstand',chapter:4,when:{repaired:'stand'},once:true,lines:[
    H('Steht wie ’ne Eins! Getz leg wat rein: Stand antippen, Ware aussuchen, Preis festlegen.'),
    H('Billig is fix weg. Für teure Sachen brauchen die Leute länger, bis se zugreifen.'),
    H('Verkauft wird auch, wenn du grad woanders bist. Die Taler holst du dir später am Stand ab.')],
   task:{text:'Verkaufe etwas an deinem Hofstand',goal:{first:'verkauf'}}},
  {id:'k4_verkauf',chapter:4,when:{first:'verkauf'},once:true,lines:[
    E('Eine Radfahrerin hält an, kauft, schaut sich um. „Schön habt ihr’s hier“, sagt sie. Und meint das ganze Dorf.'),
    M('Hast du das gehört? „Schön habt ihr’s hier.“ Das hat seit Jahren niemand über Hövelkamp gesagt.','froh'),
    J('Durchreisende! Mit Durst! Und ich steh hier ohne Zapfhahn. Dat is doch Folter.')],
   task:{text:'Erreiche Level 8',goal:{level:8}},reward:{taler:30}},

  // ===== Kapitel 5 – Licht in der „Linde“ (Level 8–9) =====
  {id:'k5_start',chapter:5,when:{level:8},once:true,lines:[
    J('Hömma, ich muss mit dir reden. Die „Linde“ steht seit neun Jahren dunkel. Seit dem letzten Schützenfest.'),
    J('Die Zapfanlage is hin, die Küche auch. Aber die Theke – die Theke is noch erstklassig.'),
    B('Ein Dorf braucht seine Kneipe. Machen wir aus der „Linde“ ein Dorfprojekt.'),
    J('Ich brauch Holz, wat für die Küche und ein paar Taler. Dafür koch ich dir den besten Grünkohl im Kreis.','froh')],
   task:{text:'Dorfprojekt: Mach im Gasthaus „Zur Linde“ das Licht wieder an',goal:{project:'kneipe'}}},
  {id:'e_hund',chapter:3,side:true,when:{level:5},once:true,lines:[
    H('Hömma, hast du dat gehört heut Nacht? Da hat wat gejault, hinten am Kotten.'),
    H('Dat is ’n Hund. Der streunt hier rum, seit der Hof leer steht. Richtig gesehen hat den noch keiner.'),
    H('Neben dem Kotten steht noch die alte Hundehütte. Mach die ma heile, dann bleibt er vielleicht.')]},
  {id:'e_hund_da',chapter:3,side:true,when:{first:'hund'},once:true,lines:[
    H('Na kiek an! Der weicht dir ja nich mehr von der Seite.','froh'),
    H('Wenn er ma nich mitsoll: Tipp auf die Hütte und sag ihm Bescheid. Nachts pennt er da sowieso.'),
    H('Und wenn du im Geisterholz die Rehe sehen willst, lass ihn zu Hause. Vor dem haben se Angst.')]},
  {id:'e_schweine',chapter:5,side:true,when:{bought:'schweine'},once:true,lines:[
    H('Bentheimer! Rosa mit schwarzen Flecken, die kommen hier aus der Nachbarschaft.','froh'),
    H('Die suhlen sich den ganzen Tag und liefern dir Speck. Abholen kannst du ihn tagsüber, nachts schlafen se.'),
    H('Bratkartoffeln mit Speck … ich sach nur: Mein Sonntag is gerettet.')]},
  {id:'e_trueffel',chapter:5,side:true,when:{bought:'trueffel'},once:true,lines:[
    J('Ein Trüffelschwein! In Hövelkamp! Ich werd verrückt.','lacht'),
    J('Die Nase is Gold wert, aber verlass dich nicht drauf: Nicht bei jeder Suche findet et wat.'),
    J('Wenn doch, dann is so ’n Trüffel richtig wat wert. Mit mehr Sternen wird et öfter fündig.')]},
  {id:'k5_linde',chapter:5,when:{project:'kneipe'},once:true,lines:[
    E('Am Abend gehen in der „Linde“ die Lampen an. Erst eine, dann alle. Auf dem Dorfplatz bleiben die Leute stehen.'),
    J('Herrschaften, et is angezapft! Dat erste geht aufs Haus. Dat zweite auf Heinz.','lacht'),
    H('Dat hab ich gehört, Willi! … Na gut. Aber nur heute.'),
    A('Brot vom Dorf, Bier vom Dorf. Getz fehlt bloß noch einer, der dat alles zusammenhält.'),
    B('Darüber, Martina, muss demnächst mal dat ganze Dorf reden.','nachdenklich')],
   task:{text:'Erreiche Level 10',goal:{level:10}},reward:{taler:100,xp:25,energie:10}},

  // ===== Kapitel 6 – Die Wahl (Level 10) =====
  {id:'k6_ruecktritt',chapter:6,when:{level:10},once:true,lines:[
    B('Setz dich mal. Ich mach dat getz dreißig Jahre. Mein Knie is durch und die Amtskette wird jedes Jahr schwerer.'),
    B('Ich leg dat Amt nieder. Morgen hängt der Aushang am Rathaus: Hövelkamp wählt einen neuen Bürgermeister.'),
    D('Und wer soll das machen?'),
    B('Dat entscheid nicht ich, dat entscheidet dat Dorf. Aber aufstellen lassen kann sich jeder. Auch vom Kotten.'),
    B('Wenn du willst: Im Rathaus liegt die Liste. Gewählt bist du damit noch lange nicht. Du trittst gegen andere an.')],
   task:{text:'Lass dich im Rathaus als Kandidat aufstellen',goal:{unlocked:'kandidatur'}}},
  {id:'e_wahlprogramm',chapter:6,when:{unlocked:'kandidatur'},once:true,lines:[
    B('Du stehst auf der Liste! Getz brauchst du ein Programm. Ich hab dir sechs Vorhaben rausgelegt.'),
    B('Such dir zwei davon aus. Dat sind deine Wahlversprechen – die stehen dann auf deinem Plakat.'),
    B('Guck genau hin: Jeder im Dorf hat seine Lieblinge. Martina will wat anderes als Willi, und Heinz sowieso.'),
    B('Und nimm nix, wat du nicht schaffst. Wirst du gewählt, müssen beide in deiner Amtszeit fertig sein. Versprochen is versprochen.','ernst')],
   task:{text:'Wähle 2 von 6 Vorhaben als deine Wahlversprechen',goal:{unlocked:'wahlkampf'}}},
  {id:'k6_gegner',chapter:6,when:{unlocked:'wahlkampf'},once:true,lines:[
    E('Am nächsten Morgen hängen drei Plakate am Dorfplatz. Deins ist das in der Mitte. Das schiefe.'),
    G('Renate Vornholt, Landfrauen. Ich kandidier auch. Einer muss ja aufpassen, dat hier keiner dat Geld verjubelt.'),
    G('Nix für ungut. Ich find dich nett. Aber nett füllt keine Gemeindekasse.'),
    L('Averbeck, Averbeck Bau! Jürgen für dich. Ich sach nur: Umgehungsstraße. Gewerbepark. Hövelkamp wird Weltstadt!','lacht'),
    L('Du machst dat mit den Möhren ganz prima. Dat Große überlass mal einem, der ’n Bagger hat.'),
    D('Dann sehen wir uns am Wahlabend.')]},
  {id:'e_wahlkampf',chapter:6,when:{after:'k6_gegner'},once:true,lines:[
    H('So, Wahlkampf. Zwei Tage haste. Danach eröffnest du im Rathaus den Wahlabend, und in der „Linde“ wird gezählt.'),
    H('Reden schwingen musst du hier nicht. Sprich mit den Leuten, bring ihnen wat mit, erledige ihre Zettel am Brett.'),
    H('Wer dir vertraut, wählt dich. Und wem dein Programm gefällt, auch. Im Rathaus hängt die Umfrage, da siehst du, wie et steht.'),
    H('Meine Stimme haste. Die von meiner Frau musst du dir selbst verdienen.','lacht')],
   task:{text:'Mach zwei Tage Wahlkampf: reden, schenken, Aufträge erfüllen',goal:{unlocked:'wahlabend'}}},
  {id:'k6_wahlabend',chapter:6,event:'wahl',when:{unlocked:'wahlabend'},once:true,lines:[
    E('Wahlabend in der „Linde“. So voll war der Saal zuletzt beim Schützenball vor neun Jahren.'),
    J('Ruhe! Die Urne is ein Bierfass, aber ein sauberes. Sabine zählt, ich zapf. Jeder, wat er kann.','lacht'),
    M('Vierzig Stimmzettel. Ich zähle zweimal. Und wer dazwischenruft, bekommt eine Strafarbeit.'),
    G('Ich hab ’n Taschenrechner mit. Nur für alle Fälle.'),
    L('Brauchste nicht, Renate. Meinen Stapel erkennt man von hier.'),
    B('Dreißig Jahre hab ich da vorn gesessen. Von hier hinten is dat viel spannender. Fang an, Sabine!','froh')]},
  {id:'k6_sieg',chapter:6,when:{mayor:true},once:true,lines:[
    M('Damit steht es fest. Hövelkamp hat gewählt – und das Rathaus geht an den Kotten!','froh'),
    B('Dann häng ich dir die Kette um. Pass gut auf Hövelkamp auf. Ich pass derweil auf meine Tomaten auf.','stolz'),
    G('Glückwunsch. Ich guck dir trotzdem auf die Finger. Jeden Taler.'),
    L('Respekt! Wenn du mal wat Großes bauen willst – meine Karte haste ja. Und die von meinem Bagger.'),
    H('Von nebenan ins Rathaus! Dat erzähl ich jedem. Auch denen, die et nicht hören wollen.','stolz')],
   reward:{taler:150,xp:40,energie:20}},

  // ===== Kapitel 7 – Hövelkamp blüht auf (Level 10–14) =====
  {id:'e_rathaus',chapter:7,when:{after:'k6_sieg'},once:true,lines:[
    B('Hier, der Schlüssel zum Rathaus. Der klemmt übrigens auch.','lacht'),
    B('Deine Amtszeit dauert ein ganzes Jahr: Frühling, Sommer, Herbst, Winter. Danach wird neu gewählt.'),
    B('Bis dahin müssen deine zwei Versprechen stehen. Im Rathaus siehst du, wie viele Monate noch bleiben.'),
    B('Jedes Vorhaben kost Taler und Material und braucht lange zum Bauen. Wer erst im Herbst anfängt, wird im Winter nervös.'),
    B('Hältst du Wort, danken se et dir bei der nächsten Wahl. Brichst du et, vergisst dat hier keiner. Glaub mir.','ernst'),
    B('Mehr bauen darfst du immer. Für jedes fertige Vorhaben legt dir die Gemeindekasse täglich ein paar Taler hin.')],
   task:{text:'Löse dein erstes Wahlversprechen ein (Rathaus)',goal:{invests:1}}},
  {id:'k7_plan',chapter:7,when:{mayor:true,level:12},once:true,lines:[
    M('Ich komme ganz amtlich: Die Kinder haben eine Frage. Was ist ein Schützenfest? Sie kennen es nur von Fotos.'),
    H('Neun Jahre is dat letzte her. Da war Werner noch König und Willi hat dat Zelt fast abgefackelt.'),
    J('Dat war die Fritteuse! … Aber der Platz hinterm Dorf, der wär noch da. Zugewachsen, aber da.'),
    D('Dann richten wir ihn her. Hövelkamp kriegt sein Schützenfest zurück.')],
   task:{text:'Richte als Bürgermeister den Schützenplatz her',goal:{invest:'schuetzenplatz'}}},

  // ===== Kapitel 8 – Schützenfest (Level 15, Finale) =====
  {id:'k8_fest',chapter:8,event:'schuetzenfest',when:{unlocked:'schuetzenfest',mayor:true},once:true,lines:[
    E('Samstagmorgen. Fahnen an jedem Haus, die Blaskapelle aus dem Nachbardorf, und über dem Platz hängt wieder ein Holzvogel.'),
    B('Neun Jahre hat die Stange leer gestanden. Und du hast se wieder aufgestellt. Also eröffnest du auch dat Fest!','stolz'),
    D('Hövelkamp! Als ich hier ankam, hatte der Kotten ein Loch im Dach, und in der „Linde“ war es dunkel. Guckt euch an, was daraus geworden ist.'),
    J('Schön gesacht! Und getz wird geschossen, gegessen und getanzt. In der Reihenfolge, sonst gibt et Verletzte.','lacht'),
    A('Butterkuchen für alle! Ich hab seit drei Uhr gebacken.','froh'),
    E('Der Vogel fällt beim 214. Schuss. Wer ihn getroffen hat? Darüber streitet Hövelkamp noch in zwanzig Jahren.')],
   reward:{taler:300,xp:80,energie:30}},
  {id:'k8_ausklang',chapter:8,when:{after:'k8_fest'},once:true,lines:[
    E('Spät am Abend. Die Lichterketten brennen noch, vom Platz weht Musik herüber.'),
    H('Weißt du noch? Loch im Dach, drei leere Felder und ein Schlüssel, der klemmt.'),
    H('Getz is hier Leben. Ohne dich wär et still geblieben. Dat mein ich ernst.','stolz'),
    H('So. Und morgen früh wird wieder gesät. Von allein wächst hier nämlich nix – außer Hövelkamp.','lacht')]}];

 // ---------- Dorfprojekte (vor dem Amt) ----------
 // suggest = unverbindlicher Vorschlag des Autors für Level, Kosten (Taler + Waren) und Bauzeit in s; GAME entscheidet.
 const projects={
  baeckerei:{id:'baeckerei',name:'Bäckerei Hölscher',npc:'aenne',spot:'d_baeckerei',scene:'k3_baeckerei',
   desc:'Martinas Ofen ist vor sechs Jahren gerissen. Mit Material und Talern wird er neu gemauert – dann gibt es wieder Brot im Dorf.',
   closed:'Die Läden sind zu, im Schaufenster liegt Staub. „Vorübergehend geschlossen“ steht da – seit sechs Jahren.',
   bau:'Der Ofen wird neu gemauert, Martina putzt schon die Theke',
   done:'Die Bäckerei Hölscher hat wieder geöffnet!',
   open:'Es duftet nach frischem Brot. Martina steht hinter der Theke.',
   effect:'Neue Rezepte von Martina, mehr Aufträge und morgens Kundschaft im Dorf',
   suggest:{lv:5,taler:200,items:{weizen:20,holz:10,ei:6,milch:4},time:300}},
  kneipe:{id:'kneipe',name:'Gasthaus „Zur Linde“',npc:'jupp',spot:'d_kneipe',scene:'k5_linde',
   desc:'Seit dem letzten Schützenfest ist die „Linde“ dunkel. Willi braucht eine neue Zapfanlage und eine Küche, die nicht qualmt.',
   closed:'Die Fenster sind dunkel, die Stühle stehen auf den Tischen. An der Tür hängt noch das Plakat vom letzten Schützenfest.',
   bau:'In der „Linde“ wird gehämmert, Willi probiert schon Sprüche für die Theke',
   done:'In der „Linde“ brennt wieder Licht!',
   open:'Aus der Gaststube kommen Stimmen und Gelächter. Es riecht nach Bratkartoffeln.',
   effect:'Neue Aufträge aus Willis Küche, abends Leben auf dem Dorfplatz',
   suggest:{lv:8,taler:450,items:{holz:20,kartoffel:12,mais:10,fisch:4,speck:6},time:480}}};

 // ---------- Investitionen des Bürgermeisters ----------
 // scene = Abschluss-Szene (GAME zeigt sie, wenn die Investition fertig ist); suggest wie oben.
 // promise = Text als Wahlversprechen (Ich-Form, fürs Plakat und die Auswahlkarte); likes = Beliebtheit je Nachbar 0..3; hard = Schwierigkeit 1..3.
 const invests={
  strasse_dorf:{id:'strasse_dorf',promise:'Ich pflastere die Dorfstraße – Schluss mit Schlaglöchern zwischen Hof und Dorf.',likes:{heinz:3,aenne:2,jupp:1,marlies:1,alfons:2},hard:2,name:'Dorfstraße pflastern',
   desc:'Aus dem Feldweg ins Dorf wird eine ordentliche Pflasterstraße.',effect:'Du bist schneller im Dorf und wieder zurück',
   bau:'An der Dorfstraße wird gepflastert',done:'Die Dorfstraße ist gepflastert!',
   scene:{id:'i_strasse_dorf',chapter:7,lines:[
    H('Kein Schlagloch mehr! Ich bin die Strecke mit dem Rad gefahren und hab nicht einmal geflucht.','froh'),
    A('Und die Brötchen kommen heil bei dir an. Getz bist du ruckzuck im Dorf, Schätzken.')]},
   suggest:{lv:10,taler:400,items:{holz:10},time:600}},
  strasse_hof:{id:'strasse_hof',promise:'Ich baue die Landstraße aus – mit Radweg, damit wieder Gäste nach Hövelkamp finden.',likes:{heinz:2,aenne:1,jupp:3,marlies:0,alfons:1},hard:2,name:'Landstraße ausbauen',
   desc:'Die Landstraße am Hof wird breiter und bekommt einen Radweg.',effect:'Mehr Reisende kaufen an deinem Hofstand',
   bau:'An der Landstraße wird gebaut',done:'Die Landstraße ist ausgebaut!',
   scene:{id:'i_strasse_hof',chapter:7,lines:[
    H('Hasse gesehen, wat getz an der Straße los is? Radfahrer, Ausflügler, sogar ein Reisebus!'),
    H('Die halten alle bei dir am Stand. Leg lieber wat mehr rein.','froh')]},
   suggest:{lv:11,taler:600,items:{holz:15},time:720}},
  laternen:{id:'laternen',promise:'Ich bringe Licht ins Dorf – Laternen für Dorfplatz und Dorfstraße.',likes:{heinz:1,aenne:1,jupp:3,marlies:2,alfons:2},hard:1,name:'Laternen fürs Dorf',
   desc:'Warmes Licht für Dorfplatz und Dorfstraße.',effect:'Abends ist im Dorf länger etwas los',
   bau:'Im Dorf werden Laternen aufgestellt',done:'Die Laternen im Dorf leuchten!',
   scene:{id:'i_laternen',chapter:7,lines:[
    M('Sind die schön! Abends sieht der Dorfplatz jetzt aus wie auf einer Postkarte.','froh'),
    J('Und meine Gäste finden nach Hause. Die meisten. Heinz hat getz bloß keine Ausrede mehr.','lacht')]},
   suggest:{lv:10,taler:300,items:{holz:8},time:480}},
  markt:{id:'markt',promise:'Ich hole den Wochenmarkt zurück auf den Dorfplatz – jeden Samstag, wie früher.',likes:{heinz:2,aenne:3,jupp:2,marlies:1,alfons:2},hard:3,name:'Wochenmarkt',
   desc:'Marktstände auf dem Dorfplatz – wie früher jeden Samstag.',effect:'Ein zweiter Verkaufsort mit besseren Preisen als am Hofstand',
   bau:'Auf dem Dorfplatz werden Marktstände gezimmert',done:'Der Wochenmarkt ist eröffnet!',
   scene:{id:'i_markt',chapter:7,lines:[
    A('Ein Markt auf dem Dorfplatz! Meine Mutter hat hier schon Stuten verkauft.','froh'),
    B('Auf dem Markt zahlen die Leute besser als an der Straße. Bring ruhig deine feinsten Sachen her.'),
    J('Und wer vom Einkaufen Durst kriegt, weiß ja, wo ich wohne.','lacht')]},
   suggest:{lv:12,taler:800,items:{holz:20},time:900}},
  bus:{id:'bus',promise:'Ich sorge dafür, dass der Bus aus der Kreisstadt wieder in Hövelkamp hält.',likes:{heinz:0,aenne:2,jupp:1,marlies:3,alfons:2},hard:2,name:'Bushaltestelle',
   desc:'Der Bus aus der Kreisstadt hält wieder in Hövelkamp.',effect:'Mehr Aufträge am Auftragsbrett',
   bau:'Am Dorfrand entsteht eine Bushaltestelle',done:'Der Bus hält wieder in Hövelkamp!',
   scene:{id:'i_bus',chapter:7,lines:[
    M('Der Bus hält wieder! Dreimal am Tag. Zwei neue Familien haben schon ihre Kinder angemeldet.','froh'),
    H('Mehr Leute, mehr Hunger. Guck mal aufs Brett – da hängen getz mehr Zettel als früher.')]},
   suggest:{lv:11,taler:500,items:{holz:12},time:600}},
  spielplatz:{id:'spielplatz',promise:'Ich baue den Kindern einen Spielplatz neben der Schule.',likes:{heinz:1,aenne:2,jupp:0,marlies:3,alfons:1},hard:2,name:'Spielplatz',
   desc:'Schaukel, Rutsche und ein Kletterhuhn neben der Schule.',effect:'Die Nachbarn fassen schneller Vertrauen zu dir',
   bau:'Neben der Schule wird ein Spielplatz gebaut',done:'Der Spielplatz ist fertig!',
   scene:{id:'i_spielplatz',chapter:7,lines:[
    M('Die Kinder wollen gar nicht mehr rein. Zum ersten Mal ist die Pause zu kurz und nicht der Unterricht zu lang.','froh'),
    M('Das ganze Dorf redet davon. So etwas vergessen dir die Leute nicht.'),
    J('Ich hab die Rutsche getestet. Hält.','lacht')]},
   suggest:{lv:12,taler:550,items:{holz:25},time:720}},
  schuetzenplatz:{id:'schuetzenplatz',promise:'Ich richte den Schützenplatz her – Hövelkamp feiert wieder Schützenfest.',likes:{heinz:2,aenne:2,jupp:3,marlies:1,alfons:3},hard:3,name:'Schützenplatz herrichten',
   desc:'Gras mähen, Vogelstange aufrichten, Tanzboden zimmern, Fahnen aufhängen.',effect:'Hövelkamp kann wieder Schützenfest feiern',
   bau:'Der Schützenplatz wird hergerichtet',done:'Der Schützenplatz ist bereit fürs Fest!',
   scene:{id:'i_schuetzenplatz',chapter:8,lines:[
    B('Die Vogelstange steht. Kerzengerade. Ich hab se selbst mit der Wasserwaage geprüft.','stolz'),
    J('Zelt bestellt, Fässer bestellt, Fritteuse steht diesmal draußen. Ich lern ja dazu.','lacht'),
    A('Fehlt nur noch, dat der Bürgermeister dat Fest ausruft. Sobald du so weit bist, Schätzken.')],
    task:{text:'Erreiche Level 15 – dann beginnt das Schützenfest',goal:{unlocked:'schuetzenfest'}}},
   suggest:{lv:14,taler:1500,items:{holz:40,brot:10,speck:10},time:1200}}};

 // ---------- Neuer Nachbar: Werner (Aufbau wie DATA.npcs) ----------
 // plan: [Stunde ab, Ort, Tätigkeit, Text]. Ort 'tuer_<id>' mit 'weg' = im eigenen Haus; anderer Ort mit 'weg' = dort im Gebäude.
 const npcs={
  alfons:{id:'alfons',name:'Werner',full:'Werner Tenbrink',role:'Bürgermeister',family:'Familie Tenbrink',home:'tuer_alfons',
   about:'Seit dreißig Jahren Bürgermeister von Hövelkamp. Müde vom Amt, aber nicht vom Dorf.',
   likes:['apfelkuchen','fisch','kirschen','haselnuss'],thanks:{apfel:3},
   orderWants:{apfel:2,kartoffel:2,brot:2,fisch:1,ei:1,kirschen:1,apfelkuchen:1},
   plan:[[0,'tuer_alfons','weg','Schläft'],[7,'d_kirche','stehen','Dreht seine Morgenrunde um die Kirche'],[8,'d_rathaus','stehen','Schließt das Rathaus auf'],
    [9,'d_rathaus','weg','Sitzt im Rathaus über den Akten'],[11,'d_platz','stehen','Schaut auf dem Dorfplatz nach dem Rechten'],[12,'tuer_alfons','weg','Isst zu Mittag'],
    [14,'d_brunnen','stehen','Füttert am Brunnen die Tauben'],[15,'feld','stehen','Schaut, wat aus dem Kotten geworden is'],[16,'d_bank','sitzen','Sitzt auf der Bank unter der Linde'],
    [17,'d_rathaus','stehen','Schließt das Rathaus ab'],[18,'d_platz','stehen','Dreht seine Abendrunde'],[19,'tuer_alfons','weg','Ist zu Hause'],[22,'tuer_alfons','weg','Schläft']],
   greet:['Moin! Na, wat macht der Kotten?','Tach auch! Schön, dich zu sehen.','Moin, moin. Haste ’n Moment?'],
   lines:[
    ['Dreißig Jahre Bürgermeister. Am Anfang hab ich Bänder durchgeschnitten, am Ende nur noch Läden zugemacht.',
     'Elf Jahre hat hier keiner Licht gemacht. Und dann kommst du, für ein Wochenende!',
     'Die Gemeindekasse? Da liegt ein Taler drin. Den hab ich reingelegt, damit et klimpert.','Hövelkamp is nicht tot. Et hält bloß ’n sehr langen Mittagsschlaf.'],
    ['Die grüne Krawatte is vom Schützenverein. Ich trag se jeden Tag, damit se nicht aus der Übung kommt.',
     'Meine Tomaten sind dat Einzige im Dorf, wat jedes Jahr pünktlich fertig wird.','Früher hab ich jeden Samstag auf dem Platz die Hände geschüttelt. Getz schüttel ich den Kopf.',
     'Heinz und ich waren zusammen in der Schule. Er hat abgeschrieben. Von mir! Dat erklärt einiges.'],
    ['Weißt du, wat mich am meisten freut? Dat wieder Kinder auf dem Dorfplatz Krach machen.','Ich war dreimal Schützenkönig. Beim dritten Mal hat meine Frau gesacht: Getz reicht et.',
     'Wenn ich mal nicht mehr kann, soll dat Dorf in guten Händen sein. Ich wüsste da schon welche.','Du hast aus einem kaputten Dach mehr gemacht als ich aus dreißig Haushaltsplänen.']],
   order:['Ich hab wat ans Brett gehängt: {items}. Ganz amtlich, mit Stempel.'],
   gift:{liked:['{item}! Mein lieber Scholli, woher weißt du dat? Danke dir!','Och, {item}. Dat is Bestechung. Ich nehm se an.'],ok:['Dat is aber aufmerksam. Dankeschön!','Für mich? Dat hat lange keiner mehr gemacht. Danke!']},
   notes:['Für die Ratssitzung – mit vollem Magen stimmt et sich besser ab','Für den Seniorenkaffee','Für meine Frau, die hat Besuch','Für den Schützenverein']}};

 // ---------- Änderungen an bestehenden Nachbarn ----------
 // cond = Zustand, ab dem 'after' gilt; vorher 'before'. Fehlt ein Feld in 'after', gilt das aus 'before'. Felder ersetzen die aus DATA.npcs.
 const npcPatch={
  heinz:{cond:{mayor:true},
   before:{home:'tuer_heinz',about:'Bauer in Rente mit dem Hof nebenan. Hilft dir beim Neuanfang und weiß zu allem eine Geschichte.',
    plan:[[0,'tuer_heinz','weg','Schläft'],[6,'hof','arbeiten','Schaut auf dem Hof nach dem Rechten'],[8,'feld','stehen','Begutachtet deine Felder'],
     [10,'brett','lesen','Liest das Auftragsbrett'],[11,'bank','sitzen','Macht Pause auf der Bank'],[13,'bach','stehen','Schaut am Bach den Forellen zu'],
     [15,'hof','arbeiten','Hilft auf dem Hof'],[17,'d_bank','sitzen','Sitzt im Dorf auf der Bank unter der Linde'],[19,'bildstock','stehen','Hält am Bildstock inne'],
     [20,'tuer_heinz','weg','Isst zu Hause Abendbrot'],[22,'tuer_heinz','weg','Schläft']],
    lines:[
     ['Schön, dat auf dem Kotten wieder Licht brennt. Der stand ja lange leer.','Wenn du wat brauchst – ich bin nebenan. Musst nur rufen.',
      'Denk dran: Nach der Ernte is dat Feld leer. Neu einsäen, sonst guckst du auf Erde.','Dein Opa hat den Schlüssel elf Jahre in der Jacke gehabt. Getz is er da, wo er hingehört.'],
     ['Weißt du, wat ich mag? Bratkartoffeln mit Speck. Da sach ich nie nein.','Im Geisterholz liegt genug Bruchholz. Damit kannst du die Scheune ausbauen.',
      'Früher hatten wir hier zwölf Kühe. Getz hab ich nur noch meine Katzen.','Am Bildstock hab ich schon als Junge gesessen und Kastanien sortiert.'],
     ['Aus dir is ’n richtiger Münsterländer geworden. Wat mutt, dat mutt!','Ohne dich wär et hier ganz schön still. Dat mein ich ernst.',
      'Meine Frau sacht immer: Heinz, du redest zu viel. Aber mit dir red ich gern.','Der Kotten sieht wieder aus wie früher. Nee – schöner!']]},
   after:{lines:[
     ['Guten Tag, hohes Amt! … Nee, dat krieg ich nicht ernst über die Lippen.','Dat du getz im Rathaus sitzt, ändert nix: Der Weizen sät sich nicht von allein.',
      'Der Werner zählt seit der Wahl seine Tomaten. Er sacht, dat is entspannter als der Haushalt.'],
     ['Wenn du Straßen baust, denk an mein Knie. Kopfsteinpflaster is wat für junge Leute.','Früher hab ich über die Gemeinde geschimpft. Getz bist du die Gemeinde. Dat is unpraktisch.',
      'Bratkartoffeln mit Speck gehen auch mit Amtskette. Ich lad dich ein.'],
     ['Du regierst dat Dorf, und ich hab dir dat Säen beigebracht. Dat steht mal auf meinem Grabstein.','Hövelkamp war noch nie so lebendig. Und ich wohn hier seit fünfundsechzig Jahren.',
      'Egal, wat auf dem Türschild steht: Für mich bist du dat Kind vom Kotten.']]}},
  aenne:{cond:{project:'baeckerei'},
   before:{home:'tuer_aenne',about:'Bäckerin ohne Backstube: Ihre Bäckerei im Dorf ist seit sechs Jahren geschlossen. Das Herz ist groß geblieben.',
    plan:[[0,'tuer_aenne','weg','Schläft'],[5,'tuer_aenne','weg','Ist aus Gewohnheit schon wach'],[8,'d_baeckerei','stehen','Steht vor ihrer geschlossenen Backstube'],
     [9,'d_brunnen','stehen','Holt Wasser für die Geranien'],[10,'bildstock','stehen','Bringt Tannengrün zum Bildstock'],[12,'brett','lesen','Liest das Auftragsbrett'],
     [13,'tuer_aenne','weg','Macht Mittag'],[14,'bank','sitzen','Strickt auf der Bank'],[16,'feld','stehen','Schaut, ob der Weizen gut steht'],
     [17,'d_kirche','stehen','Schmückt die Kirche mit Blumen'],[18,'tuer_aenne','weg','Ist zu Hause'],[21,'tuer_aenne','weg','Schläft']],
    greet:['Moin, Schätzken!','Na, mein Kind, wie isses?','Hallo! Schön, dat mal einer vorbeikommt.'],
    lines:[
     ['Ich bin die Martina. Die Bäckerei im Dorf gehört mir – nur backen kann ich da nicht mehr.','Eier vom Hof schmecken doch ganz anders als die aus’m Laden.',
      'Um vier Uhr früh bin ich immer noch wach. Sechs Jahre ohne Backstube, aber der Wecker im Kopf bleibt.','Wenn der Ofen reißt, reißt dat halbe Dorf mit. Hab ich gelernt.'],
     ['Für Apfelkuchen nimm säuerliche Äpfel. Dann wird er schön saftig.','Mein Rosinenstuten war bekannt bis nach Warendorf! War, Schätzken. War.',
      'Früher kam Heinz jeden Morgen auf ein Brötchen. Getz kommt er auf ein Schwätzchen. Dat Brötchen fehlt uns beiden.','Ein Ofen is wie ein Haustier. Den musst du kennen.'],
     ['Wenn ich je wieder backe, zeig ich dir mein Rezept für Butterkuchen. Aber nicht weitersagen!','Du gehörst getz zu uns, dat steht fest.',
      'Seit du da bist, guck ich wieder öfter zur Backstube rüber. Dat is deine Schuld.','Bei dir auf’m Hof fühl ich mich wie früher bei meiner Oma.']],
    order:['Ich hab wat ans Brett gehängt: {items}. Für meine Küche daheim.'],
    notes:['Für meinen Küchenofen daheim','Für den Sonntagsstuten','Für die Kaffeetafel im Pfarrheim','Zum Ausprobieren – ich komm sonst aus der Übung']},
   after:{about:'Hat ihre Bäckerei im Dorf wieder aufgemacht – und ein großes Herz sowieso.',
    plan:[[0,'tuer_aenne','weg','Schläft'],[4,'tuer_aenne','weg','Backt in der Backstube'],[7,'d_baeckerei','arbeiten','Verkauft Brötchen vor der Bäckerei'],
     [12,'tuer_aenne','weg','Hält Mittagsruhe'],[14,'bank','sitzen','Strickt auf der Bank'],[16,'feld','stehen','Schaut, ob der Weizen gut steht'],
     [17,'d_brunnen','stehen','Plaudert am Brunnen'],[18,'tuer_aenne','weg','Ist zu Hause'],[21,'tuer_aenne','weg','Schläft']],
    greet:['Moin, Schätzken!','Na, mein Kind, wie isses?','Hallo! Ich riech noch nach Hefeteig, oder?'],
    lines:[
     ['Die Backstube läuft wieder. Ich kneif mich jeden Morgen um vier, ob dat stimmt.','Frischer Weizen is bei mir immer gern gesehen. Getz erst recht.',
      'Eier vom Hof schmecken doch ganz anders als die aus’m Laden.','Wenn du Fragen zum Backen hast, frag mich ruhig.'],
     ['Für Apfelkuchen nimm säuerliche Äpfel. Dann wird er schön saftig.','Mein Rosinenstuten is wieder bekannt bis nach Warendorf!',
      'Heinz kommt jeden Morgen auf ein Brötchen vorbei. Und auf ein Schwätzchen.','Ein Ofen is wie ein Haustier. Den musst du kennen.'],
     ['Wenn du mal Zeit hast, zeig ich dir mein Rezept für Butterkuchen. Aber nicht weitersagen!','Du gehörst getz zu uns, dat steht fest.',
      'Ich hab dir ’ne Ecke im Schaufenster freigehalten. Für deine Äpfel.','Ohne dich wär der Ofen kalt geblieben. Dat vergess ich dir nie, Schätzken.']],
    order:['Für die Backstube bräuchte ich {items}. Hängt am Brett!'],
    notes:['Für die Backstube','Für den Sonntagsstuten','Für die Kaffeetafel im Pfarrheim','Für ein neues Rezept']}},
  jupp:{cond:{project:'kneipe'},
   before:{home:'tuer_jupp',about:'Wirt ohne Wirtschaft: Sein Gasthaus „Zur Linde“ ist seit Jahren dunkel. Einen Spruch hat er trotzdem immer parat.',
    plan:[[0,'tuer_jupp','weg','Schläft'],[9,'d_kneipe','arbeiten','Fegt vor der dunklen „Linde“'],[10,'bach','stehen','Steht am Bach und denkt ans Angeln'],
     [12,'d_platz','stehen','Füttert auf dem Dorfplatz die Spatzen'],[13,'brett','lesen','Liest das Auftragsbrett'],[14,'bank2','sitzen','Macht ein Nickerchen auf der Bank'],
     [16,'bildstock','stehen','Spaziert zum Bildstock'],[17,'d_kneipe','stehen','Steht vor der „Linde“ und guckt die Fenster an'],
     [20,'tuer_jupp','weg','Sitzt allein in der dunklen Gaststube'],[23,'tuer_jupp','weg','Schläft']],
    greet:['Moin! Ich würd dir ja ’n Pils anbieten …','Na, wie isses? Durst? Ich auch.','Tach! Ich hab Zeit. Dat is ja dat Problem.'],
    lines:[
     ['Ich bin der Willi. Mir gehört die „Linde“ im Dorf. Also dat Gebäude. Der Betrieb macht grad Pause. Seit neun Jahren.','Grünkohl mit Mettwurst – dafür kamen die Leute früher von weit her.',
      'Ein Wirt ohne Kneipe is wie ’n Angler ohne Bach. Wobei, Bach hätten wir ja.','Im Münsterland regnet et, oder die Glocken läuten. Und wenn beides, is Sonntag!'],
     ['Weißt du, warum Münsterländer nie hetzen? Weil et eh gleich regnet.','Doppelkopf spielen wir getz bei Heinz in der Küche. Der schummelt, sach ich dir.',
      'Die Theke polier ich jeden Freitag. Kommt keiner, aber se soll nicht denken, ich hätt se vergessen.','Sabine hat mir mal Gedichte vorgelesen. Bin eingeschlafen. Sach ihr dat nicht.'],
     ['Wenn die „Linde“ je wieder aufmacht, is dat erste Getränk für dich umsonst. Na gut – dat erste Wasser.','Du bist für mich wie Familie. Laut und hungrig, aber Familie!',
      'Seit du hier bist, üb ich wieder Zapfen. Trocken, vorm Spiegel. Sieht bescheuert aus.','Wenn du mal heiratest, die Feier machen wir bei mir. Bis dahin hab ich auch wieder Strom.']],
    order:['Ich hab wat ans Brett gehängt: {items}. Für meine Küche oben, sei so gut.'],
    notes:['Für meine Küche oben – ich koch mir wat','Zum Üben, damit ich et nicht verlern','Für den Doppelkopf-Abend bei Heinz','Für ein Mittagessen wie früher']},
   after:{about:'Führt das Gasthaus „Zur Linde“ – wieder mit Licht, Zapfhahn und einem Spruch für jeden Gast.',
    plan:[[0,'tuer_jupp','weg','Macht die Kneipe zu'],[2,'tuer_jupp','weg','Schläft aus'],[10,'bach','stehen','Steht am Bach und denkt ans Angeln'],
     [12,'kunde','stehen','Schaut an der Landstraße nach frischer Ware'],[13,'brett','lesen','Liest das Auftragsbrett'],[14,'bank2','sitzen','Macht ein Nickerchen auf der Bank'],
     [16,'d_kneipe','arbeiten','Stellt Stühle vor die „Linde“'],[17,'d_kneipe','stehen','Begrüßt die Gäste vor der „Linde“'],[19,'tuer_jupp','weg','Zapft in der „Linde“']],
    greet:['Moin! Auch ’n Pils?','Na, wie isses? Durst?','Tach! Die „Linde“ macht erst abends auf, ich hab Zeit.'],
    lines:[
     ['Die „Linde“ läuft wieder! Gestern war et so voll, dat Heinz stehen musste. Er hat sich beschwert. Herrlich.','Grünkohl mit Mettwurst – dafür kommen die Leute wieder von weit her.',
      'Wenn du Forellen fängst, sach Bescheid. Die brat ich in Butter.','Im Münsterland regnet et, oder die Glocken läuten. Und wenn beides, is Sonntag!'],
     ['Weißt du, warum Münsterländer nie hetzen? Weil et eh gleich regnet.','Beim Doppelkopf verlier ich immer gegen Heinz. Der schummelt, sach ich dir.',
      'Pilze aus’m Wald, Kartoffeln vom Hof – mehr braucht keine gute Küche.','Sabine hat mir mal Gedichte vorgelesen. Bin eingeschlafen. Sach ihr dat nicht.'],
     ['Bei mir is dat erste Getränk für dich umsonst. Na gut – dat erste Wasser.','Du bist für mich wie Familie. Laut und hungrig, aber Familie!',
      'Auf der Karte steht getz „Forelle vom Hövelkamp“. Dat is deine!','Wenn du mal heiratest, die Feier machen wir bei mir. Ehrensache.']],
    order:['Die Küche braucht {items}. Steht am Brett, sei so gut.'],
    notes:['Für die Kneipenküche','Für den Stammtisch am Freitag','Für das Mittagsgericht','Für die Karte der Woche']}},
  marlies:{cond:{mayor:true},
   before:{home:'tuer_marlies',about:'Lehrerin der kleinen Dorfschule – zwölf Kinder, eine Klasse. Will alles ganz genau wissen.',
    plan:[[0,'tuer_marlies','weg','Schläft'],[7,'tuer_marlies','weg','Unterrichtet in der Schule'],[12,'d_schule','stehen','Verabschiedet die Kinder am Schultor'],
     [13,'d_bank','sitzen','Korrigiert Hefte auf der Bank unter der Linde'],[15,'bildstock','stehen','Liest am Bildstock'],[16,'brett','lesen','Liest das Auftragsbrett'],
     [17,'bach','stehen','Spaziert am Bach entlang'],[19,'d_kirche','stehen','Hört dem Abendläuten zu'],[20,'tuer_marlies','weg','Bereitet den Unterricht vor'],
     [22,'tuer_marlies','weg','Schläft']],
    lines:[
     ['Ich unterrichte an der Dorfschule. Zwölf Kinder, alle in einem Raum. Wird es eins weniger, macht das Schulamt zu.','Wusstest du, dass Wallhecken über hundert Jahre alt sein können?',
      'Brombeeren im Geisterholz – da hab ich als Kind immer genascht.','Der Bildstock am Weg ist älter als alle Häuser hier.'],
     ['Die Kopfweiden am Bach werden alle paar Jahre geschnitten. Sonst brechen sie auseinander.','Die Kinder fragen jeden Tag, was es bei dir Neues gibt. Du bist Unterrichtsstoff.',
      'Haselnüsse sind gut fürs Gehirn, sag ich meinen Schülern immer.','Willi meint, er hätte bei meinen Gedichten zugehört. Er hat geschnarcht.'],
     ['Darf ich mit der Klasse mal einen Ausflug zu deinem Hof machen? Das wär so schön!','Du hast aus dem alten Kotten etwas ganz Besonderes gemacht.',
      'Die Kinder haben dich gemalt – mit Feldern und allem. Es hängt im Klassenzimmer.','Ich hatte schon Bewerbungen für die Stadt geschrieben. Die liegen jetzt ganz unten in der Schublade.']],
    notes:['Für das Schulfest','Für den Kuchenbasar','Für den Sachkundeunterricht','Für den Ausflug mit der Klasse']},
   after:{lines:[
     ['Guten Tag! Die Kinder üben schon, wie man „Bürgermeisteramt“ schreibt. Es hat sehr viele Buchstaben.','Wusstest du, dass Wallhecken über hundert Jahre alt sein können?',
      'Das Schulamt hat geschrieben. Zum ersten Mal ging es nicht ums Schließen.'],
     ['Ich habe eine Liste mit Vorschlägen fürs Rathaus. Sie ist alphabetisch sortiert und elf Seiten lang.','Die Kinder spielen in der Pause Dorfversammlung. Willi wird immer überstimmt.',
      'Haselnüsse sind gut fürs Gehirn, sag ich meinen Schülern immer. Auch im Rathaus.'],
     ['Die Bewerbungen für die Stadt hab ich weggeworfen. Ich bleibe.','Die Kinder haben dich gemalt – mit Amtskette und Hühnern. Es hängt im Klassenzimmer.',
      'Weißt du was? Du bist meine liebste Nachbarschaft. Und so gut wie jetzt wurde Hövelkamp noch nie regiert, aber sag das Werner nicht.']]}},
  alfons:{cond:{unlocked:'wahl'},
   before:{},
   after:{role:'Altbürgermeister',about:'Dreißig Jahre Bürgermeister, jetzt glücklich im Ruhestand. Hilft dir mit Rat, Tomaten und alten Geschichten.',
    plan:[[0,'tuer_alfons','weg','Schläft'],[8,'d_kirche','stehen','Dreht seine Morgenrunde um die Kirche'],[9,'d_bank','sitzen','Liest Zeitung auf der Bank unter der Linde'],
     [11,'d_platz','stehen','Plaudert auf dem Dorfplatz'],[12,'tuer_alfons','weg','Isst zu Mittag'],[14,'d_brunnen','stehen','Füttert am Brunnen die Tauben'],
     [15,'feld','stehen','Schaut bei dir auf dem Hof vorbei'],[16,'d_rathaus','stehen','Guckt am Rathaus vorbei – nur mal so'],[17,'tuer_alfons','weg','Gießt seine Tomaten'],
     [22,'tuer_alfons','weg','Schläft']],
    greet:['Moin! Na, wat macht der Kotten?','Tach auch! Ich hab Zeit. Herrlich is dat.','Moin! Frag mich wat – ich bin getz zuständig für nix.'],
    lines:[
     ['Ich schlaf getz bis sieben. Dreißig Jahre lang hat mich um fünf der Haushalt geweckt.','Wenn im Rathaus der Schlüssel klemmt: links anheben, dann drehen. Amtsgeheimnis.',
      'Wer auch immer dat Amt hat: Frag mich ruhig um Rat. Ich sach dann, wie ich et falsch gemacht hab.'],
     ['Die grüne Krawatte trag ich weiter. Die gehört zum Schützenverein, nicht zum Amt.','Meine Tomaten kriegen getz die Aufmerksamkeit, die früher der Kreistag hatte. Se danken et mir mehr.',
      'Heinz sacht, ich bin getz Rentner wie er. Ich sach: Ich bin Altbürgermeister. Dat is Rentner mit Titel.'],
     ['Ich war dreimal Schützenkönig. Wenn der Vogel wieder hängt, schieß ich mit. Aber nur zum Spaß. Wahrscheinlich.','Wen ich wähle, sach ich keinem. Aber ich hab da einen Kotten im Verdacht.',
      'Dat Beste in all den Jahren? Dat du hier aus’m Bus gestiegen bist.']],
    notes:['Für meine Frau, die hat Besuch','Für den Seniorenkaffee','Für den Schützenverein','Zum Einkochen – ich hab getz Zeit']}}};

 // ---------- Weitere Wahlversprechen (Dorfziele, keine Bauwerke) ----------
 // Zusammen mit invests der Vorrat, aus dem GAME je Wahl 6 Vorhaben mischt. suggest.goal = Vorschlag, woran GAME das Ziel misst.
 const pledges={
  auftraege:{id:'auftraege',name:'Offenes Ohr',promise:'Ich kümmere mich um jeden Zettel am Brett – 100 erfüllte Aufträge in meinem Amtsjahr.',
   desc:'Erfülle in deinem Amtsjahr 100 Aufträge der Nachbarn.',likes:{heinz:2,aenne:2,jupp:2,marlies:2,alfons:1},hard:2,
   done:'Versprechen gehalten: 100 Aufträge erfüllt!',suggest:{goal:{auftraege:100}}},
  nachbarn:{id:'nachbarn',name:'Gute Nachbarschaft',promise:'Ich bin für alle da – am Ende meines Amtsjahres vertraut mir jeder Nachbar.',
   desc:'Erreiche bis zum Ende des Amtsjahres bei allen fünf Nachbarn mindestens 4 Herzen.',likes:{heinz:3,aenne:2,jupp:1,marlies:2,alfons:3},hard:2,
   done:'Versprechen gehalten: Alle Nachbarn vertrauen dir!',suggest:{goal:{hearts:4,npcs:5}}},
  kasse:{id:'kasse',name:'Volle Gemeindekasse',promise:'Ich fülle die Gemeindekasse auf – 5000 Taler für schlechte Zeiten.',
   desc:'Zahle in deinem Amtsjahr 5000 Taler in die Gemeindekasse ein.',likes:{heinz:1,aenne:1,jupp:0,marlies:1,alfons:3},hard:3,
   done:'Versprechen gehalten: Die Gemeindekasse ist gefüllt!',suggest:{goal:{taler:5000}}},
  schulbrot:{id:'schulbrot',name:'Pausenbrot für alle',promise:'Kein Kind lernt mit leerem Magen – ich bringe der Schule in jeder Jahreszeit 15 Brote.',
   desc:'Liefere in jeder Jahreszeit deines Amtsjahres 15 Brote an die Schule (60 im Jahr).',likes:{heinz:1,aenne:3,jupp:0,marlies:3,alfons:1},hard:1,
   done:'Versprechen gehalten: Die Schulkinder sind satt!',suggest:{goal:{items:{brot:15},perSeason:true,spot:'d_schule'}}},
  hofladen:{id:'hofladen',name:'Hövelkamp is(s)t regional',promise:'Was hier wächst, wird hier verkauft – 400 Waren vom Hof für Dorf und Durchreisende.',
   desc:'Verkaufe in deinem Amtsjahr 400 Waren am Hofstand oder auf dem Wochenmarkt.',likes:{heinz:2,aenne:1,jupp:3,marlies:1,alfons:1},hard:1,
   done:'Versprechen gehalten: 400 Waren aus Hövelkamp verkauft!',suggest:{goal:{verkauf:400}}}};

 // ---------- Gegenkandidaten ----------
 // look = Vorgabe fürs Figurenbuch (Spielzeugfigur wie alle: runder großer Kopf, Punktaugen, rosa Wangen, kein Mund).
 // program = ihr eigenes Wahlprogramm (2 Punkte); lean = wie sehr die Nachbarn ihnen zuneigen 0..3; effect = kleiner Dorf-Effekt, falls sie gewinnen (Vorschlag).
 // lines: vorstellung (einmal, steht auch in Szene k6_gegner), wahlkampf (Gespräch im Wahlkampf), vorn/hinten (je nach Umfrage), sieg/niederlage (Wahlabend), amt (wenn sie regieren).
 const rivals={
  gisela:{id:'gisela',name:'Renate',full:'Renate Vornholt',role:'Vorsitzende der Landfrauen',age:'um die 60',
   character:'Sparfüchsin mit spitzer Zunge und weichem Kern. Kennt jeden Preis im Kreis und jede Familie im Dorf. Hält Ausgaben für Charakterschwäche.',
   look:{text:'Klein und drahtig. Silbergraue Dauerwelle, Lesebrille an einer Kette, dunkelblaue Steppweste über weißer Bluse mit Blümchen, '
     +'grauer Wollrock, feste braune Schuhe. Hat immer ein Haushaltsbuch unterm Arm.',
    hair:'#c9cdd2',vest:'#2f4a6b',blouse:'#f4f1ea',skirt:'#6f7378',shoes:'#5a3a22',prop:'Haushaltsbuch (rot, #a8322c)'},
   slogan:'Erst rechnen, dann reden.',poster:'Renate Vornholt – Hövelkamp kann sich mich leisten.',
   program:[{name:'Sparkurs',text:'Kein Taler geht raus, bevor er zweimal umgedreht is.'},
    {name:'Dorfputz',text:'Jeden Samstag wird gefegt. Besen kosten nix, die hat jeder.'}],
   lean:{heinz:1,aenne:2,jupp:0,marlies:1,alfons:2},
   effect:{text:'Sparkurs: Die Gemeindekasse zahlt nichts aus, dafür gibt es am Auftragsbrett etwas mehr Taler je Auftrag.',suggest:{orderTaler:1.1}},
   home:'tuer_gisela',
   greet:['Tach. Wat kost dat?','Na, Konkurrenz? Setz dich, Sitzen is umsonst.','Moin. Ich hab nachgerechnet.'],
   lines:{
    vorstellung:['Renate Vornholt, Landfrauen. Ich kandidier auch. Einer muss ja aufpassen, dat hier keiner dat Geld verjubelt.',
     'Nix für ungut. Ich find dich nett. Aber nett füllt keine Gemeindekasse.'],
    wahlkampf:['Deine Versprechen hab ich durchgerechnet. Schön sind se. Teuer auch.','Ich verteil keine Kugelschreiber. Die Leute haben doch alle schon einen.',
     'Der Averbeck verspricht ’ne Umgehungsstraße. Um wat denn? Hier is doch nix, wat man umgehen müsste.','Ich mach Wahlkampf an der Haustür. Da gibt’s meistens noch ’n Stück Kuchen.'],
    vorn:['Die Umfrage sieht gut aus für mich. Ich freu mich aber erst, wenn et nix mehr kostet.','Siehste: Die Leute mögen et, wenn einer rechnen kann.'],
    hinten:['Du liegst vorn. Ich hab dreimal nachgerechnet. Leider stimmt et.','Noch is nicht gewählt. Und ich hab noch Marmelade zu verteilen.'],
    sieg:['Ich nehm die Wahl an. Die Amtskette wird übrigens nicht neu vergoldet, dat sach ich gleich.','Danke, Hövelkamp. Die Feier is kurz, der Strom is teuer.'],
    niederlage:['Glückwunsch. Ich guck dir trotzdem auf die Finger. Jeden Taler.','Verloren. Na gut. Dann spar ich mir wenigstens die Antrittsrede.'],
    amt:['Als Bürgermeisterin sach ich dir: Die Kasse stimmt. Auf den Taler.','Bauen? Getz? Frag nächstes Jahr nochmal. Oder besser: Stell dich wieder auf.',
     'Du machst gute Arbeit auf dem Hof. Dat sach ich nicht oft. Dat kost mich Überwindung.']}},
  ludger:{id:'ludger',name:'Jürgen',full:'Jürgen Averbeck',role:'Bauunternehmer (Averbeck Bau)',age:'um die 50',
   character:'Laut, herzlich, von sich selbst begeistert. Denkt in Baggern und großen Zahlen. Meint es nicht böse – er kann nur nicht klein.',
   look:{text:'Groß und breit. Dunkelblonde, nach hinten gekämmte Haare, Schnäuzer, gelber Bauhelm unterm Arm oder auf dem Kopf, '
     +'kariertes Sakko in Braun-Beige über hellblauem Hemd, zu kurze rote Krawatte, dunkle Hose, staubige Arbeitsschuhe.',
    hair:'#b08a4a',helmet:'#f2c21a',jacket:'#9a7a52',shirt:'#a9c8e6',tie:'#c0392b',trousers:'#3a3a40',shoes:'#6b5a48',prop:'Bauhelm, aufgerollter Bauplan'},
   slogan:'Averbeck baut dat!',poster:'Jürgen Averbeck – Großes für Hövelkamp. Sehr Großes.',
   program:[{name:'Umgehungsstraße',text:'Vier Spuren ums Dorf. Dann is man schneller dran vorbei.'},
    {name:'Gewerbepark Hövelkamp-Süd',text:'Auf der Kuhwiese. Die Kühe kriegen ’n Parkplatz.'}],
   lean:{heinz:1,aenne:0,jupp:2,marlies:0,alfons:1},
   effect:{text:'Dauerbaustelle: Im Dorf steht ein Bagger, Shop-Objekte sind etwas schneller gebaut, aber die Nachbarn sind genervt.',suggest:{buildTime:0.9}},
   home:'tuer_ludger',
   greet:['Na, Chef! Alles im Lot?','Tach! Haste mein Plakat gesehen? Dat große?','Moin! Ich hab da wat vor. Wat Großes.'],
   lines:{
    vorstellung:['Averbeck, Averbeck Bau! Jürgen für dich. Ich sach nur: Umgehungsstraße. Gewerbepark. Hövelkamp wird Weltstadt!',
     'Du machst dat mit den Möhren ganz prima. Dat Große überlass mal einem, der ’n Bagger hat.'],
    wahlkampf:['Ich hab hundert Plakate drucken lassen. Dat Dorf hat vierzig Wähler. Sicher is sicher.','Dein Programm is süß. Meins hat ’n Kreisverkehr.',
     'Die Renate will sparen. Ich will bauen. Und du willst … wat war et noch? Wat mit Hühnern?','Wenn ich gewinn, kriegt jeder Haushalt ’ne Schubkarre. Mit meinem Namen drauf.'],
    vorn:['Die Umfrage! Hasse gesehen? Ich überleg schon, wo mein Denkmal hinkommt.','Läuft bei mir. Wie frischer Estrich.'],
    hinten:['Umfragen sind wie Kostenvoranschläge. Am Ende kommt et immer anders.','Du liegst vorn? Dat is nur, weil mein Plakat die Sicht versperrt.'],
    sieg:['Hövelkamp, ihr habt Großes gewählt! Morgen früh um sieben rollt der Bagger!','Danke, danke! Die Feier geht auf mich. Die Rechnung an die Gemeinde.'],
    niederlage:['Respekt! Wenn du mal wat Großes bauen willst – meine Karte haste ja. Und die von meinem Bagger.','Verloren? Ich? Na, dann bau ich mir eben ’ne Garage. ’ne große.'],
    amt:['Als Bürgermeister sach ich: Et wird gebaut! Wat genau, klär ich noch.','Der Gewerbepark verzögert sich. Im Frühling war et zu nass, im Sommer zu heiß. Getz wollen die Kühe nicht umziehen.',
     'Ehrlich? Regieren is mehr Papier als Beton. Dat hat mir keiner gesacht.']}}};

 // ---------- Wahl: wiederkehrende Szenen und Texte ----------
 // Diese Szenen sind NICHT einmalig – GAME spielt sie bei jeder Wahl bzw. am Ende jeder Amtszeit (Ereignis 'election').
 // Die einmaligen Szenen der ersten Wahl stehen oben in scenes (k6_…). {du},{g},{l} in ui-Texten = Stimmenzahlen, {tage} = z. B. „2 Tage“, {zeit} = z. B. „3 Monate“ oder „4 Tage“.
 // season = Zwischenstand von Werner zu Beginn jeder Jahreszeit im Amtsjahr: [alle Versprechen fertig, noch offen].
 const election={
  days:2,term:120,termText:'ein Spieljahr (120 Spieltage, alle vier Jahreszeiten)',votes:40,
  ui:{offen:'Hövelkamp wählt! Im Rathaus kannst du dich aufstellen lassen.',
   auswahl:'Wähle 2 von 6 Vorhaben. Wirst du gewählt, müssen beide in deiner Amtszeit fertig werden.',
   wahlkampf:'Wahlkampf – noch {tage} bis zum Wahlabend. Reden, Geschenke und erfüllte Aufträge bringen Stimmen.',
   wahl:'Heute ist Wahltag! Eröffne den Wahlabend, dann wird in der „Linde“ ausgezählt.',
   amt:'Dein Amtsjahr: noch {zeit}. Versprechen gehalten: {n} von 2.',
   fremd:'{name} regiert. Die nächste Wahl ist in {zeit}.',
   knapp:'Dein Amtsjahr endet bald – noch {zeit} für deine Versprechen!',
   ergebnis:'Du {du} · Renate {g} · Jürgen {l}',
   nicht:'Du hast dich nicht aufstellen lassen. Die nächste Wahl kommt bestimmt.'},
  season:{
   fruehling:['Frühling, und du bist schon durch mit deinen Versprechen? Mein lieber Scholli.','Frühling! Die beste Zeit zum Anfangen. Deine Versprechen warten im Rathaus.'],
   sommer:['Sommer, und beide Versprechen stehen. Dann kannst du ja getz in Ruhe ernten.','Sommer. Dat halbe Dorf sitzt draußen und guckt, ob bei deinen Vorhaben wat passiert.'],
   herbst:['Herbst, und du hast Wort gehalten. Die Ernte is eingefahren, sozusagen.','Herbst. Getz wird et Zeit. Wat bis zum ersten Frost nicht läuft, wird eng.'],
   winter:['Winter, und alles is fertig. Setz dich an den Ofen, du hast et dir verdient.','Winter. Dat Amtsjahr geht zu Ende und im Dorf zählen se die Tage. Deine Versprechen auch.']},
  scenes:{
   abend:{id:'w_abend',lines:[
    E('Wahlabend in der „Linde“. Auf der Theke steht das Bierfass mit den Stimmzetteln.'),
    J('Selbe Urne, selbe Regeln: Sabine zählt, ich zapf, und keiner fasst dat Fass an.','lacht'),
    M('Vierzig Stimmzettel. Ich beginne. Ruhe bitte – ja, auch du, Jürgen.')]},
   sieg:{id:'w_sieg',lines:[
    M('Das Ergebnis ist eindeutig. Das Rathaus geht an den Kotten!','froh'),
    B('Die Kette steht dir. Ein Jahr, vier Jahreszeiten, zwei Versprechen. Du weißt ja, wie dat läuft.'),
    H('Hab ich doch gesacht! Willi, eine Runde! Dat Rathaus zahlt.','lacht')]},
   wiederwahl:{id:'w_wiederwahl',lines:[
    M('Wiedergewählt! Hövelkamp weiß, was es an dir hat.','froh'),
    A('Wer Wort hält, kriegt auch wieder ’n Kreuzken. So einfach is dat, Schätzken.'),
    B('Zweimal gewählt. Dat hab ich beim ersten Mal auch gedacht: einmal noch. Dann waren et dreißig Jahre.','lacht')]},
   niederlage:{
    gisela:{id:'w_niederlage_gisela',lines:[
     M('Die meisten Stimmen hat … Renate Vornholt. Es tut mir leid. Ich habe wirklich zweimal gezählt.','traurig'),
     G('Ich nehm die Wahl an. Die Amtskette wird übrigens nicht neu vergoldet, dat sach ich gleich.'),
     H('Kopf hoch. Dat Dorf kennt dich getz. In einem Jahr wird wieder gewählt – und Renate baut bis dahin garantiert nix.'),
     B('Ich hab meine erste Wahl auch verloren. Gegen ’n Mann mit ’nem größeren Hut. Stell dich wieder auf.')]},
    ludger:{id:'w_niederlage_ludger',lines:[
     M('Die meisten Stimmen hat … Jürgen Averbeck. Es tut mir leid. Ich habe wirklich zweimal gezählt.','traurig'),
     L('Hövelkamp, ihr habt Großes gewählt! Morgen früh um sieben rollt der Bagger!','lacht'),
     H('Kopf hoch. Nächstes Jahr wird wieder gewählt. Bis dahin haben alle genug vom Baulärm, wirst sehen.'),
     B('Ich hab meine erste Wahl auch verloren. Gegen ’n Mann mit ’nem größeren Hut. Stell dich wieder auf.')]}},
   gehalten:{id:'w_gehalten',lines:[
    B('Ein Jahr rum, einmal durch alle Jahreszeiten. Und beide Versprechen gehalten! Dat hab ich selten geschafft.','stolz'),
    A('Dat spricht sich rum, Schätzken. Auf dich is Verlass, sagen se im Laden.','froh'),
    H('Wer Wort hält, hat bei der nächsten Wahl gute Karten. Die Leute vergessen dat nicht.')]},
   teils:{id:'w_teils',lines:[
    B('Dat Amtsjahr is um. Ein Versprechen gehalten, eins offen. Halb voll oder halb leer – dat Dorf is sich nicht einig.','nachdenklich'),
    G('Ich hab mitgeschrieben. Eins von zwei. Dat sind fünfzig Prozent. In der Schule wär dat ’ne Vier.'),
    H('Dat kost dich Stimmen, da mach dir nix vor. Aber mit dir reden tun se noch.')]},
   gebrochen:{id:'w_gebrochen',lines:[
    B('Ein ganzes Jahr hattest du Zeit. Und von deinen Versprechen steht keins. Dat tut mir in der Seele weh.','traurig'),
    A('Ich hab dich gewählt, Schätzken. Ich hab mich drauf verlassen.','traurig'),
    H('Die Leute sind enttäuscht, alle miteinander. Bei der Neuwahl kriegst du dat zu spüren.','ernst'),
    H('Aber Vertrauen wächst nach, wenn man wat dafür tut. Anders als dein Weizen. Fang wieder klein an.')]},
   neuwahl:{id:'w_neuwahl',lines:[
    B('Dat Amtsjahr is vorbei, et wird neu gewählt. Wer weitermachen will, muss wieder auf die Liste. Auch du.'),
    B('Im Rathaus liegen sechs neue Vorhaben. Und dat Dorf weiß noch genau, wat aus den letzten geworden is.'),
    L('Ich tret wieder an! Neues Plakat. Noch größer.','lacht'),
    G('Ich auch. Altes Plakat. Dat war ja noch gut.')]},
   fremd_ende:{id:'w_fremd_ende',lines:[
    H('Ein Jahr rum, et wird wieder gewählt. Na? Juckt et dich nicht in den Fingern?'),
    B('Die Liste liegt im Rathaus. Dat Dorf hat getz den Vergleich – dat muss kein Nachteil für dich sein.')]}}};

 /* ===== EINFÜHRUNG auf dem verlassenen Hof (seit 23.12.2026, zweite Fassung mit Scheune, Nacht und Ausbau) =====
    Geschichte „Nur übers Wochenende“ (24.12.2026): Der Hof stand elf Jahre leer, Opa und Oma sind an der Nordsee geblieben. Der erste Tag und der Morgen danach, einer nach dem anderen. Gehört zur Geschichte und lässt sich nicht überspringen. Solange sie läuft, geht nur das, was gerade dran ist,
    und die Uhr folgt der Geschichte: uhr = Uhrzeit, auf die sie bei diesem Schritt vorrückt.
    gib = Material, das Heinz mitbringt; mind = wird nur aufgefüllt, wenn etwas fehlt; reward = Geschenk; ziel = wann der Schritt geschafft ist; darf = erlaubte Handgriffe (Art:Aktion);
    film = kleine Filmszene davor (Buch in intro.js); pfeil = worauf der Pfeil zeigt; hilfe = Hinweis, wenn man etwas anderes antippt.
    kosten = Preis und Erfahrung während der Einführung. Den Lohn der Zimmerleute zahlt hier Heinz, deshalb keine Taler. */
 const Z=(text,mood)=>({who:'zimmerer',text,mood}),BE=(text,mood)=>({who:'geselle',text,mood});
 const anfang={start:{taler:0,energie:25,inv:{}},
  kosten:{haus:{taler:0,items:{holz:6},xp:1,time:18},beet:{taler:0,items:{holz:2},xp:0,time:8},lager:{taler:0,items:{holz:4},xp:1,time:20},brett:{taler:0,items:{holz:2},xp:0,time:12},brunnen:{taler:12,items:{stein:5,holz:4},xp:2,time:24}},
  auftrag:{from:'aenne',items:{weizen:3},taler:16},   // fester Lohn, damit Heinz ihn beim Namen nennen kann
  schritte:[
  // Bastian am 26.12.2026: erst umsehen, nicht jäten · dann kommt Heinz von selbst rüber, fragt, erkennt dich wieder und hilft beim Kotten · am Abend geht er heim
  {id:'ankunft',uhr:8,lines:[
    E('Das Tor ist kaputt. Dahinter steht das Gras bis zu den Knien. Elf Jahre war hier keiner mehr.'),
    D('Als Kind kam mir hier alles riesig vor. Und ordentlich.','traurig'),
    D('Na gut. Ich seh mich erst mal um.')]},
  {id:'umsehen',uhr:8.25,ziel:{guck:3},guck:{
    haus:[D('Opas Kotten. Hier hat Oma jeden Sonntag Pfannkuchen gemacht.'),
      Object.assign(E('Der Schlüssel passt sofort. Die Tür fällt trotzdem um.'),{tu:'tuer'}),   // dazu spielt TUN.haustuer: erster Satz beim Aufschließen, zweiter, wenn sie liegt
      D('Oh. … Das reparier ich. Glaub ich.','ernst')],
    beet:[D('Das alte Beet. Das sah auch schon mal besser aus.','ernst'),
       D('Hier hab ich immer Omas Erdbeeren stibitzt. Und die Schnecken waren schuld.','lacht')],
    lager:[D('Die Scheune! Da hab ich mich immer versteckt.','froh'),
      D('Opa hat jedes Mal so getan, als ob er mich nicht findet.')],
    brunnen:[D('Der Brunnen. Opa hat immer gesagt, da unten wohnt ein Frosch. Günter heißt der, und er passt aufs Wasser auf.'),
      E('Aus der Tiefe kommt ein leises Quak.')]},
   darf:[],pfeil:'guck',aufgabe:'Sieh dich um: Tipp drei Dinge auf dem Hof an',hilfe:'Sieh dich erst mal um. Der Pfeil zeigt dir etwas von früher.'},
  // Neu am 26.12.2026 (Bastian: „eher über vererbt“, „Komische Geschichte mit dem Tracker und dem eis“, „hier hilft man sich immer gegenseitig im Dorf“). Alles ein Gespräch, damit die Kamera ruhig bleibt
  {id:'heinz',uhr:9,film:'heinz',lines:[
    H('Moin! Ich geh grad über meinen Hof, da kracht et hier drüben. Dabei war hier elf Jahre keiner mehr!'),
    D('Das waren Bretter vom Scheunendach. Die sind genau neben mir runtergefallen.'),
    H('Da haste aber Glück gehabt! Hast du dich verlaufen? Kann ich dir helfen?'),
    D('Nein, ich bin schon richtig. Das war der Hof von meinem Opa. Er hat ihn mir vererbt.'),
    H('Vererbt? Is er etwa …?','ernst'),
    // Bastian am 27.12.2026: warum die Figur hier ist, ob Heinz und Opa noch Kontakt haben, und erst sagt die Figur, was sie vorhat, dann bietet Heinz Hilfe an
    D('Nein, nein! Opa geht es gut, er wohnt mit Oma an der Nordsee. Ich wollte mir nur mal ansehen, wie es dem Hof geht.','froh'),
    H('Gott sei Dank! Ich bin der Heinz von nebenan. Dein Opa und ich, wir waren vierzig Jahre die besten Freunde.','froh'),
    // Bastian am 27.12.2026: „Mit wievielen Jahren und warum ist man selber überhaupt dahin weggezogen und erinnern wir uns noch an Heinz und ein paar Leute aus den Dorf?“
    D('Moment … Heinz? Der Heinz mit der Schubkarre? Da bin ich mal drin eingeschlafen!','froh'),
    H('Dat warst du? Dat halbe Dorf hat dich gesucht! Ich hab dich samt Karre nach Hause geschoben, und du hast weitergeschnarcht.','lacht'),
    D('Bis ich sieben war, hab ich hier gewohnt. Dann hat Mama Arbeit in der Stadt gefunden, und wir sind weggezogen.','ernst'),
    H('Dat weiß ich noch. Du hast am Tor gestanden und wolltest nich ins Auto. Mensch, wat bist du groß geworden!'),
    D('An ein paar Leute erinnere ich mich noch. An dich. Und an die Bäckerin, bei der gab es immer Streuselkuchen.','froh'),
    H('Die Martina! Die is noch da. Die wird Augen machen.','lacht'),
    D('Und Opa? Ihr wart Freunde? Habt ihr euch gestritten?'),
    H('Nie! Aber dann war er weg. Erst haben wir jeden Sonntag telefoniert, dann nur noch zu Weihnachten, und irgendwann gar nich mehr. Wie dat so geht.','ernst'),
    D('Ich hab seine Nummer. Ruf ihn doch an, da freut er sich bestimmt!','froh'),
    H('Dat mach ich. Heute Abend noch!','froh'),
    D('Früher war hier alles heil. Und jetzt fällt mir fast die Scheune auf den Kopf.','traurig'),
    D('Eigentlich wollte ich nur übers Wochenende gucken. Aber so kann ich Opas Hof nicht zurücklassen. Wenigstens der Kotten soll wieder dicht sein.','ernst'),
    H('Dat is ’n Wort! Dann pack ich mit an. Hier im Dorf hilft man sich gegenseitig.','froh'),
    D('Wirklich? Danke, Heinz! Ich hab nämlich noch nie ein Dach repariert.','froh'),
    H('Da nich für. Dat zeig ich dir, und Material kann ich dir geben. Tipp den Kotten an und dann auf „Reparieren“.')],aufgabe:null},
  {id:'dach',uhr:9.25,
   gib:{holz:6},ziel:{bau:'haus'},darf:['haus:reparieren'],pfeil:'haus',aufgabe:'Repariere mit Heinz den Kotten',hilfe:'Erst der Kotten, dann der Rest!'},
  // Hier bauen die beiden zusammen (Film „bau“ in intro.js). Danach steht der Kotten
  {id:'fertig',uhr:9.75,film:'bau',ziel:{repaired:'haus'},darf:[],pfeil:'haus',aufgabe:'Warte, bis der Kotten wieder heil ist',hilfe:'Heinz ist gleich fertig.'},
  {id:'beet',uhr:10.25,lines:[
    D('Wie früher! Dann bin ich ja schon fertig. Und der Bus kommt erst morgen Abend.','froh'),
    H('Dann guck dir bis dahin ma dat alte Beet an. Da hat dein Opa jedes Jahr als Erster gesät.'),
    H('Der Rahmen is hin. Aber dat kriegen wir zwei auch noch hin. Holz kann ich dir geben.','froh')],
   gib:{holz:2},ziel:{repaired:'beet'},darf:['beet:reparieren'],pfeil:'beet',aufgabe:'Repariere das alte Beet',hilfe:'Erst das alte Beet vor dem Kotten!'},
  {id:'saat',uhr:10.75,lines:[
    H('Dein erstes Feld! Tipp et an und säe Weizen. Die Saat kriegst du von mir umsonst.','froh'),
    D('Ich bin aber nur übers Wochenende da.'),
    H('Dat weiß der Weizen ja nich.','lacht')],
   ziel:{feld:1},darf:['feld:saeen:weizen'],pfeil:'feld',aufgabe:'Säe Weizen aufs Feld',hilfe:'Erst muss Weizen aufs Feld!'},
  {id:'kraut',uhr:11.1,lines:[
    H('Der wächst getz von allein. Und bis dahin … guck dich ma um. Hier sieht et ja schlimm aus!','ernst'),
    D('Überall Unkraut. Bei Opa war das alles Wiese.'),
    H('Dann fang doch schon ma an und reiß wat raus. Drei Büschel, dann sehen wir weiter.','froh')],
   ziel:{kraut:3},darf:['kraut'],pfeil:'kraut',aufgabe:'Tipp Unkraut an und zieh drei Büschel raus',hilfe:'Tipp ein Büschel Unkraut an und dann auf das runde Zeichen darüber.'},
  {id:'wald',uhr:11.5,lines:[
    H('Kiek, da is ja doch ’ne Wiese drunter! Sieht schon besser aus.','froh'),
    D('Das macht ja richtig Spaß. Ein bisschen jedenfalls.','lacht'),
    H('Und getz die Scheune. Da regnet et rein, und dein Weizen muss bald irgendwo hin.','ernst'),
    H('Meine Balken sind alle. Aber im Geisterholz liegt genug: Folg dem Wegweiser und hack zwei Stapel. Hier, meine Axt leih ich dir.'),
    H('Und leg dat Holz auf meine Karre. In der Scheune wird et ja nass, solang dat Dach hin is.'),
    H('Dat kostet Kraft. Wie viel du noch hast, siehst du oben links am Blitz.')],
   ziel:{ort:'wald'},darf:['weg:hof-wald:reisen'],pfeil:'weg:hof-wald',aufgabe:'Folg dem Wegweiser ins Geisterholz',hilfe:'Oben am Wegweiser geht es ins Geisterholz.'},
  // Erst einmal alles zeigen (Film „wald“), dann hacken
  {id:'holz',uhr:11.8,film:'wald',ziel:{hab:{holz:6}},darf:['weg:hof-wald:reisen','holz:ernten'],pfeil:'holz',aufgabe:'Hack zwei Stapel Holz im Geisterholz',hilfe:'Erst brauchen wir zwei Stapel Holz aus dem Geisterholz.'},
  {id:'heim',uhr:12.75,ziel:{ort:'hof'},darf:['weg:wald-hof:reisen'],pfeil:'weg:wald-hof',aufgabe:'Bring das Holz zurück zum Hof',hilfe:'Das reicht! Der Wegweiser bringt dich zurück zum Hof.'},
  {id:'scheune',uhr:13,hin:'lager',lines:[
    H('Guter Stapel! Die Axt lass ich dir da, die brauchst du noch. Und ich hab dir auch noch ’n Arm voll dazugelegt.','froh'),
    H('Kotten und Beet, dat ging zu zweit. Aber die Scheune is ’ne Nummer zu groß für uns, da müssen richtige Zimmerleute ran.'),
    H('Darum hab ich dir wen mitgebracht: Dat sind Kalle und Benno. Die haben im Dorf schon jedes zweite Dach geflickt.','froh'),
    Z('Moin! Ich bin der Kalle, und dat is mein Geselle, der Benno. Sach ma wat, Benno!','froh'),
    BE('Moin.'),
    Z('Für Benno war dat ’ne lange Rede. Aber der trägt für zwei.','lacht'),
    Z('Du gibst uns dat Holz und ’n ehrlichen Lohn, und wir bauen dir alles, wat kaputt is oder größer werden soll.'),
    D('Lohn? Ich hab kaum einen Taler in der Tasche.','ernst'),
    H('Dat hier zahl ich. Tipp die Scheune an und lass se reparieren.')],
   gib:{holz:4},ziel:{repaired:'lager'},darf:['lager:reparieren'],pfeil:'lager',aufgabe:'Repariere die Scheune',hilfe:'Erst die Scheune, sonst wird die Ernte nass!'},
  {id:'ernte',uhr:14.5,hin:'lager',leer:1,lines:[
    D('Wahnsinn, wie schnell die waren! … Oh. Wo sind die beiden denn auf einmal hin?'),
    H('Kalle und Benno? Schon wieder unterwegs, die nächste Baustelle wartet. Wenn du wat zu bauen hast, sind se sofort wieder da.','lacht'),
    H('Und kiek ma: trocken bis in die letzte Ecke! Hier hat im Herbst dat halbe Dorf seinen Weizen untergestellt. Getz is Platz für deinen.','froh'),
    H('Dein Weizen is auch schon goldgelb. Tipp dat Feld an und ernte.')],
   ziel:{ernte:1},darf:['feld:ernten'],pfeil:'feld',aufgabe:'Ernte den reifen Weizen',hilfe:'Erst den reifen Weizen ernten!'},
  {id:'brett',uhr:15.5,lines:[
    D('So viel, aus einer Handvoll Körner! Und das hab ich gemacht?','froh'),
    H('Hast du. Taler gibt’s dafür am Auftragsbrett. Da hängen die Leute dran, wat se brauchen. Früher jedenfalls.','froh'),
    H('Dat is auch umgekippt. Zwei Bretter kann ich dir noch geben, den Rest machen Kalle und Benno.')],
   gib:{holz:2},ziel:{repaired:'brett'},darf:['brett:reparieren'],pfeil:'brett',aufgabe:'Repariere das Auftragsbrett',hilfe:'Erst das Auftragsbrett neben dem Beet!'},
  {id:'auftrag',uhr:16.5,lines:[
    H('Steht wie ’ne Eins. Und kiek, da hängt schon ’n Zettel dran! Von der Martina, der Bäckerin. Drei Weizen will se.','froh'),
    D('Woher weiß die denn, dass ich hier bin?'),
    H('Dat is ’n Dorf. Die wusste dat vor dir. Tipp aufs Brett und liefer ihr den Weizen. Sechzehn Taler zahlt se.','lacht')],
   ziel:{auftrag:1},darf:['brett:oeffnen','brett:liefern'],pfeil:'brett',aufgabe:'Liefere Martina den Weizen',hilfe:'Erst Martinas Auftrag am Brett!'},
  {id:'saat2',uhr:17.5,lines:[
    H('Sechzehn Taler! Dein erster Lohn auf Opas Hof. Den vergisst man nie.','froh'),
    D('Den geb ich nicht aus. Den rahm ich mir ein!','lacht'),
    H('Säe erst ma noch wat nach. Der Weizen wächst auch, wenn du schläfst.','lacht'),
    D('Und wer erntet den dann?'),
    H('Guck mich nich so an.','lacht')],
   ziel:{feld:1},darf:['feld:saeen:weizen'],pfeil:'feld',aufgabe:'Säe noch einmal Weizen',hilfe:'Erst noch einmal Weizen säen!'},
  // Bastian am 27.12.2026: „Der Übergang von säen auf den Abend ist etwas abrupt … der Topf steht da und wurde quasi ignoriert“. Film „abend“: Die Sonne geht unter, Heinz bringt den Topf, alle essen zusammen, dann gehen die drei heim
  {id:'abend',uhr:19.75,film:'abend',aufgabe:null},
  {id:'schlafen',uhr:21.5,allein:1,lines:[
    D('Ich bin todmüde. Mal sehen, ob Opas Bett noch quietscht.','froh')],
   ziel:{schlafen:1},darf:['haus:schlafen'],pfeil:'haus',aufgabe:'Geh in deinem Kotten schlafen',hilfe:'Für heute ist Schluss. Dein Bett steht im Kotten.'},
  {id:'morgen',uhr:6.25,allein:1,lines:[
    E('Sechs Uhr. Irgendwo kräht ein Hahn, der Tau glitzert auf der Wiese.'),
    D('Es quietscht noch. Und so gut hab ich seit Jahren nicht geschlafen.','froh'),
    D('Der Weizen ist über Nacht reif geworden! Der Bus kommt erst heute Abend um sechs. Dann ernte ich den noch schnell.')],
   ziel:{ernte:2},darf:['feld:ernten'],pfeil:'feld',aufgabe:'Ernte den Weizen von gestern',hilfe:'Erst den reifen Weizen ernten!'},
  /* Bastian am 27.12.2026: „Finde es sollte aber auch der erste Schritt sein zum Bespiel seinen Brunnen erst wieder aufzubauen bevor man etwas upgraded“ und „Kleine Steine sollte man vielleicht aufsammeln können“.
     Darum statt des Ausbaus: kleine Steine aufheben, Brunnen bauen, vom ersten Lohn bezahlt. Den Ausbau erklärt Kalle erst ganz am Schluss. fest = das Gespräch kommt auch, wenn die Steine schon da sind */
  {id:'steine',uhr:7,fest:1,lines:[
    H('Moin! Ich soll dich schön grüßen, von deinem Opa. Bis Mitternacht haben wir telefoniert!','froh'),
    D('Und? Was hat er gesagt?','froh'),
    // Bastian am 27.12.2026: „Das einzige was Opa gesagt hat war dass er nach dem Brunnen gefragt hat???“
    H('Erst ma gar nix. Dann hat er sich dreimal geschnäuzt, und ich mich auch.','lacht'),
    H('Dann musst ich alles erzählen: wie du aufm Hof standst, wie du genagelt hast, dat dein Weizen steht. „Dat Kind kann wat“, hat er gesacht. Dreimal.','froh'),
    H('Und nächsten Sonntag rufen wir wieder an. So wie früher.','froh'),
    D('Das ist ja schön. Hat er sonst noch was gefragt?','froh'),
    H('Ob der Brunnen noch steht. Da hat er jeden Morgen den ersten Eimer hochgeholt, vor dem Kaffee. Und wat der Günter macht.'),
    D('Günter? Ach, der Frosch! Opa hat immer erzählt, unten im Brunnen wohnt ein Frosch, der Günter heißt. Aber der Brunnen ist eingestürzt …','ernst'),
    H('Dann bauen wir ihn wieder auf, bevor dein Bus kommt! Dafür brauchen wir Steine. Die dicken Brocken bleiben liegen, dafür brauchst du später ’ne Spitzhacke.'),
    H('Aber die kleinen, die hier überall rumliegen, hebst du einfach mit der Hand auf. Fünf Stück reichen. Ich mach solang den Brunnenrand frei.','froh')],
   ziel:{hab:{stein:5}},darf:['kiesel'],pfeil:'kiesel',aufgabe:'Heb fünf kleine Steine auf',hilfe:'Tipp einen kleinen Stein an und dann auf die Hand darüber.'},
  // spaet = Kalle und Benno kommen erst dazu, wenn Heinz sie gerufen hat
  {id:'brunnen',uhr:8,hin:'brunnen',spaet:1,lines:[
    H('Fünf Steine, dat reicht! Mauern überlassen wir aber den beiden, die ich gestern mitgebracht hab. Moment …'),
    H('KALLE! BENNO! Kommt ihr ma rüber?','froh'),
    Z('Sind ja schon da! Fünf Steine, vier Holz, und zwölf Taler für uns. Dann steht der Brunnen wieder.','froh'),
    D('Zwölf Taler … Eigentlich wollt ich meinen ersten Lohn ja einrahmen. Aber für Opas Brunnen geb ich ihn gern her!','froh'),
    Z('Der Benno nickt. Dat heißt: Schönes Gefühl, wa?','lacht')],
   mind:{taler:12,holz:4},ziel:{repaired:'brunnen'},darf:['brunnen:reparieren'],pfeil:'brunnen',aufgabe:'Lass den Brunnen reparieren',hilfe:'Erst der Brunnen neben dem Kotten!'},
  {id:'ende',uhr:8.75,hin:'brunnen',eimer:1,lines:[
    E('Die Kurbel quietscht, der Eimer sinkt. Unten platscht es. Und dann, ganz leise: Quak.'),
    D('Hast du das gehört? Der Frosch! Opa hat gar nicht geflunkert, den Günter gibt es wirklich!','lacht'),
    H('Dat muss ich deinem Opa am Sonntag erzählen.','lacht'),
    Z('So läuft dat ab getz immer: Material von dir, Lohn für uns. Und wat schon steht, machen wir dir auch größer. Dat heißt dann „Ausbauen“.'),
    Z('Dafür brauchen wir Taler und Holz, für wat Größeres auch ma Steine. So, wir müssen weiter. Benno guckt schon.')],
   aufgabe:null},
  // Bastian am 27.12.2026: „Nach der Szene sollte Heinz das mit der glocke machen“. Erst reden die beiden am Brunnen, dann zeigt Heinz am Tor die Glocke (Film „glocke“ in intro.js)
  {id:'bleiben',uhr:9,hin:'brunnen',leer:5,lines:[
    H('Und? Wann fährst du wieder?'),
    D('Heute Abend um sechs kommt der Bus. … Eigentlich schade. Ich fang ja gerade erst an.','ernst'),
    H('„Eigentlich“! Dat hat mein Urgroßvater auch gesacht. Vor hundert Jahren.','lacht'),
    H('Kiek dich ma um: So schlimm wie gestern sieht et hier schon gar nich mehr aus. Dat warst du!','froh'),
    H('Und du kannst doch öfter ma kommen. Am nächsten Wochenende, oder wann du willst. Ich guck solang nach dem Rechten.'),
    D('Öfter mal kommen … Ja. Das wär schön.','froh'),
    H('Dann komm ma mit ans Tor. Ich hab da noch wat für dich.')],aufgabe:null},
  {id:'glocke',uhr:9.5,film:'glocke',lines:[
    H('Dann kannste bis sechs ja noch ’n bisschen Unkraut ziehen und den Hof schöner machen. Oder säen, Holz holen, Zettel am Brett. Wie du Lust hast, getz redet dir keiner mehr rein.','froh'),
    H('Und hier, fünfzehn Taler für die Fahrkarte. Falls du se brauchst.','lacht')],
   reward:{taler:15},aufgabe:null}]};
 // Diese Szenen hat die Einführung schon erzählt; danach geht es mit den Aufträgen weiter
 const anfangWeg=['k1_ankunft','e_saeen','e_wachsen','e_ernten','e_reparieren','k1_kotten','e_wald','e_brett','k1_scheune','e_schlafen','e_morgen','e_ausbau','n2_eimer','n2_platsch'],anfangDanach='k1_scheune';

 who.zimmerer='Kalle';
 return{who,chapters,scenes,projects,invests,pledges,rivals,election,npcs,npcPatch,anfang,anfangWeg,anfangDanach}})();
