import { plateFinish, markBatch, numberFleet } from './coachPlates.js'
import * as THREE from 'three'
import { abs, clamp, cos, max, min, sin, smooth, sqrt } from './form.js'
import { bodyShape } from './motor.js'
import { coachRiders } from './coachRiders.js'
import { coatPaint } from './tramPortraits.js'
import { trafficGlass, section, streetDamage } from './coachRange.js'
import { Form, damp, mix } from './form.js'
import { hubs, wheel, wheelRadius } from './coach.js'
import { fittingFinish, lamps as bezelSet, roadWheel, rollingMount } from './coachFittings.js'
import { gap, localPoint, roadPool } from './fleet.js'
import { createTrams } from './tram.js'
import { coachReach } from './chassis.js'
import { busGap, scheduleBus } from './busService.js'
import { createTyreWake } from './wetTyres.js'
import { createMotorbus } from './motorbus.js'
import { createCabins } from './cabin.js'

// Keep the identity, finish and location of a stopped car when the
// player takes its wheel. Traffic and the player never draw the same car.
export function livery(c) {
  return c.variant===0&&c.id%10===5?3:c.variant
}
const PI=Math.PI, HALF=PI*.5

// Each route follows the appropriate side of the street. The four separate
// corner arcs are tangent to their straight sections, with distance in metres.
function circuit(l,t,r,b,reverse=false) {
  const corners=new Set([l*1000+t,l*1000+b,r*1000+t,r*1000+b])
  const pad=reverse?-3.3:3.3
  const radius=reverse?11.37:5.42
  l+=pad
  r-=pad
  t+=pad
  b-=pad
  const w=r-l-radius*2,h=b-t-radius*2,turn=radius*HALF
  const starts=[[l+radius,t],[r,t+radius],[r-radius,b],[l,b-radius]]
  const centers=[[r-radius,t+radius],[r-radius,b-radius],[l+radius,b-radius],[l+radius,t+radius]]
  const half=w+h+2*turn, length=half*2
  function sample(car) {
    let d=reverse?length-car.distance:car.distance
    const top=d<half
    if(!top) d-=half
    const row=(top?0:2)+(d<w+turn?0:1)
    if(row%2)d-=w+turn
    const side=row%2?h:w
    let yaw=HALF-row*HALF
    const p=car.position
    if(d<side) {
      const a=starts[row]
      p.x=a[0]+sin(yaw)*d
      p.z=a[1]+cos(yaw)*d
    } else {
      const a=centers[row]
      yaw-=(d-side)/radius
      p.x=a[0]+cos(yaw)*radius
      p.z=a[1]-sin(yaw)*radius
    }
    car.yaw=reverse?yaw+PI:yaw
    car.fx=sin(car.yaw)
    car.fz=cos(car.yaw)
  }
  return {length,sample,corners,reverse}
}

// Star Avenue runs between the two tram rails. The line returns out of sight
// through the terminal arches, following the same hidden loop as the trams.
const boulevard={length:384,sample(c){
  c.position.set(c.distance-192,0,24)
  c.yaw=HALF
  c.fx=1
  c.fz=0
}}
const routes=[
  [-24,-24,24,72,0,4],[-72,-24,72,72,1,5],
  [24,-72,72,72,0,3],[-72,-72,-24,72,1,4],
  [-120,-24,120,120,0,6],[-168,-120,168,-72,1,5],
  [-120,-168,-72,168,1,4],[72,-168,120,168,0,5],
  [-168,-168,168,168,0,7],[-168,-24,-120,120,0,3],
  [-72,-168,72,-24,0,4],[-24,72,72,168,1,4],
  [120,-72,168,168,1,5],[-120,72,-24,168,1,4],
  [-168,-168,168,-120,0,11],[-168,120,168,168,0,11],[-72,-120,72,-72,1,6],[24,72,168,168,0,5],
  // The optional last number assigns one existing slot to the North Quay bus.
  [-24,-168,24,-24,0,6,2],
  [0,0,0,0,0,10]
]

