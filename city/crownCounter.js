import { rounded } from './draft.js'
import { wheel } from './movement.js'
import { side, coal, garnet, brass, copper, gold, ivory, ice, jade, leaf, backing, awningBox } from './crownWire.js'
import { printFront } from './crownType.js'

const width=3.017,cream=0xffdd97
const schemes={
  // ledge height, painted enamel, glass, side holding the price card
  hall:[.625,jade,ice,1],book:[.934,0x1d4643,0x93d8b4,-1],
  star:[.624,0x223966,0x8fbce9,-1],day:[.624,0x8c382c,0xffb451,1],
  disc:[.625,0x52182d,0xff7142,1],savoy:[.517,garnet,0xffbc88,1],
  flowers:[.573,0x445636,0xffda62,-1],arbour:[.572,0x134f55,0xf5b1b3,1],
  atlas:[.93,0x113949,0x7ecfdb,1],express:[.93,0x333b52,0xfdaf76,-1],
  club:[.519,0x511930,0xe19b79,-1],aurore:[.572,0x5c2330,0xf79a7b,-1],
  fleurs:[.572,0x143643,0x9ad7be,1],jazz:[.624,0x37132b,0xfe6244,-1],
  regent:[.517,0x15273c,0xffdc85,1],airmail:[.572,0x1c2d47,0xffae76,1],
  radio:[.625,0x183356,0x86dee2,1]
}

// These are physical envelopes for stiff cards, held off the sill in
// two slotted feet. The printed face sits just above the painted back.
function price(d,id,x,y) {
  d.at(x,y,.294,x>0?-.074:.061,()=>{
    for(const s of side){
      const u=s*.234
      d.block(u,0,0,.056,.044,.123,copper,'metal',.011)
      d.block(u,.026,0,.031,.144,.067,brass,'metal',.009)
    }
    d.block(0,.133,0,.643,.261,.035,brass,'metal',.011)
    d.block(0,.149,.016,.608,.228,.023,coal,'enamel')
    printFront(d,id,4,0,.158,.031,.587,.211,0xd6b9a1)
    for(const s of side){
      const u=s*.251
      d.ball(u,.376,.024,.012,.012,.009,gold,'diffuser',6)
    }
  })
}

function mullion(d,style,x,y,c,lit) {
  const h=style===3?1.58:1.968
  const z=style===3?.32:.303
  d.block(x,y,z,.159,h,.112,c,'enamel',.023)
  for(const s of side){
    const a=x+.064*s
    d.rod([a,y+.044,z+.052],[a,y+h-.074,z+.052],.013,brass,'metal',6)
    const v=s<0?y+.133:y+h-.189
    d.block(x,v,z,.201,.072,.172,brass,'metal',.017)
    d.panel(x,v+.033,z+.091,.137,.013,lit,'diffuser')
  }
  const v=y+h*.5
  for(const s of side){
    const a=[x,v+s*.425,z+.064],b=[x-.041,v,z+.073],k=[x+.041,v,z+.073],m=[x,v,z+.089]
    leaf(d,[a,b,m],brass,'metal')
    leaf(d,[a,k,m],s>0?cream:lit,'diffuser')
  }
}

function wicket(d,x,y,id,slot){
  const c=schemes[id][1]
  d.block(x,y-.031,.268,.923,.319,.227,c,'enamel',.038)
  printFront(d,id,slot,x,y+.014,.391,.811,.217,0xf5cead)
  for(const side of [-1,1]){
    const u=x+.436*side
    d.block(u,y+.012,.369,.044,.252,.055,brass,'metal',.012)
    d.ball(u,y+.142,.399,.022,.022,.016,gold,'diffuser',6)
  }
}

