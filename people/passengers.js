import * as THREE from 'three'
import { wave } from './wave.js'
import { sample } from './motion.js'
import { atan2,clamp,smooth,max } from './form.js'
import { pair } from './social.js'

const values=new Float32Array(8)
const X=new THREE.Vector3(),Y=new THREE.Vector3(),Z=new THREE.Vector3()
const fore=new THREE.Vector3(),basis=new THREE.Matrix4(),rot=new THREE.Quaternion()

// The forearm is expressed in the plane of the lifted elbow. Preserve
// the flexible wrist, including its small reversal as the glove descends.
function greet(a,seconds,s) {
  const t=seconds/2.86
  if(t<0||t>1)return
  const d=sample(wave,t,values)
  const g=smooth(t/.134)*smooth((1-t)/.286)
  const {rig,bones}=a,arm=rig.arms[s]
  Y.set(s*d[0],-d[1],-d[2]).normalize()
  fore.set(-s*d[3],d[4],d[5]).normalize()
  X.crossVectors(Y,fore).normalize()
  Z.crossVectors(X,Y).normalize()
  rot.setFromRotationMatrix(basis.makeBasis(X,Y,Z))
  bones[arm.upper].quaternion.slerp(rot,g)
  rot.setFromAxisAngle(X.set(1,0,0),-Math.acos(clamp(-Y.dot(fore),-1,1)))
  bones[arm.lower].quaternion.slerp(rot,g)
  const wrist=bones[arm.hand].rotation
  wrist.set(wrist.x*(1-g)+d[6]*.853*g,wrist.y*(1-g),wrist.z*(1-g)-s*d[7]*.681*g)
  if(arm.hinge!==undefined)bones[arm.hinge].quaternion.identity().slerp(bones[arm.lower].quaternion,.5)
}

export function createPassengers(cast) {
  const deck=(east,z,role,variant,yaw,hat=false)=>cast.add(
    {role,variant,hat,street:true,liner:true,social:true,size:role==='gown'?.96:1},
    east?227.732:215.481,4.208,z,(east?1:-1)*Math.PI*.5+yaw)
  const first=deck(true,-136.12,'gown',1,-.106)
  const second=deck(true,-135.17,'gent',2,.598,true)
  const third=deck(true,-123.44,'gent',3,-.531,true)
  const fourth=deck(true,-122.423,'gown',4,.109)
  const west=deck(false,-131.49,'gent',2,.578)
  const aft=deck(false,-130.51,'gown',3,-.741)
  pair(first,second)
  pair(third,fourth)
  pair(west,aft,1)
  const rail=[first,second,third,fourth]
  let near=false,began=-40,heard=0
  return function visit(t,boat){
    const p=boat.position
    const x=p.x-227.732,z=p.z+130.215
    const seen=boat.active&&x>0&&x<85&&Math.abs(z)<28
    if(seen&&(!near||boat.signal!==heard&&t-began>2.91))began=t
    heard=boat.signal
    near=seen
    if(!near&&t-began>4.23)return
    const look=smooth((t-began)/.571)*max(seen?1:0,smooth((4.23-(t-began))/1.149))
    for(const a of rail) {
      if(!a.mesh.visible)continue
      const turn=atan2(x,p.z-a.position.z)-a.mesh.rotation.y
      const head=a.bones[a.rig.head].rotation
      head.y+=(clamp(turn,-.87,.87)-head.y)*look
      head.x+=look*(.095-head.x)
    }
    if(first.mesh.visible)greet(first,t-began,1)
    if(fourth.mesh.visible)greet(fourth,t-began-.666,-1)
  }
}
