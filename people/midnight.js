import * as THREE from 'three'
import { abs, angle, smooth } from './form.js'
import { gathering, toastGuests } from './celebration.js'
import { midnightHome, winding } from './winding.js'
import { midnightFrame } from './midnight-view.js'
export { midnightHome }
export function createMidnight(ctx,cast,hero,state) {
  const p=hero.position
  const frame={eye:new THREE.Vector3(),aim:new THREE.Vector3(),fov:48}
  const guests=gathering(cast)
  const here=()=>p.y>95.5 && p.y<96.67 && p.x>83 && p.x<109 && abs(p.z)<13
  function clear(x,y,z){
    if(y<95.5||y>96.67||x<83)return true
    for(const a of guests)if((x-a.position.x)**2+(z-a.position.z)**2<.541**2)return false
    return true
  }
  function invite() {
    return here() && (p.x-midnightHome[0])**2+(p.z-midnightHome[2])**2<4.463
  }
  function begin() {
    p.set(midnightHome[0],midnightHome[1],midnightHome[2])
    hero.mesh.rotation.y=midnightHome[3]
    hero.speed=hero.walk=hero.stride=0
    ctx.midnight?.begin()
    state.midnightView=true
  }
  function release() {
    state.midnightView=false
  }
  function end() {
    release()
    if(ctx.midnight?.active)ctx.midnight.stop()
  }
  function advance() {
    const show=ctx.midnight
    hero.clock=state.midnightView&&show?.active?show:null
    const response=show?.active?smooth((show.time-2.38)/1.242)*smooth((show.duration-show.time)/2.05):0
    for(const a of guests)if(a.companion)a.celebrating=response
    if(!state.midnightView)return null
    if(ctx.midnight && !ctx.midnight.active){release();return null}
    return midnightFrame(frame,ctx.midnight?.time??0,ctx.camera.aspect)
  }
  function perform() {
    if(!ctx.midnight?.active)return
    const t=ctx.midnight.time
    toastGuests(guests,t)
    if(!state.midnightView)return
    if(t<3.633)winding(hero,t)
    else {
      const {rig,bones}=hero
      const head=bones[rig.head],chest=bones[rig.chest]
      const sky=-1.891,turn=angle(hero.mesh.rotation.y,sky,1)-hero.mesh.rotation.y
      const u=smooth((t-3.633)/2.037)*smooth((ctx.midnight.duration-t)/1.42)
      chest.rotation.y+=.436*turn*u
      head.rotation.y+=.56*turn*u
      head.rotation.x-=u*(.241+.053*Math.sin(1.73*t))
    }
  }
  return {here,invite,clear,begin,release,end,advance,perform}
}