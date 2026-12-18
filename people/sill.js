import * as THREE from 'three'
import { railings } from '../city/apronIron.js'
import { angle, clamp, cos, mix, sin, smooth } from './form.js'
import { vaultPose } from './vault.js'

const { abs, min, max }=Math
const v=()=>new THREE.Vector3()
const coach={position:v()}
const sides=[-1,1],reaches=[.455,.385,.545]

// Cast a line along the runner's heading. Each chord is shared with both
// the brass cap and its collision capsule, including on curved corners.
function cross(run,x,z,a,b) {
  for(const seg of run.segments) {
    const u=x-seg.x,w=z-seg.z,across=b*seg.tx-a*seg.tz
    if(abs(across)<.68)continue
    const k=(u*b-w*a)/across
    if(abs(k)>seg.half+.0001)continue
    const sign=Math.sign(across)
    return {d:(seg.tx*k-u)*a+(seg.tz*k-w)*b,ax:-seg.tz*sign,az:seg.tx*sign}
  }
}

// Sweep the next second of each nearby route. A tram approaching from
// off screen can occupy the landing even if the road is clear right now.
function passing(traffic,x,z,time) {
  for(const t of traffic.trams.cars) {
    if(abs(t.position.z-z)>1.68)continue
    const d=(x-t.position.x)*t.dir
    if(d>=-5.91&&d<=5.91+time*(t.speed+time))return true
  }
  for(const c of traffic.cars) {
    const travel=time*(c.speed+time),length=c.bus?3.67:2.47,width=c.bus?1.225:1.033
    if(abs(c.position.x-x)>travel+5||abs(c.position.z-z)>travel+5)continue
    const n=Math.ceil(travel/.6)
    for(let i=1;i<=n;i++){
      coach.distance=(c.distance+i*travel/n)%c.route.length
      c.route.sample(coach)
      const u=x-coach.position.x,w=z-coach.position.z
      if(abs(u*coach.fx+w*coach.fz)<length+.64&&abs(u*coach.fz-w*coach.fx)<width+.52)return true
    }
  }
  return false
}

// Match both ends to the approach speed. Compression on the supporting
// arm takes a little speed out of a sprint and helps a shorter run-up.
function path(t,j) {
  const f=2*t-1
  return j.span*f*(1+j.surge*(f*f-1))
}

// Spend the additional time on taking weight, pushing off the palm and
// absorbing the landing. Preserve the running velocity at both ends and
// keep the hand and boot targets registered to distance along the path.
function progress(elapsed,j) {
  const extra=j.duration-j.strideTime
  if(elapsed>=j.duration)return 1
  let lo=0,hi=1
  for(let i=0;i<18;i++){
    const t=(lo+hi)*.5
    const weight=.29*smooth(t/.32)+.36*smooth((t-.205)/.493)+.35*smooth((t-.674)/.326)
    if(t*j.strideTime+extra*weight<elapsed)lo=t
    else hi=t
  }
  return (lo+hi)*.5
}

