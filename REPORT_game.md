# REPORT – Spielsysteme (`game`)

## Runde 5 – Schnittstelle (lauffähig; ergänzt/ändert Runde 4)
**Felder (12.1)** – Shop hat nur noch `feld` (leer); `LAYOUT.start` = 3 leere Felder `p1–p3`. Nach der Ernte ist das Feld leer.
- `GAME.objects()`-Eintrag eines Feldes: `crop` = aktuelle Sorte oder `null` (ändert sich am selben Objekt).
- `view(feldId)`: `{type:'feld', crop|null, state:'leer'|'waechst'|'reif', stage 0..3, ripe, stars …}` (bei Feldern ersetzt `state` den Objektzustand, außer während der Bauphase: dann `'bau'`).
- Karte eines leeren Feldes: `icon:'saat'`, `crops:[{crop,name,seed,lv,locked,grow,yield}]`, Aktionen `saeen:<sorte>` (`need.taler` = Saatpreis, `get` = Ertrag, `crop`). Saat: Weizen 0, Möhren 2, Kartoffeln 3 (ab Lv 2), Grünkohl 5 Taler (ab Lv 4). Säen kostet keine Energie.
- `GAME.enqueue(id,'saeen:weizen')` oder `enqueue(id,'saeen',{crop})` (ohne Sorte: zuletzt gesäte bzw. Weizen) → `CHARS.avatarDo('saeen', 1.6)`. Marker leeres Feld: `{icon:'saat', ready:true}` (**neues Symbol `saat`**).

**Bauzeiten (12.7)** – Jedes gekaufte Objekt startet als Baustelle: `state:'bau'`, `view().progress` (0..1, 5-%-Schritte) und `view().left` (s, 5-s-Schritte), Marker `{icon:'uhr', text, bau:true}`, Karte mit `status` „Baustelle – noch 1 min“, `progress`, `left`, keine Aktionen. Danach `'ok'` (Ereignis `'obj'`), Tiere ziehen erst dann ein (`count` steht in `view`, Produktion startet erst bei `'ok'`), Bäume wachsen ab dann.
- Zeiten `DATA.shop[].items[].time` (s) und im Shop-Eintrag `time`: Feld 20, Deko 10, Bäume/Sträucher 60, Hühnerhof 120, Kuhweide 240, Backhaus 300, Schweinestall 360, Trüffelgehege 480. Verschieben kostet keine Zeit (auch während der Bauphase möglich).
- Ausbaustufen: `GAME.upgrade(id)` bezahlt sofort, Stufe kommt nach `DATA.upTime` (★2 30 s, ★3 90 s, ★4 4 min, ★5 10 min); Objekt bleibt nutzbar. `view().upgrading`, `view().upProgress`; Karte `upgrade:{busy:true, left, progress, label:'Wird ausgebaut auf Stufe 3'}`.

**Backhaus** – kein Lageplan-Objekt mehr: Shop-Kategorie `gebaeude`, Schlüssel `ofen`, ab Lv 4, max 1, 300 Taler, Typ `ofen`, Grundfläche 4,6×4×5. Die Backhaus-id ist also `p<n>`; GAME sucht es über den Typ. `DATA.repair.ofen` gibt es nicht mehr.
**Hofstand** – Ruine, reparierbar ab **Level 7** (120 Taler + 8 Holz, 90 s). Tagesaufgabe „Verkaufe am Hofstand“ ab Lv 7.
**Angel-Pause** – nach jedem Versuch 3 min: `view('angel').cooldown` (s, 10-s-Schritte), Marker `{icon:'uhr', text:'2 min', item:'fisch', pause:true}`, Karte `status` „Die Forellen sind verscheucht – …“, `cooldown`/`left`, Aktion gesperrt (`why` „Pause – noch 2 min“). Angeln steht nur einmal in der Warteschlange.
**Schlafen** – `GAME.canSleep()` → `{ok, why}` (Kotten repariert, 21:00–05:59, Warteschlange leer); `GAME.sleep()` → `{ok,msg}` reiht „Schlafen gehen“ am Kotten ein (Figur läuft zur Tür), dann Sprung auf 06:00 über `CORE.offset`, Energie voll, Ereignis `'sleep' {from, to}` (ms-Zeitstempel), Meldung „Guten Morgen! …“. Die Kotten-Karte hat die Aktion `schlafen` und `card.sleep = canSleep()`. `CORE.offset` wird im Spielstand (`S.off`) gespeichert und beim Laden gesetzt. Neues Symbol `mond` für die Aktion.

**Geschichte (12.4)** – liest `STORY`; Szenen nie während einer Arbeit, immer nur eine offen.
- Ereignis `'scene' {id, lines:[{who, name, text, mood}], chapter:{id,title,intro}|null (nur beim ersten Auftritt eines Kapitels), event:'wahl'|'schuetzenfest'|null, side, task:{text}|null}` → UI zeigt das Dialogfeld und ruft danach **`GAME.sceneDone(id)`** (erst dann gilt die Szene als gesehen, Belohnung/Aufgabe/Wahl werden wirksam). `name` ist leer beim Erzähler.
- `GAME.story()` → `{chapter:{id,title,intro,index,count}, task:{text, done, progress:{have,need}|null, scene}|null, progress:{seen,total}, open, fest}`; Ereignis `'story'` bei Änderung. `GAME.tip()` liefert jetzt die laufende Aufgabe als Heinz-Hinweis (`{who:'heinz', id:'task:<szene>', text, task:true}`; dazu wie bisher Energie leer / Scheune voll); `tipPause/tipsOff/tipSkip` bleiben.
- Auslöser wie vom Autor beschrieben (UND, `level`/`hour` = mindestens, `side` ersetzt keine Aufgabe, `unlocked`: `ausbau`, `wahl`, `schuetzenfest` sowie Shop-Schlüssel, Reparatur-ids, Projekt-ids, `dorf`), Ziele zusätzlich `invest`, `invests`, `have`, `count`. `first`-Zähler: `ernte, saat, auftrag, angeln, backen, verkauf, schlafen, dorf`.

