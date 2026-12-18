import { leaded } from './mercerGlass.js'
import { mercerPrint } from './mercerPrint.js'
import { theatre } from './mercerTheatre.js'
import { vault } from './mercerVault.js'
import { fascia, prow } from './mercerProw.js'
import { letters } from './mercerMail.js'
import { bookshop } from './mercerMoon.js'
import { couture } from './mercerCourt.js'

// Keep the balloon clear of the projecting sculpture. These stepped
// setbacks do not add any wall, pavement or driving restrictions.
function overhead(ctx,d,north){
  function reserve(x,y,width,h,z){
    const [a,b,c]=d.world(x,y,z*.5)
    ctx.nav.air(a,b,c,north?width:z,h,north?z:width)
  }
  reserve(0,5.499,13.75,1.296,1.937)
  reserve(0,6.293,8.945,1.294,north?4.665:3.875)
  reserve(0,6.347,north?14.218:13.587,1.201,north?3.801:3.197)
  if(north){
    reserve(-1.317,7.354,9.839,2.383,3.66)
    reserve(.996,7.436,4.632,2.839,4.378)
    reserve(-1.316,9.443,8.421,3.731,3.222)
    reserve(1.349,12.393,3.195,1.887,3.364)
  }else{
    reserve(0,7.391,13.562,1.031,2.649)
    reserve(0,7.38,7.308,2.789,3.709)
    reserve(0,8.313,13.547,4.181,2.973)
  }
}

export function arcade(ctx,d,line){
  bookshop(ctx)
  couture(ctx)
  const clock={value:0}
  d.materials={...d.materials,leaded:leaded(ctx,clock),mercerPrint:mercerPrint(ctx)}
  const steer=theatre(ctx,d,line)
  vault(d,line)
  d.at(99.4,0,35,Math.PI,()=>{fascia(d,true);prow(ctx,d);overhead(ctx,d,true)})
  d.at(83,0,51.4,-Math.PI*.5,()=>{fascia(d,false);letters(ctx,d);overhead(ctx,d,false)})
  const still=typeof matchMedia!=='undefined'&&matchMedia('(prefers-reduced-motion: reduce)').matches
  ctx.updates.push((dt,t)=>{
    const p=ctx.camera.position
    const distance=(p.x-91.2)**2+(p.y-3.3)**2+(p.z-43.2)**2
    clock.value=still?0:t
    steer(distance<56*56,clock.value)
  })
}