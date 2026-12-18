import * as THREE from 'three'
import { abs, angle, clamp, cos, damp, max, min, mix, sin, smooth, TAU } from './form.js'
import { dock, homeward, interpolate, itinerary, rad } from './airway.js'

const west=-Math.PI*.5
const vector=()=>new THREE.Vector3()
const launchSeat=[.161,0,.133]

export function createFlight(context,cast,hero,state) {
  const {city,camera,sound,balloon}=context
  const rig=balloon?.root??new THREE.Group()
  const pilot=cast.add({role:'aeronaut',hat:true,variant:0,overcoat:true},-21,96,-12,west)
  pilot.active=false
  const frame={eye:vector(),aim:vector(),fov:67}
  const pose={...dock}
  const startEye=vector(),directionAtGate=vector()
  let startYaw=west,startPitch=.02,startFov=67
  const velocity=vector(),prior=vector()
  const walker=vector()
  const pilotTurn=new THREE.Quaternion().setFromAxisAngle(THREE.Object3D.DEFAULT_UP,.31)
  const track=[],rows=[],sample=[]
  let clearance=0,wideFresh=true,turnRate=0,lastYaw=0,scan=0,deviation=0
  const position=[0,0,0,0]
  const main=itinerary(city)
  let route=main,t=0,phase=0,near=0,hold=false,queued=false,mode=''
  let festive=false,framing=0,festivalPitch=0,releaseFrame=0
  let signature=false,landingYaw=null,landingPitch=0,returnOffset=0
  let burner=0,cool=0,inside=true,lookYaw=0,lookPitch=0,orbit=42
  let charge=0,altitude=0,speed=0,drift=0,stepTime=0,mooredCue=false
  const player=hero.position
  const flying=()=>mode!==''&&mode!=='approach'&&mode!=='moored'
  const walking=()=>mode==='boarding'||mode==='alighting'
  const riding=()=>mode==='cruise'||mode==='ascent'||mode==='return'||mode==='landing'
  const cue=name=>sound?.play?.(name,pose.x,pose.y+1.8,pose.z)

  function report() {
    state.flying=flying()
    state.hover=hold
    state.flight=mode
    state.flightView=signature?'pilot':inside?'basket':'wide'
    state.balloon=mode?position:null
    state.altitude=pose.y
  }
  function place(a,local) {
    a.position.set(...local).applyQuaternion(rig.quaternion).add(rig.position)
    a.mesh.quaternion.copy(rig.quaternion)
  }
  function setPose(gate,flame) {
    const {x,y,z,yaw,pitch,roll}=pose
    burner=flame
    if(balloon)balloon.setPose(x,y,z,yaw,pitch,roll,gate,flame)
    else {
      rig.position.set(x,y,z)
      rig.rotation.set(pitch,yaw,roll,'YXZ')
    }
    pilot.active=true
    pilot.burner=flame
    place(pilot,[-.777,0,-.066])
    pilot.mesh.quaternion.multiply(pilotTurn)
    position[0]=x
    position[1]=y
    position[2]=z
    position[3]=flame
    report()
  }
  function resetJourney() {
    hold=queued=signature=festive=false
    framing=releaseFrame=0
    wideFresh=true
    clearance=turnRate=lastYaw=scan=deviation=0
    landingYaw=null
    returnOffset=landingPitch=0
    phase=t=cool=0
    lookYaw=lookPitch=altitude=charge=drift=speed=0
    orbit=42
    inside=true
    route=main
    velocity.set(0,0,0)
  }
  function unset() {
    if(mode)balloon?.release()
    mode=''
    pilot.active=false
    city.setDock?.(false)
    mooredCue=false
    near=0
    resetJourney()
    hero.mesh.rotation.set(0,hero.mesh.rotation.y,0,'XYZ')
    Object.assign(pose,dock)
    report()
  }
  function invite() {
    return !flying() && player.y>95.7 && player.x<=-15.81 && abs(player.z-dock.z)<1.728
  }
  function approach(dt,time) {
    // The south edge of the gate extends beyond the terrace approach.
    // Every spot with a boarding prompt must also call the balloon.
    const atGate=invite()
    const called=atGate || player.y>95.7 && player.x< -4.26 && player.z< -10.48
    if(!called && !near)return
    const before=near
    near=clamp(near+dt*(called?1/10.86:-1/11.9))
    if(!near) {unset();return}
    if(!atGate)queued=false
    if(near>=1) {
      mode='moored'
      Object.assign(pose,dock)
      setPose(0,.14)
      if(before<1&&!mooredCue){cue('moored');mooredCue=true}
      if(queued&&atGate)board()
      return
    }
    mode='approach'
    const d=balloon?.getIdlePose(time)??{x:-118,y:115.16,z:5,yaw:west}
    const q=smooth(near)
    pose.x=mix(d.x,dock.x,q)
    pose.y=mix(d.y,dock.y,q)+7*sin(Math.PI*q)
    pose.z=mix(d.z,dock.z,q)
    pose.yaw=angle(d.yaw,west,q)
    pose.roll=.014*sin(Math.PI*q)*cos(time*.69)
    pose.pitch=.024*sin(TAU*q)
    setPose(0,.29+.24*sin(Math.PI*q))
  }
  function capture() {
    startEye.copy(camera.position)
    camera.getWorldDirection(directionAtGate)
    startYaw=Math.atan2(directionAtGate.x,directionAtGate.z)
    startPitch=Math.asin(-clamp(directionAtGate.y,-1,1))
    startFov=camera.fov
    // Cut to the open gate if the visitor was facing back into the hotel.
    if(abs(angle(startYaw,west,1)-startYaw)>1.759) {
      startYaw=west
      startPitch=.072
      startFov=49
      startEye.set(player.x+2.741,97.58,dock.z-.04)
    }
  }
  function board() {
    if(near<1) {queued=!queued;return}
    resetJourney()
    mode='boarding'
    city.setDock?.(true)
    cue('castoff')
    capture()
    stepTime=Math.hypot(player.x+18.99,player.z-dock.z)/1.68+2.107
    rows.length=0
    rows.push([0,player.x,player.z],[stepTime-1.586,-19.104,dock.z],
      [stepTime-.514,-20.917,dock.z+.087],[stepTime,-21.133,dock.z+.161])
    report()
  }
  function transfer(dt,time,departing) {
    phase=min(phase+dt,stepTime)
    const u=phase/stepTime
    const progress=departing?phase:stepTime-phase
    const gate=smooth(phase/.47)*smooth((stepTime-phase)/.51)
    city.setDock?.(phase<stepTime-.39)
    interpolate(rows,progress,track)
    walker.set(track[0],96,track[1])
    const dx=walker.x-player.x,dz=walker.z-player.z
    const direction=abs(dx)+abs(dz)>.00014?Math.atan2(dx,dz):departing?west:-west
    hero.mesh.rotation.y=angle(hero.mesh.rotation.y,direction,damp(11,dt))
    player.copy(walker)
    setPose(gate,.159+.52*(departing?u:1-u))
    const follow=departing?1-smooth((u-.138)/.76):smooth((u-.12)/.741)
    frame.eye.set(walker.x+(departing?1:-1)*mix(-.082,2.741,follow),
      97.642+(camera.userData.reducedMotion?0:.016*sin(phase*8.73))-.062*follow,dock.z+mix(.16,-.04,follow))
    frame.aim.set(walker.x+(departing?-1:1)*3.178,97.47,dock.z+.153)
    frame.fov=mix(67,49,follow)
    const ease=smooth(phase/.74)
    if(ease<1) {
      directionAtGate.subVectors(frame.aim,frame.eye).normalize()
      const yaw=angle(startYaw,Math.atan2(directionAtGate.x,directionAtGate.z),ease)
      const tilt=mix(startPitch,Math.asin(-directionAtGate.y),ease)
      frame.eye.lerp(startEye,1-ease)
      frame.aim.set(sin(yaw)*cos(tilt),-sin(tilt),cos(yaw)*cos(tilt)).multiplyScalar(3.7).add(frame.eye)
      frame.fov=mix(startFov,frame.fov,ease)
    }
    if(phase>=stepTime) {
      city.setDock?.(false)
      if(departing) {
        route=main
        mode='ascent'
        t=0
        cool=0
        pose.yaw=west
        prior.copy(rig.position)
      } else {
        mode='moored'
        near=1
        mooredCue=true
        hero.mesh.rotation.set(0,-west,0)
      }
      report()
    }
    return frame
  }
  function walkOff() {
    cue('moored')
    mode='alighting'
    stepTime=3.441
    rows.length=0
    rows.push([0,-16.273,dock.z],[stepTime-1.586,-19.104,dock.z],
      [stepTime-.514,-20.917,dock.z+.087],[stepTime,-21.133,dock.z+.161])
    phase=0
    // The arrival bell cuts the exterior shot to the passenger's viewpoint.
    // Crossing the rigging with the exterior boom would obscure the gate.
    startEye.set(-21.05,97.643,dock.z+.16)
    startYaw=-west
    startPitch=.028
    startFov=67
    frame.eye.copy(startEye)
    frame.aim.set(-17.25,97.536,dock.z+.16)
    frame.fov=startFov
    city.setDock?.(true)
    report()
  }
  function requestedReturn() {
    if(!riding()||route!==main||route.duration-t<10.3)return
    const row=track.slice(0,7)
    row[0]=pose.x
    row[1]=pose.y
    row[2]=pose.z
    // Start the homeward arc from the live bearing. Dropping the sky
    // composition here would instantly swing the camera behind the basket.
    releaseFrame=framing
    if(releaseFrame>0) {
      row[3]=pose.yaw/rad
      row[5]=festivalWide(row)/rad
      row[6]=mix(row[6],.014/rad,releaseFrame)
    }
    returnOffset=pose.yaw-row[3]*rad
    route=homeward(city,row,velocity)
    mode='return'
    t=charge=altitude=0
    hold=false
    report()
  }
  // Before a spire reaches the lens, ease the orbital camera up and over it.
  // The short forecast includes a manual pan when the drag is still moving.
  function safeTilt(x,y,z,yaw,beta,distance,radius) {
    if(!city.towerClear)return beta
    const dx=-sin(yaw)*distance,dz=-cos(yaw)*distance
    let elevation=beta
    for(let j=0;j<17 && elevation<1.39;j++) {
      const a=cos(elevation),dy=10.686+sin(elevation)*distance
      let safe=true
      for(let n=3;n<=13;n++) {
        const s=n/13
        if(!city.towerClear(x+dx*a*s,y+2.12+dy*s,z+dz*a*s,radius)) {safe=false;break}
      }
      if(safe&&city.cameraClear(x+dx*a,y+2.12+dy,z+dz*a,.18))break
      elevation+=.093
    }
    return elevation
  }
  function skyBearing(x,z) {
    const origin=context.midnight?.origin
    return Math.atan2((origin?.x??-129)-x,(origin?.z??-76)-z)
  }
  function festivalWide(track) {
    const normal=track[5]*rad
    if(!framing || route!==main)return normal
    const tall=clamp((1.32-context.camera.aspect)/.823)
    // This stretch of the route has already made a full turn. Keep the
    // same revolution while easing out, even past opposite bearings.
    return mix(normal,skyBearing(track[0],track[2])+.588-.302*tall-TAU,framing)
  }
  function wideTilt(dt,yaw,beta,distance) {
    const required=safeTilt(pose.x,pose.y,pose.z,yaw,beta,distance,1.66)
    turnRate=mix(turnRate,clamp((lookYaw-lastYaw)/max(dt,.01),-1.4,1.4),damp(9,dt))
    lastYaw=lookYaw
    scan-=dt
    if(wideFresh||scan<=0) {
      scan=.078
      deviation=0
      for(let i=0;i<=14;i++) {
        const ahead=i*.175
        const u=min(route.duration,t+(hold?0:ahead))
        route.sample(u,sample)
        const h=max(sample[1]+altitude-1.34*min(ahead,1),route.height(u))
        const az=festivalWide(sample)+lookYaw+turnRate*min(ahead,1.72)
        const el=clamp(mix(sample[6]*rad,.014,route===main?framing:0)+lookPitch,-.121,1.319)
        const free=safeTilt(sample[0],h,sample[2],az,el,distance,4.34)
        if(free>el)deviation=max(deviation,free-el+.068-ahead*.178)
      }
    }
    if(wideFresh)clearance=deviation
    wideFresh=false
    const smoothShift=clamp(mix(clearance,deviation,damp(5.23,dt)),clearance-dt*.318,clearance+dt*.672)
    clearance=max(required-beta,smoothShift)
    return min(1.427,beta+clearance)
  }
  function cameraFrame(dt,time) {
    const end=route.duration-t
    const eye=frame.eye,aim=frame.aim
    const motion=camera.userData.reducedMotion?0:1
    if(signature) {
      eye.set(-1.98+motion*.019*sin(.42*time),1.646+motion*.012*sin(.76*time),-2.067)
        .applyQuaternion(rig.quaternion).add(rig.position)
      const thin=clamp((1.451-context.camera.aspect)/.9)
      const yaw=pose.yaw+.216+.154*thin+lookYaw
      const tilt=clamp(mix(.061+.02*thin,festivalPitch,framing)+lookPitch,-1.269,1.244)
      aim.set(sin(yaw)*cos(tilt),-sin(tilt),cos(yaw)*cos(tilt)).multiplyScalar(4.37).add(eye)
      frame.fov=51.6+21.5*thin
    } else if(inside) {
      eye.set(.158,1.751+motion*.005*sin(time*2.64),.215).applyQuaternion(rig.quaternion).add(rig.position)
      let yaw=pose.yaw+lookYaw
      let tilt=clamp(mix(track[4]*rad,festivalPitch,framing)+lookPitch,-1.458,1.521)
      if(end<4.2) {
        if(landingYaw===null) {landingYaw=yaw;landingPitch=tilt}
        const landing=smooth(1-end/4.2)
        yaw=angle(landingYaw,-west,landing)
        tilt=mix(landingPitch,.028,landing)
      }
      aim.set(sin(yaw)*cos(tilt),-sin(tilt),cos(yaw)*cos(tilt)).multiplyScalar(3.8).add(eye)
      frame.fov=68+clamp((1-context.camera.aspect)*13,0,7)
    } else {
      const yaw=festivalWide(track)+lookYaw+motion*.017*sin(.239*time)
      const beta=clamp(mix(track[6]*rad,.014,route===main?framing:0)+lookPitch,-.121,1.319)
      const aspect=context.camera.aspect
      const correction=clamp(1.32-aspect,0,.824)
      const distance=orbit+6*correction+framing*(10+4*correction)
      const elevation=wideTilt(dt,yaw,beta,distance)
      const y=12.806+sin(elevation)*distance
      const x=-sin(yaw)*cos(elevation)*distance,z=-cos(yaw)*cos(elevation)*distance
      eye.set(pose.x+x,pose.y+y,pose.z+z)
      const offset=mix(1.88-.67*correction,-distance*(.323-.208*correction),framing)
      const offsetX=offset*cos(yaw),offsetZ=-offset*sin(yaw)
      aim.set(pose.x+offsetX,pose.y+13.27+framing*(1.49+5.23*correction),pose.z+offsetZ)
      frame.fov=49+correction*13+framing*(3.243+4*correction)
      if(framing>0) {
        // When an approaching tower raises the boom, hold space below
        // the basket and above the highest shell. Release the correction
        // promptly as the visitor takes over the tilt or the orbit.
        const span=Math.hypot(aim.x-eye.x,aim.z-eye.z)
        const base=Math.atan2(eye.y-pose.y,distance*cos(elevation))
        const crown=Math.atan2(eye.y-216,Math.hypot(eye.x+129,eye.z+76))
        const weight=framing*smooth(1-abs(lookPitch)*2.8)*smooth(1-abs(lookYaw)*.63)
        const half=Math.max(.023,(base-crown)*.5)
        const fit=2*Math.atan(Math.tan(half)/.686)/rad
        const tilt=mix(Math.atan2(eye.y-aim.y,span),.513*base+.487*crown,weight)
        aim.y=eye.y-span*Math.tan(tilt)
        frame.fov=mix(frame.fov,clamp(fit,frame.fov,85),weight)
      }
    }
    return frame
  }
  function advance(dt,time,input) {
    if(walking())return transfer(dt,time,mode==='boarding')
    const advance=hold?0:dt
    t=min(t+advance,route.duration)
    route.sample(t,track)
    const end=route.duration-t
    const flight=route===main
    mode=end<10.3?'landing':!flight?'return':t<6.9?'ascent':'cruise'
    const controls=mode==='cruise'||mode==='ascent'
    lookYaw-=input.x*1.067*dt
    if(controls && input.z)charge=clamp(charge+dt*7.81*input.z,max(route.height(t)-track[1],-21.8),33)
    const available=flight?smooth(t/6.2)*smooth(end/11.82):0
    const bottom=route.height(t)
    const desired=clamp(charge,bottom-track[1],33)*available
    altitude=mix(altitude,desired,damp(1.22,dt))
    altitude=clamp(altitude,-21.8*available,33*available)
    drift+=dt
    const swing=smooth(t/3)*smooth(end/3)
    const gust=sin(1.29*drift)+.37*sin(.491*drift)
    pose.x=track[0]
    pose.y=max(track[1]+altitude+.173*gust*swing,bottom)
    pose.z=track[2]
    const portrait=clamp((1.451-camera.aspect)/.9)*smooth(t/6)*smooth(end/8)
    pose.yaw=track[3]*rad+(flight?-.342*portrait:returnOffset*smooth(end/8))
    // If the player came for the display, use the east face of the same
    // flight. Release the sky bearing gently into the usual return leg.
    const show=context.midnight
    framing=flight?(festive&&show?.active?smooth(end/13)*smooth((show.duration-show.time)/5.7):0):
      releaseFrame*smooth(1-t/4.31)
    if(framing>0) {
      const dx=(show.origin?.x??-129)-pose.x,dz=(show.origin?.z??-76)-pose.z
      const bearing=Math.atan2(dx,dz)
      if(flight)pose.yaw=mix(pose.yaw,bearing-.112-.131*portrait-TAU,framing)
      festivalPitch=-Math.atan2(172-pose.y,Math.hypot(dx,dz))+.024
    }
    pose.pitch=swing*(.0091*sin(drift*1.019)+.006*cos(drift*.484))
    pose.roll=swing*(.0086*cos(drift*1.144)+.008*sin(drift*.344))
    const fire=clamp(.113+.27*max(0,cos(drift*1.317))**7+.17*clamp(velocity.y,-.42,3.6)+.23*max(0,input.z)+.61*smooth(1-t/4.74))
    cool-=dt
    if(fire>.47&&cool<=0){cue('burner');cool=3.62}
    const warming=mix(burner,fire,damp(5.91,dt))
    setPose(0,warming)
    place(hero,launchSeat)
    hero.look=clamp(Math.atan2(sin(lookYaw),cos(lookYaw)),-.61,.61)
    hero.nod=clamp(track[4]*rad+.1*lookPitch,-.31,.463)
    if(dt>0) {
      velocity.subVectors(rig.position,prior).multiplyScalar(1/dt)
      speed=velocity.length()
    }
    prior.copy(rig.position)
    const shot=cameraFrame(dt,time)
    if(end<=0) {
      pose.yaw=west
      hero.mesh.rotation.set(0,west,0)
      hero.look=hero.nod=0
      hold=false
      inside=true
      signature=false
      walkOff()
    }
    return shot
  }
  function teleport(place,time) {
    unset()
    if(place==='dock') {
      mode='moored'
      near=1
      setPose(0,.15)
      return null
    }
    if(place==='balloon') {
      mode='cruise'
      festive=!!context.midnight?.active
      t=festive?52.74:15.93
      signature=true
      drift=t
      inside=false
      return advance(0,time,{x:0,z:0})
    }
    return null
  }
  function control(code) {
    if(code==='KeyE') {
      if(mode==='moored'||mode==='approach'||(!mode&&invite()))board()
      else requestedReturn()
    }
    if(!riding())return
    if(code==='KeyC') {
      if(signature){signature=false;inside=true}
      else if(inside)inside=false
      else signature=true
      landingYaw=null
      wideFresh=true
      clearance=turnRate=lastYaw=scan=deviation=0
      lookYaw=lookPitch=0
    }
    if(code==='Space'&&mode==='cruise')hold=!hold
    report()
  }
  function hint() {
    if(mode==='boarding')return 'Casting off'
    if(mode==='alighting')return 'Back at the Opal Room'
    if(mode==='landing')return 'Approaching the west berth'
    if(mode==='return')return 'Returning to the hotel'
    if(mode==='moored')return 'E  ·  Board the balloon'
    if(!mode||mode==='approach')return queued?'E  ·  Cancel boarding':'E  ·  Board on arrival'
    if(mode==='ascent')return 'C  ·  Change view      E  ·  Return'
    return 'E  ·  Return to berth      Space  ·  '+(hold?'Resume flight':'Hover')
  }
  return {
    advance,approach,teleport,control,hint,invite,dispose:unset,
    look(dx,dy) {
      if(!riding())return
      lookYaw-=dx*.00437
      lookPitch=clamp(lookPitch+dy*.00371,inside?-1.83:-.72,inside?1.59:1.18)
    },
    zoom(amount) {if(!inside)orbit=clamp(orbit+.031*amount,24,60)},
    get flying(){return flying()},
    get walking(){return walking()},
    get inside(){return inside},
    get hideHero(){return (inside||signature)&&!walking()},
    get speed(){return speed}
  }
}
