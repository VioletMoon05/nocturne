import * as THREE from 'three'
import { WALK } from './navigation.js'

const {sin,cos,max,min,exp,hypot}=Math
const up=new THREE.Vector3(0,1,0)
const work=new THREE.Vector3(),orient=new THREE.Quaternion()
export const lampTargets=new WeakMap()

// Restore the rest state between impacts before applying the rotation. Street
// names are on a separate, shared enamel sheet, with world-space vertices.
function lettering(group,x,z) {
  const pieces=[]
  for(const object of group.children){
    const {position,normal}=object.geometry.attributes
    const indices=[],rest=[],normals=[]
    for(let i=0;i<position.count;i++){
      const dx=position.getX(i)-x,dz=position.getZ(i)-z
      if(Math.abs(dx)>.72||Math.abs(dz)>.72)continue
      indices.push(i)
      rest.push(dx,position.getY(i)-WALK,dz)
      normals.push(normal.getX(i),normal.getY(i),normal.getZ(i))
    }
    if(indices.length)pieces.push({position,normal,indices,rest,normals})
  }
  return q=>{
    for(const {position,normal,indices,rest,normals} of pieces){
      for(let j=0;j<indices.length;j++){
        const index=indices[j]
        work.fromArray(rest,j*3).applyQuaternion(q)
        position.setXYZ(index,x+work.x,WALK+work.y,z+work.z)
        work.fromArray(normals,j*3).applyQuaternion(q)
        normal.setXYZ(index,work.x,work.y,work.z)
      }
      position.needsUpdate=normal.needsUpdate=true
    }
  }
}

