import { clamp, cos, damp, mix, sin, smooth, TAU } from './form.js'

// The pavement is measured in metres. Advance one pair of steps per
// stride, including a real airborne interval above a brisk walk.
export function cadence(actor,speed,dt) {
  const yaw=actor.mesh.rotation.y
  const pace=actor.pace??={yaw,speed,bank:0,surge:0,run:0,turn:0,rest:0,side:0,
    measure:1+.047*sin(actor.seed*3.639+.46)}
  const delta=yaw-pace.yaw
  const turn=dt?Math.atan2(sin(delta),cos(delta))/dt:0
  const acceleration=dt?(speed-pace.speed)/dt:0
  pace.turn=mix(pace.turn,clamp(turn,-10.4,10.4),dt?damp(21,dt):1)
  const last=actor.steps,p=actor.position
  const dx=p.x-(last?.x??p.x),dz=p.z-(last?.z??p.z),d=Math.hypot(dx,dz)
  const across=d>.0004&&d<.68?Math.abs((dx*cos(yaw)-dz*sin(yaw))/d):0
  pace.side=mix(pace.side,smooth((across-.22)/.756),dt?damp(13,dt):1)
  pace.launch=dt>0&&!!last&&speed>.041&&pace.rest>.097&&d<.68
  pace.rest=speed<.042?(dt?pace.rest+dt:1):0
  pace.stop=(!actor.precision||speed<.065)&&
    (speed<.064||speed<.768&&(acceleration< -2.1||pace.stop&&acceleration<=.37))
  pace.bank=mix(pace.bank,clamp(turn*speed*.018,-.169,.169),damp(9,dt))
  pace.surge=mix(pace.surge,clamp(acceleration*.011,-.088,.135),damp(10,dt))
  pace.yaw=yaw
  pace.speed=speed
  pace.run=mix(pace.run,smooth((speed-1.73)/2.39),damp(14,dt))
  if(pace.run<.0001)pace.run=0
  if(actor.style.role==='hero'){
    if(pace.launch&&d>.0004&&actor.stairRun&&actor.stair>.018&&last[1].wasX!==undefined){
      // Push off from the downhill or uphill shoe already in front.
      // Starting a stair cycle at heel strike would slide it forwards
      // under load while the opposite foot winds back to lift off.
      const a=(dx*cos(yaw)-dz*sin(yaw))/d,b=(dx*sin(yaw)+dz*cos(yaw))/d
      const left=(last[1].wasX-last[-1].wasX)*a+(last[1].wasZ-last[-1].wasZ)*b
      // Stay in the current or previous half cycle. Advancing across
      // the heel cue here would play a footfall before the first step.
      let half=Math.floor(actor.walk*2)
      if((half%2?-1:1)!==(left>0?1:-1))half--
      actor.walk=.5*half+.167
    }
    // Turning to face the path and keeping the shoulders pointed in a
    // chosen direction require different footwork. Use the velocity the
    // pavement actually allowed, including a slide along a wall.
    const directed=!!actor.aiming&&!(actor.stair>.018)&&speed<1.85
    const direct=directed&&(pace.direct||!last||speed<.12||pace.run<.29&&
      (last[1].fixed||last[-1].fixed))
    const k=dt?damp(16,dt):1
    pace.adopt=direct&&!pace.direct
    pace.direct=direct
    pace.guard=mix(pace.guard||0,direct?1:0,k)
    if(pace.guard<.0001)pace.guard=0
    if(direct){
      // A one-frame zero during a change of direction is not a stop.
      // Keep the heel and toe in their current contact until speed
      // has settled, otherwise the near-complete swing restarts.
      pace.stop=speed<.017&&pace.rest>.024
      const moving=speed>.023
      const cross=moving?clamp((actor.strafe||0)/speed,-1,1):0
      const ahead=moving?clamp((actor.forward||0)/speed,-1,1):0
      pace.reverse=cross*(pace.across||0)+ahead*(pace.ahead||0)<-.376
      const quick=pace.launch||pace.reverse||!dt?1:damp(22,dt)
      pace.across=mix(pace.across||0,cross,quick)
      pace.ahead=mix(pace.ahead||0,ahead,quick)
      pace.width=mix(pace.width||0,Math.abs(cross),quick)
      pace.back=mix(pace.back||0,Math.max(0,-ahead),quick)
    }else pace.across=pace.ahead=pace.width=pace.back=0
  }
  return pace.run
}

