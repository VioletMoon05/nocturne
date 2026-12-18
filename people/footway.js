import {abs,angle,atan2,clamp,cos,max,min,sin,smooth} from './form.js'
import {sample} from './sidewalkMap.js'

const sq=(x,z)=>x*x+z*z
const distance=(x,z,p)=>sq(x-p.x,z-p.z)
const cell=.28,half=36,width=2*half+1,size=width*width
const middle=half*width+half
const moves=[1,-1,width,-width,width-1,width+1,-width-1,1-width]

// Local A* on the walkable surface. A normal walk costs no search. Once a
// footpath is blocked, freeze the timetable and walk to a clear point well
// beyond the obstruction. Only advance the timetable on actually arriving.
// The scratch space belongs to the street, never to a pooled costume.
function footpath(){
  const state=new Int8Array(size),parent=new Int16Array(size)
  const cost=new Float32Array(size),score=new Float32Array(size)
  const open=new Uint16Array(size)
  return function find(x,z,gx,gz,free){
    const dx=gx-x,dz=gz-z,d=Math.hypot(dx,dz)
    if(d>9.64||d<.33)return null
    const X=i=>x+(i%width-half)*cell,Z=i=>z+(Math.floor(i/width)-half)*cell
    function visible(u,v,a,b){
      const n=Math.ceil(Math.hypot(u-a,v-b)/.128)
      for(let i=1;i<=n;i++)if(!free(u+(a-u)*i/n,v+(b-v)*i/n))return false
      return true
    }
    if(visible(x,z,gx,gz))return [{x:gx,z:gz}]
    state.fill(0)
    open[0]=middle
    state[middle]=1
    cost[middle]=score[middle]=0
    let n=1
    for(let steps=0;steps<420&&n;steps++){
      let j=0
      for(let k=1;k<n;k++)if(score[open[k]]<score[open[j]])j=k
      let i=open[j]
      open[j]=open[--n]
      state[i]=-1
      const u=X(i),v=Z(i)
      if(sq(u-gx,v-gz)<.39**2&&visible(u,v,gx,gz)){
        const route=[{x:gx,z:gz}]
        // Pull the string tight, retaining only corners with a real
        // obstruction between them. Check the entire segment each time.
        while(i!==middle){
          const next=route.at(-1),p=parent[i]
          if(!visible(X(p),Z(p),next.x,next.z))route.push({x:X(i),z:Z(i)})
          i=p
        }
        return route
      }
      for(const offset of moves){
        const next=i+offset
        if(next<=width||next>=size-width||state[next]<0)continue
        const side=next%width
        if(!side||side===width-1)continue
        const a=X(next),b=Z(next)
        if(!state[next]&&!free(a,b)){state[next]=-1;continue}
        const diagonal=abs(offset)!==1&&abs(offset)!==width
        if(!free((u+a)*.5,(v+b)*.5))continue
        // Pick opposite shoulders on opposing approaches. There is a
        // small price for turning, so long clear stretches win over slalom.
        const left=((a-x)*dz-(b-z)*dx)/d<-.09
        const g=cost[i]+(diagonal?1.414:1)+(left?.054:0)+
          (i!==middle&&i-parent[i]!==offset?.076:0)
        if(state[next]&&g>=cost[next])continue
        if(!state[next]){state[next]=1;open[n++]=next}
        cost[next]=g;parent[next]=i
        score[next]=g+1.075*Math.hypot(a-gx,b-gz)/cell
      }
    }
    return null
  }
}

// Reversing a commute mirrors its point along the same ribbon. It never
// sends a guest straight from a shuttered entrance to the next doorway.
export function turnBack(q){
  if(q.line.loop)q.backwards=!q.backwards
  else{
    const travel=q.line.len/q.pace+.534,back=travel+q.pause
    q.time=q.time<back?back+max(0,travel-q.time):max(0,travel-(q.time-back))
  }
}

