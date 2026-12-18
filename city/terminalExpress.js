import {HALF} from './draft.js'
import {RailDraft} from './terminalFinish.js'
import {wheel} from './movement.js'
import {print} from './terminalPrint.js'
import {badge,ink,iron,copper,brass,ice,cream,cherry,sides} from './terminalCraft.js'
import {CENTRAL} from './terminalPlan.js'
import {blocks} from './terminalSignals.js'

const steel=0x75859d,merlot=0x662435,shadow=0x0b1020
const N=3,L=14.64

function compartment(d,x,i,k) {
  const warm=(i+k)%3!==0
  // Open bays reveal the far window, the walnut partition, the brass rack
  // and two seat backs at different depths. A pleated shade hides part of
  // the view, so the image changes as each compartment passes the eye.
  d.block(x,1.107,-2.961,1.382,1.321,.127,warm?0x783d29:0x375068,'walnut')
  d.block(x,1.177,-2.872,1.257,1.164,.046,warm?0xfec57f:0x6299ba,'diffuser')
  d.block(x,1.172,-2.831,.083,1.177,.083,iron,'metal')
  d.block(x,2.246,-2.791,1.416,.091,.123,brass,'metal')
  d.block(x,.914,-1.512,1.493,.164,2.871,merlot,'walnut')
  for(const j of sides){
    const u=x+j*.714
    d.block(u,1.073,-1.464,.114,1.314,2.943,0x65332b,'walnut')
    d.block(u,1.09,.021,.173,1.266,.093,brass,'metal')
    d.block(u,1.214,.062,.11,1.13,.035,iron,'metal')
    d.block(x+j*.583,.943,-2.169,.292,.582,.961,0x482136,'hide',.091)
    d.block(x+j*.583,1.497,-2.169,.271,.078,.958,merlot,'hide',.033)
    d.rod([x+j*.591,1.574,-1.709],[x+j*.591,1.574,-2.639],.024,brass)
    d.block(x+j*.59,.973,-.521,.236,.423,.731,0x643139,'hide',.083)
    d.rod([x+j*.585,1.434,-.211],[x+j*.585,1.434,-.819],.029,brass)
    d.rod([x+j*.359,2.372,-.691],[x+j*.359,2.021,-.691],.021,brass)
    d.rod([x+j*.518,1.844,-1.013],[x+j*.518,1.844,-2.742],.02,brass)
    d.rod([x+j*.519,1.844,-1.071],[x+j*.673,1.944,-1.071],.022,brass)
    d.block(x+j*.478,1.196,-.171,.041,.151,.047,copper,'metal')
  }
  // Poster and parcel racks at alternating windows. The walnut
  // partition and seat backs give parallax without painted passengers.
  if((i+2*k)%3===0) {
    d.block(x,1.123,-2.277,.816,.873,.061,0x48232d,'walnut',.024)
    d.block(x,1.146,-2.24,.572,.817,.021,brass,'metal')
    print(d,warm?'mail':'pearl',x,1.174,-2.222,.512,.762,0xd2b299)
  }else {
    for(const j of sides)d.rod([x+j*.371,1.141,-2.753],[x+j*.371,2.269,-2.753],.016,copper)
    d.block(x,1.188,-2.429,1.214,.055,.821,0x773528,'walnut')
    d.block(x,1.191,-2.023,1.232,.031,.061,brass,'metal')
    const b=x+.183*(i%2?-1:1)
    d.block(b,1.243,-2.267,.591,.316,.316,warm?0x8a4432:0x254754,'hide',.037)
    for(const j of sides)d.block(b+j*.166,1.249,-2.261,.052,.316,.322,0x4e3326,'hide')
    d.block(b,1.345,-2.097,.093,.081,.037,brass,'metal')
  }
  d.column(x,2.097,-1.817,.257,.197,cream,'diffuser',.134,10)
  d.column(x,2.087,-1.817,.281,.057,copper,'metal',.285,10)
  d.column(x,2.211,-1.817,.056,.231,brass,'metal',.079,8)
  d.rod([x-.686,2.043,-.691],[x+.686,2.043,-.691],.039,brass)
  for(let n=0;n<3;n++)d.block(x,1.964+n*.029,-1.023+n*.163,1.381,.024,.119,steel,'metal')
  d.panel(x,1.098,.044,1.285,1.215,ice,'glass')
  for(const j of sides)d.block(x,1.64+j*.587,.061,1.428,.083,.086,brass,'metal')
  d.block(x,1.11,.096,.044,1.163,.051,iron,'metal')
  d.block(x,1.949,.089,1.296,.061,.066,copper,'metal')
  const h=.081*(2+(i+4+2*k)%6)
  d.block(x,2.254-h,-.039,1.238,h,.071,warm?0xc77646:0x4b5981,'walnut')
  for(let t=0;t<h-.02;t+=.073)d.block(x,2.236-h+t,.003,1.232,.019,.018,copper,'metal')
  d.block(x,2.218-h,.018,1.258,.032,.041,brass,'metal')
}

