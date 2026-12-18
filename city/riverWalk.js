import {Draft,TAU,cos,sin,tint} from './draft.js'
import {paint,wash} from './lapidary.js'
import {pierSurfaces} from './riverMetal.js'
import {radioRow} from './radioRow.js'

const gold=0xeb9953,honey=0xffce81,milk=0xffefc0,brass=0xa95c3e
const iron=0x151d33,ink=0x0c0e1d,wine=0x71102b
const aqua=0x73d1dd,teal=0x24596a,sea=0x42a48e,olive=0x176052
const sides=[-1,1]
const uv=[[0,0],[1,0],[1,1],[0,1]]

function glow(ctx,d,x,y,z,color,radius,strength){
  const p=d.world(x,y,z)
  ctx.lights.push({x:p[0],y:p[1],z:p[2],color,radius,strength})
}

// Lead straps follow the bends of the glass. The underside of each petal
// has a second facet so that a streetlight travels over it as you pass.
function bloom(d,x,y,z,r,tone,pale,petals,angle,star=false) {
  for(let j=0;j<petals;j++){
    const a=j*TAU/petals+angle
    const p=(u,v,h)=>[x+r*(u*sin(a)+v*cos(a)),y+r*(u*cos(a)-v*sin(a)),z+h*r]
    const w=(star?1.37:2.01)/petals
    const heel=p(.061,0,.054),a0=p(.544,0,.192),lip=p(.933,0,.054)
    const c=(star||j%2)?pale:tint(tone,1.8)
    for(const t of sides){
      const edge=p(.621,t*w,.041),tip=p(star?1.057:.892,t*w*.62,.08)
      paint(d,[heel,edge,a0],[brass,tone,c],'inlay')
      paint(d,[edge,lip,a0],[tone,pale,c],'inlay')
      paint(d,[edge,tip,lip],[tone,pale,pale],'inlay')
      d.chain([heel,edge,tip,lip],r*.013,brass,'metal',4)
    }
    if(!star)d.rod(p(.227,0,.151),p(.615,0,.196),r*.018,honey,'shade',4,r*.009)
  }
  d.rod([x,y,z-.183*r],[x,y,z+.181*r],.193*r,brass,'metal',14,.206*r,true)
  d.ball(x,y,z+.208*r,r*.157,r*.157,r*.127,milk,'shade',10)
}

function stalk(d,x,y,z,s,r) {
  const p=t=>[x+r*s*(t+.12*sin(6*t)),y+r*(.42*sin(6*t)+.9*t),z+.13*r*sin(t*3.1)]
  let last=p(0)
  for(let j=1;j<=14;j++) {
    const u=j/14,next=p(u)
    d.rod(last,next,.037*r,olive,'shade',5,.031*r)
    if(j%4===2) {
      const [a,b,c]=next,h=j===6?-1:1
      const middle=[a+r*s*.071,b+r*h*.176,c+.07*r]
      const tip=[a+r*s*.285,b+r*h*.32,c+.044*r]
      paint(d,[next,middle,tip],[olive,sea,olive])
      paint(d,[next,tip,[a+s*.172*r,b+h*.032*r,c+.094*r]],[sea,olive,olive])
    }
    last=next
  }
}

