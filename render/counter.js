import * as THREE from 'three'
import {drawScene} from './sceneDepth.js'

// The marble has its own plane above the carpet. A virtual eye below it
// sees the bartender, stemware, pendants and hands, including details just
// outside the player's field of view. All poses come from this frame.
export function createCounter(renderer){
  const plane=97.1
  const bounds=new THREE.Box3(new THREE.Vector3(7.96,97.08,2.25),new THREE.Vector3(8.63,97.11,11.01))
  const stage=new THREE.Scene()
  stage.matrixWorldAutoUpdate=false
  const mirror=new THREE.PerspectiveCamera()
  mirror.userData.nocturneReflection=true
  const target=new THREE.WebGLRenderTarget(1,1)
  target.texture.name='Opal Room • polished marble'
  const projection=new THREE.Matrix4(),view=new THREE.Frustum()
  const uniforms={counterView:{value:projection},counterImage:{value:target.texture},counterWeight:{value:0}}
  const ray=new THREE.Vector3(),cut=new THREE.Plane(),normal=new THREE.Vector3(0,1,0)
  const near=new THREE.Vector4(),corner=new THREE.Vector4()
  let width=0,height=0,bar
  function resize(w,h,high,ultra){
    const factor=Math.min(ultra?.76:.49,(ultra?2176:1120)/w)
    width=high?Math.max(1,Math.ceil(w*factor)):0
    height=Math.max(1,Math.ceil(h*factor))
    if(!width)target.setSize(1,1)
  }
  function reflect(scene,camera){
    uniforms.counterWeight.value=0
    const eye=camera.position,delta=eye.y-plane
    if(!width||delta<.03||delta>4||bounds.distanceToPoint(eye)>9)return
    projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
    if(!view.setFromProjectionMatrix(projection).intersectsBox(bounds))return
    bar??=scene.getObjectByName('The Opal Room • marble horseshoe and back bar')
    if(!bar?.visible)return
    target.setSize(width,height)
    mirror.position.copy(eye)
    mirror.position.y-=2*delta
    camera.getWorldDirection(ray)
    ray.y*=-1
    mirror.up.set(0,1,0).transformDirection(camera.matrixWorld)
    mirror.up.y*=-1
    mirror.lookAt(ray.add(mirror.position))
    mirror.near=.021
    mirror.far=28
    mirror.fov=camera.fov
    mirror.aspect=camera.aspect
    mirror.zoom=camera.zoom
    mirror.updateProjectionMatrix()
    mirror.updateMatrixWorld()
    // Clip just above the surface to remove the marble from its own image.
    cut.set(normal,-plane-.001).applyMatrix4(mirror.matrixWorldInverse)
    const m=mirror.projectionMatrix.elements
    near.set(cut.normal.x,cut.normal.y,cut.normal.z,cut.constant)
    corner.set(Math.sign(near.x)/m[0],Math.sign(near.y)/m[5],-1,(1+m[10])/m[14])
    const scalar=near.dot(corner)
    if(scalar<.0001)return
    near.multiplyScalar(2/scalar)
    m[2]=near.x;m[6]=near.y;m[10]=near.z+1;m[14]=near.w
    mirror.projectionMatrixInverse.copy(mirror.projectionMatrix).invert()
    projection.multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse)
    stage.children.push(bar)
    for(const obj of scene.children){
      if(obj.isSkinnedMesh&&obj.visible&&bounds.distanceToPoint(obj.position)<4.5)stage.children.push(obj)
    }
    const prior=renderer.getRenderTarget()
    try{
      renderer.setRenderTarget(target)
      drawScene(renderer,stage,mirror)
      uniforms.counterWeight.value=THREE.MathUtils.smoothstep(delta,.03,.15)*(1-THREE.MathUtils.smoothstep(bounds.distanceToPoint(eye),6,9))
    }finally{
      renderer.setRenderTarget(prior)
      stage.children.length=0
    }
  }
  return {resize,reflect,uniforms}
}

export const MARBLE=/* glsl */ `
  uniform sampler2D counterImage;
  uniform mat4 counterView;
  uniform float counterWeight;
  vec3 counterReflection(vec3 c,vec3 p,float phase){
    if(counterWeight<.001||abs(p.y-97.1)>.006||p.x<7.969||p.x>8.62||p.z<2.256||p.z>10.994)return c;
    vec4 clip=counterView*vec4(p.x,97.1,p.z,1.);
    vec2 uv=.5+.5*clip.xy/max(clip.w,.0001);
    float edge=max(abs(uv.x-.5),abs(uv.y-.5));
    float mask=counterWeight*(1.-smoothstep(.44,.498,edge));
    mask*=1.-smoothstep(.0012,.0056,abs(p.y-97.1));
    vec2 radius=vec2(.00124,.00267)*(.72+.52*phase);
    vec2 x=vec2(radius.x,.0),y=vec2(.0,radius.y);
    vec3 reflection=texture2D(counterImage,uv).rgb*.3;
    reflection+=.175*(texture2D(counterImage,uv+x).rgb+texture2D(counterImage,uv-x).rgb+
                      texture2D(counterImage,uv+y).rgb+texture2D(counterImage,uv-y).rgb);
    float angle=1.-abs(normalize(eye[3].xyz-p).y);
    float sheen=.096+.32*angle*angle;
    return mix(c,reflection*vec3(.98,.97,1.048),mask*sheen);
  }
`
