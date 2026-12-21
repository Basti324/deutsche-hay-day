# REPORT – Welt & Licht (`src/world.js`)

Stand: fertig, getestet mit `--real world` (Platzhalter) **und** mit allen echten Modulen (`dist_world_all/`).
Datei: `src/world.js` (~1000 Zeilen, ein globales Objekt `WORLD` per IIFE, keine weiteren Top-Level-Namen).
Baut fehlerfrei, `node --check` ok, Konsole: nur die blockierten Google-Fonts (`net::ERR_FAILED`).


## Runde 5 – Lageplan (Stand: früh, für Figuren & Spielsysteme)

`src/layout.js` gehört in dieser Runde Welt & Licht. Bestehende ids und Feldnamen bleiben; geändert haben sich Positionen.

**Gebiete:**
- `hof`: Grenzen [−60, 60, −48, 48] (vorher ±36).
- `wald` unverändert um x = 220.
- **Neu:** `dorf` (Name „Hövelkamp“) um x = −220, Grenzen [−270, −170, −46, 46], `cam` [−220, 8], `spawn` [−220, 36].
- `LAYOUT.D = −220`. `areaOf(x)`: x > 140 → wald, x < −140 → dorf, sonst hof.

**Hof:**
- Landstraße liegt jetzt bei z = 42 (vorher 28), x −130…130.
- Hofstand `stand` (5 | 37.5), Arbeitsstelle (5 | 35.4), `lv: 7`. Der Spot `kunde` liegt bei (5 | 40.4).
- Backhaus `ofen` ist aus LAYOUT entfernt (Shop). Felder in `start` haben den Schlüssel `feld` (leer).
- Bach von z −62 bis 62, zusätzlich ein Teich auf dem Hof bei (−41 | −12), Radius 5.2.
- Neu `hof_heinz` (Heinz’ Hof) bei (50 | −7), w 12, d 9; Arbeitsstelle (50 | −0.4). Pättken vom Hofplatz dorthin.
- Wegweiser:
  - `weg:hof-wald` bei (3.6 | −44), Halt (2 | −44), Ankunft aus dem Wald (2 | −41).
  - **Neu:** `weg:hof-dorf` bei (−15.6 | 38.6), Halt (−14 | 38.4), Ankunft aus dem Dorf (−12 | 38).
- `buildZone`:
  - x −20…44, z −6.5…34
  - x −20…−13.5, z −24…−6.5
  - x 15…40, z −24…−11
- Spots, verschoben oder neu:
  - `bank2` (0.6 | 37.6), `bildstock` (−9 | 38.2)
  - `west` (−59 | 42), `ost` (59 | 42) (vorher ±70 = außerhalb der Karte)
  - `tuer_heinz` (47.6 | −2.2), `heinz_garten` (42 | −12.5)
- Deko: Milchkannen jetzt bei (−12.6 | −17.2), Windmühle in der Ferne (44 | 74).

**Dorf** (alle Koordinaten absolut; D = −220; Stand nach der Dorf-Nachbesserung, ersetzt die früheren Werte):
- Ankunft und Startpunkt im Dorf: (−220 | 2.6) auf dem Dorfplatz. Kamera-Start (−220 | 1).
- Feste Objekte (Gebäude, Grundfläche w×d, Arbeitsstelle davor):
  - `rathaus` (−211 | −11), 11×8, Stelle (−211 | −5.4)
  - `baeckerei` (−229 | −10.5), 9×7, Stelle (−229 | −5.4)
  - `kneipe` (−210 | 10), 10×8, Front nach Norden, Stelle (−210 | 4.4)
  - `schule` (−231 | 9.5), 10×7, Front nach Norden, Stelle (−231 | 3.8)
  - `haus_alfons` (−244 | −10.5), 8×7, Stelle (−244 | −5.4)
  - `schuetzenplatz` (−250 | 31), 18×11, Stelle (−240 | 31)
  - `weg:dorf-hof` bei (−217.3 | 15.6), Halt (−220 | 15.4)
