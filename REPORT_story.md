# REPORT – Geschichte (`story`, Rolle Autor)

Datei: `src/story.js` – ein globales `STORY` (IIFE, reine Daten, keine weiteren Top-Level-Namen, keine Aufrufe anderer Module).
Stand (nach Nachtrag 12.7/12.8 und Korrektur 12.9): 45 einmalige Szenen + 7 Abschluss-Szenen der Vorhaben + 10 wiederkehrende Wahl-Szenen = 62 eindeutige ids, 217 Sprechblasen, längste 127 Zeichen.

## Aufbau
| Feld | Inhalt |
|---|---|
| `STORY.who` | Anzeigenamen der Sprecher (`erzaehler` = leer → Dialogfeld ohne Porträt/Name). **Neu: `gisela`, `ludger`** als zusätzliche `who`-Werte |
| `STORY.chapters` | 8 Kapitel `{id, title, intro}` |
| `STORY.scenes` | Szenen `{id, chapter, when, once:true, lines:[{who,text,mood?}], task?, reward?, side?, event?}` |
| `STORY.projects` | `baeckerei`, `kneipe`: `name, npc, spot, scene` (id der Eröffnungs-Szene), `desc, closed, bau, done, open, effect, suggest` |
| `STORY.invests` | 7 Investitionen: `name, desc, effect, bau, done, scene:{id,chapter,lines,task?}, suggest`; **neu:** `promise` (Wahlversprechen in Ich-Form), `likes:{heinz,aenne,jupp,marlies,alfons}` (Beliebtheit 0–3), `hard` (Schwierigkeit 1–3) |
| `STORY.pledges` | **neu:** 5 weitere Wahlversprechen ohne Bauwerk (Dorfziele): `auftraege, nachbarn, kasse, schulbrot, hofladen` – `name, promise, desc, likes, hard, done, suggest.goal` |
| `STORY.rivals` | **neu:** `gisela` (Gisela Vornholt), `ludger` (Ludger Averbeck): `full, role, age, character, look` (Text + Farben fürs Figurenbuch), `slogan, poster, program[2], lean` (Zuneigung je Nachbar 0–3), `effect` (Dorf-Effekt bei ihrem Sieg, Vorschlag), `home, greet, lines:{vorstellung, wahlkampf, vorn, hinten, sieg, niederlage, amt}` |
| `STORY.election` | **neu:** `days:2, term:120` (ein Spieljahr, 12.9), `votes:40`, `season` (Zwischenstand von Alfons je Jahreszeit: `[alles fertig, noch offen]`), `ui` (Statustexte je Phase, Platzhalter `{tage}` = z. B. „2 Tage“, `{zeit}` = z. B. „3 Monate“ oder „4 Tage“, `{n}`, `{name}`, `{du}/{g}/{l}`), `scenes` (wiederkehrende Szenen, siehe unten) |
| `STORY.npcs.alfons` | Alfons Tenbrink im Aufbau von `DATA.npcs` (+ `orderWants` für `DATA.orderWants`) |
| `STORY.npcPatch` | je Nachbar `{cond, before:{…}, after:{…}}` – ersetzt Felder aus `DATA.npcs` |

