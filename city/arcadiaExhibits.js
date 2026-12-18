import { TAU, HALF, sin, cos } from './draft.js'
import { paint } from './lapidary.js'
import { iron, brass, gilt, cedar, walnut, jade, claret, bone } from './arcadiaJoinery.js'
import { cartouche } from './arcadiaPrint.js'

const sides=[-1,1]
const copper=0xb06c45, lapis=0x20527b

function sphere(d){
  d.column(0,.002,0,.276,.056,walnut,'metal',.226,10)
  d.column(0,.056,0,.225,.017,gilt,'metal',.213,10)
  d.column(0,.069,0,.155,.118,brass,'metal',.064,8)
  // The ecliptic passes through the ends of the inclined polar axis.
  const equator=(i,a,b,r)=>{
    const u=r*sin(i*TAU/24),v=r*cos(i*TAU/24)
    return [u*cos(a)-v*sin(a)*cos(b),.529+u*sin(a)+v*cos(a)*cos(b),v*sin(b)]
  }
  for(const [a,b,r,k,c]of [[0,0,.351,.017,gilt],[.41,1.076,.34,.012,brass],[-.711,.968,.296,.014,gilt],[-.307,1.824,.301,.009,copper]]){
    d.chain(Array.from({length:25},(_,i)=>equator(i,a,b,r)),k,c,'metal',4)
  }
  for(let i=0;i<8;i++){
    const p=equator(3*i,0,0,.353),q=equator(3*i,0,0,i%2?.379:.406)
    d.rod(p,q,.019,brass,'metal',4,.009)
  }
  d.rod([-.146,.233,0],[.146,.841,0],.012,gilt,'metal',6)
  d.ball(0,.529,0,.087,.087,.087,bone,'lamp',10)
  d.ball(...equator(5,-.711,.968,.296),.043,.043,.043,jade,'metal',8)
  d.ball(...equator(16,.41,1.076,.34),.056,.056,.056,copper,'metal',8)
}

function passage(d){
  d.block(0,0,0,1.165,.063,.427,jade,'metal',.102)
  d.block(0,.055,0,1.133,.023,.413,gilt,'metal',.096)
  for(let i=0;i<4;i++){
    const k=i/3,z=.196-.132*i
    const p=(x,h)=>[x*.565,h+.092,z]
    for(let j=-4;j<=4;j++){
      const x=j*.211
      paint(d,[p(x-.135,0),p(x+.135,0),p(x+.079,.04+.024*sin(8*x+k*3))],[lapis,jade,0x9bb5af])
    }
  }
  for(const s of sides){
    const bow=[.567,.321,0],stern=[-.447,.283,.086*s],keel=[-.372,.133,.058*s]
    paint(d,[bow,stern,keel,[.331,.133,.049*s]],[copper,walnut,iron,jade])
    d.rod(stern,bow,.018,gilt,'metal',5)
    d.rod([-.346,.177,.101*s],[.315,.187,.056*s],.007,brass,'shade',4)
    for(let i=-3;i<=3;i++)d.ball(i*.081,.237,.093*s,.014,.013,.012,gilt,'shade',5)
  }
  for(const [x,h]of [[-.286,.66],[-.024,.939],[.244,.691]]){
    d.rod([x,.214,0],[x,h,0],.012,brass,'metal',5,.007)
    d.rod([x-.121,h-.067,0],[x+.121,h-.067,0],.008,gilt,'metal',4)
    const sail=(u,t)=>[x+.12*u-.051*t,.322+(h-.391)*t,.102*sin(t*HALF*2)*(1-.21*u*u)]
    for(let i=0;i<5;i++){
      const a=i/5,b=(i+1)/5
      paint(d,[sail(-1,a),sail(1,a),sail(1,b),sail(-1,b)],[copper,gilt,bone,gilt])
    }
    d.face([[x,h,0],[x-.167,h-.026,0],[x,h-.051,0]],claret,'shade')
    d.rod([x,h-.023,0],[x+.24,.294,0],.004,copper,'shade',4)
  }
}

// A pair of miniatures from the jackets of Astral and Passage. The
// stands sit in the deep part of the bows, readable from both sides.
export function bookModels(d,id){
  d.at(0,1.563,-.675,id?.157:-.137,()=>{
    d.block(0,.001,0,1.341,.017,.374,cedar,'metal',.063)
    if(id===0)sphere(d)
    else passage(d)
  })
}

// Escutcheons protect all four corners of the book desk. Keep every
// piece below the turning leaf and clear of its illuminated border.
export function lectern(d){
  for(const s of sides)for(const t of sides){
    const x=.706*s,z=-22.52+.555*t
    const p=(u,v,h=0)=>[x-s*u,1.083+h,z-t*v]
    paint(d,[p(0,.033),p(.033,0),p(.192,0),p(0,.192)],[copper,brass,gilt,brass])
    paint(d,[p(.033,.069,.002),p(.069,.033,.002),p(.145,.021,.002),p(.023,.145,.002)],[claret,walnut,jade,iron])
    d.ball(...p(.061,.061,.004),.018,.009,.018,gilt,'metal',6)
  }
  d.block(0,.372,-21.945,.897,.376,.117,walnut,'metal',.039)
  d.panel(0,.39,-21.881,.842,.334,gilt,'folio',cartouche(2))
  for(const s of sides){
    d.block(.553*s,.157,-21.919,.036,.756,.029,brass,'metal')
    const x=.601*s
    d.block(x,1.077,-22.517,.029,.02,.687,brass,'metal')
    for(const t of sides)d.ball(x,1.097,-22.517+t*.341,.031,.024,.031,gilt,'metal',8)
  }
}

export function spandrels(d){
  for(const s of sides){
    for(let i=0;i<8;i++){
      const x=s*(.674+.254*i),y=Math.sqrt(2.673**2-x*x)
      const u=3.213+y,v=3.213-y
      const t=5.991-.075*i
      d.panel(x,u,-24.447,.17,t-u,0x221c38,'metal')
      d.panel(x,.22,-24.447,.173,v-.22,0x202039,'metal')
      d.panel(x,u,-24.438,.021,t-u,brass,'shade')
      d.panel(x,.217,-24.438,.021,v-.217,brass,'shade')
      for(const k of [-1,1]){
        const y=k===1?t-.061:.307,z=-24.428
        paint(d,[[x-.059,y,z],[x,y+.092,z],[x+.059,y,z],[x,y-.091,z]],[brass,gilt,copper,iron])
      }
    }
    for(const [y,w]of [[.151,.41],[.208,.34],[.265,.221]])
      d.block(1.68*s,y,-24.326,1.996,.052,w,brass,'metal')
  }
}