- Spots:
  - `d_platz` (−221 | 4), `d_brunnen` (−217 | 4.7), `d_baeckerei` (−229 | −4.4), `d_kneipe` (−210 | 3.4)
  - `d_schule` (−231 | 2.9), `d_rathaus` (−211 | −4.4), `d_kirche` (−220 | −19.4), `d_bank` (−224.6 | −4.3, Bank)
  - `d_schuetzen` (−244 | 31)
  - `tuer_aenne` (−232.2 | −6), `tuer_jupp` (−213.2 | 4.4), `tuer_marlies` (−234.5 | 3.8), `tuer_alfons` (−244 | −6)
  - `west_dorf` (−268 | 0) und `ost_dorf` (−172 | 0) liegen am Dorfrand auf der Querstraße.
- Straßen:
  - Hauptstraße Süd–Nord bei x = −220.
  - Querstraße bei z = 0.
  - Gepflasterter Dorfplatz mit Radius ≈ 6.7 um (−220 | 0), mit Linde (−222.7 | −1.5) und Brunnen (−217 | 2.2).
  - Kirche bei (−220 | −33), Markt (Investition) hinter der Kneipe bei z = 20.
- Investitionen: WORLD zeigt jede Investition, sobald `GAME.invest(id).done` gilt, und hört auf das Ereignis `'town'`. Die ids sind `strasse_dorf`, `strasse_hof`, `laternen`, `markt`, `bus`, `spielplatz` und `schuetzenplatz`. Bitte genau diese ids in `GAME.invests()` verwenden.
- Bäckerei und Kneipe sind geschlossen oder geöffnet, je nach `GAME.project('baeckerei'|'kneipe').done`.

## Was fertig ist
**Gelände & Wasser**
- Boden je Gebiet als Gitter (fein nur am Bachbett/Teich, sonst grob, bis ±112 m), Bachbett und Teichmulde wirklich eingesenkt, Böschungen über die Normale dunkler/schneefrei.
- 1024er-Maske je Gebiet (R = Pättken/Sand mit unruhigen weichen Rändern, G = Erde/Ufer/Hühnerhof, B = gebackene AO unter Gebäuden, Bäumen, Hecken). Landstraße analytisch im Shader + Markierung + Ziegel-Durchlass am Bach.
- Bach als Band mit eigenem Wasser-Shader: Strömung, Schlieren, heller Uferrand, zwei Stromschnellen mit Gischtband + Gischtwölkchen + Ufersteinen. Waldteich (stilles Wasser) mit Steinen, Schilf, Seerosen. Holzbrücke (leicht gewölbt) mit Laterne, Angelsteg.
- Wallhecken (Erdwall + Buschinstanzen + Eichen-Überhälter), Kopfweiden am Bach, dichter Mischwald (Fichte nah/fern, Kiefer, Eiche, Birke), Grasbüschel, Blumen, Steine. Wege, Objekte, `stand`-Stellen, Spots und Ankunftsstellen bleiben frei (geprüft).

**Objekte aus `LAYOUT`** (alle lokal modelliert, Paletten-UV, gebackene AO, zu wenigen Meshes zusammengefasst)
- Kotten: Fachwerk mit Klinker, dunkle Balken, Giebelfachwerk, weiße Sprossenfenster mit grünen Läden + Blumenkästen, grünes Korbbogen-Deelentor mit Torbalken, Ziegeldach mit Windbrettern, gekreuzte Pferdeköpfe, Schornstein (Rauch), Wandlaterne, Bank, Kübel.
- Speicher: Klinker unten, Fachwerk mit hellem Gefach oben, Aufzugsgaube mit Kranbalken/Seil, zweiflügeliges Holztor, Säcke, Kisten, Regentonne.
- Backhaus (Front nach Westen zur Stand-Stelle): Ofenkuppel, Ofenmaul mit flackernder Glut (stärker beim Backen), Rauch beim Backen, Brotschieber, Holz, Tisch mit Broten wenn fertig.
- Auftragsbrett mit Zetteln/Pins, Hofstand mit rot-weißer Markise, Schild „Hofladen“, Laterne, Tafel; Waren der 6 Plätze als Kisten + farbige Ware (je Sorte).
- Hühnerhof (Staketenzaun mit Tor, Stall auf Stelzen mit Rampe, Futtertrog, Stroh), Eier je `view.ready`.
- Kuhweide (Holzzaun mit Tor, offener Unterstand mit Pultdach im Norden, Heuraufe, Tränke, Leckstein, Rundballen).
- Felder als Hochbeete; Pflanzen per InstancedMesh je Sorte (weizen, moehre, kartoffel, gruenkohl) und Stufe (1 klein, 2 mittel, 3 reif mit eigener Geometrie); gesperrte Felder verwildert (Unkraut-Instanzen).
- Apfelbäume (Äpfel grün → rot je `view.fruit`, reif zusätzlich Fallobst), Haselstrauch (Nüsse), Brombeeren (Beeren), Pilzstellen (Pilze je `ready/amount`), Holzstämme (liegender Stamm mit Axt wenn bereit, sonst Stumpf + Späne).
- Wegweiser mit Schrift „Wald“ bzw. „Zum Hof“ (Text-Atlas, deutsch), Deko: Lanz Bulldog, Bildstock (mit Grablicht), Schwengelpumpe, Holzstapel, Milchbank mit Kannen; Bänke an `spots` mit `bench:true`. Extra: Hoflaterne, Briefkasten, Schubkarre, Vogelscheuche, junge Fichten/Büsche im Hof, Hochsitz + Laterne im Wald.

