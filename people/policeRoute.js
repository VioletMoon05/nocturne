import * as THREE from 'three'
import { clamp, abs, atan2, sin, cos, min, max, angle } from './form.js'
import { localPoint } from './fleet.js'
import { arcadePace } from './galleryStep.js'
import { station, stationTurn } from './policeStation.js'
import { inTerminal, CENTRAL } from '../city/terminalPlan.js'

const {hypot,ceil}=Math
const around=[0, .43,-.43,.85,-.85,1.34,-1.34,1.79,-1.79,2.69,-2.69]
const neighbours=[1,0,0,1,-1,0,0,-1,1,1,1,-1,-1,1,-1,-1]
const cell=.69, radius=37, width=radius*2+1, count=width*width, centre=radius*width+radius
const xAt=i=>(i%width-radius)*cell
const zAt=i=>((i/width|0)-radius)*cell
const scratch=new THREE.Vector3()

// Intersect a segment with the passenger box, bonnet and boot in the car's
// frame. A sightline over the bonnet can be clear while a shot through it
// is blocked. The driver and target vehicle are handled by cabin queries.
function box(x,y,z,dx,dy,dz,w,h,lo,hi){
  let a=0,b=1
  if(abs(dx)<1e-6){if(abs(x)>w)return false}
  else {const p=(-w-x)/dx,q=(w-x)/dx;a=max(a,min(p,q));b=min(b,max(p,q))}
  if(abs(dz)<1e-6){if(z>hi||z<lo)return false}
  else {const p=(lo-z)/dz,q=(hi-z)/dz;a=max(a,min(p,q));b=min(b,max(p,q))}
  if(a>b)return false
  return min(y+dy*a,y+dy*b)<h&&max(y+dy*a,y+dy*b)>.14
}
function obstructs(from,to,c,tram,variant=c.variant){
  const p=c.position
  const r=tram?5.55:c.bus?4.74:2.65
  if(p.x<min(from.x,to.x)-r||p.x>max(from.x,to.x)+r||
     p.z<min(from.z,to.z)-r||p.z>max(from.z,to.z)+r)return false
  const x=from.x-p.x,z=from.z-p.z,y=from.y-p.y
  const u=to.x-from.x,v=to.z-from.z,dy=to.y-from.y
  if(tram)return box(z,y,x,v,dy,u,1.19,3.35,-5.36,5.36)
  const s=sin(c.yaw),b=cos(c.yaw)
  const X=x*b-z*s,Z=x*s+z*b,U=u*b-v*s,V=u*s+v*b
  if(c.bus)return box(X,y,Z,U,dy,V,1.16,3.04,-4.4,4.4)
  if(box(X,y,Z,U,dy,V,.97,1.01,-2.36,2.36))return true
  // Above the sill an empty roadster is open, a post van has a solid
  // load compartment, and a saloon has a short, enclosed passenger box.
  if(variant===2)return false
  if(variant===3)return box(X,y,Z,U,dy,V,.886,2.077,-2.436,-.348)||
    box(X,y,Z,U,dy,V,.815,1.767,-.348,.769)
  return box(X,y,Z,U,dy,V,.827,1.665,-1.46,.797)
}

