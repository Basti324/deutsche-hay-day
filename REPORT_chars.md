# REPORT – Rolle „Figuren & Tiere“ (chars)

Datei: `src/chars.js` (ein globales Objekt `CHARS`, IIFE, ~780 Zeilen, Abschnitte KONFIG · HILFEN · ATLAS & MATERIAL · BAUKASTEN ·
AUSSEHEN · MENSCHEN · HUND · TIERE · WEGSUCHE · BEWEGUNG · POSEN · SPIELFIGUR · NACHBARN · REISENDE · TIERLEBEN · SCHATTEN & ZEICHEN · SCHNITTSTELLE).
Getestet gegen den Platzhalter `stubs/world.js` (die echte `world.js` existiert noch nicht) und zusätzlich integriert mit den echten `game.js` und `ui.js`
(`build.py --real chars,game,ui`). Keine Konsolenfehler (außer den blockierten Schriften).

## Fertig
**Technik**
- Jeder Mensch und der Hund ist **ein SkinnedMesh = 1 Draw Call**. Die Knochen sind Hüfte, Rumpf, Kopf, Lider, Arme, Beine und Requisiten.
  Requisiten werden über die Knochen-Skalierung weich ein- und ausgeblendet.
- Hühner und Kühe laufen als **InstancedMesh-Teile**: Huhn = Körper, Kopf, Beine (3 Calls); Kuh = 2 Fellvarianten, Kopf, Beine, Schwanz (5 Calls).
- **Ein gemeinsames `MeshLambertMaterial`** für alle Figuren. Es nutzt Vertex-Farben mit gebackener AO (unten und unterseits dunkler).
  Dazu kommt ein Atlas mit 1024² px und 16 Zellen à 256 px: 9 Gesichter, Karo (Heinz), Strick (Marlies), Kuhfell und eine weiße Zelle.
  Per `onBeforeCompile` gibt es einen leichten Randlicht-Saum, der nachts schwächer wird, und eine Tönung je Huhn nur dort, wo `aTint=1` ist (der Kamm bleibt rot).
- **Blob-Schatten:** eine InstancedMesh (72 Plätze) unter allen Menschen, dem Hund und allen Tieren. Die Deckkraft folgt `time.light`. Kein Schattenwurf.
- **Zeichen:** „Z“ über schlafenden Kühen (eine InstancedMesh, Billboards) und der **Fortschrittsring als 3D-Billboard** über dem Kopf
  (eigener kleiner Shader: Creme, dunkelroter Rand, grüner Uhrzeiger-Fortschritt, immer obenauf).
- **Keine neuen Objekte in `update()`.** Alle Puffer sind vorab angelegt, es gibt keine Closures, `for…in` oder Iteratoren in den Bild-Funktionen.
  Die Wegsuche nutzt vorab angelegte Typed Arrays. Neue Objekte entstehen nur bei Aufrufen von GAME (Promises).
- `CHARS.dispose()` gibt Geometrien, Materialien, Texturen und Skelette frei.

**Spielfigur „Du“ und Figurenbuch**
- Spielzeugstil: Der Kopf macht ~45 % der Höhe aus (Figur ≈ 1,8 m). Das Gesicht ist eine Canvas-Textur, planar auf die vordere Kopfhälfte projiziert:
  Punktaugen mit Glanz, rosa Wangen, kein Mund, Nase nur angedeutet. Je nach Figur kommen Sommersprossen, Wimpern, Brille, Brauen oder Lachfältchen dazu.
- Blinzeln läuft über einen eigenen Lid-Knochen, gelegentliches Umsehen über den Kopf-Knochen.
- Alle Figurenbuch-Farben sind exakt umgesetzt:
  - **Du:** Haare #6b4126, Wachsjacke #3d5a3a mit Cordkragen, Taschen und Knöpfen, Jeans #3b5a8a, Stiefel #5a3a22.
  - **Heinz:** Schiebermütze #6e6a64, weißer Schnurrbart, Karohemd #b23a32 als Textur, grüne Weste #4a6b3a, Cordhose #6b4a2a.
  - **Änne:** rotblonder Dutt #c8743a, weiße Bäckerhaube, rosa Kleid #d98aa0, weiße Schürze mit Latz.
  - **Jupp:** Glatze mit grauem Haarkranz, rundlich, blaues Hemd #3f6fa8 mit gekrempelten Ärmeln, dunkle Schürze #3a3a3a, rote Knubbelnase.
  - **Marlies:** Bob mit Pony #4a2e1e, runde Brille, senfgelbe Strickjacke #d6a43a mit Knöpfen und Blusenkragen, grauer Rock #7a7a80.
  - **Bello:** braun-weißer Mischling mit Schlappohren, rotem Halsband und eigenem Skelett. Er trabt oder galoppiert, setzt sich, legt sich hin, schnuppert und wedelt.
  - **Hühner:** weiß, braun und gold mit rotem Kamm. **Kühe:** Holstein-Fell mit rosa Maul, Hörnchen, Euter und Schwanzquaste.
