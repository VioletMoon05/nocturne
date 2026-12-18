import * as THREE from 'three'
import { mooring } from '../city/river.js'
import { sin,cos,mix,clamp,smooth,max,min } from './form.js'
import { bend,face,hand,step } from './gesture.js'

export const arrival=2.84
const half=Math.PI*.5
const V=()=>new THREE.Vector3()
const Q=()=>new THREE.Quaternion()
const across=V().set(1,0,0),up=V().set(0,1,0),zAxis=V().set(0,0,1)
const frame=Q(),level=Q(),pivot=Q(),roll=Q(),world=Q(),inverse=Q()
const v=V(),armAim=V(),palm=V(),back=V(),elbow=V()
const axis=V(),joint=V(),pole=V(),thigh=V(),calf=V(),target=V(),local=V()
const smoothAt=(t,a,b)=>smooth((t-a)/(b-a))

// Times of the five supporting transfers. The first two marks are on
// the pier, which stays put while the wood under the next shoe rolls.
const land=[.0,-2.169,.103,-.961,half]
const edge=[.424,-1.573,.103,-.967,half,.094]
const tread=[.984,-.972,.644,-.819,1.286,.186]
const bench=[1.616,-.381,.394,-1.093,.824,.217]
const right=[2.373,-.591,.049,-.648,.022,.123]
const left=[2.613,-.017,-.004,-.531,.069,.073]
const marks=[
 [land,edge,[1.009,...edge.slice(1)],bench,[1.904,...bench.slice(1)],[2.259,-.181,.368,-.719,.21,.076],left],
 [[.0,-2.093,.103,-.725,half],[.421,-2.093,.103,-.725,half],tread,
  [1.634,...tread.slice(1)],[1.912,-.766,.602,-.554,.457,.083],right]
]
const path=[
 [0,-2.129,1.576,-.846,1.574,.049],
 [.231,-1.966,1.546,-.898,1.413,.128],
 [.437,-1.782,1.528,-.929,1.469,.054],
 [.716,-1.572,1.494,-.997,1.691,.137],
 [1.007,-1.252,1.355,-.93,1.58,.144],
 [1.291,-.979,1.382,-.901,1.415,.109],
 [1.598,-.711,1.094,-1.004,1.061,.135],
 [1.858,-.543,1.054,-1.072,.704,.166],
 [2.073,-.497,.829,-1.051,.258,.208],
 [2.292,-.429,.704,-1.162,.037,.352],
 [2.56,-.313,.455,-1.176,-.052,.294],
 [arrival,-.212,.357,-1.145,-.096,.03]
]

function cubic(t,i,j) {
  const a=path[max(0,i-1)],b=path[i],c=path[i+1],d=path[min(i+2,path.length-1)]
  const s=(t-b[0])/(c[0]-b[0])
  return b[j]+.5*s*(c[j]-a[j]+s*(2*a[j]-5*b[j]+4*c[j]-d[j]+s*(3*(b[j]-c[j])+d[j]-a[j])))
}
function onDeck(mark,b,out) {
  if(mark[0]<=.424||mark[0]===1.009) {
    return out.set(mooring[0]+mark[3],.12+mark[2],mooring[2]-mark[1]).sub(b.position).applyQuaternion(inverse)
  }
  return out.set(mark[1],mark[2],mark[3])
}

function shoe(action,b,t) {
  const path=marks[action]
  let i=0
  while(i<path.length-2&&t>path[i+1][0])i++
  const a=path[i],c=path[i+1]
  const f=clamp((t-a[0])/(c[0]-a[0])),q=smooth(f)
  onDeck(a,b,target);onDeck(c,b,local)
  const air=sin(f*Math.PI)**1.34*(target.distanceToSquared(local)>.001?1:0)
  target.lerp(local,q)
  target.y+=air*(c[5]??0)
  const pitch=air*.285*cos(f*Math.PI)
  level.setFromAxisAngle(up,mix(a[4],c[4],q)-.137*(action? -1:1))
  level.multiply(roll.setFromAxisAngle(across,pitch))
  const stable=action===0?1-smoothAt(t,1.009,1.51):1-smoothAt(t,.421,.984)
  if(stable>0) {
    world.copy(inverse).multiply(roll.setFromAxisAngle(up,half))
    level.premultiply(roll.identity().slerp(world,stable))
  }
}

