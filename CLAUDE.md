# Hövelkamp (Arbeitstitel „Deutsche Hay Day“)

Bauernhofspiel für den Browser, Vorbilder „Ninem: Karadeniz“ und Hay Day, spielt im Münsterland (Dorf Hövelkamp). Hobbyprojekt von Bastian, vielleicht später App Store.
Zuerst `FAHRPLAN.md` lesen: Reihenfolge, Abnahmen, Stand. Die Dateien `REPORT_*.md`, `REVIEW.md` und `TEAM_SPEC.md` sind alt und nur zum Nachschlagen.

## Zusammenarbeit mit Bastian
- Deutsch, kurz, ohne Fachwörter. Er liest auf dem Handy.
- Chronologisch nach dem Fahrplan arbeiten. Jede neue Idee sofort dort eintragen und die Liste nach Priorität neu sortieren (Abhängigkeiten beachten). Punkte zusammenfassen, die man zusammen machen kann.
- Nur Bastian hakt Designs und Gebäude ab.
- **Bei Entwürfen immer mehrere Design-Richtungen zeigen** (Bastian, 25.12.2026: „denk dir gerne immer mehrere mögliche Design-Richtungen aus“), mit Bildern nebeneinander und einer Empfehlung.
- **Keine Fragen zum iPad** (Wunsch vom 23.12.2026): nicht nach Tempo oder Tests auf dem iPad fragen und nicht daran erinnern. Bastian meldet sich von allein, wenn etwas ruckelt.
- Fertiges immer mit Bildern zeigen. Er testet selbst, keine großen Prüfrunden mit mehreren Agenten.
- Bei jeder Version: aktuelle Größe und wie viel seit dem letzten Update dazugekommen ist (Größenverlauf im Fahrplan ergänzen).
- Zu jedem neuen Gebäude gehört das Baugerüst von Anfang an dazu: für den Neubau und für jeden Ausbau mitentwerfen, an die nächste Stufe anpassen, im gleichen Holzstil, und zusammen mit den Stufen als Bild zeigen.
- Alles Neue gleich für alle vier Jahreszeiten bauen. Jahreszeiten folgen den echten Monaten, Start am 1. März.
- **Erst Testhof, dann normale Version** (Wunsch vom 23.12.2026): Neues kommt zuerst nur in den Testhof. Erst wenn Bastian es abnimmt, kommt es in die normale Version, und zwar vollständig (Übernahme-Liste im Fahrplan abarbeiten), und das Veraltete wird dabei gelöscht.
- **Normale Version schützen:** Bastian spielt zurzeit nur den Testhof und sieht Fehler in der normalen Version nicht. Vor jedem Hochladen die normale Version mit dem vorigen Stand vergleichen (Bilder und Werte, Start mit neuem Spielstand).
- **Kein Gras durch Gegenstände** (Wunsch vom 23.12.2026): `world.js` prüft Halme gegen alles Feste (`grasPruefen`). Neue Gras-Zeichnungen mit `halme()` markieren, nachgeladene Modelle mit `WORLD.festDazu()` anmelden. Wo Gras überhaupt wachsen darf, steht nur in `grasGrund` (nicht auf Wegen, Straße, Wasser, Pfützen). Es liest den gemalten Boden, neue oder verschobene Wege müssen also in `drawMask` bzw. `D.maskBase` landen (neues Canvas), dann räumt sich das Gras von selbst weg.
- **Figuren gehen um alles herum** (Wunsch vom 23.12.2026): `festSperren` sperrt jede Stelle, an der zwischen Knie und Kopf etwas Gezeichnetes steht. Neue Gebäude und Deko brauchen keine eigenen Sperrflächen; Standplätze (`stand`, `LAYOUT.spots`), Stege und Brücken bleiben frei. Nach neuen Objekten prüfen, dass alle Ziele erreichbar sind.
- **Fließmuster nie mit ortsabhängiger Geschwindigkeit × Zeit rechnen**, sonst werden mit der Spieldauer Streifen daraus (so geschehen an den Stromschnellen).
- **Dorf ruht** (Bastian, 25.12.2026: „Dorf kommt erst später bitte nicht jetzt damit nerven, schritt für schritt“): keine Fragen und Vorschläge zu den Dorfhäusern, bis Bastian es selbst anspricht.
- Neue Funktionen auch im Testhof ausprobierbar machen. Gebäude entfernen und Stufen senken gibt es NUR im Testhof, das soll kein Feature werden.
- Nach passenden Grafikpaketen Ausschau halten, gern kostenlos; Lizenz prüfen.
- **Querformat ist der Maßstab** (Bastian, 24.12.2026): Das Spiel wird quer gespielt. Alles Neue zuerst auf dem Handy quer (844 × 390) und auf dem iPad quer (1100 × 760) prüfen und so auch in den Berichten zeigen. Hochformat nur nebenbei.
- **Liebe zum Detail** (Bastian, 25.12.2026): „Das besondere an der app soll auch die liebe am detail sein“. Bei allem Neuen gleich ein paar kleine Dinge mitdenken, die man erst beim Hinsehen entdeckt, passend zu Person, Wetter, Tageszeit und Jahreszeit. Sie müssen logisch sein und dürfen nicht stören.
- **Bericht immer aktuell halten** (Bastian, 25.12.2026: „halte den bericht immer auf dem neusten stand“, „Generell ab jetzt immer“): Es gibt genau einen Bericht, die Seite „Hövelkamp Bericht“ (Artifact). Nach jeder Änderung, jedem Vorschlag und jeder neuen Idee sofort nachtragen: Neues oben unter „Neu“, mit Bildern, darunter alles Offene. Bastian hakt dort ab und schreibt Kommentare. Vor jeder Aktualisierung zuerst die Antworten lesen (Sammlung `antworten`). Verschobenes und Unbeantwortetes bleibt stehen, Erledigtes kommt raus. Kennungen der Punkte (`data-k`) nie ändern, sonst gehen angefangene Haken verloren (Sammlung `entwurf`). **Ein Thema steht nur an einer Stelle** (Bastian, 25.12.2026), mit den Bildern direkt am Punkt und der Empfehlung direkt am Punkt. Oben unter „Neu“ steht nur eine kurze Übersicht mit Sprung zum Thema. Bei Bildern dazuschreiben, welche Jahreszeit und Stufe zu sehen ist.
- **Auswahl im Bericht** (Bastian, 26.12.2026: „auch noch ein bitte ändern feld zum auswählen“): Hinter jedem Punkt stehen „Gut so“, „Bitte ändern“, „Verschieben“ und „Kommentar“.
- **Bericht vor jeder neuen Fassung aufräumen** (Bastian, 26.12.2026: „Sachen die sich erledigt haben die noch im bericht stehen die ich aber da nicht angekreuzt habe … kannst du rauslöschen, checke das immer“): Jeden Punkt durchgehen und alles löschen, was erledigt, überholt oder abgenommen ist, auch ohne Haken von Bastian. Zu jedem Punkt, der bleibt, ein Satz, worum es geht. Bilder lassen sich antippen und groß ansehen.
- **Jede Figur hat ihre eigene Art** (Bastian, 25.12.2026: „gibt den Charakteren tiefe, führe das bei neuen Charakteren auch so weiter“): eigenes Tempo, eigene Sätze, eigene Vorlieben. Neue Figuren bekommen immer auch Einträge in `src/tage.js` (Tagesplan, KISTE, SAGT, LIEB).
- **Plugins von selbst ansprechen** (Bastian, 26.12.2026: „Kannst du sagen wenn du plugins brauchst oder denkst die könnten helfen“): Wenn ein Claude-Code-Plugin oder Skill bei einer Aufgabe wirklich helfen könnte, kurz sagen, welches, wofür und was es bringt. Nur bei echtem Nutzen, nicht ständig. Vorher durchlesen, was es tut (es kommt von Fremden), eins nach dem anderen, und erst einbauen, wenn Bastian Ja sagt. Stand jetzt: keins nötig. Vorgemerkt: Impeccable, beim neuen Hofbuch einmal mit und einmal ohne vergleichen, wenn Bastian das möchte.
- Stil: gemütlich, rund, detailreich, Querformat. Keine Kapitel, alles läuft über das Level. Beim Abgeben am Auftragsbrett kein Sprechtext.
- Keine Grafiken, Texte, Namen oder Muster aus Ninem oder Hay Day übernehmen. „Hay Day“ ist eine Marke von Supercell, der veröffentlichte Name darf sie nicht enthalten. Spieltexte auf Deutsch.
- Größe höchstens 200 MB.

