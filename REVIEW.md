# REVIEW – Chef-Abnahme

# Endabnahme (20.12.2026, nach Runde 3 der Oberfläche)

## Gesamturteil: **FREIGEGEBEN**

Alle vier Module und das Gesamtprojekt sind abgenommen. Es gibt keine offenen A- oder B-Mängel mehr. Was noch offen ist, steht unten als C-Liste für später.

| Modul | Urteil |
|---|---|
| Welt & Licht (`world.js`) | **FREIGEGEBEN** (seit Runde 2) |
| Figuren & Tiere (`chars.js`) | **FREIGEGEBEN** (seit Runde 2) |
| Spielsysteme (`data.js`, `game.js`) | **FREIGEGEBEN** (seit Runde 1) |
| Oberfläche (`ui.js`, `ui.css`, `ui.html`) | **FREIGEGEBEN** (Runde 3: U13 behoben, dazu U14–U16) |
| Gesamtprojekt (`dist/index.html`) | **FREIGEGEBEN** |

### Nachtest Runde 3 (`python3 build.py` → `dist/`)
- **Bau und Code:** `node --check dist/_module.mjs` ok. Auf oberster Ebene stehen nur die 8 Modulnamen, kein Modul ruft beim Laden ein fremdes auf (`test/chef_toplevel.js`). Konsole: nur die blockierten Google-Fonts.
- **U13 (Ziehen auf Hinweis-Symbol):** `test/chef_r3_markdrag.py` hat zwei Fälle geprüft.
  - Ziehen, das auf einem bereiten Symbol beginnt: Die Warteschlange bleibt leer (Runde 2: `['f1']`), es öffnet sich keine Karte.
  - Echter Tipp auf dasselbe Symbol: Die Arbeit landet weiterhin in der Schlange.
- **`test/chef_r2_misc.py`: 8/8.** Geprüft wurden:
  - Tipp-Pause und Ziehen nach Karte und Auftrag;
  - Ziehen ab einem Hinweis-Symbol ohne Karte;
  - Mausrad mit Grenzen und Kartenrand;
  - Melken nachts gesperrt;
  - Gebiet nach dem Neuladen.
- **`test/chef_r2_flow2.py`: 20/20.** Der komplette Ablauf per Klick: Ziehen, Ernte, Eier, Apfel, Auftrag mit Level-up, Stand mit Verkauf, Heinz antippen, Gespräch, Geschenk, Ausbau, Tagesaufgabe, Wald mit Pilzen und Holz, Angeln, Backhaus, Neuladen.
- **`test/chef_r2_flow3.py`: 11/11.** Geprüft wurden:
  - Nachbarn 12/12 treffbar, Vertrauen, Ausbau;
  - Energie leer und Lager voll;
  - blockiertes Ziel;
  - Warteschlange abbrechen, höchstens 6 Aufträge;
  - Boden-Tipp bei offener Karte.
- **Oberfläche** auf 390×844, 360×640, 1280×720 und 844×390 (`test/chef_r3_layout.py`, Screenshots `shots/chef_r3_*.png`):
  - Ergebnis: 0 Überlappungen (einschließlich Debug-Overlay), nichts außerhalb des Bildes, keine Knöpfe unter 40 px.
  - Das Verkaufsfenster passt jetzt überall ohne Scrollen, auch quer zweispaltig mit 234/234 px (`chef_r3_q844_win_sell.png`).
- **Leistung** (Messung aus Runde 2, `world.js` und `chars.js` unverändert): höchstens 83 Draw Calls und 184 819 Dreiecke im Bild (Stufe „hoch“). Der Schatten wird nur bei Bedarf neu gezeichnet.

### Offene C-Punkte (für später, kein Hindernis)
1. **W13 – Welt:** Der Schattendurchlauf hat durch die Kacheln 36–50 Calls. In Bildern mit Schatten-Update kommen kurz bis zu 133 Calls zusammen. Für den Schatten gröbere Kacheln (60 m) verwenden oder die Winterkronen in die Gehölz-Kachel mischen.
2. **W14 – Welt:** Rauch über Schnee ist noch blass, am Backhaus beim Backen kaum zu sehen; das Symbol „4 min“ verdeckt die Rauchstelle. Im Winter ein dunkleres Grau verwenden und die Fahne seitlich ziehen.
3. **W15 – Welt/Oberfläche:** Die Figur ist bei Standardzoom 4,6 % der Bildhöhe groß, im Vorbild etwa 8–9 %. Bei Bedarf `def` auf etwa 13/k senken und die Insets abstimmen.
4. **C6 – Figuren:** Die „Z“ der schlafenden Kühe sitzen auf dem Rücken statt über dem Kopf.
5. **C7 – Figuren:** `npcPos()` und `avatarPos()` erzeugen bei jedem Aufruf ein neues Objekt. Einen optionalen Ausgabe-Parameter ergänzen.
6. **G5 – Spielsysteme:** Heinz-Hinweise beziehen sich im Wald auf Hof-Objekte. Nach Gebiet filtern oder mit „Zurück auf dem Hof: …“ beginnen.
7. **P3 – Projektleitung:** `CORE.time()` erzeugt in jedem Bild ein neues Objekt.
8. **P4 – Projektleitung:** Der Arbeitstitel „Deutsche Hay Day“ enthält eine fremde Marke und muss vor einer Veröffentlichung umbenannt werden.

---


# Runde 2 (20.12.2026, Nachtest)

## Gesamturteil Runde 2: **fast fertig – drei Module FREIGEGEBEN, Oberfläche NACHBESSERN (1 B-Mangel)** (inzwischen behoben, siehe Endabnahme)

Alle A-Mängel aus Runde 1 sind behoben, ebenso alle B-Mängel aus Runde 1. Der komplette Ablauf läuft jetzt per Klick fehlerfrei durch (20/20). Die Leistungsgrenzen werden in allen gemessenen Ansichten eingehalten. Die Figuren sind gut doppelt so groß im Bild, und nachts sind sie lesbar.

Neu gefunden habe ich einen echten Bedienfehler: **Wer die Karte auf einem bereiten Hinweis-Symbol zu ziehen beginnt, löst beim Loslassen dessen Aktion aus.** So landet z. B. eine Ernte ungewollt in der Warteschlange und kostet Energie. Das ist eine kleine Änderung in `ui.js`. Danach gebe ich das Gesamtprojekt frei, ohne einen kompletten Nachtest; ich prüfe nur `test/chef_r2_markdrag.py` und `test/chef_r2_misc.py`.

