# Entwürfe, noch nicht im Spiel

Diese Dateien werden von `build.py` nicht eingebunden. Sie liegen bereit, damit ein freigegebenes Konzept direkt in den Testhof kann.
Bilder und Texte dazu: Konzeptseite „Hövelkamp Konzepte“. Alle Zahlen sind Vorschläge, Bastian entscheidet.

| Datei | Inhalt | Fahrplan |
|---|---|---|
| `muehlen.js` | Vier Gebäude für die zweite Mühle: `MUEHLEN.speicher`, `wasser`, `ross`, `trecker`, je Stufe 1 bis 3 | A27 |
| `land.js` | Drei Grundstücke hinter dem Bach (`LAND.P` mit Grenzen, Level, Kosten), Fischerhütte und Bienenhaus als Ruine (0) und fertig (1), Boot, Tafel, Grenze mit Pflöcken | A22 |
| `fische.js` | Zwölf Fische mit Ort, Level, Zeiten, Gewicht, Preis (`FISCHE.L`) und Zeichnung, auch als Schatten (`FISCHE.bild(k,{schatten:1})`) | A25 |

## Aufruf

Alle Gebäude zeichnen in einen Baukasten: `NAME.gebaeude(B,h,stufe)`. `B` ist ein `Bd()` und `h` der Baukasten aus `WKIT()` in `src/world.js`. Vorderseite ist +z, der Boden liegt bei y = 0.

## Ins Spiel holen

1. Datei nach `src/` verschieben und in `build.py` in die Reihenfolge eintragen (nach `gross`).
2. Zuerst nur im Testhof (`ADMIN`) einschalten.
3. Gebäude: Eintrag in `src/data.js`, Baustelle mit Gerüst für jede Stufe, Fensterrahmen, alle vier Jahreszeiten, Nachtlicht.
4. Land: `LAYOUT` um die Grundstücke erweitern, Bebauung und Wege dort erst nach dem Kauf erlauben, Spielstand merkt sich gekaufte Stücke.
5. Fische: `DATA.fische` aus `src/probe.js` durch `FISCHE.L` ersetzen, Gewicht beim Fang würfeln, Seite im Hofbuch (`src/hofbuch.js`) damit füllen.
6. Regel Mühlen: Keine Ware gibt es in beiden. Vorhandene Rezepte bleiben, Mehl nur für neue.
