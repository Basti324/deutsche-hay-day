/* ===== NOTIZ: Film anhalten und Kommentare dazu schreiben (nur Testhof und Probe, nie im normalen Spiel) =====
   Bastian, 26.12.2026: „dass ich das intro zwischendurch pausieren kann um kommentare zu schreiben, das soll jetzt nur im test eine funktion sein, später im spiel nicht“
   an(E,o)  E = #film, o.halt(ja) hält den Film an, o.i() jetzige Szene, o.szenen() = [{z Sekunde, w Sprecher, t Text}], o.titel, o.weg() ist da, wenn man den Film schließen kann
   Seit 26.12.2026 auch zurückspulen: o.t() Sekunde in der Szene, o.spul(i) springt an den Anfang von Szene i. „Zurück“ geht an den Anfang der Stelle, gleich noch einmal getippt eine Stelle weiter zurück;
   beim Anhalten eine Stelle mit den Pfeilen suchen und „Ab hier ansehen“. Vor geht es nur bis dahin, wo man schon war
   schluss(f)  am Ende des Films noch einmal alle Kommentare zeigen, danach f(). Gibt es keine neuen, geht es sofort weiter
   Zum Ausbauen: diese Datei, die Aufrufe von NOTIZ in intro.js und der Block .nz- in ui.css. */
