import * as THREE from 'three'
import { clamp, TAU, abs, sin, cos, mix, max, min, damp, detailRange, smooth } from './form.js'
import { coachwork } from './motor.js'
import { carryFare } from './coachFare.js'
import { wheelRadius } from './coach.js'
import { createCockpit } from './cockpit.js'
import { makeChassis } from './chassis.js'
import { createDynamics, park } from './dynamics.js'
import { dent, impactGlints, restoreMetal } from './coachDamage.js'
import { radiator } from './radiator.js'

const HALF=Math.PI*.5
const lots=[
  [0,-5.83,18.248,-HALF],[1,-4.61,29.752,HALF],[2,7.96,18.248,-HALF],
  [1,-29.75,-2.6,Math.PI],[2,29.75,6.48,0],[0,5.64,-18.25,HALF],
  [2,53.4,29.75,HALF],[0,-57.1,18.25,-HALF],[1,18.25,-47.24,Math.PI],
  [1,7.2,66.25,-HALF],[0,-18.25,96.55,0],[2,107.2,-29.75,-HALF],
  [0,-103.15,-66.25,HALF],[1,77.75,92.47,0],[2,-8.43,-125.75,-HALF]
]
const sides=[-1,1]
// The three circles also define the footprint used by the streetcars.
export const bumperOffset=1.49,driveRadius=.99


const halfWidth=1.022,halfLength=2.45
export function gap(x,z,obj) {
  const dx=x-obj.position.x,dz=z-obj.position.z
  const a=sin(obj.yaw),b=cos(obj.yaw)
  return Math.hypot(max(0,abs(dx*b-dz*a)-halfWidth),max(0,abs(dx*a+dz*b)-halfLength))
}
// At a diagonal door both grid axes can point into the same panel. Slide
// the attempted step down the actual body line, including its rounded end.
// Keep the player on their side of the car even if the other side is clear.
export function alongBody(p,dx,dz,cars,r,walkable) {
  for(const c of cars) {
    const x=p.x+dx-c.position.x,z=p.z+dz-c.position.z
    if(c.bus || abs(x)>3.3 || abs(z)>3.3)continue
    const a=sin(c.yaw),b=cos(c.yaw)
    const u=x*b-z*a,v=x*a+z*b
    const h=u-clamp(u,-halfWidth,halfWidth),l=v-clamp(v,-halfLength,halfLength)
    const d=Math.hypot(h,l)
    if(d>=r || d<.001)continue
    const extra=(r+.0002-d)/d
    const sx=dx+extra*(b*h+a*l),sz=dz+extra*(b*l-a*h)
    if(sx*dx+sz*dz<=0 || sx*sx+sz*sz>dx*dx+dz*dz+.000001)continue
    if(!walkable(p.x+sx,p.z+sz))continue
    p.x+=sx
    p.z+=sz
    return true
  }
  return false
}

export function localPoint(position,yaw,x,z,target) {
  const a=sin(yaw),b=cos(yaw)
  target.x=position.x+b*x+a*z
  target.z=position.z-a*x+b*z
  return target
}

// A low translucent pool holds the chassis to the asphalt. Twin lamps cast
// elongated bands on the wet road, switched on by the ignition.
export function roadPool(lamps=false) {
  const points=[],colors=[],index=[]
  const bands=lamps?2:1, n=24
  for(let band=0;band<bands;band++) {
    const x=lamps?(band-.5)*1.13:0
    for(let j=0;j<4;j++) {
      const r=[0,.53,.811,1][j],k=[.77,.64,.33,0][j]
      for(let i=0;i<n;i++) {
        const a=TAU*i/n
        const dx=sin(a),dz=cos(a)
        if(lamps) {
          points.push(x+dx*r*(.97+.32*dz),.027,5.187+dz*r*3.827)
          colors.push(.91,.437,.12,.168*k*(1-.71*dz))
        } else {
          points.push(dx*r*1.685,.024,dz*r*3.232)
          colors.push(.001,.001,.004,min(.98,k*1.26))
        }
        if (!j) continue
        const p=(band*4+j-1)*n, q=p+i,u=p+(i+1)%n
        index.push(q,u,q+n,u,u+n,q+n)
      }
    }
  }
  const geo=new THREE.BufferGeometry()
  if(!lamps)for(const axle of [-1.532,1.531])for(const s of sides) {
    const base=points.length/3
    for(let j=0;j<3;j++)for(let i=0;i<n;i++) {
      const a=TAU*i/n,r=[0,.44,1][j]
      points.push(.818*s+.384*r*sin(a),.036,axle+.503*r*cos(a))
      colors.push(.001,.001,.004,[.99,.93,0][j])
      if(j) {
        const p=base+(j-1)*n,q=p+i,u=p+(i+1)%n
        index.push(q,u,q+n,u,u+n,q+n)
      }
    }
  }
  geo.setAttribute('position',new THREE.Float32BufferAttribute(points,3))
  geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,4))
  geo.setIndex(index)
  return geo
}

