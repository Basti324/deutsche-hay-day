/* HÜLLE = die ganze Seite docs/index.html (Wunsch von Bastian, 25.12.2026: Das Spiel ist immer quer). Das Spiel selbst liegt daneben in docs/spiel.html.
   Auf Handy und Tablet läuft es in einem Rahmen (iframe), der sich bei hochkant gehaltenem Gerät um 90 Grad mitdreht. So stimmen Tippen, Wischen, Fenstergrößen und Schriftgrößen im Spiel von selbst.
   Am Computer geht es direkt weiter zu spiel.html. Seit dem 27.12.2026 getrennt: Vorher wurde das Spiel auf dem Tablet zweimal geladen, und wer die Seite offen ließ, spielte unbemerkt eine alte Fassung.
   version.txt wird immer frisch geholt, damit nach einem Update jeder sofort die neue Fassung bekommt. */
(async()=>{const Q=location.search,D=document,E=D.documentElement;let v='';
  try{const a=new AbortController(),u=setTimeout(()=>a.abort(),4000);v=(await(await fetch('version.txt?t='+Date.now(),{cache:'no-store',signal:a.signal})).text()).trim().split(' ')[1]||'';clearTimeout(u);if(!/^[0-9a-f]{6,16}$/.test(v))v=''}catch(_){}
  const quer=matchMedia('(pointer:coarse)').matches&&navigator.maxTouchPoints&&self===top,q=[Q.slice(1),v&&'v='+v,quer&&'quer=1'].filter(Boolean).join('&'),ziel='spiel.html'+(q?'?'+q:'')+location.hash;
  if(!quer){location.replace(ziel);return}
  const s=D.createElement('style');s.textContent='html,body{margin:0;height:100%;overflow:hidden;background:#2b1d2e;overscroll-behavior:none;touch-action:none}#q{position:fixed;left:0;top:0;border:0;transform-origin:0 0;background:#2b1d2e}#e{position:fixed;visibility:hidden;padding:env(safe-area-inset-top,0px) env(safe-area-inset-right,0px) env(safe-area-inset-bottom,0px) env(safe-area-inset-left,0px)}';
  (D.head||E).appendChild(s);const B=D.body;B.innerHTML='<div id="e"></div>';
  const f=D.createElement('iframe'),e=B.firstChild;f.id='q';f.title='Deutsche Hay Day';f.allow='autoplay; fullscreen';let tippt=false,da=false;
  // Beim Eintippen von Namen steht das Spiel kurz hochkant, damit Tastatur und Schrift zusammenpassen
  function passt(){const w=innerWidth,h=innerHeight,r=h>w&&!tippt,S=f.style,p=getComputedStyle(e),[o,re,u,l]=[p.paddingTop,p.paddingRight,p.paddingBottom,p.paddingLeft];
   S.width=(r?h:w)+'px';S.height=(r?w:h)+'px';S.transform=r?'translateX('+w+'px) rotate(90deg)':'none';
   try{const R=f.contentDocument.documentElement.style,I=r?[o,u,re,l]:[l,re,o,u];['--sl','--sr','--st','--sb'].forEach((k,i)=>R.setProperty(k,I[i]))}catch(_){}}
  const feld=t=>t&&/^(INPUT|TEXTAREA)$/.test(t.tagName)&&!/^(checkbox|radio|range|button)$/.test(t.type);
  f.onload=()=>{da=true;try{const W=f.contentWindow;W.addEventListener('focusin',q=>{if(feld(q.target)){tippt=true;passt()}});W.addEventListener('focusout',()=>setTimeout(()=>{tippt=feld(f.contentDocument.activeElement);passt()},120));W.focus()}catch(_){}passt()};
  addEventListener('resize',passt);addEventListener('orientationchange',()=>setTimeout(passt,250));
  f.src=ziel;B.appendChild(f);passt();
  const ok=()=>{try{return f.contentWindow.document.getElementById('cv')}catch(_){return null}};setTimeout(()=>{if(!da&&!ok())location.replace(ziel)},15000);   // Rahmen kommt nicht: ohne Hülle weiter
 })();
