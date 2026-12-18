import { Draft, HALF } from './draft.js'
import { quarterSurface } from './quarterSurface.js'
import { plazaInlays } from './plazaInlays.js'
import { plazaEntry } from './plazaEntry.js'
import { plazaFlower } from './plazaFlower.js'
import { flowerWiring } from './plazaGlass.js'

// The east face remains a working street shop. Its original six plates,
// awnings, trade, door, corner lamps and suspended blade stay in service.
export function buildPlaza(ctx){
  const blades=ctx.bladeProjections??=new Map()
  const address='1,-2,1'
  blades.set(address,1.362)
  const materials={...ctx.materials,...quarterSurface(ctx),...plazaInlays(ctx)}
  const d=new Draft(materials,'Plaza • Night flowers')
  let wiring
  d.at(61,0,-96,HALF,()=>{
    wiring=flowerWiring(ctx,d)
    plazaEntry(ctx,d,wiring.cut)
    plazaFlower(ctx,d,wiring.cut)
    function volume(u,y,w,top,depth){
      const box=[...d.world(u,y,depth*.5),depth,top-y,w]
      ctx.nav.wall(...box,false,null,true)
      ctx.nav.air(...box)
      if(top>8)ctx.nav.tower(...box,.054,true)
    }
    // The shop base already owns the first 425 mm at pedestrian height.
    // The lower volumes begin underneath the edge of the awning.
    for(const s of [-1,1]){
      volume(s*7.5,2.474,8.517,4.341,1.994)
      volume(s*7.174,5.837,7.517,9.906,2.293)
      volume(s*9.744,9.845,3.342,11.826,1.956)
    }
    // The projecting blade is separate from this fitted elevation.
    volume(-6.534,5.091,.291,9.527,3.532)
    volume(0,3.173,6.356,4.571,2.224)
    volume(0,4.123,24.616,6.723,1.153)
    volume(0,5.714,8.919,14.537,4.536)
  })
  const group=d.finish(ctx.scene)
  wiring.mount(group,address)
  ctx.reflectionLimits.push({mesh:group,x:62,z:-96,range:66})
  ctx.updates.push(()=>{
    const {x,y,z}=ctx.camera.position
    group.visible=y<73 && (x>46||Math.abs(z+96)>13) && (x-61)**2+(z+96)**2<174**2
  })
}
