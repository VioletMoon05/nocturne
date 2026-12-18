// Keep ordinary scene queries, CPU visibility, lamp atlases and the depth
// of a foot against a floor on their own projections. Only colour exposures
// of the city use reversed depth, including the pictures in the mirrors.
const choices=new WeakMap()
export function reverseSceneDepth(renderer){
  if(choices.has(renderer))return choices.get(renderer)
  const depth=renderer.state?.buffers?.depth
  let enabled=false
  if(depth?.setReversed&&depth.getReversed&&renderer.extensions.has('EXT_clip_control')){
    const gl=renderer.getContext()
    const counts=gl.getInternalformatParameter(gl.RENDERBUFFER,gl.DEPTH_COMPONENT32F,gl.SAMPLES)
    // 2x and 4x are selected at different tiers. A later resize must never
    // put an unsupported number of samples in the depth attachment.
    enabled=!!counts?.includes(4)&&counts.includes(2)
  }
  choices.set(renderer,enabled)
  return enabled
}

export function drawScene(renderer,scene,camera,prepare=false){
  const method=prepare?'compileAsync':'render'
  if(!reverseSceneDepth(renderer)||camera.reversedDepth)return renderer[method](scene,camera)
  const depth=renderer.state.buffers.depth
  const nested=depth.getReversed()
  const m=camera.projectionMatrix.elements
  const a=m[2],b=m[6],c=m[10],d=m[14]
  // z' = (w - z) / 2 changes [-w,+w] to [w,0]. Transform the
  // existing row in Float64 so an oblique clipping plane, a shifted
  // crop or an off-axis mirror keeps its precise x and y projection.
  if(!nested)depth.setReversed(true)
  try {
    m[2]=.5*(m[3]-a);m[6]=.5*(m[7]-b)
    m[10]=.5*(m[11]-c);m[14]=.5*(m[15]-d)
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
    // Three uses this backing flag for the clip frustum and opaque sort.
    // It would otherwise replace the custom matrix on first material use.
    camera._reversedDepth=true
    return renderer[method](scene,camera)
  } finally {
    camera._reversedDepth=false
    m[2]=a;m[6]=b;m[10]=c;m[14]=d
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
    if(!nested)depth.setReversed(false)
  }
}
