import { Draft, TAU, cos, sin, tint } from './draft.js'
import { iron, gunmetal, edge, slate, brass, black, badge } from './larkBrass.js'
import { transfer } from './larkFoundry.js'

const site=41
const origin=-24
const bulbs=[0x64fcd7,0xffbe4d,0xff3731]
const sides=[-1,1]

// Keep the narrowest point of the steelwork outside the coach's swept
// volume, including the four lettering boards that project from its sides.
function span(d) {
  for(const s of sides){
    const x=3.729*s
    d.block(x,11.923,0,.691,.213,1.175,gunmetal,'metal',.098)
    d.block(x,12.137,0,.462,.537,.843,iron,'metal')
    d.block(x,12.623,0,.571,.089,1.033,brass,'metal')
    d.block(x,16.318,0,.603,.282,1.073,slate,'metal')
    d.block(x,16.507,0,.684,.088,1.187,brass,'metal')
    for(const k of sides){
      d.block(x,12.659,k*.323,.171,3.71,.143,slate,'metal')
      d.block(x,12.659,k*.396,.23,3.71,.046,edge,'metal')
      d.block(x,16.583,k*.369,.389,1.067,.219,gunmetal,'metal')
      d.rod([x,15.644,k*.347],[2.826*s,16.751,k*.347],.077,edge,'metal',4)
    }
    // Riveted diagonal ties inside the girder rather than a solid post.
    for(let j=0;j<5;j++){
      const y=12.664+.739*j, dz=j%2?.323:-.323
      d.rod([x,y,dz],[x,y+.739,-dz],.052,edge,'metal',4)
    }
    d.rod([x,12.051,0],[s*3.078,11.627,0],.132,gunmetal,'metal',4)
    d.block(s*3.444,11.772,0,1.37,.185,1.03,slate,'metal')
    d.block(x,17.586,0,.585,.134,1.177,slate,'metal')
    d.block(x,17.715,0,.405,.122,.764,brass,'metal')
    // Service ladder, junction box and the feed up the protected side.
    const u=x+s*.257
    for(const k of sides){
      d.rod([u,12.601,k*.194],[u,17.431,k*.194],.021,brass,'metal',5)
      d.block(x,13.186,k*.414,.322,.593,.076,iron,'metal')
      d.at(x,13.252,k*.46,k===1?0:Math.PI,()=>{
        transfer(d,'plate',0,0,0,.268,.467)
      })
    }
    for(let j=0;j<15;j++){
      const h=12.72+j*.318
      d.rod([u,h,-.194],[u,h,.194],.021,edge,'metal',4)
    }
    d.chain([[x,12.62,.204],[x,13.23,.347],[x,13.682,.411],
      [x,16.827,.426],[s*2.018,16.827,.426]],.038,gunmetal,'metal',6)
  }
  d.block(0,16.647,0,7.719,.242,1.017,iron,'metal')
  d.block(0,16.842,0,7.75,.118,1.173,edge,'metal')
  for(const s of sides){
    const z=.486*s
    d.block(0,16.629,z,7.893,.063,.177,brass,'metal')
    d.block(0,17.398,z,7.528,.086,.096,gunmetal,'metal')
    d.block(0,17.579,z,7.822,.118,.176,edge,'metal')
    for(let j=0;j<10;j++){
      const x=-3.675+j*.735
      d.rod([x,16.898,z],[x+.368,17.571,z],.034,slate,'metal',4)
      d.rod([x+.368,17.571,z],[x+.735,16.898,z],.034,slate,'metal',4)
    }
    d.at(0,0,0,s>0?0:Math.PI,()=>{
      d.block(0,16.877,.616,1.121,.712,.12,iron,'metal',.038)
      d.block(0,16.844,.674,1.122,.072,.122,brass,'metal')
      badge(d,0,17.241,.69,.646)
      for(const k of sides){
        transfer(d,'arch',k*2.901,16.69,.542,1.627,.161,[1.459,1.387,1.249])
        for(const h of [16.964,17.355,17.557]){
          d.rod([k*3.727,h,.467],[k*3.727,h,.604],.056,brass,'metal',6,.046,true)
        }
      }
    })
  }
}

// A hood above each Fresnel lens leaves a narrow scatter of light on
// the black enamel. Both faces read the position of their own consist.
function indicator(ctx,d,lane,facing,heads){
  const x=lane*1.635,y=16.657
  if(facing>0){
    d.block(x,y-.186,0,.674,1.639,1.214,black,'metal',.103)
    d.block(x,y-.221,0,.77,.06,1.283,brass,'metal',.131)
    d.block(x,y+1.393,0,.799,.105,1.329,edge,'metal',.142)
  }
  for(const s of sides)d.block(x+s*.282,y-.119,.606,.043,1.479,.041,brass,'metal')
  const ring=(x,y,z,r)=>Array.from({length:12},(_,j)=>[
    x+r*cos(TAU*j/12),y+r*sin(TAU*j/12),z])
  const lamps=[]
  for(let i=0;i<3;i++){
    const h=y+.094+i*.466
    d.face(ring(x,h,.613,.218),edge,'metal')
    d.face(ring(x,h,.622,.186),iron,'metal')
    // Open metal visor, a rolled lip and clamping lugs over each lens.
    for(let j=0;j<8;j++){
      const a=TAU*j/16,b=TAU*(j+1)/16
      const point=(t,z)=>[x+.208*cos(t),h+.208*sin(t),z]
      const reach=t=>.736+.178*sin(t)
      const front=point(a,reach(a)),back=point(b,reach(b))
      const panel=[point(a,.633),point(b,.633),back,front]
      d.face(panel,gunmetal,'metal')
      d.face(panel.reverse(),black,'metal')
      const rim=p=>[x+(p[0]-x)*1.074,h+(p[1]-h)*1.074,p[2]]
      d.face([front,rim(front),rim(back),back],brass,'metal')
    }
    for(const s of sides)d.panel(x+s*.228,h-.022,.636,.034,.044,brass,'metal')
    const start=d.batch('lamp').p.length/3
    d.face(ring(x,h,.64,.149),bulbs[i],'lamp')
    const halo=ctx.glow(...d.world(x,h,.746),bulbs[i],2.682,0)
    lamps.push({start,halo})
  }
  heads.push({lane:lane*facing,facing,lamps,show:-1})
}

export function signalBridge(ctx,local,regional) {
  const d=new Draft(ctx.materials,'The Lark • crossing signals')
  const heads=[]
  d.at(origin,0,site,0,()=>{
    span(d)
    for(const facing of sides)d.at(0,0,0,facing===1?0:Math.PI,()=>{
      for(const lane of sides)indicator(ctx,d,lane,facing,heads)
    })
  })
  const frame=d.finish(ctx.scene)
  ctx.nav.air(origin,11.559,site,8.362,6.648,2.021)
  const colors=frame.children.find(o=>o.material===ctx.materials.lamp).geometry.attributes.color
  ctx.updates.push(()=>{
    for(const head of heads){
      const train=head.lane<0?local:regional
      const distance=(train.z-site)*head.facing
      const approach=train.dir===-head.facing && distance> -11
      const aspect=approach?(distance<43?0:distance<76?1:2):2
      if(aspect===head.show)continue
      head.show=aspect
      for(let i=0;i<3;i++){
        const {start,halo}=head.lamps[i],on=i===aspect
        const [r,g,b]=tint(bulbs[i],on?2.27:.025)
        for(let k=start;k<start+12;k++)colors.setXYZ(k,r,g,b)
        if(halo&&typeof halo==='object')halo.opacity=on?.594:0
      }
      colors.needsUpdate=true
    }
  })
}
