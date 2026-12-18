import { TAU, HALF, cos, sin, tint, random } from './draft.js'
import { patch } from './pigment.js'
import { cartouche } from './westBlockReturns.js'
import { ivory, copper, gilt, antique, pine, sides, arc, cut, oval, stamp, piping,
  cabochon, fin } from './westBlockMetal.js'

const rail=0x184244,iron=0x112e34,stem=0x193334
// Seen through the bronzed panes, each silhouette starts at its pot.
// The ribs arch independently and the leaflets hang under the tips.
function palm(d,edge,rng,lane){
  const foot=.264+lane*.426+.1*rng()
  const top=foot+.311*(.5-rng()),height=(lane?1.798:2.53)+.399*rng()
  const crown=edge(top,height,.981)
  const pot=t=>edge(foot+t,1.607,.978)
  d.face([edge(foot-.078,1.155,.979),edge(foot+.078,1.155,.979),pot(.146),pot(-.146)],0x223238,'shell')
  d.rod(pot(-.17),pot(.17),.029,copper,'brass',5)
  d.rod(edge(foot,1.53,.979),crown,.043,stem,'brass',5,.021)
  for(let n=0;n<6;n++){
    const s=n%2?1:-1,j=n>>1
    const width=s*(.506-.114*j+.105*rng()),lift=.146+.131*j+.09*rng()
    const end=-.321+.241*j+.158*rng(),step=.969+.0024*n+.013*lane
    const at=(t,offset=0,h=0)=>edge(top+width*(t+offset),height+end*t+lift*sin(Math.PI*t)+h,
      step+.009*t+.036*h+.007*offset)
    for(let i=0;i<8;i++){
      const t=i/8,k=t+.125
      const v=.042+sin(Math.PI*t)*(.112+.019*j)
      const point=at(t+.106,.156,-v)
      d.face([at(t,0,.024),at(k,0,.021),point,at(t,.111,-v*.49)],0x0f272a,'shell')
      d.face([at(t,0,.022),at(t,.128,v*.671),at(k,0,.019)],0x163333,'shell')
    }
  }
}

// A nine-bay bow window follows the existing second floor. The glazing,
// lead came, palm silhouettes, tiled ribs and reflections turn together.
function conservatory(d) {
  const n=9,rng=random(9227)
  const at=(u,k,y)=>[4.454*k*sin((u-.5)*Math.PI),y,.307+2.28*k*cos((u-.5)*Math.PI)]
  for(let i=0;i<n;i++){
    const a=i/n,b=(i+1)/n
    const slab=(base,top,lower,upper,c,kind='shell')=>d.face([
      at(a,lower,base),at(b,lower,base),at(b,upper,top),at(a,upper,top)],c,kind)
    slab(.128,.571,.877,1.109,rail)
    slab(.535,.728,1.136,1.136,antique,'brass')
    slab(.728,.882,1.136,1.069,pine)
    slab(.898,1.251,1.038,1.062,iron)
    slab(1.192,1.274,1.089,1.089,gilt,'inlay')
    slab(4.077,4.264,1.126,1.108,gilt,'brass')
    slab(4.268,4.319,1.106,1.106,ivory,'silkGlass')
    slab(4.329,4.555,1.073,1.064,iron)
    const edge=(t,h,k=1)=>{
      const l=at(a,k,h),r=at(b,k,h)
      return [l[0]+(r[0]-l[0])*t,h,l[2]+(r[2]-l[2])*t]
    }
    const warm=tint(0xf3a657,.482+rng()*.386)
    patch(d,[edge(0,1.265,.939),edge(1,1.265,.939),edge(1,4.188,.939),edge(0,4.188,.939)],
      [0x5e3029,0x893c29,warm,tint(0xf1ad64,.422+rng()*.419)],'silkGlass')
    palm(d,edge,rng,0)
    palm(d,edge,rng,1)
    d.face([edge(0,1.17,1.01),edge(1,1.17,1.01),edge(1,4.118,1.01),edge(0,4.118,1.01)],0x658082,'glass')
    for(const y of [.731,1.271,3.311,4.098]){
      d.rod(edge(0,y,1.027),edge(1,y,1.027),.036,gilt,'inlay',5)
      if(y===.731)for(let j=0;j<6;j++)d.ball(...edge((j+.5)/6,.638,1.145),.034,.034,.034,ivory,'silkGlass',6)
    }
    const q=u=>edge(u,3.077+.843*Math.sin(u*Math.PI),1.033+.008*sin(u*Math.PI))
    d.chain(Array.from({length:11},(_,j)=>q(j/10)),.039,gilt,'inlay',5)
    for(const s of sides)d.rod(edge(.5,3.329,1.036),edge(.5+s*.497,3.912,1.036),.018,antique,'brass',4)
    if(i%2===0){
      const w=edge(.5,3.447,1.04)
      d.ball(...w,.058,.109,.058,ivory,'silkGlass',7)
    }
    for(const u of [a,...(i===n-1?[b]:[])]){
      d.rod(at(u,1.052,1.15),at(u,1.052,4.168),.091,iron,'shell',7)
      d.rod(at(u,1.081,1.171),at(u,1.081,4.182),.028,gilt,'inlay',5)
    }
    for(let j=0;j<6;j++){
      const ring=t=>[4.516+1.439*sin(HALF*t),1.049*cos(HALF*t)+.033]
      const [y,k]=ring(j/6),[h,r]=ring((j+1)/6)
      slab(y,h,k,r,tint(j%2?0x2a7772:0x225a61,.561+.322*cos(i*2.143+j*.931)),'inlay')
      d.rod(at(a,k,y),at(a,r,h),.061,copper,'brass',6)
      d.rod(at(a,k+.011,y),at(b,k+.011,y),.023,gilt,'inlay',4)
    }
  }
  d.column(0,5.858,.339,.274,.621,antique,'brass',.096,10)
  d.ball(0,6.447,.341,.122,.244,.122,ivory,'shade',9)
  for(const s of sides)for(let i=0;i<2;i++){
    const x=s*(1.426+i*1.774),z=2.56-.593*i
    d.block(x,-.662,.413,.334,.926,.493,iron,'shell',.056)
    d.block(x,-.668,.437,.409,.107,.543,gilt,'brass',.034)
    const arc=t=>[x,-.513+.944*(1-(1-t)**2),.524+(z-.494)*t]
    const support=Array.from({length:13},(_,j)=>arc(j/12))
    d.chain(support,.09,iron,'shell',6)
    d.chain(support.map(([x,y,z])=>[x,y-.077,z+.047]),.021,copper,'inlay',5)
    for(const u of [.24,.51,.797]){
      const v=arc(u)
      d.rod(v,[x,.565,v[2]],.051,gilt,'brass',5)
    }
    cabochon(d,x,-.429,.702,.11,gilt)
  }
}

