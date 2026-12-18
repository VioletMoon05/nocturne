import * as THREE from 'three'
import { abs, clamp, max, mix, smooth } from './form.js'

// Only the brief foreground crossing uses a constant-alpha blend. Keep
// shared uniforms, reflections and shadow passes intact. Put the moving
// silhouette after the rest of the opaque scene so the player, vehicles
// and walls it uncovers are already present in the colour buffer.
function soften(actor,camera) {
  const items=[]
  actor.mesh.traverse(object=>{
    if(!object.isMesh)return
    const order=object.renderOrder
    const before=object.onBeforeRender,after=object.onAfterRender
    let altered=false,alpha,src,dst,mode,srcA,dstA,equation,write
    object.renderOrder=order+51
    object.onBeforeRender=function(renderer,scene,eye,geometry,material,group) {
      before.call(this,renderer,scene,eye,geometry,material,group)
      if(eye!==camera||scene.overrideMaterial||actor.visibility>=.999)return
      altered=true
      alpha=material.blendAlpha
      src=material.blendSrc
      dst=material.blendDst
      mode=material.blending
      srcA=material.blendSrcAlpha
      dstA=material.blendDstAlpha
      equation=material.blendEquation
      material.blending=THREE.CustomBlending
      material.blendEquation=THREE.AddEquation
      material.blendSrc=THREE.ConstantAlphaFactor
      material.blendDst=THREE.OneMinusConstantAlphaFactor
      material.blendSrcAlpha=THREE.ZeroFactor
      material.blendDstAlpha=THREE.OneFactor
      // A depth-only silhouette would block the light pools and
      // volumetric glow even when the walker is fully transparent.
      write=material.depthWrite
      material.depthWrite=false
      const fade=actor.visibility
      material.blendAlpha=material.side===THREE.DoubleSide?1-Math.sqrt(1-fade):fade
    }
    object.onAfterRender=function(renderer,scene,eye,geometry,material,group) {
      if(altered) {
        material.blendAlpha=alpha
        material.blendSrc=src
        material.blendDst=dst
        material.blendSrcAlpha=srcA
        material.blendDstAlpha=dstA
        material.blendEquation=equation
        material.blending=mode
        material.depthWrite=write
        altered=false
      }
      after.call(this,renderer,scene,eye,geometry,material,group)
    }
    items.push(()=>{object.renderOrder=order;object.onBeforeRender=before;object.onAfterRender=after})
  })
  return ()=>{for(const restore of items)restore()}
}

// The protected sightline ends at the player's back. Pedestrians in
// front of him stay opaque. A short easing tail prevents a cut while
// either the lens or the other guest is still moving past a shoulder.
export function foreground(a,player,camera,eye,dt,tracking){
  let cover=0
  if(tracking){
    const view=player.position,q=a.position
    const x=view.x-eye.x,z=view.z-eye.z
    const dx=q.x-eye.x,dz=q.z-eye.z
    const r=Math.sqrt(x*x+z*z)
    const depth=(dx*x+dz*z)/r
    const d=abs(dx*z-dz*x)/r
    const t=clamp(depth/r)
    const high=(mix(eye.y,view.y+1.211,t)-q.y)/a.mesh.scale.y
    const umbrella=a.promenade?.parcel==='umbrella'&&high>1.48
    const top=umbrella?2.46:a.style.seat?1.641:1.95
    const height=smooth((high+.025)/.261)*smooth((top+.13-high)/.244)
    // A raised hand hailing a cab reaches well outside the torso.
    const walker=a.promenade
    const wave=(walker?.job==='taxi'||walker?.job==='port')&&!walker.atStart&&
      walker.wait>.141&&walker.sign>.189&&walker.sign<3.568
    const threshold=wave?.928:umbrella?.773:.472
    const rim=(1-smooth((Math.sqrt(dx*dx+dz*dz)-threshold)/.504))
    const inset=threshold+.066+.115*t
    const crossing=smooth((depth+.328)/.537)*smooth((r+.032-depth)/.559)*smooth((inset-d)/.329)
    cover=height*max(rim,crossing)
  }
  // A guest can keep pace beside the player. Use separate enter
  // and exit thresholds so no one lingers as a translucent figure.
  const obscured=cover>(dt&&a.obscured ? .17 : .394)
  const progress=a.sightFade??1
  a.obscured=obscured
  a.sightFade=dt?clamp(progress+(obscured?-8.75:4.36)*dt):obscured?0:1
  a.visibility=smooth(a.sightFade)
  if(a.visibility<1) {
    if(!a.restoreForeground)a.restoreForeground=soften(a,camera)
  }else if(a.restoreForeground){
    a.restoreForeground()
    a.restoreForeground=null
  }
}