**Licht, Zeit, Wetter, Jahreszeiten** (aus `CORE.time()` / `CORE.weather()`)
- HemisphereLight + ein DirectionalLight (Sonne, nachts Mond, als einziges mit Schatten), 2 PointLights an den Laternen des sichtbaren Gebiets.
- Sonne wandert (Höhe für Schatten leicht angehoben), Morgen-/Abendlicht, Nacht dunkelblau; Fenster/Laternen leuchten nachts (emissiv über Palette „Glas“) + additive Lichtflecken am Boden. Nebel/Hintergrund in Tages-/Wetterfarbe, nach außen weich auslaufend.
- Winter: Schnee auf allem, was nach oben zeigt (Shader über Welt-Normale, auch Bäume/Dächer/Zäune/Boden), Wege matschig-braun, Laubbäume kahl mit Schneebüscheln. Frühling hellgrün, Sommer grün, Herbst bunt (Orange/Gelb/Rot je Baum).
- Schneefall/Regen als **ein** Points-System (Bewegung komplett im Vertex-Shader), Nebeltage dichter, Regen macht Boden dunkler. Übergänge weich; Zeitsprünge (Tests) werden sofort übernommen.

**Kamera & Bedienung**
- Perspektive FOV 35°, Neigung **56°**, kein Drehen. Ziehen mit Nachgleiten, Mausrad/Pinch-Zoom gedämpft, Grenzen je Gebiet, Zoombereich hängt vom Seitenverhältnis ab. `showArea` springt, `focus` gleitet. Beim Ziehen/Zoomen `CORE.emit('input')`.
- Tippen: unsichtbare Trefferkästen je Objekt (nur aktuelles Gebiet) + `addPickable` (Sichtbarkeit der Kette wird geprüft) → `'pick' {id}` sonst `'ground' {area,x,z}`. `highlight(id)` = gelber pulsierender Ring (folgt auch Nachbarn).
- `isBlocked` als 25-cm-Raster je Gebiet: Gebäude, Zaunflächen, Felder, Wasser (Bach < Breite/2+0,6 m, Teich), Baumstämme, Hecken, Deko, außerhalb der Grenzen; Brücke und Steg frei. Test: alle 28 `stand`-Stellen, alle Spots, Wegweiser-/Ankunftsstellen und alle Pättken-Proben (495) frei.

## Schnittstelle (wie Spec) + Ergänzungen
`init, update(dt,t,idle), render, scene, camera, renderer, mats, uTime, isBlocked, bounds, area, showArea, focus, project, anchor, highlight, addPickable, setQuality, stats`.
Zusätzlich:
- `WORLD.penInfo(id)` für `'huehner'`/`'kuehe'` → `{x0,x1,z0,z1, sleep:[[x,z],…], house:{x,z,w,d}}` (Freifläche ohne Stall; Schlafplätze an der **Nordseite**: Hühner vor dem Stall, Kühe unter dem Unterstand; Kühe zusätzlich `shelter`). chars.js nutzt das bereits.
- `WORLD.groundY(area,x,z)` → Höhe auf Brücke (0,16–0,38 m, gewölbt) und Steg (0,15 m), sonst 0.
- `stats()` → `{fps, calls, tris, shadowCalls, shadowTris, lvl, pick, pr, shadow}`; `calls/tris` = Bild-Durchlauf, `shadow*` = letzter Schattenkarten-Durchlauf (läuft nur bei Bedarf).
- `WORLD.mats`: `pal` (Palette), `world` (mit Schnee), `base` (Palette ohne Schnee, für Figuren), `plain`, `tree`, `crown`, `crownOrch`, `plant`, `grass`, `water`, `glow`, `puff`, `blob` + `blobTex` (weicher Blob-Schatten), `sign`, `ring`, `weather`.
- `WORLD.kit = {Bd, C, TI, PAL, palUV}` (Baukasten), `WORLD.dispose()`, `WORLD.initMs`, `WORLD._dbg` (nur Tests).

