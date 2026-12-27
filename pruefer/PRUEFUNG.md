# Jarvis’ Prüfung mit Note

Bastian, 27.12.2026: „will daraus ne richtig gute agenten ki machen“. Damit man sieht, ob Jarvis besser wird, prüft er alte Fassungen, zu denen es Bastians Kommentare schon gibt, ohne sie zu kennen.

**Wer Prüfling ist, liest diese Datei nicht.**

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

### (87), 27.12.2026, im Einzelnen
Ganz: 1 Tor klemmt, 6 Hände im Balken. Halb: 5 Hintergrund im Baufilm (fremdes Dach vorn, Schatten ohne Besitzer), 8 Unkraut-Pfeil (falsch gezeigt, aber nicht das vierte Büschel). Übersehen: 2, 3, 4, 7, 9, 10.
Nicht auf Bastians Liste zu (87), aber von Bastian später an neueren Fassungen gemeldet: Heinz steht in den Brettern, Kalle und Benno verschwinden, Pfeil bleibt nach dem Auswählen, Level 2 zu viel auf einmal, Haus sofort fertig. Das sind keine Fehlalarme, zählt für die Note aber nicht.
Warum übersehen:
- **Gehen steif (sogar gelobt), Figur beim einstürzenden Haus, Augen zu, Forke durch Heinz:** Die Zeitlupe zeigte nur Hände. Gesicht, ganzer Körper und lange Dinge in voller Länge fehlten. Aus einzelnen Bildern sieht man Steifheit nicht. → Zeitlupe zeigt jetzt auch Körper von zwei Seiten und Gesicht, neu `gehen`
- **Rauszoomen auf den Wald:** Kamerafahrten im Spiel wurden nur an zwei Stellen fotografiert. → `spielen` schreibt jetzt jede Kamerafahrt mit und meldet „raus und wieder rein“ und Sprünge
- **„zufällig dabei“:** Zufall als Erklärung war keine Frage in Blick 2. → ergänzt
- **viertes Büschel:** Niemand hat mehr getan als verlangt. → ergänzt in Blick 3

