import { apronDrop } from './aprons.js'

// Worn setts cross the pavement to the dropped kerb. The width tapers
// at the lip to let the two pavement stones spread into a level triangle.
// The same projection describes both diagonal approaches without skewing
// either tyre path as it meets the public sidewalk.
export function crossover(d,width,reach,project){
  const high=reach-(reach+13)*.09
  const cuts=[0,.64,high]
  for(let k=1;k<=6;k++)cuts.push(high+(reach-.247-high)*k/6)
  const result=[]
  for(const t of cuts){
    const taper=1-.192*Math.min(t/high,1)
    const row=[]
    for(let j=0;j<=12;j++){
      const u=(j/6-1)*width*taper
      const [x,z,s]=project(t,u)
      row.push({point:[x,(t?.128:.131)-apronDrop(x,z),z],uv:[u,s]})
    }
    if(result.length){
      const last=result.at(-1)
      for(let j=0;j<12;j++){
        const group=[last[j],row[j],row[j+1],last[j+1]]
        const [[a,,b],[x,,z],,[h,,k]]=group.map(p=>p.point)
        if((z-b)*(h-a)<(x-a)*(k-b))group.reverse()
        d.face(group.map(p=>p.point),0x4a4557,'course',group.map(p=>p.uv))
      }
    }
    result.push(row)
  }
}
