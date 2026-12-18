import * as THREE from 'three'
import { abs, angle, atan2, clamp, cos, max, min, mix, sin, smooth, TAU } from './form.js'
import { pair } from './social.js'
import { glance } from './acting.js'
import { reach } from './winding.js'

const beat=60/76
const sky=Math.atan2(-224,-75)
const v=()=>new THREE.Vector3(),q=()=>new THREE.Quaternion()
const right=v().set(-cos(sky),0,sin(sky)),ahead=v().set(sin(sky),0,cos(sky))
const X=v().set(1,0,0),Y=v().set(0,1,0),Z=v().set(0,0,1)
const centre=v(),point=v(),line=v(),delta=v(),intent=q(),turn=q(),applauseYaw=q()
const span=(t,a,b,c,d)=>smooth((t-a)/(b-a))*smooth((d-t)/(d-c))
const pulse=(t,a,width)=>smooth(1-abs(t-a)/width)
const greet=(time,offset)=>max(span(time,7.87+offset,8.991+offset,10.29+offset,11.22+offset),
  span(time,20.03+offset,20.9+offset,22.86+offset,24.69+offset),
  span(time,35.57+offset,37.44+offset,39.63+offset,42.798+offset))

function listen(a,t,engage,show,eye,focus) {
  const {style,rig,bones,companion:b}=a
  const w=style.woman
  const hip=bones[rig.hip],chest=bones[rig.chest],head=bones[rig.head]
  const target=atan2(b.position.x-a.position.x,b.position.z-a.position.z)
  const own=a.mesh.rotation.y
  const facing=angle(own,sky,1)-own
  const toward=angle(own,target,1)-own
  const tilt=atan2(1.657*(a.mesh.scale.y-b.mesh.scale.y),a.position.distanceTo(b.position))
  const breath=sin(a.seed+1.314*t)
  const bloom=.26*show+.21*pulse(t,9.68,1.369)+.17*pulse(t,38.17,1.27)
  const rise=smooth((t-5.73-.134*breath)/1.827)
  const watch=.046+(.287+.043*breath+bloom*.19)*rise
  const sway=.012*sin(t*1.87+a.seed)
  const which=a.style.gala?24:40
  const local=t/beat-which
  const smile=span(local,-3.717,-1.066,1.003,2.77)
  const chin=pulse(local,w?-.461:-.129,.626)
  // Feet remain in their original stance. The shoulders start to turn
  // after the eyes and arrive just as the second guest looks up.
  const rotate=mix(facing*.67,toward*.755,focus)
  hip.rotation.y=mix(hip.rotation.y,.224*rotate,engage)
  hip.rotation.z=mix(hip.rotation.z,sway*.63,engage)
  chest.rotation.set(mix(chest.rotation.x,-.048*rise-.059*show+.157*focus,engage),
    mix(chest.rotation.y,.776*rotate,engage),
    mix(chest.rotation.z,-sway+(w?-.072:.051)*focus,engage))
  const gaze=mix(facing+.127*sin(.984*t+.24),toward,eye)-rotate
  const pitch=mix(-watch,tilt-.071*smile+.102*chin,eye)-chest.rotation.x
  head.rotation.set(mix(head.rotation.x,.86*pitch,engage),
    mix(head.rotation.y,clamp(.838*gaze,-.831,.831),engage),
    mix(head.rotation.z,sway+(w?-.113:.068)*eye,engage))
  bones[rig.face.brow].position.y+=engage*(.0023*smile+.003*bloom+.0007*breath)
  const lid=bones[rig.face.lids]
  lid.scale.y*=1-.14*smile
  a.smiling=.23+.42*show+.84*smile
  a.watching=span(local,-2.3,-1.571,.716,1.265)
  a.lookX=gaze-head.rotation.y+.031*breath
  a.lookY=-pitch+head.rotation.x
  glance(a,a.lookX,a.lookY,a.smiling)
}