- **`avatarGo(area,x,z)`:** A* auf einem 0,5-m-Raster je Gebiet aus `WORLD.isBlocked` (5 Proben je Zelle). Das Raster wird einmal gebaut:
  Hof beim Start (~30 ms), Wald 2,5 s später im Leerlauf oder spätestens bei der Reise.
  - Pättkes, Landstraße und Brücken sind günstiger. Zellen direkt neben Hindernissen sind teuer, aber begehbar, sodass die Figur Abstand hält, wo Platz ist.
    So kommt sie trotzdem an die Standplätze zwischen den Feldreihen (1,6-m-Lücke).
  - Der Weg wird per Sichtlinie geglättet. Eine Abkürzung gilt nur, wenn sie nach Kosten nicht teurer ist, sodass Pättkes erhalten bleiben.
    Die Figur dreht sich weich, beschleunigt und bremst. Ist das Ziel blockiert, geht sie zur nächsten freien Zelle.
  - Ausweichen: Wer läuft, tritt vor stehenden Personen seitlich weg. Liegt das Ziel genau auf einem Nachbarn, bleibt die Figur 1,2 m davor stehen.
  - Ein Weg quer über den ganzen Hof kostet ~2 ms.
- **`avatarTravel(to)`:** Die Figur läuft zum Wegweiser, sendet `CORE.emit('travel',{to})`, wartet 0,8 s, springt an `arrive` und ruft `WORLD.showArea`. Der Hund kommt mit.
- **`avatarDo(anim,sek)`:** Die Figur dreht sich zum Objekt, dessen `stand` sie gerade einnimmt. Arbeitsbewegungen mit Requisiten:
  - `ernten`/`buecken`: bücken, mit Korb am linken Arm.
  - `hacken`: Axt und Hackklotz mit Holzscheit, Ausholen und schneller Schlag.
  - `melken`: sitzt auf einem Dreibein-Schemel, Eimer mit Milch, Hände wechseln sich ab.
  - `angeln`: Rute, Schnur von der Rutenspitze zur rot-weißen Pose im Wasser, Kringel und gelegentliches Anrucken.
    Die Wiederholungsschleife aus `game.js` (`avatarDo('angeln',.8)` immer wieder) läuft ohne Flackern durch.
  - `backen`: Brotschieber mit Brot, vor und zurück.
  - `sammeln`: vorgebeugt greifen, mit Korb. `pfluecken`: hoch greifen, auf die Zehenspitzen.
  - `reden`: winken. Der Nachbar bleibt stehen und schaut zur Figur.
- **Fortschrittsring:** Läuft als **3D-Billboard** während jeder Arbeit außer `reden` und `angeln` (fürs Angeln zeigt die UI das Minispiel).
  Abschaltbar mit `CHARS.showRing(false)`, falls die UI selbst etwas zeigt.
- **Tippen auf freien Boden** (`CORE.on('ground')`): Ist `GAME.queue` leer und keine Arbeit läuft, geht die Figur im selben Gebiet dorthin.
- **Bello** folgt der Spur der Spielfigur (Ringpuffer). Er trabt bei normalem Abstand und galoppiert, wenn er zurückliegt.
  Er setzt sich bei der Arbeit, legt sich nach längerem Warten hin, schnüffelt herum und schaut immer zur Figur. Er wechselt mit ihr das Gebiet.

**Nachbarn**
- Alle 2,5–4 s wird `GAME.npcPlan(id, time)` abgefragt. Tätigkeiten:
  - `stehen`: umsehen. Steht ein anderer Nachbar nahe, wird plaudert: zuwenden und Gesten.
  - `sitzen`: auf der Bank, Beine baumeln.
  - `lesen`: vor dem Brett, Hände auf dem Rücken, Kopf wandert.
  - `arbeiten`: bückt sich zum nächsten Objekt.
  - `gehen`: läuft zum Ziel.
  - `weg`: geht zum Ausgang an der Straße (`home` Ost/West) und verschwindet. Bei neuer Tätigkeit kommt er von dort zurück.
- Gebietswechsel über den Wegweiser ist vorbereitet. Mehrere Nachbarn am selben Ort werden seitlich verteilt.
- Tippbar über `WORLD.addPickable(hit,'npc:'+id)`. `hit` ist ein unsichtbarer Zylinder, nur sichtbar, solange der Nachbar da ist.
  Antippen bedeutet: Der Nachbar bleibt stehen, dreht sich zur Kamera und winkt. Bei `'dialog'` schaut er die Spielfigur an und gestikuliert.
- `npcPos(id)` gibt `{area,x,z}` zurück, oder `null`, wenn er weg ist.

**Tiere**
- Hühner (Anzahl aus `GAME.view('huehner').count`): laufen, picken in Serien und sehen sich um. Nachts sitzen sie in einer Reihe am Stall
  (Nordseite des Hühnerhofs), Beine eingezogen, Kopf eingezogen.
- Kühe: grasen, sehen sich um, schwingen den Schwanz mit gelegentlichem Schlenker und halten Abstand zueinander.
  Nachts (`asleep`) gehen sie zum Unterstand (Nordseite der Weide), legen sich nebeneinander mit Blick zur Kamera, darüber schweben „Z“.
- Gesperrt (`locked` oder Objekt-`lv` > `GAME.S.lv`) heißt: keine Tiere. Ist die Kamera im Wald, werden die Tiere nicht gezeichnet und nicht gerechnet.

**Reisende auf der Landstraße**
- 2 Fußgänger: ein Wanderer mit Pudelmütze, Bart und Rucksack, und eine Frau mit Kopftuch und Korb. Dazu 2 Radler mit eigenem Rad:
  Räder drehen sich, Tretkurbel und Beine treten, eines hat einen Lenkerkorb.
