import * as THREE from 'three'
import { clamp, cos, mix, sin } from './form.js'
import { localPoint } from './fleet.js'
import { bend, hand, step } from './gesture.js'
import { phase } from './coachMotion.js'
import { soften } from './coachPose.js'

const V=()=>new THREE.Vector3(),Q=()=>new THREE.Quaternion(),sides=[-1,1]
const along=V(),across=V(),thigh=V(),shin=V(),axis=V(),swing=Q(),roll=Q()
const yAxis=V().set(0,1,0)

// Solve the two segments in the plane of a forward knee.
// The lengths are those of the particular costume fitted to this actor.
function chain(start,end,first,last,basis,pole) {
  const a=first.length(),b=last.length()
  along.subVectors(end,start)
  const d=clamp(along.length(),Math.abs(a-b)+.0001,a+b-.0001)
  along.normalize()
  across.copy(pole).addScaledVector(along,-pole.dot(along)).normalize()
  const u=(d*d+a*a-b*b)/(2*d)
  thigh.copy(along).multiplyScalar(u).addScaledVector(across,Math.sqrt(Math.max(0,a*a-u*u)))
  shin.copy(along).multiplyScalar(d).sub(thigh).normalize()
  thigh.normalize()
  axis.copy(first).normalize().applyQuaternion(basis)
  swing.setFromUnitVectors(axis,thigh).multiply(basis)
  axis.copy(last).normalize().applyQuaternion(swing)
  roll.setFromUnitVectors(axis,shin).multiply(swing)
}

// Alternate holds and moving phases. In a hold the shoe stays at one
// point on the pavement, even as the root passes over it.
function stepAt(out,marks,t) {
  const last=marks.length-1
  let i=0
  while(i<last&&t>marks[i][1])i++
  const b=marks[i],a=marks[Math.max(0,i-1)]
  const u=i?phase(t,a[1],b[0]):1
  // Gain height before crossing a raised edge, descend after it.
  const lift=b[3]>a[3]?phase(u,0,.413):phase(u,.587,1)
  out.set(mix(a[2],b[2],u),mix(a[3],b[3],lift)+4*u*(1-u)*b[5],mix(a[4],b[4],u))
  return mix(a[6],b[6],u)
}

const foot=V(),ankle=V(),pole=V(),base=V(),basis=Q(),local=Q(),toe=Q(),hips=V()
const ground=V()
function floor(r,x,z){
  localPoint(r.c.position,r.c.yaw,r.s*x,z,ground)
  return r.city.floor(ground.x,0,ground.z)
}

// The player braces against the rear foot, steps back with the draw
// and circles behind the driver's shoes on the way back to the seat.
const front=[
  [0,.389,1.741,0,-.659,0,-.614],
  [.673,.974,1.193,0,-.303,.087,-1.116],
  [1.404,1.653,1.943,0,-1.038,.114,.031],
  [2.012,2.362,1.189,0,-.254,.098,-.818]
]
const rear=[
  [0,.491,1.591,0,-.932,0,-.519],
  [.751,1.392,1.412,0,-.793,.069,-.776],
  [1.617,2.007,1.436,0,-1.054,.065,.027],
  [2.251,2.374,1.048,0,-.391,.084,-.487]
]
function measure(r,marks,side) {
  return marks.map(([a,b,x,y,z,lift,yaw],i)=>{
    if(i===2){x-=.236*(1-r.room);z-=.187*(1-r.room)}
    if(i)z-=(i===1?.235:.725)*r.tight
    else if(!(r.c.variant%2))z-=.399
    const h=yaw-.093*side
    function at(u,v){
      return floor(r,x+u*cos(h)+v*sin(h),z-u*sin(h)+v*cos(h))
    }
    y=Math.max(at(0,0),at(.071,-.112),at(-.071,-.112),at(.068,.219),at(-.068,.219))
    return [a,b,x,y,z,lift,yaw]
  })
}
const shoe={1:V(),'-1':V()},bearing={1:Q(),'-1':Q()}
const pitch=new THREE.Vector3(1,0,0)
function pin(b,rotation,w) {
  local.copy(b.up.abs).invert().multiply(rotation)
  b.node.quaternion.slerp(local,w)
  step(b)
}

