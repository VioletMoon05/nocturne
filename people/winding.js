import * as THREE from 'three'
import { clamp, cos, max, mix, sin, smooth, sqrt } from './form.js'
import { clockPose, crank, wind } from '../city/chime.js'

const v=()=>new THREE.Vector3(), q=()=>new THREE.Quaternion()
const X=v().set(1,0,0),Y=v().set(0,1,0),Z=v().set(0,0,1)
const origin=v(),direction=v(),shoulder=v(),wrist=v(),pole=v(),elbow=v(),fore=v(),temp=v()
const basis=q(),local=q(),top=q(),bottom=q(),rotation=q(),inverse=q(),part=q()
const target=v(),grasp=v(),desired=q()
const yaw=clockPose.angle,s=sin(yaw),c=cos(yaw)

export function onClock(x,y,z,out=v()) {
  return out.set(clockPose.x+x*c+z*s,clockPose.y+y,clockPose.z-x*s+z*c)
}

const stand=onClock(-.984,0,1.112)
export const midnightHome=[stand.x,stand.y,stand.z,yaw+Math.PI,null]

// Resolve one wrist in the coordinate system of a moving shoulder. The
// target is a physical point on a prop or on the other guest's hand.
export function reach(a,side,destination,orientation,force=1,lean=.62,trail=-.16) {
  if(force<=0)return
  const {bones,rig,mesh}=a
  const hip=bones[rig.hip],chest=bones[rig.chest],ids=rig.arms[side]
  const upper=bones[ids.upper],lower=bones[ids.lower],hand=bones[ids.hand]
  basis.multiplyQuaternions(mesh.quaternion,hip.quaternion)
  origin.copy(chest.position).applyQuaternion(hip.quaternion).add(hip.position)
    .multiplyScalar(mesh.scale.y).applyQuaternion(mesh.quaternion).add(a.position)
  basis.multiply(chest.quaternion)
  local.copy(basis).invert()
  wrist.subVectors(destination,origin).applyQuaternion(local).multiplyScalar(1/mesh.scale.y)
  shoulder.copy(upper.position)
  const d=direction.subVectors(wrist,shoulder).length()
  direction.multiplyScalar(1/max(.0001,d))
  const upperLength=lower.position.length(),lowerLength=hand.position.length()
  const extension=clamp(d,.067,upperLength+lowerLength-.00012)
  const along=(upperLength*upperLength-lowerLength*lowerLength+extension*extension)/(2*extension)
  const height=sqrt(max(0,upperLength*upperLength-along*along))
  pole.set(side*lean,-1,trail)
  pole.addScaledVector(direction,-pole.dot(direction)).normalize()
  elbow.copy(pole).multiplyScalar(height).addScaledVector(direction,along)
  fore.copy(direction).multiplyScalar(extension).sub(elbow).normalize()
  top.setFromUnitVectors(temp.copy(lower.position).normalize(),elbow.normalize())
  bottom.setFromUnitVectors(elbow,fore).multiply(top)
  temp.copy(hand.position).normalize().applyQuaternion(bottom)
  bottom.premultiply(part.setFromUnitVectors(temp,fore))
  // Spread the axial roll through the forearm so the wrist can flex
  // toward the handle without also carrying the full twist of the reach.
  rotation.multiplyQuaternions(inverse.copy(bottom).invert(),local).multiply(orientation)
  const sign=rotation.w<0?-1:1
  part.set(0,sign*rotation.y,0,sign*rotation.w).normalize()
  if(a.style.role==='hero')bottom.multiply(inverse.identity().slerp(part,.64))
  upper.quaternion.slerp(top,force)
  rotation.multiplyQuaternions(inverse.copy(top).invert(),bottom)
  lower.quaternion.slerp(rotation,force)
  if(ids.hinge!==undefined)bones[ids.hinge].quaternion.identity().slerp(lower.quaternion,.5)
  rotation.multiplyQuaternions(inverse.copy(bottom).invert(),local).multiply(orientation)
  hand.quaternion.slerp(rotation,force)
}

export function winding(a,t) {
  const {bones,rig}=a
  const hip=bones[rig.hip],chest=bones[rig.chest],head=bones[rig.head]
  const theta=wind(t)
  const grasping=smooth((t-.254)/.278)*smooth((3.169-t)/.344)
  const motion=smooth((3.633-t)/.604)
  const pressure=smooth((t+.163)/.577)*motion
  const lift=.75+.25*pressure
  const rise=sin(theta),fall=cos(theta)
  hip.position.x=mix(hip.position.x,-.037-.014*rise,pressure)
  hip.position.z=mix(hip.position.z,.036+.004*fall,pressure)
  chest.rotation.set(mix(chest.rotation.x,.313-.051*fall,pressure),
    mix(chest.rotation.y,.217+.061*rise,pressure),
    mix(chest.rotation.z,.073+.012*rise,pressure))
  head.rotation.x=mix(head.rotation.x,.191-.138*fall-.217*smooth((t-2.81)/.54),motion)
  head.rotation.y=mix(head.rotation.y,-.438-.051*rise,motion)
  head.rotation.z=mix(head.rotation.z,-.047-.033*fall,motion)
  if(!motion)return
  const arm=rig.arms[-1]
  const fingers=bones[arm.fingers],curl=bones[arm.curl],thumb=bones[arm.thumb]
  const thetaGrip=mix(.231,.685,grasping)
  fingers.rotation.z=mix(fingers.rotation.z,thetaGrip,motion)
  curl.rotation.z=mix(curl.rotation.z,mix(.227,.523,grasping),motion)
  thumb.rotation.set(mix(thumb.rotation.x,.218*grasping,motion),
    mix(thumb.rotation.y,.231*grasping,motion),mix(thumb.rotation.z,1.161*grasping,motion))
  desired.setFromAxisAngle(Y,midnightHome[3])
    .multiply(part.setFromAxisAngle(Z,1.154-.116*rise+.114*fall))
    .multiply(part.setFromAxisAngle(X,-.061))
  const enter=1-smooth((t+.078)/.627)
  const withdraw=smooth((t-2.931)/.592)
  onClock(crank.x+crank.r*rise-.118*enter-.079*withdraw,
    crank.y+crank.r*fall-.139*enter-.294*withdraw,crank.z+.204*enter+.15*withdraw,target)
  grasp.set(.048,-.082,.003).applyQuaternion(desired)
  reach(a,-1,target.sub(grasp),desired,motion,3.16*lift,-.16)
}
