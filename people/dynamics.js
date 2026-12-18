import { abs, clamp, cos, damp, max, min, mix, sin } from './form.js'
import { wheelRadius } from './coach.js'

// Masses in kg, with the light roadster at one end and the post motor at
// the other. The longitudinal and transverse mass distribution gives a
// yaw radius of gyration close to 1.46 m on this 3.063 m wheelbase.
const masses=[1570,1810,1320,2050]
const wheelbase=3.063
const silent=()=>{}
const approach=(v,target,limit)=>v+clamp(target-v,-limit,limit)

export function park(car) {
  car.mass=masses[car.variant]??masses[0]
  car.inertia=car.mass*2.14
  car.vx=car.vz=car.spin=car.slide=car.lateral=car.slipTime=car.restTime=car.pitchLoad=0
  car.loadTime=car.loadSide=0
  car.coast=car.lastContact=null
}

function steer(c,hand,speed,dt) {
  // Ease off the rack faster than applying it. A parking manoeuvre
  // still reaches full lock, but the same key tap at speed stays small.
  const push=4.02+1.26/(1+.048*speed*speed)
  const rate=hand*c.rack<0?13.7:abs(hand)<abs(c.rack)?13.11:push
  let u=mix(c.rack,hand,damp(rate,dt))
  if(hand*c.rack<0&&u*hand>=0)u=0
  if(!hand&&abs(u)<.00001)u=0
  c.rack=u
  const lock=.713/Math.sqrt(1+(speed/7.45)**4)
  c.steer=Math.atan(lock*u*(.646+.354*u*u))
}

function tyres(c,dt,input) {
  const wear=clamp((c.damage-.04)/1.72)
  const old=c.steer
  const throttle=input?clamp(input.z,-1,1):0
  const braking=!!input?.brake
  if(input)steer(c,-clamp(input.x,-1,1),abs(c.speed),dt)
  const tangent=Math.tan((old+c.steer)*.5)
  const slip=Math.atan(.5*tangent)
  const a=sin(c.yaw+slip),b=cos(c.yaw+slip)
  const v=c.vx*a+c.vz*b,side=c.vx*b-c.vz*a
  const reversing=v*throttle<-.13
  c.braking=!input||braking||reversing
  // A bent front end reduces available power and increases rolling
  // resistance. Even a badly crumpled motor can pull away in reverse.
  const load=v>0&&!braking&&!reversing?c.rack*c.rack*clamp((v-3)/7):0
  const power=(throttle>0?5.68:3.61)*(1-wear*.446)
  // A sustained bumper push loads the clutch. Preserve torque at
  // walking pace and release it immediately when backing away.
  c.loadTime=max(0,c.loadTime-dt)
  const shove=c.loadTime&&throttle*c.loadSide>0
  const drive=shove?min(power,5.94/max(1,abs(v))):power
  const acceleration=throttle*(reversing?9.13:drive*(1-.775*load))
  const drag=input?.brake?13.8-1.73*wear:
    input ? .456+.0086*v*v+wear*(.19+.009*v*v)+.153*load*max(0,v-6) :
    (c.occupied?3.85:1.68)+abs(v)*.107
  const thrust=braking?0:acceleration*dt
  const next=approach(v+clamp(thrust,min(0,-6.51-v),max(0,22.85-v)),0,drag*dt)

  // The tyres seek a bicycle-model turn. Bound both the change of heading
  // and the sideways force, so an impulse leaves a real travelling skid.
  c.slipTime=max(0,c.slipTime-dt)
  const loose=clamp(c.slipTime/.56)
  const grip=(input?13.53:7.73)*(1-.24*wear)*(1-.61*loose)*(braking?.69:1)
  const yawRate=next*cos(slip)*tangent/wheelbase
  const torque=(input?7.9:4.1)*(1-.21*wear)*(1-(input?.81:.62)*loose)
  const before=c.spin
  c.spin=approach(before,yawRate,torque*dt)
  const turn=(before+c.spin)*.5*dt
  const cross=approach(side,next*sin(.5*turn),grip*dt)
  const along=next*cos(.5*turn)
  c.vx=a*along+b*cross
  c.vz=b*along-a*cross
  c.lateral=(cross-side)/dt
  c.pitchLoad=clamp((v-next)/dt,-8,13)
  const skid=clamp((abs(side)+abs(c.spin-yawRate)*1.35-.46)/4.8)
  const lock=braking?.76*clamp((abs(v)-3)/8):0
  c.slide=max(skid,lock,c.slide*Math.exp(-dt*4.6))
}