**Höhen für Figuren:** Bach-Wasserfläche **y = −0,10 m** (an Stromschnellen −0,14), Teich −0,12 m – passt zur Angelpose (−0,08). Bänke: Sitzfläche 0,45 m hoch, Sitz mittig auf dem Spot, Lehne hinten, Richtung = `face`.

## Abweichungen
- Neigung 56° statt „ca. 58°“ (TEAM_SPEC erlaubt 55–62°): Fassaden/Deelentor sind so besser zu sehen. Konstante `EL` in Abschnitt KAMERA.
- `renderer.info` enthält in Bildern mit Schatten-Update zusätzlich den Schattendurchlauf (nur bei Bewegung/Sonnenwechsel/Objektänderung). Deshalb liefert `stats()` beide Werte getrennt (siehe Leistung).
- Laubkronen im Winter: statt ganz kahl schmale Zweige mit kleinen Schneebüscheln (wirkt wie das Vorbild, kostet weniger als viele Äste). Obstbäume/Hasel bleiben belaubt (Früchte sichtbar).

## Leistung (SwiftShader, 390×844, mit echten Figuren/UI; FPS dort bedeutungslos)
| Ansicht | Stufe | Draw Calls (Bild) | Dreiecke (Bild) | Schattendurchlauf (nur bei Bedarf) |
|---|---|---|---|---|
| Hof, Tag Winter | hoch (inkl. Bloom/Vignette) | 51 | 169 000 | +13 Calls / +89 000 |
| Hof, Tag Winter | mittel | 36 | 163 000 | +13 / +89 000 |
| Hof | niedrig (ohne Schatten) | 35 | 140 000 | – |
| Wald | mittel | 26 | 137 000 | +10 / +83 000 |

Davon Figuren/Tiere ~27 000 Dreiecke. Sommer (Laub) ca. +15 000. Welt-Aufbau `init` ~0,45 s (Desktop-CPU).
Qualitätsstufen: niedrig (PR 1, keine Schatten, 400 Grasbüschel, Fernwald aus), mittel (PR ≤1,5, Schatten 1024, 900 Büschel), hoch (PR ≤2, Schatten 2048 Desktop/1024 Handy, 1400 Büschel, Bloom + Vignette). `auto`: Handy mittel, Desktop hoch; nach 6 s Schonzeit bei 4 s am Stück < 45 FPS erst Pixel-Ratio −0,25, dann eine Stufe runter. Wahl in `localStorage 'hof2-grafik'`.
Schattenkarte `autoUpdate=false`, Update nur bei Kamera-Bewegung, Sonnenwanderung > 0,7°, Objektänderung, Gebietswechsel. Keine Objekterzeugung in `update/render`.

**Wenn es ruckelt:** Stufe „mittel“/„niedrig“ (⋮-Menü), in `QS` (Abschnitt QUALITÄT) `grass`, `pr`, `sh` senken; im Wald `plantForest` die Dichte `p` senken.
**Wenn es schöner sein soll:** `QS.hoch.grass` erhöhen, Bloom-Stärke in `setPost` (0,22), Vignette `uStr` (0,3), Farben in `SEASON`/`COL` (Abschnitt LICHT), Schneefarbe `GU.snowCol`.

## Offene Punkte / Wünsche an die Projektleitung
- Auf dem Handy liegt die obere UI (HUD + Heinz-Tipp) über dem Kotten, weil `LAYOUT.areas.hof.cam = [2,0]` genau in die Bildmitte gelegt wird. Vorschlag: `cam` z ≈ −4 oder UI-Tipp tiefer. (Nicht von mir geändert.)
- Bei Nacht sind die Figuren recht dunkel (blaues Mondlicht auf dunklen Stoffen); in Laternennähe gut sichtbar. Falls gewünscht: Figuren-Material nachts etwas emissiv (chars).

