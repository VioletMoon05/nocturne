import * as THREE from 'three'

// A single shopfront batch can stretch over three hundred metres. Bin its
// triangles once along the waterfront, keeping each material in one draw.
// Every camera, including the pavement mirror, gets its own visible range.
export function bays(meshes,reach=180,count=24,centre=0) {
  const step=2*reach/count
  const point=new THREE.Vector3(),lens=new THREE.Matrix4(),view=new THREE.Frustum()
  for(const mesh of meshes){
    if(!mesh?.geometry?.index||Array.isArray(mesh.material))continue
    const g=mesh.geometry,idx=g.index.array,p=g.getAttribute('position')
    if(idx.length<3000||mesh.material.transparent)continue
    const runs=Array.from({length:count},()=>({box:new THREE.Box3(),size:0}))
    const keys=new Uint16Array(idx.length/3)
    for(let j=0;j<idx.length;j+=3){
      const z=(p.getZ(idx[j])+p.getZ(idx[j+1])+p.getZ(idx[j+2]))/3
      const key=THREE.MathUtils.clamp(Math.floor((z-centre+reach)/step),0,count-1)
      keys[j/3]=key
      const run=runs[key]
      run.size+=3
      for(let k=0;k<3;k++)run.box.expandByPoint(point.fromBufferAttribute(p,idx[j+k]))
    }
    const blocks=runs.filter(r=>r.size)
    let length=0
    for(const run of blocks){
      run.box.expandByScalar(.16)
      run.start=run.end=length
      length+=run.size
    }
    const original=idx.slice()
    for(let j=0;j<original.length;j+=3){
      const run=runs[keys[j/3]]
      idx[run.end++]=original[j]
      idx[run.end++]=original[j+1]
      idx[run.end++]=original[j+2]
    }
    mesh.onBeforeRender=(_renderer,_scene,camera)=>{
      lens.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(mesh.matrixWorld)
      view.setFromProjectionMatrix(lens,camera.coordinateSystem,camera.reversedDepth)
      let first=0,last=blocks.length-1
      while(first<=last&&!view.intersectsBox(blocks[first].box))first++
      while(last>first&&!view.intersectsBox(blocks[last].box))last--
      if(first>last)g.setDrawRange(0,0)
      else g.setDrawRange(blocks[first].start,blocks[last].end-blocks[first].start)
    }
    mesh.onAfterRender=()=>g.setDrawRange(0,Infinity)
  }
}
