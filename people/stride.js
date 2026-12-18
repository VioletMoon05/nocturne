import { stepHeight, seatShoe, onStone } from './galleryStep.js'
import * as THREE from 'three'
import { passage,settle,reach,shoeProfile,nearby,clearShoe } from './gait.js'
import { abs, clamp, cos, damp, max, min, mix, sin, smooth, sqrt, TAU } from './form.js'

const sides=[-1,1]
const soles=new WeakMap()
const v=()=>new THREE.Vector3()
const down=v().set(0,-1,0),across=v().set(1,0,0),up=v().set(0,1,0)
const direction=v(),bend=v(),pole=v()
const high=new THREE.Quaternion(),low=new THREE.Quaternion(),inverse=new THREE.Quaternion()

// Sample the profile of each actual shoe after its costume is fitted.
// Integrating support height over pitch gives the horizontal travel of
// the ankle on a planted heel or toe, even with an asymmetric high heel.
function outlines(actor) {
  const geo=actor.close
  if(soles.has(geo))return soles.get(geo)
  const {skinIndex,position}=geo.attributes
  const info={}
  for(const side of sides) {
    const sole=actor.rig.legs[side].foot
    const profile=[]
    for(let i=0;i<position.count;i++) {
      if(skinIndex.getX(i)!==sole||position.getY(i)>.122)continue
      profile.push(.087-position.getY(i),position.getZ(i))
    }
    const lift=new Float32Array(151),rock=new Float32Array(151)
    for(let i=0;i<151;i++) {
      const a=i*.01-.3,c=cos(a),s=sin(a)
      let y=0
      for(let k=0;k<profile.length;k+=2)y=max(y,c*profile[k]+s*profile[k+1])
      lift[i]=y+.00049
      if(i)rock[i]=rock[i-1]+.005*(lift[i]+lift[i-1])
    }
    const neutral=rock[30]
    for(let i=0;i<rock.length;i++)rock[i]-=neutral
    info[side]={lift,rock}
  }
  soles.set(geo,info)
  return info
}

function measure(actor) {
  const foot=()=>({start:v(),end:v(),rotation:new THREE.Quaternion(),fixed:false})
  return {1:foot(),'-1':foot(),geo:actor.close,support:outlines(actor)}
}

function swing(leg,ids,bones,hip,side) {
  const d=direction.subVectors(leg.end,leg.start).length()
  direction.multiplyScalar(1/d)
  const along=(.426**2-.421**2+d*d)/(2*d)
  const height=sqrt(max(.00001,.426**2-along**2))
  pole.set(side*.098,0,1)
  pole.addScaledVector(direction,-pole.dot(direction)).normalize()
  bend.copy(leg.start).addScaledVector(direction,along).addScaledVector(pole,height)
  high.setFromUnitVectors(down,direction.subVectors(bend,leg.start).normalize())
  low.setFromUnitVectors(down,direction.subVectors(leg.end,bend).normalize())
  bones[ids.hip].quaternion.multiplyQuaternions(inverse.copy(hip.quaternion).invert(),high)
  bones[ids.knee].quaternion.multiplyQuaternions(inverse.copy(high).invert(),low)
  bones[ids.foot].quaternion.multiplyQuaternions(inverse.copy(low).invert(),leg.rotation)
}

// Keep the inside of the brogues apart when the supporting knee turns
// under a passing leg. The four stations follow the heel, instep, ball
// and tip, including the measured outward sweep of the toe.
const along=[-.044,.021,.087,.153], out=[.002,.012,.027,.034]
function sole(step,side) {
  const shoe=step.sole??=[v(),v(),v(),v()]
  for(let i=0;i<4;i++)shoe[i].set(side*out[i],-.035,along[i]).applyQuaternion(step.rotation).add(step.end)
  return shoe
}
function separate(steps) {
  const a=steps[1],b=steps[-1]
  if(abs(a.end.z-b.end.z)>.394||a.end.x-b.end.x>.454)return
  const l=sole(a,1),r=sole(b,-1)
  let shift=0
  for(const p of l)for(const q of r){
    const dx=p.x-q.x
    const h=((p.y-q.y)/.196)**2+((p.z-q.z)/.211)**2
    if(h>=1||dx>.146)continue
    const margin=.13*Math.sqrt(1-h)
    const factor=(1-smooth((h-.52)/.48))*smooth((dx+.193)/.204)
    shift=max(shift,min(.165,margin-dx)*factor)
  }
  if(shift<=0)return
  if(a.fixed&&b.fixed)return
  const take=a.fixed?0:b.fixed?1:.136+.728*smooth(.5+6.5*(a.up-b.up))
  a.end.x+=shift*take
  b.end.x-=shift*(1-take)
}

