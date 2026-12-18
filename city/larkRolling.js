import { traction, runningGear } from './larkTraction.js'
import {supper} from './larkExpress.js'
import {salonInk,poster,controls,windIndicators} from './larkSalon.js'
import { trim } from './larkCraft.js'
import {railFinishes} from './terminalFinish.js'
import { carriageSize } from './lark.js'
import * as THREE from 'three'
import { Draft, HALF, sin, cos, tint } from './draft.js'
import { iron, gunmetal, edge, brass, rim, black, ivory, glass, arch, badge, stencil } from './larkBrass.js'

const brassRail=0xc78a4e
const width=1.306
const length=5.326
const {pitch,vestibule,poleZ,poleX,carpet}=carriageSize
const flat=4.639
const rail=-.78
const peacock=0x133c42, oxblood=0x6a2234
const ochre=0x8a5637, leather=0x72253b, cream=0xebb66f, warm=0xe6a057
const walnut=0x492331, pale=0xd79f68, darkWood=0x2f1a29
const shell=[[-width,-flat],[-1.16,-5.031],[-.748,-length],[.748,-length],[1.16,-5.031],[width,-flat],
  [width,flat],[1.16,5.031],[.748,length],[-.748,length],[-1.16,5.031],[-width,flat]]

// Riveted timber underframe, traction boxes and two bogies. The flanges
// run on the same 1.434 m centres as the rails in larkTrack.
function truck(d,detail) {
  d.block(0,-.344,0,2.341,.243,9.151,iron)
  for(const sign of [-1,1]){
    d.block(sign*.736,-.569,0,.573,.376,4.148,gunmetal)
    d.block(0,-.378,sign*4.93,.423,.196,1.184,iron)
    if(detail)for(let n=-3;n<=3;n++)
      d.block(sign*1.024,-.517,n*.423,.031,.072,.247,brass,'metal')
    const u=sign*3.555
    d.block(0,-.492,u,2.073,.309,2.429,black)
    for(const s of [-1,1]){
      const z=u+s*.814
      d.rod([-.858,rail+.334,z],[.858,rail+.334,z],.109,iron,'metal',6)
      for(const side of [-1,1]){
        const v=[side*.641,rail+.334,z]
        const w=[side*.801,rail+.334,z]
        d.rod(v,w,.334,black,'metal',10,.334,true)
        if(detail)d.rod(w,[side*.926,rail+.334,z],.144,brass,'metal',6,.144,true)
      }
    }
    for(const side of [-1,1]) {
      d.block(side*.961,-.511,u,.168,.196,2.106,gunmetal)
      if(detail)for(let j=0;j<3;j++)
        d.block(side*1.049,-.512+.064*j,u,.065,.031,1.413-j*.177,edge,'metal')
    }
  }
}

// A two-leaf pocket door. Its window goes by the stationary frame as
// the train waits. The platform edge is 68 mm beyond the sliding leaf.
function leaf(d,shade,half) {
  const p=width+.018
  const u=.348*half
  const pigment=shade===peacock?0x144a52:0x832b42
  d.block(u,.018,p,.691,.872,.033,pigment)
  d.block(u,2.078,p,.691,.139,.033,pigment)
  d.block(u,.418,p+.021,.517,.336,.018,shade)
  d.block(u,.131,p+.027,.543,.036,.019,ochre)
  d.block(u,.844,p+.027,.661,.076,.018,ochre)
  for(const x of [u-.298,u+.298])
    d.block(x,.877,p,.097,1.218,.039,shade)
  d.panel(u,.878,p,.527,1.232,glass,'sash')
  d.block(half*.012,.016,p,.017,2.193,.058,black)
  d.block(half*.169,.985,p+.041,.029,.407,.071,pale)
}

