import { Draft, HALF } from './draft.js'
import { marloweCorner } from './marloweCorner.js'
import { marloweFront } from './marloweFronts.js'
import { marloweCrest } from './marloweCrests.js'

export function marlowe(ctx,d){
  marloweCorner(ctx,d)
  for(const west of [true,false]){
    d.at(west?35:48,0,west?-48:-61,west?-HALF:Math.PI,()=>{
      marloweFront(d,west)
      marloweCrest(ctx,d,west)
    })
  }
}

export function buildMarlowe(ctx){
  const d=new Draft(ctx.materials,'Orchard • Marlowe and Aurore')
  marlowe(ctx,d)
  const mesh=d.finish(ctx.scene)
  ctx.reflectionLimits.push({mesh,x:38,z:-58,range:58})
  ctx.updates.push(()=>{
    const p=ctx.camera.position
    mesh.visible=p.y<68&&(p.x-38)**2+(p.z+58)**2<143*143
  })
}
