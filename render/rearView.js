import * as THREE from 'three'
import {drawScene} from './sceneDepth.js'

// One backward-facing exposure supplies the three pieces of silver. The
// separate crops are formed on the dashboard, so losing a mirror doesn't
// change the cost of the others. Cars on the opposite kerb remain in view.
export function createRearView(renderer,scene) {
  const lens=new THREE.PerspectiveCamera(2*Math.atan(.277)*180/Math.PI,2,.67,47)
  // Reuse the previous street exposure. The wet road must never launch a
  // nested reflection pass from a mirror or replace the main eye’s plate.
  lens.userData.nocturneReflection=true
  const view=new THREE.Matrix4(),frustum=new THREE.Frustum()
  const sphere=new THREE.Sphere(),position=sphere.center
  function inFrame(camera) {
    frustum.setFromProjectionMatrix(view.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
    function sees(bit,x,y,z,r) {
      if(bit&mask)return false
      position.set(x,y,z).applyMatrix4(active.body.matrixWorld)
      sphere.radius=r
      return frustum.intersectsSphere(sphere)
    }
    return sees(4,0,1.467,.312,.129)||sees(2,.874,1.164,.547,.072)||sees(1,-.874,1.164,.547,.072)
  }
  let active,surface,frame,last=-1,yaw=0,mask=0,shots=0,draws=0,triangles=0
  function clear() {
    if(surface)surface.aftLive.value.x=0
    surface=active=null
    last=-1
  }
  function watch(car,uniforms,absent) {
    if(car!==active)clear()
    active=car
    surface=uniforms
    mask=absent
  }
  // Use the same world matrices and materials as the street. A wing
  // mirror is only a few dozen pixels high. Discard overhead trim, deep
  // interiors and decorative fittings before Three sorts the draw list.
  const plate=new THREE.Scene()
  plate.matrixWorldAutoUpdate=false
  const eligible=new WeakMap()
  const metal=/ • (?:metal|casting|rail|trim|trimGlass|glass|ornament|velvet|crystal|detail|folio|outline|wood|shadow|silhouette)$/
  const landmarks=/^(?:Parliament ward |Avenue storefronts |Wet flagstones|Shops • |Star • railings|Crossing|Enamel street|Lettered fascia|The Lark • (?:running rails|spring arches)|Curled standards|Beyond the ring|Broadway • (?:front|glass)|Diagonal crossing|Street level • |Avenue façade|Star Avenue • )/
  function select(o){
    if(!o.material)return
    if(!eligible.has(o)){
      const name=o.name
      eligible.set(o,landmarks.test(name)&&(!metal.test(name)||name.startsWith('Star • railings')))
    }
    if(eligible.get(o))plate.children.push(o)
  }
  function arrange(city){
    plate.children.length=0
    for(const o of scene.children){
      if(o===active.root||!o.visible)continue
      if(o===city) o.traverseVisible(select)
      else if(o.isSkinnedMesh){
        if(o.position.distanceToSquared(lens.position)<26*26)plate.children.push(o)
      } else if(o.isGroup||o.isInstancedMesh||!o.name||o.name.startsWith('24 • ')||
        o.name.startsWith('8 • ')||o.name.startsWith('Avenue • ')||o.name.startsWith('Lune • ')||
        o.name.startsWith('Lantern ')||o.name.startsWith('Headlamps ')||o.name.startsWith('Footlights '))plate.children.push(o)
    }
  }
  function render(time,quality,scale,city,camera) {
    if(!active)return
    const live=surface.aftLive.value
    if(quality==='Light'||(quality==='Auto'&&scale<.82)||!inFrame(camera)) {
      live.x=0
      last=-1
      return
    }
    const ultra=quality==='Ultra'||quality==='Capture',full=ultra||quality==='High',d=yaw-active.yaw
    const gap=ultra?1/34:full?1/24:1/17
    if(last>=0&&time-last<gap-.0001&&Math.abs(d)<.051)return
    if(!frame){
      frame=new THREE.WebGLRenderTarget(448,224,{depthBuffer:true})
      frame.texture.name='Looking back • road glass'
    }
    frame.setSize(ultra?768:448,ultra?384:224)
    const {x,y,z}=active.position
    const a=Math.sin(active.yaw),b=Math.cos(active.yaw)
    lens.position.set(x+a*.36,y+1.357,z+b*.36)
    lens.rotation.set(0,active.yaw,0)
    const prior=renderer.getRenderTarget()
    arrange(city)
    const count=renderer.info.render
    const start=count.calls,polys=count.triangles
    try {
      renderer.setRenderTarget(frame)
      drawScene(renderer,plate,lens)
    } finally {
      renderer.setRenderTarget(prior)
      plate.children.length=0
    }
    draws=count.calls-start
    triangles=count.triangles-polys
    shots++
    last=time
    yaw=active.yaw
    surface.aftStreet.value=frame.texture
    surface.aftEye.value.copy(lens.position)
    live.set(1,a,b)
  }
  function dispose(){
    clear()
    frame?.dispose()
  }
  function report(){return {live:!!surface?.aftLive.value.x,shots,draws,triangles}}
  return {clear,watch,render,dispose,report}
}