function wall(d,shade,moving,detail) {
  const z=width-.055
  const hollow=moving&&detail
  d.block(0,.014,z,4.922,.986,.112,shade)
  d.block(0,2.117,z,flat*2,.363,.109,shade)
  for(const s of [-1,1]){
    d.block(s*4.236,.009,z,.829,2.283,.113,shade)
    if(!hollow){
      d.block(s*vestibule,.011,z,1.381,.959,.121,shade)
      d.block(s*vestibule,.027,z+.078,.042,2.127,.043,brass)
      d.block(s*vestibule,.936,z+.087,1.381,.041,.038,rim,'metal')
      d.panel(s*vestibule,.923,z,1.386,1.194,glass,'sash')
    }
    for(const x of [2.426,3.937]){
      d.block(s*x,.018,z,.114,2.293,.148,iron)
      d.panel(s*x,.036,width+.023,.039,2.119,brass)
    }
    const band=detail?2.33:4.51
    d.block(s*band*.516,.151,z+.047,band,.039,.047,rim,'metal')
    d.panel(s*4.233,1.061,width+.005,.407,.378,brass)
    d.panel(s*4.233,1.087,width+.014,.349,.33,black)
  }
  d.block(0,.903,z+.024,4.923,.111,.129,ochre)
  d.block(0,1.009,z+.026,4.941,.029,.127,rim,'metal')
  d.block(0,.018,z+.026,4.906,.047,.127,black)
  for(let i=-1;i<=1;i++){
    const x=i*1.489
    d.panel(x,.997,z,1.41,1.182,0xf7d89d,'sash')
    d.block(x,1.872,z,1.421,.049,.082,ochre)
    d.block(x,.234,z+.057,1.241,.465,.044,tint(shade,.712))
    d.panel(x,.639,width+.027,1.206,.036,rim,'metal')
    if(detail)d.panel(x,1.919,z-.013,1.34,.136,0xc88950,'shade')
  }
  for(const u of [-2.235,-.745,.745,2.235]){
    d.block(u,.851,z,.116,1.387,.173,shade)
    d.block(u,1.001,z+.086,.045,1.194,.018,brass)
  }
  for(const sign of [-1,1])d.block(sign*2.326,1.028,z,.166,1.121,.101,ochre)
  badge(d,0,.446,width+.05,.401,detail)
  d.block(0,2.193,z+.031,flat*2,.051,.123,rim,'metal')
  d.block(0,2.241,z+.031,flat*2,.061,.139,iron)
  d.block(0,2.307,z+.031,flat*2,.054,.147,brass)
  d.block(0,2.379,z+.031,flat*2,.127,.181,shade)
}

// Flat central glass with two returns at each end. From the front bench
// all five panes are transparent, with no transom crossing the sightline.
function nose(d,shade,detail,end,markers) {
  const seal=(x,z,u,v)=>{
    const angle=Math.atan2(z-v,u-x),w=Math.hypot(u-x,v-z)
    d.at((u+x)*.5,0,(z+v)*.5,angle,()=>{
      d.block(0,.007,-.033,w+.017,.926,.069,shade)
      d.block(0,2.138,-.036,w+.017,.332,.081,shade)
      d.block(0,.876,-.013,w+.053,.107,.122,rim,'metal')
      d.block(0,.246,-.018,w+.046,.05,.118,brass,'metal')
      d.block(0,2.237,-.001,w+.021,.067,.096,rim,'metal')
      d.panel(0,.941,-.021,w,1.235,detail?0xadc6eb:0x934a33,detail?'sash':'shade')
    })
  }
  for(let i=6;i<=10;i++){
    const [x,z]=shell[i],[u,v]=shell[i+1]
    seal(u,v,x,z)
  }
  for(let i=6;i<=11;i++){
    const [x,z]=shell[i]
    d.column(x,.871,z,.063,1.521,brass,'metal',.059,6)
  }
  const lamps=d.batch('lamp')
  const start=lamps.p.length/3
  for(const s of [-1,1]){
    d.rod([s*.563,.578,length-.014],[s*.563,.578,length+.062],.159,gunmetal,'metal',8,.161,true)
    if(end)d.rod([s*.563,.578,length+.061],[s*.563,.578,length+.112],.116,ivory,'lamp',8,.091,true)
  }
  if(end)markers.push({end,start,stop:lamps.p.length/3})
  if(!detail)return
  d.block(0,2.137,length,1.41,.42,.142,iron)
  stencil(d,'THE LARK',0,2.202,length+.078,1.327,.282)
  badge(d,0,.551,length+.059,.319,true)
  for(const u of [-.48,.48])d.block(u,.915,length-.13,.092,.078,.169,walnut,'walnut')
  d.block(0,.953,length-.13,1.474,.069,.279,ochre)
}

