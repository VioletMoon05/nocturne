import { Draft, sin, cos, tint } from './draft.js'
import { paint } from './lapidary.js'
import { lamp } from './ornament.js'
import { pair, brass, bronze, gold, ivory, jade, strut, relief } from './opalLine.js'

const ocean=0x07515f,sand=0xe98e6b,indigo=0x183360
const tints=[
  [0x092f4c,0x175b75,0x27949d,0x93fae1,ivory,gold,0xd7755b,0x4c2839,0x204e7b,0x5ce6db],
  [0x351d46,0x782452,0xc75274,0xfa9775,ivory,jade,0x4da8b5,0x3c4476,0xb87382,0xffc690],
  [0x240f33,0x593f89,0x4c72c7,0x6ae6ec,ivory,0xffc490,0xe76579,0x9a2d4b,0x72a6a2,0xffddac]
]

// Manta lanterns. The dark struts bend with the swept leading edge,
// and the second skin meets the first along both margins. The hinged
// bearing above the spine stays registered to its suspension cable.
function glider(d,r,hue){
  const colors=tints[hue],pi=Math.PI
  const sample=(s,u,v,f)=>{
    const high=.596-.311*u-.382*u*u
    const low=-.097-.674*(1-u)**2.21
    const t=sin(pi*v)
    const wing=.288*u*u-.139*sin(4.747*u)
    const camber=t*(.058+.121*Math.exp(-8*u))*(1-u)**.41
    return [s*r*u,r*(wing+.058*(1-u)*cos(pi*v)+f*camber-.211),r*(high*(1-v)+low*v)]
  }
  for(const s of pair){
    const count=17
    for(let j=0;j<count;j++){
      const u=j/count,w=(j+1)/count
      for(let k=0;k<9;k++){
        const v=k/9,t=(k+1)/9
        for(const f of pair){
          const a=sample(s,u,v,f),b=sample(s,w,v,f),c=sample(s,w,t,f),e=sample(s,u,t,f)
          const k0=(j%2?.83:.536)*(.831+.299*sin(j*1.49+k*.83))
          const m=tint(colors[k],k0),n=tint(colors[k+1],k0*1.079)
          paint(d,j===count-1?[a,b,e]:[a,b,c,e],j===count-1?[m,m,n]:[m,m,n,n])
          if(j%3===0&&j>0)strut(d,a,e,r*.0061,bronze)
        }
      }
      for(const v of [0,1])strut(d,sample(s,u,v,0),sample(s,w,v,0),r*.0111,brass)
      if(j%2===1){
        const q=sample(s,u,.354,-1)
        d.ball(...q,r*.017,r*.018,r*.016,tint(ivory,1.19),'lamp',6)
      }
    }
    // Two cephalic fins curled back to frame the mouth.
    let prev
    for(let i=0;i<=9;i++){
      const f=i/9
      const x=s*r*(.189-.072*sin(f*pi*.658)),y=r*(-.205-.113*sin(f*pi)),z=r*(.471+.22*sin(1.983*f))
      const e=r*(.083-.053*f)
      const a=[x,y+e,z],b=[x,y-e,z],c=[x+e*s,y,z]
      if(prev){
        paint(d,[prev.a,a,c,prev.c],[ocean,colors[2],gold,jade])
        paint(d,[prev.b,b,c,prev.c],[indigo,colors[7],ivory,gold])
        strut(d,b,prev.b,.0063*r,brass)
      }
      prev={a,b,c}
    }
    d.ball(.243*s*r,-.251*r,.462*r,.064*r,.077*r,.086*r,bronze,'metal',9)
    d.ball(.253*s*r,-.257*r,.497*r,.051*r,.047*r,.06*r,ivory,'diffuser',9)
    d.ball(.255*s*r,-.27*r,.55*r,.03*r,.032*r,.018*r,indigo,'metal',8)
    for(let i=0;i<5;i++){
      const p=i*.053
      strut(d,[.064*s*r,-r*(.389+p*.188),r*(.367-p)],[.198*s*r,-r*(.376+p*.139),r*(.287-p)],
        .009*r,i%2?brass:bronze)
    }
  }
  d.column(0,-.125*r,0,.017*r,.129*r,brass,'metal',.024*r,8)
  d.ball(0,-.028*r,0,.035*r,.033*r,.033*r,gold,'metal',7)
  d.ball(0,-.259*r,.451*r,.195*r,.088*r,.179*r,indigo,'metal',12)
  strut(d,[-.101*r,-.283*r,.609*r],[.101*r,-.283*r,.609*r],.011*r,brass)
  let last
  for(let j=0;j<=25;j++){
    const t=j/25,point=[.246*r*sin(t*4.688)*t,-r*(.242+.233*sin(t*5.97)),r*(-.631-1.267*t)]
    if(last){
      d.rod(last,point,r*(.022-.018*t),j%4?colors[2]:gold,'shade',6,r*(.022-.018*t))
      if(j%4===0)d.ball(...point,.023*r,.023*r,.022*r,j%8?ivory:jade,'diffuser',6)
    }
    last=point
  }
}

export function exhibition(ctx,d){
  // Offset the outer lamps along the promenade so none of the lights
  // eclipse the sea-glass dome when viewed from the western crossing.
  const rigs=[
    [-5.173,9.412,-7.309,2.44,.781,1],
    [1.067,10.403,-.239,4.29,.209,0],
    [6.07,8.832,6.461,2.142,-.839,2]
  ]
  for(const [x,y,z,r,a,hue] of rigs){
    const anchor=x=>[x,y+2.593+.0113*x*x,z]
    for(const s of pair){
      d.block(10.846*s,y+3.563,z,.786,1.034,.613,bronze,'metal',.078)
      d.ball(s*10.611,y+3.887,z,.219,.219,.219,brass,'metal',7)
    }
    for(let j=-13;j<13;j++){
      const p=anchor(j*11/13),q=anchor((j+1)*11/13)
      strut(d,p,q,.029,0x151827)
      if(j%2===0){
        d.ball(...q,.073,.091,.073,hue===0?jade:gold,'lamp',6)
        if(Math.abs(j)===10){
          const [u,h,v]=q
          strut(d,q,[u,h-2.857,v],.021,brass)
          d.ball(u,h-2.977,v,.218,.387,.218,ivory,'diffuser',9)
          d.column(u,h-2.72,v,.211,.219,brass,'metal',.079,9)
        }
      }
    }
    strut(d,anchor(x),[x,y,z],.039,brass)
    const tail=d.world(x,y,z)
    const model=new Draft(d.materials,'East Quay • gliding manta')
    glider(model,r,hue)
    const kite=model.finish(ctx.scene)
    kite.position.set(...tail)
    kite.rotation.order='YXZ'
    ctx.reflectionLimits.push({mesh:kite,x:tail[0],z:tail[2],range:48})
    ctx.updates.push((_,t)=>{
      const p=ctx.camera.position
      kite.visible=(p.x-168)**2+(p.z+96)**2<101*101&&p.y<61
      kite.rotation.set(.112+.039*sin(t*.613+hue),a+.042*cos(t*.33+hue),.048*sin(t*.495+hue*3.776))
    })
    const light=hue===1?sand:hue===2?0x8fc2f4:jade
    lamp(ctx,...d.world(x,y-.416*r,z),light,r*2.891,.129,9.674,1.119,'plate')
    relief(ctx,d,x,y-r*.512,z,r*1.84,r*.713,r*1.247)
    ctx.nav.air(...d.world(0,y+2.489,z),22.239,1.713,.416)
  }
}
