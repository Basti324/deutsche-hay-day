# Entwürfe
Gehört nicht zum Spiel und wird nicht mitgebaut. Hier liegt, was für die Konzeptseite gezeichnet wurde und beim Einbauen wiederverwendet werden kann.
- `mine_dorf_modelle.js`: Mine, Schmelzofen, Eisenladen, Rastplatz, Baustoffe (Modelle)
- `fensterrahmen.js`, `fensterrahmen.css`: zehn Fensterrahmen, werden auf die echten Fenster gelegt
- `hofbuch.js`: Bilder vom Hofbuch
- `konzeptseite_text.py`: Texte der Konzeptseite, auch die neue Geschichte

## Bereit für den Testhof (25.12.2026)

Diese fünf Dateien liegen bereit, damit ein freigegebenes Konzept direkt in den Testhof kann.
Bilder und Texte dazu: Konzeptseite „Hövelkamp Konzepte“. Alle Zahlen sind Vorschläge, Bastian entscheidet.

| Datei | Inhalt | Fahrplan |
|---|---|---|
| `muehlen.js` | Vier Gebäude für die zweite Mühle: `MUEHLEN.speicher`, `wasser`, `ross`, `trecker`, je Stufe 1 bis 3 | A27 |
| `richtungen.js` | Häuser im Dorf: Designrichtungen Farben, Wände, Dächer, Schilder der Bewohner und die Mischung aus Dächern und Schildern | A31 |
| `land.js` | Drei Grundstücke hinter dem Bach (`LAND.P` mit Grenzen, Level, Kosten), Fischerhütte und Bienenhaus als Ruine (0) und fertig (1), Boot, Tafel, Grenze mit Pflöcken; dazu `ententeich` für die Teichwiese (Enten, Schilf, im Winter Eis) | A22, A32 |
| `fische.js` | Zwölf Fische mit Ort, Level, Zeiten, Gewicht, Preis (`FISCHE.L`) und Zeichnung, auch als Schatten (`FISCHE.bild(k,{schatten:1})`) | A25 |
| `schuetzenfest.js` | Schützenplatz: `SCHUETZEN.platz(B,h,stufe,abend)` Stufe 1 bis 5, `jahr(B,h,n)` Maibaum, Kartoffelfeuer, Wintermarkt, `vogelAllein(B,h,weg)` | A29 |

### Aufruf

Alle Gebäude zeichnen in einen Baukasten: `NAME.gebaeude(B,h,stufe)`. `B` ist ein `Bd()` und `h` der Baukasten aus `WKIT()` in `src/world.js`. Vorderseite ist +z, der Boden liegt bei y = 0. Die Entwürfe brauchen zusätzlich diese Helfer aus `src/world.js`, die `WKIT()` noch nicht weitergibt: `THREE, TI, win, planks, lantern, kranz, tufts, pflaster, klinker, efeu, LAUB, flowers, bush, pflock, wimpelSeil`.

### Ins Spiel holen

1. Datei nach `src/` verschieben und in `build.py` in die Reihenfolge eintragen (nach `gross`).
2. Zuerst nur im Testhof (`ADMIN`) einschalten.
3. Gebäude: Eintrag in `src/data.js`, Baustelle mit Gerüst für jede Stufe, Fensterrahmen, alle vier Jahreszeiten, Nachtlicht.
4. Land: `LAYOUT` um die Grundstücke erweitern, Bebauung und Wege dort erst nach dem Kauf erlauben, Spielstand merkt sich gekaufte Stücke.
5. Fische: `DATA.fische` aus `src/probe.js` durch `FISCHE.L` ersetzen, Gewicht beim Fang würfeln, Seite im Hofbuch (`src/hofbuch.js`) damit füllen.
6. Regel Mühlen: Keine Ware gibt es in beiden. Vorhandene Rezepte bleiben, Mehl nur für neue.

## 26.12.2026: Küche, Butterhaus, Hof von Heinz

- `kueche_butter_modelle.js`: Modelle Deelenküche (`kuecheD`), Gartenküche (`kuecheE`), Spieker (`kuecheF`), Butterstube (`butterC`), Milchkeller (`butterD`) und der Hof von Heinz (`heinz`). `kueche_butter_modelle_alt.js` ist die erste Runde mit Grillhütte, Hofküche und Küchenwagen, die gestrichen sind.
- `kueche_butter_bilder.js` und `hof_heinz.js`: Skripte, die die Bilder für den Bericht gemacht haben.
- Noch nichts davon ist abgenommen. Erst Bastians Antwort im Bericht abwarten.