- Fußgänger schauen beim Vorbeigehen zum Hofstand. Nachts bleibt je ein Fußgänger und ein Radler weg (Wechsel nur außerhalb des Bildes).
- Bei `'stall:sold'` kommt ein Fußgänger an den Stand (`LAYOUT.spots.kunde`), schaut 3,6 s, winkt kurz und geht weiter.
  Steht dort schon ein Nachbar, nimmt der Reisende den Platz daneben.

## Schnittstelle (wie in der Spec) und Zusätze
`init, update, avatarGo, avatarTravel, avatarDo, avatarPos, npcPos` wie vorgegeben. Zusätzlich:
- `avatarStop()` bricht Laufen oder Arbeit ab; offene Promises werden mit `false` aufgelöst.
- `place(area,x,z)` setzt Figur und Hund an einen Ort, z. B. zum Laden eines gespeicherten Gebiets.
- `showRing(bool)` schaltet den Fortschrittsring.
- `dispose()` gibt alles frei.
- Nur für Tests: `debug()`, `testPath(area,sx,sz,gx,gz)`, `blockedAt(area,x,z)` sowie die Getter `avatar`, `dog`, `npcs` und `travellers`.

Optionaler Haken für WORLD: `WORLD.penInfo(id)` → `{x0,x1,z0,z1,sleep:[[x,z],…]}` überschreibt die Laufflächen und Schlafplätze von Hühnern und Kühen.

## Abweichungen
- **Material:** Die Figuren nutzen ein eigenes gemeinsames Lambert-Material mit Atlas, nicht `WORLD.mats.base`.
  Gründe: Die Figurenbuch-Farben werden exakt als Vertex-Farben gesetzt, die Gesichter brauchen eine eigene Textur, und es gibt einen Instanz-Tönungs-Trick.
  Es bleibt trotzdem nur 1 Material für alle Figuren. Licht, Nebel und Schattenempfang kommen wie bei der Welt aus der Szene.
- **Fortschrittsring:** Er ist in 3D umgesetzt. Es gibt kein UI-Ereignis dafür; `job:start`/`job:done` kommen ohnehin von GAME.

## Offene Punkte und Wünsche an andere Rollen
1. **WORLD (wichtig):**
   - Wo liegen Hühnerstall und Kuh-Unterstand innerhalb ihrer Layout-Flächen? Derzeit nehme ich jeweils die **Nordseite** an.
     Am liebsten wäre mir `WORLD.penInfo(id)` oder eine kurze Ansage, dann passe ich die Werte an.
   - Wasserhöhe des Bachs: Die Pose beim Angeln liegt auf `CFG.waterY = -0.08`.
   - Sitzhöhe der Bänke: Die sitzende Pose ist auf ~0,45 m ausgelegt.
   - `isBlocked` sollte Wasser (außer Brücken), Zäune, Gebäude, Baumstämme und Felder sperren. Feine Zäune unter 0,2 m Breite trifft das Raster dank 5 Proben je Zelle.
2. Mit der **echten world.js** noch einmal prüfen:
   - Nachtwirkung des Randlichts.
   - Ob die Blob-Schatten (y = 0,05) auf Pättken- und Schnee-Decals liegen.
   - Ob die Figurengröße zur Kamera passt.
   - Ob die Wege die echten Hindernisse umgehen.
3. **UI:** Falls die UI einen eigenen Fortschritt über dem Kopf zeichnet, bitte `CHARS.showRing(false)` aufrufen.
4. Nicht gebaut (optional laut Spec): Katze. Der Hund weicht anderen Personen nicht aus, er läuft nur der Spur nach.

## Leistung
| Teil | Dreiecke | Draw Calls |
|---|---|---|
| Spielfigur (inkl. aller Requisiten) | 5 860 | 1 |
| Nachbarn / Reisende (je) | 3 100–4 400 | je 1 |
| Hund | 1 760 | 1 |
| Huhn | ≈ 860 | 3 für alle Hühner |
| Kuh | ≈ 1 500 | 5 für alle Kühe |
| Blob-Schatten, „Z“, Ring | – | je 1 |

- **Alles gleichzeitig im Bild** (9 Menschen, Hund, 8 Hühner, 6 Kühe): ≈ 55 000 Dreiecke und ≈ 22 Draw Calls. Typisch sind deutlich weniger.
- `CHARS.update` braucht ≈ 0,05 ms je Bild (Desktop-CPU, headless).
- Stellschrauben oben in `CFG`:
  - `det` (0,62): Rundungs-Detail; kleiner bedeutet weniger Dreiecke.
  - `blobs`: Anzahl der Blob-Schatten.
  - `ring`: Fortschrittsring an/aus.
  - `avSpeed` und `npcSpeed`: Laufgeschwindigkeiten.
  - `costPath` / `costGrass` / `costTouch`: wie stark Pättkes bevorzugt werden und wie viel Abstand zu Wänden gehalten wird.

## Testnachweis (`shots/chars_*.png`)
- **Figuren und Gesichter:** `lineup_front`, `lineup_top` (Spielwinkel), `lineup_back`, `face_du_heinz`, `face_travellers`, `npc_poses`
  (sitzen, lesen, arbeiten, plaudern), `dog`, `atlas` (Gesichter und Muster), `bike_grid` (Radler).
