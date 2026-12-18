import { Draft, HALF, tint } from './draft.js'
import { crossing, diagonals } from './larkSpans.js'
import { streetSightlines } from './streetSightlines.js'
import { brass, gunmetal, slate, edge, iron, rim, badge } from './larkBrass.js'
import { imprint } from './larkFoundry.js'
import { belly, shade, signalBox, streetClock } from './larkCabin.js'
import { winder } from './larkDial.js'

const sides=[-1,1]
const pale=0x92adbc,teal=0x416b72,patina=0x264251,steel=0x546885
const rust=0x854635,ox=0x683c3c,gold=0xd7a16a
const opal=[2.334,1.339,.513],blue=[.613,1.479,1.627]
const block=(d,x,y,z,w,h,t,c)=>d.block(x,y,z,w,h,t,c,'metal')
const rod=(d,a,b,r,c)=>d.rod(a,b,r,c,'metal',4)

// Sweep a corrugated beam along a run. For a rising or a falling run the
// end plates remain vertical, and the flanges share the same mitre line.
function beam(d,a,b,w,lo,hi,c,part,shade){
  for(const s of sides){
    const side=[a(w*s,lo),a(w*s,hi),b(w*s,hi),b(w*s,lo)]
    if(s<0)side.reverse()
    if(part)imprint(d,part,side,c,[[0,0],[0,1],[1,1],[1,0]])
    else d.face(side,c,'metal')
  }
  d.face([a(-w,lo),a(w,lo),b(w,lo),b(-w,lo)],shade||c,'metal')
  d.face([a(w,hi),a(-w,hi),b(-w,hi),b(w,hi)],shade||c,'metal')
}
function shoe(d,x,y,z,h,s){
  block(d,x,y-.206,z,.432,h+.206,.49,iron)
  block(d,x,y-.057,z,.506,.104,.583,brass)
  for(const a of sides)
    block(d,x+.194*a,y+.016,z,.077,h-.015,.606,steel)
  d.at(x,y,z,s*HALF,()=>{
    for(const k of sides){
      d.rod([k*.148,h-.146,.211],[k*.148,h-.146,.271],.062,rim,'metal',6,.051,true)
      d.rod([k*.148,.144,.211],[k*.148,.144,.271],.062,brass,'metal',6,.051,true)
    }
  })
}
function rimPlate(d,a,b,w,lo,hi,c,kind='metal'){
  for(const s of sides){
    const side=[a(w*s,lo),a(w*s,hi),b(w*s,hi),b(w*s,lo)]
    d.face(s<0?side.reverse():side,c,kind)
  }
}
function lamp(ctx,d,x,y,z,warm){
  const glass=warm?opal:blue
  shade(d,x,y,z,warm)
  d.column(x,y+.196,z,.212,.189,gunmetal,'metal',.093,6)
  d.column(x,y+.133,z,.236,.077,warm?brass:steel,'metal',.231,6)
  d.column(x,y-.188,z,.114,.334,glass,'lamp',.171,6)
  d.column(x,y-.241,z,.049,.064,iron,'metal',.143,6)
  ctx.glow(x,y,z,warm?0xffb25a:0xa2e8fc,2.589,.46,'railway')
}
function landing(ctx,d,path,paleSide) {
  const [x,y,z]=path[0]()
  // The mast sits just inboard of the outer pier on the end bearer.
  block(d,x,y-.371,z,1.347,.484,1.441,iron)
  block(d,x,y+.056,z,1.113,.171,1.217,brass)
  block(d,x,y+.222,z,.743,2.928,.799,slate)
  for(const s of sides){
    block(d,x+s*.327,y+.198,z,.112,2.913,.922,steel)
    block(d,x,y+.486,z+s*.413,.221,2.286,.068,patina)
  }
  for(const h of [.449,2.317,3.081])block(d,x,y+h,z,.944,.127,.982,brass)
  d.column(x,y+3.164,z,.291,.632,paleSide?blue:opal,'lamp',.229,6)
  d.column(x,y+3.772,z,.359,.163,iron,'metal',.131,6)
  ctx.glow(x,y+3.51,z,paleSide?0x98e1ea:0xffb059,2.61,.41,'railway')
  for(const n of sides){
    if(paleSide){
      // Guide both stays around the signal box, on the outside of the
      // glazing. Tie the turning post into the first deck stiffener.
      const eye=path[1](n*1.031,2.353),low=path[1](n*1.031,1.507)
      rod(d,path[1](n*1.031,-.855),eye,.086,steel)
      rod(d,path[0](n*.338,2.936),eye,.079,pale)
      rod(d,path[0](n*.338,2.201),low,.062,teal)
      rod(d,eye,path[5](n*1.066,.016),.079,pale)
      rod(d,low,path[3](n*1.046,.014),.062,teal)
    }else{
      rod(d,path[0](n*.338,2.936),path[5](n*.916,.016),.079,pale)
      rod(d,path[0](n*.338,2.201),path[3](n*.919,.014),.062,teal)
    }
  }
}

