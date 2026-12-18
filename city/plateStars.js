import * as THREE from 'three'

// A broken stress ring and a few forked cracks. Separate bright and dark
// edges pick up the glass against both a lit shop and an unlit lobby.
function fracture(){
  let seed=37376
  const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223|0)>>>0)/4294967296
  const pos=[],rgb=[]
  const point=(a,r)=>[Math.cos(a)*r,Math.sin(a)*r]
  const tri=(a,b,c,tint,opacity)=>{
    for(const [x,y] of [a,b,c]){
      pos.push(x,y,0)
      rgb.push(.69*tint,.87*tint,tint,opacity)
    }
  }
  function line(a,b,w,opacity){
    const x=b[0]-a[0],y=b[1]-a[1],k=w/Math.max(.001,Math.hypot(x,y))
    tri(a,b,[a[0]-k*y,a[1]+k*x],1.31,opacity)
    tri(a,b,[a[0]+k*y*.95,a[1]-k*x*.95],.019,opacity)
  }
  const circle=Array.from({length:19},(_,i)=>point(2*Math.PI*i/19,.113+.069*rnd()))
  for(let i=0;i<circle.length;i++){
    const a=circle[i],b=circle[(i+1)%circle.length]
    tri([0,0],a,b,.023,.65+.27*rnd())
    line(a,b,.046,.78)
    let last=a,h=2*Math.PI*i/19
    const n=3+Math.floor(rnd()*5)
    for(let j=0;j<n;j++){
      h+=(rnd()-.5)*.12
      const r=.191+.108*j+.059*rnd()
      const next=point(h,r)
      line(last,next,.029-.0034*j,.92-.106*j)
      if(j>0&&j<4&&rnd()<.61)line(last,point(h+(rnd()>.5?.267:-.238),r+.041),.012,.62)
      last=next
    }
  }
  const g=new THREE.BufferGeometry()
  g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3))
  g.setAttribute('color',new THREE.Float32BufferAttribute(rgb,4))
  return g
}

export function plateStars(scene){
  const limit=32,sites=[]
  const axis=new THREE.Vector3(0,0,1),obj=new THREE.Object3D()
  let batch,cursor=0
  function hit(point,normal,size){
    if(sites.some(p=>p.distanceToSquared(point)<.125**2))return false
    if(!batch){
      const material=new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide,transparent:true,
        depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1})
      material.forceSinglePass=true
      batch=new THREE.InstancedMesh(fracture(),material,limit)
      batch.frustumCulled=false
      batch.name='Glass • plate stars'
      batch.renderOrder=4
      scene.add(batch)
    }
    obj.position.copy(point).addScaledVector(normal,.012)
    obj.quaternion.setFromUnitVectors(axis,normal)
    obj.rotateZ(cursor*2.173)
    obj.scale.setScalar(size)
    obj.updateMatrix()
    sites[cursor]=point.clone()
    batch.setMatrixAt(cursor,obj.matrix)
    cursor=(cursor+1)%limit
    batch.visible=true
    batch.count=sites.length
    batch.instanceMatrix.needsUpdate=true
    return true
  }
  function reset(){
    sites.length=cursor=0
    if(batch){batch.count=0;batch.visible=false}
  }
  function dispose(){
    reset()
    if(!batch)return
    batch.removeFromParent()
    batch.material.dispose()
    batch.geometry.dispose()
    batch.dispose()
    batch=null
  }
  return {hit,reset,dispose}
}