- **Arbeit:** `work_grid` und `work_<anim>` für alle 9 Arbeiten mit Requisiten und Ring.
- **Wegsuche:** `paths` zeigt 7 Routen von oben. Sie folgen den Pättkes und gehen nicht durch Kästen. `walk_grid` zeigt das Laufen mit folgendem Hund.
- **Reisen:** `travel_grid` zeigt den Weg zum Wegweiser, dann Wald mit Hund, dann Holzhacken im Wald.
- **Tiere:** `animals_day`, `hens_close`, `cows_close`, `animals_night`, `cows_sleep` (liegen, „Z“) und `hens_sleep`.
- **Reisende:** `kunde_close` (Reisende am Stand).
- **Integration** mit echtem game/ui: `full_grid` (Antippen und Winken, Sprechen-Auftrag, Dialog) und `game_full`.
  - Geprüft wurde der Ablauf Feld antippen → Warteschlange → hinlaufen → ernten → Weizen im Lager.
  - Ebenso: Nachbarn gehen abends nach Hause, Tippen auf den Boden lässt die Figur dorthin laufen, die Angel-Schleife läuft durch.

Bauen und testen:
- `python3 build.py --real chars --out dist_chars/index.html`
- `python3 build.py --real chars,game,ui --out dist_chars/full.html`

---

# Runde 2 (Nachbesserung nach REVIEW.md)

## Behoben

**C1 (A) – Figuren zu klein.** Neue Konstanten oben in `CFG`:
- `scale: 1.5` gilt für Menschen und Bello. Die Figur ist jetzt etwa 2,8 m hoch, also etwa Türhöhe. Kopf und Proportionen bleiben unverändert.
- Für die Tiere gibt es `henScale: 1.45` und `cowScale: 1.3`.
  - Kühe sind etwas kleiner skaliert, weil sonst 6 Kühe nicht auf die 9×8-m-Weide passen. Sie müssten dort sonst ständig drängeln.
  - Bei `cowScale: 1.5` würde der freie Streifen vor dem Unterstand (≈ 6,5 × 2,7 m) für mehr als 3 Kühe nicht reichen.

Mitskaliert und angepasst wurde:
- **Blob-Schatten**, **Fortschrittsring** (Höhe `ringY·scale`, Größe bis ×1,35), **Treffer-Zylinder** der Nachbarn (jetzt Ø 1,8 m, 3,15 m hoch) und „Z“-Größe und -Höhe.
- **Abstände:** Ausweichen, Verteilen am selben Ort, Plaudern und Gesprächsabstand.
  - Ein Ziel, das näher als 1,9 m an einem Nachbarn liegt, wird auf 1,9 m geschoben. Das betrifft auch den 1,3-m-Abstand aus `game.js`.
- **Hund:** Folgeabstände, Schnupperradius und Schrittlänge.
- **Schrittlänge** wächst mit der Größe. Die Laufgeschwindigkeit ist etwas höher: Spielfigur 3,7 m/s, Nachbarn 1,9 m/s.
- **Bank:** Das Gesäß sitzt jetzt auf `CFG.benchY = 0,45` m. Geprüft mit Heinz und Änne auf der neuen Bank vor dem Kotten (`chars_r2_bank.png`).
- **Melkschemel:** Die Hüfte sitzt auf dem Sitz. Schemel und Eimer wachsen mit der Figur.
- **Angeln:** Die Pose liegt in Weltmaßen 3,3 m vor der Figur auf der Wasserhöhe des Bachs (`waterY = −0,1`, aus `world.js`). Auf Stegen wird `groundY` berücksichtigt (`chars_r2_angeln.png`).
- **Standplätze zwischen den Feldern** werden weiter sauber erreicht: Route Spawn → (6 | 5,5) geprüft. `chef_paths.py` auf meinem Gesamtbau ergab **0 Wegprobleme**.
- **Bodenhöhe:** Menschen, Hund und Schatten stehen jetzt auf `WORLD.groundY(area,x,z)`, also auch auf Brücke und Steg.
- **Hühner:** Schlafplätze aus `penInfo` werden um ihren Mittelpunkt auseinandergezogen, damit die größeren Hühner nicht übereinander sitzen. Die Laufflächen bekommen einen zusätzlichen Randabstand.
- **Messung** auf 390×844 mit echter Welt und der noch alten Kamera (`def ≈ 79 m`): **28 px** bei Standardzoom (vorher 18 px), **54 px** ganz nah.
  - Mit der von W1 geplanten Kamera (`def ≈ 17,5/k`) ergibt das etwa **37 px**. Das Ziel ≥ 34 px ist damit erfüllt.
  - Bitte beachten: `chef_visual.py` misst eine 1,8-m-Strecke. Die Figur ist jetzt `CHARS.topY` = 2,79 m hoch.

**C2 (B) – Nachts Silhouetten.**
- Neue Uniform `uNight` (0 = Tag, 1 = Nacht, gleiche Kurve wie `world.js`: `1−smoothstep(.12,.62,light)`).
- Nachts kommt eine Eigenhelligkeit von 0,16 × Vertexfarbe dazu. Das Randlicht wird stärker statt schwächer (0,16 → 0,40) und ist nachts leicht mondblau getönt.
- Gesicht, Jacke und Kühe sind nachts lesbar (`chars_r2_nacht_nah.png`, `chars_r2_bank_nacht.png`).

**C3 (B) – Boden-Tipp bei offener Karte.**
- Der `ground`-Handler bricht ab, wenn `UI.state.card`, `win`, `dialog`, `fishing` oder `popup` gesetzt ist.
- Geprüft: Der erste Tipp schließt nur die Karte, und die Figur bleibt stehen. Der zweite Tipp lässt sie laufen.