**Dorf, Nachbarn** – Reisen ins Dorf über `weg:hof-dorf` ab **Level 3**; Wald ↔ Dorf geht automatisch über den Hof. `GAME.npc(id)` → wie `npcs()`-Eintrag + `{area, x, z, spot, home, homeArea}`. `npcs()` enthält jetzt auch **`alfons`**. Tagespläne: `STORY.npcs`/`npcPatch` (before/after) + `DATA.planFix` (siehe unten); nachts `act:'weg'` an `tuer_<id>`; `npcPlan(id).area` kann `'dorf'` sein.
**Dorfprojekte** – `GAME.projects()`, `GAME.project(id)` → `{id, name, desc, npc, lv, state:'gesperrt'|'offen'|'bau'|'done', locked, why, items:[{item,name,need,given,have}], taler:{need,given}, time, progress, left, done, can, effect, text}`; `GAME.projectGive(id, item?)` → `{ok, msg, given, full}` (ohne `item`: alles Mögliche inkl. Taler; `item:'taler'` nur Taler). Ereignisse `'project' {id}`, beim Fertigwerden zusätzlich `'town' {id}`. Bäckerei ab Lv 5, „Linde“ ab Lv 8 und erst nach der Bäckerei. Danach: Rezepte Butterkuchen bzw. Bratkartoffeln mit Speck, Ännes/Jupps Aufträge zahlen 25 % mehr, neue Tagespläne.
- Fixe Objekte `baeckerei`/`kneipe`: `view` hat `project` (Zustand) und `open`; Karte `project`, Aktion `oeffnen` mit `panel:'projekt'` (Ereignis `'panel' {name:'projekt', id}`), Marker Hammer/Uhr.
**Wahl (12.8/12.9)** – man wird nicht mehr automatisch Bürgermeister.
- `GAME.election()` → `{phase:'keine'|'offen'|'wahlkampf'|'wahl'|'amt'|'fremd', running, text, options:[6], picked:[2], rivals:[{id,name,short,role,program:[2 Namen],programText,slogan,poster,effect}], days, term, termText, poll:{du,gisela,ludger,total}|null, promises:[{id,kind,name,promise,desc,done,progress,have,need,item}], termLeft, record:{kept,broken,terms,wins,votes}, trust (Dorfvertrauen 0–100), result:{votes,winner,won,tie,day}|null, mayor, fremd:{id,name,effect,until}|null, canRun, canVote, why}`.
- Option: `{id, kind:'invest'|'ziel', name, promise, desc, likes:{nachbar:0–3}, popularity, difficulty:'leicht'|'mittel'|'schwer', hard, cost?, time?, goal?, picked}` – Vorrat = `STORY.invests` (noch nicht fertig) + `STORY.pledges`, je Wahl neu gemischt.
- Ablauf: Phase `offen` (ab Level 10, Bäckerei + „Linde“ fertig) → `GAME.electionRun()` (6 Vorhaben, 2 Gegner) → `GAME.electionPick([id,id])` → `wahlkampf` (2 Spieltage; Gespräche, Geschenke, Aufträge heben die Umfrage) → `wahl` → `GAME.electionVote()` → `{ok, result}`. Sieg → `amt`, sonst `fremd` (Gegner regiert, sein `effect` gilt, keine Investitionen/Gemeindekasse).
- **Amtszeit = ein Spieljahr** (`STORY.election.term` bzw. `CORE.YDAYS` = 120 Spieltage ≈ 48 h echt). Am Ende Bilanz: je gebrochenem Versprechen Dorfvertrauen −25 und −1 Herz bei allen, je gehaltenem +15 und Vertrauen; danach wieder `offen` (neu aufstellen; bis zum Ergebnis bleibt man im Amt). Nach fremder Amtszeit ebenfalls `offen`.
- 40 Stimmen: 5 Nachbarn × 4 (Familien) + 20 Haushalte; Anteil aus Herzen, Beliebtheit des Programms (`likes`), Wahlkampf-Taten, Bilanz und Dorfvertrauen gegen `lean` der Gegner. **Gleichstand:** Der Amtsinhaber bleibt; ohne Amt braucht man mehr Stimmen als jeder Gegner. `result.winner` passt immer zu `result.won`, `result.tie` zeigt den Gleichstand.
- Ereignis `'election' {phase, run?, picked?, result?, termEnd?:{kept,broken}}`; `'mayor' {is}` bei Amtsantritt/-verlust. `election().text` = Statustext aus `STORY.election.ui` (mit `{tage}`, `{zeit}` wie „3 Monate“, `{n}`, `{name}`; kurz vor Ende die `knapp`-Fassung).
- Dorfziele: `GAME.kasseGive(taler)` (Gemeindekasse), `GAME.pledgeGive(id)` (Waren, z. B. Brote für die Schule – je Jahreszeit 15), Aufträge/verkaufte Waren/Herzen zählen von selbst.
- Szenen: `unlocked` kennt `wahl, kandidatur, wahlkampf, wahlabend`; wiederkehrende Szenen aus `STORY.election.scenes` (Wahlabend, Sieg, Wiederwahl, Niederlage je Gegner, gehalten/teils/gebrochen, Neuwahl, Ende fremder Amtszeit) und Alfons’ Zwischenstand je Jahreszeit (`w_zwischen_<jahreszeit>`) kommen als normales `'scene'`.
- Gegner als Figuren: `GAME.npcPlan('gisela'|'ludger')` liefert nur in `wahlkampf`/`wahl`/`fremd` einen Plan (Dorf), sonst `null`; `GAME.card('npc:gisela')` (`rival:true`), `GAME.talk('gisela')` bzw. `enqueue('npc:gisela','sprechen')` → `'dialog'` mit ihren Sprüchen. Rathaus-Karte: `election`, Aktion `{key:'wahl', panel:'wahl'}`; Marker `{icon:'wahl'}` (**neues Symbol**).
**Bürgermeister** – `GAME.mayor()` → `{is, since, can, phase, reqs}`. Gemeindekasse: je Spieltag 20 + 15 Taler je fertiger Investition (nur im Amt).
**Investitionen** – `GAME.invests()` / `GAME.invest(id)` → `{id, name, desc, effect, cost:{taler,items}, time, lv, needs, state:'gesperrt'|'offen'|'bau'|'done', locked, why, can, progress, left, done, text}`; `GAME.investStart(id)` → `{ok,msg,time}` (nur im Amt). Zeiten = Vorschlag des Autors × 6 (48–120 min). Fertig: Ereignis `'town' {id}` + Abschluss-Szene. Wirkung: Dorfstraße/Laternen +1 Vertrauen, Spielplatz +2, Landstraße: Stand verkauft 30 % schneller, Wochenmarkt: +3 Verkaufsplätze und Preise bis +20 %, Bushaltestelle: neue Aufträge doppelt so schnell und +10 % Lohn. `rathaus`-Karte: als Bürgermeister Aktion `panel:'rathaus'`, `card.mayor`.


