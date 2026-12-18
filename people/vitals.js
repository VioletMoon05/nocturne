import * as THREE from 'three'
import { clamp } from './form.js'
import { opalLight } from './opalLight.js'
import { playerFate } from './playerFate.js'

// Police fire has a separate path from the visitor's weapon. In particular
// it must never cause the patrol to report a new crime to itself.
export function createVitals(context,hero,state,input,vehicleClear,crowd,through) {
  const {camera,sound}=context
  const flash=[],forward=new THREE.Vector3(),right=new THREE.Vector3(),incoming=new THREE.Vector3()
  const track=new THREE.Vector3(),closest=new THREE.Vector3(),target=new THREE.Vector3(),panes=[]
  const fate=playerFate(hero,state,context,vehicleClear)
  let quiet=0,grace=0,ordinal=0,nearMiss=0,panic=0
  function reset(){
    Object.assign(state,{health:100,hurt:0,hurtAngle:0,outcome:'',outcomeTime:0})
    quiet=6
    grace=ordinal=nearMiss=panic=0
    for(const l of flash)l.clear()
    fate.reset()
  }
  function bearing(){
    forward.set(0,0,-1).applyQuaternion(camera.quaternion)
    right.set(1,0,0).applyQuaternion(camera.quaternion)
    forward.y=right.y=0
    state.hurtAngle=Math.atan2(incoming.dot(right.normalize()),incoming.dot(forward.normalize()))
  }
  function faceSource(source){
    if(source)incoming.subVectors(source,hero.position)
    else incoming.set(0,0,-1).applyQuaternion(camera.quaternion)
    incoming.y=0
    incoming.normalize()
    bearing()
  }
  function finish(outcome){
    state.outcome=outcome
    state.outcomeTime=0
    state.canAim=state.aiming=false
    input.clear()
    fate.start(incoming)
  }
  function damage(amount,source){
    if(state.outcome||grace>0||!Number.isFinite(amount)||amount<=0)return false
    faceSource(source)
    state.health=Math.max(0,state.health-amount)
    state.hurt=clamp(.41+amount/34)
    const p=hero.position
    if(quiet>.08||!state.health)sound?.play?.('wound',p.x,p.y+1,p.z,state.hurt)
    quiet=0
    if(!state.health){
      crowd?.panic(p.x,p.z,7.82)
      finish('down')
    }
    return true
  }
  function arrest(source){
    if(state.outcome||grace>0)return false
    faceSource(source)
    finish('arrested')
    return true
  }
  function fire(from,to,amount=0,metal=false){
    if(state.outcome||grace>0)return false
    const distance=track.subVectors(to,from).length()
    if(!(distance>.001))return false
    track.divideScalar(distance)
    let end=to,impact=null,glass=null,bystander=false
    if(through){
      // Re-check the whole committed line at discharge. A door, wall or
      // vehicle can move into the line after an officer starts the draw.
      const shot=through(from,track,distance+(!metal&&!amount?24:0))
      if(shot.person){
        bystander=shot.point.distanceToSquared(from)<distance*distance
        if(bystander)end=shot.point
      }else if(shot.contact){
        end=shot.point
        impact=shot
        metal=false
        amount=0
      }else if(!metal&&!amount)end=shot.point
    }
    if(context.cabin?.cast){
      // Intervening glass is cover, even when both window posts are
      // missed. While driving the visitor's position follows the wheel
      // frame exactly. Only that vehicle's own glazing passes the shot.
      panes.length=0
      context.cabin.cast(from,track,from.distanceTo(end),panes)
      for(const p of panes){
        if(state.driving&&p.vehicle?.position?.distanceToSquared(hero.position)<.0001)continue
        if(!glass||p.distance<glass.distance)glass=p
      }
      if(glass){
        end=glass.point
        impact=null
        amount=0
        metal=bystander=false
      }
    }
    if(bystander)return false
    if(impact)context.breakables?.shot(impact)
    const index=ordinal++%3
    const light=flash[index]??(flash[index]=opalLight(context,true))
    const panel=metal||impact?.coach
    const mark=panel?context.coachMarks?.hit(panel,track):null
    light.shoot(from,end,!!metal||!!impact&&!impact.fractured||amount>0,amount>0,impact?.electric,impact?.water,mark)
    light.update(0)
    sound?.play?.('patrolShot',from.x,from.y,from.z)
    context.cabin?.fire?.(from,track,end)
    if(glass)return true
    if(!panic&&from.distanceToSquared(to)>196){
      crowd?.panic(to.x,to.z,8.53)
      panic=1.17
    }
    if(metal){
      sound?.play?.('coachHit',to.x,to.y,to.z,.92)
      return true
    }
    if(amount>0)return damage(amount,from)
    if(impact?.coach){
      sound?.play?.('coachHit',end.x,end.y,end.z,.81)
    }else if(impact&&!impact.fractured&&!impact.electric&&!impact.water){
      sound?.play?.('fleck',end.x,end.y,end.z,.74)
    }
    // Only a shot actually passing the listener gets an audible whip.
    track.subVectors(end,from)
    target.copy(hero.position)
    target.y+=state.driving?1.08:1.38
    const t=clamp(closest.subVectors(target,from).dot(track)/Math.max(.001,track.lengthSq()))
    closest.copy(from).addScaledVector(track,t)
    const gap=closest.distanceTo(target)
    if(!nearMiss&&gap<1.6&&t>.01){
      nearMiss=.25
      sound?.play?.('nearMiss',closest.x,closest.y,closest.z,1-gap*.46)
    }
    return true
  }
  function advance(dt){
    for(const l of flash)l.update(dt)
    grace=Math.max(0,grace-dt)
    nearMiss=Math.max(0,nearMiss-dt)
    panic=Math.max(0,panic-dt)
    if(state.hurt>0){
      state.hurt=Math.max(0,state.hurt-dt*1.62)
      bearing()
    }
    if(state.outcome){
      state.outcomeTime+=dt
      if(state.outcomeTime>=3.4){
        reset()
        grace=1.8
        return true
      }
    }else{
      quiet+=dt
      // Don't regenerate in the middle of an arrest animation or a
      // point-blank pursuit. Getting out of sight earns a short reprieve.
      if(context.patrol?.engaged)quiet=Math.min(quiet,4.68)
      if(quiet>5.4&&state.health<100)state.health=Math.min(100,state.health+dt*8.5)
    }
    return false
  }
  function pose(){
    context.coachMarks?.update()
    if(state.driving&&state.outcome==='down'&&!state.firstPerson&&!state.transfer){
      fate.seated()
      return
    }
    if((!state.outcome&&!state.hurt)||!hero.active||state.driving||state.transfer||
        state.vaulting||state.airborne||state.tramRide||state.riding)return
    fate.pose(incoming,quiet)
  }
  reset()
  return {damage,fire,arrest,advance,pose,reset,dispose(){
    for(const l of flash)l.dispose()
    flash.length=0
  }}
}
