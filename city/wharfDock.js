import { Draft, HALF, TAU, cos, sin, tint } from './draft.js'
import { iron, bronze, copper, brass, glint, honey, pearl, red } from './tidework.js'
import { openings } from './wharfPlan.js'
import { Tidal } from './tideSkin.js'
import { quayStores } from './quayStores.js'
import { portCrane } from './quayDerrick.js'
import { fish } from './wharfCatch.js'
import { bays } from './riverBays.js'

const rope=0xa7744c,steel=0x495061,teak=0xac674a
const sides=[-1,1]
const pts=(n,f)=>Array.from({length:n+1},(_,j)=>f(j/n))

function timber(ctx,d,near){
  for(const v of [3.192,18.282]){
    const u=220.111
    d.column(u,1.119,v,.059,.849,iron,'metal',.047,5)
    d.column(u,1.929,v,.139,.269,tint(0xffc270,1.711),'lamp',.184,6)
    d.column(u,2.197,v,.187,.127,copper,'metal',.043,7)
    glint(ctx,d,u,2.039,v,honey,1.043,2.814,.58)
    ctx.lights.push({x:u,y:2.035,z:v,radius:6.341,color:honey,strength:1.314})
    ctx.nav.wall(u,.084,v,.296,2.388,.311,true)
  }
  ctx.nav.wall(212.438,.119,3.467,.776,.517,.621)
  ctx.nav.wall(212.438,.119,18.041,.776,.517,.621)
  for(const [a,b] of openings)for(const v of [a,b]){
    const post=211.848
    d.column(post,.141,v,.145,.877,bronze,'metal',.104,8)
    d.column(post,.977,v,.139,.133,brass,'metal',.145,8)
    ctx.nav.wall(post,0,v,.274,1.113,.274,true)
  }
  const marker=(a,b)=>near.rod([a,.133,b-.057],[a,.133,b+.057],.035,brass,'metal',3)
  for(const v of [4.644,16.8])for(let j=0;j<7;j++)marker(212.174,v+j*.192-.579)
}

function derrick(ctx,d,land,market){
  const x=216.25,z=10.75,angle=-.452
  land.at(x,0,z,angle,()=>portCrane(land))
  d.at(x,0,z,angle,()=>{
    d.column(-.635,9.432,0,.096,.231,tint(red,2.147),'lamp',.094,6)
    glint(ctx,d,-.631,9.544,0,red,.885,2.76,.376)
    glint(ctx,d,-1.864,5.587,.704,honey,1.373,3.429,.389)
    for(const s of sides){
      const v=s*1.122
      d.block(0,3.382,v,2.764,.119,.184,bronze,'metal')
      d.block(0,3.392,v,2.19,.056,.191,pearl,'lamp')
      glint(ctx,d,0,3.313,v,honey,.612,1.99,.254)
    }
  })
  // Two blocks take the weight of a woven basket. The complete tackle
  // hangs from the same point as the sheave when it rocks on the tide.
  const net=new Draft(ctx.materials,'Lanternfish • the brailer')
  for(const s of sides){
    net.rod([s*.14,0,0],[s*.096,-2.078,0],.024,steel,'metal',4)
    net.rod([s*.085,-2.204,0],[s*.38,-3.047,.239],.021,rope,'metal',4)
    net.rod([s*.085,-2.204,0],[s*.38,-3.047,-.239],.021,rope,'metal',4)
  }
  net.rod([0,-2.117,-.094],[0,-2.117,.094],.159,teak,'metal',10,.159,true)
  const weave=(t,j)=>{
    const a=t*TAU,r=.454+.219*sin(j*.546)
    return [r*cos(a),-3.043-j*.161,r*sin(a)]
  }
  for(let j=0;j<6;j++){
    net.chain(pts(16,t=>weave(t,j)),j===0?.048:.021,rope,'metal',4)
    for(let i=0;i<14;i++){
      const t=i/14
      for(const s of sides)net.rod(weave(t,j),weave(t+s/28,j+1),.011,brass,'metal',3)
    }
  }
  const scale=[0x1a3547,0x4e727b,0xabcac9,0xc0c3a3,0x98afa9,0x456975]
  for(let j=0;j<4;j++)for(let i=0;i<5;i++){
    const u=(i-2)*.199
    net.at(u*sin(j*HALF),-3.863+j*.208,u*cos(j*HALF),j*HALF+(i%2)*Math.PI,()=>{
      fish(net,.789-.079*Math.abs(i-2),scale)
    })
  }
  const basket=net.finish(market)
  basket.position.set(x+5.121*cos(angle),7.928,z-5.121*sin(angle))
  basket.rotation.y=angle
  ctx.updates.push((dt,t)=>{
    basket.rotation.x=.033*sin(1.365*t)+.017*sin(1.587*t)
    basket.rotation.z=.025*sin(1.262*t+.28)
  })
  ctx.lights.push({x,y:3.047,z:10.782,radius:6.951,color:0xffbb73,strength:1.376})
  ctx.nav.air(x,0,z,9.61,9.827,5.14)
}

export function workPier(ctx,d,near,market){
  const land=new Tidal(ctx.materials.quayIron,'the fish landing')
  quayStores(land,near)
  timber(ctx,d,near)
  derrick(ctx,d,land,market)
  const goods=land.finish(market)
  bays(goods.children,7.9,7,10.75)
}