## Runde 4 – Schnittstelle (Stand: lauffähig, Felder verbindlich)
**Objekte** – `GAME.objects()` → immer **dasselbe Array** (nur lesen). Jedes Objekt bleibt dasselbe JS-Objekt, solange es existiert (Verschieben ändert es an Ort und Stelle).
```
{id, key, type, crop?, area, x, z, rot, w, d, h, stand:[x,z]|null, lv, movable, ruin, state, name, to?}
```
- Feste Objekte (aus `LAYOUT.objects`): `id` wie im Lageplan, `key = type`, `movable:false`, `ruin` = Startet als Ruine (bleibt `true` auch nach der Reparatur), `state` = `'ruine'|'bau'|'ok'` (Nicht-Ruinen immer `'ok'`).
- Platzierte Objekte (Startfelder + Shop): `id = 'p<Nummer>'` (Startfelder `p1, p2, p3`), `key` = Shop-Schlüssel (`'feld:weizen'`, `'huehner'`, `'d_bank'` …), `type` = Bauart (`feld`, `huehner`, `kuehe`, `schweine`, `trueffel`, `apfel`, `hasel`, `kirsche`, `d_bank`, `d_laterne`, `d_kuebel`, `d_zaun`, `d_vogelhaus`, `d_heu`), `crop` nur bei Feldern, `area:'hof'`, `movable:true`, `ruin:false`, `state:'ok'`, `lv:1`.
- `rot` = 0|1|2|3 = Drehung um y um rot·90° (three.js `rotation.y = rot·π/2`). Vorderseite/Arbeitsplatz: 0 → +z, 1 → +x, 2 → −z, 3 → −x. **`w`/`d` sind schon gedreht.**
- `stand` = Arbeitsplatz vor der Vorderkante (Felder/Ställe 0,8 m, Bäume 0,7 m); Deko hat `stand:null`.
- Grundflächen (rot 0, `w × d × h` in m): Feld 4,4×4,4×1 · Hühnerhof 8×7×3 · Kuhweide 9×8×3,6 · Schweinestall 8×7×2,6 · Trüffelgehege 7×6×2,4 · Apfel-/Kirschbaum 3,4×3,4×5 · Haselstrauch 2,6×2,6×3 · Bank 2×1×1 · Laterne 0,6×0,6×2,6 · Kübel 1×1×0,9 · Zaunstück 3×0,4×1 · Vogelhaus 0,8×0,8×2,2 · Heuballen 1,6×1,2×1,2 (`DATA.foot`).

**Ereignisse**
- `'objs' {added:[ids], removed:[ids], moved:[ids]}` – Kauf, Verschieben, Entfernen; bei einem ganz neuen Spielstand (Cloud, „Neues Spiel“) einmal mit allen platzierten ids in `removed` **und** `added` → erst entfernen, dann anlegen. Zusätzlich kommt dann `'state'`.
- `'obj' {id}` bei jeder Änderung von `view(id)`, also auch Ruine → Bau → fertig und Baufortschritt (in 5-%-Schritten).

**Zustand** – `GAME.view(id)` hat zusätzlich `state` und bei `'bau'` `progress` (0..1). Tiere je Stall-Instanz wie bisher (`count, asleep, ready …`).
- Neue Typen: `schweine` (Bentheimer, Ware `speck`), `trueffel` (Trüffelschwein, Ware `trueffel`, findet nur mit 60–90 % Wahrscheinlichkeit etwas), `kirsche` (Ware `kirschen`, View wie Apfel: `ripe, fruit`), Deko (`{type, state, locked:false}`).

