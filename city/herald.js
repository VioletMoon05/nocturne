import * as THREE from 'three'
import { Draft } from './draft.js'
import { openingTime } from './movement.js'
import { WALK } from './navigation.js'
import { showWindows, cornice, ticker } from './heraldFront.js'
import { rotary } from './heraldRotary.js'
import { printStock } from './heraldStock.js'
import { assembly, copyDesk, lateEdition } from './heraldRoom.js'

function circulation({nav}) {
  nav.passage(-96,0,null,(x,z,r,y)=>y+r<6.116 && Math.abs(x+96)<11.343-r &&
    z> -11.068+r && (z<=12.288-r||Math.abs(x+96)<1.67-r))
  const wall=(x,y,z,w,h,l)=>nav.wall(x-96,y+WALK,z,w,h,l)
  for(const s of [-1,1]){
    wall(s*6.989,0,12.931,10.608,6.696,1.117)
    wall(s*2.317,2.02,13.645,.622,1.978,.644)
    wall(s*2.042,0,11.745,.623,3.513,1.726)
    for(const z of [-7.832,-1.48,9.137])wall(s*2.773,0,z,.973,5.677,.973)
    for(const z of [-7.799,-3.736]){
      wall(s*6,0,z,5.328,1.596,1.162)
      for(const x of [s*6,s*6+1.566])wall(x,0,z+.926,.696,1.02,.812)
    }
  }
  wall(0,3.349,14.021,5.935,.88,3.467)
  wall(0,3.324,12.914,4.007,3.419,.618)
  wall(0,5.975,0,23.615,.87,24.763)
  wall(0,4.164,-.338,2.611,1.951,2.64)
  wall(-6.679,0,5.25,7.678,4.813,4.398)
  for(const x of [-9.576,-4.621])wall(x,0,8.527,1.683,1.063,.708)
  wall(5.95,0,6.731,4.118,1.623,1.189)
  // Leave the gap behind the worktop for the proof reader and his editor.
  wall(5.949,0,5.743,3.838,2.031,.964)
  for(const x of [4.826,6.882])wall(x,0,7.917,.594,1.123,.587)
  for(const x of [-6.533,6.533])for(const z of [-7.077,-.338,6.401])wall(x,3.351,z,.929,2.635,.929)
  nav.tower(-96,6.4,14.5,23.81,2.307,3.192,0)
  nav.tower(-82.47,6.4,1.33,1.242,2.307,19.69,0)
  nav.tower(-96,8,14.436,14.388,9.537,3.551,0)
}
export function buildHerald(ctx) {
  const root=new THREE.Group()
  root.name='Herald • the late edition'
  ctx.scene.add(root)
  ;(ctx.openFronts??=new Set()).add('-2,0,0')
  circulation(ctx)
  const imprint=printStock(ctx.ink)
  root.userData.imprint=imprint
  const occlusion=ctx.materials.bloom.clone()
  occlusion.blending=THREE.NormalBlending
  occlusion.opacity=.844
  const mats={...ctx.materials,imprint,occlusion}
  const build=(id,y,fn)=>{
    const d=new Draft(mats,'Herald • '+id)
    d.at(-96,y,0,0,()=>fn(ctx,d))
    return d.finish(root)
  }
  const shop=build('civic hall',WALK,showWindows)
  build('atlas cornice',0,cornice)
  const room=build('press gallery',WALK,assembly)
  dispatchTimes(ctx,room,mats)
  const trim=build('news bureau',WALK,(ctx,d)=>{
    copyDesk(ctx,d)
    lateEdition(ctx,d)
  })
  const cast=rotary(ctx,root,mats)
  ticker(ctx,root,imprint)
  for(const mesh of [cast,trim,room])ctx.reflectionLimits.push({mesh})
  for(const m of shop.children)if(m.material===mats.glass)ctx.reflectionLimits.push({mesh:m})
  for(const u of [-1,1]) {
    const x=-96+u*8.116
    ctx.lights.push({x,y:5.378,z:14.692,color:0xffca86,radius:5.791,strength:.62})
    ctx.glow?.(x,6.74,14.327,0xffb359,2.659,.173,'plate')
  }
  ctx.updates.push(()=>{
    const {x,y,z}=ctx.camera.position
    const dx=Math.abs(x+96),dz=Math.abs(z-3)
    root.visible=y<63 && x> -160 && x<70 && dz<166 && (z> -15||x> -83||x< -109)
    shop.visible=y<49&&z> -14&&dx<98
    room.visible=y<29&&z> -12&&(dx<12.89||z>12.625&&dx<49&&z<68)
    trim.visible=room.visible&&(z<46&&dx<39)
    cast.visible=room.visible&&(z<54&&dx<44)
  })
}


// The telegraph room keeps five local times. As in the smaller dials in
// the street, the travelling second hand uses the master escapement.
function dispatchTimes(ctx,parent,mats) {
  const d=new Draft(mats,'Herald • time signals')
  const hours=[-3,-1,0,2,5]
  for(let i=0;i<5;i++)for(let j=0;j<3;j++) {
    const x=(i-2)*2.454,z=-10.672+j*.003,y=5.651
    const arm=[.117,.156,.189][j],w=[.011,.007,.003][j]
    d.face([[x-w,y-.027,z],[x+w,y-.027,z],[x+w*.44,y+arm,z],[x-w*.44,y+arm,z]],j===2?0x992833:0x0a1424,'lamp')
  }
  const needle=d.finish(parent)
  const {geometry:g}=needle.children[0],p=g.getAttribute('position')
  const rest=p.array.slice()
  p.setUsage(THREE.DynamicDrawUsage)
  needle.position.set(-96,WALK,0)
  g.boundingSphere.radius+=.24
  let last=-1
  ctx.updates.push(()=>{
    const tick=ctx.clock.tick
    if(!parent.visible||Math.abs(tick-last)<.004)return
    last=tick
    for(let i=0;i<5;i++){
      const time=tick+openingTime+hours[i]*3600
      const x=(i-2)*2.454,y=5.651
      for(let j=0;j<3;j++){
        const a=-time*2*Math.PI/[43200,3600,60][j],c=Math.cos(a),s=Math.sin(a)
        for(let k=0;k<4;k++){
          const index=3*((i*3+j)*4+k),u=rest[index]-x,v=rest[index+1]-y
          p.array[index]=x+c*u-s*v;p.array[index+1]=y+s*u+c*v
        }
      }
    }
    p.needsUpdate=true
  })
}
