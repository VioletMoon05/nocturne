import * as THREE from 'three'
import { waterLevel, riverX } from '../city/river.js'
import { height } from './swell.js'
import { createRiverGlass } from './riverGlass.js'
import { createRiverLights } from './riverLights.js'
import { chart } from './riverChart.js'
import { windTile } from './riverWind.js'
import { weather } from './squall.js'
import { rippleTexture, riverVertex, riverFragment } from './riverSurface.js'
import { createSillage } from './sillage.js'

const fade=(x,start,end)=>1-THREE.MathUtils.smoothstep(x,start,end)

export function createWater(context) {
  const {scene,camera}=context
  const lamps=[],boats=[]
  function lamp(x,y,z,color=0xffb153,power=1) {
    const light={x,y,z,color:new THREE.Color(color),power}
    lamps.push(light)
    return light
  }
  function reflect(root) {
    if(root?.userData)root.userData.river=true
    return root
  }
  function addBoat(root) {
    if(root&&!boats.includes(root))boats.push(reflect(root))
    return root
  }
  const mirror=createRiverGlass(scene)
  const city=createRiverLights(lamps)
  let sounding=null,under=null,shallow=false
  const clearColour=new THREE.Color()
  const uniforms={
    ...mirror.uniforms,...city.uniforms,
    tide:{value:0},centre:{value:0},
    course:{value:new THREE.Vector4(-1000,0,0,1)},
    helm:{value:new THREE.Vector2()},
    hull:{value:new THREE.Matrix4()},
    through:{value:null},hasDepth:{value:false},transit:{value:new THREE.Vector4()},
    descent:{value:0},
    hasMirror:{value:false},boatExists:{value:false},fleck:{value:rippleTexture()},
    soundings:{value:null},wind:{value:windTile()},squall:weather,
    mirrorBlend:{value:1},lampBlend:{value:1},
    moonBearing:{value:new THREE.Vector3(.251,.396,-1).normalize()}
  }
  const geometry=new THREE.PlaneGeometry(2,2,180,250)
  let close=geometry,low=null
  function resize(width,height,light,high,ultra) {
    if(light&&!low)low=new THREE.PlaneGeometry(2,2,132,194)
    close=light?low:geometry
    shallow=light
    mirror.resize(width,height,light,high,ultra)
  }
  const distant=new THREE.PlaneGeometry(2,2,16,144)
  // A single bound around each bend cuts diagonally into the hotel
  // cameras on wide displays. Follow the banks all the way around.
  const reaches=[-515,-468,-425,-392,-352,-315,-274,-235,-205,-170,
    184,223,263,307,350,387,432,473,515]
  const bounds=reaches.slice(1).map((to,i)=>{
    const from=reaches[i],a=riverX(from),b=riverX(to)
    return new THREE.Box3(
      new THREE.Vector3(Math.min(a,b)-64,waterLevel-.5,from),
      new THREE.Vector3(Math.max(a,b)+64,waterLevel+.8,to))
  })
  const frustum=new THREE.Frustum(),view=new THREE.Matrix4()
  const sillage=createSillage(scene,uniforms)
  const material=new THREE.ShaderMaterial({
    uniforms,vertexShader:riverVertex,fragmentShader:riverFragment,
    side:THREE.DoubleSide,toneMapped:false
  })
  const mesh=new THREE.Mesh(geometry,material)
  mesh.name='Rivergate • broken gold'
  mesh.frustumCulled=false
  mesh.renderOrder=3
  scene.add(mesh)
  const unit=new THREE.Vector3(1,1,1)
  mesh.onBeforeRender=(renderer,stage,eye)=>{
    if(eye!==camera)return
    if(uniforms.hasMirror.value)mirror.reflect(renderer,eye)
    if(uniforms.hasLamps.value)city.update(renderer,eye)
    if(uniforms.hasDepth.value) {
      // Only the creature and its escort need an underwater image. Both
      // reuse the exterior meshes and share the same time and station.
      if(!under)under=new THREE.WebGLRenderTarget(1,1)
      const height=shallow?168:272
      under.setSize(Math.round(height*eye.aspect),height)
      const prior=renderer.getRenderTarget()
      const alpha=renderer.getClearAlpha()
      renderer.getClearColor(clearColour)
      try{
        renderer.setRenderTarget(under)
        renderer.setClearColor(0,0)
        renderer.clear()
        renderer.render(sounding.depth,eye)
        uniforms.through.value=under.texture
      } finally {
        renderer.setClearColor(clearColour,alpha)
        renderer.setRenderTarget(prior)
      }
    }
  }
  function update(state,dt,t) {
    const {x,y,z}=camera.position
    const d=Math.abs(riverX(z)-x)
    camera.updateMatrixWorld()
    frustum.setFromProjectionMatrix(view.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
    mesh.visible=(x>132 || y>29) && bounds.some(b=>frustum.intersectsBox(b))
    const open=mesh.visible&&y>waterLevel+.019
    // From a high deck the reflected banks give way to the much smaller
    // directional atlas. Only the full mirror needs a second city draw.
    const mirrorBlend=fade(y,24,34)*fade(d,72,92)
    const lampBlend=fade(y,105,146)*fade(d,108,141)
    uniforms.mirrorBlend.value=mirrorBlend
    uniforms.lampBlend.value=lampBlend
    uniforms.hasMirror.value=open&&mirrorBlend>0
    uniforms.hasDepth.value=!!(uniforms.hasMirror.value&&sounding?.depth.visible&&frustum.intersectsSphere(sounding.bounds))
    if(uniforms.hasDepth.value) {
      uniforms.transit.value.copy(sounding.run)
      uniforms.descent.value=sounding.uniforms.dive.value
    }
    mesh.geometry=uniforms.hasMirror.value ? close : distant
    uniforms.hasLamps.value=open&&lampBlend>0&&lamps.length>0
    uniforms.tide.value=t
    uniforms.centre.value=Math.min(510,Math.max(-510,z))
    const boat=state.boat
    uniforms.boatExists.value=!!boat?.position&&(boat.active||boat.moored)
    if(boat?.position) {
      const {position:p,yaw,speed,steer,quaternion}=boat
      uniforms.course.value.set(p.x,p.z,Math.sin(yaw),Math.cos(yaw))
      uniforms.helm.value.set(boat.active?THREE.MathUtils.smoothstep(Math.abs(speed),.2,13):0,steer||0)
      uniforms.hull.value.compose(p,quaternion,unit).invert()
    }
    sillage.update(boat,dt,t)
  }
  function report() {
    return {lamps:lamps.length,boats:boats.length,mirror:uniforms.hasMirror.value,visible:mesh.visible,
      triangles:mesh.visible?mesh.geometry.index.count/3:0,light:close!==geometry}
  }
  function dispose() {
    sillage.dispose()
    mirror.dispose()
    city.dispose()
    under?.dispose()
    sounding?.depth.traverse(m=>m.material?.dispose())
    geometry.dispose()
    low?.dispose()
    distant.dispose()
    material.dispose()
    uniforms.fleck.value.dispose()
    uniforms.soundings.value?.dispose()
    uniforms.wind.value.dispose()
    mesh.removeFromParent()
  }
  // Both the submerged geometry and the lamp image render into separate
  // targets, so a compile of the main stage alone misses their programs.
  function prepare(link) {
    return Promise.all([city.prepare(link),sounding&&link(sounding.depth,camera)])
  }
  function addSounding(passage){sounding=passage}
  function berth(root){
    uniforms.soundings.value?.dispose()
    uniforms.soundings.value=chart(root)
  }
  return {prepare,level:waterLevel,height,lamp,reflect,addBoat,addSounding,berth,update,resize,report,dispose}
}
