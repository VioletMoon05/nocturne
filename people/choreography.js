import * as THREE from 'three'
import { bend, face, hand, step } from './gesture.js'

const {sin,max,min,sqrt,PI}=Math
const v=()=>new THREE.Vector3(),q=()=>new THREE.Quaternion()
const Y=v().set(0,1,0),Z=v().set(0,0,1)
const clamp=x=>max(0,min(1,x))
const smooth=x=>clamp(x)**2*(3-2*clamp(x))
const spin=q(),counter=q()
const aim=v(),back=v(),contact=v(),pole=v(),axis=v(),project=v(),line=v(),across=v()
const sides=[-1,1]

// Use the original planted steps, the strain across the joined hands,
// and the partner's gaze as independent constraints on the fitted pair.
function plant(f,frame,pose,woman) {
  const {b}=f,hip=b.Hips
  const rise=f.foot
  let floor=0
  for(const s of sides) {
    const key=s>0?'L':'R',foot=frame.legs[s],tip=foot.tip
    const thigh=b['Thigh'+key],calf=b['Shin'+key],shoe=b['Shoe'+key]
    step(thigh)
    const ankle=shoe.mark??=v()
    ankle.copy(foot.end)
    if(rise) {
      const a=Math.atan2(2*(tip.w*tip.x-tip.y*tip.z),1-2*(tip.x**2+tip.z**2))
      const i=max(0,min(74.999,(a+.3)*50)),j=i|0,t=i-j
      ankle.y=((1-t)*rise[s][j]+t*rise[s][j+1])*.00001+.0008+pose.feet[s].loft*frame.scale
    }
    const arm=calf.local.length()+shoe.local.length()-.0012
    const length=(ankle.x-thigh.at.x)**2+(ankle.z-thigh.at.z)**2
    floor=min(floor,ankle.y+sqrt(max(.094,arm*arm-length))-thigh.at.y)
  }
  hip.node.position.y+=floor
  step(hip)
  for(const s of sides) {
    const key=s>0?'L':'R',leg=frame.legs[s]
    const thigh=b['Thigh'+key],calf=b['Shin'+key],shoe=b['Shoe'+key]
    step(thigh)
    const a=calf.local.length(),c=shoe.local.length()
    axis.subVectors(shoe.mark,thigh.at)
    const d=min(axis.length(),a+c-.0001)
    axis.normalize()
    pole.subVectors(leg.bend,leg.start)
    pole.addScaledVector(axis,-axis.dot(pole))
    line.copy(Z).applyQuaternion(leg.tip)
    line.addScaledVector(axis,-axis.dot(line)).normalize()
    pole.addScaledVector(line,.092).normalize()
    const high=(a*a-c*c+d*d)/(2*d),length=sqrt(max(0,a*a-high*high))
    project.copy(axis).multiplyScalar(high).addScaledVector(pole,length)
    line.subVectors(axis.multiplyScalar(d),project).normalize()
    face(thigh,spin.setFromUnitVectors(across.copy(calf.local).normalize(),project.normalize()))
    face(calf,spin.setFromUnitVectors(across.copy(shoe.local).normalize(),line))
    face(shoe,spin.copy(leg.tip).multiply(counter.setFromAxisAngle(Y,-s*(woman?.033:.092))))
    bend(b['Toe'+key])
  }
}

// The sculpted upper arms and bare shoulders are narrower than the
// original jacket's. Bring up the clavicle before extending the forearm.
function touch(f,a,frame,figure,woman) {
  const {s,upper,elbow,fore,twist,wrist}=a
  const {arm,release}=figure
  const joined=s===(woman?-1:1)
  const source=frame.arms[s]
  const span=joined?(woman?.067:.071):(woman?.063:.076)
  const offset=joined?(woman?.014:.015):(woman?.017:.015)
  aim.copy(Z).applyQuaternion(source.tip)
  back.copy(Y).applyQuaternion(source.tip)
  contact.copy(source.end).addScaledVector(aim,span*frame.scale)
  contact.addScaledVector(back,(joined?.0153:.015)-offset*frame.scale)
  if(joined) {
    // Their hands meet low enough to see one another over the joined
    // fingers. The close hold unwinds into the existing turning arc.
    contact.y-=.092*(1-arm)*frame.scale
  } else {
    contact.addScaledVector(back,-.011*(1-release))
    if(!woman) {
      line.set(.005,.019,-.063).applyAxisAngle(Y,figure.heading-figure.man.p.a)
      contact.addScaledVector(line,1-release)
      aim.applyAxisAngle(Y,.253*(1-release))
      aim.y+=.16*(1-release)
      aim.normalize()
    } else {
      contact.y+=.015*(1-release)
      line.set(-.037,-.009,-.031)
      contact.addScaledVector(line,1-release)
      aim.y+=.158*(1-release)
      aim.applyAxisAngle(Y,-.163*(1-release))
      aim.normalize()
    }
  }
  line.subVectors(source.end,source.start).normalize()
  pole.subVectors(source.bend,source.start)
  pole.addScaledVector(line,-pole.dot(line)).normalize()
  upper.node.position.copy(upper.local)
  step(upper)
  line.subVectors(source.start,upper.at)
  const lift=joined?arm:release*.28
  const ease=woman?.54:.50
  line.multiplyScalar(ease+.33*lift)
  line.y+=.041*lift
  line.z+=.012+(!woman&&!joined?.039*(1-release):.009*lift)
  line.x+=(joined?-.021:.005)*lift*s
  upper.node.position.add(line.applyQuaternion(spin.copy(upper.up.abs).invert()))
  step(upper)
  // A small amount of give limits the pull at full extension without
  // unlocking the fingers, notably on the inner side of the underarm turn.
  const u=fore.local.length(),w=wrist.local.length()+twist.local.length()
  const length=u+w
  line.copy(contact).addScaledVector(aim,-a.index.local.length()).sub(upper.at)
  const diff=line.length()-.924*length
  const roll=max(0,.5*diff+sqrt(.25*diff*diff+.000049))
  const shift=.052*Math.tanh(.73*roll/.052)
  upper.node.position.add(line.normalize().multiplyScalar(shift).applyQuaternion(spin.copy(upper.up.abs).invert()))
  step(upper)
  const extra=diff-shift-.046*length
  const scale=1+(.5*extra+sqrt(.25*extra*extra+.000087))/length
  a.stretch=scale
  a.u=u*scale
  a.f=w*scale
  for(const b of [elbow,fore,twist,wrist])b.node.position.copy(b.local).multiplyScalar(scale)
  const curl=joined?(woman?-.047:-.257)*(1-.77*arm):woman?.222+.091*release:.052+.117*release
  hand(a,contact,aim,back,pole,curl,true,.073*s)
  // Keep the knuckles planted and roll the wrist toward the line of the
  // forearm as the elbow folds. Carry the dorsal normal with that change
  // so the follower can still swivel her hand under the raised clasp.
  line.subVectors(wrist.at,fore.at).normalize()
  const yieldToArm=.48*smooth((.951-line.dot(aim))/.56)
  if(yieldToArm>0) {
    spin.setFromUnitVectors(aim,line.lerp(aim,1-yieldToArm).normalize())
    back.applyQuaternion(spin)
    aim.copy(line)
    hand(a,contact,aim,back,pole,curl,true,.073*s)
  }
  if(a.miss>.0001){
    a.stretch+=a.miss/(u+w)
    a.u=u*a.stretch
    a.f=w*a.stretch
    for(const b of [elbow,fore,twist,wrist])b.node.position.copy(b.local).multiplyScalar(a.stretch)
    hand(a,contact,aim,back,pole,curl,true,.073*s)
  }
}