// Two staggered inspection galleries turn under the outer members of the
// span. The grating, angle irons and conduit each follow the bend in plan.
function gallery(ctx,d,path,cool){
  const shade=cool?teal:rust
  const skin=cool?[1.384,1.808,1.767]:[2.372,1.246,.837]
  const light=cool?[.321,.952,1.113]:[1.63,.762,.268]
  for(let i=1;i<path.length;i++){
    const a=path[i-1],b=path[i]
    beam(d,a,b,.921,-.891,-.116,skin,'arch',patina)
    beam(d,a,b,1.094,-.957,-.868,steel)
    beam(d,a,b,1.012,-.149,0,shade)
    belly(d,a,b,i,cool)
    imprint(d,'grate',[a(.926,.006),a(-.926,.006),b(-.926,.006),b(.926,.006)])
    rimPlate(d,a,b,.927,-.257,-.203,gold)
    if(i%4!==0)rimPlate(d,a,b,1.099,-.947,-.901,light,'lamp')
    for(const s of sides){
      rod(d,a(s*.928,1.013),b(s*.928,1.013),.056,brass)
      rod(d,a(s*.928,.553),b(s*.928,.553),.034,steel)
      rod(d,a(s*.611,-1.062),b(s*.611,-1.062),.106,shade)
      rod(d,b(s*.928,-.12),b(s*.928,1.014),.041,teal)
      rod(d,b(s*.962,-.897),b(s*.962,-.087),.066,steel)
      if(i%3===0)rod(d,a(s*.927,.124),b(s*.927,.966),.024,patina)
    }
    if(i%2===0){
      rod(d,b(-1.09,-1.122),b(1.09,-1.122),.104,gunmetal)
      if(i%6===4)lamp(ctx,d,...b(0,-1.461),!cool)
    }
  }
  landing(ctx,d,path,cool)
  // Fan out from the running deck. Each quadrant has a different skew so
  // the elbows sit square to their own stringer.
  for(const n of [5,9,13,17]){
    const [x,y,z]=path[n]()
    const s=cool?1:-1
    const p=[-24+s*2.967,11.478,z+(n<11?-1:1)*1.872*s]
    const q=[x,y-.974,z]
    const knee=[p[0],10.686,p[2]]
    rod(d,p,q,.189,edge)
    rod(d,knee,q,.117,teal)
    rod(d,p,path[n+2](0,-.812),.091,brass)
    rod(d,[x-s*.462,y-1.123,z],[x+s*.814,y-1.123,z],.138,ox)
    block(d,p[0],10.487,p[2],.638,1.179,.459,slate)
    block(d,p[0],10.53,p[2],.716,.115,.558,edge)
    for(const h of [1,2]){
      const u=h/3,f=1-u
      const x=p[0]*u+q[0]*f,z=p[2]*u+q[2]*f
      rod(d,[x,p[1]*u+q[1]*f,z],[x,knee[1]*u+q[1]*f,z],.072,patina)
    }
  }
  const tail=path.at(-1)
  for(const s of sides){
    rod(d,tail(s*.927,-.191),tail(s*.927,1.101),.113,slate)
    rod(d,tail(s*.927,1.051),tail(s*.927,1.148),.136,brass)
    rod(d,path[0](s*.925,1.014),path[0](0,1.014),.063,edge)
    for(const h of [.316,.666,1.014])rod(d,tail(s*.927,h),tail(0,h),.044,brass)
  }
}

