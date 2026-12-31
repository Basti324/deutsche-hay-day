# Jarvis’ Prüfung mit Note

Bastian, 27.12.2026: „will daraus ne richtig gute agenten ki machen“. Damit man sieht, ob Jarvis besser wird, prüft er alte Fassungen, zu denen es Bastians Kommentare schon gibt, ohne sie zu kennen.

**Wer Prüfling ist, liest diese Datei nicht.**

Vor jeder Prüfung zuerst `bash pruefer/alles.sh normal`, `… probe` und `… admin` laufen lassen: zeichnet jedes Ding in jeder Stufe und Jahreszeit und meldet Abbrüche. Werkzeug für genaue Kameras an Häusern: `pruefer/nah/nah.js` (Aufruf `schau.js skript $PWD/pruefer/nah/nah.js name`, `START=admin`). Werkzeug für Kalle und Benno: `pruefer/bau.sh`.

## Ablauf
1. Eigener Ordner außerhalb des Projekts: `docs/` der alten Fassung (`git archive <stand> docs`), das heutige Werkzeug ohne Kommentare, die etwas verraten, Jarvis’ heutige Arbeitsweise und sein Wissen **vom Stand vor Bastians Kommentaren** (`git show <stand>:pruefer/WISSEN.md`).
2. Drei Prüflinge, je ein Blick, gleichzeitig. Sie dürfen nur in ihren Ordner sehen.
3. Vergleich mit Bastians Liste durch jemanden, der nicht geprüft hat. Je Punkt: ganz (1), halb (0,5), übersehen (0). Dazu Fehlalarme unter den sichersten zehn Funden.
4. Ergebnis hier eintragen. Punkte, die ein Wunsch oder eine Entscheidung waren, zählen nicht mit.

## Fassungen
- (87), Stand `11b44f9`: Kommentare in FAHRPLAN A102, 10 auffindbar. `docs/index.html` nach `spiel.html` kopieren. Wissen ohne alles vom 27.12. und ohne die Zeilen, die diese Kommentare zitieren, kein Lernbuch, kein Archiv. **Schlüssel, vor der Prüfung festgelegt:** 1 „Tor klemmt“, dabei ist es kaputt · 2 Gehen steif · 3 Forke geht durch Heinz · 4 Figur beim einstürzenden Haus sieht komisch aus · 5 Bau-Film, Hintergrund benimmt sich komisch · 6 Bau-Film, Hände stecken im Balken · 7 „Holz hab ich zufällig dabei“ · 8 Pfeil zeigt nach drei Büscheln noch auf ein viertes · 9 Rauszoomen auf den Wald sieht komisch aus · 10 Augen beim Bauen zu
- (92), Stand `8a25b9a`: Kommentare in FAHRPLAN A108, etwa 20 auffindbar
- (93), Stand `228f1cf`: Kommentare in FAHRPLAN A110, 15 auffindbar (Liste im Lernbuch, „Zur Fassung (93)“)

## Ergebnisse
| Datum | Fassung | Arbeitsweise | ganz | halb | von | Note |
|---|---|---|---|---|---|---|
| 27.12.2026 | (92) | ein Durchgang, die erste Runde | 3 | 4 | 20 | 25 % |
| 27.12.2026 | (87) | drei Blicke, Zeitlupe nur für Hände | 2 | 2 | 10 | 30 % |
| 27.12.2026 | (94)/(95) | ein Prüfer, sieben Runden (Runden 2 bis 7), keine Blindprüfung | 0 | 0 | 16 | 0 % |
| 31.12.2026 | (98) | ein Prüfling, jede Arbeit Bild für Bild (alle 50 ms), genaue Kameras an jedem Haus und jeder Stufe | 6 | 2 | 9 | 78 % |

