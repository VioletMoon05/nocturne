import { Draft, TAU, cos, sin, tint } from './draft.js'
import { DynamicDrawUsage } from 'three'
import { enamel, cabochon, glassDrop, aureole, blend } from './opalGlass.js'
import { lamp } from './ornament.js'

const sides=[-1,1]
const gold=0xffbc64,pearls=0xffdfab,copper=0x965235,peach=0xff8860
const mint=0x96ecdf,ice=0xcdfafa,jade=0x23546a,iron=0x1f2338
const angle=.44,c=cos(angle),s=sin(angle),lip=4.44,base=2.916
const n=20

// Two crystal glasses touch at their rims. Each is a small lathe turned
// about its own tilted axis. The surface of the wine stays level in both.
function toast(ctx,d,hand,bead) {
  const radius=(base-lip*s)/c
  const p=(j,h,r=0)=>{
    const a=j*TAU/n
    return [hand*(base-h*s+c*r*cos(a)),.509+h*c+s*r*cos(a),r*sin(a)]
  }
  const hot=hand===1?0xff9266:0xffce6c,light=hand===1?0xffc6a6:0xffefaa
  const wine=hand===1?0xdd273f:0xf57219,shade=hand===1?0x650c37:0x933228
  const liquid=j=>{
    const a=p(j,3.126,.825),b=p(j,lip,radius)
    return blend(a,b,(3.856-a[1])/(b[1]-a[1]))
  }
  // Fine cuts under the bowl catch the cool reflection of the pavement.
  // Each foot is stepped into a rounded bronze mounting just behind it.
  const stem=[[0,.788],[.088,.762],[.16,.435],[.33,.202],[.493,.123],
    [1.938,.082],[2.176,.191],[2.342,.126],[2.53,.246]]
  const line=(j,h,r)=>d.rod(p(j,h,r),p(j+1,h,r),.032,pearls,'shade',5)
  for(let j=0;j<n;j++) {
    const warm=j%5===1||j%5===2
    const low=warm?copper:jade,high=warm?pearls:ice
    for(let i=1;i<stem.length;i++){
      const [h,r]=stem[i-1],[H,R]=stem[i]
      enamel(d,[p(j,h,r),p(j+1,h,r),p(j+1,H,R),p(j,H,R)],
        [j%2?high:low,low,j%2?mint:low,j%2?low:high])
    }
    enamel(d,[p(j,0,.788),p(j+1,0,.788),p(0,.039)],[high,low,j%2?jade:mint])
    line(j,0,.788)
    line(j,2.176,.191)
    line(j,lip,radius)
    const a=p(j,2.53,.246),b=p(j+1,2.53,.246)
    const v=p(j,3.126,.825),w=p(j+1,3.126,.825),m=p(j+.5,2.881,.677)
    const x=liquid(j),y=liquid(j+1),u=p(j,lip,radius),z=p(j+1,lip,radius)
    const cut=p(j+.5,3.225,.885)
    enamel(d,[a,b,m],[jade,high,hot])
    enamel(d,[a,m,v],[mint,low,light])
    enamel(d,[b,w,m],[pearls,low,wine])
    enamel(d,[v,m,w],[wine,hot,shade])
    enamel(d,[v,w,cut],[hot,shade,peach])
    enamel(d,[v,cut,x],[light,shade,j%2?hot:wine])
    enamel(d,[cut,w,y],[hot,wine,j%2?wine:light])
    enamel(d,[cut,y,x],[shade,hot,j%2?hot:light])
    enamel(d,[x,y,[hand*1.331,3.856,0]],[light,wine,hot])
    d.rod(x,y,.023,light,'lamp',4)
    // The empty space over the wine is clear all the way through.
    if(j%2===0)d.rod(x,u,.016,high,'shade',4,.028)
    if(j%5===1) {
      const l=blend(u,z,.752),q=blend(y,z,.381)
      enamel(d,[u,l,q],[jade,high,mint])
    }
    if(j%5===0) {
      d.rod(p(j,.317,.221),p(j,1.954,.097),.023,high,'shade',5,.013)
      d.rod(p(j,2.533,.254),p(j,3.129,.833),.022,mint,'shade',4)
    }
    if(j>0&&j<10){
      const k=blend(cut,x,.4+.273*sin(j*2.314),.076)
      bead(k,.024+.029*(.5+.5*sin(j*4.894)),light,.012+.12*k[1])
    }
  }
  for(let j=0;j<4;j++) {
    const a=p(5,j?2.069+j*.052:.213,j?.139:.397)
    glassDrop(d,...a,.127,.213,mint,jade)
  }
  for(const h of [.142,2.147,3.657]){
    const [x,y]=p(0,h)
    d.rod([x,y,-1.894],[x,y,0],.071,iron,'metal',6)
    d.rod([x,y-.446,-1.835],[x,y,-.065],.036,copper,'metal',5)
  }
  const [x,y]=p(5,3.484)
  lamp(ctx,...d.world(x,y,1.023),hot,3.136,.208)
  aureole(d,x,y,1.226,4.661,3.27,wine,.092)
}

