// Hilfen
module.exports=async(c)=>{const{p,ev,lauf,foto,log}=c;
 await ev(()=>{const Y=document.createElement('style');Y.id='xh';Y.textContent='body.nah>*:not(#cv){visibility:hidden!important}';document.head.append(Y);const W=__G.WORLD,c=W.camera,r=W.renderer,o=r.render.bind(r);r.render=(s,k)=>{if(window.KA&&k===c){const q=KA;c.clearViewOffset();c.position.set(q[0],q[1],q[2]);c.lookAt(q[3],q[4],q[5]);c.fov=q[6]||35;c.near=.1;c.updateProjectionMatrix();c.updateMatrixWorld()}return o(s,k)}});
 c.kam=async(...q)=>ev(q=>{window.KA=q.length?q:null;document.body.classList.toggle('nah',!!q.length)},q);
 c.zu=async()=>ev(()=>{try{__G.UI.closeCard()}catch(e){}try{__G.UI.close()}catch(e){}});
 c.kauf=async(k,x,z,r=0)=>{const q=await ev(([k,x,z,r])=>{const G=__G.GAME;G.S.coins=9e5;G.S.gems=999;const c=G.canPlace(k,x,z,r);let a=G.buy(k,x,z,r);if(!a.ok){const s=G.findSpot(k,x,z,r);if(s)a=G.buy(k,s.x,s.z,s.rot||0);a.spot=s}const o=G.objects().filter(o=>o.key===k||o.type===k).pop();return{c,a,id:o&&o.id,x:o&&o.x,z:o&&o.z,w:o&&o.w,d:o&&o.d,st:o&&o.state}},[k,x,z,r]);log(k,JSON.stringify(q));return q};
 c.fertigbau=async()=>ev(()=>{const G=__G.GAME;for(const id in G.S.obj){const s=G.S.obj[id];if(s.be&&s.st==='bau')s.be=1;if(s.up)s.ue=1}G.adminDo&&0;});
 c.vorrat=async()=>ev(()=>{const G=__G.GAME;for(const k in __G.DATA.items)G.S.inv[k]=20;G.S.energy=100});
 c.stufe=async(id,d)=>ev(([id,d])=>JSON.stringify(__G.GAME.adminDo.stufe(id,d)),[id,d]);
 c.orte=()=>ev(()=>__G.GAME.objects().filter(o=>o.area==='hof').map(o=>[o.id,o.type,o.x,o.z,o.rot,o.state,(__G.GAME.S.obj[o.id]||{}).stars].join(' ')).join('\n'));
}
const alt=module.exports;module.exports=async(c)=>{await alt(c);const{ev,lauf,log}=c;
 c.setup=async(L=[['hofkueche',2,10],['molkerei',11,9]])=>{await ev(()=>{const A=__G.GAME.adminDo;A.hour(9);try{A.wetter('sonne')}catch(e){}});const ids={};for(const[k,x,z,r]of L){const q=await c.kauf(k,x,z,r||0);ids[k]=q.id;await ev(id=>{const s=__G.GAME.S.obj[id];if(s&&s.be)s.be=1},q.id);await lauf(1200,100)}
  await c.vorrat();for(let i=0;i<4;i++){await ev(()=>{document.querySelectorAll('.xbtn,#dlg .x,[data-a=close]').forEach(b=>b.getClientRects().length&&b.click())});await c.zu();await lauf(500,100)}return ids};
 c.q=()=>ev(()=>{const q=__G.GAME.queue[0];return q?[q.state,q.kind]:null});
 // ganzer Ablauf eines Gerichts
 c.gericht=async(id,rez,V,{an=330,na=24,ab=150,nb=16}={})=>{await c.vorrat();const N=V;await ev(()=>__G.GAME.adminDo.hour(9));
  const o=await ev(id=>{const o=__G.GAME.objects().find(o=>o.id===id);__G.WORLD.focus(o.x,o.z);return{x:o.x,z:o.z,t:o.type}},id);await lauf(600,100);await c.zu();const B=[];const F=async n=>{B.push(c.AUS+'/'+await c.foto(n))};
  log(rez,JSON.stringify(await ev(([id,r])=>__G.GAME.enqueue(id,'hkochen:'+r),[id,rez])));let k=0;for(;k<60;k++){await lauf(200,40);const s=await c.q();if(s&&s[0]==='work')break}log('arbeitet',k,JSON.stringify(await c.q()));
  for(let i=0;i<na;i++){await F(`${N}_a${String(i).padStart(2,'0')}`);await lauf(an,40);if(!await c.q())break}
  await F(N+'_b1');await lauf(500,50);await F(N+'_b2');
  await ev(id=>{__G.GAME.S.obj[id].end=1;__G.GAME.adminDo;},id);{let r=0;for(let i=0;i<60;i++){await lauf(120,40);const v=await ev(id=>__G.GAME.view(id).ready,id);if(v&&!r)r=1;else if(r)r++;if(i<4||r)await F(N+'_c'+String(i).padStart(2,'0')+(v?'_fertig':''));if(r>5)break}}
  log('hol',JSON.stringify(await ev(id=>{const v=__G.GAME.view(id);return[v.ready,v.busy,__G.GAME.enqueue(id,'hteller')]},id)));
  for(k=0;k<60;k++){await lauf(100,50);const s=await c.q();if(s&&s[0]==='work')break}
  for(let i=0;i<nb;i++){await F(`${N}_d${String(i).padStart(2,'0')}`);await lauf(ab,30)}
  for(let i=0;i<4;i++){await lauf(300,50);await F(N+'_e'+i)};c.bogenX(N,B)};
 c.AUS=process.env.AUS;c.bogenX=(name,B,sp=6,w=420)=>{const r=require('child_process').spawnSync('python3',['-I','-c',`import sys,os
from PIL import Image,ImageDraw
o,c,w=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]);f=sys.argv[4:]
n=c*5
for s in range(0,len(f),n):
 g=f[s:s+n];a=[Image.open(x) for x in g];h=int(a[0].height*w/a[0].width);O=Image.new('RGB',(c*w,-(-len(a)//c)*h))
 for i,x in enumerate(a):
  O.paste(x.resize((w,h)),(i%c*w,i//c*h));ImageDraw.Draw(O).text((i%c*w+6,i//c*h+4),os.path.basename(g[i])[:-4],fill=(255,0,0))
 O.save(o+f'_{s//n+1}.png')`,c.AUS+'/BX_'+name,String(sp),String(w),...B],{encoding:'utf8'});log('BX',name,r.stderr.slice(-200))};
}