### (87), 27.12.2026, im Einzelnen
Ganz: 1 Tor klemmt, 6 Hände im Balken. Halb: 5 Hintergrund im Baufilm (fremdes Dach vorn, Schatten ohne Besitzer), 8 Unkraut-Pfeil (falsch gezeigt, aber nicht das vierte Büschel). Übersehen: 2, 3, 4, 7, 9, 10.
Nicht auf Bastians Liste zu (87), aber von Bastian später an neueren Fassungen gemeldet: Heinz steht in den Brettern, Kalle und Benno verschwinden, Pfeil bleibt nach dem Auswählen, Level 2 zu viel auf einmal, Haus sofort fertig. Das sind keine Fehlalarme, zählt für die Note aber nicht.
Warum übersehen:
- **Gehen steif (sogar gelobt), Figur beim einstürzenden Haus, Augen zu, Forke durch Heinz:** Die Zeitlupe zeigte nur Hände. Gesicht, ganzer Körper und lange Dinge in voller Länge fehlten. Aus einzelnen Bildern sieht man Steifheit nicht. → Zeitlupe zeigt jetzt auch Körper von zwei Seiten und Gesicht, neu `gehen`
- **Rauszoomen auf den Wald:** Kamerafahrten im Spiel wurden nur an zwei Stellen fotografiert. → `spielen` schreibt jetzt jede Kamerafahrt mit und meldet „raus und wieder rein“ und Sprünge
- **„zufällig dabei“:** Zufall als Erklärung war keine Frage in Blick 2. → ergänzt
- **viertes Büschel:** Niemand hat mehr getan als verlangt. → ergänzt in Blick 3

### (98), 31.12.2026, im Einzelnen
Stand `b0045bf`, Kommentare in FAHRPLAN A117, 9 auffindbar. **Schlüssel, vor der Prüfung festgelegt:** 1 Suppentopf springt nach den Bratkartoffeln für einen Moment an den Platz der Pfanne · 2 Butter liegt nach dem Abholen noch einmal auf der Bank · 3 Martinas Sprechblase unten, Zipfel weit weg vom Kopf · 4 Gabel schwebt · 5 Reetdach mit Pflöcken, leerer Ring · 6 Weg über Sandweg, Rand passt nicht · 7 Wasser am Wehr komisch · 8 Kette hängt in der Luft · 9 fertige Mehlsäcke stehen schon da
Ganz: 1, 2, 3, 4, 6, 7. Halb: 5 (Löcher und Klötzchen im Reet, den Ring nicht), 8 (Seil am Kran endet in der Luft, die Kette im Film nicht). Übersehen: 9.
Dazu 16 weitere Funde. Sieben davon steckten noch in der heutigen Fassung und waren echt: Laternen ineinander, Fallrohr ohne Rinne, Gauben am Lager, Dachbrett am Kotten, Seil ohne Ende. Von den zehn sichersten war keiner falsch.
Ehrlich dazu: Kleine Prüfung, ein Prüfling, vor allem Dinge, die springen, schweben oder nicht passen. Darin ist er jetzt gut. Ob ein Mensch komisch findet, wie sich jemand bewegt, hat diese Fassung kaum abgefragt, das bleibt die offene Schwäche aus (87) und (94).
Warum besser: 1. Nach jeder Arbeit weiter zugesehen, auch nach dem Abholen, alle 50 ms statt alle 500. 2. Kamera genau an Ecken, Traufen und Laternen gestellt statt nur das ganze Haus. 3. Funde nach Sicherheit geordnet und mit Bild belegt.
Warum 9 übersehen: Der Film wurde nur in Standbildern angesehen. Bei Filmen fehlt die Frage „Was steht schon da, was erst später entstehen soll?“

### (94)/(95), 27.12.2026, im Einzelnen
Echter Einsatz: Jarvis nahm die Einführung ab, danach spielte Bastian sie. Kommentare in FAHRPLAN A114, 17 Punkte, davon 16 auffindbar (8 ist ein Wunsch). Mit den Noten oben nur bedingt vergleichbar: Was Jarvis fand, war schon behoben und konnte nicht mehr auf Bastians Liste stehen. Die Zahl sagt also, wie viel nach „zufrieden“ noch übrig war: 16 Punkte.
Fünf davon hatte Jarvis ausdrücklich „behoben“ genannt (Abklatschen, Hände beim Eintopf, Steine, Wiese, Günter). Acht waren auf seinen eigenen Bildern zu sehen. Gründe im Lernbuch, Runde 7. → Fragen in Blick 1 bis 3 und bei „Die alten Fehler“ ergänzt
**Als Schlüssel für später:** (95), Stand `9fe7f05`, Wissen vom Stand `4694939`. 1 Laufweg · 2 Schlüssel durch die Wand · 3 Heinz’ erste Fragen · 4 Hände am Balken · 5 Heinz im Gerüst · 6 Abklatschen · 7 Büschel, Pfeile und Lob · 9 Holz nicht schön genug · 10 Warten ohne Handlung · 11 Eintopf und Arme · 12 Winken · 13 Haustür · 14 Telefonat · 15 Steine · 16 Wiese · 17 Günter
