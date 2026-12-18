import { clamp, cos, sin } from './form.js'

// Local U reads to the passenger's side, V climbs the panel. Positive
// depth comes out toward the driver. The hood, glass and hand all use
// the same inclined plane, including the low relief seen through a door.
export function mount(x,y,z,pitch=0,yaw=0) {
  const c=Math.cos(pitch),s=Math.sin(pitch),a=Math.cos(yaw),b=Math.sin(yaw)
  return (u,v,d=0)=>{
    const depth=v*s-d*c
    return [x-u*a-depth*b,y+v*c+d*s,z-u*b+depth*a]
  }
}
export const spindle=[.329,1.089,.462,.312]
export const pace=mount(...spindle)
const taxiShelf=mount(-.094,1.04,.38,.269,.358)
export const meter=(u,v,d=0)=>taxiShelf(u*.926,v*.93,d)
export const clockFace=mount(-.144,.965,.42,.244,.289)
export const auxiliary=[
  mount(.494,.943,.444,.235,-.161),
  mount(.165,.943,.437,.235,.154),
  mount(.026,.943,.428,.218,.234)
]

// The same flared shoulders sit below both versions of the speed dial.
export function binnacle(a,q,d) {
  const v=cos(a),wing=1-.63*clamp((v+.24)*1.15)
  const width=.09+.045*wing**4
  return pace(width*q*sin(a),.086*q*v,d)
}

// A pressed shell with a short straight between each pair of corners.
export function casing(f,place,w,h,r,rings,steps=4) {
  const corner=steps+1
  return f.grid(4*corner,rings.length-1,(a,j,i)=>{
    const quadrant=Math.floor(i/corner)
    const angle=Math.PI*.5*(quadrant+(i%corner)/steps)
    const [edge,d]=rings[j]
    return place((quadrant===0||quadrant===3?w-r:r-w)+(r+edge)*cos(angle),
      (quadrant<2?h-r:r-h)+(r+edge)*sin(angle),d)
  },(a,j)=>rings[j][2],true,true)
}
