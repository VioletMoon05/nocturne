import { TAU, tint, sin, cos } from './draft.js'
import { patch, spot } from './pigment.js'
import { gate } from './southReceiving.js'

const ink=0x14162a,lacquer=0x212d48,teal=0x154052,wine=0x772438,red=0xf94a32
const amber=0xff9e49,gold=0xffcf82,bronze=0x894236,brass=0xca8055,ivory=0xffefc6,ice=0x8bdbef
const pair=[-1,1]

// An enamel airship on the southern sorting hall. The bow curves more
// sharply than the stern. Draw each rib against its own painted panel.
function aerostat(ctx,d){
  const slope=.156
  const p=(x,y=0,z=0)=>[x*cos(slope)-y*sin(slope),13.358+x*sin(slope)+y*cos(slope),.743+z]
  const tone=[ice,0x81caf3,0x7caac8,0x4c759d,0x273951,teal,0x274b69,0x6591c3,ice,
    0xcce6ea,0x87aecc,0x37677f,0x29415d,0x1f324d,0x233047,0x376c8e,ice]
  const pos=(i,j,rise=0)=>{
    const a=j*TAU/16,b=i*Math.PI/24
    const u=cos(b)
    const r=1.923*(1+.272*u)*sin(b)+rise
    return p(7.142*u,r*sin(a),r*cos(a))
  }
  for(let i=0;i<24;i++){
    const k=i+1
    for(let j=0;j<16;j++){
      const c=i===5||i===20?red:i===6||i===21?gold:tone[j]
      const v=j===15||j===0?0x324056:c
      const l=.891+.067*cos(i*1.137)+.056*cos(i*.537+.321)
      const A=pos(i,j),B=pos(i,j+1),C=pos(k,j+1),D=pos(k,j)
      const colors=[tint(v,l*.613),tint(c,l),tint(c,l*1.126),tint(v,l*.637)]
      if(i===0)patch(d,[A,C,D],colors.slice(1),'shade')
      else if(i===23)patch(d,[A,B,C],colors.slice(0,3),'shade')
      else patch(d,[A,B,C,D],colors,'shade')
      if(j>=5&&j<12)continue
      const bright=j===1||j===4||j===12
      d.rod(pos(i,j,.017),pos(k,j,.017),bright?.031:.021,bright?ivory:brass,bright?'shade':'metal',4)
      if(i%2===0&&i)d.rod(pos(i,j,.018),pos(i,j+1,.018),i%4===0?.029:.015,brass,'metal',4)
    }
  }
  // Crown and tail registration lights, dorsal/rudder fins and trailing
  // signal lines. Both rudders have an ivory perimeter and brass stays.
  for(const s of pair){
    const A=p(-7.144,s*.052,.05),B=p(-7.759,s*2.282,.094)
    const C=p(-6.834,s*2.18,.091),D=p(-4.191,s*.739,.09)
    patch(d,[A,B,C,D],[wine,red,tint(red,1.38),wine],'shade')
    d.chain([A,B,C,D],.053,ivory,'shade',5)
    d.rod(B,p(-4.762,s*.793,.751),.019,gold,'metal',5)
    d.rod(A,p(-7.733,s*1.447,.414),.047,bronze,'metal',5)
  }
  const rudder=[p(-7.275,-.253,.417),p(-7.794,-.163,1.241),p(-6.691,.137,1.647),p(-4.084,.129,1.621)]
  patch(d,rudder,[wine,red,red,0x972f46],'shade')
  d.chain(rudder,.051,gold,'metal',4)
  for(const [u,v,r,col] of [[7.178,0,.172,red],[-7.348,0,.117,ice],[2.491,1.961,.091,red]]){
    d.ball(...p(u,v),r,r,r,tint(col,1.754),'shade',8)
    ctx.glow(...d.world(...p(u,v,.148)),col,2.53,.487,'plate')
  }
  // The gondola is suspended from two sets of wires. Little orange cabin
  // windows read separately when seen from the pavement below.
  for(const s of pair){
    for(const u of [-.36,.14])d.rod(p(1.918+s*2.41,-1.097,u+.499),p(2.113+s*1.557,-2.511,u+.171),.036,brass,'metal',4)
  }
  const plane=(x,y,w,h,z,col)=>patch(d,[p(x-w/2,y,z),p(x+w/2,y,z),p(x+w/2,y+h,z),p(x-w/2,y+h,z)],
    [tint(col,.64),tint(col,.773),col,tint(col,1.26)],'shade')
  plane(2.132,-3.193,3.423,.791,.244,lacquer)
  d.face([p(.421,-3.193,-.316),p(3.844,-3.193,-.316),p(3.844,-3.193,.244),p(.421,-3.193,.244)],bronze,'metal')
  for(const u of [.421,3.844]){
    d.face([p(u,-3.193,-.316),p(u,-3.193,.244),p(u,-2.406,.244),p(u,-2.406,-.316)],teal,'shade')
    d.rod(p(u,-3.193,.283),p(u,-2.393,.283),.051,brass,'metal',5)
  }
  for(let j=0;j<9;j++)plane(.631+j*.373,-2.907,.293,.376,.26,j%5===2?brass:amber)
  for(const y of [-3.171,-2.417])d.rod(p(.379,y,.376),p(3.896,y,.376),.061,gold,'metal',6)
  d.rod(p(.326,-2.961,.091),p(-.593,-2.961,.091),.082,brass,'metal',6,.093,true)
  d.rod(p(-.363,-3.582,.229),p(-.387,-2.339,-.086),.045,ivory,'shade',5)
}