function lightRig({lights,glow,ink,scene,beam:shaft}) {
  const front=[],back=[]
  const pools=[], shafts=[]
  const beam=new THREE.Mesh(roadPool(true),ink(0xffffff,{
    vertexColors:true,transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending
  }))
  beam.name='Headlamps on wet asphalt'
  beam.visible=false
  scene.add(beam)
  for(const s of sides) {
    front.push(glow(0,.848,0,0xffc16e,1.81,0))
    back.push(glow(0,.639,0,0xff2c23,1.04,0))
    const lamp={x:0,y:.94,z:0,radius:5.8,color:0xffbd77,strength:0}
    lights.push(lamp)
    pools.push(lamp)
    if (shaft) shafts.push(shaft(0,.848,0,0,.07,7,0xffda99,.116,1.32,0))
  }
  const shade=beam.geometry.attributes.color
  const intact=shade.array.slice(),power=[1,1]
  const origin=new THREE.Vector3(),lens=new THREE.Vector3()
  function bulb(car,i,world) {
    const {attributes,userData}=car.bezels.geometry
    const k=userData.lenses[i]
    origin.fromBufferAttribute(attributes.nOriginal,k)
    lens.fromBufferAttribute(attributes.position,k)
    const watts=1-smooth((lens.distanceTo(origin)-.117)/.047)
    lens.z+=i<2?.014:-.045
    lens.applyQuaternion(car.body.quaternion).add(car.body.position)
    localPoint(car.position,car.yaw,lens.x,lens.z,world)
    world.y=car.position.y+lens.y
    return car.brokenLights&(1<<i)?0:watts
  }
  function illuminate(car) {
    beam.visible=!!car
    if(car) {
      beam.position.copy(car.position)
      beam.rotation.set(car.contact.rotation.x,car.yaw,car.contact.rotation.z,'YXZ')
    }
    for(let i=0;i<2;i++) {
      const stop=car?.braking
      const head=car?bulb(car,i,front[i]):0
      front[i].opacity=.71*head
      back[i].opacity=car?(stop?.92:.43)*bulb(car,i+2,back[i]):0
      pools[i].strength=.69*head
      if(shafts[i])shafts[i].strength=.11*head
      if(!car)continue
      if(head!==power[i]) {
        // Each beam occupies half of the existing two-lamp road mesh.
        const n=shade.count/2
        for(let j=n*i;j<n*(i+1);j++)shade.setW(j,head*intact[j*4+3])
        shade.needsUpdate=true
        power[i]=head
      }
      pools[i].y=.94+car.position.y
      localPoint(car.position,car.yaw,.829*sides[i],5.9,pools[i])
      if(shafts[i]) {
        const s=shafts[i]
        s.x=front[i].x
        s.y=front[i].y
        s.z=front[i].z
        s.tx=s.x+7*sin(car.yaw)
        s.tz=s.z+7*cos(car.yaw)
      }
    }
  }
  function dispose() {
    illuminate(null)
    for(const p of pools) {
      const i=lights.indexOf(p)
      if(i>=0)lights.splice(i,1)
    }
    scene.remove(beam)
    beam.geometry.dispose()
  }
  return {illuminate,dispose}
}

