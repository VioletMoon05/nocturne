import { sin, cos, TAU, HALF } from './draft.js'
import { belt, marlin, pilotHouse, landing } from './southWharfEtch.js'
import { frontStyle } from './display.js'
import { bronze, brass, copper, iron, navy, amber, ice, pearl, sides } from './southWharfAlloy.js'

// The front doors and shop names stay in their original places. New
// fittings sit on the blank returns, above the valances and in the
// narrow space between the sill and the pavement.
const tide=[0x134856,0x651e26,0x214753,0x391c39]
const gleam=[0x8beadc,0xffad55,0x6ed4ff,0xffb46e]
const lacquer=[0x135164,0x711d25,0x194350,0x692434]

function showcase(d,x,id,side){
  d.at(x,0,.438,0,()=>{
    // Sloping etched caps and a separate frame around the illustration.
    d.block(0,.187,-.091,1.314,2.892,.243,navy,'plate',.041)
    d.block(0,.179,-.044,1.415,.334,.254,bronze,'bronze',.037)
    d.bar(0,.536,.042,1.334,.087,.106,brass,'bronze')
    d.panel(0,.597,.047,1.299,2.382,0x372029,'plate')
    d.print(id,0,1.044,.069,1.101,1.366,0xffe8c5)
    for(const s of sides){
      d.block(s*.581,.827,.073,.055,1.873,.061,copper,'bronze')
      d.panel(s*.494,.686,.122,.028,.238,brass,'bronze')
      for(const y of [.767,1.154,2.317,2.699])d.boss(s*.621,y,.096,.03,brass,'bronze',6,.018)
      d.bar(s*.386,.787,.117,.161,.034,.028,brass,'bronze')
    }
    const footer=id>=28?[0,0,0,0,4,15,4,4][id-28]:id===16?10:id===17?13:id===18?4:11
    d.print(footer,0,.748,.119,.868,.137,pearl)
    for(const y of [.984,2.469,2.731])d.bar(0,y,.101,1.182,.059,.094,brass,'bronze')
    for(let j=-3;j<=3;j++)d.stud(j*.142,2.602,.137,.023,j%2?amber:pearl,1.192)
    d.block(0,2.746,.035,1.428,.187,.347,copper,'bronze',.046)
    d.bar(0,2.726,.178,1.179,.036,.056,pearl,'bulb')
    d.bar(0,2.916,.061,1.514,.053,.332,brass,'bronze')
    d.boss(0,.332,.088,.072,navy,'plate',8)
    d.boss(.021*side,.332,.121,.027,brass,'bronze',6)
  })
}

function sconce(ctx,d,x,tone){
  d.at(x,0,.423,0,()=>{
    d.bar(0,1.473,.03,.397,2.528,.132,navy,'plate')
    for(const s of sides)d.bar(s*.14,1.482,.095,.037,2.612,.068,brass,'bronze')
    d.boss(0,1.571,.086,.181,bronze,'bronze',12,.096)
    d.boss(0,1.571,.191,.123,iron,'plate',9,.067)
    d.bar(0,1.511,.271,.122,.054,.12,copper,'bronze')
    d.bar(0,1.783,.232,.103,.731,.137,brass,'bronze')
    d.column(0,1.773,.262,.088,.241,bronze,'bronze',.21,8)
    d.column(0,2.007,.262,.17,.564,tone,'glass',.221,8)
    d.column(0,2.572,.262,.269,.148,copper,'bronze',.144,8)
    for(let j=-2;j<=2;j++){
      const t=j*TAU/8
      d.rod([.174*sin(t),2.008,.262+.174*cos(t)],[.229*sin(t),2.583,.262+.229*cos(t)],.014,iron,'plate',4)
    }
    d.bar(0,2.739,.264,.13,.084,.128,brass,'bronze')
    const [u,v,w]=d.world(0,2.331,.498)
    ctx.glow(u,v,w,tone,1.227,.318)
    ctx.lights.push({x:u,y:v,z:w,color:tone,radius:3.718,strength:1.269})
  })
}

function shackle(d,x,y,z,s){
  const pt=(a,dx,r)=>[x+.276*cos(a)+dx,y+.276*sin(a),z+r]
  d.bezel(x,y,z,.276,.044,brass,'bronze',7,0,Math.PI)
  for(const f of sides){
    const p=pt(f<0?Math.PI:0,0,0)
    d.rod(p,[p[0],y-.311,z],.044,brass,'bronze',6)
    d.boss(p[0],y-.311,z-.053,.079,bronze,'bronze',7,.123)
  }
  d.rod([x-.327,y-.31,z],[x+.343,y-.31,z],.042,iron,'plate',6)
  d.boss(x+s*.342,y-.306,z-.042,.052,brass,'bronze')
}

