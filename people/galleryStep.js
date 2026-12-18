import { apron, stairs, terrace } from '../city/asterPlan.js'
import { railFlights } from '../city/larkFooting.js'
import { abs, clamp, damp, mix, smooth } from './form.js'

// One uninterrupted flight is measured from the face of the first riser.
// The camera rides the eased walkable plane. The leather soles land on the
// horizontal stone itself, including during a turn on a half-landing.
function flight(plan,x,z,u,v,half) {
  const {tread,riser,steps}=plan
  return {x,z,u,v,half,tread,riser,steps,len:steps*tread}
}
const flights=[
  flight(stairs,stairs.left,stairs.nose,0,1,stairs.half),
  flight(stairs,stairs.right,stairs.nose,0,1,stairs.half),
  flight(terrace,terrace.x-terrace.span,terrace.z,1,0,1.09),
  flight(terrace,terrace.x+terrace.span,terrace.z,-1,0,1.09)
]
export function stepHeight(f,x,z) {
  const h=(x-f.x)*f.u+(z-f.z)*f.v
  return (f.base??apron)+f.riser*clamp(Math.floor(h/f.tread)+1-(f.inset||0),0,f.steps)
}
export function arcadePace(hero,fast,dt){
  const p=hero.position
  let weight=0
  const nearby=p.y<3.35&&abs(p.x)<11&&(abs(p.z+3.38)<5.6||abs(p.z-48)<1.14)
    ? flights : railFlights(p)
  if(nearby){
    for(const f of nearby){
      const x=p.x-f.x,z=p.z-f.z
      const across=abs(x*f.v-z*f.u)
      if(across>f.half+.015)continue
      const k=x*f.u+z*f.v
      if(k< -1.19||k>f.len+1.17)continue
      if(abs(p.y-stepHeight(f,p.x,p.z))>.61)continue
      const approach=smooth((k+1.14)/.85)*smooth((f.len+1.12-k)/.86)
      if(approach>Math.max(.001,weight)){
        hero.stairRun=f
        weight=approach
        if(weight===1||nearby===flights)break
      }
    }
  }
  const f=hero.stairRun
  if(!f)return
  hero.stair=mix(hero.stair||0,weight,damp(18,dt))
  if(hero.stair<.001&&!weight){hero.stairRun=null;hero.stair=0;return}
  return mix(fast?4.32:1.53,(fast?7.26:3.46)*f.tread,hero.stair)
}

// A planted toe has to stay behind the next vertical riser. Place the
// back of the heel close to the lip instead of raising the whole leg by
// a step when the shoe overlaps it. All offsets are measured in metres.
export function seatShoe(f,step,k,facing,gait,air,dt) {
  const margin=f.tread*.5-.056-.027*facing
  if(step.stoneRun!==f){
    step.stoneRun=f
    step.launchBias=step.shift=0
    step.clearLip=0
    step.elevation=step.stoneX=undefined
    step.targetStep=undefined
    step.pressure=false
  }
  // Pick the tread on the way through, before committing the heel.
  // Near a boundary, keep the chosen step as speed settles. Changing
  // targets under a planted toe can drop it a full riser in one frame.
  const mark=(k-margin)/f.tread
  let slot=Math.round(mark)
  if(gait>.74&&air>.56) {
    if(step.targetStep!==undefined&&abs(mark-step.targetStep)<.623)slot=step.targetStep
    step.targetStep=slot
  }else if(air>0||gait<.74)step.targetStep=undefined
  if(step.pushing||step.fixed&&!air&&gait>.953&&step.pressure) {
    step.launchBias=step.shift
    return step.shift
  }
  step.pressure=step.fixed&&!air&&gait>.953
  const correction=slot*f.tread+margin-k
  const offset=slot<0?Math.min(0,-k-.209-.046*facing):slot<f.steps?correction:0
  // Rebase in free swing so there is no sideways drift on the stone.
  const rest=gait<.43
  let target=offset
  if(!rest&&air>0)target=mix(step.launchBias,offset,smooth((air-.129)/.569))
  const rate=(!rest&&air>.34?2.73:rest?.64:1.028)*dt
  step.shift+=clamp(target-step.shift,-rate,rate)
  if(!air||rest)step.launchBias=step.shift
  return step.shift
}