**C4 (B) – „Z“ verdeckt.**
- Die „Z“-Billboards werden jetzt immer obenauf gezeichnet (`depthTest:false`, `renderOrder 35`).
- Zusätzlich zu W5: Hat die Weide einen Unterstand (`penInfo.shelter`), legen sich die Kühe in einer Reihe **an die offene Vorderkante (Südseite)**. Der Abstand wird an die Anzahl angepasst.
  - So bleiben Köpfe, Fell und „Z“ aus der steilen Kamera sichtbar (`chars_r2_bank_nacht.png` rechts).
  - Ohne Unterstand gelten die `penInfo.sleep`-Plätze.
- Nachts gilt kein Mindestabstand mehr. Vorher konnten sich Kühe auf zu engen Schlafplätzen gegenseitig wegschieben und haben sich nie hingelegt.

**C5 (C) – Haarschopf von oben.**
- Im Stehen und Gehen ist der Kopf um `CFG.headUp = 0,17` rad zur Kamera gehoben, bei der Arbeit weniger.
- Augen und Wangen sind jetzt auch im Spielwinkel zu sehen (`chars_r2_lineup_top.png`).

**Für GAME – Gebiet wiederherstellen.**
- `CHARS.place(area,x,z)` setzt Spielfigur und Bello sofort an die Stelle, ohne Laufen. Laufende Wege und Arbeiten werden abgebrochen (offene Promises → `false`), Requisiten ausgeblendet, Blick nach Süden.
- Wird `place` vor `CHARS.init` aufgerufen, wird es nachgeholt.

**Neu an der Schnittstelle**
- `npcPos(id)` und `avatarPos()` liefern zusätzlich `y` und `top`: Höhe über dem Kopf für Hinweis-Symbole. Die UI liest `top` schon.
- Getter `CHARS.scale` und `CHARS.topY` (Kopfoberkante, 2,79 m).
- `debug()` zeigt zusätzlich den Zustand der Kühe und Hühner.

## Bitte an andere Rollen
- **WORLD:**
  - `updAnchors()` setzt den Anker der Nachbarn fest auf Gruppe + 2,5 m. Bei der neuen Größe liegt das im Kopf. Bitte `+ (CHARS.topY||1.86) + .3` verwenden oder `CHARS.npcPos(id).top`.
  - W5: Meine Kühe nutzen bei vorhandenem `shelter` schon die Vorderkante. Wenn ihr die `sleep`-Plätze dorthin legt, passt beides zusammen.
- **GAME:** Den Anker für `'npc:…'` mit fester Höhe `y: 2.6` (`game.js` ~Z. 44) bitte auf `CHARS.npcPos(id).top` umstellen.
- **Nachtest `chef_flow2.py`** auf meinem Gesamtbau (`dist_chars/real.html`, aktuelle world/ui-Stände von 10:53):
  - In Ordnung waren Ernte, Auftrag, Stand, Verkauf, **Antippen von Heinz an der Bank öffnet seine Karte** und das Gesprächsfenster.
  - Eier und Apfel scheitern, weil die Karte nach dem ersten Ziehen und einem Auftrag nicht mehr verschiebbar ist: Kamera-Position bleibt gleich, `bring()` läuft ins Leere.
    Das liegt **nicht an chars.js**: Derselbe Fehler tritt mit meinem unveränderten `chars.js` aus Runde 1 auf (`/tmp/hofcopy`).
    Bitte WORLD/UI die Zieh-Eingabe nach Karte und Auftrag prüfen. Danach hängt der Lauf an einem Dialog-Knopf („element is not visible“, UI).

## Leistung Runde 2
- Die Dreiecke je Figur sind unverändert (Skalierung kostet nichts).
- Die zusätzlichen Shader-Zeilen (Nachtlicht) sind vernachlässigbar. `update()` erzeugt weiterhin keine Objekte.
- Gesamtbau mit echter Welt (Harness, 390×844, Standardstart): 51 Calls, 102 000 Dreiecke, keine Konsolenfehler.

## Testnachweis Runde 2 (`shots/chars_r2_*.png`)
- `chars_r2_lineup_front` / `_lineup_top`: Figuren, Spielwinkel mit gehobenem Kopf.
- `chars_r2_nah`, `chars_r2_start`: Größe in der echten Welt.
- `chars_r2_nacht_nah`, `chars_r2_nacht`: Nachtlesbarkeit.
- `chars_r2_bank`, `chars_r2_bank_nacht`: Nachbarn auf der neuen Bank, liegende Kühe mit „Z“ vor dem Unterstand.
- `chars_r2_angeln`, `chars_r2_melken`, `chars_r2_feld`, `chars_r2_huehner_nacht`, `chars_r2_tiere_tag`, `chars_r2_detail`.

---

# Runde 4 (Aufbau: Ruinen, Shop, Bearbeiten-Modus, Schweine – TEAM_SPEC 11.4)

Stand: `GAME.objects()` und die Runde-4-Welt sind noch nicht fertig. chars.js ist gegen die Spec gebaut, fällt ohne `GAME.objects()` auf `LAYOUT.objects` zurück und wurde mit nachgebildeten Objekten getestet. Konsole ist sauber; der Gesamtbau mit den jetzigen Modulen läuft fehlerfrei.

