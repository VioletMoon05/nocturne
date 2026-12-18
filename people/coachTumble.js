import * as THREE from 'three'
import { clamp, cos, mix, sin } from './form.js'
import { localPoint } from './fleet.js'
import { phase, sample } from './coachMotion.js'

const V=()=>new THREE.Vector3(),Q=()=>new THREE.Quaternion(),sides=[-1,1]
const angles=new THREE.Euler(),matrix=new THREE.Matrix4()
function rot(q,x,y=0,z=0){return q.setFromEuler(angles.set(x,y,z,'YXZ'))}

const spot=V()
function floor(r,x,z) {
  localPoint(r.origin,r.angle,r.s*x,z,spot)
  return r.city.floor(spot.x,0,spot.z)
}
function toMesh(a,r,x,y,z,out) {
  const d=r.driver,dx=r.s*(x-d[1]),dz=z-d[2]
  const c=cos(r.s*d[3]),h=sin(r.s*d[3])
  return out.set(dx*c-dz*h,y,dx*h+dz*c).divide(a.mesh.scale)
}
function ground(a,v) {
  spot.copy(v).multiply(a.mesh.scale).applyQuaternion(a.mesh.quaternion).add(a.position)
  return (a.ground(spot.x,0,spot.z)-a.position.y)/a.mesh.scale.y
}

// While airborne there is no ankle target. Turn the thighs under the
// pelvis, flex the knees about a single hinge, then let the shoes trail
// the turn. The second shoe clears the tread a fraction after the first.
//        t       near: splay, hip, twist, knee, ankle         far
const trail=[
  [    0,  .044,-1.837,  .058, 1.788,  .137, -.044,-1.812, -.031, 1.826,  .114],
  [ .535,  .061,-1.921,  .031, 1.798,  .134, -.058,-1.896,  .015, 1.844,  .108],
  [ .722,  .058,-2.039, -.005, 1.814,  .104, -.059, -2.03,  .034, 1.881,  .107],
  [ .844, -.014,-2.027,  .005, 1.829,  .026, -.151,-1.964, -.005, 1.848,  .085],
  [  .94, -.114,-1.996,  .042, 1.852, -.057, -.264,-1.859, -.045, 1.788,  .062],
  [1.034, -.258,-1.903,  .123, 1.899, -.149, -.399,-1.652, -.091, 1.679,  .038],
  [ 1.13, -.435,-1.689,  .268, 1.952, -.245, -.521,-1.324, -.139, 1.509,  .014],
  [ 1.23, -.531,-1.342,  .415, 1.992, -.335, -.566, -.887, -.183, 1.349, -.007],
  [ 1.35, -.474, -.954,  .369, 1.995, -.393,  -.55,  -.44, -.171, 1.254, -.022],
  [1.462, -.318, -.655,  .179, 1.819, -.393, -.438, -.212, -.157, 1.197, -.031],
  [1.563, -.159, -.449,  .035, 1.547, -.326, -.315, -.179, -.119, 1.129, -.026],
  [1.672, -.011, -.313, -.051, 1.287, -.231, -.199,  -.18, -.046,  1.09, -.001],
  [1.768,  .076, -.207, -.079, 1.061,  -.13, -.068, -.194,  .021, 1.077,  .029]
]
const legs=new Float64Array(11)
const down=V().set(0,-1,0),up=V(),across=V(),forward=V(),pole=V(),line=V()
const upper=Q(),lower=Q(),shoe=Q(),local=Q(),turn=Q()
const start=V(),knee=V(),foot=V(),calf=V(),thigh=V(),step=V(),axis=V()
const lead=[
  [2.25,.179,-.812, .012,1.735,.062],
  [2.39,.209,-.741, .021,1.613,.137],
  [2.53,.302,-.491, .043,1.359,.328],
  [2.69,.353,-.169, .012, .943,.437],
  [2.84,.227, .173, .039, .225,.279],
  [2.93,.176, .312, 0,    0,   .156],
  [3.24,.176, .312, 0,    0,   .156],
  [3.45,.171, .271, 0,    .308,.156]
]
const back=[
  [2.49,.178,-.761, .007,1.609,.094],
  [2.68,.169,-.565, 0,   1.328,.079],
  [2.79,.149,-.433, 0,   1.253,.046],
  [2.98,.149,-.433, 0,   1.253,.046],
  [3.142,.147,-.193,.084, .962,.069],
  [3.315,.121, .394,.073, .298,.029],
  [3.424,.106, .717,0,    0,   .046]
]
const path=new Float64Array(6)
const lengths=[.175,.213,.185,.198],kneecaps=[.157,.108,.193,.106]
function sole(a,pitch) {
  return Math.max(0,cos(pitch))*.087+sin(pitch)*lengths[a.style.vehicle]
}