// All pavement-height work remains inside the 425 mm exclusion strip.
// Transoms meet actual window joints; leave the original box lighting,
// breakable glass, printed merchandise and shop doors unobstructed.
export function counters(d,id,style,s){
  const [base,c,lit,card]=schemes[id]
  const wide=style===3,high=style===0
  const sill=wide?.316:style===2?.159:.213
  const pattern=style===2?3:style===0?1:2
  const x=s*(1.5+Math.abs(pattern-2))*width
  for(let i=1;i<=3;i++){
    const u=s*(i+.5)*width,b=base-sill-.096
    const w=wide?2.213:2.45
    d.block(u,b,.267,w,sill,.207,coal,'marble',.025)
    d.panel(u,b+.036,.374,w-.131,sill-.068,c,'enamel')
    for(const t of [b+.011,b+sill-.032]){
      d.panel(u,t,.378,w-.054,.016,brass,'metal')
    }
    for(const a of side){
      const z=u+a*(w*.5-.108)
      d.panel(z,b+.032,.381,.032,sill-.064,brass,'metal')
    }
    d.block(u,base-.085,.248,w+.08,.051,.326,brass,'metal',.028)
    d.panel(u,base-.07,.414,w-.011,.013,i===2?lit:gold,'diffuser')
    if(s===card&&i===pattern)price(d,id,u+.684*s,base-.037)
  }
  // The original cast torches occupy one jamb in each bay. Use the two
  // outer joints and leave that flame free to smoke behind the awning.
  for(const j of [1,4])mullion(d,style,j*width*s,base+.248,c,lit)
  if(id!=='flowers'&&(s===card||['hall','book','disc'].includes(id))){
    wicket(d,x,high?2.532:2.618,id,s<0?2:3)
  }
}

function fin(d,u,y,z,c,h){
  const f=.162
  d.block(u,y,z,.198,h,.279,c,'enamel',.057)
  for(const x of [u-.065,u+.065])d.rod([x,y+.028,z+.126],[x,y+h-.027,z+.126],.017,brass,'metal',5)
  d.panel(u,y+.051,z+f-.018,.057,h-.106,gold,'diffuser')
}

// Cut steel, opaline lettering and an offset carrier sized to the
// actual gaps between curved radio dials and the projecting blades.
export function boxSign(d,id,s,x,y,w,h,z,profile=0){
  const [,c,lit]=schemes[id]
  if(profile===1){
    d.solid(x,y-.083,z*.5,rounded(w+.426,z,.233),h+.166,c,'enamel')
    for(const t of [y-.071,y+h+.039]){
      d.solid(x,t,z*.5,rounded(w+.54,z+.083,.269),.041,brass,'metal')
      d.panel(x,t+.012,z+.044,w-.169,.023,lit,'diffuser')
    }
  }else backing(d,x,y,z,w+.136,h,c,lit)
  const face=profile===1?z+.008:z*1.012+.01
  printFront(d,id,s<0?0:1,x,y+.022,face,w,h-.044)
  if(profile===2){
    for(const t of side){
      for(let i=0;i<3;i++){
        const u=x+t*(w*.5+.182+.184*i)
        fin(d,u,y-.139+.117*i,z-.095,c,h+.207-.224*i)
      }
    }
  }else if(profile===3){
    for(const t of side){
      const u=x+t*(w*.5+.223)
      wheel(d,u,y+h*.5,z+.053,h*.401,z,brass,'metal',16)
      wheel(d,u,y+h*.5,z+.068,h*.327,.051,c,'enamel',16)
      wheel(d,u,y+h*.5,z+.088,h*.133,.041,lit,'diffuser',8)
      for(let j=0;j<3;j++){
        const a=u+t*(h*.367+.107*j),b=y+h*.5
        d.panel(a,b-h*.289,z-.034,.041,h*.578,gold,'diffuser')
      }
    }
  }else{
    for(const t of side)d.rod([x+w*.405*t,y+h,z-.055],[x+w*.405*t,y+h+.421,.211],.028,brass,'metal',6)
  }
}