function kick(c,hit,sign,power,energy,other) {
  const nx=sign*hit.nx,nz=sign*hit.nz
  const a=sin(c.yaw),b=cos(c.yaw)
  const shock=clamp(energy/13,.08,1)
  c.shock=max(c.shock,shock)
  c.compression=clamp(c.compression-power*.06,-.96,.62)
  c.recoil=clamp((a*nx+b*nz)*shock,-1,1)
  c.sway=clamp((b*nx-a*nz)*shock,-1,1)
  c.slipTime=max(c.slipTime,.82*clamp((power-2.1)/12))
  c.slide=max(c.slide,.72*clamp((power-3)/11))
  c.bump=power>2.42?.36:.225
  c.lastContact=other
  c.impact={x:hit.x,z:hit.z,nx,nz,power,kind:hit.kind,clock:0}
}

// Two wings can touch the same bollard in a single frame. Resolve both
// constraints, but avoid doubling the dent or replaying a loud crash.
function recent(c,other,kind,power) {
  const h=c.impact
  if(!c.bump||c.lastContact!==other||!h||!other&&h.kind!==kind)return false
  return power<h.power+2.4||h.power>2.43&&h.clock<.14
}

export function createDynamics(cars,chassis,adopt,crash,stop) {
  const movers=[],probe={},hit={}
  let driver,traffic,cue,brush=0,elapsed=0
  function start(c) {
    c.bump=max(0,c.bump-elapsed)
    c.horn=max(0,(c.horn||0)-elapsed)
    c.distanceRoll=c.distanceTurn=0
    movers.push(c)
  }

  function wake(c) {
    if(c===driver||c.coast)return
    c.coast={x:c.vx,z:c.vz,spin:c.spin}
    c.braking=true
    start(c)
  }

  // Refine the instant of contact along the same time interval for ALL
  // cars. A queued taxi can be moving toward us before it leaves its lane.
  function move(dt) {
    for(const c of movers){
      c.position.x+=c.vx*dt
      c.position.z+=c.vz*dt
      c.yaw+=c.spin*dt
    }
  }
  function nearest(time) {
    let distance=0
    for(const c of movers) {
      const d=chassis.contact(c,c.position.x,c.position.z,c.yaw,traffic,probe,time)
      if(d>=distance)continue
      distance=d
      Object.assign(hit,probe)
      hit.car=c
    }
    return distance<0
  }

  function resolve(pass) {
    const {car:a,other,kind,x,z,nx,nz}=hit
    const ax=x-a.position.x,az=z-a.position.z
    const bx=other?x-hit.cx:0,bz=other?z-hit.cz:0
    let b=kind==='parked'&&!other.handoff?other:null
    const rail=kind==='tram',route=kind==='traffic'||kind==='bus'
    const vx=b?b.vx:rail?other.dir*other.speed:route&&other?sin(hit.yaw)*other.speed:0
    const vz=b?b.vz:route&&other?cos(hit.yaw)*other.speed:0
    const spin=b?b.spin:route&&other?other.spin||0:0
    const rx=a.vx+a.spin*az-vx-(other?spin*bz:0)
    const rz=a.vz-a.spin*ax-vz+(other?spin*bx:0)
    const power=max(0,-(rx*nx+rz*nz))
    const tangent=rx*nz-rz*nx
    if(kind==='traffic'&&other&&power>.12&&traffic.take) {
      b=adopt(other,traffic)
      if(b){
        b.position.x=hit.cx;b.position.z=hit.cz
        b.yaw=hit.yaw
        b.vx=vx;b.vz=vz;b.spin=spin
        hit.other=b
      }
    }
    if(b)wake(b)
    const ma=1/a.mass,mb=b?1/b.mass:0
    const ia=1/a.inertia,ib=b?1/b.inertia:0

    // Project out any residual overlap without adding bounce energy.
    const clearance=.00038+(pass>2?min(.009,-hit.distance*.58):0)
    const correction=(clearance-hit.distance)/(ma+mb)
    a.position.x+=nx*correction*ma
    a.position.z+=nz*correction*ma
    if(b){
      b.position.x-=nx*correction*mb
      b.position.z-=nz*correction*mb
    }
    if(power<=0)return

    // At each contact use the velocity of the actual point, including
    // yaw. The same normal impulse acts in opposite directions. Friction
    // opposes the remaining tangential motion and cannot reverse it.
    const an=az*nx-ax*nz,bn=b?bz*nx-bx*nz:0
    const at=az*nz+ax*nx-correction*ma,bt=b?bz*nz+bx*nx+correction*mb:0
    const rebound=(b?.138:.177)*clamp((power-.81)/3.61)
    // The tram runs on rails and the motorbus holds its route. Only
    // their forward motion can yield. Service brakes prevent a rear
    // shunt from launching either through a stop or into a queue.
    const moving=driver&&(rail||kind==='bus')&&other.speed>.1&&
      !(rail&&(other.boarded||other.wait>0))
    const along=moving?(nx*vx+nz*vz)/other.speed:0
    const across=moving?(nz*vx-nx*vz)/other.speed:0
    const pathInv=along>0?1/(rail?23800:8320):0
    const push=(1+rebound)*power/(ma+mb+an*an*ia+bn*bn*ib+pathInv*along*along)
    const slip=tangent-correction*(a.spin*ma+spin*mb)+(an*at*ia+bn*bt*ib+pathInv*along*across)*push
    const grip=push*(b?.138:.273)
    const rub=clamp(-slip/(ma+mb+at*at*ia+bt*bt*ib+pathInv*across*across),-grip,grip)
    const jx=nx*push+nz*rub,jz=nz*push-nx*rub
    const speed=Math.hypot(a.vx,a.vz)
    a.vx+=jx*ma;a.vz+=jz*ma
    a.spin+=(push*an+rub*at)*ia
    if(b){
      b.vx-=jx*mb;b.vz-=jz*mb
      b.spin-=(push*bn+rub*bt)*ib
    }else if(pathInv){
      const transfer=max(0,(along*push+across*rub)*pathInv)
      other.speed=max(0,other.speed-transfer)
      if(!rail){
        other.vx=other.fx*other.speed;other.vz=other.fz*other.speed
        if(transfer>.1)other.stop=.31
      }
    }
    if(b&&power<.92&&(a===driver||b===driver)){
      const side=(a===driver?-1:1)*(sin(driver.yaw)*nx+cos(driver.yaw)*nz)
      if(abs(side)>.5){driver.loadTime=.106;driver.loadSide=side}
    }
    const energy=max(power,min(abs(tangent)*.28,3.4))
    if(energy<.94||recent(a,b,kind,power)||b&&recent(b,a,kind,power))return
    hit.impulse=push;hit.tangent=tangent
    kick(a,hit,1,power,energy,b)
    if((kind==='post'||kind==='fixture')&&chassis.strike){
      hit.power=power
      const object=chassis.strike(hit)
      if(object){
        a.impact.fixture=object
        cue(object+'Hit',x,1.11,z,clamp(.19+power*.089+abs(tangent)*.013,.21,1))
      }
    }
    if(b)kick(b,hit,-1,power,energy,a)
    if(power>2.43||abs(tangent)>6.4)crash(a,hit,power,speed,cue,b)
    else cue('bump',x,.59,z)
  }

  function sweep(step,end) {
    let left=step
    // A tight queue shares force across multiple pairs. A free step
    // exits after its first query. Extra visits only resolve a pile-up.
    for(let pass=0;pass<min(52,12+movers.length*8);pass++){
      if(left>0)move(left)
      if(!nearest(end))return
      if(left>0&&hit.distance<-.002&&pass<4){
        let low=0,high=left,t=left
        for(let k=0;k<6;k++){
          const mid=(low+high)*.5
          move(mid-t)
          t=mid
          if(nearest(end-(left-t)/elapsed))high=t
          else low=t
        }
        move(high-t)
        if(!nearest(end-(left-high)/elapsed)){
          move(left-high)
          return
        }
        left-=high
      }else left=0
      resolve(pass)
    }
  }

  function strike(c,crowd,dt,sound,ai=false) {
    if(!crowd?.strike)return
    const event=crowd.strike(c,c.vx,c.vz,dt)
    if(!event?.count)return
    if(brush<=0){
      sound('brush',event.x,.65,event.z)
      brush=.24
    }
    if(ai){
      c.fright=.55+.7*event.power
      c.stop=c.fright
      return
    }
    // A glancing contact checks the speed slightly. The car keeps its
    // travel and can steer clear while the crowd handles the reaction.
    const loss=min(.135,68*event.count/(c.mass+68*event.count))
    const dx=-loss*c.vx,dz=-loss*c.vz
    c.vx+=dx;c.vz+=dz
    c.spin+=((event.z-c.position.z)*dx-(event.x-c.position.x)*dz)*c.mass/c.inertia
    c.compression-=.12*event.power
  }
  function simulate(dt,active,input,street,sound,crowd) {
    if(dt<=0)return
    driver=active
    traffic=street
    cue=sound||silent
    elapsed=dt
    movers.length=0
    if(driver) {
      const c=driver
      // Scripted drives and garage handoffs can set a new forward speed.
      if(abs(c.speed-c.vx*sin(c.yaw)-c.vz*cos(c.yaw))>.001){
        c.vx=sin(c.yaw)*c.speed;c.vz=cos(c.yaw)*c.speed
      }
      c.coast=null
      start(c)
    }
    for(const c of cars)if(c!==driver&&c.coast&&!c.handoff)start(c)
    if(!movers.length)return
    let rate=112
    for(const c of movers)rate=max(rate,(Math.hypot(c.vx,c.vz)+2.55*abs(c.spin))/.141)
    const n=Math.ceil(rate*dt),step=dt/n
    for(let i=0;i<n;i++) {
      for(const c of movers)tyres(c,step,c===driver?input:null)
      sweep(step,(i+1)/n)
      for(const c of movers) {
        const v=c.vx*sin(c.yaw)+c.vz*cos(c.yaw)
        if(abs(c.vx)+abs(c.vz)+abs(c.spin)>.046)strike(c,crowd,step,cue)
        c.speed=c.vx*sin(c.yaw)+c.vz*cos(c.yaw)
        c.distanceRoll+=v*step
        c.distanceTurn+=c.spin*step
      }
    }
    for(const c of movers){
      c.root.rotation.y=c.yaw
      c.steering.rotation.z=-c.steer*2.47
      for(const w of c.wheels) {
        if(w.h>0)w.axle.rotation.y=c.steer
        const travel=c.distanceRoll-w.s*.811*c.distanceTurn
        w.tire.rotateX(w.s*travel/wheelRadius)
      }
      chassis.settle(c,dt,(c.pitchLoad||0)*.036,false,cue)
      if(c===driver)continue
      const coast=c.coast
      coast.x=c.vx;coast.z=c.vz;coast.spin=c.spin
      if(Math.hypot(c.vx,c.vz)<.047&&abs(c.spin)<.045&&c.shock<.04)c.restTime+=dt
      else c.restTime=0
      if(c.restTime>.094)stop(c)
    }
  }
  function tick(dt,active,street,sound,crowd,live) {
    brush=max(0,brush-dt)
    if(live&&crowd?.strike)for(const c of street?.cars??[]){
      if(c.nearHero&&c.speed>.08&&!c.fright)strike(c,crowd,dt,sound||silent,true)
    }
    // During free driving all loose cars step jointly with the player.
    // On foot and during handoffs they continue moving on their own.
    if(!active||active.handoff||!live)simulate(dt,null,null,street,sound,live?crowd:null)
  }
  return {drive:simulate,tick,reset(){movers.length=0;driver=traffic=cue=null;brush=0;chassis.restoreStreet?.()}}
}
