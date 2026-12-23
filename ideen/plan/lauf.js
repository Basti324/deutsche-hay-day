const P=require('./rechnen.js'),fs=require('fs');const soll=l=>.08+.055*(l-1)+.0009*(l-1)**2;
// 1. Durchgang: alles sofort gebaut, Dauer vorgegeben → Einkommen je Level
const a=P.spiel({ziel:51,soll});const glatt=(f)=>{const y=a.rows.map(f);return l=>{let s=0,n=0;for(let i=Math.max(0,l-3);i<=Math.min(y.length-1,l+1);i++){const w=3-Math.abs(i-(l-1));s+=Math.log(y[i])*w;n+=w}return Math.exp(s/n)}};
const B=glatt(r=>Math.max(r.T,30)),X=glatt(r=>Math.max(r.X,8));const next=[0];for(let l=1;l<=50;l++)next[l]=l<=9?[0,12,35,75,130,210,320,460,650,870][l]:P.R(X(l)*(+process.env.XF||.9));for(let l=2;l<=50;l++)next[l]=Math.max(next[l],P.R(next[l-1]*1.04));
const ALT={haus:[30,150,400],lager:[20,60,180,420],brett:[10,40,120,400],stand:[120],angel:[50,90],bruecke:[80],ofen:[300],huehner:[45,60,160,380],kuehe:[120,240],schweine:[200]};
// Anteil: im Fenster von fünf Leveln sollen etwa 82 % des Einkommens verbaut werden
const wl=[...Array(53)].map((_,l)=>P.U.filter(u=>u.lv===l).reduce((a,u)=>a+u.w,0));const fak=l=>{let s=0,n=0;for(let i=Math.max(2,l-2);i<=Math.min(50,l+2);i++){s+=wl[i];n++}return Math.min(2.6,Math.max(.75,(+process.env.CF||.82)/(s/n)))};
const cost=P.U.map(u=>({...u,taler:(ALT[u.k]||[])[u.st-1]||P.R(B(u.lv)*u.w*fak(u.lv))}));
const by={};for(const u of cost)(by[u.k]=by[u.k]||[]).push(u);for(const k in by){by[k].sort((a,b)=>a.st-b.st);for(let i=1;i<by[k].length;i++){if(by[k][i].taler<by[k][i-1].taler*1.25)by[k][i].taler=P.R(by[k][i-1].taler*1.4);if(by[k][i].min<by[k][i-1].min)by[k][i].min=by[k][i-1].min}}
const out={next,cost,B:[...Array(50)].map((_,i)=>Math.round(B(i+1)))};fs.writeFileSync(__dirname+'/plan.json',JSON.stringify(out));
const run=(n,o)=>{const c=JSON.parse(JSON.stringify(cost)),r=P.spiel({ziel:51,next,cost:c,...o});console.log('\n'+n,'Tage',r.tag,'Stunden',(r.play/60).toFixed(0),'Energie leer min',r.eLeer,'gegessen',r.gegessen,'nicht gebaut',c.filter(u=>!u.gebaut).map(u=>u.k+u.st).join(' '));console.log(r.rows.filter(x=>x.lv<6||x.lv%4===0||x.lv===50).map(x=>`L${x.lv}: ${x.min}min Tag${x.tag} verdient ${x.T} Konto ${x.konto} offen ${x.offen}`).join('\n'));console.log('wartet auf',Object.entries(r.w8).sort((a,b)=>b[1]-a[1]).slice(0,8).map(x=>x.join(' ')).join(', '));return{r,c}};
if(require.main===module){run('normal 3×20',{});if(process.argv[2]){run('wenig 2×15',{ses:2,len:15});run('viel 4×40',{ses:4,len:40})}
 console.log('Summe Kosten je Level / Einkommen',[...Array(50)].map((_,i)=>{const s=cost.filter(u=>u.lv===i+1).reduce((a,u)=>a+u.taler,0);return(i+1)+':'+Math.round(100*s/B(i+1))+'%'}).join(' '))}
module.exports={run,next,cost,B};
