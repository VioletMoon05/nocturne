import { ports } from './soundingLights.js'
import * as THREE from 'three'
import { waterLevel } from './river.js'
import { forge } from './soundingHull.js'
import { finish } from './soundingSkin.js'
import { spray, flash } from './soundingMist.js'

const speed=12.81,period=16.7
const smooth=THREE.MathUtils.smoothstep

export function sounding(ctx,root) {
  const group=new THREE.Group(),depth=new THREE.Scene()
  group.name='The Sounding'
  root.add(group)
  const light=ports(ctx)
  const state=group.userData.sounding={position:new THREE.Vector3(),rise:0,pulse:0}
  const uniforms={
    run:{value:new THREE.Vector4()},dive:{value:0},time:{value:0},
    skiff:{value:new THREE.Vector2()},screen:{value:360}
  }
  const run=uniforms.run.value
  const bounds=new THREE.Sphere(state.position,33.2)
  for(const school of [false,true]){
    const mesh=(school?flash:forge)(group,finish(uniforms,school,false))
    mesh.geometry.boundingSphere=bounds
    const copy=new THREE.Mesh(mesh.geometry,finish(uniforms,school,true))
    copy.name=mesh.name+' • refraction'
    depth.add(copy)
  }
  const mist=spray(group,uniforms)
  mist.geometry.boundingSphere=bounds
  mist.frustumCulled=true
  ctx.water?.addSounding?.({depth,bounds,run,uniforms})
  let phase=-6,north=true,visiting=false,cool=0,lastX=Infinity,lastZ=Infinity
  ctx.updates.push((dt,t,people)=>{
    const b=people?.state?.boat,p=people?.hero?.position
    const underWay=b?.active&&b.position
    const rail=p&&p.x>210.42&&p.z>18.67&&p.z<33.5
    const visitor=!underWay&&p&&p.x<242&&(rail||p.x>212&&(p.z> -101&&p.z< -79||p.z>2&&p.z<48))
    // Arrivals through the pocket guide and arrivals on foot both have
    // time to see the cold light and the leading school before the breach.
    const jumped=p&&((p.x-lastX)**2+(p.z-lastZ)**2)>81
    if(p){lastX=p.x;lastZ=p.z}
    const old=phase
    cool=Math.max(0,cool-dt)
    phase+=dt
    if(phase>period*.5){phase-=period;north=!north}
    // The Vesper looks back towards the west bank while the bridge
    // closes. Synchronise by travel, including a launch from the berth.
    if(underWay&&b.automatic&&!b.returning&&b.travel> -6&&b.travel<169) {
      north=true
      phase=(b.travel-99.23)/12.98
    } else if(visitor&&(jumped||!visiting&&cool<=0&&(Math.abs(phase)>4.6||north!==(p.z<0)))) {
      north=p.z<0
      phase=-3.97
      cool=period
    }
    visiting=visitor
    const q=phase*speed
    run.set(north?246.33:239.23,north?-132.48:16.47,phase,north?-1:1)
    const x=run.x+.0037*q*q,z=run.y+run.w*q
    const boat=uniforms.skiff.value
    let dive=0
    if(underWay||b?.moored)boat.set(b.position.x,b.position.z)
    else boat.set(-1000,-1000)
    if(underWay) {
      // A boat under hand steering may cut directly across the animal.
      // Sample the length of the back and sound before they can touch.
      let d=1e6
      for(let i=-15;i<=15;i+=5) {
        const u=q+i
        d=Math.min(d,(boat.x-run.x-.0037*u*u)**2+(boat.y-run.y-run.w*u)**2)
      }
      dive=13.14*(1-smooth(Math.sqrt(d),12.37,22.61))
    }
    uniforms.time.value=t
    uniforms.screen.value=(ctx.renderer?.domElement?.height||720)*.5
    uniforms.dive.value=dive
    const h=11.889*Math.exp(-.136*phase*phase)-9.953-dive
    state.position.set(x,waterLevel+h,z)
    state.rise=smooth(h,-7.56,1.936)
    if(old<0&&phase>=0&&phase<.5&&dive<.613)state.pulse++
    mist.visible=Math.abs(phase)<3.83&&dive<2.28
    const close=state.position.distanceToSquared(ctx.camera.position)<179*179
    group.visible=depth.visible=close&&Math.abs(phase)<5.65
    light(run,t,dive,group.visible)
  })
}
