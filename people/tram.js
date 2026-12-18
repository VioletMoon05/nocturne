import * as THREE from 'three'
import { bumperOffset, driveRadius } from './fleet.js'
import { abs, cos, max, min, sin, smooth } from './form.js'
import { streetcar } from './tramCoach.js'
import { glazing } from './tramGlass.js'

const sides=[-1,1]
const coachSide=1.132
const carMargin=coachSide+driveRadius

export function createTrams({scene,ink,glow,sound,beam,steam},parked=[]) {
  const glass=glazing(),stock=[glass]
  const cars=[]
  for(const dir of sides) {
    const geo=streetcar(dir,false),close=streetcar(dir,true)
    stock.push(geo,close)
    for(let j=0;j<2;j++) {
      const paint=ink(0xffffff,{name:'Line 24 · '+cars.length,vertexColors:true,
        lit:.6,rim:.33,metal:.14,side:THREE.DoubleSide})
      const mesh=new THREE.Mesh(geo,paint)
      const windows=new THREE.Mesh(glass,ink(0xffffff,{name:'Line 24 glass · '+cars.length,
        vertexColors:true,lit:.41,rim:.23,metal:.37,lacquer:'window',transparent:true,depthWrite:false}))
      windows.visible=false
      mesh.add(windows)
      mesh.name='24 • Star Avenue streetcar'
      mesh.position.set(dir<0?34-177*j:43-193*j,.013,24+3.3*dir)
      mesh.rotation.y=dir*Math.PI*.5
      scene.add(mesh)
      const nose=glow(0,1.133,0,0xffd598,2.48,0)
      const tail=glow(0,1.133,0,0xf95838,1.65,0)
      const shaft=beam?.(0,1.133,0,12,.07,0,0xffdaa1,.166,1.74,0)
      cars.push({mesh,geo,close,windows,position:mesh.position,dir,speed:6.46,stop:0,wait:0,nose,tail,last:280,bell:0,shaft,held:0})
    }
  }
  const audible=[0,0,0,0]
  const service={cars,update,dispose,clear,call,street:null}
  let clock=0
  // During the guided shot the four cars run to a clock. Set exactly the
  // same position, speed and dwell fields used by free play so a handoff
  // at any point, including during a station stop, is continuous.
  function timetable(t,index,time) {
    const phase=t.dir>0?4:10.73
    const q=time+phase+(index%2)*48
    const section=Math.floor(q/12), k=q-section*12
    const edge=.273,u=max(0,(k-2.4)/9.6)
    const d=u<edge?u*u/(2*edge):u>1-edge?1-edge-(1-u)**2/(2*edge):u-edge*.5
    const wrap=v=>((v+192)%384+384)%384-192
    t.last=t.stop=wrap(48+t.dir*48*section)
    t.position.x=wrap(t.stop+t.dir*48*d/(1-edge))
    t.wait=max(0,2.4-k)
    t.speed=min(1,u/edge,(1-u)/edge)*5/(1-edge)
  }
  function call() {
    const onLine=cars.filter(c=>c.dir<0)
    const t=Math.abs(onLine[0].position.x)<Math.abs(onLine[1].position.x)?onLine[0]:onLine[1]
    const other=t===onLine[0]?onLine[1]:onLine[0]
    // This shortcut restages the platform. If a blocked line has already
    // queued both cars here, release the second from the portal instead.
    if(abs(other.position.x)<19) {
      other.position.x=192
      other.last=280
      other.stop=192
      other.speed=6.46
      other.wait=0
    }
    t.position.x=t.last=t.stop=0
    t.speed=0
    t.wait=1.59
    return t
  }
  function update(dt,eye,player,car,state,crossing,scheduled) {
    clock=scheduled??clock+dt
    let closest=Infinity
    for(const t of cars) {
      const p=t.position,dir=t.dir
      const previous=p.x*dir
      const dx=(player.x-p.x)*dir
      // The same support line must govern both yielding and entering the
      // track. Otherwise a car stopped alongside the tram can halt both.
      const r=car?abs(sin(car.yaw))*bumperOffset+driveRadius:.37
      const side=car?abs(cos(car.yaw))*bumperOffset+carMargin:coachSide+r
      let blocked=!t.boarded && player.y<2 && abs(player.z-p.z)<side && dx>=0 && dx<18+r
      const noseDistance=dx-5.63-r
      const station=Math.round(p.x/48)*48
      const approach=(station-p.x)*dir
      const braking=abs(station)<168 && approach>=0 && approach<12 && t.last!==station
      t.wait=max(0,t.wait-dt)
      t.bell=max(0,t.bell-dt)
      if(braking && approach<.124) {
        t.last=station
        t.wait=2.66
        t.stop=station
      }
      let room=blocked?max(0,noseDistance):99
      // A parked car keeps its footprint after the driver steps away.
      for(const c of parked) {
        if(c===car)continue
        const ahead=(c.position.x-p.x)*dir,across=abs(c.position.z-p.z)
        if(ahead<0 || ahead>21 || across>3.93)continue
        const a=abs(sin(c.yaw)),b=abs(cos(c.yaw))
        if(across>=carMargin+bumperOffset*b)continue
        room=min(room,max(0,ahead-5.63-bumperOffset*a-driveRadius))
        blocked=true
      }
      // A player can stay on the line for longer than the usual headway.
      // Keep the following car back, including across the hidden return
      // through the portals. Rebuild the interval gradually after clearing.
      let cruise=7.57
      for(const other of cars) {
        if(other===t || other.dir!==dir)continue
        const ahead=((other.position.x-p.x)*dir+384)%384
        room=min(room,max(0,ahead-14.76))
        cruise=min(cruise,3.2+.0438*ahead)
      }
      for(const a of crossing) {
        if(a.service)continue
        const ahead=(a.position.x-p.x)*dir
        if(ahead>=0 && ahead<23 && abs(a.position.z-p.z)<4.34) room=min(room,max(0,ahead-6.995))
      }
      const target=t.wait||t.cabin?.disabled?0:min(cruise,Math.sqrt(5.7*room),braking?Math.sqrt(5.3*max(0,approach)):12)
      t.speed=min(t.speed+dt*1.76,max(t.speed-dt*5.7,target))
      if(t.wait || room<.015) t.speed=0
      p.x+=dir*min(room,t.speed*dt)
      if(p.x*dir>192) {
        p.x=-192*dir
        t.last=280
      }
      if(scheduled!==null)timetable(t,cars.indexOf(t),scheduled)
      t.held=t.boarded && !t.wait && t.speed<.05?t.held+dt:0
      if(previous<173 && previous>171 && p.x*dir>=173) {
        sound?.play?.('station',182*dir,1.6,24)
        steam?.(p.x)
      }
      const d=p.distanceToSquared(eye)
      // A short overlap keeps the same level of detail when pacing a car.
      const reach=t.cabin?.seats.some(q=>q.down)?57:t.mesh.geometry===t.close?38:34
      const live=!!service.street&&d<reach*reach
      t.mesh.geometry=live?t.close:t.geo
      service.street?.(t,clock,live)
      if (d<closest) {
        audible[0]=p.x
        audible[1]=1.21
        audible[2]=p.z
        audible[3]=t.speed
        closest=d
      }
      if(d<43*43 && !t.bell && (blocked || (t.wait && t.wait<.6))) {
        sound?.play?.('tram',p.x+5*dir,1.38,p.z)
        t.bell=5.8
      }
      // The headlamp, windows and body pass into the deeper shadow of
      // the terminal arch before the return through the hidden siding.
      const light=smooth((189-abs(p.x))/7)
      t.mesh.visible=d<168*168 && light>0
      t.mesh.material.color.setScalar(.011+.989*light)
      t.windows.visible=d<26*26
      if(t.windows.visible)t.windows.material.opacity=light*smooth((26-Math.sqrt(d))/9)
      t.nose.x=p.x+dir*5.281
      t.tail.x=p.x-dir*5.281
      t.nose.z=t.tail.z=p.z
      t.nose.opacity=t.mesh.visible?.686*light:0
      t.tail.opacity=t.mesh.visible?.56*light:0
      if(t.shaft) {
        t.shaft.strength=d<90*90?.16*light:0
        t.shaft.x=t.nose.x
        t.shaft.z=t.shaft.tz=p.z
        t.shaft.tx=t.nose.x+dir*12
      }
    }
    state.tram=audible
  }
  function clear(x,z,r) {
    for(const t of cars) {
      if(abs(z-t.position.z)<coachSide+r && abs(x-t.position.x)<5.362+r)return false
    }
    return true
  }
  function dispose() {
    for(const geo of stock)geo.dispose()
    for(const t of cars) {
      scene.remove(t.mesh)
      t.nose.opacity=t.tail.opacity=0
      if(t.shaft)t.shaft.strength=0
    }
  }
  return service
}
