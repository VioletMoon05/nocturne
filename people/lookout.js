import { abs, angle, atan2, clamp, cos, damp, max, min, mix, sin, smooth } from './form.js'

// Look ahead along the car's path, including a reversing tail or a loose
// motor coasting after contact. Keep the forecast short on a tight lock.
// Retain stopped vehicles as obstacles, never as a continuing alarm.
const samples=9, period=.14
const square=(x,z)=>x*x+z*z
const delta=(a,b)=>atan2(sin(b-a),cos(b-a))
const room=(p,x,z)=>{
  const u=x-p.x,v=z-p.z
  return max(abs(u*p.b-v*p.a)-(p.width??1.031),abs(u*p.a+v*p.b)-(p.length??2.483))
}

function predict(track,car,driven) {
  const drift=car.coast
  const v=driven?car.speed:0
  const speed=drift?Math.hypot(drift.x,drift.z):abs(v)
  if(track[0]?.width)track[0].width=track[0].length=undefined
  track.speed=speed
  track.reach=6+speed*samples*period
  track.count=speed>.05?samples:0
  track.alarm=driven?car.horn||0:0
  track.hit=driven&&car.impact?.clock<1.24?car.impact:null
  let {x,z}=car.position,yaw=car.yaw
  const tangent=driven?Math.tan(car.steer||0):0
  let ax=drift?.x,az=drift?.z,spin=drift?.spin||0
  const coast=(v,g)=>v-clamp(v,-g*period,g*period)
  for(let i=0;i<=track.count;i++) {
    const p=track[i]??(track[i]={})
    p.x=x;p.z=z;p.a=sin(yaw);p.b=cos(yaw)
    if(!track.count)break
    if(drift) {
      // A displaced car can roll much farther down the lane than it
      // skids broadside. Use the same two tyre axes as the chassis.
      const grip=clamp(((car.slipTime||0)-i*period)/.56)
      const oldSpin=spin
      spin=coast(spin,3.71-2.22*grip)
      const rotation=(oldSpin+spin)*.5*period
      const along=ax*p.a+az*p.b,cross=ax*p.b-az*p.a
      const u=coast(along,(car.occupied?3.85:1.68)+abs(along)*.107)
      const v=coast(cross,7.22-4.31*grip)
      const a=sin(yaw+.5*rotation),b=cos(yaw+.5*rotation)
      ax=u*a+v*b;az=u*b-v*a
      x+=ax*period;z+=az*period;yaw+=rotation
    }else{
      const k=tangent*clamp(1.36-i*.228)
      const slip=Math.atan(.5*k),turn=v*period*cos(slip)*k/3.063
      const heading=yaw+slip+.5*turn
      x+=sin(heading)*v*period;z+=cos(heading)*v*period
      yaw+=turn
    }
  }
}

// Let the head lead the shoulders. A near miss turns one forearm inward
// across the coat. The other arm can still hold a bag, tickets or a brolly.
function react(a,dt) {
  const r=a.warning
  if(!r||r.notice<.002)return
  const {bones,rig}=a,look=r.notice,flinch=r.brace
  const head=bones[rig.head],chest=bones[rig.chest]
  const desired=clamp(delta(a.mesh.rotation.y,r.bearing),-1.52,1.52)
  // Retain the near arm until the flinch is over, even when a glance
  // follows the car through the blind spot directly behind the actor.
  r.turn=mix(r.turn,desired,damp(12,dt))
  const turn=r.turn
  if(!r.side||flinch<.02)r.side=desired<0?-1:1
  const side=r.side
  const weight=.86+.139*cos(a.seed*1.517)
  const twist=r.bound?.04:.316
  chest.rotation.y=mix(chest.rotation.y,twist*turn,look)
  head.rotation.y=mix(head.rotation.y,.613*turn,look)
  head.rotation.x=mix(head.rotation.x,.107+.224*flinch+.033*sin(a.seed),look)
  head.rotation.z+=.11*side*flinch
  if(r.bound)return
  if(a.speech)a.speech*=1-smooth(look*1.43)
  chest.rotation.x+=flinch*(a.speed>.84?.211:-.114)*weight
  chest.rotation.z+=.125*side*flinch
  const full=a.style.item||a.promenade?.parcel
  const guard=full?-1:side
  for(const s of [-1,1]){
    if(full&&s>0)continue
    const arm=rig.arms[s]
    const upper=bones[arm.upper],lower=bones[arm.lower],hand=bones[arm.hand]
    const high=s===guard
    const t=max(flinch*weight,look*(a.promenade?.wait||0))
    if(t<.01)continue
    upper.rotation.x=mix(upper.rotation.x,high?-.49:-.094,t)
    upper.rotation.z=mix(upper.rotation.z,s*(high?.256:.196),t)
    upper.rotation.y=mix(upper.rotation.y,-s*.129,t)
    lower.rotation.x=mix(lower.rotation.x,high?-1.73:-.913,t)
    lower.rotation.y=mix(lower.rotation.y,-s*.314,t)
    lower.rotation.z=mix(lower.rotation.z,-s*(high?.536:.219),t)
    hand.rotation.x=mix(hand.rotation.x,-.098,t)
    hand.rotation.z=mix(hand.rotation.z,-s*.203,t)
  }
}

