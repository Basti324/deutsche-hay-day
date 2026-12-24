KOPF="Deine lange Antwort ist eingearbeitet. Hier stehen nur noch die Sachen, die du vorher sehen wolltest: die Geschichte, die Fenster und das Hofbuch, dazu die Ideen, die dir noch nicht gefallen haben. Davon ist noch nichts im Spiel."
TEILE=[]
def sz(t,*L): return f"<div class=szene><p><b>{t}</b></p>"+''.join(f"<p>{('<b>'+w+':</b> ') if w else ''}{x}</p>" for w,x in L)+"</div>"
breit=lambda *L:bilder(*L).replace('class=bilder',"class='bilder breit'")
gesch=f"""<h2>Die Geschichte: „Nur übers Wochenende“</h2>
<p>Du hattest recht: Wenn auf dem Hof jemand gewohnt hätte, sähe er nicht so aus. Deshalb stand er jetzt <b>elf Jahre leer</b>, und alles andere ergibt sich daraus.</p>
<div class=weg>
<div><b>Warum ist alles kaputt?</b>Nach Omas Tod war es Opa im Kotten zu still. Er ist zu seiner Schwester an die Nordsee gefahren, eigentlich für einen Winter. Jedes Jahr hat er gesagt: Im Frühjahr fang ich wieder an. Daraus sind elf Jahre geworden.</div>
<div><b>Warum gerade jetzt?</b>Opa wird achtzig. Bei der Feier merkt er, dass er nicht mehr zurückgeht. Verkaufen kann er den Hof aber auch nicht. Er fragt dich nur, ob du mal hinfährst und nachguckst, ob das Dach noch drauf ist.</div>
<div><b>Woher kommt der Schlüssel?</b>Opa trägt ihn seit elf Jahren in der Jackentasche. Er drückt ihn dir auf der Feier in die Hand.</div>
<div><b>Warum bleibst du?</b>Du willst nur übers Wochenende. Dann gehen die ersten Halme auf, und die kann man ja schlecht allein lassen. Der Satz „nur übers Wochenende“ läuft durchs ganze Spiel weiter, irgendwann glaubt ihn keiner mehr.</div></div>
{sz('Level 1 · Du kommst an',('','Das Tor klemmt. Das Gras steht so hoch wie der Zaun. Vom Weg sieht man nur noch den Schornstein.'),('Du','Gut. Das Dach ist drauf. Das meiste.'),('','Der Schlüssel passt sofort. Die Tür fällt trotzdem um.'),('Du','Nur übers Wochenende, Opa.'))}
{sz('Level 1 · Kurz nach dem ersten Aufräumen steht jemand am Zaun, mit einer Mistgabel',('Heinz','Rauskommen! Ich hab Licht gesehen! Und ’ne Mistgabel hab ich auch!'),('Du','Ich hab einen Schlüssel.'),('Heinz','Dat sagen se alle. Zeig ma.'),('Heinz','Dat is der mit der krummen Nase. Den hat der Alte immer in der Jacke gehabt.'),('Heinz','Dann bist du dat Kind, dat mir mal den Trecker in’n Bach gefahren hat.'),('Du','Da war ich sechs.'),('Heinz','Der Trecker auch.'))}
<p style='margin-top:18px'>Heinz wohnt nebenan. Er hat in den elf Jahren nie etwas am Hof gemacht, bis auf eins: Er hat vor eurem Tor das Gras gemäht. Nur diesen einen Streifen. Darüber redet er nicht. Du findest es erst auf Level 5 heraus.</p>
<h3 style='margin-top:30px'>Wer kommt wann dazu?</h3>
<p>Immer nur einer auf einmal, und jeder braucht einen Grund. Wer noch nicht dran war, steht auch nicht auf deinem Hof herum.</p>
{tab(['Level','Wer ist neu?','Warum kommt er?','Was bringt er ins Spiel?'],[
['1','Heinz','Er sieht Licht und denkt an Einbrecher.','Räumen, säen, ernten'],
['2','Hannes und Fiete','Heinz ruft sie, weil es ihm in den Nacken geregnet hat.','Bauen, der erste Stall'],
['3','Jupp','Die Brücke hält wieder, er will an seine alte Angelstelle.','Angeln, die ersten Seiten im Hofbuch'],
['4','Änne','Sie riecht frischen Weizen und hat keinen Ofen mehr.','Backhaus'],
['5','der Hund','Er hat in der leeren Hütte geschlafen. Du ziehst sozusagen bei ihm ein.','Hund, seine Funde'],
['6','Marlies','Ihre zwölf Schulkinder wollen wissen, wer da Licht hat.','Aufträge für die Schule'],
['8','niemand','Zeit für die, die schon da sind. Jupp zeigt dir Opas leeren Stuhl.','Die „Linde“ macht wieder auf'],
['10','Alfons','Er ist der Bürgermeister. Jemand hat ihm gesagt, dass du seit zehn Wochen „übers Wochenende“ bleibst.','Du meldest dich richtig an, das Dorf wird Thema']])}
<h3 style='margin-top:30px'>Wer ist Alfons?</h3>
<p>Der Bürgermeister von Hövelkamp, seit neunzehn Jahren, und langsam müde. In meinem Beispiel stand er einfach da, ohne dass du ihn kennst. Jetzt hörst du auf Level 3 und 7 schon von ihm („Dat muss der Alfons unterschreiben“), und das Gespräch, das dir gefallen hat, kommt erst, wenn es etwas bedeutet:</p>
{sz('Level 10 · Am Gartentor',('Alfons','Tenbrink, Bürgermeister. Ich hör, du bist seit zehn Wochen übers Wochenende hier.'),('Du','Es war viel zu tun.'),('Alfons','Dann unterschreib mal da.'),('Du','Was unterschreib ich denn?'),('Alfons','Dat du hier wohnst. Dann sind wir zweiundfünfzig.'),('Du','Und wenn ich wieder gehe?'),('Alfons','Dann muss ich dat Schild wieder abschrauben. Mach dat nich. Die eine Schraube klemmt.'))}
<p style='margin-top:18px'>Ab hier gibt es die Zahl auf dem Ortsschild. Mehr passiert damit vorerst nicht. Sie wird erst beim Bürgermeisteramt wichtig, so wie du es wolltest.</p>
<h3 style='margin-top:30px'>Opa kommt zu Besuch</h3>
<p>Bis dahin schreibt er Postkarten, und du schickst ihm Fotos vom Hof. Nach dem dritten Foto, etwa auf Level 12, hält ein Taxi an der Straße. Er geht einmal langsam über den Hof und bleibt an allem stehen, was du wirklich gebaut hast.</p>
{sz('Level 12 · Auf der Bank vor dem Kotten',('Opa','Du hast die Hühner da hin, wo Oma se immer haben wollte.'),('Du','Das wusste ich nicht.'),('Opa','Ich hab immer gesacht, da is et zu windig.'),('','Ein Huhn läuft vorbei. Es ist nicht windig.'),('Opa','Sach ihr dat bloß nich.'))}
<div class=frage><b>Deine Entscheidung</b>Passt der neue Anfang so? Dann schreibe ich Level 1 bis 5 danach um und baue sie in den Testhof.</div>"""
TEILE.append(('geschichte','Geschichte',gesch))
fen=f"""<h2>Für jedes Gebäude ein eigener Rahmen</h2>
<p>Das sind keine Skizzen mehr, sondern die echten Fenster aus dem Spiel mit neuem Rahmen. Knöpfe, Schrift und Inhalt sind genau wie jetzt, du musst dich also nirgends neu zurechtfinden.</p>
{bilder(('fe_shop','<b>Shop:</b> Marktstand mit roter Markise.'),('fe_orders','<b>Auftragsbrett:</b> Die Zettel hängen direkt auf den Brettern, oben das kleine Dach.'),('fe_lager','<b>Scheune:</b> Giebel mit Heuluke, die Waren stehen auf Regalbrettern.'),('fe_stand','<b>Hofladen:</b> grüne Markise, damit man ihn vom Shop unterscheidet.'))}
{bilder(('fe_ofen','<b>Backhaus:</b> Ziegel, oben die Ofenöffnung mit Feuer.'),('fe_futtermuehle','<b>Futtermühle:</b> Bruchstein und Windrad. Die Flügel können sich drehen.'),('fe_huehner','<b>Hühnerhof:</b> helles Holz und Strohdach.'),('fe_kuehe','<b>Kuhweide:</b> Weidezaun, Gras und Glocke.'))}
{bilder(('fe_haus','<b>Kotten:</b> rotes Dach, Fachwerk, Blumenkasten.'),('fe_angel','<b>Angelsteg:</b> Wasser, Schilf und ein springender Fisch.'))}
<p>Schweine, Trüffelschweine, Hundehütte, Brunnen und Großlieferung zeichne ich passend dazu, sobald die Richtung feststeht. Das Dorf bleibt erst mal, wie es ist.</p>
<div class=frage><b>Deine Entscheidung</b>Welche Rahmen gefallen dir, welche soll ich noch mal anfassen?</div>"""
TEILE.append(('fenster','Fenster',fen))
buch=f"""<h2>Das Hofbuch</h2>
<p>So würde ich das Album umsetzen. Es ist <b>Omas altes Haushaltsbuch</b>, das im Kotten auf dem Küchentisch liegt. Auf den ersten Seiten stehen ihre Einträge, der Rest ist leer. Jupp sieht es auf Level 3 und sagt: „Dat schreiben wir getz weiter.“</p>
{bilder(('buch_kotten','Wenn du etwas Neues findest, kommt oben kurz ein Hinweis. Das Buch liegt im Menü vom Kotten, die rote Zahl zeigt, was noch ungelesen ist.'),('buch_handy','Auf dem Handy eine Seite, oben die Reiter.'))}
{breit(('buch_ipad','Auf dem iPad liegt es aufgeschlagen da. Was fehlt, siehst du nur als Schatten mit einem Tipp.'))}
<h3 style='margin-top:30px'>Glück und Gewicht</h3>
{ul(['<b>Seltenheit:</b> ein bis vier Punkte. Bei einem Punkt fängst du ihn dauernd, bei vier etwa einmal in hundert Versuchen.','<b>Gewicht:</b> Jeder Fang wird gewogen. Im Buch steht immer dein größter. Dadurch lohnt sich auch die zwanzigste Forelle.','<b>Prachtstück:</b> Etwa jeder fünfzigste Fang ist besonders schwer und färbt das Feld golden.','<b>Kein Pech ohne Ende:</b> Je länger nichts Seltenes kommt, desto höher wird die Chance, bis es klappt.'])}
<h3 style='margin-top:30px'>Geht das auch mit anderen Sachen?</h3>
{tab(['Seite','Was hineinkommt','Gewicht?','Schwer zu bauen?'],[
['Fische','12 Arten, manche nur nachts, bei Regen oder im Winter','ja','kommt zusammen mit dem Angeln'],
['Feld','Riesenkohl, Möhre mit zwei Beinen, Herzkartoffel. Kommt selten beim Ernten mit.','ja','leicht'],
['Wald','Pilze, Fundstücke und die Überraschungen, die es im Testhof jetzt gibt','teilweise','leicht'],
['Wilde Tiere','Reh, Fuchs, Eule, Igel, Reiher','nein','mittel'],
['Küche','jedes Gericht, das du gekocht hast','nein','leicht'],
['Wetter','Regen, Nebel, Hagel, Gewitter, erster Schnee','nein','leicht']])}
<p><b>Zu den wilden Tieren:</b> Du hast recht, dass man sie schlecht „einsammeln“ kann. Einfacher geht es so: Sie laufen sowieso durch den Wald. Bist du nah genug dran und tippst sie an, bleibt deine Figur stehen, hebt den Finger vor den Mund und zeichnet das Tier ins Buch. Kommst du mit Hund, sind sie weg.</p>
<p>Ist eine Seite voll, bekommst du ein Stück Deko, das es sonst nirgends gibt, zum Beispiel ein Boot für den Steg.</p>
<div class=frage><b>Deine Entscheidung</b>Gefällt dir das Buch so? Dann baue ich es zusammen mit dem Angeln und fange mit der Fischseite an.</div>"""
TEILE.append(('hofbuch','Hofbuch',buch))
idee=f"""<h2>Fünf Ideen, noch mal neu überlegt</h2>
{karten([
('Hagel: Jupps Hagelwette',['Kein Vlies, kein Ernteverlust, keine Hektik. Stattdessen passiert <b>nach</b> dem Hagel etwas Schönes.','Auf dem Hof bleiben ein paar Minuten lang dicke Hagelkörner liegen. Du tippst sie an und sammelst sie in den Eimer. Jupp kommt mit seiner alten Briefwaage vorbei und wiegt das größte. Sein Rekord von 1984 liegt bei 61 Gramm, und den verteidigt er.','Dein bestes Korn steht im Hofbuch. Aus dem Rest macht Änne im Sommer Brombeereis.'],'Alle rennen erst unter den Schirm und danach raus. So hat der Hagel endlich einen Sinn.'),
('Hausrezept statt Lieblingsgericht',['Du hattest recht: Bei 25-mal wäre am Ende alles ein Hausrezept. Neu gibt es <b>nur ein einziges</b>.','Ab Backhaus Stufe 3 suchst du dir ein Gericht aus und gibst ihm einen Namen. Es hat drei Sterne, für 30, 100 und 250 Stück. Mit jedem Stern bestellen die Nachbarn es öfter und zahlen etwas mehr.','Du darfst wechseln, fängst dann aber bei null an.'],'Dadurch ist es eine echte Entscheidung'),
('Pättkestour: der Rastplatz',['Nicht auf dem Hof, sondern auf einem kleinen Platz <b>an der Landstraße</b>: Tisch, Bank, Fahrradständer. Du richtest ihn einmal her, danach baust du ihn aus.','<b>Was wollen sie?</b> Jeder Radler hat Hunger auf eine Sache aus deiner Scheune. <b>Wie lange?</b> Zehn Minuten. Danach fahren sie weiter, niemand ist sauer. <b>Was gibt es?</b> Ein Viertel mehr als im Hofladen und eine <b>Ansichtskarte</b> von dort, wo sie herkommen. Die Karten bekommen eine eigene Seite im Hofbuch.','<b>Wer erklärt es?</b> Marlies: „Pättken, so heißen hier die kleinen Wege. Und wer darauf Rad fährt, hat nach zehn Kilometern Hunger. Das ist keine Vermutung, das ist Erdkunde.“'],'ab Level 9'),
('Golddorf',['Einmal im Spieljahr kommt eine Kommission mit Klemmbrett. Sie schaut auf fünf Dinge: Unkraut, Blumen, Tiere, Deko, Nachbarn. Dafür gibt es Bronze, Silber oder Gold ans Ortsschild.','<b>Zum Namen:</b> „Golddorf“ nennt man auch in echt Dörfer, die beim Bundeswettbewerb gewinnen. Man versteht es sofort. Falls du etwas Eigenes willst: <b>„Die Goldene Harke“</b>.'],'gehört zum Bürgermeister, also erst später'),
('Foto vom Hof',['Es bekommt eine Aufgabe in der Geschichte. Opa schreibt auf seiner ersten Karte: „Schick mal ein Bild, ich glaub dir das sonst nicht.“','Du suchst den Ausschnitt aus, drückst ab und schickst es ihm. Er antwortet auf das, was wirklich drauf ist, zum Beispiel auf die Kühe oder den Schnee. Nach dem dritten Foto kommt er selbst.'],'So hängt es am Besuch von Opa')])}
<div class=frage><b>Deine Entscheidung</b>Was davon gefällt dir? Ich baue immer nur eine Sache auf einmal.</div>"""
breit=lambda *L:bilder(*L).replace('class=bilder',"class='bilder breit'")
TEILE.append(('ideen','Kleine Ideen',idee))
li=f"""<h2>Eins nach dem anderen</h2>
{tab(['Reihenfolge','Was','Worauf es wartet'],[
['Fertig zum Testen','Alles aus deiner Antwort, was im Testhof liegt','du probierst es aus'],
['1','Geschichte Level 1 bis 5 neu','dein Ja zum neuen Anfang'],
['2','Fensterrahmen','dein Urteil zu den Bildern'],
['3','Angeln mit Hofbuch','dein Ja zum Buch'],
['4','Sommerküche für Pfanne, Topf und Räucherfisch','kommt mit dem Angeln'],
['5','eine von den kleinen Ideen','du suchst aus'],
['Danach','Mine und Schmelzofen. Wie sie funktioniert, besprechen wir vorher.','die Punkte darüber'],
['Später','Dorf mit Läden, Bürgermeister, Einwohnerzahl, Golddorf',''],
['Ganz am Ende','Klang und Musik, mit anderen spielen, Sprachen','']])}
<p>Die Bilder vom ersten Entwurf der Mine sind aufgehoben.</p>"""
TEILE.append(('liste','Reihenfolge',li))
