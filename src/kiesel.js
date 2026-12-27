/* ====== KLEINE STEINE ====== (Probe und Testhof)
 Bastian, 27.12.2026: „Kleine Steine sollte man vielleicht aufsammeln können, muss dann mit animation und neuen kleinen stein designs sein, große nicht“
 Drei Formen: runder Feldstein mit Moos, flacher Sandstein in Schichten, dunkler Kiesel mit weißer Quarzader. Aufheben braucht kein Werkzeug und keine Kraft und bringt einen Stein.
 Bewegung: Eimer abstellen, hinhocken, mit beiden Händen aufheben, abpusten, in den Eimer legen, Eimer mitnehmen.
 world.js ruft form() beim Bauen des Hofs, chars.js pose()/nach() für die Figur, ui.js los() beim Aufheben */
const KIESEL=(()=>{const cl=(v,a,b)=>v<a?a:v>b?b:v,st=(a,b,t)=>{t=cl((t-a)/(b-a),0,1);return t*t*(3-2*t)},mix=(a,b,k)=>a+(b-a)*k;
 const Z={stell:.3,griff:.78,fest:.88,hoch:1.42,pust:[1.52,1.92],weg:2.02,rein:2.52,drin:2.64,buegel:3.0,heb:3.32,ende:3.6};
 /* Jeder liegt frei: nichts Großes davor oder daneben, damit man ihn sieht und der Pfeil eindeutig ist */
 const ORTE=[[-5.6,2.4,1],[.3,-1.9,2],[-4,-1.2,3],[3.9,.4,1],[-9.6,3.4,2],[9.6,-2.2,3],[10.4,-5.4,1],[-5.4,6.2,3],[2.5,10.9,2],[15.9,6.2,1]];
 // Form, Mitte auf dem Boden, etwas eingesunken
 function form(b,k,C,moos){if(k===1){b.blob(.2,C.sn,0,.11,0,1.14,.8,1,[1,1,.99],.08,5,2);b.blob(.05,C.sn,.2,.03,.13,1.1,.7,1,[.9,.89,.88],.1,3,1);if(moos)moos(b,-.03,-.02,.12,14,{n:16})}
  else if(k===2){/* flacher Sandstein: warme Farbe, zwei dunklere Schichten rundum, oben eine abgesprungene Kante */b.blob(.235,C.sn,0,.085,0,1.18,.52,.88,[1.3,1.08,.82],.07,3,2);for(const[y,r,f]of[[.065,.262,.74],[.115,.236,.86]])b.g(new THREE.TorusGeometry(r,.011,5,26),C.sn,0,y,0,Math.PI/2,.04,0,1.02,.77,1,[1.3*f,1.02*f,.72*f]);b.blob(.045,C.sn,-.22,.025,.14,1.2,.6,1,[1.24,1.02,.76],.1,6,1)}
  else{b.blob(.19,C.sn,0,.115,0,1,.8,1.14,[.62,.65,.72],.05,7,2);b.g(new THREE.TorusGeometry(.176,.02,6,26),C.wh,0,.118,0,.3,.6,0,1.02,.84,1.14,[1.04,1.03,1]);b.g(new THREE.TorusGeometry(.12,.012,5,20),C.wh,-.06,.13,.07,.25,.7,.1,1,1,1.05,[1,.99,.96])}}
 /* Bastian, 27.12.2026: „Die Stein animation gefällt mir noch nicht die kannst du besser“. Neu: Eimer abstellen, in die Hocke, den Stein mit beiden Händen
    aufheben, die Erde abpusten, in den Eimer legen (es klackt, die Steine von vorher liegen schon drin) und den Eimer am Henkel mitnehmen */
 let F=null,VOLL=0,VT=0;
 const kurve=t=>({k:st(.12,Z.griff-.04,t)*(1-st(Z.fest+.04,Z.hoch,t)),b:st(Z.hoch-.25,Z.hoch+.1,t)*(1-st(Z.weg-.05,Z.weg+.25,t)),pu:st(Z.pust[0]-.12,Z.pust[0]+.1,t)*(1-st(Z.pust[1]-.05,Z.pust[1]+.14,t)),e:st(Z.weg,Z.rein-.05,t)*(1-st(Z.buegel+.04,Z.heb,t)),t0:1-st(.02,Z.stell,t)});
 function pose(H,t,w,on,bt,ov,I){const{k,b,pu,e}=kurve(t),v=F?F.v:-1;
  ov[I.HY]+=(-.31*k-.17*e+.012*st(Z.hoch-.1,Z.hoch+.05,t)*(1-st(Z.hoch+.05,Z.hoch+.3,t)))*w;ov[I.LLP]-=(1.25*k+.72*e)*w;ov[I.LRP]-=(1.0*k+.6*e)*w;ov[I.LLA]+=(.14*k+.1*e)*w;ov[I.LRA]+=(.1*k+.1*e)*w;
  ov[I.TP]+=(.6*k+.05*b+.1*pu+.42*e)*w;ov[I.TY]+=.62*v*e*w;ov[I.NP]+=(.08*k+.34*b+.06*pu+.12*e)*w;ov[I.NY]+=.2*v*e*w}
 const V=()=>new THREE.Vector3(),_h=V(),_z=V(),_p=V(),_li=V(),_vo=V(),_q=new THREE.Quaternion(),_e=new THREE.Euler();
 // Wo sind Stein, Eimer und Hände? Alles hängt an dieser einen Uhr, deshalb kann nichts auseinanderlaufen
 function nach(H){if(!F||H.lastAct!=='aufheben'||!H.act)return;const t=H.actT,m=H.m,B=H.B,sh=B.armR.position,sl=B.armL.position,T=B.torso,v=F.v,s=v>0?-1:1;T.updateMatrixWorld(true);const mx=(sh.x+sl.x)/2,lok=(x,y,z,o)=>T.localToWorld(o.set(mx+x,sh.y+y,sh.z+z));
  _li.set(Math.cos(F.yaw),0,-Math.sin(F.yaw));_vo.set(Math.sin(F.yaw),0,Math.cos(F.yaw));if(!F.E)F.E=[m.x+_li.x*v*.74+_vo.x*.26,F.y,m.z+_li.z*v*.74+_vo.z*.26];const E=F.E;
  // Stein: liegt, kommt hoch vor den Bauch, wird in den Eimer gelegt
  const h0=st(Z.fest,Z.hoch,t),h1=st(Z.weg,Z.rein-.06,t),pu=kurve(t).pu;lok(0,-.2+.05*pu,.33,_p);F.P.set(F.x,F.y+.11,F.z).lerp(_p,h0);F.P.y+=.02*Math.sin(h0*Math.PI);
  if(h1>0){_z.set(E[0],F.y+.56,E[2]);F.P.lerp(_z,h1);F.P.y+=.12*Math.sin(h1*Math.PI)}
  if(t>=Z.rein){const f=cl((t-Z.rein)/(Z.drin-Z.rein),0,1);F.P.set(E[0],mix(F.y+.56,F.y+F.in,f*f)+(f>=1?.025*Math.exp(-(t-Z.drin)*14)*Math.abs(Math.sin((t-Z.drin)*26)):0),E[2])}
  // Eimer: am Henkel in der Hand, abgestellt, am Ende wieder hochgenommen
  const tr=1-st(.04,Z.stell,t)+st(Z.buegel+.06,Z.heb,t);F.hub=.3*tr;F.bg=Math.min(1,1-st(Z.stell-.02,Z.stell+.2,t)+st(Z.buegel-.2,Z.buegel,t));if(t>=Z.drin)F.P.y+=F.hub;
  // Beide Hände liegen links und rechts am Stein, etwas unter der Mitte
  const zw=st(Z.stell+.08,Z.griff-.05,t)*(1-st(Z.rein-.02,Z.rein+.16,t)),auf=.12*(1-st(Z.griff-.16,Z.griff,t))+.1*st(Z.rein-.03,Z.rein+.08,t);
  for(const q of[1,-1]){const x=q>0?-1:1;/* Welt: links positiv */if(zw>.01){const g=.215*F.br+auf;_h.copy(F.P).addScaledVector(_li,x*g).addScaledVector(_vo,-.07);_h.y=Math.max(F.y+.07,t<Z.rein?F.P.y-.045:F.y+.5);ARME.greif(H,q,_h.x,_h.y,_h.z,zw,1.45)}
   if(q===s){const hw=(1-st(Z.stell+.02,Z.stell+.24,t))*st(0,.06,t)+st(Z.rein+.12,Z.buegel-.04,t)*(1-st(Z.heb+.02,Z.ende-.04,t));if(hw>.01){_h.set(E[0],F.y+F.hub+.42+.3*Math.max(.35,F.bg)+.045,E[2]);ARME.greif(H,q,_h.x,_h.y,_h.z,hw,1.45)}}}
  F.t=t}
 function eimer(){const k=TUN._k();if(!k)return null;const RB=k.RB;if(!RB.steimer){const C=k.K.C,me=C.sn;
   RB.steimer=b=>{const L=[[.0,.02],[.2,.02],[.215,.05],[.285,.4],[.305,.41],[.3,.43],[.275,.42],[.2,.07],[0,.06]].map(q=>new THREE.Vector2(...q));b.g(new THREE.LatheGeometry(L,24),me,0,0,0,0,0,0,1,1,1,[.5,.55,.6]);for(const y of[.13,.33])b.g(new THREE.TorusGeometry(.215+.07*(y-.05)/.35,.008,5,26),me,0,y,0,Math.PI/2,0,0,1,1,1,[.36,.4,.45]);for(const q of[-1,1])b.cylC(.03,.03,.03,me,q*.3,.385,0,0,0,Math.PI/2,10,[.36,.4,.45])};
   RB.stbuegel=b=>{b.g(new THREE.TorusGeometry(.3,.011,6,26,Math.PI),me,0,0,0,0,0,0,1,1,1,[.34,.37,.42]);b.cylC(.024,.024,.17,C.wd,0,.3,0,0,0,Math.PI/2,10,1.1)};
   RB.stinhalt=b=>{for(let i=0;i<7;i++){const a=i*2.4,r=i?.13:0;b.blob(.095,C.sn,Math.sin(a)*r,(i%3)*.012,Math.cos(a)*r,1.1,.75,1,[[1,1,.99],[1.2,1.03,.8],[.62,.65,.72]][i%3],.09,i+2,1)}}}return k}
 // Der ganze Ablauf mit Stein. yaw = Blick zum Stein
 async function los(id,h,yaw,laut){const y0=h.y||0,M=new THREE.Matrix4(),E=new THREE.Vector3(1,1,1),K=eimer(),o=CHARS.ort(),W=WORLD;if(performance.now()-VT>90000)VOLL=0;
  const frei=v=>{const x=o[0]+Math.cos(yaw)*v*.74+Math.sin(yaw)*.26,z=o[1]-Math.sin(yaw)*v*.74+Math.cos(yaw)*.26;return!W.isBlocked('hof',x,z)};F={yaw,x:h.x,y:y0,z:h.z,P:new THREE.Vector3(h.x,y0,h.z),v:frei(-1)||!frei(1)?-1:1,br:h.k===2?1.12:h.k===3?.92:1,in:.2+.035*Math.min(4,VOLL),bg:1,hub:.3,t:-1};let ok=false,fertig=false,n=0;
  const tun=CHARS.avatarDo('aufheben',Z.ende,{yaw}).then(r=>{fertig=true;ok=r});
  await new Promise(res=>{const T=[[Z.stell-.03,()=>laut('tipp')],[Z.fest+.03,()=>{CHARS.staub(h.x,h.z,.24,9,'krume',.08);laut('rupf')}],[Z.pust[0],()=>pust(5)],[Z.pust[0]+.13,()=>pust(4)],[Z.pust[0]+.26,()=>pust(3)],[Z.drin,()=>{laut('hacke');if(F.E)CHARS.staub(F.E[0],F.E[2],.12,5,'krume',.42)}],[Z.heb-.1,()=>laut('heben')]];
   const pust=q=>{const y=CHARS.haende().yaw;CHARS.staub(F.P.x+Math.sin(y)*.3,F.P.z+Math.cos(y)*.3,.13,q+2,'krume',F.P.y-y0+.06)};
   const bild=()=>{if(fertig){res();return}requestAnimationFrame(bild);const t=F.t;if(t<0||!F.E)return;while(n<T.length&&t>=T[n][0]){T[n][1]();n++}
    const g=Math.max(.001,st(0,.12,t)*(1-st(Z.ende-.22,Z.ende-.03,t))),yw=CHARS.haende().yaw;
    if(K){const w=t>Z.drin?.05*Math.exp(-(t-Z.drin)*7)*Math.sin((t-Z.drin)*34):0;K.stell('steimer',0,F.E[0],F.y+F.hub,F.E[2],yw,w,w*.6,g);K.stell('stbuegel',0,F.E[0],F.y+F.hub+.385*g,F.E[2],yw,1.45*(1-F.bg)+w,0,g);if(VOLL)K.stell('stinhalt',0,F.E[0],F.y+F.hub+(.09+.035*Math.min(4,VOLL))*g,F.E[2],VOLL*1.3,0,0,g)}
    if(t<Z.fest){W.hindForm(id,null);return}
    const d=st(Z.fest,Z.hoch,t),dr=st(Z.weg,Z.drin,t);_q.setFromEuler(_e.set(.3*d+.5*dr,yw*0,.12*Math.sin(d*Math.PI)+.35*dr));const s=mix(1,.86,dr)*(t>Z.heb?g:1);E.setScalar(Math.max(.001,s));_p.copy(F.P);_p.y-=.1*s;M.compose(_p,_q,E);W.hindForm(id,{frei:M})};bild()});
  await tun;if(K)for(const q of['steimer','stbuegel','stinhalt'])K.weg_(q,0,1);if(ok){VOLL++;VT=performance.now()}F=null;return ok}
 return{ORTE,Z,form,pose,nach,los}})();