// Broad shoulders and a descending stack of thin folded edges keep the
// stress line readable through steam, even against the high windows.
function bow(d,path,s,tall) {
  const hue=tall?[1.372,1.647,1.751]:[1.783,1.553,1.323]
  const foot=(i,h,offset=0)=>{
    const [x,,z]=path[i]()
    return [x+s*offset,h,z]
  }
  for(let i=0;i<path.length;i++){
    const a=path[i-1],b=path[i]
    if(i>0){
      beam(d,a,b,.317,-.583,.019,hue,'arch',gunmetal)
      beam(d,a,b,.381,.006,.101,steel)
      beam(d,a,b,.379,-.673,-.565,patina)
      rimPlate(d,a,b,.321,-.516,-.441,tall?teal:brass)
      rod(d,a(.216,-.809),b(.216,-.809),.059,brass)
      rod(d,a(-.216,-.809),b(-.216,-.809),.059,teal)
    }
    if(!(i%2)){
      const [x,y,z]=b()
      block(d,(x-24)*.5+Math.sign(x+24)*.2205,11.397,z,Math.abs(x+24)+.441,.394,.366,gunmetal)
      block(d,x,11.726,z,.868,.429,.626,teal)
      if(i===0||i===20)continue
      if(!tall){
        if(y>12.75)rod(d,foot(i,12.055),b(0,-.422),.114,brass)
        continue
      }
      rod(d,foot(i,11.893),b(0,-.526),.093,steel)
      rod(d,foot(i,12.017,.137),b(s*.137,-.519),.056,brass)
      rod(d,b(-.393,-.744),b(.393,-.744),.121,edge)
      const j=i<10?i-2:i+2
      rod(d,foot(j,12.051),b(0,-.687),.15,patina)
      if(i%4===2){
        rod(d,foot(j,12.091,.152),b(s*.154,-.611),.055,brass)
        shoe(d,x,12.146,z,.648,s)
      }
      if(i===10){
        block(d,x,y-1.682,z,.492,1.122,3.113,iron)
        for(const k of sides)d.at(x,y-1.682,z,HALF*k,()=>{
          imprint(d,'plate',[[-1.496,.116,.259],[1.496,.116,.259],[1.496,1.028,.259],[-1.496,1.028,.259]],tint(pale,.766))
          for(const h of [.055,1.059])block(d,0,h,.246,3.214,.069,.09,brass)
          badge(d,0,.574,.283,.942,true)
        })
      }
    }
  }
}

// Shorter, skewed ribs at the neighbouring two crossings. The bottom
// fold is visible from the lane and the tie rods from the platform.
function skew(ctx,d,path,warm) {
  const color=warm?ox:teal
  const shade=warm?[2.176,1.211,.942]:[1.251,1.634,1.816]
  for(let i=1;i<path.length;i++){
    const a=path[i-1],b=path[i]
    beam(d,a,b,.421,-.708,-.026,shade,'arch',patina)
    beam(d,a,b,.537,-.799,-.681,edge)
    beam(d,a,b,.526,-.095,.067,color)
    rimPlate(d,a,b,.549,-.765,-.708,i%3===1?(warm?opal:blue):brass,i%3===1?'lamp':'metal')
    const [x,y,z]=b()
    for(const s of sides){
      rod(d,a(s*.282,-.866),b(s*.282,-.866),.076,brass)
      if(i%2===0)rod(d,b(s*.431,.018),b(s*.431,-.744),.059,steel)
    }
    if(i===5||i===11)lamp(ctx,d,x,y-1.097,z,warm)
    if(i>4&&i<12&&i%2===0){
      block(d,x,y+.053,z,.639,11.462-y,.419,gunmetal)
      // Keep both middle ties clear of the old under-deck lantern.
      const reach=i===8?.489:1.526
      for(const s of sides)rod(d,b(s*.327,.039),[x,11.513,z+s*reach],.104,edge)
    }
  }
}

export function causeway(ctx){
  const d=new Draft(ctx.materials,'The Lark • bowed spans')
  // All three spans share one draw per finish. Let the street culler
  // discard a hidden rib without losing its reflection in the pavement.
  const retain=streetSightlines(ctx),cuts=new Map()
  function bay(draw) {
    draw()
    for(const {kind,i} of d.data.values()){
      const m=ctx.materials[kind]
      if(!cuts.has(m))cuts.set(m,[])
      cuts.get(m).push(i.length)
    }
  }
  let dial
  bay(()=>{
    gallery(ctx,d,crossing.west,false)
    dial=streetClock(d,crossing.west[7])
  })
  bay(()=>gallery(ctx,d,crossing.east,true))
  bay(()=>signalBox(ctx,d))
  bay(()=>bow(d,crossing.upper,1,true))
  bay(()=>bow(d,crossing.lower,-1,false))
  diagonals.forEach((path,i)=>bay(()=>skew(ctx,d,path,i===1)))
  const group=d.finish(ctx.scene)
  ctx.updates.push(winder(ctx,group,dial))
  for(const mesh of group.children)retain(mesh,cuts.get(mesh.material))
  ctx.reflectionLimits.push({mesh:group,range:68,x:-24,z:24})
}