### Regeln, die ich beim Schreiben angenommen habe
- **`when`**: alle Schlüssel sind Zustände und müssen gleichzeitig gelten (UND). `level:n` = Level ≥ n, `hour:n` = Spieluhr ≥ n Uhr, `first:x` = ist schon einmal passiert, `after:id` = Szene `id` wurde gesehen. Nur die erlaubten Schlüssel aus 12.2.
- **`task.goal`**: dieselben Schlüssel, zusätzlich `invest:id` (diese Investition fertig) und `invests:n` (n Investitionen fertig).
- **`side:true`**: Erklär-Szene am Rand (Schlafen, Ausbau, Bäume, Kühe, Schweine, Trüffel). Hat nie eine Aufgabe und soll die laufende Aufgabe nicht ersetzen.
- **`unlocked`** nutze ich mit sechs Schlüsseln: `ausbau` (erstes Mal ist ein Ausbau möglich), `wahl` (Alfons ist zurückgetreten, Wahl-Phase war je ≠ `keine`; nur für `npcPatch.alfons`), `kandidatur` (`electionRun()` zum ersten Mal), `wahlkampf` (Programm gewählt, Phase `wahlkampf`), `wahlabend` (`electionVote()`, Auszählung beginnt), `schuetzenfest` (Level 15 und `schuetzenplatz` fertig).
- **`event`**: `k6_wahlabend` hat `event:'wahl'` (danach folgt die Auszählung mit Balken; die Szene endet vor dem Ergebnis), `k8_fest` hat `event:'schuetzenfest'`.
- **Erste Wahl:** Sieg → `k6_sieg` (Auslöser `mayor:true`), danach `e_rathaus`. Niederlage → `election.scenes.niederlage.<gegner>`; `k6_sieg` kommt dann beim ersten späteren Sieg. `k8_fest` verlangt zusätzlich `mayor:true`.
- **`reward`**: `{taler?, xp?, energie?, items?}` wie `DATA.levelReward`.
- **`mood`** (optional, sparsam): `froh, lacht, ernst, traurig, nachdenklich, stolz, verlegen` – darf ignoriert werden.
- **`npcPatch`**: `cond` sagt, ab wann `after` gilt (`{project:'baeckerei'}`, `{project:'kneipe'}`, `{mayor:true}` bei Heinz und Marlies – verliert man das Amt, gilt wieder `before` –, `{unlocked:'wahl'}` bei Alfons). Fehlt ein Feld in `after`, gilt das aus `before`; fehlt es in beiden, das aus `DATA.npcs` bzw. `STORY.npcs`.
- **Tagespläne**: `[Stunde, Ort, Tätigkeit, Text]` wie bisher, nur mit den Tätigkeiten `weg, arbeiten, stehen, lesen, sitzen`. `tuer_<id>` + `weg` = im eigenen Haus; `d_rathaus` + `weg` = im Gebäude. `home` ist jetzt `tuer_<id>`. Hof-Spots `kunde` nur in Jupps `after`-Plan (mit neutralem Text), weil der Hofstand erst ab Level 7 steht.
- `suggest` in Projekten/Investitionen ist nur ein Vorschlag für Level, Kosten und Bauzeit – GAME entscheidet.

## Geschichte in einem Absatz
Alfons übergibt den Kotten für einen Taler (im Spiel gibt es Taler, daher kein Euro). Heinz bringt dir Säen, Ernten, Reparieren und den Wald bei. Im Dorf lernst du Änne (Bäckerei seit sechs Jahren zu) und Jupp (die „Linde“ seit neun Jahren dunkel, seit dem letzten Schützenfest) kennen; Marlies’ Dorfschule hat nur noch zwölf Kinder. Dein erstes Brot bringt das Dorfprojekt Bäckerei ins Rollen, der Hofstand bringt Reisende, danach geht in der „Linde“ das Licht an. Alfons tritt zurück und ruft Wahlen aus. Du lässt dich im Rathaus aufstellen, wählst 2 von 6 Vorhaben als Wahlversprechen und trittst gegen Gisela Vornholt (Landfrau, Sparfüchsin) und Ludger Averbeck (Bauunternehmer, große Sprüche) an. Nach zwei Tagen Wahlkampf wird in der „Linde“ ausgezählt. Im Amt hast du ein ganzes Spieljahr (alle vier Jahreszeiten) für deine Versprechen; danach Bilanz und Neuwahl. Als Bürgermeister richtest du den Schützenplatz her, und Hövelkamp feiert wieder Schützenfest.