function florist(ctx,d){
  // Three hand-made glass roses in a projecting cast-iron trellis.
  d.block(0,5.294,.51,11.842,.308,1.442,iron,'marble',.179)
  d.block(0,5.538,.641,11.926,.131,1.366,brass,'metal',.152)
  d.block(0,5.649,1.311,11.533,.034,.084,honey,'shade')
  for(const s of sides){
    for(let k=0;k<=2;k++) {
      const x=(2.113+k*.77)*s
      d.rod([x,5.921,1.313],[x,8.68,.036],.067,brass,'metal')
      d.rod([x,5.621,1.211],[x,5.991,1.309],.116,brass,'metal',6,.071)
    }
    stalk(d,s*.06,5.729,1.249,s,2.614)
    stalk(d,s*2.192,5.741,1.161,s,2.51)
    bloom(d,s*3.26,7.438,1.347,1.832,0x922348,0xff9a70,8,s*.251)
    bloom(d,s*4.981,6.537,1.357,.791,0xcc5636,milk,5,s*.211)
    for(let i=0;i<3;i++){
      const x=(4.526+i*3.016)*s
      const y=i===0?5.091:5.513
      if(i>0){
        d.block(x,4.396,.218,2.716,1.883,.432,olive,'marble',.084)
        wash(d,x,4.456,.441,2.588,1.749,0x0a1c30,0x183840)
        bloom(d,x,y-.183,.463,.831,0x993344,0xf08c56,6,.21)
      }
      for(const b of sides){
        const a=x+1.029*b
        d.rod([a,.178,.331],[a,.299,.347],.042,gold)
        d.panel(a,.26,.311,.052,.136,sea,'shade')
      }
      d.panel(x,.491,.358,2.614,.036,gold,'shade')
    }
    for(const v of [1,2,3,4]){
      const x=3.016*s*v
      for(const t of sides)d.panel(x+t*.09,.624,.372,.046,3.446,sea,'shade')
      d.block(x,.123,.333,.425,.297,.156,iron,'metal',.044)
      d.block(x,.434,.333,.43,.042,.166,brass,'metal')
      d.block(x,4.282,.36,.116,2.021,.207,olive,'metal')
      if(v>=2)d.panel(x,4.389,.478,.047,1.792,gold,'shade')
    }
    d.block(2.36*s,.576,.269,.292,2.36,.155,olive,'marble',.046)
    for(let i=0;i<3;i++){
      const x=(i%2?.085:-.055)+2.36*s
      bloom(d,x,.991+i*.614,.368,.297,i===1?0xb97332:0xa42244,i===1?milk:0xf18778,6,.282*i)
    }
    for(let i=0;i<4;i++){
      const x=(3.407+i*2.714)*s
      d.rod([x,3.198,1.593],[x,3.062,1.581],.03,brass)
      d.column(x,2.967,1.581,.099,.103,honey,'shade',.074,8)
      d.column(x,2.961,1.581,.115,.034,brass,'metal',.111,8)
    }
    d.panel(s*6.119,1.73,.762,10.518,6.826,0x560816,'bloom',uv)
    glow(ctx,d,s*6,2.798,1.357,0xff8b77,5.993,.964)
  }
  bloom(d,0,8.313,1.773,3.035,0xcf253f,0xffb388,11,.293)
  bloom(d,0,8.313,2.173,1.781,0xc31c3a,0xffdb9e,7,.42)
  d.panel(0,4.561,2.631,10.126,7.513,0x7b1523,'bloom',uv)
  glow(ctx,d,0,6.493,2.971,0xff8355,9.106,1.74)
}

