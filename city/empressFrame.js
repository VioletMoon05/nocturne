import { TAU, sin, cos } from './draft.js'
import { axleX, axleY, axleZ, radius, cars } from './empressDrive.js'
const gold=0xe5a752,cream=0xffdd91,iron=0x17263b,marine=0x235164
const brass=0x995135,claret=0x751326,vermilion=0xf52b1c,ice=0x59d9ef
const sides=[-1,1],pitch=TAU/cars

const point=(a,r,z)=>[sin(a)*r,-cos(a)*r,z]
function rim(d,r,w,z,c,material='metal',n=cars*4) {
  for(let j=0;j<n;j++){
    const u=TAU*j/n,v=TAU*(j+1)/n
    d.face([point(v,r,z),point(v,r+w,z),point(u,r+w,z),point(u,r,z)],c,material)
  }
}
function bulb(d,a,r,z,w,col=cream){
  const p=point(a,r,z),x=p[0],y=p[1],q=w*.293
  d.face([[x-q,y-w,z],[x-w,y-q,z],[x-w,y+q,z],[x+q,y+w,z],[x+w,y+q,z],[x+w,y-q,z]],col,'shade')
}

// Wrought tension rods, laced webs, laminae of vermilion enamel and
// independent brass bearing pins. Each carriage turns about its own pin.
export function spokes(d,bright){
  for(const s of sides){
    // Cantilever bearings leave the entire front face of a cabin open.
    // Both walls of the rim truss stand behind the gate, including the
    // bulb channel. A concentric hoop in front would cross the ramp.
    const z=s<0?1.692:2.684,lip=z*1.063
    const link=(a,b,r,c,k='metal',w=r)=>d.rod(a,b,r,c,k,5,w)
    for(let j=0;j<cars;j++){
      const a=j*pitch,b=a+pitch,m=a+pitch*.5
      const front=point(a,radius,z),back=point(b,radius,z)
      const inner=point(a,6.195,z*.774)
      link(inner,front,.204,brass,'metal',.119)
      link(point(a+.029,6.2,z*.802),point(a,radius-1.1,lip),.113,gold,'metal',.041)
      link(point(a,5.824,z),point(b,radius,z),.039,marine)
      link(point(a,5.824,z),point(a-pitch,radius,z),.039,marine)
      link(point(a,7.08,z*.76),point(a,13.32,z*.88),.092,j%2?gold:cream,'shade',.021)
      const p=point(m,radius+1.66,z)
      link(front,p,.113,iron);link(back,p,.113,iron)
      link(front,point(a,35.96,z),.139,brass)
      link(point(a,35.96,z),point(b,35.96,z),.084,gold)
      link(point(a,33.17,z),point(b,33.17,z),.061,marine)
      if(s<0){
        link(point(a,radius,1.419),point(a,radius,2.856),.246,iron)
        link(front,point(m,radius+1.66,2.684),.087,marine)
        link(back,point(m,radius+1.66,2.684),.087,marine)
        for(const v of [a-.076,a+.076]){
          link(point(a,9.21,z),point(v,15.88,z),.102,gold,'metal',.021)
          link(point(v,15.88,z),point(a,23.31,z),.037,0xf18137,'shade')
        }
        for(let i=0;i<10;i++){
          const arc=a+i*pitch*.1,w=i%5===0?.12:.079
          bulb(d,arc,35.68,1.402,w,i%2?0xffd475:0xfff7bc)
          if(i%2===0)bulb(d,arc,33.244,1.401,.069,ice)
        }
        const hub=point(a,radius,1.327)
        d.rod(hub,point(a,radius,1.69),.412,brass,'metal',10,.4,true)
        bulb(d,a,radius,1.244,.242,j%2?cream:0xff6a31)
        if(bright){
          for(let i=0;i<13;i++)bulb(d,a,21.511+i*.81,1.26,.061,0xffca65)
        }
      }
    }
  }
  for(const [r,w,z,c,k] of [[32.991,.272,1.619,marine],[33.205,.054,1.589,ice,'shade'],[35.441,.562,1.598,claret],[35.398,.053,1.561,0xff7541,'shade'],[35.962,.044,1.545,cream,'shade']])rim(d,r,w,z,c,k)
  for(let i=0;i<cars;i++){
    const a=i*pitch,l=a-.109,f=a+.109
    const lp=point(l,6.08,-1.711),rp=point(f,6.08,-1.711),top=point(a,i%2?13.623:16.786,-1.678)
    const fold=point(a,8,-2.032)
    d.face([lp,top,fold],i%2?cream:ice,'shade')
    d.face([rp,fold,top],i%2?brass:marine,'shade')
    d.face([lp,fold,rp],gold,'shade')
    d.rod(fold,top,.089,gold,'metal',4,.012)
    const v=point(a,9.761,-1.252)
    d.rod(point(a,4.722,1.871),v,.13,marine,'metal',4,.049)
  }
  d.rod([0,0,-2.18],[0,0,2.46],5.837,iron,'metal',56,6.18,true)
  d.rod([0,0,-3.62],[0,0,3.73],2.51,brass,'metal',32,2.51,true)
  for(const [r,w,c,k] of [[5.82,1.061,brass],[6.88,.062,gold,'shade'],[6.29,.066,ice,'shade'],[5.21,.51,claret]])rim(d,r,w,k==='shade'?-2.273:-2.214,c,k)
  // The blue lamps are mounted on every other spoke.
  for(let i=0;i<56;i++)bulb(d,i*pitch*.5,5.632,-2.324,.118,i%2?gold:ice)
}

