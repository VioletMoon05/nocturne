import { createPassengers } from './passengers.js'
import { welcomeBow } from './motion.js'
import { pair } from './social.js'
import { atan2,clamp,cos,sin,smooth,max } from './form.js'

// The attendant bows to an arriving guest, presents the launch with
// the left glove, then watches the boat off. The pair at the pier head
// have a separate exchange and glance over during a departure.
export function welcome(cast,visitor) {
  const host=cast.add({role:'maitre',hat:false,variant:4,street:true},221.12,.12,46.63,1.57)
  const lady=cast.add({role:'charleston',woman:true,hat:false,variant:2,street:true,social:true,size:.976},
    210.95,.12,43.18,-2.911)
  const escort=cast.add({role:'gent',hat:true,variant:3,street:true,social:true},
    210.39,.12,42.31,.911)
  pair(lady,escort,1)
  const visit=createPassengers(cast)
  const staff=[host,lady,escort]
  let greet=-1,wave=-1,wasNear=false,moored=false
  function clear(x,y,z) {
    if(y>.5||x<209||x>222.13||z>47.5||z<41.71)return true
    return !staff.some(a=>(x-a.position.x)**2+(z-a.position.z)**2<.517**2)
  }
  function play(t,boat) {
    visit(t,boat)
    const x=visitor.position.x-host.position.x,z=visitor.position.z-host.position.z
    const near=!boat.active&&x*x+z*z<18.6
    if(near&&!wasNear)greet=t
    if(boat.active&&!boat.moored&&moored&&boat.arc<1)wave=t+.237
    wasNear=near
    moored=boat.moored
    if(!host.mesh.visible)return
    const phase=t-greet,off=t-wave
    const bow=welcomeBow(greet>=0?phase:0)
    const go=wave>=0?smooth(off/.65)*smooth((3.638-off)/.73):0
    const reach=max(go,greet>=0?smooth((phase-1.079)/.72)*smooth((3.672-phase)/.934):0)
    const turn=atan2(x,z)-host.mesh.rotation.y
    const yaw=clamp(atan2(sin(turn),cos(turn)),-.875,.875)
    const {bones:b,rig}=host
    b[rig.hip].position.z=.003+bow[0]
    b[rig.hip].rotation.x=bow[1]
    b[rig.chest].rotation.set(.034+bow[2]-bow[1],.273*yaw,bow[3]+.014*sin(t*1.65))
    b[rig.head].rotation.set(bow[4]-bow[2]+.025*sin(t*1.33),yaw*.705+.017*sin(.749*t),bow[5]-bow[3]-.065*reach)
    for(const s of [-1,1]) {
      const leg=rig.legs[s]
      b[leg.hip].rotation.x=-bow[1]+1.18*bow[0]
      b[leg.knee].rotation.x=.044
      b[leg.foot].rotation.x=-.044-1.18*bow[0]
    }
    const left=rig.arms[1],right=rig.arms[-1]
    b[left.upper].rotation.set(.089-.573*bow[2]-.781*reach-.607*go,0,.132+.574*reach)
    b[left.lower].rotation.set(-.529-.219*reach-.498*go,.048,-.494+.911*reach-.462*go)
    b[left.hand].rotation.set(.025-.104*reach,.215-.841*reach,.172+.321*go*sin(8.63*off))
    b[right.upper].rotation.set(.186-.711*bow[2],0,-.126)
    b[right.lower].rotation.set(-.826-.31*bow[2],-.36,.403+.273*bow[2])
    b[right.hand].rotation.set(.217,.098,.026-.227*bow[2])
    for(const arm of [left,right])if(arm.hinge!==undefined)
      b[arm.hinge].quaternion.identity().slerp(b[arm.lower].quaternion,.5)
    if(go)for(const peer of [escort,lady]) {
      const head=peer.bones[peer.rig.head]
      head.rotation.y+=(peer===lady?-.593:.381)*go
    }
  }
  return {play,clear,reset(){greet=wave=-1;moored=wasNear=false}}
}
