import * as THREE from 'three'
import { bend, hand, step } from './gesture.js'
import { sin, cos, mix, smooth } from './form.js'

// Keep the hand on the moving latch. The brass handle rotates about the
// same hinge as the steel panel, including the short doors on working cars.
const palm=new THREE.Vector3(), normal=new THREE.Vector3(), fingers=new THREE.Vector3()
const pole=new THREE.Vector3(), rest=new THREE.Vector3()
export function latch(car,s,open,target=palm,variant=car.variant) {
  const reach=[1.154,.812,1.154,.826][variant],a=open*1.31
  const h=variant%2?.053:.0414
  const x=s*(.79+h*cos(a)+reach*sin(a)),z=.55+h*sin(a)-reach*cos(a)
  const w=sin(car.yaw),v=cos(car.yaw)
  return target.set(car.position.x+x*v+z*w,car.position.y+.86,car.position.z+z*v-x*w)
}

const part=new THREE.Quaternion(), facing=new THREE.Euler()
const release=Array.from({length:7},()=>new THREE.Quaternion())
const flexion=new THREE.Quaternion()
// The walnut rail fixes a knuckle contact, not a wrist angle. Use the
// solved forearm to soften wrist extension, then refit to the same mark.
// Keep the palm normal with the fingers through the rotation.
export function railGrip(arm,palm,fingers,normal,pole,curl,roll){
  hand(arm,palm,fingers,normal,pole,curl,true,roll)
  rest.subVectors(arm.wrist.at,arm.fore.at).normalize()
  const dot=rest.dot(fingers.normalize())
  if(dot>.929)return
  const angle=Math.acos(Math.max(-1,dot))
  const limit=.378+.342*Math.tanh((angle-.378)/.342)
  part.identity().slerp(flexion.setFromUnitVectors(fingers,rest),1-limit/angle)
  fingers.applyQuaternion(part)
  normal.applyQuaternion(part)
  hand(arm,palm,fingers,normal,pole,curl,true,roll)
}
// The inboard edge of the walnut cap is below the glass, set back from
// its outer plane. Slide the hand toward the hinge as the hips descend.
function braceRail(arm,q,hero) {
  const {s,c,mark}=q
  const w=smooth((mark-.631)/.367)*(1-smooth((mark-2.15)/.314))
  if(!w)return
  const leaf=c.panels[s>0?1:0].leaf
  const travel=smooth((mark-1.12)/.612)
  const retract=smooth((mark-1.561)/.419)
  const slide=mix(-.194,.265,travel)+.119*retract
  const height=mix(1.055,.871,retract)
  const a=c.yaw-1.31*s*q.door
  palm.set(s*mix(.606,.387,retract),height,slide).applyQuaternion(leaf.quaternion).add(leaf.position)
  const x=palm.x,z=palm.z,u=cos(c.yaw),v=sin(c.yaw)
  palm.set(c.position.x+x*u+z*v,c.position.y+height-hero.position.y,c.position.z+z*u-x*v)
  // Keep fingertips parallel to the window, with the elbow towards
  // the rear pillar. Don't point the fingers out through the pane.
  fingers.set(.26*s*cos(a)+.93*sin(a),-.214,.93*cos(a)-.26*s*sin(a)).normalize()
  normal.set(.214*s*cos(a),.959,-.214*s*sin(a)).normalize()
  pole.set(s*.58*u-.768*v,-.685,-.768*u-s*.58*v)
  const chain=[arm.upper,arm.elbow,arm.fore,arm.twist,arm.wrist,arm.index,arm.finger]
  for(let i=0;i<chain.length;i++)release[i].copy(chain[i].node.quaternion)
  railGrip(arm,palm,fingers,normal,pole,.41,s*.081)
  for(let i=0;i<chain.length;i++){
    chain[i].node.quaternion.slerp(release[i],1-w)
    step(chain[i])
  }
}
export function soften(b,t,x,y=0,z=0) {
  b.node.quaternion.slerp(part.setFromEuler(facing.set(x,y,z,'YXZ')),t)
  step(b)
}

