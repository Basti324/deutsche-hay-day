/* ====== KLEINE STEINE ====== (Probe und Testhof)
 Bastian, 27.12.2026: „Kleine Steine sollte man vielleicht aufsammeln können, muss dann mit animation und neuen kleinen stein designs sein, große nicht“
 Drei Formen: runder Feldstein mit Moos, flacher Sandstein in Schichten, dunkler Kiesel mit weißer Quarzader. Aufheben braucht kein Werkzeug und keine Kraft und bringt einen Stein.
 Bewegung (Bastian, 27.12.2026: „ich bitte dich das kriegst du viel besser hin“, die alte Hocke sah von oben wie Hinfallen aus): Den Eimer in der Hand,
 mit der Schuhspitze unter den Stein, hochlupfen, er dreht sich in der Luft und fällt klackend in den Eimer. Aufrecht, ohne Griff an den Stein.
 world.js ruft form() beim Bauen des Hofs, chars.js pose()/nach() für die Figur, ui.js los() beim Aufheben */
const KIESEL=(()=>{const cl=(v,a,b)=>v<a?a:v>b?b:v,st=(a,b,t)=>{t=cl((t-a)/(b-a),0,1);return t*t*(3-2*t)},mix=(a,b,k)=>a+(b-a)*k;
 const Z={eimer:.3,hol:.5,lupf:.72,drin:1.42,ende:2.15};
 /* Jeder liegt frei: nichts Großes davor oder daneben, damit man ihn sieht und der Pfeil eindeutig ist */
 const ORTE=[[-5.6,2.4,1],[.3,-1.9,2],[-4,-1.2,3],[3.9,.4,1],[-9.6,3.4,2],[9.6,-2.2,3],[10.7,-6.5,1],[-5.4,6.2,3],[2.6,13.1,2],[16.7,6.3,1]];
 // Form, Mitte auf dem Boden, etwas eingesunken
 function form(b,k,C,moos){if(k===1){b.blob(.2,C.sn,0,.11,0,1.14,.8,1,[1,1,.99],.08,5,2);b.blob(.05,C.sn,.2,.03,.13,1.1,.7,1,[.9,.89,.88],.1,3,1);if(moos)moos(b,-.03,-.02,.12,14,{n:16})}
  else if(k===2){/* flacher Sandstein: warme Farbe, zwei dunklere Schichten rundum, oben eine abgesprungene Kante */b.blob(.235,C.sn,0,.085,0,1.18,.52,.88,[1.3,1.08,.82],.07,3,2);for(const[y,r,f]of[[.065,.262,.74],[.115,.236,.86]])b.g(new THREE.TorusGeometry(r,.011,5,26),C.sn,0,y,0,Math.PI/2,.04,0,1.02,.77,1,[1.3*f,1.02*f,.72*f]);b.blob(.045,C.sn,-.22,.025,.14,1.2,.6,1,[1.24,1.02,.76],.1,6,1)}
  else{b.blob(.19,C.sn,0,.115,0,1,.8,1.14,[.62,.65,.72],.05,7,2);b.g(new THREE.TorusGeometry(.176,.02,6,26),C.wh,0,.118,0,.3,.6,0,1.02,.84,1.14,[1.04,1.03,1]);b.g(new THREE.TorusGeometry(.12,.012,5,20),C.wh,-.06,.13,.07,.25,.7,.1,1,1,1.05,[1,.99,.96])}}
 let F=null,VOLL=0,VT=0;
 // hol = Fuß zurück, kick = Fuß nach vorn unter den Stein, fang = Eimer federt nach dem Fang
 const kurve=t=>({hol:st(.1,Z.hol,t)*(1-st(Z.hol,Z.lupf-.03,t)),kick:st(Z.hol+.04,Z.lupf+.05,t)*(1-st(Z.lupf+.2,Z.lupf+.6,t)),flug:cl((t-Z.lupf)/(Z.drin-Z.lupf),0,1),fang:t<Z.drin?0:Math.exp(-(t-Z.drin)*6)*Math.sin((t-Z.drin)*17),da:st(0,Z.eimer,t)*(1-st(Z.ende-.25,Z.ende,t))});
 function pose(H,t,w,on,bt,ov,I){const{hol,kick,flug,fang,da}=kurve(t),v=F?F.v:-1,B=v>0?[I.LRP,I.LLP,I.ARP,I.LRA]:[I.LLP,I.LRP,I.ALP,I.LLA],fl=flug>0&&flug<1?Math.sin(flug*Math.PI):0,gut=st(Z.drin+.05,Z.drin+.2,t)*(1-st(Z.drin+.35,Z.drin+.55,t));
  // Spielbein schwingt, Standbein gibt etwas nach, der freie Arm hält das Gleichgewicht
  ov[B[0]]+=(-.5*hol+1.0*kick)*w;ov[B[1]]+=(.08*hol-.07*kick)*w;ov[B[2]]+=(.55*hol-.5*kick)*w;ov[I.HY]+=(-.03*hol+.025*kick-.02*Math.max(0,fang))*w;
  ov[I.TP]+=(.1*hol-.12*kick)*w;ov[I.TY]+=(-.12*v*hol+.16*v*kick)*w;
  // Der Blick folgt dem Stein: Boden, hoch in die Luft, hinunter in den Eimer
  ov[I.NP]+=(.24*(1-st(Z.lupf,Z.lupf+.18,t))*da-.26*fl+.3*st(Z.drin-.18,Z.drin,t)*da-.16*gut)*w;ov[I.NY]+=.5*v*st(Z.lupf+.3,Z.drin,t)*da*w}
 const V=()=>new THREE.Vector3(),_h=V(),_p=V(),_li=V(),_vo=V(),_q=new THREE.Quaternion(),_e=new THREE.Euler();
 // Wo sind Stein und Eimer? Alles hängt an dieser einen Uhr. Die Hand hält nur den Henkel, sie bleibt ruhig
 function nach(H){if(!F||H.lastAct!=='aufheben'||!H.act)return;const t=H.actT,m=H.m,v=F.v,K=kurve(t);
  _li.set(Math.cos(F.yaw),0,-Math.sin(F.yaw));_vo.set(Math.sin(F.yaw),0,Math.cos(F.yaw));if(!F.E)F.E=[0,0,0];const E=F.E,vo=.2+.16*st(.1,Z.hol+.1,t)*(1-st(Z.drin+.3,Z.ende-.2,t));E[0]=m.x+_li.x*v*.6+_vo.x*vo;E[1]=F.y;E[2]=m.z+_li.z*v*.6+_vo.z*vo;
  F.hub=.3+.06*st(.1,Z.hol,t)*(1-st(Z.drin+.3,Z.ende-.2,t))-.07*Math.max(0,K.fang)+.02*Math.min(0,K.fang);F.bg=1;F.kipp=.1*K.fang*v;
  // Der Stein: liegt, wird angelupft, fliegt im Bogen und plumpst in den Eimer
  const u=K.flug;F.P.set(F.x,F.y,F.z);if(u>0&&u<1){F.P.x=mix(F.x,E[0],u);F.P.z=mix(F.z,E[2],u);const y1=F.hub+.42;F.P.y=F.y+mix(0,y1,u)+4*1.05*u*(1-u);/* im Bogen vorn an der Hand vorbei */F.P.addScaledVector(_vo,.44*st(0,.22,u)*(1-st(.8,1,u)))}
  else if(u>=1){const f=cl((t-Z.drin)/.09,0,1);F.P.set(E[0],F.y+F.hub+mix(.42,F.in,f*f)+(f>=1?.03*Math.exp(-(t-Z.drin)*12)*Math.abs(Math.sin((t-Z.drin)*24)):0),E[2])}
  _h.set(E[0],F.y+F.hub+.42+.3+.045,E[2]);ARME.greif(H,v>0?-1:1,_h.x,_h.y,_h.z,K.da,1.45);F.t=t}
 function eimer(){const k=TUN._k();if(!k)return null;const RB=k.RB;if(!RB.steimer){const C=k.K.C,me=C.sn;
   RB.steimer=b=>{const L=[[.0,.02],[.2,.02],[.215,.05],[.285,.4],[.305,.41],[.3,.43],[.275,.42],[.2,.07],[0,.06]].map(q=>new THREE.Vector2(...q));b.g(new THREE.LatheGeometry(L,24),me,0,0,0,0,0,0,1,1,1,[.5,.55,.6]);for(const y of[.13,.33])b.g(new THREE.TorusGeometry(.215+.07*(y-.05)/.35,.008,5,26),me,0,y,0,Math.PI/2,0,0,1,1,1,[.36,.4,.45]);for(const q of[-1,1])b.cylC(.03,.03,.03,me,q*.3,.385,0,0,0,Math.PI/2,10,[.36,.4,.45])};
   RB.stbuegel=b=>{b.g(new THREE.TorusGeometry(.3,.011,6,26,Math.PI),me,0,0,0,0,0,0,1,1,1,[.34,.37,.42]);b.cylC(.024,.024,.17,C.wd,0,.3,0,0,0,Math.PI/2,10,1.1)};
   RB.stinhalt=b=>{for(let i=0;i<7;i++){const a=i*2.4,r=i?.13:0;b.blob(.095,C.sn,Math.sin(a)*r,(i%3)*.012,Math.cos(a)*r,1.1,.75,1,[[1,1,.99],[1.2,1.03,.8],[.62,.65,.72]][i%3],.09,i+2,1)}}}return k}
 // Der ganze Ablauf mit Stein. yaw = Blick zum Stein
 async function los(id,h,yaw,laut){const y0=h.y||0,M=new THREE.Matrix4(),E=new THREE.Vector3(1,1,1),K=eimer(),o=CHARS.ort(),W=WORLD;if(performance.now()-VT>90000)VOLL=0;
  const frei=v=>{const x=o[0]+Math.cos(yaw)*v*.6+Math.sin(yaw)*.3,z=o[1]-Math.sin(yaw)*v*.6+Math.cos(yaw)*.3;return!W.isBlocked('hof',x,z)};F={yaw,x:h.x,y:y0,z:h.z,P:new THREE.Vector3(h.x,y0,h.z),v:frei(-1)||!frei(1)?-1:1,br:h.k===2?1.12:h.k===3?.92:1,in:.2+.035*Math.min(4,VOLL),bg:1,hub:.3,t:-1};let ok=false,fertig=false,n=0;
  const tun=CHARS.avatarDo('aufheben',Z.ende,{yaw}).then(r=>{fertig=true;ok=r});
  await new Promise(res=>{const T=[[.06,()=>laut('tipp')],[Z.lupf-.02,()=>{CHARS.staub(h.x,h.z,.24,9,'krume',.08);laut('rupf')}],[Z.drin,()=>{laut('hacke');if(F.E)CHARS.staub(F.E[0],F.E[2],.12,5,'krume',.72)}]];
   const bild=()=>{if(fertig){res();return}requestAnimationFrame(bild);const t=F.t;if(t<0||!F.E)return;while(n<T.length&&t>=T[n][0]){T[n][1]();n++}
    const g=Math.max(.001,st(0,.16,t)*(1-st(Z.ende-.22,Z.ende-.03,t))),yw=CHARS.haende().yaw,w=F.kipp||0;
    if(K){K.stell('steimer',0,F.E[0],F.y+F.hub,F.E[2],yw,w,w*.6,g);K.stell('stbuegel',0,F.E[0],F.y+F.hub+.385*g,F.E[2],yw,w,0,g);if(VOLL)K.stell('stinhalt',0,F.E[0],F.y+F.hub+(.09+.035*Math.min(4,VOLL))*g,F.E[2],VOLL*1.3,0,0,g)}
    const u=cl((t-Z.lupf)/(Z.drin-Z.lupf),0,1);if(!u){W.hindForm(id,null);return}
    // Er dreht sich beim Fliegen zweimal um sich selbst
    _q.setFromEuler(_e.set(-u*Math.PI*4,0,.35*Math.sin(u*Math.PI)));const s=mix(1,.8,st(.5,1,u))*(t>Z.ende-.25?g:1);E.setScalar(Math.max(.001,s));_p.set(0,.11,0).applyQuaternion(_q).multiplyScalar(-s).add(F.P);_p.y+=.11*s;M.compose(_p,_q,E);W.hindForm(id,{frei:M})};bild()});
  await tun;if(K)for(const q of['steimer','stbuegel','stinhalt'])K.weg_(q,0,1);if(ok){VOLL++;VT=performance.now()}F=null;return ok}
 return{ORTE,Z,form,pose,nach,los}})();