// A shallow spring profile changes the silhouette even at knee level.
// Piping follows each turn. The paired nailheads are set into each bolster.
function bench(d,s) {
  const body=0x641931, seam=0xad4c43
  d.at(0,0,0,HALF*s,()=>{
    d.block(0,.063,1.002,4.272,.308,.497,walnut,'walnut')
    d.block(0,.074,.774,4.226,.114,.041,darkWood,'walnut')
    d.block(0,.167,.786,4.116,.021,.073,brass,'metal')
    d.block(0,.371,1.189,4.246,.606,.126,leather,'hide')
    d.block(0,.944,1.173,4.262,.073,.188,ochre,'metal')
    d.block(0,.944,1.088,4.206,.016,.031,rim,'metal')
    for(const side of [-1,1]) {
      const x=side*poleZ
      d.block(x,.128,.999,.089,.386,.546,darkWood,'walnut',.028)
      d.block(x,.497,.974,.082,.148,.493,ochre,'walnut',.03)
      d.rod([x,.624,.736],[x, .624,1.196],.037,brass,'metal',6)
      d.rod([x,.16,poleX],[x,2.364,poleX],.028,brassRail,'metal',8)
      for(const y of [.183,.453,.632,2.288])d.column(x,y,poleX,.047,.055,brass,'metal',.053,6)
      d.column(x,2.336,poleX,.054,.095,rim,'metal',.124,6)
    }
    for(let i=0;i<4;i++) {
      const u=(i-1.5)*1.016,w=.501
      const profile=[
        [.321,.787],[.339,.732],[.409,.702],[.454,.724],[.466,.77],
        [.466,1.095],[.493,1.127],[.544,1.094],[.733,1.098],
        [.889,1.126],[.931,1.144],[.948,1.174]]
      for(let k=1;k<profile.length;k++){
        const [y0,z0]=profile[k-1],[y1,z1]=profile[k]
        const p=[[u-w,y0,z0],[u-w,y1,z1],[u+w,y1,z1],[u+w,y0,z0]]
        if(k===5||k===8||k===9)trim(d,p,k===5?2:1)
        else d.face(p,k===4||k===10?0xb53a45:k===2||k===6?0x45122a:body,'hide')
      }
      for(const t of [-1,1]){
        const x=u+t*w
        const p=profile.slice(0,6).map(([y,z])=>[x,y,z])
        p.push([x,.329,1.121])
        d.face(t<0?p:p.reverse(),body,'hide')
        d.rod([x,.457,.733],[x,.458,1.158],.009,seam,'metal',4)
        d.rod([x,.478,1.099],[x,.93,1.119],.009,0x542230,'metal',4)
        for(const b of [-.21,.21]){
          if(t===1)continue
          d.rod([u+b,.731,1.108],[u+b,.731,1.088],.016,brass,'metal',6,.013,true)
        }
      }
      d.rod([u-w,.45,.719],[u+w,.45,.719],.009,seam,'metal',5)
    }
    // Pierced copper over the transom behind the hanging straps.
    for(let i=-1;i<=1;i++) {
      const u=i*1.489
      const z=1.187
      trim(d,[[u+.707,2.11,z],[u-.707,2.11,z],[u-.707,2.411,z],[u+.707,2.411,z]],4,true)
      for(const sign of [-1,1]) {
        const x=u+.653*sign
        d.block(x,.981,z,.031,1.206,.029,brass)
        d.block(x,1.941,z-.017,.061,.23,.067,brass,'metal')
      }
      d.block(u,2.414,z,1.492,.031,.089,rim,'metal')
    }
  })
}