## Fertig
**Ställe als Instanzen**
- Alle Tierställe kommen aus `GAME.objects()`. Erkannte Typen: `huehner`, `kuehe`, `schweine` (Bentheimer) und `trueffel` (Trüffelschwein); es darf beliebig viele je Art geben.
- Lauffläche, Stall/Unterstand, Schlafplätze und Suhle kommen aus `WORLD.penInfo(id)`. Ohne `penInfo` wird die Fläche aus dem gedrehten Grundriss abgeleitet: Der Stall liegt an der Rückseite, also gegenüber der Vorderseite laut `rot`.
- Anzahl, Schlaf, Sperre und Zustand werden je Stall einmal pro Sekunde über `GAME.view(id)` abgefragt. Tiere erscheinen nur bei `state` `'ok'` (oder ohne `state`) und ohne Sperre.
- Ändert die Welt ihre `penInfo` (anderes Objekt), wird die Fläche neu übernommen.
- Je Tierart teilen sich alle Ställe dieselben InstancedMeshes. Hühner und Kühe brauchen dadurch nicht mehr Draw Calls als vorher, Schweine kommen mit 5 dazu. Kapazität: 64 Hühner, 24 Kühe, 48 Schweine samt Ferkeln.
- **`'objs'`** (`added`/`moved`/`removed`): Die Ställe werden abgeglichen. Bei einem verschobenen Stall **ziehen die Tiere mit**: Sie behalten ihre Lage relativ zum Stall, nach einer Drehung werden sie in der neuen Fläche neu verteilt. Entfernte Ställe verschwinden samt Tieren.
- Schlafreihen richten sich nach der Vorderseite des Stalls, auch bei gedrehten Ställen. Kühe legen sich vor den Unterstand und bleiben so sichtbar.

**Schweine im Spielzeugstil** (`pigScale 1,35`)
- Runde Körper, großer Kopf mit Rüsselscheibe und Nasenlöchern, Punktaugen mit Glanz, Schlappohren und ein Ringelschwanz, der wackelt.
- **Bentheimer Landschwein:** rosa mit schwarzen Platten (eigene Atlas-Zelle).
- **Trüffelschwein:** braun mit dunklem Borstenkamm.
- Verhalten:
  - **wühlen:** Rüssel am Boden, Kopf wackelt. Das Trüffelschwein wühlt deutlich öfter.
  - **suhlen:** Das Schwein geht zur Suhle (`penInfo.mud|suhle|wallow {x,z,r}`, sonst eine Stelle im vorderen Teil), legt sich auf die Seite und wälzt sich. Es wird dabei schlammbraun und trocknet danach langsam wieder.
  - **schlafen:** nachts in Seitenlage, Beine von sich gestreckt, mit „Z“.
  - Außerdem herumlaufen, Umsehen und Abstand halten.
- **Ferkel:**
  - Bentheimer: bei 2 oder mehr Schweinen bis zu 3 Ferkel. Trüffelschweine: bei 3 oder mehr Schweinen 1 Ferkel.
  - Ferkel sind halb so groß, wuseln hinter der Mutter her, wühlen und suhlen mit und schlafen neben ihr.

**Wegsuche bei Umbau**
- Bei `'objs'` und bei Zustandswechseln von Ruinen (`'obj'` mit geändertem `GAME.view(id).state`, z. B. die **Brücke** nach der Reparatur) wird das Raster des Gebiets nach 0,3 s neu eingelesen. Dabei werden die vorhandenen Puffer wiederverwendet, es entstehen keine neuen Objekte. Das dauert etwa 40–50 ms auf dem Desktop.
- Danach werden laufende Wege von Spielfigur und Nachbarn zum gespeicherten Ziel neu geplant.
- **Wer in einer neu belegten Fläche steht, geht sanft zur nächsten freien Zelle.** Getestet: Ein neuer Stall auf der Spielfigur → Figur läuft von (20|1) nach (19,8|4,1).
- Bello folgt; steht er in einer belegten Zelle, kehrt er zur Figur zurück.
- Ob die Brücke begehbar ist, entscheidet weiter `WORLD.isBlocked`; chars liest es nur neu ein.

**Weiteres**
- Alle Abfragen nach Objekten nutzen jetzt die Objektliste: Blickrichtung bei der Arbeit (Stall-`stand`) und Arbeitsplatz der Nachbarn.
- Nachbarn gehen nur noch an Bänken exakt auf ihren Punkt. Sonst gehen sie zur nächsten freien Stelle, falls der Spieler dort etwas gebaut hat.
- Neue Arbeitsbewegungen:
  - **`bauen`:** Hammer, hämmern. Aliasse: `reparieren`, `reparatur`, `bau`, `hammer`.
  - **`fuettern`:** Futter aus dem Korb werfen. Alias: `futter`.
  - Zusätzlich gelten die Aliasse `trueffel`, `suchen` und `pflanzen` → `buecken`.
- **`CHARS.hideAnimals(id, bool)`** blendet die Tiere eines im Bearbeiten-Modus angehobenen Stalls aus.
- `debug()` zeigt die Ställe samt Tieren (Modus, Liegen, Schlamm).
- Test-Getter `CHARS.pens`.

## Bitte an andere Rollen
- **GAME:**
  - Für Reparaturen bitte `avatarDo('bauen', sek)` verwenden (in `data.js` steht noch kein `anim` für `repair`).
  - `GAME.view(stallId)` muss `count`, `asleep`, `locked` und `state` liefern.