export function ribs(ctx,d,x,y,w,depth,c,m=4,suspension=1.235){
  // A return of fluted nickel carries the weight of the projecting
  // glass. The ceiling follows the curve around both corners.
  const mid=depth*.5
  for(const [h,g,k,v]of [[0,.36,'enamel',coal],[.334,.079,'metal',brass],[.098,.044,'diffuser',c]]){
    const r=h===0?0:.047
    d.solid(x,y+h,mid,rounded(w+r,depth+r,.383,4),g,v,k)
  }
  const dw=(w-.817)/m
  for(let j=0;j<=m;j++){
    const u=x+dw*(j-m*.5)
    d.block(u,y-.074,mid,.062,.099,depth-.217,copper,'metal')
    if(j===m)continue
    const a=u+.5*dw
    d.block(a,y-.029,mid,dw-.092,.033,depth-.342,0x763e2a,'enamel',.114)
    d.block(a,y-.048,mid,dw-.302,.026,depth-.561,0xe89963,'diffuser',.132)
    d.block(a,y-.061,mid,.056,.023,depth-.426,brass,'metal')
    for(const t of side)d.block(a,y-.063,mid+t*depth*.139,dw-.266,.028,.048,coal,'metal')
    for(const t of [-1,0,1]){
      const u=a+dw*.287*t
      d.ball(u,y+.238,depth+.004,.038,.038,.021,t===0?ivory:gold,'diffuser',5)
    }
  }
  for(const t of side){
    const u=x+t*w*.411
    const v=[u,y+.376,depth-.248],q=[u,y+suspension,.148]
    d.rod(v,q,.029,brass,'metal',6)
    const p=a=>v.map((m,i)=>m*(1-a)+q[i]*a)
    d.rod(p(.42),p(.631),.051,copper,'metal',7)
    d.rod(p(.407),p(.446),.061,gold,'metal',7)
  }
  awningBox(ctx,d,x,y-.076,mid,w+.067,.518,depth+.062)
}

export function blinds(ctx,d,id){
  const [,c,lit]=schemes[id]
  const old=id==='disc'||id==='hall'||id==='star'||id==='day'||id==='jazz'||id==='radio'
  const y=old?3.73:id==='book'||id==='atlas'?3.629:3.535
  const r=old?4.391:id==='book'||id==='atlas'?3.779:2.784
  const depth=old?2.058:id==='book'||id==='atlas'?1.916:1.133
  const dz=.441
  const edge=old?.538:.341
  const path=[]
  for(const s of side){
    const u=r*s
    const t=[[u,dz],[u,depth-edge],[u-s*edge,depth]]
    path.push(...(s<0?t:t.reverse()))
  }
  const plate=(j,k,r=0)=>[path[j][0]+r*Math.sign(path[j][0]),y+k,path[j][1]+r]
  for(let i=1;i<path.length;i++){
    const p=i-1
    // The front rim stands proud of the original canopy, including the
    // roof seen from a high camera. Both rear sides close into the wall.
    const z=.025,h=old?.532:.419
    d.face([plate(p,0,z),plate(i,0,z),plate(i,h,z),plate(p,h,z)],c,'enamel')
    d.face([plate(i,h,z),plate(p,h,z),plate(p,h,-.281),plate(i,h,-.281)],copper,'metal')
    d.face([plate(p,0,z),plate(i,0,z),plate(i,0,-.215),plate(p,0,-.215)],copper,'metal')
    for(const [k,r,ch]of [[.044,.051,brass],[h*.52,.062,lit],[h-.036,.051,gold]]){
      d.rod(plate(p,k,r),plate(i,k,r),k===h*.52?.029:.026,ch,k===h*.52?'diffuser':'metal',5)
    }
  }
  const n=Math.floor((r-edge)*4.59)
  for(let i=-n;i<=n;i++){
    const x=(r-edge-.057)*i/n
    wheel(d,x,y+.14,depth+.048,.036,.034,brass,'metal',7)
    wheel(d,x,y+.14,depth+.059,.027,.018,cream,'diffuser',7)
  }
  for(let j=-3;j<=3;j++){
    const u=(r-edge)*j/3.651
    d.block(u,y-.102,depth-.259,.096,.116,.461,copper,'metal',.018)
    d.column(u,y-.127,depth-.281,.041,.057,cream,'diffuser',.048,7)
  }
  // Each street-level lamp has a white glass surround, separated
  // by oil-rubbed battens that line up with the original ceiling ribs.
  if(old){
    for(let j=-4;j<=3;j++){
      const u=(j+.5)*.913
      d.block(u,3.679,.991,.834,.039,1.389,0x985034,'enamel',.134)
      d.block(u,3.667,.991,.756,.019,1.309,0xf1a16b,'diffuser',.111)
      const ring=[[0,-.56],[.31,0],[0,.56],[-.31,0],[0,-.56]].map(([x,z])=>[u+x,3.654,.991+z])
      d.chain(ring,.017,brass,'metal',4)
      d.column(u,3.629,.991,.119,.043,copper,'metal',.159,8)
      d.column(u,3.611,.991,.081,.036,j%2?gold:ivory,'diffuser',.087,8)
    }
  }
  awningBox(ctx,d,0,y-.122,depth*.5,2*r+.147,old?.714:.621,depth+.156)
}
