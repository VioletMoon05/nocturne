import * as THREE from 'three'
import { embark } from './board.js'
import { wheel } from './vesper.js'
import { hand, bend, step } from './gesture.js'
import { sin,cos,clamp } from './form.js'

const grip=new THREE.Vector3(), d=new THREE.Vector3(), aim=new THREE.Vector3(), pole=new THREE.Vector3()
const axis=new THREE.Vector3(0,-sin(wheel.tilt),cos(wheel.tilt))
const tangent=new THREE.Vector3(),back=new THREE.Vector3()
const sides=[-1,1]

// Work in the launch frame. Wind and anticipation turn the head, while
// both arms solve against points on the actual moving wooden rim.
export function atHelm(f,turn,throttle,steering,speed,t) {
  const {b,r,l}=f
  const lean=steering*clamp(speed/11)
  const drive=clamp(speed/15)
  const breath=.007*sin(t*1.42)+.003*cos(t*2.11)
  f.body.abs.identity()
  f.body.at.set(0,0,0)
  bend(b.Root)
  b.Hips.node.position.set(-.212,.357+breath*.37,-1.145)
  bend(b.Hips,-.058,-.096,.015)
  bend(b.Waist,.088+.028*throttle,-.093*steering,.039+.037*lean)
  bend(b.Chest,.106+.025*drive+breath,-.043*steering+.04,.044*lean)
  bend(b.Back,-.043+breath,.025,.028*lean)
  bend(b.Neck,-.091,-.142*steering-.044,-.033)
  bend(b.Head,-.049-.032*drive+.012*sin(t*1.21),-.31*steering-.211+.044*sin(.78*t),-.019-.026*lean)
  for(const s of sides) {
    const k=s<0?'R':'L'
    bend(b['Thigh'+k],-1.55+.068*s,.102*s,.037*s)
    bend(b['Shin'+k],1.069-.105*s)
    bend(b['Shoe'+k],.486,.061*s)
    bend(b['Toe'+k])
    bend(b['Quarter'+k],-1.523+.087*s,.102*s,.083*s)
    bend(b['Tail'+k],-.79,-.11*s,.106*s)
    const arm=s<0?r:l
    bend(arm.clavicle,.009,-s*.13,s*.047)
    const a=turn+(s>0?.664:Math.PI-.129)
    d.set(cos(a),sin(a)*cos(wheel.tilt),sin(a)*sin(wheel.tilt))
    // Tangent and radius both follow the wheel. The near row of
    // knuckles closes around the rim and the thumb opposes from behind.
    tangent.crossVectors(axis,d).multiplyScalar(-s)
    grip.set(wheel.x,wheel.y,wheel.z)
      .addScaledVector(d,wheel.r+.0401).addScaledVector(axis,.0085)
    aim.copy(axis).addScaledVector(d,-.127).addScaledVector(tangent,-.192).normalize()
    back.copy(d).addScaledVector(tangent,.509)
    pole.set(s*.328,-1.322,-.24)
    hand(arm,grip,aim,back,pole,.868,true,.137*s)
    arm.finger.node.quaternion.setFromAxisAngle(arm.curlAxis,1.021)
    step(arm.finger)
    if(arm.thumb)bend(arm.thumb,-.631,-s*.448,-s*.955)
  }
}

function legacy(a,turn) {
  const {rig,bones}=a
  bones[rig.hip].position.set(-.279,.352,-1.203)
  bones[rig.hip].rotation.set(-.033,-.06,0)
  bones[rig.chest].rotation.set(.126,.074,.036)
  bones[rig.head].rotation.set(-.077,-.067-turn*.62,-.033)
  for(const s of sides){
    const leg=rig.legs[s]
    bones[leg.hip].rotation.set(-1.54,.083*s,.04*s)
    bones[leg.knee].rotation.set(1.04,0,0)
    bones[leg.foot].rotation.set(.5,0,0)
    const arm=rig.arms[s]
    bones[arm.upper].rotation.set(-.58+.39*turn*s,.085*s,.19*s)
    bones[arm.lower].rotation.set(-1.19+.19*s,0,-.23*s)
    bones[arm.hinge].rotation.set(-.601,0,-.11*s)
  }
}

// The virtual eye sits behind the brow in the cockpit. Keep the sleeves,
// the hands and visible cloth, removing only the face, hat and collar.
function sleeves(old) {
  const geometry=new THREE.BufferGeometry(),indices=[]
  for(const [name,attr]of Object.entries(old.attributes))geometry.setAttribute(name,attr)
  const index=old.index.array,p=old.attributes.position
  for(let i=0;i<index.length;i+=3){
    let include=true
    for(let j=0;j<3;j++){
      const v=index[i+j], x=Math.abs(p.getX(v)), y=p.getY(v)
      const seam=y>1.26?.174:y>.95?.247:.315
      if(y>1.481||y>.867&&x<seam){include=false;break}
    }
    if(include)indices.push(index[i],index[i+1],index[i+2])
  }
  geometry.setIndex(indices)
  geometry.boundingSphere=old.boundingSphere?.clone()??null
  return geometry
}

export function createCaptain(hero) {
  let original=null,cropped=null
  const cull=hero.mesh.frustumCulled
  function end() {
    if(hero.mesh.geometry===cropped)hero.mesh.geometry=original
    hero.mesh.frustumCulled=cull
    hero.mesh.rotation.set(0,hero.mesh.rotation.y,0)
  }
  function seat(boat,t,inside) {
    const {turn,throttle,steer,speed,quaternion}=boat
    hero.mesh.quaternion.copy(quaternion)
    hero.mesh.visible=true
    hero.mesh.frustumCulled=boat.boarding?false:cull
    if(hero.figure) {
      atHelm(hero.figure,turn,throttle,steer,speed,t)
      if(boat.boarding)embark(hero.figure,boat,boat.step)
    } else legacy(hero,turn)
    if(inside&&hero.figure) {
      if(!original) {
        original=hero.mesh.geometry
        cropped=sleeves(original)
      }
      hero.mesh.geometry=cropped
    } else if(hero.mesh.geometry===cropped)hero.mesh.geometry=original
  }
  return {seat,end,dispose(){end();cropped?.dispose()}}
}
