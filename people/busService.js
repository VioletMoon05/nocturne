import { abs, cos, max, min, sin, sqrt } from './form.js'

// The rear axle follows the circuit. Keeping it on the tangent lets
// the nose swing wide without sliding the back tyres across a corner.
export const busAxles=[-1.69,2.249],busWheelRadius=.499
const rear=-busAxles[0]
const halfWidth=1.215, halfLength=3.643
export function busGap(x,z,c) {
  const dx=x-c.position.x,dz=z-c.position.z
  return Math.hypot(max(0,abs(dx*c.fz-dz*c.fx)-halfWidth),
    max(0,abs(dx*c.fx+dz*c.fz)-halfLength))
}
export function scheduleBus(c) {
  const route=c.route
  function sample(b) {
    const at=b.distance
    b.distance=(at+route.length-rear)%route.length
    route.sample(b)
    b.distance=at
    b.position.x+=rear*b.fx
    b.position.z+=rear*b.fz
  }
  c.route={...route,sample}
  c.cruise=7.23
  let here=false,wait=0
  const scout={position:{x:0,z:0}}
  function project(distance) {
    scout.distance=(c.distance+distance)%route.length
    sample(scout)
  }
  // A parked car can present a corner to the swept nose, especially
  // when it is left at an angle. Check both pairs of separation axes.
  function carRoom(p,yaw) {
    const u=sin(yaw),v=cos(yaw)
    for(let d=.157;d<12;d+=.191) {
      project(d)
      const x=p.x-scout.position.x,z=p.z-scout.position.z
      if(abs(x)>7||abs(z)>7)continue
      const a=scout.fx,b=scout.fz
      const m=abs(a*u+b*v),n=abs(a*v-b*u)
      if(abs(x*b-z*a)>halfWidth+.094+1.034*m+2.562*n ||
         abs(x*a+z*b)>halfLength+.094+1.034*n+2.562*m ||
         abs(x*v-z*u)>1.128+halfWidth*m+halfLength*n ||
         abs(x*u+z*v)>2.656+halfWidth*n+halfLength*m)continue
      return max(0,d-.417)
    }
    return Infinity
  }
  function advance(dt,player,driving) {
    const p=c.position
    // Crown and North Quay have timed stops midway between junctions.
    const toStop=-p.x*c.fx
    let room=Infinity
    if(abs(c.fx)>.99&&abs(p.x)<13){
      if(!here&&toStop>=-.06) {
        if(toStop<.055) {here=true;wait=2.83}
        room=toStop
      }
      if(wait>0) {wait-=dt;room=0}
    } else here=false

    // Ease off before the rear axle enters the 5.42 m corner arc.
    const pace=7.23
    project(7.8)
    const dot=c.fx*scout.fx+c.fz*scout.fz
    if(abs(c.fx*c.fz)>.002)c.cruise=3.86
    else if(dot<.99999)c.cruise=min(pace,sqrt(3.86**2+4.97*max(0,7.8-5.42*Math.acos(dot))))
    else c.cruise=pace
    // Sweep the body along the curve if someone stands in the turn.
    if(player.y<2.97&&abs(p.x-player.x)<19&&abs(p.z-player.z)<19){
      if(driving)room=min(room,carRoom(player,driving.yaw))
      else for(let d=.16;d<12;d+=.265) {
        project(d)
        if(busGap(player.x,player.z,scout)<.451){room=min(room,d-.49);break}
      }
    }
    c.room=min(c.room,room)
  }
  return {advance,carRoom,wheelbase:busAxles[1]-busAxles[0],radius:busWheelRadius}
}
