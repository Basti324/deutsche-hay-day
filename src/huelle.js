/* HÜLLE: Das Spiel ist immer quer (Wunsch von Bastian, 25.12.2026). Auf Handy und Tablet läuft es in einem Rahmen (iframe), der sich bei hochkant gehaltenem Gerät um 90 Grad mitdreht.
   So stimmen Tippen, Wischen, Fenstergrößen und Schriftgrößen im Spiel von selbst. Am Computer und im Prüfstand passiert hier nichts. Läuft vor allem anderen, nur in docs/index.html. */
(()=>{const Q=location.search;if(self!==top||/[?&]quer=1/.test(Q)||!matchMedia('(pointer:coarse)').matches||!navigator.maxTouchPoints)return;
 // Der Rest der Seite wird zu unsichtbarem Text, damit das Spiel nicht doppelt startet (window.stop() geht nicht: Danach zeichnet Chrome nichts mehr)
 document.write('<body><plaintext style="display:none">');const D=document,E=D.documentElement;
 setTimeout(()=>{const s=D.createElement('style');s.textContent='html,body{margin:0;height:100%;overflow:hidden;background:#2b1d2e;overscroll-behavior:none;touch-action:none}#q{position:fixed;left:0;top:0;border:0;transform-origin:0 0;background:#2b1d2e}#e{position:fixed;visibility:hidden;padding:env(safe-area-inset-top,0px) env(safe-area-inset-right,0px) env(safe-area-inset-bottom,0px) env(safe-area-inset-left,0px)}';
  (D.head||E).appendChild(s);let B=D.body;if(!B){B=D.createElement('body');E.appendChild(B)}B.innerHTML='<div id="e"></div>';
  const f=D.createElement('iframe'),e=B.firstChild;f.id='q';f.title='Deutsche Hay Day';f.allow='autoplay; fullscreen';let tippt=false,da=false;
  // Beim Eintippen von Namen steht das Spiel kurz hochkant, damit Tastatur und Schrift zusammenpassen
  function passt(){const w=innerWidth,h=innerHeight,r=h>w&&!tippt,S=f.style,p=getComputedStyle(e),[o,re,u,l]=[p.paddingTop,p.paddingRight,p.paddingBottom,p.paddingLeft];
   S.width=(r?h:w)+'px';S.height=(r?w:h)+'px';S.transform=r?'translateX('+w+'px) rotate(90deg)':'none';
   try{const R=f.contentDocument.documentElement.style,I=r?[o,u,re,l]:[l,re,o,u];['--sl','--sr','--st','--sb'].forEach((k,i)=>R.setProperty(k,I[i]))}catch(_){}}
  const feld=t=>t&&/^(INPUT|TEXTAREA)$/.test(t.tagName)&&!/^(checkbox|radio|range|button)$/.test(t.type);
  f.onload=()=>{da=true;try{const W=f.contentWindow;W.addEventListener('focusin',q=>{if(feld(q.target)){tippt=true;passt()}});W.addEventListener('focusout',()=>setTimeout(()=>{tippt=feld(f.contentDocument.activeElement);passt()},120));W.focus()}catch(_){}passt()};
  addEventListener('resize',passt);addEventListener('orientationchange',()=>setTimeout(passt,250));
  const ziel=location.pathname+Q+(Q?'&':'?')+'quer=1';f.src=ziel;B.appendChild(f);passt();
  const ok=()=>{try{return f.contentWindow.document.getElementById('cv')}catch(_){return null}};setTimeout(()=>{if(!da&&!ok())location.replace(ziel)},15000);   // Rahmen kommt nicht: ohne Hülle weiter
 },0)})();
