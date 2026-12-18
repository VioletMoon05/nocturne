import * as THREE from 'three'
import { TAU, abs, clamp, cos, max, min, mix, sin, smooth, sqrt } from './form.js'
import { floorY, onward } from './foxtrot.js'
import { fitDance } from './choreography.js'
import { drape } from './silk.js'
import { connection } from './acting.js'

const v=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z)
const q=()=>new THREE.Quaternion()
const yAxis=v(0,1,0),down=v(0,-1,0)
const xAxis=v(1,0,0)
const basis=new THREE.Matrix4()
const inv=q(),delta=v(),pole=v(),rotation=q()
const sides=[-1,1]
const ease=(t,a,b)=>smooth((t-a)/(b-a))
function segment() {
  return {start:v(),bend:v(),end:v(),high:q(),low:q(),tip:q(),reach:0}
}
function frame() {
  return {legs:{1:segment(),'-1':segment()},arms:{1:segment(),'-1':segment()},
    chest:v(),chestQ:q(),spin:q(),inverse:q(),size:1,scale:1,measure:0}
}
function pointToLocal(actor,p) {
  return p.sub(actor.position).applyQuaternion(actor.frame.inverse).multiplyScalar(actor.frame.scale)
}
function pointToWorld(actor,p) {
  return p.multiplyScalar(actor.frame.size).applyQuaternion(actor.frame.spin).add(actor.position)
}
function chest(actor,x,y,z) {
  return pointToWorld(actor,v(x,y,z).applyQuaternion(actor.frame.chestQ).add(actor.frame.chest))
}
function localFrame(actor,direction) {
  return direction.applyQuaternion(actor.frame.spin)
}

// Solve the two circle radii in the plane formed by the limb and its
// pole. Only the hanging elbow is free to choose a point on that circle.
function solve(limb,axis,len1,len2) {
  delta.subVectors(limb.end,limb.start)
  const d=limb.reach=max(.001,delta.length())
  delta.multiplyScalar(1/d)
  const along=clamp((len1*len1-len2*len2+d*d)/(2*d),.007,max(len1,d*.54))
  const rise=sqrt(max(.0004,len1*len1-along*along))
  pole.copy(axis).addScaledVector(delta,-axis.dot(delta)).normalize()
  limb.bend.copy(limb.start).addScaledVector(delta,along).addScaledVector(pole,rise)
  limb.high.setFromUnitVectors(limb.rest??down,delta.subVectors(limb.bend,limb.start).normalize())
  limb.low.setFromUnitVectors(down,delta.subVectors(limb.end,limb.bend).normalize())
}

function bind(bone,parentQ,parentP,p,orient) {
  inv.copy(parentQ).invert()
  bone.position.subVectors(p,parentP).applyQuaternion(inv)
  bone.quaternion.multiplyQuaternions(inv,orient)
}

// Moving ankle tracks are expressed in room space. A planted toe is an
// anchor, so neither the rise nor the moving pelvis can drag it along.
function ankle(actor,pose,s) {
  const {frame:f}=actor
  const leg=f.legs[s],step=pose.feet[s]
  const yaw=step.a-pose.p.a
  const rise=clamp((pose.height-.003)*5.17,0,.12)
  const tilt=step.pitch+rise
  const tip=tilt>=0?.121:-.043
  const pivot=onward(step,0,tip)
  const shoe=actor.rig.legs[s].sole
  const slot=clamp(tilt*100+25,0,99.999)
  const i=Math.floor(slot)
  leg.tip.setFromAxisAngle(yAxis,yaw).multiply(rotation.setFromAxisAngle(xAxis,tilt))
  pointToLocal(actor,leg.end.set(pivot.x,floorY+step.loft,pivot.z))
  leg.end.sub(delta.set(0,-.087+.00055,tip).applyQuaternion(leg.tip))
  leg.end.y=mix(shoe[i],shoe[i+1],slot-i)+step.loft*f.scale
}

