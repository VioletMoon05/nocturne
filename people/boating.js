import * as THREE from 'three'
import { arrival } from './board.js'
import { welcome } from './quay.js'
import { mooring,waterLevel } from '../city/river.js'
import { sin,cos,abs,mix,damp,smooth } from './form.js'
import { createVesper } from './vesper.js'
import { createCaptain } from './helmsman.js'
import { motorboat } from './navigation.js'
import { createRiverLens } from './riverView.js'

export const gangway=[222.72,.12,46.72,Math.PI]
const inWater=(water,x,z,t)=>water?.height(x,z,t)??waterLevel

export function createBoating(context,hero,state,cast) {
  const {city,camera,water,sound}=context
  const motor=motorboat(city),b=motor.state
  b.boarding=false
  b.signal=0
  b.step=0
  state.boat=b
  state.boating=false
  const crew=welcome(cast,hero)
  const captain=createCaptain(hero),lens=createRiverLens(city,camera,b)
  const position=b.position,rotation=new THREE.Euler(0,0,0,'YXZ')
  const p=hero.position
  // Build with the other carriages, while their programs are linking.
  // The boat stays hidden until one can see the pier from the approach.
  const hull=createVesper(context)
  let horn=0,departing=false

  function invite(){
    return !b.active&&p.y<.5&&p.x>219.88&&p.x<225.66&&p.z>45.77&&p.z<48.43
  }
  function release() {
    if(b.active) {
      captain.end()
      hero.mesh.userData.river=false
      hero.active=true
    }
    crew.reset()
    motor.park()
    b.boarding=false
    b.step=0
    lens.reset()
    state.boating=false
    horn=0
  }
  function board(jump=false){
    lens.reset()
    motor.depart(jump)
    state.boating=true
    p.copy(position)
    hero.mesh.userData.river=true
    b.boarding=b.moored=!jump
    b.step=0
    departing=true
  }
  function start(){
    b.boarding=b.moored=false
    b.step=arrival
    sound?.play?.('launchStart',position.x,position.y+.81,position.z)
  }
  function land(){
    release()
    p.set(gangway[0],gangway[1],gangway[2])
    hero.mesh.rotation.set(0,gangway[3],0)
  }
  function act(code){
    if(code==='KeyF'&&horn<=0) {
      horn=1.063
      b.signal++
      sound?.play?.('launchHorn',p.x,p.y+.79,p.z)
    }
    if(code==='KeyC') {
      if(b.boarding)start()
      lens.cycle()
    }
    if(code==='KeyE') {
      if(b.returning||Math.hypot(position.x-mooring[0],position.z-mooring[2])<3.36) {land();return true}
      motor.home()
      lens.reset()
      departing=true
    }
    return false
  }
  function hullPose(dt,t) {
    const {x,z}=position
    const s=sin(b.yaw),c=cos(b.yaw),speed=abs(b.speed)
    const bow=inWater(water,x+2.24*s,z+2.24*c,t)
    const stern=inWater(water,x-2.24*s,z-2.24*c,t)
    const port=inWater(water,x+.87*c,z-.87*s,t)
    const starboard=inWater(water,x-.87*c,z+.87*s,t)
    const planing=smooth((speed-2.5)/10.29)
    const lift=.076*planing
    const rise=(port+starboard+bow+stern)*.25+lift
    const pitch=(stern-bow)*.19-.043*planing-.007*b.throttle
    const roll=(port-starboard)*.291-.141*b.rate*smooth(.081*speed)
    const settle=dt>0&&!departing?damp(8.3,dt):1
    b.pitch=mix(b.pitch,pitch,settle)
    b.roll=mix(b.roll,roll,settle)
    position.y=mix(position.y,rise,settle)
    rotation.set(b.pitch,b.yaw,b.roll)
    b.quaternion.setFromEuler(rotation)
    hull.root.position.copy(position)
    hull.root.quaternion.copy(b.quaternion)
    hull.drive(b.turn,b.speed,b.throttle)
    departing=false
  }
  function advance(dt,t,input){
    horn=Math.max(0,horn-dt)
    const near=b.active||camera.position.distanceToSquared(position)<132*132||p.distanceToSquared(position)<128*128
    if(!near){
      hull.root.visible=false
      return null
    }
    hull.root.visible=true
    let activeTime=dt
    if(b.boarding) {
      const previous=b.step
      b.step+=dt
      if(previous<.425&&b.step>=.425)sound?.play?.('footstep',222.58,.13,46.16)
      if(previous<.984&&b.step>=.984)sound?.play?.('footstep',222.71,.021,45.56)
      if(b.step>=arrival){
        activeTime=b.step-arrival
        start()
      } else if(b.step>.263&&(abs(input.x)>.064||abs(input.z)>.064||input.brake))start()
    }
    if(b.active&&!b.boarding&&motor.drive(activeTime,input))land()
    hullPose(dt,t)
    if(!b.active)return null
    p.copy(position)
    return lens.shot(dt,t,motor.age)
  }
  function status() {
    if(b.active){
      state.place='boat'
      state.vehicle='Vesper'
      state.speed=abs(b.speed)
      state.firstPerson=lens.inside
      state.hint=b.boarding?'E  ·  Step ashore':b.returning?'E  ·  Step ashore':b.automatic?'WASD  ·  Take the wheel      E  ·  Return':'E  ·  Return to pier      F  ·  Horn'
    } else if(p.y<1&&p.x>203.47) {
      state.place='marina'
      if(invite())state.hint='E  ·  Board Vesper'
    }
  }
  function dispose(){
    captain.dispose()
    hull.dispose()
  }
  return {board,release,act,clear:crew.clear,advance,invite,status,dispose,look:lens.look,zoom:lens.zoom,
    show(t){crew.play(t,b);if(b.active)captain.seat(b,t,lens.inside)},
    get active(){return b.active},get mode(){return ['rivergate','helm','wake'][lens.mode]}}
}