## Alle Szenen
| Kap. | id | Auslöser | Sprecher | Aufgabe danach |
|---|---|---|---|---|
| 1 | `k1_ankunft` | `{start:true}` | erzaehler, alfons, du | – |
| 1 | `e_saeen` | `{after:k1_ankunft}` | heinz | Säe Weizen auf einem deiner Felder `{first:saat}` |
| 1 | `e_wachsen` | `{first:saat}` | heinz | Ernte den reifen Weizen `{first:ernte}` |
| 1 | `e_ernten` | `{first:ernte}` | heinz | – |
| 1 | `e_reparieren` | `{after:e_ernten}` | heinz | Repariere den Kotten `{repaired:haus}` |
| 1 | `k1_kotten` | `{repaired:haus}` | erzaehler, heinz, du | – |
| 1 | `e_wald` | `{after:k1_kotten}` | heinz | Sammle Holz im Wald und repariere die Scheune `{repaired:lager}` |
| 1 | `k1_scheune` | `{repaired:lager,after:k1_kotten}` | heinz, alfons | Säe und ernte weiter, bis du Level 2 erreichst `{level:2}` |
| 1 | `e_schlafen` | `{repaired:haus,hour:21}` | heinz | – (Rand-Szene) |
| 1 | `e_morgen` | `{first:schlafen}` | erzaehler, heinz | – (Rand-Szene) |
| 2 | `e_brett` | `{level:2}` | heinz | Erfülle einen Auftrag am Auftragsbrett `{first:auftrag}` |
| 2 | `k2_auftrag` | `{first:auftrag}` | marlies, du | – |
| 2 | `e_shop` | `{after:k2_auftrag}` | heinz | Kaufe im Shop einen Hühnerhof und stell ihn auf `{bought:huehner}` |
| 2 | `e_huehner` | `{bought:huehner}` | heinz | – |
| 2 | `e_dorf` | `{after:e_huehner}` | heinz | Besuche das Dorf Hövelkamp `{first:dorf}` |
| 2 | `k2_dorf` | `{first:dorf}` | erzaehler, aenne, jupp, alfons | Kümmere dich um Hof und Aufträge, bis du Level 3 erreichst `{level:3}` |
| 2 | `e_ausbau` | `{unlocked:ausbau}` | heinz | – (Rand-Szene) |
| 2 | `k2_bruecke` | `{level:3,after:k2_dorf}` | heinz | Repariere die Brücke über den Bach `{repaired:bruecke}` |
| 2 | `e_bruecke` | `{repaired:bruecke}` | marlies, heinz | Repariere den Angelsteg am Bach `{repaired:angel}` |
| 2 | `e_angeln` | `{repaired:angel}` | jupp | Angle am Steg `{first:angeln}` |
| 2 | `e_angelpause` | `{first:angeln}` | jupp | Erreiche Level 4 `{level:4}` |
| 2 | `e_baeume` | `{bought:apfel}` | marlies, heinz | – (Rand-Szene) |
| 3 | `k3_start` | `{level:4}` | aenne, heinz | Kaufe im Shop ein Backhaus `{bought:ofen}` |
| 3 | `e_backhaus` | `{bought:ofen}` | aenne | Backe dein erstes Brot `{first:backen}` |
| 3 | `e_kuehe` | `{bought:kuehe}` | heinz | – (Rand-Szene) |
| 3 | `k3_brot` | `{first:backen}` | aenne, heinz | Erreiche Level 5 `{level:5}` |
| 3 | `e_projekte` | `{level:5,after:k3_brot}` | alfons, aenne | Dorfprojekt: Bring Ännes Bäckerei wieder zum Laufen `{project:baeckerei}` |
| 3 | `k3_baeckerei` | `{project:baeckerei}` | erzaehler, aenne, heinz, alfons | Erreiche Level 7 `{level:7}` |
| 4 | `k4_start` | `{level:7}` | heinz | Repariere den Hofstand an der Landstraße `{repaired:stand}` |
| 4 | `e_hofstand` | `{repaired:stand}` | heinz | Verkaufe etwas an deinem Hofstand `{first:verkauf}` |
| 4 | `k4_verkauf` | `{first:verkauf}` | erzaehler, marlies, jupp | Erreiche Level 8 `{level:8}` |
| 5 | `k5_start` | `{level:8,project:baeckerei}` | jupp, alfons | Dorfprojekt: Mach im Gasthaus „Zur Linde“ das Licht wieder an `{project:kneipe}` |
| 5 | `e_schweine` | `{bought:schweine}` | heinz | – (Rand-Szene) |
| 5 | `e_trueffel` | `{bought:trueffel}` | jupp | – (Rand-Szene) |
| 5 | `k5_linde` | `{project:kneipe}` | erzaehler, jupp, heinz, aenne, alfons | Erreiche Level 10 `{level:10}` |
| 6 | `k6_ruecktritt` | `{level:10,project:kneipe}` | alfons, du | Lass dich im Rathaus als Kandidat aufstellen `{unlocked:kandidatur}` |
| 6 | `e_wahlprogramm` | `{unlocked:kandidatur}` | alfons | Wähle 2 von 6 Vorhaben als deine Wahlversprechen `{unlocked:wahlkampf}` |
| 6 | `k6_gegner` | `{unlocked:wahlkampf}` | erzaehler, gisela, ludger, du | – |
| 6 | `e_wahlkampf` | `{after:k6_gegner}` | heinz | Mach zwei Tage Wahlkampf: reden, schenken, Aufträge erfüllen `{unlocked:wahlabend}` |
| 6 | `k6_wahlabend` | `{unlocked:wahlabend}` | erzaehler, jupp, marlies, gisela, ludger, alfons | – |
| 6 | `k6_sieg` | `{mayor:true}` | marlies, alfons, gisela, ludger, heinz | – |
| 7 | `e_rathaus` | `{after:k6_sieg}` | alfons | Starte im Rathaus dein erstes Wahlversprechen und bring es zu Ende `{invests:1}` |
| 7 | `k7_plan` | `{mayor:true,level:12}` | marlies, heinz, jupp, du | Richte als Bürgermeister den Schützenplatz her `{invest:schuetzenplatz}` |
| 8 | `k8_fest` | `{unlocked:schuetzenfest,mayor:true}` | erzaehler, alfons, du, jupp, aenne | – |
| 8 | `k8_ausklang` | `{after:k8_fest}` | erzaehler, heinz | – |