// Ride the rear edge of the door from the inside of the cabin to the
// outside of the car. Release it just before the latch catches. Solve
// in the actual leaf frame so clearance-limited doors still make contact.
export function guideDoor(hero,q) {
  const {c,s,t}=q,f=hero.figure
  // In a narrow opening the shoulder must turn under the post. Brace
  // near the hinge and let go as the first shoe reaches the street.
  const tight=q.aperture<.875?1:0
  const push=smooth((t-(s>0?.214:.351))/.13)*(1-smooth((t-.829+.33*tight)/.147))
  if(!f||push<=0)return
  const arm=s>0?f.l:f.r
  const {leaf}=c.panels[s>0?1:0]
  const lean=smooth((t-.587)/.11)*(1-smooth((t-.773)/.144))*smooth((q.aperture-.49)/.43)
  if(lean>0){
    soften(f.b.Waist,lean,.424,.083*s,-.091*s)
    soften(f.b.Chest,lean,.249,.117*s,-.117*s)
    step(f.b.Back)
    soften(f.b.Neck,lean,-.182,-.197*s)
  }
  // Let go of the pull into the walnut rail before standing. As the
  // door swings closed, slide along the rail and around its back post.
  const rail=smooth((t-(s>0?.426:.456))/.167)
  const reach=smooth((t-.679)/.168)
  const rim=c.variant%2?-.455:-.903
  const x=.506+.13*smooth((t-.489)/.143)+.197*smooth((t-.803)/.073)
  const height=mix(.875,1.049,rail)
  const lead=.146*smooth((t-.517)/.09)*(1-smooth((t-.608)/.093))
  const slide=mix(mix(s>0?.209:.513,-.157,rail),rim,reach)-lead
  palm.set(s*x,height,mix(slide,.39,tight)).applyQuaternion(leaf.quaternion).add(leaf.position)
  const u=cos(c.yaw),v=sin(c.yaw),cx=palm.x,cz=palm.z
  palm.set(c.position.x+cx*u+cz*v,c.position.y+height-hero.position.y,c.position.z+cz*u-cx*v)
  const a=c.yaw-s*q.door*1.31
  normal.set(.14*s*cos(a),.975,-.14*s*sin(a)).normalize()
  fingers.set(s*cos(a),-.659,-s*sin(a)).normalize()
  pole.set(.49*s,-.961,-.32).applyQuaternion(f.body.abs)
  if(tight)pole.lerp(rest.set(-.76*s,-.526,-.612).applyAxisAngle(THREE.Object3D.DEFAULT_UP,a),tight)
  step(arm.clavicle);step(arm.upper);step(arm.fore);step(arm.twist);step(arm.wrist);step(arm.index)
  if(push<1){
    palm.lerp(arm.index.at,1-push)
    normal.lerp(rest.set(s,.038,-.193).applyQuaternion(arm.wrist.abs),1-push)
    fingers.lerp(rest.copy(arm.index.local).normalize().applyQuaternion(arm.wrist.abs),1-push)
    pole.lerp(rest.subVectors(arm.fore.at,arm.upper.at).normalize(),1-push)
  }
  railGrip(arm,palm,fingers,normal,pole,.29+.32*push,.081*s*push)
}
export function drivingPose(hero,car,side,open,k,fold,q) {
  const f=hero.figure
  const entry=q?.parked
  if(!f||(!fold&&!k&&!entry))return
  const {b}=f
  const phase=(a,b)=>smooth((q.mark-a)/(b-a))
  // The door coasts once pulled. Release the handle before stepping
  // clear of its arc rather than trying to follow it at full extension.
  if(entry)k*=1-phase(.227,.493)
  const sit=entry?phase(1.287,1.993):smooth(fold/.95)
  const duck=entry?phase(.917,1.612)*(1-phase(1.804,2.412)):sin(fold*Math.PI)
  const brim=entry?phase(.925,1.255)*(1-phase(1.375,1.692)):
    smooth((fold-.053)/.159)*(1-smooth((fold-.267)/.211))
  const down=(entry?.527:.551)*duck+(entry?.629:.31)*k+(car.variant===0?.242:.058)*brim
  const weight=entry?phase(-.157,.048):Math.max(k,smooth(fold/.257))
  const hips=b.Hips.node.position
  const turn=hero.mesh.rotation.y-car.yaw
  const tight=1-q.aperture
  // Clear the lintel before settling back on the cushion. A walking
  // ankle can still be planted on the kerb during the turn.
  const duckIn=smooth(fold/.305)*(1-smooth((fold-.43)/.181))
  if(entry){
    const brace=phase(.774,1.052)*(1-phase(1.104,1.346))
    const steps=.037*sin(Math.PI*phase(.036,.371))+.033*sin(Math.PI*phase(.459,.882))
    const sink=.009*sin(Math.PI*phase(1.816,2.185))
    // On contact the seat supports the pelvis. Only the shoulders
    // continue to duck under the lintel as the driver turns inward.
    const touch=phase(1.463,1.994)
    const press=side<0?sin(Math.PI*phase(1.918,2.245))+sin(Math.PI*phase(2.243,2.57)):0
    const loaded=mix(.913-.162*sit-.047*duck,.684,touch)-sink
    hips.y=mix(hips.y,mix(loaded,.676,phase(2.038,2.345))-.041*k-.051*brace-steps,weight)
    hips.y+=.024*press
    hips.z=mix(hips.z,0,sit)+.021*press
    hips.x=mix(hips.x,0,sit)
    const clear=.127*smooth((tight-.312)/.174)*phase(1.578,1.793)*(1-phase(1.954,2.296))
    hips.z+=clear*cos(turn)
    hips.x-=clear*sin(turn)
  }else{
    // Sit on the front edge while both knees turn through the opening.
    // The same arc runs in reverse on dismount. Keep the driver's weight
    // on the leather until the outside shoe is ready to take it.
    const edge=smooth((fold-.129)/.321)*(1-smooth((fold-.746)/.201))
    const z=(hero.position.z-car.position.z)*cos(car.yaw)+(hero.position.x-car.position.x)*sin(car.yaw)
    const slide=mix(.216,.136-z,smooth((tight-.193)/.278))*edge
    const level=.909-.224*sit-.046*duck-.096*duckIn-.042*k
    hips.y=mix(hips.y,Math.max(.681+.027*edge,level),smooth(fold/.121+k))
    hips.z+=slide*cos(turn)
    hips.x-=slide*sin(turn)
  }
  const coupe=car.variant===0?brim:0
  const kerb=Math.max(0,hero.position.y-car.position.y)
  hips.y-=.091*coupe+(.012+.975*kerb)*brim
  if(entry){
    hips.y-=(.041+.874*kerb)*k
    hips.z+=.069*k
  }
  soften(b.Hips,weight,.11*down,-.16*side*duck,0)
  soften(b.Waist,weight,.11*sit+.63*down,-(entry?.389:.24)*side*duck,side*(.29*duck-(.25+.65*kerb)*coupe))
  soften(b.Chest,weight,.077*sit+.74*down,-.16*side*k,side*.218*duck)
  soften(b.Back,weight,.052*duck)
  soften(b.Neck,weight,-.081*duck,-.18*side)
  soften(b.Head,weight,.23*k-.18*sit,side*(-.38*k+.198*duck))
  for(const s of [-1,1]) {
    const arm=s>0?f.l:f.r
    step(arm.clavicle)
    // Release the latch into the same reaching pose that takes over
    // inside the door. Blending to the underlying walk here made the
    // wrist jump at the very last frame of contact.
    if(entry){
      const guide=s===-side,reach=phase(1.028,1.74)
      const trail=phase(.335,.847)*(1-phase(1.112,1.651))
      const raise=guide?.981*reach:.447*reach-.269*trail
      soften(arm.upper,weight,-.117-raise,-s*(.085+.239*reach),s*(.145+.176*trail+.099*duck))
      soften(arm.fore,weight,-.328-.576*reach-.204*trail)
      soften(arm.elbow,weight,-.164-.288*reach-.102*trail)
      step(arm.twist);step(arm.wrist);step(arm.index)
      if(!guide)braceRail(arm,q,hero)
    }else if(fold){
      soften(arm.upper,weight,-.47-.51*sit,-s*.138,s*.17)
      soften(arm.fore,weight,-.87)
      soften(arm.elbow,weight,-.435)
      step(arm.twist);step(arm.wrist);step(arm.index)
    }
    if(k && s===-side) {
      // Fingers wrap down over the handle as the body pivots out of its arc.
      latch(car,side,open)
      palm.y+=(entry?.038:.012)-hero.position.y
      const yaw=car.yaw-side*open*1.31
      normal.set(.29*side*cos(yaw),.961,-.29*side*sin(yaw))
      fingers.set(-side*cos(yaw),-.28,side*sin(yaw)).normalize()
      pole.set(.77*s,-.739,-.32).applyQuaternion(f.body.abs)
      if(k<1&&!entry){
        palm.lerp(arm.index.at,1-k)
        normal.lerp(rest.set(.91*s,.037,.29).applyQuaternion(f.body.abs),1-k)
        fingers.lerp(rest.copy(arm.index.local).normalize().applyQuaternion(arm.wrist.abs),1-k)
      }
      // The hand solver also changes the roll of the elbow, forearm
      // and fingers. Fade that rotation with the contact itself.
      const soft=k<(entry?1:.39)
      const chain=soft?[arm.upper,arm.elbow,arm.fore,arm.twist,arm.wrist,arm.index,arm.finger]:null
      if(soft)for(let i=0;i<chain.length;i++)release[i].copy(chain[i].node.quaternion)
      railGrip(arm,palm,fingers,normal,pole,.24+.82*k,.093*s*k)
      if(soft)for(let i=0;i<chain.length;i++){
        chain[i].node.quaternion.slerp(release[i],1-(entry?k:smooth(k/.39)))
        step(chain[i])
      }
      if(arm.thumb)bend(arm.thumb,.14*k,-.12*s*k,-.43*s*k)
    }
  }
}