## Screenshots (`/home/claude/hof/shots/`)
Nur Welt (`--real world`): `world_tag.png` (Hof Handy, Wintertag), `world_mittag.png`, `world_nacht.png`, `world_abend.png` (Dämmerung), `world_quer.png` (1280×720), `world_kotten.png` (Nahaufnahme Winter), `world_kotten_sommer.png`, `world_sommer.png` (Juli), `world_herbst.png`, `world_fruehling_regen.png`, `world_winter_sonne.png`, `world_winter_nebel.png`, `world_bach.png` (Bach, Brücke, Steg, Ställe), `world_wald.png`, `world_wald_sommer.png`, `world_ring.png` (Auswahlring).
Alles echt (`dist_world_all/`): `world_all_tag.png`, `world_all_nacht.png`, `world_all_abend.png` (1280×720), `world_all_quer.png`, `world_all_bach.png`, `world_all_wald.png` (nach echter Reise Hof → Wald, 27 s), `world_all_tipp.png` (Feld angetippt → Karte), `world_niedrig.png`.

---

## Runde 2 (Nachbesserung nach REVIEW.md)

**W1 (A) Kamera/Zoom – erledigt.** `camLimits()`: Handy hochkant `def = 16,5/k` (≈ 57 m), `min = 6/k` (≈ 21 m), `max = 40/k` (max. 130 m); quer `def = 36/k`, `min = 11/k`, `max = 72/k`.
- Gemessen mit `test/chef_visual.py` (390×844, Figuren ×1,5 laut chars): 1,8-m-Messlinie 25 px → **Figur (2,79 m) ≈ 39 px** bei Standardzoom; ganz nah 57 px → **Figur ≈ 88 px**. Kotten 216 px breit (vorher 156).
- Bildschirm-Versatz: neu `WORLD.setInset(top, bottom)` (CSS-px, z. B. HUD-Höhe oben, Dock/Karte unten). Der Kamerapunkt liegt dann in der Mitte der freien Fläche (über `camera.setViewOffset`, gleitend; Tippen/`project`/Schatten passen automatisch). Ohne Aufruf gilt auf dem Handy `top 170 / bottom 96`, quer `60 / 80`. Für U3: Karte offen → `WORLD.setInset(hudH, kartenH); WORLD.focus(x,z)`.
- Startbild auf dem Handy hochkant: Kotten vollständig unter dem HUD (`shots/world_r2_start.png`).
- Kamera wird jetzt auch neu gesetzt, wenn jemand `CAM.cd` direkt ändert (der Chef-Test hat das gemacht; vorher blieb das Bild stehen und „def“/„max“ waren gleich).

**W2 (A) Dreiecke – erledigt.** Statische Teile, Bäume, Hecken, Pfosten, Latten, Steine und Blumen werden je Gebiet in **30-m-Kacheln** zusammengefasst (je Kachel ein Mesh pro Material: Bauten, Gehölz, Laubkronen, Winterkronen, Stauden, Blumen, Fernwald), Gras als Instanzen je Kachel. Frustum Culling greift je Kachel, die Draw Calls sinken. Herbstfarben jetzt über ein Attribut je Baum im Kronen-Shader. Feldfrüchte & Co. werden ebenfalls gecullt. Weit herausgezoomt (> 1,5 × Standard) werden Grasbüschel und Blumen ausgeblendet; Blumen billiger.
`test/chef_perf.py` (Stufe hoch, alle echten Module, Bild-Durchlauf / Schattendurchlauf bei Bedarf):

| | Winter def | Winter max | Sommer def | Sommer max | Herbst def | Herbst max |
|---|---|---|---|---|---|---|
| Hof 390×844 | 58 / 118 547 | 80 / 166 159 | 61 / 127 413 | 82 / 180 627 | 57 / 121 869 | 83 / 184 819 |
| Wald 390×844 | 43 / 76 991 | 63 / 108 553 | 45 / 84 093 | 63 / 120 899 | 42 / 81 849 | 63 / 120 899 |
| Hof 1280×720 | 56 / 135 071 | 80 / 159 945 | 67 / 155 417 | 79 / 168 877 | 61 / 144 725 | 79 / 168 877 |
| Wald 1280×720 | 60 / 112 425 | 62 / 107 985 | 65 / 128 945 | 61 / 120 457 | 59 / 123 401 | 61 / 120 457 |

