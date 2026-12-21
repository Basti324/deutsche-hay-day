import asyncio, sys, json
sys.path.insert(0, '/home/claude/hof/test')
from chef_lib import *
async def main():
    async with async_playwright() as p:
        R = Run(); pg = await R.start(p, 390, 844)
        r = await R.ev("""()=>{const W=window.__G.WORLD;const out={};W.scene.traverse(o=>{if(!(o.isMesh||o.isInstancedMesh))return;if(!o.castShadow)return;let v=true,p=o;while(p){if(!p.visible){v=false;break}p=p.parent}if(!v)return;
 const k=(o.name||o.type).replace(/[-_ ]?\\d+.*$/,'');const g=o.geometry;const t=(g.index?g.index.count:g.attributes.position.count)/3*(o.isInstancedMesh?o.count:1);out[k]=out[k]||[0,0];out[k][0]++;out[k][1]+=Math.round(t)});return out}""")
        print(json.dumps(r, ensure_ascii=False))
        await R.b.close()
asyncio.run(main())
