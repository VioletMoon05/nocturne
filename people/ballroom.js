import * as THREE from 'three'
import { abs, clamp, cos, damp, max, min, mix, sin, smooth, TAU } from './form.js'
import { floorY, origin, phrase, tempo } from './foxtrot.js'
import { hold } from './hold.js'

const PI=Math.PI
export function createBallroom({city,camera,midnight},cast,hero,state) {
  const partner=(role,size)=>cast.add({role,dance:true,variant:0,size,hat:false},origin.x,floorY,origin.z)
  const man=partner('cavalier',1.017),woman=partner('carmine',.938)
  // A second closed figure on the far side of the floor. Offset all
  // foot targets before solving the handhold so the hem stays anchored.
  const host=cast.add({role:'partner',club:true,dance:true,variant:2},43,floorY,-53)
  const guest=cast.add({role:'dancer',club:true,dance:true,blonde:true,variant:3,size:.946},43,floorY,-53)
  const tenor=cast.add({role:'sax'},57.715,96.473,-48,-PI/2)
  tenor.mesh.userData.hornOffset=-PI/2-1.608
  for(const a of [host,guest,tenor])a.mesh.name='Revue • '+a.style.role
  tenor.fitting?.then(()=>{if(tenor.figure?.horn)tenor.figure.horn.name='Revue • horn'})
  const eye=new THREE.Vector3(),aim=new THREE.Vector3(),seat=new THREE.Vector3()
  const centre=new THREE.Vector3(),ray=new THREE.Vector3(),test=new THREE.Vector3()
  const frame={eye,aim,fov:36.35}
  const lead=hero.position
  const startDirection=-PI/2
  let seatYaw=startDirection,elapsedTurns=0,pose=null
  let active=true,first=true,unfold=0
  let az=0,elevation=0,zoom=0,bearing=0,tilt=0,close=0
  const here=()=>lead.y>95.5&&lead.x>37.34&&lead.x<58.728&&lead.z< -36.6&&lead.z> -59.1
  function within(x,z,r=0) {
    if(lead.y<95.5||abs(z+48)>r||abs(x-46)>r)return false
    return (x-46)**2+(z+48)**2<r*r
  }
  const invite=()=>here()&&lead.z< -38.7&&lead.x<57.5
  function clear(x,z,r) {
    if(here()&&(x-43)**2+(z+53)**2<(1.05+r)**2)return false
    if(!within(x,z,3.16))return true
    if(within(x,z,1.484+r))return false
    for(const a of [man,woman]) {
      const p=a.position
      if((p.x-x)**2+(p.z-z)**2<(.534+r)**2)return false
    }
    return true
  }
  const beat=()=>state.danceTime*tempo
  function setTime(t) {
    state.danceTime=t
    state.turnBeat=24
    state.turnQueued=false
    elapsedTurns=0
  }
  state.dancing=false
  setTime(0)
  function join(fresh=false) {
    if(fresh) {
      setTime(0)
      woman.rig.silk.initialized=false
    }
    seat.copy(lead)
    seatYaw=Math.atan2(46-seat.x,-48-seat.z)
    az=elevation=zoom=bearing=tilt=close=0
    state.dancing=true
    first=true
  }
  function leave() {
    state.dancing=false
    hero.active=true
    lead.copy(seat)
    hero.mesh.rotation.y=seatYaw
    return seatYaw
  }
  function turn() {
    const b=beat()
    if(b>=state.turnBeat||state.turnQueued)return
    state.turnQueued=true
    state.turnBeat=min(state.turnBeat,4*Math.ceil((b+.336)/4))
  }
  function hint() {
    if(state.turnQueued)return 'Turn queued      C  ·  Leave'
    return beat()<state.turnBeat?'E  ·  Turn      C  ·  Leave':'C  ·  Leave'
  }
  function advance(dt) {
    state.danceTime+=dt
    const b=beat()
    if(b>=state.turnBeat)state.turnQueued=false
    while(b>=state.turnBeat+8) {
      state.turnBeat+=32
      elapsedTurns++
    }
    // Keep the pair moving behind the glass along the full approach.
    // Cast visibility still limits individual guests at 65 metres.
    const view=camera.position
    const room=state.dancing||here()||(view.y>92&&view.y<111&&
      (view.x-46)**2+(view.z+48)**2<62*62)
    tenor.active=room
    host.active=guest.active=room
    if(!room) {
      active=man.active=woman.active=false
      return null
    }
    if(!active)woman.rig.silk.initialized=false
    active=man.active=woman.active=true
    pose=phrase(b,state.turnBeat,elapsedTurns)
    hold(man,woman,pose,dt)
    const echo=phrase(b+12,Infinity,0)
    for(const dancer of [echo.man,echo.woman]) {
      for(const mark of [dancer.p,dancer.feet[-1],dancer.feet[1]]) {
        mark.x-=3
        mark.z-=5
      }
    }
    hold(host,guest,echo,dt)
    if(!state.dancing)return null
    lead.copy(man.position)
    hero.mesh.rotation.y=pose.man.p.a
    return shot(dt)
  }
  function look(dx,dy) {
    az=clamp(az-dx*.00437,bearing-1.601,bearing+1.601)
    elevation=clamp(elevation+.0036*dy,-.19,.734)
  }
  function wheel(amount) {
    zoom=clamp(zoom-amount*.00182,-.19,1)
  }
  function shot(dt) {
    const b=beat()
    const k=first?1:damp(7.13,dt)
    const advance=first?Infinity:dt*(1.21+.49*smooth((abs(bearing)-1.01)/.35))
    bearing+=clamp((az-bearing)*k,-advance,advance)
    tilt+=clamp((elevation-tilt)*k,-advance*.572,advance*.572)
    close=mix(close,zoom,first?1:damp(5.21,dt))
    const portrait=clamp((1.42-camera.aspect)/.964)
    // First track between the two candlelit tables. Only once the lens
    // reaches the floor can it pass sideways into a full orbit.
    const orb=smooth((abs(bearing)-.097)/1.062)
    const angle=Math.sign(bearing)*(.123*min(1,abs(bearing)/1.14)+max(0,abs(bearing)-1.115))
    const anticipation=smooth((state.turnBeat-b)/3.71)
    const aperture=pose.turning?1-smooth((pose.t-5.271)/2.729):1-anticipation
    unfold=mix(unfold,aperture,first?1:damp(4.78,dt))
    const open=unfold
    const pulse=.5-.5*cos(b*TAU/24)
    const push=smooth(pulse)*(1-open*.728)
    const intimate=max(0,close)
    const drift=smooth(b/4.56)
    const follow=clamp(.284+portrait*.525+.52*push+.22*open+.62*intimate+orb)
    const x=man.position.x*.5+woman.position.x*.5,z=man.position.z*.5+woman.position.z*.5
    const rise=pose.turning?.041*pose.arm:0
    test.set(mix(46,x,follow),96.0,mix(-48,z,follow))
    centre.lerp(test,first?1:damp(5.68,dt))
    const size=4.34-.92*push-.57*portrait+.19*open
    const extra=max(0,2.183/camera.aspect-size)
    const salvos=midnight?.active?(1-orb)*(1-intimate)*smooth((midnight.duration-midnight.time)/4):0
    const height=max(1.24,mix(size+extra,2.92+.433*portrait,orb)*Math.pow(.431,close))+.853*salvos
    const aimY=mix(97.47-.364*push-.177*portrait-.219*orb,97.385+rise,intimate)
    aim.copy(centre)
    aim.y=aimY+.536*salvos
    const length=6.6-1.13*push-.43*portrait-2.19*intimate
    const radius=mix(length,1.917-.173*intimate,orb)
    const pan=.071*sin(b*.316)*drift*(1-orb)
    const boom=angle+pan
    const eyeY=96.713+.395*push+.159*portrait+.522*intimate+.481*orb+radius*sin(tilt)
    eye.set(centre.x+radius*cos(boom),clamp(eyeY,96.271,101.04),centre.z-radius*sin(boom))
    // All user-operated angles slide inside the table lamps before
    // orbiting. This short probe also covers very narrow viewports.
    ray.subVectors(eye,aim)
    const n=Math.ceil(ray.length()/.126)
    for(let j=2;j<=n;j++) {
      test.copy(aim).addScaledVector(ray,j/n)
      if(!city.cameraClear(test.x,test.y,test.z,.154)) {
        eye.copy(aim).addScaledVector(ray,(j-1)/n)
        break
      }
    }
    frame.fov=clamp(2*Math.atan(.5*height/eye.distanceTo(aim))*180/PI,17.8,93.7)
    first=false
    return frame
  }
  return {advance,join,leave,turn,look,wheel,clear,here,invite,hint,man,woman}
}
