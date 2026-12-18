import * as THREE from 'three'
import {drawScene} from '../render/sceneDepth.js'
import { Draft, random } from './draft.js'

// Clouded black shellac. Four independent repeatable fields let the grain
// travel with the real boards instead of being pasted to the camera.
function texture() {
  const n=128, bytes=new Uint8Array(n*n*4),r=random(91325)
  for(let j=0;j<bytes.length;j++)bytes[j]=r()*256
  const t=new THREE.DataTexture(bytes,n,n)
  t.wrapS=t.wrapT=THREE.RepeatWrapping
  t.minFilter=THREE.LinearMipmapLinearFilter
  t.magFilter=THREE.LinearFilter
  t.generateMipmaps=true
  t.anisotropy=4
  t.needsUpdate=true
  return t
}

const vertexShader=/* glsl */`
  uniform mat4 mirror;
  varying vec3 world;
  varying vec4 image;
  void main(){
    world=position;
    image=mirror*vec4(position,1.);
    gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
  }
`

// Actual cast members stay on their original skeletons. Temporarily hide
// everything outside the small set of objects visible in a given floor.
function participants(scene,select) {
  const allowed=new Set()
  for(const name of ['The twelve o’clock skyline','Lune • cyclorama','Midnight • fireworks']) {
    const o=scene.getObjectByName(name)
    if(o)allowed.add(o)
  }
  select(scene,allowed)
  const paths=new Set()
  for(const o of allowed) {
    for(let p=o.parent;p;p=p.parent)paths.add(p)
  }
  const hidden=[]
  return {
    include(){
      for(const parent of paths) for(const o of parent.children) {
        if(allowed.has(o)||paths.has(o)||!o.visible)continue
        o.visible=false
        hidden.push(o)
      }
    },
    restore(){
      for(const o of hidden)o.visible=true
      hidden.length=0
    },
    count:allowed.size
  }
}

export function polishedFloor(ctx,{name,level,width,height,far,corners,
  extras={},fragmentShader,select,minimum,weight}) {
  const camera=new THREE.PerspectiveCamera()
  camera.userData.nocturneReflection=true
  const type=ctx.renderer?.extensions?.has('EXT_color_buffer_float')?THREE.HalfFloatType:THREE.UnsignedByteType
  const target=new THREE.WebGLRenderTarget(width,height,{type})
  const matrix=new THREE.Matrix4()
  const uniforms={
    ...extras,sheet:{value:target.texture},
    mirror:{value:matrix},grain:{value:texture()},wet:{value:0}
  }
  const material=new THREE.ShaderMaterial({uniforms,vertexShader,fragmentShader,toneMapped:false})
  const d=new Draft({material},name)
  d.face(corners,0xffffff,'material')
  const plane=d.finish(ctx.scene).children[0]
  const bounds=new THREE.Box3().setFromBufferAttribute(plane.geometry.attributes.position)
  const view=new THREE.Frustum(),projection=new THREE.Matrix4()
  const eye=new THREE.Vector3(),dir=eye.clone(),targetPoint=eye.clone()
  const clip=new THREE.Plane(),n=new THREE.Vector3(0,1,0)
  const c=new THREE.Vector4(),q=c.clone()
  let busy=false,cast=null,scanned=-1
  plane.onBeforeRender=(renderer,scene,source)=>{
    if(busy||source.userData.nocturneReflection||!source.isPerspectiveCamera)return
    source.getWorldPosition(eye)
    uniforms.wet.value=0
    const response=weight(eye)
    if(!response)return
    // The broad bounding sphere reaches well above a thin floor. Looking
    // up at the master clock can put the entire slab below the picture.
    projection.multiplyMatrices(source.projectionMatrix,source.matrixWorldInverse)
    if(!view.setFromProjectionMatrix(projection,source.coordinateSystem,source.reversedDepth).intersectsBox(bounds))return
    const m=source.matrixWorld.elements
    const horizon=m[5]>.04?(m[9]*source.projectionMatrix.elements[5]+Math.abs(m[1])*source.aspect)/m[5]:1
    if(horizon<=-1.015)return
    const fraction=THREE.MathUtils.clamp(.563+.5*horizon,.08,1)
    source.getWorldDirection(dir)
    dir.y=-dir.y
    camera.position.set(eye.x,level*2-eye.y,eye.z)
    camera.up.set(0,1,0).transformDirection(source.matrixWorld)
    camera.up.y=-camera.up.y
    camera.lookAt(targetPoint.copy(camera.position).add(dir))
    camera.fov=source.fov
    camera.zoom=source.zoom
    camera.near=.025
    camera.far=far
    camera.setViewOffset(source.aspect,1,0,1-fraction,source.aspect,fraction)
    camera.updateMatrixWorld()
    matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)

    // The oblique near plane coincides with the polished floor. This keeps
    // the podium and the lower storeys from cutting off the virtual lens.
    clip.set(n,-level+.002).applyMatrix4(camera.matrixWorldInverse)
    c.set(clip.normal.x,clip.normal.y,clip.normal.z,clip.constant)
    const e=camera.projectionMatrix.elements
    q.set((Math.sign(c.x)+e[8])/e[0],(Math.sign(c.y)+e[9])/e[5],-1,(1+e[10])/e[14])
    const scale=c.dot(q)
    if(scale<.00001)return
    c.multiplyScalar(2/scale)
    e[2]=c.x; e[6]=c.y; e[10]=c.z+1; e[14]=c.w
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
    if(!cast||(cast.count<minimum&&performance.now()-scanned>950)) {
      cast=participants(scene,select)
      scanned=performance.now()
    }
    const old=renderer.getRenderTarget(),face=renderer.getActiveCubeFace(),mip=renderer.getActiveMipmapLevel()
    const xr=renderer.xr.enabled,shadow=renderer.shadowMap.autoUpdate
    const auto=scene.matrixWorldAutoUpdate
    busy=true
    try {
      renderer.xr.enabled=false
      renderer.shadowMap.autoUpdate=false
      scene.matrixWorldAutoUpdate=false
      cast.include()
      renderer.setRenderTarget(target)
      if(!renderer.autoClear)renderer.clear()
      drawScene(renderer,scene,camera)
      uniforms.wet.value=response
    } finally {
      renderer.setRenderTarget(old,face,mip)
      cast.restore()
      scene.matrixWorldAutoUpdate=auto
      renderer.xr.enabled=xr
      renderer.shadowMap.autoUpdate=shadow
      busy=false
    }
  }
}