// The supporting leg starts closer to mid-stance when pushing off
// from rest. During a reversal it can already be far behind. Bring
// the free leg down early enough to take the next transfer of weight.
export function balance(actor,pace,dt) {
  const steps=actor.steps
  if(!steps)return
  let half=Math.floor(actor.walk*2)
  let support=half%2?-1:1
  const a=(actor.strafe||0)/actor.speed,b=(actor.forward||0)/actor.speed
  if(pace.reverse){
    // Brake over the shoe already taking the weight. The moving foot
    // can retrace its short arc instead of planting on the wrong side.
    const drive=(steps[-support].u-steps[support].u)*a+(steps[-support].v-steps[support].v)*b
    const other=steps[-support]
    if((other.fixed||other.up<.053)&&(steps[support].up>.053||drive>.152)){half--;support=-support}
    actor.walk=half*.5+.067
  }else if(pace.launch){
    const side=(Math.abs(a)>.43?a:b)>0?-1:1
    if(side!==support)half--
    support=side
    actor.walk=half*.5+.137
  }
  const mark=steps[support]
  if(mark.x===undefined)return
  if(pace.reverse||pace.launch){
    // Either shoe can become the support. Discard the old projected
    // landing on both sides before changing phase. Otherwise the new
    // support can jump to a mark from the opposite direction.
    mark.crossing=steps[-support].crossing=false
    mark.toe=mark.pitch
    mark.strike=0
  }
  // A sprint can stop on both feet while the sights come up. If the
  // opposite heel is already trailing the new direction, release it now
  // rather than carrying a late swing all the way to phase wrap.
  const rear=steps[-support]
  if(mark.fixed&&rear.fixed&&rear.phase>.809&&rear.u*a+rear.v*b<-.314){
    actor.walk=half*.5+.084
    rear.crossing=false
  }
  const dx=mark.x-actor.position.x,dz=mark.z-actor.position.z
  const c=cos(pace.yaw),s=sin(pace.yaw)
  const u=dx*c-dz*s-support*(.163+.057*pace.width)
  const v=dz*c+dx*s+support*(.041+.067*pace.width)
  const along=(a*u+b*v)/pace.span
  const delta=mark.yaw-pace.yaw
  const rotation=Math.abs(Math.atan2(sin(delta),cos(delta)))
  const target=half*.5+clamp(Math.max(.259-along,(rotation-.115)*.432),0,.5)
  const room=Math.max(0,2.47-actor.speed/pace.span)
  actor.walk+=clamp(target-actor.walk-.043,0,dt*Math.min(1.98,room))
}

function cubic(t,a,b,da,db){
  return a+t*(da+t*(3*(b-a)-2*da-db+t*(2*(a-b)+da+db)))
}

// A swing is parameterised from toe release to the next heel strike.
// Positions are relative to the pelvis, before rolling onto the shoe.
// The terminal tangent cancels forward speed at the next ground contact.
function sweep(t,d) {
  if(t<.218)return cubic(t/.218,0,-.202,-.218*d,0)
  if(t<.52)return cubic((t-.218)/.302,-.202,.179,0,.663)
  if(t<.784)return cubic((t-.52)/.264,.179,.754,.58,.519)
  if(t<.918)return cubic((t-.784)/.134,.754,.892,.264,0)
  return cubic((t-.918)/.082,.892,.821,0,-.082*d)
}
function knee(t) {
  if(t<.15)return cubic(t/.15,0,.127,.061,.192)
  if(t<.351)return cubic((t-.15)/.201,.127,.307,.256,0)
  if(t<.704)return cubic((t-.351)/.353,.307,.116,0,-.21)
  return cubic((t-.704)/.296,.116,0,-.176,-.189)
}
function ankle(t) {
  if(t<.23)return cubic(t/.23,.768,1.18,.62,0)
  if(t<.46)return cubic((t-.23)/.23,1.18,1.035,0,-.403)
  if(t<.827)return cubic((t-.46)/.367,1.035,-.009,-.643,-.557)
  return cubic((t-.827)/.173,-.009,-.086,-.262,.057)
}
export function passage(step,t,gait,speed,span,run,style,turn,pace) {
  if(pace.direct) {
    step.phase=t
    step.limit=.546
    return step.limit
  }
  const across=pace.side
  // Blend planted distance, rather than duration. During walk/run
  // crossfades the trailing knee can then unload before full extension.
  const player=style.role==='hero',short=style.woman
  const walkSpan=player?1.456:short?1.296:1.32
  const strideLength=player?2.891:short?2.478:2.632
  const central=mix((short?.572:.552)*walkSpan,(player?.284:.298)*strideLength,run)
  const goal=clamp(central*(1-.246*turn)*(1-.432*across)/span,.227,.584)
  // A trailing shoe cannot land a second time mid-swing even if braking
  // and pivoting shorten the leg's travel in the middle of the stride.
  const same=t>=(step.phase??1)&&t-step.phase<.25&&gait>.16
  let stance=same?Math.min(step.limit,goal):goal
  if(pace.guard>.035&&step.fixed)stance=Math.max(stance,.507-.214*smooth(run/.379))
  step.limit=stance
  step.phase=t
  const air=clamp((t-stance)/(1-stance))
  const roll=t/stance,heel=.18-.094*run
  const lead=mix(player?.334:short?.312:.316,player?.288:.251,run)*(1-.23*turn)*(1-.371*across)
  const end=lead-span*stance
  const angle=t<stance?
    mix(.49*smooth((roll-.615)/.385),.768*roll*roll*roll,run)-heel*(1-smooth(roll/.24)):
    mix(.49-.67*smooth(air)+.262*sin(TAU*air)*sin(Math.PI*air),ankle(air),run)
  const d=span*(1-stance)
  const ratio=span*stance/.821
  // The heel comes in tangent to the ground. Make the first and
  // last instants of recovery nearly horizontal to avoid dragging.
  const walk=mix(smooth(air),air**3*(10-15*air+6*air*air),.758)
  // The heel catches the thigh once the trailing toe releases, then
  // decelerates through extension ahead of the planted foot.
  const drive=player?air+.058*sin(Math.PI*air)**2:air
  const z=t<stance?lead-span*t:
    mix(end+span*walk-d*air,end+ratio*sweep(drive,d/ratio),run)
  // Let the rear knee fold as the toe leaves the road. Retain the sole
  // solver's endpoints and give the leading thigh room before touchdown.
  const fold=player?sin(Math.PI*air)**2*(.041+.037*sin(TAU*air+.36)):0
  const h=mix((short?.068:.073)*sin(Math.PI*air)**1.31*(1.116-.29*air),knee(air)*(player?1:short?.826:.893)+fold,run)
  const stride=smooth(speed/.996)
  step.pitch=gait*angle
  // The runner's heel starts folding up directly from the planted toe.
  // Without this carry the long shin almost locks straight for a frame
  // before the heel rises, especially on the outside of a bend.
  const release=player?smooth(air/.098)*(1-smooth((air-.077)/.151)):0
  step.up=gait*(h+run*release*(.034+.041*turn))
  step.reach=z*(.842+.158*stride)
  return stance
}