function jamb(d,x,s,id){
  d.at(x,.12,.389,0,()=>{
    d.block(0,0,-.121,.579,5.956,.344,iron,'plate',.048)
    d.block(0,.038,-.096,.623,.714,.363,tide[id],'plate',.084)
    for(const y of [.098,.557,.761,2.952,3.188,5.143,5.614]){
      d.bar(0,y,.073,.674,.087,.176,copper,'bronze')
      d.panel(0,y+.056,.156,.572,.019,brass,'bronze')
    }
    for(const f of sides){
      const x=f*.194
      d.bar(x,1.833,.11,.058,2.17,.117,copper,'bronze')
      d.panel(x,1.224,.173,.032,1.629,brass,'bronze')
      d.bar(x,4.104,.044,.074,1.846,.145,brass,'bronze')
    }
    d.panel(0,.927,.093,.177,1.837,0x092636,'plate')
    for(let i=0;i<4;i++){
      const y=1.022+i*.425
      d.face([[0,y,.128],[.099,y+.128,.128],[0,y+.341,.128]],copper,'bronze')
      d.face([[0,y+.341,.128],[-.099,y+.128,.128],[0,y,.128]],brass,'bronze')
    }
    d.boss(0,3.776,.142,.41,bronze,'bronze',10,.098)
    d.boss(0,3.776,.247,.377,navy,'plate',10,.063)
    shackle(d,0,3.806,.357,s)
    d.block(0,4.317,.063,.144,.719,.126,gleam[id],'glass')
    for(let j=0;j<3;j++){
      const w=.771+j*.156
      d.block(0,5.322+j*.239,.109+j*.241,w,.212,.579+j*.178,j%2?bronze:iron,'bronze',.061)
      d.bar(0,5.372+j*.239,.412+j*.332,w,.048,.033,brass,'bronze')
    }
  })
}

function stepped(d,s,id,x,y,z,u){
  // The anchor is built as a double-sided projecting blade. Keep the
  // canted palms and the flukes separate from the hammered shank.
  d.at(x,y,z,s*HALF,()=>{
    const p=(a,b)=>[a*u,b*u,.209]
    d.rod(p(0,-.811),p(0,.637),u*.074,brass,'bronze',6)
    d.bezel(0,u*.757,.209,.163*u,.054*u,brass,'bronze',11)
    d.rod(p(-.427,.399),p(.427,.399),.056*u,amber,'bulb',5)
    for(const k of sides){
      d.chain([p(0,-.761),p(.359*k,-.592),p(k*.593,-.326),p(k*.632,-.117)],.059*u,brass,'bronze',6)
      d.face([p(.411*k,-.117),p(.693*k,.083),p(.78*k,-.292)],gleam[id],'sail')
    }
  })
}

function blade(d,x,id){
  d.block(x,4.812,1.667,.312,3.329,2.014,tide[id],'plate',.077)
  for(const s of sides){
    d.at(x,6.492,1.644,s*HALF,()=>{
      d.panel(0,-1.511,.169,1.743,3.021,iron,'plate')
      d.panel(0,-1.412,.18,1.629,2.844,navy,'plate')
      for(const f of sides){
        d.bar(f*.851,0,.174,.074,2.817,.057,bronze,'bronze')
        d.bar(f*.773,0,.196,.039,2.543,.025,gleam[id],'wake')
        for(let j=-4;j<=4;j++)d.boss(f*.92,j*.32,.158,.034,amber,'bulb',5)
      }
      for(const y of [-1.282,-1.141,1.141,1.282])d.bar(0,y,.211,1.384,.059,.038,brass,'bronze')
    })
    stepped(d,s,id,x,6.511,1.644,.949)
    d.block(x,6.457+s*1.642,1.657,.431,.119,2.203,copper,'bronze',.038)
  }
  for(const y of [5.244,7.736]){
    d.bar(x,y,.496,.147,.139,1.214,bronze,'bronze')
    d.rod([x,y+1.096,.106],[x,y,.868],.072,iron,'plate',5)
  }
}

function pavilion(ctx,d,id,side,mode){
  const hue=gleam[id],s=side
  const span=mode===2?7.339:9.783,x=s*(12.037-span*.5)
  const z=mode===2?1.862:2.103
  d.block(x,5.831,z*.517,span,.372,z,iron,'plate',.088)
  d.block(x,6.178,z*.517,span+.088,.087,z+.116,copper,'bronze',.116)
  d.block(x,5.674,z*.513,span-.037,.163,z*.985,lacquer[id],'plate',.062)
  d.bar(x,5.739,z+.073,span,.062,.111,hue,'bulb')
  d.bar(x,6.069,z+.053,span,.06,.108,brass,'bronze')
  const n=mode===2?12:16
  for(let j=0;j<n;j++){
    const u=x+(j+.5-n*.5)*span/n
    d.bar(u,5.932,z+.079,.031,.316,.051,bronze,'bronze')
    d.stud(u+.179,5.925,z+.117,.047,j%2?amber:pearl,1.253)
    d.bar(u,5.679,z*.544,.084,.124,z*.917,copper,'bronze')
    if(j%3===1)d.bar(u,5.637,z*.554,.257,.091,1.121,hue,'glass')
  }
  // Three suspended lamp boxes beneath each side of the canopy.
  for(let i=-1;i<=1;i++){
    // Clear the shop name when approaching obliquely from the curb.
    const u=x+i*span*(i===-s?.267:.372),v=z*.821
    d.column(u,5.247,v,.061,.493,bronze,'bronze',.069,5)
    d.column(u,5.177,v,.253,.19,copper,'bronze',.1,7)
    d.column(u,4.71,v,.142,.456,i?amber:hue,'glass',.231,7)
    d.column(u,4.599,v,.046,.123,bronze,'bronze',.176,7)
    if(i===0){
      const [a,b,c]=d.world(u,4.941,v)
      ctx.lights.push({x:a,y:b,z:c,color:hue,radius:7.991,strength:1.873})
      ctx.glow(a,b,c,hue,2.197,.421)
    }
  }
  for(const k of sides){
    const u=x+k*span*.436
    d.rod([u,7.647,.179],[u,6.243,z-.174],.04,brass,'bronze',5)
    d.rod([u,7.371,.271],[u,6.262,z-.873],.044,bronze,'plate',5)
  }
}