// A through train. The body and wheel trucks translate as a single batch.
// The same longitudinal station feeds the platform's reflected windows.
function car(d,k) {
  d.block(0,-.324,0,2.731,.658,L-.211,shadow,'metal',.205)
  d.block(0,.099,0,3.161,1.013,L-.389,merlot,'metal',.318)
  d.block(0,2.259,0,3.161,.457,L-.389,merlot,'metal',.318)
  d.block(1.458,1.084,0,.226,1.231,L-.768,merlot,'metal')
  for(const j of sides)d.block(0,1.091,j*6.984,3.134,1.197,.249,merlot,'metal',.104)
  d.block(0,2.663,0,3.131,.196,L-.466,brass,'metal',.27)
  d.block(0,2.846,0,3.087,.192,L-.531,iron,'metal',.256)
  d.block(0,3.025,0,2.653,.186,L-.733,steel,'metal',.253)
  d.block(0,3.201,0,2.032,.118,L-1.091,iron,'metal',.24)
  if(k<N-1)d.block(0,.187,-L*.5,2.561,2.634,.764,shadow,'metal',.092)
  for(const j of sides) {
    for(const z of [-4.924,4.894]) {
      d.block(j*1.13,-.462,z,.182,.438,2.37,iron,'metal')
      for(const u of [-.86,.86])d.at(j*1.155,-.132,z+u,j*HALF,()=>{
        wheel(d,0,0,.072,.352,.173,ink,'metal',14)
        wheel(d,0,0,.117,.171,.137,copper,'metal',10)
      })
    }
    if(j===1)continue
    d.at(-1.589,0,0,-HALF,()=>{
      for(const h of [.206,.324,.807,.945,2.441,2.537])d.block(0,h,.008,L-.953,.056,.089,h>.9?brass:steel,'metal')
      for(let i=-4;i<=4;i++) {
        const x=1.54*i
        if(Math.abs(i)===3) {
          d.block(x,.081,.024,1.404,2.574,.076,ink,'metal',.016)
          for(const a of sides){
            const u=x+a*.337,grip=x+a*.121
            d.block(u,.129,.064,.635,2.422,.057,merlot,'metal')
            d.block(u,1.252,.101,.486,.973,.036,copper,'metal')
            d.block(u,1.281,.118,.441,.912,.029,0x719aa7,'diffuser')
            for(let b=0;b<5;b++)d.block(u,1.329+b*.186,.134,.442,.022,.023,iron,'metal')
            d.block(u,.167,.102,.563,.061,.027,steel,'metal')
            d.block(u,.358,.095,.482,.386,.032,shadow,'walnut')
            for(let b=0;b<4;b++)d.panel(u,.409+b*.077,.118,.394,.026,copper,'metal')
            d.block(grip,.916,.151,.033,.269,.031,brass,'metal')
            for(const h of [.916,1.151])d.block(grip,h,.119,.052,.044,.081,brass,'metal')
          }
          continue
        }
        compartment(d,x,i,k)
      }
      badge(d,'ROYAL  PALM',0,.386,.066,2.382,.375,ink)
      for(const x of [-2.192,2.192])badge(d,'27',x,.416,.052,.817,.354,ink)
    })
  }
  if(k!==0&&k!==N-1)return
  const face=k===0?1:-1
  d.at(0,0,face*(L*.5-.167),face===1?0:Math.PI,()=>{
    d.block(0,.121,.019,2.717,.941,.123,iron,'metal',.046)
    for(const j of sides){
      d.block(.61*j,1.169,.02,1.083,1.178,.105,ink,'metal',.053)
      d.block(.61*j,1.223,.092,.972,1.003,.044,0x7598ae,'diffuser')
      d.rod([.16*j,1.214,.124],[.941*j,1.627,.124],.021,steel)
      wheel(d,1.134*j,.722,.217,.187,.27,brass,'metal',12)
      wheel(d,1.134*j,.722,.251,.146,.065,face===1?cream:cherry,'lamp',12)
      for(let n=0;n<4;n++)d.rod([j*.13,.377+n*.121,.101],[j*.888,.58+n*.101,.101],.028,brass)
    }
    badge(d,'SOUTH FERRY',0,2.353,.079,1.987,.411,ink)
    d.block(0,-.029,.213,2.929,.238,.321,shadow,'metal',.057)
  })
}

export function express(ctx,materials,group,position,platform) {
  const d=new RailDraft(materials,'Central • southbound through express')
  for(let k=0;k<N;k++)d.at(0,0,-(k+.5)*L,0,()=>car(d,k))
  const train=d.finish(group)
  const lamp={x:CENTRAL.x+5.573,y:CENTRAL.lower+.706,z:CENTRAL.z,color:0xffc883,radius:8.716,strength:0}
  ctx.lights.push(lamp)
  ctx.updates.push((dt,t)=>{
    const s=70.4-7.27*((t+6.17)%18.646)
    position.value=s
    if(!group.visible){lamp.strength=0;return}
    train.visible=s<51&&s> -54
    train.position.set(CENTRAL.x+6.751,CENTRAL.lower,CENTRAL.z-s)
    lamp.z=CENTRAL.z-s+.821
    lamp.strength=2.04*Math.max(0,Math.min(1,(44-s)*.192,(s+9)*.19))
  })
  blocks(ctx,platform,group,N*L,position)
}
