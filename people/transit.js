import * as THREE from 'three'
import { abs, clamp, cos, damp, max, min, sin, smooth } from './form.js'
import { createSaloon } from './tramInterior.js'

const HALF=Math.PI*.5

export function stopName(x) {
  if(!x)return 'Opal Room'
  if(x===-48)return 'Monarch'
  if(x===48)return 'The Royale'
  return (x<0?'West':'East')+' '+abs(x)
}

// The two outer platforms each serve one terminating car and one that
// starts back down the avenue. Only the former goes out of service.
const terminus=t=>t.dir*t.stop>=144

export function createTransit(context,trams,fleet) {
  const {scene,city,ink,sound}=context
  const {carriage,show,release,street}=createSaloon(ink,stopName,scene)
  trams.street=street
  carriage.visible=false
  carriage.name='No. 24 • observation saloon'
  scene.add(carriage)
  const frame={eye:new THREE.Vector3(),aim:new THREE.Vector3(),fov:59}
  let tram=null,inside=true,request=false,horizon=0,pitch=0
  let passed=false,joinTime=null,joinRange=11.69,joinFov=50
  let lastView=null,reach=0
  const joinAim=new THREE.Vector3(),joinRay=new THREE.Vector3()
  function near(p) {
    if (p.y>.4 || p.z<16.5 || p.z>32.067)return null
    for(const t of trams.cars) {
      if(t.cabin?.disabled || terminus(t) || t.wait<=.12 || abs(t.position.x-p.x)>4.816)continue
      const platform=(p.z-t.position.z)*t.dir
      if(platform>1.417 && platform<4.82)return t
    }
    return null
  }
  function hide() {
    if (tram) {
      tram.boarded=false
      tram.mesh.visible=true
    }
    tram=null
    lastView=joinTime=null
    carriage.visible=false
    request=false
    passed=false
  }
  function board(t,interiorView=true) {
    tram=t
    tram.boarded=true
    inside=interiorView
    request=passed=false
    horizon=pitch=0
    sound?.play?.('embark',t.position.x,1.25,t.position.z)
  }
  // Leaving the camera tour while aboard should keep the same side of the car.
  // Match the bearing at the cut, then drift into the regular chase distance.
  function takeover(camera,time) {
    if(!tram || inside)return
    const q=tram.position
    joinAim.set(q.x+tram.dir*.083,1.742,q.z)
    joinRay.subVectors(joinAim,camera.position)
    joinRange=max(.001,joinRay.length())
    horizon=Math.atan2(joinRay.x,joinRay.z)-tram.dir*HALF+.441
    pitch=-Math.asin(clamp(joinRay.y/joinRange,-1,1))-.167
    camera.getWorldDirection(joinRay).multiplyScalar(joinRange).add(camera.position)
    joinAim.subVectors(joinRay,joinAim)
    joinTime=time
    lastView=null
    joinFov=camera.fov
  }
  function toggle() {
    lastView=joinTime=null
    inside=!inside
    horizon=pitch=0
  }
  function look(dx,dy) {
    horizon-=dx*.0043
    pitch=clamp(pitch+dy*.0036,-.819,.648)
  }
  function leave(p) {
    if (!tram)return false
    const u=tram.position.x, v=tram.dir<0?(tram.held>1.25?16.58:17.59):31.148
    for(const x of [u,u+1.2,u-1.2,u-3.26,u+3.26,u-4.53,u+4.53]) {
      if(!city.canWalk(x,.12,v,.316) || !fleet.clear(x,v,.327))continue
      p.set(x,city.floor(x,0,v),v)
      sound?.play?.('alight',x,.61,v)
      hide()
      return true
    }
    return false
  }
  function destination() {
    return tram ? stopName(tram.wait?tram.stop:tram.stop+48*tram.dir) : ''
  }
  // The boom can swing over either pavement. Stay clear of façades and
  // an opposing tram, and recover the original radius gently after it passes.
  function limitBoom(time,anchor,ray,length) {
    const dt=lastView===null?0:clamp(time-lastView,0,.085)
    const shell=min(5.54/max(.001,abs(ray.x)),1.36/max(.001,abs(ray.z)),1.99/max(.001,ray.y))
    const start=min(length,shell+.085)
    let safe=length
    for(let d=start;;d=min(length,d+.155)) {
      const x=anchor.x+ray.x*d,y=anchor.y+ray.y*d,z=anchor.z+ray.z*d
      let free=city.cameraClear(x,y,z,.188) && (y>1.91 || fleet.clear(x,z,.243))
      if(free && y<3.867)for(const other of trams.cars) {
        if(other!==tram && abs(z-other.position.z)<1.416 && abs(x-other.position.x)<5.715) {
          free=false
          break
        }
      }
      if(!free) {safe=max(start,d-.251);break}
      if(d===length)break
    }
    reach=lastView===null?safe:min(safe,reach+(safe-reach)*damp(4.2,dt))
    lastView=time
    return max(start,reach)
  }
  function view(time,p) {
    const q=tram.position
    const dir=tram.dir
    const rolling=context.camera.userData.reducedMotion?0:tram.speed/7.57
    if(!tram.wait)passed=true
    p.set(q.x,.67,q.z)
    carriage.visible=inside
    tram.mesh.visible=!inside
    if (inside) {
      carriage.position.copy(q)
      carriage.rotation.y=tram.mesh.rotation.y
      show(tram,time,destination(),request)
      const yaw=dir*HALF+horizon
      const sway=rolling*.015*sin(time*2.27)
      frame.eye.set(q.x+dir*1.178,2.164+.009*rolling*sin(14*time),q.z+.206*dir+sway)
      frame.aim.set(sin(yaw)*cos(pitch),-sin(pitch)-.025,cos(yaw)*cos(pitch)).add(frame.eye)
      frame.fov=68
    } else {
      const yaw=dir*HALF-.441+horizon
      // On the outer arc the first parked roof is only a metre from
      // the track. Lift the lens over it as the user pans across the curb.
      const lateral=-cos(yaw)*dir
      const easing=joinTime===null?0:1-smooth((time-joinTime)/1.316)
      const floor=-.042+(1-easing)*(.084+.191*max(0,lateral))
      const height=clamp(.167+pitch,floor,.69)
      frame.aim.set(q.x+dir*.083,1.742,q.z)
      const desired=11.69+(joinRange-11.69)*easing
      frame.eye.set(-sin(yaw)*cos(height),sin(height),-cos(yaw)*cos(height))
      // Flatten the orbit toward the platform. This reserves space for
      // another streetcar on the inner side and streetlights on the outer.
      const band=lateral>0?3.045:5.064
      const boundary=band/max(.001,abs(frame.eye.z))
      const blend=max(0,1.43-abs(desired-boundary))
      const limited=min(desired,boundary)-blend*blend/5.72
      const radius=limited+(desired-limited)*easing
      frame.eye.multiplyScalar(limitBoom(time,frame.aim,frame.eye,radius)).add(frame.aim)
      if(easing)frame.aim.addScaledVector(joinAim,easing)
      else joinTime=null
      frame.fov=50+(joinFov-50)*easing
    }
    return frame
  }
  function dispose() {
    scene.remove(carriage)
    release()
  }
  return {
    near,hide,board,takeover,toggle,look,leave,destination,view,dispose,
    call() {board(trams.call())},
    get tram(){return tram},
    get inside(){return inside},
    get requested(){return request},
    get held(){return tram?.held>1.25},
    get arrived(){return tram?.wait>0 && ((request&&passed)||terminus(tram))},
    ring() {
      request=!request
      if(request)sound?.play?.('tram',tram.position.x,1.47,tram.position.z)
    }
  }
}