### Wiederkehrende Wahl-Szenen (`STORY.election.scenes`, nicht einmalig – GAME spielt sie je Wahl/Amtszeit)
| Schlüssel | Szenen-id | Wann | Sprecher |
|---|---|---|---|
| `abend` | `w_abend` | Wahlabend ab der zweiten Wahl (die erste hat `k6_wahlabend`) | Erzähler, Jupp, Marlies |
| `sieg` | `w_sieg` | Sieg nach einer Zeit ohne Amt (nicht der allererste: `k6_sieg`) | Marlies, Alfons, Heinz |
| `wiederwahl` | `w_wiederwahl` | Sieg direkt nach eigener Amtszeit | Marlies, Änne, Alfons |
| `niederlage.gisela` | `w_niederlage_gisela` | Gisela gewinnt | Marlies, Gisela, Heinz, Alfons |
| `niederlage.ludger` | `w_niederlage_ludger` | Ludger gewinnt | Marlies, Ludger, Heinz, Alfons |
| `gehalten` | `w_gehalten` | Amtszeit um, beide Versprechen fertig | Alfons, Änne, Heinz |
| `teils` | `w_teils` | Amtszeit um, eins von zwei fertig | Alfons, Gisela, Heinz |
| `gebrochen` | `w_gebrochen` | Amtszeit um, keins fertig | Alfons, Änne, Heinz |
| `neuwahl` | `w_neuwahl` | nach der Bilanz: Neuwahl, neu aufstellen | Alfons, Ludger, Gisela |
| `fremd_ende` | `w_fremd_ende` | Amtszeit eines Gegners endet | Heinz, Alfons |

### Abschluss-Szenen der Investitionen (`STORY.invests[id].scene`, Auslöser: Investition fertig)
| Investition | Szenen-id | Sprecher | Wirkung laut Text |
|---|---|---|---|
| `strasse_dorf` Dorfstraße pflastern | `i_strasse_dorf` | Heinz, Änne | schneller im Dorf |
| `strasse_hof` Landstraße ausbauen | `i_strasse_hof` | Heinz | mehr Reisende am Hofstand |
| `laternen` Laternen fürs Dorf | `i_laternen` | Marlies, Jupp | abends länger Leben im Dorf (nur Optik) |
| `markt` Wochenmarkt | `i_markt` | Änne, Alfons, Jupp | zweiter Verkaufsort, bessere Preise |
| `bus` Bushaltestelle | `i_bus` | Marlies, Heinz | mehr Aufträge am Brett |
| `spielplatz` Spielplatz | `i_spielplatz` | Marlies, Jupp | Vertrauen wächst schneller |
| `schuetzenplatz` Schützenplatz herrichten | `i_schuetzenplatz` | Alfons, Jupp, Änne | Aufgabe: Level 15 → Schützenfest |

