import * as THREE from 'three'
import { clamp, mix } from './form.js'

const v=()=>new THREE.Vector3()
const base=v(),start=v(),ray=v(),bend=v(),axis=v(),tip=v(),grip=v(),rest=v()
const rotations=Array.from({length:8},()=>new THREE.Quaternion())
const [pelvis,spine,upper,fore,hand,temp,restHand,twist]=rotations
const euler=new THREE.Euler()
const down=new THREE.Vector3(0,-1,0)

// A reach is expressed in the actor's own coordinates. Project the elbow
// pole into the wrist plane. Both segments retain their measured length.
// The palm can rotate independently of the sleeve as the fingers close.
export function reach(actor,side,target,pole,orientation,weight=1,curl=0) {
  if(weight<.0001)return
  const {rig,bones}=actor
  const waist=bones[rig.hip],chest=bones[rig.chest]
  const arm=rig.arms[side]
  const top=bones[arm.upper],elbow=bones[arm.lower],wrist=bones[arm.hand]
  const a=elbow.position.length(),b=wrist.position.length()
  pelvis.copy(waist.quaternion)
  spine.multiplyQuaternions(pelvis,chest.quaternion)
  base.copy(chest.position).applyQuaternion(pelvis).add(waist.position)
  start.copy(top.position).applyQuaternion(spine).add(base)
  tip.set(target[0],target[1],target[2])
  ray.subVectors(tip,start)
  const span=clamp(ray.length(),.067,a+b-.00004)
  ray.normalize()
  grip.copy(start).addScaledVector(ray,span)
  axis.set(pole[0],pole[1],pole[2])
  axis.addScaledVector(ray,-axis.dot(ray)).normalize()
  const length=(a*a-b*b+span*span)/(2*span)
  bend.copy(start).addScaledVector(ray,length)
    .addScaledVector(axis,Math.sqrt(Math.max(0,a*a-length*length)))
  upper.setFromUnitVectors(rest.copy(elbow.position).normalize(),ray.subVectors(bend,start).normalize())
  temp.copy(spine).invert().multiply(upper)
  top.quaternion.slerp(temp,weight)
  temp.copy(upper).invert()
  fore.setFromUnitVectors(down,ray.subVectors(grip,bend).normalize().applyQuaternion(temp))
  elbow.quaternion.slerp(fore,weight)
  hand.multiplyQuaternions(upper,fore).invert()
  restHand.setFromEuler(euler.set(orientation[0],orientation[1],orientation[2],'YXZ'))
  wrist.quaternion.slerp(hand.multiply(restHand),weight)
  if(arm.fingers===undefined||curl<=0)return
  const knuckle=bones[arm.fingers],last=bones[arm.curl],thumb=bones[arm.thumb]
  knuckle.rotation.z=mix(knuckle.rotation.z,-side*curl*.81,weight)
  last.rotation.z=mix(last.rotation.z,-side*curl*1.18,weight)
  twist.setFromEuler(euler.set(.531,-side*.186,-side*.46*curl))
  thumb.quaternion.slerp(twist,weight)
}
