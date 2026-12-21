/* PLATZHALTER – echte Version: src/game.js (Spielsysteme). Zeigt die Schnittstelle in Minimalform. */
const GAME=(()=>{const S={inv:{},coins:100,energy:70,lv:1,xp:0};const queue=[];let busy=false;
 async function init(){CORE.setEpoch(Date.now())}
 function view(id){const o=LAYOUT.byId[id];if(!o)return null;const t=CORE.time();
  switch(o.type){case'feld':{const st=Math.floor((t.abs/15)%4);return{type:'feld',crop:o.crop,stage:st,ripe:st===3,locked:o.lv>S.lv,lv:1}}
   case'huehner':return{type:'huehner',count:4,asleep:t.isNight,ready:2};case'kuehe':return{type:'kuehe',count:3,asleep:t.isNight,ready:1};
   case'apfel':case'hasel':return{type:o.type,ripe:true,fruit:1};case'stand':return{type:'stand',slots:[]};default:return{type:o.type,ready:true}}}
 function marker(id){const o=LAYOUT.byId[id];if(!o||o.type==='weg')return null;if(o.lv>S.lv)return{icon:'lock',text:'Lv '+o.lv,ready:false};return{icon:'hand',text:null,ready:true}}
 function card(id){const o=LAYOUT.byId[id]||{type:'npc',name:id};return{id,title:o.name||o.type,icon:o.type,stars:1,maxStars:5,status:'Bereit',need:{energy:1,items:{}},get:{weizen:3},actions:[{key:o.type==='weg'?'reisen':'go',label:'Zur Warteschlange',enabled:true}],upgrade:null}}
 function enqueue(id,key){const o=LAYOUT.byId[id];if(!o)return{ok:false,msg:'?'};queue.push({uid:Math.random(),id,action:key,icon:o.type,label:o.name||o.type,state:'wait'});CORE.emit('queue');run();return{ok:true}}
 async function run(){if(busy)return;busy=true;while(queue.length){const j=queue[0],o=LAYOUT.byId[j.id];j.state='walk';CORE.emit('queue');
   if(o.type==='weg')await CHARS.avatarTravel(o.to);else{await CHARS.avatarGo(o.area,o.stand[0],o.stand[1]);j.state='work';CORE.emit('job:start',{job:j});await CHARS.avatarDo('ernten',1.5);
    S.inv.weizen=(S.inv.weizen||0)+3;CORE.emit('float',{x:o.x,y:2,z:o.z,text:'+3',icon:'weizen'});CORE.emit('inv');CORE.emit('job:done',{job:j})}
   queue.shift();CORE.emit('queue')}busy=false}
 return{S,queue,init,update(){},view,marker,card,enqueue,cancel(){},upgrade(){},inv:()=>S.inv,cap:()=>({used:0,max:100}),orders:()=>[],deliver(){},discard(){},
  stall:()=>({slots:[]}),stallPut(){},stallCollect(){},priceRange:()=>[1,2],
  npcs:()=>DATA.npcs.map(n=>({...n,hearts:2,mood:'Zufrieden',doing:'Unterwegs',next:'',likes:[]})),
  npcPlan(id,t){const sp=[LAYOUT.spots.brett,LAYOUT.spots.bank,LAYOUT.spots.kunde,LAYOUT.spots.feld];const i=DATA.npcs.findIndex(n=>n.id===id);const s=sp[(i+Math.floor(t.abs/30))%sp.length];
   return{area:'hof',x:s.x,z:s.z,act:'stehen',label:'Steht herum'}},
  talk:id=>({name:id,portrait:id,lines:['Moin!']}),gift(){},fishResult(){},daily:()=>[],claimDaily(){}}})();