**Ruinen** – Karte (`GAME.card(id)`) einer Ruine: `state`, `repair:{lv, cost, items, energy, time, xp, reqs:[{label,done}], can, why}`, Aktion `{key:'reparieren', label:'Reparieren', need:{energy, items, taler}, get:{xp}}`; in der Bauphase `progress`, `left` (s).
- Reparieren läuft über die Warteschlange: `GAME.enqueue(id,'reparieren')` → hinlaufen → `avatarDo('bauen', 3)` (`DATA.repairAnim/repairSec`) → Kosten werden **beim Arbeitsbeginn** bezahlt → `state:'bau'` → nach `time` automatisch `'ok'` (+ XP, Meldung).
- Marker: Ruine `{icon:'hammer', ready:<bezahlbar>}`, zu niedriges Level `{icon:'lock', text:'Lv 3'}`, Bau `{icon:'uhr', text:'25 s', bau:true}`. **Neues Symbol `hammer`.**
- Kosten (`DATA.repair`): Kotten Lv 1 – 30 Taler, 3 Energie, 30 s · Scheune Lv 1 – 20 Taler + 4 Holz, 3 Energie, 45 s · Hofstand Lv 2 – 40 Taler + 4 Holz, 60 s · Angelsteg Lv 3 – 50 Taler + 4 Holz, 60 s · Brücke Lv 3 – 80 Taler + 6 Holz, 90 s · Backhaus Lv 4 – 150 Taler + 8 Holz, 5 Energie, 120 s.
- Wirkung: Scheune als Ruine fasst 50 Waren, repariert 100 (dann ausbaubar). Hofstand: `stallPut` erst nach Reparatur (`GAME.stall().open`, `.why`). Angeln nur mit fertigem Steg, Backen nur mit fertigem Backhaus. Brücke: begehbar ab `view('bruecke').state==='ok'`, alle Nachbarn +1 Vertrauen.

**Shop** – `GAME.shop()` →
```
[{cat:'tiere'|'felder'|'baeume'|'deko', name, items:[{key, type, crop?, name, price, lv, owned, max, locked, why, afford, w, d, h, desc, icon, xp}]}]
```
`price` steigt je vorhandenem Stück derselben Sorte (`step`), `max` hängt vom Level ab, `locked` = Level zu niedrig oder Höchstzahl erreicht (`why` z. B. „Ab Level 4“, „Höchstzahl erreicht (3/3) – mehr ab Level 4“), `afford` = genug Taler, `icon` = Waren-Symbol bzw. Deko-Schlüssel.

**Platzieren**
- `GAME.footprint(keyOrId, rot)` → `{w, d, h}` (gedreht; bei einer id ohne `rot` die aktuelle Drehung).
- `GAME.canPlace(keyOrId, x, z, rot)` → `{ok, why}`. Prüft: ganze Fläche in `LAYOUT.buildZone`; `WORLD.buildable(area,x,z)` auf einem 0,5-m-Raster der Fläche (wenn vorhanden – sonst eigene Prüfung: Pättkes/Hofplatz, Straße, Bach, Lageplan-Deko); ≥ 0,4 m zu allen anderen Objekten; keine fremden Arbeitsplätze und keine Nachbar-Treffpunkte (`LAYOUT.spots`) überdeckt; eigener Arbeitsplatz frei (nicht in Objekten, Bach, Straße, `WORLD.isBlocked`). Beim Verschieben zählt das Objekt selbst nicht.
- `GAME.findSpot(keyOrId, x?, z?, rot?)` → `{x, z, rot}` | `null`: nächste gültige Stelle im 1-m-Raster (Standard: Hofmitte) – für „Kaufen startet in der Bildmitte“.
- `GAME.buy(key, x, z, rot)` → `{ok, msg, id}` (Taler, Level, Höchstzahl, `canPlace`; neue Felder/Bäume starten frisch, Ställe leer). Bei Fehlern **keine** Meldung von GAME – bitte `msg` anzeigen.
- `GAME.move(id, x, z, rot)` → `{ok, msg}` (nur `movable`, nicht während das Objekt in der Warteschlange steht).
- Zusätzlich: `GAME.remove(id)` → `{ok, msg, coins}` (Abbauen, halber Grundpreis zurück).

**Waren neu:** `speck`, `trueffel`, `kirschen` (Symbole bitte in der UI).


Dateien: `src/data.js` (globales `DATA`), `src/game.js` (globales `GAME`), beide als IIFE, keine weiteren Top-Level-Namen.
Tests: `test/game_logic.js` (Node, ohne Browser), `test/game_browser.py` (Playwright/SwiftShader). Screenshots: `shots/game_*.png`.

