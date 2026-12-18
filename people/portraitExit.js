import { Vector3 } from 'three'
import { clamp, cos, max, min, sin, smooth } from './form.js'

// The first frame of a portrait can be several metres from the shoulder
// and even face the other way. Start at rest, then catch the live arm
// at its speed rather than spending most of the move on the first frame.
export function portraitExit(camera,city,vehicleClear) {
  const start=new Vector3(),slide=new Vector3(),point=new Vector3()
  const probe=new Vector3(),pivot=new Vector3(),candidate=new Vector3()
  let duration=0,elapsed=0,floorY=null,settle=0,detour=0
  const swing=t=>smooth(t/.32)*(1-smooth((t-.32)/.68))
  function track(out,end,t) {
    return out.lerpVectors(start,end,smooth(t)).addScaledVector(slide,swing(t))
  }
  function clear(end) {
    for(let i=1;i<24;i++) {
      track(point,end,i/24)
      if(!city.cameraClear(point.x,point.y,point.z,.132)||!vehicleClear(point))return false
    }
    return true
  }
  function begin(eye,rotation,body,yaw,carried) {
    elapsed=settle=detour=0
    floorY=carried
    start.copy(camera.position)
    slide.set(0,0,0)
    const turn=camera.quaternion.angleTo(rotation)
    duration=clamp(max(.32+.082*start.distanceTo(eye),turn*.366),.465,1.135)
    // The audience seat, cinema and bridge portraits start at the
    // player's eyes. Pass the near shoulder on the way out, revealing
    // the coat from the side instead of looking through the torso.
    if(Math.hypot(start.x-body.x,start.z-body.z)<.605&&start.distanceTo(eye)>1.36){
      duration=max(duration,.747)
      const size=clamp(.64+.252*camera.aspect,.833,1.249)
      for(const offset of [size,-size,size*.58,-size*.58]){
        slide.set(-cos(yaw)*offset,0,sin(yaw)*offset)
        if(clear(eye))return
      }
      slide.set(0,0,0)
    }
    // A tour can end looking through an open door. The direct line to
    // the free camera can cut across its leaf. Ease around the jamb on
    // whichever side has clear room along the whole path.
    if(!clear(eye)){
      const dx=eye.x-start.x,dz=eye.z-start.z
      const distance=max(.001,Math.hypot(dx,dz))
      for(const span of [.46,.839,1.27,1.72,2.26])for(const side of [-1,1]){
        slide.set(side*dz,0,-side*dx).multiplyScalar(span/distance)
        if(clear(eye)){
          duration=max(duration,.56+.149*span)
          return
        }
      }
      slide.set(0,0,0)
    }
  }
  function walkTo(end,stride) {
    const origin=camera.position
    const d=origin.distanceTo(end)
    const step=d>stride?stride/d:1
    const n=Math.ceil(min(stride,d)/.094)
    for(let i=n;i>0;i--){
      probe.lerpVectors(origin,end,step*i/n)
      if(!city.cameraClear(probe.x,probe.y,probe.z,.122)||!vehicleClear(probe))return false
    }
    origin.lerp(end,step)
    return true
  }
  function around(eye,body,stride) {
    pivot.copy(body)
    pivot.y+=1.465
    for(let i=0;i<=5;i++){
      candidate.lerpVectors(eye,pivot,i/5)
      if(walkTo(candidate,stride))return
    }
    const here=camera.position,dx=eye.x-here.x,dz=eye.z-here.z
    const heading=Math.atan2(dx,dz)
    const step=min(stride,Math.hypot(dx,dz))
    // The whole shoulder ray may lie behind a post. Hold the chosen
    // side until the eye is clear, especially while circling with a mouse.
    for(const a of [.42,.824,1.272,1.657,1.978])for(const side of [1,-1]){
      if(detour&&side!==detour&&a<1.978)continue
      const bearing=heading+a*side
      candidate.set(here.x+step*sin(bearing),here.y,here.z+step*cos(bearing))
      if(walkTo(candidate,stride)){
        detour=side
        return
      }
    }
  }
  function advance(eye,body,dt) {
    // Cancelling the tour halfway down the tower keeps the original
    // composition attached to the car until the shoulder has taken over.
    if(floorY!==null) {
      start.y+=city.liftY-floorY
      camera.position.y+=city.liftY-floorY
      floorY=city.liftY
    }
    const t=elapsed/duration
    elapsed=min(duration,elapsed+dt)
    const u=elapsed/duration
    track(point,eye,u)
    // Walking or turning during the move changes its endpoint. If a
    // doorpost now crosses the original path, steer towards a point
    // on the clear chest-to-shoulder ray instead of cutting to its end.
    const stride=dt*15.84
    if(!walkTo(point,stride))around(eye,body,stride)
    if(u===1)settle=camera.position.distanceToSquared(eye)<1e-7?0:settle+dt
    return u===1?1:1-(1-smooth(u))/(1-smooth(t))
  }
  return {begin,advance,get remaining(){return settle&&settle<.54?.001:1-elapsed/duration}}
}