// Once both partners have moved, settle the last few degrees of the
// glance on the other pair of eyes rather than the previous frame.
function meetEyes(a,b) {
  const head=a.bones[a.rig.head],other=b.bones[b.rig.head]
  const gaze=head.worldToLocal(other.localToWorld(point.set(0,.119,.101)))
  const horizontal=atan2(gaze.x,gaze.z-.101)
  const vertical=atan2(gaze.y-.119,Math.hypot(gaze.x,gaze.z-.101))
  const nod=vertical*.42*a.watching,turn=horizontal*.487*a.watching
  head.rotation.x-=nod
  head.rotation.y+=turn
  glance(a,mix(a.lookX,horizontal-turn,a.watching),mix(a.lookY,vertical-nod,a.watching),a.smiling)
}

function raise(a,t,engage,lift,focus,clink,when) {
  const {style,companion:b}=a
  const side=style.side??1,high=style.gala,small=style.woman
  const size=a.mesh.scale.y
  const sway=sin(a.seed+t*1.563)
  const local=t-when
  const direction=atan2(b.position.x-a.position.x,b.position.z-a.position.z)
  const resting=angle(a.mesh.rotation.y,sky,.699)
  const bearing=angle(resting,direction,focus)
  const hold=high?(small?.369:.456):(small?.38:.413)
  const height=high?(small?1.987:1.862):1.766
  const radius=mix(.209,hold,lift)*-side
  const forward=mix(.309,high?.195:.265,lift)
  point.copy(a.position).addScaledVector(ahead,forward*size).addScaledVector(right,radius*size)
  point.y+=(mix(1.335,height,lift)+.011*sway)*size
  if(focus>0) {
    line.subVectors(b.position,a.position).normalize()
    centre.lerpVectors(a.position,b.position,.5)
    centre.addScaledVector(ahead,high?.139:.07)
    // Approach on opposite sides of the point of contact. The lip of
    // each coupe is 63.56 mm in radius before the actor's own scaling.
    centre.addScaledVector(line,-.06356*size-.148*(1-clink))
    centre.y+=(high?1.512:1.433)-.091*(1-clink)+.014*sin(16*local)*clink*(local>0?1:0)
    point.lerp(centre,focus)
    if(!high)point.addScaledVector(ahead,.143*sin(Math.PI*focus))
  }
  const offering=high&&!small?lift:0
  intent.setFromAxisAngle(Y,bearing-.792*offering).multiply(turn.setFromAxisAngle(X,-Math.PI*.5))
    .multiply(turn.setFromAxisAngle(Z,-side*(.463+.279*lift)))
  delta.set(-side*.035,-.085,.115).applyQuaternion(intent).multiplyScalar(size)
  reach(a,side,point.sub(delta),intent,engage,.514+.123*lift-1.33*offering,-.334+lift*.11+.228*offering)
}

function companion(a,t,engage,focus,lift) {
  const {rig,bones,style}=a
  const s=-(style.side??1),arm=rig.arms[s],w=style.woman
  const upper=bones[arm.upper],lower=bones[arm.lower],wrist=bones[arm.hand]
  const sway=.036*sin(t*1.613+a.seed)
  const strength=smooth((lift-.177)/.793)
  upper.rotation.x=mix(upper.rotation.x,.277+sway-.423*focus,engage)
  upper.rotation.z=mix(upper.rotation.z,s*(.147+.194*strength),engage)
  lower.rotation.x=mix(lower.rotation.x,-.823+.99*sway-.61*focus-(w?.323:.123)*strength,engage)
  lower.rotation.z=mix(lower.rotation.z,-s*(.571+.217*strength),engage)
  wrist.rotation.x=mix(wrist.rotation.x,-.13-.123*focus,engage)
  if(arm.hinge!==undefined)bones[arm.hinge].quaternion.identity().slerp(lower.quaternion,.5)
  if(style.gala&&focus>0) {
    const b=a.companion
    const toward=atan2(b.position.x-a.position.x,b.position.z-a.position.z)
    const sign=w?-1:1
    const inside=a.mesh.scale.y
    // The free hands meet at the waist. The palms face in opposite
    // directions, fingertips overlapping as they look at each other.
    intent.setFromAxisAngle(Y,toward).multiply(turn.setFromAxisAngle(X,-Math.PI*.5))
      .multiply(turn.setFromAxisAngle(Y,sign*Math.PI*.5))
    point.lerpVectors(a.position,b.position,.5)
    point.y+=1.113+.014*sin(t*2.19)-sign*(.0256+.097*(1-focus))
    point.addScaledVector(ahead,-.012)
    delta.set(-.004,-.109,.005).applyQuaternion(intent).multiplyScalar(inside)
    reach(a,s,point.sub(delta),intent,smooth(focus),.331,-.061)
  }
}

