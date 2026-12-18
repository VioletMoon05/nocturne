import { TAU, cos, sin, tint } from './draft.js'
import { paint } from './lapidary.js'
import { night, lapis, jade, gilt, brass, aqua, opal, sides } from './nacreFront.js'
import { lamp } from './ornament.js'

const gold=0xfdc468,indigo=0x143465
const lamps=[
  [indigo,0x369597,0x75f2d8,0xdbffff],
  [0x69293f,0xe16a3a,0xffc175,0xffedca],
  [0x27204b,0x546999,0x9accff,0xffebce]
]

// Spun bronze and mouth-blown glass. The curl of each wire filament
// continues the corresponding fluted seam in the pendant's bell.
function medusa(d,r,index){
  const [dark,body,rim,hot]=lamps[index]
  const tiers=[[.656,.068,dark],[.594,.427,rim],[.445,.704,hot],[.218,.905,rim],
    [-.148,.967,body],[-.227,1,rim],[-.298,.998,hot],[-.383,.816,rim]]
  const points=(i,j)=>{
    const [y,span]=tiers[j],a=TAU*i/24
    const bend=i%2?.027:-.027
    const u=r*span*(1+bend)
    return [u*cos(a),r*(y+bend*(j>=4?3:.49)),u*sin(a)]
  }
  for(let i=0;i<24;i++)for(let j=0;j<tiers.length-1;j++){
    const glow=(k,t)=>tint(tiers[t][2],(.84+.21*cos(k*1.54))*(k%2?1.34:.617))
    paint(d,[points(i,j),points(i+1,j),points(i+1,j+1),points(i,j+1)],
      [glow(i,j),glow(i+1,j),glow(i+1,j+1),glow(i,j+1)])
    if(i%2===0)d.rod(points(i,j),points(i,j+1),r*.017,brass,'metal',4)
    if(j===5)d.rod(points(i,j),points(i+1,j),r*.024,gold,'shade',3)
  }
  d.ball(0,-.393*r,0,r*.636,r*.269,r*.636,tint(hot,1.59),'diffuser',12)
  d.column(0,.493*r,0,r*.307,.279*r,brass,'metal',.092*r,12)
  d.ring(0,.601*r,0,.431*r,.034*r,brass,'metal',12)
  d.ring(0,-.425*r,0,.696*r,.039*r,brass,'metal',12)
  for(let j=0;j<12;j++){
    const a=j*TAU/12
    const depth=1.45+.44*cos(j*4.17)+.316*sin(j*5.411)
    const flex=.113+.054*sin(j*1.313)
    const point=t=>{
      const l=.693-.323*t+flex*t*sin(7*t+j*3.221)
      return [r*(l*cos(a+t*.819)+.388*t*t),r*(-.427-t*depth),r*(l*sin(a+t*.819)+.149*t*t)]
    }
    for(let k=0;k<8;k++)d.rod(point(k/8),point((k+1)/8),(.023-.0014*k)*r,k<=1?brass:j%3===0?opal:rim,k<=1?'metal':'shade',4)
    d.ball(...point(1),r*.042,r*.074,r*.042,hot,'shade',6)
    if(!(j%2)){
      d.ball(...point(.719),r*.064,r*.117,r*.064,body,'shade',6)
      d.ball(...point(.416),r*.047,r*.064,r*.047,hot,'shade',6)
    }
  }
}

