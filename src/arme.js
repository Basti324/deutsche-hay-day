/* ====== ARME ======
 Bastian, 27.12.2026: „Die Hand und armbewegungen von Heinz und der Hauptfigur sind auch immernoch komisch, finde dafür eine nachhaltige Lösung dass es nicht immer so in jeder szene aussieht“
 Hier steht an EINER Stelle, wie ein Arm eine Stelle erreicht, für die Filme (film.js) und für alle Arbeiten im Spiel (tun.js, ernte.js, holz.js, schirm.js):
 1. Oberarm und Unterarm sind immer gleich lang, der Ellbogen beugt sich. Vorher wurde der ganze Arm gestaucht.
 2. Der Ellbogen sucht sich selbst einen Weg außen am Körper und am Kopf vorbei (Umriss am echten Netz der Figur gemessen).
 3. Was trotzdem noch im Körper steckt, wird herausgedreht.
 Alles in Maßen des Oberkörper-Knochens; Ruhelage der Figur = Punkt + torso.userData.w. test/arme.js misst alle Filme nach. */
const ARME=(()=>{const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),cl=(v,a,b)=>v<a?a:v>b?b:v,ST=.04,NB=28,KOPF=[.97+.372,.4],OA=.185,UA=.19,_u=V(0,-1,0),_a=V(),_b=V(),_c=V(),_d=V(),_q=new THREE.Quaternion(),_r=new THREE.Quaternion();
 // Umriss des Körpers je 4 cm Höhe: halbe Breite, Bauch vorn, Rücken hinten
 function umriss(geo,bi){const g=geo.userData;if(g.umriss)return g.umriss;const R=[];for(let i=0;i<NB;i++)R.push([.0,0,0]);const P=geo.attributes.position,I=geo.attributes.skinIndex;for(let i=0;i<P.count;i++){const n=I.getX(i);if(n!==bi.torso&&n!==bi.hips)continue;const k=Math.floor(P.getY(i)/ST);if(k<0||k>=NB)continue;const r=R[k],x=Math.abs(P.getX(i)),z=P.getZ(i);if(x>r[0])r[0]=x;if(z>r[1])r[1]=z;if(-z>r[2])r[2]=-z}
  for(const r of R){r[0]=Math.min(r[0],.27);r[1]=Math.min(r[1],.3);r[2]=Math.min(r[2],.3)}return g.umriss=R}
 // Wie tief steckt p (Oberkörper-Knochen) mit Dicke r im Körper? Richtung nach außen in n. seite ±1: Arme weichen eher zur eigenen Seite aus
 function tiefe(U,w,kopf,p,r,n,seite){const x=p.x+w[0],y=p.y+w[1],z=p.z+w[2],k=y/ST-.5,i=Math.floor(k),f=k-i,A=U[i],B=U[i+1];let t=0;if(A&&B&&A[0]&&B[0]){const a=A[0]+(B[0]-A[0])*f+r,j=z>0?1:2,b=A[j]+(B[j]-A[j])*f+r,e=Math.hypot(x/a,z/b);if(e<1){n.set(x/(a*a)+seite*.35/a*(1-e),0,z/(b*b));if(n.lengthSq()<1e-6)n.set(seite,0,.3);n.normalize();t=(1-e)*Math.min(a,b)}}
  if(kopf){_d.copy(p).sub(kopf);const l=_d.length(),R=KOPF[1]+r;if(l<R&&R-l>t){t=R-l;n.copy(_d);n.y-=.1;n.x+=seite*.08;n.normalize()}}return t}
 const kopfOrt=(B,o=V())=>o.set(0,KOPF[0]-B.head.userData.w[1],0).applyQuaternion(B.head.quaternion).add(B.head.position);
 const _e=V(),_n=V(),_k=V(),_s=V(),_m=V(),_best=V();
 /* Ellbogen: Kreis um die Linie Schulter→Handgelenk. Gewünscht ist pol, davon wird so weit abgewichen, bis Ober- und Unterarm frei liegen.
    Gemittelt über alle Winkel, dadurch wandert der Ellbogen weich und springt nie */
 function ellbogen(S,Wr,pol,a,b,K,out){_k.copy(Wr).sub(S);const L=_k.length()||.001,d=cl(L,.03,(a+b)*.9995);_k.divideScalar(L);_s.copy(pol).addScaledVector(_k,-pol.dot(_k));if(_s.lengthSq()<1e-5)_s.set(0,0,-1).addScaledVector(_k,_k.z);_s.normalize();const c=cl((a*a+d*d-b*b)/(2*a*d),-1,1),h=a*Math.sqrt(1-c*c);
  if(!K||h<.012)return out.copy(S).addScaledVector(_k,a*c).addScaledVector(_s,h);_m.crossVectors(_k,_s);let sw=0,X=0,Y=0;
  for(let i=-12;i<=12;i++){const g=i*.17,cg=Math.cos(g),sg=Math.sin(g);_e.copy(S).addScaledVector(_k,a*c).addScaledVector(_s,h*cg).addScaledVector(_m,h*sg);let k=.11*g*g;const t0=tiefe(K.U,K.w,K.kopf,_e,.06,_n,K.v);_b.copy(_e).lerp(Wr,.5);const t1=tiefe(K.U,K.w,K.kopf,_b,.055,_n,K.v);k+=t0*34+t1*34+Math.max(0,_e.y-S.y-.03)*4+Math.max(0,.1-(_e.x+K.w[0])*K.v)*6;const q=Math.exp(-k*3.2);sw+=q;X+=cg*q;Y+=sg*q}
  const g=Math.atan2(Y/sw,X/sw);return out.copy(S).addScaledVector(_k,a*c).addScaledVector(_s,h*Math.cos(g)).addScaledVector(_m,h*Math.sin(g))}
 const koerper=(H,v)=>({U:umriss(H.geo,H.bi),w:H.B.torso.userData.w,kopf:kopfOrt(H.B),v});
 /* Hand an eine Stelle der Welt. s 1 rechts, -1 links; w wie fest (0…1); mx = wie weit der Arm sich notfalls streckt.
    Ist etwas am Arm fest (Axt, Säge …), bleibt er gerade wie bisher */
 const _P=V(),_E=V(),_pol=V();
 function greif(H,s,x,y,z,w=1,mx=1.6){if(w<.002)return;const B=H.B,A=s>0?B.armR:B.armL,el=s>0?B.ellR:B.ellL,v=s>0?-1:1;_P.set(x,y,z);B.torso.worldToLocal(_P);_a.copy(_P).sub(A.position);const L=_a.length()||.001,G=OA+UA,k=L>G?cl(L/G,1,mx):1;
  if(!H.K)H.K={U:null,w:B.torso.userData.w,kopf:V(),v:1};H.K.U=umriss(H.geo||H.mesh.geometry,H.bi||H.bones.idx);H.K.v=v;kopfOrt(B,H.K.kopf);
  if(k>1||!el){_c.copy(_a).divideScalar(L);_q.setFromUnitVectors(_u,_c);_r.identity()}
  else{_pol.set(v*.75,-1,-.55);ellbogen(A.position,_P,_pol,OA,UA,H.K,_E);_E.sub(A.position).normalize();_q.setFromUnitVectors(_u,_E);_E.multiplyScalar(OA).add(A.position);_c.copy(_P).sub(_E).normalize().applyQuaternion(_r.copy(_q).invert());_r.setFromUnitVectors(_u,_c)}
  A.quaternion.slerp(_q,w);if(el)el.quaternion.slerp(_r,w);A.scale.set(1,1+(k-1)*w,1);H.armLang=1;A.updateMatrixWorld(true)}
 // Wo ist die Hand gerade?
 const hand=(H,s,o=V())=>{const e=s>0?H.B.ellR:H.B.ellL;return e?o.set(0,-UA,0).applyMatrix4(e.matrixWorld):o.set(0,-OA-UA,0).applyMatrix4((s>0?H.B.armR:H.B.armL).matrixWorld)};
 /* Letzter Blick auf den fertigen Arm: Steckt Ellbogen, Unterarm oder Hand im Körper oder im Kopf, dreht sich der Arm an der Schulter heraus. L = [[Punkt im Oberkörper, Dicke], …] rechnet pkt() nach jeder Drehung neu */
 function heraus(arm,K,pkt,stark=1,runden=3){let m=0;for(let i=0;i<runden;i++){let t=0,P=null;for(const[p,r]of pkt()){const q=tiefe(K.U,K.w,K.kopf,p,r,_n,K.v);if(q>t){t=q;P=_a.copy(p);_c.copy(_n)}}if(t<.002)break;m=Math.max(m,t);P.sub(arm.position);const l=P.length()||.01;_b.crossVectors(P,_c);const n=_b.length();if(n<1e-4)break;_r.setFromAxisAngle(_b.divideScalar(n),Math.min(.5,t*1.05/l)*stark);arm.quaternion.premultiply(_r)}return m}
 return{umriss,tiefe,ellbogen,koerper,kopfOrt,greif,hand,heraus,OA,UA}})();
