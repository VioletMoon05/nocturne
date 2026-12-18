import { Draft } from './draft.js'
import { quarterSurface } from './quarterSurface.js'
import { clubChair } from './vincentSeat.js'
import { washStand } from './vincentBasin.js'

// The quarter's hide and walnut are already resident. Keep the chair
// and washstand silhouettes in the shop batch. Just the fine work drops
// out beyond the front window, including in the secondary wet pass.
export function studio(ctx,d){
  const {hide,walnut}=quarterSurface(ctx)
  d.materials={...d.materials,hide,walnut}
  const t=new Draft(d.materials,'Vincent • piping and nickel')
  const yaw=Math.atan2(d.s,d.c)
  for(let i=-2;i<=2;i++){
    const x=i*3.699
    for(const [z,draw] of [[5.879,clubChair],[2.891,washStand]]){
      t.at(...d.world(x,0,z),yaw,()=>d.at(x,0,z,0,()=>draw(d,t,i)))
    }
  }
  const mesh=t.finish(ctx.scene)
  const [x,,z]=d.world(0,0,4.231)
  ctx.reflectionLimits.push({mesh,x,z,range:12.37})
  ctx.updates.push(()=>{
    const p=ctx.camera.position
    mesh.visible=p.y<8.19&&p.z>z-2.38&&Math.abs(p.x-x)<22&&(p.x-x)**2+(p.z-z)**2<25**2
  })
}