function saloon(d,index,count,pivots) {
  const floor=0xeadfe2
  for(let i=0;i<2;i++){
    const z0=4.751*(i-1),z1=z0+4.751,a=1.217
    trim(d,[[-a,carpet,z0],[-a,carpet,z1],[a,carpet,z1],[a,carpet,z0]],0,false,floor)
  }
  for(const s of [-1,1]){
    bench(d,s)
    d.at(0,0,0,s*HALF,()=>{
      for(const v of [-1,1])d.at(4.243*v,0,1.186,Math.PI,()=>poster(d,v>0?index%2:1-index%2))
    })
    d.block(.549*s,2.318,0,.132,.186,9.277,walnut,'walnut')
    d.rod([s*.721,2.284,-4.429],[s*.721,2.284,4.429],.024,rim,'metal',6)
    for(let n=-2;n<=2;n++){
      const z=1.893*n
      d.rod([.717*s,2.294,z],[.573*s,2.408,z],.033,brass,'metal',4)
      d.block(.549*s,2.303,z,.107,.023,1.456,0xffcd81,'lamp')
      for(const u of [-1,1])d.block(.549*s,2.277,z+u*.73,.137,.117,.084,brass,'metal')
    }
    // Leather loops are offset from the line of the doorways.
    for(const u of [-1,1]){
      const z=u*1.083,x=.717*s
      d.rod([x,2.28,z],[x,2.112,z],.021,brass,'metal',5)
      d.at(x,2.037,z,HALF,()=>arch(d,0,0,0,.077,.087,.014,0x995638,10,'metal',0,Math.PI*2))
    }
    d.block(1.171*s,.009,0,.054,.016,9.25,brass)
    d.at(0,0,s*length,s>0?Math.PI:0,()=>{
      d.block(0,.018,.096,1.54,.887,.119,walnut,'walnut')
      trim(d,[[-.68,.501,.16],[-.68,.884,.16],[.68,.884,.16],[.68,.501,.16]],3)
      d.block(0,.091,.698,1.296,.236,.293,darkWood,'walnut')
      d.block(0,.314,.698,1.32,.04,.341,brass,'metal')
      d.block(0,.352,.695,1.339,.131,.373,leather,'hide',.052)
      for(const side of [-1,1])d.block(.639*side,.428,.657,.043,.123,.417,rim,'metal')
      d.block(0,.481,.394,1.322,.338,.084,0x591524,'hide')
      d.block(0,.789,.392,1.36,.047,.102,brass,'metal')
      d.block(0,.948,.188,1.368,.133,.197,darkWood,'walnut')
      d.block(0,1.044,.193,1.36,.028,.223,brass,'metal')
      d.block(0,.929,.19,1.389,.069,.244,ochre)
      if(s>0?index===count-1:index===0)controls(d,pivots)
      // Rivet the local's insignia to the outer cheek of the instrument
      // shelf. Keeping the entire wing in front prevents the brass nosing
      // from shearing it across the middle in cab view.
      d.block(0,.917,.314,.526,.126,.014,iron,'metal',.006)
      d.block(0,.927,.322,.493,.105,.012,peacock,'metal',.005)
      badge(d,0,.98,.331,.101,true)
      for(const u of [-.204,.204])d.rod([u,.98,.327],[u,.98,.338],.011,brass,'metal',6,.01,true)
      d.block(0,2.134,.151,1.386,.314,.184,darkWood,'walnut',.053)
      stencil(d,'LOCAL',0,2.157,.249,1.11,.263,pale)
      for(const c of [-1,1]) {
        d.panel(c*.592,2.156,.246,.044,.254,brassRail,'metal')
        d.block(c*.687,1.044,.143,.061,1.121,.064,walnut,'walnut')
      }
    })
  }
  for(let k=-1;k<=1;k++){
    const z=k*3.222
    d.column(0,2.393,z,.216,.077,brass,'metal',.31,14)
    d.column(0,2.334,z,.249,.066,0x6f3a26,'metal',.226,14)
    d.column(0,2.24,z,.126,.106,ivory,'lamp',.241,14)
    d.column(0,2.229,z,.129,.041,brass,'metal',.145,14)
    d.column(0,2.192,z,.035,.055,brass,'metal',.056,8)
    for(let n=0;n<7;n++){
      const a=n*2*Math.PI/7
      d.rod([.132*sin(a),2.255,z+.132*cos(a)],[.236*sin(a),2.348,z+.236*cos(a)],.012,brass,'metal',4)
    }
  }
}

