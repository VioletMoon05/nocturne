import * as THREE from 'three'
import { Form, clamp, cos, damp, max, mix, sin, smooth } from './form.js'
import { farePortrait, fares, occupant } from './towncar.js'
import { fareNumber, faces, faceOf, suitOf } from './coachWardrobe.js'
import { roadPortraits, coatPaint, seatedFace } from './tramPortraits.js'
import { carSeats, fareLook, seatPose, headMark } from './seating.js'

const phase=(t,a,b)=>smooth((t-a)/(b-a))
const pulse=t=>t>0&&t<.75?1.814*sin(16.1*t)*Math.exp(-7.64*t):0
const sides=[-1,1]
const axis=new THREE.Vector3(),aim=new THREE.Vector3()
const twist=new THREE.Quaternion(),normal=new THREE.Vector3(0,0,1)

// The traffic surface and this skin share the same pattern, palette and
// resting seat. Neither an empty bay nor a coach without a fare owns a rig.
export function carryFare(car,ink,now,scene) {
  const seat=fares[car.variant]
  if(!seat)return
  const {x,z}=seat,cab=car.variant===1
  const n=fareNumber(car.variant,car.registration),look=faceOf(n)
  const f=new Form(true)
  occupant(f,3,x,z,false,suitOf(n))
  const coatEnd=f.triangles.length
  farePortrait(f,look,x,z)
  const cloth=coatPaint(ink,scene)
  const mesh=new THREE.SkinnedMesh(f.surface(),cloth)
  mesh.name='Evening fare'
  mesh.userData.cabinOccupant=true
  const joints=[]
  function joint(parent,a,h,d){
    const bone=new THREE.Bone()
    bone.position.set(a,h,d)
    parent.add(bone)
    joints.push(bone)
    return bone
  }
  const base=joint(mesh,x,.709,z)
  const spine=joint(base,0,.043,-.018)
  const neck=joint(spine,0,.39,.005)
  const portraits=scene&&roadPortraits(scene)
  let face
  for(const s of sides){
    const shoulder=joint(spine,.173*s,.297,-.004)
    const elbow=joint(shoulder,.06*s,-.206,.034)
    joint(elbow,-.129*s,.047,.107)
  }
  const cushion=cab&&joint(base,0,0,0)
  mesh.bind(new THREE.Skeleton(joints))
  mesh.boundingSphere=new THREE.Sphere(new THREE.Vector3(x,1.032,z),.774)
  car.body.add(mesh)

  // A crushed boot can drive the Marlowe's lower bench forward. Sample
  // the changed pressing only on a new dent, keeping the top rail fixed.
  let dents=0
  function compress(){
    const shell=car.body.geometry,old=car.body.userData.intact
    const hull=shell.userData.parts?.find(p=>p.name==='hull')
    if(!hull||!old)return
    const after=shell.attributes.position,before=old.attributes.position
    let depth=0
    for(let i=hull.first;i<hull.end;i++){
      if(before.getZ(i)>z-.14||before.getZ(i)<z-.31||before.getY(i)>.72)continue
      depth=max(depth,after.getZ(i)-before.getZ(i))
    }
    const fold=clamp(depth/.226),lift=clamp(depth/.189)
    cushion.position.set(0,.076*lift,.098*fold)
    cushion.scale.set(1,1-.329*lift,1-.77*fold)
  }

  // From the folded gloves to a lifted guard. Turn each sleeve around
  // its own seam so the forearm can come up without moving the shoulder.
  function shield(s,w){
    const i=s<0?3:6,a=joints[i],b=joints[i+1],c=joints[i+2]
    axis.copy(b.position).normalize()
    aim.set(.085*s,-.073,.062).normalize()
    a.quaternion.identity().slerp(twist.setFromUnitVectors(axis,aim),w)
    axis.copy(c.position).normalize()
    aim.set(-.137*s,.211,.004).normalize()
    twist.setFromUnitVectors(axis,aim)
    b.quaternion.identity().slerp(twist,w)
    c.quaternion.copy(b.quaternion).invert().multiply(twist.setFromAxisAngle(normal,-1.181*s*w))
    b.quaternion.premultiply(twist.copy(a.quaternion).invert())
  }

  const seed=car.registration*.735
  let last=now,door=0,opened=-10,closed=-10,side=0,alarm=false,firstDoor=true
  let shock,hit=-10,nose=0,cross=0,strength=0,turn=0,lean=0
  function update(t){
    if(!face&&portraits?.[fareLook[look]]){
      const portrait=portraits[fareLook[look]]
      face=new THREE.Mesh(portrait.geometry,portrait.material)
      face.name='Night service • seated fare'
      face.userData.cabinOccupant=true
      face.matrixAutoUpdate=face.frustumCulled=false
      face.matrix.makeTranslation(0,carSeats[car.variant][1].eye-.154-1.142,.013)
        .multiply(new THREE.Matrix4().makeRotationY(faces[look].gaze*.62)).multiply(portrait.rest)
      neck.add(face)
      mesh.geometry.setDrawRange(0,coatEnd)
    }
    const dt=clamp(t-last,0,.1),awake=phase(t-now,0,.53)
    last=t
    if(cab&&dents!==car.dents){dents=car.dents;compress()}
    const p=car.panels.find(p=>p.fraction>.001)
    if(p){
      if(!door){
        opened=t
        side=p.side
        alarm=firstDoor&&car.handoff
        firstDoor=false
      }
      door=p.fraction
      closed=t
    }else door=0
    const h=car.impact
    if(h&&shock!==h){
      shock=h
      hit=t-h.clock
      strength=clamp(h.power/10)
      nose=-h.nx*sin(car.yaw)-h.nz*cos(car.yaw)
      cross=h.nx*cos(car.yaw)-h.nz*sin(car.yaw)
    }
    const age=t-hit,reaction=strength*phase(age,.034,.244)*(1-phase(age,.731,1.428))
    const blow=strength*pulse(age),lag=strength*pulse(age-.054)
    const time=t-opened
    const watch=phase(time,.042,.419)*(1-phase(t-closed,.089,.651))
    const flinch=alarm?phase(time,.303,.671)*(1-phase(time,1.763,2.693))*watch:0
    const glance=sin(.891*t+seed),breath=sin(2.675*t+seed)
    const wanted=mix(.334*glance+.19*(car.rack||0),side*.978,watch)
    turn=mix(turn,wanted,damp(8.4,dt))
    lean=mix(lean,clamp((car.lateral||0)*.004,-.083,.083),damp(7.41,dt))
    spine.rotation.set(clamp(.053*nose*blow+.01*breath*awake-.021*flinch,-.047,.055),
      .044*turn,clamp(lean+.171*cross*blow+.119*side*flinch,-.176,.153),'YXZ')
    neck.rotation.set(.263*nose*lag+.164*reaction-.081*flinch+.035*awake*breath,
      turn-faces[look].gaze*awake*watch,
      .131*cross*lag-.147*side*flinch+.039*glance*awake,'YXZ')
    const pose=seatPose(car,1),fall=pose?.fall||0,guard=pose?.guard||0
    if(face)seatedFace(face,pose)
    if(pose){
      spine.rotation.x=spine.rotation.x*(1-fall)+.242*guard+.71*fall
      spine.rotation.z=spine.rotation.z*(1-fall)+pose.side*(.164*guard+.19*fall)
      neck.rotation.x=neck.rotation.x*(1-fall)+.211*guard+.676*fall
      neck.rotation.y*=1-fall
      neck.rotation.z=neck.rotation.z*(1-fall)+pose.side*.117*fall
      if(!pose.down)headMark(pose).set(0,carSeats[car.variant][1].eye-1.142,.013)
        .applyQuaternion(neck.quaternion).add(neck.position).applyQuaternion(spine.quaternion)
        .add(spine.position).add(base.position)
    }
    for(const s of sides)shield(s,max(guard*.91,reaction*(s*cross<0?.74:.963),
      flinch*(s===side?.979:.437))*(1-fall)+.018*awake*(1+breath)*(1-fall))
  }
  function dispose(){
    mesh.removeFromParent()
    mesh.geometry.dispose()
    mesh.skeleton.dispose()
  }
  return {mesh,update,dispose}
}
