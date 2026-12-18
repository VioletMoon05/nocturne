import * as THREE from 'three'
import { abs, atan2, clamp, sin, cos, angle, mix, damp, max, min } from './form.js'
import { wheelRadius } from './coach.js'

const {sign,hypot,ceil}=Math
const street=x=>clamp(24+48*Math.round((x-24)/48),-168,168)
const forward=new THREE.Vector3()
// After a sustained incident, don't stack more cruisers at the same
// intersection. Bring the reserve around the block from a pavement
// outside the shot. If both streets are in view, wait for a turn.
export function reliefPost(u,incident,camera,route){
  const x0=street(incident.x),z0=street(incident.z)
  const near=abs(incident.z-z0)<=abs(incident.x-x0)
  const primary=u.id%2?!near:near
  const eye=camera.position,p=u.post
  camera.getWorldDirection(forward)
  for(const d of [24.61,29.4,34.09])for(const row of [primary,!primary]){
    const offset=row?incident.z-z0:incident.x-x0
    for(const dir of [-1,1])for(const curb of [7.89,-7.89,8.68,-8.68]){
      const lane=(row?z0:x0)+(sign(offset)||1)*curb
      const along=(row?incident.x:incident.z)+dir*d
      p.set(row?along:lane,.12,row?lane:along)
      const range=p.distanceTo(eye)
      if(range<21||forward.dot(p)-forward.dot(eye)>.136*range)continue
      if(route.clear(p.x,p.z,.324,u.actor,p.y))return true
    }
  }
  return false
}
export function arrival(u,incident,driver,camera,fleet,traffic){
  const x0=street(incident.x),z0=street(incident.z)
  const row=abs(incident.z-z0)<=abs(incident.x-x0)||incident.x>178
  const horizontal=driver&&abs(driver.speed)>4?abs(sin(driver.yaw))>.72:row
  // A second car answers a foot call on the cross street so it can
  // dismount without queuing behind the first officer's parked cruiser.
  const primary=!driver&&u.id%3===1?!horizontal:horizontal
  const first=driver&&abs(driver.speed)>3?-(sign(driver.speed*(horizontal?sin(driver.yaw):cos(driver.yaw)))||1):-1
  camera.getWorldDirection(forward)
  const eye=camera.position
  for(const r of [primary,!primary]){
    for(const d of [31,39,48,58,69]){
      for(const s of [first,-first]){
        const dir=u.id%2?-s:s
        const yaw=atan2(r?-dir:0,r?0:-dir)
        const along=(r?incident.x:incident.z)+d*dir
        // Coming in to a pavement call, pull up on the near carriageway.
        // Select a lane that clears the actual noses and tails of traffic.
        const preferred=driver?dir*(r?-1:1):sign(r?incident.z-z0:incident.x-x0)||1
        // The two tracks of Line 24 sit at ±3.3 m on Star Avenue.
        // Keep a stopped watch car on the shoulder or on the median.
        for(const off of r&&z0===24?[5.78,0,-5.78]:[2.79,-2.79,0]){
          const lane=(r?z0:x0)+preferred*off
          const x=r?along:lane,z=r?lane:along
          const facing=(x-eye.x)*forward.x+(z-eye.z)*forward.z
          if(d<67&&facing>hypot(x-eye.x,z-eye.z)*.47)continue
          if(fleet.contact(u.car,x,z,yaw,traffic)<.15)continue
          return {position:new THREE.Vector3(x,0,z),yaw}
        }
      }
    }
  }
  return null
}

