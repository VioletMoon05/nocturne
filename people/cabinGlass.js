
import * as THREE from 'three'
import { closedDoor } from './coachDoors.js'

// Clear safety glass around a small star. Each spoke forks, narrows and
// picks up pale street light on only one of its two edges.
function fracture(){
  const pos=[],color=[]
  let seed=7633
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296
  function triangle(a,b,c,k) {
    for(const v of [a,b,c]){
      pos.push(v[0],v[1],0)
      color.push(k*.83,k*.94,k)
    }
  }
  function crack(a,b,w,k) {
    const dx=a[0]-b[0],dy=a[1]-b[1],s=w/Math.max(.001,Math.hypot(dx,dy))
    triangle([a[0]+dy*s,a[1]-dx*s],[a[0]-dy*s,a[1]+dx*s],b,k)
  }
  const xy=(r,a)=>[r*Math.cos(a),r*Math.sin(a)]
  for(let i=0;i<11;i++){
    const a=i*.5712+.18*random(),l=.037+.059*random()
    const core=xy(.007,a),joint=xy(l*.42,a+.11)
    crack(core,joint,.00178,.48+random()*.5)
    crack(joint,xy(l,a-.14*random()),.00082,.61)
    if(i%2)crack(joint,xy(l*.86,a+.33),.00064,.83)
    crack(joint,xy(l*.38,a+.46),.00059,.37)
    triangle([0,0],core,xy(.009,a+.627),.07+.26*random())
  }
  const shape=new THREE.BufferGeometry()
  shape.setAttribute('position',new THREE.Float32BufferAttribute(pos,3))
  shape.setAttribute('color',new THREE.Float32BufferAttribute(color,3))
  return shape
}

export function cabinGlass({scene,sound}) {
  const capacity=48
  function batch(geometry,count,name) {
    const m=new THREE.InstancedMesh(geometry,new THREE.MeshBasicMaterial({
      vertexColors:true,side:THREE.DoubleSide,transparent:true,opacity:.76,depthWrite:false,forceSinglePass:true
    }),count)
    m.name=name
    m.renderOrder=3
    m.count=0
    m.frustumCulled=false
    m.visible=false
    scene.add(m)
    return m
  }
  const shard=new THREE.BufferGeometry()
  shard.setAttribute('position',new THREE.Float32BufferAttribute([-.009,0,0,.001,.028,.004,.007,-.009,.002],3))
  shard.setAttribute('color',new THREE.Float32BufferAttribute([.39,.52,.71,1.72,1.64,1.58,.68,.81,.83],3))
  const cracks=batch(fracture(),capacity,'Pierced glazing')
  const flecks=batch(shard,112,'Falling safety glass')
  const marks=[],chips=[]
  const frame=new THREE.Matrix4(),local=new THREE.Matrix4()
  const axis=new THREE.Vector3(0,0,1),normal=new THREE.Vector3(),rot=new THREE.Quaternion()
  const x=new THREE.Vector3(),v=new THREE.Vector3(),angle=new THREE.Euler()
  function matrix(c,side) {
    if(!c.body)return frame.makeRotationY(c.yaw??c.dir*Math.PI*.5).setPosition(c.position)
    c.body.updateWorldMatrix(true,false)
    const door=side?c.panels.find(d=>d.side===side):null
    if(door?.leaf?.visible){
      door.leaf.updateWorldMatrix(false,false)
      return frame.copy(door.leaf.matrixWorld)
    }
    return frame.copy(c.body.matrixWorld)
  }
  function breakPane({vehicle:c,variant,normal:n,point:p,door},direction) {
    local.copy(matrix(c,door)).invert()
    x.copy(p).applyMatrix4(local)
    door||=closedDoor(c,x,variant,true)
    normal.copy(n).transformDirection(local)
    if(normal.dot(x)<0)normal.negate()
    x.addScaledVector(normal,.002)
    // A repeated shot through the same hole does not break the pane twice.
    if(marks.some(m=>m.vehicle===c&&m.center.distanceToSquared(x)<.024**2))return false
    rot.setFromUnitVectors(axis,normal)
    angle.set(0,0,marks.length*2.173)
    const mark=new THREE.Matrix4().makeRotationFromQuaternion(rot)
      .multiply(local.makeRotationFromEuler(angle)).setPosition(x)
    marks.push({vehicle:c,door,center:x.clone(),mark})
    if(marks.length>capacity)marks.shift()
    for(let i=0;i<14;i++) {
      const a=i*2.399
      v.set(Math.cos(a)*1.24,Math.sin(a)*1.87+.357,Math.sin(a*.67)*1.21)
      v.addScaledVector(direction,.69+.32*Math.cos(a))
      v.x+=c.vx??(c.dir||0)*(c.speed||0)
      v.z+=c.vz||0
      chips.push({p:p.clone(),v:v.clone(),age:0,seed:a})
    }
    if(chips.length>112)chips.splice(0,chips.length-112)
    sound?.play?.('cabinGlass',p.x,p.y,p.z,.83)
    return true
  }
  function adopt(from,to){
    for(const m of marks)if(m.vehicle===from)m.vehicle=to
  }
  function retire(c){
    for(let i=marks.length-1;i>=0;i--)if(marks[i].vehicle===c)marks.splice(i,1)
  }
  function update(dt,eye) {
    cracks.count=0
    for(const m of marks) {
      if(m.vehicle.position.distanceToSquared(eye)>28*28)continue
      cracks.setMatrixAt(cracks.count++,matrix(m.vehicle,m.door).multiply(m.mark))
    }
    flecks.count=0
    for(let i=chips.length-1;i>=0;i--) {
      const q=chips[i]
      q.age+=dt
      q.v.y-=dt*9.81
      q.p.addScaledVector(q.v,dt)
      if(q.age>.596||q.p.y<.05){chips.splice(i,1);continue}
      angle.set(q.seed+q.age*19,q.seed*.45+q.age*11,q.age*23)
      local.makeRotationFromEuler(angle).setPosition(q.p)
      local.scale(v.setScalar(Math.min(1,(.596-q.age)*6)))
      flecks.setMatrixAt(flecks.count++,local)
    }
    for(const m of [cracks,flecks]){
      m.visible=m.count>0
      if(m.visible)m.instanceMatrix.needsUpdate=true
    }
  }
  function reset(){
    marks.length=chips.length=0
    cracks.visible=flecks.visible=false
  }
  function dispose(){
    for(const m of [cracks,flecks]){
      m.removeFromParent()
      m.geometry.dispose()
      m.material.dispose()
      m.dispose()
    }
  }
  return {breakPane,adopt,retire,update,reset,dispose}
}