// Roll a curved shoe on its own sole. The measured ankle height at each
// angle gives the derivative of fore/aft travel about the contact patch.
export function shoeProfile(actor,side,shape,pitch) {
  const heel=actor.figure?.foot?.[side]
  if(!heel)return undefined
  if(shape.heel!==heel) {
    shape.heel=heel
    const offsets=shape.offsets=new Float32Array(76)
    for(let i=1;i<76;i++)offsets[i]=offsets[i-1]+(heel[i-1]+heel[i])*1e-7
    const neutral=offsets[15]
    for(let i=0;i<76;i++)offsets[i]-=neutral
  }
  const u=clamp(pitch*50+15,0,74.999),i=Math.floor(u)
  return mix(shape.offsets[i],shape.offsets[i+1],u-i)
}

// Preserve the point of support in world coordinates before rolling the
// shoe. The heel and toe can then rock without travelling along the street.
function mark(step,p,size,yaw,s,c) {
  const x=step.u*size.x,z=step.v*size.z
  step.x=p.x+c*x+s*z
  step.z=p.z-s*x+c*z
  step.yaw=yaw+step.facing
}

// A broad check at the waist leaves ordinary steps untouched. Probe the
// heel, instep and toe of a nearby shoe against the settled limbs only.
const touch={}
export function nearby(actor,s,c) {
  const p=actor.position
  if(p.y>.43||!actor.footing(p.x,p.z,.842,touch))return false
  const {steps,pace}=actor,body=touch.actor
  steps.shiftX=steps.shiftZ=0
  // When passing alongside, shift the next footprint outwards early.
  // A sidestep needs the same correction along the shoe, across the path.
  const lateral=pace.direct&&Math.abs(pace.across)>.72&&Math.abs(pace.ahead)<.31
  if(!pace.stop&&(!pace.direct||lateral)&&body?.mesh){
    const angle=actor.mesh.rotation.y-body.mesh.rotation.y
    const x=(p.x-body.position.x)*c-(p.z-body.position.z)*s
    const z=(p.x-body.position.x)*s+(p.z-body.position.z)*c
    const width=lateral?z:x,along=lateral?x:z
    const tangent=lateral?cos(angle):sin(angle)
    const amount=(1-smooth((Math.abs(tangent)-.09)/.38))*smooth((Math.abs(width)-.18)/.19)
    const distance=1-smooth((Math.abs(along+.132)-.896)/.54)
    const shift=amount*distance*Math.sign(width)*clamp(.619-Math.abs(width),0,.213)
    if(lateral)steps.shiftZ=shift*.81
    else steps.shiftX=shift
  }
  touch.actor=null
  actor.steps.margin=touch.gap
  return Math.abs(touch.y-touch.height-p.y)<.205
}