(Calls / Dreiecke.) Alle Zeilen < 200 000 und < 120 Calls. Schattendurchlauf (nur bei Bedarf): höchstens 50 Calls / 104 000 Dreiecke. Leerlauf 20 s: 5 Schatten-Updates.

**W3 (B) Treffer – erledigt.** Gehege-Kasten nur noch 1,1 m hoch (Zaunhöhe), Stall/Unterstand als eigener höherer Kasten. Figuren (Pickables) haben immer Vorrang, sobald ihr Zylinder getroffen wird. `chef_flow2.py`: „Nachbar-Karte offen“ ok (Heinz auf der neuen Bank). Die doppelte Bank am Kotten ist entfernt (Bank kommt nur noch aus `LAYOUT.spots.bank`).

**Eingabe (Hinweis Figuren-Team) – erledigt.** Ursache für „Karte lässt sich nicht mehr verschieben“: Das Ziehen begann auf einem Hinweis-Symbol der Oberfläche (`#marks .mk-t`), der Canvas bekam kein `pointerdown`. Jetzt startet ein Ziehen auch auf `#marks` (ein reiner Tipp bleibt beim Symbol), Bewegung/Ende werden am Fenster verfolgt, `pointercancel` und Fenster-`blur` setzen alles sauber zurück. `chef_flow2.py` läuft damit bis Schritt 6 durch (Eier, Apfel, Auftrag, Level-up, Stand alle ok). Der Abbruch danach (Schenken) liegt an einem offenen Popup über Heinz (`.pop-in`, siehe U4) – Oberfläche.

**W4 (B) Ware am Stand – erledigt.** Markise schmaler und nach hinten versetzt, Ware in Kisten auf einer Vorderleiste (y 1,22), ohne Schnee auf der Ware (`shots/world_r2_stand.png`).
**W5 (B) Kühe nachts – erledigt.** Unterstand-Dach höher (3,0 / 2,55 m) und flacher, Schlafplätze an der Vorderkante (`penInfo('kuehe').sleep`), dazu `house` für beide Gehege.
**W6 (B) Rauch – erledigt.** 11 Puffs je Schornstein, bis ≈ 2,3 m groß, grau-blau, Deckkraft 0,9 mit vollerem Kern, flachere Fahne (bleibt im Bild) (`shots/world_r2_rauch.png`, `world_r2_sommer.png`).
**W7 (B) Schattenkarte – erledigt.** Schattenkamera mit 28 % Rand; neu nur, wenn die Sicht den Rand verlässt oder der Zoom sich um > 10 % ändert, und dann höchstens alle 220 ms während der Bewegung, sofort am Ende. Messung: 1,6 s Ziehen = 56 Bilder, 4 Schatten-Updates (+2 beim Ausgleiten).
**W8 (C) Felder – erledigt.** Reifer Weizen mit Ährenpolster und 5 Halmen, 8 statt 7 Büschel je Reihe; Möhren mit Blattpolster und mehr Fiederblättern.
**W9 (C) Fenster – erledigt.** Nachts warm gelb-orange statt weißlich (geringere Intensität, mehr Orange).
**W10 (C) PointLights – erledigt.** Bei „niedrig“ und tagsüber unsichtbar (mit Hysterese; neu kompiliert wird nur beim Wechsel Tag/Nacht bzw. Stufe).
**W11 (C) Tafel – erledigt.** Holzrahmen, Kreideschrift „Heute frisch: vom Hof!“ (Text-Atlas jetzt 512×512).
**W12 (C) project – erledigt.** `WORLD.project(v, out)` füllt optional ein mitgegebenes Objekt.
**Anker der Nachbarn:** `CHARS.topY + 0,3` statt fest 2,5 m.

**Neue Screenshots Runde 2:** `world_r2_start.png`, `world_r2_stand.png`, `world_r2_rauch.png`, `world_r2_sommer.png`.

## Runde 4 + 5 (Abschluss)

