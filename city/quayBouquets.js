import { TAU, sin, cos, random, tint } from './draft.js'
import { enamel } from './opalGlass.js'
import { brass, bronze, gold, pearl, night, sides } from './quayCraft.js'
import { spill } from './quayShops.js'

const spruce=0x1a4846,fern=0x497252,sea=0x3f7a6c
const petals=[0xbf375b,0xd56350,0xfda675,0xfcb39b,0xd06589]
const lilacs=[0x5750ae,0x965091,0xb376b3,0xffafae,0x7c4680]

// The rose heads are built in short folded facets. A view from either
// end of the street shows their inclined centres. No crossed cut-outs.
function rosette(d,x,y,z,r,c,a){
  const b=sin(a),k=cos(a),h=sin(a*.36),m=cos(a*.36)
  const depth=z<.423?.401:1
  const point=(j,R,t)=>{
    const v=j*TAU/6+a
    const u=cos(v)*R*r,l=sin(v)*R*r,f=t*r
    return [x+k*u+b*f,y+m*l+h*(k*f-b*u),z+depth*(m*(k*f-b*u)-h*l)]
  }
  const mid=point(0,0,.19)
  for(let j=0;j<6;j++){
    const a=point(j,.73,.12),b=point(j+.5,1,.343),e=point(j+1,.73,.12)
    const core=point(j+.5,.347,.516)
    enamel(d,[a,b,core],[tint(c,.49),tint(c,.978),tint(c,.639)])
    enamel(d,[core,b,e],[tint(c,.471),c,tint(c,.678)])
    enamel(d,[a,core,mid],[tint(c,.331),tint(c,.88),tint(c,.199)])
    enamel(d,[core,e,mid],[tint(c,.87),tint(c,.292),j%3===0?pearl:brass])
  }
}

function leaves(d,x,y,z,r,a) {
  const p=(u,v,w)=>[x+r*(u*sin(a)+v*cos(a)),y+r*(u*cos(a)-v*sin(a)),z+w*r]
  const heel=p(0,0,0),tip=p(1,0,.186),mid=p(.5,0,.291)
  for(const s of sides){
    const a=p(.52,s*.289,.109)
    enamel(d,[heel,a,mid],[night,s<0?sea:spruce,fern])
    enamel(d,[tip,a,mid],[s<0?spruce:sea,fern,s<0?fern:spruce])
  }
}

export function flowerBox(d,x,style,plum,seed){
  const rng=random(173*seed+3092)
  const y=style===8?1.121:.773
  d.block(x,y-.219,.265,2.143,.214,.287,plum?0x582843:0x1d4641,'metal',.057)
  for(const h of [y-.194,y-.033])d.block(x,h,.251,2.202,.034,.33,bronze,'metal',.042)
  d.panel(x,y-.017,.419,2.089,.012,brass,'shade')
  for(let i=0;i<33;i++){
    const a=x+.06*i-1.011,h=y+rng()*.108
    leaves(d,a,h,.274,.272+rng()*.224,rng()*4.772-2.386)
    leaves(d,a,h-.088,.339,.127+rng()*.115,rng()*2.158+2.018)
    if(i%2===1){
      const c=(plum?lilacs:petals)[Math.floor(rng()*5)]
      rosette(d,a,h+.107,.35,.079+rng()*.078,c,rng()*2.007-1.053)
    }
  }
}

export function garland(d,x,y,z,w,seed,plum=false) {
  const rng=random(seed)
  const pt=t=>[x+w*(t-.5),y-.516*sin(Math.PI*t),z+.156*sin(Math.PI*t)]
  const n=46
  d.chain(Array.from({length:17},(_,j)=>pt(j/16)),.051,bronze,'metal',5)
  for(const sign of sides){
    const u=x+sign*w*.5
    d.rod([u,y,.22],[u,y,z],.039,brass,'metal',5)
    d.rod([u,y-.418,.324],[u,y,z],.029,bronze,'metal',5)
    d.ball(u,y,z,.087,.091,.113,gold,'metal',6)
  }
  for(let i=0;i<n;i++){
    const [u,h,v]=pt((i+.41)/n)
    leaves(d,u,h,v,.243+rng()*.287,.537+3.108*rng())
    leaves(d,u,h,v+.017,.169+rng()*.212,-.528-.446*rng())
    if(i%2===0){
      const c=(plum?lilacs:petals)[Math.floor(rng()*5)]
      rosette(d,u,h+.023+.114*rng(),v+.136,.132+rng()*.077,c,rng()*1.218-.696)
    }
    if(i%4===0){
      const q=(i%3)+1
      for(let j=0;j<q;j++){
        const a=j*.127+.211
        rosette(d,u+.069*cos((i+j)*2.17),h-a,v+.052,.094-j*.009,plum?lilacs[j+1]:petals[j+1],-.82+rng()*1.437)
      }
    }
  }
  spill(d,x,1.211,w,2.854,plum?0x865bb6:0xff7352,.073)
}