// A free swing can move the heel away from an obstruction. Once a short
// weight transfer starts, measure the rise along its chosen path instead.
// A positive limit bounds ankle travel in metres from the previous frame.
const measureOnly=-1
function room(actor,step,side,x,z,facing,s,c,limit=0,trim=0) {
  const p=actor.position,probe=actor.footing
  const a=sin(facing),b=cos(facing)
  const fx=s*b+c*a,fz=c*b-s*a
  const minX=Math.min(.068+side*actor.steps.shiftX,side*x),maxX=Math.max(.338,side*x)
  const minZ=Math.min(-.276,z),maxZ=Math.max(.283,z)
  let best=Infinity,high=0
  const dx=limit>0?step.landingX-p.x:0,dz=limit>0?step.landingZ-p.z:0
  const fromX=dx*c-dz*s,fromZ=dx*s+dz*c
  // Search the ordinary landing first. In a tight cleft try moving the
  // foot sideways or behind the hip, keeping some flex in the knee.
  for(let path=0;path<(limit?1:4);path++){
    let u=path===0?x:side*(path===3?.087:.303)
    let v=path===0?z:path===2?.019:-.242
    for(let k=0;k<5;k++) {
      if(limit>0){
        const dist=Math.hypot(u-fromX,v-fromZ)
        if(dist>limit){
          u=mix(fromX,u,limit/dist)
          v=mix(fromZ,v,limit/dist)
        }
      }
      const wx=p.x+c*u+s*v,wz=p.z-s*u+c*v
      let push=0,nx=0,nz=0
      for(let j=0;j<3;j++) {
        const d=j*.103-.048,r=(j===1?.108:.092)-trim
        const w=side*(.002+j*.015)
        if(!probe(wx+d*fx+w*fz,wz+d*fz-w*fx,r+.098,touch))continue
        touch.actor=null
        const overlap=r-touch.gap
        if(!k&&!path)high=Math.max(high,(touch.y-p.y+.045)*smooth((overlap+.098)/.148))
        if(overlap<=push)continue
        push=overlap
        nx=touch.dx;nz=touch.dz
        if(!path&&!limit){
          const home=side*.113+actor.steps.shiftX
          const rx=p.x+c*home-s*.078-touch.x,rz=p.z-s*home-c*.078-touch.z
          const away=Math.hypot(rx,rz)
          // Fold a toe past a thin wrist back towards its own hip.
          if(away>.04&&nx*rx+nz*rz<.16*away){nx=rx/away;nz=rz/away}
        }
      }
      if(!path&&!k)step.initialOverlap=push
      const cost=push*(limit?2.76:12)+(u-x)**2+(v-z)**2
      if(cost<best){
        step.safeX=u
        step.safeZ=v
        step.overlap=push
        best=cost
      }
      if(limit===measureOnly||push<.001)break
      push+=.007
      u=side*clamp((u+push*(nx*c-nz*s))*side,minX,maxX)
      v=clamp(v+push*(nx*s+nz*c),minZ,maxZ)
    }
    if(!path&&(!step.overlap||best<.041))break
  }
  step.clearHeight=high
  return best
}

function landing(actor,foot,side,x,z,facing,s,c) {
  const p=actor.position
  const yaw=actor.pace.yaw
  if(foot.planAtX===p.x&&foot.planAtZ===p.z&&foot.planTurn===yaw&&
     foot.planFace===facing&&foot.margin===actor.steps.margin&&foot.landingX!==undefined)return
  foot.margin=actor.steps.margin
  foot.planAtX=p.x
  foot.planAtZ=p.z
  foot.planTurn=yaw
  foot.planFace=facing
  let best=Infinity
  // When there is no space for the usual toe-out, try a more open
  // stance before settling back onto the pavement.
  for(let n=0;n<3;n++){
    const angle=facing+side*n*.32
    const cost=room(actor,foot,side,x,z,angle,s,c,0,n*.011)+n*n*.014
    if(cost<best){
      foot.planX=foot.safeX
      foot.planZ=foot.safeZ
      foot.planYaw=angle
      foot.planOverlap=foot.overlap
      foot.trim=n*.011
      best=cost
    }
    if(!foot.overlap&&best<.047)break
  }
  foot.edge=foot.planX!==x||foot.planZ!==z||foot.planYaw!==facing
}

