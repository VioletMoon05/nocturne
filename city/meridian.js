import * as THREE from 'three'
import { bay, gardenView } from './sight.js'
import { Draft, rectangle, BLACK, BLUE, COBALT, BRONZE, BRASS, LIGHT, HALF, TAU, sin, cos, tint, random } from './draft.js'
import { lamp, fluted } from './ornament.js'
import { loggiaBay } from './meridianLoggia.js'
import { label } from './finishes.js'
import { ROOF } from './navigation.js'
import { balustrade, cornLamp } from './parapet.js'
import { glasshouse } from './garden.js'
import { pavement } from './pavers.js'
import { fountain } from './fountain.js'
import { meridianGrille } from './crescentWalk.js'
import { lunarGate } from './gardenSkySigns.js'
import { opalPolish } from './opalPolish.js'

const brass=0xb9794e, bronze=0x704541, azure=0x13213d

function bridge(ctx,d) {
  d.block(24,-.456,-6,22.61,.455,4.391,0x131f3a,'marble',.17)
  d.block(24,-.547,-6,22.649,.102,4.479,bronze,'metal',.174)
  d.block(24,-.844,-6,22.61,.318,4.2,BLUE,'stone',.184)
  if(!ctx.art)d.block(24,.002,-6,22.689,.013,3.8,0x223351,'marble')
  for(const s of [-1,1]) {
    const z=-6+s*1.992
    balustrade(d,24,0,z,22.994,false)
    if(ctx.art)meridianGrille(d,z,s)
    ctx.nav.wall(24,ROOF,z,22.992,.99,.13)
    d.block(24,.013,z-s*.297,22.784,.015,.037,bronze,'metal')
    d.block(24,.014,z-s*.381,22.782,.015,.023,COBALT,'metal')
    const truss=[]
    for(let j=0;j<=16;j++) {
      const x=12.917+j*1.386
      const y=-.907-3.523*((j-8)/8)**2
      truss.push([x,y,z])
      d.block(x,y,z,.104,-y-.528,.162,BLUE,'metal')
      if (j!==16) d.rod([x,y,z],[x+1.386,-.68,z],.053,0x374364,'metal',4)
    }
    d.chain(truss,.171,0x18233f,'metal',6)
    for(const x of [13.156,18.57,24,29.43,34.844]) {
      d.block(x,.007,z,.272,1.101,.277,BLUE,'marble',.044)
      if(ctx.art) {
        cornLamp(d,x,0,z)
        ctx.nav.wall(x,ROOF,z,.322,1.681,.322,true)
      } else {
        d.column(x,1.12,z,.132,.18,bronze,'metal',.091,8)
        d.ball(x,1.374,z,.133,.167,.133,LIGHT,'lamp',8)
      }
      lamp(ctx,x,ROOF+(ctx.art?1.412:1.394),z,0xffaa5e,1.523,.35,x===24?2.92:0,.891)
    }
  }
  for(let i=0;i<12;i++) {
    const x=13.569+i*1.894
    d.block(x,.016,-6,.031,.011,3.821,0x435379,'metal')
    d.at(x,.022,-6,Math.PI/4,()=>{
      d.block(0,0,0,.34,.011,.34,BRONZE,'metal')
      d.block(0,.011,0,.221,.012,.221,0x17233f,'marble')
    })
  }
  d.at(35.588,0,-6,-HALF,()=>{
    for(const s of [-1,1]) {
      fluted(d,2.277*s,0,0,4.216,.191,0x293552,12)
      const [x,y,z]=d.world(2.277*s,0,0)
      ctx.nav.wall(x,y,z,.468,4.216,.468,true)
    }
    d.block(0,4.187,0,5.124,.887,.656,0x15203c,'marble',.084)
    d.block(0,4.122,0,5.173,.097,.712,bronze,'metal',.078)
    d.block(0,5.058,0,5.217,.077,.746,bronze,'metal',.087)
    if(!ctx.art)label(d,42,0,4.246,.332,4.903,.754,0xffc276)
    d.at(0,0,0,Math.PI,()=>label(d,0,0,4.246,.332,4.841,.754,0xffc276))
    if(ctx.art)lunarGate(ctx,d)
  })
}

