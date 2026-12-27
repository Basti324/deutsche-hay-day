/* SAMMELSTÜCKE auf einem freien Platz. START=admin node pruefer/schau.js skript test/sammel.js <name> <key,…|alle> <jahreszeit> [reihe|winkel,…]
   reihe = alle nebeneinander, sonst jedes einzeln von nah */
module.exports=async({ev,lauf,foto,log,N,arg})=>{await lauf(800,80);await ev(z=>__G.GAME.adminDo.season(z),arg[1]);await ev(()=>__G.GAME.adminDo.hour(11));await lauf(1500,100);
const keys=arg[0]==='alle'?await ev(()=>__G.SAMMEL.keys()):arg[0].split(','),reihe=arg[2]==='reihe',W=reihe?[0]:(arg[2]||'0.4').split(',').map(Number);
const o=await ev(()=>{let p=null;for(const w of[[17,9],[13,8],[11,8],[9,7],[7,6]]){__G.DATA.foot.d_s_feld=[w[0],w[1],2];const S=__G.GAME.findSpot('d_s_feld');if(S){p=[S.x,S.z,w[0]];break}}
 const s=document.createElement('style');s.textContent='body>*:not(canvas){visibility:hidden!important}';document.head.append(s);
 const R=__G.WORLD,c=R.camera,r=R.renderer,old=r.render.bind(r);r.render=(s,k)=>{if(k===c&&window.KB){for(const g of __G.CHARS.gruppen())g.visible=false;c.position.set(...KB[0]);c.fov=KB[2];c.near=.3;c.updateProjectionMatrix();c.lookAt(...KB[1]);c.updateMatrixWorld(true)}old(s,k)};
 window.STELL=L=>{if(window.SG)R.scene.remove(SG);const n=L.length,G=R.schaustuecke(L.map((k,i)=>['deko',p[0]+(n>1?((i%4)-1.5)*3.3:0),p[1]+(n>4?((i/4|0)-.5)*4:0),n>1?-.25:0,{key:k,w:__G.SAMMEL.ST[k][2],d:__G.SAMMEL.ST[k][3]}]),{});window.SG=G.isObject3D?G:Object.values(G).find(q=>q&&q.isObject3D);R.scene.add(SG)};return p});
if(!o)return log('kein Platz');log('Platz',o);await ev(o=>__G.WORLD.focus(o[0],o[1]),o);await lauf(1200,100);
if(reihe){await ev(([L,o])=>{STELL(L);window.KB=[[o[0],6.4,o[1]+13.5],[o[0],.7,o[1]],38]},[keys,o]);await lauf(60,60);return foto(N)}
for(const k of keys)for(const w of W){await ev(([k,o,w])=>{STELL([k]);const m=__G.SAMMEL.ST[k],h=m[4],g=Math.max(m[2]*.72,h*1.05),D=5.2+g*.9;window.KB=[[o[0]+Math.sin(w)*D,1.3+h*.6,o[1]+Math.cos(w)*D],[o[0],h*.46,o[1]],2*Math.atan(g*.66/D)*57.3]},[k,o,w]);await lauf(60,60);await foto(N+'_'+k.slice(4)+'_'+w)}};
