import { tint } from './draft.js'
import { cut, antique, copper, gilt, claret, ivory, pine, stamp, piping, sides, stud, star } from './westBlockMetal.js'
import { print } from './westBlockImprint.js'

// Cabinets sit behind the same heel as the existing glazed displays.
// At eye level an outer cast frame protects the stepped glass bevels.
export function casework(d,id,x,y,z,w,h,light=1){
  const paper=id==='programme'||id==='winter',rose=id==='winter'||id==='tailor'
  const r=paper?.081:.039,p=(dw,dh)=>cut(x,y-dh*.5,w+dw,h+dh,r)
  stamp(d,p(r*3.8,r*3.8),z-.025,.124,rose?claret:pine)
  stamp(d,p(r*2.9,r*2.9),z,.042,copper,'brass')
  piping(d,p(r*2.58,r*2.58),z+.013,.284*r,gilt,'inlay')
  piping(d,p(.756*r,.756*r),z+.022,.191*r,ivory,'inlay')
  print(d,id,x,y,z+.016,w,h,tint(0xffffff,light))
  for(const s of sides){
    const u=x+s*(w*.5+r*.83)
    for(const t of sides)stud(d,u,y+.5*h+t*h*.39,z+.035,r*.192,ivory)
  }
  if(paper)for(const t of sides){
    const v=y+.5*h+t*(h*.5+.095)
    d.panel(x,v,z+.014,w*.82,.022,gilt,'inlay')
    for(let j=-1;j<=1;j++)d.panel(x+j*.092,v-.034,z+.018,.032,.092,j?antique:gilt,'inlay')
  }
}

// A single shaped bronze return surrounds the type. The gold fillets
// stand proud enough to be readable from the mouth of either street.
export function marquee(d,id,x,y,w,h,front){
  const starry=id==='stardust',base=starry?pine:claret,rad=.21
  const shape=r=>cut(x,y-r,w+2*r,h+2*r,rad+r*.64)
  stamp(d,shape(.215),front-.193,front-.132,antique,'brass')
  stamp(d,shape(.153),front-.035,.182,base)
  piping(d,shape(.203),front-.172,.04,gilt,'inlay')
  piping(d,shape(.103),front-.009,.039,gilt,'brass')
  piping(d,shape(.074),front,.014,ivory,'shade')
  print(d,id,x,y,front,w,h)
  for(const s of sides){
    const u=x+s*(w*.5+.102)
    for(const y0 of [y+h*.37,y+h*.63])stud(d,u,y0,front+.045,.023)
    for(const t of sides){
      const v=y+.5*h+t*(h*.5+.12)
      for(let i=0;i<9;i++)stud(d,x+s*(.35+.27*i),v,front+.03,.026,ivory)
    }
  }
  for(const t of sides)star(d,x,y+.5*h+t*(h*.5+.127),front+.05,.167,.128,gilt)
}