function terrace(ctx,d) {
  d.block(48,-.908,0,26.14,.548,26.14,0x171f3d,'stone',.576)
  d.block(48,-.39,0,26.379,.099,26.379,0x354873,'metal',.684)
  if(ctx.art) {
    const trim=rectangle(26.062,26.062,.613)
    d.solid(48,-.318,0,trim,.319,0x203154,'marble',1,false)
    d.face(trim.map(([x,z])=>[48+x,-.318,z]),0x111933,'stone')
    pavement(ctx,d)
  } else d.block(48,-.318,0,26.062,.319,26.062,0x203154,'marble',.613)
  for(const s of [-1,1]) {
    if (s<0) {
      balustrade(d,44.461,0,-12.657,18.098,true)
      balustrade(d,58.939,0,-12.657,3.298,true)
    }
    else {
      balustrade(d,41.724,0,12.657,12.624,true)
      balustrade(d,56.001,0,12.657,9.174,true)
    }
    for(const v of [11.86,11.974]) {
      d.block(48,.003,s*v,23.948,.013,.037,bronze,'metal')
      d.block(48+s*v,.003,0,.037,.013,23.948,bronze,'metal')
    }
  }
  d.at(60.634,0,-4.061,HALF,()=>balustrade(d,0,0,0,17.142,true))
  d.at(60.634,0,10.461,HALF,()=>balustrade(d,0,0,0,4.342,true))
  d.at(35.366,0,-10.317,HALF,()=>balustrade(d,0,0,0,4.638,true))
  d.at(35.366,0,4.312,HALF,()=>balustrade(d,0,0,0,16.624,true))
  for(let j=0;j<7;j++) {
    const x=37.631+j*3.447
    fluted(d,x,0,10.681,4.795,.271,0x293552,12)
    ctx.nav.wall(x,ROOF,10.681,.738,4.795,.738,true)
    if (j===6) break
    bay(d,()=>d.at(x+1.723,0,10.681,Math.PI,()=>loggiaBay(ctx,d)))
  }
  d.block(48,4.784,10.681,21.864,.312,1.043,0x18253f,'marble',.052)
  d.block(48,5.089,10.681,21.934,.083,1.099,bronze,'metal',.059)
  d.block(48,5.172,10.681,21.949,.222,1.127,0x1f2b50,'marble',.089)
  for(let i=0;i<100;i++) d.block(37.336+i*.215,4.859,10.143,.101,.183,.044,0x3b496e,'stone')
}

