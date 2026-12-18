import * as THREE from 'three'
import { clamp, max, sqrt } from './form.js'

// The wrist is given in rib-cage space. Keep the bend on a chosen side
// of the reach, including the small lateral offset inside the sleeve.
const v=()=>new THREE.Vector3(),q=()=>new THREE.Quaternion()
const down=v().set(0,-1,0),direction=v(),normal=v(),first=v(),second=v(),bind=v()
const high=q(),low=q(),inverse=q(),delta=q()
function bend(lengthA,lengthB,soft=0) {
  const distance=max(.00001,direction.length())
  direction.multiplyScalar(1/distance)
  // Ease into the limit of a reaching elbow. Clamping it straight
  // makes the sleeve pop when the hand starts taking weight.
  const limit=lengthA+lengthB-soft
  const reach=distance>limit&&soft?limit+soft*Math.tanh((distance-limit)/soft):distance
  const span=clamp(reach,Math.abs(lengthA-lengthB)+.002,lengthA+lengthB-.001)
  const along=(lengthA*lengthA-lengthB*lengthB+span*span)/(2*span)
  const outward=sqrt(max(0,lengthA*lengthA-along*along))
  normal.addScaledVector(direction,-normal.dot(direction)).normalize()
  first.copy(direction).multiplyScalar(along).addScaledVector(normal,outward)
  second.copy(direction).multiplyScalar(span).sub(first).normalize()
  first.normalize()
}
function pose(a,id,rotation,weight,from){
  const current=a.bones[id].quaternion
  if(weight>=1)current.copy(rotation)
  else current.slerpQuaternions(from?from[id]:current,rotation,weight)
}
export function reach(a,side,wrist,pole,palm,weight,from){
  const {bones,rig}=a,arm=rig.arms[side]
  direction.subVectors(wrist,bones[arm.upper].position)
  normal.copy(pole)
  const upper=bones[arm.lower].position
  bend(upper.length(),bones[arm.hand].position.length(),.075)
  high.setFromUnitVectors(bind.copy(upper).normalize(),first)
  low.setFromUnitVectors(first,second).multiply(high)
  bind.copy(down).applyQuaternion(low)
  low.premultiply(delta.setFromUnitVectors(bind,second))
  pose(a,arm.upper,high,weight,from)
  pose(a,arm.lower,inverse.copy(high).invert().multiply(low),weight,from)
  pose(a,arm.hand,inverse.copy(low).invert().multiply(palm),weight,from)
}

// Read a shoe without synchronising the entire skeleton. Both the fall
// and the crouch can begin halfway through the walk or a social gesture.
export function ankleFrame(a,side,frame={p:v(),q:q()}){
  const {p,q:attitude}=frame
  const {bones,rig}=a,hip=bones[rig.hip],leg=rig.legs[side]
  const thigh=bones[leg.hip],shin=bones[leg.knee],shoe=bones[leg.foot]
  p.copy(shoe.position).applyQuaternion(shin.quaternion).add(shin.position)
    .applyQuaternion(thigh.quaternion).add(thigh.position)
    .applyQuaternion(hip.quaternion).add(hip.position)
  attitude.copy(hip.quaternion).multiply(thigh.quaternion).multiply(shin.quaternion).multiply(shoe.quaternion)
  return frame
}

// Resolve both segments against the actual shoe position. During a
// crouch or a twist, neither the heel nor its heading follows the pelvis.
const origin=v()
export function stand(a,side,ankle,attitude,pole,weight=1,from=null){
  const {bones,rig}=a,leg=rig.legs[side],hip=bones[rig.hip]
  origin.copy(bones[leg.hip].position).applyQuaternion(hip.quaternion).add(hip.position)
  direction.subVectors(ankle,origin)
  normal.copy(pole)
  bend(bones[leg.knee].position.length(),bones[leg.foot].position.length())
  high.setFromUnitVectors(down,first)
  low.setFromUnitVectors(down,second)
  pose(a,leg.hip,inverse.copy(hip.quaternion).invert().multiply(high),weight,from)
  pose(a,leg.knee,inverse.copy(high).invert().multiply(low),weight,from)
  pose(a,leg.foot,inverse.copy(low).invert().multiply(attitude),weight,from)
}