// Solve in a plane defined by the knee hinge. For both a trailing shin
// and a planted shoe the knee bends to the front of that same plane.
function swing(start,goal,first,last,pole,soft=.052) {
  line.subVectors(goal,start)
  const length=first+last-.004
  const raw=Math.max(line.length(),Math.abs(first-last)+.004)
  const d=raw<=length-soft?raw:length-soft*soft/(raw-length+2*soft)
  line.normalize()
  across.copy(pole).addScaledVector(line,-pole.dot(line)).normalize()
  const u=(d*d+first*first-last*last)/(2*d)
  thigh.copy(line).multiplyScalar(u).addScaledVector(across,Math.sqrt(Math.max(0,first*first-u*u)))
  calf.copy(line).multiplyScalar(d).sub(thigh).normalize()
  thigh.normalize()
}

function braceLeg(a,r,j,hip,leg) {
  const {s,time:t}=r,near=j===s
  const A=a.bones[leg.hip],B=a.bones[leg.knee],C=a.bones[leg.foot]
  const u=near?1:6
  upper.setFromEuler(angles.set(legs[u+1],s*legs[u+2],s*legs[u],'XZY'))
  rot(lower,legs[u+3])
  rot(shoe,legs[u+4])
  const support=phase(t,1.713,1.833)
  if(support) {
    const first=B.position.length(),last=C.position.length()
    start.copy(A.position).applyQuaternion(hip.quaternion).add(hip.position)
    // Take the weight just below the kneecap and let the instep swing
    // down. Keep the shin long while the torso slides to a stop.
    const tuck=phase(t,near?2.296:2.499,near?2.569:2.726)
    const side=j*(near?.034:.064)
    knee.copy(start)
    knee.x+=side
    knee.z-=.365
    const drop=Math.max(0,(near?1.802:1.819)-t)
    const h=r.paving,scale=a.mesh.scale.y
    const bed=near?h.nearKnee:h.farKnee
    const toe=near?h.nearToe:h.farToe
    const pad=kneecaps[a.style.vehicle]+(bed-a.position.y)/scale+1.52*drop
    const y=clamp(pad-start.y,-first+.009,-.049)
    knee.y=start.y+y
    knee.z=start.z-Math.sqrt(Math.max(0,first*first-y*y-side*side))
    const land=phase(t,near?1.738:1.779,near?1.967:2.023)
    const incline=mix(1.898,1.726,land)-.187*phase(t,2.242,2.553)
    foot.copy(knee)
    foot.x+=j*.024
    foot.z-=.387
    foot.y=(toe-a.position.y)/scale+sole(a,incline)+(1-land)*(near?.137:.148)
    foot.y=Math.max(foot.y,knee.y+.073+y)
    foot.z=knee.z-Math.sqrt(Math.max(.032,last*last-(foot.y-knee.y)**2-.024**2))
    thigh.subVectors(knee,start).normalize()
    calf.subVectors(foot,knee).normalize()
    rot(turn,incline,j*.056)
    if(tuck) {
      // Bring one knee outside the ribs, plant that sole and only then
      // unweight the other knee. Both footholds live on the street.
      sample(near?lead:back,t,path)
      const dx=j*s*path[1],dz=path[2],twist=path[5]
      const x=r.x+dx*r.dz+dz*r.dx,z=r.z-dx*r.dx+dz*r.dz
      const height=near?mix(toe,h.near,phase(t,2.397,2.734)):
        mix(mix(toe,h.push,phase(t,2.403,2.649)),h.far,phase(t,2.939,3.229))
      const lift=height-a.position.y+sole(a,path[4])+path[3]
      toMesh(a,r,x,lift,z,step)
      const heading=s*(r.yaw-r.driver[3])+j*twist
      axis.set(cos(heading),0,-sin(heading))
      pole.subVectors(step,start).cross(axis)
      if(near) {
        const flare=phase(t,2.273,2.418)*(1-phase(t,2.439,2.665))
        pole.addScaledVector(axis,(a.style.vehicle===2?.534:.458)*j*flare)
      }
      pole.normalize()
      swing(start,step,first,last,pole,.014)
      thigh.lerp(up.subVectors(knee,start).normalize(),1-tuck).normalize()
      calf.lerp(up.subVectors(foot,knee).normalize(),1-tuck).normalize()
      turn.slerp(rot(local,path[4],heading),tuck)
    }
    axis.crossVectors(thigh,calf).normalize()
    up.copy(thigh).negate()
    forward.crossVectors(axis,up).normalize()
    local.setFromRotationMatrix(matrix.makeBasis(axis,up,forward))
    upper.slerp(upperTarget.copy(hip.quaternion).invert().multiply(local),support)
    const flex=Math.acos(clamp(thigh.dot(calf),-1,1))
    lower.slerp(rot(upperTarget,flex),support)
    local.multiply(upperTarget).invert().multiply(turn)
    // An airborne shoe follows the shin. Only impose a world-space
    // angle once its sole is rolling into contact with the pavement.
    if(near) {
      const loose=phase(t,2.29,2.487)*(1-phase(t,2.679,2.884))
      local.slerp(rot(upperTarget,-.21),loose*.84)
    }
    shoe.slerp(local,support)
  }
  A.quaternion.copy(upper)
  B.quaternion.copy(lower)
  C.quaternion.copy(shoe)
}
const upperTarget=Q()