function balance(actor,pose,figure) {
  const {mesh,rig,bones}=actor
  const f=actor.frame??=frame(),hip=bones[rig.hip]
  const woman=actor.style.woman
  const {beat,turning,t}=figure
  const sway=sin(beat*TAU/4-.27),breathe=sin(beat*TAU/8+(woman?.22:.64))
  const torsion=pose.torsion??0
  const sign=woman?-1:1
  f.size=mesh.scale.y
  f.scale=1/f.size
  f.spin.setFromAxisAngle(yAxis,pose.p.a)
  f.inverse.copy(f.spin).invert()
  mesh.position.set(pose.p.x,floorY,pose.p.z)
  mesh.quaternion.copy(f.spin)
  hip.rotation.set(-.04+.013*breathe,.061*sway*(1-.92*pose.spin)-.47*torsion,
    sign*(-.41*pose.weight+.005*sway),'YXZ')
  let h=.927+pose.height-.006*sin(beat*TAU/2)
  for(const s of sides) {
    ankle(actor,pose,s)
    const leg=f.legs[s]
    leg.start.set(s*(woman?.08:.098),-.007,0).applyQuaternion(hip.quaternion)
    const dx=leg.end.x-leg.start.x,dz=leg.end.z-leg.start.z
    h=min(h,leg.end.y-leg.start.y+sqrt(max(.37,.844*.844-dx*dx-dz*dz)))
  }
  hip.position.set(0,h,0)
  for(const s of sides) {
    const leg=f.legs[s],ids=rig.legs[s]
    leg.start.add(hip.position)
    const yaw=pose.feet[s].a-pose.p.a
    const a=Math.atan2(sin(yaw),cos(yaw))
    const hint=v(s*.167,0,1).applyAxisAngle(yAxis,clamp(a*.51,-.911,.911))
    solve(leg,hint,.426,.421)
    bind(bones[ids.hip],hip.quaternion,hip.position,leg.start,leg.high)
    bind(bones[ids.knee],leg.high,leg.start,leg.bend,leg.low)
    bind(bones[ids.foot],leg.low,leg.bend,leg.end,leg.tip)
  }
  const chest=bones[rig.chest],head=bones[rig.head]
  const counter=woman?.15*pose.spin:0
  chest.rotation.set((woman?-.108:-.058)+.017*breathe+(woman?.073:.098)*pose.spin,
    -.069*sway+counter-sign*.048-(woman?0:.796*pose.spin)+torsion,
    .039*sign*breathe-sign*.52*pose.weight+.31*sign*torsion,'YXZ')
  f.chest.copy(chest.position).applyQuaternion(hip.quaternion).add(hip.position)
  f.chestQ.multiplyQuaternions(hip.quaternion,chest.quaternion)
  // The follower keeps her gaze on the lead through the first part of
  // the pivot and finds him again before her shoulders complete the turn.
  const spot=woman&&turning?1.09*Math.tanh((-pose.twist-TAU*ease(t,1.463,2.972))/1.09):0
  const glance=woman?-.156:-.182
  head.rotation.set((woman?-.025:.182)+.034*sin(beat*1.212)+.039*pose.spin,
    glance+.109*breathe+spot+.117*pose.spin,.017+(woman?.044:-.034)*breathe,'YXZ')
  if(rig.face) {
    const phase=(beat+(woman?1.318:0))%5.374
    const blink=smooth(1-abs(phase-3.1)/.148)
    bones[rig.face.lids].scale.y=1-.947*blink
    bones[rig.face.brow].rotation.z=.031*sin(beat*1.21)
  }
  const hem=bones[rig.skirt]
  hem.rotation.set(.046+.094*sway+.119*pose.spin,-.09*breathe,.053*sway)
  hem.position.z=-.009+.014*breathe
}