## Was fertig ist
- **Spielstand**: neues Spiel = Level 1, 120 Taler, Energie 70, Startware (2 Weizen, 1 Ei, 1 Möhre), 4 einfache Startaufträge. Laden aus localStorage `hof2-spielstand` und Claude-Cloud `data/users/<id>/hof2` wie in `hof5.html` (`load/save/push/cloud`, `snap.metadata.fromCache`, 2,5-s-Entprellung). Geschrieben wird **nur, wenn wirklich gespielt wurde** (`S.played`); Startdaten werden beim Laden nie gespeichert. Neuerer Cloud-Stand wird übernommen (Warteschlange geleert, Ereignis `'state'` + alle Einzelereignisse). Speichern alle ≤ 4 s nach Änderungen, bei `pagehide` und beim Verstecken der Seite. `CORE.setEpoch(S.epoch)`.
- **Offline-Fortschritt**: alles läuft über Zeitstempel (`CORE.now()`), beim Laden/Wiedersichtbarwerden wird nachgerechnet (Energie, Tiere nur in den Tagesstunden, Felder/Bäume/Wald, Ofen, Stand-Verkäufe, Aufträge). Begrüßung „Willkommen zurück! Während du weg warst, …“.
- **Energie**: max 70, +1 je 90 s, über das Maximum durch Level-up (+15), Herz-Geschenke (+5) und Tagesbonus (+20). Abzug erst beim Start der Arbeit.
- **Warteschlange** (max. 6): steuert `CHARS.avatarGo / avatarTravel / avatarDo`, wechselt bei Bedarf selbst das Gebiet (Wald-Auftrag vom Hof aus → läuft hin), Zeitlimits gegen hängende Promises, Fehler werden abgefangen. Prüft vorab und beim Start erneut (reif? Energie inkl. Vormerkungen? Platz im Lager?) mit freundlichen Meldungen. `cancel(uid)` (nicht während der Arbeit).
- **Objekte**: Felder fest einer Sorte, wachsen nach der Ernte selbst nach (Stufen 0–3); Hühner/Kühe produzieren nur 6–22 Uhr Spielzeit, schlafen nachts, Nester/Euter haben ein Maximum; Apfel, Haselnuss, Pilze, Holz, Brombeeren wachsen nach; Angeln mit `'fish:start'` → `GAME.fishResult(true|false)` (Zeitlimit 45 s); Backhaus mit je einer Aktion pro Rezept (Brot ab Lv 4, Apfelkuchen ab Lv 6) und „Herausholen“; Lager mit Kapazität (100 → 400), Ausbau über das Speicher-Objekt (Taler + Holz).
- **Ausbau ★1–★5** für Felder, Bäume, Wald, Tiere, Angelsteg, Backhaus, Speicher: Bedingungen Level + „X-mal geerntet/gesammelt/gemolken/gebacken“ + Taler (+ Holz), Wirkung in Worten („+1 Ertrag“, „15 % schneller“, „+1 Huhn“, „Platz für 220 Waren“).
- **XP/Level** (max 30) mit Belohnung (Taler + Energie) und automatisch erzeugter Freischaltliste aus `LAYOUT.lv`, Rezepten und Ausbaustufen.
- **Auftragsbrett**: 4 Plätze, je Familie höchstens ein Auftrag, Vorlagen je Familie (gewichtet, nur bereits herstellbare Waren), Lohn Taler + XP + Herz-Punkte, Nachrücken nach 30 s (Abgabe) bzw. 60 s (Ablehnen).
- **Verkaufsstand**: 6 Plätze, je 1–10 Stück, Preis innerhalb der Spanne; Reisende kaufen nach Zufallszeit (billigster Preis ≈ 35–80 s, teuerster ≈ 4–7 min), auch offline; `'stall:sold'`, „VERKAUFT!“-Meldung, Abholen oder Ware zurücknehmen.
- **Nachbarn** (Figurenbuch): Heinz Brüning (Nachbar), Änne Hölscher (Bäckerin), Jupp Wewer (Wirt, „Zur Linde“), Marlies Kemper (Lehrerin). Je Rolle, Familie, Vorlieben, Tagesablauf je Stunde an `LAYOUT.spots` (nachts `weg` zum Ausgang `west`/`ost`, ohne Überschneidungen – im Test geprüft), Gesprächszeilen in 3 Vertrauensstufen mit Münsterländer Färbung, Wetterzeilen, Geschenk-Reaktionen. Herzen 0–5: Gespräch einmal pro Spieltag +1, Lieblingsgeschenk +3 / sonst +1 (ein Geschenk pro Spieltag), Aufträge +1/+2; jedes neue Herz → `'gift'` mit Dankeschön.
- **Tagesaufgaben**: 4 Fähnchen (Feld · Tiere/Obst · Nachbarn · Hof/Wald), je Echtzeit-Tag neu und levelabhängig, Belohnung je Aufgabe + Bonus-Geschenk, wenn alle abgeholt sind.
- **Einstieg** `GAME.tip()`: Heinz führt durch Ernten → Eier → Auftrag → Stand → Nachbarn → Wald → Ausbau; dazu Hinweise bei leerer Energie und vollem Lager. `GAME.tipSkip(id)`.
- **Karten** `GAME.card(id)` für jeden Objekttyp und `npc:<id>`: Titel, Symbol, Untertitel, Sterne, Zustand in Worten („Der Weizen ist reif“, „Die ersten Halme sprießen – noch 44 s“, „Die Hühner schlafen im Stall. Ab 6 Uhr legen sie wieder.“, „Gesperrt – ab Level 5“), `need/get`, Aktionen mit `enabled/why`, Ausbau mit Bedingungen.
- **Ereignisse**: alle aus der Spec (`obj, inv, coins, energy, xp, levelup, queue, float, toast, job:start, job:done, fish:start, dialog, stall:sold, orders, npcs, daily, gift`).

## Ergänzungen / Abweichungen von der Schnittstelle
- Zusätzliche Funktionen: `GAME.hud()` (Energie, Max, Sekunden bis +1, Taler, Level, XP, XP-Bedarf, Lager), `energyInfo()`, `xpNeed(lv)`, `tipSkip(id)`, `reset()` (Neues Spiel), `save()`, `title(id)`, `itemName(k,n)`, `GAME.sync` (Text für den Speicherstatus).
- Zusätzliche Ereignisse: `'panel' {name}` (Info-Objekte öffnen ein Fenster: `auftraege`, `stand`, `lager`), `'state'` (ganzer Spielstand ersetzt), `'sync' {text}`.
- `enqueue(id, key, {silent, item, recipe})`: unbekannte Schlüssel fallen auf die passende Standardaktion zurück; bei Fehlern sendet GAME selbst einen `'toast'` (mit `silent:true` nicht). Aktionen mit `panel` öffnen statt einzureihen.
- Schenken: Karte liefert `{key:'schenken', choose:'item', likes}`; `gift(npcId,item)` sofort oder `enqueue('npc:x','schenken',{item})` mit Hinlaufen; ohne Ware wird die beste Lieblingsware gewählt. Reaktion kommt als `'dialog'`.
- Gespräch über die Warteschlange sendet `'dialog'`; ein direkter Aufruf von `talk()` liefert nur das Ergebnis.
- Marker-Symbole zusätzlich: `warte` (mit Platz in der Warteschlange), `reden` (Sprechblase über Nachbarn, die heute noch nicht angesprochen wurden), `fisch`, `auftrag`, `taler`, `lager`; dazu `item` für das Warensymbol. Float-/Geschenk-Symbole: Waren-ids, `stern` (XP/Ausbau), `taler`, `energie`, `herz`.
- Spielzeiten bewusst kürzer als der Vorschlag in der Spec, nach Bastians Vorgabe im Konzept (wie Ninem: was auf Level 1 frei ist, dauert ca. 1 Minute, alles Spätere länger).

