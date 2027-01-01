/* ZEITEN: Wie lange alles wächst und gemacht wird, an einer Stelle (Wunsch von Bastian, 1.1.2027: „Können alle noch etwas länger … es sollte ein Grindgame ja auch sein“).
   Alles in echten Minuten. Faustregel: Was man früh bekommt, geht schnell. Was man spät bekommt, dauert. Obst dauert länger als Feldfrüchte, weil es ohne Säen nachwächst.
   Am Anfang soll man zuschauen können (Weizen 2 Minuten), ab Level 10 lohnt es sich, das Spiel zuzumachen und wiederzukommen: Felder und Öfen laufen nach echter Zeit weiter. */
const ZEITEN=(()=>{
 const FELD={weizen:2,mais:4,moehre:8,kartoffel:12,gruenkohl:18,zwiebel:25,kuerbis:40,erdbeere:35,porree:50};
 const BAUM={holz:5,pilze:8,beeren:12,apfel:20,kirsche:40,hasel:30,birne:45,zwetschge:60,walnuss:90,holunder:45,johannis:35,stachel:50,hagebutte:60,weinstock:60};
 const TIER={huehner:5,kuehe:12,schweine:20,trueffel:40};
 const OFEN={brot:6,butterkuchen:15,apfelkuchen:20,bratkartoffeln:20,struwen:30,pumpernickel:60,griesskuchen:45};
 const HAUS={gruenkohlspeck:20,pilzpfanne:20,pickert:25,bratkartoffeln:25,kuerbissuppe:40,fruehstueck:45,butter:10,sahne:15,kaese:60,quark:30,eierkorb:30,kartoffelkorb:45,hundekorb:90,traubensaft:20,rosinen:60,wein:180};
 const MAHLEN={mehl:3,schrot:5,griess:10};
 function daten(D){for(const k in FELD)if(D.crops[k])D.crops[k].grow=FELD[k]*60;for(const k in BAUM)if(D.types[k])D.types[k].grow=BAUM[k]*60;for(const k in TIER)if(D.types[k])D.types[k].every=TIER[k]*60;
  for(const k in OFEN)if(D.recipes[k])D.recipes[k].time=OFEN[k]*60;if(typeof HOFK!=='undefined')for(const k in HAUS)if(HOFK.REZ[k])HOFK.REZ[k].time=HAUS[k]*60;if(typeof MUEHLE!=='undefined')for(const k in MAHLEN){const r=MUEHLE.sorte(k);if(r)r.time=MAHLEN[k]*60}
  // Im Laden steht dieselbe Zeit
  for(const c of D.shop)for(const i of c.items)if(BAUM[i.type]&&i.desc)i.desc=i.desc.replace(/ alle [\d.,]+ Minuten/,' alle '+BAUM[i.type]+' Minuten')}
 return{daten,FELD,BAUM,TIER,OFEN,HAUS,MAHLEN}})();
