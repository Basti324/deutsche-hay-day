# Deutsche Hay Day – Grundversion (Stand 21.12.2026)

Farmspiel im Münsterland (Dorf Hövelkamp). Eine einzige HTML-Datei, gebaut aus Modulen.

## Bauen und starten
- `python3 build.py` baut `dist/index.html` aus den Dateien in `src/`.
- `dist/index.html` im Browser öffnen (lädt three.js 0.170 von cdn.jsdelivr.net).

## Aufbau (`src/`, Ladereihenfolge)
- `core.js` – Ereignisse, Spieluhr, Kalender (Monate à 10 Tage, Jahr = 120 Spieltage), Wetter
- `layout.js` – Lageplan: Hof, Wald, Dorf, Wege, Treffpunkte
- `data.js` – Waren, Shop, Preise, Bauzeiten, Level, Nachbarn
- `story.js` – Kapitel, Szenen, Dialoge, Wahl-Texte
- `world.js` – 3D-Welt, Licht, Kamera, Baustellen
- `chars.js` – Figuren, Tiere, Wegsuche
- `game.js` – Spielregeln, Speichern, Shop, Wahl, Investitionen
- `ui.js`, `ui.css`, `ui.html` – Oberfläche
- `main.js` – Start und Spielschleife

## Weitere Unterlagen
- `TEAM_SPEC.md` – Bauanleitung mit allen Regeln und Schnittstellen (Abschnitte 11 und 12 = aktueller Stand)
- `REPORT_*.md` – Berichte je Modul, `REVIEW.md` – letzte Chef-Abnahme (Stand vor dem Umbau)
- `test/` – Logik- und Browser-Tests (`node test/game_logic.js`)

## Bekannte offene Punkte
- Grafik und Kamera: Figuren und Gebäude sind aus Code gebaut; nächster Schritt sind echte 3D-Modelle (glTF).
- Der Umbau vom 21.12. (Ruinen, Shop, Dorf, Geschichte, Wahl) ist nicht über die Oberfläche durchgetestet.
- Balancing ab Level 5 ist geschätzt. Geschichte soll überarbeitet werden.
- Arbeitstitel „Deutsche Hay Day“ vor einer Veröffentlichung ändern (Markenname).