## Offene Punkte / Wünsche an die Projektleitung
- ~~`main.js` soll die Hot-Reload-Momentaufnahme an `GAME.init(d)` weiterreichen~~ – erledigt (Projektleitung), `GAME.init(d)` nutzt sie.
- ~~Start 06:00 vs. 07:00~~ – Start ist jetzt 09:00; die Spiellogik hängt nicht davon ab.
- Hinweis an die Oberfläche: `GAME.card()` erzeugt jedes Mal neue Objekte – bei offener Karte reicht Auffrischen 2–4× pro Sekunde (bzw. bei `'inv'`/`'obj'`).

## Balancing (kurz)
| Bereich | Werte |
|---|---|
| Felder (Zeit / Ertrag / ⚡ / XP) | Weizen 1 min / 4 / 1 / 2 · Möhren 2 min / 3 / 1 / 3 · Kartoffeln 3 min / 3 / 2 / 4 · Grünkohl (Lv 3) 5 min / 3 / 2 / 5 |
| Tiere (nur 6–22 Uhr) | Hühner 3 (bis 8), je 1 Ei / 2 min, max. 2 je Huhn, ⚡1 · Kühe (Lv 2) 2 (bis 6), je 1 Milch / 4 min, ⚡2 |
| Obst / Wald | Apfel 4 min ×3 · Haselnuss (Lv 3) 6 min ×3 · Pilze 3 min ×2 · Holz 4 min ×2 (⚡3) · Brombeeren 3 min ×3 |
| Backhaus | Brot (Lv 4): 3 Weizen, 4 min · Apfelkuchen (Lv 6): 2 Äpfel + 2 Weizen + 2 Eier, 8 min |
| Level (XP bis zum nächsten) | 10 · 30 · 60 · 100 · 150 · 210 · 280 · 360 · 450 · 550 · danach +110 … (bis Lv 30) |
| Belohnung Level-up | 15 + 5×Lv Taler, +15 Energie |
| Aufträge | Lohn ≈ 1,6 × Warenwert + 2 Taler, XP ≈ 1,2 × Waren-XP + 1, +1/+2 Herz-Punkte |
| Lager | 100 → 150 → 220 → 300 → 400 (60–850 Taler + 4–35 Holz) |
| Simulation „gieriger Spieler“ | Lv 3 nach ~1–2 min, Lv 4 nach ~5 min, Lv 6 nach ~20–28 min; ab ~30 min bremst die Energie. Ein Mensch ist etwa halb so schnell → **Lv 3 klar in den ersten 10 Minuten**, danach spürbar langsamer. |

## Testnachweis
- `node --check dist_game/_module.mjs` und `dist_game_all/_module.mjs`: ohne Fehler.
- `node test/game_logic.js`: **100 ok, 0 Fehler** (Neues Spiel, nichts gespeichert vor dem Spielen, Ernte über Warteschlange, Nachwachsen, Hühner tagsüber/nachts, Auftrag + Nachrücken, Stand mit Zeitversatz, Level-up mit Freischaltungen, Wald hin/zurück + automatisches Zurücklaufen, Angeln, Backhaus, Ausbau Feld/Speicher, Gespräch/Geschenk/Herzen, Tagesabläufe ohne Überschneidung, Grenzen Energie/Lager/Warteschlange, Abbrechen, Tagesaufgaben, alle Karten, Speichern/Neuladen/Offline, Cloud-Attrappe inkl. `fromCache`, Balancing-Simulation).
- `python3 test/game_browser.py dist_game/index.html` (nur game echt): **19 ok, 0 Fehler**.
- `python3 test/game_browser.py dist_game_all/index.html` (game + echte chars + echte ui, world Platzhalter): **19 ok, 0 Fehler**, keine Konsolenfehler außer blockierten Schriften; 28 Draw Calls / 41 256 Dreiecke.
- Screenshots: `shots/game_00_karte.png` (echte Oberfläche: Weizenfeld-Karte, Heinz-Tipp, Tagesaufgaben), `shots/game_01_laeuft.png`, `shots/game_02_wald.png`, `shots/game_03_hof.png`.

## Runde 2 (Review `REVIEW.md`, Abschnitt Spielsysteme)
**G1 (B) – Heinz-Hinweise pausierbar und abschaltbar**
- `GAME.tipPause(min = 3)`: blendet den aktuellen Hinweis für `min` **Echtzeit-Minuten** aus (3 „Spielminuten“ wären nur 3 Sekunden, weil 1 Spielminute = 1 s). Ist der pausierte Schritt vorher erledigt, erscheint der nächste fällige Schritt sofort; Zusatzhinweise (Energie leer, Lager voll) bleiben während der Pause aus. Rückgabe `{until, id}`. **Das ist die Funktion für das ×.**
- `GAME.tipsOff(bool)`: Menü-Schalter „Tipps von Heinz“. `tipsOff(true)` schaltet dauerhaft ab (wird im Spielstand gespeichert, bleibt nach Neuladen), `tipsOff(false)` schaltet wieder an und hebt eine Pause auf. Ohne Argument liefert `tipsOff()` nur den aktuellen Wert (`true` = aus).
- `GAME.tipSkip(id)` bleibt für „Schritt überspringen“: markiert den Schritt als erledigt und gibt danach 3 min ganz Ruhe (kein sofortiger Folgehinweis mehr). `tipSkip('alle')` = `tipsOff(true)`.
- Neues Ereignis `'tip'` (Daten: aktueller Hinweis oder `null`) bei jeder Änderung; `GAME.tip()` funktioniert unverändert.