function drawCars(context) {
  const {scene,ink,beam,camera}=context
  const point=new THREE.Vector3(),inverse=new THREE.Quaternion()
  const batches=[], matrix=new THREE.Matrix4()
  const beams=beam?Array.from({length:12},()=>beam(0,.861,0,0,.07,7,0xffdcab,.11,1.267,0)):[]
  const paint=ink(0xffffff,{vertexColors:true,lit:.73,rim:.29,metal:.24,lacquer:'coach',side:THREE.DoubleSide})
  plateFinish(paint)
  const shade=ink(0xffffff,{vertexColors:true,transparent:true,depthWrite:false,side:THREE.DoubleSide})
  function batch(shape,material) {
    const mesh=new THREE.InstancedMesh(shape,material,128)
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
    mesh.registration=markBatch(shape,128)
    mesh.frustumCulled=false
    mesh.count=0
    scene.add(mesh)
    batches.push(mesh)
    return mesh
  }
  function stamped(mesh,c) {
    const i=mesh.count++,ids=mesh.registration.array
    if(ids[i]!==c.registration) {
      ids[i]=c.registration
      mesh.renumbered=true
    }
    mesh.setMatrixAt(i,matrix)
  }
  const models=[0,1,2,3].map(v=>batch(bodyShape(v,false).shell,paint))
  const shadowGlass=ink(0xffffff,{name:'Traffic glazing',forceSinglePass:true,vertexColors:true,lit:.48,metal:.5,lacquer:'window',rim:.46,transparent:true,opacity:.322,depthWrite:false,side:THREE.DoubleSide})
  // Keep the reflections of the windows and shop signs on polished
  // coachwork. A second instanced surface takes the faces and cloth.
  const cloth=coatPaint(ink,scene)
  const motorbus=createMotorbus(context,paint)
  const pilots=[]
  const close=[0,1,2,3].map(v=>{
    const g=bodyShape(v,false,true)
    pilots.push(g.sitters)
    return {mesh:batch(g.shell,paint),windows:batch(g.glass,shadowGlass)}
  })
  const riders=coachRiders(scene,cloth,pilots)
  const glassEnd=trafficGlass(shadowGlass),damage=streetDamage(scene)
  const middle=close.map(({windows},v)=>{
    const {shell}=bodyShape(v,false,'street')
    return {mesh:batch(shell,paint),windows,parked:batch(section(shell,0,shell.userData.parked),paint)}
  })
  const coaches=[models[0],models[1],batch(bodyShape(2,false,'far').shell,paint),batch(bodyShape(3,false,'far').shell,paint)]
  const tyre=new Form()
  wheel(tyre)
  const rubber=ink(0xffffff,{lit:.85,rim:.29,metal:.12,vertexColors:true,side:THREE.DoubleSide})
  const tyres=batch(tyre.surface(),rubber)
  // Keep the same moulded lenses, nickel bumpers and laced wheels
  // when an oncoming taxi pulls up and becomes a parked coach.
  const fittings=bezelSet()
  const clear=batch(fittings,fittingFinish(ink,1))
  const stopped=batch(fittings,fittingFinish(ink,2))
  const rims=batch(roadWheel(),fittingFinish(ink,0))
  const axle=new THREE.Matrix4(),spin=new THREE.Matrix4()
  const shadows=batch(roadPool(),shade)
  const light=ink(0xffffff,{vertexColors:true,transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending})
  const pools=batch(roadPool(true),light)
  const lamps=new Form()
  for(const s of [-1,1]){
    lamps.oval(s*.709,.638,-2.366,.066,.031,.013,0xff3b23,9,4)
    lamps.oval(s*.709,.641,-2.374,.032,.016,.011,0xff9565,7,4)
  }
  const brakeLight=batch(lamps.surface(),ink(0xffffff,{vertexColors:true,emissive:1.35}))
  const sliver=new Form()
  for(const s of [-1,1]){
    sliver.oval(s*.567,.849,2.231,.095,.095,.015,0xffdb94,10,5)
    sliver.oval(s*.369,.531,2.292,.043,.043,.01,0xffb044,8,4)
  }
  const hot=batch(sliver.surface(),ink(0xffffff,{vertexColors:true,emissive:1.14}))
  function draw(cars,eye,parked,time) {
    // Cull individual instances after the camera has reached its final pose.
    // The barber mirror sees behind us, so keep the entire batch there.
    const mirror=eye.y<6 && eye.x>35 && eye.x<61 && eye.z<14 && eye.z>1
    const fy=camera?Math.tan(camera.fov*Math.PI/360):1
    const fx=fy*(camera?.aspect??1)
    // Keep the glazed silhouettes until the cabin is about 20 pixels
    // wide. Elevated and roof views keep their original geometry budget.
    const ground=1-smooth((eye.y-5)/13)
    const outer=22.4+ground*(clamp(27.4/fy,37,49)-22.4)
    // A crushed car keeps its actual panels to the contact shadow cutoff.
    // The last 1.6 m is a return margin for both types of vehicle.
    const wreckEnd=outer+ground*(52.4-outer)
    glassEnd.value=max(31.5,outer)
    if(camera)inverse.copy(camera.quaternion).invert()
    function submit(c,d,moving=false) {
      if(camera && !mirror && d>11*11) {
        point.subVectors(c.position,eye).applyQuaternion(inverse)
        if(point.z>3.8 || abs(point.x)>(3.7-point.z)*fx+3.8 || abs(point.y)>(3.7-point.z)*fy+3.8)return
      }
      matrix.makeRotationY(c.yaw).setPosition(c.position)
      // One night collection per ten cars. Use the same coach at both
      // ranges without changing the route, taxi meter or collision shape.
      const variant=moving?livery(c):c.variant
      const struck=!moving&&c.damage
      const limit=(struck?wreckEnd:outer)+(c.streetDetail?1.6:0)
      if(moving && d<(c.cabin?.disabled?37:c.detailed?24.2:22.4)**2 && tyres.count+rims.count<124) {
        c.detailed=true
        c.streetDetail=true
        const {mesh,windows}=close[variant]
        stamped(mesh,c)
        windows.setMatrixAt(windows.count++,matrix)
        riders.show(variant,c,matrix,true,time)
        c.closeWheel=d<(c.closeWheel?33:25)
        const rolling=c.closeWheel?rims:tyres
        for(const h of hubs)for(let s=-1;s<=1;s+=2) {
          rollingMount(c,s,h,wheelRadius,matrix,axle,spin)
          rolling.setMatrixAt(rolling.count++,axle)
        }
      }else if(ground>0&&d<limit*limit){
        c.streetDetail=true
        if(moving)c.detailed=false
        const m=middle[variant]
        if(moving||c.fare)riders.show(variant,c,matrix,false)
        if(struck)damage.show(c,m.mesh.geometry)
        else {
          const mesh=(moving&&!c.cabin?.disabled)||c.occupied?m.mesh:m.parked
          stamped(mesh,c)
          m.windows.setMatrixAt(m.windows.count++,matrix)
        }
      }else{
        c.streetDetail=false
        const mesh=moving?coaches[variant]:models[variant]
        mesh.setMatrixAt(mesh.count++,matrix)
        if(variant===2&&(moving||c.fare))riders.show(variant,c,matrix,false)
        if(moving)c.detailed=false
      }
      if(moving&&d<56*56){
        pools.setMatrixAt(pools.count++,matrix)
        c.closeLamps=d<(c.closeLamps?74:59)
        if(c.closeLamps){
          const lenses=c.stop?stopped:clear
          lenses.setMatrixAt(lenses.count++,matrix)
        }else{
          hot.setMatrixAt(hot.count++,matrix)
          if(c.stop)brakeLight.setMatrixAt(brakeLight.count++,matrix)
        }
      }
      if(d<54*54) shadows.setMatrixAt(shadows.count++,matrix)
    }
    let used=0
    const airborne=smooth((eye.y-48)/49)
    const range=85+airborne*147
    for(const mesh of batches)mesh.count=0
    for(const c of cars) {
      const d=c.position.distanceToSquared(eye)
      if(c.bus) {
        motorbus.draw(c,d,range,airborne,shadows,pools,time)
        continue
      }
      // Opposing amber and red pinpoints reveal traffic through the haze
      // after the bodies are too far below to resolve.
      const lit=d<range*range && (!c.service || abs(c.position.x)<189)
      if(lit) {
        const fade=clamp((range-Math.sqrt(d))/14)*(c.service?smooth((189-abs(c.position.x))/7):1)
        for(const l of c.head) {
          l.opacity=(.58+.47*airborne)*fade
          l.size=1.27+1.89*airborne
        }
        const on=!!c.stop
        // Twin ruby discs brighten under braking in the car and in the
        // mirrored road. Distant lamps are a little broader in the haze.
        c.tail.opacity=c.second.opacity=fade*(on?.862:.377)*(1+.31*airborne)
        c.tail.size=c.second.size=(on?1.72:.96)+1.65*airborne
        localPoint(c.position,c.yaw,.709,-2.412,c.tail)
        localPoint(c.position,c.yaw,-.709,-2.412,c.second)
        if(c.taximeter) {
          c.taximeter.opacity=(c.variant===1?.31:0)*fade*(1-airborne)
          localPoint(c.position,c.yaw,0,-.153,c.taximeter)
        }
        const near=smooth((25-Math.sqrt(d))/8)
        if(near>0){
          localPoint(c.position,c.yaw,0,5.1,c.throw)
          localPoint(c.position,c.yaw,0,-2.52,c.ruby)
        }
        c.throw.strength=.49*near
        c.ruby.strength=(on?.62:.19)*near
        localPoint(c.position,c.yaw,.57,2.31,c.head[0])
        localPoint(c.position,c.yaw,-.57,2.31,c.head[1])
        if(d<45*45 && used<beams.length)for(const h of c.head) {
          const b=beams[used++]
          b.x=h.x
          b.z=h.z
          b.tx=b.x+7*c.fx
          b.tz=b.z+7*c.fz
          b.strength=.061*clamp((45-Math.sqrt(d))/11)
        }
      } else if(c.lit) {
        for(const l of c.head)l.opacity=0
        c.tail.opacity=c.second.opacity=c.throw.strength=c.ruby.strength=0
        if(c.taximeter)c.taximeter.opacity=0
      }
      c.lit=lit
      if(d<98*98 && (!c.service || abs(c.position.x)<187))submit(c,d,true)
    }
    // Distant parked cars share their moving counterparts' one-piece bodies.
    damage.begin()
    for(const c of parked) {
      if(c.root.visible){
        if(!c.police&&!c.handoff&&(c.occupied||c.cabin?.disabled)){
          c.body.updateWorldMatrix(true,false)
          riders.show(c.variant,c,c.body.matrixWorld,true,time)
        }
        continue
      }
      const d=c.position.distanceToSquared(eye)
      if(d<79*79)submit(c,d)
    }
    for(let i=used;i<beams.length;i++)beams[i].strength=0
    riders.finish()
    for(const mesh of batches) {
      mesh.visible=mesh.count>0
      if(!mesh.visible)continue
      if(mesh.renumbered) {
        mesh.renumbered=false
        mesh.registration.clearUpdateRanges()
        mesh.registration.addUpdateRange(0,mesh.count)
        mesh.registration.needsUpdate=true
      }
      mesh.instanceMatrix.clearUpdateRanges()
      mesh.instanceMatrix.addUpdateRange(0,16*mesh.count)
      mesh.instanceMatrix.needsUpdate=true
    }
  }
  function dispose() {
    riders.dispose()
    damage.dispose()
    motorbus.dispose()
    for(const b of beams)b.strength=0
    for(const mesh of batches) {
      scene.remove(mesh)
      if(mesh!==stopped)mesh.geometry.dispose()
      mesh.dispose()
    }
  }
  const modelsForShots={
    cars:close.map(({mesh,windows})=>({shell:mesh.geometry,glass:windows.geometry})),
    fittings,
    wheels:{geometry:tyres.geometry,close:rims.geometry,z:hubs,y:wheelRadius},
    bus:motorbus.geometry
  }
  return {draw,dispose,modelsForShots}
}

