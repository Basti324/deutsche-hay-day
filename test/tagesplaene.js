// Nachtprüfung der Tagespläne (A66): alle Personen, Wochentage, Jahreszeiten, Regen und Ortszustände
const fs=require('fs'),vm=require('vm'),T=vm.runInNewContext(fs.readFileSync(__dirname+'/../src/tage.js','utf8')+';TAGE',{});let n=0,F=new Map();const f=(k,x)=>{if(!F.has(k))F.set(k,[0,x]);F.get(k)[0]++};
for(const id of T.wer)for(let t=0;t<7;t++)for(const jahr of['fruehling','sommer','herbst','winter'])for(const regen of[0,1])for(const back of[0,1])for(const linde of[0,1])for(const amt of[0,1])for(const stand of[0,1])for(const zettel of[0,1]){n++;const L=T.plan(id,{t,jahr,regen:!!regen,back:!!back,linde:!!linde,amt:!!amt,stand:!!stand,zettel:!!zettel});const K=id+' '+T.NAMEN[t]+' '+jahr+(regen?' Regen':'');
 for(let i=1;i<L.length;i++){if(L[i][0]<=L[i-1][0])f(id+': Zeiten durcheinander',K+' '+L[i-1]+' / '+L[i])}
 for(const e of L){const[h,ort,art,text,drin]=e;if(!text&&art!=='weg')f(id+': kein Text',K+' '+e);const spaet=jahr==='winter'?17:21;if(/undefined|null/.test(text||''))f('undefined',K+text);
  if(regen&&!drin&&art!=='weg'&&/sitzt|Bank|liest|Zeitung|Wäsche|gieß/i.test(text))f(id+' im Regen: '+text,K);
  if(jahr==='winter'&&/gieß|mäht|erntet|badet|Eis\b|Freibad|Unkraut/i.test(text))f(id+' im Winter: '+text,K);
  if(jahr!=='winter'&&/Schnee|schippt/i.test(text))f(id+' Schnee ohne Winter: '+text,K);
  if(jahr==='sommer'&&/Unterricht|Schulkinder/i.test(text))f(id+' Ferien: '+text,K);if((t>4)&&/Unterricht/i.test(text))f(id+' Wochenende: '+text,K);
  if(!back&&/Bäckerei/i.test(text)&&!/zu|baut|alt/i.test(text))f(id+' Bäckerei zu: '+text,K);if(!linde&&/Linde|Gasthaus/i.test(text)&&!/zu|fegt|alt|repar/i.test(text))f(id+' Linde zu: '+text,K);if(!stand&&/Hofstand|Stand\b/i.test(text))f(id+' ohne Stand: '+text,K)}
 const z=L[L.length-1];if(z&&z[2]!=='weg'&&!z[4])f(id+': nachts draußen',K+' '+z);if(z&&z[0]>23)f(id+': spät',K+z)}
console.log(n,'Tage geprüft');for(const[k,v]of F)console.log(v[0]+'x',k,'|',v[1])