export function policeRoutes(city,fleet,traffic,crowd){
  // All officers share a bounded, temporary search grid. Each carries
  // only its waypoints. The grid is sampled at the actor's current foot,
  // so a curb, a newly wrecked coupé or a passing tram closes a route.
  const marks=new Uint8Array(count),cost=new Float32Array(count)
  const parent=new Int16Array(count),scores=new Float32Array(count)
  const open=new Int16Array(count)
  function site(x,z,r=.249,level=.12){
    const terminal=inTerminal(x,level,z)
    const h=city.floor(x,terminal?level:.12,z)
    if(terminal&&abs(h-level)>.619||!terminal&&level<-.56)return false
    return h>=(terminal?CENTRAL.lower:-.2)&&h<5.34&&city.canWalk(x,h,z,r)&&
      fleet.clear(x,z,r)&&traffic.clear(x,z,r,r)
  }
  function clear(x,z,r,a,y=a?.position.y){return site(x,z,r,y)&&crowd.clear(x,z,r,a,y)}
  function room(u,x,z,end,person=false){
    const p=u.actor.position,dx=x-p.x,dz=z-p.z
    const n=max(1,ceil(hypot(dx,dz)/.327))
    for(let j=1;j<=n;j++){
      const a=p.x+dx*j/n,b=p.z+dz*j/n
      if(end&&j===n)return true
      if(!site(a,b,.249,p.y)||person&&!crowd.clear(a,b,.22,u.actor))return false
    }
    return true
  }
  function plan(u,goal,people){
    const route=u.route,a=u.actor,o=a.position
    route.length=0
    const gx=goal.x-o.x,gz=goal.z-o.z
    marks.fill(0)
    marks[centre]=1
    cost[centre]=scores[centre]=0
    open[0]=centre
    let length=1,near=centre,best=hypot(gx,gz)
    for(let n=0;n<450&&length;n++){
      let head=0
      for(let j=1;j<length;j++)if(scores[open[j]]<scores[open[head]])head=j
      const i=open[head]
      open[head]=open[--length]
      marks[i]=2
      const x=xAt(i),z=zAt(i),gap=hypot(x-gx,z-gz)
      if(gap<best){best=gap;near=i}
      if(gap<.57)break
      for(let j=0;j<16;j+=2){
        const dx=neighbours[j],dz=neighbours[j+1]
        if(abs(x+dx*cell)>radius*cell+.0001||abs(z+dz*cell)>radius*cell+.0001)continue
        const k=i+dx+dz*width
        if(marks[k]>=2)continue
        const total=cost[i]+(j>=8?.97581:cell)
        if(marks[k]&&cost[k]<=total+.0001)continue
        const A=o.x+x+dx*cell,B=o.z+z+dz*cell
        if(!marks[k]&&(!site(A,B,.249,o.y)||(people&&abs(A-o.x)+abs(B-o.z)<5&&!crowd.clear(A,B,.23,a)))){
          marks[k]=3;continue
        }
        // Don't cut the corner of a building or step through a slender rail.
        if(!site(A-dx*cell*.5,B-dz*cell*.5,.218,o.y))continue
        if(!marks[k])open[length++]=k
        marks[k]=1
        parent[k]=i
        cost[k]=total
        scores[k]=total+1.23*hypot(A-goal.x,B-goal.z)
      }
    }
    for(let i=near;i!==centre;i=parent[i])route.push({x:o.x+xAt(i),z:o.z+zAt(i)})
  }
  function advance(u,goal,dt,pace,stop,player){
    const a=u.actor,p=a.position
    if(station(p)){
      const turn=stationTurn(u,goal)
      if(turn){goal=turn;stop=.094}
      if(player&&abs(player.y-p.y)>1.65)player=null
    }
    const stairs=arcadePace(a,pace>2.4,dt)
    if(stairs)pace=min(pace,stairs)
    const dx=goal.x-p.x,dz=goal.z-p.z,len=hypot(dx,dz)
    if(len<=stop){a.speed=0;u.route.length=0;return false}
    let next=goal
    u.planDelay-=dt
    if(u.planDelay<=0){
      const people=u.blocked>.23
      if(!room(u,goal.x,goal.z,true,people))plan(u,goal,people)
      else u.route.length=0
      u.planDelay=.341+u.id*.026
    }
    const route=u.route
    while(route.length){
      next=route[route.length-1]
      if(hypot(next.x-p.x,next.z-p.z)>.318)break
      route.pop()
      next=goal
    }
    if(route.length>1){
      const target=route[route.length-2]
      if(room(u,target.x,target.z,false,u.blocked>.087)){next=target;route.pop()}
    }
    let yaw=atan2(next.x-p.x,next.z-p.z)
    const now=a.mesh.rotation.y
    const delta=angle(now,yaw,1)-now
    const speed=min(pace,a.speed+dt*11,1.55+3.2*(len-stop))*(1-.89*clamp((abs(delta)-.69)/1.64))
    const step=min(len-stop,speed*dt)
    const overlap=player?min(.64,hypot(player.x-p.x,player.z-p.z)):0
    const touching=!crowd.clear(p.x,p.z,.217,a)
    const side=u.id%2?-1:1
    for(const turn of around){
      const dir=yaw+turn*side
      const stride=step*(1-.25*abs(turn))
      const x=p.x+sin(dir)*stride,z=p.z+cos(dir)*stride
      if(player&&hypot(player.x-x,player.z-z)<overlap-.0001)continue
      if(!site(x,z,.216,p.y))continue
      const h=city.floor(x,station(p)?p.y:.12,z)
      if(abs(h-p.y)>.429)continue
      // If a crowd member has just stepped into our footprint choose
      // an unoccupied exit instead of locking both figures in place.
      if(!crowd.clear(x,z,.224,a)&&(!touching||!clear(p.x+.57*sin(dir),p.z+.57*cos(dir),.21,a)))continue
      a.mesh.rotation.y=angle(now,dir,clamp(dt*11))
      a.speed=stride/dt
      p.set(x,h,z)
      u.blocked=abs(turn)>.84?u.blocked+dt:0
      if(u.blocked>.29)u.planDelay=min(u.planDelay,.056)
      return true
    }
    a.mesh.rotation.y=angle(now,yaw,clamp(dt*9))
    a.speed=0
    u.blocked+=dt
    if(u.blocked>.17)u.planDelay=min(u.planDelay,.061)
    return false
  }
  function sight(from,to,own,target,gun=false){
    for(const c of fleet.cars)if(c!==own&&c!==target&&obstructs(from,to,c,false))return false
    for(const c of traffic.cars)if(c!==target&&obstructs(from,to,c,false,traffic.livery?.(c)))return false
    for(const c of traffic.trams?.cars??[])if(c!==target&&obstructs(from,to,c,true))return false
    const dx=to.x-from.x,dz=to.z-from.z,dy=to.y-from.y
    // Adjacent probes overlap. Midpoints also cover both ends of a
    // short segment, where a narrow gate or an iron rail used to leak.
    const n=max(1,ceil(hypot(dx,dz,dy)/(gun?.09:.146)))
    for(let i=0;i<n;i++){
      const k=(i+.5)/n
      if(!city.cameraClear(from.x+dx*k,from.y+dy*k,from.z+dz*k,gun?.048:.076))return false
    }
    return true
  }
  function safe(from,to,shooter){
    // Hold fire while a civilian or another officer passes.
    const x=to.x-from.x,z=to.z-from.z,d=x*x+z*z
    for(const b of crowd.targets){
      if(b===shooter||!b.active||b.down||b.seatedPatrol)continue
      const u=b.position.x-from.x,v=b.position.z-from.z
      const k=(x*u+z*v)/max(.01,d)
      const height=from.y+k*(to.y-from.y)-b.position.y
      if(height<-.07||height>2.08)continue
      if(k>0&&k<1&&(u-k*x)**2+(v-k*z)**2<.145)return false
    }
    return true
  }
  function cover(u,aim,driver){
    const p=u.actor.position
    let best=10,found=null
    for(const c of fleet.cars){
      if(c===driver||c.handoff||c.coast||abs(c.speed)>.6||c.occupied&&!c.police)continue
      if(abs(c.position.x-p.x)>10||abs(c.position.z-p.z)>10)continue
      const dx=aim.x-c.position.x,dz=aim.z-c.position.z
      const across=dx*cos(c.yaw)-dz*sin(c.yaw),along=dx*sin(c.yaw)+dz*cos(c.yaw)
      // Against either fender the standing officer can see over the hood.
      // Shoulder height at a crouch must actually be concealed by metal.
      for(const side of [-1,1])for(const end of [-1,1]){
        if(side*across>1.2&&end*along>1.3)continue
        localPoint(c.position,c.yaw,side*1.365,end*1.94,scratch)
        const score=hypot(scratch.x-p.x,scratch.z-p.z)+(c===u.car?0:.74)
        if(score>=best||hypot(aim.x-scratch.x,aim.z-scratch.z)<4.8||!clear(scratch.x,scratch.z,.287,u.actor))continue
        const floor=city.floor(scratch.x,.12,scratch.z)
        scratch.y=floor+.76
        if(!obstructs(scratch,aim,c,false))continue
        scratch.y=floor+1.44
        // A bystander may still be standing in the firing lane that the
        // officer just left. Don't send them straight back to that fender.
        if(!sight(scratch,aim,null,driver)||!safe(scratch,aim,u.actor))continue
        best=score
        found={x:scratch.x,z:scratch.z,car:c,cx:c.position.x,cz:c.position.z}
      }
    }
    return found
  }
  return {advance,clear,sight,safe,cover}
}
