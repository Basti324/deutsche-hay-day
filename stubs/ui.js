/* PLATZHALTER – echte Version: src/ui.js (Oberfläche). Nur eine schlichte Karte. */
const UI=(()=>{const $=id=>document.getElementById(id);
 function boot(){}
 function init(){const l=$('loading');l&&l.remove();
  CORE.on('pick',({id})=>{const c=GAME.card(id);WORLD.highlight(id);const el=$('stubcard');el.hidden=false;
   el.innerHTML=`<b>${c.title}</b><br>${c.status}<br>`+c.actions.map(a=>`<button data-k="${a.key}">${a.label}</button>`).join('');
   el.onclick=e=>{const b=e.target.closest('button');if(!b)return;GAME.enqueue(id,b.dataset.k);el.hidden=true;WORLD.highlight(null)}});
  CORE.on('ground',()=>{$('stubcard').hidden=true;WORLD.highlight(null)});
  CORE.on('float',f=>console.log('float',f.text,f.icon));CORE.on('travel',t=>console.log('reise nach',t.to))}
 return{boot,init,update(){},fatal:t=>{const l=$('loading');if(l)l.textContent=t}}})();
