import { TAU, sin, cos, tint } from './draft.js'
import { paint } from './lapidary.js'
import { wheel, hoop } from './movement.js'
import { PITCH } from './navigation.js'

export const pair=[-1,1],coal=0x081126,iron=0x253247,verdigris=0x177175,brass=0xbb7a40,gold=0xf5ba68
export const bronze=0x753e3b,ivory=0xfff4c1,warm=0xffb153,ruby=0xe0403e,port=0x671d36,jade=0x83ebdc

// At a long distance a destination can only be seen along its approach.
// In that corridor retain the silhouette and the correct station lettering.
export function inAvenue(eye,x,z,axis){
  const u=x-eye.x,v=z-eye.z
  return eye.y<53&&u*u+v*v<288**2&&(
    axis==='east'&&Math.abs(v)<16||
    axis==='north'&&Math.abs(u)<16||
    axis==='corner'&&(Math.abs(u)<16||Math.abs(eye.z+168)<16))
}

export function star(d,x,y,z,r,warm=true,n=8){
  const pt=(i,s,f)=>[x+r*s*cos(TAU*i/n),y+r*s*sin(TAU*i/n),z+f]
  for(let i=0;i<n;i++){
    const tip=pt(i,i%2?.71:1,.017)
    for(const s of pair){
      const b=pt(i+s*.5,.27,0)
      paint(d,[[x,y,z+r*.211],tip,b],[warm?gold:jade,s>0?ivory:warm?ruby:verdigris,s>0?warm?gold:jade:bronze])
    }
  }
  d.ball(x,y,z+r*.227,.113*r,.113*r,.113*r,ivory,'diffuser',8)
}

export function roundel(d,x,y,z,r,hue=warm){
  wheel(d,x,y,z,r,.083,brass,'metal',14)
  hoop(d,x,y,z+.019,r*.809,r*.127,coal,'shade',14)
  wheel(d,x,y,z+.031,r*.66,.041,hue,'shade',14)
  d.ball(x-.139*r,y+.223*r,z+.038,.351*r,.329*r,.029,ivory,'diffuser',7)
}

// Air and camera use the same dimensions for the brackets and hull.
export function relief(ctx,d,x,y,z,w,h,t,cut=.13){
  const c=Math.abs(d.c),s=Math.abs(d.s)
  const [u,b,v]=d.world(x,y,z),width=w*c+t*s,depth=t*c+w*s
  if(y+h>6)ctx.nav.air(u,b,v,width,h,depth)
  // An end-of-street facade straddles the cell boundary down the middle
  // of the avenue. Both camera buckets must know about the relief.
  const spans=(x,w)=>{
    const left=x-w*.5,right=x+w*.5,mid=(Math.floor(left/PITCH)+.5)*PITCH
    return mid>left+.001&&mid<right-.001?
      [[(mid+left)/2,mid-left],[(mid+right)/2,right-mid]]:[[x,w]]
  }
  for(const [a,dx] of spans(u,width))for(const [e,dz] of spans(v,depth)){
    ctx.nav.wall(a,b,e,dx,h,dz)
    if(y+h>6)ctx.nav.tower(a,b,e,dx,h,dz,Math.min(cut,.5*dx,.5*dz))
  }
}
export function strut(d,a,b,r=.061,c=brass){d.rod(a,b,r,c,'metal',5)}

export function marque(d,x,y,z,w,c,t=.082,n=5){
  d.block(x,y,z,w,t,.119,brass,'metal',.031)
  d.block(x,y+t*.51,z+.061,w-.047,.036,.08,c,'shade')
  for(let i=0;i<n;i++){
    const s=w*((i+.5)/n-.5)
    d.ball(x+s,y-.044,z+.021,.059,.059,.064,tint(c,1.4),'lamp',6)
  }
}
