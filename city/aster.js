import { Draft, cos, sin } from './draft.js'
import { entrances, ends, courtPlan, lanternPlan } from './asterPlan.js'
import { courtStone } from './asterStone.js'
import { courtInk } from './asterInk.js'
import { frontage } from './asterFront.js'
import { court, swifts } from './asterHall.js'
import { lantern, mechanism } from './asterLantern.js'

function passage(ctx,through){
  const {camera,scene,materials,reflectionLimits}=ctx
  const draw=name=>new Draft(materials,name)
  const gates=through?entrances:ends
  const name=through?'Aster Court':'Lantern Passage'
  const z0=through?48:0
  const room=draw(name+' • gallery')
  if(through)court(ctx,room)
  else lantern(ctx,room)
  const hall=room.finish(scene)
  const deck=hall.children.find(mesh=>mesh.material===materials.mosaic)
  // The drive continues out over three dropped kerbs, visible long before
  // a pedestrian rounds the corner far enough to see into the hall.
  if(through)scene.add(deck)
  const mobile=draw(name+(through?' • swifts':' • clockwork city'))
  const origin=through?swifts(mobile):mechanism(mobile)
  const axis=mobile.finish(scene)
  axis.position.set(...origin)
  reflectionLimits.push({mesh:deck},{mesh:axis,x:0,z:z0,range:27})
  for(const mesh of hall.children)if(mesh!==deck)reflectionLimits.push({mesh,x:0,z:z0,range:49})
  const streets=gates.map((gate,index)=>{
    const {x,z,a,half}=gate
    const front=draw(name+' • '+gate.street)
    frontage(ctx,front,gate,index+(through?0:3))
    const mesh=front.finish(scene)
    reflectionLimits.push({mesh,x,z,range:60})
    // The opal panes under each marquee can also be seen through the
    // opening from inside. Keep their glass with its brass leadwork.
    const inward=[materials.metal,materials.sign,materials.lamp,materials.shade]
    const outer=mesh.children.filter(part=>!inward.includes(part.material))
    return {mesh,x,z,c:cos(a),s:sin(a),half,outer}
  })
  // From the street the openings restrict the lines of sight into the
  // galleries. Keep the reverse lintels visible through the opposite arch.
  ctx.updates.push((dt,time)=>{
    const eye=camera.position,x=eye.x,z=eye.z
    const inside=Math.abs(x)<13.2&&Math.abs(z-z0)<13.2&&eye.y<7.25&&(through?z>46.57:z<1.64&&x<7.51)
    if(through)deck.visible=x*x+(z-z0)**2<129*129&&(Math.abs(x)>12.7||z>46.57||eye.y>6.33)
    let visible=inside
    for(const gate of streets){
      const dx=x-gate.x,dz=z-gate.z,r2=dx*dx+dz*dz
      const away=dx*gate.s+dz*gate.c,along=dx*gate.c-dz*gate.s
      const wall=away> -2.59&&r2<129*129
      gate.mesh.visible=inside||wall
      for(const part of gate.outer)part.visible=wall
      if(!visible&&wall&&eye.y<18.31+away*.51&&Math.abs(along)<gate.half+5.96+Math.max(0,away)*1.347)visible=true
    }
    hall.visible=axis.visible=visible
    if(visible){
      axis.rotation.y=time*(through?-.227:.371)
      for(const gate of streets)gate.mesh.visible=true
    }
  })
}

export function buildAster(ctx){
  const fronts=ctx.openFronts??=new Set()
  ctx.retainedFronts=new Set(['0,1,3','0,1,1','0,1,0','0,0,3','0,0,2'])
  for(const key of ctx.retainedFronts)fronts.add(key)
  ctx.materials.mosaic=courtStone(ctx)
  ctx.materials.varnish=courtInk(ctx)
  courtPlan(ctx)
  lanternPlan(ctx)
  passage(ctx,true)
  passage(ctx,false)
}