// Keep the new stance foot on its mark as the street gait takes over.
// Preserve the sole angle and keep both shoes above the road.
function clearSole(a,hip,A,B,C,mark,weight) {
  start.copy(A.position).applyQuaternion(hip.quaternion).add(hip.position)
  upper.multiplyQuaternions(hip.quaternion,A.quaternion)
  lower.multiplyQuaternions(upper,B.quaternion)
  shoe.multiplyQuaternions(lower,C.quaternion)
  knee.copy(B.position).applyQuaternion(upper)
  calf.copy(C.position).applyQuaternion(lower)
  foot.copy(start).add(knee).add(calf)
  if(weight>0){
    step.copy(mark).sub(a.position).applyQuaternion(local.copy(a.mesh.quaternion).invert())
    foot.lerp(step.divide(a.mesh.scale),weight)
  }
  up.set(0,1,0).applyQuaternion(local.copy(shoe).invert())
  const pad=.087*up.y+.074*Math.abs(up.x)+Math.max(.098*up.z,-lengths[a.style.vehicle]*up.z)
  const y=pad+ground(a,foot)
  if(y<=foot.y&&!weight)return
  foot.y=Math.max(y,foot.y)
  axis.copy(calf).normalize()
  swing(start,foot,B.position.length(),C.position.length(),knee,.014)
  upper.premultiply(local.setFromUnitVectors(knee.normalize(),thigh))
  lower.premultiply(local.setFromUnitVectors(axis,calf))
  A.quaternion.copy(hip.quaternion).invert().multiply(upper)
  B.quaternion.copy(upper).invert().multiply(lower)
  C.quaternion.copy(lower).invert().multiply(shoe)
}

// The driver's fitted hand is one piece. The heel, knuckles and pads
// define this plane in the rest pose, with the fingers pointing down.
function palm(side,y,z,height){
  const up=V().set(side,y,z).normalize()
  const fingers=V().set(0,-1,0)
  fingers.addScaledVector(up,-up.dot(fingers)).normalize()
  const tilt=Q().setFromRotationMatrix(new THREE.Matrix4().makeBasis(
    V().crossVectors(up,fingers),up,fingers)).invert()
  return {tilt,height}
}
// Fitted heel, index pad and thumb. The overcoat and driving gloves have
// different wrist offsets on each side, measured in the costume bind pose.
const palms=[
  {1:palm(1,.17,.25,.0466),'-1':palm(-1,.17,.25,.0466)},
  {1:palm(1,.1725,.167,.04595),'-1':palm(-1,.155,.177,.0432)},
  {1:palm(1,.195,.192,.0385),'-1':palm(-1,.16,.207,.0346)},
  {1:palm(1,.035,.147,.047),'-1':palm(-1,.0925,.232,.048)}
]