function scaffold(ctx,d,s){
  const x=9.788*s
  for(const j of pair){
    const u=x+j*.721
    d.block(u,.758,.327,.207,14.433,.486,lacquer,'metal',.067)
    d.panel(u,.928,.588,.053,14.126,j===s?ice:gold,'shade')
    for(let i=0;i<10;i++){
      const y=.866+i*1.373
      d.rod([u,y,.443],[x-.72*j,y+1.358,.443],.047,brass,'metal',5)
      d.rod([u,y,.443],[x-.72*j,y,.443],.057,teal,'metal',5)
    }
  }
  for(const y of [5.946,9.461,13.031,14.694]){
    d.block(x,y,.383,1.939,.196,.843,lacquer,'metal',.055)
    d.panel(x,y+.069,.812,1.741,.066,gold,'shade')
  }
  d.block(x,14.843,.261,1.28,.63,.757,teal,'metal',.097)
  d.column(x,15.414,.259,.283,.937,brass,'metal',.192,8)
  d.column(x,16.175,.259,.14,.47,tint(red,1.92),'shade',.172,8)
  d.column(x,16.605,.259,.278,.127,brass,'metal',.084,8)
  d.column(x,16.681,.26,.057,.683,brass,'metal',.026,6)
  ctx.glow(...d.world(x,16.396,.45),red,3.147,.47,'plate')
  // Stays return to the crown of the hangar. A narrow service ladder
  // and platform run the full width beneath the suspended hull.
  for(const end of pair){
    d.rod([x,14.372,.289],[s*3.519,13.386+s*.592,end*1.413],.038,brass,'metal',4)
    d.rod([x,12.791,.281],[s*4.223,12.671+s*.65,end*1.219],.025,gold,'metal',4)
  }
  for(let k=0;k<3;k++){
    const u=s*(7.299-k*.544)
    const w=k*.247
    d.chain([[u,7.083,.486],[u+.409*s,7.641,.492],[u,8.217,.486]],.061,
      k===1?gold:ice,'shade',5)
    d.rod([s*(1.437+w),9.222,.678],[s*(7.878-k*.93),13.511+.553*k,-1.38],.141,lacquer,'metal',6)
    d.rod([s*(1.477+w),9.232,.741],[s*(7.881-k*.93),13.494+.553*k,-1.26],.033,amber,'shade',4)
  }
  spot(d,x,.013,.739,1.364,1.879,0x723a24)
}

export function freight(ctx,d){
  gate(ctx,d,true)
  aerostat(ctx,d)
  d.block(0,8.719,.339,21.351,.303,.832,ink,'metal',.066)
  d.panel(0,8.853,.776,21.334,.079,gold,'shade')
  d.rod([-9.701,10.118,.578],[9.701,10.118,.578],.06,brass,'metal',6)
  d.rod([-9.701,9.611,.578],[9.701,9.611,.578],.038,brass,'metal',5)
  for(let j=-14;j<=14;j++){
    const half=j*.636
    d.rod([half,9.016,.577],[half,10.118,.577],.052,bronze,'metal',4)
    d.ball(half,9.129,.657,.054,.062,.047,ivory,'shade',5)
  }
  for(const s of pair)scaffold(ctx,d,s)
}