export function createFleet(context) {
  const {scene,city,ink,camera}=context
  const cache=new Map()
  const lamp=lightRig(context)
  const cockpit=createCockpit(context)
  const shadow=roadPool()
  const shade=ink(0xffffff,{vertexColors:true,transparent:true,depthWrite:false,side:THREE.DoubleSide})
  const cars=[]
  const sparks=impactGlints(context),vapour=radiator(context)
  const chassis=makeChassis(city,cars)
  const dynamics=createDynamics(cars,chassis,adopt,crash,stop)
  const reserve=[[],[],[],[]]
  let clock=0
  function build(variant) {
    const model=coachwork(ink,variant,cache)
    const contact=new THREE.Mesh(shadow,shade)
    model.root.add(contact)
    return {...model,contact,position:model.root.position,yaw:0,speed:0,rack:0,steer:0,braking:false,bump:0,
      lift:0,compression:0,ride:0,sway:0,recoil:0,spin:0,rumble:0,shock:0,dents:0,damage:0,impact:null}
  }
  for(const [v] of lots){
    const c=build(v)
    scene.add(c.root)
    cars.push(c)
  }
  // The Royal Post has no parking bay. Build any traffic-only shape
  // once with the other coaches, before a collision needs it in-frame.
  for(let v=0;v<reserve.length;v++)if(!cache.has(v)) {
    const spare=build(v)
    // Prepare the damage code on an unmounted shell while shaders link.
    // The spare keeps its pristine geometry for the first handoff.
    dent(spare,{x:.61,z:2.34,nx:0,nz:-1,tangent:3},14)
    restoreMetal(spare)
    reserve[v].push(spare)
  }
  function stop(car) {
    car.speed=car.rack=car.steer=car.bump=car.spin=0
    car.shock=car.recoil=car.sway=car.rumble=car.horn=0
    car.braking=false
    car.impact=null
    park(car)
    car.body.rotation.set(0,0,0)
    car.steering.rotation.z=0
    car.pilot.visible=!!car.occupied
    for(const w of car.wheels)w.axle.rotation.y=0
    chassis.settle(car,0,0,true)
  }
  function reset() {
    dynamics.reset()
    sparks.reset()
    vapour?.reset()
    cockpit.resetRoof()
    cockpit.update(null,false,null,clock)
    for(const c of cars) {
      c.fare?.dispose()
      c.fare=null
      c.cabin=null
      restoreMetal(c)
      c.brokenLights=0
      c.occupied=false
      c.handoff=false
      c.setDoor?.(1,0);c.setDoor?.(-1,0)
      c.source=null
    }
    while(cars.length>lots.length){
      const c=cars.pop()
      c.root.removeFromParent()
      reserve[c.variant].push(c)
    }
    for(let i=0;i<cars.length;i++) {
      const [,x,z,yaw]=lots[i],car=cars[i]
      car.position.set(x,0,z)
      car.yaw=car.root.rotation.y=yaw
      stop(car)
    }
    lamp.illuminate(null)
  }
  reset()
  function adopt(other,traffic) {
    if(!traffic.take(other))return null
    const v=traffic.livery(other)
    const c=reserve[v].pop()||build(v)
    c.position.copy(other.position)
    c.yaw=c.root.rotation.y=other.yaw
    c.register(other.registration)
    c.source=other.id
    c.fare=carryFare(c,ink,clock,scene)
    c.occupied=true
    context.cabin?.transfer(other,c)
    c.root.visible=true
    for(const wheel of c.wheels){
      wheel.tire.rotation.set(0,wheel.s<0?Math.PI:0,0)
      wheel.tire.rotateX((other.roll||0)*wheel.s)
    }
    stop(c)
    scene.add(c.root)
    cars.push(c)
    return c
  }
  function crash(car,hit,power,speed,cue,other) {
    const {x,z,kind}=hit
    cue(power>5.1?'crash':'scrape',x,.73,z)
    dent(car,hit,power)
    if(other) {
      if(kind==='traffic')cue('horn',other.position.x,.84,other.position.z)
      dent(other,hit,power,-1)
      vapour?.burst(other,hit,power,-1)
    }
    sparks.burst(hit,power,speed,car)
    vapour?.burst(car,hit,power)
  }
  function tick(dt,active,traffic,cue,crowd,live=true) {
    clock+=dt
    sparks.tick(dt)
    vapour?.tick(dt)
    dynamics.tick(dt,active,traffic,cue,crowd,live)
  }
  function nearest(p,limit=1.866) {
    if(p.y>1.2)return null
    let result=null
    for(const c of cars) {
      if(c.coast||abs(p.y-c.position.y)>.51)continue
      const d=gap(p.x,p.z,c)
      if(d<limit){result=c;limit=d}
    }
    return result
  }
  function clear(x,z,r,except=null) {
    for(const c of cars) {
      if(c===except || abs(x-c.position.x)>5 || abs(z-c.position.z)>5)continue
      if(gap(x,z,c)<r)return false
    }
    return true
  }
  function dismount(car,traffic,crowd,side=car.entry??1) {
    if(Math.hypot(car.vx,car.vz)>1.2||abs(car.spin)>.47)return null
    const pt=new THREE.Vector3()
    for (const offset of [car.variant%2?-.634:-1.08,-.481,-1.342,.174,-1.692,.846,1.783,-2.31,2.428]) {
      for(const s of [side,-side]) {
        localPoint(car.position,car.yaw,s*1.567,offset,pt)
        if(!city.canWalk(pt.x,0,pt.z,.319) || !clear(pt.x,pt.z,.319,car))continue
        if(traffic && !traffic.clear(pt.x,pt.z,.365))continue
        if(crowd?.byFoot?.(pt.x,pt.z,.304))continue
        pt.y=city.floor(pt.x,0,pt.z)
        return pt
      }
    }
    return null
  }
  // A driver pulled up from traffic brakes over the last part of the
  // approach. Reserve only as much travel as is free ahead, including the
  // caller's feet and the noses of cars queued at the next junction.
  function brakeIn(c,v,person,traffic,crowd) {
    const a=sin(c.yaw),b=cos(c.yaw),p=c.position
    const duration=clamp(.091+.022*v,.133,.27)
    let total=0
    const desired=.5*v*duration
    for(let l=1;l<=10;l++) {
      const d=desired*l/10,x=p.x+a*d,z=p.z+b*d
      if(chassis.contact(c,x,z,c.yaw,traffic)<.027||closeCall(x,z,c.yaw,v,crowd))break
      if(abs((person.x-x)*b-(person.z-z)*a)<1.274&&
         abs((person.x-x)*a+(person.z-z)*b)<2.916)break
      total=d
    }
    if(total<.016)return null
    let pos=0
    function pull(t,dt) {
      const phase=clamp(t/duration)
      const d=total*phase*(2-phase)-pos
      if(d>0){
        const x=p.x+a*d,z=p.z+b*d
        if(chassis.contact(c,x,z,c.yaw,traffic)>=0&&!closeCall(x,z,c.yaw,v,crowd)){
          pos+=d
          p.x=x;p.z=z
          for(const w of c.wheels)w.tire.rotateX(w.s*d/wheelRadius)
        }else total=pos
      }
      c.braking=t<.48
      c.speed=(1-phase)*2*total/duration
      c.vx=a*c.speed;c.vz=b*c.speed
      if(t<.776)chassis.settle(c,dt,phase<1?min(.621,v*dt*2.9):0)
      return total-pos
    }
    pull.total=total
    return pull
  }
  // Reserve room for scripted door choreography only. Free driving
  // uses actual contacts with the walking cast.
  function closeCall(x,z,yaw,speed,crowd) {
    if(!crowd?.byFoot||!speed)return false
    const a=sin(yaw),b=cos(yaw),side=Math.sign(speed)
    const fx=x+a*side*2.233,fz=z+b*side*2.233
    return crowd.byFoot(x+a*side*1.522,z+b*side*1.522,.974)||
      crowd.byFoot(fx+.659*b,fz-.659*a,.236)||
      crowd.byFoot(fx-.659*b,fz+.659*a,.236)
  }
  function drive(car,dt,input,traffic,cue,crowd) {
    dynamics.drive(dt,car,input,traffic,cue,crowd)
  }
  function update(car,first,eye,boarding) {
    lamp.illuminate(car)
    cockpit.update(car,first,boarding,clock)
    const far=detailRange(camera)+1.65
    for(const c of cars) {
      const distance=c.police?max(66.8,far):far
      const range=c.root.visible?distance:distance-1.8
      c.root.visible=c===car || c.position.distanceToSquared(eye)<range*range
      c.pilot.visible=!c.handoff&&(c===car?!first:!c.police&&!!c.occupied)
      if(c.cabin?.disabled&&(c===car||c.handoff&&!c.bailing))c.cabin.seats[0].removed=true
      if(c.root.visible){
        c.dress(eye,c===car,c.braking,c===car&&first)
        c.fare?.update(clock)
      }
    }
  }
  function guided(car,x,dt) {
    const distance=car.position.x-x
    const prev=car.speed
    car.speed=dt>0?distance/dt:0
    car.vx=-car.speed;car.vz=0
    car.position.x=x
    car.braking=car.speed<prev-.039
    car.body.rotation.x=mix(car.body.rotation.x,clamp((prev-car.speed)*.087,-.024,.039),damp(7,dt))
    for(const w of car.wheels)w.tire.rotateX(w.s*distance/wheelRadius)
  }
  function dispose() {
    for(const c of cars){c.fare?.dispose();restoreMetal(c);scene.remove(c.root)}
    sparks.dispose()
    vapour?.dispose()
    for(const geometry of cache.values()) {
      for(const part of Object.values(geometry))part.dispose()
    }
    shadow.dispose()
    lamp.dispose()
    cockpit.dispose()
  }
  return {cars,reset,stop,nearest,clear,dismount,brakeIn,drive,guided,update,adopt,tick,contact:chassis.contact,dispose,roof:cockpit.roof,reflectTraffic:cockpit.reflectTraffic}
}
