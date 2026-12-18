import { TAU, sin, cos } from './draft.js'
import { openingTime } from './movement.js'
import { black, red } from './larkBrass.js'
import { imprint } from './larkFoundry.js'

const hands=[[.098,.009],[.153,.006],[.167,.0031]]

// Press the street and office clocks from the same dial. Preserve the
// mounting angle and the three hand planes, including their separation.
export function clockFace(d,y,z,scale=1,light=[1.47,1.25,1.16]){
  const circle=Array.from({length:24},(_,i)=>[cos(TAU*i/24),sin(TAU*i/24)])
  imprint(d,'clock',circle.map(([u,v])=>[u*.201*scale,y+v*.201*scale,z+.003]),light,
    circle.map(([u,v])=>[u*.48+.5,v*.48+.5]))
  const start=d.batch('metal').p.length/3
  const centres=hands.map(([length,width],i)=>{
    const plane=z+(.011+.006*i)*scale
    const w=width*scale,low=y-.022*scale,top=y+length*scale
    d.face([[-w,low,plane],[w,low,plane],[w*.29,top,plane],[-w*.29,top,plane]],
      i===2?red:black,'metal')
    return d.world(0,y,plane)
  })
  return {start,centres,scale,ca:d.c,sa:d.s}
}

export function winder(ctx,group,{start,centres,scale,ca,sa}){
  const needle=group.children.find(m=>m.material===ctx.materials.metal).geometry.attributes.position
  const [x,y,z]=centres[0],range=scale===1?21:91
  let prior=-1
  return ()=>{
    const p=ctx.camera.position
    if((p.x-x)**2+(p.y-y)**2+(p.z-z)**2>range*range)return
    const {tick,elapsed}=ctx.clock
    if(Math.abs(tick-prior)<.012)return
    prior=tick
    let j=start
    for(let i=0;i<3;i++){
      const angle=TAU*(i===2?tick/60:(elapsed+openingTime)/(i?3600:43200))
      const c=cos(angle)*scale,s=sin(angle)*scale,[span,r]=hands[i]
      const [x,y,z]=centres[i]
      for(let k=0;k<4;k++){
        const u=(k===0||k===3?-1:1)*(k<2?r:r*.29),v=k<2?-.022:span
        const w=u*c+v*s
        needle.setXYZ(j++,x+w*ca,y+v*c-u*s,z-w*sa)
      }
    }
    // The twelve movable vertices are together in the static metal batch.
    needle.clearUpdateRanges()
    needle.addUpdateRange(start*3,36)
    needle.needsUpdate=true
  }
}