export function fitDance(actor,figure) {
  const f=actor.figure
  const {bones,rig,frame}=actor
  const {b,body,r,l}=f
  const woman=actor.style.woman
  const pose=woman?figure.woman:figure.man
  const hip=bones[rig.hip],chest=bones[rig.chest].rotation,head=bones[rig.head].rotation
  body.at.set(0,0,0);body.abs.identity()
  bend(b.Root)
  b.Hips.node.position.set(0,hip.position.y+b.Hips.rest.y-.941,.031*(1-figure.release))
  face(b.Hips,hip.quaternion)
  plant(f,frame,pose,woman)
  bend(b.Waist,.47*chest.x,.42*chest.y,.43*chest.z)
  bend(b.Chest,.39*chest.x,.38*chest.y,.4*chest.z)
  bend(b.Back,.14*chest.x,.20*chest.y,.17*chest.z)
  const close=1-figure.release,eye=(woman?-.147:.213)*close
  bend(b.Neck,.32*head.x+eye*.37,.26*head.y,.28*head.z)
  bend(b.Head,.68*head.x+eye*.63,.74*head.y,.72*head.z)
  bend(r.clavicle,0,-.032,.013)
  bend(l.clavicle,0,.027,-.012)
  touch(f,r,frame,figure,woman)
  touch(f,l,frame,figure,woman)
  const sway=.053*sin(figure.beat*PI*.5-.44)
  if(b.TailR)for(const s of sides) {
    const key=s>0?'L':'R'
    const leg=b['Thigh'+key].node.rotation
    bend(b['Tail'+key],.167+.133*pose.spin+.113*pose.height+max(leg.x*.71,.003)+s*sway,
      -.113*pose.spin+.062*s,s*.067+.72*sway)
  }
  if(woman)gown(actor)
}

// The bias cut is carried by a cylindrical mesh of control points. Each
// point follows a sample of the original floor-aware silk, keeping UVs,
// folds and the asymmetrical train intact all the way through the twirl.
function gown(actor) {
  const {figure:f,rig,close}=actor
  const silk=rig.silk,{N,M,start}=silk
  const {rows,spokes,cut}=f.fabric
  const xyz=close.attributes.position.array
  const height=f.b.Hips.at.y
  const lift=actor.bones[rig.hip].position.y-height
  const twist=Math.max(-1,Math.min(1,silk.swirl/2.67))
  if(!f.rings){
    f.rings=[]
    for(let j=1;j<=rows;j++)for(let i=0;i<spokes;i++)
      f.rings.push(f.b['Lining'+j+'_'+i])
  }
  for(let j=1;j<=rows;j++) {
    const t=j/rows,T=t*t,curve=smooth(t*2.28)
    const swirl=-twist*(.17*curve+.583*T*t)
    const tension=smooth(t*2.23)
    for(let i=0;i<spokes;i++) {
      const p=f.rings[(j-1)*spokes+i]
      const n=3*(start+N*Math.round((1-t)*M)+Math.round(i*N/spokes))
      const x=xyz[n],y=xyz[n+1],z=xyz[n+2]
      const skirt=cut[i]-.205
      const edge=.053+.64*skirt
      const dx=p.local.x,dz=p.local.z
      const yBias=(edge+(lift-.941+f.b.Hips.rest.y)) * T
      // Preserve the tight line of the hip above the first pleat.
      const lateral=.25+.75*tension
      const depth=.24+.76*tension
      p.node.position.set(dx+(x-dx)*lateral,p.local.y+(y-.941+yBias-p.local.y)*(.68+.32*tension),
        dz+(z-dz)*depth)
      p.node.quaternion.setFromAxisAngle(Y,swirl)
    }
  }
}
