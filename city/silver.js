import * as THREE from 'three'
import {drawScene} from '../render/sceneDepth.js'
import { Draft } from './draft.js'
import { makeSilverGate, mirrorZ, pitch, span, low, high } from './silverGate.js'

// Five co-planar looking glasses share one view of the shop. Spend the
// reflection resolution only on the part visible through the glass.
export function barbersMirrors(ctx) {
  const virtual=new THREE.PerspectiveCamera()
  virtual.userData.nocturneReflection=true
  const fit=makeSilverGate(virtual)
  const texture=new THREE.WebGLRenderTarget(640,360)
  const transform=new THREE.Matrix4()
  const face=new THREE.ShaderMaterial({
    uniforms:{plate:{value:texture.texture},projector:{value:transform},live:{value:0},
      backingTin:{value:ctx.materials.metal.userData.veins}},
    toneMapped:false,
    vertexShader:`
      varying vec4 projection;
      varying vec2 bevel;
      uniform mat4 projector;
      void main() {
        projection=projector*vec4(position,1.);
        bevel=uv;
        gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      uniform sampler2D plate,backingTin;
      uniform float live;
      varying vec4 projection;
      varying vec2 bevel;
      void main() {
        vec3 backing=vec3(.014,.026,.055);
        vec2 uv=.5+.5*projection.xy/max(.0001,projection.w);
        vec3 silver=texture2D(plate,uv).rgb*vec3(.66,.756,.821);
        float edge=min(min(bevel.x,1.-bevel.x),min(bevel.y,1.-bevel.y));
        float fade=smoothstep(.004,.026,edge);
        vec3 tint=vec3(.008,.013,.031)+silver*(.57+.43*fade);
        tint+=vec3(.014,.03,.061)*(1.-fade);
        // Fine foxing is concentrated in the silver along the retaining
        // clips. Keep the centre clear enough to recognise a moving face.
        vec4 sheet=texture2D(backingTin,bevel*vec2(1.64,1.792)+.036);
        float veil=smoothstep(.02,.17,.139-edge);
        float tarnish=veil*smoothstep(.568,.86,sheet.a+.41*(sheet.b-.42));
        float light=.764+.103*bevel.y+.072*(sheet.b-.416);
        vec3 coat=mix(backing,tint,live)*light;
        coat=mix(coat,vec3(.091,.058,.049),tarnish*.57);
        gl_FragColor=vec4(coat,1.);
        #include <colorspace_fragment>
      }`
  })
  const d=new Draft({silver:face},'Vincent • silvered looking glasses')
  for(let i=-2;i<=2;i++) d.panel(48+i*pitch,low,mirrorZ,span,high-low,0xffffff,'silver',[[0,0],[1,0],[1,1],[0,1]])
  const group=d.finish(ctx.scene)
  const eye=new THREE.Vector3(),lastGate=new THREE.Matrix4()
  const dimmed=[]
  let busy=false,last=-Infinity
  group.children[0].onBeforeRender=(renderer,scene,camera)=>{
    if (busy || camera.userData.nocturneReflection || !camera.isPerspectiveCamera) return
    camera.getWorldPosition(eye)
    const visible=eye.y<6.9&&Math.abs(eye.x-48)<13&&eye.z>mirrorZ+.09&&eye.z<16.3&&fit(eye,camera)
    face.uniforms.live.value=visible?1:0
    if(!visible){last=-Infinity;return}
    const stamp=performance.now(),street=eye.z>13.42
    if(stamp-last<(street?31.2:16.4)&&lastGate.equals(virtual.projectionMatrix))return
    busy=true
    last=stamp
    lastGate.copy(virtual.projectionMatrix)
    transform.multiplyMatrices(virtual.projectionMatrix,virtual.matrixWorldInverse)
    const old=renderer.getRenderTarget()
    const side=renderer.getActiveCubeFace(),level=renderer.getActiveMipmapLevel()
    const xr=renderer.xr.enabled,shadows=renderer.shadowMap.autoUpdate
    try {
      group.visible=false
      // Preserve the reflected player, traffic and the working window.
      // Respect distance limits for the fine decoration across the road.
      for(const rule of ctx.reflectionLimits){
        if(rule.range===undefined||rule.count!==undefined||!rule.mesh.visible)continue
        if((rule.x-eye.x)**2+(rule.z-eye.z)**2<(rule.range+2)**2)continue
        dimmed.push(rule.mesh)
        rule.mesh.visible=false
      }
      renderer.xr.enabled=false
      renderer.shadowMap.autoUpdate=false
      renderer.setRenderTarget(texture)
      if(!renderer.autoClear) renderer.clear()
      drawScene(renderer,scene,virtual)
    } finally {
      renderer.setRenderTarget(old,side,level)
      renderer.xr.enabled=xr
      renderer.shadowMap.autoUpdate=shadows
      for(const mesh of dimmed)mesh.visible=true
      dimmed.length=0
      group.visible=true
      busy=false
    }
  }
}
