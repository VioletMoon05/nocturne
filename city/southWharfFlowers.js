import { cos, sin, TAU, HALF, tint, random } from './draft.js'
import { patch } from './pigment.js'
import { brass, bronze, copper, amber, pearl, ice, navy, sides } from './southWharfAlloy.js'
import { blossoms, chalk } from './southWharfMarket.js'
import { neonBlade } from './southWharfNeon.js'

const crimson=0xea2444,coral=0xff6255,plum=0x590e26
const bud=0xffc25b,leaf=0x16645b,cell=0x80ead3

// Each sliver of hot glass deepens in colour towards its base. Make
// the petal curl out on the near side of the blossom, so the silhouette
// stays legible seen from underneath or walking along the shop's return.
function petal(d,n,k,r,offset,inner){
  const angle=TAU*k/n+offset
  const tone=inner?(k%3?coral:crimson):k%2?crimson:0xfd476b
  function p(t,s){
    const a=angle+.193*(1.-t)+s*(.49+.128*sin(t*Math.PI))*TAU/n
    const length=r*(.076+.924*t)*(1-.117*s*s*t)
    const z=(inner?1.321:.44)+r*(.291*t*t-.165*sin(t*Math.PI)+s*s*.133)
    return [length*sin(a),length*cos(a),z]
  }
  const glare=tint(tone,1.633)
  const stops=[0,.3,.626,.874,1]
  const values=[plum,tint(tone,.214),tone,glare,0xffbac0]
  for(const s of sides){
    for(let j=0;j<4;j++){
      const u=stops[j],v=stops[j+1],lo=values[j],hi=values[j+1]
      const bias=s<0?.65:1.07
      const a=p(u,0),b=p(v,0),c=p(v,s),f=p(u,s)
      patch(d,[a,b,c,f],[tint(lo,.661),tint(hi,bias*.729),tint(hi,bias),lo],'sail')
      d.rod(f,c,.041,brass,'bronze',5)
      if(s===1)d.rod(a,b,.026,inner?bud:coral,'wake',5)
      if(j===3)d.rod(b,c,.036,pearl,'bulb',5)
    }
  }
}
function frond(d,s,bottom){
  const root=[s*.338,-2.117,.176]
  const length=bottom?3.669:3.226
  const p=(t,k)=>{
    const w=sin(t*Math.PI)*k
    return [s*(.461+length*t-w*.257),-2.123+(bottom?1.259:4.252)*t*t+w*(bottom?.461:.684),
      .276+.713*t+.521*sin(t*Math.PI)*(1-Math.abs(k))]
  }
  d.rod(root,p(.496,0),.077,copper,'bronze',5)
  for(let j=0;j<5;j++){
    const a=j/5,b=a+.2
    d.rod(p(a,0),p(b,0),.042,ice,'wake',5)
    for(const k of sides){
      const l=p(a,k),r=p(b,k),u=p(a,0),v=p(b,0)
      const colors=[tint(leaf,.534+a),leaf,tint(cell,.298+b),0x355e62]
      if(!j)patch(d,[l,r,v],colors,'glass')
      else if(j===4)patch(d,[l,v,u],colors,'glass')
      else patch(d,[l,r,v,u],colors,'glass')
      d.rod(l,r,.037,k>0?brass:cell,k>0?'bronze':'glass',5)
      if(j&&j<4)d.rod(u,r,.026,brass,'bronze',4)
    }
  }
}
function roseWindow(d){
  for(const s of sides){
    d.rod([1.427*s,-2.531,-.503],[1.483*s,2.321,-.587],.123,bronze,'plate',6)
    for(const v of sides)d.rod([1.418*s,v*1.996,-.551],[1.417*s,v*2.217,-2.893],.087,brass,'bronze',6)
    frond(d,s,true);frond(d,s,false)
    for(let i=0;i<3;i++){
      d.bar(s*(2.41+.232*i),2.134,-.393,.179,4.428-.874*i,.334,bronze,'bronze')
      d.bar(s*(2.41+.232*i),2.633,-.218,.092,3.176-.726*i,.072,cell,'wake')
    }
  }
  d.boss(0,.193,-.819,3.056,0x173846,'plate',34,.511)
  d.bezel(0,.192,-.508,2.927,.109,brass,'bronze',36)
  d.bezel(0,.192,-.34,2.823,.037,ice,'bulb',36)
  for(let i=0;i<12;i++)petal(d,12,i,2.656+.384*sin(2.139*i),.161,false)
  for(let i=0;i<7;i++)petal(d,7,i,1.909+.117*cos(2.109*i),-.236,true)
  d.ball(0,0,1.673,.627,.613,.577,amber,'screw',17)
  for(let j=0;j<19;j++){
    const t=j*2.399,r=.569*Math.sqrt((j+.5)/19),x=r*sin(t),y=r*cos(t)
    const p=[x,y,2.411-r*r*.914]
    d.rod([x*.49,y*.49,1.593],p,.047,brass,'bronze',5)
    d.ball(...p,.083,.081,.088,j%2?pearl:amber,j%3===1?'bulb':'flame',7)
  }
}
function flowersBelow(ctx,d){
  const rng=random(96017)
  for(const s of sides){
    // The trough hugs the existing sill. Cards and baskets sit out of
    // the door swing and away from the lamps on the corner piers.
    const x=s*6.173
    d.block(x,.293,.367,6.878,.538,.441,0x663a2e,'walnut',.067)
    d.block(x,.729,.428,6.957,.112,.448,leaf,'plate',.056)
    for(const y of [.362,.805])d.bar(x,y,.628,6.817,.031,.032,brass,'bronze')
    for(let j=0;j<6;j++){
      const u=x+1.082*(j-2.5)
      const k=(j+(s===1?2:1))%4
      d.bar(u,.566,.608,.941,.259,.047,navy,'slate')
      d.boss(u,.573,.644,.084,brass,'bronze',8,.036)
      for(const side of sides){
        d.bar(u+.291*side,.568,.634,.296,.027,.038,copper,'bronze')
        d.bar(u+.504*side,.571,.613,.061,.427,.113,copper,'bronze')
      }
      blossoms(d,u,.849,.456,rng,k)
      chalk(d,u,.947,.673,4+k)
    }
    const [X,,Z]=d.world(x,0,.491)
    ctx.nav.wall(X,.12,Z,6.879,1.492,.398)
  }
}
export function florist(ctx,d){
  d.at(129.654,10.327,133.182,-1.843,()=>roseWindow(d))
  d.at(128.588,0,138.723,-1.892,()=>{
    neonBlade(d,'BLOOMS',8.423,1.039,0x42f5e2,tint(0x9cffed,1.837),-.433)
    for(const y of [9.161,13.944])for(const s of sides)d.bar(.623*s,y,-2.106,.147,.151,1.936,brass,'bronze')
  })
  ctx.glow(128.611,10.41,132.692,crimson,5.43,.393)
  ctx.glow(128.212,11.087,138.347,cell,4.78,.287)
  ctx.nav.air(129.8,6.175,134.76,4.803,10.331,10.073)
}

export function floristWindow(ctx,d){
  d.at(144,0,131,HALF*2,()=>{
    flowersBelow(ctx,d)
    for(const s of sides){
      const x=s*6.318
      for(let j=0;j<4;j++){
        const y=3.196+.163*j
        const start=x-3.322+.159*j
        d.rod([start,y,.464],[-start+2*x,y,.464],.021,j===0?cell:copper,j===0?'wake':'bronze',5)
      }
      for(let i=0;i<7;i++){
        const u=x+(i-3)*.95,y=3.468
        d.boss(u,y,.509,.15,brass,'bronze',10,.047)
        for(let j=0;j<6;j++){
          const a=j*TAU/6
          d.ball(u+.119*cos(a),y+.119*sin(a),.577,.08,.073,.064,i%2?crimson:bud,'glass',5)
        }
        d.boss(u,y,.619,.061,pearl,'bulb',8)
      }
    }
  })
}