export function stride(actor,run,span,dt,take) {
  const {rig,bones,position:p,walk:cycle,stride:gait}=actor
  const steps=actor.steps??=measure(actor)
  if(steps.geo!==actor.close){steps.geo=actor.close;steps.support=outlines(actor)}
  const floor=actor.ground
  const treads=(actor.stair||0)>.018
  const flight=treads&&actor.stairRun
  if(flight)run=max(run,actor.stair*.71*smooth((actor.speed-1.21)/.73))
  function ground(x,y,z){
    if(flight)return stepHeight(flight,x,z)
    const h=floor(x,y,z)
    if(!treads)return h
    // Sample the top of the horizontal nosing, rather than planting the
    // shoe inside the slope the camera uses for steady travel.
    return abs(h-y)>.616?y:.12+Math.round((h-.12)*72/12.81)*12.81/72
  }
  const hip=bones[rig.hip]
  const {scale}=actor.mesh
  const shorter=actor.style.woman
  const yaw=actor.mesh.rotation.y,s=sin(yaw),c=cos(yaw)
  // Pace out the swing along the actual path, including sidesteps. Let
  // the stride shorten as the body comes about on a sharp reversal.
  const dx=p.x-(steps.x??p.x),dz=p.z-(steps.z??p.z)
  const d=Math.hypot(dx,dz)
  const carried=d<.0004&&steps.rootY!==undefined&&p.y!==steps.rootY
  const change=treads!==steps.treads
  const handoff=change&&actor.style.role==='hero'&&steps[1].wasX!==undefined&&(flight||steps.gallery)&&
    dt>0&&d<.26&&abs((steps.rootY??Infinity)-p.y)<.2
  const immediate=!dt||d>.68||change
  if(handoff)steps.blend=.137
  else if(immediate)steps.blend=0
  else if(steps.blend>0)steps.blend=max(0,steps.blend-dt)
  steps.gallery=!!flight
  steps.treads=treads
  const k=immediate?1:damp(20,dt)
  const moving=d>.0004 && d<.68 && actor.speed>.02
  steps.x=p.x
  steps.z=p.z
  steps.left=mix(steps.left??0,moving?(dx*c-dz*s)/d:0,k)
  steps.forward=mix(steps.forward??1,moving?(dx*s+dz*c)/d:1,k)
  steps.veer=actor.pace?smooth((abs(actor.pace.turn)-1.46)/7.2):0
  const anchored=!!actor.pace&&!treads
  steps.near=anchored&&!!actor.footing&&nearby(actor,s,c)
  // Finish a cautious closing step through the small speed fluctuations
  // of a blocked turn. The player's position and speed stay untouched.
  if(steps.near&&steps.closing&&!actor.precision&&actor.speed<.39)
    actor.pace.stop=true
  if(!actor.pace?.stop||immediate)steps.closing=0
  if(actor.pace?.stop&&!steps.closing){
    const gap=immediate?0:(steps[1].up||0)-(steps[-1].up||0)
    steps.intake=gap>.003?1:gap<-.003?-1:0
  }
  const hold=mix(take?(shorter?.57:.554):.53+(shorter?.035:0),.323,run)
  const soft=anchored?.911-.021*cos(TAU*2*(cycle-.017)):take?.899-.016*cos(TAU*2*cycle)+.67*take[10]:.898-.031*cos(TAU*2*cycle)
  const sprint=anchored?.897-.035*cos(TAU*2*(cycle-.121)):.882-.041*cos(TAU*2*(cycle-.101))
  const guard=actor.pace?.guard||0
  const base=mix(mix(.94,mix(soft,sprint,run),gait),.874-.011*gait*cos(2*TAU*cycle),guard)
  const street=anchored&&actor.style.role==='hero'&&!!floor&&p.y>=0&&p.y<=.121
  let level=Infinity,leading=Infinity
  for(const side of sides) {
    const step=steps[side]
    if(immediate){
      step.landingX=undefined
      step.brake=false
      step.lift=0
      step.fixed=step.crossing=false
      step.x=step.oldPitch=step.oldUp=undefined
      step.phase=step.pitch=step.up=undefined
      step.turn=step.clearance=0
      step.prev=yaw
      step.releaseX=step.releaseZ=step.releaseYaw=0
    }
    const offset=cycle+(side<0?.5:0),t=offset-Math.floor(offset)
    step.oldPitch=step.pitch||0
    step.oldUp=step.up||0
    const stance=anchored?passage(step,t,gait,actor.speed,span,run,actor.style,steps.veer,actor.pace):hold
    const air=clamp((t-stance)/(1-stance))
    step.air=air
    let x,z,toeOut,height,pitch
    if(anchored) {
      settle(actor,steps,side,step,air,gait,run,yaw,s,c,dt)
      if(steps.near)clearShoe(actor,steps,side,step,yaw,s,c,dt)
      else if(step.landingX!==undefined){
        step.lift=0
        step.landingX=undefined
        step.brake=false
      }
      x=step.u
      z=step.v
      toeOut=step.facing
      height=steps.near?step.up+step.lift:step.up
      pitch=step.pitch
    } else {
      const k=smooth(air),arc=sin(Math.PI*air)
      const phase=clamp(t/stance)
      const push=.388+.231*run,heel=.171-.095*run
      const roll=gait*(t<stance ?
        push*smooth((phase-.67)/.33)-heel*(1-smooth(phase/.219)):
        mix(push,-heel,k)+(.264+.416*run)*sin(TAU*air)*arc)
      const j=side>0?17:30
      const natural=take?(1-run)*gait*(treads?.247:1):0
      pitch=natural?mix(roll,take[j+6],natural*(shorter?.52:.604)):roll
      const lift=gait*arc**1.34*(treads?1.316:1)*((shorter?.078:.102)+.161*run)*(1.32-.67*air)
      height=take?lift*mix(1,.626+.331*max(.0,take[j+6]),natural):lift
      const carry=.47*air*(1-air)*(1-2*air)*span*(1-stance)
      let stretch=t<stance ? span*(stance*.5-t):span*stance*(k-.5)-carry
      if(flight&&air>0){
        const slope=(s*steps.forward+c*steps.left)*flight.u+(c*steps.forward-s*steps.left)*flight.v
        const downhill=smooth(-slope)*actor.stair
        // Carry the leading foot over the lip while the knee is high.
        const travel=span*(1-t+stance*(1-k))+carry
        stretch+=travel*downhill*smooth((air-.315)/.562)*.741
      }
      z=mix(-side*.066,stretch*steps.forward,gait)
      const swingWeight=natural*arc*arc
      if(swingWeight>.0001) {
        const projected=.426*take[j+2]+.421*take[j+5]
        z=mix(z,projected*steps.forward,swingWeight*(shorter?.532:.426))
      }
      const width=shorter?mix(.097,take?.059:.073,gait):mix(.119,.092-.013*run,gait)
      x=side*width+stretch*gait*steps.left
      toeOut=side*mix(.112,take?(shorter?.067:.091):.044,gait)
      // Keep the support shoe fixed in the room during a steering arc.
      // Release the old mark on a reversal or after a large impulsive turn.
      // Hold the supporting shoe through the first transfer of weight.
      // This also covers a standing start just short of a riser.
      if(flight&&t<stance&&step.wasLift<.02&&
          (handoff||actor.pace?.launch&&!immediate)){
        const u=step.wasX*scale.x,v=step.wasZ*scale.z
        const shift=step.stoneRun===flight?step.shift:0
        step.x=p.x-dx+c*u+s*v-flight.u*shift
        step.z=p.z-dz-s*u+c*v-flight.v*shift
        step.yaw=yaw+step.wasYaw
        step.fixed=step.pushing=true
      }else if(!flight||air||!moving||immediate||gait>.953)step.pushing=false
      const planting=(gait>.953||step.pushing)&&t<stance
      if(step.fixed && (planting || air>0 && air<.399)) {
        const dx=step.x-p.x,dz=step.z-p.z
        const u=(dx*c-dz*s)/scale.x,v=(dx*s+dz*c)/scale.z
        const turn=clamp(step.yaw-yaw,-.742,.742)
        const lock=1-smooth(air/.399)
        const limit=.379+.017*run
        const r=Math.hypot(u,v)
        const relax=r<=limit?1:(limit+.045*Math.tanh((r-limit)/.045))/r
        if(flight&&r>limit-.085&&v<-.185){
          // If the next rise shortens the stride while sprinting,
          // roll off the toe before the ankle runs out of reach.
          const release=smooth((r-limit+.085)/.217)*lock*smooth((run-.09)/.37)*smooth((-v-.185)/.12)
          pitch=max(pitch,.495*release)
          height+=.049*release
        }
        x=mix(x,u*relax,lock)
        z=mix(z,v*relax,lock)
        toeOut=mix(toeOut,turn,lock)
      } else if(planting) {
        step.x=p.x+x*scale.x*c+z*scale.z*s
        step.z=p.z-x*scale.x*s+z*scale.z*c
        step.yaw=yaw+toeOut
      }
      step.fixed=planting || step.fixed && air>0 && air<.399
    }
    if(flight){
      // The motion-capture ankle is recorded on a flat floor. Keep the
      // measured stair contact instead of blending it back into the swing.
      step.pitch=pitch
      const wx=p.x+x*scale.x*c+z*scale.z*s,wz=p.z-x*scale.x*s+z*scale.z*c
      const ux=c*flight.u-s*flight.v,uz=s*flight.u+c*flight.v
      const sideAxis=ux*scale.x,forwardAxis=uz*scale.z
      let mark=(wx-flight.x)*flight.u+(wz-flight.z)*flight.v
      if(air>0&&gait>.74){
        // Project the heel at the next transfer of weight. Align before
        // contact, while the ankle can still move freely over the nosing.
        const width=side*(.092-.013*run)
        let next=span*(stance*.5+1-t)
        // A street stride is longer than a pair of treads. Estimate
        // where it will end after the approach has slowed the runner.
        // This keeps the target from crossing a nosing at heel strike.
        if(actor.stair>steps.ascent&&actor.speed>.4){
          const full=flight.tread*2/scale.z*(1+smooth((actor.speed-1.21)/.73))
          const settle=damp(12,(1-t)*span*scale.z/actor.speed)
          next+=(full-span)*settle*(stance*.5+.54*(1-t))
        }
        const landing=(p.x-flight.x)*flight.u+(p.z-flight.z)*flight.v+
          sideAxis*(width+steps.left*next)+forwardAxis*steps.forward*next
        mark=mix(mark,landing,smooth((gait-.74)/.226))
      }
      const n=seatShoe(flight,step,mark,sin(toeOut)*ux+cos(toeOut)*uz,gait,air,dt)
      x+=n*(flight.u*c-flight.v*s)/scale.x
      z+=n*(flight.u*s+flight.v*c)/scale.z
    }else step.stoneRun=null
    if(actor.style.role==='hero'){
      // The pavement and steps have different stance lengths. Carry
      // the last solved pose into the first stride on the new surface,
      // then release the offset while the knee is free to bend.
      if(handoff){
        step.fromX=step.wasX-x-(dx*c-dz*s)/scale.x
        step.fromZ=step.wasZ-z-(dx*s+dz*c)/scale.z
        step.fromPitch=step.wasPitch-pitch
        step.fromYaw=step.wasYaw-toeOut
        step.fromLift=step.wasLift-height
        step.freeLift=min(.045,step.wasLift)
      }
      if(steps.blend>0){
        const share=smooth(steps.blend/.137)
        x+=step.fromX*share
        z+=step.fromZ*share
        pitch+=step.fromPitch*share
        toeOut+=step.fromYaw*share
        const stretch=Math.hypot(step.fromX,step.fromZ)
        height=max(step.freeLift*share,height+share*step.fromLift)+.556*max(0,stretch-.035)*share*(1-share)
        step.pitch=pitch
      }
      if(flight){
        let wx=p.x+x*scale.x*c+z*scale.z*s,wz=p.z-x*scale.x*s+z*scale.z*c
        if(step.stoneX!==undefined&&!immediate){
          // Shorten the final step when stopping or reversing part way
          // up a flight. The outgoing heel can be over a full tread
          // behind the resting pose when the planted hold releases.
          const a=wx-step.stoneX,b=wz-step.stoneZ
          const len=Math.hypot(a,b)
          const reach=dt*(1.92+4.52*smooth(height/.089)+5.53*smooth((actor.speed-.63)/1.41))
          if(len>reach){
            const back=1-reach/len
            wx-=a*back
            wz-=b*back
            x-=(c*a-s*b)*back/scale.x
            z-=(s*a+c*b)*back/scale.z
          }
        }
        step.stoneX=wx
        step.stoneZ=wz
      }
      step.wasX=x
      step.wasZ=z
      step.wasPitch=pitch
      step.wasYaw=toeOut
      step.wasLift=height
    }
    // Roll around a stationary contact patch. The free shoe follows
    // through on the same arc and leads the next landing with the heel.
    const shape=steps.support[side]
    const slot=clamp(pitch*100+30,0,149.99),index=Math.floor(slot)
    const rollDistance=(anchored?shoeProfile(actor,side,shape,pitch):undefined)??mix(shape.rock[index],shape.rock[index+1],slot-index)
    const a=sin(toeOut),b=cos(toeOut)
    x+=rollDistance*a
    z+=rollDistance*b
    let y=mix(shape.lift[index],shape.lift[index+1],slot-index)+height
    if(anchored) {
      reach(step,side,x,y,z,base,actor.figure?.foot?.[side],pitch,height)
      x=step.u
      z=step.v
      if(actor.style.role==='hero'&&step.recovering){
        const a=(x-rollDistance*sin(toeOut))*scale.x,b=(z-rollDistance*cos(toeOut))*scale.z
        step.exitX=p.x+c*a+s*b
        step.exitZ=p.z-s*a+c*b
        step.exitYaw=yaw+toeOut
      }
    }
    if(floor && (treads||p.y<.34)) {
      const wx=p.x+x*scale.x*c+z*scale.z*s,wz=p.z-x*scale.x*s+z*scale.z*c
      const ux=a*c+b*s,uz=b*c-a*s
      const stone=flight&&onStone(actor,side,flight,wx,wz,ux,uz,pitch,height*scale.y,air,immediate?0:dt)
      if(typeof stone==='number'){
        step.road=stone
        x-=step.clearLip*(flight.u*c-flight.v*s)/scale.x
        z-=step.clearLip*(flight.u*s+flight.v*c)/scale.z
      }
      else {
        // Probe both edges of the toe cap and heel. Let the swinging
        // shoe rise to the next curb and roll smoothly down from it.
        const front=(flight?.201*cos(pitch)-.069*sin(pitch):treads?.173:.214)*scale.z
        const rear=(flight?.133*cos(pitch)+.093*sin(pitch):treads?.083:.131)*scale.z
        const fw=wx+ux*front,fz=wz+uz*front,bw=wx-ux*rear,bz=wz-uz*rear
        const ox=.071*uz*scale.x,oz=-.071*ux*scale.x
        const contact=max(ground(fw+ox,p.y,fz+oz),ground(fw-ox,p.y,fz-oz),
                          ground(bw+ox,p.y,bz+oz),ground(bw-ox,p.y,bz-oz))
        const gap=treads?.174:.315+run*.242
        let rise=air>0?ground(fw+gap*(s*steps.forward+c*steps.left),p.y,
                               fz+gap*(c*steps.forward-s*steps.left)):contact
        const road=step.road
        if(street&&air>0&&contact<=.121){
          // Look ahead to the heel strike, rather than chasing ground
          // under a swinging foot that can briefly overhang a corner.
          const distance=actor.pace.direct?actor.pace.span:span
          const stride=(distance*(1-t)+.323)*scale.z*gait
          const width=side*.092*scale.x
          const hx=p.x+c*width+(s*steps.forward+c*steps.left)*stride
          const hz=p.z-s*width+(c*steps.forward-s*steps.left)*stride
          const dx=ux*.124,dz=uz*.124
          const floorAtHeel=max(ground(hx-dx+ox,p.y,hz-dz+oz),ground(hx-dx-ox,p.y,hz-dz-oz),
                                ground(hx+dx+ox,p.y,hz+dz+oz),ground(hx+dx-ox,p.y,hz+dz-oz))
          if(floorAtHeel>=0&&floorAtHeel<=.121){
            rise=floorAtHeel
            // Lower on the supporting knee before the lead leg extends.
            leading=min(leading,mix(.12,rise,smooth(air/.99)))
          }
        }
        step.road=road===undefined || immediate || carried || abs(road-contact)>.19?contact:
          max(contact,clamp(rise,road-(treads?3.43:1.33)*dt,road+(treads?2.97:1.68)*dt))
      }
      y+=(step.road-p.y)/scale.y
    } else {
      step.road=undefined
    }
    step.rotation.setFromAxisAngle(up,toeOut).multiply(inverse.setFromAxisAngle(across,pitch))
    step.start.copy(bones[rig.legs[side].hip].position).applyQuaternion(hip.quaternion)
    step.start.x+=hip.position.x
    step.start.z+=hip.position.z
    const deltaX=x-step.start.x,deltaZ=z-step.start.z
    if(anchored&&!step.fixed&&step.up>0){
      const shell=actor.figure?.foot?.[side]
      const length=shell?.813:.839
      // A heel that has already left the stone can rise instead of
      // dragging the body's weight down when a turn lengthens the arc.
      const shellLift=shell?mix(shell[index>>1],shell[(index>>1)+1],.5*(index%2+slot-index))*.00001:0
      const above=shell?shellLift-mix(shape.lift[index],shape.lift[index+1],slot-index):0
      const dy=step.road!==undefined?(step.road-p.y)/scale.y:0
      const low=min(.896,base)-.03+dy-above-sqrt(max(.159,length**2-deltaX**2-deltaZ**2))
      const gain=max(0,low-smooth((step.air-.61)/.3)*.067-y)
      y+=gain*(guard>.035?smooth(step.up/.047):1)
    }
    const extension=sqrt(max(.361,.8468**2-deltaX**2-deltaZ**2))
    // At a restart on a lip the landing point can move while the front
    // knee is already opening. Unfold it over the rest of the swing.
    if(street&&!immediate&&!step.fixed&&step.up>0&&p.y>step.road){
      const hipFloor=steps.lastY+(steps.rootY-p.y)/scale.y-(.61+.92*run)*dt
      y=max(y,min(y+min(.05,step.up*2),hipFloor+step.start.y-extension))
    }
    step.end.set(x,y,z)
    level=min(level,y-step.start.y+extension)
  }
  if(floor && (treads||p.y<.34)) {
    const road=(steps[1].road+steps[-1].road)*.5
    let target=mix(p.y,road,.62)
    let descent=treads?1.97:.932,ascent=treads?1.97:.854
    if(street){
      const lo=min(steps[-1].road,steps[1].road),hi=max(steps[-1].road,steps[1].road)
      if(lo>=0&&hi<=.121){
        target=min(target,leading,lo)
        descent=.485+.71*run+.221*smooth(((steps.level??target)-target-.009)/.041)
        ascent=.356+.63*run
      }
    }
    steps.level=immediate || carried || steps.level===undefined?target:
      clamp(target,steps.level-descent*dt,steps.level+ascent*dt)
    level=min(level,base+(steps.level-p.y)/scale.y)
  } else {
    steps.level=undefined
    level=min(level,base)
  }
  // During braking the planted leg accepts weight. Let both knees
  // absorb the last centimetres of the running flight together.
  if(anchored){
    if(!actor.pace.direct)separate(steps)
    const support=min(steps[-1].up,steps[1].up)
    let landing=guard>.035?0:support*(1-smooth((run-.035)/.207))
    if(steps[-1].retime||steps[1].retime)landing=0
    if(steps.near&&steps.lastY!==undefined&&!immediate)
      landing=min(landing,max(0,level-steps.lastY+dt*1.31))
    level-=landing
    for(const side of sides)steps[side].end.y-=landing
  }
  if(anchored&&!immediate&&steps.lastY!==undefined){
    // Limit how fast the knees straighten after compression. A lift
    // moves the entire skeleton, so its rise belongs to the root.
    const rise=carried||steps.level===undefined?0:p.y-steps.rootY
    level=min(level,steps.lastY-rise+dt*1.057)
  }
  if(steps.blend>0)level=min(level,steps.lastY-(p.y-steps.rootY)/scale.y+dt*1.69)
  steps.ascent=actor.stair||0
  steps.rootY=p.y
  steps.lastY=level
  hip.position.y=level
  for(const side of sides) {
    steps[side].start.y+=level
    swing(steps[side],rig.legs[side],bones,hip,side)
  }
}