export function clearShoe(actor,steps,side,step,yaw,s,c,dt) {
  const u=step.u,v=step.v
  const trim=actor.pace.stop?step.trim:-.022
  room(actor,step,side,u,v,step.facing,s,c,step.committed?measureOnly:0,trim)
  const swing=step.fixed?0:smooth(step.up/.065)
  // The upper part of a running swing can clear a wrist in the air.
  // Leave that path intact and absorb any remaining height in the knee.
  const through=actor.pace.stop?0:smooth((step.up-.052)/.087)
  if(through&&step.clearHeight){
    step.safeX=mix(step.safeX,u,through)
    step.safeZ=mix(step.safeZ,v,through)
    step.overlap=Math.max(step.overlap,step.initialOverlap*through)
  }
  const p=actor.position
  let wx=p.x+c*step.safeX+s*step.safeZ,wz=p.z-s*step.safeX+c*step.safeZ
  const constrained=step.brake||step.clearHeight>.01
  step.brake=false
  if(dt>0&&step.landingX!==undefined&&constrained){
    const dx=wx-step.landingX,dz=wz-step.landingZ
    const distance=Math.hypot(dx,dz)
    const limit=dt*(4.62+3.51*actor.pace.run)
    if(distance>limit){
      step.brake=true
      const high=step.clearHeight
      if(step.committed||through>.5) {
        const ux=step.landingX-p.x,uz=step.landingZ-p.z
        step.safeX=mix(ux*c-uz*s,step.safeX,limit/distance)
        step.safeZ=mix(ux*s+uz*c,step.safeZ,limit/distance)
      }else room(actor,step,side,step.safeX,step.safeZ,step.facing,s,c,limit,trim)
      step.clearHeight=Math.max(high,step.clearHeight)
      wx=p.x+c*step.safeX+s*step.safeZ
      wz=p.z-s*step.safeX+c*step.safeZ
    }
  }
  step.landingX=wx;step.landingZ=wz
  step.u=step.safeX
  step.v=step.safeZ
  // Allow for the next frame of approach on a run or side step. The
  // shoe can clear the edge before it starts accepting weight again.
  const moving=Math.max(actor.pace.run,Math.abs(actor.pace.across||0))
  const advance=step.fixed?0:.306*step.clearHeight*moving*smooth(step.up/.022)*smooth(step.overlap/.012)
  const check=clamp(step.clearHeight*.326-step.up*.36,0,.107)*swing
  const arc=step.committed&&step.arc?step.arc*sin(Math.PI*step.closeTime/step.duration):0
  const high=Math.max(check,arc,advance,clamp(step.clearHeight-step.up+.028,0,.302)*smooth((step.overlap-.009)/.038))
  const old=step.lift||0
  step.lift=clamp(high,Math.max(0,old-dt*2.24),old+dt*(3.35+moving*.99))
  if((!steps.closing||step.fixed)&&(step.u!==u||step.v!==v))
    mark(step,actor.position,actor.mesh.scale,yaw,s,c)
}

function rest(actor,steps,side,foot,x,z,facing,u,v,angle,dt) {
  // Let the loose foot arrive first. Once it takes the weight, the old
  // support may need a short second step. On a turn, the two take turns.
  const distance=Math.hypot(x-u,z-v)
  const turn=Math.abs(angle-facing)
  const tolerance=steps.near&&foot.edge?.096:actor.pace.guard?.051:.128
  if(!steps.closing&&(!steps.intake||steps.intake===side)&&
      (distance>tolerance||turn>.42||foot.oldUp>.003)){
    steps.closing=side
    foot.closeTime=0
    foot.duration=clamp(.119+.173*distance-.006*Math.abs(actor.pace.turn),.109,.243)
    foot.takeoff=foot.oldUp
    if(steps.near&&distance>.17){
      const yaw=actor.pace.yaw
      room(actor,foot,side,(x+u)*.5+side*.036,(z+v)*.5,(angle+facing)*.5,sin(yaw),cos(yaw),measureOnly,foot.trim)
      foot.arc=clamp(foot.clearHeight-.048,0,.243)*smooth((foot.overlap-.008)/.068)
      foot.duration+=foot.arc*.24
    }else foot.arc=0
  }
  const move=steps.closing===side
  if(steps.near)foot.committed=move
  const t=move?clamp((foot.closeTime+=dt)/foot.duration):0
  const k=smooth(t)
  const sweep=sin(Math.PI*t)
  foot.u=mix(u,x,k)+side*.036*sweep
  foot.v=mix(v,z,k)
  foot.facing=mix(actor.pace.direct?angle:clamp(angle,-1.28,1.28),facing,k)
  foot.up=move?(1-k)*foot.takeoff+.047*sweep:Math.max(0,foot.oldUp-.814*dt)
  foot.fixed=!move||t===1
  foot.pitch=mix(foot.oldPitch,0,damp(21,dt))
  if(actor.style.role==='hero'&&!actor.pace.direct) {
    // Brake over the ball of the rear shoe. Dropping the heel while
    // its toe is still far behind the hip would straighten the knee
    // and pull the pelvis down until the other foot has arrived.
    const back=-(foot.v*cos(foot.facing)+foot.u*sin(foot.facing))
    const roll=.946*smooth((back-.208)/.423)
    foot.pitch=Math.max(foot.pitch,mix(foot.oldPitch,roll,damp(31,dt)))
    if(move)foot.pitch=mix(foot.oldPitch,foot.pitch,.147+.853*smooth(t/.39))
    foot.recovering=move&&t<1
    foot.paused=true
  }
  if(t===1)steps.closing=0
}

// If the player turns back halfway through a closing step, let that
// foot complete a short arc from its real position. The gait phase can
// wrap underneath it before it has finished moving. Keep the start in
// street coordinates so it doesn't orbit with the turning pelvis.
function redirect(actor,step,yaw,s,c,dt,u,v,angle) {
  const p=actor.position,size=actor.mesh.scale
  const dx=step.pivotX-p.x,dz=step.pivotZ-p.z
  const a=(dx*c-dz*s)/size.x,b=(dx*s+dz*c)/size.z
  const turn=step.pivotYaw-yaw
  const facing=clamp(Math.atan2(sin(turn),cos(turn)),-1.221,1.221)
  const t=clamp((step.elapsed+=dt)/step.retime),k=smooth(t)
  step.u=mix(a,u,k)
  step.v=mix(b,v,k)
  step.facing=mix(facing,angle,k)
  step.up=Math.max(mix(step.pivotUp,step.up,k),.064*sin(Math.PI*t))
  step.pitch=mix(step.pivotPitch,step.pitch,k)
  step.fixed=t===1&&!step.air
  if(t===1)step.retime=0
  mark(step,p,size,yaw,s,c)
}

