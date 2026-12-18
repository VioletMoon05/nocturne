import * as THREE from 'three'

// Each garden is batched by finish. Keep the same draws, and omit runs of
// triangles belonging to an entire railing, tree or section of the loggia
// when it is wholly outside the camera frustum. No distance swaps, so the
// silhouette and carved relief stay the same from the street and balloon.
const sections=new WeakMap()

export function bay(d,make) {
  if(!d.materials.slate)return make()
  let list=sections.get(d)
  if(!list){list=[];sections.set(d,list)}
  const before=new Map()
  for(const [name,b]of d.data)before.set(name,b.i.length)
  make()
  const runs=new Map()
  for(const [name,b]of d.data) {
    const first=before.get(name)||0
    if(first!==b.i.length)runs.set(name,[first,b.i.length])
  }
  if(runs.size)list.push({runs,box:new THREE.Box3()})
}

export function gardenView(ctx,d,padding=.122) {
  const list=sections.get(d)
  const group=d.finish(ctx.scene)
  if(!list?.length||list.length>30)return group
  const calls=[]
  const v=new THREE.Vector3()
  for(const mesh of group.children) {
    const g=mesh.geometry,index=g.index
    if(!index||index.count<3000)continue
    const a=index.array,points=g.getAttribute('position')
    const name=mesh.name.split(' • ').at(-1)
    let tail=0,mask=0
    const ranges=[]
    for(const [j,{runs,box}] of list.entries()){
      const slice=runs.get(name)
      if(!slice)continue
      const [start,end]=slice
      for(let k=start;k<end;k++)box.expandByPoint(v.fromBufferAttribute(points,a[k]))
      if(tail<start)ranges.push([tail,start,0])
      ranges.push([start,end,1<<j])
      mask|=1<<j
      tail=end
    }
    if(!mask)continue
    if(tail<a.length)ranges.push([tail,a.length,0])
    const copy=a.slice()
    index.setUsage(THREE.DynamicDrawUsage)
    calls.push({g,index,mask,ranges:ranges.map(([start,end,bit])=>[copy.subarray(start,end),bit]),last:0})
  }
  const frustum=new THREE.Frustum(),view=new THREE.Matrix4()
  const boxes=list.map(({box})=>{
    if(box.isEmpty())return null
    box.expandByScalar(padding)
    const image=box.clone()
    image.min.y=192.012-box.max.y
    image.max.y=192.012-box.min.y
    const wet=box.clone()
    wet.min.y=-box.max.y
    wet.max.y=-box.min.y
    return [box,image,wet]
  })
  ctx.updates.push(()=>{
    const camera=ctx.camera,eye=camera.position
    camera.updateMatrixWorld()
    frustum.setFromProjectionMatrix(view.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
    // During the reflection pass at the observatory retain the whole
    // mirrored bounds, including those behind the virtual photographer.
    const mirror=eye.y>95&&eye.y<109
    const street=eye.y<15
    const shop=street&&eye.x>34&&eye.x<62&&eye.z>=0&&eye.z<17
    const river=eye.x>131&&eye.y<35
    let skipped=0
    for(let i=0;i<boxes.length;i++){
      const pair=boxes[i]
      if(!pair||shop||river||frustum.intersectsBox(pair[0]))continue
      if(street&&frustum.intersectsBox(pair[2]))continue
      if(!mirror||!frustum.intersectsBox(pair[1]))skipped|=1<<i
    }
    for(const call of calls){
      const removed=skipped&call.mask
      if(call.last===removed)continue
      const {index,g,ranges}=call
      call.last=removed
      let n=0
      for(const [strip,bit]of ranges){
        if(bit&removed)continue
        index.array.set(strip,n)
        n+=strip.length
      }
      g.setDrawRange(0,n)
      index.clearUpdateRanges()
      if(n>0){
        index.addUpdateRange(0,n)
        index.needsUpdate=true
      }
    }
  })
  return group
}
