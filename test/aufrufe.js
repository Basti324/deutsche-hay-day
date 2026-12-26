// Prüft, ob jedes Modul nur Dinge aufruft, die es im anderen Modul wirklich gibt: node test/aufrufe.js
// Anlass (24.12.2026): world.js rief ERNTE.an() auf, das es nicht mehr gab. Ernten ging nirgends mehr, und keine Prüfung hat es gemerkt.
const fs=require('fs'),path=require('path'),R=path.join(__dirname,'..','src');
const D={ERNTE:'ernte',TUN:'tun',FUTTER:'futter',HOLZ:'holz',HAGEL:'hagel',GEWITTER:'gewitter',FORST:'forst',WORLD:'world',CHARS:'chars',GAME:'game',UI:'ui',LIFE:'life',INTRO:'intro',NOTIZ:'notiz',GROSS:'gross',HOFBUCH:'hofbuch',RAHMEN:'rahmen',WUNDER:'wunder',CORE:'core',KOHL:'kohl',FELD:'feld',DEKO:'deko',FIGUR:'figur',SORTEN:'sorten',LIEBE:'liebe',KLEIN:'klein',TAGE:'tage'};
const T={};for(const f of fs.readdirSync(R))if(f.endsWith('.js')&&f!=='models.js')T[f.slice(0,-3)]=fs.readFileSync(path.join(R,f),'utf8');
// Quelltext ohne Kommentare und Texte: Nur echte Namen zählen
const ohne=t=>t.replace(/\/\*[\s\S]*?\*\//g,' ').replace(/'(?:[^'\\\n]|\\.)*'|"(?:[^"\\\n]|\\.)*"/g,"''").replace(/(^|[^:\\])\/\/.*$/gm,'$1');
// Was ein Modul nach außen gibt, steht im letzten "return{" am Zeilenanfang bis zum Ende der Datei
const Q={};for(const f in T){const q=ohne(T[f]),i=[...q.matchAll(/^\s*return\s*\{/gm)].pop();Q[f]=i?q.slice(i.index):q}
let fehl=0,n=0;
for(const M in D){const t=T[D[M]];if(!t)continue;const da=k=>new RegExp('(?<![\\w.$])'+k+'\\s*[,:(}=]').test(Q[D[M]]);
 for(const f in T){for(const m of T[f].matchAll(new RegExp("(?<![\\w.$'])"+M+"\\.([A-Za-z_]\\w*)\\(",'g'))){const k=m[1];n++;if(da(k)||new RegExp('\\b'+M+'\\.'+k+'\\s*=[^=]').test(Object.values(T).join('\n')))continue;
  if(new RegExp('\\b'+M+'\\.'+k+'\\s*(\\?|&&)').test(T[f]))continue;   // wird vorher abgefragt
  if(D[M]!==f&&new RegExp('[\\s,]'+M+'\\s*=').test(T[f]))continue;   // eigener Name im anderen Modul
  fehl++;console.log('  ✗ FEHLER: '+f+'.js:'+(T[f].slice(0,m.index).split('\n').length)+' ruft '+M+'.'+k+'() auf, das gibt es nicht')}}}
console.log(`Aufrufe: ${n} geprüft, ${fehl} Fehler`);process.exit(fehl?1:0);
