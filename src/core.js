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
 const WEATHER_NAME={sonne:'Sonnig',wolken:'Bewölkt',schnee:'Schnee',regen:'Regen',nebel:'Nebel',wind:'Windig',hagel:'Hagelschauer'};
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
 function weather(dayIndex){if(C.wetter)return C.wetter;if(dayIndex===20)return'sonne';   // erster Spieltag: immer Sonne
  const r=rng(dayIndex*7919+13)();let a=0;for(const[k,p]of WT[seasonOf(dayIndex)]){a+=p;if(r<a)return k}return'wolken'}
 function fmt(sec){sec=Math.max(0,Math.ceil(sec));if(sec<60)return sec+' s';const m=Math.ceil(sec/60);if(m<60)return m+' min';const h=Math.floor(m/60),r=m%60;return h+' h'+(r?' '+r+' min':'')}
 return Object.assign(C,{on,off,emit,now,time,weather,wetter:null,seasonOf,setEpoch:ms=>{C.epoch=ms},VORLAUF,fmt,rng,clamp,lerp,smooth,MONTHS,MDAYS,YDAYS,SEASON_NAME,WEATHER_NAME})})();
