import * as THREE from 'three'
import { abs, clamp, cos, damp, mix, sin, smooth } from './form.js'
import { bend, hand, step } from './gesture.js'
import { phase } from './coachMotion.js'
import { soften, railGrip } from './coachPose.js'

const V=()=>new THREE.Vector3(),Q=()=>new THREE.Quaternion()
const cabin=Q(),column=Q(),inverse=Q(),base=V(),temp=V(),hub=V()
const grip=V(),along=V(),back=V(),pole=V()
const sides=[-1,1]

// The coupé has a shallow roof. Accommodate the slouch along the
// spine, without scaling the driver's head, rolling the hands off the
// wheel or moving the pelvis below the upholstery.
function posture(b,t) {
  b.Waist.node.position.y=b.Waist.local.y-.023*t
  b.Chest.node.position.y=b.Chest.local.y-.016*t
  b.Back.node.position.y=b.Back.local.y-.019*t
  b.Neck.node.position.y=b.Neck.local.y-.012*t
}

// Match the walnut gloves' two positions on the rotating rim. Solve to
// the knuckles just outside the wood, then curl the fingers back over it.
function steer(a,rim,w,door,q) {
  const s=a.s,t=s*1.16-rim,x=sin(t),y=cos(t)
  const top=smooth((y-.45)/.55)
  soften(a.clavicle,w,.014,-s*(.153+.535*top),s*(.032+.039*top))
  // As the high hand carries across the hub, roll the grip about the
  // tangent so that the wrist remains in line with the raised forearm.
  const roll=y*(.856+.315*y),h=sin(roll),d=cos(roll)
  const slide=Math.max(.227,.741*x*s+.047+.19*y-.541*Math.min(0,y)**2)
  grip.set(.207*x,.207*y,0).applyQuaternion(column).add(hub)
  along.set(h*x-slide*y*s,h*y+slide*x*s,d).applyQuaternion(column)
  back.set(d*x,d*y,-h).applyQuaternion(column)
  grip.addScaledVector(back,.039+.0042*slide).addScaledVector(along,.0064*slide)
  pole.set(s*.311,-1,-.404).applyQuaternion(cabin)
  if(door) {
    // At the near door, guide the moving leather pull. From the far
    // doorway, push off the free cushion before taking the wheel.
    if(s>0) {
      const panel=q.c.panels[1].leaf
      temp.set(.578,.826,.13).applyQuaternion(panel.quaternion).add(panel.position)
    }else temp.set(-.164,.743,.046)
    grip.lerp(temp.applyQuaternion(cabin).add(base),door)
    along.lerp(temp.set(s*.697,-.711,.163).applyQuaternion(cabin),door)
    back.lerp(temp.set(s*.57,.614,-.21).applyQuaternion(cabin),door)
    pole.lerp(temp.set(s*.384,-.75,-.862).applyQuaternion(cabin),door)
  }
  if(w<1) {
    step(a.upper);step(a.fore);step(a.twist);step(a.wrist);step(a.index)
    pole.lerp(temp.subVectors(a.fore.at,a.upper.at).normalize(),1-w)
    grip.lerp(a.index.at,1-w)
    along.lerp(temp.copy(a.index.local).normalize().applyQuaternion(a.wrist.abs),1-w)
    back.lerp(temp.set(s,.038,-.193).applyQuaternion(a.wrist.abs),1-w)
  }
  const close=(.966-.48*door-.124*smooth((-y-.642)/.25))*w
  if(door)railGrip(a,grip,along,back,pole,.25+.739*close,.113*s*w)
  else hand(a,grip,along,back,pole,.25+.739*close,true,.113*s*w)
  a.finger.node.quaternion.setFromAxisAngle(a.curlAxis,.235+close*.939)
  step(a.finger)
  if(a.thumb)bend(a.thumb,-(.637+.285*y*y)*close,s*(.714-.241*y*y)*close,-s*.957*close)
}

