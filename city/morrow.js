import * as THREE from 'three'
import { Draft, HALF } from './draft.js'
import { WALK } from './navigation.js'
import { morrowPrint } from './morrowPrint.js'
import { companyGlass } from './morrowCabinets.js'
import { clockHouse, eastOwl } from './morrowStone.js'
import { meridianHall, windowArcade } from './morrowHall.js'
import { quarterSurface } from './quarterSurface.js'
import { watchPrint } from './morrowInlays.js'
import { watchGalleries } from './morrowGalleries.js'

export function buildMorrow(ctx){
  const root=new THREE.Group()
  root.name='Morrow & Sons • scientific instruments'
  ctx.scene.add(root)
  const faces=ctx.openFronts??=new Set(),fronts=ctx.quarterFronts??=new Set()
  for(const key of ['0,-2,0','0,-2,1']){faces.add(key);fronts.add(key)}
  const mats={...ctx.materials,...quarterSurface(ctx),...morrowPrint(ctx),...companyGlass(ctx),...watchPrint(ctx)}
  ctx.nav.passage(0,-96,null,(x,z,r,y)=>y+r<4.11 && z> -91.665+r && Math.abs(x)<2.671-r)
  ctx.nav.wall(0,2.544,-91.806,.848,.979,1.194)
  const dial=new THREE.Group()
  dial.name='Morrow • Clock mechanism'
  root.add(dial)
  function build(main){
    const d=new Draft(mats,main?'Morrow • Southern sky':'Morrow • The night watch')
    d.at(main?0:13,WALK,main?-83:-96,main?0:HALF,()=>{
      windowArcade(ctx,d,main)
      if(main)clockHouse(ctx,d,dial)
      else eastOwl(ctx,d)
      const volume=(x,y,z,w,h,t,high=false)=>{
        const axes=[...d.world(x,y,z),main?w:t,h,main?t:w]
        ctx.nav.wall(...axes)
        if(high){
          ctx.nav.air(...axes)
          ctx.nav.tower(...axes,.123)
        }
      }
      if(main){
        for(const s of [-1,1]){
          volume(s*7.466,0,.27,9.398,3.404,.73)
          volume(s*6.361,5.716,1.221,2.526,14.662,2.185,true)
        }
        volume(0,3.392,-.731,5.526,.819,.329)
        volume(0,6.133,1.426,10.643,10.324,2.976,true)
        volume(0,16.213,1.669,3.556,5.728,1.702,true)
      }else{
        volume(0,0,.27,24.23,3.836,.73)
        volume(0,6.216,1.348,16.796,6.741,2.816,true)
        volume(0,6.339,3.582,4.36,4.04,1.562,true)
        volume(0,12.682,.621,5.226,5.829,1.746,true)
      }
      watchGalleries(ctx,d,dial,main,volume)
      volume(0,3.692,.462,24.069,.462,.989)
      volume(0,4.081,.638,11.539,2.67,1.53)
      volume(main?-9.874:9.442,4.182,2.026,.427,5.821,2.213,true)
    })
    return d.finish(root)
  }
  const south=build(true),east=build(false)
  const inside=new Draft(mats,'Morrow • Orrery')
  const interior=new THREE.Group()
  interior.name='Meridian Hall'
  root.add(interior)
  inside.at(0,WALK,-83,0,()=>meridianHall(ctx,interior,inside))
  inside.finish(interior)
  ctx.reflectionLimits.push({mesh:interior})
  const backdrop=new Draft(mats,'Morrow • distant planetarium')
  backdrop.panel(0,0,-83.818,10,4.552,0x111529,'dark')
  backdrop.panel(0,.263,-83.787,2.783,2.816,0x213e5b,'dark')
  for(const s of [-1,1]){
    backdrop.panel(s*2.324,.39,-83.758,.144,2.82,0x996340,'dark')
    backdrop.panel(s*1.897,1.513,-83.744,.152,.669,0xffd385,'dark')
  }
  backdrop.ball(0,1.718,-83.782,.293,.293,.105,0xffde95,'dark',9)
  const stars=backdrop.finish(root)
  ctx.reflectionLimits.push({mesh:stars})
  for(const group of [south,east])for(const mesh of group.children){
    if(mesh.material===mats.metal||mesh.material===mats.ashlar||mesh.material===mats.marble)
      ctx.reflectionLimits.push({mesh,x:4,z:-86,range:34})
  }
  const distant=new Draft(mats,'Morrow • distant shutters')
  for(const a of [0,HALF])distant.at(0,0,-96,a,()=>{
    distant.panel(0,0,13,24.16,6.84,0x131b2b,'dark')
    distant.panel(0,4.431,13.011,8.962,1.568,0xaa7a5a,'shade')
  })
  const shell=distant.finish(ctx.scene)
  ctx.reflectionLimits.push({mesh:shell})
  ctx.updates.push(()=>{
    const {x,y,z}=ctx.camera.position,v=z+96,r2=x*x+v*v
    root.visible=y<89 && r2<171*171
    shell.visible=!root.visible
    if(!root.visible)return
    const near=r2<38*38 || y>15
    dial.visible=south.visible=near||v>8.35
    east.visible=near||x>7.87
    interior.visible=r2<64*64 && y<15.75 && v>0 && Math.abs(x)<v*.89+6
    stars.visible=!interior.visible&&south.visible
  })
}
