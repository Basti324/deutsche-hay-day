/* ===== LAYOUT: Lageplan von Hof, Wald und Dorf (Runde 5: Welt & Licht) =====
   three.js-Koordinaten: y oben, −z Norden (oben im Bild), +z Süden (zur Kamera). Meter. Boden y = 0.
   Objekt: id, type, area, x, z, rot (um y, Vorderseite bei 0 nach +z, Bogenmaß bei festen Objekten), w (x), d (z), h, stand:[x,z] (dort arbeitet die Figur), lv.
   Gebiete liegen weit auseinander: Dorf um x = −220, Hof um x = 0, Wald um x = +220. */
const LAYOUT=(()=>{
 const W=220,D=-220;   // Mitte des Waldgebiets bzw. des Dorfs in x
 const areas={
  hof:{name:'Hof',bounds:[-60,60,-48,48],cam:[1.5,-5],spawn:[3.6,-6.4]},
  wald:{name:'Geisterholz',bounds:[W-36,W+36,-36,36],cam:[W,6],spawn:[W,29]},
  dorf:{name:'Lindenbrook',bounds:[D-50,D+50,-46,46],cam:[D,1],spawn:[D,2.6]}};
 const o=(id,type,area,x,z,w,d,h,stand,extra={})=>({id,type,area,x,z,rot:0,w,d,h,stand,lv:1,...extra});
 const objects=[
  // Hof – feste Objekte, teils als Ruine (ruin:true → zuerst reparieren)
  o('haus','haus','hof',-6,-16,10,8,8,[-6,-10.6],{name:'Kotten',ruin:true}),
  o('lager','lager','hof',9,-16,9,8,8,[9,-10.8],{name:'Scheune',ruin:true}),
  o('brett','brett','hof',-.7,-5.4,2.8,.8,2.8,[-3.1,-4.1],{name:'Auftragsbrett',ruin:true}),
  o('hundehuette','hundehuette','hof',-12.9,-11.5,2.7,2.8,2.3,[-12.4,-8.9],{name:'Hundehütte',ruin:true,rot:.1}),
  o('stand','stand','hof',5,37.5,4.5,2,3,[5,35.4],{name:'Hofstand',ruin:true,lv:7}),
  o('ladestelle','ladestelle','hof',21,34.2,9.2,2.8,4,[14.4,34.6],{name:'Ladestelle',ruin:true}),
  o('bruecke','bruecke','hof',-25.8,2.8,6,2.4,1.2,[-22.4,2.8],{name:'Brücke',ruin:true}),
  o('angel','angel','hof',-23.6,7,2.2,1.6,.6,[-22.2,7],{name:'Angelsteg',ruin:true}),
  // Wegweiser
  o('weg:hof-wald','weg','hof',3.6,-44,1,1,2.6,[2,-44],{name:'Wegweiser',to:'wald'}),
  o('weg:hof-dorf','weg','hof',-15.6,38.6,1,1,2.6,[-14,38.4],{name:'Wegweiser',to:'dorf'}),
  // Wald
  o('pilz1','pilze','wald',W-8,16,2,2,.6,[W-6.2,16.6]),
  o('pilz2','pilze','wald',W+8,4,2,2,.6,[W+6.2,4.6]),
  o('pilz3','pilze','wald',W-9,-10,2,2,.6,[W-7.2,-9.4],{lv:4}),
  o('pilz4','pilze','wald',W+9,-22,2,2,.6,[W+7.2,-21.4],{lv:7}),
  o('holz1','holz','wald',W+9,20,4,1.4,1,[W+6.4,21.4]),
  o('holz2','holz','wald',W-10,3,4,1.4,1,[W-7.4,4.4]),
  o('holz3','holz','wald',W+7,-13,4,1.4,1,[W+4.4,-11.6],{lv:5}),
  o('beere1','beeren','wald',W-8,27,3,2,1.3,[W-5.8,27.6]),
  o('beere2','beeren','wald',W+11,11,3,2,1.3,[W+8.8,11.6],{lv:3}),
  o('weg:wald-hof','weg','wald',W+2,31.6,1,1,2.6,[W,31.6],{name:'Wegweiser',to:'hof'}),
  // Dorf Lindenbrook (Bäckerei und Kneipe: Optik „zu“/„offen“ je nach GAME.project(id).done)
  o('rathaus','rathaus','dorf',D+9,-11,11,8,9,[D+9,-5.4],{name:'Rathaus'}),
  o('baeckerei','baeckerei','dorf',D-9,-10.5,9,7,8,[D-9,-5.4],{name:'Bäckerei Hölscher'}),
  o('kneipe','kneipe','dorf',D+10,10,10,8,8,[D+10,4.4],{name:'Gasthaus „Zur Linde“',rot:Math.PI}),
  o('schule','schule','dorf',D-11,9.5,10,7,8,[D-11,3.8],{name:'Schule',rot:Math.PI}),
  o('haus_alfons','haus_alfons','dorf',D-24,-10.5,8,7,7,[D-24,-5.4],{name:'Haus Tenbrink'}),
  o('schuetzenplatz','schuetzenplatz','dorf',D-30,31,18,11,4,[D-20,31],{name:'Schützenplatz'}),
  o('weg:dorf-hof','weg','dorf',D+2.7,15.6,1,1,2.6,[D,15.4],{name:'Wegweiser',to:'hof'})];
 // Startobjekte eines neuen Spiels (verschiebbar, gehören dem Spieler): drei leere Felder
 const start=[{key:'feld',x:0,z:2.5,rot:0},{key:'feld',x:6,z:2.5,rot:0},{key:'feld',x:12,z:2.5,rot:0}];
 // Bauflächen (Rechtecke x0,x1,z0,z1); Feinprüfung über WORLD.buildable
 const buildZone=[{area:'hof',x0:-20,x1:44,z0:-6.5,z1:34},{area:'hof',x0:-20,x1:-13.5,z0:-24,z1:-6.5},{area:'hof',x0:18,x1:40,z0:-24,z1:-11}];
 // Hier wächst später etwas: links am Kotten der Anbau (Stufe 4), neben dem Angelsteg das Häuschen (Stufe 5)
 const frei=[{area:'hof',x0:15.4,x1:26.8,z0:31.6,z1:36,why:'Hier steht die Ladestelle.'},{area:'hof',x0:-15.7,x1:-13.4,z0:-20.6,z1:-14.6,why:'Der Platz ist für den Anbau vom Kotten reserviert.'},{area:'hof',x0:-22,x1:-19.1,z0:8.4,z1:11.2,why:'Der Platz ist für das Angelhäuschen reserviert.'},
  {area:'hof',x0:-3.4,x1:2.5,z0:-6.5,z1:-2.5,why:'Hier steht das Auftragsbrett.'},{area:'hof',x0:-15.8,x1:-10.9,z0:-13.4,z1:-8.2,why:'Hier steht die Hundehütte.'}];
 // Wege (Pättkes): Polylinien mit Breite
 const paths=[
  {area:'hof',w:3.2,pts:[[-5,40],[-5,-8]]},
  {area:'hof',w:4,pts:[[-12,-8.5],[15,-8.5]],kind:'hofplatz'},
  {area:'hof',w:2.6,pts:[[2,-10.5],[2,-24],[1.6,-36],[2,-48]]},
  {area:'hof',w:2.2,pts:[[-4.2,-3.5],[1,-3.5]]},   // kleiner Vorplatz am Auftragsbrett
  {area:'hof',w:2.4,pts:[[-6.5,2.8],[-22,2.8],[-22,7]]},
  {area:'hof',w:2.4,pts:[[-3.5,14.2],[17,14.2],[17,-6.5]]},
  {area:'hof',w:2.2,pts:[[-3.5,35.4],[5,35.4]]},
  {area:'hof',w:2.6,pts:[[15,-8.5],[30,-8.5],[42,-3.6],[51,-1.3],[60,-1]]},
  {area:'wald',w:2.6,pts:[[W,36],[W-2,24],[W+2,12],[W-3,0],[W+1,-12],[W-1,-24],[W,-36]]},
  // Dorf: Hauptstraße Süd–Nord, Querstraße, Platz (kind:'platz' = runder Dorfplatz)
  {area:'dorf',w:4,pts:[[D,46],[D,5.5]],street:1},
  {area:'dorf',w:4,pts:[[D,-5.5],[D,-20.5]],street:1},
  {area:'dorf',w:3.6,pts:[[D-50,0],[D-5.5,0]],street:1},
  {area:'dorf',w:3.6,pts:[[D+5.5,0],[D+50,0]],street:1},
  {area:'dorf',w:14.5,pts:[[D,0],[D,0.01]],kind:'platz'},
  {area:'dorf',w:2.4,pts:[[D-9,-5.4],[D-9,-1.8]]},{area:'dorf',w:2.4,pts:[[D+9,-5.4],[D+9,-1.8]]},
  {area:'dorf',w:2.4,pts:[[D+10,4.4],[D+10,1.8]]},{area:'dorf',w:2.4,pts:[[D-11,3.8],[D-11,1.8]]},
  {area:'dorf',w:2.2,pts:[[D-24,-5.4],[D-24,-1.8]]},{area:'dorf',w:2.4,pts:[[D-2,30],[D-20,31]]}];
 // Landstraße (Reisende, Radfahrer), Bach, Brücke, Teiche
 const road={area:'hof',z:42,w:5,x0:-130,x1:130};
 const brook={area:'hof',w:3.6,pts:[[-24,-62],[-26,-40],[-23.5,-22],[-25.8,2.8],[-25.4,12],[-24.5,22],[-27,34],[-28.5,62]]};
 const bridges=[{area:'hof',x:-25.8,z:2.8,len:6,w:2.4,rot:Math.PI/2}];
 const ponds=[{area:'wald',x:W-12,z:-24,r:4.2},{area:'hof',x:-41,z:-12,r:5.2}];
 // Orte für Nachbarn und Deko (feste Namen, siehe TEAM_SPEC 12.3)
 const spots={
  // Leseplätze neben dem Auftragsbrett (x, z, Blickrichtung): Niemand steht davor, Zettel und Tippfläche bleiben frei
  brett:{area:'hof',x:-4.3,z:-5,face:1.69,plaetze:[[-4.3,-5,1.69],[2.7,-4.9,-1.69],[-6.2,-4.7,1.72],[4.6,-4.6,-1.72]]},bank:{area:'hof',x:-9.6,z:-11.25,bench:true,face:0},bank2:{area:'hof',x:0.6,z:37.6,bench:true,face:0},
  kunde:{area:'hof',x:5,z:40.4,face:Math.PI},feld:{area:'hof',x:-2.8,z:6,face:-Math.PI/2},bach:{area:'hof',x:-21.5,z:1,face:-Math.PI/2},
  hof:{area:'hof',x:8,z:-8.6,face:0},bildstock:{area:'hof',x:-9,z:38.2,face:0},west:{area:'hof',x:-59,z:42},ost:{area:'hof',x:59,z:42},
  // Der Feldweg zu Heinz: Hier geht er durch die Hecke. raus = so weit läuft er noch, bis er wirklich weg ist (sein Hof liegt hinter dem Acker, siehe HEINZHOF.fern)
  tuer_heinz:{area:'hof',x:57.4,z:-1.1,face:-Math.PI/2,raus:[84,-1]},
  d_platz:{area:'dorf',x:D-1,z:4,face:0},d_brunnen:{area:'dorf',x:D+3,z:4.7,face:Math.PI},d_baeckerei:{area:'dorf',x:D-9,z:-4.4,face:Math.PI},
  d_kneipe:{area:'dorf',x:D+10,z:3.4,face:0},d_schule:{area:'dorf',x:D-11,z:2.9,face:0},d_rathaus:{area:'dorf',x:D+9,z:-4.4,face:Math.PI},
  d_kirche:{area:'dorf',x:D,z:-19.4,face:Math.PI},d_kirchtuer:{area:'dorf',x:D,z:-24.2,face:0},d_bank:{area:'dorf',x:D-4.6,z:-4.3,bench:true,face:0},d_schuetzen:{area:'dorf',x:D-24,z:31,face:-Math.PI/2},
  tuer_aenne:{area:'dorf',x:D-12.2,z:-6,face:Math.PI},tuer_jupp:{area:'dorf',x:D+6.8,z:4.4,face:0},tuer_marlies:{area:'dorf',x:D-14.5,z:3.8,face:0},
  tuer_alfons:{area:'dorf',x:D-24,z:-6,face:Math.PI},west_dorf:{area:'dorf',x:D-48,z:0},ost_dorf:{area:'dorf',x:D+48,z:0}};
 // feste Deko (blockiert, kein Bauplatz)
 const deco=[{type:'bulldog',area:'hof',x:21.2,z:-11.2,rot:-.6},{type:'bildstock',area:'hof',x:-9,z:37},{type:'pumpe',area:'hof',x:-1.5,z:-11.6},
  {type:'holzstapel',area:'hof',x:16.4,z:-11.4,rot:0},{type:'milchkannen',area:'hof',x:-14.9,z:-17.2,rot:Math.PI/2},
  {type:'windmuehle',area:'hof',x:44,z:74},
  {type:'kirche',area:'dorf',x:D,z:-33},{type:'linde',area:'dorf',x:D-2.7,z:-1.5},{type:'brunnen',area:'dorf',x:D+3,z:2.2},
  {type:'dorfhaus',area:'dorf',x:D-24,z:9.5,rot:Math.PI,v:0},{type:'dorfhaus',area:'dorf',x:D+24,z:-10.5,v:1},{type:'dorfhaus',area:'dorf',x:D+24,z:9.5,rot:Math.PI,v:2},
  {type:'dorfhaus',area:'dorf',x:D+20,z:-27,v:3},{type:'dorfhaus',area:'dorf',x:D-20,z:-27,v:1}];
 // sichtbare Investitionen (WORLD zeigt sie, sobald GAME.invest(id).done)
 const invest={strasse_dorf:{area:'dorf'},strasse_hof:{area:'hof'},laternen:{area:'dorf'},markt:{area:'dorf',x:D+7,z:20},bus:{area:'dorf',x:D+6,z:40},
  spielplatz:{area:'dorf',x:D+32,z:31},schuetzenplatz:{area:'dorf',x:D-30,z:31}};
 // Landschaft (nur Optik): Allee an der Landstraße, Streuobstwiese, Blumenwiesen, Nachbarfelder
 const scenery={allee:{z:[38.6,45.4],x0:-120,x1:120,step:9},obstwiese:{area:'hof',x0:44,x1:58,z0:6,z1:32},
  wiesen:[{area:'hof',x:-45,z:24,r:9},{area:'hof',x:28,z:-36,r:7},{area:'hof',x:-40,z:-34,r:6}],
  /* wald: früher Äcker der Kulisse. Einer lag quer über dem Bach (Bastian, 1.1.2027: „Kahle Stelle mitten im Wald?“). Jetzt steht dort Wald */felder:[{x0:-80,x1:-40,z0:52,z1:76,wald:1},{x0:-30,x1:20,z0:52,z1:70,wald:1},{x0:56,x1:96,z0:-20,z1:20,rand:6,weg:[-3.4,1.4]}]};
 const travel=[{id:'weg:hof-wald',from:'hof',to:'wald',at:[2,-44],arrive:[W,29]},{id:'weg:wald-hof',from:'wald',to:'hof',at:[W,31.6],arrive:[2,-41]},
  {id:'weg:hof-dorf',from:'hof',to:'dorf',at:[-14,38.4],arrive:[D,2.6]},{id:'weg:dorf-hof',from:'dorf',to:'hof',at:[D,15.4],arrive:[-12,38]}];
 // Hilfen
 const byId={};for(const x of objects)byId[x.id]=x;
 const areaOf=(x)=>x>W-80?'wald':x<D+80?'dorf':'hof';
 // Abstand zur Mitte eines Teichs. Beim Ententeich (rx, rz) so umgerechnet, dass p.r überall das Ufer ist
 const pd=(p,x,z)=>{const u=x-p.x,w=z-p.z,h=Math.hypot(u,w);if(!p.rx)return h;const k=Math.hypot(u/p.rx,w/p.rz)/p.k(Math.atan2(w/p.rz,u/p.rx));return k<.02?p.r-p.rz:p.r+h*(1-1/k)};
 return{pd,W,D,areas,objects,byId,paths,road,brook,bridges,ponds,spots,deco,travel,areaOf,start,buildZone,frei,invest,scenery}})();