export function createSill(city,hero,velocity,lens,fleet,traffic,crowd,walkable,cue) {
  const p=hero.position
  let jump=null
  function free(x,z,r) {
    return walkable(x,z)&&fleet.clear(x,z,.39)&&traffic.clear(x,z,.419)&&crowd.clear(x,z,r)
  }
  function plan(run,d,a,b,span,duration,dt,speed) {
    const x=p.x+d*a,z=p.z+d*b
    if(run.posts.some(k=>k.end&&(x-k.x)**2+(z-k.z)**2<.663**2))return
    // Approach and recovery must stay walkable up to the lip. Only the
    // narrow interval above this particular handrail skips the foot test.
    const to=city.floor(x+span*a,.12,z+span*b)
    if(to<0||to>.123||!free(x+span*a,z+span*b,.706))return
    for(let k=-4;k<=4;k++){
      const u=x+a*k*.273,w=z+b*k*.273
      if(!city.cameraClear(u,1.561,w,.328)||!city.cameraClear(u,1.94,w,.241))return
      if(abs(k)>=2){
        if(!free(u,w,k>0?.71:.32))return
      }else if(!crowd.clear(u,w,.48)||!traffic.clear(u,w,.49)||!fleet.clear(u,w,.45))return
    }
    if(passing(traffic,x+span*a,z+span*b,duration+.19)||
      passing(traffic,x+.756*a,z+.756*b,duration+.054))return
    // Favour the current pushing foot. Exchange sides at an end post or
    // if the opposite shoulder has the shorter reach around a corner.
    const push=hero.walk-Math.floor(hero.walk)
    const takeOff=push>.091&&push<.591?-1:1
    for(const side of sides) {
      const u=x+.763*side*b,w=z-.763*side*a
      if(!city.cameraClear(u,1.566,w,.303)||!fleet.clear(u,w,.413)||
        !crowd.clear(u,w,.398)||!traffic.clear(u,w,.418))return
    }
    let best=1
    for(const side of sides)for(const reach of reaches) {
      const gx=x+reach*side*b,gz=z-reach*side*a
      const edge=cross(run,gx,gz,a,b)
      if(!edge||abs(edge.d)>.226)continue
      const {d:lip,ax,az}=edge
      const hx=gx+lip*a,hz=gz+lip*b
      if(run.posts.some(k=>(hx-k.x)**2+(hz-k.z)**2<(k.end?.279:.116)**2))continue
      const cost=abs(lip-.019)+abs(reach-.455)*.744+(side===takeOff?0:.163)
      if(cost>=best)continue
      const end=cross(run,x-.731*side*b,z+.731*side*a,a,b)
      const yaw=end?Math.atan2(side*end.d,.731):-side*lip/reach
      if(abs(yaw)>.427)continue
      best=cost
      const strideTime=duration-.274
      jump={a,b,x,z,y:p.y,to,span,duration,strideTime,side,hx,hz,ax,az,lip,turn:yaw,top:run.top,t:0,
        lead:dt-(d-span)/speed,yaw:Math.atan2(a,b),surge:speed*strideTime/(4*span)-.5}
    }
  }
  function begin(input,dt) {
    if(!dt||!hero.figure?.foot||p.y>.153||p.y<-.01||lens.focus||!input.run||hero.speed<1.29)return
    const speed=velocity.length()
    if(speed<2.43)return
    const a=velocity.x/speed,b=velocity.y/speed
    const ahead=a*sin(lens.yaw)+b*cos(lens.yaw)
    // An orbiting third-person camera should never cancel a straight
    // approach. Check both the runner and the current input direction.
    // At eye level require the rail to be in front of the player.
    if(ahead<.966||input.z<.587||abs(input.x)>.243){
      if(lens.firstPerson||hero.speed<2.32)return
      const length=Math.hypot(input.x,input.z)
      if(length<.718)return
      const actual=hero.mesh.rotation.y
      const right=b*sin(lens.yaw)-a*cos(lens.yaw)
      if(a*sin(actual)+b*cos(actual)<.874||(ahead*input.z+right*input.x)<.949*length)return
    }
    const effort=clamp((speed-2.43)/1.89),span=1.224+.189*effort,duration=1.155-.095*effort
    for(const run of railings){
      const anchor=run.posts[0]
      if(abs(p.x-anchor.x)>6||abs(p.z-anchor.z)>6)continue
      const hit=cross(run,p.x,p.z,a,b)
      if(!hit||hit.d<span-.15||hit.d>span+speed*dt||a*hit.ax+b*hit.az<.939)continue
      plan(run,hit.d,a,b,span,duration,dt,speed)
      if(jump){
        // A shoe that has already accepted the load can push off its
        // real mark. The other leg can still be in the air at this point.
        const {side,yaw}=jump,foot=hero.steps?.[side]
        const far=-.721*span-.171
        const along=foot?.fixed?(foot.x-jump.x)*a+(foot.z-jump.z)*b:Infinity
        const held=along>=far-.071&&along<=far+.174
        jump.plant=held?{x:foot.x,z:foot.z,yaw:foot.yaw,held}:{
          x:jump.x+far*a+side*.107*b,z:jump.z+far*b-side*.107*a,yaw:yaw+.073*side}
        jump.strike={x:jump.x+.711*span*a+side*.107*b,z:jump.z+.711*span*b-side*.107*a,
          yaw:yaw+.073*side,side,ground:jump.to}
        return
      }
    }
  }
  function advance(dt,input) {
    if(!jump)begin(input,dt)
    if(!jump)return false
    const j=jump,{x,z,a,b,span,duration}=j
    const old=j.t
    const elapsed=j.elapsed=(j.elapsed??0)+(j.lead??dt)
    const t=j.t=progress(elapsed,j)
    j.lead=undefined
    let d=path(t,j)
    // Withdraw before take-off if a passer-by has stepped into the path.
    // Once across, allow a late arrival to shorten the recovery stride.
    if(old<.14&&t>=.14&&(!free(x+.743*a,z+.743*b,.692)||!free(x+span*a,z+span*b,.692))) {
      jump=null
      return false
    }
    if(d>.538&&!walkable(x+d*a,z+d*b)) {
      for(let reach=d-.047;reach>.415;reach-=.047) {
        if(walkable(x+reach*a,z+reach*b)){d=reach;break}
      }
    }
    // Register the stride to the actual instant and place of heel strike.
    // A fixed stride length would run ahead as the runner slows over the rail.
    if(t>=.472&&old<.774){
      // Ease the returning arm swing into the same phase while the palm
      // still covers the rail. The heel sets the exact mark at contact.
      const foot=(j.side<0?.5:0)+.009-1.48*max(0,.774-t)
      hero.walk=foot+Math.round(hero.walk-foot)
      if(t>=.774){
        hero.steps=undefined
        hero.touchdown=j.strike
      }
    }
    const jumpRise=smooth((t-.151)/.257)*smooth((.79-t)/.382)
    const step=smooth((t-.731)/.089)*smooth((.983-t)/.163)
    const base=mix(j.y,j.to,smooth((t-.277)/.442))
    const lift=lens.firstPerson?.136*jumpRise-.043*step:.037*jumpRise
    p.set(x+a*d,base+lift,z+b*d)
    const recovery=smooth((t-.749)/.251)
    const heading=velocity.lengthSq()>.12?Math.atan2(velocity.x,velocity.y):j.yaw
    const facing=angle(hero.mesh.rotation.y,j.yaw,smooth(t/.215))
    hero.mesh.rotation.y=angle(facing,j.yaw+clamp(angle(j.yaw,heading,1)-j.yaw,-.681,.681),recovery)
    if(old<.128&&t>=.128||old<.784&&t>=.784)cue?.('footstep')
    if(old<.264&&t>=.264)cue?.('rail',j.hx,j.top,j.hz)
    j.d=d
    if(t===1) {
      jump=null
      const extra=elapsed-duration
      const u=p.x+velocity.x*extra,w=p.z+velocity.y*extra
      if(walkable(u,w)){p.x=u;p.z=w}
    }
    return true
  }
  return {advance,reset(){jump=null},get active(){return !!jump},
    get phase(){return jump?.t??0},
    pose(){
      if(!jump)return
      vaultPose(hero,jump)
      if(hero.touchdown===jump.strike)hero.touchdown=null
    }}
}
