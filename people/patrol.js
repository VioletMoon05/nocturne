import * as THREE from 'three'
import { clamp, sin, cos, angle, damp, mix, smooth } from './form.js'
import { gap, localPoint } from './fleet.js'
import { platformSide } from './coachLanding.js'
import { arrival, pursue, reliefPost } from './policeMotor.js'
import { createConstables, inCar } from './constable.js'
import { policeRoutes } from './policeRoute.js'
import { station, stationPost } from './policeStation.js'
import { equipment, dressCar } from './policeLivery.js'

// The two detuned rotors share the effects volume with other street sounds.
function rotor(bus){
  const ctx=bus.context,level=ctx.createGain(),pan=ctx.createStereoPanner()
  level.gain.value=0
  level.connect(pan);pan.connect(bus)
  const wave=ctx.createPeriodicWave(new Float32Array(6),new Float32Array([0,1,.42,.14,.071,.023]))
  const rotors=[0,1].map(()=>{
    const osc=ctx.createOscillator()
    osc.frequency.value=157
    osc.setPeriodicWave(wave);osc.connect(level);osc.start()
    return osc
  })
  let stopped=Infinity
  return {
    update(t,v,x,rate){
      const now=ctx.currentTime
      if(!v){
        // The spinning drums lose speed after the car pulls up. Leave
        // the tail on that side of the street and stop scheduling audio.
        if(stopped===Infinity){
          stopped=now+1.43
          level.gain.setTargetAtTime(0,now,.168)
          rotors.forEach((o,i)=>o.frequency.setTargetAtTime(157+i*4,now,.416))
        }
        return now>=stopped
      }
      stopped=Infinity
      level.gain.setTargetAtTime(v,now,.11)
      pan.pan.setTargetAtTime(x,now,.09)
      const hz=(302+468*Math.pow(.5-.5*cos(t*1.72),.66))*rate
      rotors.forEach((o,i)=>o.frequency.setTargetAtTime(hz*(1+i*.019),now,.048))
    },
    dispose(){for(const o of rotors){o.stop();o.disconnect()}level.disconnect();pan.disconnect()}
  }
}


const {abs,hypot,atan2,min,max}=Math
const distance=(a,b)=>hypot(a.x-b.x,a.z-b.z)
const heading=(a,b)=>atan2(b.x-a.x,b.z-a.z)
const depot={take:()=>true,livery:()=>0}
const v=()=>new THREE.Vector3()
const stationary=c=>!c||abs(c.speed)<1.8
const canRespond=u=>u.active&&!u.dead&&u.mode!=='transfer'&&u.mode!=='idle'
const sideStep=[1,-1]

