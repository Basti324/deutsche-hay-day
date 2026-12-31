#!/bin/bash
# Zeichnet jedes Gebäude, Tier, Feld und Dekostück in jeder Stufe, jedem Zustand und jeder Jahreszeit und meldet Abbrüche („out“ muss leer sein).
# Aufruf: bash pruefer/alles.sh <normal|admin|probe> [PORT]     (LADE=stand.json für Gebäude, die der leere Hof nicht hat). Entstanden am 31.12.: ein Deko-Zaun mit falscher Farbangabe ließ das Zeichnen abbrechen und fiel in keinem Bild auf.
cd "$(dirname "$0")/.."; T=$(mktemp -d); cp -r docs/. "$T/"
python3 -I - "$T/spiel.html" <<'P'
import sys
p=sys.argv[1];t=open(p,encoding='utf8').read();a=' function buildX(o){const X=newX()'
assert t.count(a)==1,'buildX nicht gefunden'
open(p,'w',encoding='utf8').write(t.replace(a,' window.__bx=o=>buildX(o);window.__sea=v=>SEA=v;window.__fp=()=>Object.keys(DEF_FP);\n'+a))
P
START=${1:-normal} DOCS="$T" AUS="$T/aus" PORT=${2:-8545} ZEIT=112 timeout 118 node pruefer/schau.js skript "$PWD/pruefer/alles.js" alles