// After the walk solver has run, bring the skeleton into the sprung
// cabin. Keep the gameplay origin at the centre of the axles.
function fit(f,c,w,door,q,pitch,tilt,twist,look,nod) {
  const {b,body}=f
  // Keep the planted shoes until both have crossed the nickel sill.
  const sit=q?phase(q.fold,.822,.937):1
  cabin.multiplyQuaternions(c.root.quaternion,c.body.quaternion)
  base.copy(c.body.position).applyQuaternion(c.root.quaternion).add(c.position)
  base.y-=f.parent.position.y
  const shaft=c.steering.parent
  column.multiplyQuaternions(cabin,shaft.quaternion)
  hub.copy(shaft.position).applyQuaternion(cabin).add(base)
  inverse.copy(body.abs).invert()
  temp.set(.329,0,-.035).applyQuaternion(cabin).add(base).sub(body.at).applyQuaternion(inverse)
  b.Root.node.position.lerp(temp,sit)
  b.Root.node.quaternion.slerp(inverse.multiply(cabin),sit)
  step(b.Root)
  b.Hips.node.position.lerp(temp.set((q?.s||0)*.017*door,.676,0),sit)
  posture(b,c.variant===0?(q?phase(q.fold,.544,.673):1):0)
  soften(b.Hips,sit,.016)
  soften(b.Waist,w,pitch*.43,twist*.432,tilt*.489)
  soften(b.Chest,w,pitch*.39,twist*.418,tilt*.376)
  soften(b.Back,w,pitch*.18,twist*.15,tilt*.135)
  soften(b.Neck,w,-.324*pitch+.29*nod,look*.377,-.211*tilt)
  soften(b.Head,w,-.656*pitch+.71*nod,look*.623,-.258*tilt)
  for(const s of sides) {
    const k=s>0?'L':'R'
    soften(b['Thigh'+k],sit,-1.773,.062*s,.032*s)
    soften(b['Shin'+k],sit,.742-.019*s)
    soften(b['Shoe'+k],sit,.978,-.072*s)
    soften(b['Toe'+k],sit,0)
    soften(b['Quarter'+k],w,-1.707,.069*s,.11*s)
    soften(b['Tail'+k],w,-1.113,-.088*s,.091*s)
    steer(s>0?f.l:f.r,c.steering.rotation.z,w,q?.s===s?door:0,q)
  }
}

// Boulevard's two driving gloves, ending at the UV seams at the wrists.
// Each pair skips a run of ungloved vertices then gives the panel length.
// A different wardrobe keeps its original hands. All attributes other
// than these UVs stay on the same GPU buffers as the walking character.
const panels=[
  2028,283,3539,291,87,5,27,4,1,4,2,3,6,37,4,16,1,5,1,8,2,5,26,2,5,15,12,1,
  26,1,2,2,1,2,9,42,1,1,1,25,21,2,3,1,13,2,2,4,2,11,2,4,2,1,2,2,
  2,1,1,1,3905,3,1,3,2,5,6,2,4,1,2,2,3,49,6,5,2,14,3,1,1,1,3,4,
  1,139,1,2,3,3,4,21,1,1,1,1,1,68,5,1,1,5,1,1,1,1,4022,173,536,1485,2940,1765,
  5,19,1,3,10,2,9,52,6,1,1,3,25,1,1,1,2,1,3,2,12,1,4,5,1,1,1,1,
  1,3,19,1,30,18,4158,55,2,14,5,5,2,3,2,31,2,1,1,2,7,22,2,1,1,2,2,15,
  1,77,13,3,25,1,1,1,1,2,3,1,4,1,11,2,6,2,1,1,1,21,2773,3
]
function gloves(source,arm) {
  const p=source.attributes.position
  // A half-belt can extend the suit after its numbered glove panels.
  const body=source.userData.bodyRange
  if((body?.vertices??p?.count)!==29367||(body?.indices??source.index?.count)!==132600||!source.attributes.uv)return source
  const uv=source.attributes.uv.clone()
  let i=0
  for(let j=0;j<panels.length;j+=2) {
    i+=panels[j]
    const end=i+panels[j+1]
    for(;i<end;i++) {
      if(abs(p.getX(i))<.332)return source
      temp.set(abs(p.getX(i)),p.getY(i),p.getZ(i)).sub(arm.wrist.rest)
      // Across the small brown leather swatch in the hero's atlas.
      uv.setXY(i,(1042+temp.z*63+temp.x*23)/2048,(1749.46+temp.dot(arm.forearm)*24)/2048)
    }
  }
  const g=new THREE.BufferGeometry()
  for(const [k,v] of Object.entries(source.attributes))g.setAttribute(k,k==='uv'?uv:v)
  g.setIndex(source.index)
  source.addEventListener('dispose',()=>g.dispose())
  return g
}

