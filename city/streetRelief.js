import {salonWalls} from './aeroSalon.js'
import {tint} from './draft.js'
import {projectingBays} from './aeroCorners.js'
import {promenades} from './aeroRoute.js'
import {streetGate} from './streetGate.js'
import {streetPalm} from './streetPalm.js'
import {streetOrchid} from './streetOrchid.js'
import {streetFolio} from './streetFolio.js'
import {streetWireless} from './streetWireless.js'
import {streetFlight} from './streetFlight.js'

const white=0xffffff

// Share the original iron and cutout glass batches. A balcony, oriel or
// street canopy is clipped as one object, including the wet road view.
export function streetRelief(ctx,d,{plate,front,cut}){
  const block=(x,y,z,w,h,l,c)=>d.block(x,y,z,w,h,l,c,'metal')
  const face=(a,c)=>d.face(a,c,'metal')
  const line=(a,b,r,c,n=4)=>d.rod(a,b,r,c,'metal',n)
  const panel=(n,pts,l=1,c=white,flip=false)=>plate(d,n,pts,tint(c,l),flip)
  const show=(n,x,y,z,w,h,l=1,c=white,flip=false)=>front(d,n,x,y,z,w,h,tint(c,l),flip)
  const glow=(x,y,z,c,r,a)=>ctx.glow?.(...d.world(x,y,z),c,r,a,'plate')
  // Local swept volumes end at the same cell as the building. Register
  // their real bounds, without extending any walls down to the pavement.
  function bounds(){
    const batches=[d.batch('metal').p,d.batch('gleam').p]
    const offsets=batches.map(b=>b.length)
    return function close(){
      let a=Infinity,b=a,c=a,e=-a,f=e,g=e
      for(let j=0;j<batches.length;j++){
        const p=batches[j].view()
        for(let k=offsets[j];k<p.length;k+=3){
          a=Math.min(a,p[k]);b=Math.min(b,p[k+1]);c=Math.min(c,p[k+2])
          e=Math.max(e,p[k]);f=Math.max(f,p[k+1]);g=Math.max(g,p[k+2])
        }
      }
      const x=(a+e)*.5,z=(c+g)*.5,w=e-a+.019,h=f-b+.036,l=g-c+.019
      ctx.nav.air(x,b-.018,z,w,h,l)
      if(f>=7.91)ctx.nav.tower(x,b-.018,z,w,h,l,0)
      if(b<8.36)ctx.nav.wall(x,b-.018,z,w,Math.min(h,8.4-b),l)
      cut()
    }
  }
  const tools={block,face,line,panel,show,glow,bounds}
  projectingBays(d,tools)
  promenades(d,tools)
  salonWalls(d,{face,show,cut})
  streetGate(d,tools)
  streetPalm(d,tools)
  streetOrchid(d,tools)
  streetFolio(d,tools)
  streetWireless(d,tools)
  streetFlight(d,tools)
}