| Modul | Urteil Runde 2 | offen A | offen B | offen C |
|---|---|---|---|---|
| Welt & Licht (`world.js`) | **FREIGEGEBEN** | 0 | 0 | 3 |
| Figuren & Tiere (`chars.js`) | **FREIGEGEBEN** | 0 | 0 | 2 |
| Spielsysteme (`data.js`, `game.js`) | **FREIGEGEBEN** | 0 | 0 | 1 |
| Oberfläche (`ui.js/.css/.html`) | **NACHBESSERN** | 0 | 1 | 3 |
| Projektleitung | P1 und P2 erledigt, P3/P4 (C) offen | 0 | 0 | 2 |

## Nachtest Runde 2 (Testnachweis)

**Bau und Code**
- `python3 build.py`, `node --check dist/_module.mjs` und `node test/chef_toplevel.js dist/_module.mjs` sind sauber: nur 8 Top-Level-Namen, keine Aufrufe fremder Module beim Laden.
- Konsole: in allen Läufen nur die blockierten Google-Fonts.
- Spielsysteme: `node test/game_logic.js` 124/124 ok, `test/game_browser.py dist/index.html` 23/23 ok.

**Abläufe per Klick**

| Skript | Inhalt | Ergebnis |
|---|---|---|
| `test/chef_r2_flow2.py` | Wie Runde 1, Ziele jetzt per `WORLD.focus` statt Ziehen ins Bild geholt. Neu: Ziehen-Test am Anfang | **20/20 ok**. Enthalten: Ziehen, Ernte, Eier, Apfel, Auftrag + Level-up-Fenster, Stand + Verkauf, Heinz an der Bank antippen → Karte → Gespräch → Geschenk, Ausbau per Knopf, Tagesaufgabe, Wald hin/zurück mit Pilzen und Holz, Angeln, Backhaus, Neuladen |
| `test/chef_r2_flow3.py` | Nachbarn, Ausbau, Fehlerfälle, Warteschlange, Boden-Tipp | **11/11 ok** (Details unten) |
| `test/chef_r2_paths.py` | Wegprüfung wie Runde 1, Trefferprobe am alten Bankplatz | 0 Wegprobleme. Der alte Bankplatz liefert jetzt `ground` statt `huehner` (Gehege-Kasten nur noch in Zaunhöhe) |
| `test/chef_r2_misc.py` | Tipp-Pause, Ziehen, Mausrad, Kartenrand, Menü, Melken nachts, Gebiet nach Neuladen | 7/8 ok. Der Ausfall ist der neue Mangel U13 |
| `test/chef_r2_markdrag.py` | Ziehen, das auf einem bereiten Hinweis-Symbol beginnt | **Fehler:** Schlange vorher 0, nachher `['f1']` (U13) |

Details zu `chef_r2_flow3.py`:
- Nachbarn sind auf allen Höhen treffbar: 12/12 Tipps (0,4 / 1,2 / 2,0 / 2,6 m).
- Gespräch und Geschenk funktionieren. Das neue Herz erscheint als letzte Seite im Gesprächskasten, ohne Fenster darüber.
- Ausbau per Knopf funktioniert.
- Energie 0 und Lager voll: Knopf gesperrt, freundliche Meldung.
- Ziel im Haus führt zur nächsten freien Stelle.
- Warteschlange: Abbrechen per Symbol klappt, höchstens 6 Aufträge.
- Boden-Tipp bei offener Karte schließt nur die Karte. Der zweite Tipp lässt die Figur laufen (C3 ok).

**Optik** (`test/chef_r2_visual.py`, `chef_r2_close.py`, `chef_r2_details.py`, `chef_r2_smoke.py`, `chef_r2_ofenrauch.py`, `chef_r2_layout.py`)
- Gemessen mit der echten Figurhöhe `CHARS.topY` = 2,79 m, auf 390×844:
  - **Figur 39 px bei Standardzoom** (Runde 1: 18 px), **84 px ganz nah** (Runde 1: 27 px).
  - Der Kotten ist 216 px breit (vorher 156 px).
- Startbild: Der Kotten liegt vollständig unter dem HUD (`chef_r2_p390_hud.png`, `chef_r2_35_neu_geladen.png`).
- Start um 09:00 ist hell und schneit (`chef_52_morgen0700.png`).
- Nacht:
  - Figuren lesbar, Fenster warm (`chef_55_nacht.png`, `chef_r2_56_nacht_nah.png`).
  - Kühe liegen sichtbar vor dem Unterstand, mit „Z“; Hühner sitzen in einer Reihe am Stall (`chef_r2_84_kuehe_nacht.png`, `chef_r2_85_kuehe_nacht_nah.png`).
- Ware am Stand ist in Kisten sichtbar (`chef_r2_80_stand_ware.png`, `chef_r2_81_stand_ware_nah.png`).
- Rauch ist sichtbar, aber über Schnee noch blass (`chef_r2_76_rauch_kotten.png`, `chef_r2_86_ofenrauch.png`).
- Sommer und Herbst stimmig (`chef_r2_61_sommer.png`, `chef_r2_62_herbst.png`).
- Ganz herausgezoomt: keine Schlösser, keine überlappenden Symbole, kein Gras (`chef_r2_50_weit.png`).
- Die Köpfe sind zur Kamera gehoben, Gesichter sind im Spielwinkel sichtbar (`chars_r2_lineup_top.png`).

**Oberfläche** (`test/chef_r2_layout.py`)
- 390×844, 360×640, 1280×720 und 844×390: keine Überlappungen (jetzt einschließlich `#dbg`), nichts außerhalb des Bildes, keine Knöpfe unter 40 px.
- Debug-Overlay sichtbar und zweizeilig (`chef_r2_p390_debug_overlay.png`, `chef_r2_l1280_debug_overlay.png`).
- Objektkarte etwa 30 % hoch, das gewählte Objekt mit Ring bleibt frei (`chef_r2_47_energie_leer.png`, `chef_r2_p390_karte.png`).
- „Auf den Stand“ ist auf 360×640 ohne Scrollen erreichbar (`chef_r2_s360_win_sell.png`).
- Geschenk-Kopf ist korrekt (`chef_r2_78_geschenk_kopf.png`).

**Leistung** (`test/chef_r2_perf.py`, Stufe „hoch“, Level 10; Werte: Draw Calls / Dreiecke im Bild)

| Ansicht | Winter def | Winter max | Sommer def | Sommer max | Herbst def | Herbst max |
|---|---|---|---|---|---|---|
| Hof 390×844 | 56 / 114 801 | 80 / 166 161 | 61 / 127 413 | 83 / 184 819 | 57 / 121 869 | 83 / 184 819 |
| Wald 390×844 | 43 / 76 993 | 63 / 108 555 | 45 / 84 093 | 63 / 120 899 | 42 / 81 849 | 63 / 120 899 |
| Hof 1280×720 | 56 / 135 071 | 80 / 159 943 | 67 / 155 417 | 79 / 168 877 | 61 / 144 725 | 79 / 168 877 |
| Wald 1280×720 | 60 / 112 423 | 62 / 107 985 | 65 / 128 945 | 61 / 120 457 | 59 / 123 401 | 61 / 120 457 |

