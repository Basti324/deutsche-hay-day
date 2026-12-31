# Bau-Szenen von Kalle und Benno prüfen (src/bauspiel.js). Aus dem Hauptordner starten, höchstens 3 bis 4 Ziele auf einmal.
#   AUS=<ordner> LADE=<stand.json> bash pruefer/bau.sh messen haus:2 p12:1 ladestelle:r      misst jedes Bild: Köpfe, Hand am Ziel, Sprünge, Dinge
#   AUS=<ordner> LADE=<stand.json> bash pruefer/bau.sh bilder haus:2 3 8.5 14                Bilder zu diesen Sekunden der Szene
# Ziel = id oder Gebäudeart : Startstufe (r = Reparatur aus der Ruine). SOLO=solo zeigt Kalle allein. JZ=winter STD=22 WET=regen stellen Jahreszeit, Stunde, Wetter
# So liest man die Werte: Kopfabstand unter 1,25 = Köpfe stecken ineinander. „Hand verfehlt“ über 0,3 länger als ein Augenblick = Hand greift daneben. Handsprung über 0,5 = ruckt
W=$1; shift; mkdir -p "$AUS"; P=${PORT:-8380}
if [ "$W" = messen ]; then N=(); i=0; for z in "$@"; do i=$((i+1)); N+=("${z/:/_}${SOLO:+_solo}"); START=${ST:-admin} W=960 H=600 DSF=1 ANA="$AUS" PORT=$((P+i)) ZEIT=112 timeout 118 node pruefer/schau.js skript $PWD/pruefer/bauszene.js s$i $SOLO "$z:0:25:9.5:-1.6:0" 2>&1 | grep -i "ANA\|Fehler im Spiel" & done; wait; python3 -I pruefer/bauwerte.py "$AUS" "${N[@]}"
else z=$1; shift; START=${ST:-admin} W=${W2:-960} H=${H2:-600} DSF=1 PORT=$P ZEIT=112 timeout 118 node pruefer/schau.js skript $PWD/pruefer/bauszene.js bild $SOLO "$z:${BLICK:-0:22:9:-2.4:0}" "$@"; fi
