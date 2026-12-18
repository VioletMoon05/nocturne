import * as THREE from 'three'
import { clamp, cos, sin, mix, smooth, TAU } from './form.js'
import { hand, step } from './gesture.js'
import { createEclipse, starTip } from './eclipse.js'

// Retain the original rig, coat, cuff and skin at the eye line. Hiding the
// head and shoulders here keeps the near plane clear at every camera angle.
function firstPersonArms(source) {
  const rig=source.skeleton,geometry=source.geometry.clone()
  const {skinIndex:bone,skinWeight:weight}=geometry.attributes
  const allowed=rig.bones.map(b=>/^(?:Elbow|Fore|Twist|Hand|Knuckle|Finger|Thumb)[LR]$/.test(b.name))
  const use=new Uint8Array(bone.count),triangles=[]
  for(let i=0;i<use.length;i++) {
    let w=0
    // The tailored coat stores normalized byte weights. Comparing their
    // raw values admits stray shoulder vertices with only 1/255 influence.
    for(let j=0;j<4;j++)if(allowed[bone.getComponent(i,j)])w+=weight.getComponent(i,j)
    use[i]=Number(w>.27)
  }
  const a=geometry.index.array
  for(let i=0;i<a.length;i+=3)if(use[a[i]]||use[a[i+1]]||use[a[i+2]])triangles.push(a[i],a[i+1],a[i+2])
  geometry.clearGroups()
  geometry.setIndex(triangles)
  const arms=new THREE.SkinnedMesh(geometry,source.material)
  arms.name='Over the cuffs'
  arms.frustumCulled=false
  arms.bindMode=THREE.DetachedBindMode
  arms.bind(rig,new THREE.Matrix4())
  return arms
}

const v=()=>new THREE.Vector3()
const goal=v(),fingers=v(),back=v(),pole=v(),rest=v(),right=v(),up=v(),ahead=v(),cross=v()
const angle=new THREE.Euler(),part=new THREE.Quaternion(),basis=new THREE.Matrix4()
function ease(b,k,x,y=0,z=0) {
  b.node.quaternion.slerp(part.setFromEuler(angle.set(x,y,z,'YXZ')),k)
  step(b)
}

