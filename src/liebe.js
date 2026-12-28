/* ===== LIEBE: kleine Dinge, die man erst beim zweiten Hinsehen bemerkt (seit 25.12.2026) =====
   1 bis 4 gelten in allen Versionen (von Bastian abgenommen), 5 bis 7 nur im Testhof
   1 In der Kiste liegt, was bestellt war · 2 Licht im Fenster nach dem Tagesplan · 3 Fußspuren im Schnee · 4 Atemwölkchen bei Kälte
   5 Heinz' Katze wartet auf der Fensterbank · 6 Willi verliert etwas aus der Kiste und dreht um · 7 Spatzen laufen Willi hinterher
   Alles rein fürs Auge: kein Spielwert, kein Hinweis, kein Tippen. welt() baut, update() läuft jedes Bild nach den Figuren. */
const LIEBE=(()=>{
 const TAU=Math.PI*2,PI=Math.PI,cl=(v,a,b)=>v<a?a:v>b?b:v,mix=(a,b,k)=>a+(b-a)*k,rr=(a,b)=>a+Math.random()*(b-a),sst=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)},wi=a=>Math.atan2(Math.sin(a),Math.cos(a));
 const hash=(s,n=0)=>{let h=2166136261^n;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);h^=h>>>13;h=Math.imul(h,1274126177);return((h^h>>>16)>>>0)/4294967296};
 let K=null,C=null,uhr=0;const an=()=>typeof GAME!=='undefined'&&!!(GAME.admin||GAME.probe);
 const _v=new THREE.Vector3(),_w=new THREE.Vector3(),_q=new THREE.Quaternion(),_s=new THREE.Vector3(1,1,1),_m=new THREE.Matrix4(),_e=new THREE.Euler();
 const netz=(geo,mat)=>{const m=new THREE.Mesh(geo,mat);m.raycast=()=>{};m.visible=false;K.W.scene.add(m);return m};

 /* ---------- 1 · WAS IN DER KISTE LIEGT ----------
    Jede Ware hat ihre Form. stk = [Breite, Tiefe, Höhe je Lage], dann liegt so viel drin, wie bestellt war, solange der Platz reicht. Ein bis vier Sorten teilen sich die Kiste. */
 const Y0=.2,W={
  ei:{stk:[.082,.082,.09],f:(b,x,y,z,i)=>{const t=i%3===1?[.98,.72,.5]:[1.02,.97,.88];b.orb(.036,C.wh,x,y+.036,z,1,1,1,t,12);b.orb(.034,C.wh,x,y+.052,z,1,1.25,1,t,12)},unter:(b,x,z,w,d)=>b.box(w-.01,.05,d-.01,C.sn,x,Y0-.03,z,0,[.78,.76,.72],.01)},
  milch:{stk:[.105,.105,0],f:(b,x,y,z)=>{y-=.12;b.cyl(.043,.045,.2,C.wh,x,y,z,14,[1.05,1.04,1]);b.cyl(.02,.043,.06,C.wh,x,y+.2,z,14,[1.02,1.03,1.02]);b.cyl(.021,.021,.04,C.wh,x,y+.25,z,12,[.93,.97,1]);b.cyl(.026,.026,.022,C.rd,x,y+.288,z,12,1.05)}},
  apfel:{stk:[.108,.108,.075],f:(b,x,y,z,i)=>{b.orb(.054,C.rd,x,y+.05,z,1,.9,1,i%4===2?[1.05,1.7,.6]:1.08,14);b.cylC(.005,.005,.032,C.wd2,x+.004,y+.108,z,0,0,.25,5,1);if(i%3===0)b.boxC(.034,.004,.018,C.lf,x+.02,y+.112,z,0,i,.3,1.1,.002)}},
  kartoffel:{stk:[.115,.1,.066],f:(b,x,y,z,i)=>{b.blob(.05,C.wh,x,y+.04,z,1.2,.85,.95,i%2?[.8,.62,.37]:[.7,.52,.3],.12,i,2);b.orb(.005,C.wh,x+.03,y+.066,z+.012,1,.6,1,[.45,.32,.18],5)}},
  zwiebel:{stk:[.1,.1,.07],f:(b,x,y,z,i)=>{b.orb(.047,C.wh,x,y+.042,z,1,.92,1,i%2?[.98,.5,.17]:[.86,.42,.15],14);b.cone(.018,.05,C.wh,x,y+.076,z,7,[.92,.62,.28],.2*Math.sin(i*3),.2*Math.cos(i*2));for(let q=0;q<5;q++){const a=q*1.257+i;b.cylC(.0022,.0022,.06,C.wh,x+Math.cos(a)*.043,y+.045,z+Math.sin(a)*.043,0,0,0,3,[.55,.22,.07])}}},
  erdbeere:{stk:[.062,.062,.045],max:24,f:(b,x,y,z,i)=>SORTEN.beere(b,C,x,y+.034,z,.03,1,.5*Math.sin(i*2.3),i)},
  kuerbis:{v:(b,x,z,w,d,n)=>{n=cl(n,1,w>.3?2:1);const r=Math.min(n>1?.1:.13,w/2-.01);for(let i=0;i<n;i++)SORTEN.kuerbisF(K,b,C,x+(i-(n-1)/2)*r*2.1,Y0+r*.72,z,r)}},
  haselnuss:{stk:[.062,.062,.045],max:26,f:(b,x,y,z,i)=>{b.orb(.03,C.wh,x,y+.03,z,1,1.05,1,i%2?[.56,.31,.14]:[.47,.26,.12],10);b.orb(.019,C.wh,x,y+.048,z,1,.7,1,[.8,.62,.4],8)}},
  trauben:{stk:[.13,.12,.07],f:(b,x,y,z,i)=>{for(let j=0;j<4;j++)for(let q=0;q<[5,4,3,1][j];q++){const a=q*1.5+j+i,r=[.032,.03,.02,0][j];b.orb(.019,C.wh,x-.045+j*.032,y+.024+Math.abs(Math.sin(a))*r*.8,z+Math.cos(a)*r,1,1,1,[[.36,.2,.5],[.42,.24,.58],[.3,.18,.46]][(q+j)%3],8)}b.cylC(.004,.004,.05,C.wd2,x-.075,y+.035,z,0,0,1.2,5,[.7,.6,.4])}},
  pilze:{stk:[.1,.1,.06],f:(b,x,y,z,i)=>{const q=i%2?.35:-.3;b.cylC(.02,.027,.07,C.wh,x,y+.035,z,q,0,.2,10,[1.02,.96,.84]);b.g(new THREE.SphereGeometry(.05,14,7,0,TAU,0,PI*.52),C.wh,x+.012,y+.058,z+q*.05,q,0,-.2,1,.82,1,i%3?[.5,.29,.15]:[.62,.4,.22])}},
  kirschen:{stk:[.058,.058,.042],max:24,f:(b,x,y,z,i)=>{b.orb(.028,C.rd,x,y+.03,z,1,1,1,i%3?[.78,.5,.5]:[1,.62,.6],10);if(i%2)b.cylC(.0035,.0035,.07,C.lf,x+.012,y+.075,z,.1,0,-.35,4,[.9,1,.6])}},
  brombeeren:{stk:[.056,.056,.042],max:24,f:(b,x,y,z,i)=>{for(let q=0;q<5;q++)b.orb(.014,C.dk,x+Math.cos(q*2.4+i)*.012,y+.018+q*.007,z+Math.sin(q*2.4+i)*.012,1,1,1,q%2?[.95,.5,1.1]:[.7,.36,.85],7);if(i%3===0)b.orb(.012,C.lf,x,y+.056,z,1.3,.4,1.3,1,6)}},
  trueffel:{stk:[.1,.1,.07],f:(b,x,y,z,i)=>b.blob(.046,C.dk,x,y+.035,z,1.1,.9,1,[1.7,1.3,1.05],.2,i+2,2),unter:(b,x,z,w,d)=>b.boxC(w*.9,.012,d*.9,C.rd,x,Y0+.012,z,.02,.2,0,[1,.9,.86],.004)},
  // Größere Stücke füllen ihren Platz selbst: v(b,x,z,w,d,n)
  brot:{v:(b,x,z,w,d,n)=>{n=cl(n,1,w>.3?3:2);for(let i=0;i<n;i++){const lg=w>.3,px=lg?x+(i-(n-1)/2)*.15:x,pz=lg?z:z+(i-(n-1)/2)*.14,ry=lg?.12*(i%2?1:-1):PI/2,r=n>1?.062:.085;b.g(new THREE.SphereGeometry(r,16,10),C.wh,px,Y0+.085,pz,0,ry,0,1.05,.95,lg?1.75:1.5,[.6,.31,.11]);for(let q=-1;q<2;q++){const c=Math.cos(ry),s=Math.sin(ry);b.boxC(r*1.15,.012,.018,C.wh,px+s*q*.045,Y0+.085+r*.93-Math.abs(q)*.007,pz+c*q*.045,0,ry+.5,0,[1.05,.9,.68],.004)}}}},
  moehre:{v:(b,x,z,w,d,n)=>{n=cl(n,2,Math.max(3,Math.floor(w/.058)*2));const L=Math.max(2,Math.floor(w/.062));for(let i=0;i<n;i++){const l=i/L|0,px=x-w/2+.034+(i%L)*(w-.068)/Math.max(1,L-1)+(l?.02:0),y=Y0+.035+l*.048,q=(i*.37%1-.5)*.16;b.g(new THREE.ConeGeometry(.03,.21,12),C.wh,px,y+.012,z-.02,-PI/2+.16,0,q,1,1,1,[1.02,.42,.1]);for(let e=-1;e<2;e++)b.g(new THREE.ConeGeometry(.011,.12,5),C.lf,px+e*.016,y+.062,z+.1,.42,0,-e*.42,1.3,1,1.3,[.8+.15*(e+1),1.08,.55])}}},
  gruenkohl:{v:(b,x,z,w,d,n)=>{n=cl(n,1,w>.3?3:w>.2?2:1);for(let i=0;i<n;i++){const px=x+(i-(n-1)/2)*.15,pz=z+(i%2?.03:-.03);for(let q=0;q<9;q++){const a=q*2.4,r=.02+.0095*q;b.blob(.05,C.lf,px+Math.cos(a)*r,Y0+.13-.008*q,pz+Math.sin(a)*r,1,.72,1,q%2?[.42,.72,.5]:[.55,.86,.56],.42,q+i*9,1)}b.cylC(.018,.022,.08,C.wh,px,Y0+.02,pz,0,0,0,8,[.8,.95,.66])}}},
  weizen:{v:(b,x,z,w,d,n)=>{n=cl(Math.ceil(n/3),1,Math.max(1,Math.floor(w/.13)));for(let i=0;i<n;i++){const px=x+(i-(n-1)/2)*.14;for(let q=0;q<11;q++){const a=q*2.4,r=.011*Math.sqrt(q),kx=Math.cos(a)*r,kz=Math.sin(a)*r;b.cylC(.0045,.005,.26,C.st,px+kx*1.3,Y0+.08,z+kz*1.3,kz*5,0,-kx*5,4,[1.2,1,.52]);b.g(new THREE.SphereGeometry(.013,7,6),C.st,px+kx*2.6,Y0+.225,z+kz*2.6,kz*5,0,-kx*5,1,2.6,1,[1.28,.98,.42])}b.g(new THREE.TorusGeometry(.036,.008,6,16),C.rd,px,Y0+.1,z,PI/2,0,0,1,1,1,1)}}},
  speck:{v:(b,x,z,w,d,n)=>{n=cl(n,1,w>.3?4:w>.2?3:2);for(let i=0;i<n;i++){const y=Y0+.03+(i/2|0)*.062,px=x+(n>1?(i%2?.5:-.5)*Math.min(.2,w*.48):0)*(w>.2?1:0),pz=w>.2?z:z+(i%2?.07:-.07),bw=w>.2?.15:.13,bd=w>.2?.24:.12;b.boxC(bw,.03,bd,C.rd,px,y,pz,0,.06*i,0,[.92,.52,.48],.008);b.boxC(bw+.002,.012,bd+.002,C.wh,px,y+.02,pz,0,.06*i,0,[1.05,.94,.88],.005);b.boxC(bw,.014,bd,C.rd,px,y+.032,pz,0,.06*i,0,[.86,.42,.38],.006);b.boxC(.008,.062,bd+.01,C.wh,px,y+.012,pz,0,.06*i,0,[1,.92,.76],.003);b.boxC(bw+.01,.062,.008,C.wh,px,y+.012,pz,0,.06*i,0,[1,.92,.76],.003)}}},
  holz:{v:(b,x,z,w,d,n)=>{const L=Math.max(1,Math.floor(w/.095));n=cl(n,1,L*2+1);for(let i=0;i<n;i++){const l=i/L|0,px=x-w/2+.05+(i%L)*.095+(l%2?.045:0),y=Y0+.03+l*.075;if(px>x+w/2-.02)continue;b.cylC(.042,.042,.3,C.wd2,px,y,z,PI/2,0,0,12,[1,.86,.72]);for(const s of[-1,1])b.cylC(.035,.035,.004,C.wd,px,y,z+s*.151,PI/2,0,0,12,[1.3,1.08,.76])}}},
  fisch:{v:(b,x,z,w,d,n)=>{n=cl(n,1,w>.3?4:w>.2?3:2);b.boxC(w-.02,.012,d-.03,C.wh,x,Y0+.02,z,0,.05,0,[1,.98,.9],.004);for(let i=0;i<n;i++){const px=x+(i-(n-1)/2)*Math.min(.1,(w-.05)/n),y=Y0+.055+(i%2)*.008,t=i%2?[.74,.78,.72]:[.8,.78,.66];b.g(new THREE.SphereGeometry(.04,14,9),C.sn,px,y,z+.01,0,.06*(i%2?1:-1),0,.8,.72,3.1,t);b.g(new THREE.SphereGeometry(.03,12,8),C.wh,px,y-.01,z+.015,0,.06*(i%2?1:-1),0,.86,.7,3.3,[1.02,.95,.86]);for(const s of[-1,1]){b.boxC(.012,.05,.05,C.sn,px,y+.02*s,z-.135,s*.6,0,0,t,.003);b.orb(.007,C.dk,px+s*.024,y+.012,z+.1,1,1,1,.6,6)}for(let q=0;q<4;q++)b.orb(.005,C.rd,px+(q%2?.012:-.01),y+.027,z-.06+q*.035,1,.5,1,[.9,.5,.45],5)}}},
  apfelkuchen:{v:(b,x,z,w,d,n)=>rund(b,x,z,w,n,[.72,.42,.17],[.85,.48,.16],1)},
  butterkuchen:{v:(b,x,z,w,d,n)=>{const bw=Math.min(w-.02,.3);for(let l=0;l<cl(n,1,2);l++){const y=Y0+.03+l*.055;b.boxC(bw,.045,.24,C.wh,x,y,z,0,l*.12,0,[.72,.44,.18],.012);b.boxC(bw-.02,.012,.22,C.wh,x,y+.026,z,0,l*.12,0,[.95,.66,.28],.005);for(let i=0;i<10;i++)b.boxC(.02,.007,.012,C.wh,x+((i*.137)%1-.5)*(bw-.05),y+.035,z+((i*.371)%1-.5)*.18,0,i,0,i%3?[1.05,.94,.72]:[1.05,.86,.3],.002)}}},
  bratkartoffeln:{v:(b,x,z,w,d,n)=>{n=cl(n,1,w>.3?2:1);for(let i=0;i<n;i++){const px=x+(i-(n-1)/2)*.22,r=Math.min(.105,w/2-.01);b.cyl(r,r*.72,.09,C.wh,px,Y0,z,20,[.9,.97,1.08]);b.g(new THREE.TorusGeometry(r,.007,6,24),C.dk,px,Y0+.09,z,PI/2,0,0,1,1,1,[.6,.75,1.5]);for(let q=0;q<14;q++){const a=q*2.4,e=r*.24*Math.sqrt(q);b.g(new THREE.CylinderGeometry(.026,.026,.011,10),C.st,px+Math.cos(a)*e,Y0+.095+(q%3)*.007,z+Math.sin(a)*e,.3*Math.sin(q),0,.3*Math.cos(q),1,1,1,q%3?[1.25,.95,.42]:[1.1,.74,.3])}for(let q=0;q<4;q++)b.boxC(.012,.005,.008,C.lf,px+Math.cos(q*1.7)*r*.5,Y0+.125,z+Math.sin(q*1.7)*r*.5,0,q,0,1,.001)}}},
  // Für alles andere: ein Korb mit kariertem Tuch
  korb:{v:(b,x,z,w)=>{const r=Math.min(.12,w/2-.01);b.cyl(r,r*.85,.09,C.wd,x,Y0,z,16,[1.15,.9,.6]);b.blob(r*.92,C.wh,x,Y0+.09,z,1,.45,1,[1.04,.98,.92],.1,3,2);for(let i=-1;i<2;i++){b.boxC(r*1.5,.006,.016,C.rd,x,Y0+.13-.008*Math.abs(i),z+i*.045,0,0,0,1,.002);b.boxC(.016,.006,r*1.5,C.rd,x+i*.045,Y0+.131-.008*Math.abs(i),z,0,0,0,1,.002)}}}};
 function rund(b,x,z,w,n,t,f){const r=Math.min(.14,w/2-.008);for(let l=0;l<cl(n,1,2);l++){const y=Y0+l*.075;b.cyl(r,r*.88,.045,C.sn,x,y,z,24,[.7,.74,.8]);b.cyl(r*.93,r*.93,.016,C.wh,x,y+.04,z,24,t);b.cyl(r*.8,r*.8,.008,C.st,x,y+.052,z,22,f);for(let i=-1;i<2;i++){const g=2*Math.sqrt(Math.max(.0001,(r*.82)**2-(i*r*.46)**2));b.boxC(.018,.012,g,C.wh,x+i*r*.46,y+.062,z,0,0,0,t,.004);b.boxC(g,.012,.018,C.wh,x,y+.066,z+i*r*.46,0,0,0,t.map(v=>v*1.06),.004)}for(let i=0;i<14;i++){const a=i/14*TAU;b.orb(.02,C.wh,x+Math.cos(a)*r*.9,y+.055,z+Math.sin(a)*r*.9,1,.75,1,t,7)}}}
 // Zellen der Kiste (innen .46 auf .3): 1, 2, 3 nebeneinander, 4 als zwei mal zwei
 const zellen=n=>n<=3?Array.from({length:n},(_,i)=>[(i-(n-1)/2)*.46/n,0,.46/n-(n>1?.012:0),.3]):[0,1,2,3].map(i=>[(i%2?.5:-.5)*.23,(i>1?.5:-.5)*.15,.218,.145]);
 function fuelle(b,w,schnee){const L=Object.keys(w).slice(0,4),Z=zellen(L.length);
  b.box(.45,.1,.3,C.st,0,.1,0,0,[.95,.8,.48],.02);for(let i=0;i<16;i++)b.boxC(.12,.01,.014,C.st,-.2+(i*.137)%.4,.2+(i%3)*.004,((i*.271)%1-.5)*.24,0,i*1.3,(i%2?1:-1)*.12,i%2?[1.15,1,.6]:[1,.85,.5],.003);
  if(L.length>1&&L.length<4)for(let i=1;i<L.length;i++)b.box(.012,.24,.32,C.wd,Z[i][0]-.23/L.length,.03,0,0,[1.1,.92,.68],.003);
  L.forEach((k,j)=>{const[x,z,wd,d]=Z[j],D=W[k]||W.korb,n=w[k];if(!W[k]&&HOFK.kiste(b,k,x,Y0,z,wd,n))return;if(D.v){D.v(b,x,z,wd,d,n);return}if(D.unter)D.unter(b,x,z,wd,d);
   const[a,c,h]=D.stk,nx=Math.max(1,Math.floor(wd/a+.08)),nz=Math.max(1,Math.floor(d/c+.08));let N=Math.min(D.max?Math.max(n*3,12):n,D.max||40),i=0;
   for(let l=0;l<(h?3:1)&&i<N;l++){const X=nx-(l>1?1:0),Q=nz-(l>0?1:0);if(X<1||Q<1)break;const voll=Math.min(N-i,X*Q),reihen=Math.ceil(voll/X);for(let r=0;r<reihen&&i<N;r++){const m=Math.min(X,voll-r*X);for(let q=0;q<m;q++,i++)D.f(b,x+(q-(m-1)/2)*a+((i*.37)%1-.5)*.008,Y0+l*h,z+(r-(reihen-1)/2)*c+((i*.73)%1-.5)*.008,i)}}});
  if(schnee){for(const[x,z,r]of[[-.17,.1,.07],[.04,-.11,.08],[.19,.02,.06],[-.05,.12,.055],[-.2,-.07,.06]])b.orb(r,C.wh,x,.29,z,1.3,.5,1,[1.02,1.03,1.06],12);for(const q of[-1,1])b.boxC(.5,.03,.04,C.wh,0,.3,q*.175,0,0,0,[1.02,1.03,1.06],.014)}}
 const KG=new Map();   // fertige Kisten je Inhalt
 // m = Kistennetz aus tun.js, w = {ware: Anzahl}; leer bei alten Spielständen, dann bleibt die Kiste mit Brot und Äpfeln
 function kiste(m,w,schnee){if(!m)return m;if(!m.userData.alt)m.userData.alt=m.geometry;if(!w||!Object.keys(w).length){if(m.geometry!==m.userData.alt)m.geometry=m.userData.alt;return m}
  const key=Object.keys(w).map(k=>k+w[k]).join('.')+(schnee?'|s':'');let g=KG.get(key);if(!g){const b=new K.Bd(false);TUN.latten(b);fuelle(b,w,schnee);g=b.geo();if(KG.size>40){for(const[k,x]of KG){if(!K.W.scene.children.some(q=>q.geometry===x)){x.dispose();KG.delete(k)}}}KG.set(key,g)}
  if(m.geometry!==g)m.geometry=g;return m}

 /* ---------- 2 · LICHT IM FENSTER ----------
    Über den Scheiben liegt eine dunkle Haut. Wo jemand wach ist, wird sie durchsichtig. Wer zu Bett geht, hat oben noch kurz Licht. Hinter geschlossenen Läden sieht man es durch die Ritzen. */
 const HAUS={hof_heinz:['tuer_heinz',1,'hof'],baeckerei:['tuer_aenne',0,'dorf'],kneipe:['tuer_jupp',0,'dorf'],schule:['tuer_marlies',0,'dorf'],haus_alfons:['tuer_alfons',1,'dorf'],rathaus:['d_rathaus',0,'dorf']},LU=['heinz','aenne','jupp','marlies','alfons'],
  RITZ={baeckerei:[[0,4.85,.85,.9],[3,4.85,.85,.9],[-3,4.85,.85,.9]],kneipe:[[-3.75,2.05,.95,1.05],[3.75,2.05,.95,1.05],[.9,5.1,.62,.7],[-.9,5.1,.62,.7]]};
 const FE={},RUHT=/Schläft|Nickerchen|Mittagsruhe|bleibt liegen|auf dem Sofa/;let feT=0;
 // Wie viel ist los? 0 = alles schläft oder ist weg, .5 = geht gerade ins Bett, 1 = jemand ist auf, 2 = Besuch
 function los(id,t){const[ort,frau]=HAUS[id];let n=0,bett=0;for(const p of LU){let q=null;try{q=GAME.npcPlan(p,t)}catch(e){}if(!q||q.act!=='weg'||(q.spot||'')!==ort)continue;if(!RUHT.test(q.label||''))n++;else if('tuer_'+p===ort){const v=((t.h-(q.from||0))%24+24)%24;if(v<.45)bett=1}}
  if(frau&&t.h>=6&&t.h<22)n=Math.max(n,1);else if(frau&&t.h>=22&&t.h<22.5)bett=1;return n?n>1?2:1:bett?.5:0}
 function scheiben(id){const T=WORLD.teile(id),g0=T[0]&&T[0][0];const F=FE[id]||(FE[id]={});if(F.g===g0)return F;if(F.m){K.W.scene.remove(F.m);F.m.geometry.dispose();F.m=null}if(F.r){K.W.scene.remove(F.r);F.r.geometry.dispose();F.r.children.forEach(q=>q.geometry.dispose());F.r=null}F.g=g0;F.n=[];if(!g0)return F;
  const gu=((C.gl%4)+.5)/4,gv=1-(Math.floor(C.gl/4)+.5)/4,P=[],nv=new THREE.Vector3();
  for(const[g,M]of T){const p=g.attributes.position,uv=g.attributes.uv,no=g.attributes.normal,ix=g.index;if(!uv||!no)continue;const n=(ix?ix.count:p.count)/3|0,nm=new THREE.Matrix3().getNormalMatrix(M);const E=new Map(),V=[],fa=i=>{while(V[i]!==i)i=V[i];return i},Z=[];
   for(let i=0;i<n;i++){const a=[0,1,2].map(q=>ix?ix.getX(i*3+q):i*3+q);if(Math.abs(uv.getX(a[0])-gu)>.002||Math.abs(uv.getY(a[0])-gv)>.002)continue;const k=a.map(q=>{const e=[p.getX(q),p.getY(q),p.getZ(q)].map(v=>Math.round(v*500)).join();let j=E.get(e);if(j==null){j=V.length;V.push(j);E.set(e,j)}return fa(j)});V[k[1]]=k[0];V[fa(k[2])]=fa(k[0]);Z.push([k[0],a])}
   const G=new Map();for(const[k,a]of Z){const f=fa(k);if(!G.has(f))G.set(f,[]);G.get(f).push(a)}
   for(const L of G.values()){const y=L.flat().map(q=>p.getY(q));if(Math.max(...y)-Math.min(...y)<.55)continue;const cur=[];P.push(cur);for(const a of L){nv.fromBufferAttribute(no,a[0]).applyMatrix3(nm).normalize();if(Math.abs(nv.y)>.6)continue;for(const q of a){_v.fromBufferAttribute(p,q).applyMatrix4(M).addScaledVector(nv,.006);cur.push(_v.x,_v.y,_v.z)}}}}   // Laternengläser sind kleiner
  const Q=P.filter(q=>q.length>=36);if(Q.length){const geo=new THREE.BufferGeometry(),all=Q.flat(),col=new Float32Array(all.length/3*4);let o=0;for(const q of Q){F.n.push({von:o,n:q.length/3,y:q[1],k:0,z:0});o+=q.length/3}for(let i=0;i<o;i++){col[i*4]=.032;col[i*4+1]=.05;col[i*4+2]=.09;col[i*4+3]=0}
    geo.setAttribute('position',new THREE.BufferAttribute(new Float32Array(all),3));geo.setAttribute('color',new THREE.BufferAttribute(col,4));F.m=netz(geo,MF());F.m.renderOrder=1}
  const o=GAME.objects().find(q=>q.id===id),zu=RITZ[id]&&!Q.some(q=>q.length>=36&&GAME.project&&(GAME.project(id)||{}).done);
  if(zu){const M=T[0][1],g=[];for(const[x,y,w,h]of RITZ[id])for(const[u,v,a,b]of[[0,0,.036,h*.94],[0,-h/2-.012,w*.94,.026],[-w/2-.004,0,.02,h*.92],[w/2+.004,0,.02,h*.92]]){const q=new THREE.PlaneGeometry(a,b);q.translate(x+u,y+v,(id==='kneipe'?4:3.5)+.03+.128);q.applyMatrix4(M);g.push(q)}F.r=netz(mergeGeometries(g),new THREE.MeshBasicMaterial({color:0xffb347,transparent:true,depthWrite:false,fog:true,toneMapped:false}));F.r.renderOrder=2;const hof=[];for(const[x,y,w,h]of RITZ[id]){const q=new THREE.PlaneGeometry(w*2.5,h*2.3);q.translate(x,y-.05,(id==='kneipe'?4:3.5)+.32);q.applyMatrix4(M);hof.push(q)}const h=netz(mergeGeometries(hof),SCHEIN());h.visible=true;h.renderOrder=3;hof.forEach(q=>q.dispose());F.r.add(h);g.forEach(q=>q.dispose())}
  return F}
 let SCm=null;const SCHEIN=()=>{if(SCm)return SCm;const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,2,32,32,31);g.addColorStop(0,'rgba(255,186,92,.75)');g.addColorStop(.45,'rgba(255,160,60,.28)');g.addColorStop(1,'rgba(255,150,50,0)');x.fillStyle=g;x.fillRect(0,0,64,64);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return SCm=new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:0})};
 let MFm=null;const MF=()=>MFm||(MFm=new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}));
 function fenster(dt,area,t){const N=K.ENV.night||0,nacht=N>.015;feT-=dt;const neu=feT<=0;if(neu)feT=1.2;
  for(const id in HAUS){const F=FE[id];if(HAUS[id][2]!==area||!nacht){if(F){if(F.m)F.m.visible=false;if(F.r)F.r.visible=false}continue}const f=neu||!F?scheiben(id):F;
   if(neu||f.los==null){const l=f.los=los(id,t),hoch=Math.max(0,...f.n.map(q=>q.y));f.n.forEach((q,i)=>{const h=hash(id+i,(t.dayIndex|0)*7+Math.floor(t.h/3));q.z=l>=1?+(h<(l>1?.85:.5)||i===0):l?+(q.y>hoch-.6&&i===f.n.findIndex(e=>e.y>hoch-.6)):0})}
   if(f.m){f.m.visible=true;const c=f.m.geometry.attributes.color;let d=false;for(const q of f.n){const z=(1-q.z)*cl(N*1.6,0,1)*.98;if(Math.abs(q.k-z)<.004)continue;q.k+=cl(z-q.k,-dt*1.6,dt*1.6);d=true;for(let i=0;i<q.n;i++)c.setW(q.von+i,q.k)}if(d)c.needsUpdate=true}
   if(f.r){const z=f.los>=.5?cl(N*1.4,0,1):0;f.rk=mix(f.rk||0,z,Math.min(1,dt*2));f.r.visible=f.rk>.02;f.r.material.opacity=f.rk;SCHEIN().opacity=.36*cl(N*1.4,0,1);f.r.children[0].visible=f.rk>.3}}}

 /* ---------- 3 · FUSSSPUREN IM SCHNEE ----------
    Jeder Schritt drückt sich ein und schneit langsam wieder zu, bei Schneefall schneller. Mensch, Hund und das Rad der Schubkarre. */
 const NS=640,SP={L:[],i:0,m:null,k:null,neu:false,t:0},GANG=new WeakMap();
 function spurNetz(){const g=new THREE.PlaneGeometry(1,1).rotateX(-PI/2);SP.k=new THREE.InstancedBufferAttribute(new Float32Array(NS*2),2);g.setAttribute('aK',SP.k);
  const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.MultiplyBlending,premultipliedAlpha:true,toneMapped:false,fog:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2,
   vertexShader:'attribute vec2 aK;varying vec2 vU;varying vec2 vK;void main(){vU=uv*2.-1.;vK=aK;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}',
   fragmentShader:`varying vec2 vU;varying vec2 vK;
   float el(vec2 p,vec2 c,vec2 r){return 1.-smoothstep(.62,1.05,length((p-c)/r));}
   void main(){float d;vec2 p=vU;
    if(vK.y<.5)d=max(el(p,vec2(0.,.3),vec2(.62,.6)),el(p,vec2(0.,-.55),vec2(.5,.36)));                                             // Sohle und Absatz
    else if(vK.y<1.5){d=el(p,vec2(0.,-.28),vec2(.52,.42));for(int i=0;i<4;i++){float x=(float(i)-1.5)*.4;d=max(d,el(p,vec2(x,.42-abs(x)*.35),vec2(.2,.28)));}}   // Pfote
    else d=(1.-smoothstep(.55,.95,abs(p.x)))*(1.-smoothstep(.85,1.,abs(p.y)));                                                // Rad
    float rand=max(0.,d-.0)*(1.-d)*4.;d*=vK.x;vec3 c=mix(vec3(1.),vec3(.60,.69,.84),d);c=mix(c,c*vec3(.86,.9,.97),clamp(p.y*.6+.1,0.,1.)*d);gl_FragColor=vec4(c,1.);}`});
  const q=SP.m=new THREE.InstancedMesh(g,m,NS);q.frustumCulled=false;q.raycast=()=>{};q.renderOrder=1;q.count=0;q.name='fussspuren';K.W.scene.add(q)}
 function spur(x,z,yaw,art,b,l,area){if(!SP.m)spurNetz();const i=SP.i=(SP.i+1)%NS,s=SP.L[i]||(SP.L[i]={});s.r=1;s.a=area;s.art=art;SP.m.setMatrixAt(i,_m.compose(_v.set(x,.035,z),_q.setFromEuler(_e.set(0,yaw+PI,0)),_s.set(b,1,l)));SP.k.setXY(i,1,art);SP.m.instanceMatrix.needsUpdate=SP.k.needsUpdate=true;SP.m.count=Math.max(SP.m.count,i+1)}
 function tritt(H,m,schritt,breit,art,b,l,gy){let g=GANG.get(H);if(!g)GANG.set(H,g={x:m.x,z:m.z,s:1});const d=Math.hypot(m.x-g.x,m.z-g.z);if(d>2.5){g.x=m.x;g.z=m.z;return}if(d<schritt)return;g.x=m.x;g.z=m.z;g.s=-g.s;if(gy>.04)return;const c=Math.cos(m.yaw),s=Math.sin(m.yaw);
  if(art===1){for(const q of[-1,1])spur(m.x+c*breit*q+s*.05*g.s*q,m.z-s*breit*q+c*.05*g.s*q,m.yaw,1,b,l,m.area)}else spur(m.x+c*breit*g.s,m.z-s*breit*g.s,m.yaw+.12*g.s,art,b,l,m.area)}
 function spuren(dt,area,t){const E=K.ENV,liegt=(E.snow||0)>.62;if(liegt){const S=CHARS._tun.CFG.scale;for(const H of CHARS.menschen()){if(!H||!H.grp.visible||H.m.area!==area||H.bike)continue;tritt(H,H.m,.4*S,.095*S,0,.15*S,.34*S,H.gy||0)}
   const D=CHARS._tun.DOG;if(!D.weg&&D.H&&D.H.grp.visible&&D.H.m.area===area)tritt(D.H,D.H.m,.24*S*D.g,.07*S*D.g,1,.09*S*D.g,.1*S*D.g,D.H.grp.position.y)}
  if(!SP.m)return;SP.t-=dt;if(SP.t>0)return;const st=.25;SP.t=st;const faellt=CORE.weather(t.dayIndex,t.h)==='schnee',r=liegt?st/(faellt?40:150):st/3;let da=false;for(let i=0;i<SP.m.count;i++){const s=SP.L[i];if(!s||s.r<=0)continue;s.r-=r;const k=s.a===area?sst(0,.7,s.r):0;SP.k.setX(i,Math.max(0,k));if(s.r>0)da=true}SP.k.needsUpdate=true;SP.m.visible=da;if(!da)SP.m.count=0}
 const rad=(H,x,z,yaw,area)=>{if((K.ENV.snow||0)<.62)return;let g=GANG.get(H.B);if(!g)GANG.set(H.B,g={x,z});const d=Math.hypot(x-g.x,z-g.z);if(d>2){g.x=x;g.z=z;return}if(d<.2)return;spur((x+g.x)/2,(z+g.z)/2,Math.atan2(x-g.x,z-g.z),2,.09,d*1.12,area);g.x=x;g.z=z};

 /* ---------- 4 · ATEMWÖLKCHEN ----------
    Im Winter morgens, abends, nachts und bei Schneefall. Menschen, Hund und Kühe, jeder in seinem Takt; wer läuft, atmet schneller. */
 const NA=70,AT={L:[],i:0,m:null,k:null},TAKT_=new Map();
 function atemNetz(){const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');for(const[u,v,r,a]of[[32,32,26,.55],[24,36,16,.5],[41,35,15,.45],[34,24,15,.5]]){const g=x.createRadialGradient(u,v,1,u,v,r);g.addColorStop(0,'rgba(255,255,255,'+a+')');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64)}
  const tx=new THREE.CanvasTexture(c),g=new THREE.PlaneGeometry(1,1);AT.k=new THREE.InstancedBufferAttribute(new Float32Array(NA),1);g.setAttribute('aK',AT.k);
  const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uT:{value:tx},uL:{value:1}},vertexShader:'attribute float aK;varying vec2 vU;varying float vK;void main(){vU=uv;vK=aK;vec4 c=modelViewMatrix*instanceMatrix*vec4(0.,0.,0.,1.);c.xy+=position.xy*length(instanceMatrix[0].xyz);gl_Position=projectionMatrix*c;}',
   fragmentShader:'uniform sampler2D uT;uniform float uL;varying vec2 vU;varying float vK;void main(){float a=texture2D(uT,vU).a;gl_FragColor=vec4(mix(vec3(.50,.58,.74),vec3(.93,.96,1.),uL),a*vK);\n#include <colorspace_fragment>\n}'});
  const q=AT.m=new THREE.InstancedMesh(g,m,NA);q.frustumCulled=false;q.raycast=()=>{};q.renderOrder=12;q.count=0;q.name='atem';K.W.scene.add(q)}
 function hauch(x,y,z,yaw,gr){for(let i=0;i<3;i++){const n=AT.i=(AT.i+1)%NA,p=AT.L[n]||(AT.L[n]={}),v=rr(.4,.55)*gr;p.x=x;p.y=y;p.z=z;p.vx=Math.sin(yaw)*v+rr(-.05,.05);p.vz=Math.cos(yaw)*v+rr(-.05,.05);p.vy=rr(.02,.1);p.t=-i*.13;p.d=rr(1.5,2.1);p.s=gr*rr(.85,1.15)}}
 const kalt=t=>t.season==='winter'&&(K.ENV.snow||0)>.3&&(t.h<10||t.h>=16||['schnee','nebel','wind'].includes(CORE.weather(t.dayIndex,t.h)));
 function atem(dt,area,t){const da=kalt(t);if(da){if(!AT.m)atemNetz();const takt=(key,pause,f)=>{let q=TAKT_.get(key);if(q==null)q=rr(0,pause);q-=dt;if(q<=0){q=pause*rr(.85,1.2);f()}TAKT_.set(key,q)};
   for(const H of CHARS.menschen()){if(!H||!H.grp.visible||H.m.area!==area)continue;takt(H,H.walkW>.5?1.7:3,()=>{H.B.head.getWorldPosition(_v);const s=H.s,y=H.m.yaw+(H.B.head.rotation.y||0);hauch(_v.x+Math.sin(y)*.33*s,_v.y+.17*s,_v.z+Math.cos(y)*.33*s,y,1.05)})}
   const D=CHARS._tun.DOG;if(!D.weg&&D.H&&D.H.grp.visible&&D.H.m.area===area&&!CHARS.hundIst())takt(D,D.H.m.moving?1.1:2,()=>{const j=D.rig&&(D.rig.B.jaw||D.rig.B.head);if(!j)return;j.getWorldPosition(_v);const y=D.H.m.yaw;hauch(_v.x+Math.sin(y)*.2,_v.y,_v.z+Math.cos(y)*.2,y,.7)});
   if(area==='hof'){const c=CHARS._geos().COW,n=c.head?c.head.count:0;for(let i=0;i<n;i++)takt('k'+i,3.4,()=>{c.head.getMatrixAt(i,_m);_v.set(0,-.1,.42).applyMatrix4(_m);_w.set(0,-.1,1.4).applyMatrix4(_m);hauch(_v.x,_v.y,_v.z,Math.atan2(_w.x-_v.x,_w.z-_v.z),1.25)})}}
  if(!AT.m)return;let n=0;for(const p of AT.L){if(!p||p.t>=p.d)continue;p.t+=dt;if(p.t<0)continue;const u=p.t/p.d,b=Math.exp(-1.9*dt);p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.vx*=b;p.vz*=b;const s=p.s*mix(.13,.52,Math.sqrt(cl(u,0,1)));AT.k.setX(n,.62*sst(0,.12,u)*(1-sst(.35,1,u)));AT.m.setMatrixAt(n++,_m.compose(_v.set(p.x,p.y,p.z),_q.identity(),_s.set(s,s,s)))}
  AT.m.count=n;AT.m.visible=n>0;if(n){AT.m.instanceMatrix.needsUpdate=AT.k.needsUpdate=true;AT.m.material.uniforms.uL.value=1-.8*(K.ENV.night||0)}}

 /* ---------- 5 · HEINZ' KATZE ----------
    Ist Heinz unterwegs, sitzt sie auf der Fensterbank und wartet. Kommt er heim, springt sie runter, läuft ihm entgegen und geht mit hinein. */
 const KZ={da:0,ph:'weg',t:0,x:0,z:0,y:0,yaw:0,kopf:0,gr:0,G:null,na:2,zi:0,lz:3};
 // Ein roter Tiger mit weißer Brust: sitzend und laufend je ein Netz mit Knochen für Kopf, Lider, Beine und Schwanz (klein.js)
 function katzeBau(){const g=new THREE.Group(),S=KLEIN.kater('sitz'),L=KLEIN.kater('lauf');g.add(S,L);g.visible=false;K.W.scene.add(g);Object.assign(KZ,{G:g,S,L,s:S.B,l:L.B,be:['VL','VR','HL','HR'].map(n=>[L.B[n],L.B[n+'2']])})}
 const BANK=[51.3,1.462,-3.3],TUER=[47.35,-2.55],UNTEN=[51.0,-1.9];
 function katze(dt,area,t){if(area!=='hof'){if(KZ.G)KZ.G.visible=false;if(KZ.ph!=='bank')KZ.ph='weg';return}if(!KZ.G)katzeBau();
  const w=CORE.weather(t.dayIndex,t.h),nass=['regen','gewitter','hagel'].includes(w);let p=null;try{p=GAME.npcPlan('heinz',t)}catch(e){}const heim=!p||p.act==='weg'&&(p.spot==='tuer_heinz'||!p.spot&&Math.hypot((p.x||0)-47.6,(p.z||0)+2.2)<3),N=CHARS.npcs.find(q=>q.id==='heinz'),hm=N&&N.H.grp.visible&&N.H.m.area==='hof'?N.H.m:null;
  const nah=hm?Math.hypot(hm.x-TUER[0],hm.z-TUER[1]):99,soll=ZWANG.kater>uhr||!heim&&!nass&&t.h>=6&&t.h<22.5;KZ.t+=dt;
  const P=KZ,lauf=(x,z,v)=>{const d=Math.hypot(x-P.x,z-P.z);if(d<.06)return true;const s=Math.min(d,v*dt);P.x+=(x-P.x)/d*s;P.z+=(z-P.z)/d*s;P.yaw+=wi(Math.atan2(x-P.x,z-P.z)-P.yaw)*Math.min(1,dt*10);P.g=(P.g||0)+s*9.5;return false},neu=ph=>{P.ph=ph;P.t=0};
  switch(P.ph){
   case'weg':P.da=0;if(soll){if(!P.erst){P.erst=1;P.x=BANK[0];P.z=BANK[2]+.02;P.y=BANK[1]+.01;P.yaw=.15;P.da=1;neu('bank')}else if(P.t>9){P.x=TUER[0];P.z=TUER[1];P.y=0;P.yaw=0;P.da=1;neu('raus')}}else P.erst=1;break;   // beim ersten Blick sitzt sie schon da
   case'raus':if(lauf(UNTEN[0],UNTEN[1],1.7))neu('hoch');break;
   case'hoch':case'runter':{const auf=P.ph==='hoch',d=.55,u=cl((P.t-.35)/d,0,1),a=auf?UNTEN:[BANK[0],BANK[2]+.02],b=auf?[BANK[0],BANK[2]+.02]:UNTEN;P.duck=P.t<.35?sst(0,.3,P.t):0;P.yaw+=wi(Math.atan2(b[0]-a[0],b[1]-a[1])-P.yaw)*Math.min(1,dt*12);P.x=mix(a[0],b[0],u);P.z=mix(a[1],b[1],u);const h=BANK[1]+.01;P.y=auf?h*(1-(1-u)*(1-u))+.35*Math.sin(u*PI)*(1-u*.4):h*(1-u*u)+.22*Math.sin(u*PI);if(u>=1){P.y=auf?h:0;neu(auf?'bank':'gruss')}break}
   case'bank':P.yaw+=wi(.15-P.yaw)*Math.min(1,dt*6);if(!soll&&P.t>1.2||hm&&heim&&nah<9)neu('runter');break;
   case'gruss':{if(hm&&nah>1.1&&P.t<14){const x=hm.x+Math.cos(hm.yaw)*.62,z=hm.z-Math.sin(hm.yaw)*.62;if(Math.hypot(x-P.x,z-P.z)>.25)lauf(x,z,2.1);else P.yaw+=wi(hm.yaw-P.yaw)*Math.min(1,dt*4)}else if(lauf(TUER[0],TUER[1],1.8)&&!(hm&&nah<2.6)){P.da=0;neu('weg')}break}}
  P.gr=mix(P.gr,P.da,Math.min(1,dt*9));P.G.visible=P.gr>.03;if(!P.G.visible)return;P.G.position.set(P.x,P.y,P.z);P.G.rotation.y=P.yaw;P.G.scale.setScalar(1.28*P.gr);P.lz-=dt;if(P.lz<-.16)P.lz=rr(2.4,6);const li=(P.pu>0&&P.ph==='bank'?1:P.lz<0?1-Math.abs(P.lz+.08)/.08:0)*1.0;for(const B of[P.s,P.l])B.lidL.rotation.x=B.lidR.rotation.x=li;const sitzt=P.ph==='bank';P.S.visible=sitzt;P.L.visible=!sitzt;
  if(sitzt){P.na-=dt;if(P.na<=0){P.na=rr(2.2,5.5);P.zi=rr(-.9,.9);P.pu=Math.random()<.25?2.4:0}P.pu=Math.max(0,(P.pu||0)-dt);let z=P.zi,nk=0;const a=CHARS._tun.AV.H.m;if(hm&&Math.hypot(hm.x-P.x,hm.z-P.z)<13)z=cl(wi(Math.atan2(hm.x-P.x,hm.z-P.z)-P.yaw),-1.25,1.25);else if(a.area==='hof'&&Math.hypot(a.x-P.x,a.z-P.z)<4.5){z=cl(wi(Math.atan2(a.x-P.x,a.z-P.z)-P.yaw),-1.2,1.2);nk=.22}else if(P.pu>0){z=.5;nk=.55+.12*Math.sin(uhr*9)}   // guckt nach Heinz, nach dir, oder putzt sich
   P.kopf+=(z-P.kopf)*Math.min(1,dt*3.4);P.nk=mix(P.nk||0,nk,Math.min(1,dt*4));const B=P.s,zu=Math.max(0,Math.sin(uhr*.9+1))**14;B.head.rotation.set(P.nk+.03*Math.sin(uhr*2.2),P.kopf*.85,.07*Math.sin(uhr*.7)-.1*P.kopf);B.leib.rotation.y=P.kopf*.1;B.ohrL.rotation.z=-.22*zu;B.ohrR.rotation.z=.22*Math.max(0,Math.sin(uhr*.7+4))**18;const wa=.5+.5*Math.sin(uhr*.55);B.s1.rotation.y=.16*Math.sin(uhr*1.5)*wa;B.s2.rotation.y=.5*Math.sin(uhr*1.5-.7)*wa+.1*Math.sin(uhr*4.1);B.s2.rotation.x=-.35*Math.max(0,Math.sin(uhr*1.5-.7))*wa;B.leib.scale.set(1,1+.012*Math.sin(uhr*2.2),1)}
  else{const g=P.g||0,l=P.ph==='hoch'||P.ph==='runter'?0:1,sp=P.ph==='hoch'||P.ph==='runter'?Math.sin(cl((P.t-.35)/.55,0,1)*PI):0;const B=P.l,ruht=l&&g===P.g0;P.g0=g;P.la=mix(P.la||0,ruht?0:l,Math.min(1,dt*10));P.be.forEach(([o,u],i)=>{const h=i>1,p=g+[0,PI,PI*1.15,PI*.15][i],s=Math.sin(p),c=Math.max(0,Math.cos(p));o.rotation.x=P.la*(.5*s-(h?.08:-.05))+sp*(h?.95:-1);u.rotation.x=P.la*(h?.75*c+.1:-.95*c)+sp*(h?-.2:.35)+(P.duck||0)*(h?-.3:.4)});B.leib.position.y=B.leib.w[1]/2.4+P.la*.008*Math.abs(Math.sin(g))-.05*(P.duck||0);B.leib.rotation.set(P.ph==='hoch'?-.5*sp:P.ph==='runter'?.45*sp:0,0,P.la*.05*Math.sin(g));B.s1.rotation.set(.12*Math.sin(g*.5)-.5*sp,.18*Math.sin(uhr*1.7),0);B.s2.rotation.set(-.6*sp,.22*Math.sin(uhr*1.7-.6),0);B.s3.rotation.set(.18*Math.sin(uhr*2.1),.3*Math.sin(uhr*1.7-1.2),0);B.head.rotation.set((P.ph==='hoch'?-.3:P.ph==='runter'?.35:0)*(sp+(P.duck||0))-.02,.06*Math.sin(g*.5),0)}}

 /* ---------- 6 · WILLI VERLIERT ETWAS ----------
    Auf dem Heimweg kullert ihm ein Apfel (eine Kartoffel, eine Nuss) aus der Kiste. Er merkt es, dreht um, bückt sich und legt ihn zurück. Aufgerufen von tun.js, solange er eine Kiste trägt. */
 const ROLLT={apfel:['einen Apfel',.054],kartoffel:['eine Kartoffel',.05],haselnuss:['eine Haselnuss',.032],kirschen:['eine Kirsche',.03],pilze:['einen Pilz',.045],ei:0,trueffel:['einen Trüffel',.046]},AP={A:null,n:0};
 const APSAGT=['Hiergeblieben!','Du kommst schön mit nach Hause.','Hab ich doch gleich gemerkt. Fast.','Weit kommste nich, Freundchen.'];
 function apfel(A,H,dt,p,act){if(A.id!=='jupp'||!an()||A.karre||!A.inh)return 0;const m=H.m;
  if(A.apf==null){const k=Object.keys(A.inh).find(q=>ROLLT[q]);A.apf=k&&(ZWANG.apfel||Math.random()<.65)?k:'';ZWANG.apfel=0;A.weit=0;A.lx=m.x;A.lz=m.z}
  if(!A.apf)return 0;const k=A.apf,r=ROLLT[k][1];
  if(A.ph==='weg'&&!A.apT){A.weit+=Math.hypot(m.x-A.lx,m.z-A.lz);A.lx=m.x;A.lz=m.z;if(A.weit<4.2||!m.moving)return 0;const b=new K.Bd(false);W[k].f(b,0,-.045,0,0);const g=b.geo();if(!AP.m)AP.m=netz(g,K.W.mats.base);else{AP.m.geometry.dispose();AP.m.geometry=g}AP.m.castShadow=true;AP.m.visible=true;AP.n=0;
   const c=Math.cos(m.yaw),q=Math.sin(m.yaw),s=Math.abs(q)<.35?(Math.random()<.5?-1:1):-Math.sign(q),w=Math.abs(q)<.35?1.55:.8;   // zur Kamera hin, dort sieht man ihn
   Object.assign(AP,{x:p[0]+c*.2*s,y:p[1]+.3,z:p[2]-q*.2*s,vx:c*w*s+q*.7,vy:1.1,vz:-q*w*s+c*.7,r,rx:0,k,lag:0,im:0});A.apT=.001;A.voll=A.inh;A.inh={...A.inh,[k]:A.inh[k]-1||0};if(!A.inh[k])delete A.inh[k];if(!Object.keys(A.inh).length)A.inh={...A.voll}}
  if(!A.apT)return 0;A.apT+=dt;
  if(!AP.im){AP.vy-=9*dt;AP.x+=AP.vx*dt;AP.y+=AP.vy*dt;AP.z+=AP.vz*dt;const bo=AP.r*1.85;if(AP.y<bo){AP.y=bo;if(AP.vy<-1.2){AP.vy*=-.38;AP.vx*=.8;AP.vz*=.8}else AP.vy=0;const f=Math.exp(-1.7*dt);AP.vx*=f;AP.vz*=f}AP.rx+=Math.hypot(AP.vx,AP.vz)*dt/AP.r;AP.m.position.set(AP.x,AP.y,AP.z);AP.m.scale.setScalar(1+.85*sst(0,.4,A.apT));AP.m.rotation.set(0,Math.atan2(AP.vx,AP.vz),0);AP.m.rotateX(AP.rx)}
  if(A.ph==='weg'&&A.apT>1.75&&!A.apH){A.apH=1;const d=Math.hypot(m.x-AP.x,m.z-AP.z)||1;const vo=[AP.x+.08,AP.z-.52],fr=!WORLD.isBlocked('hof',vo[0],vo[1]);GAME.kisteFund('jupp',fr?vo[0]:AP.x+(m.x-AP.x)/d*.5,fr?vo[1]:AP.z+(m.z-AP.z)/d*.5,[AP.x,AP.z],'Hat '+ROLLT[k][0]+' verloren');return 1}
  return 0}
 // gebückt neben dem Apfel: greifen, in die Kiste legen. t = Zeit seit der Ankunft. Gibt [Ort der Hand, Gewicht] zurück
 function heben(A,t,p){if(t<.62){return[[AP.x,AP.y+.02,AP.z],sst(.1,.5,t)]}AP.im=1;const u=sst(.75,1.3,t),x=mix(AP.x,p[0],u),y=mix(AP.y,p[1]+.3,u)+.12*Math.sin(u*PI),z=mix(AP.z,p[2],u);AP.m.position.set(x,y,z);if(t>1.32){AP.m.visible=false;A.inh=A.voll}return[[x,y+.02,z],1-sst(1.3,1.55,t)]}
 const heimSatz=()=>APSAGT[Math.floor(Math.random()*APSAGT.length)];

 /* ---------- 7 · WILLIS SPATZEN ----------
    Er füttert sie, sie merken es sich: Wo er am Tag draußen geht, hüpfen fünf Spatzen hinterher. Bleibt er stehen, picken sie um ihn herum. Kommt ihnen jemand zu nah, flattern sie ein Stück weiter.
    Bist du in der Nähe, erklärt er es in einer kurzen Sprechblase: beim ersten Mal sicher, danach höchstens alle zwei Tage (Bastian, 26.12.2026). */
 const WORT=['Nich drängeln, is für alle wat da.','Der Dicke da hinten kriegt immer dat meiste.','Guckt nich so. Dat Brot is alle.','Fünf Stück, und pünktlicher als der Bus.'];
 function wort(N,t,n){const S=GAME.S,m=N.H.m,a=CHARS._tun.AV.H.m;if(!S||n<4||N.gast||a.area!==m.area||Math.hypot(a.x-m.x,a.z-m.z)>9||GAME.tut()||t.dayIndex<(S.spatz||0))return;const A=GAME.abholer&&GAME.abholer();if(A&&A.id==='jupp'&&(A.oben||A.karre))return;
  const x=S.spatz?WORT[t.dayIndex%WORT.length]:'Die Spatzen? Die kriegen jeden Tag Brot von mir. Getz laufen se mir überall nach.';if(!GAME.nachbarSagt('jupp',x))return;S.spatz=t.dayIndex+2;N.hold=Math.max(N.hold,4.2);N.holdYaw=Math.atan2(a.x-m.x,a.z-m.z);N.talk=4;N.camLook=false}
 const NZ=5,SZ={L:[],b:null,f:null,h:null,wer:null,streu:0};
 function spatzBau(){const mk=t=>{const m=new THREE.InstancedMesh(KLEIN.spatz(t),KLEIN.stoff(),NZ);m.frustumCulled=false;m.raycast=()=>{};m.castShadow=m.receiveShadow=true;m.count=0;K.W.scene.add(m);return m};
  SZ.b=mk('leib');SZ.r=mk('rumpf');SZ.h=mk('kopf');SZ.fl=mk('flL');SZ.fr=mk('flR');
  for(let i=0;i<NZ;i++)SZ.L.push({da:0,x:0,y:0,z:0,yaw:0,ph:'weg',t:rr(0,1),w:rr(.1,.9),p:rr(0,6),pick:0,fl:0,gr:rr(.92,1.1)})}
 function spatzen(dt,area,t){const ich=ZWANG.spatzen>uhr,N=ich?{H:CHARS._tun.AV.H}:CHARS.npcs.find(q=>q.id==='jupp'),H=N&&N.H,wet=CORE.weather(t.dayIndex,t.h),gut=H&&H.grp.visible&&H.m.area===area&&t.h>=6.5&&t.h<20&&(K.ENV.night||0)<.5&&!['regen','gewitter','hagel'].includes(wet);if(!SZ.b){if(!gut)return;spatzBau()}
  const m=H&&H.m,st=gut&&!m.moving,fuett=st&&/Spatzen/.test((N.plan||{}).label||''),L=SZ.L;if(area!==SZ.area){SZ.area=area;for(const s of L){s.ph='weg';s.da=0;s.t=0}}
  if(fuett){SZ.streu-=dt;if(SZ.streu<=0){SZ.streu=rr(1.8,3.4);for(let i=0;i<5;i++)CHARS._tun.kruemel(m.x+Math.sin(m.yaw)*.4,1.1,m.z+Math.cos(m.yaw)*.4,Math.sin(m.yaw)*rr(.4,1.3)+rr(-.4,.4),rr(.3,1),Math.cos(m.yaw)*rr(.4,1.3)+rr(-.4,.4),rr(.025,.04),BROT,1.6,0)}}
  const leute=ich?[]:[CHARS._tun.AV.H.m];if(!CHARS._tun.DOG.weg&&CHARS._tun.DOG.H)leute.push(CHARS._tun.DOG.H.m);
  // Platz: beim Gehen hinter ihm her, im Stehen um ihn herum
  const platz=(s,i)=>{if(st){const a=m.yaw+rr(-1.9,1.9),r=rr(.75,1.9);return[m.x+Math.sin(a)*r,m.z+Math.cos(a)*r]}const c=Math.cos(m.yaw),q=Math.sin(m.yaw),h=.95+i*.36,b=(i%2?.34:-.3)+rr(-.12,.12);return[m.x-q*h+c*b,m.z-c*h-q*b]};
  let n=0,ns=0,nf=0;L.forEach((s,i)=>{s.t+=dt;
   if(s.ph==='weg'){if(!gut||s.t<1+i*.35)return;const a=rr(0,TAU);s.x=m.x+Math.sin(a)*7;s.z=m.z+Math.cos(a)*7;s.y=4.5;s.da=1;flieg(s,platz(s,i));}
   else if(!gut&&s.ph!=='ab'){if(s.t>rr(.6,3)){s.ph='ab';s.t=0;s.yaw=rr(0,TAU);s.v=rr(2.6,3.4)}}
   if(s.ph==='flug'){const u=cl(s.t/s.d,0,1),e=u*u*(3-2*u);if(gut&&u<.75){s.b[0]+=(m.moving?Math.sin(m.yaw)*m.v*dt:0);s.b[1]+=(m.moving?Math.cos(m.yaw)*m.v*dt:0)}s.x=mix(s.a[0],s.b[0],e);s.z=mix(s.a[1],s.b[1],e);s.y=mix(s.a[2],0,e)+s.hoch*Math.sin(u*PI);s.fl=1;s.yaw+=wi(Math.atan2(s.b[0]-s.a[0],s.b[1]-s.a[1])-s.yaw)*Math.min(1,dt*10);if(u>=1){s.ph='boden';s.t=0;s.y=0;s.w=rr(.1,.5)}}
   else if(s.ph==='ab'){s.fl=1;s.x+=Math.sin(s.yaw)*s.v*dt;s.z+=Math.cos(s.yaw)*s.v*dt;s.y+=2.4*dt;if(s.y>6){s.ph='weg';s.da=0;s.t=0;return}}
   else if(s.ph==='hops'){const u=cl(s.t/.17,0,1);s.x=mix(s.a[0],s.b[0],u);s.z=mix(s.a[1],s.b[1],u);s.y=.075*Math.sin(u*PI);if(u>=1){s.ph='boden';s.t=0;s.y=0;s.w=m&&m.moving?rr(.02,.09):rr(.1,.7)}}
   else if(s.ph==='boden'){s.fl=Math.max(0,s.fl-dt*6);let weg=null;for(const q of leute)if(q.area===area&&q.moving&&Math.hypot(q.x-s.x,q.z-s.z)<1.15)weg=q;
    if(weg&&gut){const a=Math.atan2(s.x-weg.x,s.z-weg.z)+rr(-.5,.5);flieg(s,[s.x+Math.sin(a)*2.2,s.z+Math.cos(a)*2.2])}
    else if(gut&&s.t>s.w){const d=Math.hypot(m.x-s.x,m.z-s.z);if(!s.z1||s.zt!==st||rr(0,1)<.12){s.z1=platz(s,i);s.zt=st}if(!st)s.z1=platz(s,i);const dx=s.z1[0]-s.x,dz=s.z1[1]-s.z,e=Math.hypot(dx,dz);
     if(d>3.4||e>2.4)flieg(s,s.z1);else if(e>.16){const w=Math.atan2(dx,dz)+rr(-.25,.25),g=Math.min(e,rr(.17,st?.24:.34));s.yaw+=wi(w-s.yaw);s.a=[s.x,s.z];s.b=[s.x+Math.sin(w)*g,s.z+Math.cos(w)*g];s.ph='hops';s.t=0}else{s.w=rr(.5,1.6);s.t=0;s.pick=.85;s.z1=rr(0,1)<.5?null:s.z1}}}
   s.pick=Math.max(0,(s.pick||0)-dt);const pk=s.ph==='boden'&&s.pick>0?Math.max(0,Math.sin(s.pick*15))*1:0,gr=1.35*s.gr;if(s.gu==null||s.t>s.gn){s.gu=rr(-.8,.8);s.gn=s.t+rr(.4,1.2)}if(s.t<.02)s.gn=.4;
   const fg=s.fl>.35,hu=s.ph==='hops'?Math.sin(cl(s.t/.17,0,1)*PI):0;
   _q.setFromEuler(_e.set(pk*.8-(s.ph==='flug'?.12:0)-.16*hu,s.yaw,0,'YXZ'));_m.compose(_v.set(s.x,s.y+.004*Math.abs(Math.sin(uhr*3+s.p)),s.z),_q,_s.set(gr*(1-.04*hu),gr*(1+.05*hu),gr));if(fg)SZ.r.setMatrixAt(nf,_m);else SZ.b.setMatrixAt(ns++,_m);
   MK.compose(_v.set(0,.122,.05),_q.setFromEuler(_e.set(pk*.55+.16*hu,s.ph==='boden'&&!pk?s.gu:0,s.ph==='boden'&&!pk?.22*s.gu:0,'YXZ')),_s.set(1,1,1)).premultiply(_m);SZ.h.setMatrixAt(n,MK);n++;
   if(fg){const a=.18+1.05*Math.sin(uhr*46+s.p);for(const q of[1,-1]){MK.compose(_v.set(q*.03,.112,.012),_q.setFromEuler(_e.set(-.1-.25*Math.cos(uhr*46+s.p),0,q*a,'ZYX')),_s.set(1.12,1,1.12)).premultiply(_m);(q>0?SZ.fl:SZ.fr).setMatrixAt(nf,MK)}nf++}});
  for(const[q,k]of[[SZ.b,ns],[SZ.r,nf],[SZ.h,n],[SZ.fl,nf],[SZ.fr,nf]]){q.count=k;q.visible=k>0;if(k)q.instanceMatrix.needsUpdate=true}
  if(!ich&&gut&&L.filter(s=>s.ph==='boden'||s.ph==='hops').length>3)wort(N,t,n)}
 const MK=new THREE.Matrix4(),BROT=new THREE.Color('#e9cf9c');
 function flieg(s,b){s.a=[s.x,s.z,s.y];s.b=[b[0],b[1]];const d=Math.hypot(b[0]-s.x,b[1]-s.z);s.d=cl(d/3.4,.35,2.4);s.hoch=cl(d*.22,.25,.9);s.ph='flug';s.t=0;s.z1=null}

 /* ---------- RAHMEN ---------- */
 // Testhof: sofort zeigen. Der Kater bleibt eine Minute sitzen, die Spatzen folgen eine Minute lang der eigenen Figur
 const ZWANG={apfel:0,kater:0,spatzen:0};
 function zeig(v){if(v==='apfel'){ZWANG.apfel=1;return{}}ZWANG[v]=uhr+60;if(v==='kater'){Object.assign(KZ,{ph:'bank',t:0,x:BANK[0],z:BANK[2]+.02,y:BANK[1]+.01,yaw:.15,da:1,erst:1});return{x:BANK[0],z:BANK[2]+3,msg:'Da sitzt er und wartet auf Heinz.'}}const m=CHARS._tun.AV.H.m;return{x:m.x,z:m.z,msg:'Eine Minute lang hüpfen dir Willis Spatzen hinterher. Lauf ein Stück.'}}
 function welt(kit){K=kit;C=kit.C}
 let fehler=0;
 function update(dt,area){if(!K||!CHARS.npcs.length)return;uhr+=dt;const t=CORE.time();for(const f of an()?[fenster,spuren,atem,katze,spatzen]:[fenster,spuren,atem])try{f(Math.min(dt,.05),area,t)}catch(e){if(!fehler++)console.error('LIEBE',e)}}
 return{welt,update,zeig,kiste,rad,apfel,heben,heimSatz,_dbg:{KZ,SZ,SP,AT,FE,AP,W,los,fuelle,hauch}}})();