const NOTIZ=(()=>{
 // Kommentare gehören zu der Fassung, in der sie geschrieben wurden (Bastian, 27.12.2026: „wieso stehen die kommentare vom letzten mal noch drin“). Kommt eine neue, wandern die alten nach KEY-alt und die Liste fängt leer an
 const KEY='hof2-filmnotizen',FASSUNG=String((window.__V||[])[0]||''),esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 let E=null,o=null,B=null,K=null,L=[],st=0,max=0,liste=false,neu=false,danach=null;
 const lade=()=>{try{const s=localStorage,a=JSON.parse(s.getItem(KEY));L=Array.isArray(a)?a:[];if(FASSUNG&&s.getItem(KEY+'-v')!==FASSUNG){if(L.length)s.setItem(KEY+'-alt',JSON.stringify(L));L=[];s.setItem(KEY,'[]');s.setItem(KEY+'-v',FASSUNG)}}catch(e){}},sichern=()=>{try{localStorage.setItem(KEY,JSON.stringify(L))}catch(e){}};
 const uhr=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0'),kurz=(t,n)=>t.length>n?t.slice(0,n-1).trimEnd()+'…':t;
 const stelle=i=>{const s=o.szenen()[i];return{b:o.titel,i,z:uhr(s.z),s:s.t?s.w+': „'+s.t+'“':s.k||'Szene ohne Text'}};
 const alles=()=>'Kommentare zum Film\n\n'+L.map((n,j)=>(j+1)+'. '+n.b+' '+n.z+', '+n.s+'\n→ '+n.t).join('\n\n');
 const q=s=>K.querySelector(s),sortiert=()=>L.sort((a,b)=>a.b===b.b?a.i-b.i:a.b<b.b?-1:1);
 function an(e,opt){E=e;o=opt;lade();neu=false;danach=null;max=0;
  B=document.createElement('div');B.className='nz-b';B.hidden=true;B.innerHTML='<button type="button" class="nz-p nz-r"><i></i>Zurück</button><button type="button" class="nz-p"><i></i>Anhalten</button>';B.addEventListener('click',x=>{x.stopPropagation();const b=x.target.closest('button');if(b)b.classList.contains('nz-r')?zurueck():auf()});E.appendChild(B);
  K=document.createElement('div');K.className='nz-k';K.hidden=true;K.addEventListener('click',tipp);K.addEventListener('keydown',x=>x.stopPropagation());K.addEventListener('input',knopf);E.appendChild(K);E.classList.toggle('nz-zu',!!opt.weg)}
 function auf(){st=o.i();if(st<0)return;liste=false;danach=null;o.halt(true);zeig('')}
 function zurueck(){const i=o.i();if(i>=0)o.spul(o.t()>1.5?i:i-1)}
 const text=()=>{const t=K.querySelector('textarea');return t?t.value.trim():''};
 function knopf(){const w=q('[data-n=w]');if(w)w.textContent=text()?'Speichern und weiter':'Weiter';const h=q('[data-n=h]');if(h)h.hidden=st===o.i()}
 // Was im Feld steht, geht nie verloren: Jeder Knopf sichert es zuerst
 function merke(){const t=text();if(!t)return;L.push({...stelle(st),t});sortiert();sichern();neu=true}
 function zeig(t){B.hidden=true;K.hidden=false;E.classList.add('nz-an');K.classList.toggle('liste',liste);
  if(liste){K.innerHTML='<b class="nz-h">'+(L.length?'Deine Kommentare':'Noch keine Kommentare')+'</b><div class="nz-l">'+L.map((n,j)=>'<div><button type="button" class="nz-e" data-n="e" data-j="'+j+'"><small>'+esc(n.b+' '+n.z+' · '+kurz(n.s,58))+'</small>'+esc(n.t)+'</button><button type="button" class="nz-x" data-n="x" data-j="'+j+'" aria-label="Kommentar löschen"></button></div>').join('')+'</div>'
    +'<div class="nz-f">'+(L.length?'<button type="button" class="btn-g" data-n="c">Alle kopieren</button>':'')+'<button type="button" class="btn-c" data-n="'+(danach?'f':'z')+'">'+(danach?'Fertig':'Zurück')+'</button></div>';return}
  const s=stelle(st);K.innerHTML='<div class="nz-s"><button type="button" class="btn-c" data-n="v" aria-label="Eine Stelle davor"'+(st<=0?' disabled':'')+'>‹</button><span><small>'+esc(s.b+' '+s.z)+'</small>'+esc(kurz(s.s,92))+'</span><button type="button" class="btn-c" data-n="n" aria-label="Eine Stelle danach"'+(st>=max?' disabled':'')+'>›</button></div>'
   +'<textarea rows="2" maxlength="1500" placeholder="Was soll hier anders werden?" aria-label="Kommentar zu dieser Stelle"></textarea><div class="nz-f"><button type="button" class="btn-g" data-n="w"></button><button type="button" class="btn-c" data-n="h">Ab hier ansehen</button>'+(L.length?'<button type="button" class="btn-c" data-n="l">Alle ('+L.length+')</button>':'')+'</div>';
  q('textarea').value=t||'';knopf()}
 function zu(){K.hidden=true;K.innerHTML='';E.classList.remove('nz-an')}
 function tipp(x){x.stopPropagation();const b=x.target.closest('[data-n]');if(!b||b.disabled)return;const n=b.dataset.n,j=+b.dataset.j,a=liste&&K.querySelector('.nz-l textarea');
  if(a){if(a.value.trim()){L[+a.dataset.j].t=a.value.trim();sichern();neu=!danach}if(n!=='o')zeig();if(n==='c'){kopiere(q('[data-n=c]'));return}}   // offene Änderung zuerst sichern
  if(n==='v'||n==='n'){const t=K.querySelector('textarea').value;st+=n==='v'?-1:1;zeig(t)}
  else if(n==='w'){merke();zu();o.halt(false)}
  else if(n==='h'){const i=st;merke();zu();o.halt(false);o.spul(i)}
  else if(n==='l'){merke();liste=true;zeig()}
  else if(n==='z'){liste=false;st=o.i();zeig('')}
  else if(n==='x'){L.splice(j,1);sichern();zeig()}
  else if(n==='e'){const k=L[j],d=K.querySelectorAll('.nz-l>div')[j];d.innerHTML='<textarea rows="2" maxlength="1500" data-j="'+j+'" aria-label="Kommentar ändern"></textarea><button type="button" class="btn-g" data-n="o" data-j="'+j+'">Fertig</button>';const f=d.querySelector('textarea');f.value=k.t;f.focus()}
  else if(n==='o')zeig()
  else if(n==='c')kopiere(b);
  else if(n==='f'){const f=danach;danach=null;zu();o.halt(false);f()}}
 async function kopiere(b){let ok=false;const t=alles();try{await navigator.clipboard.writeText(t);ok=true}catch(e){const f=document.createElement('textarea');f.value=t;f.style.cssText='position:fixed;left:0;top:0;opacity:0;font-size:16px';K.appendChild(f);f.select();f.setSelectionRange(0,t.length);try{ok=document.execCommand('copy')}catch(e){}f.remove()}
  b.textContent=ok?'Kopiert! Jetzt im Chat einfügen':'Kopieren ging nicht';setTimeout(()=>{if(b.isConnected)b.textContent='Alle kopieren'},3500)}
 // Der Knopf „Anhalten“ ist nur da, solange der Film wirklich läuft
 function takt(da){if(o)max=Math.max(max,o.i());if(B&&B.hidden===!!da&&K.hidden)B.hidden=!da}
 function schluss(f){if(!K||!neu){f();return}neu=false;danach=f;liste=true;o.halt(true);zeig()}
 function weg(){E=B=K=o=danach=null}
 return{an,takt,schluss,weg,get offen(){return!!K&&!K.hidden}}})();
