# Bericht Oberfläche (`ui`)

Dateien: `src/ui.js` (ein globales `UI` per IIFE), `src/ui.css`, `src/ui.html`. Fremde Dateien nicht angefasst.
Getestet gegen die echte `src/game.js`/`data.js` (`python3 build.py --real ui,game …`) und zusätzlich mit der echten `chars.js` (`--real ui,game,chars`); `world.js` lag noch nicht vor → Platzhalter-Welt.
Eigene Testwerkzeuge liegen nur in `dist_ui/` (`dist_ui/shots.py` = mehrere Screenshots in einer Sitzung).

## Fertig
- **Ladebildschirm** (`UI.boot()`): eigene Münsterland-Illustration (Kotten mit rotem Klinker, Fachwerk, grünem Deelentor, Sprossenfenstern, Eiche, Birke, Pättken, Wallhecke), Logo, Tipp-Karte mit wechselnden Tipps, Fortschrittsbalken. Steht schon im HTML, bevor das Modul lädt; Notfall-Meldung nach 30 s ohne Start. `UI.fatal(text)` mit „Neu laden“.
- **HUD** (Pflaume #3a2234 mit Steppnaht): Energie ⚡ x/max (auch über Max, antippen = „+1 in …“), Uhr-Kachel (Wetter-Symbol inkl. Mond nachts, HH:MM, „Jahr 1“, „1. Dezember · Schnee“), Level-Kachel mit XP-Balken (`GAME.hud()`), 4 Tagesaufgaben-Wimpel (✓ erledigt, „!“ = Belohnung abholbar, antippen = Liste), Taler, rundes ⋮, Speicher-Kachel (grün/orange/rot), Warteschlange als runde Symbole (laufend = goldener Ring, Arbeit = Fortschrittsring, ✕ = antippen bricht ab), unten 5 runde Knöpfe mit Abzeichen (Nachbarn, Karte, Aufträge, Stand, Lager).
- **Hinweise über Objekten** aus `GAME.marker()` an `WORLD.project(WORLD.anchor(id))`, für Nachbarn an `CHARS.npcPos()`. Je Objekt genau ein DOM-Knoten (einmal erzeugt, danach nur `transform`/`display`), Daten 4×/s, Position jedes Bild, außerhalb/anderes Gebiet ausgeblendet. Symbole: Hand (gold, wippt), Schloss + „Lv 5“, Ware + „4 min“, Sanduhr + Platz in der Schlange, Z, Sprechblase, Klemmbrett, Taler. Antippen: Hand/Fisch/Sprechblase legt die Aktion direkt in die Schlange, sonst öffnet es die Karte bzw. das Fenster.
- **Objektkarte** (`'pick'`): Symbol, Titel, Sterne, Untertitel, Zustand (live), „Du brauchst“ (⚡ und Waren, rot wenn zu wenig), „Du bekommst“, große grüne Aktionsknöpfe (gesperrt = grau + Grund), mehrere Rezepte im Backhaus mit Zutaten-Chips, Ausbau-Kasten mit Wirkung, Bedingungen (✓/○) und Talerpreis. Handy hoch = Blatt unten (Hauptknöpfe fahren weg), ab 700 px Breite = Karte unten rechts. `WORLD.highlight(id)` an/aus. Nachbar-Karte: Porträt, Herzen, Stimmung, Lieblingswaren, „Sprechen“/„Schenken“.
- **Fenster** (Papier, Kreuzstich-Zierband mit Herzchen/Kreuzen in Dunkelrot, gestrichelte Naht, rotes ×): Auftragsbrett (Holzbrett, Zettel mit Nadel grün/rot, Waren have/need mit ✓, Lohn Taler/★/♥, Liefern, Ablehnen mit Sicherheitsabfrage „Weg?“, Warte-Zettel mit Live-Countdown, „Von den Nachbarn“), Verkaufsstand (Markise, 6 Plätze, „VERKAUFT!“ zum Einsammeln, liegende Ware doppelt antippen = zurücknehmen; Verkaufsdialog „Was willst du verkaufen?“ mit Liste, Menge −/+ und Regler, Preis −/+ und Regler innerhalb `GAME.priceRange`, Summe, „Auf den Stand“), Speicher (Raster + Füllbalken + Ausbau), Nachbarn-Übersicht (antippen = Kamera hin + Nachbar-Karte), Karte (Hof/Wald mit eigener Mini-Illustration, „Hingehen“ → `GAME.enqueue('weg:…','reisen')`), Tagesaufgaben (Fortschritt, Lohn, „Abholen“), ⋮-Menü (Qualität Auto/Niedrig/Mittel/Hoch → `WORLD.setQuality`, gespeichert; FPS/Draw Calls/Dreiecke/Stufe/Pixel-Ratio live aus `WORLD.stats()`; Schalter „Leistungsanzeige im Bild“ = ausblendbares Debug-Overlay; Bedienhilfe; Spielstand-Hinweis mit `GAME.sync`), Geschenk-Auswahl (Lieblingswaren mit ♥ zuerst → `GAME.enqueue('npc:x','schenken',{item})`).
- **Gespräch** (`'dialog'`): großes Porträt links, Textkasten mit rotem Namensschild und Herz-Zähler, Schreibmaschinen-Effekt, Tippen = weiter, Warteschlange für mehrere Gespräche; HUD blendet währenddessen aus.
- **Porträts** als eigene SVGs nach Figurenbuch (großer runder Kopf, Punktaugen mit Glanz, rosa Wangen, kein Mund, Knubbelnase) für Du, Heinz, Änne, Jupp, Marlies + neutraler „Gast“. Augenbrauen/Sommersprossen/Wimpern an die 3D-Figuren von CHARS angeglichen (`shots/ui_portraits_all.png`).
- **Angeln** (`'fish:start'`): rundes Fenster (Handy Mitte, Querformat rechts wie im Vorbild) mit Wasser, Seerosen, Fischschatten, Pose zuckt (Anbiss-Täuschung), taucht ab → Tippen; „Zu früh – nichts am Haken.“ / „Zu spät – der Fisch ist weg.“ / „Petri Heil!“, danach genau einmal `GAME.fishResult(bool)`; × = Abbruch (false). Getestet: Fehlschlag und Fang (+1 Forelle gebucht).
- **Level-up** (Strahlen, Stern mit Zahl, Freischaltungen, Belohnung, Konfetti), **Geschenk** (`'gift'`), beide in einer Warteschlange. **Wolken-Überblendung** (`'travel'`, 1,6 s, deckt bei 0,65–1,0 s voll ab, Text „Ab in den Wald“). **Schwebende Zahlen** (Pool aus 14 Knoten, folgen der Kamera), **Meldungen** (max. 3, bei offenem Fenster unten), **Heinz-Hinweis** aus `GAME.tip()`, × ruft `GAME.tipSkip(id)`.
- **Waren-Symbole**: eigene SVGs für alle 14 Waren aus `DATA.items` (+ Mehl), Ersatz = Holzkiste. Dazu ~40 UI-Symbole (Taler, Stern, Energie, Herz, Uhr, Hand, Schloss, Sanduhr, Speicher, Kotten, Karte, Klemmbrett, Stand, Geschenk, Angel, Wegweiser, Backhaus, Wetter …).

## Abnahme-Nachweis (Screenshots `shots/ui_*.png`)
- Handy 390×844: `ui_p_hud, _card, _npc, _queue, _float, _orders, _stall, _sell, _lager, _nachbarn, _karte, _daily, _menu, _dialog, _fish, _levelup, _gift, _travel`.
- Querformat 1280×720: `ui_l_card, _orders, _stall, _sell, _nachbarn, _dialog, _fish, _menu, _travel`.
- Klein 360×640: `ui_s_*`; Handy quer 844×390: `ui_q_*`; mit echten Figuren: `ui_c_npcs`, `ui_m_*`.
- Funktion mit echten Spieldaten per Klick geprüft (`ui_f_*`): Feld → Karte → „Zur Warteschlange“ → Schlange; Schenken → Auswahl → Auftrag mit Ware; Liefern (+26 Taler); Ablehnen mit zweitem Tipp; Stand: 9 Möhren à 3 auf den Stand → verkauft → +27 Taler eingesammelt; Tipp schließen; Qualität „Niedrig“ gespeichert; Abbrechen in der Schlange; Angeln; Marker-Taps.
- Konsole: nur die im Test blockierten Google-Fonts (`ERR_FAILED`), sonst keine Fehler. `node --check` sauber.

## Abweichungen / Ergänzungen zur Schnittstelle
- UI sendet zusätzlich `'ui:close' {kind}` und `'dialog:end' {name, portrait}` (nur Info, niemand muss reagieren).
- UI hört zusätzlich auf `'panel'`, `'sync'`, `'state'` (alles von GAME). Bei `'stall:sold'` keine eigene Meldung, weil GAME schon meldet. Fehlermeldungen von GAME-Aufrufen zeigt die UI nur, wenn GAME nicht selbst schon `'toast'` geschickt hat.
- Brett/Stand/Speicher öffnen beim Antippen direkt ihr Fenster (Ausbau des Speichers im Speicher-Fenster).
- Neu zeichnen von Fenstern/Karte wird aufgeschoben, solange ein Finger auf ihnen liegt (sonst gingen Taps verloren); Zeiten laufen per Text-Update statt Neuaufbau.
- Gespeichert in `localStorage`: `hof2-quali` (wird beim Start an `WORLD.setQuality` gegeben, außer „auto“) und `hof2-dbg`.
- Öffentlich: `UI.boot, init, update, fatal, toast, open(kind), close, card(id), closeCard, state`.

## Offene Punkte / Wünsche
- **WORLD** (noch nicht da): bitte `project(v3)` → `{x,y,on}` in CSS-Pixeln und `anchor(id)` wie spezifiziert; `highlight('npc:…')` wird auch aufgerufen (darf ignoriert werden). Mit der echten Welt einmal Marker-Höhen und `on` am Bildrand prüfen.
- Schrift Nunito kommt im Test nicht (Fonts blockiert), Ersatzschrift ist eingeplant und getestet.

---

## Runde 2 (Nachbesserung nach REVIEW.md)

Getestet mit allen echten Modulen (`python3 build.py --out dist_ui/index.html`). Die Chef-Tests liefen über `dist_ui/r2_layout.py <test>`; der Wrapper leitet sie nur auf `dist_ui/index.html` um und speichert Screenshots als `shots/ui_r2_*.png`, damit die Chef-Bilder nicht überschrieben werden.

### Behoben
- **U1 (A) Debug-Overlay:**
  - `#dbg` ist jetzt fest positioniert (z-index 21, `pointer-events:none`) und zweizeilig: „FPS · Draw Calls“ / „Dreiecke · Stufe · Pixel-Ratio“.
  - Auf dem Handy sitzt es links über dem Dock, ab 900 px Breite unten links.
  - Ein- und Ausschalten im ⋮-Menü („Leistungsanzeige im Bild“).
  - Nachweis: `ui_r2_p390_debug_overlay.png`, `ui_r2_l1280_debug_overlay.png`, `ui_r2_q844_debug_overlay.png`.
- **U2/G1 (B) Heinz-Hinweis:**
  - Kompakt: Porträt 44 px, 13 px Schrift, höchstens 3 Zeilen; die meisten Tipps haben 2.
  - Auf dem Handy liegt er über dem Dock statt unter dem HUD. Ab 900 px Breite unten links.
  - Nach 9 s klappt er zu einem runden Heinz-Knopf mit „!“ zusammen; antippen klappt auf und zu.
  - × ruft `GAME.tipPause(3)` (3 Minuten Ruhe).
  - Im Menü gibt es den Schalter „Tipps von Heinz“ über `GAME.tipsOff(bool)`. Die UI hört auf das Ereignis `'tip'`.
  - Ohne diese Funktionen pausiert die UI selbst (Ersatzweg).
  - Fällt die Warteschlange mit dem Hinweis zusammen, wird sie gekürzt.
- **U3 (B) Objektkarte verdeckt das Objekt nicht mehr:**
  - Die Karte ist kompakter: „Du brauchst“ und „Du bekommst“ stehen nebeneinander.
  - Der Ausbau ist eingeklappt (Zeile „★ Ausbauen auf Stufe 2 · Taler ▾“). Ist der Ausbau möglich, gibt es daneben direkt den grünen Knopf „Ausbauen“.
  - Höhe auf 390×844 etwa 250–300 px (rund 30–35 %).
  - Kamera über `WORLD.setInset(HUD-Unterkante, Kartenhöhe)` (Handy hoch), beim Schließen wieder auf die Dock-Höhe; bei Größenänderung neu gesetzt. Nur wenn das Objekt samt Ring danach nicht frei läge, folgt `WORLD.focus` auf das Objekt.
  - Querformat: seitlich nach links neben die Karte.
  - Nachweis: `ui_r2v_combo.png` (Hühnerhof, auch mit aufgeklapptem Ausbau, Möhrenfeld, Apfelbaum) und `ui_r2v_qcombo.png` (844×390).
- **U4 (B) Fenster nicht übereinander:**
  - Level-up und Geschenk warten, solange ein Gespräch läuft oder geangelt wird. Gespräche, die währenddessen kommen, folgen danach.
  - Ein Geschenk, das zu einem Gespräch gehört (neues Herz), erscheint als letzte Seite im Gesprächskasten: Strahlen-Geschenk, Titel, Belohnungs-Chips, Herzzahl aktualisiert. Danach bleibt kein Fenster im Weg (`ui_r2w_g1.png`).
  - Der Hintergrund des Level-up-Fensters blockiert Dock und HUD nicht mehr. Öffnet der Spieler selbst ein Fenster, wird das Level-up zurückgestellt und nach dem Schließen wieder gezeigt.
- **U5 (B) Hinweis-Symbole:**
  - Die Größe folgt dem Zoom (bis 0,64×), Schlösser verschwinden beim Herauszoomen.
  - Überlappungen werden nach Wichtigkeit aufgelöst: bereit > Zeit/Warten > Schlaf > Schloss.
  - Unter Dock, HUD-Kacheln und Hinweisblase wird nichts angezeigt.
  - Gemessen ganz herausgezoomt: 13 Symbole, 0 Überlappungen, 0 im Dock, 0 Schlösser (`ui_r2t_zoomout.png`).
  - Ziehen, das auf einem Symbol beginnt, übernimmt WORLD; ein Tipp bleibt beim Symbol.
  - Höhe der Nachbar-Symbole aus `WORLD.anchor('npc:…')`; Ersatz ist `npcPos().top`.
- **U6 (B) Verkaufen auf 360×640:** „Auf den Stand“ ist jetzt eine feste Fußzeile des Fensters. Bei wenig Höhe wird die Warenliste kürzer und der Hinweistext fällt weg. Inhalt 421/421, ohne Scrollen (`ui_r2_s360_win_sell.png`).
- **U7:** Im Geschenk-Kopf steht das Herz in der Zeile, das doppelte Porträt ist weg (Text: „bringen mehr Vertrauen“).
- **U8:** Beim Ausbau meldet nur noch GAME den Erfolg; die UI meldet nur, wenn GAME nichts geschickt hat.
- **U9:** Im Querformat steht die Warteschlange bei offener Karte als Spalte links neben der Karte.
- **U10:** Änne mit runden, höheren Brauen und waagerechten Wimpern (wirkt freundlich).
- **U11:**
  - Kaum neue Objekte je Bild: Projektion über `WORLD.project(v,out)` mit festen Ausgabe-Objekten.
  - `transform` wird nur bei Änderung neu gesetzt.
  - Die Zoom-Messung nutzt wiederverwendete Raycaster/Vektoren.
- **U12:** Die Grafikstufe kommt aus `WORLD.stats().pick`. Die UI speichert nur noch, wenn WORLD das nicht liefert.
- **Vertrauen (G3):**
  - In der Nachbar-Karte steht unter den Herzen ein Vertrauensbalken `vertrauen.pts/need`.
  - Die Knöpfe zeigen „+1 Vertrauen“ bzw. „+3 Vertrauen“ und stehen nebeneinander (`ui_r2u_npc.png`).
  - Aufträge zeigen „♥ +1 Vertrauen“, die Liefermeldung nennt das Vertrauen.
- **Sonstiges:**
  - Ein gesperrter Aktionsknopf ruft GAME auf, das selbst den Grund meldet.
  - Kein `aria-disabled` mehr (Knöpfe bleiben antippbar).
  - Die Karte leert beim Schließen ihren Inhalt (keine unsichtbaren alten Knöpfe).
  - Das Dock ist nur so breit wie seine Knöpfe.
  - `UI.busy()` liefert true bei offener Karte, offenem Fenster, Gespräch, Angeln oder Level-up (für CHARS/C3).

### Nachtest
- `test/chef_layout.py` auf 390×844, 360×640, 1280×720 und 844×390: keine Überlappungen, nichts außerhalb des Bildes, keine Knöpfe unter 40 px (das × des Hinweises jetzt 42 px).
- `test/chef_flow2.py` unverändert: **19/19** in einem Lauf, 18/19 in einem zweiten. Der Ausfall: Heinz läuft nach dem Gespräch („Unterwegs“) aus dem Bild, und der Test tippt auf eine Stelle mit x < 0. Die Karte öffnet dann nicht; der Test läuft aber weiter und hängt nicht mehr.
- `test/chef_flow3.py`: 8/9. Der Ausfall in Schritt 7 „Boden antippen“: Der Test tippt auf `avatarPos + (3,3)`, das liegt mit der neuen, näheren Kamera außerhalb des Bildes (x = −140). Vorschlag an den Chef: vorher `WORLD.focus(avatar)`.
- Konsole: nur die blockierten Google-Fonts.

### Hinweise an andere Rollen
- **CHARS:** Für C3 bitte `UI.busy()` oder `UI.state` prüfen (ist schon so eingebaut).
- **WORLD:**
  - Die UI setzt `setInset` jetzt selbst (Handy hoch: HUD-Unterkante bzw. Dock-/Kartenhöhe; quer: wie WORLDs Standardwerte).
  - Damit ist `INS.set` true; Größenänderungen meldet die UI.

---

## Runde 3 (REVIEW.md Runde 2: U13–U16)

- **U13 (B) Ziehen auf einem Hinweis-Symbol löst nichts mehr aus.**
  - Die UI merkt sich `pointerdown` in `#marks` (Ort und Zeit) und verfolgt die Bewegung.
  - Ein `click` auf ein Symbol zählt nur, wenn der Finger sich höchstens 8 px bewegt hat und kürzer als 650 ms unten war. Das ist dieselbe Tipp-Regel wie in `world.js`.
  - Ein abgebrochener Zeiger (`pointercancel`) zählt nie als Tipp.
  - Das Ziehen selbst übernimmt weiterhin WORLD.
- **U14 (C):** Ist die Karte offen (Handy hoch), stehen Meldungen direkt über der Karte, nicht mehr auf dem frei gelegten Objekt. Gemessen: Unterkante der Meldung 561, Oberkante der Karte 562.
- **U15 (C):** Verkaufen auf dem Handy quer (Höhe ≤ 500 px) ist zweispaltig: links die Warenliste (scrollt selbst), rechts Menge, Preis und Summe, darunter fest „Auf den Stand“. Inhalt 234/234 ohne Scrollen (`ui_r3_sell.png`).
- **U16 (C):** Die Symbole der Warteschlange zählen als Sperrzone für Hinweis-Symbole; die Zone wird bei jeder Änderung der Schlange neu gesetzt.
- **Nebenbei:** Der Heinz-Hinweis erscheint mit einer Gleit-Animation statt Skalierung. Vorher maß `chef_layout.py` das × mitten in der Animation als 39 px.

### Nachtest
- `test/chef_r2_markdrag.py`: Die Schlange bleibt leer (vorher `['f1']`).
- `test/chef_r2_misc.py`: 8/8.
- `test/chef_flow2.py`: 19/19.
- `test/chef_layout.py` auf allen vier Größen: keine Überlappungen, nichts außerhalb des Bildes, keine Knöpfe unter 40 px. Das Verkaufsfenster scrollt nirgends.
- Echte Tipps auf Hinweis-Symbole wirken weiter: Hand legt die Arbeit in die Schlange, Schloss öffnet die Karte (`dist_ui/r2_marker.py`).
- Konsole: nur die blockierten Google-Fonts.

---

## Runde 4 + 5 (TEAM_SPEC 11, 12.1–12.9) – zusammen berichtet

Getestet mit allen echten Modulen (`python3 build.py --out dist_ui/index.html`). Neuer Test: **`test/ui_r4.py [seite]`** prüft auf 390×844, 360×640, 1280×720 und 844×390:
- Shop in allen Kategorien.
- Kaufen → Platzieren → ✓, ungültige Stelle mit Hinweis.
- Bearbeiten → Verschieben → Drehen → ✓.
- Ruinen-Karte, Hofstand als Ruine.
- Überlappungen (auch Bauen-Knopf, Bearbeiten-Leiste, Platzier-Leiste), Knöpfe < 40 px.

Ergebnis: **64/64**, Konsole sauber (nur blockierte Fonts). Szenen und Level-up tippt der Test selbst weg.
Testhilfen nur in `dist_ui/`: `mock4.js`/`mock5.js` ergänzen zur Laufzeit nur Funktionen, die GAME/WORLD noch fehlen (inzwischen alle echt), `r4shots.py`/`r5shots.py`.

### Runde 4 – Aufbau
- **Shop:**
  - Kategorien Gebäude, Tiere, Felder, Bäume & Sträucher, Deko als Reiter mit Zahl der kaufbaren Objekte.
  - Karten mit eigenem Symbol, Name, Kurzbeschreibung, „x/y“ aufgestellt und **Bauzeit**.
  - Preis-Knopf bzw. „Lv 5“-Schloss, „Alle da“ oder „Dir fehlen … Taler“, nach GAME-Vertrag (`locked`, `afford`, `why`).
  - Im Querformat kompakt, ohne Scrollen.
- **Platzieren:**
  - „Kaufen“ startet die Vorschau an `GAME.findSpot` nahe der Bildmitte; die Kamera holt sie notfalls ins Bild.
  - Die Platzier-Leiste sitzt über der Vorschau, sonst darunter oder (Querformat) daneben. Sie zeigt Name, Preis und Bauzeit sowie ✓ (`GAME.buy`/`move`), ↻ (90°, `GAME.footprint`) und ×.
  - Beim Verschieben gibt es zusätzlich 🗑 „Abbauen“ (`GAME.remove`, zweimal tippen).
  - Ungültige Stelle: roter Hinweis aus `GAME.canPlace().why`, ✓ grau.
  - Ziehen der Vorschau übernimmt WORLD (`'ghost:move'`); Tippen auf freien Boden setzt sie dorthin (1-m-Raster).
- **Bearbeiten-Modus:**
  - Hammer-Knopf „Bauen“ rechts über dem Dock.
  - Unten die Bearbeiten-Leiste mit Shop-Knopf, Hinweis und „Fertig“.
  - Verschiebbare Objekte tragen ein Verschiebe-Symbol. Tippen hebt sie an (`WORLD.hideObject` + `CHARS.hideAnimals` + `WORLD.setGhost`).
  - `WORLD.setEdit` zeigt das Raster.
- **Dock:** Nachbarn · Karte · **Shop** (Mitte, grüner Ring) · Aufträge · Stand. Den Speicher erreicht man über die Lager-Kachel im HUD.
- **Ruinen und Baustellen:**
  - Karte mit Abzeichen „Ruine“/„Im Bau“ und Reparatur-Kasten (Taler, Material vorhanden/nötig, Energie, Bauzeit, übrige Bedingungen).
  - Im Bau: Fortschrittsbalken mit Countdown, live aktualisiert. Das gilt auch für gekaufte Objekte (12.7).
  - Laufender Ausbau (`upgrade.busy`) zeigt Balken und Restzeit.
  - Bau-Marker mit Uhr.
  - Stand und Speicher als Ruine zeigen einen Hinweis mit „Zur Ruine“.
- **Neue Symbole:**
  - Waren: Speck, Trüffel, Kirschen, Saat.
  - Shop: Hühnerhof, Kuhweide, Bentheimer, Trüffelschwein, Feldbeet (leer und je Sorte), Apfel-, Kirschbaum, Haselstrauch, Bank, Laterne, Kübel, Zaun, Vogelhaus, Heu.
  - Werkzeuge und Orte: Hammer, Drehen, Verschieben, Shop-Korb, Brücke, Krug, Rathaus, Bus, Amtskette, Buch.

### Runde 5 – Geschichte, Dorf, Wahl
- **Jede Figurenäußerung ist ein Dialogfeld** mit großem Porträt, Namensschild und Sprechblase; Tippen schreibt die Zeile fertig bzw. geht weiter.
  - Porträt: echte 3D-Brustbilder über `CHARS.portrait(id)`, SVG als Rückfall.
  - `'scene'` mit mehreren Sprechern, Erzähler ohne Porträt (kursiv) und Kapitel-Titelseite („Kapitel 2 – Der Hof lebt“). Danach `GAME.sceneDone(id)`.
  - Geschenke mit Absender laufen als Dialogseite der Figur.
  - Auftrags-Dank kommt als kurzer Dialog der Familie, falls GAME keinen schickt.
  - Heinz-Hinweise öffnen sich einmal als Dialog. Danach bleibt ein Heinz-Knopf mit „!“, der den Hinweis wiederholt.
  - Aufgaben-Hinweise übernimmt das Geschichts-Fähnchen.
  - Level-up, Geschenk und Wahlabend warten, bis das Gespräch fertig ist.
- **Porträts neu:** Alfons (grauer Anzug, grüne Schützenkrawatte, Amtskette), Gisela Vornholt, Ludger Averbeck.
- **Geschichte:**
  - Fähnchen unter den Tagesaufgaben: „Kapitel N – Titel“, Aufgabe, Fortschritt (`GAME.story()`).
  - Antippen öffnet die Kapitel-Übersicht: erledigt ✓ / aktuell / „Noch verborgen …“.
- **Säen:** Auf der Karte eines leeren Feldes eine Sortenwahl als Kacheln (Symbol, Name, „gratis“ oder Saatpreis, gesperrt mit Grund). Fenster „Was möchtest du säen?“ als Rückfall.
- **Angel-Pause:** blauer Balken „Wieder in 2 min“ auf der Karte (`view.cooldown`).
- **Schlafen:**
  - Mond-Knopf „Schlafen“ ab 21 Uhr, solange `GAME.canSleep()` ok ist; Kotten-Aktion „Schlafen gehen“.
  - Bei `'sleep'` Abblende Nachthimmel „Gute Nacht!“ → Morgen „Guten Morgen!“.
- **Dorfprojekte (Bäckerei, „Linde“):** Fenster mit Beschreibung, Waren abgeliefert/nötig (und im Lager), Taler, Bauzeit, „Abliefern“ (`projectGive`), Bauphase und „Geschafft!“.
- **Rathaus:**
  - Ohne Wahl: Alfons mit Grund und Bedingungen.
  - **Wahl (12.8):**
    - „Kandidieren“ mit Vorstellung der Gegenkandidaten (Porträt, Rolle, Programm).
    - 6 Vorhaben-Karten (Symbol, Beschreibung, Fans als Porträts, Schwierigkeit), genau 2 wählen.
    - Wahlkampf mit Tagen bis zur Wahl, Umfrage-Balken mit Porträts und dein Programm.
    - „Zum Wahlabend“: Auszählung mit wachsenden Balken und Zahlen, dann Sieg/Niederlage (bei Sieg Konfetti und „Ins Rathaus“).
    - Amtszeit: „noch 8 Monate und 5 Tage“ (12.9, aus `CORE.MDAYS`) mit Jahreszeiten-Balken und Versprechen samt Fortschritt.
    - Andere Amtszeit: wer gewonnen hat und wann neu gewählt wird.
  - Investitionen: Kosten, Wirkung, Bauzeit, Fortschritt, Fertig, gesperrt mit Grund.
- **Karte:** Reiseziel Dorf (eigene Illustration). Wald ↔ Dorf wird automatisch über den Hof eingereiht. Wolken-Text „Auf nach Hövelkamp“.

### Hinweise an andere Rollen
- **GAME:**
  - `electionVote` liefert bei Gleichstand `winner:'du'` mit `won:false`. Die UI richtet sich nach `won`, bitte `winner` dann auf den Gegner setzen.
  - `fremd.effect` ist ein Objekt; die UI zeigt nur `effect.text`, falls vorhanden.
- **CHARS:** Im Bearbeiten-Modus soll Tippen auf den Boden die Figur nicht loslaufen lassen. Bitte `UI.state.edit` (oder `UI.busy()`) prüfen.
- UI-Status: `UI.state` hat zusätzlich `edit` und `placing`; dazu `UI.edit(bool)`, `UI.buy(key)`, `UI.move(id)`.