const abs=Math.abs
function coach(d,shade,detail,index,count,markers,pivots) {
  truck(d,detail)
  runningGear(d)
  d.solid(0,-.162,0,shell,.162,detail?0x996744:iron)
  for(const s of [-1,1]){
    d.at(0,0,0,s*HALF,()=>wall(d,shade,s===-1,detail))
    const end=s===1?index===count-1:index===0
    d.at(0,0,0,s>0?0:Math.PI,()=>nose(d,shade,detail,end?s:0,markers))
    // Shielded step lights move past the ties with the vestibules. Put
    // them just inboard of the sill, inside the platform clearance.
    for(const k of [-1,1]){
      const u=k*vestibule,x=1.229*s
      d.block(x,-.191,u,.127,.041,1.362,gunmetal,'metal')
      d.face([[x-.051,-.196,u-.567],[x+.051,-.196,u-.567],
        [x+.051,-.196,u+.567],[x-.051,-.196,u+.567]],detail?0xffbc63:0xe99d54,'lamp')
      for(const h of [-.436,0,.436])d.block(x,-.203,u+h,.135,.034,.038,brass,'metal')
    }
  }
  d.solid(0,2.444,0,shell,.089,gunmetal)
  d.solid(0,2.531,0,shell,.216,slateRoof,'stone',.907)
  d.block(0,2.718,0,1.884,.107,8.995,edge,'stone',.396)
  d.block(0,2.822,0,1.644,.162,7.449,gunmetal,'stone',.271)
  for(const u of [-1.21,1.21])d.block(u,2.442,0,.30,.111,9.36,iron)
  for(let i=-2;i<=2;i++)d.block(0,2.957,i*1.486,1.179,.076,.271,iron)
  if(detail)saloon(d,index,count,pivots)
  else supper(d,index)
}
const slateRoof=0x334356

