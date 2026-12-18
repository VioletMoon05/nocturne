import { TAU, sin, cos, tint } from './draft.js'
import { patch } from './pigment.js'
import { gilt, ivory, antique, copper, sides, star, stud } from './westBlockMetal.js'
import { smallprint } from './lithographs.js'

const turquoise=0x146472,ink=0x112536,pink=0xe8726c,vermillion=0x972c43
const mint=0x82d5c2
function box(d,x,y,w,h,c){
  d.block(x,y,.259,w,h,.196,c,'brocade',.038)
  d.block(x,y+h-.048,.253,w+.032,.064,.249,0x692033,'inlay',.023)
  d.panel(x,y+h-.012,.384,w+.021,.011,gilt,'inlay')
  for(const side of sides)d.panel(x+w*side*.294,y+.017,.365,.036,h-.068,copper,'inlay')
}

export function cloche(d){
  const base=.036
  d.block(0,0,.244,1.943,base+.006,.256,copper,'walnut',.023)
  for(const side of sides)d.panel(side*.736,.009,.382,.398,.011,gilt,'inlay')
  box(d,.529,base,.687,.248,0x113243)
  box(d,.481,.294,.583,.199,vermillion)
  box(d,.531,.503,.536,.266,0x2f5964)
  box(d,-.392,base,.902,.217,vermillion)
  smallprint(d,0,1,-.392,.049,.389,.466,.139,ivory)
  const x=-.304
  d.block(x,.261,.226,.529,.052,.19,antique,'walnut',.018)
  d.rod([x,.31,.236],[x,.882,.236],.041,copper,'inlay',7)
  for(const y of [.327,.417,.721])d.block(x,y,.233,.161,.024,.119,gilt,'inlay',.012)
  for(const side of sides)d.chain([[x,.568,.234],[x+.059*side,.665,.228],[x+.286*side,.731,.221]],.018,copper,'inlay',5)
  // Bias brim and the curled silk ribbon wrapped round its crown.
  const rings=[[.768,.536,.147],[.806,.528,.128],[.85,.402,.114],[.927,.389,.112],
    [1.013,.377,.107],[1.172,.351,.099],[1.265,.298,.083],[1.315,.189,.061],[1.344,.049,.022]]
  const colors=[0x174d51,mint,turquoise,vermillion,turquoise,0x24727a,0x358390,0x306074,ink]
  const p=(a,j)=>{
    const [y,w,r]=rings[j]
    const u=w*sin(a)
    return [x+u,y+.12*u-(j<2?.087*cos(a):0),.236+r*cos(a)]
  }
  for(let i=0;i<22;i++)for(let j=0;j<8;j++){
    const a=i*TAU/22,b=a+TAU/22
    const c=(t,k)=>tint(colors[k],.37+.622*Math.max(0,cos(t)))
    patch(d,[p(a,j),p(b,j),p(b,j+1),p(a,j+1)],[c(a,j),c(b,j),c(b,j+1),c(a,j+1)],'silkGlass')
    if(j===0||j===3||j===4)d.rod(p(a,j),p(b,j),.007,j===0?mint:gilt,'inlay',4)
  }
  d.face(Array.from({length:22},(_,j)=>p(j*TAU/22,8)),ink,'brocade')
  // Brass spray, ribbon knot and pin.
  for(let j=0;j<3;j++){
    const at=t=>[x+.278+t*(.111+.219*j),.963+t*(.715-.086*j)-.089*t*t,.34+.028*t]
    for(let i=0;i<9;i++){
      const t=i/9,q=(i+1)/9,r=.057*sin(Math.PI*t)+.009
      const a=at(t),b=at(q)
      for(const s of sides){
        const lip=[b[0]+r*s,b[1]+.021,b[2]-.023]
        patch(d,[a,b,lip],[gilt,j%2?pink:mint,s<0?turquoise:ivory],'silkGlass')
      }
      d.rod(a,b,.006,ivory,'inlay',4)
    }
    d.ball(...at(1),.021,.027,.022,ivory,'shade',5)
  }
  star(d,x+.257,.975,.367,.122,.132,pink,8)
  stud(d,x+.261,.981,.389,.039,ivory)
}
