import { arcadePace } from './people/galleryStep.js'
import { doorstep } from './people/doorstep.js'
import * as THREE from 'three'
import { art, saxOffset } from './render/atelier.js'
import { abs, angle, atan2, clamp, cos, damp, max, min, mix, sin, smooth } from './people/form.js'
import { createCast } from './people/cast.js'
export { preloadWardrobe } from './people/couture.js'
import { createCompany } from './people/company.js'
import { tyrePrints } from './people/skids.js'
import { createOpal } from './people/opal.js'
import { createInput } from './people/input.js'
import { createLens } from './people/lens.js'
import { createGravity } from './people/gravity.js'
import { elevatorFloor, rideLength } from './people/tour.js'
import { alongBody, createFleet } from './people/fleet.js'
import { createIgnition } from './people/ignition.js'
import { createSill } from './people/sill.js'
import { createFirstCoat } from './people/firstCoat.js'
import { createTraffic } from './people/traffic.js'
import { createPatrol } from './people/patrol.js'
import { createBreakables } from './city/breakables.js'
import { createPromenade } from './people/promenade.js'
import { terminals } from './people/station.js'
import { createMonarch } from './people/monarch.js'
import { createLocal } from './people/local.js'
import { createTransit, stopName } from './people/transit.js'
import { createFlight } from './people/flight.js'
import { createBallroom } from './people/ballroom.js'
import { createMidnight, midnightHome } from './people/midnight.js'
import { rivergate } from './city/river.js'
import { createBoating, gangway } from './people/boating.js'
import { wheelPassage } from './people/empress.js'

const PI=Math.PI, ROOF=96, WALK=.12
const placeNames = {
  ...(rivergate?{boat:gangway,marina:gangway}:{}),
  dock: [-17.66,ROOF,-11.68,-PI/2,null],
  balloon: [-17.66,ROOF,-11.68,-PI/2,null],
  midnight: midnightHome,
  rooftop: [-1.29,ROOF,-5.08,PI,'sax'],
  skyline: [art?4.752:6.016,ROOF,art?-11.871:-11.96,3.105,'skyline'],
  lounge: [5.73,ROOF,4.231,1.342,'bar'],
  lift: [.26,ROOF,14.94,0,null],
  street: [-3.81,WALK,16.261,-.624,null],
  avenue: [7.09,WALK,15.816,1.236,null],
  tram: [0,WALK,17.62,-PI/2,null],
  cinema: [48,WALK,49.2,0,'cinema'],
  monarch: [-48,WALK,11.87,PI,'monarch'],
  window: [-7.56,ROOF,5.51,-PI/2,'window'],
  piano: [-5.32,ROOF,-4.64,-1.886,'piano'],
  meridian: [39.51,ROOF,-4.87,1.024,'meridian'],
  clock: [48,ROOF,43,0,'clock'],
  ballroom: [52.41,96.006,-48,-PI/2,null],
  bridge: [13.54,ROOF,-6,PI/2,null]
}