function clap(a,t,strength) {
  if(strength<=0)return
  const phase=t*TAU*(2.141+.127*sin(a.seed))+.716*a.seed
  const beat=.5+.5*cos(phase+.186*sin(t*1.3))
  const width=.028+.121*beat*beat
  const height=1.37+.061*sin(phase*.5)+.197*strength
  const {bones,rig}=a
  const yaw=a.mesh.rotation.y+bones[rig.hip].rotation.y+bones[rig.chest].rotation.y
  const up=applauseYaw.setFromAxisAngle(Y,yaw)
  for(const side of [-1,1]){
    point.set(side*width,height-.106,.374-.022*beat).applyQuaternion(up)
      .multiplyScalar(a.mesh.scale.y).add(a.position)
    intent.copy(up).multiply(turn.setFromAxisAngle(X,-2.186))
      .multiply(turn.setFromAxisAngle(Z,-side*.148*beat))
    reach(a,side,point,intent,strength,.513,-.233)
  }
}

export function gathering(cast) {
  const guests=[]
  function add(x,z,yaw,role,variant,size,options={}) {
    const a=cast.add({role,variant,size,celebrant:true,...options},x,96,z,yaw)
    guests.push(a)
    return a
  }
  function together(a,b,beat) {
    pair(a,b)
    a.companion=b
    b.companion=a
    a.when=b.when=beat
  }
  together(add(90.68,-1.186,-2.41,'gent',0,1.016,{hat:true,gala:true,glass:true,side:-1}),
    add(90.935,-1.91,-1.29,'gown',0,.951,{gala:true,glass:true,side:-1}),24)
  together(add(89.02,-7.37,-1.338,'gent',2,1.039,{glass:true}),
    add(88.705,-6.477,-2.365,'gown',3,.973,{glass:true}),40)
  together(add(89.812,3.341,-1.176,'gown',4,.964,{blonde:true}),
    add(89.177,4.144,-2.279,'gent',1,1.042,{hat:true}),35)
  together(add(93.729,-8.848,-1.44,'gent',3,1.011,{hat:true}),
    add(93.172,-8.019,-2.519,'gown',1,.973),30)
  together(add(97.663,-4.695,-1.27,'gent',1,1.036),
    add(97.364,-3.716,-2.35,'gown',2,.931,{blonde:true}),38)
  add(104.244,.6,-Math.PI/2,'waitress',3,.981,{blonde:false})
  pair(add(101.532,-.617,1.358,'gent',3,1.031,{hat:true,glass:true}),
    add(101.532,1.71,1.899,'gown',1,.953,{glass:true}))
  return guests
}

export function toastGuests(guests,t) {
  for(const a of guests) {
    if(!a.mesh.visible || !a.companion)continue
    a.watching=0
    const {style,when}=a
    const phase=a.seed*.412
    const offset=style.gala?0:.617*sin(phase)
    const engage=span(t,3.042+offset,5.79+offset,42.014,44.182)
    if(engage<=0)continue
    const breath=.013*sin(3.072*t+phase)
    const local=t/beat-when
    const lead=style.woman?.39:-.146
    const focus=span(local+lead,-3.47,-1.423,.691,1.811)
    const eye=span(local+lead,-4.051,-2.791,.981,1.687)
    const clink=span(local,-1.403,0,.247,1.412)
    let lift=greet(t,offset)*(style.gala?1:.637)
    if(style.gala)lift=max(lift,span(local,.331,1.87,3.304,7.65))
    lift*=1-breath
    if(when===40)lift*=1-focus
    listen(a,t,engage,lift,eye,focus)
    if(style.glass) {
      companion(a,t,engage,style.gala?span(local,-2.523,-1.23,.66,1.379):focus,lift)
      raise(a,t,engage,lift,span(local,-2.969,-1.396,.31,1.533),clink,when*beat)
    } else {
      const applause=max(greet(t,offset),span(local,-2.23,-1.41,2.373,3.84))
      clap(a,t,engage*applause)
    }
  }
  for(const a of guests) {
    if(a.mesh.visible && a.watching>0 && a.companion?.mesh.visible)
      meetEyes(a,a.companion)
  }
}
