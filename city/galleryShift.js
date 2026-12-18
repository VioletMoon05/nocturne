import * as THREE from 'three'
import { sin, cos, TAU } from './draft.js'

// The gallery windows are a few storeys above a passing car. Keep the
// gestures legible against the lit plaster, even through two sets of bars.
// Each short flight of bays has a different inside and outside arc length.
function aisle(frames,width,side) {
  const rail=[]
  let length=0
  for(let i=0;i<frames.length;i+=2){
    const {p,nx,nz}=frames[i]
    const [x,y,z]=p(side*(width-.691),.237)
    const a=rail.at(-1)
    if(a)length+=Math.hypot(x-a.x,y-a.y,z-a.z)
    rail.push({x,y,z,nx,nz,length})
  }
  return {rail,length}
}

const hat=0x131429, midnight=0x19192a, leather=0x593136
const ivory=0xe3b17b, straw=0x9f6041, hair=0x321c29
const wardrobe=[
  [0x1e2439,0xd29567,0x98313d],
  [0x582339,0x99533e,0xe5a65c],
  [0x293840,0xa46050,0x986147],
  [0x163538,0xb56c57,0xcf8b5c],
]

export function galleryShift(ctx){
  const lanes=[]
  // One instanced primitive for the entire shift. Full-sized wardrobe
  // assets are reserved for the people who share the street with us.
  const stock=new THREE.CylinderGeometry(.914,1,1,7)
  const color=new Float32Array(stock.attributes.position.count*3)
  for(let i=0;i<color.length;i+=3){
    const k=.78+.21*stock.attributes.normal.getY(i/3)+.12*stock.attributes.normal.getZ(i/3)
    color[i]=k;color[i+1]=k;color[i+2]=k
  }
  stock.setAttribute('color',new THREE.BufferAttribute(color,3))
  const shape=new THREE.InstancedMesh(stock,ctx.materials.dark,9*24)
  shape.name='Star Avenue • late shift'
  shape.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
  shape.boundingSphere=new THREE.Sphere(new THREE.Vector3(65,19,24),34)
  shape.count=0
  ctx.scene.add(shape)
  ctx.reflectionLimits.push({mesh:shape,x:65,z:24,range:83})
  const m=new THREE.Matrix4(),ink=new THREE.Color()
  shape.setColorAt(0,ink)
  shape.instanceColor.setUsage(THREE.DynamicDrawUsage)
  let x,y,z,scale,right,forward,slot
  function piece(u,h,v,w,height,r,c,tilt=0){
    const s=sin(tilt),t=cos(tilt)
    w*=scale;height*=scale;r*=scale
    m.set(
      right*w,forward*s*height,forward*t*r,x+(right*u+forward*v)*scale,
      0,t*height,-s*r,y+h*scale,
      -forward*w,right*s*height,right*t*r,z+(right*v-forward*u)*scale,
      0,0,0,1)
    shape.setMatrixAt(slot,m)
    shape.setColorAt(slot++,ink.setHex(c))
  }
  function limb(u,top,start,low,end,width,c){
    piece(u,(top+low)*.5,(start+end)*.5,width,Math.hypot(top-low,start-end)+.024,
      width,c,Math.atan2(start-end,top-low))
  }
  function walk(style,steps) {
    const [coat,skin,scarf]=wardrobe[style]
    const skirt=style===1||style===3
    const phase=steps-Math.floor(steps)
    const arm=cos(TAU*phase)
    const waist=.887-.026*cos(TAU*2*phase)
    const shoulder=waist+.552
    piece(0,waist+.341,0,.203,.462,.151,coat,.061)
    piece(0,waist+.458,.021,.217,.214,.142,coat)
    piece(0,waist+.052,0,.197,.224,.161,coat)
    if(skirt)piece(0,waist-.119,-.012,.238,.521,.184,coat,.036)
    piece(0,shoulder+.026,.037,.129,.081,.132,scarf)
    piece(0,shoulder+.107,.041,.072,.143,.075,skin)
    piece(0,shoulder+.224,.044,.113,.226,.128,skin)
    piece(0,shoulder+.246,-.012,.122,.192,.093,hair)
    piece(0,shoulder+.218,.171,.029,.049,.037,skin,.37)
    const brim=skirt?.159:.214
    piece(0,shoulder+.308,.05,brim,.032,brim+.012,style===3?straw:hat,-.119)
    piece(0,shoulder+.366,.046,.134,.124,.142,style===3?straw:hat,-.119)
    piece(0,shoulder+.34,.05,.135,.027,.145,skirt?scarf:leather,-.119)
    for(let sign=-1;sign<=1;sign+=2){
      const t=sign===1?phase:(phase+.5)%1
      const swing=t>.5?2*t-1:0
      // The planted shoe moves backwards exactly as far as the body
      // travels. The free one clears the floor before passing the knee.
      const foot=.334*(swing?-cos(Math.PI*swing):1-4*t)
      const ankle=.068+.132*sin(Math.PI*swing)
      const rise=waist-ankle,span=Math.hypot(rise,foot)
      const flex=Math.sqrt(Math.max(0,.451**2-.25*span*span))/span
      const knee=.5*(waist+ankle)+flex*foot,bend=.5*foot+flex*rise
      const u=sign*.1
      if(!skirt)limb(u,waist,0,knee,bend,.093,midnight)
      limb(u,knee,bend,ankle,foot,.066,midnight)
      piece(u,ankle-.029,foot+.061,.069,.078,.132,hat)
      const load=sign===1&&style===0
      const sway=-arm*sign*(load?.046:.176)
      const elbow=sway*.67-.072,hand=sway+.063
      const level=shoulder-.603+.061*arm*arm
      limb(u*2,shoulder-.043,.021,shoulder-.337,elbow,.08,coat)
      limb(u*2,shoulder-.337,elbow,level,hand,.062,coat)
      piece(u*2,level-.019,hand,.052,.124,.059,skin)
      if(load)piece(.243,level-.233,hand,.073,.319,.227,leather)
    }
    if(style===2)piece(.029,shoulder-.133,.149,.03,.196,.014,ivory,.082)
  }

  ctx.updates.push((dt,time=0)=>{
    const eye=ctx.camera.position
    shape.visible=(eye.x-65)**2+(eye.y-19)**2+(eye.z-24)**2<122**2
    if(!shape.visible)return
    slot=0
    for(const {rail,length,traffic,dir,speed} of lanes){
      for(const [offset,style,height] of traffic){
        const travel=offset*length+time*speed
        let s=travel%length
        if(dir<0)s=length-s
        // Wrap well inside the solid masonry of the two end portals.
        if(s<.487||s>length-.487)continue
        let j=1
        while(j<rail.length-1&&s>rail[j].length)j++
        const a=rail[j-1],b=rail[j],t=(s-a.length)/(b.length-a.length),q=1-t
        x=a.x*q+b.x*t;y=a.y*q+b.y*t;z=a.z*q+b.z*t
        const dx=a.nz*q+b.nz*t,dz=-a.nx*q-b.nx*t
        const k=dir/Math.hypot(dx,dz)
        forward=k*dx;right=k*dz;scale=height
        walk(style,travel/(height*1.336))
      }
    }
    shape.count=slot
    if(slot){
      shape.instanceMatrix.needsUpdate=true
      shape.instanceColor.needsUpdate=true
    }
  })
  return (frames,width,work)=>{
    const lane=(side,speed,traffic)=>lanes.push({...aisle(frames,width,side),traffic,dir:side,speed})
    if(work){
      lane(1,1.373,[[.183,2,.969],[.626,0,1.017]])
      lane(-1,1.208,[[.718,3,.919]])
    }else{
      lane(1,1.163,[[.108,1,.945],[.171,0,1.004],[.47,2,1.024],[.763,3,.946]])
      lane(-1,1.329,[[.344,3,.96],[.817,0,.987]])
    }
  }
}
