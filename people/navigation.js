import * as THREE from 'three'
import { mooring, riverX } from '../city/river.js'
import { abs, atan2, clamp, cos, sin, min, max, mix, smooth, damp } from './form.js'

// The keel, chine and narrower stem have independent samples so a turn
// can be made alongside the quay without putting the transom on the pier.
const probes=[[-3.06,.978],[-2.49,1.046],[-1.86,1.097],[-1.22,1.145],
  [-.59,1.169],[0,1.161],[.62,1.111],[1.17,1.04],[1.69,.958],
  [2.17,.84],[2.62,.683],[3,.541],[3.33,.382],[3.569,.171]]
export function afloat(city,x,z,yaw) {
  const a=sin(yaw),b=cos(yaw)
  for(const [d,r] of probes)if(!city.canSail(x+a*d,z+b*d,r))return false
  return true
}

const start=mooring
function course() {
  // Cubic handles give a quiet departure followed by a shallow swing to
  // the east under the Rivergate bascules. Samples are measured in metres.
  const pts=[[start[0],start[2],0]]
  let length=0
  function next(x,z){
    const p=pts[pts.length-1]
    length+=Math.hypot(x-p[0],z-p[1])
    pts.push([x,z,length])
  }
  function arc(ax,az,bx,bz,x,z,n=85) {
    const p=pts[pts.length-1]
    for(let i=1;i<=n;i++){
      const t=i/n,u=1-t
      next(u**3*p[0]+3*u*u*t*ax+3*t*t*u*bx+t**3*x,
        u**3*p[1]+3*u*u*t*az+3*t*t*u*bz+t**3*z)
    }
  }
  function channel(a,b,x) {
    const n=Math.ceil(abs(b-a))
    for(let i=1;i<=n;i++){
      const z=mix(a,b,i/n)
      next(riverX(z)+x,z)
    }
  }
  arc(249.97,start[2],254.64,-3.925,263,-32,155)
  const reference=length
  arc(268.34,-49.93,272,-71,272,-91)
  channel(-91,-317,4)
  arc(404,-339,426,-356,426,-380)
  const swing=length
  arc(426,-403,398,-403,398,-380)
  const north=length
  arc(398,-349,386,-333,riverX(-307)-5,-307)
  channel(-307,321,-5)
  arc(371,343,375,356,375,380)
  const river=length
  arc(375,403,403,403,403,380)
  const south=length
  arc(403,350,380,335,riverX(311)+6,311)
  channel(311,146,6)
  arc(274,108,249.4,105,246.6,72)
  arc(244.15,43.125,236.9,22.3,223.6,24.83)
  const home=length
  arc(215.66,26.34,214.94,39.88,219.3,43.025,55)
  arc(221.405,44.54,222.32,start[2],start[0],start[2],27)
  function at(distance,out){
    let l=0,h=pts.length-1
    while(l<h-1) {
      const i=(l+h)>>1
      if(pts[i][2]<distance)l=i
      else h=i
    }
    const a=pts[l],b=pts[h]
    const t=clamp((distance-a[2])/(b[2]-a[2]))
    return out.set(mix(a[0],b[0],t),mix(a[1],b[1],t))
  }
  const p=new THREE.Vector2(),q=new THREE.Vector2()
  const heading=d=>{
    at(d-1.3,p);at(d+1.3,q)
    return atan2(q.x-p.x,q.y-p.y)
  }
  function rate(d) {
    let v=12.98
    for(const [a,b]of[[swing,north],[river,south]])v=min(v,mix(5.4,13.1,smooth(max(a-d,d-b)/35)))
    v=min(v,mix(5.6,13.04,smooth((home-d)/65)))
    if(d>home-19)v=min(v,mix(3.19,5.61,smooth((home-d)/19)))
    if(d>home)v=min(v,.424+.319*(length-d))
    return v
  }
  return {reference,home,length,at,heading,rate,swing,river}
}

