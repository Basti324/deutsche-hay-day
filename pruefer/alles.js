// zeichnet jedes Ding in jeder Stufe, jedem Zustand und jeder Jahreszeit einmal und meldet Abbrüche (Aufruf über alles.sh)
module.exports=async({ev,lauf,log})=>{await lauf(1500,100);const r=await ev(()=>{const G=__G.GAME,out={},v0=G.view;let n=0;const fix=G.objects().filter(o=>['hof','wald','dorf'].includes(o.area));
 const L=[];const seen={};for(const o of fix){const k=o.key||o.type;if(!seen[k]){seen[k]=1;L.push(o)}}
 for(const k of __fp())if(!seen[k]){L.push({id:'zz1',type:k.split(':')[0],key:k,x:0,z:0,rot:0,area:'hof'})}
 for(const s of['fruehling','sommer','herbst','winter']){__sea(s);for(const o of L)for(const st of['ok','ruine','bau'])for(let l=1;l<=(st==='ok'?(o.type==='lager'?10:o.type==='trueffel'?3:5):1);l++){
  G.view=id=>{let v=null;try{v=v0.call(G,id)}catch(e){}return{...(v||{}),stars:l}};
  try{const X=__bx({...o,state:st});n++;const g=X.B.geo&&X.B.geo();if(g){const p=g.attributes.position.array;for(let i=0;i<p.length;i+=7)if(p[i]!==p[i])throw new Error('NaN');}}
  catch(e){const k=(o.key||o.type)+' '+st+' '+e.message.slice(0,90);(out[k]=out[k]||[]).push(s[0]+l)}}}
 G.view=v0;return{n,arten:L.map(o=>o.key||o.type).join(' '),out}});log(JSON.stringify(r))};