### Was fertig ist
- **Objekte aus `GAME.objects()`** (Ereignisse `'objs'`/`'obj'`). Jedes Objekt hat einen eigenen Datensatz mit gemeinsamem Geometrie-Cache. Fertige Objekte werden je 30-m-Kachel und Material zusammengefasst, damit viele platzierte Dinge kaum Draw Calls kosten.
- **Ruine / Bau / fertig** für haus, lager, stand (ab Level 7), bruecke und angel. Das Backhaus `ofen` ist keine Ruine mehr; es ist ein platzierbares Shop-Gebäude, das zu seinem Stand zeigt.
- **Bauzeiten (12.7):** Alle Shop-Typen haben eine Baustellen-Optik:
  - Gebäude (lager, haus, ofen, stand) bekommen ein Gerüst.
  - Felder, Setzlinge, Gehege und Deko werden mit Pflöcken und Schnur abgesteckt, daneben liegt ein Erdhaufen mit Spaten.
  - Das Objekt wächst per Schnittebene von unten nach oben mit `view(id).progress`.
  - Bei `state:'ok'` wechselt es auf fertig; Gerüst, Schnittmaterial und Geometrie werden dann freigegeben (geprüft).
  - Je Baustelle fällt ein Draw Call an; Gerüst und Absteckung sind in die Kachel eingebacken.
  - Früchte, Blüten, Rauch und Ware erscheinen erst, wenn das Objekt fertig ist.
- **Neue Looks:** Schweinestall mit Suhle, Trüffelgehege, Kirschbaum und 6 Deko-Teile (Bank, Laterne, Kübel, Zaun, Vogelhaus, Heu). Leere Felder zeigen `leer` ohne Pflanzen; die Pflanze wechselt bei `'obj'`.
- **Platzier-API:** `buildable(area,x,z,w,d)`, `setGhost(key|null,…)` (grüne/rote Platte, Ziehen auf der Vorschau löst `'ghost:move'` aus, Rand-Scrollen), `ghost()`, `hideObject(id,bool)`, `setEdit(bool)` (1-m-Raster über der Bauzone) und `penInfo(id)` inkl. `mud` für Schweine.
- **Größere Karte** (`src/layout.js`, siehe Lageplan oben):
  - Bach mit Kopfweiden und Hofteich.
  - Vier Wallhecken, Blumenwiesen, Allee an der Landstraße, Nachbarfelder, Windmühle in der Ferne und weich auslaufende Ränder.
  - Streuobstwiese mit Apfel- und Kirschbäumen, Blumen und Bienenkästen.
  - Heinz’ Hof im Osten.
- **Dorf Hövelkamp:**
  - Gebäude: Rathaus, Bäckerei und Kneipe (jeweils zu/offen), Schule, Haus Alfons, Kirche, Linde, Brunnen, 5 Wohnhäuser, Schützenplatz.
  - Häuser haben auch Rückseiten mit Fenstern.
  - Investitionen werden sichtbar: Klinkerstraßen (Dorf und Hof), Laternen mit Lichtkegeln, Markt, Bushaltestelle, Spielplatz und Schützenfest-Schmuck.

### Leistung (Chef-Perf-Kopie, alle Module echt, Qualität „hoch“, Hauptdurchgang)
| Ansicht | Calls | Dreiecke |
|---|---|---|
| 390×844 Hof def / max | 42–46 / 60–64 | 74k / 112k |
| 390×844 Dorf def / max | 31 / 73 | 24k / 90k |
| 390×844 Wald max | 66 | 124k |
| 1280×720 Hof max | 64 | 135k |
| 1280×720 Dorf max | 62 | 91k |

- Der Schattendurchgang hat höchstens 84 Calls und 167k Dreiecke. Er läuft nur bei Bedarf: 5 Updates in 20 s Leerlauf.
- Extremfall mit 18 gleichzeitigen Baustellen bei 1280×720: 80 Calls und 132k Dreiecke im Hauptdurchgang.

### Laufwege (geprüft mit `isBlocked`)
- Alle Spots ohne Bank, alle Arbeitsstellen und alle Ankunftspunkte sind begehbar.
- Dafür wurden verschoben: Arbeitsstellen von Kneipe und Schule, `tuer_jupp`, `tuer_marlies`, `d_kirche`, `west`/`ost` (Hof) und `west_dorf`/`ost_dorf`.

### Abweichungen / Hinweise
- Rohbauten werden während des Baus ohne Wind-Shader gezeigt (ein Material je Baustelle).
- Die Obstwiese ist statische Deko ohne Früchte; Früchte gibt es nur an gekauften Bäumen.
- `test/chef_toplevel.js` meldet für WORLD keine Ladezeit-Zugriffe. Bei GAME steht `DATA.shop` (gehört nicht zu WORLD).