### Welche Funktion wird wo erklärt
Säen `e_saeen`/`e_wachsen` · Ernten und neu einsäen `e_ernten` · Reparieren `e_reparieren` · Wald `e_wald` · Schlafen `e_schlafen`/`e_morgen` · Auftragsbrett `e_brett` · Shop, Platzieren, Verschieben `e_shop` · Hühner `e_huehner` · Dorf besuchen `e_dorf`/`k2_dorf` · Ausbaustufen `e_ausbau` · Brücke `k2_bruecke`/`e_bruecke` · Angeln `e_angeln`, Pause `e_angelpause` · Bäume `e_baeume` · Backhaus `k3_start`/`e_backhaus` · Kühe `e_kuehe` · Dorfprojekte `e_projekte` · Hofstand `k4_start`/`e_hofstand` · Schweine `e_schweine` · Trüffel `e_trueffel` · Bauzeit `e_shop` (Shop-Objekte; Verschieben ohne Bauzeit), `e_ausbau` (Ausbau mit Bauzeit, Objekt bleibt nutzbar) · Wahl: Rücktritt `k6_ruecktritt`, Wahlversprechen `e_wahlprogramm`, Gegenkandidaten `k6_gegner`, Wahlkampf `e_wahlkampf`, Wahlabend `k6_wahlabend`, Sieg `k6_sieg` · Rathaus, Amtszeit, Versprechen, Gemeindekasse `e_rathaus` · Schützenfest `k7_plan`/`i_schuetzenplatz`/`k8_fest`.

## Wünsche an die Spielsysteme (GAME) und andere Rollen
1. **Texte hängen an diesen Spielregeln** – bitte so umsetzen oder mir sagen, dann passe ich an: Weizen-Saat gratis, Weizen etwa 1 Minute; Angel-Pause 3 Minuten nach jedem Versuch; Schlafen ab 21 Uhr, Aufwachen 6 Uhr mit voller Energie; Hühner legen nur tagsüber, Kühe/Schweine nur tagsüber; Backhaus im Shop unter „Gebäude“ ab Level 4; Hofstand ab Level 7; Brücke gibt allen Nachbarn etwas Vertrauen; Trüffelschwein wird mit mehr Sternen öfter fündig; Bauzeit nach dem Platzieren, Verschieben ohne Bauzeit, Ausbau mit Bauzeit bei weiter nutzbarem Objekt, Tiere ziehen nach Fertigstellung ein; Wahlkampf 2 Tage, 40 Stimmzettel, Amtszeit ein Spieljahr mit vier Jahreszeiten (Texte sagen „ein Jahr“, Anzeige in Monaten), 2 aus 6 Vorhaben, Umfrage hängt im Rathaus, Neuwahl nach jedem Amtsjahr (auch nach dem eines Gegners, „in einem Jahr“); Gemeindekasse zahlt täglich je fertiger Investition; der Wochenmarkt zahlt besser als der Hofstand; die Bushaltestelle bringt mehr Aufträge.
2. **Auslöser `unlocked`** mit `ausbau`, `wahl`, `kandidatur`, `wahlkampf`, `wahlabend`, `schuetzenfest` senden (siehe oben). Für fertige Investitionen gibt es in 12.2 keinen Auslöser – deshalb liegen diese Szenen in `STORY.invests[id].scene`.
3. **Reihenfolge der Dorfprojekte**: `k5_start` (Kneipe) setzt die fertige Bäckerei voraus; bitte das Projekt `kneipe` erst danach anbieten.
4. `k4_start` (Hofstand) hängt nur an Level 7, nicht an der Bäckerei – der Text ist dafür neutral gehalten.
5. **`DATA.repair.stand`** steht in data.js noch auf Level 2, das Backhaus noch unter `repair` und der Schweinestall im Shop auf Level 6 (Kapitel 5 nennt Level 8–9 als Richtwert). Die Schweine- und Trüffel-Szenen hängen deshalb am Kauf, nicht am Level.
6. **Alte Texte, die jetzt widersprechen** (nicht von mir geändert): `DATA.tips` (geht in Szenen auf; `stand`-Tipp nennt den Hofstand zu früh), Tagesaufgabe „Verkaufe am Hofstand“ ab Level 2, `DATA.repair.haus.bau` usw. sind in Ordnung.
7. **Neue Rezepte nach den Dorfprojekten** nenne ich im Text nicht beim Namen. Vorschlag: Bäckerei → Rosinenstuten, Butterkuchen (beide kommen in Ännes Zeilen vor); Kneipe → Bratkartoffeln mit Speck, Grünkohl-Eintopf.
8. **Alfons in Aufträgen**: `STORY.npcs.alfons.orderWants` bitte in die Auftrags-Gewichte übernehmen.
9. **UI**: `closed`/`open` der Projekte sind als Untertitel der Gebäude-Karte gedacht, `bau`/`done` als Zustands- und Meldetext. Bei `who:'erzaehler'` bitte kein Porträt.
10. **CHARS/WORLD**: In den Texten kommen vor – Linde und Brunnen auf dem Dorfplatz, Vogelstange auf dem Schützenplatz, „Kletterhuhn“ auf dem Spielplatz, Alfons’ Tomaten am Haus, Plakat vom letzten Schützenfest an der Kneipentür. Alles nur Wünsche.