export function motorboat(city) {
  const b={
    active:false,automatic:false,moored:true,returning:false,
    yaw:start[3],pitch:0,roll:0,position:new THREE.Vector3(...start),quaternion:new THREE.Quaternion(),
    throttle:0,speed:0,steer:0,turn:0,travel:0,rate:0,arc:0
  }
  let route=null,age=0,velocityX=0,velocityZ=0
  const p=b.position,temp=new THREE.Vector2()
  function align(distance,snap=false) {
    route.at(distance,temp)
    p.x=temp.x;p.z=temp.y
    b.yaw=route.heading(distance)
    const d=route.heading(min(route.length,distance+3.8))-route.heading(max(0,distance-2))
    b.rate=atan2(sin(d),cos(d))*b.speed/5.8
    b.steer=clamp(-b.rate*1.97,-1,1)
    if(snap)b.turn=b.steer*.432
    b.arc=distance
    b.travel=distance-route.reference
  }
  function park() {
    b.active=b.automatic=b.returning=false
    b.moored=true
    b.speed=b.rate=b.steer=b.turn=b.throttle=b.pitch=b.roll=b.travel=b.arc=age=velocityX=velocityZ=0
    b.yaw=start[3]
    p.set(start[0],start[1],start[2])
  }
  function depart(jump=false) {
    park()
    route??=course()
    b.active=b.automatic=true
    b.moored=false
    if(jump){
      b.speed=13;b.throttle=.91;age=11
      align(route.reference,true)
    }
  }
  function home() {
    b.returning=b.automatic=true
    b.speed=3.21;b.throttle=.193
    age=4.17
    align(route.home,true)
  }
  function follow(dt) {
    const v=route.rate(b.arc)
    const dest=age<.59?0:v
    b.speed+=clamp(dest-b.speed,-3.68*dt,3.47*dt)
    b.throttle=mix(b.throttle,clamp(dest/14.28),damp(5,dt))
    align(min(route.length,b.arc+b.speed*dt))
    if(b.arc>=route.home)b.returning=true
    return b.arc>=route.length
  }
  function free(dt,input) {
    const x=input.x,z=input.z
    const brake=input.brake
    const accel=brake?0:z>0?clamp(z):max(-1,z)
    b.throttle=mix(b.throttle,accel,damp(brake?10:3.4,dt))
    const top=b.throttle<0?4.2:input.run?17.8:14.3
    const next=top*b.throttle
    const rate=brake?9.1:abs(z)<.01?1.73+.106*abs(b.speed):b.speed*next<0?6.53:3.45
    b.speed+=clamp((brake?0:next)-b.speed,-rate*dt,rate*dt)
    if(abs(b.speed)<.016&&abs(z)<.01)b.speed=0
    b.steer=mix(b.steer,clamp(x,-1,1),damp(5.83,dt))
    const sign=b.speed<-.12?-1:1
    const angular=-b.steer*sign*(.269+.509*smooth(abs(b.speed)/6)-.196*smooth((abs(b.speed)-12)/6))
    b.rate=mix(b.rate,angular,damp(5.6,dt))
    let yaw=b.yaw+b.rate*dt
    if(!afloat(city,p.x,p.z,yaw)){
      yaw=b.yaw
      b.rate*=.38
    }
    b.yaw=yaw
    const desired=sin(yaw)*b.speed
    velocityX=mix(velocityX,desired,damp(8.42,dt))
    velocityZ=mix(velocityZ,cos(yaw)*b.speed,damp(8.42,dt))
    const dx=velocityX*dt,dz=velocityZ*dt
    if(afloat(city,p.x+dx,p.z+dz,yaw)){
      p.x+=dx;p.z+=dz
    } else {
      // Resolve a grazing touch along the quay without bouncing or
      // clipping the bow through a fender.
      const xFree=afloat(city,p.x+dx,p.z,yaw),zFree=afloat(city,p.x,p.z+dz,yaw)
      if(xFree&&(!zFree||abs(dx)>abs(dz))){p.x+=dx;velocityZ=0}
      else if(zFree){p.z+=dz;velocityX=0}
      else{velocityX=velocityZ=0}
      b.speed*=.39
      b.throttle*=.63
    }
    b.travel+=b.speed*dt
  }
  function drive(dt,input) {
    if(!b.active)return false
    if(b.automatic&&!b.returning&&age>.34&&(abs(input.x)>.064||abs(input.z)>.064||input.brake)) {
      b.automatic=false
      velocityX=b.speed*sin(b.yaw);velocityZ=b.speed*cos(b.yaw)
    }
    const n=max(1,Math.ceil(dt*62)),step=dt/n
    for(let i=0;i<n;i++){
      age+=step
      if(b.automatic){if(follow(step))return true}
      else free(step,input)
      b.turn=mix(b.turn,.432*b.steer,damp(9,step))
    }
    return false
  }
  return {state:b,drive,park,depart,home,get age(){return age}}
}
export {course}