function planting(ctx,d) {
  const r=random(7031)
  for(const [x,z] of [[37.42,-10.39],[40.44,8.76],[56.17,8.76],[58.59,-9.04],[58.59,3.42],[38.063,4.675]]) {
    d.at(x,0,z,0,()=>{
      d.column(0,0,0,.393,.087,0x192743,'marble',.419,12)
      d.column(0,.087,0,.317,.582,0x282039,'marble',.461,12)
      d.column(0,.661,0,.477,.058,bronze,'metal',.481,12)
      d.column(0,.718,0,.444,.04,BLACK,'stone',.441,12)
      d.column(0,.748,0,.093,1.181,0x39272b,'stone',.054,8)
      for(let j=0;j<21;j++) {
        const a=j*2.393
        const h=.53+.91*r()
        const length=.541+.658*r()
        const tintLeaf=[0x20344b,0x193348,0x142c38,0x24404b][j%4]
        const p=[]
        for(let i=0;i<=6;i++) {
          const t=i/6
          const u=length*t
          const depth=h*(sin(t*2.171)-.39*t*t)
          const width=sin(t*Math.PI)*.083
          const X=u*cos(a),Z=u*sin(a),Y=1.855+depth
          const dx=width*sin(a),dz=-width*cos(a)
          p.push([[X+dx,Y-.041,Z+dz],[X,Y,Z],[X-dx,Y-.041,Z-dz]])
          if (i>0) {
            const [v,w,q]=p[i-1], [f,g,m]=p[i]
            d.face([v,w,g,f],tintLeaf,'shade')
            d.face([w,q,m,g],tint(tintLeaf,.67),'shade')
          }
        }
      }
    })
    ctx.nav.wall(x,ROOF,z,.971,2.39,.971,true)
  }
  for(const x of [43.243,52.872]) {
    d.block(x,.432,9.078,3.008,.116,.771,0x4c3142,'marble',.068)
    d.block(x,.497,9.398,2.929,.492,.108,0x251a2d,'metal')
    for(const s of [-1,1]) d.block(x+s*1.251,.022,9.078,.174,.432,.619,0x101932,'metal')
    ctx.nav.wall(x,ROOF,9.078,3.011,.96,.772)
  }
}

function telescope(ctx,d) {
  d.at(47,0,-10.5,0,()=>{
    d.column(0,.012,0,.211,.086,bronze,'metal',.194,12)
    for(let i=0;i<3;i++) {
      const a=i*TAU/3
      d.rod([.493*cos(a),.036,.493*sin(a)],[0,1.126,0],.029,BRASS,'metal',6,.051)
    }
    d.column(0,.852,0,.083,.531,0x66434a,'metal',.073,10)
    d.ball(0,1.374,0,.148,.148,.148,BRONZE,'metal',10)
    const tube=(a,b,r,col,rb=r)=>d.rod([a*.172,1.384+.279*a,-a],[b*.172,1.384+.279*b,-b],r,col,'metal',14,rb,true)
    tube(-.633,-.297,.038,bronze,.062)
    tube(-.307,.093,.074,BRASS,.111)
    tube(.079,.961,.119,0x604047,.184)
    tube(.874,1.006,.207,BRASS,.21)
    tube(-.643,-.608,.063,BLACK)
    tube(.985,1.012,.177,0x152948)
    for(const t of [.06,.36,.741]) tube(t,t+.043,.126+t*.085,BRASS)
  })
  ctx.nav.wall(47,ROOF,-10.5,1.079,1.593,1.079,true)
  ctx.nav.wall(47.157,ROOF,-11.294,.479,1.897,.544)
}

