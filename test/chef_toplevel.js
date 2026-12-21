// Chef: listet alle Top-Level-Deklarationen im gebauten Modul und prüft Aufrufe fremder Module während des Ladens (IIFE-Körper)
const acorn=require('/opt/npm-tools/node_modules/acorn');
const fs=require('fs');
const src=fs.readFileSync(process.argv[2],'utf8');
const ast=acorn.parse(src,{ecmaVersion:'latest',sourceType:'module'});
const names=[];
for(const n of ast.body){
 if(n.type==='VariableDeclaration')for(const d of n.declarations)names.push(d.id.name);
 else if(n.type==='FunctionDeclaration'||n.type==='ClassDeclaration')names.push(n.id.name);
 else if(n.type==='ImportDeclaration')for(const s of n.specifiers)names.push('import:'+s.local.name);
 else names.push('STMT:'+n.type);
}
console.log('Top-Level:',names.join(', '));
// Aufrufe fremder Module direkt im IIFE-Körper (nicht in inneren Funktionen)
const MODS=['CORE','LAYOUT','DATA','WORLD','CHARS','GAME','UI','MAIN'];
for(const n of ast.body){
 if(n.type!=='VariableDeclaration')continue;
 const d=n.declarations[0];if(!MODS.includes(d.id.name))continue;
 const own=d.id.name;
 let call=d.init; if(!call||call.type!=='CallExpression')continue;
 const fn=call.callee; const body=fn.body;
 // walk, but stop at nested functions
 const hits=[];
 (function walk(node,depth){
  if(!node||typeof node.type!=='string')return;
  if(node!==fn&&(node.type==='FunctionDeclaration'||node.type==='FunctionExpression'||node.type==='ArrowFunctionExpression'))return;
  if(node.type==='MemberExpression'&&node.object.type==='Identifier'&&MODS.includes(node.object.name)&&node.object.name!==own){
   hits.push(node.object.name+'.'+(node.property.name||'?')+' @'+src.slice(0,node.start).split('\n').length);
  }
  for(const k in node){const v=node[k];if(Array.isArray(v))v.forEach(c=>walk(c));else if(v&&typeof v.type==='string')walk(v);}
 })(body);
 console.log(own,'Ladezeit-Zugriffe auf fremde Module:',hits.length?hits.join('; '):'keine');
}
