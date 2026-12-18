import * as THREE from 'three'
import { clone as cloneSkinned } from 'three/addons/utils/SkeletonUtils.js'
import { abs, clamp, max, sin, smooth } from './form.js'
import { CabinForm, swatches } from './tramInteriorFinish.js'
import { woodwork, handrails } from './tramInteriorTrim.js'
import { signs, vestibules } from './tramInteriorService.js'
import { travelers } from './tramInteriorCast.js'
import { dressPassengers, seatedFace } from './tramPortraits.js'
import { reflections } from './tramInteriorGlass.js'

// Bake the light from the nearest dome and reading shade into the local
// colours. The moving coach never has to claim a city light from the street.
function lit(form) {
  const g=form.surface()
  const p=g.attributes.position.array,n=g.attributes.normal.array,c=g.attributes.color.array
  for(let i=0;i<p.length;i+=3){
    if(c[i]>1)continue
    const x=p[i],y=p[i+1],z=p[i+2],ax=abs(x),az=abs(z)
    const side=x<0?-1:1,end=z<0?-1:1
    const dx=-x,dy=2.922-y,dz=(az>3.26?4.087:az>1.225?2.451:0)*end-z
    const sx=.947*side-x,sy=2.601-y,sz=(az<2.044?1.2255:2.8595)*end-z
    const d=dx*dx+dy*dy+dz*dz,s=sx*sx+sy*sy+sz*sz
    const dot=max(0,(dx*n[i]+dy*n[i+1]+dz*n[i+2])/Math.sqrt(.04+d))
    const edge=max(0,(sx*n[i]+sy*n[i+1]+sz*n[i+2])/Math.sqrt(.01+s))
    const lamp=(.229+dot)/(.94+.72*d)+(.087+.57*edge)/(.337+2.419*s)
    const rim=.031*edge*edge*max(0,n[i+1])+.018*dot**6
    const shadow=(y<1.13?.61:.764)-.16*ax
    c[i]  =c[i]*(shadow+1.319*lamp)+rim
    c[i+1]=c[i+1]*(shadow+.869*lamp)+rim*.519
    c[i+2]=c[i+2]*(shadow+.514*lamp+.116)+rim*.217
  }
  return g
}

