import { TAU, sin, cos, tint } from './draft.js'
import { patch } from './pigment.js'

export const copper=0x9e583a,gilt=0xf7ad5e,ivory=0xffdf98,antique=0x55332e,chrome=0x87acb5
export const midnight=0x0b1624,jet=0x0b0d16,pine=0x14333e,claret=0x50182a
export const ice=0x72e8e3
export const sides=[-1,1]
export const plane=(p,z)=>p.map(([x,y])=>[x,y,z])
export function cut(x,y,w,h,r){
  const a=x-w/2,b=x+w/2,v=y+h
  return [[a+r,y],[b-r,y],[b,y+r],[b,v-r],[b-r,v],[a+r,v],[a,v-r],[a,y+r]]
}
export function oval(x,y,rx,ry,n=32){
  return Array.from({length:n},(_,i)=>[x+rx*cos(TAU*i/n),y+ry*sin(TAU*i/n)])
}
export function stamp(d,p,z,thick,c,kind='shell'){
  const front=plane(p,z)
  if(thick){
    const back=plane(p,z-thick)
    for(let j=0;j<p.length;j++){
      const i=(j+1)%p.length
      d.face([back[j],back[i],front[i],front[j]],tint(c,.68),kind)
    }
    d.face(back.reverse(),tint(c,.51),kind)
  }
  d.face(front,c,kind)
}
export function piping(d,p,z,r,c,kind='brass'){
  d.chain(plane([...p,p[0]],z),r,c,kind,4)
}
// Flat glass in a curved metal casting. Laying out the outer and the inner
// edges in the one plane preserves the reflected grain around the bend.
export function arc(d,x,y,z,rx,ry,w,from,to,c,kind='inlay',n=22){
  const p=(t,r)=>[x+(rx-r)*cos(t),y+(ry-r)*sin(t),z]
  for(let j=0;j<n;j++){
    const a=from+(to-from)*j/n,b=from+(to-from)*(j+1)/n
    d.face([p(a,0),p(b,0),p(b,w),p(a,w)],c,kind)
  }
}
export function cabochon(d,x,y,z,r,color){
  stamp(d,oval(x,y,r,r,12),z,.048,antique,'brass')
  arc(d,x,y,z+.012,r,r,r*.21,0,TAU,gilt,'inlay',12)
  d.ball(x,y,z+.009,r*.726,r*.726,r*.604,color,'shade',8)
}
// Hand-chased ribs. A distinct ridge catches highlights as one moves in
// front of the relief, with a darker return on the opposite side.
export function fold(d,lo,hi,peak,kit,kind='shade'){
  patch(d,[lo[0],lo[1],peak[1],peak[0]],[kit[0],kit[1],kit[2],kit[2]],kind)
  patch(d,[peak[0],peak[1],hi[1],hi[0]],[kit[3],kit[3],kit[1],kit[0]],kind)
}
export function star(d,x,y,z,rx,ry,c=ivory,k=4){
  const pts=[]
  for(let i=0;i<k*2;i++){
    const a=TAU*i/(2*k),t=i%2?.268:i%4?.718:1
    pts.push([x+rx*cos(a)*t,y+ry*sin(a)*t,z])
  }
  for(let i=0;i<pts.length;i++){
    const a=pts[i],b=pts[(i+1)%pts.length]
    d.face([a,b,[x,y,z+.154*rx]],tint(c,i%2?.51:1.13),'shade')
  }
}
export function stud(d,x,y,z,r=.022,c=gilt){
  d.face(plane(oval(x,y,r,r,7),z),c,'inlay')
}
export function fin(d,x,y,z,w,h,c){
  const a=[x-w*.5,y+h*.211,z],b=[x,y,z],e=[x+w*.5,y+h*.211,z]
  const high=[x,y+h,z],tip=[x,y+h*.334,z+w*.217]
  for(const [u,v,light] of [[a,b,.28],[b,e,.48],[e,high,.59],[high,a,1.16]])
    d.face([u,v,tip],tint(c,light),'inlay')
}