export function lanternFair(ctx,d){
  // The cables terminate on stairs of ironwork pinned into the piers.
  // No anchor stands in the pedestrian, traffic or flight paths.
  for(const [z,h,drops] of [
    [7.071,10.173,[[-4.742,.62,1,.784],[4.674,.773,0,.44]]],
    [11.327,11.615,[[-7.644,.584,0,1.607],[.149,1.071,2,.695],[7.669,.522,1,1.427]]]
  ])d.at(-24,0,z,0,()=>{
    const point=x=>[x,h-1.498*(1-(x/10.794)**2),.146*sin(x*.28)]
    const joints=[-10.794,...drops.map(a=>a[0]),10.794]
    for(let j=1;j<joints.length;j++){
      const x=joints[j-1],end=joints[j]
      for(let i=0;i<6;i++){
        const t=x+(end-x)*i/6
        d.rod(point(t),point(t+(end-x)/6),.026,night,'metal',5)
        if(i!==0)d.ball(...point(t),.034,.053,.034,i%2?opal:aqua,'shade',6)
      }
    }
    for(const side of sides){
      d.block(side*10.89,h-1.612,0,.614,2.614,.538,lapis,'metal',.134)
      d.block(side*10.716,h-1.414,0,.497,2.306,.362,brass,'metal',.073)
      d.block(side*10.471,h-.886,0,.066,1.381,.133,gilt,'shade')
      d.rod([side*10.781,h-.092,0],[side*9.471,h-.341,0],.123,brass,'metal',6,.071)
      d.rod([side*10.639,h-1.218,0],[side*9.472,h-.342,0],.056,brass,'metal',6)
      d.ball(side*9.451,h-.338,0,.128,.157,.12,gilt,'shade',8)
    }
    for(const [x,r,id,drop] of drops){
      const [u,v,w]=point(x),y=v-drop-.737*r
      d.rod([u,v,w],[u,y+.63*r,w],.044,brass,'metal',5)
      d.column(u,v-.17,w,.13,.161,jade,'metal',.073,8)
      d.at(u,y,w,x,()=>medusa(d,r,id))
      lamp(ctx,...d.world(u,y-.38*r,w),lamps[id][2],r*6.918,.224,r*12.145,1.429,'pendant')
    }
    const [a,b,c]=d.world(0,5.753,0)
    ctx.nav.air(a,b,c,22.676,h-5.419,2.626)
    for(const sign of sides){
      const args=[a+sign*5.516,b,c,11.297,h-5.246,2.457]
      ctx.nav.tower(...args,.33)
      ctx.nav.wall(...args)
    }
  })
}

export function scabbard(ctx,d){
  // Side lamps in the six fluted jambs, seen in silhouette when
  // looking down the avenue and as warm flashes from the pool.
  for(let j=-2.5;j<=2.5;j++){
    const x=4.718*j
    d.at(x,0,.54,0,()=>{
      d.block(0,1.713,.061,.328,1.421,.241,lapis,'metal',.048)
      d.column(0,2.068,.163,.149,.861,opal,'diffuser',.156,10)
      for(const s of sides){
        d.column(0,2.481+s*.459,.161,.178,.094,brass,'metal',.179,9)
        d.rod([.076*s,2.133,.283],[.119*s,2.879,.267],.016,brass,'metal',4)
        d.rod([.229*s,1.957,.056],[.078*s,2.053,.323],.026,gilt,'shade',4)
        d.rod([.172*s,3.102,.217],[0,3.412,.156],.038,brass,'metal',6,.009)
      }
      d.column(0,2.919,.163,.184,.271,brass,'metal',.043,8)
      d.column(0,1.766,.162,.061,.267,brass,'metal',.143,8)
      d.ball(0,1.753,.161,.056,.111,.057,aqua,'shade',6)
      ctx.glow(...d.world(0,2.461,.296),0xffb466,2.372,.217,'sconce')
    })
  }
  for(const s of sides){
    const x=s*7.077
    d.rod([x,5.584,.182],[x,5.584,1.722],.071,brass,'metal',6)
    d.rod([x,4.539,.297],[x,5.592,1.642],.044,brass,'metal',5)
    d.rod([x,5.695,1.641],[x,4.891,1.641],.025,brass,'metal',5)
    d.at(x,4.53,1.641,0,()=>medusa(d,.524,0))
    lamp(ctx,...d.world(x,4.325,1.643),0x41f2ce,3.677,.208,6.443,.851,'pendant')
    for(const u of [1.044,1.404]){
      d.rod([x-u,5.483,.232],[x,5.571,1.731],.027,brass,'metal',5)
      d.rod([x+u,5.483,.232],[x,5.571,1.731],.027,brass,'metal',5)
    }
  }
}
