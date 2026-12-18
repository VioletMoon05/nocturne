import * as THREE from 'three'
import {drawScene} from './sceneDepth.js'
import { waterLevel } from '../city/river.js'

// A reflection on rippled water fans out more along the elevation angle
// than the azimuth. Paint each streetlamp once into bearing × range space.
// This keeps the little highlights independent of screen resolution, even
// where the lantern itself is only a pixel or off the top of the frame.
export function createRiverLights(lamps) {
  const image=new THREE.WebGLRenderTarget(1024,144,{depthBuffer:false})
  const ground=new THREE.InstancedBufferGeometry()
  ground.setAttribute('position',new THREE.Float32BufferAttribute([-1,0,0,1,0,0,1,1,0,-1,1,0],3))
  ground.setIndex([0,1,2,0,2,3])
  const observer={value:new THREE.Vector3()},forward={value:new THREE.Vector2(0,-1)}
  const m=new THREE.ShaderMaterial({
    depthWrite:false,depthTest:false,toneMapped:false,
    transparent:true,blending:THREE.CustomBlending,
    blendEquation:THREE.AddEquation,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor,
    uniforms:{observer,forward},
    vertexShader:/* glsl */ `
      attribute vec4 beacon;
      attribute vec3 tint;
      varying vec2 mark;
      varying vec3 geometry;
      varying vec3 power;
      uniform vec3 observer;
      uniform vec2 forward;
      void main(){
        vec3 r=beacon.xyz-observer;
        float d=length(r.xz);
        float a=atan(dot(r.xz,vec2(-forward.y,forward.x)),dot(r.xz,forward));
        float h=max(.025,beacon.y+${(-waterLevel).toFixed(3)});
        float f=max(.065,observer.y+${(-waterLevel).toFixed(3)});
        float size=max(.1,beacon.w);
        float span=.024+.012*sqrt(size)+.348/(5.+d);
        float y=atan(d/24.)*.63661977;
        mark=vec2(position.x,position.y*y);
        geometry=vec3(d,h,f);
        power=tint*beacon.w*exp2(-d*.0085)*1.06;
        gl_Position=vec4((a+span*position.x)*.482,mark.y*2.-1.,0.,1.);
      }
    `,
    fragmentShader:/* glsl */ `
      varying vec2 mark;
      varying vec3 geometry;
      varying vec3 power;
      void main(){
        float r=24.*tan(mark.y*1.5707963);
        float d=geometry.x;
        float e=atan(geometry.z,max(.0005,r));
        float l=atan(geometry.y,max(.0005,d-r));
        float incline=.5*(l-e);
        float longitudinal=1./(1.+incline*incline*151.);
        float across=mark.x*mark.x;
        float width=1./(1.+across*34.);
        float lamp=width*(.53+.47*width)*(1.-across);
        float veil=(.261+.739*longitudinal)*smoothstep(.01,.89,d-r);
        gl_FragColor=vec4(power*lamp*veil,1.);
      }
    `
  })
  const screen=new THREE.Mesh(ground,m), ortho=new THREE.Camera()
  screen.frustumCulled=false
  const sky=new THREE.Color(),direction=new THREE.Vector3()
  let capacity=0,position,tint,count
  function update(renderer,cam) {
    if(lamps.length>capacity) {
      capacity=THREE.MathUtils.ceilPowerOfTwo(lamps.length)
      position=new THREE.InstancedBufferAttribute(new Float32Array(capacity*4),4)
      tint=new THREE.InstancedBufferAttribute(new Float32Array(capacity*3),3)
      position.setUsage(THREE.DynamicDrawUsage)
      tint.setUsage(THREE.DynamicDrawUsage)
      ground.setAttribute('beacon',position)
      ground.setAttribute('tint',tint)
    }
    if(!position)return
    observer.value.copy(cam.position)
    cam.getWorldDirection(direction)
    forward.value.set(direction.x,direction.z).normalize()
    count=0
    for(const p of lamps) {
      const dx=p.x-cam.position.x,dz=p.z-cam.position.z
      if(p.power<.005||dx*dx+dz*dz>411*411)continue
      position.setXYZW(count,p.x,p.y,p.z,p.power)
      tint.setXYZ(count,p.color.r,p.color.g,p.color.b)
      count++
    }
    ground.instanceCount=count
    position.needsUpdate=tint.needsUpdate=true
    const alpha=renderer.getClearAlpha(),saved=renderer.getRenderTarget()
    renderer.getClearColor(sky)
    try {
      renderer.setRenderTarget(image)
      renderer.setClearColor(0x000000,0)
      drawScene(renderer,screen,ortho)
    } finally {
      renderer.setClearColor(sky,alpha)
      renderer.setRenderTarget(saved)
    }
  }
  return {
    prepare:link=>link(screen,ortho),
    uniforms:{lanterns:{value:image.texture},forward,hasLamps:{value:lamps.length>0}},update,
    dispose(){image.dispose();ground.dispose();m.dispose()}
  }
}