## Aufbau
- `src/` Module als IIFE mit globalen Namen: core, layout, data (alle Werte, Preise, Stufen), story (Geschichte, Einführung `STORY.anfang`), meshes, world (Welt, Gebäude, Boden), hunde (Hunderassen: Form, Farben, Bewegung), chars (Figuren, Tiere), game (Regeln, Spielstand), ui, hagel, gewitter, life (Töne, Funken), models (Paketmodelle), main.
- `python3 build.py` baut `dist/index.html`, `docs/spiel.html` (das Spiel), `docs/index.html` (kleine Startseite mit der Querformat-Hülle, `src/huelle.js`) und `docs/version.txt`. Die Dateien in `docs` nie aus `dist` kopieren. **Vor jeder neuen Fassung `src/version.txt` um eins erhöhen** (Nummer steht auf der Startseite, offene Spiele melden die neue Version). Danach `node --check dist/_module.mjs`.
- **Flüssig bleiben:** Pflanzen und Unkraut gibt es nur für die aktuelle Jahreszeit (`jahrBau/jahrDa` in `world.js`, die nächste wird am letzten Tag nebenbei gebaut). Die zwei Lampen (`LT.pts`) nie unsichtbar schalten, nur auf Stärke 0, sonst rechnet die Grafikkarte alles neu. Vor einem Film oder einer neuen Ansicht `WORLD.vorab(szene,kamera,fertig)`. Filmfiguren bleiben in `figur.js` gemerkt (`FNETZ`), ihre Netze darum nie verändern.
- **Arme und Hände im Film** (Bastian, 27.12.: „finde dafür eine nachhaltige Lösung“): Gesten nur über die Tabelle `GEST` in `film.js` (`A.gest('L'|'R',name)`), nie Gelenke in einzelnen Szenen von Hand drehen. `z` sagt, wie weit die Finger zu sind (0 flach, 1 locker geschlossen), Federn sorgen für weiche Übergänge, `greif` dehnt den Arm bei Gesten höchstens auf 1,08. Neue Gesten mit `A.fehl` prüfen, ob der Arm wirklich so weit reicht. Dinge in der Hand laufen über `griff`. Im Film sind die Nachbarn ausgeblendet (in `chars.js` bei `WORLD.filmt()`).
- `node test/game_logic.js`, `node test/geschichte.js` und `node test/aufrufe.js` müssen 0 Fehler melden.
- Nach Änderungen an `src/models.js` die Datei nach `stubs/models.js` kopieren.
- Three.js 0.170.0 per Importmap von jsdelivr.
- Bilder: `python3 test/bild.py ziel.png art:stufe:jahreszeit:stunde:dx:dz:drehung:hoehe:zoom …` (Playwright, Hinweise in der Datei).

