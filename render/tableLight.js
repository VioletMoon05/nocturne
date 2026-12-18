import * as THREE from 'three'
import { silhouetteOf } from './silhouette.js'

// Two small portraits from the nearest pendant. A long focal length
// keeps enough precision to separate a fingertip from its shadow.
// Their view matrices are also used to receive the two shadows on the
// polished marble and on the other guest at the bar.
export function createTableLight(renderer) {
  const size=576
  const texture=new THREE.DepthTexture(size*2,size,THREE.UnsignedIntType)
  texture.minFilter=texture.magFilter=THREE.NearestFilter
  const plate=new THREE.WebGLRenderTarget(size*2,size,{depthTexture:texture})
  plate.depthTexture=texture
  const depth=new THREE.MeshDepthMaterial({side:THREE.DoubleSide,colorWrite:false})
  const uniforms={
    lampDepth:{value:texture},
    lamplight:{value:0},
    shadeA:{value:new THREE.Matrix4()},
    shadeB:{value:new THREE.Matrix4()}
  }
  function plateFor(role,point,viewUniform) {
    const stage=new THREE.Scene()
    const lens=new THREE.OrthographicCamera(-.887,.887,.887,-.887,.05,4.265)
    const lamp=new THREE.Vector3(8.386,98.56,3.672)
    const target=new THREE.Vector3(...point)
    lens.position.copy(lamp).sub(target).multiplyScalar(1.46).add(target)
    lens.lookAt(target)
    lens.updateProjectionMatrix()
    lens.updateMatrixWorld(true)
    viewUniform.value.multiplyMatrices(lens.projectionMatrix,lens.matrixWorldInverse)
    let actor,stamp,surface
    return function expose(scene) {
      if(!actor)actor=scene.getObjectByName('Nocturne • '+role)
      if(!actor?.isSkinnedMesh||!actor.visible)return
      if(!stamp) {
        stamp=new THREE.SkinnedMesh(actor.geometry,depth)
        stamp.matrixAutoUpdate=false
        stamp.frustumCulled=false
        stage.add(stamp)
      }
      if(actor.skeleton!==stamp.skeleton||actor.geometry!==surface) {
        surface=actor.geometry
        stamp.geometry=actor.userData.fitting==='ready'?silhouetteOf(surface,true):surface
        stamp.bind(actor.skeleton,actor.bindMatrix)
      }
      actor.updateMatrixWorld(true)
      stamp.matrix.copy(actor.matrixWorld)
      stamp.matrixWorldNeedsUpdate=true
      renderer.render(stage,lens)
    }
  }
  const near=plateFor('lady',[7.79,97.288,3.426],uniforms.shadeA)
  const far=plateFor('bartender',[8.641,97.292,3.756],uniforms.shadeB)
  const shape=new THREE.Box3(new THREE.Vector3(6.957,96.76,2.61),new THREE.Vector3(9.27,98.12,4.74))
  const view=new THREE.Frustum(),clip=new THREE.Matrix4()
  // The two silhouettes have positions and skin weights only. A borrowed
  // full costume would link a different depth program when the guest
  // first turns towards the bar.
  function prepare(camera) {
    const geometry=new THREE.BufferGeometry()
    geometry.setAttribute('position',new THREE.Float32BufferAttribute([],3))
    return renderer.compileAsync(new THREE.SkinnedMesh(geometry,depth),camera)
  }
  function project(scene,camera) {
    const eye=camera.position
    const d2=(eye.x-8.12)**2+(eye.y-97.33)**2+(eye.z-3.51)**2
    const weight=1-THREE.MathUtils.smoothstep(d2,40,97)
    uniforms.lamplight.value=weight
    if(!weight)return
    clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
    view.setFromProjectionMatrix(clip)
    if(!view.intersectsBox(shape)){
      uniforms.lamplight.value=0
      return
    }
    const saved=renderer.getRenderTarget()
    const clear=renderer.autoClear
    renderer.autoClear=false
    try {
      plate.viewport.set(0,0,size*2,size)
      renderer.setRenderTarget(plate)
      renderer.clear(false,true,false)
      plate.viewport.set(0,0,size,size)
      renderer.setRenderTarget(plate)
      near(scene)
      plate.viewport.set(size,0,size,size)
      renderer.setRenderTarget(plate)
      far(scene)
    } finally {
      renderer.setRenderTarget(saved)
      renderer.autoClear=clear
    }
  }
  return {uniforms,project,prepare,dispose(){plate.dispose();depth.dispose()}}
}

export const CONTACT=/* glsl */ `
  uniform highp sampler2D lampDepth;
  uniform float lamplight;
  uniform mat4 shadeA;
  uniform mat4 shadeB;
  float reduced(vec2 uv,float q,float soft) {
    float z=texture2D(lampDepth,uv).x;
    float gap=q-z;
    return smoothstep(.00034,.00197+soft,gap);
  }
  float tableFall(vec3 xyz,float slot,float close) {
    vec3 uvw=xyz*.5+.5;
    if(any(lessThan(uvw,vec3(.018))) || any(greaterThan(uvw,vec3(.982))))return .0;
    vec2 p=vec2((uvw.x+slot)*.5,uvw.y);
    float z=texture2D(lampDepth,p).x;
    float gap=max(0.,uvw.z-z);
    float reach=mix(1.061,4.13,smoothstep(.001,.052,gap));
    float soft=mix(.0006,.0029,reach*.25);
    vec2 radius=vec2(1./1152.,1./576.)*reach;
    vec2 a=radius*vec2(.637,.317);
    vec2 b=radius*vec2(-.317,.637);
    vec2 c=radius*vec2(.784,-.474);
    vec2 d=radius*vec2(.474,.784);
    float center=uvw.z-.00044-.00083*(1.-close);
    float shadow=reduced(p,center,soft)*.20+
       .10*(reduced(p+a,center,soft)+reduced(p-a,center,soft)
           +reduced(p+b,center,soft)+reduced(p-b,center,soft)
           +reduced(p+c,center,soft)+reduced(p-c,center,soft)
           +reduced(p+d,center,soft)+reduced(p-d,center,soft));
    float fade=smoothstep(.018,.064,min(min(uvw.x,1.-uvw.x),min(uvw.y,1.-uvw.y)));
    return shadow*fade;
  }
  vec3 castShades(vec3 color,vec3 p) {
    if(lamplight<.008||p.x<6.96||p.x>9.26||p.y<96.766||p.y>98.116||
       p.z<2.618||p.z>4.736)return color;
    float marble=1.-smoothstep(.016,.047,abs(p.y-97.1));
    float right=tableFall((shadeA*vec4(p,1.)).xyz,.0,marble);
    float left=tableFall((shadeB*vec4(p,1.)).xyz,1.,marble);
    float shadow=max(right,left)*lamplight;
    float density=mix(.48,.88,marble)*shadow;
    return color*(1.-density*vec3(.948,.874,.747))+shadow*vec3(.0004,.0007,.0022);
  }
`
