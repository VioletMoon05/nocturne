import { clamp, smooth, min, max } from './form.js'
import { opalPose } from './opalPose.js'
import { opalLight } from './opalLight.js'
import { streetRay } from './streetRay.js'
import { createVitals } from './vitals.js'
import { coachMarks } from './coachMarks.js'

export function createOpal(context,hero,state,crowd,input,lens,cue,vehicleClear) {
  const {camera,city}=context
  const cast=streetRay(camera,hero,city,crowd,vehicleClear,context)
  const vitals=context.vitals=createVitals(context,hero,state,input,vehicleClear,crowd,cast.through)
  const marks=context.coachMarks=coachMarks(context)
  const pose=opalPose(context,hero,lens)
  const light=opalLight(context)
  let draw=0,pending=0,linger=0,release=0,repeat=0
  let last=2,breath=0,lowering=false,alarm=0
  function holster() {
    input.disarm()
    lowering=false
    pose.hide()
    draw=pending=linger=release=repeat=0
    last=2
    alarm=0
    state.aiming=false
    state.flash=state.hit=0
  }
  function lower() {
    input.disarm()
    pending=linger=repeat=0
    state.aiming=false
    lowering=true
  }
  function reset() {
    holster()
    light.clear()
    state.shots=state.hits=0
  }
  function prepare(dt,available) {
    available=available&&!state.outcome
    state.canAim=available
    if(!available){
      if(draw||input.aiming||input.firing||pending)holster()
      return
    }
    last+=dt
    alarm=max(0,alarm-dt)
    breath+=dt*2.03
    state.flash=max(0,state.flash-dt)
    state.hit=max(0,state.hit-dt)
    release=max(0,release-dt)
    linger=max(0,linger-dt)
    if(input.firing){
      repeat-=dt
      if(repeat<=0){pending=max(pending,.286);repeat=.342}
    } else repeat=0
    const wants=!!(input.aiming||input.firing||pending>0||linger>0)
    state.aiming=wants
    if(wants)lowering=false
    const was=draw
    draw=clamp(draw+dt*(wants?4.97:lowering?-9.67:-3.77))
    if(was===0&&draw>0)cue('opalDraw',hero.position.x,hero.position.y+1.2,hero.position.z)
  }
  function update(dt) {
    let fresh=false,origin
    if(draw>0){
      const lift=smooth(draw)
      // A quick lift at the hand, followed by a slower pulse through
      // the shoulder and one damped correction as the wrist settles.
      const rise=Math.sin(min(1,last/.272)*Math.PI*1.84)*Math.exp(-11*last)*1.91
      const settle=Math.sin(min(1,last/.306)*Math.PI)*Math.exp(-4*last)*1.32
      origin=pose.pose(lift,rise,Math.sin(breath)+.23*Math.sin(breath*2.17),settle)
      // When the view whips around, let the actor pivot into the pose
      // before releasing. The close lens already carries both sleeves.
      const turned=lens.firstPerson||Math.cos(hero.mesh.rotation.y-lens.yaw)>.96
      if(pending&&release<=0&&lift>.918&&turned){
        const trace=cast()
        context.breakables?.shot(trace)
        const {point,direction,person,contact}=trace
        // Only the final reachable segment can shatter windows or hit.
        context.cabin?.fire(trace.origin,direction,point)
        const hit=person&&(person.seated
          ?context.cabin?.hit(person,direction,point)
          :crowd.hit(person,direction.x,direction.z,1,'shot'))
        let mark=null
        if(hit){
          state.hits++
          state.hit=.203
          context.sound?.play?.('wound',point.x,point.y,point.z,.83)
        }else if(contact&&!trace.electric&&!trace.fractured&&!trace.water){
          if(trace.coach){
            mark=marks.hit(trace.coach,direction)
            context.sound?.play?.('coachHit',point.x,point.y,point.z)
          }else cue('fleck',point.x,point.y,point.z)
        }
        // People near the source hear it even if nobody was in the way.
        const far=hero.position.distanceToSquared(point)
        if(!hit||person.seated||far>35)crowd.panic(origin.x,origin.z,13.4)
        if(hit&&person.seated&&far>35)crowd.panic(point.x,point.z,12)
        else if(!hit&&!alarm&&contact&&far>148&&point.y<14){
          crowd.panic(point.x,point.z,8.72)
          alarm=.91
        }
        light.shoot(origin,point,contact&&!trace.fractured,!!hit,trace.electric,trace.water,mark)
        cue('shot',origin.x,origin.y,origin.z)
        state.shots++
        state.flash=.142
        fresh=true
        pending=last=0
        linger=.574
        release=.309
        repeat=.327
      }
      pending=max(0,pending-dt)
    }else pose.hide()
    light.update(fresh?0:dt,origin)
  }
  return {prepare,update,holster,lower,reset,
    get pulse(){return last<.263?Math.sin(last*21.8)*Math.exp(-last*15.7)*draw:0},
    get weight(){return smooth(draw)},
    request(){if(!state.outcome)pending=.37},
    dispose(){light.dispose();pose.dispose();vitals.dispose();marks.dispose()}
  }
}