// Offsets from each shoulder in the horizontal frame of the jacket.
// The near cuff is held. The other hand leaves the wheel much later.
const sleeve=[
  [.55,.106,-.024,.29],
  [.816,.109,-.036,.303],
  [1.017,.085,-.056,.342],
  [1.252,.082,-.134,.335],
  [1.479,.105,-.178,.319],
  [1.62,.179,-.251,.306],
  [1.804,.13,-.417,.192],
  [2.337,.162,-.367,.103],
  [2.549,.231,-.321,.035],
  [2.761,.141,-.378,-.171],
  [2.982,.006,-.447,-.236],
  [3.201,-.049,-.49,-.14],
  [3.441,.083,-.498,.087]
]
const free=[
  [.512,-.038,-.065,.376],
  [.762,-.052,-.105,.316],
  [.926,-.094,-.184,.28],
  [1.087,-.144,-.225,.197],
  [1.219,-.137,-.284,.061],
  [1.353,-.081,-.307,-.067],
  [1.481,.047,-.347,-.095],
  [1.632,.078,-.409,.041],
  [1.823,.174,-.386,.154],
  [2.413,.193,-.458,.141],
  [2.651,.236,-.402,.139],
  [2.871,.193,-.397,-.022],
  [3.118,.184,-.417,-.166],
  [3.387,.087,-.51,-.109]
]
const arm=new Float64Array(4),hand=V(),goal=V(),base=V()
const gloved=Q(),palmQ=Q(),chestQ=Q()

function sleeveArm(a,r,j) {
  const {driver:d,s,time:t}=r
  const near=j===s,id=a.rig.arms[j]
  const A=a.bones[id.upper],B=a.bones[id.lower],C=a.bones[id.hand]
  start.copy(A.position).applyQuaternion(chestQ).add(base)
  sample(near?sleeve:free,t,arm)
  hand.set(j*arm[1],arm[2],arm[3]).applyQuaternion(rot(turn,0,s*(d[7]-d[3]))).add(start)
  const letGo=near?phase(t,.299,.662):s<0?phase(t,.424,.731):phase(t,.597,.929)
  if(letGo<1) {
    toMesh(a,r,s*(.329+.164*j),1.036,.336,goal)
    hand.lerp(goal,1-letGo)
  }
  if(near&&s<0){
    const reach=phase(t,.357,.643)*(1-phase(t,.753,.907))
    hand.add(goal.set(s*.233,-.007,-.124).applyQuaternion(rot(turn,0,-s*d[3])).multiplyScalar(reach))
  }
  // Draw the free forearm back along the inside of a short-swing
  // door, then open the elbow only once it has passed the trim.
  const fold=near?0:r.tight*phase(t,.778,.978)*(1-phase(t,1.101,1.329))
  if(fold)hand.add(goal.set(0,-.024,-.246).applyQuaternion(rot(turn,0,-s*d[3])).multiplyScalar(fold))
  const catchAt=near?1.816:1.883
  const contact=phase(t,catchAt-.235,catchAt)*(1-phase(t,near?2.409:2.522,near?2.641:2.741))
  const flat=phase(t,catchAt-.218,catchAt-.029)*(1-phase(t,near?2.419:2.527,near?2.588:2.671))
  if(contact) {
    const dx=near?.341:-.363,dz=near?.674:.784
    const x=r.x+dx*r.dz+dz*r.dx,z=r.z-dx*r.dx+dz*r.dz
    const pad=near?r.paving.nearHand:r.paving.farHand
    const h=cos(.234)*r.dx+j*s*sin(.234)*r.dz
    const b=cos(.234)*r.dz-j*s*sin(.234)*r.dx
    const rise=clamp(floor(r,x+.137*h,z+.137*b)-pad,0,.045)
    const fit=palms[a.style.vehicle][j]
    toMesh(a,r,x,pad-a.position.y+fit.height*a.mesh.scale.y,z,goal)
    hand.lerp(goal,contact)
    hand.y=Math.max(hand.y,goal.y+.127*(1-flat))
    rot(palmQ,-Math.atan(rise/.137),s*(r.yaw-d[3])+j*.234).multiply(fit.tilt)
  }
  pole.set(.793*j,-.823+.963*contact,-.582-.317*contact)
  if(!near) {
    const clearance=r.tight*phase(t,.968,1.143)*(1-phase(t,1.396,1.616))
    pole.applyQuaternion(rot(turn,0,s*(d[7]-d[3]-1.89*clearance)))
  }
  swing(start,hand,B.position.length(),C.position.length(),pole)
  axis.copy(B.position).normalize()
  upper.setFromUnitVectors(axis,thigh)
  axis.copy(C.position).normalize().applyQuaternion(upper)
  lower.setFromUnitVectors(axis,calf).multiply(upper)
  if(flat) {
    // Roll the forearm with the palm. The remaining wrist hinge takes
    // the load while the elbows fold out to either side of the ribs.
    axis.copy(down).applyQuaternion(palmQ)
    gloved.setFromUnitVectors(axis,calf).multiply(palmQ)
    lower.slerp(gloved,flat)
    palmQ.slerp(lower,1-flat)
  }
  A.quaternion.copy(chestQ).invert().multiply(upper)
  B.quaternion.copy(upper).invert().multiply(lower)
  if(flat)C.quaternion.copy(lower).invert().multiply(palmQ)
  else C.quaternion.identity()
}