// Effervescence is wired in sequence. A warm glint climbs the cut glass
// before fanning out above the clink. The mounting itself remains still.
function champagne(ctx,d,bead) {
  const rise=.509+lip*c-s*(base-lip*s)/c
  const origin=[0,rise,.038]
  for(const side of sides) {
    toast(ctx,d,side,bead)
    for(let j=0;j<5;j++){
      const span=.342+.496*j,h=2.878-.414*j
      const color=j%2?peach:pearls
      const p=t=>[side*span*t**1.28,rise+h*(2.33*t-1.36*t*t),.071+.124*t-.065*j]
      let a=origin
      for(let k=1;k<=10;k++){
        const b=p(k*.1)
        d.rod(a,b,.023+(.011-.001*k)*j,copper,'metal',4,.021)
        const q=blend(a,b,.612,.034)
        bead(q,.038+.039*(k%3===1?1:0)+.014*(j===2?1:0),color,.458+.077*k+.06*j)
        a=b
      }
      const end=p(1.079)
      d.rod(a,end,.021,copper,'metal',4,.014)
      glassDrop(d,...end,j%2?.16:.14,j%2?.316:.217,color)
      const [x,y,z]=p(.88)
      d.rod([x,y,z],[x,y,-1.971],.026,iron,'metal',4)
    }
    for(let j=0;j<6;j++) {
      const x=side*(1.539+.28*j),y=6.663-.158*j-.108*(j%2)
      bead([x,y,-.07],j%3?.051:.087,j%2?mint:gold,1.011+.109*j)
      d.rod([x,y,-.093],[x,y,-1.938],.025,iron,'metal',4)
    }
  }
  cabochon(d,0,rise,.103,.269,.335,gold,pearls,0xa04b28)
  for(const side of sides){
    const a=[0,rise,.219],b=[0,rise+side*.86,.213]
    d.rod(a,b,.123,pearls,'shade',5,.004)
    d.rod(a,[side*.675,rise,.219],.073,gold,'shade',5,.002)
  }
  lamp(ctx,...d.world(...origin),0xffae58,2.755,.306)
}

function bubbles(ctx,d) {
  const bulbs=new Draft(d.materials,'Opal Room • champagne filaments')
  const records=[]
  const rgb=bulbs.batch('shade').color
  const bead=(point,r,c,offset)=>{
    const start=rgb.length
    bulbs.ball(...d.world(...point),r,r,r,tint(c,1.428),'shade',6)
    records.push({start,end:rgb.length,offset})
  }
  champagne(ctx,d,bead)
  const group=bulbs.finish(ctx.scene),mesh=group.children[0]
  const color=mesh.geometry.attributes.color,base=color.array.slice()
  color.setUsage(DynamicDrawUsage)
  ctx.reflectionLimits.push({mesh,x:-6.87,z:15.12,range:31})
  let last=-1
  ctx.updates.push((_,time)=>{
    const p=ctx.camera.position
    group.visible=p.y<64&&(p.x+6.87)**2+(p.z-15)**2<87**2
    if(!group.visible||!Number.isFinite(time))return
    const step=Math.floor(time*20)
    if(last===step)return
    last=step
    for(const {start,end,offset} of records){
      const phase=(step*.05+3.849-offset)%3.849
      const pulse=phase<.743?sin(Math.PI*phase/.743):0
      const intensity=.627+2.642*pulse*pulse
      for(let i=start;i<end;i++)color.array[i]=base[i]*intensity
    }
    color.needsUpdate=true
  })
}

export function opalToast(ctx,d) {
  // y values in hotel Draft space are measured from the raised pavement.
  // Rail and legs are bolted into the rear of the existing DANCING blade.
  d.at(-6.87,10.393,15.267,0,()=>{
    for(const side of sides) {
      d.block(side*2.928,-.733,-.118,.186,1.277,.216,copper,'metal',.037)
      d.block(side*2.928,-.166,-.204,1.227,.336,.377,iron,'metal',.058)
      d.rod([side*2.971,.183,-.156],[side*2.994,.719,-1.98],.097,copper,'metal',6)
    }
    bubbles(ctx,d)
  })
}
