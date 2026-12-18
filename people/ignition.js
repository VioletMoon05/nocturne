import * as THREE from 'three'
import { abs, angle, atan2, clamp, cos, damp, max, min, mix, sin, smooth } from './form.js'
import { gap, localPoint } from './fleet.js'
import { models } from './coach.js'
import { drivingPose, latch, guideDoor } from './coachPose.js'
import { preparePull, choreograph, landing, motorist, clearTime } from './coachMotion.js'
import { pullPose, stepIn, stepBack } from './coachPull.js'
import { carryRecovery, pullDriver } from './coachTumble.js'
import { createDriverSeat } from './coachSeat.js'
import { platformSide } from './coachLanding.js'
import { civilianExits } from './coachEscape.js'
import { rearFrame, rearDistance, rear as rearLens } from './rearCamera.js'

const V=()=>new THREE.Vector3()
const phase=(t,from,to)=>smooth((t-from)/(to-from))
const fallenSeat=c=>c.police
  ?!!(c.officer?.seatedPatrol&&c.officer.defeated)
  :!!(c.cabin?.disabled&&c.cabin.seats[0]?.down&&!c.cabin.seats[0].removed)
const hasDriver=c=>c.occupied||fallenSeat(c)
const groundTime=transfer=>transfer.fallen?2.18:clearTime

// The authored poses, latch, camera and cabin rig all use the same marks.
// Leave the approach and driver's fall at walking speed. Give the body
// weight shifts substantially more time than the swing of the door.
function tempo(q) {
  if(q.parked)return 1
  if(q.out) {
    const knees=phase(q.t,.115,.304)*(1-phase(q.t,.715,.882))
    return mix(.688,.47,knees)
  }
  const turn=q.t-q.walk
  const handle=q.occupied?1:mix(1,.748,phase(q.t,q.wait-.08,q.wait+.075))
  const knees=phase(turn,-.07,.12)*(1-phase(turn,.514,.711))
  return mix(mix(handle,.74,phase(turn,-.081,.024)),q.s<0?.412:.462,knees)
}

// A tight door leaves a wedge between the rear pillar and the inner trim.
// Pass through the middle of that gap before turning onto the seat.
function narrow(z,x,fraction,variant) {
  if(fraction>=.61||x<=.38||x>=1.36)return z
  const a=1.31*fraction,c=cos(a),s=sin(a)
  const gap=.059*c+(variant%2?1.047:1.323)*s
  const mid=.55-((x-.79)*c+gap*.5+.11)/s
  const w=phase(x,.39,.798)*(1-phase(x,1.061,1.348))*(1-phase(fraction,.394,.61))
  return mix(z,mid,w)
}

// Move around the bumper when starting from the middle of the road. Do
// not take a diagonal through the engine before getting to the handle.
function approach(car,origin,s,reach,stop=0,around=0) {
  const dx=origin.x-car.position.x,dz=origin.z-car.position.z
  const v=cos(car.yaw),w=sin(car.yaw)
  const x=(dx*v-dz*w)*s,z=dx*w+dz*v-stop
  const points=[{x,z,start:0}],distance=(x,z,b)=>Math.hypot(b.x-x,b.z-z)
  let total=0
  function via(x,z) {
    const d=distance(x,z,points.at(-1))
    total+=d
    points.push({x,z,start:total})
  }
  if(around) {
    if(abs(z)<2.667)via(-1.421,around)
    via(1.421,around)
  }else if(abs(z)>2.48&&x<1.32)via(1.391,Math.sign(z)*2.694)
  via(1.366,reach)
  const duration=clamp(total/(around?3.88:3.337),stop?.287:.175,around?2.731:1.76)
  return {
    duration,
    sample(t,a,city,ahead){
      // Bleed momentum into the final planted step at the latch, without
      // changing the timing of a moving vehicle's braking mark.
      const settle=min(duration,.226)
      const u=clamp((t-duration+settle)/settle)
      const d=total*clamp((t+(stop?0:settle*u*u*(1-u)))/duration)
      const b=points.findIndex((q,i)=>i>0&&q.start>=d)
      const i=b<0?points.length-1:b,m=points[i-1],n=points[i]
      const k=clamp((d-m.start)/max(.0001,n.start-m.start))
      const p=localPoint(car.position,car.yaw,s*mix(m.x,n.x,k),mix(m.z,n.z,k)+ahead,a.position)
      p.y=city.floor(p.x,0,p.z)
      const heading=car.yaw+atan2((n.x-m.x)*s,n.z-m.z)
      return angle(heading,car.yaw-s*1.29,phase(t,duration-.26,duration))
    }
  }
}