## Welt
- Bauteile über die Klasse `Bd` (box, cyl, orb, blob, sub …), Farben `C.*` mal Tönung, Jahreszeit `SEA`. Ställe: `dKuehe, dSchweine, dHuehner, dTrueffel(Y,W,D,gz,Stufe)`, Scheune `barnSmall/bLager`, Hofladen `bStand`.
- Feine Oberflächen (Holz, Ziegel, Putz, Stroh) entstehen im Shader `F_DET` aus dem Attribut `aG`; neue Teile über `Bd` bekommen es von selbst.
- `Y.fx.pen` beschreibt den Laufbereich der Tiere, `hin` die Hindernisse `[x,z,Radius]`. Neue Gegenstände im Gehege dort eintragen, sonst laufen Tiere hindurch.
- Pfützen (`pfSperren`) und herumliegende Bretter (`liegt`) sperren den Weg. Neue Trümmer mit `liegt` eintragen.
- Reparatur (`repariert(o)` in world.js): altes und neues Gebäude stehen zugleich da und werden mit `schnitt` in drei Schritten getauscht (`umStufe`, `umZeig`). Filme nutzen dafür `WORLD.baubild(id)`. `V.sperr` hält Gerüst und Holz aus Pfützen und Feldern heraus.
- Testhof: `?start=admin`, normal: `?start=normal`, erster Tag direkt nach dem Intro, immer von vorn: `?start=einfuehrung`, getrennte Spielstände `hof2-testhof` und `hof2-spielstand`. Spielstände bei Änderungen immer übernehmen (`fix()` in game.js).

## Veröffentlichen
GitHub Pages zeigt den Ordner `docs` vom Zweig `main`: https://basti324.github.io/deutsche-hay-day/
Online ist eine Änderung erst, wenn sie auf `main` liegt.