// A unit owns its vehicle and actor through the entire call. Stealing an
// unattended car never removes its officer. A stolen police car and any
// casualties remain in place while in view. Only a distant unit may recycle.
export function createPatrol(context,fleet,traffic,state,cast,crowd){
  const {scene,ink,lights,glow,camera,sound,city}=context
  const units=[],route=policeRoutes(city,fleet,traffic,crowd)
  const last=v(),eye=v(),aim=v(),mark=v(),from=v(),to=v(),test=v(),ray=v()
  const info=state.pursuit={}
  let kit,wardrobe,siren,dispatchAt=0,t=0,heat=0,next=0,hidden=0,transfer=null,collision=0
  const previous=v(),lead=v()
  let danger=0,spotted=false,reported=false,radio=0,delay=0,speed=0,committed=0
  let train=null,markedTrain=false,sighted=-Infinity,lastCoach=null
  const doorstep=v()
  let stepping=null,exitStart=0
  function counts(){
    Object.assign(info,{foot:0,rolling:0,search:false,shots:0,arrests:0,casualties:0,visible:false,engaged:false})
  }
  state.wanted=0;state.police=''
  counts()

  // A new report updates the last known position. After that, only an
  // officer with a line of sight can tell the others where the player went.
  function report(x,z,weight,threat=0,y=.12){
    if(state.outcome)return
    if(!heat){
      dispatchAt=t+.842
      next=dispatchAt
      sighted=-Infinity
      markedTrain=false
      spotted=false
      info.search=false
    }
    heat=min(3,heat+weight)
    state.wanted=Math.ceil(heat)
    if(!state.police)state.police='Dispatch'
    danger=max(danger,t+threat)
    hidden=0
    last.set(x,city.floor(x,y,z),z)
    reported=true
    for(const u of units)if(u.active&&!u.dead&&u.mode==='idle'&&distance(u.actor.position,last)<49){
      u.mode=u.actor.seatedPatrol?'drive':'pursue'
      u.age=u.stuck=u.planDelay=u.depart=0
    }
  }
  function cue(name,x,y,z){
    if(y>5||state.outcome)return
    if(name==='shot')report(x,z,state.hit>.175?1.58:1,17,y)
    else if((name==='brush'||name==='crash')&&state.driving&&t>=collision&&
      (!t||hypot(previous.x-x,previous.z-z)<7.41)){
      // Traffic also reports collisions. An unrelated crash on another
      // block must not raise a driving player's warrant.
      const person=name==='brush'
      report(x,z,person?1.46:.61,person?11:0)
      collision=t+1.47
    }
  }
  function add(){
    const bulb={x:0,y:2,z:0,radius:8,color:0xff2416,strength:0}
    const lamp={x:0,y:.85,z:0,radius:5.9,color:0xffba67,strength:0}
    lights.push(bulb,lamp)
    const id=units.length
    const u={bulb,lamp,halo:glow(0,1.96,0,0xff3722,3,0),id,fleet,traffic,
      route:[],active:false,mode:'idle',target:v(),landing:v(),post:v(),sightline:v(),exit:0,side:1,floor:0}
    units.push(u)
    wardrobe??=createConstables(ink,cast,crowd,city)
    wardrobe.fit(u)
    return u
  }
  function dim(u){u.lamp.strength=u.bulb.strength=u.halo.opacity=0}
  function release(u,hard=false){
    const {car:c,actor:a}=u
    u.dropped?.object.removeFromParent()
    u.dropped=null
    dim(u)
    if(a.down||a.distress)crowd.recoverOfficer(a)
    a.active=a.mesh.visible=a.defeated=a.down=a.seatedPatrol=false
    a.patrolStatus=null
    a.afterPose=u.pose
    a.instrument=a.speed=a.stride=a.greeting=a.nod=a.look=0
    a.stairRun=null;a.stair=0
    a.steps=a.pace=undefined
    u.active=u.gun.visible=false
    u.mode='idle'
    u.route.length=0
    if(!c)return
    // Keep a stolen car's livery until the ordinary fleet reset.
    if(hard){
      u.trim.removeFromParent()
      c.name=u.name
      c.police=false
      c.officer=c.hitOfficer=c.onPoliceTheft=null
      u.car=null
    }else{
      if(!u.stolen){
        fleet.stop(c)
        c.setDoor?.(u.side,0)
      }
      c.occupied=false
      c.officer=null
    }
  }
  function reset(){
    for(const u of units)release(u,true)
    heat=hidden=next=collision=state.wanted=danger=delay=radio=t=speed=committed=0
    transfer=null
    train=null;markedTrain=false;sighted=-Infinity;lastCoach=null
    stepping=null
    spotted=reported=false
    state.police=''
    counts()
    siren?.dispose();siren=null
  }
  function casualty(u,driver){
    if(u.dead)return
    if(u.gun.visible&&!u.actor.seatedPatrol)wardrobe.drop(u,scene,route)
    u.dead=true
    u.sees=u.fire=false
    u.gun.visible=false
    u.death=t
    u.actor.patrolStatus='down'
    u.mode='down'
    info.casualties++
    // The shot event carries a more recent location for the suspect
    // than the fallen officer, potentially across an entire intersection.
    const incident=reported?last:u.actor.position
    const collision=u.actor.distress?.vehicle
    if(!collision||collision===driver)report(incident.x,incident.z,2,24,incident.y)
    next=max(next,t+1.196)
  }
  function hitDriver(u){
    const a=u.actor,c=u.car
    if(!u.active||u.dead||u.stolen||!a.seatedPatrol||!c.occupied)return false
    casualty(u)
    a.defeated=true
    c.occupied=false
    if(!c.coast&&abs(c.speed)>.42)c.coast={x:c.vx,z:c.vz,spin:c.spin}
    else if(!c.coast)fleet.stop(c)
    return true
  }
  function theft(u){
    if(!u.active){
      // A parked shell can come back into view after its crew was
      // relieved. Keep it out of the dispatch pool while the player
      // is entering or driving it, even if no officer remains inside.
      u.active=true
      u.mode='transfer'
      u.stolen=false
    }
    if(u.stolen)return
    const c=u.car
    u.stolen=true
    u.cover=null
    if(u.actor.seatedPatrol){
      u.mode='transfer'
      u.sees=u.fire=false
      if(u.dead)u.actor.active=false
      // While the driver is being pulled, ignition animates the same
      // uniform on its dedicated transfer rig. Leave it in charge of the door.
    }
    c.officer=null
    dim(u)
    report(c.position.x,c.position.z,1.24)
  }
  // Beyond the avenue there is a pedestrian passage, then a north/south
  // quay. Start the watch on dry, walkable stone, out of the player's
  // immediate view. Never project a motor lane across the river.
  function waterfront(u){
    const forward=camera.getWorldDirection(eye)
    for(const gap of [19.4,24.7,31.3,42.1])for(const side of sideStep){
      const post=u.post
      const sign=side*(u.id%2?-1:1)
      if(last.x<204.5&&abs(last.z-48)<5){
        // If the entire passage is in view, bring the patrol around
        // the corner of the quay, outside the sightline down the tunnel.
        if(gap<31)post.set(last.x+sign*gap,.12,48+.76*side)
        else post.set(208.63+.71*side,.12,48+sign*(gap-18))
      }
      else post.set(208.63+.71*side,.12,last.z+sign*gap)
      if(post.x<178.5||!route.clear(post.x,post.z,.314,u.actor))continue
      post.y=city.floor(post.x,.12,post.z)
      mark.subVectors(post,camera.position)
      if(mark.lengthSq()<11*11||gap<41&&forward.dot(mark)>.46*mark.length())continue
      return true
    }
    return false
  }
  function dispatch(u,driver,beat){
    const spot=beat==='station'?stationPost(u,last,camera,route,eye,test):
      beat==='relief'?reliefPost(u,last,camera,route):
      beat?waterfront(u):arrival(u,last,driver,camera,fleet,traffic)
    if(!spot)return false
    if(beat==='relief')u.post.y=city.floor(u.post.x,.12,u.post.z)
    if(!beat&&!u.car){
      const {position,yaw}=spot
      const c=fleet.adopt({position,yaw,id:-201-u.id,registration:90+u.id},depot)
      c.fare?.dispose();c.fare=null
      u.name=c.name;c.name='Police coupé'
      kit??=equipment(ink)
      u.trim=kit.fittings.clone()
      scene.add(u.trim)
      u.car=c
      c.police=true
      c.hitOfficer=()=>hitDriver(u)
      c.onPoliceTheft=()=>theft(u)
    }
    const c=u.car,a=u.actor
    Object.assign(u,{active:true,stolen:false,dead:false,age:0,stuck:0,back:0,detour:0,mode:'drive',
      exit:0,side:1,floor:0,slump:0,planDelay:0,blocked:0,aim:0,draw:0,grab:0,duck:0,flinch:0,
      pitch:0,retain:0,sees:false,sense:0,fire:false,burst:0,reload:0,loading:0,volley:0,cuff:0,cover:null,scan:0,halt:0,
      holds:0,check:0,lost:0,obstructed:0,metalHits:0,flank:0,flankSide:1,depart:0,window:null,lift:false,
      signal:0,warning:0,trigger:0})
    a.active=true
    a.seatedPatrol=!beat
    a.debt=.12
    if(beat){
      u.mode='pursue'
      u.reload=t+1.62+.19*u.id
      a.position.copy(u.post)
      a.mesh.rotation.y=heading(a.position,last)
    }else{
      c.cabin=null
      c.position.copy(spot.position);c.yaw=c.root.rotation.y=spot.yaw
      c.occupied=true
      c.officer=a
      u.floor=c.position.y
      fleet.stop(c)
      inCar(u)
    }
    a.patrolStatus=u.mode
    return true
  }
  function send(driver){
    let beat=station(last)?'station':last.x>178
    let available=units.find(u=>!u.active&&(!u.car||!beat&&u.car!==driver&&
      !u.car.coast&&!u.car.handoff&&camera.position.distanceToSquared(u.car.position)>66*66))
    if(!available&&units.length<(beat?9:6))available=add()
    if(!available){
      // After a prolonged incident, recycle only a distant lost unit
      // whose car and officer are both well behind the camera.
      const forward=camera.getWorldDirection(test)
      const away=point=>{
        eye.subVectors(point,camera.position)
        return eye.lengthSq()>18**2&&forward.dot(eye)<-2
      }
      available=units.find(u=>u.dead&&t-u.death>8.4&&!u.stolen&&away(u.actor.position)&&
        (!u.car||!beat&&!u.car.coast&&!u.car.handoff&&u.car!==driver&&away(u.car.position)))
      if(available)release(available)
    }
    // A player who holds a block at the highest alert can disable all
    // six cars in view. Retain their crews and vehicles without opening
    // an unlimited stream of reinforcements or spawning a seventh car.
    if(!beat&&(!available||available.id>=6)){
      if(state.wanted<3||t>=danger||last.y<-.3||last.y>1.7)return
      beat='relief'
      if(!available&&units.length<8)available=add()
    }
    if(!available)return
    if(dispatch(available,driver,beat))next=t+2.462
    else next=t+.32
  }
  function placement(c,side,officer,p){
    // Check the full sweep and the driver's eventual footprint.
    // The tip projects another 70 cm beyond the shoulder at full opening.
    localPoint(c.position,c.yaw,side*2.018,.044,test)
    if(distance(p,test)<.538||!route.clear(test.x,test.z,.247,officer))return false
    localPoint(c.position,c.yaw,side*1.847,-.393,test)
    if(distance(p,test)<.497||!route.clear(test.x,test.z,.198,officer))return false
    localPoint(c.position,c.yaw,side*1.454,-1.09,test)
    if(distance(p,test)<.681||!route.clear(test.x,test.z,.269,officer))return false
    localPoint(c.position,c.yaw,side*1.454,-.59,test)
    if(distance(p,test)<.681||!route.clear(test.x,test.z,.269,officer))return false
    localPoint(c.position,c.yaw,side*1.56,.098,test)
    if(!route.clear(test.x,test.z,.192,officer))return false
    return true
  }
  function leave(u,p){
    const {car:c,actor:a}=u
    if(c.coast||c.handoff||abs(c.speed)>.61)return false
    const preferred=platformSide(c,1,traffic.trams,1.454,-1.09)
    for(const side of [preferred,-preferred])if(placement(c,side,a,p)){
      fleet.stop(c)
      u.side=side
      u.mode='exit'
      localPoint(c.position,c.yaw,side*1.454,-1.09,test)
      u.floor=city.floor(test.x,.12,test.z)
      a.patrolStatus='exit'
      sound?.play?.('latch',c.position.x,.81,c.position.z,.787)
      return true
    }
    return false
  }
  function cross(u,dt){
    const {car:c,actor:a}=u
    const entering=u.mode==='board'
    const prev=u.exit
    const length=u.side===1?1.424:1.79
    u.exit=clamp(u.exit+(entering?-dt:dt)/length)
    a.seatedPatrol=u.exit<.626
    c.occupied=a.seatedPatrol
    const open=smooth(u.exit/.334)*(1-smooth((u.exit-.81)/.19))
    c.setDoor(u.side,open)
    inCar(u)
    // Keep ankle anchors and wrist grips synchronized with the moving
    // door even beyond the usual reduced-rate pedestrian animation range.
    a.debt=.12
    a.patrolStatus='exit'
    if((prev<.957&&u.exit>=.957)||(prev>.064&&u.exit<=.064))
      sound?.play?.('shut',c.position.x,.81,c.position.z,.781)
    if(u.exit===1||u.exit===0){
      u.route.length=0
      u.mode=u.exit?(heat?'pursue':'return'):(heat?'drive':'idle')
      u.signal=u.warning=a.look=0
      if(u.mode==='idle')standDown(u)
      u.blocked=u.planDelay=u.stuck=u.back=0
      u.reload=t+.742+.103*u.id
      a.patrolStatus=u.mode
      a.steps=a.pace=undefined
      a.stride=a.speed=0
    }
  }
  function watch(u,p,driver,dt,street){
    const a=u.actor,position=a.position
    u.sense-=dt
    if(!street||u.dead||a.down){u.sees=false;return}
    if(u.sense>0)return
    u.sense=.087+.009*u.id
    const d=distance(position,p)
    if(d>(u.sees?54:47)){u.sees=false;return}
    // A walker who breaks contact can lose the detail at the next
    // platform. Once searching, recognition needs a closer look in the
    // direction of travel. Nearby footsteps still give away a passer-by.
    if(!u.sees&&info.search&&!markedTrain&&d>7.6&&
        (d>(driver?38:29)||cos(heading(position,p)-a.mesh.rotation.y)<-.13))return
    eye.copy(position)
    eye.y+=a.seatedPatrol?1.295:1.589-.432*u.duck
    u.sees=route.sight(eye,aim,a.seatedPatrol?u.car:null,train||driver)
  }
  function roll(u,p,driver,dt){
    const c=u.car
    u.age+=dt
    if(!c.coast&&!c.handoff){
      const d=distance(c.position,last)
      if(!stationary(driver))u.halt=0
      else u.halt+=dt
      // Leave a boxed-in unit on foot even if the call is around the
      // corner. The car can be taken while the officer is away.
      const blocked=u.stuck>.452&&d<46
      const near=d<(driver?9.68:12.6)&&u.halt>.38
      // A car on the cross street must start braking before the tracks.
      // A car already crossing should finish crossing before stopping.
      const crossing=abs(cos(c.yaw))>.72&&abs(last.z-24)<11&&abs(last.x-c.position.x)<31
      const railDistance=abs(c.position.z-24)
      const rails=crossing&&railDistance<7.28
      const stage=crossing&&stationary(driver)
      const verge=stage&&railDistance<9.36+c.speed*c.speed/30
      const brake=blocked||!rails&&(verge||near||u.age>5.42&&d<30&&stationary(driver))
      if(brake&&abs(c.speed)<.61&&leave(u,p))return
      // Stay straight on the cross street all the way to the stop line.
      // Cutting across the intersection too soon leaves a tail on a rail.
      const goal=stage?u.target.set(c.position.x,.12,24+(rails?cos(c.yaw)*14:0)):last
      pursue(u,goal,u.sees?driver:null,dt,state.wanted,crowd,brake&&abs(c.speed)>.62&&!u.back,driver?null:p)
    }
    inCar(u)
  }

  function standDown(u){
    const c=u.car
    u.actor.patrolStatus=u.mode='idle'
    u.back=u.detour=u.stuck=0
    const dx=sin(c.yaw),dz=cos(c.yaw)
    u.target.copy(c.position)
    if(abs(dx)>abs(dz))u.target.x+=Math.sign(dx)*93
    else u.target.z+=Math.sign(dz)*93
    u.depart=t+(abs(c.speed)>.11?0:.73)
  }
  function withdraw(u,p,driver,dt){
    const c=u.car
    if(!u.depart||t<u.depart||u.stolen||c.handoff||!c.occupied||c.coast)return
    // An all-clear has no siren. Take the cruiser down the avenue at
    // traffic pace and pull up if the street is blocked.
    pursue(u,u.target,null,dt,0,crowd,t-u.depart>13.11,driver?null:p)
    if(u.stuck>.77){fleet.stop(c);u.depart=0}
    inCar(u)
  }

  function home(u,p,dt){
    const {actor:a,car:c}=u
    if(!c){
      if(a.position.distanceTo(u.post)<.41||u.blocked>1.61){
        a.speed=0;u.mode='idle'
      }else{
        u.mode='return'
        route.advance(u,u.post,dt,1.58,.309,p)
      }
      return
    }
    if(u.stolen||c.coast||c.handoff||c.occupied){
      a.speed=0;u.mode='idle';return
    }
    u.mode='return'
    if(u.blocked>1.61&&placement(c,-u.side,a,p)){
      u.side*=-1
      u.blocked=u.planDelay=0
      u.route.length=0
    }
    localPoint(c.position,c.yaw,u.side*1.454,-1.09,u.target)
    if(distance(a.position,u.target)>.026){
      route.advance(u,u.target,dt,heat?3.92:1.62,.014,p)
    }else{
      a.speed=0
      if(!placement(c,u.side,a,p)){u.blocked+=dt;return}
      const yaw=a.mesh.rotation.y
      a.mesh.rotation.y=angle(yaw,c.yaw+u.side*.293,damp(11,dt))
      if(u.draw<.02&&cos(yaw-c.yaw-u.side*.293)>.999){
        u.mode='board'
        u.floor=a.position.y
        u.exit=1
        a.patrolStatus='exit'
        sound?.play?.('latch',c.position.x,.81,c.position.z,.62)
      }
    }
  }
  function face(a,p,dt){
    const yaw=a.mesh.rotation.y
    a.mesh.rotation.y=angle(yaw,heading(a.position,p),damp(13.4,dt))
    a.speed=0
  }
  function approachCar(u,driver){
    localPoint(driver.position,driver.yaw,1.386,-.241,u.target)
    if(!route.clear(u.target.x,u.target.z,.257,u.actor))
      localPoint(driver.position,driver.yaw,-1.386,-.241,u.target)
  }
  function reserveExit(c,point){
    // Fleet has checked that the footfall is clear. During the animation
    // the player moves through the car. Keep officers from following
    // those intermediate positions into the space about to be occupied.
    stepping=c
    exitStart=t
    doorstep.copy(point)
  }
  function stepAside(u,p,dt){
    const b=u.actor.position,h=stepping.yaw,s=sin(h),c=cos(h)
    const along=(b.x-doorstep.x)*s+(b.z-doorstep.z)*c
    for(const sign of sideStep){
      const dir=sign*(along<0?-1:1)
      const x=doorstep.x+s*.812*dir,z=doorstep.z+c*.812*dir
      if(!route.clear(x,z,.253,u.actor))continue
      u.target.set(x,doorstep.y,z)
      u.route.length=0
      if(route.advance(u,u.target,dt,2.516,.058,p))return
    }
    face(u.actor,p,dt)
  }
  function atWindow(b,c){
    const dx=b.x-c.position.x,dz=b.z-c.position.z
    const x=abs(dx*cos(c.yaw)-dz*sin(c.yaw)),z=dx*sin(c.yaw)+dz*cos(c.yaw)
    return x<1.588&&z>-.77&&z<.359
  }
  function flankDoor(u,c,dt){
    const a=u.actor,b=a.position
    const side=Math.sign((b.x-c.position.x)*cos(c.yaw)-(b.z-c.position.z)*sin(c.yaw))||1
    localPoint(c.position,c.yaw,side*1.363,-.274,u.target)
    if(!state.outcome&&distance(b,u.target)>.053&&u.blocked<.277&&
       route.advance(u,u.target,dt,1.578,.041,null))return false
    a.speed=0
    const yaw=c.yaw-side*Math.PI*.5
    a.mesh.rotation.y=angle(a.mesh.rotation.y,yaw,damp(13.4,dt))
    u.windowSide=side
    return cos(a.mesh.rotation.y-yaw)>.943
  }
  function search(u,dt,p){
    const {actor:a}=u
    u.mode='search'
    if(a.position.distanceTo(last)>1.58&&!u.lost){
      route.advance(u,last,dt,distance(a.position,last)>6.9?4.04:2.84,1.09,p)
      if(u.blocked>1.42)u.lost=.02
      return
    }
    // Fan out around the last confirmed sighting, not the hidden player.
    if(t>u.scan){
      u.scan=t+2.85
      const turn=u.id*2.41+u.lost*.631
      for(let i=0;i<6;i++){
        const dir=turn+i*1.73
        u.target.set(last.x+sin(dir)*4.32,last.y,last.z+cos(dir)*4.32)
        if(route.clear(u.target.x,u.target.z,.26,a))break
        u.target.copy(last)
      }
    }
    u.lost+=dt
    route.advance(u,u.target,dt,1.56,.32,p)
  }
  function takeAim(u,driver){
    const a=u.actor
    if(!u.sees)return false
    u.muzzle.getWorldPosition(from)
    // Don't shoot backwards if the suspect gets inside the officer's
    // reach. Give the elbows time to fold or find space to the side.
    u.muzzle.getWorldDirection(ray)
    test.subVectors(aim,from)
    if(ray.dot(test)<max(.204,.915*test.length()))return false
    // In addition to the officer's eye, the barrel itself must clear the
    // corner. A momentary opening by an elbow is not a firing solution.
    eye.copy(a.position);eye.y+=1.483
    if(!route.sight(eye,from,null,null,true)||!route.sight(from,aim,null,driver,true)||!route.safe(from,aim,a))return false
    u.sightline.copy(aim).add(lead)
    u.trigger=t+.048
    return true
  }
  function fireLine(u,driver){
    const a=u.actor
    if(u.dead||a.down||state.riding||state.elevated||state.boating||state.tramRide||train||state.outcome)return false
    u.muzzle.getWorldPosition(from)
    eye.copy(a.position);eye.y+=1.483
    if(!route.sight(eye,from,null,null,true))return false
    // The hammer is already falling. If cover intervenes in those last
    // milliseconds the one committed round follows the last clear bearing,
    // can only break scenery and never tracks or wounds a hidden suspect.
    const blocked=!u.sees||!route.sight(from,aim,null,driver,true)
    if(blocked&&route.sight(from,u.sightline,null,driver,true))return false
    if(!route.safe(from,blocked?u.sightline:aim,a))return false
    const d=distance(from,blocked?u.sightline:aim)
    const chance=clamp(.882-.018*d-.089*min(speed,4.3)-(driver?.13:0),.126,.81)
    // The camera owns a vehicle handoff. Give the first one enough
    // breathing space, without letting repeated E presses reset aim.
    const hit=!blocked&&(!state.transfer||committed>3.65)&&Math.random()<chance
    to.copy(aim)
    if(blocked){
      to.copy(u.sightline)
    }else if(hit){
      to.y+=(Math.random()-.5)*.274*clamp(d*.89,.129,1)
    }else{
      const spread=clamp(d*.348,.075,1)
      const miss=(Math.random()<.5?-1:1)*(.59+.55*Math.random())*spread
      to.x+=miss*(aim.z-from.z)/max(d,.4)
      to.z-=miss*(aim.x-from.x)/max(d,.4)
      to.y+=.473*(Math.random()-.27)*spread
    }
    u.muzzle.getWorldDirection(ray)
    test.subVectors(to,from)
    if(test.dot(ray)<max(.189,.893*test.length())||!route.safe(from,to,a))return false
    let damage=hit?Math.round((driver?10:18)*clamp(1.23-d*.014,.721,1.13)):0,metal=false
    // The small vertical spread can catch the next stair nosing or a
    // landing rail even though the unperturbed centre line was clear.
    if(damage&&!route.sight(from,to,null,driver,true))damage=0
    // Preserve readable hits during jumps, vaults and repeated vehicle
    // transfers. A forced animation must never contain a fatal frame.
    if(state.transfer||state.airborne||state.vaulting)damage=min(damage,max(0,state.health-1))
    if(context.cabin){
      // Glass transmits the shot, but a window post, metal roof or the
      // other seat can block it. Use exactly the player's cabin query.
      ray.subVectors(to,from).normalize()
      const stop=context.cabin.cast(from,ray,to.distanceTo(from))
      if(stop){
        if(stop.person)return false
        to.copy(stop.point)
        metal=stop
        damage=0
      }
    }
    if(!context.vitals?.fire(from,to,damage,metal))return false
    u.metalHits=metal?u.metalHits+1:0
    if(u.metalHits>=2&&stationary(driver))changeLane(u,driver)
    info.shots++
    u.flinch=1
    u.volley++
    u.burst++
    u.reload=t+.537+.229*Math.random()
    if(u.burst>=2){
      u.burst=0
      u.holds=t+.783+.262*Math.random()
      u.reload=u.holds+.453
    }
    if(u.volley>=6){
      u.volley=0
      u.loading=.001
      u.holds=t+1.96
      u.reload=u.holds+.496
    }
    delay=t+.174
    if(t>radio){crowd.panic(from.x,from.z,11.73);radio=t+1.08}
    return true
  }
  function changeLane(u,driver){
    // A clear view at eye level can leave the barrel behind a street
    // fixture or a bystander. Pick a new patch of pavement to sight from.
    const a=u.actor,b=a.position,h=heading(b,aim)
    const dx=sin(h),dz=cos(h)
    u.obstructed=0
    u.metalHits=0
    u.cover=null
    u.check=t+2.61
    u.flankSide*=-1
    for(const radius of [1.26,2.56,3.85])for(const s of sideStep){
      mark.set(b.x+s*u.flankSide*dz*radius+dx*.38,0,b.z-s*u.flankSide*dx*radius+dz*.38)
      if(!route.clear(mark.x,mark.z,.263,a))continue
      mark.y=city.floor(mark.x,b.y,mark.z)+1.447
      if(!route.sight(mark,aim,null,driver,true)||!route.safe(mark,aim,a))continue
      if(driver&&context.cabin){
        ray.subVectors(aim,mark).normalize()
        if(context.cabin.cast(mark,ray,mark.distanceTo(aim)))continue
      }
      u.flank=t+.92+.23*radius
      u.target.copy(mark)
      u.planDelay=0
      return
    }
    u.flank=t+.967
    u.target.copy(last)
  }
  function foot(u,p,driver,dt){
    const a=u.actor,b=a.position,d=distance(b,p)
    const room=stepping&&!driver&&abs(b.y-doorstep.y)<.41?distance(doorstep,b):Infinity
    const safe=!state.transfer&&!state.airborne&&!state.vaulting&&!state.riding&&!state.tramRide&&!train
    const threat=t<danger||state.aiming&&u.sees
    const moving=driver&&abs(driver.speed)>3.1||markedTrain&&train?.speed>2.2
    const active=heat&&!state.outcome
    let aimAt=0,weapon=0,duck=0,cuff=0
    a.greeting=0
    u.fire=false
    u.flinch*=Math.exp(-15*dt)
    if(u.loading){
      const was=u.loading
      u.loading+=dt/1.96
      if(was<.771&&u.loading>=.771&&u.gun.visible)sound?.play?.('opalDraw',b.x,b.y+1.18,b.z,.46)
      if(u.loading>=1)u.loading=0
    }
    u.retain=mix(u.retain,smooth((1.94-d)/1.185),damp(16,dt))
    u.pitch=clamp(atan2(aim.y-b.y-1.517+.254*u.retain,max(d,.5)),-.43,.33)
    if(u.trigger&&!u.sees&&active&&t-u.trigger<.085){
      u.mode='aim'
      u.fire=true
      aimAt=weapon=1
      face(a,u.sightline,dt)
    }else if(!active){
      if(state.outcome){
        if(u.window&&driver&&u.mode==='arrest')flankDoor(u,driver,dt)
        else face(a,p,dt)
        if(state.outcome==='arrested'&&u.mode==='arrest'&&d<(driver?1.83:1.29))cuff=1
      }else home(u,p,dt)
    }else if(room<.739){
      u.mode='pursue'
      weapon=threat?1:0
      stepAside(u,p,dt)
    }else if(u.car&&!u.stolen&&moving&&u.sees&&d>16&&distance(b,u.car.position)<min(16,d*.67)){
      home(u,p,dt)
    }else if(t<u.flank&&distance(u.target,b)>.284){
      u.mode='pursue'
      weapon=threat?1:0
      route.advance(u,u.target,dt,3.254,.18,p)
    }else if(!u.sees&&info.search){
      search(u,dt,p)
    }else if(u.sees&&!threat&&!driver&&state.transfer==='exiting'&&committed>3.65&&
             lastCoach&&d<1.042&&abs(b.y-p.y)<.34&&gap(p.x,p.z,lastCoach)>.274){
      // Once both feet are outside the sill, show the officer reaching
      // across. Only begin the arrest timer when control has returned.
      u.mode='arrest'
      face(a,p,dt)
      if(!u.window&&u.draw<.369)cuff=.78
      u.cuff=0
    }else if(room<.984&&!threat){
      u.mode='pursue'
      face(a,p,dt)
    }else if(u.sees&&safe&&!threat&&stationary(driver)&&abs(b.y-p.y)<.53&&
        (driver?atWindow(b,driver):d<(u.cuff?1.29:1.138))){
      u.mode='arrest'
      // Match a walking suspect's last steps during the reach. Stopping
      // dead at arm's length would let an ordinary walk cancel every grab.
      const aligned=driver?flankDoor(u,driver,dt):true
      if(!driver&&(d<.791||!route.advance(u,p,dt,clamp(speed+1.02,1.86,4.05),.772,p)))face(a,p,dt)
      if(u.draw<.369&&aligned){
        cuff=1;u.window=driver;u.cuff+=dt
        if(driver){
          const prev=u.cuff-dt
          if(prev<.563&&u.cuff>=.563||prev<.774&&u.cuff>=.774)
            sound?.play?.('bump',b.x,b.y+1.24,b.z,.41)
        }
      }
      if(u.cuff>(driver?1.23:.751)&&context.vitals?.arrest(b)){
        info.arrests++
        sound?.play?.(driver?'latch':'tug',b.x,b.y+1.06,b.z,.64)
      }
    }else if(threat&&u.sees&&d<30&&!state.riding&&!state.tramRide&&!train){
      weapon=1
      // Take a protected position only when it preserves a clear shot.
      // One officer advances while another works from a front fender.
      if(u.check<t){
        u.check=t+.91
        if(!u.cover&&d>4.88&&u.id%2===0&&!moving)u.cover=route.cover(u,aim,driver)
        if(u.cover&&(d<4.2||u.blocked>.311||moving||u.cover.car.coast||
           hypot(u.cover.cx-u.cover.car.position.x,u.cover.cz-u.cover.car.position.z)>.33))u.cover=null
      }
      if(u.cover&&distance(b,u.cover)>.173){
        u.mode='cover'
        route.advance(u,u.cover,dt,3.84,.12,p)
      }else{
        face(a,aim,dt)
        if(u.cover&&t<u.holds)duck=1
        u.mode=duck?'cover':'aim'
        aimAt=t<u.holds?.16:1
        u.fire=u.aim>.893&&u.draw>.96&&u.duck<.14&&t>=u.reload&&
          cos(heading(b,aim)-a.mesh.rotation.y)>.985
      }
    }else{
      u.mode='pursue'
      u.cover=null
      weapon=threat&&!train?1:0
      if(u.sees&&driver)approachCar(u,driver)
      else u.target.copy(last)
      const delta=distance(u.target,b)
      const pace=delta<2.46?min(4.72,1.95+speed*.7):4.29+.19*sin(u.id+1)+.343*smooth((speed-2.7)/1.21)
      if(!route.advance(u,u.target,dt,pace,driver?.198:.76,driver?null:p)&&u.sees)face(a,aim,dt)
    }
    // A real leap away breaks contact. Hopping in place inside an
    // officer's reach should only delay the grab until the next landing.
    if(u.mode!=='arrest')u.cuff=state.airborne&&u.sees&&d<1.26&&!threat&&!driver?
      max(0,min(.585,u.cuff)-dt*.091):0
    if(u.grab<.001&&!cuff)u.window=null
    if(u.mode!=='search')u.lost=0
    // Keep looking at the suspect while steering around a parked car.
    // The lead officer signals a stop once, with an open glove, during
    // a non-violent pursuit. No gesture during a draw or a passenger ride.
    const yaw=a.mesh.rotation.y
    const toward=u.sees&&active&&!train?angle(yaw,heading(b,p),1)-yaw:0
    const glance=u.mode==='pursue'&&abs(toward)<1.74?clamp(toward,-.679,.679):0
    a.look=mix(a.look,glance,damp(8.7,dt))
    const halt=active&&safe&&u.sees&&!threat&&u.mode==='pursue'&&abs(toward)<.764&&
      u.draw<.017&&d>1.96&&d<15.63
    if(halt&&!u.warning&&d>3.16)u.warning=t
    u.signal=mix(u.signal,halt&&t-u.warning<.929&&u.warning?1:0,damp(halt?8.4:14,dt))
    u.grab=mix(u.grab,cuff,damp(8.3,dt))
    const drawn=u.draw
    u.draw=clamp(u.draw+dt*(weapon?2.04:-2.62))
    if(drawn<=.369&&u.draw>.369)sound?.play?.('opalDraw',b.x,b.y+.989,b.z,.43)
    u.aim=mix(u.aim,aimAt*clamp((u.draw-.59)/.407),damp(7.8,dt))
    u.duck=mix(u.duck,duck,damp(9.42,dt))
    u.gun.visible=u.draw>.369
    a.patrolStatus=u.mode==='board'?'exit':u.mode
  }

  function observe(p,driver,street,dt){
    aim.copy(p)
    aim.y+=driver?1.245:1.219
    if(driver)localPoint(driver.position,driver.yaw,.329,-.047,aim)
    let seen=false,live=0,close=false
    for(const u of units){
      if(!u.active)continue
      const {actor:a,car:c}=u
      const far=distance(p,a.position),away=c?distance(p,c.position):Infinity
      const visible=camera.position.distanceToSquared(a.position)<64*64||
        c&&camera.position.distanceToSquared(c.position)<66*66
      // The far approach can start just outside the render range. Give
      // incoming lights enough time to crest the street before recycling.
      if(!visible&&(u.mode!=='drive'||u.age>2.43)&&min(far,away)>66&&(!c||!c.coast&&driver!==c&&!c.handoff)){
        release(u)
        continue
      }
      if(a.down&&a.defeated&&!u.dead)casualty(u,driver)
      if(!canRespond(u))continue
      live++
      watch(u,p,driver,dt,street)
      seen||=u.sees
      close||=u.sees&&far<21
    }
    info.visible=seen
    if(!heat||state.outcome)return
    if(seen){
      spotted||=close
      hidden=0
      if(train){
        // The line and the next platform are public. A witness can
        // radio an interception there, never fire into a passenger car.
        const stop=train.wait||train.speed<.21?train.position.x:clamp(train.stop+48*train.dir,-144,144)
        last.set(stop,.12,train.dir<0?17.59:31.148)
      }else{
        last.copy(p)
        sighted=t
      }
      if(state.aiming)danger=max(danger,t+2.64)
    }else hidden+=dt
    info.search=!seen&&hidden>(spotted?1.34:6.4)
    const grace=spotted?8.45+1.62*state.wanted:16.45+1.82*state.wanted
    if(!seen&&hidden>grace){
      heat=state.wanted=0
      state.police=''
      info.search=false
      danger=hidden=0
      spotted=false
    }else if(live<state.wanted&&t>=dispatchAt&&t>=next&&distance(last,p)<58&&
        (street||t-dispatchAt<4.61)){
      send(seen||reported?driver:null)
    }
    reported=false
  }
  function beforeCast(dt,p,driver){
    if(dt<=0)return
    t+=dt
    speed=mix(speed,min(30,distance(p,previous)/dt),damp(7,dt))
    lead.subVectors(p,previous).setY(0).multiplyScalar(.075/dt).clampLength(0,.341)
    previous.copy(p)
    if(state.transfer==='taking'&&transfer!=='taking')report(p.x,p.z,1)
    committed=state.transfer?min(6,committed+dt):max(0,committed-dt*2.1)
    transfer=state.transfer
    if(stepping&&t-exitStart>.163&&transfer!=='exiting')stepping=null
    if(driver)lastCoach=driver
    else if(!committed)lastCoach=null
    if(!heat&&!units.length)return
    const boarded=traffic.trams?.cars.find(c=>c.boarded)??null
    if(boarded!==train){
      if(train&&markedTrain)delay=max(delay,t+.81)
      train=boarded
      // A missed boarding is a genuine escape option. A recently
      // witnessed one keeps only that tram identifiable to patrols.
      markedTrain=!!train&&!!heat&&t-sighted<.72
      for(const u of units)u.sense=0
    }
    const street=train?markedTrain:p.y<4.91&&(p.y>-.57||station(p))&&!state.boating&&!state.elevated&&
      !state.tramRide&&!state.riding
    if(state.riding&&abs(last.x)<2.24&&last.z>12.71&&last.z<17.37){
      // Wait by the street gate instead of following an invisible
      // target up the shaft as soon as it starts to move.
      last.set(clamp(last.x,-1.46,1.46),.12,17.61)
      for(const u of units)u.planDelay=0
    }
    observe(p,driver,street,dt)
    for(const u of units){
      if(!u.active)continue
      const {actor:a,car:c}=u
      if(u.mode==='transfer'){
        if(c.handoff||c===driver||!c.occupied)a.active=false
        continue
      }
      if(u.dead){
        if(u.dropped&&!u.dropped.rest)wardrobe.settle(u.dropped,dt,sound)
        if(a.seatedPatrol){
          // A driver hit while turning out settles back against the
          // bench. Let the door follow the legs instead of snapping shut.
          if(u.exit>0)u.exit=max(0,u.exit-dt*1.21)
          u.slump=mix(u.slump,1,damp(7.3,dt))
          inCar(u)
        }
        if(c&&!u.stolen&&!c.handoff){
          const panel=c.panels?.[u.side>0?1:0]
          if(panel?.fraction)c.setDoor(u.side,max(0,panel.fraction-1.93*dt,a.seatedPatrol?smooth(u.exit/.336):0))
        }
        continue
      }
      if(a.down){
        u.fire=u.gun.visible=false
        u.cover=null
        if(u.mode==='exit'||u.mode==='board'){
          c.setDoor(u.side,0)
          c.occupied=false
          u.mode='pursue'
          u.exit=1
        }
        continue
      }
      if(u.mode==='idle'){
        if(a.seatedPatrol)withdraw(u,p,driver,dt)
        continue
      }
      if(u.mode==='drive'){
        if(state.outcome){
          if(!c.coast)fleet.stop(c)
          u.mode='idle'
          a.patrolStatus='idle'
          inCar(u)
        }else if(!heat)standDown(u)
        else roll(u,p,driver,dt)
      }else if(u.mode==='exit'||u.mode==='board')cross(u,dt)
      else{
        // An officer already in the car when the doors close remains
        // supported by the moving floor even above street navigation.
        if(city.liftY<=.14)u.lift=false
        else if(!u.lift&&abs(a.position.x)<1.96&&a.position.z>13&&a.position.z<17&&
            abs(a.position.y-city.liftY)<.8)u.lift=true
        if(u.lift){
          a.position.y=city.liftY
          a.speed=0
          u.fire=u.gun.visible=false
          u.draw=u.aim=u.grab=u.duck=u.signal=a.look=0
        }else foot(u,p,driver,dt)
      }
    }
  }

  function beacon(u,alert){
    const c=u.car,a=c.position
    const spin=t*5.5+u.id
    dressCar(u.trim,c,spin,!!alert)
    u.trim.visible=camera.position.distanceToSquared(a)<64*64
    if(!alert||!u.trim.visible){dim(u);return}
    const angle=spin+c.yaw
    const side=cos(heading(a,camera.position)-angle)
    const flash=side*side
    const toward=.116*side
    for(const light of [u.halo,u.bulb]){
      light.x=a.x-.27*sin(c.yaw)+toward*sin(angle)
      light.z=a.z-.27*cos(c.yaw)+toward*cos(angle)
      light.y=a.y+1.996
    }
    u.lamp.x=a.x+sin(c.yaw)*4.95
    u.lamp.z=a.z+cos(c.yaw)*4.95
    u.lamp.strength=.72
    u.halo.opacity=.23+1.26*flash**3
    u.bulb.strength=.28+2.3*flash**3
  }
  function update(dt,p,driver){
    if(dt<=0||!units.length)return
    info.engaged=false
    let nearest=Infinity,source=null
    let foot=0,rolling=0,contact=false,shooting=false,arrest=false
    for(const u of units){
      if(!u.active){
        if(u.car)beacon(u,false)
        continue
      }
      const {car:c,actor:a}=u
      if(a.down&&a.defeated&&!u.dead)casualty(u,driver)
      if(a.down)u.gun.visible=false
      const alert=heat&&!state.outcome&&u.mode!=='idle'&&!u.stolen
      if(c)beacon(u,alert)
      if(alert&&u.mode==='drive'){
        const d=distance(c.position,p)
        if(d<nearest){source=c;nearest=d}
      }
      if(!canRespond(u))continue
      if(a.seatedPatrol)rolling++
      else foot++
      if(a.down)continue
      if(heat&&u.sees&&!a.seatedPatrol&&!train&&!state.riding&&!state.tramRide&&!state.outcome&&
         (u.mode==='arrest'||u.mode==='pursue'||u.mode==='cover'||u.mode==='aim')&&
         a.position.distanceToSquared(p)<36&&cos(heading(a.position,p)-a.mesh.rotation.y)>.47)
        info.engaged=true
      if(!u.fire||t-u.trigger>.084||state.outcome)u.trigger=0
      if(u.fire&&t>=delay&&!state.outcome){
        if(!u.trigger){
          if(!takeAim(u,driver)&&(u.obstructed+=dt)>.349)changeLane(u,driver)
        }else if(t>=u.trigger){
          u.trigger=0
          if(fireLine(u,driver))u.obstructed=0
          else if((u.obstructed+=dt)>.349)changeLane(u,driver)
        }
      }
      contact||=u.mode==='pursue'||u.mode==='exit'
      shooting||=u.mode==='aim'||u.mode==='cover'
      arrest||=u.mode==='arrest'
    }
    info.rolling=rolling;info.foot=foot
    state.police=!heat||state.outcome?'':info.search?'Search':markedTrain?'Tram pursuit':arrest?'Arrest':
      shooting?'Return fire':contact?'Foot pursuit':rolling?'Pursuit':'Dispatch'
    if(source&&sound?.effectsBus){
      siren??=rotor(sound.effectsBus)
      const dx=source.position.x-p.x,dz=source.position.z-p.z
      const right=camera.matrixWorld.elements
      const stereo=(dx*right[0]+dz*right[2])/max(6,nearest)
      const radial=(dx*(source.vx-(driver?.vx||0))+dz*(source.vz-(driver?.vz||0)))/max(1,nearest)
      siren.update(t,.036/(1+nearest*.069),clamp(stereo,-1,1),clamp(1-radial/341,.86,1.15))
    }else if(siren?.update(t,0,0,1)){
      siren.dispose()
      siren=null
    }
  }
  function arrestAtDoor(p,coach){
    // Repeatedly swapping seats cannot interrupt an actual grab. Only
    // suppress a restart at that same car while the open hands are up.
    // A first entry, another car or a step out of reach stays available.
    if(!heat||coach!==lastCoach||committed<=3.65||state.outcome||state.transfer)return false
    for(const u of units){
      if(u.mode!=='arrest'||!u.sees||u.grab<.39||u.window)continue
      const a=u.actor
      if(!a.active||a.down||!a.mesh.visible||a.seatedPatrol||a.position.distanceToSquared(p)>1.18)continue
      if(cos(heading(a.position,p)-a.mesh.rotation.y)>.76)return true
    }
    return false
  }
  return {beforeCast,update,reset,cue,units,reserveExit,arrestAtDoor,get engaged(){return info.engaged},
    dispose(){reset();kit?.dispose();wardrobe?.dispose()}}
}