**G2 (C) – Tiere nachts**
- Marker nachts (22–6 Uhr) immer `{icon:'zzz', item:'ei'|'milch'}` statt Hand. Bei den Hühnern ist `ready:true`, wenn Eier im Nest liegen – Eier einsammeln geht nachts weiter.
- Melken erst ab 6 Uhr: `enqueue` und die Prüfung beim Arbeitsbeginn melden „Die Kühe schlafen – ab 6 Uhr kannst du wieder melken.“, Karten-Knopf gesperrt mit „Schlafen – ab 6 Uhr“. Karte: „Die Euter sind voll. Jetzt schlafen die Kühe – ab 6 Uhr kannst du melken.“
- Daten: `DATA.types.huehner.night = true`, `DATA.types.kuehe.night = false`.

**G3 (C) – Herz-Punkte heißen jetzt „Vertrauen“**
- Nachbar-Karte: `actions[].get = {vertrauen: 1}` (Sprechen) bzw. `{vertrauen: 3}` (Schenken, mit `note: 'Lieblingsware +3 Vertrauen, sonst +1'`); dazu `card.vertrauen = {pts, need}` für den Fortschrittsbalken.
- `npcs()[i].vertrauen = {pts, need}` (die alten Felder `pts/ptsNeed` bleiben).
- `orders()[i].vertrauen` und `deliver()` → `{vertrauen}`; Meldung „Familie Brüning freut sich: +1 Vertrauen“, schwebende Zahl „+1 Vertrauen“ (Symbol `herz`). Das alte Feld `hearts` in Aufträgen bleibt als Alias, bitte in der UI `vertrauen` anzeigen. `gift()` liefert zusätzlich `vertrauen`.

**G4 (C) – Gebiet der Spielfigur wird gespeichert**
- `S.area` wird nach jeder Reise (auch beim automatischen Gebietswechsel) und laufend aus `CHARS.avatarPos()` mitgeschrieben.
- Nach dem Laden setzt GAME im ersten `update()` (dann sind CHARS und WORLD bereit) die Figur an den Ankunftspunkt des Gebiets: `CHARS.place(area, x, z)` + `WORLD.showArea(area, x, z)` (keine Wolken-Überblendung).
- Gibt es `CHARS.place` nicht, sendet GAME stattdessen das Ereignis `'area' {area, x, z, restore:true}` und behält das gespeicherte Gebiet, bis die Figur dort ist oder eine Reise stattfindet.
- Auch nach Übernahme eines Cloud-Stands oder „Neues Spiel“ (`reset()`) wird das Gebiet so hergestellt.

**Tests Runde 2**
- `node test/game_logic.js`: **124 ok, 0 Fehler** (neu: Abschnitt 18 – Pause, Weiterschalten nach erledigtem Schritt, `tipSkip` mit Ruhe, `tipsOff` inkl. Neuladen, Ereignis `'tip'`, Gebiet über `CHARS.place` und über Ereignis `'area'`, Kühe/Hühner nachts, Melken ab 6 Uhr, `vertrauen` in Karte/Aufträgen/Meldung).
- `python3 test/game_browser.py dist_game/index.html` (nur game echt): **21 ok, 0 Fehler**.
- `python3 test/game_browser.py dist_game_all/index.html` (**alle Module echt**, inkl. `world.js`): **22 ok, 0 Fehler**, keine Konsolenfehler außer blockierten Schriften; nach Neuladen stehen Figur und Ansicht wieder im Wald (`shots/game_04_neuladen.png`). Der Browser-Schritt zur Tipp-Pause war dort nur ein Rauchtest, weil die Einstiegs-Hinweise zu dem Zeitpunkt schon erledigt waren; die Pause selbst ist im Logik-Test geprüft.

## Nachtrag (Figuren 1,5× größer)
- Anker für schwebende Zahlen über Nachbarn (z. B. „+1 Vertrauen“): statt fest `y = 2.6` jetzt `CHARS.npcPos(id).top + 0.3`, Ersatz `CHARS.topY + 0.3`, sonst `3.1`. Hinweis: `npcPos().top` enthält laut chars.js schon +0,3 über dem Kopf (topY 2,79 → top 3,09), die Zahl startet also bei 3,39 m, etwa 0,6 m über dem Scheitel.
- G4 nutzt das echte `CHARS.place(area,x,z)`; im Gesamt-Build stehen Figur und Ansicht nach dem Neuladen wieder im Wald.
- Tests: `node test/game_logic.js` 124 ok, 0 Fehler. `game_browser.py dist_game_all/index.html` (alle Module echt) **23 ok, 0 Fehler** (neu: Höhe der Vertrauen-Zahl y = 3,39). `game_browser.py dist_game/index.html` (Platzhalter-Figuren) 22 ok, 0 Fehler (Ersatzhöhe 3,1).