// Keep the previous prop and conversation controllers intact. Only a
// person who has actually noticed the car needs an additional pose.
function warn(a) {
  if(a.warning)return a.warning
  const pose=a.afterPose
  a.afterPose=(a,t,dt)=>{pose?.(a,t,dt);react(a,dt)}
  return a.warning={notice:0,brace:0,bearing:0,linger:0,turn:0,step:0,vx:0,vz:0}
}

export function createLookout(city,fleet) {
  const parked=new Map((fleet.cars||[]).map(c=>[c,{x:c.position.x,z:c.position.z,yaw:c.yaw,a:sin(c.yaw),b:cos(c.yaw)}]))
  const motors=[],locals=[],friends=[],standing=[],neighbours=[]
  let count=0,foot=null,paths,walks,fixed

  function bind(still,crossings,pavement){
    fixed=still;paths=crossings;walks=pavement
    for(const a of fixed) {
      const {x,z}=a.position
      // Staff behind counters can look toward the commotion but must
      // keep their hands on the utensils. Leave indoor scenes alone.
      if(a.style.seat||a.calling||abs(x)>178||
        max(abs(x-48*Math.round(x/48)),abs(z-48*Math.round(z/48)))<13)continue
      const bound=!!a.afterPose&&!a.passingRoomSq
      // A porch recess may be shallower than the walking radius. The
      // first step out and final step back can use the existing recess.
      if(!bound&&!city.canWalk(x,.12,z,.239))warn(a).alcove={x,z}
      friends.push({a,x,z,face:a.mesh.rotation.y,bound})
    }
  }

  // Nearby pedestrians, including those not facing the motor, hear a
  // short horn or scrape. Only a converging path calls for an evasive step.
  function scan(a,x,z,vx,vz,dt) {
    locals.length=0
    let look=0,brace=0,loom=0,yaw=0,blocked=false
    for(let i=0;i<count;i++){
      const track=motors[i],p=track[0],u=p.x-x,w=p.z-z
      if(max(abs(u),abs(w))>max(track.reach,track.hit?17:track.alarm?12:0))continue
      let alarm=0
      if(track.alarm>0)alarm=smooth((121-u*u-w*w)/100)*smooth(track.alarm/.32)
      const hit=track.hit
      if(hit) {
        const d=square(hit.x-x,hit.z-z)
        alarm=max(alarm,smooth((218-d)/185)*smooth((1.24-hit.clock)/.89)*clamp(.33+hit.power*.095))
      }
      const gap=room(p,x,z)
      let lowest=gap,entry=gap
      if(track.count) {
        for(let j=1;j<=track.count;j++){
          const t=period*j
          const guess=track[j]
          const d=min(room(guess,x,z),room(guess,x+vx*t,z+vz*t))
          lowest=min(lowest,d+.237*t)
          entry=min(entry,d)
        }
      }else if(gap<2.67) {
        for(let j=1;j<=4;j++)entry=min(entry,room(p,x+vx*.217*j,z+vz*.217*j))
      }
      const moving=smooth(track.speed/1.46)
      const danger=moving*smooth((.914-lowest)/.863)
      const attention=max(alarm,moving*smooth((1.96-lowest)/1.12))
      if(attention>look){
        look=attention
        yaw=atan2(u,w)
      }
      brace=max(brace,danger,alarm*(hit?.49:.208)*(1+.37*sin(7.37*a.seed)))
      loom=max(loom,danger)
      if(entry<(track.count?.789:.526))blocked=true
      if(entry<2.82||gap<5.8)locals.push(track)
    }
    let r=a.warning
    if(!r&&!blocked&&!look)return
    r??=warn(a)
    if(look>.012){
      if(r.notice<.022){r.turn=0;r.side=0}
      r.bearing=r.notice>.022?angle(r.bearing,yaw,damp(15,dt)):yaw
      r.linger=.31+.073*sin(a.seed)
    }else r.linger=max(0,r.linger-dt)
    const rate=loom>.3?16:8+4.1*cos(3.186*a.seed)
    r.notice=mix(r.notice,look,damp(look>r.notice?rate:r.linger?1.1:4.54,dt))
    r.brace=mix(r.brace,brace,damp(brace>r.brace?16:5.15,dt))
    if(look>.19||r.notice>.12){a.greeting=0;a.gesture=0}
    r.loom=loom
    r.blocked=blocked
    return r
  }

  // Stepping round a fender is preferable to stepping off the kerb.
  // Probe short arcs on solid pavement. Never cut across the tram lines
  // or through another pedestrian to make the manoeuvre.
  function localSpace(a,x,z) {
    neighbours.length=0
    const include=(px,pz,r)=>{
      if(abs(x-px)<3.75&&abs(z-pz)<3.75)neighbours.push(px,pz,min(r,square(x-px,z-pz)))
    }
    if(foot)include(foot.x,foot.z,.351)
    const bits=walks.barriers
    for(let i=0;i<bits.length;i+=2)include(bits[i],bits[i+1],.207)
    for(const b of fixed)if(b!==a)include(b.position.x,b.position.z,b.passingRoomSq??.295)
    for(const {actor:b} of paths)if(b.active&&b!==a)include(b.position.x,b.position.z,.29)
    for(const {actor:b,q} of walks.slots)if(q&&b!==a)include(q.x,q.z,.292)
  }
  function free(a,x,z){
    const y=city.floor(x,.12,z)
    const h=a.warning.alcove
    const radius=h?min(.239,.142+square(x-h.x,z-h.z)*.651):.239
    // On a banked tunnel the road itself can be higher than the curb at
    // its entrance. Use the marked side of the gallery to side-step.
    const line=a.promenade?.underpass&&a.promenade.line
    if(line&&!line.footway(x,z))return false
    if(y<.086||y>(line ? .459 : .193)||!city.canWalk(x,line?y:.12,z,radius))return false
    for(let i=0;i<neighbours.length;i+=3)
      if(square(x-neighbours[i],z-neighbours[i+1])<neighbours[i+2])return false
    for(const p of standing)if(abs(x-p.x)<3.66&&abs(z-p.z)<3.66&&room(p,x,z)<.354)return false
    return true
  }
  function safe(x,z,prevX,prevZ){
    for(const c of locals){
      const gap=room(c[0],x,z)
      if(gap<.356&&gap<=room(c[0],prevX,prevZ))return false
    }
    return true
  }

  // Reconsider possible steps several times per second. Compare each
  // footpath with the moving wings at the time the two would meet, not
  // with an infinitely long lane behind or ahead of the car.
  function choose(r,a,x,z,ux,uz,pace,home) {
    const n=Math.hypot(ux,uz)
    if(n>.001){ux/=n;uz/=n}
    const speed=mix(max(1.1,pace),3.13+.22*sin(37.71*a.seed),r.loom)
    const length=min(2.93,speed*1.04)
    let highest=-Infinity,bx=0,bz=0
    // To get round a stopped car one sometimes has to walk sideways
    // first. Prefer the shorter shoulder unless it ends beyond the kerb.
    let skirt=0
    if(!home)for(const c of locals) {
      if(c.count)continue
      const p=c[0],u=p.x-x,w=p.z-z
      const side=u*uz-w*ux
      const reach=(p.width?p.width+.519:1.55)*abs(ux*p.a+uz*p.b)+(p.length?p.length+.521:3.004)*abs(ux*p.b-uz*p.a)
      if(abs(side)>reach||u*ux+w*uz<-.34||room(p,x+ux,z+uz)>.567)continue
      const k=side>0?-1:1
      const path=s=>city.floor(p.x+uz*s*reach,.12,p.z-ux*s*reach)>.086&&
        city.canWalk(p.x+uz*s*reach,.12,p.z-ux*s*reach,.241)
      skirt=path(k)||!path(-k)?k:-k
      break
    }
    for(let i=-1;i<16;i++){
      const ax=i<0?0:sin(i*Math.PI/8),az=i<0?0:cos(i*Math.PI/8)
      let reach=0
      if(i>=0)for(let s=.14;s<length+.2;s+=.217){
        const d=min(length,s),px=x+d*ax,pz=z+d*az
        if(!free(a,px,pz)||!safe(px,pz,x,z))break
        reach=d
        if(d===length)break
      }
      if(i>=0&&reach===0)continue
      const advance=ax*ux+az*uz
      const last=(ax*r.vx+az*r.vz)/speed
      let value=advance*min(1,reach)*1.09+.19*last-.081*abs(ax*uz-az*ux)
      if(home)value-=.19*max(0,reach-n)
      else if(skirt)value+=.744*min(reach,1)*skirt*(ax*uz-az*ux)
      for(const c of locals){
        const limit=c.count||samples
        let closest=10
        for(let j=1;j<=limit;j++){
          const d=min(reach,speed*period*j)
          const gap=room(c.count?c[j]:c[0],x+ax*d,z+az*d)
          closest=min(closest,gap)
          value-=.235*max(0,.634-gap)**2
        }
        value-=18*max(0,.393-closest)+2.81*max(0,(c.count?.903:.562)-closest)
      }
      if(value>highest){highest=value;bx=ax;bz=az}
    }
    r.vx=bx*speed;r.vz=bz*speed
    r.step=.097+.015*sin(a.seed)
  }

  function avoid(a,x,z,ux,uz,pace,dt,home=false) {
    const r=a.warning
    localSpace(a,x,z)
    r.step=max(0,r.step-dt)
    if(r.blocked&&!r.step)choose(r,a,x,z,ux,uz,pace,home)
    if(!r.blocked&&!r.step) {
      const d=Math.hypot(ux,uz),s=d?min(1.14,d/dt)/d:0
      r.vx=ux*s;r.vz=uz*s
    }
    const px=x+r.vx*dt,pz=z+r.vz*dt
    if(free(a,px,pz)&&safe(px,pz,x,z)) {
      r.x=px;r.z=pz
    }else{
      r.x=x;r.z=z;r.step=0
    }
  }
  function stand(a,x,z,face,dt,bound=false){
    const p=a.position
    let u=x-p.x,w=z-p.z
    if(!count&&!a.warning)return false
    const d=max(1,Math.hypot(u,w)/1.14)
    const r=scan(a,p.x,p.z,u/d,w/d,dt)
    if(!r)return false
    if(bound){r.bound=true;return false}
    const displaced=abs(u)+abs(w)>.001
    if(r.loom>.23)r.pause=.67+.18*sin(a.seed)
    else r.pause=max(0,(r.pause||0)-dt)
    const staying=r.blocked||r.step>0
    if((staying||displaced&&!r.pause)&&dt>0){
      // Retrace emergency steps round lamp posts and the jambs of the
      // shop recess, rather than trying to cut through them on the way back.
      const trail=r.trail??(r.trail=[])
      if(!staying&&trail.length) {
        while(trail.length&&square(p.x-trail.at(-2),p.z-trail.at(-1))<.000121)trail.length-=2
        if(trail.length){u=trail.at(-2)-p.x;w=trail.at(-1)-p.z}
      }
      avoid(a,p.x,p.z,u,w,0,dt,true)
      if(staying&&square(p.x-r.x,p.z-r.z)>.00001&&
         (!trail.length||square(p.x-trail.at(-2),p.z-trail.at(-1))>.011)){
        if(trail.length>=128)trail.splice(2,2)
        trail.push(p.x,p.z)
      }
      const dx=r.x-p.x,dz=r.z-p.z
      a.speed=Math.hypot(dx,dz)/dt
      p.set(r.x,city.floor(r.x,.12,r.z),r.z)
      if(a.speed>.117){
        // A short sidestep can change direction twice, especially when
        // two guests share a recess. Keep the body partly facing the
        // motor rather than pivoting a full turn on two quick footfalls.
        const step=clamp(delta(face,atan2(dx,dz)),-1.372,1.372)
        const glance=clamp(delta(face,r.bearing),-1.34,1.34)
        face+=mix(step,glance,.619*r.notice)
      }
    }else a.speed=0
    if(a.speed<.117&&r.notice>.01)face+=clamp(delta(face,r.bearing),-1.34,1.34)*r.notice
    if(r.notice>.006||displaced||staying)r.facing=true
    if(r.facing){
      const arc=dt*(2.53+1.56*r.brace)
      a.mesh.rotation.y+=clamp(delta(a.mesh.rotation.y,face)*damp(a.speed>.2?7.7:5.1,dt),-arc,arc)
      if(!staying&&!displaced&&r.notice<.006&&abs(delta(a.mesh.rotation.y,face))<.004){
        a.mesh.rotation.y=face
        r.facing=false
        if(r.trail)r.trail.length=0
      }
    }
    return staying||displaced
  }

  function walk(q,dt) {
    const a=q.slot?.actor
    if(!a||(!count&&!a.warning))return
    const warm=q.warm&&dt>0
    const x=warm?q.oldX:q.x,z=warm?q.oldZ:q.z
    const ux=warm?(q.x-x)/dt:q.speed*q.dx,uz=warm?(q.z-z)/dt:q.speed*q.dz
    const r=scan(a,x,z,ux,uz,dt)
    if(!r||!r.blocked&&!r.step)return
    // Let the accepted pavement route carry the walker around a stopped
    // vehicle. A moving vehicle can still force an emergency step.
    if(q.bypassing&&!locals.some(track=>track.count)){
      r.step=r.vx=r.vz=0
      return
    }
    if(!warm){
      // When a block enters the active radius, initialise its cast on
      // the nearest free stretch if a car has been left on their line.
      if(!safe(x,z,x,z)){
        localSpace(a,x,z)
        for(let i=1;i<=16;i++)for(let j=0;j<16;j++){
          const px=x+i*.21*sin(j*Math.PI/8),pz=z+i*.21*cos(j*Math.PI/8)
          if(free(a,px,pz)&&safe(px,pz,px,pz)){q.x=px;q.z=pz;return}
        }
      }
      return
    }
    avoid(a,x,z,q.dx,q.dz,q.pace,dt)
    q.x=r.x;q.z=r.z
    const dx=q.x-x,dz=q.z-z
    q.speed=Math.hypot(dx,dz)/dt
    if(q.speed>.09)q.yaw=atan2(dx,dz)
    q.sway=clamp((q.x-q.tx)*q.dz-(q.z-q.tz)*q.dx,-2.9,2.9)
    if((q.tx-q.x)*q.dx+(q.tz-q.z)*q.dz>.131)q.time=q.last
  }

  // Reserve the swept wing from the first step towards the handle.
  // Keep a separate quiet obstacle for each opening. The original car
  // footprint still guards the front and rear wings behind it.
  function panel(c,side,opening){
    const track=motors[count]??(motors[count]=[])
    count++
    const p=track[0]??(track[0]={}),half=(c.variant%2?.416:.577)
    track.count=track.speed=track.alarm=0
    track.hit=null
    track.reach=4
    p.width=.069+half*sin(opening*1.31)
    p.length=.111+half
    p.a=sin(c.yaw);p.b=cos(c.yaw)
    const x=side*(.777+p.width),z=.492-half
    p.x=c.position.x+x*p.b+z*p.a
    p.z=c.position.z+z*p.b-x*p.a
  }
  function start(dt,eye,player,car,transfer) {
    count=0
    standing.length=0
    foot=!car&&player.y<2.64&&player.y> -1.9?player:null
    for(const c of fleet.cars||[]){
      const origin=parked.get(c)
      if(c!==car&&!c.coast&&origin&&origin.x===c.position.x&&origin.z===c.position.z&&origin.yaw===c.yaw){standing.push(origin);continue}
      const track=motors[count]??(motors[count]=[])
      predict(track,c,c===car)
      count++
    }
    if(transfer){
      const {c,s,aperture,opposite,far}=transfer
      panel(c,s,aperture)
      if(opposite)panel(c,1,far)
    }
    for(const f of friends)if(!f.a.distress)stand(f.a,f.x,f.z,f.face,dt,f.bound)
  }
  // The track reservation must not lead to a stationary car left
  // halfway across the street, or a motor about to pass the near kerb.
  function opening(q){
    for(let i=0;i<count;i++){
      const c=motors[i],p=c[0]
      if(!c.count){
        if(abs(q.x-p.x)<1.47*abs(p.b)+2.9*abs(p.a)&&abs(p.z-24)<10.49)return false
      }else{
        for(let j=0;j<=c.count;j++)
          if(room(c[j],q.x,q.z+q.dir*q.speed*j*period)<.894)return false
      }
    }
    return true
  }
  function crossing(q,dt) {
    const a=q.actor
    if(a.position.x!==q.x)warn(a)
    if(!count&&!a.warning)return
    const r=scan(a,a.position.x,q.z,0,q.dir*q.speed,dt)
    if(r)r.step=0
  }
  // Emergency routes need the same door clearance as a normal passer-by.
  function wing(x,z,r){
    for(let i=0;i<count;i++){
      const leaf=motors[i][0]
      if(leaf.width&&room(leaf,x,z)<r)return false
    }
    return true
  }
  function stationary(x,z,r){
    for(let i=0;i<count;i++){
      const track=motors[i]
      if(!track.count&&room(track[0],x,z)<r)return false
    }
    return true
  }
  return {bind,start,stand,walk,opening,crossing,wing,stationary}
}
