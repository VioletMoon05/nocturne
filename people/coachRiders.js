import * as THREE from 'three'
import { Form } from './form.js'
import { occupant, farePortrait, fares } from './towncar.js'
import { faces, suits, faceOf, suitOf, distantFare, fareNumber } from './coachWardrobe.js'
import { carSeats, driverPortrait, fareLook, seatPose, headMark } from './seating.js'
import { roadPortraits, seatedFace } from './tramPortraits.js'

// One static wardrobe for the whole street. Only the matrices and the
// selection change. Keep these faces out of the wet bodywork material.
export function coachRiders(scene,cloth,pilots){
  const shapes=pilots
  function keep(draw){
    const f=new Form()
    draw(f)
    return shapes.push(f.surface())-1
  }
  const heads=faces.map((_,i)=>keep(f=>farePortrait(f,i)))
  const coats=[0,1,2,4].map(v=>keep(f=>occupant(f,v,.329,-.047,false,0,false)))
  const bodies={}
  for(const [v,{x,z}] of Object.entries(fares)){
    bodies[v]=suits.map((_,i)=>keep(f=>occupant(f,3,x,z,false,i)))
  }
  const far=Array.from({length:73},(_,i)=>keep(f=>distantFare(f,i)))
  let capacity=16,shown=0,used=0
  const ids=[]
  const mesh=new THREE.BatchedMesh(capacity,
    shapes.reduce((n,g)=>n+g.attributes.position.count,0),
    shapes.reduce((n,g)=>n+g.index.count,0),cloth)
  mesh.name='Motorists and fares'
  mesh.userData.cabinOccupant=true
  // The street already culled these opaque passengers with their cars.
  mesh.frustumCulled=mesh.perObjectFrustumCulled=mesh.sortObjects=false
  for(const g of shapes){mesh.addGeometry(g);g.dispose()}
  shapes.length=0
  scene.add(mesh)
  const at=new THREE.Matrix4()
  function place(index,matrix){
    const i=used++
    if(i===capacity)mesh.setInstanceCount(capacity*=2)
    if(i===ids.length){
      ids.push(index)
      mesh.addInstance(index)
    }else{
      if(i>=shown)mesh.setVisibleAt(i,true)
      if(ids[i]!==index){mesh.setGeometryIdAt(i,index);ids[i]=index}
    }
    mesh.setMatrixAt(i,matrix)
  }
  const portraits=roadPortraits(scene),facesInUse=[]
  let drawn=0
  const torso=new THREE.Matrix4(),offset=new THREE.Matrix4(),rotation=new THREE.Euler()
  function fit(v,c,matrix,idx,uniform,id,time){
    const portrait=portraits[id]??portraits[id===8?0:4]
    const pose=seatPose(c,idx)
    if(!portrait||pose?.removed)return false
    const {x,z,eye}=carSeats[v][idx]
    const seed=c.registration*1.635+idx*2.73
    const breath=Math.sin(time*1.953+seed),turn=Math.sin(time*.946+seed)
    const fall=pose?.fall||0,guard=pose?.guard||0,side=pose?.side||1
    const sway=(c.turn||0)*.061*(1-fall)
    // Keep a driver's wrists on the rim at rest. They drop with the
    // shoulders on impact while a fare folds away from the near window.
    const hinge=idx?.793:.986
    const bend=guard*(idx?.273:.306)+fall*(idx?.83:.52)
    const lean=side*(guard*.119+fall*(idx?.27:.378))
    rotation.set(bend,0,lean+sway)
    torso.makeRotationFromEuler(rotation).setPosition(x,hinge,z)
      .multiply(offset.makeTranslation(-x,-hinge,-z)).premultiply(matrix)
    place(uniform,torso)
    let face=facesInUse[drawn]
    if(!face){
      face=new THREE.Mesh(portrait.geometry,portrait.material)
      face.name='Night service • motorist'
      face.userData.cabinOccupant=true
      face.matrixAutoUpdate=face.frustumCulled=false
      scene.add(face)
      facesInUse.push(face)
    }
    face.geometry=portrait.geometry
    seatedFace(face,pose,portrait.material)
    face.visible=true
    drawn++
    const glance=idx?(.351*turn-.21):(.143*turn+.83*(c.turn||0))
    const yaw=(1-fall)*glance+.184*side*fall+.267*guard*side
    const pitch=(.025*breath+.034*idx)*(1-fall)+.262*guard+.783*fall
    rotation.set(pitch,yaw,.036*breath*(1-fall)+side*.137*fall,'YXZ')
    face.matrix.makeRotationFromEuler(rotation).setPosition(x,eye-.154,z)
    if(pose&&!pose.down)headMark(pose).set(0,.154,0).applyMatrix4(face.matrix)
      .applyMatrix4(torso).applyMatrix4(offset.copy(matrix).invert())
    face.matrix.multiply(portrait.rest).premultiply(torso)
    face.matrixWorldNeedsUpdate=true
    return true
  }
  function show(v,c,matrix,close,time=0){
    if(close&&!c.police){
      const showPilot=!c.root||(!c.handoff&&(c.occupied||c.cabin?.disabled))
      if(showPilot&&fit(v,c,matrix,0,coats[v],driverPortrait[v],time)){
        if(c.pilot)c.pilot.visible=false
      }else if(!c.root)place(v,matrix)
    }
    if(close&&c.root)return
    const seat=fares[v]
    if(!seat)return
    const n=fareNumber(v,c.registration)
    if(close&&fit(v,c,matrix,1,bodies[v][suitOf(n)],fareLook[faceOf(n)],time))return
    if(!close&&seatPose(c,1)?.down)return
    if(close)place(bodies[v][suitOf(n)],matrix)
    at.makeTranslation(seat.x,0,seat.z).premultiply(matrix)
    place(close?heads[faceOf(n)]:far[n],at)
  }
  function finish(){
    for(let i=drawn;i<facesInUse.length;i++)facesInUse[i].visible=false
    drawn=0
    for(let i=used;i<shown;i++)mesh.setVisibleAt(i,false)
    mesh.visible=used!==0
    shown=used
    used=0
  }
  function dispose(){
    for(const face of facesInUse)face.removeFromParent()
    mesh.removeFromParent()
    mesh.dispose()
  }
  return {show,finish,dispose}
}
