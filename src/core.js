/* ===== CORE: Ereignisse, Zeit, Kalender, Wetter, Hilfen (Projektleitung) ===== */
const CORE=(()=>{
 const ev={};
 const on=(e,f)=>{(ev[e]=ev[e]||[]).push(f)};
 const off=(e,f)=>{ev[e]=(ev[e]||[]).filter(x=>x!==f)};
 const emit=(e,d)=>{for(const f of (ev[e]||[]).slice())try{f(d)}catch(err){console.error('Ereignis',e,err)}};
 const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
 const rng=seed=>{let s=(seed>>>0)||1;return()=>{s=(s*16807)%2147483647;return(s-1)/2147483646}};
 const MONTHS=['Januar','Februar','März','April','Mai','Juni','Juli','August','September','Oktober','November','Dezember'];
 const MDAYS=[10,10,10,10,10,10,10,10,10,10,10,10];   // kurze Monate: 10 Tage → Jahr = 120 Spieltage (48 h echt)
 const YDAYS=120;
 // Echte Jahreszeiten: Mär–Mai Frühling, Jun–Aug Sommer, Sep–Nov Herbst, Dez–Feb Winter. Ein neues Spiel beginnt am 1. März (VORLAUF = 20 Spieltage)
 const SEASON=['winter','winter','fruehling','fruehling','fruehling','sommer','sommer','sommer','herbst','herbst','herbst','winter'],VORLAUF=20*1440*1000;
 const SEASON_NAME={winter:'Winter',fruehling:'Frühling',sommer:'Sommer',herbst:'Herbst'};
 const WEATHER_NAME={sonne:'Sonnig',wolken:'Bewölkt',schnee:'Schnee',regen:'Regen',nebel:'Nebel',wind:'Windig',hagel:'Hagelschauer',gewitter:'Gewitter'};
 // Tageslicht je Jahreszeit (Aufgang, Untergang, max. Sonnenhöhe in Grad) – fürs Spiel etwas freundlicher als echt
 const DAY={winter:[7.5,17.5,16],fruehling:[6.25,19.75,42],sommer:[5.25,21.5,60],herbst:[6.75,18.75,32]};
 const YEAR=YDAYS*1440,START=9*60;                   // Nullpunkt: 1. Januar, Jahr 1, 09:00
 const C={SPEED:1,offset:0,epoch:Date.now()-VORLAUF};
 const now=()=>Date.now()+C.offset;
 function time(ms){ms=ms??now();const abs=START+Math.max(0,(ms-C.epoch)/1000*C.SPEED);
  const year=Math.floor(abs/YEAR)+1,inY=abs%YEAR;let doy=Math.floor(inY/1440),month=0;while(doy>=MDAYS[month]){doy-=MDAYS[month];month++}
  const dm=inY%1440,hour=Math.floor(dm/60),minute=Math.floor(dm%60),h=dm/60,season=SEASON[month],[rise,set,maxEl]=DAY[season];
  const ph=(h-rise)/(set-rise),sunEl=ph>=0&&ph<=1?Math.sin(Math.PI*ph)*maxEl*Math.PI/180:-.3;
  const light=smooth(rise-.9,rise+.6,h)*(1-smooth(set-.6,set+.9,h));
  const sunAz=Math.PI*clamp(ph,0,1);              // 0 = Osten (+x), π/2 = Süden (+z), π = Westen (−x)
  const dayIndex=Math.floor(abs/1440);
  return{abs,year,month,day:doy+1,hour,minute,h,season,isNight:light<.15,light,sunAz,sunEl,dayIndex,
   label:String(hour).padStart(2,'0')+':'+String(minute).padStart(2,'0'),dateLabel:(doy+1)+'. '+MONTHS[month]}}
 const WT={winter:[['schnee',.42],['wolken',.25],['sonne',.15],['nebel',.08],['wind',.1]],fruehling:[['sonne',.38],['wolken',.22],['regen',.2],['wind',.12],['hagel',.04],['nebel',.04]],
  sommer:[['sonne',.58],['wolken',.2],['regen',.12],['wind',.06],['hagel',.04]],herbst:[['wolken',.27],['regen',.25],['wind',.18],['nebel',.15],['sonne',.15]]};
 function seasonOf(dayIndex){let d=((dayIndex%YDAYS)+YDAYS)%YDAYS,m=0;while(d>=MDAYS[m]){d-=MDAYS[m];m++}return SEASON[m]}
 /* Wetter eines Tages, einmal gewürfelt und gemerkt: w = Wetter, neb = [von, bis] in Stunden, wenn an dem Tag Nebel kommt.
    Nebel ist selten (nur jeder zweite Nebelwurf zählt, etwa drei- bis viermal im Jahr) und bleibt 3 bis 4 Spielstunden, meist morgens, manchmal abends. */
 const TW=new Map();
 function tagWetter(dayIndex){let q=TW.get(dayIndex);if(q)return q;q={w:'wolken',neb:null};if(dayIndex===20||dayIndex===21)q.w='sonne';   // erster und zweiter Spieltag: immer Sonne
  else{const R=rng(dayIndex*7919+13),r=R();let a=0;for(const[k,p]of WT[seasonOf(dayIndex)]){a+=p;if(r<a){q.w=k;break}}
   if(q.w==='nebel'){R();const da=R()<.5,ab=R()<.28,von=ab?18.2+R()*1.6:5+R()*1.6;q.w=R()<.55?'sonne':'wolken';if(da)q.neb=[von,von+3+R()]}}
  // Hagel ist ein kurzer Schauer am Nachmittag, etwa zwei- bis dreimal im Jahr: vorher ziehen Wolken auf, danach scheint wieder die Sonne (hag = [von, bis])
  if(q.w==='hagel'){const R=rng(dayIndex*6151+5),von=13+R()*3.6;q.hag=[von,von+1.1+R()*.4]}
  // Sommergewitter am Nachmittag oder Abend, etwa drei- bis viermal im Jahr an einem sonnigen Tag (gew = [von, bis])
  if(q.w==='sonne'&&dayIndex>21&&seasonOf(dayIndex)==='sommer'){const R=rng(dayIndex*4483+29);R();if(R()<.2){const von=15+R()*4;q.gew=[von,von+.75+R()*.35]}}
  if(TW.size>400)TW.clear();TW.set(dayIndex,q);return q}
 // h = Uhrzeit in Stunden; ohne h kommt das Wetter des Tages ohne Nebel
 function weather(dayIndex,h){if(C.wetter)return C.wetter;const q=tagWetter(dayIndex);if(q.hag&&h!=null){const[a,b]=q.hag;return h>=a&&h<b?'hagel':h>=a-2&&h<b+.4?'wolken':'sonne'}if(q.gew&&h!=null){const[a,b]=q.gew;if(h>=a&&h<b)return'gewitter';if(h>=a-1.6&&h<b+.4)return'wolken'}return q.neb&&h>=q.neb[0]&&h<q.neb[1]?'nebel':q.w}
 // Restzeit, die gerade abläuft: immer mit Sekunden (Bastian, 29.12.2026: „Es sollten auch die Sekunden da stehen“). fmt ist für feste Dauern
 function rest(sec){sec=Math.max(0,Math.ceil(sec));if(sec<60)return sec+' s';const z=n=>String(n).padStart(2,'0'),h=Math.floor(sec/3600),m=Math.floor(sec/60)%60,s=sec%60;return h?h+':'+z(m)+':'+z(s)+' h':m+':'+z(s)+' min'}
 function fmt(sec){sec=Math.max(0,Math.ceil(sec));if(sec<60)return sec+' s';const m=Math.ceil(sec/60);if(m<60)return m+' min';const h=Math.floor(m/60),r=m%60;return h+' h'+(r?' '+r+' min':'')}
 return Object.assign(C,{on,off,emit,now,time,weather,tagWetter,wetter:null,seasonOf,setEpoch:ms=>{C.epoch=ms},VORLAUF,fmt,rest,rng,clamp,lerp,smooth,MONTHS,MDAYS,YDAYS,SEASON_NAME,WEATHER_NAME})})();