// When the shoulders stay facing ahead the feet must open and close
// laterally, or land on the toes when retreating. Project a landing in
// world space, then let the outside leg step there while the other shoe
// remains pinned. During a reversal only the free foot changes course.
function crossing(actor,steps,step,side,yaw,s,c,dt,x,z,angle) {
  const pace=actor.pace,p=actor.position,t=step.phase,air=step.air
  const a=pace.across,b=pace.ahead,lateral=pace.width
  const stance=step.limit,arc=sin(Math.PI*air)
  const back=pace.back
  const toe=.163*back-.093*Math.max(0,b)
  const push=.257*Math.max(0,b)-.082*back+.082*lateral
  if(pace.adopt)step.toe=step.oldPitch
  if(!step.crossing&&air>.59&&Math.abs(angle)<.95){
    // A foot already at rest when the player raises the weapon need
    // not slide to a second "landing" at the end of that same swing.
    step.u=x;step.v=z;step.facing=angle
    step.pitch=mix(step.oldPitch,0,damp(14,dt))
    step.up=Math.max(0,step.oldUp-dt*1.28)
    step.fixed=true
    return
  }
  if(!air){
    if(step.crossing){
      const dx=step.targetX-p.x,dz=step.targetZ-p.z
      x=dx*c-dz*s
      z=dz*c+dx*s
      angle=step.targetYaw-yaw
      step.strike=toe
      step.toe=0
      step.crossing=false
    }
    const roll=t/stance
    step.u=x;step.v=z;step.facing=angle
    step.pitch=(step.strike||0)*(1-smooth(roll/.236))+push*smooth((roll-.687)/.313)
    // When a running turn hands over a planted toe, keep the bend.
    // Flattening that shoe in a single frame would yank the hip down.
    if(step.toe>0)step.pitch=Math.max(step.pitch,step.toe)
    // A stop followed by a quick forward step can leave the support
    // well behind the pelvis. Push off its toe instead of stretching
    // the knee and dragging the character down.
    const heel=.951*smooth((-z-.208)/.386)
    if(heel>0||step.oldPitch>.01)
      step.pitch=Math.max(step.pitch,mix(step.oldPitch,heel,damp(24,dt)))
    // A sprint interrupted by aim can leave the trailing heel high as
    // this slower stance takes over. Finish unloading before planting it.
    step.up=Math.max(0,step.oldUp-2.07*dt)
    step.fixed=step.up===0
    mark(step,p,actor.mesh.scale,yaw,s,c)
    return
  }
  const first=!step.crossing
  if(first){
    step.fromX=step.x;step.fromZ=step.z
    step.fromYaw=yaw+angle
    step.fromPitch=step.oldPitch;step.fromUp=step.oldUp
    step.crossing=true
  }
  // The landing is a quarter stride ahead of the root at heel strike.
  // Aim into the bend and keep the target within reach at touchdown.
  const half=pace.span*(1.259-t)
  const spread=(.163+.057*lateral)*(1-.211*steps.veer)
  const bank=pace.turn*clamp((1-t)*.284+.023,0,.113)
  const width=side*spread+a*half,reach=b*half-side*(.041+.067*lateral)+(steps.near?steps.shiftZ:0)
  const ca=cos(bank),sa=sin(bank)
  let u=width*ca+reach*sa
  let v=reach*ca-width*sa
  const other=steps[-side]
  if(other.fixed){
    const dx=other.x-p.x,dz=other.z-p.z
    const gap=(dx*c-dz*s)*side
    const clearance=.158*(1-smooth((Math.abs(v-dx*s-dz*c)-.104)/.207))
    u=side*Math.max(u*side,gap+clearance)
  }
  const remaining=(1-t)*pace.span
  const dxLanding=u-side*.095-a*remaining,dzLanding=v-.016-b*remaining
  const range=Math.hypot(dxLanding,dzLanding),limit=.353-.119*steps.veer
  if(range>limit){
    const pull=1-limit/range
    u-=pull*dxLanding
    v-=pull*dzLanding
  }
  const leadYaw=yaw+side*.147+.078*a+bank
  const targetX=p.x+c*u+s*v,targetZ=p.z-s*u+c*v
  if(first){
    step.targetX=targetX;step.targetZ=targetZ;step.targetYaw=leadYaw
  }else{
    const follow=damp(29,dt)*(1-smooth((air-.685)/.245))
    step.targetX=mix(step.targetX,targetX,follow)
    step.targetZ=mix(step.targetZ,targetZ,follow)
    step.targetYaw=mix(step.targetYaw,leadYaw,follow)
  }
  const k=air**3*(10-15*air+6*air*air)
  const dx=mix(step.fromX,step.targetX,k)-p.x,dz=mix(step.fromZ,step.targetZ,k)-p.z
  step.u=dx*c-dz*s+side*.022*arc*arc
  step.v=dx*s+dz*c+.034*arc*arc
  step.facing=mix(step.fromYaw,step.targetYaw,k)-yaw
  step.pitch=mix(step.fromPitch,toe,smooth(air))+.124*arc*arc
  step.up=(1-k)*step.fromUp+(.042+.023*actor.stride)*arc**1.22
  step.fixed=false
  mark(step,p,actor.mesh.scale,yaw,s,c)
}

