import * as THREE from 'three'
import { Draft, HALF } from './draft.js'
import { WALK } from './navigation.js'
import { jadePrint } from './jadePrint.js'
import { lacquer } from './jadeLacquer.js'
import { festival } from './jadeFestival.js'
import { cornerDragon, festoons, blue } from './jadeEaves.js'
import { repousse } from './jadeRepousse.js'
import { festivalFans } from './jadeFans.js'
import { balconies, roofLantern } from './jadePavilion.js'
import { jewelCases, shopCorner } from './jadeCommerce.js'
import { jadeFront } from './jadeShops.js'
import { court, liquidFloor, fountainDrops } from './jadeCourt.js'
import { quarterSurface } from './quarterSurface.js'

// The actual passages around the two sides of the court stay continuous
// for shoes and for the full orbit radius at the back of the shoulder.
function through(x,z,r,y){
  const u=x-48,v=z+96
  if(y+r>4.022)return false
  if(Math.abs(u)<2.966-r && v>=0)return true
  if(Math.abs(v)<2.966-r && u<=0)return true
  return u> -4.91+r && u<4.668-r && v> -4.668+r && v<4.91-r
}

export function buildJadeArcade(ctx){
  const root=new THREE.Group()
  root.name='Jade Dragon • Orchard and Park'
  ctx.scene.add(root)
  const faces=ctx.openFronts??=new Set()
  faces.add('1,-2,0');faces.add('1,-2,3')
  const fronts=ctx.quarterFronts??=new Set()
  fronts.add('1,-2,0');fronts.add('1,-2,3')
  const mats={...ctx.materials,...quarterSurface(ctx),...jadePrint(ctx),...lacquer(ctx),
    water:liquidFloor(ctx.materials.slate.map,ctx.materials.marble?.userData?.veins)}
  ctx.nav.passage(48,-96,null,through)
  ctx.nav.wall(48,0,-96,2.863,2.59,2.863,true)
  ctx.nav.wall(48,2.51,-96,1.5,1.7,1.5,true)
  for(const [u,v] of [[-4.371,-4.341],[4.371,-4.341],[4.341,4.371]]){
    ctx.nav.wall(48+u,0,-96+v,.573,4.477,.573,true)
  }
  function front(south){
    const d=new Draft(mats,'Jade Dragon • '+(south?'Orchard':'Park'))
    d.at(south?48:35,WALK,south?-83:-96,south?0:-HALF,()=>{
      jadeFront(ctx,d,south)
      balconies(ctx,d,south)
      jewelCases(d,south)
      const volume=(x,y,z,w,h,t,upper=false)=>{
        const args=[...d.world(x,y,z),south?w:t,h,south?t:w]
        ctx.nav.wall(...args)
        if(upper){
          ctx.nav.air(...args)
          ctx.nav.tower(...args,.131)
        }
      }
      for(const s of [-1,1]){
        volume(s*7.69,0,.21,8.933,2.851,.617)
        volume(s*3.812,0,.254,.784,3.471,.721)
        volume(s*7.69,2.799,.94,8.719,1.786,1.459)
      }
      volume(0,4.211,.58,6.537,1.595,1.237)
      volume(south?9.29:-9.29,3.481,2.015,.441,5.882,2.528,true)
      volume(0,5.711,.819,24.57,1.617,1.861,true)
      volume(0,6.218,1.241,10.393,south?7.622:9.432,2.363,true)
    })
    return d.finish(root)
  }
  const south=front(true),west=front(false)
  const over=new Draft(mats,'Jade Dragon • Festival lights')
  cornerDragon(ctx,over)
  repousse(over)
  festivalFans(ctx,over)
  roofLantern(ctx,over)
  shopCorner(over)
  festoons(ctx,over)
  festival(ctx,over)
  // The warm spill on the opposite pavement comes from the street lamp
  // at the northeast corner of the Ruby. It also rims a crossing coat.
  ctx.lights.push({x:13.672,y:3.47,z:-61.212,color:0xffb577,radius:7.628,strength:1.687})
  const street=over.finish(root)
  const inside=new Draft(mats,'Jade Dragon • The pearl court')
  inside.at(48,WALK,-96,0,()=>court(ctx,inside))
  const hall=inside.finish(root)
  fountainDrops(ctx,hall)
  ctx.reflectionLimits.push({mesh:hall})
  // Keep both portals opaque beyond the court's draw distance. Suggest
  // the two runs of lamps and a pearl, all in a single unlit batch.
  const inset=new Draft(mats,'Jade Dragon • distant lanterns')
  for(const a of [0,-HALF])inset.at(48,WALK,-96,a,()=>{
    inset.panel(0,-.12,12.36,9.111,4.67,0x171424,'dark')
    inset.panel(0,.215,12.39,4,2.88,0x382231,'dark')
    inset.panel(0,1.287,12.421,.477,.609,0xffedb8,'dark')
    for(const s of [-1,1]){
      inset.panel(s*2.573,.052,12.38,.091,3.95,0x984422,'dark')
      for(let k=0;k<3;k++)inset.panel(s*(.831+.408*k),1.958+k*.573,12.423,.201+.136*k,.324+.146*k,k%2?0xb32836:0xffac54,'dark')
    }
  })
  const lamps=inset.finish(root)
  ctx.reflectionLimits.push({mesh:lamps})
  for(const group of [south,west,street])for(const mesh of group.children){
    if(mesh.material===mats.metal || mesh.material===mats.marble)ctx.reflectionLimits.push({mesh,x:39,z:-87,range:32})
  }
  // Aerial and far oblique visibility. Always close the hollow ground
  // storey even if the detailed street and its reflections are culled.
  const backdrop=new Draft(mats,'Jade Dragon • distant arcade')
  for(const a of [0,-HALF])backdrop.at(48,0,-96,a,()=>{
    backdrop.panel(0,0,13,24.15,6.87,blue,'dark')
    backdrop.panel(0,4.472,13.02,7,1.39,0xe89753,'shade')
  })
  const shell=backdrop.finish(ctx.scene)
  ctx.reflectionLimits.push({mesh:shell})
  ctx.updates.push((dt,t)=>{
    const p=ctx.camera.position,u=p.x-48,v=p.z+96,r2=u*u+v*v
    root.visible=r2<167*167 && p.y<82
    shell.visible=!root.visible
    if(!root.visible)return
    const inBlock=Math.abs(u)<13.7&&Math.abs(v)<13.7&&p.y<7.3
    const oblique=r2<39*39 || p.y>14
    south.visible=inBlock||oblique||v>10.43
    west.visible=inBlock||oblique||u< -10.43
    hall.visible=inBlock || (p.y<18&&r2<71*71&&((v>11 && Math.abs(u)<v*3.6+8)||(u< -11 && Math.abs(v)<-u*3.6+8)))
    lamps.visible=!hall.visible
    if(hall.visible)mats.water.uniforms.uTime.value=t
  })
}