function armillary(ctx,d) {
  const x=49,z=1.5
  d.at(x,0,z,0,()=>{
    d.disc(0,.007,0,4.713,4.713,0x111933,'marble',64)
    for(const n of [3.791,3.987,4.563]) d.ring(0,.017,0,n,.022,BRONZE,'metal',60)
    for(let j=0;j<48;j++) d.at(0,0,0,j*TAU/48,()=>{
      d.block(0,.018,4.27,j%4===0?.087:.038,.022,j%4===0?.518:.179,j%4===0?brass:COBALT,'metal')
    })
    d.column(0,.028,0,3.612,.277,0x15203d,'marble',3.612,36)
    d.column(0,.309,0,3.636,.057,bronze,'metal',3.636,36)
    d.column(0,.369,0,3.382,.051,0x142846,'metal',3.382,36)
    d.ring(0,.434,0,3.494,.103,0x35416a,'marble',48)
    d.column(0,.413,0,1.031,.164,0x30324c,'marble',.891,16)
    d.column(0,.573,0,.792,.172,bronze,'metal',.512,16)
    d.column(0,.748,0,.491,.416,0x1e294b,'metal',.531,12)
    d.column(0,1.163,0,.509,.183,brass,'metal',.782,16)
    d.column(0,1.331,0,.679,.211,0x3a2634,'metal',.413,12)
    d.column(0,1.523,0,.118,4.697,BRONZE,'metal',.097,10)
    d.ball(0,6.261,0,.111,.157,.111,LIGHT,'lamp',10)
    for(let i=0;i<12;i++) d.at(0,0,0,i*TAU/12,()=>{
      d.column(0,.383,3.505,.16,.171,bronze,'metal',.152,8)
      d.ball(0,.618,3.501,.116,.134,.116,0xffbf71,'lamp',8)
      lamp(ctx,...d.world(0,.627,3.506),0xff8b45,1.817,.344,i%3===0?3.166:0,1.32)
    })
  })
  ctx.nav.wall(x,ROOF,z,7.261,6.442,7.261,true)
  const object=new THREE.Group()
  object.position.set(x,ROOF+3.763,z)
  object.name='Meridian • celestial clock'
  ctx.scene.add(object)
  const a=new Draft(ctx.materials,'Sun & zodiac')
  a.ball(0,0,0,.509,.509,.509,0xf7b25c,'lamp',24)
  for(let i=0;i<12;i++) a.at(0,0,0,i*TAU/12,()=>{
    a.rod([0,0,.416],[0,0,.721],.067,BRASS,'metal',5,.008)
    a.rod([0,.238,.342],[0,.419,.526],.051,BRONZE,'metal',5,.004)
    a.rod([0,-.238,.342],[0,-.419,.526],.051,BRONZE,'metal',5,.004)
  })
  lamp(ctx,x,ROOF+3.763,z,0xffb468,6.042,.561,5.81,1.418)
  const hoops=[]
  for(let j=0;j<5;j++) {
    const ring=new Draft(ctx.materials,'Orbital plane '+(j+1))
    const r=2.196-j*.281
    ring.ring(0,0,0,r,j===0?.068:.044,j%2===0?brass:0x9d6666,'metal',64)
    if (j===0 || j===1) {
      ring.ring(0,.132,0,r,.023,BRONZE,'metal',64)
      for(let i=0;i<48;i++) ring.at(0,0,0,TAU*i/48,()=>{
        ring.block(0,.012,r,i%4===0?.047:.019,.119,.039,i%4===0?LIGHT:brass,i%4===0?'lamp':'metal')
      })
    }
    if(j>0) {
      ring.ball(0,0,r,.129,.129,.129,j===2?0xbb453b:0xffdb8a,j===2?'metal':'lamp',12)
      ring.rod([0,0,0],[0,0,r],.016,BRONZE,'metal',5)
    }
    const orbit=ring.finish(object)
    orbit.rotation.order='YXZ'
    orbit.rotation.x=[HALF,.52,-.641,1.117,-.346][j]
    orbit.rotation.y=j*1.177
    hoops.push(orbit)
  }
  const sun=a.finish(object)
  ctx.updates.push((dt,t)=>{
    object.visible=ctx.camera.position.y>43
    if(!object.visible) return
    sun.rotation.y=t*.091
    hoops.forEach((ring,j)=>{ring.rotation.y=j*1.177+(j===0?.037:(j%2?-.069:.093))*t})
  })
}

export function* buildMeridian(ctx) {
  fountain(ctx)
  const d=new Draft(ctx.materials,'The Meridian • observatory garden and bridge')
  d.at(0,ROOF,0,0,()=>{
    terrace(ctx,d)
    bay(d,()=>bridge(ctx,d))
  })
  yield .26
  d.at(0,ROOF,0,0,()=>{
    if(ctx.art)glasshouse(ctx,d)
    else planting(ctx,d)
  })
  yield .78
  d.at(0,ROOF,0,0,()=>{
    bay(d,()=>telescope(ctx,d))
    armillary(ctx,d)
  })
  yield .90
  // Wait for the terrace and loggia to install their paving and mohair.
  d.materials=opalPolish(ctx,'street',d.materials)
  return gardenView(ctx,d)
}