function plant(figure,k,target,direction,w) {
  const {b,body}=figure,a=b['Thigh'+k],knee=b['Shin'+k],end=b['Shoe'+k]
  step(a)
  chain(a.at,target,knee.local,end.local,body.abs,pole)
  pin(a,swing,w)
  pin(knee,roll,w)
  pin(end,direction,w)
  soften(b['Toe'+k],w,0)
}

function foothold(hero,r,w){
  const {b,body}=hero.figure, {s,time:t,c}=r
  r.front??=measure(r,front,1)
  r.rear??=measure(r,rear,-1)
  let lower=Infinity
  for(const j of sides){
    const k=j>0?'L':'R',ankle=shoe[j]
    const lead=j===s
    let yaw=stepAt(foot,lead?r.front:r.rear,t)
    const push=phase(t,1.79,1.998)*(1-phase(t,2.084,2.249))
    const lean=phase(t,.406,.624)*(1-phase(t,.933,1.231))
    const rise=lead?0:lean+.876*push
    const heel=lean*(c.variant===0?.684:.576)+push*(.343+.271*r.tight)
    if(rise){
      // Pivot on the ball of the rear shoe while leaning in through
      // the door. The toe keeps the same mark as the heel comes up.
      const a=yaw+.093,b=a-.413*rise
      const reach=.194*cos(heel)-.095*sin(heel)
      foot.x+=.194*sin(a)-reach*sin(b)-.057*(cos(a)-cos(b))
      foot.z+=.194*cos(a)-reach*cos(b)+.057*(sin(a)-sin(b))
      foot.y+=Math.max(0,.095*cos(heel)+.194*sin(heel)-.103)
      yaw-=.413*rise
    }
    if(lead){
      const step=phase(t,1.653,2.012)
      foot.x-=.151*4*step*(1-step)
      foot.z-=.117*4*step*(1-step)
    }
    localPoint(c.position,c.yaw,s*foot.x,foot.z,ankle)
    ankle.y=b['Shoe'+k].rest.y+foot.y-hero.position.y
    bearing[j].setFromAxisAngle(yAxis,c.yaw+yaw*s-.093*j)
    if(rise)bearing[j].multiply(toe.setFromAxisAngle(pitch,heel))
    if(w<1){
      const end=b['Shoe'+k]
      ankle.lerp(end.at,1-w)
      ankle.y=Math.max(ankle.y,end.rest.y)
      bearing[j].slerp(end.abs,1-w)
    }
    const a=b['Thigh'+k],l=b['Shin'+k].local.length()+b['Shoe'+k].local.length()-.014
    step(a)
    const stretch=(a.at.x-ankle.x)**2+(a.at.z-ankle.z)**2
    lower=Math.min(lower,ankle.y+Math.sqrt(Math.max(.09,l*l-stretch))-a.at.y)
  }
  const level=mix(mix(r.front[0][3],Math.min(r.front[1][3],r.rear[1][3]),phase(t,.393,.713)),
    Math.min(r.front[2][3],r.rear[2][3]),phase(t,.927,1.388))
  const end=mix(level,r.front[3][3],phase(t,1.606,2.078))
  // Bend further when pulling from a raised pavement, to keep the
  // shoulder and sleeve within reach at the height of the cabin.
  const dip=Math.max(0,end-r.origin.y)*.693*phase(t,.476,.753)*(1-phase(t,1.174,1.579))
  b.Hips.node.position.y+=Math.min(lower,(end-dip-hero.position.y)*w)
  step(b.Hips)
  for(const j of sides) {
    pole.set(.134*j,0,1).applyQuaternion(body.abs)
    plant(hero.figure,j>0?'L':'R',shoe[j],bearing[j],1)
  }
}

