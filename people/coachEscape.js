
import * as THREE from 'three'
import { clamp, cos, sin, smooth } from './form.js'
import { localPoint } from './fleet.js'
import { inCar, ride } from './constable.js'

// A threatened driver can leave on either side once the car has stopped.
// Use the same sill, ankle constraints and steering wheel as a patrol exit.
export function civilianExits(fleet,city,crowd,hero,driver,opening,available,cue){
  const point=new THREE.Vector3()
  const live=new Set()
  function door(c,side) {
    if(opening(c,side)<.8)return false
    // Sample the point of dismount last. Its height becomes the exit floor.
    for(const z of [.084,-.59,-1.09]){
      localPoint(c.position,c.yaw,side*1.464,z,point)
      if(!available(point.x,point.z,.28,c)||Math.hypot(point.x-hero.position.x,point.z-hero.position.z)<.704)return false
    }
    return true
  }
  function release(u,flee){
    const {actor:a,car:c}=u
    a.afterPose=null
    c.handoff=c.occupied=false
    a.heading=a.mesh.rotation.y
    a.speed=flee?1.1:0
    a.released=crowd.releaseDriver(a,sin(a.heading)*a.speed,cos(a.heading)*a.speed,c)
    if(!a.released)a.active=a.mesh.visible=false
    u.actor=null
  }
  function finish(u) {
    const c=u.car
    live.delete(u)
    c.bailing=null
    c.handoff=false
    c.setDoor(u.side,0)
  }
  function begin(c) {
    // The left-hand wheel is the quickest route. Cross the bench if the
    // driver's door is against a wall, a pedestrian or the attacking player.
    const side=door(c,1)?1:door(c,-1)?-1:0
    if(!side)return false
    const floor=city.floor(point.x,.12,point.z)
    const a=driver(c.variant)
    const u={car:c,actor:a,side,exit:0,floor,slump:0}
    live.add(u)
    c.bailing=u
    c.handoff=true
    c.cabin.bail=false
    a.active=a.mesh.visible=true
    a.afterPose=()=>{
      ride(u)
      if(!u.settle)return
      // Settle the shoulders into the same last lean the parked driver
      // uses. Let the head fall after the shoulders, not with the seat.
      const t=u.settle.age,w=smooth((t-.104)/.385),lean=c.cabin?.seats[0]?.side||1
      const chest=a.bones[a.rig.chest],head=a.bones[a.rig.head]
      chest.rotation.x+=(.52-chest.rotation.x)*w
      chest.rotation.z+=(.378*lean-chest.rotation.z)*w
      head.rotation.x+=(.783-head.rotation.x)*w
      head.rotation.y+=(.184*lean-head.rotation.y)*w
      head.rotation.z+=(.137*lean-head.rotation.z)*w
    }
    inCar(u)
    // Cast normally throttles animation on distant walkers. An emerging
    // driver must start seated even on the first far-side pavement frame.
    ride(u)
    u.hit=direction=>{
      if(!u.actor)return false
      // Before the hips clear the threshold the body settles in the
      // seat. Past the sill the regular street fall owns the actor.
      if(u.exit<.516){
        u.settle={age:0,start:u.exit}
        return false
      }
      release(u,false)
      u.close=true
      return crowd.hit(a,direction.x,direction.z,1,'shot')
    }
    cue('latch',a.position.x,.86,a.position.z,.78)
    return true
  }
  function update(dt,transfer) {
    for(const c of fleet.cars) {
      const incident=c.cabin
      if(!incident?.bail||c.bailing)continue
      if(c.police||c.handoff||!c.occupied||c===transfer||incident.disabled||incident.age>4.1){
        incident.bail=false
        continue
      }
      if(c.coast||Math.abs(c.speed)>.1||incident.age<.27||incident.retry>incident.age)continue
      if(!begin(c))incident.retry=incident.age+.24
    }
    for(const u of live) {
      const {car:c,side}=u
      if(u.settle){
        // Keep the same figure and the door open until both ankles are
        // back across the sill. Then let the sprung door drift closed.
        const t=u.settle.age+=dt
        u.exit=u.settle.start*(1-smooth(t/.416))
        u.slump=smooth(t/.482)
        inCar(u)
        u.actor.debt=Math.max(.12,u.actor.debt)
        if(t>.525){
          u.actor.active=u.actor.mesh.visible=false
          u.actor.afterPose=null
          u.actor=null
          c.handoff=false
          u.settle=null
          u.close=true
        }
        continue
      }
      if(u.close){
        const q=c.panels.find(p=>p.side===side)
        c.setDoor(side,Math.max(0,q.fraction-dt*2.45))
        if(!q.fraction)finish(u)
        continue
      }
      u.exit=clamp(u.exit+dt/(side>0?1.34:1.706))
      c.setDoor(side,smooth(u.exit/.314)*(1-smooth((u.exit-.81)/.19)))
      inCar(u)
      u.actor.debt=Math.max(.12,u.actor.debt)
      if(u.exit===1){
        release(u,true)
        finish(u)
        cue('shut',c.position.x,.88,c.position.z,.83)
      }
    }
  }
  function reset(){
    for(const u of live){
      if(u.actor)u.actor.active=u.actor.mesh.visible=false
      finish(u)
    }
  }
  return {update,reset}
}