// Use the road grid for the long approach, then brake on the road beside
// a pavement suspect. Never make a direct diagonal run at a shop window.
// Motion is swept against the real chassis solver in short substeps.
export function pursue(u,goal,driver,dt,rank,crowd,brake=false,walker=null){
  const {car:c,fleet,traffic}=u,a=c.position
  if(c.coast||c.handoff||!c.occupied)return
  const d=hypot(goal.x-a.x,goal.z-a.z),r=street(a.x),s=street(a.z)
  const row=abs(sin(c.yaw))>.707
  const across=row?goal.z-s:goal.x-r
  const cross=row?a.z-s:a.x-r
  const toward=row?goal.x-a.x:goal.z-a.z
  const lead=row?sin(c.yaw):cos(c.yaw)
  const close=abs(across)<(driver?7.3:12)||d<14
  let x=goal.x,z=goal.z
  if(close){
    const lane=clamp(driver?across:sign(across)*min(3.3,abs(across)), -3.38,3.38)
    const pull=clamp(lane+u.detour,-3.66,3.66)
    if(row&&s===24)z=s+(abs(cross)>4.79?sign(cross)*5.78:clamp(cross,-.67,.67))
    else if(row)z=s+pull
    else x=r+pull
  }else{
    const near=row?r:s
    const dist=near-(row?a.x:a.z)
    const turn=dist*lead>=-4?near:clamp(near+48*sign(lead),-168,168)
    if(abs(dist)<5.2&&abs(across)>abs(toward)){
      if(row)x=r+clamp(cross,-2.31,2.31)
      else z=s+clamp(cross,-2.31,2.31)
    }else if(row){x=turn+sign(lead)*1.65;z=s+u.detour}
    else {z=turn+sign(lead)*1.65;x=r+u.detour}
  }
  // Keep the wheel straight under braking instead of pivoting toward
  // an arbitrary heading when the target collapses onto our centre.
  const yawTo=brake?c.yaw:atan2(x-a.x,z-a.z)
  const delta=angle(c.yaw,yawTo,1)-c.yaw
  const reversing=u.back>0
  u.back=max(0,u.back-dt)
  const brakeAt=driver?5.62:4.35
  const length=close?hypot(x-a.x,z-a.z):d
  const stop=brake||close&&(length<brakeAt+.2||toward*lead<0&&d<10)
  const maxSpeed=min(rank?15.6+1.6*rank:7.18,24/(1+abs(delta)*2.34))
  const desired=reversing?-3.6:stop?0:min(maxSpeed,Math.sqrt(max(0,22.4*(length-brakeAt))))
  const old=c.speed
  let v=old+clamp(desired-old,-15*dt,7.6*dt)
  const heading=c.yaw+clamp(delta,-1.68*dt,1.68*dt)*clamp(abs(v)*.258)*(reversing?-1:1)
  const n=ceil(abs(v)*dt/.204)||1
  let moved=0
  for(let i=0;i<n;i++){
    const step=v*dt/n,dx=sin(heading),dz=cos(heading),nx=a.x+dx*step,nz=a.z+dz*step
    const nose=step<0?-2.26:2.26
    // The walker isn't part of crowd.clear. A cruiser crossing the
    // player's path must yield too, especially when the call has ended.
    const yieldToWalker=walker&&walker.y<2.08&&
      hypot(walker.x-nx-dx*nose,walker.z-nz-dz*nose)<1.37
    if(fleet.contact(c,nx,nz,heading,traffic)<.013||
       yieldToWalker||!crowd.clear(nx+dx*nose,nz+dz*nose,.822)){
      v=0;break
    }
    moved+=step
    a.x=nx;a.z=nz;c.yaw=c.root.rotation.y=heading
  }
  c.braking=v<old-.04
  c.speed=v;c.vx=v*sin(c.yaw);c.vz=v*cos(c.yaw)
  c.body.rotation.x=mix(c.body.rotation.x,clamp((old-v)*.061,-.019,.037),damp(13,dt))
  c.steer=mix(c.steer,clamp(delta,-.51,.51),damp(9,dt))
  c.steering.rotation.z=-c.steer*2.47
  for(const w of c.wheels){
    if(w.h>0)w.axle.rotation.y=c.steer
    w.tire.rotateX(w.s*moved/wheelRadius)
  }
  u.stuck=abs(v)<.31?u.stuck+dt:0
  if(u.stuck>1.05){
    u.detour=u.detour>0?-2.91:2.91
    u.back=.846
    u.stuck=0
  }
}