// Probe the ball and heel as well as the ankle. With one sole bridging
// a kerb, the ankle alone can report the lower of the two surfaces.
function footholdHeight(city,p,yaw){
  const a=sin(yaw),b=cos(yaw)
  const at=(x,z)=>city.floor(p.x+b*x+a*z,0,p.z-a*x+b*z)
  return Math.max(at(0,0),at(-.074,-.11),at(.074,-.11),at(-.079,.203),at(.079,.203))
}

// Transfer weight from the planted foot by the running board, stepping
// away with the outer shoe first. Only use this footprint for a normal
// dismount; if boxed in, allow the clearance path to lead the legs.
export function stepBack(hero,q,city) {
  const f=hero.figure,{c,t,s,out}=q
  if(!f||t<.555||q.aperture<.64)return
  const dz=(out.x-c.position.x)*sin(c.yaw)+(out.z-c.position.z)*cos(c.yaw)
  if(dz< -1.15||dz>-.45)return
  const carry=phase(t,.555,.654)
  if(!carry)return
  const {b}=f
  const tight=1-q.aperture
  // Stay over the supporting shoe until the other heel has landed.
  // Underneath this motion the walking cycle is still settling from
  // the seat. Match the final marks directly to the standing stance.
  const shift=phase(t,.696,.782)*(1-phase(t,.792,.898))
  const rise=.732+.077*phase(t,.607,.736)-.056*shift+.116*phase(t,.837,1.028)
  b.Hips.node.position.y=mix(b.Hips.node.position.y,rise,phase(t,.594,.685))
  // Retain weight on the inside leg while the door is still open.
  // The long coupé door sweeps further back than the taxi's.
  const hold=phase(t,.594,.713)*(1-phase(t,.722,.957))*phase(q.aperture,.635,.966)
  const advance=(c.variant%2?.123:.245)*hold
  b.Hips.node.position.z+=advance*cos(hero.mesh.rotation.y-c.yaw)
  b.Hips.node.position.x-=advance*sin(hero.mesh.rotation.y-c.yaw)
  step(b.Hips)
  for(const j of sides){
    const outer=j===s,k=j>0?'L':'R'
    const u=outer?phase(t,.599,.779):phase(t,.74,.978)
    const h=4*u*(1-u)
    localPoint(c.position,c.yaw,s*(outer?1.389:1.152),(outer?-.337:-.201)-1.133*tight,ankle)
    const support=q.street??={}
    ankle.y=support[j]??=footholdHeight(city,ankle,c.yaw+s*.636)
    localPoint(out,c.yaw,j*.115,-.066*j,base)
    base.y=support[2*j]??=footholdHeight(city,base,c.yaw-.049*j)
    const height=base.y>ankle.y?phase(u,0,.417):phase(u,.583,1)
    const rise=mix(ankle.y,base.y,height)
    ankle.lerp(base,u)
    ankle.y=rise+b['Shoe'+k].rest.y-hero.position.y+h*(outer?.107:.092)
    toe.setFromAxisAngle(yAxis,mix(hero.mesh.rotation.y,c.yaw-.049*j,u))
    pole.set(j*.187,.163*h,1).applyQuaternion(f.body.abs)
    if(carry<1){
      const end=b['Shoe'+k]
      ankle.lerp(end.at,1-carry)
      toe.slerp(end.abs,1-carry)
      pole.normalize().lerp(along.subVectors(b['Shin'+k].at,b['Thigh'+k].at).normalize(),1-carry)
    }
    plant(f,k,ankle,toe,1)
  }
}

