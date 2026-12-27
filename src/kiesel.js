/* ====== KLEINE STEINE ====== (Probe und Testhof)
 Bastian, 27.12.2026: „Kleine Steine sollte man vielleicht aufsammeln können, muss dann mit animation und neuen kleinen stein designs sein, große nicht“
 Drei Formen: runder Feldstein mit Moos, flacher Sandstein in Schichten, dunkler Kiesel mit weißer Quarzader. Aufheben braucht kein Werkzeug und keine Kraft und bringt einen Stein.
 Bewegung: hinhocken, zugreifen, aufstehen, abwischen und angucken, einmal hochwerfen und fangen, in die Hosentasche.
 world.js ruft form() beim Bauen des Hofs, chars.js pose()/nach() für die Figur, ui.js los() beim Aufheben */
const KIESEL=(()=>{const cl=(v,a,b)=>v<a?a:v>b?b:v,st=(a,b,t)=>{t=cl((t-a)/(b-a),0,1);return t*t*(3-2*t)},mix=(a,b,k)=>a+(b-a)*k;
 const Z={griff:.56,fest:.72,hoch:1.28,wisch:[1.36,1.98],wurf:2.14,fang:2.66,tasche:3.06,ende:3.3};
 const ORTE=[[-5.6,2.4,1],[.6,-1.8,2],[-4,-1.2,3],[4.4,1.1,1],[-9.6,3.4,2],[8.6,.6,3],[10.4,-5.4,1],[-5.4,6.2,3],[1.2,6.6,2],[15.9,6.2,1]];
 // Form, Mitte auf dem Boden, etwas eingesunken
 function form(b,k,C,moos){if(k===1){b.blob(.2,C.sn,0,.11,0,1.14,.8,1,[1,1,.99],.08,5,2);b.blob(.05,C.sn,.2,.03,.13,1.1,.7,1,[.9,.89,.88],.1,3,1);if(moos)moos(b,-.03,-.02,.12,14,{n:16})}
  else if(k===2){/* flacher Sandstein: warme Farbe, zwei dunklere Schichten rundum, oben eine abgesprungene Kante */b.blob(.235,C.sn,0,.085,0,1.18,.52,.88,[1.3,1.08,.82],.07,3,2);for(const[y,r,f]of[[.065,.262,.74],[.115,.236,.86]])b.g(new THREE.TorusGeometry(r,.011,5,26),C.sn,0,y,0,Math.PI/2,.04,0,1.02,.77,1,[1.3*f,1.02*f,.72*f]);b.blob(.045,C.sn,-.22,.025,.14,1.2,.6,1,[1.24,1.02,.76],.1,6,1)}
  else{b.blob(.19,C.sn,0,.115,0,1,.8,1.14,[.62,.65,.72],.05,7,2);b.g(new THREE.TorusGeometry(.176,.02,6,26),C.wh,0,.118,0,.3,.6,0,1.02,.84,1.14,[1.04,1.03,1]);b.g(new THREE.TorusGeometry(.12,.012,5,20),C.wh,-.06,.13,.07,.25,.7,.1,1,1,1.05,[1,.99,.96])}}
 let F=null;   // laufendes Aufheben: Ort des Steins und Drehung
 const vor=t=>st(.02,Z.griff,t)*(1-st(Z.fest+.06,Z.hoch,t));
 function pose(H,t,w,on,bt,ov,I){const k=vor(t),b=st(Z.hoch-.2,Z.hoch+.15,t)*(1-st(Z.fang+.1,Z.tasche,t)),wi=t>Z.wisch[0]&&t<Z.wisch[1]?Math.sin((t-Z.wisch[0])*21):0,u=cl((t-Z.wurf)/(Z.fang-Z.wurf),0,1),flug=t>Z.wurf&&t<Z.fang?Math.sin(u*Math.PI):0,ta=st(Z.fang+.12,Z.tasche-.08,t)*(1-st(Z.tasche,Z.ende,t));
  ov[I.HY]+=(-.3*k-.03*st(Z.fang-.04,Z.fang+.06,t)*(1-st(Z.fang+.06,Z.fang+.26,t))+.02*flug)*w;ov[I.LLP]-=1.25*k*w;ov[I.LRP]-=1.0*k*w;ov[I.LLA]+=.14*k*w;ov[I.LRA]+=.1*k*w;ov[I.TP]+=(.62*k+.07*b-.05*flug)*w;ov[I.TY]+=(.12*k-.14*ta)*w;ov[I.NP]+=(.1*k+.36*b*(1-flug)-.42*flug)*w;ov[I.NY]+=(-.1*b-.2*ta)*w;ov[I.TR]+=(.03*wi*b+.05*ta)*w}
 const _p=new THREE.Vector3(),_h=new THREE.Vector3(),_q=new THREE.Quaternion(),_z=new THREE.Vector3(),_e=new THREE.Euler();
 // Hände nach der Pose an den Stein legen; ruft tun.js/chars.js je Bild nur für die eigene Figur auf
 function nach(H){if(!F||H.lastAct!=='aufheben'||!H.act)return;const t=H.actT,B=H.B,sh=B.armR.position,T=B.torso;T.updateMatrixWorld(true);const lok=(x,y,z,o)=>T.localToWorld(o.set(sh.x+x,sh.y+y,sh.z+z)),wi=t>Z.wisch[0]&&t<Z.wisch[1]?Math.sin((t-Z.wisch[0])*21):0,u=cl((t-Z.wurf)/(Z.fang-Z.wurf),0,1);
  const ho=.05*st(Z.wurf-.22,Z.wurf-.1,t)*(1-st(Z.wurf-.1,Z.wurf+.02,t))+.05*st(Z.fang-.02,Z.fang+.08,t)*(1-st(Z.fang+.08,Z.fang+.24,t));
  lok(.1,-.15-ho+.05*st(Z.wurf-.1,Z.wurf+.03,t)*(1-st(Z.wurf+.03,Z.fang-.06,t)),.27,_p);
  if(t<Z.hoch){_z.set(F.x,F.y+.13,F.z);_p.lerpVectors(_z,_p,st(Z.fest,Z.hoch,t))}
  if(t>Z.fang+.1){lok(-.03,-.37,.06,_z);_p.lerp(_z,st(Z.fang+.12,Z.tasche-.08,t))}
  const w=st(.08,Z.griff-.06,t)*(1-st(Z.tasche,Z.ende-.02,t));ARME.greif(H,1,_p.x,_p.y,_p.z,w,1.5);
  // linke Hand wischt den Stein sauber
  const l=st(Z.wisch[0]-.16,Z.wisch[0],t)*(1-st(Z.wisch[1],Z.wisch[1]+.18,t));if(l>.01){/* erst seitlich vor, dann an den Stein: So geht die Hand nie durch die Jacke */lok(mix(.44,.17,st(.25,1,l))+.035*wi,mix(-.26,-.06,l)+.02*Math.abs(wi),mix(.16,.29,st(0,.6,l)),_z);ARME.greif(H,-1,_z.x,_z.y,_z.z,cl(l*2.5,0,1),1.5)}
  ARME.hand(H,1,_h);F.hand=[_h.x,_h.y,_h.z]}
 // Der ganze Ablauf mit Stein. a = {id,h,yaw,laut,staub}
 async function los(id,h,yaw,laut){const k=h.k||1,y0=h.y||0,M=new THREE.Matrix4(),E=new THREE.Vector3(1,1,1),P=new THREE.Vector3(),ruh=new THREE.Vector3(h.x,y0,h.z);F={x:h.x,y:y0+.06,z:h.z,hand:null};let ok=false,fertig=false,n=0;
  const tun=CHARS.avatarDo('aufheben',Z.ende,{yaw}).then(r=>{fertig=true;ok=r});
  await new Promise(res=>{const T=[[Z.griff,()=>laut('tipp')],[Z.fest+.02,()=>{CHARS.staub(h.x,h.z,.22,7,'erde',.08);laut('rupf')}],[Z.wisch[0]+.05,()=>staubHand(2)],[Z.wisch[0]+.34,()=>staubHand(2)],[Z.wurf,()=>laut('heben')],[Z.fang,()=>laut('tipp')],[Z.tasche-.06,()=>laut('pop')]];
   const staubHand=q=>{if(F&&F.hand)CHARS.staub(F.hand[0],F.hand[2],.1,q,'erde',F.hand[1]-y0)};let start=null;
   const bild=()=>{if(fertig){res();return}requestAnimationFrame(bild);const H=CHARS.haende(),t=H.t;while(n<T.length&&t>=T[n][0]){T[n][1]();n++}
    if(t<Z.fest){WORLD.hindForm(id,null);return}if(!F.hand)return;const s=Math.sin(H.yaw),c=Math.cos(H.yaw);
    P.set(F.hand[0]+s*.05,F.hand[1]+.02,F.hand[2]+c*.05);if(t<Z.hoch){if(!start)start=ruh.clone();P.lerpVectors(start,P,st(Z.fest,Z.fest+.22,t))}
    const u=(t-Z.wurf)/(Z.fang-Z.wurf);let kipp=.25*st(Z.fest,Z.hoch,t)+(t>Z.wisch[0]&&t<Z.wisch[1]?.4*Math.sin((t-Z.wisch[0])*7):0);
    if(u>0&&u<1){if(!F.ab)F.ab=P.clone();const an=P.y;P.set(P.x,mix(F.ab.y,an,u)+.62*4*u*(1-u),P.z);kipp+=u*Math.PI*2}
    _q.setFromEuler(_e.set(kipp*c,H.yaw*.2,-kipp*s));E.setScalar(t>Z.tasche-.2?Math.max(.001,1-st(Z.tasche-.2,Z.tasche-.03,t)):mix(1,.78,st(Z.fest,Z.hoch,t)));M.compose(P,_q,E);WORLD.hindForm(id,{frei:M})};bild()});
  await tun;F=null;return ok}
 return{ORTE,Z,form,pose,nach,los}})();
