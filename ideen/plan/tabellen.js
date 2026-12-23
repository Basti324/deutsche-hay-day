const P=require('./rechnen.js'),D=require('./daten.js'),p=require('./plan.json'),G=require('../geschichte.js');
const MN={holz:'Holz',stein:'Steine',naegel:'Nägel',bretter:'Bretter',ziegel:'Ziegel'},z=n=>Math.round(n).toLocaleString('de-DE'),dez=n=>String(Math.round(n*10)/10).replace('.',',');
const by={};for(const c of p.cost)(by[c.k]=by[c.k]||{k:c.k,n:c.n,neu:!!c.neu,dorf:!!c.dorf,rows:[]}).rows.push({st:c.st,lv:c.lv,taler:z(c.taler),t:c.taler,mat:Object.entries(c.mat).map(([k,v])=>v+' '+MN[k]).join(', '),min:P.fmtT(c.min),m:c.min,eff:c.eff});
for(const t of D.TIER)by[t[0]].rows.forEach((r,i)=>{const n=Math.round(t[5][i]*t[6]);r.eff=`${t[5][i]} ${t[0]==='pferd'?'Pferde':'Tiere'}`;r.er=`${n} ${t[2]}`;r.zeit=P.fmtT(t[4]);r.wert=z(n*t[7])});
for(const w of D.WERK)by[w[0]].rows.forEach((r,i)=>{r.eff=`${w[3][i]} ${w[3][i]>1?'Waren gleichzeitig':'Ware zur Zeit'}`;r.zeit=i?Math.round((1-w[4][i])*100)+' % schneller':'normal'});
const ADD=P.ADD,MUL=P.MUL;const stuf=(y,m)=>ADD.map((a,i)=>({y:y+a,t:P.fmtT(Math.round(m*MUL[i]*2)/2)}));
const felder=D.FELD.map(f=>({n:f[1],lv:f[2],saat:f[5],preis:dez(f[6]),xp:f[7],st:stuf(f[4],f[3]),g:dez((f[4]*f[6]-f[5])),g5:dez(((f[4]+3)*f[6]-f[5]))}));
const baeume=D.BAUM.filter(b=>!/holz|pilze|stein|tanne/.test(b[0])).map(b=>({n:b[1],lv:b[2],preis:dez(b[5]),st:stuf(b[4],b[3])}));
const wald=D.BAUM.filter(b=>/holz|pilze|stein|tanne/.test(b[0])).map(b=>({n:b[1],lv:b[2],preis:dez(b[5]),y:b[4],t:P.fmtT(b[3]),m:b[7].map(([l,n])=>`${n} ab Level ${l}`).join(', ')}));
const WN=Object.fromEntries(D.WERK.map(w=>[w[0],w[1]]));
const rez=D.REZ.map(r=>({k:r[0],n:r[1],w:WN[r[2]],wk:r[2],lv:r[3],z:Object.entries(r[4]).map(([k,v])=>[k,v,P.ITEM[k].n]),out:r[5],t:P.fmtT(r[6]),preis:z(P.ITEM[r[0]].p),neu:!!r[7]}));
// Level für Level
const sz=Object.fromEntries(G.szenen.map(s=>[s.level,s.titel]));const L=[];
for(let l=1;l<=50;l++){const a=[],wa=[],au=[];for(const f of D.FELD)if(f[2]===l)wa.push(f[1]);for(const b of D.BAUM)if(b[2]===l)wa.push(b[1]);for(const r of D.REZ)if(r[3]===l)wa.push(r[1]);
 for(const t of D.TIER)if(t[3]===l)a.push(t[1]);for(const w of D.WERK)if(w[2]===l)a.push(w[1]);for(const f of D.FEST)f[2].forEach((x,i)=>{if(x===l)(i?au:a).push(i?`${f[1]} ${i+1}`:f[1])});
 for(const t of D.TIER)t[9].forEach((x,i)=>{if(x===l)au.push(`${t[1]} ${i+2}`)});for(const w of D.WERK)w[5].forEach((x,i)=>{if(x===l)au.push(`${w[1]} ${i+2}`)});
 const d=D.DORF.filter(x=>x[0]===l).map(x=>x[1]);const f=D.KAUF[0][2].indexOf(l);if(f>=0)au.push(D.KAUF[0][3][f]);const ex=[];if(l===11)ex.push('Zweiter Bautrupp');if(l===28)ex.push('Dritter Bautrupp');for(const q of G.feste)if(q.ab===l)ex.push('Fest: '+q.titel);
 L.push({l,xp:z(p.next[l]||0),neu:a,dorf:d,waren:wa,aus:au,sz:sz[l]||'',ex})}
const leer=L.filter(x=>!x.neu.length&&!x.dorf.length&&!x.waren.length&&!x.sz&&!x.ex.length);
const o={by,felder,baeume,wald,rez,L,g:G};require('fs').writeFileSync(__dirname+'/tab.json',JSON.stringify(o));
if(process.argv[2]){console.log('Level ohne Neues:',leer.map(x=>x.l));for(const x of L)console.log(x.l,x.xp,'|',x.neu.join(', '),'|D',x.dorf.join(),'|W',x.waren.join(', '),'|A',x.aus.join(', '),'|S',x.sz,'|',x.ex.join())
 for(const k of['lager','haus','kuehe','muehle','burg','schafe'])console.log(k,by[k].rows.map(r=>`${r.st}: L${r.lv} ${r.taler}T ${r.min} [${r.mat}] ${r.er||''}`).join(' / '));console.log(felder[0],felder[14],rez.length)}