11. **Wahl (12.8)**: `who` braucht `gisela` und `ludger` (Porträts, Figuren; `look` in `STORY.rivals` ist die Vorgabe fürs Figurenbuch, Türen `tuer_gisela`/`tuer_ludger` sind nur ein Wunsch). Der Vorrat für die 6 Auswahl-Vorhaben sind `invests` (7) + `pledges` (5); die Dorfziele in `pledges` brauchen je einen Zähler in GAME (`suggest.goal` ist nur mein Vorschlag) – sonst bitte weglassen, dann reichen aber die Investitionen nach wenigen Amtszeiten nicht mehr für 6 Karten.
12. **Dorf-Effekt bei Sieg eines Gegners** (`rivals.<id>.effect`) ist ein Vorschlag: Gisela = keine Auszahlung der Gemeindekasse, etwas mehr Taler je Auftrag; Ludger = Bagger im Dorf, Shop-Bauten etwas schneller.
13. Die Texte der Bilanz sagen bei gebrochenen Versprechen nur „alle sind enttäuscht, bei der Neuwahl spürst du das“ – die genaue Strafe (−1 Herz, weniger Stimmen) nennt keine Zahl und kann frei eingestellt werden.

14. **Amtsjahr (12.9)**: Die Dorfziele in `pledges` sind auf ein Jahr hochgesetzt (100 Aufträge, 5000 Taler, 400 verkaufte Waren, 4 Herzen bei allen, 15 Brote je Jahreszeit) – reine Vorschläge, bitte ans Balancing anpassen; die Zahlen stehen auch in `promise`/`desc`/`done`. `election.season` liefert je Jahreszeit einen Satz von Alfons für den Zwischenstand; `ui.knapp` ist eine Warnung kurz vor Ende.

## Geprüft
`node` (Skript nicht im Projekt abgelegt): Datei lädt, genau ein Top-Level-Name; 62 eindeutige Szenen-ids (einmalige, Vorhaben, wiederkehrende Wahl-Szenen); jedes `who` bekannt; jede Szene 2–6 Zeilen; keine Sprechblase und keine Nachbar-Zeile über 140 Zeichen; `when` nur erlaubte Schlüssel und Werte (`first`, `repaired`, `bought`, `project`, `after` zeigen auf Vorhandenes); alle Waren-ids in `likes/thanks/orderWants/suggest` gibt es in `DATA.items`; Tagespläne aufsteigend, nur bekannte Spots/Tätigkeiten, keine zwei Nachbarn zur selben Stunde sichtbar am selben Ort (alle `before`/`after`-Kombinationen); jedes Vorhaben in `invests`/`pledges` hat `promise` (≤ 140 Zeichen), `likes` für alle fünf Nachbarn (0–3) und `hard`; beide Gegenkandidaten haben alle Textgruppen, keine Zeile über 140 Zeichen.

## Nicht geprüft
- Zusammenspiel mit `game.js`/`ui.js` – die Story-Maschine, die Wahl (`GAME.election`), `tuer_<id>`- und `d_*`-Spots gab es beim Schreiben noch nicht; kein Build, kein Browser-Test.
- Ob die Shop-Schlüssel `ofen` und `feld` und die `first`-Zähler so heißen werden, wie 12.1/12.2 sie nennt.
- Wegzeiten zwischen Hof und Dorf in den Tagesplänen (Figuren wechseln teils stündlich das Gebiet).
