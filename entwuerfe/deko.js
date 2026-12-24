/* ENTWURF, nicht im Spiel: vier Deko-Sets, eins je Jahreszeit, je drei Stücke (25.12.2026). Vorderseite +z, Boden y=0.
   Aufruf: DEKO.fruehling(B,h,i) usw., i = 0 bis 2 */
const DEKO=(()=>{const PI=Math.PI,TAU=PI*2,HOLZ=[1.1,.94,.7],HELL=[1.2,1.05,.82],ORA=[1.25,.62,.22],ROSA=[1.15,.62,.8],LILA=[.72,.55,1.05],ZINK=[.86,.92,.96];
 const latten=(B,C,n,w,y0,y1,z,t)=>{for(let i=0;i<n;i++)B.box(w/n-.02,y1-y0,.05,C.wd,-w/2+(i+.5)*w/n,y0,z,0,t,.015)};
 const kuerbis=(B,C,x,y,z,r,t=ORA)=>{for(let i=0;i<8;i++){const a=i/8*TAU;B.orb(r*.62,C.wh,x+Math.cos(a)*r*.44,y+r*.72,z+Math.sin(a)*r*.44,1,1.12,1,t.map(v=>v*(i%2?1:.92)),12)}B.cylC(r*.1,r*.14,r*.42,C.gn,x,y+r*1.5,z,.2,0,.25,7,.8)};
 const fruehling=[
 (B,{C,THREE})=>{// Blütenbogen
  for(const s of[-1,1]){B.box(.12,2,.12,C.wh,s*.85,0,0,0,1,.02);B.cyl(.32,.26,.42,C.wd,s*.85,0,0,14,HOLZ);for(let i=0;i<7;i++)B.blob(.13,C.lf,s*.85+Math.sin(i*2.2)*.09,.5+i*.23,.06+Math.cos(i*3)*.06,1,1,1,1,.12,i,1)}
  for(let i=0;i<=16;i++){const a=PI*i/16,x=-Math.cos(a)*.85,y=2+Math.sin(a)*.72;B.boxC(.2,.1,.12,C.wh,x,y,0,0,0,PI/2-a,1,.02);B.blob(.14,C.lf,x,y+.04,.03,1.1,1,1,1,.12,i,1)}
  for(let i=0;i<34;i++){const u=i/33,links=u<.27,re=u>.73,a=PI*(u-.27)/.46,x=links?-.85:re?.85:-Math.cos(a)*.85,y=links?.5+u/.27*1.5:re?2-(u-.73)/.27*1.5:2+Math.sin(a)*.72;B.orb(.066,C.wh,x+Math.sin(i*5)*.1,y+Math.cos(i*7)*.07,.15,1,1,.7,i%3?ROSA:[1,1,1],8)}},
 (B,{C})=>{// Osterstrauch in der Milchkanne
  B.cyl(.27,.3,.62,C.wh,0,0,0,18,ZINK);B.cyl(.17,.27,.16,C.wh,0,.62,0,18,ZINK);B.cyl(.21,.19,.09,C.wh,0,.78,0,18,ZINK);B.cylC(.305,.305,.05,C.rd,0,.36,0,0,0,0,18);
  const E=[[C.rd,1],[C.st,1],[C.gl,1],[C.wh,LILA],[C.wh,ORA],[C.gn,1]];for(let i=0;i<9;i++){const a=i*2.4,q=.2+.22*(i%3),L=1.05+.25*(i%2),X=Math.sin(a),Z=Math.cos(a),P=d=>[X*Math.sin(q)*d,.78+Math.cos(q)*d,Z*Math.sin(q)*d],m=P(L/2);B.twig(.013,.028,L,C.wd2,m[0],m[1],m[2],Z*q,0,-X*q,5);for(let k=0;k<4;k++){const u=P(L*(.45+k*.17));B.blob(.05,C.lf,u[0]+.03*(k%2?1:-1),u[1],u[2],1,1.3,1,1.1,.1,i+k,0)}const u=P(L*(.62+.12*(i%3))),[p,s]=E[i%6];B.orb(.082,p,u[0],u[1]-.1,u[2]+.03,1,1.32,1,s,12)}},
 (B,{C,THREE})=>{// Schubkarre voller Tulpen
  B.boxC(.92,.07,.7,C.wd,0,.5,0,0,0,0,HOLZ,.02);for(const s of[-1,1])B.boxC(1.02,.36,.06,C.wd,0,.66,s*.37,s*.22,0,0,HOLZ,.02);for(const s of[-1,1])B.boxC(.06,.36,.76,C.wd,s*.5,.66,0,0,0,-s*.25,HOLZ,.02);
  for(const s of[-1,1]){B.boxC(1.75,.07,.07,C.wd2,.2,.46,s*.27,0,0,.1,1,.02);B.box(.07,.46,.07,C.wd2,.35,0,s*.27)}B.cylC(.24,.24,.09,C.wd2,-.74,.24,0,PI/2,0,0,18);B.cylC(.08,.08,.12,C.rd,-.74,.24,0,PI/2,0,0,12);
  B.box(.88,.16,.62,C.so,0,.62,0);for(let i=0;i<21;i++){const x=-.38+(i%7)*.127,z=-.22+(i/7|0)*.22,h=.3+.09*((i*5)%3);B.twig(.012,.014,h,C.gn,x,.78+h/2,z);const t=[[C.rd,1],[C.st,1],[C.wh,ROSA],[C.wh,1]][(i*3+(i/7|0))%4];B.orb(.056,t[0],x,.8+h,z,1,1.35,1,t[1],10);B.boxC(.02,.2,.05,C.gn,x+.03,.86,z,0,i,.25)}}];
 const sommer=[
 (B,{C,THREE})=>{// Liegestuhl mit Sonnenschirm
  for(const s of[-1,1]){B.boxC(.06,1.5,.06,C.wd,s*.36,.55,0,-.85,0,0,HOLZ,.015);B.boxC(.06,1.15,.06,C.wd,s*.31,.4,.02,.95,0,0,HOLZ,.015)}for(let i=0;i<9;i++){const u=i/8,z=.5-u*1.05,y=.3+Math.pow(u,1.5)*.78;for(let k=0;k<4;k++)B.boxC(.165,.03,.17,k%2?C.wh:C.rd,-.247+k*.165,y,z,.25+u*.55,0,0)}
  B.cyl(.03,.03,2.3,C.wh,.95,0,-.25,10);for(let i=0;i<10;i++){const a=i/10*TAU,g=new THREE.ConeGeometry(1.05,.5,3,1,true,a,TAU/10);B.g(g,i%2?C.wh:C.gl,.95,2.3,-.25,0,0,0,1,1,1,i%2?1:[.9,1,1.1])}B.orb(.06,C.rd,.95,2.58,-.25);B.cyl(.26,.32,.12,C.sn,.95,0,-.25,16)},
 (B,{C})=>{// Zinkwanne zum Abkühlen, mit Ente
  B.cyl(.78,.66,.46,C.wh,0,.06,0,28,ZINK);B.cylC(.82,.82,.05,C.wh,0,.51,0,0,0,0,28,1.05);B.cylC(.73,.73,.03,C.gl,0,.53,0,0,0,0,28,[.75,1.05,1.2]);for(const s of[-1,1])B.boxC(.05,.12,.26,C.dk,s*.82,.42,0,0,0,0,1,.02);
  B.orb(.15,C.st,-.2,.62,.14,1.3,.85,1,1,14);B.orb(.095,C.st,-.33,.76,.14,1,1,1,1,12);B.cone(.035,.09,C.wh,-.44,.7,.14,8,ORA,0,PI/2);B.orb(.014,C.dk,-.38,.79,.2);
  B.sub(.95,0,.35,.3,b=>{b.cyl(.17,.14,.3,C.wh,0,0,0,16,[.7,.9,1.1]);b.boxC(.03,.03,.36,C.dk,0,.4,0)});for(let i=0;i<4;i++)B.orb(.045,C.wh,.15+Math.sin(i*2)*.3,.53,Math.cos(i*3)*.35,1,.6,1,1.1,8)},
 (B,{C})=>{// Wäscheleine
  for(const s of[-1,1]){B.box(.1,1.95,.1,C.wd2,s*1.35,0,0,0,1,.02);B.boxC(.07,.07,.7,C.wd2,s*1.35,1.85,0)}for(const z of[-.28,.28])B.boxC(2.7,.02,.02,C.wh,0,1.87,z);
  const T=[[-.98,.5,.72,C.wh,1],[-.35,.56,.62,C.rd,1],[.3,.46,.78,C.gl,[.95,1,1.1]],[.92,.52,.56,C.st,1]];T.forEach(([x,w,h,p,t],i)=>{for(let k=0;k<5;k++)B.boxC(w/5+.005,h,.03,p,x-w/2+(k+.5)*w/5,1.86-h/2,.28+Math.sin(k*1.5+i)*.03,.05*((i%2)*2-1),0,0,t);for(const s of[-1,1])B.boxC(.03,.1,.05,C.wd,x+s*w*.38,1.88,.28,0,0,0,HELL)});for(const s of[-1,1])B.boxC(.2,.5,.03,C.wh,-.1+s*.25,1.6,-.28,0,0,s*.03,LILA);
  B.sub(-.4,0,.65,.4,b=>{b.cyl(.3,.24,.3,C.wd,0,0,0,18,HELL);b.blob(.24,C.wh,0,.33,0,1.05,.6,1,1,.2,3,1)})}];
 const herbst=[
 (B,{C})=>{kuerbis(B,C,-.42,0,.05,.4);kuerbis(B,C,.44,0,.1,.34,[1.2,.78,.28]);kuerbis(B,C,.02,0,.5,.25,[1.05,.95,.62]);kuerbis(B,C,.02,.5,-.02,.3,[1.22,.55,.2]);B.box(1.5,.1,.9,C.st,0,-.03,.05,0,.95,.03);for(let i=0;i<9;i++)B.boxC(.05,.02,.3,C.st,-.7+i*.17,.08,.5+(i%3)*.06,0,i,0,1.1)},
 (B,{C,THREE})=>{// Drachen am Zaunpfahl
  B.box(.12,1.25,.12,C.wd2,-.55,0,0);B.box(.12,1.25,.12,C.wd2,.55,0,0);for(const y of[.45,.95])B.boxC(1.5,.12,.06,C.wd,0,y,.07,0,0,0,HOLZ,.02);
  B.sub(.1,1.55,.16,0,b=>{const S=new THREE.Shape([[0,.72],[.5,.12],[0,-.72],[-.5,.12]].map(p=>new THREE.Vector2(...p)));b.g(new THREE.ExtrudeGeometry(S,{depth:.03,bevelEnabled:false}),C.rd,0,0,0,0,0,.35);const Q=new THREE.Shape([[0,.72],[.5,.12],[0,.12]].map(p=>new THREE.Vector2(...p)));b.g(new THREE.ExtrudeGeometry(Q,{depth:.02,bevelEnabled:false}),C.st,0,0,.03,0,0,.35);for(const s of[-1,1])b.orb(.05,C.dk,s*.13+.0,.02+s*.05,.06,1,1.2,.5);for(let i=0;i<5;i++)b.orb(.022,C.dk,-.06+i*.07,-.2+Math.abs(i-2)*.03+i*.012,.06,1,1,.5)});
  for(let i=0;i<7;i++){const x=.36+i*.13,y=.86-Math.sin(i*.75)*.22-i*.05;B.boxC(.15,.02,.02,C.wh,x-.06,y+.02,.2,0,0,-.4);if(i%2)for(const s of[-1,1])B.boxC(.12,.08,.03,[C.gl,C.st,C.gn][(i/2|0)%3],x+s*.06,y,.21,0,0,s*.5)}},
 (B,{C})=>{// Apfelkisten
  const kiste=(b,voll)=>{for(const s of[-1,1])for(const y of[.09,.27])b.boxC(.82,.14,.04,C.wd,0,y,s*.27,0,0,0,HOLZ,.012);for(const s of[-1,1])for(const y of[.09,.27])b.boxC(.04,.14,.54,C.wd,s*.4,y,0,0,0,0,HOLZ,.012);b.box(.8,.04,.54,C.wd2,0,0,0);if(voll)for(let i=0;i<18;i++)b.orb(.088,i%5===2?C.gn:C.rd,-.3+(i%6)*.12,.34+.05*((i*7)%3),-.17+(i/6|0)*.17,1,.95,1,i%5===2?[1.3,1.3,.7]:[1.05,1,1],12)};
  B.sub(-.45,0,0,.06,b=>kiste(b,1));B.sub(.48,0,.02,-.08,b=>kiste(b,1));B.sub(0,.38,-.02,.12,b=>kiste(b,1));B.sub(.2,0,.56,1.1,b=>{b.cylC(.2,.15,.24,C.wd,0,.13,0,0,0,0,16,HELL);for(let i=0;i<6;i++)b.orb(.08,C.rd,Math.sin(i)*.1,.27,Math.cos(i)*.1)})}];
 const winter=[
 (B,{C,THREE})=>{// Schneemann
  B.orb(.52,C.wh,0,.44,0,1,.92,1,1.05,20);B.orb(.37,C.wh,0,1.08,0,1,.95,1,1.05,18);B.orb(.27,C.wh,0,1.58,0,1,1,1,1.05,18);for(let i=0;i<14;i++){const a=i/14*TAU;B.boxC(.14,.1,.08,C.rd,Math.sin(a)*.25,1.37,Math.cos(a)*.25,0,a,0,1,.03)}B.boxC(.13,.42,.06,C.rd,.2,1.17,.31,-.12,0,.12,1,.02);
  B.cylC(.3,.3,.04,C.dk,0,1.8,0,0,0,0,20);B.cyl(.19,.2,.26,C.dk,0,1.81,0,18);B.cylC(.205,.205,.06,C.rd,0,1.87,0,0,0,0,18);for(const s of[-1,1])B.orb(.032,C.dk,s*.1,1.65,.24);B.g(new THREE.ConeGeometry(.045,.28,10),C.wh,0,1.58,.38,PI/2,0,0,1,1,1,ORA);for(let i=0;i<5;i++)B.orb(.018,C.dk,-.1+i*.05,1.49+Math.abs(i-2)*.018,.255);for(const y of[.98,1.14])B.orb(.035,C.dk,0,y,.37);
  for(const s of[-1,1]){B.twig(.02,.03,.6,C.wd2,s*.58,1.25,0,0,0,-s*1.05,6);B.twig(.014,.018,.2,C.wd2,s*.8,1.44,0,0,0,-s*.4,5)}},
 (B,{C})=>{// Schlitten mit Geschenken
  for(const s of[-1,1]){B.boxC(1.5,.06,.06,C.wd,0,.05,s*.27,0,0,0,HOLZ,.02);for(let i=0;i<5;i++){const a=i/4*PI*.6;B.boxC(.14,.06,.06,C.wd,-.75-Math.sin(a)*.2,.05+(1-Math.cos(a))*.2,s*.27,0,0,-a,HOLZ,.02)}for(const x of[-.45,.1,.6])B.box(.06,.3,.06,C.wd,x,.05,s*.27,0,HOLZ)}for(let i=0;i<4;i++)B.boxC(1.4,.05,.15,C.wd,.05,.37,-.26+i*.175,0,0,0,HELL,.02);
  const G=(x,y,z,w,h,d,p,q,t=1,u=1)=>{B.box(w,h,d,p,x,y,z,0,t,.02);B.box(.07,h+.012,d+.012,q,x,y,z,0,u);B.box(w+.012,h+.012,.07,q,x,y,z,0,u);for(const s of[-1,1])B.orb(.07,q,x+s*.07,y+h+.05,z,1.3,.7,.8,u)};G(-.35,.4,0,.42,.36,.42,C.rd,C.st);G(.2,.4,.02,.5,.28,.46,C.gn,C.wh);G(.62,.4,-.04,.26,.44,.3,C.gl,C.rd);G(-.02,.72,0,.32,.26,.3,C.st,C.rd)},
 (B,{C})=>{// Feuerkorb mit Baumstümpfen zum Sitzen
  for(let i=0;i<12;i++){const a=i/12*TAU;B.twig(.02,.02,.62,C.dk,Math.sin(a)*.33,.5,Math.cos(a)*.33,Math.cos(a)*.22,0,-Math.sin(a)*.22,6)}for(const[y,r]of[[.24,.28],[.52,.34],[.8,.4]])for(let i=0;i<18;i++){const a=i/18*TAU;B.boxC(r*.36,.035,.035,C.dk,Math.sin(a)*r,y,Math.cos(a)*r,0,a,0)}for(let i=0;i<3;i++){const a=i/3*TAU;B.boxC(.04,.3,.04,C.dk,Math.sin(a)*.28,.12,Math.cos(a)*.28)}
  for(let i=0;i<6;i++)B.cylC(.06,.06,.6,C.wd2,Math.sin(i*2)*.08,.4+i*.05,Math.cos(i*2)*.08,1.1,i*1.05,0,9);for(let i=0;i<7;i++)B.cone(.1-.008*i,.42-.03*(i%3),i%2?C.st:C.wh,Math.sin(i*2.2)*.15,.62+.05*(i%2),Math.cos(i*2.2)*.15,8,i%2?[1.6,1.3,.6]:[1.9,.75,.2]);
  for(const[x,z,h]of[[-.98,.12,.4],[.95,.2,.36]]){B.cyl(.27,.3,h,C.wd2,x,0,z,16,.95);B.cylC(.25,.25,.03,C.wd,x,h+.01,z,0,0,0,16,HELL);B.cylC(.14,.14,.034,C.wd,x,h+.012,z,0,0,0,14,HOLZ)}B.cylC(.24,.24,.05,C.rd,-.98,.44,.12,0,0,0,16)}];
 const mk=L=>(B,h,i=0)=>L[i](B,h);return{fruehling:mk(fruehling),sommer:mk(sommer),herbst:mk(herbst),winter:mk(winter)}})();
if(typeof module!=='undefined')module.exports=DEKO;
