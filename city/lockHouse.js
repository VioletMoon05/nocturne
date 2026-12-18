import { Group } from 'three'
import { Draft } from './draft.js'
import { lockEtch } from './lockEtch.js'
import { portalWalk } from './lockPump.js'
import { pumpHouse } from './lockClock.js'
import { quay } from './lockLanding.js'
import { finch } from './lockSkiff.js'
import { lockMist } from './lockMist.js'
import { tideOffice } from './lockOffice.js'
import { gantry } from './lockGantry.js'
import { slip } from './lockSlip.js'
import { hydraulicWorks } from './lockWorks.js'

export function blackwater(ctx,estuary){
  const group=new Group()
  group.name='Blackwater Pump House'
  estuary.add(group)
  lockEtch(ctx)
  const d=new Draft(ctx.materials,'Blackwater • station and spillway')
  const n=new Draft(ctx.materials,'Blackwater • maintenance gallery')
  portalWalk(ctx,d,n,group)
  pumpHouse(ctx,d,n,group)
  hydraulicWorks(ctx,group)
  quay(ctx,d,n)
  tideOffice(ctx,d,n,group)
  gantry(ctx,d,n)
  slip(ctx,d,n)
  finch(ctx,group)
  lockMist(ctx,group)
  d.finish(group)
  const detail=n.finish(group)
  ctx.updates.push(()=>{
    const p=ctx.camera.position,distance=(p.x-220)**2+(p.z+98)**2+p.y**2
    detail.visible=distance<59*59
    group.visible=(p.x>158||p.y>31)&&distance<241*241
  })
}
