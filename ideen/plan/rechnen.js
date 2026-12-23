const D=require('./daten.js');const R=n=>{if(n<20)return Math.round(n);const p=10**(Math.floor(Math.log10(n))-1);return Math.round(n/p*2)/2*p};
const ITEM={};const put=(k,n,p,x,lv)=>ITEM[k]={n,p,x,lv};
for(const f of D.FELD)put(f[0],f[1],f[6],Math.max(1,Math.round(f[7]/3)),f[2]);for(const b of D.BAUM)put(b[0],b[1],b[5],Math.max(1,Math.round(b[6]/2)),b[2]);
const WK={huehner:'ei',kuehe:'milch',schweine:'speck',enten:'entenei',ziegen:'ziegenmilch',schafe:'wolle',trueffel:'trueffel',pferd:'kutsche',alpaka:'alpakawolle'};
for(const t of D.TIER)put(WK[t[0]],t[2],t[7],Math.max(1,Math.round(t[8]/2)),t[3]);put('fisch','Forellen',12.5,3,3);
// Preisregel: Zutaten ×1,25 + 1,3 Taler je Minute^0,85 + 4, je Stück; bestehende Rezepte behalten ihren Preis
const ALT={brot:[17,4],apfelkuchen:[36,8],butterkuchen:[40,9],bratkartoffeln:[31,7]};
for(const k in ALT){const r=D.REZ.find(r=>r[0]===k);put(k,r[1],...ALT[k],r[3])}
const offen=D.REZ.filter(r=>!ALT[r[0]]);let sich=0;while(offen.length){const r=offen.shift();if(Object.keys(r[4]).some(i=>!ITEM[i])){offen.push(r);if(sich++>3000)throw Error('Zutat fehlt: '+r[0]+' '+Object.keys(r[4]));continue}const[k,n,w,lv,inn,out,min]=r;if(ALT[k]){put(k,n,...ALT[k],lv);continue}let s=0,x=0;for(const i in inn){if(!ITEM[i])throw Error('Zutat fehlt '+i+' in '+k);s+=ITEM[i].p*inn[i];x+=ITEM[i].x*inn[i]}const p=(s*1.25+1.9*Math.pow(min,.85)+4)/out;put(k,n,p>50?R(p):Math.round(p),Math.max(1,Math.round((x*.6+Math.pow(min,.75)*.9+1)/out)),lv)}
const need=l=>l<=9?[0,12,35,75,130,210,320,460,650,870][l]:null;
// Bauzeit in Minuten nach Level und Größe
const rund=m=>m<1?Math.max(.5,Math.round(m*2)/2):m<10?Math.round(m):m<60?Math.round(m/5)*5:m<180?Math.round(m/15)*15:Math.round(m/30)*30;
const bau=(l,g)=>l<=1?.5:Math.min(720,rund(.25*Math.pow(l,1.95)*g));
// Baustoffe nach Level und Größe
const stoff=(l,g)=>{const m={};m.holz=Math.round((3+l*1.15)*g);if(l>=6)m.stein=Math.round((l*.42)*g);if(l>=19)m.naegel=Math.round((l*.45)*g);if(l>=29)m.bretter=Math.round((l-22)*.8*g);if(l>=31)m.ziegel=Math.round((l-24)*.8*g);if(l>=29)m.holz=Math.round(m.holz*.5);for(const k in m)if(m[k]<1)delete m[k];return m};
// Ausbauliste: alle Objekte mit Stufen; g = Größe, w = Anteil am Einkommen eines Levels
const U=[];const add=(k,n,st,lv,g,w,eff,neu)=>U.push({k,n,st,lv,g,w,eff,neu,min:bau(lv,g),mat:stoff(lv,g)});
for(const f of D.FEST)f[2].forEach((l,i)=>add(f[0],f[1],i+1,l,f[3]*(1+i*.04),(f[0]==='burg'?.26:f[0]==='bahnhof'?.22:.17)*f[3],f[4][i],/traktor|keller|heuhotel|boot|bahnhof|heimat|burg/.test(f[0])));
const fmtT=m=>m<1?Math.round(m*60)+' s':m<60?(m%1?String(m).replace('.',','):m)+' min':Math.floor(m/60)+' h'+(m%60?' '+Math.round(m%60)+' min':'');
for(const t of D.TIER)[t[3],...t[9]].forEach((l,i)=>add(t[0],t[1],i+1,l,.8+i*.08,i?.13:.16,`${t[5][i]} ${t[0]==='pferd'?'Pferde':'Tiere'}, ${Math.round(t[5][i]*t[6])} ${t[2]} alle ${fmtT(t[4])}`,t[10]));
for(const w of D.WERK)[w[2],...w[5]].forEach((l,i)=>add(w[0],w[1],i+1,l,.95+i*.1,i?.17:.22,`${w[3][i]} ${w[3][i]>1?'Plätze':'Platz'}${i?`, ${Math.round((1-w[4][i])*100)} % schneller`:''}`,w[6]));
for(const f of D.KAUF)f[2].forEach((l,i)=>U.push({k:f[0],n:f[1],st:i+1,lv:l,g:.5,w:.13,eff:f[3][i],min:bau(l,.12),mat:{}}));
D.DORF.forEach((d,i)=>U.push({k:'dorf'+i,n:d[1],st:1,lv:d[0],g:d[3],w:.24*d[3],eff:d[2],dorf:1,min:bau(d[0],1.2),mat:stoff(d[0],.9)}));
const FN=[[1,3],[3,4],[5,5],[8,6],[12,8],[18,10],[26,12],[36,14],[45,16]];const nFeld=l=>FN.reduce((a,[x,n])=>l>=x?n:a,0);
const ADD=[0,1,1,2,3],MUL=[1,1,.85,.85,.7],FUP=[2,4,8,14],BUP=[3,5,9,15];
// ---- Spieler: n Sitzungen am Tag zu je m Minuten; Ergebnis je Level: Taler, Erfahrung ----
function spiel(o){const{ses=3,len=20,next,cost,ziel,maxTag=2500}=o;let t=0,lv=1,xp=0,T=120,E=70,play=0,lvPlay=0,lvT=0,lvX=0;const st={},rows=[],rdy={},inv={},bauQ=[],w8={};const pr=q=>q.k==='stein'&&!has('stein',40)?2:q.k==='holz'&&!has('holz',60)?1:0;let gegessen=0,voll=0,arm=0,aktiv=0,eLeer=0;const has=(k,n)=>(inv[k]||0)>=n;
 const stufe=k=>st[k]||0;const src=()=>{const L=[];const fs=1+FUP.filter(x=>lv>=x+1).length;for(let i=0;i<nFeld(lv);i++)L.push({id:'f'+i,art:'feld',s:fs});const bs=1+BUP.filter(x=>lv>=x+1).length;for(const b of D.BAUM){const n=b[7].reduce((a,[x,q])=>lv>=x?q:a,0);for(let i=0;i<n;i++)L.push({id:b[0]+i,k:b[0],min:b[3]*MUL[bs-1],y:b[4]+ADD[bs-1],x:b[6],e:2})}
  for(const q of D.TIER){const s=stufe(q[0]);if(s)L.push({id:q[0],bk:q[0],k:WK[q[0]],min:q[4],y:Math.round(q[5][s-1]*q[6]),x:q[8],e:2})}if(stufe('angel'))L.push({id:'angel',bk:'angel',k:'fisch',min:3,y:1+[0,.1,.2,.3,.45][stufe('angel')-1],x:4,e:2});return L};
 const val=k=>ITEM[k].p;const earn=(k,n,f)=>{T+=ITEM[k].p*n*f;lvT+=ITEM[k].p*n*f};const gx=x=>{xp+=x;lvX+=x};
 const inBau=k=>bauQ.some(b=>b.k===k&&b.end>t);
 const kaufen=()=>{for(const b of bauQ)if(b.end<=t&&!b.ok){b.ok=1;st[b.k]=b.st}const busy=bauQ.filter(b=>!b.ok).length,max=lv>=28?3:lv>=11?2:1;if(busy>=max)return;if(!cost){for(const u of U)if(u.lv<=lv)st[u.k]=Math.max(stufe(u.k),u.st);return}
   const L=cost.filter(u=>u.lv<=lv&&u.st===stufe(u.k)+1&&!inBau(u.k)).sort((a,b)=>a.lv-b.lv||a.taler-b.taler);let b2=busy;for(const u of L){if(b2>=max)break;if(T<u.taler){w8[u.k+u.st]=(w8[u.k+u.st]||0)+1;continue}const f=Object.entries(u.mat||{}).filter(([k,n])=>!has(k,n));if(f.length){for(const[k]of f)w8['Stoff '+k]=(w8['Stoff '+k]||0)+1;if(rows.length>1||1)continue}for(const k in u.mat)inv[k]-=u.mat[k];T-=u.taler;bauQ.push({k:u.k,st:u.st,end:t+u.min});b2++;u.gebaut={lv,play}}};
 let tag=0;const seen={};
 while(lv<ziel&&tag<maxTag){for(let s=0;s<ses&&lv<ziel;s++){const start=tag*1440+[480,780,1170,600,1000,1300][s];t=Math.max(t,start);{const M=[70,80,90,105,120][Math.max(0,stufe('haus')-1)];E=Math.max(E,M)}let best=0;
   for(let m=0;m<len;m++,t++,play++){lvPlay++;E=Math.min(E+1/1.5,200);kaufen();let act=7;const S=src();const M=lv;
    // Werkstätten füllen: wertvollste mögliche Ware mit größtem Gewinn je Minute; verkettete Zutaten bleiben liegen
    for(const w of D.WERK){const s=stufe(w[0]);if(!s||inBau(w[0]))continue;for(let p=0;p<w[3][s-1];p++){const id=w[0]+p,q=rdy[id];if(q&&q.end<=t&&act>=1){inv[q.k]=(inv[q.k]||0)+q.n;gx(q.x);act--;E-=1;rdy[id]=null}if(!rdy[id]&&act>=1){let b=null,bv=0;for(const r of D.REZ){if(r[2]!==w[0]||r[3]>lv)continue;let ok=1,c=0;for(const i in r[4]){if(!has(i,r[4][i]+(/stein|naegel|bretter|ziegel/.test(i)&&!/naegel|bretter|ziegel/.test(r[0])?14+lv*.6:0)))ok=0;c+=ITEM[i].p*r[4][i]}if(!ok)continue;const mn=Math.max(r[6]*w[4][s-1],m>len-3?200:1);let v=(ITEM[r[0]].p*r[5]-c)/mn;const vor=(inv[r[0]]||0);if(/naegel|bretter|ziegel|mehl|garn/.test(r[0]))v*=vor<18+lv*(lv>28?.9:.6)?9:.1;else v/=1+vor/6;v/=1+(seen[r[0]]||0)*.02;if(v>bv){bv=v;b=r}}if(b){for(const i in b[4])inv[i]-=b[4][i];rdy[id]={k:b[0],n:b[5],end:t+b[6]*w[4][s-1],x:Math.round(ITEM[b[0]].x*b[5]*.8)};seen[b[0]]=(seen[b[0]]||0)+1;act--}}}}
    // Essen gibt Energie: Fertiges Essen füllt auf, wenn die Energie leer ist
    if(E<5&&lv>=9){const e=['brot','apfelmus','popcorn','tomatensosse','kuerbissuppe','bratkartoffeln','erdbeerkuchen','apfelkuchen'].find(k=>has(k,1));if(e){inv[e]--;E+=Math.round(6+ITEM[e].p/4);gegessen++}}
    S.sort((a,b)=>pr(b)-pr(a));
    // Ernten
    for(const q of S){if(act<1||E<2)break;if(q.bk&&inBau(q.bk))continue;const r=rdy[q.id];if(q.art==='feld'){const tr=stufe('traktor'),ka=tr?[1/3,1/6,.1][tr-1]:1;if(r&&r.end>t)continue;if(r){inv[r.k]=(inv[r.k]||0)+r.n;gx(r.x);act-=ka;E-=1.3*ka}const F=D.FELD.filter(f=>f[2]<=lv);let b=F[0],bv=-1;const rest=len-m;for(const f of F){const mn=f[3]*MUL[q.s-1],eff=mn<=rest?mn+1.5:mn>rest&&rest>4?mn+60:300,y=f[4]+ADD[q.s-1];const v=(f[6]*y-f[5])/Math.max(eff,2)/(1+(inv[f[0]]||0)/14);if(v>bv){bv=v;b=f}}rdy[q.id]={k:b[0],n:b[4]+ADD[q.s-1],x:b[7],end:t+b[3]*MUL[q.s-1]};T-=b[5];act-=ka}else{if(r&&r.end>t)continue;if(r||q.k==='holz'||1){if((inv[q.k]||0)>40+lv*2)continue;inv[q.k]=(inv[q.k]||0)+q.y;gx(q.x);act--;E-=q.e;rdy[q.id]={end:t+q.min}}}}
    if(E<2)eLeer++;
    // Verkaufen: Aufträge (1,6-fach mit Erfahrung), Rest am Stand
    const nA=[2,3,4,5,6][Math.max(0,stufe('brett')-1)];if(play%2===0){const ks=Object.keys(inv).filter(k=>inv[k]>=1&&ITEM[k]&&!(/stein|naegel|bretter|ziegel/.test(k)&&inv[k]<60)&&!(k==='holz'&&inv[k]<30+lv));ks.sort((a,b)=>val(b)*Math.min(3,inv[b])-val(a)*Math.min(3,inv[a]));let au=Math.max(1,nA/2.2);for(const k of ks){if(au<=0||act<1)break;const n=Math.min(Math.floor(inv[k]),ITEM[k].p>60?1:ITEM[k].p>20?2:4);const f=1;if(n<1)continue;inv[k]-=n;earn(k,n,1.6);gx(Math.round(ITEM[k].x*n*1.2));au-=.55;act-=.5}}
    const sp=[0,5,6,7,8,9][stufe('stand')];if(sp&&play%6===0){const ks=Object.keys(inv).filter(k=>inv[k]>=6&&!/stein|naegel|bretter|ziegel/.test(k)&&!(k==='holz'&&inv[k]<60)).sort((a,b)=>val(b)*inv[b]-val(a)*inv[a]).slice(0,Math.ceil(sp/2));for(const k of ks){const n=Math.min(10,Math.floor(inv[k]-3));inv[k]-=n;earn(k,n,1);act-=.5}}
    if(lvl())break}
   if(lv>=ziel)break}
  // Tagesaufgaben
  gx(4*(4+lv));const b=4*(12+lv*3)+40+lv*5;T+=b;lvT+=b;E+=20;lvl();tag++}
 function lvl(){if(lv>=ziel)return true;const nx=next?next[lv]:null;const fertig=nx!=null?xp>=nx:lvPlay/60>=o.soll(lv);if(!fertig)return false;rows.push({lv,min:lvPlay,T:Math.round(lvT),X:Math.round(lvX),tag,play,konto:Math.round(T),offen:cost?cost.filter(u=>u.lv<=lv&&u.st>stufe(u.k)).length:0});xp=nx!=null?xp-nx:0;lv++;const b=15+lv*5;T+=b;E+=15;lvPlay=0;lvT=b;lvX=0;return lv>=ziel}
 return{rows,play,tag,w8,eLeer,gegessen,inv,T}}
module.exports={D,ITEM,U,spiel,R,rund,bau,stoff,nFeld,ADD,MUL,FUP,BUP,FN,WK,fmtT};