const streetAxis=x=>Math.round((x-24)/48)*48+24
export function createTraffic(context,fleet) {
  const trams=createTrams(context,fleet.cars)
  const water=createTyreWake(context)
  const visuals=drawCars(context)
  const cars=[],occupied=new Map()
  fleet.reflectTraffic?.(cars)
  let i=0
  for(const [l,t,r,b,reverse,count,motorbus] of routes) {
    const service=l===0
    const route=service?boulevard:circuit(l,t,r,b,reverse)
    for(let k=0;k<count;k++,i++) {
      const c={
        position:new THREE.Vector3(),route,service,variant:service?(k%3===0?0:1):(i*7+Math.floor(i/5))%3,
        distance:(k+(.29+i*.31)%1)*route.length/count,
        speed:5.94, cruise:6.65+(i%11)*.292, yaw:0, fx:0, fz:1,
        head:[context.glow(0,.85,0,0xffd697,1.27,0),context.glow(0,.85,0,0xffd697,1.27,0)],
        tail:context.glow(0,.636,0,0xff241d,.96,0),
        second:context.glow(0,.636,0,0xff241d,.96,0),
        throw:{x:0,y:.851,z:0,radius:5.13,color:0xffbd79,strength:0},
        ruby:{x:0,y:.634,z:0,radius:2.95,color:0xff241b,strength:0},
        lit:false, key:null, id:i
      }
      if(service){
        c.distance=(16+k*384/count+5.27*sin(k*2.71))%384
        c.cruise=8.07+.44*sin(k*4.19)
      }
      route.sample(c)
      let tries=0
      while(tries++<25 && cars.some(a=>a.position.distanceToSquared(c.position)<8*8 || service && abs(c.position.x+9)<10)) {
        c.distance=(c.distance+8.4)%route.length
        route.sample(c)
      }
      if(c.variant===1)c.taximeter=context.glow(0,1.9,0,0xffc554,1.38,0)
      if(k===motorbus)c.bus=scheduleBus(c)
      context.lights.push(c.throw,c.ruby)
      cars.push(c)
    }
  }
  numberFleet(fleet.cars,cars,livery)
  const traffic={update,render,clear,dispose,cars,trams,requestWalk,busClear,take,restore,nearby,livery}
  const cabin=context.cabin=createCabins(context,traffic,fleet,visuals.modelsForShots)
  // Each junction has four right-of-way quadrants in clockwise driving
  // order, starting at the north-west corner. A right turn traverses one,
  // continuing straight occupies two. A left turn sweeps the centre.
  // Cars queue by arrival, so a string of newcomers can't starve a driver.
  const requests=[]
  function direct(dt) {
    requests.length=0
    occupied.clear()
    for(const c of cars) {
      const p=c.position
      const x=streetAxis(p.x),z=streetAxis(p.z)
      const key=x*1000+z
      const dx=x-p.x,dz=z-p.z
      const near=max(abs(dx),abs(dz)),ahead=dx*c.fx+dz*c.fz
      c.room=Infinity
      const extra=c.bus?1.19:0
      // A waiting taxi can release its claim for a crossing. The first
      // taxi in line must reclaim the exit before any of its followers.
      if(c.service&&ahead>0&&near<14.9&&(crossings.has(x-8.19)||
        cars.some(a=>a.service&&a.position.x>p.x&&a.position.x<x))) {
        c.key=null
        c.room=max(0,ahead-8.19)
        c.wait=(c.wait||0)+dt
        continue
      }
      if(c.key!==null && (key!==c.key || near>(z===24?(c.service?7.18:4.07):10.89+extra) && ahead<0))c.key=null
      if(c.key!==null) {
        occupied.set(key,(occupied.get(key)||0)|c.claim)
        continue
      }
      if(near>(z===24?14.84:17.32+extra) || ahead<=0)continue
      const corner=c.route.corners?.has(key)
      const from=Math.round(c.yaw/HALF)&3
      c.claim=c.service || corner && c.route.reverse?15:
        (1<<from)|(corner?0:1<<((from+1)&3))
      c.stopKey=key
      c.wait=(c.wait||0)+dt
      c.rank=near-5.47*c.wait-(c.service?3.34:0)
      c.room=max(0,ahead-(c.service?8.19:10.63+extra))
      requests.push(c)
    }
    requests.sort((a,b)=>a.rank-b.rank)
    for(const c of requests){
      const key=c.stopKey,used=occupied.get(key)||0
      // Keep the place in line even if a competing turn has priority.
      // Otherwise the vehicle behind a waiting left turn can reserve
      // the very patch of road that its leader needs to move away.
      occupied.set(key,used|c.claim)
      if(used&c.claim)continue
      c.key=key
      c.wait=0
      c.room=Infinity
    }
  }
  // A walker asks from the curb. A car committed to this crossing
  // continues through it before the pedestrian begins to walk.
  const crossings=new Map()
  // If a crossing is just beyond a junction, the tail of a waiting
  // cab would block that junction. Wait at its entrance instead.
  function requestWalk(x,seconds) {
    if(!Number.isFinite(x+seconds)||seconds<=0)return false
    const axis=streetAxis(x)
    const line=x>axis&&x-axis<12.72?axis-8.19:x-3.235
    for(const c of cars) {
      if(!c.service)continue
      if(x-c.position.x> -3.022 && line-c.position.x<c.speed*c.speed/9.31+.14*c.speed-.195)return false
    }
    crossings.set(line,max(crossings.get(line)||0,min(seconds,16)))
    return true
  }

  // Read actual foot travel. The walk runs after this update, so the
  // interval for these two points is the previous frame's time step.
  let lastX=0,lastZ=0,span=0,measured=0,vx=0,vz=0
  const scout={position:new THREE.Vector3()}
  function track(dt,p,onFoot) {
    const lastPace=measured
    vx=vz=measured=0
    if(onFoot&&span>0) {
      const x=(p.x-lastX)/span,z=(p.z-lastZ)/span
      const pace=Math.hypot(x,z)
      // Allow for the short surge from a walk into a run.
      if(pace>.05&&pace<5.3){
        const surge=pace>1.57&&lastPace>1?max(0,min(4.32-pace,.067*(pace-lastPace)/span)):0
        measured=pace
        vx=x*(1+surge/pace)
        vz=z*(1+surge/pace)
      }
    }
    lastX=p.x
    lastZ=p.z
    span=onFoot?dt:0
  }
  // Recheck a detected crossing against the original patch of road.
  // A driver who has already slowed must not change their mind just
  // because the two paths no longer coincide at the new speed.
  function yielding(c,p,dt) {
    const h=c.bus?3.643:2.45,w=c.bus?1.925:1.72
    const px=p.x-c.position.x,pz=p.z-c.position.z
    if(abs(px)>27||abs(pz)>27||px*c.fx+pz*c.fz<0) {
      c.crossing=null
      return Infinity
    }
    const line=c.crossing
    if(line) {
      const x=p.x-line.x,z=p.z-line.z
      const side=x*line.b-z*line.a, closing=vz*line.a-vx*line.b
      // The extra margin is for a moving pedestrian. Keeping it when
      // someone has already stopped beside a lane can strand a whole queue.
      const margin=measured>.056?.11:0
      const t=abs(side)<=w+margin?0:abs(closing)>.01?(side-Math.sign(side)*w)/closing:Infinity
      if(t>=0&&t<2.45&&abs((x+vx*t)*line.a+(z+vz*t)*line.b)<3.42&&
        (vx*line.a+vz*line.b<.46||abs(closing)>.205*measured))
        line.hold=.17
      else line.hold-=dt
      if(line.hold>0)return line.room
      c.crossing=null
    }
    // Include the turn itself. Projecting only along today's tangent
    // misses someone about to step off the outside of a curved kerb.
    const horizon=c.bus?2.18:2.32
    for(let t=0;t<horizon;t+=.113) {
      const travel=t*min(c.cruise,c.speed+.95*t)
      scout.distance=(c.distance+travel)%c.route.length
      c.route.sample(scout)
      const x=p.x+t*vx-scout.position.x,z=p.z+t*vz-scout.position.z
      const a=scout.fx,b=scout.fz
      if(abs(x*b-z*a)>w)continue
      const along=x*a+z*b
      if(along< -h-.22||along>h+1.5+.22*c.speed)continue
      // Move the reference point onto the actual line of travel.
      // A turn's entry and exit do not share the same tangent.
      let hit=travel+along
      // Once the rear will clear first, a late stop would leave
      // the broad side of the car directly in the runner's path.
      if(hit<h+.34||along<0&&hit<h+.53+c.speed*c.speed/11.6)continue
      for(let k=0;k<2;k++) {
        scout.distance=(c.distance+hit)%c.route.length
        c.route.sample(scout)
        const u=scout.fx,v=scout.fz
        const side=vx*v-vz*u
        const dx=p.x-scout.position.x,dz=p.z-scout.position.z
        const pass=abs(side)>.19*measured?clamp((dz*u-dx*v)/side,t-.92,t+.92):t
        hit+=clamp((dx+vx*pass)*u+(dz+vz*pass)*v,-3.2,3.2)
      }
      const side=abs(vx*scout.fz-vz*scout.fx),toward=vx*scout.fx+vz*scout.fz
      if(toward>.46&&side<.205*measured)continue
      // Stop at the near edge of a diagonal crossing. Keep enough
      // distance to apply the usual 5.8 m/s² maximum braking force.
      const step=min(1.67,w*abs(toward)/max(.05,side))
      const room=max(0,min(hit-step,travel+along)-h-1.47,c.speed*c.speed/11.6)
      c.crossing={x:scout.position.x,z:scout.position.z,a:scout.fx,b:scout.fz,room,hold:.17}
      return room
    }
    return Infinity
  }
  function safeSpeed(c,player,driving,scheduled,onFoot,dt) {
    if(!onFoot)c.crossing=null
    let room=onFoot?min(c.room,yielding(c,player,dt)):c.room
    c.queue=!onFoot?0:c.crossing?.65:max(0,(c.queue||0)-dt)
    if(c.service)for(const x of crossings.keys()){
      const dx=x-c.position.x
      if(dx> -3.235)room=min(room,max(0,dx))
    }
    const p=c.position
    // A turning car's straight-ahead clearance misses a driver approaching
    // the same junction from its blind side. Give that driver the crossing
    // while we can still wait behind the curb. Never brake for a follower.
    if(driving && scheduled===null && c.key!==null && abs(driving.speed)>.38) {
      const x=streetAxis(p.x),z=streetAxis(p.z)
      const ahead=(x-p.x)*c.fx+(z-p.z)*c.fz
      const dx=x-player.x,dz=z-player.z
      const sign=driving.speed<0?-1:1
      const vx=sin(driving.yaw)*sign,vz=cos(driving.yaw)*sign
      const along=dx*vx+dz*vz,across=abs(dx*vz-dz*vx)
      if(ahead>10.68 && vx*c.fx+vz*c.fz<.72 && across<7.65 &&
        along> -6.03 && along<11.32+abs(driving.speed)*2.89)
        room=min(room,max(0,ahead-11.48))
    }
    if(scheduled>=39 && scheduled<51.4 && abs(p.x+24)<7.55 && abs(c.fz)>.93 && (24-p.z)*c.fz>10.3) {
      room=min(room,max(0,(24-p.z)*c.fz-11.65))
    }
    const obstacle=(a,w,r,leader)=>{
      const dx=a.x-p.x,dz=a.z-p.z
      const along=dx*c.fx+dz*c.fz
      if(along<=0 || along>26 || abs(dx*c.fz-dz*c.fx)>(c.bus?1.225:1.062)+w)return
      let remaining=along-(c.bus?4.08:2.874)-r
      // Give the stopped queue a wider bumper gap. Let each leader
      // move off a little before the next driver releases the brake.
      if(onFoot&&leader?.queue&&leader.fx*c.fx+leader.fz*c.fz>.95) {
        c.queue=.65
        remaining-=.65
        if(c.speed<.02&&leader.speed<.71&&remaining<.23)remaining=0
      }
      room=min(room,max(0,remaining))
    }
    if (!c.bus&&player.y<2) obstacle(player,driving?1.329:.446,driving?2.667:.427)
    if (abs(p.z-24)<28 && abs(c.fz)>.79 && (24-p.z)*c.fz>8.54) {
      for(const t of trams.cars) {
        const delay=(t.position.z-p.z)/c.fz
        const ahead=(p.x-t.position.x)*t.dir
        const enter=max(0,(delay-3.69)/c.cruise),exit=(delay+3.69)/max(3.1,c.speed)
        if (ahead+7.28>enter*t.speed && ahead-7.28<exit*max(3.31,t.speed))
          room=min(room,max(0,(24-p.z)*c.fz-9.34))
      }
    }
    for(const a of fleet.cars) {
      const q=a.position
      if (a===driving || abs(q.x-p.x)>21 || abs(q.z-p.z)>21)continue
      if(c.bus)room=min(room,c.bus.carRoom(q,a.yaw))
      else {
        // A car left broadside after a spin can project a whole bonnet
        // into the next lane. Project the parked hull onto the route.
        const along=cos(a.yaw-c.yaw),across=sin(a.yaw-c.yaw)
        obstacle(q,.107+coachReach(along,across),.031+coachReach(across,along))
      }
    }
    for(const a of cars) {
      if(c.service && a.service && p.x-a.position.x>360)room=min(room,max(0,a.position.x+384-p.x-5.591))
      if(a===c || abs(a.position.x-p.x)>24 || abs(a.position.z-p.z)>24)continue
      const forward=a.fx*c.fx+a.fz*c.fz
      if(forward<.47 && c.key!==null)continue
      if(a.bus)obstacle(a.position,1.225,3.925,a)
      else obstacle(a.position,1.047,2.717,a)
    }
    // Account for the distance covered within the final braking step.
    if(c.queue>0&&room<25) {
      const tick=1.635*dt
      return min(c.cruise,sqrt(max(0,room)*6.54+tick*tick)-tick)
    }
    return min(c.cruise,sqrt(max(0,room*6.54)))
  }
  let courtesy=0,clock=0
  function update(dt,eye,player,car,state,scheduled=null) {
    clock=scheduled??clock+dt
    courtesy=max(0,courtesy-dt)
    for(const [x,seconds] of crossings){
      if(seconds<=dt)crossings.delete(x)
      else crossings.set(x,seconds-dt)
    }
    const onFoot=!car&&scheduled===null&&player.y<2&&!state.tramRide&&!state.boating&&!state.elevated
    track(dt,player,onFoot)
    water?.advance(dt,car)
    direct(dt)
    // Preserve the start of this route interval for the common car
    // sweep. Portals wrap out of sight and are not a cross-city move.
    for(const t of trams.cars)t.origin=t.position.x
    trams.update(dt,eye,player,car,state,cars,scheduled)
    for(const t of trams.cars){
      const d=t.position.x-t.origin
      const path=t.travel??={z:0,turn:0}
      path.x=abs(d)<2?d:0
    }
    let passing=null,nearest=48*48
    for(const c of cars) {
      if(c.bus)c.bus.advance(dt,player,car)
      const target=safeSpeed(c,player,car,scheduled,onFoot,dt),prev=c.speed,yaw=c.yaw
      const x=c.position.x,z=c.position.z
      if(c.cabin?.disabled||c.cabin?.bail){
        c.speed=target<.02?0:max(0,prev-(c.bus?5.03:6.41)*dt)
      }else if(c.fright>0){
        c.fright=max(0,c.fright-dt)
        c.speed=target<.02?0:max(0,prev-9.1*dt)
      }else c.speed=target<.02?0:clamp(target,c.speed-5.8*dt,c.speed+1.9*dt)
      c.distance=(c.distance+c.speed*dt)%c.route.length
      c.route.sample(c)
      const path=c.travel??={}
      path.x=abs(c.position.x-x)<2?c.position.x-x:0
      path.z=c.position.z-z
      path.turn=Math.asin(sin(c.yaw-yaw))
      c.spin=dt>0?path.turn/dt:0
      c.vx=c.fx*c.speed;c.vz=c.fz*c.speed
      c.nearHero=scheduled===null&&player.y<2&&c.position.distanceToSquared(player)<42*42
      if(c.nearHero&&!c.bus&&target<.45&&c.speed<.58){
        const a=player.x-x,b=player.z-z,lead=a*c.fx+b*c.fz
        const blocked=lead>1.4&&lead<10&&abs(a*c.fz-b*c.fx)<(car?2.3:1.26)
        c.waitForPlayer=blocked?(c.waitForPlayer||0)+dt:0
        if(!courtesy&&c.waitForPlayer>1.5&&!c.sounded){
          context.sound?.play?.('horn',x,.86,z,.42)
          c.sounded=true
          courtesy=6
        }
      }else{c.waitForPlayer=0;c.sounded=false}
      const distance=c.speed*dt
      if(c.crossing)c.crossing.room=max(0,c.crossing.room-distance)
      c.roll=((c.roll||0)+distance/(c.bus?.radius??wheelRadius))%(PI*2)
      c.turn=mix(c.turn||0,distance>.0001?Math.atan((c.bus?.wheelbase??3.063)*sin(c.yaw-yaw)/distance):0,damp(17,dt))
      c.stop=prev-c.speed>.005||c.speed<.12?.29:max(0,(c.stop||0)-dt)
      if(c.speed>.25) {
        const d=c.position.distanceToSquared(eye)
        if(d<nearest) {nearest=d;passing=c}
      }
    }
    cabin.update(dt,eye,player)
    if(passing) {
      const v=state.passing??=[]
      v[0]=passing.position.x
      v[1]=.684
      v[2]=passing.position.z
      v[3]=passing.speed
      v[4]=passing.id
    } else state.passing=null
  }
  function render(eye) {
    visuals.draw(cars,eye,fleet.cars,clock)
    water?.draw(eye,cars)
  }
  // The camera boom can clear a coupé and still pass through the saloon.
  const highCoach=cars.find(c=>c.bus)
  const offDuty=[]
  function take(c) {
    const pos=cars.indexOf(c)
    if(pos<0||c.bus)return false
    cars.splice(pos,1)
    c.key=null
    c.crossing=null
    c.queue=c.wait=0
    c.speed=0
    c.lit=false
    for(const h of c.head)h.opacity=0
    c.tail.opacity=c.second.opacity=c.throw.strength=c.ruby.strength=0
    if(c.taximeter)c.taximeter.opacity=0
    offDuty.push(c)
    return true
  }
  function restore() {
    cabin.reset()
    if(!offDuty.length)return
    for(const c of offDuty){
      // Returning to the roof resets the garage. Find an unoccupied part
      // of the original circuit before returning the borrowed coach.
      let best=0,room=-1
      for(let i=0;i<65;i++) {
        c.distance=(c.distance+7.225)%c.route.length
        c.route.sample(c)
        let d=1e7
        for(const other of cars)d=min(d,c.position.distanceToSquared(other.position))
        for(const other of fleet.cars)d=min(d,c.position.distanceToSquared(other.position))
        for(const tram of trams.cars)d=min(d,.4*c.position.distanceToSquared(tram.position))
        if(d>room){room=d;best=c.distance}
        if(room>144&&abs(c.position.x)>58)break
      }
      c.distance=best
      c.route.sample(c)
      c.speed=min(3.81,c.cruise)
      c.brake=c.stop=c.turn=c.spin=c.fright=0
      c.travel=null
      cars.push(c)
    }
    cars.sort((a,b)=>a.id-b.id)
    offDuty.length=0
  }
  function nearby(p,limit=1.74) {
    if(p.y>.49)return null
    let target=null
    for(const c of cars){
      if(c.bus||c.cabin?.disabled||c.cabin?.bail||abs(p.x-c.position.x)>5||abs(p.z-c.position.z)>5)continue
      const dx=p.x-c.position.x,dz=p.z-c.position.z
      const along=dx*c.fx+dz*c.fz
      // Running up beside a moving car works. A receding boot does not.
      if(along< -1.5&&c.speed>1.2)continue
      const d=gap(p.x,p.z,c)
      if(d<limit){target=c;limit=d}
    }
    return target
  }
  function busClear(x,z,r) {
    return !highCoach || busGap(x,z,highCoach)>=r
  }
  function clear(x,z,r,trackRadius=r,except=null) {
    if(!trams.clear(x,z,trackRadius))return false
    for(const a of cars) {
      if(a===except || abs(x-a.position.x)>5 || abs(z-a.position.z)>5)continue
      if((a.bus?busGap(x,z,a):gap(x,z,a))<r)return false
    }
    return true
  }
  function dispose() {
    for(const c of cars) {
      for(const h of c.head)h.opacity=0
      c.tail.opacity=c.second.opacity=c.throw.strength=c.ruby.strength=0
      if(c.taximeter)c.taximeter.opacity=0
    }
    trams.dispose()
    cabin.dispose()
    visuals.dispose()
    water?.dispose()
  }
  return traffic
}