const axis=v(),line=v(),palm=v(),span=v()
const leftPalm=v(),rightPalm=v(),gap=v(),grasp=v(),cradle=v()
// Project the two wrists into the overlap of the two arm spans. On a
// flight of steps the far shoulder can be much lower than this hand.
// Solving the shared point keeps both palms on the same piece of brass.
function reachTogether(a,delta,k) {
  gap.copy(goal).add(delta).sub(a.upper.at)
  const d=gap.length(),limit=a.u+a.f-.012
  if(d>limit)goal.addScaledVector(gap,(limit/d-1)*k)
}
function lead(a,k,flex,figure) {
  const s=a.s
  if(k<1){
    goal.lerp(a.index.at,1-k)
    fingers.lerp(rest.copy(a.index.local).normalize().applyQuaternion(a.wrist.abs),1-k)
    rest.copy(figure.feature.back)
    rest.x*=s
    back.lerp(rest.applyQuaternion(a.wrist.abs),1-k)
  }
  hand(a,goal,fingers,back,pole,mix(.19,flex,k),true,s*.103*k)
}
// Coordinates below are measured on the original glove bones. The prop
// rides the palm all the way from the side of the coat through recovery.
function handle(f,k,pitch,rise,returning,stride,first,breath,narrow,turn) {
  const {b,r,l}=f
  const lift=first?0:clamp(-pitch,-1.17,1.08)
  const brace=smooth(k*1.42),carry=smooth((k-.08)/.92)
  const riseArm=smooth((k-.11)/.83)
  const reach=smooth((k-.41)/.59)
  const out=sin(k*Math.PI)
  const jerk=returning+.31*rise
  const twist=.071+.065*jerk+.019*breath-.14*out
  ease(b.Waist,brace,.044-.088*lift-.051*jerk,.031,.019-.026*out)
  ease(b.Chest,brace,.075-.23*lift-.082*jerk,twist,-.062+.042*out)
  ease(b.Back,brace,.021-.104*lift-.026*jerk,.027,.028)
  ease(b.Neck,brace,-.092-.268*lift+.056*jerk,-.084+.31*turn,.026)
  ease(b.Head,brace,.079-.3*lift+.012*jerk,-.078+.47*turn,-.062)
  ease(r.clavicle,carry,.028-.161*lift,.115-.077*rise,-.023)
  ease(l.clavicle,reach,.124,-.277,-.107+.037*jerk)
  right.set(-1,0,0).applyQuaternion(f.body.abs)
  ahead.set(0,0,1).applyQuaternion(f.body.abs).multiplyScalar(cos(lift))
  ahead.y=sin(lift)
  up.crossVectors(right,ahead)
  const mid=f.body.at
  const settle=.004*breath+.011*stride
  // The elbow rises during the draw. The off hand arrives a little later
  // as the forearms extend. Keep the hand below the subject, even at the
  // apex of the return, and bring it inboard in a vertical composition.
  goal.copy(mid)
  goal.y+=first?1.651:1.447
  goal.addScaledVector(ahead,(first?.564:.556)-.052*rise-.013*returning-.171*(1-reach))
    .addScaledVector(right,(first?.232-.144*narrow:.155)+.179*(1-reach)+.006*stride+.004*breath+.008*rise)
    .addScaledVector(up,(first?-.174-.056*narrow:.014)+.038*rise+.016*returning-.429*(1-riseArm)+settle)
  const head=(first?.145:.066)+(first?.224-.047*narrow:.254-.064*narrow)*rise-.023*returning-.546*(1-riseArm)+.17*out
  const tilt=(first?.033:.061)+.031*breath+.116*rise-.418*out
  const yaw=first?.195-.163*narrow:-.143+turn-.216*out
  // First find the object frame. Its dorsal axis and forward axis are
  // also the hand solver's two independent targets.
  axis.copy(ahead).multiplyScalar(cos(yaw)).addScaledVector(right,-sin(yaw))
  line.copy(axis).multiplyScalar(cos(head)).addScaledVector(up,sin(head)).normalize()
  cross.crossVectors(up,line).normalize()
  span.crossVectors(line,cross)
  cross.multiplyScalar(cos(tilt)).addScaledVector(span,sin(tilt))
  span.crossVectors(line,cross)
  // The left fingers close around the right fingers, a full knuckle's
  // depth forward of the horn. Both views use the same grip in gun space.
  grasp.copy(line).multiplyScalar(.94).addScaledVector(cross,-.30).addScaledVector(span,.13).normalize()
  cradle.copy(span).multiplyScalar(-.033).addScaledVector(cross,.033).addScaledVector(line,.063)
  step(l.upper)
  step(r.upper)
  rightPalm.copy(line).multiplyScalar(-r.index.local.length())
  leftPalm.copy(cradle).addScaledVector(cross,.029).addScaledVector(line,-.018)
    .addScaledVector(span,.005).addScaledVector(grasp,-l.index.local.length())
  reachTogether(l,leftPalm,reach)
  reachTogether(r,rightPalm,reach)
  reachTogether(l,leftPalm,reach)
  fingers.copy(line)
  back.copy(cross).negate()
  pole.copy(right).multiplyScalar((first?.726:.432)+.244*(1-reach)).addScaledVector(up,-.952)
  lead(r,carry,1.287-.022*rise,f)
  if(r.thumb) {
    r.thumb.node.rotation.x-=.65*reach
    r.thumb.node.rotation.y-=.793*reach
    r.thumb.node.rotation.z+=.297*reach
    step(r.thumb)
  }
  // Obtain the hand frame after inverse kinematics. This matters for short
  // reaches and while the coat sleeve is rising on the first few frames.
  line.subVectors(r.index.at,r.wrist.at).normalize()
  cross.copy(f.feature.back)
  cross.x*=-1
  cross.applyQuaternion(r.wrist.abs).negate()
  span.crossVectors(line,cross).normalize()
  cross.crossVectors(span,line).normalize()
  basis.makeBasis(cross,span,line)
  palm.copy(r.index.at).addScaledVector(cross,.029).addScaledVector(line,-.018).addScaledVector(span,.005)
  goal.copy(palm).add(cradle).addScaledVector(cross,.07*(1-reach))
  fingers.copy(grasp)
  back.copy(cross).multiplyScalar(.94).addScaledVector(span,-.53)
  pole.copy(right).multiplyScalar(-.477).addScaledVector(up,-1)
  lead(l,smooth((k-.247)/.706),1.034-.013*rise,f)
  // Thumb pads meet in a step along the left rail as the hands close.
  if(l.thumb) {
    l.thumb.node.rotation.x-=1.481*reach
    l.thumb.node.rotation.y+=1.24*reach
    l.thumb.node.rotation.z+=.78*reach
    step(l.thumb)
  }
}