- **WORLD:**
  - `penInfo(id)` für alle Stall-Instanzen anlegen und bei Verschieben/Kauf neu setzen (`house` bzw. `shelter`, Laufrechteck `x0..z1` ohne Stall, `sleep`).
  - Für `schweine` zusätzlich `mud:{x,z,r}` (die Suhle). Für `trueffel` gern einen Baumstumpf; die Schweine wühlen überall.
  - Den Anker der Nachbarn weiter wie in Runde 2 erbeten mit `CHARS.topY+0,3` setzen.
- **UI:** Im Bearbeiten-Modus zusammen mit `WORLD.hideObject(id,true/false)` auch `CHARS.hideAnimals(id,true/false)` aufrufen.

## Leistung Runde 4
| Tier | Dreiecke | Draw Calls |
|---|---|---|
| Schwein | ≈ 1 250 | 5 für alle Schweine samt Ferkeln |
| Huhn, Kuh | wie vorher | wie vorher |

- Die Farben je Instanz (Schlamm, Rasse, Hühnerfarbe) werden ohne neue Objekte geschrieben.
- Das Raster wird nur bei Umbau neu eingelesen, nie in jedem Bild.

## Testnachweis Runde 4 (`shots/chars_r4_*.png`)
- `chars_r4_bentheimer`: Bentheimer mit Ferkeln.
- `chars_r4_trueffel`, `chars_r4_trueffel_nah`: Trüffelschweine mit Ferkel.
- `chars_r4_suhle`: Suhle und Wühlen.
- `chars_r4_schweine_nacht`: Seitenlage, „Z“, Schlamm-Schwein.
- `chars_r4_overview`: 4 Ställe gleichzeitig.
- `chars_r4_verschoben`: Stall verschoben, Tiere gezogen mit.
- `chars_r4_bauen`, `chars_r4_fuettern`, `chars_r4_anims`: neue Arbeitsbewegungen.
- Die Tests liefen mit nachgebildeten `GAME.objects`/`GAME.view` (`/home/claude/chars_test/r4*.json`). Sobald GAME und WORLD Runde 4 liefern, bitte mit `python3 build.py --out dist_chars/real.html` nachtesten.

---

# Runde 5 (TEAM_SPEC 12.5)

Stand: Getestet mit Platzhalter-Welt und mit echten `game.js`/`ui.js`/neuer `layout.js` (Dorf, Türen, größerer Hof) – ohne Konsolenfehler. Der Gesamtbau mit der echten Welt startet zurzeit nicht (`world.js` → `bWeg`: „reading 'base'“, Welt ist mitten im Umbau); mit der echten Welt also noch **nicht** geprüft.

## Fertig
- **Alfons Tenbrink:** weißes Haar, buschige weiße Brauen, grauer Anzug, weißer Kragen, grüne Schützenkrawatte. Er ist immer als fünfter Nachbar angelegt (`npc:alfons`), auch wenn `DATA.npcs` ihn nicht enthält; sichtbar wird er, sobald `GAME.npcPlan('alfons')` einen Plan liefert.
- **Porträts für die UI:** `CHARS.portrait(id, size=256)` liefert ein PNG (Data-URL, durchsichtiger Hintergrund) als Brustbild der echten 3D-Figur – für `heinz`, `aenne`, `jupp`, `marlies`, `alfons` und `du`. Einmal je Figur gerendert und gemerkt (`chars_r5_grid.png`, Mitte).
- **Dorf und Zuhause:**
  - Nachbarn folgen Plänen in jedem Gebiet (`hof`, `dorf`, `wald`). Wechselt ein Nachbar das Gebiet, geht er im sichtbaren Gebiet zum Wegweiser und kommt im Zielgebiet am Ankunftspunkt an; ungesehen wird er direkt versetzt.
  - Bei `act` `weg`/`zuhause`/`schlafen`/`drinnen` geht er zur Haustür `LAYOUT.spots.tuer_<id>` und verschwindet im Haus. Morgens kommt er dort wieder heraus. Fehlt die Tür, gilt das alte Verhalten (über die Landstraße aus dem Bild).
  - Unbekannte Gebiete oder fehlende Spots führen zu keinem Fehler (Figur bleibt unsichtbar).
- **Dorfleben (sparsam):** bis zu 3 namenlose Dorfbewohner (Frau, Kind, Wanderer) schlendern zwischen den `d_*`-Spots. Je fertigem Dorfprojekt (`baeckerei`, `kneipe`) und als Bürgermeister kommt einer dazu; vorher ist das Dorf leer. Nur gerechnet und gezeichnet, wenn das Dorf zu sehen ist; nachts sind sie weg.
- **Schlafen:** Bei `'sleep'` geht die Spielfigur vom Standplatz in den Kotten (wird kleiner, verschwindet), kommt nach ca. 2,6 s heraus und streckt sich. `CHARS.sleeping` zeigt den Zustand. Jeder neue Auftrag (`avatarGo`/`avatarDo`/`place`) bricht das sauber ab.
- **Antippen klappt immer:**
  - Trefferzylinder jetzt Ø 3 m und 3,9 m hoch, immer aktiv, solange die Figur zu sehen ist (auch im Gehen, nachts, im Dorf).
  - Beim Antippen bleibt die Figur stehen und winkt (wie bisher). Neu: Solange ein Auftrag für sie in `GAME.queue` steht oder ihre Karte offen ist, **bleibt sie stehen** und schaut zur Spielfigur. Vorher lief sie weiter, die Spielfigur kam am alten Ort an und das Gespräch öffnete sich nicht.