// Clear the nickel tread one shoe at a time. The return journey starts
// at the footwell and steps back over the same lip.
const marks=[-1,1].map(()=>({target:V(),axis:V(),orientation:Q()}))
export function stepIn(hero,q,city) {
  if(!hero.figure)return
  const {c,s,fold:t}=q,{b}=hero.figure
  const draw=q.parked,clock=q.mark
  const w=draw?phase(clock,-.071,.116):phase(t,0,.109),tight=1-q.aperture,close=phase(tight,.321,.629)
  const seat=phase(t,.476,.935)
  const tuck=phase(t,.042,.278)*(1-seat)
  hero.attendX=-s*tuck*1.23
  hero.attendY=-tuck*1.61
  hero.effort=tuck*.38
  const last=t-(s>0?.108:0)*phase(t,.213,.409)*(1-phase(t,.716,.972))
  basis.setFromAxisAngle(yAxis,c.yaw)
  let lower=0
  for(const j of sides){
    const guide=j!==s,k=j>0?'L':'R'
    // With little room to swing the door, wait for the hip to turn
    // past the jamb before the inside knee crosses the cushion.
    const delay=guide?phase(tight,.037,.53):0
    const lift=draw?(guide?phase(clock,1.066,1.403):phase(clock,1.81,2.092)):
      guide?phase(t,.003,.259):phase(last,.245,.47)
    const land=draw?(guide?phase(clock-.139*delay,1.487,1.901):phase(clock,2.136,2.53)):
      guide?phase(t,.372,.661):phase(last,.636,.904)
    const pass=draw?(guide?phase(clock-.25*delay,1.292,1.795):phase(clock,1.916,2.383)):
      guide?phase(t-.094*phase(tight,.371,.563),.171,.601):phase(last,.304,.746)
    const across=s<0?.658*(guide?phase(t,.511,.856):phase(t,.596,.913)):0
    const x0=q.occupied?(guide?1.048:1.199):(guide?1.152:1.389)
    const z0=q.occupied?(guide?-.391:-.254):(guide?-.201:-.337)
    let x=mix(x0,guide?.192:.477,pass)-across
    // Turn each toe around the front of the seat before bringing the
    // knee in. The outside shoe holds until the first one clears the sill.
    const sweep=guide?phase(t,.045,.292):phase(last,.244,.544)
    const round=guide?.092*phase(t,.223,.359)*(1-phase(t,.465,.701)):0
    let z=mix(z0-1.133*tight,guide?.474:.451,sweep)+.038*land+round
    let clearance=0,heading=hero.mesh.rotation.y,road=0
    if(draw){
      // At every mark one foot is supporting the body. The trailing
      // shoe stays outside until the seat takes the driver's weight.
      const back=guide?phase(clock,.32,.537):phase(clock,.048,.319)
      const forward=guide?phase(clock,.527,.724):phase(clock,.724,1.048)
      const retreat=q.dest-(c.variant%2?.299:.315)
      const u=mix(guide?1.325:1.419,guide?1.553:1.723,back)
      const v=mix(q.dest+(guide?-.091:.091),retreat+(guide?.178:.151),back)
      const markX=mix(u,guide?1.296:1.181,forward)
      const approach=(guide?mix(retreat,-.243,.67):-.151)-(guide?1.19:.682)*tight
      const markZ=mix(v,approach,forward)
      const cross=guide?phase(clock,1.985,2.495):phase(clock,2.061,2.523)
      const shift=s<0?.658*cross:0
      x=mix(markX,guide?.201:.465,pass)-shift
      // Arc around the front corner before crossing inboard. A straight
      // interpolation from the curb to the pedals cuts through the pad.
      const around=guide?phase(clock-.156*delay,1.103,1.516):phase(clock,1.81,2.119)
      const corner=guide?0:.132*phase(clock,2.036,2.193)*(1-phase(clock,2.28,2.476))
      z=mix(markZ,guide?.467:.453,around)+.026*land+corner
      clearance=.273*back*(1-back)+.346*forward*(1-forward)
      // Sample the three contacts, never the curb under a swinging
      // boot. A discontinuity there used to drop a knee in one frame.
      if(city&&lift<1){
        const at=(x,z,yaw)=>{
          localPoint(c.position,c.yaw,s*x,z,ground)
          return footholdHeight(city,ground,c.yaw+s*yaw)
        }
        const support=q.street??={}
        const h0=support[j]??=at(guide?1.325:1.419,q.dest+(guide?-.091:.091),-1.29)
        const h1=support[2*j]??=at(guide?1.553:1.723,retreat+(guide?.178:.151),-.51)
        const h2=support[3*j]??=at(guide?1.296:1.181,approach,guide?-.217:.164)
        const weight=h2<h1?phase(forward,.838,1):phase(forward,0,.377)
        const away=h1<h0?phase(back,.4,1):phase(back,0,.56)
        road=mix(mix(h0,h1,away),h2,weight)-hero.position.y
      }
      heading=c.yaw+s*mix(mix(-1.29,-.51,back),guide?-.217:.164,forward)
    }else if(city&&lift<1){
      const support=q.street??={}
      localPoint(c.position,c.yaw,s*x0,z0-1.133*tight,ground)
      const h=support[j]??=footholdHeight(city,ground,c.yaw+s*.636)
      road=h-hero.position.y
    }
    // Keep the far toe behind the armrest until it has cleared the post.
    const heel=close*(.218+.174*phase(x,.718,1.11))*phase(x,.693,.927)*(1-phase(x,1.112,1.414))*(draw?lift:1)
    localPoint(c.position,c.yaw,s*x,z-heel,ankle)
    // A planted shoe belongs to the pavement, not the moving root.
    ankle.y=mix(b['Shoe'+k].rest.y+clearance+road,.492+c.position.y-hero.position.y,lift)-.185*land
    if(draw&&s<0&&guide)ankle.y+=.092*sin(Math.PI*phase(clock,1.985,2.495))
    const wedge=phase(tight,.311,.556)*phase(x,.614,.951)
    const over=draw?phase(clock,guide?1.73:1.928,guide?1.975:2.118)*(1-phase(clock,2.42,2.57)):
      phase(t,guide?.354:.463,guide?.536:.633)*(1-phase(t,.81,.937))
    const flex=(guide?1.096:2.18)*(lift-land)+.386*wedge+3.6*over
    pole.set(s*(guide?-.247:-.013)+j*.174-s*wedge*.156,
      flex*mix(1,phase(z,-.27,.181),wedge),1-.364*wedge).applyQuaternion(basis)
    toe.setFromAxisAngle(yAxis,mix(heading,c.yaw-.057*j,pass)-s*.534*(lift-land))
    if(draw)toe.multiply(local.setFromAxisAngle(pitch,.17*(lift-land)+clearance*1.4))
    if(w<1) {
      const a=b['Thigh'+k],knee=b['Shin'+k],end=b['Shoe'+k]
      // For the walk up to the latch, blend from the world-space marks
      // that gait computed before the torso bent down for the handle.
      if(!draw){step(a);step(knee);step(end)}
      ankle.lerp(end.at,1-w)
      pole.normalize().lerp(base.subVectors(knee.at,a.at).normalize(),1-w)
      toe.slerp(end.abs,1-w)
      // Keep the incoming shoe above the kerb as it rolls from the
      // walking pose. Its tip can be lower than a flat shoe by several
      // centimetres, especially on a short run straight to the latch.
      const outline=hero.figure.foot?.[j]
      if(outline){
        const up=base.copy(yAxis).applyQuaternion(local.copy(toe).invert())
        const a=clamp((Math.atan2(-up.z,up.y)+.3)*50,0,74.99),i=Math.floor(a)
        const sole=mix(outline[i],outline[i+1],a-i)*.00001+.051*Math.abs(up.x)
        const lift=draw?.042*sin(Math.PI*w):0
        ankle.y=Math.max(ankle.y,road+sole+lift)
      }
    }
    const mark=marks[(j+1)/2]
    mark.target.copy(ankle);mark.axis.copy(pole);mark.orientation.copy(toe)
    if(draw&&clock<1.83){
      const top=b['Thigh'+k]
      step(top)
      const length=b['Shin'+k].local.length()+b['Shoe'+k].local.length()-.009
      const horizontal=(top.at.x-ankle.x)**2+(top.at.z-ankle.z)**2
      const room=ankle.y+Math.sqrt(Math.max(.01,length*length-horizontal))-top.at.y
      lower=Math.min(lower,room*w*(1-phase(clock,1.58,1.83)))
    }
  }
  if(lower<0){
    b.Hips.node.position.y+=Math.max(-.165,lower)
    for(const bone of Object.values(b))if(bone!==b.Root)step(bone)
  }
  for(const j of sides){
    const k=j>0?'L':'R',mark=marks[(j+1)/2]
    pole.copy(mark.axis)
    plant(hero.figure,k,mark.target,mark.orientation,1)
    // The walking pose still runs underneath this transfer. Fold each
    // front over the actual rising knee, then match the seated coat
    // before the cabin rig takes over. The rear vents trail the turn.
    along.copy(thigh).applyQuaternion(local.copy(b.Hips.abs).invert())
    const knee=clamp(Math.atan2(Math.max(.001,along.z),-along.y),0,2.24)
    const sweep=phase(t,.246,.829)
    soften(b['Quarter'+k],w,mix(-knee-.073,-1.707,seat),
      mix(.54*along.x,.069*j,seat),j*(.11+.17*tuck))
    soften(b['Tail'+k],w,mix(.125+.17*tuck,-1.113,sweep),
      -.088*j-.142*s*tuck,j*(.091+.177*tuck))
  }
}

