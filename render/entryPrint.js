// Light and low-memory devices leave street images on demand. When a
// driver boards, the chase view will turn towards the road ahead. Spread
// just the static sheets in that direction across the time at the door.
export function entryPrints(scene,renderer,camera) {
  const queue=new Set()
  scene.traverse(mesh=>{
    const plate=mesh.material?.uniforms?.plate?.value,map=plate||mesh.material?.map
    if(map?.userData?.streetPrint==='turn'&&mesh.geometry?.boundingSphere)queue.add({mesh,map,plate})
  })
  let next=0,last
  return (car,t)=>{
    if(!car||!queue.size)return
    if(car!==last){last=car;next=t+.12}
    if(t<next)return
    next=t+.2
    const a=Math.sin(car.yaw),b=Math.cos(car.yaw)
    for(const item of queue){
      const {mesh,map,plate}=item
      // The marked batches have world-space vertices. Approximate the
      // 52° driving lens and allow the sphere to overlap the screen edge.
      const {center,radius}=mesh.geometry.boundingSphere
      const x=center.x-car.position.x,z=center.z-car.position.z
      const forward=x*a+z*b
      if(forward<0||x*x+z*z>(100+radius)**2||
         Math.abs(x*b-z*a)>forward*camera.aspect*.5+radius)continue
      if(map){
        // Multiple stations share a dial. Consume each image only once.
        for(const pending of queue)if(pending.map===map)queue.delete(pending)
        renderer.initTexture(map)
        if(plate)queue.add({mesh}) // First draw gets its own later frame.
        return
      }
      queue.delete(item)
      return mesh.frustumCulled?mesh:null
    }
  }
}