function nib(d,x,y,z,s,tilt) {
  const p=(u,v,r=0)=>[x+s*(u*cos(tilt)-v*sin(tilt)),y+s*(v*cos(tilt)+u*sin(tilt)),z+r*s]
  // The slit, shoulder polish and breather hole are set into a curved nib.
  for(const t of sides){
    const foot=p(.022*t,0,.036),curve=p(.388*t,.847,0),edge=p(.239*t,1.489,.065)
    const join=p(.02*t,.804,.195),top=p(.02*t,1.489,.221)
    paint(d,[foot,curve,join],[milk,brass,honey])
    paint(d,[join,curve,edge,top],[honey,gold,0xbf7046,t===1?milk:gold])
    d.chain([foot,curve,edge],.022*s,brass,'metal')
    d.rod(join,foot,.019*s,ink,'shade',4)
    d.chain([p(t*.124,.783,.174),p(t*.217,1.01,.122),p(t*.127,1.329,.197)],s*.023,wine,'shade',4)
  }
  d.rod(p(0,.809,.163),p(0,.809,.226),s*.074,ink,'shade',10,s*.078,true)
  d.rod(p(0,1.468,.044),p(0,2.321,.044),s*.291,teal,'metal',10,.359*s,true)
  for(const h of [1.508,1.665,2.218]){
    const r=.349+(h>2?.052:0)
    d.rod(p(0,h,.044),p(0,h+.074,.044),s*r,h===1.665?aqua:gold,'shade',10)
  }
}
function stationer(ctx,d) {
  d.block(0,5.371,.561,8.342,.381,1.584,ink,'marble',.105)
  d.block(0,5.699,.63,8.449,.101,1.57,teal,'metal',.137)
  for(const s of sides){
    // Five curved brass leaves of the open book, seen edge-on from below.
    for(let j=0;j<=4;j++){
      const p=i=>[s*(.119+.891*i),5.946+.16*i+.61*sin(i*.847)+j*(.09+i*.063),1.461-j*.051]
      let a=p(0)
      for(let k=1;k<=5;k++){
        const b=p(k)
        paint(d,[a,b,[b[0],b[1]-.096,b[2]],[a[0],a[1]-.092,a[2]]],[j%2?honey:aqua,brass,teal,brass])
        a=b
      }
    }
    for(let j=0;j<3;j++) {
      const x=(4.521+3.017*j)*s
      for(let m=-1;m<=1;m++) {
        const u=x+.41*m
        d.block(u,4.853,.286,.312,1.157,.217,teal,'metal',.061)
        d.panel(u,4.942,.402,.237,.964,m===0?0x7a9d9d:0x387080,'shade')
        for(const y of [4.997,5.173,5.869])d.panel(u,y,.409,.292,.043,honey,'shade')
      }
      d.panel(x,.856,.371,2.48,.047,brass,'shade')
      d.panel(x,.714,.319,2.247,.033,0x668f9c,'shade')
    }
    for(let k=1;k<=4;k++){
      const u=k*s*3.017
      for(const h of [1.027,3.387,4.162,6.48])d.block(u,h,.351,.592,.057,.125,brass,'metal',.051)
      d.panel(u,1.136,.391,.124,2.171,teal,'shade')
      for(const a of sides)d.panel(u+.149*a,.977,.392,.028,2.913,0x547196,'shade')
      d.block(u,3.331,.414,.223,.107,.275,brass,'metal')
      d.block(u,3.413,.439,.153,.462,.214,honey,'shade',.051)
      d.block(u,3.902,.409,.277,.131,.296,iron,'metal',.057)
    }
    for(const y of [4.139,6.476]) d.panel(s*7.99,y,.627,8.38,.047,aqua,'shade')
    d.panel(s*6.719,2.106,.751,10.632,6.557,0x0c4257,'bloom',uv)
    glow(ctx,d,s*6.719,3.162,1.057,0x85cacb,6.353,.921)
  }
  d.rod([0,8.134,.519],[0,8.134,2.254],2.637,iron,'metal',40,2.753,true)
  d.at(0,0,1.241,0,()=>{
  d.rod([0,8.134,.945],[0,8.134,2.25],2.756,teal,'metal',40,2.754,true)
  for(const [r,c,k]of [[2.764,brass,.087],[2.659,aqua,.034],[2.537,teal,.023],[2.403,honey,.013]])d.bezel(0,8.134,2.274,r,k,c,c===brass?'metal':'shade',40)
  d.face(Array.from({length:36},(_,i)=>[cos(i*TAU/36)*2.521,8.134+sin(i*TAU/36)*2.521,2.263]),0x122537,'shell')
  for(let k=0;k<36;k++) {
    const a=k*TAU/36,p=u=>[sin(a)*u,8.134+cos(a)*u,2.304]
    d.rod(p(k%2?1.718:2.012),p(2.347),.031,k%3?teal:gold,'shade',4,.012)
  }
  nib(d,-.911,6.487,2.522,1.617,-.556)
  d.ball(-.987,6.333,2.549,.109,.111,.104,aqua,'shade')
  d.panel(0,5.057,2.925,6.884,6.364,0x093847,'bloom',uv)
  })
  glow(ctx,d,0,4.476,2.53,0xffcfa3,6.363,1.447)
}

