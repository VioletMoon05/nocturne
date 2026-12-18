import { Vector3 } from 'three'

// The lip and the central fold share their vertices along a tapered
// blade. Sample a smooth tangent at each section so glints follow the
// sweep all the way to the tip. A single pole closes each end.
export function ribbon(d,n,p,tone,uv=32,width=2,kind='foliage',du=1,dv=1){
  const b=d.batch(kind)
  const strips=[],half=width/2
  for(let j=0;j<=n;j++){
    const t=j/n
    if(j===0||j===n)strips.push(new Array(width+1).fill(p(t,0)))
    else strips.push(Array.from({length:width+1},(_,k)=>p(t,k/half-1)))
  }
  const u=new Vector3(),v=new Vector3(),normal=new Vector3()
  let last
  for(let j=0;j<=n;j++){
    const prev=strips[Math.max(0,j-1)],next=strips[Math.min(n,j+1)]
    const r=strips[j],row=j===0?next:j===n?prev:r
    const cur=[],pole=j===0||j===n
    for(let k=0;k<=width;k++){
      if(pole&&k!==half)continue
      u.fromArray(next[k]);v.fromArray(prev[k]);u.sub(v)
      normal.fromArray(row[Math.min(k+1,width)]);v.fromArray(row[Math.max(k-1,0)])
      normal.sub(v).cross(u).negate().normalize()
      cur[k]=b.p.length/3
      const across=k/half-1
      d.vertex(b,...r[k],normal.x,normal.y,normal.z,tone(j,across),uv+du*across,dv*j/n)
    }
    if(pole)for(let k=0;k<=width;k++)cur[k]=cur[half]
    if(j)for(let i=0;i<width;i++){
      if(j!==n)b.i.push(last[i],cur[i],cur[i+1])
      if(j!==1)b.i.push(last[i],cur[i+1],last[i+1])
    }
    last=cur
  }
}