// A handblown vase set before the pulled blind. Layered cut glass picks
// up a small direct highlight from the two original canopy lanterns.
function stillLife(d){
  const backing=cut(0,.012,1.843,2.14,.228)
  stamp(d,backing,.074,.104,0x182938,'shell')
  piping(d,backing,.09,.022,gilt,'inlay')
  arc(d,0,1.341,.104,.676,.676,.018,0,TAU,0x84ada6,'inlay',32)
  for(let j=0;j<7;j++){
    const a=.683+j*.302,x=cos(a)*.792,y=1.05+.726*sin(a)
    d.rod([0,.565,.121],[x,y,.126],.014,0x648564,'inlay',4)
    for(let k=0;k<6;k++){
      const b=k*TAU/6,s=.024*(j%2)+.081
      d.ball(x+s*cos(b),y+s*sin(b),.131,s*.812,s*.796,.061,j%2?0xe0916c:0xffceb6,'silkGlass',6)
    }
    d.ball(x,y,.194,.041,.041,.032,0xfda933,'silkGlass',6)
  }
  d.ball(0,.479,.14,.286,.337,.097,0x357a74,'silkGlass',12)
  d.block(0,.663,.161,.213,.27,.094,0x407e76,'inlay')
  d.panel(0,.892,.219,.327,.047,gilt,'inlay')
  d.panel(0,.115,.226,.531,.079,gilt,'inlay')
  d.ball(-.129,.561,.226,.031,.09,.011,ivory,'shade',7)
}

export function petal(d){
  d.at(3.115,6.561,0,0,()=>conservatory(d))
  cartouche(d,3,3,0,4.749,6.098,1.154,0x102e33,0x8dbdaf)
  d.at(7.555,.711,.157,0,()=>stillLife(d))
  for(const s of sides){
    for(let i=0;i<3;i++){
      const x=s*(3.019+i*3.017)
      d.block(x,.474,.249,.169,2.424,.199,pine,'shell',.031)
      for(const u of sides)d.panel(x+u*.063,.521,.369,.02,2.331,gilt,'inlay')
      for(const y of [.787,2.427]){
        fin(d,x,y,.361,.194,.498,0xe29e54)
        cabochon(d,x,y+.169,.37,.058,0x98b382)
      }
    }
    for(const x of [s*4.612,s*10.462]){
      const y=5.314
      const dial=oval(x,y,.724,.724)
      stamp(d,dial,.377,.288,rail)
      piping(d,dial,.39,.027,gilt,'inlay')
      for(let i=0;i<8;i++){
        const a=TAU*i/8,polar=(r,v,z)=>[x+cos(a+v)*r,y+sin(a+v)*r,z]
        const p=polar(.187,0,.42),q=polar(.58,0,.456),m=polar(.416,0,.562)
        for(const u of sides){
          const v=polar(.419,.268*u,.43)
          d.face([p,v,m],u>0?0x976453:0xe6b478,'silkGlass')
          d.face([q,v,m],u>0?0xb68160:0xefd7aa,'silkGlass')
        }
      }
      cabochon(d,x,y,.512,.145,0xf79956)
    }
  }
}
