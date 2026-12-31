/* ===== SORTEN: Jahreszeiten für die Felder und drei neue Feldfrüchte (seit 26.12.2026 in allen Versionen, Zwiebeln und Erdbeeren erst im Testhof und in der Probe) =====
   Bastian: „wenn es Sachen gibt die in der nächsten Jahreszeit nicht wachsen kann soll es eingehen“, „IMMER eigene Animationen“, „Hau mal was raus“.
   daten()  neue Sorten und wann was wächst (crop.wann, ohne wann = das ganze Jahr)
   geo()    Pflanzen in drei Stufen · welk() macht aus jeder Pflanze ihre vertrocknete Fassung, darum behält jede ihre eigene Form
   ernte()  eigene Ernten für ernte.js: Zwiebeln am Kraut ziehen und zum Zopf binden, Erdbeeren im Hocken pflücken, Kürbisse mit beiden Armen in die Schubkarre,
            Verwelktes mit der Harke zusammenziehen
   Wann etwas eingeht, steht in game.js (S.obj[id].we = Zeitpunkt, .welk = so weit war die Pflanze). */
const SORTEN=(()=>{
 const PI=Math.PI,TAU=PI*2,GA=2.39996,cl=(v,a,b)=>v<a?a:v>b?b:v,mix=(a,b,t)=>a+(b-a)*t,sst=(a,b,t)=>{t=cl((t-a)/(b-a),0,1);return t*t*(3-2*t)},zf=i=>(i*.618)%1;
 const NEU=['zwiebel','erdbeere','kuerbis'];   // Porree: porree.js
 const WANN={mais:['fruehling','sommer','herbst'],kartoffel:['fruehling','sommer','herbst'],gruenkohl:['herbst','winter'],zwiebel:['fruehling','sommer','herbst'],erdbeere:['fruehling','sommer'],kuerbis:['herbst']};
 const JZ=['fruehling','sommer','herbst','winter'],NAME={fruehling:'Frühling',sommer:'Sommer',herbst:'Herbst',winter:'Winter'};
 const wort=w=>!w?'Das ganze Jahr':w.length===1?'Nur im '+NAME[w[0]]:w.length===2?NAME[w[0]]+' und '+NAME[w[1]]:NAME[w[0]]+' bis '+NAME[w[w.length-1]];
 // neu = welche der drei neuen Sorten dabei sind: normales Spiel nur Kürbis, Testhof und Probe alle
 function daten(D,neu=NEU){if(D.crops.kuerbis)return;
  Object.assign(D.items,{zwiebel:{name:'Zwiebeln',one:'Zwiebel',many:'Zwiebeln',price:[8,11],xp:3,art:'die',src:'Feld'},erdbeere:{name:'Erdbeeren',one:'Erdbeere',many:'Erdbeeren',price:[9,13],xp:3,art:'die',src:'Feld'},kuerbis:{name:'Kürbis',one:'Kürbis',many:'Kürbisse',price:[14,20],xp:4,art:'der',src:'Feld'}});
  Object.assign(D.crops,{
   zwiebel:{item:'zwiebel',title:'Zwiebelfeld',seed:7,lv:12,grow:420,yield:3,energy:1,xp:7,stages:['Frisch gesteckt','Die Zwiebeln treiben Röhren','Die Zwiebeln werden dick'],ripe:'Das Laub knickt um, die Zwiebeln sind reif',color:0xd98a3d},
   erdbeere:{item:'erdbeere',title:'Erdbeerbeet',seed:9,lv:14,grow:480,yield:3,energy:1,xp:8,stages:['Frisch gepflanzt','Die Erdbeeren blühen','Die ersten Früchte werden rot'],ripe:'Die Erdbeeren sind reif',color:0xd8322f},
   kuerbis:{item:'kuerbis',title:'Kürbisfeld',seed:12,lv:16,grow:720,yield:3,energy:2,xp:10,stages:['Frisch eingesät','Die Ranken laufen übers Beet','Die Kürbisse werden rund'],ripe:'Die Kürbisse sind reif',color:0xe8791e}});
  for(const k in WANN)if(D.crops[k])D.crops[k].wann=WANN[k];D.crops.gruenkohl.frost=1;   // im Winter eins mehr, nach Frost schmeckt er besser
  for(const k of NEU)if(!neu.includes(k)){delete D.items[k];delete D.crops[k]}
  D.order.splice(D.order.indexOf('gruenkohl')+1,0,...neu);Object.assign(D.orderQty,{zwiebel:[2,4],erdbeere:[2,5],kuerbis:[1,2]});
  for(const[f,k,n]of[['jupp','zwiebel',3],['heinz','zwiebel',2],['aenne','erdbeere',3],['marlies','erdbeere',3],['marlies','kuerbis',2],['jupp','kuerbis',2],['heinz','kuerbis',1]])if(neu.includes(k)&&D.orderWants[f])D.orderWants[f][k]=n}
 let K=null;

 /* ---------- PFLANZEN ---------- */
 const V=(x,y,z)=>new THREE.Vector3(x,y,z);
 // Blatt mit drei Teilen wie bei der Erdbeere, am Ende eines Stiels
 function drei(L,p,a,l,t,w=.42,neig=-.1){const o=V(0,1,0);for(const[da,s]of[[0,1],[1.15,.86],[-1.15,.86]]){const d=V(Math.cos(a+da),neig,Math.sin(a+da)).normalize();L.push([p.clone(),d,o,l*s,l*w*s,t*(da?.94:1.06)])}}
 /* Blatt als kleine Fläche: rundlich, gezähnter Rand, in der Mitte gefaltet, zur Spitze hängend. Mittelrippe und Rand sind heller.
    o = Ansatz, a = Richtung, l/w = Länge und Breite, st = Steigung am Ansatz, hg = wie stark es hängt */
 function blattF(b,C,o,a,l,w,t,st=.25,hg=.55,zahn=.16){const n=7,P=[],I=[],H=[],c=Math.cos(a),s=Math.sin(a);for(let i=0;i<=n;i++){const u=i/n,x=u*l,y=st*x-hg*l*u*u*.8,br=w*Math.pow(Math.sin(PI*Math.min(1,Math.pow(u,.82)*.94+.06)),.75)*(1-zahn*(i%2))*(i===n?.12:1);for(let v=-2;v<=2;v++){const q=v/2*br,z=(1-Math.abs(v)/2);P.push(o.x+c*x-s*q,o.y+y-(z*z)*w*.16+(Math.abs(v)===2?-.02*w:0),o.z+s*x+c*q);H.push(v===0?1.34:Math.abs(v)===2?1.2:.86+.1*((i+v)&1))}}
  for(let i=0;i<n;i++)for(let v=0;v<4;v++){const p=i*5+v,q=p+5;I.push(p,p+1,q,q,p+1,q+1)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();const N=g.attributes.normal;for(let i=0;i<N.count;i++)if(N.getY(i)<0)N.setXYZ(i,-N.getX(i),-N.getY(i),-N.getZ(i));
  if(new THREE.Vector3().crossVectors(new THREE.Vector3(P[3]-P[0],P[4]-P[1],P[5]-P[2]),new THREE.Vector3(P[15]-P[0],P[16]-P[1],P[17]-P[2])).y<0){for(let i=0;i<I.length;i+=3){const k=I[i+1];I[i+1]=I[i+2];I[i+2]=k}g.setIndex(I)}
  b.g(g,C.wh,0,0,0,0,0,0,1,1,1,t);const k=b.list[b.list.length-1].attributes.color.array;for(let i=0;i<I.length;i++)for(let e=0;e<3;e++)k[i*3+e]*=H[I[i]]}
 // Zwiebel: golden oder rot, mit Streifen in der Schale, hellem Hals und einem losen Stück Schale
 function knolleZ(b,C,x,y,z,r,t=1,kipp=0,rot=0){const S=rot?[.36,.045,.13]:[.8,.36,.06],D=rot?[.13,.012,.05]:[.4,.13,.02],P=[[0,-.98],[.34,-.93],[.76,-.62],[1.0,-.1],[.97,.24],[.7,.62],[.36,.9],[.17,1.1],[.12,1.34]].map(([u,v])=>new THREE.Vector2(u*r,v*r));
  let g=new THREE.LatheGeometry(P,20);b.g(g,C.wh,x,y,z,kipp,0,kipp*.6,1,.92,1,[1,1,1]);const c=b.list[b.list.length-1].attributes.color.array,q=g.attributes.position,I=g.index.array;
  for(let i=0;i<I.length;i++){const v=I[i],Y=q.getY(v)/r,a=Math.atan2(q.getZ(v),q.getX(v)),st=.5+.5*Math.sin(a*10),h=cl((Y+1)/2.1,0,1),hal=sst(.78,1.2,Y);for(let e=0;e<3;e++){const k=mix(D[e],S[e],.35+.65*st)*(.74+.42*h);c[i*3+e]=mix(k,[.9,.78,.46][e],hal*.75)*t}}
  for(let i=0;i<7;i++)b.cylC(.002,.004,r*.42,C.wh,x+Math.cos(i*.9)*r*.12,y-r*1.02,z+Math.sin(i*.9)*r*.12,Math.sin(i*.9)*.6,0,-Math.cos(i*.9)*.6,3,[.8,.68,.46])}
 // Kürbis mit Rippen: Halbmesser schwankt mit dem Winkel, oben und unten eingezogen
 function kuerbisF(b,C,x,y,z,r,t=[1.0,.36,.05],ohneStiel){const n=44,m=16,P=[],I=[],H=[];for(let j=0;j<=m;j++){const v=j/m*PI,sv=Math.sin(v);for(let i=0;i<=n;i++){const a=i/n*TAU,ri=Math.abs(Math.sin(a*4.5)),k=(.87+.13*Math.pow(ri,.55))*Math.pow(sv,.82),e=Math.cos(v);P.push(Math.cos(a)*k*r,(e*.78-.2*Math.pow(1-sv,3)*Math.sign(e))*r,Math.sin(a)*k*r);H.push((.62+.42*Math.pow(ri,.7))*(.9+.14*e))}}
  for(let j=0;j<m;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i,c=a+n+1;I.push(a,a+1,c,c,a+1,c+1)}
  let g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();b.g(g,C.wh,x,y,z,0,0,0,1,1,1,t);const c=b.list[b.list.length-1].attributes.color.array;for(let i=0;i<I.length;i++)for(let k=0;k<3;k++)c[i*3+k]*=H[I[i]];
  if(!ohneStiel){K.ast(b,[[x,y+r*.5,z],[x+r*.04,y+r*.78,z],[x+r*.2,y+r*1.0,z+r*.06]],r*.13,r*.085,C.wh,[.36,.44,.13],7);b.cylC(r*.1,r*.1,.012,C.wh,x+r*.205,y+r*1.0,z+r*.062,0,0,-.8,8,[.75,.78,.45])}}
 function geo(kit,k,st){K=kit;if(k==='porree')return PORREE.geo(kit,st);const C=K.C,B=new K.Bd(),reif=st===2,L=[],soil=[.98,.96,.94];
  if(k==='zwiebel'){B.orb(.3,C.so,0,-.05,0,1.2,.44,1.1,soil,12);
   /* Drei dicht beieinander: zwei goldene, eine rote. Die Knollen schieben sich aus der Erde, reif liegt das Laub gelb zur Seite.
      In der zweiten Stufe trägt eine die weiße Blütenkugel */
   const N=st?[[-.13,.06,1,0,.3],[.15,.09,.86,1,2.2],[.02,-.17,.74,0,4.4]]:[[-.12,.05,1,0,.3],[.13,.07,.85,1,2.4],[.02,-.13,.8,0,4.5]],R=[0,.088,.158][st],H=[.36,.66,.5][st];
   N.forEach(([x,z,q,rot,dr],m)=>{const r=R*q,y=.04+r*.62,kp=st?.12*Math.sin(dr):0;if(st)knolleZ(B,C,x,y,z,r,1,kp,rot);const y0=st?y+r*1.12:.03,n=[4,5,6][st],um=reif&&m!==1;
    for(let i=0;i<n;i++){const a=i*TAU/n+dr,w=.8+.32*zf(i*3+m),h=H*q*w,c=Math.cos(a),s=Math.sin(a),t=reif?(um?[1.5,1.42,.42]:[1.02,1.4,.5]):[.5,1.2,.42],k=.9+.12*zf(i*5+m),L=[x,y0-.03,z],br=(st?.03:.018)*(.8+.3*q);let p;
     if(um){const e=dr+.35*Math.sin(i*2.1),ec=Math.cos(e),es=Math.sin(e);p=[L,[x+c*.02+ec*.05,y0+h*.34,z+s*.02+es*.05],[x+c*.04+ec*(.17+.05*w),y0+h*.3,z+s*.04+es*(.17+.05*w)],[x+c*.06+ec*(.34+.08*w),.09+.02*(i%3),z+s*.06+es*(.34+.08*w)]]}
     else p=[L,[x+c*.03,y0+h*.45,z+s*.03],[x+c*(.07+.05*w),y0+h*.86,z+s*(.07+.05*w)],[x+c*(.15+.1*w),y0+h*(i%3?.98:.8),z+s*(.15+.1*w)]];
     K.ast(B,p,br,.006,C.wh,[t[0]*.44*k,t[1]*.41*k,t[2]*.3*k],6);if(!reif||!um)K.ast(B,[p[2],[(p[2][0]+p[3][0])/2,(p[2][1]+p[3][1])/2+.004,(p[2][2]+p[3][2])/2],p[3]],br*.62,.005,C.wh,[.66*k,.72*k,.22*k],5)}
    if(st===1&&m===0){const h=H*1.12;K.ast(B,[[x,y0,z],[x+.02,y0+h*.55,z],[x,y0+h,z+.02]],.016,.012,C.wh,[.36,.6,.22],6);for(let i=0;i<26;i++){const v=1-2*(i+.5)/26,q=Math.sqrt(1-v*v),a=i*GA;B.orb(.024,C.wh,x+Math.cos(a)*q*.072,y0+h+.05+v*.068,z+.02+Math.sin(a)*q*.072,1,1,1,i%4?[1.0,.99,.94]:[.86,.95,.72],5)}}});
   return B.geo()}
  if(k==='erdbeere'){B.orb(.36,C.so,0,-.04,0,1.2,.36,1.12,soil,12);
   // Strohbett: viele dünne Halme kreuz und quer, die Früchte liegen sauber darauf
   if(st)for(let i=0;i<28;i++){const a=i*GA,q=.16+.3*Math.sqrt(zf(i*2)),w=zf(i*11+3)*PI,l=.1+.05*zf(i*3),x=Math.cos(a)*q,z=Math.sin(a)*q,y=.115-.12*Math.max(0,q-.22)+.02*zf(i*7);K.ast(B,[[x-Math.cos(w)*l,y-.012,z-Math.sin(w)*l],[x,y+.016,z],[x+Math.cos(w)*l,y-.008,z+Math.sin(w)*l]],.0095,.007,C.wh,[[.9,.68,.26],[.74,.5,.16],[.98,.8,.4]][i%3],4)}
   // Blätter immer zu dritt am langen Stiel, innen jung und hell, außen groß und dunkel
   const n=[4,7,8][st],g=[.55,.86,1][st];for(let i=0;i<n;i++){const inn=i<(st?2:1),a=i*GA+.5,q=(inn?.07:.2+.05*zf(i*2))*g,h=(inn?.33:.22+.06*zf(i*3))*g+.05,x=Math.cos(a)*q,z=Math.sin(a)*q,l=(inn?.13:.185)*g+.03,t=inn?[.3,.62,.13]:[[.13,.43,.1],[.17,.49,.11],[.11,.38,.1]][i%3];
    K.ast(B,[[Math.cos(a)*.02,.05,Math.sin(a)*.02],[x*.55,h*.8,z*.55],[x,h,z]],.011,.008,C.wh,[.5,.62,.24],5);for(const[d,s]of[[0,1],[1.25,.88],[-1.25,.88]])blattF(B,C,V(x,h,z),a+d,l*s,l*s*.47,t,inn?.5:.22,inn?.3:.62)}
   // Blüten schauen über das Laub
   const bl=reif?[[1.0,.24],[3.9,.27]]:[[.9,.25],[2.3,.3],[3.7,.24],[5.3,.3]];if(st)bl.forEach(([a,q],i)=>{const x=Math.cos(a)*q,z=Math.sin(a)*q,y=.36+.03*(i%2);K.ast(B,[[x*.3,.1,z*.3],[x*.8,y*.8,z*.8],[x,y,z]],.007,.006,C.wh,[.42,.62,.24],4);for(let u=0;u<5;u++){const w=u*1.2566+i;B.orb(.034,C.wh,x+Math.cos(w)*.036,y+.006,z+Math.sin(w)*.036,1.05,.34,1.05,[1.06,1.04,1.0],8)}B.orb(.022,C.wh,x,y+.014,z,1,.75,1,[1.1,.78,.1],8)});
   // Früchte hängen an gebogenen Stielen rundherum aus dem Laub, dazwischen eine halb reife und eine grüne
   if(reif)for(let i=0;i<9;i++){const a=i*.698+.15,q=.4+.07*zf(i*2),x=Math.cos(a)*q,z=Math.sin(a)*q,r=i%4===3?.062:.086+.014*zf(i*3),y=.12+r*.55;K.ast(B,[[x*.35,.2,z*.35],[x*.75,.3,z*.75],[x*.97,y+r*1.1,z*.97]],.007,.006,C.wh,[.45,.6,.22],4);beere(B,C,x,y,z,r,i===3?.35:1,.5*Math.sin(a),i,.5*Math.cos(a),1)}
   return B.geo()}
  // Kürbis
  B.orb(.42,C.so,0,-.03,0,1.2,.36,1.2,soil,12);const R=[.26,.62,.86][st],n=[4,9,11][st];
  if(st)for(let i=0;i<3;i++){const a=i*2.1+.5,p=[];for(let u=0;u<=5;u++){const q=u/5*R,w=a+.55*Math.sin(u*1.3+i);p.push([Math.cos(w)*q,.06+.05*Math.sin(u*2+i),Math.sin(w)*q])}K.ast(B,p,.02,.01,C.lf,[.72,.95,.42],5);const e=p[5];K.ast(B,[[e[0],e[1],e[2]],[e[0]+.05,e[1]+.1,e[2]+.03],[e[0]+.02,e[1]+.14,e[2]+.08],[e[0]-.02,e[1]+.1,e[2]+.06]],.007,.004,C.lf,[.9,1.15,.5],4)}   // Ranken mit Kringel
  for(let i=0;i<n;i++){const a=i*GA+.3,q=st?R*(.42+.5*zf(i*2)):.13,h=[.16,.27,.32][st]+.08*zf(i*3),x=Math.cos(a)*q,z=Math.sin(a)*q;K.ast(B,[[x*.7,.05,z*.7],[x*.95,h*.6,z*.95],[x,h,z]],.014,.01,C.lf,[.8,1.05,.5],5);
   // großes, fünflappiges Blatt
   const l=[.15,.24,.27][st],t=.8+.1*(i%3);for(let u=0;u<5;u++){const w=a+(u-2)*.95,d=V(Math.cos(w),-.12-.06*Math.abs(u-2),Math.sin(w)).normalize();L.push([V(x,h,z).addScaledVector(d,-.015),d,V(0,1,0),l*(1-.1*Math.abs(u-2)),l*.5,t*(u===2?1.08:.95)])}}
  K.blaetter(B,L,C.lf,reif?[.72,1.05,.4]:[.8,1.35,.5],.6);
  if(st)for(let i=0;i<(reif?1:3);i++){const a=i*2.1+1.4,q=R*.72,x=Math.cos(a)*q,z=Math.sin(a)*q,y=.3;for(let u=0;u<5;u++){const w=u*1.2566;B.g(new THREE.ConeGeometry(.035,.13,5),C.wh,x+Math.cos(w)*.045,y+.05,z+Math.sin(w)*.045,Math.sin(w)*.6,0,-Math.cos(w)*.6,1,1,.5,[1.15,.72,.06])}B.cylC(.03,.012,.08,C.lf,x,y-.03,z,0,0,0,7,[.8,1,.5])}
  if(st===1)kuerbisF(B,C,.22,.13,.16,.12,[.5,.62,.12]);
  if(reif)kuerbisF(B,C,0,.36,0,.46);
  return B.geo()}
 // Erdbeere: Kegel mit runder Spitze, helle Nüsschen, Kelch. rot < 1 = noch nicht reif
 function beere(b,C,x,y,z,r,rot=1,kipp=0,i=0,kz,klein){const P=[[0,-1.22],[.3,-1.1],[.66,-.66],[.93,-.02],[.9,.42],[.58,.74],[0,.84]].map(([u,v])=>new THREE.Vector2(u*r,v*r)),t=rot<1?[.93,.88,.5]:[1.0,.045,.05];b.g(new THREE.LatheGeometry(P,klein?10:12),C.wh,x,y,z,kipp,i,kz==null?kipp*.7:-kz,1,1,1,t);
  {const c=b.list[b.list.length-1].attributes.color.array,p=b.list[b.list.length-1].attributes.position;for(let q=0;q<p.count;q++){const h=cl((p.getY(q)-y)/r,-1,1),f=rot<1?0:sst(.35,.95,h);c[q*3]*=.9+.12*h;c[q*3+1]=mix(c[q*3+1],.3,f*.5);c[q*3+2]=mix(c[q*3+2],.12,f*.5)}}
  const ns=klein?7:14;if(r>.04)for(let q=0;q<ns;q++){const a=q*GA,v=.5-1.4*(q/ns),rr=r*(v>.05?.94:mix(.94,.36,(.05-v)/1.0));b.orb(r*.062,C.wh,x+Math.cos(a)*rr,y+v*r,z+Math.sin(a)*rr,1,1.5,1,[1.2,.9,.3],4)}
  for(let q=0;q<6;q++){const a=q*1.0472+i;b.g(new THREE.ConeGeometry(r*.25,r*.85,klein?3:4,1,true),C.wh,x+Math.cos(a)*r*.42,y+r*.86,z+Math.sin(a)*r*.42,Math.sin(a)*1.3,0,-Math.cos(a)*1.3,1,1,.45,[.24,.56,.12])}}
 const platz=(k,rnd)=>{if(k==='porree')return PORREE.platz(rnd);if(k!=='kuerbis')return null;const a=[];for(const x of[-1.35,0,1.35])for(const z of[-.98,.98])a.push([x+(rnd()-.5)*.12,z+(rnd()-.5)*.14,rnd()*6.28,.94+rnd()*.14]);return a};

 /* ---------- VERWELKT ----------
    Farbe: strohiges Braun, Helligkeit bleibt. Form: in sich zusammengesunken, zur Seite geneigt, Spitzen hängen */
 const uvVon=k=>{const b=new K.Bd(false);b.box(.1,.1,.1,k,0,0,0);const a=b.list[0].attributes.uv;return[a.getX(0),a.getY(0)]};
 function welk(kit,g0,sd=1){K=kit;const g=g0.clone(),q=g.attributes.uv,W=uvVon(K.C.wh),E=uvVon(K.C.so),p=g.attributes.position,c=g.attributes.color;let h=.01;for(let i=0;i<p.count;i++)h=Math.max(h,p.getY(i));const a=sd*2.1,dx=Math.cos(a),dz=Math.sin(a);
  for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);const u=cl(y/h,0,1),r=Math.hypot(x,z);if(y>.06){const f=u*u;x+=dx*f*h*.42;z+=dz*f*h*.42;y=.06+(y-.06)*(.66-.26*f)-Math.max(0,r-.1)*.22*u;y=Math.max(.03,y);x*=.94;z*=.94}p.setXYZ(i,x,y,z);
   if(Math.abs(q.getX(i)-E[0])+Math.abs(q.getY(i)-E[1])<1e-4)continue;   // die Erde bleibt, wie sie ist
   const l=.34*c.getX(i)+.5*c.getY(i)+.16*c.getZ(i),k=(.16+.62*Math.min(1.25,l))*(.86+.22*Math.sin(x*23+z*19+y*13)),h2=.5+.5*Math.sin(x*7+z*11+sd);q.setXY(i,W[0],W[1]);c.setXYZ(i,k*mix(.86,.72,h2),k*mix(.58,.44,h2),k*mix(.26,.18,h2))}
  p.needsUpdate=c.needsUpdate=q.needsUpdate=true;g.computeVertexNormals();return g}

 /* ---------- ERNTEN ---------- */
 function ernte(T){const REIN=T.REIN,{ART,TEILE,CAP,HY,HZ,TP,TY,TR,NP,NY,LLP,LRP,LLA,LRA,OBEN,berg,einmal,halte,gang,halt,zieh,vf,hand,greif,leg,legQ,pfl,kipp,ort,bogen,wolke,laut,F,I,rr}=T;K=T.K();
  Object.assign(CAP,{zwiebel:60,zwiebelr:24,zopfkraut:4,erdbeer:90,spanschale:2,kuerbis:14,karre:2,harke:2,haufen:3,erdblatt:24});const EISEN=[.8,.87,.93];
  Object.assign(TEILE,{
   zwiebel(b,C){knolleZ(b,C,0,0,0,.125);for(let i=0;i<5;i++){const a=i*GA,c=Math.cos(a),s=Math.sin(a);K.ast(b,[[c*.008,.14,s*.008],[c*.03,.3,s*.03],[c*.09,.46-.05*(i%2),s*.09]],.013,.005,C.lf,i%2?[1.12,1.06,.44]:[.8,1.0,.44],5)}},
   zwiebelr(b,C){knolleZ(b,C,0,0,0,.12,1,0,1);for(let i=0;i<5;i++){const a=i*GA,c=Math.cos(a),s=Math.sin(a);K.ast(b,[[c*.008,.14,s*.008],[c*.03,.3,s*.03],[c*.09,.46-.05*(i%2),s*.09]],.013,.005,C.lf,[1.1,1.04,.44],5)}},
   // geflochtenes Kraut, an dem die Zwiebeln hängen, oben eine Schlaufe
   zopfkraut(b,C){for(let q=0;q<3;q++){const p=[];for(let i=0;i<=12;i++){const u=i/12,a=u*13+q*2.094;p.push([Math.cos(a)*.03*(1-u*.4),-u*1.02,Math.sin(a*2)*.018])}K.ast(b,p,.026,.014,C.lf,[[1.15,1.05,.5],[.98,1.0,.46],[1.25,1.1,.55]][q],6)}b.g(new THREE.TorusGeometry(.06,.014,7,16),C.wd,0,.05,0,0,0,0,1,1.2,1,[1.3,1.02,.62]);b.cylC(.036,.036,.05,C.rd,0,-.02,0,0,0,0,10,1.1)},
   erdbeer(b,C){beere(b,C,0,0,0,.062,1,0,1)},
   spanschale(b,C){for(let i=0;i<4;i++){const a=i*PI/2;b.boxC(.5,.16,.018,C.wd,Math.sin(a)*.25,.1,Math.cos(a)*.25,.12*Math.cos(a),a,0,[1.3,1.06,.72],.004);b.boxC(.53,.035,.028,C.wd,Math.sin(a)*.265,.185,Math.cos(a)*.265,0,a,0,[1.12,.86,.54],.004)}b.box(.46,.02,.46,C.wd,0,.01,0,0,[1.05,.84,.56]);K.ast(b,[[0,.1,-.27],[0,.42,-.2],[0,.52,0],[0,.42,.2],[0,.1,.27]],.018,.018,C.wd,[1.15,.88,.56],7)},
   kuerbis(b,C){kuerbisF(b,C,0,0,0,.46)},
   erdblatt(b,C){b.cyl(.34,.36,.014,C.dk,0,0,0,18,[.95,.68,.5]);for(let i=0;i<8;i++){const a=i*.785;b.blob(.05,C.so,Math.cos(a)*.33,.01,Math.sin(a)*.33,1.3,.6,1,[.8,.7,.6],.3,i,1)}},
   // Schubkarre: Griffe nach −z, Rad nach +z
   karre(b,C){const h=[.72,.62,.5];b.box(.8,.05,.94,C.wd,0,.36,0,0,h,.01);for(const q of[-1,1]){b.boxC(.05,.3,1.0,C.wd,q*.44,.52,0,0,0,-q*.18,h,.01);b.boxC(.06,.06,1.75,C.wd2,q*.33,.33,-.28,-.08,0,0,[1.05,.8,.52],.02);b.cylC(.034,.034,.2,C.dk,q*.33,.41,-1.16,PI/2-.08,0,0,9,[1,.9,.9]);b.boxC(.05,.34,.05,C.wd2,q*.33,.17,-.42,0,0,-q*.12,[1,.75,.5],.01)}b.boxC(.86,.3,.05,C.wd,0,.52,.49,.22,0,0,h,.01);b.boxC(.82,.2,.05,C.wd,0,.47,-.48,-.15,0,0,h.map(v=>v*.92),.01);
    b.g(new THREE.TorusGeometry(.2,.05,9,24),C.dk,0,.25,.72,0,PI/2,0,1,1,1,[1.05,1.02,1]);b.cylC(.05,.05,.12,C.sn,0,.25,.72,0,0,PI/2,10,EISEN);for(let i=0;i<4;i++)b.boxC(.03,.36,.03,C.sn,0,.25,.72,i*PI/4,0,0,EISEN)},
   // Harke: Stiel entlang +y, Zinken unten nach +z
   harke(b,C){b.cylC(.024,.028,1.75,C.wd,0,.9,0,0,0,0,9,[1.28,1.02,.7]);b.boxC(.62,.05,.06,C.wd2,0,.03,0,0,0,0,[1.2,.92,.6],.015);for(let i=0;i<8;i++)b.cylC(.014,.008,.16,C.wd,-.28+i*.08,-.05,.04,-.35,0,0,6,[1.3,1.05,.74]);for(const q of[-1,1])K.ast(b,[[q*.2,.05,0],[q*.12,.2,0],[0,.32,0]],.014,.012,C.wd,[1.2,.95,.62],5)},
   haufen(b,C){for(let i=0;i<46;i++){const a=i*GA,q=.42*Math.sqrt(i/46),y=.3*(1-(q/.46)**2);K.ast(b,[[Math.cos(a)*q,y*.4,Math.sin(a)*q],[Math.cos(a+.3)*(q+.1),y+.06+.05*zf(i),Math.sin(a+.3)*(q+.1)],[Math.cos(a+.6)*(q+.22),y*.7+.02,Math.sin(a+.6)*(q+.22)]],.016,.005,i%3?C.st:C.lf,i%3?[.86,.62,.34]:[.72,.5,.24],4)}b.blob(.36,C.st,0,.08,0,1.1,.6,1.1,[.62,.44,.24],.25,3,1)}});

  /* ZWIEBELN: am Kraut packen, mit einem Ruck heraus, Erde abklopfen, dann hängt sie am Zopf in der anderen Hand. Der Zopf wird mit jeder Zwiebel länger */
  ART.zwiebel={v:.9,sek:4.9,plan(Y){halte(Y,4,.5,.8,()=>1);for(const h of Y.H){let n=0;for(const p of h.g.sort((a,b)=>Math.hypot(a.x-h.z.x,a.z-h.z.z)-Math.hypot(b.x-h.z.x,b.z-h.z.z)))p.t=p===h.z?h.t+Y.D*.34:h.t+Y.D*.4+.5*Y.D*(n++/h.g.length)}},
   u:(Y,t)=>gang(Y,t,.68,1.1),dreh:Y=>.34*-Y.q,
   pflanze(Y,p,t){const d=t-p.t;if(d>=0)return;const v=p.haupt?.2:.1;if(d>-v)kipp(p,'zwiebel1',Y.T[0]+.001,Y.T[1],-.22*sst(-v,0,d),1,.05*sst(-v,0,d));else pfl(p,'zwiebel1')},
   g(Y,t){const h=halt(Y,t),c=(t-h.t)/Y.D;return{h,c,b:t<REIN?0:berg(-.1,.12,.36,.56,c)}},
   pose(Y,t,w,ov){const{c,b}=this.g(Y,t),ruck=berg(.28,.36,.42,.56,c),kl=c>.54&&c<.74?Math.sin((c-.54)*47):0,e=sst(Y.sek-.45,Y.sek-.1,t);ov[TP]+=(.12+.84*b-.34*ruck)*w;ov[HY]-=(.15*b-.05*ruck)*w;ov[HZ]-=.12*ruck*w;ov[LLP]+=.4*b*w;ov[LRP]-=.32*b*w;ov[LLA]+=.12*w;ov[LRA]+=.12*w;ov[TR]+=.03*kl*w;ov[NP]+=(-.32*b+.12*e)*w;ov[NY]-=Y.q*.3*e*w;ov[TY]+=Y.q*(-.14*b+.1*ruck)*w},
   zopf(Y,H,g,b,n,t){const s=-Y.q,p=zieh(H,s*mix(.02,.5,b),mix(.62,.5,b),mix(1.5,1.34,b));greif(H,s,...p,g);const h=hand(H,s);Y.k=[h[0],h[1]-.02,h[2]];Y.kg=g;Y.sw=(Y.sw||0)*.9;const sw=.07*Math.sin(t*5)+.16*Math.sin(t*17)*Y.sw,ry=H.m.yaw+.3;legQ('zopfkraut',...Y.k,T.q0.setFromEuler(T.e0.set(sw,ry,sw*.6,'YXZ')),g);
    const N=Math.round(n);for(let i=0;i<N;i++){const y=-(.16+.062*i),a=i*2.3,r=.1,x=Math.cos(a)*r,z=Math.sin(a)*r,k=.74*g,c=Math.cos(ry),q=Math.sin(ry);leg(i%3===1?'zwiebelr':'zwiebel',Y.k[0]+(x*c+z*q)*g-y*sw*.6*g,Y.k[1]+(y-.05)*g,Y.k[2]+(-x*q+z*c)*g-y*sw*g,a,.5*Math.sin(a),.5*Math.cos(a),k,k)}},
   nach(Y,H,t,dt){const{h,c,b}=this.g(Y,t),q=Y.q,k=sst(.04,.24,t);let da=0;for(const o of Y.P)if(t-o.t>(o.haupt?Y.D*.56:.42))da++;if(da>(Y.zahl||0))Y.sw=1;Y.zahl=da;this.zopf(Y,H,k,b,14*da/Y.P.length,t);const Z=[Y.k[0],Y.k[1]-.3-.5*da/Y.P.length,Y.k[2]];
    for(const o of Y.P){const d=t-o.t;if(d<0)continue;leg('loch',o.x,OBEN,o.z,o.ry,0,0,.62*sst(0,.05,d)*(1-sst(.5,.9,d)));einmal(Y,o.i,()=>{laut(o.haupt?'rupf':'plop');wolke(o.x,OBEN+.08,o.z,o.haupt?8:4,o.i%2?F.erde:F.erd2,.055,1.15)});
     if(!o.haupt){const u=d/.42;if(u<1){const e=u*u*.5+u*.5;leg('zwiebel',...bogen([o.x,OBEN+.12,o.z],Z,e,.5),o.ry+u*3,u*4,0,mix(1,.76,u))}continue}
     const e=d/Y.D;if(e>.56)continue;const a=[o.x,OBEN+.12,o.z],v=zieh(H,q*.2,.74,1.2),f=sst(0,.16,e),z=sst(.36,.55,e),s=e>.18&&e<.38?Math.sin(e*90)*.1:0,P=[0,1,2].map(i=>mix(mix(a[i],v[i],f),Z[i],z));P[1]+=.14*Math.sin(f*PI)+.1*Math.sin(z*PI)+s*.3;leg('zwiebel',...P,H.m.yaw+.5,.3*Math.sin(f*PI)+s,s,mix(1.05,.78,z));
     if(Math.abs(s)>.05&&Math.random()<dt*46)I().kruemel(P[0]+rr(-.06,.06),P[1]-.08,P[2]+rr(-.06,.06),rr(-.3,.3),0,rr(-.3,.3),rr(.03,.055),F.erd2,.5,0);greif(H,q,P[0],P[1]+.3,P[2],1-sst(.46,.56,e))}
    if(c<.34){const p=h.z;greif(H,q,p.x,OBEN+.34,p.z,sst(-.02,.16,c))}
    // am Ende stolz hochhalten
    const e=sst(Y.sek-.45,Y.sek-.1,t);if(e>.01)einmal(Y,'fertig',()=>{laut('plop');wolke(...Z,6,F.stroh,.035,.9,2,.6)})},
   trag(Y,H,g,t){this.zopf(Y,H,g,0,14,t)}};

  /* ERDBEEREN: in die Hocke, mit beiden Händen abwechselnd pflücken und in den Spankorb legen. Die letzte wandert in den Mund */
  ART.erdbeere={v:.9,sek:5.4,plan(Y){halte(Y,3,.8,.72,()=>1);for(const h of Y.H){const nb=h.g.sort((a,b)=>Math.hypot(a.x-h.z.x,a.z-h.z.z)-Math.hypot(b.x-h.z.x,b.z-h.z.z));nb.forEach((p,i)=>{p.t=h.t+Y.D*(.14+.6*i/nb.length);p.B=[];for(let q=0;q<4;q++)p.B.push({a:q*1.57+p.i,t:p.t+q*.07})})}Y.ges=Y.P.length*4},
   u:(Y,t)=>gang(Y,t,.8,1.08),dreh:Y=>.55*-Y.q,
   h(Y,t){const h=halt(Y,t),c=t<REIN?-.1:(t-h.t)/Y.D,E=sst(Y.sek-.8,Y.sek-.55,t);return{h,c,E,b:berg(-.08,.1,.76,.96,c)*(1-E)}},
   pflanze(Y,p,t){const d=t-p.t,w=d>0&&d<.35?.09*Math.sin(d*40)*(1-d/.35):0;const e=1-sst(.15,.75,Y.nt||0);if(e>.02)pfl(p,d<.16?'erdbeere1':'erdbeere0',w,w*.7,(d<.16?1:1.06)*e)},
   pose(Y,t,w,ov){const{c,E,b}=this.h(Y,t),z=Math.sin(t*15)*b,m=berg(Y.sek-.62,Y.sek-.42,Y.sek-.2,Y.sek+.2,t);ov[HY]-=.36*b*w;ov[HZ]-=.1*b*w;ov[TP]+=(.1+.62*b-.08*m)*w;ov[LLP]+=1.15*b*w;ov[LRP]+=.12*b*w;ov[LLA]+=(.12+.16*b)*w;ov[LRA]+=(.12+.16*b)*w;ov[TY]+=.12*z*w;ov[NP]+=(-.22*b-.16*m)*w;ov[NY]+=.08*z*w;ov[TR]+=Y.q*.05*m*w},
   korb(Y,H,g,x,y,z,ry){Y.k=[x,y,z];Y.kg=g;Y.kry=ry;leg('spanschale',x,y,z,ry,0,0,g)},
   nach(Y,H,t,dt){const{h,c,E,b}=this.h(Y,t),q=Y.q,g=sst(.05,.24,t);let n=0;
    // Korb: steht beim Pflücken neben der Figur, zwischendurch wird er mitgenommen
    const T0=zieh(H,-q*.56,.12,.62),B0=vf(H,-q*.62,.42),k=b;this.korb(Y,H,g,mix(T0[0],B0[0],k),mix(T0[1],OBEN,k),mix(T0[2],B0[1],k),H.m.yaw);const tr=1-sst(.2,.6,k);if(tr>.01)greif(H,-q,Y.k[0],Y.k[1]+.5,Y.k[2],g*tr);
    let R=null,L=null;for(const p of Y.P)for(let i=0;i<4;i++){const o=p.B[i],d=t-o.t;if(d<0){if(d>-.16){const z=[p.x+Math.cos(o.a)*.28,OBEN+.2,p.z+Math.sin(o.a)*.28],w=1+d/.16;if(i%2?!L||w>L.w:!R||w>R.w)(i%2)?L={z,w}:R={z,w}}continue}const u=d/.34;if(u>=1){n++;continue}
     const a=[p.x+Math.cos(o.a)*.34,OBEN+.17,p.z+Math.sin(o.a)*.34];leg('erdbeer',...bogen(a,[Y.k[0],Y.k[1]+.16,Y.k[2]],u*u*.4+u*.6,.42),o.a+u*5,u*6,0,1.15);if(i===0)einmal(Y,p.i,()=>{laut('schnipp');wolke(p.x,OBEN+.3,p.z,2,F.gr,.03,.7,2,.5)})}
    if(b>.3){if(R)greif(H,q,...R.z,Math.min(1,b*1.4)*sst(0,.7,R.w));if(L)greif(H,-q,...L.z,b*(1-tr)*sst(0,.7,L.w))}
    this.inhalt(Y,n/Y.ges);
    // die letzte: hoch zum Mund, weg ist sie
    if(E>.01){const e=cl((t-(Y.sek-.78))/.42,0,1),mu=zieh(H,q*.02,.44,1.68),a=[Y.k[0],Y.k[1]+.25,Y.k[2]],P=bogen(a,mu,e,.1);if(e<1)leg('erdbeer',...P,0,0,0,1.5*(1-.5*sst(.85,1,e)));else einmal(Y,'mm',()=>{laut('plop');wolke(mu[0],mu[1],mu[2],4,T.rot,.025,.6,2,.4)});greif(H,q,P[0],P[1]-.06,P[2],sst(0,.2,e)*(1-sst(Y.sek-.24,Y.sek,t)))}},
   inhalt(Y,f){const N=26,n=Math.round(N*f);for(let i=0;i<n;i++){const o=i>17,a=i*GA,r=(o?.13*Math.sqrt((i-17)/9):.2*Math.sqrt((i+.5)/18))*Y.kg;leg('erdbeer',Y.k[0]+Math.cos(a)*r,Y.k[1]+(o?.25:.17)*Y.kg,Y.k[2]+Math.sin(a)*r,a,1.2*Math.sin(i*2),1.1*Math.cos(i*3),1.1*Y.kg)}},
   trag(Y,H,g){const p=zieh(H,0,.6,.86);this.korb(Y,H,g,...p,H.m.yaw);this.inhalt(Y,1);for(const s of[1,-1]){const a=vf(H,s*.24,.58);greif(H,s,a[0],p[1]+.08,a[1],Math.min(1,g*2))}}};

  /* KÜRBIS: in die Knie, umarmen, mit Kraft hoch, Schwung holen, in die Schubkarre. Die Karre federt, der Nachbar rollt von selbst hinterher */
  ART.kuerbis={v:.0,sek:6.2,plan(Y){halte(Y,3,.75,.86,()=>1);Y.H.forEach((h,i)=>{const nb=h.g.filter(p=>p!==h.z);h.z.t=h.t+Y.D*.3;h.z.ab=h.t+Y.D*.72;nb.forEach((p,j)=>{p.t=h.t+Y.D*(.62+.1*j);p.ab=p.t})});const e=Y.R[Y.R.length-1][0].u;Y.ke=ort(Y,e+1.32,Y.v0+.1);Y.ue=e-.2},
   u:(Y,t)=>gang(Y,t,.9,1.1),dreh:(Y,t)=>{const c=Y.A.g(Y,t);return-Y.q*.62*c.b*(1-c.h2)},
   g(Y,t){const h=halt(Y,t),c=t<REIN?-.1:(t-h.t)/Y.D;return{h,c,b:berg(-.06,.14,.3,.5,c),h2:sst(.4,.6,c)*(1-sst(.86,1,c)),last:berg(.26,.36,.5,.62,c),aus:berg(.52,.62,.64,.72,c),wurf:berg(.64,.73,.78,.94,c)}},
   pflanze(Y,p,t){const d=t-p.t;if(d<0){const e=p.haupt?sst(-.16,0,d):0;pfl(p,'kuerbis1',.035*Math.sin(t*50)*e,0);return}const e=1-sst(.15,.75,Y.nt||0);if(e>.02)pfl(p,'kuerbis0',.05*Math.sin(d*30)*Math.exp(-d*4),0,1.28*e,e)},
   pose(Y,t,w,ov){const q=this.g(Y,t),s=Y.q,z=Math.sin(t*38)*q.last;ov[HY]-=(.27*q.b+.05*q.aus+.012*z)*w;ov[HZ]-=(.1*q.last+.05*q.aus)*w;ov[TP]+=(.1+.72*q.b-.22*q.last-.12*q.aus+.34*q.wurf)*w;ov[LLP]+=(.62*q.b+.3*q.wurf)*w;ov[LRP]-=(.3*q.b+.26*q.wurf-.1*q.aus)*w;ov[LLA]+=(.14+.18*q.b)*w;ov[LRA]+=(.14+.18*q.b)*w;ov[TR]+=.02*z*w;ov[NP]+=(-.34*q.b+.16*q.last)*w;ov[TY]+=s*(.12*q.aus-.08*q.wurf)*w},
   nach(Y,H,t,dt){const q=this.g(Y,t),g=sst(.05,.28,t),ru=Y.rk!=null?Math.exp(-(t-Y.rk)*7)*Math.sin((t-Y.rk)*28):0;Y.k=[Y.ke[0],mix(.02,OBEN*.1,0),Y.ke[1]];Y.kg=g;Y.kry=Y.yaw;leg('karre',Y.k[0],Y.k[1],Y.k[2],Y.kry,.05*ru,.03*ru,1.12*g,1.12*g*(1-.05*ru));let n=0;Y.dr=[];
    Y.P.forEach(o=>{const d=t-o.t;if(d<0)return;leg('erdblatt',o.x,OBEN,o.z,o.ry,0,0,sst(0,.2,d)*(1-sst(Y.sek-.4,Y.sek,t)));einmal(Y,o.i,()=>{laut('rupf');wolke(o.x,OBEN+.1,o.z,o.haupt?12:7,o.i%2?F.erde:F.gr2,.06,1.1)});
     const S=o.s,A=[o.x,OBEN+.36*S,o.z],m=n,E=this.platz(Y,m);n++;const fl=.4,e=t-o.ab;
     if(e>=fl){Y.dr.push(o);if(!o.da){o.da=1;Y.rk=t;laut('klopf');wolke(E[0],E[1]-.2,E[2],5,F.stroh,.04,.9,2,.5)}leg('kuerbis',E[0],E[1]+.012*ru,E[2],o.ry,.12*Math.sin(m),.1*Math.cos(m),.64*S*g);return}
     let P=A,rx=0,k=S;if(o.haupt){const v=zieh(H,0,.66,.98),f=sst(.32*Y.D-.3*Y.D,.28*Y.D,d),aus=zieh(H,0,.56,.8);P=A.map((x,i)=>mix(x,v[i],f));P=P.map((x,i)=>mix(x,aus[i],q.aus));P[1]+=.012*Math.sin(t*38)*q.last;if(e<0){o.w=P;for(const s of[1,-1]){const a=vf(H,s*.4*S,0),v0=[a[0]-H.m.x,a[1]-H.m.z];greif(H,s,P[0]+v0[0],P[1]-.06,P[2]+v0[1],1)}}}
     else o.w=A;
     if(e>=0){const u=e/fl;P=bogen(o.w,E,u,o.haupt?.5:.7);rx=u*(o.haupt?2.2:6.28);k=S*mix(1,.64,u)}leg('kuerbis',P[0],P[1],P[2],o.haupt?H.m.yaw:Y.yaw,rx,0,k)});
    // vor dem Heben: Hände an den Kürbis
    if(q.c<.3&&t>REIN*.6){const o=q.h.z;for(const s of[1,-1]){const a=vf(H,s*.42,0);greif(H,s,o.x+a[0]-H.m.x,OBEN+.34,o.z+a[1]-H.m.z,sst(.0,.2,q.c))}}Y.zahl=Y.dr.length},
   platz(Y,i){const x=[-.16,.16,-.16,.16,0,0][i],z=[.2,.2,-.22,-.22,.02,0][i],y=i<4?.66:i===4?1.02:1.36,c=Math.cos(Y.yaw),s=Math.sin(Y.yaw);return[Y.ke[0]+x*c+z*s,y,Y.ke[1]-x*s+z*c]},
   // Danach schiebt die Figur die Karre vor sich her
   trag(Y,H,g,t){const e=sst(0,.35,t),p=vf(H,0,1.32);Y.kry+=Math.atan2(Math.sin(H.m.yaw-Y.kry),Math.cos(H.m.yaw-Y.kry))*.3;const x=mix(Y.ke[0],p[0],e),z=mix(Y.ke[1],p[1],e),y=H.gy-0*e;leg('karre',x,mix(Y.k[1],y,e),z,Y.kry,-.06*e,0,1.12*g);const c=Math.cos(Y.kry),s=Math.sin(Y.kry),yy=mix(0,y,e);for(let i=0;i<6;i++){const X=[-.16,.16,-.16,.16,0,0][i],Z=[.2,.2,-.22,-.22,.02,0][i],Yh=i<4?.66:i===4?1.02:1.36;leg('kuerbis',x+(X*c+Z*s)*g,yy+Yh*g,z+(-X*s+Z*c)*g,i*1.3,.12*Math.sin(i),.1*Math.cos(i),.64*g)}
    for(const q of[1,-1])greif(H,q,x+(-q*.37*c-1.3*s)*g,yy+.5,z+(q*.37*s-1.3*c)*g,Math.min(1,g*2)*e)}};

  /* VERWELKT: mit der Harke zusammenziehen, der Haufen am Ende des Beets wächst, zum Schluss alles auf den Arm */
  ART.welk={v:.5,sek:4.4,plan(Y){halte(Y,4,.7,.95,()=>1);for(const h of Y.H)h.g.forEach((p,i)=>{p.t=h.t+Y.D*(.3+.5*zf(i+1));p.fl=.4+.15*zf(i*3)});const e=Y.R[Y.R.length-1][0].u;Y.ke=ort(Y,e+.1,Y.v0);Y.ue=e-.72},
   u:(Y,t)=>mix(gang(Y,t,.55,1.05),Y.ue,sst(Y.sek-.72,Y.sek-.45,t)),dreh:()=>0,
   zug(Y,t){const c=(t-REIN)/Y.D*1.5;return{c,z:t<REIN?0:.5-.5*Math.cos(c*TAU)}},   // 0 weit vorn, 1 herangezogen
   pflanze(Y,p,t){const d=t-p.t,n=Y.wn;if(d>=p.fl)return;if(d<0){pfl(p,n);return}const u=d/p.fl,f=u*u*(3-2*u),x=mix(p.x,Y.ke[0]+.3*Math.cos(p.i*GA),f),z=mix(p.z,Y.ke[1]+.3*Math.sin(p.i*GA),f);kipp(p,n,Y.T[0]+.001,Y.T[1],1.3*sst(0,.5,u),1-.6*u,.1+.35*Math.sin(u*PI),x,z)},
   pose(Y,t,w,ov){const{z}=this.zug(Y,t),e=berg(Y.sek-.72,Y.sek-.5,Y.sek-.3,Y.sek-.05,t),l=1-sst(Y.sek-.8,Y.sek-.6,t);ov[TP]+=((.42-.3*z)*l+.86*e)*w;ov[HY]-=((.09-.02*z)*l+.2*e)*w;ov[HZ]+=(.08-.2*z)*l*w;ov[TY]+=Y.q*(-.2+.34*z)*l*w;ov[LLP]+=((.34-.12*z)*l+.4*e)*w;ov[LRP]-=((.3+.1*z)*l+.3*e)*w;ov[LLA]+=.12*w;ov[LRA]+=.12*w;ov[NP]-=.18*w},
   nach(Y,H,t,dt){const{c,z}=this.zug(Y,t),g=sst(.04,.22,t)*(1-sst(Y.sek-.78,Y.sek-.62,t)),q=Y.q,y0=H.m.yaw;let n=0;for(const p of Y.P){const d=t-p.t;if(d>=0)einmal(Y,p.i,()=>wolke(p.x,OBEN+.15,p.z,3,p.i%2?F.stroh:F.erd2,.04,.9,2,.6));if(d>=p.fl*.8)n++}const f=n/Y.P.length;Y.zahl=n;
    if(g>.01){const r=mix(1.62,.85,z),ho=.16*Math.max(0,-Math.sin(c*TAU)),b=vf(H,q*.04,r),E=zieh(H,q*.24,.1,1.36);const V1=[E[0]-b[0],E[1]-(OBEN+.1+ho),E[2]-b[1]],L=Math.hypot(...V1),u=V1.map(v=>v/L),Q=T.q0,Vy=V(...u),Vz=V(Math.sin(y0),0,Math.cos(y0));Vz.addScaledVector(Vy,-Vz.dot(Vy)).normalize().negate();const Vx=V(0,0,0).crossVectors(Vy,Vz);Q.setFromRotationMatrix(new THREE.Matrix4().makeBasis(Vx,Vy,Vz));legQ('harke',b[0],OBEN+.1+ho,b[1],Q,g);
     const P=v=>[b[0]+u[0]*v*g,OBEN+.1+ho+u[1]*v*g,b[1]+u[2]*v*g];greif(H,q,...P(Math.min(1.6,L+.05)),g);greif(H,-q,...P(Math.min(1.6,L+.05)-.5),g);const i=Math.floor(c+.0);if(t>REIN&&i>=0)einmal(Y,'z'+i,()=>laut('wisch'));if(t>REIN&&Math.sin(c*TAU)>.2&&Math.random()<dt*30)wolke(b[0],OBEN+.06,b[1],1,F.erd2,.05,.7)}
    const h=sst(Y.sek-.42,Y.sek-.08,t),p=zieh(H,0,.68,1.02),x=mix(Y.ke[0],p[0],h),y=mix(OBEN-.02,p[1]-.12,h),zz=mix(Y.ke[1],p[2],h),s=.25+1.05*Math.sqrt(f);if(f>0)leg('haufen',x,y,zz,Y.yaw,0,0,mix(s,.95,h));Y.k=[x,y,zz];
    const a=sst(Y.sek-.62,Y.sek-.42,t);if(a>.01)for(const v of[1,-1]){const w=vf(H,v*.36,mix(.72,.7,h));greif(H,v,w[0],y+.06,w[1],a)}},
   trag(Y,H,g){const p=zieh(H,0,.68,1.02);leg('haufen',p[0],p[1]-.12,p[2],H.m.yaw,0,0,.95*g);for(const v of[1,-1]){const w=vf(H,v*.36,.7);greif(H,v,w[0],p[1]-.06,w[1],Math.min(1,g*2))}}};
  }
 return{NEU,daten,geo,platz,welk,ernte,wort,NAME,JZ,knolleZ:(k,...a)=>{K=K||k;knolleZ(...a)},beere,kuerbisF:(k,...a)=>{K=K||k;kuerbisF(...a)}}})();