// Turn the two brogues into local samples once, using the same neutral
// turn and pitch as the fitted legs. A rounded toe can clear the nosing
// even when the corner of its bounding box reaches the next tread.
const leather=new WeakMap()
function profile(actor,side){
  const g=actor.mesh,shape=g.geometry
  const cache=leather.get(shape)
  if(cache?.[side])return cache[side]
  const {bones,boneInverses}=g.skeleton
  const suffix=side===1?'L':'R'
  const i=bones.findIndex(b=>b.name==='Shoe'+suffix)
  if(i<0)return
  const j=bones.findIndex(b=>b.name==='Toe'+suffix)
  const m=boneInverses[i].elements
  const {skinIndex,position}=shape.attributes
  const s=Math.sin(-side*.161),c=Math.cos(-side*.161),data=[]
  for(let k=0;k<position.count;k++){
    const b=skinIndex.getX(k)
    if(b!==i&&b!==j)continue
    const a=position.getX(k),d=position.getY(k),e=position.getZ(k)
    const x=m[0]*a+m[4]*d+m[8]*e+m[12]
    const y=m[1]*a+m[5]*d+m[9]*e+m[13]
    const z=m[2]*a+m[6]*d+m[10]*e+m[14]
    data.push(c*x+s*z,y,c*z-s*x)
  }
  if(!data.length)return
  if(!cache)leather.set(shape,{})
  return leather.get(shape)[side]=new Float32Array(data)
}

export function onStone(actor,side,f,wx,wz,ux,uz,pitch,lift,air,dt){
  const sole=actor.figure?.foot?.[side]
  if(!sole)return
  const shoe=profile(actor,side)
  if(!shoe)return
  // Measure the support plane under a rotated heel independently from the toe.
  const k=(wx-f.x)*f.u+(wz-f.z)*f.v
  const facing=ux*f.u+uz*f.v
  const {scale}=actor.mesh
  const sideAxis=(uz*f.u-ux*f.v)*scale.x,front=facing*scale.z
  const sample=clamp(pitch*50+15,0,74.999),base=Math.floor(sample)
  const ankle=mix(sole[base],sole[base+1],sample-base)*.00001
  const c=Math.cos(pitch),s=Math.sin(pitch)
  let floor=-Infinity,lip=-Infinity,obstruction=0
  const {steps,tread,riser,inset=0,base:landing=apron}=f
  const foot=actor.steps[side]
  const active=dt>0&&foot.elevation!==undefined
  const rate=3.06+3.66*smooth((actor.speed-.68)/1.58)
  const highest=active?foot.elevation+rate*dt:Infinity
  const loaded=active&&!air&&lift<.009&&foot.loaded
  const limit=(loaded?Math.min(foot.elevation+.032,highest):highest)-landing-.00054
  for(let n=0;n<shoe.length;n+=3){
    const x=shoe[n],y=shoe[n+1],z=shoe[n+2]
    const rise=(s*z-c*y-ankle)*scale.y
    const m=(k+x*sideAxis+(s*y+c*z)*front+.0018)/tread
    const level=Math.floor(m)+1
    const h=riser*clamp(level-inset,0,steps)+rise
    floor=Math.max(floor,h)
    // During a pivot, a single toe can sweep into the vertical face.
    // Keep it this side of the edge until the whole sole clears it.
    if(h>limit&&level>inset){
      // An inset changes the height at each nosing. It does not
      // move the edge itself halfway across a tread.
      const allowed=Math.max(0,Math.floor((limit-rise)/riser+inset))
      obstruction=Math.max(obstruction,(m-allowed)*tread+.00016)
    }
    if(level<0||level>=steps)continue
    const r=clamp((m+1-level-.349)/.651)
    lip=Math.max(lip,h+riser*r*r*(3-2*r))
  }
  foot.clearLip=active?Math.max(obstruction,foot.clearLip-rate*dt):0
  if(loaded&&obstruction>0&&obstruction<.19){
    // A support foot stays on the tread it is turning on. After
    // clearing the toe, measure the load under its new contact patch.
    floor=-Infinity
    const held=k-foot.clearLip+.0018
    for(let n=0;n<shoe.length;n+=3){
      const x=shoe[n],y=shoe[n+1],z=shoe[n+2]
      const m=(held+x*sideAxis+(s*y+c*z)*front)/tread
      const height=riser*clamp(Math.floor(m)+1-inset,0,steps)
      floor=Math.max(floor,height+(s*z-c*y-ankle)*scale.y)
    }
  }
  let contact=landing+floor+.00054
  if(air>0){
    const ahead=Math.max(0,lip-floor)*smooth(air/.23)*smooth((1-air)/.25)
    const u=(k+.085+.054*facing)/tread
    const slot=Math.floor(u)
    const top=landing+riser*clamp(slot+smooth((u-slot+.053)/.935)-inset,0,steps)
    // The phase freezes wherever the player stops. Release the
    // predictive clearance with the stride, so an interrupted swing
    // settles onto the stone rather than hanging over the next step.
    contact=mix(contact,Math.max(top,contact+ahead-.765*lift),smooth((actor.stride-.035)/.873))
  }
  foot.elevation=active?clamp(contact+lift,foot.elevation-rate*dt,highest):contact+lift
  foot.loaded=lift<.009&&!air&&abs(foot.elevation-contact)<.012
  return foot.elevation-lift
}