// The original foot is anchored in the paving. Let the iron take a small
// permanent set after a hard blow. The rest is the first bending mode of
// the shaft, resolved analytically so its character survives slow frames.
function oscillator(w,k) {
  let rest=0,d=0,v=0
  return {
    strike(set,speed) {
      rest+=set
      d-=set
      v+=speed
    },
    advance(t,end) {
      if(end){d=v=0;return rest}
      const a=exp(-k*t),c=cos(w*t),s=sin(w*t)
      const old=d
      d=a*(old*c+(v+k*old)*s/w)
      v=a*(v*c-((w*w+k*k)*old+k*v)*s/w)
      return rest+d
    }
  }
}
function fitting(batch,i,bulbs,letters) {
  const [x,z]=batch.sites[i]
  const matrix=batch.sitesM[i],original=matrix.clone()
  const lamp=!!bulbs,head=lamp&&bulbs[i]
  const resting=lamp&&new THREE.Vector3().copy(head.source)
  const text=lamp?null:lettering(letters,x,z)
  const north=oscillator(lamp?11.78:16.94,lamp?3.27:3.92)
  const east=oscillator(lamp?12.11:17.43,lamp?3.36:4.18)
  let xSet=0,zSet=0,age=0,stress=0,light=1
  function strike({power,nx,nz,tangent=0,impulse=0}) {
    const drag=Math.max(-1,Math.min(1,tangent*.174))
    const pull=drag*min(.57,Math.abs(tangent)*.147/(power+.47))
    const scale=1/Math.sqrt(1+pull*pull)
    const dx=(-nx+pull*nz)*scale,dz=(-nz-pull*nx)*scale
    const load=min(1.08,(power+.085*Math.abs(tangent)+min(power,impulse/1320)*.19)/13.6)
    const yieldAngle=(lamp?.068:.092)*max(0,load-.185)**1.27
    const nextX=xSet+yieldAngle*dx,nextZ=zSet+yieldAngle*dz
    const factor=min(1,(lamp?.081:.105)/max(.001,hypot(nextX,nextZ)))
    const kick=(lamp?.84:1.31)*Math.sqrt(load)
    east.strike(nextX*factor-xSet,kick*dx)
    north.strike(nextZ*factor-zSet,kick*dz)
    xSet=nextX*factor;zSet=nextZ*factor
    age=0
    stress=load
  }
  function updateLight(value,reset){
    const {source,flare}=head
    if(reset)work.copy(resting)
    else work.set(0,4.634,.966).applyMatrix4(matrix)
    const {x,y,z}=work
    source.x=x;source.y=y;source.z=z
    source.strength=1.63*value
    if(flare){
      flare.x=x;flare.y=y;flare.z=z
      flare.opacity=.57*value
    }
    light=value
  }
  function apply(dt,reset=false){
    age+=dt
    const end=age>1.94
    if(reset){
      matrix.copy(original)
      orient.identity()
    }else{
      const a=east.advance(dt,end),b=north.advance(dt,end)
      const theta=hypot(a,b)
      const ratio=theta>.000001?Math.tan(min(theta,lamp?.142:.163))/theta:1
      orient.setFromUnitVectors(up,work.set(a*ratio,1,b*ratio).normalize())
      matrix.makeRotationFromQuaternion(orient)
      matrix.multiply(original).setPosition(x,WALK,z)
    }
    if(text)text(orient)
    if(lamp){
      // The socket shudders. Preserve ambient spill from the baked print.
      const drop=!end&&!reset&&stress>.31&&(
        (age>.061&&age<.117)||(age>.183&&age<.26)||(stress>.67&&age>.388&&age<.436))
      const target=drop?.055:1
      updateLight(reset||end?1:light+(target-light)*(1-exp(-(drop?66:20)*dt)),reset)
    }
    // select() stores only a sorted prefix of the instances near the camera.
    // If it changes after this update, its source matrices are already current.
    const j=batch.order.indexOf(i)
    if(j!==-1){
      for(const {mesh} of batch.instances){
        mesh.setMatrixAt(j,matrix)
        mesh.instanceMatrix.needsUpdate=true
      }
    }
    return end
  }
  return {strike,apply}
}
export function hangLights(ctx,lamps,signals,heads,letters) {
  if(!ctx.furniture)return
  const bent=new Map(),live=new Set()
  // The bulbs are a separate draw from the curled iron cages. Never edit
  // the shared site matrix: the rest of the post stays visible and bent.
  const bulbs=lamps.instances.find(({mesh})=>mesh.material===ctx.materials.lamp)?.mesh
  const lenses=signals.instances.find(({mesh})=>mesh.material===ctx.materials.lamp)?.mesh
  const dark=new Set()
  const failed=new Set()
  const hidden=new THREE.Matrix4().makeTranslation(0,-9000,0)
  function cover(batch,mesh,index,restore=false){
    const slot=batch.order.indexOf(index)
    if(slot<0||!mesh||!restore&&mesh.instanceMatrix.array[16*slot+13]===-9000)return
    mesh.setMatrixAt(slot,restore?batch.sitesM[index]:hidden)
    mesh.instanceMatrix.needsUpdate=true
  }
  function suppress(){
    for(const index of failed)cover(signals,lenses,index)
    for(const index of dark){
      const {source,flare}=heads[index]
      source.strength=0
      if(flare)flare.opacity=0
      cover(lamps,bulbs,index)
    }
  }
  function mend(){
    for(const index of failed)cover(signals,lenses,index,true)
    failed.clear()
    for(const index of dark){
      const {source,flare}=heads[index]
      source.strength=1.63
      if(flare)flare.opacity=.57
      cover(lamps,bulbs,index,true)
    }
    dark.clear()
  }
  const signal=lenses&&{frames:signals.sitesM,failed,breakAt(index){
    failed.add(index)
    cover(signals,lenses,index)
  }}
  lampTargets.set(ctx.scene,{heads,sites:lamps.sites,signal,dark,mend,breakAt(index){
    dark.add(index)
    suppress()
  }})
  function match(batch,hit,bound,lamps){
    for(let i=0;i<batch.sites.length;i++){
      const [x,z]=batch.sites[i]
      if(Math.abs(x-hit.x)>bound||Math.abs(z-hit.z)>bound)continue
      if((x-hit.x)**2+(z-hit.z)**2>bound*bound)continue
      const key=batch.sitesM[i]
      let stem=bent.get(key)
      if(!stem){
        stem=fitting(batch,i,lamps?heads:null,letters)
        bent.set(key,stem)
      }
      stem.strike(hit)
      live.add(stem)
      return lamps?'lamp':'signal'
    }
  }
  ctx.furniture.push({
    strike(hit) {
      if(hit.kind!=='post')return
      return match(lamps,hit,.222,true)||match(signals,hit,.127,false)
    },
    reset(){
      mend()
      for(const obj of bent.values())obj.apply(0,true)
      bent.clear()
      live.clear()
    }
  })
  ctx.updates.push(dt=>{
    for(const obj of live)if(obj.apply(dt))live.delete(obj)
    if(dark.size||failed.size)suppress()
  })
}