export function createIgnition(context,hero,cast,fleet,traffic,crowd,cue,finish,lens) {
  const {city,camera}=context
  const p=hero.position, pivot=V(),probe=V(),direction=V(),edge=V()
  const view={eye:V(),aim:V(),fov:48}
  const seat=createDriverSeat(hero)
  let active=null
  const motorists=[]
  const escapes=civilianExits(fleet,city,crowd,hero,driver,opening,available,cue)
  function driver(vehicle) {
    // Keep the same silhouette from the passenger window to the kerb.
    // Recycle only a matching driver who has already left the scene.
    let a=motorists.find(a=>!a.active&&!a.released&&a.style.vehicle===vehicle)
    if(!a) {
      a=cast.add({role:'walker',vehicle,variant:[2,3,3,0][vehicle],hat:true,street:true,overcoat:true,
        size:.994,build:1.016,seed:9.24*motorists.length},0,0,0)
      a.ground=city.floor
      motorists.push(a)
    }else crowd.forgetDriver?.(a)
    a.active=false
    a.speed=a.walk=a.stride=a.look=a.timer=a.nod=a.greeting=a.attention=0
    a.pace=a.steps=undefined
    a.afterPose=pullDriver
    return a
  }
  function available(x,z,r,c,guests=true) {
    return city.canWalk(x,0,z,r)&&fleet.clear(x,z,r,c)&&traffic.clear(x,z,r,.36,c)&&
      (!guests||!crowd.byFoot?.(x,z,r))
  }
  function target() {
    if(active||p.y>.49)return null
    const car=fleet.nearest(p)
    const other=traffic.nearby(p,car?min(1.74,gap(p.x,p.z,car)):1.74)
    if(!other&&!car)return null
    const c=other||car
    if(c.bailing||context.patrol?.arrestAtDoor?.(p,c))return null
    if((other||hasDriver(c))&&!entry(c,!!other))return null
    return {c,moving:!!other,steal:!!other||!!hasDriver(c),gap:gap(p.x,p.z,c),
      name:other?models[traffic.livery(other)].name:car.name}
  }
  function mouth(c,s,guests=false) {
    localPoint(c.position,c.yaw,s*1.419,-.32,probe)
    return available(probe.x,probe.z,.295,c,guests)
  }
  function opening(c,s,variant=c.variant,ahead=0) {
    let free=.373
    // Probe the arc at intervals shorter than the handle clearance.
    for(let i=1;i<=10;i++){
      const f=i*.1
      latch(c,s,f,probe,variant)
      probe.x+=sin(c.yaw)*ahead
      probe.z+=cos(c.yaw)*ahead
      if(!available(probe.x,probe.z,.18,c,false))break
      // The rear corner projects beyond the handle, especially on the
      // long roadster door. Reserve space for it beside shelter posts.
      const lip=variant%2?.161:.25
      localPoint(probe,c.yaw,s*lip*sin(f*1.31),-lip*cos(f*1.31),edge)
      if(!available(edge.x,edge.z,.102,c,false))break
      free=max(free,f)
    }
    return free
  }
  // Check the whole path around a bumper before committing the player
  // to a door on the opposite side of a tightly parked car.
  function passage(c,s,across,z,end) {
    let x=across
    function line(u,w){
      const n=Math.ceil(Math.hypot(x-u,z-w)/.19)
      for(let i=1;i<=n;i++){
        localPoint(c.position,c.yaw,mix(x,u,i/n),mix(z,w,i/n),probe)
        if(!available(probe.x,probe.z,.254,c,false))return false
      }
      x=u;z=w
      return true
    }
    return (abs(z)>=2.667||line(1.421*s,end))&&line(-1.421*s,end)&&line(-1.421*s,-.72)
  }
  function start(c,s,out=null,v=0,route=null) {
    const around=route?.around||0
    let aperture=route?.aperture??opening(c,s),room=route?.room
    // Capture this before dispatch gives up its seated officer.
    const fallen=!out&&fallenSeat(c)
    const occupied=!out&&(c.occupied||fallen)
    if(!out&&c.police)c.onPoliceTheft?.()
    const dest=c.variant%2?-.393:-.72
    let halt=!around&&occupied&&v>.91?fleet.brakeIn(c,v,p,traffic,crowd):null
    if(halt){
      const f=opening(c,s,c.variant,halt.total)
      const free=f<.7?-1:landing(c,s,f,available,halt.total)
      if(free<0)halt=null
      else {room=free;aperture=f}
    }
    const path=out?null:approach(c,p,s,dest,halt?.total,around)
    const wait=out?0:path.duration
    const move=occupied?driver(c.police?3:c.variant):null
    const parked=!out&&!occupied
    const walk=wait+(parked?1.03:.393)
    const cross=parked&&s<0?.36:0
    const time=out?1.056:parked?wait+3.04+cross:walk+.864
    const rim=out?c.steering.rotation.z:0
    fleet.stop(c)
    if(!out)c.entry=s
    if(halt&&v>4.713)cue('brake',c.position.x,.413,c.position.z)
    const eye=camera.position
    const dir=camera.getWorldDirection(V())
    // A chase camera can be directly above a stopped car. Preserve that
    // elevated arc on exit. Only a cabin or a very short, obstructed view
    // needs an immediate cut to the side of the car.
    const first=!!lens?.firstPerson||(out?eye.distanceToSquared(c.position)<4:
      eye.y-p.y<2.19&&(eye.x-p.x)**2+(eye.z-p.z)**2<.41)
    active={c,s,out,occupied,parked,cross,move,halt,path,wait,walk,time,t:0,fast:1,dest,
      aperture,door:0,grip:0,fold:0,rim,
      first,origin:eye.clone(),aim:eye.clone().addScaledVector(dir,
        clamp(eye.distanceTo(p),1.09,6.49)),
      fov:camera.fov,yaw:0,tilt:0}
    if(occupied){
      preparePull(active,city,room)
      active.pull.fallen=fallen
      active.pull.fallSide=c.cabin?.seats[0]?.side||1
    }
    hero.speed=hero.look=hero.nod=hero.gesture=0
    return true
  }
  function entry(c,moving) {
    const dx=p.x-c.position.x,dz=p.z-c.position.z
    const across=dx*cos(c.yaw)-dz*sin(c.yaw)
    const s=Math.sign(across)||1,used=moving||hasDriver(c)
    const variant=moving?traffic.livery(c):c.variant
    function test(side) {
      const aperture=opening(c,side,variant)
      if(!used)return {s:side,aperture}
      if(aperture<.7)return null
      const room=landing(c,side,aperture,available)
      return room<0?null:{s:side,aperture,room}
    }
    const near=test(s)
    if(used?near:near.aperture>=.54&&mouth(c,s,abs(across)<1.1))return near
    const far=test(-s)
    if(!far||far.aperture<.54||!mouth(c,-s,true))return near
    const z=dx*sin(c.yaw)+dz*cos(c.yaw)
    if(abs(across)<1.1&&abs(z)>2.48)return far
    const end=z>0?2.869:-2.869
    if(passage(c,s,across,z,end))far.around=end
    else if(abs(z)<2.58&&passage(c,s,across,z,-end))far.around=-end
    return far.around?far:near
  }
  function board(pick) {
    if(active||!pick||pick.c.coast||pick.c.bailing)return false
    // The officer already has a foot on the sill. Let that same door
    // finish its swing before anyone can start a second handoff.
    if(pick.c.officer?.patrolStatus==='exit')return false
    const route=entry(pick.c,pick.moving)
    if(!route)return false
    const v=pick.moving?pick.c.speed:0
    const car=pick.moving?fleet.adopt(pick.c,traffic):pick.c
    return car?start(car,route.s,null,v,route):false
  }
  function leave(c) {
    if(active||abs(c.speed)>1.2)return false
    let prefer=platformSide(c,c.entry||1,traffic.trams)
    if((opening(c,prefer)<.54||!mouth(c,prefer))&&mouth(c,-prefer,true)&&opening(c,-prefer)>.54)prefer=-prefer
    const exit=fleet.dismount(c,traffic,crowd,prefer)
    if(!exit)return false
    const side=Math.sign((exit.x-c.position.x)*cos(c.yaw)-(exit.z-c.position.z)*sin(c.yaw))||1
    context.patrol?.reserveExit?.(c,exit)
    return start(c,side,exit)
  }
  function close() {
    if(!active)return
    const c=active.c
    if(active.rim)c.steering.rotation.z=0
    if(active.halt)fleet.stop(c)
    c.setDoor?.(1,0)
    c.setDoor?.(-1,0)
    c.handoff=false
    active=null
  }
  function reset(keepWorld=false) {
    close()
    seat(null,null)
    if(keepWorld)return
    escapes.reset()
    for(const a of motorists){
      crowd.forgetDriver?.(a)
      a.released=a.active=false
      a.coachTransfer=a.afterPose=null
    }
  }

  function handOver(a,c) {
    const {s:side,fallen}=a.coachTransfer
    // Preserve the exact prone skeleton at the last landing contact. An
    // already fallen driver cannot stand up or count as a second victim.
    if(fallen)pullDriver(a)
    a.coachTransfer=a.afterPose=null
    if(fallen){
      a.released=!!crowd.placeFallenDriver?.(a,c)
      if(!a.released)a.active=a.mesh.visible=false
      return
    }
    const vx=a.speed*sin(a.heading),vz=a.speed*cos(a.heading)
    a.released=!!crowd.releaseDriver?.(a,vx,vz,c)
    if(a.released)carryRecovery(a,side)
  }
  function climb(q,dt,elapsed) {
    const {c,s,t,walk,out,dest,wait}=q
    const local=t-wait
    const ahead=q.halt?.(t,dt)??0
    const open=out?phase(t,.024,.343):q.parked?phase(local,.07,.722):phase(local,.016,.457)
    const shut=out?phase(t,.702,1.015):q.parked?phase(t,q.time-.659,q.time-.055):phase(t,walk+.49,walk+.829)
    q.door=open*(1-shut)*q.aperture
    c.setDoor?.(s,q.door)
    if(q.rim)c.steering.rotation.z=q.rim*(1-phase(t,.009,.297))
    if(!q.sound&&local>=(q.parked?.072:.01)){q.sound=true;cue('latch',c.position.x,.87,c.position.z)}
    if(!q.shut&&shut>.82){q.shut=true;cue('shut',c.position.x,.87,c.position.z)}
    const pulling=q.occupied&&choreograph(q,local,hero,cue,elapsed)
    // Let the outside shoe take weight before pushing up, and let the
    // trailing foot follow the hips rather than turning both as a unit.
    // The parked take runs in real seconds. Only the final scoot across
    // the cushion is longer when boarding on the passenger side.
    const mark=q.mark=local-q.cross*phase(local,1.86,2.78+q.cross)
    const fold=out?1-phase(t,.163,.814):q.parked?
      .535*phase(mark,1.041,2.047)+.465*phase(mark,1.829,2.804):phase(t,walk-.018,walk+.68)
    q.fold=fold
    // Release the walking solver's last contact inside the footwell.
    // The next walking mark belongs on the pavement.
    if(out&&!q.balance&&t>.61){
      q.balance=true
      hero.pace=hero.steps=undefined
    }
    const a=hero.mesh.rotation
    if(t<wait) {
      const heading=q.path.sample(t,hero,city,ahead)
      a.y=angle(a.y,heading,damp(17,dt))
      if(!q.occupied)a.y=angle(a.y,c.yaw-s*1.29,phase(local,-.151,0))
      q.grip=phase(local,-.157,.048)
      hero.active=true
      return
    }
    q.grip=out?0:phase(local,-.157,.048)*(1-phase(local,.295,.523))
    if(q.parked)q.grip=phase(local,-.157,.048)*(1-phase(local,.453,.787))
    if(pulling){hero.active=c.handoff=true;c.occupied=false;return}
    const draw=phase(local,.011,.359)
    const approach=out||q.occupied&&local>.8?1:phase(t,walk-.047,walk+.253)
    const step=out?phase(t,.589,.908):0
    const across=mix(1.366+.415*draw+(!out&&!(c.variant%2)?.113*sin(Math.PI*draw):0),1.291,approach)
    const offset=mix(dest-(c.variant%2?.369:.539)*draw,-.181,approach)
    // A second full smoothstep here used to pack the whole lateral
    // crossing into a couple of frames in the middle of the bend.
    let sit=mix(fold,phase(fold,.103,.956),.29)
    let x=mix(s*across,.329,sit)
    let z=mix(offset,-.042,sit)-approach*1.34*(1-q.aperture)*phase(s*x,.727,1.362)
    if(q.parked){
      const retreat=phase(mark,.062,.491),stride=phase(mark,.534,1.046)
      const load=phase(mark,.807,1.116)*(1-phase(mark,1.13,1.46))
      const duck=phase(mark,1.141,1.684),drop=phase(mark,1.446,2.016)
      // On the passenger side he pushes across the bench in two
      // transfers. The inside heel resets before the second push.
      const settle=s<0?.48*phase(mark,1.918,2.245)+.52*phase(mark,2.243,2.57):phase(mark,1.987,2.583)
      const pull=mix(1.366,1.752,retreat)
      const behind=mix(dest,dest-(c.variant%2?.299:.315),retreat)
      const hip=mix(pull,1.232,stride)+.041*load-.287*duck-.392*drop
      sit=drop
      x=mix(s*hip,.329,settle)
      // Turn on the forward edge before sliding back onto the cushion.
      const pivot=.12*phase(mark,1.28,1.774)*(1-phase(mark,2.229,2.55))
      z=mix(behind,-.236,stride)+.214*duck-.017*drop+.004*settle+pivot
        -stride*1.19*(1-q.aperture)*phase(s*x,.625,1.132)
    }
    localPoint(c.position,c.yaw,x,narrow(z,s*x,q.aperture,c.variant),p)
    if(out) {
      p.lerp(out,step)
      // Stand behind the sweep of the rear edge where a tight space
      // forces the final footfall further forward than the latch.
      const a=sin(c.yaw),b=cos(c.yaw)
      const end=(out.x-c.position.x)*a+(out.z-c.position.z)*b
      const retract=max(0,end+(c.variant%2?.613:1.115))*phase(t,.573,.807)*(1-phase(t,.897,q.time))
      const tx=p.x-a*retract,tz=p.z-b*retract
      if(available(tx,tz,.229,c,false)){p.x=tx;p.z=tz}
    }
    const road=city.floor(p.x,0,p.z)
    // Ease the pelvis over raised kerbs while the shoes still meet
    // each surface at its actual height.
    q.level=q.level===undefined?road:mix(q.level,road,damp(18,dt))
    p.y=mix(out?mix(q.level,out.y,phase(t,.917,q.time)):q.level,c.position.y,sit)
    a.y=c.yaw+s*mix(mix(-1.29,-.358,draw),-.703,approach)*(1-sit)
    if(q.parked){
      // Rotate into the gap first, turn the hip out toward the street
      // before sitting, then unwind only after the heel clears the sill.
      a.y=c.yaw+s*(-1.29+.776*phase(mark,.142,.677)+.374*phase(mark,.718,1.13)
        +.772*phase(mark,1.19,1.843)-.632*phase(mark,1.918,2.513))
    }
    if(out){
      // Clear the footwell facing out, then turn the trailing shoulder
      // back to shut the door. Follow the push with the eyes.
      const swivel=mix(.93,-.218,phase(fold,.108,.464))*(1-sit)*(1-step)
      const close=.54*phase(t,.67,.881)*(1-phase(t,.895,q.time))
      a.y=c.yaw+s*(swivel-close)
    }
    // Turn the shoulders to pass a partly opened door in profile.
    if(q.aperture<.6) {
      const turn=phase(1-q.aperture,.4,.63)*phase(s*x,.382,.634)*(1-phase(s*x,1.013,1.322))
      a.y=angle(a.y,c.yaw-1.844*s,turn)
    }
    hero.active=fold<.942
    c.handoff=hero.active
    // The seat rig draws the player as soon as the walking mesh yields.
    // Request the generic driver only while the player's rig is unavailable.
    c.occupied=!c.handoff&&!hero.figure
  }

  function clear(pt,c){
    // Once the car has stopped, a walking-height view may use an open
    // doorway. The jambs, moving dial and lintel still block the lens.
    if(!city.cameraClear(pt.x,pt.y,pt.z,.151))return false
    if(pt.y>3.79)return true
    if(!traffic.trams.clear(pt.x,pt.z,.16))return false
    if(pt.y>1.81)return pt.y>3.15||traffic.busClear(pt.x,pt.z,.17)
    return fleet.clear(pt.x,pt.z,.144,c)&&traffic.clear(pt.x,pt.z,.154)
  }
  // A shot through a tram wing or the back of a shop is never usable.
  // Measure the swept boom rather than only testing its end point.
  function range(start,end,c,step=.164) {
    const length=start.distanceTo(end),n=Math.ceil(length/step)
    for(let j=1;j<=n;j++){
      if(!clear(probe.lerpVectors(start,end,j/n),c))return max(.028,(j-1)/n-.014)
    }
    return 1
  }
  // Select the amount of turn and height before the door opens. The same
  // orbit holds until both hands are back inside, even as traffic moves.
  function track(q) {
    const {c,s}=q
    q.off=q.occupied?1.29:.811
    q.wide=clamp((camera.aspect-1)/.79)
    q.lastEye=q.origin.clone()
    q.narrow=1
    if(q.out&&!q.first) {
      // Preserve a free look from either side of the car. Crossing the
      // roof on a straight blend makes the horizon whip around midway.
      direction.subVectors(q.aim,q.origin).normalize()
      q.bearing=atan2(direction.x,direction.z)
      q.rise=-Math.asin(clamp(direction.y,-1,1))
      pivot.copy(c.position)
      pivot.y+=1.24
      q.distance=clamp(pivot.sub(q.origin).dot(direction)-.45,1.53,9.62)
      q.aim.copy(q.origin).addScaledVector(direction,q.distance)
      q.arc=angle(q.bearing,c.yaw-s*.458,1)-q.bearing
      // Budget for the swept arc, changing elevation and boom length.
      // A short fixed cap falls behind a long orbit, then snaps back.
      q.limit=clamp(Math.hypot((q.distance+2.34)*q.arc,1.87*q.distance*(q.rise-.139),2.3*(q.distance-4)),11.1,32)
      return
    }
    const distance=q.occupied?4.93-.867*q.wide:5.18-.57*q.wide
    q.parking=rearFrame({},city,c,camera.aspect)
    const main=q.occupied?(c.variant%2?1.663:1.604):1.147-.136*q.wide
    let gain=-10
    for(const [turn,tilt] of [[main,q.occupied?.306:.366],[1.424,.369],[.795,.39],[main,.633],[1.576,.69],[.482,.721],[.327,1.061],[.792,1.257]]) {
      let score=0
      for(let j=0;j<6;j++) {
        const a=j/5,yaw=c.yaw-s*turn*(1-a),pitch=mix(tilt,.217,a)
        const length=mix(distance,6.664,a)
        localPoint(c.position,c.yaw,s*q.off*(1-a),mix(-.26,.45,a),pivot)
        pivot.y=c.position.y+mix(1.054,1.24,a)
        edge.set(-sin(yaw)*cos(pitch),sin(pitch),-cos(yaw)*cos(pitch))
        edge.multiplyScalar(length).add(pivot)
        const safe=range(pivot,edge,c,.228)
        score+=min(1,safe*1.153)*(j===0?3.23:.628)
      }
      score-=.36*abs(turn-main)+.631*abs(tilt-.366)
      if(score>gain) {
        gain=score
        q.bearing=c.yaw-s*turn
        q.rise=tilt
        q.distance=distance
      }
      if(score>6.36)break
    }
    if(!q.first&&!q.out&&!q.occupied){
      direction.subVectors(q.aim,q.origin)
      q.arm=direction.length()
      direction.normalize()
      q.fromBearing=atan2(direction.x,direction.z)
      q.fromRise=-Math.asin(clamp(direction.y,-1,1))
      const sweep=abs(angle(q.fromBearing,q.bearing,1)-q.fromBearing)
      q.glide=min(q.wait+.592,max(.417,.295+.24*sweep))
    }
  }
  function departure(q,t,aim,eye) {
    const {c,out}=q
    const k=t/q.time,u=smooth(k),wide=phase(abs(q.arc),.53,2.32)
    // A long orbit carries some speed through the middle and draws
    // in a little as the figure steps out. Keep a clear view of the
    // opening door, then land close to the walking shoulder.
    const start=.145,stop=.324,travel=1-.5*(start+stop)
    const glide=k<start?k*k/(2*start):k>1-stop?travel-(1-k)**2/(2*stop):k-start*.5
    const turn=q.bearing+q.arc*mix(u,glide/travel,wide)+q.yaw
    const swell=4*u*(1-u)
    const rise=mix(q.rise,.139,u)+swell*(.091+.096*wide)+q.tilt
    const dist=mix(q.distance,4.146+.352*(1-q.wide),phase(t,0,.85))-swell*wide*.621
    localPoint(c.position,c.yaw,q.s*1.035,-.42,aim)
    aim.y=c.position.y+1.116
    aim.lerp(q.aim,1-phase(t,0,.771))
    const land=phase(t,.656,q.time)
    aim.x=mix(aim.x,out.x-.662*cos(turn),land)
    aim.z=mix(aim.z,out.z+.662*sin(turn),land)
    aim.y=mix(aim.y,out.y+1.337,land)
    direction.set(-sin(turn)*cos(rise),sin(rise),-cos(turn)*cos(rise))
    eye.copy(aim).addScaledVector(direction,dist)
    return mix(q.fov,49+5*(1-q.wide),u)
  }
  function orbit(q,t,aim,eye) {
    if(q.arc!==undefined)return departure(q,t,aim,eye)
    const {c,s,walk,out,wait}=q
    const rear=out?1-phase(t,0,.762):phase(t,walk+(q.occupied?.063:.126),q.time)
    const begin=q.first?1:phase(t,0,q.glide||min(.758,wait+.362))
    const t0=t-wait-(q.pull?.delay||0)
    const reveal=q.occupied?phase(t0,1.047,2.222):0
    const close=q.occupied?phase(t-wait,.262,.926)*(1-phase(t0,1.179,1.823)):0
    const {inset,side}=q.parking
    const turn=angle(angle(q.bearing,c.yaw,.742*reveal)+q.yaw,c.yaw,rear)+rearLens.angle*side*phase(rear,.108,.826)
    const dock=rearDistance(lens?.carDistance??rearLens.distance,inset,camera.aspect)
    const dist=mix(q.distance-.584*close+.571*reveal,dock,rear)
    const rise=clamp(mix(q.rise+.107*reveal,rearLens.tilt+rearLens.raise*inset,rear)+q.tilt,.068,1.337)
    localPoint(c.position,c.yaw,s*(q.off+.521*reveal)*(1-rear),mix(-.263-.458*reveal,.45,rear),aim)
    aim.y=c.position.y+mix(1.068-.349*reveal-.062*close,rearLens.height-rearLens.lower*inset,rear)
    if(q.glide&&begin<1){
      // Orbit around the focus. A chord between opposing cameras passes
      // through the actor and reverses the view in a single frame.
      const yaw=angle(q.fromBearing,turn,begin),pitch=mix(q.fromRise,rise,begin)
      direction.set(-sin(yaw)*cos(pitch),sin(pitch),-cos(yaw)*cos(pitch))
      aim.lerp(q.aim,1-begin)
      eye.copy(aim).addScaledVector(direction,mix(q.arm,dist,begin))
    }else{
      direction.set(-sin(turn)*cos(rise),sin(rise),-cos(turn)*cos(rise))
      eye.copy(aim).addScaledVector(direction,dist)
    }
    if(!q.glide&&begin<1) {
      eye.lerp(q.origin,1-begin)
      aim.lerp(q.aim,1-begin)
    }
    return mix(q.fov,mix((q.occupied?43:45)+6*(1-q.wide),rearLens.fov+rearLens.widen*inset,rear),begin)
  }
  function dolly(q,dt) {
    if(!q.lastEye)track(q)
    // A moving target can finish braking several metres from the latch.
    if(q.parking&&q.halt&&q.t<=q.walk)rearFrame(q.parking,city,q.c,camera.aspect)
    const {aim,eye}=view
    view.fov=orbit(q,q.t,aim,eye)
    let radius=range(aim,eye,q.c)
    // Anticipate poles and narrow shop corners on the approach. A sudden
    // obstruction can shorten the arm at once. Extension always eases out.
    for(let j=1;j<=6;j++) {
      const t=q.t+.041*j
      if(t>=q.time)break
      orbit(q,t,pivot,edge)
      radius=min(radius,range(pivot,edge,q.c,.193)+.064*j)
    }
    q.narrow=min(radius,mix(q.narrow,radius,damp(8.37,dt)))
    eye.lerp(aim,1-q.narrow)
    view.fov+=min(17,(1-q.narrow)*27.81)
    if(!q.first||q.t>dt+.002) {
      const distance=eye.distanceTo(q.lastEye)
      const rate=min(1,dt*(q.limit||11.1)/max(.0001,distance))
      if(rate<1) {
        edge.lerpVectors(q.lastEye,eye,rate)
        if(range(aim,edge,q.c)===1)eye.copy(edge)
      }
    }
    q.lastEye.copy(eye)
    return view
  }
  function update(dt) {
    const q=active
    escapes.update(dt,q?.c)
    // Allow the last push off the road to overlap a moving car. The
    // player regains control at exactly the normal end of boarding.
    for(const a of motorists) {
      const r=a.coachTransfer
      if(!r||a===q?.move)continue
      const end=groundTime(r)
      motorist(a,min(end,r.time+dt),cue)
      if(r.time>=end)handOver(a,r.c)
    }
    if(!q)return null
    const step=dt*q.fast*tempo(q)
    q.t=min(q.time,q.t+step)
    climb(q,step,dt*q.fast)
    if(q.pull&&!q.relinquished&&q.pull.time>=groundTime(q.pull)){
      q.relinquished=true
      handOver(q.move,q.c)
    }
    q.visible=hero.active
    if(q.t<q.time)return dolly(q,dt)
    const {out,c,s}=q
    close()
    c.occupied=false
    hero.stride=hero.speed=0
    hero.pace=hero.steps=undefined
    if(out){
      p.copy(out)
      hero.mesh.rotation.y=c.yaw
    }
    finish(c,!!out,s)
    return null
  }
  function pose() {
    if(active&&hero.active) {
      const {c,s,door,grip,fold}=active
      drivingPose(hero,c,s,door,grip,fold,active)
      if(active.occupied)pullPose(hero,active)
      if(fold>0||active.parked&&active.mark>=-.157)stepIn(hero,active,city)
      if(active.out)stepBack(hero,active,city)
    }
  }
  return {target,board,leave,update,reset,pose,
    seated(car,first,dt,clock){
      seat(car,active,first,dt,clock)
      // Fit the hand after the cabin has moved the driver's shoulders.
      if(active?.out&&hero.active)guideDoor(hero,active)
    },
    get car(){return active?.c},
    get transfer(){return active},
    get showing(){return active?.visible},
    get walking(){return active&&active.t<active.wait},
    get id(){return active?(active.out?'exiting':active.occupied?'taking':'entering'):null},
    hurry(){if(active)active.fast=2.83},
    look(dx,dy){
      active.yaw=clamp(active.yaw-dx*.0046,-1.28,1.28)
      active.tilt=clamp(active.tilt+dy*.0037,-.28,.63)
    }}
}
