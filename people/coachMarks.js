import * as THREE from 'three'
import { closedDoor } from './coachDoors.js'

// A creased edge, a dark centre and a few thin slivers of exposed nickel.
// Each concentric band uses the same irregular perimeter, so the enamel
// chips meet the bright cuts instead of leaving detached dots on the door.
function impact(){
  const p=[],color=[],tri=[],count=33,bands=7
  let seed=17042
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296
  function vertex(x,y,z,grey,a){
    p.push(x,y,z)
    color.push(grey*.84,grey*.934,grey,a)
  }
  vertex(0,0,0,.001,1)
  for(let i=0;i<count;i++){
    const angle=(i+.38*rand())*Math.PI*2/count,x=Math.cos(angle),y=Math.sin(angle)
    const lip=.00667+.00038*Math.sin(angle*3)+.00072*rand()
    const rim=lip+.0011+.00385*rand()**3
    const shine=.018+.119*(1-y)*(.24+.71*rand())
    const chip=rim+.00051+.0027*rand()**5
    vertex(x*lip*.81,y*lip*.81,.00014,.0021,1)
    vertex(x*lip,y*lip,.00066,.009+.012*(1+y),1)
    vertex(x*(lip+.00067),y*(lip+.00067),.0009,shine,.99)
    vertex(x*rim,y*rim,.00108,shine*.64,.91)
    vertex(x*chip,y*chip,.00069,.011+.06*rand()**2,.77)
    vertex(x*(chip+.00197),y*(chip+.00197),.00027,.004,.43)
    const ring=.017+.0064*rand()
    vertex(x*ring,y*ring,.0001,.007,0)
    const a=1+i*bands,b=1+((i+1)%count)*bands
    tri.push(0,a,b)
    for(let j=0;j<bands-1;j++)tri.push(a+j,a+j+1,b+j,b+j,a+j+1,b+j+1)
  }
  for(let i=0;i<12;i++){
    const angle=rand()*Math.PI*2,x=Math.cos(angle),y=Math.sin(angle),k=.013+.011*rand()**2
    const a=p.length/3
    const start=.0094+.0063*rand(),shine=.091+.19*rand()
    vertex(start*x,start*y,.0012,shine,.91)
    vertex((k+.003)*x,(k+.003)*y,.00054,.083,0)
    vertex((start-.001)*x-y*.00084,(start-.001)*y+x*.00084,.0012,.084,.78)
    tri.push(a,a+1,a+2)
  }
  const geo=new THREE.BufferGeometry()
  geo.setAttribute('position',new THREE.Float32BufferAttribute(p,3))
  geo.setAttribute('color',new THREE.Float32BufferAttribute(color,4))
  geo.setIndex(tri)
  return geo
}

export function coachMarks({scene,camera}){
  const count=64,marks=[]
  const local=new THREE.Matrix4(),basis=new THREE.Matrix4(),temp=new THREE.Matrix4()
  const x=new THREE.Vector3(),y=new THREE.Vector3(),z=new THREE.Vector3(),at=new THREE.Vector3()
  const scale=new THREE.Vector3()
  let batch=null,serial=0
  function setup(){
    const material=new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,
      polygonOffset:true,polygonOffsetFactor:-.58,polygonOffsetUnits:-1})
    batch=new THREE.InstancedMesh(impact(),material,count)
    batch.name='Nocturne • chipped lacquer'
    batch.frustumCulled=batch.visible=false
    batch.renderOrder=2
    batch.count=0
    scene.add(batch)
  }
  function frame(c,door){
    if(!c.body)return basis.makeRotationY(c.yaw??c.dir*Math.PI*.5).setPosition(c.position)
    const leaf=door?c.panels?.find(p=>p.side===door)?.leaf:null
    const node=leaf?.visible?leaf:c.body
    node.updateWorldMatrix(true,false)
    return basis.copy(node.matrixWorld)
  }
  function hit(contact,direction){
    if(!contact?.normal||!contact.vehicle)return
    const {vehicle:c,point,normal}=contact
    let door=contact.door||0
    if(!batch)setup()
    local.copy(frame(c,door)).invert()
    at.copy(point).applyMatrix4(local)
    door||=closedDoor(c,at,contact.variant)
    const previous=marks.find(m=>m.vehicle===c&&m.door===door&&m.center.distanceToSquared(at)<.014**2)
    if(previous)return previous
    z.copy(normal).transformDirection(local)
    x.copy(direction).transformDirection(local)
    const incidence=Math.abs(x.dot(z))
    x.addScaledVector(z,-x.dot(z))
    if(x.lengthSq()<.008){
      x.set(0,1,0)
      if(Math.abs(z.y)>.97)x.set(1,0,0)
      x.addScaledVector(z,-x.dot(z))
    }
    x.normalize()
    y.crossVectors(z,x)
    const size=.976+.133*Math.sin(++serial*2.73)
    const matrix=new THREE.Matrix4().makeBasis(x,y,z)
    matrix.scale(scale.set(size*(1+.526*(1-incidence)),size,1))
    matrix.multiply(temp.makeRotationZ(serial*2.391))
    matrix.setPosition(at.addScaledVector(z,.0018))
    if(marks.length===count)marks.shift()
    const mark={vehicle:c,door,matrix,center:at.clone()}
    marks.push(mark)
    return mark
  }
  // The hot reflection travels with the struck panel for a few frames.
  // Its transform survives an opened door or moving-to-parked handoff.
  function follow(mark,out){
    if(!marks.includes(mark)||mark.vehicle.root?.visible===false)return false
    out.set(0,0,.012).applyMatrix4(mark.matrix).applyMatrix4(frame(mark.vehicle,mark.door))
    return true
  }
  function update(){
    if(!batch||!marks.length)return
    batch.count=0
    for(const m of marks){
      const c=m.vehicle
      if(c.position.distanceToSquared(camera.position)>24**2||c.root?.visible===false)continue
      batch.setMatrixAt(batch.count++,frame(c,m.door).multiply(m.matrix))
    }
    batch.visible=batch.count>0
    if(batch.visible)batch.instanceMatrix.needsUpdate=true
  }
  function transfer(from,to){
    for(const m of marks)if(m.vehicle===from)m.vehicle=to
  }
  function retire(c){
    for(let i=marks.length-1;i>=0;i--)if(marks[i].vehicle===c)marks.splice(i,1)
    if(!marks.length&&batch){batch.visible=false;batch.count=0}
  }
  function reset(){
    marks.length=serial=0
    if(batch){batch.visible=false;batch.count=0}
  }
  function dispose(){
    reset()
    if(!batch)return
    batch.removeFromParent()
    batch.geometry.dispose()
    batch.material.dispose()
    batch.dispose()
    batch=null
  }
  // Let the initial scene compile see this vertex-alpha instanced
  // material. Nothing is submitted until a shot hits a coach.
  setup()
  return {hit,follow,update,transfer,retire,reset,dispose}
}