function leg(f,boat,t,s) {
  const k=s>0?'L':'R'
  const top=f.b['Thigh'+k],shin=f.b['Shin'+k],foot=f.b['Shoe'+k]
  const a=shin.local.length(),b=foot.local.length()
  step(top)
  shoe(s>0?0:1,boat,t)
  axis.subVectors(target,top.at)
  const length=clamp(axis.length(),.034,a+b-.0001)
  axis.normalize()
  const along=(a*a-b*b+length*length)/(2*length)
  const height=Math.sqrt(max(.00001,a*a-along*along))
  pole.set(.119*s,0,1).applyQuaternion(frame)
  pole.addScaledVector(axis,-axis.dot(pole)).normalize()
  joint.copy(axis).multiplyScalar(along).addScaledVector(pole,height)
  thigh.copy(joint).normalize()
  calf.copy(axis).multiplyScalar(length).sub(joint).normalize()
  pivot.setFromUnitVectors(v.copy(shin.local).normalize().applyQuaternion(frame),thigh).multiply(frame)
  face(top,pivot)
  pivot.setFromUnitVectors(v.copy(foot.local).normalize().applyQuaternion(frame),calf).multiply(frame)
  face(shin,pivot)
  face(foot,level)
  bend(f.b['Toe'+k])
  const extension=Math.atan2(-thigh.dot(v.copy(zAxis).applyQuaternion(frame)),-thigh.y)
  const high=max(0,-extension),trail=max(0,extension)
  bend(f.b['Quarter'+k],-.91*high+.51*trail+.032,0,s*(.017+.062*high))
  bend(f.b['Tail'+k],.76*trail-.25*high+.088,0,s*.064)
}
function rimPoint(a,backNormal) {
  const end=a.mooring??={point:V(),along:V(),top:V()}
  end.point.copy(a.index.at)
  end.along.copy(a.index.local).normalize().applyQuaternion(a.wrist.abs)
  end.top.copy(backNormal)
  end.top.x*=a.s
  end.top.applyQuaternion(a.wrist.abs)
}

function arm(a,t) {
  const s=a.s,r=smoothAt(t,.227,.85)*smoothAt(2.52-t,0,.689)
  const sway=sin(t*5.332)*.079
  const grasp=s>0?smoothAt(t,2.09,2.802):smoothAt(t,1.467,2.531)
  bend(a.clavicle,.009,-s*mix(.07,.13,grasp),s*.047)
  step(a.upper)
  palm.set(s*(.052+.194*r),-.477+.156*r,.082+r*.071-s*sway)
    .applyQuaternion(frame).add(a.upper.at)
  armAim.set(s*.07,-1,.373).normalize().applyQuaternion(frame)
  back.set(s,.014,.16).applyQuaternion(frame)
  elbow.set(.468*s,-.911,-.721).applyQuaternion(frame)
  if(s>0) {
    // Use the seat back as a support while the weight shifts to the well.
    const brace=smoothAt(t,1.386,2.085)
    palm.lerp(v.set(-.292,.816,-1.435),brace)
    armAim.lerp(v.set(.137,-.56,-.806),brace)
    back.lerp(v.set(.817,.62,-.26),brace)
    elbow.lerp(v.set(.831,-.441,-.827),brace)
  }
  palm.lerp(a.mooring.point,grasp)
  const arc=4*grasp*(1-grasp)
  palm.y+=arc*(s>0?-.167:.013)
  palm.x+=arc*(s>0?.219:-.043)
  armAim.lerp(a.mooring.along,grasp)
  if(s>0)armAim.y-=.374*arc
  back.lerp(a.mooring.top,grasp)
  elbow.lerp(v.set(s*.328,-1.322,-.24),s>0?smoothAt(t,2.422,2.747):grasp)
  const lower=a.u+a.f-.076
  v.subVectors(palm,a.upper.at).addScaledVector(armAim.normalize(),-a.index.local.length())
  const reach=v.length()-lower
  if(reach>0) {
    // Feather the elbow at full extension. The seated mark is exact.
    const adjust=.066*(1-Math.exp(-reach/.066))-reach
    palm.addScaledVector(v.normalize(),adjust*(1-smoothAt(t,2.57,2.82)))
  }
  hand(a,palm,armAim,back,elbow,mix(.158,.868,grasp),true,s*mix(.04,.137,grasp))
  a.finger.node.quaternion.setFromAxisAngle(a.curlAxis,mix(.125,1.021,grasp))
  step(a.finger)
  if(a.thumb)bend(a.thumb,mix(.077,-.631,grasp),-s*mix(.075,.448,grasp),-s*.955*grasp)
}