- **Säen:** neue Bewegung `saeen` (Saat aus dem Korb streuen, Schritt auf der Stelle; Aliasse `saen`, `saat`, `einsaeen`, `aussaat`).
- **Größere Karte:** Reisende und Kartenränder richten sich nach `LAYOUT.areas.hof.bounds`; Stand- und Kundenposition kommen aus dem Lageplan.

## Bitte an andere Rollen
- **WORLD:** Start der echten Welt reparieren (`bWeg`). Pickables müssen vor Objekt-Trefferkästen gewinnen, sonst hilft der größere Zylinder nichts.
- **GAME:** Für das Zuhause reicht `act:'zuhause'` (oder `'weg'`) im Plan; Position wird aus `tuer_<id>` genommen. Säen bitte mit `avatarDo('saeen', sek)`.
- **UI:** `CHARS.portrait(id)` kann im Dialogfeld statt bzw. neben den SVG-Porträts genutzt werden (gibt `null`, solange CHARS nicht bereit ist).

## Testnachweis Runde 5
- `shots/chars_r5_grid.png` (Nachbarn mit Alfons, Porträts, Säen), `chars_r5_nachbarn.png`, `chars_r5_portraits.png`, `chars_r5_saeen.png`.
- Schrittweise geprüft (`/home/claude/chars_test/r5b.json`, `r5c.json`): Heimweg zur Tür → unsichtbar → morgens an der Tür wieder da; Stehenbleiben bei Auftrag in der Warteschlange; Schlaf-Ablauf (hinein, unsichtbar, heraus, `strecken`); Änne geht vom Hof ins Dorf nach Hause und erscheint später am Dorfplatz.
- Nicht im Bild geprüft: das Strecken selbst (nur der Zustand) und die Dorfbewohner (brauchen fertige Dorfprojekte und die echte Dorf-Welt).

## Nachtrag Runde 5 – Gegenkandidaten (TEAM_SPEC 12.8)
- Zwei neue Figuren mit Porträt, immer angelegt als `npc:gisela` und `npc:ludger`; sichtbar und im Dorf unterwegs, sobald `GAME.npcPlan(id)` einen Plan liefert (gleiche Logik wie die Nachbarn, Haustür `tuer_<id>` falls vorhanden).
  - **Gisela Vornholt:** grauer Bob, hellblaue Bluse, grüne Steppweste, dunkle Hose.
  - **Ludger Averbeck:** kräftig (breiter Rumpf), dunkles kurzes Haar, dunkler Schnurrbart, ockerfarbenes Arbeitshemd, offenes dunkelblaues Sakko.
- `STORY.rivals` gab es beim Bauen noch nicht; das Aussehen ist nach der Kurzbeschreibung gewählt und steht in `LOOKS.gisela`/`LOOKS.ludger` (Farben dort leicht anzupassen).
- `CHARS.portrait('gisela'|'ludger')` liefert die Porträts.
- Dafür fasst der Figuren-Atlas jetzt 5×5 Zellen à 204 px (vorher 4×4 à 256 px), weiterhin 1024².
- Nachweis: `shots/chars_r5_alle.png` (alle sieben Figuren mit Porträts). Nur mit der Platzhalter-Welt geprüft.

## Nachtest Runde 5 gegen die echte Welt (21.12.)
- **Behoben (mein Fehler aus Runde 5):** Der Trefferzylinder der Nachbarn war durch einen Zeilenkommentar nie an der Figur und nie bei `WORLD.addPickable` angemeldet – Antippen von Figuren ging seit Runde 5 gar nicht. Jetzt wieder angemeldet.
- **Behoben:** Boden-Tipp im Bearbeiten-/Platzier-Modus bewegt die Figur nicht mehr (`UI.busy()` bzw. `UI.state.edit`, robust). Geprüft.
- **Offen bei WORLD (blockiert das Antippen):** `world.js` `tap()` ruft `visibleChain(...)` auf, die Funktion gibt es nicht → Seitenfehler „visibleChain is not defined“ bei jedem Tipp, sobald ein Pickable angemeldet ist. Mit einer im Test nachgereichten Funktion klappt es: 3 von 3 Tipps auf den gehenden Alfons im Dorf öffnen seine Karte, er bleibt stehen.
- **Geprüft und in Ordnung:** Kauf von Hühnerhof, Kuhweide, Schweinestall, Trüffelgehege über `GAME.buy` → Tiere erscheinen in den `penInfo`-Flächen (Bentheimer in der Suhle mit Ferkel, Trüffelschwein am Baumstumpf); Reise ins Dorf, Raster fürs Dorf; Nachbarn gehen abends zu `tuer_<id>` bzw. über den Wegweiser ins Dorf; Schlaf-Ablauf vor dem Kotten mit Strecken (`shots/chars_r5w_grid.png`).
- **Nicht geprüft:** `GAME.sleep()` selbst – `dev.repairAll()` hat den Kotten im Test nicht auf `ok` gebracht (`canSleep`: „muss erst repariert werden“); ich habe `'sleep'` direkt gesendet. Gisela/Ludger hatten noch keinen Plan, Dorfbewohner brauchen fertige Projekte.