// Grip the actual sleeve joint and the turned cuff after the driver's
// contact pose has run. The two hands release independently on the throw.
const collar=V(),elbow=V(),wrist=V(),normal=V(),finger=V(),target=V(),rest=V(),lead=V()
const palm=Q(),opening=Q(),frame=new THREE.Matrix4(),tips=V(),back=V(),edge=V()
function orient(q,a,b) {
  tips.copy(a).normalize()
  edge.crossVectors(tips,b).normalize()
  back.crossVectors(edge,tips)
  return q.setFromRotationMatrix(frame.makeBasis(tips,back,edge))
}

function grip(hero,r,a,front,w,reach) {
  step(a.clavicle)
  step(a.upper);step(a.fore);step(a.twist);step(a.wrist);step(a.index)
  const s=r.s,turn=r.c.yaw
  basis.setFromAxisAngle(yAxis,turn)
  if(front) {
    target.lerpVectors(elbow,wrist,.818)
    normal.set(.26*s,.769,.441)
    finger.set(-.358*s,-.575,.486)
  } else {
    target.lerpVectors(collar,elbow,.173)
    normal.set(.607*s,.273,-.797)
    finger.set(-.491*s,-.826,.231)
  }
  normal.normalize().applyQuaternion(basis)
  finger.normalize().applyQuaternion(basis)
  target.addScaledVector(normal,front?.047:.073)
  target.y-=hero.position.y
  lead.set(.658*a.s,-.811,-.523).applyQuaternion(hero.figure.body.abs)
  // Carry the shoulders through the throw. The first hand comes off the
  // sleeve already open. The other follows the turned shoulder outwards.
  if(reach>0) {
    const back=phase(r.time,1.78,2.207)
    rest.set(s*mix(front?.176:.353,front?-.326:-.275,back),
      mix(front?-.263:-.098,-.369,back),mix(front?.154:.351,.247,back))
    target.lerp(rest.applyQuaternion(basis).add(a.upper.at),1-w)
    // Rotate the whole glove. Blending its two axes independently can
    // turn them parallel midway through opening the hand.
    orient(palm,finger,normal)
    finger.set(s*mix(.625,-.37,back),-.41,.726).applyQuaternion(basis)
    normal.set(front?s*.821:s*mix(.163,-.693,back),front?.573:.829,-.412).applyQuaternion(basis)
    orient(opening,finger,normal)
    palm.slerp(opening,1-w)
    finger.set(1,0,0).applyQuaternion(palm)
    normal.set(0,1,0).applyQuaternion(palm)
  }
  const k=w+(1-w)*reach
  // First solve through the knuckle. Use that forearm as a guide for
  // the palm so a passing sleeve never asks for a full turn at the cuff.
  chain(a.upper.at,target,a.fore.local,rest.copy(a.forearm).multiplyScalar(a.f+a.index.local.length()),a.upper.up.abs,lead)
  normal.lerp(rest.set(a.s,.038,-.193).applyQuaternion(roll),.663)
  finger.lerp(rest.copy(a.index.local).normalize().applyQuaternion(roll),.613)
  if(k<1) {
    target.lerp(a.index.at,1-k)
    normal.lerp(rest.set(a.s,.038,-.193).applyQuaternion(a.wrist.abs),1-k)
    finger.lerp(rest.copy(a.index.local).normalize().applyQuaternion(a.wrist.abs),1-k)
    lead.lerp(rest.subVectors(a.fore.at,a.upper.at).normalize(),1-k)
  }
  hand(a,target,finger,normal,lead,.281+.971*w,true,.122*a.s*w)
  if(a.thumb)bend(a.thumb,.216*w,-.235*a.s*w,-.396*a.s*w)
}