function carriage(ctx,train,count,detail) {
  const group=new THREE.Group()
  group.name=detail?'The Lark • No. 45 and 46':'South coast express'
  ctx.scene.add(group)
  const shade=detail?peacock:oxblood
  // Keep the active indicator and lamp batches on their original
  // materials. The railway shares the station's cabinetmaking scans.
  const joinery=railFinishes(ctx)
  const finishes=Object.create(ctx.materials)
  finishes.walnut=joinery.walnut
  finishes.hide=joinery.hide
  const d=new Draft(finishes,group.name+' • cars')
  const doors=detail?[-1,1].map(half=>{
    const p=new Draft(ctx.materials,'The Lark • vestibule')
    for(const z of train.doors)p.at(0,0,z,-HALF,()=>leaf(p,shade,half))
    return p.finish(group)
  }):null
  const number=(id,side)=>{
    d.at(0,0,0,HALF*side,()=>{
      d.block(0,2.191,width+.126,2.861,.413,.092,iron)
      d.block(0,2.214,width+.174,2.793,.373,.04,shade)
      stencil(d,detail?0:5,0,2.218,width+.204,2.567,.347)
      for(const u of [-1,1])stencil(d,id,4.233*u,1.104,width+.023,.856,.278,ivory)
    })
  }
  const markers=[],pivots=[]
  for(let i=0;i<count;i++){
    const z=(i-(count-1)/2)*pitch
    d.at(0,0,z,0,()=>{
      coach(d,shade,detail,i,count,markers,pivots)
      number(detail?6+i:12+i,-1)
      number(detail?6+i:12+i,1)
    })
  }
  const frame=d.finish(group)
  if(pivots.length)ctx.updates.push(windIndicators(ctx,frame,pivots,train))
  const colours=frame.children.find(m=>m.material===ctx.materials.lamp).geometry.attributes.color
  let facing=0
  const bulbs=[]
  for(const s of [-1,1]){
    const z=s*(.5*(count-1)*pitch+length+.171)
    const halo=ctx.glow(train.x,train.y+.597,z,s===1?0xffd78b:0xff5334,2.411,.47)
    if(halo&&typeof halo==='object')bulbs.push([halo,z,s])
  }
  ctx.updates.push(()=>{
    group.position.set(train.x,train.y,train.z)
    group.visible=detail||Math.abs(train.z)<195
    if(doors) {
      doors[0].position.z=-train.open*.701
      doors[1].position.z=train.open*.701
    }
    if(train.dir!==facing){
      facing=train.dir
      // Change ends at the platform, including the reflected light.
      for(const {end,start,stop} of markers){
        const colour=tint(end===facing?ivory:0xff422a,end===facing?2.26:1.48)
        for(let i=start;i<stop;i++)colours.setXYZ(i,...colour)
      }
      colours.needsUpdate=true
      for(const [glow,,end] of bulbs)glow.color=end===facing?0xffd78b:0xff5334
    }
    for(const [g,dz] of bulbs)g.z=train.z+dz
  })
}

// The underframe is visible between the two outer galleries. Bounce
// a little vestibule and marker light onto each passing cross-tie.
// The street and its mirror use the same order and colour buffer.
function trackLight(ctx,{instances,order,sites},local,regional){
  const tint=new THREE.InstancedBufferAttribute(new Float32Array(sites.length*3),3)
  tint.setUsage(THREE.DynamicDrawUsage)
  for(const {mesh} of instances)mesh.instanceColor=tint
  const fall=d=>1/(1+d*d)
  const pool=(z,train,cars)=>{
    const d=(z-train.z)*train.dir
    const extent=(cars-1)*pitch*.5
    if(d< -extent-12||d>extent+22)return 0
    const head=fall((d-extent-length-2.341)/3.21)
    const nearest=Math.max(0,Math.min(cars-1,Math.round((d+extent)/pitch)))
    const step=fall((Math.abs(d+extent-nearest*pitch)-vestibule)/1.26)
    return step+head*.783
  }
  ctx.updates.push(()=>{
    if(!order.length)return
    for(let i=0;i<order.length;i++){
      const z=sites[order[i]][1],p=z-48*Math.round(z/48)
      const cold=fall((24-Math.abs(p))/2.67)
      const light=pool(z,local,2)+pool(z,regional,3)*.798
      tint.setXYZ(i,1.473+3.619*light+.431*cold,1.628+1.319*light+.938*cold,
        1.889+.362*light+1.232*cold)
    }
    tint.needsUpdate=true
  })
}

export function coaches(ctx,train,regional,lattice){
  salonInk(ctx)
  carriage(ctx,train,2,true)
  carriage(ctx,regional,3,false)
  trackLight(ctx,lattice,train,regional)
  traction(ctx,train,regional,lattice.portals)
}
