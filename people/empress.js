import * as THREE from 'three'
import {WALK} from '../city/navigation.js'
import {axleX,axleZ,radius} from '../city/empressDrive.js'
import {clamp,mix,angle,damp,smooth,sin,cos} from './form.js'

const pi=Math.PI
const landing=177.468,exit=175.792
const sill=181.19,deck=3.174

// The wheel drives the gate and the passenger. During both crossings the
// person walks the same planked bridge that is visible from the street.
export function wheelPassage({camera,city,sound},hero,state,walkLens){
  const wheel=city.wheel
  if(!wheel)return null
  const {drive}=wheel
  const p=hero.position,cab={},start=new THREE.Vector3(),vector=new THREE.Vector3()
  const eye=new THREE.Vector3(),aim=new THREE.Vector3(),frame={eye,aim,fov:58}
  const exitPosition=new THREE.Vector3(axleX,WALK,exit)
  let rest=null,manual=false,follow=1
  let phase='',t=0,elapsed=0,stride=0,visible=true,wasFirst=false
  let zoom=0,heading=0,pitch=0,pan=0,tilt=0,far=false
  let u0=0,v0=0,f0=0,last='',braking=false
  const soundAt=(word,k=1)=>sound?.play?.(word,p.x,p.y+1,p.z,k)
  function set(next){
    state.wheelPhase=phase=next
    state.onWheel=!!phase
    t=0
  }
  function invite(){
    return !phase&&p.y>=0&&p.y<.381&&Math.abs(p.x-axleX)<1.843&&p.z>174.855&&p.z<178.11
  }
  function call(first){
    if(!invite()||state.wanted||!drive.call())return false
    start.copy(camera.position)
    camera.getWorldDirection(vector)
    u0=Math.atan2(vector.x,vector.z)
    v0=-Math.asin(clamp(vector.y,-1,1))
    f0=camera.fov
    wasFirst=first
    visible=!first
    far=braking=manual=false
    rest=null;follow=1
    t=elapsed=stride=heading=pitch=pan=tilt=zoom=0
    last=drive.mode
    set('call')
    soundAt('bell',.613)
    return true
  }
  function release(){
    if(!phase)return
    drive.release()
    hero.active=true
    visible=true
    state.wheelCar=0
    set('')
  }
  function act(code) {
    if(code==='KeyE'){
      if(phase==='call')release()
      else if(phase==='ride'&&drive.mode==='riding'&&!drive.fast)drive.faster()
    }
    if(code==='KeyC'&&phase==='ride'&&(!braking||p.y>3.71)){
      far=!far
      pan=tilt=zoom=heading=pitch=0
      manual=false
    }
  }
  function look(x,y) {
    if(phase!=='ride')return
    manual=true
    pan=far?clamp(pan-x*.0046,-1.377,1.377):pan-x*.0046
    tilt=clamp(tilt+y*.0037,-1.157,1.049)
  }
  function lens(amount) {
    if(phase==='ride')zoom=clamp(zoom+amount*.029,-26,14)
  }
  function walk(x,z,dt,k){
    const dx=x-p.x,dz=z-p.z,n=Math.hypot(dx,dz)
    const step=Math.min(n,dt*Math.min(k,.236+Math.sqrt(n*6.29)))
    const yaw=n>.042?Math.atan2(dx,dz):z<landing?pi:0
    hero.mesh.rotation.y=angle(hero.mesh.rotation.y,yaw,damp(11.6,dt))
    if(n>.000001){p.x+=dx*step/n;p.z+=dz*step/n}
    p.y=mix(WALK,cab.y-deck,smooth((p.z-sill+.135)/.281))
    stride=dt>0?step/dt:0
    return n<=step+.000001
  }
  function gaze(yaw,down){
    aim.set(eye.x+sin(yaw)*cos(down)*4,eye.y-sin(down)*4,eye.z+cos(yaw)*cos(down)*4)
  }
  function approach(){
    // Keep the operator outside the gate until the back of the coat has
    // cleared it. Dollies along the centre line, then a turn inside the car.
    const u=smooth(elapsed/.784)
    const bring=wasFirst?1:smooth((p.z-179.111)/2.852)
    const gap=mix(2.682,-.023,bring)
    eye.set(mix(start.x,p.x+(.342*(1-bring)),u),
            mix(start.y,p.y+1.556+.081*bring,u),mix(start.z,p.z-gap,u))
    gaze(angle(u0,0,u),mix(v0,.037-.057*bring,u))
    visible=!wasFirst&&gap>.697
    frame.fov=mix(f0,54.1+9*bring,u)
    return frame
  }
  function riding(dt){
    p.set(cab.x+deck*sin(cab.tilt),cab.y-deck*cos(cab.tilt),axleZ-.052)
    const rise=clamp((p.y-WALK)/68)
    if(phase==='turn'){
      const u=smooth(t/1.149)
      hero.mesh.rotation.y=pi*u
      eye.set(p.x,p.y+1.637,p.z+.028-.157*u)
      gaze(pi*u,-.02-.123*u)
      frame.fov=63.1+u*4
      if(t>=1.149) {
        set('ride')
        drive.depart()
      }
      visible=false
      return frame
    }
    const settled=phase==='leave'
    if(settled){pan=tilt=0;zoom=0}
    heading=angle(heading,pan,damp(13.81,dt))
    pitch=mix(pitch,tilt,damp(13.81,dt))
    const range=settled?smooth(t/.39):0
    hero.mesh.rotation.y=pi
    // Look between the first two blocks as the wheel climbs. At the top
    // the lit horizon clears the handrail. A deliberate mouse movement
    // gradually takes full control of the composition.
    const side=(p.x-axleX)/radius
    const level=smooth((rise-.024)/.476)
    const lead=side*(.238+.304*(1-level))
    const crest=smooth((rise-.463)/.514)
    if(far&&!settled) {
      // A second camera rides an imaginary chase crane entirely on the
      // park side of the buildings. The high rail lies outside the lane.
      const a=heading
      const x=mix(p.x,axleX,smooth(rise)*.254)
      const z=166.121+3.243*rise
      eye.set(x+12.497*sin(a),Math.max(1.442,p.y+1.922+6.337*sin(pitch)-5.29*rise),z+5.27*(1-cos(a)))
      aim.set(p.x,p.y+2.312,axleZ)
      frame.fov=mix(frame.fov,51+zoom*.59,damp(9.2,dt))
      visible=true
    }else{
      const down=mix(-.143,.125,level)-.211*crest
      const yaw=pi+heading+lead*(1-range)*follow
      eye.set(cab.x+(deck-1.637)*sin(cab.tilt),cab.y-(deck-1.637)*cos(cab.tilt),p.z-.129)
      gaze(yaw,mix(clamp(down*follow+pitch,-1.33,1.268),.047,range))
      frame.fov=mix(frame.fov,67.1+zoom+5.3*crest*follow,damp(9.2,dt))
      visible=false
    }
    return frame
  }
  function exitRamp(dt){
    // Sample the actual shoulder lens with the player's chosen zoom and
    // translate it with the last few steps. Reveal the traveller once the
    // lens is physically clear of the brim of the hat.
    if(!rest)rest=walkLens.sampleExit(exitPosition,pi,.047,wasFirst)
    const arrived=walk(axleX,exit,dt,1.681)
    eye.set(p.x,p.y+1.637,p.z-.129)
    gaze(pi,.047)
    const u=smooth((178.91-p.z)/(178.91-exit))
    vector.copy(p).sub(exitPosition)
    eye.lerp(rest.eye,u).addScaledVector(vector,u)
    aim.lerp(rest.aim,u).addScaledVector(vector,u)
    frame.fov=mix(67.1,rest.fov,u)
    visible=!wasFirst&&eye.z-p.z>.706
    if(arrived)release()
    return frame
  }
  function advance(dt,time){
    if(!phase)return null
    t+=dt;elapsed+=dt
    follow=mix(follow,manual?0:1,damp(3.144,dt))
    stride=0
    wheel.advance(time,dt)
    drive.pose(drive.slot(),cab)
    state.wheelCar=drive.slot()+1
    if(last!==drive.mode){
      last=drive.mode
      if(last==='closing'||last==='opening'||last==='arriving')soundAt('door',.577)
      if(last==='home')soundAt('bell',.521)
    }
    if(phase==='call'){
      const there=walk(axleX,landing,dt,1.632)
      if(there&&drive.mode==='open')set('enter')
      return approach()
    }
    if(phase==='enter'){
      if(walk(axleX,axleZ-.052,dt,1.655))set('turn')
      return approach()
    }
    if(phase==='ride'){
      if(!braking&&p.y>4.21)braking=true
      if(braking&&p.y<3.71&&far){
        far=false
        heading=pan=tilt=pitch=zoom=0
        manual=false
      }
      if(drive.mode==='home')set('leave')
    }
    if(phase==='leave'&&t>.431){set('exit');soundAt('alight',.65)}
    if(phase==='exit')return exitRamp(dt)
    return riding(dt)
  }
  function status(target){
    if(!phase){
      if(target==='wheel'&&!state.aiming)state.hint=state.wanted?'Lose the police to board':drive.mode==='turning'?'E  ·  Ride the Empress':'The next car is coming'
      return
    }
    state.place='street'
    state.vehicle='The Empress'
    state.speed=phase==='ride'?drive.speed*radius:stride
    state.firstPerson=!visible
    state.hint=phase==='call'?'E  ·  Cancel boarding':
      phase==='ride'&&drive.mode==='riding'?'C  ·  Change view'+(drive.fast?'':'      E  ·  Speed up'):''
  }
  return {invite,act,release,call,look,zoom:lens,advance,status,
    get active(){return !!phase},
    get visible(){return visible},
    get stride(){return stride},
    get mode(){return phase==='ride'?far?'carriage':'passenger':phase}}
}