export function footway(pass,watch,barriers,near,crossings){
  const find=footpath()
  let budget=0
  function begin(){budget=2}
  function clear(x,z,r){
    for(let i=0;i<barriers.length;i+=2)
      if(sq(x-barriers[i],z-barriers[i+1])<r*r)return false
    return true
  }
  function reset(q){
    q.diversion=null
    q.bypassing=false
    q.probe=q.stalled=q.rejoin=q.blocked=0
  }
  function step(q,dt,foot){
    q.bypassing=false
    if(!q.warm){reset(q);return false}
    if(dt<=0)return false
    const x=q.oldX,z=q.oldZ
    const stuck=q.stalled>.478
    q.probe-=dt
    if(!q.diversion&&(q.probe>0||!budget))return false
    function safe(u,v){
      return clear(u,v,.631)&&watch.stationary(u,v,.422)&&pass(q,u,v,.04)
    }
    if(!q.diversion){
      q.probe=.213+.017*q.tag
      if(!q.rejoin&&!stuck){
        if(q.speed<.1)return false
        let blocked=false
        for(let k=.36;k<=2.29;k+=.63){
          const u=q.tx+k*q.dx,v=q.tz+k*q.dz
          if(!clear(u,v,.783)||!watch.stationary(u,v,.49)){blocked=true;break}
        }
        if(!blocked)return false
      }
      budget--
      // Only regard another moving guest as a fixed obstacle after an
      // actual stand-off. Ordinary close passes should not seal a lane.
      const free=(u,v)=>{
        if(!safe(u,v)||foot&&distance(u,v,foot)<.656**2)return false
        if(stuck){
          for(const a of near)if(a!==q&&!a.slot?.actor.down&&distance(u,v,a)<.575**2)return false
          for(const c of crossings)if(c.actor.active&&distance(u,v,c.actor.position)<.575**2)return false
        }
        return true
      }
      const point={...q}
      const sign=q.backwards?-1:1
      for(let s=q.rejoin?.92:3.57;s<9.61&&q.blocked<.95;s+=.71){
        point.time=(q.last+sign*s/q.pace+q.period)%q.period
        sample(point)
        if(!free(point.x,point.z)||sq(point.x-x,point.z-z)<.87**2)continue
        const route=find(x,z,point.x,point.z,free)
        if(route){
          q.diversion={route,end:point.time,yaw:q.slot?.actor.mesh.rotation.y??q.yaw,
            pace:q.speed,waiting:0}
        }
        break
      }
      q.rejoin=0
      if(!q.diversion){
        if(!stuck)return false
        // If the entire pavement is impassable, turn away from the
        // blockage instead of stepping off a high kerb into a live lane.
        turnBack(q)
        q.x=x;q.z=z;q.speed=q.sway=q.stalled=q.blocked=0
        q.yaw+=Math.PI
        q.probe=.91
        q.bypassing=true
        return true
      }
      q.stalled=0
    }
    const path=q.diversion
    q.time=q.last
    q.bypassing=true
    q.sway=q.wait=q.sign=0
    let next=path.route.at(-1)
    let d=Math.hypot(next.x-x,next.z-z)
    if(d<.028&&path.route.length>1){
      path.route.pop()
      next=path.route.at(-1)
      d=Math.hypot(next.x-x,next.z-z)
    }
    const yaw=atan2(next.x-x,next.z-z)
    const turn=angle(path.yaw,yaw,1)-path.yaw
    path.yaw+=clamp(turn,-dt*6.4,dt*6.4)
    q.yaw=path.yaw
    q.dx=sin(yaw);q.dz=cos(yaw)
    const target=min(1.57,q.pace*1.16)*smooth((1.96-abs(turn))/1.48)
    path.pace+=clamp(target-path.pace,-dt*5.7,dt*3.42)
    const stride=min(d,dt*path.pace*smooth((2.11-abs(turn))/1.34))
    const u=x+stride*q.dx,v=z+stride*q.dz
    const closing=(other,r)=>{
      const gap=distance(u,v,other)
      return gap<r*r&&gap<distance(x,z,other)
    }
    // Keep a few centimetres of tolerance between the planner and the
    // step test. Cutting a tangent by a millimetre must never strand feet.
    let blocked=!clear(u,v,.546)||!watch.stationary(u,v,.347)||!pass(q,u,v)||foot&&closing(foot,.607)
    // Two diverted walkers meeting head-on mustn't both sidestep in
    // unison. The one yielding replans first. The other holds their
    // shoulder for a moment and lets the manoeuvre finish.
    let patience=.41+.033*q.tag
    if(!blocked)for(const a of near)if(a!==q&&closing(a,.517)){
      patience=a.diversion&&a.dx*q.dx+a.dz*q.dz<-.37?(q.id>a.id?.112:.581):.151
      blocked=true;break
    }
    if(!blocked)for(const c of crossings)if(c.actor.active&&closing(c.actor.position,.529)){blocked=true;break}
    q.x=blocked?x:u;q.z=blocked?z:v
    q.speed=blocked?0:stride/dt
    if(blocked){
      path.pace=0
      path.waiting+=dt
      q.blocked+=dt
      if(path.waiting>patience){
        q.diversion=null;q.probe=0;q.stalled=1
      }
    }else{
      path.waiting=0
      q.blocked=max(0,q.blocked-stride)
      if(path.route.length===1&&d-stride<.026){
        q.time=path.end
        reset(q)
        q.bypassing=true
      }
    }
    return true
  }
  return {begin,step,reset}
}