// Angular impulse followed by one smaller return. At a side strike the
// head lags the shoulders. A scrape cannot cause a full lurch.
const recoil=t=>t>0&&t<.73?1.72*sin(t*17.8)*Math.exp(-7.13*t):0
export function createDriverSeat(hero) {
  let skin,aim=0,lean=0,load=0,compressed=false
  return function seat(car,q,first,dt,t) {
    const c=car||q?.c
    const w=car?1:q?phase(q.fold,.549,.87):0
    const f=hero.figure
    if(skin?.parent&&(skin.parent!==c?.body||hero.mesh.visible||!w||!f||car&&first)) {
      skin.removeFromParent()
      skin.material.userData.expression?.follow(hero)
    }
    if(!w||!f) {
      if(f&&compressed)posture(f.b,0)
      compressed=false
      aim=lean=load=0
      return
    }
    const rack=c.rack||0,pace=smooth(abs(c.speed)/6),reverse=smooth(-c.speed/1.721)
    const arc=clamp((c.lateral||0)/11,-1,1)
    const check=(t+1.471)%11.3
    const mirror=phase(check,5.12,5.74)*(1-phase(check,5.91,6.638))*(1-pace)
    aim=mix(aim, (.324+.101*pace)*rack-.847*reverse-.283*mirror,damp(8.62,dt))
    lean=mix(lean,-.087*rack*(.46+.54*pace)-.079*arc,damp(7.59,dt))
    load=mix(load,(c.pitchLoad||0)*.0073,damp(9.76,dt))
    if(car&&first)return
    compressed=c.variant===0
    const h=c.impact
    let hit=0,side=0,nod=0
    if(h&&h.clock<.774) {
      const strength=clamp(h.power/11),a=sin(c.yaw),b=cos(c.yaw)
      const impulse=strength*recoil(h.clock),nose=-h.nx*a-h.nz*b
      hit=nose*impulse
      side=(h.nx*b-h.nz*a)*impulse
      nod=nose*strength*recoil(h.clock-.035)
    }
    const door=!q?0:q.parked?phase(q.mark,1.913,2.348)*(1-phase(q.mark,2.625,3.018)):
      q.out?phase(q.t,0,q.s>0?.136:.193)*(1-phase(q.t,.237,.43)):
      phase(q.t-q.walk,.253,.457)*(1-phase(q.t-q.walk,.609,.846))
    const reach=(q?.s||0)*door
    const pitch=.117+load+clamp(.279*hit,-.091,.259)+.084*door+.011*sin(1.72*t)
    const tilt=clamp(lean+.205*side,-.217,.267)-(reach>0?.307:.154)*reach
    fit(f,c,w,door,q,pitch,tilt,.126*rack-.08*reach,
      aim+.482*reach+.023*sin(1.32*t),.332*nod+.109*door+.014*cos(1.93*t))
    // The seated draw borrows the actual hero's skin and joints. The
    // walking mesh stays hidden so it cannot cast a second street shadow.
    if(!hero.mesh.visible) {
      if(!skin) {
        const m=hero.mesh
        skin=new THREE.SkinnedMesh(gloves(m.geometry,f.l),m.material)
        skin.name='At the wheel'
        skin.bind(m.skeleton,m.bindMatrix)
        skin.boundingSphere=m.boundingSphere
      }
      if(!skin.parent) {
        c.body.add(skin)
        skin.material.userData.expression?.follow({mesh:skin,figure:f})
      }
      c.pilot.visible=false
    }
  }
}