// During a jump the ankle can roll as well as pitch. Project the final
// rotated leather onto the flight's two relevant axes, then require the
// lowest point of the sole above each tread to clear its upper face.
export function leapClearance(actor,side,f,ankle,mark,time){
  const shoe=profile(actor,side)
  if(!shoe)return false
  ankle.node.updateWorldMatrix(true,false)
  const m=ankle.node.matrixWorld.elements
  const dt=mark.time===undefined?0:time-mark.time
  const carry=dt>0&&dt<.1
  const reach=(5.53+1.56*actor.speed)*dt
  let wx=m[12],wz=m[14]
  if(carry){
    const span=Math.hypot(wx-mark.x,wz-mark.z)
    if(span>reach){
      wx=mix(mark.x,wx,reach/span)
      wz=mix(mark.z,wz,reach/span)
    }
  }
  const along=(wx-f.x)*f.u+(wz-f.z)*f.v+.0018
  const x=m[0]*f.u+m[2]*f.v,y=m[4]*f.u+m[6]*f.v,z=m[8]*f.u+m[10]*f.v
  const c=Math.cos(.161),s=Math.sin(-side*.161)
  const u=x*c+z*s,v=z*c-x*s
  const a=m[1]*c+m[9]*s,b=m[5],d=m[9]*c-m[1]*s
  const {tread,riser,steps,inset=0,base=apron}=f
  const rise=(4.34+1.05*actor.speed)*dt
  const limit=carry?mark.y+rise-base-.00072:Infinity
  let low=-Infinity,blocked=0,flat=-Infinity
  for(let i=0;i<shoe.length;i+=3){
    const px=shoe[i],py=shoe[i+1],pz=shoe[i+2]
    const k=(along+u*px+y*py+v*pz)/tread
    const h=a*px+b*py+d*pz
    const level=Math.floor(k)+1-inset
    const floor=riser*clamp(level,0,steps)-h
    low=Math.max(low,floor)
    flat=Math.max(flat,-h)
    if(floor>limit&&level>0&&along<f.len+.24){
      const allowed=Math.max(0,Math.floor((limit+h)/riser+inset))
      blocked=Math.max(blocked,(k-allowed)*tread+.00013)
    }
  }
  // Raise the knee before crossing a nosing. Advancing the foot and
  // raising it simultaneously can kick the whole leg up in one frame.
  mark.x=wx-f.u*blocked
  mark.z=wz-f.v*blocked
  const target=Math.max(m[13],base+low+.00072)
  mark.y=carry?Math.max(base+flat+.00072,clamp(target,mark.y-rise,mark.y+rise)):target
  mark.time=time
  mark.dx=(mark.x-m[12])/actor.mesh.scale.x
  mark.dy=(mark.y-m[13])/actor.mesh.scale.y
  mark.dz=(mark.z-m[14])/actor.mesh.scale.z
  return abs(mark.dx)+abs(mark.dy)+abs(mark.dz)>.00002
}