// Share the existing footlight batch. The ordinary ellipse remains
// under the pelvis. Each additional contact follows a joint and shrinks
// as it lifts, before the driver is handed to the street crowd.
const mark=V(),offset=V(),size=V()
function shade(a,batch,count,matrix) {
  const {bones,rig,coachTransfer:r}=a,t=r.time
  if(a.down||t<1.667||t>2.871)return count
  const yaw=a.mesh.rotation.y
  function pad(w,d,low,high,weight=1) {
    if(count>=batch.instanceMatrix.count)return
    const y=a.ground(mark.x,.12,mark.z)
    const k=weight*(1-phase(mark.y-y,low,high))
    if(k<.031)return
    matrix.makeRotationY(yaw).scale(size.set(w*k,1,d*k))
    matrix.setPosition(mark.x,y+.002,mark.z)
    batch.setMatrixAt(count++,matrix)
  }
  bones[rig.head].getWorldPosition(mark)
  mark.lerp(bones[rig.chest].getWorldPosition(offset),.391)
  pad(.561,1.043,.213,.461)
  for(const j of sides) {
    bones[rig.arms[j].hand].localToWorld(mark.set(0,-.066,0))
    pad(.192,.337,.057,.18)
    const leg=rig.legs[j]
    bones[leg.knee].getWorldPosition(mark)
    mark.lerp(bones[leg.foot].getWorldPosition(offset),.438)
    pad(.247,.897,.16,.317,1-phase(t,j===r.s?2.328:2.577,j===r.s?2.546:2.871))
  }
  return count
}

export function pullDriver(a){
  const r=a.coachTransfer
  if(!r)return
  r.shade=shade
  const {driver:d,time:t,s}=r,{bones,rig}=a
  const hip=bones[rig.hip],chest=bones[rig.chest],head=bones[rig.head]
  hip.position.set(0,d[4]/a.mesh.scale.y,0)
  rot(hip.quaternion,d[5],0,s*d[6])
  rot(chestQ,d[8],s*(d[7]-d[3]),s*d[9])
  chest.quaternion.copy(hip.quaternion).invert().multiply(chestQ)
  rot(head.quaternion,d[10],s*d[11],s*d[12])
  base.copy(chest.position).applyQuaternion(hip.quaternion).add(hip.position)
  sample(trail,t,legs)
  for(const j of sides) {
    braceLeg(a,r,j,hip,rig.legs[j])
    sleeveArm(a,r,j)
  }
}

// Give the street gait the leading foot at the end of the lunge. Carry
// the last pose across the new footfall, then let the shoulders unwind.
export function carryRecovery(a,side){
  const next=a.afterPose
  if(!next)return
  const {rig,bones}=a
  a.walk=side>0?.552:.052
  a.stride=.814
  const mark=bones[rig.legs[-side].foot].getWorldPosition(V())
  const hip=bones[rig.hip],height=hip.position.clone()
  const joints=[rig.hip,rig.head,rig.chest],duration=[.216,.271,.345]
  for(const j of sides) {
    const arm=rig.arms[j],leg=rig.legs[j]
    joints.push(arm.upper,arm.lower,arm.hand,leg.hip,leg.knee,leg.foot)
    duration.push(.381,.347,.321,.216,.216,.216)
  }
  const pose=joints.map(id=>bones[id].quaternion.clone())
  let elapsed=0
  function recover(actor,time,dt){
    next(actor,time,dt)
    if(actor.afterPose!==recover)return
    elapsed+=dt
    for(let i=0;i<joints.length;i++){
      const w=1-phase(elapsed,0,duration[i])
      bones[joints[i]].quaternion.slerp(pose[i],w)
    }
    if(elapsed<duration[0]){
      hip.position.lerp(height,1-phase(elapsed,0,duration[0]))
      for(const j of sides){
        const leg=rig.legs[j],hold=j===side?0:1-phase(elapsed,.078,duration[0])
        clearSole(a,hip,bones[leg.hip],bones[leg.knee],bones[leg.foot],mark,hold)
      }
    }
    if(elapsed>=.381)actor.afterPose=next
  }
  a.afterPose=recover
}
