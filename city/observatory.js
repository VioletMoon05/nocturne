import * as THREE from 'three'
import { promenade } from './starrail.js'
import { regulator } from './regulator.js'
import { obsidian } from './obsidian.js'
import { cupola } from './cupola.js'

export function* buildObservatory(ctx,garden){
  const rail=promenade(ctx)
  yield .30
  for(const progress of regulator(ctx))yield .30+.42*progress
  yield .72
  const bar=cupola(ctx)
  obsidian(ctx)
  clipTerraces(ctx,garden,[garden,...rail,...bar])
}

// Each roof is a broad, low slab. Its bounding sphere can extend far
// behind the eye and still touch a narrow shot of the winding key. Test
// the real extents as well as their virtual image below the polished deck.
function clipTerraces(ctx,garden,parts) {
  const ranges=parts.map(group=>{
    const box=new THREE.Box3().setFromObject(group,true)
    const image=box.clone()
    image.min.y=192.012-box.max.y
    image.max.y=192.012-box.min.y
    return {group,box,image}
  })
  const frustum=new THREE.Frustum(),projection=new THREE.Matrix4()
  // Include the planes through a corner ray and a world axis. These
  // reject long terraces passing behind a steeply pitched camera.
  const sides=frustum.planes
  const corners=Array.from({length:12},()=>new THREE.Plane())
  const support=new THREE.Vector3()
  let count=0
  function visible(box) {
    if(!frustum.intersectsBox(box))return false
    for(let i=0;i<count;i++) {
      const plane=corners[i],n=plane.normal
      support.set(n.x>0?box.max.x:box.min.x,n.y>0?box.max.y:box.min.y,n.z>0?box.max.z:box.min.z)
      if(plane.distanceToPoint(support)<-.0001)return false
    }
    return true
  }
  ctx.updates.push(()=>{
    const camera=ctx.camera,eye=camera.position
    garden.visible=true
    if(eye.y<15)return
    camera.updateMatrixWorld()
    frustum.setFromProjectionMatrix(projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
    count=0
    for(let i=0;i<2;i++)for(let j=2;j<4;j++)for(let k=0;k<3;k++) {
      const a=sides[i],b=sides[j],u=a.normal.getComponent(k),v=b.normal.getComponent(k)
      if(u*v>=0)continue
      const p=corners[count++]
      p.normal.copy(a.normal).multiplyScalar(Math.abs(v)).addScaledVector(b.normal,Math.abs(u))
      p.constant=a.constant*Math.abs(v)+b.constant*Math.abs(u)
    }
    const reflected=eye.x>74&&eye.x<112&&Math.abs(eye.z)<17&&eye.y>96&&eye.y<107
    for(const {group,box,image} of ranges) {
      if(group.visible&&!visible(box)&&!(reflected&&visible(image)))group.visible=false
    }
  })
}
