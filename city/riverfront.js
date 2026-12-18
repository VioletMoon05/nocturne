import { cargoLine } from './mill.js'
import { strand } from './strand.js'
import { basins } from './basins.js'
import { southPoint } from './beacon.js'
import { aurelia } from './aurelia.js'
import { northStar } from './northStar.js'
import { boulevard } from './esplanade.js'
import { wharf } from './wharf.js'
import { blackwater } from './lockHouse.js'
import { sounding } from './sounding.js'
import { crossings } from './crossings.js'
import { ferryHall } from './passage.js'
import { quays } from './quays.js'
import { riverSkyline } from './watersky.js'
import { bascule } from './bascule.js'
import * as THREE from 'three'
import { bridgeZ } from './river.js'

const ease=THREE.MathUtils.smoothstep

// Each leaf weighs against the same eccentric. A sufficiently long detent at
// either end lets a reversing boat finish its turn without starting a new lift.
function tender(ctx,leaves) {
  let progress=0,aboard=false,lastX=0,lastZ=0,testing=0,watching=false
  ctx.updates.push((dt,time,people)=>{
    const boat=people?.state?.boat
    const underWay=!!(boat?.active&&boat.position)
    const foot=people?.hero?.position
    const visitor=!underWay&&foot&&foot.y>5&&foot.y<6&&foot.x>212&&foot.x<241&&Math.abs(foot.z-bridgeZ)<5.61
    if(visitor&&!watching&&testing<=0&&progress<.03)testing=10.148
    watching=visitor
    if(underWay)testing=0
    if(testing>0)testing=Math.max(0,testing-dt)
    const distance=underWay?Math.abs(boat.position.z-bridgeZ):Infinity
    // Y can be used again from the helm, including while the bridge was
    // closing on the opposite leg. Start the mechanism at the same phase
    // as an uninterrupted approach at the Vesper's cruising speed.
    const jumped=underWay&&(!aboard||Math.abs(boat.position.z-lastZ)>20||Math.abs(boat.position.x-lastX)>20)
    if(jumped)progress=Math.max(0,Math.min(1,(73-distance)/(13*4.8)))
    else if(testing>0||distance<73 || (progress>0&&distance<84)) progress=Math.min(1,progress+dt/4.8)
    else progress=Math.max(0,progress-dt/5.72)
    if(underWay){lastX=boat.position.x;lastZ=boat.position.z}
    aboard=underWay
    const angle=68*Math.PI/180*ease(progress,0,1)
    ctx.nav.setBridge(angle)
    for(const leaf of leaves)leaf(angle)
  })
}

export function* buildRiverfront(ctx) {
  const root=new THREE.Group()
  root.name='Rivergate • estuary'
  root.userData.river=true
  ctx.scene.add(root)
  riverSkyline(ctx,root)
  quays(ctx,root)
  ferryHall(ctx,root)
  yield .17
  for(const progress of boulevard(ctx,root))yield .17+.30*progress
  yield .47
  wharf(ctx,root)
  yield .51
  // Register the drive before the keeper's repeaters and signal bell.
  // The moving spans stay last in the scene's existing draw order.
  const leaves=[]
  tender(ctx,leaves)
  blackwater(ctx,root)
  yield .56
  sounding(ctx,root)
  crossings(ctx,root)
  yield .69
  aurelia(ctx,root)
  yield .78
  northStar(ctx,root)
  southPoint(ctx,root)
  basins(ctx,root)
  yield .88
  strand(ctx,root)
  cargoLine(ctx,root)
  yield .96
  leaves.push(...bascule(ctx,root))
  ctx.water?.berth?.(root)
  ctx.updates.push(()=>{
    const eye=ctx.camera.position
    root.visible=eye.x>79||eye.y>33
  })
}