// Take the wheel as the last boot clears the seat. Starting from the
// live steering pose keeps both cuffs and the fingers continuous even
// when a controller is held through the end of the step.
export function embark(f,boat,t) {
  if(t>=arrival)return
  rimPoint(f.l,f.feature.back)
  rimPoint(f.r,f.feature.back)
  const fit=f.boardFit??=Object.values(f.b).filter(b=>!/^Clavicle|^Upper|^Elbow|^Fore|^Twist|^Hand|^Knuckle|^Finger|^Thumb/.test(b.node.name)).map(b=>({bone:b,rot:Q(),at:V()}))
  const held=smoothAt(t,2.213,arrival)
  if(held)for(const d of fit) {
    d.rot.copy(d.bone.node.quaternion)
    d.at.copy(d.bone.node.position)
  }
  inverse.copy(boat.quaternion).invert()
  const b=f.b
  let i=0
  while(i<path.length-2&&path[i+1][0]<t)i++
  const heading=cubic(t,i,4),dip=cubic(t,i,5)
  const trial=smoothAt(t,.171,.974)*smoothAt(2.417-t,0,.753)
  frame.setFromAxisAngle(up,heading)
  b.Hips.node.position.set(cubic(t,i,1),cubic(t,i,2),cubic(t,i,3))
  const stable=1-smoothAt(t,.527,1.088)
  if(stable) {
    const p=b.Hips.node.position
    local.set(mooring[0]+p.z,mooring[1]+p.y,mooring[2]-p.x).sub(boat.position).applyQuaternion(inverse)
    p.lerp(local,stable)
  }
  bend(b.Hips,dip*.21,heading,.037*sin(t*7.95))
  for(const s of [-1,1]) {
    const k=s<0?'R':'L',top=b['Thigh'+k]
    const length=b['Shin'+k].local.length()+b['Shoe'+k].local.length()-.004
    step(top)
    shoe(s>0?0:1,boat,t)
    const dist=(top.at.x-target.x)**2+(top.at.z-target.z)**2
    const limit=target.y+Math.sqrt(max(.09,length**2-dist))
    b.Hips.node.position.y+=min(0,limit-top.at.y)
    step(b.Hips)
  }
  bend(b.Waist,.406*dip,-.053*trial,.034*cos(t*6.981))
  bend(b.Chest,.327*dip,.026-.19*trial,.013*sin(t*3.43))
  bend(b.Back,.132*dip,-.011,.038*trial)
  bend(b.Neck,.066+.082*trial,-.055,-.018)
  bend(b.Head,.071+.194*trial,-.132-.205*trial,-.048)
  leg(f,boat,t,-1);leg(f,boat,t,1)
  if(held)for(const d of fit) {
    d.bone.node.quaternion.slerp(d.rot,held)
    d.bone.node.position.lerp(d.at,held)
    step(d.bone)
  }
  arm(f.l,t);arm(f.r,t)
}