export function pullPose(hero,q) {
  const r=q.pull,f=hero.figure
  if(!r||!f)return
  const {s,time:t,actor:d}=r
  const w=phase(t,.313,.557)*(1-phase(t,2.175,2.307))
  if(t<=.313||t>=2.395)return
  const {b}=f
  b.Hips.node.position.lerp(hips.set(0,d[4],.013),w)
  soften(b.Hips,w,d[5]*.247,-s*d[6]*.224,s*d[7]*.267)
  foothold(hero,r,phase(t,.313,.557))
  if(w<=0)return
  soften(b.Waist,w,d[5]*.443,s*d[6]*.615,s*d[7]*.396)
  soften(b.Chest,w,d[5]*.238,s*d[6]*.483,s*d[7]*.317)
  soften(b.Back,w,d[5]*.072,s*d[6]*.126,s*d[7]*.02)
  // Watch the held arm, follow the driver's descent, then turn back
  // to the open door before the leading shoe crosses the threshold.
  const follow=1-phase(t,1.833,2.144)
  const bow=(.397*phase(t,1.016,1.52)+.222*phase(t,1.424,1.761))*follow
  const look=s*mix(.087,.306-.497*phase(t,1.077,1.496)+.963*phase(t,1.546,1.885),follow)
  // Shift focus from the cuff to the pavement ahead of the head.
  hero.attendX=w*s*(.72-2.3*phase(t,1.013,1.287)+3.38*phase(t,1.458,1.736))
  hero.attendY=-w*(.98+1.62*phase(t,.973,1.36))*follow
  hero.effort=w*phase(t,.602,1.043)*(1-phase(t,1.433,1.992))
  soften(b.Neck,w,-d[5]*.349+.385*bow,.421*look)
  soften(b.Head,w,.12-d[5]*.33+.615*bow,.579*look,s*.054)
  const reach=phase(t,1.28,1.39)*(1-phase(t,1.833,2.233))
  // Wind the cloth behind the hips during the backward step, then
  // let it swing through while the hands open. Transfer the load to
  // the shoulders in the same order as the two grips.
  const brace=phase(t,.742,1.009)*(1-phase(t,1.238,1.576))
  const returnStep=phase(t,1.312,1.637)*(1-phase(t,1.919,2.26))
  for(const arm of [f.l,f.r]){
    const j=arm.s,k=j>0?'L':'R'
    const hold=j===s?r.grip:r.draw
    soften(arm.clavicle,w,.032-.13*brace,j*(.074*brace-.167*hold),j*(.122*hold+.053*reach))
    soften(b['Tail'+k],w,.091+.27*brace-.076*returnStep,-s*.15*returnStep,j*(.058+.117*brace))
    soften(b['Quarter'+k],w,-.24*brace-.18*returnStep,.074*returnStep*s,j*(.033+.063*returnStep))
  }
  if(!(reach||r.grip||r.draw))return
  const driver=q.move,A=driver.rig.arms[s],bones=driver.bones
  bones[A.hand].getWorldPosition(wrist)
  collar.setFromMatrixPosition(bones[A.upper].matrixWorld)
  elbow.setFromMatrixPosition(bones[A.lower].matrixWorld)
  for(const a of [f.l,f.r]){
    const front=a.s===s,k=front?r.grip:r.draw
    if(k>0||reach>0)grip(hero,r,a,front,k,reach)
  }
}
