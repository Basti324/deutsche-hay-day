/* JAHRESZEITENWECHSEL: spielt einen Wechsel und macht Bilder zu genauen Zeiten.
   START=admin node pruefer/schau.js skript test/jahr.js <name> <fruehling|sommer|herbst|winter> <s,s,…> */
module.exports=async({ev,lauf,foto,log,N,arg})=>{const Z=(arg[1]||'1,3,4.6,6.5,8,9.5,11,13').split(',').map(Number);await lauf(800,80);await ev(k=>__G.JAHR.an(k),arg[0]);await new Promise(r=>setTimeout(r,700));let i=0;
for(let k=0;k<900&&i<Z.length;k++){await lauf(50,50);const t=await ev(()=>{const F=__G.JAHR._dbg.F;return F?F.t:-1});if(t<0)break;if(t>=Z[i]){await foto(N+'_'+String(Math.round(t*100)).padStart(4,'0'));i++}}log('Bilder: '+i+' von '+Z.length)};