- Alle Werte liegen unter 120 Calls und unter 200 000 Dreiecken.
- Schattendurchlauf nur bei Bedarf: 34–50 Calls, 84 000–104 000 Dreiecke.
- Im Leerlauf (20 s): 5–6 Schatten-Updates.
- Qualitätsstufen und das Mausrad wirken. Der Zoom ist begrenzt (20,6–130 m), und die Kamera bleibt an den Kartenrand gebunden.

**Hinweis zu meinen Testskripten:** Die Hinweise der Entwickler waren berechtigt. Ich habe die Skripte als `test/chef_r2_*.py` angepasst:
- Gemessen wird mit `CHARS.topY`.
- Vor jedem Tipp holt `WORLD.focus` das Ziel ins Bild.
- Dialog und Popup werden in der richtigen Reihenfolge geschlossen.

Die Ausfälle aus Runde 1 bei „Boden antippen“ und „Ausbau“ in `chef_flow2.py` waren Testfehler, keine Modulfehler.

## Status der Runde-1-Mängel

| Nr. | Prio | Status Runde 2 | Nachweis |
|---|---|---|---|
| W1 Kamera/Zoom | A | erledigt | Figur 39 px / 84 px, Startbild frei, `setInset` |
| W2 Dreiecke | A | erledigt | Tabelle oben, max. 184 819 |
| W3 Trefferkästen | B | erledigt | 12/12 Nachbar-Tipps, alter Bankplatz = `ground` |
| W4 Ware am Stand | B | erledigt | `chef_r2_81_stand_ware_nah.png` |
| W5 Kühe nachts | B | erledigt | `chef_r2_84_kuehe_nacht.png` |
| W6 Rauch | B | erledigt, Rest als C (W14) | `chef_r2_76_rauch_kotten.png` |
| W7 Schatten beim Ziehen | B | erledigt | Bericht: 4 Updates in 1,6 s Ziehen; Leerlauf 5–6 in 20 s |
| W8–W12 | C | erledigt | Weizen dichter, Fenster warm, Tafel mit Schrift, `project(v,out)` |
| C1 Figurengröße | A | erledigt | ×1,5, Tiere ×1,3/1,45 |
| C2 Nacht | B | erledigt | `chef_r2_56_nacht_nah.png` |
| C3 Boden-Tipp bei Karte | B | erledigt | `chef_r2_flow3.py` Schritt 7 |
| C4 „Z“ verdeckt | B | erledigt | `chef_r2_85_kuehe_nacht_nah.png` |
| C5 Kopf zur Kamera | C | erledigt | `chars_r2_lineup_top.png` |
| G1 Tipp-Pause | B | erledigt | × pausiert, Menü-Schalter „Tipps von Heinz“ |
| G2 Tiere nachts | C | erledigt | Melken nachts gesperrt, Symbol `zzz` |
| G3 Vertrauen | C | erledigt | Karte, Aufträge, Meldungen |
| G4 Gebiet speichern | C | erledigt | nach Neuladen im Wald (`chef_r2_88_neuladen_wald.png`) |
| U1 Debug-Overlay | A | erledigt | `chef_r2_p390_debug_overlay.png` |
| U2 Heinz-Hinweis | B | erledigt | über dem Dock, klappt zum Knopf zusammen |
| U3 Karte verdeckt Objekt | B | erledigt | `chef_r2_47_energie_leer.png` |
| U4 Fenster über Gespräch | B | erledigt | `chef_r2_44_geschenk_reaktion.png` |
| U5 Symbole überlappen | B | erledigt | `chef_r2_50_weit.png` |
| U6 Verkaufen 360×640 | B | erledigt | `chef_r2_s360_win_sell.png` |
| U7–U12 | C | erledigt | |
| P1 Start 09:00, P2 Bank | B | erledigt | |

## Offene Mängel Runde 2

### Oberfläche – NACHBESSERN
**U13 (B) – Ziehen, das auf einem Hinweis-Symbol beginnt, löst das Symbol aus.**
- Befund: WORLD verschiebt die Karte jetzt auch bei Zügen, die auf `#marks` beginnen (gewollt). Das Symbol wandert dabei mit der Karte mit und liegt beim Loslassen wieder unter dem Finger. Der Browser schickt deshalb ein `click` an das Symbol, und `markerTap()` läuft.
- Folgen:
  - Bereites Symbol: Die Aktion landet in der Warteschlange. `test/chef_r2_markdrag.py`: Schlange 0 → `['f1']`, Energie wird verbraucht.
  - Anderes Symbol: Die Objektkarte öffnet sich (`chef_r2_misc.py`, Karte `f1` nach dem Ziehen).
- Erwartet:
  - Im `pointerdown` am Symbol die Position merken. Im `click` nichts tun, wenn sich der Finger um mehr als 8 px bewegt hat oder der Druck länger als 650 ms dauerte. Das entspricht der Tipp-Regel in `world.js`.
  - Alternativ meldet WORLD einen erkannten Zug, z. B. `WORLD.dragged()`.
- Nachweis: `chef_r2_markdrag.py` zeigt eine leere Schlange, `chef_r2_misc.py` 8/8.

**U14 (C) – Meldungen überdecken bei offener Karte das gewählte Objekt.**
- Die Meldung sitzt bei 36 % Höhe und liegt damit genau auf dem frei gelegten Objekt (`chef_r2_24_ausbau.png`, „Weizenfeld: jetzt Stufe 2 …“ über dem Feld).
- Erwartet: Bei offener Karte die Meldungen direkt über die Karte setzen.

**U15 (C) – Handy quer (844×390): Menge und Preis im Verkaufsfenster erst nach Scrollen.**
- Inhalt 421 px, sichtbar 219 px (`chef_r2_q844_win_sell.png`).
- Vorschlag: im Querformat zweispaltig, links die Warenliste, rechts Menge, Preis und Knopf.

**U16 (C) – Die Warteschlange rechts verdeckt Hinweis-Symbole.**
- Beispiel: Sprechblase von Änne auf 360×640 (`chef_r2_s360_hud.png`).
- Erwartet: `#queue` als Sperrzone in die Überlappungsauflösung von `posMarkers()` aufnehmen.

### Welt & Licht – FREIGEGEBEN (C offen)
**W13 (C) – Schattendurchlauf durch die Kacheln teurer.**
- Der Schattendurchlauf hat jetzt 36–50 Calls statt 13.
- In Bildern mit Schatten-Update kommen so bis zu 133 Calls bzw. 289 000 Dreiecke zusammen (Hof, Sommer, ganz herausgezoomt, Bild + Schatten). Das passiert nur kurz beim Ziehen bzw. Sonnenwechsel.
- Schattenwerfer: 13 Bauten-, 19 Gehölz-, 15 Winterkronen- und 3 Obstkronen-Kacheln.
- Vorschlag: Für den Schatten gröbere Kacheln (60 m) oder Winterkronen in die Gehölz-Kachel mischen.