// The open car has one surface for its fittings and a single skeleton for
// everything that moves. All pivots are specified in the coach's rest pose.
export function createSaloon(ink,stopName,scene) {
  const fixed=new CabinForm(),f=new CabinForm(true)
  const bones=[],origins=[]
  function pivot(name,x,y,z,parent=-1) {
    const bone=new THREE.Bone()
    bone.name=name
    if(parent>=0) {
      const origin=origins[parent]
      bone.position.set(x-origin.x,y-origin.y,z-origin.z)
      bones[parent].add(bone)
    }
    origins.push(new THREE.Vector3(x,y,z))
    return bones.push(bone)-1
  }
  pivot('Coach',0,0,0)
  const rig={fixed,f,pivot,bones,portraits:[]}
  woodwork(fixed)
  const sway=handrails(rig)
  const open=vestibules(rig)
  const change=signs(rig,stopName)
  const peopleStart=f.triangles.length
  const visit=travelers(rig)

  const finish=swatches(ink)
  // Use the coach's own sampler. The skinned cast keeps its separate print.
  // Blue stores the walnut relief, green the tanned hide. Keep the procedural
  // swatch live until the sheet has decoded, including on slow connections.
  const stock=finish.coach.userData.clothPrint
  let retired=false
  const grain=new THREE.TextureLoader().load(new URL('./tramGrain.webp',import.meta.url).href,texture=>{
    if(!retired)stock.value=texture
  })
  grain.name='24 • American walnut veneer and leather'
  grain.wrapS=grain.wrapT=THREE.RepeatWrapping
  grain.anisotropy=4
  const carriage=new THREE.Mesh(lit(fixed),finish.coach)
  const company=new THREE.SkinnedMesh(lit(f),finish.passengers)
  company.name='24 • late service'
  company.add(bones[0])
  company.bind(new THREE.Skeleton(bones))
  company.traverse(node=>{if(node.isMesh)node.userData.cabinOccupant=true})
  const releasePortraits=dressPassengers(scene,ink,company,rig.portraits)
  // The camera is inside this car whenever it is drawn. Its outer shell,
  // including the cutaway passengers, is hidden by the transit controller.
  company.frustumCulled=false
  carriage.add(company)
  const glass=reflections(ink,carriage)

  // The street and boarding views share the same fitted portraits, suits,
  // gloves and newspaper. Only the bones are per coach. An index range
  // skips the closed car's doors and signs when seen through the windows.
  const coats=new THREE.BufferGeometry()
  for(const [key,value] of Object.entries(company.geometry.attributes))coats.setAttribute(key,value)
  let edition=-1
  function trimAtSill() {
    const {index,attributes}=company.geometry
    if(edition===index.version)return
    // The interior also contains legs, luggage and stand-in portraits.
    // Discard fully hidden triangles instead of skinning through the sill.
    edition=index.version
    const p=attributes.position,faces=[]
    for(let i=peopleStart;i<index.count;i+=3){
      const a=index.getX(i),b=index.getX(i+1),c=index.getX(i+2)
      if(a===b||b===c||c===a)continue
      if(Math.max(p.getY(a),p.getY(b),p.getY(c))>1.641)faces.push(a,b,c)
    }
    coats.setIndex(faces)
  }
  const outside=new Map()
  function expressions(coach,tram) {
    for(const head of coach.children)if(head.userData.seat!=null)
      seatedFace(head,tram.cabin?.seats[head.userData.seat])
  }
  function street(tram,time,near) {
    let copy=outside.get(tram)
    if(!near){
      if(copy)copy.visible=false
      return
    }
    // The atlas can finish decoding after a coach first passes the lens.
    // Switch at the same frame as the cloth loses its stand-in faces.
    if(!copy||copy.children.length!==company.children.length){
      trimAtSill()
      if(copy){copy.removeFromParent();copy.skeleton.dispose()}
      copy=cloneSkinned(company)
      copy.name='24 • street view'
      copy.traverse(node=>{if(node.isMesh)node.userData.cabinOccupant=true})
      copy.geometry=coats
      for(const face of copy.children)if(face.isSkinnedMesh)face.bind(copy.skeleton,copy.bindMatrix)
      tram.mesh.add(copy)
      outside.set(tram,copy)
    }
    copy.visible=true
    expressions(copy,tram)
    const run=tram.speed/7.57,x=tram.position.x
    visit(time,run,.031*run*sin(time*4.069),smooth((10-abs(x+24))*.152),tram.wait,x,tram,copy.skeleton.bones)
  }

  let last=null,previous=null,priorSpeed=0,swing=0,velocity=0
  function show(tram,time,destination,request) {
    const dt=time-last
    const cut=previous!==tram||dt<0||dt>.18
    const speed=tram.speed,run=speed/7.57
    // Leather straps lag the car under traction and swing forward under
    // braking. Cut the integrator when taking over from the exterior view.
    if(cut)swing=velocity=0
    else if(dt>0) {
      const acceleration=clamp((speed-priorSpeed)/dt,-4,2)
      const target=acceleration*.072+run*.009*sin(5.34*time)
      const steps=Math.ceil(dt*60),h=dt/steps
      for(let i=0;i<steps;i++){
        velocity+=h*(39*(target-swing)-4.31*velocity)
        swing+=h*velocity
      }
    }
    previous=tram
    priorSpeed=speed
    last=time
    const wait=tram.wait
    expressions(company,tram)
    open(smooth((2.66-wait)/.475)*smooth(wait/.55))
    change(time,destination,wait>0,request,cut)
    sway(time,run,swing)
    visit(time,run,swing,smooth((10-abs(tram.position.x+24))*.152),wait,tram.position.x,tram)
    glass.update(tram.position.x,time)
  }

  function release() {
    retired=true
    for(const copy of outside.values()){copy.removeFromParent();copy.skeleton.dispose()}
    outside.clear()
    coats.dispose()
    grain.dispose()
    releasePortraits()
    const edition=company.getObjectByName('Line 24 • Evening Star')
    if(edition){
      edition.material.map.dispose()
      edition.material.dispose()
      edition.geometry.dispose()
    }
    carriage.geometry.dispose()
    company.geometry.dispose()
    company.skeleton.dispose()
    glass.dispose()
    finish.dispose()
  }
  return {carriage,show,release,street}
}