function roundel(d){
  // Lens is fixed on the outboard bearing. Only the halo turns.
  const z=-4.282
  d.rod([0,0,z+.029],[0,0,-3.53],6.027,marine,'metal',64,5.537,true)
  const uv=(x,y)=>[(512-x*505)/2048,1-(512-y*505)/2048]
  for(let j=0;j<80;j++){
    const a=j*TAU/80,b=(j+1)*TAU/80
    const p=point(a,5.763,z),q=point(b,5.763,z)
    d.face([p,q,[0,0,z]],0xffffff,'empress',[uv(sin(a),-cos(a)),uv(sin(b),-cos(b)),uv(0,0)])
  }
  rim(d,5.729,.231,z-.052,gold,'metal')
  rim(d,5.927,.061,z-.103,cream,'shade')
  for(let i=0;i<80;i++)bulb(d,TAU*i/80,5.816,z-.142,.076,cream)
}

function member(d,foot,top,r0,r1){
  const [u,y,z]=foot,[x,v,w]=top
  const p=(k,offset,dz)=>[u+(x-u)*k+(r0+(r1-r0)*k)*offset,y+(v-y)*k,z+(w-z)*k+dz]
  const link=(a,b,r,c,k='metal')=>d.rod(a,b,r,c,k,5)
  for(const s of sides){
    link(p(0,s,.101),p(1,s,.101),.234,marine)
    link(p(0,s,-.346),p(1,s,-.346),.123,brass)
    link(p(.04,s,-.489),p(.941,s,-.489),.049,gold,'shade')
  }
  for(let i=0;i<15;i++){
    const k=i/15,l=(i+1)/15,c=i%2?1:-1
    link(p(k,1,0),p(k,-1,0),.117,brass)
    link(p(k,c,0),p(l,-c,0),.087,marine)
    link(p(k,-c,.067),p(l,c,.067),.059,brass)
    for(const s of sides)link(p(k,s,-.411),p(k,s,.217),.059,gold)
    d.rod(p(k,0,-.117),p(k,0,-.262),.115,i%3?vermilion:cream,'shade',8,.106,true)
  }
}

export function engineHouse(ctx,d) {
  d.at(axleX,axleY,axleZ,0,()=>{
    roundel(d)
    // Stands are outside the cabin envelopes. Their upper yoke carries
    // an 8 m axle with a separate forward bearing for the stationary sign.
    for(const s of sides){
      const x=14.521*s,base=1.266-axleY
      member(d,[x,base,-2.963],[s*.116,-.47,-3.131],1.26,.543)
      member(d,[x,base,5.684],[s*.116,-.47,2.874],1.614,.658)
      d.rod([x,base+.69,5.83],[s*24.54,base+1.18,10.61],.242,brass,'metal',7)
      for(const z of [-2.92,5.61]){
        d.block(x,-axleY,z,3.344,1.978,2.172,iron,'marble',.18)
        d.block(x,1.94-axleY,z,3.481,.2,2.301,brass,'metal',.106)
      }
    }
    for(const u of [-3.11,3.26])d.rod([0,0,u-.451],[0,0,u+.451],2.651,brass,'metal',28,2.27,true)
  })
  ctx.nav.air(axleX,0,axleZ,73.626,axleY+36.71,10.417)
}
