import * as THREE from 'three'
import {drawScene} from './sceneDepth.js'
import { waterLevel } from '../city/river.js'

// The swing of either bridge leaf is visible below the skiff even if
// the camera itself is pointing at the surface, at street or roof level.
export function createRiverGlass(scene) {
  const pane=new THREE.WebGLRenderTarget(800,432,{
    minFilter:THREE.LinearMipmapLinearFilter,magFilter:THREE.LinearFilter,generateMipmaps:true
  })
  pane.texture.generateMipmaps=true
  const lens=new THREE.PerspectiveCamera()
  lens.userData.nocturneReflection=true
  lens.userData.riverReflection=true
  const map=new THREE.Matrix4()
  const ray=new THREE.Vector3(),up=new THREE.Vector3(),point=new THREE.Vector3()
  const normal=new THREE.Vector3(0,1,0),plane=new THREE.Plane()
  const bound=new THREE.Vector4(),corner=new THREE.Vector4()
  const dark=[],background=new Set(['Lune • cyclorama','Midnight • veil','Lantern halation'])
  function keepRiver(root) {
    for(const child of root.children) {
      if(!child.visible||child.userData.river||background.has(child.name))continue
      if(child.isGroup&&child.children.length) {keepRiver(child);continue}
      dark.push(child)
      child.visible=false
    }
  }
  function reflect(renderer,camera) {
    const pos=camera.position
    camera.getWorldDirection(ray)
    ray.y=-ray.y
    up.set(0,1,0).applyQuaternion(camera.quaternion)
    lens.position.set(pos.x,2*waterLevel-pos.y,pos.z)
    lens.up.set(-up.x,up.y,-up.z)
    lens.lookAt(point.copy(lens.position).add(ray))
    lens.fov=2*Math.atan(1.134/camera.projectionMatrix.elements[5])*180/Math.PI
    lens.aspect=camera.aspect
    lens.near=.046
    lens.far=Math.max(510,Math.min(1450,camera.far))
    lens.updateProjectionMatrix()
    lens.updateMatrixWorld(true)
    // Oblique near plane removes submerged hull, pilings and the submerged
    // halves of propellers. The sky uses an infinite-depth vertex shader.
    plane.set(normal,-waterLevel+.036).applyMatrix4(lens.matrixWorldInverse)
    bound.set(plane.normal.x,plane.normal.y,plane.normal.z,plane.constant)
    const m=lens.projectionMatrix.elements
    corner.set((Math.sign(bound.x)+m[8])/m[0],(Math.sign(bound.y)+m[9])/m[5],-1,(1+m[10])/m[14])
    const denominator=bound.dot(corner)
    if(denominator>.0005) {
      bound.multiplyScalar(2/denominator)
      m[2]=bound.x
      m[6]=bound.y
      m[10]=bound.z+1
      m[14]=bound.w
      lens.projectionMatrixInverse.copy(lens.projectionMatrix).invert()
    }
    map.multiplyMatrices(lens.projectionMatrix,lens.matrixWorldInverse)
    const prior=renderer.getRenderTarget()
    const oldShadow=renderer.shadowMap.autoUpdate
    dark.length=0
    keepRiver(scene)
    try {
      renderer.shadowMap.autoUpdate=false
      renderer.setRenderTarget(pane)
      drawScene(renderer,scene,lens)
    } finally {
      for(const child of dark)child.visible=true
      renderer.shadowMap.autoUpdate=oldShadow
      renderer.setRenderTarget(prior)
    }
  }
  function resize(width,height,light,high,ultra) {
    // Allocate once per quality change. A tall camera gets the same number
    // of samples per degree along the horizon as a wide camera.
    const aspect=Math.min(2.15,Math.max(.465,width/height))
    const target=light?148480:ultra?1244160:high?520192:345600
    const w=16*Math.round(Math.sqrt(aspect*target)/16)
    const h=16*Math.round(Math.sqrt(target/aspect)/16)
    if(pane.width!==w||pane.height!==h)pane.setSize(w,h)
  }
  return {
    uniforms:{bank:{value:pane.texture},projection:{value:map}},
    reflect,resize,dispose(){pane.dispose()}
  }
}