### Screenshots (`shots/`)
- Dorf: `world_r5_dorf_zu`, `world_r5_dorf_handy`, `world_r5_dorf_nacht` (Investitionen und Läden offen)
- Bau: `world_r5_bau_alle`, `world_r5_bau_halb`, `world_r5_bau_handy`
- Hof: `world_r5_hof_weit`, `world_r5_hof_heinz`, `world_r5_hof_obst`, `world_r5_hof_teich`, `world_r5_hof_sued`, `world_r5_hof_west`
- Runde 4 (Mock): `world_r4_*`

## Dorf-Nachbesserung (nach Rückmeldung zur Handy-Ansicht)

- **Dorf enger gebaut:** Rathaus, Bäckerei, Kneipe und Schule stehen jetzt direkt am Platz, die Wohnhäuser schließen links und rechts an. Die Kirche ist näher herangerückt.
- **Platz kleiner und gepflastert:** Der Dorfplatz hat statt 18 m Sandfläche nun rund 13,5 m Feldsteinpflaster mit Ringen und Fugen, auch ohne Investition. Die Investition `strasse_dorf` pflastert nur noch die Straßen mit Klinker.
- **Kleinkram am Platz:** 3 zusätzliche Bänke, 10 Blumenkübel, 5 Fahrräder, Litfaßsäule, gelber Briefkasten, 2 Aufsteller, Hecken an der Hauptstraße und 4 Vorgärten mit weißem Lattenzaun und Blumen.
- **Laternenmasten:** 11 alte, dunkle Masten stehen schon vor der Investition. Mit `laternen` bekommen sie leuchtende Köpfe und Lichtkegel.
- **Startansicht Dorf (390×844):** Man kommt auf dem Dorfplatz an (−220 | 2.6), nicht mehr am Südrand. Zu sehen sind Kirche, Rathaus, Bäckerei, Kneipe und Schule (angeschnitten), dazu Linde und Brunnen.
- **Standardzoom im Hochformat:** Die sichtbare Breite ist von 16,5 m auf 19 m gewachsen (alle Gebiete). Die Figur ist damit noch etwa 34 px hoch.
- **Startansicht Hof (390×844):** Kotten ganz, Scheune angeschnitten, Felder unten im Bild. Die Kamera richtet sich beim Start nach dem Zeiger der Oberfläche (ui.js) auf den Kotten; der Abstand Kotten–Scheune (Weg zum Wald dazwischen) lässt nicht beide ganz ins Bild. Der Hof-Startpunkt liegt jetzt zwischen beiden Gebäuden bei (1.5 | −5.8).
- **Verschobene Koordinaten:** Alle Dorf-Gebäude, Arbeitsstellen, `d_*`- und `tuer_*`-Spots, der Wegweiser `weg:dorf-hof` und der Ankunftspunkt (siehe Lageplan oben). Alle sind mit `isBlocked` als begehbar geprüft.
- **Leistung Dorf (Chef-Perf, „hoch“, Hauptdurchgang):** 390×844 Standard 43–48 Calls und 53–63k Dreiecke; maximal herausgezoomt 66 Calls und 108k Dreiecke. 1280×720 maximal 58 Calls und 92k Dreiecke. Schatten höchstens 75 Calls.
- **Neue Bildschirmfotos:** `world_r5_dorf_handy` (vor Investitionen), `world_r5_dorf_handy_auf` (Läden offen, alles investiert), `world_r5_dorf_handy_nacht`, `world_r5_dorf_start_handy` und `world_r5_hof_start_handy` (echter Spielstart mit Oberfläche), `world_r5_dorf_zu` (Querformat).

## Fehlerbehebung Tippen (`visibleChain`)

- In `tap()` und beim Markierungsring wurde `visibleChain(...)` aufgerufen, die Funktion fehlte. Sobald eine Figur als Pickable angemeldet war, brach jeder Tipp ab.
- Die Funktion ist ergänzt: Ein Pickable zählt, wenn alle Eltern-Gruppen sichtbar sind. Der Trefferzylinder selbst darf unsichtbar sein.
- Geprüft im Gesamtbau (`dist_world_all`) auf Hof und im Dorf: Tipp auf eine Figur meldet `pick` mit `npc:<id>`, Tipp auf ein Gebäude meldet `pick` mit der Objekt-id, Tipp auf den Boden meldet `ground`.