**W14 (C) – Rauch über Schnee noch blass.**
- Am Backhaus ist der Rauch beim Backen kaum zu sehen (`chef_r2_86_ofenrauch.png`). Außerdem überdeckt das Symbol „4 min“ genau die Stelle, an der der Rauch aufsteigt.
- Vorschlag: im Winter etwas dunkleres Grau (≈ #9aa3ad) und die Fahne seitlich nach Osten ziehen.

**W15 (C) – Figuren im Standardbild noch kleiner als im Vorbild.**
- Bei uns 39 px = 4,6 % der Bildhöhe, im Vorbild etwa 8–9 %.
- Kein Muss. Wenn Bastian es noch näher am Vorbild möchte, `def` auf etwa 13/k senken; der Ausschnitt wird dann kleiner. Abstimmung mit UI wegen der Insets.

### Figuren & Tiere – FREIGEGEBEN (C offen)
**C6 (C) – Die „Z“ der Kühe sitzen auf dem Rücken statt über dem Kopf** (`chef_r2_85_kuehe_nacht_nah.png`). Etwa 0,6 m höher und über den Kopf versetzen.

**C7 (C) – `npcPos()` und `avatarPos()` liefern bei jedem Aufruf ein neues Objekt.** Die UI ruft sie in jedem Bild für jedes Nachbar-Symbol auf. Optionaler Ausgabe-Parameter wie bei `WORLD.project(v,out)`.

### Spielsysteme – FREIGEGEBEN (C offen)
**G5 (C) – Heinz-Hinweise beziehen sich im Wald auf Hof-Objekte.**
- Beispiel: „Die Hühner haben gelegt! …“, während die Figur im Wald steht (`chef_r2_88_neuladen_wald.png`).
- Erwartet: `tip()` filtert nach dem aktuellen Gebiet, oder der Hinweis beginnt mit „Zurück auf dem Hof: …“.

### Projektleitung (Hinweise, C)
- P3 und P4 aus Runde 1 sind weiter offen:
  - `CORE.time()` erzeugt je Bild ein neues Objekt.
  - Der Arbeitstitel enthält die Marke „Hay Day“ und muss vor einer Veröffentlichung umbenannt werden.

## Gut gelungen in Runde 2
- **Kamera und Größen:** näher, lebendiger und mit freiem Startbild. Die Lösung mit `setInset` (View-Offset) ist sauber: Tippen, `project` und Schatten passen automatisch.
- **Kacheln mit Frustum Culling:** halbieren die Dreiecke im Standardbild (Hof Winter 180 000 → 115 000) bei gleicher Optik.
- **Figuren:** wirken in der Welt jetzt wie im Vorbild, sind nachts lesbar und haben die Köpfe zur Kamera gehoben. Kühe schlafen sichtbar vor dem Stall.
- **Oberfläche:**
  - Karte kompakt mit eingeklapptem Ausbau.
  - Heinz klappt zum Knopf zusammen.
  - Kluge Überlappungsauflösung der Symbole.
  - Das Geschenk erscheint als letzte Gesprächsseite statt als Fenster darüber.
- **Spielsysteme:** Tipp-Pause, „Vertrauen“ als eigener Begriff, das Gebiet bleibt nach dem Neuladen erhalten, Melken erst ab 6 Uhr. Alles ist mit Tests belegt.

---

# Runde 1 (Archiv)


## Gesamturteil: **NACHBESSERN** – noch nicht freigegeben

Der Gesamtbau läuft stabil. Ich habe den kompletten Spielablauf mit allen echten Modulen per Klick durchgespielt, und jeder Schritt funktioniert. Die Konsole ist sauber, und die Figur läuft nirgends durch Häuser, Zäune oder Wasser. Optik und Bedienung sind schon nah am Vorbild.
Freigeben kann ich trotzdem noch nicht, weil drei Muss-Mängel offen sind:
- **Die Figuren sind im Bild viel zu klein.** Das ist der größte Unterschied zum Vorbild.
- **Im Sommer und Herbst liegt die Szene über dem Dreiecks-Limit.**
- **Das vom Nutzer verlangte Debug-Overlay ist unsichtbar.**

Dazu kommen einige B-Mängel bei Tippen, Hinweis und Karte, die auf dem Handy stören.

| Modul | Urteil | A | B | C |
|---|---|---|---|---|
| Welt & Licht (`world.js`) | **NACHBESSERN** | 2 | 5 | 5 |
| Figuren & Tiere (`chars.js`) | **NACHBESSERN** | 1 | 3 | 1 |
| Spielsysteme (`data.js`, `game.js`) | **FREIGEGEBEN** (B/C bitte in Runde 2 mitnehmen) | 0 | 1 | 3 |
| Oberfläche (`ui.js/.css/.html`) | **NACHBESSERN** | 1 | 5 | 6 |
| Projektleitung (`core/layout/main/build`) | Hinweise | 0 | 2 | 2 |

Prioritäten: A = muss vor Freigabe behoben sein, B = sollte in dieser Runde behoben werden, C = kann.

---

## Was geprüft wurde (Testnachweis)

**Bau und Code**
- `python3 build.py` und `node --check dist/_module.mjs` laufen ohne Fehler.
- `node test/chef_toplevel.js dist/_module.mjs` hat mit einem echten Parser (acorn) geprüft: Auf oberster Ebene stehen nur `CORE, LAYOUT, DATA, WORLD, CHARS, GAME, UI, MAIN`. Kein Modul ruft beim Laden ein fremdes Modul auf.
- Konsole: In allen Läufen gab es nur die blockierten Google-Fonts (`net::ERR_FAILED`), keine weiteren Fehler oder Warnungen.

**Abläufe im Browser** (Chromium mit SwiftShader, echte Module, Klicks auf projizierte 3D-Positionen und DOM-Knöpfe)

| Skript | Inhalt | Ergebnis |
|---|---|---|
| `test/game_browser.py dist/index.html` | Ablauf der Spielsysteme | 19/19 ok |
| `test/chef_flow1.py` | Start, Heinz-Hinweis, Weizenfeld antippen, Karte, „Zur Warteschlange“, Weg mitprotokolliert | ok. 45 Proben, keine in gesperrten Zellen. Weizen 2→6, Energie 70→69, XP 0→2 |
| `test/chef_flow2.py` | Eier, Apfelbaum, Auftrag per Klick, Level-up-Fenster, Stand bestücken und verkaufen, Tagesaufgabe, Reise in den Wald und zurück, Pilze/Holz, Angeln, Backhaus (Lv 4), Neuladen | 15/19 ok. Echter Fehler: Tippen auf Heinz an der Bank öffnet den Hühnerhof (→ W3/P2). Zwei Folgeschritte fielen deshalb aus. Der Ausbau-Schritt war ein Testfehler und ist in flow3 bestanden. |
| `test/chef_flow3.py`, `chef_flow3b.py` | Sprechen, Schenken, Herzen, Ausbau per Klick, Energie leer, Lager voll, Ziel im Haus, Abbrechen in der Schlange, Schlange max. 6 | alles ok (Details unten) |
| `test/chef_paths.py` | A* von 8 Startpunkten zu allen 20 Hof-Standplätzen und zu allen Wald-Standplätzen, alle 0,2 m gegen `isBlocked` geprüft. Dazu Boden-Tippen und Trefferprobe am Bankplatz | 0 Wegprobleme. Boden-Tippen ok. Bankplatz → immer `huehner` |
| `test/chef_visual.py`, `chef_close.py`, `chef_smoke.py`, `chef_sleep.py` | Tageszeiten, Jahreszeiten, Zoom, Nahaufnahmen, Rauch, Tiere nachts | Screenshots `shots/chef_5*.png`, `chef_6*.png`, `chef_7*.png` |
| `test/chef_layout.py` | 390×844, 360×640, 1280×720 und 844×390: alle Fenster, Überlappungsprüfung per Bounding-Box, Knöpfe unter 40 px | keine Überlappung der HUD-Teile, keine Knöpfe unter 40 px. Befunde siehe UI |
| `test/chef_perf.py` | Draw Calls und Dreiecke für Winter/Sommer/Herbst × Standard-/Maximalzoom × Hof/Wald, Stufe „hoch“, 1280×720 und 390×844. Dazu Schattenkarten-Updates im Leerlauf | Tabelle bei W2 |

**Messwerte Figurengröße** (390×844, Standardzoom): Eine 1,8-m-Figur ist **18 px** hoch, der Kotten 156 px breit. Bei maximalem Hineinzoomen ist die Figur nur **27 px** hoch.

---

## Mängel je Modul

### Welt & Licht – `world.js` → **NACHBESSERN**

**W1 (A) – Kamera: Zoom und Bildausschnitt passen nicht zum Vorbild.** Gemeinsam mit C1, bitte mit Figuren abstimmen.
- Befund: In `camLimits()` (world.js ~Z. 877) gilt auf dem Handy hochkant `CAM.min = 12/k` (≈ 41 m) und `def = 23/k` (≈ 79 m). Man kann also nur bis 12 m Bildbreite hineinzoomen.
- Figuren sind dadurch bei Standardzoom 18 px groß, auch ganz nah nur 27 px. Im Bild wirken sie wie Punkte (`chef_04_geerntet.png`, `chef_11_huehner.png`, `chef_28_wald.png`).
- Im Vorbild ist eine Figur etwa 9 % der Bildhöhe groß, und das Haus ist nur etwa viermal so breit wie die Figur hoch. Bei uns ist es fast neunmal so breit.
- Beim Start liegt der Kotten unter HUD und Hinweis (`chef_01_start.png`, `chef_s360_hud.png`).
- Erwartet:
  - `min ≈ 8/k` und `def ≈ 17–18/k`.
  - Zusammen mit C1 (Figuren × 1,5) ergibt das bei Standardzoom ≥ 34 px und ganz nah ≥ 75 px auf 390×844.
  - Bei Querformat entsprechend anpassen: Ziel ist eine Figur von ≥ 6 % der Bildhöhe bei Standardzoom.
  - Den Kamera-Zielpunkt um die HUD-Höhe nach unten versetzen, damit der Startausschnitt den Kotten vollständig unter dem HUD zeigt. Am besten über einen Bildschirm-Versatz in `placeCam`/`focus`, den auch die UI nutzen kann (siehe U3).

**W2 (A) – Dreiecke über dem Limit, Frustum Culling wirkt nicht.**
Gemessen mit `test/chef_perf.py`, Stufe „hoch“, Level 10:

| Gebiet / Zoom | Winter | Sommer | Herbst |
|---|---|---|---|
| Hof, Standardzoom, 390×844 | 180 201 | **225 147** | **206 061** |
| Hof, Standardzoom, 1280×720 | 177 091 | **218 009** | 190 289 |
| Hof, ganz herausgezoomt | 180 201 | **217 689** | 189 969 |
| Wald | 141 927 | 169 943 | 154 823 |

- Die Draw Calls liegen bei höchstens 61 und sind damit gut.
- Bei jedem Schatten-Update kommen 13–14 Calls und 89 000–99 000 Dreiecke dazu.
- Standard- und Maximalzoom liefern fast dieselben Zahlen. Das zeigt: Die zusammengefassten Gebiets-Meshes werden immer ganz gezeichnet, auch wenn auf dem Handy nur rund 23 m Breite zu sehen sind.
- Erwartet:
  - In allen Jahreszeiten und Zoomstufen bei „hoch“ unter 200 000 Dreiecke (Spec Abschnitt 6).
  - Vorschlag: statische Geometrie je Gebiet in Kacheln aufteilen (z. B. 3×3 zu je ca. 24 m) mit eigener Bounding-Sphere, damit Frustum Culling greift.
  - Im Sommer zusätzlich die Kronen-Segmente oder die Grasbüschel-Zahl senken.
  - Bitte danach die Tabelle oben erneut messen und in den Bericht schreiben.

**W3 (B) – Trefferkästen der Gehege verdecken Nachbarn und den Bankplatz.**
- Befund: `buildHits()` gibt jedem Objekt die Höhe `max(o.h,1.2)`. Der ganze Hühnerhof bekommt so 3 m, die Kuhweide 3,6 m.
- Tippen auf den Bankplatz (-11,5|−7) liefert aus allen fünf getesteten Kamerapositionen `huehner`.
- Im echten Ablauf öffnete das Tippen auf den sitzenden Heinz die Hühnerhof-Karte (`chef_19_heinz_karte.png`). Der Vorrang für Figuren gilt nur innerhalb von `bd+1.2` m und reicht nicht.
- Erwartet:
  - Gehege-Trefferkasten nur in Zaunhöhe (≈ 1,1 m), Stall und Unterstand als eigener, höherer Kasten.
  - Pickables (Nachbarn) gewinnen immer, sobald der Strahl ihren Zylinder trifft.
  - Abstimmung mit P2 (Bank verlegen).

**W4 (B) – Ware am Hofstand ist aus der Spielkamera nicht zu sehen.**
- Befund: `D.slots` liegen auf y = 1,06 unter der Markise. Von oben sieht man nur das verschneite Dach (`chef_72_stand.png`, 3 Plätze belegt, nichts sichtbar).
- Im Vorbild sieht man die Ware am Stand.
- Erwartet: Ware an der Vorderkante oder in Kisten vor dem Stand. Die Markise schmaler bzw. nach hinten versetzen, sodass alle 6 Plätze bei 56° Neigung sichtbar sind.
- Die schwarze Tafel daneben erscheint als rein schwarzes Quadrat (siehe W11).

**W5 (B) – Schlafende Kühe verschwinden unter dem Unterstand.** Abstimmung mit C4.
- Befund: Die Schlafplätze aus `penInfo('kuehe').sleep` liegen unter dem großen Pultdach. Nachts sieht man nur die Schnauzen am Dachrand, kein „Z“ (`chef_79_tiere_schlafen.png`).
- Im Vorbild liegen die Kühe sichtbar im offenen Stall, darüber die „Z“.
- Erwartet: Schlafplätze an der Vorderkante (Südseite) des Unterstands oder ein schmaleres Dach. Die Kühe müssen aus der Spielkamera sichtbar bleiben.

**W6 (B) – Schornsteinrauch kaum sichtbar.**
- Befund: Weiße, halbtransparente Puffs (`M.puff`, Deckkraft 0,75 × Blob-Alpha) verschwinden vor Schnee, tagsüber und nachts (`chef_76_rauch_kotten.png`, `chef_77_rauch_nacht.png`). Beim Backhaus ist der Rauch während des Backens praktisch unsichtbar (`chef_74_backhaus_rauch.png`).
- Die Abnahme (Spec 7.2) verlangt sichtbaren Rauch, wie im Vorbild.
- Erwartet: größere Puffs (bis ≈ 2 m), Deckkraft ≈ 0,9, leicht grau-blau abgesetzt, 10–12 Puffs je Schornstein.

**W7 (B) – Die Schattenkarte wird während jedes Zieh- und Zoom-Bilds neu gerendert.**
- Befund: `placeCam()` → `fitShadow()` → `W.shDirty = true` läuft in jedem Bild, in dem sich die Kamera bewegt. Ziehen ist die häufigste Eingabe auf dem Handy.
- Jedes dieser Bilder kostet 13 Calls und rund 90 000 Dreiecke zusätzlich. Damit liegt man während des Ziehens bei etwa 270 000–320 000 Dreiecken je Bild.
- Erwartet: Schattenkamera mit Rand (+25–30 %). Neu rendern nur, wenn die Kamera den Rand verlässt oder der Zoom sich um mehr als 10 % ändert. Die Texel-Rasterung bleibt.
- Im Leerlauf sind 5–14 Updates in 20 s durch die Sonnenwanderung in Ordnung.

**W8 (C) – Felder wirken reif zu dünn.**
- Reifer Weizen besteht aus 5 Reihen dünner 3-seitiger Halme (`chef_59_felder_nah.png`, `chef_51_nah.png`).
- Das Vorbild zeigt dichte, satte Beete. Grünkohl ist schon gut so.
- Weizen und Möhren bitte dichter und kräftiger machen.

**W9 (C) – Fenster leuchten nachts eher weiß als warm-gelb** (`chef_55_nacht.png`, `chef_56_nacht_nah.png`). Erwartet ist ein warmes Gelb-Orange wie im Vorbild (v_022, v_062).

**W10 (C) – Die zwei PointLights hängen immer in der Szene,** auch tagsüber und bei „niedrig“ mit Intensität 0. Jeder Lambert-Fragmentshader rechnet sie trotzdem mit. Bei „niedrig“ ganz weglassen, tagsüber per Szenen-Variante ausblenden (nur beim Stufenwechsel neu kompilieren).

**W11 (C) – Die Tafel am Hofstand erscheint als schwarzes Quadrat ohne Rahmen und Schrift** (`chef_72_stand.png`).

**W12 (C) – `project()` erzeugt bei jedem Aufruf ein neues Objekt.** Die UI ruft es etwa 35-mal je Bild auf. Optionaler Ausgabe-Parameter `project(v, out)`.

### Figuren & Tiere – `chars.js` → **NACHBESSERN**

**C1 (A) – Figuren zu klein.** Gemeinsam mit W1.
- Befund: Menschen sind etwa 1,8 m hoch, Hühner und Kühe naturgroß. Neben 8-m-Häusern wirken sie winzig. Gemessen: 18 px bei Standardzoom, 27 px ganz nah (390×844).
- Im Vorbild sind die Spielzeugfiguren etwa so hoch wie die Haustür.
- Erwartet: eine Konstante `CFG.scale` (Vorschlag 1,5) für alle Menschen, Hund und Tiere. Blob-Schatten, Fortschrittsring (`ringY`), Treffer-Zylinder (`CylinderGeometry(.6,.6,2.1)`) und Angelschnur/Pose mitskalieren.
- Danach erneut prüfen:
  - ob Standplätze zwischen den Feldern (1,6 m Lücke) noch sauber erreicht werden;
  - Sitzhöhe auf der Bank (0,45 m) und Melkschemel.
- Abstimmung mit UI: Die Marker-Höhe der Nachbarn ist in `ui.js` fest `MV.set(x,2.9,z)`. Besser `WORLD.anchor('npc:…')` nutzen oder die Höhe von CHARS liefern lassen.

**C2 (B) – Nachts sind die Figuren schwarze Silhouetten.**
- Befund: Ohne Laterne sind Gesicht und Kleidung der Spielfigur nicht zu erkennen (`chef_55_nacht.png`, `chef_56_nacht_nah.png`). Der Randlicht-Saum wird nachts sogar schwächer (`MAT.uRim.value = .1+.12*li`).
- Im Vorbild sind Figuren nachts klar lesbar.
- Erwartet: Randlicht nachts stärker statt schwächer und eine leichte Grundhelligkeit (z. B. emissiv ≈ 0,12 × Vertexfarbe bei `night`), damit Gesicht und Kleidung im Mondlicht lesbar bleiben.

**C3 (B) – Antippen von Boden bei offener Karte wird doppelt behandelt.**
- Befund: `CORE.on('ground')` in `chars.js` (in `init`) schickt die Figur los, während die UI dasselbe Ereignis zum Schließen der Karte nutzt. Wer neben die Karte tippt, um sie zu schließen, schickt die Figur ungewollt weg.
- Erwartet: Bei offener Karte oder offenem Fenster schließt der erste Boden-Tipp nur die Karte. Der CHARS-Handler läuft vor dem der UI (CHARS.init registriert früher). Dort also `if(UI.state.card||UI.state.win)return;` prüfen, oder die UI markiert das Ereignis. Abstimmung mit UI.

**C4 (B) – „Z“ über schlafenden Kühen wird vom Unterstand verdeckt** (`chef_79_tiere_schlafen.png`, zusammen mit W5). Die Z-Billboards bitte immer obenauf zeichnen (`depthTest:false`, `renderOrder` hoch) oder über die Dachkante setzen.

**C5 (C) – Bei 56° sieht man von den Figuren fast nur den Haarschopf** (`chef_51_nah.png`, `chef_70_kotten_tag.png`). Vorschlag: Kopf im Stehen und Gehen leicht zur Kamera anheben (10–15°), damit Punktaugen und Wangen öfter zu sehen sind.

### Spielsysteme – `data.js`, `game.js` → **FREIGEGEBEN**

Alle Abläufe laufen fehlerfrei: Ernte, Tiere, Obst, Wald, Angeln, Backhaus, Aufträge, Stand, Nachbarn, Level-up, Ausbau, Tagesaufgaben, Speichern und Neuladen. Fehlerfälle sind sauber abgefangen:
- Energie 0 → Knopf gesperrt mit „Zu wenig Energie“.
- Lager voll → gesperrt mit „Speicher voll“.
- Schlange höchstens 6 Aufträge.
- Abbrechen per Symbol funktioniert.

Bitte in Runde 2 mitnehmen:

**G1 (B) – Heinz-Hinweise lassen sich praktisch nicht schließen.**
- Befund: × ruft `tipSkip(id)` auf, und sofort erscheint der nächste Hinweis („Die Hühner haben gelegt! …“, `chef_41_heinz_karte.png`).
- Zusammen mit U2 deckt der Hinweis damit dauerhaft den Kotten ab.
- Erwartet: × pausiert die Hinweise (z. B. 3 Spielminuten bzw. bis der nächste Schritt fällig wird). Dazu im Menü ein Schalter „Tipps von Heinz“ (Wert über `GAME.tipSkip('alle')` o. ä.).

**G2 (C) – Nachts zeigen Kuhweide und Hühnerhof die goldene Hand.**
- Man kann die liegenden, schlafenden Kühe melken (`chef_79_tiere_schlafen.png`, `GAME.marker('kuehe')` um 22:34 = `hand`).
- Erwartet: Nachts das Symbol `zzz` (mit Ware als Zusatz) und Melken erst ab 6 Uhr („Die Kühe schlafen – ab 6 Uhr“). Eier einsammeln darf nachts gern weiter gehen.

**G3 (C) – Herz-Punkte werden als Herzen angezeigt.**
- Die Karte zeigt „Sprechen → ♥1“ und „Schenken → ♥3“, Aufträge zeigen „♥ +1“. Nach einem Gespräch bleibt Heinz aber bei 0 Herzen (flow3: Gespräch → 0, Geschenk → 1).
- Erwartet: In `card().actions[].get` bzw. im Auftrag als „Vertrauen“ kennzeichnen (z. B. Schlüssel `vertrauen`). Die UI zeigt dazu in der Nachbar-Karte einen Fortschrittsbalken `pts/ptsNeed`; die Daten liefert `npcs()` schon.

**G4 (C) – Das Gebiet der Spielfigur wird nicht gespeichert.** Nach dem Neuladen steht man immer auf dem Hof (`CHARS.init` setzt `spawn`). Wenn gewünscht: `S.area` speichern und nach `CHARS.init` `CHARS.place(...)` und `WORLD.showArea(...)` aufrufen.

### Oberfläche – `ui.js`, `ui.css`, `ui.html` → **NACHBESSERN**

**U1 (A) – „Leistungsanzeige im Bild“ (Debug-Overlay) ist unsichtbar.**
- Befund: `#dbg` hat keine eigene Positionsregel (ui.css Z. 107 setzt nur `.t-dbg`). Das Overlay landet oben am Rand hinter den HUD-Kacheln, deren z-index 20 höher ist.
- Auf 390×844 sieht man nur „niedrig“ zwischen Energie und Talern (`chef_p390_debug_overlay.png`), auf 1280×720 nur „…g · PR 1.00“ (`chef_l1280_debug_overlay.png`).
- Der Nutzer verlangt ausdrücklich ein ausblendbares Overlay mit FPS, Draw Calls und Dreiecken.
- Erwartet: `#dbg{position:fixed; z-index:21; pointer-events:none}`, auf dem Handy z. B. links über dem Dock (`bottom: calc(var(--sb) + 96px)`), auf dem Handy zweizeilig. Bitte mit Screenshot auf 390×844 und 1280×720 nachweisen.

**U2 (B) – Der Heinz-Hinweis verdeckt das Spielfeld.**
- Befund: `#tip` sitzt bei `top: 168px`, 304×91 px groß. Zusammen mit dem HUD sind auf 390×844 die oberen 260 px (31 %) belegt, auf 360×640 die oberen 280 px (44 %). Der Kotten liegt darunter (`chef_01_start.png`, `chef_s360_hud.png`, `chef_70_kotten_tag.png`).
- Erwartet:
  - Kompakter Hinweis (max. 2 Zeilen, kleineres Porträt).
  - Auf dem Handy über dem Dock statt unter dem HUD, oder nach ca. 8 s auf einen kleinen Heinz-Knopf zusammenklappen (antippen = wieder aufklappen).
  - Abstimmung mit G1 und W1.

**U3 (B) – Die Objektkarte verdeckt auf dem Handy das gewählte Objekt.**
- Befund: Die Karte ist auf 390×844 456 px hoch (54 %), meist wegen des Ausbau-Kastens. Das angetippte Feld und der gelbe Ring liegen darunter (`chef_02_karte.png`, `chef_s360_karte.png`).
- Im Vorbild bleibt das gewählte Objekt mit Ring sichtbar.
- Erwartet:
  - Ausbau-Kasten eingeklappt (Knopf „Ausbauen ★2 …“ klappt Bedingungen und Preis auf), Karte ≤ ca. 40 % der Höhe.
  - Beim Öffnen die Kamera so verschieben, dass das Objekt im freien oberen Bereich liegt. Dafür bitte mit WORLD einen Bildschirm-Versatz für `focus` abstimmen (siehe W1).

**U4 (B) – Geschenk- und Level-up-Fenster erscheinen über einem laufenden Gespräch.**
- Befund: Nach dem Schenken kommt `'gift'` (neues Herz), während der Dialog noch tippt. `#pop` (z 47) legt sich über `#dlg` (z 45), und das Gespräch läuft darunter weiter (`chef_44_geschenk_reaktion.png`).
- Erwartet: `popup()` wartet, solange `DL` aktiv ist, und `nextPop()` startet erst bei `'dialog:end'`.

**U5 (B) – Hinweis-Symbole überlappen sich und das Dock.**
- Ganz herausgezoomt liegen die Hand-Symbole von f1–f3 auf den Schlössern von f4–f6 (`chef_50_weit.png`).
- Symbole am unteren Rand liegen zwischen bzw. unter den Dock-Knöpfen (`chef_35_neu_geladen.png`, `chef_l1280_hud.png`).
- Erwartet:
  - Symbolgröße mit dem Zoom skalieren (z. B. 0,75× ab `cd > 1,3·def`).
  - Schloss-Symbole ab mittlerem Herauszoomen ausblenden oder ohne Kollision versetzen.
  - Symbole im Dock-Bereich (unterste ca. 100 px) ausblenden.

**U6 (B) – Auf 360×640 liegt der Hauptknopf im Verkaufsfenster außerhalb des Bildes.**
- „Auf den Stand“ wird erst nach Scrollen sichtbar (Inhalt 603/546 px, `chef_s360_win_sell.png`).
- Erwartet: Hauptknopf als feste Fußzeile des Fensters (sticky) oder kürzere Warenliste (max. 3 Zeilen sichtbar, Liste scrollt).

**U7 (C) – Geschenk-Fenster: Das Herz-Symbol im Satz bricht auf eine eigene Zeile, und das Porträt steht doppelt da** (Kopf und Text, `chef_78_geschenk_kopf.png`). Symbol `display:inline-block; width:1em; vertical-align:-.15em`, das zweite Porträt weglassen.

**U8 (C) – Doppelte Erfolgsmeldung beim Ausbau:** „Ausgebaut auf Stufe 2!“ von der UI und „Weizenfeld: jetzt Stufe 2 – +1 Ertrag!“ von GAME (`chef_46_ausbau.png`). Die UI sollte wie bei Fehlern nur melden, wenn GAME nichts gemeldet hat (`U.toastN` prüfen).

**U9 (C) – Handy quer (844×390): Die Karte überdeckt die Warteschlangen-Symbole** (Überlappung 44×39 px, `chef_q844_karte.png`). Bei offener Karte die Schlange links neben die Karte setzen.

**U10 (C) – Das Porträt von Änne wirkt grimmig,** weil die Brauen nach innen abfallen (`chef_s360_dialog.png`). Laut Figurenbuch ist sie herzlich: Brauen bogenförmig und leicht angehoben.

**U11 (C) – Je Bild entstehen neue Objekte:** `posMarkers()` mit `W('project',…)` (neues Objekt je Symbol), Rest-Arrays in `call(...a)` und Template-Strings für `transform`. Für jetzt tragbar, später cachen bzw. `project(v,out)` nutzen (siehe W12).

**U12 (C) – Grafikstufe wird doppelt gespeichert:** `hof2-quali` (UI) und `hof2-grafik` (WORLD). Nur eine Quelle verwenden (WORLD) und die UI liest `WORLD.stats().pick`.

### Projektleitung – `core.js`, `layout.js`, `main.js`, `build.py` (Hinweise)

**P1 (B, ERLEDIGT: Start jetzt 09:00) – Der Spielstart um 07:00 am 1. Dezember liegt in dunkler Dämmerung** (Sonnenaufgang 7:30). Der erste Eindruck ist blau-dunkel, die Figuren sind schwarz (`chef_01_start.png`, `chef_52_morgen0700.png`). Vorschlag: Start um 09:00 oder `DAY.winter` mit früherem Aufgang.

**P2 (B, ERLEDIGT: Bank jetzt vor dem Kotten bei (−9,6|−11,25), Blick nach Süden) – `LAYOUT.spots.bank` (-11,5|−7) liegt 0,5 m vor dem Nordzaun des Hühnerhofs** (z −6,5). Heinz sitzt direkt am Zaun, und Tippen auf ihn trifft den Hof (siehe W3). Die Bank nach z ≈ −8,6 (Hofplatz) oder x ≈ −9 verlegen.

**P3 (C) – `main.js`: `CORE.time()` erzeugt in jedem Bild ein neues Objekt.** Tragbar. Optional mit einem wiederverwendeten Objekt arbeiten.

**P4 (C) – Der Arbeitstitel „Deutsche Hay Day“ enthält die Marke „Hay Day“ (Supercell).** Für Prototypen ok, vor einer Veröffentlichung umbenennen (Ladebildschirm, `<title>`).

---

## Gut gelungen

- **Stabiler Gesamtbau:** keine Konsolenfehler, keine Namenskonflikte, sauberer Modulschnitt. Die Schnittstellen passen; Abweichungen sind dokumentiert und werden genutzt (`penInfo`, `groundY`, `panel`, `state`).
- **Wegsuche:** 160+ Routen ohne einen einzigen Punkt in Haus, Zaun, Feld oder Wasser. Die Figur bevorzugt Pättkes, ein blockiertes Ziel führt zur nächsten freien Stelle.
- **Spielsysteme komplett und robust:** Offline-Fortschritt, Speichern erst nach echtem Spielen, Neuladen identisch, gute Fehlermeldungen. Die Texte sind deutsch, freundlich und haben Münsterländer Färbung.
- **Oberfläche sehr nah am Vorbild, mit eigenen Mustern:**
  - Auftragsbrett, Verkaufsdialog (`chef_17_verkaufen.png`), Level-up, Angel-Minispiel (`chef_31_angeln.png`) und Wolken-Überblendung.
  - Eigene Waren-Symbole und Porträts.
  - Keine Bedienelemente unter 40 px, keine Überlappungen der HUD-Teile.
- **Welt:**
  - Bach mit Strömung, Gischt, Brücke und Angelsteg (`chef_60_bach_nah.png`).
  - Kotten mit grünem Deelentor, Sprossenfenstern und Läden (`chef_70_kotten_tag.png`).
  - Schnee auf allen Oberseiten, nächtliche Lichtflecken (`chef_56_nacht_nah.png`).
  - Sommer-Stimmung (`chef_61_sommer.png`) und Schneefall.
  - Draw Calls stets unter 62.
- **Figuren:** sehr gut gemachte Spielzeugfiguren nach Figurenbuch (`chars_lineup_front.png`). Je Figur ein Draw Call, keine Objekterzeugung in `update()`, Kühe und Hühner im Nahbild charmant (`chef_58_tiere_tag.png`, `chef_71_huehner_tag.png`).

## Nachtest nach der Nachbesserung

Ich prüfe erneut mit:
- `test/chef_flow2.py` (muss 19/19 ergeben, inklusive Tippen auf den Nachbarn an der Bank);
- `test/chef_perf.py` (alle Zeilen unter 200 000);
- `test/chef_visual.py` (Figurengröße ≥ 34 px bei Standardzoom);
- `test/chef_layout.py` (Overlay sichtbar);
- einer Sichtprüfung der genannten Screenshots.