export function settle(actor,steps,side,step,air,gait,run,yaw,s,c,dt) {
  const p=actor.position,size=actor.mesh.scale,pace=actor.pace
  const hero=actor.style.role==='hero'
  const woman=actor.style.woman
  const width=pace.direct?.161:woman?.097:.115
  const standing=-side*(pace.direct?.109:.066),facing=side*(pace.direct?.154:.112)
  if(step.x===undefined||!dt){
    step.u=side*width;step.v=standing;step.facing=facing
    mark(step,p,size,yaw,s,c)
    step.fixed=pace.stop||gait<.55
    const landing=actor.touchdown?.side===side?actor.touchdown:actor.touchdown?.stance?.[side]
    if(landing){
      step.x=landing.x;step.z=landing.z;step.yaw=landing.yaw
      step.fixed=true
    }
    step.oldPitch=step.oldUp=0
    step.age=1
    step.free=false
    step.recovering=false
    step.paused=false
    step.retime=0
  }
  if(hero&&pace.direct&&step.recovering){
    step.x=step.exitX;step.z=step.exitZ;step.yaw=step.exitYaw
  }
  const dx=step.x-p.x,dz=step.z-p.z
  const a=(dx*c-dz*s)/size.x,b=(dx*s+dz*c)/size.z
  const delta=step.yaw-yaw
  const angle=Math.atan2(sin(delta),cos(delta))
  if(pace.stop) {
    step.retime=0
    step.crossing=false
    step.toe=step.strike=0
    if(steps.near) {
      landing(actor,step,side,side*width,standing,facing,s,c)
      // A pivot can leave less room than the last planted position.
      // Hold a sound contact until the knee needs to turn as well.
      const sound=Math.abs(angle)<.908&&Math.abs(angle-facing)<.798&&side*a>.056&&
        Math.hypot(a-side*width,b-standing)<.308
      const hold=step.planOverlap>.008&&Math.abs(angle)<1.09&&side*a>-.079&&
        Math.hypot(a-side*.095,b-.018)<.385
      const stable=step.fixed&&step.edge&&!step.lift&&steps.closing!==side&&(sound||hold)
      if(stable)room(actor,step,side,a,b,angle,s,c,measureOnly,.019)
      if(stable&&step.overlap<.001){
        step.trim=.019
        rest(actor,steps,side,step,a,b,angle,a,b,angle,dt)
      }else rest(actor,steps,side,step,step.planX,step.planZ,step.planYaw,a,b,angle,dt)
    }else rest(actor,steps,side,step,side*width,standing,facing,a,b,angle,dt)
    step.free=false
    if(!steps.closing||!dt)mark(step,p,size,yaw,s,c)
    return
  }
  if(steps.near)step.committed=false
  if(pace.direct){
    step.retime=0
    step.paused=step.recovering=false
    step.free=false
    return crossing(actor,steps,step,side,yaw,s,c,dt,a,b,angle)
  }
  if(step.crossing) {
    step.crossing=false
    step.fixed=true
    step.paused=true
  }
  const veer=steps.veer
  const wide=.178*pace.side
  const swing=sin(Math.PI*air)
  const offset=(woman?.063:.076)-.009*run+.022*swing*swing+wide
  const clearance=steps.near?steps.shiftX:0
  let u=side*mix(width,offset,gait)+step.reach*gait*steps.left+clearance
  if(hero)u+=side*veer*Math.max(0,.064-side*u)
  const v=mix(standing,step.reach*steps.forward,gait)-side*.081*pace.side
  const lead=side*mix(.112,woman?.073:.091,gait)
  if(air>0)step.free=false
  const strain=Math.hypot(a-.095*side,b-.016)
  // A hard turn can begin in the last frame of a running landing.
  // Catch the heel where it reached the pavement before asking the
  // opposite knee to redirect the body.
  if(actor.aiming&&!air&&!step.free&&step.oldUp<.004&&strain<.419&&
      Math.abs(angle)<1.28)step.fixed=true
  const turningAway=pace.guard>.035&&strain<.475
  if(!air&&step.fixed&&(strain>.532+(hero?.045*run:0)||Math.abs(angle)>(turningAway?1.51:.961)))step.free=true
  if(hero&&steps.near){
    step.retime=0
    step.paused=step.recovering=false
  }
  if(hero&&!steps.near){
    const offset=steps[-side]
    const grounded=step.fixed&&step.oldUp<.084
    const catchStep=step.paused&&(offset.retime||offset.recovering)
    const brace=grounded&&(catchStep||actor.speed<1.05&&Math.abs(pace.turn)>3.7&&offset.up>.023)&&
      strain<.432&&side*a>-.129
    const held=step.paused&&grounded&&air>.67&&strain<.41&&Math.abs(angle)<.48
    const catchHeel=actor.speed<2.41&&!step.retime&&air>.851&&step.oldUp<.009&&strain<.395&&Math.abs(angle)<.73
    if(held||brace||catchHeel){
      step.facing=clamp(angle,-1.27,1.27)
      // Pivot about the ball of the shoe rather than the ankle.
      const contact=.187*smooth((step.oldPitch+.023)/.14)-.084*smooth(-step.oldPitch/.082)
      step.u=a+(sin(angle)-sin(step.facing))*contact
      step.v=b+(cos(angle)-cos(step.facing))*contact
      step.up=Math.max(0,step.oldUp-dt*1.67)
      step.pitch=Math.max(step.pitch,mix(step.oldPitch,.82*smooth((-.226-b)/.334),damp(14,dt)))
      mark(step,p,size,yaw,s,c)
      step.free=false
      step.paused=true
      step.fixed=step.up===0
      return
    }
    if(!air&&!step.free&&step.oldUp<.009&&(step.phase<.092||step.retime)&&strain<.413&&Math.abs(angle)<.81){
      step.fixed=true
      step.retime=0
    }
    const resume=step.paused&&(!step.fixed||air&&!pace.launch)
    if(!step.retime&&(step.recovering||resume||step.fixed&&Math.abs(angle)>.961)){
      step.retime=clamp(.094+.122*Math.hypot(a-u,b-v)-.027*veer,.092,.167)
      step.elapsed=0
      step.pivotX=step.recovering?step.exitX:step.x
      step.pivotZ=step.recovering?step.exitZ:step.z
      step.pivotYaw=step.recovering?step.exitYaw:yaw+angle
      step.pivotPitch=step.oldPitch
      step.pivotUp=step.oldUp
    }
    step.paused=step.recovering=false
    if(step.retime) {
      step.free=false
      step.age=1
      return redirect(actor,step,yaw,s,c,dt,u,v,lead)
    }
  }
  const planted=!air&&!step.free
  if(planted&&step.fixed){
    step.u=a;step.v=b;step.facing=angle
    step.up=0
    if(b<-.244)step.pitch=Math.max(step.pitch,.823*smooth((-.237-b)/.341))
  } else {
    // Start from the last real contact, never from a guessed position
    // behind the ankle. Release the difference over the first swing.
    if(step.fixed) {
      step.age=0
      step.releaseX=a-u
      step.releaseZ=b-v
      step.releaseYaw=angle-lead
      step.releaseHeight=step.oldUp
      step.releasePitch=step.oldPitch
    }else step.age=(step.age||0)+dt
    const fade=step.age===undefined?0:1-smooth(step.age/(.151-.047*run))
    const take=planted?0:fade
    const high=step.free?(hero?.016*run+.052*smooth(step.age/.086):.068):.042*veer*swing*swing
    step.u=u+take*(step.releaseX||0)
    step.v=v+take*(step.releaseZ||0)
    step.facing=lead+take*(step.releaseYaw||0)
    step.up+=high+take*(step.releaseHeight||0)
    if(hero)step.up=Math.max(step.up,step.oldUp-dt*1.86)
    if(take>.2&&step.releasePitch>step.pitch)
      step.pitch=mix(step.pitch,step.releasePitch,smooth((take-.2)/.8))
    mark(step,p,size,yaw,s,c)
  }
  step.fixed=planted
}

// A coat and long shoes make even a small overreach conspicuous. As
// steering or braking tightens the arc, shorten the step ahead of full
// extension so the knee retains its give without pulling the body down.
export function reach(step,side,x,y,z,base,heels,pitch,height) {
  if(step.fixed||step.up<.008){
    step.u=x
    step.v=z
    return
  }
  const u=clamp(pitch*50+15,0,74.999),i=Math.floor(u)
  const rise=heels?height+mix(heels[i],heels[i+1],u-i)*1e-5:y+.016
  const limit=Math.sqrt(Math.max(.124,.818**2-(Math.min(base,.888)-.035-rise)**2))
  const dx=x-side*.095,dz=z-.017
  const span=Math.sqrt(dx*dx+dz*dz)
  const taper=.032
  if(span>limit-taper) {
    const f=mix(1,(limit-taper+taper*Math.tanh((span-limit+taper)/taper))/span,smooth((step.up-.008)/.041))
    x=side*.095+dx*f
    z=.017+dz*f
  }
  step.u=x
  step.v=z
}