## Runde 4 + 5 – Abschluss
**Umgesetzt**
- Runde 4: Objektmodell (`objects()`, `'objs'`), Ruinen mit Reparatur über die Warteschlange, Shop mit Preisen/Leveln/Höchstzahlen, Platzieren/Verschieben/Abbauen mit Prüfungen, Schweine (Bentheimer → Speck, Trüffelschwein → Trüffel), Kirschbaum, Deko.
- Runde 5 / 12.1: leere Felder mit Säen und Sortenwahl, ein Shop-Feld, Backhaus aus dem Shop (`gebaeude`), Hofstand ab Level 7, Angel-Pause 3 min, Schlafen 21–6 Uhr über `CORE.offset` (im Spielstand).
- 12.4: Story-Maschine für `STORY` (Auslöser/Ziele wie im Autor-Bericht), Dorf ab Level 3 mit Umstieg über den Hof, Alfons, Dorfprojekte Bäckerei/„Linde“ mit neuen Rezepten, Investitionen mit Wirkung, Gemeindekasse.
- 12.7: Bauzeiten für alle Shop-Objekte und Ausbaustufen; Tiere ziehen erst danach ein; Schlafen und Offline zählen mit. Eine Zeile zur Bauzeit in der Szene `e_shop` (story.js) ergänzt.
- 12.8/12.9: Wahl mit Kandidatur, 6 Vorhaben, 2 Gegnern, Wahlkampf, 40 Stimmen, Amtsjahr (120 Spieltage), Bilanz, Neuwahl.
- Kalender: nichts hängt mehr an 365/30/31 Tagen; Monats- und Jahreslänge kommen aus `CORE.MDAYS`/`CORE.YDAYS`.
- Spielstand-Version 3 (ältere Stände werden verworfen). Beim Laden greift GAME auf kein fremdes Modul mehr zu (`chef_toplevel`: keine Zugriffe).

**Abweichungen und eigene Entscheidungen**
- Tagespläne: `DATA.planFix` überschreibt Pläne aus `STORY.npcPatch`, damit jede Figur höchstens zweimal am Tag zwischen Hof und Dorf wechselt (Heinz bleibt auf dem Hof, Änne/Jupp/Alfons mit je einem Hof-Block). Im Test für alle Varianten geprüft: keine Überschneidung, ≤ 2 Wechsel.
- Rezepte nach den Projekten: Butterkuchen (Bäckerei) und Bratkartoffeln mit Speck (Kneipe); neue Waren `butterkuchen`, `bratkartoffeln`.
- Gegner-Effekte wie vom Autor vorgeschlagen: Gisela +10 % Taler je Auftrag, Ludger Shop-Bauten 10 % schneller.
- „Schneller ins Dorf“ (Dorfstraße) hat keine Spielwirkung außer +1 Vertrauen – die Reisezeit liegt bei den Figuren.
- Kosten der Dorfprojekte/Investitionen = Vorschläge des Autors; Zahlen der Dorfziele (100 Aufträge, 5000 Taler, 400 Waren, 4 Herzen, 15 Brote je Jahreszeit) unverändert übernommen.

**Welche Tests jetzt gelten**
- `node test/game_logic.js`: **131 ok, 0 Fehler** (20 Abschnitte, mit echter `story.js`).
- `python3 test/game_browser.py dist_game/index.html` (nur game + story echt): **28 ok, 0 Fehler**.
- `python3 test/game_browser.py dist_game_all/index.html` (**alle Module echt**): **29 ok, 0 Fehler**, keine Konsolenfehler außer blockierten Schriften, 67 Draw Calls / 134 339 Dreiecke im Wald-Bild.
- `node test/chef_toplevel.js`: keine Ladezeit-Zugriffe.
- Die alten Abläufe `test/chef_r2_flow2.py`, `chef_r2_flow3.py` (und die älteren `chef_flow*`) setzen feste Felder, Ställe und das Backhaus im Lageplan voraus und **passen nicht mehr**. `game_logic.js`/`game_browser.py` der Runden 1–3 sind durch die jetzigen Fassungen ersetzt.

**Was nicht gegen die echten Module lief**
- Mit allen echten Modulen im Browser gelaufen: Säen/Ernten, Reparieren, Wald, Aufträge, Kauf mit Baustelle, Verschieben, Hofstand, Angeln, Gespräch/Geschenk, Tiere nachts, Schlafen, Reise ins Dorf, Neuladen. Dabei wurden GAME-Funktionen direkt aufgerufen, nicht die Knöpfe der Oberfläche gedrückt.
- **Nur im Logik-Test (Attrappen für Figuren/Welt), nicht im Browser:** die ganze Wahl (Kandidatur bis Neuwahl), Dorfprojekte, Investitionen und ihre Wirkung, Gemeindekasse, Dorfziele, Ausbau mit Bauzeit, Angel-Pause, Backhaus aus dem Shop, Schweine/Trüffel/Kirschen, Gegner als Figuren.
- **Gar nicht geprüft:** ob die Oberfläche `'scene'` → `sceneDone` für alle Szenen richtig durchspielt (im Browser-Test blieben Szenen offen), die Fenster für Wahl/Projekt/Rathaus, `WORLD.buildable` (gab es bei meinem Test noch nicht als Funktion – `canPlace` nutzte die eigene Ersatzprüfung), Erreichbarkeit des Arbeitsplatzes per Wegsuche.
- **Balancing ab Level 5 ist nur geschätzt:** Simulation deckt 30 Minuten ab (Level 3 nach 1–2 min, Level 6 nach ~25 min). Ob ein Amtsjahr mit zwei Versprechen schaffbar ist, hat niemand durchgespielt; die Dorfziele des Autors wirken streng (100 Aufträge in 48 Echtstunden).

**Offene Punkte**
- Wahl während der Abwesenheit: Wahlkampf und Amtszeit laufen offline weiter; wer länger als ein Spieljahr weg ist, findet gebrochene Versprechen vor. Ob das so gewollt ist, sollte Bastian entscheiden.
- Mehrspieler (Besuche, fremde Shops) ist in dieser Grundlage nicht enthalten.