function corner(d,ctx,ix,side,t,color) {
  // Align the base precisely with the diagonal joint between the two
  // shop windows. A galleon lamp faces the crossroads, not the wall.
  d.at(ix+side*12.535,0,144+t*12.535,Math.atan2(side,t),()=>{
    d.block(0,.118,.049,1.31,6.837,.139,iron,'marble',.063)
    for(const h of [.124,.727,3.49,5.347,6.529]){
      d.block(0,h,.074,1.45,.157,.462,teal,'metal',.065)
      d.block(0,h+.069,.08,1.469,.039,.461,gold,'shade',.053)
    }
    for(const b of sides){
      d.block(b*.54,.271,.164,.159,6.379,.177,brass,'metal',.051)
      d.panel(b*.537,.778,.254,.049,2.62,color,'shade')
      d.block(b*.54,6.756,.356,.169,8.836,.351,iron,'marble')
      d.block(b*.54,8.039,.563,.076,5.866,.074,teal,'shade')
    }
    for(let i=0;i<5;i++){
      const m=i-2,u=m*.153,h=1.79-.18*Math.abs(m)
      d.block(u,1.977-h*.5,.186,.105,h,.122,i===2?color:gold,'shade')
    }
    d.block(0,3.371,.369,1.217,.314,1.036,brass,'metal',.139)
    d.rod([0,3.162,.154],[0,3.403,.951],.078,brass)
    d.column(0,3.779,.728,.205,1.44,milk,'shade',.391,8)
    d.column(0,5.219,.728,.441,.18,brass,'metal',.423,8)
    d.column(0,5.395,.728,.41,.621,iron,'metal',.037,8)
    d.ball(0,6.037,.728,.072,.104,.072,honey,'shade',8)
    for(let j=0;j<=7;j++){
      const a=j*TAU/8,p=(r,h)=>[r*sin(a),h,.728+r*cos(a)]
      d.rod(p(.231,3.692),p(.421,5.257),.027,iron,'metal',4)
    }
    for(const h of [3.719,3.877,4.881,5.121])d.column(0,h,.728,.24+(h-3.719)*.136,.054,brass,'metal',.255+(h-3.719)*.136,8)
    for(let i=-2;i<=2;i++){
      const x=i*.223,h=8.967-1.276*Math.abs(i)
      d.block(x,6.741,.358,.216,h,.27,teal,'metal',.046)
      d.block(x,7.023,.548,.061,h-.497,.071,i===0?color:brass,'shade')
      d.column(x,6.785+h,.407,.109,.571,brass,'metal',.021,8)
    }
    d.panel(0,2.106,1.047,4.991,5.277,0x57230d,'bloom',uv)
    glow(ctx,d,0,4.576,1.417,0xffaf69,6.744,1.095)
  })
}

export function buildRiverWalk(ctx){
  const d=new Draft(pierSurfaces(ctx),'The Pen • Fleurs')
  d.at(0,0,131,Math.PI,()=>stationer(ctx,d))
  d.at(48,0,131,Math.PI,()=>florist(ctx,d))
  for(const t of sides){
    corner(d,ctx,0,1,t,aqua)
    corner(d,ctx,48,-1,t,gold)
  }
  radioRow(d)
  // Record shop, couture house, travel agent and wireless showroom.
  for(const [x,z,radius,strength,color] of [
    [0,157,7.138,1.07,0xff9569],[48,157,6.913,1.141,0xffcb88],
    [0,109,7.817,1.116,0xffc77e],[48,109,7.043,1.165,0x82ddeb]
  ]){
    for(const sign of sides)glow(ctx,d,x+7.364*sign,3.661,z+1.444,color,radius,strength)
    glow(ctx,d,x,4.112,z+2.371,0xffb261,6.778,1.227)
  }
  const north=d.finish(ctx.scene)
  ctx.reflectionLimits.push({mesh:north,x:24,z:140,range:81})
  ctx.updates.push(()=>{
    const {x,y,z}=ctx.camera.position
    north.visible=(x-24)**2+(z-144)**2+y*y<91**2
  })
}
