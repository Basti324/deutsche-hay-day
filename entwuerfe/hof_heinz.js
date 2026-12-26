// Heinz' Hof klein im Hintergrund vom eigenen Hof
module.exports=async T=>{const{ev,lauf,log}=T,L=require('./lib.js')(T),fs=require('fs');
 await ev(()=>{const b=document.querySelector('[data-a="ihok"]');b&&b.click();__G.UI.close();__G.GAME.adminDo.wetter('sonne')});await L.zeit('sommer',10);await L.zeigUI(false);
 await ev(fs.readFileSync(__dirname+'/kueche_butter_modelle.js','utf8')+';0');log(await ev(()=>ENTW('heinz',34,-34,-.25)).catch(e=>e.message.slice(0,200)));
  await lauf(500,50);
 const film=async(n,p,q,f)=>{await ev(([p,q,f])=>{__G.WORLD.film(()=>{__G.WORLD.filmCam(p,q,f);return false});for(let i=0;i<2;i++)_r()},[p,q,f]);await T.p.screenshot({path:T.H+'/'+n+'.png'})};
 await film('hz1',[6,7,24],[12,1.5,-6],40);await film('hz2',[0,9,30],[8,0,-10],44);await film('hz3',[30,10,-6],[33,3,-34],40);log(JSON.stringify(await ev(()=>{const A=__G.WORLD.bausatz().A.hof;return[A.w,A.h,A.x0,A.x1,A.z0,A.z1,Object.keys(A).slice(0,30)]})))}