export function opalPose({scene,camera},hero,lens) {
  const jewel=createEclipse(),flash=v()
  jewel.visible=false
  scene.add(jewel)
  const facing=new THREE.Quaternion(0,1,0,0)
  let arms=null
  function hide(){
    jewel.visible=false
    if(arms)arms.visible=false
  }
  function pose(k,rise,breath,returning=0){
    const y=hero.mesh.rotation.y
    // The follow arm can also be fully retracted against a wall.
    // Keep the hands visible whenever the coat has been hidden.
    const first=!hero.active
    const f=hero.figure
    if(f&&first&&!arms) {
      arms=firstPersonArms(hero.mesh)
      scene.add(arms)
    }
    if(arms)arms.visible=first
    if(f) {
      const turn=first?0:clamp(Math.atan2(sin(lens.yaw-y),cos(lens.yaw-y)),-.31,.31)
      // Pull the cuff inward early enough for a square crop at peak kick.
      handle(f,k,lens.pitch,rise,returning,sin(hero.walk*TAU*2)*hero.stride,first,breath,clamp((1.28-camera.aspect)/.82),turn)
      jewel.position.copy(palm)
      jewel.position.y+=hero.position.y
      jewel.quaternion.setFromRotationMatrix(basis)
      if(first){
        // Pitch both sleeves around the eye line together. The solved
        // palm remains attached even when looking straight up or down.
        arms.quaternion.copy(camera.quaternion).multiply(facing).multiply(part.copy(f.body.abs).invert())
        arms.position.copy(hero.position)
        arms.position.y+=1.652
        arms.position.applyQuaternion(arms.quaternion).negate().add(camera.position)
        jewel.position.applyQuaternion(arms.quaternion).add(arms.position)
        jewel.quaternion.premultiply(arms.quaternion)
      }
    }else{
      const {bones,rig}=hero,arm=rig.arms[-1]
      bones[arm.upper].rotation.x=mix(bones[arm.upper].rotation.x,-1.31+lens.pitch-.17*rise,k)
      bones[arm.lower].rotation.x=mix(bones[arm.lower].rotation.x,-.361,k)
      bones[arm.hand].getWorldPosition(jewel.position)
      jewel.rotation.set(lens.pitch,y,0,'YXZ')
    }
    jewel.visible=hero.active||first
    jewel.material.uniforms.pulse.value=Math.max(0,rise)
    jewel.material.uniforms.throb.value=.52+.37*breath
    jewel.scale.setScalar(smooth(k*4.6))
    return flash.copy(starTip).applyQuaternion(jewel.quaternion).add(jewel.position)
  }
  function dispose() {
    scene.remove(jewel)
    jewel.geometry.dispose()
    jewel.material.dispose()
    if(arms){scene.remove(arms);arms.geometry.dispose()}
  }
  return {pose,hide,dispose}
}