export function createPeople(context) {
  const {scene,camera,canvas,city,sound}=context
  camera.userData.reducedMotion??=!!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches
  function reduceMotion(value) {
    camera.userData.reducedMotion=!!value
  }
  const cast=createCast(context)
  const company=createCompany(cast,city,camera)
  const fleet=createFleet(context)
  const prints=tyrePrints(context,fleet)
  const hero=cast.add({role:'hero'},-1.29,ROOF,-5.08,PI)
  hero.ground=city.floor
  const p=hero.position
  const state={place:'rooftop',hint:'',performing:false,driving:false,speed:0,riding:false,firstPerson:false}
  state.piano=company.piano
  state.fingertip=[0,0,0]
  const motorSound={model:0,reverse:false,load:0,slip:0,rotation:0}
  const velocity=new THREE.Vector2()
  const gravity=createGravity(city,hero,velocity,cue)
  let paused=false, ride=null, gesture=0, clock=0, car=null, blockedUntil=0
  const traffic=createTraffic(context,fleet)
  const cameraTraffic=[traffic.cars,traffic.trams.cars,fleet.cars]
  const lens=createLens(camera,city,eyeClear,()=>cameraTraffic)
  const crowd=createPromenade(cast,city,traffic,fleet)
  const patrol=context.patrol=createPatrol(context,fleet,traffic,state,cast,crowd)
  const debris=context.breakables=createBreakables(context,cue)
  hero.footing=crowd.footing
  const monarch=createMonarch(context)
  const transit=createTransit(context,traffic.trams,fleet)
  const local=createLocal(context,hero,state,cast)
  const flight=createFlight(context,cast,hero,state)
  const ballroom=createBallroom(context,cast,hero,state)
  const stations=terminals(cast,traffic,context.glow)
  const midnight=createMidnight(context,cast,hero,state)
  const boating=rivergate?createBoating(context,hero,state,cast):null
  const wheel=wheelPassage(context,hero,state,lens)
  const ignition=createIgnition(context,hero,cast,fleet,traffic,crowd,cue,seat,lens)
  const look=(x,y)=>wheel?.active?wheel.look(x,y):ignition.car?ignition.look(x,y):local?.active?local.look(x,y):boating?.active?boating.look(x,y):state.dancing?ballroom.look(x,y):flight.flying?flight.look(x,y):transit.tram?transit.look(x,y):lens.look(x*(1-.43*opal.weight),y*(1-.43*opal.weight))
  const zoom=amount=>wheel?.active?wheel.zoom(amount):local?.active?local.zoom(amount):boating?.active?boating.zoom(amount):state.dancing?ballroom.wheel(amount):flight.flying?flight.zoom(amount):lens.zoom(amount)
  const available=()=>!car&&streetActive()&&!lens.focus
  const input=createInput(canvas,{cancel,look,zoom,act,available,blocked:()=>!!state.outcome,clear:()=>opal.holster(),escape:context.escape})
  const opal=createOpal(context,hero,state,crowd,input,lens,cue,vehicleClear)
  const {vitals}=context
  const emergencyBrake={brake:true,x:0,z:0}
  const sill=createSill(city,hero,velocity,lens,fleet,traffic,crowd,walkable,cue)
  const firstCoat=createFirstCoat(context,hero,lens,sill)

  // Above the waistline, a passing taxi lamp or the arched roof of the
  // post van can still enter the near plane. Only test the raised section.
  function aboveCoaches(point,cars,moving) {
    for(const c of cars) {
      if(c===car||c.bus)continue
      const dx=point.x-c.position.x,dz=point.z-c.position.z
      if(abs(dx)>2.8||abs(dz)>2.8)continue
      const variant=moving?traffic.livery(c):c.variant
      const h=point.y-c.position.y
      if(h>(variant===3?2.13:variant===1?2.06:1.781))continue
      const a=sin(c.yaw),b=cos(c.yaw)
      const u=abs(dx*b-dz*a),v=dx*a+dz*b
      if(point.y<=1.81) {
        if(h<1.348&&u<1.157&&abs(v)<2.59)return false
        if(u<.879&&v> -1.997&&v<.884)return false
      }
      if(variant===3) {
        if(u<.93&&v> -2.5&&v<.72&&(v<-.35||h<1.96))return false
      }else if(variant===1) {
        if(u<.76&&v> -1.65&&v<.614&&h<1.887)return false
        if(u<.44&&abs(v+.16)<.264)return false
      }else if(u<.735&&v> -1.46&&v<.57)return false
    }
    return true
  }
  function vehicleClear(point) {
    if(point.y>3.79)return true
    if(!traffic.trams.clear(point.x,point.z,.146))return false
    if(point.y>1.81) {
      if(point.y>3.15)return true
      if(!traffic.busClear(point.x,point.z,.146))return false
      if(point.y<2.34&&!aboveCoaches(point,fleet.cars,false))return false
      return point.y>2.13||aboveCoaches(point,traffic.cars,true)
    }
    return fleet.clear(point.x,point.z,.132,car) && traffic.clear(point.x,point.z,.132)
  }
  // A parked bonnet tops out at 1.17 m. The walking footprint extends
  // to its bumper, but carrying that full width up to the roof causes
  // a sudden zoom when the eye skims the nose of a taxi. Follow the
  // glasshouse at shoulder height. Leave the combat trace unchanged.
  function eyeClear(point) {
    if(point.y<=1.35||point.y>1.81)return vehicleClear(point)
    return traffic.trams.clear(point.x,point.z,.146)&&traffic.busClear(point.x,point.z,.146)&&
      aboveCoaches(point,fleet.cars,false)&&aboveCoaches(point,traffic.cars,true)
  }

  function cue(name,x=p.x,y=p.y,z=p.z,force=1) {
    patrol.cue(name,x,y,z)
    sound?.play?.(name,x,y,z,force)
  }
  // The instrument owns mouse, touch and keyboard while the player is seated.
  // Keep the projection still so the real keys can serve as pointer targets.
  function setPiano(active) {
    active=!!active
    if(active===state.performing)return
    if(active && (paused||lens.focus!=='piano'))return
    state.performing=active
    company.pianist.jam=active?(sound?.jam??{}):null
    const surface=company.pianist.mesh.geometry
    surface.setDrawRange(0,active?surface.userData.seatedCount:Infinity)
    input.setPaused(paused||active)
    velocity.set(0,0)
    lens.frame(active?'performance':'piano',true)
    lens.update(0,clock,hero,null,false,null)
    camera.updateMatrixWorld()
    status()
  }
  // Keep a clear street-guide pin exactly where it was composed. A taxi,
  // passer-by or abandoned car can occupy the spot or the camera behind it
  // on a return visit. Prefer a nearby pavement with the same view.
  function freeArrival(x,z,yaw) {
    // Street pins use the local grade. In particular the dock is a pair
    // of steps below the pavement, with its own arched approach.
    const grade=city.floor(x,p.y,z)
    if(abs(grade-p.y)<.36)p.y=grade
    let best=-Infinity,bx=x,by=p.y,bz=z
    for(let r=0;r<5.58&&best<6.4-r;r+=.36) {
      for(let j=0;j<(r?20:1);j++) {
        const a=yaw+j*PI/10,u=x+sin(a)*r,w=z+cos(a)*r
        const h=city.floor(u,p.y,w)
        if(abs(h-p.y)>.184||!fleet.clear(u,w,.54)||!traffic.clear(u,w,.64,.72)||
          !crowd.clear(u,w,.48)||!clearAt(u,w,h))continue
        const room=lens.arrivalSpace(u,h,w,crowd.clear)
        if(!r&&room>=1.46)return
        const score=2*room-r+(h>.068?1.2:0)
        if(score>best){best=score;bx=u;by=h;bz=w}
      }
    }
    if(best> -Infinity)p.set(bx,by,bz)
  }
  function teleport(place='rooftop',keepWorld=false,respawn=false) {
    const restart=!keepWorld&&(place==='rooftop'||place==='street'||place==='tram'||place==='rail')
    if(restart){
      if(!respawn)vitals.reset()
      patrol.reset()
      debris.reset()
    }
    gravity.reset()
    sill.reset()
    firstCoat.hide()
    ignition.reset(keepWorld)
    blockedUntil=0
    local?.release()
    boating?.release()
    wheel?.release()
    if(state.dancing)ballroom.leave()
    if(restart&&!respawn)midnight.end()
    else midnight.release()
    if(state.performing)setPiano(false)
    const station=local&&place==='elevated'
    const street=art&&Object.hasOwn(doorstep,place)?doorstep[place]:null
    const [x,y,z,yaw,focus]=station?local.spawn():street?[street[0],WALK,street[1],street[2],null]:placeNames[place]??placeNames.rooftop
    input.clear()
    transit.hide()
    state.riding=false
    if (car)fleet.stop(car)
    if(restart){fleet.reset();traffic.restore()}
    ride=car=null
    gesture=0
    hero.speed=hero.walk=hero.stride=hero.stair=0
    hero.stairRun=null
    hero.pace=hero.steps=undefined
    hero.precision=hero.aiming=false
    hero.forward=hero.strafe=0
    hero.look=hero.nod=0
    p.set(x,y,z)
    velocity.set(0,0)
    city.setLift(station?WALK:y)
    hero.mesh.rotation.y=yaw
    lens.reset(yaw,street?street[3]:place==='lift'?.055:place==='dock'?-.097:place==='avenue'?-.171:.134,focus)
    const flightFrame=flight.teleport(place,clock)
    opal.reset()
    if(!keepWorld){
      prints?.clear()
      crowd.reset()
      if(place==='avenue'||place==='street')crowd.walks.arrival()
      else if(street)crowd.walks.frame(x,z,yaw)
    }
    if(street||place==='avenue'||(keepWorld && y===WALK && !station))freeArrival(x,z,yaw)
    if(place==='tram')transit.call()
    if(station)local.board(true)
    if(place==='ballroom')ballroom.join(true)
    if(place==='midnight')midnight.begin()
    const dance=ballroom.advance(0)
    if(boating&&place==='boat')boating.board(true)
    const waterView=boating?.advance(0,clock,input)
    const live=local?.advance(0,clock)??waterView??midnight.advance()??dance
    lens.update(0,clock,hero,null,false,live??(transit.tram?transit.view(clock,p):flightFrame))
    if(local?.active)hero.active=local.visible
    else if(flight.flying&&!flight.walking)hero.active=!flight.hideHero
    else if(transit.tram||state.dancing||state.boating)hero.active=false
    company.update(clock)
    cast.update(0,clock,camera.position)
    midnight.perform(clock)
    boating?.show(clock)
    fleet.update(null,false,camera.position)
    traffic.render(camera.position)
    monarch.update(clock,camera.position)
    status()
  }
  function cancel(looking=false) {
    if(local?.active){
      if(!looking&&local.waiting){local.release();lens.leaveView(lens.yaw,.059);status()}
      return
    }
    if(state.boating||wheel?.active)return
    if(state.midnightView) {
      midnight.release()
      lens.leaveView(lens.yaw,clamp(lens.pitch,-.39,.32))
    }
    if(state.dancing) {
      if(looking)return
      lens.leaveView(ballroom.leave(),.103)
    }
    // Walk into the club from the opening portrait. Looking around instead
    // keeps the original skyline bearing and hands the camera to the mouse.
    if(!looking && lens.focus==='sax' && Math.hypot(p.x+1.29,p.z+5.08)<.25)
      lens.turn(Math.atan2(-p.x,14.9-p.z),.112)
    lens.cancel()
  }
  function nearLift() {
    return abs(p.x)<1.84 && p.z>11.84 && p.z<17.94 && abs(p.y-city.liftY)<.35
  }
  function invitation() {
    if(gravity.active||wheel?.active)return null
    if(sill.active || ignition.car || state.elevated || state.boating || ride || car || transit.tram || flight.flying) return null
    if (lens.focus) return 'leave'
    if(local?.invite())return 'elevated'
    if(boating?.invite())return 'boat'
    if(wheel?.invite())return 'wheel'
    if(midnight.invite())return 'midnight'
    if(ballroom.invite())return 'ballroom'
    if(flight.invite())return 'balloon'
    if(p.y<.5 && abs(p.x)<2.38 && p.z>8.15 && p.z<12.77)return 'directory'
    if(p.y>95.5 && p.x>2.62 && p.x<5.28 && p.z>9.11 && p.z<12.61)return 'plan'
    const motor=ignition.target()
    if(motor&&motor.gap<.926)return 'car'
    if(transit.near(p) && (p.z>17.354 || abs(p.x)>2.66))return 'tram'
    if (nearLift()) return 'lift'
    if(p.y<.5 && abs(p.x-48)<4.36 && p.z>47.5 && p.z<51.42)return 'cinema'
    if(p.y<.5 && abs(p.x+48)<6.36 && p.z>3.08 && p.z<12.731)return 'monarch'
    if (motor) return 'car'
    if (p.y>95.5) {
      if ((p.x+3)**2+(p.z+9-saxOffset)**2<8.6) return 'sax'
      if ((p.x+6.505)**2+(p.z+5.551)**2<9.65) return 'piano'
      if (p.x>5.29 && p.x<12.01 && p.z>1.71 && p.z<10.84) return 'bar'
      if (p.x< -7.48 && p.z>2.69 && p.z<8.35) return 'window'
      if (p.x>37 && p.x<44.98 && p.z> -8.5 && p.z< -1.76) return 'meridian'
      if (p.x>43.7 && p.x<52.3 && p.z>39 && p.z<47) return 'clock'
      if (p.z< -10.73 && p.x> -1.13 && p.x<8.29) return 'skyline'
    }
    return null
  }
  function seat(vehicle,out,side) {
    velocity.set(0,0)
    if(out) {
      lens.turn(vehicle.yaw-side*.44,.116,lens.firstPerson)
    }else{
      car=vehicle
      p.copy(car.position)
      lens.turn(car.yaw,lens.firstPerson?.035:.217,lens.firstPerson)
      cue('start')
    }
  }
  function alight() {
    const tram=transit.tram
    const end=tram.wait>0&&tram.dir*tram.stop>=144
    if(!transit.leave(p))return
    // At the end of the line face the illuminated station from the
    // actual safe landing point. Keep the normal curb exit elsewhere.
    const yaw=end?Math.atan2(178.548*tram.dir-p.x,24-p.z):tram.dir<0?PI:0
    hero.mesh.rotation.y=yaw
    velocity.set(0,0)
    lens.reset(yaw,end?-.186:.12)
  }
  function rolling(vehicle) {
    return Math.hypot(vehicle.vx,vehicle.vz)>1.2||abs(vehicle.spin)>.47
  }
  function streetActive() {
    if(gravity.active||state.outcome||wheel?.active)return false
    return p.y<4 && !(paused||ignition.car||ride||transit.tram||flight.flying||local?.active||
      state.boating||state.dancing||state.midnightView||state.performing||sill.active)
  }
  function roof() {
    return !paused&&!state.outcome&&!ignition.car&&fleet.roof(car)
  }
  function act(code) {
    if(code==='Mouse0'||code==='KeyX'||code==='KeyQ'||code==='Mouse2'){
      if(!available())return
      gesture=0
      if(code==='Mouse0'||code==='KeyX')opal.request()
      return
    }
    if(code==='KeyE'&&(state.aiming||input.aiming)){opal.lower();return}
    if(code==='KeyU') {roof();return}
    if(ignition.car){if(code==='KeyE')ignition.hurry();return}
    if(wheel?.active){
      wheel.act(code)
      if(!wheel.active){input.clear();lens.reset(lens.yaw,lens.pitch)}
      status()
      return
    }
    if(local?.active){
      local.act(code)
      if(!local.active){input.clear();lens.leaveView(lens.yaw,.059)}
      status()
      return
    }
    if(boating?.active) {
      if(boating.act(code)) {input.clear();lens.reset(PI,.107);status()}
      return
    }
    if(state.dancing) {
      if(code==='KeyC')cancel()
      if(code==='KeyE')ballroom.turn()
      return
    }
    if(state.midnightView) {
      if(code==='KeyC'||code==='KeyE')cancel()
      return
    }
    if(flight.flying) {flight.control(code);return}
    if(code==='KeyC') {cancel();if(transit.tram)transit.toggle();else lens.toggle(true);return}
    if(code==='KeyF' && car) {car.horn=.92;cue('horn');return}
    if(code==='Space'&&!car&&!ride&&!nearLift()&&!transit.tram&&!sill.active&&!state.aiming&&!state.performing){
      lens.cancel()
      gesture=0
      gravity.jump(input,lens.yaw)
      return
    }
    if(gravity.active)return
    if(code!=='KeyE' || ride || sill.active) return
    if(transit.tram) {
      if(transit.tram.wait>0 || transit.held)alight()
      else transit.ring()
      return
    }
    if(car){
      if(ignition.leave(car)){
        car=null
        blockedUntil=0
        status()
      }else if(!rolling(car))blockedUntil=clock+1.46
      return
    }
    const target=invitation()
    if(target==='elevated'){
      input.clear()
      velocity.set(0,0)
      gesture=hero.gesture=0
      local.board(false,lens.firstPerson)
      status()
      return
    }
    if(target==='wheel'){
      if(wheel.call(lens.firstPerson)){
        input.clear()
        velocity.set(0,0)
        gesture=hero.gesture=0
        status()
      }
      return
    }
    if(target==='boat') {
      input.clear()
      velocity.set(0,0)
      gesture=hero.gesture=0
      lens.reset(PI,.041)
      boating.board()
      return
    }
    if(target==='midnight') {
      input.clear()
      gesture=hero.gesture=0
      velocity.set(0,0)
      lens.reset(midnightHome[3],.037)
      midnight.begin()
      return
    }
    if(target==='ballroom') {
      velocity.set(0,0)
      input.clear()
      lens.reset(-PI/2,.074)
      ballroom.join()
      return
    }
    if(target==='balloon') {
      velocity.set(0,0)
      flight.control(code)
      return
    }
    if(target==='tram') {
      velocity.set(0,0)
      transit.board(transit.near(p))
      return
    }
    if(target==='car'){
      if(ignition.board(ignition.target())){
        velocity.set(0,0)
        gesture=hero.gesture=0
        status()
      }
      return
    }
    if(target==='leave') {cancel();return}
    if(target==='lift') {
      const up=p.y<1
      ride={up,t:-.64,x:p.x,z:p.z}
      velocity.set(0,0)
      lens.turn(up?PI:0,.073)
      cue('door')
    } else if(target) {
      // Stop a held stride before borrowing the camera. Otherwise the
      // player can keep walking out of the theatre or past the piano.
      input.clear()
      velocity.set(0,0)
      if(target==='piano')input.releaseMouse()
      lens.frame(target)
      if(target==='bar') cue('drink',8,97.08,5.1)
    } else {
      gesture=1.34
      cast.salute(hero,city)
    }
  }
  function walkable(x,z) {
    return clearAt(x,z,p.y)
  }
  function clearAt(x,z,y) {
    return city.canWalk(x,y,z,.296) && (!boating||boating.clear(x,y,z)) && company.clear(x,y,z) && midnight.clear(x,y,z) && ballroom.clear(x,z,.296) &&
      (y>.5 || (fleet.clear(x,z,.241) && traffic.clear(x,z,.26,.37) && crowd.clear(x,z)))
  }
  function walk(dt) {
    const x=input.x,z=input.z
    const length=Math.hypot(x,z)
    hero.precision=length>0&&length<.998
    const arcade=art?arcadePace(hero,input.run&&!state.aiming,dt):undefined
    const pace=(arcade??(state.aiming?1.14:local?local.pace(input.run,dt):input.run?4.32:1.53))/max(1,length)
    const yaw=lens.yaw
    const vx=(sin(yaw)*z-cos(yaw)*x)*pace
    const vz=(cos(yaw)*z+sin(yaw)*x)*pace
    if(gravity.advance(dt,vx,vz,clearAt))return
    // Brake into a sharp pivot and plant before accelerating out of it.
    const facing=length>0&&!state.aiming&&!lens.firstPerson
      ? (sin(hero.mesh.rotation.y)*vx+cos(hero.mesh.rotation.y)*vz)/max(.01,Math.hypot(vx,vz)):1
    const push=.13+.87*smooth((facing+.87)/1.48)
    const k=damp(length>0?(facing<-.3?17:input.run?8.6:11):15,dt)
    velocity.x=mix(velocity.x,vx*push,k)
    velocity.y=mix(velocity.y,vz*push,k)
    if(!state.aiming&&sill.advance(dt,input))return
    if(velocity.lengthSq()<.00028) velocity.set(0,0)
    const px=p.x,pz=p.z
    const dx=velocity.x*dt,dz=velocity.y*dt
    if(dx || dz) {
      if(walkable(p.x+dx,p.z+dz)) {
        p.x+=dx
        p.z+=dz
      } else if(p.y>.5 || (
        !alongBody(p,dx,dz,fleet.cars,.241,walkable) &&
        !alongBody(p,dx,dz,traffic.cars,.26,walkable)
      )) {
        if(walkable(p.x+dx,p.z)) p.x+=dx
        if(walkable(p.x,p.z+dz)) p.z+=dz
      }
    }
    // Only the walker's centre shares weight between street and pavement.
    // Feet, landings, obstacles and the car suspension keep their own probes.
    const ground=city.floor(p.x,p.y,p.z,velocity)
    p.y=mix(p.y,ground,damp(28,dt))
    if(abs(p.y-ground)<.0015) p.y=ground
    if(length>.05||state.aiming) {
      // Face the path actually cleared, including a slide along a parked car.
      const moved=(p.x-px)**2+(p.z-pz)**2>dt*dt*.061
      const target=state.aiming||lens.firstPerson?yaw:moved&&facing>.14?atan2(p.x-px,p.z-pz):atan2(vx,vz)
      const yawNow=hero.mesh.rotation.y
      const change=angle(yawNow,target,damp(state.aiming?21:14,dt))-yawNow
      const limit=(state.aiming?15.87:10.4)*dt
      hero.mesh.rotation.y+=clamp(change,-limit,limit)
    }
    const look=angle(hero.mesh.rotation.y,yaw,1)-hero.mesh.rotation.y
    hero.look=mix(hero.look,clamp(look,-.52,.52)*(length?.23:.86),damp(4.2,dt))
    hero.nod=mix(hero.nod,clamp(lens.pitch-.14,-.34,.31)*.42,damp(4.2,dt))
  }
  function elevator(dt) {
    ride.t+=dt
    if(ride.t<0) {
      const t=smooth(1+ride.t/.64)
      p.x=mix(ride.x,clamp(ride.x,-1.41,1.41),t)
      p.z=mix(ride.z,clamp(ride.z,13.95,16.05),t)
      hero.mesh.rotation.y=angle(hero.mesh.rotation.y,ride.up?PI:0,damp(7.3,dt))
    } else {
      p.y=elevatorFloor(ride.t,ride.up)
      city.setLift(p.y)
      const x=input.x,z=input.z
      const pace=1.39/max(1,Math.hypot(x,z))
      const a=sin(lens.yaw),b=cos(lens.yaw)
      velocity.x=mix(velocity.x,(a*z-b*x)*pace,damp(17,dt))
      velocity.y=mix(velocity.y,(b*z+a*x)*pace,damp(17,dt))
      p.x=clamp(p.x+velocity.x*dt,-1.41,1.41)
      p.z=clamp(p.z+velocity.y*dt,13.5,16.5)
      const heading=lens.firstPerson?lens.yaw:velocity.lengthSq()>.05?atan2(velocity.x,velocity.y):hero.mesh.rotation.y
      hero.mesh.rotation.y=angle(hero.mesh.rotation.y,heading,damp(13,dt))
      hero.look=clamp(angle(hero.mesh.rotation.y,lens.yaw,1)-hero.mesh.rotation.y,-.37,.37)
      hero.nod=clamp(lens.pitch,-.32,.32)*.44
    }
    if(ride.t>=rideLength) {
      ride=null
      cue('bell')
    }
  }
  function status() {
    stations.update(camera.position)
    if(camera.position.y>68)company.fingertip(state.fingertip)
    state.riding=!!ride
    state.driving=!!car
    state.transfer=ignition.id
    state.canAim=available()
    state.vaulting=!!sill.active
    state.airborne=gravity.active
    state.railStart=art && state.canAim && !state.aiming &&
      (p.x-doorstep.rail[0])**2+(p.z-doorstep.rail[1])**2<.193 &&
      cos(lens.yaw-doorstep.rail[2])>.991
    state.damage=car?.damage??0
    state.motor=car?motorSound:null
    if(car){
      motorSound.model=car.variant
      motorSound.chassis=car.coachResponse??null
      motorSound.reverse=car.speed<-.12
      motorSound.rotation=abs(car.speed)
      motorSound.load=car.braking?0:abs(input.z)
      motorSound.slip=car.slide||0
    }
    state.impact=car?.impact??null
    state.takeover=car?.source??null
    state.tramRide=!!transit.tram
    state.stopRequested=!!transit.requested
    state.station=transit.destination()
    state.speed=flight.flying?flight.speed:car?Math.hypot(car.vx,car.vz):transit.tram?transit.tram.speed:hero.speed
    state.firstPerson=flight.flying?flight.inside:transit.tram?transit.inside:lens.firstPerson
    state.vehicle=flight.flying?'Westbound balloon':car?.name??(transit.tram?'Line 24':'')
    state.place=state.midnightView||midnight.here()?'midnight':state.dancing||ballroom.here()?'ballroom':flight.flying?'rooftop':state.riding || abs(p.x)<2 && p.z>13 && p.z<17 ? 'lift' :
      p.y<1 || (art && p.y<3.12 && abs(p.x)<13.1 && p.z<1.6 && p.z> -13.1) ? 'street' : (p.x< -3.82 && p.z> -10.5 || p.z> -2) && p.x<12.5 ? 'lounge':'rooftop'
    const target=invitation()
    const transfer=ignition.transfer
    if(transfer)state.hint=transfer.fast===1&&transfer.t>.52&&transfer.time-transfer.t>.42&&transfer.time>1.27?'E  ·  Speed up':''
    else if(sill.active||gravity.active)state.hint=''
    else if(state.aiming)state.hint='Click / X  ·  Fire      E  ·  Lower'
    else if (state.midnightView)state.hint='E  ·  Take control'
    else if(target==='midnight')state.hint='E  ·  Wind the clock'
    else if (state.dancing)state.hint=ballroom.hint()
    else if (target==='ballroom')state.hint='E  ·  Take the floor'
    else if (state.performing) state.hint='Esc  ·  Leave the piano'
    else if (flight.flying || target==='balloon')state.hint=flight.hint()
    else if (state.riding) state.hint='WASD  ·  Walk inside the glass lift'
    else if(transit.tram) {
      if(transit.tram.wait>0)state.hint='E  ·  Alight at '+state.station
      else if(transit.held)state.hint='E  ·  Step off the stopped tram'
      else if(transit.requested)state.hint='E  ·  Cancel stop at '+state.station
      else state.hint='E  ·  Request '+state.station
    }
    else if(target==='tram') {
      const t=transit.near(p)
      state.hint='E  ·  Ride to '+stopName(t.stop+48*t.dir)
    }
    else if (car) state.hint=(rolling(car)?'Space  ·  Brake      F  ·  Horn':
      clock<blockedUntil?'Door blocked. Pull clear.':'E  ·  Step out')+(car.variant===2?'      U  ·  Roof':'')
    else if (target==='car') {
      const motor=ignition.target()
      state.hint='E  ·  '+(motor.steal?'Steal ':'Drive ')+motor.name
    }
    else if (target==='lift') state.hint=p.y<1?'E  ·  Ride to the rooftop':'E  ·  Ride to the street'
    else if (target==='leave') {
      if(lens.focus==='piano') state.hint='Enter  ·  Play piano      WASD  ·  Step away'
      else if(lens.focus==='cinema') state.hint='E  ·  Leave the picture'
      else if(lens.focus==='sax') state.hint='WASD  ·  Explore'
      else state.hint='E  ·  Step away'
    }
    else if (target==='sax') state.hint='E  ·  Listen to the sax'
    else if (target==='piano') state.hint='E  ·  Approach the piano'
    else if (target==='bar') state.hint='E  ·  Visit the bar'
    else if (target==='window') state.hint='E  ·  Watch the balloon'
    else if (target==='meridian') state.hint='E  ·  View the Meridian'
    else if (target==='clock') state.hint='E  ·  Watch the clockwork'
    else if (target==='plan'||target==='directory') state.hint='E  ·  Read the district plan'
    else if (target==='cinema') state.hint='E  ·  Watch the picture'
    else if (target==='monarch') state.hint='E  ·  Admire the streamliner'
    else if (target==='skyline') state.hint='E  ·  Look over the city'
    else if(gravity.atRail(lens.yaw))state.hint='Space  ·  Leap over the railing'
    else if (!gesture && hero.speed<.22 && cast.bystander(hero,city))state.hint='E  ·  Tip your hat'
    else state.hint=''
    boating?.status()
    local?.status(target)
    wheel?.status(target)
  }
  function update(dt,time) {
    if (paused) return
    dt=clamp(dt,0,.095)
    clock=Number.isFinite(time)?time:clock+dt
    if(vitals.advance(dt)){
      teleport('street',false,true)
      return
    }
    if(state.outcome&&state.outcomeTime<=dt){
      if(lens.firstPerson)lens.toggle(true)
      gesture=0
      if(!sill.active&&!gravity.active)velocity.set(0,0)
    }
    const x=p.x,z=p.z
    local?.prepare(dt,clock)
    const inShow=state.midnightView
    const evening=midnight.advance()
    if(inShow&&!evening)lens.leaveView(lens.yaw,clamp(lens.pitch,-.39,.32))
    const afloat=!!state.boating
    const boatView=boating?.advance(dt,clock,input)
    if(afloat&&!state.boating){input.clear();lens.reset(PI,.107)}
    let rail=boatView??ballroom.advance(dt)??evening
    company.update(clock)
    traffic.update(dt,camera.position,p,car,state)
    fleet.tick(dt,car,traffic,cue,crowd,streetActive())
    crowd.update(dt,camera.position,p,car,ignition.transfer)
    opal.prepare(dt,available())
    const transfer=ignition.car
    const doorView=ignition.update(dt)
    if(transfer) rail=doorView
    else if(wheel?.active) {
      rail=wheel.advance(dt,clock)
      if(!wheel.active){
        rail=null
        input.clear()
        velocity.set(0,0)
        lens.resumeWalk(PI,.047)
      }
    } else if (local?.active) {
      rail=local.advance(dt,clock)
      if(!local.active){input.clear();velocity.set(0,0);lens.leaveView(local.exitYaw,.075)}
    } else if (flight.flying) {
      rail=flight.advance(dt,clock,input)
      if(!flight.flying)lens.reset(PI/2,.102)
    } else if (ride) elevator(dt)
    else if(transit.tram) {
      rail=transit.view(clock,p)
      if(transit.arrived) {alight();rail=null}
    }
    else if(car) {
      debris.approach(car,dt)
      fleet.drive(car,dt,state.outcome?emergencyBrake:input,traffic,cue,crowd)
      p.copy(car.position)
    }
    else if(state.performing)company.pianist.jam=sound?.jam??company.pianist.jam
    else if(!state.dancing&&!evening&&!state.boating)walk(dt)
    if(!flight.flying&&!gravity.active)flight.approach(dt,clock)
    const distance=transfer&&!ignition.walking||local?.riding||afloat||state.dancing||evening||flight.flying&&!flight.walking?0:Math.hypot(p.x-x,p.z-z)
    hero.speed=wheel?.active?wheel.stride:local?.riding?local.stride:dt>0 && !transit.tram && !car && distance<.81?min(5,distance/dt):0
    hero.aiming=state.aiming
    if(hero.aiming&&dt>0){
      const a=sin(hero.mesh.rotation.y),b=cos(hero.mesh.rotation.y)
      hero.strafe=((p.x-x)*b-(p.z-z)*a)/dt
      hero.forward=((p.x-x)*a+(p.z-z)*b)/dt
    }else hero.forward=hero.strafe=0
    const planted=Math.floor(hero.walk*2)
    gesture=max(0,gesture-dt)
    hero.saluteTime=1.34-gesture
    hero.gesture=smooth(gesture/.43)*smooth((1.34-gesture)/.49)
    lens.update(dt,clock,hero,car,!!ride,rail,opal.weight,opal.pulse)
    if(wheel?.active)hero.active=wheel.visible
    else if(local?.active)hero.active=local.visible
    else if(flight.flying&&!flight.walking)hero.active=!flight.hideHero
    else if(transit.tram||state.dancing||state.boating)hero.active=false
    if(doorView)hero.active=ignition.showing
    patrol.beforeCast?.(dt,p,car)
    cast.update(dt,clock,camera.position)
    sill.pose()
    if(!sill.active&&!car&&!doorView&&!ride)gravity.pose()
    if(doorView)ignition.pose()
    opal.update(dt)
    patrol.update(dt,p,car)
    debris.update(dt,car)
    firstCoat.update((sill.active||available())&&!state.aiming&&!opal.weight)
    prints?.update(dt,car)
    midnight.perform(clock)
    boating?.show(clock)
    if(!gravity.active && !gravity.quiet && !sill.active && hero.speed>.25 && Math.floor(hero.walk*2)>planted)
      sound?.play?.('footstep',p.x,p.y,p.z,.67+.33*Math.min(1,hero.speed/1.52),hero.speed)
    fleet.update(car,lens.firstPerson,camera.position,ignition.car)
    ignition.seated(car,lens.firstPerson,dt,clock)
    traffic.render(camera.position)
    monarch.update(clock,camera.position)
    status()
    vitals.pose()
  }
  function view() {
    return {
      freeLook:input.locked,position:p.toArray(), camera:camera.position.toArray(),yaw:lens.yaw,pitch:lens.pitch,
      focus:state.onWheel?'empress':state.elevated?'elevated':state.boating?'boat':state.midnightView?'midnight':state.dancing?'ballroom':lens.focus,mode:state.onWheel?wheel.mode:state.elevated?local.mode:state.boating?boating.mode:state.midnightView?'midnight':state.dancing?'dance':state.flying?state.flightView:state.firstPerson?'first':'third',
      lift:city.liftY,monarchReady:monarch.ready,...state
    }
  }
  function dispose() {
    input.dispose()
    opal.dispose()
    firstCoat.dispose()
    prints?.dispose()
    midnight.end()
    boating?.dispose()
    flight.dispose()
    transit.dispose()
    monarch.dispose()
    debris.dispose()
    patrol.dispose()
    traffic.dispose()
    fleet.dispose()
    cast.dispose()
  }
  function contacts(out,limit=8) {
    const hide=!!(local?.active||car||ride||transit.tram||flight.flying||state.boating||state.onWheel)
    return cast.contacts(out,limit,hide?hero:null)
  }
  function setPaused(value) {
    paused=!!value
    input.setPaused(paused||state.performing)
  }
  const reset=()=>teleport('rooftop')
  reset()
  // A read-only view of the same axles and lights as the street scene.
  const roadCast={fleet:fleet.cars,traffic:traffic.cars,trams:traffic.trams.cars,
    lights:context.lights,get crowd(){return crowd},get driving(){return car},get boarding(){return ignition.car}}
  return {update,state,view,contacts,roadCast,patrol,vitals,hero:hero.mesh,controls:input,roof,reset,teleport,setPaused,setPiano,reduceMotion,dispose,
    ready:cast.ready(),get readyNear(){return cast.ready(camera.position)},appear:cast.appear}
}