function wrist(actor,s,at,axis,back,reach,hand,swivel=0) {
  const limb=actor.frame.arms[s]
  const basisX=back.clone().cross(axis).normalize()
  const basisY=axis.clone().cross(basisX).normalize()
  const end=limb.end.copy(at).addScaledVector(axis,-reach).addScaledVector(basisY,hand)
  if(swivel) {
    basisX.applyAxisAngle(axis,swivel)
    basisY.applyAxisAngle(axis,swivel)
  }
  limb.tip.setFromRotationMatrix(basis.makeBasis(basisX,basisY,axis)).premultiply(actor.frame.inverse)
  pointToLocal(actor,end)
  return limb
}
function elbow(actor,s,hint,rise=0) {
  const {frame:f,bones,rig}=actor
  const arm=f.arms[s],link=rig.arms[s]
  const u=(actor.style.woman?.194:.239)*s
  arm.start.set(.93*u,.274+rise,0).applyQuaternion(f.chestQ).add(f.chest)
  arm.rest??=v(u*.07,-.27,0).normalize()
  solve(arm,hint,.277,.294)
  bind(bones[link.upper],f.chestQ,f.chest,arm.start,arm.high)
  bind(bones[link.lower],arm.high,arm.start,arm.bend,arm.low)
  bind(bones[link.hinge],arm.high,arm.start,arm.bend,rotation.copy(arm.high).slerp(arm.low,.5))
  bind(bones[link.hand],arm.low,arm.bend,arm.end,arm.tip)
}
function rose(man,woman,fig) {
  const side=v(cos(fig.heading),0,-sin(fig.heading))
  const forward=v(sin(fig.heading),0,cos(fig.heading))
  const left=(x,y,z)=>v(0,y,0).addScaledVector(side,x).addScaledVector(forward,z)
  const up=fig.arm,beat=fig.beat,rise=fig.man.height
  const r=.423+.025*sin(beat*.816+.6)
  const centre=man.position.clone().lerp(woman.position,.5)
  const lift=1.49+.021*sin(beat*1.417+.139)+rise
  const join=centre.add(left(r,lift,.018))
  const crown=woman.position.clone().add(left(.0593,1.84+rise,-.0776))
  // Centre the pivot a little to the right of the chignon. The hand
  // follows the raised shoulder, keeping her turning forearm off her brow.
  crown.add(localFrame(woman,v(-.0522*up,0,0)))
  join.lerp(crown,up)
  // As the grip lifts, roll from palm contact to a light finger pivot.
  // A rigid clasp here used to force one complete axial turn through the
  // follower's forearm, snapping its twist bone halfway through the spin.
  const swivel=fig.turning?-TAU*ease(fig.t,.85,2.99):0
  const slope=.2+.121*up
  const palm=left(-.0972*up,0,1)
  for(const actor of [man,woman]) {
    const first=actor===man,s=first?1:-1
    const direction=left(-.142*(1-up),1,s*slope).normalize()
    const normal=palm.clone().multiplyScalar(-s)
    wrist(actor,s,join,direction,normal,first?.071:.067,first?.015:.014,first?0:swivel)
    const elbowHint=v(s*(.704+.534*up),-.687+.618*up,.182+.364*up)
    elbow(actor,s,elbowHint,first?.0242*up:.0529*up)
  }
}

function release(man,woman,fig) {
  const free=fig.release,t=fig.t
  const turned=fig.turning?ease(t,2.671,4.241):0
  const reach=fig.turning?ease(t,2.421,3.872)-ease(t,4.376,5.863):0
  const side=v(cos(fig.heading),0,-sin(fig.heading))
  const forward=v(sin(fig.heading),0,cos(fig.heading))

  // The lead's right palm follows the back of the dress. His forearm
  // opens before the partner turns and receives her again on the close.
  const hand=chest(woman,.105,.064,-.094)
  const arc=man.position.clone().addScaledVector(side,-.449-.112*reach)
    .addScaledVector(forward,.103+.178*reach).setY(floorY+1.072+.114*reach)
  const loose=v(.898,.077,.497).applyAxisAngle(yAxis,fig.heading)
  const trail=localFrame(man,v(-.49-.257*reach,-.6+.39*reach,.51)).normalize()
  const upper=forward.clone().addScaledVector(side,-.688).setY(.261).lerp(localFrame(man,v(-.614,.377,.41)),free).normalize()
  wrist(man,-1,hand.lerp(arc,free),loose.lerp(trail,free).normalize(),upper,.076,.015)
  elbow(man,-1,v(-.614,-1.03,-.832).lerp(v(-.67,-.642,-.32),free))

  // Her free hand draws across the waist under the arch, then opens to
  // receive the shoulder. Changing frame here keeps it clear of her face.
  const palm=chest(man,-.291,.272,.004)
  const away=pointToWorld(woman,v(-.101+.53*reach,1.108+.219*reach,.204+.099*reach))
  const dir=side.clone().multiplyScalar(.034).addScaledVector(forward,-.969).setY(.347)
  const intent=localFrame(woman,v(-1+1.463*reach,-.17+.37*reach,.14+.42*reach))
  const back=forward.clone().multiplyScalar(.032).addScaledVector(side,-.933).setY(.388)
  const outside=localFrame(woman,v(.139,.207+.58*reach,1-.43*reach))
  palm.lerp(away,free).addScaledVector(side,-.154*sin(Math.PI*free)*(1-turned))
  wrist(woman,1,palm,dir.lerp(intent,free).normalize(),
    back.lerp(outside,free).normalize(),.063,.017)
  elbow(woman,1,v(.614,-.978+.52*turned*free,.52-.441*free))
}

export function hold(man,woman,fig,dt) {
  balance(man,fig.man,fig)
  balance(woman,fig.woman,fig)
  connection(man,woman,fig)
  rose(man,woman,fig)
  release(man,woman,fig)
  drape(woman,fig.woman,fig,dt)
  if(man.figure)fitDance(man,fig)
  if(woman.figure)fitDance(woman,fig)
}