export function maritimeHouse(ctx,d,x,z,a,id,hand,stamp,mode,detail){
  d.at(x,0,z,a,()=>{
    for(const s of sides){
      pavilion(ctx,d,id,s,mode)
      // The outline follows the original stepped corner of each shop
      // return. Slim sill bars stop before the double entrance doors.
      const n=id%2?3:2
      for(let i=0;i<n;i++){
        const u=s*(1.871+(i+.5)*9.771/n)
        d.bar(u,.332,.322,9.677/n,.144,.187,navy,'plate')
        d.bar(u,.423,.427,9.664/n,.038,.056,brass,'bronze')
      }
      for(const r of [3.174,3.367,3.561]){
        const w=1.926+(r-3.174)*1.764
        d.bar(s*r,4.943+.44*(r-3.174),.487,w*.166,.063,.073,brass,'bronze')
      }
    }
    if(mode===1)blade(d,-hand*9.324,id)
    if(mode===0){
      for(let i=-1;i<=1;i++){
        const w=4.918-.523*Math.abs(i)
        d.bar(0,5.666+i*.123,.494,w,.056,.127,i?copper:gleam[id],i?'bronze':'wake')
      }
    }
    if(detail==='sword'){
      d.at(0,12.339,1.043,0,()=>marlin(d))
      const [X,Y,Z]=d.world(-.56,12.49,2.313)
      ctx.glow(X,Y,Z,amber,9.613,.321)
      ctx.lights.push({x:X,y:Y,z:Z,color:ice,radius:15.089,strength:1.918})
    }else if(detail==='bridge'||detail==='launch')pilotHouse(d,id,detail==='bridge')

    // Keep the silhouette and lit canopy in the distance. At a closer
    // range extend the same draw to the engraved jambs and displays.
    d.front={s:sin(a),c:cos(a),mid:d.batch('plate').i.length}
    const i=Math.round((x-13*sin(a))/48),j=Math.round((z-13*cos(a))/48)
    landing(d,id,frontStyle(i,j,Math.round(a/HALF)))
    for(const s of sides){
      jamb(d,s*11.881,s,id)
      if(s!==hand)sconce(ctx,d,s*11.218,gleam[id])
      else if(detail==='belt')belt(d,s*10.789,id)
      else showcase(d,s*10.789,stamp,s)
      const [u,,v]=d.world(s*11.218,0,.473)
      const end=Math.abs(sin(a))>.5
      ctx.nav.wall(u,.12,v,end?.334:2.161,2.918,end?2.161:.334)
    }
  })
}

export function signalLine(d,x,z,span,tilt){
  const top=10.341,fall=1.986
  const p=t=>[x+tilt*t,top-fall*(1.-t*t),z+span*t]
  const tones=[0xfcebc1,0xda3528,0x1d5573,0xffb32d]
  for(let j=0;j<24;j++){
    const a=j/12-1,b=(j+1)/12-1
    d.rod(p(a),p(b),.028,bronze,'rope',5)
    if(!j)continue
    const [u,y,v]=p(a)
    if(j%2){
      d.rod([u,y,v],[u,y-.291,v],.017,copper,'bronze',4)
      d.ball(u,y-.317,v,.082,.108,.082,j%4===1?amber:pearl,'bulb',6)
    }else{
      const pt=(t,h)=>{
        const [u,y,v]=p(a+.072*(t-.5))
        return [u,y-h*1.037,v]
      }
      const kind=(j/2)%4
      for(let k=0;k<3;k++)for(let i=0;i<3;i++){
        const a=k/3,b=(k+1)/3,c=i/3,e=(i+1)/3
        const tone=kind===0?(k===1?2:0):kind===1?(i===1?1:0):kind===2?(k===1||i===1?3:2):(k+i)%2
        d.face([pt(a,c),pt(b,c),pt(b,e),pt(a,e)],tones[tone],'bunting',[[a,c],[b,c],[b,e],[a,e]])
      }
    }
  }
  for(const s of sides){
    const [u,h,v]=p(s)
    d.block(u,h-1.859,v,.383,2.314,.674,copper,'bronze',.059)
    d.boss(u,h,v-s*.27,.167,amber,'bulb')
  }
}
