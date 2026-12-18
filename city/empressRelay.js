import { TAU,cos,sin } from './draft.js'
import { cars,radius } from './empressDrive.js'
import { crop } from './argentPrint.js'
import { ticket } from './empressPrint.js'
import { paint } from './lapidary.js'
const gold=0xecac64,bronze=0xa95e31,dusk=0x101724,ivory=0xffe5b2
const red=0x681421,blue=0x193947,coffee=0x44251f
const signs=[-1,1]
const pitch=TAU/cars

// Inside each ticket pavilion a mechanical repeater shows the number
// of the car abreast of it, in the order the cabins actually pass.
export function relay(d,x,slots) {
  d.at(x,0,-1.694,Math.PI,()=>{
    d.block(0,4.198,-.178,7.919,1.516,.393,blue,'shell',.135)
    d.block(0,4.242,.026,4.194,1.409,.111,dusk,'walnut',.053)
    for(const h of [4.164,5.677]){
      d.block(0,h,-.101,8.122,.103,.451,bronze,'brass',.088)
      d.panel(0,h+.037,.129,7.93,.026,gold,'inlay')
    }
    for(const s of signs){
      // A pair of tapering amber wings visible as the car rises.
      for(let j=0;j<5;j++){
        const h=4.412+j*.236,l=2.09+.122*j
        const a=.882+l*.5
        d.block(s*a,h,.129,l,.145,.052,j%2?blue:red,'shell',.021)
        d.panel(s*a,h+.018,.157,l-.036,.033,gold,'inlay')
        for(let i=0;i<3;i++){
          const f=.927+l-.134*i
          d.rod([s*f,h+.087,.159],[s*f,h+.087,.18],.035,i?gold:ivory,'shade',7,.031,true)
        }
      }
      for(let j=0;j<3;j++)d.rod([s*(3.72+j*.062),4.278-j*.021,.101],[s*(3.72+j*.062),5.641+j*.019,.101],.028,bronze,'brass')
      d.block(s*2.156,4.814,.173,1.973,.362,.055,bronze,'brass',.022)
      d.panel(s*2.156,4.817,.207,1.946,.351,0xffe1af,'empress',crop(...ticket(s<0?2:3)))
      // Ribbed glass over raised mahogany and patinated metal.
      d.block(1.993*s,.165,-.438,.546,4.069,.793,blue,'marble',.101)
      for(const h of [.231,1.524,3.796,4.039])d.block(1.993*s,h,-.392,.635,.087,.826,bronze,'brass',.091)
      d.column(1.993*s,2.414,.012,.128,1.321,ivory,'shade',.128,9)
      for(let j=-1;j<=1;j++)d.rod([1.993*s+j*.081,2.356,.153],[1.993*s+j*.081,3.82,.153],.015,bronze,'brass')
      for(const h of [2.313,2.383,3.673,3.739])d.column(1.993*s,h,.015,.151,.057,bronze,'brass',.148,10)
    }
    d.rod([0,4.991,.086],[0,4.991,.165],.801,dusk,'marble',32,.787,true)
    for(let j=0;j<24;j++){
      const a=TAU*j/24,u=(r,w)=>[r*cos(a+w),4.991+r*sin(a+w),.172]
      paint(d,[u(.632,-.129),u(.849,0),u(.632,.129)],[bronze,j%2?gold:ivory,coffee],'inlay')
    }
    for(const r of [.594,.653,.806])d.bezel(0,4.991,.188,r,.022,gold,'brass',32)
    d.block(0,4.687,.18,1.121,.618,.071,bronze,'brass',.049)
    slots.push({start:d.batch('empress').p.length/3,phase:Math.asin(-x/radius),id:-1})
    d.panel(0,4.725,.222,1.086,.543,0xffffff,'empress',crop(0,1536,256,128))
    for(const s of signs)d.block(.591*s,4.918,.184,.102,.152,.121,bronze,'brass',.017)
  })
}

export function repeaters(hall,material,slots) {
  const uv=hall.children.find(m=>m.material===material).geometry.attributes.uv
  return angle=>{
    for(const slot of slots){
      const index=Math.round((slot.phase-angle)/pitch)
      const id=((index%cars)+cars)%cars
      if(id===slot.id)continue
      slot.id=id
      const tex=crop((id%8)*256,1536+(id>>3)*128,256,128)
      for(let k=0;k<4;k++)uv.setXY(slot.start+k,...tex[k])
      uv.needsUpdate=true
    }
  }
}
